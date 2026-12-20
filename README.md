# SpendLens — LLM Cost Optimizer

SpendLens is a Next.js and TypeScript prototype for engineers and founders who want to estimate monthly LLM API spend across multiple workloads. It calculates token-based costs and models prompt-caching, batch-eligibility, and committed-capacity assumptions; it is currently a local prototype, not a production billing or routing service.

## Current status

- [x] Multi-workload manual input for six provider groups (OpenAI, Anthropic, Google, DeepSeek, Mistral, Groq-hosted open-weight models).
- [x] Browser-local persistence for workload inputs.
- [x] Deterministic token-cost calculation and sequential caching, batch, and committed-capacity estimates.
- [x] Price-ranked alternatives (not quality-validated recommendations).
- [ ] Plain-English LLM intake with schema validation and manual fallback.
- [ ] Quality-tier evidence and model downgrade/routing calculations.
- [ ] Backend lead capture, transactional email, rate limiting, and daily LLM spend cap.
- [ ] Persisted shareable report URLs and dynamic Open Graph images.
- [ ] Public deployment, demo video, and screenshots.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Environment variables

None are required for the current manual calculator. Do not add API keys to client-side code. The future LLM intake must use a server route and a provider key stored only in the deployment environment.

## Decisions and trade-offs

1. **Manual calculator first:** it remains usable without an LLM key, but the required natural-language intake is not implemented yet.
2. **Browser localStorage:** keeps setup friction low and avoids collecting personal data, but does not sync across devices or create shareable reports.
3. **Deterministic arithmetic:** pricing math stays in TypeScript rather than an LLM, making assumptions inspectable and repeatable.
4. **Price-ranked alternatives:** useful as a cost shortlist, but not a quality recommendation; task-specific benchmark tiers are still needed before suggesting a model switch.
5. **Sequential optimization levers:** caching is applied first, batch discount only to the non-cached share, then the assumed 20% committed-capacity discount to the remaining cost. This avoids subtracting the same spend twice in the implemented estimate, but provider-specific eligibility still needs validation.

## Pricing caveat

Prices are a dated prototype snapshot and can change by model, region, tier, cache mode, and batch eligibility. See [PRICING_SOURCES.md](./PRICING_SOURCES.md). Confirm all rates and model identifiers against provider pages before relying on the estimates.

## Deployment

No live deployment URL has been configured or verified. Deploy the repository to Vercel or another supported Next.js host only after completing the missing production features and checks.
