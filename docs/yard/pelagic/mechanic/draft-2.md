# Pelagic: the mechanic, draft 2 — the fall

Stage T3, round r1, seat draft-2. One design, written blind. The numbers in this draft come from a throwaway
simulation of the rules below (section 15). Nothing here is code of the game.

## On one page

**The defining mechanic, in one sentence.** Whatever dies in a fight sinks to the floor as the fall, and any follower,
yours or the hunt's, can give up its act to eat from it and grow until the fight ends.

That is what a descent alone against the deep adds to Magic's turn. Down here food comes from above and nothing is
wasted: "Everything that falls feeds somebody in the end" (the story's Agnes, 7.4). Every trade in combat, the heart
of a Magic fight, now leaves something on the floor, and both sides race to eat it. A chump block feeds your gang. A
kin you kill feeds you, or the hunter if you are slow. The mana button is the run's help; the fall is the fight's own.

**What is scarce in a turn, in one sentence.** Each follower's one act a turn (strike, guard or eat) is what is
scarce, and the one source laid a turn decides how many followers you have to spend those acts.

**The turn, short.** Magic's, in its rules and in Pelagic's words: ready your followers, draw one, lay at most one
source, pay coloured mana for followers and tricks, then give each ready follower one order against the intents the
hunt shows. Strikes meet the hunt's kin, which block by a rule on the screen. The hunt's turn runs in one step. Damage
wears off; the hunter's wounds do not. When the hunter's health is gone, the hunt breaks and the fight is won.

**The foe.** A hunt: one hunter, whose health is the hunt's life, and its kin, small creatures that stay, block and
strike. Each shows its next act. A foe that plays from a hidden hand of its own is designed beside it for T5's probe
(section 9); the shown intents are built first.

**The risk.** Maren's arms. A card with **Stretch** puts one of her eight arms out for the rest of the fight (seven
after the Sparks). Arms out make her reach longer: some cards grow with them. Every hit that reaches her is one bigger
for each arm out. The risk module writes nothing of the fall's state.

**Routes.** Four, one a colour and one Maren's own: **Shoal** (Glow, a school that grows by striking together),
**Gorge** (Drift, eat the fall and grow huge), **Vent** (Heat, tend the fall and burn it into damage), **Eight Arms**
(colourless, arms out and Wring). Three bridge cards join them (Slime Eel, Hairy Crab, Long Jet).

**The mana.** Three colours: Glow, Drift and Heat. The starter holds its own sources. Basic sources are added and
removed freely between fights. The button's line reads "6 sources: 3 Glow, 3 Drift, for a curve of 1.5" for the
starter and says when a colour falls short. Rewards lean to the deck's colours by a stated weight, never to nothing.

**Engine.** It fits today's contract as a defining module and a risk module, with blocks named on the player's turn
against shown intents (core none). It asks core for three small things: the hand kept between turns (S, a row the
research's table does not hold), offers weighted by colour (K10, S), and a removal verb between fights (K8, S). A deck
foe would add a hidden hand drawn again for the search (K6, S to M) only if T5 picks it.

**What the simulation says** (one population: the story's 20 cases, dev and confirm seeds from 0, N = 200 for every
reading; section 15). The searching player wins 24.5% (dev) and 24.0% (confirm) of runs, half a point under
`hard.beatable`; greedy and random win none and reach fewer fights. Feeding off, or the fall off, drops the searching
player's wins to 0% in both pools; the arms off changes nothing. Each route's scaler, put in the opening hand, reads
highest with its partners (Shoal 3.3 times the starter's late damage, Gorge 2.0, Eight Arms 1.4, Vent 1.1); Gorge
reaches much of that beside any cards, and Vent is weak. The safe wait costs little in a fight's first two turns, where
a Magic-like fight has little to hold back, and costs more from turn 3. Both measures that do not fit a board game are
asks to the harness.

## 1. The table

| Pelagic's word | What a Magic player calls it | On the screen (T6's kept look) |
|---|---|---|
| Maren | the player; her health is the run's health | she stands at the near side of the lit floor |
| follower | a creature | a figure on the floor, its power and toughness on its card |
| trick | a sorcery: played in your main phase | a card from the hand, then gone to the spent pile |
| source | a basic land | a mark at the left of the floor, lit while unspent |
| the deck, the hand, the spent pile | library, hand, graveyard | the deck and the spent pile as stacks; the hand below |
| the floor | the battlefield | the lit ground where followers and foes stand |
| rested | tapped | the figure's light low (the story's own mark, never Magic's tap symbol) |
| new | summoning sick | a faint figure until its first turn |
| the hunt | the opponent | the hunter and its kin across the floor |
| the hunter | the opponent's life, as a creature that acts | the big figure; its health is the hunt's |
| kin | the opponent's creatures | small figures beside the hunter, each with its intent |
| the fall | none: Pelagic's own | a heap of drifting specks in the middle of the floor, with its number |

The words follower, trick and source are the story's and are kept (LN2042 asks about them; section 12 answers). A
Magic player knows the table by its layout: figures facing across a floor, power and toughness on each follower, sources
as plain marks, a hand below.

## 2. The turn, rule by rule

**Before the first turn.** The deck is shuffled and six cards are drawn. If those six hold no source, or nothing but
sources, they go back and six more are drawn, once, free, and the screen says so ("dealt again"). The game gives what a
player would always take (LN319); there is no mulligan to choose.

**Your turn.**

1. **Ready.** Your followers stand ready. A follower that joined last turn is no longer new.
2. **Draw.** Draw one card, on the first turn too. When the deck is empty, the spent pile is shuffled into a new deck.
   An empty deck never loses the fight.
3. **The hunt shows its intents.** The hunter and each kin show one act each: **Strike N**, **Feed N**, **Call**,
   **Grow N** or **Guard**. A strike may carry a mark: **Through** (what its guard does not stop reaches Maren),
   **Beckon** (it pulls your smallest free follower in front of it if nobody guards), **Gape** (a guard it can kill
   is swallowed whole and leaves nothing in the fall), **Twice** (it strikes two times), **At light** (it strikes only
   if the floor is lit this turn). A Feed intent with nothing in the fall shows the hunt's next act instead.
4. **Main phase.** Lay at most one source from the hand. Each source gives one mana of its colour each turn; what is
   unspent empties at the turn's end. Pay for followers and tricks with mana: a cost has a generic part and a
   coloured part ("{1}{D}": one of any colour and one Drift). A follower joins new: it can guard this turn, but cannot
   strike, eat or tend. Laying a Glow source or playing a Glow card lights the floor for this turn.
5. **Orders.** Give each ready follower one order: **strike**, **guard** (one shown strike), **eat**, **tend** (a
   follower with Tend only) or **wait**. A new follower may guard or wait. The game proposes orders (the payload's
   seeds, section 13) and draws each guard as a line from the follower to the strike it meets, as T6's look keeps it.
6. **End the turn.** The round resolves in this order, shown as a strip under the floor:
   - **a. Eating.** Your eaters eat first: each takes up to 2 from the fall and rests. A follower with **Gulp N** eats
     up to N as it strikes and does not rest for it. Each bite is +1/+1 until the fight ends (**grown**).
   - **b. Strikes.** Your strikers go in. Each ready kin blocks by the rule shown on the screen (below). A blocked
     striker and its kin deal damage to each other. A striker nobody blocks wounds the hunter. A striker with
     **Through** that kills its blocker carries the rest of its damage to the hunter. What dies sinks.
   - **c. The floor's own.** Tending followers put their Tend into the fall and rest. Cards that say "at the end of your
     turn" act (Wring, Vent Keeper; a Lantern Shark's fry joins).
   - **d. The hunt's turn.** Its kin stand ready again. The hunter, then each kin left to right, does what it showed.
     A strike meets the followers you set to guard it: it deals its damage to them, killing what it can, smallest
     first, and each guard deals its power back to a kin that struck it. A guard never wounds the hunter: the hunter is
     hurt only by strikes that reach it and by tricks. A strike nobody guards hits Maren. A Feed eats from the fall: the
     hunter heals 3 for each bite, a kin grows +1/+1 for each. A Call brings one kin of the hunt's kind (at most six
     stand). A Grow makes every later strike of the hunter bigger.
   - **e. Damage wears off** on followers and kin. The hunter's wounds stay. Hand above eight: the extra are spent.
7. **The end.** The hunter at 0: the hunt breaks, the kin flee, the fight is won. Maren at 0: the run is over.

**The kin's block rule (shown on the screen).** Each ready kin, biggest first, steps in front of the striker it can kill
and live through. Failing that, the striker it can kill. Failing that, a kin that shows Guard, or that stings, steps in
front of the biggest striker whatever happens. A kin that is **Dazzled** or **Grabbed** this turn does not block. The
rule is fixed, so the player plans against it; the screen draws each expected block before the turn ends.

**Bold (the hunt's answer to waiting, LN180).** When a turn deals the hunt no damage at all while a follower of yours
with power stood ready to strike, the hunter grows bolder: its strikes are 1 bigger for the rest of the fight. The
hunter shows a mark with the count. It fires on what the player did, never on a turn number (L75).

**What of Magic's fight is kept, and what is changed (LN2028, Q-kin-1, Q-magic-1, Q-magic-7).**

| Magic | Pelagic | Why |
|---|---|---|
| Lands and spells in one deck, one land a turn | kept: sources, one a turn | LN2028 |
| Five colours | three: Glow, Drift, Heat (section 10) | the story's three depths |
| Generic and coloured costs, mana that empties | kept | LN2028 |
| Creatures that stay, tap, summoning sickness | kept: followers, rested, new | LN2028 |
| Attackers chosen, blockers chosen by the defender | your strikers chosen by you; the hunt blocks by a shown rule; your guards named on your turn against shown strikes | engine-costs K4(a): core none. Choosing blocks inside the foe's turn is core L (K4(b)) |
| Several blockers on one attacker | kept for your guards: several may meet one strike | the engine's `beforeBlock` sends each hit to its blockers |
| Damage both ways, gone at the turn's end | kept for followers and kin; the hunter's wounds stay | the hunter is the hunt's life |
| Instants and the stack | dropped; one armed answer (Ink Cloud) | K5 is core L; a screen with no second person cannot make priority plain (LN2028) |
| Mulligan | a free redeal of a hand with no source or no spell | LN319 |
| Drawing from an empty library loses | dropped: the spent pile is shuffled in | a long fight never ends on a count |
| First player skips the draw | dropped: you draw on turn one | there is no second player |
| Seven-card hand, hand limit seven | six, limit eight | a single-player fight opens a little faster |

## 3. The defining mechanic: the fall

**Rules.**

- **Sinking.** When a follower or a kin dies, its size goes into the fall: its toughness, at most 3. A card with
  **Rich N** leaves N more. The card goes to the spent pile; the body leaves food.
- **Eat.** An order. The follower rests this turn and eats up to 2 from the fall. Each bite gives +1/+1 until the fight
  ends (grown).
- **Gulp N.** The follower eats up to N as it strikes, before damage, and does not rest for it.
- **Tend N.** An order for a follower that has it: it rests and puts N into the fall.
- **Vent N.** Spend up to N from the fall: the hunter takes twice what was spent.
- **The hunt eats too.** A Feed intent shows how much it will take. You eat in step 6a; the hunt eats in 6d. What you
  leave, they take. A hunter heals 3 a bite; a kin grows +1/+1 a bite.
- **When.** The fall is empty when a fight starts, but for Carmine's fight, which opens on the whale (section 11). It
  empties when the fight ends.

**Why it is Pelagic's own.** Magic's graveyard holds cards. The fall holds no cards: it is one number on the floor,
made by any death on either side, eaten by bodies on both sides, and spent by the player's Vent. The nearest kin in
other games are Inscryption's bones and Hearthstone's corpses, both a currency that only its owner gains and spends on
costs. The fall is food: both sides race for it, eating grows a body for the fight, and leaving it has a price.

**What it changes in combat.** A Magic player counts a trade as even when two bodies die. Here a trade is not even:
whoever eats next turn gets bigger. A chump block costs a card but feeds your gang. Killing a kin that shows Feed stops
it eating. Leaving the fall full while the hunter shows Feed heals the hunter. Guarding with a body you mean to lose
puts food on the floor for a Gulp striker next turn. These are the fight's decisions, and only the fall asks them.

## 4. The risk: Maren's arms

**Rules.** Maren has eight arms; after the Sparks she has seven (story 7.2). A card with **Stretch** puts one arm out
for the rest of the fight when it is played. Arms out stay out until the fight ends or a card pulls them back. When
every arm is out, a Stretch card cannot be played (`canPlay` says why). Every hit that reaches Maren is 1 bigger for
each arm out.

**What arms out pay.** **Wring** (the rest of the fight, at the end of your turn, the hunter takes 2 for each arm
out). **Long Jet** (2 damage to a kin, +1 for each arm out). **Every Arm** (three arms out; your followers get +1/+0 for
each arm out this turn). The Stretch cards themselves are cheap and good: draw two for one mana, a kin's strike
stopped, a mana of any colour.

**How it softens and how it pays more (B1.4-risk-relics).** Old Shell (arms out count half on a hit). Ink Sac (the
first Stretch each turn puts no arm out). Long Arm (arms out add nothing to the first hit each turn). Ink Cloud, a
trick, pulls two arms back and stops the next hit this turn.

**The compounding payoff keeps its cost (P1).** Wring's damage grows with arms out, and so does every hit. A player who
puts six arms out takes six more from every strike that gets past the gang. The upside is not averaged down; the cost
is not removed.

**L62.** The risk module's state is its arms and arms out. Its bill lands on the chassis's path for hits on Maren
(`beforeBlock` adds to the hit's amount). It reads the floor's public state (to know which strike reaches Maren) and
writes nothing of the fall, the grown counts or the kin. The fall's module writes nothing of the arms.

## 5. Counts on the screen (LN172, LN174, LN180)

| Count | What raises it | What spends it | What it does when spent or at its mark | What a player says of it | The decision only it asks |
|---|---|---|---|---|---|
| Mana by colour (this turn) | each source in play, one of its colour, every turn | paying costs; empties at the turn's end | casts followers and tricks | "Each source gives me one of its colour a turn." | which cards this turn, which source to lay |
| Maren's health | rests, the seam between acts, some Unknown ways | hits that reach her; one more per arm out | at 0 the run ends | "What gets past my guards hits me, and my arms out make it worse." | guard or race |
| The fall | deaths (size, at most 3), Rich, Tend, Settle, What Falls, the whale | Eat, Gulp, Gobble (yours); Feed (theirs); Vent | grows whoever eats it; Vent turns it into damage | "What dies sinks; whoever eats first grows." | eat it, burn it, or leave it to the hunt |
| Grown (on a follower or a kin) | each bite eaten | nothing; it lasts the fight | adds to power and toughness | "That one ate three, so it is three bigger till the fight ends." | which follower eats, and whether it strikes this turn instead |
| Arms out (of 8, then 7) | Stretch cards | Ink Cloud pulls two back | Wring and Long Jet grow; every hit on Maren grows | "Every arm I put out makes my tricks better and every hit worse." | how far to reach this fight |
| The hunter's health | nothing of yours; its Feed heals it | your strikes that reach it, your tricks, Vent, Wring | at 0 the hunt breaks | "Get through to the hunter and the fight ends." | strike the hunter or clear the kin |
| Bold (on the hunter) | a turn that deals the hunt nothing while a follower could strike | nothing | each point makes its strikes 1 bigger | "If I sit back it gets braver." | strike now with what you have, or set up |

**Two counts never do one job (LN174).** The fall is shared and asks who gets it and in what form (growth or damage).
Grown belongs to one body and asks which body to build. Arms out is a price you choose; health is the stake it raises.
Bold is the hunt's, and only it punishes a turn of doing nothing.

**The safe wait (LN180).** The state that stops the hunt's threat without ending it is a wall of guards that strikes
nothing. It costs more the longer it is held, in four ways: Bold raises every later strike; Call adds kin up to six;
Feed eats what your guards' deaths put on the floor and heals the hunter 3 a bite; Grow intents (the bosses) never come
down. Section 15 reads what waiting two turns costs.

## 6. Growth systems and how they multiply (L9)

1. **The gang.** Followers stay on the floor and every card taken adds a body. Bodies make the fall when they die,
   eat it, guard and strike. Run-level and fight-level.
2. **The fall and grown.** Bites make followers bigger for the fight. The more that dies on either side, the more can
   grow. Fight-level.
3. **Arms out.** Each Stretch card raises what Wring, Long Jet and Every Arm pay, and what every hit costs.
   Fight-level, a risk.
4. **Practice and keepsakes.** A rest may practise one card (+1 to its numbers). Keepsakes change the rules of the
   other three. Run-level.

**How they multiply.** A school's fry die guarding and feed the eaters (Shoal × the fall). A Pelican Eel doubles every
bite, and Shoal and Rich bodies dying make the bites (Gorge × the gang). Tenders fill the fall each turn and a Vent
Keeper burns what they tended (Vent × the fall). Every Arm lifts every striker by the arms out (Eight Arms × the gang).
Practice raises a Gulp, a Tend or a Shoal by one, and so raises every turn's growth.

## 7. Routes

Each archetype has a route that breaks the game a little once arranged. Each is built so that none reaches its height
alone or beside any cards: each scaler counts something the starter does not have and a deck must go out of its way to
hold (LN297). Section 15 (R2) reads it: Shoal, Vent and Eight Arms hold to it; Gorge's scaler reaches much of its
height beside any cards, which is open (section 19).

| Route | Colour | The scaler (what grows with a count the game keeps) | What the player arranges | Partners named in the sim | Height once arranged (by the rules; and R2's late damage, assembled, over the starter's) | What stops it |
|---|---|---|---|---|---|---|
| **Shoal** | Glow | The Shoal count: each Shoal striker is +1 for each other Shoal striker; a **Lantern Shark** lifts each by 1 more and, when three or more strike, a fry joins | many cheap Shoal bodies striking together, kept alive by guards; Spawning Run; Dazzle to clear blockers | Lanternfish, Hatchetfish, Spawning Run | a school of five to seven, each striking for 4 to 6; R2 3.3 times | kin that block (each block stops a striker); Bold if the school waits |
| **Gorge** | Drift | Grown: a follower's bites; a **Pelican Eel** doubles each bite the other followers eat | makers of the fall (Settle, Sea Lily, Rich bodies, deaths) and Gulp strikers that eat before the hunt does | Settle, Sea Lily, Brittle Star | one or two followers of 10/10 and more by turn six; R2 2.0 times | a hunt with no kin leaves nothing to fall; a Feed hunter eats first if you wait; Swallow takes a big guard whole |
| **Vent** | Heat | The fall spent each turn: a **Vent Keeper** vents what your followers tended this turn | tenders (Tube Worms, Vent Shrimp, Sea Lily, Hairy Crab) kept alive behind Shell guards; Spout and Hot Plume for the rest | Tube Worms, Vent Shrimp, Spout | 6 to 10 damage a turn at the end of your turn, past every kin; R2 only 1.1 times | tenders rest, so they neither strike nor guard; a Feed hunt eats the fall first if you let it |
| **Eight Arms** | none: Maren's own | Arms out: **Wring** deals 2 a turn for each; Every Arm lifts every striker by each | Stretch cards early (Feel Around, Grab, Change Colour), Wring once three or more are out, Ink Cloud and the soft keepsakes to live with it | Feel Around, Grab, Every Arm | 10 a turn from Wring alone at five arms; R2 1.4 times | every hit that gets through is five bigger; the gang must guard everything |

**Bridges (LN2014: a few cards made to join the lines).** **Slime Eel** (a Drift card with Glow's Shoal, and Rich 2: it swims
with the school and feeds the gorge when it dies). **Hairy Crab** (Heat and Drift: Tend 2 on a 2/3 body: food for an eater or
fuel for a vent). **Long Jet** (Heat and Maren's: Stretch, 2 damage to a kin and 1 more for each arm out). And one
keepsake that pays for variety (L28): **Comb of Light** (each fight starts with 1 in the fall for each colour among your
sources).

**A relic that removes the defining mechanic's constraint (L21).** **Hollow Stone**: eating does not rest a follower.
Each striker and guard eats up to 2 as it acts. A player who finds it goes all in on the fall.

**More than one decision in every route, late in a run too (LN137).** Shoal: who strikes and who guards to keep the
school alive; when to Spawn; whom Dazzle clears. Gorge: who eats; whether to strike now or grow one more turn; whether
to leave the fall to a Feed hunter. Vent: tend or strike; vent now or let an eater take it. Eight Arms: how far to
reach against the strikes shown; when to pull back.

**Power-ups priced by the place they keep (LN139).** Lantern Shark, Pelican Eel and Vent Keeper are bodies on the floor
that a kin can kill; each lifts only cards the starter does not hold. Wring is a card that does nothing alone.

**Defense into offense (LN141).** A guard deals its power back only to a kin that strikes it, never to the hunter. In
the first simulation guards wounding the hunter were the largest damage channel of the winning runs: a block that also
paid as a strike. The rule was changed and the channel now reads small (section 15, R1).

## 8. Core mechanics, makers and shares (LN177, LN2013)

Two core mechanics: **the fall** (the defining module) and **the arms** (Stretch, the risk module). Shoal is a route's
keyword, not a core mechanic.

| Role | The fall | The arms |
|---|---|---|
| Makers, of different shapes | any death (every trade); **Rich** bodies (Grenadier c, Slime Eel u); **Tend** each turn (Vent Shrimp c, Sea Lily c, Tube Worms u, Hairy Crab u); **Settle** c (3 at once); **Let Sink** c (a follower dies, draw a card); **What Falls** r (the fall doubles); Glass Bottle and Comb of Light (keepsakes); the whale (Carmine's fight) | Stretch cards: Feel Around c, Grab c, Change Colour c, Long Jet u, Every Arm r (three at once) |
| Payers (read it) | Eat (every follower); **Gulp** (Sea Cucumber c, Brittle Star c); **Gobble** u (eat 3 at once without resting) | Long Jet; Every Arm |
| Multipliers | Pelican Eel r (bites doubled); What Falls r; Warm Stone r (Vent three times) | Every Arm (each arm lifts every striker) |
| Converters | Vent (fall into damage); Let Sink (a follower into food and a card); Hollow Stone r (eat without resting) | Ink Cloud c (arms back into a stopped hit) |
| Cash-ins | Spout c (Vent 4); Hot Plume u (Vent 8); Vent Keeper r (Vent each turn) | Wring u |

Makers among commons (LN2013): Grenadier, Sea Lily, Settle, Let Sink and Vent Shrimp, beside the deaths every fight
makes. A player offered a Gulp card can expect to find a maker.

**Shares of the sample pool** (37 card kinds, the starter's included; `share.*` in `yard/harness/targets.ts`, read by
the sim's `share.mjs`):

| Mechanic | Strict | Wide | Keepsakes |
|---|---|---|---|
| The fall | 16 of 37 (43.2%): clears `share.strict` | 25 (67.6%): clears `share.wide` | 4, all making or spending it: clears `share.relics` |
| The arms | 7 of 37 (18.9%): clears `share.strict` | 7 (18.9%): clears `share.wide` | 3 (Old Shell, Ink Sac, Long Arm), Ink Sac changing how an arm goes out: clears `share.relics` |
| Together | 23 of 37 (62.2%): clears `share.together` | | |

A full pool (T4, A3) is about twice this size. The shares are a design aim for it, not a count of it.

## 8a. The sample pool and keepsakes

The cards the simulation plays: 37 kinds, the starter's five included. Rarity: c common, u uncommon, r rare.

| Card | Cost | Kind | Text | Rarity | Line |
|---|---|---|---|---|---|
| Bosun | {1}{D} | follower 2/3 | (the grouper) | starter | |
| Whisk | {G} | follower 1/2 | When Whisk joins, look at the top card of your deck; you may put it at the bottom. | starter | |
| Rockfish | {2} | follower 2/2 | | starter | |
| Ink Puff | {1} | trick | A follower gets +0/+3 this turn. | starter | |
| Nip | {1} | trick | 2 damage to a foe. | starter | |
| Lanternfish | {G} | follower 1/1 | Shoal. | c | Shoal |
| Hatchetfish | {1}{G} | follower 1/2 | Shoal. | c | Shoal |
| Moray | {2}{G} | follower 3/2 | | c | |
| Firefly Squid | {1}{G} | follower 1/1 | Shoal. When it joins, Dazzle a kin. | u | Shoal |
| **Lantern Shark** | {1}{G}{G} | follower 2/3 | Your other Shoal followers get +1/+0 when they strike. When three or more Shoal followers strike, a 1/1 Shoal fry joins. | r | Shoal (scaler) |
| Spawning Run | {1}{G} | trick | Two 1/1 Shoal fry join. | c | Shoal |
| Dazzle | {G} | trick | Dazzle two kin. | u | Shoal |
| Sea Cucumber | {D} | follower 0/3 | Gulp 3. | c | Gorge |
| Grenadier | {1}{D} | follower 2/1 | Rich 1. | c | Gorge |
| Brittle Star | {1}{D} | follower 1/3 | Gulp 3. | c | Gorge |
| Sea Lily | {1}{D} | follower 0/3 | Tend 2. | c | Gorge, Vent |
| Slime Eel | {1}{D} | follower 1/1 | Shoal. Rich 2. | u | bridge: Gorge and Shoal |
| **Pelican Eel** | {2}{D}{D} | follower 2/4 | Through. Each bite your other followers eat gives +2/+2. | r | Gorge (scaler) |
| Settle | {1}{D} | trick | Put 3 into the fall. | c | Gorge |
| Let Sink | {D} | trick | A small follower of yours dies. Draw a card. | c | Gorge |
| Gobble | {2}{D} | trick | A follower eats 3 from the fall and does not rest. | u | Gorge |
| What Falls | {2}{D}{D} | trick | The fall doubles. | r | Gorge, Vent |
| Scaly Snail | {1}{H} | follower 1/4 | Shell 1. | c | |
| Vent Shrimp | {H} | follower 1/2 | Tend 1. | c | Vent |
| Tube Worms | {2}{H} | follower 0/5 | Tend 2. | u | Vent |
| Hairy Crab | {1}{H}{D} | follower 2/3 | Tend 2. | u | bridge: Vent and Gorge |
| **Vent Keeper** | {2}{H}{H} | follower 1/4 | Shell 1. At the end of your turn, Vent as much as your followers tended this turn. | r | Vent (scaler) |
| Water Jet | {1}{H} | trick | 3 damage to a kin. | c | |
| Spout | {1}{H} | trick | Vent 4. | c | Vent |
| Hot Plume | {2}{H}{H} | trick | Vent 8. | u | Vent |
| Feel Around | {1} | trick | Stretch. Draw two cards. | c | Eight Arms |
| Grab | {1} | trick | Stretch. A kin neither acts nor blocks this turn. | c | Eight Arms |
| Change Colour | {0} | trick | Stretch. Add one mana of any colour. | c | Eight Arms |
| **Wring** | {2} | trick | For the rest of the fight, at the end of your turn, the hunter takes 2 for each arm out. | u | Eight Arms (scaler) |
| Ink Cloud | {1} | trick | Pull two arms back. Stop the next hit on Maren this turn. | c | Eight Arms |
| Every Arm | {3} | trick | Stretch, then put two more arms out. Your followers get +1/+0 for each arm out this turn. | r | Eight Arms |
| Long Jet | {1}{H} | trick | Stretch. 2 damage to a kin, and 1 more for each arm out. | u | bridge: Vent's colour and Eight Arms |

| Keepsake | Rarity | What it does | Rule it serves |
|---|---|---|---|
| Glass Bottle | c | The first follower of yours to die each fight leaves 3 more in the fall. | the fall |
| Mussel Shell | c | +6 most health. | |
| Old Shell | u | Arms out count half on a hit. | B1.4: softens |
| Ink Sac | u | The first Stretch each turn puts no arm out. | B1.4: softens |
| Comb of Light | u | Each fight starts with 1 in the fall for each colour among your sources. | L28 |
| Shark Tooth | u | Your first striker each turn has Through. | |
| Hollow Stone | r | Eating does not rest a follower: strikers and guards eat up to 2 as they act. | L21 |
| Warm Stone | r | Vent deals three times what it spends. | the fall |
| Lantern Shard | r | Shoal gives +2 for each other Shoal striker. | Shoal |
| Long Arm | r | Arms out add nothing to the first hit each turn. | B1.4: pays more by letting the player reach further |
| Bill Chip (Broadbill's) | boss | Your first striker each fight has Through and +2/+0. | not in the sim |
| Scrap of Glim's light | boss | Your floor is lit every turn. | not in the sim |

## 8b. An example fight, turn by turn

Traced by the sim (`trace2.mjs`, dev seed 5) with the searching player. Act 3, a plain fight: the hagfish knot, a
scavenger hunt (hunter 16 health; two hagfish kin, 2/2). Maren enters at 62 of 80. Her deck: the starter, Sea Cucumber,
Grenadier, Brittle Star, Lanternfish, Hatchetfish, Settle, Feel Around and Sea Lily; the button's line "12 sources: 6 Glow, 6
Drift, for a curve of 1.6".

| Turn | The hunt shows | Maren plays | Orders | What happens | After |
|---|---|---|---|---|---|
| 1 | hunter Strike 4; each kin Strike 2 | lays Drift; Nip on a hagfish | none: no followers | the hagfish dies and 2 sink. The hunter and the other hagfish strike: 6 reach Maren | Maren 56; hunter 16; fall 2 |
| 2 | hunter Feed 3; kin Feed 1 | lays Drift; Brittle Star (new) | Brittle Star waits | the hunter eats the 2, healing nothing (it is unhurt) | fall 0 |
| 3 | hunter Strike 4; kin Strike 2 | lays Glow; Whisk and Sea Lily (both new) | Whisk guards the hunter; Sea Lily guards the kin; Brittle Star strikes | Brittle Star wounds the hunter for 1 (no kin can kill it, so none blocks). The hunter kills Whisk: 2 sink. Sea Lily takes the kin's 2 and lives | Maren 56; hunter 15; fall 2 |
| 4 | hunter Feed 3; kin Feed 1 | Feel Around (an arm out; draws two Rockfish); Sea Cucumber (new) | Brittle Star strikes; Sea Lily eats | Brittle Star gulps the 2 as it strikes (now 3/5) and wounds the hunter for 3. Sea Lily finds nothing. The hunt finds nothing to eat | hunter 12; fall 0; arms out 1 |
| 5 | hunter Strike 4; kin Strike 2 | lays Glow; Hatchetfish and Rockfish (both new) | Hatchetfish guards the hunter; Rockfish guards the kin; Brittle Star and Sea Cucumber strike; Sea Lily tends | Brittle Star wounds the hunter for 3; Sea Cucumber strikes for 0. Sea Lily tends 2. The hunter kills Hatchetfish; the kin and Rockfish kill each other. 6 sink | Maren 56; hunter 9; fall 8; no kin |
| 6 | hunter Feed 3 | Rockfish (new) | Brittle Star and Sea Cucumber strike; Sea Lily tends | each gulps 3 as it strikes (Brittle Star 6/8, Sea Cucumber 3/6): 9 damage. The hunter falls before it can feed | **won**, Maren 56 |

What the fight asked. On turn 2 the player let the hunter take the fall because it could heal nothing. On turn 3 Whisk
died guarding so that Maren took nothing and 2 sank for Brittle Star. On turn 5 two new bodies were spent as guards, knowing
their deaths would feed next turn's Gulps; the hunter showed Feed 3 for turn 6, so the player had to strike before it
ate. Followers ate 8 this fight; the hunt ate 2. No deed was earned: Whisk died, Maren was hit, and four followers stood
at the end.

## 9. The foe (LN2029): both kinds

### 9.1 The hunt with shown intents (built first)

A hunt is one **hunter** and its **kin**. The hunter's health is the hunt's life (the module's `fellToWin` names the
hunter). Kin are small creatures that stay: they block by the shown rule and act by their own intents. Each act's
families give the hunts (the story's `chart`):

| Family (mark) | How it hunts | Example case in the sim |
|---|---|---|
| Carmine's pack (flashes) | a squid hunter that Calls more squid; squid strike and guard by turns | a1-flashes: pack squid 10, Call, Strike 2, Strike 3; two squid 2/1 |
| Stingers (threads) | jellies whose threads guard and sting (+1 back when they block) | a1-threads: jelly 11, Strike 2, Feed 2, Strike 2; two threads 1/3 |
| Long teeth (teeth) | one fast hunter, Through | a1-teeth: barracudina 12, Strike 3 Through, Strike 3, Feed 2 |
| Hunters with lights (lure) | dark: its strike is hidden unless the floor is lit; Beckon | a2-lure: dragonfish 18, Strike 3 Beckon, Strike 4, Feed 2; a small light 2/2 |
| Big mouths (jaws) | Gape: a guard it can kill is swallowed whole | a2-jaws: gulper 19, Strike 4 Gape, Feed 3, Strike 3 |
| The giant squid (eye) | strikes hard only at light; gropes in the dark | a2-giant: the long arms 35, Strike 9 at light, Strike 3 Through, Strike 7 at light, Grow 1 |
| Scavengers (slime) | they Feed more than they strike; the race for the fall | a3-slime: hagfish knot 16, Feed 4, Strike 4, Feed 3; two hagfish 2/2 that Feed and strike |
| Shell and legs (legs) | isopods 1/5 that guard; slow, hard to get past | a3-legs: isopod 24, Strike 4, Feed 3, Strike 4; two isopods 1/5 |

(The sim's hunters' health is the case's number times 0.8; the table gives what the sim plays.)

**Bosses act from their first turn and ramp (LN74).** Broadbill strikes 4 Through on turn 1, strikes twice, Grows, then
strikes 5 Through: a slow burn that never idles. Auntie Glim Beckons on turn 1 (your smallest follower walks into her
light), Calls the fish her light has drawn, Gapes, and Feeds. Carmine Calls on turn 1 into a ring of four squid on
the whale's fall, then strikes and Feeds. A first-turn kill is allowed and rare; nothing forbids it.

**When the player guards every strike of a boss (Q-house-7).** Through carries what the guard does not stop; Grow and
Bold raise every later strike; Call adds bodies; Feed heals from the guards that died.

**How difficulty rises (Q-foe-6).** Bigger numbers each act, more kin, and the marks: Through and Twice in the Blue,
Beckon, Gape and At light in the Sparks, Feed-heavy scavengers and shelled guards on the Bottom.

**Who chooses the hunt's blocks, and when (Q-foe-7).** The rule on the screen chooses, when your strikers go in. It is
fixed and drawn before you end the turn, so the player plans against it.

### 9.2 The one hidden intent (B5.23-hidden)

The Sparks' hunters with lights hunt in the dark. While the floor is dark, their strike shows as a shape with no number.
**The answer the player sees and chooses is light**: lay a Glow source or play a Glow card this turn and the floor is
lit, so every intent shows its number. The giant squid turns this round: her big strikes come **only at light**. In her
fight the player chooses each turn between seeing the dark hunters and staying unseen by the eye. Nothing else is
hidden.

### 9.3 The deck foe (designed for T5's probe)

A rival hunt that plays the same game from a deck: a hunter that strikes each turn for 1 (and 1 more every third
turn), a deck of 12 kin cards, a hand it draws one a turn, and a mana count that rises one a turn to four. It has no
sources: a count, as Hearthstone's Dungeon Run's foes have, so it is never dealt mana trouble the player could resent
(Q-foe-3). It plays its dearest kin first; a new kin waits a turn; ready kin strike every turn. What is shown: the
hunter's strike and each standing kin's strike; what is hidden: the hand and what it will play next. The player's
guards are named as a posture, and the game sends each guard to a strike as the strikes come (the biggest guard to the
first). A mixed foe for T5 to try beside it: the hunter's intents shown, the kin from a deck with the next play shown a
turn early (showing a next play is free; research section 8).

**Engine.** K6: core S to M (the hidden hand drawn again for each of the search's looks, or the search reads it);
module L; sim M. In this draft's sim the search reads the deck foe's hand, as K6 warns, so its edge there is an upper
bound (section 15, R5).

**The pick for T5, and why.** Build the shown intents. They fit today's engine with core none, they keep every
decision in the player's turn, and the hidden intent above needs them. The deck foe is written far enough to probe.

## 10. Mana: sources, the button, rewards

**Colours.** Glow (living light: the Blue), Drift (what sinks: the Sparks), Heat (the vents: the Bottom). Three, as
the story gives them. Each colour leads one route; Maren's own cards are colourless.

**The starter (LN2004, LN77).** Fourteen cards: 3 Glow sources, 3 Drift sources, **Bosun** ({1}{D} 2/3, the grouper),
**Whisk** ({G} 1/2, the goatfish: when Whisk joins, look at the top card of the deck and you may put it at the bottom),
three **Rockfish** ({2} 2/2), **Ink Puff** ({1}: a follower gets +0/+3 this turn) and two **Nip** ({1}: 2 damage to a
foe). Weak, plain, and any deck could hold them; every card taken beats them. The starter holds its own sources
(Q-growth-10).

**Basic sources between fights (LN2005, LN2030, K8).** On the Gang page the player adds or removes a source of any
colour, free, at any time between fights. These are not offers the taking-everything check reads; they set the deck's
shape (Q-house-14). There is no better source than a basic one (Q-growth-8).

**The button (LN2006, LN2030, K9).** One press sets how many sources the deck holds and of which colours, from the
research's mathematics (research 3.1):

- the count: sources(N, m, d) = N/60 × (19.59 + 1.90 m) − 0.28 d, solved for the deck's spells, where m is the mean
  cost of its spells and d its cheap draw and colour fixing (Feel Around and Change Colour count, Q-mana-4);
- each colour gets at least what its hardest card needs to be cast on curve nine times in ten (the research's table by
  cost shape and deck size, read between its columns), and the rest is split by coloured pips;
- the line, one sentence: **"6 sources: 3 Glow, 3 Drift, for a curve of 1.5"**; when a colour cannot meet its need
  inside the count, a second fact: **"Heat is 2 short of casting Hot Plume on turn 4 nine times in ten."**
  (Q-mana-5);
- the overrule: the player moves sources by hand after pressing; the line then reads what the deck holds against the
  button's answer ("You hold 9 sources; the button says 11.").

What it promises a deck of 15 that it cannot promise a deck of 40 (Q-mana-6): at 15 cards every colour's need is a
larger share, so three colours with double pips cannot all be met; the line says so. Two colours of single pips fit at
any size; a third fits at single pips; double pips in a third colour do not (Q-mana-8). "Curve" on the screen is the
mean cost of the deck's spells, shown as one number beside a small bar of costs (Q-mana-9).

**Rewards lean to the deck's colours (LN2008, LN2031, K10).** Each card an offer draws gets a weight: 3 when the deck's
sources hold all of its colours, 2 when they hold some or the card is colourless, 1 when they hold none. Never 0. The
weights are the tuning's numbers, stated on the reward screen's help. A second colour comes from the weight-1 cards,
from the bridges, and from the cleaners, who always show one card of a colour the deck lacks (Q-growth-4, Q-growth-9).

**Heat arrives late (LN2041).** Heat cards are in every act's offers from the first, at the lowest weight while the
deck holds no Heat; the cleaners always show one card of a missing colour; Hairy Crab and Long Jet join Heat to the
other lines. Only Heat's foes and look belong to the Bottom. In the sim about half the searching player's decks end the
run holding Heat sources (section 15).

**The opening hand (Q-mana-2, Q-mana-7, Q-magic-8).** Six cards, one drawn every turn including the first, a free
redeal once of a hand with no source or no spell, shown to the player as "dealt again".

## 11. The run

### 11.1 The map (MapRules)

The story's slope, one page an act (story 6.1 to 6.3). In `MapRules` terms, the same for every act:

| Kind | `does` | Word | Stands |
|---|---|---|---|
| fight | fight, normal | Fight | row 1 (the cold open, three side by side), then rows 2 to 10 |
| hard | fight, elite | Hard fight | from row 3; never twice in a row on a path |
| unknown | an Unknown (story 7.5; a stop the engine lacks, section 13) | Unknown | rows 2 to 10, at most two a page (`counts`) |
| treasure | prize: one of three keepsakes | Treasure | rows 5 to 8 |
| shop | fence | Shop (the cleaners) | from row 2 |
| rest | either: rest or study | Rest | from row 3; never twice in a row; the whole of row 11 (`beforeLast`) |
| boss | `LAST_STOP` | the boss's name | row 12 |

- `rows`: 11 rows of stops before the boss (rows 1 to 11); `width`: 2 to 3 (row 1 holds three fights, row 11 is rests).
- `spacing.first`: the plain fights. `spacing.beforeLast`: rest. `spacing.notTwice`: hard, rest, shop, treasure.
  `spacing.from`: hard 3, rest 3, shop 2, treasure 5. `spacing.through`: none; the midpoint (row 6) and the late scene
  (row 11) are `scenes`, so every route sees them.
- `counts`: unknown at most 2 a page; hard fight at least 2 a page, each reached by 2 ways.
- `scenes`: the den after the first fight (row 1.5, story 6.4: the opening choice of three left things), the midpoint
  (row 6), the late scene (row 11).
- `once`: a road meets each fight at most once in an act.
- Weights where spacing lets a kind stand (the sim's): fight 46, unknown 22, hard 12, rest 14, shop 6, treasure 6.

**A harder fight pays more.** A plain fight pays 15 catch and an offer of three cards. A hard fight pays 30 catch, an
offer of three at uncommon or better, and a keepsake. Broadbill and Glim each pay their own keepsake (section 11.5) and a rare offer; Carmine's fight ends the run. Mostly
upside things stand behind a hard fight or come as one of a few (LN325).

**Services as stops (B5.14-office).** A Rest heals 30% of Maren's health or practises one card. The cleaners sell
cards (45, 70, 100 catch by rarity) and clean one card out of the deck (60). Both are the same in every act and each
costs the fight that would have stood there. Lingering earns nothing, and fighting every fight is a full way through
with no bonus (L76).

### 11.2 The Unknowns (LN2015, LN2043)

Twelve across the run, five, four and three by act. **A page holds at most two Unknown stops**, so even Act 3's three
are drawn at random (LN2043). Each offers two or three ways, each with its cost and gain on its button: a little
healing; catch; practise a card at a little health; a keepsake at a little health; someone who will come to the whale.
None hands over a card. A price in health never ends the run: a way whose price would take Maren to 0 is not dealt.

### 11.3 The deeds (story 7.5; LN2042)

Three conditions on how a fight ends, each read in every fight, each paying a little at once:

- **Bring everyone through**: win with Bosun and Whisk both on the floor (Bosun alone in Glim's fight, where Whisk is
  gone). The story's deed asked that no follower die; in a fight where trades feed the fall that asks a player to give
  up the mechanic, so the deed is the gang's own two (LN2042).
- **Don't get touched**: win with no hit reaching Maren.
- **Win in a crowd**: win with five followers or more on the floor. A rule of every fight, so it is used in every
  fight, not once (LN2042).

### 11.4 Who comes to the whale (the kit; story 7.6)

They stand on Maren's side as Carmine's fight opens, as followers, drawn as themselves (LN2016).

| Who | What it is in the fight |
|---|---|
| The first ones there: the crab and the bottom's crowd (fixed) | three 1/1 followers with Gulp 1 |
| The fish from the net | a 2/2 follower with Shell 1 |
| The firefly squid | a 1/1 Shoal follower; when the fight opens, a kin is Dazzled |
| The squid left behind | fed in Act 2 (*The Slow One*): a 3/3 Shoal follower; one that stays from Act 3's frozen pack comes 1/1 (LN2042: feeding him buys a bigger friend than the fight gives) |
| The one that hasn't eaten | a 2/4 follower with Gulp 4 |
| The sea pigs | two 1/3 followers with Gulp 2 |

### 11.5 The built things of a fight, and what is made from what was found

| The story's thing (story 14) | Its place in the fight |
|---|---|
| The player, Maren | the near side of the floor; her health; her arms out as a count of arms around her |
| A creature that stays | a follower |
| A spell | a trick: Maren's own (ink, a change of colour, an arm that holds, a jet away) or a depth's gift |
| A mana source | Glow, Drift or Heat |
| A used follower | rested: its light low |
| The foe | the hunt: a hunter and its kin |
| A relic | a keepsake |
| Gold | catch |
| The kit | followers on her side as Carmine's fight opens |
| **The whale's fall** | Carmine's fight opens with 20 in the fall: the whale is food for whoever reaches it. It gives no mana and no power (the story: food, not divinity; research owned-38) |
| **The den's left things** (row 1.5) | the opening choice: two keepsakes, or a better one at a little health |
| **Boss keepsakes**, made from what was found | a chip of Broadbill's bill: your first striker each fight has Through and +2/+0; a scrap of Glim's light: your floor is lit every turn |
| Carmine's red flash | no keepsake: his fight is the last, and a keepsake that cannot be used is not given (LN2042). The flash is in the ending's picture |

## 12. Keywords (LN2011, LN2032)

Every rule word is a term in the wiki data with a popout line, in the shape LN2039 and LN2046 give (`id`, `name`,
`kind`, `short`, `page`, `rules`, `makes`, `reads`), in `yard/games/pelagic/wiki/terms.ts`.

| Term | Kind | The popout's one sentence |
|---|---|---|
| The fall | term | What died this fight, sunk to the floor as food for whoever eats first. |
| Eat | keyword | This follower rests this turn and eats up to 2 from the fall; each bite is +1/+1 until the fight ends. |
| Grown | status | How much this one has eaten this fight: that much more power and toughness. |
| Gulp N | keyword | Eats up to N from the fall as it strikes, without resting. |
| Rich N | keyword | Leaves N more in the fall when it dies. |
| Tend N | keyword | Instead of striking, it rests and puts N in the fall. |
| Vent N | keyword | Spend up to N from the fall; the hunter takes twice that. |
| Shoal | keyword | When it strikes, +1 power for each other Shoal follower striking with it. |
| Through | keyword | If it kills what blocks it, the rest of its damage goes on: to the hunter, or for a foe's strike, to Maren. |
| Shell N | keyword | Takes N less from each strike. |
| Dazzle | keyword | A dazzled kin cannot block this turn. |
| Stretch | keyword | Puts one of Maren's arms out for the rest of the fight. |
| Arms out | term | Each arm out makes Stretch's payoffs bigger and every hit on Maren 1 bigger. |
| Wring | keyword | For the rest of the fight, at the end of your turn, the hunter takes 2 for each arm out. |
| Bold | status | The hunter's strikes are this much bigger: it grows bolder each turn nothing bites back. |
| Beckon, Gape, Twice, At light | intent marks | as section 2, step 3 |
| Strike, Feed, Call, Grow, Guard | intents | as section 2, step 3 |
| follower, trick, source, kin, hunter, new, rested, spent pile | terms | as section 1 |

**Kept unnamed for players to find (LN238).** That a chump block feeds next turn's Gulp. That killing a Feed kin first
starves the hunter. That Tend under a Vent Keeper is damage. That Shark Tooth turns a fed Gulp striker into the hunter's end.
That the giant squid's fight is played dark.

**Words kept away from Magic's.** Reach (Magic's keyword) became Stretch. Boil and Scald (Magic card titles) became
Vent. Crush, Lure, Squeeze and Snap (Magic card titles) became Through, Beckon, Wring and Nip. The voice page's list
of the sea's own words (gulper, rattail, hagfish, sea pig, chimney, swallower) is kept off every rule word and card
title of the pool: Pelican Eel, Grenadier, Slime Eel, Brittle Star, Hot Plume and the mark Gape stand in their places.
Bosun's card keeps the story's name, which is on that list; T4 and T7 weigh whether a card's title is a button
(LN2053). No term uses Food,
Devour, Scavenge, Trample or Flash. Every card title in the pool is checked against Magic's full card list at T4 (the
draft checked the words above from memory, section 16).

## 13. Engine size (engine-costs.md; LN2057b)

| Row | What this draft needs | Size (core, module, client) | Change asked |
|---|---|---|---|
| K1 sources in the deck, one a turn | the module keeps sources and the pool; `canPlay` refuses a second source in a turn | core none; module S; client S to M | none |
| K2 coloured costs, mana that empties | cards' `mech` data hold colours; `canPlay` refuses, `cardOp` pays; a count with `empties: "turn-end"` | core none; module M; client M | none (the client's cost marks are LN2052's ask at T7) |
| K3 creatures that stay | followers stand on the module's board (`standing`), with power, toughness, rested, new | core none; module M; client M | none |
| K4 combat | (a) guards named on the player's turn against shown strikes, sent by `beforeBlock`; the hunt's blocks the module's rule; damage cleared at `turnEnd` | core none; module M; client M | none. (b), blocks inside the foe's turn, is not used |
| K5 instant speed | not taken; one armed answer (Ink Cloud) fired by `beforeBlock` | module M | none |
| K6 a deck foe | designed only (9.3) | core S to M; module L; sim M | only if T5 picks it |
| K7 intents beside creatures | kin as foes brought in (`addEnemy`), each with intents; the hunter in `fellToWin`; kin mended at the round's end (`mend`) | core none; module M; client M | none |
| K8 sources added and removed between fights | hub offers on the Gang page | core S (a removal verb); module S; client M | **a removal verb**: without it the player cannot take a source out (LN2005, LN2030) |
| K9 the button | a hub offer whose `gives` holds the line | module S; client S | none |
| K10 offers weighted by colour | a weight read from the deck's sources for each card drawn | core S; module S | **an offer weight by colour**: without it, rewards do not lean (LN2008); the fight loses nothing |
| K11 wiki terms | section 12 | content S | none |
| K12 the search | orders: each follower picks one of five, so the payload's `seeds` hold four guard plans times six order plans, and `grow` tries more | module M | none; A2 reads the wide-beam share |
| K13 the look | T6's kept look | client M | none |
| **not in the table: the hand kept between turns** | the chassis throws the hand away at each turn's end (`discardHandAtEndOfTurn`, rule 8); Magic keeps it | **core S**: a tuning flag that keeps the hand, with a hand limit of eight | **asked**: without it the fight is Slay the Spire's hand thrown away each turn (LN2057a). Today's stand-in: every card carries the chassis's `pocket` keyword, which keeps it, at the price of a word on every face |
| **not in the table: the Unknown stop** | two or three priced ways (story 7.5) | core M | the story's ask (story 14), not the fall's; named here so the pick weighs it |

The fall itself, the arms, Bold and the kin's block rule are all module work (M). The smallest change that keeps the
fight Magic's is the hand kept between turns; the other two core changes serve the run, not the fight.

## 14. The contract, member by member (the gate's first part)

`Rules.mechanics: { defining: "fall", risk: "stretch" }`.

| Member | The fall (defining) | Stretch (risk) |
|---|---|---|
| `writes` | its own state; the chassis's foes (kin brought in, mended, grown) | its own state only; never "fall" |
| `init` | the fall at 0, or the case's (the whale: 20); orders the draw pile for the free redeal (it may order, never change it) | arms from its run state (8, or 7 after the Sparks); arms out 0 |
| `run` | none | `init` 8 arms; `close` sets 7 after Glim's fight; `carried`: "seven arms" |
| `hub` | the Gang page: add a source, remove one, the button (K8, K9) | none |
| `hooks.turnStart` | ready followers; mana from sources; the light; intents of kin and the hunter | none |
| `hooks.turnEnd` | the round of section 2, step 6: eating, strikes, the floor's own, Bold, the hunt's turn's feeds, damage wearing off | hears the defining module's events; nothing to do |
| `canPlay` | a second source in a turn; a cost the pool cannot pay; Gobble with an empty fall | a Stretch card with every arm out |
| `cardOp` | sources laid, Settle, What Falls, Let Sink, Gobble, Spout, Hot Plume | the arm a Stretch card puts out; Ink Cloud's pull back |
| `enemyOp` | Feed (`{ op: "mech", id: "fall", ev: "feed", n }`); Call; Grow; the block rule | none |
| `beforeBlock` | sends each strike to its guards; Through; Gape; Shell | adds 1 for each arm out to the part of a hit that reaches Maren (`pass`), after the fall's guards; Ink Cloud's stop |
| `draw` | 1 a turn (six before the first) | none |
| `intentHidden` | a dark hunter's strike while the floor is unlit | none |
| `endTurn` | the orders: `menu`, `problem` ("a new follower cannot strike"), `name`, `search.seeds` (four guard plans times six order plans), `grow`, `forecast` (the round's expected blocks and the fall after it) | none |
| `value` | the fall, each follower's grown and power over the turns the hunt has left, kin power, Bold | arms out, priced at the hits the hunt shows |
| `scales` | Gulp: "the fall"; Shoal: "Shoal strikers this turn"; Vent Keeper: "Tend this turn" | Wring, Long Jet, Every Arm: "arms out" |
| `cardText`, `tierWord` | a practised card's numbers one higher; the tier word "practised" | the same |
| `fellToWin` | the hunter | none |
| `atZero` | kin are removed when they fall; the hunter's fall wins | none |
| `defeatEnemies` | the kin flee when the hunter falls (`"fled"`) | none |
| CountDef | the fall (`empties` at the fight's end); grown (on each body); Bold | arms out (`empties` at the fight's end) |

**L62, said once more.** Every risk member above reads public state and writes only Stretch's own. Its bill lands
through `beforeBlock` on the chassis's path for a hit, which meets the fall's guards first.

**L9.** Four growth systems (section 6), three of them inside a fight.

## 15. The simulation and its readings

**What it is.** A throwaway model of the rules above, in the stage's scratch folder (`sim.mjs` the fight, `run.mjs`
the run, `jobs.mjs` the readings, `share.mjs` the shares). Its files keep the older working words of the first
version (Reach for Stretch, Boil for Vent, Farm for Tend, Squeeze for Wring, Pull for Feel Around, Shelf Fish for
Rockfish, Gulper Eel for Pelican Eel, Rattail for Grenadier, Hagfish for Slime Eel, Sea Pig for Brittle Star, Boil and
Chimney Burst for Spout and Hot Plume, Swallow for Gape); the words in this draft are the ones meant. It holds the 37 card kinds and 10 keepsakes of section 8a, the
three acts' 20 cases (the story's hunts, section 9.1), the map of section 11 with its Unknown ways, the cleaners and
rests, the button and the lean. Maren enters with 80 health and 60 catch; hunters' health is the case's times 0.8.

**Three players.** *Random* plays a random affordable card and gives random orders. *Greedy* lays a source, casts the
dearest it can, sends every follower with power to strike, sets Gulp followers to strike and small ones to eat. *Search*
tries each source with each affordable set of cards (up to eight), then each of the orders' seeds (guard plans times
order plans), and scores two turns ahead with a leaf that values the fall, grown, the Shoal pairs, the arms out and
the hunt's health. All three take rewards and choose paths by the same simple rules; only the fight's play differs.

**One population (LN315).** The story's 20 cases, in their acts; two pools of seeds from 0, *dev* (worked on) and
*confirm* (read once at the end); N = 200 for every reading (runs, fights or starts as each reading names). Every line
below comes from one run of `jobs.mjs` under one worker-lock slot (about six minutes). The rules it ran: guards do not
wound the hunter, Bold 1, Wring 2 an arm, Eat takes 2; the starter's button line "6 sources: 3 Glow, 3 Drift, for a
curve of 1.5".

### R1. Whole runs, the three players

| Pool | Player | Won (95% interval) | Died in act 1 / 2 / 3 | Fights won a run | Eaten a run (foes ate) |
|---|---|---|---|---|---|
| dev | random | 0.0% [0.0, 1.9] | 200 / 0 / 0 | 1.3 | 12.1 (8.1) |
| dev | greedy | 0.0% [0.0, 1.9] | 127 / 64 / 9 | 8.2 | 14.0 (2.8) |
| dev | search | **24.5% [19.1, 30.9]** | 29 / 64 / 107 | 15.6 | 62.6 (13.4) |
| confirm | random | 0.0% [0.0, 1.9] | 200 / 0 / 0 | 1.3 | 12.2 (8.6) |
| confirm | greedy | 0.0% [0.0, 1.9] | 142 / 56 / 2 | 7.5 | 12.3 (2.6) |
| confirm | search | **24.0% [18.6, 30.4]** | 27 / 53 / 120 | 16.0 | 66.3 (14.1) |

The searching player's damage by channel (dev; confirm within a point): strikes with base power 44%, the grown part of
strikes 32%, the Shoal part 6%, tricks 8%, guards dealing back to kin 9%, Vent 1%, Wring 1%. Its wins by the largest
channel: base strikes 25, grown strikes 24 (dev); base 21, grown 26, Wring 1 (confirm). Its wins by the route the deck
rode (three or more of a line's cards): Gorge 30, Shoal 16, Vent 3 (dev); Gorge 28, Shoal 17, Vent 2, Eight Arms 1
(confirm). About half its decks ended a run holding Heat sources (a probe of the same rules: 101 of 200 dev runs).

*Theory, and what it predicts.* The fall is the fight's growth: a third of the winning player's damage is grown power,
the player that never eats on purpose (greedy) wins nothing, and removing feeding (R3) removes the wins. Prediction
held: R3's feeding off reads 0%.

*Read against the targets.* `hard.beatable`: the searching player sits half a point under the line in both pools,
inside the interval; the sim is not tuned (a smaller hunter would lift it; not run). `routes.one-route`: the most-ridden
route holds 30 of 49 and 28 of 48 wins; no route rides every one. `bold.systems-multiply`: winning builds split between
two largest channels (three in confirm). `skill.ladder`: by fights won each rung beats the one below (1.3, 8.2, 15.6);
by runs won greedy ties random at 0. `greed.gap` reads reward policies, which this sim does not vary: not read.

### R2. The scalers, alone, with partners, among random cards

The measure's shape (`routes.windows`, `routes.stress` from `yard/harness/targets.ts`): the case's elites and bosses in
turn, both sides' health times the stress, damage a turn over the early and late windows. Each arm adds cards to the
starter: the scaler alone (one copy, three copies), the partners without the scaler, the scaler with its partners, the
scaler with three random pool cards. Read two ways: *as dealt* (the added cards shuffled in) and *assembled* (the added
cards in the opening hand beside six dealt). Each cell is the arm's late damage over the starter's late damage.

| Route (scaler; partners) | Pool | Alone x1 | Alone x3 | Partners, no scaler | **Partners** | Random | Scaler's own lift |
|---|---|---|---|---|---|---|---|
| Shoal (Lantern Shark; Lanternfish, Hatchetfish, Spawning Run), assembled | dev | 1.10 | 1.36 | 2.24 | **3.26** [2.95, 3.57] | 1.16 | 1.45 |
| | confirm | 1.16 | 1.51 | 2.36 | **3.37** [3.06, 3.69] | 1.19 | 1.43 |
| Gorge (Pelican Eel; Settle, Sea Lily, Brittle Star), assembled | dev | 1.34 | 1.77 | 1.48 | **1.98** [1.85, 2.14] | 1.42 | 1.34 |
| | confirm | 1.42 | 1.81 | 1.58 | **1.96** [1.79, 2.10] | 1.48 | 1.24 |
| Vent (Vent Keeper; Tube Worms, Vent Shrimp, Spout), assembled | dev | 0.82 | 0.87 | 0.88 | **1.11** [1.04, 1.19] | 1.02 | 1.26 |
| | confirm | 0.87 | 0.92 | 0.94 | **1.12** [1.04, 1.19] | 1.03 | 1.19 |
| Eight Arms (Wring; Feel Around, Grab, Every Arm), assembled | dev | 0.99 | 0.84 | 1.08 | **1.38** [1.30, 1.48] | 1.05 | 1.29 |
| | confirm | 1.02 | 0.86 | 1.14 | **1.49** [1.40, 1.58] | 1.04 | 1.31 |
| Shoal, as dealt | dev / confirm | 0.99 / 1.04 | 1.01 / 1.06 | 1.39 / 1.47 | **1.46 / 1.54** | 0.86 / 0.84 | 1.05 / 1.04 |
| Gorge, as dealt | dev / confirm | 1.16 / 1.19 | 1.30 / 1.33 | 1.06 / 1.12 | **1.19 / 1.31** | 0.92 / 0.95 | 1.12 / 1.17 |
| Vent, as dealt | dev / confirm | 0.78 / 0.82 | 0.69 / 0.71 | 0.74 / 0.75 | **0.73 / 0.76** | 0.73 / 0.73 | 0.98 / 1.02 |
| Eight Arms, as dealt | dev / confirm | 0.89 / 0.92 | 0.70 / 0.74 | 0.87 / 0.92 | **1.17 / 1.24** | 0.80 / 0.80 | 1.34 / 1.35 |

*What it says.* Assembled, every route reads highest with its partners, and every scaler adds to its partners (its own
lift 1.2 to 1.5). Shoal is the clearest: three times the starter's late damage, against about 1.2 alone or among random
cards. Gorge's scaler reaches much of its height beside any cards (1.42 random, 1.77 at three copies, against 1.98):
the Pelican Eel doubles any eater's bites, so it needs no partner to work (open, section 19). Vent is weak: just over random
and the starter. Dealt as the deck deals it, one copy of a scaler is drawn by turn 7 in about half the fights; Shoal and
Eight Arms still read their partners over alone and random, Vent reads under the starter (tenders do not strike).

*Against `routes.line`.* The starter alone reads 7.09 (dev) and 6.37 (confirm) times its early damage in its late
window: a Magic-like fight starts with no followers on the floor, so every deck clears the line from its own turn one.
The line cannot tell a route from the starter in a board game; the table reads each arm against the starter's late
damage instead. Asked of the harness (`T3-routes-board-growth`).

### R3. Each count, removed

The searching player's whole runs (N = 200 a pool), the game as drafted against one part taken out.

| Pool | Game | Won | Fights won | Health lost a fight | Eaten a fight (foes ate) | Most in the fall | Most arms out |
|---|---|---|---|---|---|---|---|
| dev | as drafted | 24.5% [19.1, 30.9] | 15.6 | 14.5 | 3.8 (0.8) | 22.3 | 0.9 |
| dev | feeding off | 0.0% [0.0, 1.9] | 10.8 | 16.8 | 0.6 (1.4) | 20.8 | 0.9 |
| dev | the fall off | 0.0% [0.0, 1.9] | 9.9 | 16.6 | 0.2 (0.1) | 0.0 | 0.7 |
| dev | arms never go out | 23.0% [17.7, 29.3] | 15.2 | 14.6 | 3.9 (0.8) | 22.2 | 0.0 |
| dev | no button | 18.0% [13.3, 23.9] | 16.6 | 13.9 | 4.0 (0.7) | 21.1 | 0.8 |
| confirm | as drafted | 24.0% [18.6, 30.4] | 16.0 | 14.7 | 3.9 (0.8) | 22.7 | 0.7 |
| confirm | feeding off | 0.0% [0.0, 1.9] | 10.7 | 16.5 | 0.7 (1.2) | 21.7 | 0.8 |
| confirm | the fall off | 0.0% [0.0, 1.9] | 9.7 | 16.6 | 0.1 (0.1) | 0.1 | 0.6 |
| confirm | arms never go out | 23.5% [18.2, 29.8] | 15.7 | 14.7 | 4.0 (0.8) | 22.7 | 0.0 |
| confirm | no button | 21.0% [15.9, 27.2] | 16.9 | 14.2 | 4.1 (0.8) | 22.4 | 0.8 |

*What it says.* The fall carries the game: without it, or without feeding, no run is won. The arms change nothing in
the searching player's wins: it puts out about one arm a fight, and Eight Arms is rarely ridden. A risk the reference
player leaves alone is a risk that prices nothing yet (open, section 19). The button lifts wins by 3 to 6 points, inside
the intervals: the sample pool's curve is low (about 1.5), so mana rarely binds and the followers' acts do.

### R4. The safe wait

The waiter holds back every step that ends anything (no strike, no trick that wounds) for two turns, then plays as the
plain player; same starts; N = 200 starts a tier and pool. Two windows: the measure's own (turns 1 and 2) and turns 3
and 4, the first a follower cast on turn 1 or 2 can strike. Each cell is health lost a waited turn, more than the plain
player's; read against `wait.cost`.

| Window | Tier | dev: middle fight | dev: tier mean | confirm: middle fight | confirm: tier mean |
|---|---|---|---|---|---|
| turns 1-2 | normal | 0.3 [-0.0, 0.7] | 0.3 [0.1, 0.4] | 0.0 [-0.1, 0.0] | 0.1 [-0.0, 0.3] |
| turns 1-2 | elite | 0.4 [0.2, 0.6] | 0.5 [0.3, 0.7] | 0.4 [0.2, 0.6] | 0.4 [0.2, 0.6] |
| turns 1-2 | boss | 1.6 [1.0, 2.2] | 0.8 [0.4, 1.2] | -1.6 [-2.5, -0.7] | 0.0 [-0.4, 0.5] |
| turns 3-4 | normal | 1.3 [0.2, 2.4] | 0.5 [0.2, 0.8] | 2.6 [1.1, 4.1] | 0.9 [0.5, 1.2] |
| turns 3-4 | elite | 0.5 [-1.1, 2.2] | 1.6 [1.1, 2.1] | 0.9 [0.1, 1.8] | 1.8 [1.3, 2.3] |
| turns 3-4 | boss | 8.0 [7.5, 8.5] | 3.9 [3.1, 4.7] | 1.6 [0.0, 3.2] | 3.4 [2.6, 4.3] |

*What it says.* In turns 1 and 2 there is almost nothing to hold back: a follower cast on turn 1 cannot strike until
turn 2, and Bold fires only when one could. The measure's window reads under `wait.cost` in every tier. From turn 3 the
hunt makes waiting cost: Broadbill's Grow and Bold cost 8 a waited turn, the elites' means clear, plain fights' means do
not. The tier's middle fight is not one fight across the two pools (each pool sorts its cases by the plain player's
loss), which is why the middle fights differ. Asked of the harness (`T3-wait-first-strike`): read the wait from the
first turn a follower could strike.

### R5. The foe fork

The plain and elite cases of the three acts, with the decks the searching player held when it met them there; N = 200
fights an arm and pool.

| Pool | Foe | Greedy won (health lost) | Search won (health lost) | The search's edge, health a fight | Turns (search) |
|---|---|---|---|---|---|
| dev | shown intents | 99.0% (26.4) | 100.0% (17.5) | 8.8 [7.3, 10.4] | 8.2 |
| dev | deck foe | 51.5% (53.7) | 88.0% (26.5) | 27.1 [23.0, 31.2] | 8.5 |
| confirm | shown intents | 96.0% (27.0) | 100.0% (19.2) | 7.8 [6.2, 9.3] | 8.4 |
| confirm | deck foe | 46.0% (54.7) | 79.0% (29.9) | 24.8 [20.4, 29.2] | 8.5 |

*What it says.* Against the shown intents, playing well saves about 8 health a fight. Against the deck foe it saves about
26, but this search reads the deck foe's hand in its look ahead (K6), so the edge is an upper bound, and the deck foe is
tuned only roughly. Fights run about eight turns, as a Magic game does (`pace.median-turns` fires only on fights shorter
than its figure).

### What changed between versions, and why

| Version | Reading | Change |
|---|---|---|
| v1 | with a Glow-only starter, Shoal rode 87% of the searching player's wins | the starter holds Glow and Drift; the cleaners always show a card of a missing colour |
| v2 | guards dealing back to the hunter were the largest damage channel of wins (LN141) | guards deal back only to kin that strike them |
| v2 | waiting cost about 0.2 a turn everywhere | Bold |
| v2 | Gorge started itself at three Pelican Eels that each Gulped | the Pelican Eel has no Gulp; it doubles the other followers' bites |
| v2 | Vent among random cards read as with partners | the Vent Keeper vents only what was tended this turn |
| v2 | Eight Arms carried nothing | Wring 2 an arm, and Wring puts no arm out itself |
| v2 | the deck foe won far more than the intents' hunts | slower mana, smaller kin, the hunter strikes 1 |
| final | runs died in Act 1 at the search's level of play | hunters at 0.8 of the case's health; Maren 80 health |

*What would disprove the design.* If feeding off had left the wins where they were, the fall would be a side count
and not the defining mechanic. It did not: 24.5% and 24.0% fall to 0% in both pools.

## 16. Copy checks (research section 8), one line each

| Game | The line that keeps Pelagic its own |
|---|---|
| Shandalar | No Magic cards, colours or names; the run goes down the sea's slope, not across a plane of coloured lands; no ante, towns or wizards. |
| Hearthstone's Dungeon Run (run) | The deck holds its sources and the player adds basics; rewards lean by a stated weight, not class bundles; combat keeps strikers and blocks. |
| Legends of Runeterra's Path of Champions | Mana from sources in the deck; no levelling champion, attack token or spell mana. |
| Eternal's Forge | A starter grown by rewards with a button for its mana; no draft to a ladder, no influence, no Market. |
| Inscryption (lanes) | Mana from sources; Magic's strikers and blocks on an open floor, no lanes, no sacrifice cost, no scale. |
| Inscryption's bones (added here) | The fall is shared food both sides eat to grow, not a currency its owner spends on costs. |
| Hearthstone's corpses (added here) | The same: the fall is eaten by bodies and raced for by the foe, not spent by the owner alone. |
| Slay the Spire (intents) | Intents are shown as Pelagic's own marks with numbers; no seven sizes of weapon, no trade of sight for energy. |
| Hearthstone's Dungeon Run (bosses) | Bosses are hunts with patterns and a rule each; no run of eight, no hero powers. |
| Inscryption (next play shown) | Only the mixed foe for T5 would show a next play, on an open floor, never a back row of lanes. |
| Into the Breach | Shown strikes are met by guards named against them; nothing is shoved on a grid. |
| Magic: The Gathering Arena's play screen | Pelagic's own strip of the round's steps and its own buttons; no phase ladder, rope, avatars or companions. |
| Magic's turn and combat as rules | The rules a Magic player knows, said in Pelagic's words (ready, draw, lay a source, strike, guard, rested) and drawn in T6's look. |
| Magic: The Gathering (the standing check) | No name, symbol, frame, colour-pie word or keyword of Magic's; three colours of the deep, not five under other names; Reach, Boil, Crush, Lure, Squeeze and Snap renamed (section 12). |
| Magic Arena's look | Nothing drawn from Arena: the floor, figures and marks are T6's own. |
| Nauctis | No tiers, whale gods, Dive or divinity; the whale is food (the real whale fall), and it gives no mana. |
| Dominion | Sources are Pelagic's three colours, added freely, not a Treasure ladder bought with coins. |
| Hearthstone's Dungeon Run (rewards) | A lean by weight to the deck's colours, never themed bundles. |
| Eternal's Forge (colours) | Offers never lock to the deck's colours; the player's button sets the sources. |
| Inscryption (side deck) | Basic sources sit in the one deck with the spells. |
| Subnautica | A real sea gone down through by animals; no crafting, base or vehicle. |
| DREDGE | Down through the water, not across islands; no fishing or panic at night. |
| SUNLESS SEA | The real deep, not an underground sea; no terror bar or fuel-burning light. |
| Barotrauma | A card fight, not a crew simulation; no submarine. |
| BioShock | No fallen city under the sea. |
| Fathom Reach | Magic's sources, colours, followers and blocks; down an animal's slope, not a sub raiding bases to a core. |
| Lagan Salvage Run | Solo, going down, not looting a sinking wreck as a crew. |
| Bathyscraft | Cards are followers and tricks in a fight, not rooms of a craft. |
| Menace from the Deep | Nothing of the Mythos, its decade or its society. |
| Subnautica (look) | T6's lit floor and real animals; no diver's mask, no alien flora. |
| Barotrauma (look) | No cutaway hull, no green sonar. |
| Iron Lung (look) | The deep is shown, lit; no rust red on black. |
| In Other Waters (look) | Animals seen and fought on a floor, not read off a display. |
| Diluvion (look) | No brass submarine or portrait panels. |
| DREDGE (look) | No hold as a grid; the deck of cards is what she carries. |
| Slay the Spire (look) | Followers and foes stand on a floor facing across it, Pelagic's own figures and marks. |
| Mothlight | The turn grows from bodies on the floor and what they eat, not from cards played this turn; Pelagic goes down, not along coasts. |
| Last Train | A follower acts only when given an order each turn; the deck's mana is set between fights, not its opening cards. |
| The King Below | Nothing fires in a row by itself; the floor's food is what died, not cracks; the deep is water and animals. |
| Only Skating | The fight is decided over turns by strikes, guards and eating, not a line of tricks at the turn's end; the bottom has its own name. |
| Everybody Back In | Foes are fought through and eaten from, not caged. |
| Her Mark | No diver who shields a boss; nothing is called a deep shift. |
| B5.16-own-turn (every yard game) | Pelagic's turn is Magic's (sources, colours, followers, strikers and blockers), which no yard game has, and its own part is a shared heap of food both sides race to eat; no yard game's defining mechanic is a resource the foe eats too. |

## 17. The research's questions for T3 (research 9.2), each in a line

| Question | Answer (section) |
|---|---|
| Q-kin-1, Q-magic-1, Q-magic-7 | the table in section 2 |
| Q-kin-2 | Dungeon Run's count of foe mana and Inscryption's shown plays are taken for the deck foe (9.3); instants and the stack are cut as the nearest games cut them |
| Q-kin-3 | a guard is a line with a shield from the follower to the strike it meets; the hunt's blocks are drawn the same way before the turn ends (T6) |
| Q-kin-4 | no answers in the foe's turn; one armed answer, Ink Cloud, shown as armed on Maren |
| Q-kin-7 | Maren's health is the run's, carried and healed at Rests, seams and some Unknown ways |
| Q-foe-1 | the deck foe drops sources (a mana count), answers in the player's turn and its own blocks' choice (the shown rule) |
| Q-foe-2 | intents show the hunter's and each kin's next act; nothing else is hidden but the dark hunters' strikes |
| Q-foe-3 | a mana count, never trouble the player resents; shown as a number by the hunter |
| Q-foe-4 | the deck foe needs its hand drawn again for the search (K6); R5 reads it |
| Q-foe-6, Q-foe-7, Q-house-7 | section 9.1 |
| Q-magic-2 | there is no stack and no priority to show |
| Q-magic-4 | Arena's Suggest Lands names a count; the button sets the deck to it, says its line, says a shortfall, and can be overruled |
| Q-magic-5, Q-magic-6 | section 8; the bridges in section 7 |
| Q-magic-8, Q-mana-2, Q-mana-7 | the free redeal, shown (section 10) |
| Q-owned-2, Q-owned-3 | costs as marks in the three colours with a number for the generic part (LN2052's ask at T7); rested as a lowered light |
| Q-owned-4, Q-house-15 | section 12 |
| Q-owned-7 | Pelagic's own words: deck, hand, spent pile, floor, rested |
| Q-mana-1 | the research's: nine times in ten on curve, the count by the fitted formula |
| Q-mana-3 | every source is basic |
| Q-mana-4 | cheap draw and Change Colour count in d |
| Q-mana-5, Q-mana-6, Q-mana-8, Q-mana-9 | section 10 |
| Q-growth-1 | the starter is weak and meant to be outgrown (LN77) |
| Q-growth-2 | a card taken must beat a starter spell; its sources come from the button for free |
| Q-growth-3 | adding or removing a source costs nothing |
| Q-growth-4, Q-growth-9, Q-house-5 | the weights in section 10; the draw stays tied to the seed |
| Q-growth-5 | the button reads the deck as it is each time it is pressed |
| Q-growth-6, Q-growth-7 | no minimum deck; no limit on copies |
| Q-growth-8, Q-growth-10 | section 10 |
| Q-deep-8 | depth is priced by the foes and the look, not by a clock or a stock (L75) |
| Q-house-1 | guards are named on the player's turn against shown strikes |
| Q-house-2 | no instant speed; Ink Cloud is armed on the player's turn |
| Q-house-3 | section 9.3 |
| Q-house-4 | the module's pool by colour; a face shows marks in colours and a number |
| Q-house-6 | adding, removing and the button are three offers on the Gang page, drawn by the client |
| Q-house-8 | section 13, K12 |
| Q-house-11 | a follower acts only on the order the player gives it each turn; nothing on the floor fires by itself except a card whose text says "at the end of your turn" |
| Q-house-13 | the fight's life is the run's health; the screen says "health carried" on Maren |
| Q-house-14 | sources are set freely, not offers the taking-everything check reads |

## 18. Decisions made where the owner would have been asked

| What | The alternative | The evidence | How to overrule |
|---|---|---|---|
| Three colours, each leading one route, Maren's cards colourless | two colours, or five | the story's three depths; the button meets three colours at single pips (research 3.1) | name another count; the routes re-sort |
| Guards named on the player's turn against shown strikes | blocks chosen inside the foe's turn | K4(b) is core L; K4(a) core none | ask for K4(b) at T4 |
| The hunt blocks by a fixed rule on the screen | blocks chosen by a foe player | a rule the player can plan against, at no search cost | name a foe that picks its blocks |
| A guard never wounds the hunter | guards strike back at everything | the first readings: strike-back on the hunter was the largest channel of wins (LN141) | set `backOnHunter` in the sim and read R1 again |
| Bold | no rule against waiting | R4: waiting cost almost nothing without it | drop it; read R4 |
| The starter holds Glow and Drift | a one-colour starter | with a Glow-only starter one route rode 87% of the searching player's wins | name the starter's colours |
| Opening hand 6, draw one from turn one, a free redeal | Magic's seven and a mulligan | LN319; a single-player fight opens faster | name the hand |
| No instant speed | answers in the foe's turn | K5 is core L, and the screen cannot make priority plain with one person (LN2028) | ask for K5 |
| The deeds re-read (Bring everyone through: Bosun and Whisk) | no follower may die | LN2042: trades feed the fall | name the deed's rule |
| No keepsake from Carmine | the story's red flash as a keepsake | LN2042: it cannot be used | name a use for it |
| At most two Unknown stops a page | three or more | LN2043: a pool of three must stay a random draw | name the count |

## 19. What is done and what is open

Done: the rules of the turn and the fight; the fall, the arms and Bold; the counts; four growth systems and four routes
with bridges; the sample pool and keepsakes with shares; both foes; the button, the lean and the starter; the map, the
Unknowns, the deeds, the kit and the built things; the engine's sizes and the contract by member; the example fight;
the copy checks; the simulation with its readings.

Open:

- The routes measure as the harness defines it cannot judge a board game: the starter alone clears `routes.line`
  (ask `T3-routes-board-growth`). The draft reads each route against the starter's late window beside it.
- The safe wait in a fight's first two turns costs under `wait.cost`, because a Magic-like fight has little to hold
  back before its followers can strike (ask `T3-wait-first-strike`). From turn 3, Bold makes it cost.
- Gorge's scaler reaches much of its height beside any cards (R2 assembled: 1.42 random, 1.77 at three copies, 1.98
  with partners): the Pelican Eel doubles any eater's bites. A next round would have it double only Gulp bites, so the
  route needs Gulp bodies and makers beside it.
- Vent is weak: with partners it reads 1.1 times the starter's late damage, just over random cards; as dealt it reads
  under the starter, because tenders do not strike. It rides 2 or 3 wins in 200 runs. Its tenders need a body that
  also guards, or the Keeper a Vent of its own.
- The arms carry nothing in the reference player's wins: turned off, wins do not move (R3), and Eight Arms rides one
  win in 400 runs. The searching player puts out about one arm a fight. The risk needs a reason to reach early that the
  sample pool lacks (a cheap Stretch follower, or Wring at a lower cost).
- The searching player wins half a point under `hard.beatable`, inside the interval; a smaller hunter would lift it.
  Not tuned here; T5 tunes.
- By runs won, greedy ties random at 0% (`skill.ladder`); by fights won each rung beats the one below.
- The button lifts wins by 3 to 6 points, inside the intervals (R3): the sample pool's curve is low and mana rarely
  binds. A full pool with dearer cards should read it again.
- Dealt as the deck deals it, a single copy of a scaler is drawn by turn 7 in about half the fights, so the dealt
  reading is weak for every route. Assembled, each route reads above its alone and random arms.
- The deck foe is tuned only roughly, and this search reads its hand (K6), so its edge there is an upper bound (R5).
- The sample pool is 37 kinds; the pool stage builds the real one, and its titles are checked against Magic's list.
