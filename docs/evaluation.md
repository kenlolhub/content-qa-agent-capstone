# Evaluation

This project was evaluated qualitatively against representative content-review cases, not against a large labeled benchmark. The goal was never full automation of editorial judgment — it was to **improve reviewer consistency and catch the class of small, easy-to-miss error that survives many rounds of human self-review.**

## Real-world signal that motivated this project

The person who built this system is a social media manager who also serves as the final human reviewer for a small team of content creators — think of the role as "project manager" for each piece of social content as it moves through drafting, translation, and revision. The recurring, concrete problem: after a draft has been revised 15, 20, even more times, the *human* stops seeing their own draft. Small issues hide in plain sight.

When an early version of this agent was shared with two of the team's content creators, both independently found that it caught mistakes they had missed on their own re-reads:

- A hard-to-notice typo.
- An extra space between words.
- A phrase in one market's version that had been mistranslated relative to the others — different meaning, not just different wording.

None of these are "big" mistakes individually. That is exactly why they survive human review — and exactly the gap this agent targets. See [`examples/sample_output_01.md`](../examples/sample_output_01.md) for a fictionalized reconstruction of this class of finding.

## Evaluation dimensions

| Dimension | What was tested |
|---|---|
| Factual accuracy | Does the agent flag unsupported or overclaimed statements? |
| Event completeness | Does it catch missing/ambiguous date, time, venue, or registration link? |
| Brand/style | Does it identify overly promotional or off-tone wording, and low-level issues like typos and spacing? |
| Risk sensitivity | Does it flag privacy, political, research-misrepresentation, or reputational risk? |
| Cross-market parity | Does it catch meaning drift between the International, Hong Kong (Traditional Chinese), and Mainland China (Simplified Chinese) versions of the same post, not just literal mistranslation — and does it correctly pass a market version that genuinely matches, rather than flagging every non-English version by default? |
| Usefulness | Are the recommendations specific and actionable for a human editor, with reasoning attached? |
| False positives | Does it over-warn on content that was already fine, eroding reviewer trust? |

## What "success" looked like in practice

Not a score. The metric that mattered was **pickup rate** — how often a human reviewer looked at a suggestion and actually acted on it. A technically "correct" flag that reviewers routinely ignore is a UX failure even if the underlying detection is right; a report full of true-but-unhelpful noise trains reviewers to stop reading it. This is why the aggregator (see [architecture.md](architecture.md)) prioritizes findings and keeps the report short and specific rather than exhaustive.

## Honest gaps in this evaluation

- No large-scale precision/recall numbers exist; this is qualitative, small-sample validation from real reviewer feedback, not a formal benchmark.
- The mock-provider demo in this public repository uses deterministic, rule-based detection (see [`src/utils/model_adapter.js`](../src/utils/model_adapter.js)) so judges can run it without API keys — its findings are illustrative of the target behavior, not a claim that the rules alone match full LLM-based review quality. See [limitations.md](limitations.md).
