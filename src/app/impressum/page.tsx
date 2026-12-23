import { LegalPage } from "@/components/LegalPage";
import { impressum, operatorComplete } from "@/lib/legal";
import { getOperator, getSetting } from "@/lib/waitlist";

export const metadata = { title: "Impressum – Wishboxx" };
export const dynamic = "force-dynamic";

export default function Page() {
  const operator = getOperator();
  return <LegalPage title="Impressum" custom={getSetting("impressum")} sections={operatorComplete(operator) ? impressum(operator) : null} />;
}
