import type { APIRoute } from "astro";
import { isAdmin } from "../../../../lib/auth";
import { getDb } from "../../../../lib/db";
import { json, readJson } from "../../../../lib/http";
import { setInquiryHandled } from "../../../../lib/inquiries";

export const prerender = false;

export const POST: APIRoute = async (ctx) => {
  if (!isAdmin(ctx.cookies)) return json({ error: "Your session has expired. Please log in again." }, 401);
  const body = (await readJson(ctx.request)) as { action?: string } | undefined;
  if (body?.action !== "handled" && body?.action !== "reopen") return json({ error: "Unknown action." }, 400);
  try {
    const inquiry = await setInquiryHandled(await getDb(), ctx.params.id ?? "", body.action === "handled", "admin");
    if (!inquiry) return json({ error: "Inquiry not found." }, 404);
    return json({ inquiry });
  } catch (err) {
    console.error("[admin/inquiries]", err);
    return json({ error: "The change wasn't saved. Please try again." }, 500);
  }
};
