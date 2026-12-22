# The Light: draft-4

Stage T3 (mechanic) of `pelagic`, round 1, the draft `draft-4`, written blind on 2026-12-19. It builds on the story
(`docs/yard/pelagic/story/synthesis.md`), the kept look (T6, `docs/yard/pelagic/style/packet-lime-mat.md`), the
research (`docs/yard/pelagic/research/`, with `engine-costs.md` and the mana tables), the contract
(`docs/yard/harness/X4-contract.md`) and the owner's rows (`yard/runs/pelagic/late-notes.md`, LN2001 to LN2057). It
commits to one design.

The throwaway simulation that tests it is in this seat's scratch folder (`pnpm yard stage scratch T3 --game pelagic
--round r1 --part p0 --seat draft-4`): `sim.mjs` (the fight, the foes of every story case, the players, the run),
`readings.mjs` (every reading of section 17), `trace.mjs` (the example fight's trace) and the printouts under `out/`.
The probes between runs, and what each changed, are in this seat's notes, `run/notes/T3-r1p0-draft-4.md`.

## On one page

- **What a descent alone adds to Magic's turn (L17, LN2057a).** Down here only what stands in the light can fight,
  and the light gets less the deeper Maren goes, so her gang must bring its own.
- **What is scarce in a turn.** Places of light (section 1).
- **The turn is Magic's in its rules** (LN2003, LN2028): sources laid from the hand, mana in colours that empties,
  followers that stay, strikers and guards, damage on followers gone at the round's end, the hand kept. What is
  dropped, and why, is in section 3.
- **The defining module, `light`.** The pool of light holds the depth's own places (the Blue 3, the Sparks 2, the
  Bottom 1) and every place the gang makes. Only a follower in a place of light can strike or guard, and only a lit
  foe can be struck or shows its next act. A dark follower is safe and idle.
- **The risk module, `ink`.** Once a turn Maren can ink: every strike at her in the foes' turn is halved. The nth ink
  of a fight bills n at her next turn's start: her draw first, then 2 health for each past it (section 5).
- **Three routes,** each with a scaler on a count the player arranges: **School** (Glow: made light), **Fall**
  (Drift: falls in the dark), and **Shell** (Heat: Shell on followers). Fall and Shell
  clear the growth line (`routes.line`) with their partners on dev and confirm seeds, School on dev seeds only; none
  clears it alone or among random cards (17.3).
- **Growth systems that multiply** (L9): the gang (followers that stay), made light (how many may act), the counts
  (how hard each one acts), keepsakes, practise and the kit at the whale (section 9). Damage a turn is lit strikers
  times their attack: light raises the first factor, the counts the second.
- **The foe both ways** (LN2029): intent foes, lit or dark, built for every case; a deck foe for Carmine's pack,
  designed far enough for T5 to probe (section 4).
- **The engine.** Two modules (`light` M to L, `ink` S); three small core asks: the hand kept to a limit (S),
  offers weighted by colour (S), and a deck foe's hidden hand (S to M, only if T5 picks the deck foe). No core change
  for blocks: guards are named on the player's turn against shown strikes (section 15).
- **The simulation, in a line.** Over 100 runs a policy on dev seeds and the same count on confirm seeds, a
  searching player that drafts toward a route wins 84% (82% on confirm seeds) (School), 32% (29%) (Fall) and 32% (30%) (Shell), one that
  drafts by card alone 23% (30%), a greedy player 5% (6%) and a random one 0% (0%) (17.4).

## 1. What is scarce, in one sentence

What is scarce in a turn is light: only followers standing in a place of light can strike or guard, there are fewer
places the deeper the gang goes, and every place the gang makes for itself is mana that did not go to a bigger
follower.

In Magic every creature on the battlefield may attack and block, so a board grows as long as cards keep coming. Here
the board can grow past the light, and the followers past it wait at the rim. Mana is still spent and still scarce,
but what a turn's mana buys is decided by the light: a fourth follower in the Sparks does nothing until something
makes it a place. The simulation reads this: in the searching player's turns over the story's cases the gang holds
more followers than places in 66% (68% on confirm seeds) of turns (17.2).

## 2. The rules, as a player reads them

### 2.1 The parts

| Part | What it is | On the screen (the kept look) |
|---|---|---|
| Maren | The player; her health is the run's | Her figure behind the gang, her health on her plate |
| Follower | An animal that joins the gang and stays on the floor; attack and health; some carry a keyword | A figure on the lit floor, its plate under it, its attack in a roundel |
| Trick | One of Maren's moves or a gift of the depth; played and spent | A card in the hand |
| Source | What a depth gives: Glow, Drift or Heat; one laid a turn | A round mark at the left, in its colour |
| Mana | Beads of the colours the laid sources give, this turn only | Beads in the shell's cup at the right |
| A place of light | Where a follower may stand to strike or guard | A pool of light on the floor; the depth's own places drawn from above, made places drawn from the follower that makes them |
| Foe | A hunter of the depth, lit or dark | A figure on the right of the floor; lit, it shows its next act as a mark and a number; dark, it is eyes |

### 2.2 A turn

1. **The turn opens.** Followers that rested stand again. Ink's bill, if any, is paid (section 5). Maren draws one card
   (not on the first turn). Each laid source gives one bead of its colour.
2. **Main.** In any order: lay at most one source from the hand; play followers and tricks by paying their cost in
   beads (a coloured bead pays a coloured part or a plain part; a plain bead pays only a plain part).
3. **Who stands in the light.** The player sets who stands in the places of light, up to the number of places, and
   may change it until the turn ends. A follower that makes a place always stands in its own place. New followers
   join at the rim unless a place is free.
4. **Strikes and guards.** The player names, for each lit follower that has not rested:
   - a **strike** at a lit foe (not on the turn the follower joined): it hits the foe for its attack and the follower
     rests until Maren's next turn; or
   - a **guard** against one foe: when that foe strikes in its turn, the guard takes the hit in Maren's place and
     hits the foe back for its attack. A follower that struck this turn cannot guard. Two guards may meet one foe;
     the first takes the hit, both hit back.
   Strikes land as the turn ends, each drawn as a claw mark on its foe; guards are drawn as a curved line from the
   guard to its foe (the kept look).
5. **Ink, or not** (section 5).
6. **The turn ends.** Unspent beads empty. The hand stays, down to Maren's arms (8 cards; 7 after Auntie Glim takes an
   arm). The foes act, in order, as their marks said.
7. **The round ends.** Damage on followers is gone. Damage on foes stays.

A follower whose damage reaches its health falls (it goes to the spent pile, and comes back with it). A foe at 0 is
beaten. The fight is won when every foe is beaten (`secondWay: false`), and lost when Maren is at 0.

### 2.3 What a foe's act does

| Mark | Act | What it does |
|---|---|---|
| Claw and a number | Strike | Hits Maren for the number, unless a guard was named against this foe |
| Claw twice | Strike twice | Two strikes; one guard takes both |
| Teeth and a number, with a mark for strong or weak | Bite | Hits the strongest lit follower (most attack and health), or the weakest (least health left; of equals, the hardest hitter); with none lit, hits Maren |
| Threads | Sting | Hits every lit follower for the number |
| Open jaws and a number | Swallow | Takes a lit follower whose health left is the number or less; with none, hits Maren for twice it |
| Shield and a number | Guard | The first follower to strike it next turn takes the number back |
| A squid's flash | Call | Another of its kind joins the foes |
| Eyes closing | Lurk | It goes dark |
| Arrow up | Grow | Hits harder by the number from now on |
| Slime | Slime | The strongest lit follower cannot guard next turn |
| A stitch | Mend | Heals the number |

Every foe also has **Hunger**: each time its round of acts comes round, it hits 1 harder (the number on its plate).
It is what makes waiting dear (section 10). A foe's **Shell** takes that much off each hit it takes, and cracks by one
at each hit, so no foe is a wall that never falls (LN154).

### 2.4 The keywords (LN2011)

Each is a rule term: on a card it opens a popout, and the popout opens its wiki page.

| Keyword | Its popout |
|---|---|
| Glows | This follower makes a place of light, and stands in it |
| Lit / Dark | In a place of light, it can strike, guard, and be struck; in the dark it can do none of these |
| Rests | It struck this turn: its light is low, and it cannot guard until Maren's next turn |
| Guard | Named against a foe: takes that foe's strike for Maren and hits it back |
| Settles | Grows +1/+1 each time something of the gang falls in the dark, while it stands in the dark |
| Drifts | At Maren's next turn, if it is in the dark, it falls (a fall in the dark) |
| Shell N | Takes N off each hit; a foe's Shell cracks by one at each hit |
| Ink | Maren's dark: strikes at her this foes' turn are halved; the next turn opens with a bill |
| Hunger | Each time a foe's round of acts comes round, it hits 1 harder |

### 2.5 An example fight, turn by turn

Act 2, the Sparks (two places from above). The case *Dragonfish*: a dragonfish (10 health; Bite 2 weak, Strike 4,
Lurk) and a little lamp (8 health; Bite 2 strong, Strike 3, Lurk), both dark. Maren has 44 health and the *Glass
Bottle* (+1 place). Her deck: the starter's six spells, *Lanternfish*, *Hatchetfish*, *Sudden Glow*, *Bright Shoal*,
*Salp Chain*, *Brittle Star*, *Look Again*, and the button's "9 sources: 6 of Glow, 3 of Drift". Her opening hand:
*Brittle Star*, *Lanternfish*, *Rock Moray*, *Long Arm*, a Glow source and two Drift sources. The numbers are the
simulation's (its calibration), and the simulation's own trace of this fight is `out/trace.txt` in the seat's folder.

| Turn | Maren's turn | The foes' turn | After |
|---|---|---|---|
| 1 | Lays the Glow source; plays *Lanternfish* (it Glows). Places: 2 + the bottle + the lanternfish = 4; Bosun, Whisk and the lanternfish stand lit. Both foes are eyes in the dark: nothing can strike them and their acts are hidden. She names guards against the dark: Bosun against the dragonfish, Whisk against the lamp | Neither strikes, so the guards wait. The dragonfish bites the weakest lit follower: Whisk (2/1) falls, felled by a foe (*Bring everyone through* is gone). The lamp bites the strongest: Bosun takes 2. Each attack lights its foe | Both lit: the dragonfish shows Strike 4, the lamp Strike 3 |
| 2 | Draws; lays a Drift source; plays *Rock Moray* (it joins tired: it may guard, not strike). Bosun and the lanternfish strike the dragonfish for 1 each (10 to 8) and rest, so neither can guard. Moray would die guarding a 3. She inks | Both strikes come at her halved: 2 and 1. Maren 44 to 41 | Both shown: Lurk next. One ink: next turn's draw is owed |
| 3 | The bill: no draw. Lays the second Drift source; plays *Brittle Star* and keeps it dark (it sheds in the dark); *Long Arm* hits the dragonfish for 2 (8 to 6); Bosun, the lanternfish and Moray strike it (6 to 3) | Both Lurk: they go dark. Their round has come round: each hits 1 harder now (Hunger) | Two dark foes |
| 4 | Draws *Sudden Glow* and plays it: +1 place this turn, and both foes are lit through her next turn: the dragonfish shows Bite 3 weak, the lamp Bite 3 strong. The Brittle Star sheds an arm (a 0/1 that Drifts). Bosun, the lanternfish and Moray strike the dragonfish (3 to 0): beaten | The lamp bites the strongest lit: Bosun takes 3 and stands | The lamp shows Strike 4 |
| 5 | The arm drifts off: one fall in the dark. The Brittle Star sheds another. Draws *Bright Shoal* and plays it: 1/2 and +3 attack for each made place past the first; the bottle and the lanternfish make two, so it is a 4/2, tired. Bosun, the lanternfish and Moray strike the lamp (8 to 5). Nobody is left to guard, and she does not ink twice | The lamp strikes her for 4: 41 to 37 | The lamp shows Lurk |
| 6 | The second arm drifts off (two falls in the dark). The Bright Shoal strikes for 4, Bosun, the lanternfish and Moray for 1 each: the lamp (5) is beaten | | Won on turn 6. Lost 7 health. Four followers in the light at the win: *Win in a crowd* |

What the fight showed: the light decided who could act from the first turn; the dark foes' acts were hidden until
their own attacks or *Sudden Glow* lit them, and a guard set against the dark was the answer before that; the ink
bought a turn at the price of a card; the made places paid twice, as places and through *Bright Shoal*.

## 3. How much of Magic's fight is kept, and why (LN2028, LN2057a)

| Magic's | Kept? | Why |
|---|---|---|
| Sources and spells in one deck, one source laid a turn | Kept | LN2028; the deck's curve and the button are the game's mana (section 13) |
| Mana in colours, that empties | Kept, three colours of Pelagic's own | LN2027; a coloured part paid only by its colour |
| Creatures that stay | Kept, as followers | LN2028; and they are what the light rations |
| Summoning sickness | Kept as "joins tired": no strike on the turn it joins, guard allowed | A Magic player expects it; it slows the first turns so a board is built, not dropped |
| Attackers and blockers, damage both ways, damage gone at the round's end | Kept as strikes and guards | LN2028. Guards are named on the player's turn against shown strikes (K4a): blocks inside the foe's turn cost core L (engine-costs K4b), and a shown strike lets the screen draw the block line before it lands (LN2057c) |
| Tapping to attack | Kept as resting | A striker cannot guard: Magic's attack-or-block choice, drawn as a low light, never the tap symbol (owned-11) |
| The hand kept, a hand size at the end of the turn | Kept: 8, Maren's arms; 7 after Glim | LN2057a bars a hand thrown away; the story's lost arm costs her a card of hand (synthesis 14, to T3) |
| Instants, the stack, priority | Dropped | Core L and client L (K5); LN2028 keeps them only if the screen can make them plain. The armed answer is Ink, set on her turn and working in theirs (K5's module M) |
| An opponent with a life total and a deck | Forked (LN2029): intent foes built; a deck foe for the pack designed for T5 (section 4) | A run fights many hunters, most of which are animals, not players |
| Attacks at the opponent's face | Changed: a strike picks a lit foe | Many foes on one floor; the light decides which can be picked |
| Mulligans | Dropped: the opening hand of 7 holds 2 to 4 sources (`init` orders the draw pile; Q-mana-7) | The contract lets `init` order the pile, never change it |
| 20 life a game | Dropped: Maren's health is the run's (60) | The reference's reason: a fight's cost carries |
| Decking out | Dropped: an empty draw pile takes the spent pile back | A roguelike's long fights; fallen followers come back with it |

Nothing of Magic's own is taken: no step names, symbols, colour words, keyword words or card titles (LN2026, owned-1).
"Strike", "guard", "rest", "follower", "trick" and "source" are the game's words.

## 4. The foe, both ways (LN2029)

### 4.1 Intent foes (built, and played by the simulation)

Each foe has a round of acts (section 2.3) and a family. A **lit** foe shows its next act. A **dark** foe shows only
its eyes: its act is hidden, it cannot be struck, and tricks that aim cannot pick it. A foe that strikes, bites,
stings or swallows lights itself (it flashes before it strikes, as the story says) and stays lit through Maren's next
turn; a Lurk takes it dark again.

**Hidden intent, and its visible answer (B5.23-hidden).** Intents are hidden only for a dark foe, and every hidden
foe has three answers the player sees on screen:

1. Its own attack lights it: after one round its next act is shown.
2. Light tricks light every foe (*Sudden Glow*, *Squirt*, *Glim's Lure* on the first turn).
3. A guard may be named against a dark foe: it waits for whatever comes. The sim's players set guards against a dark
   foe's worst act.

The families play differently (L23, synthesis 6.2):

| Family | Lit or dark | How it fights | What beats it |
|---|---|---|---|
| Carmine's pack (squid) | Lit | Strike, Guard, Call: many small bodies | Many guards; Fall's fodder |
| Stingers (jellies, the Long One) | Lit | Sting every lit follower; the Long One mends | Few, big lit followers; Shell |
| Long teeth (barracudinas, snake mackerel) | Dark | Bite the strongest lit; lurk | Light tricks; dark followers are safe |
| Hunters with lights (lampfish, viper, dragonfish, the red light) | Dark | Bite; lurk; strike | Glow: light shows them |
| Big mouths (gulper eel, fangtooth) | Dark or lit | Swallow small lit followers | Big followers, Shell |
| Scavengers (hagfish, rattails) | Lit | Grow and heal at each fall in the fight; Slime | Few falls; Glow or Shell |
| Shell and legs (isopods, hairy crabs, long legs) | Lit | Shell; strike; guard; the one that hasn't eaten heals at each fall | Big strikes (Vent Jet, Chimney Crab) |
| The giant (the long arms) | Dark | Arms hit harder by each made place of light | School's own counter: it punishes made light |

### 4.2 The bosses (LN74)

| Boss | Its rule | What the player must have learned |
|---|---|---|
| Broadbill (Act 1, the Blue) | Strike 8, Bite 6 strong, Strike twice 5, Grow 2; fast and lit | Guards: one guard takes both of a double strike |
| Auntie Glim (Act 2, the Sparks) | Her lure is the fight's light: two places, the canyon none. Swallow 3 and 4, Strike 9, Grow 2. Fought without Whisk, who is in her mouth | Small lit followers are food: stand big ones in her light, or make light of your own |
| Carmine (Act 3, the Bottom) | A ring of two squid stands with him; each that falls makes him hit 2 harder; he calls more. The kit stands on Maren's side (section 12) | Who comes to the whale; strike him, or the ring, knowing what each fall costs |

### 4.3 The deck foe (designed for T5's probe)

Where the story's foe is a gang like Maren's, the fork's other branch fits: **Carmine's pack fights as a rival gang**
(the cases *Stragglers*, *Carmine's Pack*, *The Pack Again*, *Cold Squid*, *The Pack in the Dark*, *Frozen Squid*,
*The Pack, Freezing*, and Carmine's own fight). The rest stay intent foes: an eel does not hold a hand.

| Part | The deck foe |
|---|---|
| Its deck | 16 cards: 8 squid followers (1/1 to 3/3), 4 pack tricks (*Close In*: +1 attack to each squid; *Red Flash*: one Maren follower cannot guard; *Ink Back*: its squid go dark this turn; *Call the Pack*: two 1/1 squid) and 4 *More of Us* (draw two) |
| Its mana | No sources: it has as many beads as the turn's number, at most 5, so it never stalls on mana (the reason: a computer's mana trouble reads as luck, not play) |
| Its hand | Hidden: a count on its plate; its next follower shown a turn early as a red flash in the dark (a mixed foe, foe-13: showing the next play is free) |
| Its squid | Stand in the same light as Maren's followers would: the pack hunts in the dark, so a dark squid strikes only from its next turn, and is lit once it has struck |
| Its play | Plays its dearest follower, then tricks that change a strike's outcome; strikes with every squid whose strike lands unguarded or kills; guards Maren's biggest striker |
| Engine | K6: core S to M (a hidden hand the search must not read), module L, sim M, client M |

**Which is built.** The intent foe, for every case now: it is K7's module M against K6's L, every case of the story is
written as one already, and the sim's players read it plainly. The deck foe is a T5 probe: one arm that plays the
pack's cases with it, read against the same cases as intents. The reason to probe it at all: the pack is the story's
villain's own gang, and a gang against a gang is the one place the reference's shown intents may read as less than
Magic.

## 5. Ink: the risk module (B1.4-risk-relics, LN180, L62)

- **The power.** Once a turn, before ending it, Maren may ink. Every strike at Maren in the foes' turn that follows is
  halved (rounded down); bites, stings and swallows are not. It is the safe wait: a turn spent in her own dark.
- **The bill.** The nth ink of a fight bills n at her next turn's start: the first unit is her draw, and each unit
  past it is 2 of her health. So the first ink costs a card, the second a card and 2 health, the third a card and 4,
  the sixth a card and 10 (17.5): the longer she hides, the dearer each turn of it (LN180).
- **The relics on it (B1.4).** *Ink Sac*: the first ink of each fight bills nothing. *Squirt*: an ink lights every foe
  and deals 1 to each.
- **What it writes.** Only its own state, `{ inks, inkedThisTurn }`. It hears the turn's payload (`turnEnd`'s
  `payload`, the ink flag) and halves through its own `beforeBlock`; the bill lands through chassis paths, its `draw`
  member (the skipped draw) and a hit flagged `ink` that its `beforeBlock` passes past Block. It never writes the
  light's state (L62); section 14 lists it member by member.
- **Is it worth taking?** Ink changes the searching player's runs from 11% (11% on confirm seeds) won without it to 23% (30%) with it
  (same seeds; 17.4), at about one (0.97 and 1.01) inks a fight.

## 6. The counts on screen (LN172, LN174, LN180)

| Count | What raises it | What spends it | What it does | What a player would say |
|---|---|---|---|---|
| Places of light | The depth (3, 2, 1); Glows followers; light tricks; keepsakes | Followers standing in them | How many followers may strike or guard | "Two places down here, and my lanterns make two more." |
| Mana (beads, by colour) | Sources laid | Paying costs | What can be played this turn; empties at its end | "Two Glow and a Heat to spend." |
| Sources laid | One a turn from the hand | Nothing | Next turn's beads | "Four sources out, one of each and a spare Glow." |
| Fallen in the dark (the fight's) | Drifters, sacrifices, Brittle Star's arms | Nothing; Fall's payoffs read it | Settles followers grow; *Everything Falls* hits by it | "Six have fallen in the dark; my sea pigs are 7/8." |
| Shell (each follower's, each foe's) | Heat followers, *Pull In Tight*, the mussel, *Hot Stone* | *Vent Jet* spends it; a foe's cracks by one a hit | Takes that much off each hit; *Chimney Crab* strikes with it | "My crab has 4 Shell: hits bounce and it strikes for 10." |
| Inks this fight | Ink | Nothing (resets each fight) | The next ink's bill | "I've inked twice; the next costs my draw and 4 health." |
| Hunger (each foe's) | Its round coming round | Nothing | The foe hits that much harder | "The squid has gone round twice; it hits 2 harder now." |
| Health (Maren) | Rest, the bone worm, between acts | Hits, ink's bill | The run ends at 0 | |
| Hand (cards held, of 8 or 7) | The draw, *Look Again* | Playing | What she can do next | "I've a full eight arms of cards." |
| Catch | Fights (more for harder ones) | The cleaners | Buying | |

**Two counts never one job (LN174).** Light says who may act; mana says what may be played; Shell says how much a hit
takes off; Fallen in the dark says how big the settlers grow; inks price the safe wait; Hunger prices the slow fight.
The nearest pair is a guard and Shell: a guard decides who takes a strike, Shell how much of any hit is felt.

**The safe wait costs more the longer it is held (LN180).** Three states are safe: a follower in the dark (no foe can
reach it), Ink (strikes halved), and a gang that only guards. Each costs more the longer it lasts: a dark follower does
nothing while every foe's Hunger rises each round; the nth ink bills n; guarding without striking lets Hunger, Grow
and Mend outrun the gang. The simulation's waiting player (17.5) loses more health and more runs than the one that
strikes.

## 7. Cards: the core mechanics and their share (LN177, LN2013)

The pool planned for T4 holds 96 cards: 28 of each colour, 6 joiners (two for each pair, LN2014) and 6 plain. The
cards named here are the simulation's; T4 fills each colour to 28 with more cards of the same roles, to the counts
below. The
three core mechanics are made light (School), falls in the dark (Fall) and Shell (Shell). Each has makers of more than
one shape, among them commons, and payers, multipliers, converters and cash-ins.

| Mechanic | Makers (shape; rarity) | Payer | Multiplier | Converter | Cash-in |
|---|---|---|---|---|---|
| Made light | *Lanternfish* 1/1 Glows (follower; common), *Hatchetfish* 1/2 Glows, no swallow takes it (follower; common), *Sudden Glow* +1 place this turn and every foe lit (trick; common), *Firefly Squid* two 1/1 Glows (tokens; uncommon), *Comb Jelly* 2/3 Glows 2 (uncommon), *Lantern Shark* 3/3 Glows (uncommon), *Glass Bottle* (keepsake) | *Bright Shoal* 1/2: +3 attack for each made place past the first (uncommon) | *A Shaft of Sun*: doubles the places this turn (rare) | *Shoal Leader* 2/3: each other lit follower +1 attack (rare) | *Shine In Their Eyes*: 3 damage for each made place past the first (uncommon) |
| Falls in the dark | *Salp Chain*: three 0/1 Drifts (tokens; common), *Brittle Star* 1/1: in the dark, sheds a 0/1 arm that Drifts each turn (follower engine; common), *Down It Goes*: a follower of yours falls, draw 2 (trick; uncommon), *Net Float* (keepsake: a net fish that Drifts) | *Sea Cucumber* 0/3 and *Sea Pig* 1/2 Settle (commons) | *Heavy Fall*: a settler's growth doubles (uncommon); *Silt Bed* (keepsake: settlers grow twice) | *Amphipods*: a 1/1 for each fall, to 3 (uncommon); *Bone Worm* 1/3: Maren heals 1 at each fall (uncommon) | *Everything Falls*: each foe takes the falls (rare); *Gulper* 2/2: +2/+2 for each fall as it joins (uncommon) |
| Shell | *Yeti Crab* 2/2 Shell 1, *Tube Worms* 0/4 Shell 1, scald 2 when guarding (followers; common), *Pull In Tight*: +3 Shell (trick; common), *Scaly Snail* 1/3 Shell 2 (uncommon), *Vent Mussel* 0/5 Shell 1: each turn +1 Shell to your strongest lit follower (engine; uncommon), *Hot Stone* (keepsake: Heat followers +1 Shell) | *Chimney Crab* 2/4: strikes with twice its Shell; +1 Shell when it guards (uncommon) | *Thick Shell*: a follower's Shell doubles (uncommon) | *Scalding Water*: each follower strikes with its Shell this turn (rare) | *Vent Jet*: a follower's Shell goes, 3 damage for each (uncommon) |

Every colour also holds plain cards (Glow: *Dangle* draws the next strike to a follower, *Look Again*; Drift: *Drift
Down* 2 damage and a draw if it fells; Heat: *Vent Shrimp* gives a Heat bead, *Warm Up* +3 attack, *Black Smoker*
4/5 Shell 1, 2 to each foe as it joins).

**The share against the floors (docs/yard/research/reference-mechanic-share.md section 8).** Counted on the planned
96: a card is strict for a mechanic when the mechanic is its main text, wide when it reads or names it at all.

| Mechanic | Strict cards (share) | Wide cards (share) | Keepsakes acting on it (one making or paying) |
|---|---|---|---|
| Made light | 14 (14.6%) | 21 (21.9%) | *Glass Bottle* (makes), *Glim's Lure* (makes), *Like the Reef* (makes), *Sun in a Bottle* (changes), *Eyes in the Dark* (reads) |
| Falls in the dark | 13 (13.5%) | 18 (18.8%) | *Net Float* (makes), *Silt Bed* (pays), *Whorled Shell* (reads: the first follower to fall stays at 1) |
| Shell | 12 (12.5%) | 17 (17.7%) | *Hot Stone* (makes), *Chimney Chip* (pays: draw when Shell is spent), *Broadbill's Bill* (reads: the first strike each turn +3) |
| All three | 39 (40.6%) | 56 (58.3%) | |

Each passes: strict 6.7% and 5 cards, wide 12%, three keepsakes with one that makes or pays; together strict 14.7%
and wide 24%. **Makers among commons (LN2013):** each mechanic has at least two common makers (made light: Lanternfish,
Hatchetfish, Sudden Glow; falls: Salp Chain, Brittle Star; Shell: Yeti Crab, Tube Worms, Pull In Tight), so a player
offered a payer can expect a maker. The counts are the plan T4 writes the pool to; the card names are working names
for the story's search (A3).

## 8. Keepsakes (L21, B1.4-risk-relics)

| Keepsake | Does | Role |
|---|---|---|
| *Glass Bottle* | +1 place of light | School's maker |
| *Sun in a Bottle* (boss) | The depth gives at least 3 places; Glows followers make none | L21: changes the rule. Priced with its cost (LN139): a School deck loses its makers |
| *Eyes in the Dark* (boss) | Dark followers may guard | L21: changes the rule; Fall's settlers guard while they grow |
| *Ink Sac* | The first ink of a fight bills nothing | B1.4: on the risk |
| *Squirt* | An ink lights every foe and deals 1 to each | B1.4: the risk turned to answer the dark |
| *Whorled Shell* | The first follower to fall each fight stays at 1 | |
| *Hot Stone* | Heat followers +1 Shell | Shell's maker |
| *Silt Bed* | Settlers grow twice | Fall's multiplier |
| *Net Float* | A net fish starts each fight in the dark and Drifts | Fall's maker |
| *Like the Reef* | +1 place for each colour among lit followers past the first | L28, LN2014: a joiner keepsake |
| *Broadbill's Bill* (boss) | The first strike each turn +3 | |
| *Glim's Lure* (boss) | +1 place; every foe lit on the first turn | |
| *Chimney Chip* | When a follower's Shell is spent, draw a card | Shell's payer |

No keepsake comes from Carmine: his fight ends the story (LN2042).

## 9. Growth systems (L9)

| # | Growth system | What grows | How it multiplies the others |
|---|---|---|---|
| 1 | The gang | Followers added by picks and the cleaners | More bodies for the light to choose from; bigger ones for each place |
| 2 | Made light | Places of light | Multiplies how many followers act: damage a turn = lit strikers × attack |
| 3 | The counts | Fallen in the dark, Shell | Multiplies what each lit follower does (a settler at +6, a crab striking with 2×Shell) |
| 4 | Keepsakes | Rules changed and counts fed | Act on all three counts (section 8) |
| 5 | Practise | A card improved at a Rest | Each tier raises a card's number (+1, or one more of what it makes) |
| 6 | The kit at the whale | Who comes to Carmine's fight | Followers standing from the first turn (section 12) |

Systems 2 and 3 multiply each other within a fight, and 1, 4 and 5 feed both between fights. The plan (T4) names at
least the first four as the module's growth systems for `mechanic.contract`.

## 10. The routes, per archetype (L25, P1, LN137, LN139, LN141, LN297, L26, L27, L28, LN2014)

Each route has a scaler on a count the game keeps, what the player arranges to feed it, and its cost. None reaches
its height alone or beside any cards (17.3).

| Route | The count | The scaler | What the player arranges | How it breaks the game a little | Its cost (P1) |
|---|---|---|---|---|---|
| **School** (Glow) | Made places of light | *Bright Shoal* (+3 attack per made place past the first), *Shine In Their Eyes*, *Shoal Leader* | Two or more makers on the floor together, so the second and later places pay | In the Bottom, where the depth gives one place, a School deck stands five; each Bright Shoal strikes for 10 | Makers are 1/1s and 1/2s: stings and bites kill them and the places go with them; *the long arms* hit harder by each made place |
| **Fall** (Drift) | Fallen in the dark, this fight | Settles followers (*Sea Cucumber*, *Sea Pig*), *Gulper* (+2/+2 a fall as it joins), *Everything Falls* | Drifters and Brittle Stars left in the dark, sacrifices; settlers kept dark while they grow, then stepped into the light | A sea pig grown in the dark to 9/10 in the Sparks; a Gulper joining at +18 | Settlers do nothing while they grow; dark places are not lit places; scavengers and the one that hasn't eaten grow at every fall |
| **Shell** (Heat) | Shell on followers | *Chimney Crab* (strikes with twice its Shell), *Scalding Water*, *Vent Jet* | Shell stacked on one follower (Pull In Tight, Vent Mussel, Thick Shell) and that follower in the one place of the Bottom | One crab with 6 Shell: hits bounce off it, and it strikes for 14 | One body: a swallow or slime takes the turn; *Vent Jet* spends the Shell it built (LN141: the jet does not pay twice) |

- **LN137 (not one thing again and again).** Each route asks two jobs: make the count, and keep the payer where it
  acts (lit or dark at the right time). School also needs bodies; Fall needs the dark and then the light; Shell needs
  guards, because the crab grows by guarding.
- **LN139 (a power-up priced with what holding it costs).** *Sun in a Bottle* gives three places at every depth and
  takes every Glows follower's place: a School deck holding it loses its route.
- **LN141 (defence turned to offence, measured as a scaler).** *Chimney Crab* pays twice (Shell protects it and
  strikes); it is the Shell route's scaler and is read as one in 17.3. *Vent Jet* spends the Shell, so it pays once.
- **LN297 (no reward for what the deck holds anyway).** The starter holds no maker of any count; Bosun and Whisk glow,
  settle and carry Shell not at all. Each scaler pays for what only its partners make.
- **L26 (deck manipulation twice beats once).** *Look Again* (Glow, common): look at the top three and put them back
  in any order; the second *Look Again* in a turn also draws the top card.
- **L27 (a variety of buffs and debuffs, each with cards that use it).** Buffs: Shell, Settles growth, *Warm Up*,
  *Shoal Leader*. Debuffs on foes: lit (struck and shown), Shell cracked, *Red Flash* on Maren's side (the pack's).
  Each has its users (the table above; Hunger for the foes).
- **L28 and LN2014 (joiners).** *What Falls* (Glow and Drift: 1/2 Glows and Settles), *Chimney Glow* (Glow and Heat:
  2/2 Glows, Shell 1), *Silt Shell* (Drift and Heat: 1/3 Shell 1, Settles), and *Like the Reef* (a place for each
  colour among the lit followers past the first).
- **L133 (the best runs go off).** School goes off hardest in the simulation (17.4). Whether to correct that is the
  maintainer's call; the lever, if wanted, is the bonus per made place.

## 11. Waiting, and fights that end (LN180, LN154, L75, L76)

- **No timer (L75).** Nothing counts down: no turn limit, no clock. Hunger counts up, on the foe.
- **Lingering earns nothing (L76).** The fight is won only by beating every foe; there is no bonus for turns taken,
  for followers kept dark, or for health held. Fighting every foe is the whole way through.
- **Every fight ends (LN154).** A foe's Shell cracks at each hit and every foe's Hunger rises, so neither side can
  stand forever. Over the story's cases the searching player's fights never stalled at turn 40 (0
  of 350); before Shell cracked and Hunger was added, 4 of 350 did, all against Shell foes or with no cards
  left (notes). The waiting player stalls in 4 of 350 (1 on confirm seeds) (17.5): it never strikes, which is the line the
  rising costs are there to make dear.

## 12. The built things of a fight, and what is made from what (synthesis 14)

| Built thing | In the fight | Made from |
|---|---|---|
| Maren | Behind the gang; her health is the run's | |
| Bosun and Whisk | On the floor at every fight's start: Bosun 1/4, Whisk 2/1, joined long ago (so they strike on the first turn) | The story's grouper and goatfish, drawn as themselves; Glim's fight is fought without Whisk |
| A follower | A figure on the floor, lit or at the rim | Real animals of each depth |
| A trick | A card played and spent | An octopus's real moves (ink, an arm that holds, a jet) and the depth's gifts (a glow, a fall, hot water) |
| A source | A mark at the left | What a depth gives |
| A place of light | A pool on the floor | The depth's light from above; a glowing animal's own light |
| A foe | A figure on the right, lit or eyes in the dark | Each family of synthesis 6.2 |
| A keepsake | On Maren | What an octopus picks up; a thing from each boss but the last |
| The kit | Followers standing on Maren's side as Carmine's fight opens | Who comes to the whale (synthesis 7.6) |

**Who comes to the whale, and what each does in Carmine's fight.** Each stands on the floor from the first turn, at
the rim, joined long ago.

| Who | How a run brings them | In the fight |
|---|---|---|
| The crab and the bottom's crowd | Every run | A 2/3; the crowd is drawn as many small figures, played as one follower |
| The fish from the net | Act 1, *The Ghost Net* | Two 1/1 net fish that Drift: two falls in the dark for Fall |
| The firefly squid | Act 1, *Firefly Squid* | A 1/1 that Glows: one place more |
| The squid left behind, fed | Act 2, *The Slow One*: fed | A 4/4, lit from the first turn (he has eaten) |
| The squid left behind, found | Act 3, *The Pack, Freezing* | A 2/2 that joins tired (cold): no strike on the first turn |
| The one that hasn't eaten | Act 3's hard fight of that name, beaten | A 3/6 with Shell 2 |
| The sea pigs | Act 3, *Sea Pigs* | Two 1/2 that Settle |

**LN2042 (the fed squid and the found squid).** Feeding him in Act 2 buys more than the found one gives: a 4/4 lit at
once against a cold 2/2. A run can bring both; they are two followers, as the story lets the one that stays after
*The Pack, Freezing* be another squid.

## 13. Between fights

### 13.1 The map (MapRules; synthesis 6.2 and 6.3)

| `MapRules` field | Pelagic |
|---|---|
| `kinds` | `fight` "Fight" (tier normal, family mark, weight 45); `hard` "Hard fight" (tier elite, weight 15); `unknown` "Unknown" (`hidden: true`, weight 22); `treasure` "Treasure" (`prize`, one of three keepsakes, the third better at a little health); `shop` "Shop" (`fence`: the cleaners, weight 8); `rest` "Rest" (`either` of `rest` and `study`: rest or practise, weight 12) |
| `last` | "Boss" |
| `rows` | 11 rows of stops (the story's rows 1 to 11); the boss is row 12 |
| `width` | [2, 4]; row 1 holds 3 (the cold open) |
| `spacing.first` | `fight` only (the cold open: every route starts with a fight) |
| `spacing.beforeLast` | `rest` only (row 11: the late scene, then a row of Rests) |
| `spacing.notTwice` | every kind but `fight` |
| `spacing.from` | `shop` 2, `unknown` 2, `rest` 3, `treasure` 3, `hard` 4 |
| `scenes` | the den at row 1.5 (after the first fight; Act 1's holds the opening keepsake), the midpoint at row 6, the late scene at row 11 |
| `counts` | `hard` least 2, most 3, ways 2; `shop` least 1, most 2; `treasure` least 1, most 2 in Act 1 and 1 after; `unknown` see 13.2 |
| `once` | true: a road meets each case at most once |
| Tips | A tipped hard fight stands only on the row right below its Unknown (the firefly squid tip *Carmine's Biggest*, the thick snow *A Red Light*); the eel is fought at once where *A Sunken Boat* stands, never a stop |

**A harder fight pays more.** A Fight pays 12 to 17 catch and a pick of three cards (common 60%, uncommon 35%, rare
5%); a Hard fight 30 to 35 catch, a pick at better odds (45, 42, 13) and a keepsake; a Boss 50 catch, a pick of
rares and a choice of three boss keepsakes (none after Carmine), and the act's end heals her whole (9 in 10 on Hard).
The simulation pays the same.

### 13.2 Unknowns per page (LN2043)

The pools are 5, 4 and 3. A page holds at most one fewer Unknown stop than its pool, so every act's draw is a draw:
Act 1 two to three of five, Act 2 two to three of four, Act 3 one to two of three. And a road meets each at most once
(`once`). The story's Act 3 pool should grow to four (an ask to the story's owner, named in section 18), so Act 3 can
hold two Unknowns and still draw. **A price in health never ends the run:** a way whose price is health is dealt only
when Maren has more health than the price (synthesis 7.5 leaves this to T3).

### 13.3 The mana button and basic sources (LN2005, LN2006, LN2007, LN2030)

- **Basic sources, freely.** On the gang page the player adds or takes out any number of Glow, Drift and Heat
  sources between fights, at no price.
- **The button.** *Balance mana* sets how many sources and of which colours, from the research's mana mathematics
  (`docs/yard/pelagic/research/mana.md` section 7: the R3 share for the count, the hypergeometric tables for each
  colour). Its answer is one line, the research's tool's own: "8 sources: 4 of Glow, 2 of Drift, 2 of Heat, for a
  curve of 1.9". When a colour misses its aim, the line carries the second fact (Q-mana-5): "...; a 1-Drift-Drift card
  on curve in 70% of games". The player can take sources out or add them after; the button never locks.
- **The starter.** Bosun and Whisk on the floor, and six spells in the deck: three *Shelf Fish* (2/2 for 2), a *Rock
  Moray* (1/3 for 2) and two *Long Arm* (2 damage to a lit foe, for 1), all colourless. The table's answer: "4 sources, for a curve of 1.7" (`table.py answer` on the
  starter). The simulation's button kept a deck floor of 15 cards, so its starter played 9 sources; T4 picks the floor
  (17.6).
- **What it does in play.** The searching player that drafts by card alone wins 23% (30%) of runs with the button and
  1% (4%) with its sources left at seven Glow (17.4).

### 13.4 Rewards lean to held colours, never to nothing (LN2008, LN2031, LN2041)

Each card offered is drawn with weight 1 + 2 × (its colour's share of the deck's coloured costs) + 0.5 if it is the
act's own colour (Glow in the Blue, Drift in the Sparks, Heat at the Bottom); a joiner takes the mean of its two. The
numbers 2 and 0.5 are the tuning's (`leanWeight`, `depthBump`); the weight never falls below 1, so every colour is
offered from the first fight.

**LN2041 (Heat arrives last).** Three things keep Heat playable: it is offered from Act 1 (weight at least 1, plus the
lean once held); the starter's spells are colourless, so no deck is locked before Heat comes; and the button rebalances
sources for free, so a Heat card taken at the Bottom is castable the next fight. In the simulation's runs Heat is
29% of offers in Act 1, 32% in Act 2 and 42% at the Bottom. What the readings also say: a deck
built for Shell from Act 1 is the weakest of the three routes in the Sparks (17.4), because the Sparks give two places
and Shell builds one big body.

### 13.5 The deeds (LN2042, synthesis 7.5)

| Deed | The rule (T3's) | Measured (searching player, story's cases, dev seeds) |
|---|---|---|
| *Bring everyone through* | Win with no follower felled by a foe. A follower the gang lets fall in the dark (a drifter, a sacrifice) is the player's own choice and does not break it | 20% (20%) of wins |
| *Don't get touched* | Win with Maren losing no health (the ink's bill counts) | 17% (17%) of wins |
| *Win in a crowd* | Win with three or more followers **in the light** | 60% (61%) of wins (three or more on the floor at all: 92% (93%), so that reading would pay for nothing) |

**Rule words (LN2042, LN2003).** Follower, trick and source stay: Magic's own type words are not taken (LN2026), and
the wiki page of each names its Magic kin once ("a follower is a creature that stays") so a Magic player maps them on
sight. *To overrule:* change the words in the bible's words table.

## 14. The contract (6.1; docs/yard/harness/X4-contract.md)

### 14.1 `light` (role `defining`, `secondWay: false`)

| Member | What `light` does |
|---|---|
| `writes` | `["light"]`, and the chassis's enemies through core verbs only (`dealHit`, `addEnemy`, `defeatEnemies`, `emitMech`) |
| `tuning` | `depthLight` [3, 2, 1], `glimLight` 2, `handLimit` 8 and 7, `inkBillHp` is `ink`'s, `foeHunger` 1, `leanWeight` 2, `depthBump` 0.5 |
| `rules` | One per keyword of 2.4 and per step of 2.2 |
| `check` | Every follower card has attack and health; every `mech` card op names a known verb; every foe's family has a mark; every case's light is set |
| `init` | Puts Bosun and Whisk (and the kit, at Carmine) on the floor; reads `run.mech.light` for keepsakes and kit; orders the draw pile so the first 7 hold 2 to 4 sources (never changes it) |
| `run` | `init`: the floor gang, the kit list, the arms (8); `close`: kit pieces earned (the hard fight's isopod, a cut net), Whisk back after Glim, arms 7 after Glim; `carried`: "Bosun, Whisk; kit: the crowd, firefly squid" |
| `hub` | `menu`: add or take out a source of each colour; *Balance mana* (the button); `apply` sets the sources; `leave`; `worth`: 0 for the button (the run policy reads the fit) |
| `hooks.turnStart` | Followers stand; beads from laid sources (and *Vent Shrimp*); drifters fall; Brittle Stars shed; *Vent Mussel* gives Shell |
| `hooks.turnEnd` | Reads the payload (lit set, strikes, guards); lands strikes; empties beads; leaves the hand to the hand limit |
| `canPlay` | A second source in a turn; a cost the beads cannot pay; an aimed trick with no lit foe |
| `cardOp` | `source` (lay), `join` (a follower), `glow`, `shell`, `fall`, `look`, `jet`, `scald`, `allFalls`, `settleDouble`, `dangle`, `shaft` |
| `enemyOp` | `bite`, `sting`, `swallow`, `slime`, `lurk`, `arms`: each reads the lit followers; `text` words each |
| `hitWords` | "strikes the guard first" where a guard is named |
| `endTurn` | `menu`: the arrangements worth listing; `problem`: a payload naming a dark follower or a dark foe; `name`: "Strike and guard"; `read`; `forecast`: who each strike hits and who takes each foe's strike; `search.seeds`: cast sets and lit sets; `grow`: one strike or guard at a time (K12: 2^c strikes, (a+1)^b guards, pruned) |
| `beforeBlock` | A strike at Maren from a foe with a guard named: `pass: 0`, the guard takes it and hits back |
| `draw` | The chassis's 1 (0 on the first turn) |
| `intentHidden` | A dark foe |
| `progress` | The share of the foes' health beaten, held at the highest it has reached, so a called foe never makes it fall |
| `value` | Lit strikers' attack, followers' health and Shell, made light, Fallen-in-the-dark × settlers, in health |
| `cardText`, `tierWord` | The face at each tier; tiers read "Practised" |
| `scales` | *Bright Shoal* "made light", settlers "falls in the dark", *Chimney Crab* "Shell" |
| `observe`, `narrate`, `tell` | The floor: who stands lit, places of light, counts; "Bosun steps into the light" |
| `amountNow` | *Shine In Their Eyes*, *Vent Jet*, *Everything Falls*: their number now |
| `relicWorth`, `cardWorth` | Read through `value` |
| `cause` | "the light" |
| Counts (`CountDef`) | Mana: `empties: "turn-end"`; places of light; Fallen in the dark; Shell |

### 14.2 `ink` (role `risk`)

| Member | What `ink` does |
|---|---|
| `writes` | `["ink"]` (none of `light`'s) |
| `tuning` | `inkBillHp` 2 |
| `hooks.turnEnd(payload, heard)` | Reads the payload's ink flag; counts the ink |
| `hooks.turnStart` | The bill: the health part, as a hit flagged `ink` |
| `draw` | The chassis's draw less one while a bill is owed |
| `beforeBlock` | A foe's strike at Maren on an inked turn: `pass` half; a hit flagged `ink`: `block: false` |
| `canPlay` | Nothing |
| `value` | Minus the bill owed, in health |
| `relicWorth` | *Ink Sac*, *Squirt* |
| `observe` | Inks this fight, the bill owed |

### 14.3 The gate's three parts

- **The module's contract fits (6.1).** Every member above is one the contract has; no member is asked for that it
  lacks. The payload carries one turn's whole choice; strikes and guards live in `light`'s state.
- **Three or more growth systems (L9).** Section 9 names six; the plan names at least four.
- **The risk module writes none of the defining module's state (L62).** `ink` writes `["ink"]`; it reads the payload
  and halves through its own `beforeBlock`; its bill lands through `draw` and a flagged hit. The simulation's ink
  touches only Maren's health, the draw and its own count.

## 15. The engine (K1 to K13; LN2057b)

| Kind | Needed | Size here | Note |
|---|---|---|---|
| K1 sources and spells in one deck, one a turn | Yes | Core none (the module keeps the beads); module S; client S to M | `canPlay` refuses a second source |
| K2 coloured costs, mana that empties | Yes | Core none; module M; client M | Beads in the cup |
| K3 followers that stay | Yes | Core none; module M; client M | The floor is `light`'s state |
| K4 combat | (a) guards named on the player's turn | Core none; module M; client M | (b) inside the foe's turn: not needed (would be core L) |
| K5 instant answers | Armed answer only (Ink) | Module M (Ink is S); client M | Instants and the stack: not built |
| K6 a deck foe | T5's probe only | Core S to M; module L; sim M; client M | If T5 picks it for the pack |
| K7 intents beside creatures | Yes | Core none; module M; client M | Lit or dark per foe |
| K8 sources added and removed | Yes | Core none or S (a removal verb); module S; client M | The gang page |
| K9 the button | Yes | Core none; module S; client S | One line |
| K10 rewards weighted by colour | Yes | Core S; module S | Ask below |
| K11 wiki terms | Yes | Content S | Section 2.4 |
| K12 the pilot | Yes | Search 2^c strikes, (a+1)^b guards, pruned to the best few | The sim's search ran 33 ms a turn |
| K13 the look in code | Yes | Client M | Places of light, eyes in the dark, the block line |

**Core asks, each with its size and what the fight loses without it (to be told to the core trunk's coordinator
before T4):**

1. **The hand kept, down to a limit** (core S: a `Tuning.handStays` flag and a module's `handLimit(es, s)`, read where
   `discardHandAtEndOfTurn` runs). Without it the hand is thrown away each turn: the reference's turn that LN2057a bars,
   *Look Again*'s point, and Maren's arms (8, then 7) as the lost arm's cost.
2. **Offers weighted by a module** (core S: `rollOffer` reads a weight per card from the defining module). Without it
   offers are even: LN2008 and LN2031 are unmet, and LN2041 has no lever.
3. **A deck foe's hidden hand** (core S to M), only if T5 picks the deck foe for the pack. Without it the search reads
   the foe's hand as seen.

No ask for blocks or answers inside the foe's turn (core L).

## 16. Copy checks, each in a line (research section 8, and the yard's games)

| Game | The line that keeps Pelagic its own |
|---|---|
| Shandalar | Magic's rules in a run, but none of Magic's cards, colours or names, a run down through the sea, no ante, towns or wizards |
| Dungeon Run | Sources in the deck and a button; rewards lean by a stated weight, not class bundles; attackers and guards |
| Path of Champions | Mana from sources in the deck; no levelling champion, attack token or spell mana |
| Eternal's Forge | A starter grown by rewards, a button, offers never locked to two colours; no draft ladder |
| Inscryption | Mana from sources, Magic's combat; no lanes, no blood, no scale; the deck foe's shown next follower is the free part (foe-13) |
| Slay the Spire (intents) | A shown next act is free; Pelagic's marks are its own and are hidden by the dark, not traded for energy |
| Into the Breach | Shown blows are free; nothing is pushed on a grid |
| Arena | Its own steps, buttons and dress; no phase ladder, rope or avatars |
| Magic (rules and the standing check) | Rules a Magic player knows, in Pelagic's words and look; no names, symbols, keywords, colours or titles of Magic's (*Lure*, *Flash*, *Glare* and *Sunbeam* were renamed for this) |
| Nauctis | No Dive (no evasion keyword at all: the light decides who can be reached), no whale gods, no divinity from a carcass; the whale gives no mana or power (owned-38) |
| Dominion | Basic sources are the game's own, free, no Treasure ladder |
| Subnautica, DREDGE, Barotrauma, BioShock, Lagan, Bathyscraft, Menace from the Deep | A card fight going down the real sea: no crafting, fishing, crew, city, wreck, rooms or Mythos |
| Sunless Sea | Its light is a lamp that burns fuel against a terror bar; Pelagic's is places on a floor that decide who fights, with no fuel and no terror |
| Fathom Reach | Magic's turn, not hull integrity and shown moves alone; the way down is the sea's, not a raid on bases |
| Mothlight | Pelagic's turn grows from the board and its light, not from the cards played this turn |
| Last Train | A follower strikes and guards only when named; nothing fires by itself in a row |
| The King Below | Water and its animals; nothing fires in a row by itself |
| Only Skating | No line landed at the turn's end; fought over turns by strikes and guards; no debt to gods (Ink's bill is a card and health, at once) |
| Everybody Back In | Foes are fought through, never caged |
| Her Mark | No diver shields anyone; no turn whose worth lands at its end |
| Last Train, King Below (cards on a row), Mothlight (chain), Only Skating, Her Mark (turn's end), Beast (cage): the risks Drunk, Noise, Ash, debt and dares | Ink bills the next turn in a card and health, rising each use: none of these |

## 17. The simulation

### 17.1 What it is

`sim.mjs` plays the fight of section 2 with every foe of the story's cases (synthesis 7.1 to 7.3) and the run of
section 13: the act's shape (Fight, Fight, Unknown, Fight, Hard fight, Rest, Shop, Fight, Unknown, Hard fight, Rest,
Boss), the den's keepsake, keepsakes from hard fights, boss keepsakes, rests and practise, the cleaners, Unknowns
(health, practise, a kit piece, catch), the button, the reward lean, and the kit at Carmine. Its own calibration (not
a target): foes' health ×0.65, 0.7, 0.75 and their numbers ×0.45, 0.5, 0.55 by act, set so that a searching player
wins some runs and a random one none (notes).

Players: **random** (any legal play, random light, strikes and guards); **greedy** (plays the dearest cards, strikes
the weakest lit foe, guards what it survives); **searching** (tries every cast set it can pay, two ways of standing in
the light, every strike assignment over the two weakest lit foes, two guard policies and ink or not, and scores each
leaf after the foes' turn, reading a dark foe at its worst; then its plain plays: any card left that does not lower the
leaf); **waiting** (the searching player that pays to keep followers from resting); **no ink** (searching, never
inks). Drafting: by card alone, toward a route, or at random; each weighs an offer against leaving it (LN323).

One population (LN315): the story's cases, dev seeds from 1000 and confirm seeds from 50000, the same counts for every
arm: 10 seeds a case for the case readings (350 fights a player), 100 runs an arm for the run readings, 2 seeds a
long fight and 40 hands of three for the route readings.

### 17.2 Every player over the story's cases

Each player over the 35 cases of the three acts, 10 seeds a case (350 fights), with the deck the starter and 3, 7 or
11 cards drawn from the pool by act, fresh at 60 health; dev seeds, confirm seeds in brackets.

| Player | Won | Fights / hard / boss | Health lost a fight | Turns | Castable left a turn | Light binds | Inks a fight | Stalled at 40 |
|---|---|---|---|---|---|---|---|---|
| Random | 60% (60%) | 68% / 56% / 7% | 37.7 (37.0) | 13.0 | 0.36 | 49% | 1.83 | 0 (0) |
| Greedy | 78% (79%) | 83% / 76% / 43% | 25.8 (24.7) | 9.6 | 0.01 | 70% | 0.68 | 0 (0) |
| Searching | 80% (80%) | 85% / 78% / 47% | 21.9 (20.9) | 10.0 | 0.22 | 66% | 1.21 | 0 (0) |
| Waiting | 61% (60%) | 66% / 70% / 0% | 32.7 (33.1) | 14.1 | 0.33 | 70% | 1.84 | 4 (1) |
| No ink | 80% (81%) | 86% / 76% / 47% | 22.4 (21.2) | 9.4 | 0.21 | 68% | 0 | 0 (0) |

- **The light binds.** In two thirds of the searching player's turns the gang holds more followers than places
  (66%, 68%): the light is what is scarce (section 1).
- **Hidden intent.** In 11% (12%) of the searching player's turns some foe is dark. It plays *Sudden Glow* in 8
  fights of a hundred (6), when it holds one; otherwise it guards against the dark foe's worst act and waits a round
  for the foe's own attack to light it.
- **The deeds, of the searching player's wins:** *Bring everyone through* 20% (20%); *Don't get touched* 17% (17%);
  *Win in a crowd* with three in the light 60% (61%), with three on the floor 92% (93%); Bosun and Whisk both standing
  24% (28%).
- **Falls in the dark a fight:** 3.84 (3.63) for the searching player with random decks.

The searching player plays its plain plays: what it leaves castable at a turn's end are tricks with nothing to act on
(a Heavy Fall with no settler, a Thick Shell with no Shell, Scalding Water, a lone Look Again kept to pair), never a
follower (probe in notes).

### 17.3 The routes, three ways (`routes.line`, `bold.spike-proved`)

Long fights against every hard fight and boss of the three acts, health ×10 on both sides, to turn 9; damage a turn
over turns 7 to 9 against the base's over turns 1 to 3 (the base: the starter, which holds no scaler), with 90%
intervals by resampling fights. "Alone" is the starter and the route's scalers (two Bright Shoals; two Chimney Crabs;
a Sea Cucumber, a Sea Pig and a Gulper), "with partners" adds the six partners each names, "among filler" adds three
cards drawn at random from the pool instead, 40 hands each read over four fights.

The line is `routes.line` and the share's bar `bold.spike-proved`'s, both read from `yard/harness/targets.ts` by id.
The base reads 2.27 a turn over turns 1 to 3 on dev seeds (2.39 on confirm): 2.92, 2.17 and 1.56 by act, falling
with the light.

| Deck | Dev seeds | Confirm seeds |
|---|---|---|
| Control: the starter itself | 1.35 [1.04, 1.85] | 1.22 [0.95, 1.63] |
| Control: the starter and four pool cards that are no scaler | 1.44 [1.10, 1.88] | 1.25 [0.98, 1.67] |
| School alone | 1.45 [1.10, 1.99] | 1.43 [1.11, 1.88] |
| School with partners | **2.65** [1.78, 3.84] | 2.27 [1.67, 3.42] |
| School among filler | 1.42 [1.17, 1.81]; hands over the line 3/40, high end 0.17 | 1.38 [1.14, 1.75]; 3/40, 0.17 |
| Fall alone | 1.19 [0.90, 1.59] | 1.08 [0.84, 1.41] |
| Fall with partners | **2.90** [2.12, 4.02] | **2.84** [2.07, 3.80] |
| Fall among filler | 1.37 [1.15, 1.71]; 2/40, 0.14 | 1.21 [1.00, 1.49]; 1/40, 0.10 |
| Shell alone | 1.33 [0.97, 1.99] | 1.25 [0.93, 1.72] |
| Shell with partners | **2.72** [1.70, 4.04] | **2.53** [1.77, 3.75] |
| Shell among filler | 1.33 [1.07, 1.68]; 4/40, 0.21 | 1.41 [1.14, 1.81]; 5/40, 0.24 |

(The high end is a Wilson 90% interval on the hands' share.)

- **The board does not grow by itself.** A board that stays could make every deck read as growing, because a Magic
  turn starts slow. Two things stop it here: Bosun and Whisk stand from the first turn, so the base's early turns are
  not empty, and the light caps how many strike, so the starter's own late turns read 1.35 and 1.22. Before Bosun and
  Whisk stood on the floor, the base read 1.21 a turn and every deck "grew" (notes).
- **What each route needs.** Each scaler alone reads 1.1 to 1.45: no scaler starts itself. With its partners Fall and
  Shell clear the line on both seed sets; School clears it on dev seeds and not on confirm seeds (2.27), and its
  reading by act shows why: 4.13 in the Blue, 1.42 in the Sparks, 1.21 at the Bottom, where the depth gives one place
  and its makers die to stings and bites. In the runs School is still the strongest route (17.4), because made light
  pays from the first turn, not only at turn 7.
- **Pool-fed.** Shell's share of random hands over the line reads 0.21 and 0.24 at the interval's high end, at or
  over `bold.spike-proved`'s bar: random hands of three often hold a Shell maker, since Heat's commons make Shell. The
  lever, if T5 reads the same: *Chimney Crab* strikes with its Shell past the first, as School's payers read made light
  past the first.

### 17.4 Runs

100 runs an arm, the same seeds for every arm; confirm seeds in brackets. "Ends" are the stops where most lost runs
ended (act and kind).

| Arm | Won | Reached Act 2 / Act 3 | Ends | Health lost at the bosses (1 / 2 / 3) | Inks a fight |
|---|---|---|---|---|---|
| Searching, drafts toward School | 84% (82%) | 98% / 96% | Act 3 hard fights | 8.9 / 8.7 / 3.3 | 0.72 |
| Searching, toward Fall | 32% (29%) | 93% / 74% | Act 3 hard fights, Glim, Broadbill | 13.7 / 13.7 / 10.5 | 0.84 |
| Searching, toward Shell | 32% (30%) | 100% / 67% | Glim, Act 3 hard fights, Carmine | 7.0 / 29.7 / 19.9 | 0.89 |
| Searching, drafts by card | 23% (30%) | 99% / 74% | Act 3 hard fights, Glim | 8.4 / 20.5 / 16.9 | 0.97 |
| Searching, drafts at random | 18% (23%) | 97% / 54% | Glim, Act 3 hard fights | 9.0 / 27.0 / 12.2 | 0.94 |
| Greedy, drafts by card | 5% (6%) | 94% / 47% | Act 3 hard fights, Glim | 18.8 / 28.5 / 23.0 | 0.38 |
| Random, drafts at random | 0% (0%) | 11% / 0% | Broadbill, Act 1 hard fights | 36.4 / 41.0 / - | 1.28 |
| Waiting, drafts by card | 0% (0%) | 15% / 2% | Broadbill | 36.8 / 40.2 / - | 0.85 |
| Searching, never inks | 11% (11%) | 97% / 66% | Act 3 hard fights, Glim | 13.4 / 25.1 / 19.6 | 0 |
| Searching, sources left at seven Glow (no button) | 1% (4%) | 61% / 16% | Broadbill, Glim | 26.0 / 27.1 / 29.8 | 0.95 |

- **Players order as they should:** searching above greedy above random, at every stop.
- **A planned route pays** (`routes.gain`'s point): toward a route 29% to 84% against 18% (23%) drafting at random.
- **School goes off hardest** (L133). In the Bottom a School deck stands five in the light where others stand one or
  two; the light is the defining count, and Glow makes it. The light binds in 16% of a School run's turns against
  47% to 56% for the others.
- **Shell's wall is Glim.** A Shell deck loses most at the Sparks' boss: two places and swallows. LN2041's worry has
  a second face: Heat is offered (29% of single-colour offers in Act 1, 32% in Act 2, 42% at the Bottom), but a deck
  built on it early meets the Sparks with one big body.
- **Ink is worth taking:** 23% (30%) won against 11% (11%) never inking.
- **The button is the mana:** without it a deck of Glow sources cannot cast what it picks: 1% (4%).

### 17.5 Waiting, and Look Again (LN180, L26)

**Ink held turn after turn.** The nth ink of a fight bills a draw and 2 × (n - 1) health: the first ink costs a draw
and nothing, the second a draw and 2, the third a draw and 4, the sixth a draw and 10; six inks in a row cost six draws
and 30 health, half of Maren's.

**The waiting player** (the searching player paying to keep followers from resting, so they guard and do not strike)
against the searching player, over the story's cases: won 61% (60%) against 80% (80%), 32.7 (33.1) health lost a
fight against 21.9 (20.9), 14.1 turns against 10.0, 1.84 inks a fight against 1.21. Over whole runs it wins none. The
safe wait loses: Hunger, the bosses' Grow and the ink's bill outrun it. It still stalls 4 fights of 350 (1) at turn 40,
against a foe it never strikes; every fight ends for a player that strikes.

**Look Again (L26).** The same 350 fights with three Look Agains added to each deck, the second in a turn drawing or
not: the second Look was played 73 times (87) in 229 (253) Looks, and the fights read the same either way: won 75%
(75%), health lost 25.2 (24.4). The rule meets L26 as written; in this simulation the second Look's draw does not show
in the result. `check:band:stack` reads it on the built game.

### 17.6 What the simulation does not settle

- Its foe numbers are its own calibration; T4 sets the game's.
- The deck foe (4.3) is not simulated; it is T5's probe.
- The starter's deck floor (15 cards in the sim, so 9 sources; the table says 4 for six spells).
- A boss rule written in 4.2 beyond its pattern (Broadbill's double strike, Glim's light and swallow, Carmine's ring
  and calls are simulated; nothing more).
- Reshuffling: the sim takes spent cards back in the order spent.

## 18. Rows met, and left open

### 18.1 Rows met

| Row | Where |
|---|---|
| L17, LN2057a (the defining mechanic in one sentence) | On one page; section 1 |
| L5, L80 (the reference read for its reasons) | Sections 3, 13.1 |
| L9 (three or more growth systems) | Section 9 |
| L21 (keepsakes that change the rules) | Section 8 |
| L25, P1, LN137, LN139, LN141, LN297 | Section 10; 17.3 |
| L26, L27, L28, LN2014 | Section 10; 17.5 |
| L62 (the risk writes none of the defining state) | Sections 5, 14 |
| L75, L76, LN154, LN180 | Sections 6, 11; 17.5 |
| L133 | Section 10 |
| B5.23-hidden | Section 4.1 |
| B5.14-office (services as stops) | Section 13.1 |
| B5.25-kind, B5.16-own-turn | Section 3 |
| B1.4-risk-relics | Sections 5, 8 |
| LN172, LN174 | Section 6 |
| LN177, LN2013 | Section 7 |
| LN2004, LN77 (starter) | Sections 12, 13.3 |
| LN2005, LN2006, LN2007, LN2030 | Section 13.3 |
| LN2008, LN2031, LN2041 | Section 13.4 |
| LN2011 | Section 2.4 |
| LN2028 | Section 3 |
| LN2029 | Section 4 |
| LN2042 | Sections 8, 12, 13.5 |
| LN2043 | Section 13.2 |
| LN2057b, LN2057c | Section 15; sections 2.1 and 3 |
| LN315, LN90, LN323 | Section 17 |
| L13-story, L13-style (owner rows) | The story's names and the kept look throughout |

### 18.2 Left open

- **School under the line on confirm seeds** (2.27 against `routes.line`): in the Sparks and the Bottom its makers
  die. Fall and Shell clear it on both; `routes.count` asks for more than one, which two meet here. The lever: the
  bonus per made place, or a sturdier common maker.
- **Shell's share of random hands** (0.21, 0.24 at the high end) at `bold.spike-proved`'s bar: the lever named in
  17.3.
- **School goes off hardest in runs** (84% against about 30%); L133 leaves whether to correct it to the maintainer.
- **Shell decks lose at Glim**; a Heat deck needs a second colour through the Sparks.
- **L26 has no measured effect** in this simulation (17.5).
- **The deck floor** of the button (15 cards in the sim; the table gives 4 sources for the six-card starter).
- **The deck foe** (4.3) is designed, not simulated: T5's probe.
- **Asks to file at T4:** the hand kept to a limit (core S), offers weighted by a module (core S), and a deck foe's
  hidden hand if T5 picks it (core S to M), each to the core trunk's coordinator (section 15); the story's Act 3
  Unknown pool grown to four (13.2), to the story's owner.
- **Card names** are working names (renamed off Magic's: *Reach*, *Lure*, *Flash*, *Glare*, *Sunbeam*, *Harden*);
  A3 searches them.

### 18.3 Decisions, each with how to overrule it

| Decision | The other way | Why | To overrule |
|---|---|---|---|
| The light is the defining mechanic | Maren's arms as the scarce count; a food chain | It rations a board that stays, which a Magic-like turn needs (17.3's controls), and the screen already draws a lit floor | Pick another draft's |
| Bosun and Whisk stand on the floor from the start | Both as cards in the deck | The base's first turns are not empty, so growth is read honestly; the story's companions drawn as themselves | Put them in the starter deck; expect every deck to read as growing |
| Falls count only in the dark | Every fall counts | With every fall counted, Fall read 3.16 alone, as high as with partners (notes) | Count all falls and give Fall a cap-free count of its own |
| Guards named on the player's turn | Blocks inside the foe's turn | Core L against none; the block line is drawn before it lands | Ask for K4b |
| No instants | Magic's answers in the foe's turn | Core L, client L (K5); Ink is the armed answer | Ask for K5 |
| Intent foes for every case | The deck foe for the pack | Module M against L; T5 probes the deck foe | T5's reading |
| Hunger on every foe, foe Shell cracks | Neither | Fights against Shell foes and slow ones stalled (4 of 350) | Remove both and give each Shell foe a way to fall |
| Win in a crowd counts the lit | Counting the floor | On the floor it is met in 92% of wins and pays for nothing | Read it on the floor |
| Follower, trick, source kept | Magic's type words | Magic's own words are not taken (LN2026) | The bible's words table |
