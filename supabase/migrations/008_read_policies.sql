-- 008: Missing read policies for enrolled students and champions
-- Without these, RLS hides a student's own enrolment (breaking the LMS gate)
-- and a champion's own profile (breaking referral/report reads).

drop policy if exists "Students view own enrolments" on public.mentorship_enrollments;
create policy "Students view own enrolments" on public.mentorship_enrollments
  for select using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Champions view own profile" on public.champion_profiles;
create policy "Champions view own profile" on public.champion_profiles
  for select using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );
