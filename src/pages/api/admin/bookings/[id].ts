import type { APIRoute } from "astro";
import { getDb } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";
import { BookingError, cancelBooking, restoreBooking, setPaymentReceived } from "../../../../lib/bookings";
import { json, readJson } from "../../../../lib/http";

export const prerender = false;

const ACTIONS = ["mark-paid", "mark-unpaid", "cancel", "restore"] as const;
type Action = (typeof ACTIONS)[number];

export const POST: APIRoute = async (ctx) => {
  if (!isAdmin(ctx.cookies)) return json({ error: "Your session has expired. Please log in again." }, 401);

  const id = ctx.params.id ?? "";
  const body = (await readJson(ctx.request)) as { action?: string } | undefined;
  const action = body?.action as Action;
  if (!ACTIONS.includes(action)) return json({ error: "Unknown action." }, 400);

  try {
    const db = await getDb();
    const booking =
      action === "mark-paid"
        ? await setPaymentReceived(db, id, true, "admin")
        : action === "mark-unpaid"
          ? await setPaymentReceived(db, id, false, "admin")
          : action === "cancel"
            ? await cancelBooking(db, id, "admin")
            : await restoreBooking(db, id, "admin");
    return json({ booking });
  } catch (err) {
    if (err instanceof BookingError) return json({ error: err.message, code: err.code }, err.status);
    console.error("[admin/bookings]", err);
    return json({ error: "The change wasn't saved. Please try again." }, 500);
  }
};
