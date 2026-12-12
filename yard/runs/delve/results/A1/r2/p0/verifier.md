# A1 r2 p0: verifier

Stage A1 (rules and engine) of `delve`, round 2, the fix round. I checked the lane `yard-trunk-lanes/gameplay` at
**3953ef0b3** with the fix seat's work uncommitted. The lane held the same 22 changed files before and after my
checks. I changed no code. My breaks and probes ran on two clone copies of the lane in my scratch folder
(`yard-trunk-lanes/delve/scratch/A1/r2/p0/verifier`, `copy/` and `copy2/`). Paths below are from the lane's `yard/`
folder.

**Verdict.** The round does what LN162 asks, and the stage's bar is met:

- the client's suite is green: 13 files, 372 pass, 1 expected fail;
- the client and protocol typecheck;
- the gate passes 9 of 9 in the lane;
- `mechanic.contract` passes.

Breaks: I made 56 deliberate breaks of this round's code, plus one control that changes nothing.

| Result | Count | Notes |
|---|---|---|
| Caught | 36 | |
| Cannot be reached on this content | 5 | |
| Missed | 15 | Findings 3, 5 and 6 |

One new defect hits about half the fights a run enters. The pictures the run plays over a fight come back each time a
card is laid or lifted (finding 1). The trader's page says a card can be taken out when the engine never takes it out
(finding 2).

## What I ran

| What | Where | Result |
|---|---|---|
| Delve's client suite (`vitest --config games/delve/client/vitest.config.ts`) | copy | 13 files: 372 pass, 1 expected fail |
| `tsc -p games/delve/client`, `-p games/delve/client/test` and `-p packages/protocol` | copy2 | All clean |
| Fast tests of `packages/protocol`, `games/delve/test`, `games/beast/test` and `packages/content-noir` | copy | 157 of 158 files pass. The one red file is noir's `card-close`. It needs noir's art run, which the copy lacks (as in round 1) |
| `pnpm yard check --stage A1 --game delve` | lane | 9 of 9 gates pass. Examined: board-ways 390, map-made 1,500, player-text-words 252, promise-examples 34, text-from-data 40, every-fight-ends 1,119, every-card-renders 9,828, says-true 110,024. owner-numbers also passes |
| `pnpm yard check --check mechanic.contract --game delve` | lane | Pass (7) |
| Deliberate breaks | `tools/breaks.py`, with lists `tools/b1.json`, `b2.json` and `b3.json`. Results: `logs/breaks-results.jsonl` | Below |
| Probes | `tools/zz-probe-seam.test.tsx`, `zz-probe-trader.test.tsx`, `pictured.ts`, `rests.ts`, `rewards.ts` and `paysays.ts` | Below |

I did not run `pnpm game --game delve`, because the brief keeps the whole-game loop for the integrator. The table
covers every part of that loop that this diff touches.

## Breaks the tests must catch

Each break changed one string in one file of this round's diff and ran the client's tests, or the `game*` projects
for the protocol. The file was then put back. The lane was never touched.

**Caught (36):**

- **The first choice:** marked as a fight's reward; the bench read as a fight won; the bench's heading; the forge on
  the opening; "Take a card." on the opening.
- **The rest on the way:** its line on the reward, and its heal in `Next`.
- **Routing and the pictures:** the trader routed to the run page; a rest never routed to its page; the seam's
  pictures, the row's scenes or the ending never played; the order seam, then scenes; the last picture never leaving.
- **The trader:** its sale price; its removal row or removal controls gone.
- **The run page:** the rest's mark; the map's open stops as controls; the bench's heading naming no cards.
- **The seam:** half of it, all of it or none kept; a lay dropping it; a Work keeping the old one (E01 to E03, E08).
- **Steps and names:** a travel named with no pay; the client's own step past a run page with one travel (E06).
- **The map:** the boss glyph; the harder ore's ink; the harder mark's place.
- **The rest:** the boss's opening line (F01); the facts' scenes (F02).
- **Protocol pay words (P01 to P04, P06):** the money word, the relic word, the leading comma, "0 gold", and HU-c's
  rebuild from data put back.

**Cannot be reached on this content (5):**

- V02: `rewardKind`'s day check. My probe over 60 Regular runs (`tools/rewards.ts`) found no reward page it changes.
- V06: the forge kept off an opening that has a raise. The run opens with no ore.
- V08 and V09: healed and paid shown on a bench or an opening. No bench follows a fight that healed or a harder fight
  on this map.
- P05: a pay with takes. No game on a map has takes.

**Control:** S05 changes nothing and was missed, as a control should be.

**Missed (15):** V11, V19, V21, V28, V29, S01, S02, S03, S04, G01, G03, G06, G07, G08 and A01. Each is part of
findings 3, 5 and 6.

## Findings, worst first

1. **The pictures over a fight come back each time a card is laid or lifted (worst 3).** A card laid or lifted brings
   back every picture the run played over the fight's page. They keep coming back until the Work.
   - **Which pictures:** an act's seam (the act's closing and the next act's opening), and a row's scene over a fight
     (the middle fight's, the row after it, and the late scene over the boss).
   - **Cause:** `client/slice.tsx` line 120 sets `scene: 0` on every committed step, and a lay or a lift is one. A lay
     or a lift also keeps the pictures:
     - `DelveState.seam` (`engine.tsx` line 110, `relaid`);
     - the core's `run.map.scenes`, which only a core step clears (`passRowScenes`).
   - **Probe** (`tools/zz-probe-seam.test.tsx`, through the shell's `Store` and `press`):
     - FRAME.seam: the player goes on from 6 pictures; one `lay:1@0` brings back `scene:1`, then all 6 again.
     - FRAME.row-scene: the same with 1 picture.
   - **How often** (`tools/pictured.ts`, sim expert, Regular, seeds 0 to 59): 118 of the 233 fights entered open under
     pictures. Act 1's middle fight does in 51 of 60 runs, Act 1's boss in 51, and Act 2's cold open (with the seam)
     in 9.
   - **Cost:** laying the five cards of Act 2's first turn means going through the 6 seam pictures five more times.
   - `map-run.test.tsx` "plays an act's seam ..." checks that a lay keeps `state.seam`. It never asks the store whether
     the panel is up again after a lay.
   - Worst 3, not 4: the player can always go on through the pictures.
2. **The trader says a card can be taken out when the engine never takes it out (worst 2; B5.29-page-says, LN102).**
   - `views.tsx` lines 797 and 798 draw every card of the deck in the removal row. Each one's tooltip says "Take it out
     of your deck for N gold."
   - The engine removes only `removable` cards (core `run/fence.ts`): never a Junk card that never leaves, and never
     the last attack card.
   - On Hard the starter holds Rubble (`hardJunk`). Its tooltip at the trader reads "Take it out of your deck for 75
     gold. Hard adds it to your deck. It takes up a place in your hand, and nothing removes it."
   - Probe `tools/zz-probe-trader.test.tsx`: the trader frame's deck with a Rubble added. The page draws Rubble with
     that line, and no `removeCard` is offered for it.
   - The page keeps its own rule for which cards can go, where it should read the engine's legal removals.
   - It declares no `says` claims, so `page.says-true` cannot read it. The gate passes with this page in it.
3. **Nothing tests the scene panel's own control, or a second step on one store (worst 2; missed breaks).**
   - **V28** (`views.tsx` line 837, `n = 0`): each CONTINUE shows the first picture again, so the player never sees
     the 2nd to the Nth. No test reads any picture after the first.
   - **V19** (`onGo` does nothing): CONTINUE does nothing. That is a control that does nothing with no other way on.
     The tests go on by sending the `scene` message straight to the store (`goOn`) and never press the panel's
     control.
   - **S03** (a step keeps the count of pictures gone through): every picture of a later step whose count is no
     larger would be skipped. No test plays two steps on one store.
   - **V29:** the panel's count says one picture. Also missed.
4. **The trader's heading is false after a removal (worst 1; LN102).**
   - After a removal the page stays on the trader with no removal left.
   - `TRADER_LINE` (`views.tsx` line 765) still says "or pay to take one out of your deck".
   - Probe: the same file as finding 2.
5. **A rest's heal is said only on the run bar (worst 1).**
   - **What happens:**
     - Every rest the sim travelled to went straight on into a fight (`tools/rests.ts`: 8 of 8 on Hard, seeds 0 to 39;
       13 of 13 on Regular, seeds 0 to 59). Rows 3 and 5 are rows of one stop.
     - So the rest's page (`route` "rest", `restedWords`) is met only when the forge has a raise to keep the run page
       open.
   - **The report's wording:**
     - fix.md says "A rest says on the run page what it mended".
     - Its left words the unsaid case as one "from a run page whose forge has a raise", which has it backwards: that
       is the only case it is said.
   - **Missed breaks:**
     - S01: `restedOf` returning 0. `map-run.test.tsx` places the frame's `rested:` tag straight into the slice and
       never runs `restedOf`.
     - S04: a rest's mark that never leaves the page.
     - V11: the reward's heal mark for a rest on the way.
6. **Smaller missed breaks (worst 1):**
   - V21: the removal tooltip's price;
   - S02: narration said by a named speaker in the panel;
   - G01: the harder stop wearing the plain fight's glyph;
   - G03: "Harder" marks left on stops already passed;
   - G06: the mark's place at an open stop;
   - G07: the Harder mark's tooltip with no pay;
   - G08: no "here" on the map for Wren;
   - A01: `scene/` pictures with no stand-in.
7. **The text game drops a game's relic word on a prize that pays no gold (worst 1, latent).**
   - **Cause:** `packages/protocol/src/text.ts` `paySays` returns the core's words untouched when they do not start
     with "N gold". The core's `prizePay` writes no "0 gold".
   - **Result:** "Stores, a relic" (beast's relic-only prize) keeps "relic" under a game's relic word. Probe
     `tools/paysays.ts`, with the word "trophy":
     - with no gold: "Stores, a relic";
     - with 20 gold: "Prize, 20 prize money and a trophy".
   - The old code said the game's word.
   - No game has a relic word today, so no player reads it yet.
8. **fix.md's three measures are stale (worst 1).**
   - It says `course.tier` fails from lake-iron (+12, then +10) and lists it under Left for A3.
   - At this head `magnitudePast` is 12 and `digPast` is 3. That is round 1's fixer's mend.
   - A second gained tier adds +12 M and +3 D, as the first does.
   - `work.test.ts` "promise 4" holds it.
9. **LN154 is not reported (worst 1).** LN154 is a line this stage carries ("no soft lock", told until
   `content.no-soft-lock` is built), and fix.md does not mention it. Delve's only holder is
   `fights.every-fight-ends`:
   - it read 1,119 fights of 200 Hard runs, most in Act 1, because the sim's route skips fights (ask A1-route-carry,
     open);
   - it read 0 recorded runs: the lane's `playtests/runlogs` holds only noir's logs, and the owner's delve logs are
     untracked in another worktree.

   I found no soft lock, but nothing reads Acts 2 and 3 closely.

## The three measures

This round changed no rule, op, card or tuning. The diff touches only `games/delve/client/**`, `game.json`, and
`packages/protocol/src/text.ts` with its test.

- **Sibling edges.** These are unchanged from round 1, and round 1's breaks hold them.
- **The second use against the first** (`stack.second-use`). All of these hold at this head: `course.count`,
  `course.spike`, the Fold, Temper and `course.tier`. On both ladders the steps are equal past roots-metal
  (finding 8).
- **The share that did nothing.** This is unchanged; `fizzle.share` is null.

## The promises: rule, example, test

No rule or example changed. The fixer's table is round 1's. `rules.test.ts` and `examples.test.ts` pass in my copy
(`games/delve/test` is green). The client's `map-run.test.tsx` holds promise 31 (the first choice drawn), and breaks
V01, V03, V04, V05 and V07 are caught there.

## LN162, item by item

| LN162 asks | At this head | Held by |
|---|---|---|
| `client/**` in game.json's gameplay lanes | Done | |
| The run opens on the first choice, on the reward page marked opening | Done | V01, V03 to V05, V07 caught |
| The run page draws the map from `run.map` with RunMap; every stop's kind and pay is shown ahead | Done | V25, G02 caught; G01 missed |
| The harder way is marked with its ore | Done | G04, G05 caught; G03, G06, G07 missed |
| Row scenes, act seams and the ending in ScenePanel | Drawn | E01 to E03, E08, V14 to V18, F02 caught. Finding 1 (replays after a lay) and finding 3 (no test of CONTINUE) |
| A boss's opening line as its fight opens | Done | F01 caught |
| No step of the client's own past a day with one way | Done | E06 caught; `content.board-ways` passes (390) |
| Suite green; frames cover the map, the first choice, a seam and the ending | Done | |
| Asks A1-client-start, A1-client-map and A1-client-suite | Closed in `asks.jsonl` | |
| Pages work and say true things | Mostly | Findings 2, 4 and 5 |

## Late notes

There were 140 rows (LN1 to LN162) at every read, the last just before this report.

**Rows placed at A1, or tested here this round:**

- **LN28:** the trader is gold's use, and I read its page (findings 2 and 4). Food is not built (ask A1-bread, to A4).
- **LN34:** I read the new pages' words: the opening title, the bench heading, the trader's line and the rest's lines.
  `engine.player-text-words` passes (252). Finding 4 is a line that is no longer true.
- **LN36, LN38, LN40, LN53, LN112 and LN120:** the diff touches none of their code, and delve's fast tests pass in my
  copy.
- **LN55:** `fights.every-fight-ends` passes (1,119 fights).
- **LN46:** kinds ahead, the harder way and its pay, and the boss's opening (G02, G04, G05, F01). Missed: G01, G03, G07.
- **LN117 and LN118:** `content.board-ways` passes (390). The harder pay is said on the reward (V10, E05).
- **LN106 and LN107:** `page.says-true` and `page.every-card-renders` pass. `light-leaves.test` ran in every break.
- **LN122 and LN123:** the opening page (V01, V03 to V07).
- **LN162:** the table above.

Every other row is placed at another stage, or is a question for the brief, and this round does not reach it.

## Open

All of these are in the gameplay lane's own paths, and none waits on an ask:

1. the pictures replay after a lay or a lift;
2. the trader's removal row says what the engine does not do;
3. no test presses the scene panel's control or plays two steps on one store;
4. the trader's heading after a removal;
5. a rest's heal is unsaid, and `restedOf` is untested;
6. the smaller missed breaks;
7. the relic word on a prize with no gold;
8. the stale measure in fix.md;
9. LN154 is unreported.

## Left

- **Not run:** `pnpm game --game delve` (the integrator's), `pnpm game:soak`, and no browser.
- **Probes on constructed states:** the trader probe adds a Rubble to the trader frame's deck, because no scripted
  frame is a Hard trader visit.
- **Open asks to the harness from round 1** (not this round's): A1-route-carry, A1-forecast-bounds,
  A1-scene-narration, A1-fence-one-choice, A1-map-module-pay, A1-loops-blind and the rest fix.md lists. Also A1-map-marks
  (new).
- **Asks I would file but cannot**, because my brief lets me write only this report and my notes:
  - `page.says-true` reads only declared claims, so a page that declares none (the trader) passes unread;
  - `fights.every-fight-ends` reads no recorded delve run.
- **The look of the new pages** is G2's.

## Decisions

- **Where I ran things.** The gate and `mechanic.contract` ran in the lane, where they write outside it. Breaks and
  probes ran on clone copies.
  - The alternative: breaks in the lane, which the brief forbids.
  - To overrule: rerun any break by its id with `tools/breaks.py`.
- **Finding 1 is worst 3, not 4.** It repeats on every lay, but CONTINUE always lets the player go on.
  - To overrule: call it a control with no other way on if the panel blocks the fight's controls while it is up.
- **V02, V06, V08, V09 and P05 count as unreachable, not as findings.** Each needs a state this content cannot reach
  (the evidence is given above).
  - To overrule: treat them as missing tests, for when the map's spacing or a game's words change.
