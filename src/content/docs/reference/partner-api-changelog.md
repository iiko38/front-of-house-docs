---
title: "Partner API Changelog"
description: "Initial production release."
---

## 2026-04-14

Initial production release.

- 22 operations across agents, leads, conversations, webhooks, org, and reporting resource groups.
- Service-token authentication via `Authorization: Bearer <token>` + `X-Org-Id` header.
- Idempotency key support on all mutation endpoints via `X-Idempotency-Key` header.
- `API-Version` response header on all endpoints — value matches `info.version` in `Docs/PARTNER_OPENAPI.yaml`.
- `@front-of-house/sdk` TypeScript client available (`packages/sdk-ts`).
- `@front-of-house/tool-sdk` tool contract SDK available (`packages/tool-sdk`): Zod schemas for 5 canonical tool types, auth helper, structured response types.

See `Docs/PARTNER_OPENAPI.yaml` for full specification.
See `Docs/PARTNER_QUICKSTART.md` for onboarding guide.
