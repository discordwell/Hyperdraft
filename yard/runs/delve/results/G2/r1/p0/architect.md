# G2 r1 p0, the architect: the screen list on fixtures, split into six units

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`, base `50f092f36`). Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p0/architect/`. Notes: `run/notes/G2-r1p0-architect.md`. Paths below are from the
lane's `yard/` unless they start with `run/`.

## Where the slice stands

The client after T7 and A1 r2 draws the fight, the run page with the act's map, the opening choice, the bench, the
trader, a rest, the reward with the forge, the act seams and row scenes, the ending pictures and three drawers. 78
frames.

Baseline, before any change (`pnpm gfx --game delve`, 149 s; log `gfx-baseline.log` in the scratch folder): the client's
suite passes. The frames fail on word budgets alone, 10 pages:

| Frame | Words at rest | Over |
|---|---|---|
| `run` (3 sizes), `run-elite` | 31 | run's budget. Map stop words, two "Harder" tags, the run line, the forge's card names. |
| `rest` (3 sizes) | 30 | rest's budget: the run page under it. |
| `intro-2`, `intro-3` | 33, 47 | the intro's lines and the opening reward under them. |
| `ending-panels` | 33 | the ending page's words under the scene panel. |

### The gate at the base

`pnpm yard check --stage G2 --game delve` took 16 min 49 s at a load of 55 to 168. Its log is `gate-baseline.log` and
its verdicts are `scratch/checks/delve/verdicts/G2.json`.

15 of 21 checks pass:

- `page.every-card-renders`, `page.says-true`, `parity.screen-list` (32 lines);
- `screen.covered`, `screen.figure-size`, `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`,
  `screen.one-tuning`, `screen.pending-choice`, `screen.text-size`, `screen.tip-every-control`, `screen.truth`;
- `screen.words-at-rest-fight`.

Six gates block. Each fault has a unit:

| Check | Fault | Unit |
|---|---|---|
| `screen.clipping` | `names-faces` with Names on: the words of Sledge and Raise the Fold stand 55 and 37 px past their box at 1024 and 1280. Drystone Wall, Burst the Vein and Read the Grain stand 1.33 px past at 2560. | `fight` (the faces' lines, `table.tsx`); a fault in the shell's fit is an ask to the harness |
| `screen.dress` | The King's opening line over the stage holds 14 words, over the caption's 12 (`encounter-delve_fight_20`, every size). | `fight` (how the opening is captioned); a line too long in itself is an ask to gameplay |
| `screen.map-shows-ahead` | The `rest` frame draws the map's 13 stops on a page that declares no map (the rest is drawn as the run page). | `pages` (the rest drawn as the house's bunk, `HOUSE_ART`) |
| `screen.resize-sweep` | Nothing examined: the record is of another build. | the integrator (`pnpm gfx:input`) |
| `screen.scene-shown` | The `seam` frame's panel draws none of its lines whole ("Far down the stair, something huge sets one stone on another."). | `pages` (`Played`, `sceneRect`); a fault in the shell's `ScenePanel` is an ask to the harness |
| `screen.text-contrast` | Map words on the run page stand at 1:1 to 2.27:1 against the section, under the floor of 2.5:1 ("Trader", "Wren", "Hard fight"). | `pages` |

The advisory `screen.words-at-rest` fails 30 pages: the same budgets as the frames above.

## The screen list against the build

The 28 lines marked `ours` or `changed` in `games/delve/bible/screens.json`. The frames that will open each are in
`client/parity.ts` (see "The contract").

- **Drawn now:** title, new run, the opening choice, the map, combat, card reward, combat rewards (ore), merchant and
  trading, the bench, the deck drawer in a fight, death, the won ending's pictures, the rest, the forge's raise.
- **Pieces missing that the client can build:**
  - The bar's gold, keepsakes, kit pieces, act and depth.
  - The statistics drawer.
  - A card's next tier on a peek (L118).
  - Every raise listed, with the short ones greyed.
  - The ladder's top step in Act 3.
  - The lost ending naming what took Wren and how deep she got.
  - The won ending's summary and credits.
  - The first-time hints.
  - A pool piece's opening line.
  - The rest drawn as the house's bunk.
  - The boss's keepsakes, a harder fight's keepsake, a cache.
- **Pieces the pack lacks:**
  - Keepsakes, bread, stone, lampstone.
  - The house's build.
  - Pool pieces' lines.
  - The fights won, in the observation.
  - Ore dug over the run.
  The screens of keepsakes and pool pieces are built on fixtures. The rest wait on asks.
- **Pieces the shell lacks:** the seed, run history, flags kept across runs on a device. Each is an ask.

## The contract (written in the lane; `tsc` clean on the client and its tests)

- **`client/shape.tsx`** (the contract; units ask to change it, never edit it):
  - `DelveState.fixture?: FixtureId` and `FIXTURE_IDS` (`keepsakes`, `piece`).
  - `Local` and `Model` gain `peek`, `hintsDone` and `credits`. The new fields are optional, so existing literals still
    typecheck.
  - `Msg` gains `peek` and `credits`. `HintId`, `HINT_IDS` and `Hint` are new.
  - `RunCounts` and `COUNTS`. `fights` and `harder` stay null until ask G2-run-counts is answered; `dug` until
    G2-dug-count.
  - `DRAWER`, which adds `stats`.
  - `CONTROL` gains `stats` and `credits`. `VALUE` gains `act`, `row` and `count(name)`.
  - Six glyph names: `depth`, `stats`, `hint`, `house`, `kit`, `peek`.
  - `HOUSE_ART` (`bg/house`) and `keepsakeArt`.
  - Twenty-one new `FRAME` ids, and `FrameId`.
- **`client/fixtures.ts`** (stub): `Fixture`, `FIXTURES`, `KEEPSAKES`, `PIECE`, `fixtureGame(id)`, `withFixture(s, id)`,
  `KeepsakeOffer`, `offerKeepsakes(s, offer, n)`, `holdKeepsakes(s, n)`.
- **`client/stats.tsx`** (stub): `runCounts(o): RunCounts`, `Stats: View`.
- **`client/peek.tsx`** (stub): `nextFace(c, uid, o): Faced | null`, `Peekable({card, uid, o, w, h, side?, children})`.
- **`client/hints.tsx`** (stub): `HINTS`, `hintNow(m)`, `hintsAfter(step, done)`, `HintMark({hint, at})`.
- **`client/parity.ts`** (whole): one entry per line of `screens.json`, with its table, its screen, the frames that open
  it, and what waits on which ask. Absent lines have no frames. The run-history line has none and waits on
  G2-run-history.
- **Wired now:**
  - `client/slice.tsx`: `peek`, `credits` and `hintsDone` in the model and the update. A step closes the peek and the
    credits. `hintsAfter` runs on every step. `kept` carries `hintsDone` over a reload. Escape closes a peek first.
  - `client/views.tsx`: `drawers.stats` is `Stats`.
  - `client/index.tsx`: the drawer's title, "This run".
  - `client/glyphs.tsx`: one placeholder block for each new glyph.
  - `games/delve/game.json`: the gameplay lane gives up `client/**`. The graphics lane gives up `mechanics/course/**`
    and `mechanics/types.ts`.
- **Suite after the contract:** 383 pass. One test is red by design: `test/facts.test.tsx` "make each frame the contract
  names once", until the `frames` unit makes the new frames.

## The units (no two share a path; all under `games/delve/`)

Every unit:

- Reads `run/late-notes.md` and its own notes.
- Keeps every control on its pages with a tooltip (B5.4, LN158), and the words at rest inside their budget. A unit cuts
  words; it never raises a budget. A correction about one screen is a rule for every screen.
- Wraps every card it draws in `Peekable`.
- Writes new tests in its own new test file. When its change breaks an assertion in a test file it does not own, it
  names that test in its report for the integrator.
- Runs `tsc` and its own tests: `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/<file>`.

### 1. `fixtures`

Paths: `client/engine.tsx`, `client/fixtures.ts`, `client/test/engine.test.tsx`, `client/test/fixtures.test.tsx`.

- **The keepsakes fixture.** Five keepsakes (mechanic synthesis 7.1's drafts: one for each road and two on the noise),
  named in this world's words (story section 12, VOICE.md). Each is a relic whose words are its `says`.
- **The piece fixture.** An Act 1 fight with no opening line gets one, in the story's voice (story section 7: "a line that
  says what you find").
- **`offerKeepsakes`, `holdKeepsakes`.** They build those pages from real states: a reward offering `eliteRelic` beside
  its card, `bossRelic` one of three, or a `prizeRelic` find. The take and the skip are legal.
- **`engine.tsx`.** Every observe, legal and step goes through `gameForRun(fixtureGame(s.fixture), s.inner.run)`.
  `packed` and `relaid` keep the fixture, and `newRun` never sets one.
- **Tests:**
  - A fixture state shows its keepsakes and takes one.
  - A step keeps the fixture.
  - No state from `newRun` or a played step names a fixture.
  - `fixtureGame(undefined)` is the pack.
  - A recorded run replays as before (LN25).

### 2. `fight`

Paths: `client/fight.tsx`, `client/table.tsx`, `client/course.tsx`, `client/beats.tsx`, `client/turn.tsx`,
`client/gestures.tsx`, `client/slice.tsx`, `client/hints.tsx`, `client/test/fight.test.tsx`,
`client/test/rendered.test.tsx`, `client/test/beats.test.tsx`, `client/test/light-leaves.test.tsx`,
`client/test/first-fight.tsx`, `client/test/hints.test.tsx`.

- **LN158.** The plates' lines go through `PlateModel.tip` (`heroPlate`, `foePlate`) in place of the figure-hover copy.
  Every control on the fight page anchors a tooltip.
- **Ask A1-refusal-stop.** A refused lay is drawn as a whole sentence, on the block's tooltip and in the refusal
  bubble. A regression test fails without it. Answer the ask with `pnpm yard ask --answer`.
- **The hints** (`hints.tsx`).
  - Three plain sentences (WORDS.md): lay a card, press Work, dig the face.
  - They show only in a run's first fight (and the first dig), each by its target (`HintMark`), until its action is done
    (`hintsAfter`).
  - A hint is never a control, never over the cards in reach and never over a control.
  - With a hint shown, the fight page stays inside the owner's word budget (targets.ts screen.words-at-rest-fight).
- **The peek in the hand.**
  - The hand's cards are wrapped in `Peekable`.
  - `faceOf`'s tooltip says the card can be right-clicked to see it raised. It is the tooltip of every card on every
    page.
  - L143 regression test: with cards laid, opening a peek, the deck drawer or the statistics drawer leaves the row as
    laid.
- **The event screen.** A fight whose case has an opening line shows the line over its stage as it opens: `openingOf`
  covers any case with `opening`, not only a boss. It is drawn and counted. It plays on the `piece` fixture.
- **Every foe's hover shows its moves in order,** lit or dark.
- **The gate's faults on the fight:**
  - `screen.clipping` on `names-faces` (card words past their box with Names on).
  - `screen.dress`: the King's opening, 14 words over the stage, where a caption holds 12.
- **Alive.** Idle, the step in to attack and the hit reaction at each motion level, and nothing popping in. The input
  loop's `start` and `play` specs hold this.

### 3. `pages`

Paths: `client/views.tsx`, `client/grid.tsx`, `client/test/run-page.test.tsx`, `client/test/map-run.test.tsx`,
`client/test/one-way.test.tsx`, `client/test/between.test.tsx`.

- **The run page** (B5.27-run-page, L60, L20, LN22, B5.24):
  - The act's map is drawn as a place of this world, with the way taken, the ways open and the ways shut.
  - Every stop's kind is read ahead, and the harder way is marked with its pay.
  - Words at rest come within the run's budget. Cut labels that name what the screen shows: the run line, stop words
    under glyphs, the forge's card names. Their words move to tooltips.
  - It depends on harness ask A1-map-marks, still open (RunMap marks).
- **The rest** is drawn as the house's bunk (`HOUSE_ART`), with its heal said, within the rest budget. The act's build
  on the house waits on G2-house.
- **The reward:**
  - Keepsake offers are drawn with the shell's `ThingOffer` and the skip, so "or none" is a choice: a harder fight's
    keepsake beside its card, a boss's one of three, a cache.
  - Every card is in `Peekable`.
  - The opening choice's words under the intro are trimmed.
- **The forge** (Crafting table, The anvil, Smithing):
  - It lists every raise the deck could take. Raises the ore reaches are controls with their keys. Raises short of ore
    are drawn greyed, as no control, with what is missing in their tooltip.
  - Each tile's raised face and price are read on its peek before it is taken (L118, L119). A gesture is one press, so
    no take-and-leave panel is built.
  - Act 3's raise to roots-metal shows the ladder's jump.
- **The ending:**
  - A lost run names what took Wren, the place and how deep she got.
  - A won run, past its pictures, shows the run's summary (`runCounts`), then `CONTROL.credits`, then the credits
    (`Local.credits`), then the title.
  - The ending page draws no words under the scene panel while pictures play.
- **The drawers:** every card in `Peekable`, and no mark for cards shuffled in (B5.15).
- **The gate's faults on these pages:**
  - `screen.map-shows-ahead` on `rest`: the rest drawn as the house fixes it.
  - `screen.scene-shown` on `seam`: no line is drawn whole in the panel.
  - `screen.text-contrast` on `run` and `run-elite`: the map's words over the section.
  - The word budgets of `run`, `run-elite`, `rest`, the opening under the intro, and `ending-panels`.

### 4. `bar`

Paths: `client/bar.tsx`, `client/stats.tsx`, `client/peek.tsx`, `client/test/bar.test.tsx`, `client/test/stats.test.tsx`,
`client/test/peek.test.tsx`.

- **The bar:**
  - Gold (`VALUE.gold`, now with a use: the trader).
  - The keepsakes (`RunView.relics`), each a picture chip with its name and words in a tooltip.
  - In Act 3, the kit's pieces (`RunView.flags` against `KIT_FLAGS`).
  - The act and its row (`VALUE.act`, `VALUE.row`, glyph `depth`), with the place named in the tooltip.
  - The statistics button (`CONTROL.stats`, which opens `DRAWER.stats`).
  - Bread, stone and lampstone wait on A1-bread.
  - The bar stays glyphs and numbers.
- **The statistics drawer:** `runCounts` reads the observation only. Each count is a glyph and its number
  (`VALUE.count`), and a null count is not drawn. The seed waits on G2-seed. The pause is the shell's settings drawer,
  already on the bar.
- **The peek:**
  - `nextFace` is the card one tier up, as `faceOf` draws it.
  - `Peekable` opens on a right-click or a long press, or on a frame's `peek:<uid>`. It closes on Escape, a press
    elsewhere or a step.
  - The raised face stands beside the card, inside the window, never over the cards in reach or a control.
- **Tests:**
  - Each count as the observation holds it.
  - The bar's numbers are the engine's.
  - Opening a peek takes no action and moves no laid card.

### 5. `frames`

Paths: `client/facts.tsx`, `client/parity.ts`, `client/intro.ts`, `client/index.tsx`, `client/vitest.config.ts`,
`client/tsconfig.json`, `client/test/tsconfig.json`, `client/test/facts.test.tsx`, `client/test/screens.test.tsx`,
`client/test/tips.test.tsx`, `client/test/words.test.tsx`, `client/test/pages.test.tsx`, `game.json`.

- **Every new `FRAME`,** made as `parity.ts` names it:
  - from real states where the engine reaches the moment (the deck from the run page, roots-metal in Act 3 with the
    ore set as `health()` sets health, the hints in the first fight, the summary, the credits, the drawers);
  - on fixtures where the pack lacks the content (`holdKeepsakes`, `offerKeepsakes`, `PIECE`).
  - Each moment missed is listed with why. The test fails on any.
- **`place()` reads the new tags:** `peek:<uid>`, `credits`, `drawer:stats`, `drawer:settings`.
- **`truth` covers the new values:** act, row, and each non-null count.
- **Budgets** cover every page kind and are never raised.
- **`intro.ts`.** The three intro lines get far fewer words (LN47, LN34), so the intro over the opening choice comes
  inside its budget.
- **`test/screens.test.tsx`** (new):
  - Every line of `screens.json` has its `PARITY` entry, with the same mark.
  - A line marked `ours` or `changed` has a frame, or waits whole on an ask.
  - A line marked `absent` has none.
  - Every frame named is made by `script()`.
- **`test/tips.test.tsx`** also reads the shell's title and new-run pages (LN158).

### 6. `look`

Paths: `client/skin.tsx`, `client/art.tsx`, `client/glyphs.tsx`, `client/test/look.test.tsx`, `art/**`, `style/**`.

- **LN121:** the skin sets `card.frame` to `game`, so each card is drawn in its metal.
- **The six new glyphs,** drawn in the packet's voxel style (packet-voxel.md section 8), each a picture of its own.
- **The art table** serves `HOUSE_ART` from `bg.home.day` and a stand-in for each fixture keepsake's `relic/<id>`.
- **The screens tool** (`art/screens.ts`) composes the new pages that the art check should read.

### The integrator, after the units

- `pnpm gfx --game delve`, then `pnpm gfx:input --game delve` on one build.
- Then `pnpm yard check --stage G2 --game delve`.
- The input loop's `play` spec reaches the ending by gestures, so no new control may need a second press.

## Asks filed

| Id | To | About |
|---|---|---|
| G2-seed | harness | The new run takes a seed; a view can read the run's seed. |
| G2-run-history | harness | A page of the runs recorded on the device, replayed by act and depth. |
| G2-device-flags | harness | A game's own flags kept across runs on a device: the hints. |
| G2-house | gameplay | The act's one build at the house. |
| G2-keepsakes | gameplay | The keepsakes in the pool, a boss's one of three, caches; the fixture then goes. |
| G2-run-counts | gameplay | The observation states the cases closed this run. |
| G2-dug-count | gameplay | The course's run state counts the ore dug over the run. |
| G2-neow-words | gameplay | `screens.json`'s Neow line says the choice comes after the first fight; it comes before. |

Still open from before: A1-refusal-stop (to graphics; the `fight` unit), A1-map-marks (harness), A1-bread (gameplay).

## Decisions

1. **Content-absent screens are drawn on fixtures carried by the state.**
   - What: `DelveState.fixture`. The engine reads the pack with the fixture's content added.
   - Not chosen: listing those frames as missed until A3 and A4 write the content; a fixture variant; patching the
     observation after it is made.
   - Why: G2's text says "before the content exists", and G4.wire.md wires "the screens built on fixtures". Core's
     `observe` needs a relic's definition to show it. A patched observation would leave the take with no legal action,
     a dead control.
   - Overrule: delete `fixtures.ts` and the field, and list the frames as waiting on G2-keepsakes.
2. **A scarce action is read on the card's peek. No take-and-leave panel is built.**
   - Not chosen: a preview panel with TAKE and LEAVE.
   - Why: a gesture is one press (page.ts `Gesture`), so the input loop could never take a raise through a panel. L118
     asks for the peek by right-click. L119 asks only that the action can be read and left unspent.
   - Overrule: ask the harness for a sequenced gesture, then add a preview to `Local`.
3. **The lanes go back to the lane table.**
   - What: `client/**` leaves the gameplay lane. `mechanics/course/**` and `mechanics/types.ts` leave the graphics lane.
   - Not chosen: keeping both grants.
   - Why: LN162 gave the client to gameplay "until G2". lanes.ts gives `client/` to graphics. A2 holds the gameplay lane
     now and tunes the module.
   - Overrule: put the lines back in `game.json`.
4. **The Event screen is a pool piece's fight under its opening line.**
   - Not chosen: a page of choices.
   - Why: the core has no step that is not a fight. Story section 7 makes each piece an encounter with a line in and a
     line out.
5. **Treasure is the bench and a cache find (a keepsake or gold, taken or left).** The run page's vein is the harder way.
6. **Pause is the shell's settings drawer.** The statistics are the game's own drawer, "This run".
7. **The credits are on the client's ending page,** after the run's summary. The shell is not asked for a page.
8. **The first morning's choice stays before the first fight,** as LN122 and LN123 built it. The bible's words are put
   right by G2-neow-words.
9. **The hints are only on the fight page,** since both of them are in the first fight. They are counted inside the
   owner's fight budget.

## Done, and open

**Done:**

- The contract.
- The six stubs and their wiring.
- The parity table.
- The lane changes in `game.json`.
- Eight asks.
- The split into six units.

**Open:**

- Every unit's work.
- The screen-list parts that wait on the asks above.
- The red frames test, until the `frames` unit lands.
