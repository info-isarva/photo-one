"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { adminLogin } from "@/lib/app-store";
import { useAdminSession } from "@/hooks/useAppStore";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const { session, ready } = useAdminSession();
  const [email, setEmail] = useState("ops@photoone.ae");
  const [password, setPassword] = useState("photoone");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && session) router.replace("/admin");
  }, [ready, session, router]);

  if (ready && session) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#edf4f5] text-sm text-muted">
        Redirecting…
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#edf4f5] px-4 py-8 sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 15% 20%, rgba(13,148,136,0.13), transparent), radial-gradient(ellipse 50% 40% at 90% 85%, rgba(22,78,99,0.08), transparent)",
        }}
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-[#d7e6e8] bg-[#f7fbfc] shadow-[0_28px_70px_-24px_rgba(10,50,60,0.35)] lg:grid-cols-2">
        {/* Left — professional visual */}
        <aside className="relative hidden min-h-[560px] overflow-hidden lg:block">
          <Image
            src="/how/wizard-applicant.jpg"
            alt="UAE passport review workspace overlooking Dubai"
            fill
            priority
            sizes="50vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a2f38] via-[#0a2f38]/55 to-[#0a2f38]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a2f38]/45 via-transparent to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-between p-8 xl:p-9">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal font-display text-xs font-bold text-white shadow-md shadow-black/20">
                P1
              </span>
              <div>
                <div className="font-display text-sm font-bold tracking-tight text-white">
                  Photo One
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
                  Admin portal
                </div>
              </div>
            </div>

            <div className="max-w-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white ring-1 ring-white/25 backdrop-blur-md">
                <ShieldCheck size={13} className="text-[#5eead4]" />
                Ops · compliance · delivery
              </div>
              <h2 className="mt-4 font-display text-[1.85rem] font-bold leading-tight tracking-tight text-white xl:text-[2.05rem]">
                Consular-grade review for every biometric order
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/78">
                Queue applications, check country rules, and release compliant photos from one
                operator desk.
              </p>
              <ul className="mt-5 space-y-2">
                {[
                  "Live application queue",
                  "ICAO / UAE rule checks",
                  "Status sync to customer dashboard",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-white/90">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal text-white">
                      <CheckCircle2 size={12} strokeWidth={2.5} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        {/* Right — dense form panel */}
        <div className="flex items-center bg-[#f7fbfc] px-6 py-8 sm:px-9 sm:py-10 lg:px-10">
          <div className="mx-auto w-full max-w-[360px]">
            <div className="mb-5 flex items-center gap-3 lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal font-display text-xs font-bold text-white">
                P1
              </span>
              <div>
                <div className="font-display text-base font-bold text-ink-strong">Photo One Admin</div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Operations portal
                </div>
              </div>
            </div>

            {/* Mobile hero strip */}
            <div className="relative mb-5 h-28 overflow-hidden rounded-2xl lg:hidden">
              <Image
                src="/how/trust-visual.jpg"
                alt="Passport compliance desk"
                fill
                sizes="400px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-[#0a2f38]/45" />
              <p className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white">
                Operator access · UAE compliance desk
              </p>
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal">
              Secure operator access
            </p>
            <h1 className="mt-1.5 font-display text-[1.65rem] font-bold tracking-tight text-ink-strong">
              Sign in to portal
            </h1>
            <p className="mt-1.5 text-sm leading-5 text-muted">
              Review applications, approve photos, and manage country masters.
            </p>

            <form
              className="mt-6 space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.trim() || !password.trim()) {
                  setError("Enter email and password.");
                  return;
                }
                adminLogin(email, password);
                router.push("/admin");
              }}
            >
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-ink-strong">Work email</span>
                <span className="relative block">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#cfe0e3] bg-white pl-9 pr-3 text-sm text-ink-strong shadow-sm outline-none ring-teal/20 transition focus:border-teal focus:ring-2"
                    autoComplete="username"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-ink-strong">Password</span>
                <span className="relative block">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#cfe0e3] bg-white pl-9 pr-10 text-sm text-ink-strong shadow-sm outline-none ring-teal/20 transition focus:border-teal focus:ring-2"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted hover:text-ink"
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </span>
              </label>

              {error ? <p className="text-sm font-semibold text-coral">{error}</p> : null}

              <Button type="submit" className="mt-1 w-full" withArrow>
                Sign in to portal
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-[#d5e4e7] bg-white px-3.5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                Demo credentials
              </p>
              <p className="mt-1 text-sm text-ink-strong">
                <span className="font-semibold">ops@photoone.ae</span>
                <span className="mx-1.5 text-muted">·</span>
                <span className="font-semibold">photoone</span>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <Lock size={12} className="text-teal" />
              Encrypted session · ops only
            </div>

            <p className="mt-3 text-center text-xs text-muted">
              Customer site?{" "}
              <Link href="/" className="font-semibold text-teal hover:text-ink-strong">
                Back to Photo One
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
