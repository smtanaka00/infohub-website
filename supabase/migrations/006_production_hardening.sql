-- 006: Production hardening — auth bootstrap, real write paths, RLS completion
-- Adds profile/role bootstrap, contact enquiries, tutor booking/review/attendance
-- policies, LMS submission policies, Champions/Host/Donor/Parent write paths,
-- public-safe views, and idempotent seed content.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Shared helpers
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Bootstrap a profile and a safe self-service role for every new auth user.
-- Admin/donor roles can never be granted through signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  role_status text;
  display_name text;
begin
  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'member'), '@', 1)
  );

  insert into public.profiles (id, full_name, email)
  values (new.id, display_name, coalesce(new.email, ''))
  on conflict (id) do update set email = excluded.email;

  requested_role := new.raw_user_meta_data ->> 'requested_role';

  if requested_role in (
    'student', 'parent', 'tutor', 'champion',
    'host_individual', 'host_institution', 'coordinator'
  ) then
    role_status := case
      when requested_role in ('student', 'parent') then 'active'
      else 'pending'
    end;

    insert into public.user_roles (user_id, role, status)
    values (new.id, requested_role::public.app_role, role_status)
    on conflict (user_id, role) do nothing;
  else
    insert into public.user_roles (user_id, role, status)
    values (new.id, 'student', 'active')
    on conflict (user_id, role) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles and roles for users created before the trigger existed.
insert into public.profiles (id, full_name, email)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(u.email, 'member'), '@', 1)),
  coalesce(u.email, '')
from auth.users u
on conflict (id) do nothing;

insert into public.user_roles (user_id, role, status)
select p.id, 'student', 'active'
from public.profiles p
where not exists (select 1 from public.user_roles ur where ur.user_id = p.id)
on conflict (user_id, role) do nothing;

-- Idempotent reward award used by trusted server actions.
create or replace function public.award_reward(
  _student_id uuid,
  _activity_type text,
  _reference_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  points int;
begin
  select points into points
  from public.reward_rules
  where activity_type = _activity_type and is_active = true;

  if points is null then
    raise exception 'Unknown or inactive reward activity: %', _activity_type;
  end if;

  insert into public.reward_transactions (student_id, activity_type, reference_id, points_delta)
  values (_student_id, _activity_type, _reference_id, points)
  on conflict (student_id, activity_type, reference_id) do nothing;
end;
$$;

revoke all on function public.award_reward(uuid, text, text) from public, anon, authenticated;
grant execute on function public.award_reward(uuid, text, text) to service_role;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Contact enquiries
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  contact text not null check (char_length(trim(contact)) between 3 and 200),
  topic text not null check (char_length(trim(topic)) between 1 and 200),
  message text not null check (char_length(trim(message)) between 1 and 4000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.contact_enquiries enable row level security;

drop policy if exists "Anyone can submit an enquiry" on public.contact_enquiries;
create policy "Anyone can submit an enquiry" on public.contact_enquiries
  for insert with check (true);

drop policy if exists "Admins view enquiries" on public.contact_enquiries;
create policy "Admins view enquiries" on public.contact_enquiries
  for select using (
    public.has_role(auth.uid(), 'admin_content')
    or public.has_role(auth.uid(), 'super_admin')
  );

create index if not exists contact_enquiries_created_at_idx
  on public.contact_enquiries (created_at desc);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Tutor directory, bookings, attendance & reviews
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.tutor_profiles
  add column if not exists slug text unique,
  add column if not exists is_accepting_bookings boolean not null default true,
  add column if not exists timezone text not null default 'Africa/Harare';

alter table public.lesson_bookings
  add column if not exists slot_label text,
  add column if not exists timezone text not null default 'Africa/Harare';

-- Public, PII-free tutor directory for the marketplace.
create or replace view public.tutor_directory
with (security_invoker = false) as
select
  tp.id,
  tp.slug,
  p.full_name,
  p.city_town,
  p.province,
  tp.curricula,
  tp.subjects,
  tp.academic_levels,
  tp.hourly_rate_usd,
  tp.bio,
  tp.is_accepting_bookings
from public.tutor_profiles tp
join public.profiles p on p.id = tp.user_id
where tp.verification_status = 'verified';

grant select on public.tutor_directory to anon, authenticated;

create or replace view public.tutor_availability_public
with (security_invoker = false) as
select ta.id, tp.slug, ta.day_of_week, ta.start_time, ta.end_time
from public.tutor_availability ta
join public.tutor_profiles tp on tp.id = ta.tutor_id
where ta.is_active = true and tp.verification_status = 'verified';

grant select on public.tutor_availability_public to anon, authenticated;

create or replace view public.tutor_review_summary
with (security_invoker = false) as
select
  tutor_id,
  round(avg(rating)::numeric, 1) as average_rating,
  count(*)::int as review_count
from public.tutor_reviews
group by tutor_id;

grant select on public.tutor_review_summary to anon, authenticated;

create or replace view public.tutor_review_public
with (security_invoker = false) as
select tutor_id, rating, comment, created_at
from public.tutor_reviews
where comment is not null and char_length(trim(comment)) > 0;

grant select on public.tutor_review_public to anon, authenticated;

-- Students create bookings for their own account against verified tutors.
drop policy if exists "Students create own bookings" on public.lesson_bookings;
create policy "Students create own bookings" on public.lesson_bookings
  for insert with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id
        and tp.verification_status = 'verified'
        and tp.is_accepting_bookings = true
    )
  );

-- Participants can read attendance for their booking.
drop policy if exists "Participants view attendance" on public.lesson_attendance;
create policy "Participants view attendance" on public.lesson_attendance
  for select using (
    exists (
      select 1 from public.lesson_bookings lb
      where lb.id = lesson_attendance.booking_id
        and (
          lb.student_id = auth.uid()
          or exists (
            select 1 from public.tutor_profiles tp
            where tp.id = lb.tutor_id and tp.user_id = auth.uid()
          )
        )
    )
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Reviews are visible to participants/admins; public aggregates use the views.
drop policy if exists "Participants view reviews" on public.tutor_reviews;
create policy "Participants view reviews" on public.tutor_reviews
  for select using (
    auth.uid() = student_id
    or exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_reviews.tutor_id and tp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'admin_tutor_verification')
    or public.has_role(auth.uid(), 'super_admin')
  );

create index if not exists lesson_bookings_student_idx on public.lesson_bookings (student_id, scheduled_start desc);
create index if not exists lesson_bookings_tutor_idx on public.lesson_bookings (tutor_id, scheduled_start desc);
create index if not exists tutor_reviews_tutor_idx on public.tutor_reviews (tutor_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. LMS persistence (modules/lessons/assignments/submissions)
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.lms_modules add column if not exists slug text unique;
alter table public.lms_lessons add column if not exists slug text unique;
alter table public.lms_assignments add column if not exists slug text unique;

drop policy if exists "Students manage own submissions when enrolled" on public.lms_submissions;

drop policy if exists "Students view own submissions" on public.lms_submissions;
create policy "Students view own submissions" on public.lms_submissions
  for select using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Enrolled students submit assignments" on public.lms_submissions;
create policy "Enrolled students submit assignments" on public.lms_submissions
  for insert with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.lms_assignments a
      where a.id = assignment_id
        and public.has_active_module_access(auth.uid(), a.module_id)
    )
  );

create index if not exists lms_submissions_student_idx
  on public.lms_submissions (student_id, assignment_id, version_number desc);

-- Public marketing content: active programmes and reward rules are readable.
drop policy if exists "Anyone can read active programmes" on public.mentorship_programmes;
create policy "Anyone can read active programmes" on public.mentorship_programmes
  for select using (is_active = true);

drop policy if exists "Anyone can read reward rules" on public.reward_rules;
create policy "Anyone can read reward rules" on public.reward_rules
  for select using (is_active = true);

-- Idempotent seed content for the paid mentorship LMS.
insert into public.mentorship_programmes (slug, title, cohort_label, is_active)
values
  ('pre-university-coaching-2027', 'Pre-University Coaching', 'A-Level & School Leavers', true),
  ('raising-achievers', 'Raising Achievers', 'High-Potential Secondary', true),
  ('gap-year-to-greatness', 'Gap Year to Greatness', 'Gap Year Students', true),
  ('opportunity-readiness', 'Opportunity Readiness', 'University & Graduates', true)
on conflict (slug) do update
  set title = excluded.title,
      cohort_label = excluded.cohort_label,
      is_active = excluded.is_active;

insert into public.lms_modules (programme_id, slug, title, description, sort_order, is_published)
select p.id, v.slug, v.title, v.description, v.sort_order, true
from public.mentorship_programmes p
join (values
  ('pre-university-coaching-2027', 'scholarship-university-strategy', 'Module 1: Scholarship & University Strategy', 'Map your academic profile, target countries, and funding strategy.', 1),
  ('pre-university-coaching-2027', 'personal-statements-leadership', 'Module 2: Personal Statements & Leadership Narrative', 'Structure authentic impact stories and avoid generic clichés.', 2)
) as v(programme_slug, slug, title, description, sort_order)
  on v.programme_slug = p.slug
on conflict (slug) do update
  set title = excluded.title,
      description = excluded.description,
      sort_order = excluded.sort_order,
      is_published = excluded.is_published;

insert into public.lms_lessons (module_id, slug, title, content_markdown, sort_order)
select m.id, v.slug, v.title, v.content, v.sort_order
from public.lms_modules m
join (values
  ('scholarship-university-strategy', 'mapping-academic-profile', 'Mapping Your Academic Profile & Target Countries', 'Build a shortlist that balances ambition, funding, and eligibility.', 1),
  ('scholarship-university-strategy', 'financial-aid-vs-merit', 'Understanding Financial Aid vs Merit Scholarships', 'Compare need-based aid, merit awards, and tuition waivers.', 2),
  ('personal-statements-leadership', 'authentic-impact-stories', 'Structuring Authentic Zimbabwean Impact Stories', 'Turn community and leadership experience into a coherent narrative.', 1),
  ('personal-statements-leadership', 'avoiding-cliches', 'Avoiding Generic Clichés in Motivation Letters', 'Write specific, evidence-led statements that admissions readers remember.', 2)
) as v(module_slug, slug, title, content, sort_order)
  on v.module_slug = m.slug
on conflict (slug) do update
  set title = excluded.title,
      content_markdown = excluded.content_markdown,
      sort_order = excluded.sort_order;

insert into public.lms_assignments (module_id, slug, title, instructions, due_at)
select m.id, v.slug, v.title, v.instructions, v.due_at
from public.lms_modules m
join (values
  ('scholarship-university-strategy', 'three-university-shortlist', 'Draft Your 3-University Shortlist & Funding Matrix', 'List three universities, their deadlines, funding options, and referee requirements.', '2027-01-30T21:59:00+00:00'::timestamptz),
  ('personal-statements-leadership', 'personal-statement-draft', 'Submit Personal Statement Draft (500 words)', 'Write a 500-word draft focused on one concrete impact story.', '2027-02-14T21:59:00+00:00'::timestamptz)
) as v(module_slug, slug, title, instructions, due_at)
  on v.module_slug = m.slug
on conflict (slug) do update
  set title = excluded.title,
      instructions = excluded.instructions,
      due_at = excluded.due_at;

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. Opportunity Champions write paths
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists "Champions create own profile" on public.champion_profiles;
create policy "Champions create own profile" on public.champion_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "Champions update own profile" on public.champion_profiles;
create policy "Champions update own profile" on public.champion_profiles
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Champions create own referrals" on public.student_referrals;
create policy "Champions create own referrals" on public.student_referrals
  for insert with check (
    consent_obtained = true
    and exists (
      select 1 from public.champion_profiles cp
      where cp.id = champion_id and cp.user_id = auth.uid()
    )
  );

drop policy if exists "Champions create own activity reports" on public.champion_activity_reports;
create policy "Champions create own activity reports" on public.champion_activity_reports
  for insert with check (
    exists (
      select 1 from public.champion_profiles cp
      where cp.id = champion_id and cp.user_id = auth.uid()
    )
  );

drop policy if exists "Champions view own activity reports" on public.champion_activity_reports;
create policy "Champions view own activity reports" on public.champion_activity_reports
  for select using (
    exists (
      select 1 from public.champion_profiles cp
      where cp.id = champion_id and cp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. Host Families write paths
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists "Hosts create own profile" on public.host_profiles;
create policy "Hosts create own profile" on public.host_profiles
  for insert with check (
    auth.uid() = user_id
    and fee_usd = 0
    and safeguarding_signed = true
  );

drop policy if exists "Hosts update own profile" on public.host_profiles;
create policy "Hosts update own profile" on public.host_profiles
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id and fee_usd = 0);

drop policy if exists "Students create own accommodation requests" on public.accommodation_requests;
create policy "Students create own accommodation requests" on public.accommodation_requests
  for insert with check (
    auth.uid() = student_id
    and (is_minor_applicant = false or guardian_consent_verified = true)
  );

drop policy if exists "Students view own accommodation requests" on public.accommodation_requests;
create policy "Students view own accommodation requests" on public.accommodation_requests
  for select using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Coordinators create own profile" on public.host_coordinators;
create policy "Coordinators create own profile" on public.host_coordinators
  for insert with check (auth.uid() = user_id);

drop policy if exists "Coordinators update own profile" on public.host_coordinators;
create policy "Coordinators update own profile" on public.host_coordinators
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Coordinators view own profile" on public.host_coordinators;
create policy "Coordinators view own profile" on public.host_coordinators
  for select using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. Donor write paths + public anonymised case view
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists "Donors create own profile" on public.donor_profiles;
create policy "Donors create own profile" on public.donor_profiles
  for insert with check (auth.uid() = user_id and is_verified = false);

drop policy if exists "Donors view own profile" on public.donor_profiles;
create policy "Donors view own profile" on public.donor_profiles
  for select using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Verified donors create commitments" on public.donor_commitments;
create policy "Verified donors create commitments" on public.donor_commitments
  for insert with check (
    exists (
      select 1 from public.donor_profiles dp
      where dp.id = donor_id and dp.user_id = auth.uid() and dp.is_verified = true
    )
    and exists (
      select 1 from public.student_referrals sr
      where sr.id = referral_id and sr.verification_status = 'verified'
    )
  );

drop policy if exists "Donors view own commitments" on public.donor_commitments;
create policy "Donors view own commitments" on public.donor_commitments
  for select using (
    exists (
      select 1 from public.donor_profiles dp
      where dp.id = donor_id and dp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Public, anonymised case view: no school names, champion identities or PII.
create or replace view public.anonymised_referrals
with (security_invoker = false) as
select
  sr.id,
  sr.student_reference_code,
  cp.province,
  sr.academic_level,
  sr.assistance_category,
  sr.estimated_amount_usd,
  sr.verification_status,
  sr.created_at
from public.student_referrals sr
join public.champion_profiles cp on cp.id = sr.champion_id
where sr.verification_status in ('verified', 'matched');

grant select on public.anonymised_referrals to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. Parent / guardian access to linked student data
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists "Parents view own links" on public.parent_student_links;
create policy "Parents view own links" on public.parent_student_links
  for select using (
    auth.uid() = parent_id
    or auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Parents view linked student bookings" on public.lesson_bookings;
create policy "Parents view linked student bookings" on public.lesson_bookings
  for select using (
    exists (
      select 1 from public.parent_student_links psl
      where psl.parent_id = auth.uid()
        and psl.student_id = lesson_bookings.student_id
        and psl.consent_verified = true
        and psl.can_view_bookings = true
    )
  );

drop policy if exists "Parents view linked student attendance" on public.lesson_attendance;
create policy "Parents view linked student attendance" on public.lesson_attendance
  for select using (
    exists (
      select 1
      from public.lesson_bookings lb
      join public.parent_student_links psl on psl.student_id = lb.student_id
      where lb.id = lesson_attendance.booking_id
        and psl.parent_id = auth.uid()
        and psl.consent_verified = true
        and psl.can_view_progress = true
    )
  );

drop policy if exists "Parents view linked student rewards" on public.reward_transactions;
create policy "Parents view linked student rewards" on public.reward_transactions
  for select using (
    exists (
      select 1 from public.parent_student_links psl
      where psl.parent_id = auth.uid()
        and psl.student_id = reward_transactions.student_id
        and psl.consent_verified = true
        and psl.can_view_progress = true
    )
  );

create index if not exists parent_student_links_parent_idx
  on public.parent_student_links (parent_id);
create index if not exists reward_transactions_student_idx
  on public.reward_transactions (student_id, created_at desc);
