import { expect, test } from "@playwright/test";

test("cross-site requests to the API are blocked", async ({ request }) => {
  const res = await request.post("/api/bookings", {
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    data: {},
  });
  expect(res.status()).toBe(403);
});

test("availability is counts only, with no personal details", async ({ request }) => {
  const res = await request.get("/api/availability");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).not.toMatch(/@|ownerName|email|phone/);
  const data = JSON.parse(body);
  expect(data.capacity).toBe(5);
  expect(data.clinics).toHaveLength(8);
});

test("the admin page is hidden from search engines", async ({ request }) => {
  const res = await request.get("/rattlesnake-admin");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(res.headers()["cache-control"]).toContain("no-store");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /rattlesnake-admin");
});

test("rattlesnake page shows the clinic list and register buttons", async ({ page }, info) => {
  await page.goto("/rattlesnake-avoidance");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Rattlesnake Avoidance Training");
  await expect(page.locator("[data-clinic-date]")).toHaveCount(8);
  // All 2026 dates have passed, so the plate must not advertise one.
  await expect(page.locator("[data-next-date]")).toHaveText(/coming soon|·/);
  const stickyBar = page.locator("[data-bar-date]");
  if (info.project.name === "mobile") {
    await expect(stickyBar).toBeVisible();
  } else {
    await expect(stickyBar).toBeHidden();
  }
});
