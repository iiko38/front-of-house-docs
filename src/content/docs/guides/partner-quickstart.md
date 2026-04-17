---
title: "Partner Quickstart"
description: "From zero to a verified integration in under 15 minutes."
---

From zero to a verified integration in under 15 minutes.

---

## What you'll accomplish

By the end of this guide you can:

- exchange credentials for a service token,
- make an authenticated API call,
- create or configure a first agent,
- register one external endpoint (tool or webhook),
- verify signatures and recover from common failures.

## Start by goal

- Unsure where to begin: `guides/start-by-goal.md`
- Want a complete command sequence: `guides/end-to-end-recipes.md`
- Hit an error and need deterministic recovery: `guides/troubleshooting-decision-trees.md`

## Prerequisites

- A Front Of House account with partner API access enabled
- A service token (generate one in the FOH Console ? Settings ? API)
- Your org UUID (Console ? Settings ? General)
- A shared tool signing secret (for `x-foh-signature` verification)
- Node.js >= 18

## Install the SDKs

```bash
npm install @front-of-house/sdk @front-of-house/tool-sdk
```

Python pilot SDK (currently limited surface: auth + agents/webhooks pilot resources):

```bash
python -m pip install -e packages/sdk-python
```

## One-screen checklist (fastest path)

1. **Authenticate**
   - Exchange credentials for a token via `/v1/console/auth/service-token`.
2. **Verify identity and org scope**
   - Call `listMyOrgs` and copy a valid org UUID.
3. **Make first successful call**
   - Call `agents.list()` and confirm a valid response.
4. **Create/prepare an agent**
   - Create one if needed.
5. **Register one callback**
   - Add either one tool endpoint or one webhook URL.
6. **Run verification**
   - Use partner contract verifier and keep its report for your release record.

If any step fails, jump to _Common failure modes_ and then `guides/troubleshooting-decision-trees.md` before asking for support.

## Partner security model (required)

Treat every integration as two separate trust boundaries:

1. FOH runtime -> your tool endpoints:
   - Verify `Authorization`, `x-org-id`, `x-foh-timestamp`, and `x-foh-signature`.
   - Enforce a replay window (default `300s`) and use raw request bytes for signature checks.
   - Use `createToolAuthMiddleware` or `verifyToolRequest` from `@front-of-house/tool-sdk`.
2. FOH API -> your outbound webhook receiver:
   - Verify `X-FOH-Signature-V2` (`v1=...`) using `${x-foh-timestamp}.${rawBody}` and your webhook secret.
   - Enforce a replay window (default `300s`) using `X-FOH-Timestamp`.
   - Keep `X-FOH-Signature` (`sha256=...`) as a compatibility fallback while migrating existing receivers.
   - Treat `X-FOH-Delivery` as a stable delivery ID for dedupe/observability across retries.
3. Secret handling:
   - Keep service tokens and signing secrets server-side only.
   - Rotate secrets immediately on suspected leakage and redeploy before continuing.

## Authenticate and get your first API response

Set your credentials as environment variables:

```bash
export FOH_API_URL="https://api.frontofhouse.okii.uk"
export FOH_SERVICE_TOKEN="your-service-token-here"
export FOH_ORG_ID="your-org-uuid-here"
export FOH_TOOL_SIGNING_SECRET="your-shared-signing-secret"
```

Then make your first call:

```typescript
import { FohClient } from '@front-of-house/sdk'

const client = new FohClient({
  token: process.env.FOH_SERVICE_TOKEN!,
  orgId: process.env.FOH_ORG_ID!,
  baseUrl: process.env.FOH_API_URL!,
})

const result = await client.agents.list()
console.log(result)
```

Equivalent `curl` command:

```bash
curl --request GET "$FOH_API_URL/v1/console/agents?segment=all" \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID" \
  --header "X-Request-ID: $(uuidgen)"
```

Expected shape (successful):

```json
{
  "agents": [
    {
      "id": "agt_...",
      "name": "Front Desk",
      "agent_type": "voice",
      "status": "active"
    }
  ]
}
```

## Implement a booking tool endpoint

The FOH runtime calls your tool endpoint when an agent needs to perform a booking action. Your server must:

1. Verify inbound request authenticity (auth + signature + replay window).
2. Validate tool call arguments.
3. Execute business logic.
4. Return a structured `ToolResponse`.

### Minimal handler (Express)

If you prefer Express instead of the Node `http` reference example, install:

```bash
npm install express zod
```

```typescript
import express from 'express'
import {
  captureRawBody,
  createToolAuthMiddleware,
  createErrorResponse,
  createToolResponse,
  ToolAuthError,
  validateToolCall,
} from '@front-of-house/tool-sdk'
import { ZodError } from 'zod'

const app = express()

app.use(express.json({ verify: captureRawBody as any }))

const ORG_ID = process.env.FOH_ORG_ID!
const TOOL_SIGNING_SECRET = process.env.FOH_TOOL_SIGNING_SECRET!

const verifyFohToolRequest = createToolAuthMiddleware({
  expectedOrgId: ORG_ID,
  signature: {
    secret: TOOL_SIGNING_SECRET,
    replayWindowSeconds: 300,
  },
  onAuthError: (err, _req, res, _next) => {
    res.status?.(401)
    res.json?.(createErrorResponse('booking_request', err.message, 'AUTH_ERROR'))
  },
})

app.post('/tool/booking', verifyFohToolRequest, (req, res) => {
  try {
    const args = validateToolCall('booking_request', req.body.args)

    res.json(
      createToolResponse('booking_request', {
        result: {
          confirmed: true,
          booking_id: crypto.randomUUID(),
        },
      }),
    )
  } catch (err) {
    if (err instanceof ToolAuthError) {
      res.status(401).json(createErrorResponse('booking_request', err.message, 'AUTH_ERROR'))
      return
    }
    if (err instanceof ZodError) {
      res.status(400).json(createErrorResponse('booking_request', err.message, 'VALIDATION_ERROR'))
      return
    }
    res.status(500).json(createErrorResponse('booking_request', 'Internal error', 'INTERNAL_ERROR'))
  }
})

app.listen(3001, () => console.log('Tool server listening on :3001'))
```

### Register your tool URL with the FOH runtime

After deploy, attach it to the agent:

```typescript
await client.agents.patchDraft(agentId, {
  tool_endpoints: {
    booking_request: 'https://your-server.example.com/tool/booking',
  },
})
```

FOH runtime will call with:

- `Authorization: Bearer <token>`
- `x-org-id`
- `x-foh-timestamp`
- `x-foh-signature`

`verifyToolRequest` and `createToolAuthMiddleware` validate both org scope and authenticity.

## Handle errors

Use this before opening support tickets:

| Error class | When seen | HTTP status |
|-------------|-----------|------------|
| `ToolAuthError` | Missing/invalid auth headers, org mismatch, stale replay window | `401` |
| `ZodError` | Tool arguments do not match schema | `400` |
| `BAD_GATEWAY` from runtime | Tool endpoint timeout/downstream outage | `502` |

All errors should use `createErrorResponse(toolId, message, code)`.

## Verify your integration

```bash
node scripts/verify-partner-contract.mjs \
  --base-url https://api.frontofhouse.okii.uk \
  --service-token $FOH_SERVICE_TOKEN \
  --org-id $FOH_ORG_ID
```

Expected output (all checks pass):

```bash
Verifying partner contract against: https://api.frontofhouse.okii.uk

  OK health: HTTP 200, API-Version: 2026-04-14
  OK version_match: "2026-04-14" matches spec
  OK auth_check: HTTP 200
  OK required_headers: API-Version, Content-Type, and X-Request-ID present
  OK error_model: HTTP 401, error="Unauthorized - Missing token"
  OK idempotency_semantics: Stable retry behavior across 7 idempotent Partner API mutations

Result: 6 passed, 0 failed, 0 skipped
```

To persist artifacts:

```bash
node scripts/verify-partner-contract.mjs \
  --base-url https://api.frontofhouse.okii.uk \
  --service-token $FOH_SERVICE_TOKEN \
  --org-id $FOH_ORG_ID \
  --report partner-contract-report.json
```

## Common failure modes

| Symptom | Likely cause | Fast recovery |
|---|---|---|
| `401 Unauthorized` | Missing/expired token | Re-auth at `auth/service-token`, replace token, retry with `Authorization: Bearer`. |
| `403 Forbidden` | Token valid but not scoped to org | Verify token belongs to org using `listMyOrgs` and set `FOH_ORG_ID`. |
| `404 Not Found` | Wrong IDs | Re-list agents/webhooks before using IDs. |
| Signature check fails | Wrong secret/raw body | Ensure middleware receives raw bytes and exact shared secret. |
| Repeated `403` on setup path | Incompatible migration state | Inspect response JSON + `X-Request-ID`, then re-run setup with unchanged org + clean idempotency keys. |

For full recovery branches, use `guides/troubleshooting-decision-trees.md`.

## Reference materials

- [`examples/booking-tool/`](../examples/booking-tool/README.md): complete reference for tool server + SDK call flow.
- [`Docs/PARTNER_OPENAPI.yaml`](PARTNER_OPENAPI.yaml): full contract.
- [`Docs/PARTNER_API_VERSIONING.md`](PARTNER_API_VERSIONING.md): header + versioning policy.
- [`packages/sdk-ts/README.md`](../packages/sdk-ts/README.md): SDK surface, auth, and error model.
- `guides/start-by-goal.md`: role-based route chooser (voice, widget, tool/webhook).
- `guides/end-to-end-recipes.md`: three deterministic implementation paths.
- `guides/troubleshooting-decision-trees.md`: fail-closed debugging trees.

## For AI and external agents

The docs are considered incomplete until a capable external coding agent can complete the following with public information only:

1. A first successful `agents.list()` call.
2. One successful `agents.create()` or `agents.patchDraft()` mutation.
3. One working callback registration (`tool_endpoints` or webhook).
4. A clean contract verification report (`verify-partner-contract`).

### AI/Human pass criteria

Use this as the acceptance contract before shipping docs changes:

1. `agents.list()` returns HTTP `200` with a parseable array of agents.
2. One agent mutation returns HTTP `200`/`201` and includes an id.
3. One callback registration returns HTTP `200`/`201`.
4. `node scripts/verify-partner-contract.mjs --report ...` completes with `status=passed` and no failures.
5. The above can be performed without references to private-only documentation.

### Unresolved failure packet (required)

Any unresolved issue must include:

- failing command (copy/paste exact)
- request headers and request body
- response status
- response body
- `X-Request-ID` from response headers
- next action taken

If all five items are not present, route issues are not actionable by support or other agents.
