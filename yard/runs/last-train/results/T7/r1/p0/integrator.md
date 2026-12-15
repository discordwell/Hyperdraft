# T7 r1 p0: integrator

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lane: graphics, branch `yard/last-train/T7`, on
`e063f71d3`. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`).

**In one line.** The units' work is joined in ten checkpoints. `pnpm gfx` is green. The input loop found two defects
of the game: a press or a touch played a hand card, against the owner's deliberate drops, and the energy gauge drew a
replay's first frame differently. Both are fixed, with tests. The game is played from the title to an ending by mouse
(`play.spec`). The gate passes every check but one gate, `screen.clipping`, which waits on the harness's ask
`T7-name-slack`, and the band `art.screens`, whose faults are ours and go to the band round.

## Checkpoints

| Commit | Unit | What |
|---|---|---|
| `bbf2ee628` | architect import | The early slice's client, `game.json`, `art/screens.ts`, the composed screens and scenes (76 files) |
| `cb546c6b5` | story | `bible/story.ts`, `test/story.test.ts`, `docs/yard/last-train/story/synthesis.md` (amends: T2 referee finding 6) |
| `a9f7b77b4` | look | The packet, `art/tables.ts`, `style/poses.json`, `sources.json`; the two retired research scripts (shrinks, LN357) |
| `49f6169b2` | fight | Layout, table, fight, scene; one foe height; the struck-figure test |
| `39f0b90d5` | pages | Piles on the Cash Cow's pick and in the shed; a face table that survives tuning; the chart |
| `17a698ce8` | frames | The seam and Heat tests read the content; `choiceAt` |
| `9e8fb33ca` | research words | `look.md`, `research.md` 5.1 and `test_research.py` name `refs.py` (amends: LN357) |
| `81b5511ee` | integrator input | No press or touch plays a card; the gauge's needle in its own layer |
| `229c7bbed` | composed screens | The screens and scenes the gate composed from build `1465dae1432a` |
| `a7c251fd7` | cold read | The readers' answers and calibration (`yard/games/last-train/readers/`) |

In `research.md` section 2, the records of what the T1 verifier ran (`measure_refs.py measure`, its tests) still name
the old script. They say what was run then, so they stay.

## What the loops said

On the units' join, before my fixes:

- Typechecks are clean on `client`, `client/test`, `art` and the game. The client's suite: 206 pass, 5 skip. The
  game's suite: 393 pass. `art/sizes.ts --check` is clean.
- `pnpm gfx --game last-train` is green: 93 frames, 109 pictures, none failing. The facts read 26 of 26 plants.
- `pnpm gfx:input --game last-train`: the resize sweep passed, 40 specs passed and 9 failed.
  - Five failures are the open harness asks: `start.spec` x4 (`T7-early-hero-entry`) and `wide-card.spec`
    (`T7-early-chip-text`).
  - Four failures were the game's:
    - `drag.spec`: a double click on a card held to drag played it and the next card (revision +2).
    - `hand.spec`, at both sizes: a second touch on a hand card played it.
    - `stage-contract.spec`: "the stage's picture at frame 0 differs between the two replays".

On the build with my fixes (`81b5511ee`, build `1465dae1432a`):

- The client's suite: 207 pass, 5 skip.
- `pnpm gfx` is green: 93 frames, 109 pictures, none failing; 505 facts files; 26 of 26 plants. It took 3447 s under a
  load average of 30 to 43 from other work on the machine.
- `pnpm gfx:input`: the sweep passed, and so did the four specs above. Under that load, five other specs timed out or
  ran late: `build-file`, `fan`, `play`'s runs, `resize`, and `start` at 1024 with motion off.
- Those five, run again alone (`--workers=1`) on the same build, all pass, `play.spec` included. `play.spec` plays runs
  from the title to an ending by the page's own controls, drags included.
- The input loop's only failures are now the two harness asks: `start.spec` at light and lively (the hero comes in
  from the right, as she faces left), and `wide-card.spec`.

## What I fixed

**No press or touch alone plays a card.** A hand card with one play was an action button that a click played. The
owner asked for deliberate drops: Codex's join `82a0b799b`, listed in `yard/notes/combo-plan.md` as "a change the owner
asked Codex for". The client template took them in `fd5b9463e`. The early slice kept the press.

- `client/fight.tsx`: a card with one play is an `ActionButton keyboardOnly`. Enter still plays it. A touch on a
  fanned card shows its face and never plays it. `pick` no longer plays a card.
- `client/gestures.tsx`: every play is a drag, onto its foe, or up onto the stage's aim.
- `client/table.tsx`: `stageAim` is a 96 by 48 box at the stage's left, over the band, and the gesture's `to`. The
  middle of the stage often holds a flatcar, and a drop there lays the card. `dropKey` plays a card with no target
  wherever the stage takes it, a foe's place included, as the client template does.
- The tooltip now says "Drag it up to play it." or "Drag it onto Yard Bull to play it.", then how the card is laid.
- Tests, each failing without its fix:
  - `test/fight.test.tsx`, "plays every card by a drop: onto its foe, or onto the stage's aim, which takes a card
    with no target".
  - `test/layout.test.tsx`: the layout walk's check that a drag to the stage's aim never lands on a flatcar, over
    every case.
  - `test/lay-taught.test.tsx`: no tooltip says a press plays a card.
  - The shell's `drag.spec` and `hand.spec` fail without `keyboardOnly`, and pass with it.

**The gauge draws the same on every replay.** The pixels differed only in the energy dial, and the page's markup was
the same. A probe played three replays: the first differed from the other two, and those two matched. The needle's
line was drawn again at each energy, and the browser repainted the dial's edges around it a few pixels differently.
The needle is now drawn once, pointing right, in its own layer, and a CSS rotation turns it. The probe's three replays
now match. The regression test is `stage-contract.spec`, which fails without the fix.

## The gate

`pnpm yard check --stage T7 --game last-train --record`, at `81b5511ee`. The facts and the sweep are this build's, and
the gate composed the screens again from it. The verdicts are in the game's scratch.

- **Pass (26 of 29):** `content.card-words`, `page.credits-shown`, `page.every-card-renders`, `page.look-alike`,
  `page.says-true`, `research.entries-list`, `research.names-list`, `screen.covered`, `screen.dress`,
  `screen.figure-size`, `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.installed-card-seen`,
  `screen.intro-pictured`, `screen.map-shows-ahead`, `screen.money-always-shown`, `screen.pending-choice`,
  `screen.resize-sweep`, `screen.scene-shown` (examined 0: the trunk's content declares no seam yet), `screen.text-contrast`,
  `screen.text-size`, `screen.tip-every-control`, `screen.truth`, `screen.words-at-rest`, `screen.words-at-rest-fight`.
- **`screen.clipping` (gate):** fails on Cowcatcher's name at 1024 by 768, in `rest-fight` and `fight-hook` only. The
  fight unit measured it: the name's scroll width is 84 and its box 83, so the shell's `Card` keeps the name, and the
  walker faults its words at 1.08 px past the box. One rule should judge both, and that rule is the harness's (ask
  `T7-name-slack`). The hand was not narrowed to get round it.
- **`art.screens` (band), 25 faults.** Every fault is ours, not the harness's reading:
  - The fights of Acts 1 and 3 (`low-country`, `over-the-moon`) hold 3.20 to 3.62 hues, against 3.83. The kept
    style's own fights hold 3.86 to 4.89. Act 2's fight (`steerworks`) holds 4.13 to 4.44.
  - `over-the-moon` at 1280, 1920 and 2560, and `steerworks` at 1280 and 1920, are busier in the figure band than the
    accepted screens (14.6% against 11.4% at worst). The foes now stand 24.5% tall.
  - The intro's two scenes hold 1.76 to 2.31 hues, against the kept style's least of 2.40.
  - The water tower's page at 1920 and 2560 holds 3.77 and 3.80 (the pages unit's open item).
- **What the probes say about the hues**, for the band round (scratch only):
  - I composed 15 candidate fight frames at 1280 and 1920. No Act 1 or Act 3 frame reaches 3.83: they hold 3.1 to
    3.5, so choosing another frame does not mend it.
  - Violet leads 54 to 65% of the saturated pixels, where it leads 37 to 45% on the kept style's fights.
  - Clearing the plum band under the hand adds only 0.1 to 0.15. Most of the violet is the page's plum ground round
    the stage: under the hand, and at the window's sides where its shape is not the design box's. The kept style's
    composed screens drew the act's ground to every edge.
- **`words.cold-read-list` (advisory)** waited on the cold read at the gate. It ran last, in two runs (120 lines,
  then 98), with claude-opus, codex and claude-sonnet seated on their calibration. After the cold read the check
  (`--check words.cold-read-list`) lists 142 lines for the fixer, from 231 on the route:
  - 78 lines that two or three readers would cut. Most are tooltips that repeat the control's name ("Play Brace",
    "Take Cowcatcher", "Buy Hot Box for 50").
  - 51 lines that do not read cold. Among them: "Second Berth" and the Berth's words, an intent's "1 Strength on
    itself", "End turn and highball", "Model" for the Town's builds, and "Ahead", "Alongside", "Aboard" with no word
    of whose.
  - 13 lines that fail by rule for a word of the trade: "scrip" in the bar's money, and the place names Tally Point,
    Hornswoggle Siding, Brand Crossing and Cud Junction. B5.22 keeps the trade's talk in place names, so the fixer
    should weigh those against the rule rather than rename the places.
  - None of the listed lines is one I wrote.
  - The readers' answers are committed in checkpoint `a7c251fd7` (`yard/games/last-train/readers/`).

## The art handoff (LN371, LN374, LN375)

`run/art-handoff.md` and `run/art-handoff.json` were written from the lane's content after the look unit.

- 211 keys: 189 with a final, and 22 with none, each with words. No final is left without a key (the architect's
  handoff had 51).
- Since the architect's handoff:
  - 55 keys added: the 48 car pictures of Codex's pass, the two dead cars, the three logos and the two seam panels.
  - None dropped. 40 reworded.
  - The look unit's report lists the 17 repaints the new words ask of Codex: the Devil's coat, no rose in Act 1, four
    card pictures that show their car, and the semaphore's band.
- This stage painted no picture.

## The stage sample (LN328, LN330, LN342, LN368)

`run/results/T7/r1/p0/stage-sample.json` was written again from the joined client.

- It holds the layout at 1440 by 900 and at 1024 by 768: the engine, `car:<n>` as `car_empty` or `car_<slug>`, the
  caboose, Daisy as `player`, and the foe. It also holds a turn of four steps.
- The tool still finds no multi-target or multi-hit action in the first fight (ask `T7-sample-reach`).
- `run/results/T7/r1/p0/stage-sample-early-slice.json`, beside it, has both. It also has a fight with a foe in each
  place, and a turn of lays.
- No Theatre commit is named in the stage note, so the renderer slot in `client/art.tsx` stays open on the 2D stage.
  The note to Codex has not changed since 2026-12-14.

## The playable build (LN386)

- The early slice's build, played through Act 1, stays served and named as the way to play until this stage's end
  leaves its stop copy (the architect's report). Nothing in this stage stopped it.
- This stage's build plays from the title to an ending by mouse: `play.spec` passed it, alone, on `81b5511ee`.
  To serve it from the lane: `pnpm yard play --game last-train --build --port 0`, from `yard/`.
- Every server and browser I started is closed.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A hand card is played by a drop or by Enter, never by a press or a touch | Keep the early slice's press, and ask the harness to exempt the game from the hand and drag specs | The owner asked Codex for deliberate drops (`combo-plan.md`); the template since `fd5b9463e`; `hand.spec` and `drag.spec` | Drop `keyboardOnly` from `PlayButton` in `client/fight.tsx`, and give a one-play card a click in `client/gestures.tsx` |
| 2 | A card with no target is played wherever the stage takes it, a foe's place included; the gesture aims at a clear box at the stage's left | Only the open stage takes it | The client template's rule; the stage's middle holds a flatcar, where a drop lays the card | `dropKey` and `stageAim` in `client/table.tsx` |
| 3 | The gauge's needle is a turned layer | Ask the harness to compare later replays only | The probe: the first replay differs, the rest match, with the markup the same | `Gauge` in `client/fight.tsx` |
| 4 | Cowcatcher's 1.08 px is left to the harness's ask | Widen the hand's face at 1024 by 768 | The fight unit's measure; the architect's plan | Answer `T7-name-slack`, or widen the hand in `client/layout.tsx` |
| 5 | The art.screens hues and busyness go to the band round, with the probes' cause | Repaint the page's ground round the stage now | Another round of both loops costs about two hours at this load; the band's lever is the page's plum ground, which every page draws (pages unit, decision 6) | The skin's `ground` and the fight's band |

## Late notes

I read the file at the start, at each append to my notes, and before this report: 56 rows, LN209 to LN387, unchanged.
The result lists each row.

## Open

- `art.screens` (band): the hues of the fights of Acts 1 and 3, the figure band's busyness at 1280 and wider, the
  intro's scenes, and the water tower's page at 1920 and 2560.
- `screen.clipping` (gate): Cowcatcher at 1024 by 768 waits on `T7-name-slack`.
- The input loop's `start.spec` and `wide-card.spec` wait on `T7-early-hero-entry` and `T7-early-chip-text`.
- The stage sample's multi-target and multi-hit beats wait on `T7-sample-reach`.
- Three client tests skip until `T7-car-words` and `T7-ear-tag-words` land (gameplay).

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768.
- Codex's repaints and the 22 pictures with no final (the handoff).
- The other early asks the architect filed, each waiting on its lane.
- The trunk merge and the stop copy: the stage's end.
