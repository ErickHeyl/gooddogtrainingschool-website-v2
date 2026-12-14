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
export const FIRST_SLOT = "8:00 AM";
export const LAST_SLOT = "3:00 PM";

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
