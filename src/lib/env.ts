/**
 * Read a server-side environment variable at runtime.
 * On Vercel these come from process.env; locally astro.config.mjs copies .env into process.env.
 */
export function env(name: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env[name] : undefined;
  const value = fromProcess ?? (import.meta.env as Record<string, string | undefined>)?.[name];
  return value === "" ? undefined : value;
}

/** True only on the live Vercel production deployment. */
export const isProductionDeploy = () => env("VERCEL_ENV") === "production";

/**
 * Lets local demos and tests book 2026 dates that have already passed.
 * Ignored on the production deployment no matter what it is set to.
 */
export const allowPastDates = () => env("ALLOW_PAST_DATES") === "true" && !isProductionDeploy();
