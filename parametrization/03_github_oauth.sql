ALTER TABLE authentication.provider_identities
  DROP CONSTRAINT IF EXISTS provider_identities_provider_check;

ALTER TABLE authentication.provider_identities
  ADD CONSTRAINT provider_identities_provider_check
  CHECK (provider IN ('google', 'github', 'facebook'));

ALTER TABLE authentication.oauth_states
  DROP CONSTRAINT IF EXISTS oauth_states_provider_check;

ALTER TABLE authentication.oauth_states
  ADD CONSTRAINT oauth_states_provider_check
  CHECK (provider IN ('google', 'github', 'facebook'));
