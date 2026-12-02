"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  MessageSquareWarning,
  RefreshCw,
  XCircle,
} from "lucide-react";
import {
  getApplication,
  updateApplicationStatus,
  type Application,
  type AppStatus,
} from "@/lib/app-store";
import { subscribeStore } from "@/lib/app-store";
import {
  formatMoney,
  formatWhen,
  PAYMENT_LABEL,
  paymentTone,
  STATUS_LABEL,
  statusTone,
} from "@/lib/admin-ui";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export default function AdminApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<Application | null>(null);
  const [notes, setNotes] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [savedFlash, setSavedFlash] = useState("");

  useEffect(() => {
    const refresh = () => {
      const found = getApplication(params.id);
      setApp(found ?? null);
      if (found) {
        setNotes(found.adminNotes ?? "");
        setRejectReason(found.rejectReason ?? "");
      }
    };
    refresh();
    return subscribeStore(refresh);
  }, [params.id]);

  if (!app) {
    return (
      <div className="rounded-2xl border border-white bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-muted">Application not found.</p>
        <Link href="/admin/applications" className="mt-3 inline-block text-sm font-semibold text-teal">
          Back to list
        </Link>
      </div>
    );
  }

  function apply(patch: Parameters<typeof updateApplicationStatus>[1], flash: string) {
    const next = updateApplicationStatus(app!.id, patch);
    if (next) {
      setApp(next);
      setSavedFlash(flash);
      window.setTimeout(() => setSavedFlash(""), 2200);
    }
  }

  const actions: Array<{
    label: string;
    status: AppStatus;
    icon: typeof CheckCircle2;
    tone: string;
    extra?: Partial<Parameters<typeof updateApplicationStatus>[1]>;
  }> = [
    {
      label: "Mark in review",
      status: "in_review",
      icon: RefreshCw,
      tone: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
    },
    {
      label: "Request retake",
      status: "awaiting_user",
      icon: MessageSquareWarning,
      tone: "border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100",
      extra: { rejectReason: rejectReason || "Please retake with better lighting / framing." },
    },
    {
      label: "Mark processed",
      status: "processed",
      icon: CheckCircle2,
      tone: "border-teal/30 bg-teal/10 text-teal hover:bg-teal/20",
    },
    {
      label: "Reject",
      status: "rejected",
      icon: XCircle,
      tone: "border-coral/30 bg-coral/10 text-coral hover:bg-coral/20",
      extra: { rejectReason: rejectReason || "Does not meet compliance rules." },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => router.push("/admin/applications")}
            className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft size={14} />
            Applications
          </button>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink-strong">
            {app.applicant.fullName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {app.publicRef} · {formatWhen(app.createdAt)} · updated {formatWhen(app.updatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={cn("rounded-full px-3 py-1.5 text-xs font-bold", statusTone(app.status))}>
            {STATUS_LABEL[app.status]}
          </span>
          <span
            className={cn("rounded-full px-3 py-1.5 text-xs font-bold", paymentTone(app.paymentStatus))}
          >
            {PAYMENT_LABEL[app.paymentStatus]}
          </span>
        </div>
      </div>

      {savedFlash ? (
        <div className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-2.5 text-sm font-semibold text-teal">
          {savedFlash}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_30px_rgba(10,37,64,0.05)]">
            <div className="border-b border-line/40 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-ink-strong">Photo review</h2>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <figure className="space-y-2">
                <figcaption className="text-xs font-bold uppercase tracking-wider text-muted">
                  Processed
                </figcaption>
                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-surface-low">
                  {app.photoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={app.photoDataUrl} alt="Processed" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-muted">No photo yet</div>
                  )}
                </div>
              </figure>
              <figure className="space-y-2">
                <figcaption className="text-xs font-bold uppercase tracking-wider text-muted">
                  Original capture
                </figcaption>
                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-surface-low">
                  {app.originalPhotoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={app.originalPhotoDataUrl}
                      alt="Original"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-muted">No original</div>
                  )}
                </div>
              </figure>
            </div>
            {app.checks.length > 0 ? (
              <div className="border-t border-line/40 px-5 py-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Live checks</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {app.checks.map((c) => (
                    <li
                      key={c.id}
                      className={cn(
                        "rounded-lg px-3 py-2 text-xs font-semibold",
                        c.pass ? "bg-teal/10 text-teal" : "bg-coral/10 text-coral",
                      )}
                    >
                      {c.pass ? "Pass" : "Fail"} · {c.label}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(10,37,64,0.05)]">
            <h2 className="font-display text-lg font-bold text-ink-strong">Applicant</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Full name", app.applicant.fullName],
                ["Email", app.applicant.email],
                ["Phone", app.applicant.phone],
                ["City", app.applicant.city],
                ["Document", `${app.document.name} — ${app.document.doc}`],
                ["Amount", formatMoney(app.amount, app.currency)],
                ["Mode", app.processingMode],
                ["Free retake used", app.freeRetakeUsed ? "Yes" : "No"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-surface-low/60 px-3.5 py-3">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-strong">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(10,37,64,0.05)]">
            <h2 className="font-display text-lg font-bold text-ink-strong">Actions</h2>
            <p className="mt-1 text-xs text-muted">
              Status updates write to the shared store and show on the customer dashboard.
            </p>
            <div className="mt-4 grid gap-2">
              {actions.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() =>
                      apply({ status: a.status, ...a.extra, adminNotes: notes }, `${a.label} saved`)
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                      a.tone,
                    )}
                  >
                    <Icon size={16} />
                    {a.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                withArrow={false}
                onClick={() =>
                  apply({ paymentStatus: "paid" }, "Marked as paid")
                }
              >
                Mark paid
              </Button>
              <Button
                type="button"
                variant="outline"
                withArrow={false}
                onClick={() =>
                  apply({ paymentStatus: "unpaid" }, "Marked unpaid")
                }
              >
                Mark unpaid
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_30px_rgba(10,37,64,0.05)]">
            <label className="text-xs font-bold uppercase tracking-wider text-muted">
              Retake / reject reason
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-xl border border-line bg-surface-low/40 px-3 py-2 text-sm outline-none ring-teal/30 focus:border-teal focus:ring-2"
              placeholder="Shown when requesting retake or rejecting…"
            />
            <label className="mt-4 block text-xs font-bold uppercase tracking-wider text-muted">
              Internal notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="mt-2 w-full rounded-xl border border-line bg-surface-low/40 px-3 py-2 text-sm outline-none ring-teal/30 focus:border-teal focus:ring-2"
              placeholder="Ops notes (not customer-facing)…"
            />
            <Button
              type="button"
              className="mt-3 w-full"
              onClick={() =>
                apply({ adminNotes: notes, rejectReason }, "Notes saved")
              }
            >
              Save notes
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
