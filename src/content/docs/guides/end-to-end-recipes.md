---
title: "End-to-End Recipes"
description: "These are deterministic public-only build paths. Each recipe includes expected outcomes and explicit failure branches."
---

These are deterministic public-only build paths. Each recipe includes expected outcomes and explicit failure branches.

## Shared Environment

```bash
export FOH_API_URL="https://api.frontofhouse.okii.uk"
export FOH_SERVICE_TOKEN="your-service-token-here"
export FOH_ORG_ID="your-org-uuid-here"
```

Required headers for every authenticated request:

- `Authorization: Bearer $FOH_SERVICE_TOKEN`
- `x-org-id: $FOH_ORG_ID`

---

## Recipe 1: Inbound Voice Agent (Phone-First)

Goal: create a voice-capable agent, validate draft, and publish.

### Step 1 - Create agent

```bash
curl --request POST "$FOH_API_URL/v1/console/agents" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe1-create-001" \
  --header "Content-Type: application/json" \
  --data '{"name":"Recipe1 Voice Agent","type":"custom"}'
```

Expected:

- HTTP `201`/`200`
- response includes `agent.id`

### Step 2 - Patch voice settings

```bash
curl --request PATCH "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/draft" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe1-draft-001" \
  --header "Content-Type: application/json" \
  --data '{"greeting":"Hi, this is Front Of House.","voice":{"tts_provider":"openai","stt_provider":"openai"}}'
```

Expected:

- HTTP `200`
- response includes updated draft object

### Step 3 - Validate and publish

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/validate" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Content-Type: application/json" \
  --data '{}'
```

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/publish" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe1-publish-001" \
  --header "Content-Type: application/json" \
  --data '{}'
```

Expected:

- validate returns HTTP `200` or structured `400` with actionable errors
- publish returns HTTP `200` on passing gates

Failure branches:

- `401`/`403`: `guides/troubleshooting-decision-trees.md#tree-1-auth-and-org-scope-failures`
- publish/validate rejects draft: `guides/troubleshooting-decision-trees.md#tree-4-retry-and-idempotency-failures`

---

## Recipe 2: Web Widget Agent (Web-First)

Goal: produce a web-facing agent config with safe mutation retries and readiness checks.

### Step 1 - Confirm org scope and baseline list call

```bash
curl --request GET "$FOH_API_URL/v1/console/agents?segment=all" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

Expected:

- HTTP `200`
- JSON includes `agents` array

### Step 2 - Create or reuse an agent and update web-facing copy

```bash
curl --request PATCH "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/draft" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe2-draft-001" \
  --header "Content-Type: application/json" \
  --data '{"name":"Recipe2 Web Agent","greeting":"Welcome to Front Of House chat.","goodbye":"Thanks, we will follow up shortly."}'
```

Expected:

- HTTP `200`
- returned draft includes `name`/`greeting` updates

### Step 3 - Validate, publish, and read readiness

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/validate" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Content-Type: application/json" \
  --data '{}'
```

```bash
curl --request POST "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/publish" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe2-publish-001" \
  --header "Content-Type: application/json" \
  --data '{}'
```

```bash
curl --request GET "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/readiness" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

Expected:

- publish returns HTTP `200`
- readiness endpoint returns HTTP `200` with readiness status payload

Failure branches:

- `401`/`403`: `guides/troubleshooting-decision-trees.md#tree-1-auth-and-org-scope-failures`
- duplicate/timeout mutation behavior: `guides/troubleshooting-decision-trees.md#tree-4-retry-and-idempotency-failures`

---

## Recipe 3: Tool + Webhook Automation Flow

Goal: harden external callback authenticity and delivery handling.

### Step 1 - Register webhook endpoint

```bash
curl --request POST "$FOH_API_URL/v1/console/webhooks" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: recipe3-webhook-001" \
  --header "Content-Type: application/json" \
  --data '{"url":"https://example.com/foh/webhook"}'
```

Expected:

- HTTP `201`/`200`
- response includes webhook `id`

### Step 2 - Verify delivery visibility

```bash
curl --request GET "$FOH_API_URL/v1/console/webhooks/$FOH_WEBHOOK_ID/deliveries" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

```bash
curl --request GET "$FOH_API_URL/v1/console/webhooks/observability" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

Expected:

- both endpoints return HTTP `200`
- delivery/observability payloads are parseable

### Step 3 - Validate callback authenticity in your receiver

Enforce these checks for every callback before business logic:

1. verify signature over `${x-foh-timestamp}.${rawBody}`
2. reject requests outside replay window (`300s` recommended)
3. dedupe by stable delivery identifier

Failure branches:

- signature/replay issues: `guides/troubleshooting-decision-trees.md#tree-2-callback-signature-failures-tool-and-webhook`
- delivery anomalies: `guides/troubleshooting-decision-trees.md#tree-3-webhook-delivery-failures`
- mutation retry mistakes: `guides/troubleshooting-decision-trees.md#tree-4-retry-and-idempotency-failures`

## Exit Gate

Recipe execution is complete only when:

1. all expected HTTP outcomes are observed,
2. you retain `X-Request-ID` for any non-2xx response,
3. failure branches are reproducible from public docs only.
