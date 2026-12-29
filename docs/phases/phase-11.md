# Phase 11: Production Launch Pack — Admin Console, Account Lifecycle, Onboarding & Compliance

**Status:** Done
**Depends on:** Phase 10 and production-hardening migrations `006`–`011`
**Tracker:** `docs/progress.json`

## Goal

Make the platform operable as a real service. The data layer is already live; this
phase adds the missing **operations surface** (admin approvals), the **account
lifecycle** (confirm, reset, edit, delete), **self-service onboarding** (tutors),
**consent workflows** (parent links), **LMS enrolment activation**, and
**legal/compliance pages**.

Live EcoCash charging remains deferred until merchant approval. Bookings stay
free during the pilot; the payment webhook and finance views remain available.

## 1. Admin console (`/admin`)

Role-gated by active admin roles (`admin_content`, `admin_programme`,
`admin_tutor_verification`, `admin_finance`, `super_admin`). Unauthenticated or
non-admin users get a 404-style "restricted" page, never the data.

- [x] Admin sign-in redirects to `/admin`; an Admin link appears in the header and
      dashboard only for active admin roles (hidden from everyone else).
- [x] `/admin` overview with live counts (pending roles, tutors, champions,
      hosts, donors, referrals, enquiries, active enrolments).
- [x] **Roles** — activate / suspend / revoke `user_roles`; super-admin only.
- [x] **Tutors** — review pending tutor profiles, verify/reject/suspend, toggle
      accepting bookings (`admin_tutor_verification`, `super_admin`).
- [x] **Champions** — approve/suspend champion profiles (`admin_programme`).
- [x] **Hosts** — approve/reject host profiles and coordinators; private
      addresses visible only to admins (`admin_programme`).
- [x] **Donors** — verify/unverify donor profiles (`admin_finance`).
- [x] **Referrals** — move submitted → under review → verified/matched/declined
      so verified cases appear in the donor portal (`admin_programme`).
- [x] **Enquiries** — read contact enquiries and mark in progress/closed
      (`admin_content`).
- [x] **LMS** — activate/revoke paid enrolments and toggle payment verification
      (`admin_programme`).
- [x] **Parent links** — approve/reject consent-gated parent link requests.
- [x] **Payments** — read-only transaction view for finance admins.
- [x] Every admin mutation writes an `audit_logs` row.
- [x] `scripts/grant-role.mjs <email> <role>` for the first super-admin;
      `demo.admin@infohubzim.test` seeded locally.

## 2. Account lifecycle

- [x] `/forgot-password` — sends a Supabase reset email via
      `resetPasswordForEmail`, redirecting through `/auth/callback`.
- [x] `/auth/callback` route — handles PKCE `code` and `token_hash` links,
      establishes the session, then redirects to a safe `next` path.
- [x] `/account/update-password` — sets a new password after recovery.
- [x] `/account` — edit profile (name, city, province, mobile), change password,
      sign out, delete account.
- [x] Registration passes `emailRedirectTo` to the callback so production email
      confirmation lands signed-in.
- [x] Account deletion uses the service-role admin API after an explicit typed
      confirmation. Deletion is blocked with a friendly message when financial
      records or tutor bookings would violate `ON DELETE RESTRICT`.

## 3. Tutor onboarding (`/portal/tutor`)

- [x] Signed-in tutor-role users can create/edit their `tutor_profiles`
      (subjects, curricula, levels, rate, bio, qualifications).
- [x] Availability editor writes `tutor_availability` rows.
- [x] EcoCash payout destination form writes `tutor_payout_destinations`.
- [x] Shows verification status (`pending` / `verified` / `rejected`) and what
      the admin still needs to approve.
- [x] New profiles are `pending`; only verified tutors appear in the public
      marketplace. Admin console verifies them.

## 4. Parent–student linking

- [x] New `parent_link_requests` table (parent, student email, relationship,
      status, admin notes) with RLS.
- [x] Parent portal form submits a request; parent sees pending/approved state.
- [x] Admin console approves by resolving the student email and inserting a
      consent-verified `parent_student_links` row.
- [x] No student email or profile is exposed to the parent before approval.

## 5. LMS enrolment activation

- [x] Admin console lists enrolments and creates/activates/revokes them by
      student email + programme after offline payment verification.
- [x] Students without an active paid enrolment keep the locked portal.
- [x] Activated students immediately see modules/lessons/assignments.

## 6. Legal, compliance & trust

- [x] `/privacy`, `/terms`, `/safeguarding` content pages with metadata,
      canonical URLs, JSON-LD and footer links.
- [x] Sitemap includes the new public policy pages.
- [x] Account deletion/data export guidance on `/account`.
- [x] Footer links to privacy, terms and safeguarding.

## 7. Database & security (migration `012`)

- [x] Admin read/update policies for roles, profiles, tutors, availability,
      champions, hosts/coordinators, donors, referrals, enquiries, enrolments,
      parent links and payments.
- [x] `parent_link_requests` table + policies.
- [x] Tutor availability write policies (owner + admin).
- [x] Audit-log insert/select policies for admins.
- [x] `tutor_payout_destinations` admin read for finance.
- [x] No policy may expose private host addresses, student emails or donor
      identities to non-admins.

## 8. Verification

- [x] `npm run lint`, `npx tsc --noEmit`, `npm run check:contrast`,
      `npm run build` clean.
- [x] Admin console: role activation, tutor verification, champion/host/donor
      approval, referral verification, enquiry status, LMS activation, parent
      link approval, finance view.
- [x] Auth: forgot password → callback → update password; profile edit;
      disposable account deletion.
- [x] Tutor onboarding: create profile + availability → admin verifies →
      appears in marketplace → booking works.
- [x] Parent link: request → admin approval → linked student data appears.
- [x] LMS activation: admin activates → student sees modules → submits.
- [x] Legal pages render, are indexable and in the sitemap.
- [x] Existing public, university, booking, portal and webhook suites still pass.

## 9. Deferred (documented)

- Live EcoCash collection/payout API calls (merchant approval pending).
- Student-facing checkout/payment initiation; bookings stay free during pilot.
- In-app/email notifications beyond the optional Resend enquiry notification.
- Admin analytics, tutor review replies, calendar integration.

## File map

- `supabase/migrations/012_admin_and_account_lifecycle.sql`
- `src/lib/auth/admin.ts` — role guards for admin routes/actions
- `src/lib/data/admin.ts` — admin overview and queues
- `src/app/actions/admin.ts` — admin mutations
- `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, and tab pages
- `src/app/forgot-password/page.tsx`, `src/app/auth/callback/route.ts`,
  `src/app/account/page.tsx`, `src/app/account/update-password/page.tsx`
- `src/app/actions/account.ts`
- `src/app/portal/tutor/page.tsx`, `src/components/portal/TutorOnboardingView.tsx`
- `src/app/actions/tutor.ts`
- `src/app/actions/parent.ts`, parent-link request UI
- `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`,
  `src/app/safeguarding/page.tsx`
- `scripts/grant-role.mjs`, seed updates
- `src/components/layout/SiteFooter.tsx`, `src/app/sitemap.ts`

## Verification (29 December 2026)

- `npm run lint`, `npx tsc --noEmit`, `npm run check:contrast`, `npm run build` — clean.
- Admin console E2E: role activation, tutor verification, host approval, donor verification, referral verification, enquiry status, LMS activation, parent-link approval, finance view and audit-log writes — all pass.
- Auth lifecycle: profile edit, recovery link → `/auth/callback` → password update, and disposable-account deletion — all pass.
- Tutor onboarding: profile, availability and payout destination save; the admin verifies the tutor; the verified tutor appears in the marketplace — pass.
- Parent link: seeded request approved; the parent then sees the second linked student — pass.
- Legal pages render with canonicals, are in the sitemap, and private routes are disallowed in `robots.txt`.
- Regression: public routes, student dashboard/LMS, tutor marketplace, admin overview/queues/payments — pass.
- Admin entry: admin sign-in lands on `/admin`, the header/dashboard Admin link is
  visible to admins and absent for students/signed-out visitors; `/admin` is
  restricted server-side — pass.
- Test-harness note: two admin overview assertions were case-sensitive against CSS-uppercased labels (`PENDING ROLES`); the rendered labels are correct.

## Deferred after this phase

- Live EcoCash collection/payout API calls (merchant approval pending).
- Student-facing checkout/payment initiation; bookings remain free during the pilot.
- In-app/email notifications beyond the optional Resend enquiry notification.
- Admin analytics, tutor review replies and calendar integration.
