import { Router } from "express";
import { Car } from "../models/Car.js";
import { User } from "../models/User.js";
import { auth } from "../auth.js";

export const favorites = Router();
favorites.use(auth);

/** « Mon garage » : les voitures publiées que l'utilisateur a mises en favori. */
favorites.get("/", async (req, res) => {
  const user = await User.findById(req.auth.sub);
  if (!user) return res.status(404).json({ message: "Utilisateur inconnu" });

  const items = await Car.find({ _id: { $in: user.favorites }, status: "approved" }).sort({ brand: 1, model: 1 });
  res.json(items.map((car) => car.toPublic()));
});

favorites.put("/:id", async (req, res) => {
  const car = await Car.exists({ _id: req.params.id, status: "approved" });
  if (!car) return res.status(404).json({ message: "Voiture inconnue" });

  await User.updateOne({ _id: req.auth.sub }, { $addToSet: { favorites: req.params.id } });
  res.status(204).end();
});

favorites.delete("/:id", async (req, res) => {
  await User.updateOne({ _id: req.auth.sub }, { $pull: { favorites: req.params.id } });
  res.status(204).end();
});
