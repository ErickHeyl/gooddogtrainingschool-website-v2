import type { Db, Queryable } from "./db";
import type { BookingInput } from "./validation";
import { CAPACITY_PER_SLOT, clinics, findClinic, findSlot, todayInSanDiego } from "../data/clinics";

export interface Booking {
  id: string;
  date: string;
  time: string;
  ownerName: string;
  dogName: string;
  email: string;
  phone: string;
  numDogs: number;
  notes: string;
  paymentMethod: "venmo" | "paypal";
  paymentReceived: boolean;
  status: "active" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface AuditEntry {
  id: number;
  at: string;
  actor: string;
  action: string;
  bookingId: string | null;
  details: Record<string, unknown>;
  ownerName: string | null;
  dogName: string | null;
}

export type BookingErrorCode = "slot_full" | "closed" | "invalid" | "not_found";

export class BookingError extends Error {
  constructor(
    public code: BookingErrorCode,
    message: string,
    public status = 400,
    public extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

interface BookingRow {
  id: string;
  clinic_date: string;
  slot_time: string;
  owner_name: string;
  dog_name: string;
  email: string;
  phone: string;
  num_dogs: number;
  notes: string;
  payment_method: "venmo" | "paypal";
  payment_received: boolean;
  status: "active" | "cancelled";
  created_at: Date | string;
  updated_at: Date | string;
}

const iso = (d: Date | string) => (d instanceof Date ? d.toISOString() : new Date(d).toISOString());

const toBooking = (r: BookingRow): Booking => ({
  id: r.id,
  date: r.clinic_date,
  time: r.slot_time,
  ownerName: r.owner_name,
  dogName: r.dog_name,
  email: r.email,
  phone: r.phone,
  numDogs: Number(r.num_dogs),
  notes: r.notes,
  paymentMethod: r.payment_method,
  paymentReceived: r.payment_received,
  status: r.status,
  createdAt: iso(r.created_at),
  updatedAt: iso(r.updated_at),
});

async function audit(
  q: Queryable,
  actor: string,
  action: string,
  bookingId: string | null,
  details: Record<string, unknown> = {},
) {
  await q.query(`INSERT INTO audit_log (actor, action, booking_id, details) VALUES ($1, $2, $3, $4::jsonb)`, [
    actor,
    action,
    bookingId,
    JSON.stringify(details),
  ]);
}

/** Serialises all writes to one date+slot so two people can't take the last spots at once. */
async function lockSlot(tx: Queryable, date: string, time: string) {
  await tx.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`slot:${date}|${time}`]);
}

async function dogsBooked(tx: Queryable, date: string, time: string, excludeId?: string): Promise<number> {
  const { rows } = await tx.query<{ dogs: number }>(
    `SELECT COALESCE(SUM(num_dogs), 0)::int AS dogs
       FROM bookings
      WHERE clinic_date = $1 AND slot_time = $2 AND status = 'active' AND id <> $3`,
    [date, time, excludeId ?? ""],
  );
  return Number(rows[0]?.dogs ?? 0);
}

export function isDateOpen(date: string, opts: { now?: Date; allowPast?: boolean } = {}): boolean {
  if (!findClinic(date)) return false;
  return opts.allowPast === true || date >= todayInSanDiego(opts.now);
}

export async function createBooking(
  db: Db,
  input: BookingInput,
  opts: { now?: Date; allowPast?: boolean } = {},
): Promise<Booking> {
  if (!findClinic(input.date)) throw new BookingError("invalid", "That clinic date isn't on the schedule.");
  if (!findSlot(input.time)) throw new BookingError("invalid", "That time slot doesn't exist.");
  if (!isDateOpen(input.date, opts)) {
    throw new BookingError("closed", "Registration for this date is closed.", 409);
  }

  return db.transaction(async (tx) => {
    await lockSlot(tx, input.date, input.time);
    const left = CAPACITY_PER_SLOT - (await dogsBooked(tx, input.date, input.time));
    if (input.numDogs > left) {
      throw new BookingError(
        "slot_full",
        left > 0
          ? `Only ${left} spot${left === 1 ? "" : "s"} left at that time. Choose fewer dogs or another time.`
          : "That time slot just filled up. Please choose another time.",
        409,
        { spotsLeft: Math.max(left, 0) },
      );
    }
    const id = crypto.randomUUID();
    const { rows } = await tx.query<BookingRow>(
      `INSERT INTO bookings
         (id, clinic_date, slot_time, owner_name, dog_name, email, phone, num_dogs, notes, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        id,
        input.date,
        input.time,
        input.ownerName,
        input.dogName,
        input.email,
        input.phone,
        input.numDogs,
        input.notes,
        input.paymentMethod,
      ],
    );
    await audit(tx, "public", "booking.created", id, { date: input.date, time: input.time, numDogs: input.numDogs });
    return toBooking(rows[0]);
  });
}

/** Dogs booked per clinic date and slot. Contains counts only, never personal details. */
export async function getAvailability(db: Queryable): Promise<Record<string, Record<string, number>>> {
  const { rows } = await db.query<{ clinic_date: string; slot_time: string; dogs: number }>(
    `SELECT clinic_date, slot_time, SUM(num_dogs)::int AS dogs
       FROM bookings WHERE status = 'active'
      GROUP BY clinic_date, slot_time`,
  );
  const out: Record<string, Record<string, number>> = {};
  for (const c of clinics) out[c.date] = {};
  for (const r of rows) {
    if (out[r.clinic_date]) out[r.clinic_date][r.slot_time] = Number(r.dogs);
  }
  return out;
}

export async function listBookings(db: Queryable, opts: { date?: string } = {}): Promise<Booking[]> {
  const { rows } = opts.date
    ? await db.query<BookingRow>(
        `SELECT * FROM bookings WHERE clinic_date = $1 ORDER BY clinic_date, slot_time, created_at`,
        [opts.date],
      )
    : await db.query<BookingRow>(`SELECT * FROM bookings ORDER BY clinic_date, slot_time, created_at`);
  return rows.map(toBooking);
}

export async function getBooking(db: Queryable, id: string): Promise<Booking | undefined> {
  const { rows } = await db.query<BookingRow>(`SELECT * FROM bookings WHERE id = $1`, [id]);
  return rows[0] ? toBooking(rows[0]) : undefined;
}

export async function setPaymentReceived(db: Db, id: string, paid: boolean, actor: string): Promise<Booking> {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query<BookingRow>(
      `UPDATE bookings SET payment_received = $2, updated_at = now() WHERE id = $1 RETURNING *`,
      [id, paid],
    );
    if (!rows[0]) throw new BookingError("not_found", "Booking not found.", 404);
    await audit(tx, actor, paid ? "booking.marked_paid" : "booking.marked_unpaid", id);
    return toBooking(rows[0]);
  });
}

/** Soft delete: the booking stays in the database and can be restored. */
export async function cancelBooking(db: Db, id: string, actor: string): Promise<Booking> {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query<BookingRow>(
      `UPDATE bookings SET status = 'cancelled', updated_at = now()
        WHERE id = $1 AND status = 'active' RETURNING *`,
      [id],
    );
    if (!rows[0]) throw new BookingError("not_found", "Booking not found or already cancelled.", 404);
    await audit(tx, actor, "booking.cancelled", id);
    return toBooking(rows[0]);
  });
}

/** Undo a cancel. Re-checks capacity, since the spot may have been taken since. */
export async function restoreBooking(db: Db, id: string, actor: string): Promise<Booking> {
  return db.transaction(async (tx) => {
    const existing = await getBooking(tx, id);
    if (!existing || existing.status !== "cancelled") {
      throw new BookingError("not_found", "Booking not found or not cancelled.", 404);
    }
    await lockSlot(tx, existing.date, existing.time);
    const left = CAPACITY_PER_SLOT - (await dogsBooked(tx, existing.date, existing.time, id));
    if (existing.numDogs > left) {
      throw new BookingError("slot_full", `Can't restore: only ${Math.max(left, 0)} spot(s) left in that slot.`, 409);
    }
    const { rows } = await tx.query<BookingRow>(
      `UPDATE bookings SET status = 'active', updated_at = now() WHERE id = $1 RETURNING *`,
      [id],
    );
    await audit(tx, actor, "booking.restored", id);
    return toBooking(rows[0]);
  });
}

export async function recordAudit(db: Queryable, actor: string, action: string, details: Record<string, unknown> = {}) {
  await audit(db, actor, action, null, details);
}

export async function listAudit(db: Queryable, limit = 50): Promise<AuditEntry[]> {
  const { rows } = await db.query<{
    id: number;
    at: Date | string;
    actor: string;
    action: string;
    booking_id: string | null;
    details: Record<string, unknown> | string;
    owner_name: string | null;
    dog_name: string | null;
  }>(
    `SELECT a.id, a.at, a.actor, a.action, a.booking_id, a.details, b.owner_name, b.dog_name
       FROM audit_log a LEFT JOIN bookings b ON b.id = a.booking_id
      ORDER BY a.at DESC, a.id DESC
      LIMIT $1`,
    [limit],
  );
  return rows.map((r) => ({
    id: Number(r.id),
    at: iso(r.at),
    actor: r.actor,
    action: r.action,
    bookingId: r.booking_id,
    details: typeof r.details === "string" ? JSON.parse(r.details) : r.details,
    ownerName: r.owner_name,
    dogName: r.dog_name,
  }));
}
