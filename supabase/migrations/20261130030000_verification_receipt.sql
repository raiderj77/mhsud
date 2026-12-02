begin;

-- Verification receipts: when a claim is approved, the profile records what
-- license evidence the claim carried and when the decision happened, so the
-- public profile can show an honest receipt. The basis is derived from the
-- claim row itself at decision time, never asserted later:
--   licensure_proof  the claim required and carried a full license number
--                    as proof of licensure (the associate gate);
--   license_number   the claim carried a license number, reviewed at
--                    approval;
--   manual_review    the claim carried no license number and was approved
--                    after manual review.
alter table public.therapist_profiles
  add column license_verified_at timestamptz,
  add column verification_basis text
    check (verification_basis in ('licensure_proof', 'license_number', 'manual_review'));

-- Approval path: identical to the associate-gate version, plus the receipt
-- write in the same transaction as the decision.
create or replace function public.decide_therapist_claim(claim_reference text, reject_claim boolean)
returns text
language plpgsql
set search_path = ''
as $$
declare
  claim public.therapist_claims%rowtype;
  target_status text := case when reject_claim then 'rejected' else 'approved' end;
begin
  select * into claim from public.therapist_claims
    where reference = claim_reference for update;
  if not found then return 'not_found'; end if;
  if claim.status = target_status then return target_status; end if;
  if claim.status <> 'pending' then return 'already_decided'; end if;

  if not reject_claim and claim.requires_licensure_proof then
    if claim.licensure_proof_number = ''
      or upper(regexp_replace(claim.licensure_proof_number, '[^a-zA-Z0-9]', '', 'g'))
        ~ '^(ASW|AMFT|APCC|ACSW)[0-9]*$'
      or upper(regexp_replace(claim.licensure_proof_number, '[^a-zA-Z0-9]', '', 'g'))
        ~ '(INTERN|TRAINEE|ASSOCIATE)'
    then return 'licensure_proof_required'; end if;
  end if;

  if not reject_claim then
    insert into public.therapist_profiles (slug, npi, owner_email)
      values (claim.slug, claim.npi, claim.work_email)
      on conflict (slug) do nothing;
    if not exists (
      select 1 from public.therapist_profiles
        where slug = claim.slug and npi = claim.npi and owner_email = claim.work_email
    ) then return 'ownership_conflict'; end if;

    update public.therapist_profiles
      set license_verified_at = now(),
          verification_basis = case
            when claim.licensure_proof_number <> '' then 'licensure_proof'
            when claim.license_number <> '' then 'license_number'
            else 'manual_review'
          end
      where slug = claim.slug;
  end if;

  update public.therapist_claims
    set status = target_status, decided_at = now() where id = claim.id;
  return target_status;
end;
$$;

commit;
