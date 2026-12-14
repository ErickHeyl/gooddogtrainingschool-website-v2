import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { getAvailability, isDateOpen } from "../../lib/bookings";
import { allowPastDates } from "../../lib/env";
import { json } from "../../lib/http";
import { CAPACITY_PER_SLOT, clinics } from "../../data/clinics";

export const prerender = false;

/** Public: how many dogs are booked in each slot. No personal details. */
export const GET: APIRoute = async () => {
  try {
    const db = await getDb();
    const booked = await getAvailability(db);
    const allowPast = allowPastDates();
    return json({
      capacity: CAPACITY_PER_SLOT,
      clinics: clinics.map((c) => ({
        date: c.date,
        location: c.location,
        open: isDateOpen(c.date, { allowPast }),
        booked: booked[c.date] ?? {},
      })),
    });
  } catch (err) {
    console.error("[availability]", err);
    return json({ error: "Couldn't load availability. Please try again." }, 500);
  }
};
