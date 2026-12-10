# Admin Access — Mr. Aly Eldeen

## How to reach the Admin page

The Admin page is at route **`/admin`** and is role-guarded. Only users whose Supabase
profile has `role = "admin"` can view it.

### Steps to get admin access

1. **Create a Supabase account** for yourself and set its `role` metadata to `admin`.
   - In Supabase → Authentication → Users, create a user (or sign up via the app).
   - In the user's `user_metadata`, set `"role": "admin"`.
   - Also insert a matching row into the `profiles` table with `role = 'admin'`.

2. **Run the schema** so Row Level Security (RLS) policies are active:
   ```
   supabase/schema.sql
   ```
   Run this in the Supabase SQL Editor. It enables RLS on all tables and creates
   policies so:
   - Students see only their own progress/certificates.
   - Teachers see only their own classes.
   - Admins see everything (no client-side filtering; RLS enforces it server-side).

3. **Log in** at **`/login`** with the admin account.

4. Navigate to **`/admin`**. If you are not an admin, `RequireRole` redirects you
   to your appropriate home page (`/dashboard` for students/parents,
   `/teacher/classes` for teachers).

### What the Admin page shows

- Total accounts, teacher count, student/parent count, and data-isolation status.
- Instructions for creating an admin account, enabling Google OAuth, and applying
  the RLS schema.
- A logout button.

### Route protection summary

| Route | Allowed roles | Redirect if not allowed |
|-------|--------------|-------------------------|
| `/` | all | — |
| `/grades` | all | — |
| `/lesson/:id` | all | — |
| `/login` | unauthenticated only | — |
| `/signup` | unauthenticated only | — |
| `/dashboard` | student, parent | `/login` or role home |
| `/certificates` | student, parent | `/login` or role home |
| `/admin` | admin | role home |
| `/teacher/*` | teacher | role home |

## Security — API keys & platform hardening

### `.env` (never committed)
- `.env` is listed in `.gitignore` and is **not tracked by Git**.
- Only the public Supabase `ANON_KEY` belongs in the frontend `.env`.
- Never put the `service_role` key in the frontend or commit `.env`.

### Verify `.env` is not tracked
```bash
git ls-files | grep '\.env$'
# should return nothing
```

### SSH / repo locking (GitHub)
- Protect the `master` branch in GitHub repo settings (require PR review, block force-push).
- Add deploy keys (SSH) for Vercel/CI rather than personal access tokens where possible.
- Enable 2FA on the GitHub and Vercel accounts.

### Supabase RLS
- RLS is enabled on every table (`lessons`, `classes`, `progress`, `certificates`, `profiles`, `enrollments`).
- Policies use `auth.uid()` so the database — not the frontend — enforces who can read/write what.
- The frontend anon key is safe to expose because RLS protects data at the DB layer.

## Language (i18n)

- Supports **Arabic (RTL, default)** and **English (LTR)**.
- Toggle via the globe icon in the top navbar, or the language menu on mobile.
- All user-facing strings are in `src/lib/i18n.ts`.

## Mobile / phone view

- Responsive breakpoints: `sm` (640px), `lg` (1024px).
- Single-column layout on phones (`grid-cols-1`), multi-column on tablets/desktop.
- Navbar collapses into a drawer menu on `<lg` screens.
- Touch targets are at least 44×44 px.
- `overflow-x: hidden` on `<=768px` to prevent horizontal scrolling.

## Build & deploy

```bash
npm run dev      # local dev at http://localhost:5173
npm run build    # tsc + vite build → dist/
npm run preview  # preview production build
```

Deployed on Vercel. Pushes to `master` redeploy automatically once
`vercel git connect` is configured.
