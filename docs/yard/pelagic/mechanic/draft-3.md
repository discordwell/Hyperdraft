# What Falls: draft-3

Stage T3 (mechanic) of *Pelagic* (id `pelagic`), round 1, draft-3, written blind on 2026-12-19. It stands on the story
as decided (`docs/yard/pelagic/story/synthesis.md`), the research (`docs/yard/pelagic/research/research.md`,
`engine-costs.md`, `mana.md`) and the kept look (T6, LN2057 c), and changes none of them.

The defining module is `scraps`; the risk module is `seen`. Every number of a card, a foe or a rule here is a draft
number. The simulation spreads its players at these numbers; T4 builds them, and A3, A4 and A6 set the game's. No
target's number is written here.

The simulation is `sim.ts` in this seat's scratch folder (`pnpm yard stage scratch`: `scratch/T3/r1/p0/draft-3/`,
beside the lane's checkout), digest `04dd83b0fe61`, run by `node sim.ts <reading> 100` under one slot of the yard's
worker lock. Its tables are saved beside it in `out/`. Section 20 gives every reading.

## On one page

- **What is scarce in a turn.** Each follower's one action, to fight, to stand guard, or to stay back and eat, with
  the mana that brings new ones in.
- **What is Pelagic's own (LN2057 a, L17).** Everything that falls feeds somebody. Whatever dies or drifts down lies on
  the floor between the gang and the hunters. A follower that stays back to eat a scrap grows +1/+1 for the fight. Every
  scrap the gang leaves, the hunters eat at the start of their turn, and each one makes a hunter's bite 1 bigger for the
  rest of the fight.
- **The rest is Magic's, in Pelagic's words (LN2003, LN2028).** Sources and spells in one deck, one source a turn, mana
  in three colours, followers that stay, attackers and blockers, damage both ways, damage that wears off. Nothing of
  Magic's own: no card, name, symbol, colour or keyword word.
- **The risk (L62).** Glow cards Shine. Shining raises Seen, and the dark bites Maren for Seen at the start of each of
  her turns until a Searchlight cashes it in or Ink puts it out.
- **The foe.** Built first as a hunter with shown intents and its own that stay (K7, core none). The foe with a deck of
  its own is designed far enough for T5 to probe (LN2029), and the simulation plays both.
- **Growth.** The gang (cards, leaning to the deck's colours), practice (a card's tier), keepsakes, and the kit that
  comes to the whale. Four routes: Eaters (Drift), the School (Glow), Shine (Glow, the risk's upside), Hot water (Heat).
- **Engine.** No core change for the fight built first. One core change is asked for the run: rewards that lean to the
  deck's colours (K10, S). One more only if T5 picks the deck foe (K6, S to M).
- **The numbers.** On the story's ten cases, 100 dev and 100 confirm seeds a case: the searching player wins 97.7% and
  98.6% and loses 16.2 and 16.8 health; the greedy one wins 78.6% and 80.1% and loses 37.0 and 36.2; the random one wins
  30.1% and 29.1%. The searching player stays back to eat on 37.9% of its follower-turns. Without the hunters eating,
  the greedy player wins 98.9% and the random one 66.5%: the race for the scraps is what makes the fight ask for play.

## 1. What is scarce, in one sentence

Each follower acts once a turn, to fight, to stand guard or to stay back and eat, so every scrap left on the floor is a
bite the hunters will grow on, and every fish that eats is a fish not fighting.

Mana is scarce too, as in Magic: one source a turn, and the colours a hand can pay. But mana is the reference's. The
choice that is Pelagic's own is who eats.

## 2. What is Pelagic's own (LN2057 a)

The turn is Magic's in its rules and is not Slay the Spire's: no energy that refills, no hand thrown away each turn, no
block that fades. Sources are laid from the hand, mana comes in colours, followers stay, attackers and blockers face
each other.

What a descent alone against the deep adds to that turn is the food. The deep is a place where everything is hungry
and food comes from above. One sentence: *whatever dies or drifts down lies on the floor between the gang and the
hunters, and a follower either fights this turn or stays back to eat it and grow, while every scrap the gang leaves the
hunters eat and keep.*

It is more than the mana button. It changes every attack (a fish that eats does not attack), every block (a fish that
dies is a scrap, and a scrap is food for whoever eats first), and every kill (each foe killed sinks as a scrap for the
gang). It is what makes the waiting line lose (section 7), and what the routes grow on (section 11).

Q-house-11 in one sentence: a follower is an animal that stays and acts only when the player names it, to attack, to
guard or to eat; it never fires by itself, unlike Last Train's cars and The King Below's course.

## 3. The rules, as a player reads them

### 3.1 The table

Maren is the player; her health is the run's (L7, Q-house-13). Her side of the lit floor holds her followers, standing
as figures, and her sources as marks at the left (LN2057 c). Across the floor stand the hunter and its own. Between
them, on the floor, lies a pile of scraps, its number beside it. The hand is along the bottom.

### 3.2 Maren's turn

1. **Wake.** Every follower and source of hers rises: the used ones are lit again.
2. **The dark bites** for Seen, if Seen is above 0 (section 3.7).
3. **Draw** one card. On the first turn of a fight she does not draw: she is on the play.
4. **A scrap falls.** From the second turn on, one scrap drifts down onto the floor each turn.
5. **Play.** She lays at most one source, and plays followers and tricks she can pay for, in any order. A trick marked
   **Ready** is laid face down and waits for its moment in the hunters' turn.
6. **End the turn** by naming, for each follower that can act: **attack**, **guard** a shown bite, or **eat**. A follower
   new this turn cannot attack or eat, and can guard. Then:
   - The attackers strike. The hunter's guards block them (the foe's computer picks, as Magic's defender does). Damage
     goes both ways. What an attacker does unblocked goes to the hunter.
   - The eaters eat, one scrap each, and rest.
7. **The hunters' turn** (section 3.6).
8. Damage on followers and on the hunter's own wears off. Mana not spent is gone.

The hand is kept from turn to turn (Magic's rule). Maren holds at most as many cards as she has arms: eight, and seven
after Glim's fight (the story's lost arm, section 15.3). The draw pile, when empty, is the spent pile shuffled back.

### 3.3 Mana

Three colours: **Glow**, **Drift** and **Heat** (story 5.3). A **source** gives one mana of its colour each turn. A
cost has a part of any colour and a part of named colours, shown on the card as two parts: "2 and Drift". A source that
has given its mana rests until her next turn, its light low (story 14's "used" mark, never a tap symbol).

### 3.4 Followers

Each follower has attack and toughness, shown as 2/3. Damage marked on it wears off at the turn's end; it dies when
damage reaches its toughness. A follower that attacks or eats **rests** until Maren's next turn: it cannot guard. One
that guards stays lit. A follower that dies sinks as one scrap onto the floor, at once (a **Bulky** one as two).

### 3.5 Scraps and eating (the defining module)

- **What makes scraps.** One falls each turn from the second. Every follower and every one of the hunter's own that
  dies sinks as one. Cards **Fall N** (N scraps drift down). A hunter's lure in Glim's fight drops one a turn.
- **Who eats them.** On Maren's turn, each follower she names to eat takes one scrap and is **Fed** +1/+1 for the rest of
  the fight. A **Gulp** follower eats every scrap on the floor at once. A **Graze** follower eats one without resting.
- **What the hunters do with the rest.** At the start of the hunters' turn, every scrap still on the floor is eaten by
  them, shared round the hunters, and each is **+1 to that hunter's every bite**, for the fight. Scavengers eat first
  (+1/+1 each).
- **What falls in the hunters' turn lies.** A follower that dies guarding falls after the hunters have eaten, so its
  scrap is the gang's to eat next turn, if the gang can spare a fish.

### 3.6 The hunters' turn

1. The hunter does its shown act if it is not a bite (circle, signal, grow).
2. Scavengers eat, then the hunters eat every scrap left (section 3.5).
3. Each shown bite lands, the biggest first. A bite goes at Maren unless a follower guards it. Several may guard one
   bite: it is shared among them, the weakest first. Guards hit back with their attack. A **Through** bite carries
   whatever the guards could not take onto Maren.
4. A Ready trick may answer here (section 3.8).
5. The hunter's own that **Guard** stay back to block the gang next turn.

The hunter's health is kept across turns, Maren's foe in full. Its own have toughness, and their damage wears off.
The fight is won when every hunter is down; its own then flee (L76). It is lost when Maren's health reaches 0.

### 3.7 Shine and Seen (the risk module)

- **Shine N** raises Seen by N. Glow's cards shine: a light in the deep is how the deep's animals hunt, court and warn.
- **Seen** stays until something puts it out. At the start of each of Maren's turns, the dark bites her for Seen.
- **Searchlight** deals twice Seen to a hunter and puts Seen to 0. **Ink** (Ready) puts Seen to 0 as it answers.
- **Shining shows what is hidden.** On a turn when the gang has shone, every Hidden intent is shown (section 5).

### 3.8 Tricks and Ready

A trick is played and done (one of Maren's own moves, or a gift of the depth: story 14). A **Ready** trick is an armed
answer: laid face down in her turn, it fires by itself at the moment its words name in the hunters' turn, and only
then. Ink: "Ready: the next bite that would reach Maren misses her, and Seen goes to 0." This is K5's armed answer,
which the research's Q-house-2 asked for: no action happens in the foe's turn, and the answer's moment is set when it is
laid.

### 3.9 The keyword words (LN2011, LN2032; Q-owned-4, Q-house-15)

Each is a term in the game's wiki data with its line (K11). Every name passed `titles.py check` against the research's
lists (Flare, Sift, Boil, Dark, Fry and Lure were caught there as Magic card names, and were changed).

| Word | Its line |
|---|---|
| Scraps | What has fallen onto the floor. A follower can eat one; the hunters eat what is left at their turn's start. |
| Eat | Stay back this turn and take one scrap: Fed +1/+1. The follower rests. |
| Fed | +1/+1 for each scrap this follower has eaten, for the rest of the fight. |
| Gorged | A hunter's: +1 to every bite for each scrap it has eaten, for the rest of the fight. |
| Fall N | N scraps drift down onto the floor. |
| Rests | Has acted this turn: cannot guard until Maren's next turn. |
| New | Joined this turn: cannot attack or eat yet. Can guard. |
| Guard | Stand in front of a shown bite. |
| Ready | Laid face down; fires by itself at the moment it names. |
| Shine N | Seen +N. Shows every hidden intent this turn. |
| Seen | The dark bites Maren for this much at the start of each of her turns. |
| Gulp | Eats every scrap on the floor at once. |
| Graze | Eats a scrap without resting. |
| Bulky | Sinks as two scraps. |
| Shell | Takes 1 less from the first hit each turn. |
| Through | What its guards cannot take goes on to the one behind them. |
| Sting | Any damage it deals kills a follower. |
| Fast | Strikes first when blocked or guarded: what it kills does not hit back. |
| Swallow | A follower it kills leaves no scrap, and it grows +1. |
| Beckon | The biggest follower that can must attack it this turn. |
| Hidden | Its intent is not shown unless the gang has shone this turn. |
| Signal | Brings more of the hunter's own. |

Small fry (the School's 1/1 tokens) are named in a card's words, not keywords. The deeds (story 7.5) are three more
terms.

## 4. The foe both ways (LN2029, L8)

### 4.1 The hunter with shown intents (built first)

Each fight has one hunter, sometimes two, with health kept across turns, and often its own: smaller animals with
toughness that stay, guard, bite and die as one scrap each. Each shows its next act before Maren plays (K7). The acts:

- **Bite N**, at Maren, met by guards she names (K4a: blocks named on her turn against shown bites; core none).
- **Guard**: one of the hunter's own stays back to block one attacker next turn. The foe's computer picks which, as
  Magic's defender does (Q-foe-7).
- **Circle**: the next bite is 3 bigger. **Signal**: more of its own come. **Grow**: +1 to its bites for good.
  **Charge** and **Gape**: one big bite.
- A boss's own act (4.4).

What is shown (Q-foe-2): every attacker's bite and its number, every guard, and every act; never the computer's choice
of which attacker a guard will block. The search is not dealt a hidden hand. This foe needs no core change.

### 4.2 The foe with a deck (T5's other arm)

The same cases, played from a deck of the hunter's own: its own sources and creatures in one deck (Q-foe-1), one card
drawn a turn, creatures played by its mana (its turn number, capped at 5), its creatures shown as they stand, their bites
and guards shown once they are on the floor. Its hand is hidden; a Shine shows its top card. It keeps creatures that
stay and block; it drops answers in Maren's turn and the stack (Q-magic-2), which a Magic player can go without in a
fight against the computer.

Mana trouble for it (Q-foe-3): it never has colour trouble, because its sources are of one colour, and a seeded shuffle
gives it a fair deal; the help is not shown, because it is the foe's.

What it costs: K6, core S to M for a hidden part drawn again in the search (the foe's hand resampled at each leaf), and
module L. The simulation plays it by resampling the foe's hand in the search, as core would have to.

What the simulation found, on the eight cases with a deck version (section 20.4): it wins and loses like the intent foe
for the searching player in most cases, swings harder (Stragglers: health lost 20.2 against 8.8, its spread 15.3
against 10.4; 8% of fights flip when only the foe's shuffle changes, 0% for the intent foe), and punishes the greedy
player much harder at Carmine (33% against 90%). It costs about one and a half times the search time a fight. Which arm
T5 keeps is T5's; this draft's evidence leans to the intent foe for a fight whose swings come from the player's choices,
and keeps the deck foe for a boss if T5 wants one.

### 4.3 The families, as rules (story 6.2)

| Family | Its rule | How a gang plays it |
|---|---|---|
| Carmine's pack | Many small own, Signal, guards | Swarms: blockers hold, and every squid killed is a scrap for the gang |
| Stingers | Sting | Don't guard with a fish you want; strike first; graze them down |
| Long teeth | Fast, Charge | Guard with Shell or big toughness; never chump |
| Hunters with lights | Hidden, Beckon | Shine to see them; Ink for the blind turn |
| Big mouths | Swallow, Through, Gape | A swallowed fish leaves nothing: don't feed it bodies |
| Scavengers | Eat first, +1/+1 | Eat fast, or the floor feeds them before the hunters |
| Shell and legs | Shell, big toughness | Grow the gang before you swing |
| The giant squid | Beckon twice, long reach | Two fish must go to her; feed the ones that will |

### 4.4 The bosses (Q-house-7)

- **Broadbill** (Act 1): Circle, then two bites, Through. His bill sticks in a guard with toughness 4 or more: that bite
  does nothing, and he loses his next act pulling it free. A gang that grows a 4-toughness fish (by eating) turns his
  turns into nothing; one that does not takes his bites whole.
- **Auntie Glim** (Act 2): Beckon, then two bites, Swallow, Through. Her light drops a scrap on the floor each turn (the
  fish she has drawn). Whisk is in her mouth: the goatfish card is set at the bottom of the draw pile as the fight
  opens (`init` orders the pile), and if it is drawn it cannot be played ("Whisk is in her mouth").
- **Carmine** (Act 3): Signal, bite, Flash (his own +1 attack this turn), bite, Through; four ring squid that guard
  and bite. The kit stands on Maren's side as the fight opens (15.3).

A boss whose every bite is guarded still threatens: Through carries the rest, Gorged grows every bite on what the gang
leaves, and Signal brings more own.

## 5. Hidden intent, and its answer (B5.23)

An intent is hidden in two places, and in each the player has an answer he can see and choose.

- **Hunters with lights** (Dragonfish, A Red Light, Viperfish, A Little Lamp): marked Hidden. Their bite shows as a
  hidden mark until the gang shines that turn. The answer is any Shine, at Seen's price, or a Ready Ink for a blind turn,
  or guarding with a fish big enough for the worst. The player sees the mark and chooses.
- **The deck foe's hand** (4.2, only if T5 picks it): its hand is hidden; its creatures on the floor are not. A Shine
  shows its top card.

`intentHidden(es, s, enemy)` reads it: hidden while the enemy is Hidden and Seen was not raised this turn.

The simulation's reading (20.5): on the Dragonfish, the bite is hidden 8.1 turns a fight and shown by a Shine on 1.55
of them (19.1%). Shining to see costs more than it saves at today's numbers: with shine cards in the deck the searching
player loses 16.0 health, without them 13.7. The Hidden bite's range (3 or 7) is too narrow for sight to pay. Open:
widen it, or let a Shine also stop that bite's Gorged growth.

## 6. Every count on the fight screen (LN172, LN174)

| Count | What raises it | What spends it | What it does | What a player says of it | The decision it asks that no other does |
|---|---|---|---|---|---|
| Maren's health | Rest, an Unknown's healing, the act's heal | Bites that reach her, Through, the dark's bite | At 0 the run ends | "If that hits zero, the run's over." | How much to trade for tempo |
| Mana, by colour | Laying a source (one a turn) | Paying costs | Pays for cards; what is left is gone at the turn's end | "Three Glow and a Drift this turn." | What to play now |
| Scraps | One falls each turn from the second; every death; Fall N; Glim's light | A follower eats one; Gulp eats all; Hot water; the hunters eat the rest | Eaten by a follower: Fed +1/+1. Left: +1 to a hunter's bites | "Eat them or he will." | Who stays back this turn |
| Fed (on a follower) | Eating | Nothing: it lasts the fight. Full belly reads it | +1/+1 each | "My eel's eaten six, it's huge." | Which fish to feed: where the growth sits |
| Gorged (on a hunter) | Scraps the gang left | Nothing: it lasts the fight | +1 to every bite each | "I left him three, now he bites for nine." | How much the floor already cost |
| Seen | Shine N | Searchlight (deals twice it), Ink (puts it out) | The dark bites Maren for it at each of her turns' start; shows Hidden intents | "The more I shine, the more the dark bites, till I cash it in." | When to cash in the light |
| A hunter's health | Nothing (a Mend where a boss has one) | The gang's damage | At 0 the hunter is down; the fight is won when all are | "Twelve more and he's done." | Whether to race |
| Followers' attack/toughness, damage | Cards, Fed, a leader | Damage, which wears off | Magic's | "He's a 4/5 now." | Who guards what |
| Hand, out of arms | Draw | Plays | At most eight cards, seven after Glim | "I can only hold as much as I've got arms." | What to keep |
| Draw pile and spent pile | Shuffle | Draw | The deck's order | | |

Two counts never do one job (LN174): Scraps is the floor now, shared, and asks who eats this turn. Fed is where the
gang's growth sits, and asks which fish. Gorged is what the floor has already cost, and asks nothing new each turn
except whether to race the hunter or starve it. Seen is a price paid over turns against a burst, asked of nothing else.

## 7. Waiting (LN180)

The safe slow line is a gang that guards every bite and never attacks. What it costs, more the longer it is held:

- Every turn a scrap falls. A gang that guards with every fish leaves the scraps, and each one left is +1 to a hunter's
  bites for the fight. A gang that guards with some and eats with the rest still leaves the scraps of the fish that die
  guarding, and the hunter is never hurt.
- The hunter's own come again (Signal) and Grow.
- Through carries what a wall cannot take.

The simulation's waiter (the greedy player that never attacks unless Beckoned) on the story's ten cases, 100 dev and
100 confirm seeds a case: wins 81.0% and 80.2% against the searching player's 97.7% and 98.6%, and loses 29.0 and 28.8
health against 16.2 and 16.8. It wins A Curtain of Threads 12% and 13% of fights, and Carmine 59% and 51%.

## 8. The core mechanics, by their parts (LN177)

Two core mechanics: **scraps and Fed** (the defining module) and **Shine and Seen** (the risk module). In the sample of
32 card kinds below (starter kinds once each), the floors are the targets `share.strict`, `share.wide`,
`share.relics` and `share.together`. This draft counts its own shares here; the check counts T4's pool.

| Part | Scraps and Fed | Shine and Seen |
|---|---|---|
| Makers, of different shapes | Slow fall (cheap, draws), Deep fall (big), Lit fall (join), Grenadier (sinks as two), every death, the fall each turn, the glass bottle | Lanternfish (a body), Dazzle (draws), Sudden light (removal), Glimmer (a body for the School), Lit fall (join) |
| Payers (eat it, or spend it) | Every follower (Eat), Pelican eel (Gulp), Sea cucumber (Graze), Settle | Searchlight, Ink |
| Multipliers | Warm silt (+1 attack per scrap that falls), Pale shrimp (2 damage per scrap it eats), Tube worms (1 damage per scrap that falls; holds the floor) | Comb jelly (+1 attack per Shine this turn) |
| Converters | Full belly (Fed into damage), the old tooth | Hatchetfish (the dark bites 2 less), the hatchetfish scale |
| Cash-ins | Hot water (3 damage a scrap), Full belly | Searchlight (twice Seen) |

Makers come cheap and common (LN2013): Slow fall, Grenadier, Lanternfish and Dazzle cost one or two and are commons in
A3's pool, and scraps also come with no card at all (the fall each turn, every death), so a player offered Hot water or
a Searchlight can expect to find what feeds it.

Counted in the sample: 12 of 32 kinds make or pay scraps (37.5%), 9 of 32 Seen (28.1%), 20 of 32 one or both (62.5%).
Every follower eats, so the wide share of scraps is every follower kind. Keepsakes (15.2): five act on scraps (the
glass bottle makes them, the old tooth spends them), four on Seen (Agnes's cloud spends it).

## 9. The sample cards

Draft numbers. "Small fry" are 1/1 followers the School makes; they leave a scrap when they die, as any follower does.

| Card | Kind | Cost | Line |
|---|---|---|---|
| **The starter** (Glow, 13 spells and 8 Glow sources: LN2004, Q-growth-10) | | | |
| Sprat ×4 | Follower 1/1 | Glow | |
| Grouper (Bosun, drawn as himself) | Follower 2/3 | 1 and Glow | |
| Young grouper ×3 | Follower 1/3 | 1 and Glow | |
| Goatfish (Whisk, drawn as himself) | Follower 1/1 | Glow | When it joins, look at the top two cards; put any at the bottom |
| Nip ×2 | Trick | Glow | 2 damage to one of the hunter's own, or 1 to a hunter |
| Ink ×2 | Trick, Ready | Glow | The next bite that would reach Maren misses her, and Seen goes to 0 |
| **Glow** (the Blue: light, the School, the risk) | | | |
| Lanternfish | Follower 2/2 | Glow | When it joins, Shine 1 |
| Dazzle | Trick | Glow | Shine 2. Draw two |
| Sudden light | Trick | Glow | Shine 2. 3 damage to one of the hunter's own, or 3 to a hunter |
| Searchlight | Trick | 1 and Glow | Deal twice Seen to a hunter. Seen goes to 0 |
| Comb jelly | Follower 1/3 | 2 and Glow | +1 attack for each Shine this turn |
| School | Trick | Glow | Two small fry join |
| Glimmer | Trick | 1 and Glow | Shine 1. A small fry joins. Draw one |
| Shoal leader | Follower 2/2 | 2 and Glow | Your small fry have +1/+1 |
| Bait ball | Trick | 2 and Glow | Deal damage to a hunter equal to the number of your followers |
| Hatchetfish | Follower 1/2 | 1 and Glow | While it stands, the dark bites 2 less |
| **Drift** (the Sparks: what settles grows) | | | |
| Slow fall | Trick | Drift | Fall 2. Draw one |
| Deep fall | Trick | 2 and Drift | Fall 4 |
| Pelican eel | Follower 2/2 | 2 and Drift | Gulp. Through |
| Grenadier | Follower 2/1 | 1 and Drift | Bulky |
| Settle | Trick | Drift | Put up to two scraps into one follower: it is Fed by them, without resting |
| Full belly | Trick | 1 and Drift | Deal damage to a hunter equal to the most Fed of one follower |
| Sea cucumber | Follower 0/3 | Drift | Graze |
| Pick through | Trick | Drift | Look at the top three cards; put any at the bottom. If you have looked already this turn, draw one |
| **Heat** (the Bottom: holding ground) | | | |
| Jet | Trick | 1 and Heat | 3 damage to one of the hunter's own, or 2 to a hunter |
| Hot water | Trick | 1 and Heat | Deal 3 damage to a hunter for each scrap on the floor. The scraps are gone |
| Tube worms | Follower 0/4 | 1 and Heat | While they stand, no foe eats a scrap. Each scrap that falls deals 1 to a hunter |
| Hairy crab | Follower 2/4 | 2 and Heat | Shell |
| Scaly snail | Follower 1/4 | 1 and Heat | Shell |
| Pale shrimp | Follower 1/2 | Heat | When it eats, 2 damage to a hunter |
| **Joins** (LN2014) | | | |
| Warm silt | Follower 2/3 | 1, Drift and Heat | +1 attack for each scrap that falls while it stands |
| Lit fall | Trick | Glow and Drift | Shine 1. Fall 2 |

## 10. Growth systems that multiply (L9)

Four systems. Each multiplies the others; none reaches its height alone.

1. **The gang** (cards). One card of three after each fight, leaning to the deck's colours (LN2031); the Shop; an
   Unknown's "leave one, take one". It sets which route a deck can run.
2. **Practice** (a card's tier). Rest's practise and some Unknowns improve one card: Slow fall falls 3, Searchlight
   deals three times Seen, Shoal leader gives +2/+2, Pelican eel joins Fed 1, Hot water deals 4 a scrap. A tier
   multiplies a card's route number, not its cost.
3. **Keepsakes** (relics). From Treasure, hard fights, bosses and Unknowns. Some make (the glass bottle: a scrap on the
   floor as each fight opens), some take a limit away (Broadbill's bill chip: a follower that eats does not rest, so it
   can eat and guard; L21), some convert (the old tooth: each time a follower eats, 1 damage to a hunter).
4. **The kit** (who comes to the whale, story 7.6). What a run did on the way down stands on Maren's side at Carmine.
   Its pieces are scraps players: the sea pigs graze, the one that hasn't eaten gulps, the squid fed in Act 2 comes Fed.

How they multiply: a Pelican eel (gang) eats every scrap; practised it joins Fed 1 (practice); with the bill chip it
eats and still guards, and with the old tooth every scrap it eats is a point of damage (keepsakes); in Carmine's fight
his ring squid die into scraps the eel takes (the kit's crowd holds the bites meanwhile). Take any one away and the eel
is a 2/2 that eats one turn in two.

## 11. The routes (archetypes)

Each route below has its scaler, what the player arranges to feed it, how it breaks the game a little, and the
simulation's reading of the scaler three ways (20.3): the route's payoff cards alone, with its partners, and with as many
cards drawn at random. Numbers are on the story's ten cases, the searching player, 100 dev and 100 confirm seeds a case
(dev / confirm).

### 11.1 Eaters (Drift)

- **Scaler:** the most Fed on one follower.
- **The player arranges:** falls (Slow fall, Deep fall), bodies that sink big (Grenadier), Settle to feed without
  resting, a Gulp follower to take the whole floor at once, then Full belly or Through to cash it in.
- **How it breaks the game a little:** an eel Fed 10 with Through ends Broadbill in two swings, and with the bill chip
  it eats and guards every turn.
- **Its payoff:** Pelican eel ×2, Full belly ×2. **Partners:** Slow fall ×3, Deep fall ×2, Grenadier ×2, Settle ×2.
- **Three ways:** most Fed 3.66 / 3.72 alone, 5.58 / 5.63 with partners, 3.92 / 4.12 among random cards.

### 11.2 The School (Glow)

- **Scaler:** the most small fry at once.
- **The player arranges:** School and Glimmer for fry, a Shoal leader or two to grow them, Bait ball to cash the crowd.
- **How it breaks the game a little:** eight fry under two leaders are 24 attack and eight guards; Win in a crowd every
  fight. Each fry that dies is a scrap, so the crowd feeds itself if the gang eats.
- **Payoff:** Shoal leader ×2, Bait ball ×2. **Partners:** School ×4, Glimmer ×3.
- **Three ways:** most fry 0 / 0 alone, 4.00 / 4.07 with partners, 0.36 / 0.33 among random cards.

### 11.3 Shine (Glow, the risk's upside)

- **Scaler:** Seen at each Searchlight.
- **The player arranges:** cheap shines (Lanternfish, Dazzle, Sudden light), a Comb jelly to turn each Shine into
  attack, Hatchetfish or Ink to live with the dark's bite, then Searchlight.
- **How it breaks the game a little:** Seen 8 under a practised Searchlight is 24 damage in one card, and every Hidden
  hunter is read every turn.
- **Payoff:** Searchlight ×2, Comb jelly ×2. **Partners:** Dazzle ×3, Lanternfish ×3, Sudden light ×3.
- **Three ways:** Seen at each Searchlight 0 / 0 alone, 3.56 / 3.53 with partners, 0.64 / 0.45 among random cards.

### 11.4 Hot water (Heat)

- **Scaler:** scraps on the floor at each Hot water.
- **The player arranges:** Tube worms to hold the floor (no foe eats while they stand), falls and kills to pile it up,
  the gang not eating, then Hot water.
- **How it breaks the game a little:** worms and two Deep falls pile eight scraps: 24 damage, and the worms have dealt
  8 more as they fell.
- **Payoff:** Hot water ×2, Tube worms ×2. **Partners:** Slow fall ×3, Deep fall ×2, Grenadier ×2, Lit fall, Warm silt.
- **Three ways:** scraps at each Hot water 3.23 / 3.06 alone, 3.64 / 4.44 with partners, 2.86 / 3.00 among random
  cards. The weakest of the four on dev: the worms do most of the work alone. Open: a partner that pays only under the
  worms (a fall that falls more while they stand).

The four routes pull on one floor: the Eaters and Hot water want the same scraps, and a deck that runs both must choose
each turn whether to eat or to pile. That is the join's question, and Warm silt and Lit fall make it a deck's (LN2014).

**What the simulation says the routes cost.** With partners, every route reaches its height, and three of them lose
more health doing it (dev: Eaters 19.9 against 15.4 alone, Shine 22.0 against 15.0, Hot water 19.0 against 11.6; the
School 14.8 against 14.6). The partner cards are slow and the heights come late in short fights. A route's height is
reached but not yet paid; A3 tunes it.

## 12. Joins (LN2014)

Two in the sample, each joining two routes through the floor: **Warm silt** (Drift and Heat: grows on every scrap that
falls, so it wants the Hot water deck's piles and the Eaters' falls) and **Lit fall** (Glow and Drift: a Shine and a
fall, so a Shine deck feeds its eaters). Every follower eats, so every route reaches the Eaters' cards. The owner's
number in `yard/harness/ledger/rows.json` is A3's to meet in the pool.

## 13. The mana (LN2003 to LN2008, LN2023, LN2030, LN2031, LN2041)

- **Sources in the deck (LN2028).** Basic sources of each colour, free to add and take out on the gang screen (K8,
  LN2005; Q-growth-3: no price either way). No source other than the basic ones in this draft (Q-growth-8, Q-mana-3).
- **The button (LN2006, LN2030).** One button on the gang screen sets how many sources the deck holds and of which
  colours, by `docs/yard/pelagic/research/mana.md` 7.1's formula, and says it in one line. For the starter,
  `table.py answer` printed: "8 sources, all of one colour, for a curve of 1.3": the line on screen reads "8 sources,
  all Glow, for a curve of 1.3." Curve, on screen (Q-mana-9), is the spells' mean mana value. The player overrules it by
  adding or taking out sources; the line then says what the formula would hold and what the deck holds (Q-mana-5).
  Card draw is counted as the formula counts it (Q-mana-4).
- **The opening hand (LN2023, Q-mana-2, Q-mana-7, Q-magic-8).** Seven cards, on the play, no draw on the first turn, no
  mulligan. The deal smooths it: the first hand always holds two to five sources (`init` orders the draw pile and never
  changes it), and the gang screen says so in one line. One card a turn after.
- **The lean (LN2008, LN2031).** Rewards lean to the colours the deck holds, counting its sources, by a stated weight
  the tuning owns, and never to nothing. A modest lean to the act's colour sits beside it (LN2041): Heat is met most at
  the Bottom, so without it a player who wants Heat could never find it. The lean needs K10 (core S).
- **How many colours (Q-mana-8).** Two hold the button's aim at a deck's size; a third through joins only.

## 14. The example fight, turn by turn

Broadbill, Act 1's boss, against an Act 1 deck: the starter, a Drift and a Heat source, two Settles and a Warm silt
among its picks. It is the simulation's searching player on dev seed 1, under these rules
(`node sim.ts trace 1 a1-broadbill search`). Maren has 60 health; Broadbill has 44.

1. **Turn 1.** Broadbill shows Circle. Maren lays a Drift source. Seven cards in hand, no draw: she is on the play. In
   his turn Broadbill circles: his next bite is 3 bigger.
2. **Turn 2.** She draws; the first scrap falls. She lays a Glow source and plays Bosun, the grouper (2/3, new).
   Broadbill shows Bite 5, plus the circle: 8, Through. Bosun could guard, but he would die, 5 would still come
   through, and his scrap would lie on the floor. She leaves him back. In Broadbill's turn he eats the scrap the gang
   left (Gorged 1) and bites for 9. Maren: 51.
3. **Turn 3.** A scrap falls. She lays a Glow source and plays Settle: the scrap goes into Bosun, Fed 1, now 3/4.
   Broadbill shows Bite 6. Bosun guards. His toughness is 4: the bill sticks in him, the bite does nothing, Bosun hits
   back for 3, and Broadbill loses his next act. Broadbill: 41.
4. **Turn 4.** Broadbill shows Stuck. A scrap falls. She lays a Heat source and plays a Young grouper (1/3) and a second
   Settle: Bosun is Fed 2, 4/5. Bosun attacks for 4. Broadbill: 37. He spends his turn pulling his bill free.
5. **Turn 5.** A scrap falls. She lays a Heat source and plays Warm silt (2/3, new). Broadbill shows Bite 6. Bosun
   attacks for 4 (33). The Young grouper stays back and eats the scrap: Fed 1, 2/4. Nobody guards; the bite lands.
   Maren: 45.
6. **Turn 6.** A scrap falls (Warm silt: 3/3). She plays a second Young grouper and a Sprat. Broadbill shows Bite 6.
   Bosun and Warm silt attack for 7 (26). The fed grouper eats again: 3/5. The Sprat, new, guards: it dies, hits back
   for 1 (25), and 5 come through. Maren: 40. The Sprat's scrap falls after Broadbill has eaten: it is the gang's.
7. **Turn 7.** A scrap falls: two on the floor (Warm silt: 5/3). She plays the goatfish, Whisk. Broadbill shows Circle.
   Bosun and Warm silt attack for 9 (16). Both Young groupers eat: 4/6 and 2/4. Nothing is left for Broadbill.
8. **Turn 8.** A scrap falls (Warm silt: 6/3). She plays a Sprat. Broadbill shows Bite 9. Bosun (4), the big grouper
   (4), Warm silt (6) and the other grouper (2) attack for 16. Broadbill is down.

Maren lost 20 health and one Sprat. Broadbill ate one scrap all fight. Had she guarded on turn 2, Bosun would have
died and Broadbill would have eaten twice, and the bill would never have stuck: the fight turned on Settle making a
4-toughness fish. Had a Glow shine card been in hand, a Shine 2 on turn 5 would have cost her 2 health a turn until a
Searchlight.

## 15. The world around the fight

### 15.1 The built things of a fight (story 14)

| Thing | Here |
|---|---|
| The player | Maren; her health is the run's, kept between fights, healed at Rest and some Unknowns, and between acts in full on Regular and nine parts in ten on Hard (story 13.10). Q-kin-7 |
| A creature that stays | A follower, which attacks, guards or eats only when named |
| A spell | A trick: Maren's own (Ink, Nip, Settle, Pick through) or a depth's gift (Sudden light, Fall, Hot water) |
| A mana source | Glow, Drift or Heat; basic sources free to add and take out |
| A used follower | Rests, its light low |
| The foe | A hunter of the depth with its own; intents, or a deck (section 4) |
| A relic | A keepsake (15.2) |
| Gold | Catch |
| The kit | Who comes to the whale (15.3) |
| What falls | **Scraps**, on the floor between the sides: this draft's own built thing, drawn on the lit floor (LN2057 c) |

### 15.2 What is made from what

- Followers: real animals of each depth (story 5.2, 5.3). Bosun and Whisk are the starter's grouper and goatfish, drawn
  as themselves. Glow's are the Blue's lights; Drift's the snow-eaters; Heat's the chimneys' crowd.
- Tricks: Maren's own moves (Ink, Nip, Settle) and the depths' gifts (a flash of light, a burst of snow, a jet of hot
  water).
- Scraps: what dies above or in the fight, falling. Nothing explains them; the picture shows them drifting down.
- Keepsakes, each from what an octopus would pick up, or a boss:

| Keepsake | Where found | What it does | Mechanic |
|---|---|---|---|
| A glass bottle | Treasure, Act 1 | A scrap lies on the floor as each fight opens | Scraps (makes) |
| A heavy shell | Treasure | Your first follower each fight joins with Shell | Guards |
| A smooth stone | The den (Act 1) | +1 card in the first hand | Draw |
| An old tooth | Treasure, Act 2 | Each time a follower eats, 1 damage to a hunter | Scraps (spends) |
| A chip of Broadbill's bill | Broadbill | A follower that eats does not rest | Scraps (takes a limit away, L21) |
| A dark scrap of Glim's light | Auntie Glim | The dark bites 1 less; the first Shine each fight is free of Seen | Seen (B1.4, softens) |
| A hatchetfish scale | *Hatchetfish* (Unknown) | Hidden intents are shown on the first turn of each fight | Seen, Hidden |
| A comb of light | *A Jelly Made of Rainbows* (Unknown) | The first Shine each turn draws a card | Seen |
| Agnes's cloud | *Agnes's Trick* (Unknown) | Once a fight, Seen goes to 0 at the start of your turn, before the dark bites | Seen (spends) |
| A mussel shell | *The Lake on the Bottom* (Unknown) | Graze followers also get +1 attack when they eat | Scraps |
| Something from the hold | *A Sunken Boat* (Unknown) | Bulky followers sink as three | Scraps |

No keepsake comes from Carmine: the run ends at his fight, so a keepsake from him could never be used (LN2042). The
red flash of his skin is drawn on Maren in the ending instead; the story's owner places it.

### 15.3 The kit in the last fight (story 7.6, LN2042)

| Who comes | In Carmine's fight |
|---|---|
| The crab and the bottom's crowd (every run) | A 2/2 follower who stands from the start and Grazes |
| The fish from the net (Act 1, cut free) | Two small fry |
| The firefly squid (Act 1, hidden) | Carmine's Flash is shown, and Seen does not rise for the gang's first Shine |
| The squid left behind | Fed in Act 2 (*The Slow One*): a 3/2 that comes Fed 2, so feeding him buys what a found one does not. Found in Act 3 (*The Pack, Freezing*): a plain 3/2 |
| The one that hasn't eaten (beaten in Act 3) | A 3/5 with Gulp |
| The sea pigs (Act 3) | Two 0/3 with Graze |

Each stands as a figure, never as a count (LN2016). The simulation's Carmine case stands the crowd and a fed squid. Each is a scraps piece: his ring squid die into scraps, and who
eats them decides the fight. Maren's lost arm: seven cards in hand after Glim's fight. The simulation finds it costs
nothing measurable at these decks (20.6); the story shows it either way.

### 15.4 The deeds (story 7.5, LN2042)

- **Bring everyone through:** no follower is killed by a hunter or its own this fight. Small fry do not count. A guard
  that dies counts; one spent on purpose by Maren's own card does not.
- **Don't get touched:** Maren takes no damage this fight. The dark's bite counts: a Shine deck pays for it.
- **Win in a crowd:** win with five or more followers standing. The School's deed; the story uses it once, and this
  draft asks the story's owner for more pieces that carry it (the School has one piece to aim at).

No deed counts turns, and nothing counts down (L75).

### 15.5 Between fights and the page (B5.14-office, `MapRules`)

The page's stops are the story's (6.2): Fight, Hard fight, Unknown, Treasure, Shop, Rest, Boss. `MapRules`:

```ts
const MAP: MapRules = {
  kinds: {
    fight:    { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 45 },
    hard:     { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 8 },
    unknown:  { does: /* the story's priced ways: a stop kind the engine lacks (story 14) */, word: "Unknown", weight: 22, hidden: true },
    treasure: { does: { does: "prize", relics: 3 }, word: "Treasure", weight: 6 },
    shop:     { does: { does: "fence" }, word: "Shop", weight: 8 },
    rest:     { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 11 },
  },
  last: { word: "Boss" },
  rows: 11,                      // the page's rows 1 to 11; the boss stands alone on row 12
  width: [2, 4],                 // row 1 holds the cold open's three fights
  spacing: {
    first: ["fight"],            // the cold open (story 6.3)
    beforeLast: ["rest"],        // row 11: the late scene, then a row of Rest stops
    from: { hard: 3, rest: 4, treasure: 2, shop: 2, unknown: 1 },
    notTwice: ["hard", "rest", "shop", "treasure"],
  },
  counts: { hard: { least: 2, most: 3, ways: 2 }, unknown: { least: 2, most: 4, ways: 2 }, shop: { least: 2, ways: 2 }, treasure: { least: 1, most: 2 } },
  once: true,
};
```

- **The Unknowns a page holds (LN2043).** At least two and at most four, each reached by two ways. With `once`, a road
  meets each piece once. Act 1's pool of 5 fills four; Act 2's 4 fills four; Act 3's 3 fills three, so the draw there
  is near fixed (LN2015). This draft asks the story's owner for at least two more Act 3 Unknowns, so each act's pool is
  half again its page's count.
- **A harder fight pays more.** A Hard fight pays the elite tier's catch, a card at better odds, and a keepsake; its
  hunter is bigger and eats as well, so the floor costs more there. A boss pays a card of the best tier and its own
  keepsake (none from Carmine). An Unknown's price in health cannot end the run: a way that would is not dealt.
- **Rest** offers rest or practise (one card up a tier). **Shop**: followers and tricks, keepsakes, one card cleaned
  out, for catch. **Treasure**: one of three keepsakes, one better at a little health, or none (story 6.2).
- **The gang screen** shows the deck, the sources by colour, and the button's line. Adding a source, taking one out and
  the button are three offers on the board and every reward screen (K8, K9; Q-house-6, Q-house-14). A minimum deck of
  15 cards; the button fills with sources below it (Q-growth-6). Three copies of a card at most, whatever the deck's
  size (Q-growth-7).

## 16. The risk module: Seen (L62)

`seen` keeps one number, Seen, and the fact of a Shine this turn. It reads public state; it writes none of the
defining module's state.

- `turnStart` (risk runs first): the dark bites Maren for Seen through `dealHit` (a chassis path, so the defining
  module's `beforeBlock` meets it as any hit: a guard cannot stand in front of the dark, and the module passes it).
- `cardOp` (HR-A): Shine N, Searchlight (twice Seen through `dealHit` on a hunter, then Seen 0), Ink's Seen 0.
- `intentHidden`: hidden while the enemy is Hidden and no Shine this turn.
- `value`: Seen's worth at the leaf, its next bite against a Searchlight in hand.
- `writes: []`: the module names nothing of `scraps`. Its hooks are given only their own state; scraps, Fed and Gorged
  are `scraps`'s alone.
- `hub`: none.

Why it is the risk: each Shine is power now (a card, a removal, Comb jelly's attack, sight of a Hidden bite) for a bite
every turn after, which grows until the player pays to put it out. It writes no scrap, no Fed, no follower: the two
modules meet only on the board.

## 17. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

### 17.1 `scraps`, the defining module

| Member | What it does here |
|---|---|
| `id`, `role: "defining"`, `secondWay: false` | The fight is won when the hunters are down (L76) |
| `writes` | its own state, and chassis parts through core's verbs (`dealHit`, `addEnemy`, `emitMech`) |
| `tuning`, `rules` | the fall a turn, the Gorged step, Fed's +1/+1, hand limit by arms; each a rule with its text |
| `init` | its state: followers, sources, the floor, the pool by colour, the hand limit by act; orders the draw pile for the deal (two to five sources in the first seven) and Glim's set-aside goatfish; never changes the pile |
| `hooks.turnStart` | wake; draw handled by `draw`; one scrap falls from turn 2 |
| `draw` | 7 on turn 1 (the chassis's draw replaced), then 1 |
| `canPlay` | coloured cost against the pool; one source a turn; Whisk in Glim's mouth |
| `cardOp` | a follower joins (into the module's state; its card stands in the exhausted pile, as delve's walls do); Fall N; Settle; Gulp; Full belly; Hot water |
| `endTurn.menu`, `problem`, `name`, `cards` | the payload: each follower's order (`a` attack, `g<uid>` guard that bite, `e` eat), e.g. `a:3,5|e:2|g:4>12` |
| `endTurn.search.seeds`, `grow` | seeds: the shapes (all attack, safe, eat first, eat all, none) over the top attackers; `grow` adds one order at a time in every order (HS-a) |
| `endTurn.forecast` | what each bite will do past its guards, and who eats what |
| `hooks.turnEnd(payload)` | attacks through `dealHit` and the foe's guards; eats; then the hunters' eat at the head of their turn (Gorged, the game's `hitBonus` status: core none) |
| `beforeBlock` | a bite at Maren meets its named guards: their toughness takes it, they hit back, Through passes the rest; returns `{ pass, block: false }` |
| `enemyOp` | Circle, Signal (`addEnemy` with `arrivalOrigin`), Grow, Beckon, the bill, Glim's scrap |
| `value` | followers' worth, Fed, the floor as far as the gang can eat it next turn, less what the hunters will eat |
| `progress` | the hunters' health taken, 0 to 1, never falling |
| `run` | the kit (who will come), the arms, Glim's fight done |
| `hub` | add a source, take one out, the button (`gives` holds its line) |
| `cardText`, `scales` | a card's words at its tier; Fed, scraps or Seen as what a card grows with |
| `observe`, `narrate`, `tell` | the floor's number, each follower's Fed, the hunters' Gorged |
| `hitWords` | "sticks" for Broadbill's bill, "swallows" for Swallow |

Followers live in the module's state, drawn as figures by the client (K3 client M). The hand is kept by the
`endOfTurnKeep` static with `which: "all"` (core none). The chassis's energy is not used (`economy.energy` 0): the
module's pool by colour pays (Q-house-4).

### 17.2 `seen`, the risk module

Section 16. Members: `id`, `role: "risk"`, `writes: []`, `tuning`, `rules`, `init`, `hooks.turnStart`, `cardOp`,
`intentHidden`, `value`, `observe`, `tell`.

### 17.3 What the engine needs, and its size (engine-costs.md)

| Kind | Here | Size |
|---|---|---|
| K1 sources in the deck, one a turn | yes, the module's pool | core none; module S |
| K2 coloured costs, mana that empties | yes | core none; module M |
| K3 creatures that stay | followers | core none; module M; client M |
| K4 combat | (a): blocks named on Maren's turn against shown bites | core none; module M; client M |
| K5 answers at instant speed | armed answers only (Ready) | module M; client M |
| K6 a foe with a deck | only if T5 keeps it | core S to M; module L; sim M |
| K7 a foe with shown intents beside creatures | built first | core none; module M; client M |
| K8 add and remove basic sources | yes | core none (S for a removal verb); module S; client M |
| K9 the button | yes | core none; module S; client S |
| K10 rewards by the deck's colours | yes (LN2031) | core S; module S |
| K11 rule words in the wiki | yes (3.9) | content S |
| K12 the pilot | the payload's seeds and growth (17.1) | section 4's |
| K13 the look in code | the kept look's floor shows the scraps | client M |

**Core changes asked (LN2057 b).** One for the run, none for the fight built first:

1. **K10, rewards that lean by colour (core S).** `rollOffer` draws at even odds; it needs a weight per card read from
   the deck's colours, every card still possible, tied to the seed. Without it the lean of LN2008 and LN2031 cannot be
   made, and a player who wants Heat cannot find it (LN2041).
2. **K6, a hidden part drawn again (core S to M), only if T5 keeps the deck foe.** Without it the search sees the foe's
   hand.

The Unknowns' priced ways need a stop kind the engine lacks (story 14); that is the story's ask, not this draft's.
Each change is told to the trunk's coordinator after the pick, before T4 writes it.

### 17.4 The gate's three parts (graph.ts T3)

1. **The module's contract fits (6.1; `X4-contract.md`).** Section 17: a defining and a risk module, each with its
   role and members; the risk module's `writes` names nothing of the defining module's; every enemy's `mech` operation
   names `scraps`, which has `enemyOp`; every card has words at every tier through `cardText`.
2. **Three or more growth systems (L9).** Section 10: the gang, practice, keepsakes, the kit.
3. **The risk module writes none of the defining module's state (L62).** Section 16: `seen` keeps only Seen and the
   Shine flag; its bill lands through `dealHit`, a chassis path.

## 18. The copy checks (research section 8), each in a line

- **Shandalar:** Magic's rules without Magic's cards, colours or names; a descent, not a map of coloured lands; no ante.
- **Dungeon Run (starter and picks):** sources in the deck and the button; rewards lean by colour, never class bundles; attackers and blockers kept.
- **Path of Champions:** mana from sources in the deck; no champion who levels, no attack token, no spell mana.
- **Eternal's Forge:** a starter grown by rewards with a button for its mana; no draft to a ladder, no influence apart from cost.
- **Inscryption (creatures):** paid with mana and fought with attackers and blockers; no lanes, no sacrifice cost, no scale.
- **Slay the Spire (intents):** a shown next act, which is free; none of its glyphs, sizes or trade for energy.
- **Dungeon Run (bosses):** a boss with a rule of its own; no run of eight, no hero powers.
- **Inscryption (a foe's next play):** no back row feeding lanes.
- **Into the Breach:** shown bites; guarded by followers, never pushed aside on a grid.
- **Arena's play screen:** Pelagic's own steps and dress; the turn's end is one button with the followers' orders on the floor.
- **Magic's turn and combat as rules:** said in Pelagic's words (rests, guard, the floor, the spent pile), drawn in its look.
- **Magic, the standing check:** no name, symbol, colour pie, frame or card title; Gorged, Fed, Shine, Seen, Gulp and Beckon are Pelagic's; Flare, Sift, Boil, Dark, Fry and Lure were caught as Magic card names and dropped.
- **Arena's look:** nothing drawn from it.
- **Nauctis:** no tiers named as its, no whale gods; the whale's fall that feeds the floor is nature's, and this draft's scraps are the real snow, not a god's carcass leaving power.
- **Dominion:** basic sources in Pelagic's colours, never coins bought from a supply.
- **Dungeon Run (rewards):** a stated weight, never themed bundles.
- **Eternal's Forge (offers):** offers never lock; the button sets sources.
- **Inscryption (side deck):** sources sit in the one deck.
- **Subnautica:** the real deep's animals; no base, no crafting, no crush depths.
- **DREDGE:** down through the water, no fishing, no panic at night.
- **Sunless Sea:** the deep's dark is Seen, a bite that grows while the gang shines, not a terror bar fed by fuel.
- **Barotrauma:** a card fight, not a crew.
- **BioShock:** no fallen city.
- **Fathom Reach:** Magic's fight with sources and colours; the way down is the sea's; its shown intents are free, and this draft's hunters grow on scraps, not a hull.
- **Lagan Salvage Run:** solo, going down.
- **Bathyscraft:** cards are followers and tricks, not rooms.
- **Menace from the Deep:** nothing of the Mythos.
- **The look rows (Subnautica, Barotrauma, Iron Lung, In Other Waters, Diluvion, DREDGE, Slay the Spire):** the kept look's lit floor with figures and a hand (LN2057 c); scraps drawn drifting onto it.
- **Mothlight:** down, not across; this draft's growth is from the floor, not from cards played this turn.
- **Last Train:** a follower acts only when named; nothing fires by itself at a turn's start but the falling scrap, which is the sea's.
- **The King Below:** water and what lives in it; nothing in a row fires by itself.
- **Only Skating:** the deepest place is the Bottom; the fight is decided over turns.
- **Everybody Back In:** foes fought, never caged.
- **Her Mark:** no diver, no deep shift.

## 19. The research's T3 questions, answered (research 9.2)

- **Q-kin-1, Q-magic-1, Q-magic-7:** kept: sources in the deck, colours, creatures that stay, blocks the defender
  chooses, several guards on one bite, damage that wears off. Gone: answers in the foe's turn (armed answers only), the
  stack, first strike as a step (Fast stands for it), the turn's named steps.
- **Q-kin-2:** the nearest games' cuts bought speed against one foe; this draft keeps blocks and pays with intents.
- **Q-kin-3:** a guard drawn as a line from the follower to the bite it stands before (LN2057 c).
- **Q-kin-4, Q-house-2:** Ready tricks, armed in Maren's turn, fire by themselves at the moment they name.
- **Q-kin-7, Q-house-13:** carried and healed at stops; the health bar is the run's, drawn on Maren.
- **Q-foe-1 to Q-foe-4, Q-foe-7, Q-house-3:** section 4.
- **Q-foe-6:** difficulty rises by numbers, by more own, by a family's rule, and by the floor (bigger hunters eat more).
- **Q-magic-2:** no stack shown; tricks resolve when played, Ready ones at their moment.
- **Q-magic-4:** Arena's Suggest Lands builds a whole deck; Pelagic's button sets only the sources of a deck the player
  grew, says why in one line, and is overruled by hand.
- **Q-magic-5, Q-magic-6:** section 8 and section 12.
- **Q-magic-8, Q-mana-2, Q-mana-7:** section 13.
- **Q-owned-2, Q-owned-3:** T6's; the cost reads "2 and Drift" in words and marks of the kept look.
- **Q-owned-7:** Pelagic's own words: draw pile, spent pile, the floor, rests.
- **Q-mana-1:** mana.md 7.1's aim, Karsten's reason.
- **Q-mana-6:** a 15-card deck gets the formula's sources with the deal's help; a 40-card deck the formula alone.
- **Q-growth-1:** the starter is weak beside its first rewards (sprats and groupers), and meant to be replaced.
- **Q-growth-2:** a card taken must beat the weakest spell; sources are free and the button refills them.
- **Q-growth-4, Q-growth-9, Q-house-5:** section 13: the lean by colour and act, never to nothing.
- **Q-growth-5:** the button reads the deck's size at each change.
- **Q-deep-8:** depth is priced in the fight (the floor's hunger, the dark's bite), not as a clock.
- **Q-house-8:** the payload's shapes and one-order growth keep a turn's options small; T4 reads the wide-beam share.

## 20. The simulation

A throwaway model of these rules in TypeScript, one process under one slot of the worker lock. Not the yard's
engine. Seeds: the yard's dev and confirm pools (`packages/sim/src/seeds.ts`), the first 100 of each; never the frozen
seeds. One population (LN315): the story's ten cases (Stragglers, A Curtain of Threads, A Mouthful of Fangs, Blue Shark,
Broadbill, A Gulper, Dragonfish, Auntie Glim, Hagfish, Carmine), each fight dealt an act deck (the starter and two
picks a fight from the sample pool, leaning to two colours), 100 dev and 100 confirm seeds a case in every reading. The
stress pack (20.3b) is named where used.

**Players.** *Random*: lays a source, plays each payable card at even odds, gives each follower a random order.
*Greedy*: plays the most mana it can, attacks with what survives, guards the biggest bite, eats with the rest.
*Searching*: tries up to 16 play sets × up to 32 attack sets × 5 order shapes, simulates the hunters' turn with the
draw pile shuffled, the deck foe's hand resampled and Hidden bites resampled, and scores the leaf by health, the hunters'
health and Gorged, the followers' worth, Seen against a Searchlight in hand, and the floor as far as the gang can eat it.
*Waiter* (LN180): the greedy player that never attacks unless Beckoned.

### 20.1 Players (`node sim.ts players 100`)

| | random | greedy | searching | waiter |
|---|---|---|---|---|
| Win, dev / confirm | 30.1% / 29.1% | 78.6% / 80.1% | 97.7% / 98.6% | 81.0% / 80.2% |
| Health lost, dev / confirm | | 37.0 / 36.2 | 16.2 / 16.8 | 29.0 / 28.8 |

By case (dev; confirm in `out/players.md`), searching win and health lost: Stragglers 98.0% 8.8, Threads 100% 8.9,
Fangs 99.0% 7.8, Blue Shark 90.0% 34.8, Broadbill 99.0% 11.9, A Gulper 98.0% 18.4, Dragonfish 99.0% 16.2, Auntie Glim
94.0% 31.1, Hagfish 100% 13.0, Carmine 100% 11.3. The searching player eats on 37.9% of follower-turns (22.0% at
Carmine to 49.1% at Dragonfish); the gang eats 7.33 scraps a fight and the hunters 2.44.

### 20.2 What each rule does (the same population)

| Variant, dev / confirm | searching win | greedy win | random win | waiter win | searching eats |
|---|---|---|---|---|---|
| As written | 97.7% / 98.6% | 78.6% / 80.1% | 30.1% / 29.1% | 81.0% / 80.2% | 37.9% / 37.9% |
| No scrap falls each turn (`--drift=0`) | 99.6% / 100% | 91.8% / 92.3% | 33.7% / 33.5% | 35.9% / 36.9% | 17.9% / 17.5% (1.6% in the poorest case) |
| Hunters never eat (`--no-hunter-eat`) | 98.1% / 98.5% | 98.9% / 99.1% | 66.5% / 72.3% | 82.7% / 82.5% | 27.8% / 26.9% |
| Seen empties each turn (`--seen-empties`) | 97.7% / 98.6% | 80.3% / 80.7% | 31.4% / 30.6% | 83.7% / 82.4% | 37.8% / 37.9% |

The hunters' eating is what asks for play: without it the greedy player wins almost every fight. The falling scrap is
what makes eating a choice in every fight: without it, solo hunters leave nothing to eat. Seen staying changes little in
act decks with few shine cards; it is the Shine route's tension.

### 20.3 The routes, three ways

(a) On the story's ten cases (`node sim.ts routes-cases 100`), dev / confirm:

| Route | Scaler | Alone | With partners | Among random cards |
|---|---|---|---|---|
| Eaters | most Fed on one follower | 3.66 / 3.72 | 5.58 / 5.63 | 3.92 / 4.12 |
| School | most small fry at once | 0 / 0 | 4.00 / 4.07 | 0.36 / 0.33 |
| Shine | Seen at each Searchlight | 0 / 0 | 3.56 / 3.53 | 0.64 / 0.45 |
| Hot water | scraps at each Hot water | 3.23 / 3.06 | 3.64 / 4.44 | 2.86 / 3.00 |

Health lost, alone / partners / random (dev): Eaters 15.4 / 19.9 / 19.0, School 14.6 / 14.8 / 19.0, Shine 15.0 / 22.0
/ 19.2, Hot water 11.6 / 19.0 / 16.5.

(b) On the stress pack (`node sim.ts routes 100`: one hunter at 999 health whose own keep coming, 10 turns, so a route's
growth can be read past the turn the story's fights end), the route's damage a turn in turns 6 to 9, dev / confirm:
Eaters 3.18 / 2.77 alone, 3.02 / 3.93 with partners, 3.19 / 3.22 random (most Fed 4.48 / 4.73, 5.66 / 5.74, 4.27 /
4.44); School 0.69 / 0.66, 3.19 / 4.24, 0.68 / 0.71; Shine 0.21 / 0.22, 1.98 / 1.89, 0.37 / 0.42; Hot water 2.02 /
1.95, 1.71 / 2.78, 1.42 / 1.85.

Read: the School and Shine scalers ask everything of the player (near 0 alone and among random cards). The Eaters'
Fed separates on both pools, though its damage does not on the stress pack (every follower eats, so a random deck eats
too). Hot water separates on confirm and weakly on dev.

### 20.4 The foe both ways (`node sim.ts foes 100`)

| Case | intent: search win, health lost (spread) | deck: search win, health lost (spread) | flips on a foe reshuffle, intent / deck | greedy win, intent / deck |
|---|---|---|---|---|
| Stragglers | 98.0%, 8.8 (10.4) | 91.0%, 20.2 (15.3) | 0% / 8% | 99% / 95% |
| Threads | 100%, 8.9 (6.4) | 100%, 12.1 (6.8) | 0% / 0% | 98% / 80% |
| Fangs | 99.0%, 7.8 (8.1) | 97.0%, 10.9 (10.0) | 0% / 0% | 99% / 98% |
| Blue Shark | 90.0%, 34.8 (12.7) | 88.0%, 35.1 (12.7) | 0% / 0% | 58% / 41% |
| A Gulper | 98.0%, 18.4 (9.8) | 98.0%, 22.1 (10.4) | 0% / 0% | 91% / 84% |
| Dragonfish | 99.0%, 16.2 (11.4) | 98.0%, 18.8 (12.6) | 1% / 2% | 100% / 98% |
| Hagfish | 100%, 13.0 (7.6) | 100%, 16.8 (9.7) | 0% / 1% | 84% / 77% |
| Carmine | 100%, 11.3 (6.2) | 100%, 9.1 (7.1) | 0% / 1% | 90% / 33% |

Dev seeds; confirm in `out/foes.md` (Stragglers' deck flips 6%). Search time a fight: 0.9 to 2.3 ms for the intent
foe, 1.0 to 4.0 ms for the deck foe.

### 20.5 Hidden intents (`node sim.ts hidden 100`)

Dragonfish: hidden 8.10 / 8.54 turns a fight, shown by a Shine on 1.55 / 1.63 of them (19.1%). Win 100%; health lost
16.0 / 18.2 with shine cards, 13.7 / 15.6 without.

### 20.6 Maren's arms (`node sim.ts arms 100`)

Act 3's cases at eight arms and seven: win 100% both; health lost 12.2 and 12.2 (dev), 13.2 and 13.2 (confirm).

## 21. Decisions, and how to overrule each

| Decision | The other way | Evidence | How to overrule |
|---|---|---|---|
| The defining mechanic is the floor's food: eat or leave it | A depth clock or pressure (Q-deep-8) | L75 and the story: nothing counts down; 20.2: the race asks for play | Pick another draft's mechanic at the synthesis |
| One scrap falls each turn from the second | Scraps only from deaths | 20.2: without it eating is near absent against a lone hunter (1.6% of follower-turns) | `tuning.fall` 0 |
| The hunters eat at their turn's start, and keep it | They eat at the end; it fades | Scraps from the gang's dead must lie for the gang (14, turn 6); fading would make leaving free | A rule's text and its tuning |
| The intent foe is built first | The deck foe first | K7 core none against K6 core S to M; 20.4: the deck foe flips 8% of Stragglers on its shuffle | T5's probe |
| Blocks named on Maren's turn against shown bites | Blocks inside the foe's turn | K4a core none, K4b core L | Not without core L |
| Answers are armed (Ready) | Instant speed with a stack | K5 core L | Not without core L |
| The risk is Seen, which stays | Seen empties each turn | 20.2: little change in act decks; staying makes the Shine route a choice of when to cash | `--seen-empties` reads it; a tuning flag |
| A new follower can guard, not attack or eat | It can do nothing | Magic's rule (LN2003) | A rule's text |
| Hand kept, at most Maren's arms | Discard each turn | Magic's rule; the story's arm (story 14) | `endOfTurnKeep` off |
| No keepsake from Carmine | One that does nothing | LN2042 | The story's owner |
| The squid fed in Act 2 comes Fed 2 | The same as found | LN2042: feeding must buy something | The story's owner |
| Card names changed where `titles.py` found Magic's | Keep them | `titles.py check` hits | Never: LN2027 |
| Core asks named here, not filed | File each now | LN2057 b: told to the trunk's coordinator after the pick | The synthesis files them |

## 22. What is open

1. **The routes' heights are reached but not paid** (20.3): with partners, health lost rises on three routes. A3's
   tuning, or faster partners.
2. **Hot water's partners raise its scaler weakly on dev** (3.64 against 3.23 alone). A partner that pays only under the
   worms would separate it.
3. **Sight of a Hidden bite costs more than it saves** (20.5). Widen the Hidden range, or let a Shine also stop that
   bite's growth.
4. **The lost arm costs nothing measurable** (20.6). The story shows it either way.
5. **Act 3's Unknown pool is near fixed by the page's count** (LN2043): for the story's owner.
6. **Win in a crowd sits on one piece** (LN2042): for the story's owner.
7. **The deck foe swings harder** (20.4): T5's probe.
