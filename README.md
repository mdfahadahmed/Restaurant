# Bella Tavola — Restaurant Reservations

A small Next.js (App Router) reservation system: a public booking form, email
confirmations, and a password-protected staff dashboard. Data is stored in SQLite.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **SQLite** via the built-in **`node:sqlite`** module (no native build step)
- **Resend** for confirmation emails
- **Zod** for shared client/server validation

## Getting started

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

### Environment variables (`.env.local`)

| Variable | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Shared password for the staff dashboard |
| `SESSION_SECRET` | Random string used to sign the admin session cookie |
| `RESEND_API_KEY` | Resend key for sending emails (leave blank to log instead) |
| `RESEND_FROM_EMAIL` | Verified "from" address for confirmation emails |
| `DATABASE_PATH` | Optional override for the SQLite file (default `./data/reservations.db`) |

> If `RESEND_API_KEY` is blank, confirmation emails are logged to the server
> console instead of being sent, so local development works without an account.

## How it works

- **Customer booking** — `/` renders `BookingForm`, which validates with the shared
  Zod schema and POSTs to `/api/reservations`. The route re-validates, inserts a
  `pending` row, and sends a confirmation email (failures are logged, never block the
  booking). The customer is redirected to `/reservation/[id]`.
- **Staff dashboard** — `/admin` lists reservations and lets staff Confirm/Cancel
  them. Access is gated by `src/middleware.ts`, which checks an HMAC-signed session
  cookie set by `/api/admin/login`.

## Project layout

```
src/
  middleware.ts              # gates /admin/** and /api/admin/reservations
  lib/                       # db, data access, validation, email, auth
  app/                       # pages + API routes
  components/                # BookingForm, ReservationTable, LogoutButton
data/                        # SQLite file (gitignored, auto-created)
```

## Not yet implemented (planned)

- **Availability / time-slot enforcement.** v1 accepts any well-formed booking. The
  hook for a capacity check is marked in `src/lib/reservations.ts` (`createReservation`,
  just before the insert).

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run start` — run the production build
```
