import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Check, Lock, ShieldCheck, Sparkles, Users } from "lucide-react";

const plans = [
  {
    id: "standard",
    label: "One person",
    name: "Standard",
    price: "25",
    unit: "/ photo",
    features: ["1 digital photo", "Live guidance", "Preview before pay", "1 free retake"],
    cta: "Get Standard",
    featured: false,
    icon: Sparkles,
  },
  {
    id: "family",
    label: "Up to 4 people",
    name: "Family",
    price: "45",
    unit: "/ order",
    features: ["Up to 4 photos", "Same easy flow", "Preview before pay", "1 free retake each"],
    cta: "Get Family",
    featured: true,
    icon: Users,
  },
];

export function PricingPlans() {
  return (
    <div className="overflow-hidden rounded-3xl border border-line/50 bg-white shadow-[0_20px_50px_-28px_rgba(13,148,136,0.35)]">
      <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
        {/* Visual panel */}
        <div className="relative min-h-[240px] bg-azure-soft lg:min-h-full">
          <Image
            src="/how/pricing-visual.jpg"
            alt="Passport photo ready to download after payment"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-strong/40 via-transparent to-transparent" />
        </div>

        {/* Plans */}
        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 md:p-7">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <article
                key={plan.id}
                className={`flex flex-col rounded-2xl p-5 transition hover:-translate-y-1 ${
                  plan.featured
                    ? "bg-gradient-to-br from-ink-strong to-teal text-white shadow-lg shadow-teal/20"
                    : "border border-line/60 bg-surface-low/50 text-ink-strong"
                }`}
              >
                {plan.featured ? (
                  <span className="mb-3 w-fit rounded-full bg-coral px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Best value
                  </span>
                ) : (
                  <span className="mb-3 h-[22px]" />
                )}

                <div className="flex items-center gap-2.5">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${
                      plan.featured ? "bg-white/15 text-white" : "bg-teal/10 text-teal"
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <div>
                    <p className={`text-[11px] font-semibold ${plan.featured ? "text-white/70" : "text-muted"}`}>
                      {plan.label}
                    </p>
                    <h3 className="font-display text-xl font-bold leading-none">{plan.name}</h3>
                  </div>
                </div>

                <div className="mt-5 flex items-end gap-1">
                  <span className="font-display text-4xl font-bold tracking-tight">AED {plan.price}</span>
                  <span className={`mb-1 text-xs ${plan.featured ? "text-white/70" : "text-muted"}`}>
                    {plan.unit}
                  </span>
                </div>

                <ul className="mt-4 flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check
                        size={14}
                        className={plan.featured ? "text-white/90" : "text-teal"}
                      />
                      <span className={plan.featured ? "text-white/90" : "text-ink"}>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/order/new"
                  className={`mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold tracking-wide ${
                    plan.featured ? "btn-coral" : "btn-cta-teal"
                  }`}
                >
                  <span>{plan.cta}</span>
                  <ArrowRight size={16} strokeWidth={2.5} />
                </Link>
              </article>
            );
          })}
        </div>
      </div>

      {/* Included with every plan */}
      <div className="flex flex-col gap-3 bg-surface-low/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink-strong">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-teal" />
            ICP & ICAO aligned
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={14} className="text-teal" />
            Local data privacy
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Camera size={14} className="text-teal" />
            One free retake
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={14} className="text-teal" />
            Secure via Ziina
          </span>
        </div>
        <p className="max-w-md text-[11px] leading-4 text-muted sm:text-right">
          Independent service — issuing authorities retain final acceptance. No visa/passport
          approval guarantee.
        </p>
      </div>
    </div>
  );
}
