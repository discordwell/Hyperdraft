# Client verification: skin B, the cleared pulp cover

An independent check of `packages/client` in skin B, done on 2026-12-03 by
playing the built site in Chromium through Playwright with clicks, drags and
keys. Nothing was fixed. The yardstick is the owner's words of 2026-12-03,
the maintainer's stage ruling, the composed screens in `art-runs/yard-noir/style/B2/mock/`
and `B/mock/battle_act1.png`, and the newer screens in `style/B3/mock/`.
B3 existed when this started, so its corrected palette is the one the colours
were checked against.

## What was tested

- **Build.** `pnpm client:build` at `3ddb474d`, the last commit that touches
  `packages/client`. The `dist/` was copied out and served under
  `/play/yard-noir/`, so later rebuilds could not change it under the test.
  The art came from `art-runs/yard-noir/final/B` (268 images, the stand-in
  palette), with its `manifest.json`.
- **Run 1, 1440 by 900.** A Regular run, seed 2049679486, from the title to
  the summary. I made the run-level choices: the leads, rewards, Fence (bought
  Applejack, removed a Jab), Rest and Study. Encounter turns used a small
  policy I wrote in `verify-client/b/auto.js`, which acts through the page's
  controls. The first two cases were played by hand with drags, number keys,
  P, E and Enter. The run went through seven cases, including the Big Sal
  elite, and Augie died on day 10 in the Twelve Dollars elite, turn 10, on my
  policy's play. That is 249 actions and 304 screenshots. Room 9 and the lost
  summary were reached by play.
- **Run 2, 1024 by 768.** Seed 815082607, from the title to the start of the
  first elite (Big Sal, day 5): 78 actions.
- **Run 3, 1280 by 720.** Seed 213465348, the first two encounters, both
  played to the end. The second was the Big Sal elite, offered on day 2.
- **The text game.** Every settled screen of the three runs was compared with
  the text game's observation at the same point (`verify-client/b/compare-b.mjs`).
  The browser deals Act 1's cold open from the player's profile (rule 150),
  and `pnpm play --seed` rolls it from the seed, so the comparison feeds
  `verify-client/b/play-cold.ts`. That is the same `--json` loop with the cold
  open named.
- **Fixtures, under `?hooks=1`, for setup only.** These were Pier Nine and the
  Paddy Wagon (the raining scenes), the boss reached from
  `rest-and-walk-the-beat`, the lethal and empty-end guards, the scry and
  choose trays, drawers, inspect, settings, credits and the guided cellar.
- **Measurements.**
  - The stage probe (`window.__yardStage.probe()`) gives the picture's
    rectangle and each figure's feet.
  - `b/lines.py` draws the picture's 40% and 82% lines over screenshots.
  - `b/mirror.py` paints each source pose upright and mirrored at the probe's
    feet and scores both against the screenshot.
  - `b/contrast.py` measures the WCAG ratio of 1,016 text runs against the
    screenshot's own pixels behind them.
  - An overflow scan looks for clipped text on every recorded screen.

Screenshots are in `verify-client/shots-b/<width>/` (gitignored). The ones cited
here are copied to `verify-client/key-b/`. Every path below is relative to
`yard/verify-client/`.

## Verdict

The game on screen is right. 404 settled screens across three runs and
three sizes matched the text game, with 0 mismatches. The look is the
owner's B, with these results:

- **Palette.** Every colour is a token, and the tokens are B3's corrected
  palette exactly.
- **THE CASE.** The words are gone from the band.
- **Rain.** It falls only on the four pictures that are painted wet, and
  never on a card.
- **Pennant and burst.** Both are painted in B's way, with streaks, a ragged
  edge and a dark offset.
- **Figures.** No figure is mirrored.
- **Feet.** Every figure's feet stand on the picture's 82% line.

The worst problems for a first play come from the new stage's tighter rows at
1024 and 1280. Enemy status chips are cut in half, and a three-line intent
hides an enemy's head. Two departures from the maintainer's ruling are
written down in the client README but not resolved:

- At 1440 and 1280, the top 11% and 14% of the picture is off the screen.
- The big enemies stand only 6% taller than Augie.

## Defects, worst first

### 1. Enemy plates cut their status chips in half at 1024 and 1280 (high)

- **Did.** I played Cheap Shot on Big Sal at 1024 by 768, and looked at Goon
  and Big Sal at 1280 by 720 with Shaken on them.
- **Expected.** "BLEEDING 2" and "SHAKEN 2" are readable on the plate under
  the enemy.
- **Happened.**
  - The plate is 48 px tall with `overflow: hidden`, and its content is 57 px
    (`scrollHeight` 57, `clientHeight` 48), so the chip row loses its bottom
    9 px.
  - At 1440 the chips fit.
  - Skin A, loaded on the same save, measures the same 57 against 48. So the
    cause is the shared layout's plate height (54 design px at 1024), not
    skin B's drawing.
- **Evidence.** `key-b/02-1024-status-chip-cut-zoom.png`,
  `key-b/02b-1024-status-chip-cut.png`, `key-b/02c-1024-skinA-same-cut.png`,
  `key-b/01b-1280-goon-headless-zoom.png` (the plate at the bottom).

### 2. A three-line intent covers an enemy's head at 1280 (high)

- **Did.** I fought Big Sal's Back Office at 1280 by 720 to Heat 6.
- **Expected.** The intent hangs over the head (the composed screens put an
  icon and a number above it).
- **Happened.**
  - "Grab: 2 damage and 2 Exposed on you / by then: its Grit 1" wraps to three
    lines and sits over the Goon's face. Only his chin shows.
  - The layout clears the face only for a one-line bubble (README: "An enemy
    is never drawn taller than the room under a one-line intent bubble").
  - Long intents ("Shakedown 22 by then: its Grit 7, your Exposed 1") are
    common at Heat.
- **Evidence.** `key-b/01-1280-intent-covers-goon-head.png`,
  `key-b/01b-1280-goon-headless-zoom.png`.

### 3. The Scene plaque cuts its second line (medium)

- **Did.** I played Sorkin Writes Everything Down at 1440 (run 1) and at 1024
  (run 2).
- **Expected.** The plaque shows what the Scene and the rival do.
- **Happened.** "The runner: 1 Pickpocket arrives and / Advance 1" is cut
  through "Advance 1" at the plaque's bottom edge, at both sizes. The scan
  measured the content 3 px past the box at 1024, on 11 screens. The cut part
  is the rival's advance, the thing a first-time player needs to see.
- **Evidence.** `key-b/03-1440-scene-plaque-cut.png`,
  `key-b/03b-plaque-cut-zoom-1440-1024.png`.

### 4. The PAIRED tab covers card rules text at 1280 (medium)

- **Did.** I held Rough Up, Paired, at 1280 by 720.
- **Happened.** The text wraps "Deal 9 damage. / Apply 1 EXPOSED." and the
  PAIRED tab sits on "...SED.", so the status word reads "EXPOS". Every
  Paired face I saw at 1440 cleared the tab, for example Sucker Punch in
  `key-b/05-1440-40-82-lines-bigsal.png`.
- **Evidence.** `key-b/04-1280-paired-tab-over-text.png`.

### 5. The picture is not whole at 1440 and 1280 (medium; the ruling is not met)

- **Ruling.** "A background is shown whole, behind the whole encounter screen."
- **Measured from the probe.**
  - At 1440 by 900 the picture is 1440 by 810 at y -87, so its top 87 px
    (10.7%) are off the screen.
  - At 1280 by 720 it is at y -99 of 720 design px, which is 13.75% cut.
  - At 1024 by 768 it is whole: y 0, 1024 by 576.
- **Cause.** The client stacks the HP plates and then the hand under the feet.
  The composed screens instead let the hand overlap the picture's lower part
  between the figures, with the HP bars right under the feet. The README lists
  this as a departure. At the two common desktop shapes, the owner does not
  see the whole picture.
- **Evidence.** `key-b/05-1440-40-82-lines-bigsal.png` (the green line is the
  picture's bottom at 723), `key-b/05d-1280-40-82-lines.png`.

### 6. The big enemies are not big (medium-low; ruling)

- **Ruling.** "An enemy stands as tall as the detective unless the story makes
  it small (a rat) or big."
- **Measured.** I fitted the source pose to the screenshot (`b/mirror.py`).
  Big Sal is drawn at 0.88 of the manifest's 0.504, which is 1.06 times
  Augie's height. The Peacoat is drawn at 0.71 of 0.63, also 1.06 times
  Augie. The story makes them 1.2 and 1.5 times his height. At 1024 Big Sal
  is 1.12 times. The README lists this as a departure: the shrink keeps a
  one-line bubble off the face.
- **Evidence.** `key-b/05b-1440-40-82-lines-peacoat.png`, `key-b/17-peacoat.png`.

### 7. Skin A's paper guard shows Block (medium-low; skin leak)

- **Happened.** When the Yard Bull, Goon or Augie has Block, a tall cream
  crescent with an ink edge stands in front of the figure. It is skin A's
  ink-and-paper idiom (`stage/effects.ts` "a tall paper crescent"). Nothing
  like it is in B's screens, which mark Block with a blue shield and a
  number. On the painted stage it reads as a white blade, and the plate's
  "BLOCK 8" already says the same.
- **Evidence.** `key-b/06-guard-crescent.png`, `key-b/06b-guard-crescent-zoom.png`,
  `key-b/01-1280-intent-covers-goon-head.png` (in front of Augie).

### 8. Room 9: Strand's bust floats (low-medium)

- **Happened.** The bust ends in a hard horizontal cut across his chest, at
  about y 365. About 20 px of green wall shows between the cut and the far
  edge of the table at about y 385. He reads as a sticker on the wall, not a
  man at the desk.
- **Evidence.** `key-b/07-room9-bust-floats.png`, `key-b/07b-room9.png`.

### 9. The burst shows "3", not "3/3" (low; for the owner)

- **Owner.** "I like the more stylised End Turn banner and 3/3."
- **Happened.** The burst is B's drawing: a yellow star in a red ring, with a
  red numeral outlined in paper. It shows the energy alone. The README's
  reason holds: the observation has `energy` and no per-turn maximum, and
  screen truth forbids inventing one. This needs an owner or maintainer call,
  for example a core field.
- **Note.** The burst is about 70 px across at 1440. B's is about 112 px at
  the same scale.

### 10. Smaller defects (low)

- **END ANYWAY.** In the first encounter's empty-end guard, the short
  pennant's label sits on the cloth's top edge, not centred. Evidence:
  `key-b/08-end-anyway-label.png`, `key-b/08b-1280-guard-prompt.png`.
- **Rest.** While the morgue panel plays, the REST tile under it already
  reads "Heal 12, to 70 of 70". That is the next state. The run bar still
  says HP 37/70, and the board shows day 7's leads. Evidence:
  `key-b/12-rest-mixed-states.png`.
- **Inspect.** A right-click on an enemy opens the inspect panel over Augie's
  head and shoulders at 1440. Evidence: `key-b/13-inspect-covers-augie.png`.
- **The end-of-turn forecast.** The "AT THE END OF THIS TURN" panel labels
  two rows CASE. The second reads "CASE closes. Nothing acts after it.": a
  label used as the first word of a sentence, which reads oddly in a table. Evidence: `key-b/15-end-of-turn-panel-case-twice.png`.
- **A step's text.** A filled step's onFill text ("When it fills, every
  Jungle Buzzard flees...") overflows its card by 6 px at 1440, so the last
  line's foot is cut. Evidence: `key-b/16-step-onfill-text-bottom.png`.
- **The margin note at 1024.** It covers about 25 px of Augie's back, as the
  README says. Its pencil line also runs through the Ragpicker plate's name.
  Evidence: `key-b/11b-1024-first-encounter.png`.
- **Paper flash.** A hit turns the enemy into a flat cream silhouette. This
  is skin A's paper flash, and in B it reads as a cut-out. Evidence:
  `key-b/18-paper-flash.png`.
- **Red pencil.** The ring around an elite lead's title is a hand-drawn
  yellow ellipse, the one scribble left. It overdraws the first letter
  ("TWELVE"). Evidence: `shots-b/1440/185-rest-mid-1.png`.
- **Art, not client.** The client is right to fall back here.
  - Eight case pictures and the three act plates are missing:
    `chalk_on_the_water_tower`, `the_jungle_under_the_viaduct`,
    `twelve_dollars_and_a_watch`, `coffee_in_the_jungle_act1`,
    `ninth_street_shakedown` and others, plus `bg/act/1` to `3`.
  - Each missing case falls back to the Flats district plate. Chalk on the
    Water Tower, the Jungle and Twelve Dollars therefore all show the title's
    picture.
  - Evidence: `key-b/10c-backgrounds-rain-flags.png`.

## The owner's look, point by point

| Question | Answer | Evidence |
|---|---|---|
| Background whole, heads about 40%, feet about 82% | **Feet: yes.** The probe puts every figure's feet at 0.821 of the picture, at all three sizes, on all 18 probe readings. **Heads: yes.** Augie's hat touches the 40% line at 1440, 1280 and 1024. The upright enemies (Yard Bull, Goon, Pickpocket) are within about 5 px of it, and the hunched ones (Ragpicker, Ragman, Jungle Buzzard) are lower, as painted. Big Sal and the Peacoat reach 0.38 at 1440 and Big Sal 0.365 at 1024. **Whole: no** at 1440 and 1280 (defect 5). | `key-b/05*.png`, `b/probes*.jsonl` |
| Any sprite mirrored | **No.** All 24 probed figure placements score upright: the error is 5 to 20 upright and 43 to 66 mirrored. Augie faces right, and every enemy faces left. | `b/mirror.py` output in `notes-b.md` |
| Any sprite floating | **No** on the stage: the feet are on the line and the floor pool is under them. **Yes** in Room 9 (defect 8). | `key-b/07*.png` |
| Readable backing for every text | **Yes.** No text stands bare on the picture. The ten worst measured runs are in the next table. | `b/texts.jsonl`, `b/contrast.py` |
| END TURN pennant and burst | **The pennant is B's slanted, swallow-tailed cloth**, with streaks, a ragged edge and a dark offset. It is legible in every state seen: ready (red with yellow letters), CLOSE THE CASE, disabled (flat slate with a dashed rule), lethal (yellow with deep red letters), armed ("THIS KILLS YOU. PRESS AGAIN", 18 px) and END ANYWAY (label off-centre, defect 10). **The burst is B's star**, legible from 0 to 3, but shows no "/3" (defect 9). | `key-b/09-lethal-pennant-states.png`, `key-b/11-1440-first-encounter.png`, `shots-b/1440/019-e1-close-mid-1.png` |
| "THE CASE" absent | **Yes.** It is not in the band, title, steps, run bar, scene or side column on any of the 404 screens. Elsewhere the words appear only inside sentences and labels: "nothing goes on the case", CLOSE THE CASE on the pennant, and SPEND ON THE CASE while dragging. The band holds the title panel and the step row. | `b/compare-b.mjs` logs |
| Rain only where it rains, off the cards | **Yes.** The manifest marks four pictures wet: Pier Nine, the Paddy Wagon, the Roofs and Two Drunks. They are exactly the four painted with rain and wet streets. Pier Nine and the Paddy Wagon rain on screen (probe `raining: true`). None of the 16 dry encounter screens probed at the three sizes rains, and the title does not. The rain stops above the hand's slot numbers, and cards and panels are drawn over it. | `key-b/10*.png` |
| Any hatching or scribble | **None on panels, plates, cards, steps or drawers.** The streak texture is on the pennant and burst only, as kept. The one scribble is the red-pencil ellipse (defect 10). | all `key-b/` |
| Skin A leaking through | **Colours: no.** The 10 B3 colours in `skin-b.ts` equal `B3/scripts/compose.py` `NEW` exactly, and the rain is `RAIN_RGB` (236, 232, 220). `grep` finds no colour literal outside `src/shared/theme/`. **Idioms: yes.** The paper guard (defect 7) and the paper flash (defect 10). | `key-b/06*.png` |

### The ten lowest contrasts measured on screen

Each ratio is the CSS text colour against the median of the screenshot's pixels
behind the run, with the glyphs left out.

| # | Text | Size | Backing | Ratio | Evidence |
|---|---|---|---|---|---|
| 1 | END TURN, yellow on the red pennant | 24 px display | the painted cloth, (190, 53, 47) | 3.71 | `shots-b/1440/325-1440-boss-contrast.png` |
| 2 | "attack" type tag | 11 px | pulp red #D2312B | 4.23 | same |
| 3 | Attack card name bars (Jab, Rough Up, Gumshoe, Cheap Shot) | 16 to 18 px | pulp red | 4.23 | same, `shots-b/1024/089-1024-elite-contrast.png` |
| 4 | Study's "+" on an upgraded attack | 18 px | pulp red | 4.23 | `shots-b/1440/330-1440-study-contrast.png` |
| 5 | "habit" type tag | 11 px | green #3D6B45 | 5.26 | `shots-b/1440/329-1440-fence-contrast.png` |
| 6 | Habit card name (Rainy Day Fund) | 18 px | green | 5.26 | same |
| 7 | "skill" type tag | 11 px | slate #3E5268 | 6.82 | same |
| 8 | Waiting step's number and name | 13 to 18 px | slate | 6.82 | `shots-b/1440/325-1440-boss-contrast.png` |
| 9 | Waiting step's text ("Defeat the Ragman") | 12 to 13 px | slate | 6.82 | same |
| 10 | Skill card name bars (Snoop, Case File) | 16 px | slate | 6.82 | `shots-b/1024/089-1024-elite-contrast.png` |

- Rows 2 and 3 fall under 4.5:1 for normal-size text. Row 1 passes the 3:1
  large-text level, and the letters' dark offset helps.
- The burst numeral is red #D2312B on yellow #F2D03C, 3.29 between the two
  tokens. Its paper outline and dark offset carry it. It is an SVG, so it was
  computed from the tokens.

## First-play problems the new look caused

1. **Statuses on enemies.** At 1024 and 1280 they are cut in half (defect 1).
   A first-time player at those sizes cannot read Exposed, Shaken, Bleeding
   or Grit.
2. **A headless enemy at 1280.** A three-line intent covers the head (defect
   2). The longest intents arrive at Heat, which is when they matter.
3. **The rival's advance.** The plaque cuts "Advance 1" (defect 3).
4. **Card text under the PAIRED tab at 1280** (defect 4).
5. **The inspect panel** covers Augie's head (defect 10).
6. **Three different cases look the same.** They share the title's picture,
   because their art is missing (defect 10, art).

No target was unclickable. A click on a plate, a click on a sprite, a drag
onto an enemy and the number keys all hit (shots-b/1440/010, 118, 346 and
the guided cellar). No figure covered a plate. Every card name was readable
on its bar (contrast rows 3, 6 and 10).

## Earlier defects now fixed (seen in play)

These are from `VERIFY-client.md`:

- **Teaching.** Margin notes appear on the first turn, the first board and
  the first reward. The guided cellar points with a pencil line, highlights
  the card and target, and explains each step in words.
- **Aiming.** Left, Right and Enter aim, and the focused plate has a solid
  ring. A click on a sprite plays the card.
- **Prompts on E.** E meets the empty-end prompt and the lethal arm.
- **At 1280.** The 1280 player plate shows "AUGIE HP 70/70" whole.
- **Boss fuse.** The boss's fuse (1 to 9, then H) fits its title block.
- **Plates.** Duplicate enemies are numbered ("SEWER RAT 1, 2, 3"). A dying
  plate reads "0/14", not "?".
- **Zero values.** The words are NOTHING INCOMING, ALL BLOCKED and CASEBOOK
  with no number.

## Tests

All three were run at `3ddb474d` while the balance and art runs shared the
machine.

- **`pnpm typecheck`.** Exit 0, across every package, `tools/art` and the
  tests.
- **`pnpm test`.** 132 files and 2,638 tests: 2,637 passed and 1 failed. The
  failure was `packages/sim/test/fork-meter.test.ts`, "finds no Paired card
  with pairs off", a 5,000 ms timeout on the loaded machine, outside the
  client. Run alone, `fork-meter.test.ts` passed 7 of 7.
- **`YARD_E2E_PORT=4641 pnpm client:e2e`.** The full build and Playwright run:
  69 of 69 passed in 41.9 minutes. That covers the won and the lost Act 1
  runs, every example, the acceptance list (233 lines pass, 0 fail, 70 to
  look at), the faces, the stage (including the rain tests), the skins and
  the sound. The e2e passes and the defects above stand together. Its stage
  test checks feet and the hand's overlap, but not the picture's top, the
  heads, chip clipping, plaque clipping or a bubble over a head.

## How to rerun

From `yard/`:

1. Run `pnpm client:build`. Copy `packages/client/dist` to a folder served as
   `/play/yard-noir/` (I used `python3 -m http.server 4690`).
2. Run `SHOTS=<dir>/ RUNLOG=<file> node verify-client/driver-b.mjs 4691 1440 900`.
   It holds one Chromium page. Send it `verify-client/b/helpers.js`,
   `auto.js`, `enc.js` and `overflow.js` with `verify-client/vc.sh 4691 < file`,
   then drive it with `h.step(key, label, mode)`, `h.autoTurn()`,
   `h.enc(followKey, label)` and `h.saveProbe(label)`.
3. Compare with `COLD=somebodys_been_in_her_room node verify-client/b/compare-b.mjs <seed> verify-client/run-b1.jsonl`.
   The cold open is the profile's: a fresh browser's first run opens
   Somebody's Been in Her Room.
4. Measure with:
   - `python3 -I verify-client/b/lines.py <probes> <shots> <label> out.png`
   - `python3 -I verify-client/b/mirror.py <probes> <shots> packages/client/dist/art/B`
   - `python3 -I verify-client/b/contrast.py verify-client/b/texts.jsonl 40`
