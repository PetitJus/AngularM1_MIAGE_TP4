/** Same rules as backend/src/upload.js; the API remains the only judge. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const SOUND_TYPES = ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'];
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Returns a readable error, or `null` when the file can be sent. */
export function validateFile(file: File, accepted: string[]): string | null {
  if (!accepted.includes(file.type)) return `« ${file.name} » n'est pas dans un format accepté.`;
  if (file.size > MAX_FILE_SIZE) return `« ${file.name} » dépasse 10 Mo.`;
  return null;
}
