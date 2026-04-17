---
title: "Partner Quickstart"
description: "From zero to a first successful integration in under 15 minutes."
---

From zero to a first successful integration in under 15 minutes.

## What you will finish

1. Exchange credentials for a service token.
2. Resolve and set your org scope.
3. Make your first authenticated read call.
4. Create and publish an agent safely.
5. Register one webhook callback endpoint.
6. Capture enough evidence to debug failures without private support.

## Prerequisites

- A Front Of House account with partner API access
- Email/password for `POST /v1/console/auth/service-token`
- Org UUID (from `GET /v1/console/auth/my-orgs`)
- Base URL: `https://api.frontofhouse.okii.uk`
- Node.js 18+ (if using SDK examples)

## Step 0: set environment variables

```bash
export FOH_API_URL="https://api.frontofhouse.okii.uk"
export FOH_EMAIL="operator@agency.com"
export FOH_PASSWORD="replace-me"
```

## Step 1: get a service token

```bash
curl --request POST "$FOH_API_URL/v1/console/auth/service-token" \
  --header "Content-Type: application/json" \
  --data "{\"email\":\"$FOH_EMAIL\",\"password\":\"$FOH_PASSWORD\"}"
```

Expected: HTTP `200` with `{"token":"..."}`.

Set token for next steps:

```bash
export FOH_SERVICE_TOKEN="replace-with-token"
```

## Step 2: resolve your org UUID

```bash
curl --request GET "$FOH_API_URL/v1/console/auth/my-orgs" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN"
```

Set your selected org:

```bash
export FOH_ORG_ID="replace-with-org-uuid"
```

## Step 3: first authenticated call

```bash
curl --request GET "$FOH_API_URL/v1/console/agents?segment=all" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "X-Request-ID: quickstart-list-agents-001"
```

Expected: HTTP `200` with an `agents` array.

## Step 4: create an agent (retry-safe)

```bash
curl --request POST "$FOH_API_URL/v1/console/agents" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: quickstart-create-agent-001" \
  --header "Content-Type: application/json" \
  --data '{"name":"Quickstart Agent","type":"custom"}'
```

Expected: HTTP `200` with an `id` field. Save it as `FOH_AGENT_ID`.

## Step 5: validate and publish draft

Validate:

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/validate" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Content-Type: application/json" \
  --data '{}'
```

Publish:

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/publish" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: quickstart-publish-agent-001" \
  --header "Content-Type: application/json" \
  --data '{}'
```

## Step 6: register a webhook

```bash
curl --request POST "$FOH_API_URL/v1/console/webhooks" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: quickstart-register-webhook-001" \
  --header "Content-Type: application/json" \
  --data '{"url":"https://example.com/foh/webhook"}'
```

Expected: HTTP `200` with webhook registration payload.

## Common failure recovery

- `401 Unauthorized`: token missing, expired, or malformed.
- `403 Forbidden`: token does not have permission in the chosen org.
- `404 Not Found`: wrong resource id or resource belongs to another org.
- `400 Bad Request`: payload shape mismatch (check API reference schema).
- `429`: backoff and retry with the same `Idempotency-Key`.

When escalating a failure, include:

1. exact command
2. request headers
3. request body
4. response status and body
5. `X-Request-ID` from response headers

## Next guides

- `guides/authentication-and-org-scope.md`
- `guides/agent-lifecycle.md`
- `guides/webhooks-security.md`
- `guides/idempotency-retries-and-rate-limits.md`
- `guides/error-handling-and-debugging.md`
