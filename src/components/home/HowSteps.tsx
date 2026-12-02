import Image from "next/image";

const steps = [
  {
    n: "01",
    title: "Choose destination & document",
    copy: "Select the country and document type. Photo size, background, and framing rules are applied automatically.",
    detail: "USA · UAE · UK · Schengen · India + more",
    image: "/how/country-v1.jpg",
  },
  {
    n: "02",
    title: "Capture with live guidance",
    copy: "Use the camera with an on-screen oval and lighting tips, or upload a clear photo if camera access is unavailable.",
    detail: "Live checks · oval guide · upload fallback",
    image: "/how/capture-v1.jpg",
  },
  {
    n: "03",
    title: "Review, pay, then download",
    copy: "Confirm the watermarked preview. After Ziina payment, download the clean file and receive an email copy.",
    detail: "Watermark first · Ziina unlock · 1 free retake",
    image: "/how/unlock-v1.jpg",
  },
];

export function HowSteps() {
  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-3">
      {steps.map((step, i) => (
        <article
          key={step.n}
          className="how-card group flex h-full flex-col overflow-hidden rounded-2xl border border-line/60 bg-white shadow-sm"
          style={{ animationDelay: `${i * 0.14}s` }}
        >
          <div className="relative aspect-[4/3] shrink-0 bg-[#f7fafc]">
            <div className="absolute inset-4">
              <Image
                src={step.image}
                alt={step.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-contain object-center transition duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <span className="how-step-badge absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-teal font-display text-sm font-bold text-white shadow-md">
              {step.n}
            </span>
          </div>

          <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
            <h3 className="min-h-[3.5rem] font-display text-xl font-bold leading-snug text-ink-strong md:text-[1.35rem]">
              {step.title}
            </h3>
            <p className="mt-3 flex-1 text-[15px] leading-7 text-muted">{step.copy}</p>
            <div className="mt-5 border-t border-line/50 pt-4">
              <p className="text-sm font-semibold text-ink-strong transition group-hover:text-teal">
                {step.detail}
              </p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
