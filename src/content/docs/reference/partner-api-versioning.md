---
title: "Partner API Versioning Policy"
description: "The Partner API is calendar-versioned. The version string is a date (`YYYY-MM-DD`) representing when the contract was last changed in a meaningful way."
---

## Current version: `2026-04-14`

The Partner API is calendar-versioned. The version string is a date (`YYYY-MM-DD`) representing when the contract was last changed in a meaningful way.

---

## Version header

Every API response includes:

```
API-Version: 2026-04-14
```

Partners can read this header to confirm which contract version the live API is implementing. The value is the canonical version from `packages/core/src/api-version.ts`, enforced in CI by `parity:api-version`.

---

## Versioning scheme

| Change type | Example | Version impact |
|-------------|---------|----------------|
| **Breaking** | remove an operation, rename a required field, change a required field's type, remove a required response field | New date version, 90-day deprecation window required first |
| **Additive** | add an optional field, add a new operation, add an enum value | No version bump required; header date stays the same |
| **Non-behavioural** | fix a typo in a description, add an example, clarify an error message | No version bump |

---

## Partner Stability Guarantees

The following guarantees apply to published Partner API contracts:

| Surface | Guarantee |
|---------|-----------|
| Existing endpoint paths + methods | Stable within the current `API-Version`. |
| Required request/response fields | Stable within the current `API-Version`. |
| Optional fields | May be added without version bump; never retroactively made required in the same version. |
| Enum values | New values may be added; clients must handle unknown values safely. |
| Error envelope (`error`, optional `detail|details|remediation`) | Stable across versions. |

Deprecation/removal SLA:
1. Any breaking removal/rename is marked deprecated in OpenAPI and changelog first.
2. Minimum deprecation window is 90 days before removal.
3. Removal ships only with a new calendar version date.
4. Partners should monitor both `API-Version` header and changelog entries.

---

## Breaking change policy

1. The field or operation is marked `deprecated: true` in `Docs/PARTNER_OPENAPI.yaml` with a `description` note of the planned removal date (minimum 90 days from the deprecation commit).
2. A changelog entry is added to `Docs/PARTNER_API_CHANGELOG.md` under a forthcoming version heading.
3. After the deprecation window, the breaking change is released under a new date version.
4. Partners are expected to monitor the `API-Version` header and the changelog.

---

## Sync invariant

`packages/core/src/api-version.ts` `PARTNER_API_VERSION` and `Docs/PARTNER_OPENAPI.yaml` `info.version` must always match. The CI gate `parity:api-version` (`node scripts/check-openapi-version-sync.mjs`) enforces this and runs in `verify:full`.

If you bump the version, update both files in the same commit.

---

## Verifying your integration

Run against any accessible API base URL to confirm version compatibility:

```bash
node scripts/verify-partner-contract.mjs --base-url https://api.frontofhouse.okii.uk
```

With authentication:

```bash
node scripts/verify-partner-contract.mjs \
  --base-url https://api.frontofhouse.okii.uk \
  --service-token $FOH_SERVICE_TOKEN \
  --org-id $FOH_ORG_ID
```

See `Docs/PARTNER_QUICKSTART.md` for full onboarding guidance.

`verify-partner-contract.mjs` now validates behavioral contract assumptions, not just route reachability:
- response headers (`API-Version`, `Content-Type`, `X-Request-ID`)
- canonical JSON error shape (`error` + optional `detail|details|remediation`)
- retry stability with a shared `Idempotency-Key` (when auth credentials are supplied)
