"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, ScanFace } from "lucide-react";

const CHECK_LABELS = ["Face centered", "Eyes level", "Light even", "BG clear"] as const;

const TIPS = [
  "Align within oval",
  "Hold still…",
  "Light looks good",
  "Capture ready",
] as const;

export function HeroCapture() {
  const [passed, setPassed] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let passCount = 0;
    let tip = 0;
    let paused = false;
    let resetTimer: number | undefined;
    setPassed(0);
    setTipIndex(0);
    setReady(false);

    const tipTimer = window.setInterval(() => {
      tip = (tip + 1) % TIPS.length;
      setTipIndex(tip);
    }, 1600);

    const checkTimer = window.setInterval(() => {
      if (paused) return;
      passCount += 1;
      setPassed(passCount);
      if (passCount >= CHECK_LABELS.length) {
        paused = true;
        setReady(true);
        resetTimer = window.setTimeout(() => {
          passCount = 0;
          setPassed(0);
          setReady(false);
          setTipIndex(0);
          tip = 0;
          paused = false;
        }, 2200);
      }
    }, 900);

    return () => {
      window.clearInterval(tipTimer);
      window.clearInterval(checkTimer);
      if (resetTimer) window.clearTimeout(resetTimer);
    };
  }, []);

  return (
    <div className="anim-in relative mx-auto w-full max-w-md overflow-hidden lg:max-w-none lg:overflow-visible">
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-azure/30 via-teal/15 to-coral/20 blur-2xl lg:-inset-6" />

      <div className="overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_20px_50px_-24px_rgba(14,116,144,0.45)]">
        <div className="flex items-center justify-between border-b border-line/40 bg-gradient-to-r from-azure-soft to-white px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-coral" />
            </span>
            <span className="font-display text-sm font-bold text-ink">Live biometric studio</span>
          </div>
          <span className="rounded-md bg-teal/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
            ICAO oval
          </span>
        </div>

        <div className="grid gap-0 sm:grid-cols-[1.15fr_0.85fr]">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#f4f7fb] sm:aspect-auto sm:min-h-[340px]">
            <div
              className="absolute inset-0 bg-cover bg-[center_15%]"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white/30 via-transparent to-white/20" />

            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 400 500"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden
            >
              <defs>
                <mask id="hero-oval-mask">
                  <rect width="400" height="500" fill="white" />
                  <ellipse cx="200" cy="245" rx="155" ry="210" fill="black" />
                </mask>
                <clipPath id="hero-scan-clip">
                  <ellipse cx="200" cy="245" rx="153" ry="208" />
                </clipPath>
                <linearGradient id="hero-scan-grad" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ff5a1f" stopOpacity="1" />
                  <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="hero-scan-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ff5a1f" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
                </linearGradient>
              </defs>
              <rect width="400" height="500" fill="rgba(248,250,252,0.38)" mask="url(#hero-oval-mask)" />
              {/* Scan beam — clipped to oval so it never draws outside */}
              <g clipPath="url(#hero-scan-clip)">
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0 50; 0 420; 0 50"
                    keyTimes="0; 0.5; 1"
                    dur="2.8s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                  />
                  <rect x="48" y="-26" width="304" height="52" fill="url(#hero-scan-glow)" />
                  <rect x="48" y="0" width="304" height="3" rx="1.5" fill="url(#hero-scan-grad)" />
                </g>
              </g>
              <ellipse
                cx="200"
                cy="245"
                rx="155"
                ry="210"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2.5"
                strokeDasharray="8 5"
                opacity="0.95"
              />
            </svg>

            <div className="absolute left-3 top-3 flex h-8 min-w-[148px] items-center gap-1.5 rounded-lg bg-white/95 px-2.5 text-[11px] font-semibold text-ink shadow-sm">
              <ScanFace size={13} className="shrink-0 text-teal" />
              <span className="truncate">{TIPS[tipIndex]}</span>
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="inline-flex h-7 min-w-[78px] items-center justify-center rounded-md bg-navy/90 px-2 text-[10px] font-bold uppercase tracking-wide text-white">
                51 × 51 mm
              </span>
              <span className="inline-flex h-7 min-w-[72px] items-center justify-center rounded-md bg-teal px-2 text-[10px] font-bold text-white">
                {ready ? "Ready" : "Light OK"}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 bg-gradient-to-b from-white to-azure-soft p-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal">Live checks</p>
              <ul className="mt-3 space-y-2">
                {CHECK_LABELS.map((label, i) => {
                  const isPass = i < passed;
                  const isActive = i === passed && !ready;
                  return (
                    <li
                      key={label}
                      className={`flex h-10 items-center justify-between rounded-lg border px-3 text-sm transition ${
                        isPass
                          ? "border-teal/20 bg-success-soft/60"
                          : isActive
                            ? "border-coral/30 bg-coral/5"
                            : "border-line/40 bg-white"
                      }`}
                    >
                      <span className="font-medium text-ink">{label}</span>
                      <span className="inline-flex h-5 min-w-[68px] items-center justify-center gap-1 rounded-md px-1.5 text-[10px] font-bold">
                        {isPass ? (
                          <span className="inline-flex items-center gap-1 text-success">
                            <Check size={10} />
                            Pass
                          </span>
                        ) : isActive ? (
                          <span className="inline-flex items-center gap-1 text-warn">
                            <Loader2 size={10} className="animate-spin" />
                            Checking
                          </span>
                        ) : (
                          <span className="text-muted">Wait</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-teal/20 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal">
                  {ready ? "Verified" : "Verifying"}
                </p>
                <p className="text-[11px] font-semibold tabular-nums text-muted">
                  {passed}/{CHECK_LABELS.length}
                </p>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-low">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    ready ? "bg-teal" : "bg-coral"
                  }`}
                  style={{ width: `${Math.min(100, (passed / CHECK_LABELS.length) * 100)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-1 text-[11px] font-semibold text-muted">
                {["Preview", "Pay", "Download"].map((step, i) => (
                  <span key={step} className="flex items-center gap-1">
                    <span className={ready || passed > i ? "text-ink-strong" : ""}>{step}</span>
                    {i < 2 ? <span className="text-line">→</span> : null}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
