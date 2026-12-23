"use client";
import { startTransition, useActionState } from "react";
import Link from "next/link";
import { joinWaitlist, type WaitlistState } from "@/app/waitlistActions";
import { Icon } from "./Icon";

export function WaitlistForm({
  occasions, months, ages, startMonth, claim, source, refCode,
}: {
  occasions: [string, string][];
  /** Monate ab dem nächsten, damit die naheliegenden oben stehen */
  months: { value: number; label: string }[];
  ages: string[];
  startMonth: number;
  claim: string;
  source: string;
  refCode: string;
}) {
  const [state, action, pending] = useActionState<WaitlistState | undefined, FormData>(joinWaitlist, undefined);
  if (state?.sent) {
    return (
      <div className="card space-y-3 text-center" role="status">
        <span className="ic-bubble mx-auto" style={{ width: 72, height: 72 }}><Icon name="mail" size={32} /></span>
        <h1 className="text-2xl">Nur noch ein Tipp</h1>
        <p>Wir haben dir an <strong className="break-all">{state.email}</strong> eine Mail geschickt. Bestätige sie, dann steht dein Platz fest.</p>
        <p className="muted text-sm">Nichts da? Schau kurz im Spam-Ordner nach.</p>
        {state.devLink && <p className="text-xs">Entwicklungsmodus (kein E-Mail-Versand eingerichtet): <a className="underline" href={state.devLink}>Link öffnen</a></p>}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="space-y-1 px-1">
        <h1 className="text-3xl leading-tight">Wann ist bei euch das nächste Fest?</h1>
        <p className="muted">Dann kommt deine Einladung genau rechtzeitig.</p>
      </div>
      <form
        action={action}
        // Eigener Aufruf statt React-Standard: So bleiben die Eingaben bei einem Fehler stehen
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => action(fd));
        }}
        className="card space-y-4"
      >
        <input type="hidden" name="claim" value={claim} />
        <input type="hidden" name="source" value={source} />
        <input type="hidden" name="ref" value={refCode} />
        <div className="hidden" aria-hidden="true">
          <label htmlFor="wl-website">Bitte leer lassen</label>
          <input id="wl-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="wl-occasion">Anlass</label>
            <select className="input" id="wl-occasion" name="occasion" defaultValue="birthday">
              {occasions.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="wl-month">Monat</label>
            <select className="input" id="wl-month" name="month" defaultValue={startMonth}>
              {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
        </div>
        <fieldset>
          <legend className="label">Wie alt sind deine Kinder?</legend>
          <div className="grid grid-cols-4 gap-2">
            {ages.map((a) => (
              <label key={a} className="age-pill">
                <input type="checkbox" name="ages" value={a} className="sr-only" />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="label" htmlFor="wl-pain">Was nervt dich am meisten? (freiwillig)</label>
          <input className="input" id="wl-pain" name="pain" maxLength={300} placeholder="z.B. doppelte Geschenke" />
        </div>
        <div>
          <label className="label" htmlFor="wl-email">Deine E-Mail</label>
          <input className="input" id="wl-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="name@beispiel.de" />
        </div>
        {state?.error && <p role="alert" className="text-sm font-semibold" style={{ color: "var(--pink-ink)" }}>{state.error}</p>}
        <button type="submit" className="btn w-full text-lg" disabled={pending}>{pending ? "Einen Moment…" : "Platz sichern"}</button>
      </form>
      <p className="muted px-1 text-sm">
        Wir schreiben dir nur zu Wishboxx. Abmelden geht jederzeit mit einem Tipp. Mehr dazu im <Link className="underline" href="/datenschutz">Datenschutz</Link>.
      </p>
    </div>
  );
}
