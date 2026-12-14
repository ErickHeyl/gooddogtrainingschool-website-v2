import { describe, expect, it } from "vitest";
import { parseBooking } from "../../src/lib/validation";

const valid = {
  ownerName: "Pat Rivera",
  dogName: "Scout",
  email: "Pat@Example.com ",
  phone: "(858) 555-0134",
  numDogs: "2",
  notes: "",
  paymentMethod: "venmo",
  date: "2026-03-22",
  time: "08:00",
};

describe("parseBooking", () => {
  it("accepts a valid booking and normalises fields", () => {
    const r = parseBooking(valid);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.email).toBe("pat@example.com");
      expect(r.data.numDogs).toBe(2);
    }
  });

  it("rejects missing required fields with readable messages", () => {
    const r = parseBooking({ ...valid, ownerName: "   ", email: "nope" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.ownerName).toMatch(/required/i);
      expect(r.errors.email).toMatch(/valid email/i);
    }
  });

  it("rejects phone numbers without enough digits or with letters", () => {
    expect(parseBooking({ ...valid, phone: "555-0134" }).ok).toBe(false);
    expect(parseBooking({ ...valid, phone: "call me maybe 8585550134" }).ok).toBe(false);
  });

  it("limits dogs per booking to 1-5", () => {
    expect(parseBooking({ ...valid, numDogs: 0 }).ok).toBe(false);
    expect(parseBooking({ ...valid, numDogs: 6 }).ok).toBe(false);
    expect(parseBooking({ ...valid, numDogs: 2.5 }).ok).toBe(false);
  });

  it("rejects unknown payment methods", () => {
    expect(parseBooking({ ...valid, paymentMethod: "cash" }).ok).toBe(false);
  });

  it("strips control characters and caps long text", () => {
    const r = parseBooking({ ...valid, notes: "hi\u0000there\nline two" });
    expect(r.ok && r.data.notes).toBe("hithere\nline two");
    expect(parseBooking({ ...valid, notes: "x".repeat(1001) }).ok).toBe(false);
    expect(parseBooking({ ...valid, ownerName: "x".repeat(101) }).ok).toBe(false);
  });

  it("keeps HTML as plain text (escaping happens at render time)", () => {
    const r = parseBooking({ ...valid, notes: "<img src=x onerror=alert(1)>" });
    expect(r.ok && r.data.notes).toBe("<img src=x onerror=alert(1)>");
  });
});
