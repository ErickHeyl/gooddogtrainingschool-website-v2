#!/usr/bin/env node
// Post-deploy checks against a live URL (production or a Vercel preview).
//   npm run check:live -- https://gooddogtrainingschool.com
// Checks HTTPS redirect, certificate expiry, security headers, key pages, robots, sitemap and 404.
import { readFileSync } from "node:fs";
import tls from "node:tls";

const base = (process.argv[2] ?? "").replace(/\/$/, "");
if (!/^https:\/\//.test(base)) {
  console.error("Usage: npm run check:live -- https://your-site.example");
  process.exit(1);
}
const url = new URL(base);
const expected = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")).headers[0].headers;

const results = [];
const check = async (name, fn) => {
  try {
    const detail = await fn();
    results.push({ ok: true, name, detail: detail ?? "" });
  } catch (err) {
    results.push({ ok: false, name, detail: err.message });
  }
};
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

await check("http:// redirects to https://", async () => {
  const res = await fetch(`http://${url.host}/`, { redirect: "manual" });
  const loc = res.headers.get("location") ?? "";
  assert([301, 302, 307, 308].includes(res.status) && loc.startsWith("https://"), `got ${res.status} ${loc}`);
  return `${res.status} → ${loc}`;
});

await check("TLS certificate valid for 14+ days", async () => {
  const cert = await new Promise((resolve, reject) => {
    const socket = tls.connect({ host: url.hostname, port: 443, servername: url.hostname }, () => {
      const c = socket.getPeerCertificate();
      socket.end();
      if (!socket.authorized) reject(new Error(`not trusted: ${socket.authorizationError}`));
      else resolve(c);
    });
    socket.on("error", reject);
  });
  const days = Math.floor((new Date(cert.valid_to) - Date.now()) / 86_400_000);
  assert(days >= 14, `expires in ${days} days (${cert.valid_to})`);
  return `expires ${cert.valid_to} (${days} days)`;
});

for (const path of ["/", "/rattlesnake-avoidance/", "/register/", "/contact/", "/privacy/"]) {
  await check(`${path} loads with security headers`, async () => {
    const res = await fetch(base + path);
    assert(res.status === 200, `status ${res.status}`);
    const missing = expected.filter((h) => res.headers.get(h.key) !== h.value).map((h) => h.key);
    assert(missing.length === 0, `missing or different: ${missing.join(", ")}`);
    return "200, all headers present";
  });
}

await check("/api/availability responds", async () => {
  const res = await fetch(`${base}/api/availability`);
  assert(res.status === 200, `status ${res.status}`);
  const data = await res.json();
  assert(Array.isArray(data.clinics), "no clinics array");
  return `${data.clinics.length} clinics`;
});

await check("/rattlesnake-admin is login-protected and noindex", async () => {
  const res = await fetch(`${base}/rattlesnake-admin`);
  const html = await res.text();
  assert(res.headers.get("x-robots-tag")?.includes("noindex"), "missing X-Robots-Tag");
  assert(html.includes("Admin Login") && !html.includes('id="admin-dashboard"'), "dashboard visible without login");
  return "login form shown";
});

await check("robots.txt and sitemap", async () => {
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  assert(robots.includes("Sitemap:"), "no Sitemap line");
  const sm = await fetch(`${base}/sitemap-index.xml`);
  assert(sm.status === 200, `sitemap status ${sm.status}`);
  return "ok";
});

await check("unknown page returns 404", async () => {
  const res = await fetch(`${base}/definitely-not-a-page-${Date.now()}`);
  assert(res.status === 404, `status ${res.status}`);
  return "404";
});

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
}
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
