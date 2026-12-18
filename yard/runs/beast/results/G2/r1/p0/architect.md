# G2 r1 p0, the architect: the whole screen list on one fixture, split into seven units

Lane: the graphics lane of beast, at `bbff30ec5` (A1's merge). Notes: `run/notes/G2-r1p0-architect.md`. Scratch: the
seat's folder (`stage scratch G2 --round r1 --part p0 --seat architect`). Every path below is from the lane's root.
Nothing is committed.

## Where the slice stands

T7 built Act 1 whole on the shell: the cover, the new-run page, the intro, the fight on the cage, the plan, Nan's three
things, the reward, the Stores, the shop, the Rest room (sleep or Ruth's page), the row scenes, the won and lost endings,
and the deck and plan drawers. That is 118 frames. A1 changed only the rules.

The baseline at the lane's head:

- The client's two typechecks are clean.
- The client suite passes 297 of 297 in 22 files, in 21 s.
- The whole-game loop was not run, because the integrator runs it. The last screen gate is T7's of 2026-12-16
  (`run/verdicts/T7.json`). Three gate checks fail there, and LN402's check failed at T7 round 10:

| Row | Check | Fault | Who takes it |
|---|---|---|---|
| LN400 | `screen.hand-veiled` | `pick-hundred` at 1024 and 1280: the picked A Hundred Days shows 0%, and Duck 7%, under three divs in the band | unit `fight`; this lane's to mend |
| LN399 | `screen.glyphs` | Starstruck's chip on `marks` shows no count | Stands. The words state Starstruck as on or off (LN229), and the shell's chip draws such a state with `shown: "none"`. The check still asks for a count. Ask `T7-onoff-starstruck` (harness) is open. |
| LN401 | `screen.installed-card-seen` | 85 faults, every one on a frame tagged `moment:` | Stands. The check reads a frame held mid-replay against the step's newest observation. Ask `T7-moment-installed` (harness) is open. Unit `fight` confirms that no fault is left on a frame without a moment. |
| LN402 | `screen.words-at-rest-fight` | A five-word card name in the hand ("A Prize Nobody Asked For") | Stands. Two names are five words long, and renaming them is the gameplay lane's (ask `T7-name-five`). T7's last gate passed this check at 25 against 30 because `fight-hand-7` holds four-word names. |

## The screen list against the build

All 15 lines of `yard/games/beast/bible/screens.json` are marked `ours` or `changed`, and none is `absent`. What each
still lacks:

| Line | Lacks | How |
|---|---|---|
| Title | the run's seed | ask `G2-seed` (harness: the shell's new-run page) |
| Neow | nothing | |
| Map | Acts 2 and 3's plans; the front gate with a mark for each hard room walked past | fixture; unit `run` |
| Top bar | the Route bar in three parts on later acts | fixture; unit `run` |
| Combat | the last fight at the front gate | fixture; unit `fight` |
| Card reward | the raised face wherever a card is inspected (L118) | `raised.tsx`; units `fight` and `rooms` |
| Combat rewards | nothing | |
| Rest site | his own reading while Ruth is held in Act 2 | fixture; unit `rooms`; ask `G2-ruth-flag` |
| Merchant | Nan's prices and line in Act 2 | fixture; unit `rooms` |
| Event (? room) | an Unknown room's optional step | The pack's Unknown rooms are fights (`content/map.ts` `odd`), and core has no non-fight stop. The step waits on `A1-optional-steps` (gameplay). |
| Treasure | nothing | |
| Boss relic choice | everything: the pack's one boss ends the run | fixture; unit `rooms`; ask `G2-boss-trophies` |
| Deck view | the raised face on a toggle; sorting | unit `rooms` |
| Death and victory | Day One, then the end card with the run's block behind its doors | fixture; unit `rooms` |
| Run history and compendium | everything | unit `history`, on `Slice.device`; the book's lines wait on `G2-book-lines` |

## The contract

The contract is written in the lane. `tsc` is clean on the client, its tests, `fixtures.ts` and `parity.ts`, and the
suite still passes 297 of 297.

- **The fixture rides a run flag** (`fixtures.ts` `ACTS_FIXTURE`).
  - `BeastState` stays core's `GameState`. Core keeps a run's flags through every step.
  - A probe ran a run made with the flag through 40 of the pack's own steps (`probe-flag.ts` in scratch). The flag stayed
    and nothing threw.
  - `gameOf(state)` and `gameAt(obs)` give the pack under the run's tuning, with the fixture's acts when the run holds
    the flag.
  - Every page that reads content (act names, the act count, cases, enemies) reads it through `gameAt`, not from the
    pack.
- **`shape.tsx`**. The units change it only by asking in their report.
  - `Local` and `Model` gain `seam`, `raised`, `plans`, `history` and `video`. All are optional, and absent means none.
  - `Msg` gains `raised`, `video`, `seamAt` and `history`. The frames send the last two; no control does.
  - New types: `Seam`, `KeptPlan`, `PastVideo`, `History` and `VIDEOS_KEPT`.
  - `FRAME`: 17 new frame ids. New tags: `raised:<uid>`, `deck-raised`, `seam`, `history`, `video:<n>`.
  - `DRAWER` gains `videos` and `book`. `CONTROL` gains `raised`, `videos`, `book` and `video`.
  - Four new glyphs: `raised`, `videos`, `book`, `gate`. `ART` gains `endCard` and `reading`.
- **Stubs.** The signatures are fixed. Each unit fills in its own file.
  - `fixtures.ts`: `ACTS_FIXTURE`, `RUTH_HELD`, `FIXTURE` (case and trophy ids), `onFixture`, `putOnFixture`, `gameOf`,
    `gameAt`, `ruthHeld`, `fixtureRun`, `atAct`.
  - `raised.tsx`: `raisedOf`, `RaisedFace`.
  - `seam.ts`: `seamOf`, `seamAt`, `seamPictures`.
  - `history.tsx`: `NO_HISTORY`, `keepPlan`, `plansAfter`, `videoOf`, `historyAfter`, `readHistory`, `writeHistory`,
    `historyOf`, and the `Videos` and `Book` drawers.
- **`parity.ts`**, written whole: one entry per line of the screen list, with its frames and what waits on an ask. A
  frame id ending in `*` names a family of frames (`run-*`).
- **Wired now:**
  - `slice.tsx`: the new messages; `onStep` keeps a step's seam, this run's plans and the device's history, each set
    only where it holds something; `kept` (the plans); `device` (the history).
  - `views.tsx`: `scenesNow` puts the seam's pictures first, and the drawers gain `videos` and `book`.
  - `index.tsx`: the two drawers' words.
  - `glyphs.tsx`: one placeholder for each new glyph.

## The units

No two units share a path. Every path is under `yard/games/beast/`. Every unit:

- reads `run/late-notes.md` and its own notes;
- gives every control a tooltip, and keeps words at rest within budget. It cuts words and never raises a budget. A
  correction about one screen is a rule for every screen;
- reads content through `gameAt` and wraps every card it draws in `RaisedFace`;
- names in its report any change it needs to `shape.tsx`;
- writes its new tests in its own test files. If a change of its breaks a test it does not own, it names that test for
  the integrator;
- runs `tsc` on the client and its tests, and its own tests with
  `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>`;
- makes no new flat picture (LN193, LN200).

### 1. `fixtures`

Paths: `client/fixtures.ts`, `client/engine.tsx`, `client/test/fixtures.test.tsx`, `client/test/engine.test.tsx`.

- **The fixture's game.** It is the pack, with nothing of it changed, plus:
  - Act 2, *The Offices*, and Act 3, *The Yard*. Their cases are Act 1's pieces under new ids at that act, because core
    deals a stop from its own act's cases.
  - Act 2's boss `FIXTURE.cases.director`, *The Director*.
  - Act 3's last fight `FIXTURE.cases.gate`, *The Front Gate*. It holds SCP-3125 on the nearest thing the pack has, and
    each walked-past hard room's thing by its `ifFlag` (story 6.2).
  - Seams as content writes them: Act 1's `closing`, Act 2's `opening` and `closing`, Act 3's `opening`, and Act 3's
    `ending` (*Day One*). Their lines are the bible's, as written.
  - Row scenes for Acts 2 and 3, from the bible's `a2-*` and `a3-*` scenes.
  - `RUTH_HELD`, set when Act 2's midpoint closes.
  - Three boss trophies, `FIXTURE.trophies`, each of rarity `boss` with words of its own, held to WORDS.md and LN12.
  - The Hard rooms' `passed` flags.
  - Acts 2 and 3's maps meet `mapFaults`.
- **The builders:** `fixtureRun`, `putOnFixture` (a pack state in Act 1, put on the fixture) and `atAct(s, act, walked)`
  (built with core's `makeMap`).
- **`engine.tsx`.** `played` becomes `gameOf`. `newRun` never sets the flag, and `contentHash` stays the pack's.
- **Tests:**
  - No state from `newRun` or a pack step names the fixture.
  - A step keeps the flag.
  - `gameOf` of a pack state is the pack.
  - Act 1's map is the same on the fixture as on the pack, seed for seed.
  - Act 1's boss beaten on the fixture offers three trophies and a leave. The next step tells `actEnded` and
    `actStarted` with their pictures.
  - `ruthHeld` is true in Act 2 after its midpoint.
  - The gate holds what was walked past, and its win ends the run with Day One's pictures.
  - A recorded run replays as before.

### 2. `fight`

Paths: `client/fight.tsx`, `client/cage.tsx`, `client/table.tsx`, `client/turn.tsx`, `client/fallen.tsx`,
`client/beats.tsx`, `client/gestures.tsx`, `client/raised.tsx`, `client/test/fight.test.tsx`,
`client/test/cage.test.tsx`, `client/test/hand.test.tsx`, `client/test/beats.test.tsx`,
`client/test/fallen.test.tsx`, `client/test/raised.test.tsx`.

- **LN400.** Find what covers the picked card on `pick-hundred` at 1024 by 768 and 1280 by 720, and lay it clear. Add a
  regression test that fails without the mend.
- **LN399, LN401.** Confirm that Starstruck's chip carries `shown: "none"`. Confirm that, after the integrator's loop,
  every `installed-card-unseen` fault is on a frame tagged `moment:`. A fault on any other frame is this unit's.
- **`raised.tsx`.** delve's `nextFace` is the worked example. The face comes from `CardFaceView.upgrade` and is drawn by
  `faceOf`. It opens on a right-click or a long press, as the owner asked on 2026-12-06 (core `observe.ts`). In the hand
  it never covers another card or a control, and it takes no action and moves no card. Escape closes it.
- **The fixture's fights.** Lay out the Director, and the gate's crowd with SCP-3125, each figure sized for
  `screen.figure-size`. Every enemy's hover shows its pattern. `table.tsx`, `beats.tsx` and `cage.tsx` find their
  enemies through `gameAt`. LN28: each thing's attack is its worst; this applies to the stand-ins too.
- **HOLD DOOR** (T7 r11, left open). When the door's `holdOff` takes the hold away, the end control's tooltip says why.

### 3. `run`

Paths: `client/grid.tsx`, `client/behind.ts`, `client/dress.tsx`, `client/seam.ts`, `client/test/ahead.test.tsx`,
`client/test/dress.test.tsx`, `client/test/seam.test.tsx`.

- **`seam.ts`.**
  - `seamOf` reads the `actEnded` and `actStarted` panels as `ScenePicture`s. Each line is named by its speaker, and his
    own lines carry his name.
  - `seamAt` reads the same seam from the observation, through `gameAt` and core's `panelsOf`.
- **The plan on any act.**
  - The sheet reads "n of 3" from `gameAt`, with `ART.plan(act)`.
  - Act 3's last stop is the front gate: glyph `gate`, and the page pinned there with a number where its name should be
    (story 6.1).
  - One mark at the gate for each hard room walked past (story 6.2). `behind.ts` reads the gate's `ifFlag` slots.
  - The map-shows-ahead, harder-way and money rules hold on every act.
- **The bar.** The Route bar has a part for each act, from `gameAt` (L75), and the act names come from `gameAt`.
- **Tests:**
  - `seamOf` of a fixture step equals `seamAt` of its state.
  - The Route bar's parts on each act.
  - The gate's marks equal the hard rooms walked past.

### 4. `rooms`

Paths: `client/views.tsx`, `client/test/run-pages.test.tsx`, `client/test/removal-ends.test.tsx`,
`client/test/rest-seen.test.tsx`, `client/test/rooms.test.tsx`.

- **The boss trophies.** The heading names the boss's room. Three `ThingOffer`s, and the leave as a plain control with
  a tooltip.
- **The Rest room while Ruth is held** (`ruthHeld`). His own reading, with `ART.reading` and the book upside down. The
  same cards.
- **The shop in Act 2.** Nan's line for the act, from the bible's strings, said once. The prices are the observation's.
- **The ending.**
  - A won run whose observation holds `screen.ending` draws those pictures (Day One). With none, it draws the `a1-close`
    pictures as now.
  - Then comes the end card (`ART.endCard`): his cell with one mark, and a control to the next video.
  - Under either ending: the run's block, each cell behind its door with its chalk days. On a won run, the hard rooms
    walked past are shown caught at the gate.
  - No score.
- **The deck drawer.** Sorted. The `raised` toggle has a tooltip. No mark for cards shuffled in (B5.15).
- **Every card on these pages** is wrapped in `RaisedFace`.

### 5. `history`

Paths: `client/history.tsx`, `client/slice.tsx`, `client/cover.tsx`, `client/test/history.test.tsx`,
`client/test/cover-still.test.tsx`.

- **The bodies in `history.tsx`.**
  - The book adds the kinds in the run's cells. Videos are capped at `VIDEOS_KEPT`.
  - `readHistory` checks every field and reads anything unreadable as none.
  - `historyOf` builds a history for the frames from ended states.
- **`Videos`.**
  - The list shows each video's number, how it ended and its setting.
  - One video shows its plans as pictures, with his chalk route and a mark on every door he went through, and what it
    caught.
  - A past plan carries no `data-stop` or `data-path`, so `screen.map-shows-ahead` never reads it as the map ahead.
- **`Book`.** A page for each kind of thing: its picture, name, class mark and moves. The file's line comes when
  `G2-book-lines` lands.
- **`cover.tsx`.** PAST VIDEOS and THE BOOK, each drawn only when the device holds something for it.
- **`slice.tsx`.** Keep the architect's wiring, and check each kept plan.
- **Tests:**
  - A run's end adds one video and its kinds to the book.
  - A thirteenth video drops the oldest.
  - Unreadable data reads as none.
  - The drawers draw no stop attributes.

### 6. `frames`

Paths: `client/facts.tsx`, `client/parity.ts`, `client/index.tsx`, `client/intro.ts`, `client/credits.ts`,
`client/hard.ts`, `client/audio.ts`, `client/vitest.config.ts`, `client/tsconfig.json`, `client/test/tsconfig.json`,
`client/test/facts.test.tsx`, `client/test/frame-claims.test.tsx`, `client/test/frames.test.tsx`,
`client/test/screens.test.tsx`, `client/test/words.test.tsx`, `client/test/tips.test.tsx`, `client/test/pages.test.tsx`,
`client/test/sweep-sample.test.tsx`, `client/test/shape.test.tsx`, `client/test/unclaimed.test.tsx`, `game.json`.

- **Every `FRAME` from `script()`:**
  - `boss-trophies`: the plan run, put on the fixture before Act 1's boss.
  - `seam-1-2` and `seam-2-3`: the step that ends the act, one frame for each picture.
  - The Act 2 pages, from `atAct(s, 2)`. `study-held` comes after Act 2's midpoint.
  - The Act 3 pages, from `atAct(s, 3, 2)`: the gate fought out, then Day One and the end card.
  - The raised and deck frames.
  - `videos`, `video` and `book`, on the cover with `historyOf` of the frames' own won and lost runs.
- **`place()`** reads the new tags. `truth` covers every new `data-value-of` field. The budgets stay as they are.
- **`played` becomes `gameOf`.** `screens.test.tsx` holds `PARITY` to the marks and to the script.
- **The script's time.** Never play a whole act twice. Report how long `script()` takes; it was 19.9 s at T7 r11.
- **LN402.** `fight-hand-7` stays on four-word names until `T7-name-five` is answered.

### 7. `look`

Paths: `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/skin/**`, `client/test/look.test.tsx`,
`art/**`, `style/**`.

- **`A1-nine-crowd`.**
  - Cell Nine's scene shows rats and grey hands, as the lockers' scene stands its crowd.
  - Move `look.test.tsx`'s `not.toContain data-crowd` for `scene/a1-late` with it.
  - Answer the ask with `pnpm yard ask --answer`.
- **The four new glyphs**, drawn in the packet's line.
- **A stand-in for each key the fixture names, on the nearest existing picture** (LN200):
  - the plans for Acts 2 and 3;
  - the scene panels for Acts 2 and 3;
  - the boss trophies;
  - the Director and SCP-3125, and their aliases in the 3D cast;
  - the backdrops;
  - `panel/end_card` and `panel/reading`.
- **The report** lists every stand-in key, for G3 and the 3D redo.

### The integrator

- `pnpm gfx --game beast`, then `pnpm gfx:input --game beast` on the same build, then `pnpm yard check --stage G2 --game
  beast`.
- The input loop's `play` spec still reaches an ending by gestures alone.

## Asks filed

| Id | To | About |
|---|---|---|
| `G2-seed` | harness | The new-run page takes a seed, and a view can read the run's seed. |
| `G2-seam-state` | gameplay | Core keeps an act's seam on the state as it keeps a row's scenes, so the facts can state the seam and a reload keeps it. |
| `G2-ruth-flag` | gameplay | Act 2's midpoint sets `beast_ruth_held`. |
| `G2-book-lines` | gameplay | Each thing gets a line in the Site's book. |
| `G2-boss-trophies` | gameplay | Each boss but the last offers three trophies from its room, or none. |

Still open, and taken here: `A1-nine-crowd` (unit `look`). Still open, and named: `T7-onoff-starstruck`,
`T7-moment-installed`, `T7-name-five`, `A1-optional-steps`.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The fixture rides a run flag in the pack's own state | Wrapping the state as delve did; a fixture variant | `BeastState` is core's `GameState`, built directly at about 100 test sites. Core keeps flags through steps (the probe). A variant is listed on the play page (B5.19-one-tuning). | Wrap `BeastState` as `{ inner, fixture }` and have `gameOf` read the wrapper |
| Acts 2 and 3, the boss trophies, Ruth held and Day One are built now, on the fixture | Listing those screens as waiting on A4 | G2.md says "before the content exists", and G4.wire.md wires art "into fixture screens". Two lines of the list have no screen without the fixture. | Delete `fixtures.ts` and its frames, and list the lines as waiting on `G2-boss-trophies` and A4 |
| The slice keeps a seam from the step's log, so a reload loses it | Writing seams as each act's row-0 scenes | Core tells a seam only as events. Ask `G2-seam-state` is filed. | When the ask lands, read seams from the observation |
| Run history and the book are built in the client, on `Slice.device` | Asking the harness for a history page (delve's open `G2-run-history`) | `Slice.device` exists. Beast's history is its own (the plans and the doors), not a replay list. | Drop `history.tsx` and point `PARITY` at a shell page |
| The raised face opens on a right-click or a long press, plus the deck's toggle | Opening on hover | The owner, 2026-12-06, quoted in core `observe.ts` | `raised.tsx` |
| The Event screen is an Unknown room's fight under its way-in line | A non-fight event page on a fixture | Core has no non-fight stop, and the pack's Unknown rooms are fights | Ask the gameplay lane for a stop kind |
| Three of the carried checks stand on open asks; LN400 is mended here | Drawing a made-up count on Starstruck; renaming cards here | LN229 says Starstruck is on or off. The names are the gameplay lane's. | Late note |
| The new slice fields are optional | Required fields, and editing the existing tests | One test holds `onStep`'s exact return | `shape.tsx` |
| The cover's two drawers show only when the device holds something | Always shown | A drawer with nothing in it is a page with nothing on it | `cover.tsx` |

## Done, and open

**Done:**

- The baseline.
- The contract and the stubs, tested green.
- `parity.ts`.
- Five asks.
- The split into seven units.

**Open:**

- All seven units' work. The 17 new frames do not exist yet.
- LN400 is open until unit `fight` mends it.
- LN399, LN401 and LN402 stand on their asks.
- The title's seed waits on `G2-seed`; the book's lines on `G2-book-lines`; the Event step on `A1-optional-steps`.
