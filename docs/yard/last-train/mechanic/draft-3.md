# The steam line: draft-3 of last-train's mechanic

Stage T3 (mechanic), round 1, seat draft-3, 2026-12-13. A blind draft: it has not seen the other drafts. The game is
*The Last Train Out of Hell* (`last-train`). It builds on the story's synthesis (`docs/yard/last-train/story/synthesis.md`,
"the story") and the style's packet (`docs/yard/last-train/style/packet-night-line.md`, "the packet"), and changes
nothing in either. The research is `docs/yard/last-train/research/research.md` ("the research") and its engine account
`engine-costs.md`.

Every number of a card, a foe or a rule here is a draft number, set so the simulation's players spread. No target's
number is written here: the simulation reads them from `yard/harness/targets.ts` at run time. The simulation lives in this
seat's scratch folder (`pnpm yard stage scratch T3 --game last-train --round r1 --part p0 --seat draft-3` prints it):
`sim.py` (the rules, the players, every reading), `runall.sh` (every reading, each job under one slot of the yard's
worker lock through `lease.ts`), and the results in `out-dev/` and `out-confirm/`.

## On one page

- **What is scarce in a turn:** Heat, because one fire pays for everything: the train takes its Heat first, car by car
  from the locomotive back, and the hand lives on what the train leaves.
- **The turn.** The scald from last turn lands. Then the train runs: the firebox adds 3 Heat, and each car, from the
  locomotive to the caboose, pays its card's cost in Heat and acts. A car that finds the boiler short stays cold this
  turn. Then you draw five and play cards from the Heat that is left. To end the turn you couple cards from your hand
  into the train (1 Heat each, into any place) and set the mark, the foe the cars shoot at. Then the foes act, on Daisy
  and on the cars.
- **Play or couple (LN214).** Every card does one thing. Played, it does it once, now. Coupled, it stands in a car for
  the rest of the fight and does it every turn, as the train passes it, for the same Heat. A coupled card leaves the
  draw for the fight (LN218), so the hand is drawn from what is left.
- **The price of a car** is its Heat every turn, before your hand sees any. A train that eats more than the firebox
  and its makers give has cold cars at the back and an empty hand. This answers the research's open question: no
  maker charged only a free slot for a piece that stays (research finding 2).
- **Heat left at the end of your turn scalds you**: 1 health next turn for every 5 Heat (the owner's Runaway Boiler
  rule, made the boiler's law). This is the risk module, *Scald*.
- **Foes act on the train (LN219).** Each fight's trouble is Ahead (it derails the front car), Alongside (it hits Daisy
  and the rear) or Aboard (it boards a car, which is cold while it stands there). A hit aimed at a car meets your Block
  like any hit. If any of it gets past, Daisy takes it and the car is knocked loose: its card goes back to the discard
  pile.
- **Two core mechanics (LN177):** **Heat** (made, banked, doubled, spent) and **the line** (cars that act on other
  cars: again, swapped, on loss, by place). The sample pool puts 9 of 27 cards on Heat and 10 on the line, 18 on one
  or both.
- **Three routes (L25)**, each a scaler that needs its partners: **the Boiler** (Blow Off reads the Heat it spends:
  Coal Shovel, Runaway Boiler, Stoke), **the Shift** (Piston grows with each time it acts in a turn: two Double Shifts
  and a Coal Shovel) and **the Long Train** (Express reads the cars ahead of it: Dining Car, Tender, Double Shift).
- **Four growth systems that multiply (L9):** the deck (what the cars are), the herd (the engine pulls one more car for
  every two head aboard), fittings bolted on the engine, and Water's better cards. Damage a turn is about Heat a run ×
  damage per Heat × fires per car, and each system raises a different factor.
- **What the simulation says** (section 14). Over the same fights the random player wins few, the greedy and the
  searching players most. The searching player beats the Act 1 boss in 30 of 30 dev fights with an Act 1 deck. In
  whole runs the train reaches the state where an empty turn still wins in about a quarter of fights, mostly late in
  them: only 25 of 474 dev run fights (15 of 341 confirm) reach it by their second turn. Once there, the searching
  player still plays something on 83% of later turns (94% confirm) (LN280). The Boiler and the Long Train clear the
  growth line only with their partners; the Shift falls under it (section 17).

## 1. What is scarce, in one sentence

What is scarce in a turn is Heat, because one fire pays for everything: the train takes its Heat first, car by car
from the locomotive back, and the hand lives on what the train leaves.

The reference's turn spends energy on a hand against shown intents. Here the train has already spent before the hand
is seen. Each car is a card you have played in advance, every turn, for good. That is the decision LN214 asks for:
coupling a card means "I will pay for this every turn from now on, before anything else." A coupled maker (Coal Shovel)
pays its way and lifts every later turn. A coupled spender (Steam Hammer) is worth its Heat only if the boiler has Heat
to spare. A coupled starter card (Kick) is a Kick you play every turn whether you want to or not.

It is the story's line, "Keep the boiler hot, pick up damned souls, and don't stop for anything" (LN213), as the turn.
The boiler is the one resource. The damned are the train's pull (section 6). Not stopping is the run: the train fires
every turn whatever the hand does, and the Devil's last move is a hand on the brake (section 10.4).

## 2. The rules, as a player reads them

### 2.1 The train

- **The locomotive** heads the train at the left, with Daisy on the footplate (the packet). It holds the **firebox**,
  which adds **3 Heat** as each run starts.
- **Cars.** Behind the tender come the cars, one coupled card each, in firing order: car 1 nearest the locomotive.
  The engine **pulls 3 cars**, and one more for every **2 head aboard** (the herd, section 6). A fitting can add one.
- **The caboose** is the last car. It holds no card. Buck rides in it from Act 1's first switch, with the herd on the
  roofs (the story's section 13). It is never coupled, hooked or knocked loose.

### 2.2 Heat, the one cost

- Every card has a cost in Heat, 0 to 2 in the sample. There is no energy.
- Heat stays in the boiler from turn to turn.
- Played cards pay from the boiler. Cars pay from the boiler as the train passes them. Couplings pay 1 each.

### 2.3 A turn, in order

1. Your Block goes, as in the reference (unless Boiler Plate holds half of it).
2. **The scald lands:** you lose the health the boiler's Scald says (2.7), and the Scald goes to 0.
3. **The run.** The firebox adds 3 Heat. Then each car in order, from car 1 to the last, pays its card's cost and
   acts (2.5). Each car that deals damage hits the mark (2.6).
4. You draw 5. The foes show what they will do next (after the run, so the run's damage is already in).
5. You play cards, in any order, each for its Heat.
6. **End the turn** by naming the couplings and the mark. Each coupling costs 1 Heat. The card goes into the place you
   name: in front of any car, between two cars, or last.
7. The boiler counts the Heat left: 1 Scald for every 5. Your hand is discarded.
8. The foes act (2.8).

### 2.4 Play or couple

- **Played**, a card does its words once, now, and goes to the discard pile.
- **Coupled**, a card does nothing this turn. From the next run it does its words each turn, in its car's place, as
  long as it can pay. It stays out of the draw until the fight ends (LN218): the exhausted pile, marked standing.
- A card whose words begin "Whenever" or "When" is a **standing rule**. Played, it holds for the rest of the turn.
  Coupled, it holds for each turn whose run paid it.
- A card that names "the car ahead of this one" reads the rearmost car when it is played from the hand. Played, it
  stands for a moment behind the rearmost car.
- Nothing ever uncouples a car on purpose. A car goes only when a foe knocks it loose or hooks it.

### 2.5 The run

- Each car **pays its card's cost** in Heat as the train passes it, plus 1 for each brand on it (2.8). If the boiler
  is short, the car is **cold**: it does nothing this turn. The train goes on to the next car.
- A boarded car (a foe stands on it) is cold. A derailed car (the front car, after a foe Ahead lifted the rail) is cold
  for one run.
- **"Activate" means the car pays again and acts again.** Double Shift, Coupling Rod, Flywheel, Open Her Up and Dead
  Man's Switch each make other cars act again, and each of those pays its Heat again. So one boiler throttles every
  multiplier, and act-again grows with Heat, never by itself (Q-order-4).
- Heat made by a car is in the boiler at once, for the cars behind it. A spender ahead of its maker finds the boiler
  short: makers go in front.

### 2.6 The mark

- The mark is the foe the cars shoot at. You set it as the turn ends. If it falls, the cars shoot at the next foe
  standing.
- Played cards still choose their own target.
- The mark is one decision a turn, even when the engine runs by itself (LN224). In the Hangman fight it is the choice
  between the Express and its crane (section 10.4).

### 2.7 Scald, the risk

- At the end of your turn the boiler counts its Heat: **1 Scald for every 5** (the owner's Runaway Boiler rule, built as
  given: 2026-12-13, LN217).
- Blow Off also scalds you: 1 for every 5 Heat it spends.
- At the start of your next turn, before the run, you lose 1 health for each Scald, and it goes to 0.
- The gauge shows the Scald due while you play, so the cost of keeping Heat is seen before the turn ends.

### 2.8 Foes and the train

Every fight's trouble comes from one place, and the chart shows which before the stop is chosen (the story's marks).

| Mark | Where it stands (the packet) | What it does to the train | What answers it |
|---|---|---|---|
| **Ahead** | on the line past the cowcatcher, facing the train | **Derail:** the front car is cold next run, and a hit on Daisy. Lifted rails and burning ties. | a cheap car in front; killing it first |
| **Alongside** | on the open ground, or the next track | hits on Daisy, and on the rearmost or the costliest car | Block |
| **Aboard** | on a car's roof | **Board:** it stands on a car, which is cold while it stands; then it knocks that car loose | the mark on it; Chain the Couplings |

- **A hit on a car** is shown on the intent with lemon brackets round the car (the packet). It meets Block like any
  hit. What passes is Daisy's. **If any passes, the car is knocked loose:** it is uncoupled, the train closes up, and
  its card goes to the discard pile, to be drawn and coupled again (Q-genre-4). So the train is never armour: it is one
  more thing to cover.
- **Brand** (the Brand Crew, the Brand Inspector): a car carries the Boss's mark for the fight and pays 1 more Heat each
  run.
- **Hook** (the Hangman Express only): a hit on the rearmost car. If any passes Block, the car is lifted onto the
  Express's crane, out of the fight. Section 10.4 says how it comes back, or does not.
- **Tax** (the Auditor, "Every car's a charge"): each car pays 1 more next run.
- **Reverse** (the Turntable): the order of the cars turns end to end.
- **Build** (the Company Town): a new model arrives, stronger than the last built this fight.
- **Brake** (the Devil): section 10.4.
- **Every foe's hits grow by its own step each time it acts** (1 a time for most; 2 for the burning ties). No count
  is shown and no turn is named (L75); a fight held open costs more each turn (LN180).

### 2.9 The end of a fight

- The fight is won when every foe is down, or the boss is (his crane and his models go with him).
- Every coupled card goes back to the deck. A card on the Hangman's hook at the fight's end is gone for the run.
- Scald still due when the fight is won is not paid.
- Lingering earns nothing: the fight pays the same however long it takes (L76).

### 2.10 Every count the fight shows (LN172, LN174)

| Count | Where | What raises it | What spends it | What it does | What a player says of it | The decision only it asks |
|---|---|---|---|---|---|---|
| **Heat** | the boiler gauge, by the cab | the firebox (3 a run), maker cars and cards | every card played, every car that acts, every coupling | pays for everything | "The train eats first, and I get what's left." | what to buy this turn, by hand or by car |
| **Scald due** | the gauge's red needle | Heat left at your turn's end (1 for 5); Blow Off | nothing: it lands next turn | health lost as your turn starts | "Leave 5 Heat in the boiler and it burns you for 1." | how much Heat to keep for the next run |
| **Health, Block** | Daisy's plate | as the reference | as the reference | as the reference | | |
| **Car place** | a number under each car | where you coupled it | never | its turn in the run | "Car 1 fires first." | where a new car goes |
| **Car chip** | over each car | its card | | what it will do when the train reaches it, and its Heat; a ring on the next to fire | "That one will shoot for 12 if there's 2 Heat left when it's its turn." | none: it is the forecast |
| **Brand** | a mark on a car | brand crews | never, this fight | +1 Heat for that car | "Branded cars cost one more." | which car to protect |
| **Herd** | the run line, and figures on the roofs | Pick-up stops (run) | never | one more car pulled for every 2 | "Two more cows and the engine pulls another car." | whether a Pick-up is worth a fight's pay |

Heat and Scald are one boiler read twice, and they ask different things. Heat asks what to spend. Scald asks what to
keep. A Heat count that paid only at a far number would do nothing a player sees. Heat pays every turn, at every number.

### 2.11 No safe place to wait, and no fight a person cannot leave (LN180, LN154)

- **What a wait costs.** Every foe's hits grow each time it acts. Cars build Heat but end nothing: a player who couples
  and blocks for four turns takes more each turn. In the simulation the waiter (Block, Heat and harmless cars only, for
  the harness's `wait.turns` turns, then the searching player) loses more health per waited turn than the plain player
  in every plain and hard tier and at the Hangman Express, on both seed pools: the middle fight's extra is 3.3 to
  11.0 health a turn (section 14.6). In the Act 3 plain fights the waiter wins 6 of 30 where the plain player wins 29.
  Two boss cells read no cost in the middle fight; the Devil's is a fault (section 17).
- **Kept Heat** costs health too (Scald), so a boiler banked for a big run is paid for as it waits.
- **No foe undoes the train every turn without an answer the player holds.** A boarded car frees when its boarder falls.
  A derailed car is cold for one run only. A branded car still fires if the Heat is there. Chain the Couplings and
  Block save any car from a hit. The Hangman's hook returns its cars when the crane falls. The Devil's brake is lifted
  by hitting him (10.4). Every fight in the simulation ended inside the turn cap: no timeouts in 810 player fights.

## 3. The core mechanics and their shares (LN177)

Two core mechanics. The install verb is on every card and is no count (research section 5).

| Mechanic | Its count | Makers | Payers (need it, grow with it) | Multipliers | Converters, cash-in |
|---|---|---|---|---|---|
| **Heat** | Heat in the boiler | Coal Shovel (fixed 2), Stoke (2 and a card), Tender (1 and a card), Dining Car (on the third card drawn), Mixed Freight (one for each job among your cars) | Steam Hammer (12 for 2), Pressure Hammer (reads your Heat) | Runaway Boiler (doubles) | Blow Off (spends all, 2 damage each, and scalds) |
| **The line** | each car's place and the times it acts | Coupling Rod and Open Her Up (they make acts) | Piston (grows with its own acts), Express (grows with the cars ahead), Salvage Crew (draws on each car's damage), Mixed Freight (reads the jobs of your cars) | Double Shift (the car ahead again), Flywheel (the two ahead again), Open Her Up (every other car again) | Dead Man's Switch (every other car, when it is knocked loose); Chain the Couplings (keeps the line whole) |

Shares in the sample pool of 27 cards, by the roles of `docs/yard/research/reference-mechanic-share.md` (`sim.py
share`): Heat 9 cards (33%), the line 10 (37%), one or both 18 (67%). Each is above that file's floors (5 cards and
6.7% strict, 12% wide; together 14.7% strict and 24% wide). Heat is the Defect's shape (one count most cards touch).
The line is the Silent's shivs, which sit on counts many cards already read: here, any car's act. Relics: section 7.4
names 4 fittings on Heat and 3 on the line, at least one of each the game's own; A3 holds the floor of three.

Each maker has its own shape, as the Silent's poison makers do: a fixed lump (Coal Shovel), Heat with a card (Stoke,
Tender), Heat on a draw (Dining Car), Heat from variety (Mixed Freight), and Heat doubled (Runaway Boiler). Each payer
reads it a different way: spent fixed (Steam Hammer), read and kept (Pressure Hammer), spent whole (Blow Off).

## 4. The cards

Cost is Heat. **Job** is the car's paint in the packet: lemon makes Heat, azure strikes, jade brings cards, bone works
the train. Guard cards need a fifth paint, which is T6's to pick (section 16). Rarity is a draft's.

| Card | Cost | Words (played once; coupled, every run) | Job | Rarity | Mechanic |
|---|---|---|---|---|---|
| Kick | 1 | Deal 6. | azure | starter ×5 | |
| Brace | 1 | Gain 5 Block. | guard | starter ×5 | |
| Coal Shovel | 1 | Gain 2 Heat. | lemon | common | Heat: makes |
| Steam Hammer | 2 | Deal 12. | azure | common | Heat: pays |
| Salvage Crew | 1 | Whenever a car deals damage, draw a card. | jade | common | line: pays |
| Double Shift | 0 | Activate the car ahead of this one again. | bone | uncommon | line: multiplies |
| Dead Man's Switch | 0 | When this car is knocked loose, activate every other car. | bone | uncommon | line: cash-in |
| Runaway Boiler | 1 | Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn. | lemon | uncommon | Heat: multiplies |
| Dining Car | 0 | Whenever you draw your third card this turn, gain 1 Heat. | jade | common | Heat: makes |
| Coupling Rod | 1 | Swap the cars either side of this one. Activate both. | bone | uncommon | line: makes acts |
| Stoke | 1 | Gain 2 Heat. Draw a card. | lemon | common | Heat: makes |
| Tender | 0 | Gain 1 Heat. Draw a card. | jade | common | Heat: makes |
| Ballast | 1 | Gain 8 Block. | guard | common | |
| Spike Maul | 1 | Deal 9. | azure | common | |
| Cinder Spray | 1 | Deal 5 to every foe. | azure | common | |
| Waybill | 1 | Draw 2. | jade | common | |
| Chain the Couplings | 1 | Gain 6 Block. No car is knocked loose this turn. | guard | common | line |
| Mixed Freight | 2 | Gain 1 Heat for each different job among your cars. | lemon | uncommon | Heat, line (L28) |
| Blow Off | 0 | Spend all your Heat. Deal 2 for each. The steam scalds you: 1 for every 5 spent. | azure | uncommon | Heat: converts |
| Pressure Hammer | 1 | Deal damage equal to your Heat. | azure | uncommon | Heat: pays |
| Piston | 1 | Deal 4, and 4 more for each time it has already acted this turn. | azure | uncommon | line: pays |
| Express | 1 | Deal 2 for each car ahead of this one. | azure | uncommon | line: pays |
| Rhythm | 1 | Deal 5 for each other card you played this turn. | azure | uncommon | (hand) |
| Cowcatcher | 1 | Deal damage equal to your Block. | azure | uncommon | (LN141) |
| Boiler Plate | 1 | While this stands, keep half your Block at the start of your turn. | guard | uncommon | |
| Flywheel | 1 | Activate the two cars ahead of this one again. | bone | rare | line: multiplies |
| Open Her Up | 2 | Activate every other car again. | bone | rare | line: makes acts |

**The owner's examples, built as given.** LN216's three cards and LN217's five are in the table with the owner's words
and numbers (2026-12-13, LN216 and LN217, dated in `sim.py`). Four things were added that the owner left open, and one
word moved:

- **Their costs.** The owner gave none. Steam Hammer's "Spend 2 Heat" is its cost.
- **Coal Shovel costs 1, and it is not in the starter.** At 0 it is free Heat every turn for one coupling. In the
  starter it made the starter's own train grow (1.52 on the routes' reading, against 0.55 without it). Alone, its cost
  moved random filler from 25% to 21% of hands clearing the line (24 hands); with Mixed Freight at 2 and Open Her Up no
  longer firing itself, 10% (section 14.3). The owner's "Generate 2 Heat" is kept.
- **Coupling Rod** swaps the cars on either side of its own car. Played, it swaps the two rearmost. A swap is the
  owner's free act made a card's act (research section 2.4: no priced swap exists anywhere).
- **Dining Car's "energy" is Heat**, the game's one cost. Its number, 1, is the owner's.
- **Runaway Boiler's second sentence is the boiler's law for every turn**, not only this card's (2.7). The card keeps
  the words, so the rule is read where it bites hardest.
- **Dead Man's Switch played** does nothing: it is never a car that is knocked loose. Its use is as a car. A loose
  card's played face is open for A3 (section 16).

**Both uses stay live (Q-genre-1).** A card is worth coupling when it is needed every turn and the boiler can feed it:
makers, standing rules, the line's cards. A card is worth playing when it is wanted once or when the boiler is short:
Block before a big hit, a burst, a draw. Salvage Crew, Dining Car and Dead Man's Switch lean to coupling; Rhythm,
Blow Off as a finisher, Chain the Couplings and Waybill lean to the hand. Starter cards make poor cars (Q-growth-2):
a Kick car spends the Heat that would have played a Kick (section 14.5).

## 5. The risk module: Scald (L62)

- **Its state:** the Scald due, a whole number.
- **Its turn end:** it hears the defining module's events of the turn end: the boiler's Heat left (an event the train
  module emits) and Blow Off's steam. Scald = Heat left ÷ 5, rounded down, plus Blow Off's share.
- **Its turn start** (before the defining module's, by the contract's order): Daisy loses that much health through
  core's `loseHp`, and Scald is 0.
- **What it never does.** It writes no Heat, no car and no part of the train module's state. Its bill is health on the
  next turn, so it never takes progress made on the defining mechanic (L62). Under the contract's comparison of the
  defining module's state, nothing it runs can change it.
- **Its relics (B1.4):** Safety Valve softens it (1 Scald for every 8 Heat, not 5). Steam Whistle raises its upside
  (when the boiler scalds you, every foe takes three times as much). A player who finds both banks Heat on purpose.
- **Its value at the leaf:** minus the Scald due, in health.

## 6. Growth systems that multiply (L9)

Damage a turn is about **Heat a run × damage per Heat × acts per car**. Each growth system raises a different factor,
so they multiply rather than add.

| System | How it grows in a run | What it raises | Where it is bought |
|---|---|---|---|
| **The deck** | a card a fight, the Cash Cow's, the Find's car | damage per Heat (better cards) and Heat a run (makers) | rewards, Shop, Find |
| **The herd** | Buck at Act 1's first switch, Bright at Act 2's close, and each Pick-up | **the pull**: one more car for every 2 head (3 at the start) | Pick-up stops, at the cost of a fight's pay, a rest or a trade |
| **Fittings** | Hard fights, Finds, bosses, the Shop | rules: the firebox (+1 Heat a run), the pull (+1 car), Scald, the line | Hard fights pay one; Find stops |
| **Water's better cards** | one card a Water stop, in place of the rest | a card's numbers at the next tier | Water stops |

**The herd, with its count asked for** (`T2-herd-count`, filed by T2). No head aboard is lost in a fight. If the ask is
declined, the pull grows by fittings and the herd is drawn on the train and counted nowhere.

**Why they multiply.** A longer pull is worth nothing without cards worth coupling and Heat to feed them. A fitting
that adds Heat is worth more with more cars to spend it. A better Steam Hammer is worth more as a car, where it fires
every turn, than in the hand. Upgrades and pull are each worth little alone. In the full/half reading (14.4), the
same deck with no train costs 1.8 to 6 times the health it costs with half the cars built.

## 7. Archetypes and their routes (L25, P1, LN137)

### 7.1 The three routes

Each route is a scaler (an effect that grows with a count the game keeps) and the partners that feed it.

| Route | Scaler, and the count it grows with | Its partners | How it is arranged | Its height, once arranged | Its own steep cost (P1) |
|---|---|---|---|---|---|
| **The Boiler** | Blow Off: the Heat in the boiler when it acts | Coal Shovel, Runaway Boiler, Stoke | makers in front, Runaway Boiler behind them, Blow Off last, so it sweeps what the train left | the whole boiler doubled and blown off every turn | Blow Off scalds for what it spends; the hand gets no Heat behind a Blow Off car |
| **The Shift** | Piston: the times it has acted this turn | Double Shift ×2, Coal Shovel | Piston, then each Double Shift directly behind the car before it; a maker in front to pay each act | a Piston acting four or five times: 4, 8, 12, 16 | every act pays again: the chain eats the boiler, and the hand starves |
| **The Long Train** | Express: the cars ahead of it | Dining Car, Tender, Double Shift | cheap cars in front, Express last, Double Shift behind it | the longest train the herd lets you pull, read whole | a long train is a big target: every car is one more hit to cover |

**Each route has more than one decision, and something to decide late (LN137).** The Boiler decides each turn how much
Heat to bank against the scald. The Shift decides where each Double Shift goes, and when a car hit on the Piston must
be blocked. The Long Train decides which cheap cars to keep and when to save a car from a hit. Every route still sets
the mark, and every route still plays its hand (section 14.4: 83% and 94% of the turns after an empty turn would
win).

**Routes multiply.** Each act of the Shift pays Heat, so the Boiler feeds the Shift. Each car the herd adds is one
more for the Express, one more for Double Shift to stand behind, and one more for Mixed Freight to count. Salvage Crew
turns the Shift's acts into cards.

### 7.2 What the simulation read (section 14.3)

Read in the harness's own shape: a long fight with every health ×`routes.stress`, the damage a turn in the late window
against the starter's early window (`routes.windows`), the line `routes.line`, all read from `targets.ts`.

| Reading (dev / confirm, 12 fights an arm) | Boiler | Shift | Long Train |
|---|---|---|---|
| The starter and the scaler | 0.70 / 0.70 | 0.70 / 0.70 | 0.70 / 0.70 |
| The starter and three copies | 0.96 / 0.98 | 0.96 / 0.98 | 0.96 / 0.98 |
| With its partners | **3.23 / 3.47, clears** | 2.48 / 2.22, under | **3.13 / 3.26, clears** |
| Among 48 random hands of three: share that clear | 10% / 10% | 10% / 10% | 17% / 21% |
| Filler alone (no scaler), the same 48 hands | 10% / 10% | 10% / 10% | 10% / 10% |

The starter alone reads 0.65: the starter's own train does not grow. No scaler clears alone or with three copies.
Among random hands the Boiler and the Shift clear no more often than the filler does without them: each asks for its
partners. The Long Train clears a little more often (21% on confirm, at `bold.spike-proved`'s line), because any free
car feeds Express.
The Shift sits under the line (2.48 dev, 2.22 confirm). Its theory: three acts of Piston take the firebox's
whole 3 Heat. The named fix is a Piston of 5 a step, or a Shift partner that makes Heat.

**Routes tried and dropped, as data (LN85, LN86).**

- **The hand (Rhythm, 5 for each other card played this turn)** read 1.0 to 2.2 with three partner sets. Theory: the
  hand is Heat-starved once the train eats first, and a thinned deck draws Rhythm no more often. Rhythm stays in the
  pool as an active card for the hand (LN224), not as a route.
- **Iron (Cowcatcher deals your Block, Boiler Plate keeps half)** read 1.45 to 1.66 with partners, and 0.85 to 1.58 with
  the cars coupled by hand from turn 1. Theory: a Block car, a Plate and a Cowcatcher take the firebox's whole 3 Heat
  for 8 Block and 8 damage, and costliest-car hits knock the Cowcatcher loose. It stays as a lean (LN141's
  defense-into-offense card, kept below the line on purpose).

### 7.3 Who wins with which player (LN90)

The searching player makes the plain plays. In the example fight (section 9) it couples a cheap car at the back to
take a hit meant for a better one, couples a spender in front of another so the next run is lethal, and plays Double
Shift from the hand on the rearmost car. Two fixes made it play so, each read again on the routes: Heat priced at what
the hand would buy with it (2.5 health a Heat for the first 5), and the train priced by projecting one run on a copy
(section 11.1's `value`). Before the Heat price it coupled spenders that left its hand with no Heat after the run on
five of nine turns of a traced fight; before a car could go into any place, it read the Shift at 1.43.

### 7.4 Fittings (L21, B1.4, L28)

| Fitting | Does | Row |
|---|---|---|
| Big Firebox | the firebox adds 1 more Heat | Heat |
| Drawbar | the engine pulls 1 more car | the line |
| Plow | at the end of each run, 4 damage to the mark | |
| Safety Valve | 1 Scald for every 8 Heat, not 5 | B1.4: softens the risk |
| Steam Whistle | when the boiler scalds you, every foe takes three times as much | B1.4: raises the risk's upside |
| Steam Line | a car the boiler could not pay waits, and acts at the run's end if Heat was made behind it | L21: removes the order's constraint, so a player can go all in on spenders |
| Long Haul | no pull limit; the firebox adds 1 less | L21: removes the pull's constraint |
| Manifest | at each run's start, 1 Heat for each different job among your cars | L28: pays for variety, beside Mixed Freight |
| The Lamplighter's lamp | (the herd's, not a fitting) foes ahead show what they will hit | B5.23 |

### 7.5 Buffs and debuffs, each made and read (L27)

| State | On | Made by | Read by |
|---|---|---|---|
| Cold | a car | a short boiler; boarders; derails | Steam Line (fitting) |
| Brand | a car | the Brand Crew, the Brand Inspector | a card that scrubs brands and pays Heat for each (A3) |
| Boarded | a car | Aboard foes | Chain the Couplings; the mark set on the boarder |
| Derailed | the front car | Ahead foes | putting a cheap car in front |
| Soot (weak) | a foe | smoke cards (A3) | cards that deal more to a sooted foe (A3) |
| Scald | Daisy | Heat kept; Blow Off | Safety Valve, Steam Whistle |
| Block kept | Daisy | Boiler Plate | Cowcatcher |

### 7.6 Deck manipulation twice is better than once (L26)

Coupling thins the deck, and every draw then draws from a thinner pile. Each makes the other better: two couplings
make the next Waybill likelier to find the card you want, and Salvage Crew's draws (on the car hits) land in a hand
from a thinner deck. Coupling a card is itself the commonest manipulation. A3 adds a card that couples a card from the
top of the draw pile (manipulation on manipulation).

### 7.7 Snowballing (L133)

The train snowballs within a fight: makers raise the Heat a run, which pays more cars, which hit harder. The cars'
share of the damage rises from 5% in four-turn fights to about half at the bosses (14.2). Nothing caps it but the
boiler's scald and the foes' answers in section 10.4.

## 8. Hidden intent and its answer (B5.23)

- **Where.** Act 3, *Over the Moon*, at night, and the Drovers in the smoke. A foe Ahead in the dark shows it will hit
  the train, but not which car.
- **The answer the player sees and chooses.** The Lamplighter, picked up at her Act 3 stop, rides on the front with her
  lamp, and from then on foes ahead show their car (the story: "the rails show ahead"). The Headlamp, a sample card for
  A3 ("Deal 3. While coupled, foes ahead show which car they will hit"), does the same as a car.
- **What is measured** (T5): the share of Act 3's foe turns hidden, and how often the Lamplighter's stop or the Headlamp
  is taken.

## 9. The example fight

The Ramrod, Act 1's Hard fight, Alongside: 66 health; he hits Daisy for 11, then your rearmost car for 9, then Daisy for
8, each hit 1 more for every time he has acted. Daisy has 70 health and a deck of 15: the starter, the owner's three
(Coal Shovel, Steam Hammer, Salvage Crew), a Double Shift and a Spike Maul. The engine pulls 4. The searching player,
dev seed 1021, chosen among 30 seeds as the fight whose cars dealt the most (`example2.py`, `out-dev/example2.txt`).

| Turn | The run (firebox 3) | Daisy's hand and what she does | After the foes |
|---|---|---|---|
| 1 | No cars. Heat 3. The Ramrod will hit Daisy for 11. | Brace, Spike Maul, Kick, Brace, Kick. She plays both Braces (10 Block) and couples the Spike Maul as car 1 (1 Heat). Heat 0. | He hits for 11; Block takes 10. Daisy 69. |
| 2 | The Spike Maul car pays 1 and hits the Ramrod for 9 (57). Heat 2. He will hit the rearmost car for 10. | Kick, Double Shift, Brace, Steam Hammer, Coal Shovel. Brace (5 Block, Heat 1). Coal Shovel (pays 1, makes 2: Heat 2). Double Shift, played: the rearmost car acts again, pays 1, and hits for 9 (48). She couples a Kick behind the Maul as car 2 (Heat 0). | The hit goes to the rearmost car, the Kick. 5 passes the Block: Daisy 64, and the Kick is knocked loose. The Spike Maul is saved. |
| 3 | The Maul hits for 9 (39). Heat 2. He will hit Daisy for 10. | Brace, Salvage Crew, Kick, Brace, Kick. Two Braces, 10 Block. | Nothing passes. Daisy 64. |
| 4 | The Maul hits for 9 (30). Heat 2. He will hit Daisy for 14. | Kick, Steam Hammer, Brace, Kick, Double Shift. Double Shift: the Maul again, 9 (21). She couples the Steam Hammer **in front** of the Maul, as car 1 (Heat 0), and takes no Block: next run's Hammer and Maul are 21. | He hits for 14. Daisy 50. |
| 5 | The Hammer pays 2 and hits for 12 (9); the Maul pays 1 and hits for 9. The Ramrod falls in the run, before the draw. | | Won, at 50 health. |

What it shows: a car pays every turn before the hand (turns 2 to 4 start at 2 Heat, not 3); a cheap car coupled at the
back takes a car hit meant for the good one; a hand card acts on the train (Double Shift on the rearmost car); a car
put in front of another so the next run's sum is lethal; and the fight won by the train with nothing played. Every
point of damage in this fight was the cars' (66 of 66).

## 10. The world around the train

### 10.1 The built things of a fight (the story's section 13)

- **The engine** is the Devil's own: the firebox, the cab, Daisy on the footplate, Clinker with his shovel. Fittings are
  bolted on it and seen on it.
- **The cars** are Daisy's cards, coupled in a fight and gone after it (the deck is "the train's cars waiting to be
  coupled on"). Each is drawn as its card's machine, in its job's paint (the packet).
- **The caboose** holds Buck from Act 1's first switch, and Bright from Act 2's close. The herd rides on the roofs and
  the tender.
- **The crane** on the Hangman Express holds what it hooked, drawn hanging from its hook.
- **The Company Town's models** roll alongside on its wide tracks.

### 10.2 What is made from what

- A car is made from a card: coupling it.
- Fittings come off the Devil's sidings (Find), his hard crews (Hard fights) and his bosses.
- Scrip is his paper, earned in fights and spent with the Cash Cow.
- The herd comes from the line: Pick-up stops.
- The Offer's siding: a card left behind pays scrip by its rarity, 25, 50 or 90 (the story hands T3 its price).

### 10.3 Between fights: the chart (B5.14-office, MapRules)

The run is travelled on the Devil's chart, a map of branching paths, every stop's kind shown ahead (the story's 6.1).

| Kind (`MapRules.kinds`) | The key's word | Does (`StopDoes`) | Pays |
|---|---|---|---|
| `fight` | Fight | `fight`, tier `normal` | scrip and a card offer at the normal odds |
| `hard` | Hard fight | `fight`, tier `elite` | **more:** twice the scrip, a fitting, a card offer at elite odds |
| `pickup` | Pick-up | a scene stop with one optional step (ask `T2-scene-stop`) | the herd +1 to +3 (ask `T2-herd-count`), and the step's pay |
| `unknown` | Unknown | a scene stop, hidden on purpose | its step's pay |
| `find` | Find | `prize`: a fitting | a fitting, which may be left |
| `water` | Water | `either`: rest or study | a long drink (30% of health), or one card a tier up |
| `shop` | Shop | `fence` | the Cash Cow: cards, fittings, one card taken off for scrip |
| `last` | the act's boss | the act's boss | a rare card, a boss fitting |

- **Rows and widths.** 11 rows before the boss (the story's rows 1 to 11). Each row holds 2 to 4 stops; a through row
  holds 1.
- **Spacing the story needs** (`MapSpacing`): `first` is the cold open's plain fight, `through: { 0: fight, 10: water }`
  (the cold open on every route; Water on every line before the boss); `from`: `hard` 3 (no Hard fight on the story's
  rows 2 and 3), `water` 2 (no Water before the story's row 3), `shop`, `pickup`, `find` and `unknown` 1;
  `notTwice`: `hard`, `water`, `shop`, `find`, `pickup`, `unknown`. Row scenes at core rows 1 (Act 1's first switch),
  5 and 9 (the junctions), whichever stop is taken there. The Cash Cow's free pick follows the first fight.
- **Services are scarce and timed:** Water, Shop, Find and Pick-up each take the place of a fight's pay on the line not
  taken, in every act alike (B5.14-office). None stops the train.
- **The marks (L23, LN219; ask `T2-trouble-mark`).** A train built against one kind of trouble can pick its lines:
  boarders hate cheap cars at the back; derails hate a valuable front car. Each act's pool should hold at least two
  plain fights of each mark, or deal a mark's fight to more than one stop. Act 3's pool holds one of each today (LN277),
  so A1 and A4 add two or deal them twice.
- **The ways in that speak of a race** (The Yard Gate, The Rail Gang, Burning Ties, The Burning Trestle; LN277) are built
  as foes whose hits grow each time they act, never as a count of turns (L75).

### 10.4 The bosses, built against the routes (LN220, LN74)

Each threatens from its first turn, and none idles. A very strong train may still fell one on the first turn.

- **The Hangman Express** (Act 1). His black train runs alongside on the next track, with a crane (a second target,
  its own health). **Hook:** a hit on your rearmost car; if any passes Block, the car hangs on the crane, out of the
  fight. **Drops ties:** derails your front car, and a hit. **Hits** that grow. Knock the crane down and every car on it
  drops back into your discard pile. If the Express falls with cars still on the hook, they are gone for the run. So the
  mark decides: race the Express, or save your cars first. It answers the Long Train (the rearmost car is its last
  car, often its Express). When the crane fell first, Clinker's "That'll be 'empty'." is true.
- **The Company Town** (Act 2). It rolls alongside and **builds a model** every few turns, shown a turn before it comes
  (rule 54), each model stronger than the last built this fight. Models hit your costliest car. The Town's own hits grow.
  When the Town falls, its models stop. It answers a train that plays itself: the more you couple, the more it has to
  hit, and a full train cost more against it than a half one in the simulation (14.4).
- **The Devil Himself** (Act 3). He rides alongside and can reach any car. **Hand on the brake:** after the run, he
  reaches for the brake; if he has taken less than his number of damage by the time he acts, the next run does not
  happen (the firebox still burns, no car acts). **Takes the costliest car** (a hit on it). **Rides close** (a big hit
  that grows). The brake is the fight's "don't stop for anything": only what the player does after seeing it counts, so
  the hand must act even when the train could win by itself (LN224; Q-order-9).

## 11. The contract with the engine (DESIGN 6.1, `docs/yard/harness/X4-contract.md`)

### 11.1 `train`, the defining module

| Member | What it does |
|---|---|
| `id`, `role`, `secondWay` | `train`, `defining`, false |
| `writes` | its own state; Heat as the chassis's energy |
| `init(es, run)` | the cars empty; the pull from the run state (3, the herd, fittings) |
| `run` | `{ herd, pull }`; `close` keeps them; `carried`: "5 head · pulls 5" |
| `hooks.turnStart` | **the run**: the firebox's 3 Heat, then every car in order pays and acts; cold cars; standing rules live; hits to the mark |
| `hooks.turnEnd(payload)` | the couplings, each 1 Heat, into their places; the mark; emits `boiler n` (Heat left) and `steam n` (Blow Off) for the risk module |
| `endTurn` | payload `c:<card uid>@<place>,...;m:<foe uid>`. `menu` lists the plain ones; `problem` refuses a coupling past the pull or the Heat; `name` words it; `cards`; `read` parses a typed turn; `forecast` lists what the next run would fire, car by car, with each car's Heat; `search.seeds` and `grow`: each card in every place, before, between and after the cars (growth in every order, HS-a) |
| `canPlay` | none needed if Heat is the chassis's energy |
| `enemyOp` | board, brand, derail, hook, tax, reverse, build's model tags, brake |
| `beforeBlock` | a hit whose `flags` name a car: Block first; if any passes, the car is knocked loose (or hooked); the rest is Daisy's |
| `hitWords` | "at your rearmost car", "at your front car", "at your costliest car", "on the hook" |
| `intentHidden` | Act 3's foes Ahead in the dark, until a lamp is aboard or a Headlamp is coupled |
| `standing` | the coupled cards, so the screen says "Standing: 4" |
| `coming` | the Company Town's told model |
| `progress` | the share of the foes' health taken; never falls |
| `value(es, s, runWorth)` | the next run of the train projected on a copy (its damage at the leaf's price of foe health, Block, cards drawn, Heat left at the hand's price), times the turns left, capped at 3; Heat banked at the hand's price; minus 6 for each card on the hook |
| `scales` | Blow Off and Pressure Hammer "Heat in the boiler"; Piston "times it acted this turn"; Express "cars ahead"; Mixed Freight "jobs among your cars"; Rhythm core's cards played this turn; Cowcatcher core's Block; every other card none. A car repeats; it does not grow by itself, so no card says "turns" |
| `cardText` | the card's one set of words; the coupled use is the rule, not the card's text |
| `observe`, `narrate`, `tell` | the train for the screen: each car's place, card, tier, chip, brand, boarder, cold |
| `tierWord` | none: tiers are "+" |

### 11.2 `scald`, the risk module

| Member | What it does |
|---|---|
| `id`, `role` | `scald`, `risk` |
| `writes` | `[]`: none of `train`'s |
| `init` | 0 |
| `hooks.turnEnd(heard)` | reads `boiler n` and `steam n`: due = n ÷ 5 each, rounded down |
| `hooks.turnStart` | `loseHp(due)`; due = 0 |
| `observe` | the due, for the gauge's red needle |
| `value` | minus the due |

### 11.3 The gate's three parts

1. **The module's contract fits.** Every member above is one the contract has. Nothing needs a mid-turn action, a
   target that is a car, or a `won`: couplings and the mark ride the end-turn payload, and cards that act on cars pick
   them by rule (the car ahead, the two ahead, either side, the rearmost).
2. **Three or more growth systems:** four (section 6).
3. **The risk module writes none of the defining module's state:** `scald` writes its due and Daisy's health through
   `loseHp`, and reads `train`'s events only as `heard` (section 5).

## 12. What it costs to build (`engine-costs.md` section 3)

| Kind | This draft's choice | Size |
|---|---|---|
| K1 play or couple | couplings in the end-turn payload | core none; module M |
| K2 cars | module fight state; the pull from the run state | module S |
| K3 out of the draw | `toExhausted` and `standing` | none |
| K4 the run | `turnStart`, before the draw; Heat is the chassis's energy, kept between turns | core S: the energy kept as a game's rule, not a relic's (`energyCarry` is a static today); module M |
| K5 Heat | the chassis's energy | S |
| K6 a car that reads a car's act | the module's own fires (Salvage Crew) | module S |
| K7 acts on the train | rule-picked cars only | module M; core: a draw count for Dining Car, S |
| K8 cars hit and knocked loose | `beforeBlock` with `flags` | module S to M |
| K9 Ahead, Alongside, Aboard | each foe's place in the module's state | module M |
| K10 the hook | for the fight in the module; for the run a core verb that takes a deck card in a fight | core S; module S |
| K11 the Company Town | `addEnemy` with a model's health | S |
| K12 the herd | `run.mech`; raised at a stop | ask `T2-herd-count` |
| K13 the drawn train | the client | M (T7) |
| K14 the pilot | `value` as 11.1; the payload grown in every place | module S |

**Asks this draft would need**, for T4 to file if it is taken: the energy kept between turns as the game's own rule
(S); a count of cards drawn this turn, or a draw hook (S, Dining Car); a verb that takes a deck card for the run in a
fight (S, the hook). None is filed by this seat (section 16).

The run fires in `turnStart`, before the draw. So a car's draw (Salvage Crew) lands in the hand you are about to
play, and Dining Car hears the opening draw. The search's leaf cannot see the next run, so `value` projects it
(engine-costs finding 4 and 5).

## 13. The copy checks (research section 7; B5.16-own-turn)

**The turn, in one sentence against each earlier turn (Q-house-10).** The reference plays a hand from energy that comes
back each turn; the King Below lays cards on a row each turn and one Work fires the row; Her Mark spends cards at the
turn's end for symbols; Everybody Back In scares into a cage and presses at the turn's end; Mothlight guides a ferry
on a wick. Here the train has already spent before you see your hand: a row laid once a fight, paid every turn from
the same Heat as the hand, firing as the turn starts.

| Game | The line that keeps this game its own |
|---|---|
| Monster Train 1 and 2 | One row of cards that pay their Heat each turn, fired front to back; no floors, no capacity, no ember, no pyre; foes come at the train from outside. |
| Slay the Spire's Powers | Any card can stand, and it pays its cost every turn; it is ordered and can be knocked loose. |
| The Defect's orbs | No elements, no evoke, no Focus; cars are cards, chosen and placed, paying each turn. |
| Star Realms' bases | Bases are free to keep; cars pay every turn and are knocked loose by hits through Block. |
| Cobalt Core | Heat is the cost of everything, not a hazard; the scald is the boiler's law at 1 for 5; no drones. |
| Dominion's Prince | One fight, a place in a row, and a price every turn. |
| Balatro | No poker hands or scoring; the row is paid every turn and hit by foes. |
| Super Auto Pets | A hand is played every turn beside the train; no shop of pets. |
| The Bazaar | Turns, not cooldowns; one fixed order the player sets. |
| Backpack Battles | A line, not a grid; turns, not seconds. |
| Last Train Home | No crew rosters or real-time squads; cars are cards in a turn-based fight. |
| Sunless Skies | Side-on, on rails, turn-based, a Western Hell; no Fallen London names. |
| FTL | Cars in a line acting in order; no room power, no crew pathing. |
| Colt Express | No programmed pile, no roofs as a layer, no Marshal; she drives the train. |
| Choo-Choo Charles | The Hangman Express takes cars with a crane; nothing has a face or legs. |
| The Final Station | Its finish and skies are its own; cars change with each card. |
| Darkest Dungeon | One cow and her train, not a party; no torch meter. |
| Hades | Forward along a line, no house between runs, no boons. |
| Cult of the Lamb | She serves nobody; no flock. |
| Grim Fandango | A Hell, not a waystation; the train is stolen. |
| Hard West 2 | She has the train from the start; no posse, no poker. |
| Afterparty | She runs; she does not out-drink anyone. |
| Final Fantasy VI | The train is her machine, never the foe. |
| Spiritfarer | Cars along a line, each one card; the herd rides to get out. |
| Ghost Riders in the Sky | Cattle on the ground and the train; no sky stampede. |
| That Hell-Bound Train | No conductor's bargain; she is already dead and drives out. |
| The Devil's Railroad | The name is never used. |
| Diablo II's cow level | No upright armed cows, no Cow King. |
| Home on the Range | One dead cow fleeing Hell; no rustler's bounty. |
| Chicken Run | The slaughter is behind her. |
| Ferdinand | The Devil's train, stolen; no bullring. |
| Cow and Chicken | No siblings, no disguises. |
| Abattoir games | She died there; no fight inside it. |
| The King Below | His row is laid from the hand each turn, a few built things standing in it, and one Work fires it; her train is coupled card by card for the fight, pays every turn, and her hand is played apart from it. |
| Her Mark | Her end-turn payload couples cards that do nothing now; Her Mark's spends them for symbols at once. |
| Everybody Back In | Foes are beaten, not caged; the train acts at the turn's start, not a press at its end. |
| Mothlight | She drives the train she stole, and the train is her deck. |

## 14. The simulation

### 14.1 What it plays

`sim.py`: the rules of section 2, the 27 cards of section 4, 30 foes in 30 cases (Act 1: 8 plain, 2 hard, the boss;
Act 2: 7, 3, the boss; Act 3: 5, 2, the boss), the five fittings of the run, three players, and whole runs. It leaves
out upgrades, the Shop, scrip, the Offer, hidden intent and the Pick-up's steps. Act 2's and Act 3's foes are set at
0.85 and 0.8 of their listed health against decks with no upgrades.

### 14.2 The players

- **Random:** random legal plays and couplings in random places, a random mark.
- **Greedy:** the searching player's leaf, one action at a time, stopping when no action helps.
- **Searching:** a beam of 5 over the turn's actions (each play at each target; each coupling in each place), each
  child scored by playing the turn's end, the foes' turn and the next run on a copy, then the leaf of 11.1.

Decks for a fight of an act: the starter plus cards drafted by the sim's picker to 13, 17 and 21 cards.

| Act, tier (dev, 30 fights a cell) | Random wins | Greedy wins | Searching wins | Searching: health lost (median) | Car share of damage (searching) |
|---|---|---|---|---|---|
| 1, plain (the starter) | 14 | 30 | 29 | 7 | 5% |
| 1, hard | 10 | 30 | 30 | 10.5 | 11% |
| 1, the Hangman Express | 0 | 30 | 30 | 43 | 15% |
| 2, plain | 7 | 30 | 30 | 11 | 5% |
| 2, hard | 5 | 30 | 30 | 12.5 | 14% |
| 2, the Company Town | 0 | 14 | 17 | 42 | 45% |
| 3, plain | 3 | 28 | 29 | 24 | 5% |
| 3, hard | 2 | 29 | 30 | 23.5 | 37% |
| 3, the Devil Himself | 0 | 25 | 22 | 47 | 52% |

The three spread on every tier: random wins under half of every cell and no boss; greedy and searching win most,
and the searching player loses less health than the greedy one in 5 of 9 cells and the same in 2. Confirm seeds (20
a cell), searching wins: Act 1 20, 20, 20; Act 2 20, 19, 11; Act 3 20, 20, 18. No fight of the 810 timed out.

**The cars' share grows with a fight's length.** In plain fights of four or five turns the cars deal 5% of the damage:
a car coupled on turn 1 has paid back only by turn 3 or 4 (14.4), so a short fight is won by the hand. In the bosses
the cars deal about half. That is the reference's Powers' shape, and it is open whether the owner wants more train in
the short fights (section 17).

### 14.3 The routes, three ways (section 7.2)

The harness's shape (`targets.ts`: `routes.stress`, `routes.windows`, `routes.line`, `bold.spike-proved`): Act 3's hard
fights at that many times their health and Daisy's, read to the late window's end; 12 fights an arm; 48 random hands of
three, each read on 4 fights. The ratio is the late window's damage a turn against the starter's early window.

| Reading | Boiler, dev | Boiler, confirm | Shift, dev | Shift, confirm | Long Train, dev | Long Train, confirm |
|---|---|---|---|---|---|---|
| Starter and the scaler | 0.70 | 0.70 | 0.70 | 0.70 | 0.70 | 0.70 |
| Starter and three copies | 0.96 | 0.98 | 0.96 | 0.98 | 0.96 | 0.98 |
| With its partners | **3.23** | **3.47** | 2.48 | 2.22 | **3.13** | **3.26** |
| Random hands that clear | 10% | 10% | 10% | 10% | 17% | 21% |
| Filler alone that clears | 10% | 10% | 10% | 10% | 10% | 10% |

The starter reads 0.65 on both pools: its train does not grow by itself. The scalers do nothing alone (the scaler
card in a starter deck is drawn rarely and has nothing to read). The Boiler and the Long Train clear with their
partners. The Shift does not. Among random hands the Boiler and the Shift clear exactly as often as the filler does
without them; the Long Train clears a little more (21% on confirm, at the spike line), because any free car is a
partner of Express. Each of the five filler hands that clear without a scaler holds Runaway Boiler or Mixed Freight
with a second maker or an act-again card: a Boiler half-built by chance.

**With cars that cost nothing to run** (`UPKEEP=off`, dev): the starter alone reads 2.12, filler alone clears in 58%
of hands, and Express clears alone. Upkeep is what makes the train's growth arranged rather than self-starting
(research finding 10).

### 14.4 LN280's four numbers, on the searching player

**(1) The turn by which coupling an example card has paid back the play it gave up.** Two arms on the same seeds:
the card coupled on turn 1, or played on turn 1, then the searching player plays on. Paid back is the first turn whose
damage plus Block, summed from the start, is at least the played arm's. The fight is the Ramrod at four times its
health; the deck is the starter and the owner's three (Coal Shovel, Steam Hammer, Salvage Crew); Double Shift, Coupling
Rod and Dead Man's Switch start behind a coupled Coal Shovel and Steam Hammer, so they have cars to act on. 30 fights an
arm (dev; confirm 20).

| Card | Paid back by turn, dev | Confirm | Why |
|---|---|---|---|
| Coal Shovel | 4 | 4 | +2 Heat a run for 1; coupled, it gives up the played Heat and a coupling, and wins it back over its third and fourth runs |
| Runaway Boiler | 4 | 4 | doubles a boiler that is small early and larger once the Shovel's Heat is in it |
| Dining Car | 3 | 3 | +1 Heat a turn for nothing; its played use is nothing after the opening draw |
| Salvage Crew | 1 | 1 | its played use is nothing (the run is over when it is drawn), so any car it hears pays it back |
| Steam Hammer | not in 9 | not in 9 | a car spends the Heat the hand would have spent at the same rate; it pays only on a boiler with Heat to spare |
| Double Shift | 9 | not in 9 | played, it already re-fires the rearmost car at once; coupled, it waits a turn and sits behind whatever car is ahead |
| Dead Man's Switch | 4 | not in 9 | it pays only when a hit knocks it loose, and the Ramrod's car hit comes every third turn |
| Coupling Rod | not in 9 | not in 9 | each swap re-fires two cars at their Heat, on a boiler of 3 to 5 |

So makers pay back in three or four turns, standing rules at once, and spenders and the line's cards only on a boiler
that makes more than it spends. That is the order a person would couple them in, and it is the train's price: a
spender coupled before the makers is a loss (LN88).

**(2) How often a run's train reaches the state where ending the turn with nothing played and nothing coupled still
wins the fight, and by which act.** Whole runs by the searching player (dev: 30 runs; confirm: 20). At every turn, after
the run and the draw, the sim plays the rest of the fight on a copy with every turn ended empty.

| | Dev (30 runs) | Confirm (20 runs) |
|---|---|---|
| Runs that reach it in some fight | 27 | 17 |
| The act of a run's first such fight: 1, 2, 3 | 23, 4, 0 | 13, 3, 1 |
| Fights that reach it at any turn | 110 of 474 (23%) | 86 of 341 (25%) |
| By act: 1, 2, 3 | 43 of 210, 46 of 181, 21 of 83 | 28 of 136, 44 of 125, 14 of 80 |
| Boss fights: Act 1, 2, 3 | 15 of 30, 6 of 16, 3 of 4 | 10 of 19, 7 of 15, 3 of 3 |
| Fights that reach it **by their second turn** | 25 of 474 (5%) | 15 of 341 (4%) |
| Bosses won: Act 1, 2, 3 | 29 of 30, 16 of 16, 4 of 4 | 19 of 19, 14 of 15, 3 of 3 |
| Runs won | 4 | 3 |

Most of these states come late in a fight, when the train alone will finish a foe that is nearly down. A train that
plays a fight from its second turn is rare (4 to 5% of fights), and none did it at a boss after Act 2. That is LN223's
"occasionally", and section 17 asks whether it should come more often to the strongest runs.

**(3) After that state, the share of turns on which the best play is not nothing:** 19 of 23 later turns on dev (83%),
15 of 16 on confirm (94%). The engine running does not end the player's turn: he still plays to end the fight sooner
and to keep his health, sets the mark, and covers the cars a foe aims at (LN224).

**(4) The spread of a fight's cost with every car full against half of them.** The same deck and seeds; the cars
coupled before the fight starts; the searching player. Cost is health lost (70 when lost). Act 2 pulls 5 (Coal Shovel,
Stoke, Steam Hammer, Salvage Crew, Spike Maul; half is the first 2); Act 3 pulls 6 (Coal Shovel, Stoke, Runaway Boiler,
Steam Hammer, Double Shift, Salvage Crew; half is the first 3). Median cost, and fights won, dev 30 / confirm 20 a cell.

| Fight | Full | Half | No train | Full less half |
|---|---|---|---|---|
| Act 2, hard | 11 (30) / 12 (20) | 8 (30) / 2.5 (20) | 19.5 (29) / 15 (20) | +3 / +9.5 |
| The Company Town | 23 (30) / 24 (20) | 14 (30) / 14.5 (18) | 44.5 (26) / 48.5 (17) | +9 / +9.5 |
| Act 3, hard | 4 (30) / 4 (20) | 12 (28) / 13 (19) | 29 (27) / 23.5 (20) | −8 / −9 |
| The Devil Himself | 17 (30) / 14.5 (20) | 14 (27) / 15.5 (20) | 37.5 (27) / 33.5 (19) | +3 / −1 |

The spread between a full train and a half one is −9 to +9.5 health, both ways: a full train is not always cheaper.
In Act 2 the half train is two makers, whose Heat the hand spends where it is needed, while the full train's spenders
eat it first; and the Company Town's models hit the costliest car, so a full train is more to cover. In Act 3 the
full train holds Runaway Boiler and Double Shift, and it is the cheaper one. The spread from no train to half is the
large one: 11 to 34 health. Filling every car is a decision, not a default (LN212). **The
counts the fight shows** are those of section 2.10, each declared there with what raises it, what spends it and the
sentence a player says.

### 14.5 Coupling a starter card

In the payback reading a coupled Steam Hammer never paid back within 9 turns on a boiler fed by one Coal Shovel: it
spends Heat at the same rate the hand would. That is the intended shape: a spender car pays when the boiler has Heat to
spare, so spenders want makers, and a starter Kick car is no better than the Kick in hand.

### 14.6 The safest slow line (LN180)

The waiter couples and blocks but ends nothing (no damage, no car that deals damage) for the harness's `wait.turns`
turns, then plays as the searching player. The reading is the health it ends with below the plain player's, per waited
turn, in the middle fight; `wait.cost` is the line, read from `targets.ts`.

| Tier | Dev: middle, mean (waiter won, plain won, of 30) | Confirm: middle, mean (of 20) |
|---|---|---|
| Act 1 plain | 5.1, 5.3 (30, 30) | 5.8, 6.0 (19, 20) |
| Act 1 hard | 3.3, 4.0 (27, 30) | 3.3, 4.6 (18, 20) |
| Act 1 boss | 4.1, 3.7 (17, 30) | 4.8, 4.2 (8, 20) |
| Act 2 plain | 8.8, 8.0 (24, 30) | 10.0, 9.0 (16, 20) |
| Act 2 hard | 5.5, 6.0 (26, 30) | 3.8, 4.8 (17, 19) |
| Act 2 boss | 1.6, 3.9 (3, 17) | **0**, 2.1 (2, 11) |
| Act 3 plain | 10.9, 10.2 (6, 29) | 11.0, 10.9 (6, 20) |
| Act 3 hard | 3.6, 4.0 (25, 30) | 3.8, 4.4 (16, 20) |
| Act 3 boss | **0**, −0.2 (19, 22) | 2.5, 3.8 (13, 18) |

Waiting costs health in every plain and hard tier on both pools, and wins fewer fights. Two boss cells read 0 in the
middle fight. At the Company Town both players lose often, so many fights end at 0 health either way and the middle
reads nothing. At the Devil on dev the wait is free in the middle fight: his hits grow by 1 a time, and his brake
costs a waiting player nothing, since a waiter's train does not run its damage anyway. That is a fault of this draft's
Devil, open in section 17.

### 14.7 Each rule tried the other way

The players reading (searching player, dev, 30 fights a cell), one rule changed at a time:

| Rule | As built | Changed to | Searching wins: Company Town, Devil | Health lost (median): Act 1 plain, the two bosses | Cars' share at the bosses | What it shows |
|---|---|---|---|---|---|---|
| (as built) | | | 17, 22 | 7; 42, 47 | 45%, 52% | |
| When the train runs | turn's start | turn's end (`RUN_AT=end`) | 16, 20 | 19; 54, 55 | 59%, 54% | the hand cannot answer what the run did, and Salvage Crew's cards are discarded: every fight costs more |
| Where a car goes | any place | the rear (`COUPLE_AT=rear`) | 19, 21 | 7; 40, 40 | 41%, 48% | fights play about the same; the routes do not (the Shift read 1.43 rear-only while it was built) |
| Cars pay each run | yes | no (`UPKEEP=off`) | 29, 30 | 5.5; 17, 21.5 | 60%, 63% | the bosses fall; and in 14.3 the starter's train grows by itself and filler clears 58% |
| Scald | on | off (`SCALD=off`) | 17, 23 | 7; 42, 45 | 45%, 52% | the searching player rarely leaves 5 Heat; the scald binds the Boiler, not these decks |
| A coupling's price | 1 Heat | 0 (`RULE_COUPLE=0`) | 28, 28 | 6; 26.5, 32.5 | 70%, 72% | every card the hand cannot pay for becomes a free car, and the train takes the fight over |

Each rule as built keeps the train arranged and the hand busy. Scald is the one rule whose effect these decks do not
show; it is kept because it is what makes a big boiler cost something (P1) and what the risk module is.

### 14.8 What it cannot say

- Upgrades, the Shop, scrip and the Offer are not played; nor is hidden intent, nor the Pick-up's steps.
- The picker drafts by a fixed score; a person drafts toward a route.
- The stress shape (×`routes.stress` health) hides the Boiler's scald, which is small against that much health.
- The searching player looks one turn and one run ahead. It is the measure's player, not the game's pilot.

## 15. The owner's rows and the lines carried

| Row | How this draft meets it |
|---|---|
| L13-story, L13-style | Built on the story's synthesis and the style's packet, unchanged (header). |
| L17 | One defining mechanic, the steam line; the pool (T4, A3) follows it. |
| L5, L80 | The reference and the research's deckbuilders read for reasons: priced pieces (research finding 2), act-again limits (finding 4), overload shown before it bites (finding 5). |
| L9 | Four growth systems that multiply (section 6). |
| L21 | Steam Line and Long Haul remove the order's and the pull's constraints (7.4). |
| L23 | The marks let a lopsided train pick its trouble (10.3). |
| L25 | Three routes (7.1). |
| L26 | Coupling and drawing stack (7.6). |
| L27 | Seven states, each made and read (7.5). |
| L28 | Mixed Freight and Manifest pay for variety (4, 7.4). |
| L62 | Scald writes nothing of the train's (5, 11.2). |
| L75 | No count runs down; no rule waits on a turn; the race fights grow by acts (2.8, 10.3). |
| L76 | A fight pays the same however long it runs (2.9). |
| L133 | The train snowballs within a fight (7.7). |
| P1 | Each route's payoff keeps a steep cost of its own (7.1). |
| P17 | Section 17 ends on what is open; no automation is offered. |
| B5.14-office | Water, Shop, Find and Pick-up are stops at the cost of a fight's pay, alike in every act (10.3). |
| B5.16-own-turn | Section 13's first paragraph. |
| B5.23-hidden | Section 8. |
| B5.25-kind | A roguelike deckbuilder's verbs, run and look: a hand, a deck, a branching chart, rewards, relics as fittings, a rest and a shop. |
| B1.4-risk-relics | Safety Valve and Steam Whistle (5). |
| LN74 | Each boss threatens from turn 1; a first-turn kill is allowed (10.4). |
| LN75, LN77 | The starter is five Kicks and five Braces; a taken card beats them; coupling is the means that lessens a larger deck's cost. |
| LN85, LN86 | The Hand and Iron routes are kept as data with a theory each (7.2); the Shift's line is tested with its theory. |
| LN88 | A car holds a place and pays every turn: one that does little is the fault the payback reading shows (14.4). |
| LN90 | The searching player's plain plays, and the two fixes that made it make them (7.3). |
| LN137 | Each route has decisions early and late (7.1). |
| LN139 | A fitting that lifts every car keeps no place, so the firebox fitting is +1 Heat only; the pull's fitting keeps a place (a car must fill it). |
| LN141 | Cowcatcher is the defense-into-offense card, read and held under the line (7.2). |
| LN154 | Every state a foe drives has an answer the player holds; no timeouts (2.11). |
| LN172, LN174 | Section 2.10. |
| LN177 | Section 3. |
| LN180 | Section 2.11 and 14.6. |
| LN212 | Payback per card, the empty-turn state by act, full against half, the safest slow line, and each rule the other way (14.4 to 14.7). |
| LN213 | Keep the boiler hot (Heat), pick up the damned (the herd pulls more cars), don't stop (the train runs every turn; the brake). |
| LN214 | Play or couple, every card (2.4). |
| LN215 | Every car acts each run, from the locomotive to the caboose (2.5). |
| LN216, LN217 | Built as given, with what was added and why (4). |
| LN218 | A coupled card is out of the draw for the fight (2.4). |
| LN219 | Ahead, Alongside, Aboard, and cars hit (2.8). |
| LN220 | The three bosses (10.4). |
| LN223 | The empty-turn state is reached late in many fights and early in few (14.4). |
| LN224 | The mark, Block for a car, the brake, the scald and the hand every turn (2.6, 10.4, 14.4). |
| LN238 | Unstated synergies: Salvage Crew and Double Shift, Express and Dining Car, Runaway Boiler and Steam Whistle are named nowhere on a card. |
| LN277 | Act 3's marks and the race fights (10.3). |
| LN280 | The four numbers (14.4). |

## 16. Decisions

| Decision | Other way | Evidence | To overrule |
|---|---|---|---|
| Heat is the one cost; no energy | energy for the hand and Heat for the train | with two, a coupled card fires free and install dominates (research finding 2); one boiler makes the car's price its Heat every turn | give the chassis's energy back and a card a separate Heat cost |
| Cars pay their cost every run | a coupling price only | without upkeep the starter's train grows by itself (2.12), filler clears the line in 58% of hands, and the bosses fall to 29 and 30 of 30 (14.3, 14.7) | `UPKEEP=off` in the sim |
| The train runs as the turn starts, before the draw | at the turn's end | at the end, Salvage Crew's draws are discarded, every fight costs more (Act 1's plain fights 19 health against 7), and the turn plays as the King Below's | `RUN_AT=end` (14.7) |
| A coupled car goes into any place | always at the rear | rear only, the searching player could not put a set-up ahead of its pay-off (Shift 1.43) | `COUPLE_AT=rear` (14.7) |
| A coupling costs 1 Heat | free | free couplings make every card the hand cannot pay for a car, and the cars take 70% of the bosses' damage (14.7) | `RULE_COUPLE=0` |
| A hit on a car also hurts Daisy | the car soaks it | soaking made a 1-Heat coupling of a Kick better than a Brace | the `knock_loose` lines of `sim.py` |
| A knocked-loose card goes to the discard | out for the fight | the train's loss is tempo, not a card; the run loss is the hook's alone | make it exhaust |
| The starter has no Coal Shovel | the owner's Coal Shovel in it | with it the starter's train grew by itself (1.52) | put it back |
| Coal Shovel costs 1 | 0 | at 0 it is free Heat every turn for one coupling; its cost alone moved filler from 25% to 21% of hands (section 4) | set its cost |
| Blow Off scalds for what it spends | free | P1: its payoff keeps its own steep cost | drop its last sentence |
| The Hangman's cars are lost for the run only if he falls with them on the hook | always lost; always back | the story asks that the loss be real; the crane gives the player a visible answer | the hook's rule |
| The Offer pays 25, 50 or 90 scrip by rarity | one price | the reverse of the Shop's removal | the numbers |
| No ask filed now | file the core asks | a blind draft; T4 files the asks of the design the synthesis takes | file them |
| Guard cards need a fifth paint | share one of the four | the packet's four name jobs, and Block is not one of them | T6 picks |

## 17. Open, worst first

1. **The Shift falls under the growth line** (2.48 dev, 2.22 confirm). Theory: its chain is Heat-starved at a firebox
   of 3, since three acts of Piston take all of it. Test: Piston at 5 a step, or a maker named as the route's partner.
2. **Waiting is free at the Devil in the middle fight on dev** (section 14.6). Theory: his hits grow by 1 a time, and
   his brake costs a waiter nothing because a waiter's train deals no damage. Test: his hits grow by 2, or the brake
   also takes the next run's firebox.
3. **The cars do little in short fights** (5% of the damage in plain fights, half at the bosses). The owner may want
   the train felt in every fight. Test: a fitting or a rule that starts each fight with one car coupled from the top of
   the draw pile, read on the players and the routes again.
4. **The Long Train sits at the spike line among random hands** (17% dev, 21% confirm): any free car feeds Express.
   Test: Express reads only the cars ahead that acted this run, or free cars are rarer in A3's pool.
5. **Runs die in Acts 2 and 3** in the simulation (4 of 30 dev runs won, 3 of 20 confirm). The foes' numbers were set
   against drafted decks with no upgrades or Shop; A3 and A6 tune them. The shape is what this draft offers, not the
   number.
6. **The train plays a fight from its second turn in 4 to 5% of fights**, and never at a boss after Act 2. Whether
   LN223's "occasionally" should come earlier for the strongest runs is the owner's to say at a stop.
7. **The asks this design needs are unfiled** (section 12): the energy kept between turns, a draw count, a run verb for
   the hook.
8. **Dead Man's Switch has no played use**, as given; A3 may give it one.
9. **The fifth paint** for guard cars is T6's.
