# T7 r1 p0: unit-5-frames

The unit "frames" of the architect's plan (`run/results/T7/r1/p0/architect.md`). Lane: graphics, on `e063f71d3`, with
the early slice's client imported by the architect. My changes are uncommitted. Paths are from the lane's root.

## What was done

`client/` is `yard/games/last-train/client/`.

- **The seam frames, read from the content.** `client/facts.tsx` already scripts a frame for each picture of each act
  seam the walk crosses. The trunk's acts declare no `closing` or `opening`, so it scripts none. Two tests were fixed
  to the probes' stage (T5) content, and they now read what the content declares (shape rule 1):
  - `client/test/frames.test.tsx`, "crosses each act seam the content declares, a frame of each picture, none where it
    declares none, and ends the run both ways". For each act that leads to another:
    - No slot declared: no seam frame.
    - Slots declared: at least one frame and at most one for each slot. Each frame is tagged `seam:<k>`, its save
      stands in the next act, and each picture it shows is one of the slots' pictures.
  - `client/test/facts.test.tsx`, "state the act seam the step played, ...": a seam made on the reward page, then
    every seam frame the walk scripted.
- **The Heat and Drag beats, read from the step's own events.** The architect put the beats failure on the Gang's
  Drag. The failing line is the Heat stamp:
  - The trunk's train module tells no Heat. T5 round 1 adds `emit("heat")` in `mechanics/train/acts.ts`.
  - The Gang's Drag in its act already passed on the trunk.
  - `client/test/beats.test.tsx`, "fires car 1 before car 2": each Heat or Drag the step's log tells stamps its vehicle
    on its own cue, by its own number. A Heat lands after the fire of the car that made it, and a Drag after the act of
    the foe that laid it.
  - New test, "stamps the engine with each Heat the train tells and the caboose with each Drag, by its own number":
    checks both mappings on cues made for the test, so the mapping is tested on every pack.
  - LN330's pose beat before each car's attack stays as it was. `client/beats.tsx` is unchanged.
- **A fight at rest with a choice from the hand.** The pack deals no such card, on the trunk or on T5:
  - Every card is one `mech` operation, and the train module never pauses.
  - The pack holds no `topdeck`, `exhaustFromHand` or `scry`.
  - Under LN381 a tuned or added card can still bring one. So `client/facts.tsx` now exports `choiceAt(g, s)`, which
    plays each card kind from a hand of five on the first fight's turn and returns the first state that leaves a choice
    open with cards in the hand. `scripted` pushes it as `fight-choice`.
  - On today's pack there is no such frame, and the hand-veil plants stay the fixture's alone.
- `client/test/frame-claims.test.tsx`, `client/test/unclaimed.test.tsx` and `client/test/sweep-sample.test.tsx`
  passed as imported and are unchanged.

## Tests

- `client/test/frames.test.tsx`:
  - "crosses each act seam the content declares, ...": fails as imported on the trunk (no `seam-1` frames).
  - "scripts a fight at rest with a choice from the hand open exactly when a card of the pack asks one".
  - "finds a card that asks a choice from the hand, played from a hand of five on a fight's first turn": Headbutt is
    patched with core's `topdeck`. The test fails with `choiceAt` disabled (checked in my scratch copy).
- `client/test/facts.test.tsx`, "state the act seam the step played, ...": fails as imported on the trunk (no frame
  `seam-1`).
- `client/test/beats.test.tsx`:
  - "fires car 1 before car 2, ...": fails as imported on the trunk (no Heat event).
  - "stamps the engine with each Heat the train tells and the caboose with each Drag, by its own number".

## Verification

- My six test files on the lane (the trunk's pack): 31 of 31 pass. As imported, 25 passed and 3 failed.
- The same six files on T5's pack: 31 of 31 pass.
  - This ran in my scratch copy of the lane's `yard/`, with checkpoint `720ca058f` laid over it. Its `mechanic.ts` and
    `policy.ts` were merged toward T5's side, since the trunk changed them since T5's base.
  - The frames on that pack: `seam-1` (a1-close, a2-open), and `seam-2`, `seam-2-2` and `seam-2-3` (a2-close, then
    a3-open twice). No `fight-choice`.
- Typechecks: `tsc -p games/last-train/client` and `tsc -p games/last-train/client/test` report nothing in my files.
- I did not run `pnpm gfx`, `pnpm gfx:input` or the gate. These are the integrator's. On today's pack my change adds
  no frame and changes no frame.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Script `fight-choice` by playing every card kind, so a choice card added later brings its frame | Script nothing while the pack has no choice card, as the architect allowed | LN381: cards are tuned and added after the screen is built, and L100's check under a choice reads no frame of this game | Delete `choiceAt`, its push and its two tests |
| Seam and Heat tests read the content and the step's log, and do not skip with `it.skipIf` | Skip until T5 lands, naming no ask | Shape rule 1. T5's rules reach the trunk at T5's end, not through an ask, so rule 2 does not apply | Pin the tests to T5's content again |

## Asks

None filed. No ask to graphics was open.

## Open

Nothing of this unit.

## Left

- The pages unit's seam test in `client/test/pages-run.test.tsx` is theirs.
- `screen.scene-shown` examines the seam frames once T5's seams reach the trunk. The integrator's gate run reads them.
