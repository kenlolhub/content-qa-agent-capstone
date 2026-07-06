# Content QA Agent

**A human-in-the-loop AI agent that reviews marketing and social content — text, translations, and in-image copy — before it goes out, and hands the human reviewer a structured, evidence-backed report instead of a pass/fail score.**

> **This is a sanitized capstone version of a live, internally-deployed MVP.** Internal integrations, real content, and organization identity have been replaced with a generic re-implementation, mock model provider, and fictional example content, for privacy and security. See [`docs/privacy_and_sanitization.md`](docs/privacy_and_sanitization.md) for exactly what was changed and why.

**The specific problem this agent targets:** organizations that publish the *same* piece of content across three distinct markets — **International** (English), **Hong Kong** (Traditional Chinese), and **Mainland China** (Simplified Chinese) — and need every version to say the same thing, not just read cleanly on its own.

Built for Kaggle's **AI Agents: Intensive Vibe Coding Capstone Project** — Agents for Business track.

---

## Overview

Communications and marketing teams that operate in and around Greater China typically don't publish once — they publish **three times**: an International version in English, a Hong Kong version in Traditional Chinese, and a Mainland China version in Simplified Chinese. Every post goes through several rounds of human revision, in three scripts, before it publishes. This agent runs *after* a human has already drafted and revised all three versions, as one more structured check before anything goes live — it never replaces the editor and never decides to publish anything.

## Problem Statement

The idea for this agent came directly from doing the job it now assists with. As a social media manager who also serves as the final human reviewer for a small content team, the recurring problem was concrete: after a draft has been revised 15, 20, or more times across three market versions, **the human stops seeing their own draft.** Small errors hide in plain sight — a stray double space, a subtle typo, one market's version that quietly says something different from the other two. None of these are dramatic mistakes. That's exactly why they survive to publication. And a mismatch between markets is worse than a typo: it means International, Hong Kong, and Mainland China audiences are silently being promised different things.

When an early version of this agent was shared with two content creators on the team, both independently found it caught mistakes they had missed on their own re-reads: a hard-to-notice typo, an extra space, and a phrase in one market's version that had been mistranslated relative to the others. That was the moment this stopped being a side experiment and became worth building properly.

## Solution

The **Content QA Agent** takes a draft — the International (English) version plus, optionally, the Hong Kong (Traditional Chinese) and/or Mainland China (Simplified Chinese) versions, image OCR text, event/link details — and runs it through a small team of specialist checkers coordinated by an orchestrator, producing one structured, explainable **Content QA Report**: a qualitative readiness label, a ranked list of findings with reasoning and evidence, a suggested rewrite per market, an explicit per-market parity check, and a list of what still needs human or source confirmation. No score. No grade. No auto-publish, no auto-edit. See [`examples/`](examples/) for two full worked reports.

## What Makes This an Agent

This is not one big prompt. It's a coordinated pipeline where each stage has a distinct, narrow job, and the orchestrator merges their outputs into one report:

- Multiple **specialist checkers** run independently (style/clarity, factual claims, event-info completeness, privacy/policy risk, cross-market parity across International/Hong Kong/Mainland China), each with its own prompt and its own narrow responsibility.
- An **orchestrator** fans work out to those checkers and collects structured findings back — see [`docs/architecture.md`](docs/architecture.md).
- A **model adapter** lets the same orchestration logic run against Gemini, an OpenAI-compatible endpoint, or a deterministic mock provider — the pipeline shape doesn't change based on which model is actually doing the reasoning.
- An **aggregator** deduplicates and prioritizes findings into one coherent, non-scoring report rather than dumping five separate outputs on the reviewer.
- The system stops at a **human decision point** by design — see [Key Concepts](#key-concepts) below.

## Key Features

- Grammar and clarity review (typos, spacing artifacts, tone)
- Factual/claim consistency checks, including research-overclaim detection
- Event information validation (date, time, venue, registration link completeness)
- Style and brand-voice review
- Platform-specific rewrite suggestions
- Risk assessment: privacy, political sensitivity, misinformation, research misrepresentation
- **Cross-market parity checking across three markets** — does the Hong Kong (Traditional Chinese) version, and the Mainland China (Simplified Chinese) version, each say the *same thing* as the International (English) version — not just read fine as a standalone translation? A version that genuinely matches is reported as aligned, not flagged by default (see [`examples/sample_output_01.md`](examples/sample_output_01.md) for this precision in action).
- Image/in-image-text (OCR) consideration as part of the same review, not a separate pass
- Structured, qualitative readiness label with reasoning — never a numeric score or grade (see [`docs/architecture.md`](docs/architecture.md#design-principle-advisory-not-autonomous))

## Agent Workflow

```
Draft submitted (Intl + optional HK + optional Mainland versions) → Input Normalizer → Orchestrator
   → [Style/Clarity, Fact/Claim, Event-Info, Risk/Policy, Cross-Market Parity, (optional) Visual/OCR] checkers, in parallel
   → Evidence + Confidence Aggregator
   → Structured QA Report
   → Human Editor Decision (accept / revise / reject)
```

Full diagram and per-stage explanation: [`docs/architecture.md`](docs/architecture.md).

## Architecture

![Architecture diagram](assets/architecture-diagram.svg)

See [`docs/architecture.md`](docs/architecture.md) for the reasoning behind each stage, why this is genuinely a multi-agent system rather than one prompt, and a real engineering trade-off worth knowing about (image resolution vs. OCR reliability when a vision model is in the loop).

## Technologies Used

Honest list — this public prototype vs. the production system it's based on:

| | This public prototype | The production system it's based on |
|---|---|---|
| Orchestration | Plain Node.js, no framework | Workflow-automation platform (visual, node-based orchestration) |
| Language reasoning | Model-adapter abstraction; runs in `mock` mode with zero API keys, or pluggable to Gemini/OpenAI-compatible endpoints | Multiple LLMs, each routed to the task it's individually strongest at |
| Vision/OCR | Accepts OCR text as an input field (no live image call, to keep the public demo dependency-free) | A vision-capable model doing real OCR + visual description over downscaled images |
| Structured outputs | Plain JSON, validated shape (see [`src/utils/schemas.js`](src/utils/schemas.js)) | JSON Schema–validated report contract |
| Trigger / write-back | CLI demo (`node src/app.js`) | Triggered from within the team's existing task-tracking tool, with results posted back there automatically |
| Credentials | `.env.example` placeholders only, `mock` provider needs none | Managed via the automation platform's own credential store — see [`docs/privacy_and_sanitization.md`](docs/privacy_and_sanitization.md) |

## Example Input and Output

1. [`examples/sample_input_01.md`](examples/sample_input_01.md) → [`examples/sample_output_01.md`](examples/sample_output_01.md) — a social post that has been through 20+ revisions, in all three market versions: a spacing artifact and a typo in the International version, a Hong Kong version that correctly matches, and a Mainland China version with a real date/offer mismatch (the class of error that motivated this project).
2. [`examples/sample_input_02.md`](examples/sample_input_02.md) → [`examples/sample_output_02.md`](examples/sample_output_02.md) — a research-announcement post with an overclaimed medical claim, missing event details, and a participant-privacy concern.

## How to Run the Demo

Zero dependencies, zero API keys required — the default mode uses a deterministic mock model provider so anyone can run the full pipeline end-to-end.

```bash
git clone <this-repo-url>
cd content-qa-agent-capstone
node src/app.js
```

This runs both example drafts through the full orchestrator → specialist checkers → aggregator pipeline and prints the structured JSON plus a human-readable Markdown report for each.

To point it at a real model instead of the mock provider, copy `.env.example` to `.env`, set `LLM_PROVIDER` (`gemini` | `openai`) and the relevant API key, then rerun. See [`src/utils/model_adapter.js`](src/utils/model_adapter.js).

## Evaluation

See [`docs/evaluation.md`](docs/evaluation.md) for the full write-up. Short version: this was evaluated qualitatively against representative review cases and real reviewer feedback (see [Problem Statement](#problem-statement)), not a large labeled benchmark. The metric that mattered in practice was **pickup rate** — whether a human reviewer actually acted on a suggestion — not a raw detection score.

## Privacy and Governance

This public repository deliberately does **not** include: internal task-tracker content, unpublished research, internal policy documents, staff directory data, credentials of any kind, or production logs. It does not identify the organization the production system was built for. Full explanation: [`docs/privacy_and_sanitization.md`](docs/privacy_and_sanitization.md).

## Limitations

Honestly stated in [`docs/limitations.md`](docs/limitations.md) — highlights: cannot guarantee factual correctness without real sources, may over-flag sensitive topics, multilingual nuance still needs a human, image/video review is simplified in this public demo, and institutional policy interpretation stays a human call.

## Future Work

See [`docs/future_work.md`](docs/future_work.md): editor feedback loop, deeper retrieval grounding, richer multimodal (carousel/video) review, real multi-model routing by task, platform-fit scoring, native trigger/write-back integration, and an audit-trail dashboard.

## Key Concepts

Concepts from the course this project demonstrates, and where:

- **Multi-agent orchestration** — [`src/agent/orchestrator.js`](src/agent/orchestrator.js) coordinates independent specialist checkers (including a three-way International/Hong Kong/Mainland China cross-market comparison) and an aggregator; see [`docs/architecture.md`](docs/architecture.md).
- **Security features** — no secrets in code or version control; `.env.example` ships empty; see [`docs/privacy_and_sanitization.md`](docs/privacy_and_sanitization.md) and [`.env.example`](.env.example).
- **Deployability** — the production system this is based on is already live in daily use inside a real organization's workflow, not a one-off demo; the public prototype here runs with zero setup (`node src/app.js`, no install step, no API key).
- **Agent skills / structured tool use** — each specialist checker is a narrowly scoped, independently callable capability with its own prompt contract (see [`src/prompts/`](src/prompts/)), coordinated rather than folded into one prompt.

## Course Reflection

This project applies the capstone course's core ideas directly: natural-language-driven, AI-assisted development; decomposing a fuzzy human problem ("editors miss small mistakes after many revisions") into a coordinated set of narrow agent responsibilities; structured, validated tool/model outputs instead of freeform text; treating evaluation and guardrails (no scoring, no auto-publish) as first-class product decisions, not afterthoughts; and designing from day one for a real deployment target rather than a one-off demo — which is exactly why a production version of this already exists and this repository is the sanitized capstone telling that story honestly.

## Acknowledgements

Developed as a capstone project for Kaggle's **AI Agents: Intensive Vibe Coding Course with Google**.

## License

[MIT](LICENSE)
