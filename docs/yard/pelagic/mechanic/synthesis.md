# Pelagic: the mechanic, as decided (T3 synthesis)

Stage T3, round 1, mended in round 2. Built from five drafts (`draft-1.md`, `draft-2.md`, `draft-3.md`, `draft-4.md`,
`draft-codex.md` in this folder), three judges (`run/results/T3/r1/p0/judge-buildable.md`, `judge-rows.md`,
`judge-bold.md`) and one joined simulation run for this document (section 15). Round 2's three lookers
(`run/results/T3/r2/p0/looker-rules.md`, `looker-screen.md`, `looker-first-timer.md`) found faults; each is mended
here, and section 15.6 reads the mends in the same simulation. The owner's theme: "It's a game about fighting through
teh deep sea but it plays like MTG."

A number in this document is the design's, or a reading of the joined simulation, unless it names a target by id. A
target's number lives in `yard/harness/targets.ts` and is named here by id only.

A cost is written in braces, {1}{G}: one generic mana and one Glow. The braces are this document's shorthand; a card
shows its cost as pips.

Where this document says "kept from draft-2, section N", that section of `draft-2.md` stands as written but for the
changes listed here. Everything the gate reads (the contract, the growth systems, the risk module apart) and everything
T4 writes (section 14) is whole in this document.

## 1. On one page

**The turn is Magic's.** Sources and spells sit in one deck. Maren lays one source a turn; each gives one mana of its
colour every turn; unspent mana empties. Followers stay on the floor, join new, and strike or guard. The hand is kept
between turns. Three colours: Glow, Drift, Heat.

**The defining mechanic, in one sentence (L17, LN2057a).** Whatever dies in a fight sinks to the floor as the fall, and
any follower, yours or the hunt's, can give up its act to eat from it and grow until the fight ends.

**What is scarce.** Each follower has one act a turn: strike, guard, eat, tend or wait. Mana grows one source a turn.
The fall is one heap both sides race for. The floor holds six followers a side.

**The foe.** A hunt: one hunter, whose health is the hunt's life, and its kin, small creatures that stay, block by a
rule shown on the screen, and act by shown intents. The hunt eats from the fall too.

**The risk (the second module, `ink`).** Once a turn Maren may ink as she ends the turn: every strike that reaches her
in the hunt's turn is halved. The bill comes at her next turn's start and rises with each ink of the fight: no draw
that turn, and 2 health for each ink before this one. The first ink of each fight is given: the game inks for her as
her first turn ends. Her choice starts at the second. Her own cards count the inks of the fight and pay more for each.

**What stops a wait.** The hunt itself: a turn spent waiting costs about 2.4 health. And a fight that runs long: from
turn 20 the hunter Grows 1 as each of Maren's turns starts (3.4). Bold and Maren's Bite, the round 1 and 2 answers, are
removed (the owner, 2026-12-21).

**Routes.** Shoal (Glow: many small strikers that count each other), Gorge (Drift: Gulp followers and the food made for
them), Vent (Heat: the fall turned into damage on the hunter). Ink is Maren's own package; it is not yet a route
(section 8).

**The engine.** `Rules.mechanics: { defining: "fall", risk: "ink" }`. The fight needs no change under
`yard/packages/core`. The run's asks are T4's to write (LN2066; section 6.3).

**What the joined simulation read** (section 15; dev and confirm seed pools, 200 a cell). Under round 2's rules
(15.6): the searching player wins 18.0% and 17.5% of runs, the greedy and the random player none. It inks 1.6 times a
fight, the first given. A player who never strikes wins 2 and 0 fights of 200 and never reaches the turn cap. The last
boss is now the hardest fight: runs that reach Carmine win 69.2% and 63.6% of the time. Under round 1's rules
(15.1 to 15.4): runs 21.5% and 18.5%; with eating forbidden 1.5% and 0.5%; with the fall empty 1.0% and 1.5%; with ink
forbidden 13.5% and 14.0%.

**What is not proved** (section 17): two of the four lines read as routes only weakly, Ink does not read as one, almost
no win rides Vent, and the practised forms, the deck foe and round 2's new cards were not played.

## 2. What was taken, what was dropped

| Draft | Taken | Dropped, and why |
|---|---|---|
| **draft-2** (the fall) | The defining mechanic whole: sinking, Eat, Gulp, Tend, Vent, Rich, the hunt that eats too. The table (hunter, kin, the kin's shown block rule, guards named on the player's turn against shown strikes, several guards on one strike). The eight hunt families and three bosses. The starter, the button's line, the lean's weights, the map, the Unknowns at two a page, the deeds as re-read, the kit, the boss keepsakes, the terms. Its simulation, which is this document's, changed as section 15 says. | **Maren's arms and Stretch, its risk**: with the arms forbidden its own runs did not move, and its bill raised a hit inside `beforeBlock`, which can lower a hit and never raise one (all three judges). **The hunter healing 3 a bite**: healing in a fight makes a fight that can run long (LN154); the hunter's strikes grow instead. **A guard's damage back on the hunter**: it paid a wall for standing still (LN141). **Bold at a flat +1**: a wall of fed guards outgrew it (section 15.4). **The core flag for a kept hand**: core's `pocket` keyword, on every card, keeps it with no core change, so ask `T3-hand-kept` is not needed (round 1 named the chassis's `endOfTurnKeep` static, which core reads only from a relic or a Habit in play; round 2 found it had no carrier). **Its button's colour rule**: every colour got its whole need, so the line never named a short colour; the research's rule is used (11.2). **Flat catch and flat prices**: ranges now (LN2062c). **"No better source than a basic one"**: the pool holds sources beyond the basic ones (LN2062a). |
| **draft-4** (the Light) | **Its risk, ink**: the one risk of the five that a searching player pays and that costs runs when forbidden (its own readings and section 15.2). Its bill through the draw, its halving in its own `beforeBlock`, its `writes: ["ink"]`. Its pool arithmetic as the starting point for section 11.4. | The Light as definer: places of light make a second board beside the floor, and its fight read closer to a puzzle of places than to attackers and blockers (rows judge). Ink's count as a thing nothing reads: here Maren's cards read it. Its bill as a hit: it ran `fall`'s `beforeBlock` inside L62's comparison (round 2; section 5). |
| **draft-codex** (The Fall of cards) | **Maren's Bite**, the answer the player always holds (LN154). **Scent's idea**, a count the hunt gains from what the player did, reshaped as Bold on a ready follower that did nothing. **No healing inside a fight.** The contract's shape where it was cleanest: hunter and kin as chassis foes, followers and sources in the module's state with their cards standing in the exhausted pile, no card of the first pool aimed at a follower. Routes proved four ways (alone, alone three times, partners, among random cards). The terms table's shape, the lean stated with odds, "what the second colour buys", ask `T3-settings`, the public-hand rival as the deck-foe probe. | The face-up top card that both sides chase: a strong and buildable idea (the buildable judge's first), but its fight is about the deck's top, and the table of followers was thinner than draft-2's (rows judge). Pressure as the risk: a flat price its own searching player declines (bold judge). Lights, Look ahead and Shells as counts: none is a count here; Look ahead's job is done by Feather Star and Pick Through (F9). |
| **draft-3** (What Falls, scraps) | The story's line as the fall's reason ("Everything that falls feeds somebody in the end"). Its Pick Through, in the first pool (F9). | Scraps: one falls each turn by itself, so half its scalers ask nothing of the player and its waiter wins most fights (rows judge); draft-2's food comes only from deaths and deeds. Seen as the risk: switched off, nothing changed (bold judge). |
| **draft-1** (Eat) | The hand limit as Maren's arms: eight, and seven after Glim's fight. The lean's ask (`T3-reward-weight`, the same ask as `T3-weights`). | "Whatever kills, eats": growth rode every kill with no act given up, so nothing was scarce. Murk as the risk: never taken. |

All five drafts wrote an upgrade as one number raised. None is kept (LN2062d; section 11.6).

### Where the judges disagree, and what is decided

| Question | Buildable | Rows | Bold | Decided | To overrule |
|---|---|---|---|---|---|
| The definer | draft-codex first, then 4, then 2 | draft-2 first | draft-4 first | **draft-2's fall.** It is the only definer measured as the game: runs fall to about 1% with eating or the fall removed. It keeps the most of Magic's table, which is the owner's theme. Its buildable faults were in its risk and its hand flag, and both are replaced. | Build draft-codex's falling card as `fall` in its place: its contract table stands in `draft-codex.md`; `ink`, Bold and Maren's Bite go with it unchanged. |
| The risk | draft-4's ink builds; draft-2's Stretch does not | none is both bold and taken | ink, with a payoff that rises as its bill does | **ink**, with Maren's cards reading the fight's inks. | Section 5's bill is fork F2: the draw alone, or 3 health a step. |
| A route that reads too high alone (the Pelican Eel) | not judged | lower it | never lower a height to mend a route | **Round 2: the Eel's bonus goes to Gulp followers only.** Round 1 kept draft-2's form, which paid for every bite every deck eats (LN297) and read 1.36 alone; the Gulp form reads 1.16 (15.6). | Fork F5 holds the forms. |
| Vent | buildable | reads as no route | raise what it pays | **Vent pays 4 a food**, and the Keeper vents only what Maren's side put down that turn. At 2 the Keeper added nothing to its partners; at 4 it adds (section 15.3). | Fork F6. |
| Kin as chassis foes | yes, with an ask on the routes stress | not judged | not judged | **Yes.** The routes stress that spares the kin is built on the trunk as `Mechanic.measures` (LN2067). | Kin in the module's state costs every card's aim at a kin. |

## 3. The rules

**Creature combat is Magic's (2026-12-21).** The owner, told that an Isopod is a 1/5 whose plate had read "5/5": "let's
just do everything with power & toughness, full MTG!", and then "just do it the Magic way!". What changed that day:
every creature on both sides is a power and a toughness, the same on the attack and on the block, and nothing else on a
screen is written 2/3 (Maren and the hunter are players, a heart and a life total); a kin that struck or ate is tapped
and cannot block in her next turn, and one that waits can; the Guard intent is gone; a kin blocks by 3.3's order
whatever it shows; what a strike sets off comes before the blocks; a sting kills with any damage and adds none; and a
Beckon strike pulls no tapped follower. The rows below are as they stand now; 3.5 lists what still differs from Magic.

### 3.1 The table

| Pelagic's word | What a Magic player calls it | On the screen (T6's kept look) |
|---|---|---|
| Maren | the player; her health is the run's health | she stands at the near side of the floor |
| follower | a creature | a figure on the floor, its power and toughness on its plate as they are now (the damage on it taken off its toughness), a number that is more or less than the printed one in another colour |
| trick | a sorcery: played in your main phase | a card from the hand, then in the spent pile |
| source | a land | a mark at the left of the floor, one mark a colour with its sources and its unspent mana ("Glow 3/4"); this is the mana count (14.4), so ten sources take three marks |
| the deck, the hand, the spent pile | library, hand, graveyard | two stacks; the hand below, its limit beside it |
| the floor | the battlefield | the lit ground, six places a side in two rows of three, the fall between |
| tapped | tapped | the figure leaning over and dimmed, and the low-light mark on its plate, for a follower or a kin alike ("rested" until 2026-12-21) |
| new | summoning sick | a faint figure until its next turn |
| the hunt | the opponent | the hunter and its kin across the floor |
| the hunter | the opponent: a life total and no body, so it neither blocks nor is blocked | the big figure, with a heart and its health |
| kin | the opponent's creatures | small figures, each with its power and toughness as a follower has them, and its intent |
| the fall | none: Pelagic's own | a heap of drifting specks in the middle of the floor, with its number |
| ink | none: Pelagic's own | a cloud around Maren; the bill it owes shows on the Inks count and on the ink's button, nowhere else |
| Glowing | none: Pelagic's own | Glow motes rising over the floor this round; the kept look's light is always on and is not the state |

**The orders on the screen (looker-screen 2, 3).** Tapping a follower opens a ring of its orders; the ring works by tap
and by keys, so no order rests on a pointer (LN2009). Two drags are shortcuts: a follower dragged to a strike's intent
chip guards it; dragged to the fall, it eats. Tend is set from the ring only, so a follower that can do both is never
read wrong.

| Order | Its mark | Its line |
|---|---|---|
| strike | a claw | none; a kin's block on it is drawn as below |
| guard | a shield | a solid line in the follower's colour, ending at the strike's intent chip; the guards on one strike are numbered in the order they take it |
| eat | an open mouth, with the bites it will take ("eats 2") | a dotted line to the fall |
| tend | a falling drop, with what it puts down | a dotted line to the fall |
| wait | a closed eye | none |
| a kin's block | none | a red bar from the kin's side to the striker it will meet; never a shield |

### 3.2 The turn

**Turn and round.** Maren's turn is steps 1 to 6e; the hunt's turn is step 6f. A **round** is her turn and the hunt's
turn after it. A card that lasts "this round" lasts until her next turn starts, so Curl Up, Grab and Jet Away still
hold when the hunt strikes (F3).

**Before the first turn.** The deck is shuffled and six cards are drawn. If the six hold no source, or nothing but
sources, they go back and six more are drawn, once, free, and the screen says "dealt again" (LN319).

1. **Ready.** Your followers untap. A follower that joined last turn is no longer new. Damage on followers and kin
   has worn off; the hunter's wounds stay. Away and Glowing from the last round end.
2. **Ink's bill, if one is owed** (section 5). Then **draw** one card, on the first turn too, unless the bill took the
   draw. An empty deck takes the spent pile, shuffled; a source on the floor is not in it (section 6). An empty deck
   never loses the fight. A draw, this one or a card's, draws nothing while ten cards are in the hand.
3. **The hunt shows its intents.** The hunter and each kin show one act: **Strike N**, **Eat N**, **Call**, **Grow N**
   or, for a kin, **Wait**: it stays back, so it stands untapped in her next turn and can block. A strike may carry a mark: **Through** (what its guards do not stop reaches Maren), **Beckon** (it
   pulls your smallest free follower, untapped and guarding nothing, in front of it if nobody guards), **Gape** (a guard it can kill is swallowed whole
   and leaves nothing in the fall), **Twice**, **At glow** (it strikes only if the floor is Glowing this round). A
   dark hunter's strike shows no number until the floor glows (B5.23). An Eat shown over an empty fall shows the hunt's
   next act instead.
4. **Main phase.** Lay at most one source. Pay for followers and tricks with mana: a cost has a generic part and a
   coloured part. A follower joins new: it may guard or wait this turn, and cannot strike, eat or tend. The floor holds
   at most six followers a side: a seventh of Maren's cannot be played, and a fry that would join a full floor does
   not. Laying a Glow source or playing a Glow card makes the floor glow for the round; the Glow source's line says so.
5. **Orders.** Give each ready follower one order: **strike**, **guard** (one shown strike), **eat**, **tend** (a
   follower with Tend) or **wait**. Choose whether Maren **inks**. The game proposes orders,
   marks each (3.1), and draws each guard's line and each block the kin will make. Before End turn the screen shows the
   round's outcome (6.1 `endTurn`): what each eater will eat, the blocks, what dies, the damage to the hunter, what
   reaches Maren, Beckon's pull, what the hunt's Eat will take, and the bill.
6. **End the turn.** First **the hand**: above eight cards (seven from Act 3, Maren's arms), a spend step opens once
   End turn is pressed. The hand marks the newest; she picks others if she will and confirms. The extra are spent, the
   ones picked and then the newest. The hand's limit is shown beside the hand, and a line says so when it falls to
   seven. Then the round resolves in this order, shown as a strip under the floor while it resolves; at rest the strip
   is gone:
   - **a. Eating.** Eaters eat in the order they joined; each takes up to 2 from the fall and is tapped. Food this round
     makes later (deaths at c, Tend at d) is not there yet. A follower with **Gulp N** eats up to N as it strikes and
     does not tap for it. Each bite is +1/+1 until the fight ends (**grown**).
   - **b. Ink**, if chosen; on the first turn of a fight it is given.
   - **c. Strikes.** What the strikes set off comes first (a Gulp, "when it strikes"). Then each untapped kin blocks by
     the shown rule (3.3), reading the numbers the strikes land with. Every striker is tapped. A blocked striker and its kin deal damage to each
     other. A striker nobody blocks wounds the hunter. A striker with Through that kills its blocker carries the rest
     to the hunter. What dies sinks.
   - **d. The floor's own.** Tenders put their Tend into the fall and are tapped. Cards that say "at the end of your turn"
     act (the Vent Keeper; a Lantern Shark's fry joins).
   - **f. The hunt's turn.** Its kin untap; one that strikes or goes to eat is tapped until its next turn. The hunter, then each kin from the left, does what it showed. A strike
     meets the followers set to guard it: it deals its damage to them, smallest first (by size, 13), killing what it
     can, and each guard deals its power back to a kin that struck it. A guard never wounds the hunter. A strike nobody
     guards hits Maren; on an inked turn, what reaches her is halved, rounded down. An Eat takes from the fall: a kin
     grows +1/+1 a bite, and the hunter's strikes grow 1 a bite (its Grown). Nothing heals. A Call brings one kin (at
     most six stand). A Grow adds to the hunter's Grown: every later strike is bigger. From turn 20 the hunter Grows 1
     as each of her turns starts (3.4).
7. **The end.** The hunter at 0: the hunt breaks, the kin flee, the fight is won, whatever wounded it. Maren at 0: the
   run is over.

### 3.3 The kin's block rule (on the screen)

Each untapped kin, biggest first (by size, 13), blocks one striker: the biggest it kills and lives, or else the biggest
it lives through, or else the biggest it trades with. When the strikes that get by would fell the hunter, a kin throws
itself in front of the hardest of them, one with no block of its own first, where that keeps the hunter standing. A kin
that is tapped, Dazzled or Grabbed does not block. A kin the hunter Calls comes untapped: it may block in her next turn,
and it acts from the hunt's turn after that. The rule is fixed and its blocks are drawn as red bars before the turn
ends, so the player plans against it (`kinBlocks` reads the planned orders and nothing hidden; `observe` gives each
kin's block and why).

Until 2026-12-21 a kin that could kill a striker blocked it even though it died, a kin that showed Guard or stung blocked
the biggest striker whatever came of it, and one that had struck could block again: "sometimes an enemy will act like a
blocker even when they don't have the icon" (the owner). Whether a block it lives through or a trade comes first changed
nothing the sim's player could feel (the same 28 of 60 Hard runs won either way), so the order is the one that is said
most simply.

**What each kin becomes.** A squid (2/2: eats, strikes, waits) can block one turn in three. A thread (1/3, stings), a
little light, a bristlemouth (2/2) and an isopod (1/5) can block every other turn. A hagfish (2/2: eats, strikes) never
waits, so it can block only as its fight opens: it races her.

**What the change does to Hard** (2026-12-21, 150 paired dev seeds a player, the hunts' numbers untouched, 95%
intervals). The expert wins 86 runs where it won 100 (-9 points [-17, -2]); the drafter 92 where it won 97 (-3
[-11, +4]). Health lost a fight 12.0 to 12.2 and 11.6 to 12.1; a fight is as long as it was (7.1 turns); no fight came to
the turn cap. A fight has about half the blocks it had (0.82 to 0.45 and 0.96 to 0.52), since her player strikes into the
tapped. Two things make up the loss: kin thrown in to save the hunter (28 of 60 runs won with it, 32 without), and the
sting that kills, which takes The Long One from 14 health and 8 turns to 26 and 13 (with threads that do not sting,
14 and 9, and 31 of 60 runs won). Both are for the balance pass to weigh.

### 3.4 What a wait costs: a fight that runs long

**Bold is removed** (the owner, 2026-12-21, after playing: "IMO remove it enitrely"). It read the turn's outcome (a
turn that cost the hunter no health while a follower that could strike did not eat) and grew the hunter's strikes by
one more each time, with Through. He found its words confusing, its Through too punishing once met, and the Bite
(below) a second mechanic made only to soften it; a fish strong enough to tank the hunter's hits is on its way to
winning. Its status, its count, its preview and after-lines, its term and its rule are gone, and so are F3 `bold` and
F13's `byRule` arm.

**What replaced it** (measured by the rules unit, 2026-12-21, on Hard). Two questions, answered apart:

- **Does waiting pay? No, with no rule at all.** The searching player that first holds for some turns (strikes made
  waits or eats, the better of the two) and then plays to win, against the same player striking from the start, over the
  same fights from full health: holding 6 turns keeps 4 health less, 12 turns 11 less, 20 turns 29 less, 30 turns 48
  less. The hunt's own strikes are the price of a wait.
- **Does every fight end? Not without a rule.** Of 240 single fights whose player never strikes, 20 stood at turn 100
  with nothing won or lost, and 59 went past turn 40.

So the owner's own spitball is built ("Maybe after N turns fish start scaling?"):

- **From turn 20, the hunter Grows 1 as each of Maren's turns starts** (`late` in the fall's tuning). It is the Grow a
  hunter's own move gives, held in its Grown, so every strike it shows is the strike that comes. It lasts only the
  fight, reads nothing she did, and needs no other rule to soften it.
- **Turn 20 is past a fight played to win.** Over 150 whole Hard runs each, none of the expert's 2,787 fights came to
  it and one of the drafting player's 2,935 did (it was won that turn); 99 in 100 were over by turn 13. The owner's own
  longest of 35 was 10.
- **What it leaves standing.** Of the same 240 fights, 6 still stood at turn 100: against a hunter none of whose strikes
  goes Through (the One That Hasn't Eaten, Auntie Glim, the Giant Isopod, Carmine's Biggest), one fresh guard a turn
  stops the whole strike, however big. For half a day the hunter's strikes also went Through from turn 20, which ended
  all 240 (the last on turn 51); it is taken out. It was the very thing he disliked in Bold ("their hits are then
  persistently penetrating"), it was a second clause to close a hold that wins nothing, and the strike on the screen did
  not show it. If such a fight is ever met in play, the answer is one Through strike among that hunter's own moves.
- **The cost of the turn number** (L75: "no rule fires on an announced turn"): this is a rule on an announced turn,
  the owner's spitball against his earlier row. It is built because he named it after play; the row is the thing that
  would overrule it, with a rule that reads what she did in its place (Bold was that rule).

**Maren's Bite is removed too** (the rules unit's measure, 2026-12-21). It was her health for 1 of the hunter's, past
every kin, kept to hold Bold off and to reach a hunter behind a wall of kin. With Bold gone the expert's Hard runs do
not need it: 49 of 60 won with it and 49 of 60 without, on the same seeds, with no fight at the turn cap either way; it
was taken 0.13 times a fight. A wall of kin that blocks every striker is met by strikers that kill the kin and by
the cards that wound past them (Nip, Jet, Spout, Vent). What would overrule: a fight the harness's players find in which
kin block every striker and no card in the deck reaches the hunter (LN154); a card in the starter is then the answer.

### 3.5 What of Magic's fight is kept, and what is changed (LN2028)

| Magic | Pelagic | Why |
|---|---|---|
| Lands and spells in one deck, one land a turn | kept | LN2028 |
| Five colours | three: Glow, Drift, Heat | the story's three depths |
| Generic and coloured costs, mana that empties | kept | LN2028 |
| Creatures that stay, tap, summoning sickness | kept for both sides: tapped by a strike, an eat or a tend, untapped as its own side's turn starts; new for a follower, and a called kin acts from the hunt's next turn | LN2028; the owner, 2026-12-21 |
| Power and toughness, one body for attack and block | kept for both sides; no creature has another number on the attack | the owner, 2026-12-21 |
| Attack triggers resolve before blocks | kept: Gulp and "when it strikes" come before the kin block | the owner, 2026-12-21 |
| Trample, deathtouch | kept, as Through and as a kin's sting | the owner, 2026-12-21 |
| A battlefield with no limit | six followers a side | the kept floor at 1024x768 holds six a side in two rows; the kin's six |
| A hand kept between turns | kept, by core's `pocket` keyword on every card | LN2057a: the turn is not Slay the Spire's |
| Attackers chosen, blockers chosen by the defender | your strikers are yours; the hunt blocks by a shown rule, as a sensible defender would (3.3); your guards are named on your turn against shown strikes | core none. Choosing blocks inside the foe's turn is a large core change (engine-costs K4b) |
| Several blockers on one attacker | kept for your guards; one kin a striker | two kin on one striker is a rule nobody could say in a line; `beforeBlock` sends each hit to its guards |
| A blocker deals its damage to the attacker | a guard deals its power to a kin that struck it, and nothing to the hunter | LN141: a wall is not paid; the hunter is wounded by strikes and cards |
| Damage both ways, gone at the turn's end | kept for followers and kin, but gone before her next turn and not at the end of hers, so a kin she wounded can die on a guard in the hunt's turn; the hunter's wounds stay | "this round" is the one length a passing thing has (the next row); the hunter is the hunt's life |
| "Until end of turn" ends before the other side acts | "this round" lasts through the hunt's turn | the hunt acts after her, and her answers are played before it (F3) |
| Instants and the stack | dropped; one armed answer (Jet Away) | a screen with no second person cannot make priority plain (LN2028) |
| Mulligan | one free redeal of a hand with no source or no spell | LN319 |
| Drawing from an empty library loses | dropped | a long fight never ends on a count |
| First player skips the draw | dropped | there is no second player |
| Seven cards; at the end of your turn, discard down to seven, your pick | six; at the end of the turn, spent down to eight, then seven, her pick in a spend step; a draw at ten draws nothing | a single-player fight opens a little faster; Maren's arms; ten is the chassis's own cap |
| Gaining life | none inside a fight | LN154 |

## 4. The defining mechanic: the fall (module `fall`)

- **Sinking.** When a follower or a kin dies, its printed toughness, at most 3, goes into the fall. **Rich N** leaves N
  more. The card goes to the spent pile; the body leaves food. A body swallowed by Gape leaves nothing.
- **Eat.** An order: tap, take up to 2. Eaters eat in the order they joined. Each bite is +1/+1 until the fight ends.
- **Gulp N.** Eat up to N while striking, before any kin blocks, without tapping.
- **Tend N.** An order for a follower that has it: tap, put N into the fall.
- **Vent N.** Take up to N from the fall: the hunter takes 4 for each one taken. The fall is spent, not read.
- **The hunt eats too.** Its Eat intent shows how much it will take. You eat at 6a; the hunt eats at 6f. What you
  leave, they take: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite.
- **When.** The fall is empty when a fight starts, but for Carmine's, which opens on the whale with 20 and a ring of
  squid that shows Eat 2 first (section 10). It is gone when the fight ends, with every grown body.

**Why it is Pelagic's own.** Magic's graveyard holds cards. The fall holds none: it is one number on the floor, made by
any death on either side, eaten by bodies on both sides, spent by Vent. The nearest kin are Inscryption's bones and
Hearthstone's corpses, each a currency only its owner gains and spends on costs. The fall is food both sides race for.

**What it changes in combat.** A trade of two bodies is not even: whoever eats next gets bigger. A chump block costs a
card and feeds the floor. Killing a kin that shows Eat stops it eating. Leaving the fall full under a hunter's Eat makes
every later strike of the hunter's bigger. Guarding with a body you mean to lose sets the table for a Gulp striker.

**Nothing here has a cap** (all three judges). The fall has no top number; a body may eat all of it over turns.

## 5. The risk: ink (module `ink`), apart from the fall (L62)

**The rule.** Once a turn, as Maren ends her turn, she may ink. That hunt's turn, every strike that reaches her is
halved, rounded down. The screen shows the halved numbers before she chooses (LN2059b). **The first ink of each fight
is given:** as her first turn ends the game inks for her, and its bill (the draw of turn 2) comes as any bill does.
Her choice starts at the second ink. A first ink was taken in nearly every fight and cost a draw she could not have
played, so it was no decision (LN319, R14).

**The bill.** The nth ink of a fight is billed at her next turn's start: she does not draw that turn, and she loses
2 x (n - 1) health by core's `loseHp`. The first ink costs the draw; the second the draw and 2; the third the draw and
4. **The bill is not a hit:** no guard, Away or Block meets it, and it does not cost the deed Don't get touched. The
bill is shown on the Inks count and on the ink's button before she chooses. An ink is refused, with the reason on the
button, when her health less the halved shown strikes of the hunt's turn would not stay above its bill. A bill never
takes her below 1 health.

**What the inks of a fight pay.** Maren's own cards count them: **Black Water** (the hunter takes 3 for each ink this
fight), **Out of the Cloud** (this round your followers get +1/+0 for each ink this fight), **Long Jet** (2 damage to a
kin, and 1 more for each ink this fight). The bill rises with each ink and so does what these pay (bold judge). All
three are `fall`'s cards, which read the Inked status (6.1).

**How it softens and how it pays more (B1.4).** **Old Shell**: a bill takes half the health, rounded down. **Squirt**:
when you ink, each kin takes 1 for each ink this fight. **Blot**: on an inked turn the hunt does not eat. No keepsake
makes an ink free.

**A strong player still pays it (LN2059b).** A player who reads the preview cannot step around ink at no cost: not
inking is the cost. The first ink is given, so what a strong player weighs starts at the second. Section 15.2 reads it
both ways, and 15.6 under round 2's rules.

**L62, member by member.** `ink` writes `["ink"]` and nothing else of a module's: its count of inks, whether this round
is inked, the bill owed. Its effects land on the chassis's own paths:

- the halving in its own `beforeBlock`, on the part of a foe's strike that passes the fall's guards (a hit lowered,
  never raised);
- the bill through its `draw` member (one fewer) and core's `loseHp` on Maren, which meets no module's `beforeBlock`.
  A hit would: core's `dealHit` on Maren runs `fall`'s `beforeBlock` inside `ink`'s turnStart, where core compares
  `fall`'s state, and `fall`'s `beforeBlock` writes (it spends Away). Round 1 landed the bill as a hit, which throws
  L62 in the middle of a fight (`yard/games/pelagic/test/mechanic-contract.test.ts` plays it on core);
- its count where both modules and the screen can read it: a chassis status on Maren, **Inked**, one stack an ink,
  dropped when the fight ends. The fall's cards that read inks read that status. `ink` never calls a member of `fall`
  and never writes the fall, a grown count, a follower or an order;
- Squirt's hits on kin are `dealHit` on chassis foes. A kin that dies of one sinks because `fall` reads what died at its
  own next member call; `ink` puts nothing into the fall;
- no path of `ink`'s wounds the hunter. Core wins a fight only when no foe stands, so a hunter felled outside `fall`
  would leave its kin standing; every card that reads inks is therefore `fall`'s (round 1 gave Black Water to `ink`).

`fall` writes nothing of `ink`: it reads the Inked status and the payload's ink flag (to refuse an ink whose bill she
could not pay, and for Blot).

## 6. The contract with the engine (the gate's first part)

`Rules.mechanics: { defining: "fall", risk: "ink" }` (6.1 of the brief; `docs/yard/harness/X4-contract.md`). Order: a
turn starts with `ink` then `fall`; a turn ends with `fall` then `ink`, which hears `fall`'s events.

**Where things live.** The hunter and each kin are chassis foes with intents. A hunt's case holds no step in its beats
(core X4b): it is won when no foe stands, so `fall` makes the kin flee as the hunter falls. Followers, sources, mana,
the fall, grown counts and Away are `fall`'s state. A follower's card is `standing` in the exhausted pile while
its figure is on the floor and goes to the spent pile when it dies. A laid source's card goes to the exhausted pile by
core's `toExhausted` and stands there while the source is on the floor, so an empty deck, which takes back only the
spent pile, never deals it again. The hand is kept by core's `pocket` keyword: every Pelagic card carries it on both
faces, `fall.check` refuses a card without it, and `fall.cardText` words every card, so "Pocket." is never printed. No
keepsake carries the keep, and nothing in core changes. `economy.handCap` is 10, the chassis's own: core's `drawCards`
stops a draw at a full hand, and nothing in core spends a card for being over it, so it is not the limit. The limit is
`fall`'s: its `turnEnd` first counts the hand against eight, or seven when the run's act (`run.act`) is 3 or more, and
spends the extra with core's `toDiscard`, the cards the payload names and then the newest (the rightmost: core puts
each card it adds at the hand's right end). `rulesAt` reads the game and not the run, so it sets no number here: the
rule's words say both. `economy.energy` is 0, so core spends no energy; `fall.cardOp` pays a card's cost from the mana
before it does anything else. `Tuning.playedStaysOut` is not used. A card's aim is a chassis foe by either gesture;
`aimable` says which foe a card may aim at. No card of the first pool aims at one of Maren's followers: a card that
helps one picks by a rule on its face ("your biggest follower").

**The payload.** One string for the turn's end: each ready follower's order, then the flags. Its form:
`<id>:<s|g|e|t|w>[><strike>]` joined by commas, then `;ink` when chosen, then `;spend:` and the hand cards
she picks in the spend step, joined by dots. Example: `3:s,5:g>h,6:e;ink;spend:12.17`. A follower not named waits. A
hand above its limit spends the newest for any extra card the payload does not name.

### 6.1 `fall` (defining)

| Member | What it does |
|---|---|
| `id`, `role` | `"fall"`, `"defining"` |
| `secondWay` | `false`: the fight ends when the hunter falls and the kin flee, and no wave comes again (core `waves.ts`) |
| `writes` | `["fall", "hand"]`, and the chassis through core's verbs only: `addEnemy` (a Call), `healEnemy` (a kin's damage wearing off), `dealHit`, `defeatEnemies` (the kin flee), statuses, `toDiscard` (the hand's extra), `toExhausted` (a laid source) |
| `tuning`, `rules` | the numbers of sections 3 and 4 (the floor's six, what a death leaves, the turn a fight runs long from); the rule lines the wiki and the text game print |
| `check` | a pack's cards name only known orders and keywords; every card carries `pocket` on both faces; a hunt has one hunter |
| `init` | the fall at 0, or the case's (the whale: 20); followers none, or the kit up to six; sources none; the six cards and the one free redeal, by returning the six to the draw pile with core's verbs and the fight's keyed shuffle |
| `run` | none of its own; the deck's sources are the run's cards |
| `hub` | the Gang page: add a basic source, remove one, press the button (6.3, `T3-settings`); `worth` in health a fight; `leave` |
| `hooks.turnStart` | Away and Glowing end; followers ready and no longer new; kin's damage worn off (`healEnemy`); mana from sources; from turn 20 the hunter's Grown rises 1 (3.4); the hunt's intents drawn, an Eat over an empty fall skipped |
| `hooks.afterDraw` | nothing in the first pool |
| `hooks.turnEnd(payload)` | first the hand: above eight cards, or seven when `run.act` is 3 or more, the extra go to the spent pile by `toDiscard`, the payload's `;spend:` cards and then the newest. Then steps 6a to 6d: eating, strikes and the kin's blocks, tending, end-of-turn cards. It emits each as an event with its `about` |
| `canPlay` | a second source in a turn; a cost the mana cannot pay, with the colour short; Gobble with an empty fall; a follower with six of hers on the floor |
| `cardOp` | every card's play, which first pays its cost from the mana; sources laid (the card to the exhausted pile); followers joined; every trick of 8.1 that touches the floor, the fall or a follower; Black Water, Out of the Cloud and Long Jet, which read the Inked status; Jet Away (Away). Every hit a card deals to a foe goes through it, so a death sinks at once, and when the hunter falls the kin flee in the same call (`defeatEnemies` with `"fled"`); `text` for each |
| `enemyOp` | Eat (`{ op: "mech", id: "fall", ev: "eat", n }`), Call, Grow (adds to the hunter's Grown), Wait |
| `beforeBlock` | sends a foe's strike to the followers set to guard it, smallest first; Through passes the rest; Gape; Shell lowers what a follower takes; Away stops one hit. It lowers and routes; it never raises. No member of `ink` runs it (5) |
| `draw` | 1 a turn; 6 before the first |
| `intentHidden` | a dark hunter's strike while the floor is not Glowing |
| `endTurn` | `menu`: the proposed orders and their near kin, each naming the newest in `;spend:` while the hand is above its limit; `problem`: a new follower set to strike, a guard set against no strike, an Eat on a fall that will be empty when that eater eats at 6a, an ink whose bill the shown numbers leave her unable to pay, a spend that names a card not in the hand or more cards than the extra, each in words; `name`; `cards`: the cards a payload spends, so the hand marks them in the spend step; `read` (a typed turn); `forecast`: the cards the payload fires (core's `PayloadFire`), no more; `search.seeds`: six order plans by four guard plans, each with ink off and on, naming no spend, so the newest go; `search.grow`: one order changed at a time, in every place; `search.reorder`: none. The preview is core's `endTurnPlan`: the events `fall` emits for the turn's end, each with its `about` (each eater's bites, the blocks, what dies, the damage to the hunter, Beckon's pull, the hunt's Eat take), what reaches Maren past Block, and the bill |
| `progress` | the hunter's health lost, as a share: it never falls, since nothing heals |
| `value` | in health: the hunter's health left, kin power, each follower's power and toughness over the turns the hunt has left, the fall by who eats next; `runWorth` for a card by its colours against the deck's sources |
| `cardText`, `tierWord` | every card's words from its pack data, so core's "Pocket." is never printed; a practised card's own words (11.6); the tier word "practised" |
| `scales` | section 14.6 |
| `standing` | each follower's card and each laid source's card |
| `fellToWin` | the hunter |
| `atZero` | not set: a kin or the hunter at 0 is removed by core's `settle`; a kin sinks at `fall`'s next member call; the hunter at 0 wins once the kin flee |
| `coming`, `cleared` | `coming`: a Call's kin named before it joins; `cleared`: not set, since nothing holds a clear room open |
| `counts` | section 14.4, each with `read`, `set`, `says` and claims: mana, the fall, grown, put down by you this turn |
| `observe` | what the screen draws, in `mech.fall`: each follower and each kin with its printed numbers, its numbers now and what its plate says, tapped or not; a follower's order; the striker each kin will block and why; the floor's six places a side; sources by colour, spent and unspent; mana; the fall; put down this turn; Glowing; Away; the hand's limit |
| `narrate`, `tell` | the text game's lines for that view, and a line for each event of the round ("Lanternfish eats 2 and is 3/3") |
| `amountNow`, `relicWorth`, `cardWorth`, `cause` | a card's number as it stands now (a Vent with 3 in the fall reads "12"); a keepsake's and a card's worth to the run policy; the cause of a loss in words ("three strikes reached you unguarded") |

### 6.2 `ink` (risk)

| Member | What it does |
|---|---|
| `id`, `role` | `"ink"`, `"risk"` |
| `secondWay` | `false`: ink ends no fight |
| `writes` | `["ink"]` only, and the chassis through core's verbs: the Inked status on Maren, `loseHp` (the bill), Squirt's `dealHit` on kin |
| `tuning`, `rules` | the bill's numbers (the draw, 2 a step, the first ink given); its rule lines |
| `check` | a pack's ink keepsakes name only ink's own numbers |
| `init` | inks 0; no bill |
| `run`, `hub` | none |
| `hooks.turnStart` | lands the bill owed by `loseHp`, never below 1 health; clears "inked this round" |
| `hooks.turnEnd(payload, heard)` | reads the payload's `;ink`, and on a fight's first turn inks with or without it; counts the ink; sets the bill; adds an Inked stack; Squirt |
| `canPlay`, `cardOp` | none: Black Water and every card that reads inks are `fall`'s (6.1) |
| `enemyOp` | none |
| `beforeBlock` | a foe's strike at Maren on an inked turn: `pass` halved, rounded down |
| `draw` | one fewer while a bill is owed |
| `endTurn` | none: the payload is `fall`'s, and `ink` reads its flag |
| `value` | the bill owed (its health and a card's worth) and the next bill's price |
| `scales` | "inks this fight" |
| `counts` | Inks this fight (14.4), its bill shown on it |
| `observe` | in `mech.ink`: inks this fight, inked this round, the bill owed and the next ink's bill |
| `narrate`, `tell` | the text game's line for that view; "the ink's bill: no draw, 2 health" |
| `cause` | "the ink's bill" when a loss follows one |

### 6.3 What core lacks, and what is asked

The fight asks no change under `yard/packages/core` or `yard/packages/mechanics` (LN2057b). The asks below serve the
run and the measures. Each is one line in `run/asks.jsonl`. LN2066 decides the run's: T4 writes each in this lane, in
the smallest form that serves Pelagic, each in its own commit. The three on the measures are built on the trunk as one
optional member, `Mechanic.measures` (LN2067): `fall` declares `fellToWin` the hunter and `measures` with
`stress: "named"`, `baseWindow: "late"` and `strikesFrom` as the rules T4 writes set it. That member is not yet in
this lane's core.

| Ask | Size | Where it stands | What is lost without it |
|---|---|---|---|
| `T3-weights` (and `T3-reward-weight`, the same ask): a positive weight a pack gives each card an offer may draw. **It must reach the shop's stock and an Unknown's card for a card too** | S | T4 writes it (LN2066, first) | rewards and shops do not lean (LN2031, LN2062b, e) |
| `T3-settings` (draft-codex's): basic sources added and removed between fights as a repeatable setting, outside the finite hub offers | M | T4 writes it (LN2066, second) | free source edits loop the contract check's hub walk, and paid removal would count basics (LN2030) |
| `T3-button-screens`: `HubAt` reaches the shop and the removal screen | S | T4 writes it (LN2066, third) | the button stands on the board and the reward only (LN2062e) |
| `T3-stress-hunter`: the routes stress raises only the foes `fellToWin` names | S | built on the trunk (LN2067): `measures.stress` | kin stop dying under stress, the fall stays empty, and no eating or venting route can be read |
| `T3-routes-board-growth` (draft-2's): a base read in the same late window | S | built on the trunk (LN2067): `measures.baseWindow` | the starter's board alone clears the line, so the line cannot tell a route from a board filling up |
| `T3-wait-first-strike` (draft-2's): a waiter whose window starts when a follower could first strike | S | built on the trunk (LN2067): `measures.strikesFrom` | the wait's cost reads near nothing on turns no one could strike |
| `T3-follower-aim` (not blocking): an aim over the module's own board | M | waits for A3 (LN2066) | no card a player aims at a follower of their own; the first pool has none |

Declined: `T3-hand-kept` (LN2066): the `pocket` keyword keeps the hand. Not the mechanic's: `T3-ways` and `T3-page` are
the story's asks for the Unknowns and the map, kept apart from this pick.

### 6.4 What T4 checks first in the contract

1. That `fall` may read the chassis status `ink` puts on Maren, and whether one module may read another's count
   directly. If it may, the Inked status is only the screen's mark.
2. That `ink`'s `turnEnd` gets the payload string (X4's `end: { payload; heard }`), so the flag needs no state of
   `fall`'s.
3. That a kin's death by a card or by Squirt reaches the fall before the next thing reads it: `fall` reconciles the
   dead at its next member call. No member of `ink` runs one of `fall`'s (5), so the reconciling never runs inside
   L62's comparison.
4. That a status with behaviour `hitBonus` on the hunter carries its Grown, so a shown intent reads the real
   number, and `beforeBlock` never raises a hit.
5. That the routes reading and the contract check's hub walk pass with `measures` declared (LN2067) and the run's asks
   open, or name what stands in.
6. That `fall.cardText` replaces every card's words, so core's "Pocket." (`text/render.ts`) is never printed.

## 7. Growth systems (the gate's second part, L9)

Six, three inside a fight and three across the run. Each is a `growth` line of the plan (14.1).

| System | Where | How it grows | What it multiplies with |
|---|---|---|---|
| **Sources** | a fight | one laid a turn; each gives a mana every turn | the floor: dearer followers sooner |
| **The floor** | a fight | followers stay, up to six; each new one adds a striker or a guard every later turn | grown, Shoal: every body counts every other |
| **Grown** (the fall) | a fight | each bite is +1/+1 until the fight ends; the food comes from every death | the floor: a grown body strikes every turn; Gulp eats as it strikes |
| **The deck** | the run | a card taken after each fight, bought at the cleaners, cleaned out; the sources set by the button | every system of a fight |
| **Practice** | the run | a Rest practises a card: its practised form changes what it does (11.6) | the deck |
| **Keepsakes** | the run | one from a hard fight, a boss, a Treasure, an Unknown | each names one rule of the fall, Shoal, Vent or ink |

The kit (who comes to the whale) is the story's seventh, for the last fight only; it is not counted.

## 8. Routes

A route is a scaler and what the player arranges to feed it (L25, P1). No scaler reaches its height with any cards
beside it: the measure is four arms (alone, alone three times, with its partners, among random cards), read in
sections 15.3 and 15.6.

### 8.1 The lines

| Line (colour) | Scaler | What it counts | What the player arranges | Read in 15.6 (round 2's rules) |
|---|---|---|---|---|
| **Shoal** (Glow) | Lantern Shark | Shoal strikers | many small Shoal bodies on the floor at once, alive through the kin's blocks; Spawning Run; Dazzle to get them past | a route: 3.55 and 3.71 with partners, 1.49 and 1.53 alone three times, 1.29 and 1.33 among random cards |
| **Gorge** (Drift) | Pelican Eel | bites its Gulp followers eat | Gulp strikers (Sea Cucumber, Brittle Star, Glass Shrimp) and food made for them (Settle, Sea Lily's Tend, Grenadier's Rich, bodies it means to lose) | weak: 1.57 and 1.58 with partners against 1.54 and 1.58 for the partners alone. It no longer pays for what every deck does (alone 1.16 and 1.07; round 1's Eel 1.36) and does not yet lift its partners |
| **Vent** (Heat) | Vent Keeper | food put down by you this turn | tenders (Vent Shrimp, Tube Worms, Hairy Crab, Scale Worm), Settle, and followers lost on purpose | a route at a low height: 1.51 and 1.54 with partners, 1.34 and 1.31 with the partners and no Keeper, 0.99 and 0.97 alone |
| **Ink** (Maren's own) | Black Water | inks this fight | turns worth inking, health to pay the bills, Old Shell | not a route: 0.92 and 0.87 with partners, 1.02 and 0.94 alone (section 17, item 2) |

The pool (c common, u uncommon, r rare). A practised form is in 11.6. A card marked *new* was added in round 2 and not
played; the rest are the pool the simulation played.

| Card | Cost | P/T | Words | Rarity |
|---|---|---|---|---|
| **Starter**: Bosun | {1}{D} | 2/3 | | starter |
| Whisk | {G} | 1/2 | When Whisk joins, look at the top card of your deck; you may put it on the bottom. | starter |
| Rockfish (three) | {2} | 2/2 | | starter |
| Curl Up | {1} | trick | Your biggest follower gets +0/+3 this round. | starter |
| Nip (two) | {1} | trick | 2 damage to a foe. | starter |
| **Glow**: Lanternfish | {G} | 1/1 | Shoal. | c |
| Hatchetfish | {1}{G} | 1/2 | Shoal. | c |
| Moray | {2}{G} | 3/2 | | c |
| Firefly Squid | {1}{G} | 1/1 | Shoal. When it joins, the biggest untapped kin is Dazzled. | u |
| **Lantern Shark** | {1}{G}{G} | 2/3 | Shoal. Your other Shoal strikers get +1 power. When you have three or more Shoal strikers, a fry (1/1, Shoal) joins. | r |
| Spawning Run | {1}{G} | trick | Two fry (1/1, Shoal) join. | c |
| Dazzle | {G} | trick | The two biggest untapped kin are Dazzled. | u |
| **Drift**: Sea Cucumber | {D} | 0/3 | Gulp 3. | c |
| Grenadier | {1}{D} | 2/1 | Rich 1. | c |
| Brittle Star | {1}{D} | 1/3 | Gulp 3. | c |
| Sea Lily | {1}{D} | 0/3 | Tend 2. | c |
| Feather Star (*new*) | {1}{D} | 1/4 | When it joins, look at the top two cards of your deck; put any of them on the bottom. | c |
| **Pelican Eel** | {2}{D}{D} | 2/4 | Through. Your Gulp followers get +2/+2 for each bite, not +1/+1. | r |
| Settle | {1}{D} | trick | Put 3 into the fall. | c |
| Sinking | {D} | trick | Your smallest follower dies. Draw a card. | c |
| Gobble | {2}{D} | trick | Your biggest follower gulps up to 3 now. | u |
| What Falls | {2}{D}{D} | trick | Double the fall. | r |
| **Heat**: Scaly Snail | {1}{H} | 1/4 | Shell 1. | c |
| Vent Shrimp | {H} | 1/2 | Tend 1. | c |
| Tube Worms | {2}{H} | 0/5 | Tend 2. | u |
| **Vent Keeper** | {2}{H}{H} | 1/4 | Shell 1. At the end of your turn, Vent as much as you put down this turn. | r |
| Jet | {1}{H} | trick | 3 damage to a foe. | c |
| Spout | {1}{H} | trick | Vent 4. | c |
| Hot Plume | {2}{H}{H} | trick | Vent the whole fall. | u |
| **Bridges**: Slime Eel | {G}{D} | 1/1 | Shoal. Rich 2. | u |
| Glass Shrimp (*new*) | {G}{D} | 1/2 | Shoal. Gulp 1. | c |
| Hairy Crab | {1}{D}{H} | 2/3 | Tend 2. | u |
| Scale Worm (*new*) | {D}{H} | 1/3 | Shell 1. Tend 1. | c |
| Pyrosome (*new*) | {1}{G}{H} | 1/3 | Shoal. When it strikes with two or more other Shoal strikers, Vent 1. | u |
| Hot Light (*new*) | {G}{H} | trick | The floor glows this round. Vent 1 for each Shoal follower you have. | c |
| **Maren's own**: Feel Around | {2} | trick | Draw two cards. | c |
| Grab | {1} | trick | A kin neither acts nor blocks this round. | c |
| Change Colour | {0} | trick | Add one mana of any colour. | c |
| **Black Water** | {2} | trick | The hunter takes 3 for each ink this fight. | u |
| Jet Away | {1} | trick | Maren is Away this round. | c |
| Out of the Cloud | {2} | trick | This round your followers get +1/+0 for each ink this fight. | u |
| Long Jet | {1}{H} | trick | 2 damage to a kin, and 1 more for each ink this fight. | u |
| Pick Through (*new*) | {1} | trick | Look at the top three cards of your deck; put any of them on the bottom. If you looked at your deck already this turn, draw a card. | c |

Slime Eel cost {1}{D} in round 1 and in the simulation; it is a bridge by its cost now, as Hairy Crab is.

Every cash-in spends what it counts (bold judge): Vent takes the food it turns into damage; Gulp and Gobble eat it;
Black Water counts inks, each of which was paid for in a draw and health.

**Makers for every reader (LN2013).** Each count many cards read has makers at common. The fall is made by every death
and by Settle, Sea Lily, Grenadier, Vent Shrimp and Scale Worm (all common), and read by Sea Cucumber, Brittle Star,
Glass Shrimp and Spout (common) and five dearer cards. Shoal is made by Lanternfish, Hatchetfish, Glass Shrimp and
Spawning Run (common). Inks are made by Maren herself on any turn, and the first is given, so its three readers never
lack a maker. The deck is looked at by Whisk, Feather Star and Pick Through, and Pick Through pays for a second look
in a turn (L26).

### 8.2 What a second colour gives, and what an even mix costs (LN2059a)

| Colour | What it has that the others lack | Its bridges |
|---|---|---|
| Glow | width: cheap bodies that count each other; the glow against the dark hunters; Dazzle past a wall of kin | with Drift: Slime Eel and Glass Shrimp (Shoal bodies that feed Gorge); with Heat: Pyrosome and Hot Light (a school that vents) |
| Drift | food: Settle, Rich, Tend, and Gulp to eat it; the one card that kills your own (Sinking) | with Glow: Slime Eel and Glass Shrimp; with Heat: Hairy Crab and Scale Worm (tenders for an eater or a Keeper); Sea Lily and Settle serve Vent as they serve Gorge |
| Heat | reach: damage that needs no way past the kin (Vent, Jet); Shell | with Drift: Hairy Crab and Scale Worm; with Glow: Pyrosome and Hot Light; Long Jet reads inks |

A splash is the second colour's single-pip cards. An even mix cannot cast every scaler: each costs two pips of its own
colour, and the button's line says what is short ("Heat is 2 short of casting Hot Plume on turn 4 nine times in ten").
That neither one colour nor an even mix is best is fork F8, measured at T5.

### 8.3 Keepsakes (B1.4, L21, L28)

| Keepsake | Rarity | What it does | Serves |
|---|---|---|---|
| Glass Bottle | c | Your first follower to die each fight has +3 Rich. | the fall |
| Mussel Shell | c | +6 most health. | |
| Old Shell | u | An ink's bill takes half the health. | ink: softens |
| Squirt | u | When you ink, each kin takes 1 for each ink this fight. | ink: pays more |
| Comb of Light | u | Each fight starts with 1 in the fall for each colour among your sources. | a second colour |
| Shark Tooth | u | Your first striker each turn has Through. | |
| Hollow Stone | r | All followers gain Gulp 2. | the fall (the owner's sentence, 2026-12-21; its cost, the hunt's Eats doubled, went with its old form) |
| Warm Stone | r | Vent deals 1 more for each food. | Vent |
| Lantern Shard | r | Shoal gives +2 for each other Shoal striker. | Shoal |
| Blot | r | On an inked turn the hunt does not eat. | ink: pays more |
| Bill Chip (Broadbill's) | boss | Your first striker each fight has Through and +2/+0. | not in the simulation |
| Scrap of Glim's light | boss | Your floor glows every round. | not in the simulation |

Carmine's fight is the last and gives no keepsake (LN2042).

**The pool's size (LN340).** The simulation's runs are shown about 14 keepsakes (13.6 and 13.7 a run; 20.7 and 22.0 in
runs won; 15.6): the shops show three a visit, and the Treasures, hard fights and Unknowns more. With P in the pool, a
given keepsake is shown in 1 - (1 - 1/P)^14 of runs: 77% at round 1's ten, so a player met most of them every run.
The slice holds **20** (51%) and the full game **60** (21%), beside the bosses' own. T4 writes the slice's ten more,
each naming one rule of the fall, Shoal, Vent, ink or a colour, as these do.

### 8.4 Statuses, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| New | a follower | joining | orders: it may only guard or wait |
| Tapped | a follower or a kin | striking, eating, tending | a follower's guard, a kin's block |
| Grown N | a kin, the hunter (a follower's shows in its numbers, marked) | each bite; the hunter's Grow | power and toughness; the hunter's shown strikes; the kin's block rule |
| Dazzled | a kin, this round | Firefly Squid, Dazzle | the block rule |
| Grabbed | a kin, this round | Grab | the block rule; its act |
| Glowing | the floor, this round | a Glow source laid, a Glow card played, Hot Light, Scrap of Glim's light | a dark hunter's hidden strike; At glow |
| Inked N | Maren | each ink | Black Water, Out of the Cloud, Long Jet, Squirt; the next bill |
| Away | Maren, this round | Jet Away, Out of the Cloud practised | the next hit that reaches her in the hunt's turn; never the bill, which is no hit |

## 9. The example fight, as decided

Traced from the joined simulation under round 1's rules (the searching player; dev seed 282 of the hard fight
`a1-shark`): the blue shark, a hard fight of the Blue. The hunter has 24 health and no kin; it shows Strike 5 Through,
Eat 3, Strike 7 Through, round and round. Maren comes to it with 60 of her 80 health. Her deck is the starter with
Lanternfish, Brittle Star and Settle: eleven spells. The button's line for them reads **"7 sources: 4 Glow, 3 Drift,
for a curve of 1.5"**, with the fact "Drift is 1 short of casting Bosun on turn 2 nine times in ten." She holds 8, 4
Glow and 4 Drift, by her own overrule, and the line then reads "You hold 8 sources; the button says 7." So 19 cards.

| Turn | The hunt shows | Maren's main phase | Orders | The round |
|---|---|---|---|---|
| 1 | Strike 5 Through | draws six and one: a Glow source, three Drift sources, Lanternfish, Curl Up, Settle. Lays Glow; plays Lanternfish (new) | Lanternfish waits; **ink** (the first, given: it will cost the next draw) | the strike is halved to 2: Maren 58 |
| 2 | Strike 7 Through (its Eat found an empty fall and was skipped) | no draw (the bill). Lays Drift; plays Settle: the fall 3 | Lanternfish eats; **ink** (the second, her choice: the draw and 2 health) | Lanternfish eats 2 and is 3/3; the fall 1. The strike is halved to 3: Maren 55 |
| 3 | Strike 5 Through | the bill: no draw, Maren 53. Lays Drift; plays Curl Up: Lanternfish 3/6 this round | Lanternfish guards the strike | the strike meets toughness 6 and stops |
| 4 | Eat 3 | draws Bosun. Lays Drift; plays Bosun (new) | Lanternfish eats | Lanternfish eats the last 1 and is 4/4. The shark's Eat finds nothing |
| 5 | Strike 7 Through | draws a Rockfish, plays it (new) | Lanternfish and Bosun strike; the Rockfish guards | 6 on the shark: 18. The strike kills the Rockfish and 5 goes Through: Maren 48. The Rockfish sinks: the fall 2 |
| 6 | Strike 5 Through | draws Nip and holds it | Lanternfish strikes; Bosun guards | 4 on the shark: 14. The strike kills Bosun and 2 goes Through: Maren 46. Bosun sinks: the fall 5 |
| 7 | Eat 3 | draws Brittle Star, plays it (new) | Lanternfish strikes | 4 on the shark: 10. The shark eats 3: its strikes are 3 bigger; the fall 2 |
| 8 | Strike 10 Through | draws a Rockfish, plays it (new); plays Nip on the shark: 8 | Lanternfish and Brittle Star strike; the Rockfish guards | Brittle Star gulps 2 as it strikes and is 3/5. 4 and 3 on the shark: 1. The strike kills the Rockfish and 8 goes Through: Maren 38. The Rockfish sinks |
| 9 | Strike 5 Through | draws Nip | Lanternfish and Brittle Star strike | Brittle Star gulps 2 more. The shark falls: the hunt breaks |
Won on turn 9 at 38 health: two inks (2 health and two draws), 7 bites eaten by Maren's side, 3 by the shark. Round
2's rules change none of its turns: the searching player inked on turn 1 as the rules now do, and no rule of size,
the floor's six or the spend step comes into play. The trace as first decided bit on turn 3 and was won on turn 8 at
44; Maren's Bite is removed (3.4, 2026-12-21), and the fight takes a turn more. What the fight asked: a second ink
while the floor was nearly empty and a draw cheap; which bodies to lose so the fall holds food for the Brittle Star;
and that the food left on turn 6 fed the shark on turn 7. T4 writes this fight as one test.

## 10. The foe (LN2029): both kinds

**Built first: the hunt with shown intents.** Kept from draft-2, section 9.1 and 9.2: eight families by their marks
(flashes, threads, teeth, lure, jaws, eye, slime, legs), three bosses that act from turn 1 and ramp (LN74: Broadbill,
Auntie Glim, Carmine), and the one hidden intent, a dark hunter's strike, which a glowing floor shows (B5.23). Three
changes: a hunter's Eat (round 1's Feed) grows its strikes and heals nothing; a fight that runs long is section 3.4's; and **Carmine's
ring of four squid shows Eat 2, then Strike 3, then Wait**, round and round (draft-2's ring struck and guarded by
turns). His fight opens on the whale's 20, and with a ring that did not eat, Maren's side ate it all: he was won in 199
fights of 200 and by every run that reached him (LN74). With the ring eating first, the whale is a race, and runs that
reach him win 69.2% and 63.6% of the time and lose 38.1 and 40.3 health to him (15.6). The twenty fights the
simulation plays are the cases of 14.5.

**Designed for T5's probe: the deck foe.** Kept from draft-2, section 9.3, with draft-codex's public hand: a rival hunt
that plays followers from a deck of twelve with its own sources in it. It lays at most one source a turn as Maren does,
so its mana rises only as it draws them. Its hunter grows by eating from the fall, as a hunt's does,
and from turn 20 as any hunter does (3.4); nothing else of it grows with the turn's number. Its hand stands face up in a row along the top of the floor, above
the hunt, so the search reads nothing hidden. The player's guards are named as a posture and sent to strikes as they
come, the biggest guard to the first. Engine: core S to M, module L. The joined simulation did not play it under the
decided rules (section 15.5).

**The pick and why.** Shown intents are built: they fit today's engine with no core change, every decision stays in the
player's turn, and the hidden intent needs them. Fork F1 is T5's: the deck foe is built if its fights read a wider gap
between the searching and the greedy player with no more turns that play themselves.

## 11. Mana, the button, the lean, the pool

### 11.1 The starter (LN2004, LN77)

Fourteen cards: three Glow sources, three Drift sources, Bosun, Whisk, three Rockfish, Curl Up, two Nip. Two colours
from the first fight, so the button and the lean have something to read. Every card taken beats a starter card.
Pressed on the starter's eight spells, the button says "5 sources: 3 Glow, 2 Drift, for a curve of 1.5" and "Drift is 1
short of casting Bosun on turn 2 nine times in ten."; until she presses, the line reads "You hold 6 sources; the button
says 5."

**What lessens a larger deck's cost (LN77).** The kept hand (a card drawn early waits for its turn), the looks (Whisk,
Feather Star, Pick Through), Feel Around's draw, the clean-out at the cleaners, and the button, which sets the sources
to the spells.

### 11.2 Basic sources and the button (LN2030, LN2062e)

Between fights the player adds or removes a basic source of any colour, free (`T3-settings`).

**The button** sets how many basic sources the deck holds and of which colours, by the research's rule
(`docs/yard/pelagic/research/mana.md` 7.1; its tool `research/mana/table.py answer`):

- the count: N/60 x (19.59 + 1.90 m) - 0.28 d, solved for the deck's spells, where m is their mean cost and d the cheap
  draw and colour fixing among them, and never fewer than four;
- the colours: each colour's need is what its hardest card needs to be cast on curve nine times in ten. When the needs
  sum to the count or less, each colour gets its need and the rest is split by coloured pips. When they sum to more,
  the count stays and is split in proportion to the needs, largest remainder first;
- the line, one sentence: **"7 sources: 4 Glow, 3 Drift, for a curve of 1.5"**; when a colour gets less than its need,
  a second fact names it: "Drift is 1 short of casting Bosun on turn 2 nine times in ten.";
- beside the line, a small bar of the deck's spells by cost shows the curve (13);
- the overrule: the player moves sources by hand after pressing, and the line then reads what the deck holds against
  the button's answer ("You hold 9 sources; the button says 11.").

**Why the research's rule (round 2).** Round 1 gave every colour its whole need, so the count rose above the fit and
the line could never say a colour was short: what an even mix costs in the mana base (LN2059a) was never shown. The
research keeps the fit's count, since a source added is a spell not drawn, and names the colour it leaves short. The
simulation played both: runs 23.5% and 28.0% with the research's rule alone, against 21.5% and 18.5% (15.6).

**The button's class, built whole.** The game does a mana base's arithmetic wherever the deck changes, and says why in
one line: on the Gang page, after a reward is taken, in the shop after a buy, at a removal, after an Unknown gives or
takes a card. On each of those screens the line is shown, and the button beside it when the deck differs from its
answer (`T3-button-screens`). **Where it stops:** it never presses itself; it never adds, removes or counts as basic a
source beyond the basic ones (it counts them as sources of their colours); it never changes a card that is not a basic
source; it says nothing inside a fight; it does not say which card to take.

### 11.3 Offers lean to held colours (LN2031, LN2059a, LN2062b, e)

Each card an offer may draw gets a weight from the deck's sources: 3 when they hold all of its colours, 2 when they
hold some or the card is colourless, 1 when they hold none. Never 0. The numbers are the tuning's and are stated on
the reward screen's help.

**The lean's class, built whole.** Every offer of cards leans: a fight's reward of three, the shop's stock, the cards an
Unknown offers for a card given up, a boss's rare offer. **The shop leans by its own weight**: 2, 2 and 1, gentler than
a reward, and one of its cards is always of a colour the deck lacks, so a second colour can be bought. **Where it
stops:** keepsakes have no colour and do not lean; the starter and the story's fixed gifts (the den, the kit) are not
rolled; the shop's one card of a missing colour leans the other way on purpose.

**An Unknown never hands over a card free (LN2015).** A card comes only for a card given up (*Leave one, take one*,
*Swap tricks*), or once in the run at the cleaners' price (*Lanternfish*), as the story's ways say
(`docs/yard/pelagic/story/synthesis.md` 7.5). That exchange is the Unknown's offer that leans.

**Heat before Act 3 (LN2041).** Heat cards are in every act's offers from the first, at weight 1 while the deck holds
no Heat; the shop's missing-colour card and the bridges (Hairy Crab, Scale Worm, Pyrosome, Hot Light) carry it in.
Only Heat's foes and look belong to the Bottom. Whether a run can turn to Heat in time is not shown yet (section 17,
item 3).

### 11.4 The pool's size (LN2062a)

| | A colour | Bridges | Maren's own | Sum, beside the starter and basics |
|---|---|---|---|---|
| The slice (what is played at the first stop) | 14: eight followers, four tricks, two sources beyond the basic | 6: two a pair of colours | 8 | 56 |
| The full game | 28: sixteen followers, eight tricks, four sources | 9: three a pair | 12 | 105 |

**Why 14.** A colour's slice must hold, with none doing two jobs: a follower at each cost from 1 to 4 twice over, so a
reward is a choice and not the only body at that cost (8); a maker and a reader of its count among them and a scaler
(Lantern Shark, Pelican Eel, Vent Keeper) with a second payoff beside it; four tricks, one each of an answer, a maker,
a payoff and a draw or fix; two sources beyond the basic. Fewer, and a line's partners are too few to find in a run:
the simulation's pool has 7 to 10 a colour, and its wins ride two lines only. **Why 28.** Twice the slice: each line
then has two scalers, so two runs in one colour differ, and each cost holds a choice at each rarity. The rarity split
is 4 common, 2 uncommon and 1 rare in every seven. The harness's target for content is `content.counts`; if it asks
more, each cell rises in these proportions. Keepsakes: 20 in the slice and 60 in the full game (8.3).

**T4 builds the slice whole (LN2063a).** 8.1 names 38 of its 56: Glow 7, Drift 10, Heat 7, the six bridges and Maren's
eight. T4 writes the other 18 to the shape above (Glow 7, Drift 4, Heat 7, of them the three sources below), each name
checked against Magic's titles and each line read against LN534 and LN494.

**Sources beyond the basic ones.** Never better than a basic one outright: each comes in rested or does a small thing
once. Three seams, one a pair of colours (a source of either colour; it gives nothing the turn it is laid), and one a
colour that touches the mechanic: Reef Edge (Glow; the floor glows the round after it is laid), Drop-off (Drift; when
laid, put 1 into the fall), Hot Seep (Heat; when laid, Vent 1). They come from offers, not from the Gang page. None was
played in the simulation.

### 11.5 The shop and catch (LN2062b, c)

**The shop (the cleaners)** holds more than a reward and other cards: seven cards (five coloured by the shop's lean,
one of a colour the deck lacks, one of Maren's own), three keepsakes, and one clean-out, whose price rises each time it
is bought. She may back out of a clean-out with no card removed and nothing paid (LN2063d).

**Catch comes in ranges** and follows Slay the Spire's economy in proportion for now. A run starts with 60, as the
simulation played. A fight pays 10 to 20, a hard fight 25 to 35, a boss 95 to 105. The clean-out costs 75 and 25 more
each time. A common card costs 45 to 55, an uncommon 68 to 82, a rare 135 to 165; a keepsake 143 to 157, 238 to 262 or
285 to 315 by its rarity. These are Slay the Spire's from memory (LN2062c). The seat that sets the numbers verifies
each on that game's wiki (LN2063e); this stage did not.

### 11.6 Practice: an upgrade changes what a card does (LN2062d)

A practised card gains a clause or changes when it can be played. No practised form is one number raised, and none
turns a defence into a second offence while the defence still holds (LN141).

| Card | Practised |
|---|---|
| Rockfish | It joins ready: it may strike or eat the turn it joins. |
| Whisk | It looks again each time it eats. |
| Curl Up | And if that follower lives through the hunt's turn, it gulps up to 1. |
| Nip | A foe it kills has +1 Rich. |
| Lanternfish | When it dies, a fry joins. |
| Sea Cucumber | When it dies, what it ate this fight goes back into the fall. |
| Settle | And your biggest follower gulps up to 1 now. |
| Lantern Shark | When it joins, a fry joins. |
| Pelican Eel | Gulp 2: its own bites are doubled too. |
| Vent Keeper | It may vent before your strikes. |
| Black Water | It counts the ink you choose this turn. |
| Jet Away | And when Away stops a hit, Maren draws a card. |

Round 1's Jet Away ("the next two hits"), Lantern Shark ("when two or more strike") and Whisk ("the top two") raised one
number; round 1's Lanternfish (guards and still counts as a striker) and Sea Cucumber (gulps as it guards) paid a
defence twice. The simulation played a practised card as one number raised, so none of these is measured (section 17,
item 5). The measure is LN530's: where an upgrade is offered, it is chosen over a new card in a share of choices (fork
F10).

## 12. Between fights, in brief

Kept from draft-2, section 11, with these changes:

- **Maren's health** is 80 at the run's start, as the simulation played. At each act's seam she heals to nine tenths of
  it.
- **The map** (11.1): as written. Catch and prices are 11.5's ranges here; the run starts with 60 catch.
- **The Unknowns** (11.2; LN2043): twelve across the run, five, four and three by act; **a page holds at most two**, so
  Act 3's three are still drawn. Each way shows its cost and gain on its button; a price in health never ends the run.
  None hands over a card free (11.3).
- **The deeds** (11.3; LN2042): **Bring everyone through**: its line reads "Win with Bosun and Whisk both on the floor":
  the gang's own two, since a game of trades cannot ask that nobody die. **Don't get touched**: no hit reaches Maren;
  an inked strike halved to 0 is no hit, and the ink's bill is no hit. **Win in a crowd**: three followers or more on
  her side at the win, read only in the Blue Shark's fight, where the story places it. Waiting earns nothing by it: a
  plain deck already stands three at the win in half its fights (the r1 referee's probe G), and a turn spent waiting
  is a turn of the hunt's strikes, and a fight held to turn 20 grows them (L76). The simulation paid no deed but Bring everyone through.
- **The kit** (11.4): as written, as followers on Maren's side when Carmine's fight opens, up to the floor's six; the
  rest join as places open, in the kit's order. The squid fed in Act 2 comes 3/3 where the one from Act 3 comes 1/1.
- **The whale**: Carmine's fight opens with 20 in the fall, and his ring of squid shows Eat 2 first (section 10).
- **Maren's arms** are no longer a count of the fight. They are her hand's limit: eight, and seven from Act 3.

## 13. Terms (LN2011, LN2046)

Each rule word is a term in the wiki data with a popout line (`id`, `name`, `kind`, `short`, `page`, `rules`, `makes`,
`reads`), in `yard/games/pelagic/wiki/terms.ts`. A kind is the kit's: status, keyword, symbol or term. The intents and
their marks are symbols; the orders are terms; a word that is both an intent and an order has a row for each.

| Term | Kind | The popout's one sentence |
|---|---|---|
| The fall | term | What died this fight, sunk to the floor as food for whoever eats first. |
| Eat (order) | term | This follower taps and eats up to 2 from the fall as the round resolves, before anything dies this round; eaters eat in the order they joined. |
| strike (order) | term | This follower strikes the hunter as the round resolves; a kin may block it. |
| guard (order) | term | This follower stands before one strike the hunt showed: it takes that strike's damage in the hunt's turn and deals its power back to a kin, never to the hunter. |
| tend (order) | term | A follower with Tend taps and puts its Tend into the fall after the strikes. |
| wait (order) | term | This follower does nothing this round. |
| Strike N (intent) | symbol | The hunter or this kin strikes Maren for N in the hunt's turn; a guard may stand before it. |
| Wait (intent) | symbol | This kin stays back in the hunt's turn, so it is untapped in your next turn and can block. |
| Eat N (intent) | symbol | In the hunt's turn it eats up to N from the fall: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite. |
| Call | symbol | The hunter brings one more kin in the hunt's turn; at most six stand. |
| Grow N | symbol | The hunter's strikes grow by N for the rest of the fight; its Grown shows it. |
| Beckon | symbol | If nobody guards this strike, it pulls your smallest free follower in front of it. |
| Gape | symbol | A guard this strike can kill is swallowed whole and leaves nothing in the fall. |
| Twice | symbol | It strikes two times. |
| At glow | symbol | It strikes only if the floor is Glowing this round. |
| Dark | symbol | A dark hunter's strike shows no number until the floor glows. |
| Grown | status | How much this one has eaten this fight, and for the hunter its Grow too: that much bigger till the fight ends. On a follower it shows in its numbers, marked. |
| Gulp N | keyword | Eats up to N from the fall as it strikes, before any kin blocks, and does not tap for it. A card that says a follower gulps has it eat that much now without tapping. |
| Rich N | keyword | Leaves N more in the fall when it dies. |
| Tend N | keyword | It may take the tend order: it taps and puts N in the fall. |
| Vent N | keyword | Take up to N from the fall; the hunter takes 4 for each. |
| Shoal | keyword | When it strikes, +1 power for each other Shoal striker. |
| Through | keyword | What its blocker or guard does not stop goes on: to the hunter, or for a foe's strike, to Maren. |
| Shell N | keyword | Takes N less from each strike. |
| stings | keyword | Any damage it deals a follower kills it. |
| Dazzled | status | This kin cannot block this round. |
| Grabbed | status | This kin neither acts nor blocks this round. |
| Glowing | status | The floor glows this round, made so by a Glow source laid, a Glow card played or Hot Light: dark hunters show their strikes, and an At glow strike lands. |
| Away | status | The next hit that reaches Maren this round is stopped. |
| New | status | Joined this turn: it may guard or wait, and cannot strike, eat or tend. |
| Tapped | status | It struck, ate or tended, so it cannot block or guard until it untaps. |
| Ink | term | Maren's cloud: strikes that reach her this round are halved, and the bill comes at her next turn's start. The first ink of a fight is given. |
| Inked | status | How many times Maren has inked this fight: her own cards count it, and so does the next bill. |
| The bill | term | At her next turn's start Maren draws no card and loses 2 health for each ink before this one; it is not a hit. |
| Put down this turn | term | What your side put into the fall this turn: your followers that died, Tend, and cards; the Vent Keeper vents that much. |
| Size | term | Power plus toughness now. Biggest and smallest mean by size; a tie goes to the one that joined first, or for kin to the leftmost. |
| Round | term | Maren's turn and the hunt's turn after it; a card that lasts this round lasts until her next turn starts. |
| follower | term | A creature on Maren's side: it stays on the floor and takes one order a round. |
| trick | term | A card played in her turn and then spent. |
| source | term | A card laid on the floor, one a turn; it gives one mana of its colour each turn. |
| mana | term | What sources give, one a source each turn, by colour; it pays costs, and what is not spent is gone at the turn's end. |
| Glow | term | The colour of the shallows: small Shoal bodies, and the glow; a Glow source makes the floor glow the round it is laid. |
| Drift | term | The colour of the slope: food made and eaten. |
| Heat | term | The colour of the vents: damage that needs no way past the kin. |
| floor | term | Where the fight stands: six followers a side at most, the fall between them. |
| foe | term | The hunter or one of its kin. |
| hunter | term | The hunt's life: when its health is gone, the hunt breaks and the kin flee. |
| kin | term | The hunter's small creatures: they block your strikers by the shown rule and act by their intents. |
| join | term | Come onto the floor; a follower that joins is new. |
| fry | term | A 1/1 Shoal follower a card makes; it has no card of its own. |
| free | term | Untapped and set to guard nothing: Beckon pulls the smallest free follower. |
| spent pile | term | Where played tricks, spent cards and dead followers' cards go; an empty deck takes it back, shuffled. |
| The hand's limit | term | Eight cards, seven from Act 3: above it, the extra are spent at the turn's end, the ones you pick and then the newest. A draw draws nothing while ten are in the hand. |
| Dealt again | term | An opening six with no source, or nothing but sources, goes back and six more come, once, free. |
| Practised | term | A card practised at a Rest does something more, said on its card. |
| catch | term | The run's money: fights pay it, and the cleaners take it. |
| keepsake | term | A thing Maren keeps for the run; each changes one rule. |
| the cleaners | term | The shop: cards, keepsakes and a clean-out, for catch. |
| clean-out | term | At the cleaners, a card taken out of the deck; its price rises each time, and she may back out with nothing paid. |
| deeds | term | A fight's own aims beside the win; a deed done pays more when the fight ends. |
| Gang page | term | Between fights: add or remove basic sources, and press the button. |
| button | term | It sets the deck's basic sources to its spells and says why in one line. |
| curve | term | The mean cost of the deck's spells; the bar beside the button's line shows them by cost. |
| Rest | term | A stop on the map: heal, or practise a card. |
| Treasure | term | A stop on the map with a keepsake to take. |
| Unknown | term | A stop on the map whose ways each show their cost and gain; none hands over a card free. |
| kit | term | Those who come to the whale: they stand as followers on Maren's side when Carmine's fight opens. |

**Kept unnamed for players to find (LN238).** That a chump block feeds next round's Gulp. That killing a kin that shows
Eat starves the hunt. That the giant squid's fight is played dark. A first ink is given, not found.

**Words kept away from Magic's.** No term uses Food, Devour, Scavenge, Trample, Flash, Reach or Lure. Round 2's
looker checked every title of the pool against Magic's card list (`docs/yard/pelagic/research/titles/magic-cards.json`,
34,015 titles): none matches. Round 2's new names (Feather Star, Pick Through, Glass Shrimp, Scale Worm, Pyrosome, Hot
Light) and the word Glowing were checked the same way: none matches.

## 14. The plan (T4 writes this as `yard/games/pelagic/bible/plan.ts`)

### 14.1 Modules, growth, archetypes, hub

- `mechanics`: `{ defining: "fall", risk: "ink" }`.
- `growth`: sources (one laid a turn), the floor (followers that stay), grown (bites eaten from the fall), the deck
  (cards taken, bought and cleaned out; sources set by the button), practice (a practised card does something more),
  keepsakes.
- `archetypes`: `["shoal", "gorge", "vent", "ink"]`. Ink is listed as the fourth line and is not yet a route (8.1).
- `hub`: `["the Gang page"]`: basic sources added and removed, and the button. The Rest, the cleaners, the Treasure and
  the Unknowns are stops.
- Core mechanics (`plan.core`): `mana`, `the fall`, `ink`. Each count of 14.4 names its own (`CountDef.mechanic`).
- The risk resource: inks this fight, billed in draws and health.
- The routes and their scalers are 8.1; the statuses, 8.4.
- `leans`: reward 3, 2, 1; shop 2, 2, 1 (11.3). `kept`: the hand, to eight, then seven.

### 14.2 The promises, each with the test that proves it

| # | Promise | T4's test |
|---|---|---|
| 1 | One source a turn is laid from the hand; each source gives one mana of its colour every turn; unspent mana is gone at the turn's end. | lay two in a turn: the second is refused with its reason; mana over three turns of the example fight |
| 2 | A cost's coloured part is paid only by that colour, and a card that cannot be played says which colour is short. | Hot Plume with two Drift and two Heat sources, and with four Drift |
| 3 | The hand is kept between turns; above eight cards (seven from Act 3) the extra are spent at the turn's end, in a spend step after End turn, the ones Maren picks and then the newest; a draw draws nothing while ten cards are in the hand. | the example fight's turns 6 to 8 (Nip held); a hand of ten at a turn's end in Act 1 (the two newest spent) and in Act 3 (three); the same with two cards named in `;spend:`; no spend step at or under the limit; Feel Around played from a hand of nine draws one |
| 4 | A follower stays on the floor, six at most a side. The turn it joins it may guard or wait and cannot strike, eat or tend. | each order named for a new follower; `problem` in words; a seventh follower refused; a fry at a full floor does not join |
| 5 | Each ready follower takes one order a turn; a follower not named waits. | every payload `menu` and `grow` give on the example fight's turns passes `problem`; a follower named twice is refused |
| 6 | Whatever dies in a fight, on either side, puts its printed toughness, at most 3, into the fall, and Rich N more; a body swallowed by Gape leaves nothing. | a Rockfish, Bosun, a 1/5 isopod, a Grenadier and a kin each killed; a guard swallowed |
| 7 | Eating taps a follower and takes up to 2; eaters eat in the order they joined; each bite is +1/+1 until the fight ends; Gulp N eats as it strikes, before any kin blocks, without tapping. | the example fight's turns 2, 4 and 8; two eaters on a fall of 3; an Eat on a fall empty at 6a refused with its reason |
| 8 | The hunt eats after you: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite, a Grow adds to the hunter's Grown, and nothing heals in a fight. | the example fight's turns 4 and 7; a Grow shown in Grown; a scan of the pack for a heal inside a fight |
| 9 | A kin that struck or ate is tapped and cannot block; an untapped one blocks by the rule on the screen, whatever it shows; and the blocks drawn before the turn ends are the blocks that happen. | `endTurnPlan` on every listed payload of twenty planted floors, held to what the round then does |
| 10 | A guard takes the strike it was set against; several may meet one strike, smallest first by size; Through carries the rest to Maren; a guard deals its power back to a kin and never to the hunter. | two guards on one strike; a Through strike of 7 on a 2/2; a guard on the hunter's strike leaves its health as it was |
| 11 | Damage on followers and kin wears off before your next turn; the hunter's wounds stay. | a kin hurt and not killed is whole next turn; the hunter is not |
| 12 | The hunter at 0 wins the fight and its kin flee, whatever wounded it; an empty deck takes the spent pile, never a source on the floor, and never loses. | a hunter felled behind three kin by a strike, by Black Water and by Nip; a fight run past the deck's end with sources laid |
| 13 | A fight that runs long: from turn 20 the hunter Grows 1 as each of Maren's turns starts, shown in its Grown and in every strike it shows; a fight played to win ends before then, and a wall that held it breaks. (Bold's place, 2026-12-21: 3.4.) | a guard that holds the hunter's strike from turn 1 and nothing striking: the hunter's Grown and shown strike each turn, and the turn the fight ends; a fresh guard stops a strike that shows no Through before, on and after the tuning's turn; with no such rule, the same wall holds to turn 40 |
| 14 | A keyword a keepsake or a card gives is that keyword, read wherever the keyword is read: Hollow Stone gives every follower Gulp 2, and one with a larger Gulp keeps the larger; Picked Bones gives each +1 Rich and Glass Bottle the first to die +3, added to the Rich it has; a card that eats now without resting says it gulps, and Jawbone feeds that gulp as it feeds a strike's. (The Bite's place, 2026-12-21.) | a Rockfish and a Brittle Star striking under the Stone; the Stone with Jawbone and with the Pelican Eel; Gobble and Curl Up practised with Jawbone; a Slime Eel dying under Picked Bones |
| 15 | Ink: once a turn, the first of each fight given as turn 1 ends; every strike that reaches Maren in that hunt's turn is halved, rounded down, and the screen shows the halved numbers first. | the example fight's turns 1 and 2; turn 1 inked with no flag; `endTurnPlan` with and without the flag |
| 16 | The nth ink of a fight costs the next turn's draw and 2 x (n - 1) health by `loseHp`, never below 1 health, shown on its button; an ink is refused when her health less the halved shown strikes would not stay above its bill. | three inks in a row; the third refused at 7 health under a shown strike of 6; the bill meets no guard and no Away, and keeps Don't get touched |
| 17 | Ink changes nothing of the fall and runs no member of it: it bills only through the draw, `loseHp` and a status on Maren. | an ink every turn for ten turns with Away held, `fall`'s state compared before and after each `ink` member; a planted `ink` that lands the bill as a hit while Away is held is stopped by the engine's L62 comparison, as `mechanic-contract.test.ts` plays on core |
| 18 | The fall, every grown body and the inks are gone when the fight ends, and nothing pays for a fight's length. | all four after a won fight; the reward of a fight won on turn 5 and on turn 25 |
| 19 | The fight opens on six cards and a draw on turn one; six with no source, or nothing but sources, are dealt again once, free, and the screen says so. | planted decks for each case; a second bad six is kept |
| 20 | The button sets the count and colours of basic sources from the deck's spells by the research's rule and says its answer in one line, naming a colour it leaves short; a change by hand stands, and the line then reads what is held against the answer. It is offered wherever the deck changes. | the starter's line ("5 sources: 3 Glow, 2 Drift, for a curve of 1.5"); the example deck's ("7 sources: 4 Glow, 3 Drift, for a curve of 1.5", and "Drift is 1 short of casting Bosun on turn 2 nine times in ten."), each held to `table.py answer`; the line after a hand edit; its presence on each screen of 11.2 |
| 21 | Every offer of cards leans to the deck's colours by its stated weight and never to nothing; the shop always shows one card of a colour the deck lacks; an Unknown gives a card only for a card given up or at the cleaners' price. | the share of each weight over many keyed offers against 3, 2, 1 and 2, 2, 1; a card of weight 1 appears; the shop's missing colour; every Unknown way that gives a card takes one or catch |
| 22 | Vent takes food from the fall and the hunter takes 4 for each; the Vent Keeper vents only what your side put down this turn. | Spout on a fall of 2 and of 6; a Keeper with food the hunt's dead left |
| 23 | Shoal: +1 power for each other Shoal striker. | three Lanternfish striking; one of them guarding |
| 24 | A dark hunter's strike shows its number once the floor glows this round; nothing else is hidden. | the dragonfish before and after a Glow source is laid |
| 25 | Every state the hunt can drive the floor into has an answer the player holds: a wall of kin, strikers that kill the kin and cards that wound past them; a full fall under an Eat, eating first; an empty floor, ink. | each played out by the searching player: a wall of six kin against Morays and against Rockfish with Nip; a full fall; an empty floor |
| 26 | No card of the first pool aims at one of Maren's followers: a card that helps one says on its face which it picks, by size. | a scan of the pack's aims; Curl Up with two followers of equal size picks the first to join |
| 27 | A practised card does something its plain form does not. | each row of 11.6 as an example; a scan for a practised form that differs by one number only (`mechanic-words.test.ts` reads 11.6 so) |
| 28 | Every Pelagic card carries `pocket`, and the hand is kept by it alone, with no keepsake. | `fall.check` on a card without it; a hand kept over a turn's end in a run holding no keepsake |
| 29 | A laid source's card stands in the exhausted pile while the source is on the floor, and `standing` names it. | a fight run past the deck's end: no laid source is drawn again; the exhausted count the screen shows leaves them out |
| 30 | The floor holds six followers a side, in two rows; the kit fills it to six and the rest join as places open. | Carmine's fight opened with a kit of nine; a follower dies and the next of the kit joins |

### 14.3 The forks, each with its measure and direction

T4 builds each fork's first arm as the default and the other arm behind a tuning switch. T5 runs them.

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| F1 `foe` (LN2029) | the hunt with shown intents | the deck foe with a public hand (section 10) | the searching player's lead over the greedy one in fights, and the share of turns that differ from the proposed orders: the deck foe is built if both are higher with it |
| F2 `ink-bill` | the draw and 2 x (n - 1) health; the first ink of each fight given | the draw alone; or 3 health a step; or the first ink chosen | inks a fight by the searching player between one a fight and one a turn; a second ink in some fights and not most; forbidding ink costs runs |
| F3 `bold` | dropped with Bold (2026-12-21, 3.4) | | |
| F4 `hunter-feed` | its strikes grow 1 a bite | it heals 3 a bite (draft-2) | turns a fight and fights at the turn cap: no higher with the built arm |
| F5 `eel` | your Gulp followers get +2/+2 a bite | round 1's: every bite of its other followers doubled; or +1/+1 on the Eel for each food your side puts down | Gorge with partners over the same partners without the Eel: higher is the arm to keep; alone, the Eel reads no higher than Shoal's and Vent's scalers alone (LN297) |
| F6 `vent-pay` | 4 a food | 2 a food | Vent with its partners over the same partners without the Keeper: above 1 |
| F7 `ink-line` | Black Water as a one-shot | lasting: each inked turn the hunter takes 2 for each ink this fight, **only while a follower of yours struck this turn** | Ink with partners over Ink alone: above 1, and alone under `routes.line`. Lasting with no condition read 2.8 alone and is refused (15.3) |
| F8 `colours` (LN2059a) | weights 3, 2, 1; scalers at two pips | weights 4, 2, 1; or scalers at one pip | win rates of a one-colour, a splash and an even deck on Hard under the strong policy: the splash highest |
| F9 `stacking` (L26) | three looks in the pool: Whisk, Feather Star, and Pick Through, which draws when a second look comes in a turn | Whisk's look alone | health saved by a deck with two looks against one: the second look saves more than the first |
| F10 `practice` (LN2062d) | the forms of 11.6 | each card's one number raised | where an upgrade and a new card are both offered, the share that takes the upgrade: higher with the built arm, and not near none |
| F11 `opening` | six cards, limit eight, a draw on turn one | seven and seven; or no draw on turn one | turns with nothing to play in the first three, and fights lost with sources unlaid: lower with the built arm |
| F12 `shop-lean` (LN2062b) | 2, 2, 1 and one card of a missing colour | the reward's 3, 2, 1 and no fixed card | the share of runs that end with a second colour's sources, and with Heat: higher with the built arm |
| F13 `bite-price` (LN319) | dropped with Maren's Bite (2026-12-21, 3.4) | | |
| F14 `keeps-place` (LN139, LN141) | Lantern Shard as written (Hollow Stone's cost was this fork's too, and is gone: 8.3, 2026-12-21) | Lantern Shard off | LN139: what Hollow Stone and Lantern Shard add to a run's wins, against a card offer's; LN141: the share of a fight's damage dealt by guards, no higher with them held |

### 14.4 Every count the screen keeps

Each is a `CountDef` of its module. `raisedBy`, `loweredBy` and `does` are its claims, in core's values (`CountSource`,
`CountMove`, `CountGate`). Maren's health, the hunter's health and Block are the chassis's. A follower is no foe, so a
follower's grown is no count: it shows in the follower's numbers, the grown part marked (3.1).

| Count (module) | `id` | `on` | `mechanic` | Says | Raised by | Lowered by | Does: `move` at `gate` | `empties` | The decision only it asks |
|---|---|---|---|---|---|---|---|---|---|
| **Mana** (`fall`), drawn as the sources' marks by colour | `mana` | `fight` | `mana` | "Each source gives me one of its colour a turn; what I don't spend is gone." | `turn` (each source at her turn's start); `card` (Change Colour) | `card` (paying a cost); `turn` (emptied at the turn's end) | `play` at `card` | `turn-end` | which cards this turn, and which source to lay |
| **The fall** (`fall`) | `fall` | `fight` | `the fall` | "What died sinks here; whoever eats first grows." | `turn` (deaths in the strikes and the hunt's turn; Tend); `card` (Settle, What Falls, a card's kill) | `turn` (Eat, Gulp, the hunt's Eat); `card` (Vent, Gobble) | `hurts` at `turn-end` (eaters' strikes, the Keeper); `hurts` at `card` (Spout, Hot Plume); `count` at `foes` (the hunt's Eat feeds Grown) | none | eat it, burn it, or leave it to the hunt |
| **Grown** (`fall`, on the kin and the hunter) | `grown` | `foe` | `the fall` | "What it ate, and the hunter's Grow, make it that much bigger till the fight ends." | `turn` (each bite in the hunt's turn; a Grow) | none | `costs` at `foes` (its strikes); `keeps` at `turn-end` (a kin's toughness against strikes) | none | which kin to kill before it eats, and what food to leave |
| **Put down by you this turn** (`fall`) | `put-down` | `fight` | `the fall` | "What my side put into the fall this turn, my dead and my food: the Keeper vents that much." | `turn` (her followers that died in the strikes; Tend); `card` (Settle, What Falls, Sinking) | none | `hurts` at `turn-end` (the Vent Keeper); drawn on the Keeper, not as a standing gauge | `turn-end` | which of mine to lose or rest for the Keeper |
| **Inks this fight** (`ink`), its bill shown on it | `inks` | `fight` | `ink` | "Each ink halves this round's strikes; the next one costs a draw and more blood." | `turn` (the ink at her turn's end; the first given) | none | `costs` at `turn-start` (the bill, set from the count when it lands); `hurts` at `card` (Black Water, Long Jet, Out of the Cloud) | none | whether this round's strikes are worth my next draw |

Two counts never do one job (LN174). The fall is shared and asks who gets it and in what form. Grown belongs to one body;
on the hunter it holds what it ate and its Grow (F6), one more a turn from turn 20 (3.4), so the shown strike is
printed plus Grown. Inks is a price Maren chooses; her health is the stake. Mana is shown once: the sources'
marks by colour are the count (S10). No count ticks by the turn (all three judges): each is raised by a deed. No count
pays only at a far number: the first bite, the first ink and the first food vented each pay. The hand's limit is shown
beside the hand and is not a count: nothing reads it.

### 14.5 What a check counts

The probe pack T4 writes is the slice whole (LN2063a). The target is `content.counts` in `yard/harness/targets.ts`.

| Count | In T4's pack |
|---|---|
| cards | the slice's 56 (11.4: 38 in 8.1, 18 T4 writes), beside 5 starter kinds, 3 basic sources and the fry token. The simulation played 32 of them (15.5) |
| keepsakes | 22: the slice's 20 (8.3's ten and ten T4 writes) and the two boss keepsakes |
| enemies | 26 kinds: 20 hunters (17 of the fights below and the three bosses) and 6 kinds of kin (squid, thread, small light, drawn fish, hagfish, isopod) |
| encounters | 20: three plain fights an act (9), hard fights 3, 3 and 2 (8), Broadbill, Auntie Glim, Carmine |
| statuses | 9 (8.4) |
| growth systems | 6 |
| routes | 4 lines, of which 3 are claimed as routes (8.1) |
| promises | 30 |
| forks | 14 |
| counts on the screen | 6, beside the chassis's health and Block |

### 14.6 `scalesSaid`: how a card's words say each count

| The count `scales` names | The words on a card |
|---|---|
| `the fall` | "Vent the whole fall", "double the fall" |
| `food taken from the fall` | "Vent N", "Gulp N", "gulps up to N" |
| `put down by you this turn` | "as much as you put down this turn" |
| `bites your Gulp followers eat` | "your Gulp followers get +2/+2 for each bite" |
| `Shoal followers striking` | "Shoal", "Shoal strikers" (one wording for the Shoal followers striking this turn; the owner, 2026-12-21) |
| `Shoal followers` | "for each Shoal follower you have" |
| `inks this fight` | "for each ink this fight" |

Eleven cards state a count: Lantern Shark, Pelican Eel, Vent Keeper, Hot Plume, What Falls, Spout, Black Water, Out of
the Cloud, Long Jet, Pyrosome and Hot Light, and every Shoal follower by its keyword. A card that puts a fixed 3 into
the fall grows with nothing and states nothing.

### 14.7 What T4 builds first

1. `fall` with promises 1 to 12 and 28 to 30 and the starter: sources, mana, followers on the module's board, the
   payload, the round's order, the kin's block rule, sinking, eating, the hunt's Eat.
2. Section 9's fight as one test, turn by turn.
3. `ink` (promises 15 to 17) with the L62 test, and 6.4's six checks.
4. A fight that runs long and the keywords a keepsake gives (promises 13, 14, 25), with the never-striking player as a
   test that no fight reaches the turn cap.
5. The three acts' hunts and bosses (promises 9, 10, 24), kin as chassis foes, Carmine's eating ring.
6. The slice's pool whole: 56 cards (11.4; LN2063a) and 20 keepsakes (8.3); `scales`, `counts`, `cardText`,
   `observe`, `value`; the terms of section 13.
7. The Gang page and the button (promises 19, 20), the lean (21), the asks of 6.3 as LN2066 orders them; where an ask
   is open, T4 says what stood in.
8. `bible/plan.ts` from this section, the forks as `bible/forks.json`, the practised forms (promise 27), and `measures`
   as LN2067 says.

## 15. The joined simulation

**Read as history (2026-12-21).** Every reading in this section was taken under Bold and Maren's Bite, both since
removed (3.4); the engine's own readings of the game without them are in the rules unit's report
(`hd-scratch/pelagic-play/rules.md`).

A throwaway simulation in the r1 synthesis seat's scratch folder: draft-2's fight and run (its map, rewards leaning 3,
2, 1, Rest, cleaners, keepsakes), with the rules changed to this document's. It is not the engine and no harness check
read it. Seeds are its own dev and confirm pools; no frozen seed was read. Every cell is 200 runs or 200 fights;
intervals are 95%. Three players: random, greedy (one-step best) and searching (draft-2's beam over orders, with ink
and the Bite off and on).

Sections 15.1 to 15.5 read round 1's rules: its button, its Eel, its Carmine, a Bite at a flat 2 and a first ink
chosen. Section 15.6 reads round 2's mends in a copy of the same simulation.

**What changed against draft-2's simulation.** The arms are gone. Ink is a flag of the turn's end with its rising
bill. Maren's Bite. The hunter's Eat grows its strikes and heals nothing. A guard deals nothing back to the hunter.
Bold as 3.4. Vent pays 4. The Keeper vents what Maren's side put down that turn; Hot Plume vents the whole fall.
Maren's cards read inks. A two-colour starter.

### 15.1 Whole runs (J1)

| Player | dev: runs won | confirm: runs won | Fights won a run | Inks a fight | Second inks a fight | Third or later a fight | Bill, health a fight | Bites a fight |
|---|---|---|---|---|---|---|---|---|
| random | 0.0% [0.0, 1.9] | 0.0% [0.0, 1.9] | 0.7 | 2.1, 2.0 | 0.6 | 0.7, 0.6 | 3.9, 3.6 | 1.0 |
| greedy | 0.0% [0.0, 1.9] | 0.0% [0.0, 1.9] | 6.9, 6.3 | 0.7 | 0.3 | 0.0 | 0.5 | 0.0 |
| searching | 21.5% [16.4, 27.7] | 18.5% [13.7, 24.5] | 15.0, 14.8 | 1.5 | 0.4 | 0.2 | 1.2, 1.1 | 1.0 |

The searching player's damage by channel: strikes at printed power 41%, strikes from grown power 30%, Shoal 4%, tricks
13%, guards back on kin 8%, Vent 1%, ink's readers 3%. Its wins ride Gorge (28 and 24) and Shoal (15 and 13). No win
rides Vent or Ink. No run fight reached the turn cap (0 of 3,155 and 0 of 3,123).

### 15.2 Each part removed (J2; the searching player)

| Runs | dev: won | confirm: won |
|---|---|---|
| as decided in round 1 | 21.5% [16.4, 27.7] | 18.5% [13.7, 24.5] |
| eating forbidden | 1.5% [0.5, 4.3] | 0.5% [0.1, 2.8] |
| the fall empty | 1.0% [0.3, 3.6] | 1.5% [0.5, 4.3] |
| ink forbidden | 13.5% [9.4, 18.9] | 14.0% [9.9, 19.5] |
| Maren's Bite forbidden | 14.0% [9.9, 19.5] | 14.0% [9.9, 19.5] |
| no button (the starter's six sources kept) | 11.0% [7.4, 16.1] | 10.0% [6.6, 14.9] |

The fall is the game: without it the run is lost. Ink and the Bite each read lower when forbidden in both pools; on
the confirm pool each interval overlaps the decided one, so each is a likely cost and not a proved one at this size.
Round 1's button read as worth half the runs; the research's reads higher (15.6).

### 15.3 The scalers, assembled (J3)

Hard fights and bosses in turn, Maren's and the hunter's health times the harness's stress (`routes.stress`), kin left
as they are (`T3-stress-hunter`). Each cell is the deck's damage a turn in the late window over the starter's in the
same window (`T3-routes-board-growth`: the starter's own late-over-early ratio reads 5.9 and 5.4, so the harness's
shape cannot tell a route from a floor filling up). dev, then confirm. Round 1's Eel.

| Line | Alone | Alone three times | Partners, no scaler | Partners | Among random cards |
|---|---|---|---|---|---|
| Shoal | 1.19, 1.20 | 1.49, 1.55 | 2.44, 2.49 | **3.96, 4.06** | 1.29, 1.27 |
| Gorge | 1.36, 1.37 | 1.77, 1.79 | 1.63, 1.68 | **1.96, 2.03** | 1.44, 1.45 |
| Vent | 0.92, 0.93 | 0.92, 0.92 | 1.28, 1.26 | **1.61, 1.58** | 1.16, 1.16 |
| Vent by Hot Plume | 0.85, 0.86 | 0.79, 0.79 | 1.21, 1.23 | 1.02, 1.02 | 1.07, 1.03 |
| Ink | 0.95, 0.93 | 1.02, 1.00 | 0.77, 0.78 | 0.70, 0.69 | 1.09, 1.00 |

- **Shoal is a route**: with partners it reads far above itself alone and above its partners without it.
- **Gorge is weak as a route**: its partners add little over three Eels alone. The fall holds food in any fight, so an
  eating scaler is fed alone. The mend that doubled only gulped bites read 1.68 and 1.72 with partners against 1.46 and
  1.50 alone three times: a lower height and the same shape, so it was dropped (bold judge). Round 2 found the cause
  named by LN297 and changed the Eel (15.6).
- **Vent is a route at a low height at 4 a food.** At 2 a food the Keeper with partners read 1.29 and 1.27 against 1.28
  and 1.26 without it: nothing. Hot Plume is a one-shot and reads under its partners in a per-turn measure.
- **Ink is not a route.** Its cards are one-shots that take the place of bodies. A lasting Black Water (each inked
  turn, 2 on the hunter for each ink this fight; 120 fights a cell) read 2.82 and 2.85 with one copy alone and 8.7
  inks a fight in the stressed fight, where health is cheap: a one-card route, refused (LN2059c). Fork F7 names the form to try.
- No scaler alone reads above 1.4 with one copy (LN2059c: no one card carries a run).

### 15.4 The players, and the wait (J4)

Single fights across the three acts' plain fights, hard fights and bosses, the starter and six pool cards by seed.

| Player | dev: fights won | confirm: fights won | At the turn cap (40) | Health lost | Turns | Inks | Bites |
|---|---|---|---|---|---|---|---|
| random | 6.5% [3.8, 10.8] | 5.5% [3.1, 9.6] | 0, 0 | 64.5, 65.2 | 11.2, 11.4 | 2.2 | 1.1 |
| greedy | 71.5% [64.9, 77.3] | 69.5% [62.8, 75.5] | 0, 0 | 40.5, 40.8 | 9.3 | 1.6 | 0.0 |
| searching | 90.5% [85.6, 93.8] | 87.5% [82.2, 91.4] | 0, 0 | 27.1, 29.6 | 9.8, 10.1 | 1.6, 1.8 | 1.8, 1.7 |
| never strikes (searching, with no strike and no damage card) | 0.0% [0.0, 1.9] | 1.0% [0.3, 3.6] | 0, 0 | 74.8 | 11.3, 11.2 | 4.1 | 0.0 |

**How Bold came to its form.** Three smaller rules each left the never-striking player standing at the cap: Bold only
when a follower with power stood ready (4 and 3 fights of 20 at the cap); without Through, where a fresh guard each
turn stopped every strike (9 and 10 of 60); at a flat +1, where guards that killed called squid ate them and outgrew it
(3 and 3 of 120). With all three mended: none of 400, and the searching player's fights did not move.

### 15.5 What it does not play

The deck foe under the decided rules (draft-2's R5 read it under its own). The practised forms of 11.6, round 1's or
round 2's: a practised card is one number raised. Sources beyond the basic ones. The shop's own lean and its card of a
missing colour. Catch in ranges. The Unknowns' ways. The two boss keepsakes. The pool at 11.4's sizes: it plays 32
cards, and none of round 2's new ones (Feather Star, Pick Through, Glass Shrimp, Scale Worm, Pyrosome, Hot Light; Slime
Eel at {1}{D}). A one-colour, a splash and an even deck apart (F8). Its searching player is a beam of its own, not the
harness's strong policy. The hand's limit at seven from Act 3, and the spend step: it spent the newest above eight in
every act, after the hunt's turn, with no pick. The floor's six: it has no limit. Size as power plus toughness: it
reads four measures (F4). Hollow Stone's cost. The deeds but Bring everyone through. Maren's health and the bill land
the same in it whether the bill is a hit or `loseHp`.

### 15.6 Round 2's mends (the r2 fixer's copy)

The r2 fixer seat copied the simulation to its scratch folder (`sim/`) and put each mend behind a switch: Carmine's ring
(Eat 2, Strike 3, Guard), the Bite's rising price, the first ink given with its bill, the research's button, and the
Eel's forms. Dev and confirm pools, 200 a cell, 95% intervals. Its outputs are in that folder's `sim/out/`.

**Each mend alone, and all together** (the searching player):

| Arm | dev: runs won | confirm: runs won | J4 fights won, dev and confirm |
|---|---|---|---|
| round 1 as decided | 21.5% [16.4, 27.7] | 18.5% [13.7, 24.5] | 90.5%, 87.5% |
| Carmine's ring shows Eat 2, Strike 3, Guard | 17.0% [12.4, 22.8] | 15.0% [10.7, 20.6] | not read |
| the Bite costs 1 more each time | 19.5% [14.6, 25.5] | 14.0% [9.9, 19.5] | 89.5%, 85.5% |
| the first ink given, with its bill | 20.0% [15.0, 26.1] | 15.5% [11.1, 21.2] | 91.5%, 87.0% |
| the first ink free (refused: a gift) | 34.5% [28.3, 41.3] | 31.5% [25.5, 38.2] | 93.5%, 89.5% |
| the three that harden (ring, Bite, first ink) | 11.0% [7.4, 16.1] | 10.5% [7.0, 15.5] | 88.5%, 85.5% |
| the research's button | 23.5% [18.2, 29.8] | 28.0% [22.2, 34.6] | 96.0%, 95.5% |
| the Eel on Gulp followers | 23.0% [17.7, 29.3] | 18.5% [13.7, 24.5] | not read |
| **all of round 2** | **18.0% [13.3, 23.9]** | **17.5% [12.9, 23.4]** | **93.0%, 91.0%** |

**Under all of round 2.**

- **Whole runs (J1).** The greedy and the random player win none. The searching player inks 1.64 and 1.63 times a
  fight, a second ink 0.44 and 0.42, a third or later 0.20 and 0.21; the bill costs 1.3 and 1.2 health a fight; it
  bites 0.84 and 0.90 times a fight. Its damage: printed power 41%, grown power 32% and 31%, Shoal 4% and 5%, tricks
  12%, guards on kin 8%, Vent 1%, ink's readers 3% and 2%. Its wins ride Gorge (23 and 23) and Shoal (13 and 11); one
  rides Vent. No run fight reached the turn cap (0 of 3,419 and 0 of 3,549).
- **Single fights (J4).** Greedy 76.0% and 73.5%, random 7.5% and 7.0%. The player who never strikes wins 1.0%
  [0.3, 3.6] and 0.0% [0.0, 1.9], and no fight reaches the cap.
- **The Bite.** Of the turns Bold would rise without it, the searching player bites on 87.9% [83.0, 91.6] and 87.3%
  [82.6, 90.8], and takes Bold 27 and 33 times in 200 fights. Under round 1's flat 2 it bit on 98.8% and 96.1% and took
  Bold 4 and 12 times. With the rising price alone it bit on 82.4% and 80.1%.
- **Carmine.** In whole runs, of the runs that reach him (52 and 55), he is won 69.2% [55.7, 80.1] and 63.6%
  [50.4, 75.1] and takes 38.1 and 40.3 health; with round 1's ring and the other mends, 98.1% and 96.4%, and 18.7 and
  22.3. Glim is won 91.7% and 92.3% of the runs that reach her, Broadbill 96.8% and 94.7%. In single fights with the
  starter and six pool cards at 60 health, the whale's 20 and the kit, he is won 35.0% [28.7, 41.8] and 31.5%
  [25.5, 38.2] (round 1: 99.5% and 99.5%), Broadbill 99.5% and 99.0%, Glim 99.0% and 96.0%.
- **The scalers (J3).** As 15.3, dev then confirm:

| Line | Alone | Alone three times | Partners, no scaler | Partners | Among random cards |
|---|---|---|---|---|---|
| Shoal | 1.22, 1.21 | 1.49, 1.53 | 2.30, 2.30 | **3.55, 3.71** | 1.29, 1.33 |
| Gorge | 1.16, 1.07 | 1.40, 1.46 | 1.54, 1.58 | **1.57, 1.58** | 1.22, 1.23 |
| Vent | 0.99, 0.97 | 1.04, 1.09 | 1.34, 1.31 | **1.51, 1.54** | 1.20, 1.21 |
| Vent by Hot Plume | 1.03, 0.99 | 1.00, 1.03 | 1.28, 1.27 | 1.15, 1.17 | 1.11, 1.14 |
| Ink | 1.02, 0.94 | 1.05, 1.07 | 0.97, 1.00 | 0.92, 0.87 | 1.12, 1.11 |

- **The Eel's forms**, each mend alone. Every form that counts what Gorge makes or who eats reads 1.17 and 1.16 alone
  (round 1's 1.36 and 1.37), and none lifts its partners much over the partners without it (1.63 and 1.68): the Eel
  eats 1 of each food Maren's side puts down, 1.53 and 1.52; it eats all of it, 1.55 and 1.60; it grows +1/+1 for each
  food her side puts down and leaves the food, 1.70 and 1.70; her Gulp followers' bites give +2/+2, 1.68 and 1.72. The
  last is taken: it pays the Gulp followers a Gorge deck is built around, and its line names who grows (F8).
- **The button.** The simulation's rule and the research's tool print the same: the example deck "7 sources: 4 Glow,
  3 Drift, for a curve of 1.5", Drift's two-drop on curve 89.0% against an aim of 91%; the starter "5 sources: 3 Glow,
  2 Drift".
- **Keepsakes shown a run**: 13.6 and 13.7, and 20.7 and 22.0 in runs won (8.3).
- **The floor** (the r1 referee's probe G, read again): a plain deck stands a median of 3 followers, a Shoal deck 5, and
  a Shoal deck passes six in 25 and 36 fights of 200. The six costs Shoal its widest turns in about one fight in seven;
  the limit itself was not played.

What 15.6 does not play is 15.5's list but the mends named here.

## 16. Decisions an owner could have been asked

| # | Decision | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The definer is draft-2's fall. | draft-codex's falling card; draft-4's Light | 15.2: runs fall to about 1% without it; the rows judge's first; the most of Magic's table | section 2's table |
| 2 | The risk is draft-4's ink, read by Maren's cards. | draft-2's arms; no second module | 15.1, 15.2: paid 1.5 times a fight; lower runs when forbidden | fork F2 |
| 3 | Bold rises by one more each time and carries Through. **Overruled 2026-12-21: Bold is removed; from turn 20 the hunter Grows 1 a turn (3.4).** | a flat +1 | 15.4 | the owner after play |
| 4 | The hunter's Eat grows its strikes; nothing heals in a fight. | it heals 3 a bite | LN154; no fight at the cap in 15.1 | fork F4 |
| 5 | Maren's Bite is always held. **Overruled 2026-12-21: the Bite is removed (3.4).** | a card in the starter | LN154; 15.2; the rules unit's paired runs | a measured wall with no answer |
| 6 | The Pelican Eel gives its Gulp followers +2/+2 a bite. | round 1's: every bite of its other followers doubled; or the forms of 15.6 | 15.6: alone 1.16 against round 1's 1.36 (LN297); its line names who grows (F8) | fork F5 |
| 7 | Vent pays 4 a food. | 2 | 15.3 | fork F6 |
| 8 | Ink is not claimed as a route. | claim four routes | 15.3, 15.6 | fork F7 |
| 9 | Shown intents are built first. | the deck foe | no core change; LN2029 leaves the pick to T5 | fork F1 |
| 10 | Kin are chassis foes; followers are the module's. | both in the module | every card's aim at a kin works today | 6.3, `measures` (LN2067) |
| 11 | No card of the first pool aims at one of Maren's followers. | wait for an aim | buildable judge | `T3-follower-aim` |
| 12 | The starter holds two colours. | one colour | the button and the lean need two to read (LN2059a) | 11.1 |
| 13 | The pool is 14 a colour in the slice and 28 in the full game, and T4 builds the slice whole. | draft-4's 28 and no slice number; the 32 played | 11.4's reason; LN2063a; not measured | `content.counts`, in proportion |
| 14 | The shop holds seven cards and leans 2, 2, 1 with one card of a missing colour. | the reward's weights | LN2062b; not measured | fork F12 |
| 15 | A practised card adds a clause, never a number, and pays no defence twice. | one number raised | LN2062d, LN530, LN141; not measured | fork F10 |
| 16 | Bring everyone through reads the gang's own two, and its line names them. | no follower dies | LN2042: trades feed the fall | section 12 |
| 17 | The hand is kept by core's `pocket` keyword on every card. Above eight, then seven, `fall`'s turn end spends the extra, Maren's pick in a spend step and then the newest; `handCap` stays the chassis's 10. | a starting relic carrying the chassis's `endOfTurnKeep` static (it would show as a keepsake and count in 14.5); a core flag; or `handCap` at eight | core reads a static only from a relic or a Habit in play (`engine/triggers.ts`); `pocket` keeps a card at the turn's end (`engine/zones.ts`; `mechanic-contract.test.ts`); the referee's G1; Magic spends down at the turn's end, the player's pick (LN2003) | write the relic and drop `pocket` from `fall.check` |
| 18 | An ink is refused when the shown numbers leave her unable to pay its bill, and a bill never takes her below 1. | it can be chosen, and ends the run | a price shown should not be a trap (LN319) | promise 16 |
| 19 | Carmine's ring of squid shows Eat 2, Strike 3, Guard. | draft-2's ring that strikes and guards; less food from the whale | 15.6: won by every run that reached him, now by 69.2% and 63.6% (LN74) | the ring's pattern in his hunt's data |
| 20 | The Bite costs 1 more each time in a fight. **Moot 2026-12-21: the Bite is removed (3.4).** | a flat 2; or the Bite taken by rule | 15.6 | fork F13, dropped |
| 21 | The first ink of each fight is given, with its bill. | a free first ink; or the first chosen | 15.6: free, runs 34.5% and 31.5%, a gift; given, 20.0% and 15.5%; LN319 | fork F2 |
| 22 | The button is the research's rule, and its line names a colour left short. | round 1's: every colour its whole need | `mana.md` 7.1 and its tool; 15.6 | 11.2 |
| 23 | Ink's bill lands by `loseHp` and is no hit. | a flagged hit, with `fall`'s `beforeBlock` writing nothing | a hit throws L62 while Away is held (`mechanic-contract.test.ts`); Away and Don't get touched then read plainly | section 5 |
| 24 | Black Water and every card that reads inks are `fall`'s; the kin flee in the call that fells the hunter. | `ink`'s card calling `defeatEnemies` itself | core wins only when no foe stands (`mechanic-contract.test.ts`); one owner for every wound to the hunter | 6.1, 6.2 |
| 25 | A laid source's card stands in the exhausted pile. | the spent pile, so an empty deck deals it again | core's `drawCards` (`mechanic-contract.test.ts`) | section 6 |
| 26 | The floor holds six followers a side; the kit fills it and the rest wait for a place. | no limit; or more at a smaller scale | the kept floor at 1024x768; the kin's six; 15.6's floor reading | 3.2 |
| 27 | The keepsake pool is 20 in the slice and 60 in the full game. | ten | 8.3: shown about 14 a run (LN340) | 8.3 |
| 28 | Win in a crowd is read only in the Blue Shark's fight, at three followers. | every fight, at five | the story's 7.5; L76 | section 12 |
| 29 | Size is power plus toughness now; a tie goes to the first to join or the leftmost. | each card names its measure | F4: the simulation read four measures | section 13 |
| 30 | The hunt's Feed is named Eat, and the Grow intent adds to Grown. | Feed; a count of its own for Grow | F6; LN174 | sections 13, 14.4 |
| 31 | The floor's state for dark hunters is Glowing, drawn as Glow motes; a source with mana left is "unspent". | Lit | looker-screen 6: the kept floor is always lit | section 13 |
| 32 | Cards to spend are picked in a step after End turn. | a mark gesture in the main phase | looker-screen 7; Magic's discard at the end of the turn | 3.2 |
| 33 | Bold's trigger stays and its words say it. **Moot 2026-12-21: Bold is removed (3.4).** | stop counting turns she struck | F2 | the owner after play |
| 34 | Maren's health is 80; she heals to nine tenths at each act's seam; a run starts with 60 catch. | 60 health; no heal at the seams | the simulation's runs | section 12 |
| 35 | Feather Star and Pick Through are in the first pool. | Whisk's look alone | L26 | fork F9 |
| 36 | Six bridges, two a pair of colours: four new, and Slime Eel at {G}{D}. | three, none for Glow and Heat | 11.4; LN2014 | 8.1 |
| 37 | Hollow Stone costs the hunt's Eats doubled. **Overruled 2026-12-21: it gives Gulp 2 and costs nothing (8.3).** | no cost | LN139 | the owner's sentence, and 400 fights in which the Stone with its cost kept no health |

## 17. Open, worst first

1. **Two of the lines read weakly as routes.** Gorge's partners add nothing measurable over the partners without the
   Eel (1.57 and 1.58 against 1.54 and 1.58), though the Eel no longer pays alone; Vent's height is low (15.6). The
   cause is the mechanic's own: the fall feeds any eater in any fight. Levers: F5, F6, and a Gorge scaler that counts
   food Maren's side made. T5 reads them in the engine against `routes.line`.
2. **Ink is a risk that is paid, and not a line.** Its one-shot readers do not scale in a per-turn measure and its
   lasting form scales alone (15.3). Fork F7 names the form to try. Until then the plan's fourth archetype is a
   package.
3. **Heat is not ridden.** One win of 400 rides Vent, and Vent is 1% of the searching player's damage (15.6). LN2041's
   worry stands unanswered by play. Levers: F6, F12, the shop's missing-colour card, and the four new bridges, which
   were not played.
4. **The turn-20 growth is a rule on an announced turn** (3.4; L75). It is the owner's spitball after play, built
   because Bold was removed and fights could be waited out; it needs measuring again whenever fights grow longer.
5. **Practice is unmeasured.** Round 2's forms of 11.6 were not played (15.5). Fork F10.
6. **Round 2's rules not played**: the new cards, the floor's six, size, the spend step and Hollow Stone's cost (15.5).
7. **Carmine in single fights.** With the starter and six pool cards he is won about one fight in three, against two in
   three in whole runs (15.6). Whether the last boss is now too hard for a weak deck is T5's read on Hard (LN74).
8. **One colour, a splash and an even mix were not played apart** (LN2059a). Fork F8.
9. **Ink's worth to a run is likely and not proved on the confirm pool** (15.2): the intervals overlap at 200 runs.
10. **The deck foe was not played under the decided rules** (15.5). Fork F1.
11. **The run's asks are open** (6.3): T4 writes three in core (LN2066); `Mechanic.measures` is on the trunk and not
    yet in this lane (LN2067).
12. **The pool's sizes, the shop's stock and catch's ranges are stated, not measured**, and the prices are not verified
    on the wiki (11.4, 11.5).
