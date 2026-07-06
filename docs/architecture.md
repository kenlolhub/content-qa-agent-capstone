# Architecture

![Architecture diagram](../assets/architecture-diagram.svg)

## Why this is a multi-agent system, not one prompt

A single "review this post" prompt to one model tends to produce a shallow, generic pass. Real editorial review problems — factual overclaim, missing event logistics, privacy exposure, cross-language meaning drift — each require a different kind of attention and, often, a different tool or model strength. So the agent is decomposed into an **orchestrator** plus **specialist checkers**, each independently prompted and independently testable:

| Stage | Responsibility |
|---|---|
| **Input Normalizer** | Accepts a draft (`text`, `platform`, `language`, optional `imageOcrText`, `eventDate`, `links`) and produces one normalized, validated internal representation. |
| **Orchestrator Agent** | Fans work out to the specialist checkers, waits for their structured findings, and hands everything to the aggregator. This is the seam where checkers could run in parallel, be swapped, or have new ones added without touching the others. |
| **Style / Clarity Checker** | Grammar, typos, double spaces, tone and brand-voice consistency. This is the checker that catches what a human misses after 15–20 revision passes on the same draft — see [Evaluation](evaluation.md). |
| **Fact / Claim Checker** | Flags unsupported or overclaimed factual/research statements and marks which claims still need source verification. |
| **Event-Info Checker** | Confirms date/time/venue/registration-link completeness; catches relative-date ambiguity ("this Friday") and cross-language date disagreement. |
| **Risk / Policy Checker** | Privacy exposure, political sensitivity, misinformation risk, research-misrepresentation risk. |
| **Cross-Market Parity Checker** | Compares the Hong Kong (Traditional Chinese) and Mainland China (Simplified Chinese) versions of a post against the International (English) version for meaning drift, not just literal translation — each market version must say the *same thing*, not merely "similar" things. A market version that genuinely matches is reported as aligned, not penalized for existing — see the worked example in [`examples/sample_output_01.md`](../examples/sample_output_01.md), where the Hong Kong version passes cleanly and only the Mainland China version is flagged. |
| **Visual / OCR Checker** *(optional, vision-model-backed)* | For image/carousel posts, extracts in-image text (OCR) and a short visual description, so text baked into an image is reviewed as part of the same post, not skipped. See the image-compression note below. |
| **Evidence + Confidence Aggregator** | Merges every checker's findings into one deduplicated, prioritized list, and assigns a single qualitative readiness label. It does **not** compute or emit a numeric score — see [Limitations](limitations.md) for why. |
| **Structured QA Report** | The final artifact: readiness label, ranked findings with reasoning and evidence, suggested rewrite per platform, and an explicit list of what still needs human/source confirmation. |
| **Human Editor Decision** | The system stops here. A human accepts, edits, or rejects. Nothing auto-publishes and nothing is auto-corrected. |

## Design principle: advisory, not autonomous

The aggregator is deliberately barred from emitting a score, grade, or pass/fail verdict. Grading the editor's work is a different (and much more fraught) product than helping them see what they missed — collapsing "here's what I noticed" into a single number invites the report to be read as a verdict on the *editor*, not a set of options for the *content*. The output is a qualitative readiness label (`Ready` / `Needs light edit` / `Needs major rewrite` / `Missing key information`) plus reasoned, evidence-backed findings the human can accept or dismiss individually.

## Model adapter and the mock provider

Every specialist checker calls a single `model_adapter` module rather than a specific vendor SDK, so the same orchestrator logic works against Gemini, an OpenAI-compatible endpoint, or a **deterministic mock provider** used for this public demo (no API key required — see [README](../README.md#how-to-run-the-demo)). In the production system this project is based on, different checkers are actually routed to different models chosen for their individual strengths (e.g., a vision-capable model for OCR/carousel review, a model tuned for Mainland China Simplified-Chinese tone/context for the cross-market parity pass) — see [future_work.md](future_work.md) for how this public prototype's model adapter maps to that idea.

## A real engineering trade-off worth calling out: image size vs. OCR quality

Sending full-resolution images to a vision model for every review is slow and easy to rate-limit against, especially for multi-image carousels. The fix that mattered in practice was **not** "use a smaller/cheaper model" — it was right-sizing the *input*: downscale each image to the smallest width/quality that a vision model can still reliably OCR, before it ever reaches the model. In testing, images downscaled to roughly 720px wide stayed OCR-reliable for on-image marketing text; going smaller (around 540px) started silently dropping or garbling text. That threshold — found empirically, not assumed — is why the visual checker in the production system this prototype is based on downsamples images before sending them, rather than sending originals or arbitrarily shrinking them further for speed.
