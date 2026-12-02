begin;

-- Associate listings stay public, but a claim on one requires proof of full
-- licensure. The claim record carries the gate so approval cannot skip it:
-- requires_licensure_proof marks the claim, licensure_proof_number stores the
-- full license number the claimant supplied as proof.
alter table public.therapist_claims
  add column requires_licensure_proof boolean not null default false,
  add column licensure_proof_number text not null default '';

-- Approval path: same decision flow as the original function, plus one gate.
-- Approving a claim that requires licensure proof returns
-- 'licensure_proof_required' and changes nothing unless the stored proof is a
-- full license number (never an associate registration).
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
  end if;

  update public.therapist_claims
    set status = target_status, decided_at = now() where id = claim.id;
  return target_status;
end;
$$;

commit;
