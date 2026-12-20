# Product metrics

## North Star

The North Star is **qualified workload analyses completed per week**. A qualified analysis has at least one valid workload, produces a result, and includes enough usage detail to make the estimate meaningful. This fits a lead-generation utility better than daily active users: most teams only revisit model costs when spend or architecture changes.

## Input metrics

1. **Landing-to-start rate:** visitors who begin entering a workload divided by unique landing visitors. This measures whether the value proposition is clear.
2. **Start-to-completion rate:** visitors who successfully calculate a result divided by those who start. This exposes confusing token, cache, or batch inputs.
3. **Qualified follow-up rate:** completed analyses with an explicit email/call opt-in divided by qualified completed analyses. This measures commercial intent without forcing email before value is shown.

## Instrumentation first

After a privacy notice and consent review, instrument page view, optimizer start, workload added/removed, validation error, analysis completed, and optional lead submitted. Record aggregate counts and coarse spend bands only; do not send prompts, email addresses, company names, or raw workload details to analytics. Add source/medium attribution and a report ID only after shareable reports exist.

## Direction-change threshold

If fewer than 30% of visitors who start the form complete an analysis after 100 starts, pause acquisition work and simplify intake. If completion is healthy but fewer than 3% of qualified reports generate an explicit follow-up after 100 qualified reports, interview users about trust, quality evidence, and whether the savings are actionable before adding more lead-capture friction.
