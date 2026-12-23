import { InviteForm } from "@/components/InviteForm";

export const metadata = { title: "Einladung – Wishboxx", robots: { index: false }, referrer: "no-referrer" as const };

export default async function InvitePage({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  const { code } = await searchParams;
  return (
    <div className="card mx-auto max-w-md space-y-4">
      <h1 className="text-3xl leading-tight">Schön, dass du <span className="g">dabei bist</span></h1>
      <p className="muted">Mit deinem Code packst du sofort eure erste Kiste.</p>
      <InviteForm code={typeof code === "string" ? code.slice(0, 60) : ""} />
    </div>
  );
}
