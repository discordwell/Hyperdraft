# T7 r7 p0: fixer

Stage T7 (the slice) of `beast`, round 7, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `5640e3de2`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, probes, shots and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r7/p0/fixer/`.

## In one line

I mended the three lookers' findings at their causes, each with a test, or filed them as asks. I did LN165's two
art items:

- The Counting Man's attack is repainted as a backlit lean, risen to 1.15 of his idle's height.
- The fight rooms the story names have plates of their own. The probe shows the rooms leave the figure band unchanged.

Every gate check passes. `art.screens` is still a band item, for the cause round 4 named, and its hue faults are
gone.

## The build to play, and the loops on it

From `yard/`, run `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`.

The loops and the gate read the build `packages/shell/dist/beast`, with `index.html` `445a5944e12d` (the gate's build id
`1ff4ee04c610`).

- **Client suite.** 11 files, all tests pass in the loop (285 at the first run of this round, against 281 at round 6's
  end). `tsc` is clean on the client and on its tests. `games/beast/art/art.test.ts` passes: 11 tests.
- **`pnpm gfx --game beast`** (`gfx-4.log`): green in 202 s, with 108 frames, facts at five sizes and 26 of 26 plants.
  gfx-1, gfx-2 and gfx-3 were green on the builds before it.
- **`pnpm gfx:input --game beast`** (`gfx-input-5.log`): 43 pass, and 1 fails. The resize sweep passes.
  - The one that fails is the harness's recorded-run spec, `play.spec.ts` "a run recorded as a player's page records
    it". Its policy holds beast's first fight for ever, which is ask T7-record-progress (harness).
  - Over this round it passed in two runs (`gfx-input-1.log` and `gfx-input-4.log`, all 44 green) and failed in four.
    Two of those were alone.
- **The game's rules.** No rule of the pen, no content file and no mechanic changed this round, so I did not run
  `pnpm sim:ends` or the soak tests again.

## The gate

I ran `pnpm yard check --stage T7 --game beast --record` (`gate-5.log`), then the cold read, then
`pnpm yard check --stage T7 --game beast` (`gate-6.log`). The verdicts are in
`yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T7.json`. Nothing blocks.

- **Pass, every gate check.** `page.says-true` (153 claims), `page.every-card-renders` (16,975), `screen.clipping`,
  `screen.tip-every-control`, `screen.words-at-rest-fight`, `screen.map-shows-ahead`, `screen.truth`,
  `screen.harder-way`, `screen.dress`, `screen.figure-size`, `screen.scene-shown`, `screen.resize-sweep`, and the rest.
- **Fail, band: `art.screens`, 36 faults (38 at round 6's end).**
  - The figure band is over the accepted screens' line on all 25 screens, from 10.8% to 18.9%, as at round 6. The
    boss's screens read 0.2 to 0.5 points higher, because his canvas changed with the new attack.
  - No screen is under the hue line now. Round 6 had two, A Thousand Eyes' at 1280. His room's window and doors lift
    the eyes screens from 4.90, 3.68, 4.34, 4.29 and 4.26 hues to 5.30, 3.98, 4.72, 4.71 and 4.73.
  - Eleven painted scenes are under the scenes' hue line, as before.
  - The cause of the band is round 4's (LN151, LN163): the cage bars drawn on caged figures, the plates and the ground.
    This round's probe shows the rooms add nothing to it.
- **Fail, advisory: `words.cold-read-list`, 136 entries (140 at round 6's end).**
  - The cold read is `node harness/readers/stage.ts --game beast --question words`. I ran it five times
    (`coldread-1.log` to `coldread-5.log`). It read all 351 lines with two trusted readers, claude-opus and
    claude-sonnet. Codex and claude-haiku were replaced on the plant. 702 answers are on file.
  - The list holds 73 lines the readers would cut, 38 split, 25 that do not read cold, and none that fail by rule.
    Round 6 had four that failed by rule: "Euclid" and "Keter" in the push chip's tip. They are gone with finding 14.
  - The list is data for the next look round, as LN165 (3) says. It is in `coldread-list.txt`.

## LN165, the round's three items

### 1. The Counting Man's attack: dread without the face

Before any image job I checked that no other batch was running (`pgrep -fl codex_image`). I ran one batch with
`codex_image.py batch -j 3` in my scratch (`cm/`). The prompt is the art table's new pose
(`games/beast/art/tables.ts`, dated LN165):

- He rises to his full height and leans right over the hero, toward screen-left.
- He is lit from behind. His front and face fall into one flat slate shade, with a cool white rim along his hump.
- Two pale points are his eyes.
- One ink-blue hand is raised with its fingers up, counting.

All three images came back, and none failed. I judged them at fight size beside round 6's frame
(`cm/fightsize.png`). I kept the one that holds up three fingers (`cm/lean-all.png`, right).

- The new raw image is `art-runs/yard-beast/raw/gloss/char.boss_1.attack.png`, and its provenance says it was kept.
- Round 6's kept attack (the stare under a V brow) is set aside as `rejected/gloss/char.boss_1.attack.stare.png`.
- The table's `drawnScale` (0.85) stands the attack at 1.15 of his idle's height. That is his size in the frame.
- `pnpm art:finals` changed only `char.boss_1.*` and his manifest row. His canvas went from 873x928 to 834x1027.
- The packet's section 5 says so.
- Test: `games/beast/art/art.test.ts`, "the Counting Man's attack is dreadful by its pose, its height and its light, its
  face lost in shade, its count on its fingers". It replaces round 2's test of the V brow.

### 2. The rooms: the probe first, then rooms of their own

The fights stand on a plate, `bg.cells.hall`, drawn in code by the style's `compose/grounds.py`, and not painted by
the image tool. I drew eleven room plates there, in the Deep Cells' paint. Each keeps the hall's ceiling, frieze,
dado and floor, has one way in, and carries its room's own furniture on the wall above the wall's foot:

- the laundry's dryers
- the boiler room (the Barricade)
- the showers' stalls
- the padded cell's quilted felt
- the isolation room (A Thousand Eyes)
- the room with no door's fire door
- the deep store's crates
- the prize cupboard's shelves
- the gym's wall bars
- the night shift's lockers
- Cell Nine's tally

The client's `ROOMS` (`client/art.tsx`) stands each of those fights in its room. The block's fights keep the hall,
because the story puts them on the block.

**The probe.** I composed one fight frame (A Thousand Eyes, `example-1-scared`, five sizes) twelve times, once over
each plate. The dist's plate file was swapped for each run and then restored. I read each run with the art check's own
`screen.py` (`probe/band-table.txt`).

- **The figure band does not move with any room.** It read the same with every plate at every size: 13.57%, 13.43%,
  12.52%, 12.34% and 12.06%, from 1024 to 2560 wide. Without a room (the hall) and with any room, the band is the same.
  The furniture stands above row 430 of the cover-cropped screen, where the band starts.
- **The whole frame moves.** It moved by -0.6 to +2.0 points (the laundry's dryers are the most).
- **The hues move.** The first gate on the rooms (`gate-1.log`) found six new hue faults. Both composed screens of A
  Thousand Eyes (eyes, caged) stood in the isolation room, and its blank walls had dropped the hues from 4.29 to 3.66
  against the line of 3.83, because the hall's slate doors carry its blues. I gave the isolation room two slate doors,
  a night-blue observation window and the Site's hazard stripes. The eyes screen then read 4.58, 3.62, 4.04, 3.99 and
  3.98 hues, with the band unchanged. The 1280 screen is under the line, as round 6's hall was (3.68).

A fight's stage shows its plate from about a third of its height down, so I then drew the telling furniture below
that line. On the final build, A Thousand Eyes' two screens hold more hues than round 6's in the hall, and neither is
under the line at any size. The band reads as before.

Test: `client/test/look.test.tsx`, "stands each fight in the Deep Cells' hall, or in the room the story names, each a
plate of the style's own". It replaces "stands every fight in the Deep Cells' hall".

### 3. The cold-read list

It is advisory, and I carry it as data (below).

## The lookers' findings

R is looker-rules, S is looker-screen, F is the first-timer. Each test is in the client's `test/` folder.

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | R1, S1, F6 (2): "The The Counting Man runs into the pen" | `namesSaid` put "the" before a name that opens with its own | A name that opens with "The" takes no second one, and the list says it in lower case: "the Counting Man" | fight "names things of one name once, counted, in what the press will do" |
| 2 | F2 (2): the hold named the moths the scare sends in, but not that the pen then bursts | The forecast and the bars tip said the push in the pen now, not the push once they run in | `pushOnceScared`: the push at the next press, the runners' push and the Fright past their nerve added. The forecast says "and the pen pushes 18 against 13 bars: enough to burst it, unless you put up more bars first". The bars tip says it too | the same test |
| 3 | F3, S4 (2, 1): the Rat Swarm took an aimed card on two thirds of it, and its held door covered half | The heap's lowest rat stood right of its box's middle. The shell measures the stage's feet from the lowest alpha, so the heap ran 1.8 of its height left of its feet. The held door was capped at 1.4 of its height | The heap is drawn tight round its box with its lowest rat in the middle (`RATS`). Measured in a browser as the shell measures it: reach given 1.21, drawn 1.23 left and 1.21 right. A drawn figure's door and cage cover its whole reach (`overReach`). A painted figure keeps the cap | fight "stands the rats' heap round its feet, and its held door and cage over the whole of it" |
| 4 | R5 (1): a held moth's plate said "At 8 it runs into the pen" | `frightLine` gave the loose line for any stand | A held thing's plate says "It's in the pen, behind the door." | fight "names things of one name once ..." |
| 5 | S8 (1): a thing past its nerve said "Frighten it to its nerve" on hover | The figure's tip knew loose or held only | `figureLine`: a thing that runs in at the press says "It runs into the pen when you end the turn." | the same test |
| 6 | S8 (1): under the Ceiling, END TURN's name said "hold the door" and its title "the door stays open" | The title was mended in round 5, and the engine's name was not | One function names both (`pressTitle` in `turn.tsx`, read by `discTitle` and the engine's `nameOf`) | fight "titles the play disc with the door as its switch says it ..." |
| 7 | S8 (1): with a card picked, the take-out's tip still said "Pick a card" | The tip was fixed | `takeOutTip`: "Take out Surprise! for 15 prize money" and "Click to take Surprise! out of your deck for good, or pick another card first." | run-pages "keeps the take-out's place once a card is out ..." |
| 8 | S2 (1): a burst with no calm in it showed the pen from before the burst for about 1.3 s | `burstLetOut` read only things in the pen before the press. In the Tenant the moth ran in and burst it | A thing that runs in at the bursting press counts too | fight "reads a burst's pen as the press leaves it ..." |
| 9 | S3 (1): at 1024, Hold the Door's narrow face and spine showed "5" alone, and Room for One More's chips wrapped over its glyph | `cardNumbers` dropped the still. Three chips at full size are wider than a narrow face | The still is a glyph of its own, as Duck's calm is. Chips that do not fit one row at full size are drawn small (`narrowChipsSmall`, with Loud's `small`) | fight "shows on a narrow hand card the numbers its rules print ..." |
| 10 | S5 (1): the act's close drew its lines and CONTINUE, and its picture came about 125 ms later | The shell's `Art` sets an `<img>` with no decode first, and nothing called `preloadArt` | The fight decodes the story's painted pictures as it opens (`warmPictures`, `STORY_URLS`). The ending's window and a row's scene wait for their picture | fight "draws a scene's panel only once its picture is decoded, never its lines over an empty panel" |
| 11 | S7 (1): "Unknown" was seventh in the key, then third | A hidden stop and a stood-on Unknown room are two kinds under one word, ranked by kind | The key ranks a line by the first kind of its word or its mark | run-pages "names each mark on the plan once in the key ..." |
| 12 | F8 (1): the map's corridors ran together where they crossed, so a fight read as leading to the Rest above it | Every corridor's print was drawn under every corridor's tint | Each corridor is drawn whole in turn over a margin of the sheet's paper, and the shut ones first, so a crossing reads as one passing over the other | run-pages "draws each corridor whole in turn over a margin of paper ..." |
| 13 | S9 (1): with NAMES on at 1024, "DISCARD" pushed its count under the first hand card's ring | The name stood under the glyph alone, so it widened the glyph's column and pushed the count right | The name stands under the glyph and the count together | fight "names every glyph of the pen ... when the NAMES setting is on ..." |
| 14 | F7 (1): the push chip's tip was titled "Safe", which reads as harmless | The tip took the class word | It is titled "Push: 6", and its line says "While you hold the door, it rattles 1 bar off each turn." No class word stays in it: the cold read failed "Euclid" and "Keter" there by rule (B5.22), as it had in the title | fight "says on a thing's plate and push the Fright Indoor Voice lands ..." |
| 15 | F10 (1): "rattle" and "knock off" named one thing | The plates said "knocks off" and the card said "Nothing rattles" | Every line says rattle: the class line, the door's tip, the forecast, the bars tip, the days tip and the held chip | fight "says a held thing rattles bars off, in every line that tells it ..." |
| 16 | F9 (1): Dead Air let its neighbour show through it in a fan | It was faded by `opacity: 0.55` | It is faded by a filter, washed out and grey, and is never see-through (`DEAD_FADE`) | fight "draws a card that can never be played faded ..." |
| 17 | S10, F11 (1): the row-6 picture held no things crowding round the shut locker, which stood behind his head | The stand-in drew the lockers and him at a hashed place | Two painted moths and the drain's hands crowd round the end locker (`CROWD`), and he stands left of the row | look "draws in a scene's stand-in what its lines name ..." |
| 18 | R4, S, F12, LN165 (1): every fight room was the one corridor | See LN165 (2) | Rooms of their own | look "stands each fight in the Deep Cells' hall, or in the room the story names ..." |
| 19 | R3, S, F12, LN165, LN28 (1): the Counting Man's attack read cross | See LN165 (1) | The backlit lean | art "the Counting Man's attack is dreadful by its pose ..." |

These were not mended in the lane:

- **S6 (1): at lively motion, guards that hit in turn walk into one clump.** The shell's stage director does this. Filed
  as ask **T7-step-clump** (harness).
- **S11 (1): one-line titles sit flush left and two-line titles centred, and the shop's deck row flips between them.**
  The shell's card face does this. Filed as ask **T7-title-align** (harness). The row-6 caption's lone "it." at 1280 is
  the class of ask T7-caption-wrap.
- **R2 (2): Duck can leave the deck at Nan's hatch.** Core's `removable` is gameplay's. Ask T7-keep-answer is still open.
- **R6, F12, LN26 (1): the fight reads as a game with counters more than as a video.** I added nothing this round.
  Owner row L74 forbids a timer, and packet section 2 forbids a knob, a scrubber or a time. Round 6's likes, chapters
  and channel mark stand.
- **Waiting on open asks:**
  - R7: T7-lost-cells.
  - R8: T7-close-true, T5-gus-early, T5-room-story.
  - F1: T7-rest-seen.
  - F4: T5-card-now, T7-act1-wall.
  - F5: T7-act1-wall and LN44's tuning (A2).
- **R9, R10 (1): tuning for the plan's and A2's owners.** An act with no shop, and the Barricade's dead turns on Hard.

## Asks filed

To the harness: **T7-step-clump**, **T7-title-align**.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Of three backlit leans I kept the one that holds up three fingers, at 1.15 of his idle's height | The one with the bigger lean and four fingers; or his idle's height | `cm/fightsize.png` beside round 6's frame: three fingers read as counting; the boss screen has room over him for 1.15 | Swap `raw/gloss/char.boss_1.attack.png` for `cm/cm.attack.lean1.png`, or change the `drawnScale` ratio in `art/tables.ts` |
| 2 | The rooms are plates drawn in code in the style's `grounds.py`, as the hall is | Paint them with the image tool | The packet draws every ground in code (section 6 and the art table's `drawn`), and the probe shows any room leaves the figure band as it was | Paint `bg.cells.<room>` and keep the client's `ROOMS` |
| 3 | Eleven fights have rooms of their own, and the fights on the block keep the hall | A room for every fight | The story's openings put the moths, the guards, the drain, the chairs, the coat rack and the Hall Monitor on the block or down it | `ROOMS` in `client/art.tsx` |
| 4 | The isolation room has two slate doors, an observation window and hazard stripes, not blank walls | Blank walls | Blank walls put A Thousand Eyes' screens under the accepted hues (3.66 against 3.83) | `isolation` in `grounds.py` |
| 5 | The hold's forecast says "unless you put up more bars first", and names no calming card | Name Duck too | A deck can lose Duck at Nan's hatch (ask T7-keep-answer); every deck can put up bars | `scareLine` in `client/pen.tsx` |
| 6 | "Rattle" is the one word for a held thing taking bars off | Say "knock off" everywhere, the card's text too | The card, the glossary's `rattle` and the log already say rattle; card words are budgeted | The client's lines in `fight.tsx`, `pen.tsx`, `table.tsx` |
| 7 | A dead card is faded by a filter, washed out and grey, and is never see-through | An opaque backing under the old opacity | The filter keeps the card's own rounded shape opaque | `DEAD_FADE` in `client/fight.tsx` |
| 8 | A scene's panel and the ending's window wait for their picture, and the fight decodes the story's pictures ahead | Show the lines first, and fade the picture in | "Nothing pops in" (the slice's Alive) | `usePictureReady` in `client/views.tsx` |
| 9 | Two painted moths and the drain's hands crowd round the row-6 scene's locker, inlined as the scene's other figures are | Code-drawn stand-ins | The line says "things are crowding round it", and the painted figures are the game's own | `CROWD` in `client/art.tsx` |
| 10 | No change for LN26 this round | A scrubber, a playhead or a time on the picture | Owner row L74 forbids a timer, and packet section 2 forbids a knob, a scrubber or a time, so dress never passes for a control | A dress item in `client/dress.tsx` |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 56 rows each time: LN6 to
LN44, LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161, LN163 and LN165. LN165 was in the file when I
started, though the brief's launch list ends at LN163. No row was added while I worked. The result lists each row.

## Left

- The lookers have not played this build. That is the next look round's work.
- The fights stand in their rooms, but no one has played them in the rooms yet. The isolation room is the only one on a
  composed screen.
- `pnpm sim:ends` and the soak tests were not run, because no rule changed.

## Done and open

Done:

- 19 mends from the three lookers' findings, each with a regression test that fails without it.
- LN165 (1): the Counting Man's attack, repainted as a backlit lean, kept and finished.
- LN165 (2): the probe, then eleven rooms of the Deep Cells. The band reading with and without the rooms is above.
- LN165 (3): the cold-read list, carried as data.
- Two asks filed: T7-step-clump and T7-title-align.
- The packet's sections 5 and 6 updated.
- Both loops, the composed screens, the gate and the cold read, all on the final build.

Open, worst first. Each waits on the ask or band it names, or is this lane's own and small:

- Nan's hatch can take Duck out of a deck, so LN153's means is not in every deck (ask T7-keep-answer).
- A Rest and the travel after it happen off screen (ask T7-rest-seen).
- Act 1 is flat until a wall, the first rewards offer counts the starter does not make, and the last boss does not
  threaten (asks T7-act1-wall and T5-card-now; LN44 is A2's).
- `art.screens`, a band: the figure band is over the accepted screens' line at every size. Round 4 named the cause.
- The harness's recorded-run spec in `pnpm gfx:input` fails in most runs (ask T7-record-progress).
- At lively motion, guards that hit in turn clump together (ask T7-step-clump).
- One-line and two-line card titles are aligned differently (ask T7-title-align).
- The lane's own, each weight 1: the fight still reads more as a game with counters than as a video (LN26); the
  cold-read list (advisory) holds 136 entries.
- The open asks of earlier rounds that the lookers saw again: T7-lost-cells, T7-close-true, T5-gus-early,
  T5-room-story, T7-tenant-moth, T7-cell-nine-line, T7-ruth-cold, T5-nan-take, T5-trophy-leave, T7-hard-healing,
  T7-health-forms, T7-relic-word, T7-pen-source, T7-shaken-count, T7-rarity-pin, T7-narrow-fit, T7-caption-wrap and
  T7-tip-orphan.
