# T5 r9 p0: looker-screen

Stage T5 (probes) of `delve`, round 9, a look-fix round after round 8's fixes (LN109's plain starter, Light the Room
beside the course, F3 to F8's words). My lens is the screen at every size of the size grid, with every control and
every state. I changed no code.

- **Lane:** gameplay (`yard-trunk-lanes/gameplay`) at `c50265e35` (the trunk merged over the round 8 checkpoint
  `bc04ff655`). Its tree was clean from start to end.
- **Build:** I copied the lane to my scratch folder (`yard-trunk-lanes/delve/scratch/T5/r9/p0/looker-screen/`, called
  `scratch/` below) and built the client there. The gameplay lane holds no art, so the copy takes
  `art-runs/yard-delve/final` from the graphics lane. A second copy, `scratch/lane-pre/`, holds the same tree with the
  mechanics and content of `6b5a9ac8d`, the lane before round 8. It shows what round 8 changed.
- **Tools** are in `scratch/lane/yard/zz-look/`:
  - `shoot.ts` loads each frame on a fresh page at all five sizes. It photographs each one and reads the page's own
    errors, the frames pass's missing-control test and the facts walker's problems.
  - `probe.ts` and `refuse.ts` read boxes and press a block.
  - `scratch/lane/yard/games/delve/client/test/zz-states.test.tsx` writes my own states (`scratch/states.jsonl`).

## What the screen is now

Since round 4, delve has a drawn client (`games/delve/client`, named in `game.json`), so the size grid can be walked:
1024x768, 1280x720, 1440x900, 1920x1080 and 2560x1440. I read:

- **Every scripted frame**, 37 of them, on a fresh page at all five sizes: 185 photographs (`scratch/shots-frames/`).
- **21 states of my own** at all five sizes (`scratch/shots-states/`, `scratch/shots-states2/`). No frame holds them on
  this starter:
  - the plain starter's first fight, turn by turn, then its reward and its run page;
  - Light the Room laid, then beside the course;
  - Light the Room, Temper and the Lampstone beside the course together;
  - Struck Lode before and after its Work;
  - Raise the Fold in hand and laid;
  - Temper in hand, and Temper beside the course with three bluesilver edges laid;
  - Drive Home in hand;
  - the Hard opening hands of dev seeds 1000843 and 1000955;
  - a Mattock and a Pick aimed at a block where a wall stands, with free blocks left (F7's refusal), pressed at 1024.
- **The client's own suite**, on this tree and on the pre-round-8 copy.
- **The text game**, Hard dev seed 1000843, for round 8's new lines only (`scratch/ts1/`).

## The gate, part by part

The gate is `bold.far-stronger` (band). Round 8's gate passed it, `examined 22`, at this head
(`run/verdicts/T5.json`). My lens moves no part of it.

## Findings

Each finding says where it shows, how to see it again, and its cause. V1 to V8 are new. The defects round 8 caused
are V1 and V3. V2, V5 and V6 are harness gaps that let them through.

**V1 (worst 3). LN109's starter broke the client's scripted frames and 39 of its tests. No frame of the reward page or
the run page is left.**
- **Shows.**
  - `script()` in `games/delve/client/facts.tsx` now misses three moments: "the opening: no Mattock in the hand", "the
    full row: no Cairn in the hand" and "the worked example: no Cairn in the hand".
  - It drops 15 of its 52 frames: `fight-aim`, `fight-deck`, `fight-draw`, `fell-row`, `fell-told`, `fell-discard`,
    `fell-lit`, `fell-broken`, `reward`, `reward-raised`, `run`, `example-1`, `example-2-start`, `example-2` and
    `example-reward`.
  - What is left holds only the fight, ending, title and new-run pages. So the screen checks that read frames
    (`screen.text-size`, `screen.hand-veiled`, `screen.truth`, the resize sweep's first frame of each page kind) no
    longer read the reward page, the forge's raise, the run page or the pile drawers.
  - The composed screen `compose:fell` is gone too.
- **The suite.** It reads 67 failed of 268 (`scratch/client-tests.log`). On the pre-round-8 copy it reads 44
  (`scratch/client-tests-pre.log`), which is LN107's count. Round 8 adds 39 failures and clears 16: Drive Home has left
  the opening hand. The new ones are in `facts.test.tsx` (12), `beats.test.tsx` (6), `fight.test.tsx` (9) and
  `rendered.test.tsx` (12).
- **Again.** In the lane's `yard/`: `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts`.
- **Cause.** The client pins T5 r2's starter:
  - `facts.tsx` names the first hand of `EXAMPLE_SEED` 1000290 as "the Drystone Wall, the Cairn, Drive Home, two Picks
    and the Mattock". Its moments lay the Cairn, Drive Home and Swing Through by name.
  - `beats.test.tsx` `firstWork` and the rendered tests do the same.
- **Not wrong on screen.** The plain starter's own pages draw well. My `plain-row`, `plain-turn2`, `plain-reward` and
  `plain-run` read no error, no missing control and no facts problem at all five sizes.
- **Whose.** The frames and tests are the graphics lane's paths. Wanted, by an ask to graphics: the frame script and
  the tests are rewritten to LN109's starter, or they lay the cards they need through a deck of their own, as the
  `tor` and `spikes` moments do.

**V2 (worst 3). The gameplay loop never compiles or tests the game's own client, so a gameplay change breaks it
unseen.**
- **Shows.**
  - `loops/game.ts` typechecks `packages/client` (the first game's, "the contract"), `packages/shell` and
    `harness/scaffold/client`. It does not typecheck `games/<id>/client`, and it runs no client test.
  - The T5 stage end runs only `pnpm game` (`harness/run/lanes.ts` `defaultLoop`).
- **What got through.** Round 8's fixer reported the delve suite green and the stage end can merge, while:
  - V1's 39 new failures stand;
  - `tsc -p games/delve/client` fails with 6 errors at this head. They have stood since T4 round 3 renamed the ops: no
    `hitStanding` case, `op.per` on `foldMend`, and `op.at` on `edgeTier`.
- **Again.** `node_modules/.bin/tsc -p games/delve/client` in the lane.
- **Cost.** The client suite runs in 9 to 17 s.
- **Whose.** Wanted, by an ask to the harness: `pnpm game --game <id>` typechecks `games/<id>/client` and its tests for
  a game the shell draws, and runs its unit tests.

**V3 (worst 2). Two of this lane's open asks to graphics say opposite things about Light the Room, and one asks for a
Guard the card does not give.**
- **Shows.**
  - `T4-lr-keeps` (open) says "Light the Room keeps its block for the fight again (LN99) ... only the Lampstone and
    Temper move beside the course".
  - `T5-lightroom-leaves` (open) says it leaves its block after its Work. It also says it "gives Wren Guard 6 each time
    it fires, from beside the course too" and asks the page "to show the Guard it adds at each Work".
  - `kinds.ts` `lightroom` has no guard op. Round 8's fixer tried Guard 6 and Guard 3 and took neither, because both
    fail `bold.far-stronger` (results/T5/r8/p1/fixer.md, "Tried and not taken"). `cardText` says no Guard either.
- **Cause.** Round 8 filed the new ask from a draft of the fix, and did not withdraw the old one.
- **Wanted.** Withdraw `T4-lr-keeps`. Correct `T5-lightroom-leaves` to the card as built: light, and hit every foe for
  5 more each Work, from beside the course.

**V4 (worst 2). Things beside the course fire under one mark that stands off the window and says they are one card
firing three times. The beside place draws every one of them as a lamp.**
- **Shows.** State `three-beside`: Light the Room, Temper and the Lampstone stand beside the course.
  - The fire mark reads "1 » ×3", with the aria and tooltip "Fires at tier 1. This Work fires it 3 times, each at tier
    1". The three are three things, each firing once.
  - At 1024x768 its box starts at x -15, and at 1440x900 at x -24. Its block glyph and its "1" are cut off by the
    window's left edge.
  - At 1280, 1920 and 2560 it stands at x 25, 67 and 89, left of the course's region, which starts at x 40, 96 and
    128. At 2560 that is the stage's dark margin (`three-beside@2560x1440.png`).
  - Beside it, the beside place draws one lamp. Its tooltip, titled "Light the Room, Temper, Lampstone", says "It
    stands beside the course and still lights every foe." Temper lights nothing.
  - Neither the mark nor the place shows Light the Room's growing number or Temper's tiers.
- **Again.** `scratch/shots-states/shots/three-beside@{1024x768,1440x900}.png`. Run `node zz-look/probe.ts
  ../../states.jsonl three-beside 1440x900 "sel:[data-fire-mark]"` in the copy.
- **Cause.**
  - `client/table.tsx` `fireMarks` keys fires by `f.at`, and a thing beside the course fires at `at` -1. The row then
    places a mark for "block -1" left of block 1.
  - `client/course.tsx` `Beside` draws `look.built("lamp")` and one fixed line for every item.
- **Why it matters now.** Round 8 moved Light the Room beside the course. A deck holding a Lampstone, Temper and Light
  the Room now has three things there.
- **Whose.** Graphics. Ask `T4-beside` already asks for "what stands beside the course with its number" and "its fire
  at the Work's start". It should name these three faults: the merged mark, the place off the window, and the lamp for
  Temper.

**V5 (worst 1). The frames pass blames 25 good frames for one crash.**
- **Shows.** `node packages/shell/gfx/run.ts --game delve --workers 1` reads "37 frames, 45 pictures, 26 failing".
  `tor-flat` throws (V9's blank page). Every frame drawn after it on the same page fails with "control: ... is not on
  the fight page".
- **On fresh pages** (`shoot.ts`), only `tor-flat`, `hall-8` and `hall-8-row` fail, at all five sizes. The other 34
  read no error, no missing control and no facts problem at every size.
- **Cause.** `packages/shell/gfx/run.ts` reuses a worker's page after an uncaught error.
- **Whose.** The harness, by ask: reload the page after a frame whose page threw.

**V6 (worst 1). The off-window check reads only buttons and links.**
- **Shows.** V4's fire mark sits at x -24 at 1440 and has a tooltip, yet `offScreenProblems`
  (`packages/shell/gfx/facts.ts`) passes it.
- **Cause.** The check walks only controls (`button`, `[control]` and `a[href]`).
- **Whose.** The harness, by ask: a mark that has a tooltip is checked for standing inside the window.

**V7 (worst 1). Round 8's refusal (F7) is one sentence with three clauses on the fight page.**
- **Shows.** State `f7-aim-mattock` at 1024: a wall stands on block 1, and a Mattock is aimed and pressed there. The
  page's bubble reads "Mattock is 2 blocks wide, and Drystone Wall stands on block 1, and a card is laid over a thing
  that stands only when no block is free (blocks 2, 3 and 4 are free)". That is four lines over block 1 and the beside
  place. The text game says the same.
- **Cause.** `mechanics/course/data.ts` `rowWords` `holds`, joined after the width clause.
- **Words a person would use.** "Drystone Wall is on block 1. Lay the Mattock on free blocks." It fits and does not
  overflow at 1024 (WORDS.md rules 1 and 4).

**V8 (worst 1). Round 8's new event `loosed` has no moment on the screen, and no ask for one was filed.**
- **Shows.** State `lode-after`: the run bar's ore turns "0 [+1]" after Struck Lode's Work. Nothing on the course says
  that Struck Lode shook it loose. The text game says "Struck Lode on block 1 shakes 1 ore loose."
- **Cause.** `client/beats.tsx` `mechBeats` returns no beat for an event it does not name. Round 8 added `loosed`
  (`types.ts` `COURSE_EVENTS`) and filed no ask to graphics.
- **Wanted.** An ask to graphics.

## Still present, and another lane's

Each of these is already routed. I list it with what this round saw.

- **V9. A hand that holds Drive Home is drawn as a blank page** (LN107, asks `T4-drive-op` and `T4-road-ops`; T7).
  - `tor-flat`, `hall-8`, `hall-8-row` and my `drive-hand` are blank at all five sizes, with "Uncaught TypeError:
    Cannot read properties of undefined (reading 'replaceAll')". `opLine` has no `hitStanding` case.
  - Since LN109, Drive Home is the cairn road's first-morning card and a reward. So the page blanks in the first fight
    after a player takes it, not in every run.
  - `hall-8` and `hall-8-row` are the frames of the most the fight page holds (the course's cap and the hand's cap), and
    `compose:hall-8` is one of them. So `screen.hand-veiled` and `art.screens` read a blank page there.
- **V10. Raise the Fold's face reads "+undefined×"**, at all five sizes (`fold-hand`, `fold-laid`). `opLine`'s
  `foldMend` reads `op.per`, which the op no longer has (ask `T4-road-ops`). Temper's face reads `op.at`, which it has
  no longer either; it falls back to "→→" and still reads.
- **V11. The client's drawing of things beside the course** (asks `T3-lamp-beside`, `T4-beside`,
  `T5-lightroom-leaves`; LN106 and LN108 for the face and the lamp glyph). Light the Room and Temper move beside the
  course with no motion. Temper is drawn as a lamp.
- **The text game's chassis lines** (ask `T5-chassis-text`): "Exhausted: 2" counts a wall and a light, and "Clear the
  room and the fight is won." stands beside "The last of them are in: beat the 3 standing to win the fight."

## What holds

- On this starter, the fight, the reward and the run page draw at all five sizes with no page error, no missing control
  and no facts problem.
  - The first hand is the Drystone Wall, the Lampstone, two Braces and two Picks.
  - The Braces wear the guard glyph as their stand-in picture.
- Hard's Rubble shows "[cannot play]" and its face is bare.
- Temper beside the course with three bluesilver edges reads at every size. The Chisel's fire mark says "14", its face
  says "124 far", and its tooltip says "tier 14 (roots-metal +10)".
- The text game's forecast now gives the module's reason for a refused row (round 4's S24). Rubble is refused as "never
  laid" (S25). Both are fixed.

## Done, and open

Done:
- 185 photographs of the scripted frames and 105 of my own states, each on a fresh page at the five sizes of the grid.
- F7's refusal pressed on the page at 1024.
- The client's suite on this tree and on the pre-round-8 copy, and its typecheck.
- The text game's new lines, on one Hard seed.

Open, worst first. Each is for this round's fixer:
- V1, V2
- V3, V4
- V5, V6, V7, V8

V1, V2, V5 and V6 need an ask filed. V3 and V7 are this lane's own paths. V4 is an amendment to ask `T4-beside`. V8
needs a new ask to graphics.

Not looked at:
- the resize sweep and `pnpm gfx:input` (a played run by mouse);
- the art check's band on the composed screens.

Both belong to the graphics lane's next T7 round. Both read the frames V1 lost.
