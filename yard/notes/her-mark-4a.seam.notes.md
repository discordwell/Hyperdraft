# Her Mark 4a, seam: notes

Part: seam (R1, K1, K2, C11's content). Worktree `yard-story`. Split: `her-mark-4a.split.md`.

## Log

- 2026-12-09: read the split (0, 2 to 5), story-v3 BUILD 0/5/7, story-v2 BUILD R1/K1/K2/C11, story-v3 STORY 7,
  her-mark-1.md. Mapped R1's files: content.ts ActDef, events.ts actStarted, rewards.ts closeCase heal (:249-250) and
  endingPanels, days.ts endDay, difficulty.ts healAfterBoss.
- **R1 with C11's content** (one commit). Core: `ActDef.closing`/`opening` (EndingSlot[]); `card` stays, typed, read
  by nothing. Events: `actEnded { act, panels }`; `actStarted { act, name, panels }` (no `line`). `rewards.ts`:
  `panelsOf(game, run, slots)`; `endingPanels` is `panelsOf` over the last act's ending (observe.ts untouched). The
  boss's heal left `closeCase` (and The Float's gate); `days.ts` `endDay` logs, between acts and in order: the open
  leads going cold, `actEnded` (closing chosen by the flags then), the heal (`healBetweenActs`, was `healAfterBoss`:
  missing HP times `bossHealMissing`, 10000 Regular, 9000 Hard, rounded down; no `hp` event when nothing is missing),
  `actStarted` (name, opening), then day 1 and the cold open. Act 3's boss still wins at once (rule 102).
  Content: Act 2 "Black Water"; no act carries a card; Act 1 closing (45 words), Act 2 opening (35 + card 4 = 39),
  Act 2 closing (33), Act 3 opening (38 + card 5 = 43), each slot one choice with an empty `when`, panels
  `panel.<id>`, narration `{ by: "augie" }`, Dot `{ by: "person", person: DOT }`; person `clerk` "The clerk" in
  `act2/people.ts`; `tenants_out` means "A lamp was lit on my landing." Protocol: `narrate` tells `actEnded`'s and
  `actStarted`'s pictures as the ending's (`[panel.id] line`), the card as "ACT TWO: BLACK WATER." with no quote.
  Client readers: `actEnded` in every event-kind map (silent, 0 ms, "day" row), the act card and Act 1's card with no
  line. Bible: `run-whole.md` R8, 3.4 and 4.1.
- Tests: new `core/test/run/seam.test.ts` (7: The Float's V32 regression against the heal between acts; 100% Regular,
  90% Hard; the order; panels by a fixture's flag; an act with no seams; Act 2 to 3; Act 3's boss wins with no seam);
  new `content-noir/test/seams.test.ts` (7: closings and openings, one choice each, 12 words a line, the totals
  45/39/33/43 with the cards' 4 and 5, the words as STORY writes them, the speakers, no card line); updated
  `rewards.test.ts`, `difficulty.test.ts` (`healBetweenActs`), `world.ts` (economy, relic and people overrides),
  `acts-2-3.test.ts` (names, no card), `verify-4a/run.test.ts` (35 at the reward; the real step's order with
  `encounterStarted`, both cutscenes' pictures), `verify-4a/relics.test.ts` (The Float stops the 5 and not the heal
  between acts), `content.test.ts` (closings' and openings' conditions read), `protocol/test/hand-run.test.ts`.
  core + content-noir + protocol fast tests: 116 files, 2756 tests green (the story.test.ts failures seen once were
  office's edits in flight; green on rerun).
- `calendar.test.ts` needed no change; `sim/test/harness-books.test.ts` plays an Act-1-only game (no seam), unchanged.

## Asks

1. **To pays: the rule texts (after R1).** As the split's R1 section writes them, the seam's rule numbered **186**
   (my code comments and tests name it so; if the tip's rule lands first and takes 186, tell me and I renumber):
   - 101: "After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics and choose your card from 3 rares, and
     then you heal between the acts (rule 186)."
   - 107: "Day 1 is the act's cold open, a fixed case (in Act 1, one of three, rule 150), which in Acts 2 and 3 you
     follow from the office; and day 12 is the act's boss."
   - 133: "On Hard, you heal 3 HP after a case and 90% of your missing HP between acts, rounded down."
   - 186: "**(order)** Between two acts, in this order: the boss case's rewards (rule 101); the closing cutscene of the
     act that ended; the heal between acts, of all your missing HP (90% on Hard), rounded down; the next act's card;
     its opening cutscene; and its office, where day 1's cold open is the one thing to follow. The heal between acts
     is not a heal on closing a case, so a relic that stops those does not stop it."
   - Example for 186 (or the reason for none): `core/test/run/seam.test.ts` "V32 regression" is the case a wiki
     example would show: The Float held at Act 1's boss, 30 HP, nothing healed as the case closes, 70 after the seam.
2. **To pays: the wiki's boss pays line** (`wiki/src/cases.ts` `paysText`, and `wiki/test/cases.test.ts:156`): the
   heal of missing HP now comes after the rewards, between the acts. Suggested: "100 gold; heal 5 HP (Hard 3); 1 of 3
   boss relics; 1 of 3 rare cards; then 100% of your missing HP between the acts (Hard 90%) (rules 100, 101 and 186)".
3. **To pays: a record** (trace and text digest) at R1's commit (C11's content is in it: one record). Expected play
   moves: runs that held The Float at an Act 1 or 2 boss (it no longer stops the heal), and runs whose boss relic or
   rare card changed max HP at an Act 1 or 2 boss (the heal is now taken after the rewards, on the missing HP then). Every text-digest line through a seam moves (the closing, the card, the opening).

## Asks to seam (from the other parts)

- office 1 (frame targets for `screen:study` and `screen:rest` in each act, and the README row): to do with K1/K2's
  frames.

## Report

(at the end)
