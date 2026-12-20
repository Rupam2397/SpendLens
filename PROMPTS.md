# Prompts

## Current implementation

No LLM prompt is currently used. The supplied source contains no plain-English intake endpoint, provider SDK, or prompt file. Cost calculations are deterministic TypeScript.

## Required future intake prompt (not wired into the app)

A future server-side intake prompt should request a JSON object containing a `workloads` array. Each workload should include `name`, `provider`, `model`, `requestsPerMonth`, `averageInputTokens`, `averageOutputTokens`, `taskType`, `qualityRequirement`, `repeatedPrefixPercent`, and `batchEligiblePercent`. Unknown values must be `null`, not guessed. The response must be validated against a runtime schema before the UI shows inferred values for review. The user must confirm/edit the values before calculation.

This is a design note, not a prompt currently executed by SpendLens. No failed prompt iterations can be truthfully documented yet.
