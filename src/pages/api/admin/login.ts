import type { APIRoute } from "astro";
import { getDb } from "../../../lib/db";
import { recordAudit } from "../../../lib/bookings";
import { SESSION_COOKIE, adminConfig, createSession, sessionCookieOptions, verifyPassword } from "../../../lib/auth";
import { clientIp } from "../../../lib/http";
import { LIMITS, clearEvents, recentCount, recordEvent } from "../../../lib/rate-limit";

export const prerender = false;

const back = (ctx: Parameters<APIRoute>[0], error?: string) =>
  ctx.redirect(error ? `/rattlesnake-admin?error=${error}` : "/rattlesnake-admin", 303);

export const POST: APIRoute = async (ctx) => {
  const cfg = adminConfig();
  if (!cfg) return back(ctx, "config");

  const form = await ctx.request.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");

  const db = await getDb();
  const ip = clientIp(ctx);
  const key = `login:${ip}`;
  if ((await recentCount(db, key, LIMITS.login.windowSeconds)) >= LIMITS.login.max) {
    return back(ctx, "locked");
  }

  if (!password || !verifyPassword(password, cfg.passwordHash)) {
    await recordEvent(db, key);
    await recordAudit(db, "anonymous", "admin.login_failed", { ip });
    return back(ctx, "invalid");
  }

  await clearEvents(db, key);
  await recordAudit(db, "admin", "admin.login", { ip });
  ctx.cookies.set(SESSION_COOKIE, createSession(cfg), sessionCookieOptions(ctx.url));
  return back(ctx);
};
