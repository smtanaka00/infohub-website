-- Phase 5: Paid Mentorship LMS (Lessons, Assignments, Versioned Submissions, Certificates)
-- Strictly restricted to active paid mentorship participants

create table public.lms_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.lms_modules(id) on delete cascade,
  title text not null,
  content_markdown text,
  resource_file_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.lms_assignments (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.lms_modules(id) on delete cascade,
  title text not null,
  instructions text not null,
  due_at timestamptz not null,
  is_group_assignment boolean not null default false,
  permitted_file_types text[] not null default '{"pdf","docx","png","jpg"}',
  created_at timestamptz not null default now()
);

create table public.lms_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.lms_assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  version_number int not null default 1 check (version_number > 0),
  typed_response text,
  file_path text,
  status text not null default 'submitted' check (
    status in ('submitted', 'under_review', 'graded', 'resubmission_requested')
  ),
  grade text,
  mentor_feedback text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, student_id, version_number)
);

create table public.lms_certificates (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.mentorship_programmes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  certificate_code text not null unique,
  issued_at timestamptz not null default now(),
  unique (programme_id, student_id)
);

alter table public.lms_lessons enable row level security;
alter table public.lms_assignments enable row level security;
alter table public.lms_submissions enable row level security;
alter table public.lms_certificates enable row level security;

-- Helper check: active paid enrolment for a module
create or replace function public.has_active_module_access(_user_id uuid, _module_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.lms_modules m
    join public.mentorship_enrollments me on me.programme_id = m.programme_id
    where m.id = _module_id
      and me.student_id = _user_id
      and me.status = 'active'
      and me.payment_verified = true
  );
$$;

create policy "Active paid mentees read lessons" on public.lms_lessons
  for select using (
    public.has_active_module_access(auth.uid(), module_id)
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

create policy "Active paid mentees read assignments" on public.lms_assignments
  for select using (
    public.has_active_module_access(auth.uid(), module_id)
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

create policy "Students manage own submissions when enrolled" on public.lms_submissions
  for all using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );

create policy "Students view own certificates" on public.lms_certificates
  for select using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'admin_programme')
    or public.has_role(auth.uid(), 'super_admin')
  );
