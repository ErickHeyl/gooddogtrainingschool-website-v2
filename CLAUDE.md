# CLAUDE.md

Astro 5 + Tailwind site for Good Dog Training School (San Diego dog training and rattlesnake avoidance).

- Active code lives in `src/` (Astro). The root `app/`, `components/`, `models/`, `controllers/`, `utils/`
  folders and `next.config.ts` are leftovers from an older Next.js version and are not used by the build.
- Deployment target: Vercel (`@astrojs/vercel`). Pages are static; API routes and `/rattlesnake-admin` set
  `export const prerender = false`. See [docs/deploy.md](docs/deploy.md).

## Commands

- `npm run dev` / `npm run build`
- `npm run demo`: fresh local database with sample bookings + dev server (admin password printed)
- `npm run test`: Vitest unit + database integration tests (PGlite, no setup needed)
- `npm run test:e2e`: Playwright, desktop + mobile, runs on installed Microsoft Edge
- `npm run hash-password -- "<password>"`: generate admin env vars

## Design

All UI work must follow [DESIGN.md](DESIGN.md): Outfit only, the existing blue palette, the existing card style,
and its "Do not generate" list. If a request conflicts with DESIGN.md, ask before deviating.

## Data and security rules

- Clinic dates, price, slot times and capacity: `src/data/clinics.ts` (single source of truth).
- Bookings live in Postgres (`src/lib/db.ts`): Neon via `DATABASE_URL` in production, PGlite locally.
- Capacity is counted in dogs and enforced server-side in `src/lib/bookings.ts` under an advisory lock.
  Never trust browser-side counts.
- Public endpoints must never return names, emails or phone numbers. `/api/availability` returns counts only.
- Render user-entered text with Astro expressions or `textContent`/escaping, never raw `innerHTML`.
- Admin endpoints must check `isAdmin(ctx.cookies)`; admin changes must write to `audit_log`.
