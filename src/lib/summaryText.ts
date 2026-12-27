/** Text für „kurzer Stand“ vor dem Fest – rein, ohne DB, testbar. */
export interface SummaryInput {
  yes: string[];
  no: string[];
  /** eingeladen, aber noch ohne Antwort */
  open: string[];
  wishes: number;
  taken: number;
  /** null = Überraschungsmodus: nichts über Geschenke verraten */
  gifts: string[] | null;
}

function names(list: string[], max: number): string {
  if (list.length <= max) return list.join(", ");
  return `${list.slice(0, max).join(", ")} +${list.length - max}`;
}

/** Kurz genug für den Sperrbildschirm: höchstens drei Namen je Zeile. */
export function pushText(s: SummaryInput, max = 3): string {
  const lines = [s.yes.length ? `Zugesagt (${s.yes.length}): ${names(s.yes, max)}` : "Noch keine Zusagen"];
  if (s.no.length) lines.push(`Abgesagt (${s.no.length}): ${names(s.no, max)}`);
  if (s.open.length) lines.push(`Ohne Antwort (${s.open.length}): ${names(s.open, max)}`);
  if (s.gifts && s.wishes) {
    lines.push(`Geschenke: ${s.taken} von ${s.wishes} vergeben${s.gifts.length ? ` – ${names(s.gifts, max)}` : ""}`);
  }
  return lines.join("\n");
}

/** Für die E-Mail: dasselbe mit allen Namen. */
export const mailText = (s: SummaryInput) => pushText(s, Infinity);
