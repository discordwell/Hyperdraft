# T3 r2 p0 revise: the mechanic, revised against round 1's referee

Round 2 of beast's mechanic answers the nine findings of round 1's referee (LN31), worst first. The work is in the
gameplay lane of `beast` (branch `yard/beast/T3`, uncommitted): the document
`docs/yard/beast/mechanic/synthesis.md`, revised in place, and its simulation in
`docs/yard/beast/mechanic/synthesis/`. Section numbers below are the document's. Its section 24 is the same list
as a table.

**In short.** The mechanic is still the pen, with noise as a card's price. Three rules changed, each on a reading
and each with a switch: the Beast now goes through his deck every two turns, so a card found no longer costs the
deck by its size; a day passes only for somebody behind the door; and a thing the pot brings in takes its share
of it. The routes are four, two that break nerve and two that break strain, and no one of them stands above the
rest. The run on the Site's plan is written as the content's map. Seven asks were filed.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered, so the session judges it by hand.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | The four members round 1 left unstated or misfit are stated. `endTurn.forecast` is absent, because the member lists card fires and the press fires none; the screen reads core's `endTurnPlan` for each of the two payloads. `endTurn.cards` is the empty list. Every card aimed at a thing carries the pen's `aimed` event and the pen is given its target. Shaken is set again in the press. Every reader's event is named. The new hand is the contract's own `draw` member. What core still lacks is filed: `T3-card-aim`, `T3-plan-about`, `T3-played-out`, beside round 1's three | 11.1, 11.4 |
| Three or more growth systems (L9) | Four, as round 1: the deck, Ruth's pages, trophies, the block. The deck now grows the hand with it, and a card found is never a cost by the deck's size | 6, 2.2, 14.9 |
| The risk module writes none of the defining module's state (L62) | Unchanged from round 1: `dare` keeps its own list, hears the pen's public events, bills a hit and pays prize money. Its test is promise 18 | 5, 11.2, 11.3 |

## The nine findings

| # | Worst | The finding | What changed | Where |
|---|---|---|---|---|
| 1 | 4 | The spike was read in a stand-in's long room, and fights ranked the routes the other way | Each route is read in fights of Act 2's and Act 3's things, and in a long room that holds a crowd, beside round 1's long room. The route list is settled on both: four routes. The pot and Hype break nerve and clear `routes.line` with their partners. The hundred days and the full house break strain and are read in fights, because the long room raises nerve only and its player never holds a door. The full house is put back as a route. What the pot is for is said: rooms and crowds, not a boss | 7.1, 7.2, 7.4, 14.8 |
| 2 | 3 | Four members did not fit the contract | As the gate's first part above | 11.1 |
| 3 | 3 | The map is T3's, and there was no run layer | The plan is written in the terms of the content's `map`: nine kinds with what each does, eleven rows, widths of three to four, weights, three rows every path runs through, the Rest row under the stair, Unknown hidden, a flag for each Hard room walked past. I made 300 plans with the core's own maker: none broke a rule. What the map cannot say yet is one ask | 10.6 |
| 4 | 3 | Enemies that grow were not in the document | What grows by act, in the mechanic's numbers: nerve and strain half again and twice, hits by less, heads, the class mix. The number a deck must meet is its bars in a cycle against the strain behind one door. Fork 3 has a second axis for size | 10.5, 15 |
| 5 | 3 | A find made the deck worse | Settled in the rules, as LN31 asks: he goes through his deck every two turns (half of a fresh pile, then the rest), so every card comes round as often as a starter card does whatever the deck's size. And no card is played twice in a turn. A measure is named for T5, with no fork | 2.2, 14.9, promises 22 and 23 |
| 6 | 2 | One comparison read the player's prices | The clause is struck, and 14.7 says how a rule tried the other way is played | 14.4, 14.7 |
| 7 | 2 | What a caged thing looks like was not said | A held thing, a shut cell, and that no cage is seen arriving. No figure crosses the stage | 2.8 |
| 8 | 1 | Section 13 said nothing is weakened | The two copy checks are reworded | 13 |
| 9 | 1 | Small things | `sim.py` stops without `YARD_TARGETS`; a reshuffle in mid-turn draws from the fight's own generator; the night guard is Euclid; a short pen cannot be shut under *The One with the High Ceiling* | 14.7, 14.1, 2.1, 7.3 |

## The numbers, beside round 1's

Dev seeds, the confirm seeds in brackets, the searching player unless said. Round 1's are from its document and its
referee's table.

**The starter is unchanged** to the digit: 100% (99.7%) of fights, 11.5 (12.0) health lost in a won fight, 20 (19)
acts of 20. None of round 2's rules touches a ten-card deck with no day card and no prize.

**A card found** (finding 5; an act with health carried):

| Deck | Round 1: acts cleared | Round 2: acts cleared |
|---|---|---|
| The starter | 20 of 20 | 20 (19) of 20 |
| The starter and one card that does nothing | 9 of 20 | 18 (19) of 20 |
| and four | 0 of 20 | 19 (19) of 20 |
| The starter and seven finds drawn at random | 6 of 32 | 25 (24) of 32 |
| The same, against Act 2's things | 0 of 40 | 12 (11) of 40; the starter clears none |
| Single finds of the pool that leave the starter no worse | 5 of 24 | 17 (18) of 24 |

**The route decks at Act 1's sizes** (the starter and a route's seven cards, five for the full house):

| Deck | Round 1: fights won, health lost, acts of 20 | Round 2 |
|---|---|---|
| The pot | 95.3%, 12.8, 10 | 100% (100%), 2.1 (2.1), 20 (19) |
| The hundred days | 99.7%, 20.2, 0 | 100% (100%), 5.5 (5.1), 20 (20) |
| Hype | 93.4%, 20.6, 1 | 100% (100%), 3.9 (3.2), 20 (20) |
| The full house | 99.7%, 18.6, 0 | 100% (100%), 5.9 (5.0), 20 (20) |

A deck seven cards grown now beats Act 1's things, as it should. Whether quiet is still scarce is read against
things the deck's size, below.

**The routes in the long room** (growth against `routes.line`, read from `targets.ts`; with partners):

| Route | Round 1 | Round 2 | Alone, round 2 | With no scaler, round 2 |
|---|---|---|---|---|
| The pot | 9.12 | 4.61 [4.19, 5.05] (4.72) | 1.27 | 1.91 |
| Hype | 3.17 | 5.83 [5.52, 6.10] (5.97) | 1.14 | 1.63 |
| The hundred days | 2.89 | 1.01 [0.95, 1.06] (1.04): not read there | 1.15 | 0.99 |
| The full house | 0.92 | 1.14 [1.12, 1.17] (1.16): not read there | 0.99 | 1.30 |

A plain deck of seventeen with no route reads 1.75, because the hand grows with the deck and the measure's base is
the starter. `T3-routes-size` tells the harness.

**The routes in fights of grown things** (finding 1; 320 fights, 40 bosses):

| Deck | Act 2: fights, bosses | Act 3, with two Take Cover: fights, bosses | A queue of six at Act 2's size, of 40 |
|---|---|---|---|
| The starter | 76.9% (75.3%), 0 (0) | 83.1% (83.1%), 22 (22) | 0 (0) |
| The hundred days | 98.8% (99.4%), 36 (39) | 98.4% (98.1%), 36 (35) | 1 (2) |
| The full house | 98.8% (98.4%), 36 (36) | 97.8% (98.1%), 37 (40) | 2 (5) |
| Hype | 95.9% (95.3%), 27 (26) | 95.0% (95.0%), 24 (24) | 9 (8) |
| The pot | 95.0% (94.1%), 25 (23) | 88.1% (89.1%), 2 (5) | 30 (30) |

On the referee's own probe (nerve and strain half again, hits as written, two Take Cover), fights won and bosses:
the days 100%, 40 (round 1: 100%, 40); the full house 100%, 40 (98.4%, 38); Hype 100%, 40 (90.0%, 11); the pot
97.5%, 32 (87.5%, 10). Round 1's rules run again through the revised simulation give the referee's table, so the
simulation's other changes moved nothing.

**The price** (finding 4). The player who plays every card wins 25.3% of Act 2's fights with the starter and 63 to
81% with a route deck, where the searching player wins 95 to 99%.

**The dares**: 100% (100%) of fights and 5.2 (5.0) health lost, against 1.9 with the same cards and no bet, and 4.4
with plain finds. Round 1: 97.5%, 13.4, 9.0, 13.7. The bet costs about 3 health a fight; it was about 4.

**Each rule tried the other way** (14.4; dev seeds). The three rules of round 2:

| The rule decided | The other way | What the other way reads |
|---|---|---|
| He goes through his deck every two turns | A hand of five | Route decks at Act 1's sizes lose 12.4 to 22.6 health in a won fight (now 2.1 to 5.9) and clear 11, 0, 1 and 1 acts of 20 (now 20 each) |
| A day passes only for somebody | Day cards on any pen | At Act 2's size the door locks in 208 fights of 320 (now 65), and the player who plays every card wins 97.5% with that deck (now 81.2%) |
| What the pot brings in takes it | The pot stays whole | Long room 11.61 with partners (now 4.61) and 2.67 with no scaler, over the line (now 1.91); with two Take Cover at Act 2's size 97 bursts (now 16); a queue of six 14 of 40 (now 30) |

Round 1's six comparisons were read again on round 2's rules and each decision stands: a burst's half nerve; a
Safe thing that rattles; Megaphone through an aimed card (on any card the Hype deck wins 74.7% of Act 2's fights
and 1 boss, against 95.9% and 27); the hundred days as given beside the variant (the same to within a fight or
two); the full-house count (the simulation cannot tell the two apart); strain at two thirds of nerve. A new one
reads Act 1's things a fifth smaller and a quarter bigger, for fork 3's second axis: a quarter bigger, the starter
clears no act of 20 and the four route decks clear 18 to 20.

## What I found on the way, and mended

Each was mine, was caught on a run, and is mended in the rules. Section 14.6 lists them.

- **A hand of "half the deck, rounded up, every turn" froze a deck of odd size into two halves** for the whole
  fight. The starter with one card that does nothing lost 14 boss fights of 120 where the starter lost none. The
  hand is now half of a fresh pile and then the rest, which shuffles the whole deck every two turns: 60 of 60 with
  none to seven such cards.
- **With every card free and a big hand, cards that draw shuffled themselves back and were played again in the same
  turn.** A run did not end. A card played now stays out until the turn ends. The chassis discards a card as it is
  played, so this is an ask (`T3-played-out`), and without it T4's engine has the same hole.
- **With the new hand, round 1's day cards made one route stand far above the rest**: at Act 2's size the door
  locked in 208 fights of 320, that deck lost none, and the player who plays every card won 97.5% with it, where
  that player wins 63 to 73% with the other three. A day now passes only for somebody: the lock goes off in 65
  fights, and playing everything wins 81%.
- **With the new hand, round 1's pot cleared the growth line with no scaler in the deck** (2.67 with the adders
  alone, 11.61 with the doublers), and a pot over half a thing's nerve sent it back in at every press after a burst
  (the referee's reading 9). What the pot brings in now takes it: 1.91 and 4.61, and at Act 2's size the pot deck
  with two Take Cover bursts 16 times in 320 fights where it burst 97.

## One ability far stronger than the rest (the owner's row LN70)

The row is not told to T3, and no check for it is built. This round met the fault it names twice, both times after
the hand changed, and neither showed in a win rate of the searching player at Act 1's sizes, where every route
deck won every fight.

- **What found the days.** Reading every route deck at each act's size with the player who plays every card beside
  the searching one. A route that the careless player rides as well as the careful one (97.5% against 100%) is
  strong by itself; the other three gave that player 63 to 73%.
- **What found the pot.** Reading a route's adders with no scaler in the deck, in the measure's shape: they cleared
  the growth line alone.
- **What stands now.** At Act 2's size the four route decks win 95.0 to 98.8% of fights and 25 to 36 bosses of 40;
  no starter card and no one route stands apart. The two strain routes lead on bosses and the pot leads on a
  crowd. The pot deck on a boss is the weak corner (open item 4).
- Both readings are parts of `sim.py` (`--only grown`, and the `no_scaler` arm of `--only routes`), on a stand-in's
  decks. They are what T5 and A3 can run on the engine until the harness's check is built.

## The asks

Seven filed this round in `run/asks.jsonl`, all open. Round 1's five stand.

| Ask | To | What |
|---|---|---|
| `T3-card-aim` | harness | Adds to `T3-card-mech`: a card's word reaches the module with the thing it was aimed at |
| `T3-plan-about` | harness | `endTurnPlan`'s events keep `about`, so the screen can show who runs and who is caught |
| `T3-played-out` | harness | A played card joins the discard pile as the turn ends |
| `T3-map-rules` | harness | A kind that stands only on its spine row (the maker throws on it today); a Rest stop with two choices; a least count of a kind; a case's lowest row |
| `T3-routes-size` | harness | Adds to `T3-routes-shape`: the measure's base for a game whose hand grows with its deck |
| `T3-hand-fan` | harness | A hand of six to fifteen cards on the fight's screen |
| `T3-pen-cage` | graphics | Adds to `T3-pen-screen`: what is drawn for a held thing and a shut cell |

## The checks besides

- **Names.** `belongs.py check` and `entries.py check` exit 0 on the document, `sim.py` and this report. No card,
  trophy or status was named this round.
- **Numbers.** The document writes no target's number. `sim.py` reads `routes.stress`, `routes.windows` and
  `routes.line` from `targets.ts` and stops without it.
- **Seeds.** Dev seeds for work, confirm seeds to confirm, never the frozen ones.
- **Workers.** The simulation is single Python processes, four at a time at most; the worker lock showed three of
  its eight slots held by others when I started.
- **The map's probe** read the lane's core and a scratch copy of `run/map.ts` with one line changed. Nothing in
  the harness's paths was written.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN31, 26 rows, none added while I worked.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | taken | His character is still the rule; nothing of it changed |
| LN7 | taken | The hundred is unmoved and dated. How a day is earned changed, which is the draft's: a day passes only for somebody (4.1). "Changes to the owner's example: none" still heads section 4 |
| LN8 | taken | Unchanged: one rule for every thing |
| LN9 | not mine | T1's |
| LN10 | taken | No card was named this round; every format stands |
| LN11 | not mine | T2's |
| LN12 | taken | (1), (2): both names tools run again, exit 0. (3): still no kill; 2.8 and 13 now say a thing is caught at its nerve and not worn down. (4) is not T3's |
| LN13 | taken | 7.1 names four routes with what each asks and its cost; none pays for being played last. The measure it names has still not read the game (`T3-routes-shape`, `T3-routes-size`) |
| LN14 | not mine | T4's. 11.1's `scales` words now name the full house's count too |
| LN15 | not mine | T2's round 3 |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder |
| LN17 | not mine | T6's |
| LN18 | not mine | T2's |
| LN19 | taken | Unchanged: their fear is how every fight is won |
| LN20 | not mine | The harness's |
| LN21 | taken | 10.6: the plan as the content's map |
| LN22 | taken | 10.6: the whole floor and every kind shown; only Unknown is hidden, on purpose, and the map's check counts it. The drawing is T6's and T7's |
| LN23 | not mine | T6's |
| LN24 | taken | Unchanged: the play triangle says End turn and names what the press will do |
| LN25 | not mine | T6's |
| LN26 to LN29 | not mine | T7's |
| LN30 | not mine | A3's |
| LN31 | taken | This round: the nine findings, worst first, on a lane the runner had merged up to the trunk. Finding 1: each route read in fights of grown things, the list settled on it. Finding 3: the map's kinds, rows, widths and weights. Finding 5: settled in the rules, no fork |

## Decided in my seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| He goes through his deck every two turns | Round 1's hand of five; or a fork, as the referee proposed | 14.9: under a hand of five one card that does nothing cost the starter 11 acts of 20; now none | `hand: "five"` in the pen's tuning |
| A day passes only for somebody | Round 1's day cards on any pen; or a tally that stops at a hundred | 14.4 | `days: "any-pen"` |
| What the pot brings in takes it | Round 1's pot, whole for the fight; or bars for the pot, as the referee offered | 14.4, 7.1 | `pot: "stays"` |
| Four routes; the full house is one, read in fights | Three, as round 1; or two, counting only what the long room reads | 7.2: 36 bosses of 40 at Act 2's size where the starter wins none | Take `full-house` out of `plan.archetypes` |
| The acts' sizes are drafted: half again and twice, hits by less | Left to A4 with no number | 14.8 | A4 and A6 set the game's; fork 3's second axis |
| The plan's widths and weights are drafted; a Rest room is two kinds until the map offers a choice in one stop | Left to A1; one kind, waiting on the harness | 10.6: 300 plans, none with a fault | A1 changes the content; one kind once `T3-map-rules` is answered |
| `endTurn.forecast` is absent; the screen reads `endTurnPlan` | Ask for a forecast that lists a module's events | The member lists card fires and the press fires none | File that ask, with its first reader |
| The example fight is the starter and one find | Round 1's three finds | With three finds and the new hand the fight ends on turn 2 and asks nothing | 9's command with round 1's deck |
| I did not move a route's draft numbers to even the four out | Tune the pot up for bosses, or the strain routes down | They win 95 to 99% of Act 2's fights between them; the gap that is left is the pilot's on one fight | A3 and A6 |

## Done and open

Done: the nine findings, each with what changed; three rules changed on readings, each with its switch and its
reading the other way; the simulation run again whole on two seed pools, with round 1's rules run beside it; the
route list settled on two readings; what grows by act; the run on the Site's plan as the content's map, made 300
times with the core's own maker; the contract's four members; seven asks filed; twenty-three promises; the plan.

Open, worst first:

1. The harness's measure has not read this game, and as built it cannot read the two routes that break strain
   (`T3-routes-shape`, `T3-routes-size`). `bold.spike-proved`, `bold.routes` and `bold.one-route` wait on it.
2. Core asks stand between T4 and the engine: `T3-caged`, `T3-zero-say`, `T3-card-mech`, `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`.
3. The map's rules cannot yet make this plan: a kind that stands only on its spine row stops the maker
   (`T3-map-rules`; `T2-plan-settled` for the Stores room and the scene on a row).
4. The simulation's player offers the pot before the bars are up on a boss, and wins fewer bosses with the pot
   deck than with the same deck's plain cards. A2's or A3's.
5. Seven of the 24 single finds still read worse than a card that does nothing: cards that draw, and lone pieces
   of a route. It is the simulation's player; T5 reads the referee's measure on the engine.
6. The acts' sizes are drafts on a multiplier. A4's and A6's.
7. The full house loses a crowd. Fork 8.
8. A hand of fifteen has to fit the screen, and the pen and its cages have to be drawn (`T3-hand-fan`,
   `T3-pen-screen`, `T3-pen-cage`).
9. The gate has no check. This report's judgment of it is by hand.

Not done: I did not run the harness's own routes measure (the game's pack is still the scaffold's). I did not
simulate pages, trophies, the block, the shop, hidden intents, the Director or the Porter. I fetched nothing from
the web. I did not commit.
