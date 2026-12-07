"use client";

import type { Money } from "@stellaros/types";
import { AddressDisplay } from "@stellaros/ui/components/address-display";
import { Button } from "@stellaros/ui/components/button";
import {
  AreaChart,
  BarChart,
  LineChart,
} from "@stellaros/ui/components/charts";
import {
  type ColumnDef,
  DataTable,
  DataTableColumnHeader,
} from "@stellaros/ui/components/data-table";
import { EmptyState } from "@stellaros/ui/components/empty-state";
import {
  LoadingState,
  PageSkeleton,
} from "@stellaros/ui/components/loading-state";
import { MoneyDisplay } from "@stellaros/ui/components/money-display";
import { PageHeader } from "@stellaros/ui/components/page-header";
import { StatCard } from "@stellaros/ui/components/stat-card";
import {
  STATUS_BADGE_STATUSES,
  StatusBadge,
  type StatusBadgeStatus,
} from "@stellaros/ui/components/status-badge";
import { DownloadIcon, FileTextIcon, PlusIcon } from "lucide-react";
import { type ReactNode, useState } from "react";

// Literal class names so Tailwind generates them.
const NEUTRALS = [
  "bg-neutral-1",
  "bg-neutral-2",
  "bg-neutral-3",
  "bg-neutral-4",
  "bg-neutral-5",
  "bg-neutral-6",
  "bg-neutral-7",
  "bg-neutral-8",
  "bg-neutral-9",
  "bg-neutral-10",
  "bg-neutral-11",
  "bg-neutral-12",
];

const SEMANTIC = [
  ["background", "bg-background"],
  ["card", "bg-card"],
  ["muted", "bg-muted"],
  ["accent", "bg-accent"],
  ["border", "bg-border"],
  ["primary", "bg-primary"],
  ["primary-subtle", "bg-primary-subtle"],
] as const;

const STATUS_COLORS = [
  ["success", "bg-success", "bg-success-subtle text-success-subtle-foreground"],
  ["warning", "bg-warning", "bg-warning-subtle text-warning-subtle-foreground"],
  ["danger", "bg-danger", "bg-danger-subtle text-danger-subtle-foreground"],
  ["info", "bg-info", "bg-info-subtle text-info-subtle-foreground"],
] as const;

const TYPE_SCALE = [
  ["text-xs", "12px", "text-xs"],
  ["text-ui", "13px", "text-ui"],
  ["text-sm", "14px", "text-sm"],
  ["text-base", "16px", "text-base"],
  ["text-lg", "18px", "text-lg"],
  ["text-xl", "20px", "text-xl"],
  ["text-2xl", "24px", "text-2xl"],
  ["text-3xl", "30px", "text-3xl"],
  ["text-4xl", "36px", "text-4xl"],
] as const;

const SPACING = [
  ["1", "4px", "w-1"],
  ["2", "8px", "w-2"],
  ["3", "12px", "w-3"],
  ["4", "16px", "w-4"],
  ["5", "20px", "w-5"],
  ["6", "24px", "w-6"],
  ["8", "32px", "w-8"],
  ["12", "48px", "w-12"],
  ["16", "64px", "w-16"],
] as const;

const RADII = [
  ["sm", "4px", "rounded-sm"],
  ["md", "6px", "rounded-md"],
  ["lg", "8px", "rounded-lg"],
  ["xl", "12px", "rounded-xl"],
] as const;

const ELEVATION = [
  ["1 · raised", "shadow-elevation-1"],
  ["2 · floating", "shadow-elevation-2"],
  ["3 · overlay", "shadow-elevation-3"],
] as const;

const usd = (amount: string): Money => ({ amount, currency: "USD" });
const usdc = (amount: string): Money => ({ amount, currency: "USDC" });
const ADDRESS = "GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37";

interface InvoiceRow {
  id: string;
  number: string;
  customer: string;
  status: StatusBadgeStatus;
  dueDate: string;
  total: Money;
}

const INVOICES: InvoiceRow[] = [
  {
    id: "1",
    number: "INV-1042",
    customer: "Acme Bakery",
    status: "paid",
    dueDate: "2026-11-30",
    total: usd("125000"),
  },
  {
    id: "2",
    number: "INV-1043",
    customer: "Lagos Prints",
    status: "pending",
    dueDate: "2026-12-14",
    total: usdc("4500000000"),
  },
  {
    id: "3",
    number: "INV-1044",
    customer: "Northwind Cafe",
    status: "overdue",
    dueDate: "2026-11-20",
    total: usd("98050"),
  },
  {
    id: "4",
    number: "INV-1045",
    customer: "Kano Textiles",
    status: "draft",
    dueDate: "2026-12-28",
    total: usd("310000"),
  },
  {
    id: "5",
    number: "INV-1046",
    customer: "Accra Studio",
    status: "failed",
    dueDate: "2026-12-02",
    total: usdc("1200000000"),
  },
  {
    id: "6",
    number: "INV-1047",
    customer: "Acme Bakery",
    status: "paid",
    dueDate: "2026-12-01",
    total: usd("64000"),
  },
  {
    id: "7",
    number: "INV-1048",
    customer: "Blue Nile Coffee",
    status: "pending",
    dueDate: "2026-12-20",
    total: usd("182500"),
  },
];

const COLUMNS: ColumnDef<InvoiceRow>[] = [
  {
    accessorKey: "number",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Invoice" />
    ),
    cell: ({ row }) => (
      <span className="font-medium">{row.original.number}</span>
    ),
  },
  {
    accessorKey: "customer",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Customer" />
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: false,
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "dueDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Due" />
    ),
    cell: ({ row }) => (
      <span className="font-mono tabular-nums">{row.original.dueDate}</span>
    ),
  },
  {
    id: "total",
    accessorFn: (row) => Number(row.total.amount),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Total" align="right" />
    ),
    enableGlobalFilter: false,
    cell: ({ row }) => (
      <div className="text-right">
        <MoneyDisplay money={row.original.total} />
      </div>
    ),
  },
];

// Display-only numbers for charts (dollars), derived from minor units.
const REVENUE = [
  { month: "Jul", usd: 2840, usdc: 1200 },
  { month: "Aug", usd: 3120, usdc: 1650 },
  { month: "Sep", usd: 2960, usdc: 2100 },
  { month: "Oct", usd: 3580, usdc: 2480 },
  { month: "Nov", usd: 4292, usdc: 3010 },
  { month: "Dec", usd: 4825, usdc: 3640 },
];
const TOP_CUSTOMERS = [
  { customer: "Acme", total: 6400 },
  { customer: "Lagos Prints", total: 4500 },
  { customer: "Kano Tex", total: 3100 },
  { customer: "Blue Nile", total: 1825 },
  { customer: "Northwind", total: 980 },
];
const dollars = (value: number) =>
  `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Swatch({ label, className }: { label: string; className: string }) {
  return (
    <div className="space-y-1">
      <div className={`h-10 rounded-md border ${className}`} />
      <p className="font-mono text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/** Design tokens and design-system components. Rendered once per theme panel. */
export function DesignSystemGallery() {
  const [selected, setSelected] = useState<InvoiceRow[]>([]);

  return (
    <div className="space-y-12">
      <Block title="Tokens · neutral scale">
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
          {NEUTRALS.map((className, index) => (
            <Swatch
              key={className}
              label={String(index + 1)}
              className={className}
            />
          ))}
        </div>
      </Block>

      <Block title="Tokens · semantic and status colors">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {SEMANTIC.map(([label, className]) => (
            <Swatch key={label} label={label} className={className} />
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {STATUS_COLORS.map(([name, solid, subtle]) => (
            <div key={name} className="flex items-center gap-2">
              <div className={`size-8 shrink-0 rounded-md ${solid}`} />
              <div
                className={`flex-1 rounded-md px-2 py-1.5 text-ui font-medium ${subtle}`}
              >
                {name}
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Tokens · type scale (Geist Sans / Geist Mono)">
        <div className="space-y-2">
          {TYPE_SCALE.map(([name, size, className]) => (
            <div key={name} className="flex items-baseline gap-4">
              <span className="w-24 shrink-0 font-mono text-xs text-muted-foreground">
                {name} · {size}
              </span>
              <span className={`truncate ${className}`}>
                Get paid by clients abroad
              </span>
            </div>
          ))}
          <p className="font-mono text-sm tabular-nums">
            font-mono · 2,400.00 USDC · GDQP…4W37 · 0123456789
          </p>
        </div>
      </Block>

      <Block title="Tokens · spacing (4px grid), radius, elevation">
        <div className="space-y-1.5">
          {SPACING.map(([step, px, width]) => (
            <div key={step} className="flex items-center gap-3">
              <span className="w-20 font-mono text-xs text-muted-foreground">
                {step} · {px}
              </span>
              <div className={`h-2 rounded-sm bg-primary ${width}`} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
          {RADII.map(([name, px, className]) => (
            <div key={name} className="space-y-1 text-center">
              <div className={`size-14 border bg-muted ${className}`} />
              <p className="font-mono text-xs text-muted-foreground">
                {name} · {px}
              </p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 pt-2 sm:grid-cols-3">
          {ELEVATION.map(([name, className]) => (
            <div
              key={name}
              className={`rounded-lg border bg-card p-4 text-ui text-muted-foreground ${className}`}
            >
              Elevation {name}
            </div>
          ))}
        </div>
      </Block>

      <Block title="PageHeader">
        <div className="rounded-lg border p-5">
          <PageHeader
            className="pb-0"
            title="Invoices"
            description="Track what's owed, paid and overdue."
            actions={
              <>
                <Button variant="outline" size="sm">
                  <DownloadIcon data-icon="inline-start" />
                  Export
                </Button>
                <Button size="sm">
                  <PlusIcon data-icon="inline-start" />
                  New invoice
                </Button>
              </>
            }
          />
        </div>
      </Block>

      <Block title="StatCard">
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label="Revenue this month"
            value={<MoneyDisplay money={usd("4825031")} />}
            change={{ percent: 12.4, label: "vs November" }}
            sparkline={[28, 31, 29, 35, 42, 48]}
          />
          <StatCard
            label="Overdue"
            value={<MoneyDisplay money={usd("98050")} />}
            change={{ percent: 8, label: "vs November", positiveIsGood: false }}
          />
          <StatCard
            label="USDC balance"
            value={<MoneyDisplay money={usdc("18250000000")} />}
            change={{ percent: -3.2, label: "vs last week" }}
            sparkline={[19, 18.7, 18.9, 18.4, 18.25]}
          />
          <StatCard
            label="Invoices sent"
            value="24"
            change={{ percent: 0, label: "vs November" }}
          />
        </div>
      </Block>

      <Block title="StatusBadge · MoneyDisplay · AddressDisplay">
        <div className="flex flex-wrap gap-2">
          {STATUS_BADGE_STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
          <StatusBadge status="pending" label="Partially paid" />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <MoneyDisplay money={usd("240000")} />
          <MoneyDisplay money={usdc("15000000")} />
          <MoneyDisplay money={usd("0")} />
          <MoneyDisplay money={usd("-5000")} colored />
          <MoneyDisplay
            money={usdc("4500000000")}
            signDisplay="always"
            colored
          />
          <MoneyDisplay money={usd("123456")} locale="en-NG" />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <AddressDisplay address={ADDRESS} />
          <AddressDisplay address={ADDRESS} visibleChars={6} copyable={false} />
        </div>
      </Block>

      <Block title="DataTable · search, sorting, selection, pagination">
        <DataTable
          ariaLabel="Invoices"
          columns={COLUMNS}
          data={INVOICES}
          getRowId={(row) => row.id}
          search={{ placeholder: "Search invoices…" }}
          onSelectionChange={setSelected}
          pageSize={5}
          toolbar={
            <Button
              variant="outline"
              size="sm"
              disabled={selected.length === 0}
            >
              Send reminders ({selected.length})
            </Button>
          }
        />
      </Block>

      <Block title="DataTable · loading and empty">
        <DataTable
          ariaLabel="Invoices loading"
          columns={COLUMNS}
          data={[]}
          loading
        />
        <DataTable
          ariaLabel="No invoices"
          columns={COLUMNS}
          data={[]}
          emptyState={
            <EmptyState
              icon={FileTextIcon}
              title="No invoices yet"
              description="Create your first invoice. Clients can pay you in USDC within minutes."
              action={
                <Button size="sm">
                  <PlusIcon data-icon="inline-start" />
                  New invoice
                </Button>
              }
            />
          }
        />
      </Block>

      <Block title="EmptyState · LoadingState · PageSkeleton">
        <EmptyState
          title="All payments are matched"
          description="Payments without a reference appear here for you to assign."
        />
        <LoadingState label="Checking for your payment…" />
        <div className="rounded-lg border p-5">
          <PageSkeleton />
        </div>
      </Block>

      <Block title="Charts · line, bar, area">
        <div className="grid gap-6 lg:grid-cols-2">
          <LineChart
            ariaLabel="Revenue by month in USD and USDC"
            data={REVENUE}
            xKey="month"
            series={[
              { key: "usd", label: "USD" },
              { key: "usdc", label: "USDC" },
            ]}
            valueFormatter={dollars}
            showLegend
          />
          <BarChart
            ariaLabel="Top customers by revenue"
            data={TOP_CUSTOMERS}
            xKey="customer"
            series={[{ key: "total", label: "Revenue" }]}
            valueFormatter={dollars}
          />
        </div>
        <AreaChart
          ariaLabel="USDC received by month"
          data={REVENUE}
          xKey="month"
          series={[
            { key: "usdc", label: "USDC received", color: "var(--chart-2)" },
          ]}
          valueFormatter={dollars}
          height={200}
        />
      </Block>
    </div>
  );
}
