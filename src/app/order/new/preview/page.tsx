import { WizardStepper } from "@/components/order/WizardStepper";
import { PreviewCheckout } from "@/components/order/PreviewCheckout";

export default function PreviewPage() {
  return (
    <div>
      <WizardStepper current={4} />
      <PreviewCheckout />
    </div>
  );
}
