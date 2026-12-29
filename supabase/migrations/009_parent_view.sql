-- 009: Safe parent view of linked students
-- Exposes only consented, non-sensitive basics; never private messages or PII.

create or replace view public.parent_linked_students
with (security_invoker = false) as
select
  psl.parent_id,
  psl.student_id,
  p.full_name,
  p.city_town,
  p.province,
  psl.relationship,
  psl.can_view_bookings,
  psl.can_view_progress
from public.parent_student_links psl
join public.profiles p on p.id = psl.student_id
where psl.parent_id = auth.uid()
  and psl.consent_verified = true;

grant select on public.parent_linked_students to authenticated;
