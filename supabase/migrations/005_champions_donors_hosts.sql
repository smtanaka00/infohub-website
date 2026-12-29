-- Phase 6: Opportunity Champions Activity Reports, Donor Matching & Host Families Safeguarding
-- Enforces strict confidentiality, zero accommodation fees, and central placement approval

-- 1. Opportunity Champion School Activity Reports
create table public.champion_activity_reports (
  id uuid primary key default gen_random_uuid(),
  champion_id uuid not null references public.champion_profiles(id) on delete cascade,
  school_name text not null,
  activity_title text not null,
  activity_date date not null,
  students_reached int not null default 0 check (students_reached >= 0),
  academic_levels text[] not null default '{}',
  topics text not null,
  challenges text,
  support_required text,
  created_at timestamptz not null default now()
);

-- 2. Donors & Anonymised Case Matching
create table public.donor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  organisation_or_name text not null,
  preferred_categories text[] not null default '{}',
  annual_capacity_usd numeric(12,2),
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.donor_commitments (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.donor_profiles(id) on delete restrict,
  referral_id uuid not null references public.student_referrals(id) on delete restrict,
  committed_amount_usd numeric(10,2) not null check (committed_amount_usd > 0),
  status text not null default 'committed' check (status in ('committed', 'disbursed', 'completed', 'cancelled')),
  outcome_notes text,
  created_at timestamptz not null default now()
);

-- 3. Host Families: Volunteer Coordinators, Site Assessments & Central Placements
create table public.host_coordinators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  assigned_province text not null,
  assigned_city_town text not null,
  appointment_letter_issued boolean not null default false,
  safeguarding_trained boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended')),
  created_at timestamptz not null default now()
);

create table public.host_verifications (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.host_profiles(id) on delete cascade,
  coordinator_id uuid references public.host_coordinators(id),
  reviewer_id uuid references public.profiles(id),
  identity_verified boolean not null default false,
  address_verified boolean not null default false,
  physical_assessment_passed boolean not null default false,
  outcome text not null default 'pending' check (outcome in ('pending', 'approved', 'rejected', 'renewal_due')),
  renewal_due_at date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.host_placements (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.accommodation_requests(id) on delete restrict,
  host_id uuid not null references public.host_profiles(id) on delete restrict,
  authorised_by uuid not null references public.profiles(id),
  host_accepted boolean not null default false,
  student_or_guardian_confirmed boolean not null default false,
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  status text not null default 'proposed' check (
    status in ('proposed', 'confirmed', 'checked_in', 'completed', 'cancelled', 'escalated')
  ),
  created_at timestamptz not null default now()
);

create table public.safeguarding_incidents (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  placement_id uuid references public.host_placements(id),
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  summary text not null,
  status text not null default 'open' check (status in ('open', 'investigating', 'resolved', 'escalated')),
  created_at timestamptz not null default now()
);

alter table public.champion_activity_reports enable row level security;
alter table public.donor_profiles enable row level security;
alter table public.donor_commitments enable row level security;
alter table public.host_coordinators enable row level security;
alter table public.host_verifications enable row level security;
alter table public.host_placements enable row level security;
alter table public.safeguarding_incidents enable row level security;

create policy "Verified donors view anonymised verified referrals" on public.student_referrals
  for select using (
    verification_status = 'verified'
    and exists (
      select 1 from public.donor_profiles dp
      where dp.user_id = auth.uid() and dp.is_verified = true
    )
  );

create policy "Safeguarding incidents restricted to reporter and safeguarding admins" on public.safeguarding_incidents
  for select using (
    auth.uid() = reporter_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );
