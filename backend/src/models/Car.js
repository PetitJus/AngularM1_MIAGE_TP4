import mongoose from "mongoose";

export const CATEGORIES = ["rally", "gt", "daily"];
export const DRIVETRAINS = ["FWD", "RWD", "AWD"];
export const STATUSES = ["pending", "approved", "rejected"];

/** Champs qu'un formulaire a le droit de renseigner (jamais status, ownerId ni les fichiers). */
export const EDITABLE_FIELDS = [
  "brand", "model", "version", "yearStart", "yearEnd", "country", "category",
  "power", "torque", "displacement", "engine", "drivetrain", "gearbox", "weight",
  "zeroTo100", "topSpeed", "description", "priceNew", "priceNow",
];

const text = (maxlength, required = false) => ({ type: String, trim: true, maxlength, required });
const number = (min, max, required = false) => ({ type: Number, min, max, required });

const schema = new mongoose.Schema(
  {
    brand: text(40, true),
    model: text(60, true),
    version: text(60),
    yearStart: number(1989, 2008, true),
    yearEnd: number(1989, 2030),
    country: text(40, true),
    category: { type: String, enum: CATEGORIES, required: true },
    power: number(1, 2000, true), // ch
    torque: number(1, 3000), // Nm
    displacement: number(0, 10000), // cm³
    engine: text(60),
    drivetrain: { type: String, enum: DRIVETRAINS, required: true },
    gearbox: text(60),
    weight: number(300, 5000), // kg
    zeroTo100: number(1, 60), // s
    topSpeed: number(50, 500), // km/h
    description: text(2000),
    priceNew: number(0, 10_000_000), // €
    priceNow: number(0, 10_000_000), // €

    // Photo : soit une URL Wikimedia (seed), soit un fichier uploadé servi par /api/media.
    photoUrl: String,
    photoCredit: text(200),
    photoLicense: text(60),
    photoSource: String,
    photoFile: String,
    soundFile: String,

    status: { type: String, enum: STATUSES, default: "pending", index: true },
    rejectReason: text(300),
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // Marque, modèle, version et description sans accents ni majuscules, pour la recherche.
    searchText: { type: String, select: false },
  },
  { timestamps: true },
);

/** « Citroën » → « citroen » : la même normalisation sert à l'écriture et à la recherche. */
export function normalize(value) {
  return String(value).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

schema.pre("validate", function () {
  this.searchText = normalize(
    [this.brand, this.model, this.version, this.description].filter(Boolean).join(" "),
  );
});

schema.methods.toPublic = function () {
  const { _id, __v, searchText, photoFile, soundFile, ownerId, updatedAt, ...car } = this.toObject();
  return {
    ...car,
    id: this.id,
    ownerId: ownerId ? String(ownerId) : undefined,
    photoUrl: photoFile ? `/api/media/${photoFile}` : car.photoUrl,
    soundUrl: soundFile ? `/api/media/${soundFile}` : undefined,
  };
};

export const Car = mongoose.model("Car", schema);
