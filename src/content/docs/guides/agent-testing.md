---
title: "External Agent Testing Guide"
description: "Use this guide when you want an external coding agent to integrate with Front Of House without private handholding."
---

Use this guide when you want an external coding agent to integrate with Front Of House without private handholding.

The standard is simple: if a capable coding agent cannot complete this flow from public information alone, the public docs are not good enough yet.

---

## Success Criteria

The agent should be able to:

1. authenticate against the API,
2. verify the org context,
3. create or configure an agent,
4. connect a webhook or tool endpoint,
5. understand common failures and recover.

---

## Prerequisites

- A Front Of House account with partner API access enabled
- A service token
- Your org UUID
- Node.js 18+
- Optional: a local clone of the main Front Of House repo if you want to build the CLI from source

---

## Path A: API + SDK Only

This is the safest public path today.

1. Install the TypeScript SDK:

```bash
npm install @front-of-house/sdk @front-of-house/tool-sdk
```

2. Export credentials:

```bash
export FOH_SERVICE_TOKEN="your-service-token-here"
export FOH_ORG_ID="your-org-uuid-here"
```

3. Verify authentication by listing agents:

```typescript
import { FohClient } from "@front-of-house/sdk";

const client = new FohClient({
  token: process.env.FOH_SERVICE_TOKEN!,
  orgId: process.env.FOH_ORG_ID!,
});

const result = await client.agents.list();
console.log(result);
```

4. Follow `guides/partner-quickstart.md` to create webhooks, verify signatures, and complete your first integration loop.

---

## Path B: Build the CLI From Source

The CLI is not yet a separate public package. For now, build it from source from the main repository:

```bash
git clone https://github.com/iiko38/front-of-house.git
cd front-of-house
corepack pnpm -C packages/cli build
node packages/cli/dist/foh.js --help
```

Useful first commands:

```bash
node packages/cli/dist/foh.js auth login --email you@example.com --password 'your-password' --api-url https://api.frontofhouse.okii.uk
node packages/cli/dist/foh.js org list
node packages/cli/dist/foh.js setup --org <org-id> --agent-template viewing-request --agent-name "Demo Agent" --dry-run --json
node packages/cli/dist/foh.js diag --out foh-diag.json --json
```

Current limitation:

- CLI bug-report submission is not implemented yet.
- For now, keep the failing command, stderr, JSON output, and any `X-Request-ID` value from the API.

---

## Failure Recovery Checklist

### `401 Unauthorized`

- Service token is missing, expired, or wrong.
- Recreate the token and retry.

### `403 Forbidden`

- The token is valid but does not have access to the selected org.
- Confirm org membership and `FOH_ORG_ID`.

### `404 Not Found`

- Usually means the wrong agent, webhook, or template ID.
- Re-list the resource and retry with the canonical ID.

### Signature verification fails

- Use the raw request body.
- Verify `x-foh-timestamp` replay-window handling.
- Use the exact shared secret, not a console token.

### Setup or publish fails

- Treat setup/publish as fail-closed.
- Inspect the returned blocker or structured error.
- Do not silently continue with partial configuration.

---

## What Good Docs Look Like

A high-quality public docs surface lets an external coding agent:

- find the auth model quickly,
- find the canonical API contract quickly,
- find a shortest path to the first successful agent setup,
- detect common mistakes without guessing,
- escalate with enough evidence when a platform bug is likely.
