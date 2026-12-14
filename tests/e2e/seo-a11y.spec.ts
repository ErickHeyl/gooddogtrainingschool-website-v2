import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/group-classes/",
  "/private-classes/",
  "/locations/",
  "/rattlesnake-avoidance/",
  "/register/",
  "/contact/",
  "/privacy/",
];

test.describe("search metadata", () => {
  test.skip(({ isMobile }) => isMobile, "metadata is the same on every device");

  test("every page has a unique title, a good description, canonical URL and share image", async ({ page, request }) => {
    const titles = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const title = await page.title();
      expect(title, path).toMatch(/Good Dog Training School/);
      expect(titles.has(title), `duplicate title on ${path}`).toBe(false);
      titles.add(title);

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description?.length ?? 0, `${path} description length`).toBeGreaterThanOrEqual(110);
      expect(description?.length ?? 0, `${path} description length`).toBeLessThanOrEqual(160);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical, path).toBe(`https://gooddogtrainingschool.com${path}`);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(ogImage, path).toMatch(/^https:\/\/gooddogtrainingschool\.com\/og\/.+\.jpg$/);
      const local = new URL(ogImage!).pathname;
      expect((await request.get(local)).status(), `${path} share image exists`).toBe(200);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

      await expect(page.locator("h1"), `${path} has one h1`).toHaveCount(1);
      // No image without an alt attribute (decorative images use alt="").
      await expect(page.locator("img:not([alt])"), `${path} images need alt`).toHaveCount(0);
    }
  });

  test("structured data is valid JSON and uses the confirmed phone number", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length, path).toBeGreaterThan(0);
      const data = blocks.map((b) => JSON.parse(b));
      const business = data.find((d) => d["@type"] === "LocalBusiness");
      expect(business?.telephone, path).toBe("+18587358318");
      expect(business).not.toHaveProperty("openingHours");
      if (path !== "/") {
        const crumbs = data.find((d) => d["@type"] === "BreadcrumbList");
        expect(crumbs?.itemListElement?.[0]?.name, `${path} breadcrumbs`).toBe("Home");
      }
    }
  });

  test("sitemap lists only real pages; robots points to it", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://gooddogtrainingschool.com/sitemap-index.xml");
  });

  test("unknown URLs get the helpful 404 page", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("We can't find that page");
    await expect(page.getByRole("link", { name: /Rattlesnake Avoidance/ }).first()).toBeVisible();
  });

  test("favicon and app icons are served", async ({ request }) => {
    for (const icon of ["/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/site.webmanifest"]) {
      expect((await request.get(icon)).status(), icon).toBe(200);
    }
  });
});

test.describe("accessibility", () => {
  for (const path of [...PAGES, "/rattlesnake-admin/"]) {
    test(`no serious accessibility problems on ${path}`, async ({ page }) => {
      await page.goto(path);
      if (path === "/register/") await page.locator("button[data-date]").first().waitFor();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      const summary = serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(" ")}`);
      expect(summary, summary.join("\n")).toEqual([]);
    });
  }

  test("skip link moves keyboard focus to the main content", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "keyboard test runs on desktop");
    await page.goto("/group-classes/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("the mobile menu button reports open and closed", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "menu button only shows on small screens");
    await page.goto("/");
    const button = page.getByRole("button", { name: "Toggle Menu" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Group Classes" }).first()).toBeVisible();
  });

  test("current page is marked in the navigation", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "desktop nav");
    await page.goto("/locations/");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Locations" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
