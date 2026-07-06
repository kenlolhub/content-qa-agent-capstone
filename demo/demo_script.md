# Demo Video Script — Content QA Agent (v2, humanized pass)

**Format:** Fully voiceover/text-driven (no on-camera appearance, no personal voice recording; narrated via TTS/text, first-person script, same visual style as the existing 23-second teaser this extends).
**Target length:** 3:30 to 4:30 (hard ceiling: 5:00 per competition rules).
**POV:** First person. The narrator is the agent's builder: a social media manager who also serves as final human reviewer for a small content team, basically the project manager for each piece of content.
**v3 note:** this pass runs the script through the `humanizer` skill on top of the earlier v2 rewrite. v2 had already loosened the ad-copy tone but overcorrected into a different tell: em dashes everywhere, plus "Here's the thing" / "Honestly, ..." used as standalone theatrical openers. This pass cuts every em/en dash, drops the fake-candid openers, and breaks up a couple of spots that had drifted into staccato "manufactured punchline" rhythm. Same scene structure, timing, and visuals as v1/v2, words only.

---

## Scene 1 — Cold open / the problem (0:00–0:35)

**Visual:** Dark, text-forward. A single social post draft on screen, with a visible revision counter ticking upward: "Revision 1... 7... 14... 21...", and three small labels appearing beside it as the counter climbs: "International" / "Hong Kong" / "Mainland China."

**VO (first person):**
> "Okay, so, every post my team puts out actually has to go out three times. English for International, Traditional Chinese for Hong Kong, Simplified Chinese for the Mainland. Same story, three scripts. And I'm the one who reviews all three, by hand, fifteen or twenty revisions deep, before any of it gets published.
> Nobody really warns you what happens by revision twenty. You stop actually reading it, you're just scanning. A double space slips through, a typo hides in plain sight. The one that actually worries me is when one of the three language versions quietly starts saying something a little different from the other two, and you don't catch it, because you've read this paragraph so many times your brain just fills in what it expects to see."

---

## Scene 2 — The turning point (0:35–1:00)

**Visual:** Two chat-bubble-style callouts appear, styled as quiet quotes from teammates (no real names/screens; stylized text cards).

**VO:**
> "So I built something to take one more pass at it, after mine. Handed it to two people on my team, no real setup, just: try this on your next draft.
> They both came back with pretty much the same story. One caught a typo. The other found a line that had drifted between the English version and the Mainland one, not a clunky translation, an actual difference in meaning.
> That's the point I stopped treating this like a weekend project."

---

## Scene 3 — What it actually is (1:00–1:45)

**Visual:** Architecture diagram (`assets/architecture-diagram.svg`) builds on screen stage by stage as narrated: orchestrator, then the five specialist checkers fanning out, then the aggregator, then the human decision box.

**VO:**
> "So what is it actually doing? It's not one prompt reading the whole post and giving you a vibe check, that's not reliable enough for something people are actually going to act on. It's more like a small team of reviewers, each with one job, run by something that just coordinates them.
> One handles style: typos, spacing, tone, that sort of thing.
> One checks the claims: is this overstated, is any of this actually true.
> One checks the event details: is there an actual date, a time, a link, or did somebody just forget to fill it in.
> One's on risk: privacy stuff, anything politically touchy, misinformation.
> And then there's the one I basically built this whole project around. It checks whether the Hong Kong version and the Mainland China version say the same thing as the English one, not just something that sounds like it matches.
> All of that gets pulled into one report, and then it just... stops. It doesn't fix anything for you, and it doesn't score you either. It just hands you a reasoned list of what to look at, and you decide."

---

## Scene 4 — Live demo walkthrough (1:45–2:50)

**Visual:** Terminal/screen capture (sanitized synthetic content only) running `node src/app.js`, then cut to the rendered QA report (from `examples/sample_output_01.md`) scrolling into view with findings highlighted one at a time: double-space → typo → Hong Kong version marked aligned (✅) → Mainland China version marked mismatch (⚠️) with the date and ticket-condition issues.

**VO:**
> "Here's a made-up version of that same kind of catch, nothing real on screen. A homecoming event post, twenty-one revisions deep, all three markets.
> It flags the double space, and it flags 'recieve' spelled wrong. Normal stuff.
> Then it checks the other two markets against the English version. Hong Kong comes back fine: same date reference, same offer, it actually matches. And it doesn't flag it just for being in a different script, which is honestly the part I care about most. A tool that cries wolf on every translation is a tool people eventually stop reading.
> Mainland China's version is a real mismatch, though. It says 'next Friday' where the other two say 'this Friday,' and somewhere along the way it picked up a condition, 'with a ticket,' that isn't in the original at all. That's not a typo, that's one of three markets about to promise something completely different.
> Readiness label: needs light edit. Not a score, not a grade, just here's what's actually wrong, market by market."

---

## Scene 5 — What I learned building it (2:50–3:45)

**Visual:** Three short text/graphic beats, one per lesson, simple and confident, no clutter.

**VO:**
> "A few things I genuinely didn't expect to learn along the way.
> First, image size, of all things. I was about to just throw full-resolution images at the vision model for every review, and my IDE talked me out of it. Turns out you can shrink an image down a lot more than you'd think and it's still perfectly readable. You just have to actually test where that line is instead of guessing.
> Second, and this one's boring but it stuck: get every key and token out of your code and into one `.env` file, on day one. I'm doing this on every project from now on, no exceptions.
> Third, and this is the one that actually changed the architecture: no single model is good at everything. Something that reads images well isn't necessarily good at judging Mainland Chinese tone, and vice versa. Once I stopped asking one model to handle all of it, and let each check use whichever model actually fit the job, the whole system got noticeably sharper. Not just okay across three markets, actually good at each one."

---

## Scene 6 — Close (3:45–4:15)

**Visual:** Return to the architecture diagram, then fade to the repo/README on screen, then end card with project name + track.

**VO:**
> "This already runs for real, every day, across all three markets, before anything goes out.
> What you just watched is the sanitized version: same design, same lessons, nothing confidential in it.
> It's not trying to replace the editor, it's just there so that on revision twenty-one, across International, Hong Kong, and Mainland China, something in the loop still has fresh eyes.
> Content QA Agent. Built for the AI Agents Intensive Vibe Coding Capstone, Agents for Business track."

**End card text:** Content QA Agent. GitHub: `github.com/kenlolhub/content-qa-agent-capstone`. Kaggle Writeup: `<writeup URL, added at submission>`

---

## Production notes

- No real institution name anywhere. No real task-tracker screens or ticket IDs. No real staff names.
- All on-screen "demo" content is the fictional `Northshore University` example from `examples/`, or fully generic UI mockups, never a screenshot of the real production system.
- Narration is fully voiceover/TTS-driven; no on-camera appearance, no personal voice recording.
- Reuses the visual identity/pacing of the existing 23-second teaser (`brag-output/brag.mp4`) and extends it rather than starting a new visual style from scratch.
