-- Phase 3: Info Hub Tutor Marketplace, Bookings, Attendance & Reviews
-- Enforces double-booking prevention and completed-lesson-only reviews

create extension if not exists "btree_gist";

create table public.tutor_availability (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  check (end_time > start_time)
);

create table public.lesson_bookings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid not null references public.tutor_profiles(id) on delete restrict,
  subject text not null,
  curriculum text not null,
  lesson_format text not null default 'individual' check (lesson_format in ('individual', 'group')),
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  agreed_fee_usd numeric(8,2) not null check (agreed_fee_usd >= 0),
  platform_commission_usd numeric(8,2) not null default 0 check (platform_commission_usd = 0),
  status text not null default 'pending' check (
    status in (
      'pending',
      'confirmed',
      'completed',
      'cancelled_by_student',
      'cancelled_by_tutor',
      'no_show',
      'technical_interruption'
    )
  ),
  room_token text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  created_at timestamptz not null default now(),
  check (scheduled_end > scheduled_start),
  -- Prevent overlapping active bookings for the same tutor
  exclude using gist (
    tutor_id with =,
    tstzrange(scheduled_start, scheduled_end) with &&
  ) where (status in ('pending', 'confirmed'))
);

create table public.lesson_attendance (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.lesson_bookings(id) on delete cascade,
  student_joined_at timestamptz,
  tutor_joined_at timestamptz,
  actual_departure_at timestamptz,
  duration_minutes int,
  attendance_status text not null default 'scheduled' check (
    attendance_status in (
      'scheduled',
      'present',
      'late',
      'absent',
      'excused_absence',
      'cancelled_by_student',
      'cancelled_by_tutor',
      'rescheduled',
      'technical_interruption'
    )
  ),
  completion_confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.tutor_reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.lesson_bookings(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

alter table public.tutor_availability enable row level security;
alter table public.lesson_bookings enable row level security;
alter table public.lesson_attendance enable row level security;
alter table public.tutor_reviews enable row level security;

create policy "Anyone can view active tutor availability" on public.tutor_availability
  for select using (is_active = true);

create policy "Participants view own bookings" on public.lesson_bookings
  for select using (
    auth.uid() = student_id
    or exists (
      select 1 from public.tutor_profiles tp
      where tp.id = lesson_bookings.tutor_id and tp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'super_admin')
  );

-- Only verified completed lessons can be reviewed
create policy "Students review completed lessons only" on public.tutor_reviews
  for insert with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.lesson_bookings lb
      where lb.id = booking_id
        and lb.student_id = auth.uid()
        and lb.status = 'completed'
    )
  );
