# T7 r1 p0: unit-7-motion

The unit "motion" of the architect's plan, in the graphics lane (`yard-trunk-lanes/graphics`). It delivers `cues`, beast's
cue table. Paths from the lane's `yard/` folder. Nothing is committed.

## What was done

- **`games/beast/client/beats.tsx`**: `cues: CueTable<Shape>`, against `shape.tsx` only. It imports no other unit's file.
  - **Fright.** The pen takes nerve by core `loseHp`. That is an `hp` event of cause "bleeding", never a `hit`, and Fright
    past the nerve is told as `panicked`. One landing (either event, or both) is a hit beat on the thing. Its number
    pops, and it takes its painted hit pose, which the style paints afraid (packet 5 and 10).
  - **A scare.** A card's own Fright is his attack, set on the play's start. Each landing is one of its blows.
    - At the front thing it is a `blow`, and he steps out to it.
    - At a thing behind the front one, or at several, it is a `sweep` from where he stands. He never walks through a
      thing.
  - **A Loud number.** The Loud is one moment after the scare: a hold, with every loose thing's Fright popping at once.
    - The Loud number is read from the card's face (`loudOf`), and its landings are read from the end of the play. A
      scare that takes a thing's last nerve, followed by the Loud's panic on that thing, therefore stays two landings.
    - Indoor Voice's hush counts as quiet.
    - When a Loud card has no Fright of its own, he shouts it in his attack pose.
  - **A card played** flies from the hand to `played`, and stays there. Its move on into the discard pile is not flown.
    At the `endTurn` block's end, each card played flies from `played` to the discard. This waits on one field (Open 1).
  - **The press.**
    - **The door's stamp.** A thing that runs in or is lured gets the open door's stamp (glyph `held`) where it stands.
      So does a thing held from an earlier turn. A thing that ran in this press is not stamped twice.
    - **A shut.** His slam (his attack pose, which is a cage door slammed shut) comes first. Then every thing behind the
      door takes its defeat pose at once, on the cell's first caged event. They stay down, by the stage's `stays`. The
      later caged events add nothing.
    - **The lock** is a hold, then the same falls, with no slam.
    - **The fight's last cell** holds 600 ms before the cut.
    - **A burst.** Everything that was in the pen comes out in its attack pose with its Riled stamp. The Riled and
      nerve-back events before the burst are moved onto it.
  - **Holds.**
    - The pen's numbers each hold a moment: bars, days, the pot, Hype, a rattle, a chalk, a cut, a sag.
    - So do the powers, a hider found, the Hall Monitor's forced shut (with a `shuts` stamp on it), and the dares.
    - At off, a hold lasts as long as its number takes to read (`readMs`), and a hold with no number lasts nothing.
  - **The scarecrow, Crowd Pleaser, Indoor Voice's price and the chain** each pop every loose thing's Fright at once.
  - **A thing's act** moves the light to it and attacks him as often as its act hits him.
    - The swing comes from its shown move's `how`: a bite bites, and a reach (the eyes, the hands, the Counting Man's
      grab) sweeps from where the thing stands. Everything else is a blow.
    - A held thing gets the light and nothing else.
  - **Weights by role:** a boss is `boss`, an elite `heavy`, and the rest and the Beast `medium`. A thing is read in the
    step's first observation, so a boss caged by the press that ends its fight sits down as a boss.
  - **A status lost** gets no beat. Block, a status gained, a heal, an arrival and the cuts are the template's.
- **`games/beast/client/test/beats.test.tsx`**: 16 tests that lay logs out through the shell's own replay timeline.
  - Most logs are written by hand in the shapes the pack makes. One test plays a real Surprise! from a new run.
  - All 16 fail on the client template's `beats.tsx` and pass on this one. I checked this by swapping the file in place
    and back.

## Verification

- **Tests:** `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/beats.test.tsx` gives 16
  passed.
- **Typecheck:** `tsc -p games/beast/client` and `tsc -p games/beast/client/test` show no error in either file. Other
  units' files are still mid-edit.
- **Soak** (my scratch, `soak.test.ts`):
  - The sim's expert played seeds 1 to 6 on Regular and on Hard: 1462 steps.
  - Every step's shown log was laid out at off and at light.
  - Every attack's hits land (the shell's `Strikes`), every caged thing gets exactly one defeat beat, and every play
    gets exactly one flight to `played`. There were 0 faults.
- **Pace at light:** a play replays in 0.59 s at the median (0.90 s at most). A press replays in 2.47 s at the median
  (3.85 s p90, 4.70 s at most); the enemy turn and the draws take most of that.
- I did not run `pnpm gfx` or the gate: those belong to the integrator.

## Tests (regressions)

- `flies a play from the hand to played, and leaves it there until the turn ends`: the template mapped no `resolving`, so
  no card flew on a play.
- `gives a scare his attack and then its hit, at motion off/light/lively`, and
  `pops a Loud number's Fright on every loose thing at one moment, after the scare's blow`: the template read blows from
  `hit` events and gave an `hp` of cause "bleeding" no beat. He never wound up, and no Fright ever popped.
- `tells a scare's last nerve from the Loud's panic after it, and pops a panic alone`.
- `sweeps a scare at a thing behind the front one from where he stands`.
- `has him shout a Loud card with no Fright of its own, and never lunge`.
- `gives a press that shuts on two his slam and two defeat beats at once, that stay`: the template felled a cell one by
  one, with no slam.
- `holds the fight's last cell a moment before the cut, and sits a caged boss down as a boss`.
- `lets everything in a burst pen out at once, in its attack pose with its Riled stamp`.
- `stamps the door on a thing held from an earlier turn, and not again on one that just ran in`.
- `holds nothing for a status lost`: the template gave a loss the stamp's timing, though the overlay draws nothing.
- `holds the pen's numbers at light, and at off only as long as each number takes to read`.
- `flies the turn's played cards from played to the discard as the turn ends`. This test is written against
  `PenTurn.played` (Open 1).
- `plays a real Surprise! of a new run: his blow on its thing, the Loud's pops, and the card out to played`.

## Open

1. **I ask the integrator to change `shape.tsx`:** add `played: readonly number[]` to `PenTurn`. It holds the cards
   played this turn, out face up until the turn ends (core `turnState.out`).
   - The engine unit's `turnOf` fills it from `state.enc.turnState.out`.
   - The fight unit needs it too, to draw the `played` pile: no observation names those cards.
   - Until the field lands, `beats.tsx` reads it as optional, and no card flies from `played` at the turn's end. Once
     the field is in the contract, the cast in `playedOf` can go.
2. **The burst's flash.** A burst has no flash: the shell flashes a figure only on a hit that gets through, which would
   pop a number. Each thing let out takes its attack pose and its Riled stamp instead.

## Left

- The drawing and input loops, the screens, the gate and the lookers' play by mouse are the integrator's. A burst, a
  shut and a scare have not yet been seen moving on a stage. My checks went only as far as the laid timeline.
- The motion half of T3-pen-cage is done here: as the door shuts, every thing behind it takes its defeat pose and stays.
  The integrator closes that ask.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A landing of Fright, from a scare or a Loud alike, is a hit beat: a knock, the thing's painted hit pose (afraid), a flash and its number | A Loud as a hold alone, with no motion on the things | The packet makes the knock in code and paints the fear in the hit pose. A hit beat is the only shell beat that pops a number over a plate (fx.ts) | Give the volley's landings `hold` beats alone in `frightBeats` |
| 2 | A thing that runs in or is held gets a status stamp of the `held` glyph (the open door) | A hold, with the page's door drawn after the replay | The pen is not in the folded view, so the page shows the new door only once the replay ends. The stamp shows it as it happens, with no figure crossing (2.8) | Return `[]` for `ran`, `lured` and `held` in `penBeats` |
| 3 | A scare is a `blow` at the front thing and a `sweep` at any other target | Always a blow, or always a sweep | The second game's slice: a walk through the front foe's body was a looker's finding | Change `scareOf` |
| 4 | A thing that reaches (the eyes, the drain hands, the Counting Man) sweeps from where it stands | A blow that steps out to him | Their moves are `reach`. A sweep keeps them in place | Drop `reach` from `SWING` |
| 5 | He takes his attack pose to slam a shut door and to shout a Loud card with no Fright of its own | No pose | His painted attack is "slamming a heavy cage door shut, mouth wide in a shout" (art tables) | Remove the two `pose` beats |
| 6 | At a burst, the Riled stamps and the nerve given back land on the burst's own cue, with each thing's attack pose | Each Riled on its own event, before the burst | The brief: "burst lets each one out with a flash and its Riled chip" | Drop `leadsIntoBurst` from `eventBeats` |
| 7 | The fight's last cell holds 600 ms before the cut | No hold (the shell's cut waits for the stage's going) | A `stays` going ends once the figure lies still, so the page would cut away as the cell lands | `HOLD.lastCell` |
| 8 | A status lost, and the pen's stamps at off, hold nothing | The template's timing for every status | The overlay draws no stamp for a loss or at off. The maintainer's ruling on T7-off-pace: a beat with no number holds nothing at off | Restore the beats in `eventBeats` and `stampOn` |
