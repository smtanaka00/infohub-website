# Info Hub Zimbabwe — Owner Playbook

A plain-language map of how the site works, every user journey end to end, how to demo it,
how to run day-to-day operations, and a detailed walkthrough of the admin console.

> **Shareable PDF edition:** See [`docs/InfoHub-Owner-Playbook.pdf`](InfoHub-Owner-Playbook.pdf)
> for the formatted, printable version with live screenshots of every key page, portal, and
> admin screen.

**Audience:** the owner/operator (non-technical reading is fine; code references are included
for maintenance).
**Last verified:** 29 December 2026 — against migrations `001`–`012`.

### Contents

1. [What you have, in one page](#1-what-you-have-in-one-page) (including architecture map & glossary)
2. [Run it locally (for demos)](#2-run-it-locally-for-demos)
3. [Routes at a glance](#3-routes-at-a-glance)
4. [Roles and what each one can do](#4-roles-and-what-each-one-can-do)
5. [End-to-end user journeys](#5-end-to-end-user-journeys)
6. [The admin console (`/admin`)](#6-the-admin-console-admin) (including staff delegation guide)
7. [Owner operating cadence (daily / weekly)](#7-owner-operating-cadence-daily--weekly)
8. [Public-site demo route (5 minutes)](#8-public-site-demo-route-5-minutes)
9. [What is real vs. pilot](#9-what-is-real-vs-pilot-say-this-honestly-in-demos)
10. [Troubleshooting & operations](#10-troubleshooting--operations)
11. [Where things live (maintenance map)](#11-where-things-live-maintenance-map)

---

## 1. What you have, in one page

Info Hub is one Next.js app with four layers of surface area:

| Layer | What it is | Who uses it |
| :-- | :-- | :-- |
| **Public website** | Marketing, opportunities, universities, resources, tutor marketplace, mentorship info, events, stories, host families, champions, rewards, legal pages, contact | Anyone, no login |
| **Auth & account** | Register, sign in, password reset, profile, delete account | All members |
| **Role portals** | Dashboard, learning (LMS), parent, tutor onboarding, champions, host families, donors, classroom | Signed-in members with the matching role |
| **Admin console** | Approvals and operational queues | Staff with an active admin role |

### How the pieces connect

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. PUBLIC WEBSITE (no login)                                            │
│    Home · Services · Opportunities · Universities (5,356) · Tutor list  │
│    Mentorship · Host Families · Champions · Rewards · Contact form      │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Register / Sign In (/register, /login)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. CENTRAL ACCOUNT & ROLE PORTALS (Supabase Auth + PostgreSQL RLS)      │
│    /dashboard  ·  /portal/learning (LMS)  ·  /portal/parent             │
│    /portal/tutor  ·  /portal/champions  ·  /portal/host-families        │
│    /portal/donors  ·  /classroom/[roomId] (Jitsi video)                 │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Approvals, verifications & queues
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3. ADMIN CONSOLE (/admin — staff only, every action logged)             │
│    Overview · Roles · Tutors · Champions · Hosts · Referrals            │
│    Parent links · LMS · Donors · Payments · Enquiries                   │
└─────────────────────────────────────────────────────────────────────────┘
```

**Key operating facts**

- Content pages (opportunities, universities, resources, events, stories, services) are
  **static data files** — they do not need a database and cannot be edited from the admin
  console yet.
- Anything involving people (accounts, bookings, LMS, referrals, hosts, donors, enquiries)
  is **live Supabase/PostgreSQL** with row-level security.
- **No money changes hands in the app yet.** Bookings are created `confirmed` at $0
  commission during the pilot; EcoCash collection/payout is sandbox-only and awaiting
  merchant approval.
- If Supabase environment variables are missing, the site still renders but portals show
  preview/locked states — useful for design review, not for demos of real data.

### Plain-language glossary

| Term | What it means for you as the owner |
| :-- | :-- |
| **Supabase / PostgreSQL** | Your cloud database and login system. It stores every account, booking, referral, and enquiry. |
| **RLS (Row-Level Security)** | Database-level privacy rules. Even if someone guesses a URL, the database refuses to show another student's grades or a host's private address. |
| **Pilot mode** | Live accounts and bookings work end to end, but lesson fees and commissions are `$0` while EcoCash merchant approval is pending. |
| **LMS (Learning Management System)** | The paid mentorship portal (`/portal/learning`) with modules, worksheets, assignment uploads, and completion certificates. |
| **Room token (`roomId`)** | A unique, private code generated for each booked lesson so only that student and tutor can open the `/classroom/...` video room. |
| **Seed data** | Sample demo accounts, tutors, lessons, and referrals loaded locally (`scripts/seed.mjs`) for demonstrations. Never run on the live production site. |
| **Idempotent** | Safe to run twice without creating duplicates (for example, completing a lesson awards 10 reward points only once). |
| **Webhook** | An automated notification URL (`/api/payments/webhook`) that a payment provider calls when a payment succeeds. |

---

## 2. Run it locally (for demos)

```bash
nvm use                 # Node 22 (Next.js 16 requires >= 20.9)
npm install
cp .env.example .env.local
npx supabase start
npx supabase migration up     # applies 001–012
node scripts/seed.mjs         # demo accounts + real tutors + LMS/referral/host data
npm run dev                   # http://localhost:3000
```

`scripts/seed.mjs` is idempotent, reads the local service-role key from `npx supabase status`,
and refuses to touch a non-local database unless `SEED_ALLOW_REMOTE=1`. **Never seed
production.**

### Demo accounts (all use password `InfoHubDemo!2026`)

| Account | Role | What it demonstrates |
| :-- | :-- | :-- |
| `demo.student@infohubzim.test` | student (active) | Paid LMS enrolment, lessons, rewards |
| `demo.student2@infohubzim.test` | student (active) | **No** enrolment — perfect for the LMS-activation demo |
| `demo.parent@infohubzim.test` | parent (active) | Linked student + one pending link request |
| `demo.champion@infohubzim.test` | champion (approved) | Referrals and activity reports |
| `demo.host@infohubzim.test` | host (approved) | Approved host profile |
| `demo.donor@infohubzim.test` | donor (verified) | Anonymised cases + a commitment |
| `demo.admin@infohubzim.test` | super_admin | The full admin console |
| `demo.pendingtutor@infohubzim.test` | tutor (pending) | Tutor verification queue |
| `demo.pendinghost@infohubzim.test` | host (pending) | Host approval queue |
| `demo.pendingdonor@infohubzim.test` | donor (pending) | Donor verification queue |
| `tutor.farai@infohubzim.test` (+3) | tutor (verified) | Marketplace listings with availability |

### Bootstrapping a real administrator

The account must already exist in Supabase Auth (register normally), then:

```bash
node scripts/grant-role.mjs admin@yourdomain.com super_admin
```

After that, all role changes are made inside `/admin/roles`. From then on, signing in with
that account takes you straight to `/admin`, and an **Admin** button appears in the site
header for you alone.

---

## 3. Routes at a glance

**Public** — `/` `/opportunities` `/universities` `/resources` `/tutor` `/mentorship`
`/services` `/events` `/stories` `/about` `/contact` `/host-families` `/champions`
`/rewards` `/privacy` `/terms` `/safeguarding`

**Auth/account** — `/register` `/login` `/forgot-password` `/account`
`/account/update-password` `/auth/callback`

**Member workspaces** — `/dashboard` `/portal/learning` `/portal/parent` `/portal/tutor`
`/portal/champions` `/portal/host-families` `/portal/donors` `/classroom/[roomToken]`

**Admin** — `/admin` `/admin/roles` `/admin/tutors` `/admin/champions` `/admin/hosts`
`/admin/referrals` `/admin/parent-links` `/admin/lms` `/admin/donors` `/admin/payments`
`/admin/enquiries`

**API** — `POST /api/payments/webhook` (secret-header protected, reconciles pre-existing
payment rows only)

Everything under `/admin`, `/portal`, `/dashboard`, `/classroom`, `/account`, `/auth` and
`/api` is excluded from search engines via `robots.ts`.

---

## 4. Roles and what each one can do

Thirteen roles exist. Only **seven** can be chosen at signup.

| Role | Self-signup? | Status after signup | Home | Admin tab that manages it |
| :-- | :-- | :-- | :-- | :-- |
| `student` | Yes | **active immediately** | `/dashboard`, `/portal/learning`, `/classroom/...` | — |
| `parent` | Yes | **active immediately** | `/portal/parent`, `/portal/learning` | `/admin/parent-links` (links) |
| `tutor` | Yes | pending | `/portal/tutor`, `/tutor`, classroom | `/admin/tutors` |
| `champion` | Yes | pending | `/portal/champions` | `/admin/champions` |
| `host_individual` | Yes | pending | `/portal/host-families` | `/admin/hosts` |
| `host_institution` | Yes | pending | `/portal/host-families` | `/admin/hosts` |
| `coordinator` | Yes | pending | `/portal/host-families` | `/admin/hosts` |
| `donor` | **No** | — (created on first commitment, unverified) | `/portal/donors` | `/admin/donors` |
| `admin_content` | **No** | — | `/admin` + Enquiries | `/admin/roles` (super admin) |
| `admin_programme` | **No** | — | `/admin` + 5 programme tabs | `/admin/roles` |
| `admin_tutor_verification` | **No** | — | `/admin` + Tutors | `/admin/roles` |
| `admin_finance` | **No** | — | `/admin` + Donors/Payments | `/admin/roles` |
| `super_admin` | **No** | — | **everything** | `/admin/roles` |

A database trigger (`handle_new_user`, migration `006`) creates the profile and the role row
on signup. Admin and donor roles can never be self-assigned. One account can hold several
roles; the dashboard and header portal links adapt to active roles.

**Important:** role *status* matters for access. Only `active` roles unlock admin access and
normal workspace links. `pending`, `suspended` and `revoked` do not. However, pending
self-service roles (`tutor`, `champion`, host roles, `coordinator`) still get a
**"Complete … setup"** link on the dashboard and can open their onboarding portal; their
public listing or approval waits until an admin activates/verifies them. Champion and host
portals are role-gated (champion role; host/coordinator/student role), so unrelated accounts
see a registration card instead of the forms.

### Registration routing

Signup is four fields (name, role, email, password) and then goes straight to the right
place — no generic dashboard dead-end:

| Role chosen | Lands on |
| :-- | :-- |
| Student / Parent | `/dashboard` |
| Tutor | `/portal/tutor` (profile → availability → payout) |
| Champion (teacher) | `/portal/champions` (school details → first referral) |
| Individual / Institutional Host, Coordinator | `/portal/host-families` (matching pathway) |

If email confirmation is enabled, the confirmation link carries the same destination through
`/auth/callback`, so the member arrives at their setup after confirming. Signing in later as
an **admin** goes straight to `/admin` (see §6.1).

---

## 5. End-to-end user journeys

### 5.1 Visitor → enquiry (the conversion path)

Every public CTA — "Get Started", "Book a Consultation", "Register Interest", "Enquire to
Enrol", "Volunteer as a Champion" — lands on `/contact`.

1. Visitor fills **Full Name**, **Email or WhatsApp Number**, **Pathway / Enquiry Type**
   (6 options), **How can we help?** (max 4,000 chars).
2. `submitContact` validates lengths, whitelists the topic, and inserts a row into
   `contact_enquiries` (status `new`).
3. If `RESEND_API_KEY` is set, a best-effort email goes to `CONTACT_NOTIFICATION_EMAIL`
   (default `info@infohubzim.org`). The database row is the source of truth either way.
4. Admin sees it in **`/admin/enquiries`** and moves it to *in progress* → *closed*.

**Demo note:** the form deliberately accepts WhatsApp numbers, so there is no email-format
validation. There is no CAPTCHA or rate limit yet.

---

### 5.2 Student journey (the flagship demo)

```
Register (Student) → Dashboard → Tutor Marketplace → Book lesson → Classroom
→ Attendance check-in → Mark complete → +10 rewards points → Leave a review
```

1. **Register** at `/register`: full name, role *Student*, email, password (min 8). Student
   role is active immediately (email confirmation may still be required depending on the
   Supabase project's auth settings).
2. **`/dashboard`** shows rewards total, completed lessons, active enrolments, pending roles,
   upcoming/recent lessons (with an **Enter** button into the classroom), and role links.
3. **`/tutor`** lists verified tutors only. Filters: text, curriculum, subject, max hourly
   rate. **Book Lesson** opens a modal:
   - choose subject, curriculum, weekly slot, individual/group;
   - fee summary shows `$X lesson fee` and `$0.00 (0%)` Info Hub commission;
   - signed-out visitors can pick a slot but must sign in to confirm.
4. Confirming calls `createBooking` → inserts `lesson_bookings` (+ a `lesson_attendance`
   row) with a unique `room_token`. Double-booking is blocked by a database exclusion
   constraint; a clash returns "Someone just booked that slot."
5. **`/classroom/{roomToken}`** — only the student and tutor can enter. It embeds a Jitsi
   room derived from the token.
   - **Record Attendance Check-In** → attendance `present`, timestamp per role.
   - **Confirm Lesson Completed** → booking `completed`, duration recorded, and the
     `award_reward` RPC credits **10 points** once (idempotent).
   - **Lesson Review** opens for the student only after completion: 1–5 stars + optional
     comment → `tutor_reviews`.
6. **`/rewards`** shows the signed-in balance and last six transactions. **`/dashboard`**
   shows the true lifetime total.

**Demo caveat:** with a seeded local database this works end to end. Against a DB with no
tutor profiles, the marketplace shows the four static demo tutors and booking will fail with
"This tutor is no longer available." Seed before demoing bookings.

---

### 5.3 Tutor journey

```
Register (Tutor, pending) → /portal/tutor → profile + availability + payout
→ admin verifies → appears in marketplace → receives bookings
```

1. Register with role *Tutor*. The role is **pending** — they can still onboard but cannot be
   booked.
2. `/portal/tutor` (tutor role required) has three sections:
   - **Profile** — subjects, curricula, academic levels, hourly rate (USD), bio,
     qualifications. Saving creates `tutor_profiles` with `verification_status = pending`.
   - **Weekly availability** — up to 20 day/time slots, written to `tutor_availability`
     (replaces the old set).
   - **Payout destination** — EcoCash USD wallet number + account holder →
     `tutor_payout_destinations` (verified later by finance; no live payout).
3. The page shows verification status and what is still pending.
4. Admin verifies in **`/admin/tutors`** → `verified` + `verified_at/by`. Only verified
   tutors appear in `tutor_directory` and therefore on `/tutor`.
5. Admin can **pause/resume bookings** without unverifying.

---

### 5.4 Parent journey

```
Register (Parent, active) → /portal/parent → request link by student email
→ admin approves → consented student data appears
```

1. `/portal/parent` shows feature cards when signed out and a link-request form when signed
   in with an active parent role.
2. The parent submits the **student's account email** + relationship →
   `parent_link_requests` (status `pending`). Duplicate requests are blocked.
3. Admin reviews in **`/admin/parent-links`**:
   - **Approve** resolves the student email and creates a consent-verified
     `parent_student_links` row (`can_view_bookings`, `can_view_progress` true), then marks
     the request approved.
   - **Reject** records an optional reason.
4. The parent dashboard then shows linked students, rewards per student, lessons with
   attendance/completion, and request history. Private student↔mentor messages are never
   exposed.

---

### 5.5 Mentorship / LMS journey (paid cohort)

```
Mentorship page → enquiry → offline payment → admin activates enrolment
→ student sees modules/lessons/assignments → submits → feedback/certificate
```

1. `/mentorship` explains the five cohorts and the restricted portal. The CTA is
   **Enquire to Enrol → `/contact`** (choose the mentorship topic).
2. After offline payment is confirmed, an admin goes to **`/admin/lms`**, enters the
   **student email + programme**, and clicks **Activate enrolment**. This upserts
   `mentorship_enrollments` with `status = active` and `payment_verified = true`.
3. The student opens `/portal/learning`:
   - no enrolment → locked/preview state with a **Sign In** or **Enquire** path;
   - active enrolment → programme header, modules → lessons, assignments with due dates,
     version history and mentor feedback, and a certificate when issued.
4. Submitting an assignment (`submitAssignment`) inserts a new `lms_submissions` version.
   Resubmissions preserve prior versions and feedback. Grading/feedback is currently
   database-side (no mentor UI in the app).
5. Admin can **Revoke** an enrolment; access locks on the next request.

**Demo tip:** use `demo.student2@infohubzim.test` (no enrolment). Activate them in
`/admin/lms`, then sign in as that student and refresh `/portal/learning`.

---

### 5.6 Opportunity Champion journey

```
Register (Champion, pending) → /portal/champions → submit confidential referral
→ admin verifies → case appears anonymously to donors
```

1. `/portal/champions` has two tabs: **Confidential referral** and **School activity
   report**.
2. A referral requires school, province, district, position, academic level, assistance
   category, estimated USD amount, need summary, student/guardian consent, and safeguarding
   agreement. Submitting creates/updates the champion profile (status `pending`) and inserts
   `student_referrals` (status `submitted`) with a `REF-ZW-####` code.
3. Activity reports record title, date, students reached and topics.
4. Admin reviews in **`/admin/champions`** (approve/suspend the champion) and
   **`/admin/referrals`** (under review → verified → matched, or declined). Only **verified**
   referrals surface in the donor portal, anonymised.

---

### 5.7 Host Families journey

```
/host-families → /portal/host-families → choose one of 4 pathways → admin review
```

| Pathway | Writes | Admin action |
| :-- | :-- | :-- |
| Individual / family host | `host_profiles` (category `individual_family`, fee 0, pending) | `/admin/hosts` approve/reject/suspend |
| Church / institutional host | `host_profiles` (category `church_institution`, pending) | `/admin/hosts` approve/reject/suspend |
| Volunteer coordinator | `host_coordinators` (pending) | `/admin/hosts` approve/suspend |
| Student accommodation request | `accommodation_requests` (submitted) | No matching UI yet — manage in DB |

All host pathways require a free-hosting confirmation; host/institution paths also require a
private address, accommodation type, capacity (1–20) and the safeguarding agreement. Student
requests require purpose, arrival/departure dates, and guardian consent for minors.
Addresses are only visible to programme admins in the console and are never published.

---

### 5.8 Donor journey

Donor is **not** a signup option. A donor profile is created automatically on the first
commitment attempt and starts **unverified**.

1. `/portal/donors` lists anonymised verified cases (no student identity or school).
2. Signed-in visitor clicks **Commit support** and enters an amount.
3. If no donor profile exists, one is created (unverified) and the action returns
   "pending verification". Finance admin verifies in **`/admin/donors`**.
4. Once verified, the commitment is written to `donor_commitments` (status `committed`).

---

### 5.9 Account lifecycle

The account page is reachable from the **header** (your initial/first name) and the
**"Manage account"** button on the dashboard.

- **Forgot password** → `/forgot-password` sends a Supabase recovery email that lands on
  `/auth/callback` → `/account/update-password`.
- **Profile** (`/account`) — full name, city, province, mobile.
- **Password change** — min 8 characters, confirmation must match.
- **Delete account** — only for accounts whose active roles are exclusively
  `student`/`parent`, with no payment rows and no confirmed bookings. Requires typing
  `DELETE`; deletion uses the service-role admin API. Everyone else is told to email
  `info@infohubzim.org`.

---

## 6. The admin console (`/admin`)

### 6.1 How access works

- **Signing in as an admin lands you in `/admin` automatically** — no URL typing. After
  sign-in the login page checks the account's active roles and redirects admins there;
  everyone else goes to `/dashboard`.
- Once signed in, an **Admin** button appears in the site header (desktop and mobile menu)
  for admin accounts only, plus an **Admin Console** link on the dashboard. Everyone else
  sees neither. The header link re-checks on every navigation, so it appears immediately
  after login and disappears after sign-out.
- `src/app/admin/layout.tsx` calls `getAdminUser()` on every request. It returns a user only
  if they hold an **active** admin role (`admin_content`, `admin_programme`,
  `admin_tutor_verification`, `admin_finance`, `super_admin`).
- No active admin role → a single "Admin access required" card with **Sign In** and
  **Back to Dashboard**. No admin data is rendered or queried for that user.
- Each tab re-checks its own role and shows a restricted card if the role is missing.
- Every mutation goes through one server action, `adminUpdate` (`src/app/actions/admin.ts`),
  which **re-checks the role server-side**, then writes an `audit_logs` row.
- PostgreSQL RLS independently enforces the same boundaries — the UI is convenience, the
  database is the authority.
- Navigation is built per role, so a finance admin literally does not see the Tutors tab.

### 6.2 Tab-by-tab reference

Every admin queue is responsive: on phones, tablets and small laptops each row becomes a labelled card
(no left-to-right scrolling), while desktop keeps the compact table. The tab bar wraps onto
multiple lines instead of scrolling sideways.

#### Overview — `/admin`

- Count cards for the queues your role can see: pending roles; tutors awaiting review;
  champions, hosts, referrals, parent links, active enrolments (programme); donors awaiting
  verification and payment transactions (finance); new enquiries (content).
- "Needs attention" list surfaces pending roles, pending tutors, referrals to review and new
  enquiries (each links to its tab).
- "Role coverage" shows your own active admin roles.
- Read-only; no mutations.

#### Roles — `/admin/roles` (super_admin only)

- Table of `user_roles`: user name/email, role, status, actions.
- Actions: **Activate**, **Suspend**, **Revoke**.
- This is where you approve a pending tutor/champion/host/coordinator role, and where you
  grant/remove administrator roles.
- Loads the 200 most recent role rows, pending sorted first.
- Demo: register a new tutor account, then activate the pending `tutor` row here.

#### Tutors — `/admin/tutors` (tutor-verification admin)

- Shows name/email/location, subjects + curricula, hourly rate, status, booking state.
- Actions: **Verify**, **Reject**, **Suspend** (only when verified), **Pause bookings /
  Resume bookings**.
- Verifying sets `verified_at` and `verified_by`; only verified tutors enter the public
  directory.
- Demo: verify `demo.pendingtutor@infohubzim.test`, then refresh `/tutor`.

#### Champions — `/admin/champions` (programme admin)

- School, district/province, position, status.
- Actions: **Approve**, **Suspend**.
- Approval lets the champion's referrals proceed into donor matching.

#### Hosts — `/admin/hosts` (programme admin)

- Hosts table: name/email, category/organisation, city/province, **private address**,
  capacity/accommodation type, status.
- Actions: **Approve**, **Reject**, **Suspend**.
- Second section: volunteer coordinators with **Approve**/**Suspend**.
- Demo: approve `demo.pendinghost@infohubzim.test`.

#### Referrals — `/admin/referrals` (programme admin)

- Reference code, school/level, assistance category, estimated amount, status.
- Actions: **Under review**, **Verify**, **Mark matched**, **Decline**.
- Only verified referrals appear (anonymised) in the donor portal. Never share identities
  with donors.

#### Parent links — `/admin/parent-links` (programme admin)

- Each request shows parent name/email, target student email, relationship, status, notes.
- Actions: **Approve link** or **Reject** with an optional reason.
- Approval resolves the student email, creates the consent-verified link, and exposes
  consented schedules/attendance/rewards.
- Demo: the seed includes a pending link request from `demo.parent@infohubzim.test`.

#### LMS — `/admin/lms` (programme admin)

- **Activate a paid enrolment**: student email + active programme → upsert enrolment
  `active` + `payment_verified`.
- Enrolments table with student, programme, status, payment verification, **Revoke**.
- Demo: activate `demo.student2@infohubzim.test`, then sign in as them and open
  `/portal/learning`.

#### Donors — `/admin/donors` (finance admin)

- Donor organisation/name, account, status.
- Actions: **Verify donor**, **Remove verification**.
- Demo: verify `demo.pendingdonor@infohubzim.test`.

#### Payments — `/admin/payments` (finance admin)

- Read-only reconciliation: student, tutor, lesson fee, charged, status, provider reference.
- Empty until a payment layer writes rows; EcoCash collection/payout is not live.

#### Enquiries — `/admin/enquiries` (content admin)

- Full message, contact, topic, timestamp (Africa/Harare), status.
- Actions: **In progress**, **Close**. The seed includes a demo enquiry.

### 6.3 Admin permissions matrix

| Tab | content | programme | tutor_verification | finance | super |
| :-- | :-: | :-: | :-: | :-: | :-: |
| Overview | ✓ | ✓ | ✓ | ✓ | ✓ |
| Roles | – | – | – | – | ✓ |
| Tutors | – | – | ✓ | – | ✓ |
| Champions | – | ✓ | – | – | ✓ |
| Hosts | – | ✓ | – | – | ✓ |
| Referrals | – | ✓ | – | – | ✓ |
| Parent links | – | ✓ | – | – | ✓ |
| LMS | – | ✓ | – | – | ✓ |
| Donors | – | – | – | ✓ | ✓ |
| Payments | – | – | – | ✓ | ✓ |
| Enquiries | ✓ | – | – | – | ✓ |

**Staff delegation guide (who to grant which admin role):**

- **Co-owner / Technical Lead (`super_admin`)** — full access to all queues and `/admin/roles` to promote or suspend other staff.
- **Programme Coordinator (`admin_programme`)** — manages Champions, Hosts, Referrals, Parent Links, and LMS enrolments. Cannot see payment reconciliation or grant admin roles.
- **Tutor Quality Officer (`admin_tutor_verification`)** — verifies new tutors and pauses/resumes bookings.
- **Finance Officer (`admin_finance`)** — verifies donors and views payment reconciliation.
- **Support / Inbox Lead (`admin_content`)** — triages incoming `/contact` enquiries. Note: static content pages (opportunities, events, brochures) are still edited in code, not in `/admin`.

### 6.4 Audit trail

Every admin mutation inserts into `audit_logs`:

```
actor_id, action, target_table, target_id, metadata, created_at
```

Examples: `role_status_changed`, `tutor_verification_changed`,
`tutor_accepting_changed`, `champion_status_changed`, `host_verification_changed`,
`coordinator_status_changed`, `donor_verification_changed`, `referral_status_changed`,
`enquiry_status_changed`, `enrolment_status_changed`, `parent_link_reviewed`.

There is **no audit-log screen yet** — super admins read it in the Supabase Table Editor or
SQL. This is worth building before staff scale up.

### 6.5 Admin demo script (10–12 minutes)

1. Sign in as `demo.admin@infohubzim.test` — you land on `/admin` automatically, and the
   header now shows an **Admin** button.
2. Walk the overview counts and "Needs attention".
3. **Roles** → activate a pending role for a freshly registered account (or a seeded one).
4. **Tutors** → verify `demo.pendingtutor@infohubzim.test`; toggle *Pause bookings* and back.
5. **Hosts** → approve `demo.pendinghost@infohubzim.test`; point out the private address is
   admin-only.
6. **Donors** → verify `demo.pendingdonor@infohubzim.test`.
7. **Referrals** → move a submitted case to *Under review* → *Verify*; explain it now appears
   anonymously to donors.
8. **Parent links** → approve the seeded pending request; then sign in as
   `demo.parent@infohubzim.test` to show the linked student.
9. **LMS** → activate `demo.student2@infohubzim.test`; sign in as them and open
   `/portal/learning`.
10. **Enquiries** → mark the seeded enquiry *In progress*.
11. **Payments** → show the read-only reconciliation view and explain the pilot/payment
    status honestly.

---

## 7. Owner operating cadence (daily / weekly)

Once the site is live, use this routine to keep queues moving and learners unblocked:

### Daily check (5 minutes)
1. Open **`/admin`** and scan **Needs attention** and the count cards.
2. **`/admin/enquiries`** — reply to *new* enquiries via email or WhatsApp, then mark them *In progress* or *Closed*.
3. **`/admin/tutors`** & **`/admin/hosts`** — verify pending tutors and hosts (after off-platform ID/qualification/safeguarding checks) so they aren't stuck waiting.
4. **`/admin/parent-links`** — approve or reject pending parent–student link requests after confirming consent.

### Weekly check (15 minutes)
1. **`/admin/lms`** — activate enrolments for any mentorship students whose offline payment has cleared; revoke expired/refunded ones.
2. **`/admin/referrals`** & **`/admin/donors`** — move submitted champion referrals through *Under review* → *Verified* (so verified donors can see them anonymised) and verify vetted donors.
3. **`/admin/roles`** — audit any `pending` roles that have not been actioned.

### Before scaling / full commercial launch
- Complete EcoCash merchant approval and wire live payment creation into `/admin/payments` + `/api/payments/webhook`.
- Set `RESEND_API_KEY` so `/contact` enquiries also send email alerts to `CONTACT_NOTIFICATION_EMAIL`.
- Build an in-app audit-log viewer and content-editing screens (currently tracked as deferred in `docs/phases/phase-11.md`).

---

## 8. Public-site demo route (5 minutes)

1. **Home** — hero, the three rotating journey slides (Consult → Coaching → Discover), the
   six ecosystem cards.
2. **Services** — five consultancy offers, each with **Book a Consultation**.
3. **Opportunities** — filter by category/country/level/assistance; cards link to official
   sources.
4. **Universities** — 5,356 institutions; search, quick filters, save/compare (saved locally
   in the browser), shareable URL.
5. **Resources** — university search teaser, five official PDF brochures, study-guide cards
   (placeholders).
6. **Tutor** — verified listings, filters, booking modal (sign in to confirm).
7. **Mentorship** — cohorts and the restricted-LMS message.
8. **Host Families / Champions / Rewards** — programme pages and CTAs.
9. **Contact** — submit an enquiry, then show it arriving in `/admin/enquiries`.
10. **Footer** — legal pages, sitemap/SEO links.

---

## 9. What is real vs. pilot (say this honestly in demos)

| Area | State |
| :-- | :-- |
| Accounts, roles, portals, admin | Live (Supabase + RLS) |
| Tutor booking, classroom attendance, rewards, reviews | Live; **free during pilot** |
| EcoCash collection/payout | **Not live** — sandbox only, awaiting merchant approval |
| Payment webhook | Exists, reconciles existing rows only; nothing creates them yet |
| Opportunities | 9 static listings; 2 official links point back at the site |
| Universities | Generated static dataset (5,356); most lack programme detail |
| Resources study guides | Placeholder cards ("Phase 2") |
| Events & stories | 3 static items each; no RSVP or detail pages |
| LMS mentor grading/certificates | Data-driven; no mentor grading UI |
| Host placement/matching | Applications stored; matching is manual/DB |
| Audit log viewer | Not built (DB only) |
| Email notifications | Optional Resend for enquiries only |
| Classroom video | Public Jitsi room keyed by random token; no moderator/JWT |
| Header | Shows an Admin button only to admins; the general "Portal" link still goes to `/dashboard` |
| Rewards page | Shows the last 6 transactions only (dashboard shows the true total) |

**Known admin gaps to be aware of:** no screens yet for opportunities/events/brochure
editing (despite the content-admin role description), no payouts/refunds, no tutor-review
replies, no mentor grading, no host placement matching, no audit-log viewer. These are
tracked as deferred in `docs/phases/phase-11.md`.

---

## 10. Troubleshooting & operations

| Symptom | Likely cause | Fix |
| :-- | :-- | :-- |
| "This feature is not configured yet" | Supabase env vars missing | Set `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and `SUPABASE_SECRET_KEY` for trusted actions) |
| Signed in but `/admin` says access required | No **active** admin role | Check `user_roles`; grant with `scripts/grant-role.mjs` |
| Tutor not on `/tutor` | Profile not `verified`, or role not active | `/admin/tutors` verify; `/admin/roles` activate |
| "This tutor is no longer available" | Static fallback card with no DB profile | Seed the DB or verify a real tutor |
| LMS still locked | Enrolment not `active` **and** `payment_verified` | `/admin/lms` activate |
| Enquiry email never arrives | `RESEND_API_KEY` unset | Enquiries are still saved; check `/admin/enquiries` |
| Password reset link fails | Supabase redirect allow-list / site URL | Add `/auth/callback` to allowed redirects |
| Parent sees no student | Link not approved, or student email mismatch | `/admin/parent-links` approve |
| Donor cannot commit | Donor unverified | `/admin/donors` verify |
| Booking slot clash | Exclusion constraint fired | Pick another slot; expected behaviour |

### Production checklist (current)

1. Create the Supabase project and apply **migrations `001`–`012`** in order.
2. Set env vars from `.env.example`: Supabase URL/anon key, `SUPABASE_SECRET_KEY`,
   `PAYMENTS_WEBHOOK_SECRET`, and optionally Resend + Google verification.
3. Configure Supabase auth site URL + redirect allow-list (`/auth/callback`) and email
   confirmation.
4. Bootstrap the first super admin with `scripts/grant-role.mjs`.
5. Do **not** run `scripts/seed.mjs` against production.
6. Submit `https://infohubzim.org/sitemap.xml` in Search Console.

---

## 11. Where things live (maintenance map)

| Concern | File |
| :-- | :-- |
| Admin gating helpers | `src/lib/auth/admin.ts`, `src/lib/auth/session.ts` |
| Admin queries | `src/lib/data/admin.ts` |
| Admin mutations + audit | `src/app/actions/admin.ts` |
| Admin UI | `src/app/admin/**`, `src/components/admin/*` |
| Auth flows | `src/app/login`, `register`, `forgot-password`, `account`, `auth/callback` |
| Roles catalogue | `src/lib/auth/roles.ts` |
| Bookings/classroom/rewards | `src/app/actions/booking.ts`, `src/components/classroom/*` |
| Tutor marketplace | `src/components/tutor/TutorMarketplace.tsx`, `src/lib/data/tutors.ts` |
| Portals | `src/app/portal/**`, `src/components/portal/*`, `src/lib/data/*` |
| Schema/RLS | `supabase/migrations/001`–`012` |
| Demo data | `scripts/seed.mjs` |
| Bootstrap admin | `scripts/grant-role.mjs` |
| Design/roadmap context | `docs/DESIGN_SYSTEM.md`, `docs/ROADMAP.md`, `docs/phases/*` |

---

*This playbook describes behaviour as implemented in the repository on 29 December 2026.
If a flow changes, update the relevant section and the "Last verified" date.*
