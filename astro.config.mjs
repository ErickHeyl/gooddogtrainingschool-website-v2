import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import vercel from "@astrojs/vercel";

// Make .env values available to server code via process.env in local dev
// (Vercel injects real env vars at runtime). Existing process.env values win.
const fileEnv = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");
for (const [k, v] of Object.entries(fileEnv)) process.env[k] ??= v;

// https://astro.build/config
export default defineConfig({
  site: "https://gooddogtrainingschool.com",
  // Pages are static by default; API routes and the admin page opt in with `export const prerender = false`.
  // Web Analytics is cookieless; enable it in the Vercel dashboard too. Only in production builds:
  // there it loads from this site (/_vercel/insights); in dev it would pull a debug script from a CDN.
  adapter: vercel({ webAnalytics: { enabled: process.argv.includes("build") } }),
  // Dev-only toolbar; off for automated tests so it doesn't add elements to the page.
  devToolbar: { enabled: process.env.E2E !== "true" },
  integrations: [
    tailwind(),
    sitemap({ filter: (page) => !/\/(rattlesnake-admin|thank-you)\//.test(page) }),
    icon(),
  ],
  vite: {
    ssr: { external: ["@electric-sql/pglite", "pg"] },
    optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  },
});
