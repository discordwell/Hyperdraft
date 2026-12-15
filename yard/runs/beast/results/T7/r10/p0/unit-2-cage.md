# T7 r10 p0: unit-2-cage

The unit "cage" of the architect's plan (`run/results/T7/r10/p0/architect.md`). Lane: graphics. My paths, both new and
uncommitted:

- `yard/games/beast/client/cage.tsx`
- `yard/games/beast/client/test/cage.test.tsx`

## What it delivers

`cage.tsx` exports the five parts the contract names (`shape.tsx` `CagePlateProps`, `ThingLineProps`, `EndsProps`,
`CageCountsProps`, `DareChipsProps`). Each is typed on the contract's props and on the cage module's own types.

- **`CagePlate`** (T3-cage-screen (1)): bars over push, "6 / 7", all turn (`data-value-of` `bars`, `push`). A short cage
  gets a hazard chip with the `short` glyph and how many bars short (`short`). It is never red. The plate keeps its
  calm paper, and the chip's hover gives both ends and their prices. While a card is held, each number shows the
  preview's number after it, dashed. A card that would leave the bars short shows the chip as a preview.
- **`ThingLine`**, the thing's plate as a pill under its figure (LN185 (1)):
  - Fright of nerve (`fright:eN`, `nerve:eN`) and the nerve bar in `--hp-fright`. Panic runs past the bar's end in his
    chalk, with a `+N` hazard chip (`panic:eN`) (T3-cage-screen (2)).
  - The push by its class mark (`push:eN`), named "Push", never by the class's trade word (T3-cage-screen (3)).
  - Cornered, with the times it got out (`out:eN`; T3-cage-screen (5)).
  - The cage's marks (Spooked, a prize, Hiding) as chips with the module's hovers (T4-cage-marks), and Starstruck and
    Counted from the game's status table.
  - A "runs in" mark while the card held takes it to its nerve.
  - The pick mark of Last One In or A Hundred Days (T3-noise-count (3)).
  - It waits for its figure (`useArrived`). It carries `data-plate-of`, so it stands in place of the shell's `Plate`.
- **`Ends`** (T3-cage-screen (4)):
  - The play disc (`CONTROL.endTurn`, `moveOn` "end-turn") draws `DiscFace` and is labelled "END TURN". Its tooltip
    title is its offer's name.
  - While the pack offers `hold`, the held door (`CONTROL.holdDoor`, "HOLD DOOR") stands beside it.
  - Under each end: what the door does (shut in his chalk, or the burst as a hazard chip with `lets:press`), the held
    door's price (`takes:hold`), and the hits after it (`hits`, `hits-past` for the press).
  - Each end claims `leaves thing:<uid>` for every thing it shuts in or lets out (B5.29). A test steps the engine and
    shows the step bears each claim out.
- **`CageCounts`**:
  - Hype, once a card names it (LN175).
  - The big noise on the speaker, in a deck that reads it (T3-noise-count (1)).
  - The Stick of Chalk's waiting Fright while `chalk > 0` (T5-chalk-shown; it reads 0 until the gameplay lane's
    `CageView.chalk` reaches the trunk).
  - The cards still at work, behind one chip's hover.
- **`DareChips`**: each open dare's bet, forfeit and pay (`dare-bet:i`, `dare-forfeit:i`, `dare-pays:i`), met in his
  chalk or lost as a warning. Each forfeit due, and each one owed from the last room, is a chip of its own.
- **Not drawn:** the pot, the days, the door's switch and energy.

Each count's hover is the cage module's own sentence (`counts.ts` `CountDef.says`), said to the player in the second
person ("Your scares and your noise fill it"). So the screen says what the module declares (LN172, LN174). Every count
a card changes carries `data-tip-clear` (LN230). All sentences sit behind hovers (L74). The only words at rest are
"END TURN" (2), and "HOLD DOOR" (2) while the cage is short.

Helpers for the other units, beside the contract's names:

- `thingPick(cage, heldCardId, uid)`: the fight's `pick` prop.
- `statusesShown(enemy.statuses, cageThing)`: the statuses as the line draws them, for facts.tsx `figures`.
- `PRESS_KEY` "E" and `HOLD_KEY` "H": for `fightKeys`.
- `Count`, `Ghost`, `WARN`, `endLine`, `endClaims`, `hitsLine`.

## Tests

`yard/games/beast/client/test/cage.test.tsx`, 11 tests, green. Each draws all five parts from real fights of the pack,
read through `turn.tsx` `turnOf`: a first turn, a short cage, after a burst, Hype with the big noise and a dare, Last
One In held, and Starstruck with Spooked. The tests check that:

- every number is under its field and equals the turn's;
- a short cage reads short in the hazard ink, and nothing reads short while the bars hold;
- the held door stands only while it is offered, and each end is titled by its offer;
- the pick mark sits only on the thing the held card takes;
- statuses and marks are drawn under their thing with their counts, Cornered as the times it got out;
- every number, chip and control anchors a tooltip, with no trade word (VOICE.md) and no first person, with NAMES off
  and on;
- each count's hover holds the module's sentence;
- no ink is red or orange, every `var(--…)` resolved through the gloss skin;
- each end's claims hold on the engine's step.

Two mutations were tried: the Cornered chip under the wrong field, and the short chip dropped. Each fails a test. I
found no defect outside my files, so no regression test is owed.

Checks: `tsc -p games/beast/client` and `-p games/beast/client/test` show no error in my files. The shell's colour lint
(`packages/shell/test/theme.test.ts`) passes on my files. Its one failure is `client/test/look.test.tsx:452`, which is
the look unit's. I ran no browser (`slots.browsers` is 1, and the drawing loop is the integrator's).

## Kept from round 1, and why

The base is round 1's `pen.tsx` and the thing plate in `fight.tsx` at `d6710594b`. I kept what is free of the pen:

- the `Count` chip with its NAMES label;
- the dashed `Ghost` preview;
- the nerve bar's panic run and its calm preview;
- the hits-after drawing and its sentence;
- the dare chip;
- the hazard chip for a warning (round 1's lookers caught pink used for warnings).

The look stands as built (LN192). The door's switch, the days, the pot and the burst count went with the pen.

## For the integrator and the other units (the contract's seams)

1. **facts.tsx `figures`, or screen.truth fails.** It must give a thing's statuses as `statusesShown(e.statuses,
   cageThing)`: `cornered` as the times it got out, as the chip draws it. Core's own `cornered` is the hit's stacks
   (2 on a moth that got out once). With those, screen.truth fails every frame with a Cornered thing.
2. **fight.tsx, drawing a thing:**
   - draw `ThingLine` in place of the shell's `Plate`, never both;
   - keep the shell's `IntentRow` over the head;
   - give the line a rect under the feet, about 200 by 52;
   - pass `pick` by `thingPick(cage, card held or pointed at, uid)`.
3. **fight.tsx, the hand and the keys:**
   - grey a Last One In or A Hundred Days with the pack's reason when nothing fits; that card sits in the hand;
   - `fightKeys` reads `PRESS_KEY` and `HOLD_KEY`.
4. **fight.tsx, around the ends:**
   - stand `DRESS.byEndTurn` (the dress unit's joke, LN27) by the ends box;
   - give the ends box about 236 by 170, so both columns fit;
   - `EndsProps.send` is unused: the controls send through the shell's `ActionButton`, the one input path.
5. **A shape change I ask for** (shape.tsx is the integrator's):
   - per-payload hits fields (`VALUE.hits(p)`, `VALUE.hitsPast(p)`), so the held door's hits are drawn under a
     field; they are drawn with none now;
   - a field for a forfeit due or owed (`VALUE.forfeit(i)`), drawn with none now.
6. **Asks.** The architect gives T3-cage-screen and T3-noise-count to the integrator to close. They are met here as
   listed above, (1) to (5) and noise (1) and (3). Item (6), the run-in, is the stage's. Noise (2), the topdeck line,
   is the fight's. T4-cage-marks and T5-chalk-shown are met here. I filed no ask.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Cornered's chip shows the times it got out, carried as the status `cornered` | Show core's stacks, "+2" | `counts.ts`: the Cornered count reads the times; T3-cage-screen (5) "with its count"; 2.9's row | Draw `e.statuses.cornered` with `shown: "adds"` and drop `statusesShown` |
| Count hovers read the module's `CountDef.says`, in the second person | Sentences written in the client | LN172, LN174; the page keeps no words of its own about a rule (B5.29's spirit) | Replace `says(id)` with literal lines |
| A short cage is a small hazard chip on a calm plate | T3-cage-screen's "red when short", or the whole plate yellow | The packet: nothing red on a fight's frame, and a warning is hazard yellow, nowhere large | Tint the plate with `WARN` |
| The held door says "HOLD DOOR", `moveOn` "hold-door" | A glyph alone, or `moveOn` "end-turn" | screen.dress fails a turn-ending control with no words; the dress spec reads the first "end-turn" control as "END TURN" | Change `HOLD_WORDS` |
| Each end claims the things it shuts in or lets out (`leaves`) | No claim (end turn is not an own action, so nothing flags it) | B5.29-page-says; the test's step bears each claim out | Drop `endClaims` from `DoorUnder` and `HoldDoor` |
| The burst's words read The Padded Cage from the store's newest observation | A shape change (`EndOffer.cornered`) | `EndsProps` carries no cage view, and "Cornered" is false while the Padded Cage waits | Add the field to `EndOffer` and read it |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before this report: 115 rows each time, LN6
to LN383. My result lists every row.

## Done and open

Done:

- the five parts;
- the helpers for the fight and the facts;
- 11 tests;
- the decisions above.

Open:

- The seams in "For the integrator", items 1 to 5. Item 1 fails screen.truth until facts.tsx takes it.
- The Stick of Chalk's count shows only once the gameplay lane's `CageView.chalk` reaches the trunk.
- No browser look at these parts yet. Their sizes are checked by arithmetic against a 236 by 170 ends box, and the
  integrator's drawing loop is the first real reading.
