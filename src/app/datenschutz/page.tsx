import { getSetting } from "@/lib/waitlist";

export const metadata = { title: "Datenschutz – Wishboxx" };
export const dynamic = "force-dynamic";

/** Text wird im Admin-Bereich unter „Warteliste“ gepflegt. */
export default function Page() {
  return (
    <article className="card mx-auto max-w-2xl space-y-3">
      <h1 className="text-3xl">Datenschutz</h1>
      <p className="whitespace-pre-line break-words">{getSetting("datenschutz") || "Dieser Text folgt noch."}</p>
    </article>
  );
}
