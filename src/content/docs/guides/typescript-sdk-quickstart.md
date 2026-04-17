---
title: "TypeScript SDK Quickstart"
description: "Use this path when your integration service is Node.js/TypeScript."
---

Use this path when your integration service is Node.js/TypeScript.

## Installation

Primary:

```bash
npm install @front-of-house/sdk
```

If npm publishing is unavailable in your environment, use the public repo directly:

```bash
npm install github:iiko38/front-of-house-sdk-typescript
```

## Minimal auth + list flow

```typescript
import { FohClient, getServiceToken } from "@front-of-house/sdk";

const baseUrl = "https://api.frontofhouse.okii.uk";
const email = process.env.FOH_EMAIL!;
const password = process.env.FOH_PASSWORD!;
const orgId = process.env.FOH_ORG_ID!;

const { token } = await getServiceToken(email, password, { baseUrl });

const client = new FohClient({ token, orgId, baseUrl });
const { agents } = await client.agents.list();

console.log("agents:", agents.length);
```

## First mutation with idempotency

```typescript
import { generateIdempotencyKey } from "@front-of-house/sdk";

const key = generateIdempotencyKey("create-agent");
const created = await client.agents.create(
  { name: "SDK Quickstart Agent", type: "custom" },
  key,
);

console.log("agent id:", created.id);
```

## Error handling pattern

```typescript
import { FohApiError } from "@front-of-house/sdk";

try {
  await client.webhooks.list();
} catch (error) {
  if (error instanceof FohApiError) {
    console.error("status:", error.status);
    console.error("error:", error.message);
    console.error("detail:", error.detail);
    console.error("remediation:", error.remediation);
  }
}
```

## Production checks

1. set `orgId` explicitly on every client instance
2. use idempotency keys for POST/PATCH/DELETE operations
3. capture and log `X-Request-ID` from response headers
4. retry only retry-safe operations

## Related

- `guides/authentication-and-org-scope.md`
- `guides/idempotency-retries-and-rate-limits.md`
- `guides/error-handling-and-debugging.md`
