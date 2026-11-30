import { Router } from "express";
import { Car, EDITABLE_FIELDS } from "../models/Car.js";
import { User } from "../models/User.js";
import { buildCarQuery } from "../car-query.js";
import { auth, admin } from "../auth.js";
import { carFiles, receivedFiles, removeFiles } from "../upload.js";

export const cars = Router();
cars.use(auth);

/** Ne retient que les champs autorisés ; une chaîne vide efface la valeur. */
function editable(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => body[field] !== undefined).map((field) => [
      field,
      body[field] === "" ? undefined : body[field],
    ]),
  );
}

cars.get("/", async (req, res) => {
  const { filter, sort, page, limit } = buildCarQuery(req.query);
  const [items, total] = await Promise.all([
    Car.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Car.countDocuments(filter),
  ]);
  res.json({
    items: items.map((car) => car.toPublic()),
    page,
    limit,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

/** Valeurs présentes au catalogue, pour remplir les listes déroulantes. */
cars.get("/facets", async (_req, res) => {
  const [brands, countries] = await Promise.all([
    Car.distinct("brand", { status: "approved" }),
    Car.distinct("country", { status: "approved" }),
  ]);
  res.json({ brands: brands.sort(), countries: countries.sort() });
});

/** Propositions de l'utilisateur connecté, quel que soit leur statut. */
cars.get("/mine", async (req, res) => {
  const items = await Car.find({ ownerId: req.auth.sub }).sort({ createdAt: -1 });
  res.json(items.map((car) => car.toPublic()));
});

/** File de modération. */
cars.get("/pending", admin, async (_req, res) => {
  const items = await Car.find({ status: "pending" }).sort({ createdAt: 1 });
  res.json(items.map((car) => car.toPublic()));
});

cars.get("/:id", admin, async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return res.status(404).json({ message: "Voiture inconnue" });
  res.json(car.toPublic());
});

/** Proposition d'une voiture : publiée directement si elle vient d'un administrateur. */
cars.post("/", carFiles, async (req, res) => {
  const files = receivedFiles(req);
  try {
    if (!files.photoFile) {
      await removeFiles(files.soundFile);
      return res.status(400).json({ message: "Une photo est requise" });
    }
    const user = await User.findById(req.auth.sub);
    const car = await Car.create({
      ...editable(req.body),
      ...files,
      ownerId: req.auth.sub,
      status: user?.role === "admin" ? "approved" : "pending",
    });
    console.log(`[cars] Voiture créée : ${car.id} (${car.status})`);
    res.status(201).json(car.toPublic());
  } catch (error) {
    await removeFiles(files.photoFile, files.soundFile);
    throw error;
  }
});

cars.put("/:id", admin, carFiles, async (req, res) => {
  const files = receivedFiles(req);
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      await removeFiles(files.photoFile, files.soundFile);
      return res.status(404).json({ message: "Voiture inconnue" });
    }
    const replaced = [files.photoFile && car.photoFile, files.soundFile && car.soundFile];
    car.set({ ...editable(req.body), ...files });
    // Une photo uploadée remplace la photo Wikimedia et son crédit.
    if (files.photoFile) {
      car.set({ photoUrl: undefined, photoCredit: undefined, photoLicense: undefined, photoSource: undefined });
    }
    await car.save();
    await removeFiles(...replaced);
    console.log(`[cars] Voiture modifiée : ${car.id}`);
    res.json(car.toPublic());
  } catch (error) {
    await removeFiles(files.photoFile, files.soundFile);
    throw error;
  }
});

/** Valide ou refuse une proposition. */
cars.patch("/:id/status", admin, async (req, res) => {
  const { status, reason } = req.body || {};
  if (status !== "approved" && status !== "rejected") {
    return res.status(400).json({ message: "Statut attendu : approved ou rejected" });
  }
  const car = await Car.findById(req.params.id);
  if (!car) return res.status(404).json({ message: "Voiture inconnue" });

  car.status = status;
  car.rejectReason = status === "rejected" ? String(reason || "") : undefined;
  await car.save();
  console.log(`[cars] Voiture ${car.id} : ${status}`);
  res.json(car.toPublic());
});

cars.delete("/:id", admin, async (req, res) => {
  const car = await Car.findByIdAndDelete(req.params.id);
  if (!car) return res.status(404).json({ message: "Voiture inconnue" });

  await User.updateMany({ favorites: car._id }, { $pull: { favorites: car._id } });
  await removeFiles(car.photoFile, car.soundFile);
  console.log(`[cars] Voiture supprimée : ${car.id}`);
  res.status(204).end();
});
