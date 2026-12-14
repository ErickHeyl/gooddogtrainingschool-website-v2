import { defineConfig, devices } from "@playwright/test";
import { randomBytes, scryptSync } from "node:crypto";

export const E2E_PASSWORD = "e2e-admin-password";
const PORT = 4400;

const salt = randomBytes(16);
const passwordHash = `scrypt:${salt.toString("base64url")}:${scryptSync(E2E_PASSWORD, salt, 64).toString("base64url")}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // tests share one in-memory database
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Edge"], channel: "msedge" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "msedge" } },
  ],
  webServer: {
    command: `npx astro dev --port ${PORT}`,
    url: `http://localhost:${PORT}/rattlesnake-avoidance`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      PGLITE_DIR: "memory://",
      ALLOW_PAST_DATES: "true",
      BOOKING_RATE_LIMIT: "1000",
      CONTACT_RATE_LIMIT: "1000",
      E2E: "true",
      ADMIN_PASSWORD_HASH: passwordHash,
      SESSION_SECRET: randomBytes(32).toString("base64url"),
      DATABASE_URL: "",
    },
  },
});
