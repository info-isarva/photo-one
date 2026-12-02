import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Lock, Shield, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  return (
    <div className="bg-surface px-4 py-8 sm:px-6 sm:py-10 lg:px-12 lg:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line/50 bg-white shadow-[0_24px_60px_-28px_rgba(13,148,136,0.4)] lg:grid-cols-2">
        {/* Left — visual */}
        <div className="relative hidden min-h-[480px] overflow-hidden bg-ink-strong lg:block">
          <Image
            src="/how/pricing-visual.jpg"
            alt="Passport photo ready after secure unlock"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-strong via-ink-strong/55 to-ink-strong/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-strong/40 to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-between p-8 xl:p-10">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white ring-1 ring-white/20 backdrop-blur-sm">
              <ShieldCheck size={13} className="text-azure" />
              UAE ICP &amp; ICAO Doc 9303
            </div>

            <div className="max-w-sm">
              <h2 className="font-display text-2xl font-bold leading-tight text-white xl:text-3xl">
                Your biometric orders, ready when you are
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/75">
                Sign in to download approved photos, track reviews, and manage retakes — secured
                with Ziina.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Watermarked preview before pay",
                  "1 free retake included",
                  "Encrypted UAE data handling",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-white/85">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-teal text-white">
                      <CheckCircle2 size={12} strokeWidth={2.5} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right — form */}
        <div className="flex items-center justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="w-full max-w-[360px]">
            <div className="mb-6 lg:hidden">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-teal">
                <ShieldCheck size={12} />
                Secure sign in
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-teal to-azure font-display text-sm font-bold text-white shadow-md shadow-teal/25">
                P1
              </span>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-ink-strong">
                  Sign in
                </h1>
                <p className="text-sm text-muted">Access your Photo One orders</p>
              </div>
            </div>

            <form className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink-strong">
                  Email address
                </span>
                <input
                  type="email"
                  className="field h-11 rounded-xl border-line/60 bg-surface shadow-sm focus:border-teal focus:ring-2 focus:ring-teal/15"
                  placeholder="name@email.com"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-sm font-semibold text-ink-strong">
                  Password
                  <button
                    type="button"
                    className="text-xs font-semibold text-teal hover:text-ink-strong"
                  >
                    Forgot password?
                  </button>
                </span>
                <input
                  type="password"
                  className="field h-11 rounded-xl border-line/60 bg-surface shadow-sm focus:border-teal focus:ring-2 focus:ring-teal/15"
                  placeholder="••••••••••••"
                  required
                />
              </label>

              <label className="flex items-center gap-2.5 pt-0.5 text-sm text-muted">
                <input type="checkbox" className="h-4 w-4 rounded accent-teal" />
                Remember this device for 30 days
              </label>

              <Button href="/dashboard" className="mt-1 h-11 w-full">
                Sign in
              </Button>
            </form>

            <div className="relative my-5 flex items-center justify-center">
              <div className="h-px w-full bg-line/50" />
              <span className="absolute bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                or
              </span>
            </div>

            <button
              type="button"
              className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-line/50 bg-white text-ink-strong shadow-sm transition hover:border-teal/30 hover:bg-azure-soft/40"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-strong text-white">
                <Shield size={12} />
              </span>
              <span className="text-sm font-semibold">
                Continue with <span className="font-bold">UAE PASS</span>
              </span>
            </button>

            <p className="mt-6 text-center text-sm text-muted">
              Don&apos;t have an account?{" "}
              <Link
                href="/order/new"
                className="font-semibold text-coral-deep hover:text-ink-strong"
              >
                Start a new order
              </Link>
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <Lock size={12} className="text-teal" />
              256-bit SSL · UAE data protection
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
