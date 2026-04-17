---
title: "Error Handling and Debugging"
description: "Use this guide to reduce time-to-resolution for API integration issues."
---

Use this guide to reduce time-to-resolution for API integration issues.

## Error envelope

FOH error responses use:

```json
{
  "error": "Human-readable summary",
  "detail": { "optional": "structured detail" },
  "remediation": "optional suggested fix"
}
```

## High-value status code map

| Status | Meaning | Typical fix |
|---|---|---|
| `400` | request schema/validation problem | correct payload shape/field values |
| `401` | auth failure | refresh token, check bearer formatting |
| `403` | org permission denied | verify org membership and role |
| `404` | resource missing or out-of-scope | re-list ids in current org |
| `429` | throttled or concurrency pressure | backoff and retry |
| `5xx` | transient server failure | retry with same idempotency key |

## Capture request IDs

Always log:

- outgoing request metadata
- response status/body
- response `X-Request-ID` header

`X-Request-ID` is required for actionable support/debug escalation.

## SDK handling

TypeScript:

```typescript
import { FohApiError } from "@front-of-house/sdk";

try {
  await client.agents.list();
} catch (error) {
  if (error instanceof FohApiError) {
    console.error(error.status, error.message, error.detail, error.remediation);
  }
}
```

## Escalation evidence packet

```text
command: <exact command>
headers: <request headers>
payload: <request body>
status: <http status>
response: <response json/text>
x-request-id: <header value>
timestamp_utc: <iso timestamp>
```

If this packet is incomplete, debug is slower and usually non-actionable.
