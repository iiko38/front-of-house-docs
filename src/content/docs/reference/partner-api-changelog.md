---
title: "Partner API Changelog"
description: "Initial production release."
---

## 2026-04-14

Initial production release.

- 24 operations across auth, agents, leads, conversations, webhooks, org, and reporting resource groups.
- Service-token authentication via `Authorization: Bearer <token>` and org scoping via `x-org-id`.
- Idempotency key support on mutation endpoints via `Idempotency-Key`.
- `API-Version` response header on all endpoints.
- Public TypeScript SDK and Python SDK pilot repos connected through Stainless.

See `openapi/partner-openapi.yaml` for the canonical contract.
