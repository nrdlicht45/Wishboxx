/**
 * Gemeinsame KI-Einstellungen.
 * Standard ist Claude Haiku 5.5 – für Geschenkideen und Produkterkennung ausreichend und sehr günstig.
 * Über AI_MODEL lässt sich ein anderes Modell wählen (z.B. claude-sonnet-5-5).
 */
export const DEFAULT_MODEL = "claude-haiku-5-5";

export function aiModel(): string {
  return process.env.AI_MODEL || DEFAULT_MODEL;
}

/** Modelle, die die serverseitige Ausweichlösung bei Ablehnungen unterstützen (Haiku 5.5 nicht). */
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1"]);

/** Zusatzparameter für die Anfrage: Ausweichlösung nur, wo das Modell sie kennt – sonst gäbe es einen Fehler. */
export function fallbackParams(model: string): { betas?: ["server-side-fallback-2026-07-01"]; fallbacks?: "default" } {
  return FALLBACK_MODELS.has(model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {};
}
