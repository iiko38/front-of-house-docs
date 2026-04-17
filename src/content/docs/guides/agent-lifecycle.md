---
title: "Agent Lifecycle: Create -> Draft -> Validate -> Publish"
description: "This guide documents the safest lifecycle for production agent changes."
---

This guide documents the safest lifecycle for production agent changes.

## Lifecycle sequence

1. `POST /v1/console/agents` (create)
2. `GET /v1/console/agents/{id}/draft` (inspect current draft)
3. `PATCH /v1/console/agents/{id}/draft` (apply changes)
4. `POST /v1/console/agents/{id}/validate` (pre-publish checks)
5. `POST /v1/console/agents/{id}/publish` (promote draft)
6. `GET /v1/console/agents/{id}/readiness` (read readiness badge)

## Example mutation flow

```bash
curl --request POST "$FOH_API_URL/v1/console/agents" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: lifecycle-create-001" \
  --header "Content-Type: application/json" \
  --data '{"name":"Lifecycle Agent","type":"custom"}'
```

```bash
curl --request PATCH "$FOH_API_URL/v1/console/agents/$FOH_AGENT_ID/draft" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: lifecycle-patch-001" \
  --header "Content-Type: application/json" \
  --data '{"voice":{"tts_provider":"openai","stt_provider":"openai"}}'
```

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
  --header "Idempotency-Key: lifecycle-publish-001" \
  --header "Content-Type: application/json" \
  --data '{}'
```

## Rollback approach

- Keep previous agent configuration snapshots.
- Use draft updates + validate before every publish.
- If publish degrades behavior, patch draft to prior known-good config and publish again.

## Operational guardrails

- never reuse idempotency keys across different payloads
- always log `X-Request-ID` for each validation/publish call
- treat failed validation as a release blocker, not a warning
