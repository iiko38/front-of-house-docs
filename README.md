# Front Of House Docs

Public developer docs site for Front Of House.

## Repo Structure

- `docs-source/` - synced sanitized content exported from the private source repository
- `src/content/docs/` - Astro/Stainless docs pages
- `src/content.config.ts` - explicit Starlight docs collection registration for deterministic local and hosted builds
- `scripts/sync-docs-source.mjs` - converts `docs-source/` into build-ready docs pages and public assets

## Guide Surface

- `guides/partner-quickstart`
- `guides/authentication-and-org-scope`
- `guides/typescript-sdk-quickstart`
- `guides/python-sdk-pilot`
- `guides/agent-lifecycle`
- `guides/webhooks-security`
- `guides/idempotency-retries-and-rate-limits`
- `guides/error-handling-and-debugging`
- `guides/agent-testing`

## Local Development

```bash
pnpm install
pnpm dev
```

The `dev`, `build`, and `check` scripts all run the source-sync step first.

## Deploy Expectations

Pushes to `main` should trigger a Stainless-hosted build for the staging domain.

If the hosted site still shows scaffold/example content after a push:

1. Confirm the latest commit exists on `main`.
2. Confirm the guide/reference files exist under `src/content/docs/`.
3. Confirm the Stainless project is linked to `iiko38/front-of-house-docs` on branch `main`.
4. Confirm the build history in the Stainless dashboard shows a build for the latest push.
5. If the site still serves `/` and `/api` only, treat it as a project-linkage or deploy-sync issue, not a prose-content issue.

## Public Sources

- TypeScript SDK: `https://github.com/iiko38/front-of-house-sdk-typescript`
- Python SDK: `https://github.com/iiko38/front-of-house-sdk-python`
- OpenAPI mirror: `https://github.com/iiko38/front-of-house-openapi`
