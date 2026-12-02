"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, RefreshCw, Sparkles, Upload, Video, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DEFAULT_DOCUMENTS, toOrderDocument } from "@/lib/documents";
import { getDocument } from "@/lib/app-store";
import {
  clearOrderPhoto,
  readOrderSession,
  writeOrderSession,
  type OrderDocument,
  type OrderPhoto,
  type QualityCheck,
} from "@/lib/order-session";
import { processImageFile, processVideoFrame } from "@/lib/photo-process";
import { applyDocumentPhotoRules } from "@/lib/photo-fix";
import {
  evaluateLiveFrame,
  getFaceLandmarker,
  idleLiveGuidance,
  type LiveGuidance,
} from "@/lib/face-live";
import { cn } from "@/lib/cn";

export function LiveCamera() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const lastDetectRef = useRef(0);
  const readySinceRef = useRef<number | null>(null);
  const capturingRef = useRef(false);
  const liveRef = useRef<LiveGuidance>(idleLiveGuidance);
  const fallbackDoc = toOrderDocument(DEFAULT_DOCUMENTS[0]);
  const documentRef = useRef<OrderDocument>(fallbackDoc);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [scannerLoading, setScannerLoading] = useState(false);
  const [photo, setPhoto] = useState<OrderPhoto | null>(null);
  const [document, setDocument] = useState<OrderDocument>(fallbackDoc);
  const [live, setLive] = useState<LiveGuidance>(idleLiveGuidance);

  liveRef.current = live;
  documentRef.current = document;

  useEffect(() => {
    const session = readOrderSession();
    if (session.document) {
      const master = getDocument(session.document.id);
      setDocument(master ? toOrderDocument(master) : session.document);
    }
    if (session.photo) setPhoto(session.photo);
  }, []);

  useEffect(() => {
    if (!started || photo) return;
    let cancelled = false;

    async function start() {
      try {
        setScannerLoading(true);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
          setError(null);
        }
        try {
          await getFaceLandmarker();
        } catch {
          setError("Live face scanner could not load. You can still capture or upload.");
        } finally {
          if (!cancelled) setScannerLoading(false);
        }
      } catch {
        setError("Camera unavailable. You can upload a photo instead.");
        setReady(false);
        setScannerLoading(false);
      }
    }

    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      cancelAnimationFrame(rafRef.current);
    };
  }, [started, photo]);

  // Live MediaPipe scan loop + auto-capture when pose holds
  useEffect(() => {
    if (!started || !ready || photo) return;
    let active = true;

    const tick = async () => {
      if (!active) return;
      const video = videoRef.current;
      const now = performance.now();
      if (video && video.readyState >= 2 && now - lastDetectRef.current > 90) {
        lastDetectRef.current = now;
        try {
          const landmarker = await getFaceLandmarker();
          const result = landmarker.detectForVideo(video, now);
          const guidance = evaluateLiveFrame(result, true);
          liveRef.current = guidance;
          setLive(guidance);

          if (guidance.ready) {
            if (readySinceRef.current == null) readySinceRef.current = now;
            else if (now - readySinceRef.current > 900 && !capturingRef.current) {
              capturingRef.current = true;
              void captureFrame();
            }
          } else {
            readySinceRef.current = null;
          }
        } catch {
          // keep last guidance
        }
      }
      rafRef.current = requestAnimationFrame(() => {
        void tick();
      });
    };

    rafRef.current = requestAnimationFrame(() => {
      void tick();
    });
    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- captureFrame closes over latest live/doc
  }, [started, ready, photo]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setReady(false);
    setLive(idleLiveGuidance);
    readySinceRef.current = null;
  }

  function persistPhoto(next: OrderPhoto) {
    setPhoto(next);
    writeOrderSession({ photo: next });
    stopCamera();
    setStarted(false);
  }

  async function finalizeWithRules(
    raw: { dataUrl: string; width: number; height: number; checks: QualityCheck[] },
    source: "camera" | "upload",
    poseChecks: QualityCheck[] = [],
  ) {
    setFixing(true);
    try {
      const fixed = await applyDocumentPhotoRules(raw.dataUrl, documentRef.current);
      const poseSummary: QualityCheck[] = [
        {
          id: "pose-summary",
          label: "Live pose at capture",
          pass: poseChecks.length > 0 && poseChecks.every((c) => c.pass),
          detail:
            poseChecks.length > 0
              ? `${poseChecks.filter((c) => c.pass).length}/${poseChecks.length} pose checks passed`
              : "Upload path — pose not scanned",
        },
      ];
      const qualityKeep = raw.checks.filter((c) =>
        ["resolution", "lighting", "glare", "sharpness"].includes(c.id),
      );
      persistPhoto({
        dataUrl: fixed.dataUrl,
        originalDataUrl: raw.dataUrl,
        source,
        capturedAt: new Date().toISOString(),
        width: fixed.width,
        height: fixed.height,
        checks: [...poseSummary, ...qualityKeep, ...fixed.checks],
        rulesApplied: true,
      });
    } catch {
      persistPhoto({
        dataUrl: raw.dataUrl,
        originalDataUrl: raw.dataUrl,
        source,
        capturedAt: new Date().toISOString(),
        width: raw.width,
        height: raw.height,
        checks: [...poseChecks, ...raw.checks],
        rulesApplied: false,
      });
      setError("Rules crop ran partially — you can retake or continue to preview.");
    } finally {
      setFixing(false);
      capturingRef.current = false;
    }
  }

  async function captureFrame() {
    if (!videoRef.current || !ready || busy || fixing) return;
    setBusy(true);
    setError(null);
    try {
      const processed = await processVideoFrame(videoRef.current, true);
      await finalizeWithRules(processed, "camera", liveRef.current.checks);
    } catch {
      setError("Could not capture frame. Try again or upload a photo.");
      capturingRef.current = false;
    } finally {
      setBusy(false);
    }
  }

  async function onUpload(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose a JPG or PNG image.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Image is too large. Keep uploads under 12 MB.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const processed = await processImageFile(file);
      await finalizeWithRules(processed, "upload");
    } catch {
      setError("Could not read that image. Try another file.");
    } finally {
      setBusy(false);
    }
  }

  async function reapplyRules() {
    if (!photo?.originalDataUrl && !photo?.dataUrl) return;
    setFixing(true);
    setError(null);
    try {
      const sourceUrl = photo.originalDataUrl ?? photo.dataUrl;
      const fixed = await applyDocumentPhotoRules(sourceUrl, documentRef.current);
      const next: OrderPhoto = {
        ...photo,
        dataUrl: fixed.dataUrl,
        originalDataUrl: sourceUrl,
        width: fixed.width,
        height: fixed.height,
        checks: [
          ...photo.checks.filter(
            (c) =>
              !fixed.checks.some((f) => f.id === c.id) &&
              !["size", "background", "export"].includes(c.id),
          ),
          ...fixed.checks,
        ],
        rulesApplied: true,
      };
      persistPhoto(next);
    } catch {
      setError("Could not re-apply document rules.");
    } finally {
      setFixing(false);
    }
  }

  function retake() {
    clearOrderPhoto();
    setPhoto(null);
    setError(null);
    setLive(idleLiveGuidance);
    setStarted(true);
  }

  function continueToPreview() {
    if (!photo) {
      setError("Capture or upload a photo before continuing.");
      return;
    }
    writeOrderSession({ photo, document });
    router.push("/order/new/preview");
  }

  const checks: QualityCheck[] = photo?.checks ?? live.checks;
  const passed = checks.filter((c) => c.pass);
  const failed = checks.filter((c) => !c.pass);
  const ovalStroke = live.ready ? "text-success" : ready ? "text-coral" : "text-navy/35";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Photo taking — sticky on desktop while right column scrolls */}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 lg:sticky lg:top-24 lg:self-start">
        <div className="panel flex flex-col gap-3 overflow-visible rounded-2xl p-3 sm:gap-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 sm:items-center sm:gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={cn(
                    "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                    live.ready ? "bg-success" : "bg-coral",
                  )}
                />
                <span
                  className={cn(
                    "relative inline-flex h-2.5 w-2.5 rounded-full",
                    live.ready ? "bg-success" : "bg-coral",
                  )}
                />
              </span>
              <h2 className="font-display text-sm font-bold leading-snug text-ink-strong sm:text-base">
                <span className="sm:hidden">Consular Viewfinder</span>
                <span className="hidden sm:inline">Consular Viewfinder (ICAO Doc 9303)</span>
              </h2>
            </div>
            <span className="rounded-full bg-surface-container px-2.5 py-1 text-[11px] font-medium text-ink-strong sm:text-xs">
              {scannerLoading
                ? "Loading scanner…"
                : ready && !photo
                  ? "Live MediaPipe scan"
                  : `Aspect: ${document.widthMm === document.heightMm ? "1:1" : "3:4"} (${document.size})`}
            </span>
          </div>

          <div className="relative flex aspect-[3/4] min-h-[min(58vh,420px)] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-container sm:aspect-[4/3] sm:min-h-0 sm:rounded-lg">
            <div className="absolute inset-0 bg-[radial-gradient(#dfe9fa_1px,transparent_1px)] [background-size:16px_16px] opacity-70" />

            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo.dataUrl}
                alt="Captured passport photo"
                className="absolute inset-0 h-full w-full object-contain bg-white"
              />
            ) : (
              <video
                ref={videoRef}
                muted
                playsInline
                className={cn(
                  "absolute inset-0 h-full w-full scale-x-[-1] object-cover",
                  ready ? "opacity-100" : "opacity-0",
                )}
              />
            )}

            {!photo && (
              <svg
                className={cn(
                  "pointer-events-none absolute inset-0 h-full w-full transition-colors",
                  ovalStroke,
                )}
                fill="none"
                viewBox="0 0 400 300"
              >
                <line x1="80" x2="320" y1="42" y2="42" stroke="currentColor" strokeDasharray="4 4" strokeWidth="1.2" />
                <text x="325" y="46" fill="currentColor" fontSize="9">
                  Hair Limit
                </text>
                <line x1="70" x2="330" y1="118" y2="118" stroke="currentColor" strokeDasharray="2 3" strokeWidth="1.2" />
                <text x="335" y="122" fill="currentColor" fontSize="9">
                  Eye Axis
                </text>
                <line x1="80" x2="320" y1="210" y2="210" stroke="currentColor" strokeDasharray="4 4" strokeWidth="1.2" />
                <text x="325" y="214" fill="currentColor" fontSize="9">
                  Chin Base
                </text>
                <line x1="200" x2="200" y1="20" y2="270" stroke="currentColor" strokeDasharray="2 4" strokeWidth="1" />
                <ellipse
                  cx="200"
                  cy="126"
                  rx="68"
                  ry="86"
                  stroke="currentColor"
                  strokeDasharray={live.ready ? "0" : "6 4"}
                  strokeWidth={live.ready ? "2.2" : "1.5"}
                />
                <path
                  d="M120 285 C135 240, 160 226, 200 226 C240 226, 265 240, 280 285"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.5"
                />
              </svg>
            )}

            {ready && !photo ? (
              <div
                className={cn(
                  "absolute left-1/2 top-3 z-10 max-w-[92%] -translate-x-1/2 rounded-full px-3 py-1.5 text-center text-xs font-semibold shadow-sm backdrop-blur-sm",
                  live.ready
                    ? "bg-success text-white"
                    : "bg-white/90 text-ink-strong ring-1 ring-line/40",
                )}
              >
                {busy || fixing
                  ? "Capturing & applying embassy rules…"
                  : live.ready
                    ? "Looking good — auto-capturing…"
                    : live.message}
              </div>
            ) : null}

            {(busy || fixing) && !photo ? (
              <div className="absolute inset-0 z-20 grid place-items-center bg-ink-strong/35 backdrop-blur-[1px]">
                <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink-strong shadow">
                  {fixing ? "Editing to document rules…" : "Capturing…"}
                </p>
              </div>
            ) : null}

            {!ready && !photo && (
              <div className="absolute inset-x-3 bottom-14 z-10 mx-auto flex max-w-[280px] flex-col items-center gap-1.5 rounded-xl bg-white/90 px-3 py-3 text-center shadow-sm backdrop-blur-sm sm:relative sm:inset-auto sm:bottom-auto sm:max-w-xs sm:gap-2 sm:p-4">
                <Video size={28} className="text-navy sm:h-8 sm:w-8" />
                <p className="font-display text-base font-bold text-ink-strong sm:text-lg">
                  Align head within oval
                </p>
                <p className="text-[11px] leading-4 text-muted sm:text-xs sm:leading-5">
                  Live scan coaches distance, eye level, and pose after you open the camera.
                </p>
              </div>
            )}

            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-md bg-navy px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", live.ready ? "bg-success" : "bg-coral")}
              />
              {photo
                ? photo.source === "camera"
                  ? "Captured frame"
                  : "Uploaded photo"
                : ready
                  ? "Live scanning"
                  : "Ultra-clear preview"}
            </div>
          </div>

          {error ? (
            <div className="rounded-lg bg-warn-soft px-4 py-3 text-sm text-warn">{error}</div>
          ) : null}

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:gap-3">
            {photo ? (
              <>
                <Button
                  variant="navy"
                  className="h-12 w-full min-h-12 flex-1 text-base sm:h-11 sm:min-h-11 sm:text-sm"
                  onClick={retake}
                  disabled={busy || fixing}
                  withArrow={false}
                >
                  <RefreshCw size={20} className="shrink-0" />
                  Retake / replace
                </Button>
                <Button
                  variant="outline"
                  className="h-12 w-full min-h-12 flex-1 text-base sm:h-11 sm:min-h-11 sm:text-sm"
                  onClick={() => void reapplyRules()}
                  disabled={busy || fixing}
                  withArrow={false}
                >
                  <Sparkles size={20} className="shrink-0" />
                  {fixing ? "Applying rules…" : "Re-apply document rules"}
                </Button>
              </>
            ) : !started || !ready ? (
              <>
                <Button
                  variant="navy"
                  className="h-12 w-full min-h-12 flex-1 text-base sm:h-11 sm:min-h-11 sm:text-sm"
                  disabled={busy}
                  withArrow={false}
                  onClick={() => {
                    setError(null);
                    setStarted(true);
                  }}
                >
                  <Camera size={20} className="shrink-0" />
                  <span className="sm:hidden">Open camera</span>
                  <span className="hidden sm:inline">Open Camera & Calibrate</span>
                </Button>
                <label className="box-border inline-flex h-12 min-h-12 w-full flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line/60 bg-surface-low px-4 text-base font-semibold leading-none text-ink-strong transition hover:bg-surface-container sm:h-11 sm:min-h-11 sm:px-6 sm:text-sm">
                  <Upload size={20} className="shrink-0" />
                  <span className="sm:hidden">Upload photo</span>
                  <span className="hidden sm:inline">Or upload existing photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={busy}
                    onChange={(e) => {
                      void onUpload(e.target.files?.[0] ?? null);
                      e.target.value = "";
                    }}
                  />
                </label>
              </>
            ) : (
              <>
                <Button
                  variant="coral"
                  className="h-12 w-full min-h-12 flex-1 text-base sm:h-11 sm:min-h-11 sm:text-sm"
                  disabled={busy || !ready}
                  withArrow={false}
                  onClick={captureFrame}
                >
                  <Camera size={20} className="shrink-0" />
                  {busy ? "Capturing…" : live.ready ? "Capture photo" : "Capture anyway"}
                </Button>
                <label className="box-border inline-flex h-12 min-h-12 w-full flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line/60 bg-surface-low px-4 text-base font-semibold leading-none text-ink-strong transition hover:bg-surface-container sm:h-11 sm:min-h-11 sm:px-6 sm:text-sm">
                  <Upload size={20} className="shrink-0" />
                  <span className="sm:hidden">Upload photo</span>
                  <span className="hidden sm:inline">Or upload existing photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={busy}
                    onChange={(e) => {
                      void onUpload(e.target.files?.[0] ?? null);
                      e.target.value = "";
                    }}
                  />
                </label>
              </>
            )}
          </div>
        </div>

        {/* Checks stay beside camera visually on wide screens via shared row below camera height */}
        <div className="panel rounded-xl p-5 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-ink-strong">
              {photo ? "Rule checks" : "Live biometric audit"}
            </h3>
            <span className="text-xs font-semibold text-muted">
              {passed.length}/{checks.length} passed
            </span>
          </div>
          {!photo ? (
            <p
              className={cn(
                "mt-2 rounded-lg px-2.5 py-2 text-xs font-semibold",
                live.ready ? "bg-success-soft text-success" : "bg-azure-soft text-ink-strong",
              )}
            >
              <span className={cn(!live.ready && "scan-text-blink")}>{live.message}</span>
            </p>
          ) : null}
          <div className="mt-3 space-y-2">
            {failed.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2 rounded-lg border border-warn/25 bg-warn-soft/60 px-2.5 py-2 text-sm"
              >
                <X size={14} className="mt-0.5 text-warn" />
                <span className={cn(!photo && "scan-text-blink")}>
                  <span className="font-semibold text-ink">{c.label}</span>
                  {c.detail ? <span className="mt-0.5 block text-xs text-muted">{c.detail}</span> : null}
                </span>
              </div>
            ))}
            {passed.map((c) => (
              <div key={c.id} className="flex items-start gap-2 text-sm">
                <Check size={14} className="mt-0.5 text-success" />
                <span>
                  <span className="font-semibold text-ink">{c.label}</span>
                  {c.detail ? <span className="mt-0.5 block text-xs text-muted">{c.detail}</span> : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — checks on top (desktop) + mission + invoice like before */}
      <aside className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <div className="panel hidden rounded-xl p-5 lg:block">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-ink-strong">
              {photo ? "Rule checks after edit" : "Live biometric audit"}
            </h3>
            <span className="text-xs font-semibold text-muted">
              {passed.length}/{checks.length}
            </span>
          </div>
          {!photo ? (
            <p
              className={cn(
                "mt-2 rounded-lg px-2.5 py-2 text-xs font-semibold",
                live.ready ? "bg-success-soft text-success" : "bg-azure-soft text-ink-strong",
              )}
            >
              <span className={cn(!live.ready && "scan-text-blink")}>{live.message}</span>
            </p>
          ) : photo.rulesApplied ? (
            <p className="mt-2 text-xs text-success">
              Cropped to {document.size} · background → {document.background}
            </p>
          ) : null}
          <div className="mt-3 space-y-2">
            {failed.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2 rounded-lg border border-warn/25 bg-warn-soft/60 px-2.5 py-2"
              >
                <X size={14} className="mt-0.5 shrink-0 text-warn" />
                <div className={cn("min-w-0", !photo && "scan-text-blink")}>
                  <p className="text-sm font-semibold text-ink">{c.label}</p>
                  {c.detail ? <p className="text-[11px] text-muted">{c.detail}</p> : null}
                </div>
              </div>
            ))}
            {passed.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft/50 px-2.5 py-2"
              >
                <Check size={14} className="mt-0.5 shrink-0 text-success" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{c.label}</p>
                  {c.detail ? <p className="text-[11px] text-muted">{c.detail}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel rounded-xl p-6">
          <span className="label-kicker">Official mission target</span>
          <h3 className="mt-2 font-display text-xl font-bold text-ink-strong">
            {document.name} — {document.doc}
          </h3>
          <div className="mt-4 space-y-2 border-y border-line/40 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Dimensions</span>
              <span className="font-semibold text-ink-strong">{document.size}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Background</span>
              <span className="font-semibold text-ink-strong">{document.background}</span>
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">
            Mandatory embassy criteria
          </p>
          <ul className="mt-2 space-y-2 text-sm text-ink">
            {[
              "Face fully visible, direct gaze",
              "Neutral expression, mouth closed",
              "No uniforms or official costumes",
              "High-resolution digital file",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={14} className="mt-0.5 shrink-0 text-navy" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel rounded-xl p-6">
          <span className="label-kicker">Invoice summary</span>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Biometric pack</span>
              <span className="font-semibold">AED 25.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">UAE Federal VAT</span>
              <span className="font-semibold">AED 1.25</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-line/40 pt-3">
              <span className="font-semibold text-ink">Total due</span>
              <span className="font-display text-2xl font-bold text-ink-strong">AED 26.25</span>
            </div>
          </div>
          <Button
            className="mt-5 w-full"
            disabled={!photo || busy || fixing}
            onClick={continueToPreview}
          >
            Continue to preview
          </Button>
          {!photo ? (
            <p className="mt-3 text-center text-xs text-warn">
              Capture or upload a photo to continue
            </p>
          ) : (
            <p className="mt-3 text-center text-xs text-muted">
              Encrypted via Ziina · issuing office has final say
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
