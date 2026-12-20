# Tests

## Automated tests in this snapshot

| File | Coverage | Run command |
|---|---|---|
| `src/lib/costEngine.test.ts` | Baseline token spend; caching zero and nonzero cases; batch zero case; committed-capacity 20% assumption; no double-counting bound; multi-workload aggregation; recommendation count/positive savings; invalid request validation | `npm test` |

The suite uses Node's built-in test runner and TypeScript type stripping; it does not add a third-party test framework. The double-counting assertion checks that reported lever savings never exceed baseline spend and that baseline minus optimized spend equals total monthly savings.

## Required tests not yet implemented

- Two tests for LLM structured-output/schema validation: **not applicable yet because no LLM intake endpoint or parser exists in this project snapshot**.
- UI/browser tests and API abuse-protection tests: not implemented.

Do not claim the assignment's minimum eight tests or LLM-validation coverage until these tests exist and pass.
