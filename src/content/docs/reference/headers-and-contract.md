---
title: "Headers and Request Contract"
description: "This page is the canonical header checklist for the FOH Partner API."
---

This page is the canonical header checklist for the FOH Partner API.

## Core request headers

| Header | Required | Purpose |
|---|---|---|
| `Authorization: Bearer <token>` | yes (except token issuance) | caller authentication |
| `x-org-id: <org-uuid>` | yes for org-scoped endpoints | tenant scoping |
| `Idempotency-Key: <key>` | required for mutation retries | safe replay of writes |
| `Content-Type: application/json` | required for JSON bodies | payload parsing |
| `X-Request-ID: <id>` | recommended | client-side traceability |

## Core response headers

| Header | Meaning |
|---|---|
| `API-Version` | active API contract date version |
| `X-Request-ID` | request correlation id for support/debug |
| `Content-Type` | response media type |

## Webhook-specific headers (FOH -> your endpoint)

| Header | Purpose |
|---|---|
| `X-FOH-Timestamp` | replay-window input |
| `X-FOH-Signature-V2` | signed payload authenticity |
| `X-FOH-Delivery` | stable delivery id for dedupe |
| `X-FOH-Signature` | legacy compatibility signature |

## Contract notes

- Header names are case-insensitive in HTTP, but keep canonical casing in code/docs.
- Send org-scoping headers explicitly on every org-scoped request.
- Keep idempotency keys unique per logical write action.
