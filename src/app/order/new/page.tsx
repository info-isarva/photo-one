import { WizardStepper } from "@/components/order/WizardStepper";
import { ApplicantForm } from "@/components/order/ApplicantForm";

export default function NewOrderDetailsPage() {
  return (
    <div>
      <WizardStepper current={0} />
      <ApplicantForm />
    </div>
  );
}
