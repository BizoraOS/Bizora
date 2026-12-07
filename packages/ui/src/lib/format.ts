/**
 * "GABCDEFGHIJ…WXYZ" → "GABC…WXYZ". Addresses short enough already are returned as-is.
 * The full value must still be available to assistive tech (aria-label) and copy.
 */
export function shortenAddress(address: string, start = 4, end = 4): string {
  if (address.length <= start + end + 1) return address;
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

/** 12.4 → "+12.4%", -3 → "−3%", 0 → "0%". Input is a percentage, not a ratio. */
export function formatPercentChange(percent: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }).format(percent / 100);
}
