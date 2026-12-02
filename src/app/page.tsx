import { ArrowRight, Scale } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CountryGrid } from "@/components/home/CountryGrid";
import { HeroCapture } from "@/components/home/HeroCapture";
import { HowSteps } from "@/components/home/HowSteps";
import { PricingPlans } from "@/components/home/PricingPlans";

export default function HomePage() {
  return (
    <div>
      {/* Hero — compact split: copy + animated studio */}
      <section className="relative overflow-hidden border-b border-line/40">
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-azure/25 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-coral/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 top-8 h-40 w-40 rounded-full bg-teal/15 blur-2xl" />

        <div className="relative mx-auto grid max-w-[1600px] items-center gap-8 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-12 lg:py-12">
          <div className="anim-in space-y-4">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/80 px-3 py-1.5 text-ink-strong shadow-sm ring-1 ring-teal/15">
              <Scale size={16} className="text-teal" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal">
                Photo One · UAE ICP & ICAO Doc 9303
              </span>
            </div>
            <h1 className="font-display text-[clamp(1.9rem,3.8vw,2.75rem)] font-bold leading-[1.12] text-ink-strong">
              Passport & visa photos,{" "}
              <span className="bg-gradient-to-r from-teal to-azure bg-clip-text text-transparent">
                guided live
              </span>
              .
            </h1>
            <p className="max-w-md text-base leading-7 text-muted">
              Real-time oval guidance, country rules, watermarked preview — then unlock with Ziina.
            </p>
            <div className="inline-flex max-w-full flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Button href="/order/new">Start order</Button>
                <Button href="#countries" variant="outline" withArrow>
                  Check country requirements
                </Button>
              </div>
              <div className="flex w-full items-center justify-between rounded-xl border border-teal/15 bg-white/80 px-1 py-1 shadow-sm backdrop-blur-sm">
                {[
                  { v: "120+", l: "countries", tone: "text-teal" },
                  { v: "HD", l: "print file", tone: "text-ink-strong" },
                  { v: "1", l: "free retake", tone: "text-coral-deep" },
                ].map((s, i) => (
                  <div
                    key={s.l}
                    className={`flex flex-1 items-baseline justify-center gap-1.5 px-2 py-1.5 ${
                      i > 0 ? "border-l border-line/50" : ""
                    }`}
                  >
                    <span className={`font-display text-sm font-bold ${s.tone}`}>{s.v}</span>
                    <span className="text-xs font-medium text-muted">{s.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="anim-float">
            <HeroCapture />
          </div>
        </div>

        <div className="relative border-t border-line/30 bg-white/55">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-6 py-3 text-xs text-muted lg:px-12">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
              <span className="text-ink-strong">Pay securely with Ziina</span>
              <span className="text-line">·</span>
              <span>Preview before you unlock</span>
              <span className="text-line">·</span>
              <span>One free retake</span>
            </div>
            <a
              href="#how"
              className="inline-flex items-center gap-1 font-semibold text-teal hover:text-ink-strong"
            >
              How it works
              <ArrowRight size={12} />
            </a>
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" className="border-y border-line/40 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1600px] space-y-10 px-6 lg:px-12">
          <div className="mx-auto max-w-xl text-center">
            <span className="inline-flex items-center rounded-full bg-teal/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-teal">
              How it works
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-strong md:text-4xl">
              Three clear steps
            </h2>
          </div>

          <HowSteps />
        </div>
      </section>

      {/* Countries */}
      <section id="countries" className="overflow-x-hidden bg-surface py-16 md:py-20">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-12">
          <div className="mx-auto max-w-xl text-center">
            <span className="inline-flex items-center rounded-full bg-teal/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-teal">
              Destinations
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-strong md:text-4xl">
              Supported countries
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Pick a destination — photo size and background rules load automatically.
            </p>
          </div>
        </div>
        <div className="mt-10">
          <CountryGrid />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1600px] space-y-10 px-6 lg:px-12">
          <div className="mx-auto max-w-xl text-center">
            <span className="inline-flex items-center rounded-full bg-teal/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-teal">
              Pricing
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-strong md:text-4xl">
              Simple plans
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Preview first, then unlock with Ziina. One free retake included.
            </p>
          </div>

          <PricingPlans />
        </div>
      </section>
    </div>
  );
}
