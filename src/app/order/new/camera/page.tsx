import { WizardStepper } from "@/components/order/WizardStepper";
import { LiveCamera } from "@/components/order/LiveCamera";

export default function CameraPage() {
  return (
    <div>
      <WizardStepper current={3} />
      <div className="mx-auto max-w-[1600px] px-6 py-8 lg:px-12 lg:py-10">
        <LiveCamera />
      </div>
    </div>
  );
}
