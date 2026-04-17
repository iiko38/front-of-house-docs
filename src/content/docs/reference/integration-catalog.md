---
title: "Integration Catalog"
description: "This catalog defines which integration surfaces are production-relevant today and how to choose the right path without reading private implementation notes."
---

This catalog defines which integration surfaces are production-relevant today and how to choose the right path without reading private implementation notes.

## Channels and control surfaces

Choose by launch risk and expected delivery profile:

- **Phone runtime (`/v1/twilio/*`)**: lowest friction for outbound voice use-cases with stable behavior in production deployments.
- **Web widget runtime (`/v1/console/*` + SDK call patterns)**: fastest path for web-first voice products.
- **Webhook-driven automations**: preferred for CRM or scheduling workflows where delivery guarantees and retries matter.

## Provider map (publicly exposed behavior)

| Domain | Provider | Current status | Default path | Where to configure |
|---|---|---|---|---|
| TTS | OpenAI | production | Primary in live media stack | `POST /v1/console/agents/{id}/draft` + publish |
| TTS | ElevenLabs | available | Opt-in/provider-specific profile | Partner configuration in agent draft |
| STT | OpenAI | production | Primary speech recognition path | platform voice runtime settings |
| STT | Azure (planned) | pilot | future expansion path | provider profile and routing policy |
| Webhooks | Internal delivery worker | production | standard tool flow | `POST /v1/console/webhooks` |
| SDK | TypeScript | production | generated from OpenAPI + manual wrapper | packages under `packages/sdk-ts` |
| SDK | Python pilot | pilot only | limited operation surface | packages under `packages/sdk-python` |

## Capability matrix

### Voice startup and responsiveness

Use this when you are choosing a stack for user-facing latency:

- If latency for first audio is your top constraint, stay on the OpenAI default path.
- If you need provider-specific quality experiments, isolate tests per environment and use feature flags for fallback.
- For deterministic behavior during incidents, keep one fallback provider contract per endpoint.

### Reliability posture

For each integration class:

- **Critical paths** (`agents`, `webhooks`, `auth`): treat as immutable and avoid runtime profile churn.
- **High-churn paths** (`optional voice providers`, `experimental fallback profiles`): guard with staged rollout and clear rollback criteria.

## What to implement next

When adding a new provider, publish three things before marketing it:

1. Required configuration fields.
2. Readiness checklist (success and failure modes).
3. Rollback plan for that provider profile.

A provider without a rollback plan should remain in docs-only status until ready.

## References

- `guides/start-by-goal.md`
- `guides/troubleshooting-decision-trees.md`
- `reference/error-model.md`

