-- 011: Fix ambiguous column reference in award_reward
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
  v_points int;
begin
  select rr.points into v_points
  from public.reward_rules rr
  where rr.activity_type = _activity_type
    and rr.is_active = true;

  if v_points is null then
    raise exception 'Unknown or inactive reward activity: %', _activity_type;
  end if;

  insert into public.reward_transactions (student_id, activity_type, reference_id, points_delta)
  values (_student_id, _activity_type, _reference_id, v_points)
  on conflict (student_id, activity_type, reference_id) do nothing;
end;
$$;

revoke all on function public.award_reward(uuid, text, text) from public, anon, authenticated;
grant execute on function public.award_reward(uuid, text, text) to service_role;
