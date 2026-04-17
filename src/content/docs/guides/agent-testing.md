---
title: "External Agent Testing Guide"
description: "Use this when an external coding agent, junior engineer, or automated harness must integrate without private handholding."
---

Use this when an external coding agent, junior engineer, or automated harness must integrate without private handholding.

The rule is simple: if a capable agent cannot complete this path from public docs alone, the docs are incomplete.

Before starting, pick one objective path in `guides/start-by-goal.md` and run the matching recipe in `guides/end-to-end-recipes.md`.

## Success Criteria

The agent should finish these with only public references:

1. Authenticate against the API.
2. Verify org context.
3. Create or configure one agent.
4. Register one callback.
5. Run partner contract verification.

## Public-only prerequisites

- A Front Of House account with partner API access enabled
- A service token (FOH Console ? Settings ? API)
- Your org UUID (FOH Console ? Settings ? General)
- Node.js 18+

Optional but useful:

- `jq` for readable API JSON
- `uuidgen` for deterministic test IDs

## Path A: SDK + REST (recommended)

1. Install dependencies:

```bash
npm install @front-of-house/sdk @front-of-house/tool-sdk
```

2. Export credentials:

```bash
export FOH_SERVICE_TOKEN="your-service-token-here"
export FOH_ORG_ID="your-org-uuid-here"
```

3. Verify auth and list org-scoped agents:

```typescript
import { FohClient } from '@front-of-house/sdk'

const client = new FohClient({
  token: process.env.FOH_SERVICE_TOKEN!,
  orgId: process.env.FOH_ORG_ID!,
  baseUrl: 'https://api.frontofhouse.okii.uk',
})

const result = await client.agents.list()
console.log(JSON.stringify(result, null, 2))
```

4. Follow `guides/partner-quickstart.md` to add a callback endpoint and complete a first end-to-end mutation.

Expected pass result:

- `agents.list()` returns JSON, HTTP `200`.
- First mutation (`create`/`patchDraft`) returns successful resource payload.
- Callback registration call returns HTTP `200`/`201`.

If any step fails, jump to `guides/troubleshooting-decision-trees.md` and include a failure packet.

## Path B: Direct REST (when SDKs cannot be installed)

Authenticate and list org scoped agents:

```bash
curl --request POST 'https://api.frontofhouse.okii.uk/v1/console/auth/service-token' \
  --header 'Content-Type: application/json' \
  --data '{"email":"your@account.com","password":"your-password"}'
```

Then:

```bash
curl --request GET 'https://api.frontofhouse.okii.uk/v1/console/agents?segment=all' \
  --header "Authorization: Bearer $FOH_SERVICE_TOKEN" \
  --header "x-org-id: $FOH_ORG_ID"
```

If both calls succeed, continue with `create`, `patchDraft`, and callback registration using documented paths in [PARTNER_OPENAPI.yaml](PARTNER_OPENAPI.yaml).

## Path C: CLI from source (last resort)

The CLI is a private source of truth today. It is useful for diagnosis, not required for first-party onboarding:

```bash
git clone https://github.com/iiko38/front-of-house.git
cd front-of-house
corepack pnpm -C packages/cli build
node packages/cli/dist/foh.js --help
```

Useful commands:

```bash
node packages/cli/dist/foh.js setup --org <org-id> --agent-template viewing-request --agent-name "Demo Agent" --dry-run --json
node packages/cli/dist/foh.js diag --out foh-diag.json --json
```

## Failure Recovery for external agents

When anything fails, execute this checklist before escalating:

1. Capture full request and response payload.
2. Confirm status code and `X-Request-ID`.
3. Reproduce with one-command request from a clean shell.
4. Re-run contract verifier to isolate platform versus app-level failures.
5. Escalate only with evidence.

Use these recovery trees to keep diagnosis deterministic:

- Auth or org scoping failures: `guides/troubleshooting-decision-trees.md#tree-1-auth-and-org-scope-failures`
- Signature/authenticity failures: `guides/troubleshooting-decision-trees.md#tree-2-callback-signature-failures-tool-and-webhook`
- Webhook delivery failures: `guides/troubleshooting-decision-trees.md#tree-3-webhook-delivery-failures`
- Retry/idempotency failures: `guides/troubleshooting-decision-trees.md#tree-4-retry-and-idempotency-failures`

### `401 Unauthorized`

- Missing or expired token.
- Re-authenticate at `POST /v1/console/auth/service-token`.
- Retry in same environment with exact token variable.

### `403 Forbidden`

- Token lacks org membership or role.
- Use `listMyOrgs` to confirm membership.
- Retry with org UUID from that response.

### `404 Not Found`

- Agent/webhook/tool id mismatch or wrong org.
- Re-list agents and resources for the active org.

### Signature verification fails

- Ensure raw body middleware keeps byte-exact payload.
- Use same secret on both sides and synchronized clock.
- Keep replay window in sync (`300s` default).

## What good docs quality means (for AI and humans)

A public doc surface is good enough when:

- there is one obvious 5-step path to first success,
- every API failure has a recovery branch,
- required headers and token shape are unambiguous,
- there is a documented evidence path (`X-Request-ID`, `FOH` headers, contract check command),
- and no private runbook or internal-only routes are required.

If not met, the docs gap should be fixed before accepting the release.

## AI / external-agent pass criteria

### Pass

- First successful `agents.list()` call (HTTP `200`)
- One first-time agent mutation succeeds (`agent.create` or `agent.patchDraft`)
- Callback registration succeeds (`tool_endpoints` or webhook)
- `verify-partner-contract` exits with all checks green
- A complete failure packet is available when anything fails (below)

### No-pass (must fix before release)

- Any required step references private repository files or internal-only docs
- Developers must guess any auth header, endpoint, or payload shape
- A failed path cannot be reproduced from public docs with a failure packet

## Bug report format for AI agents and CLI users

When this guide fails, always include at least this block in the report:

```text
command: <exact command>
headers: <request headers>
payload: <request body>
status: <HTTP status>
response: <response body>
x-request-id: <value or n/a>
next-check: <next command/hypothesis>
```
