# T7 r1 p0: architect

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lane: graphics (branch `yard/last-train/T7`), on
`e063f71d3`. My changes are uncommitted. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`), or
from the run folder (`run/...`).

**In one line.** The slice is the early slice, taken whole into the lane from `last-train-early-slice` at `8134389e3`
(LN387). Its contract (`yard/games/last-train/client/shape.tsx`) stands. On the trunk's pack the drawing loop draws
every frame, and the client fails 9 of its 189 tests. All 9 come from rules the trunk does not hold yet. The gate
fails on two gates (figure size, clipping), on the sweep that has not run yet, and on one band. Five units with
disjoint paths take what is left.

## What is in the lane now

- **The early slice's graphics files, taken from `8134389e3`** (`git archive`, so the index is untouched): 116 files
  added, 2 changed, none deleted.
  - Added: `yard/games/last-train/client/**`, `yard/games/last-train/art/{faces,screens,sizes}.ts`, and the composed
    screens and scenes in `art-runs/yard-last-train/final/night-line/{screens,scenes}/`.
  - Changed: `docs/yard/last-train/style/packet-night-line.md` and `yard/games/last-train/game.json`. The game's title
    is now "Last Train", and the manifest names the client.
  - Since the branch point the trunk has not changed either file, and every final of Codex's two passes is the
    same in both trees.
- **One stand-in, so the client builds on the trunk.** `client/table.tsx` imported `carWords` from the train module.
  That function is part of the early slice's own module change, which this lane may not write. A local `carWords` now
  gives a marked card's car words as its Coupled face, and its comment names ask `T7-car-words`. When that ask lands,
  only the import changes.
- **The manifest** (`yard/games/last-train/game.json`), parsed clean by core's `parseManifest`:
  - `lanes.graphics` gains `yard/games/last-train/bible/story.ts` and `yard/games/last-train/test/story.test.ts`, for
    LN275 and LN276 (decision 2).
  - `art.screens` names `yard/games/last-train/art/screens.ts`, so a gate makes the screens again from the build it
    gates (decision 3).
- **`shape.tsx` header** names this report as the contract's page. The early slice's `contract.md` never reached the
  repository. The header also states the two rules below ("The shape").
- **The art handoff, first of the run:** `run/art-handoff.md` and `run/art-handoff.json`, from the trunk's content.
  - 156 keys, 138 with a final, 18 with nothing: the 14 fights' places (`bg.case.*`) and the four bosses' contact
    poses.
  - 51 finals no key names: Codex's car pieces and the three logos. The look unit names them (LN375).
- **The stage sample** (LN342) is `run/results/T7/r1/p0/stage-sample.json`. It gives both layouts and a whole turn.
  The tool tries only the first fight, so it finds no multi-target or multi-hit action (ask `T7-sample-reach`). The
  early slice's own sample has both, a fight with a foe in each of the three places, and a turn of lays. It is kept
  beside the new one as `run/results/T7/r1/p0/stage-sample-early-slice.json`.

## What the loops said on this build

- **`pnpm gfx --game last-train`: every part green except the client's tests.**
  - The typechecks, the build and the shell's tests pass.
  - 93 frames and 109 pictures, none failing.
  - Facts: all 93 frames at the five sizes, and 26 of 26 plants shown.
- **The client's tests: 180 pass, 9 fail.** Two causes:
  - Four tests wait on the early slice's own module change, which the trunk does not hold: the Ear Tag's words, two
    tests, and Coupling Rod's words where it stands, two tests (asks `T7-ear-tag-words`, `T7-car-words`).
  - Five tests read rules that T5's round 1 made in the gameplay lane (checkpoint `720ca058f`, not yet on the
    trunk): the act seams of `content/seams.ts` (three tests), a foe laying its Drag in its act (one test), and the
    tuned card words the face table was measured on (one test).
  - The early slice was built on T5's lane, so its client fits T5's rules. The trunk still holds T4's.
- **`pnpm yard check --stage T7 --game last-train`.** The verdicts went to the game's scratch, not the lane.
  - `screen.clipping` (gate), 13 faults:
    - Ash Hopper's words run past their box on the Cash Cow's crate at 1024 by 768 and 1280 by 720, and in the
      shed at 1024 by 768. The trunk's words for it are longer than T5's.
    - Cowcatcher's name is cut in the hand at 1024 by 768, in `rest-fight` and `fight-hook`.
  - `screen.figure-size` (gate), 35 faults. In the blow frames of `a1_gate`, `a1_inspector` and `a2_gang`, the tallest
    figure stands at 18.2% to 20.5% of the screen, under the line of 20.8%.
  - `screen.resize-sweep` (gate): blind, since `gfx:input` has not run yet.
  - `art.screens` (band), 33 faults:
    - The chart and the water tower's page (`home`) hold fewer hues than the anchor. The fights hold 3.2 to 3.6 hues,
      against the first game's carried anchor of 3.83.
    - Two fights at 1280 wide are busier than the anchor where the figures stand.
    - The intro's two scenes hold fewer hues than the style's own scenes.
  - `screen.scene-shown` examined 0, because the trunk's content has no act seams.
  - `words.cold-read-list` (advisory) waits for the cold read.
  - Every other check passes: `page.credits-shown`, `page.every-card-renders`, `page.says-true`, `screen.dress`,
    `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.installed-card-seen`,
    `screen.intro-pictured`, `screen.map-shows-ahead`, `screen.money-always-shown`, `screen.pending-choice`,
    `screen.text-contrast`, `screen.text-size`, `screen.tip-every-control`, `screen.truth`,
    `screen.words-at-rest-fight`, and the advisories.

## The playable build (LN386)

The early slice's build, from commit `40da638f`, was played through Act 1. The play server serves it now, from the
repository's shared git folder (`yard/play/last-train/build/`). It stays the way to play the game until this stage's
end leaves its stop copy. To serve it again, run `pnpm yard play --game last-train --build --port 0` from the early
slice's checkout's `yard/`. Nothing in this stage stops that server. `run/STATUS.md` still names only the text game.
How the runner names the build is harness unit IA's (BRIEF 5.47).

## The shape

The contract is `shape.tsx` as the early slice wrote it: `LtState` (the pack's state, the marked lays, the act seam),
`LtAction` (the pack's, `lay`, `lift`), `LtObs` with `FightObs`, `LtView`, `Local` and `Msg`, the figure ids
(`engine`, `car:<n>`, `caboose`, `hero`, `e<uid>`; LN330), the zones, drops, controls, values and glyphs, and
`TrainLayoutFn`. No type changes this round. Two rules are added and stated in its header:

1. **A test reads what the content declares, never a fixed content.** The stage's end merges the trunk and runs the
   loop. If T5 has ended by then, its rules arrive, and its tuned cards keep arriving under LN381. So every test reads
   the pack it runs on:
   - each act seam the content declares has its frames;
   - a foe's Drag is read from its act's own events;
   - a face size holds every card's words, measured or estimated.
2. **A test that waits on another lane's change runs when the change is there, and names the ask.** The test checks
   what the module exports, for example `it.skipIf(!("carWords" in trainWords))("... (ask T7-car-words)")`. It is
   never deleted and never inverted.

## The units

No two units share a path. Each unit:

- reads `shape.tsx`, the recipe (`yard/notes/harness-X5.md`, "A game's T7") and the packet;
- typechecks only its own files: `node_modules/.bin/tsc -p games/last-train/client 2>&1 | grep '^games/last-train/client/<file>'`,
  and likewise for `-p games/last-train/client/test`;
- runs only its own tests: `node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/<file>`;
- never runs `pnpm gfx`, `pnpm gfx:input` or the gate, which are the integrator's;
- builds nothing the early slice built that works (LN387), and paints no picture (LN374): a missing picture is a
  stand-in in the packet's palette, or the act's plate;
- holds every string a player reads to `docs/yard/harness/WORDS.md`, LN211 (puns), B5.22 (the trade's talk) and the
  send-up lines (B5.26, LN304 to LN313);
- changes `shape.tsx` only by asking in its report;
- names each defect it mends with a regression test that fails without the fix.

`client/` below is `yard/games/last-train/client/`.

| Unit | Paths | Delivers |
|---|---|---|
| story | `yard/games/last-train/bible/story.ts`, `yard/games/last-train/test/story.test.ts`, `docs/yard/last-train/story/synthesis.md` | LN275, LN276 |
| look | `docs/yard/last-train/style/packet-night-line.md`, `yard/games/last-train/style/**`, `yard/games/last-train/art/tables.ts`, `docs/yard/last-train/research/references/**` | LN279's packet words, LN357, LN375 |
| fight | `client/layout.tsx`, `client/table.tsx`, `client/fight.tsx`, `client/scene.tsx`, `client/gestures.tsx`, `client/art.tsx`, `client/sizes.tsx`, `yard/games/last-train/art/sizes.ts`, `client/test/{layout,fight,hand,car-lost,lay-taught,art}.test.tsx` | `screen.figure-size`; the hand's half of `screen.clipping`; the fight's overprints |
| pages | `client/chart.tsx`, `client/pages.tsx`, `client/title.tsx`, `client/faces.ts`, `client/words.tsx`, `client/intro.ts`, `client/hard.ts`, `client/credits.ts`, `client/skin.tsx`, `client/glyphs.tsx`, `yard/games/last-train/art/faces.ts`, `client/test/faces.json`, `client/test/{chart,ahead,pages,pages-r1,pages-run,faces,tips}.test.tsx` | the pages' half of `screen.clipping`; a face table that survives tuning; the chart's overprints; `art.screens` on the chart and the water tower |
| frames | `client/beats.tsx`, `client/facts.tsx`, `client/test/{beats,facts,frames,frame-claims,unclaimed,sweep-sample}.test.tsx` | the seam frames and the Drag beat read from the content |

The integrator owns what is left:

- `yard/games/last-train/game.json` and `client/{shape,index,views,engine,slice,dress}.tsx`;
- `client/audio.ts`, `client/tsconfig.json`, `client/test/tsconfig.json`, `client/vitest.config.ts` and
  `client/test/{engine,slice}.test.tsx`;
- `yard/games/last-train/art/{screens.ts,tsconfig.json}`;
- `art-runs/yard-last-train/final/night-line/{screens,scenes}/**` and `docs/yard/last-train/style/references.json`;
- `run/art-handoff.*` and `run/results/T7/r1/p0/stage-sample.json`.

No unit writes `yard/games/last-train/art/marks/**` or any other final: they are Codex's.

### story (LN275, LN276)

The T2 referee's findings 1, 2 and 4 to 7 (`run/results/T2/r1/p0/referee.md`), still true on the trunk.

- **Buck after he is taken.** *The Back Car* (`a1-late`) plays on row 10, before that row's stop. Five pool pieces
  then speak in Buck's voice or name the back car. Mend it at its cause, by one of the referee's three ways.
- **The Devil before he rides up.** *Cow Tippers* (row 2) and *Rodeo Clowns* (row 4) open in the Devil's mouth before
  *The Devil Rides Up* (row 6). Mend it the same way.
- **The tests.** `test/story.test.ts` reads the rows a piece can really be dealt, as core deals them, and not a
  piece's lowest row. Each test fails on the trunk's `story.ts`.
- **LN276's words:**
  - "Boss" names both the Devil and the chart's last stop. Keep his hands' name for him, or change it, and say why.
    The pages unit checks that no page says Boss for a stop that is not him.
  - Say again the seven lines the referee lists.
  - Make the document's four untrue statements true: `docs/yard/last-train/story/synthesis.md`, each sentence named
    in the checkpoint (`--amends`).
  - Rename *Bob Wire* with a pun of the trade, or keep it and write down why. The key `a2-wire` stays, and no
    identifier changes.
- **What the client shows.** The client reads `story.ts` in `client/intro.ts`, `chart.tsx`, `pages.tsx` and
  `title.tsx`. Change no line the intro shows unless a finding asks for it. List in the report every line you changed
  that a page shows, so the integrator can check the client's tests.

### look (LN279, LN357, LN375)

- **LN279, in the packet's words.** Findings 1, 5 and 7 are already mended there, and its LN290 lines stand. Add:
  - finding 2: the Devil wears his new black coat from Act 2's close, as story 8.3 has it;
  - finding 3: one height for every foe, and the Devil riding in Act 3 breaks it, read at a glance (the fight unit
    builds it);
  - finding 4: Act 1's sky and the home's cab carry no rose band, so raspberry stays his alone (L58);
  - finding 8: the four card pictures show their cars.
  - Each picture these change is Codex's to paint. Say so in the art tables' words for that key, so that
    `pnpm art:handoff` hands it on.
- **LN357, the pose plan:** `style/poses.json` gains `pieces` for each card's car (`char.car_{id}.idle`, and
  `.attack` for a car that fires).
- **LN357, the research:** `docs/yard/last-train/research/references/measure_refs.py` and its test retire in favour of
  `yard/tools/research/refs.py`, and `sources.json` gains its `families` list.
  - `python3 yard/tools/research/refs.py verify --dir docs/yard/last-train/research` must pass after the change.
  - Report the deleted files in the result's `shrinks`.
- **LN375:** the art tables name every final of Codex's that the game draws: each card's car at rest and at work, and
  `logo.last_train`, `logo.cowtrain`, `logo.cowtrans`. The art checks then read them, and "finals no key names"
  lists none the game draws.
- **Words for what still has no picture,** so the handoff tells Codex what to paint (LN371, LN374): each fight's place
  (`bg.case.*`, 14), the four bosses' contact poses, the act seams' panels (`a1_close`, `a2_close`), and the two junk
  cards' cars (`car_cinder`, `car_ear_tag`).
- **Its check.** Run `pnpm art:handoff --game last-train --out <its scratch>` and `tsc -p games/last-train/art`. Run
  the style's own test if the tables have one.

### fight

- **`screen.figure-size` (gate), for any content.** Every case of the pack, every pose, every place a foe stands in
  (ahead, alongside, aboard), and the blow frames at each motion level must keep the tallest figure at or over the
  line. The line is read from the check (`FIGURE_LEAST`), never written into code.
  - Find the cause first: a pose whose picture is shorter than its idle, an aboard or ahead foe drawn smaller, or the
    engine standing tallest.
  - Add a layout test that walks every case.
- **The Devil's size in Act 3** (T6 finding 3), by the look unit's rule. Every other foe keeps the one height, and no
  foe shrinks with the train.
- **`screen.clipping` in the hand:** Cowcatcher's name is cut at 1024 by 768. First check whether this is the shell's
  Card and the walker disagreeing by a pixel's slack. Beast has an open ask for that, `T7-name-slack`. If it is, say so
  and do not paper over it.
- **Overprints:**
  - A boss's intent chips stand clear of the flatcars' wheels.
  - Two foes alongside stand apart at 1024 by 768 (two Heelers).
  - A foe's intent stands clear of car numbers (T6 finding 6).
- **Waiting tests:** the two "a car's words where it stands" tests and "Hard's Ear Tag" in `test/fight.test.tsx`
  wait on asks `T7-car-words` and `T7-ear-tag-words` (shape rule 2). Once `carWords` lands, the stand-in in
  `table.tsx` swaps to the module's.
- **The 3D stage:** keep the stage table's `renderer` slot open in `art.tsx` (LN342, LN368). No Theatre commit is
  named yet.

### pages

- **`screen.clipping` on the pages:** Ash Hopper's words run past their box on the Cash Cow's crate (`SHOP_CARD`) at
  1024 by 768 and 1280 by 720, and in the shed at 1024 by 768.
- **The face table survives tuning.** `test/faces.test.tsx` must not fail a tuned card for having no measure. It
  fails a card only when its words do not fit, by the measure or by a conservative estimate from the measured fonts.
  Regenerate `test/faces.json` from the trunk's words with `art/faces.ts` on a served build: `pnpm yard play --game
  last-train --build --port 0` from the lane, under the browser slot. Then stop that server.
- **The chart** (T6 finding 6): station labels stand clear of the stops, a shut way's disc and the engine's own
  stop's trouble mark. Check it on the client's chart frames at every size, 1024 wide included.
- **LN276, the client's side:** no page says "Boss" for a stop that is not the Devil.
- **The seam test** in `test/pages-run.test.tsx` reads the seams the content declares (shape rule 1). The Ear Tag
  test in `test/pages-r1.test.tsx` waits on `T7-ear-tag-words` (shape rule 2).
- **`art.screens` on the chart and the water tower's page** (band, one round): bring them up to the kept style's own
  screens of that page in the packet's colours.
  - If the kept style's own chart fails the same anchor, the reading is the harness's. File an ask naming the fault
    codes, and do not chase the number.

### frames

- **The seam frames** (`frames.test.tsx` "crosses the seam after Act 1's boss", `facts.test.tsx` "state the act seam
  the step played") are scripted wherever the content declares a seam. `screen.scene-shown` then reads them once T5's
  seams land.
- **The beats test** reads a foe's Drag from its act's own events. LN330's pose beat before each car's attack stays.
- **A fight frame at rest with a choice from the hand:** if the pack deals a card that asks one, script that frame.
  Today the hand-veil plants are carried by the fixture alone: "no frame of last-train is a fight at rest with a
  pending choice and cards in reach".

## The order

1. **All five units at once.** No unit waits on another's code. Story and look touch no client file.
2. **The integrator**, from `yard/`:
   1. Gets `tsc` clean on the client, its tests and `art`, and gets the client's tests and `test/story.test.ts` green.
   2. Re-runs `node games/last-train/art/sizes.ts --check` if a pose was added.
   3. Runs `pnpm gfx --game last-train`, then `pnpm gfx:input --game last-train`, on one build.
      - The input loop meets two faults of the harness's own specs: `start.spec` expects the hero to walk in from the
        left, and `wide-card.spec` throws on a car's chip (asks `T7-early-hero-entry`, `T7-early-chip-text`).
   4. Runs `node games/last-train/art/screens.ts` on that build.
   5. Runs `pnpm yard check --stage T7 --game last-train`.
   6. Runs the cold read last: `node harness/readers/stage.ts --game last-train --question words`.
   7. Writes the handoff again, `pnpm art:handoff --game last-train --out <the run folder>`, and names its changes.
   8. Writes the stage sample again into this folder.
   9. Does not merge the trunk by hand. The stage's end does it.
3. **The build to play** is `pnpm yard play --game last-train --build`. The lookers play it by mouse at 1440 by 900
   and 1024 by 768.

## Asks filed (run/asks.jsonl)

- **The early slice's eleven, each naming commit `8134389e3`:**
  - to gameplay: `T7-early-firing`, `T7-early-named`, `T7-early-highball-words`, `T7-early-rod-ends`;
  - to harness: `T7-early-shut-words`, `T7-early-hero-entry`, `T7-early-chip-text`, `T7-early-ahead-days`,
    `T7-early-intro-money`, `T7-early-lead-name`, `T7-early-seam-key`.
- **The early slice's own module change**, which this lane may not write, as two asks to gameplay:
  - `T7-car-words`: `carNamed`, `carAt`, a car's words at its place (`git diff 720ca058f 8134389e3 --
    yard/games/last-train/mechanics`);
  - `T7-ear-tag-words`: the Ear Tag's `says`, `words.hardJunk`, `hardJunkWords`.
- **`T7-sample-reach`** (harness): the stage sample tries only the first fight.
- **No ask for the rest of the branch's non-graphics diff.** It is the gameplay lane's own checkpoint `720ca058f`
  (T5 round 1), merged into the branch, and it reaches the trunk at T5's end.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Take the early slice whole, with a stand-in for `carWords` that reads a car's face words. The words a car says where it stands wait on `T7-car-words` | Hold the client until the gameplay lane takes the module change | LN387; LN382 (playable first); the stand-in costs only Coupling Rod's words at the ends of the train | Delete the stand-in and the import fails until the ask lands |
| 2 | LN275 and LN276 are mended here, by widening the manifest's graphics lane to `bible/story.ts` and `test/story.test.ts` | Ask gameplay, for A1 | The late notes are placed at T7 and outrank the brief's paths; the guard reads lane paths from the manifest at the end, inside the game's folder (`guard.ts` `lanesAtEnd`); T5's lane has not touched `story.ts`; beast's T7 did the same (its decision 2) | Remove the two paths from `lanes.graphics` and file the findings as asks |
| 3 | The manifest names `art/screens.ts`, so a gate remakes the screens of its build | The integrator runs the tool by hand | `harness/run/records.ts`; the screens in the lane are the early slice's build's; delve names its tool | Drop `art.screens` from `game.json` |
| 4 | The client holds on the trunk's pack and on T5's: its tests read the content | Hold the slice for T5's end, or build it on T5's lane | Five of the nine failures are T5's rules; the stage end merges the trunk and runs the loop; LN381 | Pin the tests to one content |
| 5 | No picture is made: every missing picture goes to Codex through the art tables' words and the handoff, and the slice draws the act's plate or a stand-in | One small batch | LN374, LN375 | Name a batch in the look unit |
| 6 | The renderer slot stays open on the 2D stage | Wait for the Theatre | No commit is named in the stage note (LN342, LN368); "never wait" | A late note naming the commit |
| 7 | The bare lower half of the fight (T6 referee reading 3, Codex's note 2) goes to the owner's stop as a look question | Raise the rail now | The referee found it defensible; the packet's depth puts the foes in front; moving it changes every composed screen | Ask the fight unit to move the rail |
| 8 | The early slice's stage sample is kept as it was made; the missing parts are asked of the tool | Make them again by hand | B5.18-harness-gap; LN384 (a build's result is kept) | Make them by hand |

## Late notes

Read at the start, at each append to my notes and before finishing: 56 rows, LN209 to LN387, unchanged. Taken here
or by a unit:

- LN387: the import, and the asks filed.
- LN275, LN276: story; the "Boss" check is pages'.
- LN279: look writes the packet, fight and pages mend the overprints, and Codex gets the pictures.
- LN290: the early slice did it (the packet's ten flatcars and ash); fight keeps it.
- LN305, LN307, LN310, LN311, LN312, LN313: done by the early slice. The title is Last Train, and the three marks are
  wired by key. Whether the wordmark reads as a transit agency's is Codex's to judge, and the owner's.
- LN328, LN330, LN342, LN368: the slot stays open; the beats and figures hold LN330; the samples are written.
- LN357: look. LN371, LN374, LN375: look and the handoff; no picture is painted.
- LN381: by design; the screen does not wait on tuning.
- LN222, LN210, LN211, LN221, LN304, LN308: every unit's strings and pictures.

The rest belong to other stages, and the result says why for each.

## Open

- The input loop's two spec faults wait on the harness (`T7-early-hero-entry`, `T7-early-chip-text`).
- The words a car says where it stands, and the Ear Tag's words, wait on gameplay (`T7-car-words`,
  `T7-ear-tag-words`).
- LN342's multi-target and multi-hit beats from the tool wait on `T7-sample-reach`.
- The eleven early asks.

## Left

- Every unit's work.
- Recipe steps 5 to 9 on one build, the screens, the gate, the cold read, and the handoff and stage sample made
  again. These are the integrator's.
- The lookers' play by mouse at two sizes.
