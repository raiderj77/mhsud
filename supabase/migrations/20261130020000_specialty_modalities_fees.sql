begin;

-- Claimed providers pick their therapy specialties from the canonical
-- modality list in professionalCore (MODALITIES) and may charge a different
-- fee per specialty. Both live on the overlay row: modalities holds canonical
-- ids, specialty_fees holds {modality, amount, note} rows as jsonb. Empty
-- means unset, and the public profile then renders exactly as before (the
-- legacy single session fee applies while no fee rows exist).
alter table public.therapist_profiles
  add column modalities text[] not null default '{}',
  add column specialty_fees jsonb not null default '[]'::jsonb;

commit;
