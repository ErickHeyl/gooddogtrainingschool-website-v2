import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { migrate, openPglite, type Db } from "../../src/lib/db";
import {
  BookingError,
  cancelBooking,
  createBooking,
  getAvailability,
  listAudit,
  listBookings,
  restoreBooking,
  setPaymentReceived,
} from "../../src/lib/bookings";
import { recentCount, recordEvent } from "../../src/lib/rate-limit";
import type { BookingInput } from "../../src/lib/validation";

const BEFORE_SEASON = new Date("2026-01-15T18:00:00Z");
const opts = { now: BEFORE_SEASON };

const input = (over: Partial<BookingInput> = {}): BookingInput => ({
  ownerName: "Pat Rivera",
  dogName: "Scout",
  email: "pat@example.com",
  phone: "858-555-0134",
  numDogs: 1,
  notes: "",
  paymentMethod: "venmo",
  date: "2026-03-22",
  time: "08:00",
  ...over,
});

async function expectBookingError(p: Promise<unknown>, code: string) {
  const err = await p.then(
    () => undefined,
    (e) => e,
  );
  expect(err).toBeInstanceOf(BookingError);
  expect((err as BookingError).code).toBe(code);
}

let db: Db;
beforeEach(async () => {
  db = await openPglite();
  await migrate(db);
});
afterEach(async () => {
  await db.close();
});

describe("creating bookings", () => {
  it("saves a booking and logs it", async () => {
    const b = await createBooking(db, input({ numDogs: 2 }), opts);
    expect(b.status).toBe("active");
    expect(b.paymentReceived).toBe(false);
    expect(await listBookings(db)).toHaveLength(1);
    const log = await listAudit(db);
    expect(log[0]).toMatchObject({ actor: "public", action: "booking.created", bookingId: b.id });
  });

  it("counts capacity in dogs, not registrations", async () => {
    await createBooking(db, input({ numDogs: 3 }), opts);
    await expectBookingError(createBooking(db, input({ numDogs: 3 }), opts), "slot_full");
    await createBooking(db, input({ numDogs: 2 }), opts); // exactly fills 5
    await expectBookingError(createBooking(db, input({ numDogs: 1 }), opts), "slot_full");
    expect((await getAvailability(db))["2026-03-22"]["08:00"]).toBe(5);
  });

  it("never overbooks under concurrent requests", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 4 }, (_, i) => createBooking(db, input({ numDogs: 2, ownerName: `Owner ${i}` }), opts)),
    );
    const ok = results.filter((r) => r.status === "fulfilled");
    expect(ok).toHaveLength(2);
    expect((await getAvailability(db))["2026-03-22"]["08:00"]).toBe(4);
  });

  it("keeps slots and dates independent", async () => {
    await createBooking(db, input({ numDogs: 5 }), opts);
    await createBooking(db, input({ numDogs: 5, time: "08:30" }), opts);
    await createBooking(db, input({ numDogs: 5, date: "2026-04-19" }), opts);
    const a = await getAvailability(db);
    expect(a["2026-03-22"]).toEqual({ "08:00": 5, "08:30": 5 });
    expect(a["2026-04-19"]).toEqual({ "08:00": 5 });
  });

  it("rejects dates and times that aren't on the schedule", async () => {
    await expectBookingError(createBooking(db, input({ date: "2026-03-23" }), opts), "invalid");
    await expectBookingError(createBooking(db, input({ time: "08:15" }), opts), "invalid");
  });

  it("closes registration after the clinic date unless past dates are allowed", async () => {
    const after = { now: new Date("2026-03-23T18:00:00Z") };
    await expectBookingError(createBooking(db, input(), after), "closed");
    await createBooking(db, input(), { ...after, allowPast: true });
    // still open on clinic day itself
    await createBooking(db, input({ date: "2026-04-19" }), { now: new Date("2026-04-19T16:00:00Z") });
  });

  it("stores HTML-looking text verbatim (escaping is the renderer's job)", async () => {
    const b = await createBooking(db, input({ notes: "<script>alert(1)</script>" }), opts);
    expect(b.notes).toBe("<script>alert(1)</script>");
  });
});

describe("admin changes", () => {
  it("marks payment and records who did it", async () => {
    const b = await createBooking(db, input(), opts);
    expect((await setPaymentReceived(db, b.id, true, "admin")).paymentReceived).toBe(true);
    expect((await setPaymentReceived(db, b.id, false, "admin")).paymentReceived).toBe(false);
    const actions = (await listAudit(db)).map((e) => e.action);
    expect(actions.slice(0, 2)).toEqual(["booking.marked_unpaid", "booking.marked_paid"]);
  });

  it("cancel frees the spots and keeps the record; restore brings it back", async () => {
    const b = await createBooking(db, input({ numDogs: 5 }), opts);
    await cancelBooking(db, b.id, "admin");
    expect((await getAvailability(db))["2026-03-22"]["08:00"]).toBeUndefined();
    expect((await listBookings(db))[0].status).toBe("cancelled");
    await restoreBooking(db, b.id, "admin");
    expect((await getAvailability(db))["2026-03-22"]["08:00"]).toBe(5);
  });

  it("won't restore a booking into a slot that has since filled", async () => {
    const b = await createBooking(db, input({ numDogs: 3 }), opts);
    await cancelBooking(db, b.id, "admin");
    await createBooking(db, input({ numDogs: 4 }), opts);
    await expectBookingError(restoreBooking(db, b.id, "admin"), "slot_full");
  });

  it("returns not_found for unknown or already-cancelled bookings", async () => {
    await expectBookingError(setPaymentReceived(db, "nope", true, "admin"), "not_found");
    const b = await createBooking(db, input(), opts);
    await cancelBooking(db, b.id, "admin");
    await expectBookingError(cancelBooking(db, b.id, "admin"), "not_found");
  });
});

describe("contact inquiries", () => {
  it("saves, lists newest first, and records handled changes in the activity log", async () => {
    const { createInquiry, listInquiries, setInquiryHandled } = await import("../../src/lib/inquiries");
    const a = await createInquiry(db, { name: "A", email: "a@example.com", phone: "", topic: "other", message: "First message here" });
    await new Promise((r) => setTimeout(r, 5));
    const b = await createInquiry(db, { name: "B", email: "b@example.com", phone: "", topic: "rattlesnake", message: "Second message here" });
    expect((await listInquiries(db)).map((q) => q.id)).toEqual([b.id, a.id]);
    expect((await setInquiryHandled(db, a.id, true, "admin"))?.handled).toBe(true);
    expect(await setInquiryHandled(db, "missing", true, "admin")).toBeUndefined();
    expect((await listAudit(db))[0].action).toBe("inquiry.handled");
  });
});

describe("rate limiting", () => {
  it("counts events per key within the window", async () => {
    await recordEvent(db, "login:1.2.3.4");
    await recordEvent(db, "login:1.2.3.4");
    await recordEvent(db, "login:5.6.7.8");
    expect(await recentCount(db, "login:1.2.3.4", 900)).toBe(2);
    expect(await recentCount(db, "login:9.9.9.9", 900)).toBe(0);
  });
});
