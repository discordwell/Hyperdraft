# act1 writer's notes

Section: act1 (539 rows, 5617 words as listed). Outputs under docs/yard/noir/words/sections/: act1.words.json, act1.read.md, act1.pictures.md, act1.facts.md.

## Progress

- [x] Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, sections/README.md, act1.keys.json with census context
- [x] Read STORY.md (5.1, 6.1, 10), BUILD.md S1, bible story.ts, content-noir story/ (how hands, add, swap, soured, openingBy, cold, routes are shown)
- [x] act1.words.json: 539 rows + 9 new strings; kept 262, changed 114, cut 163. The table was a scratch Python script; act1.words.json itself holds every decision with its why, so edit it directly from here on.
- [x] act1.read.md (a second run on Regular, then every other case, then the plan's Act 1), act1.pictures.md, act1.facts.md
- [x] Read-aloud passes on every new line; fixes: no "bulls" in the brakeman's close, whole sentences in Doc's card, Doc's reed line, Sorkin's brawl line, the newsstand lines, the widow's card.
- [x] Counts (census word rule; tally.ts on act1.read.md)
- [x] Commit and push

## Counts

- All 539 rows plus the 9 new strings, census word rule: 5617 words before, 2635 after (53% fewer).
- Words in sentences: 4787 before, 1862 after (61% fewer).
- By kind, before -> after: lead card 1606 -> 606, case close 1610 -> 928, case opening 611 -> 0, channel passage 448 -> 4, office passage 188 -> 21, day off 51 -> 0, enemy name 160 -> 83 (Debtor casts cut); names, steps, intents unchanged in size; 67 new painted or added words.
- tally.ts on act1.read.md (every line of the section once): 2334 words each string once, 1695 in sentences, 88 screens.

## Decisions

- Every case opening (case card) is cut; cold opens and the boss show their name over the first frame.
- Every lead's turned-over text and office "what" is cut; the lead's one line is its leadHooks row, written in plain talk of its circle so any bringer can say it (a lead can arrive by a channel or be handed on at a close). Elites and the midpoint have fixed bringers and speak in the first person.
- Every close is spoken by the person in its portrait; Augie narrates only first-run.new's two lines. Closes with no portrait get one: Fulton (the kid with her scarf), the Gray Homburg (a harbor policeman), the Shell Game (a man in the crowd), the Truck (the driver), Two Drunks (the big one), the Ragman's Cart (the widow).
- hands rows cut except the two first-run.new decided (landlady, Sal's boy), which become the bringer's lead-in on the card.
- Channel joints cut except chalk, "Old Tuesday sent me." (first-run.new had "Tuesday sent me."; a chalk lead can come before the midpoint, where "Tuesday" reads as the day).
- Debtor cast choices cut (strangers' faces, first-run.new 109). Boss names: The Ragman's Vault (decided), The Roofs, The Ragman's Loft (was The Ledger Cage); the Roofs' room is The Roofs.
- Day-off closes (study, rest, fence) have no words (VOICE screen table).
- Planned rows: the plan's Loft with Dot written under VOICE; the wine-cellar plant and Stanley's laundry truck cut (rule 6, nothing planted); "Principal ain't the debt" cut (a saying; the Debtors walking out show it).
- Flags speak to "you" (rule 7). Chrome renames that my lines meet: Yard Bull is Railroad Cop, and no line of mine says "bulls".
- The case names stay; on screen the run names a case by the lead it followed (an interface line in act1.pictures.md).
