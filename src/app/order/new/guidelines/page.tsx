import { WizardStepper } from "@/components/order/WizardStepper";
import { GuidelinesPanel } from "@/components/order/GuidelinesPanel";

export default function GuidelinesPage() {
  return (
    <div>
      <WizardStepper current={2} />
      <GuidelinesPanel />
    </div>
  );
}
