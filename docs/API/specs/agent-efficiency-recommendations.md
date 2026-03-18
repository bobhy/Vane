<!--
  STATUS: DRAFT — not yet approved for implementation.
  Do NOT act on these recommendations unless the user explicitly asks you to implement them.
  This file is a holding area for ideas to discuss and prioritize later.
-->

# Agent Efficiency Recommendations

Ideas for making Vane faster and more economical while staying helpful.
These are not yet prioritized or approved — treat as a backlog for future discussion.

---

## Model Selection

- **Classifier**: Use a small, fast model (3–7B). It's just routing, not reasoning — quality matters less than speed here.
- **Researcher**: Use a mid-size model (7–14B). It only calls tools; tool-call accuracy matters more than prose quality.
- **Writer**: Reserve the largest/best model here — this is what the user actually reads.

## Mode Defaults

- Default to `balanced` (6 iterations, reasoning visible).
- Use `speed` (2 iterations) automatically for conversational follow-ups that the classifier marks as simple.
- `quality` (25 iterations) is expensive — only expose it explicitly, never as a default.

## Search Result Budget

- Set `maxResultsPerQuery` to 5–8 and `maxTotalResults` to 15–20.
  The context builder already enforces a token budget; more results rarely improve the writer's output.
- Stagger queries (already in place) — don't collapse them back to parallel.

## Writer Prompt

- The current writer prompt requires *every sentence* to be cited and responses ≥2000 words in quality mode.
  For speed/balanced, consider adding a `systemInstructions` default like:
  > "Be concise. Prefer bullet points over paragraphs for factual answers."
- Relax the citation rule from "every sentence" to "key facts only" for speed/balanced modes —
  the current requirement significantly inflates token output.

## Chat History Depth

- The researcher currently slices to `chatHistory.slice(-10)` (`researcher/index.ts:52`).
- For speed mode, reduce to 3–5 turns — sufficient for most follow-ups and shrinks the prompt.

## Ollama-Specific Settings

- Set `num_ctx` (context window) deliberately to match actual prompt sizes — larger values are slower.
- Tune `num_batch` for throughput if running multiple concurrent queries.
- Use `temperature: 0` for the classifier — faster sampling and more deterministic routing.

## Things to Avoid

- Don't use `quality` mode as a default — 25 × (LLM call + tool execution) is the worst-case path.
- Don't include full uploaded file `initialContent` in every researcher iteration — it grows the prompt
  linearly with iterations. Consider injecting file content only on the first pass or on demand.
