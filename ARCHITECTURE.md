# Architecture

## Current system

```mermaid
flowchart TD
  U[Visitor] --> F[Next.js client workload form]
  F --> LS[(Browser localStorage)]
  F --> CE[Deterministic TypeScript cost engine]
  P[Static pricing catalog] --> CE
  CE --> R[Cost summary and price-ranked alternatives]
```

## Data flow

1. A visitor adds one or more workload rows and enters provider, model, monthly request volume, average input/output tokens, task, quality preference, repeated-prefix share, and batch-eligible share.
2. The browser saves the form state in localStorage.
3. On submit, the client validates basic numeric/provider fields and calls the deterministic cost engine.
4. The engine looks up per-million-token prices, calculates baseline spend, then applies caching, batch, and optional committed-capacity assumptions in sequence.
5. The UI displays totals, per-workload savings, and the three cheapest price alternatives.

## Stack rationale

Next.js App Router, React, and TypeScript provide a familiar typed web stack and a path to server routes for future AI intake and report APIs. Tailwind CSS supports the current responsive interface without a dashboard template. The current prototype deliberately has no database or external API dependency.

## Cost and latency bounds

The current calculator makes no LLM calls, so its LLM spend and LLM latency are both zero. The required natural-language intake is not implemented. When added, it should be server-side, validate a strict JSON schema, cap input length, rate-limit by IP, enforce a hard $5/day key budget, set request timeouts, and fall back to manual input on every failure. The app should not run a second model call to calculate costs.

## Scaling to 10,000 reports/day

Move report data from localStorage to a managed Postgres service, store only the minimum required workload data, and use opaque unguessable report IDs. Put rate limiting at an edge/API gateway, queue email delivery, and cache immutable report summaries. Use server-side pagination/retention policies and monitor p95 API latency, database saturation, email failures, and LLM daily spend. Generate OG images on demand with caching. The deterministic calculator can remain a pure shared module and be tested independently.

## Known gaps

The current ZIP does not contain natural-language intake, backend lead capture, email delivery, public report persistence, OG generation, model quality tiers, routing savings, CI, or a production deployment. Do not describe those as shipped until implemented and verified.
