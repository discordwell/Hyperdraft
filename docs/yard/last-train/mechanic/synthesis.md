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

**As built (T4, 2026-12-13).** T4 builds this page in the text game (`yard/games/last-train/`): the plan as data
(`bible/plan.ts`), the forks (`bible/forks.json`), the shared shapes (`mechanics/types.ts`), both tunings, the probe's
cards (`mechanics/train/cards.ts`), the ids (`content/keys.ts`), the two modules and the probe pack. It changed this
page only where the build made a sentence untrue, and where rows LN284 to LN286 ask it to say more. Each changed section
opens with an "As built (T4)" note. No number of a card, a foe or a rule changed. T4's own decisions are in its
architect's report (`run/results/T4/r1/p0/architect.md`, "Decided in this seat").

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
| draft-4 | **A card fires once as it couples**, moved into the whistle. A card with no partner runs for a third of its Play; a big Run reads a partner. Firebox's reading of the car ahead (now Bellows). Ram (now Steer Into It) spends the Block it converts. `scales` never "turns". | Fitted cars as Water's rule: with them only 43% of turns after the train carries a fight differ from doing nothing (LN224). Its idea survives as one rare fitting family (Berths, 8.3). The red line: it highballs by itself in decks with no Heat card. The locomotive's free Heat and the caboose's free kick. Two bills for one Heat. `couple` as a mid-turn action (one M change in core). |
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

**As built (T4).** The run is core's `hooks.afterDraw`, which T4 built for ask `T3-run-after-draw` (`runAfterDraw` in
`yard/packages/core/src/engine/turn.ts`: after rule 13's energy and the turn's draw, before the turn-start triggers and
the first play). Every card's acts are the train's, so the train counts the cards drawn this turn itself: the opening
draw is the hand's size at `afterDraw`, and every other draw is a train act. Ask `T3-drawn-this-turn` is not needed.
The rule under **Again** is fork `chain`'s built arm (12.3, LN285).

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

What holds since 26 December 2026, in the owner's words in the game's own.md:

- A highball puts **one Cinder for every car that ran in it** in the discard pile, and so does whatever else makes one
  without saying "in your hand".
- A Cinder costs **1** to play. By itself it does nothing else, and it is gone for the fight. It can be laid for 1 as a dead car.
- A Cinder in the hand at the whistle burns away, and Daisy loses **2** for each, before the foes act.
- The Cinders she has are the hand's and the discard pile's. What burns them takes the hand's first.
- Asbestos Gloves and a coupled Slingshot each add damage to a Cinder played. The Cinder Pan (`ash_pan`) makes one free and
  its burn cost nothing. No one of the three is enough by itself: a cost becomes a weapon by collecting them.
- Cinders are gone when the fight ends.

### 3.7 Foes on the train (LN219)

**As built (T4 fixer).** A foe's word that names a car by its place (a hit on the rear, front or third car, the hook,
the Devil's reach) takes the car so named as the foes' turn begins. A second hit on "your rear car" after the first
knocked it loose finds no car there and lands on Daisy, so the car bracketed is the car hit. The hook's car and the
reach's car are bracketed too, and the reach says it takes the front car when no car hit last run.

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
this foe; Coupled they go to the weakest foe), Steer Into It (2: Played lose all your Block, deal half again as much; Coupled
lose 5 Block, deal 11: LN141, it spends the Block).

## 5. The risk module, apart from the train (L62)

**As built (T4).** A module's `writes` names its own state and every chassis part it writes through core's verbs, so
the row below lists them (the T3 referee's finding 13). `ash` hears two public events of the train at the whistle:
`highball` (one for each highball this turn, a played Open Her Up's included) and `throw` (the Cinders a card threw).

| | `train` (defining) | `ash` (risk) |
|---|---|---|
| Keeps | flatcars, the car on each, laid cards, Heat, Drag, boarders, hooked cards, this run's tallies | the Cinders it owes the draw pile, the burns it owes Daisy |
| Writes | `["train", "hand", "piles", "energy", "block", "health", "statuses", "arrivals"]` | `["ash", "piles", "health"]` |
| The upside | the highball's run is the train running | none |
| The cost | none | Cinders on the draw pile (`addJunk`, top), a burn (`loseHp`), an exhaust |
| When | after the draw; at the turn's end | hears at the turn's end; bills at the next turn's start |

`ash` is given only its own state. It hears the train's public `highball` event with the cars that ran, and its
`throw`. It never writes a car, Heat, Drag, a flatcar or the order. Runaway Boiler's clause is that card's own text and
is the train's. A Cinder laid as a dead car is a card coupled, which the train does.

Fittings lean into it (B1.4): Bigger Whistle (a highball costs 1), Spark Arrestor (2 fewer Cinders), Asbestos Gloves (a
Cinder burns for 1), Ash Pan (a coupled Cinder makes 2 Heat a run).

## 6. The contract with the engine (the gate's first part)

Read against `docs/yard/harness/X4-contract.md`.

### 6.1 `train`

**As built (T4).** The module is `mechanics/train/index.ts`. Its rules are pure functions of the train's state, its
tuning, the card table, the foe table and a port (`TrainPort`; `mechanics/train/port.ts` is the real one over core's
verbs, and its `ctxOf` gives every member that context), and every
shape is in `mechanics/types.ts`. What changed from this table as T3 wrote it:

- The run is core's `afterDraw` (3.3, 6.3).
- A Berth's card goes on top of the draw pile and couples free after the first draw, so its car runs on turn 1 (6.4,
  LN284).
- A felled Company Town's models are sent off (core `defeatEnemies`) at the train's next call, and the fight ends there
  (LN284; promise 20).
- Every card hands itself to the train: its chassis face is its cost and one `play` operation, and its Played and
  Coupled faces are one act language (`Act`), done by one interpreter (`mechanics/train/acts.ts`).
- `writes` names the chassis parts the train writes (section 5). The module also states `check`, `hub` and
  `hooks.turnStart`. Its counts add LN286's three (12.4).

| Member | Here |
|---|---|
| `id`, `role`, `secondWay`, `writes` | `"train"`, `"defining"`, `false`, `["train", "hand", "piles", "energy", "block", "health", "statuses", "arrivals"]` |
| `check` | the train's data on every card, foe and case (`mech.train`), read at the boundary (`mechanics/train/data.ts`) |
| `init(es, run)` | flatcars from the run state (less the back car while it is taken, plus Long Siding's), Heat 0, Drag 0, no cars; reads the fittings; each Berth's card moves to the top of the draw pile (it orders the pile and changes no card: core `initEncMech`; 6.4) |
| `run` | `init`: 3 flatcars, the back car home, no Berth; `close`: carries the flatcars, and brings the back car home when the Hangman Express is beaten (LN286); `carried`: "train: 5 flatcars", "train: 4 flatcars, the back car taken" |
| `hub` | while a Berth has no card, one offer for each card of the deck that is not junk: "Berth on flatcar 2: Steam Hammer" |
| `hooks.turnStart` | the turn's tallies fresh; the cars the foes' shown intents name |
| `hooks.afterDraw` (core's, built for `T3-run-after-draw`) | on the fight's first turn the Berths' cards in the hand couple free on their flatcars; the cars that hear the third draw hear it; the run of 3.3, through core's verbs (`dealHit`, `addBlock`, the draw); then the foes' state is settled |
| `hooks.turnEnd(es, s, { payload })` | settles the foes' state (a felled Town ends the fight here); couples the laid cards, fires each once, runs the highball if the payload names it and takes its 2 energy, applies Runaway Boiler's clause with `loseHp`, emits `highball` with the cars that ran (one for each highball this turn) and `throw` with the Cinders cards threw |
| `endTurn` | payload `"12@1,17@3"`, `"12@1,17@3:hb"`, `":hb"` or `""` (card uid at flatcar). `menu`: the plain end and the highball end. `problem`: a full flatcar, a card not in hand, too little energy. `name`, `read`. `forecast`: the whistle's fires in order (coupling fires, then the highball's), which are a turn end's own. `search.seeds`: plain, highball, and each hand card alone on each free flatcar. `search.grow`: each hand card on every free flatcar, so a payload grows in every order (HS-a) |
| `canPlay` | refuses a Cinder |
| `beforeBlock(es, s, hit)` | a hit flagged `car:rear`, `car:front`, `car:third`, `car:mine`: `pass` is what Block can take; if the hit was more, the car is knocked loose |
| `enemyOp` | `drag`, `board:rear`, `board:front`, `board:third`, `hook`, `pull` (the Devil's Reach), `town` (the Company Town's one move, 10.2; a model is core's `addEnemy`), each with its words. The Auditor's charge and the Turntable's shuffle are not in the probe |
| `cardOp` | every card's one operation, `{ op: "mech", id: "train", ev: "play", n: 0, target? }`: the train does the card's Played acts (Heat made or spent, a hit, Block, a draw, a car fired, knocked loose or uncoupled, the train's aim, a Cinder burned or thrown) |
| `hitWords` | "on your rear car", "on your front car", "on your third car", "on the car it stands on" |
| `intentHidden` | the Drovers until hit this turn, unless the Headlamp is bolted on |
| `standing` | the coupled cards, which stand in the exhausted pile while coupled |
| `value(es, s)` | the next runs' worth at the leaf's prices over the runs the fight has left; Heat at what the spenders on the train make of it; Drag at the cars it stops. The run after the next draw is past the leaf, so the player sees the train only here |
| `cardText` | both faces at every tier: "Play: ... Couple: ..." |
| `scales` | only a card that grows with a count states it, in the plan's words (12.6). A flat car states nothing. No card states "turns" |
| `progress` | not stated (a share of starting health falls when a model arrives) |
| `counts` | Heat, Drag, free flatcars, repeat fires, cards drawn past the hand, the cards on the hook, the models built, the hardest car's damage last run (12.4) |
| `observe`, `narrate`, `tell` | each flatcar with its card, paint, boarder, the chip of what it will do at its tier and the damage it dealt last run; Heat; Drag; repeat fires this run; cards drawn past the hand this turn; the hook's cards; the Town's models built; "Car 3 fires: 12 damage." |

### 6.2 `ash`

**As built (T4).** The module is `mechanics/ash/index.ts`. Its `writes` names the chassis parts it bills through
(section 5), and it hears the train's `throw` as well as its `highball`. Every member the engine calls runs under the
L62 comparison.

| Member | Here |
|---|---|
| `id`, `role`, `writes` | `"ash"`, `"risk"`, `["ash", "piles", "health"]` |
| `init` | owes nothing |
| `hooks.turnEnd(es, s, { heard })` | records the cars a heard `highball` ran, less the Spark Arrestor's, and the Cinders a heard `throw` names; records the Cinders in the hand |
| `hooks.turnStart(es, s)` | exhausts the Cinders that burned and bills 2 each with `loseHp`; puts the owed Cinders on top of the draw pile |
| `value` | minus the burns owed and what the owed Cinders will cost the next hand |
| `counts` | Cinders (12.4) |

### 6.3 What core lacks

**As built (T4).** T4 built the member after the draw in core: `Mechanic.hooks.afterDraw`, run by `runAfterDraw`,
defining then risk, the risk module's under the L62 comparison (test
`yard/packages/sim/test/contract/after-draw.test.ts`). Ask `T4-after-draw` (to the harness, open) asks for it on the
contract page and in `mechanic.contract`, and for `T3-run-after-draw` to be closed as answered. The train counts its
own draws (3.3), so `T3-drawn-this-turn` is not needed. Until the chart has the two stops' asks, a Pick-up is a pure
rule (`mechanics/train/runstate.ts` `pickUp`) and the trouble mark is the case's data (`mech.train.trouble`).

| Need | Ask | Size | Status |
|---|---|---|---|
| A member after the draw | `T3-run-after-draw` | S | built in core by T4 (`afterDraw`); the harness's page waits on `T4-after-draw` |
| A count of cards drawn this turn (Dining Car, Whistle Stop) | `T3-drawn-this-turn` | S | not needed: the train counts its draws |
| A stop that raises a run count (Pick-up) | `T2-herd-count` | S | filed, open |
| The trouble mark on a fight stop | `T2-trouble-mark` | S | filed, open |

No card aims at a car, the install rides the payload, and the hook lasts the fight: no M change in core. T4's one
change in core is `afterDraw` (S). The verb `T3-lose-for-run` is needed only by fork F6's other arms.

Size: `train` M, `ash` S, client M. The search grows a payload over cards and free flatcars, doubled by the highball
flag.

### 6.4 What T4 checks first in the contract

**As built (T4).** Both are settled. Core's `initEncMech` refuses an `init` that moves a card out of the draw pile, so
the Berth is built in the second form (LN284): `init` puts its card on top of the draw pile, the opening draw brings it
to the hand, and `afterDraw` couples it free on its flatcar before the run, so its car runs on turn 1, as the Berth
13.2 measured did (promise 21). `ash` hears only the whistle's events (`highball` and `throw`); `afterDraw`'s events are
logged and heard by no one.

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
- **Defense into offense** (LN141): Steer Into It spends the Block it converts.

### 8.3 Fittings (L21, L28, B1.4)

**As built (T4).** A Berth's card starts each fight on top of the draw pile and couples free on its flatcar after the
first draw (6.4, LN284). The probe holds the 13 fittings below, the Berth in its three kinds, so 15 relics (12.5).

| Fitting | Bolted on | What it does | Row |
|---|---|---|---|
| Cowbell | locomotive | Your first car fires twice each run | the Works |
| Big Stack | locomotive | Each run, the first car that makes Heat makes 1 more | Firebox |
| Brass Boiler | locomotive | Runaway Boiler's clause counts every 10 Heat | softens a cost |
| Pressure Gauge | locomotive | Each run, if your train holds cars of three paints, gain 1 energy | L28: pays for variety |
| Headlamp | locomotive | Foes in the smoke show their intent | B5.23 |
| Long Siding | caboose | Two more flatcars past the cap; draw 1 fewer card a turn | L21: lifts the cap |
| Swing Coupling | caboose | You may lay a card on a coupled car; the old card goes to your hand | L21: lifts the permanence |
| Flying Switch | caboose | The first card you lay each turn costs nothing | L21: lifts the price |
| **Berth** (three kinds, rare: a boss's or a hard fight's) | a flatcar | When you take it, choose a card. It starts every fight on top of the draw pile and couples free on flatcar 1, 2 or 3 after the first draw | L21: lifts the wait; the train that plays itself is a run's work (LN223) |
| Bigger Whistle | locomotive | A highball costs 1 energy | B1.4: raises the upside |
| Spark Arrestor | locomotive | A highball throws 2 fewer Cinders | B1.4: softens the cost |
| Asbestos Gloves | cab | A Cinder burns for 1 | B1.4 |
| Ash Pan | caboose | A coupled Cinder makes 2 Heat each run | B1.4: the cost becomes fuel |

A Berth keeps a flatcar in every fight and takes a fitting's place: that is its price (LN139).

### 8.4 Statuses, each applied and read (L27)

**As built (T4).** Scalded is not in the probe: its Scalding Jet hits every foe and applies nothing, since the status
needs a behaviour of its own that the probe does not build. A3 adds Scalded with its cards (L27). The probe's statuses
are the other six.

| Status | On | Applied by | Read by |
|---|---|---|---|
| Heat | the boiler | lemon cards | azure cards, Pressure Valve, Runaway Boiler |
| Block | Daisy and the train | brace cards, guard cars | foes' hits on Daisy and on cars; Steer Into It |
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

**As built (T4).** The hook takes the rearmost car, and the player picks the flatcar a card is laid on, so "what is
coupled last" now reads "what stands at the back" (the T3 referee's finding 13). The engine gains Strength for each card
the hook holds (`hangmanStep`), and gives it back when the hook car falls.

Two foes on the next track: the engine and its hook car. The hook car alternates *Hook the rearmost car* and a swing at
the cab. A hooked card hangs on the hook, out of the fight, and its flatcar is free again. The engine hits harder for
each card it holds. Break the hook car and every card on it drops into the discard pile. The train's hits land on the
engine first, so breaking the hook takes played attacks. What stands at the back is what the hook takes: a starter there
is bait, a Dead Man's Switch there fires the whole train, and no card says either (LN238). All hooked cards come back
when the fight ends.

### 10.2 The Company Town (Act 2)

**As built (T4).** The Town's move is one intent whose words say both ways ("builds a model while fewer than 2 stand,
or shells you and your rear car for N"), and it does the one that holds when it acts: core keeps no intent a module
swaps, and its forecast plays the foes' turn on a copy, so the hit shown is the hit that comes. When the Town falls,
the train sends its models off at its next call and the fight ends (LN284; promise 20).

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

**As built (A1).** LN286's three rules, each a promise with its example (22 to 24), are the train's acts on the
chart (`content/map.ts`; `mechanics/train/runstate.ts` `trainHub`): a Pick-up stop, and Buck at Act 1's first switch,
bring one flatcar, and at the cap of eight the riders pay a plain fight's scrip instead (`pickUp`, `pickUpAtCap`); from
the scene The Back Car until the Hangman Express is beaten, the train is a flatcar short (`takeBackCar`, `backCar:
"short"`); The Offer, Act 2's Unknown stop, pays the shop's price for the card's rarity, and the card is gone for the
run (`offerPrice`, `takeOffer`), or the player leaves it and travels on. A Berth's card is chosen between fights in the
cab, the plan's one hub (12.1).

Services are stops on the chart, the same in every act, each at the cost of the stop not taken: Water (heal a third,
or one card a tier), Shop (cards, fittings, a removal, for scrip), Find (two fittings, one taken or both left: LN325),
Pick-up (one more flatcar for the run). The chart is draft-2's section 10.6: eleven rows before the boss, two to four
wide, the cold open on every line, Water before the boss, two Pick-ups and three hard fights an act, a hard fight paying
a fitting.

## 12. The plan (T4 writes this as `bible/plan.ts`)

### 12.1 Modules, growth, archetypes, hub

**As built (T4).** The plan is `yard/games/last-train/bible/plan.ts`. Its `growth` gives each system a phrase. Its hub
is the cab, where a Berth's card is chosen between fights (the module's `hub`); every service is still a stop. LN286's
three counts belong to the train.

- `mechanics`: `{ defining: "train", risk: "ash" }`.
- `growth`: the deck (cards taken, bought and removed, each a better car than a starter), tiers (Water raises a card a
  tier, both faces), the train's length (one flatcar a Pick-up, three to eight), fittings (bolted on the locomotive, the
  caboose or a flatcar).
- `archetypes`: `["firebox", "works", "dining", "ash"]`.
- `hub`: `["the cab"]`. Every service is a stop.
- Core mechanics, by the counts they are made of (`CountDef.mechanic`): **the boiler** (Heat); **the train** (flatcars,
  repeat fires, Drag, the cards on the hook, the models built, the hardest car's damage last run); **the ash**
  (Cinders). Cards drawn past the hand belongs to no core mechanic.
- The risk resource: Cinders.
- The routes and their scalers are section 8.1; the statuses, section 8.4.

### 12.2 The promises, each with the test that proves it

**As built (T4).** The plan's `promises` (`PROMISES` in `bible/plan.ts`; promise N is `PROMISES[N - 1]`) hold 24: the
19 below in the plan's words, and five the late notes placed at T4, LN284's two (20, 21) and LN286's three (22 to 24).
Promise 2 is reworded: a lay rides the end of the turn's payload, so lifting a card off is the screen's and the engine
holds no state for it (the T3 referee's finding 13). The owner's words of promise 14 are `OWNER_WORDS` in
`mechanics/train/cards.ts`, not a file of their own. Each example is a test in `yard/games/last-train/test/` whose title
names "promise N"; each deliberate break is named "break: ... caught by ...".

| # | Promise | T4's test |
|---|---|---|
| 1 | Every card in hand can be played, or laid on any free flatcar, for the same cost and never less than 1. | lay each card of the pack on each free flatcar; a 0-cost card takes 1; Flying Switch's three arms |
| 2 | A laid card is only marked until the whistle: naming it in the end of the turn changes nothing of the fight before the whistle, and an end of the turn without it couples nothing. | the fight before the whistle, with the lay named and without; an end without it couples nothing |
| 3 | At the whistle the laid cards couple and each fires once, in flatcar order. | the example fight's turn 1: Heat 2, then 12 |
| 4 | A coupled card is out of the draw for the fight and back in the deck after it. | section 9's deck of thirteen draws as ten; the next fight starts with thirteen |
| 5 | At each turn's start, after the draw, every coupled car fires once, from flatcar 1 to the last, and a card a car draws lands in this turn's hand. | a recorded order over a four-car train; a draw by a car lands in this turn's hand |
| 6 | A car a boarder stands on does not fire. The rearmost coupled cars, as many as the Drag, do not fire. | plant a boarder; plant Drag 1 and 2 |
| 7 | An activation fires a car at that moment; a card sets a given car firing at most once a run, and a fire made by an activation activates nothing. | two Coupling Rods side by side end; two Double Shifts fire the car before each once; under fork `chain`'s other arm a Double Shift behind a Double Shift adds |
| 8 | Heat stays between turns and costs nothing by itself; a spender with too little Heat spends none. | section 9's Heat by turn; a Steam Hammer with 1 Heat spends none |
| 9 | A highball costs 2 energy, runs the whole train again at the whistle, ignores Drag and clears it. | section 9's turn 3; a highball through Drag 2 runs every car |
| 10 | A highball's Cinders, one for each car that ran in it, are on top of the next draw. A Cinder in the hand at the whistle burns away and costs 2 health at the next turn's start. Cinders are gone when the fight ends. | section 9's turn 4; hold one and read the loss |
| 11 | The ash changes nothing of the train: it bills only through the draw pile, an exhaust and a loss of health. | a highball every turn for ten turns, the train's state compared before and after each `ash` member; a planted `ash` that takes 1 Heat is stopped by the engine's L62 comparison |
| 12 | A hit on a car meets Block; if any of it passes, the car is knocked loose, its card goes to the discard pile, and Daisy takes none of it. | a hit of 8 on a car at Block 8, and at Block 7; under fork `car-hit`'s other arm the car holds |
| 13 | Dead Man's Switch fires every other car when it is knocked loose, hooked or uncoupled. | each of the three ways |
| 14 | Each of the owner's eight does what his words say when coupled, and its Coupled face reads his words. | one example a card; its Coupled face at tier 0 held to `OWNER_WORDS` |
| 15 | No rule fires on an announced turn, and no count on the screen counts down. | the Town's words say both ways; a scan of the pack for a turn number in an intent or a rule |
| 16 | What the whistle will fire is shown before it is blown, and the whistle fires that. | `forecast` on every payload `menu` and `grow` give on section 9's turns, held to what the whistle then fires |
| 17 | Lingering earns nothing: Heat, Cinders, Drag and the cars are gone when the fight ends, and nothing pays for its length. | Heat, Cinders, Drag and cars after a won fight |
| 18 | Every state a foe can drive the train into has an answer the player always holds: Drag, a highball; a boarder, the train's hits; a car lost, its card comes round again; the hook, its car's fall; the Company Town's models, an attack played at the Town. | each planted, a searching player wins from it; no fight reaches the turn cap |
| 19 | A hidden intent shows once its foe is hit this turn. | the Drovers, before and after a hit; the Headlamp shows it |
| 20 | Felling the Company Town ends the fight: its models leave with it. | the Town felled while two models stand |
| 21 | A Berth's card starts each fight on top of the draw pile and couples free on its flatcar after the first draw, so its car runs on turn 1. | a Berth's card on top at the start, coupled after the first draw, fired on turn 1 |
| 22 | A Pick-up brings one flatcar, to the cap of eight; at the cap its riders pay scrip instead. | `pickUp` below the cap and at it |
| 23 | From the scene The Back Car until the Hangman Express is beaten, the train is a flatcar short. | `takeBackCar`, and the Hangman Express's close |
| 24 | The Offer pays the shop's price for the card left on the siding, and the card is gone for the run. | `offerPrice` |

### 12.3 The forks, each with its measure and direction

**As built (T4).** The forks are `yard/games/last-train/bible/forks.json`: twelve, each with its measure, its direction,
its player and its population, and the job T5 runs (`harness/jobs/T5.job.ts`). Each fork has an id; F1 to F7 are the
first seven. LN285 adds six forks built with both arms; F4 is the first of them, so five rows are new. F2's other arm is
two arms, and F3's other arm is the probe's Berth after each boss beaten, the form 13.2 measured. Each built arm is
this table's "Built first" and the default of `mechanics/train/tuning.ts` or `mechanics/ash/tuning.ts`; an arm's `sets`
are content paths, so a fork kept open becomes a variant. Every arm also reports LN280's four numbers on the same fights
and seeds (LN287). The table gives each measure in short; `forks.json` has it in full.

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| F1 `first-fire` | at coupling, inside the whistle | from the next run only | growth of the starter alone in the harness's shape: stays under `routes.line` |
| F2 `highball` | 2 energy and a Cinder a car | 1 energy; or Cinders that stay | highballs a fight between none and one a turn; a highball that does not end the fight is taken on some turns and not most |
| F3 `plays-itself` | nothing starts coupled; Berths are rare fittings | a Berth after each boss beaten | the strict share of fights by act rises from Act 1 to Act 3 and reaches a hard fight or boss in some runs, while the share of later turns that differ from doing nothing stays above three in four |
| F4 `car-hit` (and LN285) | knocked loose if any passes Block | Hold 10 on each car | cars lost and laid again a fight; the cars' share of damage in Alongside fights stays above a fifth |
| F5 `dining-car` | as the owner worded it | draws past the hand | its pick rate and payback turn beside the other jade cars: not picked over every one of them |
| F6 `hook` | for the fight | cards still held when the engine falls are lost for the run; or the flatcar goes too | the share of hooked cards that are starters falls under half, or bait has a price |
| F7 `stacking` | coupling and draw cars as built | a card that pays for the second manipulation (a Whistle Stop added) | health saved by the second use against the first: the second saves more |
| `chain` (LN285) | a fire made by an activation activates nothing | a chain is capped only where it can loop: a car a Coupling Rod fired fires no Coupling Rod | the Works deck's late damage a turn: higher is better, while no fight reaches the turn cap and the strict share still rises by act |
| `flying-switch` (LN285) | the first card laid each turn costs nothing | it takes a flatcar of its own; or it frees a lay only on a turn nothing was played | runs won and health lost with it from the run's start, against no fitting and against Cowbell: its lift is no larger than Cowbell's (LN139) |
| `hopper` (LN285) | Ash Hopper burns one Cinder a run | it burns every Cinder in the hand | the Ash deck's late damage a turn against the same deck with two Rivet Guns for its Ash Hoppers: higher for the Ash deck |
| `armour-plate` (LN285) | Armour Plate as section 4 words it | a Cowcatcher on its flatcar | its Block a fight by trouble mark: more than the Cowcatcher's Alongside and Aboard, and at least half of it Ahead |
| `town` (LN285) | a car's hit stops at its foe's health | it carries on to the next foe in the aim | the Town's fight by a train-only deck with no Semaphore: no fight reaches the turn cap, and that deck can still lose |

Of the first seven, T5 closes all but two.

### 12.4 Every count the screen keeps

**As built (T4).** The train declares eight counts (`mechanics/train/counts.ts`) and the ash one
(`mechanics/ash/index.ts`). LN286's three are added below: the cards on the hook, the models built, and the hardest
car's damage last run, each with its sentence and claims from `counts.ts`. Their last column is what 10.1 to 10.3 say
each fight asks.

Each is a `CountDef` of its module. `raisedBy`, `loweredBy` and `does` are its claims.

| Count (module) | Mechanic | Says | Raised by | Lowered by | Does, and where in the turn | The decision only it asks |
|---|---|---|---|---|---|---|
| **Heat** (`train`) | the boiler | "Coal in the boiler: my shovels put it in, my hammers burn it." | card, turn (cars at the run) | card, turn (spenders at the run) | `hurts` at turn-start (the run's spenders) and at card; `costs` at turn-end (only with a Runaway Boiler) | where makers and spenders stand, and how much to bank |
| **Drag** (`train`) | the train | "How many cars at the back won't fire until I open her up." | turn (foes) | turn (a highball at the whistle; the foe beaten) | `keeps` at turn-start: taken away, the cars it stopped fire and a foe falls sooner; `count` (the Heat and Block those cars make) | when a highball is worth it, and what to lay at the back |
| **Free flatcars** (`train`) | the train | "Room on the train. Every Pick-up brings a flatcar." | turn (a foe knocks a car loose or hooks it), card (Cut Loose); between fights, a Pick-up | turn (the whistle couples what was laid) | `hurts` and `count` at turn-end: taken away, nothing laid couples or fires | which card is worth a flatcar for the whole fight |
| **Repeat fires this run** (`train`) | the train | "How many times my cars went round again." | turn (act-again cars at the run), card | turn (a new run) | `hurts` at turn-start and at card, through Flywheel | where the Works cars go |
| **Cards drawn past the hand** (`train`) | none | "The extra cards my train got me this turn." | turn (crews at the run), card | turn (a new turn) | `hurts` through Whistle Stop, `hand` through Dining Car, at turn-start | what to do with a big hand |
| **Cards on the hook** (`train`, on the hook car) | the train | "The cars the Hangman's hook took: each one makes his engine hit harder." | foes | turn, card (the hook car falls) | `costs` at the foes' turn | what to leave at the back as bait, and when to break the hook |
| **Models built** (`train`, on the Town) | the train | "How many models the Town has built: each one is bigger than the last." | foes | none | `costs` at the foes' turn | scrap this model and meet a worse one, or leave two standing and go for the Town |
| **The hardest car's damage last run** (`train`) | the train | "What my hardest-hitting car did last run: the Devil reaches for that one." | turn (the run) | turn (the next run) | `spurs` at the foes' turn | which car to let hit hardest |
| **Cinders** (`ash`) | the ash | "Ash from running flat out. It clogs my next hand and burns me." | turn (a highball's bill at the next start) | card (an ash card burns it; laying it), turn (it burns away at the whistle) | `hand` at turn-start; `costs` at turn-start, a turn after it is held | whether this run is worth my next hand |

T4 reads each claim by play (`sim counts`) and corrects a claim play does not show; the claims above are this stage's reading of the rules. The two tallies are drawn on the cars that read them, not as standing gauges. Energy, Block and health are the
chassis's. The herd has no count of its own in a fight: it is the flatcars, with its riders drawn on them. Heat and
Drag never do one job: Heat is what the train makes, Drag what the line takes from it (LN174). No count pays only at
a far number: every spender pays at 2 Heat, Drag bites at 1, a Cinder bites the turn it is drawn.

### 12.5 What a check counts

**As built (T4).** The Devil Himself and his fight are in the probe, so it holds the owner's three bosses (LN220) and
every act a foe does on the train, Reach included (LN219): 16 enemies and 14 encounters over three acts. The Berth
counts as three fittings. Scalded is not in the probe (8.4). The promises are 24 (12.2) and the forks 12 (12.3). The
ids are `yard/games/last-train/content/keys.ts`. The plan's `counts` (`bible/plan.ts`) hold these, with 9 scalers
(12.6), and `test/plan.test.ts` holds them equal to the pack's.

The probe pack T4 writes. The game's pool, fittings and encounters are A3's and A4's; the target is `content.counts` in
`yard/harness/targets.ts`.

| Count | In T4's pack |
|---|---|
| cards | 30 kinds (2 starters, the owner's 8, 20 of the sample) and the Cinder |
| fittings | 15: the 13 of 8.3, the Berth in its three kinds |
| enemies | 16: three of each trouble mark (one of each in each act), the Brand Inspector, the Drovers, the Hangman's engine and hook car, the Company Town and its model, the Devil Himself |
| encounters | 14: a plain fight of each mark in each act, two hard fights (the Brand Inspector in Act 1, the Drovers in Act 3), the Hangman Express, the Company Town, the Devil Himself |
| statuses | 6 (8.4, but Scalded) |
| growth systems | 4 |
| routes | 4 |
| promises | 24 |
| forks | 12 |

### 12.6 `scalesSaid`: how a card's words say each count

**As built (T4).** The keys are the words `scales` states (`SCALE_COUNTS` in `mechanics/types.ts`), with no module's
name before them, and the train's `scales` states all seven. "Your Heat" covers Runaway Boiler's double: doubling grows
with the Heat held, and a card whose words say a count states it (B5.24-scales-said). A card that burns one Cinder or
loses a fixed 5 Block grows with nothing, so only "every Cinder" and "all your Block" are said. Nine cards state a
count: Runaway Boiler, Firebox Blast, Bellows, Flywheel, Whistle Stop, Armour Plate, Ash Hopper, Spark Shower and Steer Into It.

| The count `scales` names | The words on a card |
|---|---|
| `your Heat` | "spend all your Heat", "spend half your Heat", "double your Heat" |
| `Heat the car ahead made this run` | "if the car ahead of it made Heat this run" |
| `repeat fires` | "for each repeat fire" |
| `cards drawn this turn past your hand` | "for each card drawn this turn past your hand" |
| `cars a foe's intent names` | "for each car a foe's intent names" |
| `Cinders in your hand` | "for each Cinder in your hand", "burn every Cinder in your hand" |
| `your Block` | "lose all your Block" |

A card that spends a fixed 2 Heat grows with nothing and states nothing.

### 12.7 What T4 builds first

**As built (T4).** T4 wrote the plan, the forks, the shared shapes, both tunings and the probe's cards first, then built
the rest in ten units over them (the architect's report). `T3-run-after-draw` was built in core, so nothing stood in for
it.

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

- Section 4's rules on the whole sample, Dead Man's Switch's new Played face, Semaphore, Steer Into It, the Berth as a choice
  (the probe couples the run's best card), Flying Switch, Swing Coupling.
- A car knocked loose past Block (it plays Hold 10), coupling at a cost of at least 1 for a 0-cost card, the Town
  building on a state, trouble letting go when beaten, the Auditor and the Turntable.
- Hidden intent. A shop, a removal, a person's drafting.
- Its foes are placeholders: a win rate is theirs, and only the comparisons are this document's. Confirm seeds were
  not run for the joined rules.

## 14. Decisions an owner could have been asked

**As built (T4).** Decisions 9 and 10 stand as built. Coupling Rod's Coupled face swaps the cars either side of it and
fires both, and its Played face swaps the front and rear cars; "destroyed" is a car leaving by any of the three ways;
no card aims at a car. The train's aim is a rule a card changes: a played Semaphore aims the train's hits at its foe
while that foe stands, and a coupled one at the weakest foe. Decision 1 has no tuning switch: the run is the train's
`afterDraw`, and to overrule it the train runs in `hooks.turnStart` or `hooks.turnEnd`. Decisions 2 to 8 keep their
switches; their forks have the ids of 12.3. T4's own decisions are in its architect's report.

| # | Decided | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The train runs at the turn's start, after the draw | at the whistle | 13.3: at the whistle the train plays 20.5% of fights against 6.6% | name the point; the train's `afterDraw` |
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

**As built (T4).** Item 7: `T3-run-after-draw` is built in core, and `T3-drawn-this-turn` is not needed (6.3). Item 8:
the Berth is built in 6.4's second form (LN284).

1. **Payoffs clear the growth line with no partner in the joined sample** (13.1), and three random cards clear it in
   11 of 24 hands. Section 4's rules are unmeasured. Waits on the harness's answer to `T1-train-growth-reading`.
2. **The train that plays itself does not rise by act and never reaches an Act 3 hard fight or boss** (13.2). Fork F3.
3. **Waiting is cheap in Acts 1 and 2** (13.3). `fights.safe-wait` at T5; the foes' ramp is A3's.
4. **Knocking a car loose past Block is unmeasured on these rules.** Fork F4.
5. **Stacking deck manipulation is unmeasured on these rules** (L26). Fork F7.
6. **Dining Car as worded is a plain energy car.** Fork F5.
7. **Two asks of core are open**: `T2-herd-count`, `T2-trouble-mark`. The harness's contract page and gate do not yet
   name `afterDraw` (`T4-after-draw`).
8. **A Berth is built in 6.4's second form**: its card on top of the draw pile, coupled free after the first draw.
9. **Act 3's trouble marks** wait on `T3-act3-marks`.
