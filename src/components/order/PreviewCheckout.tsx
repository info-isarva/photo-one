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

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:px-12">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="panel overflow-hidden rounded-xl">
          <div className="relative aspect-square bg-surface-container">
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
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 grid place-items-center bg-ink-strong/20">
                  <span className="-rotate-12 font-display text-xl font-semibold tracking-[0.2em] text-white/80 drop-shadow">
                    PREVIEW
                  </span>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <p className="font-display text-lg font-bold text-ink-strong">No photo yet</p>
                <p className="text-sm text-muted">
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
          <p className="border-t border-line/40 px-4 py-3 text-center text-xs text-muted">
            Watermarked preview · clean file unlocks after payment
          </p>
        </div>

        <div className="panel rounded-xl p-6">
          <span className="label-kicker">Step 05</span>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink-strong">
            Verification & pay
          </h1>
          <p className="mt-1 text-sm text-muted">Confirm details, then unlock with Ziina.</p>
          <div className="mt-6 space-y-3 border-y border-line/40 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Document</span>
              <span className="font-semibold text-ink-strong">
                {document.name} · {document.size}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Background</span>
              <span className="font-semibold text-ink-strong">{document.background}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Applicant</span>
              <span className="max-w-[60%] truncate text-right font-semibold text-ink-strong">
                {applicant?.fullName ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Retakes</span>
              <span className="font-semibold text-ink-strong">1 free included</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Pack</span>
              <span className="font-semibold text-ink-strong">AED {pack.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">VAT</span>
              <span className="font-semibold text-ink-strong">AED {vat.toFixed(2)}</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="font-semibold text-ink">Total</span>
              <span className="font-display text-2xl font-bold text-ink-strong">
                AED {priceAed.toFixed(2)}
              </span>
            </div>
          </div>
          <Button
            className="mt-6 w-full"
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
            <p className="mt-3 text-center text-xs text-muted">
              Price and rules come from the admin country master. Issuing authorities make the final
              acceptance decision.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
