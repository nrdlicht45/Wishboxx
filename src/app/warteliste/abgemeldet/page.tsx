import Link from "next/link";

export const metadata = { title: "Abgemeldet – Wishboxx", robots: { index: false } };

export default function LeftPage() {
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <h1 className="text-2xl">Du bist abgemeldet</h1>
      <p>Deine E-Mail und alle Angaben sind gelöscht. Du bekommst keine Post mehr von der Warteliste.</p>
      <Link href="/" className="btn-ghost">Zur Startseite</Link>
    </div>
  );
}
