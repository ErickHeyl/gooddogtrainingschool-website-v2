import { defineMiddleware } from "astro:middleware";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Block cross-site form posts / fetches to the API (CSRF).
 * Browsers always send Origin on cross-origin POSTs; it must match this site's host.
 */
export const onRequest = defineMiddleware(async (ctx, next) => {
  const { request, url } = ctx;
  if (!SAFE.has(request.method) && url.pathname.startsWith("/api/")) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
    if (origin) {
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        /* invalid origin header */
      }
      if (originHost !== host) return new Response("Cross-site request blocked", { status: 403 });
    } else if (request.headers.get("sec-fetch-site") === "cross-site") {
      return new Response("Cross-site request blocked", { status: 403 });
    }
  }
  return next();
});
