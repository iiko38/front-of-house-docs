---
title: "Idempotency, Retries, and Rate Limits"
description: "This guide defines the retry contract for safe client behavior."
---

This guide defines the retry contract for safe client behavior.

## Idempotency key rules

- Header: `Idempotency-Key`
- Use on all mutation operations (`POST`, `PATCH`, `DELETE`)
- Scope: per org
- Retention window: 24 hours

When a retry uses the same key and same request semantics, the API returns the original result without re-executing the action.

## Key generation strategy

- include operation + timestamp + randomness
- keep one key per logical action
- never reuse a key for a different payload

Example key:

```text
publish-agent-2026-04-17T08:00:00Z-7f4f7f22
```

## Retry policy

Retry only on:

- network transport failures (timeout/reset)
- `429` throttling
- `5xx` server errors

Do not blind-retry on:

- `400` validation errors
- `401` auth errors
- `403` permission errors
- `404` not found errors

## Backoff recommendation

Use exponential backoff with jitter:

1. 300ms
2. 900ms
3. 2.7s
4. 8.1s
5. stop and escalate with evidence

## Example retry-safe mutation

```bash
curl --request POST "$FOH_API_URL/v1/console/webhooks" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: webhook-create-001" \
  --header "Content-Type: application/json" \
  --data '{"url":"https://example.com/foh/webhook"}'
```

If the request times out client-side, retry with the same `Idempotency-Key`.
