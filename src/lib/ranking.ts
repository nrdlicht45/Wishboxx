/** Wartelisten-Logik (rein, ohne DB – testbar). */
export const PLACES_PER_REFERRAL = 10;
export const REFERRALS_FOR_INSTANT = 5;

/**
 * Plätze berechnen. `entries` in der Reihenfolge der Bestätigung.
 * Jede geworbene Familie zählt 10 Plätze nach vorn; bei Gleichstand gewinnt, wer geworben hat.
 */
export function rankWaitlist(entries: { id: number; refs: number }[]): Map<number, number> {
  const scored = entries.map((e, i) => ({ id: e.id, i, score: i - e.refs * PLACES_PER_REFERRAL - (e.refs ? 0.5 : 0) }));
  scored.sort((a, b) => a.score - b.score || a.i - b.i);
  return new Map(scored.map((e, i) => [e.id, i + 1]));
}

/** Herkunft aus dem Link (?q=insta) auf ein kurzes, harmloses Kürzel bringen. */
export function cleanSource(raw: string | undefined | null): string {
  const s = (raw ?? "").toLowerCase().replace(/[^a-z0-9äöüß-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);
  return s || "direkt";
}

/** CSV-Feld für Excel: Anführungszeichen maskieren, Formeln entschärfen. */
export function csvCell(v: string | number | null): string {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
