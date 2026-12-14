# Good Dog Training School — Design Rules

These rules describe the site as the owner approved it (December 2026). Follow them for
every page and component. Do not restyle the site in a new direction unless the owner asks.

## Type

- **One family: Outfit** (Google Fonts, weights 400–700), loaded in `src/layouts/Layout.astro`.
  - Headings: `font-bold`, `text-blue-900`.
  - Body: Outfit 400, `text-gray-700`. Long paragraphs use `text-lg leading-relaxed`.
- Do not add other display or body fonts. Barlow Condensed and Source Serif were tried and rejected.
- Known cleanup: `tailwind.config.cjs` still names Inter as `font-sans`, and `@fontsource-variable/inter`
  is imported but unused. Point `font-sans` at Outfit and remove Inter; don't build on Inter.

Type scale in use (Tailwind):

| Role | Class |
| --- | --- |
| Page title (h1) | `text-4xl md:text-6xl` in heroes, `text-4xl md:text-5xl` elsewhere |
| Section title (h2) | `text-2xl` – `text-3xl` |
| Card title (h3) | `text-xl` or `font-bold` at base size |
| Lede | `text-xl` |
| Body | `text-base` / `text-lg` |
| Fine print | `text-sm` |

## Color

The palette is the existing Tailwind blue. The green "trail sign" palette was rejected.

| Token | Tailwind | Use |
| --- | --- | --- |
| Heading ink | `blue-900` | All headings, brand wordmark |
| Action | `blue-600`, hover `blue-700` | Buttons, the clinic-dates panel |
| Sign plate | `blue-700` + white | "Next clinic" plate only |
| Body text | `gray-700` / `gray-600` | Paragraphs, secondary text |
| Page | `white` | Background |
| Alert | `red-50` / `red-600` / `red-700` | Safety callouts only |
| Notice | `yellow-50` / `yellow-600` / `yellow-800` | "Important information" boxes |
| Warning sign | `yellow-400` + `gray-900` border | Rattlesnake warning diamond only |

Don't introduce new accent hues (no purple, indigo, or green accents, no new gradients).
The one existing gradient (`from-blue-50 to-cyan-50` on "How It Works") may stay but must not be copied elsewhere.

## Shape and depth

- Cards: `rounded-lg` with `shadow-lg` or `shadow` as on existing pages. Buttons: `rounded-lg`.
- Keep the existing card styling; the owner chose not to flatten it.
- Callouts use a 4px left border (`border-l-4`) in their semantic color.

## Spacing and layout

- Page container: `src/components/container.astro` (`max-w-screen-2xl px-5`).
- Content width: `max-w-6xl` for two-column pages, `max-w-4xl` for single-column pages.
- Vertical rhythm between blocks: `mb-8` (cards), `mb-12` (major sections), page padding `py-12 lg:py-16`.
- Breakpoints: Tailwind defaults. Two-column layouts switch at `lg` (1024px).

## Approved components (from the rattlesnake page)

1. **Full-width photo hero.** The photo covers the section (`object-cover`), with a bottom-up dark
   gradient (`from-gray-950/90 via-gray-950/55`), and the white h1, lede and plate sit bottom-left.
   Use real photos from `public/pictures/` with descriptive alt text.
2. **"Next clinic" sign plate.** A `blue-700` rounded plate with an inset 2px white border, uppercase text,
   showing the next upcoming clinic. It is the only decorative element in a hero.
   It must read from `src/data/clinics.ts` and show "dates coming soon" when nothing is upcoming. Never hard-code a date.
3. **Sticky side column (desktop).** Clinic dates, price and the Register button sit in a right column
   (`lg:grid-cols-[minmax(0,1fr)_340px]`, `lg:sticky lg:top-6`). On phones the column appears first.
4. **Rattlesnake warning diamond.** A yellow rotated square with a dark border and snake glyph, placed next to the
   safety heading. Use it only for rattlesnake safety content, at most once per page.
5. **Sticky mobile Register bar.** Below `lg` only. It uses `position: sticky` (not fixed) so it stops above
   the footer, includes safe-area bottom padding, and shows the next date and price. Use it only on pages whose main action is registering.

## Content rules

- Clinic dates, price ($100/dog) and time slots come from `src/data/clinics.ts`. Never copy them into page markup.
- Use only true details that match what the client has confirmed. No invented stats, testimonials or credentials.
- Business contact details must match the footer everywhere (structured data included).
- Emoji currently in body copy (✓ list marks, ⚠️, 📥) may stay; don't add new ones as icons.

## Motion

- No scroll-triggered animations. Hover color transitions only (`transition-colors`).
- Anything that does animate must respect `prefers-reduced-motion`.

## Do not generate

- New font families, purple/indigo gradients, or new accent colors
- Decorative dots, blobs or background patterns
- Redundant eyebrow labels above headings
- Centered three-card "feature" grids for new sections
- Lorem ipsum or placeholder copy such as "Feature 1"
- Scroll animations, parallax, or auto-playing carousels
- Hard-coded clinic dates, prices or contact details
