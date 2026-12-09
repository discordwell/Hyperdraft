# T3 r1 p0: judge-bold

Stage T3 (mechanic) of `delve`, round 1. The lens: is it bold, a big payoff with a steep cost of its own, nothing
averaged down (P1, L133, BRIEF 5.10). Line numbers are lines of `docs/yard/delve/mechanic/<draft>.md` in the gameplay
lane. Every number is a draft's own, from its simulation's output file. No simulation was run again; four output files
were opened to check the figures cited here.

## The ranking

| Rank | Draft | In a line |
|---|---|---|
| 1 | **draft-2, Dusk** | The fight is one compounding bet with its own bill, and the sim shows both the payoff and the bill. |
| 2 | **draft-codex, Held Stroke** | The boldest rules of the five: P1 written as a rule. Its sim is the thinnest. |
| 3 | **draft-1, the course** | A row that multiplies and built things that cost a card a turn. Its spikes are priced once and never measured. |
| 4 | **draft-3, the face** | Uncapped ramps, but its biggest payoff was flattened in the seat and no cost is steep. |
| 5 | **draft-4, Ground** | Careful and well ablated. Its spikes are free adders and its searching player pays nothing. |

No draft is another game's turn under new names, so none is ranked last on that ground. Draft-4 is the nearest in
shape to the reference turn (draw five, set two or three against a budget, end the turn, shown intents; draft-4:24-32),
but its own ablation shows the budget is the floor and both sides move it (draft-4:413, 426-427).

## First, by the simulations

| | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| Fights for the searching player | 4,000 | 1,760 | 400 dev, 400 confirm | 190 a deck, four decks | 160 |
| Won: random, greedy, search | 44.8, 68.8, 92.1% | 12, 43, 85% | 36, 78, 98% (one-ply 94%) | 1.6, 68.9, 93.7% (starter) | 1.3, 27.5, 69.4% |
| Search over greedy | +23 points; bosses 12.7 to 56.8% | +42 | +20; +4 over one-ply | +25 starter; +10 edges, +12 walls, +28 lights | +42; 68 pairs to 1 |
| A real choice in a turn | Order is worth 5 health or more in 54.8% of turns; a player who values cards alone lays a different set in 73.9% | No fight-deck pair does best at dusk hour 0 or 12; a median of 2 hours within 10% of the best | A median of 10 first cuts; greedy's cut is the search's in 22 to 28% | Ground binds 60 to 76% of turns; unbinding it cuts health lost from 10.8 to 4.0 | 73% of turns by its own test; the search differs from greedy in 47.7% |
| A spike goes off | Not measured: no arm with and without. Laid in 76% and 66% of the Salt's and the Hall's fights | 44 to 96%, 58 to 85%, 66 to 73% (120 a side) | Growth 2.46 to 3.68, 3.79, 2.98 (40 an arm); wins do not move | Starter 60 to 93, 83, 87% (30 an arm); growth 0.80 to 1.76, 1.70, 1.31 | The Tor: starter 4 of 8; Deep Edge 8, Archfall 7, Wide Lamp 7 but it fired in 0 of 8 |

**By the simulations: draft-2 first; draft-1 and draft-codex next; draft-3 and draft-4 last.**

- **draft-2** answers all three with a measure, and the spike arms are the only ones of the five that show a win
  rate move on a real population (draft-2:404-411). Its greedy player is a fixed script (draft-2:354-355), so part of
  the 42 points is a weak greedy.
- **draft-1** has the largest population and the best proof that a turn holds a choice (draft-1:491-496). It does not
  show a spike going off. `sim.json` has no arm with and without; its `spikeShare` is 0.465 for the searching player
  and 0.536 for the random one, and 0.26 for the Edge deck.
- **draft-codex** has the widest margin and the only growth figure that reads as a spike (2.98 times, last third over
  first, draft-codex:157). It stands on 160 games and a search that sees inside its samples (draft-codex:149). Wide
  Lamp is unproved (draft-codex:163), and the search lost all 8 of Maren's fights (draft-codex:159).
- **draft-3 and draft-4** sit at the ceiling. In draft-3 a one-step player wins 94 to 95% and the search 98 to 99%
  (draft-3:402), and the greedy player is forbidden by its own rule to build anything that pays later (draft-3:391).
  In draft-4 the searching player loses a median of 0 health in the fights it wins (draft-4:390-399). Both margins
  measure a weak greedy more than a deep turn.

## Then, through the lens

### 1. draft-2, Dusk

**Bold, and proved to cost.** Every day hour buys a built thing or a card and calls one more enemy, shown first
(draft-2:77-78). The night is fought from a hand that never refills (draft-2:79, 99). A longer day builds more and
buys a longer night for each built thing to act in, and its cost is its own: the crowd it calls (draft-2:269-271).
The cost is real in play: the greedy Stone player overstays to 10.2 hours and wins 31%, the search covers at 5.6 and
wins 90% (draft-2:415-417), and a call two hours off often loses the fight (draft-2:399-401). The three systems
multiply to 20.8 times, measured (draft-2:266-268). When long days proved safe, the draft made them cost more and
added no cap (draft-2:427-431, 334).

**Take**
- The dusk call as the main decision, with the price of each hour shown before it is paid (draft-2:98-99, 77-78).
- No draw by night and no reshuffle in a fight (draft-2:79, 99).
- The ladder's last step at 2.5 times the one before (draft-2:161-163, 280-281).
- The tail past the call list: what passes the works, stronger in every number (draft-2:75-77).
- The Fold Wall's shape: every wall grows each hour and strikes back for what it takes (draft-2:128).

**Drop or change**
- The wall that is never worn and never targeted (draft-2:123). A guard that refreshes for the whole night with no
  further price is the one free thing in the fight.
- Edge has no card spike. Its spike is the forge's tier (draft-2:292), which every deck can take and which costs
  nothing in the fight. Temper moved wins from 44 to 53% and reached play in 49 of 120 fights (draft-2:293-296): not
  a spike. Edge needs one a short day can reach.
- The Lampstone Cairn as written: 66 to 73%, in play in 57 of 120 fights (draft-2:288-290).
- The Fold Wall wins by making the night longer: 12.0 hours without it, 18.3 with it (`results.json`, `spikes`), and
  Stone's nights reach 28 hours (draft-2:423). A spike should end a fight sooner, not later.
- The first two calls of every fight fixed small (draft-2:75). It makes the first two hours nearly free in every act.
- The seam is close to dead: the searching player dug in 14% of fights (draft-2:372).

### 2. draft-codex, Held Stroke

**The boldest rules.** Ring doubles the stroke and signs a bill of `f × (f + 1)` health, due at the next turn's start
(draft-codex:22). Using any fresh card drops the whole stroke (draft-codex:18). Every installed power bills its own
rising health, 2 then 4 then 6, for each copy, with no cap on copies or on Lean (draft-codex:76-80). In the example
the Ring at force 8 would have killed Wren had the Tor lived (draft-codex:63-65). That is P1 as a rule: the payoff
and its cost are on the same card. Greedy paid 1,654 health in noise over 160 games (`output.txt:23`).

**Take**
- A standing power that carries its own rising bill (draft-codex:80). This is the piece the other four lack: their
  spikes cost a turn once, or nothing.
- Ring as a loan in Wren's own health, shown before it is signed (draft-codex:22, 37).
- Work that is lost when she takes the safe card (draft-codex:18, 196).

**Drop or change**
- A killing Ring pays nothing (draft-codex:26, 199), and 81 of the search's 171 Rings were killing ones
  (draft-codex:159). Half of all loans were free for a player that sees inside its samples. Fork K19
  (draft-codex:131) must count this before the bill is called steep.
- The seam: no player cut one in 480 games (draft-codex:159, 215). Its payoff is too small for a whole turn.
- The ladder's jump is a design value the sim does not play (draft-codex:70).
- Wide Lamp: fired in 0 of 8 alone (draft-codex:163).
- Force grows by a flat 2 a Lean while the bill grows as its square (draft-codex:22, 199). Past force 4 a Ring is
  only ever a killing blow. That is a choice, but it means the big number is seen only on the last turn.

### 3. draft-1, the course

**Bold in the row, soft at the spikes.** A built thing keeps its block for the fight, so each is a card fewer every
turn after (draft-1:15-16, 66-68): a cost of its own, by structure. Tiers have no top (draft-1:88-89). Swing Through
doubles whatever is next, a spike included (draft-1:287, 308), and the example ends on a hit of 54 against an opening
22 (draft-1:305, 310).

**Take**
- A built thing pays every turn and costs a block every turn (draft-1:66-68).
- Swing Through on a spike: two tiers on every edge for the fight (draft-1:287, 308).
- Struck Lode: the seam never runs dry and every dig hits the room; its cost is arrivals without end
  (draft-1:177, 290). The one spike here with a steep cost of its own.
- Tiers with no top (draft-1:88-89) and the last forged step as the largest (draft-1:85, 292-293).
- Read the Grain: a block that fires nothing itself (draft-1:164).

**Drop or change**
- Spikes made used-up cards so that they cost room once (draft-1:414). The draft's own cost column for three of the
  four is "two blocks on the turn it is laid" (draft-1:287-289). That is the cheaper cost, chosen. Let a spike stand
  and keep its block, or give it a bill.
- The dig costs too little. The random player digs in 85% of fights and the search in 88% (draft-1:481), arrivals
  run at 0.65 a fight (draft-1:482), and a won fight cancels what was told (draft-1:122); 21.4% of digging turns are
  the winning turn (draft-1:504-507). Draft-3 found that a seam every player completes is no choice (draft-3:465-466).
- No measure of a spike. The searching player lays its spike less often than the random one (`sim.json`,
  `spikeShare`), and Edge lays Temper least (draft-1:502-503).

### 4. draft-3, the face

**Large ramps, light costs, and one payoff averaged down in the seat.** The spikes have no condition and no cap
(draft-3:215): Deep Drift brings 1, then 2, then 3 blocks loose (draft-3:212), Rampart grows the wall by 2, 4, 6 and
strikes for half of it every turn (draft-3:213). A roots-metal tool brings everything loose twice over (draft-3:93).
But the edge that multiplied the heap was changed to an adder because it ended fights too fast (draft-3:461-462,
499), and the whetstone was delayed for the same reason (draft-3:463-464). P1 asks for a cost on the big payoff, not
a smaller payoff.

**Take**
- The seam that pays only when all of it goes home (draft-3:77-79, 465-466). All or nothing, with ore that is also
  the best blow: the boldest objective of the five.
- The ladder's last step as a doubling (draft-3:93).
- Deep Drift's ramp (draft-3:212).
- The heap that crumbles (draft-3:74-75) and a block's rival uses (draft-3:121-124).

**Drop or change**
- The edge as an adder (draft-3:461-462). Put the multiplier back and price it.
- A spike that cuts like a pick and then stays (draft-3:205-207). Its only cost is "a weaker cut" (draft-3:215-216).
- Riper columns for free (draft-3:68-72). Digging on gets richer and nothing but noise answers it; the search takes
  2.1 arrivals a fight and wins hallways in 3 turns (draft-3:404, 410).
- One line dominates: the search strikes on 99.7% of its turns and whets on 47%; it walls on 15%, packs on 14% and
  props on 7% (draft-3:423-424). With each act's own deck, Strop moves wins from 95.0% to 93.6% (`results-dev.json`).

### 5. draft-4, Ground

**The least bold.** Its one steep thing is a cost with no payoff tied to it: the cornered turn (draft-4:269,
452-454). The draft kept that rule when two cards at Wren's feet would have been kinder, and that was the bold call
(draft-4:414, 452-454). The spikes are the flattest of the five: +2 at each turn's start, with no cost at all
(draft-4:248-250). The cost table names no spike (draft-4:300-305). Growth with a spike is 1.3 to 1.8 times
(draft-4:284-287), and Temper does not move the edges deck's wins (draft-4:292-293).

**Take**
- Topple: a wall's whole health as one blow, and the wall and its line are gone (draft-4:87, 302).
- Chisel: stronger for every open pace it crosses, and open floor is floor the dark walks into (draft-4:71, 304).
- A kill or a shove opens ground inside the turn (draft-4:53-54, 268-269).
- The habit of ablating each rule (draft-4:408-422).

**Drop or change**
- Free +2 spikes (draft-4:248-250).
- The dig: forbidding it moves health lost by 0.3 (draft-4:419, 432-434). A payoff and a cost that cancel are both
  small.
- Rules that carry no weight by the draft's own ablations: walls stopping strikes, the press (draft-4:417-418).

## What the lens asks of the synthesis

- Whichever base is taken, give every spike a cost of its own that lasts. Only draft-codex (draft-codex:80) and
  draft-1's Struck Lode (draft-1:290) have one.
- Keep one multiplier that multiplies. Draft-2 measures a product (draft-2:266-268); draft-1 doubles a spike
  (draft-1:287); draft-3 took its own out (draft-3:461-462).
- Make the seam worth the risk. It is unused in draft-codex and draft-2, flat in draft-4, and nearly free in
  draft-1. Draft-3's all-or-nothing seam (draft-3:465-466) is the one bold form.

## The gate, part by part

No check is registered, so this is where each draft answers each part, and what this lens reads there. Whether the
contract fits and whether the risk module is separate are not this lens's to judge.

| Part of the gate | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits (6.1) | 365-401 | 434-462 | 218-257 | 195-212; one hook missing, named at 202 | 102-126 |
| Three or more growth systems (L9) | 260-278; multiplied in a worked case | 258-271; the product is measured | 190-216; the edge is an adder since the sim | 252-274; the spikes are adders | 67-80; the ladder is not in the sim |
| The risk module writes none of the defining module's state (L62) | 239-258, 382-383 | 135-147, 453-457 | 148-160, 248-251 | 134-147, 211-212 | 106-116 |

## The stage's rows and lines

| Row | How |
|---|---|
| `L13-story`, `L13-style` | Not judged here: every draft builds on both; the edges hold them. |
| `L17` | Each draft is one defining mechanic; ranked as such. |
| `L5`, `L80` | No draft is the reference turn renamed. This report cites the drafts' own numbers and no target's. |
| `L133`, `P1` | The lens itself. |
| `L139` | Not mine: the session's choice of models. |
| `P7` | No defect in code was found; this seat changes no code and names no test. |
| `P17` | This report ends with what was done and what is open. |
| `LN4` | Read through the lens for digging only: the seam's payoff and cost in each sim, above. |

## Done

- Read the five reports and the five drafts whole, and draft-codex's printed output.
- Checked the cited figures in `draft-1/sim.json`, `draft-2/results.json`, `draft-3/results-dev.json` and
  `draft-4/results.json`.
- Ranked the five by their simulations, then through the lens, with what to take and what to drop from each.

## Open, worst first

1. Draft-codex's place rests on 160 games and a search that sees inside its samples. A larger, blind sample could
   move it up or down.
2. Draft-1 has no arm with and without a spike, so whether its spikes go off is unmeasured.
3. No simulation carries health or noise from fight to fight. Every cost billed later (the act's noise, health into
   the next fight) is unmeasured in all five, and those are the costs this lens leans on.
4. The seam is unused or free in four of the five simulations.

## Not done

- No simulation was run again, and none was run across the five on one set of fights: each draft's twenty fights are
  its own.
- Nothing was judged for engine cost, the rows or the names: those are other lenses.
