/**
 * Local demo: fresh database with sample bookings, then starts the dev server.
 *   npm run demo
 * Admin password is printed below. Nothing here touches production.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { hashPassword } from "../src/lib/auth";
import { createBooking, setPaymentReceived } from "../src/lib/bookings";
import { migrate, openPglite } from "../src/lib/db";
import type { BookingInput } from "../src/lib/validation";

const DIR = ".data/demo";
const PASSWORD = "gooddog-demo";
const PORT = process.env.PORT ?? "4321";

const sample: Array<Partial<BookingInput> & { paid?: boolean }> = [
  { ownerName: "Sample: Maria Lopez", dogName: "Rocco", numDogs: 2, time: "08:00", paymentMethod: "venmo", paid: true },
  { ownerName: "Sample: Dan Whitaker", dogName: "Juniper", numDogs: 3, time: "08:00", paymentMethod: "paypal" },
  { ownerName: "Sample: Priya Shah", dogName: "Biscuit", numDogs: 1, time: "09:00", paymentMethod: "venmo", paid: true },
  { ownerName: "Sample: Tom Becker", dogName: "Koda", numDogs: 1, time: "10:30", paymentMethod: "venmo", notes: "Koda is reactive to other dogs, please give us space." },
  {
    ownerName: "Security test",
    dogName: "Script",
    numDogs: 1,
    time: "11:00",
    paymentMethod: "paypal",
    notes: '<img src=x onerror="alert(\'XSS\')"> This should appear as plain text in the admin page.',
  },
  { ownerName: "Sample: Alex Kim", dogName: "Pepper", numDogs: 2, time: "08:30", paymentMethod: "venmo", date: "2026-04-19", paid: true },
];

async function seed() {
  rmSync(DIR, { recursive: true, force: true });
  const db = await openPglite(DIR);
  await migrate(db);
  for (const [i, s] of sample.entries()) {
    const { paid, ...rest } = s;
    const b = await createBooking(
      db,
      {
        ownerName: "Sample",
        dogName: "Dog",
        email: `sample${i + 1}@example.com`,
        phone: "858-555-01" + String(10 + i),
        numDogs: 1,
        notes: "",
        paymentMethod: "venmo",
        date: "2026-03-22",
        time: "08:00",
        ...rest,
      },
      { allowPast: true },
    );
    if (paid) await setPaymentReceived(db, b.id, true, "admin");
  }
  await db.close();
}

await seed();

const env = {
  ...process.env,
  PGLITE_DIR: DIR,
  ALLOW_PAST_DATES: "true",
  ADMIN_PASSWORD_HASH: hashPassword(PASSWORD),
  SESSION_SECRET: randomBytes(32).toString("base64url"),
};
delete env.DATABASE_URL;

console.log(`
  Good Dog demo is starting with ${sample.length} sample bookings.

    Rattlesnake page   http://localhost:${PORT}/rattlesnake-avoidance
    Registration       http://localhost:${PORT}/register
    Admin              http://localhost:${PORT}/rattlesnake-admin
    Admin password     ${PASSWORD}

  Past 2026 dates are bookable in this demo only. Press Ctrl+C to stop.
`);

const child = spawn("npx", ["astro", "dev", "--port", PORT], { stdio: "inherit", env, shell: true });
child.on("exit", (code) => process.exit(code ?? 0));
