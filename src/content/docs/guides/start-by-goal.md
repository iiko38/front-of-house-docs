---
title: "Start By Goal"
description: "Use this page to pick the fastest route based on what you are building."
---

Use this page to pick the fastest route based on what you are building.

## Inbound Voice (Phone) Flow

Choose this if your first production path is caller -> FOH agent -> live response.

1. Read `guides/partner-quickstart.md` for auth and trust-boundary setup.
2. Run `guides/end-to-end-recipes.md#recipe-1-inbound-voice-agent-phone-first`.
3. If anything fails, run:
   - `guides/troubleshooting-decision-trees.md#tree-1-auth-and-org-scope-failures`
   - `guides/troubleshooting-decision-trees.md#tree-2-callback-signature-failures-tool-and-webhook`

Definition of done:

- `agents.list` returns `200`.
- agent draft validates.
- publish succeeds.
- callback authenticity checks pass.

## Web Widget Self-Serve Flow

Choose this if your first path is browser widget/chat experience with a published FOH agent.

1. Read `guides/authentication-and-org-scope.md`.
2. Run `guides/end-to-end-recipes.md#recipe-2-web-widget-agent-web-first`.
3. If anything fails, run:
   - `guides/troubleshooting-decision-trees.md#tree-1-auth-and-org-scope-failures`
   - `guides/troubleshooting-decision-trees.md#tree-4-retry-and-idempotency-failures`

Definition of done:

- draft changes are saved with idempotency keys.
- `validate` returns pass (or no blocking errors).
- `publish` returns success and readiness is queryable.

## Tool and Webhook Integration Flow

Choose this if your first priority is trusted external actions and event delivery.

1. Read `guides/webhooks-security.md`.
2. Run `guides/end-to-end-recipes.md#recipe-3-tool--webhook-automation-flow`.
3. If anything fails, run:
   - `guides/troubleshooting-decision-trees.md#tree-2-callback-signature-failures-tool-and-webhook`
   - `guides/troubleshooting-decision-trees.md#tree-3-webhook-delivery-failures`

Definition of done:

- tool endpoint auth/signature verification passes.
- webhook registration succeeds.
- delivery retry behavior is understood and observable.

## Shared Guardrails

Keep these controls enabled on every path:

1. `x-org-id` must always match the token scope.
2. Use `Idempotency-Key` for all mutation requests.
3. Log `X-Request-ID` for every non-2xx response.
4. Treat validation failures as blockers, not warnings.
