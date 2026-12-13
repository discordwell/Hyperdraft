# The train runs first: last-train's mechanic, draft-2

Stage T3 (mechanic) of `last-train`, round r1, seat draft-2, written blind on 2026-12-13. It builds on the research
(`docs/yard/last-train/research/research.md`, `engine-costs.md`), the story (`docs/yard/last-train/story/synthesis.md`,
`yard/games/last-train/bible/story.ts`) and the style (`docs/yard/last-train/style/packet-night-line.md`). The owner's
cards are built first exactly as he gave them (LN216, LN217), each marked with a dated note. Every number below that is
not the owner's is this draft's starting number, read off a throwaway simulation (section 14), and moves on evidence.

The simulation lives in this seat's scratch folder, outside the checkout (`pnpm yard stage scratch T3 --game last-train
--round r1 --part p0 --seat draft-2` prints it): `sim.mjs` (the rules), `modes.mjs` (the measures), `all.sh` (every
measure, dev seeds then confirm seeds) and the `out-*` files it writes.

## On one page

- **The turn.** You draw five. Then **the train runs**: the locomotive, every coupled car in order to the caboose, each
  firing the card coupled on it. Then you play your hand with three energy. Each card is either **played** (its effect
  now) or **laid on a free flatcar**, for the same energy; it couples on when you blow **the whistle** (end turn) and
  fires at every run after that for the rest of the fight. Then the foes act, on Daisy and on the train.
- **What is scarce in a turn.** Energy: every card asks for it once, and the player decides whether it buys the card
  now or buys a car that fires it every turn from the next one on.
- **What is scarce in a fight.** Flatcars. The train has as many as the herd riding it (three, and one for each
  Pick-up), and a card coupled is out of the draw for the fight (LN218).
- **The one count of the boiler.** Heat: lemon cars make it, azure cars spend it, and it stays between turns.
- **The risk.** At the whistle the player may **highball** for 2 energy: the train runs again at once, and Drag on the
  line is cleared. The boiler throws one **Cinder** for every car that fired, which lands on top of the draw pile at
  the next turn's start. A Cinder is a dead card; one still in hand at the next whistle burns away and burns Daisy for
  2 at the turn after. This is the risk module, `ash`; it writes nothing of the train and bills only at a turn's start.
- **Foes act on the train** (LN219). Ahead lays Drag (the rearmost cars sit out each run until a highball); Alongside
  hits cars from beside (Block covers the whole train, then a car's Hold); Aboard climbs onto a car, which stops
  firing until the boarder falls. The Hangman Express hooks the rearmost car; the Company Town builds a bigger model
  every other turn; the Devil rides alongside, pulls cars off and puts his hand on the brake.
- **Why it is its own.** The machine acts first and the hand answers it. In the King Below the hand lays a row and the
  row fires at the turn's end; here the train is already running when the hand is dealt, and no row is laid again.
- **What the simulation says** (search player, dev seeds unless named). The searching player loses half the health the
  greedy one does in Act 1 fights (9.2 against 20.4) and wins 23% of whole runs where greedy wins none. Each of four
  routes reads at its height only with its partners. Installing pays back by turn 2 to 4 for every owner's card but
  Salvage Crew (turn 6). The train plays a fight by itself with half its foes' health left in 13% of fights, and after
  that state the best play still differs from doing nothing on 86% of turns. A full train against a half one costs
  1.6 to 4.3 health a fight. Running the train at the whistle instead would win 3 times as many runs and cut the hand
  from 8.3 plays a fight to 5.4: that is the measured reason the train runs first.

## 1. What is scarce, in one sentence

**In a turn, energy is scarce: every card costs the same to play or to couple, so each point of energy buys either the
card's effect now or a car that repeats it from the next turn to the end of the fight.**

Behind it, in a fight, flatcars are scarce: a card coupled holds one for the whole fight and leaves the draw, so the
player weighs the card he couples against the better card that may come for that flatcar (LN88). Behind that, in a
run, the herd is scarce: flatcars come only from Pick-up stops, each taken in place of a fight, a shop or water.

## 2. The rules, as a player reads them

### 2.1 The train

- **The locomotive** heads the train at the left, with Daisy on the footplate and Clinker at the firebox. It fires first
  at every run; at the start of a run it does what its fittings say (section 7.5), and nothing without them.
- **Flatcars** follow it, numbered from 1 nearest the locomotive. A run begins with **three**, and one more for each
  Pick-up the run has taken (Buck's, at Act 1's first switch, is the first on every run), to **eight** at most (the
  style's fit table, packet section 3). A free flatcar is a bare flatcar with the herd riding on it.
- **The caboose** ends the train at the right. It fires last at every run; it too does only what its fittings say.
- **A coupled car** is a card on a flatcar. Its paint says its role (style packet: lemon makes Heat, azure strikes,
  jade brings cards and energy, bone works the train or guards). It has **Hold 10**, drawn as pips under the car.

### 2.2 Play or couple (LN214, LN218)

- Every card in hand can be **played**: pay its cost, its played face happens now.
- Or **laid on a free flatcar**: pay the same cost, and it waits there until the whistle, when it couples on. The
  player picks the flatcar (the owner's "an available train carriage"); its place is its place in the firing order.
- A coupled card is **out of the draw for the rest of the fight**. It stands in the exhausted pile, counted apart as
  standing, and comes back to the deck when the fight ends. So coupling builds the engine and thins the deck at once.
- It **fires at every run from the next turn on**. A card coupled on turn 3 first fires at the run of turn 4.
- It stays until the fight ends, unless it is **wrecked** (Hold 0: its card goes to the discard pile and comes round
  again), **hooked** (by the Hangman Express, section 10.4), or **uncoupled** (by Cut Loose or the Devil: to the hand
  or the discard pile, as the card says).

### 2.3 The run

- **When.** At the start of each of your turns, **after the draw**: Block goes, the risk module bills what the last
  whistle left (section 2.6: burns, and Cinders on the draw pile), energy is set to 3, five cards are drawn, and then
  the train runs.
- **What.** The locomotive, then each coupled car from flatcar 1 to the last, then the caboose. Each car fires its
  coupled face once. A car that "activates" another fires it again at that moment.
- **What stops a car.** A boarder standing on it. **Drag**: the rearmost cars, as many as the Drag, sit out the run.
- **Where a car's hit lands.** On the nearest foe: a boarder first (the one on the car nearest the locomotive), then a
  foe ahead on the line, then the first foe alongside. A played card aims wherever the player aims it.
- **Why here** (fork F1, section 15). The rule-variant measure (14.7) ran the same runs with the train at the whistle:
  the player won 52.5% of runs against 17.5%, played 5.4 cards a fight against 8.3, and the train won fights by itself
  with half the foes' health left in 35.5% of fights against 14.2%. At the whistle a card coupled fires the same turn
  and before the foes act; the hand becomes a loader for the machine. At the start, the hand answers what the train
  did, the owner's Salvage Crew draws into the hand you are about to play, and the Dining Car's energy is spent the
  turn it comes (engine-costs finding 4).

### 2.4 Heat (LN216)

- **Heat** is the boiler's count, on the gauge by the cab. It starts each fight at 0 and **stays between turns**.
- Lemon cars and cards **make** it; azure cars and a few jade ones **spend** it; Runaway Boiler doubles it.
- Heat itself does nothing at any number. Only the owner's Runaway Boiler reads what is left at the end of a turn.
- One sentence a player would say: "Coal in the boiler: my shovels put it in, my hammers burn it for damage."

### 2.5 The whistle

End turn is the whistle (style packet section 5). In order:

1. The cards laid on flatcars couple on.
2. **Highball**, if the player chose it (once a turn, **2 energy** from what is left): the train runs again now, the
   locomotive to the caboose. This run ignores Drag and clears it ("open her up", story 7.3's *The Burning Trestle*).
3. The owner's Runaway Boiler clause: 1 damage for every 5 Heat left, for each Runaway Boiler coupled or played this
   turn.
4. The risk module hears the whistle and records what it will bill at the next turn's start (2.6).
5. The hand goes to the discard pile.
6. The foes act.

### 2.6 Cinders: the risk module `ash`

- **What raises it.** A highball run. The boiler throws **one Cinder for every car that fired** in it. They land on
  **the top of the draw pile** at the start of the next turn, before the draw: the next hand pays.
- **What a Cinder is.** A junk card, unplayable. Like any card it can be **coupled for 0** onto a free flatcar, where it
  is a dead car that fires nothing (it holds the flatcar and keeps the burn off Daisy).
- **What it does when it is spent.** A Cinder still in the hand at the whistle is discarded with the hand; at the start
  of the next turn it burns away (it is exhausted) and bills **2 damage to Daisy** (L62: the risk module bills only at a
  later turn's start).
- **What it never does.** It never touches a car, Heat, Drag, the flatcars or the order: the risk module's state is
  its own list of what it owes, and its bill lands through the chassis (a card on the draw pile, a loss of health).
- One sentence a player would say: "Ash from running flat out: it clogs my next hand and burns me unless I put it on a
  flatcar or burn it in the hopper."

### 2.7 The foes' turn (LN219)

Every foe's intent is shown over it before the player acts. An intent that names a car puts lemon brackets round that
car (style packet section 3).

| Where it comes from | Its acts on the train | The answer the player always holds |
|---|---|---|
| **Ahead**, on the line past the cowcatcher | **Drag**: lays N on the line; the rearmost N coupled cars sit out each run until a highball clears it | A highball (2 energy) clears all of it; killing the foe stops more coming |
| **Alongside**, on horses, handcars or the next track | Hits a named car (the rearmost, the front, the third): the hit spends Block first, as Block covers the whole train, then the car's Hold | Block; killing the foe; a Cinder or a starter coupled where the hit falls |
| **Aboard**, on a car's roof | Boards a named car: while he stands there it does not fire; hits the car he stands on | The train's hits land on boarders first; a played attack aims at him |
| Any | Attacks Daisy | Block |

No foe acts on an announced later turn (L75): Drag is a standing state shown on the line, a hook or a build is that
turn's intent, and every ramp is a foe's hits growing turn by turn.

### 2.8 The end of a fight

The fight ends when the last foe falls (or Daisy does). Every coupled card goes back to the deck, every Cinder is
gone, Heat returns to 0, and the flatcars are bare again for the next fight. Lingering earns nothing (L76): nothing a
fight builds is carried out of it, and nothing pays for its length. One card can leave for the run: a car the Hangman
Express still holds on its hook when its engine falls (10.4).

### 2.9 Waiting costs more the longer it is held (LN180)

A train of guard cars and a hand of blocks can stop a fight's threat for a while without ending it. It costs more each
turn it is held: every foe's hits grow each turn it acts, Drag piles on a train that never highballs until the back of
it stops firing, a car's Hold never heals, and a guard car's Block stays the same. Section 14.8 measures the safest slow
line: it wins Act 1 at three times the searching player's health and loses three fights in ten in Act 3.

### 2.10 Every count on the screen (LN172, LN174)

| Count | Where | What raises it | What spends or lowers it | What it does | The decision only it asks | The player's sentence |
|---|---|---|---|---|---|---|
| **Heat** | the boiler gauge | lemon cars and cards; Runaway Boiler doubles it | azure cars and cards; Pressure Valve; Firebox Blast cashes it in | nothing by itself; the fuel spenders burn | where makers and spenders stand, and how much to bank | "Coal in the boiler: shovels put it in, hammers burn it." |
| **Drag** | on the line ahead of the engine | foes ahead; the Devil's hand on the brake | a highball clears it all | the rearmost N cars sit out each run | when to pay 2 energy and ash to clear it, and what to couple at the back | "How many cars at the back won't fire until I open her up." |
| **Cinders** | on the draw pile, the hand, the dead cars | a highball, one per car that fired | burns away at the whistle (2 damage next turn), coupled as a dead car, or burned by the ash cards | clogs the next hand | whether this run is worth my next hand | "Ash from running flat out." |
| **Hold**, each car | pips under the car | nothing in a fight | hits past Block | at 0 the car is wrecked and its card goes to the discard pile | which car to leave where the hits fall | "How much a car can take." |
| **Flatcars** | the train itself, free ones bare | each Pick-up, between fights | coupling, for the fight | how many cards can fire each run | which card is worth a flatcar for the whole fight | "Room on the train; every Pick-up brings a flatcar." |
| **Energy** | the pressure gauge's needle | 3 a turn; Dining Car; Pressure Valve | playing, coupling, highballing | the chassis's | now or every turn | "My three for the turn." |
| **Block** | Daisy's plate | brace cars and cards | foes' hits on Daisy and on cars | the chassis's, covering the whole train | how much to keep up for the cars | "Armour for the cab and the cars." |

No count pays only at a far number: Heat pays at 1 or 2 for every spender, Drag bites at 1, a Cinder bites the turn it
is drawn. Heat and Drag never do one job: Heat is what the train makes, Drag what the line takes from it. The herd has
no count of its own in a fight: it is the flatcars, and the herd's riders are drawn on them (the story's ask
`T2-herd-count` is answered by this one count).

## 3. The core mechanics, by their parts (LN177)

The share floors are `docs/yard/research/reference-mechanic-share.md` section 8. The install verb is on every card and
is no count; the share counts the cards whose faces make, pay, multiply, convert or cash in each mechanic. The sample
pool of section 4 holds 30 cards beyond the starter (25 simulated; the five marked "doc" are not yet in the sim).

| Core mechanic | Makers, by shape | Payers | Multipliers | Converters | Cash-ins | Cards (strict, of 30) | Fittings that act on it |
|---|---|---|---|---|---|---|---|
| **Heat** (the boiler) | once (Coal Shovel played, Stoker's Pride played); every run (Coal Shovel coupled); by place (Bellows: one for each car ahead); with Block (Hot Box); from ash (Clinker's Rake, Banked Fire) | Steam Hammer (fixed spend); Scalding Jet (spread) | Runaway Boiler (doubles); Stoker's Pride coupled (+1 to every maker) | Pressure Valve (Heat to cards and energy) | Firebox Blast (all of it, or half each run) | 11 (37%) | Big Stack (makes), Brass Boiler (pays), Ash Pan (makes) |
| **The train** (order and repeat fires) | Double Shift (the car before fires again); Coupling Rod (swaps its neighbours and fires both); Open Her Up (the car behind fires again); Dead Man's Switch (every car fires when it is lost); Turntable Crew (reorders) | Flywheel (4 for each repeat fire this run); Armour Plate (Block for each car); Open Platform (each free flatcar) | Brass Bell (the first car fires twice) | Cut Loose (a car back to the hand) | Dead Man's Switch played (the whole train fires once) | 9 (30%) | Brass Bell (makes), Long Siding (removes the cap), Swing Coupling (removes the permanence), Spare Coupling |
| **Cinders** (the risk) | the highball rule; Open Her Up played (a highball from the hand); Blowdown (doc: 2 Cinders on top, 2 energy now) | Ash Hopper (8 for each Cinder in hand at the run); Spark Shower (doc: 3 to every foe for each Cinder in hand) | Ash Pan (a coupled Cinder makes 2 Heat a run) | Clinker's Rake (a Cinder to Heat); Banked Fire (doc: a Cinder burned away makes 2 Heat) | Ash Hopper played (every Cinder in hand, 7 each) | 6 (20%) | Spark Arrestor, Asbestos Gloves, Ash Pan (pays), Bigger Whistle |

Each mechanic clears the strict floor alone (at least 5 cards), and the three together hold 23 of 30 distinct cards
(77%), above the floor for all core mechanics together. Each has at least three fittings acting on it and at least
one of them makes or pays it. The share is the sample's, not the pool's; A3 counts the pool's.

## 4. The cards

A card's two faces differ in kind as well as size, so most cards have a use the other face does not. The starter is
weak basic attacks and blocks any deck could hold (LN77). Costs are energy, the same for playing and coupling. "Up" is
the face at tier 1 (Water's better card). "Sim" marks the cards the simulation plays.

**The owner's eight.** Built first exactly as given. Dated note on each row: *2026-12-13, LN216 / LN217: the owner's
coupled face, as he worded it; its numbers move only on evidence, with the cause in `run/changes.tsv` (P8).* The played
faces and the costs are this draft's.

| Card | Cost | Paint | Played | Coupled (the owner's words) | Up | Sim |
|---|---|---|---|---|---|---|
| Coal Shovel | 1 | lemon | Gain 3 Heat. | Generate 2 Heat. | 4 played, 3 coupled | yes |
| Steam Hammer | 1 | azure | Spend 2 Heat to deal 12 damage; without it, deal 5. | Spend 2 Heat to deal 12 damage. | 16 | yes |
| Salvage Crew | 1 | jade | Draw 2 cards. | Whenever a carriage deals damage, draw a card. | draw 3 played | yes |
| Double Shift | 1 | bone | Fire your rearmost car. | Activate the preceding carriage again. | played fires it twice | yes |
| Dead Man's Switch | 1 | bone | Fire every car. Exhaust. | When this carriage is destroyed, activate every other carriage. ("Destroyed" reads as wrecked, hooked or uncoupled: Q-order-5.) | cost 0, no exhaust | yes |
| Runaway Boiler | 1 | lemon | Double your Heat; the same clause this turn. | Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn. | | yes |
| Dining Car | 1 | jade | Draw 2 cards; gain 1 energy. | Whenever you draw your third card this turn, gain 1 energy. (As worded it meets the opening draw, so it is 1 energy every turn: a finding, 14.3.) | draw 3 played | yes |
| Coupling Rod | 1 | bone | Swap your front and rear cars and fire both. | Swap two carriages. Activate both. (Which two: the ones either side of it, so no card ever aims at a car: K7.) | | yes |

**Starters** (LN77): 5 Headbutt (1, plain: played deal 6; coupled deal 3; up 9 and 4) and 5 Brace (1, plain: played 5
Block; coupled 3 Block; up 8 and 4). A coupled starter is weak on purpose: it pays back only by turn 3 or 4 (14.3), so
coupling one is a choice to thin the deck or to bait a hook.

**The rest of the sample.**

| Card | Cost, rarity | Paint | Played | Coupled | Route | Sim |
|---|---|---|---|---|---|---|
| Bellows | 1, common | lemon | Gain 1 Heat for each car coupled. | Generate 1 Heat for each car ahead of it. | Firebox | yes |
| Hot Box | 1, common | lemon | Gain 2 Heat and 5 Block. | Generate 1 Heat; gain 3 Block. | Firebox | yes |
| Stoker's Pride | 2, rare | lemon | Gain 6 Heat. | Every other car that makes Heat makes 1 more. | Firebox | yes |
| Firebox Blast | 2, uncommon | azure | Spend all your Heat: 3 damage for each. | Spend half your Heat: 3 damage for each. | Firebox | yes |
| Scalding Jet | 1, common | azure | Spend 2 Heat: 7 to every foe (3 without). | Spend 2 Heat: 6 to every foe. | Firebox | yes |
| Pressure Valve | 0, common | jade | Spend 3 Heat: draw 2, gain 1 energy. | Spend 3 Heat: draw 1, gain 1 energy. | Firebox, Dining | yes |
| Flywheel | 1, common | azure | 3 damage for each car coupled. | 4 damage for each repeat fire this run so far. | Works | yes |
| Rivet Gun | 1, common | azure | 3 damage three times. | 3 damage twice. | any | yes |
| Cut Loose | 0, uncommon | bone | Uncouple your rearmost car to your hand; gain 1 energy. | Each run, uncouple the car behind it to your hand. | Works | yes |
| Whistle Stop | 1, uncommon | azure | 3 damage for each card played this turn. | 6 damage for each card drawn this turn past your hand. | Dining | yes |
| Mail Car | 1, common (up cost 0) | jade | Draw 2 cards. | Draw a card. | Dining | yes |
| Cowcatcher | 1, common | bone | Gain 8 Block. | Gain 4 Block. | guard | yes |
| Armour Plate | 2, uncommon | bone | Gain 13 Block. | Gain 2 Block for each car coupled. | guard | yes |
| Open Her Up | 1, uncommon | ash | Highball now, from the hand (the train runs; its Cinders). | The car behind it fires once more; throw a Cinder. | Ash, Works | yes |
| Ash Hopper | 1, uncommon | ash | Burn every Cinder in your hand: 7 damage each. | Each run, burn a Cinder in your hand: 8 damage. | Ash | yes |
| Clinker's Rake | 0, common | ash | Burn a Cinder in your hand: gain 3 Heat (1 without). | Each run, burn a Cinder in your hand: gain 2 Heat. | Ash, Firebox | yes |
| Open Platform | 1, common | azure | 4 damage for each free flatcar. | Gain 3 Block for each free flatcar. | the thin train | yes |
| Blowdown | 0, uncommon | ash | Throw 2 Cinders on top of your draw pile; gain 2 energy. | Each run, throw a Cinder; gain 1 energy. | Ash | doc |
| Spark Shower | 1, uncommon | ash | 3 to every foe for each Cinder in your hand. | Each run, if a Cinder is in your hand, 4 to every foe. | Ash | doc |
| Banked Fire | 1, common | lemon | Gain 1 Heat for each Cinder in your hand. | Whenever a Cinder burns away, gain 2 Heat. | Ash, Firebox | doc |
| Patch Up | 1, common | bone | Restore 6 Hold to every car. | Each run, restore 3 Hold to your most damaged car. | guard | doc |
| Turntable Crew | 1, uncommon | bone | Reverse your train's order; fire your front car. | Each run, swap the two cars behind it. | Works | doc |

Two uses stay live for most cards because each card's coupled face pays over turns and its played face pays at once
or reads the turn: Steam Hammer played is a 12 now when Heat is banked; Whistle Stop played reads cards played, coupled
reads cards drawn. Q-genre-1's answer is the payback reading (14.3): a coupled card earns back its play by turn 2 to 4,
so coupling is right early in a fight and wrong late.

## 5. The risk module: `ash`

The defining module is the train (`train`); the risk module is the ash (`ash`). The split follows L62.

- **Its state** (`enc.mech.ash`): the Cinders it owes the draw pile and the burns it owes Daisy at the next turn's
  start, and the Cinders it threw this fight.
- **What it hears.** The train's events of a turn end (`heard`): `highball` with the number of cars that fired.
- **What it does.** At `turnEnd` it only records: the cars the highball fired, and the Cinders still in the hand. At
  `turnStart`, before the draw, it bills: each Cinder in the discard pile burns away (exhausted) for 2 with `loseHp`,
  and the recorded Cinders go on the top of the draw pile (core's `addJunk` with `to: "drawTop"`). Its `value` prices
  the Cinders owed at their burn.
- **What it never writes.** The train's state: cars, Hold, order, Heat, Drag, flatcars. Its `writes` names only
  `"ash"`; each member runs under the L62 comparison (X4-contract, "What it reads and writes").
- **The owner's Runaway Boiler clause is not the ash's.** It is that card's own text, paid at the whistle by the card
  that doubled the Heat, so it stays in the train's module, where the owner wrote it.
- **The upside is the train's, the cost is the ash's.** The highball itself (the second run) is the defining module's
  act: it is the train running. What it costs later is the risk module's. A player who finds the ash fittings leans in
  (B1.4-risk-relics): Bigger Whistle (a highball costs 1 energy), Spark Arrestor (2 fewer Cinders), Asbestos Gloves (a
  Cinder burns for 1), Ash Pan (a coupled Cinder makes 2 Heat a run), and the Ash cards turn Cinders into damage and
  Heat.

## 6. Growth systems that multiply (L9)

1. **The deck**, and each card's tier at Water: what can be coupled and how hard it fires. A tier raises a coupled
   card's number at every run left in every fight (Q-genre-3).
2. **The train's length**: the flatcars, one for each Pick-up taken, from three to eight. Each one is one more card that
   fires every turn.
3. **Fittings**, bolted on the locomotive or the caboose (story 6.4: "a bell, a headlamp, a bigger whistle"): each
   acts at a run's ends or changes a rule of the train or the ash.

They multiply: a run's output is the sum over the cars of each card's coupled number at its tier, times its repeat
fires. A better card (system 1) on more flatcars (system 2) with a fitting that fires the first car twice or makes Heat
for every maker (system 3) grows as the product. The routes (section 7) are arrangements that make the product large.

## 7. Archetypes and their routes (L25, P1, LN137)

Each route names its scaler (what grows with a count the game keeps), what the player arranges to feed it, its break,
and what the simulation reads for it alone, with its partners and among random cards (14.4). None reaches its height
alone or beside any cards.

### 7.1 Firebox: Heat spent each run

- **Scaler.** Heat spent a run (Steam Hammer's 12 for 2, Firebox Blast's 3 a Heat, Scalding Jet across the row).
- **What the player arranges.** Makers ahead of spenders, a Runaway Boiler between them, and a sink that grows with Heat
  (Firebox Blast) behind the boiler, because a doubled boiler with only fixed spenders burns Daisy (14.3).
- **The break.** Coal Shovel, Coal Shovel, Runaway Boiler, Steam Hammer, Firebox Blast: the boiler doubles what the
  shovels made and the blast cashes half each run, so its hit grows by about 9 a turn. With highballs allowed, those
  five cars took a 400-health dummy by turn 7, the last two turns dealing 71 and 123 (`node modes.mjs payback --hb 1`).
- **Its decisions.** Where the boiler stands; how much Heat to leave for the boiler's clause; when to play a shovel by
  hand to feed a highball; when a spender is better played on banked Heat.
- **The simulation** (late window, damage a turn): alone 23.9, with partners 30.4, among random cards 25.3; Heat spent
  a turn 0, 2.7, 0.3. Against the Company Town: won 0%, 100%, 31%.

### 7.2 The Works: repeat fires

- **Scaler.** Repeat fires a run: every time a car fires again in the same run (Double Shift, Coupling Rod, Open Her Up,
  Dead Man's Switch, Brass Bell). Flywheel pays 4 for each.
- **What the player arranges.** Act-again cars behind the cars worth repeating, a Flywheel behind them, and the bone
  cards' order.
- **The break.** Cut Loose in front of Dead Man's Switch: each run Cut Loose uncouples the switch, which counts as
  destroyed, so every other car fires again; the switch comes back to the hand and is laid on the same flatcar for 1
  energy. Every run then fires the whole train twice for 1 energy a turn, and no card text says so (LN238).
- **Its decisions.** The order, re-laying the switch each turn, what to put in front of a Double Shift.
- **The simulation.** Alone 33.5, partners 91.5, random 38.0; repeat fires a run 0, 3.1, 0.7. The Works' payoffs are
  good cards alone (Dead Man's Switch played fires the whole train once), so alone and random still won the Company
  Town (100%, 94%); the scaler reads only with the partners.

### 7.3 The Dining Car: cards drawn past the hand

- **Scaler.** Cards drawn this turn past the five (Whistle Stop coupled pays 6 for each).
- **What the player arranges.** Salvage Crew behind cars that hit (each hit draws), Mail Car, the Dining Car's energy to
  play what comes, Whistle Stop at the back so it fires after the draws.
- **The break.** Rivet Gun, Rivet Gun, Salvage Crew, Mail Car, Dining Car, Whistle Stop, Whistle Stop: the hand reaches
  nine or ten by the end of the run and each Whistle Stop hits for 24 to 30; the hand still has energy to spend.
- **Its decisions.** The hand is the point: what to play from a hand of ten with four energy, what to couple, when to
  stop drawing (the hand holds ten).
- **The simulation.** Alone 24.3, partners 70.9, random 26.8; extra cards drawn a run 0, 1.6, 0.3.

### 7.4 Ash: Cinders thrown

- **Scaler.** Cinders thrown a fight. Ash Hopper burns one in the hand at each run for 8; Clinker's Rake for 2 Heat.
- **What the player arranges.** Highballs (and Open Her Up), Ash Hoppers early in the order so they meet the Cinders
  the highball put on top of the draw, Ash Pan if found.
- **The break.** A highball every turn: the next run's hoppers burn the Cinders the last highball threw, so the cost
  turns into damage and the hand stays clear.
- **Its decisions.** When a highball is worth 2 energy, which Cinders to couple, how many hoppers before the rest.
- **The simulation.** Alone 20.6, partners 31.1, random 22.8; Cinders thrown a fight 4.5, 6.5, 3.5 (every deck can
  highball, so even alone some are thrown). Against the Company Town: 8%, 100%, 38%.

### 7.5 Fittings (L21, L28, B1.4)

| Fitting | Where it is bolted | What it does | Row |
|---|---|---|---|
| Big Stack | locomotive | Each run, make 1 Heat. | Heat maker |
| Brass Bell | locomotive | Your first car fires twice each run. | the train; act-again |
| Brass Boiler | locomotive | Runaway Boiler's clause counts every 10 Heat, not 5. | Heat; softens a cost |
| Pressure Gauge | locomotive | Each run, if your train holds cars of three paints, gain 1 energy. | L28: pays for variety |
| Headlamp | locomotive | Foes in the smoke show their intent (8). | B5.23 |
| Long Siding | caboose | Two more flatcars past the cap; draw 1 fewer card a turn. | L21: removes the cap |
| Swing Coupling | caboose | You may lay a card on a coupled car; the old card goes to your hand. | L21: removes the permanence |
| Spare Coupling | caboose | The first car wrecked each fight comes back to its flatcar at the next run. | the train |
| Bigger Whistle | locomotive | A highball costs 1 energy. | B1.4: raises the risk's upside |
| Spark Arrestor | locomotive | A highball throws 2 fewer Cinders. | B1.4: softens the cost |
| Asbestos Gloves | cab | A Cinder burns for 1. | B1.4: softens the cost |
| Ash Pan | caboose | A coupled Cinder makes 2 Heat each run. | B1.4: the cost becomes fuel |

LN139: every fitting is priced with what holding it costs. None lifts every car with nothing given up: Brass Bell lifts
one car, Pressure Gauge needs three paints, Long Siding costs a card a turn, Stoker's Pride (the nearest card that
lifts others) holds a flatcar.

### 7.6 Buffs and debuffs, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| Heat | the boiler | lemon cards | azure cards, Pressure Valve, Runaway Boiler |
| Block | Daisy and the train | brace cards, Hot Box, Armour Plate | foes' hits; Open Platform's coupled face makes it from free room |
| Drag | the line | foes ahead, the Devil | the run; cleared by a highball |
| Boarded | a car | foes aboard | the run (the car does not fire); the train's hits (boarders first) |
| Hold | a car | wear from hits | Patch Up; Spare Coupling |
| Cinders | the deck | the highball | Ash Hopper, Clinker's Rake, Ash Pan, Spark Shower, Banked Fire |
| Scalded (doc) | a foe | Scalding Jet: the foe takes 2 more from each car hit this turn | multi-hit cars (Rivet Gun) |

### 7.7 Snowballing and stacking (L133, L26, P1, LN141)

- **Snowballing stays** (L133). Inside a fight, each car coupled raises every later run; across a run, flatcars,
  tiers and fittings raise every fight.
- **Deck manipulation twice is better than once** (L26). Salvage Crew draws for every hit, so two crews draw twice per
  hit, and Whistle Stop pays for every extra card: crews times hitting cars times Whistle Stops. Coupling is also deck
  manipulation: each card coupled thins the draw, and two coupled starters leave the good cards coming round more than
  twice as often as one does in a thin deck (growth 2.3's cycle).
- **A compounding payoff keeps its upside and its own steep cost** (P1). Runaway Boiler doubles and burns for what it
  leaves; a highball runs the whole train again and costs the next hand; Dead Man's Switch fires the whole train only
  when it is lost.
- **Defense into offense** (LN141). No card turns Block into damage. Armour Plate and Open Platform's coupled face turn
  the train into Block, not the reverse.

## 8. Hidden intent, and the answer to it (B5.23)

One foe hides its intent: **the Drovers** (Act 3, Hard fight, Alongside), riding in the smoke. Its intent shows only once
something has hit it this turn. The answer is in sight and chosen: the run's hits land first, so a train with a car
that reaches it lights it before the hand is played, and otherwise the player can aim a played attack at it before
deciding how much Block to raise (an order of play). The Headlamp fitting lights it always. No other foe hides.

## 9. The example fight, turn by turn

The Act 1 boss, the Hangman Express, against a deck of the starter and six found cards: Coal Shovel, Steam Hammer+
(upgraded at Water), Salvage Crew, Rivet Gun, Double Shift, Runaway Boiler. Five flatcars (Buck's and one more
Pick-up). Played by the searching player of the simulation (`node modes.mjs example --seed 23`); the words are this
draft's, the numbers are the simulation's.

The rival train runs on the next track: its engine (75 health) and its hook car (25). Daisy has 80 health and five
bare flatcars.

| Turn | The run | What is shown | The hand, and why | The whistle and the foes |
|---|---|---|---|---|
| 1 | Nothing: the train is bare. | The Express will hit for 6; the hook car will hook the rearmost car. | Headbutt, Runaway Boiler, Brace, Headbutt, Salvage Crew. Lays Headbutt on flatcar 1 and Headbutt on flatcar 4, and Brace on flatcar 5: the rearmost car is the one the hook takes, so the cheapest card goes there as bait. | Three cars couple on. Daisy takes 6; the hook lifts car 5, the Brace. |
| 2 | Headbutt 3, Headbutt 3: the Express is at 69. | The Express will gain 6 Block and hit for 8 (3 more for the car it holds). | Headbutt, Brace, Rivet Gun, Brace, Headbutt. Lays Rivet Gun on flatcar 2, lays a Headbutt on flatcar 5 as the next bait, plays a Brace. | Daisy blocks 5 of 8, takes 3, and takes 4 from the hook car's swing. |
| 3 | Headbutt, Rivet Gun twice, Headbutt, Headbutt: the Express's Block goes, then it falls to 60. | The Express will hit for 10; the hook will take car 5 again. | Headbutt, Double Shift, Brace, Coal Shovel, Brace. Lays Double Shift on flatcar 3, right behind the Rivet Gun, so the Rivet Gun fires twice from now on; plays Coal Shovel for 3 Heat to bank for the Steam Hammer that has not come yet; plays a Headbutt at the Express, to 54. | Daisy takes 10. The hook takes the Headbutt bait: the hook car holds two cars and the Express hits 6 harder for them. |
| 4 | Headbutt, Rivet Gun, Double Shift fires the Rivet Gun again, Headbutt: the Express is at 36. | The Express will gain 6 Block and hit for 7. | Steam Hammer+, Headbutt, Headbutt, Runaway Boiler, Brace. The engine is low enough that the train could fell it next turn, and then the hook car would roll away with two cards for the run. So she plays Steam Hammer+ on the banked Heat at the hook car (16) and both Headbutts at it: it falls, and the Brace and the Headbutt drop back into the discard pile. The Express stays at 36. | Daisy takes 7. |
| 5 | The run: the Express is at 24. | The Express will hit for 9. | Brace, Brace, Coal Shovel, Salvage Crew, Brace: nothing in hand can finish it. She plays one Brace, then **highballs** with the 2 energy left: the train runs again, five fires, and the Express falls to 6. Five Cinders go on top of the draw pile. | Daisy blocks 5 of 9. |
| 6 | The run fells the Express before the hand matters. | | The hand is five Cinders, and the fight is over before they can burn. | Won in 6 turns, 34 health lost, no card lost for the run. |

What it shows: the bait at the back and the hook's price (10.4); a Double Shift placed behind the car worth repeating; Heat
banked by hand for a spender still to come; the hand aiming where the train does not (the hook car); a highball as the
finisher, whose Cinders never come due. The searching player took this line on dev seed 23. Over 40 Hangman fights with
this deck (`node modes.mjs hook`, dev and confirm seeds) it lost a card for the run in 77.5% of fights, and 62% to 67%
of the cards lost were starters: the hook mostly takes bait (fork F6).

## 10. The world around the train

### 10.1 The built things of a fight (story section 13)

| Built thing the story names | Its place in the mechanic |
|---|---|
| The Devil's engine, with its cowcatcher and stack | The locomotive: fires first, carries the fittings bolted on it; its cowcatcher is where Ahead foes meet the train |
| Its tender | The boiler and Heat: the gauge Clinker keeps |
| The carriages a fight installs | Flatcars with coupled cards, in firing order |
| The caboose (the back car) | Fires last; carries the caboose fittings; the Hangman hooks the rearmost coupled car in front of it |
| Fittings bolted on the engine (a bell, a headlamp, a bigger whistle) | Brass Bell, Headlamp, Bigger Whistle, and the rest of 7.5 |
| Daisy in the cab, a hoof on the throttle | The hand and the whistle; the highball is her pull on the throttle |
| Clinker on the footplate | Heat, and the Cinders his firebox throws |
| Buck in the back car; the herd on the roofs and the tender | The flatcars: one for each Pick-up, Buck's the first, the riders drawn on them |
| Foes ahead, alongside, aboard | The three trouble marks, each with its own act on the train (2.7) |

### 10.2 What is made from what

- A card found (a fight's reward, the Cash Cow's crate, a tip) is a car waiting to be coupled on.
- A fitting comes off a siding (Find), a hard crew or a boss, and is bolted on the engine or the caboose.
- A Pick-up's riders bring their flatcar: the herd is the train's length.
- Scrip, the Devil's paper, buys cards, fittings and a card's removal at the Cash Cow's handcar.
- A Cinder is made from a highball's run, and the Ash cards make Heat and damage from it.
- A card the Hangman's hook car carries away is gone from the deck for the run (10.4).
- *The Offer* (story 7.2): leave one card on a siding for its price in scrip. It is the one place a run trades a card
  for scrip; its price is the shop's buying price for that card.

### 10.3 Between fights (B5.14-office)

Every service is a stop on the chart, offered the same way in every act, at the cost of the stop not taken.

| Stop | What it does | What it costs |
|---|---|---|
| Water | Heal a third of Daisy's health, or raise one card a tier (shown before and after) | the stop |
| Shop (the Cash Cow) | Cards, fittings, a card's removal, for scrip | the stop |
| Find | Take the siding's fitting or leave it | the stop |
| Pick-up | One more flatcar for the rest of the run (to eight) | the stop |

### 10.4 The bosses, as the rules hold them (LN220, LN74)

- **The Hangman Express** (Act 1). Two foes on the next track: its engine and its hook car. The hook car's intent
  alternates *Hook the rearmost car* (lemon brackets on it) and a swing at the cab; a hooked car's card hangs on the
  hook, out of the fight, and the engine hits 3 harder for each car it holds. Break the hook car and every car it holds
  drops into your discard pile. Fell the engine while the hook car still holds cars and the hook car rolls away with
  them: those cards are lost for the run (story: "no line promises it back"). The train's hits land on the engine
  first, so saving the cars takes played attacks aimed at the hook. What is coupled last is what the hook takes: a
  starter or a Cinder there is bait, and no card says so (LN238). It threatens from its first turn and ramps.
- **The Company Town** (Act 2). It rolls alongside on its own tracks. Every other turn its intent is *Build a model*: a
  new foe arrives (it acts the turn after, L117), each model bigger than the last; on the other turns it shells Daisy
  and the rearmost car. Models run ahead of it, so the train's hits land on them; the hand must aim at the Town, and
  felling the Town ends the fight (the models go home). It tests the train and the hand together (LN224). Its models
  grow by number built, never by a turn count (L75).
- **The Devil Himself** (Act 3). He rides alongside and reaches any car: *Pull a car off* (the front car's card goes to
  the discard pile), *Hand on the brake* (Drag 2), a reach for the cab, a double reach; he ramps every turn. A highball
  shakes his hand off the brake: "don't stop for anything" is the fight's question (story 13's brake).

### 10.5 The trouble marks change a fight's rules (LN219, LN277, L23)

- **Ahead** fights lay Drag: a train of few strong cars at the front shrugs it off; a long train loses its back.
- **Alongside** fights hit cars: a train with Block cars and Hold to spare, or cheap cars at the back, takes it.
- **Aboard** fights board cars: a train with many cars, or hitters that land on boarders first, takes it.
- The four ways in that speak of a race (*The Yard Gate*, *The Rail Gang*, *Burning Ties*, *The Burning Trestle*) are
  built as Drag and growing hits, each a state on the line or a foe's ramp, never a count of turns (LN277, L75): "go
  fast enough" is a highball through the Drag.
- LN277 found Act 3's pool holds one plain fight of each mark outside the cold opens, so a train built against one kind
  has one fight to pick there. Ask `T3-act3-marks` (to the words lane) asks for a second plain fight of each mark in
  Act 3, or a case dealt to more than one stop.

### 10.6 The run on the chart (`MapRules`)

The chart is the story's (6.1, 6.2): branching lines, every stop's kind shown ahead, forward only.

| Kind (the key's word) | `StopDoes` | What it gives |
|---|---|---|
| Fight | `fight`, tier `normal` | a card pick, scrip |
| Hard fight | `fight`, tier `elite` | a fitting, a card pick at elite odds, more scrip: a harder fight pays more |
| Pick-up | a prize stop with a scene (ask `T2-scene-stop`) that raises the flatcars (ask `T2-herd-count`) | one flatcar for the run |
| Unknown | `unknown`, hidden | the story's scenes and their optional steps |
| Find | `prize`, relics 1 | a fitting, taken or left |
| Water | `either` of `rest` and `study` | heal or a tier |
| Shop | `fence` | the Cash Cow |
| Boss | `last` | the act's boss |

- **Rows.** 11 rows before the boss (the story's rows 1 to 11; its row 0 is the opening and the call). **Width**
  `[2, 4]`.
- **Spacing.** `through: { 0: fight }` (the cold open, on every line); `first: [fight]`; `beforeLast: [water]` (row 11
  is Water on every line); `from: { hardFight: 3, water: 2, shop: 1, pickUp: 1 }` (no hard fight on the story's rows 2
  and 3, no Water before row 3); `notTwice: [hardFight, pickUp, water, shop, find]`.
- **Scenes** at the story's rows 2 (Act 1: Buck at the first switch, whose flatcar every run gets), 6 and 10.
- **Counts.** Pick-up: 2 an act, each reachable by more than one line, so a herd route can take four or five flatcars
  over a run and a fighting route one or two. Hard fight: 3 an act. The simulation's run took one Pick-up an act
  besides Buck's (14.5).

## 11. The contract with the engine (the gate's first part; `docs/yard/harness/X4-contract.md`)

### 11.1 `train`, the defining module

| Member | What it does here |
|---|---|
| `id`, `role` | `"train"`, `"defining"`; `secondWay: false` |
| `writes` | `["train"]` |
| `init(es, run)` | the flatcars from the run state (3 plus Pick-ups, at most 8), Heat 0, Drag 0, no cars; reads the fittings |
| `run` | `init`: flatcars 3; `close`: carries the flatcars unchanged and removes a card lost to the hook (ask `T3-lose-for-run`); `carried`: "Train: N flatcars" |
| the run (ask `T3-run-after-draw`, filed by draft-1) | after rule 13 and the draw: fires the locomotive's fittings, each car in order, the caboose's fittings, through core verbs (`dealHit`, `addBlock`, `drawCards`) or the card's own effect (`runEffect`) |
| `hooks.turnEnd(es, s, { payload })` | couples the laid cards to their flatcars; runs the highball when the payload names it (and spends 2 energy); applies Runaway Boiler's clause with `loseHp`; emits `highball` with the cars fired |
| `endTurn` | the payload: each laid card's uid and flatcar, and the highball flag (`"12@1,17@3:hb"`); `menu` lists the plain end and the highball end; `problem` refuses a full flatcar, a card not in hand, more energy than is left; `search.seeds` the plain and highball ends; `search.grow` adds each card in hand on every free flatcar, so a payload is grown in every order (HS-a) |
| `canPlay` | refuses a Cinder |
| `beforeBlock(es, s, hit)` | a hit flagged for a car (`car:rear`, `car:front`, `car:third`, `car:mine`): `pass` is what Block can take, and the rest comes off the car's Hold; a car at 0 is wrecked (its card to the discard pile; Dead Man's Switch fires) |
| `enemyOp` | `board` (a named car), `drag` (N), `hook` (the rearmost car), `uncouple` (a named car), `build` (the Company Town's model, through `addEnemy`); `text` words each |
| `hitWords` | "on the rear car", "on the front car", "on the car he stands on" |
| `intentHidden` | the Drovers, until hit this turn, unless the Headlamp is bolted on |
| `value(es, s)` | each car's run (its coupled number, at the Heat it will have) times the runs left, read as the foes' health over the train's damage a run, at the leaf's price of a foe's health; Heat at what the spenders on the train turn it into; Drag at the cars it stops for the runs left |
| `cardText` | both faces: "Play: ... / Couple: ..." at every tier |
| `scales` | Steam Hammer, Firebox Blast, Scalding Jet: "Heat"; Flywheel: "repeat fires this run"; Whistle Stop: "cards drawn this turn past your hand"; Ash Hopper: "Cinders in your hand"; Bellows: "cars ahead of it"; every coupled face that fires each run: "turns" |
| `progress` | the share of the foes' starting health gone, never falling |
| `counts` | Heat, Drag, Hold (each car), flatcars, with section 2.10's words |
| `observe`, `narrate`, `tell` | each car with its card, paint, Hold, boarder and what it will do; Heat, Drag; "Car 3 fires: 12 to the Rail Gang" |

### 11.2 `ash`, the risk module

| Member | What it does here |
|---|---|
| `id`, `role`, `writes` | `"ash"`, `"risk"`, `["ash"]` |
| `init` | owes nothing, thrown 0 |
| `hooks.turnEnd(es, s, { heard })` | records: from `highball` heard, the Cinders to throw; the Cinders still in the hand |
| `hooks.turnStart(es, s)` | before the draw: exhausts each Cinder in the discard pile and bills 2 for each with `loseHp`; puts the recorded Cinders on the top of the draw pile; owes nothing again |
| `value` | minus the burns owed and the burn the Cinders owed would cost if held |
| `counts` | Cinders (in the draw pile and the hand), with 2.10's words |

### 11.3 The gate's third part (L62), by structure and by test

The ash module is given only its own state (`{ cinders, burns, thrown }`), its `writes` is `["ash"]`, it bills only at
a later turn's start (DESIGN 6.1), and everything it does goes through the chassis: a junk card on the draw pile, an
exhaust, a loss of health. The probe's L62 comparison of the
train's JSON before and after every risk member holds by construction. T4's test: a run of turns with a highball every
turn, with the train's state hashed before and after each `ash` member.

### 11.4 What core lacks

| Need | Ask | Size |
|---|---|---|
| A member after the draw, where the train runs | `T3-run-after-draw` (draft-1's, the same need) | S |
| A count of cards drawn this turn (Dining Car, Whistle Stop) | `T3-drawn-this-turn` (draft-1's, the same need) | S |
| A verb that takes a deck card for the run in a fight (the hook car rolls away) | `T3-lose-for-run` | S |
| A stop that raises a run count outside a fight (Pick-up) | `T2-herd-count` (the story's) | S |

No card aims at a car: every card that acts on a car names it by a rule (the preceding car, the cars either side, the
front, the rear), so K7's one M change in core is not needed.

## 12. What it costs to build (`engine-costs.md` section 3)

| Kind | Here | Core | Module | Client |
|---|---|---|---|---|
| K1 play or couple | couplings in the whistle's payload | none | M | M (laying a card on a flatcar) |
| K2 flatcars | run state, Pick-ups | S (`T2-herd-count`) | S | M |
| K3 out of the draw | exhausted and `standing` | none | none | piles' counts |
| K4 the run | after the draw | S (`T3-run-after-draw`) | M | M |
| K5 Heat | module state, `counts` | none | S | the template's counter |
| K6 a car that acts on another's act | Salvage Crew, Flywheel | none | S | M |
| K7 acts on the train | by rule, never a target | S (`T3-drawn-this-turn`) | M | M |
| K8 hits on cars | `beforeBlock` with a car flag | none | S | M |
| K9 board, alongside, ahead | `enemyOp` | none | M | M |
| K10 the hook | for the fight in module state; for the run | S (`T3-lose-for-run`) | S | M |
| K11 the Company Town | `build` through `addEnemy` | none | S | `waiting` figure |
| K12 the herd | the flatcars | (K2) | (K2) | riders on the flatcars |
| K13 the drawn train | `observe` | none | `observe` | M |
| K14 the pilot | `value` over turns left; `grow` in every order | none | S | none |
| `ash` | junk on top, exhaust, loss of health | none | S | the Cinder card |

In all: four S changes in core, a defining module of size M (the King Below's Work, its nearest, is 516 lines) and a
risk module of size S. The search's payload grows h!/(h-j)! x C(k, j) couplings, doubled by the highball flag; growth
in every order keeps a set-up laid before its pay-off (`search.one-order`).

## 13. The copy checks (research section 7), each in a line

- **Monster Train**: its units fight foes climbing floors; here one row of cards fires locomotive to caboose before your
  hand, and foes come at the train from outside it.
- **Slay the Spire's Powers**: a Power is a card made to stay; here every card can stay, in an order, hit by foes, and
  costs a flatcar.
- **The Defect's orbs**: orbs are channelled and pushed out in slots; here a card stays where it is coupled and fires
  its own face, with no evoke and no Focus.
- **Star Realms' bases**: a base is bought to stay; here any card may become a car for one fight, in order.
- **Cobalt Core**: drones fire after the turn; here the train fires before the hand, and the overload's cost is ash in
  the next hand, not hull at 3 Heat.
- **Dominion's Prince**: one card replayed every turn for the game; here many, for one fight, in order.
- **Balatro**: jokers scored on poker hands; here no hands to score, foes to beat, and a run that fires itself.
- **Super Auto Pets**: a team fights with no input; here the hand is played after every run.
- **The Bazaar**: items on cooldowns; here turns and one fixed order.
- **Backpack Battles**: a grid of linked items; here a line of cars.
- **Last Train Home**: crew assigned to cars in real time; here cards in cars, turn by turn.
- **Sunless Skies**: a locomotive captained top-down; here a train on rails, built card by card each fight.
- **FTL**: a ship of rooms and boarders; here boarders stop one car, and cars are cards, not rooms with power.
- **Colt Express**: programmed actions on train roofs; here no programming and no roof layer.
- **Choo-Choo Charles**: a train with legs hunting you; here a rival train with a hook that takes your back car.
- **The Final Station**: a side-on train under pastel skies; here each car is its card's machine.
- **Darkest Dungeon**: a party in a line; here one cow and her train, with no torch.
- **Hades**: escape back to a home each death; here a fresh escape on a stolen train, and fights won by a machine.
- **Cult of the Lamb**: a sacrificed animal serving a god; here she serves nobody.
- **Grim Fandango**: a train you earn in an afterlife; here a stolen one.
- **Hard West 2**: a posse robbing a ghost train with poker hands; here she owns the train from the start.
- **Afterparty**: leave Hell by a contest of drink; here by running.
- **Final Fantasy VI's ghost train**: a train as the foe; here the train is hers.
- **Spiritfarer**: a boat grown by building on deck; here one card a car, for one fight.
- **Ghost Riders in the Sky**: a sky stampede; here cattle ride and foes ride beside.
- **That Hell-Bound Train**: a bargain to stop time; here no stopped time and no bargain taken but *The Offer*.
- **The Devil's Railroad**: the name, never used.
- **Diablo II's cow level**: armed cows; here no cow is a foe.
- **Home on the Range**, **Chicken Run**, **Ferdinand**, **Cow and Chicken**, **Abattoir**: the cow, the escape and the
  slaughterhouse are the story's; no turn of theirs is a card game.
- **Slay the Spire's Burn status** (this draft's own nearest for Cinders): a Burn is a foe's card that stays and burns
  at every turn's end; a Cinder is the player's own ash, put on the next hand, gone after one whistle, and couplable.
- **Imperial Settlers** (play or build): a location stays all game and is razed for goods; here a car stays one fight
  and is the same card's second face.
- **The King Below**: its hand lays a row each turn that one Work fires at the turn's end; here the train already
  runs before the hand is dealt, cars stay the whole fight and the row is never laid again (Q-house-10).
- **Her Mark**: play a card or spend it at the turn's end for symbols; here the second use builds a machine that fires
  every turn.
- **Everybody Back In**: a press at the turn's end cages foes; here foes are fought, and the train acts at the turn's
  start.
- **Mothlight**: a vehicle guided home; here the vehicle is the deck and fights.

## 14. The simulation

One file of rules (`sim.mjs`), one of measures (`modes.mjs`), Node with no dependencies, single process. Seeds: dev
seeds from 1, confirm seeds from 10001; no frozen seed is used. `./all.sh` writes every `out-*` file in about seven
minutes on a loaded machine.

### 14.1 What it plays

- The rules of section 2, with the cards of section 4 marked "sim" and the fittings Big Stack, Brass Bell, Spark
  Arrestor, Ash Pan, Pressure Gauge, Long Siding (as 1 fewer card a turn).
- Placeholder foes for each act's cold opens, pool fights, hard fight and boss, with section 2.7's acts and section
  10.4's bosses; every foe's hit is scaled by 0.85 (`T.foeScale`), and the numbers are A3's to write.
- Daisy 80 health, 3 energy, 5 cards, a hand of 10; Hold 10; highball 2 energy; a Cinder burns 2.
- A run: per act, the cold open, a pool fight, a Water, a Pick-up (Act 1 also Buck's, before its first pool fight), a
  pool fight, a hard fight, a Find, a pool fight, a Water and the boss. A card pick after each fight (a route-aware
  drafter), a fitting after each hard fight and boss, a Water heals 30% below 70% health and raises a card otherwise,
  and three quarters of the missing health come back at each act's seam.

### 14.2 The players, over the same fights

- **Random**: a legal action at random until it ends the turn; highballs at random.
- **Greedy**: one step ahead: the action whose immediate effect is best for its energy, coupling by a guess of a car's
  worth over the runs left less the flatcar it takes from a better card; highballs only when it pays at once.
- **Searching**: a beam (14 wide) over the turn's plays and couplings in every order, each plan scored at a leaf that
  runs the whistle, the foes' turn and the next run; the best 8 plans (and always the empty one) are then played out
  six times to the fight's end by the greedy player, and the best mean wins.

Reference decks: Act 1 the starter and four cards on four flatcars; Act 2 nine cards on five; Act 3 thirteen on six.

Every encounter of the act (Act 1: 10, Act 2: 8, Act 3: 8), 30 seeds each for random and greedy and 15 for the searching
player; whole runs: 90 each for random and greedy, 30 for the searching player. Dev seeds, with the confirm seeds' value
after the slash.

| Act | Player | Fights | Won (%) | Health lost a fight | Turns | Highballs a fight | Biggest turn's damage |
|---|---|---|---|---|---|---|---|
| 1 | random | 300 | 87.3 / 88.7 | 41.1 / 41.7 | 6.6 | 1.0 | 17.4 |
| 1 | greedy | 300 | 96.3 / 96.3 | 20.4 / 19.3 | 4.0 | 0 | 20.0 |
| 1 | searching | 150 | 100 / 100 | 9.2 / 9.1 | 3.9 | 0.2 | 23.5 |
| 2 | random | 240 | 58.8 / 57.9 | 59.7 / 59.2 | 8.2 | 1.3 | 17.8 |
| 2 | greedy | 240 | 87.1 / 85.8 | 30.7 / 30.4 | 6.1 | 0 | 21.9 |
| 2 | searching | 120 | 96.7 / 94.2 | 15.8 / 17.8 | 5.5 | 0.8 | 26.9 |
| 3 | random | 240 | 47.5 / 45.0 | 64.0 / 65.4 | 7.6 | 1.1 | 20.4 |
| 3 | greedy | 240 | 85.8 / 84.2 | 42.6 / 42.0 | 6.6 | 0 | 21.7 |
| 3 | searching | 120 | 95.0 / 94.2 | 27.0 / 28.0 | 5.5 | 0.8 | 28.3 |

| Whole runs | Runs | Won (%) | Reached Act 2 (%) | Reached Act 3 (%) |
|---|---|---|---|---|
| random | 90 | 0 / 0 | 0 / 0 | 0 / 0 |
| greedy | 90 | 0 / 0 | 6.7 / 1.1 | 0 / 0 |
| searching | 30 | 23.3 / 20.0 | 100 / 100 | 73.3 / 70.0 |

The searching player loses half the health the greedy one does in every act, and only it wins runs: the margin comes
from where it couples (behind the right car, bait at the back, a free flatcar kept for a better card), when it
highballs (about once a fight, mostly as a finisher) and where it aims (the hook car, the Company Town). A turn holds a
choice: the greedy player never highballs and the random one highballs blindly, and both do worse.

### 14.3 LN280, first number: the turn by which a coupled card has paid back its play

Each owner's card, and the two starters, in an eight-turn fight against a dummy that hits for 8 a turn, beside the cars
that give it a job (its context, below). On turn 1 the card is either coupled or played; after that the searching
player plays every turn and couples nothing, with no highball. The value is damage dealt minus health lost, summed by
turn; the payback turn is the first turn from which the coupled arm is ahead and stays so. 60 fights an arm, dev seeds.

| Card | Its context (cars standing from turn 1) | Payback turn, dev (confirm) | Value by turn 4, coupled against played | Health lost, coupled against played |
|---|---|---|---|---|
| Coal Shovel | Steam Hammer behind it | 2 (2) | 66.6 against 41.6 | 15.1 against 21.9 |
| Steam Hammer | Coal Shovel ahead of it | 3 (3) | 66.6 against 49.5 | 15.1 against 14.7 |
| Salvage Crew | Rivet Gun ahead; Rivet Gun and Dining Car behind | 6 (6) | 87.6 against 91.2 | 4.4 against 10.9 |
| Double Shift | Rivet Gun ahead of it | 3 (3) | 73.6 against 61.4 | 13.8 against 16.4 |
| Dead Man's Switch | Rivet Gun, Coal Shovel, Steam Hammer ahead; a foe that hits the rearmost car for 12 | 3 (3) | 157.1 against 143.7 | 0 against 0 |
| Runaway Boiler | two Coal Shovels ahead; Steam Hammer and Firebox Blast behind | 2 (3) | 122.6 against 89.2 | 18.8 against 10.3 |
| Dining Car | none | 3 (3) | 43.9 against 38.7 | 10.8 against 14.9 |
| Coupling Rod | Rivet Gun ahead; Coal Shovel and Steam Hammer behind | 2 (2) | 114.3 against 94.7 | 4.4 against 6.7 |
| Headbutt (starter) | none | 4 (4) | 42.0 against 39.0 | 17.4 against 16.2 |
| Brace (starter) | none | 3 (3) | 40.2 against 36.8 | 11.9 against 15.7 |

A coupled card pays back by turn 2 to 4, and an Act 2 or 3 fight lasts about five turns (14.2): coupling is right on
turns 1 and 2, close on turn 3 and wrong after, which is the choice the owner's install asks for. The starters pay back
last, so coupling one is for thinning or bait.

Three findings come of it (LN85, LN86):

- **Salvage Crew** pays back last (turn 6) because cards drawn need energy to be played; beside a Dining Car and two
  Rivet Guns it still trails a played Salvage Crew until turn 6. Its theory: the draw outruns the energy. The Dining
  route (7.3) gives the draws a payoff that needs no energy (Whistle Stop reads cards drawn), which is where it earns
  its flatcar.
- **Runaway Boiler**, coupled with two shovels and only fixed spenders behind it, burned Daisy to death in an earlier
  measure: doubling outgrows any fixed spend, and its clause bills what is left. With Firebox Blast (which spends half)
  behind it, it pays back by turn 2 (turn 3 on confirm seeds) and is the Firebox route's break. The clause is the
  owner's and stays; the doubling is the overload he asked for (LN224).
- **Dining Car** as worded meets the opening draw, so it is 1 energy every turn from the turn after it couples: the
  strongest jade car, paid for by its flatcar. If the owner meant draws past the hand, the word changes and Whistle
  Stop's reading is the model (fork F5).

### 14.4 The routes, each scaler three ways

Each route's deck is the starter with its payoffs (alone, padded to size with starters), with its payoffs and partners,
with its payoffs and random pool cards in place of the partners (8 draws), and a plain deck of random cards of the same
size. Each plays an eight-turn stress fight against a 400-health dummy on six flatcars (damage a turn in turns 1 and 2,
and in turns 5 to 7), and the Company Town. The searching player throughout.

Damage a turn in turns 5 to 7 on the stress fight (turns 1 and 2 in brackets), the scaler's own count, and the Company
Town (won %, health lost). Dev seeds, confirm seeds after the slash. Population: 24 stress fights and 12 Town fights a
variant (16 Town fights for the random and plain variants, which spread their fights over 8 decks each).

| Route | Variant | Late damage (early) | Scaler's count | The Company Town: won, health lost |
|---|---|---|---|---|
| Firebox (Heat spent a turn) | alone | 23.9 (3.7) / 25.0 | 0 / 0 | 0%, 80 / 0%, 80 |
| | partners | 30.4 (3.8) / 33.1 | 2.7 / 2.8 | 100%, 21.8 / 100%, 15.6 |
| | random | 25.3 (5.4) / 27.5 | 0.3 / 0.6 | 31%, 63.1 / 63%, 44.2 |
| | plain | 26.1 (3.5) / 24.8 | 0.2 / 0.5 | 69%, 46.5 / 69%, 47.9 |
| Works (repeat fires a run) | alone | 33.5 (4.3) / 34.4 | 0 / 0 | 100%, 9.8 / 100%, 11.9 |
| | partners | 91.5 (7.4) / 80.9 | 3.1 / 2.3 | 100%, 3.3 / 100%, 3.8 |
| | random | 38.0 (2.8) / 37.4 | 0.7 / 0.4 | 94%, 19.0 / 100%, 13.8 |
| | plain | 22.2 (2.4) / 30.2 | 1.3 / 1.2 | 38%, 60.4 / 63%, 54.7 |
| Dining Car (cards drawn past the hand, a run) | alone | 24.3 (4.3) / 24.2 | 0 / 0 | 75%, 60.3 / 33%, 70.2 |
| | partners | 70.9 (3.4) / 78.1 | 1.6 / 1.7 | 100%, 12.8 / 100%, 12.8 |
| | random | 26.8 (5.4) / 26.3 | 0.3 / 0.1 | 56%, 47.2 / 56%, 57.1 |
| | plain | 27.9 (3.5) / 32.2 | 0 / 0 | 69%, 39.0 / 69%, 41.9 |
| Ash (Cinders thrown a fight) | alone | 20.6 (3.6) / 20.7 | 4.5 / 4.0 | 8%, 77.3 / 8%, 77.0 |
| | partners | 31.1 (4.1) / 29.4 | 6.5 / 6.3 | 100%, 21.8 / 100%, 19.3 |
| | random | 22.8 (4.1) / 24.0 | 3.5 / 2.2 | 38%, 67.0 / 69%, 49.6 |
| | plain | 25.1 (3.1) / 28.0 | 1.7 / 0.9 | 56%, 53.9 / 44%, 51.1 |

The early window is flat across every variant: no route reaches its height from the first turn, because every car
waits a turn to fire and costs a card's energy. The stress fight's late damage rises for every deck, even plain ones,
because any train fills as a fight goes on (research finding 10); the scaler's count and the boss tell the routes
apart.

A scaler reads as high among random cards as with its partners in none of the four. The Works' and the Dining Car's
payoffs are good cards alone (Dead Man's Switch played; Whistle Stop played), so a deck holding them wins the Company
Town without its partners; the scaler itself (repeat fires, extra draws) reads near zero without them.

Two scalers were wrong before this measure and were changed by it: Flywheel paid for every car fired before it (alone
it read 40 of the partners' 88), and now pays only for repeat fires; Whistle Stop paid for the hand's size (five at
every run, so it was self-starting), and now pays only for cards drawn past the hand.

### 14.5 LN280, second and third numbers: the train that plays itself, and what is left to decide

At the start of each turn of every fight of every run, after the run, a copy of the fight is played on with no card
played, no coupling and no highball. The state is reached when that copy wins. It is read two ways: as LN280 words it
(any state from which doing nothing wins, which counts the last turn of most fights), and strictly (reached with at
least half the fight's starting foe health still standing). From the turn the state is reached, each turn's best plan
is compared with the empty plan by the search's played-out score: it differs when the best plan is not empty and scores
more than 1 point above it.

80 runs on dev seeds and 80 on confirm seeds, the searching player, one Pick-up an act besides Buck's.

| Reading | Dev | Confirm |
|---|---|---|
| Runs won | 13.8% | 15.0% |
| Runs reaching Act 3 | 66.3% | 67.5% |
| As LN280 words it: first act in which a fight reached the state (runs) | Act 1: 80 of 80 | Act 1: 80 of 80 |
| Strictly: first act (runs) | Act 1: 62, Act 2: 7, Act 3: 4, never: 7 | Act 1: 64, Act 2: 3, Act 3: 1, never: 12 |
| Fights reaching the strict state | 156 of 1,204 (13.0%) | 139 of 1,203 (11.6%) |
| by act | 19.0%, 9.2%, 8.6% | 20.0%, 6.8%, 4.5% |
| Hard fights and bosses reaching it, by act | 48/160, 13/141, 0/73 | 46/160, 6/141, 0/68 |
| Turns after the state (as worded) on which the best play differs from doing nothing | 84.0% of 832 | 83.9% of 855 |
| The same, after the strict state | 85.9% of 313 | 90.5% of 285 |
| Mean biggest turn a fight, by act (largest seen) | 24.9 (100), 31.3 (142), 32.8 (131) | 25.0 (79), 31.3 (140), 34.6 (154) |

What it says. As LN280 words it, the state is reached in Act 1 by every run: it is the end of most fights. The strict
state is the train that plays the fight: reached in 13.0% of fights (11.6% on confirm seeds), mostly in Act 1's hard
fights and boss, seldom in Act 2's and never in Act 3's (48 of 160, 13 of 141 and 0 of 73 on dev seeds). That is
backwards for LN223 ("getting there is the challenge"): Act 1's hard fight and boss have nothing that answers a running
train (the Brand Inspector boards one car, the hook takes one every other turn), so A3 gives them that, and T5
measures it (fork F3). After the state, the best play differs from doing nothing on 84% of turns (83.9% on confirm
seeds; after the strict state 85.9% and 90.5%): a running train still leaves the hand something to do (LN224).

### 14.6 LN280, fourth number: every flatcar full against half

The reference Act 3 deck and a Firebox deck, on six and on eight flatcars, over every Act 2 and Act 3 fight, once free
to fill every flatcar and once held to half of them (`cap`). Searching player, 3 fights an encounter, dev seeds.

| Deck, flatcars | Every flatcar free to fill: health lost, won, turns | Held to half: health lost, won, turns | Spread in health a fight |
|---|---|---|---|
| Act 3 reference, 6 | 20.4, 95.8%, 5.2 | 24.7, 91.7%, 5.8 | 4.3 |
| Act 3 reference, 8 | 21.2, 95.8%, 5.3 | 22.8, 91.7%, 5.4 | 1.6 |
| Firebox, 6 | 21.3, 97.9%, 5.2 | 25.3, 91.7%, 5.6 | 4.0 |
| Firebox, 8 | 20.9, 100%, 4.9 | 24.2, 91.7%, 5.3 | 3.3 |

Population: 16 encounters, 3 seeds each, 48 fights a cell.

The spread is small because a fight seldom lasts long enough to fill every flatcar: three energy couples one or two
cards a turn, and an Act 2 or 3 fight lasts about five turns. The flatcars past the fourth pay in long fights (hard
fights and bosses), which is where a herd route's Pick-ups earn their stops.

### 14.7 Each rule tried the other way

40 runs each on dev seeds and on confirm seeds, the searching player, the same foes.

| Variant | Runs won | Reached Act 3 | Health lost a fight | Plays a fight | Couplings a fight | Highballs a fight | Fights the train plays by itself (strict) |
|---|---|---|---|---|---|---|---|
| This draft | 17.5% / 17.5% | 75% / 70% | 13.3 / 14.2 | 8.3 / 8.6 | 3.5 / 3.7 | 0.7 / 0.7 | 14.2% / 12.3% |
| The train runs at the whistle | 52.5% / 57.5% | 87.5% / 97.5% | 10.4 / 10.9 | 5.4 / 5.4 | 4.5 / 4.6 | 1.0 / 1.0 | 35.5% / 35.5% |
| A highball throws no Cinders | 22.5% / 22.5% | 70% / 85% | 13.3 / 13.9 | 7.6 / 7.8 | 3.4 / 3.5 | 1.1 / 1.1 | 12.3% / 9.7% |
| Coupling costs no energy | 35.0% / 35.0% | 77.5% / 85% | 11.6 / 11.7 | 6.1 / 6.1 | 5.2 / 5.4 | 1.7 / 1.7 | 18.5% / 18.8% |

Dev seeds, then confirm seeds.

- **The train at the whistle** wins three times as many runs, plays fewer cards and plays itself far more: it makes the
  hand a loader and the machine the game. The draft keeps the train at the start (fork F1).
- **A free highball** (no Cinders) changes little at 2 energy: the energy is the main price, and the Cinders shape when
  it is paid. An earlier free highball (no energy) was used every turn and sent the hand into a spiral of Cinders that
  burned a deck to death (LN154): that is why Cinders burn away after one whistle and a highball costs energy.
- **Free coupling** fills the train in two turns (5.2 couplings a fight) and doubles the win rate: the card's own cost is
  what makes coupling a choice.

### 14.8 The safest slow line (LN180)

A waiter couples every guard card, plays every guard card, attacks with what is left and never highballs, with a deck
of the starter, two Cowcatchers, two Armour Plates, a Hot Box and a Rivet Gun. Against each act's fights, beside the
searching player with the same deck, and alone against one ramping foe of each act.

| Act | The waiter: won, health lost, turns | The searching player, same deck: won, health lost, turns |
|---|---|---|
| 1 | 100%, 14.8, 12.1 | 100%, 5.0, 4.7 |
| 2 | 87.5%, 25.1, 15.1 | 91.7%, 14.5, 6.5 |
| 3 | 70.8%, 44.2, 14.4 | 87.5%, 21.3, 6.4 |

One ramping foe alone, the waiter: the Yard Gate 100% won, 21.4 health, 10.4 turns; the Rail Gang 100%, 29.9, 11.6; the
Night Herd 79.2%, 68.7, 15.0. Dev seeds; 60, 48 and 48 waiter fights by act, half as many searching ones, 24 a lone foe.

Waiting wins Act 1 at three times the cost, loses one fight in eight in Act 2 and three in ten in Act 3: every foe's hits
ramp, Drag piles on a train that never highballs, and a guard car's Block does not grow. The safest slow line is a
losing one from Act 2 on.

### 14.9 No fight a player cannot leave (LN154)

Every encounter of every act with that act's reference deck, by the random, greedy and searching players: 598 fights, and
none reached the 40-turn cap.

The one such state the simulation found, before this draft's rules settled, was the Cinder spiral (14.7); Cinders now
burn away after one whistle and a highball costs energy, so a hand of ash is never more than one turn's.

### 14.10 What it cannot say

- Its foes are placeholders tuned in four passes against its own player; absolute win rates are theirs, and only the
  comparisons are the draft's.
- Its drafter is a route-aware guess, not a person, and it never removes a card or shops.
- Hidden intent, the Headlamp, Patch Up, Turntable Crew, Blowdown, Spark Shower, Banked Fire, Swing Coupling and Spare
  Coupling are not simulated.
- The searching player's played-out scores use the greedy player beyond the turn, so its judgement of a long set-up is
  short; a person sees further.
- Confirm seeds were run for the players, routes, payback, runs and rules measures (section 14.11).

### 14.11 Confirm seeds

Every table above that has a slash gives the confirm seeds' value after it (from 10001, the same populations). The
confirm seeds move no reading across a line the draft draws: the searching player still loses about half the greedy
one's health; each route still reads at its height only with its partners; the payback turns move by at most one
(Runaway Boiler, 2 to 3); the strict self-playing state stays near one fight in eight and front-loaded in Act 1; the
rule variants keep their order.

## 15. Forks for T5

| Fork | The draft's choice | The other way | The measure that settles it |
|---|---|---|---|
| F1 where the train runs | at the start, after the draw | at the whistle | runs won, plays a fight and the strict self-play share, both ways (14.7) |
| F2 a highball's price | 2 energy and a Cinder a car | 1 energy; Cinders only; once a fight | highballs a fight and the share of turns with one, against the share of fights it wins |
| F3 Act 1's answer to a running train | none yet | a hard fight and a boss that act on many cars (the Auditor's charge a car, a hook every turn) | the strict self-play share by act, rising from Act 1 to Act 3 (14.5) |
| F4 where a wrecked car's card goes | the discard pile | out for the fight | the share of fights in which a car is wrecked and coupled again |
| F5 Dining Car's third card | as worded, the opening draw counts | draws past the hand | its payback turn and its pick rate |
| F6 the hooked card | lost for the run if the engine falls first | always back at the fight's end | the share of Hangman fights that lose a card, and what was lost (bait or not) |

## 16. The owner's rows and the lines this stage carries

| Row | Where it is met |
|---|---|
| L13-story, L13-style | Written after the story (T2) and the style (T6); 10.1 and 2.1 use both |
| L17 | This is the defining mechanic, before any content that depends on it |
| L5, L80 | The reference game and the research's deckbuilders read for their reasons (13; 2.3's why) |
| L21 | Long Siding, Swing Coupling (7.5) |
| L25 | Four archetypes (7) |
| L26 | 7.7 |
| L27 | 7.6 |
| L28 | Pressure Gauge (7.5) |
| L75 | No rule fires on an announced turn (2.7, 10.4, 10.5) |
| L76 | 2.8 |
| L133, P1 | 7.7 |
| P17 | The report ends with what was done and what is open, and offers no follow-up automation |
| B5.14-office | 10.3 |
| B5.25-kind | Draw, energy, a hand, cards picked after fights, a chart of stops: a deckbuilder in every verb, with a train |
| B1.4-risk-relics | 5, 7.5 |
| LN74 | 10.4 |
| LN75, LN77 | Starter weak (4); coupling thins the deck, which lessens what a larger deck costs (2.2) |
| LN85, LN86 | 14.3 and 14.4: each weak or wrong card with its theory, tested and changed |
| LN88 | 1; the players' flatcar reserve (14.2) |
| LN90 | The search grows plans in every order (14.2) |
| LN137 | Each route's decisions (7.1 to 7.4) |
| LN139 | 7.5 |
| LN141 | 7.7 |
| LN154 | 14.9 |
| LN172, LN174 | 2.10 |
| LN177 | 3 |
| LN180 | 2.9, 14.8 |
| LN212 | The levers that price a car (energy, a turn's wait, flatcars, foes on cars, the highball's price) each measured the other way (14.7) |
| LN213 | Keep the boiler hot (Heat), pick up damned souls (Pick-ups, flatcars), don't stop for anything (Drag, the highball) |
| LN214, LN215, LN218 | 2.2, 2.3 |
| LN216, LN217 | The owner's eight, as given (4) |
| LN219 | 2.7, 10.5 |
| LN220 | 10.4 |
| LN223, LN224 | 14.5 |
| LN238 | The hook's bait, Cut Loose and the switch, Bellows at the back, Open Platform's free room: none named on a card |
| LN277 | 10.5, ask `T3-act3-marks` |
| LN280 | 14.3, 14.5, 14.6, and every count declared (2.10) |
| B5.16-own-turn | 13's last four lines |
| B5.23-hidden | 8 |
