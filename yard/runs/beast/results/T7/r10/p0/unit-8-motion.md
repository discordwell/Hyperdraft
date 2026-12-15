# T7 r10 p0: unit-8-motion

Unit "motion" of the architect's plan (`run/results/T7/r10/p0/architect.md`), in the graphics lane. Paths:
`yard/games/beast/client/beats.tsx` and `yard/games/beast/client/test/beats.test.tsx`. Both are uncommitted in the
lane. Delivers `cues: CueTable<Shape>`, the only name `index.tsx` imports from the file.

## What the beats show

The cage's events (`CageEvent`, `mechanics/types.ts`) as the shell's beats, built to the architect's table:

| Event | Beats |
|---|---|
| a play | his pose for the card (its art slug, `as: "play"`); his attack (a sweep) at the play's start for the card's own blows; the card flies from the hand to `played` |
| Fright (`hp` bleeding, `panicked`) | a pop on the thing per landing, with a `panic` stamp where the landing runs past the nerve; the card's Loud number, a Fright on every loose thing, and the echo after a run-in are volleys whose pops land together; a Loud card with no blow of its own makes him shout (his attack pose) |
| `ran` | after the card's beats: the thing's hit pose (painted afraid) and the `runs` stamp; the fight's next scene lays it in the cage |
| `held` | a hit on him for the price, not blocked; his own `hp` adds no second beat |
| `shut` | his slam (attack pose), then one `defeat` beat for each caught thing on one cue, which stays; the fight's last cell holds 600 ms before the cut |
| `locked` | a hold, then one `defeat` beat, with no slam |
| `burst` | a hold, then each thing out in its attack pose (LN28), with its Cornered stamp and the nerve it got back; those parts add no beats of their own |
| `calmed` | a hold on the number, and a `nerve` stamp on each thing in the cage |
| `prized` | the prize mark's stamp (`gift`) |
| `found` | a hold (its Hiding chip goes and its intent shows) |
| a status gained | its stamp: Grit (the Counting Man's count) as `counted`, the rest by their keys; a status lost adds no beat |
| `cut` | the guard's attack (set on its act's start), then a hold on the number |
| `barsUp`, `barsDown`, `hypeUp`, `hypeSpent`, `power`, `megaphone`, `louder`, a dare | holds; at motion off only as long as the number takes to read, and none without a number |
| `arrived`, `counted` | none; core's `arrived` and the status event carry them |
| the turn's end | the played cards fly from `played` to the discard; a used-up card flies from `played` to `exhausted` as it is played |

Weights go by role: a boss is `boss`, an elite is `heavy`, and every other thing and the Beast are `medium`. Each
`CageEvent` has an entry in a typed table, so an event the module adds fails the typecheck until the screen names it.

**How Fright is read.**

- A card's own landings come first. A run of landings on two or more things, left to right, is a volley; any other
  landing is one of his blows.
- The Loud number's volley comes last: one landing on each thing it reaches, in board order. When the card's last nerve
  and the Loud's panic on the same thing are told one after the other, the Loud's number splits them. That number comes
  from the volley's other landings, so Louder!, Make Some Noise! and The Bullhorn do not mislead it. The number written
  on the card is used only for a volley of one.

## Tests

`yard/games/beast/client/test/beats.test.tsx` has 19 tests, all passing:
`node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/beats.test.tsx`. `tsc` is clean on
`beats.tsx` and its test in both projects.

- **The architect's five, on real steps of a new run** (the first seed from 7 that opens on two Surprise!, a Put Up
  Bars and a thing of nerve 12 or less):
  - a scare gives his attack, then its hit, at off, light and lively;
  - a run-in comes after the card's beats;
  - a held door hits him for its price;
  - a burst gives Cornered beats;
  - a shut on a calmed cage gives his slam, then a defeat that stays.
- **The rest:**
  - a shut on two gives two defeats on one cue (a log by hand);
  - A Hundred Days' lock, and a boss sat down as a boss;
  - the cards' flights;
  - the shout;
  - the split between the card's last nerve and the Loud's panic, plain and under Louder!;
  - the echo;
  - the glyphs of the count and Cornered;
  - a Cornered from the turn-end rule is not a thing let out;
  - a status lost holds nothing;
  - the holds at light and off.
- **A property over 20 random runs, each step laid at off and at light:**
  - all of every Fright pops, once, on its thing;
  - every thing caged or felled falls once;
  - every held door hits him for its price;
  - the runs meet a run-in, panic, a shut, a burst, a held door and a calm.

**Regression.** The recipe copied in the client template's cue table, and it fails all 19 tests on beast's pack. I ran
the file against it in my scratch folder. Its defects there:

- a Fright got no beat, so no scare wound up and nothing popped;
- a held door's price got no beat;
- the count was stamped "grit", which has no glyph in beast's set, so the stamp drew nothing;
- a status lost held the replay.

**Fuzz** (scratch, 60 runs, 1487 steps). The three properties held on every step. A play's replay at light takes
0.87 s at the median and 1.4 s at p95. At off it takes 0.24 s and 0.48 s.

## Kept from round 1, and why

Most of round 1's reading carries over: the Fright landings and volleys, the shout, the cell's defeats on its first
caged event, the burst's parts shown on the burst's cue, the last cell's hold, the played cards' flight at the turn's
end, the holds at off, and the weights and swings by role and move. The architect told each unit to port what does not
involve the pen. The pen's events are gone: the door stamps, `hushed`, `forced`, `walked`, `short`, Riled and
`loudOf`. Each moved onto the cage's own events.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | His scares are sweeps from where he stands; he never steps out | Round 1's blow at the front thing, stepping out to it | One open cage stands between him and the room (shape `Layout`, decision 6), so a step out walks him through it | In `scareOf`, give `swing: "blow"` when the one target is the front loose thing |
| 2 | Every play opens on his pose for the card (art slug, `as: "play"`), as the client template and the 3D stage's contract have it | Round 1 gave a quiet card no pose | `game.ts` Beat `pose`; the cinema stage reads `play` as a gesture. It costs a quiet card about 0.64 s at light | Drop the pose in `playBeats` |
| 3 | A run-in is the thing's hit pose and the `runs` stamp | A stamp only, or the defeat pose | The packet paints an old thing's hit afraid; its defeat pose is painted sat in its own cage, which would draw two cages | Change `CAGE_BEATS.ran` |
| 4 | `found` holds a moment with no stamp | A status beat, as the architect's table lists | A stamp reads as a status gained; here the Hiding mark goes | `stampOn(foe, "hiding")` in `CAGE_BEATS.found` |
| 5 | The cage's own `arrived` gives no beat | An `arrive` on it as well | Core's `arrived` already brings the figure in; two would walk it in twice | Give `CAGE_BEATS.arrived` an `arrive` and drop core's |
| 6 | A landing past the nerve stamps `panic` | No stamp, the pop alone | The architect lists `panicked` among the status beats; the nerve bar runs past its end | Drop the stamp in `popOf` |

## Open

- No defect of mine is open.
- Known limits, both rare and both with the right numbers:
  - Last One In played with Everybody Back In down draws its echo and its Loud volley as one moment. Both are volleys.
  - A Loud volley of one landing under Louder! may split the card's last nerve and the Loud's panic wrongly. The pops
    still sum to the Fright told.

## Left

- `pnpm gfx`, `pnpm gfx:input`, the gate and the build to play are the integrator's. I ran none of them.
- Three things rest on other units' paths:
  - the caged figure that stays: the look unit's defeat look `stays`;
  - the walk of a thing into the cage: the fight unit's layout re-laying it, and the shell's director;
  - the drawing of each stamp: the look unit's glyphs `runs`, `panic`, `nerve`, `gift`, `counted` and `cornered`, all
    in `GLYPHS`.
- I asked for no change to `shape.tsx` and filed no ask.
