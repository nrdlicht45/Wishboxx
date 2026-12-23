import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { getCurrentUser } from "./auth";
import { sendMail } from "./mailer";
import { appUrl } from "./format";
import { rankWaitlist } from "./ranking";
import { OPERATOR_FIELDS, type Operator } from "./legal";

export { PLACES_PER_REFERRAL, REFERRALS_FOR_INSTANT } from "./ranking";

export const INVITE_COOKIE = "wb_invite";
export const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const AGES = ["0–2", "3–5", "6–8", "9+"];

/** Werbesprüche, die im Wartelisten-Modus gegeneinander laufen. `accent` erscheint im Verlauf. */
export const CLAIMS: Record<string, { text: string; accent: string }> = {
  kopf: { text: "Alle Wünsche. Alle Feste.", accent: "Kopf frei." },
  doppelt: { text: "Nie wieder", accent: "doppelte Geschenke." },
  kiste: { text: "Die Geburtstagskiste", accent: "fürs Handy." },
};

export interface WaitlistEntry {
  id: number;
  email: string;
  occasion: string;
  event_month: number;
  ages: string;
  pain: string;
  source: string;
  claim: string;
  token: string;
  ref_code: string;
  referred_by: number | null;
  last_mail_at: string | null;
  confirmed_at: string | null;
  invite_token: string | null;
  invited_at: string | null;
  created_at: string;
}

// ---------- Einstellungen ----------
export function getSetting(key: string): string {
  return (getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined)?.value ?? "";
}
export function setSetting(key: string, value: string) {
  getDb().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);
}
/** Angaben zum Betreiber für Impressum und Datenschutz (im Admin-Bereich gepflegt). */
export function getOperator(): Operator {
  return Object.fromEntries(OPERATOR_FIELDS.map((f) => [f.key, getSetting(`op_${f.key}`)])) as unknown as Operator;
}
export const waitlistOn = () => getSetting("waitlist_mode") === "1";

/** Gut lesbarer Code ohne verwechselbare Zeichen (0/O, 1/I/L). */
export function readableCode(length: number): string {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length }, () => abc[crypto.randomInt(abc.length)]).join("");
}
export function testCode(): string {
  if (!getSetting("invite_code")) setSetting("invite_code", `WBOXX-${readableCode(6)}`);
  return getSetting("invite_code");
}

// ---------- Zugang ----------
/** 'code' = Testfamilien-Code, 'liste' = persönliche Einladung, '' = ungültig */
export function checkInvite(code: string): "code" | "liste" | "" {
  const c = code.trim();
  if (!c) return "";
  if (getSetting("invite_code") && c.toUpperCase() === getSetting("invite_code")) return "code";
  return getDb().prepare("SELECT 1 FROM waitlist WHERE invite_token = ? AND invited_at IS NOT NULL").get(c) ? "liste" : "";
}
export async function inviteVia() {
  return checkInvite((await cookies()).get(INVITE_COOKIE)?.value ?? "");
}
export async function hasInvite(): Promise<boolean> {
  return (await inviteVia()) !== "";
}
/** Darf diese Person eine Boxx packen? Ohne Wartelisten-Modus immer. */
export async function canStart(): Promise<boolean> {
  return !waitlistOn() || !!(await getCurrentUser()) || (await hasInvite());
}

// ---------- Einträge ----------
export function getEntry(token: string): WaitlistEntry | undefined {
  return getDb().prepare("SELECT * FROM waitlist WHERE token = ?").get(token) as WaitlistEntry | undefined;
}
export function countReferrals(id: number): number {
  return (getDb().prepare("SELECT COUNT(*) AS c FROM waitlist WHERE referred_by = ? AND confirmed_at IS NOT NULL").get(id) as { c: number }).c;
}
/** Alle bestätigten, noch nicht eingeladenen Einträge mit Platz, vorderster zuerst. */
export function getRanked(): (WaitlistEntry & { refs: number; place: number })[] {
  const rows = getDb()
    .prepare(
      `SELECT w.*, (SELECT COUNT(*) FROM waitlist r WHERE r.referred_by = w.id AND r.confirmed_at IS NOT NULL) AS refs
       FROM waitlist w WHERE w.confirmed_at IS NOT NULL AND w.invited_at IS NULL ORDER BY w.confirmed_at, w.id`,
    )
    .all() as (WaitlistEntry & { refs: number })[];
  const places = rankWaitlist(rows);
  return rows.map((r) => ({ ...r, place: places.get(r.id)! })).sort((a, b) => a.place - b.place);
}

/** Einladung verschicken. Erst wenn die Mail raus ist, gilt die Person als eingeladen. */
export async function sendInvite(id: number): Promise<boolean> {
  const db = getDb();
  const e = db.prepare("SELECT * FROM waitlist WHERE id = ? AND confirmed_at IS NOT NULL AND invited_at IS NULL").get(id) as WaitlistEntry | undefined;
  if (!e) return false;
  const code = e.invite_token ?? crypto.randomBytes(18).toString("base64url");
  const ok = await sendMail(
    e.email,
    "Du bist dran: deine Einladung zu Wishboxx",
    `Hallo!\n\nDein Platz bei Wishboxx ist frei. Pack jetzt eure erste Boxx, das dauert etwa eine Minute:\n${appUrl()}/einladung?code=${code}\n\n` +
      `Der Link ist nur für dich.\n\nKeine Mails mehr: ${appUrl()}/warteliste/${e.token}\n\nDein Wishboxx-Team`,
  );
  if (ok) db.prepare("UPDATE waitlist SET invite_token = ?, invited_at = datetime('now') WHERE id = ?").run(code, id);
  return ok;
}

/** Unbestätigte Adressen nach 14 Tagen löschen. */
export function purgeUnconfirmed(): number {
  return getDb().prepare("DELETE FROM waitlist WHERE confirmed_at IS NULL AND created_at < datetime('now', '-14 days')").run().changes;
}
