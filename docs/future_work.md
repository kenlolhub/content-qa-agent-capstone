# Future Work

Ordered roughly by what would move the needle most for a real deployment:

1. **Editor feedback loop.** Track which suggestions get accepted, edited, or dismissed, and use that signal to reduce false positives over time — closing the loop from "advisory suggestion" to "learned house style," without ever becoming autonomous approval.
2. **Deeper retrieval integration.** Ground the fact/claim checker against an organization's own trusted source set (official pages, approved past content, style guide) rather than relying on the model's parametric knowledge alone.
3. **Richer multimodal review.** Extend the visual/OCR checker to full carousel and short-form video key-frame review (not just single static images), preserving the image-downscaling lesson in [architecture.md](architecture.md) as it scales to more media per review.
4. **Real multi-model routing.** This public prototype's `model_adapter` is a single-interface abstraction; the natural next step is routing different checkers to the models best suited to each (e.g., a vision-specialized model for OCR, a model tuned specifically for Mainland China Simplified-Chinese tone/context for the cross-market parity pass), rather than one general-purpose model doing everything.
5. **Platform-specific scoring of fit, not correctness.** Beyond correctness, add checks for whether a post's length/format/CTA actually suits the platform it's headed to.
6. **Native task-tracker integration for triggering and write-back.** In the production system, review is triggered directly from the tool editors already use, and results post back there automatically — the public architecture here is intentionally tool-agnostic so the same orchestrator could sit behind a CLI, a web form, or a task-tracker webhook.
7. **Audit trail / dashboard analytics.** Durable records of what was reviewed, what was flagged, and what was accepted — useful for governance, and for measuring the adoption/pickup-rate success metric described in [evaluation.md](evaluation.md) over time.
