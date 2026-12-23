import { getDb } from "./db";
import { cleanupUploads, deleteUploads } from "./uploads";

/** Alle Foto-Adressen, die noch in einem Wunsch stecken. */
function photosInUse(): Set<string> {
  const rows = getDb().prepare("SELECT DISTINCT image_url AS u FROM items WHERE image_url LIKE '/uploads/%'").all() as { u: string }[];
  return new Set(rows.map((r) => r.u));
}

export const removeOrphanPhotos = () => cleanupUploads(photosInUse());

/**
 * Konto mit allem löschen: Kinder, Boxen, Wünsche, Reservierungen, Zusagen, Merkzettel, Push-Abos und Sitzungen
 * hängen per ON DELETE CASCADE am Nutzer. Login-Links, Wartelisten-Eintrag und Fotos kommen hier dazu.
 */
export function deleteAccount(userId: number) {
  const db = getDb();
  const photos = db
    .prepare("SELECT DISTINCT i.image_url AS u FROM items i JOIN lists l ON l.id = i.list_id WHERE l.user_id = ? AND i.image_url LIKE '/uploads/%'")
    .all(userId) as { u: string }[];
  db.transaction(() => {
    const user = db.prepare("SELECT email FROM users WHERE id = ?").get(userId) as { email: string } | undefined;
    if (!user) return;
    db.prepare("DELETE FROM login_tokens WHERE email = ? OR guest_user_id = ?").run(user.email, userId);
    db.prepare("DELETE FROM waitlist WHERE email = ?").run(user.email);
    db.prepare("DELETE FROM users WHERE id = ?").run(userId);
  })();
  const still = photosInUse();
  deleteUploads(photos.map((p) => p.u).filter((u) => !still.has(u)));
}
