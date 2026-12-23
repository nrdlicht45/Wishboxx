import type { Section } from "@/lib/legal";

/** Eigener Text aus dem Admin-Bereich geht vor; sonst die ausgefüllte Vorlage. */
export function LegalPage({ title, custom, sections }: { title: string; custom: string; sections: Section[] | null }) {
  return (
    <article className="card mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl">{title}</h1>
      {custom ? (
        <p className="whitespace-pre-line break-words">{custom}</p>
      ) : sections ? (
        sections.map((s) => (
          <section key={s.title} className="space-y-1">
            <h2 className="text-lg">{s.title}</h2>
            <p className="whitespace-pre-line break-words">{s.text}</p>
          </section>
        ))
      ) : (
        <p>Dieser Text folgt noch.</p>
      )}
    </article>
  );
}
