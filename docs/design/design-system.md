# Design system

- **Package:** `@stellaros/ui` (`packages/ui`), built on shadcn/ui (`radix-nova`
  style), Tailwind CSS 4, Radix and Recharts.
- **Live reference:** `/dev/components`. Every token and component is shown in
  light and dark panels side by side (`pnpm --filter web dev`).
- **Source of truth:** tokens are in
  [`packages/ui/src/styles/globals.css`](../../packages/ui/src/styles/globals.css);
  components are in `packages/ui/src/components`. If this document and the
  code disagree, the code wins. Fix the document.
- **Related:** [UX spec](ux.md), [AGENTS.md → UI](../../AGENTS.md).

## Principles

The feel is close to Stripe Dashboard, Linear and Vercel: **dense but
readable, quiet colors, sharp typography.**

1. **Quiet by default.** Neutral surfaces and one indigo accent. Color carries
   meaning (status, action) and is never decoration.
2. **Dense, not cramped.** The default UI text is 13–14 px, tables use 40 px
   rows, and cards use 20 px padding. Whitespace separates groups; borders
   separate surfaces.
3. **Numbers are first-class.** Money, dates and addresses use the mono font
   with tabular figures so columns align and values scan quickly.
4. **Borders over shadows.** Surfaces are separated by hairline borders.
   Shadows (elevation) are only for things that float above the page.
5. **Accessible in both themes.** Every text pair meets WCAG AA, measured
   ([§ Contrast](#contrast)).

---

## Tokens

All tokens are CSS variables, mapped to Tailwind utilities through `@theme`.
Components use **semantic tokens** (`bg-card`, `text-muted-foreground`,
`border`, `bg-success-subtle`…), which re-theme automatically. Raw primitives
(`neutral-N`) are for fine detail only. Never use Tailwind's built-in palette
(`gray-100`, `blue-500`) or hex values.

### Theming mechanics

- `ThemeProvider` (next-themes) puts `dark` or `theme-light` on `<html>`:
  light, dark or system.
- Any element with class `.light` or `.dark` re-scopes the tokens for its
  subtree. That is how `/dev/components` shows both themes at once. The
  `dark:` variant follows the nearest `.dark`/`.light` ancestor.
- Overlays (dialogs, menus, tooltips, toasts) render in a portal and follow the
  page theme.

### Neutral scale

Twelve steps, defined per mode, so step 1 is always the app background and
step 12 always the strongest text. Cool gray, hue 286.

| Step         | Use                                  | Light                    | Dark                     |
| ------------ | ------------------------------------ | ------------------------ | ------------------------ |
| `neutral-1`  | App background                       | `oklch(0.993 0.001 286)` | `oklch(0.145 0.003 286)` |
| `neutral-2`  | Subtle surface (sidebar, dark cards) | `0.982 0.002`            | `0.17 0.004`             |
| `neutral-3`  | UI element background (muted, hover) | `0.962 0.003`            | `0.2 0.005`              |
| `neutral-4`  | Hover / active                       | `0.945 0.004`            | `0.225 0.006`            |
| `neutral-5`  | Selected                             | `0.925 0.005`            | `0.25 0.007`             |
| `neutral-6`  | Hairline borders                     | `0.905 0.005`            | `0.28 0.008`             |
| `neutral-7`  | Stronger separators                  | `0.87 0.006`             | `0.32 0.009`             |
| `neutral-8`  | Strong borders                       | `0.79 0.008`             | `0.4 0.01`               |
| `neutral-9`  | Solid neutrals, placeholder icons    | `0.6 0.01`               | `0.55 0.012`             |
| `neutral-10` | Hover of solid neutrals              | `0.55 0.012`             | `0.6 0.012`              |
| `neutral-11` | Secondary text                       | `0.47 0.012`             | `0.72 0.01`              |
| `neutral-12` | Primary text                         | `0.21 0.006`             | `0.96 0.002`             |

(The step 2–12 cells give `L C` only; every value is `oklch(L C 286)`.)

### Semantic colors (shadcn tokens)

| Token                        | Purpose                                                        | Light                   | Dark                   |
| ---------------------------- | -------------------------------------------------------------- | ----------------------- | ---------------------- |
| `background` / `foreground`  | Page and body text                                             | neutral-1 / neutral-12  | neutral-1 / neutral-12 |
| `card` / `card-foreground`   | Cards, tables, panels                                          | white / neutral-12      | neutral-2 / neutral-12 |
| `popover`                    | Menus, popovers, tooltips                                      | white                   | neutral-3              |
| `muted` / `muted-foreground` | Quiet fills / secondary text                                   | neutral-3 / neutral-11  | neutral-4 / neutral-11 |
| `accent`                     | **Neutral hover surface** (not the brand color: shadcn naming) | neutral-3               | neutral-4              |
| `secondary`                  | Secondary buttons                                              | neutral-3               | neutral-4              |
| `border`                     | Hairlines between surfaces                                     | neutral-6               | neutral-6              |
| `input`                      | Form field borders (≥ 3:1, WCAG 1.4.11)                        | `oklch(0.66 0.008 286)` | `oklch(0.5 0.01 286)`  |
| `ring`                       | Focus ring                                                     | primary                 | primary                |
| `destructive`                | Alias of `danger` (shadcn components)                          | danger                  | danger                 |

### Accent

One accent: **indigo** (hue 274). Use it for primary actions, links, focus, the
active selection, and `chart-1`. Never use it for status.

| Token                       | Light                      | Dark                                | Use                                     |
| --------------------------- | -------------------------- | ----------------------------------- | --------------------------------------- |
| `primary`                   | `oklch(0.51 0.17 274)`     | `oklch(0.62 0.16 274)`              | Primary buttons, links, focus           |
| `primary-foreground`        | `oklch(0.985 0 0)` (white) | `oklch(0.16 0.02 274)` (near-black) | Text on `primary`                       |
| `primary-subtle`            | `oklch(0.96 0.025 274)`    | `oklch(0.25 0.06 274)`              | Selected rows and nav items, highlights |
| `primary-subtle-foreground` | `oklch(0.43 0.16 274)`     | `oklch(0.82 0.09 274)`              | Text on `primary-subtle`                |

> Dark-mode buttons use **near-black text on indigo**. White on the lighter
> dark-mode indigo is only 3.6:1, and darkening the indigo instead would make
> links unreadable on the dark background.

### Status colors

Each status has four tokens: `X` (solid: icons, dots, chart marks),
`X-foreground` (text on solid), `X-subtle` (tinted background) and
`X-subtle-foreground` (text on the tint). Badges and alerts use the subtle
pair; solid fills are rare.

| Status    | Meaning                               | Light `X`               | Dark `X`              | Utilities                                                          |
| --------- | ------------------------------------- | ----------------------- | --------------------- | ------------------------------------------------------------------ |
| `success` | Paid, completed, positive change      | `oklch(0.52 0.14 155)`  | `oklch(0.7 0.15 155)` | `text-success`, `bg-success-subtle text-success-subtle-foreground` |
| `warning` | Overdue, needs attention, expiring    | `oklch(0.7 0.15 70)`    | `oklch(0.78 0.15 75)` | `bg-warning-subtle text-warning-subtle-foreground`                 |
| `danger`  | Failed, destructive, negative change  | `oklch(0.577 0.215 27)` | `oklch(0.68 0.19 22)` | `text-danger`, `bg-danger-subtle …`                                |
| `info`    | Pending, in progress, neutral notices | `oklch(0.55 0.15 250)`  | `oklch(0.7 0.13 250)` | `bg-info-subtle text-info-subtle-foreground`                       |

Never use color as the only signal. Pair it with text (badge labels), an icon
or position.

### Chart colors

`chart-1` primary indigo · `chart-2` sky (hue 230) · `chart-3` teal (175) ·
`chart-4` amber (75) · `chart-5` neutral-9. Assigned in that order by the chart
wrappers. Use at most 3 series per chart.

### Typography

- **Sans:** Geist Sans (`font-sans`, the default).
- **Mono:** Geist Mono (`font-mono`) for money, dates in tables, addresses,
  ids and code. Combine with `tabular-nums`.
- Both fonts are loaded with `next/font` in `apps/web/src/app/layout.tsx`.

| Utility     | Size / line height | Use                                               |
| ----------- | ------------------ | ------------------------------------------------- |
| `text-xs`   | 12 / 16            | Badges, captions, axis labels, meta               |
| `text-ui`   | **13 / 18**        | Dense default: table cells, nav, toolbars         |
| `text-sm`   | 14 / 20            | Body text, form fields, buttons                   |
| `text-base` | 16 / 24            | Long-form text, mobile inputs (prevents iOS zoom) |
| `text-lg`   | 18 / 26            | Section titles                                    |
| `text-xl`   | 20 / 28, −0.01em   | Card titles in marketing                          |
| `text-2xl`  | 24 / 32, −0.015em  | Page titles (`PageHeader`), stat values           |
| `text-3xl`  | 30 / 36, −0.02em   | Hero numbers                                      |
| `text-4xl`  | 36 / 40, −0.025em  | Marketing headlines                               |

Weights: 400 for body, 500 for labels, buttons and table headers, 600 for
titles and values. Use sentence case everywhere. Never use all caps, except
small section labels (`text-xs uppercase tracking-wider`).

### Spacing (4 px grid)

`--spacing: 0.25rem`, so every spacing utility is a multiple of 4 px: `p-1` = 4,
`p-2` = 8, `p-3` = 12, `p-4` = 16, `p-5` = 20, `p-6` = 24, `p-8` = 32.

| Context               | Value                                                               |
| --------------------- | ------------------------------------------------------------------- |
| Page padding          | 24 px (`px-6`), 32 px on wide screens (`lg:px-8`), 16 px on mobile  |
| Between page sections | 24–32 px (`space-y-6` / `space-y-8`)                                |
| Card padding          | 20 px (`--card-spacing: --spacing(5)`); `size="sm"` cards use 16 px |
| Form fields           | 16–20 px vertical gap (`FieldGroup`)                                |
| Table rows            | 40 px tall (`h-10`), header 36 px (`h-9`)                           |
| Inline gaps           | 4–8 px (`gap-1`, `gap-2`)                                           |

### Radius

`--radius: 0.5rem` (8 px).

| Utility        | Value | Use                               |
| -------------- | ----- | --------------------------------- |
| `rounded-sm`   | 4 px  | Chart bars, tiny elements         |
| `rounded-md`   | 6 px  | Badges, inputs, buttons, swatches |
| `rounded-lg`   | 8 px  | Tables, empty states, menus       |
| `rounded-xl`   | 12 px | Cards, dialogs                    |
| `rounded-full` | —     | Avatars, status dots              |

### Elevation

Three levels, defined per mode. In dark mode, shadows are paired with a
hairline highlight, because shadows barely show on dark surfaces.

| Utility              | Use                                                    |
| -------------------- | ------------------------------------------------------ |
| `shadow-elevation-1` | Raised: card hover, draggable items                    |
| `shadow-elevation-2` | Floating: dropdown menus, popovers, tooltips, combobox |
| `shadow-elevation-3` | Overlay: dialogs, sheets, command palette              |

Flat surfaces on the page (cards, tables) have **no** shadow, only a border.

### Contrast

Measured from the token values (WCAG relative luminance of the sRGB
conversion). AA requires 4.5:1 for text and 3:1 for UI boundaries.

| Pair                                                                   |                 Light |                  Dark |
| ---------------------------------------------------------------------- | --------------------: | --------------------: |
| foreground on background                                               |                  17.4 |                  17.6 |
| muted-foreground on card                                               |                   6.8 |                   7.7 |
| muted-foreground on muted                                              |                   6.1 |                   6.9 |
| primary-foreground on primary (buttons)                                |                   5.8 |                   5.2 |
| primary on background (links)                                          |                   5.9 |                   5.3 |
| success / warning / danger / info subtle-foreground on subtle (badges) | 7.9 / 6.4 / 6.4 / 6.8 | 9.4 / 9.5 / 8.0 / 9.2 |
| success / danger on card (change indicators)                           |             5.1 / 4.8 |             7.6 / 6.1 |
| input on background / card (field borders)                             |             3.1 / 3.1 |             3.3 / 3.2 |
| border on background (decorative hairlines)                            |                   1.3 |                  1.35 |

Hairline `border`s are decorative: surfaces are also distinguished by fill.
When you change a color token, re-check its pairs and update this table.

---

## Components

Import per component: `import { StatCard } from "@stellaros/ui/components/stat-card"`.
Server-safe components have no `"use client"`; interactive ones do.

### Primitives (shadcn/ui)

`Button`, `Input`, `Label`, `Textarea`, `Select`, `Checkbox`, `Field` (forms
with react-hook-form + zod), `Card`, `Table`, `Tabs`, `Badge`, `Avatar`,
`Separator`, `Skeleton`, `Dialog`, `Sheet`, `DropdownMenu`, `Tooltip`,
`Toaster`/`toast`, `Chart` (low-level), `ThemeProvider` and `ThemeToggle`.
Shown under "shadcn/ui primitives" in the gallery.

### PageHeader

The top of every app page: one `h1`, an optional description, and actions
(primary action last).

```tsx
<PageHeader
  title="Invoices"
  description="Track what's owed, paid and overdue."
  actions={<Button>New invoice</Button>}
/>
```

| Prop          | Type       |                                  |
| ------------- | ---------- | -------------------------------- |
| `title`       | ReactNode  | Rendered as the page's `h1`      |
| `description` | ReactNode? | One sentence                     |
| `actions`     | ReactNode? | Stacks below the title on mobile |

### StatCard

A metric with an optional change and trend line.

```tsx
<StatCard
  label="Revenue this month"
  value={<MoneyDisplay money={revenue} />}
  change={{ percent: 12.4, label: "vs November" }}
  sparkline={[28, 31, 29, 35, 42, 48]}
/>
```

| Prop        | Type                                                            |                                                                                                                                                                           |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`     | ReactNode                                                       | Muted, 13 px                                                                                                                                                              |
| `value`     | ReactNode                                                       | 24 px semibold; usually `MoneyDisplay` or a count                                                                                                                         |
| `change`    | `{ percent: number; label: string; positiveIsGood?: boolean }`? | Arrow + signed percent. Set `positiveIsGood: false` for metrics where up is bad (overdue): the color flips, the arrow doesn't. Screen readers hear "Up 12.4% vs November" |
| `sparkline` | `readonly number[]`?                                            | Plain SVG, decorative (`aria-hidden`); state the trend in `change`                                                                                                        |

### DataTable

TanStack Table v8 with sorting, search, client-side pagination, row selection,
and loading and empty states. Columns use `ColumnDef`, re-exported from
`data-table` so apps don't import TanStack directly.

```tsx
const columns: ColumnDef<InvoiceRow>[] = [
  { accessorKey: "number", header: ({ column }) => <DataTableColumnHeader column={column} title="Invoice" /> },
  { accessorKey: "status", header: "Status", enableSorting: false,
    cell: ({ row }) => <StatusBadge status={row.original.status} /> },
];

<DataTable
  ariaLabel="Invoices"
  columns={columns}
  data={invoices}
  getRowId={(row) => row.id}
  search={{ placeholder: "Search invoices…" }}
  onSelectionChange={setSelected}
  toolbar={<Button variant="outline" size="sm">Export</Button>}
  emptyState={<EmptyState title="No invoices yet" … />}
/>
```

| Prop                | Type                             |                                                        |
| ------------------- | -------------------------------- | ------------------------------------------------------ |
| `columns`, `data`   | `ColumnDef<T>[]`, `readonly T[]` |                                                        |
| `ariaLabel`         | string                           | The table's accessible name (required)                 |
| `loading`           | boolean?                         | Skeleton rows; `aria-busy`                             |
| `emptyState`        | ReactNode?                       | Replaces the table when `data` is empty                |
| `noResultsText`     | string?                          | When a search matches nothing                          |
| `search`            | `{ placeholder, columnId? }`?    | Searches one column, or all filterable columns         |
| `onSelectionChange` | `(rows: T[]) => void`?           | Adds a checkbox column                                 |
| `getRowId`          | `(row, index) => string`?        | Use the document id so selection survives data updates |
| `pageSize`          | number? (10)                     | Client-side pagination                                 |
| `toolbar`           | ReactNode?                       | Actions to the right of the search                     |

`DataTableColumnHeader` makes a header sortable (click toggles asc/desc). The
`<th>` exposes `aria-sort`. Right-align money columns (`align="right"`).
**Server data:** today pagination is client-side. For API cursor
pagination, pass one page and render "Load more" below; a server mode is a
planned extension.

### EmptyState

What a list or page shows when there's nothing yet: what goes here, and how
to start.

```tsx
<EmptyState
  icon={FileTextIcon}
  title="No invoices yet"
  description="Create your first invoice. Clients can pay you in USDC within minutes."
  action={<Button>New invoice</Button>}
/>
```

Props: `icon?` (lucide component), `title`, `description?`, `action?`.

### LoadingState and skeletons

| Component                                                  | Use                                                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `LoadingState`                                             | Inline "working on it" with a spinner and label (`role="status"`), e.g. "Checking for your payment…". Respects reduced motion |
| `PageSkeleton`                                             | Whole-page placeholder (header, stat cards, table). Use in route `loading.tsx`                                                |
| `PageHeaderSkeleton`, `StatCardsSkeleton`, `TableSkeleton` | Parts, for pages with a different layout                                                                                      |

Prefer skeletons for page and region loads: they keep the layout stable. Show
them after about 200 ms to avoid flicker.

### StatusBadge

`draft` (neutral) · `pending` (info) · `paid` (success) · `overdue` (warning)
· `failed` (danger). A colored dot plus a text label.

```tsx
<StatusBadge status="overdue" />
<StatusBadge status="pending" label="Partially paid" />
```

`STATUS_BADGE_STATUSES` and `STATUS_BADGE_STYLES` are exported. **Mapping
domain statuses:** invoice `sent` → `pending`, `partially_paid` → `pending`
with the label "Partially paid", `void` → `draft` with the label "Void";
transaction `confirmed` → `paid`; `failed`/`rejected` → `failed`.

### MoneyDisplay

The only way to render money. It uses `formatMoney` from `@stellaros/utils`
(exact, BigInt-based), always shows the currency, and uses the mono font
with tabular figures.

```tsx
<MoneyDisplay money={{ amount: "240000", currency: "USD" }} />           // $2,400.00
<MoneyDisplay money={{ amount: "15000000", currency: "USDC" }} />        // 1.50 USDC
<MoneyDisplay money={delta} signDisplay="always" colored />              // +450.00 USDC (green)
<MoneyDisplay money={invoice.total} locale="en-NG" />                    // US$1,234.56
```

| Prop          | Type                 |                                                                   |
| ------------- | -------------------- | ----------------------------------------------------------------- |
| `money`       | `Money`              | Integer minor units + currency                                    |
| `signDisplay` | `"auto" \| "always"` | `always` adds `+` to positive amounts                             |
| `colored`     | boolean?             | Positive green, negative red: feeds and deltas only, never totals |
| `locale`      | string?              | Pass the business locale                                          |

Zero amounts render muted.

### AddressDisplay

A shortened Stellar wallet address (`GDQP…4W37`) in the mono font. The full
value appears in a tooltip and in the accessible name, and there's a copy
button with "Copied" feedback.

```tsx
<AddressDisplay address={wallet.publicKey} />
<AddressDisplay address={payer} visibleChars={6} copyable={false} label="Payer" />
```

It needs a `TooltipProvider` (already in the app layout). Say "wallet
address" in the UI, never "public key" ([microcopy](ux.md#microcopy)).

### Charts: LineChart, BarChart, AreaChart

Wrappers over shadcn charts (Recharts) with our defaults: a quiet dashed
grid, no axis lines, token colors, mono tick labels, a tooltip and an optional
legend.

```tsx
<LineChart
  ariaLabel="Revenue by month"
  data={rows} // [{ month: "Nov", usd: 4292, usdc: 3010 }, …]
  xKey="month"
  series={[
    { key: "usd", label: "USD" },
    { key: "usdc", label: "USDC" },
  ]}
  valueFormatter={(v) => `$${v.toLocaleString()}`}
  showLegend
/>
```

| Prop                           | Type                       |                                 |
| ------------------------------ | -------------------------- | ------------------------------- |
| `ariaLabel`                    | string                     | What the chart shows (required) |
| `data`, `xKey`                 | rows, category key         |                                 |
| `series`                       | `{ key, label, color? }[]` | Colors default to `chart-1…5`   |
| `height`                       | number? (240)              |                                 |
| `valueFormatter`, `xFormatter` | functions?                 | Ticks and tooltip               |
| `showLegend`                   | boolean?                   |                                 |

- **Line** for trends over time, **Bar** for comparisons across categories,
  **Area** for volume over time.
- **Money in charts:** charts plot plain numbers. Convert `Money` to a number
  only for plotting, format it back with `valueFormatter`, and never compute
  with chart values.
- Always pair a chart with the key figure in text (e.g. a `StatCard`).

---

## Usage rules

- **Do**
  - Compose pages as `PageHeader` → `StatCard`s → `DataTable`.
  - Use semantic tokens, `MoneyDisplay` for every amount, `StatusBadge` for
    every status, and `AddressDisplay` for every address.
  - Check new UI in both panels of `/dev/components`.
- **Don't**
  - Use raw colors, the built-in Tailwind palette, or arbitrary values
    (`text-[15px]`, `mt-[7px]`).
  - Put shadows on flat cards, or use more than one accent.
  - Format money by hand.
- **Adding a shadcn component:** `pnpm dlx shadcn@latest add <name> -c apps/web`.
  Then:
  1. move any dependency it added to `apps/web` into `packages/ui` and pin it
     in the catalog;
  2. fix the strict lint;
  3. add it to the gallery.
- **Adding a token:** define it in both `:root, .light` and `.dark`, map it
  in `@theme inline`, add it to this document, and re-run the contrast check
  for any text pair.
