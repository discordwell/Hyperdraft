# T3 r3 p0 referee: the pen with panic, against the owner's rows

What I checked is round 3's revision as it stands in the gameplay lane of `beast` (branch `yard/beast/T3`,
uncommitted): `docs/yard/beast/mechanic/synthesis.md`, its simulation in `docs/yard/beast/mechanic/synthesis/`, the
reviser's report and its one new ask. Section numbers below are the document's. My probes are in my scratch folder
(`specA.json` to `specE.json`, `why.py`, their results in `out/`, the reruns in `repro/`). They run the lane's own
`beside.py` and `sim.py` under a lease of the worker lock and write nothing in the lane.

**Verdict.** Round 2's findings 2 to 6 and LN33 are mended. Finding 1 is not: both its halves come back on decks
round 3 did not read. Of LN32's five proofs, three hold (no one card stands out, a held room is paid nothing for
waiting, a card that draws beats a card that does nothing) and two hold only for the five decks the round named:

- **Plain decks still outrun every route deck.** The plain deck the routes were read beside holds a card its own
  pilot plays worse than no card. Three other decks of seventeen with no route card in them beat every route deck
  at Act 2's and Act 3's sizes, the deck round 2's referee named among them.
- **The player who plays every card still wins**, with a deck of quiet bars and Block: 97 to 99% of Act 2's
  fights with seventeen cards, and every fight and every act of Act 2's and Act 3's size with twenty-four.

The gate's three parts fit by their words, but for one thing new this round: panic has no path through the
contract as section 11 writes Fright. Five findings go to a fixer. Twenty-three readings go another way than a
row's plain words; the owner should see them before T4 builds.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered, so this is a judgment by hand.

| Part | Verdict | Where, and what is missing |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | **fits, but for panic** (finding 3), on six open asks of core | Round 2's fit stands. The hand by count is the contract's `draw(es, s, chassis)`, reading the two piles' sizes and the turn; `run.close` pays by `gainGold` and no trophy; `scales` gives words to eleven cards and the plan counts eleven. **Missing:** section 11 keeps a scare and a card's noise as the chassis's `damage`, core's damage stops at zero health, and no member hears a card's damage, so the pen cannot count Fright past a thing's nerve. The round's main rule has no path, and no ask carries it |
| Three or more growth systems (L9) | **met** | Section 6 names four: the deck, Ruth's pages, trophies, the block. The block now pays the square of a head count and nothing for days. Only the deck is run; the other three are a worked example by hand (14.7 says so) |
| The risk module writes none of the defining module's state (L62) | **met** | Unchanged: 5, 11.2, 11.3; promise 18's test is T4's |

Findings 1, 2 and 4 are not the gate's words. They bear on rows this stage must meet, as round 2's finding 1 did.

## Findings for the fixer

1. **Plain decks still outrun every route deck** (worst 4; LN32, LN13, B5.24-routes, L124, L25, P1).
   - 7.2 reads each route deck beside one plain deck: the starter and Surprise!, Put Up Bars, Duck, Lean on It,
     Found You!, Steel Bars, Take Cover. 14.9 says Found You! costs the starter 8 (6) acts of 20 where a card that
     does nothing costs none. So the base is a deck with a card its pilot misplays, and each route deck swaps that
     card out.
   - My probe: the lane's simulation and its searching player, the eight fights at each act's size, 320 fights and
     40 bosses a deck, acts of seven fights with health carried. Dev seeds, confirm in brackets. The first four
     rows are the kept results; my run of the plain deck gives the kept numbers.

     | Deck of 17: the starter and | Act 2: fights; bosses; health lost in a win | Acts of 20 at Act 2's size | Act 3: fights; bosses; health lost |
     |---|---|---|---|
     | The reviser's plain seven | 95.9% (95.3%); 27 (25); 6.9 (7.3) | 14 (15) | 91.6% (89.7%); 13 (7); 17.1 (17.2) |
     | The pot's five, Steel Bars, Take Cover | 99.7% (99.7%); 39 (39); 7.8 (9.5) | 19 (18) | 97.2% (97.5%); 31 (32); 18.3 (20.2) |
     | The days' five, Steel Bars, Take Cover | 99.7% (100%); 39 (40); 12.6 (12.1) | 15 (19) | 99.1% (98.1%); 39 (38); 26.8 (27.5) |
     | Hype's five, Steel Bars, Take Cover | 99.1% (99.4%); 37 (38); 9.2 (10.3) | 16 (16) | 94.4% (91.6%); 22 (14); 18.0 (17.9) |
     | **3 Steel Bars, 4 Take Cover** (round 2's referee's deck) | **100% (100%); 40 (40); 2.6 (3.2)** | **20 (20)** | **99.7% (99.7%); 39 (39); 10.1 (10.4)** |
     | **The plain seven with 3 Read Me the Rules** for Surprise!, Put Up Bars, Found You! | **100% (100%); 40 (40); 1.3 (1.5)** | **20 (20)** | **100% (100%); 40 (40); 4.6 (4.7)** |
     | The plain seven with a card that does nothing for Found You! | 100% (100%); 40 (40); 8.9 (9.7) | 20 (20) | 96.6% (93.1%); 29 (18); 22.1 (21.5) |
     | The days deck, its 3 scalers swapped for Put Up Bars, Duck, Lean on It | 100% (100%); 40 (40); 5.4 (5.9) | 20 (20) | 98.1% (99.1%); 34 (37); 16.4 (17.3) |
     | The pot deck, the same swap | 100% (100%); 40 (40); 6.2 (8.1) | 20 (20) | 94.1% (92.8%); 21 (17); 18.7 (18.6) |
     | The Hype deck, the same swap | 100% (100%); 40 (40); 5.2 (6.0) | 20 (20) | 97.8% (98.8%); 33 (36); 16.3 (17.5) |

   - **Two decks of plain cards beat every route deck at both sizes**, on fights, bosses, health and acts: three
     Steel Bars and four Take Cover, which round 2's finding 1 named in its table, and the plain deck with three
     cards that draw. Neither arranges anything.
   - **The base is held down by one card.** With a card that does nothing in Found You!'s place the plain deck
     wins every fight and every act at Act 2's size, level with or above each route deck, and stands above Hype
     at Act 3's.
   - **What the scalers add.** With a route's three scalers swapped for three starter cards, each route deck wins
     every fight and clears every act at Act 2's size: there the scalers add nothing and cost health and acts.
     At Act 3's size the pot's scalers add 10 (15) bosses, the days' add 5 (1) and cost ten health a fight, and
     Hype's cost 11 (22). With the scalers swapped for cards that do nothing the three decks win 77 to 82% of Act
     3's fights and no boss, so the scalers are worth more than nothing and about as much as Put Up Bars, Duck
     and Lean on It.
   - **Decks of twenty-four** (the reviser's open item 1). I read them against bigger things, hits at 1.75 times,
     dev seeds. At five times Act 1's size: plain 100% and 40 bosses, 7.9 health lost; the pot 100% and 40; the
     days 100% and 40; Hype 94.7% and 23. At six times: plain 99.7% and 39, 12.2 lost; the pot 98.8% and 36; the
     days 100% and 40, 15.7 lost; Hype 93.8% and 20. With two helpings of a route in the twenty-four the pot
     falls to 95.6% and 27, then 90.6% and 19. So the decks are not level for want of bigger things: at no size
     tried does a route deck of twenty-four beat the plain one, and two fall under it.
   - Three plain finds were cut by a quarter this round "for Hype's margin at Act 3's size" (14.4). At Act 3's size the
     cut took 7 bosses from the plain deck, 5 from the pot's and none from Hype's (the kept `otherway-dev.json`),
     and a plain deck at the cut numbers still stands above Hype (reading 21).
   - Fix: read each route beside the strongest plain decks of its size the pool allows, not one, and beside its
     own deck with the scalers swapped for plain cards; read the decks an act leaves (twenty-four) at sizes that
     part them. Mend the pilot's Found You! or take the card out of the base. Then settle what a route gives
     that those decks do not. The limits of my probe are the simulation's: its player and prices, fixed decks, no
     page, trophy or shop, a multiplier for an act.
2. **The player who plays every card wins with a deck of quiet bars and Block** (worst 4; LN32, B5.16-own-turn,
   L5).
   - 7.2 and 14.8 read that player with five decks. Each carries the starter's loud cards and few quiet bars.
   - My probe: the lane's `allin` player (every card, each at the thing nearest its nerve, then the better door),
     the same fights and acts. Every card below is a pool card of section 3. Dev seeds, confirm in brackets.

     | The starter and | Act 1: fights; acts of 20 | Act 2: fights; bosses; acts | Act 3: fights; bosses; acts |
     |---|---|---|---|
     | The reviser's plain seven (kept) | 31.9% (39.7%); 0 (0) | 5.9% (6.6%); 0 (0); 0 (0) | 2.8% (1.9%); 0 (0); 0 (0) |
     | 3 Hold the Door, 2 Steel Bars, 2 Take Cover | 100% (100%); 20 (20) | 98.8% (97.2%); 40 (38); 9 (8) | 85.9% (85.0%); 1 (0); 0 (0) |
     | 4 Hold the Door, 3 Take Cover | 98.4% (97.8%); 15 (13) | 95.3% (92.8%); 38 (38); 10 (9) | 77.5% (80.3%); 3 (9); 0 (0) |
     | 3 Steel Bars, 4 Take Cover | 98.4% (98.8%); 15 (17) | 86.6% (88.4%); 39 (39); 8 (4) | 87.2% (85.0%); 38 (37); 0 (2) |
     | 24 cards: 5 Hold the Door, 5 Take Cover, 4 A Week Goes By | 100% (100%); 20 (20) | 100% (100%); 40 (40); 20 (20) | 100% (100%); 40 (40); 20 (20) |
     | 24 cards: 4 Hold the Door, 4 Steel Bars, 6 Take Cover | 100% (100%); 20 (20) | 100% (100%); 40 (40); 20 (20) | 100% (100%); 40 (40); 20 (20) |

     With the better aim the numbers are within a few points of these. At five times Act 1's size the two decks
     of twenty-four still win 99.7 to 100% of fights for that player and clear 17 to 19 (18 to 20) acts of 20.
   - **Why** (`why.py`, one fight turn by turn). Bars stay up while the pen stands open, and nothing takes a bar
     from an empty pen. A grown thing takes several turns to reach its nerve. So a deck of quiet bars plays its
     whole hand every turn and the bars pile: 30, 49, 74, 98, 131 on the first five presses of Act 3's boss
     fight, where the first moth runs in pushing with 39. Panic adds a turn's Fright to the push at most; the
     pile has no top. Quiet Block does the rest: that fight stood at 67 health of 70 on turn 18.
   - **With such a deck the players do not differ.** With the first deck of twenty-four the searching player,
     the one-ply player and the player who plays everything each win every fight and clear 20 acts of 20 at Act
     2's and Act 3's size, on both seed pools. The turn is "play the hand" there, which is what LN32 asked
     round 3 to end.
   - It is round 2's cause again, one step on: "noise is a price only for a deck short of bars" became "panic is
     a price only for a deck whose bars are loud".
   - Fix: settle in the rules what bars cost a deck that only builds them (what an open pen keeps, what an empty
     pen loses, or what quiet costs), keeping what LN32 keeps. Read the careless player with decks built to
     dodge the price, at seventeen and twenty-four cards, at each act's size, before calling the proof made.
3. **Panic has no path through the contract** (worst 3; the gate's first part).
   - Section 11: "a scare and a card's noise are `damage` operations". Core's damage takes health "never below
     0" and emits `hp` only when something was lost (`yard/packages/core/src/engine/damage.ts`). `T3-zero-say`
     asks that a thing's health be "held at 0". The contract's hooks are `turnStart` and `turnEnd`; none hears a
     card's damage.
   - So a scare on a thing at its nerve changes nothing the pen can read, and 2.1's "every point past its nerve"
     is lost between the card and the pen. The pen knows only the Fright it writes itself (the scarecrow,
     Megaphone). 11.1 lists `panic` in the tuning, `observe` and `value` and names no member that counts it.
     The reviser's report says round 3 adds nothing core lacks.
   - Fix: say how the pen counts Fright past the nerve. Either every scare and Loud number is the pen's own
     `mech` event (on `T3-card-mech` and `T3-card-aim`), the pen writes the health and keeps what runs past, and
     section 11 says what then reads Fright as built; or an ask: damage on an enemy a game holds at zero reaches
     the defining module with the points past zero. Promise 24's test needs one of them.
4. **No route clears the growth line beside a plain deck of its size** (worst 3; L124, L114, LN13).
   - 7.2's long room: with partners the pot reads 3.81 and Hype 3.53 against the starter's early turns, and the
     plain deck of seventeen reads 1.72 with no route in it. Against that deck the two read 2.22 and 2.05 (the
     kept `against_plain`), both under `routes.line`. Round 2's were 2.63 and 3.33.
   - 11.4 asks the harness for exactly that base (`T3-routes-size`: "the measure needs a base of the arm's own
     size"), and 7.2 still counts both routes as clearing. The days are not read there at all.
   - With finding 1 (the scalers add nothing in Act 2's fights), nothing run yet shows a route's power spiking
     past a plain deck of its size, and round 3 lowered both spikes that round 2 showed.
   - Fix: with finding 1. Count a route as clearing only against the base 11.4 asks for. Where panic or the
     cut numbers took a spike down, say so and give it back.
5. **Small things** (worst 1).
   - 14.10 and the reviser's report say a held room "earns less". The 4.49 (4.14) is a mean over rooms won and
     lost. In a room it clears, the held room's one cell pays more than the searching player's cells (9 against
     5.8 in the moths' room, dev), because the simulation's player does not play for prize money (`value` has no
     term for it); the days deck's searching player takes the same 9 in 1.8 turns. The rule holds: no pay reads
     days or turns. The sentence should say what the number is.
   - Sections 18 and 22 say the careless player wins "at most 40.3%" with a grown deck; 7.2's own table has
     45.3% (46.9%) with the days deck of twenty-four.
   - 10.6 names the map's worked example as `stub-map/content/index.ts` at its head and `content/plan.ts` at its
     foot. LN21 names `plan.ts`.
   - Head Count draws "at most 3" (section 3): a cap with no reason given (L125). No card is played twice in a
     turn, so the deck already bounds it.
   - 10.6 does not say where Nan's three are offered on the plan (story 6.4: after the first fight, at no room's
     cost). And "Read" is not one of the seven words of the story's key, which story 6.1 says a test holds.

## LN32's five proofs

| What LN32 asks | Verdict | On what |
|---|---|---|
| The player who plays every card loses with any deck | **does not hold** | True of the five decks read. Untrue of a deck of quiet bars and Block (finding 2) |
| Each route deck beats the plain deck of its size | **does not hold** | True beside one plain deck, which holds Found You!. Untrue beside three others at seventeen cards, and at twenty-four at every size tried (finding 1) |
| No one card lifts the starter far more than the next | **holds** | 14.9, which my rerun equals: the five highest win 248 to 230 fights of 320 at Act 2's size. At three copies (my probe, dev): A Week Goes By 309, Read Me the Rules 298 (kept), Take Cover 294, Steel Bars 280, A Prize Nobody Asked For 278, Hold the Door 244 |
| A held room earns nothing by waiting | **holds**, by rule | Promise 19: no pay reads days or turns. My rerun of the held room equals the kept files on both pools. Finding 5 for one sentence |
| A card that draws is worth more than a card that does nothing | **holds** | 14.9, which my rerun equals: one, two, three Read Me the Rules win 201, 246, 298 fights of 320 against 145, 142, 150. Three of them in a plain seventeen make the strongest deck I read (finding 1) |

Besides the proofs, LN32 asks that round 3 keep the pen, its door, the cage as the only way out, the hundred
days, the dares and the map (kept: sections 2, 4, 5, 10.6), and try more than one answer before picking (done:
six for what keeps quiet scarce, three for the pot, two for a held room; 14.4, 14.10).

## The table

Every row the brief names, the late notes placed here, the bold rows, and the rows rounds 1 and 2 held.

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story: the outline before the mechanic | **answered** | Built on T2 r4. Each built thing of story 12 has its place (below). Finding 5 for Nan's three and the key |
| L13-style: the picked style before the mechanic | **answered** | 2.8; `T3-pen-push` adds what panic asks of the screen |
| L17: one defining mechanic, before content | **answered** | The pen. T4 replaces the scaffold's pack (19.1) |
| L5, L80: the reference read for its reasons; one pool | **answered**, read another way | Sections 1 and 6 cite reasons, not numbers. One pool. No energy (reading 2; finding 2) |
| L21: trophies that lift a constraint (example, loose) | **answered** | 7.3: three, each keeping a price. None was run, and none lifts panic |
| L25: a few archetypes (example, loose) | **partly** | Three routes and dares (7.1, section 20). **Missing:** a plain deck is the better build at each size read (finding 1) |
| L26: deck manipulation twice is better than once | **answered** | 2.2, promise 22, 14.9: the hand by count; one, two, three copies each better than the last |
| L27: buffs and debuffs, applied and read (example, loose) | **answered**, loosely | 7.5, as before: five statuses are read by one card the simulation does not play |
| L28: something pays for variety (example, loose) | **answered** | *Mixed Bag*, Mixed Company, Never Seen Anything Like It |
| L42: death restarts the whole run | **answered** | 2.7, and the row is named in section 21 now |
| L75: no timer | **read another way** | Reading 3. No fight has a cap of turns (14.1) |
| L76: lingering earns nothing; every fight is a full way through | **answered** | Round 2's trophy for a hundred-day cell is gone; promise 19 and its break. `secondWay` is false. Reading 20 |
| L133: snowballing stays | **answered** | 7.6: the scarecrow, a crowded cell's square |
| P1: a large upside with a steep cost of its own | **partly** | Each route's cost is its own (7.1). **Missing:** the upside over plain cards (findings 1 and 4); three plain finds were cut to widen one route's margin (reading 21) |
| P17: done and open, no follow-up offered | **answered** | Section 23 and the report |
| B5.14-office: scarce services, the same in every act | **answered**, read another way | 10.3, 10.6. Reading 15. A Shop stands on some route on 291 plans of 300; a least count waits on `T3-map-rules` |
| LN7: the hundred days (example, loose) | **answered**, read another way | Section 4: as given, dated, the hundred unmoved, "Changes: none" at its head. Reading 3 |
| LN10: abilities send up a format (guideline, loose) | **answered** | Section 3; no card was named this round |
| LN12-cage: won by a cage, never a kill | **answered**, read another way | Promise 1. Reading 1 |
| LN12 (1), (2): a send-up; the wiki's licence | **answered** | Both names tools exit 0 on the document, `sim.py`, `beside.py`, the reviser's report and this one |
| LN13: each route named with what it asks; more than one; none paid for being last | **partly** | 7.1 names three with what each asks, gives and costs; none pays for being played last. **Missing:** findings 1 and 4; the measure the note names has not read the game (`T3-routes-shape`, `T3-routes-size`) |
| LN21: the run on a map of the Site | **answered**, on one open ask | 10.6 writes the content's `map` on the rules as merged: kinds, rows, widths, weights, the three spine rows, the Rest row, flags for Hard rooms passed, scenes by row, Stores as a prize, Fight and Unknown dealt on entry with `caseRows` and `follows`. I read it against core's `MapRules` |
| LN31: round 2's work | **answered** | Kept: one to four cards that do nothing cost the starter nothing (14.9; my rerun equals it) |
| LN32: round 3's work | **contradicted** in two proofs of five | The table above; findings 1 and 2 |
| LN33: hard rooms no lower than their pieces | **answered** | `from: { hard: 6 }`. I ran the reviser's plan probe on the lane's core with each act's own rows (story 7.1 to 7.3: 6, 6, 7; 5, 6, 7; 4, 7, 8): no fault in 300 plans each. With round 2's rule the same probe finds 11 faulty plans of 300. Reading 22 |
| B5.25-kind | **answered** | Section 13's last line |
| B1.4-risk-relics | **answered** | *Stunt Mat*, *Double or Nothing*, *Crowd Pleaser* (5) |
| L124: power that spikes | **partly** | **Missing:** finding 4. Both spikes read in round 2 are lower, and neither clears the line beside a plain deck |
| L114: ways to scale, and one big turn | **partly** | The pot pens a boss with no bars and the lock holds what no bars could (7.1). **Missing:** under panic one big turn of Fright is paid for in bars at the same press, and finding 1 |
| L122: scaling that combines | **partly** | 7.5 now says what rides Fright over time and whose partner it is. **Missing:** nothing that combines was run; Jitters is two unnamed cards |
| L123: enemies that grow | **partly** | 10.5: three times and four times, hits by less. **Missing:** a deck of twenty-four wins nearly every fight at six times (finding 1), and a quiet deck clears Act 3 for a player who plays every card (finding 2) |
| B5.24-routes: more than one way, each arranged | **partly** | Finding 1: the strongest decks in the fights are plain cards, which arrange nothing |
| L9: several ways to grow | **answered** | The gate's second part |
| L62: a drawback paid later, never in progress | **answered**, read another way | Reading 7 |
| B5.16-own-turn | **partly** | It is no other game's turn (below). **Missing:** for a deck of quiet bars the turn is "play the hand" (finding 2) |
| B5.23-hidden | **answered** | Section 8. Not simulated |
| B5.24-first-turn | **answered** | Promise 13 |
| L74: combat read by eye | **answered** | 2.8: a symbol and a number each; a thing's push is one more number on its class mark (`T3-pen-push`, `T3-hand-fan`) |
| LN6, LN8, LN19 | **answered** | As before; LN8 and LN19 by reading 4. Panic is LN19 as a rule: the more frightened, the harder to hold |
| LN14: what each card grows with | T4's | 11.1's `scales` and the plan's count agree at eleven |
| LN17, LN24 | **answered** | 2.4: the play triangle says End turn and what the press will do |
| LN22: every stop's kind seen ahead | **answered** | Two words for the two bunk rooms. Unknown is hidden on purpose and the map's check counts it |
| LN70 (the ledger's; not told to T3) | **answered** for one card | 14.9. Found You! reads under a card that does nothing (finding 1) |
| L125: no cap only to keep a card safe | **answered**, but for one | Head Count's "at most 3" (finding 5) |
| L127: a cut in player power shown with its reason | **answered** | 14.4 has a row for each number cut, and 14.10 for the trophy |
| L128: the best option is not weakened for another's sake | **read another way** | Reading 21 |

## Read another way

Each departs from a row's plain words. The owner can overrule any before T4 builds on it. 1 to 16 are rounds 1
and 2's, as they now stand; 17 to 23 are round 3's.

| # | Row | The mechanic's reading | Defensible | To overrule |
|---|---|---|---|---|
| 1 | LN12-cage | A thing has a bar that cards fill, and under the engine it is health. Nothing dies at zero and nothing leaves but by a shut door | Yes | Section 18, "Whether a thing has health" |
| 2 | L5 | There is no energy; a card's price is its Loud number, and under panic the bars it costs | For a deck whose bars are loud, yes. Not for a deck of quiet bars and Block (finding 2) | Section 18, "Energy": three a turn |
| 3 | LN7, L75 | The hundred days are a count on the open pen's door inside one fight; at a hundred it locks. A day passes only while someone is behind the door. Round 3: nothing is paid for days, and the days on a cell's door at home are a record and nothing more (story 6.4 left that to T3) | Yes | Fork 1 at stop 1; `days: "any-pen"` |
| 4 | LN8, LN19 | One rule for every thing: guards and the Director are frightened into the pen | Yes | A4 gives the Site's people another way in |
| 5 | L13-story | The story's door is the pen's door | Yes | Draft-3's doors |
| 6 | LN13, B5.24-routes | Three routes again: the cards of a held door are struck as a route a second time (7.4) | Yes: under a plain deck at every size tried | Put `full-house` back in `plan.archetypes` |
| 7 | L62 | A dare's price is mostly the pen's own: the bars a shut door takes. About 1.7 health a fight now | Yes | Fork 5 |
| 8 | P1 | Megaphone works only through a card he aims | Yes | Fork 6 |
| 9 | P1, L133 | A burst leaves things at half their nerve | Yes | Fork 2 |
| 10 | L9, LN31, L74 | **The hand is half the deck**, by count now: nine cards at seventeen, twelve at twenty-four, every one free | It does what LN31 asked. It overshoots: size is most of a deck's power, and no size of thing up to six times parts a plain twenty-four from a route's (finding 1) | `hand: "five"` |
| 11 | LN31 | The hand was settled as a rule with no fork | Yes | A fork for T5 on `hand` |
| 12 | P1 | What the pot brings in takes its share of it; round 3: and does not push with it. The pot's long-room reading went 11.61, 4.61, 3.81 | Yes: the prize is spent, not capped, and round 3's half is what lets the pot pen a boss | `pot: "stays"`; `prize: "pushes"` |
| 13 | LN13 | The days are read in fights only; the long room cannot read a held door | As far as it goes. The fights' base is the trouble (finding 1) | Count two routes until a measure reads the third |
| 14 | L123 | **The acts' sizes are drafted here**: Act 1's things 0.85 of round 2's, Act 2 three times, Act 3 four times, hits a quarter and a half harder, his health flat at 70 | As a draft, yes. Short for a deck of twenty-four (finding 1) | A4 and A6; fork 3's second axis |
| 15 | LN21, B5.14-office | **A bunk room is two kinds under two words, Rest and Read**, until one stop offers the choice. The story's key has one word, Rest, for a room that offers both | Yes as a stand-in | One kind once `T3-map-rules` is answered |
| 16 | L13-style | No cage is seen arriving, and a cell of three is three cages with one mark | Yes | Ask for the drop in `T3-pen-cage` |
| 17 | LN32, LN19 | **Panic: Fright past a thing's nerve is strain.** His biggest scare is now a cost, and the last card of a turn is the dear one | As the rule LN32 asked for, picked from six that were run, yes. It does not bind a quiet deck (finding 2) and has no path in the contract yet (finding 3) | `panic: "off"` |
| 18 | LN32 | **"The plain deck of its size" is one deck**, the starter and one each of seven cards, Found You! among them | No (finding 1) | Read the routes beside the decks of finding 1's table |
| 19 | LN32 | **"Any deck" is five decks**: the starter, that plain deck and the three route decks | No (finding 2) | Read the careless player with the decks of finding 2's table |
| 20 | L76, LN32 | **A held room is paid nothing for its days; round 2's referee's remedy (a trophy for a lock past the bars) is not taken.** The square of a head count still pays a crowd held together more than the same things caught singly | Yes: the square pays the crowd on the turn the last one is in, and the same cell pays the same on turn 3 or turn 30 | Name the trophy in 7.3; or pay a cell by its head count alone |
| 21 | L128, L127, P1 | **Three plain finds were cut by a quarter** (Found You! 12 to 9, Steel Bars 13 to 10, Take Cover 12 to 9) "for Hype's margin at Act 3's size". The reason is shown (14.4) | Not on the evidence: the cut took bosses from the plain deck and the pot's and none from Hype's, and plain decks at the cut numbers still stand above Hype (finding 1). It weakens the best cards to lift another, which L128 speaks against | Put 12, 13 and 12 back and raise Hype's own numbers |
| 22 | LN33 | **Of LN33's two arms the first is taken**: Hard rooms stand on the story's rows 7 to 9 only, at weight 16. A route meets 0.7 of them and two at most; a plan marks 2.6, three or more on 162 plans of 300, where the story wants three | Yes: it is the owner's first arm, and every plan marks one | Hard pieces for rows 4 and 5; a least count once `T3-map-rules` is answered |
| 23 | LN13, L124 | **A route is counted as clearing the line against the starter**, while 11.4 asks the harness for a base of the deck's own size | No (finding 4) | Count against the plain deck's reading |

## The simulation: run, and what is argued

- **Run again, and equal.** I ran the lane's files again in my scratch folder, on the dev seeds and the confirm
  seeds: `sim.py`'s own parts (players, acts, dares, the long room, the crowd) and `beside.py` on four of its five specs (the fights
  beside a plain deck, the single finds, the cards that draw, the held room). Each result equals the kept file
  part for part and row for row, ten files in all. The fifth spec, each rule tried the other way, I did not run
  again; I held 14.4 against its kept file.
- **The example fight** prints byte-equal to the kept file, and section 9 follows it.
- **The numbers in the document are the files'.** I held 7.2, 14.2, 14.4, 14.9 and 14.10 against the kept result
  files by script and by eye: every number I checked matches. The long room's `against_plain` is in
  `results-dev.json`.
- **The model is the document's.** I read `sim.py` against section 2: `push` is strain less the prize taken plus
  Fright past the nerve; the scarecrow can panic a thing too; the hand goes by count; the lock; the held room's
  player. Two things are the simulation's own: `value` has no term for prize money, and a forfeit owed lands a
  turn late (14.7 says the second).
- **Argued, not run.** Pages, trophies, the block's pay spent, the shop, hiders, Jumpy, Jitters, Netted, the
  Director, the Porter (14.7 lists them). What each route "gives that plain cards do not" (7.1) is argued from
  one plain base; run beside others it does not show (finding 1).
- **My probes** are five specs on the lane's own runner, 40 seeds a fight on the dev pool, with the confirm pool
  for the rows of findings 1 and 2, and one fight traced turn by turn.

## The turn

Held against the reference's turn and the two earlier games' (B5.16-own-turn).

- **The reference.** Kept: shown intents, Block, a card played at once on a target. Dropped: energy and the hand
  of five. New: every card frightens the room, a thing frightened past its nerve pushes harder, things leave only
  at the press, the pen must hold what runs in, the door is held or shut, and the hand is half the deck.
- **The first game.** No symbols, no steps, no cards spent in the payload, no cap on the risk.
- **The second game.** No row, nothing fired in order, no arrivals told by noise.
- It is no other game's turn under new names. With the starter and with loud decks the best card is often the
  one he keeps: the searching player keeps a card back on 75.3% (75.3%) of turns. With a deck of quiet bars and
  Block there is nothing to keep back (finding 2).

## The story's built things

Rounds 1 and 2's placements stand: the cage, the chalk mark, the door (reading 5), his camera, the net, the
shelter door, a caged thing on the stage, a hold that breaks (the Porter opens the pen; nothing shut comes out
of the block). Round 3 touched three.

| Thing (story 6, 12) | Its place | Verdict |
|---|---|---|
| the cells at home, "with its days chalked on it. What the hundred days ask of them is T3's" (story 6.4) | Section 6, 10.2: the days on a cell's door are its record and pay nothing | placed (reading 3) |
| the plan of each floor | 10.6, on the map's rules as merged: Stores a prize, scenes by row, Hard rooms from the story's row 7 | placed, on `T3-map-rules` for a Rest room's choice and a least count |
| Nan's three | 7.3: one trophy for each of three routes | placed; where on the plan they are offered is not said (finding 5) |

## The checks besides

- **Names.** `belongs.py check` and `entries.py check` exit 0 on the document, `sim.py`, `beside.py`, the reviser's
  report and this report.
- **Numbers.** The document, the simulation and both reports write no target's number. `sim.py` stops without
  `YARD_TARGETS`.
- **Asks.** Thirteen of T3's are in `run/asks.jsonl`, all open; `T3-pen-push` is round 3's. None is to the
  gameplay lane. I filed none: my paths are this report and my notes. Finding 3 may need one of the fixer.
- **The lane.** Its changes are under `docs/yard/beast/mechanic/` only. My runs wrote nothing in it.
- **The reviser's report** agrees with the document, part for part. Its line "Round 3 adds nothing core lacks" is
  finding 3.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN34, 29 rows, none added while I
worked.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | taken | Held in the table |
| LN7 | taken | Held in the table; reading 3 |
| LN8 | taken | Held in the table; reading 4 |
| LN9 | not mine | T1's |
| LN10 | taken | Held in the table |
| LN11 | not mine | T2's |
| LN12 | taken | (1), (2): both names tools run. (3): held in the table, reading 1. (4) is not T3's |
| LN13 | taken | Held in the table; findings 1 and 4 |
| LN14 | not mine | T4's. 11.1's words and the plan's count agree |
| LN15 | not mine | T2's round 3 |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder |
| LN17 | not mine | T6's. The play triangle says End turn (2.4) |
| LN18 | not mine | T2's |
| LN19 | taken | Held in the table; readings 4 and 17 |
| LN20 | not mine | The harness's |
| LN21 | taken | 10.6 held against core's `MapRules` as merged |
| LN22 | taken | Held in the table: two words for the two bunk rooms. The drawing is T6's |
| LN23 | not mine | T6's |
| LN24 | taken | 2.4: the control names what the press will do |
| LN25 | not mine | T6's |
| LN26 to LN29 | not mine | T7's |
| LN30 | not mine | A3's |
| LN31 | taken | Held in the table: a card that does nothing still costs nothing |
| LN32 | taken | Each of its five proofs held against a run of my own; two do not hold (findings 1 and 2) |
| LN33 | taken | Held on the lane's core with each act's hard pieces' rows: no fault in 300 plans an act |
| LN34 | not mine | T7's |

## Decided in my seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| I read the routes and the careless player with decks the round did not read, and rank findings 1 and 2 on them | Take 7.2's tables as the proof | The tables of findings 1 and 2, on two seed pools, on the lane's own runner | Read both findings as open and leave them to T5 |
| LN32 is contradicted in two proofs, though each holds for the decks the round named | Call them partly met | LN32's words are "any deck" and "the plain deck of its size"; round 2's referee's own plain deck of bars and cover was not read again | Read readings 18 and 19 as the owner's to take |
| The gate's first part fits but for panic's path | Call it fit, as the reviser does; or call it failed | `engine/damage.ts`, `T3-zero-say`'s words, the contract's hooks | The session's judgment of the gate |
| L76 is answered, with the square's pay for a crowd listed as a reading | Call the square a pay for lingering | The same cell pays the same on any turn, and the days deck takes it in two turns | Reading 20 |
| The cut to three plain finds is a reading for the owner, not a finding | A finding under L128 | Its reason is shown, as L127 asks, and the numbers are drafts A3 writes again | Reading 21 |
| Finding 4 stands apart from finding 1 | Fold it in | It is the bold row's own measure, and the document counts the routes as clearing | Read it as part of finding 1 |

## Done and open

Done: round 3 held against every row the brief names and the rows earlier rounds held, in one table; LN32's five
proofs each held against a run; twenty-three readings listed for the owner; the gate's three parts judged; the
kept results run again as said above; five probes of my own (other plain decks and each route without its
scalers, the careless player with quiet decks, decks of twenty-four against bigger things, three copies of a
card, one fight traced); LN33 held on each act's rows; the turn read against three games; the story's built
things placed; both names tools run; five findings for a fixer.

Open, worst first:

1. The harness's measure has not read this game, and cannot read the hundred days (`T3-routes-shape`,
   `T3-routes-size`). Finding 4 says what base its line needs.
2. Six asks of core stand between T4 and the engine (`T3-caged`, `T3-zero-say`, `T3-card-mech`, `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`). Finding 3 may add a seventh.
3. A Rest room's choice and a least count of a kind wait on `T3-map-rules`.
4. The pen, its cages, what each thing pushes with and a hand of fifteen are not on the fight's screen
   (`T3-pen-screen`, `T3-pen-cage`, `T3-pen-push`, `T3-hand-fan`).
5. The gate has no check. This report's judgment of it is by hand.

Not done: I did not run `specs/otherway.json` again (14.4's round 3 rows); I read its kept file. I did not run
rounds 1 and 2's comparisons again (the `cmp-*.txt` prints). My probes read fixed decks with the simulation's own
player and prices, and no whole run, page, trophy or shop. I mended nothing in the simulation's player (Found
You!). I did not run the harness's own routes measure: the game's pack is still the scaffold's. I read no draft of
round 1 again. I filed no ask. I fetched nothing from the web. Nothing is committed.
