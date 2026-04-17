---
title: 'Docs Quality Scorecard (FOH vs ElevenLabs + Vapi)'
---
# Docs Quality Scorecard (FOH vs ElevenLabs + Vapi)

Date: 2026-04-17

Purpose: force an objective quality bar for API reference + guides + SDK docs.

## Scoring rubric (0-10)

| Area | Weight | ElevenLabs | Vapi | FOH (current) | Gap vs best |
|---|---:|---:|---:|---:|---:|
| Time-to-first-success quickstart | 15% | 9.0 | 8.5 | 8.3 | -0.7 |
| Role-based task recipes (build real agent fast) | 15% | 8.5 | 9.0 | 8.8 | -0.2 |
| Auth/security/debug clarity | 10% | 8.5 | 7.5 | 8.2 | -0.3 |
| API/SDK reference ergonomics | 15% | 8.5 | 8.5 | 7.5 | -1.0 |
| SDK parity and code-path depth (TS/Python) | 15% | 8.5 | 8.5 | 7.0 | -1.5 |
| Integration catalog discoverability | 10% | 8.5 | 9.0 | 5.5 | -3.5 |
| Enterprise trust surface (SLA/compliance/uptime) | 10% | 9.0 | 9.0 | 6.0 | -3.0 |
| Hosted docs operational reliability | 10% | 9.0 | 9.0 | 9.0 | 0.0 |

Weighted total:

- ElevenLabs baseline: **8.7 / 10**
- Vapi baseline: **8.6 / 10**
- FOH current: **7.6 / 10**

## Why FOH is not at 10 yet

1. Python SDK remains pilot-scope and has narrower surface than TypeScript.
2. Integration discovery is still too thin versus competitor UX (provider/category/use-case browsing).
3. Enterprise trust pages (SLA/uptime/compliance matrix) are not first-class in public docs IA.
4. Public docs snippet execution is not yet CI-enforced for all onboarding examples.

## To reach 10/10

1. Add integration catalog + provider matrix (status, capability, latency/profile fit).
2. Add enterprise trust pack pages: uptime/status path, SLA expectations, compliance table, incident playbook.
3. Expand Python SDK parity and keep TS/Python snippets runnable for top operations.
4. Add public-docs acceptance + snippet execution gates in CI.
5. Add secret-redaction regression checks for generated docs/build artifacts.

## Hard acceptance gate

Do not call docs "10/10" until:

- hosted routes `/guides/*`, `/reference/*`, and `/api` all return `200`,
- at least one external coding agent passes end-to-end onboarding with no private references,
- SDK usage examples compile/run for both TypeScript and Python paths.
- role-based recipes can be executed without private context or human interpretation.

## Current backlog-linked gap work (2026-04-17)

Immediate priorities to move from 7.2 to 9.5+:

1. Close `BACK-249` by expanding Python SDK parity in high-value partner operations.
2. Close `BACK-250` by adding snippet execution checks for public docs examples.
3. Close `BACK-251` by adding secret-redaction checks for docs export/build artifacts and logs.
4. Close `BACK-255` by publishing an integration/provider matrix.
5. Close `BACK-256` by publishing an enterprise trust pack.
6. Close `BACK-246` by triaging the Stainless Python target failure and documenting release decision.

## Evidence inputs for this scorecard

- Local captures:
  - `competitor_analysis/elevenlabs_full.png`
  - `competitor_analysis/vapi_full.png`
  - `competitor_analysis/elevenlabs_data.json`
  - `competitor_analysis/vapi_data.json`
- Local docs codebase sample:
  - `third_party/elevenlabs-ui/apps/www/content/docs/(root)/setup.mdx`
  - `third_party/elevenlabs-ui/apps/www/content/docs/(root)/usage.mdx`
  - `third_party/elevenlabs-ui/apps/www/content/docs/(root)/troubleshooting.mdx`
