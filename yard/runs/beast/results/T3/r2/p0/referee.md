# T3 r2 p0 referee: the revised pen against the owner's rows

What I checked is round 2's revision as it stands in the gameplay lane of `beast` (branch `yard/beast/T3`,
uncommitted): `docs/yard/beast/mechanic/synthesis.md`, its simulation in `docs/yard/beast/mechanic/synthesis/`, the
reviser's report and its seven asks. Section numbers below are the document's. My probes are in my scratch folder
(`probe_r2.py`, `probe_why.py`, their prints and results); they import the lane's `sim.py` and write nothing there.

**Verdict.** The nine findings of round 1 were each worked, and seven are mended. The gate's three parts fit by
their own words. Two rows are contradicted and eight are partly met. The worst finding is new and is a 4: every
route and the turn's price were read against the ten-card starter, and a deck of plain cards of a route deck's own
size beats every route deck on fights, bosses, health and crowds at Act 2's and Act 3's sizes, with the player who
plays every card winning nearly every fight. So the fights do not show a route that breaks the game, and they do not show that quiet is
scarce once a deck holds plain bars. Six findings go to a fixer. Sixteen readings go another way than a row's
plain words; the owner should see them before T4 builds.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered, so this is a judgment by hand.

| Part | Verdict | Where, and what is missing |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | **fits**, on six open asks of core | I read 11.1 against the contract page and `packages/core/src/mechanic.ts`. Round 1's four misfits are mended: `forecast` is absent (the member is optional in core) and the screen reads `endTurnPlan`; `cards` is the empty list; every aimed card carries `aimed`; Shaken is set again in the press; every reader's event is named. The new hand is the contract's own `draw(es, s, chassis)`, reading the two piles' sizes. Core still lacks `T3-caged`, `T3-zero-say`, `T3-card-mech`, `T3-card-aim`, `T3-plan-about` and `T3-played-out`; T4 builds behind a port |
| Three or more growth systems (L9) | **met** | Section 6 names four: the deck, Ruth's pages, trophies, the block. Only the deck is run; the other three are a worked example by hand (14.7 says so) |
| The risk module writes none of the defining module's state (L62) | **met** | Unchanged: 5, 11.2, 11.3; promise 18's test is T4's |

The rows below are not the gate's words. Finding 1 bears on rows this stage must meet, as round 1's finding 1 did.

## Findings for the fixer

1. **Every route, and the price, is read against the starter of ten; a plain deck of a route deck's size outruns
   them all** (worst 4; L124, LN13, B5.24-routes, P1, L123, B5.16-own-turn).
   - 7.2 found that "a deck's size is in every reading" of the long room and asked the harness for a base of the
     arm's own size (`T3-routes-size`). 14.8 then reads the route decks of seventeen in fights beside the starter
     of ten, and the starter with two Take Cover, and nothing else. The same fault, one section on.
   - My probe: the document's simulation, its searching player and its own plain deck (`PLAIN7`: the starter and
     Surprise!, Put Up Bars, Duck, Lean on It, Found You!, Steel Bars, Take Cover), the eight fights at each act's
     size, 320 fights and 40 bosses a deck. Dev seeds, confirm in brackets. The route rows are the kept results';
     I ran Act 2's again and they reproduce.

     | Deck | Act 2: fights; bosses; health lost in a win | Act 2: plays everything | Act 3: fights; bosses; health lost | Act 3: plays everything |
     |---|---|---|---|---|
     | The starter (10) | 76.9% (75.3%); 0 (0); 28.7 | 25.3% (29.1%) | 44.7% (46.9%); 0 (0); 43.2 | 9.7% (9.1%) |
     | **Plain, 17** | **100% (100%); 40 (40); 1.3 (1.6)** | **99.1% (99.4%)** | **100% (100%); 40 (40); 4.2 (5.1)** | **95.0% (95.0%)** |
     | Plain, 15 | 100% (100%); 40 (40); 2.5 (2.8) | 100% (100%) | 100% (100%); 40 (40); 8.2 (8.7) | 99.7% (99.1%) |
     | 3 Steel Bars and 4 Take Cover, 17 | 100% (100%); 40 (40); 0.3 (0.3) | 100% (100%) | 100% (100%); 40 (40); 1.9 (2.3) | 100% (100%) |
     | The hundred days, 17 | 98.8% (99.4%); 36 (39); 18.9 | 81.2% | 81.2% (79.4%); 1 (2); 29.8 | 56.6% |
     | The full house, 15 | 98.8% (98.4%); 36 (36); 19.3 | 72.2% | 79.1% (80.6%); 0 (0); 31.6 | 53.7% |
     | Hype, 17 | 95.9% (95.3%); 27 (26); 13.6 | 72.8% | 85.0% (85.3%); 8 (10); 22.0 | 56.9% |
     | The pot, 17 | 95.0% (94.1%); 25 (23); 7.0 | 63.4% | 85.6% (84.7%); 7 (4); 12.4 | 38.8% |

     Against a queue of six at Act 2's size the plain seventeen wins 39 (40) of 40, where the pot, "the crowd's
     route", wins 30. At Act 1's size it loses no health at all in a won fight (the route decks lose 2.1 to 5.9).
   - **No route pays in fights.** A deck of Act 1's plain finds beats each route deck on fights, bosses, health
     and crowds, and beats Act 3's things two acts early. What 7.2 calls each route's pay is the pay of seven more
     cards in a hand that grows with the deck. The long room still ranks the pot and Hype above a plain deck (2.63
     and 3.33 times it, 7.2), but that room leaves strain as written, so bars cost nothing there.
   - **The price does not bind.** The claim "quiet is still what is scarce once the things are the deck's size"
     (10.5, 14.8) rests on the route decks. With plain cards the player who plays every card wins 99% of Act 2's
     fights and 95% of Act 3's. The turn is then "play the hand", which is what round 1 said it was not.
   - **Why** (probe 2, dev seeds, Act 2's size). Noise is a price only for a deck short of bars. Seven Fright cards
     (16 bars a pass of the deck, 83 aimed Fright): the search wins 58.1% and no boss, and plays-everything wins
     0.9% with 1,353 bursts. Seven bars cards (86 bars a pass): 100%, 40 bosses, and plays-everything wins 100%
     with no burst. Bars stay up while the pen stands open, so a deck whose bars a pass keep ahead of its Fright
     a pass never meets a short pen, whatever it plays. The starter is short (16 bars to 30 Fright, where strain
     is two thirds of nerve); the plain seventeen is not (37 to 53). Each route's seven cards bring fewer bars
     and no more Block than seven plain cards, and its count does not make up the difference.
   - It is not the new hand alone. Under round 1's hand of five at Act 2's size the plain seventeen wins 95.6% and
     31 bosses, and the four route decks 72.5 to 82.8% and 0 to 2. The hand of 2.2 widened a gap that was there.
   - One card stands out in the kept results (LN70's fault, below). Added alone to the starter at Act 2's size,
     Steel Bars takes it from 1.8 fights of 7 to 5.95 (5.9). The next are Hold the Door at 4.45, Room for One More
     at 4.45 and Take Cover at 3.9; every scaler reads 1.2 to 1.9; a card that does nothing reads 1.55.
   - Fix: read each route deck, and the plays-everything player, beside a plain deck of the arm's own size in
     14.8, 14.2 and 10.5, as 7.2 does in the long room. Then settle in the rules what keeps quiet scarce for a
     deck that has grown, and what a route gives that plain bars do not; settle the route list and 10.5's sizes
     on that reading. The limits of my probe are the simulation's: its player and prices, fixed decks, no page,
     trophy or shop, a multiplier for an act.
2. **Lingering earns a trophy** (worst 3; L76, contradicted).
   - Things behind a held door lose their move (2.4), each bar the rattle takes chalks a day (2.5), and the act's
     first cell shut with a hundred days on its door pays a trophy (10.2, promise 19). With the whole room behind
     the door nothing acts, and the starter puts up more bars a turn than a plain room rattles away.
   - My probe: a crude scripted player that never shuts, the starter, 40 seeds a room, dev (confirm). Two guards:
     the door locks at a hundred on one cell of the whole room in 40 (40) of 40, for 8.7 (8.6) health and 28
     turns, where the searching player loses 7.0 (6.7) in 3.3 turns. Rats and a moth: 40 (40) of 40, for 7.0
     (8.8) against 4.9 (5.1). Chairs and a guard 35 (35), three moths 37 (33). With the days deck: 38 to 40 of 40
     in about 5 turns in each of five plain rooms, where the searching player locks none of them.
   - So the best line in the first plain room of each act is to hold everything and press play about thirty
     times for a free trophy. 7.1 says no route "grows with turns passing"; behind a held door the days do.
   - The simulation cannot see it: `TURN_CAP` is 25 and a longer fight counts as lost. The rules have no such
     cap, and 2.7 does not say so.
   - Fix: settle in the rules that a held room earns nothing by waiting. The document's own count points at one
     way: 36 of the 38 locks at Act 1's sizes caught a pen the bars could not have held (4.1); a trophy for that,
     and not for a hundred on any door, pays the route and not the wait. Say in 14.7 what the cap hides.
3. **A card that draws adds nothing, and two are no better than one** (worst 2; L26, contradicted).
   - The document names L26 nowhere. Under 2.2 he sees his whole deck every two turns, and a card that draws
     "brings the second hand forward and makes it smaller". The pool's only handling of the deck is three cards
     that draw (Read Me the Rules, Tally, Head Count).
   - My probe, dev seeds, an act with health carried, of 20: one, two and three cards that do nothing clear 18, 19
     and 19 acts; one, two and three Read Me the Rules clear 11, 14 and 13; Tally 14, 14 and 13. In single fights
     at Act 2's size, of 160: Read Me the Rules wins 125, 113 and 112. The document puts the loss on the pilot
     (14.9); the rule itself gives a second draw nothing to add.
   - Fix: say how L26 is met under this hand (handling the deck that stacks: which half comes first, a card
     kept for the next hand, a card put on top), or list it as read another way for the owner.
4. **The two bunk rooms share one word on the plan** (worst 2; LN22, LN21). 10.6 makes Rest two kinds, `rest`
   (heals) and `page` (raises a card), "under the one word". A Rest room in the middle of a floor is then one or
   the other and the plan cannot say which before he walks to it. Fix: two words or two marks until
   `T3-map-rules` gives one stop the choice.
5. **Nothing rides Fright over time** (worst 2; L122). Round 1's table said so and no finding carried it. The
   scarecrow is a point a head a turn against nerves of 10 to 160, and Jitters is still one unnamed pool card
   (7.5). Fix: name the cards that make Fright over time carry a deck, or say which route it feeds.
6. **Small things** (worst 1).
   - 7.3 and 10.2 call Nan's three "one for each route". The routes are four; the full house has none.
   - `plan.counts.scalers` is 9 (section 20), and 11.1's `scales` gives growth words to 11 cards (Head Count and
     Mixed Company beside the nine).
   - 14.7 should say that boss counts turn on the pilot: in the kept results the starter with two Take Cover wins
     17 (16) bosses at half again and 32 (31) at twice, hits as written.
   - 10.6 says the full-house cards "are paid at the gate for every Hard room walked past", and 7.4 says the
     full house loses a crowd (2 fights of 40). One of the two should go.

## The table

Every row the brief names, the late notes placed here, the bold rows, and the rows round 1 held.

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story: the outline before the mechanic | **answered** | Built on T2 r4; each built thing of story 12 has its place (below). Finding 6 for Nan's three |
| L13-style: the picked style before the mechanic | **answered** | 2.8 now says what a held thing and a shut cell look like, and that no cage arrives; `T3-pen-cage` carries it (reading 16) |
| L17: one defining mechanic, before content | **answered** | The pen. T4 replaces the scaffold's pack (19.1) |
| L5, L80: the reference read for its reasons; one pool | **answered**, read another way | Sections 1 and 6 cite reasons, not numbers. One pool. No energy (reading 2); finding 1 bears on it |
| L21: trophies that lift a constraint (example, loose) | **answered** | 7.3: three, each keeping a price; a short pen cannot be shut under *The One with the High Ceiling*. None was run |
| L25: a few archetypes (example, loose) | **answered** | Four routes and dares (7.1, section 20). Finding 1 |
| L26: deck manipulation twice is better than once | **contradicted** | Finding 3 |
| L27: buffs and debuffs, applied and read (example, loose) | **answered**, loosely | 7.5, as round 1: five statuses are read by one card the simulation does not play |
| L28: something pays for variety (example, loose) | **answered** | *Mixed Bag*, Mixed Company, Never Seen Anything Like It |
| L42: death restarts the whole run | **answered** | Story 6.5 and 2.7: the run is lost with his health, and nothing in the mechanic gives a way back. The document does not name the row |
| L75: no timer | **read another way** | Reading 3: as given, a rule fires at an announced count; the variant is built beside it and the owner picks at stop 1 |
| L76: lingering earns nothing; every fight is a full way through | **contradicted** in its first half | Finding 2. Its second half is met: `secondWay` is false and a cleared room pays nothing more |
| L133, P1: snowballing stays; a large upside with a steep cost of its own | **partly** | 7.6: each route's cost is its own and nothing is capped. **Missing:** in fights no route's upside stands above a plain deck's (finding 1). The pot was cut to under half (reading 12) |
| P17: done and open, no follow-up offered | **answered** | Section 23 and the report |
| B5.14-office: scarce services, the same in every act | **answered**, read another way | 10.3, 10.6: Rest and Shop are stops of the plan. Reading 15 |
| LN7: the hundred days (example, loose) | **answered**, read another way | Section 4: as given, dated, the hundred unmoved, "Changes: none" at its head. Reading 3 |
| LN10: abilities send up a format (guideline, loose) | **answered** | Section 3; no card was named this round |
| LN12-cage: won by a cage, never a kill | **answered**, read another way | Promise 1; every fight of the simulation ends in a cage. Reading 1 |
| LN12 (1), (2): a send-up; the wiki's licence | **answered** | Both names tools exit 0 on the document, `sim.py` and the reviser's report |
| LN13: each route named with what it asks; more than one; none paid for being last | **partly** | 7.1 names four with what each asks and costs; none pays for being played last. **Missing:** finding 1; and the measure the note names still has not read the game (`T3-routes-shape`, `T3-routes-size`) |
| LN21: the run on a map of the Site | **answered**, on open asks | 10.6 is the content's `map` field for field; I read it against core's `MapRules`. The reviser's 300 plans are on a copy of the maker with one line changed, as it says. Finding 4; reading 15 |
| LN31: round 2's work is the nine findings | **answered** | Each finding has its change (section 24). Findings 2, 3, 5, 6, 7, 8 and 9 are mended. 1 and 4 were worked as asked, and what they settled does not survive a base of the deck's own size (finding 1) |
| B5.25-kind | **answered** | Section 13's last line |
| B1.4-risk-relics | **answered** | *Stunt Mat*, *Double or Nothing*, *Crowd Pleaser* (5) |
| L124: power that spikes | **partly** | The pot and Hype clear `routes.line` with partners in the long room and read flat alone. **Missing:** finding 1 |
| L114: ways to scale, and one big turn | **answered** | The pot empties a room in one press; the lock holds what no bars could |
| L122: scaling that combines | **partly** | Section 6's worked example is by hand; nothing that combines was run. Finding 5 |
| L123: enemies that grow | **partly** | 10.5 says what grows and by how much. **Missing:** the sizes drafted are outrun by seven plain cards, two acts early (finding 1) |
| L9: several ways to grow | **answered** | The gate's second part. A card found no longer costs the deck by its size (14.9; reading 10) |
| L62: a drawback paid later, never in progress | **answered**, read another way | Reading 7 |
| B5.16-own-turn | **partly** | It is no other game's turn (below). **Missing:** that the turn is not "play the hand" holds only for a deck short of bars (finding 1) |
| B5.24-routes: more than one way, each arranged | **partly** | Finding 1: the strongest deck in the fights is plain cards, which arrange nothing |
| B5.23-hidden | **answered** | Section 8. Not simulated |
| B5.24-first-turn | **answered** | Promise 13 |
| L74: combat read by eye | **answered** | 2.8. A hand of nine to fifteen cards is new (reading 10; `T3-hand-fan`) |
| LN6, LN8, LN19 | **answered** | As round 1; LN8 and LN19 by reading 4 |
| LN14: what each card grows with | T4's | 11.1 gives the `scales` words; finding 6 for its count |
| LN17, LN24 | **answered** | 2.4: the play triangle says End turn and what the press will do |
| LN22: every stop's kind seen ahead | **partly** | Unknown is hidden on purpose and the map's check counts it. Finding 4 |
| LN70 (the ledger's; not told to T3, no check built) | **not met by the readings named** | The reviser's two readings compare routes with each other and with the starter, so neither saw plain cards. Finding 1 holds two that would: each single find beside a card that does nothing, at the next act's size; and each route deck beside a plain deck of its size |

## Read another way

Each departs from a row's plain words. The owner can overrule any before T4 builds on it. 1 to 9 are round 1's,
as they now stand; 10 to 16 are round 2's.

| # | Row | The mechanic's reading | Defensible | To overrule |
|---|---|---|---|---|
| 1 | LN12-cage | A thing has a bar that cards fill, and under the engine it is health. Nothing dies at zero and nothing leaves but by a shut door | Yes | Section 18, "Whether a thing has health" |
| 2 | L5 | There is no energy; a card's price is its Loud number | Not on the evidence now: the price binds the starter and the route decks, and not a deck with plain bars (finding 1) | Section 18, "Energy": three a turn |
| 3 | LN7, L75 | The hundred days are a count on the open pen's door inside one fight; at a hundred it locks. Round 2: a day passes only while someone is behind the door. Nothing is kept for a hundred days at home | Yes; closer to the owner's words than round 1's. But see finding 2 | Fork 1 at stop 1; `days: "any-pen"` |
| 4 | LN8, LN19 | One rule for every thing: guards and the Director are frightened into the pen | Yes | A4 gives the Site's people another way in |
| 5 | L13-story | The story's door is the pen's door | Yes | Draft-3's doors |
| 6 | LN13, B5.24-routes | Round 1's three routes are four: the full house is back | See 13 | Take `full-house` out of `plan.archetypes` |
| 7 | L62 | A dare's price is mostly the pen's own: the bars a shut door takes. About 3 health a fight now | Yes | Fork 5 |
| 8 | P1 | Megaphone works only through a card he aims | Yes; 14.4 reads it again on round 2's rules | Fork 6 |
| 9 | P1, L133 | A burst leaves things at half their nerve | Yes | Fork 2 |
| 10 | L9, LN31, L74 | **He goes through his deck every two turns, so the hand is half the deck:** nine cards at seventeen, fifteen at thirty, every one free. A bigger deck is a bigger turn; taking a card off his hands stops mattering above ten; a card that draws adds nothing (finding 3) | It does what LN31 asked: a find never costs by size. It overshoots: size alone is now most of a deck's power (finding 1) | `hand: "five"` |
| 11 | LN31 | Finding 5 was settled as a rule with no fork, though the referee proposed a fork | Yes: LN31 asks for a rule | A fork for T5 on `hand` |
| 12 | P1 | **What the pot brings in takes its share of it.** The pot's long-room reading fell from 11.61 to 4.61 | Yes: its adders alone cleared the line, which is B5.24-routes' fault, and the prize is spent, not capped | `pot: "stays"` |
| 13 | LN13 | **Two of the four routes are read in fights, not in the measure the note names**, because the long room cannot read strain | Not on the evidence given: in those fights a plain deck beats both (finding 1) | Count two routes until a measure reads the other two |
| 14 | L123 | **The acts' sizes are drafted here:** nerve and strain half again and twice, hits by less, his health flat at 70 | As a draft, yes. Finding 1 says the sizes are short | A4 and A6; fork 3's second axis |
| 15 | LN21, B5.14-office | **Rest is two kinds until one stop offers the choice, and Stores is a fight with nobody in it.** Widths and weights are drafted here | Yes as a stand-in; finding 4 | A1 changes the content; one kind once `T3-map-rules` is answered |
| 16 | L13-style | **No cage is seen arriving, and a cell of three is three cages with one mark.** The pen is drawn over those in it; `T6-cage-stays`'s drop is not asked for | Yes: the pen stands from the first turn | Ask for the drop in `T3-pen-cage` |

## The simulation: run, and what is argued

- **Run.** I ran every part of `sim.py` again in my scratch folder, on the dev seeds and on the confirm seeds
  (players, acts, routes, crowd, finds, dare, grown): each part's result is equal to the kept
  `results-dev.json` and `results-confirm.json`. Of the thirteen rules tried the other way I ran round 2's three
  again (days on any pen, the pot that stays, a hand of five): each equals the reviser's result. Every number of
  7.2, 14.2, 14.5, 14.8 and 14.9 that I held against a result file matches.
- **The example fight** prints byte-equal to the kept file, and section 9 follows it.
- **The model is the document's.** I read `sim.py` whole against section 2: the hand of 2.2 (`turnDraw`, a fresh
  pile's half, then the rest, five at least), a played card kept out until the turn ends, days only with someone
  behind the door, the pot shared out nearest first, the lock, the burst, the rattle. Two things are the
  simulation's and not the rules': a fight is lost at turn 25 (finding 2), and a forfeit owed lands a turn late
  (14.7 says so).
- **Argued, not run.** As round 1: pages, trophies, the block, the shop, hiders, Jumpy, Jitters, Netted, the
  Director, the Porter. 14.7 lists them.
- **The routes.** The long room is run and is a stand-in's. The fights are run, without the base that would
  read them (finding 1). Boss counts turn on the pilot (finding 6).

## The turn

Held against the reference's turn and the two earlier games' (B5.16-own-turn).

- **The reference.** Kept: shown intents, Block, powers, a card played at once on a target. Dropped: energy, and
  now the hand of five. New: every card frightens the room, things leave only at the press, the pen must hold
  what runs in, the door is held or shut, and the hand is half the deck.
- **The first game.** No symbols, no steps, no cards spent in the payload, no cap on the risk.
- **The second game.** No row, nothing fired in order, no arrivals told by noise.
- It is no other game's turn under new names. What round 1 leaned on, that the player who plays every card loses,
  is true of the starter and untrue of a deck with plain bars (finding 1).

## The story's built things

Round 1's placements stand: the cage, the chalk mark, the door (reading 5), his camera, the net, the shelter door,
the cells at home, a hold that breaks (none does; the Porter opens the pen). Round 2 added two.

| Thing (story 6, 12) | Its place | Verdict |
|---|---|---|
| a caged thing on the stage | 2.8: a held thing under the open door; a shut cell as each thing's `defeat` pose with one mark; no cage arrives | placed (reading 16) |
| the plan of each floor | 10.6: nine kinds, eleven rows, three rows every path runs through, the Rest row, the Hard rooms' flags | placed, on `T3-map-rules` and `T2-plan-settled` |
| Nan's three | 7.3: one trophy for the pot, the days and Hype | placed; the fourth route has none (finding 6) |

## The checks besides

- **Names.** `belongs.py check` and `entries.py check` exit 0 on the document, `sim.py` and the reviser's report.
- **Numbers.** The document and the report write no target's number. `sim.py` stops without `YARD_TARGETS`.
- **Asks.** The seven of round 2 are in `run/asks.jsonl`, open, beside round 1's five. None is to the gameplay
  lane. I filed none: my paths are this report and my notes.
- **The lane.** Its changes are under `docs/yard/beast/mechanic/` only. My runs wrote nothing in it.
- **The reviser's report** agrees with the document, part for part.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN31, 26 rows, none added.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | taken | Held in the table |
| LN7 | taken | Held in the table; reading 3; finding 2 |
| LN8 | taken | Held in the table; reading 4 |
| LN9 | not mine | T1's |
| LN10 | taken | Held in the table |
| LN11 | not mine | T2's |
| LN12 | taken | (1), (2): both names tools run. (3): held in the table, reading 1. (4) is not T3's |
| LN13 | taken | Held in the table; finding 1 |
| LN14 | not mine | T4's. 11.1 gives its words; finding 6 notes their count |
| LN15 | not mine | T2's round 3 |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder |
| LN17 | not mine | T6's. The play triangle says End turn (2.4) |
| LN18 | not mine | T2's |
| LN19 | taken | Held in the table; reading 4 |
| LN20 | not mine | The harness's |
| LN21 | taken | 10.6 held against core's `MapRules` and the reviser's probe; finding 4 |
| LN22 | taken | Held in the table, since 10.6 writes what the plan shows; finding 4. The drawing is T6's |
| LN23 | not mine | T6's |
| LN24 | taken | 2.4: the control names what the press will do |
| LN25 | not mine | T6's |
| LN26 to LN29 | not mine | T7's |
| LN30 | not mine | A3's |
| LN31 | taken | Each of the nine findings held against its change; the table and finding 1 |

## Decided in my seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| I ran probes of my own on the synthesis's simulation and rank finding 1 on them | Take 14.8's tables as they stand | The table of finding 1, on two seed pools; `probe_why.py` for the cause | Read finding 1 as open and leave the routes to T5 |
| The gate's three parts fit by their own words, and finding 1 is held against the rows | Call the gate's first part failed, as round 1's was | 11.1 against the contract page and core's types | The session's judgment of the gate |
| L76 and L26 are contradicted, each on a run | Call them partly met, or not T3's (their checks are not built) | Findings 2 and 3; the brief gives both lines to this stage | Read finding 3 as a reading for the owner |
| I held the mechanic against LN70, which is not told to T3 | Leave it to the harness's check | The reviser's report reads the row, and plain cards are what its two readings miss | Drop the table's last line |
| No energy is no longer a defensible reading on the evidence (reading 2) | Keep round 1's "yes" | Plays-everything wins 99% and 95% with plain cards | Section 18, "Energy"; or a rule that keeps quiet scarce |
| L122 is a finding this round | Leave it as "partly", as round 1 did | Two rounds have left it unnamed | Drop finding 5 |

## Done and open

Done: the revision held against every row the brief names and the rows round 1 held, in one table; sixteen
readings listed for the owner; the gate's three parts judged; each of round 1's nine findings held against its
change; the simulation's parts run again as said above; four probes of my own on two seed pools (a plain base
of each deck's size, its cause, a held room, cards that draw); the turn read against three games; the story's
built things placed; both names tools run; six findings for a fixer.

Open, worst first:

1. The harness's measure has not read this game (`T3-routes-shape`, `T3-routes-size`). Finding 1 says its base
   must be a plain deck of the arm's size in fights too, not only in the long room.
2. Six asks of core stand between T4 and the engine (`T3-caged`, `T3-zero-say`, `T3-card-mech`, `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`).
3. The map's rules cannot yet make this plan (`T3-map-rules`, `T2-plan-settled`).
4. The pen, its cages and a hand of fifteen are not on the fight's screen (`T3-pen-screen`, `T3-pen-cage`,
   `T3-hand-fan`).
5. The gate has no check. This report's judgment of it is by hand.

Not done: I did not run round 1's ten comparisons again (14.4's last ten rows); I read their kept prints. My
probes read fixed decks with the simulation's own player, and no whole run. I did not run the harness's own
routes measure: the game's pack is still the scaffold's. I read no draft of round 1 again. I filed no ask. I
fetched nothing from the web.
