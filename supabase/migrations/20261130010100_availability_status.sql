begin;

-- Availability grows from the legacy on/off flag to a three-state status a
-- claimed provider sets on their listing: accepting, waitlist, or
-- not_accepting. Null means unset, and the public profile then keeps the
-- legacy display exactly (badge when accepting_new is on, nothing when off).
-- The on/off column stays and the dashboard keeps it in step with the
-- status, so existing readers and the confirmation trigger keep working.
alter table public.therapist_profiles
  add column availability_status text
  check (availability_status in ('accepting', 'waitlist', 'not_accepting'));

-- A status change is an availability change for the confirmation dates.
create or replace function public.refresh_therapist_details_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.session_fee is distinct from old.session_fee then
    new.fee_confirmed_at := now();
  end if;
  if new.accepting_new is distinct from old.accepting_new
    or new.availability_status is distinct from old.availability_status then
    new.availability_confirmed_at := now();
  end if;
  return new;
end;
$$;

commit;
