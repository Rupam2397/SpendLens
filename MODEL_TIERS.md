# Model quality tiers

## Current status

The current code does not assign evidence-backed quality tiers. Its alternatives are sorted by estimated price only, and the UI already warns that quality is not verified. Therefore SpendLens must not claim that these alternatives meet a user's quality requirement.

## Required evidence before enabling quality-aware recommendations

For each task type (chat, classification/extraction, summarisation, code generation, RAG/Q&A, and agentic/multi-step), record:

- Model and dated version/endpoint.
- Tier label and the exact task being evaluated.
- Public benchmark/leaderboard or provider documentation URL.
- Benchmark date, metric, and any known caveats.
- Judgment note explaining why the evidence is relevant to the workload.

Until this evidence is collected, treat quality as unknown and show price comparisons as exploratory alternatives only. A benchmark score is not a guarantee of equivalent performance on an individual customer's prompts.
