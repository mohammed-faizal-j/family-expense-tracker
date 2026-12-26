# Expense Tracker — family expense tracker

A warm, simple ledger for the whole family. Everyone signs in for themselves, logs what the
household spent and earned, sets monthly budgets per category, and keeps recurring bills in check —
with amounts in Indian rupees (₹) and dates in Asia/Kolkata.

## Features

- **Family accounts with roles** — every member has their own login. Admins manage the household
  (rename it, rotate the invite code, change roles, remove members). All members can add and manage
  expenses, income, budgets, bills and categories; members can edit or delete only their own
  expenses/income, while admins can edit anyone's.
- **Expenses** — add, edit, delete; search and filter by category; grouped by day with daily totals.
- **Income** — track salaries, tuition, rent, freelance work and more, per member and month.
- **Budgets** — one monthly limit per category (repeats every month). Colour-coded progress bars
  show on track, nearly there (≥85%) and over budget.
- **Recurring bills** — monthly bills with a due day (clamped to the last day of shorter months).
  Bills are sorted overdue → due soon → upcoming → paid. Marking a bill paid records a linked expense
  automatically; you can undo a payment (payer or admin) or delete the bill.
- **Reports & charts** — hand-built SVG/CSS charts (no chart library): 6-month income vs spending
  bars, category donut, member spending bars, savings rate, biggest category/expense, average daily
  spend and month-over-month comparisons.
- **Dashboard** — KPIs vs the previous month, category donut, budget snapshot, bills due this month
  and recent activity, with a month switcher.
- **Sample data** — load three months of demo activity into an empty household (dashboard or
  Settings) to explore the app instantly, then wipe it again from **Settings → Start fresh →
  Clear all data** (admin only; keeps logins, members, invite code and categories).
- **Installable app (PWA)** — install Expense Tracker to a phone or desktop home screen with its own
  icon and full-screen window. It has app shortcuts (Add expense, Dashboard, Bills, Reports), a
  web app manifest and a service worker that caches static assets and shows a branded offline
  screen when the connection drops. Household data still needs the internet, and private pages are
  never cached. Install from **Settings → Install app**.

Deliberately out of scope for v1: receipt uploads and CSV import/export.

## Tech stack

- **Next.js 16.5** (App Router, Server Components, Server Actions, Cache Components) + React 19
- **Tailwind CSS 4** with a small hand-written warm-paper design system (`src/app/globals.css`)
- **Lucide** icons; charts are hand-rolled SVG/CSS
- **Two interchangeable data backends** behind one `Store` interface
  (`src/lib/store/types.ts`):
  - **Local mode (default):** SQLite via Node's built-in `node:sqlite` (no native deps, no Docker,
    no keys). Data lives in `data/expense-tracker.db`.
  - **Supabase mode (optional):** Postgres + Supabase Auth with row-level security and RPCs.

## Requirements

- Node.js **22.5+** with `node:sqlite` (developed on Node 24.20)
- npm

## Run locally (zero setup)

```bash
npm install
npm run dev
```

Open http://localhost:3000. The local SQLite database (`data/expense-tracker.db`) and its schema are created
automatically on first use.

1. Click **Start your household** and create an account.
2. Name your household (you become its admin). The 11 default categories are created for you —
   Groceries, Rent, Utilities, Transport, Dining Out, Health, Education, Shopping, Entertainment,
   Household and Other.
3. On the dashboard, either **Load sample data** or add your first expense / income / budget / bill.
4. To invite family: **Settings → Invite family** shows an 8-character invite code. Each person
   signs up with their own account, then chooses **Join your family** and enters the code.

Local mode notes:

- Sessions are stored in an httpOnly cookie; passwords are hashed with scrypt.
- Set `LOCAL_DB_PATH` to store the database somewhere else.
- Delete `data/expense-tracker.db` (and restart) to start from scratch.

## Optional: Supabase mode

The default local mode stores data in a single SQLite file on this machine. That's perfect for
running locally, but serverless hosts like Vercel can't keep a SQLite file. To put the app on the
internet, switch it to **Supabase mode** (Postgres + Supabase Auth) — it's built in and needs no
code changes.

Set both variables (see `.env.example`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

1. Create a project at https://supabase.com (free tier is plenty for a family; pick a region near
   you, e.g. Mumbai/Singapore).
2. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql)
   and click **Run**. It creates the tables, row-level security policies, triggers, helper
   functions and the RPCs used by the app (`create_household`, `join_household`,
   `regenerate_invite_code`, `set_member_role`, `remove_member`, `mark_bill_paid`,
   `undo_bill_paid`, `clear_household_data`).
3. In Supabase **Project Settings → API**, copy the **Project URL** and the **anon public** key.
4. For a smooth family signup, go to **Authentication → Sign In / Providers → Email** and turn
   **Confirm email** off (or keep it on and configure custom SMTP under **Authentication →
   Emails** — Supabase's built-in mailer is rate-limited and only meant for testing).
5. Copy `.env.example` to `.env.local`, fill in the two variables above, restart `npm run dev` and
   use the app exactly as in local mode. Create your account again — records in the local
   `data/expense-tracker.db` do not move to Supabase automatically (you can load sample data or
   enter real entries in the cloud household).
6. In Supabase **Authentication → URL Configuration**, set the **Site URL** to your app's origin
   and add `<origin>/auth/confirm` to the allowed redirect URLs (for example
   `http://localhost:3000/auth/confirm` for local testing and `https://your-app.vercel.app/auth/confirm`
   once deployed). Signup confirmation emails link through `src/app/auth/confirm/route.ts`, which
   exchanges them for a session and continues to onboarding. With confirmation on, the signup form
   tells the user to confirm their address before signing in.

Notes:

- `supabase/schema.sql` is idempotent: after pulling updates, paste and run the whole file again in
  the SQL Editor — it replaces policies/functions in place and leaves existing data alone. It is
  checked against a real PostgreSQL engine (PGlite) with stubbed Supabase auth — RLS isolation,
  ownership rules, admin on-behalf-of-member entries, bill payments, admin RPCs and clear-data all
  pass — and signup, household creation, joining by invite code and sample-data loading have been
  exercised against a live Supabase project.
- Security model: every table is protected by RLS. Members can read their household's data and
  manage expenses/income/budgets/bills/categories; direct writes to expenses/income are further
  restricted to admins or the owner. Household settings and membership changes go through
  admin-checked RPCs. Profile names are the only user-editable profile field, and `anon` has no
  table or function access.
- On Vercel, add the same two environment variables to the project and use Node.js 24.x
  (the app requires Node 22.5+ for local mode).

## Go live (Vercel + Supabase)

Recommended setup: **Vercel** hosts the Next.js app (free Hobby tier) and **Supabase** holds the
data and logins. You need two free accounts: https://supabase.com and https://vercel.com.

1. **Prepare Supabase** — do steps 1–4 and 6 of the Supabase section above (create the project,
   run `supabase/schema.sql`, turn Confirm email off, copy URL + anon key, set the URL configuration
   once you know your Vercel address).
2. **Test it locally in Supabase mode** — put the two variables in `.env.local`, restart
   `npm run dev`, create an account, add an expense, copy the invite code and join with a second
   account. Do this before deploying so any Supabase project setting issues show up where it's easy
   to debug.
3. **Put the code on GitHub** — create an empty repository on GitHub, then in the project folder:

   ```bash
   git add -A
   git commit -m "Expense Tracker"
   git branch -M main
   git remote add origin https://github.com/<your-username>/family-expense-tracker.git
   git push -u origin main
   ```

   `data/` (your local SQLite database) and `.env.local` are git-ignored, so they won't be pushed.
4. **Deploy on Vercel** — go to https://vercel.com/new, import the GitHub repository, keep the
   detected **Next.js** settings. Before clicking Deploy, open **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon public key

   Set the project's **Node.js Version** to **24.x** (Project Settings → General), then Deploy.
5. **Finish the URLs** — copy the live address Vercel gives you (e.g.
   `https://family-expense-tracker.vercel.app`). In Supabase **Authentication → URL Configuration**,
   set **Site URL** to that address and add `https://<your-domain>/auth/confirm` to the redirect
   URLs. Redeploy if you changed environment variables.
6. **Test the live site** — open it on your phone, sign up, name the household, add an expense,
   then join from a second account with the invite code. Share the link and invite code with your
   family. An optional custom domain can be added under Vercel → Settings → Domains.

Alternative without Supabase: run `npm run build` then `npm run start` on a small VPS or Vercel
alternative that offers a **persistent disk**, with Node 22.5+ and `LOCAL_DB_PATH` pointing at a
file on that disk (e.g. `/var/data/expense-tracker.db`). Serverless hosts like Vercel/Netlify can't
keep SQLite data across deploys or requests, so use Supabase mode there.

## Install as an app (PWA)

Expense Tracker is a progressive web app. Any HTTPS deployment (including Vercel) — or
`http://localhost` with `npm run build && npm run start` — can be installed like a native app:

- **Android / Chrome / Edge / desktop:** open **Settings → Install app** and press **Install app**
  (or use the browser menu → **Install app**). App shortcuts appear on long-press (Add expense,
  Dashboard, Bills, Reports).
- **iPhone / iPad:** open the site in Safari → **Share** → **Add to Home Screen**.
- The installed app launches in its own standalone window with the green Expense Tracker leaf icon
  and the warm paper theme colour.

How it works:

- [`src/app/manifest.ts`](src/app/manifest.ts) serves the web app manifest at
  `/manifest.webmanifest` (name, icons, colours, shortcuts); icons live in `public/icons/` (built
  from the supplied logo's leaf mark) and `src/app/icon.png` + `src/app/apple-icon.png` are the
  favicon and 180px Apple touch icon.
- [`public/sw.js`](public/sw.js) is the service worker, registered by
  `src/components/pwa/PwaManager.tsx` in production builds only. It precaches
  `public/offline.html` + the app icons and caches `/_next/static/*` assets and icons cache-first.
  HTML navigations are network-only: if the network is unreachable the worker shows the branded
  offline page with a retry button. Authenticated pages and Supabase responses are never stored in
  the cache, so a shared device can’t open someone’s household data offline. Signing in and
  saving changes still need a connection.
- `next.config.ts` sends `Cache-Control: no-cache, no-store, must-revalidate` and the correct
  `Content-Type` for `/sw.js`, and `src/proxy.ts` skips the auth proxy for PWA files.
- If you edit `public/sw.js`, bump `SW_VERSION` so installed clients pick up the new precache and
  drop old caches. In development the service worker is not registered, so `npm run dev` never
  serves stale chunks.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js config) |
| `npx tsc --noEmit` | Type-check the project |

## Project structure

```
src/
  actions/            Server Actions ('use server'): auth, household, expenses, income,
                      budgets, categories, bills, sample data
  app/
    page.tsx          Marketing landing page
    login/, signup/   Auth pages (split-screen shell)
    auth/confirm/     Supabase email-link handler (exchanges code for a session)
    onboarding/       Create a household or join with an invite code
    (app)/            Authenticated shell (sidebar + mobile tab bar)
      layout.tsx
      dashboard/      Month overview: KPIs, donut, budgets, bills, recent activity
      expenses/       Searchable/filterable expense ledger + add/edit dialog
      income/         Income ledger + add/edit dialog
      budgets/        Monthly budget board
      bills/          Recurring bills with mark-paid / undo
      reports/        Six-month reports & charts
      settings/       Profile, household, invite code, members, categories, sample data + clear
    manifest.ts       PWA web app manifest (icons, shortcuts, standalone display)
    apple-icon.png    Apple touch icon (180px)
    error.tsx, not-found.tsx, globals.css, layout.tsx (mounts PwaManager)
  components/
    brand/            Logo primitives (BrandMark, BrandLockup, BrandTile) for the supplied artwork
    ui/               Buttons, modal, forms, toasts, month switcher, copy button
    layout/           AppShell, PageHeader, StatCard, EmptyState, skeletons
    charts/           DonutChart, CategoryDonut, CashflowBars, MemberSpend
    pwa/              PwaManager (service worker registration), InstallAppCard, pwa-client store
    expenses/ income/ budgets/ bills/ settings/ auth/
  lib/
    types.ts          Domain types + default categories
    dates.ts          IST 'today', month math, bill due dates
    format.ts         INR formatting/parsing, paise helpers
    finance.ts        Budget rows, category/member breakdowns, cashflow, bill status
    forms.ts          Shared server-side form validators
    auth.ts           Auth facade (local session or Supabase)
    params.ts         Search-param helpers (month clamping)
    store/
      types.ts        Store interface + StoreError
      local.ts        SQLite store implementation
      local-db.ts     Schema, connection, helpers
      local-auth.ts   Local sign-up/sign-in/session (scrypt + cookie)
      supabase.ts     Supabase store implementation
      index.ts        createStore() backend switch
    supabase/server.ts  Supabase server client + isSupabaseConfigured()
  proxy.ts            Refreshes Supabase auth cookies when configured (skips PWA files)
public/
  brand/              Transparent logo exports: logo-lockup.png (mark + wordmark) and logo-mark.png
  sw.js               Service worker (offline fallback + static asset cache)
  offline.html        Branded offline screen (lockup embedded so it works with no network)
  icons/              PWA PNG icons (192, 512, maskable 512, shortcut 96)
supabase/schema.sql   Tables, RLS, triggers and RPCs for Supabase mode
```

## How money and dates are stored

- Amounts are integer **paise** everywhere (`amountPaise`) and entered as rupees in forms
  (`₹1,23,456.78` style parsing/formatting).
- Dates are plain `YYYY-MM-DD` strings, months are `YYYY-MM`. "Today" and "current month" are always
  computed in `Asia/Kolkata`, independent of the server timezone.
- Deleting the expense that was created by marking a bill paid frees that bill again (its paid stamp
  is cleared). Deleting a bill keeps its already-recorded expenses in history.
- A category that is still used by expenses or bills can't be deleted; remove those first or move
  them to another category.

## Design notes

- Warm paper palette (`#F7F4EC` background, deep forest `#14382C` sidebar, emerald `#0F6B4F`
  primary, saffron `#E8A33D` accent), Fraunces + Manrope via `next/font/google` (with system
  fallbacks), serif display headings, tabular numerals.
- Auth-dependent pages are wrapped in `<Suspense>` so the static shell can be prerendered while
  household data streams in (required by `cacheComponents: true`); mutations call `refresh()` from
  `next/cache` so the current route re-renders with fresh data.
- Brand artwork: `src/components/brand/Logo.tsx` renders the transparent PNGs in `public/brand/`
  (unoptimized, since they are tiny pre-sized exports from the original logo). Dark surfaces
  (sidebar, sign-in showcase) place the artwork on a warm cream tile so the black figure keeps its
  contrast. PWA, favicon and Apple icons are generated from the leaf mark.
- Speed: in Supabase mode `src/proxy.ts` and `getAuthUser()` verify access tokens locally against
  the project's cached JWKS via `supabase.auth.getClaims()` (symmetric-key projects fall back to an
  Auth server check inside the SDK). `getAuthUser` is memoized per render with `React.cache`, so the
  app layout, page and store share one session + profile lookup. Server Actions pass the user from
  `requireHousehold()` into `createStore(actor)`, and the Supabase store batches independent checks
  and writes in parallel instead of one request after another.
- Accessible dialogs (focus trap, Escape to close, body scroll lock) and toast feedback for every
  action.
