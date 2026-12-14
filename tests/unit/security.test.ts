import { describe, expect, it } from "vitest";
import { createSession, hashPassword, verifyPassword, verifySession } from "../../src/lib/auth";
import { csvCell, toCsv } from "../../src/lib/csv";

describe("password hashing", () => {
  it("verifies the right password and rejects the wrong one", () => {
    const h = hashPassword("correct horse");
    expect(h.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("correct horse", h)).toBe(true);
    expect(verifyPassword("Correct horse", h)).toBe(false);
  });

  it("rejects malformed hashes instead of throwing", () => {
    expect(verifyPassword("x", "")).toBe(false);
    expect(verifyPassword("x", "scrypt:abc")).toBe(false);
    expect(verifyPassword("x", "md5:aaa:bbb")).toBe(false);
  });
});

describe("admin sessions", () => {
  const cfg = { passwordHash: hashPassword("pw"), secret: "s".repeat(40) };

  it("accepts a fresh session", () => {
    expect(verifySession(createSession(cfg), cfg)).toBe(true);
  });

  it("rejects expired sessions", () => {
    const t = createSession(cfg, Date.now() - 9 * 3600_000);
    expect(verifySession(t, cfg)).toBe(false);
  });

  it("rejects tampered tokens", () => {
    const t = createSession(cfg);
    const [payload, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ exp: Date.now() + 1e9, v: "x" })).toString("base64url");
    expect(verifySession(`${forged}.${sig}`, cfg)).toBe(false);
    expect(verifySession(`${payload}.${sig.slice(0, -2)}aa`, cfg)).toBe(false);
    expect(verifySession("garbage", cfg)).toBe(false);
    expect(verifySession(undefined, cfg)).toBe(false);
  });

  it("invalidates sessions when the password or secret changes", () => {
    const t = createSession(cfg);
    expect(verifySession(t, { ...cfg, passwordHash: hashPassword("new") })).toBe(false);
    expect(verifySession(t, { ...cfg, secret: "t".repeat(40) })).toBe(false);
  });
});

describe("CSV export", () => {
  it("quotes cells and escapes quotes", () => {
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe('""');
  });

  it("neutralises spreadsheet formulas", () => {
    expect(csvCell("=HYPERLINK(\"http://evil\")")).toBe('"\'=HYPERLINK(""http://evil"")"');
    expect(csvCell("+1")).toBe("\"'+1\"");
    expect(csvCell("@SUM(A1)")).toBe("\"'@SUM(A1)\"");
    expect(csvCell("-2")).toBe("\"'-2\"");
  });

  it("joins rows with CRLF", () => {
    expect(toCsv([["a", "b"], [1, 2]])).toBe('"a","b"\r\n"1","2"\r\n');
  });
});
