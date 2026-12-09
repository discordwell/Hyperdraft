# T7 r1 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`), from
7737df31d. The changes are uncommitted, for the stage's end. Paths are from the lane's `yard/` folder unless they start
with `art-runs/`.

**In one line.** Every finding of the verifier is fixed in the client or filed as an ask. Each of the 18 breaks that
passed every test, loop and check now fails a client test. Every gate of the stage passes on one build. `art.screens`
(band) is down from 16 failing screens to 10.

## The build to play

From the lane's `yard/` folder, after `pnpm client:build --game delve` (the loops below built it):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding (verifier) | Fix | Test (fails without the fix) |
|---|---|---|
| 1. 18 breaks passed everything | No code was wrong. Each break now has a client test. `fight.tsx`: the drop's handling is `dropper`, so a test can call it. | See "The breaks" |
| 2. The names test missed "Follow The Bread Store" and "Let the day pass" | The pattern ignores case and looks for "follow". A lead's name must be its title. The way on must not use the first game's words. | `engine.test.tsx` "names every action of a run…", "names a lead by its title, and the way on in this game's words" |
| 3. The told arrival stood half off the window, over the last foe | `table.tsx` `fightLayout`: each told arrival stands inside the rim and inside the window. Each later one stands a step toward the light, and all of them are narrower the more there are. The rim is at least 110 px wide (`RIM_MIN`). | `fight.test.tsx` "stands inside the rim and the window at <size>, one, two or three of them" (5 sizes) |
| 5. A Work took 3 to 6 s to replay | `beats.tsx` `HOLD`: a fire that strikes holds 100 ms, so Wren's wind-up sets its length. Other holds are shorter too: fire 200, wall 160, dig 240, ring 160, told 300. | `beats.test.tsx` "holds a fire that strikes no longer than Wren's wind-up" |
| 6. The front mark read as the letter K | `glyphs.tsx` `front`: a pennant in the strike's madder rose. | `look.test.tsx` "draws each of a foe's marks with an ink of its own beside the keyline, so none reads as a letter" |
| 7. Two ores on the bar differed only by outline | `glyphs.tsx` `ore` reads `--ore-fill` and `--ore-vein`. `bar.tsx` `OreCount` fills each nugget with its metal's ink and gives it paper veins. | `rendered.test.tsx` "fills each metal's nugget with that metal's ink" |
| 4. Two-line card titles lose the tops of their capitals at 1024 | The cut is in the shell's `Card`: ask `T7-card-name-ink`. | (harness) |
| 8. The play server's first page chooses between two workshop names | Asks `T7-play-chooser` (harness) and `T7-variant-titles` (gameplay) | (asks) |
| Integrator's 1: the course made the figure band busy | `course.tsx` `laidFace`: a card laid on the course shows its glyph in the picture window. The hand still shows the picture. | `rendered.test.tsx` "draws a laid card with its glyph in its window, and the same card in the hand with its picture" |

I checked each fix by taking it back alone in a scratch copy, with every other file as the lane has it. Each time, its
test failed (`scratchpad/fx/tools/unfix.sh`).

## The breaks

I re-ran the verifier's 52 breaks (`v/mutate.py`) against the client as it stands now, with only the client's tests
(`scratchpad/fx/tools/breaks.py`; results in `scratchpad/fx/breaks-final.json`). **48 of 52 are caught.** Before, 24
were caught.

- All 18 that passed every test, loop and check are now caught:
  - In `engine.test.tsx`: M03 (opening; the test counts every fight a run enters), M04 (lift), M10 (a lay the course
    refuses is refused by its key), M11 (a Work is never undone), M15 (each card's width is what its own words say),
    M08, M51 and M52 (names).
  - In `fight.test.tsx`: M20 (the front mark), M26, M27 and M28 (statuses and their words), M30 (a foe in the dark is
    drawn dark), M46 (the lost-move chip), M31 and M50 (a drop lays the card or says why), M32 (W, through
    `views.keys`).
  - In `rendered.test.tsx` (new): the shell's own `Page` renders delve's pages to markup. It covers M27 and M28 (each
    status under its owner, with its note), M20, M41 (ore on the bar), M42 (the ending's way back), M04, M33 and M34 (Work
    and the lift as controls with legal keys), M44 (the after tag), and M39 and M40 (the reward with its forge).
- Still missed: M07 and M48, which the verifier also found equivalent (delve's fight has no inner action and no pending
  choice). M49 is the no-op control. M45 is held by `start.spec`.
- The client's tests: 109 pass (80 before). `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

## The loops and the gate, on one build

- `pnpm gfx --game delve`: the typechecks, the shell's tests and the build pass. All 49 frames pass (61 pictures, 0
  failing). The facts read 245 pages. It fails only because 6 of 16 plants are shown: the other 10 need a pending choice
  (ask `T7-plants-no-choice`, as before).
- `YARD_GFX_PORT=4951 pnpm gfx:input --game delve`: the resize sweep passes on all six page kinds, and 10 specs pass.
  `play.spec` part one fails at the OFF step (`T7-play-off-still`, as before).
- `node games/delve/art/screens.ts`: 20 screens into `art-runs/yard-delve/final/print/screens/`, from the same build.
- `pnpm yard check --stage T7 --game delve` (verdicts to a scratch runs folder): every gate passes, and so does every
  advisory. `art.screens` (band) fails on 10 of 20 screens (16 before).

Figure band with laid cards drawing glyphs, before and after (the line in brackets):

| Screen | 1024 (12.1) | 1280 (11.4) | 1440 (11.2) | 1920 (10.5) | 2560 (10.7) |
|---|---|---|---|---|---|
| Fell | 13.0 → 11.8 | 10.9 → 10.1 | 10.1 → 9.0 | 9.8 → 8.9 | 9.9 → 9.0 |
| Salt | 17.2 → **14.7** | 14.1 → **12.6** | 13.4 → **11.2** | 12.3 → 10.5 | 12.2 → 10.4 |
| Hall, 6 blocks | 16.3 → **13.8** | 13.4 → **11.8** | 12.7 → 10.6 | 11.6 → 9.8 | 11.5 → 9.7 |

The Hall at 8 blocks has no laid card, so it is unchanged: 3.56 to 3.75 hues, against the least 3.83.

The Work's replay was measured with the shell's `layoutReplay` over 541 Works of 20 greedy runs (dev seeds 1000001 to
1000010 on both difficulties, a 120 ms step-out):
- before: p10 2.54 s, median 4.27 s, p90 5.47 s;
- after: p10 2.36 s, median 3.96 s, p90 5.08 s.

Of the rest, the hits take about 1.07 s a Work and the card flights about 0.98 s. Both use the shell's timing.

## Asks filed

- `T7-card-name-ink` (harness): the shell's `Card` cuts the ink of a two-line title, and its fit test does not see the
  cut.
- `T7-play-chooser` (harness): the play server's `/` should open the default variant when a game is not in tuning.
- `T7-variant-titles` (gameplay): the titles "As decided" and "Ring and a half" are workshop words a player sees.
- `T7-screen-truth` (harness): wanted, facts that carry each figure's statuses and intent from the observation, and a
  check that every drawn control's key is legal.
- `T7-play-loses-first` (harness): `play.spec` still fails after `T7-play-off-still` lands. Its policy loses Wolves at
  the Fold.

The two asks this stage had to close, `T3-course-screen` and `T3-course-screen-r2`, were closed by the integrator. No
ask to graphics is open.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A laid card shows its glyph in its window, not its picture | Keep the picture on the course | 11 busy faults became 5. The hand keeps every picture. | `course.tsx` `laidFace`: return the face unchanged |
| A fire that strikes holds 100 ms, and the other course holds are shorter | Keep 280 ms a fire, or leave pacing to the lookers | Median Work 4.27 s → 3.96 s. Two thirds of the rest is the shell's timing. | `HOLD` in `beats.tsx` |
| The front mark is a rose pennant | Another shape that is no letter | Glyph sheets at 96, 18 and 13 px on paper and on the bar | `front` in `glyphs.tsx` |
| Each ore nugget is filled with its metal's ink | Outline only | Bluesilver azure, salt-iron rose-light, roots-metal gem-light | `OreCount` in `bar.tsx` |
| A told arrival fits inside the rim (at least 110 px wide), at the window's edge | Twice the rim, centred on it | It ran past the window at every size. Foes' places shrink 4% at 1024. | `RIM_MIN` and the `waiting` block in `table.tsx` |
| The cut titles are an ask, not a change to delve's hand | Wider hand cards at 1024 | The cut is the name span's line box in the shell's `Card`. Every shell game shares it. | Widen `card.w` in `fightLayout` |

## Open

1. **`art.screens` (band) fails 10 of 20 screens** (worst 2).
   - The Salt (1024, 1280, and 1440 by a rounding) and the Hall at 6 blocks (1024, 1280) are still over the busy line. Most of what remains is the
     figures' own patterns and the plates, read at an upscale of 1.6 to 1.9.
   - The Hall at 8 blocks holds 3.56 to 3.75 hues. It has no laid card and is led by blue (44% to 47%).
   - Figures still lose their outline on the Fell: the touching wolves, the dark wolf and Wren at the larger sizes.
   - These are the band round's. A delve change that might help: an ink other than blue for Work or for the uncommon
     frame.
2. **`pnpm gfx` stays red** on the 10 plants that need a pending choice (`T7-plants-no-choice`) (worst 2).
3. **`pnpm gfx:input` stays red** on `play.spec`'s OFF step (`T7-play-off-still`) (worst 2). Once that lands, it fails
   again on the lost first fight (`T7-play-loses-first`).
4. **Card titles cut at 1024** until `T7-card-name-ink` lands (worst 2).
5. **A Work still takes about 4 s at Normal** (worst 1). Fast halves it, and a press skips it. The lookers judge whether
   it drags.
6. **The card face is a line of small glyphs** (worst 1). This is the integrator's finding 4. The lookers judge whether
   a first-timer reads it.
7. **No person has played the slice by mouse at the two sizes** (worst 1). That is the lookers' job.

## Left

- The client's tests run in no loop (`T7-client-tests`), and the client's test project has no typecheck
  (`T7-delve-typecheck`). They are the harness's.
- The run layer as the story has it is A1's (LN28). The forge offer's names and the rule id in `canPlay` are A1's too
  (LN36).
- 12 foes are still stand-ins, for G1 (LN22). The intro's readers are G4's.
- The chassis's narration ("Pick+", "HP"): `T4-tier-word` and `T5-chassis-text`.
- The Fell's first fight swings all or nothing for a naive player. Sizing it is A3's (LN30, LN32).

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- Taken:
  - **LN25.** The client keeps both hooks. A new test counts every fight a run enters, from `opening` and the marks.
  - **LN31.** Its checklist now has tests: each card's width on its face, a refused drop saying why, and no first-game
    words in the names. It also had the told arrival on screen and the asks.
  - **LN33.** The intro is unchanged. `screen.text-size` and `screen.hand-veiled` pass.
  - **LN34.** No workshop word in a name. The chooser of workshop names before the game went to asks.
- Not mine: every other row is placed at another stage or is about another game.
