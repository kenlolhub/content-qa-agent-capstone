# Sample Input 1 — "Revision Blindness" catch

**Context:** This example mirrors the real failure mode that motivated this project: after the 15th or 20th revision pass, a human editor stops *seeing* their own draft — small errors hide in plain sight. This is a fictionalized reconstruction (not real content) of the class of mistakes the agent has caught for real reviewers.

- **Platform:** Instagram
- **Language pair:** English (primary) + Simplified Chinese (secondary)
- **Revision count:** 21 (fictionalized)

## Draft text (English)

> Join us this Friday for the Northshore University  Alumni Homecoming Mixer! Reconnect with old friends, enjoy live music, and recieve a free welcome gift at the door. Doors open 6pm, Main Quad Lawn.

## Draft text (Simplified Chinese, submitted as the "equivalent" translation)

> 欢迎大家下周五参加西北大学校友返校联谊会!重温旧友情谊，欣赏现场音乐表演，凭门票免费领取纪念礼品。晚上六点，主草坪开放入场。

## Known issues seeded into this draft (for demo purposes)

1. Double space between "University" and "Alumni".
2. Misspelling: "recieve" → should be "receive".
3. "凭门票" ("with a ticket") was never mentioned in the English version — the English draft does not require a ticket. This is a mistranslation that changes the offer.
4. English says **"this Friday"**; the Simplified Chinese says **"下周五" ("next Friday")** — the two language versions disagree on the event date. Neither version states an absolute date.
