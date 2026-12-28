import type { MetricFormat } from "@/lib/types";

/** Formats minutes-from-09:00 as a 24h clock label. Negative values are history. */
export function formatClock(minutes: number, baseHour = 9): string {
  if (!Number.isFinite(minutes)) return "";
  const total = baseHour * 60 + Math.round(minutes);
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "Today 09:40" vs "Mon 16:40" style labels for message times. */
export function formatWhen(minutes: number, baseHour = 9): string {
  if (minutes < -60 * 24) return `${Math.ceil(-minutes / (60 * 24))}d ago`;
  if (minutes < 0) {
    const hours = Math.round(-minutes / 60);
    if (hours >= 1) return `${hours}h ago`;
    return `${-minutes}m ago`;
  }
  return formatClock(minutes, baseHour);
}

export function formatMetricValue(value: number, format: MetricFormat, unit?: string): string {
  const abs = Math.abs(value);
  switch (format) {
    case "currency": {
      const symbol = unit || "£";
      const whole = Math.abs(value - Math.round(value)) < 1e-9;
      const body =
        abs >= 1000
          ? value.toLocaleString("en-GB", { maximumFractionDigits: 0 })
          : value.toLocaleString("en-GB", {
              minimumFractionDigits: whole ? 0 : 2,
              maximumFractionDigits: 2,
            });
      return `${symbol}${body}`;
    }
    case "percent":
      return `${value.toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`;
    case "score":
      return `${value.toLocaleString("en-GB", { maximumFractionDigits: 1 })}${unit ? ` ${unit}` : ""}`;
    default:
      return `${value.toLocaleString("en-GB", { maximumFractionDigits: 1 })}${unit ? ` ${unit}` : ""}`;
  }
}

export function formatDelta(
  delta: number,
  format: MetricFormat,
  unit?: string,
  higherIsBetter = true,
): { text: string; good: boolean | null } {
  if (delta === 0) return { text: "no change", good: null };
  const sign = delta > 0 ? "+" : "−";
  const magnitude = Math.abs(delta);
  let body: string;
  if (format === "currency") {
    const whole = Math.abs(magnitude - Math.round(magnitude)) < 1e-9;
    body = `${unit || "£"}${magnitude.toLocaleString("en-GB", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  } else if (format === "percent") {
    body = `${magnitude.toLocaleString("en-GB", { maximumFractionDigits: 1 })} ${magnitude === 1 ? "pt" : "pts"}`;
  } else {
    body = `${magnitude.toLocaleString("en-GB", { maximumFractionDigits: magnitude >= 100 ? 0 : 1 })}${unit ? ` ${unit}` : ""}`;
  }
  return { text: `${sign}${body}`, good: higherIsBetter ? delta > 0 : delta < 0 };
}

export function initialsFor(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Deterministic non-cryptographic string hash (for seeds). */
export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
