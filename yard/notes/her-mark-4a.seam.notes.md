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

- R1 committed 192a6eed, pushed.
- **K1 and K2** (client). `shared/app/seam.ts` (new): the seam's plan read from the step's events (`seamPlanOf`), its
  beats in rule 186's order (`firstPhase`, `nextPhase`), the cutscenes a run has seen (`scenesOf`, from the content's
  slots and the run). Store: `seam` and `cutscene` in the snapshot; a step whose events hold `actEnded` folds at once
  and the seam plays (close typed in full on the hub's close, closing cutscene, heal, act card, opening, then the
  office); `advanceSeam`, `advanceCutscene(toEnd)`, `followColdOpen` (the case card, then the fight), `replayCutscene`,
  `showSeam`/`showCutscene` for the frames; the snapshot's screen is the board while the seam stands, so no fight shows
  before the pin; `begin` opens a run saved on a later act's day 1 before its first action on that office
  (`Session.onActsFirstDay`: the journal's last action was in an earlier act); a hooks action during the seam follows
  the pin; the map and districts refused while it stands. Session: no 6 s close beat on a seam step; `boardOf` (the
  run observed as a board: the days off and rule 109's reason), `scenes`, `scene`. `run/Seam.tsx` (new):
  `CutscenePlayer` (painting 16:9 as wide as the screen leaves room for, lines under it in the body face, a spoken
  line quoted with its speaker's name, about 3 s a panel or longer for its words, a click goes on; App: any key on,
  Esc ends), `HealBeat` (RunBar's new HP bar filling, no words, the act that ended on the bar), `ActBeat` (the card's
  hold). `run/Ledger.tsx` (new): the Ledger's type by cutscene (Act 2's closing: masthead, MAYOR LOST IN MINE FLOOD ·
  GORSKI ELECTED, no fold; the ending as built), its words `data-words="rules"`. Office: day-1 mode (the call first,
  the cold open the case file's one card with FOLLOW, the wall map's one pin, the cot, the lamp, the map and the door
  shut with "No day off until you have followed a lead this act"), and the case file's Scenes list. CaseCard: no call
  in Acts 2 and 3. set-words: `panel/a3.carbon`'s band (measured on the kept painting: 640x220 about (1160, 490),
  turned 7.4 degrees along the paper; WordBlock gains `turn`). Catalog: the 14 seam panels (`SEAM_PANELS`), catalog.gen
  regenerated. checks.ts and facts.ts: a cutscene, the heal or an act card counts under the prologue's 14.
  Fixture `{ seam: { act } }` (the act before at its boss's reward). Frames: `placeFrames` derives every cutscene
  picture, the heal, the act card, the day-1 office and its case file from each later act's cold open; office's
  Study/Rest targets; README rows. gfx: every cutscene frame shot at every size; `drive.ts` follows the seam.
- **A defect found and fixed** (CaseCard): a case card with a key step threw the tooltip check ("key A symbol this step
  takes." read as a keyboard key), which Act 2's cold open's card now hits on every run that follows the pin. The
  symbol's name is capitalized. Regression: `client/test/run/seam.test.ts` renders Act 2's cold open's card.
- **The clerk's picture**: no painting has him whole (`panel.a3.clerk` shows his hand). First built as a `bust/clerk`
  stand-in drawn in code; withdrawn, because the art tables (`games/four-dollars/art/tables.ts` `personText`, hands
  off) describe every bust row of the catalog and crashed on a person they do not know (pnpm game: "Cannot read
  properties of undefined (reading 'anchor')"). He is a voice (cast.ts VOICES): he speaks in a cutscene and stands in
  no case, so the wiki, which shows the people the cases name, has no page for him. `client/test/shared/wiki-art.test.ts`
  now holds the people on a page to a picture and names the clerk as the one on none. `bust.clerk` is listed for the
  art run (with a row in the art tables), for when a line of his is shown with a face.
- `pnpm yard check --check story.seams --game four-dollars` (wrote into `yard/runs/four-dollars/verdicts/`, which is
  hands off; the file was new and mine, moved to the scratchpad): fail, advisory, 8 findings: "no closing cutscene
  caps act 1/2", "no opening cutscene sets up act 2/3", "act 2/3 starts with no safe place before its first case", and
  the forced fights Last Call (C3) and the Ball (C8). The six seam findings are the guarded reader's: `packages/lint/
  src/story/content.ts:174-184` builds each seam from the boss's close, the rewards, the heal, the act card's `line`
  and the cold opens, and reads no `ActDef.closing`/`opening` and no office before day 1. Listed for a harness stage.

- K1/K2 committed b246d062, pushed.
- **Browser checks, first pass** (browser lock 06:42; `pnpm client:build` with `YARD_ART_OUT=art-runs/yard-noir/
  final/B-frozen-story3`: this worktree's `final/B` holds 11 Git LFS pointers, among them `panel.ledger`, and a build
  from it drew the Ledger dark, which the contrast check caught at 1.51 to 1; port 4871, one worker):
  `cutscene.spec.ts` 2 of 2 pass (all 14 pictures at 1024: each line in two rows or fewer, under its picture, its
  contrast held; a press, Esc, the notebook's replay); `run-screens.spec.ts` "between acts no fight shows..." passes;
  `set-words.spec.ts`: the intro's and the opening's pass; the cutscenes' failed once at 1440: the witness column's
  first "A. Sloane" rose 1.3 px over its blank (built in stage 1's K10 and not checked in a browser until now). Fixed:
  the column's hand 30 to 28 (its rows on the right page are 34 apart, so the blank cannot grow). Passes at 1024 and
  1440. Looked at by eye: the pages ("A. Sloane" reads, every row), the carbon (the band on the paper's slant, the X
  and the names in carbon violet), the Ledger (masthead and MAYOR LOST IN MINE FLOOD · GORSKI ELECTED, no fold), the
  clerk's panel (two speakers side by side), the notebook's Scenes, the heal, the act card, the day-1 office.

- **pnpm game --workers 2** at b246d062 plus the tree (06:48, 391 s, load about 30): 5 of 38 steps failed. Mine:
  `games/four-dollars/art tests` (the clerk's bust row, fixed above) and **`content-anchor/test/anchor.test.ts` "the-boss
  passes"**: the anchor's run example (examples/run.ts:274) closes Act 1's boss at 20 HP and expects 58 at the reward
  screen, rule 101's heal at the case's close as the anchor's tag built it; under rule 186 the heal comes between the
  acts, after the rewards. `packages/content-anchor/**` is guarded (harness/check-files.txt: "The anchor game. It is
  never tuned."), so its NO_LONGER_APPLY list cannot take the entry here: listed for the integrator below. Not mine:
  `story check tests` (rule 10's plant: pays' R7 took "The case never needs it." out of band.ts, so the guarded test's
  expected finding is gone), `art check tests` (`art-runs/yard-noir/review/b-quiet/img/*.jpg` are Git LFS pointers in
  this worktree), `harness tests` art-disk (passes alone; it failed while the art tables crashed), the text digest
  (pays records).

- **The trace at R1** (pays recorded it at 192a6eed + D, in 11d96f26): 10 items' play moved against the record at
  886c1922 (and `run expert regular 1063010`, which stalled, now wins: D's). Each moved by R1's seam, read on this
  engine with two labs in the scratchpad (`seam-lab/seams.ts`, `choices.ts`):
  - **The Float at a boss**, 4 items: `run expert`, `mid` and `greedy regular 1063003` take The Float at Act 1's boss
    and hold it at Act 2's (reward HP 21, 7 and 11 of 70). Before, The Float stopped that boss's heal of missing HP,
    so they began Act 3 at 21, 7 and 11; now the heal between acts gives all 70. expert lost act 3 day 9 (390 actions)
    -> lost act 3 day 12 (449); mid act 3 day 6 -> day 11; greedy act 3 day 1 -> day 9. `bench expert-build 1063003`
    (the build expert 1063003 leaves) lost 37 -> 9 with it.
  - **The rare card chosen at the HP the fight left**, 6 items: `newcomer 1063017`, `1063024`, `1063038`, `careless
    1063017`, `1063031`, `1063038` hold no Float. Before, Regular's heal of all missing HP came as the boss case closed,
    so the boss relic and the rare card were chosen at full HP; now they are chosen at the fight's HP and the heal comes
    after (rule 186's order). The bots' card choice reads HP (the lookahead scores each option by the HP its rollout
    ends with). Asked of a fresh bot on the same reward state at the fight's HP and healed in full, each of the six
    picks a different rare at one boss at least (e.g. newcomer 1063017: master_plan at 38 HP, back_alley_rules at
    70; careless 1063038 at Act 2: back_alley_rules at 16, con_artist at 70); the relic choices never differed.
    (careless 1063031's differing pick is at Act 2's boss, read on R7's content; its Act 2 differs from 192a6eed's only
    by Rosa's tip.)
  No other item moved. The rule moves no number; the order the documents give (rewards, then the heal) is what moves
  the six: listed for the tuning wave as a question, not a number (below).

- **pnpm game --workers 2 at 406ae456 (pays' R7 records)**, 338 s: 35 of 38 green, the trace and the text digest
  among them. Three fail: the fast tests' one, `content-anchor/test/anchor.test.ts` "the-boss passes" (R1's, in a
  guarded file: the integrator's line, Ask 4); `story check tests` (rule 10's plant, R7's; pays'); `art check tests`
  (this worktree's art-runs hold Git LFS pointers for `review/b-quiet/img/*.jpg`; the environment's).

- **pnpm game:frames --workers 2** at ecbe0840 (the wave's content, ed52dd1e then bd8d57e9 by frames.ts's own hash),
  under the frames lock from 08:12: six rounds (4,542 s) covered every needed item but `drunk:10`, as office's clean
  record (six rounds) and two records before this wave (site2-trunk, harness HD) did not find it either since the one
  tuning, and a record missing a needed item writes no frames. `drunk:10` is now a where-real-play-shows-it item
  (`loops/frames.ts`, README); the record resumed from its six kept rounds (renamed to the new key) and wrote 274
  frames covering 522 of 531 items (9 none, `drunk:10` among them) and 50 derived: 324 in `loops/frames.jsonl`. The
  seams' 25: 14 cutscene pictures, the heal, the act card, the day-1 office and its case file in Acts 2 and 3, and the
  case files with `scenes:2` and `scenes:4`. Targets met: `act-card:2`, `act-card:3`, Study and Rest in each act,
  `screen:office tip`.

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

4. **To the integrator (a guarded file, a harness stage or the merge):** `packages/content-anchor/test/anchor.test.ts`
   NO_LONGER_APPLY gains `"the-boss": "192a6eed the heal between acts (rule 186): the heal after an Act 1 or 2 boss
   comes after its rewards, not as its case closes"`. Without it `pnpm game` fails one test ("the-boss passes"); with it
   the test holds that the example still fails, as the list requires.

5. **To office: `client/gfx/input/hub.spec.ts:281`** ("the notebook keeps the day's passages") reads an Act 1 office
   on day 2 from the frame record, and the record of 2026-12-09 (at the wave's content) kept none, so it fails "no
   frame tagged screen:office like that". `loops/frames.ts` now targets that board (`screen:office act:1 day:2`, not
   needed) for the next record; or the spec can make its state from a frame as `gfx/input/frames.ts`
   `closedDayOffice` does for notes.spec and run-screens.spec.

## Asks to seam (from the other parts)

- office 1 (frame targets for `screen:study` and `screen:rest` in each act, and the README row): done b246d062.
- pays 1 (a frame target for the `tip` tag, `screen:office` with `tip`, not needed, and its README row): done in the
  next commit.

## Report

### What each unit changed

- **R1** (192a6eed): the act ends in the step that answers its boss's last reward choice, in rule 186's order: the
  open leads go cold, `actEnded` (the closing, chosen by the flags then), the heal between acts (all missing HP on
  Regular, 90% on Hard, rounded down; not a heal on closing a case, so The Float does not stop it), `actStarted` (the
  next act's name and opening, no line), then day 1 and its cold open. `closeCase` heals only rule 96's 5 (3 on Hard).
  `panelsOf` serves the closings, the openings and the ending. Narration tells the pictures and the card.
- **C11's content** (in R1's commit): Act 2 is Black Water, no act has a card line, the four cutscenes word for word
  (45, 39 with the card, 33, 43 with the card), the clerk, *tenants_out*'s meaning.
- **K1** (b246d062, 611ea7ef, ae19dcc5): `run/Seam.tsx`'s cutscene player; the 14 seam paintings in the catalog; the
  Ledger's type by cutscene (`run/Ledger.tsx`); `panel/a3.carbon`'s band measured and set on the paper's slant; the
  witness column's hand 28; the case file's Scenes list, which plays a seen cutscene again; a cutscene, the heal or an
  act card counted under the prologue's 14 in checks.ts and facts.ts, the set words apart; derived frames and README
  rows; every cutscene frame shot at every size.
- **K2** (b246d062): the seam played in the client from the step's events, the cold open held behind the next act's
  office until its one pin is followed; the heal as the run bar's HP bar filling; the act card's hold; the call off the
  case card in Acts 2 and 3; the office's shut places on day 1 with rule 109's reason; a save on that day 1 opens on
  the office again; a hooks action during the seam follows the pin; `drive.ts` and the whole-run e2e follow it.
- **Asks done**: office's Study/Rest frame targets and README line (b246d062); pays' tip target and README row
  (51e96592).

### Checks, as the documents word them

| Check | Result |
|---|---|
| R1 `core/test/run/seam.test.ts` (The Float's V32 regression against the heal between acts; panels by a fixture's flag; 100% Regular, 90% Hard; the order; Act 3's boss wins with no seam) | passed, 7 of 7 |
| R1 `content-noir/test/seams.test.ts` (closings and openings; each line 12 or fewer; 45, 39 with 4, 33, 43 with 5) | passed, 7 of 7 |
| R1 the trace moves only on runs that held The Float at an Act 1 or 2 boss; explain any other | 10 moved: 4 by The Float, 6 by the rare chosen at the fight's HP before the heal (above); each explained |
| R1 `pnpm game` green | failed on one test of mine: the anchor's "the-boss" (guarded, Ask 4); the other two failing steps are R7's plant and this worktree's LFS pointers |
| C11 `pnpm yard check --check story.seams --game four-dollars` | fail (advisory), 8: the guarded reader sees no closing, no opening and no office at either seam (harness stage), and Last Call and the Ball (C3, C8) |
| K1 `cutscene.spec.ts` (every line at 1024 in two rows or fewer, contrast, a press, Esc, the notebook's replay) | passed, 2 of 2 |
| K1 `set-words.spec.ts` on `panel.a1.pages` and `panel.a3.carbon` at 1024 and 1440 | passed after the column's hand went 30 to 28; "A. Sloane" read by eye |
| K1 the catalog holds every content panel (`client/test/run/seam.test.ts`) | passed |
| K2 `run-screens.spec.ts`: no encounter before the pin; the shut places carry their reason | passed |
| K2 the e2e specs that cross an act | not passed: `act1.spec.ts` "a won run" fails on its first fight's check ("remaining": 2 against null), before any seam; the trunk's, not this wave's files. drive.ts and the spec follow the seam |
| `pnpm game:frames --workers 2` before gfx | recorded at the wave's content: 324 frames (25 the seams'), Drunk 10 made a where-play-shows-it item |
| `pnpm gfx` (steps run one by one: 2 workers, one browser, port 4871, finals from B-frozen-story3) | tsc ok; client unit tests 86 files, 625 passed; frames pass 362 frames, 761 pictures, 50 failing, every one a fight screen in the trunk's known classes at the record's new frame ids or a skin-A shot of this worktree's LFS-pointer stand-ins, none on a seam's or a between-cases frame; facts 362 frames, 1810 pages, 0 mismatches, 14 of 14 plants (after the walker fix); drawn 16 passed, 4 failed (rarity.spec, a strict locator meeting two marks; no file this wave touched draws the sheet) |
| `pnpm gfx:input` (same) | resize: 13 of 14 screens, scry's jump (the trunk's class); input 222 passed, 3 skipped, 4 failed on frames the new record did not keep; 3 fixed in the specs (passed on rerun), hub.spec's is office's (Ask 5) |

### Frames looked at by eye

The 14 cutscene pictures at 1024, the pages with A. Sloane on every row, the carbon's band, the Ledger with MAYOR LOST IN
MINE FLOOD · GORSKI ELECTED and no fold, the clerk's panel with both speakers, the heal (the bar filling), the act card
with no line, the Act 2 day-1 office with Rosa's call and the shut places, its case file with the one card, the case card
after the pin with no call, the notebook's Scenes (two seen), the Act 3 day-1 office frame.

### For the art run

- `bust.clerk`: the clerk has no portrait (the panel shows his hand). No stand-in is drawn: a bust row would crash the
  art tables, which describe every bust; he needs a row there with the painting.
- No seam picture is a stand-in: all 14 are in `final/B` and `B-frozen-story3`. `panel.a3.carbon`'s blank holds the band.
- This worktree's `final/B` holds 11 Git LFS pointers (`panel.ledger`, `ball`, `ending`, `room9`, `intro.city`,
  `intro.dot`, `last_image`, `last_image_alone`, `doorstep_shut`, `intro.four_dollars`, `intro.stairs`), and
  `style/A/locked` 11 of 12; a build from `final/B` draws them blank. Builds here used `B-frozen-story3`.

### For the maintainer

1. `content-anchor/test/anchor.test.ts` NO_LONGER_APPLY needs "the-boss" (Ask 4; guarded). `pnpm game` is not green
   until it lands.
2. `packages/lint/src/story/content.ts:174-184` (guarded) reads no `ActDef.closing`/`opening` and no office before day 1.
3. `pnpm yard check` writes into `yard/runs/<game>/verdicts/`, a hands-off path for a builder.
4. The e2e whole run fails at its first fight ("remaining"), and the drawn rarity sheet's locator meets two marks.

### For the tuning wave

No number moved. One question: the boss relic and rare are now chosen before the heal, at the fight's HP, and the bots'
card pick reads HP (six trace runs picked another rare). If the owner wants the choice made at full HP, that is the
order the documents gave, not a number. The client timings set here are presentation, not tuning: a cutscene picture
3 s or 250 ms a word, the heal beat 1.8 s (the bar fills in 1.2 s), the act card 3.2 s (as built).

