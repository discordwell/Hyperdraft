# T4 r3 p0 unit-3-value: the leaf's mend and term

Lane `yard-trunk-lanes/gameplay` at `b357c55c0` plus the units' uncommitted work. My paths:
`yard/games/delve/mechanics/course/value.ts` and `yard/games/delve/test/value.test.ts`. Nothing is committed.

## What I built

`value.ts` (synthesis 6.1, 16.1 item 5; LN64), as round 4's probe reads it (`synthesis/r4/probe.patch`, `value.ts` hunk):

- `STAND_CAP = 0.5`, round 3's mend. What stands, with the term, is worth at most `STAND_CAP * FOE_HP * foeHp`. The
  value is `paid + min(stands, cap)`, where `paid` is the ore.
- `DRIVE_TERM = 0.25`, round 4's term. It adds `horizon * DRIVE_TERM * driveShare * FOE_HP * m * (risingTimes(n) - 1)`,
  where `n` is `standingCount(c)` from `standing.ts`. `risingTimes(n) - 1` is the sum of `risingAdds(1..n)`: 0, 0, 2, 5,
  9. `driveShare` is `min(1, drives * hand / cycle)`. `drives` counts the run deck's cards with a `hitStanding` op,
  `cycle` is the deck less what is built, and `hand` is the course's draw at its length.
- `Leaf` and `LEAF`, and a fourth parameter `courseValue(es, c, oreShare = 1, leaf = LEAF)`, so a break's test can
  plant a copy of the leaf. `players/forks.ts` and `index.ts` call it as before and get `LEAF`.
- `hitStanding` in `opYield` is priced as one plain hit, as before. No card that stands holds it.
- The comments use this world's names, and they say the value unit owns the file.

The probe's term and mine give the same numbers: the same filter (on a block, not flat, spikes counted), the same
share, and the same cap applied after the term.

## Its examples (`value.test.ts`, 17 tests, about 0.7 s)

The nine moved examples are unchanged and pass. The new examples:

- **The read's trace** (16.3): the searching player lays a row, and the foes' health falls when that row is worked.
  The seed no longer reaches the state on this pack, so I built the state by hand and the test's comment says so.
  Played as the read played it (beam 60, ore priced at 3, the wall forged first, no card taken), run seed 1000024 with
  the read's leaf ends at fight 17. With the mended leaf it reaches the Menders' Yard and wins it in 4 Works (scratch
  `trace.ts`). The state built by hand: the Menders' Yard on Hard, a roots-metal Drystone Wall (48 health) and the
  Cairn standing, Drive Home at lake-iron, Read the Grain, a Chisel and Swing Through in hand, four blocks free. The
  Mender is at 150 and each of the King's folk at 60. At full health the horizon sits at its top of six Works, and
  even the leaf as built hits there, so that state could not catch the break.
- **A row with one hit added never falls** (16.3), on the trace: every row of up to three cards of its hand, laid from
  the first free block, against the same row with a Chisel or Drive Home on the next block. Neither card digs.
- **Across the pack**: in each of the twenty fights on Hard, eight sets of things standing (walls, a Cairn, each
  spike, a Hone, and a Lampstone beside the course), with the foes at 0.1, 0.4, 0.7 and 1 of their health. A hit of
  1, 5, 12 or 30 that leaves the foe standing never lowers the course's value by more than the leaf's
  `EVAL_WEIGHTS.enemyHp` a point. A scratch probe of 8,380 random positions found no fall with the cap and 5,300
  without it.
- **The term, by behaviour** (16.1 item 5), on the course's fixture: the Great Tor, two walls standing, a Cairn, two
  Chisels and three Braces in hand, and Drive Home in the draw pile. With turns left the player lays Cairn and Chisel,
  so a third thing is built (leaf -537.3 against -541.9 for two Chisels). With the Tor at 10 health it lays two Chisels
  and ends the fight. With a Brace in Drive Home's place it lays two Chisels, so the term reads the deck.
- **Breaks**:
  - `break: the leaf with no cap on what stands, caught by the trace's row and by a row with a hit added`. With no cap
    the player lays nothing on the trace, and both "never falls" examples fail.
  - `break: the leaf with the term at 0, caught by the third thing not built in the fight with turns left`.

## Checked

- `tsc -p games/delve`: clean.
- `vitest --project game --maxWorkers=2 games/delve/test/value.test.ts`: 17 passed.
- The game's fast suite (`games/delve/test/`, soaks left out), with my files and the siblings' files as they stood at
  11:3x: 21 files, 376 tests passed. That run includes `first-minute.test.ts`'s Hone example: the cap does not flatten
  it. It also includes `noise.test.ts`'s dig examples.
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` and `mechanic.scales` pass.

## What I kept, and why

The leaf's sizing from the rules (ore price, yields, horizon, light) is unchanged. LN64 opens only the mend and the
term. The examples moved by the architect are unchanged.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A break plants its leaf through a fourth parameter `leaf` of `courseValue` | A factory, or tuning keys | The architect kept the two sizes out of the tuning. Callers with three arguments or fewer are unchanged | Remove the parameter, and plant a copy of the leaf in the test |
| No cap is `standCap: Infinity` | The probe's 0 meaning none | A cap of 0 reads as "worth nothing", and `Infinity` needs no special case | Read 0 as none in `courseValue` |
| The term is one product of `risingTimes(standingCount(c)) - 1` | The probe's per-thing loop over `c.built` | The count lives in `standing.ts`, and the sum is the same number | Loop as the probe does |
| The trace's foes are worn down (150, 60, 60) | The foes at full health | At full health the horizon is at its top and the leaf as built also hits, so the break could not be caught | Change `worn` in the test |
| A grid over the pack's twenty fights stands beside the trace's row example | The trace's rows alone | One position does not support "never". 8,380 random checks: none fell with the cap, 5,300 fell without it | Delete the grid test |
| The term's position is on the course's fixture | A fight of the pack | The fixture's numbers do not move with the pack, and the Tor's 999 health holds six Works of horizon | Rebuild it on the pack |
| A control with no Drive Home in the deck | The two examples alone | It shows that the term comes from the deck's Drive Home and not from the Cairn | Delete the test |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66.

| Row | | How, or why not |
|---|---|---|
| LN64 | taken | The leaf has the mend (`STAND_CAP`) and the term (`DRIVE_TERM`). Each is proved by behaviour and has its break. |
| LN26 | taken | `value` stays the contract's member. The leaf is the module's, with no stand-in. |
| LN44, LN50, LN62 | taken | The term prices Drive Home's count of things standing (`standing.ts`). It is the rule as round 4 decided it. |
| LN17 | taken | Built behind the contract. Checked by the stage's gate in the lane. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN34 | taken | No string a player reads is in my paths. The comments use this world's names. |
| LN12 | taken | No key changed. |
| LN30, LN65 | not mine | The first minute's lines are a measure. The integrator reads the soak, and T5 reads it on confirm seeds. |
| LN63 | not mine | A3's. The integrator runs the routes measure. |
| LN1 to LN11, LN13 to LN16, LN18 to LN20, LN22 to LN25, LN27 to LN29, LN31 to LN33, LN35 to LN43, LN45 to LN49, LN51 to LN61, LN66 | not mine | Other stages' rows (T0, T1, T2, T3, T5, T6, T7, A1 to A4, G1, G3), or T4 rows the architect and the other units hold (LN23 forks, LN53 and LN57 rules and `scales`). None touches the leaf. |

## Done

- The leaf's mend and term in `value.ts`, wired through the module's default.
- The examples and two breaks in `value.test.ts`. My own files are typechecked and the gate was run in the lane.

## Open

None of my own.

## Not done

- The first minute's soak, the routes measure and the forks' numbers have not been read again with this leaf. That is
  the integrator's, then T5's and A2's (13.13: 46.2% and 4.6% on 20 dev seeds is the reading to match).
- 6.1 and 16.3 of the synthesis still name `course.test` as the home of the value's examples. They are now in
  `value.test.ts`, under the titles above. That change is the docs unit's.
