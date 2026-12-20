# T3 round 5, draft 3: report

The draft is `docs/yard/only-skating/mechanic/draft-3.md`, from the gameplay lane's root. Notes:
`run/notes/T3-r5p0-draft-3.md`.

## What it is

One design in the shape LN636 sets: the shared core built once, each attempt's own rules behind one switch
(`bargain: session | codex`), the side by side's six questions left open. The draft writes the shared core in full,
names every rule behind the switch (its section 4), and adds to the shared core only what the owner's words ask and
neither attempt finished: god tricks for grind, Hands and flip paid for the lead kind only (LN521, LN522), the
closing-in hit counted from the last landing (LN180, LN619), spots keyed by the story's shapes (LN616, LN617, LN638), the
star at hard fights, bosses and the park (LN618), offers drawn from all four gods (LN632), a Bailiff who hits in his
god's manner (story 3.3, LN577), two rails' Bailiffs on Velvet's account (LN633), Spire's gold and one shop (LN538 to
LN541), two or three hard fights an act (LN552).

Its throwaway simulation plays both attempts in one engine: each attempt's own cards, blessings and parts from its
`rules.json`, the story's cases (37 fights, 15 parties), one road, the same random, greedy and searching players and the
same seeds, each arm at its own foe shape and one level.

## The gate, part by part (`yard/harness/graph.ts`, T3)

- **The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`).** Draft section 16: `line` (defining) and
  `debt` (risk), their state, members and events for both arms. The session's arm fits with nothing new but a core verb
  for most health. Codex's Bailiff line needs an encounter before a case, which the contract lacks: ask `T3-judge-line`
  (open, filed earlier this round) covers it. The offer at map stops waits on ask `T3-hub-at-stop` (open).
- **Three or more growth systems (L9).** Draft section 9: five (the deck, fixes, parts, blessings, the road by spot
  kind), how each is reached (LN325), how they multiply, and five routes with their scalers, read three ways (9.1).
- **The risk module writes none of the defining module's state (L62).** Draft 16.3: blessings that touch the line are
  read by `line` from public state; a Bailiff's spill is a hit flag `line` reads in `beforeBlock`; feats are public
  events the risk module hears.

## The brief's other asks, and where

- Scarce in one sentence: draft 1. Engine size from the research's scale: draft 15. A whole example fight in text, both
  arms: draft 10. Copy checks a line each: draft 14 (two broken by Codex's arm: Hades, Isaac). Hidden intent: draft 13
  (nothing hidden). Built things and what is made from what was found: draft 12. The map's stops, rows, widths and
  spacing: draft 11. Counts explained and no count twice: draft 6. The safe wait and its cost: draft 7. Core
  mechanics and their share against the floors: draft 19 (LN177) and 9.
- The simulation's numbers, LN315's five readings on dev and confirm seeds, 200 runs a cell: draft 17.

## Measured (dev, confirm; draft 17)

| | Session | Codex |
|---|---|---|
| Takes nothing, searching player, focus deck | 55%, 52% (beats Lord 92%, 90%) | 52%, 48% (64%, 58%) |
| Judge against taking nothing | −5.5, −10.0 points | 0.0, 0.0 |
| One at a time | −24.5, −19.5 | +6.5, +9.0 |
| Takes everything | 6%, 8% | 0%, 0% |
| Even mix against focus and splash | +25.5, +25.5 (fails LN510) | −4.0, −4.0 |
| The 540 and the starter alone beat Act 2 | 192, 190 of 200 (2, 3 without) | 127, 123 (0, 0) |
| The secret road, the arm's planner | 0 redeemed | 0 redeemed |

## Carried and dropped (against `run/results/T3/r2/` and the trunk's synthesis)

Carried: the open line landed or ridden, spin and the 720 as four, the weighing player and Walk on (LN597), the
parties' moves, the zine's page with `opens: "fork"`, cans as the pack has them. Dropped: the bail and Hold (LN500,
LN501, LN600), spin unwinding (LN599), the +2 a ride (LN619), the five gifts, Breath and Winded (LN564, LN624, LN353),
the bail-or-boss Bailiff who takes the gift (LN561, LN566), the 720 as the only way out (LN498, LN611). Draft 18 has the
table.

## Open, worst first

1. The session's arm fails LN510: its even mix beats focus and splash by 25.5 points on both pools.
2. Neither arm's judge gains from the gods; LN567's live choice has no visible case where a blessing pays.
3. The 540 carries two acts alone in both arms (LN512).
4. Codex's arm's price at taking sits on the research's Hades and Isaac copy lines.
5. No player here reaches the secret ending in either arm.
6. Codex's Bailiff line needs core (`T3-judge-line`); the offer at map stops waits on `T3-hub-at-stop`.
7. Codex's sixteen parts miss the relic floor of three a kind.
8. Blessings and parts are level in neither arm, and the owner's two named parts do not read strong (LN603).

## Files of the simulation

The scratch folder of this seat holds `sim.py` (both arms), `readings.py`, `extra.py`, `routes.py`, `trace.py`, the
scripts run under the worker lock (`exp.sh`, `both.sh`, `routes.sh`), and `out/` (every cell's runs as JSON, the
readings on both pools). They are throwaway and not committed.

No follow-up automation is offered (P17).
