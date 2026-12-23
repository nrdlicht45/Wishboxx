import { redirect } from "next/navigation";
import { WaitlistForm } from "@/components/WaitlistForm";
import { OCCASIONS } from "@/lib/repo";
import { cleanSource } from "@/lib/ranking";
import { AGES, canStart, CLAIMS, MONTHS } from "@/lib/waitlist";

export const metadata = { title: "Warteliste – Wishboxx" };

export default async function WaitlistPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await canStart()) redirect("/start");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const now = new Date().getMonth(); // 0-basiert
  const months = MONTHS.map((_, i) => (now + 1 + i) % 12).map((m) => ({ value: m + 1, label: MONTHS[m] }));
  return (
    <div className="mx-auto max-w-md">
      <WaitlistForm occasions={Object.entries(OCCASIONS)} months={months} ages={AGES} startMonth={months[0].value}
        claim={Object.hasOwn(CLAIMS, one("c")) ? one("c") : ""} source={cleanSource(one("q"))} refCode={one("w").slice(0, 20)} />
    </div>
  );
}
