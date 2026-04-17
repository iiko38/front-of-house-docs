---
title: "Error Model"
description: "FOH Partner API uses a stable JSON error envelope."
---

FOH Partner API uses a stable JSON error envelope.

## Envelope

```json
{
  "error": "Human-readable error message",
  "detail": { "optional": "structured detail payload" },
  "remediation": "optional actionable hint"
}
```

`error` is always present. `detail` and `remediation` may be absent.

## Response categories

| Class | Meaning | Caller action |
|---|---|---|
| `400` | invalid request | fix payload/params |
| `401` | auth missing or invalid | refresh/reissue token |
| `403` | permission or org access denied | correct org/role |
| `404` | resource not found in scope | re-check ids and org |
| `429` | request pressure limit exceeded | backoff and retry |
| `5xx` | server-side failure | retry safely, escalate with request id |

## Debugging requirements

Capture:

1. request method + path
2. request headers (redact secrets)
3. request body
4. response status
5. response body
6. `X-Request-ID`

See `guides/error-handling-and-debugging.md` for operational workflow.
