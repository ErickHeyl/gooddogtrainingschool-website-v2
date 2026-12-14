import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { clientIp, json } from "../../lib/http";
import { createInquiry } from "../../lib/inquiries";
import { sendInquiryEmail } from "../../lib/notify";
import { LIMITS, recentCount, recordEvent } from "../../lib/rate-limit";
import { parseContact } from "../../lib/validation";

export const prerender = false;

const LIMIT = LIMITS.contact;

/**
 * Contact form. Works two ways:
 *  - fetch with Accept: application/json -> JSON (the page shows errors inline)
 *  - plain HTML form post (no JavaScript) -> redirect to /thank-you or back to /contact
 */
export const POST: APIRoute = async (ctx) => {
  const wantsJson = (ctx.request.headers.get("accept") ?? "").includes("application/json");
  const fail = (status: number, error: string, fields?: Record<string, string>) =>
    wantsJson ? json({ error, fields }, status) : ctx.redirect(`/contact/?error=${status === 429 ? "busy" : "invalid"}#contact-form`, 303);

  let body: Record<string, unknown>;
  try {
    const type = ctx.request.headers.get("content-type") ?? "";
    if (type.includes("application/json")) {
      const text = await ctx.request.text();
      if (text.length > 20_000) return fail(413, "Your message is too long.");
      body = JSON.parse(text);
    } else {
      body = Object.fromEntries((await ctx.request.formData()).entries());
    }
  } catch {
    return fail(400, "We couldn't read that form. Please try again.");
  }

  // Honeypot: people never see or fill the "website" field.
  if (body.website) return wantsJson ? json({ ok: true }, 202) : ctx.redirect("/thank-you/", 303);

  const parsed = parseContact(body);
  if (!parsed.ok) return fail(400, "Please fix the highlighted fields.", parsed.errors);

  try {
    const db = await getDb();
    const key = `contact:${clientIp(ctx)}`;
    if ((await recentCount(db, key, LIMIT.windowSeconds)) >= LIMIT.max) {
      return fail(429, "You've sent several messages already. Please call or email us directly.");
    }
    await recordEvent(db, key);
    const inquiry = await createInquiry(db, parsed.data);
    await sendInquiryEmail(inquiry);
    return wantsJson ? json({ ok: true }, 201) : ctx.redirect("/thank-you/", 303);
  } catch (err) {
    console.error("[contact]", err);
    return fail(500, "Something went wrong and your message wasn't sent. Please call or email us instead.");
  }
};
