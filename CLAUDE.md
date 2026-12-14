# CLAUDE.md

Astro 4 + Tailwind site for Good Dog Training School (San Diego dog training and rattlesnake avoidance).

- Active code lives in `src/` (Astro). The root `app/`, `components/`, `models/`, `controllers/`, `utils/`
  folders and `next.config.ts` are leftovers from an older Next.js version and are not used by the build.
- Commands: `npm run dev`, `npm run build`, `npm run preview`.
- Deployment target: Vercel.

## Design

All UI work must follow [DESIGN.md](DESIGN.md): Outfit only, the existing blue palette, the existing card style,
and its "Do not generate" list. If a request conflicts with DESIGN.md, ask before deviating.

## Data

- Rattlesnake clinic dates, price and slot times: `src/data/clinics.ts` (single source of truth).
- `data/rattlesnake_bookings.json` is sample data, not real bookings.
