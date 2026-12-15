# T7 r1 p0: fixer

Stage T7 (the slice) of `only-skating`, round 1. Lane: graphics, branch `yard/only-skating/T7`, from df9abd44e. Paths
are from the lane's root; `client/` is `yard/games/only-skating/client/`. Nothing is committed: the stage's end commits.

**In one line.** The verifier's findings 1, 2, 4 to 6, 8 to 10 and 12 are fixed, each with a test. Finding 7 is fixed
in the client's own words. The input loop is green: the stage contract's cause was in what this client draws over the
stage. The gate fails only on `screen.glyphs`, the harness's on/off chips (ask `T7-onoff-count`). Finding 11 stays
open, because the gate requires the control it asks to change.

## Fixed

| Finding | Cause | Fix | Test (fails without the fix) |
|---|---|---|---|
| 1. Wide foes run off the stage; the Bailiff over the wagon's wheel | `table.tsx layoutOf` placed foes by height alone, in equal slots | Each foe stands in a room as wide as its drawing, read from `client/spans.ts`. The spans are measured off each idle drawing the way the 2D stage measures it, by `art/spans/measure.mjs`. A fight too wide for its part draws the whole cast smaller by one share, Scuff too. Its tallest never goes below 0.22 of the box. A swarm that calls its brood stands close. | `test/seen.test.tsx` "the fight's layout": every room of the pack, each boss beside a Bailiff, two Greedyguts, at every grid size; crowds stay inside the window; every figure has a span and each painted span matches its file |
| 2. The composed home is a bare page | No view drew `ART.home`, Wheels or Velvet | `views.tsx Home`: the run's opening stash (`opening` reward) stands on the stash plate's dark ground, with Wheels standing at the left and Velvet sitting at the right, each a kept final | `seen.test.tsx` "the opening stash" |
| 4. The input loop's stage contract fails | The client's. Replays 1 to 3 are pixel-equal without Playwright's trace. With trace on, as the spec runs, replay 1 differs from 2 and 3 from frame 24 at three edge pixels: plate e1's health bar and the line's edges. The plates and the line changed what they were composited with during the first replay and kept it. | The plates and the line stand on their own layers from the first frame (`fight.tsx OWN_LAYER`, the line's `willChange`). A scratch probe with trace on is equal 3 of 3. | `packages/shell/gfx/input/stage-contract.spec.ts` "a replay draws the same twice" (failed in 3 of 3 loop runs before, passes after); `seen.test.tsx` "the parts drawn over the stage" |
| 5, 6, 8. Breaks the suite let through | No test held them | One test per break; each break below, applied to the client, fails its test (scratch mutation runner) | M03, M10, M16, M18, M19, M20, M21, M22, M24, M27, M29, M30, M31, M39, M45, M46: `seen.test.tsx`; M41: `beats.test.tsx` "of a 540"; M49, M50: `ahead.test.tsx` "ringed twice"; M52: `words.test.tsx` HARD |
| 7. The cold read's list | Partly the client's words | The client's own words mended (below). The pack's and the bible's words are asked of gameplay (`T7-cold-words`). The check's conflicts with B5.4 and B5.22 are asked of the harness (`T7-tip-cut`). | M52 above; the chip lines by `seen.test.tsx` and the suite's facts tests |
| 10. Stand-ins that read as no trope | The Unbending held its bell hammer head up over its helm, which read as a lampshade, and the Captain's helm ran past the top of its box. The Pay Wagon was a box on wheels. Nine more stand-ins held a prop past the side of their box, so the stage drew it cut off. | The Unbending stand-in follows the painted `char.unbending`: a bell helm with no face, a tabard over plate, knee cops, and the hammer planted head down, inside its box. LN281's cues stay off. The Pay Wagon is the Levy's war wagon: two pennants, a smoking stack, an iron ram and chained pay chests. A person's box is 220 wide (`PERSON_W`), and the Mummer holds his slapstick in. | `art/spans/measure.mjs` fails on any drawing that its own box cuts. It failed on the Captain's helm and ten foes' props, and passes now. The client suite fails a figure whose span is missing. Whether a stand-in reads as its trope is the lookers' to judge. |
| 12. The run page | The map page was a fixed 1600 by 1000 picture sliced to the page's shape, so a wide page (the map over the offer) lost its skyline and a squat Act 1 skyline read as houses. A Shop not yet open was drawn in her rose. | The map page is drawn at the page's own size (`standins.tsx mapPage`, `art.tsx standIn`) with its sky band `MAP_SKY`. Act 1's place is the cathedral city (`cathedralCity`): slender spires with verdigris needles, the cathedral's towers either side of a rose window, bell towers, the wall. The Shop's wheel is rose only while open (`grid.tsx StopFace`). | `ahead.test.tsx` "draws a Shop's wheel in her rose only while it is open now" |

The words mended in the client (cold read, found 7):
- The chips' lines no longer repeat the name the chip says first: "Winded. Winded: ..." became "Winded. You draw one card fewer this turn.", and the same for the status notes (`table.tsx noteLine`).
- The debt chip, the Bailiff's and a gift's chip and the seized chip are said as a person says them.
- A multi-hit reads "2 damage, twice" ("2 hits of 2" before). A mend reads "heals itself for 5".
- A landing's tooltip reads "Land on Trooper 1: 16 damage". A trick chip reads "Boneless: adds 4 to the line".
- Hold and Ridden say their count once ("Hold: 1", not "Hold 1: 1"). The spot is "This fight's spot: a gap", with what a spot is.
- A gift's price reads "+1 debt". A part for sale reads its name and price apart. The ending says "You won" or "You lost".
- HARD reads "You start with a Pebble card in your deck. It does nothing and can't be removed."

## Not changed, and why

- **Found 3, `screen.glyphs`** (75 faults, every one an on/off chip the shell draws by its glyph alone: Winded, Grabbed,
  Roped, Whistled, Rattled, Slowed, a Bailiff's gift). The walker reads such a chip's count as missing. Drawing a "1"
  would pass the gate and say nothing true (the verifier's M33). Ask `T7-onoff-count`.
- **Found 11, the sticker during a landing's replay.** I drew it from the page's turn, as the line beside it. The gate's
  `screen.pending-choice` then failed 110 times: mid-replay the page's key is not legal now, so the sticker stood
  disabled with no reason on screen. The shell lets a press during a replay act on the newest state, so the sticker must
  be the newest turn's control. It is again, and `seen.test.tsx` holds it. What remains is about half a second of "End
  turn" beside a line still drawn open.
- **"Ride on".** The cold read flags it (2 of 3). It is the game's verb: the engine's name for the end, the glossary's
  word and the glyph's title. It is also the line's own choice beside landing. I kept it (decisions).
- **The 96 "would cut" entries on tooltips** that B5.4 requires, and the nine names and keywords failing the period rule,
  are the check's to settle (ask `T7-tip-cut`). VOICE.md tells T7 to take off its list a word it puts on a control. That
  is an amendment by checkpoint, and this seat does not commit.

## The loops and the gate, on the final client

- `pnpm gfx --game only-skating`: green. 136 frames and 152 pictures, none failing; facts at five sizes; 26 of 26
  plants shown.
- `pnpm gfx:input --game only-skating`: green. 43 pass and 15 are skipped. `stage-contract.spec.ts` "a replay draws the
  same twice" now passes; before the fix it failed on 3 of 3 loop runs here, at frame 0 and at frame 24.
- Client suite: 19 files, 158 tests, all pass (136 before).
- The game's own tests: 486 pass and 2 fail, as on the base (`test/words.test.ts`, ask `T7-lookalike-fixture`).
- `pnpm yard check --stage T7 --game only-skating`: every gate passes but `screen.glyphs` (75 faults, all on/off chips;
  ask `T7-onoff-count`). `screen.pending-choice` passes again (see found 11). `art.screens` examines nothing under
  `yard check`, since the stage gate files which build the screens are of. `words.cold-read-list` (advisory): see below.
- The cold read (`node harness/readers/stage.ts --game only-skating --question words`, three runs, 945 answers on
  file): `words.cold-read-list` now lists 176 entries, where it listed 187. Of those, 100 are "would cut" on tooltips
  B5.4 requires and 8 fail the period rule on names (both ask `T7-tip-cut`). The 68 that do not read cold are mostly the
  pack's and the bible's words (ask `T7-cold-words`): the ends' names ("Land on The Pay Wagon for 28"), the foes' acts,
  the parts' texts and the scenes' lines. The client's own lines still on the list are the debt and gift chips' longer
  sentences and "This fight's spot: a gap".
- The home at 1024 by 768 (the screens tool, `--tag compose:home`, a proof in my scratch): figure band 9.7%, under the
  accepted screens' busy line of 12.1% (LN314 finding 5). Its hues are 3.59, under the accepted screens' least of 3.83:
  the stash's cobalt plate leads with 55% of the saturated pixels. `art.screens` reads this at the stage gate.
- Scratch probes and logs (my scratch, not the lane): the stage-contract probe with and without the trace, the
  mutation runner over 25 breaks, and each loop's log.

## For Codex (LN329, LN331, LN343, LN369, LN372)

- No picture painted, no picture batch. The art handoff was written again (`run/results/T7/r1/p0/fixer-handoff/art-handoff.json`,
  `.md`). The content did not change: 208 keys, 33 with a final, nothing added, dropped, renamed or reworded.
- `RENDERER` stays null. The stage handoff file names no commit for this game.
- The layout changed (foes' rooms by their spans, the cast scaled in a wide fight), so the stage sample is written again:
  `run/results/T7/r1/p0/fixer-handoff/stage-sample.json`. It has the layout at 1440 by 900 and 1024 by 768 (four
  figures each) and the whole turn of four steps. The multi-target and multi-hit action is "Land on Trooper 1 for 16".
  The swarm's own multi-hit sample (`stage-sample-swarm.json`) was not made again. It needs the scratch wrapper until
  ask `T7-sample-from` is answered.
- Beats and poses are unchanged. What the 3D stage needs beyond them is as the integrator listed.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A fight too wide for its part draws the whole cast smaller by one share, Scuff too | Shrink only the foes, or let them overlap | Each party keeps its scale of her (a Greedygut half again her height); two Greedyguts at 1440 by 900 stand whole at 0.78 | `table.tsx layoutOf` `k` |
| A swarm's heaps may stand close once the cast is at its least size | Shrink a swarm further | The Teeming calls its brood in; at 0.22 of the box the tallest still clears `screen.figure-size` | `LEAST_TALLEST`; the swarm rule in `seen.test.tsx` |
| The sticker stays the newest turn's control during a replay | Draw it from the page's turn | `screen.pending-choice`, 110 faults when drawn from the page's turn | `fight.tsx` Sticker's `turn` |
| "Ride on" kept on the sticker | "End turn" with a second line | It is the end's name in the engine, glossary and glyph; the readers were 2 of 3 | `line.tsx Sticker` label |
| A person stand-in's box is 220 wide, not 160 | Redraw each prop shorter | Ten props were cut by the box; widening keeps every drawing and changes no figure's height | `standins.tsx PERSON_W` |
| The Act 1 skyline is drawn in code, not painted | Wait for Codex | LN372: no picture batch at T7; the stand-in must still read as the city (LN314 finding 3) | `standins.tsx cathedralCity` |

## Asks filed

- `T7-cold-words` to gameplay: the pack's and the bible's words the cold read listed.
- `T7-tip-cut` to harness: the cold read against B5.4's tooltips, B5.22's names, and the shell's own words.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added. How each is
taken is in my result.

## Done and open

**Done.**
- Findings 1, 2, 4, 5, 6, 8, 9, 10 and 12 are fixed. Each break the verifier named is now caught by a test.
- Found 7: the client's own words are mended. The rest is asked of gameplay and the harness.
- The drawing and input loops are green on one build. The gate fails only on `screen.glyphs`.
- The art handoff and the stage sample are written again. The cold read has run.

**Open**, worst first:
- `screen.glyphs` (gate): 75 on/off chips that the walker reads as missing a count (ask `T7-onoff-count`).
- The home's hues at 1024 by 768 sit under the accepted screens' least (`art.screens`, a band read at the stage gate).
- Found 11: the sticker says "End turn" for about half a second beside a line the landing's replay still draws open.
  The control must stay live (`screen.pending-choice`).
- `words.cold-read-list` (advisory): 176 entries, asked of gameplay (`T7-cold-words`) and of the harness (`T7-tip-cut`).

On the base, unchanged: `test/words.test.ts` fails its two `page.look-alike` tests (ask `T7-lookalike-fixture`, to
gameplay).
