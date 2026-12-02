"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

const steps = [
  { label: "Applicant", full: "Applicant Details", href: "/order/new" },
  { label: "Country", full: "Country Selection", href: "/order/new/country" },
  { label: "Rules", full: "Consular Rules", href: "/order/new/guidelines" },
  { label: "Studio", full: "Biometric Studio", href: "/order/new/camera" },
  { label: "Pay", full: "Verification & Pay", href: "/order/new/preview" },
];

export function WizardStepper({ current }: { current: number }) {
  return (
    <nav
      aria-label="Order progress"
      className="w-full overflow-x-hidden border-b border-teal/10 bg-gradient-to-b from-azure-soft/80 via-surface-low to-surface"
    >
      <div className="mx-auto max-w-[1200px] px-3 pb-5 pt-7 sm:px-6 sm:pb-7 sm:pt-10 lg:px-10">
        <ol className="grid grid-cols-5">
          {steps.map((step, i) => {
            const done = i < current;
            const active = i === current;
            const upcoming = !done && !active;
            const clickable = done;
            const leftFilled = i > 0 && i <= current;
            const rightFilled = i < steps.length - 1 && i < current;

            const circle = (
              <span
                className={cn(
                  "relative z-10 grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold sm:h-8 sm:w-8 sm:text-xs",
                  done && "bg-teal text-white",
                  active &&
                    "bg-coral text-white shadow-[0_6px_16px_-4px_rgba(255,109,77,0.55)]",
                  upcoming && "border border-line/80 bg-white text-muted",
                )}
              >
                {done ? <Check size={14} strokeWidth={2.75} /> : i + 1}
              </span>
            );

            const labels = (
              <span className="mt-2 flex w-full min-w-0 flex-col items-center gap-0.5 px-0.5 sm:mt-3 sm:px-1">
                <span
                  className={cn(
                    "max-w-full truncate text-center text-[9px] font-bold uppercase tracking-[0.08em] sm:text-[10px] sm:tracking-[0.14em]",
                    active ? "text-coral-deep" : "text-muted",
                  )}
                >
                  {/* Short on mobile so 5 columns stay centered */}
                  <span className="sm:hidden">{active ? "Now" : `Step ${i + 1}`}</span>
                  <span className="hidden sm:inline">
                    {active ? "In progress" : `Step ${String(i + 1).padStart(2, "0")}`}
                  </span>
                </span>
                <span
                  className={cn(
                    "w-full truncate text-center text-[11px] font-semibold leading-tight sm:text-sm",
                    active || done ? "text-ink-strong" : "text-muted",
                  )}
                >
                  <span className="sm:hidden">{step.label}</span>
                  <span className="hidden sm:inline">{step.full}</span>
                </span>
              </span>
            );

            const content = clickable ? (
              <Link
                href={step.href}
                className="relative z-10 flex w-full min-w-0 cursor-pointer flex-col items-center outline-none"
                aria-label={`Go back to ${step.full}`}
              >
                <span className="transition group-hover:scale-105 hover:scale-105">
                  {circle}
                </span>
                {labels}
              </Link>
            ) : (
              <div
                className="relative z-10 flex w-full min-w-0 flex-col items-center"
                aria-current={active ? "step" : undefined}
              >
                {circle}
                {labels}
              </div>
            );

            return (
              <li
                key={step.href}
                className={cn(
                  "relative flex min-w-0 flex-col items-center",
                  upcoming && "opacity-55",
                )}
              >
                {i > 0 ? (
                  <div
                    className="pointer-events-none absolute left-0 right-1/2 top-3.5 h-0.5 -translate-y-1/2 sm:top-4"
                    aria-hidden
                  >
                    <div className="absolute inset-0 bg-line/70" />
                    <div
                      className={cn(
                        "absolute inset-y-0 left-0 bg-teal transition-all duration-300",
                        leftFilled ? "w-full" : "w-0",
                      )}
                    />
                  </div>
                ) : null}

                {i < steps.length - 1 ? (
                  <div
                    className="pointer-events-none absolute left-1/2 right-0 top-3.5 h-0.5 -translate-y-1/2 sm:top-4"
                    aria-hidden
                  >
                    <div className="absolute inset-0 bg-line/70" />
                    <div
                      className={cn(
                        "absolute inset-y-0 left-0 bg-teal transition-all duration-300",
                        rightFilled ? "w-full" : "w-0",
                      )}
                    />
                  </div>
                ) : null}

                {content}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
