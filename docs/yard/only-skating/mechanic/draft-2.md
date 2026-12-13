# The line: only-skating's mechanic, draft-2

Stage T3 (mechanic) of `only-skating`, round r1, seat draft-2, written blind on 2026-12-13. It builds on the research
(`docs/yard/only-skating/research/research.md`, `engine-costs.md`, `what-binds.md`), the story
(`docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`) and the kept style
(`docs/yard/only-skating/style/packet-hot-rose.md`). The owner's 720 and his line are built first exactly as given, each
with a dated note (LN263, LN264). Every other number is this draft's starting number, read off a throwaway simulation
(section 14), and moves on evidence.

The simulation lives in this seat's scratch folder, outside the checkout (`pnpm yard stage scratch T3 --game
only-skating --round r1 --part p0 --seat draft-2` prints it): `rules.mjs` (the rules), `players.mjs` (the three players),
`run.mjs` (a whole run), `routes.mjs` (each scaler three ways), `modes.mjs` (the measures), `all.sh` (every measure, dev
seeds then confirm seeds) and the `out-*.txt` files it writes. Node, no dependencies, one process at a time.

## On one page

- **The turn.** Scuff draws five and has three energy. Every card is a trick, and every trick she plays goes into her
  **line**. A line hits nobody while it is in the air. At the end of her turn she **lands** it on one foe, or she
  **rolls on**: the line stays up through the foes' turn and keeps growing next turn.
- **What a landing hits for.** The line's **Style**, and a third more for each half turn of **spin** in it, counted up
  to the 720. What the foe she lands on does not need runs on to the next foe.
- **What is scarce in a turn.** Cover: three energy buys tricks that grow the line or Block that lets it ride out the
  foes' turn, and a line with no cover must land now.
- **Rolling on.** While the line is up, a hit that gets past her Block knocks her off: she **bails** and the line is
  lost. A line that rides out their turn picks up **Speed** (+3), and every trick she adds after that adds Speed more
  Style. A ride also brings the line out of its spin.
- **The 720 (LN263, LN264).** A landing with two full turns of spin in it is a 720. When she lands one while a debt's
  collector stands in the fight, the gods let the debt go, give back what he took, and say the owner's line.
- **The dark gods (the risk module, `owing`).** At the first stash and at every Rest they offer a gift: Speed, Air,
  Grip, Nerve or Luck. It works at once and for the rest of the run. Each gift is a debt, shown as a crack in her board.
  A debt comes due the turn after she bails, or at an act's boss: it bites (10, 12 or 15 health by act) and a Bailiff
  comes into the fight. At the last boss every debt still owed comes due.
- **The spot.** Every fight is skated at a spot the story names (stairs, rail, ledges, ramp, bowl, gap, floor). The spot
  favours one kind of trick. Foes take it away: the Attendants rope it off, the Teeming eat it.
- **Foes act on the line.** The brutes grab: a line that is up is pulled down and lands at half. The Attendants polish
  the floor and the lord tips it: no rolling next turn. The Huntsman hits harder for every half turn in her line. The
  Levy take more coin while she is rolling. The Provosts punish a bail. The Sisters punish every landing.
- **Why it is its own.** No earlier game's turn holds an attack in the air through the foes' turn. Here the hand builds
  a hit that has not landed yet, and the foes' turn is when it can be lost.
- **What the simulation says** (searching player, dev seeds, confirm seeds after the slash). The searching player wins
  22.5% / 20.0% of whole runs; the greedy player, who always lands, wins none, and the random player none. With rolling
  taken out of the rules the same player wins 0% / 0%. Each route's scaler reads at its height only with its partners.
  A player who sits behind Block and keeps rolling loses twice the health of the searching player. In 11 / 12 of 15
  parties the fights ask something the average fight does not. The open finding is the balance between routes: air
  needs the gods' Air to win runs, and with it wins most (section 14.4).

## 1. What is scarce, in one sentence

**In a turn, cover is scarce: three energy buys tricks that grow the line or Block that lets it ride out the foes' turn,
and a line with no cover must land now.**

Behind it, in a fight, the safe ride is scarce: Speed grows only when the line survives a foes' turn, and foes that
grab, polish or tip the floor take rides away. Behind that, in a run, the gods' gifts are scarce in a different way: each
one is offered at a Rest, which is a stop not taken for a fight, and each one is a debt.

## 2. The rules, as a player reads them

### 2.1 The turn

1. At the start of her turn her Block falls away (unless the gods' Grip holds it, 5.2), anything due from the gods lands
   (5.3), she gets three energy and draws five cards.
2. She plays cards for energy. **Every card is a trick, and every trick goes into her line.** A trick adds its Style,
   its spin and its kind to the line, and may give Block, draw cards or do one more thing. A card's own effect happens
   when it is played. Its Style waits in the line.
3. She ends her turn by **landing** the line on a foe she chooses, or by **rolling on**. An empty line just ends.
4. The foes act, each as its intent showed.

### 2.2 The line

- **Style** is what the line will hit for. Each trick adds its own Style number, and Speed more (2.4).
- **The landing** hits the foe she chose for the line's worth: its Style, and a third of its Style again for each half
  turn of spin, counted up to four half turns. A 180 lands for four thirds of the Style, a 360 for five thirds, a 540
  for twice, a 720 for seven thirds. More spin than a 720 lands for no more.
- **It runs on.** What the foe she landed on does not need (its health and Block) runs on to the next foe in the row,
  and so on. One big line can clear a room.
- **The line is cleared** when it lands or when she bails. Its cards are already in her discard pile.

### 2.3 Spin and the 720

- **Spin** counts half turns, shown in degrees (180, 360, 540, 720). Only air tricks make it. No starter card spins.
- **A ride brings the line out of its spin.** When the line rides out a foes' turn its spin falls to 0, unless she holds
  the gods' Air (5.2). So a 720 is built within one turn's hand, or with the gods' help.
- **The 720.** 2026-12-13, LN263 and LN264, the owner's number, kept: a 720 is two full turns, four half turns, built
  first exactly as given. A landing with four or more half turns of spin is a 720.
- **What a 720 does.** It lands for seven thirds of the Style, the most any landing does. When she lands one while a
  Bailiff stands in the fight, the gods let his debt go: he leaves, she gets back the health his debt took when it came
  due, and the gods say, once and at speaking volume, 2026-12-13, LN264, the owner's line, to the letter:
  **"yeah, consequences are for other people."** (`gods/let-off` in the bible.) A 720 with no Bailiff standing lets
  nothing go: the gods let a debt go only when its collector has come and seen the trick.
- **Spin shows what is hidden.** While her line holds spin she is turning and sees all round: every hidden intent shows
  (section 8).

### 2.4 Rolling on, Speed and the bail

- **Rolling on.** She may roll on when her line holds Style and nothing stops her (below). The line stays up through
  the foes' turn.
- **The bail.** While the line is up, the first hit that gets past her Block knocks her off: the line is lost, and the
  hit lands on her as any hit does. Block covers a line exactly as it covers her: a line is safe only while every hit is
  covered. A bail is the defining module's event, and the gods hear of it (5.3).
- **Speed.** A line that rides out the foes' turn picks up **3 Speed**. Every trick with Style that she adds to the line
  after that adds Speed more Style. Speed stays with the line until it lands or she bails, and then it is gone.
- **What stops a roll.** A brute's grab when her line is down (Grabbed: she cannot roll next turn). The Attendants'
  polish and the lord's tipping floor (she cannot roll next turn). A line that is up when a brute grabs is **pulled
  down**: it lands at half its worth on the brute who grabbed, and it is not a fall, so nothing comes due.

### 2.5 The spot: the built things of a fight

Every fight is skated at a spot the story names, drawn with its shape on the zine's page before it is chosen (story 6.1,
`page` in the bible). The spot gives its kind of trick more:

| Spot | Built things it stands for (story 12) | What it gives |
|---|---|---|
| Stairs | stair sets, the holy stair, the walking cathedral's steps | Flips add 3 more Style |
| Rail | handrails, the shrine's rail, velvet ropes, trench wire | Grinds add 3 more Style |
| Ledges | ledges, the nave's benches, plinths, brass labels | Grinds and manuals add 2 more Style |
| Ramp | ramps, organ pipes, trench walls, the flyover's broken end | Airs add 3 more Style |
| Bowl | craters, pots, the Deep End's coping | The first air each turn spins 180 more |
| Gap | the flyover's gap, a closed bridge, a ditch | Grabs add 3 more Style |
| Floor | black marble, a polished nave, the pool's floor | Manuals add 3 more Style |

- **Roped off.** An Attendant who ropes the spot off turns it off until that Attendant falls.
- **Eaten.** The Teeming who eat the spot turn it off for the rest of the fight.
- **The bosses' places are spots too.** The Pay Wagon stands at the city's gate (a gap); the Cook's camp holds the pots
  (a bowl); the lord's pool is the Deep End itself (a bowl), whose floor wakes and tips (10.4).

### 2.6 The foes' turn

Each foe acts as its intent showed. What each party does to her line is its want made into a threat (section 10.5).

### 2.7 The end of a fight (L76)

The fight is won when no foe stands and nobody the gods sent is still coming. A line still up when the last foe falls
is simply over. Nothing is paid for lingering, for overkill or for a big last landing. A spot's optional trick is a
thing done in the line (story 12: "grind every ledge, ring every bell, jump the gap") and pays at once, a little:
a card, a little coin, a little healing, or a tip (ask `T3-line-goal`).

### 2.8 Waiting costs more the longer it is held (LN180)

A line kept up behind full Block deals nothing until it lands, and every turn she keeps it up the foes act again: the
Levy take more coin while she rolls, foes gain Strength, the Huntsman's hit grows with spin she holds, and every
landing she does not make is a turn of their hits. The simulation's waiter, who covers every hit and rolls until a
landing would finish the fight, loses 24.8 / 25.1 health a fight in Act 1 against the searching player's 13.5 / 13.5,
and wins fewer fights in every act (section 14.8). No state stops the foes' threat for free: Block is spent fresh every
turn.

### 2.9 Every count on the screen (LN172, LN174)

| Count | What raises it | What spends it | What it does | What a player would say | The decision only it asks |
|---|---|---|---|---|---|
| Style (on the line) | every trick's Style, and Speed more for each | the landing; lost on a bail | the landing hits for it | "That's how hard it'll hit when I land." | what to put in the line this turn |
| Spin (on the line, in degrees) | air tricks only | the landing; falls to 0 on a ride (unless the gods' Air) | each 180 adds a third of the Style to the landing; 720 is a 720 | "Every half turn makes it land bigger, and two full turns is a 720." | whether to go up now, with low-Style airs |
| Speed (on the line) | each foes' turn the line rides out (+3); a few tricks | gone when the line lands or she bails | every trick added after it adds that much more Style | "Keep it rolling and every trick gets bigger." | whether to keep the line up one more turn |
| Cracks (on her board) | each gift taken from the gods | a crack goes when its debt comes due and is paid, or is let off | the next bail, or the act's boss, brings its bite and a Bailiff | "That's what I owe. It comes when I fall, or at the boss." | whether to take a gift, and whether to risk a fall |
| Health, Block, energy, coin | the chassis's | the chassis's | the chassis's | | |

Each module count does one job. Style and spin both size a landing, but Style is fed by every trick and spin only by
airs that carry little Style: one asks what to play, the other whether to go up. Speed asks whether to ride. Cracks ask
whether to take the gods' power.

## 3. The core mechanics, by their parts (LN177)

The core mechanics are **spin** (and the 720), **Speed** (the roll), and **the gods' debts**. The line's Style is the
chassis's damage under this game's name, and every card feeds it, so it is not counted as a core mechanic. The kinds of
trick are a smaller fourth count, read by the flow cards (7.3) and the spots.

| Mechanic | Makers, each a different shape | Payers | Multipliers | Converters | Cash-ins | Board parts and gifts |
|---|---|---|---|---|---|---|
| Spin | Frontside 180 (one, cheap), Backside 180 (one, with Block), 360 (two), 540 (three, rare), Wind Up (one, free, once a fight), Corkscrew (more when already spinning), Borrowed Air (two, with a debt) | Stalefish (+2 Style a half turn) | Double Spin (more spin, up to 360), Hang Time (every air into a spinning line spins 180 more, for the fight) | Ride the Spin (spin into Block) | the landing itself; the 720 that lets a Bailiff go | Crater Deck (every spot a bowl), the gods' Air (a ride keeps the spin), Plinth Label (a debt let off pays) |
| Speed | the ride (+3), Pump (+1, now), Hype Up (+3, now), Freestyle (+1) | Carve (+3 a Speed), Tailslide (+2 a Speed), Boardslide (+Speed again), Nosegrind (+Speed again, with Block) | Long Line (doubles Speed), Long Grind (each ride +2 more, for the fight) | Feeble (Style into Block) | the landing after a ride | Trench Trucks (+1 a ride), Brass Stopper (the first hit each foes' turn cannot knock her off), Velvet Rope (a bail still lands half), the gods' Grip |
| Debts | each gift; Borrowed Air; Take It (the Owing's and the Oathless's card) | Darkslide (+5 a debt), Cracked Nose (+3 a debt) | Black Bearings (every trick +1 while she owes) | Settle Up (a debt paid now for 6 health) | the 720 that lets a debt go | Bailiff's Hook (Bailiffs at half health), Wheels's Old Pair (two gifts to choose from), Plinth Label |

The sample pool of section 4 holds 41 pool cards: spin 11 strict (27%), Speed 9 strict (22%), debts 4 strict (10%),
against the floors of `docs/yard/research/reference-mechanic-share.md` section 8 (at least 6.7% strict and 12% wide each,
never fewer than five cards, at least three relics a mechanic, one of them the character's own). Debts are one card
short of five and under 12% wide: A3 adds at least two debt cards. Each mechanic has three or more board parts or gifts
that act on it. A3 counts the real pool against the floors.

## 4. The cards

Every card is a trick. "Kind" is the trick's kind (plain, flip, grind, air, manual, grab). "Sim" marks the cards the
simulation plays; all of these are. A raised card (a fix at a Rest) adds 3 to its Style, or to its Block where it has
no Style, or its own named step. The words are A3's to finish; the trick names are skating's common words (story 12).

**The starter (10): weak basics any deck could hold, no kind, no spin (LN77, LN297).**

| Card | Cost | Kind | Text |
|---|---|---|---|
| Ollie (x5) | 1 | plain | +6 Style. |
| Tuck (x4) | 1 | plain | 5 Block. |
| Kickturn | 1 | plain | +3 Style. 4 Block. |

**The pool (41 in the sample).**

| Card | Rarity | Cost | Kind | Text | Route |
|---|---|---|---|---|---|
| Frontside 180 | common | 1 | air | +3 Style. Spin 180. | air partner |
| Backside 180 | common | 1 | air | +2 Style. Spin 180. 3 Block. | air partner |
| Wind Up | common | 0 | air | Spin 180. Once a fight. | air partner |
| Corkscrew | uncommon | 1 | air | +2 Style. Spin 180, and 180 more if your line already spins. | air partner |
| 360 | uncommon | 2 | air | +4 Style. Spin 360. | air payoff |
| 540 | rare | 2 | air | +3 Style. Spin 540. | air payoff |
| Stalefish | uncommon | 1 | grab | +4 Style, and 2 more for each half turn in your line. | air payoff |
| Double Spin | rare | 2 | air | Your line spins as much again, up to 360 more. | air payoff |
| Hang Time | rare | 1 | air | For the rest of this fight, each air into a line that already spins, spins 180 more. Once a fight. | air payoff |
| Ride the Spin | uncommon | 1 | manual | 3 Block for each half turn in your line. | air and roll partner |
| Kickflip | common | 1 | flip | +8 Style. | plain |
| Heelflip | common | 1 | flip | +6 Style. The front foe is Shaken (your next landing on it hits half again). | plain |
| Hardflip | uncommon | 2 | flip | +16 Style. | plain |
| Tre Flip | uncommon | 1 | flip | +4 Style, and 3 more for each flip already in your line. | plain |
| 50-50 | common | 1 | grind | +5 Style. 5 Block. | roll partner |
| Boardslide | common | 1 | grind | +6 Style. Its Speed counts twice. | roll partner |
| Nosegrind | common | 1 | grind | +4 Style. 4 Block. Its Speed counts twice. | roll partner |
| Lock In | uncommon | 1 | grind | +2 Style. 8 Block. | roll partner |
| Feeble | uncommon | 2 | grind | Block equal to half your line's Style. | roll partner |
| Tailslide | common | 1 | grind | +3 Style, and 2 more for each Speed. | roll payoff |
| Carve | uncommon | 1 | manual | +2 Style, and 3 more for each Speed. | roll payoff |
| Long Line | rare | 1 | manual | Double your line's Speed. Draw 1. | roll payoff |
| Long Grind | rare | 1 | grind | For the rest of this fight, each ride gives 2 more Speed. Once a fight. | roll payoff |
| Pump | common | 1 | manual | Speed +1, then +2 Style. | roll partner |
| Bail Roll | common | 1 | plain | 8 Block. | roll partner |
| Manual | common | 1 | manual | +4 Style. Draw 1. | plain |
| Nose Manual | common | 0 | manual | +3 Style. | plain |
| Indy | common | 1 | grab | +5 Style. 4 Block. | plain |
| Melon | common | 1 | grab | +6 Style. Every foe is Dizzy (its next hit is a quarter less). | plain |
| Shove-it | common | 1 | flip | +3 Style, and 2 more for each kind of trick in your line. | flow payoff |
| Method | uncommon | 1 | grab | 4 Style for each kind of trick in your line. | flow payoff |
| Freestyle | rare | 2 | grab | 5 Style for each kind of trick in your line. Speed +1. | flow payoff |
| No Comply | uncommon | 0 | plain | +2 Style. Your next trick counts as every kind. | flow partner |
| Scope the Spot | common | 0 | plain | Look at the top 3 of your draw pile; put any on the bottom. The second time this turn, draw 1 too. | deck manipulation |
| Line It Up | uncommon | 1 | plain | Draw 2. Put a card from your hand on top of your draw pile. | deck manipulation |
| Hype Up | uncommon | 1 | plain | Your line's Speed +3. Once a fight. | plain |
| Kick Out | common | 1 | plain | 6 damage to the front foe now. | plain |
| Darkslide | rare | 2 | grind | +5 Style for each debt you owe. | dark payoff |
| Cracked Nose | uncommon | 1 | flip | +4 Style, and 3 more for each debt you owe. | dark payoff |
| Borrowed Air | uncommon | 1 | air | +3 Style. Spin 360. You owe the gods one more. | dark partner |
| Settle Up | uncommon | 1 | plain | Pay your newest debt now: lose 6 health. Once a fight. | dark partner |
| Take It (the gods') | none | 0 | plain | Gain 2 energy. Draw 2. You owe the gods one more. Once. | never in the pool |

**Deck manipulation stacks (L26).** Scope the Spot draws a card the second time in a turn, so two copies do more than
twice one. A 720 needs two or three airs in one hand (2.3), so a deck that scopes twice finds it far more often than one
that scopes once; Line It Up sets the next turn's hand for a line kept rolling.

## 5. The risk module: `owing`, the dark gods

### 5.1 The offer

- **Where.** At the first stash (the story's opening choice, row 1.5 of Act 1) and at every Rest stop, through the
  module's own act between fights (`hub`). One gift is offered (two with Wheels's Old Pair), and it can always be
  refused. The bible's `gods/offer/act-N`, `gods/taken/act-N` and `gods/refused/act-N` lines are said there.
- **Inside a fight.** The Owing and the Oathless put Take It on top of her draw pile: power now, one more debt.

### 5.2 The gifts (given first, for the rest of the run)

| Gift | What it does | Who it is for |
|---|---|---|
| Speed | +1 energy every turn. | everyone |
| Air | A ride does not bring her line out of its spin. | air: a 720 built over two turns (the Floating Man's gift, story 7.2) |
| Grip | While her line is rolling, her Block does not fall away at the start of her turn. | roll |
| Nerve | Draw 1 more card every turn. | everyone |
| Luck | Once a fight, a bail does not happen. | roll and air |

### 5.3 The debt (collected later, never at the gift; LN262)

- **Shown.** Each debt is a crack of dark light in her board, in every picture, until it is paid or let off (story 6.5).
- **When it comes due.** At the start of her turn after a bail, the oldest debt comes due. At an act's boss one debt
  comes due at the first turn; at the last boss every debt still owed comes due, one Bailiff at a time. No debt
  outlives the run. Nothing comes due on a counted turn (L75): a bail is her own fall, and a boss is a place.
- **What it costs.** It bites at once (10 health in Act 1, 12 in Act 2, 15 in Act 3: "We'll take it out of you later")
  and a **Bailiff** comes in (30, 42 or 54 health; he hits for 9, 11 or 13 and 2 more each turn). He shows his intent
  and acts that turn. When he falls, the debt is paid. While he stands the room is not cleared.
- **The 720 lets it go (LN263, LN264).** A 720 landed while a Bailiff stands sends him away and gives back the bite,
  and the gods say the owner's line. That is the only way out, and it is a trick done with the collector in the room.
- **Measured** (section 14.4): a debt that comes due costs 13 to 21 health on average (the bite and the Bailiff's
  hits), 5 to 7 for an air deck that sends its Bailiffs away.

### 5.4 Writes none of the defining module's state (L62)

`owing` keeps its own state only: the debts owed, the gifts held, the bails it has heard, the debts queued. It reads the
line's public state (the bail count, the landing's spin), as beast's dare reads the cage. Every cost it charges goes
through the chassis: a loss of health (the bite), an arrival (the Bailiff), a card on the draw pile (Take It, the
Owing's `addJunk` intent). It bills only at the start of her turn, after the bail it heard, so a drawback lands on a
later turn and never takes the line, its spin or its Speed. The gifts that change the line (Air, Grip, Luck) are run
facts the defining module reads; the risk module never writes the line.

## 6. Growth systems that multiply (L9, L122)

Four systems, each grown between fights, and each multiplying the others inside a landing:

1. **The deck** (card picks, Wheels's cart, removal): how many tricks a line holds, their Style, their spin and Speed.
2. **Board parts** (the stash, Stash stops, hard fights, bosses, Wheels's cart): rules on the line (Crater Deck, Brass
   Stopper, Trench Trucks, Flyover Tail, Velvet Rope, Black Bearings).
3. **Fixes at a Rest** (one trick raised a tier): +3 Style or Block or a named step on a trick that is played every
   fight.
4. **The gods' gifts**: energy, a card, Block kept, spin kept, a bail forgiven, each at a debt.

How they multiply in one landing: the landing is (the sum over tricks of their Style plus Speed) times (3 plus spin) over
3. The deck sets how many tricks and how much Style each; Speed multiplies with the number of tricks; spin multiplies the
whole sum; parts and gifts change any of the three (energy and draw are more tricks; Air keeps spin; Grip keeps the
Block that keeps the ride). Snowballing is the genre and stays (L133): a line ridden three turns with a 540 on top lands
for 150 and more.

## 7. Archetypes and their routes (L25, P1, LN137)

Each route has a scaler (what grows with a count the game keeps) and what the player arranges to feed it. Section 14.5
reads each three ways.

### 7.1 Air: the 720 (scaler: spin)

- **Arranged:** airs (none in the starter), Corkscrew and Hang Time (spin that grows when the line already spins),
  Double Spin, Stalefish, Scope the Spot twice to bring two airs into one hand, bowls on the map, Crater Deck, and the
  gods' Air, which keeps spin through a ride.
- **Its break:** every landing a 720, at seven thirds of a line that also holds Stalefish, and every Bailiff sent away.
  With the gods' Air it takes every gift and pays almost nothing for it.
- **Its cost:** airs carry little Style; the Huntsman hits harder for every half turn held through his turn; the Wrights
  and Mummers make her next air spin 180 less; a 720 needs two or three airs in one hand or two turns of riding.
- **Late decisions:** which Bailiff to keep standing until a 720 comes; whether to hold spin through the Huntsman.

### 7.2 Roll: the long line (scaler: Speed)

- **Arranged:** Block tricks to ride safely, Pump, Long Line, Long Grind, Carve, Tailslide, Boardslide, Brass Stopper,
  Trench Trucks, the gods' Grip and Luck.
- **Its break:** a line ridden three turns with Carve and Long Line on top lands for 150 and more; in the stress fight
  it reaches 73 to 84 damage a turn late against 20 among random cards.
- **Its cost:** a rolling line deals nothing until it lands; every turn it rides needs Block that grows no Style; a hit
  past Block loses everything; every boss stops it one turn in three (the Cook grabs, the lord polishes and tips).
- **Late decisions:** when to land (the turn before a grab or a polish), how much Block to give up for Style.

### 7.3 Flow: every kind (scaler: kinds of trick in the line)

- **Arranged:** one trick of each kind (flip, grind, air, manual, grab), Method, Freestyle, Shove-it, No Comply, Flyover
  Tail. It pays for variety (L28) where the spots and the parts each push one kind.
- **Its break:** Freestyle with five kinds in a rolled line; Flyover Tail lands it for half again.
- **Its cost:** a spot favours one kind; a hand of five holds three kinds most turns, so the line wants to ride.
- **Finding:** its count reads nearly as high among random pool cards (14.5): every pool card has a kind. Fork F3.

### 7.4 Dark: owing (scaler: debts owed)

- **Arranged:** the gods' gifts, Borrowed Air, Take It, Darkslide, Cracked Nose, Black Bearings, Bailiff's Hook,
  Settle Up, and a 720 partner to send Bailiffs away.
- **Its break:** two gifts and two debts: 52 damage a turn in the stress fight against 14 among random cards.
- **Its cost:** every debt bites and brings a Bailiff at a bail and at a boss; at the last boss all of them.
- **Finding:** weakest in whole runs (14.4): it pays the whole bill at every boss unless it lands 720s. Fork F4.

### 7.5 Board parts (L21, L28, B1.4)

| Part | Found | What it does | Row |
|---|---|---|---|
| Cathedral Bearings | Act 1 | The first trick each turn adds 3 more Style. | |
| Slate Griptape | Act 1 | The first turn of a fight: 8 Block. | |
| Bell Trucks | Act 1, the bells | A landing of three or more tricks gives 5 Block. | |
| Crater Deck | Act 2, the craters | Every spot is a bowl for her. | air |
| Trench Trucks | Act 2, the trench | Each ride gives 1 more Speed. | roll |
| Brass Stopper | Act 3, the plinths | The first hit each foes' turn cannot knock her off. | L21: removes the bail |
| Velvet Rope | Act 3 | A bail still lands half the line on the front foe. | L21 |
| Flyover Tail | Act 2, the flyover | A landing with four or more kinds lands for half again. | L28 |
| Plinth Label | Act 3 | A debt let off: heal 8, and 1 more energy next turn. | B1.4: raises the upside |
| Bailiff's Hook | a Bailiff's | Bailiffs come in at half health. | B1.4: softens the cost |
| Black Bearings | the gods' stash | While she owes, every trick adds 1 more Style. | B1.4 |
| Wheels's Old Pair | Wheels's cart | The gods offer two gifts to choose from. | B1.4 |

### 7.6 Buffs and debuffs, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| Shaken | a foe | Heelflip | the next landing on it hits half again |
| Dizzy | every foe | Melon | each foe's next hit is a quarter less |
| Wobble | her | the Wrights, the Mummers | her next air spins 180 less |
| Grabbed | her | the brutes' grab when her line is down | she cannot roll next turn |
| Polished | her | the Attendants; the lord's floor | she cannot roll next turn |

A3 adds a reader for each foe status (a trick that pays for a Shaken or Dizzy foe), as the floors ask.

### 7.7 Snowballing, stacking and cost (L133, L26, P1, LN139, LN141, LN297)

- **Snowballing stays.** Speed and spin multiply; a ridden line with spin is the game's spike. P1: the roll's upside is
  large and its cost is steep (a bail loses all of it), and neither is averaged down.
- **LN139.** The gifts keep no card's place, so their price is the debt; the parts keep no place either and each lifts
  one route's count, never every card at once. Speed lifts every trick, starters too, but only after a ride the player
  chose and paid for in Block.
- **LN141.** Block that keeps a line up also grows it (Speed): the roll pays twice for one play. It is the route to
  watch; section 14.5 measures it beside the others.
- **LN297.** No scaler counts what the deck starts with: the starter has no spin, no kind and no debt, and Speed comes
  from riding, not from cards it holds. Read on the starter and the payoffs alone, each scaler's count is 0 (spin,
  Speed, debts) or 0.23 to 0.29 (kinds, the payoffs' own) (14.5).

## 8. Hidden intent, and the answer to it (B5.23)

- **Who hides.** The Huntsman (Act 2's hard fight) and the Forewarned (Act 3, "an end they have already seen").
- **The answer, seen and chosen.** While her line holds spin she sees every intent. One air played first shows them.
  Without spin, rolling into a hidden intent is a gamble she takes knowingly; landing is always safe from it.
- **How much is hidden.** Two parties of fifteen; their fights are 236 of 3,669 fights in the simulation's runs (dev).

## 9. The example fight, turn by turn

**Act 3, *The Masks* (a3-masks), a pool fight at a floor (manuals add 3 more Style).** Scuff has 58 of 80 health. She
took the gods' Air at Act 3's first Rest and owes one debt. Her board has Cathedral Bearings (the first trick each turn
adds 3 more Style). Two of the Forewarned stand in the row, 30 health each; their intents are hidden while her line has
no spin. (The first will raise 12 Block and swing for 4; the second will swing for 13.)

**Turn 1.** Hand: Ollie, Ollie, Manual, Pump, Lock In. No air, so the Forewarned stay hidden.

- Manual: 4, +3 for the floor, +3 for the bearings: Style 10. She draws a Tuck.
- Pump: Speed 1, then 2 +1 Speed +3 floor: Style 16.
- Lock In: 2 +1 Speed: Style 19, and 8 Block. Energy spent.
- She rolls on, gambling that their hits come under 8. The first swings for 4 (Block 8 takes it, 4 left); the second
  swings for 13: 4 blocked, 9 through. She is knocked off. The line, 19 Style, is lost. 58 to 49.

**Turn 2.** She bailed, so the gods collect: her debt comes due. The bite: 49 to 34. A Bailiff comes in, 54 health,
Hook 13. Hand: Frontside 180, Corkscrew, Wind Up, 360, Ollie.

- Frontside 180: 3 +3 bearings: Style 6, spin 180. Her line spins: the Forewarned show. The first swings for 13; the
  second raises 12 Block and swings for 4.
- Wind Up: spin 360. Corkscrew: +2 Style, spin 180 and 180 more because the line spins: 720. Ollie: Style 14.
- She lands on the second Forewarned (30): **a 720**, seven thirds of 14: 32. It falls, and the 2 left run on into the
  first one's 12 Block.
- A Bailiff stands and she landed a 720: the gods let the debt go. **"yeah, consequences are for other people."** The
  Bailiff leaves, and the bite comes back: 34 to 49. She owes nothing and keeps the Air.
- The first Forewarned swings for 13: 49 to 36.

**Turn 3.** Hand: Ollie, Tuck, Kickflip, Stalefish, Backside 180. The last Forewarned (30 health, its 12 Block gone at
its turn's start) is hidden until she spins.

- Backside 180: 2 +3 bearings: Style 5, spin 180, 3 Block. It shows: raise 12 Block, swing for 4.
- Kickflip: Style 13. Tuck: 8 Block in all.
- Landing now would hit for 17. She rolls on instead: 8 Block covers a 4. It swings, nothing gets through, and it
  raises 12 Block. Her line rides out the turn: Speed 3, and the gods' Air keeps its spin at 180.

**Turn 4.** Her Block falls away. Hand: Ollie, Ollie, 360, Lock In, Tuck. It intends a swing for 13 (shown: her line
spins).

- 360: 4 +3 Speed +3 bearings: Style 23, spin 540.
- Ollie: 6 +3 Speed: Style 32. Energy spent.
- She lands: twice 32, 64, into 30 health and 12 Block. It falls. The fight is won in four turns, at 36 of 80.

What the fight asked: whether to roll blind into a hidden intent (it cost her a debt), when to show the intents (an air
first), whether to spend the 720 on the foe or keep the Bailiff standing for it (both: the landing hits a foe, and the
720 sends the Bailiff off), and whether to land 17 now or ride for 64.

## 10. The world around the line

### 10.1 The built things of a fight (story 12)

| Built thing the story names | Its place in the mechanic |
|---|---|
| Stairs, handrails, ledges, bells, organ pipes, a marble floor, a shrine of hung wheels, a cathedral on legs | The spot of each Act 1 fight (2.5): stairs for flips, rails for grinds, ramps and pipes for airs, the marble floor for manuals |
| The Pay Wagon, its strongbox and cannon | The Act 1 boss: a strongbox that takes coin, a cannon that hits; the gate is a gap |
| Trench walls, crater rims, wire, a wrecked tank, the flyover's broken end | Act 2's spots: the trench a ramp, craters and pots bowls, the flyover a gap |
| Pots and spits; the Cook's pot with Nibs over it | The Cook's bowl; his grab and his stir (10.4) |
| Plinths, ropes, brass labels, brass stoppers, pool coping, a stair set, a ditch | Act 3's spots; the Attendants rope them off; Brass Stopper and Velvet Rope are parts made of them |
| The pool floor that wakes | The lord's boss fight: the floor tips (no rolling next turn) |
| Her board: wood, parts, cracks | Board parts (7.5) and the gods' cracks (5.3) |
| Velvet's board, wheels never touching | The gods' Air and Luck: never coming down is the gift and its price |

### 10.2 What is made from what

- A card found (a fight's pick, Wheels's cart) is a trick she can do.
- A board part is made of the place it came from (Cathedral Bearings, Trench Trucks, Crater Deck, Brass Stopper, Velvet
  Rope, Plinth Label), found at a Stash, a hard fight or a boss, or bought.
- A fix at a Rest is a trick raised a tier.
- A gift is made of a debt; a crack in the board is made of a gift.
- A 720 is made of airs in one hand, or of airs over two turns with the gods' Air.
- Coin is made of fights and lost to the Levy and the Licensed; Wheels turns it into tricks, parts and removals.

### 10.3 Between fights (B5.14-office)

Every service is a stop of the zine's page, the same in every act, taken in place of a fight.

| Stop | What it does | What it costs |
|---|---|---|
| Rest | Heal 30% of her health, or fix one trick. The gods make their offer. | the stop |
| Shop (Wheels's cart) | Tricks, parts and cans for coin; a trick taken out for coin | the stop |
| Stash | A board part, taken or left, with the zine's note | the stop |

### 10.4 The bosses, as the rules hold them (LN74)

- **The Pay Wagon** (Act 1, 140 health, a gap). Requisition: takes 15 coin and fires for 7. Cannon: 16. Load: raises 12
  Block, fires for 5, and every shot after hits 2 harder. It starts at once and ramps; its coin turns are threats with
  a hit in them (ask `T1-threat-loot` reads the coin).
- **Gristle the Cook** (Act 2, 150 health, a bowl). Grab: pulls a line that is up down at half, or Grabs her (no roll
  next turn), and hits for 8. Cleaver: 16. Stir the pot: mends 6, hits for 6, and every hit after is 2 harder. He
  starts at once and ramps. Nibs hangs over the pot; the story frees him, the rules do not need to.
- **Lord Alabaster** (Act 3, 300 health, the Deep End's bowl). The floor tips: no rolling next turn, and 12. Polish
  strike: 24. Fill it in: raises 20 Block, hits for 8, and every hit after is 3 harder. At half health he buys the
  gods' power: every hit 6 harder. Nothing about the sand is timed (L75). At this fight every debt still owed comes due.
- A very strong deck may fell any of them on its first turn; nothing forbids it.

### 10.5 Each party's want as a threat (LN259 to LN261, LN269, LN273)

| Party | Its want | What it does to her line | What it asks |
|---|---|---|---|
| The Levy | her loot | takes coin, more while she rolls | land fast, or lose coin |
| The Provosts | an example | a bail costs her 6 more | do not bail near them |
| The Sisters of the Stair | her back up the stair | every landing costs her 3 | land fewer, bigger lines |
| The Wrights | her wheels | her next air spins 180 less | build spin around them |
| The Unbending | her standing still | heavy Block; take double from a landing with 360 or more | one spun landing, not many small |
| The Attendants | her off the ground | polish (no roll next turn); rope the spot off | land every turn; fell the one who roped |
| The Greedyguts | to eat her | grab: a line up is pulled down at half; they mend | land before the grab |
| The Teeming | the ground under her | many small hits (each must be covered to ride); eat the spot | Block for every hit, or land |
| The Owing | her to take the offer | Take It on her draw pile | refuse, or take and pay |
| The Licensed | her loot, licensed | take more coin | land fast |
| The Huntsman | the fastest thing | hidden; hits 4 harder for each half turn in her line | spin to see him, land before he hits |
| The Mummers | her to fall on cue | every foe hits harder; her next air spins less | fell them first |
| The Oathless | her signed up | Take It; hit 4 harder while she owes | owe nothing |
| The Forewarned | her turned back | hidden; heavy Block | spin to see them |
| The Bailiffs | what she owes | come with a debt; hit harder each turn | fell him, or land a 720 |

### 10.6 The run on the zine's page (`MapRules`)

The page is the story's (6.1 to 6.3): branching roads, every stop's kind and every fight's party and spot shown ahead,
forward only.

| Kind (the key's word) | `StopDoes` | What it pays |
|---|---|---|
| Fight | `fight`, tier `normal`, `named`, `dealt: "entered"` | a card pick, 16 to 20 coin |
| Hard fight | `fight`, tier `elite`, `named`, `dealt: "entered"` | a board part, a card pick at better odds, 32 to 40 coin: a harder fight pays more |
| Stash | `prize`, `relics: 1` | a board part, taken or left |
| Rest | `either` of `rest` and `study` | heal or fix one trick; the gods' offer through `owing`'s `hub` (ask `T3-hub-at-stop`) |
| Shop | `fence` | Wheels's cart |
| Boss | `last` | the act's boss; a rare part and a rare pick |

- **Rows.** 11 rows before the boss (the story's rows 1 to 11; its row 0 is the act's opening). **Width** `[2, 4]`;
  row 0 holds 2 or 3 first fights (the story's cold opens).
- **Spacing.** `first: [fight]`; `beforeLast: [rest]` (row 10, the story's row 11, all Rest); `from: { hardFight: 3,
  rest: 4, shop: 2, stash: 2 }` (the story's hard fights stand from its row 4); `notTwice: [hardFight, rest, shop,
  stash]`.
- **Scenes** (`RowScene`): home at the story's row 1.5 (before MapRules row 1), the midpoint at the story's row 6
  (row 5) and the late scene at its row 10 (row 9), each crossed by every road.
- **Counts.** Hard fight: at least 2 an act in Acts 1 and 2, each reached two ways (Act 3's pool holds one, so 1 there);
  Rest: at least 2 besides row 10; Shop: 1 to 2; Stash: 1 to 2.
- **Follow-ups** (`follows`): the bible's six pairs, dealt as the player enters.
- **What the simulation walked.** One road an act: three fights, a hard fight, a Rest, a fight, a shop, a fight, a hard
  fight (a fight in Act 3), a fight, a Rest, the boss.

## 11. The contract with the engine (the gate's first part; `docs/yard/harness/X4-contract.md`)

### 11.1 `line`, the defining module

| Member | What it does here |
|---|---|
| `id`, `role`, `secondWay` | `"line"`, `"defining"`, `false` |
| `writes` | `["line"]` |
| `init(es, run)` | an empty line: Style 0, spin 0, Speed 0, no kinds, down; the spot from the case's `mech` data (its shape, on) |
| `run` | none of its own: the gifts it reads are `owing`'s run facts |
| cards' `mech` | each card carries `{ line: { style, spin, kind, does } }`; a card's own Block and draw are core operations (`block`, `draw`, `scry`, `topdeck`) |
| `hooks.turnEnd(es, s, { payload })` | lands the line on the named foe (`dealHit` to each foe in the row from the target on, with the line's worth), or keeps it up; emits `landed` (spin, Style, dealt) or `rolled` |
| `endTurn` | the payload `land:<uid>` or `roll`; `menu` lists a landing on each standing foe and the roll; `problem` refuses a roll when Grabbed, Polished or the floor tips; `search.seeds` every landing and the roll; `name` "Land on the Forewarned" / "Roll on" |
| `beforeBlock(es, s, hit)` | sees every hit while the line is up: if Block will not cover it, the line is lost (a bail) and `bails` rises; the hit itself passes as any hit |
| `enemyOp` | `grab` (pull a line down at half, else Grabbed), `polish`, `tip`, `rope`, `eat`, `wobble`, `hunt` (a hit that grows with the line's spin); `text` words each |
| `hitWords` | "and knocks you off if it gets through" while the line is up |
| `intentHidden` | the Huntsman and the Forewarned, unless the line holds spin |
| `progress` | the share of the foes' starting health gone, never falling |
| `value(es, s)` | an open line: its worth, at the leaf's price of a foe's health, times the chance it lands (0.75 in the simulation); Speed at 3 tricks a turn |
| `cardText`, `scales` | each trick's words at its tier; `scales`: Stalefish "half turns in your line", Carve and Tailslide "Speed", Method, Freestyle and Shove-it "kinds of trick in your line", Darkslide and Cracked Nose "debts you owe", Tre Flip "flips in your line" |
| `counts` | Style, Spin, Speed, with 2.9's words |
| `observe`, `tell` | the line's tricks, Style, spin, Speed, whether it is up, the spot; "The line lands for 32 on the Forewarned." |

### 11.2 `owing`, the risk module

| Member | What it does here |
|---|---|
| `id`, `role`, `writes` | `"owing"`, `"risk"`, `["owing"]` |
| `run` | `init`: no debts, no gifts; `close`: carries the debts and gifts; `carried`: "owes the gods 2" |
| `hub` | at the first stash and at a Rest: the gift (or two), each `{ payload, name, price: "a debt", gives }`, and refuse |
| `init` | the run's debts; at a boss, one queued (Acts 1 and 2) or all (Act 3) |
| `hooks.turnStart` | reads the line's `bails`; a new bail queues the oldest debt; a queued debt with no Bailiff standing comes due: `loseHp` (the bite), `addEnemy` (the Bailiff) |
| `hooks.turnEnd(es, s, { heard })` | a `landed` heard with spin at 720 or more while a Bailiff stands: the Bailiff leaves (`defeatEnemies`, fled), the bite is healed, the debt is let off, the owner's line is said (`emitMech` with `gods/let-off`) |
| `cleared` | `most: 3`: a debt queued when the room clears still comes in |
| `value` | minus each debt owed at what it costs when it comes due |
| `counts` | Cracks, with 2.9's words |

### 11.3 The gate's third part (L62), by structure and by test

`owing` is given only its own state; its `writes` is `["owing"]`; every risk member runs under the engine's comparison
of the defining module's JSON before and after; its bills land at a turn's start through `loseHp` and `addEnemy`. The
gifts that change the line are run facts the line reads, never a write. T4's test: a run of turns that bails and lands
720s, with the line's state hashed before and after every `owing` member, and one planted risk write that the probe
must catch.

### 11.4 What core lacks

| Need | Ask | Size |
|---|---|---|
| The gods' offer only at a Rest and at the first stash | `T3-hub-at-stop` | S |
| A spot's optional trick as a goal the line fills | `T3-line-goal` (K11's "a goal a module fills") | S |
| Coin taken read as a boss's threat | `T1-threat-loot` (filed) | S |
| The ending read by a run fact (a 720 let a debt off) | `T2-ending-by-fact` (filed) | S |

No card aims at anything but the landing's target, which the payload names, so no new aiming is needed.

## 12. What it costs to build (`engine-costs.md` section 3)

| Kind | Here | Core | Module | Client |
|---|---|---|---|---|
| K1 a trick chain within a turn | the line, cashed by the payload at the turn's end | none | M | S (the line's strip and counts) |
| K2 a bail | `beforeBlock` while the line is up | none | S | S (the line breaking) |
| K3 spin | a line count read at 720 in `tuning`, with the dated note | none | S | the Counter chip |
| K4 power now, cost later | `owing`'s run state, `hub`, bills at `turnStart` | S (`T3-hub-at-stop`) | M | cracks in her board |
| K5 a cost skipped by a feat | `owing` hears `landed` and reads the line | none | S | the Bailiff leaving |
| K6 many parties | fifteen parties' foes in the pack | none | content | art (T6, A3) |
| K7 loot taken | `gainGold` with a negative delta | none | S | gold on the run line |
| K8 eaten | the grab as a module operation; the brutes mend | none | S | the pull-down |
| K9 ground | the spot: one feature a fight, on or off | none | S | M (the spot's chip, roped or eaten) |
| K10 pursuit | not used: every fight is won by clearing the room | none | none | none |
| K11 sessions | spots' optional tricks as line goals | S (`T3-line-goal`) | S | the step line |
| K12 the pilot | payload of at most five landings and a roll; plays mostly order-free | none | S (`value`) | none |

In all: two S changes in core, a defining module of size M and a risk module of size M. The turn search sees a small
payload: a hand's plays add up and multiply, so order matters only for draw cards and for Corkscrew, Tre Flip and the
other cards that read the line before them; `value` prices the open line so a roll is not a blind spot (finding 11).

## 13. The copy checks (research section 7), each in a line

- **Warhammer 40,000**: nothing of it under its names or others; every party is a trope with its own name and want.
- **Its Chaos**: gods with no names, numbers, colours or marks; they sell and collect, and there is no road of gifts to
  daemonhood: a gift is one debt.
- **Its Orks**: the Greedyguts want to eat her, and their threat is a grab, not a fight for the fight.
- **Its Necrons and Trazyn**: the Attendants polish and rope ground; the lord takes ground, never people.
- **The Hellions, Harlequins, Kult of Speed**: the board, leaps and Speed come from skating's line, not a sky-gang.
- **Blood Bowl**: no turnover: a bail loses the line and never ends her turn early or her plays.
- **Grimdark Future**: no party name is one of its 27 (the story's).
- **Astartes; 1980s Games Workshop; 2000 AD**: the look's, not the turn's.
- **2000 AD's Chopper**: the Levy want her loot; nobody arrests her.
- **Tony Hawk's Pro Skater**: no two-minute session, no score, no special meter; a line hits a foe when it lands.
- **Grab Your Deck**: no fused tricks, no balance pips, no stickers; manuals and grinds raise nothing by kind; a line
  is lost to a foe's hit, not to a meter.
- **Skate Summer**: no balance track and no placement; the landing is a choice of foe.
- **Balatro**: Style times spin is the founder's score, but foes act every turn, there are no hands to rank and no
  joker row; parts are rules on the line, not a row of scorers.
- **Fights in Tight Spaces**: no grid, no movement, no End Combo card: the line lands by the turn's end payload, and it
  is lost to a hit, not to a move.
- **Neon White**: no card is a gun or a move; every card is a trick.
- **The Silent and the Watcher**: no cards-played counter and no stance: the line holds Style, spin and Speed.
- **Rollerdrome**: tricks reload nothing; the line itself is the hit.
- **Jet Set Radio; Bomb Rush Cyberfunk**: no turf, tags or crews; each party wants something of her.
- **Skate Story**: no deal as the run's frame; gifts are offers she may refuse at every Rest.
- **OlliOlli World**: the gods sell power that costs later; they do not judge her skating.
- **Hades' Chaos**: the gift comes first and the cost after it, at a fall or a boss, never at a gate in health.
- **The Binding of Isaac**: no heart price; the 720 sends a collector away and opens nothing.
- **Dead Cells' cursed chest**: the feat is a trick landed while the collector stands, not a count of kills.
- **Ghost Rider; Elric**: power by choice, skippable by a trick; no soul, no sword.
- **Monster Train's pact shards**: no shards and no threshold that opens a last god; the cost is a debt each.
- **Helldivers 2; Starship Troopers**: an empire chases her for coin; no stratagems.
- **Warcraft's orcs; the Terminator; Marvel's Collector; Alien; StarCraft's Zerg; Mad Max**: parties are drawn new by
  T6; their rules are a grab, a polish, a rope, many small bites, none of those works' own.
- **Darkest Dungeon's Hag; Zelda's Like Like**: no swallow; the grab pulls a line down.
- **Pac-Man**: no pellet turns a hunt; a 720 sends one collector away.
- **Untitled Goose Game**: the keepers polish and rope; nobody shoos.
- **Dead Space; MÖRK BORG; Lorelei and the Laser Eyes**: the look's.
- **Slay the Spire**: the kind's screen, but the attack is held in the air and can be lost on the foes' turn.
- **Mothlight** (house-38): nothing counts cards played; the line counts spin from airs and Speed from rides, and a
  bail can lose it.
- **Everybody Back In** (house-40): the gift comes first; the feat is a trick landed with the collector standing, not
  a bet named and met.
- **The King Below** (house-13): nothing fires in a row; the lord's ground is a spot that tips and is polished.
- **Her Mark** (house-10, house-41): the cost is the gods', due at a fall or a boss, and a trick sends it away; no foe
  fills a meter.
- **The Last Train Out of Hell** (house-48, house-49): nothing fires by itself; every hit is a landing she chose.

## 14. The simulation

Files and seeds as at the top of this document. Dev seeds 1 to 40; confirm seeds 10001 to 10040; no frozen seed. `N=40
./all.sh` writes every `out-*.txt`.

### 14.1 What it plays

- Every rule of sections 2 and 5, the 45 cards of section 4 (41 pool, three starter cards, Take It), the twelve parts
  of 7.5, the five gifts.
- Each act's fights as the story's page names them (party and spot): Act 1 eleven fights and three hard fights, Act 2
  nine and two, Act 3 eight and one; the three bosses of 10.4. Foe numbers are placeholders for A3.
- Scuff: 80 health, 3 energy, 5 cards. A run: one road an act (10.6), a card pick after each fight (three offered by
  rarity; a route-aware drafter keeps a deck's route and skips weak offers), a part after each hard fight and boss, a
  Rest that heals 30% below 55% health and fixes a trick above, the gods' offer at the first stash and at each Rest, a
  shop that buys a route card and removes a starter, and three quarters of the missing health back at each act's seam.

### 14.2 The players, over the same fights

- **Random:** plays affordable cards at random, rolls on 40% of the time.
- **Greedy:** every subset of the hand it can afford, each landing, scored one step ahead (after the foes' turn), and
  never rolls: the plain player who always lands.
- **Searching:** every subset with every landing and the roll, scored after the foes' turn, the best six each played
  out four times to the fight's end by a plain policy; a drawing card is played first and the turn planned again.

**Shown to play its plain plays (LN315's first condition).** The searching player ends a turn with 0.00 to 0.04 energy
unspent, and ends 0.1% to 5.6% of turns with energy and a playable card left (which cards were left is not read).
Population: every encounter of each act with the decks a searching run held at that
act's start (40, 37 and 30 decks, dev).

| Act | Player | Fights | Won % | Health lost a fight | Turns | Rolls a fight | Bails a fight | 720s a fight | Energy left a turn |
|---|---|---|---|---|---|---|---|---|---|
| 1 | random | 1200 | 49.8 / 49.1 | 61.1 / 61.5 | 8.3 | 2.5 | 1.98 | 0 | 0.81 |
| 1 | greedy | 1200 | 93.3 / 93.3 | 18.0 / 17.9 | 5.9 | 0 | 0 | 0 | 0.01 |
| 1 | searching | 600 | 99.8 / 99.8 | 13.1 / 13.4 | 4.8 | 1.4 | 0.03 | 0 | 0.00 |
| 2 | random | 888 | 57.5 / 58.5 | 55.9 / 56.4 | 6.9 | 1.7 | 1.11 | 0.08 | 0.93 |
| 2 | greedy | 888 | 99.3 / 98.5 | 11.4 / 12.6 | 3.9 | 0 | 0 | 0.11 | 0.01 |
| 2 | searching | 444 | 100 / 99.3 | 8.6 / 9.1 | 3.7 | 0.6 | 0 | 0.11 | 0.01 |
| 3 | random | 600 | 57.0 / 55.4 | 52.8 / 54.3 | 5.2 | 1.5 | 0.66 | 0.19 | 1.06 |
| 3 | greedy | 600 | 90.3 / 90.6 | 14.1 / 15.3 | 3.5 | 0 | 0 | 0.32 | 0.03 |
| 3 | searching | 300 | 94.7 / 94.6 | 10.5 / 11.9 | 3.0 | 0.7 | 0.01 | 0.28 | 0.04 |

| Whole runs (routes in turn, the gods' smart policy) | Runs | Won % | Reached Act 2 % | Reached Act 3 % |
|---|---|---|---|---|
| random | 40 | 0 / 0 | 0 / 0 | 0 / 0 |
| greedy | 40 | 0 / 0 | 42.5 / 47.5 | 35.0 / 37.5 |
| searching | 40 | 22.5 / 20.0 | 92.5 / 87.5 | 62.5 / 65.0 |

The searching player loses a quarter less health a fight than the greedy one and alone wins runs. The margin is the
roll: it rides about one turn in five when the foes' hits are covered, and it almost never bails (0 to 0.03 a fight),
because intents are shown; its bails are the hidden ones.

### 14.3 LN315's readings, in one place

1. **How often a run lands the trick that lets a debt go, and in which act.** Air runs under the smart policy: 30.0 /
   25.0% of runs in Act 1, 45.0 / 37.5% in Act 2, 32.5 / 20.0% in Act 3. Flow: 7.5 / 0, 5.0 / 0, 2.5 / 0. Dark: 0, 0,
   7.5 / 5.0. Roll and plain decks: never. 720s a run, air: 0.7 / 1.2 in Act 1, 4.7 / 5.1 in Act 2, 7.2 / 6.3 in Act 3;
   every other route under 1.1 an act. Rare across the field, repeatable for the deck built for it (research finding 3).
2. **The share of runs that take the dark gods' power, and what they win against runs that never do.** Under the
   smart policy every route takes gifts: 1.3 to 3.5 a run. Won %, smart against never: air 52.5 against 2.5 (37.5
   against 2.5), roll 10.0 against 2.5 (20.0 against 17.5), flow 25.0 against 17.5 (12.5 against 15.0), dark 5.0
   against 0 (0 against 0), plain 15.0 against 0 (7.5 against 0). Taking every offer: air 42.5 (72.5); every other route
   0 to 5. The power is worth taking with judgement and ruinous taken blind, except for air.
3. **What a debt costs when it lands, against what the power gave.** A debt that comes due costs 13.4 to 20.7 health
   (13.8 to 20.6 confirm), the bite and the Bailiff's hits, over the arms where debts came due; an air deck's 4.6 to
   7.2, because its 720s send Bailiffs away and give the bite back. What the power gave: the smart-minus-never points above.
4. **Whether any route, once online, cruises (LN296) or counts what a deck starts with (LN297).** No route cruises:
   after its route comes online, air loses 8.4 health a fight (7.5 before), roll 9.6 (6.8 before), dark 11.2 (9.1);
   fights last 2.5 to 4.1 turns; air closes 6.9 / 9.2% of them in one turn, roll 0.2 / 0%, dark 19.8%; 28 to 77% of
   them still hold a roll or a card held back. No scaler counts the starter (7.7, LN297).
5. **How many parties' fights differ in what they ask.** 11 of 15 on dev seeds, 12 of 15 on confirm (14.7).

### 14.4 The dark gods, by route and arm

Searching player, 40 runs a route and arm, dev (confirm). "Let off" counts debts a 720 sent away.

| Route | Arm | Won % | Gifts a run | Debts come due a run | Health a debt cost | Let off a run |
|---|---|---|---|---|---|---|
| air | never | 2.5 (2.5) | 0 | 0 (0.1) | - | 0 (0.1) |
| air | smart | 52.5 (37.5) | 1.6 | 1.6 | 6.6 (7.2) | 1.1 (0.8) |
| air | always | 42.5 (72.5) | 4.8 | 4.5 (4.8) | 5.7 (4.6) | 3.0 (3.4) |
| roll | never | 2.5 (17.5) | 0 | 0 | - | 0 |
| roll | smart | 10.0 (20.0) | 2.1 | 2.1 | 20.7 (20.3) | 0 |
| roll | always | 0 (0) | 5.0 | 3.5 (3.8) | 20.5 (20.6) | 0 |
| flow | never | 17.5 (15.0) | 0 | 0.5 (0.4) | 15.8 (16.1) | 0 |
| flow | smart | 25.0 (12.5) | 1.3 | 1.7 (1.4) | 13.4 (14.7) | 0.1 (0) |
| flow | always | 0 (2.5) | 4.9 | 4.0 (4.1) | 15.1 (15.8) | 0.3 |
| dark | never | 0 (0) | 0 | 1.0 (0.9) | 15.5 | 0.1 (0) |
| dark | smart | 5.0 (0) | 3.5 | 2.8 (3.0) | 13.7 (15.0) | 0.1 |
| dark | always | 5.0 (0) | 4.7 | 3.4 | 14.2 (13.8) | 0.1 |
| plain | never | 0 (0) | 0 | 0 (0.1) | - | 0 |
| plain | smart | 15.0 (7.5) | 1.6 | 1.6 | 15.2 (15.4) | 0 |
| plain | always | 0 (0) | 4.8 | 3.6 | 16.3 (16.8) | 0 |

Two findings, each with its theory (LN85, LN86):

- **Air needs the gods' Air, and with it wins most.** Without gifts an air deck lands 720s (2.4 / 3.0 a run in Act 2)
  but its airs carry little Style, so it wins 2.5%. The gods' Air keeps spin through a ride, which turns two turns of
  airs into a 720 that lands for seven thirds of both turns' Style, and every 720 sends a Bailiff away. The route's
  whole height sits on one gift. Fork F1 moves it.
- **Roll and dark pay the whole bill.** They land no 720s, so every debt bites and every Bailiff must be felled; at
  the last boss every debt comes due at once. Roll's runs die at the bosses, which stop a roll one turn in three. Fork
  F2 and F4.

### 14.5 The routes, each scaler three ways

Each route's deck is eight starters with its payoffs, padded with starters (alone), with its partners and its part
(partners; dark's with two gifts and two debts), with random pool cards in place of the partners (random), and a plain
deck of random pool cards (plain). Each plays an eight-turn stress fight against a 999-health dummy that hits twice a
turn and harder each turn (a line still up at the end lands then), and the Act 2 boss. 40 a variant, dev (confirm).

| Route | Variant | Damage a turn, turns 1-8 | Turns 1-2 | Turns 5-8 | Scaler's count | The Cook: won %, health lost |
|---|---|---|---|---|---|---|
| air (spin) | alone | 10.8 (10.5) | 11.9 | 10.5 | 0 | 0, 80 |
| | partners | 18.5 (18.5) | 19.7 | 19.0 | 2.29 (2.17) | 100, 60.2 |
| | random | 14.8 (14.5) | 13.6 | 15.8 | 0.70 (0.61) | 67.5, 68.2 |
| | plain | 15.0 (14.7) | 13.7 | 14.2 | 0.40 | 80.0, 59.7 |
| roll (Speed) | alone | 10.8 (10.7) | 13.3 | 10.2 | 0 | 7.5, 79.7 |
| | partners | 46.8 (49.3) | 6.1 | 73.0 (84.2) | 10.03 (10.63) | 100, 38.8 |
| | random | 20.4 (20.7) | 13.3 | 19.9 | 0.94 (1.47) | 95.0, 48.6 |
| | plain | 15.5 (14.2) | 13.8 | 15.6 | 0.01 | 82.5, 59.0 |
| flow (kinds) | alone | 10.6 (10.4) | 12.3 | 10.3 | 0.23 (0.29) | 0, 80 |
| | partners | 22.2 (22.5) | 21.8 | 19.9 | 1.72 (1.82) | 100, 34.1 |
| | random | 15.3 (15.1) | 14.7 | 15.3 | 1.33 (1.46) | 77.5, 63.3 |
| | plain | 15.0 (14.4) | 13.8 | 14.6 | 1.37 | 90.0, 60.6 |
| dark (debts) | alone | 10.6 (10.8) | 12.0 | 10.5 | 0 | 0, 80 |
| | partners | 52.4 (52.6) | 43.5 | 57.4 | 5.04 (4.95) | 100, 30.7 |
| | random | 14.1 (13.5) | 12.6 | 14.8 | 0.18 (0.17) | 57.5, 67.8 |
| | plain | 15.2 (14.3) | 13.3 | 14.9 | 0.07 | 80.0, 60.0 |

- No payoff reaches its height alone: every "alone" deck is weaker than a plain deck (10.6 to 10.8 against 14 to 15).
- Every route reads higher with its partners than among random cards: air 18.5 against 14.8, roll 46.8 against 20.4,
  flow 22.2 against 15.3, dark 52.4 against 14.1.
- **Flow's count asks little.** Kinds in a landing read 1.33 among random cards against 1.72 with partners (77% / 80%),
  because every pool card has a kind. Its damage still separates (22.2 against 15.3) because its payoffs read kinds the
  partners bring together. Fork F3.
- Roll's height is late (6.1 a turn early, 73 to 84 late): it builds a line and lands it. Air's in this measure is low
  because its partners here hold no gift (14.4).

### 14.6 Each rule tried the other way

Searching runs, routes in turn, smart gods, 40 a rule.

| Rule | Won % | 720s a run | Rolls a fight | Health lost a fight |
|---|---|---|---|---|
| as drafted | 20.0 / 22.5 | 3.4 / 2.9 | 0.7 | 8.8 / 8.3 |
| no rolling: every line lands at its turn's end | 0 / 0 | 2.0 / 1.5 | 0 | 10.8 / 9.8 |
| a ride keeps its spin for everyone | 25.0 / 17.5 | 4.1 / 2.7 | 0.7 | 8.4 / 8.1 |

Rolling carries the game: without it the same player wins no run. Keeping spin through a ride for everyone moves
nothing clearly at 40 runs; the draft keeps it as the gods' gift, so it is a choice with a price.

Two earlier forms of the rules were changed by measures before this table (the numbers of those forms are in the
seat's notes): spin kept through every ride made air land a 720 in most fights from Act 1; a landing of half again a
half turn (in place of a third) made air the only route that won runs.

### 14.7 What each party asks (LN273, LN315 reading 5)

Every fight of searching runs, 40 runs a route and four routes, grouped by the party of the fight's first foe, dev
seeds (confirm in the column after the slash where it differs). A party "asks differently" where its fights move one
of these from the average by the margin given: rolls a turn by 0.08, Block a turn by a quarter, spin at a landing by
0.35 half turns, coin lost 5 a fight, pulled down 0.2 a fight, bails 0.15 a fight.

| Party | Acts | Fights | Rolls a turn | Block a turn | Spin at a landing | Coin lost a fight | Health lost a fight | Asks differently in |
|---|---|---|---|---|---|---|---|---|
| all | | 3669 | 0.22 | 5.5 | 0.67 | 4.1 | | |
| the Attendants (keepers) | 1, 2, 3 | 793 | 0.14 | 4.9 | 0.9 | 0 | 9.5 | (no single ask: they polish one turn in three, in every act) |
| the Levy (conscripts) | 1, 2, 3 | 566 | 0.24 | 5.7 | 0.5 | 18.7 | 13.3 | coin |
| the Greedyguts (brutes) | 2 | 515 | 0.10 | 5.4 | 0.7 | 0 | 10.5 | rolls less |
| the Wrights (priests) | 1 | 248 | 0.32 | 6.2 | 0.2 | 1.9 | 5.2 | rolls more, less spin |
| the Teeming (swarm) | 2 | 241 | 0.27 | 5.7 | 0.7 | 0 | 5.8 | (none at these margins) |
| the Unbending (knights) | 1 | 208 | 0.38 | 6.4 | 0.3 | 0 | 7.4 | rolls more |
| the Provosts (officers) | 1 | 193 | 0.22 | 6.1 | 0.3 | 4.0 | 8.7 | less spin |
| the Sisters (nuns) | 1 | 180 | 0.31 | 6.1 | 0.2 | 0.9 | 3.3 | rolls more, less spin |
| the Huntsman (hunter) | 2 | 137 | 0.35 | 5.3 | 0.9 | 0 | 9.0 | rolls more |
| the Oathless (turncoats) | 3 | 112 | 0.36 | 4.7 | 1.6 | 0 | 15.5 | rolls more, more spin |
| the Forewarned (seers) | 3 | 99 | 0.26 | 4.4 | 1.5 | 0 | 2.3 | more spin |
| the Bailiffs (collectors) | 3 | 98 | 0.11 | 4.4 | 0.8 | 0 | 2.7 | rolls less |
| the Mummers (troupe) | 3 | 95 | 0.21 | 4.3 | 0.9 | 0 | 0.9 | (dev none; confirm: less Block, more spin) |
| the Licensed (privateers) | 2 | 93 | 0.13 | 5.3 | 0.6 | 31.8 | 3.4 | rolls less, coin |
| the Owing (debtors) | 2 | 91 | 0.21 | 5.0 | 1.0 | 0 | 4.1 | (none at these margins) |

11 of 15 (dev), 12 of 15 (confirm). The act confounds spin: Act 3's decks hold more airs, so "more spin" in Act 3
parties is partly the deck's. The Attendants' polish and the Teeming's many bites ask for landings and Block in turns
that this average hides; a per-turn reading of what the intent asked is A2's (fork F5).

### 14.8 The safest slow line (LN180)

The waiter covers every hit with Block before anything else, rolls whenever covered, and lands only to finish a fight
or when made to. The same decks and fights as 14.2, 40 seeds, dev (confirm).

| Act | Player | Won % | Health lost a fight | Turns | Rolls a fight |
|---|---|---|---|---|---|
| 1 | searching | 100 (99.7) | 13.5 (13.5) | 4.9 | 1.3 |
| 1 | waiter | 89.7 (89.3) | 24.8 (25.1) | 9.3 | 2.9 |
| 2 | searching | 99.8 (99.5) | 8.6 (9.1) | 3.6 | 0.6 |
| 2 | waiter | 96.8 (96.4) | 16.9 (16.9) | 5.9 | 1.4 |
| 3 | searching | 95.3 (94.6) | 10.6 (11.8) | 2.9 | 0.7 |
| 3 | waiter | 90.0 (89.2) | 18.0 (19.8) | 4.3 | 0.8 |

The slow line wins less and loses about twice the health. What it risks: coin to the Levy, polish and grabs that pull
its line down, and every turn the foes act again.

### 14.9 No fight a player can neither win nor leave (LN154)

No fight of any measure reached the 40-turn cap, for any player (the "capped" column of every `out-*.txt`, 0). No foe
undoes the line's work every turn: the brutes mend 4 and the Cook 6 against landings of 20 and more; the Bailiffs end
with their debt or a 720.

### 14.10 What it cannot say

- Foes, numbers and the drafter are placeholders; A3 writes the pack.
- The searching player's leaf reads a hidden intent's true hit when it plans (it sees through the Huntsman and the
  Forewarned); the answer's use is not measured.
- One road an act, not a map; no optional tricks, no Unknown stops, no cans.
- 40 runs a route and arm: run win rates move 10 to 30 points between dev and confirm seeds in the smaller arms (air
  always 42.5 / 72.5). The fight readings (hundreds of fights) are tight.
- "Online" for flow counts flow partners, of which the sample tags one card, so flow's cruise row is empty.

## 15. Forks for T5

| Fork | Arms | Measure | Direction |
|---|---|---|---|
| F1 the air route's height | the gods' Air keeps spin through a ride (as drafted); a ride keeps half the spin for everyone and the gods' Air the rest; the gods' Air is a rare part instead of a gift | air's won % without gifts and with every gift, against the other routes' | air without gifts within 10 points of the others; with every gift no more than 20 points above smart |
| F2 the roll against the bosses | as drafted; each boss stops a roll one turn in four | roll's won % and health at each boss | roll's runs reach the last boss as often as flow's |
| F3 flow's count | kinds in the line (as drafted); kinds landed in one line of four or more tricks; every kind but the spot's | the count among random cards against partners | random under 60% of partners |
| F4 the dark's bill | every debt at the last boss (as drafted); at most two | dark's won % (smart) and health a debt costs | dark within 10 points of plain's smart arm |
| F5 what an intent asks | as measured (a fight's average); per foe turn, what the intent made the player do | parties that ask differently | 13 or more of 15 per turn |

## 16. The owner's rows and the lines this stage carries

| Row | How this draft meets it |
|---|---|
| L13-story, L13-style | Built after the story (T2's synthesis) and the kept style (`hot-rose`); every party, spot and boss is the story's. |
| L17 | One defining mechanic, the line, before any content: the pack (T4, A3) builds on it. |
| L5, L80 | Slay the Spire's card pool read for its reasons (the share floors, a spike that is rare and hard); the brief cites reasons, the numbers are the sim's. |
| L9, L122 | Four growth systems that multiply in one landing (section 6). |
| L21 | Brass Stopper and Velvet Rope remove the bail; the gods' Air removes the ride's spin loss. |
| L25 | Four archetypes (section 7). |
| L26 | Scope the Spot's second use draws; a 720 needs airs gathered (section 4). |
| L27 | Five statuses, each applied and read (7.6). |
| L28 | Flow pays for variety where spots and parts push one kind. |
| L62 | `owing` writes none of the line (5.4, 11.3). |
| L75 | Nothing counts down: debts come due at a fall or at a boss; no clock in any rule. |
| L76 | Nothing pays for lingering (2.7). |
| L133, P1 | Snowballing stays; the roll's upside and its cost are steep, neither averaged (7.7). |
| P17 | The report ends with what was done and what is open, and offers no follow-up automation. |
| B5.14-office | Rest, Shop and Stash are stops of the page, the same in every act (10.3). |
| B5.16-own-turn | An attack held in the air through the foes' turn; section 13's house lines. |
| B5.23-hidden | Two parties hide; spin shows them (section 8). |
| B5.24-routes | Each scaler counts what the player arranges (14.5). |
| B5.25-kind | Tricks, lines, landings, bails, spins and spots are skating's verbs; nothing is a skating game's own. |
| B1.4-risk-relics | Plinth Label, Bailiff's Hook, Black Bearings, Wheels's Old Pair (7.5). |
| LN74 | Every boss starts at once and ramps; a first-turn kill is allowed (10.4). |
| LN75, LN77 | The starter is weak basics; a taken card beats it; Speed is the means that lessens a bigger deck's cost (it pays per trick). |
| LN85, LN86, LN88, LN90 | Findings come with theories (14.4, 14.5); the searching player is shown to spend its energy (14.2); a card that holds a place and does little is A3's census. |
| LN137 | Each route's late decisions (section 7). |
| LN139, LN141, LN297 | 7.7. |
| LN154 | 14.9. |
| LN172, LN174 | 2.9. |
| LN177 | Section 3. |
| LN180 | 2.8, 14.8. |
| LN238 | Unstated synergies: Wind Up and Corkscrew make each other bigger, Melon's Dizzy is cover for a roll, Feeble and a long line give Block, Settle Up before a boss; no card names them. |
| LN258 | Every verb is skating, in the story's grim far future. |
| LN259, LN260, LN261 | The Levy take coin, the brutes grab to eat, the keepers polish and rope her ground (10.5). |
| LN262 | Gifts by choice, always collected later (5.3). |
| LN263, LN264 | The 720 and the owner's line, built first as given, dated (2.3). |
| LN266, LN269, LN273, LN274 | Fifteen parties as tropes with their own wants (10.5); nothing of Warhammer 40,000's (13). |
| LN297 | 7.7, 14.5. |
| LN315 | 14.3. |
