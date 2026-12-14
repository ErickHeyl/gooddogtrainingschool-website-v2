import { defineMiddleware } from "astro:middleware";
import { SECURITY_HEADERS } from "./lib/security-headers";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { request, url } = ctx;

  // Block cross-site form posts / fetches to the API (CSRF).
  // Browsers always send Origin on cross-origin POSTs; it must match this site's host.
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

  const response = await next();

  // Server-rendered responses and the dev server get the same headers vercel.json gives static files.
  // (HSTS only matters over HTTPS; browsers ignore it on http://localhost.)
  try {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      if (!response.headers.has(name)) response.headers.set(name, value);
    }
  } catch {
    /* some responses (e.g. redirects) have immutable headers */
  }
  return response;
});
