import type { Queryable } from "./db";
import { env } from "./env";

/** Number of events recorded for key within the last windowSeconds. */
export async function recentCount(db: Queryable, key: string, windowSeconds: number): Promise<number> {
  const { rows } = await db.query<{ n: number }>(
    `SELECT COUNT(*)::int AS n FROM rate_events WHERE key = $1 AND at > now() - make_interval(secs => $2)`,
    [key, windowSeconds],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function recordEvent(db: Queryable, key: string): Promise<void> {
  await db.query(`INSERT INTO rate_events (key) VALUES ($1)`, [key]);
  // Opportunistic cleanup so the table never grows without bound.
  if (Math.random() < 0.05) {
    await db.query(`DELETE FROM rate_events WHERE at < now() - interval '1 day'`);
  }
}

export async function clearEvents(db: Queryable, key: string): Promise<void> {
  await db.query(`DELETE FROM rate_events WHERE key = $1`, [key]);
}

export const LIMITS = {
  login: { max: 5, windowSeconds: 15 * 60 },
  booking: {
    // Registrations per connection per hour. Raised only by the automated test server.
    get max() {
      return Number(env("BOOKING_RATE_LIMIT")) || 10;
    },
    windowSeconds: 60 * 60,
  },
  contact: {
    // Contact-form messages per connection per hour.
    get max() {
      return Number(env("CONTACT_RATE_LIMIT")) || 5;
    },
    windowSeconds: 60 * 60,
  },
};
