# T3 r1 synthesis: the fall, with ink

The document: `docs/yard/pelagic/mechanic/synthesis.md` in the gameplay lane. One mechanic, built from the five drafts,
the three judges and one joined simulation run by this seat in its scratch folder (`sim/`: draft-2's simulation with
the decided rules; `sim/out/final.txt` holds the readings). No harness check, test or whole-game loop was run: the
stage's gate is read by hand, and only an integrator runs the loop.

## The design in four sentences

- **The turn is Magic's**: sources laid from a kept hand, mana in three colours, followers that stay and join new,
  strikers and guards.
- **Defining mechanic (`fall`).** Whatever dies in a fight sinks to the floor as the fall, and any follower, yours or
  the hunt's, can give up its act to eat from it and grow until the fight ends.
- **Risk (`ink`).** Once a turn Maren may ink: strikes that reach her that turn are halved, and the nth ink of a fight
  costs her next draw and 2 x (n - 1) health. Her own cards count the fight's inks.
- **Against a wait.** Bold (the hunter's strikes grow by one more each quiet turn and go Through) and Maren's Bite (2
  of her health for 1 of the hunter's, always held).

## The gate, part by part

The gate's words (`yard/harness/graph.ts`, T3): "the module's contract fits (6.1; docs/yard/harness/X4-contract.md);
three or more growth systems (L9); the risk module writes none of the defining module's state (L62)".

| Part of the gate's words | What was done | Where in the document |
|---|---|---|
| The module's contract fits | `Rules.mechanics: { defining: "fall", risk: "ink" }`. Each member of each module is named with what it does: `writes`, `tuning`, `rules`, `check`, `init`, `run`, `hub`, `hooks`, `canPlay`, `cardOp`, `enemyOp`, `beforeBlock`, `draw`, `intentHidden`, `endTurn` (menu, problem, name, read, forecast, search), `progress`, `value`, `cardText`, `tierWord`, `scales`, `standing`, `fellToWin`, `atZero`, `defeatEnemies`, `coming`, `cleared`, `counts`, `amountNow`, `relicWorth`, `cardWorth`, `cause`. Where things live (hunter and kin as chassis foes, followers in the module's state, the hand kept by the chassis's static), the payload's form, the turn's order. The fight asks no change under `yard/packages/core`. Five things T4 checks first. This seat read the contract and the judges' engine checks; it compiled nothing against the engine. | section 6 (6.1 `fall`, 6.2 `ink`, 6.3 asks, 6.4 T4's first checks) |
| Three or more growth systems (L9) | Six: sources, the floor, grown (inside a fight); the deck, practice, keepsakes (across the run). Each with how it grows and what it multiplies with. | section 7; the plan's `growth`, 14.1 |
| The risk module writes none of the defining module's state (L62) | `ink` writes `["ink"]` only. Its halving is in its own `beforeBlock` (a hit lowered, never raised); its bill lands through its `draw` member and a flagged hit; its count is shown as a chassis status on Maren, which `fall`'s cards read. It calls no member of `fall`. A kin killed by ink's keepsake sinks because `fall` reads the dead itself. T4's test: `fall`'s state compared around every `ink` member, and a planted `ink` that takes from the fall is stopped (promise 17). | section 5; 6.2; promise 17 in 14.2 |

## The brief's task, item by item

| Item | Where |
|---|---|
| The contract, the two modules apart | sections 5 and 6 |
| Growth systems | section 7 |
| Routes, each scaler with what the player arranges; none reaching its height alone | section 8.1; read in 15.3 |
| The example fight as decided | section 9: a trace of the joined simulation, eight turns |
| What T4 builds first, and a test for each promise | 14.7; 14.2 (27 promises) |
| The plan: promises, forks, growth and routes, the risk resource, statuses, what a check counts, every count with its sentence and claims, core mechanics by their counts | section 14 (14.1 to 14.7); statuses in 8.4 |
| What was taken from each draft and dropped, and why | section 2 |
| Where the judges disagree, decided, with how to overrule | section 2, second table; section 16 |

## What was taken and dropped, in short

- **draft-2**: the definer, the table, the hunts, the run. Dropped: its arms (not paid; a bill that raised a hit), the
  hunter's heal, a guard's damage back on the hunter, flat Bold, its core flag for the hand.
- **draft-4**: its risk, ink. Dropped: the Light as definer.
- **draft-codex**: Maren's Bite, no healing in a fight, the contract's shape, the four-arm route proof. Dropped: the
  falling card as definer, Pressure.
- **draft-3**: the story's line as the fall's reason; Pick Through as a fork's other arm. Dropped: scraps that fall by
  themselves, Seen.
- **draft-1**: the hand's limit as Maren's arms. Dropped: eating on every kill, Murk.

The judges ranked three different drafts first. Decided: draft-2's fall as definer (the rows judge's first; the only
definer measured as the game), draft-4's ink as risk (the bold judge's), draft-codex's contract shape (the buildable
judge's). To overrule the definer: build draft-codex's falling card as `fall`; ink, Bold and the Bite go with it.

## The joined simulation's readings

Dev and confirm seed pools of the simulation's own; 200 runs or fights a cell; 95% intervals.

| Reading | dev | confirm |
|---|---|---|
| Runs won, searching player | 21.5% [16.4, 27.7] | 18.5% [13.7, 24.5] |
| Runs won, greedy; random | 0.0%; 0.0% | 0.0%; 0.0% |
| Runs won with eating forbidden; with the fall empty | 1.5%; 1.0% | 0.5%; 1.5% |
| Runs won with ink forbidden | 13.5% [9.4, 18.9] | 14.0% [9.9, 19.5] |
| Runs won with Maren's Bite forbidden | 14.0% | 14.0% |
| Inks a fight; second inks; third or later (searching) | 1.54; 0.41; 0.18 | 1.49; 0.38; 0.18 |
| Single fights won: searching; greedy; random | 90.5%; 71.5%; 6.5% | 87.5%; 69.5%; 5.5% |
| The never-striking player: fights won; fights at the turn cap | 0 of 200; 0 | 2 of 200; 0 |
| Scaler with partners over the starter, late window: Shoal; Gorge; Vent; Ink | 3.96; 1.96; 1.61; 0.70 | 4.06; 2.03; 1.58; 0.69 |
| The same alone three times: Shoal; Gorge; Vent; Ink | 1.49; 1.77; 0.92; 1.02 | 1.55; 1.79; 0.92; 1.00 |

Found while building it, mended, and read again: a player who never struck could stand at the turn cap under three
smaller forms of Bold (document, 15.4). The form decided leaves none of 400 fights there.

## Asks

Filed by this seat in `run/asks.jsonl`, to the harness lane, open: `T3-stress-hunter` (the routes stress on the foes
`fellToWin` names only), `T3-button-screens` (`HubAt` on the shop and the removal screen), `T3-follower-aim` (not
blocking). Kept from the drafts: `T3-settings`, `T3-weights` (the same ask as `T3-reward-weight`; it must reach the
shop's stock and an Unknown's pick), `T3-routes-board-growth`, `T3-wait-first-strike`. Not needed by this pick:
`T3-hand-kept`. The story's, apart from the pick: `T3-ways`, `T3-page`.

## Late notes

Read before starting, at each append to `run/notes/T3-r1p0-synthesis.md`, and before finishing: 65 rows, LN2001 to
LN2065. The rows placed at T3 are answered in the document: LN2004 (11.1), LN2005 and LN2006 and LN2030 (11.2), LN2008
and LN2031 (11.3), LN2011 (13), LN2013 (8.1), LN2014 (8.2), LN2022 (LN2019 to LN2021 are not this game's), LN2028
(3.5), LN2029 (10, fork F1), LN2041 (11.3; open item 3), LN2042 (12; 8.3), LN2043 (12), LN2057 (1; 6; 3.1), LN2059
(8.2, 5, 15.3; forks F8 and F2), LN2062 (11.2 to 11.6). The return lists every row.

## Done

- One mechanic written whole, with its contract, its plan and an example fight traced from play.
- A joined simulation of the decided rules, read on two seed pools, with each part removed and each scaler assembled.
- Three asks filed.
- No commit: the stage's end commits. Nothing outside the gameplay lane's `docs/yard/pelagic/`, this report, the notes
  and three lines of `run/asks.jsonl` was written.

## Open, worst first

1. Gorge and Vent read weakly as routes: Gorge's partners add little over its scaler alone, and Vent's height is low.
   Levers are forks F5 and F6.
2. Ink is paid as a risk and does not read as a line: its readers are one-shots, and its lasting form scales alone.
   Fork F7 names the form to try.
3. No win of the simulation rides Vent, so LN2041's worry about Heat is not answered by play.
4. Upgrades that change what a card does (LN2062d) are written and were not played.
5. A one-colour, a splash and an even deck were not played apart (LN2059a): fork F8, T5's.
6. Ink's worth to a run is likely and not proved on the confirm pool at 200 runs: the intervals overlap.
7. The deck foe was not played under the decided rules (LN2029): fork F1, T5's.
8. Seven asks are open with the harness lane. The fight can be built with all of them open.
9. The pool's sizes, the shop's stock and catch's ranges are stated and not measured; the ranges were not verified on
   the wiki.
10. No card title was checked against Magic's card list.
