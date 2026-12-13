# T3 r1 p0, judge-rows: the five mechanic drafts against the owner's rows and the stage's checks

Judged: `docs/yard/last-train/mechanic/draft-1.md`, `draft-2.md`, `draft-3.md`, `draft-4.md` and `draft-codex.md` in the
gameplay lane, each read whole, with its report in `run/results/T3/r1/p0/`. Line numbers below are lines of those
drafts. Every number is the draft's own, from its own simulation; I ran none. No code was changed.

## 1. The ranking

1. **draft-2** ("The train runs first")
2. **draft-1** ("The Consist")
3. **draft-4** ("The Consist", the fitted cars and the red line)
4. **draft-codex** (the hand seam)
5. **draft-3** ("The steam line")

No draft is another game's turn under new names: each runs a standing row of the player's own cards before or around
the hand, with foes acting on the row. None is ranked last for that.

Drafts 2 and 1 are close. Draft-2 leads on its simulation and on the owner's words kept as worded. Draft-1 leads on
three measures draft-2 only argues (L26, LN180, the herd's worth). A synthesis that takes draft-2's turn should take
draft-1's measures and foes with it (section 6).

## 2. The simulations, first

| Draft | Searching against greedy, same fights | A turn's choice, as measured | A spike | Population |
|---|---|---|---|---|
| draft-2 | Act 1 health lost 9.2 against 20.4; whole runs 23.3% against 0 (lines 672 to 684) | the greedy player never highballs, the random one does blindly, both do worse (689); each rule tried the other way (826 to 831) | The Works 91.5 a turn with partners against 38.0 among random cards; the Dining route 70.9 against 26.8; biggest turns 142 and 154 (746 to 753, 794) | 150, 120, 120 searching fights by act; 80 runs; dev and confirm |
| draft-1 | Act 1 plain 11.4 against 19.0; bosses won 96%, 73%, 69% against 81%, 50%, 52% (700 to 705, 832 to 836) | coupled or played, on every card; 99% of turns after the self-play state still differ from nothing (786) | Firebox 36.1 against 19.7, Shunting 39.4 against 18.9; about double, no very large turn reported (716 to 727) | 12,675 fights, three rounds, dev and confirm |
| draft-4 | runs won 108 against 68 of 200; health 4.3 against 7.0 in Act 1 (525 to 527) | hold or vent, decoy, couple or play; but after the self-play state only 16 of 37 turns differ (611 to 615) | Herd 5.42 times the starter's early turns at nine heads; a highball turn in the example (554, 388 to 394) | 200 runs a player, one chart |
| draft-codex | 78 against 64 of 84 fights; 42.1 against 50.9 health; the beam reads the sampled draw order, which the draft says overstates it (343, 349 to 353) | head or rear, Whistle mode, Heat for the rail or the hammer; 10 of 11 turns (382) | 224 and 90 with partners; and 960 by the random player and 918 by the waiter (349, 359 to 360, 387) | 84 games a player, 4 seeds |
| draft-3 | greedy wins as many fights as searching; the Devil 25 against 22 of 30 (651 to 661) | the mark, and a hand that lives on what the train leaves | the Boiler and the Long Train clear the growth line with partners; the Shift does not (678 to 684) | 30 fights a cell, 30 runs |

Draft-2 and draft-1 show a searching player clearly ahead, a choice, and a spike. Draft-4 shows the margin and a spike,
with the choice thinning once the train runs. Draft-codex's margin rests on a player that sees its draws, and its spike
also goes off for a random player. Draft-3's searching player does not beat its greedy one, and its cars deal 5% of the
damage in plain fights (line 653): the train is not felt in most fights.

## 3. Routes that ask nothing

| Draft | The card or rule | Why it asks nothing | The count the player should have to arrange instead |
|---|---|---|---|
| draft-codex | Boil Pasture on banked Heat (line 178); Heat has "no limit or automatic cooling" (111) | one Coal Shovel car grows the pile every turn by itself; the random player reached 960 and the waiter 918 (349, 387); seven of 24 filler hands hit 18 or more (363) | the Heat the head cars made this sweep and carried across the seam: makers arranged ahead of it this turn, not turns waited |
| draft-codex | Crosscut on Brand (179) | one installed Brand Iron adds a mark a sweep by itself; the payoff is squared | Brand put on this turn, by different cars |
| draft-4 | Steam, on the owner's Steam Hammer (551, 557 to 565) | reads pool-fed: 9 of 24 random hands clear, since Heat stays and three commons make it; self-reported | Heat made this run by cars ahead of the Hammer that read their own neighbour (the draft's Firebox, line 187), with plain makers rarer; the draft's own probe took it to 5 of 24 |
| draft-4 | the locomotive's +1 Heat a pass and the red line (25 to 26, 54, 657 to 659) | Heat climbs to a highball with no card; non-Heat decks highball in 6% to 22% of fights | the highball reads Heat the coupled cars made, not Heat the engine gives |
| draft-3 | Express: 2 for each car ahead (244) | laid last behind whatever is in hand; 17% and 21% of random hands clear; self-reported (689, 897) | cars ahead that acted again this run |
| draft-2 | Bellows coupled: 1 Heat for each car ahead (218); Armour Plate coupled: 2 Block for each car coupled (230); Flywheel played: 3 for each car coupled (224) | each pays for the train filling, which any cards do; not flagged, and Bellows is listed as a synergy to find (938) | Bellows: each car ahead that made Heat this run. Armour Plate: each guard car. Flywheel played: each repeat fire this turn, as its coupled face already reads |
| draft-1 | none left: Tally Car paid per fire and was moved to pay per again (344 to 346) | | watch Flag Stop coupled (252): it fills a free carriage each run at no price |

Draft-2's three are single sample cards outside its routes' scalers, and its own Flywheel and Whistle Stop were mended
the same way (lines 768 to 770). They cost it its lead over draft-1 on this test and not its place. Draft-codex's is
its main route. No cap is asked for in any row above.

Ways to break the game, as the simulations read them: draft-2 four routes, two with a large spike and two that read
little above plain decks on its stress fight (Firebox 30.4 against 26.1, Ash 31.1 against 25.1; lines 742 to 757);
draft-1 two, with Salvage at 1.3 times; draft-4 three arranged (long train, herd, overload), Steam pool-fed, Crew under;
draft-codex two, Freight unproved; draft-3 two, the Shift under.

## 4. Draft by draft

### draft-2, first

Take:
- **The player picks the flatcar, mid-turn, for the card's own cost** (lines 66 to 68). It is the owner's "an available
  train carriage" (LN214), and place is the firing order (LN215).
- **The owner's eight as he worded them**, with Dining Car's opening-draw reading kept and named a finding, not moved
  (lines 199 to 208, 725 to 727; LN216, LN217).
- **The highball** (lines 105 to 106, 115 to 121): an overload always on the screen for 2 energy, with its price in the
  next hand. It answers LN224's "opportunities to deliberately overload" without needing a card found, and it is the
  always-held answer to Drag (LN154, line 134).
- **Each rule tried the other way** (lines 826 to 841): the run at the whistle, free coupling, a highball with no
  Cinders. This is the fullest answer to LN212.
- **The strict reading of LN280's second number** (lines 776 to 779): the fight plays itself only with half the foes'
  health still standing. The literal reading counts the end of most fights.
- **Seven counts** (lines 158 to 166; LN172), and the highest core shares of any draft: Heat 11, the train 9, Cinders 6
  of 30 (181 to 183; LN177).
- **Long Siding and Swing Coupling** (lines 344 to 345): each lifts a real constraint of the mechanic (L21).
- **The Works' break**: Cut Loose ahead of Dead Man's Switch, re-laid each turn (lines 305 to 307). It is arranged,
  unstated (LN238), and leaves a decision every turn.

Drop or mend:
- The three laid-last cards of section 3.
- **LN223 is backwards**: the train plays Act 1's hard fights and boss in 48 of 160 and Act 3's in 0 of 73 (lines 791,
  796 to 801). The draft says so. "Getting there is the challenge" needs the share to rise by act.
- **The waiter still wins** 87.5% of Act 2's fights and 70.8% of Act 3's (lines 849 to 853). Lines 859 to 860 call it "a losing
  one from Act 2 on"; the table does not say that. It costs more health, as LN180 asks, but it is no losing line.
- **The herd pays little**: every flatcar against half is 1.6 to 4.3 health a fight (lines 811 to 814). A Pick-up costs a
  stop. L9's "multiply" is not shown for the train's length here.
- **L26 is argued, not measured** (lines 372 to 375).
- **The hook's loss for the run** takes a card in 77.5% of fights, mostly starters (lines 410 to 412): a free removal
  from the Act 1 boss. The draft's fork F6 names it.
- **The Company Town builds "every other turn"** (line 461). An intent cycle is no announced turn (L75), but a build on
  a state reads better and asks a decision; take draft-1's (below).

### draft-1, second

Take:
- **The foes' acts as states** (lines 160 to 168, 538 to 542): the Town builds whenever fewer than two models stand;
  trouble ahead holds one more carriage each time it acts and lets go when beaten. Cleanest of the five on L75 and LN277.
- **The Auditor and the Turntable** (lines 167 to 168): a charge per full carriage and a shuffle of the order.
- **The measures draft-2 lacks**: deck manipulation once and twice (lines 843 to 854; L26: twice beats once, by less
  than the first use); the turtle (812 to 821; LN180: at most 25% of Act 2 fights won); every carriage against half
  (795 to 805: the Act 2 and 3 bosses fall from 73% and 69% to 0%), which shows the herd multiplying (L9).
- **The soft lock the simulation found** and the rule that ends it: trouble lets go when beaten (lines 429 to 434; LN154).
- **Two small asks of core, both filed** (lines 600 to 605): the cheapest engine of the five.

Drop or mend:
- **Dining Car's third card is re-read** to count after the first five (lines 258 to 259), with no measure of the card
  as given. LN217 asks the example built as given first, and a move on evidence.
- **A Coal Shovel in the starter** (lines 223, 447). LN77 asks a starter of weak basics any deck could hold; draft-3
  measured a starter with it as growing by itself (draft-3 line 879), and draft-4 took it out (draft-4 line 652).
- **Ten counts in a fight** (lines 197 to 206). "Agains this run" and "Drawn by the train" each have one payer (Tally
  Car, Scrap Cannon), and drawn-by-the-train is short of the share floor by the draft's own count (274 to 277; LN172,
  LN177).
- **The coupled card takes the nearest free carriage** (lines 35 to 36): the order is the order cards were coupled in,
  and none is placed ahead of another. The owner's Coupling Rod and Double Shift ask for a placed order; draft-3 measured the rear-only rule as hiding a route (its line
  875).
- **No overload without a card**: Runaway Boiler, Brimstone and Full Steam must be found (LN224).
- **LN223 never reaches a boss** (lines 781 to 784), and 99% of turns after the state differ from nothing (786 to 789):
  the state it measures is a hallway fight nearly won, not the owner's train that plays itself.
- Watch the riders that move up a car a turn to the cab (line 160): it is the foe's own act, and it will read as a
  countdown if the screen numbers it.

### draft-4, third

Take:
- **A coupled card runs once at once**, with the measured cause (lines 39 to 45, 647 to 651): without it the train's
  filling was the scaler and filler cleared the growth line in 15 of 24 hands.
- **The rule of thumb for a Run** (line 182, 652 to 654): a card with no partner runs for a third of its Play; a big
  Run reads a partner.
- **Firebox** (line 187): a maker that reads the car ahead. It is the mend for draft-2's Bellows.
- **Ram spends the Block it converts** (line 202; LN141): defense into offense that does not pay twice.
- **The herd on the caboose** (lines 29 to 30): the damned picked up are seen and act every run (LN213).
- **The shape of LN223**: the fight that plays itself in 1, 5 and 15 of 200 runs by act (lines 603 to 604). It is rare
  and rises by act, which is the owner's shape.
- **Payback read inside real runs**, on up to 1,833 couplings a card (lines 576 to 588).

Drop or mend:
- **Fitted cars** (lines 46 to 48, 353 to 357): an upgraded card starts every fight coupled, free. It removes the
  decision the owner calls "the really interesting" one (LN218) for the run's best cards. With it, ending every turn
  with no card played wins 85% to 94% of fights (line 602), and after the train carries a fight only 43% of turns differ
  from nothing (611 to 615). That is the design risk the owner names in LN224, measured as present.
- The two rows of section 3.
- **Two bills for one Heat**: Runaway Boiler's own price and the scald both charge Heat held at the turn's end (lines
  68 to 70, 163; the example's turn 1, lines 384 to 386). LN174 asks one job a count.
- **No safest slow line and no soft-lock search** in the simulation; section 3 of the draft argues both (lines 141 to
  144). LN180 and LN154 ask them measured.
- **Block does not stop a hit on a car** (line 82): the always-held answers are a decoy or letting it go. It holds, but
  Chain Brace and Armor Car are cards, not always held.
- One M change in core for the `couple` action (line 444).

### draft-codex, fourth

Take:
- **The Whistle in the cab** (line 19): Ram, Clear or Call Up, once a turn for one energy, with no card needed. It is
  the best answer of the five to LN154's "an answer the player always holds".
- **The Town builds when its berth is empty** (lines 73, 124): "if I scrap this one the next is worse".
- **The owner's numbers unmoved, and the change list first** (line 43): the boiler's bill moved to the next turn's start
  with a matched measure (87 health and 73 wins both ways), and Dead Man's Switch's breakaway mount with its evidence.
- **Two installs earn an extra opening card** (line 13): L26 as a rule of the turn. Not measured.
- **All intent public** (line 188), and the stress fixtures for a soft lock (line 389).
- **Countersteer spends its Block** (line 182; LN141).

Drop or mend:
- The two rows of section 3: the main route grows by waiting.
- **Fifteen counts on the screen** (lines 110 to 124): Bearing Wear, the rack, banked energy, the install lamp, two
  draw tallies, Brand, Spooked, helpers. LN172 asks each explained after one run. Bearing Wear and the foes' own ramp do
  one job (LN174), and Wear taxes every ordinary Block, not only waiting.
- **Brand and Spooked** are statuses on a foe, and Brands is a route. Neither acts on the train; the draft's own core
  mechanics are order and Heat (line 106; LN177).
- **The risk module is live only with one card found**: Heat was doubled in 13 of 84 games (line 385).
- **The searching player never installed** Double Shift, Dead Man's Switch, Dining Car or Coupling Rod in ordinary play
  (line 367): four of the owner's eight.
- **The train's width does nothing in ordinary play**: 42.10 against 42.77 health, and three games filled the train
  (line 383).
- **The Hangman steals a place on every action** and nothing reclaims it (line 72): four places are gone in four turns.
- **Places come by act, not by choice** (line 11), and the herd is one extra draw a head (line 123): LN213's pick-ups
  are thin here.
- Two M surfaces in core and nine asks for T4 (lines 139 to 156): the dearest engine.

### draft-3, fifth

Take:
- **"Activate" makes the car pay again** (lines 114 to 116): one boiler throttles every multiplier. The idea carries to
  a design with energy as the cost of a repeat's Heat.
- **A car goes into any place**, with the measure (lines 92 to 93, 875).
- **The mark** (lines 122 to 126): the player sets what the cars shoot at, one decision a turn with the engine running
  (LN224).
- **Steam Line and Long Haul** (lines 378 to 379; L21).
- **The no-upkeep reading** (lines 693 to 695): a train whose cars cost nothing to run is self-starting. It is the
  measured reason every other draft needs its own price on a car.

Drop:
- **The owner's examples are moved without being built as given**: there is no energy, so Dining Car gains Heat (line
  262); Runaway Boiler's sentence is every turn's law (263); a car that cannot pay stays cold (110 to 111), so an
  installed card does not activate every turn (LN215).
- **The owner's own engine does not pay**: a coupled Steam Hammer and Coupling Rod never pay back in nine turns, Double
  Shift in nine or never (lines 712 to 715). LN216's three-card engine is the example to build first.
- **The risk module does nothing measured**: Scald off changes no reading (line 804, 807 to 808).
- **Waiting is free at the Devil** (lines 790 to 792), and a full train costs as much as a half one (756 to 760).
- The row of section 3, the Shift under the line, and LN280's third number read on 23 and 16 turns (line 740).

## 5. The gate's three parts, as each draft meets them

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The contract fits | section 14.1; two S asks, filed | section 11; four S asks, all filed (two by draft-1, one here, one the story's) | section 11; three S asks, unfiled | section 10; four S and one M, unfiled | section 16; two M and S hooks, nine asks unfiled |
| Three or more growth systems | four (section 6); the herd's part measured | three (section 6); the train's length measured small | four (section 6); full against half is a wash | five (section 5); half the carriages 39 runs against 112 | four (section 11); width unmeasured in ordinary play |
| The risk module writes none of the train's state | `soot`: discard pile and Block (13) | `ash`: its own list, junk, health (5, 11.3), with T4's test named | `scald`: its due and health (5) | `scald`: its due and health (10) | `boilerBill`: its debt and health (16) |

All five meet the three parts on paper. Draft-1's engine is the smallest and its asks are filed. Draft-2 names the test
T4 would run for the third part (line 548 to 549).

## 6. What the rows ask of a synthesis

- **Build on draft-2's turn**: draw, the run, then the hand; lay a card on a chosen flatcar for its cost; the highball.
- **Keep the owner's eight as worded**, Dining Car included, and put its reading to the owner as draft-2's fork F5 does.
- **Take draft-1's foes as states** (the Town, trouble ahead), its Auditor and Turntable, and its three measures (L26,
  the turtle, every carriage against half) run on the joined design.
- **Take draft-4's run-at-once only on evidence**: draft-2 measured the other lever, the run at the whistle, as tripling
  wins and halving the hand. Both drafts found that a train that only fills reads as a scaler; they mended it two ways.
- **Take draft-4's Firebox, Ram and third-of-a-Play rule, draft-codex's Whistle, and draft-3's any-place coupling and
  mark.** Leave fitted cars, Bearing Wear, upkeep in Heat and the seam.
- **A starter of plain attacks and blocks**, with no Coal Shovel (LN77).
- **LN223's share should rise by act and reach a boss now and then**: draft-2 falls by act, draft-1 never reaches a
  boss, draft-4 rises but empties the hand. T5 owes a fork on it.
- **No scaler reads the train's fullness or cars ahead.** Section 3 names the count for each.

## 7. Late notes

`run/late-notes.md` held 23 rows at each read (start, each append to the notes, before finishing): LN209 to LN225 and
LN275 to LN280. None was added while this seat worked. Each is in the result.

## 8. Done, and open

Done: the five drafts read whole; ranked by their simulations and then by the rows; each route read for one that asks
nothing, with the count to arrange instead; take and drop for each draft, by line; the gate's three parts for each.

Open, worst first:

1. LN280's four numbers are not on one footing. Each draft used its own foes, seeds and reading of "the fight plays
   itself" (literal in draft-1 and draft-3, strict in draft-2 and draft-4, late-turn in draft-codex). The ranking
   above compares them only in direction. The joined design needs the four read once, strictly.
2. I ran no draft's simulation again. Draft-codex's was re-run by its seat with the same output; the other four stand on
   their reports.
3. Draft-2's three laid-last cards are read from their text. No simulation reads Bellows or Armour Plate alone, with
   partners and among random cards.
4. Whether Dining Car's third card counts the opening draw is the owner's word. Drafts 2, 4 and codex keep it as worded
   (one energy every turn); draft-1 re-reads it; draft-3 makes it Heat.
