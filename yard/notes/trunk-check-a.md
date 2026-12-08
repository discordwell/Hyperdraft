# Trunk check A: the first three merges, checked independently

Checked at yard-trunk 928471d3 (2026-12-07). The merges: c4d9f711 (yard-meta), ac2a57b5 (yard-screen), 1a8128cf
(yard-wiki), then 87683cfe and 8cc406a1. Nothing was fixed here. No owner-late-notes.md existed at the start or at the
end.

## Verdict

The merges hold. Neither side lost a rule, test, export, card, enemy or observation field, and nothing is doubled.
Every loop is green at the head. Every commit of the merged branches can be reached from the trunk. Two defects
remain. The worse one was already listed as open by the merger. The other is player text the merge missed.

## Defects, worst first

1. **A just-in enemy's chip reads as a hit this turn** (rule 54). `packages/client/src/encounter/plan.ts:25-28`
   (`plannedIntent`) returns a just-in enemy's intent whenever no spend is staged. No client code reads
   `EnemyView.justIn` or `PlanActor.justIn`. So the chip shows his next move unmarked, while the heart tag correctly
   leaves him out: the chip and the tag disagree. Two of the 284 recorded fight states show it:
   `run/expert/regular/1056038/572` (Guest from Below, Strikes) and `run/greedy/regular/1058362/121` (Ragpicker, Hook).
   No gate catches it. The client truth test skips just-in actors (`packages/client/test/encounter/truth.test.ts:145`),
   and the frames reach just-in in only those 2 states (the frame tags have no just-in tag). The merger listed it
   (trunk.notes.md, "What the client needs", item 1). The fix belongs to the graphics loop, and it is more than one line.
2. **The "How this game differs" page says Scry is standard.** `packages/content-noir/src/wiki/differ.ts:14` lists
   Scry among the things that "work as usual". Item 9 (`differ.ts:61`) does not say that a scry stacks or that a short
   draw pile forces a shuffle. Both are deliberate departures (BRIEF 5.12, rules 87 and 90). The line came from the
   wiki branch (3a84dd97), which was written before the one-panel scry. The merge rewrote the rule texts and the
   glossary but kept this line. No check reads it: the player-text check compares figures only.

Already on a parent before the merges (one line each):

- The discover bins load the planted and probe games by a joined string (`"@yard/content-" + "plant"`). The
  no-import test's regex does not see it: `packages/discover/bin/plant-check.ts:17`, `probe-check.ts:34`,
  `probe-truth.ts:27` (yard-meta 43bac9ee). The tool's `src` imports no content.
- `packages/content-noir/src/examples/wine-cellar.ts:134` says "Heal 5". The heal is 3 now. HP is capped at 70 either
  way. Both parents have this comment.
- `PlanUnknown.hiddenPick` is never set now, but `packages/core/src/plan.ts:88` and
  `packages/client/src/encounter/plan.ts:46` still read it (trunk.notes.md, item 2).

## (a) The conflicted files against both parents

Method: for every conflicted file, each line that either parent added since the merge base was looked up in the
result, with counts, to find lines lost or doubled. Each line reported was then read. rules.json was compared rule by
rule. The files that both sides changed and git merged without a conflict got the same check.

**Merge 1, c4d9f711 (17 files).**

- Bible and `rules.json`. Every rule a side changed is in the result:
  - the gameplay's 54, 96, 101, 133 and 146;
  - the hub's 85-87, 90, 102, 140, 142, 145, 150 and 185;
  - 110 combines "free to view" with "Study (upgrade 1 card)".
  
  The change log has 11.23, then 11.24. wiki:build confirms that the data and the bible agree on all 185 rules.
- `core/src/state.ts`: SCHEMA 11 covers both 10s, and `EnemyState.justIn` is kept. `observe.ts` keeps both sides'
  lines: `justIn`, `restHeals`, and the scry's `window`, `revealed`, `shuffledAt` and `by`.
- `loops/game.ts` and `package.json` keep both sides' steps and scripts. The typecheck includes content-plant,
  content-probe and discover. `hooks.ts` keeps both edits. `sim/src/index.ts` and `case-bench.ts` keep both sides'
  lines. `turn-search.ts` imports the hub's scry API plus the gameplay's `openBeatIndex`. The gameplay's
  `placeScried`/`scryOptions` import is gone, and nothing calls them.
- harness-books and new-content tests: the hub's Act 1-only game and its `legalAction` lookup, with the gameplay's
  seeds (1,000,010 and 1,000,164).
- The hand run and the trace digest were re-recorded. Seed 19's file is gone. D3 now reads "closes Act 1 after a boss
  relic choice". The trace gate (`sim/test/trace.soak.test.ts`) replays identically at the head (41 s, 4 workers).
- `wiki/src/behaviour.ts` and `simulate.ts` now use one claim shape: the engine's `order`, `swapsBack` as
  `[to, from]` pairs, and case swaps as pairs. The hub's `all` field and its Map forms are gone on purpose. The new
  check counts a swap as held only where it decides the action.
- The old flag hash was confirmed with a probe. Over seeds 1-60, on the 15 even seeds not divisible by 4, Ashworth's
  two flags were set together 10 times and one without the other 0 times. His second swap could never be seen
  deciding. The new generator fixes that, and behaviour.test.ts holds it.
- In the files git merged without a conflict, the only lines that differ from a plain union are the schema literals
  that moved from 10 to 11.

**Merge 2, ac2a57b5 (13 files; Board.tsx was deleted on the hub).**

- The screen side's 9121780d edits to Board.tsx are now in other files:
  - `run/hub/dayoff.tsx`: Study's number comes from `Session.previewStudy`, at `session.ts:485`; the days-off pips show
    only the days left; the gift says "Pick a card".
  - `run/Study.tsx`: the pips show those left plus those done.
  - `CaseCard.tsx:124`, `District.tsx:122` and `CityMap.tsx:62`.
- InPlayRail, App, StageCanvas and the card style keep the hub's versions, and each covers the screen side's job:
  - a Habit's tooltip and right-click peek;
  - one `TipLayer` at `App.tsx:198`;
  - the size read when the app lands (the `latest` ref, `StageCanvas.tsx:79-101`).
- `checks.ts` keeps the canvas check with the 2.5 cap (`checks.ts:83-92`). It drops the screen side's skip for
  outlined numerals and uses the hub's fill-against-outline measure instead.
- `read-by-eye.test.ts`: `boardOn` takes `{hp, relics}`, so both sides' tests run. `controls.test.ts` keeps the hub's
  scry-answer checks over the recorded frames. `band.test.ts` is the screen side's frames version with the hub's 120 s
  timeout.
- `run-screens.spec.ts`: the tests that needed the board went with it. The tooltip test was moved to the office and
  the map. The screen side's lead-pay hover (`data-pay-gold`) was not moved over. The map pins' tooltip test in
  hub.spec.ts covers the same class.
- `known.ts`: the six entries restored until a934809e and a1f1edee landed are gone, and both commits are now in.

**Merge 3, 1a8128cf (7 files).**

- `pages.ts` and `assets.ts` are the wiki branch's, with the hub's parts brought in:
  - the rarity marks in `faces.ts:37-56`;
  - the glossary's Rarity legend at `pages.ts:126`;
  - the case page's `id="scene"` at `pages.ts:495`;
  - the recording note at `pages.ts:696`.
- `build.ts:52` runs the hub's pattern check beside the wiki's player checks. The client's `package.json` runs both
  build steps. content-noir's `index.ts` keeps both exports. `manual.ts` uses the wiki's opening. `known.ts` uses the
  hub's frame ids.
- In the built wiki:
  - all 50 uncommon and all 20 rare card pages carry their mark; the commons, starters and specials carry none;
  - the glossary has `#rarity`;
  - all 65 case pages have `id="scene"`;
  - all 40 enemy pages have "What it does";
  - the home page carries the recording note;
  - every `enemies/…` and `cases/…#scene` link that the client's Inspect builds points to a page that exists.

## (b) The owner's scry and the hub's work

- **Scry (BRIEF 5.12)**, by reading. Neither `core/src/engine/scry.ts` nor the client store's `reconcileStaging`
  has changed since yard-hub.
  - `beginScry` reveals all N cards at once and pauses with the window and the new cards in one choice.
  - `placeScried` takes any arrangement and discards the rest for good.
  - When the unseen cards run out, the discard pile is shuffled in once, below them, less this scry's own discards.
  - Staged spends are held while a choice waits (`store.ts:928-`).
- **Scry**, by test. All green at the head:
  - core `scry.test.ts`: rule 86; the owner's example, scry 3 then scry 3 showing 5; discards gone; rule 90's shuffle.
  - client `scry-panel.test.ts` and `staging-choices.test.ts`.
  - gfx:input `scry.spec.ts`, 12 tests, including "a second scry shows the cards the first placed and its new ones at
    once", "a scry that runs out of draw pile shuffles" and "staged spends stay where they were through a scry".
- **Rarity marks:** drawn `rarity.spec.ts` (4 passed), the frames' `rarity` check, and the wiki as above.
- **Every enemy's pattern:** gfx:input `patterns.spec.ts` (3 passed). wiki:build's pattern check covers 40 enemies
  and 18 Scenes.
- **Resizing:** gfx:input `resize.spec.ts`, 15 passed: 14 screens plus the 5K drag.
- **Run recording:** the play-server tests (5 passed) and the Settings note in the client and the wiki.

## (c) The discovery tool

- `packages/discover/test/no-ids.test.ts` passed in `pnpm game`. Its 7 tests include "imports no content package"
  and "names no card … of the noir game". `discover/package.json` depends only on core and sim.
- The planted-combo test `plant.soak.test.ts`: 3 passed in 191 s, on one vitest worker; the tool uses its own 4.

## (d) The loops, rerun at the head

- `pnpm game --workers 4`: green in 101 s. 166 files and 3,247 tests. wiki:check: 359 pages, coverage 167 of 185.
  play-server: 5 tests. Every tsc step passed.
- `pnpm gfx --workers 3` with `VITEST_MAX_WORKERS=1`, `YARD_GFX_PORT=4862` and the B art: green in 196 s. The client
  typecheck, build and unit tests passed. 366 frames and 717 pictures, 0 failing. Drawn: 20 passed.
- `pnpm gfx:input`, same port and art: 159 passed in 134 s.
- `wiki:build`, written to a scratch directory: every check passed. The manual is 11,914 words.
- The trace gate (`sim/test/trace.soak.test.ts`, 4 workers): identical, 1 passed in 41 s.
- `loops/frames.jsonl` matches the game at the head: `game:frames` reports "unchanged game" (40d21b9c), and the file
  is byte-identical to the recording made at merge 2.
- The test servers closed when their runs ended.

## (e) Unreachable commits

`git rev-list --count <branch> ^yard-trunk` is 0 for yard-meta, yard-screen, yard-wiki, yard-hub, yard-acts and
yard-ux, both local and on origin. 2562539f is reachable. yard-core2 is 36 commits ahead and is not merged, by plan.

## (f) Tests deleted or skipped

- No merge deleted a test file. The only file removed is the data file `hand-run-seed19.txt`, re-recorded as seed 16.
- Test titles, compared three ways for each merge: every title that a parent had and the result lacks falls into one
  of these groups:
  - removed by the other side before the merge;
  - moved into a soak file (the client's whole-run tests, daa585ba);
  - renamed, with rule 54 as the stated reason: truth.test (3), waves-held, reference, aim-truth (the chute asks 2;
    the Ragman is put back at 14), read-by-eye's Study sign; and, in 8cc406a1, two plan.spec tests and the Study test
    in run-screens.
- Skips: two `it.fails` in `probe.soak.test.ts`, which are yard-meta's known misses, held so that closing them turns the
  test red. One `describe.skipIf` in `hub-city.test.ts`, which runs here: 10 passed with the art synced.
- Dropped without a replacement: the screen side's lead-pay hover check. It went with the board. Low risk, flagged.
