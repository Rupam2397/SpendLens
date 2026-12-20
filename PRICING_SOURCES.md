# Pricing sources

Prices in `src/lib/pricing.ts` are represented as USD per 1 million input/output tokens. The catalog's `checked` field is 2026-12-20. This file records the source pages; each entry still needs a model-by-model verification pass before production use.

| Provider | Models in code | Official pricing source | Verification note |
|---|---|---|---|
| OpenAI | GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna | https://developers.openai.com/api/docs/pricing | Current page search result shows matching listed standard input/output prices and cached-input rates. Batch pricing is tier-specific; the code's flat 50% assumption needs per-model confirmation. |
| Anthropic | Claude Opus 5.5, Sonnet 5.5, Haiku 5.5 | https://platform.claude.com/docs/en/about-claude/pricing | Model/rate mapping in code has not been independently confirmed in this review. Verify cache read/write and batch details. |
| Google | Gemini 4 Neon, Hydrogen, Carbon | https://cloud.google.com/model-garden/pricing | Model/rate mapping in code has not been independently confirmed in this review. |
| DeepSeek | DeepSeek V4 Pro, DeepSeek Flash | https://api-docs.deepseek.com/quick_start/pricing/ | Official page distinguishes cache-hit, cache-miss, peak/off-peak prices and current API model IDs. Current code uses simplified peak rates and should be updated to current official model identifiers and cache rates. |
| Mistral | Mistral Large 4, Small 4, Mistral 5 Nano, Mistral 5 Flash | https://docs.mistral.ai/inference/pricing | Official page lists these rates, including cached input for some models. Batch eligibility and discount are not represented per model in the current catalog. |
| Groq | GPT OSS 120B, GPT OSS 20B, Qwen 3.8 27B | https://console.groq.com/docs/model/openai/gpt-oss-120b and https://console.groq.com/docs/model/openai/gpt-oss-20b | Confirm exact currently available model IDs and pricing before submission; this review did not validate all three entries. |

## Important limitations

- Do not treat the whole catalog as verified merely because a provider URL is present.
- Prices may depend on model version, region, context length, service tier, cache mode, and batch mode.
- `batchDiscount` is currently a simplified percentage field and is not a universal provider guarantee.
- Committed capacity is a separate flat 20% assignment assumption, not a provider-published universal rate.
