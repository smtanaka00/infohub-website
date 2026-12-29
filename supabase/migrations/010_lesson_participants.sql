-- 010: Safe participant names for booking-linked classrooms
create or replace view public.lesson_participants
with (security_invoker = false) as
select
  lb.id as booking_id,
  sp.full_name as student_name,
  tutor_user.full_name as tutor_name
from public.lesson_bookings lb
join public.profiles sp on sp.id = lb.student_id
join public.tutor_profiles tp on tp.id = lb.tutor_id
join public.profiles tutor_user on tutor_user.id = tp.user_id
where lb.student_id = auth.uid()
  or tp.user_id = auth.uid();

grant select on public.lesson_participants to authenticated;
