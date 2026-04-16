# Front Of House Docs

Public developer docs site for Front Of House.

## Repo Structure

- `docs-source/` - synced sanitized content exported from the private source repository
- `src/content/docs/` - Astro/Stainless docs pages
- `scripts/sync-docs-source.mjs` - converts `docs-source/` into build-ready docs pages and public assets

## Local Development

```bash
pnpm install
pnpm dev
```

The `dev`, `build`, and `check` scripts all run the source-sync step first.

## Public Sources

- TypeScript SDK: `https://github.com/iiko38/front-of-house-sdk-typescript`
- Python SDK: `https://github.com/iiko38/front-of-house-sdk-python`
- OpenAPI mirror: `https://github.com/iiko38/front-of-house-openapi`
