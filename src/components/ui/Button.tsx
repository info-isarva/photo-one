import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "coral" | "navy" | "outline" | "ghost";

const styles: Record<Variant, string> = {
  coral: "btn-coral",
  navy: "btn-navy",
  outline: "btn-outline",
  ghost: "bg-transparent text-muted hover:text-ink-strong hover:bg-surface-low",
};

type Props = {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  /** Show arrow on primary CTAs (default on for coral) */
  withArrow?: boolean;
};

export function Button({
  children,
  href,
  variant = "coral",
  className,
  type = "button",
  onClick,
  disabled,
  withArrow,
}: Props) {
  const showArrow = withArrow ?? variant === "coral";
  const cls = cn(
    "box-border inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold leading-none transition",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variant === "coral" && "font-bold tracking-wide",
    styles[variant],
    className,
  );

  const content = (
    <>
      {children}
      {showArrow ? <ArrowRight size={16} strokeWidth={2.5} className="shrink-0" /> : null}
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls} disabled={disabled}>
      {content}
    </button>
  );
}
