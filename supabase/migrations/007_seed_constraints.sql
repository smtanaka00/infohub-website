-- 007: Seed-friendly uniqueness constraints
-- One host profile per account (the intake form updates the existing profile).

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'host_profiles_user_id_key'
  ) then
    alter table public.host_profiles
      add constraint host_profiles_user_id_key unique (user_id);
  end if;
end;
$$;

-- One coordinator profile per account (already unique in 005, guarded here for
-- databases created from a partial migration set).
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'host_coordinators_user_id_key'
  ) then
    alter table public.host_coordinators
      add constraint host_coordinators_user_id_key unique (user_id);
  end if;
end;
$$;

create index if not exists contact_enquiries_status_idx
  on public.contact_enquiries (status, created_at desc);

create index if not exists student_referrals_status_idx
  on public.student_referrals (verification_status, created_at desc);

create index if not exists accommodation_requests_status_idx
  on public.accommodation_requests (status, created_at desc);
