"use client";

import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Home" },
  { href: "/#countries", label: "Supported Countries" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#how", label: "How it Works" },
  { href: "/dashboard", label: "My Orders" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-line/30 bg-white shadow-[0_1px_8px_rgba(10,37,64,0.04)]">
      <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-4 px-6 lg:px-12">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-br from-teal to-azure text-[11px] font-bold text-white">
              P1
            </span>
            <span className="font-display text-base font-bold tracking-tight text-ink-strong">
              Photo One
            </span>
          </Link>
          <div className="hidden items-center gap-1.5 border-l border-line/40 pl-4 xl:flex">
            <ShieldCheck size={16} className="text-navy" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              UAE Embassy & ICAO Compliant
            </span>
          </div>
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : l.href === "/dashboard"
                  ? pathname.startsWith("/dashboard")
                  : false;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-surface-container text-ink-strong"
                    : "text-muted hover:text-ink",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/login" className="px-4 py-2 text-sm font-semibold text-ink hover:text-navy">
            Sign In
          </Link>
          <Button href="/order/new">Start order</Button>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-ink lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-line bg-white px-6 py-4 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink"
            >
              {l.label}
            </Link>
          ))}
          <Button href="/order/new" className="mt-2 w-full">
            Start order
          </Button>
        </div>
      )}
    </header>
  );
}
