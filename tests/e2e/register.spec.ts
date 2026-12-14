import { expect, test } from "@playwright/test";
import { book, person } from "./helpers";

// Each project uses its own clinic date so desktop and mobile runs don't share slots.
const dateFor = (project: string) => (project === "mobile" ? "2026-05-17" : "2026-04-19");
const dayFor = (project: string) => (project === "mobile" ? "17" : "19");

test("a visitor can register for a slot and the count updates", async ({ page }, info) => {
  const date = dateFor(info.project.name);
  const who = person("Visitor");

  await page.goto("/register");
  const card = page.locator(`button[data-date="${date}"]`);
  await expect(card).toContainText("15 / 15 slots available");
  await card.click();

  await page.locator('[data-slot-id="09:30"]').click();
  await page.getByLabel(/Your Name/).fill(who.ownerName);
  await page.getByLabel(/Dog's Name/).fill(who.dogName);
  await page.getByLabel(/Email Address/).fill(who.email);
  await page.getByLabel(/Phone Number/).fill(who.phone);
  await page.getByLabel(/Number of Dogs/).selectOption("2");
  await expect(page.locator("#total-amount")).toHaveText("$200.00");
  await page.getByText("Venmo", { exact: true }).click();
  await page.getByRole("button", { name: "Reserve My Time Slot" }).click();

  await expect(page.getByRole("heading", { name: "Registration Submitted!" })).toBeVisible();
  await expect(page.locator("#confirmation-details")).toContainText(who.ownerName);
  // Email isn't configured in tests, so the page must not claim an email was sent.
  await expect(page.locator("#email-note")).not.toContainText("emailed");

  // Fresh page load reads the saved booking from the server: 2 of 5 dogs in that slot.
  await page.goto("/register");
  await page.locator(`button[data-date="${date}"]`).click();
  await expect(page.locator('[data-slot-id="09:30"]')).toContainText("2/5 filled");
});

test("the form shows field errors from the server", async ({ page }, info) => {
  await page.goto("/register");
  await page.locator(`button[data-date="${dateFor(info.project.name)}"]`).click();
  await page.locator('[data-slot-id="10:00"]').click();
  await page.getByLabel(/Your Name/).fill("Pat");
  await page.getByLabel(/Dog's Name/).fill("Scout");
  await page.getByLabel(/Email Address/).fill("not-an-email");
  await page.getByLabel(/Phone Number/).fill("555");
  await page.getByRole("button", { name: "Reserve My Time Slot" }).click();

  await expect(page.locator("#form-error")).toContainText("Please fix the highlighted fields.");
  await expect(page.locator('[data-error-for="email"]')).toContainText("valid email");
  await expect(page.locator('[data-error-for="phone"]')).toContainText("area code");
  await expect(page.locator('[data-error-for="paymentMethod"]')).toContainText("Venmo or PayPal");
});

test("a full slot can't be booked, and a slot taken mid-form is handled", async ({ page, request, baseURL }, info) => {
  const date = dateFor(info.project.name);
  // Fill 11:00 completely through the API.
  expect((await book(request, baseURL!, { date, time: "11:00", numDogs: 5 })).status()).toBe(201);

  await page.goto("/register");
  await page.locator(`button[data-date="${date}"]`).click();
  const full = page.locator('[data-slot-id="11:00"]');
  await expect(full).toContainText("Full");
  await expect(full).toBeDisabled();

  // Open 11:30, then someone else takes 4 of the 5 spots before we submit 2 dogs.
  await page.locator('[data-slot-id="11:30"]').click();
  const who = person("Late");
  await page.getByLabel(/Your Name/).fill(who.ownerName);
  await page.getByLabel(/Dog's Name/).fill(who.dogName);
  await page.getByLabel(/Email Address/).fill(who.email);
  await page.getByLabel(/Phone Number/).fill(who.phone);
  await page.getByLabel(/Number of Dogs/).selectOption("2");
  await page.getByText("PayPal", { exact: true }).click();
  expect((await book(request, baseURL!, { date, time: "11:30", numDogs: 4 })).status()).toBe(201);
  await page.getByRole("button", { name: "Reserve My Time Slot" }).click();

  await expect(page.locator("#slot-error")).toContainText("Only 1 spot left");
  await expect(page.locator('[data-slot-id="11:30"]')).toContainText("4/5 filled");
});

test("the API refuses overbooking directly, not just in the browser", async ({ request, baseURL }, info) => {
  const date = dateFor(info.project.name);
  expect((await book(request, baseURL!, { date, time: "12:00", numDogs: 4 })).status()).toBe(201);
  const res = await book(request, baseURL!, { date, time: "12:00", numDogs: 2 });
  expect(res.status()).toBe(409);
  expect((await res.json()).code).toBe("slot_full");
});
