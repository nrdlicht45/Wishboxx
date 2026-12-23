import Link from "next/link";

export const metadata = { title: "Konto gelöscht – Wishboxx", robots: { index: false } };

export default function DeletedPage() {
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <h1 className="text-2xl">Dein Konto ist gelöscht</h1>
      <p>Danke, dass du Wishboxx ausprobiert hast.</p>
      <Link href="/" className="btn-ghost">Zur Startseite</Link>
    </div>
  );
}
