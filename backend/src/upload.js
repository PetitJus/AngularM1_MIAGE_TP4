import multer from "multer";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

// Les fichiers restent sur le disque du serveur ; MongoDB ne garde que leur nom.
export const UPLOADS = path.resolve("data/uploads");
fs.mkdirSync(UPLOADS, { recursive: true });

// L'extension vient du type MIME validé, jamais du nom envoyé par le client :
// un fichier « page.html » annoncé image/jpeg ne doit pas être resservi en HTML.
const TYPES = {
  photo: { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" },
  sound: {
    "audio/mpeg": ".mp3",
    "audio/wav": ".wav",
    "audio/x-wav": ".wav",
    "audio/ogg": ".ogg",
    "audio/mp4": ".m4a",
    "audio/x-m4a": ".m4a",
  },
};
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS,
    filename: (_req, file, callback) =>
      callback(null, crypto.randomUUID() + TYPES[file.fieldname][file.mimetype]),
  }),
  limits: { fileSize: MAX_FILE_SIZE, files: 2, fields: 30 },
  fileFilter: (_req, file, callback) => {
    if (TYPES[file.fieldname] && Object.hasOwn(TYPES[file.fieldname], file.mimetype)) {
      return callback(null, true);
    }
    const error = new Error(
      file.fieldname === "sound" ? "Format audio non accepté (MP3, WAV, OGG, M4A)" : "Format d'image non accepté (JPEG, PNG, WebP)",
    );
    error.status = 400;
    callback(error);
  },
});

export const carFiles = upload.fields([
  { name: "photo", maxCount: 1 },
  { name: "sound", maxCount: 1 },
]);

/** Noms de stockage des fichiers reçus dans la requête, au format du modèle Car. */
export function receivedFiles(req) {
  const files = {};
  if (req.files?.photo) files.photoFile = req.files.photo[0].filename;
  if (req.files?.sound) files.soundFile = req.files.sound[0].filename;
  return files;
}

/** Supprime des fichiers uploadés ; un échec est journalisé mais ne bloque pas la réponse. */
export async function removeFiles(...names) {
  await Promise.all(
    names.filter(Boolean).map((name) =>
      fsPromises.unlink(path.join(UPLOADS, name)).catch((error) => {
        console.error(`[upload] Fichier non supprimé : ${name}`, error.message);
      }),
    ),
  );
}
