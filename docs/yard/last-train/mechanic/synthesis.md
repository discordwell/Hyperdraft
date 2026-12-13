# The train: last-train's mechanic, decided

Stage T3 (mechanic) of `last-train`, round r1, the synthesis, 2026-12-13. One mechanic built from five drafts
(`draft-1.md` to `draft-4.md`, `draft-codex.md` beside this file), three judges (`run/results/T3/r1/p0/judge-*.md`) and
the drafts' simulations, with one more simulation of the joined rules. T4 builds it; section 12 is the plan T4 writes
as data in `yard/games/last-train/bible/plan.ts`.

No owner's word or number was moved. His eight cards (LN216, LN217) keep his words as their coupled faces. A later
move heads the change list in `run/changes.tsv` with its cause (P8).

Every other number here is a starting number. It moves on evidence.

The joined simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part
p0 --seat synthesis`): draft-2's `sim.mjs` and `modes.mjs`, patched with switches set by the environment variable
`SYN`, and the `out-*` files. "Joined" below means `SYN='{"starterRun":2,"mend":true,"coupleFires":true}'`. Its foes are
draft-2's placeholders. Section 13 says what it does not play.

## 1. On one page

- **The turn.** Draw five. **The train runs**: the locomotive, each coupled car from flatcar 1 to the last, the
  caboose. Then play the hand with three energy. Each card is **played** (its Played face, now) or **laid on a free
  flatcar the player picks**, for the same cost. At **the whistle** (end turn) the laid cards couple on and each fires
  once. Then the foes act, on Daisy and on the train.
- **What is scarce in a turn:** energy. Each point buys a card's effect now, or a car that repeats a smaller effect
  every turn. Behind it, in a fight, flatcars; behind that, in a run, the Pick-ups that bring flatcars.
- **A coupled card** is out of the draw for the fight and back in the deck after it (LN218).
- **Heat** is the boiler's count. It stays between turns. Cars and cards make it and spend it.
- **The overload** is the **highball**: at the whistle, 2 energy runs the whole train again and clears Drag. The risk
  module `ash` throws one Cinder for every car that ran in it onto the next hand.
- **Foes act on the train** (LN219): Drag from Ahead, hits on named cars from Alongside, boarders Aboard.
- **Four growth systems**: the deck, tiers, the train's length, fittings.
- **Four routes**: Firebox, the Works, the Dining Car, Ash.

## 2. What was taken, what was dropped

The base is **draft-2**. Two judges of three rank it first, and it sits on members the contract has.

| From | Taken | Dropped, and why |
|---|---|---|
| draft-2 | The turn (draw, run, hand, whistle). A card laid on a picked flatcar for its own cost, in the end-turn payload. The highball as a flag of that payload. `ash`: record at the turn's end, bill at the next start. Heat that stays. The owner's eight as worded. Cut Loose ahead of Dead Man's Switch. Long Siding, Swing Coupling. Each rule tried the other way. The strict reading of the train that plays itself. | Hold on each car (a count nothing raises; a hit car is knocked loose instead). Bellows, Armour Plate and Flywheel's played face as written: each paid for the train filling (all three judges). A starter's coupled face at half its Play: it made Act 1's trains play their fights (section 13). The hook's loss for the run: what it takes is bait, so the loss is a free removal (kept as fork F6). `scales` saying "turns". `progress` as a share of starting health (it can fall). |
| draft-1 | Foes' acts as states: the Company Town builds whenever fewer than two models stand; trouble ahead lets go when beaten. The Auditor and the Turntable. The one-send rule. Coupling costs at least 1. The three measures draft-2 lacked (stacking, the waiter, every carriage against half at the bosses), read again on the joined rules. The two filed asks. | The nearest free carriage (the order is then the draw's). A Coal Shovel in the starter (LN77). Ten counts. Flag Stop's free coupling. Soot read from the train's state. Dining Car re-read without a measure. |
| draft-4 | **A card fires once as it couples**, moved into the whistle. A card with no partner runs for a third of its Play; a big Run reads a partner. Firebox's reading of the car ahead (now Bellows). Ram spends the Block it converts. `scales` never "turns". | Fitted cars as Water's rule: with them only 43% of turns after the train carries a fight differ from doing nothing (LN224). Its idea survives as one rare fitting family (Berths, 8.3). The red line: it highballs by itself in decks with no Heat card. The locomotive's free Heat and the caboose's free kick. Two bills for one Heat. `couple` as a mid-turn action (one M change in core). |
| draft-3 | A hit on a car meets Block like any hit, and the car is knocked loose if any passes: no count of a car's health. The `scales` statement. The reading that a train whose cars cost nothing grows by itself. | One boiler for the train and the hand (the owner's engine never paid back). The run in `turnStart`. Scald (off, nothing changed). The mark in the payload (the aim is a card, Semaphore). |
| draft-codex | A replay never issues a replay. The Town builds on a state. Cash-ins that spend the whole stock. All intent public but one. | The mid-turn install, the cab Whistle, a carriage as a target, Bearing Wear, fifteen counts, nine asks. Scalers on a stock that rises by itself (the waiter cashed 918). |

### Where the judges disagree, and what is decided

| Question | judge-rows | judge-buildable | judge-bold | Decided | To overrule |
|---|---|---|---|---|---|
| The base | draft-2 | draft-2 | draft-4 | draft-2's turn, with draft-4's first fire at coupling | Section 14, decision 1 |
| The overload | the highball | the highball | the red line | The highball: named and paid for by the player, open to every deck, and the always-held answer to Drag | `train` tuning `highball`; fork F2 |
| Cars that start coupled | drop | drop | keep | Not a rule. A rare fitting family gives it, one card a fitting (8.3) | Fork F3's second arm |
| A hit on a car | Hold | knocked loose past Block | Block does not stop it | Knocked loose if any passes Block; Daisy takes none of it | Fork F4 |
| The hook's loss | fork | fight-long, no core verb | for the run, with the flatcar | For the fight; the engine hits harder for each card held | Fork F6 |
| The cab Whistle | take | drop | drop | Dropped: the highball is the answer always held | none needed |
| A coupled card's first fire | on evidence only | in the payload, unmeasured | (draft-4's rule) | Taken, on the joined simulation (section 13.1) | `train` tuning `firesAtCoupling` |

## 3. The rules

### 3.1 The train

- **The locomotive** heads the train, Daisy in the cab and Clinker at the firebox. It fires first at every run and does
  only what its fittings say.
- **Flatcars** follow, numbered from 1. A run starts with **three**. Each Pick-up brings one more (Buck's is the first,
  on every run), to **eight**. A free flatcar is bare, with the herd riding it.
- **The caboose** ends the train. It fires last and does only what its fittings say.
- **A coupled car** is a card on a flatcar. Its paint says its job: lemon makes Heat, azure strikes, jade brings cards
  and energy, bone works the train or guards, ash reads Cinders.

### 3.2 Play or lay (LN214, LN218)

- **Play** a card: pay its cost, its Played face happens now, it goes to the discard pile.
- **Lay** it on a free flatcar the player picks: pay its cost, **at least 1**. Until the whistle it can be lifted off
  again and the energy comes back.
- At the whistle a laid card **couples on**. It is then out of the draw for the fight. It stands on the train and is
  back in the deck when the fight ends.
- A coupled car leaves only when it is **knocked loose** (a foe's hit, or a card that says so: its card goes to the
  discard pile and comes round again), **hooked** (10.1), or **uncoupled** by a card (to the hand or the discard pile,
  as the card says).

### 3.3 The run (LN215)

- **When.** At the start of each turn, after the draw.
- **What.** The locomotive, then each coupled car from flatcar 1 to the last, then the caboose. Each car fires its
  Coupled face once.
- **Again.** A car that "activates" another fires it at that moment. A card sets a given car firing at most once in a
  run, and a fire made by an activation activates nothing: every chain ends.
- **What stops a car.** A boarder standing on it. Drag: the rearmost coupled cars, as many as the Drag, sit out.
- **Where a car's hit lands.** On a boarder first (the one nearest the locomotive), then a foe Ahead, then the first
  foe Alongside. A played card aims where the player aims it. Semaphore changes the train's aim.
- **Why after the draw.** Salvage Crew's cards land in the hand about to be played, and Dining Car's energy is spent
  the turn it comes. Run at the whistle instead, the joined rules win 26.7% of runs against 13.3% and the train plays
  20.5% of fights by itself against 6.6% (30 runs, dev seeds): the machine becomes the game.

### 3.4 The whistle

End turn, in order:

1. The laid cards couple on. Then each **fires once**, in flatcar order.
2. **Highball**, if chosen: **2 energy**. The whole train runs again now. This run ignores Drag and clears it.
3. Runaway Boiler's own clause: 1 damage for every 5 Heat left, for each Runaway Boiler coupled or played this turn.
4. `ash` hears the highball and records its bill.
5. The hand goes to the discard pile.
6. The foes act.

What the whistle will fire is shown before it is blown: each laid card's chip, and the highball's run.

### 3.5 Heat (LN216)

- Heat starts each fight at 0 and **stays between turns**. It has no cap and costs nothing to hold.
- A spender with too little Heat does nothing, unless its card says what it does without.
- Only the owner's Runaway Boiler reads what is left at the turn's end.
- **A payoff that reads Heat spends what it reads.** No card deals damage equal to Heat and keeps it.

### 3.6 Cinders: the risk module `ash`

- A highball throws **one Cinder for every car that ran in it**. They land on top of the draw pile at the next turn's
  start, before the draw: the next hand pays.
- A Cinder cannot be played. It can be laid for 1 as a dead car.
- A Cinder in the hand at the whistle burns away. At the next turn's start Daisy loses **2** for each.
- Cinders are gone when the fight ends.

### 3.7 Foes on the train (LN219)

Every intent is shown before the player acts. An intent that names a car brackets that car.

| Where from | Its act on the train | The answer always held (LN154) |
|---|---|---|
| **Ahead** | **Drag N**: the rearmost N coupled cars sit out each run | A highball clears it. Beaten, the last foe Ahead takes its Drag with it. What is laid at the back is what sits out |
| **Alongside** | Hits a named car (rear, front, third). The hit meets Block. If any passes, the car is **knocked loose** and Daisy takes none of it | Block. A cheap car where the hit falls |
| **Aboard** | Boards a named car: it does not fire while he stands there. He may hit the car he stands on | The train's hits land on boarders first; the hand aims at him |
| Any | Hits Daisy | Block |

Other acts a foe may have: the Auditor charges Daisy for every coupled car; the Turntable shuffles the order; the Devil
pulls a car off.

No rule fires on an announced turn (L75). Drag is a state on the line. A build is that turn's intent. A ramp is a foe's
hits growing. The four ways in that speak of a race (*The Yard Gate*, *The Rail Gang*, *Burning Ties*, *The Burning
Trestle*) are Drag and growing hits, never a count of turns (LN277).

### 3.8 The end of a fight

The fight ends when the last foe falls, or the Town does (10.2), or Daisy does. Coupled and hooked cards go back to
the deck. Cinders and Heat are gone. Nothing pays for a fight's length (L76).

### 3.9 Hidden intent (B5.23)

One foe hides its intent: the Drovers (Act 3, hard, Alongside), in the smoke. It shows once anything has hit it this
turn. The run's hits come first, so a train that reaches it lights it before the hand. The Headlamp lights it always.

## 4. The cards

A card has a **Played** face and a **Coupled** face. Four rules hold every card T4 and A3 write:

1. **A card with no partner runs for about a third of its Play.**
2. **A bigger Run reads a partner count made this run or this turn**: Heat the car ahead made, repeat fires, cards
   drawn past the hand, Cinders in hand, a boarder standing. Never the train's fullness, cars ahead of it, cards
   played, turns, or a stock that rises while the player waits.
3. **A payoff that reads a stock spends it.**
4. **A Played face that fires cars gives up a car or pays for each.**

**The starter** (LN77): 5 Headbutt (1: Played deal 6; Coupled deal 2) and 5 Brace (1: Played 5 Block; Coupled 2
Block). No Coal Shovel.

**The owner's eight.** Coupled faces as he worded them. `// 2026-12-13 LN216` or `LN217` on each in the code. Costs and
Played faces are this stage's.

| Card | Cost | Paint | Played | Coupled (the owner's words) |
|---|---|---|---|---|
| Coal Shovel | 1 | lemon | Gain 3 Heat. | Generate 2 Heat. |
| Steam Hammer | 1 | azure | Spend 2 Heat to deal 12 damage; without it, deal 4. | Spend 2 Heat to deal 12 damage. |
| Salvage Crew | 1 | jade | Draw 2 cards. | Whenever a carriage deals damage, draw a card. |
| Double Shift | 1 | bone | Fire your rearmost car. | Activate the preceding carriage again. |
| Dead Man's Switch | 1 | bone | Knock your rearmost car loose: every other car fires. | When this carriage is destroyed, activate every other carriage. |
| Runaway Boiler | 1 | lemon | Double your Heat; the same clause this turn. | Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn. |
| Dining Car | 1 | jade | Draw 2 cards; gain 1 energy. | Whenever you draw your third card this turn, gain 1 energy. |
| Coupling Rod | 1 | bone | Swap your front and rear cars and fire both. | Swap two carriages. Activate both. |

Three readings of his words, each open to his word:

- **"Destroyed"** (Dead Man's Switch) is knocked loose, hooked or uncoupled.
- **"Two carriages"** (Coupling Rod) are the cars either side of it. No card aims at a car.
- **"Your third card this turn"** (Dining Car) counts the opening draw, as worded. It is then 1 energy every turn. It
  is built so and measured (fork F5).

**The mended cards.** The three every judge named, and what each reads now:

| Card | Was | Is |
|---|---|---|
| Bellows (lemon) | Coupled: 1 Heat for each car ahead | Played: gain 4 Heat. Coupled: 1 Heat; 3 more if the car ahead of it made Heat this run |
| Flywheel (azure) | Played: 3 for each car coupled | Played: deal 4, and 4 for each repeat fire this turn. Coupled: 4 for each repeat fire this run |
| Armour Plate (bone) | Coupled: 2 Block for each car coupled | Coupled: 3 Block for each car a foe's intent names this turn |

The rest of the sample is draft-2's section 4 with the four rules applied. T4 writes it; A3 writes the pool. Cards T4's
examples need beside these: Rivet Gun (Played 3 damage three times; Coupled 3 damage), Mail Car, Firebox Blast (Played
spend all Heat, 3 each; Coupled spend half, 3 each), Whistle Stop (both faces: 6 for each card drawn this turn past the
hand), Cut Loose, Open Her Up, Ash Hopper, Clinker's Rake, Cowcatcher, Semaphore (0: Played the train's hits go to
this foe; Coupled they go to the weakest foe), Ram (2: Played lose all your Block, deal half again as much; Coupled
lose 5 Block, deal 11: LN141, it spends the Block).

## 5. The risk module, apart from the train (L62)

| | `train` (defining) | `ash` (risk) |
|---|---|---|
| Keeps | flatcars, the car on each, laid cards, Heat, Drag, boarders, hooked cards, this run's tallies | the Cinders it owes the draw pile, the burns it owes Daisy |
| Writes | `["train"]` | `["ash"]` |
| The upside | the highball's run is the train running | none |
| The cost | none | Cinders on the draw pile (`addJunk`, top), a burn (`loseHp`), an exhaust |
| When | after the draw; at the turn's end | hears at the turn's end; bills at the next turn's start |

`ash` is given only its own state. It hears the train's public `highball` event with the cars that ran. It never
writes a car, Heat, Drag, a flatcar or the order. Runaway Boiler's clause is that card's own text and is the train's.
A Cinder laid as a dead car is a card coupled, which the train does.

Fittings lean into it (B1.4): Bigger Whistle (a highball costs 1), Spark Arrestor (2 fewer Cinders), Asbestos Gloves (a
Cinder burns for 1), Ash Pan (a coupled Cinder makes 2 Heat a run).

## 6. The contract with the engine (the gate's first part)

Read against `docs/yard/harness/X4-contract.md`.

### 6.1 `train`

| Member | Here |
|---|---|
| `id`, `role`, `secondWay`, `writes` | `"train"`, `"defining"`, `false`, `["train"]` |
| `init(es, run)` | flatcars from the run state, Heat 0, Drag 0, no cars; reads the fittings; a Berth's card moves from the draw pile to its flatcar (it may order the pile, and the uids stay: see 6.4) |
| `run` | `init`: 3 flatcars; `close`: carries the flatcars; `carried`: "train: 5 flatcars" |
| after the draw (ask `T3-run-after-draw`) | the run of 3.3, through core's verbs (`dealHit`, `addBlock`, the draw) |
| `hooks.turnEnd(es, s, { payload })` | couples the laid cards, fires each once, runs the highball if the payload names it and takes its 2 energy, applies Runaway Boiler's clause with `loseHp`, emits `highball` with the cars that ran and `about` each car |
| `endTurn` | payload `"12@1,17@3"` or `"12@1,17@3:hb"` (card uid at flatcar). `menu`: the plain end and the highball end. `problem`: a full flatcar, a card not in hand, too little energy. `name`, `read`. `forecast`: the whistle's fires in order (coupling fires, then the highball's), which are a turn end's own. `search.seeds`: plain and highball. `search.grow`: each hand card on every free flatcar, so a payload grows in every order (HS-a) |
| `canPlay` | refuses a Cinder |
| `beforeBlock(es, s, hit)` | a hit flagged `car:rear`, `car:front`, `car:third`, `car:mine`: `pass` is what Block can take; if the hit was more, the car is knocked loose |
| `enemyOp` | `drag`, `board`, `hook`, `uncouple`, `shuffle`, `charge`, each with its words; the Town's build is core's `addEnemy` |
| `cardOp` | a hand card's word to the train: gain or spend Heat, fire a car, knock a car loose, aim the train |
| `hitWords` | "on the rear car", "on the front car", "on the car he stands on" |
| `intentHidden` | the Drovers until hit this turn, unless the Headlamp is bolted on |
| `standing` | the coupled cards |
| `value(es, s)` | the next runs' worth at the leaf's prices over the runs the fight has left; Heat at what the spenders on the train make of it; Drag at the cars it stops. The run after the next draw is past the leaf, so the player sees the train only here |
| `cardText` | both faces at every tier: "Play: ... / Couple: ..." |
| `scales` | only a card that grows with a count states it, in the plan's words (12.6). A flat car states nothing. No card states "turns" |
| `progress` | not stated (a share of starting health falls when a model arrives) |
| `counts` | Heat, Drag, flatcars, repeat fires, cards drawn past the hand (12.4) |
| `observe`, `narrate`, `tell` | each flatcar with its card, paint, boarder and the chip of what it will do; Heat; Drag; "Car 3 fires: 12 to the Rail Gang" |

### 6.2 `ash`

| Member | Here |
|---|---|
| `id`, `role`, `writes` | `"ash"`, `"risk"`, `["ash"]` |
| `init` | owes nothing |
| `hooks.turnEnd(es, s, { heard })` | records the cars a heard `highball` ran, less the Spark Arrestor's; records the Cinders in the hand |
| `hooks.turnStart(es, s)` | exhausts the Cinders that burned and bills 2 each with `loseHp`; puts the owed Cinders on top of the draw pile |
| `value` | minus the burns owed and what the owed Cinders will cost the next hand |
| `counts` | Cinders (12.4) |

### 6.3 What core lacks

| Need | Ask | Size | Status |
|---|---|---|---|
| A member after the draw | `T3-run-after-draw` | S | filed, open |
| A count of cards drawn this turn (Dining Car, Whistle Stop) | `T3-drawn-this-turn` | S | filed, open |
| A stop that raises a run count (Pick-up) | `T2-herd-count` | S | filed, open |
| The trouble mark on a fight stop | `T2-trouble-mark` | S | filed, open |

No card aims at a car, the install rides the payload, and the hook lasts the fight: no M change in core. The verb
`T3-lose-for-run` is needed only by fork F6's other arm.

Size: `train` M, `ash` S, client M. The search grows a payload over cards and free flatcars, doubled by the highball
flag.

### 6.4 What T4 checks first in the contract

- The contract says `init` "may order the draw pile, never change it". A Berth takes a card out of the draw pile at a
  fight's start. If the gate refuses it, the Berth's card is instead put on top of the draw pile and couples free on
  turn 1; T4 says which it built.
- `T3-run-after-draw` is asked "with its events reaching the risk module". `ash` needs none of them: it hears only the
  whistle's `highball`.

## 7. Growth systems (the gate's second part, L9)

1. **The deck**: cards taken after fights, bought, found, removed. Every card taken is a better car than a starter.
2. **Tiers**: Water raises one card a tier, both faces, shown before and after. Water is a rest or a tier, never both.
3. **The train's length**: one flatcar a Pick-up, three to eight. The herd picked up rides the flatcars (LN213).
4. **Fittings**: bolted on the locomotive or the caboose and seen there. From hard fights, bosses, Finds, the shop.

They multiply. A run's output is the sum over its cars of each card's coupled number at its tier, times its fires a
run, on as many flatcars as the herd gives, with fittings acting on each fire or each run. Read on the joined rules at
the bosses, every flatcar against half (16 fights a cell, dev seeds): Act 1 won 100% against 93.8% at 34.1 against 50.4
health; Act 2 won 81.3% against 31.3%; Act 3 won 43.8% against 12.5%. Plain fights barely move (7.3 against 7.4, 13.1
against 14.1, 14.8 against 16.3 health): length pays in long fights.

A larger deck costs less here than in the reference: each card coupled leaves the draw, so a fight thins its own deck
(LN75, LN77).

## 8. Routes (L25, P1, LN137)

Each route has a scaler, what the player arranges to feed it, its break, and a price of its own. None reaches its
height alone or beside any cards: each scaler's count is made only by its partners.

### 8.1 The four

| Route | Scaler: the count it grows with | What the player arranges | The break | Its own price | Late decisions |
|---|---|---|---|---|---|
| **Firebox** | Heat spent this run | Makers ahead of spenders; Bellows right behind a maker; a Runaway Boiler between; a spending sink behind it | Shovel, Bellows, Runaway Boiler, Steam Hammer, Firebox Blast: the boiler doubles, the blast spends half each run and grows every turn | The Boiler's clause. Coupled it cost 29.6 health a fight against 10.3 played (joined, 60 fights). Not softened | How much Heat to leave; when to spend by hand; where the boiler stands |
| **The Works** | Repeat fires this run | Act-again cars behind the car worth repeating; Flywheel behind them | Cut Loose ahead of Dead Man's Switch: each run the switch is uncoupled, every other car fires again, and the switch is laid again for 1. No card says so (LN238) | Works cars do nothing alone; a car lost ahead of them leaves them dead; the Devil pulls the car that hurt him most | The order; what to lay again; what sits at the back |
| **The Dining Car** | Cards drawn this turn past the hand's five | Salvage Crew behind cars that hit; Mail Car; Whistle Stop at the back | Two hitters, Salvage Crew, Mail Car, Dining Car, two Whistle Stops: a hand of nine or ten and energy to play it | The hand holds ten; drawn cards need energy; small hitters are what foes knock loose | What to play from a full hand, what to lay, when to stop drawing |
| **Ash** | Cinders in hand at the run | Highballs; Ash Hoppers early in the order; Clinker's Rake; Ash Pan | A highball every turn whose Cinders the next run burns for damage and Heat | 2 energy a highball; a hand of dead cards when a hopper is knocked loose | When a highball is worth it; which Cinders to lay |

Draft-2 read each scaler alone, with its partners and among random cards (its section 14.4): the Works 33.5, 91.5 and
38.0 damage a late turn; the Dining Car 24.3, 70.9, 26.8; Firebox 23.9, 30.4, 25.3; Ash 20.6, 31.1, 22.8. Two spike
and two are mild. In the harness's shape the joined sample still fails (section 13.1), which is the first open item.

### 8.2 Snowballing, stacking, cost (L133, L26, P1, LN139, LN141)

- **Snowballing stays.** Each car coupled lifts every later run; flatcars, tiers and fittings lift every fight.
- **Deck manipulation twice beats once** (L26). Coupling is deck manipulation: each card coupled thins the draw. Two
  Salvage Crews draw twice for each hit and Whistle Stop pays for each card. Draft-1 measured twice against once on
  its own rules (the second use saved 0.5 to 1.4 health more, less than the first). It is not yet read on the joined
  rules (fork F7).
- **A compounding payoff keeps its upside and its own steep cost** (P1): the Boiler, the highball, Dead Man's Switch.
- **A power-up is priced by what holding it costs** (LN139). Every car holds a flatcar for the fight. No fitting lifts
  every car for nothing.
- **Defense into offense** (LN141): Ram spends the Block it converts.

### 8.3 Fittings (L21, L28, B1.4)

| Fitting | Bolted on | What it does | Row |
|---|---|---|---|
| Brass Bell | locomotive | Your first car fires twice each run | the Works |
| Big Stack | locomotive | Each run, the first car that makes Heat makes 1 more | Firebox |
| Brass Boiler | locomotive | Runaway Boiler's clause counts every 10 Heat | softens a cost |
| Pressure Gauge | locomotive | Each run, if your train holds cars of three paints, gain 1 energy | L28: pays for variety |
| Headlamp | locomotive | Foes in the smoke show their intent | B5.23 |
| Long Siding | caboose | Two more flatcars past the cap; draw 1 fewer card a turn | L21: lifts the cap |
| Swing Coupling | caboose | You may lay a card on a coupled car; the old card goes to your hand | L21: lifts the permanence |
| Flying Switch | caboose | The first card you lay each turn costs nothing | L21: lifts the price |
| **Berth** (three kinds, rare: a boss's or a hard fight's) | a flatcar | When you take it, choose a card. It starts every fight coupled on flatcar 1, 2 or 3 | L21: lifts the wait; the train that plays itself is a run's work (LN223) |
| Bigger Whistle | locomotive | A highball costs 1 energy | B1.4: raises the upside |
| Spark Arrestor | locomotive | A highball throws 2 fewer Cinders | B1.4: softens the cost |
| Asbestos Gloves | cab | A Cinder burns for 1 | B1.4 |
| Ash Pan | caboose | A coupled Cinder makes 2 Heat each run | B1.4: the cost becomes fuel |

A Berth keeps a flatcar in every fight and takes a fitting's place: that is its price (LN139).

### 8.4 Statuses, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| Heat | the boiler | lemon cards | azure cards, Pressure Valve, Runaway Boiler |
| Block | Daisy and the train | brace cards, guard cars | foes' hits on Daisy and on cars; Ram |
| Drag | the line | foes Ahead, the Devil | the run; a highball clears it |
| Boarded | a car | foes Aboard | the run; the train's aim; Brakeman |
| Cinders | the deck | the highball, Open Her Up | Ash Hopper, Clinker's Rake, Ash Pan |
| Scalded | a foe | Scalding Jet | each car hit on it this turn does 2 more |
| Strength | a foe | its own ramp | each of its hits |

## 9. The example fight, as decided

Worked by hand from the rules above. T4's first example test replays it, card for card.

*The Rail Gang* (Ahead), 75 health. It alternates *Lay 1 Drag and hit* with *Hit*, and its hits grow. Daisy has 80
health and four flatcars. Her deck is the starter and the owner's three (LN216): Coal Shovel, Steam Hammer, Salvage
Crew. Thirteen cards.

| Turn | The run | Shown | The hand, and why | The whistle, then the foe |
|---|---|---|---|---|
| 1 | Nothing: the train is bare | Lay 1 Drag; hit 6 | Coal Shovel, Steam Hammer, Headbutt, Brace, Brace. She lays Coal Shovel on flatcar 1 and Steam Hammer on flatcar 2, and plays a Brace | Both couple and fire: 2 Heat, then the hammer spends it for 12. The Gang is at 63. Drag 1. Daisy blocks 5 of 6: 79 |
| 2 | Coal Shovel: Heat 2. Steam Hammer is the rearmost car: it sits out | Hit 9 | Salvage Crew, three Headbutts, Brace. She lays Salvage Crew on flatcar 4, the back, and leaves flatcar 3 free: the crew now takes the Drag and the hammer runs. She plays two Headbutts: 51 | The crew couples; its line waits for a hit. Daisy takes 9: 70 |
| 3 | Coal Shovel: Heat 4. Steam Hammer: 12, Heat 2. The Gang is at 39. The crew sits out and draws nothing | Lay 1 Drag; hit 7 | Three Headbutts, two Braces. Drag would reach 2 and stop the hammer. She plays a Headbutt (33) and **highballs** with her last 2 energy | The train runs again and the Drag is gone: Heat 4, the hammer hits for 12 (21), and the crew, running now, draws a card that is discarded with the hand. Three cars ran: three Cinders are owed. The Gang lays Drag 1 and hits 7: 63 |
| 4 | Three Cinders land on the draw pile and fill the hand. Coal Shovel: Heat 4. Steam Hammer: 12, Heat 2. The Gang is at 9 | Hit 10 | Cinder, Cinder, Cinder, Brace, Headbutt. She plays the Headbutt (3) and highballs | The hammer fells the Gang. Won on turn 4 at 63 health. The Cinders never burn |

What it shows: a card laid on a picked flatcar for its own cost (LN214); its first fire at the whistle; the order
(LN215); the owner's shovel feeding his hammer, with Heat kept between turns (LN216); a deck of thirteen drawing as
ten (LN218); a foe acting on the track ahead (LN219); a car laid at the back to take the Drag, which no card names
(LN238); the highball as the answer to Drag and as a finisher; its price in the next hand; a flatcar kept free for a
better card (LN88).

## 10. The bosses (LN220, LN74)

Each threatens from its first turn and ramps. A strong train may fell one on the first turns; no rule forbids it.

### 10.1 The Hangman Express (Act 1)

Two foes on the next track: the engine and its hook car. The hook car alternates *Hook the rearmost car* and a swing at
the cab. A hooked card hangs on the hook, out of the fight, and its flatcar is free again. The engine hits harder for
each card it holds. Break the hook car and every card on it drops into the discard pile. The train's hits land on the
engine first, so breaking the hook takes played attacks. What is coupled last is what the hook takes: a starter there
is bait, a Dead Man's Switch there fires the whole train, and no card says either (LN238). All hooked cards come back
when the fight ends.

### 10.2 The Company Town (Act 2)

It rolls alongside. **Whenever fewer than two of its models stand, its intent is to build one**, each bigger than the
last. Otherwise it shells Daisy and the rearmost car. Models ride where the train's hits land, so the hand, or a
Semaphore, must reach the Town. Felling the Town ends the fight. Its models grow by the number built, never by a turn
count (L75). The player's question: scrap this model and meet a worse one, or leave two standing and go for the Town.

### 10.3 The Devil Himself (Act 3)

He rides alongside and reaches any car. *Reach*: he pulls off the car that hurt him most last run (to the discard
pile). *Hand on the brake*: Drag 2. *Ride*: he hits the cab, harder each time. A highball shakes his hand off the
brake: "don't stop for anything" is the fight's question.

### 10.4 The trouble marks, and Act 3 (LN277, L23)

Ahead fights lay Drag: a long train loses its back. Alongside fights hit cars: a train with one key car is at risk.
Aboard fights board cars: a train of few cars stops. Act 3's pool holds one plain fight of each mark outside its cold
opens; ask `T3-act3-marks` (filed, to the words lane) asks for a second of each, or a case dealt to more than one
stop.

## 11. Between fights (B5.14-office), in brief

Services are stops on the chart, the same in every act, each at the cost of the stop not taken: Water (heal a third,
or one card a tier), Shop (cards, fittings, a removal, for scrip), Find (a fitting, taken or left), Pick-up (one more
flatcar for the run). The chart is draft-2's section 10.6: eleven rows before the boss, two to four wide, the cold open
on every line, Water before the boss, two Pick-ups and three hard fights an act, a hard fight paying a fitting.

## 12. The plan (T4 writes this as `bible/plan.ts`)

### 12.1 Modules, growth, archetypes, hub

- `mechanics`: `{ defining: "train", risk: "ash" }`.
- `growth`: `["the deck", "tiers", "the train's length", "fittings"]`.
- `archetypes`: `["firebox", "works", "dining", "ash"]`.
- `hub`: none. Every service is a stop.
- Core mechanics, by the counts they are made of (`CountDef.mechanic`): **the boiler** (Heat); **the train** (flatcars,
  repeat fires, Drag); **the ash** (Cinders). Cards drawn past the hand belongs to no core mechanic.
- The risk resource: Cinders.
- The routes and their scalers are section 8.1; the statuses, section 8.4.

### 12.2 The promises, each with the test that proves it

| # | Promise | T4's test |
|---|---|---|
| 1 | Every card in hand can be played, or laid on any free flatcar, for the same cost and never less than 1 | lay each card of the pack on each free flatcar; a 0-cost card takes 1 |
| 2 | A laid card can be lifted off until the whistle and the energy comes back | lay, lift, compare the state with the one before |
| 3 | At the whistle the laid cards couple and each fires once, in flatcar order | the example fight's turn 1: Heat 2, then 12 |
| 4 | A coupled card is out of the draw for the fight and back in the deck after it | section 9's deck of thirteen draws as ten; the next fight starts with thirteen |
| 5 | At each turn's start, after the draw, every coupled car fires once from flatcar 1 to the last | a recorded order over a four-car train; a draw by a car lands in this turn's hand |
| 6 | A car a boarder stands on does not fire. The rearmost cars, as many as the Drag, do not fire | plant a boarder; plant Drag 1 and 2 |
| 7 | An activation fires a car at that moment; a card sets a given car firing at most once a run, and an activated fire activates nothing | two Coupling Rods side by side end; two Double Shifts fire the car before each once |
| 8 | Heat stays between turns and costs nothing by itself | section 9's Heat by turn |
| 9 | A highball costs 2 energy, runs the whole train at the whistle, ignores Drag and clears it | section 9's turn 3 |
| 10 | A highball's Cinders, one for each car that ran in it, are on top of the next draw. One in hand at the whistle burns away and costs 2 at the turn after. Cinders are gone when the fight ends | section 9's turn 4; hold one and read the loss |
| 11 | `ash` changes nothing of the train | a highball every turn for ten turns, the train's state hashed before and after each `ash` member; the engine's L62 comparison runs under it |
| 12 | A hit on a car meets Block; if any passes the car is knocked loose, its card goes to the discard pile, and Daisy takes none of it | a hit of 8 on a car at Block 8, and at Block 7 |
| 13 | Dead Man's Switch fires every other car when it is knocked loose, hooked or uncoupled | each of the three ways |
| 14 | Each of the owner's eight does what its words say when coupled | one example a card, its text held to the owner's words by `bible/owner-words.json` |
| 15 | No rule fires on an announced turn; no count on the screen counts down | the Town builds on its models standing; a scan of the pack for a turn number in an intent or a rule |
| 16 | What the whistle will fire is shown before it is blown | `forecast` on every payload the probe takes, held to what `turnEnd` then fires |
| 17 | Lingering earns nothing: nothing a fight builds is carried out of it | Heat, Cinders and cars after a won fight |
| 18 | Every state a foe can drive the train into has an answer always held: Drag, a highball; a boarder, the train's own aim; a car lost, its card comes round | each planted, a searching player wins from it; no fight reaches the turn cap |
| 19 | A hidden intent shows once its foe is hit this turn | the Drovers, before and after a hit |

### 12.3 The forks, each with its measure and direction

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| F1 the first fire | at coupling, inside the whistle | from the next run only | growth of the starter alone in the harness's shape: stays under `routes.line` |
| F2 the highball's price | 2 energy and a Cinder a car | 1 energy; Cinders that stay | highballs a fight between none and one a turn; a highball that does not end the fight is taken on some turns and not most |
| F3 the train that plays itself | nothing starts coupled; Berths are rare fittings | Water fits a card out (draft-4) | the strict share of fights by act rises from Act 1 to Act 3 and reaches a hard fight or boss in some runs, while the share of later turns that differ from doing nothing stays above three in four |
| F4 a hit on a car | knocked loose if any passes Block | Hold 10 on each car | cars lost and laid again a fight; the cars' share of damage in Alongside fights stays above a fifth |
| F5 Dining Car's third card | as the owner worded it | draws past the hand | its pick rate and payback turn beside the other jade cars: not picked over every one of them |
| F6 the hook | for the fight | cards still held when the engine falls are lost for the run; or the flatcar goes too | the share of hooked cards that are starters falls under half, or bait has a price |
| F7 stacking | coupling and draw cars as built | a card that pays for the second manipulation | health saved by the second use against the first: the second saves more |

T5 closes all but two.

### 12.4 Every count the screen keeps

Each is a `CountDef` of its module. `raisedBy`, `loweredBy` and `does` are its claims.

| Count (module) | Mechanic | Says | Raised by | Lowered by | Does, and where in the turn | The decision only it asks |
|---|---|---|---|---|---|---|
| **Heat** (`train`) | the boiler | "Coal in the boiler: my shovels put it in, my hammers burn it." | card, turn (cars at the run) | card, turn (spenders at the run) | `hurts` at turn-start (the run's spenders) and at card; `costs` at turn-end (only with a Runaway Boiler) | where makers and spenders stand, and how much to bank |
| **Drag** (`train`) | the train | "How many cars at the back won't fire until I open her up." | turn (foes) | turn (a highball at the whistle; the foe beaten) | `keeps` at turn-start: taken away, the cars it stopped fire and a foe falls sooner; `count` (the Heat and Block those cars make) | when a highball is worth it, and what to lay at the back |
| **Free flatcars** (`train`) | the train | "Room on the train. Every Pick-up brings a flatcar." | turn (a foe knocks a car loose or hooks it), card (Cut Loose); between fights, a Pick-up | turn (the whistle couples what was laid) | `hurts` and `count` at turn-end: taken away, nothing laid couples or fires | which card is worth a flatcar for the whole fight |
| **Repeat fires this run** (`train`) | the train | "How many times my cars went round again." | turn (act-again cars at the run), card | turn (a new run) | `hurts` at turn-start and at card, through Flywheel | where the Works cars go |
| **Cards drawn past the hand** (`train`) | none | "The extra cards my train got me this turn." | turn (crews at the run), card | turn (a new turn) | `hurts` through Whistle Stop, `hand` through Dining Car, at turn-start | what to do with a big hand |
| **Cinders** (`ash`) | the ash | "Ash from running flat out. It clogs my next hand and burns me." | turn (a highball's bill at the next start) | card (an ash card burns it; laying it), turn (it burns away at the whistle) | `hand` at turn-start; `costs` at turn-start, a turn after it is held | whether this run is worth my next hand |

T4 reads each claim by play (`sim counts`) and corrects a claim play does not show; the claims above are this stage's reading of the rules. The two tallies are drawn on the cars that read them, not as standing gauges. Energy, Block and health are the
chassis's. The herd has no count of its own in a fight: it is the flatcars, with its riders drawn on them. Heat and
Drag never do one job: Heat is what the train makes, Drag what the line takes from it (LN174). No count pays only at
a far number: every spender pays at 2 Heat, Drag bites at 1, a Cinder bites the turn it is drawn.

### 12.5 What a check counts

The probe pack T4 writes. The game's pool, fittings and encounters are A3's and A4's; the target is `content.counts` in
`yard/harness/targets.ts`.

| Count | In T4's pack |
|---|---|
| cards | 30 kinds (2 starters, the owner's 8, 20 of the sample) and the Cinder |
| fittings | 13 (8.3) |
| enemies | 15: three of each trouble mark, the Brand Inspector, the Drovers, the Hangman's engine and hook car, the Company Town and its model |
| encounters | 13: three plain fights of each mark, two hard fights (the Brand Inspector, the Drovers), the Hangman Express, the Company Town |
| statuses | 7 (8.4) |
| growth systems | 4 |
| routes | 4 |
| promises | 19 |
| forks | 7 |

### 12.6 `scalesSaid`: how a card's words say each count

| The count `scales` names | The words on a card |
|---|---|
| `train:Heat` | "spend all your Heat", "spend half your Heat", "for each Heat" |
| `train:Heat the car ahead made this run` | "if the car ahead of it made Heat this run" |
| `train:repeat fires this run` | "for each repeat fire" |
| `train:cards drawn this turn past your hand` | "for each card drawn this turn past your hand" |
| `train:cars a foe's intent names` | "for each car a foe's intent names" |
| `ash:Cinders in your hand` | "for each Cinder in your hand", "burn a Cinder in your hand" |
| core's `Block` | "lose all your Block", "lose 5 Block" |

A card that spends a fixed 2 Heat grows with nothing and states nothing.

### 12.7 What T4 builds first

1. `train` with promises 1 to 8 and the starter: the payload, the run after the draw (behind `T3-run-after-draw`; until
   it lands, T4 says how it stood in for it and files what is missing), the first fire at coupling.
2. The owner's eight exactly as worded, each with its dated comment and its example (promise 14).
3. Section 9's fight as one test.
4. `ash` and the highball (promises 9 to 11), with the L62 test.
5. The three acts on the train and the Hangman Express (promises 12, 13, 18).
6. `scales`, `counts`, `cardText`, `forecast`, `value`; then `bible/plan.ts` from this section.

## 13. The joined simulation

Draft-2's simulation with three switches on: a starter's coupled face at 2, the three mended cards (and Rivet Gun
coupled hitting once), and a card firing once as it couples. Dev seeds from 1. The searching player unless named.

### 13.1 Growth in the harness's shape (LN212, `bold.spike-proved`)

A deck's damage a turn over turns 7 to 9 of a nine-turn fight against the starter's over turns 1 to 3, as `routes.line`
reads it. The line is read from `yard/harness/targets.ts` at run time. 16 fights for the starter, 8 for a route, 24
hands of three random pool cards.

| Rules | The starter alone | Starter and three random cards that are no payoff: hands clearing the line |
|---|---|---|
| draft-2 as written | 2.08 | 13 of 24 |
| a starter's coupled face at 2, the mended cards | 2.12 | 13 of 24 |
| and a card fires once as it couples (joined) | 1.14, does not clear | 11 of 24 |

- **Found.** Under draft-2's rules the starter doubles its damage by coupling alone. The cause: a card laid does
  nothing the turn it is laid, so the early turns are spent and the late turns are paid. The first fire at coupling
  takes that away. This is draft-4's finding, repeated on draft-2's rules.
- **Still open.** Three random cards still clear the line in 11 of 24 hands, and three of the four routes' payoffs
  clear it with no partner (Firebox 3.27, the Works 2.66, the Dining Car 4.12; Ash 1.16 does not). Theory: draft-2's
  sample cards run for half their Play or more and several Played faces read a count that any deck makes (cards
  played, cars coupled). Section 4's four rules are the mend; they are not yet in the simulation. T5 reads the pack
  T4 writes in the harness's own measure.
- The words lane's ask `T1-train-growth-reading` (to the harness, open) asks how these checks read an installed act.
  This table is its first evidence.

### 13.2 LN280's four numbers, strictly

"The train plays the fight" is draft-2's strict reading: from that turn, ending every turn with nothing played still
wins, with half the foes' health still standing.

1. **Payback** (60 fights an arm): Coal Shovel, Steam Hammer, Salvage Crew, Double Shift, Runaway Boiler and Coupling
   Rod by turn 2; Dead Man's Switch and Dining Car by turn 3; Brace 3, Headbutt 4.
2. **The train that plays the fight** (40 runs, 592 fights): 9.6%, 4.0% and 4.8% of fights in Acts 1, 2 and 3. First
   reached in Act 1 by 20 runs, Act 2 by 6, Act 3 by 1, never by 13. Hard fights and bosses: 7 of 80, 2 of 70, 0 of 38.
3. **After that state** the best play differs from doing nothing on 86.7% of 75 turns.
4. **Every flatcar against half**: section 7.

The share by act, under each rule set (40 runs each):

| Rules | Act 1 | Act 2 | Act 3 | Hard fights and bosses | Runs won |
|---|---|---|---|---|---|
| draft-2 as written | 21.3% | 9.6% | 10.0% | 25/80, 8/72, 0/40 | 17.5% |
| starter at 2, mended cards | 1.7% | 3.6% | 2.6% | 1/80, 3/58, 0/20 | 0% |
| joined | 9.6% | 4.0% | 4.8% | 7/80, 2/70, 0/38 | 15.0% |
| joined, and a Berth for each boss beaten | 9.6% | 5.1% | 8.3% | 7/80, 2/76, 0/36 | 22.5% |

- **Found.** Draft-2's front-loading in Act 1 came from its starters: a train of Headbutts and Braces at half a Play.
  At a third it falls from 21.3% to 1.7%.
- **Found.** A Berth a boss lifts Act 3 from 4.8% to 8.3% and keeps the later turns' choices (81.1% of 90 differ).
- **Still open.** No train played an Act 3 hard fight or the Devil. The share does not yet rise by act (LN223).

### 13.3 The players, the rules the other way, the waiter, the soft lock

- **Players** (same fights): health lost a fight, searching against greedy: 8.9 against 17.5 in Act 1, 16.9 against
  28.6, 24.6 against 35.2. Whole runs won: searching 15% of 20, greedy and random none of 60.
- **Rules the other way** (30 runs): the train at the whistle 26.7% of runs against 13.3%; coupling free 43.3%; a
  highball with no Cinders 26.7%, at 0.9 highballs a fight against 0.6.
- **Every fight ends** (LN154): 598 fights by three players, none at the 40-turn cap.
- **The waiter** (LN180: lays and plays every guard, attacks with what is left, never highballs): Act 1 won 100% at 6.7
  health against the searching player's 4.4, in 12 turns against 5; Act 2 87.5% at 19.0 against 16.3; Act 3 70.8%
  at 38.8 against 21.8. **Waiting is cheap in Acts 1 and 2.** Theory tested and wrong: Armour Plate's Block for each
  car (flat, the waiter reads 7.2, 20.3, 39.6). Next theory: with the first fire at coupling a guard car blocks the
  turn it is laid, and the placeholder foes of Acts 1 and 2 ramp by 1 a turn. `fights.safe-wait` reads it at T5.

### 13.4 What it does not play

- Section 4's rules on the whole sample, Dead Man's Switch's new Played face, Semaphore, Ram, the Berth as a choice
  (the probe couples the run's best card), Flying Switch, Swing Coupling.
- A car knocked loose past Block (it plays Hold 10), coupling at a cost of at least 1 for a 0-cost card, the Town
  building on a state, trouble letting go when beaten, the Auditor and the Turntable.
- Hidden intent. A shop, a removal, a person's drafting.
- Its foes are placeholders: a win rate is theirs, and only the comparisons are this document's. Confirm seeds were
  not run for the joined rules.

## 14. Decisions an owner could have been asked

| # | Decided | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The train runs at the turn's start, after the draw | at the whistle | 13.3: at the whistle the train plays 20.5% of fights against 6.6% | name the point; `train` tuning `runsAt` |
| 2 | A card fires once as it couples | from the next run only | 13.1: the starter alone 1.14 against 2.12 | `firesAtCoupling: false` |
| 3 | A partnerless card runs for a third of its Play; the starter 2 and 2 | half (draft-2) | 13.2: Act 1's strict share 21.3% to 1.7% | the card's number |
| 4 | The overload is the highball, 2 energy, a Cinder a car | Heat past a red line | the red line highballed by itself in 6% to 22% of fights of decks with no Heat card (draft-4) | fork F2 |
| 5 | No card starts coupled by rule; Berths are rare fittings | Water fits a card out | draft-4: 43% of later turns differ; 13.2: a Berth a boss keeps 81% | fork F3 |
| 6 | A hit car is knocked loose past Block; no Hold | Hold 10 | none of its own: chosen for one count fewer (LN172) | fork F4 |
| 7 | The hook holds cards for the fight | lost for the run | draft-2: 62% to 67% of what it takes is a starter | fork F6 |
| 8 | Dining Car as worded, 1 energy every turn | draws past the hand | none yet | fork F5; the owner's word |
| 9 | Coupling Rod swaps its neighbours; "destroyed" is knocked loose, hooked or uncoupled | a car the player picks | a picked car is the one M change in core | the card's rule |
| 10 | The train's aim is a rule; a card changes it | a mark in the payload | the Company Town's question is that the hand must reach it | add the mark to the payload |
| 11 | The herd is the flatcars; no herd count in a fight | heads that kick from the caboose | a kick that holds no place asks nothing (two judges) | a herd card that reads riders on cars that ran |

## 15. Open, worst first

1. **Payoffs clear the growth line with no partner in the joined sample** (13.1), and three random cards clear it in
   11 of 24 hands. Section 4's rules are unmeasured. Waits on the harness's answer to `T1-train-growth-reading`.
2. **The train that plays itself does not rise by act and never reaches an Act 3 hard fight or boss** (13.2). Fork F3.
3. **Waiting is cheap in Acts 1 and 2** (13.3). `fights.safe-wait` at T5; the foes' ramp is A3's.
4. **Knocking a car loose past Block is unmeasured on these rules.** Fork F4.
5. **Stacking deck manipulation is unmeasured on these rules** (L26). Fork F7.
6. **Dining Car as worded is a plain energy car.** Fork F5.
7. **Four asks of core are open**: `T3-run-after-draw`, `T3-drawn-this-turn`, `T2-herd-count`, `T2-trouble-mark`.
8. **A Berth may not fit `init`** as the contract words it (6.4).
9. **Act 3's trouble marks** wait on `T3-act3-marks`.
