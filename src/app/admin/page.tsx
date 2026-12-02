"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Coins,
  Inbox,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useApplications } from "@/hooks/useAppStore";
import { dashboardStats } from "@/lib/app-store";
import {
  formatMoney,
  formatWhen,
  PAYMENT_LABEL,
  paymentTone,
  STATUS_LABEL,
  statusTone,
} from "@/lib/admin-ui";
import { cn } from "@/lib/cn";

export default function AdminDashboardPage() {
  const apps = useApplications();
  const stats = dashboardStats();
  const recent = apps.slice(0, 6);

  const pipeline = [
    { key: "new", label: "New", value: stats.new, color: "#0284c7" },
    { key: "in_review", label: "In review", value: stats.inReview, color: "#d97706" },
    { key: "awaiting", label: "Awaiting", value: stats.awaiting, color: "#6366f1" },
    { key: "processed", label: "Processed", value: stats.processed, color: "#0d9488" },
    { key: "rejected", label: "Rejected", value: stats.rejected, color: "#e11d48" },
  ];

  const dayBuckets = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    return days.map((day) => {
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const count = apps.filter((a) => {
        const t = new Date(a.createdAt).getTime();
        return t >= day.getTime() && t < next.getTime();
      }).length;
      return {
        label: day.toLocaleDateString("en-AE", { weekday: "short" }),
        count,
      };
    });
  }, [apps]);

  const maxDay = Math.max(...dayBuckets.map((d) => d.count), 1);
  const conversion =
    stats.total > 0 ? Math.round((stats.processed / stats.total) * 100) : 0;
  const paidRate = stats.total > 0 ? Math.round((stats.paid / stats.total) * 100) : 0;
  const attention = stats.new + stats.inReview;

  const areaPoints = useMemo(() => {
    const w = 560;
    const h = 180;
    const padX = 16;
    const padY = 20;
    const pts = dayBuckets.map((d, i) => {
      const x = padX + (i / Math.max(dayBuckets.length - 1, 1)) * (w - padX * 2);
      const y = h - padY - (d.count / maxDay) * (h - padY * 2);
      return { x, y, ...d };
    });
    const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
    const area = `${line} L${pts[pts.length - 1]?.x ?? w},${h - padY} L${padX},${h - padY} Z`;
    return { pts, line, area, w, h };
  }, [dayBuckets, maxDay]);

  const donut = useMemo(() => {
    const total = Math.max(
      pipeline.reduce((s, p) => s + p.value, 0),
      1,
    );
    let acc = 0;
    const r = 54;
    const c = 2 * Math.PI * r;
    return pipeline.map((p) => {
      const len = (p.value / total) * c;
      const offset = acc;
      acc += len;
      return { ...p, len, offset, c, r };
    });
  }, [pipeline]);

  const funnel = [
    { label: "Captured", value: stats.total, color: "#0284c7" },
    { label: "In review", value: stats.inReview + stats.new, color: "#d97706" },
    { label: "Paid", value: stats.paid, color: "#0d9488" },
    { label: "Delivered", value: stats.processed, color: "#115e59" },
  ];
  const funnelMax = Math.max(...funnel.map((f) => f.value), 1);

  const kpis = [
    {
      label: "New queue",
      value: stats.new,
      hint: "Needs first review",
      icon: Inbox,
      accent: "border-l-[#0284c7]",
      iconWrap: "bg-[#e0f2fe] text-[#0369a1]",
    },
    {
      label: "In review",
      value: stats.inReview,
      hint: "Active ops work",
      icon: Clock3,
      accent: "border-l-[#d97706]",
      iconWrap: "bg-[#fffbeb] text-[#b45309]",
    },
    {
      label: "Processed",
      value: stats.processed,
      hint: `${conversion}% of total`,
      icon: CheckCircle2,
      accent: "border-l-[#0d9488]",
      iconWrap: "bg-[#f0fdfa] text-[#0f766e]",
    },
    {
      label: "Revenue paid",
      value: formatMoney(stats.revenue),
      hint: `${stats.paid} paid · ${paidRate}%`,
      icon: Coins,
      accent: "border-l-[#e11d48]",
      iconWrap: "bg-[#fff1f2] text-[#be123c]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header in a card */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f0fdfa] px-3 py-1.5 text-xs font-bold text-[#0f766e]">
            <Sparkles size={14} />
            Live operations
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f172a] md:text-[1.75rem]">
            Consular queue analytics
          </h2>
          <p className="mt-1.5 text-base text-[#334155]">
            {stats.total} applications · {attention} needing attention ·{" "}
            {formatMoney(stats.revenue)} paid
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/applications?filter=new"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#0d9488] px-5 text-sm font-semibold text-white hover:bg-[#0f766e]"
          >
            Review queue
            <ArrowUpRight size={16} />
          </Link>
          <Link
            href="/admin/masters"
            className="inline-flex h-11 items-center rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-5 text-sm font-semibold text-[#1e293b] hover:bg-[#f1f5f9]"
          >
            Country masters
          </Link>
        </div>
      </div>

      {/* KPI strip — equal width full row on desktop */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className={cn(
                "min-w-0 rounded-2xl border border-[#e2e8f0] border-l-4 bg-white p-5",
                card.accent,
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#475569]">
                  {card.label}
                </p>
                <span className={cn("grid h-9 w-9 place-items-center rounded-lg", card.iconWrap)}>
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0f172a]">
                {card.value}
              </p>
              <p className="mt-1 text-sm text-[#64748b]">{card.hint}</p>
            </article>
          );
        })}
      </div>

      {/* Capture path steps only */}
      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0d9488]">
          <Smartphone size={14} />
          Customer capture path
        </div>
        <p className="mt-2 text-base text-[#334155]">
          Live studio → rules → checkout → admin queue
        </p>
        <ol className="mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Country + guidelines",
            "Live biometric scan",
            "Rule crop / bg fix",
            "Pay · lands in admin",
          ].map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0d9488] text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="text-sm font-semibold text-[#1e293b]">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Weekly volume — full width, not cramped */}
      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[#0f172a]">Weekly volume</h3>
            <p className="mt-1 text-sm text-[#64748b]">Applications created in the last 7 days</p>
          </div>
          <span className="rounded-lg bg-[#f0fdfa] px-3 py-1.5 text-sm font-bold text-[#0f766e]">
            7-day trend
          </span>
        </div>
        <svg
          viewBox={`0 0 ${areaPoints.w} ${areaPoints.h}`}
          className="h-[200px] w-full md:h-[220px]"
          role="img"
          aria-label="Weekly volume area chart"
        >
          <defs>
            <linearGradient id="volFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d9488" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((t) => (
            <line
              key={t}
              x1="16"
              x2={areaPoints.w - 16}
              y1={20 + t * (areaPoints.h - 40)}
              y2={20 + t * (areaPoints.h - 40)}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}
          <path d={areaPoints.area} fill="url(#volFill)" />
          <path
            d={areaPoints.line}
            fill="none"
            stroke="#0d9488"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {areaPoints.pts.map((p) => (
            <g key={p.label}>
              <circle cx={p.x} cy={p.y} r="5" fill="#fff" stroke="#0d9488" strokeWidth="2.5" />
            </g>
          ))}
        </svg>
        <div className="mt-3 flex justify-between px-2">
          {dayBuckets.map((d) => (
            <div key={d.label} className="text-center">
              <div className="text-base font-bold text-[#0f172a]">{d.count}</div>
              <div className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-[#64748b]">
                {d.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Status mix + funnel — 2 columns only */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
          <h3 className="font-display text-xl font-bold text-[#0f172a]">Status mix</h3>
          <p className="mt-1 text-sm text-[#64748b]">Distribution across workflow stages</p>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative h-[168px] w-[168px] shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle cx="70" cy="70" r="54" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                {donut.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="70"
                    cy="70"
                    r="54"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={`${seg.len} ${seg.c - seg.len}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="font-display text-2xl font-bold text-[#0f172a]">{stats.total}</div>
                  <div className="text-xs font-semibold text-[#64748b]">Total</div>
                </div>
              </div>
            </div>
            <ul className="w-full min-w-0 flex-1 space-y-3">
              {donut.map((seg) => (
                <li key={seg.key} className="flex items-center gap-3 text-sm">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ background: seg.color }}
                  />
                  <span className="min-w-0 flex-1 font-semibold text-[#1e293b]">{seg.label}</span>
                  <span className="font-display text-lg font-bold text-[#0f172a]">{seg.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
          <h3 className="font-display text-xl font-bold text-[#0f172a]">Delivery funnel</h3>
          <p className="mt-1 text-sm text-[#64748b]">Capture → review → pay → deliver</p>
          <div className="mt-6 space-y-4">
            {funnel.map((row, i) => (
              <div key={row.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#1e293b]">
                    {i + 1}. {row.label}
                  </span>
                  <span className="font-display text-lg font-bold text-[#0f172a]">{row.value}</span>
                </div>
                <div className="h-9 overflow-hidden rounded-lg bg-[#f1f5f9]">
                  <div
                    className="flex h-full items-center justify-center rounded-lg text-sm font-bold text-white"
                    style={{
                      width: `${Math.max((row.value / funnelMax) * 100, row.value ? 22 : 10)}%`,
                      background: row.color,
                      marginInline: "auto",
                    }}
                  >
                    {row.value ? `${Math.round((row.value / funnelMax) * 100)}%` : "—"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent + health */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex items-center justify-between border-b border-[#e2e8f0] px-6 py-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#0f172a]">Recent applications</h3>
              <p className="mt-0.5 text-sm text-[#64748b]">Latest captures in the queue</p>
            </div>
            <Link
              href="/admin/applications"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0d9488] hover:text-[#0f766e]"
            >
              View all
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="divide-y divide-[#f1f5f9]">
            {recent.length === 0 ? (
              <p className="px-6 py-12 text-center text-base text-[#64748b]">No applications yet.</p>
            ) : (
              recent.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/applications/${app.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-[#f8fafc]"
                >
                  <div className="relative h-12 w-11 shrink-0 overflow-hidden rounded-lg bg-[#f1f5f9]">
                    {app.photoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.photoDataUrl}
                        alt=""
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-sm font-bold text-[#64748b]">
                        {app.applicant.fullName.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base font-bold text-[#0f172a]">
                      {app.applicant.fullName}
                    </div>
                    <div className="mt-0.5 truncate text-sm text-[#64748b]">
                      {app.publicRef} · {app.document.name} · {formatWhen(app.createdAt)}
                    </div>
                  </div>
                  <div className="hidden flex-col items-end gap-1.5 sm:flex">
                    <span
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-bold",
                        statusTone(app.status),
                      )}
                    >
                      {STATUS_LABEL[app.status]}
                    </span>
                    <span
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-bold",
                        paymentTone(app.paymentStatus),
                      )}
                    >
                      {PAYMENT_LABEL[app.paymentStatus]}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 md:p-7">
          <h3 className="font-display text-xl font-bold text-[#0f172a]">Ops health</h3>
          <p className="mt-1 text-sm text-[#64748b]">Conversion · payment · backlog</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { label: "Conversion", value: `${conversion}%`, tone: "bg-[#f0fdfa] text-[#115e59]" },
              { label: "Paid rate", value: `${paidRate}%`, tone: "bg-[#e0f2fe] text-[#075985]" },
              { label: "Awaiting", value: String(stats.awaiting), tone: "bg-[#eef2ff] text-[#3730a3]" },
              { label: "Rejected", value: String(stats.rejected), tone: "bg-[#fff1f2] text-[#9f1239]" },
            ].map((cell) => (
              <div key={cell.label} className={cn("rounded-xl p-4", cell.tone)}>
                <div className="text-xs font-bold uppercase tracking-wide opacity-80">
                  {cell.label}
                </div>
                <div className="mt-1 font-display text-2xl font-bold">{cell.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2">
            {[
              { href: "/admin/applications?filter=new", label: "Open new applications" },
              { href: "/admin/applications?filter=awaiting_user", label: "Follow up retakes" },
              { href: "/admin/masters", label: "Edit country rules" },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="block rounded-xl border border-[#e2e8f0] px-4 py-3 text-sm font-semibold text-[#1e293b] hover:border-[#99f6e4] hover:bg-[#f0fdfa] hover:text-[#0f766e]"
              >
                {a.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
