import { WizardStepper } from "@/components/order/WizardStepper";
import { CountrySelect } from "@/components/order/CountrySelect";

export default function CountryPage() {
  return (
    <div>
      <WizardStepper current={1} />
      <CountrySelect />
    </div>
  );
}
