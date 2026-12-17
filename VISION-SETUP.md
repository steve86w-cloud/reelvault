# V5.4 vision setup (not deployed)

1. Apply the quota migration in the existing Supabase project.
2. Set Edge Function secrets OPENAI_API_KEY, REELVAULT_OWNER_ID (the intended Supabase Auth user UUID), and REELVAULT_VISION_MODEL (an enabled vision model supporting structured outputs). Do not commit secrets. Configure provider budget and approve billing before use.
3. Deploy recognize-movies with gateway JWT verification disabled; the function explicitly verifies the bearer token with Supabase Auth and owner allowlist before any paid call.
4. Test authenticated owner, unauthenticated caller, other account, quota limit, oversized image, malformed image, and real single/multiple covers. No photos are written to the database. The API provider processes the photo; store:false does not guarantee zero provider retention.
5. Enable the client only after deployment. Ten attempts per UTC day, including provider failures. Manual imports remain available.
