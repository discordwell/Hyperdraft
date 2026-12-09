# Dusk: draft-2 of delve's defining mechanic

Stage T3 (mechanic), round 1, draft-2, written blind on 2026-12-08 for *The Buried Sun*. LN19 gave this draft its
starting point: the night is scarce, a fight holds a day and a night, what is done by day decides what can be survived
by night, and the turn is not "spend a pool, end turn". The throwaway simulation is
`yard/runs/delve/results/T3/r1/p0/draft-2/sim.py`; its output is `results.json` beside it, and section 11 gives the
numbers with their population.

## On one page

- **What is scarce.** The hour before dark: every card Wren works in the splinter's light calls one more thing to the
  edge, and whatever she has not built or kept by the time she covers the splinter is not there in the night.
- **The turn.** One card is one hour, by day and by night. By day the splinter is uncovered: nothing comes into its
  light, and each hour Wren works one card (builds something, or draws), lets one go, digs the fight's seam, or only
  listens. Each hour then calls the next thing on the fight's list to the edge of the light, and she draws one card.
  The next call is always shown before she pays for it. She covers the splinter when she chooses: dusk. Nothing
  forces it. By night there is no draw. The hand she held at dusk is all she has. Each hour, what she built acts, she
  plays one card or swings her pick, and the things in the light act on their shown intents. Two more step in from
  the edge each hour. The night ends when the edge is empty and nothing is left in the light.
- **Why it plays unlike the reference game.** There is no energy and no end-turn. The main decision is when to cover:
  how big a night to buy for how much building and how many cards. The night is fought from a stock that never
  refills.
- **Engine size: M.** A phase that changes rules (M), arrivals made by a rule (S to M), built things as cards that stay
  in play (S to M), a per-enemy hold (S to M), the hand kept between turns and one play a turn (S). No grid, no new
  stage, no structure with its own health.
- **Growth.** Three systems that multiply: the ladder (the edge's tier), the works (what is built in a fight) and the
  reach (how many cards reach the night). Over an eight-hour night against one thing too big to kill, the top tier
  alone multiplies damage by 5.0, two whetstones by 2.8, a stock of seven against three by 1.5, and all three by 20.8.
- **Archetypes and spikes.** Edge (short days; spike: the roots-metal edge), Stone (long days; spike: the Fold Wall),
  Light (middle days; spike: the Lampstone Cairn).
- **Measured.** Over twenty fights (44 fight-deck pairs, the same shuffles for every player), a random player won 12%,
  a greedy one 43% and a searching one 85%, losing 84, 64 and 32 health a fight. The searching player uses the day in
  every act and covers at different hours by archetype (Edge 3.3, Light 4.7, Stone 5.6). Made to cover at a fixed
  hour from 0 to 12, no pair does best at hour 0 or at hour 12: the dial always has an inside.

## 1. What is scarce

**In one sentence.** What is scarce in a turn is the hour before dark: every card Wren works in the splinter's light
calls one more thing to the edge, and whatever she has not built or kept by dusk is not there in the night.

**Where this draft left LN19's starting point, and why.** LN19 asks for a fight with a day and a night inside it. The
story fixes one night above for the whole run, under a sky that never changes, so that it can never read as a timer
(story 5.3, fork K14). So the fight's day is not a sky. It is the splinter's own light, uncovered in Wren's hand, and
the fight's night is the dark she lets in when she covers it. The splinter is the only daylight on the Fell (story
5.1). Its uncovered light is a small day, and the things of every act are drawn to it: the risen stones hate it, the
old sea's things come for light, the heat-hungry crawl toward warmth, and Stowe's people want it. So the day is safe and
costly at once. The rest of LN19 stands as written.

## 2. The fight in this world

Wren comes into a cell of her tunnel with the splinter uncovered. Around her is a small ring of daylight. Past it,
what lives in the place gathers at the edge, shapes in the dark. While the splinter is uncovered nothing can come in,
and she can work: lay slate into a drystone wall, set lampstone on the floor, set a whetstone by her tools, put a
slate post under the roof, cut a block out of the seam. But the light calls. Every hour it stays uncovered, one more
thing comes to the edge, and she sees which one before she spends the hour. When she has made what she needs, or
dares no more, she covers the splinter. The dark comes in, and she has what she built and what she kept in her hands.

Each act's dark does its own thing (story 5.3), and each act's light answers it:

| Act | When she covers the splinter | What a light set down does |
|---|---|---|
| 1, the Fell | The night that stayed comes in. Past her lampstone's rings, what comes cannot be read. | Lampstone holds one thing and shows it. A pail of daylight turns what the dark woke back to stone for two hours. |
| 2, the Salt | The road's dark comes in, and the old sea's things wake hungry in it. | A thing a light falls on sleeps: it is held. |
| 3, the Noon Hall | Covering the splinter lets in the hall's white glare: nothing casts a shadow, so nothing shows what it will do. | Lampstone's green gives a thing its shadow back: its move shows, and it is held. |

The night above is untouched. Covering the splinter is Wren's act in one cell, not the sky's.

## 3. The rules

### 3.1 The parts of a fight

- **The edge.** The things waiting past the light, in the order they will step in. Each shows its kind and health. A
  fight starts with its own things at the edge: the reason for the fight ("wolves at the fold").
- **The call.** Each fight has a written call list, data in the encounter (research finding 16: an arrival schedule
  can be a written plan). The first two calls of every fight are small things of the act. Past the list's end, the
  dark sends what passes the works: by turns a thing that leaps walls and a thing that carries its own light, each
  30% stronger in every number than the one before. The next call is always shown at the rim of the light: "One more
  hour: a wolf."
- **The hand.** Three cards at the fight's start, at most eight. The draw pile does not reshuffle inside a fight.
- **The works.** What Wren has built. Each stands for the fight and acts at the start of every night hour.
- **The stock.** The hand at dusk.

### 3.2 The day

Each hour, Wren does one of these:

- **Work** a card from her hand. Only a card that builds or draws can be worked. A tool, a guard or a pail has no
  target by day: nothing stands in the light.
- **Let go** of a card: it leaves the hand for this fight.
- **Dig** the seam, if the fight has one: one block to the pack at once.
- **Listen**: do nothing but take the hour's card.

Then the hour is paid: the call comes to the edge, and she draws one card. Nothing acts by day. **Cover** ends the
day and costs no hour.

### 3.3 Dusk

Wren covers the splinter when she chooses. Nothing forces it, and nothing counts down to it. The front two things at
the edge step in and show their intents. The stock is fixed: no card is drawn by night except by a card's own text.

### 3.4 The night

Each hour, in this order:

1. **The works act.** Walls set their guard: they take hits aimed at Wren, up to their height, this hour. Props settle
   (each grows heavier). Lights hold the most dangerous things they can: a held thing does not act this hour, and it
   takes double damage from tools and swings. The act's noise comes up the tunnel around the second hour (3.6).
2. **Wren does one thing.** Play a card from the stock; swing her pick (3 times her edge's tier, at one thing); or
   knock out a prop (the roof comes down on everything in the light for the prop's weight).
3. **The things in the light act** on their shown intents. Held things do not.
4. **Two more step in** from the edge and show their intents. They act next hour (L117).

The night ends when the edge is empty and nothing is left in the light: the dark goes quiet. Health carries to the
next fight (L7).

### 3.5 The works: what is built in a fight

The story names the built things of a fight (story section 13). Each is a card that is worked by day (an hour) or, at
the price of the night hour's one action, played by night.

| Thing | Keld makes it from | What it does each night hour | Note |
|---|---|---|---|
| **Drystone wall** | slate or salt-block | takes hits aimed at Wren up to its height (5; 8 forged) | Never targeted, never worn: a guard that stands. Things that leap (gaunt wolves, salt-eels, the heat-hungry) pass it. |
| **Lampstone** | lampstone | holds the most dangerous thing it can reach (an elite counts two lights, a boss three): that thing does not act and takes double damage | Things that carry their own light (Noonmen, the stair watch, cage-tenders) cannot be held. |
| **Whetstone** | slate or quartz | every tool and every swing strikes once more | Two whetstones, three strikes. |
| **Prop** | slate | settles: 6 heavier each hour | Wren's hour: knock it out, and the roof falls on everything in the light for its weight. |
| **Pail of daylight** | taken from Stowe's people, never made | played by night: everything in the light is held this hour and the next | Spent. *The Dropped Pail* and the Noonmen give it. |
| **The Fold Wall** (Stone's spike) | slate | a wall of 8; for the rest of the fight every wall grows 2 each hour, and whatever hits a wall takes what the wall took | |
| **Lampstone Cairn** (Light's spike) | lampstone | for the rest of the fight every light holds twice as much, and a held thing takes triple | |

A held thing in Act 1 or Act 3 is also read: its intent shows. Outside the lights in those two acts, intents are
hidden (story 5.3; engine: the per-enemy `hideIntents` path). The simulation runs one light rule in every act (hold
and double damage) and shows every intent; the per-act reading is content for A4.

### 3.6 The seam and the noise (the risk module)

- **The seam** is the fight's optional objective, and it always pays: each block dug is one material in the pack at
  once (bluesilver, slate, lampstone, salt-iron or roots-metal, by the place). Digging costs an hour like any work, and
  a seam holds two or three blocks.
- **The noise** is the risk module, `noise`. It keeps one count an act: the cells Wren opened in the layer (a vein's
  cell louder than plain ground, story 6.1) and the seam blocks dug in fights. It bills in later fights only. Around
  the second hour of each night (a coin between the second and the third, as the chassis's waves come), told the hour
  before by grit falling in the tunnel behind her, it brings things of the act into the light, more for more noise. It
  starts again at nothing at each seam between acts. It shows no number.
- **L62 by structure.** `noise` adds arrivals through the chassis's waves, at a later turn's start. It writes none of
  the defining module's state (its phase, its call cursor, its works, its hours), and it takes back nothing dug, built
  or drawn.

### 3.7 What is made from what was found

Keld's forge, at the house between fights (story 6.2), makes what was dug into cards. A making costs one block of the
material the thing is made from, and the result shows before it is taken (L118). There is no recipe and no list of
parts filled by matching cards (LN3).

| Dug | Keld makes | In a fight |
|---|---|---|
| Ore (bluesilver, salt-iron, roots-metal) | edges (picks, chisels, blades), and the tier of Wren's edge | tools played by night; the swing's tier |
| Lampstone | lights: lampstone, and the Cairn | works that hold |
| Slate, salt-block | walls, props, whetstones, and the Fold Wall | works that guard, fall and sharpen |

**The ladder.** Wren's edge has a tier that multiplies every tool and every swing: her first pick 1, bluesilver 1.5,
salt-iron 2, roots-metal 5. A tier step costs two ore of the new tier. Roots-metal is found only in the Roots, so the
last tier's jump is the spike, with its reason in the story (story 5.3; research finding 11).

**What makes rests scarce.** Food. A rest at the bunk costs one bread from the pack. Bread comes from pool pieces'
optional steps and from some fights' rewards. There is no count of rests.

**What each thing raised on the house does** (story 6.2):

| Raised | Does |
|---|---|
| The lampstone lantern | the rim shows the next two calls, not one; and the layer shows one more ring of cells |
| The larder | a rest restores more, and bread keeps |
| The workbench | Keld makes two things a visit |
| Tansy's shelves | one more offer at her counter |

### 3.8 The pieces of the morning at the last fight

Each piece takes one thing off Stowe's side (story 7.4), in this mechanic's terms:

| Piece | What it takes off |
|---|---|
| dew | the cage-tenders stop mending him: their mend intents become waits |
| song | the household does not come: their entries leave Stowe's call list, so his fight's day is cheaper |
| colour | his moves show in the glare: his intents are read without a light |
| warmth | one blow, once: his largest hit is taken by the stone in wool |

The pin is why the fight can end, as the story has it.

## 4. A whole fight, hour by hour

*Rime in the Vein*, Act 1, the Fell, played by the simulation's searching player (seed 2: `python3 sim.py --trace 4
act1 2`). Every number is the simulation's.

**The fight.** "A vein of bluesilver, furred with rime. Your pick rings on it." Two risen stones wait at the edge (24
health each; a stone rises one hour and slams for 11 the next). The seam holds three blocks of bluesilver. Wren has
dug enough of the layer for the act's noise to be 2. She has 70 health, a bluesilver edge (tier 1.5) and a deck of
fifteen. Her hand: Set a Prop, Read the Strata, Pick Strike.

**The day.**

| Hour | The rim showed | Wren | She drew | Hand | Comes to the edge |
|---|---|---|---|---|---|
| 1 | a wolf pup | works **Set a Prop**: a slate post under the roof | Pick Strike | 3 | the pup (edge: 2 stones, pup) |
| 2 | a wolf pup | works **Read the Strata**: draws two | Cleave, Pick Strike, Set Lampstone | 5 | the second pup |
| 3 | a risen stone | **digs**: a block of bluesilver to the pack | Twin Chisel | 6 | the stone |
| 4 | a wolf | **digs**: a second block | Brace+ | 7 | the wolf |
| 5 | a risen stone | works **Set Lampstone** | Brace | 7 | the stone |

She leaves the third block in the seam. The rim now shows a bear. She covers the splinter.

**Dusk.** Her stock is seven cards: three Pick Strikes, Cleave, Twin Chisel, Brace+ and Brace. Her works are one prop
and one lampstone. Seven things wait at the edge. The two risen stones step in, both rising.

**The night.**

| Hour | In the light (held marked *) | Wren | Then |
|---|---|---|---|
| 1 | *stone 24, stone 24 | **Pick Strike** on the held stone: 12, doubled in the light, 24 | It falls. The other rises. Two pups step in. Wren 70. |
| 2 | *stone 24 (slam 11), pup 7, pup 7; and the noise: stone 24, stone 24 | **Cleave**: 8 to each, 16 to the held one | Both pups fall. The held stone is at 8, the noise's two at 16. Nothing lands. A risen stone and the wolf step in. |
| 3 | stone 8, *stone 16 (slam 11), stone 16 (slam 11), stone 24, wolf 12 | **knocks out the prop**, settled three hours: 18 on everything | Four fall. One stone is left at 6. The last risen stone steps in. |
| 4 | *stone 6 (slam 11), stone 24 | **Pick Strike** on the held stone | It falls. The other rises. |
| 5 | *stone 24 (slam 11) | **Pick Strike**, doubled | It falls. The edge is empty. |

**The end.** Won with 70 of 70 health after a five-hour day and a five-hour night. Two blocks of bluesilver go home
to Keld, and the act's noise rises by two, to be billed in the fights after this one.

**The same fight on another shuffle** (seed 1). Her first cards held no light and no prop. The searching player
uncovered for two hours, built one wall, dug one block and covered with four cards. The stones came in unheld and
slammed every other hour, and she won with 30 of 70. The dusk call follows what the day has drawn.

## 5. Engine size

From `docs/yard/delve/research/engine-costs.md` section 3, row by row, assuming the mechanic contract (X4).

| Part | The row it is | Size |
|---|---|---|
| Day and night, cover as an action, statics by phase, a hook at dusk | "A clock inside a fight with phases": a phase that changes rules, driven by the player's action and never by a turn number | M |
| The call list, the edge, two stepping in an hour, the tail of passers | "Waves of enemies arriving on a schedule": the waiting arrival, the tell and the way in exist (rules 176 to 182); a schedule made by rule is new | S to M |
| The works | Habits (cards that stay in play with triggers and statics). A wall is a Block that refreshes each hour to its height, never a structure with health or a target, so the M-to-L "structures" row is not needed | S to M |
| The hold, double damage, and the reading in Acts 1 and 3 | "Light that hides intents": the per-enemy hidden path, plus one status (held) | S to M |
| One play a turn, the hand kept, one draw a day hour, none by night, no reshuffle in a fight | Piles and draw (general), with statics on the draw rule. No energy: the card face carries no cost seal | S |
| The seam and the pack | "A resource gathered in a fight, carried out" (the forge needs the pack anyway) | M, shared with the forge |
| `noise` | a count an act and the wave it adds; the run layer that feeds it is T2's (L) | S to M |

**Total for the defining module: M.** No grid, no new stage, no structure health and no new hidden pick.

**What the search bots meet.** The searching player's legal actions a decision: by day median 7 and p90 9; by night
median 4 and p90 12, at most 39 (a full hand against a full room). Today's first game runs median 6 and p90 13 plays at
the root (engine finding 10). So the width of a decision stays near today's. The cost is depth, not width: a day
decision is worth what it does to the whole night, and T2's one-turn leaf cannot see that. The simulation shows it. The
same searching player without the dial lookahead (each day action valued by plain greedy rollouts) covered sooner and
won less in Act 1: a mean day of 1.7 hours against 2.9, 72% of fights won against 79%, and the Great Tor 8% against 38%
(40 shuffles a pair). So the module's `features` must price the edge's weight, the works' yield per hour, the stock and
the night's expected length for the leaf, as `drunkCost` prices Drunk's later turns (engine R41). That is A2's first
behaviour test: the pilot covers when covering is plainly right, and not before.

## 6. Growth systems that multiply

| System | What grows | Where | What it multiplies |
|---|---|---|---|
| **The ladder** | the edge's tier: 1, 1.5, 2, then roots-metal's 5 | between fights, at Keld's forge, from ore dug | every tool and every swing |
| **The works** | what is built in a fight: walls, lights, whetstones, props | inside a fight, by day | whetstones add strikes to every tool and swing at the ladder's tier; walls, lights and props act every night hour, so each is worth its yield times the night's length |
| **The reach** | how many cards reach the night: the hand's cap, draws, the lantern's longer sight, keepsakes | the deck, the house, keepsakes | the card-hours of the night, each at the ladder's tier and the works' strikes |

Keepsakes and the house feed all three. **Measured** (`night_damage` in `sim.py`): over an eight-hour night against
one thing too big to kill, three tool cards at the first pick's tier with no whetstone deal 54. The top tier alone
gives 270 (x5.0), two whetstones alone 150 (x2.8), seven cards alone 83 (x1.5). All three give 1,125 (x20.8): the
product of the three (5.0 x 2.8 x 1.5 = 21). The works also multiply with the day itself: a longer day builds more
and buys a longer night for each built thing to act in. That is a compounding payoff with its own steep cost, the
crowd it calls (P1), and it is the genre's snowball (L133).

## 7. Archetypes and their spikes

Each archetype stands in its own place on the dusk dial. The searching player's mean day in Acts 2 and 3: Edge 3.3
hours, Light 4.7, Stone 5.6 (480 fights each); its mean night: Edge 5.4 hours, Light 10.8, Stone 14.1.

- **Edge: short days, sharp tools.** Few works, many tools and whetstones. It covers early and kills fast. **Spike: the
  roots-metal edge.** Forged once in Act 3, it multiplies every tool and every swing by 2.5 over salt-iron for the rest
  of the run, with no condition. Measured: the same Act 3 Edge deck at salt-iron and at roots-metal won 44% and 96% of
  the six Act 3 fights (120 a side).
- **Stone: long days, walls and props.** It builds the works and buys a long night for them. **Spike: the Fold Wall.**
  Once it is worked, every wall grows each hour and strikes back for what it takes, for the rest of the fight: the shape
  of a power that changes every turn after it. Measured: the Act 3 Stone deck won 58% with a Drystone Wall in its place
  and 85% with it (the card reached play in 76 of 120 fights). Its answer in the content and in the call list's
  tail: things that leap.
- **Light: middle days, holding.** It holds the worst things and doubles what it hits there. **Spike: the Lampstone
  Cairn.** Every light holds twice as much, and a held thing takes triple, for the rest of the fight. Measured: the Act
  3 Light deck won 66% with a lampstone in its place and 73% with it. The card reached play in 57 of 120 fights. It is
  the weakest of the three spikes (section 13). Its answer: things that carry their own light.

Edge's spike lives off the deck, and the other two live in it. That follows from the mechanic: a short day sees few
cards, so a spike that must be drawn often misses an Edge deck's night. A card spike for Edge was tried: Keld's Temper
(every swing strikes twice at double, for the rest of the fight). In the same Edge deck at salt-iron it raised wins from
44% to 53%, and it reached play in only 49 of 120 fights; the roots-metal edge raised them to 96%. It stays a rare, not
the spike.

## 8. The copy checks

- **Slay the Spire: "play cards for energy against shown intents" stays the main decision.** No. There is no energy,
  and the main decision is the dusk call. By night one card an hour comes from a stock that never refills.
- **Four Dollars: a rule completes a typed list by matching cards; every card is play-or-spend.** No rule completes a
  list. A card has one face: worked by day or played by night, it does the same thing. The forge takes material from
  the pack, not cards.
- **Backpack Hero: slots whose pieces act on their neighbours.** No slots, no neighbours, no reach by position.
- **The nearest shipped turns, read for their reasons.** Wildfrost's one card a turn: the night's count of actions is
  the same, but there are no counters and nothing counts down. Dome Keeper digs and then defends, and greed weighs the
  next wave: here each hour of greed is priced before it is paid, and the wave is fought with a hand that never
  refills. Thronefall's night starts when the player says: here each hour of day costs one more thing.
- **This yard's other game.** Four Dollars' defining mechanic is the case track. Nothing of it is here.

## 9. The built things and what is made, in the story's words

- **Built in a fight.** The drystone wall, lampstone, the whetstone and the prop are works (3.5). The pail of daylight
  is taken, never made, and is spent. Each reads as made from what was dug, because Keld made each card from a block
  (3.7).
- **Made from what was found.** Ore becomes edges and the ladder's tiers, lampstone becomes lights, slate and
  salt-block become walls, props and whetstones. The fight's seam feeds the pack at once.
- **The theme's verbs (LN4).** Dig: the layer between fights, and the seam in a fight. Craft: Keld's forge, and the
  whetstone by night. Build: the works by day, and one thing raised on the house each act. Survive the night: every
  fight's second half.

## 10. The rows

| Row | How Dusk holds it |
|---|---|
| LN2, LN19 | The turn is one card an hour, with no energy and no end-turn; the scarce thing is the hour before dark. |
| LN3 | No typed list, no matching, no play-or-spend card. |
| L75, no clock | Dusk is only the player's act. The call is a price shown before it is paid, not a countdown. The noise comes around an hour with a tell, as the chassis's waves come. Nothing on screen counts down. |
| L8, L117 | Intents are shown (outside the act's dark); a thing that steps in acts the hour after. |
| L62 | `noise` bills at a later turn's start, adds things only, and writes none of the defining module's state. |
| L76 | The day earns nothing by itself. The seam pays once a block, and it runs out. |
| L7 | A fight's health loss carries. A bad dusk call costs health; it ends the run only when the night it bought is far too big. |
| L125, BRIEF 5.10 | No safety cap. The hand's cap of eight has a job (the screen, and the draw pile's size). The 30-hour day and 60-hour night limits are the simulation's guards only. |
| P1, L133 | The long day compounds: more works, and a longer night for each to act in. Its cost is its own: the crowd it calls. |
| LN14 (3), (4), (5) | Building, making and light each have a rule in every fight (3.5, 3.7, section 2). |

## 11. The simulation

**What it is.** `sim.py` beside this draft's report: standard-library Python, one process. It plays sections 3.1 to
3.6 as written. It leaves out the per-act reading of intents (one light rule in every act, every intent shown), the
forge, the run layer (each fight's noise is set by hand), keepsakes and the house.

**The fights.** Twenty, across the three acts: eight in Act 1 (five ordinary, two elites, the Great Tor), six in Act 2
(four ordinary, the Salt Serpent, Maren), six in Act 3 (three ordinary, two elites, Stowe). Act 1 is played with a
starter deck of ten (the first three fights), a deck of fifteen at bluesilver (the next four), and that deck with a
pail and one more strike for the boss. Acts 2 and 3 are each played by all three archetype decks. That is 44
fight-deck pairs. The enemy kinds are the story's, with three placeholders for A4 to name: a wolf pup, an elver and a
sleepwalker, the small first calls of each act. Every number is a draft number.

**The players.** All three see the same shuffles: fight *i*, shuffle *k* is seed 1000*i* + *k*.

- **Random**: a legal action, uniformly.
- **Greedy**: by day works every card it can, digs every block, listens while it holds fewer than five, then covers;
  by night plays the best card for the hour by a fixed value (a kill, the thing's threat, the guard it needs).
- **Search**: flat Monte Carlo over every legal action, on eight re-drawn orders of the hidden deck. By day an action
  is valued at its best setting of the dusk dial (the action, then 0 to 4 more greedy hours, then cover); by night by
  greedy rollouts to the end.

**Population.** 20 fights, 44 fight-deck pairs. Random and greedy: 200 shuffles a pair (8,800 fights each).
Search: 40 shuffles a pair (1,760 fights), 8 rollouts an action. The dial: 13 dusk hours x 100 shuffles a pair, greedy
player (57,200 fights). The spikes: the six Act 3 fights x 20 shuffles, with and without, searching player. Seeds: fight
*i*, shuffle *k* is 1000*i* + *k* (the dial adds 50000, the spikes 90000). Draft numbers throughout; one process, 293
seconds, 2026-12-08.

**Results by player** (all 44 pairs):

| Player | Fights | Won | Health lost | Lost in wins | Day hours | Stock at dusk | Things at dusk | Night hours | Night p90 | Built | Dug a block | Stalled |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | 8,800 | 12% | 84.1 | 49.8 | 5.3 | 3.7 | 7.0 | 5.2 | 8 | 1.6 | 13% | 2 |
| greedy | 8,800 | 43% | 64.3 | 31.9 | 6.3 | 5.4 | 8.0 | 10.2 | 16 | 4.2 | 27% | 31 |
| search | 1,760 | 85% | 31.7 | 21.8 | 4.2 | 4.2 | 5.9 | 10.0 | 18 | 3.2 | 14% | 4 |

"Stalled" is a night that reached the simulation's 60-hour guard, counted as a loss.

**By deck, searching player:**

| Deck | Fights | Won | Health lost | Day hours | Night hours | Night p90 | Built | Stalled | Greedy won |
|---|---|---|---|---|---|---|---|---|---|
| starter (Act 1, three fights) | 120 | 97% | 20.2 | 1.6 | 10.7 | 16 | 1.4 | 0 | 62% |
| Act 1 deck (four fights) | 160 | 76% | 31.6 | 3.9 | 8.6 | 14 | 2.4 | 0 | 40% |
| Act 1 boss deck (the Great Tor) | 40 | 38% | 52.8 | 3.2 | 8.5 | 13 | 2.1 | 0 | 8% |
| Edge (Acts 2 and 3) | 480 | 92% | 37.8 | 3.3 | 5.4 | 9 | 1.5 | 0 | 60% |
| Light (Acts 2 and 3) | 480 | 78% | 33.8 | 4.7 | 10.8 | 17 | 3.6 | 0 | 37% |
| Stone (Acts 2 and 3) | 480 | 90% | 24.7 | 5.6 | 14.1 | 28 | 5.3 | 4 | 31% |

**By act, searching player:**

| Act | Fights | Won | Health lost | Day hours | Night hours | Night p90 |
|---|---|---|---|---|---|---|
| 1 | 320 | 79% | 30.0 | 2.9 | 9.3 | 15 |
| 2 | 720 | 90% | 27.3 | 4.4 | 9.2 | 16 |
| 3 | 720 | 83% | 36.9 | 4.6 | 11.0 | 22 |

**The dusk dial.** For every pair, the greedy player worked its day and was made to cover at hour 0, 1, ... 12, on
100 shuffles each. The score is 100 plus health left for a win (plus 4 a block dug); a loss scores below zero.
Every pair's best dusk hour lies inside the range: none at 0 and none at 12; the median is 5.
By deck: the starter fights 1 to 2; the Act 1 deck 4 to 6; Edge 1 to 9 (median 2.5); Light 2 to 8 (median 6.5); Stone
2 to 10 (median 6). A median of 2 dusk hours scores within 10% of the best, and 3 or more do in 20 of the 44 pairs;
within 10 points (about 10 health), a median of 3. That is narrower than Incan Gold's wide window (research finding
10): a call two hours off often costs the fight. Each pair's curve, in score and in wins, is `window` in
`results.json`.

**The spikes** (searching player, the six Act 3 fights, 20 shuffles each, with and without):

| Spike | Won without | Won with | Health lost, without and with |
|---|---|---|---|
| Edge: the roots-metal edge (against salt-iron) | 44% | 96% | 68.9, 40.4 |
| Stone: the Fold Wall (against a Drystone Wall) | 58% | 85% | 58.9, 32.3 |
| Light: the Lampstone Cairn (against a lampstone) | 66% | 73% | 44.1, 36.7 |
| Tried for Edge: Keld's Temper (against a Pick Strike+, both at salt-iron) | 44% | 53% | 68.9, 66.1 |

**What the numbers say.** 

- **The mechanic rewards play, and most of the gap is the dusk call.** Greedy works every card it holds and digs
  every block. With Stone, whose cards are nearly all works, it stays uncovered 10.2 hours and wins 31%; the searching
  player covers at 5.6 and wins 90%.
- **The day is used in every act, and each archetype sits in its own place on the dial** (Edge short, Stone long).
- **Every archetype is worth building at the searching player's level** (Edge 92%, Stone 90%, Light 78%). Light is
  the weakest, and its spike the weakest.
- **Bosses at draft numbers are too hard for some decks**: the Great Tor 38%; Maren 35% for Edge and 40% for Light
  (82% for Stone); Stowe 42% for Light (85% and 93% for the others).
- **Nights** average 10 hours, one play each (p90 18). Stone's run long (p90 28).
- **Stalls**: 4 of 1,760 searching fights and 31 of 8,800 greedy ones, all with the Act 3 Stone deck, most against
  Stowe's Steward (2 and 24), who mends 20 every third hour. A mender that outpaces a low-damage deck holds the night
  open (section 13).
- **What the simulation changed in the design.** Three rules come from its failures. With a hand of five at the start
  and full-strength first calls, the best dusk on every starter fight was hour 0: the day was dead in Act 1, so the hand
  starts at three and each fight's first two calls are small. With the list's tail repeating the same list 30% stronger
  in health only, Stone's and Light's best dusk sat at the measure's 12-hour edge in 8 of 24 pairs: long days were safe,
  so past the list the dark sends what passes the works, stronger in every number. And a searching player without the
  dial lookahead underused the day (section 5).

## 12. The module, against the contract (DESIGN 6.1)

Two modules: `dusk` (role `defining`) and `noise` (role `risk`). `secondWay: false`: a fight is finished by stopping
what comes in, and nothing in `dusk` ends a fight by itself.

| Contract part | `dusk` |
|---|---|
| `init` | phase `uncovered` (the day; `covered` is the night: the phases are named for the splinter, and no identifier carries the title or the hook, LN12); the call cursor at the list's head; no works; hours 0; three cards dealt |
| `legal` | by day: work (a card that builds or draws), let go, dig (if a seam is left), listen (if a card can be drawn), cover; by night: the chassis's plays (one a turn), the swing, knock out a prop |
| `apply` | by day: the action, then the hour (the call to the edge as a waiting arrival, one draw); cover: the phase turns and two step in |
| `hooks` | at a night turn's start: walls refresh, props settle, lights hold; at its end: two step in. One play ends the turn |
| `won` | the chassis's cleared room, with the edge empty |
| `progress` | by night, the share of called things stopped; by day, the works built |
| `vocabulary` | hour, uncover, cover, dusk, the edge, the call, the works, wall, lampstone, whetstone, prop, hold, swing, listen |
| `observe` | the phase; the next call (two with the lantern); the edge in order; the works and what each does this hour; who is held |
| `narrate` | "One more hour calls a wolf." "She covers the splinter." "The lampstone holds the stone." "The roof comes down." |
| `features` | the edge's weight; the works' yield per night hour; the stock's value; the night's expected length; the next call's weight |
| `frameTags` | day or night: the stage's grade, the ring of daylight, then the act's dark |

| Contract part | `noise` |
|---|---|
| State | one count an act, reset at each seam between acts |
| `hooks` | at a night's second or third turn's start (a coin), with a tell the turn before: adds the act's things as a chassis wave, more for more noise |
| Writes | chassis waves only. Never `dusk`'s phase, cursor, works or hours; never the pack, the deck or health directly |

`plan.ts` (T4 writes it): archetypes Edge, Stone and Light; growth systems the ladder, the works and the reach; the
mechanic `dusk` and the risk `noise`; promises "the next call shows before its hour is paid", "nothing forces dusk",
"no card is drawn by night but by its own text", "a held thing does not act", "the noise never takes back what was
dug".

**On screen.** The side-view row holds it: Wren at the left with the works stacked in blocks in front of her, the
light's rim, the things in the light, and past the rim the edge in the dark, printed in the unread ink with a moonlight
rim, as the style packet already draws a figure past the light. The call is a stamp at the rim. Cover is the one
control. The stock is the hand along the bottom. There is no energy seal, no end-turn and no cost seal on a card. Fork
K29: the row works, and nothing needs a board.

## 13. Open

Worst first.

1. **Light is the weakest archetype**: 78% for the searching player against 90% and 92%. Its spike is the weakest
   (+7 points; the Cairn reaches play in fewer than half the fights), and the Act 2 and Act 3 bosses nearly counter it
   (Maren 40%, Stowe 42%), whose fights hold many things that carry their own light. A3 and A4: a stronger
   Cairn, or fewer lit things at the bosses.
2. **Bosses at draft numbers**: the Great Tor 38%, Maren 35% for Edge, Stowe 42% for Light. A4 sizes them.
3. **The pilot must price the night to use the day** (section 5). Without the dial lookahead the searching player won
   the Great Tor 8% of the time instead of 38%. A2's first behaviour test.
4. **Stalls.** A thing that mends faster than a deck's swing can hold a night open (31 of 8,800 greedy fights, 4 of
   1,760 searching). No clock may end it (L75), so the content must not allow it: a lint for A4 (no thing mends more an
   hour than the act's swing deals at the act's first tier) and the true-loop gate.
5. **The dial is narrow**: a median of 2 dusk hours within 10% of the best. T5 measures the share of close dusk
   choices (research finding 10). A4 can widen it with smaller, more even calls.
6. **Defensive nights run long**: Stone's p90 is 28 night hours, one play each. T5 reads whether it feels slow.
7. **The per-act reading of intents** (Acts 1 and 3) is not simulated.
8. **"Whetstone" is on the list "Belongs to one game"** (a Backpack Battles item that sharpens the weapons beside
   it, near this one's job). The story chose it as a plain word, and this draft keeps the story's word. If the synthesis
   changes it: "hone".
9. **The search probe** (`engine/probe-search.ts`) is not run on Dusk: there is no pack yet (T4).
