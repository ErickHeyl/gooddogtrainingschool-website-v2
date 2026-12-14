import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import tailwind from "@astrojs/tailwind";
import mdx from "@astrojs/mdx";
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
  adapter: vercel(),
  integrations: [
    tailwind(),
    mdx(),
    sitemap({ filter: (page) => !page.includes("/rattlesnake-admin") }),
    icon(),
  ],
  vite: {
    ssr: { external: ["@electric-sql/pglite", "pg"] },
    optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  },
});
