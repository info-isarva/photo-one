"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Glasses, Ruler, ScanFace, SunMedium } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WizardSplit } from "@/components/order/WizardSplit";
import { useDocuments } from "@/hooks/useAppStore";
import { DEFAULT_DOCUMENTS, type DocumentOption } from "@/lib/documents";
import { readOrderSession } from "@/lib/order-session";

const ICONS = [ScanFace, SunMedium, Glasses, Ruler];

export function GuidelinesPanel() {
  const { docs, ready } = useDocuments({ activeOnly: true });
  const [docId, setDocId] = useState("");

  useEffect(() => {
    const saved = readOrderSession().document;
    if (saved) setDocId(saved.id);
  }, []);

  const document: DocumentOption = useMemo(() => {
    const fromStore = docs.find((d) => d.id === docId);
    if (fromStore) return fromStore;
    return docs[0] ?? DEFAULT_DOCUMENTS[0];
  }, [docs, docId]);

  return (
    <WizardSplit
      imageSrc="/how/wizard-guidelines.jpg"
      imageAlt="Biometric passport photo studio guidelines"
      caption={`${document.size} · ${document.background} · live country master`}
    >
      <span className="label-kicker text-teal">Step 03 · Consular rules</span>
      <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
        {document.name}
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        {document.doc} · {document.size} · {document.background.toLowerCase()} background · AED{" "}
        {document.priceAed.toFixed(2)}
      </p>

      <ul className="mt-6 space-y-3">
        {!ready ? (
          <li className="text-sm text-muted">Loading rules…</li>
        ) : (
          document.rules.map((rule, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li
                key={`${rule.title}-${i}`}
                className="flex gap-3 rounded-2xl border border-line/40 bg-surface/70 px-4 py-3.5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal">
                  <Icon size={18} strokeWidth={2.25} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-display text-sm font-bold text-ink-strong">
                    {rule.title}
                    <Check size={14} className="text-teal" strokeWidth={2.5} />
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{rule.detail}</span>
                </span>
              </li>
            );
          })
        )}
      </ul>

      <p className="mt-5 text-xs leading-5 text-muted">
        Rules are managed in the admin country master. Consular offices retain ultimate authority
        for acceptance — we never guarantee visa-office approval.
      </p>

      <div className="mt-7 flex items-center justify-between gap-3">
        <Button href="/order/new/country" variant="ghost">
          Back
        </Button>
        <Button href="/order/new/camera">Open biometric studio</Button>
      </div>
    </WizardSplit>
  );
}
