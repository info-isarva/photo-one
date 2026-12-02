"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createApplicationFromSession, getDocument } from "@/lib/app-store";
import { DEFAULT_DOCUMENTS, toOrderDocument } from "@/lib/documents";
import { readOrderSession, type OrderSession } from "@/lib/order-session";

export function PreviewCheckout() {
  const router = useRouter();
  const [session, setSession] = useState<OrderSession | null>(null);
  const [paying, setPaying] = useState(false);
  const [priceAed, setPriceAed] = useState(DEFAULT_DOCUMENTS[0].priceAed);

  useEffect(() => {
    const current = readOrderSession();
    setSession(current);
    if (current.document) {
      const master = getDocument(current.document.id);
      if (master) setPriceAed(master.priceAed);
    }
  }, []);

  const photo = session?.photo;
  const document = useMemo(() => {
    if (session?.document) {
      const master = getDocument(session.document.id);
      return master ? toOrderDocument(master) : session.document;
    }
    return toOrderDocument(DEFAULT_DOCUMENTS[0]);
  }, [session]);
  const applicant = session?.applicant;
  const loading = session === null;
  const vat = Number((priceAed * (1 / 21)).toFixed(2));
  const pack = Number((priceAed - vat).toFixed(2));

  function handlePay() {
    if (!photo || !applicant) return;
    setPaying(true);
    const app = createApplicationFromSession({
      applicant,
      document,
      photoDataUrl: photo.dataUrl,
      originalPhotoDataUrl: photo.originalDataUrl,
      checks: photo.checks ?? [],
      paymentStatus: "paid",
    });
    router.push(`/dashboard?ref=${encodeURIComponent(app.publicRef)}`);
  }

  const rows = [
    { label: "Document", value: `${document.name} · ${document.size}` },
    { label: "Background", value: document.background },
    { label: "Applicant", value: applicant?.fullName ?? "—" },
    { label: "Retakes", value: "1 free included" },
    { label: "Pack", value: `AED ${pack.toFixed(2)}` },
    { label: "VAT", value: `AED ${vat.toFixed(2)}` },
  ];

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      <div className="grid items-stretch gap-5 overflow-hidden rounded-3xl border border-line/50 bg-white shadow-[0_24px_60px_-28px_rgba(13,148,136,0.28)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-0">
        {/* Preview */}
        <div className="flex min-w-0 flex-col border-line/40 lg:border-r">
          <div className="relative flex flex-1 items-center justify-center bg-surface-low px-6 py-8 sm:px-8 sm:py-10">
            <div className="relative w-full max-w-[320px] overflow-hidden rounded-2xl border border-line/50 bg-surface-container shadow-sm">
              <div className="relative aspect-[3/4]">
                {loading ? (
                  <div className="absolute inset-0 grid place-items-center text-sm text-muted">
                    Loading preview…
                  </div>
                ) : photo ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.dataUrl}
                      alt="Watermarked passport photo preview"
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-0 grid place-items-center bg-ink-strong/15">
                      <span className="-rotate-12 font-display text-lg font-semibold tracking-[0.2em] text-white/85 drop-shadow">
                        PREVIEW
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                    <p className="font-display text-lg font-bold text-ink-strong">No photo yet</p>
                    <p className="text-sm leading-6 text-muted">
                      Capture or upload a photo in the biometric studio first.
                    </p>
                    <Link
                      href="/order/new/camera"
                      className="cursor-pointer text-sm font-semibold text-teal hover:text-ink-strong"
                    >
                      Go to camera
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="border-t border-line/40 bg-white px-6 py-3.5 text-center text-xs font-medium text-muted sm:px-8">
            Watermarked preview · clean file unlocks after payment
          </p>
        </div>

        {/* Summary + pay */}
        <div className="flex min-w-0 flex-col justify-center px-6 py-8 sm:px-8 sm:py-10 lg:px-10 xl:px-12">
          <span className="label-kicker">Step 05</span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong md:text-[1.75rem]">
            Verification & pay
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted">
            Confirm details, then unlock with Ziina.
          </p>

          <dl className="mt-7 divide-y divide-line/40 border-y border-line/40">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-start justify-between gap-4 py-3 text-sm"
              >
                <dt className="shrink-0 text-muted">{row.label}</dt>
                <dd className="max-w-[65%] text-right font-semibold text-ink-strong">
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-base font-semibold text-ink">Total</dt>
              <dd className="font-display text-2xl font-bold text-ink-strong">
                AED {priceAed.toFixed(2)}
              </dd>
            </div>
          </dl>

          <Button
            className="mt-7 w-full"
            disabled={!photo || !applicant || paying}
            onClick={handlePay}
            withArrow={false}
          >
            <Lock size={16} />
            {paying ? "Creating order…" : `Pay with Ziina · AED ${priceAed.toFixed(2)}`}
          </Button>

          {!photo ? (
            <p className="mt-3 text-center text-xs text-warn">Add a photo before payment</p>
          ) : !applicant ? (
            <p className="mt-3 text-center text-xs text-warn">
              Complete applicant details first.{" "}
              <Link href="/order/new" className="font-semibold underline">
                Go back
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-center text-xs leading-5 text-muted">
              Price and rules come from the admin country master. Issuing authorities make the final
              acceptance decision.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
