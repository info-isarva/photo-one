"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  ClipboardList,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  X,
} from "lucide-react";
import { adminLogout, dashboardStats } from "@/lib/app-store";
import { useAdminSession, useApplications } from "@/hooks/useAppStore";
import { formatMoney } from "@/lib/admin-ui";
import { cn } from "@/lib/cn";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true, group: "Overview" },
  {
    href: "/admin/applications",
    label: "Applications",
    icon: ClipboardList,
    group: "Operations",
  },
  { href: "/admin/masters", label: "Country masters", icon: Globe2, group: "Configuration" },
  { href: "/admin/settings", label: "Settings", icon: Settings, group: "Configuration" },
];

function titleFor(pathname: string) {
  if (pathname === "/admin") return { title: "Dashboard", crumb: "Overview" };
  if (pathname.startsWith("/admin/applications/"))
    return { title: "Application detail", crumb: "Applications" };
  if (pathname.startsWith("/admin/applications"))
    return { title: "Applications", crumb: "Operations" };
  if (pathname.startsWith("/admin/masters"))
    return { title: "Country masters", crumb: "Configuration" };
  if (pathname.startsWith("/admin/settings")) return { title: "Settings", crumb: "Workspace" };
  return { title: "Admin", crumb: "Portal" };
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, ready } = useAdminSession();
  const apps = useApplications();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const isLogin = pathname === "/admin/login";
  const page = titleFor(pathname);
  const stats = dashboardStats();
  const pending = stats.new + stats.inReview;

  const pipelineMini = useMemo(
    () => [
      { label: "New", value: stats.new, color: "#0284c7" },
      { label: "Review", value: stats.inReview, color: "#d97706" },
      { label: "Await", value: stats.awaiting, color: "#6366f1" },
      { label: "Done", value: stats.processed, color: "#0d9488" },
    ],
    [stats],
  );
  const pipeMax = Math.max(...pipelineMini.map((p) => p.value), 1);

  const groups = useMemo(() => {
    const map = new Map<string, typeof nav>();
    for (const item of nav) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, []);

  useEffect(() => {
    if (ready && !session && !isLogin) router.replace("/admin/login");
  }, [ready, session, isLogin, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!ready || (!session && !isLogin)) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f8fa] text-sm font-medium text-[#1e293b]">
        {ready ? "Redirecting…" : "Loading admin…"}
      </div>
    );
  }

  if (isLogin) return <>{children}</>;

  function NavLinks() {
    return (
      <div className="space-y-4 px-3 py-2">
        {groups.map(([group, items]) => (
          <div key={group}>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748b]">
              {group}
            </p>
            <div className="space-y-0.5">
              {items.map((item) => {
                const active = item.end
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                const badge =
                  item.href === "/admin/applications" && pending > 0 ? pending : null;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition",
                      active
                        ? "bg-[#0d9488] text-white shadow-sm shadow-teal/25"
                        : "text-[#1e293b] hover:bg-[#f1f5f9]",
                    )}
                  >
                    <Icon size={15} strokeWidth={active ? 2.25 : 1.85} />
                    <span className="flex-1">{item.label}</span>
                    {badge ? (
                      <span
                        className={cn(
                          "min-w-[1.2rem] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold",
                          active ? "bg-white/25 text-white" : "bg-[#fff1f2] text-[#be123c]",
                        )}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  function SidebarExtras() {
    return (
      <div className="space-y-3 px-3 pb-3">
        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748b]">
              Live pipeline
            </p>
            <Activity size={12} className="text-[#0d9488]" />
          </div>
          <div className="space-y-2">
            {pipelineMini.map((row) => (
              <div key={row.label}>
                <div className="mb-0.5 flex justify-between text-[11px] font-semibold">
                  <span className="text-[#334155]">{row.label}</span>
                  <span className="text-[#0f172a]">{row.value}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-[#e2e8f0]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(row.value / pipeMax) * 100}%`,
                      background: row.color,
                      minWidth: row.value ? 4 : 0,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-[#e2e8f0]">
              <div className="text-[9px] font-bold uppercase text-[#64748b]">Paid</div>
              <div className="text-[12px] font-bold text-[#0f172a]">{formatMoney(stats.revenue)}</div>
            </div>
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-[#e2e8f0]">
              <div className="text-[9px] font-bold uppercase text-[#64748b]">Total</div>
              <div className="text-[12px] font-bold text-[#0f172a]">{stats.total} apps</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748b]">
            Shortcuts
          </p>
          <div className="mt-2 space-y-1">
            {[
              { href: "/admin/applications?filter=new", label: "New queue" },
              { href: "/admin/applications?filter=awaiting_user", label: "Retakes" },
              { href: "/admin/masters", label: "Edit rules" },
            ].map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="block rounded-md px-2 py-1.5 text-[12px] font-semibold text-[#1e293b] hover:bg-[#f0fdfa] hover:text-[#0f766e]"
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#1e293b]">
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/30"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col overflow-y-auto border-r border-[#e2e8f0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-4 py-3.5">
              <Brand />
              <button
                type="button"
                className="rounded-md p-1.5 text-[#475569] hover:bg-[#f1f5f9]"
                onClick={() => setMobileOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <NavLinks />
            <SidebarExtras />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col border-r border-[#e2e8f0] bg-white lg:flex">
          <div className="border-b border-[#e2e8f0] px-4 py-4">
            <Brand />
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <div className="rounded-lg bg-[#e0f2fe] px-2.5 py-2">
                <div className="text-[9px] font-bold uppercase tracking-wide text-[#0369a1]">
                  Queue
                </div>
                <div className="text-lg font-bold text-[#0c4a6e]">{pending}</div>
              </div>
              <div className="rounded-lg bg-[#f0fdfa] px-2.5 py-2">
                <div className="text-[9px] font-bold uppercase tracking-wide text-[#0f766e]">
                  Revenue
                </div>
                <div className="truncate text-[13px] font-bold text-[#115e59]">
                  {formatMoney(stats.revenue)}
                </div>
              </div>
            </div>
          </div>
          <nav className="shrink-0">
            <NavLinks />
          </nav>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SidebarExtras />
          </div>
          <div className="border-t border-[#e2e8f0] p-3">
            <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#0f766e] text-xs font-bold text-white">
                {session!.name?.[0] ?? "A"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold text-[#0f172a]">
                  {session!.name}
                </div>
                <div className="truncate text-[11px] text-[#64748b]">{session!.email}</div>
              </div>
              <button
                type="button"
                className="rounded-md p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#be123c]"
                onClick={() => {
                  adminLogout();
                  router.push("/admin/login");
                }}
                aria-label="Log out"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/95 backdrop-blur">
            <div className="flex h-14 items-center gap-3 px-3 md:px-4 lg:px-5">
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg border border-[#e2e8f0] text-[#334155] lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={17} />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0d9488]">
                  {page.crumb}
                </p>
                <h1 className="truncate text-lg font-bold tracking-tight text-[#0f172a]">
                  {page.title}
                </h1>
              </div>
              <form
                className="relative mx-auto hidden w-full max-w-md flex-1 md:block"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = query.trim();
                  router.push(
                    q
                      ? `/admin/applications?q=${encodeURIComponent(q)}`
                      : "/admin/applications",
                  );
                }}
              >
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search applications…"
                  className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pl-9 pr-3 text-sm font-medium text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#0d9488] focus:bg-white focus:ring-2 focus:ring-[#0d9488]/15"
                />
              </form>
              <button
                type="button"
                className="relative grid h-9 w-9 place-items-center rounded-lg border border-[#e2e8f0] text-[#334155] hover:bg-[#f8fafc]"
                aria-label="Notifications"
              >
                <Bell size={15} />
                {pending > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#0d9488]" />
                ) : null}
              </button>
              <div className="hidden h-9 items-center gap-2 rounded-lg border border-[#e2e8f0] px-2 sm:flex">
                <div className="grid h-6 w-6 place-items-center rounded-full bg-[#0d9488] text-[10px] font-bold text-white">
                  {session!.name?.[0] ?? "A"}
                </div>
                <span className="pr-0.5 text-[12px] font-semibold capitalize text-[#334155]">
                  {session!.role.replace("_", " ")}
                </span>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1">
            <div className="w-full max-w-none px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0d9488] text-[11px] font-bold text-white">
        P1
      </span>
      <div>
        <div className="text-[13px] font-bold tracking-tight text-[#0f172a]">Photo One</div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#64748b]">
          Admin
        </div>
      </div>
    </div>
  );
}
