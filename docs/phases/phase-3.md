# Phase 3: Info Hub Tutor Marketplace & Embedded Video

**Goal:** Deliver the interactive 0%-commission Tutor Marketplace with curriculum/subject search, double-booking prevention, booking-linked embedded video classrooms (free Jitsi Meet), attendance tracking, and completed-lesson-only reviews.

## Tasks
- [x] Author `supabase/migrations/002_tutor_marketplace.sql` (availability, bookings with double-booking constraint, attendance, completed-lesson-only reviews)
- [x] Create `src/data/tutors.ts` and interactive `TutorMarketplace` component (filters + booking flow)
- [x] Upgrade `/tutor` page with the live marketplace & 0%-commission breakdown
- [x] Build `/classroom/[roomId]` embedded Jitsi Meet video room with lesson timer & attendance check-in
- [x] Verify `npm run lint` and `npm run build` pass cleanly
