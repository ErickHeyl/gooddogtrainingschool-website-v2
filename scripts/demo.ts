/**
 * Local demo: fresh database with sample bookings, then starts the dev server.
 *   npm run demo
 * Admin password is printed below. Nothing here touches production.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { hashPassword } from "../src/lib/auth";
import { migrate, openPglite } from "../src/lib/db";
import { sample, seedSample } from "./demo-data";

const DIR = ".data/demo";
const PASSWORD = "gooddog-demo";
const PORT = process.env.PORT ?? "4321";

async function seed() {
  rmSync(DIR, { recursive: true, force: true });
  const db = await openPglite(DIR);
  await migrate(db);
  await seedSample(db);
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
