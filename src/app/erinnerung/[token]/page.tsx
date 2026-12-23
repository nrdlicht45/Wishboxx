import type { Metadata } from "next";
import { stopRsvpReminder } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "Erinnerung – Wishboxx", robots: { index: false, follow: false } };

export default async function StopReminderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const active = !!getDb().prepare("SELECT 1 FROM rsvps WHERE token = ? AND guest_email IS NOT NULL").get(token);
  return (
    <form action={stopRsvpReminder} className="card mx-auto max-w-md space-y-4 text-center">
      <input type="hidden" name="token" value={token} />
      <h1 className="text-2xl">{active ? "Keine Erinnerung mehr?" : "Erinnerung ist aus"}</h1>
      <p>{active ? "Deine Zusage bleibt bestehen. Wir löschen nur deine E-Mail." : "Deine E-Mail ist gelöscht. Deine Zusage bleibt bestehen."}</p>
      {active && <SubmitButton className="btn w-full">Erinnerung ausschalten</SubmitButton>}
    </form>
  );
}
