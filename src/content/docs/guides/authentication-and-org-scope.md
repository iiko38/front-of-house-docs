---
title: "Authentication and Org Scope"
description: "This guide defines the exact auth and tenancy model for public FOH API calls."
---

This guide defines the exact auth and tenancy model for public FOH API calls.

## Required auth model

1. Exchange account credentials via `POST /v1/console/auth/service-token`.
2. Send `Authorization: Bearer <token>` on all protected endpoints.
3. Send `x-org-id: <org-uuid>` on org-scoped endpoints.

The token identifies the caller. The `x-org-id` header selects the org context and is enforced server-side.

## Endpoints

- Token issuance: `POST /v1/console/auth/service-token`
- Org discovery: `GET /v1/console/auth/my-orgs`

## Header contract

- `Authorization` (required except token issuance)
- `x-org-id` (required for most partner endpoints)
- `Idempotency-Key` (required for retry-safe mutation behavior)
- `X-Request-ID` (recommended for diagnostics)

See `reference/headers-and-contract.md` for details.

## Safe auth bootstrap

```bash
export FOH_API_URL="https://api.frontofhouse.okii.uk"
export FOH_EMAIL="operator@agency.com"
export FOH_PASSWORD="replace-me"
```

```bash
curl --request POST "$FOH_API_URL/v1/console/auth/service-token" \
  --header "Content-Type: application/json" \
  --data "{\"email\":\"$FOH_EMAIL\",\"password\":\"$FOH_PASSWORD\"}"
```

```bash
curl --request GET "$FOH_API_URL/v1/console/auth/my-orgs" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN"
```

## Correct org-selection behavior

- If a token is valid but not authorized for the selected org, expect `403`.
- If a resource exists in another org, treat `404` and `403` as possible scoped outcomes.
- Never reuse org IDs across tenants in test scripts.

## Failure matrix

| Status | Cause | Recovery |
|---|---|---|
| `401` | token missing/expired/invalid | re-issue service token |
| `403` | caller lacks org permission | resolve org via `my-orgs` and retry |
| `404` | resource not in selected org | re-list resources in active org |

## Security requirements

- Keep tokens server-side only.
- Do not embed service tokens in browser clients.
- Rotate credentials on suspicion of leakage.
- Log request IDs for each failure case.
