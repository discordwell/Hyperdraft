# T3 r1 p0 draft-3: Quiet

Stage T3 (mechanic) of `beast` (*Everybody Back In*), round 1, draft-3, 2026-12-10. A blind draft. Work is in the
gameplay lane's checkout (`yard-trunk-lanes/harness`, branch `yard/beast/T3`), uncommitted. Paths are from that lane's
root unless they start with `run/`.

- The draft: `docs/yard/beast/mechanic/draft-3.md`.
- The simulation and its outputs: this seat's scratch folder (`pnpm yard stage scratch T3 --game beast --round r1
  --part p0 --seat draft-3`): `sim.py`, `results-dev.json`, `results-confirm.json`, `routes-dev.json`,
  `routes-confirm.json`, `example.txt`; `first-pass/` holds the route read before the cards were renamed.
- Notes: `run/notes/T3-r1p0-draft-3.md`.

## The mechanic in one line

No energy and no damage: every card the Beast plays frightens the whole room, and when he presses play everything
frightened to its nerve runs, out of an open door if there is one and into his cage if not, so a turn spends only as
much noise as his shut doors and cage room can take.

## The gate, part by part

The words of T3's gate in `yard/harness/graph.ts`, each with what was done and where.

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | Two modules, `cage` (defining) and `prize` (risk), each member named against the contract: state, `init`, hooks, `cleared` (`most` 3), `enemyOp`, `intentHidden`, `progress` (never falls), `value`, `scales`, `coming`, `observe`. A fight ends by the cleared room with caught things off the board; no `won` is asked. Three core asks named for T4: a `cage` verb, the `cardPlayed` hook, enemy health as an unused part | draft sections 13, 14 |
| Three or more growth systems (L9) | Hype, the lock, the pile, cage room in a fight; the deck, better faces, trophies over the run. Their product and three arranged routes | draft section 8 |
| The risk module writes none of the defining module's state (L62) | `prize` hears the cage's events at the turn end, keeps its own told list, bills at a later turn's start through the chassis's arrival; the door a thing opens coming in is the cage's own rule. In the simulation the two are separate functions over separate state | draft sections 5, 13; `sim.py` `prize_*` |

The brief's asks of every draft:

| Ask | Where |
|---|---|
| One sentence on what is scarce in a turn | draft "On one page" and section 1 |
| Its engine size from the research's account | draft section 14: M, the `cardPlayed` hook; the rest S |
| A whole example fight, turn by turn | draft section 16: the Porter at the gate, from `example.txt` |
| Three or more growth systems that multiply, and each archetype's route: its scaler, what the player arranges, why it does not go off alone | draft section 8 |
| The research's copy checks, a line each | draft section 15 (16 lines) |
| Hidden intent only with a visible answer, named | draft section 6: Hiding, answered by any card that frightens it by name |
| A place for the story's built things, and what is made from what | draft section 11 |
| The late notes' sketch worked out honestly | LN7's hundred days, built as given and measured against L75's variant (draft section 3) |
| A throwaway simulation with a random, a greedy and a searching player over the same fights, with its population | draft section 17 |
| Each route's scaler read alone, with partners, and among random cards | draft section 17's route table |

## What the simulation says

Population: 25 fights from the story, 20 seeds each of the dev and confirm pools, 3 players, both variants of the
hundred days (6,000 fights); act runs with health carried, 10 seeds a pool, each player, each variant (360 runs).

- The searching player wins 100% / 99.8% of single fights, greedy 97.6% / 97.6%, random 34.6% / 37.2%. With health
  carried, the searching player clears acts 1, 2 and 3 in 100, 90, 70% (dev) and 100, 70, 70% (confirm) of runs;
  greedy in 70, 0, 0% and 60, 20, 0%.
- The decision is real: the searching player leaves a card unplayed in 67% of turns, lets a thing out 0.07 times a
  fight against greedy's 1.15, and is cornered about a quarter as often.
- The hundred days change no win; with them a caged Keter gets out 0.157 / 0.121 times a Keter fight, without them
  0.193 / 0.171.
- Routes (dev, then confirm): with their partners Loud reads 3.72 / 2.96 and 3.86 / 3.11, Shut-in 6.36 / 8.24 and
  6.45 / 8.26, Pile-in 2.03 / 4.51 and 2.07 / 4.58 (a crowd of one / two things a turn), against `routes.line` read
  from `targets.ts`; alone each reads 0.99 to 1.66.

## The owner's rows for this stage

| Row | Met |
|---|---|
| L13-story (the story exists before the mechanic) | The draft is built on T2's synthesis: its doors, cage, chalk, plan, Porter, Director, Counting Man and the built things of its section 12 |
| L13-style (the style exists before the mechanic) | T6's kept style, `gloss`, framed as his video; the play button is the press, and the camera is dress |
| L17 (one defining mechanic, straight after the theme, before content) | One defining module, `cage`; the pool in section 7 is a draft's, for A3 to replace |

## Lines this stage carries

| Line | Where |
|---|---|
| L5 (the reference game read, other deckbuilders too) | section 1 reads the reference game's turn for its reason, and delve's 18 deckbuilders' finding |
| L21 (relics that lift a constraint) | section 9: the Bottomless Cage, Doorstop, Indoor Voice |
| L25 (a few archetypes) | sections 7, 8: Loud, Shut-in, Pile-in |
| L27 (buffs and debuffs, applied and read) | section 7's status table: eight statuses, each with appliers and readers |
| L28 (something pays for variety) | Never Seen Anything Like It; the trophy Mixed Bag |
| L80 (reasons, not numbers) | section 1 and section 3 cite the format's and the reference's reasons |
| L133 (snowballing stays) | the pile: one catch can empty a room (section 16, turn 4) |
| P1 (a compounding payoff keeps a steep cost of its own) | section 8's last column |
| P17 | this report ends with what was done and what is open |
| B5.14-office | section 12: services are rooms on the plan, each costing an encounter; home is the block in every act; no free act |
| LN7 | section 3: a hundred days as given, dated, with L75's variant and both measured |
| LN10 | section 7: cards named for formats or the Beast's own words; `belongs.py check` on the draft flags only the copy checks' own citations of other works |
| LN12-cage | no damage anywhere; a fight is won only by cages (section 2) |
| B5.25-kind | section 1's paragraph on the two kinds |
| B1.4-risk-relics | section 9: Second Prize, Consolation Prize, Cheap Prizes |

## Late notes, as the file stood at my last read

LN26 to LN28 were added while I worked; all three are placed at T7.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | taken | the Beast is the one who cages; every fight is won only by his cages (sections 1, 2) |
| LN7 | taken | the hundred days built first as given, dated, with L75's variant, both measured (section 3) |
| LN8 | taken | the Site's people are caged like the rest (Safe class); the win is nothing loose; no way out is a win (sections 4, 10) |
| LN9 | taken | the turn is of both kinds the theme names (section 1, B5.25-kind) |
| LN10 | taken | card names send up formats or are his own words; `belongs.py check` flags only cited works (section 7) |
| LN11 | taken | his cheer is what frightens them; the things still hit hard and a cornered thing twice as hard (sections 1, 2) |
| LN12 | taken | no damage, caging only; no real entry; names held to the belongs lists; horror is the room and the things (sections 2, 15) |
| LN13 | taken | three routes, each scaler with what the player arranges, read three ways (sections 8, 17) |
| LN14 | not mine | placed T4 (the module's `scales`); the draft names each scaler's words for T4 (section 13) |
| LN15 | not mine | placed T2 (its round 3) |
| LN16 | not mine | placed T6 (its scratch and treatments); its own-folder rule is kept: every scratch file is in this seat's folder |
| LN17 | taken | the play button is the press that ends the turn and says so (rule 10) |
| LN18 | not mine | placed T2 (the screen as a video); the mechanic keeps the camera as dress and the views out of play (section 11) |
| LN19 | taken | their fear of him is how every fight is won (section 1) |
| LN20 | not mine | placed harness |
| LN21 | not mine | placed T2 (the branching map); the mechanic reads the plan's rooms as given (section 12) |
| LN22 | not mine | placed T6 (seeing ahead on the map) |
| LN23 | not mine | placed T6 (the in-universe map) |
| LN24 | not mine | placed T6 and T2 (the video dress); rule 10 keeps the play button saying End turn |
| LN25 | not mine | placed T6 (like and subscribe in the screen's dress) |
| LN26 | not mine | placed T7 (the fight screen as a video) |
| LN27 | not mine | placed T7 (the joke by the end-turn control) |
| LN28 | not mine | placed T7 (old things' attack poses) |

## What is open

1. Shut-in's reading among random cards sits at the growth line in the crowd shape (2.46 [2.24, 2.68] dev, 2.55
   [2.32, 2.81] confirm): about two random fillers in five hold a chalk card. If `bold.spike-proved` fails it on T4's pack, the lever is the
   lock's step or a narrower chalk card, never a cap.
2. Pile-in reads under the line in rooms with one thing coming a turn (2.03): it is a crowd route by design.
3. The simulation's players see every intent; Hiding's measure (B5.23) is T5's.
4. The core asks (`cage` verb, `cardPlayed`, enemy health unused) are named, not filed: T4 files them if this draft's
   turn is kept.
5. The hundred days barely bind under the jump; the owner picks the variant at stop 1.
