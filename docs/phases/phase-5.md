# Phase 5: Paid Mentorship LMS & Parent/Guardian Dashboard

**Goal:** Deliver the gated Student Learning Portal (modules, versioned assignment submissions, mentor feedback, certificates) restricted to active paid mentorship participants, plus the consent-gated Parent/Guardian Dashboard.

## Tasks
- [x] Author `supabase/migrations/004_lms_and_parent_portal.sql` (lessons, assignments, versioned submissions, certificates, strict paid-enrolment RLS)
- [x] Build `/portal/learning` with interactive module explorer, assignment submission versioning, and enrolment gate
- [x] Build `/portal/parent` with consent-gated student progress, schedule & attendance view (private student-mentor chats excluded)
- [x] Verify `npm run lint` and `npm run build` pass cleanly
