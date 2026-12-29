-- Phase 4: EcoCash USD Payments, Automated Tutor Payouts & Info Hub Rewards
-- Enforces 0% Info Hub commission, $0 Info Hub fees, idempotency, and duplicate-proof rewards

-- 1. Tutor Payout Destinations (Sensitive EcoCash wallet info)
create table public.tutor_payout_destinations (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null unique references public.tutor_profiles(id) on delete cascade,
  provider text not null default 'ecocash_usd',
  wallet_number text not null,
  currency text not null default 'USD',
  account_holder_name text,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Payment Transactions (Student -> Provider -> Tutor Settlement)
create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.lesson_bookings(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  tutor_id uuid not null references public.tutor_profiles(id) on delete restrict,
  provider text not null default 'ecocash_usd',
  idempotency_key text not null unique,
  provider_reference text unique,
  agreed_lesson_fee_usd numeric(8,2) not null check (agreed_lesson_fee_usd >= 0),
  third_party_fee_usd numeric(8,2) not null default 0 check (third_party_fee_usd >= 0),
  infohub_fee_usd numeric(8,2) not null default 0 check (infohub_fee_usd = 0),
  total_charged_usd numeric(8,2) not null check (total_charged_usd >= agreed_lesson_fee_usd),
  status text not null default 'initiated' check (
    status in (
      'initiated',
      'awaiting_confirmation',
      'successful',
      'failed',
      'pending_settlement',
      'approved_for_payout',
      'payout_processing',
      'paid',
      'payout_failed',
      'refunded',
      'disputed'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Automated Tutor Payouts
create table public.tutor_payouts (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null unique references public.payment_transactions(id) on delete restrict,
  tutor_id uuid not null references public.tutor_profiles(id) on delete restrict,
  destination_id uuid not null references public.tutor_payout_destinations(id) on delete restrict,
  amount_usd numeric(8,2) not null check (amount_usd > 0),
  provider_payout_reference text unique,
  status text not null default 'approved_for_payout' check (
    status in ('approved_for_payout', 'payout_processing', 'paid', 'payout_failed')
  ),
  disbursed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Info Hub Rewards Rules & Ledger (Duplicate-proof)
create table public.reward_rules (
  activity_type text primary key,
  label text not null,
  points int not null check (points > 0),
  is_active boolean not null default true
);

insert into public.reward_rules (activity_type, label, points) values
  ('completed_tutoring_lesson', 'Completed tutoring lesson', 10),
  ('info_hub_workshop', 'Info Hub workshop', 20),
  ('learning_milestone', 'Learning milestone', 15),
  ('four_week_streak', 'Four-week attendance streak', 25),
  ('mentorship_milestone', 'Mentorship milestone', 20),
  ('verified_feedback', 'Verified feedback', 5)
on conflict (activity_type) do nothing;

create table public.reward_transactions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null references public.reward_rules(activity_type),
  reference_id text not null,
  points_delta int not null,
  adjusted_by uuid references public.profiles(id),
  adjustment_reason text,
  created_at timestamptz not null default now(),
  -- Prevent duplicate rewards for the same verified activity
  unique (student_id, activity_type, reference_id)
);

alter table public.tutor_payout_destinations enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.tutor_payouts enable row level security;
alter table public.reward_rules enable row level security;
alter table public.reward_transactions enable row level security;

create policy "Tutors manage own payout destination" on public.tutor_payout_destinations
  for all using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_payout_destinations.tutor_id and tp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

create policy "Participants and finance admins view transactions" on public.payment_transactions
  for select using (
    auth.uid() = student_id
    or exists (
      select 1 from public.tutor_profiles tp
      where tp.id = payment_transactions.tutor_id and tp.user_id = auth.uid()
    )
    or public.has_role(auth.uid(), 'admin_finance')
    or public.has_role(auth.uid(), 'super_admin')
  );

create policy "Students view own rewards" on public.reward_transactions
  for select using (
    auth.uid() = student_id
    or public.has_role(auth.uid(), 'super_admin')
  );
