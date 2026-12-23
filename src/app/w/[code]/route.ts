import { redirect } from "next/navigation";

/** Kurzer Empfehlungs-Link → Startseite, die Empfehlung wandert im Link mit (kein Cookie). */
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  redirect(`/?q=empfehlung&w=${encodeURIComponent(code.slice(0, 20))}`);
}
