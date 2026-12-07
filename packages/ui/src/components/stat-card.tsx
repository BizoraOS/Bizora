import { cn } from "cn";
import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@stellaros/ui/components/card";
import { formatPercentChange } from "@stellaros/ui/lib/format";

export interface StatCardChange {
  /** Percentage change, e.g. 12.4 for +12.4%. */
  percent: number;
  /** e.g. "vs last month". */
  label: string;
  /** False when a rise is bad (e.g. overdue amount): flips the color, not the arrow. */
  positiveIsGood?: boolean;
}

export interface StatCardProps {
  label: ReactNode;
  /** Usually a <MoneyDisplay /> or a formatted count. */
  value: ReactNode;
  change?: StatCardChange;
  /** Values over time, oldest first, for the trend line. Display only. */
  sparkline?: readonly number[];
  className?: string;
}

export function StatCard({
  label,
  value,
  change,
  sparkline,
  className,
}: StatCardProps) {
  return (
    <Card data-slot="stat-card" className={cn("gap-3", className)}>
      <CardHeader>
        <CardTitle className="text-ui font-normal text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="truncate text-2xl font-semibold">{value}</div>
          {change ? <ChangeIndicator change={change} /> : null}
        </div>
        {sparkline && sparkline.length > 1 ? (
          <Sparkline values={sparkline} />
        ) : null}
      </CardContent>
    </Card>
  );
}

function ChangeIndicator({ change }: { change: StatCardChange }) {
  const { percent, label, positiveIsGood = true } = change;
  const up = percent > 0;
  const good = percent === 0 ? null : up === positiveIsGood;
  const Arrow = up ? ArrowUpRightIcon : ArrowDownRightIcon;
  const text = formatPercentChange(percent);

  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium tabular-nums",
          good === true && "text-success",
          good === false && "text-danger",
        )}
      >
        {percent !== 0 ? <Arrow className="size-3.5" aria-hidden /> : null}
        <span className="sr-only">
          {up ? "Up" : percent < 0 ? "Down" : "No change"}
        </span>
        {text}
      </span>
      <span>{label}</span>
    </p>
  );
}

const SPARK_WIDTH = 96;
const SPARK_HEIGHT = 32;

/** Tiny trend line in plain SVG: no chart library, server-renderable. */
function Sparkline({ values }: { values: readonly number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = SPARK_WIDTH / (values.length - 1);
  const points = values
    .map(
      (value, index) =>
        `${(index * step).toFixed(1)},${(SPARK_HEIGHT - 2 - ((value - min) / range) * (SPARK_HEIGHT - 4)).toFixed(1)}`,
    )
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${String(SPARK_WIDTH)} ${String(SPARK_HEIGHT)}`}
      className="h-8 w-24 shrink-0 text-primary"
      aria-hidden
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
