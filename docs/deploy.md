# Deploying to Vercel

## One-time setup

1. Import the GitHub repo into Vercel. Framework preset: **Astro**. Node.js version: **22.x**.
2. Add a database: Vercel → Storage → Marketplace → **Neon** (Postgres). Connect it to the project; it sets `DATABASE_URL`.
   Tables are created automatically on first request.
3. Admin login: run locally

   ```sh
   npm run hash-password -- "a long admin password"
   ```

   and add the two printed values (`ADMIN_PASSWORD_HASH`, `SESSION_SECRET`) as environment variables.
4. Optional, confirmation emails: create a [Resend](https://resend.com) account, verify the domain, then set
   `RESEND_API_KEY`, `NOTIFY_FROM` and `ADMIN_NOTIFY_EMAIL`. Without these, bookings still save; the page tells
   visitors to keep their confirmation instead of claiming an email was sent.
5. Clinic addresses (private homes) go only in `CLINIC_ADDRESSES`, e.g. `{"2027-03-21": "123 Example Rd, Ramona"}`.
   They appear in confirmation emails, never on the website. Until set, emails say the address will follow.
6. Analytics: Vercel → Project → **Analytics** → Enable. It is cookieless, so no consent banner is needed.
   Page views work on the Hobby plan; the custom events (register clicks, registrations, contact form,
   phone/email taps) are recorded on Pro. To use another provider, change only `src/lib/analytics.ts`.
7. Contact form messages are always saved (admin page → "Contact form messages") and also emailed to
   `ADMIN_NOTIFY_EMAIL` when Resend is configured.
8. Never set `ALLOW_PAST_DATES` on Vercel. (It is ignored on production anyway.)

Use a separate Neon branch/database for Preview deployments so testing never touches real bookings.

## Security headers

Defined once in `src/lib/security-headers.ts`; `vercel.json` carries the same list for production (a unit test fails
if they differ). After changing the module, regenerate `vercel.json` and run `npm run test`.

## After every deploy

```sh
npm run check:live -- https://<preview-or-production-url>
```

Checks the HTTP→HTTPS redirect, certificate expiry, security headers on key pages, the API, admin protection,
robots/sitemap and the 404 page.

## Before every release

```sh
npm run test       # unit + database tests
npm run test:e2e   # browser tests, desktop + mobile (uses installed Microsoft Edge)
npm run build
```

## Rollback

- **Code:** Vercel → Deployments → pick the last good deployment → **Promote to Production** (instant).
  Tag releases in git (`git tag release-YYYY-MM-DD`) so the matching source is easy to find.
- **Data:** Neon keeps point-in-time history; restore or branch from a timestamp in the Neon console.
  Before launch and before each clinic, also download a CSV from the admin page as an offline copy.
- **A single admin mistake:** cancelled bookings can be restored from the admin page; every change is in
  "Recent activity".

## Changing clinic dates or price

Edit `src/data/clinics.ts` only. The rattlesnake page, registration page, admin page, emails and CSV all read from it.
