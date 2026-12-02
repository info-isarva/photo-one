import Image from "next/image";
import { cn } from "@/lib/cn";

type Props = {
  imageSrc: string;
  imageAlt: string;
  /** Short caption under the photo — kept off the busy image area */
  caption?: string;
  children: React.ReactNode;
  className?: string;
  /** Give the form column more width (e.g. country list) */
  wideForm?: boolean;
  /** Perfect geometric face oval guide over the photo */
  showOvalGuide?: boolean;
};

export function WizardSplit({
  imageSrc,
  imageAlt,
  caption,
  children,
  className,
  wideForm = false,
  showOvalGuide = false,
}: Props) {
  return (
    <div className={cn("px-4 py-8 sm:px-6 sm:py-10 lg:px-10", className)}>
      <div
        className={cn(
          "mx-auto grid overflow-hidden rounded-3xl border border-line/50 bg-white shadow-[0_24px_60px_-28px_rgba(13,148,136,0.35)]",
          wideForm ? "max-w-6xl lg:grid-cols-[0.9fr_1.1fr]" : "max-w-5xl lg:grid-cols-2",
        )}
      >
        <div className="relative hidden min-h-[440px] overflow-hidden bg-ink-strong lg:block">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover object-[center_20%]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-strong/40 via-transparent to-transparent" />

          {showOvalGuide ? (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute left-1/2 top-[11%] aspect-[5/7] h-[56%] -translate-x-1/2 rounded-[50%] border-[1.5px] border-white/90 shadow-[0_0_0_1px_rgba(15,23,42,0.12)]" />
              <div className="absolute left-1/2 top-[34%] h-px w-[38%] -translate-x-1/2 bg-white/50" />
            </div>
          ) : null}

          {caption ? (
            <div className="absolute inset-x-0 bottom-0 bg-ink-strong/80 px-6 py-3.5 backdrop-blur-md">
              <p className="text-sm font-medium leading-snug text-white/90">{caption}</p>
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 items-start px-5 py-8 sm:px-8 sm:py-10 lg:px-9 xl:px-10">
          <div className="w-full min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
