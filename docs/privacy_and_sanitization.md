# Privacy & Sanitization

This is a **public, sanitized capstone version** of a live, internally-deployed production system. This document exists so nobody mistakes one for the other.

## What is NOT in this repository

- No internal ticket/task-tracker screenshots, IDs, or content of any kind.
- No unpublished research content.
- No internal policy documents.
- No staff directory data or real staff names.
- No credentials, API keys, tokens, endpoints, or vendor account details of any kind — `.env.example` contains empty placeholders only.
- No production logs or real execution traces.
- No identification of the specific organization the production system was built for. Any institution or brand name appearing in this repository's examples (e.g. "Northshore University") is entirely fictional and used only to make example content readable.

## What IS in this repository

- A freshly written, generic re-implementation of the same architectural pattern (orchestrator + specialist checkers + human-in-the-loop), runnable end-to-end with a deterministic mock model provider and zero API keys.
- Fictional example inputs/outputs constructed to illustrate real classes of issue the production system has caught (see [evaluation.md](evaluation.md)) — not copies of real reviewed content.
- Documentation describing real, transferable engineering lessons from building the production system (credential management practice, image-downscaling-for-OCR trade-off, multi-model orchestration reasoning) without disclosing which vendors, endpoints, or organization are actually involved.

## Why sanitize instead of open-sourcing the real thing

The production system is deployed inside a real organization's operational tooling, processes real (sometimes sensitive) draft content before it's public, and is wired to that organization's actual credentials and internal APIs. None of that is appropriate to publish. Sanitizing lets this capstone honestly demonstrate the *agent design* — the part that generalizes to any organization publishing multi-platform, multi-language content — without exposing anything that was never meant to be public.
