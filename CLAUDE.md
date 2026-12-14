# CLAUDE.md

Astro 5 + Tailwind site for Good Dog Training School (San Diego dog training and rattlesnake avoidance).

- All code lives in `src/`. Pages: home, locations, group-classes, private-classes, rattlesnake-avoidance,
  register, contact, rattlesnake-admin, 404.
- Deployment target: Vercel (`@astrojs/vercel`). Pages are static; API routes and `/rattlesnake-admin` set
  `export const prerender = false`. See [docs/deploy.md](docs/deploy.md).

## Commands

- `npm run dev` / `npm run build`
- `npm run demo`: fresh local database with sample bookings + dev server (admin password printed)
- `npm run test`: Vitest unit + database integration tests (PGlite, no setup needed)
- `npm run test:e2e`: Playwright, desktop + mobile, runs on installed Microsoft Edge (includes axe accessibility
  and SEO metadata checks in `tests/e2e/seo-a11y.spec.ts`)
- `node scripts/make-images.mjs`: regenerate share images and favicons
- `npm run check:live -- <https url>`: post-deploy HTTPS, headers and smoke checks
- `npm run hash-password -- "<password>"`: generate admin env vars

## Design

All UI work must follow [DESIGN.md](DESIGN.md): Outfit only, the existing blue palette, the existing card style,
and its "Do not generate" list. If a request conflicts with DESIGN.md, ask before deviating.

## Data and security rules

- Clinic dates, price, slot times and capacity: `src/data/clinics.ts` (single source of truth). It is bundled
  into browser JS, so never put private data (like clinic addresses) in it; those go in the `CLINIC_ADDRESSES` env var.
- Phone, email and other business facts: `src/data/business.ts`. Never hard-code them in pages.
- Every page passes `title`, `description` (110–160 chars) and optionally `image` to `Layout`.
- Bookings live in Postgres (`src/lib/db.ts`): Neon via `DATABASE_URL` in production, PGlite locally.
- Capacity is counted in dogs and enforced server-side in `src/lib/bookings.ts` under an advisory lock.
  Never trust browser-side counts.
- Public endpoints must never return names, emails or phone numbers. `/api/availability` returns counts only.
- Render user-entered text with Astro expressions or `textContent`/escaping, never raw `innerHTML`.
- Admin endpoints must check `isAdmin(ctx.cookies)`; admin changes must write to `audit_log`.
- Contact form: `/api/contact` saves to `inquiries` first, then emails. It must keep working without JavaScript.
- Security headers live in `src/lib/security-headers.ts` and are mirrored in `vercel.json` (unit test enforces it).
  Don't add outside script hosts to the CSP; analytics loads same-origin.
- Analytics: only through `src/lib/analytics.ts` (`track()` / `data-track` attributes). No cookies.
