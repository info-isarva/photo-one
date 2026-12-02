import { cn } from "@/lib/cn";

const map = {
  ready: "bg-success-soft text-success",
  review: "bg-warn-soft text-warn",
  awaiting: "bg-danger-soft text-danger",
  rejected: "bg-danger-soft text-danger",
  new: "bg-surface-container text-navy",
} as const;

export function StatusChip({
  status,
  label,
}: {
  status: keyof typeof map;
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
        map[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
