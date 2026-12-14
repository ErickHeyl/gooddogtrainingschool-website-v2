import { describe, expect, it } from "vitest";
import { clinics, formatLong, formatShort, nextClinic, slots, todayInSanDiego } from "../../src/data/clinics";

describe("clinic schedule", () => {
  it("has dates in order with no duplicates", () => {
    const dates = clinics.map((c) => c.date);
    expect([...dates].sort()).toEqual(dates);
    expect(new Set(dates).size).toBe(dates.length);
  });

  it("builds 15 half-hour slots from 8:00 AM to 3:00 PM", () => {
    expect(slots).toHaveLength(15);
    expect(slots[0]).toEqual({ value: "08:00", label: "8:00 AM" });
    expect(slots[8]).toEqual({ value: "12:00", label: "12:00 PM" });
    expect(slots[14]).toEqual({ value: "15:00", label: "3:00 PM" });
  });

  it("uses San Diego time for 'today' (late evening UTC is still the previous day)", () => {
    // 2026-03-22 05:00 UTC is 2026-03-21 22:00 in San Diego
    expect(todayInSanDiego(new Date("2026-03-22T05:00:00Z"))).toBe("2026-03-21");
  });

  it("finds the next clinic, including on clinic day itself", () => {
    expect(nextClinic(new Date("2026-01-01T20:00:00Z"))?.date).toBe("2026-03-22");
    expect(nextClinic(new Date("2026-03-22T20:00:00Z"))?.date).toBe("2026-03-22");
    expect(nextClinic(new Date("2026-03-23T20:00:00Z"))?.date).toBe("2026-04-19");
    expect(nextClinic(new Date("2026-12-13T20:00:00Z"))).toBeUndefined();
  });

  it("formats dates without time-zone drift", () => {
    expect(formatLong("2026-03-22")).toBe("March 22nd");
    expect(formatLong("2026-04-01")).toBe("April 1st");
    expect(formatLong("2026-06-13")).toBe("June 13th");
    expect(formatShort("2026-03-22")).toBe("Sun, Mar 22");
  });
});
