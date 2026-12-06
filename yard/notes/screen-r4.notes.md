# Screen R4, step 2: the screens between fights read by eye (notes)

Task: the board, Study, the Fence, the reward and its card pick, the relic choice, Rest, the title and new run, the death and win summaries in the fight screen's hand: rules facts as pictures, symbols and numbers, the story's words kept short; a word counter for these screens with a spec that plays a whole run and fails a screen over its target. Targets: board 90 with four leads, Study card text plus 8, Fence 40, reward 20, summary 60, title 20 (beyond card and relic text).

## Log
- 2026-12-05: started on `yard-screen` at 295b5cf2. Read worker.md, poteto-mode SKILL.md, the client README, ui-v2 and its additions, screen-look-3, screen-fix3 notes, screen-art-asks, art-topup-2 notes, BRIEF 1.3, 5.1, 5.4, 5.5.

## Before (screen look 3, measured on two whole runs; look3/run-*.png)
Title 42, new run 34, reward 32 to 55, board 253 to 376, Fence 81 to 92, Study 152 to 229, summary 164 to 170. The run bar alone is 10 words on every run screen (ACT, THE PRUITT GIRL, DAY, HP, GOLD, DECK, CASEBOOK, LOG).

## Design (what a player decides at a glance, and the words it needs)
- **Every run screen: the run bar.** Its labels become glyphs with tooltips: the day boxes alone (no DAY), a heart and HP, the coin and gold, the deck glyph and its count, the Casebook and the Log as glyph buttons. Kept as words: ACT 1 and the act's name (story). 4 words, 1 more on Hard. The fight's bar is the same component (ACT 1 only there): 2 words, 4 fewer than now.
- **The board.** Decide: which lead to follow today, or which day off to take. Needs per lead: where it goes (a crop of its case's plate), its name, one hook line (≤12 words, content file keyed by lead), and its facts as symbols with tooltips: the hint symbol, day pips (days left, the last one lit), pays (coin and number, a card, a relic), what going cold does (vanishes, sours, a consequence naming the later case), the red pencil for an elite, a link for a lead to the same case, a runner for one pushed off tomorrow. FOLLOW. A click or focus on the card turns it over to its full text. The calendar: day numbers, today lit, a past day's picture or off-duty glyph (its name the tooltip), each open lead's thumbnail on its last day, the boss's burst on day 12; no words. The day's news: one short line (what went cold, or the lead that must be followed today). The off-duty row: three picture tiles, each its effect as symbol and number (Rest a heal and the HP it gives now, Study the upgrade symbol and the count, the Fence the coin and your gold), the days off left as pips, a tile the observation does not allow drawn closed with its reason as the tooltip. The deck's symbol counts as a row behind the deck glyph. Words: run bar 4 + day line ≤8 + 4 × (name ≤5 + hook ≤12 + FOLLOW) + REST, STUDY, THE FENCE 4 = at most 88; about 70 typical.
- **Study.** Decide: which card to upgrade. Each card once, upgraded, its changes marked on the card (the old number struck beside the new, new words marked, the old cost struck); the card is the button. Header: STUDY, the upgrades left as pips, DONE. Words beyond card text: run bar 4 + 2 = 6.
- **The Fence.** Decide: buy, remove, or leave. Rosa's picture and line (the story); each card and relic its own button with a coin and price on it; what you cannot afford drawn dim with the price struck red and "need N more" the tooltip; a sold slot an empty outline; REMOVE A CARD a tile of the card-cut glyph and its price; LEAVE. Words beyond card and relic text: run bar 4 + Rosa's line 12 + LEAVE = 17.
- **The reward.** Decide: which card to take, or skip; which relic. The receipt as glyphs (the stamp, the case's name, heal, HP, gold); the cards are the buttons; SKIP. A relic choice lays out one, two or three tiles. Words beyond card and relic text: run bar 4 + stamp 2 + case name ≤6 + SKIP = ≤13.
- **Rest.** A beat over the board: Doc and his line, the heal as a heart and a number. Doc's line is the story; THE MORGUE goes (the picture says it).
- **The title and new run.** NEW RUN first, the guided cellar second; the epigraph moves to the new-run screen, where the four dollars start; the new run's facts as glyphs (heart 70, coin 99, the deck 10). Title: brand 2 + name 2 + place 1 + NEW RUN 2 + guided 4 + WIKI SETTINGS CREDITS 3 = 14 (CONTINUE and DAY add 2). The guided cellar's panel: the next move and only what the screen cannot show.
- **The summaries.** Decide: nothing; read how the run went. The run's cases as a row of pictures, each with the HP it cost (a heart and minus), a lost one struck; the deck as a row of small faces' names with counts, the relics as emblems; one line of story (the result and the Ragman's line on a win, where Augie went down on a loss). Words beyond card and relic text: ≤60.
- **The word counter.** `countWords` again, with the run bar counted, relic names counted with their text, and a target per screen; a spec plays a whole run (the e2e player, every off-duty choice) and fails a screen over its target.

## Build log
- b1aaa7df: core `LeadView.pays` and `.goesCold` (rewardOf beside rewardText; flagReaders under flagStillRead, the consequence's later cases its own routes left out); `content-noir/src/act1/hooks.ts` (25 hooks, each ≤12 words, a test holds every Act 1 and street lead to one). No number or rule changed.
- 81c6e5fa: the screens. Subtracted first: SPEC §11.2's margin notes entirely (notes.ts, NoteCard/RunNote, the store's note state, Settings' MARGIN NOTES, the settings fields, notes.test, verify-fixes' and skins' note checks): every idea they taught is now the tooltip of the symbol it was about. Also gone: the lead's typed text on its face, its OPEN TO / PAYS / IF COLD rows, ELITE and MUST tags and warnings, the calendar's letters and words and its off-duty tokens, the tiles' "Uses the day and 1 off duty", Study's pairs, diff line and UPGRADE X buttons (`changedWords` replaced by `wordDiff`, now in shared/ui/card/diff.ts), the Fence's BUY / NEED N MORE / CARDS / RELICS / SOLD stamp and LEAVE's note, the reward's heading, the summary's account table, the guided panel's CHECKED captions (checkSentence no longer read by the client).
- New symbols (theme/symbols.ts, slots lead, duty, run): relic (a medal), vanish (a snowflake: goes cold), sour (a lemon), consequence (a warning sign), upgrade, remove, closed (a padlock), casebook, log.
- Looked at (shots/v2/r4/, scratch e2e/r4-shots.mjs): board (3 and 5 leads), Study, the Fence, the reward, the boss relic, the title, the new run, a lost Hard run's summary, each at 1440, 1280 and 1024. Fixed from the pictures: card text inside a button took the button's display caps (reset on .ware and .study-card); Case File's struck cost stood under the bar's edge (now after the disc); the dashed-slip "goes cold" read as a document (now a snowflake); Study's and the reward's cards too small for the room (face scale 1.3 and 1.6); day pips all ink with only the last day red.
- 2308383a, 607e7a3a: the run screens on the slate (`--ink`) with their boxes (calendar cells, day-off tiles, the summary's days, the removal dialog) in the charcoal; a case's picture from its opening place (`place.plate`, the spot read from the far side when the place is a reverse shot: the Gray Homburg's padlock showed a blank wall); the Casebook lists the open leads in full; `words.ts RUN_TARGETS`/`runTarget`/`runWords` and `run-words.spec.ts`; `test/run/read-by-eye.test.ts`; the specs brought to the screens (acceptance S1 run bar, S13, S14, S15, S16, S17, S19, S20, S21; run-screens; faces' lead gallery now face up and turned over, measured by `helpers.ts leadsCut`; skins' run-bar buttons; seams' difficulty link; verify-fixes' first-run note test); README.
- Fixed from the pictures, second round: the closed Rest tile said "+0" (the engine's preview is null when Rest is not legal, so no number is drawn; legal with no heal event is +0, full HP); the gallery's facts row ran past a 221 px card with many pips (wraps, pips smaller past 5); the elite ring was the act's yellow spot (now the mark's red: "the red pencil"); the lemon read as a dark blob (yellow on paper); three thumbnails in a 1024 calendar cell cut the third (16 px tall there); the day line stood against the calendar.

## Words (measured, run-words.spec on two whole runs: won at 1440 by 900, lost at 1024 by 768; screen words at rest, the run bar's included, card and relic text apart)
| Screen | Before (screen look 3) | After | Target |
|---|---|---|---|
| Board | 253 to 376 | 49 to 89 (89 with five leads, target 108; four leads at most 80) | 90 with four leads |
| Study | 152 to 229 | 6 | 8 beyond card text |
| The Fence | 81 to 92 | 20 | 40 |
| Reward (cards, the boss relic) | 32 to 55 | 9 to 12 | 20 |
| Summary | 164 to 170 | 25 (lost) to 32 (won) | 60 |
| Title | 42 | 14 (first launch) to 19 (after a run) | 20 |
| New run | 34 | 38 (the epigraph moved here from the title) | 40 (mine) |
Card text on those screens: Study 25 card words and 28 rules words; the Fence 22 and 70; a reward 10 and 15.

## Palette (measured, interface only: every img and canvas hidden; ui-v2 section 10's buckets; 1440 by 900)
| Screen | Near-black, charcoal ground | Near-black, slate ground | Saturated by hue now: slate / red / yellow / orange |
|---|---|---|---|
| Board | 32.4% | 18.0% | 97.5 / 0.1 / 2.4 / 0 |
| Study | 53.7% | 0.2% | 96.5 / 2.3 / 1.2 / 0 |
| The Fence | 58.0% | 0.7% | 99.0 / 0.4 / 0.5 / 0 |
| Reward | 73.7% | 0.5% | 99.0 / 0.7 / 0.3 / 0 |
| Summary | 87.6% | 2.3% | 98.0 / 0.2 / 1.8 / 0 |
No orange anywhere; the board's 18% near-black is its charcoal calendar and day-off tiles.

- After the counts: four-lead boards reached 84 and 85, the day line's "X went sour. Y was taken off the board." taking 8 to 13 of them. The day's news is now each gone lead's title struck with the card's own mark (snowflake, lemon, warning, runner), its sentence the tooltip (`DayNews.line`); the new-lead pin has a tooltip; the lead face holds only phrasing content and reads its own name and hook to a screen reader.

## The browser suite and the gates
- Full suite at 607e7a3a (`pnpm client:e2e`, YARD_ART_OUT=B-frozen-1205c, port 4831, skin B, alone): 223 passed, 1 failed, 1.3 h under load averages of 18 to 63. The won and the death Act 1 runs pass with every action clicked and the page's display equal to the observation after each. The failure was mine: symbols.spec found the lemon and the burst too like the pip disc, because I had put the pip symbols in the lead and day-off slots though the day pips and the days off left are drawn as dots. The slots now hold only symbols drawn there, and the day pips are their own part (no hidden symbol). Rerun after the fix and the day line's change (1e4537db and after) with symbols, run-words, run-screens, faces and acceptance: 39 passed.
- `pnpm test` 193 files, 3,146 passed; `pnpm typecheck` 0; `pnpm lint` 20/20; `pnpm wiki:check` ok (342 pages); `pnpm client:build` with the frozen art 0 (322 real images, 27 drawn).
- Shots: `packages/client/shots/v2/r4/` (gitignored): board (3, 4 and 5 leads, a day's news, every tile closed and WALK THE BEAT), Study, the Fence (rich and poor), a reward, the boss relic, the title, the new run, summaries won and lost, each at 1440 by 900, 1280 by 720 and 1024 by 768, and `run-{won-1440,lost-1024}-*.png` from the whole runs; the lead gallery at 300 px. Skin A's run screens: `shots/skin-b/A-*.png` from skins.spec. The photographer: `notes/screen-r4-tools/r4-shots.mjs`.

## Left, and why
- An elite's choice of two relics: the retuning run adds it (`choice: "eliteRelic"`, core2). The reward draws any non-card choice as relic buttons, one wide, two or three narrower; seen here with the boss's three only. After the merge, look at it once.
- The retuning run's "days off are earned" (`board.offDutyNot`, `offDutyUsable`): the tiles close exactly when the observation's actions do, and `Board.tsx offDutyWhyNot` reads `offDutyNot` when the observation carries it (a structural read, no rule kept in the client). The pips still count `offDutyLeft`; after the merge, pips past `offDutyUsable` could be drawn hollow-dashed.
- The new run screen counts 38 words, 4 more than before, because the story's epigraph moved there from the title (title and new run together: 76 before, 52 now). "A death starts the whole run again." stays in words under the owner's rule's dated comment.
- The Room 9 panel and the intro card were not asked for and are unchanged.
- The guided cellar's panel is cut to the next move and one line; whether its ten one-liners teach enough is a question for a first-time player, not measurable here.
- Four-lead boards reach 80 of 90 words on the two runs; a board of four elites with long names and a consequence in the day's news could pass 90. The run-words spec would catch it on a run that meets it.
