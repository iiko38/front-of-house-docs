---
title: "External Agent Testing Guide"
description: "Use this guide when another coding agent should integrate without private docs or private repo access."
---

Use this guide when another coding agent should integrate without private docs or private repo access.

## Pass criteria (public docs only)

1. `POST /v1/console/auth/service-token` succeeds (`200`).
2. `GET /v1/console/auth/my-orgs` succeeds (`200`).
3. `GET /v1/console/agents?segment=all` succeeds (`200`).
4. One mutation succeeds with `Idempotency-Key`:
   - `POST /v1/console/agents`, or
   - `POST /v1/console/webhooks`.
5. Any failure is reported with a full evidence packet.

If any step cannot be completed from this public docs site and `/api`, treat it as a docs bug.

## Test setup

```bash
export FOH_API_URL="https://api.frontofhouse.okii.uk"
export FOH_EMAIL="operator@agency.com"
export FOH_PASSWORD="replace-me"
```

## Minimal scripted flow

1. Exchange credentials:

```bash
curl --request POST "$FOH_API_URL/v1/console/auth/service-token" \
  --header "Content-Type: application/json" \
  --data "{\"email\":\"$FOH_EMAIL\",\"password\":\"$FOH_PASSWORD\"}"
```

2. Resolve org:

```bash
curl --request GET "$FOH_API_URL/v1/console/auth/my-orgs" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN"
```

3. Read call:

```bash
curl --request GET "$FOH_API_URL/v1/console/agents?segment=all" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

4. Mutation call:

```bash
curl --request POST "$FOH_API_URL/v1/console/agents" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "Idempotency-Key: agent-test-create-001" \
  --header "Content-Type: application/json" \
  --data '{"name":"Agent Test Flow","type":"custom"}'
```

## Evidence packet format (required)

```text
command: <exact command>
headers: <request headers>
payload: <request body>
status: <http status>
response: <response body>
x-request-id: <value or n/a>
timestamp_utc: <iso timestamp>
```

## Quality gates for this docs surface

- No step may require private files, internal runbooks, or support-only knowledge.
- Header names must exactly match `/api` (`Authorization`, `x-org-id`, `Idempotency-Key`).
- Every failure class must have a recovery path.
- At least one successful read + one successful write path must be documented end-to-end.

## Related guides

- `guides/partner-quickstart.md`
- `guides/authentication-and-org-scope.md`
- `guides/error-handling-and-debugging.md`
