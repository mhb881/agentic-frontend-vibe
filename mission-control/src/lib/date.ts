export const REFERENCE_NOW = "2026-08-11T09:30:00-05:00";
export const WORKSPACE_TIME_ZONE = "America/Chicago";

const REF_MS = new Date(REFERENCE_NOW).getTime();

export function getDayKey(iso: string, timeZone = WORKSPACE_TIME_ZONE): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function isReferenceToday(iso: string): boolean {
  return getDayKey(iso) === getDayKey(REFERENCE_NOW);
}

export function formatClockTime(iso: string, timeZone = WORKSPACE_TIME_ZONE): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatTimeRange(
  startIso: string,
  endIso: string,
  timeZone = WORKSPACE_TIME_ZONE
): string {
  return `${formatClockTime(startIso, timeZone)} – ${formatClockTime(endIso, timeZone)}`;
}

export function formatShortDate(iso: string, timeZone = WORKSPACE_TIME_ZONE): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatReferenceHeader(
  referenceDate = REFERENCE_NOW,
  timeZone = WORKSPACE_TIME_ZONE
): string {
  const d = new Date(referenceDate);
  const datePart = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(d);
  const timePart = formatClockTime(referenceDate, timeZone);
  return `${datePart} · ${timePart} CT`;
}

export function formatDueBadge(iso?: string): {
  label: string;
  urgency: "imminent" | "today" | "tomorrow" | "later" | "none";
} {
  if (!iso) return { label: "No due time", urgency: "none" };
  const targetMs = new Date(iso).getTime();
  if (Number.isNaN(targetMs)) return { label: "No due time", urgency: "none" };

  const diffMin = Math.round((targetMs - REF_MS) / 60000);
  const todayKey = getDayKey(REFERENCE_NOW);
  const targetKey = getDayKey(iso);

  if (diffMin < 0) {
    return { label: `Past due (${formatClockTime(iso)})`, urgency: "imminent" };
  }
  if (diffMin <= 60) {
    return { label: `In ${diffMin}m · ${formatClockTime(iso)}`, urgency: "imminent" };
  }
  if (targetKey === todayKey) {
    return { label: `Today · ${formatClockTime(iso)}`, urgency: "today" };
  }

  const tomorrowKey = getDayKey(new Date(REF_MS + 24 * 60 * 60 * 1000).toISOString());
  if (targetKey === tomorrowKey) {
    return { label: `Tomorrow · ${formatClockTime(iso)}`, urgency: "tomorrow" };
  }

  return { label: `${formatShortDate(iso)} · ${formatClockTime(iso)}`, urgency: "later" };
}

export function formatLocalInputDefault(iso?: string): string {
  if (!iso) return "2026-08-11T15:00";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "2026-08-11T15:00";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: WORKSPACE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(d)
    .reduce<Record<string, string>>((acc, p) => {
      if (p.type !== "literal") acc[p.type] = p.value;
      return acc;
    }, {});
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}`;
}

export function localChicagoInputToIso(localValue: string): string | undefined {
  if (!localValue) return undefined;
  return `${localValue}:00-05:00`;
}

export function extractDisplayName(sender: string): string {
  const angleIdx = sender.indexOf("<");
  if (angleIdx > 0) return sender.slice(0, angleIdx).trim();
  return sender.trim();
}
