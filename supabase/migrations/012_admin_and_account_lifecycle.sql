-- 012: Admin console, account lifecycle & onboarding support
-- Adds admin read/write policies, parent-link requests, tutor availability
-- writes, audit log policies, and the is_admin helper.

create or replace function public.is_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id
      and status = 'active'
      and role in (
        'admin_content',
        'admin_programme',
        'admin_tutor_verification',
        'admin_finance',
        'super_admin'
      )
  );
$$;

-- ── Profiles / roles ────────────────────────────────────────────────────────
drop policy if exists "Admin staff view profiles" on public.profiles;
create policy "Admin staff view profiles" on public.profiles
  for select using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'admin_tutor_verification')
    or public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins view roles" on public.user_roles;
create policy "Admins view roles" on public.user_roles
  for select using (public.is_admin(auth.uid()));

drop policy if exists "Super admins manage roles" on public.user_roles;
create policy "Super admins manage roles" on public.user_roles
  for all using (public.has_role(auth.uid(), 'super_admin'))
  with check (public.has_role(auth.uid(), 'super_admin'));

-- ── Tutors ──────────────────────────────────────────────────────────────────
drop policy if exists "Verification admins update tutors" on public.tutor_profiles;
create policy "Verification admins update tutors" on public.tutor_profiles
  for update using (
    public.has_role(auth.uid(), 'admin_tutor_verification')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_tutor_verification')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Tutors manage own availability" on public.tutor_availability;
create policy "Tutors manage own availability" on public.tutor_availability
  for all using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_availability.tutor_id and tp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_availability.tutor_id and tp.user_id = auth.uid()
    )
  );

drop policy if exists "Admins manage availability" on public.tutor_availability;
create policy "Admins manage availability" on public.tutor_availability
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- ── Champions / hosts / donors ──────────────────────────────────────────────
drop policy if exists "Admins view champion profiles" on public.champion_profiles;
create policy "Admins view champion profiles" on public.champion_profiles
  for select using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins update champion profiles" on public.champion_profiles;
create policy "Admins update champion profiles" on public.champion_profiles
  for update using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins update host profiles" on public.host_profiles;
create policy "Admins update host profiles" on public.host_profiles
  for update using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins update coordinators" on public.host_coordinators;
create policy "Admins update coordinators" on public.host_coordinators
  for update using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Finance admins update donors" on public.donor_profiles;
create policy "Finance admins update donors" on public.donor_profiles
  for update using (
    public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- ── Referrals / enquiries / LMS / parent links ──────────────────────────────
drop policy if exists "Programme admins update referrals" on public.student_referrals;
create policy "Programme admins update referrals" on public.student_referrals
  for update using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Content admins update enquiries" on public.contact_enquiries;
create policy "Content admins update enquiries" on public.contact_enquiries
  for update using (
    public.has_role(auth.uid(), 'admin_content')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_content')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Programme admins manage enrolments" on public.mentorship_enrollments;
create policy "Programme admins manage enrolments" on public.mentorship_enrollments
  for all using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins manage parent links" on public.parent_student_links;
create policy "Admins manage parent links" on public.parent_student_links
  for all using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Admins view bookings" on public.lesson_bookings;
create policy "Admins view bookings" on public.lesson_bookings
  for select using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- ── Parent link requests ────────────────────────────────────────────────────
create table if not exists public.parent_link_requests (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_email text not null,
  relationship text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (parent_id, student_email)
);

alter table public.parent_link_requests enable row level security;

drop policy if exists "Parents create own link requests" on public.parent_link_requests;
create policy "Parents create own link requests" on public.parent_link_requests
  for insert with check (auth.uid() = parent_id and status = 'pending');

drop policy if exists "Parents view own link requests" on public.parent_link_requests;
create policy "Parents view own link requests" on public.parent_link_requests
  for select using (auth.uid() = parent_id);

drop policy if exists "Admins manage link requests" on public.parent_link_requests;
create policy "Admins manage link requests" on public.parent_link_requests
  for all using (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  )
  with check (
    public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

create index if not exists parent_link_requests_status_idx
  on public.parent_link_requests (status, created_at desc);

-- ── Audit logs ─────────────────────────────────────────────────────────────
drop policy if exists "Admins write audit logs" on public.audit_logs;
create policy "Admins write audit logs" on public.audit_logs
  for insert with check (auth.uid() = actor_id and public.is_admin(auth.uid()));

drop policy if exists "Super admins read audit logs" on public.audit_logs;
create policy "Super admins read audit logs" on public.audit_logs
  for select using (public.has_role(auth.uid(), 'super_admin'));

-- ── Finance read access ────────────────────────────────────────────────────
drop policy if exists "Finance admins view payouts" on public.tutor_payouts;
create policy "Finance admins view payouts" on public.tutor_payouts
  for select using (
    public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

drop policy if exists "Finance admins view payout destinations" on public.tutor_payout_destinations;
create policy "Finance admins view payout destinations" on public.tutor_payout_destinations
  for select using (
    public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );
