// Single source of truth for rattlesnake avoidance clinics.
// Update this file when new dates are announced; every page reads from here.

export interface Clinic {
  /** ISO date, YYYY-MM-DD (San Diego local date) */
  date: string;
  location: "Ramona" | "Poway";
}

export const CLINIC_SEASON = 2026;

export const clinics: Clinic[] = [
  { date: "2026-03-22", location: "Ramona" },
  { date: "2026-04-19", location: "Poway" },
  { date: "2026-05-17", location: "Ramona" },
  { date: "2026-06-14", location: "Poway" },
  { date: "2026-06-28", location: "Ramona" },
  { date: "2026-07-19", location: "Ramona" },
  { date: "2026-08-16", location: "Ramona" },
  { date: "2026-09-13", location: "Ramona" },
];

export const PRICE_PER_DOG = 100;
/** Dogs per time slot. */
export const CAPACITY_PER_SLOT = 5;
export const MAX_DOGS_PER_BOOKING = 5;

export interface Slot {
  value: string; // "08:00"
  label: string; // "8:00 AM"
}

export const slots: Slot[] = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00",
].map((value) => {
  const [h, m] = value.split(":").map(Number);
  const label = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return { value, label };
});

export const FIRST_SLOT = slots[0].label;
export const LAST_SLOT = slots[slots.length - 1].label;

export const findClinic = (date: string) => clinics.find((c) => c.date === date);
export const findSlot = (value: string) => slots.find((s) => s.value === value);

/** "March 22, 2026" */
export function formatFull(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const TZ = "America/Los_Angeles";

/** Today's date in San Diego as YYYY-MM-DD. */
export function todayInSanDiego(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

/** First clinic on or after today (San Diego time), or undefined if none are left. */
export function nextClinic(now: Date = new Date(), list: Clinic[] = clinics): Clinic | undefined {
  const today = todayInSanDiego(now);
  return [...list].sort((a, b) => a.date.localeCompare(b.date)).find((c) => c.date >= today);
}

// Noon UTC keeps the calendar day stable when formatting in any time zone.
const asDate = (iso: string) => new Date(`${iso}T12:00:00Z`);

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** "March 22nd" */
export function formatLong(iso: string): string {
  const d = asDate(iso);
  const month = d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  return `${month} ${ordinal(d.getUTCDate())}`;
}

/** "Sun, Mar 22" */
export function formatShort(iso: string): string {
  return asDate(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** ISO 8601 date-time in San Diego local time, e.g. "2026-03-22T08:00:00-07:00". */
export function sanDiegoDateTime(iso: string, time: string): string {
  const noonUtc = new Date(`${iso}T12:00:00Z`);
  const tz = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" })
    .formatToParts(noonUtc)
    .find((p) => p.type === "timeZoneName")?.value; // "GMT-07:00"
  const offset = tz?.replace("GMT", "") || "-08:00";
  return `${iso}T${time}:00${offset}`;
}

/** Clinics on or after today (San Diego time). */
export const upcomingClinics = (now: Date = new Date()) => clinics.filter((c) => c.date >= todayInSanDiego(now));
