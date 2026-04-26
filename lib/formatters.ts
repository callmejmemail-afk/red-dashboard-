export function formatKRW(value: number): string {
  return "₩" + Math.round(value).toLocaleString("ko-KR");
}

export function formatKRWCompact(value: number): string {
  if (value >= 100_000_000) return `₩${(value / 100_000_000).toFixed(1)}억`;
  if (value >= 10_000) return `₩${(value / 10_000).toFixed(0)}만`;
  return formatKRW(value);
}

export function formatPercent(value: number, decimals = 1): string {
  return (value * 100).toFixed(decimals) + "%";
}

export function formatRoas(value: number): string {
  return value.toFixed(1);
}

export function formatCount(value: number): string {
  if (value >= 10_000) return `${(value / 10_000).toFixed(1)}만`;
  return value.toLocaleString("ko-KR");
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatMonth(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}월`;
}

export function formatDelta(value: number, isPercent = false): string {
  const sign = value >= 0 ? "+" : "";
  if (isPercent) return `${sign}${(value * 100).toFixed(1)}%p`;
  return `${sign}${value.toFixed(1)}%`;
}
