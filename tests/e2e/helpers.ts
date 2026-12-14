import type { APIRequestContext, Page } from "@playwright/test";
import { expect } from "@playwright/test";

export const PASSWORD = "e2e-admin-password";

let counter = 0;
/** Unique-ish data so tests running on both projects don't collide. */
export function person(prefix: string) {
  counter += 1;
  const n = `${Date.now() % 100000}${counter}`;
  return {
    ownerName: `${prefix} ${n}`,
    dogName: `Dog${n}`,
    email: `e2e${n}@example.com`,
    phone: "858-555-0199",
  };
}

export async function book(
  request: APIRequestContext,
  baseURL: string,
  over: Record<string, unknown> = {},
) {
  return request.post("/api/bookings", {
    headers: { Origin: baseURL, "Content-Type": "application/json" },
    data: {
      ...person("API"),
      numDogs: 1,
      notes: "",
      paymentMethod: "venmo",
      date: "2026-03-22",
      time: "08:00",
      ...over,
    },
  });
}

export async function login(page: Page, password = PASSWORD) {
  await page.goto("/rattlesnake-admin");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  if (password === PASSWORD) await expect(page.locator("#admin-dashboard")).toBeVisible();
}
