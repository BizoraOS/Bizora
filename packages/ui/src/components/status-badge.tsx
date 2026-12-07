import { cn } from "cn";

export const STATUS_BADGE_STATUSES = [
  "draft",
  "pending",
  "paid",
  "overdue",
  "failed",
] as const;
export type StatusBadgeStatus = (typeof STATUS_BADGE_STATUSES)[number];

/** Tone per status. Each badge also carries a text label: color is never the only signal. */
export const STATUS_BADGE_STYLES = {
  draft: {
    label: "Draft",
    badge: "bg-neutral-3 text-neutral-11",
    dot: "bg-neutral-9",
  },
  pending: {
    label: "Pending",
    badge: "bg-info-subtle text-info-subtle-foreground",
    dot: "bg-info",
  },
  paid: {
    label: "Paid",
    badge: "bg-success-subtle text-success-subtle-foreground",
    dot: "bg-success",
  },
  overdue: {
    label: "Overdue",
    badge: "bg-warning-subtle text-warning-subtle-foreground",
    dot: "bg-warning",
  },
  failed: {
    label: "Failed",
    badge: "bg-danger-subtle text-danger-subtle-foreground",
    dot: "bg-danger",
  },
} as const satisfies Record<
  StatusBadgeStatus,
  { label: string; badge: string; dot: string }
>;

export interface StatusBadgeProps {
  status: StatusBadgeStatus;
  /** Override the default label, e.g. "Partially paid" for a pending tone. */
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const style = STATUS_BADGE_STYLES[status];
  return (
    <span
      data-slot="status-badge"
      data-status={status}
      className={cn(
        "inline-flex h-5 items-center gap-1.5 rounded-md px-1.5 text-xs font-medium whitespace-nowrap",
        style.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden />
      {label ?? style.label}
    </span>
  );
}
