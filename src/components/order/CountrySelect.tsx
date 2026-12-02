"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WizardSplit } from "@/components/order/WizardSplit";
import { useDocuments } from "@/hooks/useAppStore";
import { toOrderDocument } from "@/lib/documents";
import { readOrderSession, writeOrderSession } from "@/lib/order-session";
import { cn } from "@/lib/cn";

export function CountrySelect() {
  const router = useRouter();
  const { docs, ready } = useDocuments({ activeOnly: true });
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    if (!ready || docs.length === 0) return;
    const saved = readOrderSession().document;
    if (saved && docs.some((d) => d.id === saved.id)) {
      setSelectedId(saved.id);
    } else {
      setSelectedId(docs[0].id);
    }
  }, [ready, docs]);

  function continueNext() {
    const selected = docs.find((d) => d.id === selectedId) ?? docs[0];
    if (!selected) return;
    writeOrderSession({ document: toOrderDocument(selected) });
    router.push("/order/new/guidelines");
  }

  return (
    <WizardSplit
      imageSrc="/how/wizard-country.jpg"
      imageAlt="Choose destination country for photo rules"
      caption="Rules load from the country master — size, background, framing"
      wideForm
    >
      <span className="label-kicker text-teal">Step 02</span>
      <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
        Select destination
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        Photo size, background, price, and guidelines come from the live country master.
      </p>

      <div className="mt-6 space-y-3">
        {!ready ? (
          <p className="text-sm text-muted">Loading countries…</p>
        ) : docs.length === 0 ? (
          <p className="text-sm text-muted">No active countries. Ask ops to enable masters.</p>
        ) : (
          docs.map((d) => {
            const active = d.id === selectedId;
            return (
              <label
                key={d.id}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition sm:items-center",
                  active
                    ? "border-teal/40 bg-teal/[0.06] ring-1 ring-teal/20"
                    : "border-line/50 bg-surface/50 hover:border-teal/25 hover:bg-white",
                )}
              >
                <input
                  type="radio"
                  name="doc"
                  className="sr-only"
                  checked={active}
                  onChange={() => setSelectedId(d.id)}
                />
                <span className="relative mt-0.5 h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-line/50 sm:mt-0">
                  <Image
                    src={`https://flagcdn.com/w80/${d.flag}.png`}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-ink-strong">
                      {d.name}
                    </span>
                    <span className="rounded-md bg-teal/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-teal">
                      {d.size}
                    </span>
                    <span className="rounded-md bg-ink-strong/5 px-2 py-0.5 text-[11px] font-bold text-ink-strong">
                      AED {d.priceAed.toFixed(2)}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-muted">{d.doc}</span>
                  <span className="mt-0.5 block text-xs text-muted/90">{d.blurb}</span>
                </span>

                <span
                  className={cn(
                    "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full sm:mt-0",
                    active ? "bg-teal text-white" : "bg-line/35 text-transparent",
                  )}
                >
                  <Check size={14} strokeWidth={2.75} />
                </span>
              </label>
            );
          })
        )}
      </div>

      <div className="mt-7 flex items-center justify-between gap-3">
        <Button href="/order/new" variant="ghost">
          Back
        </Button>
        <Button onClick={continueNext} className="min-w-[140px]" disabled={!selectedId}>
          Continue
        </Button>
      </div>
    </WizardSplit>
  );
}
