# T7 r1 p0: unit-6-motion

Stage T7 (the slice) of `only-skating`, round 1, unit "motion" of the architect's plan. Lane: graphics. My changes are
uncommitted. Paths are from the lane's root.

## What was done

- `yard/games/only-skating/client/beats.tsx`: `cues: CueTable<Shape>`, built on `shape.tsx` only (with the pack's
  event names and the shell's `READ_MS`). It replaces the template's table.
- `yard/games/only-skating/client/test/beats.test.tsx`: 15 tests, green. Every log is the engine's: Act 1's
  three-trooper fight (`a1-first-boots`) and the plan's worked fight (synthesis 9, the Pay Wagon) played turn by turn,
  laid out by the shell's own `layoutReplay`.
- `tsc` is clean on both files, in the client project and in the test project.

What each moment of the log becomes:

| Moment | Beats |
|---|---|
| A trick played | `pose` on `hero`, the card's slug, `as: "attack"` (her pop); its card flies `hand` to `line`; the move to the discard pile is silent |
| Any other card played | `pose`, the card's slug, `as: "play"`; its card flies to the pile it ends in |
| A landing (`landed`) | `pose` (`seven_twenty` at the tuning's `seven20` half turns or more, else the line's last trick's slug), then one `attack` from `hero` at every foe it reaches, named foe first, all on one cue; `hit` and `defeat` on their own cues |
| A ride (`rides`) | the closing-in `status` stamped on each foe, then a `hold` |
| A foe's act | `turn`, then `attack` at `hero` with the act's swing (gun and flame `shot`, bite `bite`, bottle `throw`, reach and earth `sweep`, the rest `blow`) |
| A bail, a Hold spent, the save, a loot | carried on the cue of the hit they belong to: bail = `pose` `bail` (`as: "hit"`) + `bail` stamp; Hold = `hold` stamp; save = `relic` stamp; loot = `gold` stamp on the foe who took it |
| Grabbed, Roped, Whistled, sand, Winded, a debt opened | a stamp on her (`grabbed`, `roped`, `whistled`, `sand`, `winded`, `debt`) |
| A seized trick | a `seized` stamp on its Wright; the card flies `discard` to `exhausted` |
| A Bailiff told, a debt paid, tricks lost, the spot eaten, tricks freed | `hold` |
| A Bailiff coming in | `arrive` from the right |
| A 720 lets a debt go (`letOff`) | `hold` of 1400 ms for the gods' line, then his `defeat` as `flee` |

- Weights: Scuff `small`; a boss `boss`; an elite `heavy`; the rest `medium`.
- With motion off, each of the game's holds is `READ_MS` (one look at a number). The gods' line is the exception: it
  keeps 1400 ms at every level.

## The defect, with its test

The template stamped every status change, including a fall to 0, and the overlay draws no stamp for one. A bail
clears Ridden off each foe inside the trooper's act. So the trooper's wind-up held 540 ms of nothing (three 180 ms
gaps) before his blow: 640 ms where it should be 100. A status that goes down now has no beat. Test: "winds the
trooper up and lands his blow with nothing between, though the bail clears Ridden off three foes first". It fails
without the fix (640 against 100).

## Checked beyond the tests

- A scratch soak: 60 random runs, 1,124 steps laid. In 45 foe acts the bail, Hold or save names the foe that struck
  (`about.foe`), and in every one the act's `turn` beat named the same foe. No status beat went down.
- Laid beat lists, light, Normal speed (ms, cue start + length):
  - The bail: `1310 +100 [enemyAct] turn e1, attack e1 at hero 1 blow medium` then
    `1410 +500 hit hero 9, pose hero bail as hit, status hero bail, status e1 gold 9`.
  - The 720 (synthesis 9, turn 3): `0 +140 landed pose hero seven_twenty as attack, attack hero at e1 1 blow small`,
    `140 +360 hit e1 28`, `650 +1400 letOff hold 1400`, `2050 +350 defeat e2 flee`.
  - A landing that carries on: `attack hero at [e1, e2] hits 2`. The stage sample's `multiTarget` and `multiHit` find
    it.

## For the integrator and the other units

1. **One weight rule.** The fight unit's `table.tsx` `weightOf` weighs by role and by size: big foes heavy, the swarm
   small. `beats.tsx` `foeWeight` weighs by role only, as the plan says. The scene's weight gives the look and the
   beat's weight gives the timing, so the two should be one rule. I ask that one `weightOf(enemy)` go into
   `shape.tsx`, or that `beats.tsx` use table.tsx's: `const foeWeight = weightOf`.
2. **The gods' line is drawn by nothing yet.** The `letOff` cue holds 1400 ms for it. Its mech event carries the line
   as `told`. The slice's `onCue` (slice.tsx) could set it into the local state for the page to draw. That needs a
   `Local` field (`shape.tsx`). Without it, the hold is still a beat after the 720, before the Bailiff walks off.
3. **The line under her feet** empties on a landing or a bail only when the page reads the newest observation. No
   `card` beat can carry it: the log does not name the line's tricks by card.
4. A trick's flight lands on `[data-zone="line"]` (`ZONE.line`), which the fight unit's `Line` draws.
5. The stamps use only `GLYPHS` names and the pack's status ids.

## For the 3D stage (LN329, LN331, LN343)

- Pose names it may receive on `hero`: each card's slug (`ollie`, `kickflip`, `boneless`, …), `seven_twenty`, `land`
  (a landing whose line has only what Wire Pads kept), and `bail`. Each carries an `as` the 2D stage has.
- Swings: `blow`, `bite`, `shot`, `sweep`, `throw`.
- Not emitted, offered: a `pose` on a foe before its attack, named by its act's way (`gun`, `club`, `hook`…). I left
  it out because the 2D stage's wind-up does its own pose cuts.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| What a hit on her does to the line (bail, Hold, save, loot) rides that hit's cue | Each on its own cue, as the plan lists them | The pack logs them before their hit. On their own cue each lands during the wind-up, before the blow that causes it. | `ridesNextHit` returns false |
| A trick's pose falls back to `attack` | `play` for every card, as the plan says | The packet: Scuff's attack is the pop, which is what a trick is. This game's 2D stage has no `play` picture, so `play` draws her idle. | `AS.trick` |
| Her marks, a Hold, the save and a loot are stamps | Plain holds | A hold with nothing new drawn is dead time, and each of these has a glyph | `riderBeats`, `lineBeats` |
| Foes swing by their act's way | `blow` for every act (the template) | A gun walking up to her reads wrong. The pack names each move's way. | `SWING` |
| The gods' line holds 1400 ms at every motion level | `READ_MS` at off | A sentence takes as long to read with motion off | `HOLD.letOff`, `debtBeats` |
| A status that goes down has no beat | The template's stamp for every change | The overlay draws none, and it cost 540 ms of nothing (the test above) | `eventBeats` `status` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added while I
worked.

- Taken:
  - **LN329.** The stage moves by these beats alone. `client/skin/` and `RENDERER` are untouched.
  - **LN331.** A pose with the card's slug, or `seven_twenty`, comes before her attack on one cue. Ids are stable
    (`hero`, `e<uid>`).
  - **LN343.** The beats make the stage sample's whole turn, multi-target and multi-hit lists. The integrator writes
    the JSON.
  - **LN369.** No renderer change. The beats feed both stages.
  - **LN372.** No picture batch; the beats are built for Codex to draw by.
  - **LN263, LN264.** A 720 poses `seven_twenty`, and the let-off holds for the gods' line.
- Not mine: the rest. They are other stages' rows: theme and style (LN257 to LN262, LN265 to LN274, LN281), the
  story (LN282, LN283), the pictures (LN314), mechanic and tuning (LN315 to LN327, LN344 to LN353, LN373), names
  (LN358) and the map (LN361). This unit writes no words, names or pictures.

## Open

- The weight rule is split between `table.tsx` and `beats.tsx` (item 1 above).
- Nothing draws the gods' line during its hold (item 2 above).

## Left

- `pnpm gfx`, `pnpm gfx:input`, the stage sample and the gate. These are the integrator's.
