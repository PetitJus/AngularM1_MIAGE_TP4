import jwt from "jsonwebtoken";
import { User } from "./models/User.js";

// Ce secret reste côté serveur. server.js refuse de démarrer s'il manque.
export const SECRET = process.env.JWT_SECRET || "tp1-development-secret";

/** Crée un jeton JWT contenant uniquement l'identité nécessaire à l'API. */
export function token(user) {
  console.log(`[auth] Création d'un token pour l'utilisateur ${user.id}`);
  return jwt.sign({ sub: user.id, email: user.email }, SECRET, { expiresIn: "2h" });
}

/** Middleware Express qui protège les routes privées. */
export function auth(req, res, next) {
  const raw = req.headers.authorization;

  if (!raw?.startsWith("Bearer ")) {
    console.warn(`[auth] Authorization absente pour ${req.method} ${req.path}`);
    return res.status(401).json({ message: "Authentification requise" });
  }

  try {
    // On ne logue jamais le token : il permettrait une usurpation.
    req.auth = jwt.verify(raw.slice(7), SECRET);
    next();
  } catch (error) {
    console.error("[auth] Token invalide ou expiré", error.message);
    return res.status(401).json({ message: "Jeton invalide ou expiré" });
  }
}

/** À placer après `auth`. Le rôle est relu en base : retirer les droits agit immédiatement. */
export async function admin(req, res, next) {
  const user = await User.findById(req.auth.sub);
  if (user?.role !== "admin") {
    console.warn(`[auth] Accès administrateur refusé à ${req.auth.sub}`);
    return res.status(403).json({ message: "Réservé aux administrateurs" });
  }
  next();
}
