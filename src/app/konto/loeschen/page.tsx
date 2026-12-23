import Link from "next/link";
import { deleteMyAccount } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const metadata = { title: "Konto löschen – Wishboxx" };

export default async function DeleteAccountPage() {
  const user = await requireUser();
  const count = getDb()
    .prepare(
      `SELECT (SELECT COUNT(*) FROM lists WHERE user_id = @id) AS lists, (SELECT COUNT(*) FROM recipients WHERE user_id = @id) AS kids,
        (SELECT COUNT(*) FROM lists WHERE user_id = @id AND archived = 0 AND event_date >= date('now')) AS upcoming`,
    )
    .get({ id: user.id }) as { lists: number; kids: number; upcoming: number };
  if (user.is_admin) {
    return (
      <div className="card mx-auto max-w-md space-y-4">
        <h1 className="text-2xl">Admin-Konto</h1>
        <p>Dieses Konto verwaltet Wishboxx und lässt sich hier nicht löschen. Sonst hätte niemand mehr Zugang zum Admin-Bereich.</p>
        <Link href="/familie" className="btn-ghost">Zurück</Link>
      </div>
    );
  }
  return (
    <form action={deleteMyAccount} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-3xl leading-tight">Konto löschen?</h1>
      <p>Das wird sofort und endgültig gelöscht:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>{count.lists} {count.lists === 1 ? "Boxx" : "Boxen"} mit allen Wünschen und Fotos</li>
        <li>{count.kids} {count.kids === 1 ? "Kinderprofil" : "Kinderprofile"} mit Merkzettel</li>
        <li>alle Reservierungen und Zusagen deiner Gäste</li>
        <li>dein Name und deine E-Mail, auch auf der Warteliste</li>
      </ul>
      {count.upcoming > 0 && (
        <p className="font-semibold" style={{ color: "var(--pink-ink)" }}>
          {count.upcoming === 1 ? "Ein Fest steht" : `${count.upcoming} Feste stehen`} noch bevor. Deine Gäste kommen dann nicht mehr auf die Boxx, und wir sagen ihnen nicht Bescheid.
        </p>
      )}
      <p className="muted text-sm">In Sicherungskopien bleiben die Daten noch bis zu 14 Tage, danach sind sie auch dort weg.</p>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="sure" required className="h-5 w-5" /> Ja, alles löschen
      </label>
      <div className="flex flex-wrap gap-3">
        <SubmitButton className="btn">Konto endgültig löschen</SubmitButton>
        <Link href="/familie" className="btn-ghost">Abbrechen</Link>
      </div>
    </form>
  );
}
