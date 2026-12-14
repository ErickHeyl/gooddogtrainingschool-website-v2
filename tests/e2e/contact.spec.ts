import { expect, test, type Page } from "@playwright/test";
import { login } from "./helpers";

/** Capture analytics events instead of sending them. */
async function captureEvents(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __events: unknown[]; va: (t: string, p: unknown) => void };
    w.__events = [];
    w.va = (type, payload) => {
      if (type === "event") w.__events.push(payload);
    };
  });
  return () => page.evaluate(() => (window as unknown as { __events: { name: string; data: Record<string, unknown> }[] }).__events);
}

test("contact form sends and lands on the thank-you page", async ({ page }, info) => {
  const name = `Contact ${info.project.name} ${Date.now()}`;
  await page.goto("/contact/");
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("What's it about?").selectOption("private-lessons");
  await page.getByLabel("Message").fill("My dog barks at the mail carrier every day.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/\/thank-you\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thanks, we got your message");

  // The message is waiting in the admin page, shown as text.
  await login(page);
  const item = page.locator("#inquiries li", { hasText: name });
  await expect(item).toContainText("Private lessons");
  await item.getByRole("button", { name: "Mark handled" }).click();
  await expect(page.locator("#admin-toast")).toHaveText("Message marked as handled.");
  await expect(page.locator("#inquiries li", { hasText: name })).toContainText("Handled");
});

test("contact form shows field errors without leaving the page", async ({ page }) => {
  await page.goto("/contact/");
  await page.getByLabel("Email").fill("nope");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#contact-error")).toContainText("Please fix the highlighted fields.");
  await expect(page.locator('[data-error-for="name"]')).toContainText("required");
  await expect(page.locator('[data-error-for="email"]')).toContainText("valid email");
  await expect(page.locator('[data-error-for="topic"]')).toContainText("Choose");
  await expect(page).toHaveURL(/\/contact\/$/);
});

test("the form also works without JavaScript (plain form post)", async ({ request, baseURL }) => {
  const ok = await request.post("/api/contact", {
    headers: { Origin: baseURL! },
    form: { name: "No JS", email: "nojs@example.com", topic: "other", message: "Posting without JavaScript works." },
    maxRedirects: 0,
  });
  expect(ok.status()).toBe(303);
  expect(ok.headers()["location"]).toBe("/thank-you/");

  const bad = await request.post("/api/contact", { headers: { Origin: baseURL! }, form: { name: "" }, maxRedirects: 0 });
  expect(bad.status()).toBe(303);
  expect(bad.headers()["location"]).toContain("/contact/?error=invalid");
});

test("message text is shown as text in the admin page", async ({ page, request, baseURL }) => {
  const marker = `xss-${Date.now()}`;
  const payload = `<img src=x onerror="window.__xss=1"> ${marker}`;
  expect(
    (await request.post("/api/contact", {
      headers: { Origin: baseURL!, Accept: "application/json" },
      data: { name: "Tester", email: "t@example.com", topic: "other", message: payload },
    })).status(),
  ).toBe(201);
  await login(page);
  await expect(page.locator("#inquiries li", { hasText: marker }).locator("[data-message]")).toHaveText(payload);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});

test("security headers are sent and no page breaks the content security policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text());
  });
  for (const path of ["/", "/rattlesnake-avoidance/", "/register/", "/contact/", "/privacy/", "/rattlesnake-admin/"]) {
    const res = await page.goto(path);
    const h = res!.headers();
    expect(h["content-security-policy"], path).toContain("default-src 'self'");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    if (path === "/register/") await page.locator("button[data-date]").first().waitFor();
  }
  expect(violations).toEqual([]);
});

test("key actions are tracked", async ({ page }, info) => {
  const events = await captureEvents(page);
  await page.goto("/rattlesnake-avoidance/");
  // Cancel link navigation so the recorded events survive the clicks.
  await page.evaluate(() =>
    document.addEventListener("click", (e) => {
      if ((e.target as Element).closest("a")) e.preventDefault();
    }),
  );
  const location = info.project.name === "mobile" ? "sticky_bar" : "clinic_list";
  await page.locator(`[data-track-location="${location}"]`).click();
  await page.locator('footer a[href^="tel:"]').click();
  const recorded = await events();
  expect(recorded).toContainEqual({ name: "register_click", data: { page: "/rattlesnake-avoidance/", location } });
  expect(recorded.map((e) => e.name)).toContain("phone_click");
});
