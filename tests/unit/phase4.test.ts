import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SECURITY_HEADERS } from "../../src/lib/security-headers";
import { parseContact } from "../../src/lib/validation";

describe("security headers", () => {
  it("vercel.json matches src/lib/security-headers.ts exactly", () => {
    const cfg = JSON.parse(readFileSync("vercel.json", "utf8"));
    const fromFile = Object.fromEntries(cfg.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]));
    expect(cfg.headers[0].source).toBe("/(.*)");
    expect(fromFile).toEqual(SECURITY_HEADERS);
  });

  it("CSP blocks outside scripts and framing", () => {
    const csp = SECURITY_HEADERS["Content-Security-Policy"];
    expect(csp).toMatch(/script-src 'self' 'unsafe-inline'(;|$)/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self' https://www.paypal.com");
  });
});

describe("contact form validation", () => {
  const valid = { name: "Pat", email: "pat@example.com", phone: "", topic: "private-lessons", message: "My dog pulls on the leash." };

  it("accepts a valid message with or without a phone number", () => {
    expect(parseContact(valid).ok).toBe(true);
    expect(parseContact({ ...valid, phone: "(858) 555-0134" }).ok).toBe(true);
  });

  it("explains what's wrong", () => {
    const r = parseContact({ ...valid, email: "x", topic: "", message: "hi", phone: "123" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.email).toMatch(/valid email/);
      expect(r.errors.topic).toMatch(/Choose/);
      expect(r.errors.message).toMatch(/at least 10/);
      expect(r.errors.phone).toMatch(/area code/);
    }
  });

  it("rejects overly long messages", () => {
    expect(parseContact({ ...valid, message: "x".repeat(3001) }).ok).toBe(false);
  });
});
