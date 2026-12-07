"use client";

import { cn } from "cn";
import type { ReactNode } from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@stellaros/ui/components/chart";

/*
 * Thin wrappers over shadcn charts (Recharts) with StellarOS defaults: quiet grid, no axis
 * lines, chart-1…5 token colors, mono tabular tick labels.
 *
 * Charts plot plain numbers. Convert Money to a number only for plotting (display), pass a
 * `valueFormatter` that formats it back, and never use chart values in calculations.
 */

export interface ChartSeries<TKey extends string = string> {
  key: TKey;
  label: string;
  /** Any CSS color; defaults to the next chart-N token. */
  color?: string;
}

export interface ChartProps<TDatum extends Record<string, unknown>> {
  data: readonly TDatum[];
  /** Key of the category / x-axis field, e.g. "month". */
  xKey: keyof TDatum & string;
  series: readonly ChartSeries<keyof TDatum & string>[];
  /** Pixel height of the plot area. */
  height?: number;
  /** Formats y-axis ticks and tooltip values. */
  valueFormatter?: (value: number) => string;
  /** Formats x-axis ticks. */
  xFormatter?: (value: string) => string;
  showLegend?: boolean;
  /** Accessible description of what the chart shows. */
  ariaLabel: string;
  className?: string;
}

function toConfig(series: readonly ChartSeries[]): ChartConfig {
  return Object.fromEntries(
    series.map((item, index) => [
      item.key,
      {
        label: item.label,
        color: item.color ?? `var(--chart-${String((index % 5) + 1)})`,
      },
    ]),
  );
}

const defaultFormat = (value: number) => value.toLocaleString();

/** Series with keys widened to string, so Recharts infers plain string data keys. */
function seriesKeys<TDatum extends Record<string, unknown>>(
  props: ChartProps<TDatum>,
): readonly ChartSeries[] {
  return props.series;
}

function Frame<TDatum extends Record<string, unknown>>({
  props,
  children,
}: {
  props: ChartProps<TDatum>;
  children: ReactNode;
}) {
  return (
    <figure
      aria-label={props.ariaLabel}
      className={cn("w-full", props.className)}
    >
      <ChartContainer
        config={toConfig(props.series)}
        className="aspect-auto w-full"
        style={{ height: props.height ?? 240 }}
      >
        {children}
      </ChartContainer>
    </figure>
  );
}

function axes<TDatum extends Record<string, unknown>>(
  props: ChartProps<TDatum>,
) {
  const format = props.valueFormatter ?? defaultFormat;
  // Widened to string so Recharts infers plain string keys.
  const xKey: string = props.xKey;
  return [
    <CartesianGrid key="grid" vertical={false} strokeDasharray="3 3" />,
    <XAxis
      key="x"
      dataKey={xKey}
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      tickFormatter={props.xFormatter}
      className="font-mono text-xs tabular-nums"
    />,
    <YAxis
      key="y"
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      width={64}
      tickFormatter={(value: number) => format(value)}
      className="font-mono text-xs tabular-nums"
    />,
    <ChartTooltip
      key="tooltip"
      cursor={false}
      content={
        <ChartTooltipContent
          formatter={(value, name) => (
            <span className="flex w-full justify-between gap-4">
              <span className="text-muted-foreground">
                {props.series.find((item) => item.key === name)?.label ??
                  String(name)}
              </span>
              <span className="font-mono font-medium tabular-nums">
                {typeof value === "number" ? format(value) : String(value)}
              </span>
            </span>
          )}
        />
      }
    />,
    props.showLegend ? (
      <ChartLegend key="legend" content={<ChartLegendContent />} />
    ) : null,
  ];
}

/** Trends over time (e.g. revenue by month). */
export function LineChart<TDatum extends Record<string, unknown>>(
  props: ChartProps<TDatum>,
) {
  return (
    <Frame props={props}>
      <RechartsLineChart
        data={[...props.data]}
        margin={{ left: 4, right: 8, top: 8 }}
      >
        {axes(props)}
        {seriesKeys(props).map((item) => (
          <Line
            key={item.key}
            dataKey={item.key}
            type="monotone"
            stroke={`var(--color-${item.key})`}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </RechartsLineChart>
    </Frame>
  );
}

/** Comparisons across categories (e.g. top customers, aging buckets). */
export function BarChart<TDatum extends Record<string, unknown>>(
  props: ChartProps<TDatum>,
) {
  return (
    <Frame props={props}>
      <RechartsBarChart
        data={[...props.data]}
        margin={{ left: 4, right: 8, top: 8 }}
      >
        {axes(props)}
        {seriesKeys(props).map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            fill={`var(--color-${item.key})`}
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        ))}
      </RechartsBarChart>
    </Frame>
  );
}

/** Volume over time (e.g. cash position). */
export function AreaChart<TDatum extends Record<string, unknown>>(
  props: ChartProps<TDatum>,
) {
  return (
    <Frame props={props}>
      <RechartsAreaChart
        data={[...props.data]}
        margin={{ left: 4, right: 8, top: 8 }}
      >
        {axes(props)}
        {seriesKeys(props).map((item) => (
          <Area
            key={item.key}
            dataKey={item.key}
            type="monotone"
            stroke={`var(--color-${item.key})`}
            fill={`var(--color-${item.key})`}
            fillOpacity={0.12}
            strokeWidth={2}
          />
        ))}
      </RechartsAreaChart>
    </Frame>
  );
}
