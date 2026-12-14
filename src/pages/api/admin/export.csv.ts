import type { APIRoute } from "astro";
import { getDb } from "../../../lib/db";
import { isAdmin } from "../../../lib/auth";
import { listBookings } from "../../../lib/bookings";
import { toCsv } from "../../../lib/csv";
import { PRICE_PER_DOG, findClinic, findSlot, formatFull } from "../../../data/clinics";

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  if (!isAdmin(ctx.cookies)) return new Response("Unauthorized", { status: 401 });

  const date = ctx.url.searchParams.get("date") || undefined;
  const includeCancelled = ctx.url.searchParams.get("cancelled") === "1";
  const db = await getDb();
  const rows = (await listBookings(db, { date })).filter((b) => includeCancelled || b.status === "active");

  const csv = toCsv([
    ["Date", "Location", "Time", "Owner Name", "Dog Name", "Email", "Phone", "Dogs", "Amount", "Payment Method", "Payment Status", "Status", "Notes", "Registered At"],
    ...rows.map((b) => [
      formatFull(b.date),
      findClinic(b.date)?.location ?? "",
      findSlot(b.time)?.label ?? b.time,
      b.ownerName,
      b.dogName,
      b.email,
      b.phone,
      b.numDogs,
      b.numDogs * PRICE_PER_DOG,
      b.paymentMethod,
      b.paymentReceived ? "Paid" : "Pending",
      b.status,
      b.notes,
      b.createdAt,
    ]),
  ]);

  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rattlesnake-bookings-${date ?? "all"}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
};
