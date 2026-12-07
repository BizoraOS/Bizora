"use client";

import {
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowSelectionState,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { cn } from "cn";

/** Re-exported so apps define columns without depending on TanStack directly. */
export type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  SearchIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Button } from "@stellaros/ui/components/button";
import { Checkbox } from "@stellaros/ui/components/checkbox";
import { Input } from "@stellaros/ui/components/input";
import { Skeleton } from "@stellaros/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@stellaros/ui/components/table";

export interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: readonly TData[];
  /** Shows skeleton rows instead of data. */
  loading?: boolean;
  /** Shown when there are no rows (before filtering). Usually an <EmptyState />. */
  emptyState?: ReactNode;
  /** Text shown when a search matches nothing. */
  noResultsText?: string;
  /** Adds a search box. With a column id it filters that column; otherwise all columns. */
  search?: { placeholder: string; columnId?: string };
  /** Adds a checkbox column and reports the selected rows. */
  onSelectionChange?: (rows: TData[]) => void;
  /** Stable row id (e.g. document id); keeps selection correct when data changes. */
  getRowId?: (row: TData, index: number) => string;
  /** Rows per page (client-side pagination). */
  pageSize?: number;
  /** Actions on the right of the toolbar, e.g. an export button. */
  toolbar?: ReactNode;
  /** Accessible name for the table, e.g. "Invoices". */
  ariaLabel: string;
  className?: string;
}

/**
 * Sortable, filterable, paginated table with optional row selection, on TanStack Table.
 * Pagination is client-side; for API cursor pagination, pass one page of `data` and render
 * a "Load more" control below (server-side mode is a planned extension).
 */
export function DataTable<TData>({
  columns,
  data,
  loading = false,
  emptyState,
  noResultsText = "No results.",
  search,
  onSelectionChange,
  getRowId,
  pageSize = 10,
  toolbar,
  ariaLabel,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const selectable = onSelectionChange !== undefined;
  const allColumns = useMemo(
    () => (selectable ? [selectionColumn<TData>(), ...columns] : columns),
    [columns, selectable],
  );

  // TanStack Table returns new function references each render by design.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: data as TData[],
    columns: allColumns,
    state: { sorting, columnFilters, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: selectable,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  useEffect(() => {
    onSelectionChange?.(
      table.getSelectedRowModel().rows.map((row) => row.original),
    );
    // Report only when the selection itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection]);

  const searchColumn = search?.columnId
    ? table.getColumn(search.columnId)
    : undefined;
  const searchValue = searchColumn
    ? ((searchColumn.getFilterValue() as string | undefined) ?? "")
    : globalFilter;

  const rows = table.getRowModel().rows;
  const showToolbar = search !== undefined || toolbar !== undefined;
  const isEmpty = !loading && data.length === 0;

  if (isEmpty && emptyState) {
    return <div className={className}>{emptyState}</div>;
  }

  return (
    <div data-slot="data-table" className={cn("space-y-3", className)}>
      {showToolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {search ? (
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={searchValue}
                onChange={(event) => {
                  if (searchColumn)
                    searchColumn.setFilterValue(event.target.value);
                  else setGlobalFilter(event.target.value);
                }}
                placeholder={search.placeholder}
                aria-label={search.placeholder}
                className="pl-8"
              />
            </div>
          ) : (
            <span />
          )}
          {toolbar ? (
            <div className="flex items-center gap-2">{toolbar}</div>
          ) : null}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border [&_[data-slot=table-container]]:overflow-y-hidden">
        <Table aria-label={ariaLabel} aria-busy={loading}>
          <TableHeader className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <TableHead
                      key={header.id}
                      className="h-9 text-ui"
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : header.column.getCanSort()
                              ? "none"
                              : undefined
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: Math.min(pageSize, 8) }, (_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  {allColumns.map((_column, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="h-10 text-ui">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={allColumns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  {data.length === 0 ? "Nothing here yet." : noResultsText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-ui text-muted-foreground">
        <span aria-live="polite">
          {selectable
            ? `${String(table.getSelectedRowModel().rows.length)} of ${String(table.getFilteredRowModel().rows.length)} selected`
            : `${String(table.getFilteredRowModel().rows.length)} rows`}
        </span>
        {table.getPageCount() > 1 ? (
          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => {
                table.previousPage();
              }}
              disabled={!table.getCanPreviousPage()}
              aria-label="Previous page"
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => {
                table.nextPage();
              }}
              disabled={!table.getCanNextPage()}
              aria-label="Next page"
            >
              <ChevronRightIcon />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function selectionColumn<TData>(): ColumnDef<TData> {
  return {
    id: "select",
    enableSorting: false,
    enableGlobalFilter: false,
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected()
            ? true
            : table.getIsSomePageRowsSelected()
              ? "indeterminate"
              : false
        }
        onCheckedChange={(value) => {
          table.toggleAllPageRowsSelected(value === true);
        }}
        aria-label="Select all rows on this page"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => {
          row.toggleSelected(value === true);
        }}
        aria-label="Select row"
      />
    ),
  };
}

/** Sortable column header: `header: ({ column }) => <DataTableColumnHeader column={column} title="Due" />`. */
export function DataTableColumnHeader<TData>({
  column,
  title,
  align = "left",
}: {
  column: Column<TData>;
  title: string;
  align?: "left" | "right";
}) {
  if (!column.getCanSort()) {
    return (
      <span className={cn(align === "right" && "block text-right")}>
        {title}
      </span>
    );
  }
  const sorted = column.getIsSorted();
  const Icon =
    sorted === "asc"
      ? ArrowUpIcon
      : sorted === "desc"
        ? ArrowDownIcon
        : ChevronsUpDownIcon;
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "-mx-2 h-7 px-2 text-ui font-medium",
        align === "right" && "ml-auto flex",
      )}
      onClick={() => {
        column.toggleSorting(sorted === "asc");
      }}
    >
      {title}
      <Icon className="size-3.5 text-muted-foreground" aria-hidden />
    </Button>
  );
}
