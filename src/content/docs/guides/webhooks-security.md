---
title: "Webhooks Security and Delivery Handling"
description: "FOH sends outbound webhook events to your endpoint. Validate each request before processing."
---

FOH sends outbound webhook events to your endpoint. Validate each request before processing.

## Required headers

- `X-FOH-Timestamp`
- `X-FOH-Signature-V2`
- `X-FOH-Delivery`
- legacy compatibility: `X-FOH-Signature`

## Signature model

`X-FOH-Signature-V2` signs this exact payload:

```text
${x-foh-timestamp}.${rawBody}
```

Use your shared webhook secret and reject messages outside your replay window (recommended: `300` seconds).

## Receiver requirements

1. read raw request bytes (not parsed JSON)
2. verify signature before parsing payload
3. enforce timestamp replay window
4. dedupe by `X-FOH-Delivery`
5. return `2xx` quickly after durable acceptance

## Minimal verification checklist

- secret matches registration secret
- signature validation passes
- timestamp is fresh
- delivery id has not been processed before

## Retry and failure behavior

- treat duplicate `X-FOH-Delivery` as already-processed success
- on transient downstream failures, return `5xx`
- on validation/auth failures, return `4xx`

## Register a webhook endpoint

```bash
curl --request POST "$FOH_API_URL/v1/console/webhooks" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: webhook-register-001" \
  --header "Content-Type: application/json" \
  --data '{"url":"https://example.com/foh/webhook"}'
```

## Observability endpoints

- `GET /v1/console/webhooks/{id}/deliveries`
- `GET /v1/console/webhooks/observability`

Use these to inspect failure rates and delivery behavior.
