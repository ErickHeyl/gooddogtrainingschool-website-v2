/**
 * Resets a hosted DEMO database (e.g. the Neon database used by the Vercel demo preview)
 * to the same sample bookings as `npm run demo`.
 *
 *   PowerShell:  $env:DEMO_DATABASE_URL="postgres://..."; npm run demo:seed-hosted
 *   bash:        DEMO_DATABASE_URL="postgres://..." npm run demo:seed-hosted
 *
 * It reads DEMO_DATABASE_URL (never DATABASE_URL) so it can't hit the real database by accident,
 * and it refuses to run if the database holds any booking or message from a non-example.com address.
 */
import { migrate, openPostgres } from "../src/lib/db";
import { sample, seedSample } from "./demo-data";

const url = process.env.DEMO_DATABASE_URL;
if (!url) {
  console.error("Set DEMO_DATABASE_URL to the demo database's connection string.");
  process.exit(1);
}

const db = await openPostgres(url);
try {
  await migrate(db);
  const { rows } = await db.query<{ n: string }>(
    `SELECT (SELECT count(*) FROM bookings WHERE email NOT ILIKE '%@example.com')
          + (SELECT count(*) FROM inquiries WHERE email NOT ILIKE '%@example.com') AS n`,
  );
  if (Number(rows[0].n) > 0) {
    console.error(
      `Refusing to reset: this database has ${rows[0].n} booking(s) or message(s) from real-looking addresses.\n` +
        "If this really is the demo database, delete those rows yourself first.",
    );
    process.exit(1);
  }
  await db.exec("DELETE FROM bookings; DELETE FROM audit_log; DELETE FROM inquiries; DELETE FROM rate_events;");
  await seedSample(db);
  console.log(`Demo database reset with ${sample.length} sample bookings.`);
} finally {
  await db.close();
}
