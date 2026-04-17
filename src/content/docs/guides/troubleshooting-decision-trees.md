---
title: "Troubleshooting Decision Trees"
description: "Use these trees before opening support tickets. Each branch is designed for deterministic recovery."
---

Use these trees before opening support tickets. Each branch is designed for deterministic recovery.

## Tree 1: Auth and Org Scope Failures

Symptom: `401` or `403` on API calls.

1. Does `Authorization: Bearer <token>` exist?
2. If no, add it and retry.
3. If yes, call `POST /v1/console/auth/service-token` to refresh token.
4. Retry the same request with new token.
5. If still failing, call `GET /v1/console/auth/my-orgs`.
6. Does `x-org-id` match one returned org UUID?
7. If no, set `x-org-id` to a valid membership org and retry.
8. If yes, collect `X-Request-ID` + response body and escalate.

## Tree 2: Callback Signature Failures (Tool and Webhook)

Symptom: receiver rejects callbacks as unauthorized or invalid signature.

1. Confirm raw request bytes are captured before JSON parsing.
2. Rebuild signed payload as `${x-foh-timestamp}.${rawBody}`.
3. Verify shared secret is the current configured secret.
4. Check server clock skew is within replay window (`300s` recommended).
5. If signature still fails, print:
   - timestamp header value
   - body byte length
   - computed signature prefix (first 8 chars only)
6. If inputs look correct but mismatch persists, rotate secret and retest.

## Tree 3: Webhook Delivery Failures

Symptom: missing events, repeated retries, or high failure rate.

1. Query `GET /v1/console/webhooks/{id}/deliveries`.
2. If no deliveries exist, verify webhook registration URL and org.
3. If deliveries show repeated `5xx`, make receiver return `2xx` only after durable accept.
4. If deliveries show repeated `4xx`, treat as signature/auth config bug and run Tree 2.
5. Query `GET /v1/console/webhooks/observability` for aggregate failure trends.
6. If failures continue, include `X-FOH-Delivery`, status, and `X-Request-ID` in escalation.

## Tree 4: Retry and Idempotency Failures

Symptom: duplicate side effects or inconsistent mutation outcomes.

1. For each `POST`/`PATCH`/`DELETE`, confirm `Idempotency-Key` is set.
2. On timeout/network failure, retry with the same key and same payload.
3. On `429`/`5xx`, apply exponential backoff with jitter.
4. On `400`/`401`/`403`/`404`, stop retries and fix root cause first.
5. If duplicate records appear, inspect whether keys were reused with different payloads.
6. Standardize key format: `<operation>-<timestamp>-<random>` and keep one key per logical action.

## Escalation Packet (Required)

If a tree cannot resolve the issue, provide:

1. exact command
2. request headers
3. request payload
4. response status and body
5. `X-Request-ID`
6. next hypothesis already tested
