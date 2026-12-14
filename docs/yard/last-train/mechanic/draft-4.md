# The Consist: mechanic draft-4 for The Last Train Out of Hell

Stage T3 (mechanic), round 1, draft-4, written blind on 2026-12-13. One design, committed. It is built on the story
(`docs/yard/last-train/story/synthesis.md`, `bible/story.ts`), the kept style (`style/packet-night-line.md`) and the
research (`research/research.md`, `research/engine-costs.md`). A throwaway simulation of this draft played it with a
random, a greedy and a searching player; its numbers are in section 12, each with its population.

**In one sentence, the turn.** Your train runs first, by itself, from the locomotive to the caboose, and then you play
your hand around what it did: a card played does its Play once, and a card coupled leaves your draw for the fight and
runs every turn after, while foes board the cars, knock them loose and tear up the line ahead.

**In one sentence, what is scarce.** Three energy a turn, each spent either on a card's Play now or on coupling it into
one of a few carriages, where it runs every turn but is never drawn again this fight.

**How it differs** (Q-house-10, B5.16-own-turn). The King Below lays the hand on a row that one Work fires at the
turn's end; Her Mark keeps a card to spend at the turn's end; here a card coupled stays for the fight, the train runs
at the start of every turn before the hand, and the hand's job is to build, feed, aim and push the machine that just
ran. The reference's turn has Powers; here every card is also a carriage, the carriages act in a seen order, and foes
act on them.

## 1. The rules of a fight

### 1.1 The train

- **The locomotive** heads the train. Daisy is in the cab, Clinker on the footplate. Each time the train runs, the
  locomotive goes first: Clinker stokes, **+1 Heat**. Fittings (the run's relics) are bolted on it and some act here.
- **The carriages** follow it, one card each, numbered from 1 nearest the engine. A run starts with **3 carriages**; Finds
  and some fittings add more (section 8). A free carriage is a bare flatcar.
- **The caboose** is always last. The herd rides it: when it runs, **the herd kicks** the boarder nearest the back, or
  else the train's target, for **1 damage a head aboard**.
- **The train's target.** A carriage's hit goes to the foe standing on that carriage, if one does; otherwise to the
  foe at the front of the row (a model the Company Town makes comes in at the front). Semaphore aims it.

### 1.2 Play or couple (LN214, LN218)

Every card in hand has two texts: its **Play** and its **Run**.

- **Play** it: pay its cost, do its Play, and it goes to the discard pile as in the reference.
- **Couple** it: pay its cost, and it couples on at the back of the coupled line, into the frontmost free carriage. It
  **runs once at once**, and then at every run for the rest of the fight. It is out of the draw until the fight ends
  (it stands on the train, not in the exhausted pile's count), and back in the deck for the next fight.
- A card can be coupled only into a free carriage. The coupled cars are always one line from the engine: when a car
  is knocked loose, the cars behind it close up and a free flatcar opens at the back.
- **Why a coupled card runs at once.** Without it, every coupling is a dead turn first, and a train that only fills
  reads as a scaler by itself: the simulation's first version failed every route on exactly that (section 12.6).
- **Fitted cars.** A card raised a tier at a Water stop is *fitted* (section 8.3): it starts every fight already
  coupled, in the order the cards were fitted, before the first run. It can still be knocked loose and then drawn and
  played like any other card.

### 1.3 The run (LN215)

At the start of each of your turns, after the draw, the train runs:

1. If Heat is past the **red line** (8), the run **highballs**: the line's worth of Heat (8) is burned, and the run
   goes through twice.
2. Each pass: the locomotive (+1 Heat), then each coupled car from front to back does its Run, then the caboose.
   A car with a foe standing on it does not run. A torn line stops the pass short (1.5).
3. Cards drawn and energy gained during the run are yours this turn; Block gained lasts until your next turn starts.

The run is shown before it happens: each car carries a chip with what it will do, the next to run is ringed, and the
gauge shows whether the next run will highball.

### 1.4 Heat, the red line and the scald (the risk module)

- **Heat** is the boiler's count. It stays from turn to turn within a fight and starts each fight at 0. Cars and cards
  make it and spend it (section 6).
- **The red line** is a mark on the gauge at 8. Heat past it when the train runs makes the run highball.
- **The scald** is the risk module's: at the end of your turn it hears the Heat past the red line and bills
  **1 health for every 2 Heat past it** at the start of your next turn, before the run. It never touches Heat or a car
  (L62): Heat stays, and the run it paid for still highballs.
- So overloading on purpose (LN224) is one choice the player sees all turn: end the turn past the line, take the
  scald, and the next run goes twice; or spend Heat back under the line now.

### 1.5 Foes on the train (LN219)

Every foe stands Ahead, Alongside or Aboard, as the chart marks its fight (L23). Each intent says what it does, a turn
ahead; an intent that names a carriage puts lemon brackets round it.

| Act on the train | Who does it | What happens | The answer the player always holds (LN154) |
|---|---|---|---|
| **Board** | Aboard foes (brand crews, rustlers, the company man, coyotes) | The foe climbs onto the rearmost car with no one on it. That car does not run while the foe stands there; the herd kicks the boarder first | Kill it; couple a cheap car behind the one you need, so the boarder takes that one |
| **Hit a car** | Alongside and Aboard foes ("the rear car", "the front car", "the third car", "the car he stands on") | The car is **knocked loose**: its card goes to the discard pile and the train closes up. Block does not stop it | Chain Brace (no car is knocked loose this turn), Armor Car, a decoy at the back, killing the foe, or letting it go: the card comes round again |
| **Tear the line** | Ahead foes (yard gates, rail gangs, the night herd) | The next run stops after car N (shown on the line ahead); the cars behind and the caboose do not run once | Short trains shrug it off; kill the foe; Sandbox clears it (not simulated) |
| **Throw slag** | Ahead foes (the slag run, rail gangs) | The next run starts with Heat lost | Spend Heat first; Tender refills a cold boiler |
| **Brand** | The brand crew, the Brand Inspector | A Brand junk card goes into the discard pile for the run | Couple it (1): it leaves the draw, but its car burns 1 health each run |
| **Hit Daisy** | anyone | Damage, met by Block | Block |

**The track ahead, as given and as the variant** (Q-house-11, L75). As given: a foe's intent tears the line, and the
next run meets the torn stretch whenever it comes; this is a foe's next move shown a turn ahead, as every intent is,
and fires on no turn the game announces. The variant, built beside it (not simulated): while a Rail Gang stands, the line
stays torn and the rearmost car does not run. No fight is won or lost by a count of turns (L75); the four ways in that speak of a
race (*The Yard Gate*, *The Rail Gang*, *Burning Ties*, *The Burning Trestle*) are fights of foes Ahead, or a scene,
never a clock (LN277).

**The marks change what a fight asks** (story 13, "the trouble marks"). Ahead fights tear and slag the run, so a long
train loses its back; Alongside fights hit Daisy and the end cars; Aboard fights board and knock loose the cars they
stand on, so a train with one key car is at risk. A lopsided train picks its fights on the chart (L23).

### 1.6 Hidden intent (B5.23-hidden)

Only one: a foe Ahead **in the smoke** (Act 3's *Burning Ties* and *The Night Herd*) shows no intent until the line is
lit. The answer is seen and chosen: Signal Lamp lights the line for the turn when played, and every turn while it is
coupled; the Lamplighter, picked up in Act 3, rides the front with her lamp and lights it for the rest of the run. No
other intent is hidden.

## 2. The three bosses (LN220)

Each threatens on its own turns from its first (LN74); none waits on a turn count.

- **The Hangman Express** (Act 1). His train runs on the next track. His intents alternate a hook, a hit and his
  ledger (+2 strength). **The hook takes your rearmost car**: Block does not stop it, a Chain Brace or an Armor Car
  does. The card goes into **the Hold**, a second foe on his train with its own health. Break the Hold and every card
  in it comes back to your discard pile. Fell the Hangman with the Hold still standing and the cards in it are lost
  for the run (the bold judge's "the loss is real"). The player chooses: race the engine, or break the Hold first. A
  cheap car coupled last is the decoy the hook takes. The story's back car with Buck in it is the scene before the
  fight; Buck climbs back when it ends.
- **The Company Town** (Act 2). It rolls alongside. Every other turn it **makes a model**, each with more health and
  strength than the last (the Town keeps the count of models made; the next model's numbers are on its intent). A new
  model comes in at the front of the row, where the train's hits land, so a train that only hits the front is held up
  by the models; Semaphore aims it at the Town. Between models the Town hits.
- **The Devil Himself** (Act 3). He rides alongside and can reach any car. **Lasso**: two heads come off the herd for
  this fight (they are back after it; nobody is lost). **The brake**: an attack, and if any of it gets past Block,
  your next run does not happen: the train stops, the one thing it must not do. Block is the answer the player always
  holds. He hits the rear car, and he grows stronger each round of his intents.

## 3. Counts on the screen (LN172, LN174, LN180)

| Count | What raises it | What spends it | What it does when spent or at its mark | What a player would say |
|---|---|---|---|---|
| **Heat** (the gauge's needle) | the locomotive (+1 a pass); Heat cars and cards | Heat cars and cards (Steam Hammer, Whistle, Blow-Off Cock); a highball burns 8 | Spent, it hits; past the red line when the train runs, the run goes twice | "Shovels make steam, hammers spend it, and past the red line the train runs twice." |
| **Scald** (owed, on the gauge) | Heat past the red line at the end of your turn, 1 for every 2 | Paid at the start of your next turn | You lose that much health | "That's what the boiler burns me for next turn." |
| **Carriages** (free flatcars) | Finds, Long Coupling, Flatcar | Coupling a card; a knocked-loose car frees one | Nothing to spend: a car runs every turn | "How many more cars I can hook on." |
| **Herd aboard** (top bar, the run's) | Pick-up stops, some optional steps | Nothing; the Devil's lasso takes two for his fight | The caboose kicks for 1 a head every run; herd cards read it | "Every cow I picked up kicks somebody every turn." |
| **A car's place** (1 nearest the engine) | coupling order | Coupling Rod and the Turntable foe change it | It sets the order of the run, and what Double Shift repeats | "My hammer's behind my shovels, so it always has steam." |
| **The Hold** (the Hangman's, cards held) | his hook | Breaking the Hold | Its cards come back; at the fight's end they are lost | "Break his hold or lose what he took." |

**Two counts, two decisions** (LN174). Heat asks *spend now or hold*; the scald is the price of holding and asks
*how far past the line*. The herd asks *which stops on the chart*; the carriages ask *which cards ride*. None does
another's job.

**What waiting costs** (LN180, L76). A train that blocks everything while the foes' threat is stopped still loses:
cars are knocked loose through Block, boarders shut cars down, the line is torn, most foes gain strength every round
of their intents, the brand crews fill the deck with Brands, and Heat held past the line scalds every turn. Nothing grows
in a fight by waiting: the herd and the carriages change only between fights, and no reward pays for lingering.

## 4. The cards

Every card has a Play and a Run. A fitted card is a tier up (each number a third higher, rounded). The paint is the
style packet's: lemon makes Heat, azure strikes and guards, jade brings cards and energy, bone white works the train.

### 4.1 The owner's eight, built as given

Each Run is the owner's sentence, dated as his example: LN216 and LN217, 2026-12-13. The Play side and the costs are
this draft's. Their numbers move only on evidence, with a cause row in `run/changes.tsv` (LN213, LN216, LN217).

| Card | Cost | Play | Run (the owner's) | Paint |
|---|---|---|---|---|
| **Coal Shovel** | 1 | Gain 4 Heat | Generate 2 Heat | lemon |
| **Steam Hammer** | 2 | Spend 2 Heat: deal 20 | Spend 2 Heat to deal 12 damage | azure |
| **Salvage Crew** | 1 | Draw 3 | Whenever a carriage deals damage, draw a card | jade |
| **Double Shift** | 1 | Activate your rearmost carriage twice | Activate the preceding carriage again | bone |
| **Dead Man's Switch** | 1 | Knock your rearmost carriage loose, then activate every other carriage | When this carriage is destroyed (knocked loose), activate every other carriage | bone |
| **Runaway Boiler** | 1 | Double your Heat and gain 2; take 1 damage for every 5 Heat left at the end of this turn | Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn | lemon |
| **Dining Car** | 2 | Gain 2 energy | Whenever you draw your third card this turn, gain 1 energy | jade |
| **Coupling Rod** | 2 | Swap your two rearmost carriages; activate both | Swap two carriages (the two just ahead of it). Activate both | bone |

Where the owner's words need a rule: "destroyed" is *knocked loose*; Coupling Rod's two carriages are picked by a rule,
the two just ahead of it, so no card aims at a carriage (engine section 10); Dining Car's third card is usually the
turn's own draw, so a coupled Dining Car is one more energy each turn from the next turn on. Double Shift is also Her
Mark's rare card's name (research 4.3): the owner's word, kept.

### 4.2 The starter (LN77)

Ten weak basics: **5 Kick** (1: Play deal 6; Run deal 2), **4 Brace** (1: Play gain 5 Block; Run gain 2 Block) and
**1 Whistle** (1: Play spend all your Heat, deal 3 a Heat to one foe; Run spend 3 Heat, deal 7). The Whistle spends the
locomotive's Heat, so Heat and the gauge are on the screen from the first fight; nothing in the starter makes Heat
beyond the locomotive, so no starter carries a Heat route (`bold.one-route`). A Kick or a Brace is worth coupling only
in a long fight (Q-growth-2): its Run is a third of its Play.

### 4.3 A sample pool

Simulated, all of these. The rule of thumb: a card that needs no partner runs for about a third of its Play; a card
whose Run reads a partner (the car ahead, Heat, the herd, cards drawn) runs for half or more.

| Card | Rarity, cost | Play | Run | Core mechanic |
|---|---|---|---|---|
| Firebox | common, 1 | Gain 5 Heat | Gain 1 Heat; 3 more if the car ahead made Heat this run | Heat: maker (a chain) |
| Tender | common, 1 | Gain 3 Heat, draw 1 | If Heat is 3 or less, gain 3 | Heat: maker (a floor) |
| Piston | common, 1 | Deal 5; 5 more if Heat is 5 or more | Deal 2; 3 more if Heat is 5 or more | Heat: reader |
| Blow-Off Cock | uncommon, 1 | Spend all your Heat: deal 2 a Heat to every foe | Spend 4 Heat: deal 9 to every foe | Heat: cash-in |
| Open Her Up | rare, 2 | Your train runs again, now | Gain 3 Heat | order: maker; Heat: maker |
| Brakeman | uncommon, 1 | Activate your front carriage twice | Activate your front carriage again | order: maker |
| Signal Lamp | common, 1 | Draw 2; light the line this turn | Draw 1 if a car was activated again this run; light the line | order: payer |
| Flatcar | uncommon, 1 | One more carriage this fight; draw 1 | Gain 1 Block for each car behind it | order: length |
| Rivet | common, 0 | Deal 4 | Deal 1 | feeds Salvage Crew |
| Scrap Run | common, 1 | Draw 2 | Draw 1 | cards |
| Mail Car | common, 1 | Deal 4, and 3 for each card drawn this turn past your first five | Deal 3 for each card the carriages drew this run | cards: payer |
| Conductor | uncommon, 1 | Draw 3 | Gain 1 energy if the carriages drew 2 or more cards this run | cards: converter |
| Cowbell | common, 1 | The caboose runs twice | The caboose runs again | herd: multiplier |
| Roof Riders | common, 1 | Gain 2 Block a head aboard | Gain 1 Block a head aboard | herd: payer |
| Stampede | uncommon, 2 | Deal 3 a head aboard to one foe | Deal 1 a head aboard to every foe | herd: payer |
| Ram | uncommon, 2 | Lose all your Block; deal half again as much | Lose 5 Block: deal 11 | converter (LN141: it spends the Block, so it does not pay twice) |
| Chain Brace | common, 1 | Gain 7 Block; no car is knocked loose this turn | Gain 2 Block | answer to car hits |
| Armor Car | uncommon, 2 | Gain 12 Block | While it stands, no other car is knocked loose | answer to car hits |
| Express | rare, 3 | Deal 30 | Deal 6 | a big Play |
| Semaphore | common, 0 | The train's hits go to this foe | The train's hits go to the weakest foe | aim |
| Brand (junk) | special, 1 | Cannot be played | Lose 1 health | the brand crews' |

Two cards are proposed and not simulated: **Injector** (common, 1: Play spend up to 6 Heat, draw 1 for every 2; Run
spend 2 Heat, draw 1), a converter from Heat to cards; and **Uncouple** (uncommon, 0: Play knock your rearmost car
loose and gain its cost in energy; Run when a car is knocked loose, draw 1), a cash-in for the order.

### 4.4 Fittings (the run's relics)

| Fitting | What it does | Why |
|---|---|---|
| Safety Valve | Your scald is halved | B1.4: softens the risk's cost |
| Brass Gauge | The red line is 3 lower | B1.4: raises the risk's upside (highball sooner) |
| Spark Arrestor | When you are scalded, every foe takes as much | B1.4: the cost becomes a payoff, so a player leans in |
| Steam Whistle | The first time each fight the train highballs, draw 3 | the risk pays in cards |
| Firebox Door | Each fight starts with 5 Heat | Heat |
| Long Coupling | One more carriage | length |
| Cowcatcher | The locomotive hits the train's target for 4 each pass | the engine acts |
| Mixed Freight | While your train holds a car of every paint, gain 1 energy at each run | L28: pays for variety |
| Iron Horse (not simulated) | You may couple into a full train: the rearmost car is knocked loose to make room | L21: removes the limit of carriages, so a player goes all in |
| Flying Switch (not simulated) | The first card you couple each turn costs 0 | L21: removes coupling's price once a turn |

## 5. Growth systems and the routes they give (L9, L25)

Five systems, and they multiply: a run's **deck** (what can ride), its **length** (how many cars ride), its **fitted
cars** (which ride from the first run), its **herd** (what the caboose does) and its **fittings**. A long train of
fitted cars with a strong deck runs everything from turn 1; a highball then doubles all of it; the herd adds a hit to
every pass.

| System | Grows by | Multiplies with |
|---|---|---|
| The deck | card rewards, the Cash Cow, a Find's car | every other: it is what the cars are |
| The train's length | Finds (+1 carriage), Long Coupling, Flatcar for a fight | every car, every repeat, every highball |
| Fitted cars | the Water stop's card work, in place of its rest (section 8.3) | length (more fitted cars fit), highball (the run they start in doubles) |
| The herd | Pick-up stops, some optional steps | the caboose runs every pass; Cowbell, Stampede, Roof Riders read it |
| Fittings | hard fights, bosses, the shop, Finds | Heat and the risk (Valve, Gauge, Arrestor), length, variety |

Each route names its **scaler** (what grows with a count the game keeps) and what the player arranges to feed it.
None reaches its height alone; beside random cards Steam comes close, which is this draft's first open item. The
simulation reads each alone, with its partners and among random cards (section 12.3).

- **Steam.** Scaler: Steam Hammer, which grows with *Heat made a run*. Feed it Coal Shovel and Firebox *ahead* of it
  (a Firebox behind a Shovel makes 4), Tender to keep the boiler from going cold. It breaks the game a little with
  Runaway Boiler doubling the Heat the Hammers spend and Double Shift behind a Hammer: two Hammer hits a pass, and a
  boiler hot enough to highball often. Late decisions: where the Boiler goes (a Boiler coupled behind the Hammers banks its Heat
  for the next run and scalds), when to vent with the Whistle, when to let it highball.
- **The long train.** Scaler: *activations a run* (Double Shift, Coupling Rod, Brakeman, Open Her Up). Feed it a
  strong car directly ahead of each repeater, and length. It breaks with Dead Man's Switch: a car you let the foes
  knock loose, or knock loose yourself, runs every other car once more, and in a highball twice. Late decisions: what
  to put ahead of the repeaters, which car to sacrifice and when, what to swap.
- **Crew.** Scaler: *cards the carriages draw a run* (Salvage Crew; Mail Car and Conductor read it). Feed it many cheap
  cars that hit (Rivets, Kicks) and energy (Dining Car, Conductor) to play what is drawn. It breaks when the hand
  refills each run and the drawn cards are coupled too. Late decisions: which drawn card to play or couple, and the
  energy to spend on each.
- **Herd.** Scaler: *heads aboard* (the caboose, Stampede, Roof Riders, Cowbell). Feed it Pick-up stops on the chart,
  taken in place of fights, rests and shops (a route through the act). It breaks with Cowbell and Stampede at ten
  heads or more. Late decisions: which pick-ups to take over the act's fights and rests, when to ring the Cowbell
  rather than play Stampede, and how to meet the Devil's lasso and brake.
- **Overload** runs across all four: the highball doubles a whole run, so every route has a reason to hold Heat past
  the line now and then (LN224). Its scaler is Runaway Boiler's doubled Heat; feed it makers and a cash-in (Blow-Off
  Cock) to vent.

**What makes the train arranged, not self-starting** (Q-house-5, LN212). Three rules, each tested (sections 12.3, 12.6):
a coupled card runs at once, so coupling is no dip that late turns make up; a card with no partner runs for a third of
its Play; and the cards that run big read a partner the deck must hold (Heat makers, the car ahead, the herd, cards
drawn).

**The train that nearly plays itself** (LN223, Q-order-8). It is a run's work: the right cards, fitted at the Water
stops in place of rest, a train lengthened at Finds, the herd picked up. Then the fitted cars are coupled before the
first run and the fight is half over before the hand matters. In the simulation, 1, 5 and 15 of 200 runs met such a
fight in Acts 1, 2 and 3 (section 12.4). The last foes answer it without punishing the hand (Q-order-9): the Hangman takes
the rear car, the Town's models stand in front of the train's hits, the Devil lassos the herd and reaches for the
brake, and the Auditor bills every car.

## 6. Core mechanics (LN177)

Two core mechanics, **Heat** and **the order** (cars acting on cars), with the herd as a third count that pays. Floors
for each share are the reference's (`docs/yard/research/reference-mechanic-share.md`; LIMITS `share.*`), counted by
the pool stage. This draft gives each mechanic every role, in different shapes:

| Role | Heat | The order |
|---|---|---|
| Makes | Coal Shovel (flat), Firebox (a chain: reads the car ahead), Tender (a floor), Open Her Up's Run, the locomotive | Double Shift (the car ahead), Brakeman (the front car), Coupling Rod (two, swapped), Open Her Up (the whole train), Dead Man's Switch (all, on loss) |
| Pays | Steam Hammer, Piston (reads, does not spend), Whistle | Signal Lamp (reads repeats), whatever car is repeated |
| Multiplies | Runaway Boiler (doubles), the highball (doubles a run) | the highball (repeats run twice), Coupling Rod behind Double Shift |
| Converts | Injector (Heat to cards, proposed); Spark Arrestor (scald to damage) | Dead Man's Switch (a lost car to a whole run), Uncouple (a car to energy, proposed) |
| Cashes in | Whistle, Blow-Off Cock | Dead Man's Switch's Play |
| Fittings | Firebox Door, Brass Gauge, Safety Valve, Spark Arrestor, Steam Whistle | Long Coupling, Iron Horse, Flying Switch, Cowcatcher |

Of the 31 simulated cards (starter, the owner's eight and the pool, the Brand apart), 9 make, pay, multiply or cash in
Heat and 6 act on the order (Open Her Up counts in both), against the reference's least strict share (shivs, 5 of
75 cards) and the Defect's orbs (30 of 75). The pool stage holds the share; the sample shows the shapes.

**Unstated synergies** (LN238). The pool says *Heat*, *the car ahead* and *heads aboard* and names no pairing: a
Firebox behind a Shovel, a Brace coupled as the hook's decoy, a Dead Man's Switch left at the back for the Hangman to
take, a Semaphore on the Town and Ram after a herd's Roof Riders are for the player to find.

## 7. LN223 and LN224 together: what the hand decides once the train runs

Once the train runs (Q-order-10, LN224), each turn still asks:

- **Hold or vent.** Heat after the run: spend it (Whistle, Hammer from hand, Blow-Off Cock) or end the turn past the
  line for a highball and a scald.
- **Couple or play.** A card's Play now against its Run for every turn left, and the carriage it takes.
- **Where the threat lands.** Which car the foes will board or knock loose, and whether to couple a decoy behind it,
  brace, or let it go (and a Dead Man's Switch is a car you want knocked loose).
- **Aim.** The train hits the front of the row; the Town's models and a boarder change what the front is.
- **Overload on purpose.** Open Her Up, Dead Man's Switch and Runaway Boiler each buy a bigger run now at a price.

## 8. The run between fights

### 8.1 The chart (MapRules)

The story's chart (synthesis 6.1, 6.2). Rows are counted as the core counts them, from 0, the first row the player
chooses from; the story's row 1 is row 0, and the boss is the story's row 12.

| MapRules field | Value |
|---|---|
| `rows` | 11 (the story's rows 1 to 11) |
| `width` | 2 to 4 stops a row |
| `kinds` | fight (plain, `fight` normal), hard fight (`fight` elite, pays more), pick-up (`prize`, raises the herd; ask T2-herd-count, T2-scene-stop), unknown (hidden, a scene with one optional step), find (`prize`: a fitting, or one more carriage for the run, the player's choice), water (`either`: rest or study, where study fits a card out), shop (`fence`: the Cash Cow) |
| `last` | "End of the line", one word for every act (LN276 found "Boss" naming both the Devil and the last stop); the boss drawn there says which |
| `spacing.first` | fight: the cold open, one row, dealt from the act's small set (`through: {0: fight}`) |
| `spacing.beforeLast` | water only (the story's row 11) |
| `spacing.from` | hard fight from row 3 (none on the story's rows 2 and 3); water from row 2; shop, find, pick-up from row 1 |
| `spacing.notTwice` | hard fight, water, shop, find |
| `scenes` | Act 1 row 1 Buck at the first switch (the herd starts at 1); every act's midpoint (row 5) and late scene (row 9) |
| `counts` | hard fight at least 2 and at most 3, each reached by 2 ways; water at least 3; pick-up at least 2; shop at least 2; find at least 1 |

**What each stop does.** A fight pays scrip and a card pick of three. A hard fight pays more scrip, a card pick at
the hard fight's odds and a fitting: a harder fight pays more than a plain one. A pick-up raises the herd (2 heads; *The
Top Pen* more) and pays its optional step. A find gives a fitting or a carriage. Water gives a rest or fits one card
out. The shop sells cards and fittings and takes a card off the deck. Every service is a stop taken at the cost of
another (B5.14-office), offered the same way in every act.

**For A1 and A3** (LN277): Act 3's pool holds one plain fight of each mark, so a train built against one kind has one
fight to pick. This draft asks for at least two plain cases of each mark in every act, or a case dealt again once the
act's pool is spent.

### 8.2 The herd (LN213, K12)

The herd is the run's count of the damned aboard, raised at pick-ups (ask T2-herd-count). In a fight it rides the
caboose and kicks every run. Nobody is lost: the Devil's lasso takes two heads for his fight only. The ending shows
this run's herd in the field.

### 8.3 Fitting out

At a Water stop, Clinker either gives Daisy her rest or spends the stretch on one card: it goes up a tier and is
**fitted**, so it starts every fight coupled (the story's "he spends the stretch on one card and it runs better"). The
fitted cars couple on in the order they were fitted, before the first run, up to the train's carriages. A fitted card
is a carriage that keeps its place in every fight (LN139: a power-up that keeps a place is paid for by the place). The
game's chance of a found card coming up a tier is 0, so only Water fits a card out.

### 8.4 The built things of a fight, and what is made from what

The story's built things each have a place here: **the engine** (the locomotive, first in the order, Clinker's +1
Heat, the fittings bolted on and seen on it), **the cars** (one card each, its machine painted on its car, LN222),
**the caboose** (the herd's car, last in the order, where Buck rides), **the herd** (figures on the roofs and tender,
and the caboose's kick), **the Hold** (the Hangman's car of taken cards), **the models** (what the Town makes, each
better than the last) and **the Brand** (the Boss's iron on a card, made by his brand crews). A Find's car becomes a
carriage or its fitting; scrip, the Devil's paper, buys at the Cash Cow; a fitted card is a car made ready at the
water tower.

## 9. An example fight, turn by turn

Act 2's boss, **the Company Town**, as the simulation's rules play it. Daisy has 64 health of 70; the herd is 5;
the train has 5 carriages (two Finds). Three cards are fitted, in this order: Coal Shovel (Run: 3 Heat), Firebox
(Run: 1 Heat, 4 more behind a Heat car) and Steam Hammer (Run: spend 2 Heat, 16). The draw pile holds 4 Kick, 4 Brace,
Whistle, Double Shift, Runaway Boiler, Salvage Crew, Chain Brace and Open Her Up. The Town has 230 health; its intents
go *make a model, hit 9, make a model, hit 11*; model n has 14 + 7n health and 2n strength.

**Before the first run.** The three fitted cards couple on: car 1 Shovel, car 2 Firebox, car 3 Hammer. Cars 4 and 5
are flatcars.

**Turn 1.** Draw: Kick, Brace, Double Shift, Runaway Boiler, Whistle. *The run:* the locomotive, Heat 1; Shovel, 4;
Firebox (the car ahead made Heat), 9; Hammer spends 2, Heat 7, and hits the Town for 16 (214); the caboose, the herd
kicks for 5 (209). *The Town's intent:* a model is coming. *The hand* (3 energy): Daisy couples Double Shift into car
4 (1). It runs at once: the car ahead, the Hammer, runs again: Heat 5, the Town 193. She plays Runaway Boiler (1):
Heat doubles and 2 more, 12, which is 4 past the red line. She plays Kick (1) at the Town: 187. *End of turn:* the
Boiler's own price, 1 for every 5 Heat left: 2 (health 62). The gauge is 4 past the line: scald 2 is owed, and the next
run will highball. *The Town* makes Model One: 14 health, at the front of the row.

**Turn 2.** Scald: health 60. Draw: Kick, Brace, Whistle, Salvage Crew, Chain Brace. *The run highballs:* Heat 12 is
past the line, 8 burns, 4 left, and the run goes twice. Pass one: locomotive 5; Shovel 8; Firebox 13; Hammer, Heat 11,
16 into Model One (it falls); Double Shift, the Hammer again, Heat 9, 16 into the Town (171); the herd, 166. Pass two:
locomotive 10; Shovel 13; Firebox 18; Hammer, 16, the Town 150; Double Shift, 16, the Town 134; the herd, 129. Heat is
14. *Intent:* the Town hits 9. *The hand:* hold 14 Heat for another highball (about 74 next turn, and a scald of 3),
or vent it now. She plays the Whistle (1): all 14 Heat, 42 into the Town (87), then Brace (1) and Chain Brace (1):
12 Block. *End of turn:* Heat 0, no scald. *The Town* hits 9 into the Block.

**Turn 3.** Draw: Kick, Kick, Brace, Brace, Open Her Up. *The run* (Heat 0, no highball): Heat 1, 4, 9; Hammer, the
Town 71; Double Shift, the Town 55; the herd, 50. Heat 5. *Intent:* a model is coming. *The hand:* Open Her Up (2):
the train runs again now: Heat 6, 9, 14; Hammer, the Town 34; Double Shift, 18; the herd, 13. Heat is 10, past the
line. She plays Kick (1): the Town 7. *End of turn:* 2 past the line, scald 1 owed. *The Town* makes Model Two: 21
health, 2 strength, at the front.

**Turn 4.** Scald: health 59. *The run highballs* (10 past 8, 2 left). Pass one: Heat 3, 6, 11; Hammer, 16 into Model
Two (5 left); Double Shift, 16, Model Two falls; the herd, the Town 2. Pass two: Heat 8, 11, 16; Hammer: the Town
falls. **The fight is passed** in four turns, for 5 health (64 to 59), with 2 highballs and 3 scald paid.

**A second, shorter one: the cars under attack.** *Repossession* (Act 2, Aboard): a company man (52) whose intents go
*climb aboard, repossess the car he stands on, hit 11*, and a committee man (39) who *hits the rear car, hits 10, gains
1 strength*. Fitted: Shovel (car 1), Hammer (car 2). Turn 1's run hits the company man for 16 and the herd for 4: 32.
Both intents bracket car 2, the Hammer, the rear car: he will climb on it and the committee will knock it loose. Daisy
couples a Brace into car 3 (1; it runs at once, 2 Block), so car 3 is now the rear car. She plays Kick (6) at the
company man: 26. The company man climbs onto car 3; the committee man knocks car 3 loose, Brace to the discard pile,
and his own colleague with it. The Hammer runs next turn.

## 10. The engine: the contract and what it costs

Two modules, by the contract (`docs/yard/harness/X4-contract.md`), sized from the research's account of each kind
(`research/engine-costs.md` section 3, K1 to K14; S under about 300 changed lines, M to 1,500).

**The defining module, `train`** (`secondWay: false`). Fight state (`enc.mech.train`): the cars (card uids, front to
back), the carriages, Heat, the red line, the torn line and slag waiting for the next run, the boarders' cars, the
target, the Hold's cards. Run state (`run.mech.train`): the carriages, the herd (until ask T2-herd-count gives the run
a count of its own). Members: `init` (the fight's carriages and Heat); a run **after the draw** (the hook below);
`turnEnd` (Runaway Boiler's price; it emits *the boiler is N past the red line*, which the risk module hears);
`canPlay` (a Heat spender with no Heat); `enemyOp` (board, hit a car, tear, slag, hook, lasso, brake, make a model)
with its words; `beforeBlock` (the brake's flag: a hit with any damage past Block stops the next run); `intentHidden`
(a foe Ahead in the smoke, unlit); `standing` (the coupled cards); `endTurn` with one payload, the turn's end, since
the turn's choices are plays and couplings made in it, and its `forecast` with `observe` showing the next run car by car; `cardText` (Play and Run at every tier); `tierWord` (tier 1 reads *fitted*); `scales` (what each card's
Run reads: *Heat*, *the car ahead*, *heads aboard*, *cards the carriages drew*; never *turns*); `value` (below);
`progress` (the most of the foes' health taken so far this fight, as a share, so it never falls when a model comes
in). **Writes**: its own state; the chassis's Block, health, the hand and energy through core's verbs.

**The risk module, `scald`.** State: the scald owed. `turnEnd` hears the train's *N past the red line* and owes N
divided by 2; `turnStart` bills it with core's `loseHp`; `value` is minus what it owes. **Writes** nothing of the
train's (L62): it never changes Heat or a car, so the risk is paid a turn later and takes no progress.

**`value`** (Q-house-4). The leaf sees one run; the train is worth one run of the cars (the module runs them on a
copy) times the turns the fight has left (the foes' health over what the train and a hand deal a turn, at most 5);
Heat at the price of the best spender standing or held (a Steam Hammer's 6 damage a Heat, a Whistle's 3); Heat past
the line as one more run, less the 8 it burns; scald owed at twice its health. The simulation's searching player
reads exactly this.

| Kind | This draft | Core | Module | Client |
|---|---|---|---|---|
| K1 play or couple | coupling is an action in the turn: the card runs at once | M: a `couple` action (`actions.ts`, `engine/step.ts`, `observe.ts`, the text game, the search's tree, the event fold); one place per card, so the search's branching at most doubles | M | M |
| K2 carriages | 3, more by Finds and fittings | none | S | M |
| K3 out of the draw | coupled cards stand in the exhausted pile (`standing`) | none | none | the piles' counts |
| K4 the run | after the draw | S: a hook after the draw | M | M |
| K5 Heat | the gauge, the red line | none | S | the template's counter |
| K6 a car on another's act | Salvage Crew, Firebox, Mail Car | none | S | M |
| K7 acts on the train | rule-picked: the car ahead, the front, the rear, the two ahead | S: a count of cards drawn this turn (Dining Car); no carriage target | M | M |
| K8 a car hit and knocked loose | hits go through no Block | none | S to M | M |
| K9 board, alongside, the line | places are module state | none | M | M |
| K10 the Hold | cards held for the fight; lost for the run if the Hold stands at the end | S: a verb that takes a deck card at a fight's end | S | M |
| K11 the Town's models | `addEnemy` with the module's health and strength | none | S | the stage's `waiting` |
| K12 the herd | the caboose; a run count | ask T2-herd-count | S | `carried` words |
| K13 the drawn train | every car its card's picture | none | `observe` | M (asks T6-train-figure, T6-train-stage) |
| K14 the pilot | `value` above | none | in `value` | none |
| new: fitted cars | couple at the first run | S: moving named cards from the draw pile to standing at the first turn (an `init` may not change the draw pile's cards) | S | none |

In all: core four S changes and one M; the module M; the client M. Nothing in core is L.

## 11. Copy checks (research section 7)

| Work | The line that keeps this draft its own |
|---|---|
| Monster Train 1 and 2 | One train side-on, the hero's own, moving; one row of cars run engine to caboose before the hand; foes from outside; no floors, capacity, ember, Pyre or rooms |
| Slay the Spire's Powers | Every card is both a Play and a car; cars act in a seen order, run at once, and foes knock them loose |
| The Defect's orbs | Cars are the cards themselves, run at the turn's start, no evoke, no push-out, no Focus; the overload is Heat past a line |
| Star Realms' bases | Any card is a car; no shields; a hit knocks a car loose outright, Block does not cover it |
| Cobalt Core | Heat is fuel spent by cars, not a hull penalty; past the line the whole train runs twice, and the bill is a turn later |
| Dominion's Prince | One combat, in a carriage, in an order, played or coupled from any card |
| Balatro | A train in a fight with foes; no hands, chips, Mult, blinds or antes |
| Super Auto Pets | The hand is played every turn beside the train; no shop of pets, no team fighting alone |
| The Bazaar | Turns, not cooldowns; one fixed order |
| Backpack Battles | A line, not a grid; turns, not seconds |
| Last Train Home | Cars hold cards in a turn-based fight; no crew rosters, no real time, no war |
| Sunless Skies | On rails, side-on, turn-based; the damned as the herd |
| FTL | Cars in a line, acting in order, named by place; no room power or crew paths |
| Colt Express | No programmed pile, no roofs layer, no Marshal; she runs the train |
| Choo-Choo Charles | The Hangman takes cars with a hook; no face, no legs |
| The Final Station | Its own finish and scale; the cars change with each card |
| Darkest Dungeon | One cow and her train, not a party; no torch meter |
| Hades | Forward along a line, no house, no boons |
| Cult of the Lamb | She serves nobody; no flock |
| Grim Fandango | A Hell, a stolen train |
| Hard West 2 | She has the train; no posse, no poker hands |
| Afterparty | She runs; no drinking contest |
| Final Fantasy VI | The train is her machine, never the foe |
| Spiritfarer | Cars along a line, each one card; the herd rides to escape |
| Ghost Riders in the Sky | The herd is on the train, not in the sky |
| That Hell-Bound Train | No conductor's bargain, no stopped time |
| The Devil's Railroad | The name is used nowhere |
| Diablo II's cow level | No upright armed cows, no Cow King |
| Home on the Range | One dead cow fleeing Hell; no bounty |
| Chicken Run | The slaughter is behind her |
| Ferdinand | The Devil's train, no bullring |
| Cow and Chicken | No siblings, no disguises |
| Abattoir games | She died there; no fight inside it |
| **The King Below** | Its row is laid from the hand each turn and one Work fires it at the turn's end, with built things standing among the laid cards; here any card couples for the fight, the train runs at the turn's start before the hand, and the hand is played with energy. Swing Through fires the next card twice in one Work; Double Shift repeats the car ahead at every run |
| **Her Mark** | A spend is used up the turn it is made; a coupled card runs every turn after |
| **Everybody Back In** | Foes are fought, not caged; the train acts every turn by itself |
| **Mothlight** | No exact-energy rule; the train is her deck |

## 12. The simulation

A throwaway model of this draft in Python: the rules above, the 31 cards and the Brand, eight fittings (a ninth,
Flying Switch's first form, did nothing once every coupled card ran at once), 22 foes in three acts, the three bosses
and the Hold among them. It is not the game. It lives in this draft's scratch folder (`pnpm yard stage scratch
T3 --game last-train --round r1 --part p0 --seat draft-4`): `sim-final.py`, run under the machine's worker lock with
one slot. Every run walks the same chart, one act after another: fight, pick-up, fight, find, fight, hard fight,
water, fight, water, boss. Foes' health is the act's base, times 1.15 in Act 2 and 1.2 in Act 3.

**The players.** *Random*: any legal act, uniformly, the end of the turn among them. *Greedy*: the single act whose
state scores best, again and again, then ends the turn. *Searching*: a beam of 6 over the turn's acts, 8 deep, each
leaf the turn's end and the foes' turn, scored by the `value` of section 10. The greedy and the searching player draft
with one plain drafter (a card's worth, its route's pull, a pair's need); the random player drafts at random. The
routes and the LN280 numbers are read on the searching player.

### 12.1 Whole runs

Population: 200 runs a player, seeds 1000 to 1199, the same fights for every player.

| Player | Runs won | Reached Act 2, Act 3 | Health lost a fight (Acts 1, 2, 3) | Highballs a fight (2, 3) | Share of foes' health the train took (1, 2, 3) |
|---|---|---|---|---|---|
| random | 0 of 200 | 1, 0 | 20.8 (Act 1) | 0.05 (Act 1) | 0.37 |
| greedy | 68 of 200 | 195, 123 | 7.0, 12.1, 12.1 | 0.83, 0.90 | 0.41, 0.77, 0.77 |
| searching | 108 of 200 | 198, 147 | 4.3, 9.9, 9.3 | 0.62, 0.74 | 0.42, 0.76, 0.77 |

The searching player wins 20 points more runs than the greedy one: a turn that couples, vents and decoys in the right
order is worth reading ahead.

### 12.2 How the routes are read

As the harness's scaling measure reads them (DESIGN 5.5): fights with every foe's health and Daisy's ten times over,
read to turn 9; damage a turn in turns 7 to 9 over **the starter's** damage a turn in turns 1 to 3; the growth line
(`routes.line`) and the pool-fed share (`bold.spike-proved`) read from `yard/harness/targets.ts` when the script runs,
and not copied here. *Alone*: the starter and one, two and three copies of the scaler; *with partners*: the starter,
the scaler and the partners named; *among random*: the starter, the scaler and a hand of three cards drawn from the
pool, 24 hands; *filler alone*: the starter and a random hand, no scaler. 24 fights an arm, 8 a hand; the searching
player at a beam of 4.

### 12.3 The routes, read three ways

Population: `sim-final.py`, 24 fights an arm, 24 hands. Ratios are late damage over the starter's early damage (8.0 a
turn).

| Route | Scaler | Alone (1, 2, 3 copies) | With partners | Partners | Random hands over the line | Reading |
|---|---|---|---|---|---|---|
| (the starter) | none | 1.57 | | | | under |
| (filler alone) | none | | | | 1 of 24 | the install verb is not a route |
| Steam | Steam Hammer | 1.86, 2.01, 1.82 | 2.64 | Coal Shovel, Coal Shovel, Runaway Boiler | 9 of 24 | **pool-fed**: open, below |
| The long train | Double Shift | 1.91, 1.93, 1.94 | 2.95 | Steam Hammer, Coal Shovel, Signal Lamp | 4 of 24 | arranged |
| Crew | Mail Car | 1.73, 1.85, 1.94 | 2.44 | Salvage Crew, Rivet, Dining Car | 2 of 24 | **does not clear** with these partners: open |
| Herd | Stampede | 1.68, 1.74, 1.73 (1 head) | 5.42 (9 heads) | Cowbell, Roof Riders | 0 of 24 | arranged |
| Overload | Runaway Boiler | 1.75, 1.76, 1.96 | 2.91 | Coal Shovel, Firebox, Blow-Off Cock | 2 of 24 | arranged |

No scaler clears the line alone, at up to three copies. A scaler that reads as high among random cards as with its
partners asks nothing of the player: none does, but Steam comes close, because any common Heat maker is the Hammer's
partner (Heat stays from turn to turn) and three of the pool's commons make Heat.

**Two probes on that cause, not taken into the runs above.** With Firebox and Tender made uncommon, Steam's random
hands over the line fall from 9 to 5 of 24 (still at the share's edge) and the rest read as before, but overload rises
to 5 of 24. With that and no Heat from the locomotive, the long train, crew, the herd and overload all read arranged
and Steam stays at 5 of 24; the starter's Whistle then has nothing to spend in the first fights, which leaves Heat a
count that moves only once a Heat card is found (LN172). This draft keeps the locomotive's Heat and names the cause.

### 12.4 LN280's four numbers (LN212, LN223, LN224)

Population: the searching player, 200 runs, seeds 1000 to 1199, the same fights as 12.1 (it won 112 with the probes
on; the probes draw from each fight's random numbers, so its shuffles differ from 12.1's). Values are in health:
damage, Block, 3 a Heat made, 4 a card drawn, 6 an energy; Heat spent is no cost (a Play and a Run spend the same).

**1. When coupling has paid back the Play it gave up.** The run at which the coupled card's runs, summed, reach the
median value of its own Play; the run at coupling is the first (so run 2 is the next turn's).

| Card | Couplings | Its Play, median | Runs to pay back, median | Paid back before the fight ended or the car was lost |
|---|---|---|---|---|
| Coal Shovel | 1,174 | 12 | 2 | 1,008 |
| Steam Hammer | 958 | 20 | 2 | 823 |
| Salvage Crew | 734 | 12 | 4 | 687 |
| Double Shift | 560 | 4 | 1 | 262 |
| Dead Man's Switch | 22 | 16 | 2 | 12 |
| Runaway Boiler | 176 | 18 | 2 | 134 |
| Dining Car | 90 | 12 | 3 | 77 |
| Coupling Rod | 192 | 10 | 1 | 111 |
| Kick (starter) | 1,833 | 6 | 3 | 731 |
| Brace (starter) | 1,327 | 5 | 3 | 656 |
| Whistle (starter) | 795 | 12 | 2 | 421 |

The owner's eight as one train (the starter and the eight, 3 heads, 4 carriages, 300 Act 1 and Act 2 fights, all won,
13.7 health lost a fight): Coal Shovel 2, Steam Hammer 3, Salvage Crew 5, Double Shift 2, Dead Man's Switch 2 (2 of 33
paid back: it pays when knocked loose), Runaway Boiler 1, Coupling Rod 1; Dining Car was coupled 47 times and never
played, so its Play has no measured value (its 2 energy against 1 a turn: the third run). Double Shift and Coupling
Rod pay back at once because their Play is worth little more than one run: they are always coupled, which this draft
accepts for cards whose whole job is the train.

**2. How often the train wins with no card played, and by which act.**

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Fights | 1,200 | 1,145 | 878 |
| Ending every turn with no card played still wins (the literal reading) | 94.4%, from turn 3 (median) | 86.2%, turn 2 | 84.6%, turn 1 |
| ...and costs no more health than the searching player then lost playing, with the foes still at half their health or more (**the fight plays itself**) | 1 fight (a boss) | 5 (2 hard fights, 3 bosses) | 16 (8 fights, 8 hard fights) |
| Runs with such a fight in the act | 1 of 200 | 5 of 200 | 15 of 200 |
| Its turn, median | 3 | 2 | 1 |

The literal reading says little: a cow with 70 health and a train standing outlasts most fights doing nothing, at a
cost. The strict one is LN223's: rare, reached by a run's work (fitted cars, length, the herd), from Act 2 on, and in
Act 3 most often on the first turn, because the fitted cars are coupled before it.

**3. After that state, how often the best play differs from playing nothing.** Read from the first turn the train
carries a fight (no card played wins, costing at most 5 health from there, foes at half health or more): 22 fights,
37 turns after it. On 16 of the 37 turns (43%) the searching player's turn, then nothing, saved at least 1 health over
playing nothing from that turn (Act 1: 1 of 3; Act 2: 0 of 3; Act 3: 15 of 31). The hand still has work in a fight
the train has nearly won: venting Heat before a scald, a decoy before a hook, Block before a brake.

**4. The spread of a fight's cost between a full train and one of half the carriages.** The same runs played again
with coupling capped at half the train's carriages (fitted cars included), fight by fight on the fights both runs
reached:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Fights paired | 1,200 | 1,114 | 353 |
| Health lost a fight, full train | 4.3 | 9.4 | 8.6 |
| Health lost a fight, half the carriages | 5.4 | 14.3 | 12.7 |
| Difference, mean (10th to 90th percentile) | 1.1 (−2 to 6) | 4.9 (−7 to 19) | 4.1 (−7 to 18) |

Over whole runs, half the carriages won 39 of 200 against 112. The train is most of a run's strength, and its worth
grows by act, as a deck's carriages fill.

**The counts the fight shows,** each explained in section 3: Heat, the scald owed, the carriages, the herd, each car's
place and the Hangman's Hold. Besides these the simulation keeps only the chassis's own (health, Block, energy, the
foes' strength) and the foes' intents.

### 12.5 Where the simulation is weak

- One chart for every run, and no shop, unknown stop or optional step: the run layer is a stand-in.
- The plain drafter builds coherent decks but not the best ones; the searching player reads one turn ahead. A person
  would build the train that plays itself more often (section 5).
- Foes are this draft's, tuned until the searching player won about half its runs.
- 24 random hands read a share near the line with a wide interval; the steam reading needs more hands.
- No intent is hidden in the simulation (the smoke of 1.6 is not modelled), and Sandbox, Injector, Uncouple, Iron Horse
  and Flying Switch are not simulated.

### 12.6 What the simulation changed in this draft

- **A coupled card runs once at once.** First version (Kick's and Brace's runs already at 2): a coupled card ran from
  the next turn. Every route read self-starting or pool-fed, and the starter plus three random cards cleared the
  growth line in 15 of 24 hands: the train filling was the scaler (the research's warning, finding 10). With the
  first run at coupling, the starter's own growth fell from 1.96 to 1.54 times its early turns, and filler alone
  cleared the line in 9 of 24.
- **A card with no partner runs for a third of its Play; the big runs read a partner; the starter's Coal Shovel became
  a Whistle.** Filler alone then cleared the line in 0 to 2 of 24 hands, and at 12 fights an arm Steam, the long
  train, the herd and overload read *arranged*; the final reading at 24 fights (12.3) puts Steam back at the edge.
- **The scald is 1 for every 2 Heat past the line**, not 1 for each: at 1 for each, a Runaway Boiler coupled behind
  the Hammers in a highball ran Heat to 104 and the scald to 96 in one turn.
- **The red line is 8**, not 10: at 10, a Heat deck highballed in 18% of its Act 2 and 3 fights; at 6, every kind of
  deck did in a third of its fights or more, the locomotive alone pushing it over (self-starting). At 8: Heat decks 28%,
  others 6% to 22% (60 runs).
- **Fitting out.** Without it, the fight that plays itself (12.4) came in 1 run of 60 (Act 3) and the searching player
  won 25 of 60 runs; with it, one run met one in Act 2 and six in Act 3, and it won 41 of 60. The foes' health in
  Acts 2 and 3 then rose by 15% and 20%, back to about half the runs won.
- **The searching player's `value`** prices Heat by the best spender held and a highball as one more run, and a
  coupled Dining Car as one energy a turn; before those it never coupled a Dining Car and avoided the red line.
- **Tried and left out:** a price on a free carriage (what a better card would do there, LN88) at two sizes: it made the
  searching player hoard carriages and lose more runs.

## 13. The owner's rows, met

| Row | How |
|---|---|
| L5, L80 | The reference read for its reasons: Powers cost rarity and a turn; this draft charges the card's cost, a carriage, the draw, and the third-of-a-Play run (section 1, 12.6) |
| L9 | Five growth systems that multiply (section 5) |
| L13-story, L13-style | Built on the story's chart, cast and built things and on the kept style's train, paints and poses |
| L17 | One defining mechanic, the consist, before content |
| L21 | Iron Horse and Flying Switch remove a limit of coupling |
| L25 | Four routes: steam, the long train, crew, herd, with overload across them |
| L26 | A second source of draws pays more than the first: Conductor gives energy only once the carriages drew two cards in a run, and Mail Car pays for each card drawn; two Salvage Crews draw twice a hit |
| L27 | Buffs and debuffs with makers and readers: Heat (made, read by Piston, Hammer), Block (made, read by Ram), boarded, knocked loose, torn, slag, brand, strength |
| L28 | Mixed Freight pays for a car of every paint |
| L62 | The scald module writes none of the train's state (section 10) |
| L75, LN277 | No count of turns anywhere; the track ahead as given and as a standing state; race ways-in are foes Ahead |
| L76 | Nothing grows in a fight; waiting costs (section 3) |
| L133, P1 | The highball and the Boiler keep their upside and a steep price of their own; snowballing stays |
| B5.14-office | Water, shop, find and pick-up are stops at the cost of another (8.1) |
| B5.16-own-turn | The opening paragraphs and the copy check (11) |
| B5.23-hidden | Only the smoke Ahead, lit by a lamp (1.6) |
| B5.25-kind | A deckbuilder's verbs, run and look, with a train's: cars that change, people aboard, stops, never stopping |
| B1.4-risk-relics | Safety Valve, Brass Gauge, Spark Arrestor |
| LN74 | Each boss threatens from its first turn (section 2) |
| LN75, LN77 | The starter is weak basics; coupling and fitting take cards out of the draw (LN218), which lessens what a larger deck costs, and a small deck stays strong |
| LN85, LN86, LN90 | The simulation's findings are each tied to a cause it tested (12.6); the searching player's misses were mended before its numbers were read |
| LN88, LN139 | A carriage is a place; a fitted card keeps its place every fight and is priced by it |
| LN137 | Each route keeps late decisions (section 5) |
| LN141 | Ram spends the Block it converts |
| LN154 | Every act on the train has an answer the player always holds (1.5); the brake's is Block |
| LN172, LN174, LN180 | Section 3 |
| LN177 | Section 6 |
| LN212 | Section 12: arranged routes, the four LN280 numbers |
| LN213 | Clinker stokes every run, the herd is picked up, and the train stops only when the Devil's brake lands |
| LN214, LN215, LN218 | Section 1.2 and 1.3 |
| LN216, LN217 | Built as given, dated (4.1) |
| LN219 | Section 1.5 |
| LN220 | Section 2 |
| LN223, LN224 | Sections 5 and 7; measured in 12.4 |
| LN238 | Section 6 |

## 14. Left open

- Five core changes go to the harness as asks when T4 takes this draft: the `couple` action (M), the hook after the
  draw (S), the count of cards drawn this turn (S), the verb that takes a deck card at a fight's end (S) and the move
  of fitted cards at the first turn (S).
- Steam reads pool-fed at the share's edge (12.3): any common Heat maker partners the Hammer. The two probes there are
  the next tests, with more hands.
- The simulation's foes, numbers and pool are its own; A3 builds the pool, A1 the chart's counts.
- Crew is the weakest route in the routes reading (12.3); its payoffs need a second card that reads cards drawn.
- The herd's count across the run waits on ask T2-herd-count.
