import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";
import { env } from "./env";

export const SESSION_COOKIE = "gd_admin";
export const SESSION_HOURS = 8;

const b64url = (buf: Buffer) => buf.toString("base64url");

/** Hash format: scrypt:<salt>:<hash> (base64url). Colons avoid $-expansion in .env files. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt:${b64url(salt)}:${b64url(hash)}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltB64, hashB64] = stored.split(":");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64url");
  if (expected.length !== 64) return false;
  const actual = scryptSync(password, Buffer.from(saltB64, "base64url"), 64);
  return timingSafeEqual(actual, expected);
}

export interface AdminConfig {
  passwordHash: string;
  secret: string;
}

/** Returns null when admin login hasn't been configured (missing or weak env vars). */
export function adminConfig(): AdminConfig | null {
  const passwordHash = env("ADMIN_PASSWORD_HASH");
  const secret = env("SESSION_SECRET");
  if (!passwordHash?.startsWith("scrypt:") || !secret || secret.length < 32) return null;
  return { passwordHash, secret };
}

const sign = (data: string, secret: string) => b64url(createHmac("sha256", secret).update(data).digest());

// Changing the admin password invalidates every existing session.
const passwordVersion = (cfg: AdminConfig) => sign(cfg.passwordHash, cfg.secret).slice(0, 12);

export function createSession(cfg: AdminConfig, now = Date.now()): string {
  const payload = b64url(
    Buffer.from(JSON.stringify({ exp: now + SESSION_HOURS * 3600_000, v: passwordVersion(cfg) })),
  );
  return `${payload}.${sign(payload, cfg.secret)}`;
}

export function verifySession(token: string | undefined, cfg: AdminConfig, now = Date.now()): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload, cfg.secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof data.exp === "number" && data.exp > now && data.v === passwordVersion(cfg);
  } catch {
    return false;
  }
}

export function isAdmin(cookies: AstroCookies): boolean {
  const cfg = adminConfig();
  return cfg !== null && verifySession(cookies.get(SESSION_COOKIE)?.value, cfg);
}

export function sessionCookieOptions(url: URL) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: url.protocol === "https:",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  };
}
