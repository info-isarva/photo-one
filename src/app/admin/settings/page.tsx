"use client";

import Link from "next/link";
import { Bell, Database, KeyRound, Mail, ShieldCheck, Wallet } from "lucide-react";
import { useAdminSession } from "@/hooks/useAppStore";

export default function AdminSettingsPage() {
  const { session } = useAdminSession();

  return (
    <div className="space-y-5">
      <p className="text-[13px] font-medium text-[#475569]">
        Workspace preferences for this ops session. Production auth and roles arrive with Prisma.
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="flex items-center gap-3 border-b border-[#e2e8f0] px-5 py-4">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#0d9488] text-sm font-bold text-white">
              {session?.name?.[0] ?? "A"}
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-[#0f172a]">
                {session?.name ?? "Operator"}
              </h2>
              <p className="text-[13px] font-medium text-[#64748b]">{session?.email}</p>
            </div>
          </div>
          <dl className="divide-y divide-[#f1f5f9] px-2 py-1">
            {[
              ["Role", session?.role?.replace("_", " ") ?? "—"],
              ["Access", "Super admin · full queue"],
              ["Session", "Local shared store (demo)"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 px-3 py-3 text-[13px]">
                <dt className="font-semibold text-[#64748b]">{k}</dt>
                <dd className="font-bold capitalize text-[#0f172a]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-[15px] font-bold text-[#0f172a]">Integrations</h2>
          <ul className="mt-3 space-y-2">
            {[
              { name: "Ziina payments", state: "Stub — webhook pending", icon: Wallet },
              { name: "Brevo email", state: "Stub — API key pending", icon: Mail },
              { name: "Data layer", state: "localStorage → Prisma next", icon: Database },
              { name: "Auth / roles", state: "Demo login active", icon: KeyRound },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <li
                  key={row.name}
                  className="flex items-start gap-3 rounded-lg border border-[#e2e8f0] px-3 py-3"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f0fdfa] text-[#0d9488]">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-[#0f172a]">{row.name}</div>
                    <div className="text-[12px] font-medium text-[#64748b]">{row.state}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="grid gap-3 md:grid-cols-3">
        {[
          {
            title: "Notifications",
            copy: "Queue alerts when new paid captures arrive.",
            icon: Bell,
            href: "/admin/applications",
          },
          {
            title: "Compliance",
            copy: "Country masters drive live capture rules.",
            icon: ShieldCheck,
            href: "/admin/masters",
          },
          {
            title: "Applications",
            copy: "Review, retake, approve, and mark paid.",
            icon: Wallet,
            href: "/admin/applications",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="rounded-xl border border-[#e2e8f0] bg-white p-4 transition hover:border-[#99f6e4] hover:bg-[#f0fdfa]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f0fdfa] text-[#0d9488]">
                <Icon size={16} />
              </span>
              <h3 className="mt-3 text-[14px] font-bold text-[#0f172a]">{card.title}</h3>
              <p className="mt-1 text-[12px] font-medium text-[#64748b]">{card.copy}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
