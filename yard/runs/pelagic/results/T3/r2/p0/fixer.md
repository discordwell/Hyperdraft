# T3 r2 p0: the fixer's report (Pelagic, the mechanic)

The object is `docs/yard/pelagic/mechanic/synthesis.md` in the gameplay lane. Three lookers found 48 faults in it
(`run/results/T3/r2/p0/looker-rules.md` R1 to R22, `looker-screen.md` 1 to 13, `looker-first-timer.md` F1 to F13).
Each is mended at its cause in the document. Two new test files hold the mends. Nothing under `yard/packages` changed:
every fault was the document's, and core already holds what the mends need.

## What changed, by file

| File | What |
|---|---|
| `docs/yard/pelagic/mechanic/synthesis.md` | every finding mended (table below); section 15.6 reads round 2's mends in the simulation; sections 16 and 17 updated |
| `yard/games/pelagic/test/mechanic-contract.test.ts` | new, 17 tests: each module's table against core's `Mechanic` type; 14.4's counts against core's count types; and four plays on core's engine (an empty deck and the exhausted pile; `pocket` at the turn's end; a bill as a hit under L62; a hunter felled with its kin standing) |
| `yard/games/pelagic/test/mechanic-words.test.ts` | new, 45 tests: the button's lines held to the research's `table.py answer`; a scan of 11.6 for a number raised; the terms table's kinds and words; the bridges two a pair; the slice built whole; `plan.core` acted on by cards; and one sentence a looker found missing or wrong, for each other finding |

How the tests were checked:

- On the mended document, all 104 of the game's tests pass (`vitest run games/pelagic/test/`).
- `tsc -p games/pelagic/tsconfig.json` is clean.
- On round 1's document, 57 of the 62 new tests fail. The five that pass are the four plays on core's engine and one
  member check. The four plays pin the core facts the mends rest on, so they hold either way.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered for it, so it is read by hand.

| Part | What was done | Where | Held by |
|---|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | Both tables now name every required member: `id`, `role`, `secondWay: false`, and for `ink` also `tuning`, `rules`, `check` (R2). The non-member `defeatEnemies` row is folded into `cardOp`. The six counts of 14.4 are stated in core's own values: `on`, `CountSource`, `CountMove` at `CountGate`, `empties`. A follower's grown is shown in its numbers, since a follower is no foe (R3, screen 8). A laid source's card stands in the exhausted pile, and `standing` names it (R4). The hand is kept by core's `pocket` keyword on every card, so no relic is needed (R5). `observe`, `narrate` and `tell` are named (screen 4). The preview's channel is `endTurnPlan` (screen 5, F1). `fall.cardOp` pays mana, since `economy.energy` is 0 (R21) | sections 6, 6.1, 6.2, 14.4 | `mechanic-contract.test.ts` |
| Three or more growth systems (L9) | Still six: sources, the floor, grown, the deck, practice and keepsakes. The floor is now capped at six a side, and each system still grows | sections 7, 14.1 | unchanged |
| The risk module writes none of the defining module's state (L62) | Ink's bill lands by `loseHp` and is not a hit. Core's `dealHit` on Maren would run `fall`'s `beforeBlock` inside `ink`'s turnStart, and that member writes (it spends Away). On core, that throws L62 (R6). Black Water, and every card that reads inks, is now `fall`'s. When the hunter falls, `fall` makes the kin flee in the same call. Core wins only when no foe stands, so `ink` felling the hunter would leave the kin standing (R7). No member of `ink` runs one of `fall`'s, so 6.4's reconciling never runs inside the comparison | sections 5, 6, 6.1, 6.2, 6.4 | `mechanic-contract.test.ts` |

## Each finding, its mend, and where

| Finding | Mend | Where |
|---|---|---|
| R1: the last boss is the easiest fight (LN74) | Carmine's ring of four squid shows Eat 2, Strike 3, Guard. The whale's food is now a race. Runs that reach him win 69.2% and 63.6% (was 98.1% and 96.4% with the other mends), and he takes 38.1 and 40.3 health | 4, 10, 12, 15.6, decision 19 |
| R2: `secondWay` undeclared | `false` in both tables, with the reason | 6.1, 6.2 |
| R3: counts' claims outside the contract | 14.4 rebuilt in core's values. Mana's move is `play`; ink's are `costs` at `turn-start` and `hurts` at `card`. Grown is `on: foe`, and Bold has no core mechanic | 14.4, 6.1 |
| R4: a laid source's card has no place | the exhausted pile, by `toExhausted`; named in `standing`; promise 29 | 6, 6.1, 14.2 |
| R5: the kept hand's static has no carrier | core's `pocket` on both faces of every card. `fall.check` refuses a card without it, and `cardText` words every card. Promise 28 | 2, 3.5, 6, 6.1, 16 row 17 |
| R6: the bill runs `fall`'s `beforeBlock` under L62 | The bill is `loseHp`, and Away lasts the round. The bill is not a hit for Don't get touched. The refusal is judged on the shown numbers, and a bill never takes Maren below 1 | 5, 6.2, 8.4, 12, promises 16, 17 |
| R7: a hunter felled by `ink`'s card leaves kin standing | Black Water moves to `fall`'s `cardOp`. Every wound to the hunter is `fall`'s, and the kin flee in the same call. A hunt's case has no step, so it is won by clearing the room | 5, 6, 6.1, 6.2, promise 12 |
| R8: the button is not the research's rule | The research's rule (7.1) is used. The example deck reads "7 sources: 4 Glow, 3 Drift, for a curve of 1.5" with "Drift is 1 short of casting Bosun on turn 2 nine times in ten.". The starter reads "5 sources: 3 Glow, 2 Drift". Maren holds 8 in section 9 by her own overrule | 9, 11.1, 11.2, promise 20 |
| R9: Win in a crowd pays for lingering | read only in the Blue Shark's fight, at three followers, as the story places it. The text says why waiting earns nothing | 12, decision 28 |
| R10: the deck foe ramps on the turn's number | it lays its own sources, and its hunter grows by eating and Bold | 10 |
| R11: the Eel pays for what every deck does (LN297) | "Your Gulp followers get +2/+2 for each bite, not +1/+1." It reads 1.16 alone, where round 1's read 1.36 | 8.1, F5, 15.6 |
| R12: practised forms raise one number | new forms for Whisk, Lanternfish, Sea Cucumber, Lantern Shark, Pelican Eel and Jet Away | 11.6 |
| R13: the Bite is always taken on a quiet turn | its price is 2, then 1 more each time in a fight; fork F13. Quiet turns bitten: 87.9% and 87.3% (was 98.8% and 96.1%) | 1, 3.2, 3.4, 14.3, 15.6 |
| R14: the first ink is taken at no price | the first ink of each fight is given, with its bill. Choice starts at the second. Fork F2 | 1, 5, 6.2, promise 15 |
| R15: core names Bold, which no card acts on | `plan.core` is `mana`, `the fall` and `ink` | 14.1, 14.4 |
| R16: one look at the deck | Feather Star and Pick Through join the pool. Pick Through pays for a second look in a turn. F9 re-armed | 8.1, 14.3 |
| R17: T4 told to build 32, and no Glow-Heat bridge | T4 builds the slice whole, 56 (LN2063a). There are six bridges, two for each pair: Glass Shrimp, Scale Worm, Pyrosome and Hot Light are new, and Slime Eel now costs {G}{D} | 8.1, 8.2, 11.4, 14.5, 14.7 |
| R18, F9, screen 12: rule words without a term | Section 13 is whole. Kinds are only status, keyword, symbol or term. No row points to a section. An intent and an order of one word each have a row | 13 |
| R19: the keepsake pool is not sized | 20 in the slice and 60 in the full game, from 14 keepsakes shown a run (LN340) | 8.3, 11.4, 14.5 |
| R20: an Unknown's "pick" against "none hands over a card" | a priced exchange, never a free pick | 11.3, 12, promise 21 |
| R21: numbers left unsaid | Maren's health is 80, with a heal to nine tenths at each act's seam. The run starts with 60 catch, and a boss pays 95 to 105. Prices are given for uncommon and rare cards and for keepsakes. The floor holds six. The means of LN77 are named. `cardOp` pays mana | 3.2, 6, 11.1, 11.5, 12 |
| R22: power-ups that keep no place | Hollow Stone's cost: the hunt's Eats take twice as much. Fork F14 holds LN139 and LN141's measures. No practised form pays a defence twice | 8.3, 11.6, 14.3 |
| Screen 1: the floor has no limit | six a side in two rows. The kit fills six and the rest wait for a place. A fry at a full floor does not join | 3.1, 3.2, 12, promise 30 |
| Screen 2: orders have no marks or gestures | a mark and a line for each order; a ring opened by tap or key; drag to a chip guards, drag to the fall eats; tend is set from the ring only | 3.1 |
| Screen 3: a guard and a block are one line | guards are solid lines to the intent chip, numbered; a kin's block is a red bar, never a shield | 3.1, 3.3 |
| Screen 6: "Lit" on a floor always drawn lit | the state is "Glowing", drawn as Glow motes; the mark is "At glow"; a source with mana left is "unspent" | 3.1, 3.2, 8.4, 13 |
| Screen 7: picking cards to spend uses the play press | a spend step after End turn is pressed | 3.2, 6, promise 3 |
| Screen 9: the strip at rest | it shows only while the round resolves | 3.2 |
| Screen 10: two displays of mana | one mark a colour with its sources and unspent mana; that is the count | 3.1, 14.4 |
| Screen 11: the bill in two places | on the Inks count and the ink's button only | 3.1, 5 |
| Screen 13: the deck foe's hand has no place | a face-up row along the top of the floor | 10 |
| F2: Bold's saying | the trigger is kept and its words now state it (striking into a wall counts; a tend is a wait) | 3.4, 8.4, 13, 14.4 |
| F3: "this turn" through the hunt's turn | "round" is a term; Curl Up, Grab, Jet Away, Out of the Cloud, Dazzled, Grabbed, Glowing and Away last "this round" | 3.2, 3.5, 8.1, 8.4, 13 |
| F4: size undefined | size is power plus toughness now; a tie goes to the first to join, or for kin to the leftmost. Sinking reads printed toughness without the word | 3.2, 3.3, 4, 13 |
| F5: an Eat on nothing | `problem` refuses it. Eaters eat in join order. The popouts say when each thing happens | 3.2, 4, 6.1, 13, promise 7 |
| F6: three raisers, two counts | the hunt's Feed is renamed Eat N; a Grow adds to Grown | throughout; 13, 14.4 |
| F7: "Sunk by you this turn" | renamed "Put down by you this turn"; the Keeper's line says it | 8.1, 13, 14.4, 14.6 |
| F8: the Eel's line names no one | R11's line names the Gulp followers | 8.1 |
| F10: what lights the floor | the Glow source's line says so; the Glowing popout names its makers and At glow | 3.2, 13 |
| F11: a guard on the hunter is not listed as changed | a 3.5 row; the guard order's popout says it | 3.5, 13 |
| F12: the hand's limit is not on the screen | it is shown beside the hand, with a line when it falls to seven | 3.1, 3.2, 13 |
| F13: two deeds say one thing and are read as another | "Win with Bosun and Whisk both on the floor"; the bill is no hit | 12 |
| (costs in braces) | a line says the braces are the document's shorthand and are never printed | the head |

## What was measured

All of this is in the r1 referee's simulation, copied to this seat's scratch folder (`sim/`), with each mend behind a
switch. The runner was `slot.ts`, under the worker lock. The players are the searching, greedy and random ones. Pools
are dev and confirm, 200 a cell. The numbers are in the document's 15.6, and they are read there, not here.

In brief:

- **Runs.** Under all of round 2's mends, runs are won 18.0% and 17.5% (round 1: 21.5% and 18.5%).
- **Single fights.** Fights are won 93.0% and 91.0%.
- **The player who never strikes** wins 2 and 0 fights of 200. No fight reaches the cap.
- **Each mend alone.** The first ink given free lifts runs to 34.5% and 31.5%. That is a gift, so it was refused.
  Given with its bill, runs are 20.0% and 15.5%. Round 2's three hardening mends together give 11.0% and 10.5%. The
  research's button alone gives 23.5% and 28.0%.

## Decisions an owner would have been asked

All are listed in the document's section 16. Rows 19 to 37 are new. Rows 6, 13, 15, 17 and 18 are revised. The main
ones are in this result's `decisions`. Each can be undone where its row says.

## Late notes

- Read at the start: LN2001 to LN2066. LN2066 came after the brief.
- Read at each append to `run/notes/T3-r2p0-fixer.md`.
- Read before finishing: LN2067 is new (placed T4). It says the three measure asks are built on the trunk as
  `Mechanic.measures`. Section 6.3 names it, so T4 finds it.
- This result's `late_notes` lists every row.

## Done

- 48 findings mended in the document, at their causes, with nothing changed under core.
- 62 new tests. 57 of them fail on round 1's document, and all pass on the mended one. The five that pass on both pin
  the core facts the mends rest on.
- Section 15.6: each mend measured alone and all together, with Carmine's fight in whole runs and the Eel's four forms.

## Open, worst first

1. Gorge and Vent read weakly as routes. The Eel no longer pays alone, but it does not lift its partners: 1.57 and 1.58
   against 1.54 and 1.58 (17, item 1). Worst 2.
2. Ink is a risk that is paid, not a line (17, item 2). Worst 2.
3. Heat is not ridden: one win of 400 rides Vent, and the new bridges were not played (17, item 3). Worst 2.
4. The Bite is still taken on most quiet turns, 87.9% and 87.3%. Fork F13 reads it at T5. Worst 2.
5. The practised forms, round 1's and round 2's, are unmeasured. Fork F10. Worst 2.
6. These round 2 rules were not played: the new cards, the floor's six, size, the spend step and Hollow Stone's cost.
   Worst 2.
7. Carmine in single fights with a weak deck is won about one fight in three. He may now be too hard there. That is
   T5's read on Hard. Worst 2.
8. One colour, a splash and an even mix were not played apart. Fork F8. Worst 1.
9. Ink's worth to a run is not proved on the confirm pool. Worst 1.
10. The deck foe was not played under the decided rules. Fork F1. Worst 1.
11. The run's asks are T4's (LN2066). `Mechanic.measures` is not yet in this lane (LN2067). Worst 1.
12. Pool sizes, the shop and catch are stated, not measured. Prices are not verified on the wiki. Worst 1.
