import { expect, test } from "@playwright/test";
import { book, login, person } from "./helpers";

const dateFor = (project: string) => (project === "mobile" ? "2026-06-28" : "2026-06-14");

test("admin page requires the password", async ({ page }) => {
  await page.goto("/rattlesnake-admin");
  await expect(page.getByRole("heading", { name: "Admin Login" })).toBeVisible();
  await expect(page.locator("#admin-dashboard")).toHaveCount(0);

  await login(page, "wrong-password");
  await expect(page.locator("#login-error")).toHaveText("Incorrect password.");
  await expect(page.locator("#admin-dashboard")).toHaveCount(0);
});

test("logged-out visitors can't read or change bookings through the API", async ({ request, baseURL }) => {
  expect((await request.get("/api/admin/export.csv")).status()).toBe(401);
  const res = await request.post("/api/admin/bookings/anything", {
    headers: { Origin: baseURL!, "Content-Type": "application/json" },
    data: { action: "cancel" },
  });
  expect(res.status()).toBe(401);
});

test("admin can see a booking, mark it paid, cancel and restore it", async ({ page, request, baseURL }, info) => {
  const date = dateFor(info.project.name);
  const who = person("Admin flow");
  const created = await book(request, baseURL!, { ...who, date, time: "13:00", numDogs: 2 });
  expect(created.status()).toBe(201);
  const { booking } = await created.json();

  await login(page);
  await page.goto(`/rattlesnake-admin?date=${date}`);
  const row = page.locator(`#bookings-container [data-booking-id="${booking.id}"]`);
  await expect(row).toContainText(who.ownerName);
  await expect(row.locator("[data-pending]")).toBeVisible();

  await row.getByRole("button", { name: "Mark paid" }).click();
  await expect(page.locator("#admin-toast")).toHaveText("Marked as paid.");
  await expect(row.locator("[data-paid]")).toBeVisible();

  page.once("dialog", (d) => d.accept());
  await row.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("#admin-toast")).toContainText("Booking cancelled");
  await expect(row).toHaveCount(0);

  await page.locator("#cancelled-bookings summary").click();
  await page.locator(`#cancelled-bookings [data-booking-id="${booking.id}"]`).getByRole("button", { name: "Restore" }).click();
  await expect(page.locator("#admin-toast")).toHaveText("Booking restored.");
  await expect(row).toBeVisible();

  const log = page.locator("#activity-log");
  await expect(log).toContainText("Restored");
  await expect(log).toContainText("Cancelled");
  await expect(log).toContainText("Marked paid");
});

test("text from registrations is shown as text, never run as code", async ({ page, request, baseURL }, info) => {
  const date = dateFor(info.project.name);
  const payload = `<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>`;
  const res = await book(request, baseURL!, { ...person("<b>Bold</b>"), date, time: "14:00", notes: payload });
  expect(res.status()).toBe(201);
  const { booking } = await res.json();

  let dialog = false;
  page.on("dialog", (d) => {
    dialog = true;
    d.dismiss();
  });
  await login(page);
  await page.goto(`/rattlesnake-admin?date=${date}`);
  const row = page.locator(`[data-booking-id="${booking.id}"]`);
  await expect(row.locator("[data-notes]")).toHaveText(payload);
  await expect(row).toContainText("<b>Bold</b>");
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  expect(dialog).toBe(false);
});

test("CSV export works when logged in and neutralises formulas", async ({ page, request, baseURL }, info) => {
  const date = dateFor(info.project.name);
  await book(request, baseURL!, { ...person("Csv"), ownerName: "=HYPERLINK(\"http://evil\")", date, time: "14:30" });
  await login(page);
  const res = await page.request.get(`/api/admin/export.csv?date=${date}`);
  expect(res.status()).toBe(200);
  const text = await res.text();
  expect(text.split("\r\n")[0]).toContain('"Owner Name"');
  expect(text).toContain(`"'=HYPERLINK(""http://evil"")"`);
});

test("logout ends the session", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Admin Login" })).toBeVisible();
  await page.goto("/rattlesnake-admin");
  await expect(page.locator("#admin-dashboard")).toHaveCount(0);
});
