# Phase 2: Auth, RBAC, Central Database & Role Dashboards

**Goal:** Establish the central Supabase (Free Tier) PostgreSQL schema, Row-Level Security (RLS) for minor/safeguarding protection, multi-role authentication, and the unified `/dashboard` shell.

## Tasks
- [x] Install `@supabase/supabase-js` and `@supabase/ssr`
- [x] Author `supabase/migrations/001_initial_schema.sql` with central accounts, multi-role RBAC, parent-student links, tutor profiles, mentorship LMS gating, Opportunity Champions, Host Families, and audit logs
- [x] Add `.env.example` and `src/lib/supabase/{client,server}.ts` with graceful fallback when env vars are unset
- [x] Build `/login` and `/register` pages with role-aware onboarding
- [x] Build `/dashboard` unified role-switching workspace (Student, Tutor, Parent, Champion, Host, Admin)
- [x] Verify `npm run lint` and `npm run build` pass cleanly
