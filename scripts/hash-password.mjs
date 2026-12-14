#!/usr/bin/env node
// Usage: npm run hash-password -- "your new admin password"
// Prints ADMIN_PASSWORD_HASH and a fresh SESSION_SECRET to paste into Vercel's environment variables.
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Give a password of at least 12 characters:  npm run hash-password -- "correct horse battery staple"');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
