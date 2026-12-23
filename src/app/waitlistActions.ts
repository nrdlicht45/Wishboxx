"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { randomToken, requireAdmin } from "@/lib/auth";
import { mailConfigured, sendMail } from "@/lib/mailer";
import { appUrl } from "@/lib/format";
import { OCCASIONS } from "@/lib/repo";
import { isSafeHttpUrl } from "@/lib/affiliate";
import { cleanSource } from "@/lib/ranking";
import { OPERATOR_FIELDS } from "@/lib/legal";
import {
  AGES, checkInvite, CLAIMS, countReferrals, getEntry, getRanked, INVITE_COOKIE, readableCode,
  REFERRALS_FOR_INSTANT, sendInvite, setSetting, type WaitlistEntry, waitlistOn,
} from "@/lib/waitlist";

const str = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const MAIL_ERROR = "Die E-Mail konnte gerade nicht verschickt werden. Bitte später erneut versuchen.";

export type WaitlistState = { sent?: boolean; email?: string; devLink?: string; error?: string };

/** Eintragen: speichert unbestätigt und schickt die Bestätigungs-Mail (Double-Opt-in). */
export async function joinWaitlist(_: unknown, fd: FormData): Promise<WaitlistState> {
  if (!waitlistOn()) redirect("/start");
  const email = str(fd, "email", 200).toLowerCase();
  if (str(fd, "website")) return { sent: true, email }; // Honigtopf: nur Bots füllen das Feld aus
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Bitte prüfe deine E-Mail-Adresse." };
  const occasion = str(fd, "occasion", 30);
  const month = Number(fd.get("month"));
  if (!(occasion in OCCASIONS) || !Number.isInteger(month) || month < 1 || month > 12) return { error: "Bitte wähle Anlass und Monat." };
  const picked = fd.getAll("ages").map(String);
  const claim = str(fd, "claim", 20);
  const data = {
    email, occasion, month,
    ages: AGES.filter((a) => picked.includes(a)).join(","),
    pain: str(fd, "pain", 300),
    source: cleanSource(str(fd, "source", 60)),
    claim: claim in CLAIMS ? claim : "",
  };
  const db = getDb();
  let entry = db.prepare("SELECT * FROM waitlist WHERE email = ?").get(email) as WaitlistEntry | undefined;
  if (!entry) {
    const ref = db.prepare("SELECT id FROM waitlist WHERE ref_code = ? AND confirmed_at IS NOT NULL").get(str(fd, "ref", 20)) as { id: number } | undefined;
    db.prepare(
      `INSERT INTO waitlist (email, occasion, event_month, ages, pain, source, claim, token, ref_code, referred_by)
       VALUES (@email, @occasion, @month, @ages, @pain, @source, @claim, @token, @ref_code, @referred_by)`,
    ).run({ ...data, token: randomToken(18), ref_code: readableCode(7), referred_by: ref?.id ?? null });
    entry = db.prepare("SELECT * FROM waitlist WHERE email = ?").get(email) as WaitlistEntry;
  } else if (!entry.confirmed_at) {
    db.prepare("UPDATE waitlist SET occasion=@occasion, event_month=@month, ages=@ages, pain=@pain, source=@source, claim=@claim WHERE email=@email").run(data);
  }

  const link = `${appUrl()}/warteliste/${entry.token}`;
  if (!mailConfigured()) {
    return process.env.NODE_ENV !== "production" || process.env.SHOW_LOGIN_LINKS === "1" ? { sent: true, email, devLink: link } : { error: MAIL_ERROR };
  }
  // Höchstens eine Mail alle 2 Minuten pro Adresse
  if (db.prepare("SELECT 1 FROM waitlist WHERE id = ? AND last_mail_at > datetime('now', '-2 minutes')").get(entry.id)) return { sent: true, email };
  const ok = await sendMail(
    email,
    entry.confirmed_at ? "Du stehst schon auf der Wishboxx-Warteliste" : "Nur noch ein Tipp, dann bist du dabei",
    entry.confirmed_at
      ? `Hallo!\n\nDu bist schon dabei. Hier siehst du deinen Platz und deinen Link zum Teilen:\n${link}\n\nDein Wishboxx-Team`
      : `Schön, dass du dabei sein willst!\n\nBitte bestätige kurz deine E-Mail:\n${link}\n\n` +
          `Dann steht dein Platz auf der Warteliste fest, und wir melden uns rechtzeitig vor der nächsten Feier.\n\n` +
          `Du hast dich nicht eingetragen? Dann ignoriere diese Mail einfach. Ohne Bestätigung löschen wir deine Adresse nach 14 Tagen.\n\nDein Wishboxx-Team`,
  );
  if (!ok) return { error: MAIL_ERROR };
  db.prepare("UPDATE waitlist SET last_mail_at = datetime('now') WHERE id = ?").run(entry.id);
  return { sent: true, email };
}

/** Bestätigen per Knopf (nicht schon beim Öffnen): Virenscanner rufen Links aus Mails vorab auf. */
export async function confirmWaitlist(fd: FormData) {
  const token = str(fd, "token", 60);
  const done = getDb().prepare("UPDATE waitlist SET confirmed_at = datetime('now') WHERE token = ? AND confirmed_at IS NULL").run(token).changes;
  const entry = getEntry(token);
  if (done && entry?.referred_by && countReferrals(entry.referred_by) >= REFERRALS_FOR_INSTANT) await sendInvite(entry.referred_by);
  revalidatePath(`/warteliste/${token}`);
}

export async function leaveWaitlist(fd: FormData) {
  getDb().prepare("DELETE FROM waitlist WHERE token = ?").run(str(fd, "token", 60));
  redirect("/warteliste/abgemeldet");
}

export type InviteState = { error?: string };
export async function redeemInvite(_: unknown, fd: FormData): Promise<InviteState> {
  const code = str(fd, "code", 60);
  if (!checkInvite(code)) return { error: "Dieser Code passt leider nicht. Schau noch einmal nach Tippfehlern." };
  (await cookies()).set(INVITE_COOKIE, code, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 180, path: "/",
  });
  redirect("/start");
}

/** Zählt einen Aufruf der Startseite pro Werbespruch – ohne Cookie, ohne Personenbezug. */
export async function countClaimView(claim: string) {
  if (typeof claim !== "string" || !Object.hasOwn(CLAIMS, claim) || !waitlistOn()) return;
  getDb().prepare("INSERT INTO claim_views (day, claim, views) VALUES (date('now'), ?, 1) ON CONFLICT(day, claim) DO UPDATE SET views = views + 1").run(claim);
}

// ---------------- Admin ----------------
export async function toggleWaitlist() {
  await requireAdmin();
  setSetting("waitlist_mode", waitlistOn() ? "0" : "1");
  revalidatePath("/", "layout");
}

export async function newInviteCode() {
  await requireAdmin();
  setSetting("invite_code", `WBOXX-${readableCode(6)}`);
  revalidatePath("/admin/warteliste");
}

export async function saveSiteTexts(fd: FormData) {
  await requireAdmin();
  const demo = str(fd, "demo_url", 500);
  setSetting("demo_url", demo && isSafeHttpUrl(demo) ? demo : "");
  for (const f of OPERATOR_FIELDS) setSetting(`op_${f.key}`, str(fd, `op_${f.key}`, 200));
  setSetting("impressum", str(fd, "impressum", 20000));
  setSetting("datenschutz", str(fd, "datenschutz", 60000));
  revalidatePath("/", "layout");
  redirect("/admin/warteliste?gespeichert=1#texte");
}

const BATCH = 100;
/** Einladen: einzelne Person (id) oder alle mit Anlass im gewählten Monat ("alle" = ohne Filter). */
export async function inviteFromWaitlist(fd: FormData) {
  await requireAdmin();
  if (!mailConfigured() && process.env.NODE_ENV === "production") redirect("/admin/warteliste?fehler=mail");
  const id = Number(fd.get("id") || 0);
  const month = str(fd, "month", 5);
  const targets = getRanked().filter((e) => (id ? e.id === id : month === "alle" || e.event_month === Number(month)));
  let sent = 0;
  for (const t of targets.slice(0, BATCH)) {
    if (!(await sendInvite(t.id))) break; // Mailversand gestört: Rest später erneut versuchen
    sent++;
  }
  redirect(`/admin/warteliste?eingeladen=${sent}&offen=${targets.length - sent}`);
}
