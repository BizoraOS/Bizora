const MS_PER_DAY = 86_400_000;

/** Calendar date in UTC as "YYYY-MM-DD" (e.g. an invoice due date). */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Adds whole days in UTC, so daylight-saving changes never shift the result. */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

/** Whole UTC calendar days from `from` to `to`; negative if `to` is earlier (e.g. days overdue). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfUtcDay(to) - startOfUtcDay(from)) / MS_PER_DAY);
}

function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}
