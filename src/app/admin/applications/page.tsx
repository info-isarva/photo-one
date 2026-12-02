"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useApplications } from "@/hooks/useAppStore";
import type { AppStatus } from "@/lib/app-store";
import {
  formatMoney,
  formatWhen,
  PAYMENT_LABEL,
  paymentTone,
  STATUS_LABEL,
  statusTone,
} from "@/lib/admin-ui";
import { cn } from "@/lib/cn";

const FILTERS: Array<{ id: "all" | AppStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "in_review", label: "In review" },
  { id: "awaiting_user", label: "Awaiting" },
  { id: "processed", label: "Processed" },
  { id: "rejected", label: "Rejected" },
];

function ApplicationsInner() {
  const apps = useApplications();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  useEffect(() => {
    const nextQ = params.get("q") ?? "";
    const nextFilter = params.get("filter");
    setQ(nextQ);
    if (nextFilter && FILTERS.some((f) => f.id === nextFilter)) {
      setFilter(nextFilter as (typeof FILTERS)[number]["id"]);
    }
  }, [params]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return apps.filter((app) => {
      if (filter !== "all" && app.status !== filter) return false;
      if (!needle) return true;
      const hay = [
        app.publicRef,
        app.applicant.fullName,
        app.applicant.email,
        app.document.name,
        app.document.doc,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [apps, filter, q]);

  return (
    <div className="space-y-4">
      <p className="text-base font-semibold text-[#334155]">
        {filtered.length} of {apps.length} applications
        {filter !== "all" ? ` · ${STATUS_LABEL[filter]}` : ""}
      </p>

      <div className="flex flex-col gap-3 rounded-xl border border-[#e2e8f0] bg-white p-3 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, ref, country…"
            className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] pl-9 pr-3 text-sm font-medium text-[#0f172a] outline-none focus:border-[#0d9488] focus:bg-white focus:ring-2 focus:ring-[#0d9488]/15"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                filter === f.id
                  ? "bg-[#0d9488] text-white"
                  : "bg-[#f1f5f9] text-[#334155] hover:text-[#0d9488]",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <div className="hidden grid-cols-[1.15fr_1fr_0.85fr_0.7fr_0.7fr_0.9fr] gap-3 border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748b] lg:grid">
          <span>Applicant</span>
          <span>Document</span>
          <span>Status</span>
          <span>Payment</span>
          <span>Amount</span>
          <span>Created</span>
        </div>
        {filtered.length === 0 ? (
          <p className="px-5 py-14 text-center text-[13px] font-medium text-[#64748b]">
            No applications match.
          </p>
        ) : (
          <ul className="divide-y divide-[#f1f5f9]">
            {filtered.map((app) => (
              <li key={app.id}>
                <Link
                  href={`/admin/applications/${app.id}`}
                  className="grid gap-2 px-5 py-3.5 transition hover:bg-[#f8fafc] lg:grid-cols-[1.15fr_1fr_0.85fr_0.7fr_0.7fr_0.9fr] lg:items-center lg:gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-10 w-9 shrink-0 overflow-hidden rounded-md bg-[#f1f5f9]">
                      {app.photoDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={app.photoDataUrl}
                          alt=""
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-[11px] font-bold text-[#64748b]">
                          {app.applicant.fullName.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-base font-bold text-[#0f172a]">
                        {app.applicant.fullName}
                      </div>
                      <div className="truncate text-sm text-[#64748b]">
                        {app.publicRef} · {app.applicant.email}
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 text-sm text-[#1e293b]">
                    <div className="truncate font-semibold">{app.document.name}</div>
                    <div className="truncate text-sm text-[#64748b]">{app.document.doc}</div>
                  </div>
                  <div>
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2.5 py-1 text-xs font-bold",
                        statusTone(app.status),
                      )}
                    >
                      {STATUS_LABEL[app.status]}
                    </span>
                  </div>
                  <div>
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2.5 py-1 text-xs font-bold",
                        paymentTone(app.paymentStatus),
                      )}
                    >
                      {PAYMENT_LABEL[app.paymentStatus]}
                    </span>
                  </div>
                  <div className="text-base font-bold text-[#0f172a]">
                    {formatMoney(app.amount, app.currency)}
                  </div>
                  <div className="text-sm text-[#64748b]">{formatWhen(app.createdAt)}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AdminApplicationsPage() {
  return (
    <Suspense fallback={<p className="text-sm font-medium text-[#475569]">Loading applications…</p>}>
      <ApplicationsInner />
    </Suspense>
  );
}
