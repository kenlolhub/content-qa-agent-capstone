# Demo Video Script — Content QA Agent

**Format:** Fully voiceover/text-driven (no on-camera appearance, no personal voice recording — narrated via TTS/text, first-person script, same visual style as the existing 23-second teaser this extends).
**Target length:** 3:30–4:30 (hard ceiling: 5:00 per competition rules).
**POV:** First person. The narrator is the agent's builder: a social media manager who also serves as final human reviewer for a small content team — "project manager" for each piece of content.

---

## Scene 1 — Cold open / the problem (0:00–0:35)

**Visual:** Dark, text-forward. A single social post draft on screen, with a visible revision counter ticking upward: "Revision 1... 7... 14... 21..."

**VO (first person):**
> "I review the same post fifteen, twenty times before it goes out. And every time, I get a little more confident I've caught everything.
> That's the problem. After enough passes, you stop *seeing* your own draft. A stray double space. A typo hiding in plain sight. A translation that quietly says something different from the original.
> Small mistakes. But they're the ones that get through."

---

## Scene 2 — The turning point (0:35–1:00)

**Visual:** Two chat-bubble-style callouts appear, styled as quiet quotes from teammates (no real names/screens — stylized text cards).

**VO:**
> "So I built an agent to take one more pass — after mine. I gave it to two people on my team.
> Both of them told me it caught something they'd missed: a typo, a stray space, a mistranslated line. Not because they weren't careful. Because after enough revisions, nobody's eyes are fresh anymore.
> That's when this stopped being a side experiment."

---

## Scene 3 — What it actually is (1:00–1:45)

**Visual:** Architecture diagram (`assets/architecture-diagram.svg`) builds on screen stage by stage as narrated — orchestrator, then the five specialist checkers fanning out, then the aggregator, then the human decision box.

**VO:**
> "It's not one prompt. It's a small team of specialists, coordinated by an orchestrator:
> One checks style and clarity — typos, spacing, tone.
> One checks facts and claims — is this overstated?
> One checks event details — is the date, time, venue, and registration link actually complete?
> One checks risk — privacy, sensitivity, misinformation.
> And one — the one I'm proudest of — checks bilingual parity. Does the Chinese version say the *same thing* as the English version, not just a similar-sounding one?
> Everything gets merged into one report. And then it stops. No auto-edit. No auto-publish. No score. Just a clear, reasoned set of suggestions — and the human decides."

---

## Scene 4 — Live demo walkthrough (1:45–2:50)

**Visual:** Terminal/screen capture (sanitized synthetic content only) running `node src/app.js`, then cut to the rendered QA report (from `examples/sample_output_01.md`) scrolling into view with findings highlighted one at a time: double-space → typo → date mismatch → mistranslated phrase.

**VO:**
> "Here's a fictionalized version of exactly that kind of catch. A homecoming event post, twenty-one revisions deep.
> The agent flags a double space left over from an old edit. A misspelling — 'recieve' instead of 'receive.' Then the two that actually matter: the English version says 'this Friday.' The Chinese version says 'next Friday.' They don't agree — and neither one names an actual date.
> And the Chinese version adds a condition the English version never mentioned: 'with a ticket.' That's not a typo. That's the two languages quietly promising different things to different audiences.
> Readiness label: needs light edit. Not a score. Not a grade. Just — here's what to fix before this goes out."

---

## Scene 5 — What I learned building it (2:50–3:45)

**Visual:** Three short text/graphic beats, one per lesson, simple and confident, no clutter.

**VO:**
> "Three things I didn't expect to learn.
> First — image size. I almost fed every image at full resolution into the vision model for every review. My IDE actually pushed back on that idea — the real fix was compressing each image down to the smallest size that's still clearly readable, before it ever reaches the model. Small enough to stay fast. Clear enough to still read every word. That balance mattered more than I expected.
> Second — credentials. Learning to keep every key and token in one `.env` file, out of the code entirely, is a habit I'm carrying into every project after this one.
> Third — and this is the one that actually shaped the architecture: no single model is best at everything. One model reads images well. Another handles a specific language and tone better. The moment I stopped asking one model to do everything, and started routing each job to whichever model is actually best at it, the whole system got sharper."

---

## Scene 6 — Close (3:45–4:15)

**Visual:** Return to the architecture diagram, then fade to the repo/README on screen, then end card with project name + track.

**VO:**
> "This already runs for real, reviewing real content before it goes out, every day.
> What you're looking at here is the sanitized, open version — same architecture, same lessons, safe to share.
> It's a human-in-the-loop agent. It doesn't replace the editor. It just makes sure that after revision twenty-one, someone — something — still has fresh eyes.
> Content QA Agent. Built for the AI Agents Intensive Vibe Coding Capstone, Agents for Business track."

**End card text:** Content QA Agent — GitHub: `github.com/kenlolhub/content-qa-agent-capstone` — Kaggle Writeup: `<writeup URL, added at submission>`

---

## Production notes

- No real institution name anywhere. No real task-tracker screens or ticket IDs. No real staff names.
- All on-screen "demo" content is the fictional `Northshore University` example from `examples/`, or fully generic UI mockups — never a screenshot of the real production system.
- Narration is fully voiceover/TTS-driven; no on-camera appearance, no personal voice recording.
- Reuses the visual identity/pacing of the existing 23-second teaser (`brag-output/brag.mp4`) and extends it rather than starting a new visual style from scratch.
