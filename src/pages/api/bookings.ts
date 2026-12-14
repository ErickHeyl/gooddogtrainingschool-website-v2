import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { BookingError, createBooking } from "../../lib/bookings";
import { allowPastDates } from "../../lib/env";
import { clientIp, json, readJson } from "../../lib/http";
import { describeBooking, sendBookingEmails } from "../../lib/notify";
import { LIMITS, recentCount, recordEvent } from "../../lib/rate-limit";
import { parseBooking } from "../../lib/validation";

export const prerender = false;

/** Public: create a registration. Capacity is enforced here, not in the browser. */
export const POST: APIRoute = async (ctx) => {
  const body = await readJson(ctx.request);
  if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);

  // Honeypot: real visitors never fill the hidden "website" field.
  if ((body as Record<string, unknown>).website) return json({ ok: true }, 202);

  const parsed = parseBooking(body);
  if (!parsed.ok) {
    return json({ error: "Please fix the highlighted fields.", fields: parsed.errors }, 400);
  }

  try {
    const db = await getDb();
    const key = `booking:${clientIp(ctx)}`;
    if ((await recentCount(db, key, LIMITS.booking.windowSeconds)) >= LIMITS.booking.max) {
      return json({ error: "Too many registrations from this connection. Please try again later or call us." }, 429);
    }
    await recordEvent(db, key);

    const booking = await createBooking(db, parsed.data, { allowPast: allowPastDates() });
    const { customerEmailSent } = await sendBookingEmails(booking);
    const d = describeBooking(booking);

    return json(
      {
        booking: {
          id: booking.id,
          date: booking.date,
          time: booking.time,
          when: d.when,
          location: d.location,
          ownerName: booking.ownerName,
          dogName: booking.dogName,
          email: booking.email,
          phone: booking.phone,
          numDogs: booking.numDogs,
          paymentMethod: booking.paymentMethod,
        },
        amount: d.amount,
        customerEmailSent,
      },
      201,
    );
  } catch (err) {
    if (err instanceof BookingError) return json({ error: err.message, code: err.code, ...err.extra }, err.status);
    console.error("[bookings]", err);
    return json({ error: "Something went wrong and your registration was not saved. Please try again." }, 500);
  }
};
