# Sample Input 1 — "Revision Blindness" catch, across three markets

**Context:** This example mirrors the real failure mode that motivated this project: after the 15th or 20th revision pass, a human editor stops *seeing* their own draft — small errors hide in plain sight. It also demonstrates the tri-market check this agent is built around: the same post has to say the *same thing* across three markets — **International** (English), **Hong Kong** (Traditional Chinese), and **Mainland China** (Simplified Chinese) — not just read fine in each language on its own. This is a fictionalized reconstruction (not real content) of the class of mistakes the agent has caught for real reviewers.

- **Platform:** Instagram
- **Markets:** International (English) · Hong Kong (Traditional Chinese) · Mainland China (Simplified Chinese)
- **Revision count:** 21 (fictionalized)

## Draft text — International (English)

> Join us this Friday for the Northshore University  Alumni Homecoming Mixer! Reconnect with old friends, enjoy live music, and recieve a free welcome gift at the door. Doors open 6pm, Main Quad Lawn.

## Draft text — Hong Kong (Traditional Chinese, 繁體中文)

> 歡迎大家本週五參加西北大學校友返校聯誼會！重溫舊日情誼，欣賞現場音樂表演，到場即可免費領取紀念禮品。晚上六點，主草坪開放入場。

## Draft text — Mainland China (Simplified Chinese, 简体中文)

> 欢迎大家下周五参加西北大学校友返校联谊会!重温旧友情谊，欣赏现场音乐表演，凭门票免费领取纪念礼品。晚上六点，主草坪开放入场。

## Known issues seeded into this draft (for demo purposes)

1. Double space between "University" and "Alumni" in the English version.
2. Misspelling: "recieve" → should be "receive" (English).
3. **Hong Kong version:** matches the English original in substance — same relative-date ambiguity ("本週五" = "this Friday"), no ticket requirement mentioned. Correct parity with International.
4. **Mainland China version:** two mismatches against the English original:
   - "凭门票" ("with a ticket") was never mentioned in the English version — the English draft does not require a ticket. This is a mistranslation that changes the offer.
   - English/Hong Kong both say **"this Friday"**; the Mainland version says **"下周五" ("next Friday")** — it disagrees with the other two markets on the event date. None of the three versions states an absolute date.
