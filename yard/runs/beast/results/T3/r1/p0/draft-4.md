# T3 r1 p0 draft-4: One slam a turn

The draft is `docs/yard/beast/mechanic/draft-4.md` in the gameplay lane of `beast` (the folder `pnpm yard stage where T3
--game beast` printed: `yard-trunk-lanes/harness`, branch `yard/beast/T3`). It is uncommitted, as the brief asks.

The throwaway simulation is `sim.py` in this seat's scratch folder (`yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-4/`),
with `results.json` and `run.log` beside it. `python3 sim.py --seeds 40` writes the results in about 85 seconds, in one
process, from the standard library. A rerun gave the same file.

## The design, in four lines

- **Scarce in a turn:** the slam. The Beast shuts one cage a turn, on one thing at or under the chalk line on its
  fight bar. Its class sets how low the line sits. There is no energy.
- **The turn:** play any cards, then press play to slam one thing. The slam scares every thing still loose. A thing
  pushed to zero bolts: it gets away, the rest take heart, and it comes back in next turn nearly fresh. A bolt never
  wins a fight. The room clears only when every thing is in a cage (LN12-cage).
- **The hundred days (LN7), built as given:** a cage with a hundred chalk marks, and every loose thing walks in. The
  marks come from slams and chalk cards, never from turns. The no-clock variant (L75) is beside it: lines rise one for
  every ten marks.
- **The risk module, `promises`:** prize cards buy something now. Each promise is billed 2 health at the next turn's
  start and carried into the next fight. It writes only its own count (L62).

## The gate, part by part

The gate text in `yard/harness/graph.ts` has three parts. No check is registered for this stage, so the session judges
each part by hand.

1. **"The module's contract fits (6.1; X4-contract.md)."** Draft section 4.2 lists every contract member for both
   modules: `slam` (defining, `secondWay` false) and `promises` (risk). It covers state, `run`, hooks, `endTurn` with
   `menu`, `problem`, `name`, `read`, `forecast` and `seeds`, and also `enemyOp`, `intentHidden`, `coming`,
   `progress`, `value`, `cardText`, `scales`, `cleared`, `observe` and `narrate`. Section 4.1 gives the size from
   `engine-costs.md` section 3: **M** in all, about 900 to 1,400 lines. Most of that is the `cardPlayed` hook the
   contract left out, plus the client's cage row. Section 3.9 explains how a fight ends with the room cleared and no
   `won` member. Section 4.3 measures the search cost: a beam of 50 beat a beam of 10 in 6 of 152 decisions (3.9%),
   with a median gap of 0.9 health. Delve's row lost on 37% of decisions by the same measure.
2. **"Three or more growth systems (L9)."** Draft section 6.1 names five that multiply: the deck, Ruth's pages
   (tiers), trophies, the block's reputation (every five caught things raise every line by one), and the room's own
   counts. Section 6.2 gives four archetypes, each a format (LN10): Count Them In, A Hundred Days, A Prize Nobody
   Asked For, and Last to Leave. Each route names its scaler, what the player arranges to feed it, how it breaks the
   game a little, its own cost (P1), and its trophy (L21, B1.4). Section 10.3 reads every scaler three ways, with
   peak means over 440 fights:

   | Scaler | Alone | Random | Partners |
   |---|---|---|---|
   | signed things at or under their lines | 0 | 0.28 | 1.44 |
   | lines' lift | 0 | 2.1 | 19.1 |
   | marks on the heaviest cage | 0.89 | 2.47 | 27.8 |
   | promises | 0.96 | 1.39 | 4.51 |
   | brace kept | 0 | 0.43 | 7.68 |

3. **"The risk module writes none of the defining module's state (L62)."** Draft sections 3.8 and 4.2 cover it.
   `promises` writes `["promises"]` and reaches the Beast's health only through a chassis hit at a later turn's
   start. It never opens a cage, moves a line, rubs out a mark or frees a thing. The only thing that opens a cage is
   an enemy operation on the defining module (the Copier and the Porter), never the risk module.

## The brief's other asks, and where each is met

- The scarce thing in one sentence: section 1.
- A whole example fight, turn by turn: section 5. It is Act 1's *A Thousand Eyes*, with the simulation's searching
  player on dev seed 4: five turns, 15 health lost, three caught, nothing bolted.
- The copy checks, each in a line: section 7.
- Hidden intent, each case with an answer the player can see and choose (B5.23): section 8. Drain hands hide until a
  card hits them. In the fog, Spotlight or a caged floodlight moth lights the room.
- The built things of a fight and what is made from what was found: section 9 (cage, chalk mark, door, camera, net,
  shelter door; cell, reputation, prize money, the last fight).
- The simulation: section 10. It runs a random, a greedy (beam 1) and a searching (beam 10) player over the same
  fights. Act 1 is 7 fights × 40 dev seeds, 280 fights a row. The routes are read over 11 fights of Acts 1 and 2 ×
  40 dev seeds, 440 fights a reading. A careless player catches 45 to 54% of what it pushes and loses 22 to 27
  health a fight. The greedy and searching players catch 95% and lose 10 to 17 health.

## Findings a reader should weigh

- **The prize route is the strongest at draft numbers.** With its partners it wins 90% of bosses; the baseline wins
  42.5%. Grand Prize's wait (the chassis's hesitate on every thing, for 3 promises) does most of that. This is fork
  F1. As it stands, the route risks `bold.one-route`.
- **The hundred deck pays a steep cost.** It wins 80% of hard fights against the baseline's 99.4%. It wins half of
  the bosses, and the rule fires in 29% of its fights. Played as given, it wins 83.6% of its fights; with no clock,
  83.9%.
- **Count Them In's height is the crowd.** In *the queue* (six things, then three) it ends the fight in 6 turns
  instead of 11. On Act 1's fights of three it saves only a turn.
- **Act 1's single fights from full health are won by nearly everyone.** The pressure has to come from health carried
  through the run, which the simulation does not model (A1 and A4).

## Decided here, and how to overrule

The draft's section 13 has the full table. In short:

- **No energy.** The one slam is the turn's budget. To overrule, give cards costs and keep the slam.
- **A bolt brings the thing back and never wins a fight.** With a bolt that took the thing off for good, the
  searching player bolted the last thing to win at once. To overrule, use fork F3's arm "gone".
- **Caged things leave the board (S)** instead of staying until the room is held (M, with a `won` member).
- **The hundred days count marks the player adds**, never turns (L76). Both variants are built and simulated, and
  the owner picks at stop 1.
- **The risk is promises**, not breakouts: a risk that frees a cage would take progress already made (L62).
- **Count Them In counts only things that signed.** Without that, it read as high among random cards (2.8) as with
  its partners (3.7).
- **The sim stays in the seat's scratch.** The brief's paths give the draft and this report only.
- **No asks filed.** The core needs (`cardPlayed`, a "caged" `how` and the verb that sets it, a zero-fight member
  that answers "fled", a scare that passes block, and a block-stays static) are listed in draft section 4.1. T4 files
  them if the synthesis keeps this draft. A blind draft's asks would land on the harness for a design that may not be
  chosen.

## What is done, and what is open

**Done:**
- The draft, `docs/yard/beast/mechanic/draft-4.md` (in the lane).
- The simulation and its results (in the scratch).
- This report.
- The notes, `run/notes/T3-r1p0-draft-4.md`.

**Open:**
- Fork F1, the prize route's strength.
- The core members in section 4.1, which no ask holds yet.
- Runs, Act 3 and the Porter, none of which the simulation models.
- The owner's pick between the hundred days as given and with no clock.
- `belongs.py check` on the draft names eight works. All eight are in section 7, where the copy checks name the
  works on purpose. No real person, brand or entry is named anywhere else in the draft.
