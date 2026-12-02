import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const explore = [
  { href: "/#how", label: "How it works" },
  { href: "/#countries", label: "Supported countries" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/order/new", label: "Start an order" },
  { href: "/dashboard", label: "My orders" },
];

const support = [
  { href: "/login", label: "Sign in" },
  { href: "mailto:support@photoone.ae", label: "Email support" },
  { href: "#", label: "Terms of Service" },
  { href: "#", label: "Privacy Policy" },
  { href: "#", label: "Biometric Compliance Notice" },
];

const trust = [
  { icon: ShieldCheck, label: "ICP & ICAO aligned" },
  { icon: Lock, label: "Secure via Ziina" },
  { icon: Camera, label: "1 free retake" },
  { icon: Sparkles, label: "Live guidance" },
];

export function SiteFooter() {
  return (
    <>
      {/* Pre-footer CTA — light, separate from footer */}
      <section className="border-t border-line/40 bg-white">
        <div className="mx-auto max-w-[1600px] px-6 py-10 lg:px-12 lg:py-12">
          <div className="flex flex-col gap-5 rounded-2xl border border-line/50 bg-surface-low/60 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7 md:py-7">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal">
                Ready when you are
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong md:text-[1.75rem]">
                Passport photo in minutes — preview first, then unlock
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Live guidance, country rules, and secure Ziina payment. One free retake included.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button href="/order/new">Start order</Button>
              <Link
                href="/#how"
                className="group inline-flex h-11 items-center gap-1.5 rounded-xl border border-line/60 bg-white px-5 text-sm font-semibold text-ink-strong shadow-sm transition hover:border-teal/30 hover:text-teal"
              >
                See how it works
                <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer — dark so it’s clearly separate */}
      <footer className="footer-root relative bg-ink-strong text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(13,148,136,0.22),transparent_55%)]" />

        <div className="relative mx-auto max-w-[1600px] px-6 py-12 lg:px-12 lg:py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_0.9fr_1.1fr] lg:gap-8">
            <div>
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal font-display text-sm font-bold text-white">
                  P1
                </span>
                <div>
                  <p className="font-display text-base font-bold leading-none text-white">
                    Photo One
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-azure">
                    Consular Services
                  </p>
                </div>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
                Biometric passport and visa photographs aligned to published country standards, with
                live guidance and secure delivery after payment.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/15">
                <ShieldCheck size={13} className="text-azure" />
                UAE ICP &amp; ICAO Doc 9303
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-azure">Explore</p>
              <ul className="mt-4 space-y-2.5">
                {explore.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm font-medium text-white/75 transition hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-azure">Support</p>
              <ul className="mt-4 space-y-2.5">
                {support.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm font-medium text-white/75 transition hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-azure">
                Get in touch
              </p>
              <ul className="mt-4 space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-white/80">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-azure">
                    <MapPin size={14} />
                  </span>
                  <span className="leading-5">
                    Dubai · DIFC Gate Avenue
                    <span className="block text-[13px] text-white/55">
                      Abu Dhabi · Al Maryah Island
                    </span>
                  </span>
                </li>
                <li>
                  <a
                    href="mailto:support@photoone.ae"
                    className="flex items-start gap-2.5 text-sm text-white/80 transition hover:text-white"
                  >
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-azure">
                      <Mail size={14} />
                    </span>
                    <span className="leading-5">
                      Email
                      <span className="block text-[13px] text-white/55">support@photoone.ae</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+97140000000"
                    className="flex items-start gap-2.5 text-sm text-white/80 transition hover:text-white"
                  >
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-azure">
                      <Phone size={14} />
                    </span>
                    <span className="leading-5">
                      +971 4 000 0000
                      <span className="block text-[13px] text-white/55">09:00–21:00 GST</span>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-xl bg-white/8 px-3.5 py-3 ring-1 ring-white/10"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal/30 text-azure">
                  <Icon size={15} strokeWidth={2.25} />
                </span>
                <span className="text-sm font-semibold text-white/90">{label}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-[11px] leading-4 text-white/45">
            Independent biometric photo service. Issuing authorities retain final acceptance — we do
            not guarantee visa or passport approval.
          </p>
        </div>

        <div className="relative border-t border-white/10 bg-black/15">
          <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-12">
            <p className="text-[12px] text-white/50">
              © {new Date().getFullYear()} Photo One. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <span className="footer-dot h-1.5 w-1.5 rounded-full bg-teal" />
                Live in UAE
              </span>
              <span className="text-white/25">·</span>
              <span>AED · Ziina</span>
              <span className="text-white/25">·</span>
              <span>120+ countries</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
