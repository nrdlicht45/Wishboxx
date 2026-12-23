import { LegalPage } from "@/components/LegalPage";
import { datenschutz, operatorComplete } from "@/lib/legal";
import { getOperator, getSetting } from "@/lib/waitlist";

export const metadata = { title: "Datenschutz – Wishboxx" };
export const dynamic = "force-dynamic";

export default function Page() {
  const operator = getOperator();
  return <LegalPage title="Datenschutz" custom={getSetting("datenschutz")} sections={operatorComplete(operator) ? datenschutz(operator) : null} />;
}
