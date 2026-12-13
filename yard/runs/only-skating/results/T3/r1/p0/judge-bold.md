# T3 r1 p0 judge-bold: the mechanic, judged for boldness

Lens: a big payoff with a steep cost of its own, nothing averaged down. Five drafts were read whole, with their
reports: `docs/yard/only-skating/mechanic/draft-1.md`, `draft-2.md`, `draft-3.md`, `draft-4.md` and `draft-codex.md`
in the gameplay lane. Line numbers below are lines of those pages. Every number is the named draft's own simulation.

**The ranking: draft-1, draft-3, draft-4, draft-2, draft-codex.**

No draft is another game's turn under new names. Drafts 1, 2 and 3 reached one turn separately (tricks into an open
line, land it or carry it through the foes' turn, a hit that gets through loses it). Draft-4 lands the line after the
foes swing. Draft-codex banks work at three places and lands at one.

## 1. By the simulations

| Draft | Searching against greedy | Does the turn hold a choice | Does a spike go off | Population |
|---|---|---|---|---|
| draft-1 | whole runs 27.0% against 2.7% refusing the gods, 50.3% against 11.3% taking what fits | rolls 27.7% of turns (greedy 7.1%); with no roll 4.5% against 24.0% | a 720 triples a line, 93 in the example; 13.3 a run in a spin deck | 300 confirm runs a cell, forks on 200 dev |
| draft-4 | whole runs 27.5% against 0 of 100; 2.9 against 5.7 health a fight | one landing in four is cut short by choice | no damage spike: spin adds a flat amount; the spike is every gift kept | 200 dev runs a policy, no confirm seeds |
| draft-2 | whole runs 22.5% / 20.0% against 0; 13.1 against 18.0 health a fight | rides one turn in five; with no roll 0% | a ridden line reaches 73 to 84 damage a turn late | 40 runs a cell; win rates move 10 to 30 points between seed sets |
| draft-3 | equal in plain fights; hard 25 against 18, bosses 23/13, 18/10, 9/8 of 30 | rides 3% to 12% of plain turn ends; with no riding the first two bosses barely move (line 685) | a 720 lands at four times, 84 in the example; 29 in 1,975 turns | 30 fights a cell, 60 runs an arm, confirm 20 and 40 |
| draft-codex | 276 against 272 fights of 276; 7.29 against 9.69 Skin | a close second choice on 76.8% of turns, by its own test | 14 fights of 276 hold a hit of 30 | 12 runs an arm; both arms won all 12 |

Order by the simulations alone: draft-1, draft-4, draft-2, draft-3, draft-codex. Two outputs were opened and match
their reports (draft-1's `out-confirm/players.json`, draft-4's `analysis.txt`).

## 2. LN315's five readings, side by side

Every draft first shows its searching player spending its energy and playing its plain plays (0.2%, 0.1% to 5.6%,
3.6%, none and at most 1.1% of turns end with a plain play left, in the order of the table).

| Reading | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| 1. Runs where a 720 lets a debt go | 77.3%, first mostly in Act 2 | spin decks 30% to 45% an act, others under 8% | 19 of 60, first in Act 1 or 2 | 89% to 93% with spin, 41% without | 1 of 12, Act 3 |
| 2. Power taken, against never | 50.3% against 27.0%; taking all 53.3% | wins more with judgement; taking all ruins every route but spin | 13 against 3 of 60; taking all 15 | 42.5% once spin is up, 2.5% without spin, never 27.5% | 12 of 12 both ways |
| 3. What a debt costs | the gift back, and 4.7 to 12.6 health | 13 to 21 health, once | 14.8 to 16.5 health, once; debts cost the take-all arm 34 runs of 60 | 18 to 45 max health a gift, again after every Rest | 338 Skin over 43 bills |
| 4. Cruise, and the starter | no cruise; the starter's 180 gives 15% to 21% of spin | no cruise; starter feeds nothing | no cruise; starter feeds nothing | a cruise: 77% to 87% of plain fights in two turns | cannot say: every fight won |
| 5. Parties that ask a different play | 8 of 15 | 11 or 12 of 15 | 5 or 6 of 15 | 10 of 15 | 4 of 15 change a third of turns |

The drafts were blind, so each ran its own fights and seeds: these are compared for shape, not size.

## 3. Through the lens, draft by draft

### 1st: draft-1

- **Payoff.** A 720 lands the whole carried line at three times (lines 27, 55). A long line of grinds grows with the
  square of its length (lines 177, 219 to 222). Four routes win runs with the gods: 64.0%, 46.7%, 42.0%, 27.7%.
- **Cost.** A fall loses the line and costs health by its size, and brings a Bailiff (lines 59 to 62). He takes the
  gift back for good and cannot be outrun (lines 122 to 125). Its fork shows why: a debt paid once made taking
  everything plainly best (lines 139 to 143).
- **Take.** The take-back debt (lines 113 to 128). Spin that counts one turn's tricks, with carrying sold as the
  gods' Air (lines 25 to 26, 108, 671 to 673): carried spin for everyone read 60.5% against 24.0%. The parts that
  lift a limit: no first fall, a fall that costs no health, a 540 that counts (lines 264, 265, 269).
- **Take its fork, not its choice: the offer at every Rest.** One offer an act was chosen (lines 113, 676 to 677).
  At every Rest the smart player wins 60.0% and the take-all player 56.0%, and take-all loses 83 runs of 200 in Act 1
  (lines 604 to 605). That is more power and more fear, and the only arm where judgement beats taking everything. The
  story also says the stash and every Rest.
- **Drop.** The starter's 180 (lines 206 to 207): it feeds the spin route from the first hand (lines 623 to 625), and
  the greedy player lands 6.6 720s a run (its `out-confirm/players.json`). With a 720 this common, taking every gift is the best policy (53.3% against
  50.3%, line 592) and the debt is not feared. Drop "Nerve at 3" (line 696): that averages a gift down. Drop the free
  hold on a line that ends in a grind (lines 60 to 61): the route's own cards protect it for nothing.

### 2nd: draft-3

- **Payoff.** The boldest spike of the five. A landing gains a quarter for each half turn and then steps to four
  times at the 720 (lines 96 to 97), with nothing capped above it. Its reason is right: on a smooth curve the 720
  was one more step, and now it is the step that pays (line 838).
- **Cost.** A bail loses everything, kept on purpose, with the softer bail sold as a part (line 843). Every hit grows
  for each turn the line has ridden (line 89). A Bailiff is half again bigger for every other debt and takes a card
  from her hand (lines 128 to 129): one debt is cheap and the fifth is not.
- **Take.** The step at the 720. Closing in. The growing Bailiff. The starter with no spin (line 839). The part that
  stops spin unwinding (line 257). The card that pays more after a bail (line 332).
- **Drop.** The gifts are timid: a heal, a card, and an energy part cut to one act because for the run it was strong
  (lines 118 to 122, 846). That is a gift shrunk where a cost should have grown. Drop the bosses' health cut to give
  an even fight (line 848).
- **Why it is not first.** Its player rides on 3% to 12% of plain turn ends and lands "nearly every turn whoever the
  foe is" (lines 600, 857). The steep cost is there and the bold play is mostly declined.

### 3rd: draft-4

- **Payoff.** Spin adds a flat amount to each foe for each half turn (lines 62 to 64, 83 to 84). A 720 is no bigger
  a hit than a 540 plus a little. Its whole payoff is the debt let go.
- **Cost.** The boldest debt of the five. Each crack takes max health after every Rest until a 720 (lines 173 to
  177), because a price paid once made the power free (lines 195 to 199). It measures the owner's sentence exactly:
  power with no 720 wins 2.5%, with one 42.5%, never 27.5% (lines 713 to 719).
- **Take.** The price that comes again (lines 173 to 177, 874 to 875). The tension it names: a 720 removes the dark
  route's own scaler (lines 384 to 386).
- **Drop.** The limit of three cracks (line 154) and of six Rails (line 99): both are caps. The flat spin. Nerve
  and Trench Trucks, which lift every landing and keep no place (lines 166, 309).
- **Why it is third.** One route breaks the game in runs, spin with the gods, and that one becomes a cruise (lines
  733 to 737). The dark route alone loses.

### 4th: draft-2

- **Payoff.** The roll is bold: a line ridden three turns lands for 150 and more (lines 322 to 323).
- **Averaged down.** A landing gained half for each half turn; it was cut to a third because spin was the only route
  winning (lines 71 to 73, 810 to 812), and spin past a 720 pays nothing. A brute's grab lands half the line for her
  at no cost (lines 102 to 104). The gods' Luck cancels a bail (line 260).
- **Take.** One rule, and it is the best single rule in the five for this lens: a 720 lets a debt go only while its
  Bailiff stands in the fight, and gives back what he took (lines 85 to 89, 271 to 272). The trick is done with the
  collector watching.
- **Drop.** The cut multiplier and its ceiling. The Flow route (lines 328 to 334). The half line from a grab.
- **Why it is fourth.** In runs only spin with the gods' Air wins much, and without that one gift it wins 2.5% (lines
  754 to 757). Roll wins 10% to 20% and dark 0% to 5%.

### 5th: draft-codex

- **Payoff.** Small. Its three scalers have bold shapes (a square, a square, a doubling; lines 194 to 196) and small
  sizes: 24, 27 to 48, and 21. Spin adds two a half turn (line 23).
- **Cost.** Small. A bail costs 3 Skin and the turn goes on (line 21). A gift is one turn's boost for one fixed bill
  (lines 42 to 50). A fifth half turn bails (line 121).
- **Take.** A scaler that spends what it counts (lines 194, 196). A card that spends the Block it turns into damage,
  so defense does not pay twice (line 202). Work left behind at one place to land at another (line 118).
- **Drop.** One-turn gifts. The fixed bill. The bail past 720.
- **Why it is last.** Nothing in its simulation is at risk: both run arms won every run, so the power and the debt
  are unmeasured (line 589).

## 4. Routes that ask nothing, and the count to arrange instead

| Draft, route | What it asks | The count the player should arrange instead |
|---|---|---|
| draft-1, Big Spin | fed by the starter's 180 and common to every player | half turns only from tricks the deck took, all in one hand |
| draft-1, the Long Line | the reverse fault: its count is arranged (9.7 against 2.5 a play) and is not paid, with damage a turn the same as among random cards (13.7 against 13.3, lines 657, 661 to 663) | the same count paid more: grinds in a line that has come through a foes' turn |
| draft-2, Flow | kinds read 77% to 80% as high among random cards (lines 791 to 793) | kinds in a line that has ridden, or kinds other than the spot's |
| draft-2, Speed | grows by itself each turn the line rides (lines 100 to 101); draft-3 found a turns-ridden reader made a waiting engine (its line 840) | grinds in the line when it rides |
| draft-3, the Held Line | Hold is kept until used, so a deck that never rides piles it up and its payer grows each turn (lines 110, 219, 324); the defense still protects while it pays | Hold spent this fight: hits the line rode through |
| draft-3, the Dark Line | its height is read only where its cost cannot land (lines 238 to 240) | read it in runs before it is called a route |
| draft-4, Grind | the spot hands over the Rails, and random cards clear the growth line there (lines 698, 702 to 704) | Rails she made or ground this fight |
| draft-codex, Rail | random cards reach the partners' peak (lines 464, 468) | Wax from a line that left the rail and came back |

Caps found, none of which is an answer: draft-2's spin ceiling at 720 (line 73); draft-4's three cracks and six Rails
(lines 154, 99); draft-codex's bail past 720 (line 121). Draft-1 and draft-3 cap no payoff.

Ways to break the game: draft-1 several, measured in runs; draft-3 five routes over the growth line with partners,
measured in stress fights only; draft-2 one in runs and two more in stress fights; draft-4 one; draft-codex one,
and small.

## 5. What a synthesis should hold, through this lens

1. Draft-1's turn and its take-back debt, with the gods' offer at the stash and every Rest.
2. Draft-3's step at the 720, and no spin in the starter, so the 720 is rare and large.
3. Draft-2's rule that the 720 is landed with the Bailiff standing.
4. If taking every gift still wins as much as choosing, make the debt steeper with draft-3's growing Bailiff or
   draft-4's price that comes again. Never limit the cracks.
5. Draft-3's closing in as the roll's own cost, and its bail that loses all.
6. Every scaler reads a count from section 4's last column.

None of these was simulated together.

## 6. The gate, part by part

This seat judges boldness, not the gate. Where each draft answers it:

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The contract fits | section 16; needs a member that adds energy | section 11; asks `T3-hub-at-stop`, `T3-line-goal` filed | section 12; four small core needs, unfiled | section 15; needs a verb to lower max health | section "The contract"; three asks named, unfiled |
| Three or more growth systems | section 7, four | section 6, four | section 6, four | section 9, four | section "Growth", three and the gifts |
| The risk module writes none of the defining state | sections 5, 16 | sections 5.4, 11.3 | sections 5, 12.3, with a guard run | sections 15.2, 15.4 | section "The contract" |

Every graft in section 5 keeps the third part: the take-back, the growing Bailiff and the repeated price are the
risk module's own state and chassis paths, and the 720 is heard as the line's public event.

## 7. Late notes (23 rows, as the file stood at the last read)

- Taken: LN258 (each turn read as skating; none is another game's turn), LN262 (each debt's steepness judged), LN263
  (each 720's payoff judged), LN264 (each draft builds four half turns and the owner's line first, dated: draft-1
  lines 147 to 149, draft-2 83 to 88, draft-3 100 to 104, draft-4 87 to 88, draft-codex 29 to 31), LN273 (compared on
  the fifth reading), LN315 (section 2).
- Not mine: LN257 (T0's). LN259, LN260, LN261, LN269, LN274 (the parties' wants and names: another judge's lens).
  LN265 (a verdict, no rule of the mechanic). LN266, LN268, LN270 (names and notices). LN267, LN271, LN272, LN281,
  LN314 (the style and its pictures). LN282 (T7's). LN283 (A4's).

## 8. Decided in this seat

| Choice | Alternative | Evidence | To overrule |
|---|---|---|---|
| draft-3 ranked over draft-4, against the simulations' order | keep the simulations' order | draft-4 has one break and a cap on its risk; draft-3 has the largest spike and five routes | swap second and third |
| draft-1's every-Rest fork recommended over its chosen one offer an act | keep one an act | its own lines 604 to 605; the story names every Rest | keep line 113 |
| the 720 only with the Bailiff standing | a 720 clears a debt before it lands, as drafts 1, 3 and 4 have it | bolder, and it makes fewer let-offs; unmeasured on draft-1's base | keep draft-1's line 126 |

## 9. Done and open

Done: five drafts and their reports read whole; ranked by their simulations and then by the lens; each draft's take
and drop given by line; every route read for one that asks nothing.

Open:

1. The grafts of section 5 were never simulated together. A step to four times on draft-1's carried line may be
   too much, and the 720 with the Bailiff standing may make let-offs too rare.
2. The five readings are on each draft's own fights and seeds, and draft-4 ran no confirm seeds.
3. Draft-3's routes and draft-4's Grind were never read in whole runs.

Left: no simulation was run by this seat. No ask was filed.
