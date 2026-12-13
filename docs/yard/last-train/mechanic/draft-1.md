# The Consist: draft-1

Stage T3 (mechanic) of *The Last Train Out of Hell* (id `last-train`), round 1, draft-1, written blind on 2026-12-13.
It builds the owner's mechanic (LN214, LN215, LN218) and his eight example cards (LN216, LN217) first, exactly as
given, and then everything round them. It stands on the story as decided (`docs/yard/last-train/story/synthesis.md`)
and the kept style, `night-line` (`docs/yard/last-train/style/packet-night-line.md`), and changes neither.

A *consist* is the railway's word for the cars that make up one train. Here it is the fight's own train: the cards
coupled behind the engine.

Every number of a card, a foe or a rule here is a draft number. The simulation spreads its players at these numbers;
T4 builds them, and A3, A4 and A6 set the game's. No target's number is written here.

The simulation is in this seat's scratch folder,
`yard-trunk-lanes/last-train/scratch/T3/r1/p0/draft-1/` (beside the lanes' checkouts, outside every checkout):
`sim.py` (the rules, the foes, five players), `jobs.py` (every reading), `example.py` (the fight of section 11),
`battery.sh` (every reading on dev seeds and again on confirm seeds, under a lease of the yard's worker lock),
`analyze.py` (the tables of section 16, written to `tables.md`). The first round of the battery, whose findings
changed three cards, is kept beside it in `roundA/`, and the second, whose unfinished fights found a fault in the
simulation's own rules, in `roundB/`. Every number here is the third round's. Digests at the time of writing:
`sim.py` `54447428f2a8`, `jobs.py` `a650094f192a`.

## On one page

- **What is scarce in a turn.** Three energy, split between the hand played now and the cards coupled for every turn
  after; behind that, the few free carriages.
- **The turn.** Draw five. **The train runs**: every full carriage, from the locomotive to the caboose, fires its
  card's Coupled line. Then play the hand with three energy, aimed at any foe. As the turn ends, couple any cards left
  in hand into free carriages, each for its cost. They run from the next turn. Then the foes act, on Daisy and on the
  train.
- **Every card has two lines.** *Played*: once, now. *Coupled*: every turn the train runs, for the rest of the fight.
  A coupled card is out of the draw for the fight (LN218), so coupling builds the engine and thins the deck at once,
  and it is back in the deck for the next fight. The owner's eight cards keep his words as their Coupled lines.
- **The train.** The locomotive, two carriages and the caboose when a run starts. Buck's pick-up at the first switch
  adds the third, and every Pick-up stop one more, up to eight. A coupled card takes the free carriage nearest the
  locomotive, so the order is the order of coupling. Cards that act on the train change it.
- **Heat.** The boiler's, kept from turn to turn. Shovels make it and hammers burn it. Heat by itself costs nothing;
  the owner's Runaway Boiler doubles it and makes Daisy pay for what is left at the turn's end.
- **What the foes do to the train (LN219).** Block guards Daisy and every carriage. A hit past Block on a carriage
  takes its health, and at 0 the carriage is wrecked: its card goes to the discard pile, to be coupled again. Boarders
  stand on a carriage and stop it firing. Riders alongside hit the car they are level with and move up a car a turn,
  to the cab. Trouble ahead holds carriages from the front or the back, one more each time it acts, until it is
  beaten. Nothing counts down (L75).
- **The risk: Soot.** Overdrive cards give more now and put Soot in the discard pile: cards that cannot be played or
  coupled and come round a turn or more later. Coupling thins the deck, so each Soot is a larger share of what is
  drawn the more a fight has coupled.
- **Four growth systems that multiply** (section 6): the deck, the train's length (the herd), fittings and the water
  tower's upgrade.
- **Three routes, each arranged** (section 7): Firebox (Heat, read by Steam Hammer and Firebox Blast), Salvage (the
  cards the train draws, read by Scrap Cannon and Dining Car) and Shunting (the run's agains, read by Tally Car).
- **What the simulation says** (section 16; dev seeds, confirm in brackets). Act 1 plain fights with the starter: the
  searching player wins 100% (100%) and loses 11.4 (11.9) health a fight; the greedy 19.0 (20.2); a random player wins
  72% (80%). With the deck a run brought to each boss, the searching player beats the Act 1, 2 and 3 bosses 96% (94%),
  73% (62%) and 69% (81%) of the time; with half the carriages, 90% (79%), 0% (0%) and 0% (10%). Against Act 3's hard
  fights each route deck does 1.8 to 2.6 times the damage a turn of the same scaler among random cards (Firebox and
  Shunting) or 1.3 times (Salvage). The safest slow line wins at most 25% (30%) of Act 2 fights and loses 67 to 80
  health.
- **LN280's four numbers** (16.4): coupling pays back the play it gave up by turn 2 for most of the owner's cards
  (Coal Shovel by turn 3; Dead Man's Switch, Dining Car and Coupling Rod only when arranged); a run's train wins a fight
  with no card played from its second turn in 25% (20%) of runs, first in Act 2 most often, never against a boss; after
  that state the searching player still plays on 99% (99%) of turns and beats playing nothing by more than a point of
  health on 96% (96%); and half the carriages turn a boss won 62 to 81% of the time into one won 0 to 10%.
- **What it costs to build.** One defining module (`train`, M), one risk module (`soot`, S), and two small asks of
  core: a member that runs after the turn's draw, and a member called as a card is drawn (section 14).

## 1. What is scarce, in one sentence

What is scarce in a turn is energy: three a turn buys a card's play now or its coupling for every turn after, and the
carriages it can be coupled into are few.

The reference game's turn spends energy against intents shown, and a card is spent the turn it is played. Here every
card in hand asks a second question: is it worth more now, or every turn from tomorrow? A Steam Hammer played now
hits once for 12. Coupled, it hits for 12 every turn there is Heat for it, but it hits nothing until tomorrow, the
energy spent on it is not spent on Block today, and it takes a carriage another card wanted.

Against the yard's other turns, in one sentence (Q-house-10): the King Below lays its row again every turn and fires
it once; Her Mark spends at the turn's end what the hand did not play; here the train is laid once a fight, a card at
a time, and runs by itself every morning while the hand answers what it left.

## 2. The rules, as a player reads them

### 2.1 The train

- **The locomotive** is Daisy's cab and Clinker's firebox. It is no card and never fires. Hits on Daisy land on it.
- **Carriages** follow it. A run starts with two. Buck, picked up at the first switch on every run, brings the third.
  Every Pick-up stop taken brings one more, up to **eight**; the Spare Coupling fitting makes it nine. A free carriage
  is a bare flatcar (T6).
- **The caboose** is the train's tail, where Buck and the herd ride. No card goes in it, and it never fires. The run
  goes "from the locomotive to the caboose" (LN215): the caboose is where it ends.
- **A carriage's health** is 10 when a card is coupled into it, plus what the card says (a Boxcar Wall adds 10). It
  shows as pips under the car. It is full again each fight.

### 2.2 The turn

1. Block goes. Draw five.
2. **The train runs.** From the locomotive to the caboose, each full carriage that is not held fires its card's
   Coupled line once. What the train draws comes into the hand; what it makes (Heat, Block, energy) is the turn's.
3. **The hand.** Three energy. Play cards for their Played lines, aimed at any foe, in any order. A card that acts on
   the train (Double Shift, Full Steam) can fire carriages again now.
4. **End turn.** Name the cards left in hand to couple. Each costs its energy cost, and never less than 1, from the
   energy left. They take the free carriages nearest the locomotive, in the order named, and are out of the draw for
   the fight. They run from the next turn.
5. The rest of the hand is discarded. Runaway Boiler's own price lands. The foes act.

**Why the train runs after the draw.** The owner's three-card engine (LN216) works only there: Salvage Crew's cards
land in a hand that is then played, and Dining Car's energy is spent the turn it comes. At the turn's end a carriage's
draw would be discarded with the hand; at the turn's start before the draw, its energy would be set back to three
(research, engine finding 4). The run also gives the hand its job: answer what the train did not.

**Why coupling is named as the turn ends.** A card coupled runs from the next morning whatever moment it was coupled,
so naming it at the end loses nothing, and it is the end-turn payload core already carries (research K1). The screen
shows a card dropped on a flatcar from the moment it is dropped, with its cost taken from the energy shown, and it can
be lifted off again until End turn.

### 2.3 Play or couple

- Every card prints two lines: **Played** and **Coupled** (LN214). Both are full uses (research 2.3). The owner's
  example texts are the Coupled lines of his cards, as given (LN216, LN217), and each has a Played line of this
  draft's.
- **Coupling costs the card's energy cost, at least 1.** A 0-cost card couples for 1, so free cards do not fill the
  train for nothing.
- **What coupling gives up** is the play now, a carriage, and the card's later draws this fight. What it gains is every
  run left, and a leaner draw: the deck's other cards come round sooner (LN218).
- **A starter card is a weak car**: Head Butt deals 2 a run, Brace makes 2 Block. The searching player couples one or
  two in long fights and none in short ones (section 16.1). Every card taken in a run is a better car than they are.

### 2.4 The run of the train

- **Order.** Front to back: the carriage nearest the locomotive first. A coupled card takes the free carriage nearest
  the locomotive, so the player sets the order by what he couples first. A wrecked carriage leaves a gap that the next
  card coupled fills, out of the first order.
- **Aim.** A carriage's shot goes to a foe aboard first (the one on the carriage nearest the locomotive), then to a
  foe ahead on the line, then to the rider alongside furthest forward. The hand aims at anyone.
- **Again.** A carriage that fires more than once in a run fires *again*. Double Shift, Coupling Rod, Dead Man's Switch,
  Full Steam and the Cowbell make agains; Tally Car pays for them.
- **One send.** A card sets a given carriage firing at most once a run (or once a play, from the hand). This ends every
  chain: in the first round of the simulation a Coupling Rod beside a Coupling Rod fired each other for ever, and two
  Double Shifts still stack, each firing the car before it once.
- **Held.** A carriage under a boarder, or held by trouble ahead or behind, does not fire. It still counts as full.

### 2.5 Heat

- Heat starts each fight at 0 and is kept from turn to turn. It has no cap and costs nothing to hold.
- **It is made** by Coal Shovel, Brimstone and Runaway Boiler, and by hand cards; **it is burnt** by Steam Hammer,
  Firebox Blast, Boiler Plate and Steam Jet, on the train or from the hand. A burner with too little Heat does nothing.
- **The overload is the owner's** (LN217, LN224): Runaway Boiler doubles the Heat, and at the turn's end Daisy takes 1
  damage for every 5 Heat left. Heat burnt before the turn ends is safe. A boiler coupled doubles every run, so the
  Heat climbs as fast as the hammers can burn it, and what they leave scalds.

### 2.6 What the foes do to the train (LN219)

Each intent says where it lands, and the train shows it: brackets round the carriage it names (T6).

- **A hit on a carriage** takes Block first, then the carriage's health. At 0 the carriage is **wrecked**: its card
  goes to the discard pile, to come round and be coupled again, and the carriage stands free (Q-genre-4, Q-growth-5:
  the discard, as Star Realms' bases go). A hit on a free carriage lands on the cab.
- **Boarders** stand on a carriage, full or free, and hold it. They are foes with health of their own: the train's
  shots go to them first, and the hand can aim at them. A boarder beaten frees the carriage (FTL's boarders, research
  3.2).
- **Riders alongside** are level with a carriage. Each hits the carriage it is level with and moves one car up the
  train; at the cab it hits Daisy, harder, every turn until beaten.
- **Trouble ahead** holds carriages: a gate swung shut holds the carriages nearest the locomotive, a lifted rail or
  burning ties hold those nearest the caboose, one more each time the foe acts. It is a state that grows while the foe
  stands, never a count of turns (L75, LN277). Beating the foe clears it.
- **Taking a carriage.** The Hangman Express hooks the rearmost full carriage. The Devil reaches for the carriage that
  hurt him most last run. A taken card counts as lost for Dead Man's Switch.
- **Charging for the train.** The Auditor hits Daisy for 3 for every full carriage (Q-growth-7: the Awakened One's
  shape). The Turntable shuffles the carriages' order.

### 2.7 Soot (the risk module)

- **Overdrive N** on a card: the card gives more now, and N Soot go into the discard pile. Soot is a dead card: it
  cannot be played, coupled or spent. It comes round with the next shuffle, a turn or more later, and takes a place in
  the hand (L62: paid on a later turn).
- **It is burnt** by Blowdown (2 Heat for each in hand) and by the Spark Arrestor fitting (burnt as it is drawn, 2
  Block each). It leaves the deck when the fight ends.
- **It presses on coupling.** Every card coupled leaves the draw and Soot never does, so the leaner the deck, the more
  of each hand the Soot takes. A large deck holds it off.

### 2.8 The end of a fight

- The fight is won when every foe is beaten. A boss beaten takes what he brought with him: the Town's models stop,
  the Hangman's stolen cars come back.
- Every card goes back to the deck: coupled, wrecked or taken. Soot and Heat go. Nothing is kept for lingering (L76).

### 2.9 What the player reads at a glance

The train side-on across the screen: each carriage its card's own car, a number under it for the order and the chip
over it with what it does, the next to fire ringed (T6). A held car is marked by the boarder standing on it or the
trouble over it. Brackets show where each foe's blow lands. The Heat gauge on the boiler, the energy, the hand below,
and the foes ahead, alongside and aboard where they are.

## 3. Every count on the fight screen (LN172, LN174)

| Count | What raises it | What lowers or spends it | What it does | What a player would say of it | The decision no other count asks |
|---|---|---|---|---|---|
| Health | rests, some cards and fittings | foes' blows past Block, the boiler's price | lose it all, lose the run | "How much I can take." | how much to risk for a faster win |
| Block | Brace, Boxcar Wall, Tank Car, Boiler Plate, coupled armour | foes' blows, on Daisy or on any carriage | stops a blow, wherever it lands | "My guard, for me and the whole train." | which blows to stop: the cab or a car |
| Energy | three a turn; Dining Car | playing, coupling | buys plays now and couplings for later | "What I can do this turn." | now against every turn after |
| Heat | Coal Shovel, Brimstone, Runaway Boiler, hand cards | Steam Hammer, Firebox Blast, Boiler Plate, Steam Jet | fuel the burners turn into damage and Block | "What my shovels make and my hammers burn; with the Boiler on, too much at the turn's end scalds me." | how much to keep for later burners and how much to burn now |
| A carriage's health | coupling (full again), Patch Job | foes' blows past Block | at 0 the car is wrecked and its card goes to the discard | "How much more that car can take." | which car to guard and which to let go |
| Held from the front, held from the back | a gate, slag or a herd ahead; a lifted rail or burning ties | beating the foe that holds them | those carriages do not fire | "How many of my cars that thing is stopping." | whether to kill the trouble first or the foe hitting me |
| Soot | Overdrive cards | Blowdown, Spark Arrestor, the fight's end | dead cards in the hand | "What overloading the boiler left in my deck." | how far to push this turn against the hands after |
| Agains this run | Double Shift, Coupling Rod, Dead Man's Switch, Full Steam, the Cowbell | a new run | Tally Car pays 4 for each | "How many times my cars went round again." | where to put the Works cars, and Tally behind them |
| Drawn by the train | Salvage Crew, Mail Car, a drawing hand card | a new turn | Scrap Cannon pays 5 for each; the third gives Dining Car's energy | "The extra cards I got this turn." | where Scrap Cannon goes, and what to do with a big hand |
| A foe's health, Strength, Scald | the foe; Steam Jet's Scald | damage; Scald falls by 1 a turn | beaten at 0; Strength adds to each blow; Scald hurts the foe each turn | "How close it is, and how hard it hits." | which foe the hand aims at |

Two more counts are on the run line, not in a fight: **the herd** (how many carriages the train has, raised at each
Pick-up stop; "How long my train is") and **scrip** (the Devil's paper money, spent at the Cash Cow's handcar).

Two counts that could do one job are kept apart: Heat is fuel spent for damage, and Soot is the price of pushing.
Neither moves the other. A count that pays only at one far number does nothing here: every count pays from its first
point (one Heat is half a hammer's shot, one again is 4 from Tally, one drawn card is 5 from Scrap Cannon).

## 4. The cards

A sample of 32 and Soot, every one played by the simulation (`sim.py`, the `card(...)` lines). The owner's eight come first,
built as given; a date marks each line he worded. Kinds are the car's paint and the variety fitting's reading:
Firebox, Gun, Armour, Crew, Works.

| Card | Cost | Kind | Played | Coupled | Its job |
|---|---|---|---|---|---|
| **Coal Shovel** | 1 | Firebox | Gain 3 Heat. Draw a card. | Generate 2 Heat. *(owner, LN216, 2026-12-13)* | the first Heat maker; in the starter |
| **Steam Hammer** | 1 | Firebox, Gun | Spend 2 Heat to deal 12 damage. | Spend 2 Heat to deal 12 damage. *(owner, LN216, 2026-12-13)* | the first burner |
| **Salvage Crew** | 1 | Crew | Draw 2 cards. | Whenever a carriage deals damage, draw a card. *(owner, LN216, 2026-12-13)* | the train's draw maker |
| **Double Shift** | 1 | Works | The rearmost full carriage fires again. | Activate the preceding carriage again. *(owner, LN217, 2026-12-13)* | act again, pointed back |
| **Dead Man's Switch** | 1 | Works | Wreck your rearmost full carriage; every other carriage fires. | When this carriage is destroyed, activate every other carriage. *(owner, LN217, 2026-12-13)* | pays for a loss; "destroyed" reads wrecked or taken |
| **Runaway Boiler** | 1 | Firebox | Double your Heat. At the end of this turn, take 1 damage for every 5 Heat left. | Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn. *(owner, LN217, 2026-12-13)* | the deliberate overload |
| **Dining Car** | 1 | Crew | Draw 2 cards. This turn, when you draw your third card, gain 1 energy. | Whenever you draw your third card this turn, gain 1 energy. *(owner, LN217, 2026-12-13)* | turns the train's draws into energy |
| **Coupling Rod** | 1 | Works | Swap your front and rearmost full carriages; both fire. | Swap two carriages. Activate both. *(owner, LN217, 2026-12-13)*: the two either side of it | reorders the train every run |
| Head Butt | 1 | Gun | Deal 6 damage. | Deal 2 damage. | starter attack (five) |
| Brace | 1 | Armour | Gain 5 Block. | Gain 2 Block. | starter guard (four) |
| Firebox Blast | 2 | Firebox, Gun | Spend all your Heat; deal 3 damage for each. | Spend half your Heat; deal 3 damage for each. | Heat's cash-in |
| Brimstone | 0 | Firebox | Gain 5 Heat. Overdrive 2. | Gain 3 Heat. Overdrive 1. | a fast maker that costs Soot |
| Boiler Plate | 1 | Firebox, Armour | Gain 6 Block; spend 2 Heat for 6 more. | Spend 2 Heat to gain 8 Block. | Heat into defence |
| Steam Jet | 1 | Firebox | Spend 1 Heat: Scald 6. | Spend 1 Heat: Scald 4 the foe it aims at. | Heat into a debuff |
| Blowdown | 0 | Firebox | Burn every Soot in your hand: 2 Heat each. Draw a card. | Whenever you draw Soot, burn it and gain 1 Heat. | turns the risk's price into fuel |
| Rivet Gun | 1 | Gun | Deal 3 damage three times. | Deal 3 damage. | a small, sure hit: one damage event a run |
| Spare Rivet | 0 | Gun | Deal 4 damage. | Deal 2 damage. | a free play for a big hand |
| Scrap Cannon | 1 | Gun | Deal 5 damage for each card drawn this turn after your first five. | The same, from the train. | the Salvage payoff |
| Mail Car | 1 | Crew | Draw 2 cards. | Draw a card. | a plain draw car |
| Cowcatcher | 1 | Gun | Deal 10 to a foe ahead, else 6. | Deal 8 to a foe ahead, else 4. | answers trouble ahead |
| Lariat | 1 | Gun | Deal 9 to a rider alongside, else 5. | Deal 6 to the rearmost rider alongside, else 3. | answers riders |
| Brakeman | 1 | Gun, Armour | Deal 9 to a boarder, else 4. Gain 3 Block. | Deal 6 to a boarder, else 3. | answers boarders |
| Hail of Rivets | 2 | Gun | Deal 3 to every foe, twice. | Deal 2 to every foe. | many damage events at once |
| Boxcar Wall | 1 | Armour | Gain 8 Block. | Gain 3 Block. This carriage has 10 more health. | a sturdy car |
| Tank Car | 2 | Armour | Gain 13 Block. | Gain 5 Block. | the big guard |
| Snowplow | 1 | Gun, Armour | Deal damage equal to your Block. | Deal half your Block to the foe it aims at. | defence into offence (LN141) |
| Patch Job | 0 | Works, Armour | Gain 3 Block. Your most damaged carriage heals 8. | Your most damaged carriage heals 3. | keeps cars alive |
| Full Steam | 2 | Works | The train runs again. Overdrive 2. | The carriage behind this fires twice. Overdrive 1. | the hand's overload |
| Tally Car | 1 | Gun, Works | Deal 4 damage for each again this turn. | Deal 4 damage for each again before it this run. | the Shunting payoff |
| Flag Stop | 1 | Works | Couple the top card of your draw pile into a free carriage, free. | When it fires, couple the top card of your draw pile into a free carriage, free. | couples from the deck |
| Telegraph | 0 | Crew | Look at the top 3 cards of your draw pile; discard any. | Look at the top 2; discard any. | sets up the draw (L26) |
| Mixed Freight | 1 | Works | Deal 4 for each kind of card on your train. | Gain 2 Block for each kind on your train. | pays for variety (L28) |
| Soot | – | Status | Cannot be played or coupled. | – | the risk's price |

The owner's numbers are kept. Two readings this draft makes of his words, both open to his word (Decisions):
- **Dining Car's "this turn"** counts the cards drawn after the turn's first five, so it pays for the train's draws and
  not for every turn's hand (which would make it a plain energy car).
- **Coupling Rod's "two carriages"** are the two either side of it, picked by the rule, so no card needs a carriage
  as its target (research engine finding 7: a carriage the player picks is the one M change in core).

## 5. The core mechanics, by their parts (LN177)

Coupling is on every card and is no count; the core mechanics are the counts the coupled cards make and pay
(research engine, `content.core-share`). The floors are the reference's (`docs/yard/research/reference-mechanic-share.md`
section 8): a strict share of at least 6.7% and five cards, a wide share of 12%, three fittings, one of them the
game's own that makes or pays it.

| Core mechanic | Makers, of different shapes | Payers | Multipliers | Converters | Cash-ins | Strict in the sample of 32 | Fittings |
|---|---|---|---|---|---|---|---|
| **Heat** | Coal Shovel (flat), Brimstone (fast, costs Soot), Runaway Boiler (doubles), Blowdown (from Soot), Pressure Gauge (at the start) | Steam Hammer, Steam Jet | Runaway Boiler; Double Shift behind a burner | Boiler Plate (Heat into Block), Steam Jet (into Scald) | Firebox Blast | 8 (25%) | Pressure Gauge (makes), Big Firebox (pays), Blower (leans) |
| **Agains** | Double Shift (one car back), Coupling Rod (two cars, every run), Dead Man's Switch (all, on a loss), Full Steam (all, from the hand; one car twice, coupled), Cowbell (the first car) | Tally Car | Double Shift behind Double Shift | Full Steam turns energy into a run | Tally Car played | 5 (16%) | Cowbell (makes), Spare Coupling (leans), Hostler's Pass (leans) |
| **Drawn by the train** | Salvage Crew (per hit), Mail Car (per run), Telegraph (chooses what comes) | Scrap Cannon | many small hits ahead of Salvage Crew | Dining Car (into energy) | Scrap Cannon played | 4 (12.5%): one short of five cards | Mail Sack (makes), Mixed Manifest (leans) |

The sample holds every part of each. Drawn-by-the-train meets the share and falls one card short of five, and has two
fittings, not three: A3's pool owes it one card and one fitting (section 18).

## 6. Growth systems that multiply (L9)

1. **The deck.** A card taken at a fight, at a Pick-up's optional step, at a Find or at the Cash Cow. Every card is a
   better car than the starter's.
2. **The train's length: the herd.** Each Pick-up stop adds a carriage for the rest of the run, two at the start to
   eight. It is what the owner asked the train to pick up (LN213), and it is paid for with the stop not taken.
3. **Fittings.** Bolted on the engine and seen on it (story 6.4): from hard fights, bosses, Finds and the Cash Cow.
   Most act on each fire or each carriage.
4. **The water tower's upgrade.** Clinker spends the stretch on one card: both its lines a third stronger. Water is a
   rest or an upgrade, not both (story 6.3).

**How they multiply.** A coupled card's worth is its line times the runs left. The herd sets how many lines run at
once; upgrades raise every fire of a line; fittings act per fire (the Cowbell fires the first carriage twice, Big
Firebox adds to every Heat a carriage burns); and the deck decides what is worth coupling and how soon it is drawn.
A third more on a Steam Hammer behind a Double Shift is two more 16s a run, for every run left. The simulation reads
the herd's part directly: the same decks with half their carriages beat the Act 2 and Act 3 bosses 0 to 10% of the
time, against 62 to 81% (section 16.4).

## 7. Archetypes and their routes (L25, P1, LN137)

### 7.1 The three routes

Each route has a scaler (what grows with a count the game keeps), what the player arranges to feed it, the train
where it breaks the game a little, and a price of its own that is not averaged away (P1).

**Firebox: Heat.**
- *Scaler.* Heat: every burner turns it into damage or Block, and Firebox Blast cashes in half of it every run.
- *Arranged.* Makers ahead of burners (a hammer ahead of its shovel burns the last run's Heat, one run behind), and
  enough of them: one shovel feeds one hammer a run.
- *The break.* Two Coal Shovels, then a Runaway Boiler, then two Steam Hammers, then Firebox Blast at the back. The
  Boiler doubles each run, the hammers burn 4, and the Blast spends half of the rest at 3 a point. A Double Shift
  behind the Boiler doubles again.
- *Its price.* The Boiler's own: 1 for every 5 Heat left at the turn's end, and a doubling boiler leaves a lot. A
  burner wrecked or held leaves Heat to scald. Brimstone's Soot.
- *Decisions late in a run.* How much Heat to leave for the next run and how much to burn by hand; whether to couple a
  third burner or guard the two; when Soot is worth it.

**Salvage: the cards the train draws.**
- *Scaler.* Cards drawn this turn after the first five: Scrap Cannon pays 5 for each, and the third pays Dining Car's
  energy.
- *Arranged.* Many small hitting carriages (each damage event draws a card through Salvage Crew), Scrap Cannon behind
  them so it reads what they drew, and free cards in the deck (Spare Rivet, Telegraph, Blowdown) to spend a big hand.
- *The break.* Two Salvage Crews and five gun cars: ten cards a run, Scrap Cannon at the back for 50, Dining Car's
  energy and a hand of free cards on top.
- *Its price.* The hand holds ten; cards drawn past it are lost. Small gun cars are the ones riders and boarders wreck
  first, and every wrecked gun is one draw fewer.
- *Decisions late in a run.* What to do with a hand of ten: which to play, which to couple, which to let go.

**Shunting: agains.**
- *Scaler.* The agains of a run: Tally Car pays 4 for each that came before it.
- *Arranged.* Works cars right behind the strongest car (a Double Shift in the first carriage fires nothing), and Tally
  behind them all.
- *The break.* Steam Hammer, then two Double Shifts: the hammer fires three times a run. A Coupling Rod between a
  shovel and a hammer swaps them every run. Tally at the back reads every again.
- *Its price.* Works cars do nothing alone, so a wrecked hammer leaves two dead Double Shifts; Full Steam's Soot; the
  Devil reaches for the car that hurt him most, and the Hangman hooks the rear, where Tally sits.
- *Decisions late in a run.* Where each Works car goes, what to put at the rear for the hook, and whether to run the
  train again from the hand.

No route reaches its height alone: a hammer with no shovel burns nothing, a Scrap Cannon with no draw makers reads
nothing, a Tally Car with no Works car reads nothing. The simulation reads each three ways (16.3): Firebox's and
Shunting's late damage with their partners is about twice what the same scaler does among random cards; Salvage's a
third more.

Two findings of the first round changed this section (LN85, LN86; `roundA/`):
- **Tally Car first paid 1 for every fire before it.** It read as high with random cards as with its partners: it
  paid for being laid last, which grows with the train by itself. Paid for agains, it reads 39 a turn with its partners
  against 19 among random cards (Act 3 hard fights).
- **Salvage's scaler first read no higher than plain cards** (Act 3 plain fights, 40 a cell: partners 22.9 a turn,
  the scaler swapped for plain cards 24.2). Two causes, each tested. The searching player could not see the train's
  draws (its pricing emptied the draw pile on the copy it ran), so it never coupled Dining Car (LN90: a measure taken
  by a player who misses the play is not trusted); mended. And the cards drawn died in an energy-bound hand. In 24 Act
  3 hard fights on dev seeds, Dining Car paying on every third draw instead of the third moved the reading from 29.2
  to 30.3, so energy is not its limit, while Scrap Cannon paid at 5 a card drawn moved it to 32.4 (plain cards 24.2).
  Scrap Cannon now pays 5 a card and Spare Rivet is in the pool.

### 7.2 Buffs and debuffs, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| Heat | the boiler | shovels, Brimstone, the Boiler | hammers, Blast, Boiler Plate, Steam Jet, Big Firebox |
| Scald | a foe | Steam Jet | the foe's own turn (it takes it, then it falls by 1) |
| Held | a carriage | boarders, trouble ahead and behind | the run (a held car does not fire); Brakeman, Cowcatcher |
| Soot | the deck | Overdrive | Blowdown, the Spark Arrestor |
| Strength | a foe | Rodeo Clowns, the Ramrod, the Brand Inspector, Drovers | every blow it lands |
| Wrecked | a carriage | foes' blows | Dead Man's Switch, Patch Job (keeps one from it) |

### 7.3 Fittings (L21, B1.4, L28)

Twelve in the sample; six of them were in the simulation's runs (marked).

| Fitting | What it does | Row |
|---|---|---|
| Cowbell (sim) | The first carriage fires twice each run. | agains |
| Spare Coupling (sim) | One more carriage, nine at most. | L21: lifts the train's cap, so a player can go all in on length |
| Hostler's Pass (sim) | The first card you couple each turn costs nothing. | L21: lifts the coupling's price |
| Iron Plating (sim) | Carriages have 5 more health. | |
| Spark Arrestor (sim) | Soot is burnt as it is drawn; gain 2 Block for each. | B1.4: softens the risk and pays for it |
| Blower (sim) | Overdrive puts one Soot fewer. | B1.4: softens the risk |
| Smokestack | Overdrive cards give a third more. | B1.4: raises the risk's upside |
| Pressure Gauge | Start each fight with 3 Heat. | Heat |
| Big Firebox | Whenever a carriage burns Heat, it deals 2 more. | Heat, the game's own |
| Mail Sack | The first card the train draws each turn, draw one more. | drawn by the train, the game's own |
| Mixed Manifest | If your train holds four kinds of card, gain 1 energy each turn. | L28: pays for variety |
| Headlamp | You see the intents of foes in the smoke. | B5.23: the answer to hidden intent |

### 7.4 Snowballing (L133), holding cost (LN139), defence into offence (LN141), unstated synergy (LN238)

- **Snowballing stays.** A train grows within a fight by itself as cards are coupled, and across a run with the herd
  and the fittings. Fights are short enough (median 5 turns in the plain fights, 9 to 15 at bosses) that coupling
  early matters most, and the bosses answer a running train rather than cap it (12.4).
- **Holding cost.** Every coupled card holds a carriage, and carriages are few: that is the price LN139 names. The one
  fitting that lifts many cards with no place, the Cowbell, lifts only the first carriage. Hostler's Pass lifts the
  price of coupling, not a card's line.
- **Defence into offence.** Snowplow deals the Block the player has; coupled it deals half the Block the cars ahead of
  it made this run, while that Block still guards. It pays twice for one play and is measured like a scaler: it is
  uncommon and its coupled line is halved.
- **Synergies left to find.** No card names another. Steam Hammer does not say "put a shovel in front of me"; Dead
  Man's Switch does not say it is the best car to leave at the rear for the Hangman's hook; Blowdown does not say it
  makes Brimstone safe; Coupling Rod does not say that the car it swaps forward fires three times that run. The
  searching player finds each of these in the simulation's traces.

## 8. Waiting (LN179, LN180)

The safest slow line: block first, couple only armour cars, attack only with what is left once the blow is covered.
The simulation plays it as the "turtle" (16.5). It wins 0 to 25% (0 to 30%) of Act 2 fights where the searching player
wins 85 to 100%, takes two or three times the turns, and loses 67 to 80 health.

Why it costs more the longer it is held:
- Foes ramp: Strength from the clowns, the Ramrod, the Inspector and the Drovers; the Town builds a stronger model each
  time it builds; the Devil rides harder each time he rides.
- Trouble ahead holds one more carriage each time it acts, so a train built in safety is held car by car.
- Riders move up the train and reach the cab, where they hit Daisy every turn.
- Nothing pays for a fight that lasts (L76), and armour cars end nothing.

A wall of armour cars that stops every blow is the state LN180 names. It costs the turns it holds, and every turn it
holds the foes grow.

## 9. No fight a player cannot leave (LN152 to LN154)

Each state a foe can drive the train into that undoes work, and the answer the player always holds:

| State | What it undoes | The answer always in hand |
|---|---|---|
| Carriages held by trouble ahead or behind | their fires, one more car each time | the hand aims at the foe holding them; beaten, it lets go |
| A boarder on a carriage | that car's fire | the train shoots boarders first; the hand aims at them |
| Carriages wrecked or taken | the cars, and what they did | the card goes to the discard and can be coupled again; the hand still plays |
| The Devil's brake | the next run, when his blow gets past Block | Block |
| A loop of agains | nothing: the one-send rule ends every chain | – |

Of 12,675 simulated fights (both pools, every player), one searching player's fight ran 40 turns: a Firebox deck
with its burners swapped out, against the Night Herd, which had come to hold every carriage; the hand beat it on turn
40. The turtle's fights ran out 8 times in 1,344, because it would not attack (16.5). The rule in the third row was
found this way: in the second round the simulation never let trouble ahead go of the cars it held when it was beaten,
and three searching players' fights stalled with a held train and a foe the hand could not finish. Beaten, trouble
lets go.

## 10. Hidden intent, and its answer (B5.23)

The Drovers ride in the smoke under the trestle in Act 3 (story: the great riders in the smoke; LN221). Their intents
are hidden. The answer is light, and the player sees it and chooses it: the **Headlamp** fitting, the **Lamplighter**
(Act 3's pick-up who rides on the front with her lamp held up: while she rides, the foe nearest the front shows its
intent), and Telegraph's reading of the line. Nothing else hides an intent. How much is hidden, and how often the
answer is taken, are read at A3 by B5.23's measure.

## 11. The example fight, turn by turn

Act 1's hard fight *The Brand Inspector* (aboard). Daisy has 80 health and four carriages. Her deck is the starter
(four Head Butts, four Braces, a Coal Shovel) with a second Coal Shovel, the owner's Steam Hammer and Salvage Crew, a
Rivet Gun and Double Shift. The Inspector has 80 health and walks the roofs to the carriage doing the most. Played by
the simulation's searching player, dev seed 1000045 (`example.txt`).

**Turn 1.** She draws Coal Shovel, Steam Hammer, two Braces and Salvage Crew. The train is four bare flatcars. The
Inspector means to hit her strongest carriage for 13. She plays nothing: she couples Salvage Crew, Coal Shovel and
Steam Hammer, in that order, for her three energy. The Inspector hits the strongest car, Salvage Crew, for 13. With
no Block it is wrecked, and the card goes to the discard pile. Health 80.

**Turn 2.** She draws three Head Butts, a Rivet Gun and Coal Shovel. **The train runs:** car 2, Coal Shovel, makes 2
Heat; car 3, Steam Hammer, burns it for 12 on the Inspector (80 to 68). He means to hit her for 15. She plays Coal
Shovel from the hand (3 Heat, and a card) and a Brace (5 Block), and couples the Rivet Gun into the wrecked car's
place at the front. He hits for 15; Block takes 5. Health 70.

**Turn 3.** The train runs: Rivet Gun 3, Coal Shovel 2 Heat (3 to 5), Steam Hammer 12 (5 to 3 Heat). The Inspector is
at 53 and means to gain 3 Strength and hit for 6. She plays two Braces and couples Double Shift into the last free
carriage, behind the hammer. Block takes all 6.

**Turn 4.** The train runs: Rivet Gun 3, Coal Shovel (3 to 5 Heat), Steam Hammer 12 (5 to 3), and **Double Shift fires
the hammer again**: 12 more (3 to 1 Heat). The Inspector is down from 53 to 26 before she plays a card. She plays
three Head Butts (18, to 8). He hits the carriage doing the most, the Steam Hammer, for 16: wrecked.

**Turn 5.** The train runs with a gap: Rivet Gun 3, Coal Shovel (1 to 3 Heat), and Double Shift, behind an empty
carriage, fires nothing. The Inspector has 5. She draws the Steam Hammer again and plays it from the hand: 2 Heat for
12. Won, at 70 health, in five turns.

What the fight shows: the owner's chain (a shovel feeding a hammer) working from turn 2; the play-or-couple choice on
every card; a foe that goes for the train's best car; Double Shift doubling the hammer and then, with the hammer
gone, doing nothing; and a wrecked card coming back to be played from the hand.

## 12. The world around the train

### 12.1 The built things of a fight (story section 13)

- **The engine** at the head: the Devil's, black, with a cowcatcher and a tall stack, Daisy on the footplate with a
  hoof on the throttle, Clinker at the firebox. Its fittings are bolted on it and seen on it.
- **The tender** behind it, where the herd rides with the coal.
- **The carriages**, one card's car each, coupled for the fight: each card has its own car picture, at rest and firing
  (T6's `vehicles`, LN222). A free carriage is a bare flatcar.
- **The caboose** at the tail, with Buck and Bright on its rear platform from the act they ride.
- **Where foes stand**: ahead on the line past the cowcatcher, alongside on the near lane, aboard on a car's roof.

### 12.2 What is made from what

- A card is a car. The cards come from the Devil's yards and sidings and his crews' kit.
- Heat is coal: Clinker's shovel, and the Devil's brimstone, which leaves Soot.
- Fittings come off his sidings (Finds), his hard crews and his bosses, and from the Cash Cow.
- Carriages are the herd's: each Pick-up couples one more car, and the people picked up ride on it.
- Scrip is the Devil's paper, spent only in Cow Hell.

### 12.3 Between fights, and the chart (B5.14-office, `MapRules`)

The run is travelled on the Devil's chart of his line (story 6.1). Its stops, as `MapRules.kinds`:

| Kind (id) | The chart's word | `does` | What it does |
|---|---|---|---|
| `fight` | Fight | a plain fight | a fight from the act's pool, marked Ahead, Alongside or Aboard; pays scrip and a card |
| `hard` | Hard fight | a harder fight | a hard fight; pays more scrip, a better card and a fitting |
| `pickup` | Pick-up | the herd | the damned climb aboard: one more carriage for the rest of the run, and the piece's optional step |
| `unknown` | Unknown (hidden) | a scene | a counter, a pay window, a crossing: a scene with one optional step |
| `find` | Find | a fitting | a car left on a siding: its fitting taken or left |
| `water` | Water | rest or upgrade | heal, or one card's two lines a third stronger; one or the other |
| `shop` | Shop | the Cash Cow | cards and fittings for scrip; takes a card off Daisy's hands |
| (the last) | the end of the line | the boss | the act's boss |

- **Rows.** Eleven rows of stops before the boss (`rows: 11`), counted from 0 as core counts: the story's rows 1 to
  11. **Width** two to four (`width: [2, 4]`).
- **Spacing the story needs.** Row 0 is the act's cold open, one fight every path runs through (`through: {0:
  "fight"}`). Row 10 holds Water on every line (`beforeLast: ["water"]`). No hard fight before row 3, no Water before
  row 2 (`from`: hard 3, water 2, shop 1, pickup 1, find 1, unknown 1). Hard fights, Water, Shop and Pick-up are never
  met twice in a row (`notTwice`).
- **Counts.** Two or three hard fights an act, each reached by two ways (`counts.hard: { least: 2, most: 3, ways: 2
  }`); two to three Pick-ups (`counts.pickup: { least: 2, most: 3, ways: 2 }`), so the train's length is a choice paid
  for with the stops not taken.
- **Scenes.** Act 1's first switch (Buck) as the train reaches row 1; every act's midpoint at row 5 and late scene at
  row 9 (`scenes`). A follow-up's hard fight (*Right of Whey*, *Model Two*, *The Trestle Gang*) stands on the next row
  and is dealt on entering (`follows`, `dealt: "entered"`).
- **A harder fight pays more** than a plain one: more scrip, a card from a better offer, and a fitting.
- **The trouble marks** (LN219, LN277): a train built against boarders takes the lines marked Aboard (L23). Act 3's
  pool holds one plain fight of each mark outside its cold opens; this draft asks A1 to deal each Act 3 mark to two
  stops of the act at least, so a lopsided train has more than one fight to pick (`counts` by mark, or a case dealt to
  more than one stop).

Services are taken at a walk (story 6.3): none stops the train, and every one costs the stop it takes.

### 12.4 The bosses, as the rules hold them (LN220, LN74)

- **The Hangman Express** (Act 1), a rival train on the next track. *Hook*: takes the rearmost full carriage into his
  train for the fight; *Run*: hits Daisy for 9, and 4 more for every car in his hold; *Drop*: hits the rear carriage
  for 8 and Daisy for 5. He threatens from his first turn. Beaten, his cars come back. The answer is the order: what
  sits at the rear is what he takes, so a Dead Man's Switch at the rear fires the whole train when he hooks it.
- **The Company Town** (Act 2), rolling on its own wide tracks ahead. Each turn it builds a new model when fewer than
  two stand, each stronger than the last (Model N: 14 + 10N health, rides up the train for 6 + 3N), and fires its
  smokestacks at Daisy for 7 and 3 more for every model it has built, or hits the strongest carriage. The train shoots
  the Town, which is ahead; the models ride up alongside and must be met by the hand or by Lariats. Nothing is on a
  count of turns: it builds whenever its models are down, and every build makes the next one worse (L75).
- **The Devil Himself** (Act 3), alongside at sixty miles an hour, as tall as the engine, able to reach any carriage.
  *Ride*: 14, and 4 more each time he rides; *Reach*: uncouples the carriage that hurt him most last run (to the
  discard) and hits for 9; *The brake*: hits for 13, and if any of it gets past Block, the train does not run next
  morning. Keeping his hand off the brake is the fight (story 13: draft-codex's brake).

Each threatens on his own turns from the first (LN74). A strong train may still fell one on the first turns; no rule
forbids it.

### 12.5 The herd (LN213)

The damned picked up are the train's length: each Pick-up stop is one more carriage for the rest of the run, and the
people it picks up ride on that car. The herd is never lost in a fight. Its count is the run line's "herd". In the
ending, the herd that steps down into the field is this run's.

## 13. The risk module: Soot

- **What it holds.** The Soot it has put in the deck this fight (its fight state), for the screen and its `value`.
- **What it writes.** Junk cards into the discard pile, through core's `addJunk` operation run by `runEffect`, and
  Block for the Spark Arrestor through `addBlock`. Nothing of the train: not Heat, not a carriage, not the order (L62).
  Blowdown's Heat is the Heat of the card that burns the Soot, through the train.
- **When.** A card's Overdrive on the hand side is the card's own `mech` operation to `soot` (`cardOp.apply`). On the
  train's side, at its `turnEnd` it reads the train's public state (which Overdrive carriages fired this turn) and adds
  their Soot.
- **Its relics** (B1.4): Spark Arrestor and Blower soften the cost; Smokestack raises the upside.
- **The decision it asks**: how far to push this turn against the hands after, a question Heat does not ask.

## 14. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

### 14.1 `train`, the defining module

| Member | What it does here |
|---|---|
| `init` | the fight's carriages (the run's herd), all free; Heat 0; the run's fittings that act in a fight |
| `run` | `init`: the herd (from Buck's pick-up); `close`: nothing kept but the herd; `carried`: "herd: 4 cars" |
| `hub` | none: Pick-ups are stops (the story's ask `T2-herd-count`) |
| **after the draw** (ask `T3-run-after-draw`) | the run: each full, unheld carriage fires its card's Coupled line, from the locomotive to the caboose, with the one-send rule |
| `hooks.turnEnd` | the couplings the payload names, into the free carriages nearest the locomotive, for their cost |
| `endTurn` | `menu`: the cards in hand that can be coupled; `problem`: too little energy or no free carriage; `name`: "Couple Steam Hammer, Rivet Gun"; `forecast`: tomorrow's run as it would go with today's train and Heat; `search.grow`: each card added in every place of the payload's order (HS-a) |
| `canPlay` | refuses Soot and a burner with too little Heat |
| `beforeBlock` | a blow aimed at a carriage meets Block, then the carriage's health |
| `enemyOp` | `board`, `hit-car`, `ride`, `hold-front`, `hold-back`, `hook`, `reach`, `brake`, `charge`, `shuffle`, each with its words |
| `cardOp` | a hand card's word to the train: fire again, run again, couple from the deck, Heat made and burnt |
| `standing` | the coupled cards, out of the draw (LN218) and not exhausted |
| `value` | the train's next run priced in health (damage, Block, Heat at what its burners make of it, cards drawn, energy) times the turns the fight has left, so the pilot couples as a person would (Q-house-4) |
| `scales` | Steam Hammer "Heat"; Scrap Cannon "cards the train drew this turn"; Tally Car "agains this run"; Snowplow "Block"; every car "turns" |
| `counts` | Heat, held cars, agains, drawn by the train, each carriage's health |
| `observe` | the train: each carriage's card, health, held or not, the next to fire; Heat |
| `cardText` | both lines of every card at every tier |

### 14.2 `soot`, the risk module

`init`, `cardOp` (Overdrive from the hand), `hooks.turnEnd` (Overdrive from the train, read from the train's public
state), `counts` (Soot), `value` (each Soot is a hand slot lost when drawn), `writes: ["chassis:discard",
"chassis:block"]`. It names nothing of `train` (L62).

### 14.3 What core needs, and the engine's size

Two small asks of core, filed in `run/asks.jsonl`:
- **`T3-run-after-draw`**: a member called after rule 13's energy and the turn's draw, so the train runs where the
  owner's cards work (finding 4; K4). S in `engine/turn.ts`, `mechanic.ts` and the contract's check.
- **`T3-drawn-this-turn`**: a member called as a card is drawn, with the count of cards drawn this turn (`cardDrawn`,
  left out of A.2), so Dining Car fires on its third card and Scrap Cannon reads them whether the train or the hand drew
  them (finding 8; K7). S.

Nothing else: no carriage is a target the player picks (every card that acts on a carriage names it by a rule), the
Hangman's theft lasts the fight, and the install rides the payload.

The engine's size by the research's account of what each kind costs (research 6.3; engine-costs section 3):

| Kind | Here | Core | Module | Client |
|---|---|---|---|---|
| K1 play or couple | through the end-turn payload | none | M | M |
| K2 carriages | a cap from the herd, two to eight | none | S | M |
| K3 out of the draw, back after | `standing` | none | none | the piles' counts |
| K4 each fires in order | after the draw | S (`T3-run-after-draw`) | M | M |
| K5 Heat | made and burnt | none | S | the boiler gauge |
| K6 a car acting on another's act | Salvage Crew, Dining Car | S (`T3-drawn-this-turn`) | S | none |
| K7 acts on the train | every target picked by a rule | none | M | M |
| K8 a carriage a foe hits | Block, then the car's health | none | S | M |
| K9 boarders, riders, trouble ahead | `enemyOp` and places | none | M | M |
| K10 the rearmost carriage taken | for the fight | none | S | M |
| K11 the Town's models | `addEnemy` with health set | none | S | `waiting` |
| K12 the herd | the run's count | none | S | `carried` |
| K13 the drawn train | `observe` | none | none | M |
| K14 the pilot | `value` over the turns left | none | S | none |

The defining module is M as a whole, near the King Below's course in size (its Work is 516 lines); the risk module is
S.

### 14.4 The gate's three parts

- **The contract fits**: every member above is the contract's, as typed, with the two asks in 14.3.
- **Three or more growth systems** (L9): four, in section 6.
- **The risk module writes none of the defining module's state** (L62): Soot writes the discard pile and Block,
  section 13; its `writes` names nothing of `train`.

## 15. The copy checks (research section 7), each in a line

- **Monster Train**: no floors, capacity, ember, Pyre or rooms; one row of the hero's own train, fired front to back,
  with foes outside it.
- **Slay the Spire's Powers**: every card has a coupled line beside its played one, the coupled cards stand in an
  order, and foes hit them.
- **The Defect's orbs**: carriages are cards coupled for the fight, fired in order; no push-out evoke, no Focus.
- **Star Realms' bases**: any card is a car, no shields printed on cards, no outposts.
- **Cobalt Core**: the cars are the cards themselves; Heat costs nothing by itself, and the overload is the owner's
  Runaway Boiler, 1 for every 5 left, against its 1 hull at 3.
- **Dominion's Prince**: one fight, in a carriage, in an order.
- **Balatro**: a fight with foes, no hands of poker, no chips or Mult.
- **Super Auto Pets**: the hand is played every turn beside the train; no team fights by itself.
- **The Bazaar**: turns, not cooldowns, and one order.
- **Backpack Battles**: a line, not a grid.
- **Last Train Home**: carriages hold cards in a turn-based fight; no rosters, no real time.
- **Sunless Skies**: on rails, side-on, turn-based, with the damned as the train's length.
- **FTL**: carriages in a line, acting in order; no room power or crew paths.
- **Colt Express**: no programmed pile, no roofs as a layer; the player runs the train.
- **Choo-Choo Charles**: the Hangman Express takes cars and has no face or legs.
- **The Final Station**: each car is a card's own.
- **Darkest Dungeon**: one cow and her train, no party in a line.
- **Hades, Cult of the Lamb, Grim Fandango, Hard West 2, Afterparty, Final Fantasy VI, Spiritfarer, Ghost Riders in the
  Sky, That Hell-Bound Train, The Devil's Railroad, Diablo II's cow level, Home on the Range, Chicken Run, Ferdinand,
  Cow and Chicken, the slaughterhouse escapes**: the story's and the look's lines (T2, T6), which this draft keeps and
  does not touch: the train is hers, driven out, the damned ride it, the Devil rides beside it.
- **The King Below**: no row laid each turn; the train is laid once a fight and never fired by a turn's end; foes act
  on the train from outside it.
- **Her Mark**: the second use builds a machine that stays and fires every morning, not a spend.
- **Everybody Back In**: foes are fought, not caged; the train acts by itself every turn.
- **Mothlight**: she rides and drives the train she stole, and the train is her deck.

## 16. The simulation

### 16.1 What it plays, and the players

`sim.py` plays the rules of section 2 with the 32 cards of section 4 and Soot, 27 foes over three acts and the
three bosses of 12.4, and six of the fittings. What it leaves out: the chart's scenes and scrip, the shop, Pick-up
steps, hidden intent. Where it differs from the rules: Soot goes into the draw pile at a random place, not the discard
pile, which is the harsher; its Spark Arrestor gives 1 Heat for a Soot burnt, not 2 Block (the rule's, so the risk
module writes nothing of the train); and its Spare Coupling stops at eight carriages.

The players, each over the same fights and seeds:
- **random**: random legal plays and couplings, stopping at random.
- **greedy**: one action at a time, the best by the value without the foes' turn, until none is better.
- **search**: a beam of six over the whole turn (plays and couplings in any order), each line's leaf the foes' turn
  played out and the train's next run priced over the turns left (`train_worth`, `turns_left`). The searching player.
- **turtle**: the safest slow line (section 8).
- **pass**: plays nothing; the test of LN280's second number.

A run (`one_run`) is three acts of seven fights each (plain fights, two hard fights, the boss), a card picked after
each fight by one of four drafters (Firebox, Salvage, Shunting, random), a fitting after each hard fight and boss,
Buck plus one Pick-up an act, Water twice an act (a rest under half health, else an upgrade), and the Cash Cow taking
a starter card once an act.

### 16.2 Every player over the same fights (Act 1, the starter, three carriages)

60 plain fights (eight encounters, cycled) and 40 hard fights; dev seeds, confirm in brackets.

| Fights | Player | Won | Health lost a won fight | Turns (median) | Cards coupled a fight | Carriages' share of damage |
|---|---|---|---|---|---|---|
| plain | random | 72% (80%) | 42.4 (44.2) | 6 (6) | 3.0 (3.0) | 12% (11%) |
| plain | greedy | 100% (100%) | 19.0 (20.2) | 7 (7) | 2.4 (2.2) | 39% (38%) |
| plain | search | 100% (100%) | 11.4 (11.9) | 5 (5) | 2.2 (2.4) | 22% (25%) |
| hard | random | 20% (32%) | 68.4 (62.9) | 10 (10) | 4.7 (4.6) | 26% (22%) |
| hard | greedy | 100% (100%) | 42.5 (41.5) | 11 (11) | 3.1 (3.1) | 67% (65%) |
| hard | search | 100% (100%) | 26.7 (28.7) | 10 (10) | 3.7 (3.8) | 52% (53%) |

With the starter, the train carries a fifth of the damage of a plain fight and half of a hard one: in a short fight
the searching player couples two weak cars and plays the rest, and in a long one it couples more.

### 16.3 Each route's scaler three ways (Act 3's foes, six carriages, decks of 16)

Each deck is six starter cards, two armour cars and eight route cards. *Partners*: the scaler and its partners.
*Alone*: the scaler among random pool cards. *Plain*: the partners with the scaler swapped for plain cards. *Random*:
eight random pool cards. 40 fights a cell; damage a turn is the mean over turns 4 to 6.

| Route | Deck | Plain fights: damage a turn | Hard fights: damage a turn | Hard fights won |
|---|---|---|---|---|
| Firebox | partners | 24.1 (28.4) | 36.1 (27.4) | 88% (80%) |
| Firebox | alone | 15.2 (14.1) | 19.7 (15.7) | 82% (62%) |
| Firebox | plain | 6.4 (5.8) | 7.5 (6.1) | 8% (5%) |
| Salvage | partners | 24.2 (23.9) | 32.1 (31.5) | 100% (100%) |
| Salvage | alone | 19.8 (19.4) | 25.2 (22.2) | 98% (92%) |
| Salvage | plain | 21.6 (23.1) | 24.7 (23.4) | 100% (100%) |
| Shunting | partners | 22.1 (22.7) | 39.4 (41.0) | 92% (98%) |
| Shunting | alone | 13.9 (13.4) | 18.9 (15.5) | 75% (65%) |
| Shunting | plain | 11.5 (11.3) | 11.5 (10.6) | 30% (22%) |
| any | random | 16.7 (15.5) | 18.2 (16.3) | 80% (80%) |

- **Firebox and Shunting** are arranged. In hard fights, with partners they do 1.8 to 2.6 times the damage a turn of
  their scaler among random cards, and three to five times their partners without the scaler. Firebox's confirm
  reading in hard fights (27.4) is lower than dev (36.1): its slow start (a hammer burns nothing until a shovel runs)
  leaves it more exposed to a bad first hand.
- **Salvage** reads 1.3 times its scaler among random cards and 1.3 times its partners without the scaler in hard
  fights (1.4 and 1.3 on confirm), and only a little above plain cards in plain fights. Its partners, small sure hits,
  are strong without it. It is the weakest scaler of the three, with its cause named in 7.1 and its next step in
  section 18.

### 16.4 LN280's four numbers (the searching player, the same fights and seeds)

**(1) The turn by which coupling has paid back the play it gave up, per example card.** Act 2's plain fights, five
carriages, 40 fights a card. Each fight is played twice on the same seed: the card is drawn on turn 1 and played, or
coupled; its partners already run on the train, and the boiler starts warm (4 Heat). What a card makes is credited to
it alone, in health: a point of damage 1, of Block 0.6, of Heat 3, a card drawn 2.5, an energy 5, a Soot −2, a point of
the Boiler's price −1. The payback turn is the first turn whose run brings the card's credit past what its play made.

| Card | Paid back in | Median turn | The play, in health | A run, in health | Health lost, played / coupled |
|---|---|---|---|---|---|
| Coal Shovel | 36 (40) of 40 | 3 (3) | 11.5 | 6.0 | 4.0 / 5.6 (3.7 / 5.0) |
| Steam Hammer | 40 (40) | 2 (2) | 6.0 | 6.0 | 5.5 / 5.2 (5.5 / 5.6) |
| Salvage Crew | 36 (37) | 2 (2) | 5.0 | 5.0 | 12.8 / 8.3 (12.2 / 8.7) |
| Double Shift | 35 (36) | 2 (2) | 6.0 | 6.0 | 2.0 / 1.9 (2.6 / 2.2) |
| Dead Man's Switch | 2 (3) | 5 (4) | 3.0 | 0.0 | 5.4 / 2.5 (5.3 / 2.3) |
| Runaway Boiler | 30 (30) | 2 (2) | 21.0 | 32.0 | 9.9 / 20.3 (9.0 / 19.0) |
| Dining Car | 8 (7) | 3 (3) | 10.0 | 0.0 | 8.1 / 7.9 (7.7 / 8.0) |
| Coupling Rod | 8 (10) | 2 (2) | 12.0 | 6.0 | 1.5 / 1.2 (1.3 / 1.0) |

Most of the owner's cards pay back by turn 2, one run after coupling: their Coupled line is as big as their Played
line. Coal Shovel takes two runs, because its play also draws. Three pay only arranged: Dead Man's Switch only when
it is lost, Dining Car only when the train draws three cards in a run (two hitting cars ahead of a Salvage Crew are
not enough), Coupling Rod only with full carriages on both sides. The Boiler pays fastest of all and costs twice the
health coupled (P1). These are the cards LN212's care starts from: a payback of one run makes coupling the obvious
play in any fight longer than three turns, and what prices it is the carriage, the energy and the blows the foes
aim at the cars.

**(2) How often a run's train wins a fight with no card played, and by which act.** From the start of a turn, the test
ends every turn with no card played or coupled for the rest of the fight; it wins or not (`pass_wins`). 120 runs a
pool.

| Act | Fights | n | Wins with nothing played from turn 2 | Ever (in the fight's last turns too) |
|---|---|---|---|---|
| 1 | plain | 588 (584) | 5 (4) | 317 (305) |
| 1 | hard | 120 (120) | 0 (0) | 57 (70) |
| 1 | boss | 99 (92) | 0 (0) | 39 (37) |
| 2 | plain | 307 (242) | 22 (15) | 235 (186) |
| 2 | hard | 152 (116) | 0 (1) | 116 (85) |
| 2 | boss | 62 (49) | 0 (0) | 15 (11) |
| 3 | plain | 110 (100) | 15 (15) | 100 (84) |
| 3 | hard | 52 (49) | 0 (2) | 25 (25) |
| 3 | boss | 17 (16) | 0 (0) | 3 (0) |

A run's train reached it from turn 2 in some fight in 30 (24) of 120 runs, 25% (20%): first in Act 1 in 5 (4), in Act
2 in 17 (12), in Act 3 in 8 (8). It is a plain fight's state: no run's train reached it from turn 2 against a boss, and
almost none against a hard fight. LN223's "now and then" is met in hallway fights; against bosses it is not yet met
(section 18).

**(3) The share of turns after that state on which the best play differs from playing nothing.** Of 1,464 (1,323) turns
played after a fight reached the state, the searching player played or coupled something on 99% (99%), and its line
beat playing nothing by more than one point of health on 96% (96%). A train that would win alone still leaves blows
to block and foes to finish (LN224).

**(4) The spread of fight cost between every carriage full and half of them.** The decks the runs brought to each
boss (Act 1: 4.1 carriages and 15 cards; Act 2: 5.6 and 21; Act 3: 7 and 28), 48 fights a cell, played with their
carriages and with half.

| Act | Fights | Every carriage: won, health lost | Half: won, health lost |
|---|---|---|---|
| 1 | plain | 100%, 8.8 (100%, 8.0) | 100%, 8.1 (100%, 8.9) |
| 1 | hard | 100%, 13.9 (100%, 12.4) | 100%, 17.3 (100%, 19.1) |
| 1 | boss | 96%, 34.7 (94%, 35.8) | 90%, 51.1 (79%, 52.9) |
| 2 | plain | 98%, 10.0 (100%, 9.0) | 100%, 9.3 (100%, 9.4) |
| 2 | hard | 100%, 11.7 (100%, 11.6) | 98%, 16.2 (100%, 16.3) |
| 2 | boss | 73%, 45.1 (62%, 45.7) | 0%, 80 (0%, 80) |
| 3 | plain | 100%, 11.7 (100%, 11.4) | 100%, 12.2 (100%, 14.4) |
| 3 | hard | 100%, 13.1 (100%, 12.7) | 90%, 34.8 (98%, 28.5) |
| 3 | boss | 69%, 56.5 (81%, 46.8) | 0%, 80 (10%, 78.9) |

Plain fights end before the train's length matters; a long fight is where the carriages are the game. Every count the
fight shows is declared in section 3.

### 16.5 The safest slow line (LN180; Act 2's foes, five carriages, 40 fights a cell)

| Deck | Fights | Searching: won, health lost, turns | Turtle: won, health lost, turns | Turtle's unfinished |
|---|---|---|---|---|
| Firebox | plain | 85%, 28.1, 6 (88%, 26.0, 6) | 8%, 79.6, 15.5 (5%, 78.9, 15.5) | 0 (0) |
| Firebox | hard | 98%, 21.1, 6 (100%, 16.2, 6) | 22%, 68.0, 19 (30%, 67.6, 19) | 0 (0) |
| Salvage | plain | 100%, 12.2, 5 (100%, 11.1, 5.5) | 8%, 79.2, 13.5 (8%, 78.1, 13.5) | 0 (0) |
| Salvage | hard | 100%, 12.0, 7 (100%, 11.5, 7) | 25%, 73.9, 17 (18%, 76.6, 17) | 1 (0) |
| Shunting | plain | 100%, 14.2, 5 (100%, 14.2, 6) | 0%, 80, 13.5 (0%, 80, 14) | 0 (0) |
| Shunting | hard | 100%, 13.9, 5 (100%, 13.2, 6) | 0%, 78.0, 17 (0%, 79.7, 17) | 4 (1) |

With the decks runs brought to the bosses (16.4's decks), the turtle wins 2% (0%), 0% (0%) and 0% (0%) of boss fights.
What the slow line risks is the run; what it wins is nothing.

### 16.6 Runs, and every player at the bosses

120 runs a pool, the searching player with a drafter each. Won 8 (7): 7% (6%). Reached Act 2 78 (62) times and Act 3
30 (27). Bosses beaten: Act 1 78 of 99 (62 of 92), Act 2 30 of 62 (27 of 49), Act 3 8 of 17 (7 of 16). The drafters
are plain (their route's cards first, else defence) and take no shop, so this is a floor, not the game's rate.

The same boss-entry decks, each player, 48 fights a boss:

| Boss | random | greedy | search | turtle |
|---|---|---|---|---|
| The Hangman Express | 10% (29%) | 81% (85%) | 96% (94%) | 2% (0%) |
| The Company Town | 0% (0%) | 50% (46%) | 73% (62%) | 0% (0%) |
| The Devil Himself | 0% (4%) | 52% (69%) | 69% (81%) | 0% (0%) |

### 16.7 Deck manipulation once and twice (L26; Act 1 plain fights, three carriages, 60 fights)

A deck of the starter with a Steam Hammer, two Coal Shovels and a Tank Car, and two slots: two Mail Cars, or one or two
manipulation cards in their place.

| The two slots | Health lost | Turns (median) |
|---|---|---|
| Mail Car, Mail Car | 14.4 (14.5) | 6 (6) |
| Telegraph, Mail Car | 12.0 (11.9) | 5 (5) |
| Flag Stop, Mail Car | 11.2 (12.2) | 5 (6) |
| Telegraph, Flag Stop | 10.6 (11.4) | 6 (5) |
| Telegraph, Telegraph | 10.9 (11.2) | 6 (5) |
| Flag Stop, Flag Stop | 10.6 (11.1) | 5 (5) |

Twice is better than once (L26): the second use saves 0.5 to 1.4 more health. It saves less than the first (2.4 to
3.2), and the pair built to stack (Telegraph sets the top of the draw, Flag Stop couples it) does no better than two
of a kind. Stacking pays; it does not yet pay more than the first use (section 18).

### 16.8 What it cannot say

- Its players are its own, not the harness's: the searching player's pricing of a carriage (`train_worth` times
  `turns_left`) is a guess at what T4's `value` will be.
- It has no chart, shop, scrip, scenes or Pick-up steps; the runs' decks are drafted plainly.
- Its foes are 27 stand-ins for A3's, tuned only so the searching player loses about 10 health in a plain fight,
  about 15 to 25 in a hard one, and beats each boss about two times in three.
- Its numbers are one round's on 120 seeds a pool; the spread between dev and confirm is up to 16 points on a boss's
  win rate (the Devil, 69% against 81%).

## 17. The owner's rows and the lines this stage carries

| Row | Where |
|---|---|
| L13-story, L13-style | the story and the style are read and kept (header; 12.1; 14) |
| L17 | one defining mechanic, the train (sections 1 to 3), before any content |
| L5, L80 | the reference read for its reasons: Powers' price (a carriage, a dead turn), the Defect's order, Star Realms' bases (2.3, 2.6, 15) |
| L21 | Spare Coupling and Hostler's Pass lift the train's cap and the coupling's price (7.3) |
| L25 | three archetypes (7.1) |
| L26 | Telegraph and Flag Stop; twice beats once (16.7) |
| L27 | six statuses, each applied and read (7.2) |
| L28 | Mixed Freight and Mixed Manifest pay for variety (4, 7.3) |
| L75 | trouble ahead grows as a state; the Town builds on a state; nothing on an announced turn (2.6, 12.4) |
| L76 | nothing kept for lingering (2.8) |
| L133, P1 | snowballing stays; the Boiler's price grows with its Heat (7.1, 7.4, 16.4) |
| P17 | the report ends with what is done and open |
| B5.14-office | services as stops, the same in every act (12.3) |
| B5.25-kind | a deckbuilder's turn and run: hand, energy, intents, a chart of stops shown ahead (2.2, 12.3) |
| B1.4-risk-relics | Spark Arrestor, Blower, Smokestack (7.3, 13) |
| LN74 | each boss threatens from his first turn (12.4) |
| LN75, LN77 | the starter's cards are weak cars; every card taken is better (2.3, 6) |
| LN85, LN86, LN90 | Tally Car and the Salvage scaler found weak, each with a tested cause; the pilot's blind spot mended (7.1) |
| LN88, LN139 | a carriage is a place, weighed against what else it would hold (2.3, 7.4) |
| LN137 | each route's late decisions (7.1) |
| LN141 | Snowplow (7.4) |
| LN154 | 9 |
| LN172, LN174 | 3 |
| LN177 | 5 |
| LN180 | 8, 16.5 |
| LN212 | the payback table and the full-against-half spread (16.4) |
| LN213 | the herd as the train's length (12.5) |
| LN214, LN215, LN218 | 2.2 to 2.4 |
| LN216, LN217 | the owner's cards, as given (4), and the example fight (11) |
| LN219 | 2.6, 12.3 |
| LN220 | 12.4 |
| LN223 | 16.4 (2): reached in a quarter of runs, never at a boss |
| LN224 | 16.4 (3) |
| LN238 | 7.4 |
| LN277 | 12.3 (Act 3's marks), 2.6 (no race as a count of turns) |
| LN280 | 16.4 |
| B5.16-own-turn | 1 |
| B5.23-hidden | 10 |

## 18. Left open, worst first

1. **LN223 against bosses.** No run's train won a boss fight with nothing played from its second turn, and almost
   none a hard fight (16.4 (2)). The bosses answer a running train (the hook at the rear, the reach for the best car,
   the brake), and the simulation's drafters are plain. Whether "now and then" should reach a boss is read again by
   T5 and A6 with the harness's own players.
2. **Salvage is the weakest route** (1.3 times its scaler among random cards, against 1.8 to 2.6 for the others). The
   cause is tested (7.1): cards drawn die in an energy-bound hand. The next lever is a second card that cashes in the
   train's draws without energy (A3), not more energy.
3. **Drawn by the train** is one card and one fitting short of the share floors in the sample of 32 (section 5). A3's
   pool owes them.
4. **Stacking deck manipulation pays less than the first use** (16.7), and the pair built to stack does no better than
   two of a kind. L26's check, `stack.second-use`, is not built; when it is, it reads this.
5. **Three of the owner's cards pay only arranged** (16.4 (1)): Dead Man's Switch only when lost, Dining Car only
   when the train draws three in a run, Coupling Rod only with both neighbours full. That is their design; Dining Car's
   "third card" paid in 8 (7) of 40 fights with two hitting cars ahead of a Salvage Crew, so its number is the first
   the pool stage reads with this measure.
6. **The two asks of core** (`T3-run-after-draw`, `T3-drawn-this-turn`), filed to the harness.
7. **Act 3's trouble marks** (LN277): A1 deals each mark to at least two stops of Act 3.
8. **Hidden intent** is not in the simulation; B5.23's measure reads it at A3.
9. **The whole run's rate** in the simulation (7% (6%)) is a floor set by its plain drafters, not the game's.

## 19. Decisions this draft made where the owner could have been asked

- **The train runs after the draw, every turn.** The other places break one of his three cards (2.2). To overrule:
  name the point; turn end with draws into the next hand is the next best.
- **Coupling is named as the turn ends and costs the card's cost, at least 1.** The alternative, a free coupling,
  has no priced reference (research finding 2). To overrule: the cost in `train`'s tuning.
- **Every card prints a Played line beside the owner's text, which is its Coupled line.** The alternative, one line
  for both uses, made a coupled Head Butt a 6-a-turn car and every starter self-starting. To overrule: give a card one
  line and price it.
- **Dining Car's "third card this turn" counts after the turn's first five.** Counting the five makes it a plain
  energy car every turn. To overrule: count every card.
- **Coupling Rod swaps the carriages either side of it.** A carriage the player picks is the one M change in core.
- **A wrecked carriage's card goes to the discard pile**, to be coupled again (Q-genre-4); the Hangman's theft lasts
  the fight. The bold reading, a card lost for the run, needs a core verb and makes the Act 1 boss take a run's best
  card for ever. To overrule: `hook` takes for the run.
- **The herd is the train's length**, a carriage a Pick-up. The alternatives were a count with no place, or a crew who
  works a carriage. To overrule: the herd in `run`.
