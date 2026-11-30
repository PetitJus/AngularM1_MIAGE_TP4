// npm run seed : crée les voitures du catalogue et le compte administrateur.
// Peut être relancé sans risque : une voiture déjà présente n'est jamais écrasée.
import fs from "node:fs/promises";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Car } from "../models/Car.js";
import { User } from "../models/User.js";

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI) throw new Error("MONGODB_URI manque dans backend/.env");

const cars = JSON.parse(await fs.readFile(new URL("./cars.json", import.meta.url), "utf8"));
await mongoose.connect(MONGODB_URI);

try {
  let created = 0;
  for (const { file, ...data } of cars) {
    const key = { brand: data.brand, model: data.model, version: data.version };
    const existing = await Car.findOne({ ...key, ownerId: null });
    if (existing) {
      // Complète seulement une photo restée absente au premier passage.
      if (!existing.photoUrl && !existing.photoFile && data.photoUrl) {
        const { photoUrl, photoCredit, photoLicense, photoSource } = data;
        await existing.set({ photoUrl, photoCredit, photoLicense, photoSource }).save();
      }
      continue;
    }
    await Car.create({ ...data, status: "approved" });
    created++;
  }
  console.log(`[seed] ${created} voiture(s) ajoutée(s), ${cars.length - created} déjà présente(s)`);

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    console.warn("[seed] Pas d'administrateur : définir ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères) dans .env");
  } else {
    // .env fait foi : le compte est créé ou remis au rôle admin avec ce mot de passe.
    await User.updateOne(
      { email: ADMIN_EMAIL.toLowerCase().trim() },
      {
        $set: { role: "admin", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10) },
        $setOnInsert: { name: "Admin" },
      },
      { upsert: true },
    );
    console.log("[seed] Compte administrateur prêt");
  }
} finally {
  await mongoose.disconnect();
}
