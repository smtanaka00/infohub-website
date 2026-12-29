# Info Hub Zimbabwe

**Bridging the Information Gap. Turning information into opportunities.**

An integrated, mobile-first, low-bandwidth-friendly digital ecosystem connecting Zimbabwean students, parents, tutors, teachers, donors, and entrepreneurs.

## Tech Stack (Free-Tier First)
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Hosting:** Vercel Hobby (Free Tier)
- **Database, Auth & Storage:** Supabase (Free Tier — PostgreSQL + Row-Level Security)
- **Video Classrooms:** Jitsi Meet Embed (Free, zero API key required)
- **Email (Optional):** Resend (Free Tier — 3,000 emails/month)
- **Payments (Approval-Gated):** EcoCash USD Merchant/Online Payments API (0% Info Hub commission; third-party fees transparently disclosed)

## Local Development
Requires **Node.js 20.9+** (Next.js 16 minimum). The repo pins Node 22 in `.nvmrc`:

```bash
nvm use          # reads .nvmrc
npm install
cp .env.example .env.local
npx supabase start
npx supabase migration up     # applies 001–011 locally
node scripts/seed.mjs         # real tutors + demo accounts (local/staging only)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Pages render without `.env.local` in preview mode, but auth,
> persistence and portal writes need Supabase. Trusted server actions
> (attendance, lesson completion, rewards, webhook reconciliation) also need
> `SUPABASE_SECRET_KEY` in `.env.local`. The seed script reads the local service
> role key from `npx supabase status` when it is not set.

### Demo accounts (created by `scripts/seed.mjs`)
All demo accounts use the password **`InfoHubDemo!2026`**:

| Account | Purpose |
| :--- | :--- |
| `demo.student@infohubzim.test` | Active student, paid LMS enrolment, lessons & rewards |
| `demo.parent@infohubzim.test` | Linked parent with consented student visibility |
| `demo.champion@infohubzim.test` | Approved Opportunity Champion with referrals/reports |
| `demo.host@infohubzim.test` | Approved Host Family |
| `demo.donor@infohubzim.test` | Verified donor with a commitment |
| `demo.admin@infohubzim.test` | Super administrator for `/admin` |
| `demo.student2@infohubzim.test` | Student with no enrolment (LMS activation demo) |
| `demo.pendingtutor@infohubzim.test` | Pending tutor for verification demo |
| `demo.pendinghost@infohubzim.test` | Pending host for approval demo |
| `demo.pendingdonor@infohubzim.test` | Pending donor for verification demo |
| `tutor.farai@infohubzim.test` (+3) | Verified tutors with real availability |

The seed script is idempotent. It refuses non-local Supabase URLs unless
`SEED_ALLOW_REMOTE=1` is set, and **must not be run against production**.

## Auth, Roles & Data
- **Signup bootstrap:** a database trigger creates a `profiles` row and a
  self-service role. `student`/`parent` activate immediately; `tutor`,
  `champion`, `host_*` and `coordinator` are **pending** until reviewed.
  `donor` and administrator roles can never be self-assigned.
- **RLS everywhere:** students see only their own records; tutors see their own
  bookings; parents see consented linked-student schedules/attendance/rewards;
  champions see only their own referrals/reports; host addresses stay private;
  donor cases are anonymised views with no student identities or school names.
- **Persisted flows:**
  - Contact enquiries (`contact_enquiries`, optional Resend notification).
  - Tutor bookings, attendance, completion, reward ledger and reviews
    (double-booking prevented by a database exclusion constraint).
  - LMS modules/lessons/assignments and versioned submissions for active paid
    mentees only.
  - Champion confidential referrals and school activity reports.
  - Host family profiles, coordinator applications and student accommodation
    requests.
  - Donor profiles and commitments against verified anonymised cases.
  - Parent/guardian links and consent-gated visibility.
- **Classrooms** use random database room tokens, not guessable slugs.

## Admin Console & Account Lifecycle
- **Admin entry:** signing in with an active admin role lands on `/admin`; an
  **Admin** link appears in the header and dashboard only for admin accounts.
  Non-admins and signed-out visitors never see it.
- **`/admin`** is role-gated and includes: overview, roles (super admin), tutor
  verification, champion/host approval, donor verification, referral review,
  parent-link approval, contact inbox, LMS enrolment activation and read-only
  finance reconciliation. Every mutation writes an `audit_logs` row.
- **First administrator:** `node scripts/grant-role.mjs admin@example.com super_admin`
  (the account must exist in Supabase Auth first). Subsequent role changes are
  made from `/admin/roles`.
- **Account lifecycle:** `/forgot-password` → `/auth/callback` →
  `/account/update-password`, plus `/account` for profile editing and safe
  account deletion. Registration and reset links pass `emailRedirectTo` through
  the callback.
- **Tutor onboarding:** `/portal/tutor` lets tutor-role users create their
  profile, weekly availability and EcoCash payout destination. New profiles are
  pending until an admin verifies them.
- **Parent links:** `/portal/parent` submits a consent-request; an admin
  approves it in `/admin/parent-links` after verifying the student's consent.
- **LMS activation:** admins activate paid enrolments by student email and
  programme in `/admin/lms`; students then see modules and assignments.
- **Legal:** `/privacy`, `/terms` and `/safeguarding` are public, indexed pages
  linked from the footer and the account page.

## Production Checklist
1. Create a Supabase project and apply migrations **001–011** in order
   (`supabase/migrations/`) via the SQL Editor or `supabase db push`.
2. Set Vercel environment variables from `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SECRET_KEY`, `PAYMENTS_WEBHOOK_SECRET`, and optionally
   `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_NOTIFICATION_EMAIL`,
   `GOOGLE_SITE_VERIFICATION`.
3. Enable Supabase email confirmations and configure the production site URL
   and redirect allow-list (the app uses `/auth/callback`).
4. Bootstrap the first administrator with
   `node scripts/grant-role.mjs <email> super_admin`, then use `/admin` for
   approvals.
4. Onboard real tutors (verification + availability) and real mentorship
   cohorts. The public LMS content is seeded by the migrations; demo accounts
   are **not** for production.
5. Submit `https://infohubzim.org/sitemap.xml` in Google Search Console.

## SEO & Search Console
- `GOOGLE_SITE_VERIFICATION` in `.env.local` renders the Google verification meta tag (optional).
- `/sitemap.xml` lists public routes; `/robots.txt` excludes auth, portal, dashboard, classroom and API routes.
- Canonicals, OpenGraph and Twitter images all use `https://infohubzim.org`.

## University Directory
- Dedicated search at **`/universities`**: **5,356** institutions including all **15 Zimbabwean universities**, **598** African universities, and thousands across Asia, Europe, the UK, USA, Canada and Australia.
- Search is client-side and relevance-ranked with typo tolerance, country/region/field/level filters, quick filters, shareable URLs and pagination.
- Students can save universities, save searches, and compare up to 3 institutions side by side. Everything stays in the browser (`localStorage`), no account required.
- Data: `src/data/universities.json` (merged directory), `src/data/universities-summary.ts` (counts/featured), `src/lib/university-search.ts` (search engine).
- Refresh the directory with:
  ```bash
  curl -L -o /tmp/world-universities.json \
    https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json
  UNIVERSITY_SOURCE=/tmp/world-universities.json node scripts/build-universities.mjs
  ```
- New directory entries carry `fields: ["Various"]` / `levels: ["Varies"]` until programme data is curated. Always verify details on the official university website.

## Brand & Theming
- Semantic light/dark tokens live in `src/app/globals.css` (blue `#2563EB`, violet `#7C3AED`, amber accent, deep indigo).
- Reusable vector brand marks (`InfoHubLogo`, `InfoHubMark`, `HeroBridgeIllustration`) live in `src/components/brand/`, with static SVG/icon assets in `public/images/infohub-logo.svg` and `src/app/icon.svg`.
- The header toggle cycles **System → Light → Dark**; the choice persists in `localStorage["infohub-theme"]` and defaults to the OS preference. A pre-paint script prevents theme flashes.
- Use semantic utilities (`bg-canvas`, `text-ink`, `bg-primary-soft`, `text-ink-on-soft`) instead of raw hex. See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) and ADR 002.

## Security
- See [SECURITY.md](SECURITY.md) for vulnerability reporting, GitHub branch/secret protection recommendations, and Supabase RLS / webhook security standards.

## Payments Webhook
- `/api/payments/webhook` requires `PAYMENTS_WEBHOOK_SECRET` and an `x-webhook-secret` header (constant-time comparison).
- Set `SUPABASE_SECRET_KEY` to reconcile `payment_transactions` with the service-role client (RLS-safe). Without it the route stays in explicit sandbox mode.
- Responses: `503` unconfigured, `401` bad secret, `400` bad payload, `404` unknown idempotency key, `200` reconciled.

## Database Migrations (Supabase SQL Editor)
Apply migrations in order from `supabase/migrations/`:
1. `001_initial_schema.sql` — Central accounts, 13 RBAC roles, parent-student links, tutor profiles, LMS gating, Opportunity Champions, Host Families, audit logs
2. `002_tutor_marketplace.sql` — Availability, double-booking exclusion constraint, attendance, completed-lesson-only reviews
3. `003_payments_and_rewards.sql` — EcoCash payout destinations, idempotent transactions (`$0` Info Hub fee), duplicate-proof Rewards ledger
4. `004_lms_and_parent_portal.sql` — Paid mentorship lessons, versioned assignment submissions, certificates
5. `005_champions_donors_hosts.sql` — School activity reports, anonymised donor commitments, Host Families verifications & safeguarding incidents
6. `006_production_hardening.sql` — Profile/role bootstrap, contact enquiries, tutor booking/review/attendance policies, LMS submissions, portal write paths, public-safe views, seed content
7. `007_seed_constraints.sql` — Host/coordinator uniqueness + indexes
8. `008_read_policies.sql` — Student enrolment + champion profile reads
9. `009_parent_view.sql` — Safe linked-student view
10. `010_lesson_participants.sql` — Safe classroom participant names
11. `011_fix_award_reward.sql` — Reward RPC fix
12. `012_admin_and_account_lifecycle.sql` — Admin read/write policies, parent-link requests, tutor availability writes, audit logs, finance views

## Known Limitations
- Real iOS Safari / Android Chrome device testing is still recommended; QA used Chrome desktop + mobile/tablet emulation.
- Jitsi's embedded UI keeps its own theme; only the surrounding frame follows the site theme.
- Dark mode requires JavaScript; without it the site renders the light theme.
- Google Fonts are fetched at build time; offline builds fall back to system fonts.
- EcoCash merchant API access is still approval-gated.
- Email delivery is optional; without Resend, enquiries are saved but no notification email is sent.
- Demo accounts must never be seeded into production.
- Live EcoCash collection/payout and student checkout remain deferred until
  merchant approval; bookings are free during the pilot.
- In-app/email notifications beyond the optional enquiry email, analytics,
  tutor review replies and calendar integration are future work.

## Planning & Progress Tracking (Zero-Context-Bloat)
- [docs/progress.json](docs/progress.json) — Machine-readable phase tracker
- [docs/ROADMAP.md](docs/ROADMAP.md) — High-level phase index
- [docs/phases/](docs/phases/) — Per-phase specifications (open only the active phase)
- [docs/adr/001-tech-stack-and-free-tier.md](docs/adr/001-tech-stack-and-free-tier.md) — Architecture decisions
- [docs/adr/002-blue-purple-brand-system-and-dark-mode.md](docs/adr/002-blue-purple-brand-system-and-dark-mode.md) — Blue/purple brand + theming decisions
- [CONTRIBUTING.md](CONTRIBUTING.md) — Contributor workflow & Blue/Purple design system

## Quality Checks
```bash
npm run lint
npx tsc --noEmit
npm run check:contrast
npm run build
```
