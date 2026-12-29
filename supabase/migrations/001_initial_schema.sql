-- Info Hub Zimbabwe — Central Database Schema & Row-Level Security
-- Aligned with Master Document Parts 15, 17, 30, 31, and 32

create extension if not exists "pgcrypto";

-- 1. Roles Enum (One central account can hold multiple roles)
create type public.app_role as enum (
  'student',
  'parent',
  'tutor',
  'champion',
  'host_individual',
  'host_institution',
  'coordinator',
  'donor',
  'admin_content',
  'admin_programme',
  'admin_tutor_verification',
  'admin_finance',
  'super_admin'
);

-- 2. Central Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  mobile_number text,
  country text default 'Zimbabwe',
  province text,
  city_town text,
  date_of_birth date,
  is_minor boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Multi-Role Assignments
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  status text not null default 'active' check (status in ('pending', 'active', 'suspended', 'revoked')),
  granted_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Helper function to check role in RLS
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role and status = 'active'
  );
$$;

-- 4. Parent / Guardian Links (Consent-gated minor access)
create table public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  relationship text not null,
  consent_verified boolean not null default false,
  can_view_bookings boolean not null default true,
  can_view_progress boolean not null default true,
  created_at timestamptz not null default now(),
  unique (parent_id, student_id)
);

-- 5. Info Hub Tutor Profiles (0% commission, 100% belongs to tutor)
create table public.tutor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected', 'suspended')),
  curricula text[] not null default '{}',
  subjects text[] not null default '{}',
  academic_levels text[] not null default '{}',
  hourly_rate_usd numeric(8,2) not null default 0 check (hourly_rate_usd >= 0),
  bio text,
  qualifications_summary text,
  verified_at timestamptz,
  verified_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 6. Paid Mentorship Programmes & Learning Portal (LMS) Gating
create table public.mentorship_programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  cohort_label text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.mentorship_enrollments (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.mentorship_programmes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  payment_verified boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'active', 'expired', 'withdrawn', 'revoked')),
  admin_override_reason text,
  updated_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (programme_id, student_id)
);

create table public.lms_modules (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.mentorship_programmes(id) on delete cascade,
  title text not null,
  description text,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Opportunity Champions & Confidential Student Referrals
create table public.champion_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  province text not null,
  district text not null,
  school_name text not null,
  school_classification text not null,
  position_title text not null,
  safeguarding_signed boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended')),
  created_at timestamptz not null default now()
);

create table public.student_referrals (
  id uuid primary key default gen_random_uuid(),
  champion_id uuid not null references public.champion_profiles(id) on delete restrict,
  student_reference_code text not null unique,
  school_name text not null,
  academic_level text not null,
  assistance_category text not null,
  estimated_amount_usd numeric(10,2),
  need_summary text not null,
  consent_obtained boolean not null default false,
  verification_status text not null default 'submitted' check (verification_status in ('submitted', 'under_review', 'verified', 'matched', 'declined')),
  created_at timestamptz not null default now()
);

-- 8. Info Hub Host Families (Strictly Free Volunteer Accommodation)
create table public.host_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  host_category text not null check (host_category in ('individual_family', 'church_institution')),
  organisation_name text,
  province text not null,
  city_town text not null,
  -- Private residential address: NEVER exposed in public queries
  private_address text not null,
  accommodation_type text not null,
  capacity int not null default 1 check (capacity > 0),
  fee_usd numeric(6,2) not null default 0 check (fee_usd = 0),
  safeguarding_signed boolean not null default false,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'approved', 'suspended', 'rejected')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.accommodation_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  destination_province text not null,
  destination_city text not null,
  purpose text not null,
  arrival_date date not null,
  departure_date date not null,
  is_minor_applicant boolean not null default false,
  guardian_consent_verified boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted', 'approved_for_matching', 'matched', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 9. Immutable Audit Logs
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_table text not null,
  target_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on all tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.tutor_profiles enable row level security;
alter table public.mentorship_programmes enable row level security;
alter table public.mentorship_enrollments enable row level security;
alter table public.lms_modules enable row level security;
alter table public.champion_profiles enable row level security;
alter table public.student_referrals enable row level security;
alter table public.host_profiles enable row level security;
alter table public.accommodation_requests enable row level security;
alter table public.audit_logs enable row level security;

-- Core RLS Policies
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.has_role(auth.uid(), 'super_admin'));

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users view own roles" on public.user_roles
  for select using (auth.uid() = user_id or public.has_role(auth.uid(), 'super_admin'));

create policy "Public can view verified tutor profiles" on public.tutor_profiles
  for select using (verification_status = 'verified' or auth.uid() = user_id or public.has_role(auth.uid(), 'admin_tutor_verification') or public.has_role(auth.uid(), 'super_admin'));

create policy "Tutors manage own profile" on public.tutor_profiles
  for all using (auth.uid() = user_id);

-- Paid Mentorship LMS: Strict active paid enrollment check
create policy "Active paid mentees view LMS modules" on public.lms_modules
  for select using (
    is_published = true and exists (
      select 1 from public.mentorship_enrollments me
      where me.programme_id = lms_modules.programme_id
        and me.student_id = auth.uid()
        and me.status = 'active'
        and me.payment_verified = true
    )
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Host Families: Private addresses NEVER publicly readable
create policy "Hosts view own profile and admins view all" on public.host_profiles
  for select using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'super_admin')
    or public.has_role(auth.uid(), 'admin_programme')
  );

create policy "Confidential referrals restricted to submitting champion and admins" on public.student_referrals
  for select using (
    exists (
      select 1 from public.champion_profiles cp
      where cp.id = student_referrals.champion_id and cp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'super_admin')
    or public.has_role(auth.uid(), 'admin_programme')
  );
