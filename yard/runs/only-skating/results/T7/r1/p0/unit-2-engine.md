# T7 r1 p0: unit-2-engine (the engine unit)

Stage T7 (the slice) of `only-skating`, round 1. Lane: graphics, on 93fc65fc8, uncommitted. Paths are from the lane's
root; `client/` is `yard/games/only-skating/client/`.

## What was done

- **`client/engine.tsx`**: the template's engine with the pack unwrapped.
  - `observe` returns the pack's observation with `turn` and `owed` beside it.
  - `legal` keeps every end of the turn: a landing on each foe, the ride, and the empty end.
  - `name` gives an end of the turn the pack's own name ("Land on Trooper 1 for 12", "Ride on") and any other action
    protocol `spokenName`.
  - It re-exports `Shape`, `Model`, `Local` and `Msg` from `shape.tsx`. It no longer exports `Cell`, `CellKind` or `Dug`.
- **`client/turn.tsx`**: `turnOf`, `owedOf`, and `turnIn`. `turnIn` is the same reading over an observation already
  made, which `engine.observe` uses so the observation is not made twice.
  - Each end open now is stepped with its key by core `step`, which works on its own copy, so the state is not touched.
    Each number comes from that step's log up to her next turn:
    - `deals`, `half`: the line's `landed` and `spun` events.
    - `letsGo`: the debt's `letOff` event, with the gift of that debt.
    - `took`: what each foe is down when her next turn starts, and who falls.
    - `after.takes`, `after.coin`: her health and coin lost.
    - `after.meets`: the line's `bailed`, `saved` or `held` event in their turn, with the foe its `about` names.
  - `after` is null when core's own plan of that end says part of their turn cannot be known (`planHides(endTurnPlan(..))`).
    When the landing wins the fight, their turn never comes, and `after` is zeros.
  - `sticker`: the ride while a line is open, the empty end while it is empty, null while neither is legal.
  - `noRide`: "Greedygut has you Grabbed: land on him to get free." or "You are Whistled: you can't ride on this turn."
    For any other refusal it gives the pack's own words.
  - `owedOf`: the fight's debt list while a fight stands, the run's (`run.mech.debt`) otherwise.
- **`client/slice.tsx`**: the template's slice without `dug` and `kept`. `healedBefore` and `cancel` are kept.
- **`client/test/engine.test.tsx`**: 12 tests, all passing. They cover each item in the architect's list:
  - Section 9's turn 3 (Wind Up, Kick Turn, 360) prices its landing at 28. It is a 720 (`half` 4), takes 28 off the
    wagon, lets Speed's debt go, and their turn then takes 2 health and 10 coin.
  - Every end in five states (12 ends) is checked against stepping its key: each foe's health, her health and her coin.
  - A ride into three troopers with no Block bails on the first trooper's hit. With Hold it spends the Hold on that hit.
  - With a Forewarned intent hidden after a ride, every end has `after: null`, as core's plan says. On a fresh line
    every end is known.
  - `legal` offers every landing and the ride, and the names are the pack's. The sticker is correct with and without a
    line, while Grabbed and while Whistled.
  - Observing does not change the state. `turn` is null on the reward.
  - The run's debts are shown between fights: a gift taken from the reward's offer appears in `owed`.
  - The keys a plain player records through a new run's first fight replay to the same state.
  - The slice holds a pick until it is dropped or its card leaves the hand.
- **Regression** (`reads a foe that mends in their turn by what he is down when her next turn starts`): the contract
  read a foe only by the hp events of the landing itself. The Greedygut is landed on for 18 and mends 6 in his turn,
  so the step leaves him down 12. A `hits` claim of 18 would fail `page.says-true`. With foe health read only before
  their turn, this test and the step-held test fail (checked).
- **Checks.** `tsc -p games/only-skating/client` and `-p games/only-skating/client/test` report no error in my four
  files. The template's `grid.tsx` (pages unit) still imports `Cell`, `CellKind` and `Dug` and reads `model.dug`;
  the pages unit's rewrite removes these. Other errors in the project come from units that are still in progress.

## For the integrator

- **Ask: `shape.tsx` doc.** `Took` and `End.took` say a foe is read by "the step's own `hp` events in the end of the
  turn". `turn.tsx` reads them up to her next turn, so a mend in their turn counts (the regression above). The
  proposed line for `Took`: "What a foe is down when her next turn starts (the step's own `hp` events up to then: the
  landing, and a mend in their turn), in the order the step first hits it." `End.after.takes` counts her health lost
  across the whole end up to her next turn. In this pack, only their turn takes it.
- `client/test/rest-seen.test.tsx` builds a `Model` with `dug: []`. Its test project needs that field gone.
- Cost: every observation of her turn in a fight steps each end once and runs core's plan of it once. With three foes,
  that is eight enemy turns on copies. The 12 tests take about 0.2 s.
- After T5 merges, `turnOf` still prices each end by its own step. It does not read the line view's `held` or `ends`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Each end is priced by core `step` on the state itself | Core's `forecastTurn` with a listener | `page.says-true` checks a claim against the step itself. The forecast draws hidden parts again from a public seed and can differ from the step. Anything the step would reveal is hidden by core's own plan (`after: null`) | `turn.tsx` `priced` |
| 2 | `took` is what a foe is down when her next turn starts, a mend counted | The landing's own health events alone (the contract's doc) | Greedygut: landed for 18, mends 6, down 12 after the step; `hits` 18 fails the sweep | `readEvent`: count foe `hp` only while `!r.theirs` |
| 3 | Whether their turn can be known is core's `endTurnPlan` `unknown`, asked for each end | A rule of my own from the line's state | The page keeps no rule of its own (B5.29-page-says); it costs one copy turn per end | `priced`'s `after` |
| 4 | `meets` is one outcome: a bail over a save over a Hold, named by the first hit of that kind | A list of every hit the line meets | The contract's one field; a bail ends the line, a save comes only with no Hold left | `MEETS`, `RANK` |
| 5 | `noRide` in my words for Grabbed and Whistled, the pack's refusal otherwise | The pack's refusal always ("...: you cannot ride on.") | The sticker's hover should say how to free her; WORDS.md rule 5 | `noRideOf` |
| 6 | A landing that wins the fight has `after` zeros, not null | Null | No foe acts, so nothing is hidden | `priced` |

## Late notes

Read at the start and before finishing: LN257 to LN373, 53 rows, none added while I worked. The list is in the result.

## Open

- The `shape.tsx` doc for `Took`, `End.took` and `End.after.takes` (ask above, the integrator's file).

## Left

- Integrator steps 5 to 9 (`pnpm gfx`, the input loop, the screens, the stage sample, the art handoff, the gate, the cold
  read). These belong to the integrator.
