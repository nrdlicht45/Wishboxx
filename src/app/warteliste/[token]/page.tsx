import type { Metadata } from "next";
import Link from "next/link";
import { confirmWaitlist, leaveWaitlist } from "@/app/waitlistActions";
import { SubmitButton } from "@/components/SubmitButton";
import { WaitlistShare } from "@/components/WaitlistShare";
import { IconBubble } from "@/components/Icon";
import { appUrl } from "@/lib/format";
import { countReferrals, getEntry, getRanked, getSetting, PLACES_PER_REFERRAL, REFERRALS_FOR_INSTANT } from "@/lib/waitlist";

export const metadata: Metadata = { title: "Dein Platz – Wishboxx", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Persönliche Seite aus der Bestätigungs-Mail: bestätigen, Platz sehen, teilen, abmelden. */
export default async function PlacePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const entry = getEntry(token);
  if (!entry) {
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <h1 className="text-2xl">Diesen Eintrag gibt es nicht mehr</h1>
        <p>Vielleicht ist der Link zu alt. Trag dich einfach noch einmal ein.</p>
        <Link href="/warteliste" className="btn">Auf die Warteliste</Link>
      </div>
    );
  }
  if (!entry.confirmed_at) {
    return (
      <form action={confirmWaitlist} className="card mx-auto max-w-md space-y-4 text-center">
        <input type="hidden" name="token" value={token} />
        <span className="flex justify-center"><IconBubble name="mail" size={88} /></span>
        <h1 className="text-2xl leading-tight">Schön, dass du dabei sein willst!</h1>
        <p>Bestätige kurz deine E-Mail. Dann steht dein Platz fest, und wir melden uns rechtzeitig vor der nächsten Feier.</p>
        <SubmitButton className="btn w-full text-lg">E-Mail bestätigen</SubmitButton>
      </form>
    );
  }
  const refs = countReferrals(entry.id);
  const demo = getSetting("demo_url");
  const place = entry.invited_at ? null : getRanked().find((e) => e.id === entry.id)?.place;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <section className="space-y-1 rounded-[1.75rem] px-6 py-8 text-center text-white" style={{ background: "var(--grad-deep)", boxShadow: "var(--shadow)" }}>
        {entry.invited_at ? (
          <>
            <h1 className="text-4xl leading-tight">Du bist dabei!</h1>
            <p className="pb-4 text-lg">Pack jetzt eure erste Kiste.</p>
            <Link href={`/einladung?code=${encodeURIComponent(entry.invite_token ?? "")}`}
              className="inline-flex min-h-12 items-center rounded-full bg-white px-7 text-lg font-semibold" style={{ color: "#2a2140" }}>
              Loslegen
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-lg font-medium">Du bist auf Platz <span className="display block text-8xl leading-tight">{place}</span></h1>
            <p>Deine Einladung kommt rechtzeitig vor der nächsten Feier.</p>
          </>
        )}
      </section>
      {!entry.invited_at && (
        <section className="card space-y-4">
          <h2 className="text-xl leading-snug">Früher rein? Hol andere Eltern dazu.</h2>
          <p>Für jede Familie, die über deinen Link kommt, rückst du {PLACES_PER_REFERRAL} Plätze vor.</p>
          <WaitlistShare url={`${appUrl()}/w/${entry.ref_code}`} />
          <div className="flex gap-2" aria-hidden="true">
            {Array.from({ length: REFERRALS_FOR_INSTANT }, (_, i) => (
              <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i < refs ? "var(--violet)" : "var(--line)" }} />
            ))}
          </div>
          <p className="muted text-sm">
            {refs === 0 ? "Noch keine Familie eingeladen." : `${refs} ${refs === 1 ? "Familie" : "Familien"} über deinen Link.`} Ab {REFERRALS_FOR_INSTANT} bist du sofort dabei.
          </p>
        </section>
      )}
      {demo && !entry.invited_at && <a href={demo} className="btn-ghost w-full">Solange die Demo ansehen</a>}
      <form action={leaveWaitlist} className="text-center">
        <input type="hidden" name="token" value={token} />
        <button type="submit" className="muted min-h-11 text-sm underline">Abmelden und meine Daten löschen</button>
      </form>
    </div>
  );
}
