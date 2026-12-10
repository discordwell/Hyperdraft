# T3 r2 p0 revise: notes

- Start. Lane: the folder `pnpm yard stage where T3 --game beast` prints (branch `yard/beast/T3`, head 0783a8250, the trunk merged in, clean tree). Scratch: the seat's folder from `stage scratch`.
- Late notes read at start: LN6 to LN31 (26 rows). LN31 is mine: the nine findings of r1's referee, worst first; above all 1, 3, 5.
- Verdict T3.json: session.judged fail, on findings 1 to 5.
- Late notes re-read: 26 rows, LN6 to LN31, none new.
- Plan, by finding:
  1. routes read in fights of grown things + a long room that holds a crowd; settle the route list on both; the pot.
  2. contract: forecast = endTurnPlan's mech events; endTurn.cards = none; an aimed card's target (new ask); Shaken at the press too; the readers' events.
  3. map section (kinds, rows, widths, weights, through, beforeLast, hidden, passed) from story 6.1 to 6.3, in MapRules' terms.
  4. what grows by act (nerve, strain, hits, heads, class mix) and the number the player's growth must meet; fork 3 second axis (--size).
  5. a find never leaves the deck worse by its size: LN31 says settle in the rules. Candidate: he draws half his deck, rounded up, never fewer than five (the contract's `draw` member, no ask).
  6. strike 14.4's clause; 7. what a caged thing looks like; 8. section 13 wording; 9. small things.
- sim.py changed (lane, docs/yard/beast/mechanic/synthesis/): target() stops without YARD_TARGETS; a fight's own generator for a mid-turn reshuffle (S.rs); --draw half|five; --size; parts grown, finds, crowd; a Blank control card. r1's sim and results copied to scratch r1/.
- Probe (dev, 20 seeds -> 10 acts): one find added to the starter, the searching player, an act with health carried.
  - draw five (r1): 5 of 24 single finds no worse; 7 random finds clear 5 acts of 24 (fights 4.17 of 7).
  - draw half: 19 of 24 no worse; 2/4/7 random finds clear 24/23/23 of 24, health left 44/47/54 against the starter's 33.
  - At Act 2's size the starter clears 1.9 fights; with 7 random finds 5.4 (half) against 1.2 (five).
  - So the half-deck draw is taken as the rule. Running the whole simulation on it now (scratch try1/).
- Late notes re-read: 26 rows, none new.
- try1 (dev, 40 seeds, draw half), against r1:
  - starter unchanged (ten cards draw five). Route decks at Act 1's sizes: search wins 100% each, health lost 1.9 to 4.0 (r1: 93 to 99.7%, 11 to 20 lost). Acts 20/20 for every route deck (r1: 10, 0, 1, 0). Starter + 7 random finds 30/32 (r1 6/32).
  - Plays-everything with a route deck at Act 1's sizes: days 100%, Hype 98.8%, pot 91.2%, full house 82.5%. So a deck seven cards grown has outgrown Act 1's things: the price must be held by what grows by act (finding 4). Read allin and greedy at Act 2's and 3's sizes too.
  - Long room: a deck of 17 reads about 1.9 alone (size), partners pot 12.7, days 9.3, Hype 6.6, full house 1.3. The measure's base is the starter, so the hand that grows with the deck is in every reading: add a plain deck of the same size as a second base; tell the harness (ask).
  - Crowd room (eight moths and chairs kept full): full house 1.51 with partners, Everybody Back In still reads 1: nothing in that deck brings a crowd in together at the measure's stress on nerve.
  - Days: Jump Cut read 613 days at a mean play in the long room, Day One Hundred 932: two doublers a cycle with nothing above a hundred to stop them.
- Map: draft MapRules probed with the core's makeMap on 300 seeds (scratch map/probe.ts). A kind with weight 0 on a `through` row throws in rollWeighted ("weights sum to 0"); a spine kind with a weight would also be dealt on other rows. Probed on a scratch copy of map.ts with that one line changed. Ask the harness: a kind that stands only on its through row; a Rest stop with two choices; a Stores stop; a least count of a kind on a plan; a case's lowest row.
  - width [3,4], weights fight 10, hard 6, unknown 5, stores 2, rest 2, shop 3 (page 1 as stand-in): 0 faults of 300; 32 stops a plan; a route meets 5.6 fights and the boss, 1.8 Unknown, 0.9 hard; hard rooms marked 3.1 a plan (3 or more on 215, none on 1); a route round every hard room on 291; a shop on some route on 281.
- Late notes re-read: 26 rows, none new.
- try1 grown (dev 40, draw half, r1's other rules): at Act 3's sizes the days deck won 320 of 320 with the lock in 295 fights; every other deck 80 to 90%. Two Jump Cuts a cycle with day cards on an empty pen reach a hundred by turn 3. One route far above the rest: mended in the rules, not capped.
- Rules decided in round 2 (each with a switch for the comparison):
  1. hand: half the deck, rounded up, never fewer than five (--draw five is r1's).
  2. a day card chalks its days only while someone is behind the door (--days-free is r1's). Rattle days as before. So the count is fed only by a held door.
  3. a thing the prize brings in takes its share of the pot, nearest first (--pot-stays is r1's). r1's pot stayed whole: once over half a thing's nerve it sent it back in at every press after a burst (the referee's reading 9), and its partners alone cleared the line (2.77).
- 16-seed probes with 2 and 3: days at Act 3 96% / bosses 11 of 16 (lock in 40 of 128 fights); pot at Act 2 94% / 8 of 16, queue 14 of 16 (was 6); long room pot 4.41 with partners (11.7 with the pot staying), its partners alone 1.98.
- The long room cannot read the two strain routes: its player shuts each thing as it comes (a catch always beats waiting) and strain is as written. Days read 1.24 there under rule 2, the full house 1.31. Tried a long-room player that holds for a days deck: 1.98 [1.70, 2.42], under the line; dropped. Settled: four routes, two of nerve read in the long room (pot, Hype), two of strain read in fights of grown things (days, full house).
- The full-house deck is the worst route in a queue of six (12 to 25% at Act 2's size) and the best on a boss with company. r1's line "strongest at the gate's queue" is not so; the pot is the crowd's route.
- The example fight is now the starter and Last to Leave (11 cards, a hand of six): --example eyes --seed 4 --deck "Last to Leave".
- Final runs started 13:53 (scratch final/run.sh): dev and confirm, then r1's rules again (should give the referee's table), then each rule the other way. Four single processes at a time; the worker lock showed 3 of 8 slots held by others.
- Late notes re-read: 26 rows, none new.
- A fault of my own, caught on the control card: with "half the deck, rounded up, every turn" a deck of odd size froze into two halves for the whole fight (each hand is the cards not in the last hand, plus one repeat). The starter with one do-nothing card lost 14 boss fights of 120 (the starter 0), and so did every odd size. Mended in the rule: he goes through his deck every two turns (from a fresh pile half, rounded up; then what is left; never fewer than five). Boss fights won with 0, 1, 2, 3, 4, 5, 7 do-nothing cards: 120, 120, 120, 120, 119, 120, 118 of 120; health lost 30.9 to 35.0. The kept switch --draw ceil shows the old reading (scratch blank-ceil.txt).
- All runs stopped and started again on the mended hand (14:3x). The first set is in scratch old-ceil/.
- r1's rules run again through my sim (--draw five --days-free --pot-stays): acts 20, 10, 0, 1, 1; with two Take Cover 14, 14, 7, 15; seven random finds 6 of 32. r1 had 20, 10, 0, 1, 0; 14, 14, 7, 15; 6 of 32. So the sim's other changes moved nothing.
- Under r1's hand a do-nothing card costs the starter 11 acts of 20, two cost 19, four cost all.
- Late notes re-read: 26 rows, none new.
- Two more faults of the new hand, both mine, both caught on runs and mended in the rules:
  - After a card that draws emptied the pile in mid-turn, "what is left of the pile" was nearly the whole deck. Now the pile is marked fresh whenever it is shuffled, and a fresh pile gives half.
  - With every card free and a big hand, cards that draw shuffled themselves back and were played again in the same turn (a run hung on it). Rule: a card played stays out until the turn ends (promise 23). The chassis discards a card as it is played: ask T3-played-out.
- The full-house deck is 15 cards (one scaler, four partners), not 17.
- All runs started a third time at 14:51 on the rules as they now stand. Earlier sets are in scratch old-ceil/ and old-cycle1/.
- Do-nothing cards, 60 boss fights each, final hand: 0, 1, 2, 3, 4, 5, 7 cards all win 60 of 60; health lost 30.1 with none, 32.4 to 33.9 with any.
- Late notes re-read: 26 rows, none new.
- Final readings in (scratch final/): rest-dev, rest-confirm, grown-dev, grown-confirm. The starter's rows are r1's to the digit. Route decks at Act 2's size win 95 to 99% of fights and 25 to 36 bosses of 40; at Act 3's 79 to 86%. Queue of six at Act 2: pot 30, Hype 9, full house 2, days 1 of 40.
- r1's rules through the revised sim reproduce the referee's table (r1rules-grown-first.json, from the first set; the later rerun was stopped as redundant, so the log says FAILED for it).
- Comparisons in so far: days on any pen (lock in 208 of 320 at Act 2, plays-everything 97.5%); pot stays (long room 11.61, adders alone 2.67; bursts 97 against 16); Megaphone on any card (Act 2 74.7% and 1 boss against 95.9% and 27).
- Seven asks appended to run/asks.jsonl: T3-card-aim, T3-plan-about, T3-map-rules, T3-routes-size, T3-hand-fan, T3-pen-cage, T3-played-out.
- Document: sections 2.1, 2.2, 2.4, 2.8, 3, 4.1, 6, 7.1, 7.2, 7.3, 7.4, 9, 10.3, 10.5 (new), 10.6 (new), 11.1, 11.4, 12, 13, 14 (all, with 14.8 and 14.9 new), 15 (forks 3 and 8), 19, 20, 21, 22, 23, 24 (new). Report drafted at run/results/T3/r2/p0/revise.md.
- Late notes re-read before finishing: 26 rows, LN6 to LN31, none added.
- All comparisons in (scratch final/, printed beside the sim as cmp-*.txt; results-dev.json and results-confirm.json merged from the rest and grown runs). r1's six decisions stand on round 2's rules. Size axis: a quarter bigger, the starter clears no act and the route decks 18 to 20.
- Verified: `--only players` and `--only acts,dare` run alone reproduce the kept results-dev.json; the example prints the kept file; the sim stops without YARD_TARGETS; both names tools exit 0 on the document, sim.py and the report; no target's number written (one "ten times" taken out).
- The ask T3-routes-size was reworded once after the final readings (Hype among random cards reads 2.00, under the line).
- Report written: run/results/T3/r2/p0/revise.md. Nothing committed. Lane changes are under docs/yard/beast/mechanic/ only.
- Open, for whoever carries on: the pilot's pot on a boss; single finds that read worse than a do-nothing card (the pilot's draws and lone scalers); the harness's routes measure for strain routes and for a hand that grows; core asks (caged, zero-say, card-mech, card-aim, played-out, plan-about); the map's spine kinds.
