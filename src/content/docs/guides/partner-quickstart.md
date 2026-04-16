---
title: "Partner Quickstart"
description: "From zero to a verified integration in under 15 minutes."
---

From zero to a verified integration in under 15 minutes.

---

## Prerequisites

- A Front Of House account with partner API access enabled
- A service token (generate one in the FOH Console -> Settings -> API)
- Your org UUID (visible in Console -> Settings -> General)
- A shared tool signing secret (for `x-foh-signature` verification)
- Node.js >= 18

---

## Install the SDKs

```bash
npm install @front-of-house/sdk @front-of-house/tool-sdk
```

- `@front-of-house/sdk` - Partner API client (agents, leads, webhooks, reporting).
- `@front-of-house/tool-sdk` - Tool endpoint helpers (auth verification, signature verification, schema validation, response builders).

Python pilot SDK (currently limited surface: auth + agents/webhooks pilot resources):

```bash
pip install -e packages/sdk-python
```

---

## Partner security model (required)

Treat every integration as two separate trust boundaries:

1. FOH runtime -> your tool endpoints:
   - Verify `Authorization`, `x-org-id`, `x-foh-timestamp`, and `x-foh-signature`.
   - Enforce a replay window (default `300s`) and use raw request bytes for signature checks.
   - Use `createToolAuthMiddleware` or `verifyToolRequest` from `@front-of-house/tool-sdk`.
2. FOH API -> your outbound webhook receiver:
   - Verify `X-FOH-Signature-V2` (`v1=...`) using canonical input `${x-foh-timestamp}.${rawBody}` and your webhook secret.
   - Enforce a replay window (recommended: `300s`) using `X-FOH-Timestamp`.
   - Keep `X-FOH-Signature` (`sha256=...`) as a compatibility fallback while migrating existing receivers.
   - Treat `X-FOH-Delivery` as a stable delivery ID for dedupe/observability across retries.
3. Secret handling:
   - Keep service tokens and signing secrets server-side only.
   - Rotate secrets on compromise and redeploy immediately.

---

## Authenticate - your first API call

Set your credentials as environment variables:

```bash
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
})

const { agents } = await client.agents.list()
console.log(`You have ${agents.length} agent(s)`)
```

Expected response shape:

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

---

## Implement a booking tool endpoint

The FOH runtime calls your tool endpoint when an agent needs to perform a booking action. Your server must:

1. Verify the inbound request is from the FOH runtime (auth + signature + replay window).
2. Validate the tool call arguments match the expected schema.
3. Execute your business logic (for example create a booking in your system).
4. Return a structured `ToolResponse`.

### Minimal handler (Express)

If you prefer Express instead of the Node `http` reference example, install the extra dependencies first:

```bash
npm install express zod
```

```typescript
import express from 'express'
import {
  captureRawBody,
  createToolAuthMiddleware,
  validateToolCall,
  createToolResponse,
  createErrorResponse,
  ToolAuthError,
} from '@front-of-house/tool-sdk'
import { ZodError } from 'zod'

const app = express()

// Preserve raw request bytes so signature verification is deterministic.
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

    console.log('Booking requested:', args)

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
      res.status(401).json(
        createErrorResponse('booking_request', err.message, 'AUTH_ERROR'),
      )
      return
    }
    if (err instanceof ZodError) {
      res.status(400).json(
        createErrorResponse('booking_request', err.message, 'VALIDATION_ERROR'),
      )
      return
    }
    res.status(500).json(
      createErrorResponse('booking_request', 'Internal error', 'INTERNAL_ERROR'),
    )
  }
})

app.listen(3001, () => console.log('Tool server listening on :3001'))
```

### Register your tool URL with the FOH runtime

Once your server is deployed, tell the FOH runtime where to call it:

```typescript
await client.agents.patchDraft(agentId, {
  tool_endpoints: {
    booking_request: 'https://your-server.example.com/tool/booking',
  },
})
```

The runtime should call this URL with:

- `Authorization: Bearer <token>`
- `x-org-id`
- `x-foh-timestamp`
- `x-foh-signature`

`verifyToolRequest` and `createToolAuthMiddleware` validate both org scope and FOH authenticity.

---

## Handle errors

| Error class | When thrown | HTTP status to return |
|-------------|-------------|-----------------------|
| `ToolAuthError` | Missing or invalid auth/signature headers, org mismatch, stale replay window | `401` |
| `ZodError` | Tool call args do not match the schema for that tool ID | `400` |

All error responses should use `createErrorResponse(toolId, message, code)` so the FOH runtime can relay structured errors to the conversation.

---

## Available tool IDs

The following tool IDs are currently defined in `@front-of-house/tool-sdk`:

| Tool ID | Purpose |
|---------|---------|
| `booking_request` | Book a property viewing or appointment |
| `availability_check` | Check availability for a date/time slot |
| `crm_task` | Create a task in your CRM |
| `follow_up_message` | Schedule a follow-up message |
| `lead_status_update` | Update lead status in your system |

Validate args for any of these with `validateToolCall(toolId, args)`.

---

## Verify your integration

Before going live, run the partner contract verifier against your API (or FOH staging):

```bash
node scripts/verify-partner-contract.mjs \
  --base-url https://api.frontofhouse.okii.uk \
  --service-token $FOH_SERVICE_TOKEN \
  --org-id $FOH_ORG_ID
```

Expected output (all checks pass):

```
Verifying partner contract against: https://api.frontofhouse.okii.uk

  OK health: HTTP 200, API-Version: 2026-04-14
  OK version_match: "2026-04-14" matches spec
  OK auth_check: HTTP 200
  OK required_headers: API-Version, Content-Type, and X-Request-ID present
  OK error_model: HTTP 401, error="Unauthorized - Missing token"
  OK idempotency_semantics: Stable retry behavior across 7 idempotent Partner API mutations

Result: 6 passed, 0 failed, 0 skipped
```

To save a JSON report for your CI artifacts:

```bash
node scripts/verify-partner-contract.mjs \
  --base-url https://api.frontofhouse.okii.uk \
  --service-token $FOH_SERVICE_TOKEN \
  --org-id $FOH_ORG_ID \
  --report partner-contract-report.json
```

---

## Reference implementation

See [`examples/booking-tool/`](../examples/booking-tool/README.md) for a complete, typechecked reference implementation using Node's built-in `http` module (no framework dependency).

---

## Next steps

- [`Docs/PARTNER_OPENAPI.yaml`](PARTNER_OPENAPI.yaml) - Full OpenAPI 3.1 contract for the partner API surface.
- [`Docs/PARTNER_API_VERSIONING.md`](PARTNER_API_VERSIONING.md) - Versioning policy, header semantics, breaking change rules, deprecation timeline.
- [`packages/sdk-ts/README.md`](../packages/sdk-ts/README.md) - Full SDK reference (all resources, error types, idempotency).
