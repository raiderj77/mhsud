begin;

-- A claimed provider may correct the credential and license lines the
-- registry carries for their listing (registries go stale; Jason's own
-- listing shows RADT-1 while he holds CADC-II). The corrections live on the
-- overlay row as display overrides: null means no override and the public
-- profile renders the registry values verbatim. The registry record itself
-- is never edited, and the NPI stays the identity key.
alter table public.therapist_profiles
  add column credential_override text,
  add column license_override text;

commit;
