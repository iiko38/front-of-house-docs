---
title: 'Docs Quality Scorecard (FOH vs ElevenLabs)'
---
# Docs Quality Scorecard (FOH vs ElevenLabs)

Date: 2026-04-17

Purpose: force an objective quality bar for API reference + guides + SDK docs.

## Scoring rubric (0-10)

| Area | Weight | ElevenLabs | FOH (current) | Gap |
|---|---:|---:|---:|---:|
| Quickstart clarity and time-to-first-success | 15% | 9.0 | 8.0 | -1.0 |
| Auth and security guidance | 10% | 9.0 | 8.0 | -1.0 |
| Error model and recovery paths | 10% | 9.0 | 8.0 | -1.0 |
| Webhook documentation and failure behavior | 10% | 9.0 | 8.0 | -1.0 |
| API reference completeness/usability | 20% | 9.0 | 8.0 | -1.0 |
| SDK docs quality (TS + Python) | 20% | 9.0 | 7.0 | -2.0 |
| Information architecture and discoverability | 10% | 9.0 | 8.0 | -1.0 |
| Operational reliability of hosted docs | 5% | 9.0 | 3.0 | -6.0 |

Weighted total:

- ElevenLabs baseline: **9.0 / 10**
- FOH current: **7.6 / 10**

## Why FOH is not at 10 yet

1. Hosted docs linkage is still wrong (`stldocs` serves `/api` and home, but guides/reference routes are `404`).
2. Python SDK is explicitly pilot-scope and has narrower surface than TypeScript.
3. SDK install paths/publishing state still need one canonical production path per language.

## To reach 10/10

1. Fix hosted docs linkage so all guide/reference routes are live and green in route checks.
2. Expand Python SDK coverage to parity for high-use resources.
3. Add runnable SDK snippets for every high-traffic API operation (TS + Python) in `/api`.
4. Add an automated public-docs acceptance test that reproduces full onboarding using only public artifacts.

## Hard acceptance gate

Do not call docs "10/10" until:

- hosted routes `/guides/*`, `/reference/*`, and `/api` all return `200`,
- at least one external coding agent passes end-to-end onboarding with no private references,
- SDK usage examples compile/run for both TypeScript and Python paths.

## Current backlog-linked gap work (2026-04-17)

Immediate priorities to move from 7.6 to 9.6+:

1. Close `BACK-247` by proving source -> Stainless build -> public route freshness for each sync cycle.
2. Close `BACK-238` by proving at least one external agent onboarding flow from public docs only.
3. Close `BACK-249` by expanding Python SDK parity in high-value partner operations.
4. Close `BACK-250` by adding snippet execution checks for public docs examples.
5. Close `BACK-251` by adding secret-redaction checks for docs export/build artifacts and logs.
