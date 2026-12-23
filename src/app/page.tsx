import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Icon, IconBubble } from "@/components/Icon";
import { ClaimView } from "@/components/ClaimView";
import { canStart, CLAIMS, getSetting } from "@/lib/waitlist";

/** Was Wishboxx abnimmt – als Checkliste im Hero. */
const CHECKS = [
  "Merkt sich, was sich deine Kinder wünschen",
  "Schlägt Passendes altersgerecht vor",
  "Sammelt Zu- und Absagen zur Feier",
  "Erinnert Gäste automatisch an die Kiste und die Feier",
  "Meldet dir aktiv, was sich tut",
];

const FEATURES = [
  {
    icon: "gift",
    title: "Eine Boxx für jedes Fest",
    text: "Geburtstag, Weihnachten, Ostern, Einschulung: Wünsche sammeln, Gäste suchen sich etwas aus – online oder im Laden um die Ecke. Wie die Geschenkekiste im Spielwarenladen, nur ohne Anfahrt.",
  },
  {
    icon: "wallet",
    title: "Budget-Rahmen für Gäste",
    text: "Lege fest, was ein Geschenk kosten soll (z.B. 10–15 €). Gäste sehen zuerst passende Wünsche – kein unangenehmes Nachfragen in der Kita-WhatsApp-Gruppe.",
  },
  {
    icon: "eyeoff",
    title: "Überraschung bleibt Überraschung",
    text: "Wähle, ob du siehst, wer was schenkt – oder gar nichts bis nach dem Fest. Gäste sehen trotzdem, was schon vergeben ist. Keine doppelten Geschenke mehr.",
  },
  {
    icon: "link",
    title: "Gäste brauchen keinen Account",
    text: "Link per WhatsApp teilen, Gäste tippen auf „Ich schenke das“ – fertig. Ohne App, ohne Registrierung, auch für Oma.",
  },
  {
    icon: "sparkle",
    title: "KI-Ideen, die wirklich passen",
    text: "Alter, Interessen, No-Gos (z.B. kein Plastik, keine Süßigkeiten) und „hat schon“ – die KI schlägt nur Sinnvolles vor. Mit einem Tipp auf die Liste.",
  },
  {
    icon: "users",
    title: "Gruppengeschenke",
    text: "Das Fahrrad ist zu teuer für einen? Mehrere Gäste legen zusammen, der Fortschrittsbalken zeigt, wie viel noch fehlt.",
  },
  {
    icon: "mail",
    title: "Danke-Liste",
    text: "Nach dem Fest siehst du, wer was geschenkt hat, und hakst Dankeskarten ab. Erhaltenes wandert automatisch in „hat schon“.",
  },
  {
    icon: "check",
    title: "Zu- und Absagen an einem Ort",
    text: "Gäste sagen über denselben Link zu oder ab – mit Anzahl der Kinder. Du siehst sofort, wer kommt und wer sich noch nicht gemeldet hat, und erinnerst per WhatsApp mit einem Tipp.",
  },
  {
    icon: "calendar",
    title: "Ein Profil, alle Anlässe",
    text: "Geburtstag, Ostern, Weihnachten, Einschulung: mehrere Listen pro Kind. Offene Wünsche übernimmst du mit einem Klick in die nächste Liste.",
  },
];

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await getCurrentUser()) redirect("/dashboard");
  const waiting = !(await canStart());
  // Im Wartelisten-Modus laufen drei Werbesprüche zufällig gegeneinander (ohne Cookie, der Spruch wandert im Link mit)
  const keys = Object.keys(CLAIMS);
  const claimKey = waiting ? keys[Math.floor(Math.random() * keys.length)] : keys[0];
  const claim = CLAIMS[claimKey];
  const sp = await searchParams;
  const params = new URLSearchParams({ c: claimKey });
  const source = sp.q ?? sp.utm_source;
  if (typeof source === "string") params.set("q", source.slice(0, 60));
  if (typeof sp.w === "string") params.set("w", sp.w.slice(0, 20));
  const joinHref = `/warteliste?${params}`;
  const demo = getSetting("demo_url");
  return (
    <div className="space-y-14">
      {waiting && <ClaimView claim={claimKey} />}
      <section className="flex flex-col items-center gap-5 py-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold"
          style={{ background: "color-mix(in srgb, var(--card) 70%, transparent)" }}>
          <Icon name="heart" size={15} /> Geburtstag · Weihnachten · Ostern · Einschulung
        </span>
        <h1 className="max-w-3xl text-4xl leading-tight sm:text-6xl">
          {claim.text} <span className="g">{claim.accent}</span>
        </h1>
        <ul className="card w-full max-w-md space-y-3 text-left" aria-label="Was Wishboxx für dich erledigt">
          {CHECKS.map((c) => (
            <li key={c} className="flex items-center gap-3 text-base font-medium sm:text-lg">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "var(--grad)" }}>
                <Icon name="check" size={16} />
              </span>
              {c}
            </li>
          ))}
          <li className="display border-t pt-3 text-center text-lg" style={{ borderColor: "var(--line)" }}>
            … damit du nicht an <span className="g">alles</span> denken musst.
          </li>
        </ul>
        <div className="flex flex-wrap justify-center gap-3">
          {waiting ? (
            <>
              <Link href={joinHref} className="btn text-lg">Auf die Warteliste</Link>
              {demo && <a href={demo} className="btn-ghost text-lg">Demo ansehen</a>}
            </>
          ) : (
            <>
              <Link href="/start" className="btn text-lg">Erste Boxx packen – in 60 Sekunden</Link>
              <Link href="/login" className="btn-ghost text-lg">Anmelden</Link>
            </>
          )}
        </div>
        {waiting && (
          <div className="space-y-1">
            <p className="muted">Wishboxx startet bald. Wir laden dich rechtzeitig vor der nächsten Feier ein.</p>
            <Link href="/einladung" className="inline-flex min-h-11 items-center font-semibold underline">Ich habe einen Einladungscode</Link>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
          {!waiting && <span className="inline-flex items-center gap-2"><span className="dot" />ohne Konto starten</span>}
          <span className="inline-flex items-center gap-2"><span className="dot" />Gäste brauchen keine App</span>
          <span className="inline-flex items-center gap-2"><span className="dot" />Zu- und Absagen im Blick</span>
          <span className="inline-flex items-center gap-2"><span className="dot" />nie wieder doppelte Geschenke</span>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-center text-3xl">Du denkst an alles. <span className="g">Wishboxx denkt mit.</span></h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card space-y-2">
              <IconBubble name={f.icon} />
              <h3 className="font-bold">{f.title}</h3>
              <p className="muted text-sm">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="banner flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="display text-2xl">Bereit für das nächste Fest?</p>
          <p className="mt-1 text-sm opacity-90">{waiting ? "Sichere dir jetzt deinen Platz auf der Warteliste." : "Drei Fragen, die KI packt die Ideen ein – kein Konto nötig."}</p>
        </div>
        <Link href={waiting ? joinHref : "/start"} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold" style={{ color: "#2a2140" }}>
          {waiting ? "Platz sichern" : "Jetzt starten"}
        </Link>
      </section>
    </div>
  );
}
