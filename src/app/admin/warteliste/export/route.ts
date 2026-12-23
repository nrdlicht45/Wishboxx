import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { csvCell } from "@/lib/ranking";
import { OCCASIONS } from "@/lib/repo";
import { MONTHS, type WaitlistEntry } from "@/lib/waitlist";

export async function GET() {
  await requireAdmin();
  const rows = getDb()
    .prepare(
      `SELECT w.*, (SELECT COUNT(*) FROM waitlist r WHERE r.referred_by = w.id AND r.confirmed_at IS NOT NULL) AS refs FROM waitlist w ORDER BY w.id`,
    )
    .all() as (WaitlistEntry & { refs: number })[];
  const head = ["E-Mail", "Anlass", "Monat", "Alter", "Was nervt", "Herkunft", "Spruch", "Geworben", "Eingetragen", "Bestätigt", "Eingeladen"];
  const lines = rows.map((r) =>
    [r.email, OCCASIONS[r.occasion] ?? r.occasion, MONTHS[r.event_month - 1], r.ages, r.pain, r.source, r.claim, r.refs, r.created_at, r.confirmed_at, r.invited_at].map(csvCell).join(";"),
  );
  // BOM, damit Excel Umlaute richtig anzeigt
  return new Response("\uFEFF" + [head.map(csvCell).join(";"), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="warteliste.csv"', "Cache-Control": "no-store" },
  });
}
