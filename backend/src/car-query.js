import { CATEGORIES, DRIVETRAINS, normalize } from "./models/Car.js";

const SORTS = {
  brand: { brand: 1, model: 1 },
  power: { power: -1 },
  newest: { yearStart: -1 },
  oldest: { yearStart: 1 },
  acceleration: { zeroTo100: 1 },
  price: { priceNow: 1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Traduit les paramètres de GET /api/cars en requête Mongoose.
 * Aucune valeur reçue n'entre telle quelle dans la requête : chaînes forcées,
 * listes fermées pour les énumérations, regex échappées, nombres vérifiés.
 */
export function buildCarQuery(params = {}) {
  const filter = { status: "approved" };
  const string = (name) => (typeof params[name] === "string" ? params[name].trim() : "");
  const integer = (name) => {
    const value = Number(string(name));
    return string(name) && Number.isFinite(value) ? value : null;
  };

  // Recherche libre : chaque mot doit apparaître, même partiellement (« impr » trouve « Impreza »).
  // shortcut: regex sans index, suffisant pour quelques centaines de voitures ; passer à Atlas Search au-delà.
  const words = normalize(string("q")).split(/\s+/).filter(Boolean).slice(0, 6);
  if (words.length) filter.$and = words.map((word) => ({ searchText: { $regex: escapeRegex(word) } }));

  if (CATEGORIES.includes(string("category"))) filter.category = string("category");
  if (DRIVETRAINS.includes(string("drivetrain"))) filter.drivetrain = string("drivetrain");
  if (string("brand")) filter.brand = string("brand");
  if (string("country")) filter.country = string("country");

  const powerMin = integer("powerMin");
  const powerMax = integer("powerMax");
  if (powerMin !== null || powerMax !== null) {
    filter.power = {};
    if (powerMin !== null) filter.power.$gte = powerMin;
    if (powerMax !== null) filter.power.$lte = powerMax;
  }

  // Une voiture est retenue si sa production croise la tranche demandée.
  const yearMin = integer("yearMin");
  const yearMax = integer("yearMax");
  if (yearMax !== null) filter.yearStart = { $lte: yearMax };
  if (yearMin !== null) {
    filter.$or = [{ yearEnd: { $gte: yearMin } }, { yearEnd: null, yearStart: { $gte: yearMin } }];
  }

  const page = Math.max(1, Math.floor(integer("page") ?? 1));
  const limit = Math.min(48, Math.max(1, Math.floor(integer("limit") ?? 12)));
  // _id départage les égalités : la pagination reste stable d'une page à l'autre.
  const sort = { ...(Object.hasOwn(SORTS, string("sort")) ? SORTS[string("sort")] : SORTS.brand), _id: 1 };

  return { filter, sort, page, limit };
}
