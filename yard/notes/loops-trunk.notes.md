# Loops step 1: one trunk (notes)

Task: merge the main line and yard-core2 into yard-screen keeping both intents; the client draws what the retuning
added (elite relic choice, days off earned, the car barn on boarding, other client asks); gates as they are plus a
short Playwright look on 4831; then the loops skeleton (package.json scripts, yard/loops/*.ts, README, full.ts real).

## Log
- 2026-12-05 12:00: started at 045e56dd on `yard-screen` (load 7.6). Read worker.md, screen-fix3, screen-a4,
  screen-r4 notes, yard-core2's tune-rules and tune-attrition notes, rulings.md (main line copy).
- 12:00 merged hyperdraft-yard-design-64a80661 (dc96a877: BRIEF 5.6 only). 12:03 `git merge yard-core2`: 11 files in
  conflict, resolved by hand (diff3), both intents kept:
  - content (cases, spine, street, wine-cellar): the retuning's numbers, people and rule 185 waves with this branch's
    staging (`at`, `pose`, `faces`, `subject`, `people` spots, BY_THE_POLE / AT_THE_LAMP_POST / IN_THE_CAB, scene `at`).
  - core observe/plan/stage: both built TellView.upTo and both answered game2-check question 2. Kept the retuning's
    engine rule (ruling 24: roster fixed as the tell first shows, waveSlots; cap shown when it can cut; ruling 27's
    onIn sentence) in one tellView (plan.ts, where this branch moved it); deleted this branch's duplicate
    (EndTurnPlan.tell and the plan-side tellView that counted the forecast's arrivals). stage.ts waitingSlots takes the
    wave's fixed slots. ifClearedView keeps this branch's kill-on-a-copy and adds the onIn sentence for first waves.
  - client: WayChips draws the observation's tell, hidden only where the staged plan closes the case or brings that
    wave in now (a structural read of plan.closes / actors' arrival.wave); tellChip draws "≤N" whenever upTo shows.
- Tests after the merge (first full run 112 s, load 4): 21 failed. Fixed:
  - case-track (3): ruling 16's tests expected the old `symbolsLost {n}`; this branch's event carries symbols/wilds.
  - board-data (2): boards made mid-act (actLog followed 1) since ruling 22 bars a day off before a lead is followed.
  - screen-parts, band: ragman_warned's meaning read from the content (ruling 18 widened it).
  - wiki manual 12,002 words (cap 12,000): rule 146's dated citation "(screen M3, 2026-12-04)" moved out of the rule
    text (bible and rules.json) -> 11,999.
  - hand-run: failed at yard-core2's own head too (tune-attrition never re-recorded it). Re-recorded with
    record-hand-run.ts: seeds 1-15 miss a check, seed 16 meets all; seed1 file deleted; the Both line found by its
    format, not a pinned card.
  - chips (2): the Goon's Grab and the Mugger's Swing (+Grit) read from the game.
  - aim-truth / floor-truth: the look's key lists stopped replaying. Boss: a finder over the look's play/spend/keep
    choices found the line (last spend Index Cards too) that holds the chute's three (boot,key,key). Sal: a new
    test/encounter/sal-game.ts (largest spend each turn, HP raised, the ledger read with Sal standing on turn 6).
  - truth.test: no reference state holds symbols under ruling 16; the per-spend check is a function now and also runs
    on the Ledger Cage behind the Ragman's Defeat. Defect 3 found again by a kill-first player (the filler left two
    Goons standing at every Call the Boys).
  - staging (2): v2-aim's Haymaker upgraded (Ragpicker 18 HP > Haymaker 15).
  - protocol plan.test: (a) planOf's `acts` said a Hesitate actor acts in a closing spend (Hesitate's `nothing` is
    always null): acts is now `shown && came` (a real defect the merged content exposed); (b) the lethal check now
    skips plans with unknowns (hidden intents), whose tag is a floor.
- 12:24 full suite on the merge: 195 files, 3,213 passed (110 s, load 5); typecheck 0; lint 20/20; wiki:check ok.
  Committed the merge as 339f93ff.
- Client draws what the retuning added (each from the observation, each with a unit test):
  - the car barn (ruling 27): core TellView.onIn (the wave's own effect as parts; a contract change made here, the
    client compiled); the tell's row draws the door then the Rewrite's pencil "+1" (chips.ts tellChips), and the step's
    tile its coming rewrite from the tell (band.ts comingRewrites reads the Scene's move and the tell). chips.test.
  - an elite's choice of two relics: the reward screen already lays out any relic choice; read-by-eye.test plays Big
    Sal's office to the ledger and a killing blow, and checks two relic buttons with their takeRelic keys, no SKIP.
  - days off earned (ruling 22): Board reads `offDutyNot` typed (the structural cast went); the pips draw the days off
    the act can no longer fit (`offDutyUsable`) hollow and dashed (CountPips `usable`, data-on="out"). read-by-eye.test
    (day 2 with no lead followed, day 5 after a day off, day 9 with four left and two usable).
  - the Drunk tooltip (ruling 26): the chip's small line carries the observation's `drinking.tip` ("... come clean.").
  - rows up to nine (rule 185's later rooms): plates take their slot when it is narrower than the readable minimum, so
    rows of 8 and 9 no longer lay plates on each other (layout.test extended to 1-9; old code: 945 overlaps).
  - The Mugger's Size Up: nothing in the client named it.
- 12:35 gates at 58e99adb (load 4 to 10): `pnpm typecheck` 0 (1.8 s); `pnpm test` 195 files, 3,216 passed (121 s);
  `pnpm lint` 20/20; `pnpm wiki:check` ok (342 pages, manual 11,999 words); `pnpm client:build` with
  YARD_ART_OUT=…/B-frozen-1205c 0 (322 real images, 27 drawn).
- The look (a one-off Playwright script in the session scratchpad, look/look.mjs, not committed): the built client
  served on 4831, the six reference states (v2-first-turn, v2-tell, v2-tell-after, v2-elite, v2-boss, v2-cellar)
  and the full board example loaded by the hooks: every one is its screen (encounter, board with 5 leads), no console
  error and no page error, 14 s. Photographed; the board's pips show 3 filled and 1 dashed (day 6, 4 left, 3 usable).
- 12:40 the skeleton: package.json scripts game, game:soak, game:frames, gfx, gfx:input, full, each `node loops/<file>.ts`;
  loops/game.ts, soak.ts, frames.ts, gfx.ts, gfx-input.ts print what they will do and exit 1 (checked: each exits 1);
  loops/full.ts runs `pnpm client:e2e` unchanged, its arguments and environment passed through (not run: it is
  `full`); loops/tsconfig.json and `tsc -p loops` in typecheck (0); loops/README.md (the loops, the contract with the
  frame line and the tag vocabulary, the ownership table); a pointer in yard/README.md's Commands.
- 12:45 the browser specs (not run: they belong to `full`) scanned for numbers the retuning moved: acceptance.spec's S1
  pinned the Ragpicker at 14/14 with a Hook 5 and the heart tag at −5, and S22 the same; they now read his plate, his
  Hook and the heart tag from the observation (typechecked, not run). No spec read the plan's tell.

## Left, and why
- The aim tag's tooltip (the client's preview, core clearedBy from a play's events) says who a cleared room brings but
  not the car barn's Rewrite with the motorman's friend; the observation's ifCleared and the tell say it, and the
  band's tile shows it. clearedBy has no case to read a wave's onIn from; a `rewritten` event could carry it.
- Rows of 8 and 9 (rule 185, day 9 on, rats swarming): plates take their slots (about 71 px at 1440, 48 at 1024 for
  nine) and the chips' stretches narrow under 60 px; drawn and unit-tested apart, never looked at in a browser. A
  two-rank row or a wider row is the graphics loop's design call.
- The browser suite was not run (it is `full`). Specs that replay a seed's run (act1.spec's won and death runs, the
  words and run-words specs) may meet other hands under the retuning and need finding again when `full` runs.
- The run policy table, the newcomer's calibration and lint 25's list stand as yard-core2 left them (its tune-attrition
  refit was stopped in its second round): the expert plays the committed content by a table fitted before it.
- The art tool's own tests (`vitest --root tools/art`) are outside `pnpm test`, as before; not run here.
