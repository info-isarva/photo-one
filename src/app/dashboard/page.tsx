"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  FileCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusChip } from "@/components/ui/StatusChip";
import { useApplications } from "@/hooks/useAppStore";
import type { AppStatus } from "@/lib/app-store";
import { formatWhen, STATUS_LABEL } from "@/lib/admin-ui";

function chipFor(status: AppStatus): {
  status: "ready" | "review" | "awaiting";
  label: string;
} {
  if (status === "processed") return { status: "ready", label: "Ready" };
  if (status === "awaiting_user" || status === "rejected")
    return { status: "awaiting", label: STATUS_LABEL[status] };
  return { status: "review", label: STATUS_LABEL[status] };
}

export default function DashboardPage() {
  const apps = useApplications();
  const [tab, setTab] = useState<"all" | "ready" | "review" | "action">("all");

  const counts = useMemo(() => {
    const ready = apps.filter((a) => a.status === "processed").length;
    const review = apps.filter(
      (a) => a.status === "new" || a.status === "in_review",
    ).length;
    const action = apps.filter(
      (a) => a.status === "awaiting_user" || a.status === "rejected",
    ).length;
    return { ready, review, action, all: apps.length };
  }, [apps]);

  const filtered = useMemo(() => {
    if (tab === "ready") return apps.filter((a) => a.status === "processed");
    if (tab === "review")
      return apps.filter((a) => a.status === "new" || a.status === "in_review");
    if (tab === "action")
      return apps.filter((a) => a.status === "awaiting_user" || a.status === "rejected");
    return apps;
  }, [apps, tab]);

  const welcomeName = apps[0]?.applicant.fullName?.split(" ")[0] ?? "there";

  const tabs = [
    { id: "all" as const, label: `All (${counts.all})` },
    { id: "ready" as const, label: `Ready (${counts.ready})` },
    { id: "review" as const, label: `In review (${counts.review})` },
    { id: "action" as const, label: `Action (${counts.action})` },
  ];

  const stats = [
    { label: "Ready", value: String(counts.ready), tone: "bg-success" },
    { label: "In review", value: String(counts.review), tone: "bg-warn" },
    { label: "Action needed", value: String(counts.action), tone: "bg-danger" },
  ];

  return (
    <div className="bg-surface">
      <section className="border-b border-line/40 bg-white">
        <div className="mx-auto max-w-[1600px] px-6 py-4 lg:px-12 lg:py-5">
          <div className="relative overflow-hidden rounded-2xl border border-line/40 bg-ink-strong shadow-sm">
            <Image
              src="/how/pricing-visual.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center opacity-35"
              aria-hidden
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-strong via-ink-strong/92 to-ink-strong/55" />

            <div className="relative flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5 sm:py-3.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    <CheckCircle2 size={11} />
                    Live orders
                  </span>
                  {stats.map((s) => (
                    <span
                      key={s.label}
                      className="hidden items-center gap-1.5 text-[11px] font-medium text-white/75 sm:inline-flex"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${s.tone}`} />
                      {s.label} {s.value}
                    </span>
                  ))}
                </div>
                <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Welcome back, {welcomeName}
                </h1>
                <p className="mt-0.5 truncate text-sm text-white/70">
                  {counts.ready} ready · {counts.review} in review · synced with admin
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/15 backdrop-blur-sm">
                  <Award size={15} className="text-azure" />
                  <span className="text-sm font-semibold">{counts.all} orders</span>
                </div>
                <Button href="/order/new" withArrow={false} className="h-10 px-4">
                  <Camera size={15} />
                  Start order
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-6 py-8 lg:px-12 lg:py-10">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-teal">
              <FileCheck size={13} />
              Orders
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong">
              Biometric photo orders
            </h2>
            <p className="mt-1 text-sm text-muted">
              Live from your captures — status updates from the admin portal
            </p>
          </div>

          <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-sm ring-1 ring-line/40">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  tab === t.id
                    ? "bg-teal text-white shadow-sm"
                    : "text-muted hover:bg-surface-low hover:text-ink-strong"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line/40 bg-white shadow-sm">
          {filtered.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="text-sm text-muted">No orders in this view yet.</p>
              <Link
                href="/order/new"
                className="mt-3 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-teal"
              >
                Start an order <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            filtered.map((o, i) => {
              const chip = chipFor(o.status);
              const ActionIcon =
                chip.status === "awaiting"
                  ? RefreshCw
                  : chip.status === "review"
                    ? Eye
                    : Download;
              const href =
                chip.status === "awaiting"
                  ? "/order/new/camera"
                  : chip.status === "ready"
                    ? "/order/new/preview"
                    : "/order/new/preview";
              const action =
                chip.status === "awaiting"
                  ? "Retake photo"
                  : chip.status === "ready"
                    ? "Download"
                    : "View status";
              return (
                <article
                  key={o.id}
                  className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5 ${
                    i > 0 ? "border-t border-line/35" : ""
                  }`}
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-low ring-1 ring-line/40">
                    {o.photoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={o.photoDataUrl}
                        alt={`${o.applicant.fullName} photo`}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-[10px] text-muted">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted">
                      {o.publicRef} · {formatWhen(o.createdAt)}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-bold text-ink-strong">
                      {o.applicant.fullName}
                    </h3>
                    <p className="text-sm text-muted">
                      {o.document.name} · {o.document.doc}
                    </p>
                  </div>

                  <div className="sm:min-w-[160px] sm:text-right">
                    <StatusChip status={chip.status} label={chip.label} />
                    <p className="mt-1.5 text-xs text-muted sm:ml-auto sm:max-w-[180px]">
                      {o.rejectReason ||
                        (o.paymentStatus === "paid" ? "Payment received" : "Awaiting payment")}
                    </p>
                  </div>

                  <Link
                    href={href}
                    className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition ${
                      chip.status === "awaiting"
                        ? "btn-coral"
                        : "border border-line/60 bg-white text-ink-strong hover:border-teal/30 hover:text-teal"
                    }`}
                  >
                    <ActionIcon size={14} />
                    {action}
                    {chip.status === "awaiting" ? <ArrowRight size={14} /> : null}
                  </Link>
                </article>
              );
            })
          )}
        </div>

        <p className="mt-5 text-center text-[12px] text-muted">
          Need a new photo?{" "}
          <Link href="/order/new" className="font-semibold text-teal hover:text-ink-strong">
            Start a new order
          </Link>
          {" · "}
          <Link href="/admin" className="font-semibold text-teal hover:text-ink-strong">
            Admin portal
          </Link>
        </p>
      </section>
    </div>
  );
}
