import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { appUrl } from "@/lib/format";
import { mailConfigured } from "@/lib/mailer";
import { OCCASIONS } from "@/lib/repo";
import { inviteFromWaitlist, newInviteCode, saveSiteTexts, toggleWaitlist } from "@/app/waitlistActions";
import { OPERATOR_FIELDS, operatorComplete } from "@/lib/legal";
import { SubmitButton } from "@/components/SubmitButton";
import { AGES, CLAIMS, getOperator, getRanked, getSetting, MONTHS, testCode, waitlistOn } from "@/lib/waitlist";

export const metadata = { title: "Warteliste – Admin" };

const SOURCES: Record<string, string> = {
  insta: "Instagram", instagram: "Instagram", tiktok: "TikTok", pinterest: "Pinterest", laden: "QR-Code im Laden",
  empfehlung: "Empfehlung", direkt: "Direkt / unbekannt",
};

function Bars({ rows, unit = "", empty }: { rows: { label: string; value: number }[]; unit?: string; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (!max) return <p className="muted text-sm">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="space-y-1">
          <div className="flex justify-between gap-3"><span>{r.label}</span><strong className="whitespace-nowrap">{r.value.toLocaleString("de-DE")}{unit}</strong></div>
          <div className="h-3 rounded-full" style={{ background: "var(--chip-bg)" }}>
            <div className="h-3 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: "var(--violet)" }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function WaitlistAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = getDb();
  const on = waitlistOn();
  const group = (sql: string) => db.prepare(sql).all() as { k: string; c: number }[];
  const totals = db.prepare("SELECT COUNT(*) AS total, COUNT(confirmed_at) AS confirmed, COUNT(invited_at) AS invited FROM waitlist").get() as { total: number; confirmed: number; invited: number };
  const testers = (db.prepare("SELECT COUNT(DISTINCT u.id) AS c FROM users u JOIN lists l ON l.user_id = u.id WHERE u.invite_via = 'code'").get() as { c: number }).c;

  const perDay = Object.fromEntries(group("SELECT date(created_at) AS k, COUNT(*) AS c FROM waitlist WHERE created_at >= date('now', '-13 days') GROUP BY k").map((r) => [r.k, r.c]));
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10);
    return { day: `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`, count: perDay[d] ?? 0 };
  });
  const maxDay = Math.max(...days.map((d) => d.count), 1);

  const bySource = new Map<string, number>();
  for (const r of group("SELECT source AS k, COUNT(*) AS c FROM waitlist WHERE confirmed_at IS NOT NULL GROUP BY source")) {
    const label = SOURCES[r.k] ?? r.k;
    bySource.set(label, (bySource.get(label) ?? 0) + r.c);
  }
  const sources = [...bySource].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 10);

  const views = Object.fromEntries(group("SELECT claim AS k, SUM(views) AS c FROM claim_views GROUP BY claim").map((r) => [r.k, r.c]));
  const signups = Object.fromEntries(group("SELECT claim AS k, COUNT(*) AS c FROM waitlist GROUP BY claim").map((r) => [r.k, r.c]));
  const claims = Object.entries(CLAIMS).map(([k, c]) => ({ name: `${c.text} ${c.accent}`, views: views[k] ?? 0, signups: signups[k] ?? 0 }));

  const confirmed = db.prepare("SELECT ages FROM waitlist WHERE confirmed_at IS NOT NULL").all() as { ages: string }[];
  const ages = AGES.map((a) => ({ label: `${a} Jahre`, value: confirmed.filter((r) => r.ages.split(",").includes(a)).length }));

  const waiting = getRanked();
  const perMonth = MONTHS.map((_, i) => waiting.filter((e) => e.event_month === i + 1).length);
  const next = (new Date().getMonth() + 1) % 12;
  const top = db
    .prepare(
      `SELECT w.email, COUNT(*) AS c FROM waitlist r JOIN waitlist w ON w.id = r.referred_by
       WHERE r.confirmed_at IS NOT NULL GROUP BY w.id ORDER BY c DESC LIMIT 5`,
    )
    .all() as { email: string; c: number }[];
  const pains = db.prepare("SELECT pain FROM waitlist WHERE confirmed_at IS NOT NULL AND pain <> '' ORDER BY id DESC LIMIT 8").all() as { pain: string }[];

  const operator = getOperator();
  const todo = [
    !mailConfigured() && "Der E-Mail-Versand ist nicht eingerichtet (SMTP). Ohne ihn kann sich niemand eintragen.",
    !operatorComplete(operator) && !(getSetting("impressum") && getSetting("datenschutz")) &&
      "Für Impressum und Datenschutz fehlen noch deine Angaben (ganz unten eintragen).",
    !getSetting("demo_url") && "Kein Demo-Link hinterlegt. Der Knopf „Demo ansehen“ ist deshalb ausgeblendet.",
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="muted text-sm underline">Admin</Link>
          <h1 className="text-3xl">Warteliste</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <form action={toggleWaitlist} className="flex items-center gap-3">
            <span className="font-semibold">{on ? "Warteliste ist an" : "App ist für alle offen"}</span>
            <button type="submit" role="switch" aria-checked={on} aria-label="Wartelisten-Modus" className="flex h-11 w-[72px] rounded-full p-1.5"
              style={{ background: on ? "#7a45d0" : "#8a80a0", justifyContent: on ? "flex-end" : "flex-start" }}>
              <span className="h-8 w-8 rounded-full bg-white" />
            </button>
          </form>
          <a href="/admin/warteliste/export" className="btn-ghost">CSV-Export</a>
        </div>
      </div>

      {sp.eingeladen !== undefined && (
        <p role="status" className="card font-semibold">
          {Number(sp.eingeladen) === 1 ? "1 Einladung" : `${Number(sp.eingeladen) || 0} Einladungen`} verschickt.
          {Number(sp.offen) > 0 && ` ${Number(sp.offen)} stehen noch aus. Tippe noch einmal auf „Einladen“.`}
        </p>
      )}
      {sp.fehler === "mail" && <p role="alert" className="card font-semibold" style={{ color: "var(--pink-ink)" }}>Keine Einladung verschickt: Der E-Mail-Versand ist nicht eingerichtet.</p>}
      {todo.length > 0 && (
        <section className="card space-y-2">
          <h2 className="text-lg">Vor dem Start noch offen</h2>
          <ul className="list-disc space-y-1 pl-5">{todo.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card space-y-5 lg:col-span-2">
          <h2 className="text-lg">Neue Einträge in den letzten 14 Tagen</h2>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[["Einträge", totals.total], ["bestätigt", totals.confirmed], ["eingeladen", totals.invited], ["Testfamilien", testers]].map(([l, v]) => (
              <div key={l} className="flex flex-col-reverse"><dt className="muted">{l}</dt><dd className="display text-4xl">{v}</dd></div>
            ))}
          </dl>
          <div className="flex items-end gap-1 sm:gap-2">
            {days.map((d, i) => (
              <div key={d.day} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs">
                <span className="font-semibold">{d.count || ""}</span>
                <span className="w-full rounded-t-lg" style={{ height: Math.max(3, (d.count / maxDay) * 140), background: "var(--violet)" }} />
                <span className={`muted whitespace-nowrap ${i % 2 ? "invisible sm:visible" : ""}`}>{d.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-5 rounded-3xl p-6 text-white" style={{ background: "var(--grad-deep)" }}>
          <div>
            <h2 className="text-lg">Als Nächstes dran</h2>
            <p className="display text-7xl leading-tight">{perMonth[next]}</p>
            <p className="text-lg">{perMonth[next] === 1 ? "Familie feiert" : "Familien feiern"} im {MONTHS[next]} und {perMonth[next] === 1 ? "wartet" : "warten"} auf die Einladung.</p>
          </div>
          <form action={inviteFromWaitlist} className="space-y-3">
            <label htmlFor="wl-invite" className="block text-sm font-semibold">Wen einladen?</label>
            <select id="wl-invite" name="month" defaultValue={next + 1} className="input">
              {MONTHS.map((_, i) => (next + i) % 12).map((m) => <option key={m} value={m + 1}>{MONTHS[m]} ({perMonth[m]})</option>)}
              <option value="alle">Alle ({waiting.length})</option>
            </select>
            <button type="submit" disabled={!waiting.length} className="min-h-12 w-full rounded-full bg-white px-5 text-lg font-semibold disabled:opacity-60" style={{ color: "#2a2140" }}>Einladen</button>
          </form>
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <section className="card space-y-4">
          <h2 className="text-lg">Woher sie kommen</h2>
          <Bars rows={sources} empty="Noch keine bestätigten Einträge." />
          <p className="muted text-sm">Hänge an deine Links an, wo du sie teilst: <code className="break-all">{appUrl()}/?q=insta</code>, <code>?q=laden</code> oder <code>?q=pinterest</code>.</p>
        </section>
        <section className="card space-y-4">
          <h2 className="text-lg">Welcher Spruch zieht</h2>
          <Bars rows={claims.map((c) => ({ label: c.name, value: c.views ? Math.round((c.signups / c.views) * 1000) / 10 : 0 }))} unit=" %" empty="Noch keine Einträge über die Startseite." />
          <p className="muted text-sm">Einträge pro Aufruf der Startseite. Aufrufe bisher: {claims.map((c) => c.views).join(" / ")}. Unter etwa 200 Aufrufen je Spruch ist der Unterschied meist Zufall.</p>
        </section>
        <section className="card space-y-4">
          <h2 className="text-lg">Alter der Kinder</h2>
          <Bars rows={ages} empty="Noch keine Angaben." />
        </section>
        <section className="card space-y-3">
          <h2 className="text-lg">Wer am meisten wirbt</h2>
          {top.length === 0 ? <p className="muted text-sm">Noch keine Empfehlungen.</p> : (
            <ul className="space-y-2">{top.map((t) => <li key={t.email} className="flex justify-between gap-3"><span className="min-w-0 break-all">{t.email}</span><strong>{t.c}</strong></li>)}</ul>
          )}
        </section>
        <section className="card space-y-3">
          <h2 className="text-lg">Was Eltern nervt</h2>
          {pains.length === 0 ? <p className="muted text-sm">Noch keine Antworten.</p> : (
            <ul className="list-disc space-y-1 pl-5">{pains.map((p, i) => <li key={i} className="break-words">{p.pain}</li>)}</ul>
          )}
        </section>
        <section className="card space-y-3">
          <h2 className="text-lg">Code für Testfamilien</h2>
          <p>Wer diesen Code eingibt, kommt sofort in die volle App.</p>
          <p className="display text-2xl">{testCode()}</p>
          <p className="muted break-all text-sm">Oder direkt als Link: {appUrl()}/einladung?code={testCode()}</p>
          <form action={newInviteCode}><button type="submit" className="btn-ghost">Neuer Code</button></form>
          <p className="muted text-sm">Mit einem neuen Code gilt der alte nicht mehr. Wer schon eine Boxx hat, behält den Zugang.</p>
        </section>
      </div>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Alle Wartenden ({waiting.length})</summary>
        <ul className="mt-3">
          {waiting.slice(0, 100).map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t py-2" style={{ borderColor: "var(--line)" }}>
              <strong className="w-10">{e.place}.</strong>
              <span className="min-w-0 flex-1 basis-48 break-all">{e.email}</span>
              <span className="muted">{OCCASIONS[e.occasion] ?? e.occasion}, {MONTHS[e.event_month - 1]}</span>
              <form action={inviteFromWaitlist}><input type="hidden" name="id" value={e.id} /><button type="submit" className="btn-ghost" aria-label={`${e.email} einladen`}>Einladen</button></form>
            </li>
          ))}
        </ul>
        {waiting.length > 100 && <p className="muted mt-2 text-sm">Die ersten 100. Alle findest du im CSV-Export.</p>}
      </details>

      <section className="card space-y-4" id="texte">
        <h2 className="text-lg">Deine Angaben und Demo-Link</h2>
        <p>Trag deine Daten ein. <Link className="underline" href="/impressum">Impressum</Link> und <Link className="underline" href="/datenschutz">Datenschutz</Link> füllen sich damit von selbst.</p>
        {sp.gespeichert && <p role="status" className="chip chip-ok">Gespeichert</p>}
        <form action={saveSiteTexts} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {OPERATOR_FIELDS.map((f) => (
              <div key={f.key}>
                <label className="label" htmlFor={`op-${f.key}`}>{f.label}</label>
                <input className="input" id={`op-${f.key}`} name={`op_${f.key}`} type={f.key === "email" ? "email" : "text"} defaultValue={operator[f.key]} placeholder={f.hint} />
              </div>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="wl-demo">Demo-Link</label>
            <input className="input" id="wl-demo" name="demo_url" type="url" defaultValue={getSetting("demo_url")} placeholder="https://…" />
          </div>
          <details className="space-y-4">
            <summary className="cursor-pointer font-semibold">Eigene Texte statt der Vorlage (optional)</summary>
          <div>
            <label className="label" htmlFor="wl-imp">Eigenes Impressum</label>
            <textarea className="input" id="wl-imp" name="impressum" rows={5} defaultValue={getSetting("impressum")} />
          </div>
          <div>
            <label className="label" htmlFor="wl-ds">Eigene Datenschutzerklärung</label>
            <textarea className="input" id="wl-ds" name="datenschutz" rows={8} defaultValue={getSetting("datenschutz")} />
          </div>
          </details>
          <SubmitButton className="btn">Speichern</SubmitButton>
        </form>
      </section>
    </div>
  );
}
