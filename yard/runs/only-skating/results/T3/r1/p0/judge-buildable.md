# T3 r1 p0 judge-buildable: the mechanic, judged

Lens: whether a draft can be built in this engine and proved by its checks. I read the five reports, the five drafts
in the gameplay lane (`docs/yard/only-skating/mechanic/`), the contract (`docs/yard/harness/X4-contract.md`) and the
engine code the contract describes (`yard/packages/core/src/mechanic.ts`, `engine/turn.ts`, `engine/damage.ts`,
`run/days.ts`, `run/rewards.ts`, `statuses.ts`, `yard/packages/sim/src/turn-search.ts`, `wait.ts`). I changed no code
and ran no simulation. Line numbers below are lines of the draft documents.

## The ranking

| Rank | Draft | By its simulation | Through the lens |
|---|---|---|---|
| 1 | draft-3 | second | Fits the engine's order of play as written. The only draft measured in the checks' own shapes. |
| 2 | draft-1 | first | Fits, with four small misreadings. The best simulation. No reading of the waiter the check will play. |
| 3 | draft-2 | third | Fits, but two gifts need core changes it does not list, and its strongest route counts turns. |
| 4 | draft-4 | fourth | Its main landing sits where the engine's search and the risk module cannot see it. |
| 5 | draft-codex | fifth | The most careful contract text on the costliest design, with a simulation that decides nothing about the gods. |

No draft is another game's turn under new names. Four share one turn (a line held through the foes' turn and lost to
a hit); draft-codex's is a different one (banks at three places, one touchdown).

**By simulation alone** (a searching player clear of a greedy one, a real choice in a turn, a spike that goes off):

1. **draft-1.** 300 confirm runs a cell. Searching wins 27.0% [22.3, 32.3] against greedy 2.7% and random 0. It rolls
   on 27.7% of turns. Without the roll it wins 4.5%, without spin 5.0%. Four debt shapes were measured. Four routes
   each read 2.6 to 7.5 times as high with partners as among random cards.
2. **draft-3.** Small cells (30 and 20 fights, 60 and 40 runs). The margin over greedy shows at bosses (23 against 13,
   18 against 10) and not in plain fights, where it rides on only 3% to 12% of turn ends. Five routes clear the
   harness's growth line with partners; none clears alone at up to three copies; random hands clear 2 of 48 at most.
   Its player sees no hidden card and no hidden intent.
3. **draft-2.** Searching wins 22.5% of runs against greedy 0, but on 40 runs an arm, and its own report says such
   arms move 10 to 30 points between seed sets. In fights it loses 13.1 health against 18.0. Only the air route wins
   runs, and only with one gift. Its leaf reads hidden intents (line 870).
4. **draft-4.** 200 runs a policy. In fights greedy and searching both win 100%; the margin is health (2.9 against
   5.7). It found a cruise in its own strongest line (77% and 87% of plain fights over in two turns). Its search sees
   the next card of a draw (line 664).
5. **draft-codex.** 12 seeds. Searching 276 wins against greedy 272. Both arms of the gods' offer win 12 of 12, so
   the power and the debt are unread. One waiver landed.

Through the lens, draft-3 goes above draft-1: its measures are the ones the gate will take, and draft-1's best number
is a win rate the checks do not read. The order of 3 to 5 is the same either way.

## What the engine holds

These are the facts the drafts are judged against. Each is in the lane's code.

1. **A turn's start** (`engine/turn.ts`, `startPlayerTurn`): Block is set to 0, then the risk module's `turnStart`,
   then the defining module's, then energy is **set** to the economy's number plus `energyPerTurn` statics, then the
   draw. A module cannot add energy in `turnStart` (it is overwritten), and cannot keep Block (it is already gone).
2. **`heard`** (`mechanic.ts`, `runTurnEnd`) holds only what the defining module emits inside its own `turnEnd`. An
   event emitted at a turn's start or by a card mid-turn is logged and not heard.
3. **The search's leaf** (`endTurnThroughEnemyTurn`) is the end of the foes' turn. It stops before the next turn's
   start. Whatever happens at a turn's start is past every leaf, and only `value` can price it.
4. **`beforeBlock`** (`runBeforeBlock`) clamps what passes to the hit or less. It can lose the line. It cannot make a
   hit bigger.
5. **Between fights:** `boardActions` (`run/days.ts`) lists the modules' hub offers on every board day of a map run,
   and the one-stop auto-travel waits while an offer is listed. `hub.apply` is handed the sim, so it can call
   `giveRelic`, `healRun` and `gainGold`. A relic's `energyPerTurn` and `drawPerTurn` statics are read at every turn's
   start.
6. **The turn search** (`turn-search.ts`) plays cards in every order under a beam of 10 and 120 nodes, scoring each
   node by its best end of the turn. `endTurn.search.grow` grows a payload that holds cards; a payload of
   `land:<foe>` or `roll` holds none.
7. **`fights.safe-wait`** (`sim/wait.ts`): the waiter takes no step that ends anything for `wait.turns` turns, then
   plays as the plain player. Where a module states `progress`, the waiter may do anything that does not raise it. In
   a game with a carried line that waiter builds a line for those turns and then lands it all.
8. **Counts:** `content.counts-explained` and `content.count-twice` read `Mechanic.counts`, where each count on the
   screen has a `read`, a `set`, a sentence and its claims. Statuses have three chassis behaviours: `hitBonus`,
   `takesMore`, `dealsLess`.
9. **A fight won outside the player's turn** is handled: `runEnemyTurn` and `drawCards` stop on an outcome.

## The gate's three parts, draft by draft

| Draft | The contract fits | Three growth systems | The risk module writes none of the line |
|---|---|---|---|
| draft-1 | Yes, section 16. Misreads `grow` (line 431). One landing is not heard (line 217). One need named (Speed's energy, line 419). | Four, section 7 | Yes, sections 5 and 16: `debt` writes `["debt"]` |
| draft-2 | Yes, section 11. Two needs not listed (Speed line 256, Grip line 258). Two asks filed. | Four, section 6 | Yes, 5.4 and 11.3 |
| draft-3 | Yes, section 12. Four needs listed (line 528). One rule cannot go where it is put (closing in, line 89). | Four, section 6 | Yes, section 5; its simulation ran the guard over 7,108 risk steps |
| draft-4 | In part, section 15. The full landing and its 720 are outside `heard` and past the leaf (lines 541, 542, 558). One need named (max health). | Four, section 9 | Yes, 15.2 |
| draft-codex | Yes on paper, section "The contract" (line 324). Every foe attack is moved into a module operation (line 337). Speed's energy not listed. | Three and the gifts, line 188 | Yes, line 354 |

## Each draft

### 1. draft-3

**What fits.**
- The line lands in `turnEnd`, so the landing is inside the leaf and its event is heard (line 497).
- `search.seeds` is the menu with no `grow`, "the payload has no order" (line 498). That is the engine's reading.
- `beforeBlock` loses the line and returns the hit unchanged (line 499).
- `value` was sized by what the player does: priced at its count the player never rode, priced at its next landing it
  rides 3% to 22% (lines 606 to 609). That is the contract's own method.
- The gifts are a card, a heal or a cracked board part (line 118). All three are things `hub.apply` can give today.
  The energy gift is a part, so it is an `energyPerTurn` static and needs no core change.
- Routes were read on the harness's stress shape against `routes.line`, alone at one, two and three copies (lines 613
  to 625). Waiters were read on `wait.turns` and `wait.cost`, and one of them is the waiter the check plays: it builds
  and rides, then lands (lines 694 to 713).

**What does not fit.**
- **Closing in** (lines 29, 89): "every hit on you is 2 more for each turn it has ridden". `beforeBlock` cannot raise
  a hit. Build it as a `hitBonus` status the line puts on each foe when it rides and takes off when it lands or is
  lost. Then the intent shows the bigger number by itself. It also has to reach a foe that arrives mid-ride.
- **Long Rail stays in the hand** (lines 74, 529) needs a core change for one card. Draft-4's rule removes the need
  (below).
- Six module counts and five statuses (lines 142 to 150). Each count is a `CountDef` the checks play with. Stoked and
  Ridden are the two to fold.

**Routes that ask nothing.**
- **The Dark Line** (line 218). Its count is debts, raised by saying yes at a Rest. It read 7.06 in stress fights
  where a debt cannot land (lines 238 to 240). The count to arrange instead: debts let go by a 720, or cracks of
  different gifts.
- **Hold** "lasts until used" (line 110), so Method Air's count piles up over turns of grabs. Have it read the grabs
  in the line.

**Take.** Lines 497 to 499 (the members as mapped). Lines 606 to 609 (`value` by behaviour). Lines 613 to 625 (the
route reading, as T5's probe). Lines 694 to 713 (both waiters). Lines 534 to 539 (the L62 guard as T4's test). Lines
118 to 120 (gifts as things the run already holds). Lines 84 to 99 with the three rules its simulation found (no spin
in the starter, a riding line's spin unwinds, a scaler reads grinds and not turns ridden; lines 633 to 635).

**Drop.** Line 74 (the kept card). Line 89 as worded. Stoked (line 147).

### 2. draft-1

**What fits.** The landing is in `turnEnd` and `debt` hears `seven20` (lines 433, 459). It is the only draft that saw
that no module can add energy (lines 419 to 421). Spin is reset at the turn's start (line 46), which is one line of
code and also keeps the waiter from banking a multiplier.

**What does not fit.**
- **`grow`** (lines 431 to 432): "`grow` lays each card in every place, so a set-up (Wind Up) and a pay-off (Lien Air,
  Crooked Grind) are both reached". The payload holds no card. The order of plays is the chassis's own tree, under a
  beam of 10. Nothing in the draft shows the engine's search lays Wind Up, a 360, then Lien Air. This draft has the
  most cards that read what was played before them (lines 216 to 228), so it leans hardest on that.
- **Revert** (lines 217, 437) lands the line from a card. A 720 landed that way is not in `heard`, so no debt is let
  go. The risk module must read the line's count of 720s instead, or Revert goes.
- **A fall's skin** (lines 61, 436): "costs skin through `loseHp`" inside `beforeBlock`, which is inside `dealHit`,
  before that hit's own Block and health. It is a second loss and a second settle in the middle of one hit. Drafts 2
  and 3 charge nothing beyond the hit, and lose nothing by it.
- **The Bailiff takes the gift back** (lines 122 to 124). As module state this is free, and then Speed needs the
  energy change. As a relic Speed is free, and then taking a relic away mid-fight has no verb. One of the two is a
  small core change.
- **The spot's three features** (lines 275 to 291, 414) are module M and client M: the dearest ground of the four
  line drafts, for a rule that adds 1 to 3.
- **No waiter was simulated.** Section 11 (lines 335 to 339) argues it. The check's waiter will carry a line for
  `wait.turns` turns behind Lead and land it; what that costs here is not known.

**Routes that ask nothing.**
- **The grinds count themselves** (lines 219 to 222): each is a grind and pays for grinds before it, so two copies of
  the payoff are their own partners. The draft's own table shows it: Crooked Grind alone reads 4.9 a play, among
  random cards 2.5 (lines 657 to 658). Varial is the same (alone 3.2, random 3.2). The count to arrange instead:
  grinds of other names in the line, or a reader that is not of the kind it counts, read at three copies as draft-3
  did.
- **The starter's 180** gives 15% to 21% of a deck's spin (lines 623 to 625). Drafts 2 and 3 start with no spin.

**Take.** Lines 601 to 605 (the four debt shapes, measured: a debt paid once to a Bailiff she can outskate made
taking everything best). Lines 549 to 553 (the four one-turn probes, as T4's examples). Lines 25 to 26 and 671 to 673
(spin counts one turn's tricks). Lines 419 to 421 (the energy finding). The size of its populations, as the bar for
T5.

**Drop.** Lines 431 to 432 (`grow`). Line 217 (Revert) unless the risk module reads the count. Line 436 (the fall's
extra skin). Lines 275 to 291 as three features; one switch a spot is enough.

### 3. draft-2

**What fits.** Landing in `turnEnd`, the let-off heard there (lines 545, 566). It is the only draft that names
`counts` on both modules (lines 554, 569), which two gate checks read. `cleared` with `most: 3` for a debt still
queued (line 567). The spot is one switch, on or off (lines 121 to 122): module S.

**What does not fit.**
- **Speed, +1 energy every turn** (line 256), cannot be done by the module, and section 11.4 (lines 581 to 586) does
  not list it.
- **Grip** (line 258): "her Block does not fall away at the start of her turn". Block is zeroed before any module
  runs. Not listed either. It is a core change or a different gift.
- **`value`** (line 552) prices the open line "times the chance it lands (0.75 in the simulation)". That is a number
  set by hand, not a price from the game's rules.
- The hidden intents were never hidden from the simulation's player (line 870), so the answer to them is unread.
- Ask `T3-hub-at-stop` asks for what `boardActions` already does: an offer keyed on the stop the run stands on is
  listed there. What is left of it is the shell's screen.

**Routes that ask nothing.**
- **Speed** (lines 100 to 101, 218). It grows by 3 each foes' turn the line rides out, and Long Grind adds 2 more a
  ride for the fight. It lifts every trick, the starter's Ollies too, and the cover that buys it is the starter's
  four Tucks. That is a scaler that grows each turn, which `scales` would have to state as "turns". It is also this
  draft's tallest reading (73 to 84 damage a turn late, lines 775 to 778). The count to arrange instead: grinds in
  the line as it rides, which is the fix draft-3's simulation reached after its own waiting engine.
- **Flow** (lines 791 to 793): kinds read 77% to 80% as high among random cards. The draft says so.
- **Air** reaches its height on one gift (lines 754 to 757).

**Take.** Lines 554 and 569 (`counts`). Lines 565 to 567 (the risk module's hooks and `cleared`). Lines 85 to 89 (a
720 sends away a Bailiff who stands and gives back his bite: one event, one thing leaving, easy to show and test).
Line 229 (the second look of a turn draws). Lines 121 to 122 (the spot as a switch). Line 184 (a starter with no
kind and no spin).

**Drop.** Lines 100 to 101 and 218 as worded. Line 258 (Grip). Line 552's constant.

### 4. draft-4

**What does not fit.**
- **The full landing is at the next turn's start** (lines 62 to 64, 542). Three things follow from the engine's
  order.
  - It is past every leaf. The search never sees a full landing hit or kill; only `value` stands for it. The kill
    probe, the dying tag and the fight log's lethal reading all read kills on the player's turn.
  - The risk module's `turnStart` has already run, and `heard` does not exist at a turn's start. The draft's own
    answer (line 541) is to emit `landed720` at the end of the turn it landed at the start of. So the Bailiff stays a
    whole turn after the 720 and the gods speak a turn late. A 720 that wins the fight is heard by no hook and falls
    to `run.close` (line 558). The owner's example is the one moment that must land on time.
  - A first-turn kill is possible only at half (line 65).
- **The bill** (lines 173 to 177, 562) lowers max health in a fight: no verb, as the draft says (line 590). It is due
  "after every Rest", and no module hook runs at a Rest; the module has to work it out from the map.
- **`progress`** (line 548) is "the best landed share of the spot's trick". With progress stated and not tied to the
  foes' health, the check's waiter may land lines freely for its waited turns, and the reading means nothing.
- **Tricks bank against a foe** (lines 52 to 53), so each trick is aimed and the play tree is wider by the number of
  foes, against a cap of 120 nodes.
- Its own waiter loses less health in a plain fight than its searching player (1.9 against 2.9, lines 682 to 683).
  That is the reading `fights.safe-wait` fails on.

**Routes that ask nothing.**
- **Grind** counts the spot's Rails (lines 93 to 99). Among random cards it sits on the growth line at a spot with
  two (lines 703 to 704): the map feeds it and the deck need not. The count to arrange instead: Rails the deck made
  this fight.
- **The gods with spin** (lines 733 to 737): once a 720 lets a debt go the gift is free for ever, and plain fights
  end in two turns.

**Take.** Lines 54 to 56: "a number that counts spin counts the spin the line holds when it lands". Used for every
reader, this makes the order of plays not matter. Then the beam cannot drop a set-up, the forecast is one sum, and
draft-3's kept Long Rail is not needed. Lines 93 to 99 (ground as one count: module S, client a chip). Line 155 (the
offer listed only while the run stands at the stash or a Rest, read from the map). Line 159 (a gift is a board part).
Lines 195 to 199 (a one-time price made the power free; it agrees with draft-1's measure).

**Drop.** Lines 62 to 64 (the landing at the turn's start). Lines 173 to 177 (max health after every Rest). Line 548.

### 5. draft-codex

**What fits.** It reads the contract most closely: the `beforeBlock` clamp (line 337), `landed720` with a serial so a
waiver happens once (line 339), `progress` as the highest share of the foes' first health ever taken (line 341),
`scales` bound to `Plan.scalesSaid` (line 344), statuses on the chassis's three behaviours (line 202), and a list of
the T4 probe's cases (line 361).

**What does not fit.**
- **Wear** (line 94) needs the hit and the Block it met. Its answer (line 337) is to "run each foe attack through a
  line enemyOp that calls dealHit". Then no foe has an attack operation. The intent's number, the forecast of what is
  coming and the hit words all read that operation. Every foe in the game pays for one count.
- **Three contacts** with a bank at each, steering cards and reach lists (line 11) are module M and client M (line
  153), the largest of the five.
- **Counts** (lines 118 to 129): Bank at three places, Wax, Tracks, degrees, spot marks, Wear, debts and three
  statuses, each a `CountDef`.
- **Speed's 2 Energy** is given at the risk module's turn start (lines 46, 356) and overwritten.
- The in-fight offer rides on the defining module's payload as a suffix (line 338): the two modules share one string.
- Three new asks (line 158) on top of the three open ones.

**Routes that ask nothing, and caps.**
- Rail reaches its partners' peak among random cards (24 both ways, report line 107).
- Street landed 7 spikes in 276 fights. That leaves one route that breaks the game.
- "Going past 720 bails" (line 21) is a cap on spin, and mends are capped at 3 (line 105). The brief rules a cap out
  as an answer.

**Take.** Lines 339, 341, 344 and 361, as T4's wording whichever turn is built. Line 13 (the draw grows with the
deck; the routes measure already reads that).

**Drop.** Wear and line 337's rerouting. The three contacts. The fifth half turn's bail.

## What to build, through this lens

- Draft-3's turn and member map as the base: land or ride in `turnEnd`, the bail in `beforeBlock` with the hit
  unchanged, the 720 heard at the turn's end.
- Every reader counts at the landing (draft-4 lines 54 to 56), so plays have no order and no card is kept in the hand.
- Gifts are board parts, cards or heals that `hub.apply` gives (draft-3 line 118, draft-4 line 159). No energy verb is
  needed. A gift that must be taken back needs one small core change; a gift that stays needs none.
- `counts` on both modules from the first build (draft-2 lines 554, 569), and as few of them as the turn needs.
- The ground as a switch or one count (draft-2, draft-4), not places.
- Closing in as a `hitBonus` status on the foes.
- T5 reads, at draft-1's populations: draft-3's two waiters, its three-copies-alone reading for every scaler, and a
  probe that the chassis's search under its own beam plays a set-up first.

## Late notes

23 rows at my last read (before writing this): LN257 to LN274, LN281 to LN283, LN314, LN315.

- Taken: LN258 (every draft's turn is skating; none ranked down on it), LN259 (loot through `gainGold`; the boss
  measure does not read it, ask `T1-threat-loot`), LN260 (bite and grab map to `mend`, `enemyOp`, `canPlay`), LN261
  (what the collector's ground costs in each draft), LN262 (each bill read against the engine's turn start), LN263
  (whether the let-off can be heard where each draft lands its 720), LN264 (all five carry four half turns with a
  dated note), LN273 (fifteen parties are content L in every draft; each reading 5 compared), LN315 (the five
  readings and the player check used to rank the simulations).
- Not mine: LN257 (T0), LN265 (a verdict, no rule), LN266, LN269, LN270, LN274 (names and likeness: the rows judge),
  LN267, LN271, LN272, LN281 (style and pictures), LN268 (no notice on a screen), LN282, LN314 (T7), LN283 (A4).

## Decisions

| Choice | Alternative | Evidence | To overrule |
|---|---|---|---|
| draft-3 above draft-1 | draft-1 first, on its simulation | draft-3 is measured in the shapes of `fights.safe-wait` and the routes measure; draft-1 has no waiter and a `grow` that does nothing | Take draft-1 as the base and run draft-3's two waiters on it first |
| No simulation run again | Rerun each | Draft-1's confirm file matches its report; the codex seat's rerun was byte-identical | Run each seat's `runall` under the worker lock |
| No ask filed | File the energy and kept-Block asks now | Neither is needed if gifts are board parts; which is built is the synthesis's | T4 files what the kept design needs |
| No draft ranked last as another game's turn | Rank draft-codex last on that ground | Its banks at three places are no earlier yard turn; it is last on cost and its simulation | The other judges' lenses |

## Done and open

Done: five drafts read against the contract and the engine's code; ranked by simulation and through the lens; for
each, what to take and drop by line, and each route that asks nothing with the count to arrange instead.

Open:

1. Whether the chassis's turn search, at its own beam, plays a set-up before what it lifts in a line game. No draft
   measured it on the engine. Counting at the landing removes the question.
2. What the check's waiter costs in draft-1's rules. Unread.
3. Whether a risk module can tell, from the map alone, that the last stop was a Rest. I did not read the map's state
   far enough to say. It matters only if draft-4's bill is kept.
