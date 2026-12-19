# Pelagic: the mechanic, as decided (T3 synthesis)

Stage T3, round 1. Built from five drafts (`draft-1.md`, `draft-2.md`, `draft-3.md`, `draft-4.md`, `draft-codex.md` in
this folder), three judges (`run/results/T3/r1/p0/judge-buildable.md`, `judge-rows.md`, `judge-bold.md`) and one joined
simulation run for this document (section 15). The owner's theme: "It's a game about fighting through teh deep sea but
it plays like MTG."

A number in this document is the design's, or a reading of the joined simulation, unless it names a target by id. A
target's number lives in `yard/harness/targets.ts` and is named here by id only.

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
The fall is one heap both sides race for.

**The foe.** A hunt: one hunter, whose health is the hunt's life, and its kin, small creatures that stay, block by a
rule shown on the screen, and act by shown intents. The hunt eats from the fall too.

**The risk (the second module, `ink`).** Once a turn Maren may ink as she ends the turn: every strike that reaches her
in the hunt's turn is halved. The bill comes at her next turn's start and rises with each ink of the fight: no draw
that turn, and 2 health for each ink before this one. Her own cards count the inks of the fight and pay more for each.

**What stops a wait.** Bold: when Maren's turn costs the hunter no health though a follower that could have struck did
not eat, the hunter's strikes grow, by 1 the first time, 2 the second, 3 the third, and from then on they carry
Through. And Maren's Bite, always held: 2 of her health for 1 on the hunter, past every kin.

**Routes.** Shoal (Glow: many small strikers that count each other), Gorge (Drift: food made and eaten), Vent (Heat:
the fall turned into damage on the hunter). Ink is Maren's own package and a bridge; it is not yet a route (section 8).

**The engine.** `Rules.mechanics: { defining: "fall", risk: "ink" }`. The fight needs no change under
`yard/packages/core`. Three asks serve the run and the measures, not the fight (section 6.3).

**What the joined simulation read** (section 15; dev and confirm seed pools, 200 a cell): the searching player wins
21.5% and 18.5% of runs, the greedy and the random player none. With eating forbidden 1.5% and 0.5%; with the fall
empty 1.0% and 1.5%. With ink forbidden 13.5% and 14.0%. The searching player inks 1.5 times a fight, pays a second
ink in two fights of five, and a third or later 0.18 times a fight. A player who never strikes wins 0 and 2 fights of
200 and never reaches the turn cap.

**What is not proved** (section 17): two of the four lines read as routes only weakly, Ink does not read as one, no win
of the simulation rides Vent, and upgrades that change what a card does were not played.

## 2. What was taken, what was dropped

| Draft | Taken | Dropped, and why |
|---|---|---|
| **draft-2** (the fall) | The defining mechanic whole: sinking, Eat, Gulp, Tend, Vent, Rich, the hunt that eats too. The table (hunter, kin, the kin's shown block rule, guards named on the player's turn against shown strikes, several guards on one strike). The eight hunt families and three bosses. The starter, the button's arithmetic and line, the lean's weights, the map, the Unknowns at two a page, the deeds as re-read, the kit, the boss keepsakes, the terms. Its simulation, which is this document's, changed as section 15 says. | **Maren's arms and Stretch, its risk**: with the arms forbidden its own runs did not move, and its bill raised a hit inside `beforeBlock`, which can lower a hit and never raise one (all three judges). **The hunter healing 3 a bite**: healing in a fight makes a fight that can run long (LN154); the hunter's strikes grow instead. **A guard's damage back on the hunter**: it paid a wall for standing still (LN141). **Bold at a flat +1**: a wall of fed guards outgrew it (section 15.4). **The core flag for a kept hand**: the chassis's `endOfTurnKeep` static keeps it with no core change (buildable judge), so ask `T3-hand-kept` is not needed. **Flat catch and flat prices**: ranges now (LN2062c). **"No better source than a basic one"**: the pool holds sources beyond the basic ones (LN2062a). |
| **draft-4** (the Light) | **Its risk, ink**: the one risk of the five that a searching player pays and that costs runs when forbidden (its own readings and section 15.2). Its bill through the draw and a flagged hit, its halving in its own `beforeBlock`, its `writes: ["ink"]`. Its pool arithmetic as the starting point for section 11.4. | The Light as definer: places of light make a second board beside the floor, and its fight read closer to a puzzle of places than to attackers and blockers (rows judge). Ink's count as a thing nothing reads: here Maren's cards read it. |
| **draft-codex** (The Fall of cards) | **Maren's Bite**, the answer the player always holds (LN154). **Scent's idea**, a count the hunt gains from what the player did, reshaped as Bold on a ready follower that did nothing. **No healing inside a fight.** The contract's shape where it was cleanest: hunter and kin as chassis foes, followers in the module's state with their cards standing in the exhausted pile, no card of the first pool aimed at a follower. Routes proved four ways (alone, alone three times, partners, among random cards). The terms table's shape, the lean stated with odds, "what the second colour buys", ask `T3-settings`, the public-hand rival as the deck-foe probe. | The face-up top card that both sides chase: a strong and buildable idea (the buildable judge's first), but its fight is about the deck's top, and the table of followers was thinner than draft-2's (rows judge). Pressure as the risk: a flat price its own searching player declines (bold judge). Lights, Look ahead and Shells as counts: Look ahead survives as one fork (F9). |
| **draft-3** (What Falls, scraps) | The story's line as the fall's reason ("Everything that falls feeds somebody in the end"). Its Pick Through, kept as the other arm of fork F9. | Scraps: one falls each turn by itself, so half its scalers ask nothing of the player and its waiter wins most fights (rows judge); draft-2's food comes only from deaths and deeds. Seen as the risk: switched off, nothing changed (bold judge). |
| **draft-1** (Eat) | The hand limit as Maren's arms: eight, and seven after Glim's fight. The lean's ask (`T3-reward-weight`, the same ask as `T3-weights`). | "Whatever kills, eats": growth rode every kill with no act given up, so nothing was scarce. Murk as the risk: never taken. |

All five drafts wrote an upgrade as one number raised. None is kept (LN2062d; section 11.6).

### Where the judges disagree, and what is decided

| Question | Buildable | Rows | Bold | Decided | To overrule |
|---|---|---|---|---|---|
| The definer | draft-codex first, then 4, then 2 | draft-2 first | draft-4 first | **draft-2's fall.** It is the only definer measured as the game: runs fall to about 1% with eating or the fall removed. It keeps the most of Magic's table, which is the owner's theme. Its buildable faults were in its risk and its hand flag, and both are replaced. | Build draft-codex's falling card as `fall` in its place: its contract table stands in `draft-codex.md`; `ink`, Bold and Maren's Bite go with it unchanged. |
| The risk | draft-4's ink builds; draft-2's Stretch does not | none is both bold and taken | ink, with a payoff that rises as its bill does | **ink**, with Maren's cards reading the fight's inks. | Section 5's bill is fork F2: the draw alone, or 3 health a step. |
| A route that reads too high alone (the Pelican Eel) | not judged | lower it | never lower a height to mend a route | **The Eel as draft-2 wrote it.** The mend was tried (it doubles only bites gulped while striking): it lowered the height and left the shape as it was (section 15.3). | Fork F5 holds both forms. |
| Vent | buildable | reads as no route | raise what it pays | **Vent pays 4 a food**, and the Keeper vents only what Maren's side sank that turn. At 2 the Keeper added nothing to its partners; at 4 it adds (section 15.3). | Fork F6. |
| Kin as chassis foes | yes, with an ask on the routes stress | not judged | not judged | **Yes**, and ask `T3-stress-hunter` is filed. | Kin in the module's state costs every card's aim at a kin. |

## 3. The rules

### 3.1 The table

| Pelagic's word | What a Magic player calls it | On the screen (T6's kept look) |
|---|---|---|
| Maren | the player; her health is the run's health | she stands at the near side of the lit floor |
| follower | a creature | a figure on the floor, power and toughness on its card |
| trick | a sorcery: played in your main phase | a card from the hand, then in the spent pile |
| source | a land | a mark at the left of the floor, lit while unspent |
| the deck, the hand, the spent pile | library, hand, graveyard | two stacks; the hand below |
| the floor | the battlefield | the lit ground |
| rested | tapped | the figure's light low |
| new | summoning sick | a faint figure until its next turn |
| the hunt | the opponent | the hunter and its kin across the floor |
| the hunter | the opponent's life, as a creature that acts | the big figure |
| kin | the opponent's creatures | small figures, each with its intent |
| the fall | none: Pelagic's own | a heap of drifting specks in the middle of the floor, with its number |
| ink | none: Pelagic's own | a cloud around Maren, and the bill it owes as a mark on the deck |

Follower, trick and source are the story's words and are kept (LN2042). A Magic player knows the table by its layout.

### 3.2 The turn

**Before the first turn.** The deck is shuffled and six cards are drawn. If the six hold no source, or nothing but
sources, they go back and six more are drawn, once, free, and the screen says "dealt again" (LN319).

1. **Ready.** Your followers stand ready. A follower that joined last turn is no longer new. Damage on followers and kin
   has worn off; the hunter's wounds stay.
2. **Ink's bill, if one is owed** (section 5). Then **draw** one card, on the first turn too, unless the bill took the
   draw. An empty deck takes the spent pile, shuffled. An empty deck never loses the fight. A draw, this one or a
   card's, draws nothing while ten cards are in the hand.
3. **The hunt shows its intents.** The hunter and each kin show one act: **Strike N**, **Feed N**, **Call**, **Grow N**
   or **Guard**. A strike may carry a mark: **Through** (what its guards do not stop reaches Maren), **Beckon** (it
   pulls your smallest free follower in front of it if nobody guards), **Gape** (a guard it can kill is swallowed whole
   and leaves nothing in the fall), **Twice**, **At light** (it strikes only if the floor is lit this turn). A Feed
   shown over an empty fall shows the hunt's next act instead.
4. **Main phase.** Lay at most one source. Pay for followers and tricks with mana: a cost has a generic part and a
   coloured part. A follower joins new: it may guard or wait this turn, and cannot strike, eat or tend. Laying a Glow
   source or playing a Glow card lights the floor for the turn.
5. **Orders.** Give each ready follower one order: **strike**, **guard** (one shown strike), **eat**, **tend** (a
   follower with Tend) or **wait**. Choose whether Maren **inks** and whether she **bites**. The game proposes orders
   and draws each guard as a line from the follower to the strike it meets, and each block the kin will make. With
   more cards in the hand than its limit (step 6), choose which are spent. The hand marks them: the newest, until you
   pick others.
6. **End the turn.** First **the hand**: above eight cards (seven from Act 3, Maren's arms), the extra are spent, the
   ones picked and then the newest. Then the round resolves in this order, shown as a strip under the floor:
   - **a. Eating.** Each eater takes up to 2 from the fall and rests. A follower with **Gulp N** eats up to N as it
     strikes and does not rest for it. Each bite is +1/+1 until the fight ends (**grown**).
   - **b. Maren's Bite**, if chosen: she loses 2 health, the hunter loses 1, past every kin. **Ink**, if chosen.
   - **c. Strikes.** Each ready kin blocks by the shown rule (3.3). A blocked striker and its kin deal damage to each
     other. A striker nobody blocks wounds the hunter. A striker with Through that kills its blocker carries the rest
     to the hunter. What dies sinks.
   - **d. The floor's own.** Tenders put their Tend into the fall and rest. Cards that say "at the end of your turn"
     act (the Vent Keeper; a Lantern Shark's fry joins).
   - **e. Bold** is read (3.4).
   - **f. The hunt's turn.** Its kin stand ready. The hunter, then each kin from the left, does what it showed. A strike
     meets the followers set to guard it: it deals its damage to them, smallest first, killing what it can, and each
     guard deals its power back to a kin that struck it. A guard never wounds the hunter. A strike nobody guards hits
     Maren; on an inked turn, what reaches her is halved, rounded down. A Feed eats from the fall: a kin grows +1/+1 a
     bite, and the hunter's strikes grow 1 a bite. Nothing heals. A Call brings one kin (at most six stand). A Grow
     makes every later strike of the hunter bigger.
7. **The end.** The hunter at 0: the hunt breaks, the kin flee, the fight is won. Maren at 0: the run is over.

### 3.3 The kin's block rule (on the screen)

Each ready kin, biggest first, steps in front of the striker it can kill and live through. Failing that, the striker it
can kill. Failing that, a kin that shows Guard, or that stings, steps in front of the biggest striker. A kin that is
Dazzled or Grabbed does not block. The rule is fixed and its blocks are drawn before the turn ends, so the player plans
against it.

### 3.4 Bold and Maren's Bite: what a wait costs, and the answer always held

**Bold.** At step 6e: if the hunter lost no health in your turn, and you had a follower that could have struck (it
joined before this turn) and did not eat, the hunter grows bolder. The first time its strikes grow by 1, the second by 2, the third by
3, for the rest of the fight, and a Bold hunter's strikes carry Through. Eating everything is no wait: it spends the
fall. Guarding, tending or waiting with a follower that could have struck is. Bold fires on what the player did, never
on a turn number (L75), and asks nothing on the turns a new gang cannot yet strike (LN319).

**Maren's Bite.** At any turn's end, while she has more than 2 health: 2 of hers for 1 of the hunter's. It holds Bold
off for that turn, it reaches a hunter behind a wall of kin, and it ends a fight that nothing else can.

### 3.5 What of Magic's fight is kept, and what is changed (LN2028)

| Magic | Pelagic | Why |
|---|---|---|
| Lands and spells in one deck, one land a turn | kept | LN2028 |
| Five colours | three: Glow, Drift, Heat | the story's three depths |
| Generic and coloured costs, mana that empties | kept | LN2028 |
| Creatures that stay, tap, summoning sickness | kept: followers, rested, new | LN2028 |
| A hand kept between turns | kept, by the chassis's `endOfTurnKeep` static | LN2057a: the turn is not Slay the Spire's |
| Attackers chosen, blockers chosen by the defender | your strikers are yours; the hunt blocks by a shown rule; your guards are named on your turn against shown strikes | core none. Choosing blocks inside the foe's turn is a large core change (engine-costs K4b) |
| Several blockers on one attacker | kept for your guards | `beforeBlock` sends each hit to its guards |
| Damage both ways, gone at the turn's end | kept for followers and kin; the hunter's wounds stay | the hunter is the hunt's life |
| Instants and the stack | dropped; one armed answer (Jet Away) | a screen with no second person cannot make priority plain (LN2028) |
| Mulligan | one free redeal of a hand with no source or no spell | LN319 |
| Drawing from an empty library loses | dropped | a long fight never ends on a count |
| First player skips the draw | dropped | there is no second player |
| Seven cards; at the end of your turn, discard down to seven, your pick | six; at the end of the turn, spent down to eight, then seven, her pick; a draw at ten draws nothing | a single-player fight opens a little faster; Maren's arms; ten is the chassis's own cap |
| Gaining life | none inside a fight | LN154 |

## 4. The defining mechanic: the fall (module `fall`)

- **Sinking.** When a follower or a kin dies, its size goes into the fall: its printed toughness, at most 3. **Rich N**
  leaves N more. The card goes to the spent pile; the body leaves food. A body swallowed by Gape leaves nothing.
- **Eat.** An order: rest, take up to 2. Each bite is +1/+1 until the fight ends.
- **Gulp N.** Eat up to N while striking, before damage, without resting.
- **Tend N.** An order for a follower that has it: rest, put N into the fall.
- **Vent N.** Take up to N from the fall: the hunter takes 4 for each one taken. The fall is spent, not read.
- **The hunt eats too.** A Feed shows how much it will take. You eat at 6a; the hunt eats at 6f. What you leave, they
  take: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite.
- **When.** The fall is empty when a fight starts, but for Carmine's, which opens on the whale with 20. It is gone when
  the fight ends, with every grown body.

**Why it is Pelagic's own.** Magic's graveyard holds cards. The fall holds none: it is one number on the floor, made by
any death on either side, eaten by bodies on both sides, spent by Vent. The nearest kin are Inscryption's bones and
Hearthstone's corpses, each a currency only its owner gains and spends on costs. The fall is food both sides race for.

**What it changes in combat.** A trade of two bodies is not even: whoever eats next gets bigger. A chump block costs a
card and feeds the floor. Killing a kin that shows Feed stops it eating. Leaving the fall full under a hunter's Feed
makes every later strike of its bigger. Guarding with a body you mean to lose sets the table for a Gulp striker.

**Nothing here has a cap** (all three judges). The fall has no top number; a body may eat all of it over turns.

## 5. The risk: ink (module `ink`), apart from the fall (L62)

**The rule.** Once a turn, as Maren ends her turn, she may ink. That hunt's turn, every strike that reaches her is
halved, rounded down. The screen shows the halved numbers before she chooses (LN2059b).

**The bill.** The nth ink of a fight is billed at her next turn's start: she does not draw that turn, and she loses
2 x (n - 1) health. The first ink costs the draw; the second the draw and 2; the third the draw and 4. The bill is
shown on the ink's button before she chooses. An ink whose bill would take her to 0 cannot be chosen, and the button
says so.

**What the inks of a fight pay.** Maren's own cards count them: **Black Water** (the hunter takes 3 for each ink this
fight), **Out of the Cloud** (this turn your followers get +1/+0 for each ink this fight), **Long Jet** (2 damage to a
kin, and 1 more for each ink this fight). The bill rises with each ink and so does what these pay (bold judge).

**How it softens and how it pays more (B1.4).** **Old Shell**: a bill takes half the health, rounded down. **Squirt**:
when you ink, each kin takes 1 for each ink this fight. **Blot**: on an inked turn the hunt does not feed. No keepsake
makes an ink free.

**A strong player still pays it (LN2059b).** A player who reads the preview cannot step around ink at no cost: not
inking is the cost. Section 15.2 reads it both ways.

**L62, member by member.** `ink` writes `["ink"]` and nothing else of a module's: its count of inks, whether this turn
is inked, the bill owed. Its effects land on the chassis's own paths:

- the halving in its own `beforeBlock`, on the part of a foe's strike that passes the fall's guards (a hit lowered,
  never raised);
- the bill through its `draw` member (one fewer) and a hit on Maren flagged `ink`, which its `beforeBlock` passes past
  Block;
- its count where both modules and the screen can read it: a chassis status on Maren, **Inked**, one stack an ink,
  dropped when the fight ends. The fall's cards that read inks read that status. `ink` never calls a member of `fall`
  and never writes the fall, a grown count, a follower, an order or Bold;
- Squirt's hits on kin are `dealHit` on chassis foes. A kin that dies of one sinks because `fall` reads what died at its
  own next member call; `ink` puts nothing into the fall.

`fall` writes nothing of `ink`: it reads the Inked status and the payload's ink flag (to refuse an ink whose bill would
kill, and for Blot).

## 6. The contract with the engine (the gate's first part)

`Rules.mechanics: { defining: "fall", risk: "ink" }` (6.1 of the brief; `docs/yard/harness/X4-contract.md`). Order: a
turn starts with `ink` then `fall`; a turn ends with `fall` then `ink`, which hears `fall`'s events.

**Where things live.** The hunter and each kin are chassis foes with intents. Followers, sources, mana, the fall, grown
counts and Bold are `fall`'s state. A follower's card is `standing` in the exhausted pile while its figure is on the
floor and goes to the spent pile when it dies. The hand is kept by the static `endOfTurnKeep` with `which: "all"` and
`to: "hand"`. `economy.handCap` is 10, the chassis's own: core's `drawCards` stops a draw at a full hand, and nothing in
core spends a card for being over it, so it is not the limit. The limit is `fall`'s: its `turnEnd` first counts the
hand against eight, or seven when the run's act (`run.act`) is 3 or more, and spends the extra with core's `toDiscard`,
the cards the payload names and then the newest (the rightmost: core puts each card it adds at the hand's right end).
`rulesAt` reads the game and not the run, so it sets no number here: the rule's words say both.
`Tuning.playedStaysOut` is not used. A card's aim is a chassis foe by either gesture; `aimable` says which foe a card
may aim at. No card of the first pool aims at one of Maren's followers: a card that helps one picks by a rule on its
face ("your biggest follower").

**The payload.** One string for the turn's end: each ready follower's order, then the flags. Its form:
`<id>:<s|g|e|t|w>[><strike>]` joined by commas, then `;ink` and `;bite` when chosen, then `;spend:` and the hand cards
she picks to spend, joined by dots. Example: `3:s,5:g>h,6:e;ink;spend:12.17`. A follower not named waits. A hand above
its limit spends the newest for any extra card the payload does not name.

### 6.1 `fall` (defining)

| Member | What it does |
|---|---|
| `writes` | `["fall", "hand"]`, and the chassis through core's verbs only: `addEnemy` (a Call), `healEnemy` (a kin's damage wearing off), `dealHit`, `loseHp` (Maren's Bite), `defeatEnemies`, statuses, `toDiscard` (the hand's extra) |
| `tuning`, `rules` | the numbers of section 4 and 3.4; the rule lines the wiki and the text game print |
| `check` | a pack's cards name only known orders and keywords; a hunt has one hunter |
| `init` | the fall at 0, or the case's (the whale: 20); followers none; sources none; the six cards and the one free redeal, by returning the six to the draw pile with core's verbs and the fight's keyed shuffle |
| `run` | none of its own; the deck's sources are the run's cards |
| `hub` | the Gang page: add a basic source, remove one, press the button (6.3, `T3-settings`); `worth` in health a fight; `leave` |
| `hooks.turnStart` | followers ready and no longer new; kin's damage worn off (`healEnemy`); mana from sources; the light off; the hunt's intents drawn, a Feed over an empty fall skipped |
| `hooks.afterDraw` | nothing in the first pool; named for Whisk's look if T4 lands it there |
| `hooks.turnEnd(payload)` | first the hand: above eight cards, or seven when `run.act` is 3 or more, the extra go to the spent pile by `toDiscard`, the payload's `;spend:` cards and then the newest. Then steps 6a to 6e: eating, Maren's Bite, strikes and the kin's blocks, tending, end-of-turn cards, Bold. It emits each as an event with its `about` |
| `canPlay` | a second source in a turn; a cost the mana cannot pay, with the colour short; Gobble with an empty fall; a follower with the floor full |
| `cardOp` | sources laid; followers joined; every trick of sections 8.1 and 11 that touches the floor, the fall or a follower; a hit on a kin by a card goes through it so a death sinks at once; `text` for each |
| `enemyOp` | Feed (`{ op: "mech", id: "fall", ev: "feed", n }`), Call, Grow, Guard |
| `beforeBlock` | sends a foe's strike to the followers set to guard it, smallest first; Through and a Bold hunter pass the rest; Gape; Shell lowers what a follower takes; Jet Away stops one hit. It lowers and routes; it never raises |
| `draw` | 1 a turn; 6 before the first |
| `intentHidden` | a dark hunter's strike while the floor is unlit |
| `endTurn` | `menu`: the proposed orders and their near kin, each naming the newest in `;spend:` while the hand is above its limit; `problem`: a new follower set to strike, a guard set against no strike, an ink whose bill would kill, a bite at 2 health or less, a spend that names a card not in the hand or more cards than the extra, each in words; `name`; `cards`: the cards a payload spends, so the hand marks them; `read` (a typed turn); `forecast`: the cards spent from the hand, the blocks, what dies, the fall after the round, what reaches Maren, the bill; `search.seeds`: six order plans by four guard plans, each with ink off and on and the bite off and on, naming no spend, so the newest go; `search.grow`: one order changed at a time, in every place; `search.reorder`: none |
| `progress` | the hunter's health lost, as a share: it never falls, since nothing heals |
| `value` | in health: the hunter's health left, kin power, each follower's power and toughness over the turns the hunt has left, the fall by who eats next, Bold; `runWorth` for a card by its colours against the deck's sources |
| `cardText`, `tierWord` | a practised card's own words (11.6); the tier word "practised" |
| `scales` | section 14.6 |
| `standing` | each follower's card |
| `fellToWin` | the hunter |
| `atZero` | `"stays"` is not used: a kin at 0 is removed and sinks; the hunter at 0 wins |
| `defeatEnemies` | the kin leave as `"fled"` when the hunter falls; a kin swallowed or killed leaves as `"killed"` |
| `coming`, `cleared` | a Call's kin named before it joins; a fight is cleared when the hunter falls |
| `counts` | section 14.4, each with `read`, `says` and claims; `empties` at the turn's end (mana, sunk this turn) or the fight's end (the fall, grown, Bold) |
| `amountNow`, `relicWorth`, `cardWorth`, `cause` | a card's number as it stands now (a Vent with 3 in the fall reads "12"); a keepsake's and a card's worth to the run policy; the cause of a loss in words ("three strikes reached you unguarded") |

### 6.2 `ink` (risk)

| Member | What it does |
|---|---|
| `writes` | `["ink"]` only, and the chassis through core's verbs: the Inked status on Maren, `dealHit` flagged `ink`, Squirt's `dealHit` on kin |
| `init` | inks 0; no bill |
| `run` | none |
| `hub` | none |
| `hooks.turnStart` | lands the bill owed: the flagged hit; clears "inked this turn" |
| `hooks.turnEnd(payload, heard)` | reads the payload's `;ink`; counts the ink; sets the bill; adds an Inked stack; Squirt |
| `canPlay`, `cardOp` | Black Water (`dealHit` on the hunter); Jet Away belongs to `fall` |
| `enemyOp` | none |
| `beforeBlock` | a foe's strike at Maren on an inked turn: `pass` halved, rounded down; a hit flagged `ink`: `block: false` |
| `draw` | one fewer while a bill is owed |
| `endTurn` | none: the payload is `fall`'s, and `ink` reads its flag |
| `value` | the bill owed (its health and a card's worth) and the next bill's price |
| `scales` | "inks this fight" |
| `counts` | Inks this fight (`empties` at the fight's end), with the bill owed as its mark |
| `cause` | "the ink's bill" when a loss follows one |

### 6.3 What core lacks, and what is asked

The fight asks no change under `yard/packages/core` or `yard/packages/mechanics` (LN2057b). The asks below serve the
run and the measures. Each is one line in `run/asks.jsonl`, told to the harness lane before T4 writes it.

| Ask | Size | What is lost without it |
|---|---|---|
| `T3-settings` (draft-codex's): basic sources added and removed between fights as a repeatable setting, outside the finite hub offers | M | free source edits loop the contract check's hub walk, and paid removal would count basics (LN2030) |
| `T3-weights` (and `T3-reward-weight`, the same ask): a positive weight a pack gives each card an offer may draw. **It must reach the shop's stock and an Unknown's pick too** | S | rewards and shops do not lean (LN2031, LN2062b, e) |
| `T3-button-screens` (new): `HubAt` reaches the shop and the removal screen | S | the button stands on the board and the reward only (LN2062e) |
| `T3-stress-hunter` (new): the routes stress raises only the foes `fellToWin` names | S | kin stop dying under stress, the fall stays empty, and no eating or venting route can be read |
| `T3-routes-board-growth` (draft-2's): a base read in the same late window | S | the starter's board alone clears the line, so the line cannot tell a route from a board filling up |
| `T3-wait-first-strike` (draft-2's): a waiter whose window starts when a follower could first strike | S | the wait's cost reads near nothing on turns no one could strike |
| `T3-follower-aim` (new, not blocking): an aim over the module's own board | M | no card a player aims at a follower of their own; the first pool has none |

Not needed: `T3-hand-kept`. Not the mechanic's: `T3-ways` and `T3-page` are the story's asks for the Unknowns and the
map, kept apart from this pick.

### 6.4 What T4 checks first in the contract

1. That `fall` may read the chassis status `ink` puts on Maren, and whether one module may read another's count
   directly. If it may, the Inked status is only the screen's mark.
2. That `ink`'s `turnEnd` gets the payload string (X4's `end: { payload; heard }`), so the flag needs no state of
   `fall`'s.
3. That a kin's death by a card or by Squirt reaches the fall before the next thing reads it: `fall` reconciles the
   dead at each member call that writes.
4. That a status with behaviour `hitBonus` on the hunter carries its grown strikes and Bold, so a shown intent reads the
   real number, and `beforeBlock` never raises a hit.
5. That the routes reading and the contract check's hub walk pass with the asks open, or name what stands in.

## 7. Growth systems (the gate's second part, L9)

Six, three inside a fight and three across the run. Each is a `growth` line of the plan (14.1).

| System | Where | How it grows | What it multiplies with |
|---|---|---|---|
| **Sources** | a fight | one laid a turn; each gives a mana every turn | the floor: dearer followers sooner |
| **The floor** | a fight | followers stay; each new one adds a striker or a guard every later turn | grown, Shoal: every body counts every other |
| **Grown** (the fall) | a fight | each bite is +1/+1 until the fight ends; the food comes from every death | the floor: a grown body strikes every turn; Gulp eats as it strikes |
| **The deck** | the run | a card taken after each fight, bought at the cleaners, cleaned out; the sources set by the button | every system of a fight |
| **Practice** | the run | a Rest practises a card: its practised form changes what it does (11.6) | the deck |
| **Keepsakes** | the run | one from a hard fight, a boss, a Treasure, an Unknown | each names one rule of the fall, Shoal, Vent or ink |

The kit (who comes to the whale) is the story's seventh, for the last fight only; it is not counted.

## 8. Routes

A route is a scaler and what the player arranges to feed it (L25, P1). No scaler reaches its height with any cards
beside it: the measure is four arms (alone, alone three times, with its partners, among random cards), read in
section 15.3.

### 8.1 The lines

| Line (colour) | Scaler | What it counts | What the player arranges | Read in 15.3 |
|---|---|---|---|---|
| **Shoal** (Glow) | Lantern Shark | Shoal followers striking together | many small Shoal bodies on the floor at once, alive through the kin's blocks; Spawning Run; Dazzle to get them past | a route: 4.0 with partners, 1.5 alone three times, 1.3 among random cards |
| **Gorge** (Drift) | Pelican Eel | bites its other followers eat | food on the floor (Settle, Sea Lily's Tend, Grenadier's Rich, bodies it means to lose) and Gulp strikers to eat it | weak: 2.0 with partners, 1.8 alone three times. The fall feeds it in any fight, which is the mechanic working, and is why it reads high alone |
| **Vent** (Heat) | Vent Keeper | food Maren's side sank this turn | tenders (Vent Shrimp, Tube Worms, Hairy Crab), Settle, and followers lost on purpose | a route at a low height: 1.6 with partners, 1.3 with the partners and no Keeper, 0.9 alone |
| **Ink** (Maren's own) | Black Water | inks this fight | turns worth inking, health to pay the bills, Old Shell | not a route: 0.7 with partners, 1.0 alone (section 17, item 2) |

The pool as the simulation played it (c common, u uncommon, r rare). A practised form is in 11.6.

| Card | Cost | P/T | Words | Rarity |
|---|---|---|---|---|
| **Starter**: Bosun | {1}{D} | 2/3 | | starter |
| Whisk | {G} | 1/2 | When Whisk joins, look at the top card of your deck; you may put it on the bottom. | starter |
| Rockfish (three) | {2} | 2/2 | | starter |
| Curl Up | {1} | trick | Your biggest follower gets +0/+3 this turn. | starter |
| Nip (two) | {1} | trick | 2 damage to a foe. | starter |
| **Glow**: Lanternfish | {G} | 1/1 | Shoal. | c |
| Hatchetfish | {1}{G} | 1/2 | Shoal. | c |
| Moray | {2}{G} | 3/2 | | c |
| Firefly Squid | {1}{G} | 1/1 | Shoal. When it joins, the biggest kin is Dazzled. | u |
| **Lantern Shark** | {1}{G}{G} | 2/3 | Your other Shoal strikers get +1 power. When three or more Shoal followers strike, a fry (1/1, Shoal) joins. | r |
| Spawning Run | {1}{G} | trick | Two fry (1/1, Shoal) join. | c |
| Dazzle | {G} | trick | The two biggest kin are Dazzled. | u |
| **Drift**: Sea Cucumber | {D} | 0/3 | Gulp 3. | c |
| Grenadier | {1}{D} | 2/1 | Rich 1. | c |
| Brittle Star | {1}{D} | 1/3 | Gulp 3. | c |
| Sea Lily | {1}{D} | 0/3 | Tend 2. | c |
| Slime Eel | {1}{D} | 1/1 | Shoal. Rich 2. | u |
| **Pelican Eel** | {2}{D}{D} | 2/4 | Through. Each bite your other followers eat gives +2/+2. | r |
| Settle | {1}{D} | trick | Put 3 into the fall. | c |
| Sinking | {D} | trick | Your smallest follower dies. Draw a card. | c |
| Gobble | {2}{D} | trick | Your biggest follower eats up to 3 now and does not rest. | u |
| What Falls | {2}{D}{D} | trick | Double the fall. | r |
| **Heat**: Scaly Snail | {1}{H} | 1/4 | Shell 1. | c |
| Vent Shrimp | {H} | 1/2 | Tend 1. | c |
| Tube Worms | {2}{H} | 0/5 | Tend 2. | u |
| Hairy Crab | {1}{D}{H} | 2/3 | Tend 2. | u |
| **Vent Keeper** | {2}{H}{H} | 1/4 | Shell 1. At the end of your turn, Vent as much as your side sank this turn. | r |
| Jet | {1}{H} | trick | 3 damage to a foe. | c |
| Spout | {1}{H} | trick | Vent 4. | c |
| Hot Plume | {2}{H}{H} | trick | Vent the whole fall. | u |
| **Maren's own**: Feel Around | {2} | trick | Draw two cards. | c |
| Grab | {1} | trick | A kin neither acts nor blocks this turn. | c |
| Change Colour | {0} | trick | Add one mana of any colour. | c |
| **Black Water** | {2} | trick | The hunter takes 3 for each ink this fight. | u |
| Jet Away | {1} | trick | Stop the next hit on Maren this turn. | c |
| Out of the Cloud | {2} | trick | This turn your followers get +1/+0 for each ink this fight. | u |
| Long Jet | {1}{H} | trick | 2 damage to a kin, and 1 more for each ink this fight. | u |

Every cash-in spends what it counts (bold judge): Vent takes the food it turns into damage; Gulp and Gobble eat it;
Black Water counts inks, each of which was paid for in a draw and health.

**Makers for every reader (LN2013).** Each count many cards read has makers at common. The fall is made by every death
and by Settle, Sea Lily, Grenadier and Vent Shrimp (all common), and read by Sea Cucumber, Brittle Star and Spout
(common) and five dearer cards. Shoal is made by Lanternfish, Hatchetfish and Spawning Run (common). Inks are made by
Maren herself on any turn, so its three readers never lack a maker.

### 8.2 What a second colour gives, and what an even mix costs (LN2059a)

| Colour | What it has that the others lack | Its bridges |
|---|---|---|
| Glow | width: cheap bodies that count each other; light against the dark hunters; Dazzle past a wall of kin | Slime Eel (Shoal and Rich: a school that feeds Gorge when it dies) |
| Drift | food: Settle, Rich, Tend, and Gulp to eat it; the one card that kills your own (Sinking) | Hairy Crab (Drift and Heat: Tend 2 for an eater or a Keeper); Sea Lily and Settle serve Vent as they serve Gorge |
| Heat | reach: damage that needs no way past the kin (Vent, Jet); Shell | Long Jet (Heat and ink) |

A splash is the second colour's single-pip cards. An even mix cannot cast every scaler: each costs two pips of its own
colour, and the button's line says what is short ("Heat is 2 short of casting Hot Plume on turn 4 nine times in ten").
That neither one colour nor an even mix is best is fork F8, measured at T5.

### 8.3 Keepsakes (B1.4, L21, L28)

| Keepsake | Rarity | What it does | Serves |
|---|---|---|---|
| Glass Bottle | c | The first follower of yours to die each fight leaves 3 more in the fall. | the fall |
| Mussel Shell | c | +6 most health. | |
| Old Shell | u | An ink's bill takes half the health. | ink: softens |
| Squirt | u | When you ink, each kin takes 1 for each ink this fight. | ink: pays more |
| Comb of Light | u | Each fight starts with 1 in the fall for each colour among your sources. | a second colour |
| Shark Tooth | u | Your first striker each turn has Through. | |
| Hollow Stone | r | Eating does not rest a follower: strikers and guards eat up to 2 as they act. | the fall |
| Warm Stone | r | Vent deals 1 more for each food. | Vent |
| Lantern Shard | r | Shoal gives +2 for each other Shoal striker. | Shoal |
| Blot | r | On an inked turn the hunt does not feed. | ink: pays more |
| Bill Chip (Broadbill's) | boss | Your first striker each fight has Through and +2/+0. | not in the simulation |
| Scrap of Glim's light | boss | Your floor is lit every turn. | not in the simulation |

Carmine's fight is the last and gives no keepsake (LN2042).

### 8.4 Statuses, each applied and read (L27)

| Status | On | Applied by | Read by |
|---|---|---|---|
| New | a follower | joining | orders: it may only guard or wait |
| Rested | a follower | eating, tending | orders; Bold (a follower that ate is no wait) |
| Grown N | a follower, a kin, the hunter's strikes | each bite | power and toughness; the hunter's shown strikes; the kin's block rule |
| Dazzled | a kin, this turn | Firefly Squid, Dazzle | the block rule |
| Grabbed | a kin, this turn | Grab | the block rule; its act |
| Lit | the floor, this turn | a Glow source laid, a Glow card played, Scrap of Glim's light | a dark hunter's hidden strike; At light |
| Bold N | the hunter | step 6e | its strikes; Through |
| Inked N | Maren | each ink | Black Water, Out of the Cloud, Long Jet, Squirt; the next bill |
| Away | Maren, this turn | Jet Away | the next hit that reaches her |

## 9. The example fight, as decided

Traced from the joined simulation (the searching player; dev seed 282 of the hard fight `a1-shark`): the blue shark, a
hard fight of the Blue. The hunter has 24 health and no kin; it shows Strike 5 Through, Feed 3, Strike 7 Through, round
and round. Maren has 60 health. Her deck is the starter with Lanternfish, Brittle Star and Settle; the button's line
reads "8 sources: 4 Glow, 4 Drift, for a curve of 1.5", so 19 cards.

| Turn | The hunt shows | Maren's main phase | Orders | The round |
|---|---|---|---|---|
| 1 | Strike 5 Through | draws six and one: a Glow source, three Drift sources, Lanternfish, Curl Up, Settle. Lays Glow; plays Lanternfish (new) | Lanternfish waits; **ink** (the first: it will cost the next draw) | the strike is halved to 2: Maren 58 |
| 2 | Strike 7 Through (its Feed found an empty fall and was skipped) | no draw (the bill). Lays Drift; plays Settle: the fall 3 | Lanternfish eats; **ink** (the second: the draw and 2 health) | Lanternfish eats 2 and is 3/3; the fall 1. The strike is halved to 3: Maren 55 |
| 3 | Strike 5 Through | the bill: no draw, Maren 53. Lays Drift; plays Curl Up: Lanternfish 3/6 this turn | Lanternfish guards the strike; **Maren bites** | the Bite: Maren 51, the shark 23, so no Bold. The strike meets toughness 6 and stops |
| 4 | Feed 3 | draws Bosun. Lays Drift; plays Bosun (new) | Lanternfish eats | Lanternfish eats the last 1 and is 4/4. The shark's Feed finds nothing. No Bold: the only follower that could strike ate |
| 5 | Strike 7 Through | draws a Rockfish, plays it (new) | Lanternfish and Bosun strike; the Rockfish guards | 6 on the shark: 17. The strike kills the Rockfish and 5 goes Through: Maren 46. The Rockfish sinks: the fall 2 |
| 6 | Strike 5 Through | draws Nip and holds it | Lanternfish strikes; Bosun guards | 4 on the shark: 13. The strike kills Bosun and 2 goes Through: Maren 44. Bosun sinks: the fall 5 |
| 7 | Feed 3 | draws Brittle Star, plays it (new) | Lanternfish strikes | 4 on the shark: 9. The shark eats 3: its strikes are 3 bigger; the fall 2 |
| 8 | Strike 10 Through | draws a Rockfish, plays it; plays Nip on the shark: 7 | Lanternfish and Brittle Star strike | Brittle Star gulps 2 as it strikes and is 3/5. 4 and 3 on the shark: 0. The hunt breaks |

Won on turn 8 at 44 health: two inks (2 health and two draws), one Bite (2 health), 5 bites eaten by Maren's side, 3 by
the shark. What the fight asked: ink early while the floor is empty and a draw is cheap; the Bite on the one turn a
guard was the right order and Bold would have fired; which bodies to lose so the fall holds food for the Brittle Star;
and that the food left on turn 6 fed the shark on turn 7. T4 writes this fight as one test.

## 10. The foe (LN2029): both kinds

**Built first: the hunt with shown intents.** Kept from draft-2, section 9.1 and 9.2: eight families by their marks
(flashes, threads, teeth, lure, jaws, eye, slime, legs), three bosses that act from turn 1 and ramp (LN74: Broadbill,
Auntie Glim, Carmine), and the one hidden intent, a dark hunter's strike, which a lit floor shows (B5.23). Two changes:
a hunter's Feed grows its strikes and heals nothing; and Bold is section 3.4's. The twenty fights the simulation plays
are the cases of 14.5.

**Designed for T5's probe: the deck foe.** Kept from draft-2, section 9.3, with draft-codex's public hand: a rival hunt
that plays followers from a deck of twelve by a mana count that rises one a turn to four, its hand face up so the
search reads nothing hidden. Its hunter strikes for 1, and 1 more every third turn. The player's guards are named as a
posture and sent to strikes as they come, the biggest guard to the first. Engine: core S to M, module L. The joined
simulation did not play it under the decided rules (section 15.5).

**The pick and why.** Shown intents are built: they fit today's engine with no core change, every decision stays in the
player's turn, and the hidden intent needs them. Fork F1 is T5's: the deck foe is built if its fights read a wider gap
between the searching and the greedy player with no more turns that play themselves.

## 11. Mana, the button, the lean, the pool

### 11.1 The starter (LN2004, LN77)

Fourteen cards: three Glow sources, three Drift sources, Bosun, Whisk, three Rockfish, Curl Up, two Nip. Two colours
from the first fight, so the button and the lean have something to read. Every card taken beats a starter card.

### 11.2 Basic sources and the button (LN2030, LN2062e)

Between fights the player adds or removes a basic source of any colour, free (`T3-settings`).

**The button** sets how many basic sources the deck holds and of which colours, from the research's mathematics:

- the count: N/60 x (19.59 + 1.90 m) - 0.28 d, solved for the deck's spells, where m is their mean cost and d the cheap
  draw and colour fixing among them, and never fewer than four;
- each colour gets at least what its hardest card needs to be cast on curve nine times in ten, and the rest is split by
  coloured pips;
- the line, one sentence: **"8 sources: 4 Glow, 4 Drift, for a curve of 1.5"**; when a colour cannot meet its need
  inside the count, a second fact: "Heat is 2 short of casting Hot Plume on turn 4 nine times in ten.";
- the overrule: the player moves sources by hand after pressing, and the line then reads what the deck holds against
  the button's answer ("You hold 9 sources; the button says 11.").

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

**The lean's class, built whole.** Every offer of cards leans: a fight's reward of three, the shop's stock, an
Unknown's pick of three, a boss's rare offer. **The shop leans by its own weight**: 2, 2 and 1, gentler than a reward,
and one of its cards is always of a colour the deck lacks, so a second colour can be bought. **Where it stops:**
keepsakes have no colour and do not lean; the starter and the story's fixed gifts (the den, the kit) are not rolled;
the shop's one card of a missing colour leans the other way on purpose.

**Heat before Act 3 (LN2041).** Heat cards are in every act's offers from the first, at weight 1 while the deck holds
no Heat; the shop's missing-colour card and the bridges (Hairy Crab, Long Jet) carry it in. Only Heat's foes and look
belong to the Bottom. Whether a run can turn to Heat in time is not shown yet (section 17, item 3).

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
more, each cell rises in these proportions.

**Sources beyond the basic ones.** Never better than a basic one outright: each comes in rested or does a small thing
once. Three seams, one a pair of colours (a source of either colour; it gives nothing the turn it is laid), and one a
colour that touches the mechanic: Reef Edge (Glow; the floor stays lit the turn after it is laid), Drop-off (Drift;
when laid, put 1 into the fall), Hot Seep (Heat; when laid, Vent 1). They come from offers, not from the Gang page.
None was played in the simulation.

### 11.5 The shop and catch (LN2062b, c)

**The shop (the cleaners)** holds more than a reward and other cards: seven cards (five coloured by the shop's lean,
one of a colour the deck lacks, one of Maren's own), three keepsakes, and one clean-out, whose price rises each time it
is bought.

**Catch comes in ranges** and follows Slay the Spire's economy in proportion for now: a fight 10 to 20, a hard fight 25
to 35, a boss about 100; the clean-out at 75 and 25 more each time; a common at 45 to 55. These are LN2062's numbers
from memory. The seat that sets the numbers verifies each on that game's wiki; this stage did not.

### 11.6 Practice: an upgrade changes what a card does (LN2062d)

A practised card gains a clause or changes when it can be played. No practised form is one number raised.

| Card | Practised |
|---|---|
| Rockfish | It joins ready: it may strike or eat the turn it joins. |
| Whisk | Look at the top two; put any of them on the bottom. |
| Curl Up | And if that follower lives through the hunt's turn, it eats 1. |
| Nip | A foe it kills leaves 1 more in the fall. |
| Lanternfish | It may guard and still count as a Shoal striker this turn. |
| Sea Cucumber | It gulps as it guards, too. |
| Settle | And your biggest follower eats 1 now. |
| Lantern Shark | The fry joins when two or more Shoal followers strike. |
| Pelican Eel | Its own bites are doubled too. |
| Vent Keeper | It may vent before your strikes. |
| Black Water | It counts the ink you choose this turn. |
| Jet Away | It stops the next two hits. |

The simulation played a practised card as one number raised, so none of these is measured (section 17, item 4). The
measure is LN530's: where an upgrade is offered, it is chosen over a new card in a share of choices (fork F10).

## 12. Between fights, in brief

Kept from draft-2, section 11, with these changes:

- **The map** (11.1): as written. Catch and prices are 11.5's ranges here.
- **The Unknowns** (11.2; LN2043): twelve across the run, five, four and three by act; **a page holds at most two**, so
  Act 3's three are still drawn. Each way shows its cost and gain on its button; a price in health never ends the run.
- **The deeds** (11.3; LN2042): **Bring everyone through** is the gang's own two, Bosun and Whisk, on the floor at the
  win, since a game of trades cannot ask that nobody die. **Don't get touched**: no hit reaches Maren; an inked strike
  halved to 0 does not count as a hit. **Win in a crowd**: five followers or more at the win, read in every fight.
- **The kit** (11.4): as written, as followers on Maren's side when Carmine's fight opens; the squid fed in Act 2 comes
  3/3 where the one from Act 3 comes 1/1.
- **The whale**: Carmine's fight opens with 20 in the fall.
- **Maren's arms** are no longer a count of the fight. They are her hand's limit: eight, and seven from Act 3.

## 13. Terms (LN2011, LN2046)

Each rule word is a term in the wiki data with a popout line (`id`, `name`, `kind`, `short`, `page`, `rules`, `makes`,
`reads`), in `yard/games/pelagic/wiki/terms.ts`.

| Term | Kind | The popout's one sentence |
|---|---|---|
| The fall | term | What died this fight, sunk to the floor as food for whoever eats first. |
| Eat | order | This follower rests this turn and eats up to 2 from the fall; each bite is +1/+1 until the fight ends. |
| Grown | status | How much this one has eaten this fight: that much bigger. |
| Gulp N | keyword | Eats up to N from the fall as it strikes, without resting. |
| Rich N | keyword | Leaves N more in the fall when it dies. |
| Tend N | keyword | Instead of striking, it rests and puts N in the fall. |
| Vent N | keyword | Take up to N from the fall; the hunter takes 4 for each. |
| Shoal | keyword | When it strikes, +1 power for each other Shoal follower striking with it. |
| Through | keyword | What its blocker or guard does not stop goes on: to the hunter, or for a foe's strike, to Maren. |
| Shell N | keyword | Takes N less from each strike. |
| Dazzled, Grabbed | status | This kin cannot block this turn (Grabbed: nor act). |
| Ink | term | Maren's cloud: strikes that reach her this turn are halved, and the bill comes next turn. |
| Inked | status | How many times Maren has inked this fight: her own cards count it, and so does the next bill. |
| Maren's Bite | term | 2 of Maren's health for 1 of the hunter's, past every kin. |
| Bold | status | How many times the hunter has grown bolder: each time its strikes grow by one more, and they go Through. |
| Lit | status | The floor is lit this turn: dark hunters show their strikes. |
| Beckon, Gape, Twice, At light | intent marks | section 3.2, step 3 |
| Strike, Feed, Call, Grow, Guard | intents | section 3.2, step 3 |
| follower, trick, source, kin, hunter, new, rested, spent pile | terms | section 3.1 |

**Kept unnamed for players to find (LN238).** That a chump block feeds next turn's Gulp. That killing a kin that shows
Feed starves the hunt. That the Bite holds Bold off. That a first ink on an empty floor costs a draw you could not have
played. That the giant squid's fight is played dark.

**Words kept away from Magic's.** No term uses Food, Devour, Scavenge, Trample, Flash, Reach or Lure. Every card title
of the pool is checked against Magic's card list at T4; this stage checked none of them.

## 14. The plan (T4 writes this as `yard/games/pelagic/bible/plan.ts`)

### 14.1 Modules, growth, archetypes, hub

- `mechanics`: `{ defining: "fall", risk: "ink" }`.
- `growth`: sources (one laid a turn), the floor (followers that stay), grown (bites eaten from the fall), the deck
  (cards taken, bought and cleaned out; sources set by the button), practice (a practised card does something more),
  keepsakes.
- `archetypes`: `["shoal", "gorge", "vent", "ink"]`. Ink is listed as the fourth line and is not yet a route (8.1).
- `hub`: `["the Gang page"]`: basic sources added and removed, and the button. The Rest, the cleaners, the Treasure and
  the Unknowns are stops.
- Core mechanics, by the counts they are made of (`CountDef.mechanic`): **mana** (mana by colour); **the fall** (the
  fall, grown, sunk by you this turn); **the hunt's nerve** (Bold); **the ink** (inks this fight).
- The risk resource: inks this fight, billed in draws and health.
- The routes and their scalers are 8.1; the statuses, 8.4.
- `leans`: reward 3, 2, 1; shop 2, 2, 1 (11.3). `kept`: the hand, to eight, then seven.

### 14.2 The promises, each with the test that proves it

| # | Promise | T4's test |
|---|---|---|
| 1 | One source a turn is laid from the hand; each source gives one mana of its colour every turn; unspent mana is gone at the turn's end. | lay two in a turn: the second is refused with its reason; mana over three turns of the example fight |
| 2 | A cost's coloured part is paid only by that colour, and a card that cannot be played says which colour is short. | Hot Plume with two Drift and two Heat sources, and with four Drift |
| 3 | The hand is kept between turns; above eight cards (seven from Act 3) the extra are spent at the turn's end, the ones Maren picks and then the newest; a draw draws nothing while ten cards are in the hand. | the example fight's turns 6 to 8 (Nip held); a hand of ten at a turn's end in Act 1 (the two newest spent) and in Act 3 (three); the same with two cards named in `;spend:`; Feel Around played from a hand of ten draws one |
| 4 | A follower stays on the floor. The turn it joins it may guard or wait and cannot strike, eat or tend. | each order named for a new follower; `problem` in words |
| 5 | Each ready follower takes one order a turn; a follower not named waits. | every payload `menu` and `grow` give on the example fight's turns passes `problem`; a follower named twice is refused |
| 6 | Whatever dies in a fight, on either side, puts its printed toughness, at most 3, into the fall, and Rich N more; a body swallowed by Gape leaves nothing. | a Rockfish, Bosun, a 1/5 isopod, a Grenadier and a kin each killed; a guard swallowed |
| 7 | Eating rests a follower and takes up to 2; each bite is +1/+1 until the fight ends; Gulp N eats as it strikes without resting. | the example fight's turns 2, 4 and 8 |
| 8 | The hunt eats after you: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite, and nothing heals in a fight. | the example fight's turns 4 and 7; a scan of the pack for a heal inside a fight |
| 9 | The kin block by the rule on the screen, and the blocks drawn before the turn ends are the blocks that happen. | `forecast` on every listed payload of twenty planted floors, held to what the round then does |
| 10 | A guard takes the strike it was set against; several may meet one strike, smallest first; Through carries the rest to Maren; a guard deals its power back to a kin and never to the hunter. | two guards on one strike; a Through strike of 7 on a 2/2; a guard on the hunter's strike leaves its health as it was |
| 11 | Damage on followers and kin wears off before your next turn; the hunter's wounds stay. | a kin hurt and not killed is whole next turn; the hunter is not |
| 12 | The hunter at 0 wins the fight and its kin flee; an empty deck takes the spent pile and never loses. | a hunter felled behind three kin; a fight run past the deck's end |
| 13 | Bold: at the end of your turn, if the hunter lost no health this turn and a follower that could have struck did not eat, its strikes grow, by one more each time, and carry Through. It fires on no turn number, and never on a turn no follower of yours could strike. | planted turns: all guard; all eat; one strikes a kin wall; the Bite alone; turn 1. The count and the shown strike after each |
| 14 | Maren's Bite: at any turn's end with more than 2 health, 2 of hers for 1 of the hunter's, past every kin. | the example fight's turn 3; a hunter behind four ready kin; refused at 2 health with its reason |
| 15 | Ink: once a turn; every strike that reaches Maren in that hunt's turn is halved, rounded down, and the screen shows the halved numbers first. | the example fight's turns 1 and 2; `forecast` with and without the flag |
| 16 | The nth ink of a fight costs the next turn's draw and 2 x (n - 1) health, shown on its button; an ink whose bill would take Maren to 0 cannot be chosen. | three inks in a row; the third refused at 4 health with its reason |
| 17 | Ink changes nothing of the fall: it bills only through the draw, a flagged hit and a status on Maren. | an ink every turn for ten turns, `fall`'s state compared before and after each `ink` member; a planted `ink` that takes 1 from the fall is stopped by the engine's L62 comparison |
| 18 | The fall, every grown body, Bold and the inks are gone when the fight ends, and nothing pays for a fight's length. | all four after a won fight; the reward of a fight won on turn 5 and on turn 25 |
| 19 | The fight opens on six cards and a draw on turn one; six with no source, or nothing but sources, are dealt again once, free, and the screen says so. | planted decks for each case; a second bad six is kept |
| 20 | The button sets the count and colours of basic sources from the deck's spells and says its answer in one line; a change by hand stands, and the line then reads what is held against the answer. It is offered wherever the deck changes. | the starter's line; the example deck's line ("8 sources: 4 Glow, 4 Drift, for a curve of 1.5"); the short-colour fact; the line after a hand edit; its presence on each screen of 11.2 |
| 21 | Every offer of cards leans to the deck's colours by its stated weight and never to nothing; the shop always shows one card of a colour the deck lacks. | the share of each weight over many keyed offers against 3, 2, 1 and 2, 2, 1; a card of weight 1 appears; the shop's missing colour |
| 22 | Vent takes food from the fall and the hunter takes 4 for each; the Vent Keeper vents only what your side sank this turn. | Spout on a fall of 2 and of 6; a Keeper with food the hunt's dead left |
| 23 | Shoal: +1 power for each other Shoal follower striking with it. | three Lanternfish striking; one of them guarding |
| 24 | A dark hunter's strike shows its number once the floor is lit this turn; nothing else is hidden. | the dragonfish before and after a Glow source is laid |
| 25 | Every state the hunt can drive the floor into has an answer the player always holds: a wall of kin, the Bite; a full fall under a Feed, eating first; an empty floor, ink; Bold, a strike or the Bite. | each planted, a searching player wins from it; no fight reaches the turn cap |
| 26 | No card of the first pool aims at one of Maren's followers: a card that helps one says on its face which it picks. | a scan of the pack's aims; Curl Up with two followers of equal size picks the first to join |
| 27 | A practised card does something its plain form does not. | each row of 11.6 as an example; a scan for a practised form that differs by one number only |

### 14.3 The forks, each with its measure and direction

T4 builds each fork's first arm as the default and the other arm behind a tuning switch. T5 runs them.

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| F1 `foe` (LN2029) | the hunt with shown intents | the deck foe with a public hand (section 10) | the searching player's lead over the greedy one in fights, and the share of turns that differ from the proposed orders: the deck foe is built if both are higher with it |
| F2 `ink-bill` | the draw and 2 x (n - 1) health | the draw alone; or 3 health a step | inks a fight by the searching player between one a fight and one a turn; a second ink in some fights and not most; forbidding ink costs runs |
| F3 `bold` | by one more each time, with Through | a flat +1, no Through | the never-striking player's fights at the turn cap: none; the searching player's fights won: unchanged |
| F4 `hunter-feed` | its strikes grow 1 a bite | it heals 3 a bite (draft-2) | turns a fight and fights at the turn cap: no higher with the built arm |
| F5 `eel` | every bite its other followers eat is doubled | only bites gulped while striking | Gorge with partners over Gorge alone three times: higher is the arm to keep; the height with partners is not lowered to get it |
| F6 `vent-pay` | 4 a food | 2 a food | Vent with its partners over the same partners without the Keeper: above 1 |
| F7 `ink-line` | Black Water as a one-shot | lasting: each inked turn the hunter takes 2 for each ink this fight, **only while a follower of yours struck this turn** | Ink with partners over Ink alone: above 1, and alone under `routes.line`. Lasting with no condition read 2.8 alone and is refused (15.3) |
| F8 `colours` (LN2059a) | weights 3, 2, 1; scalers at two pips | weights 4, 2, 1; or scalers at one pip | win rates of a one-colour, a splash and an even deck on Hard under the strong policy: the splash highest |
| F9 `stacking` (L26) | Whisk's look alone | a second look in the pool: draft-codex's Look Ahead or draft-3's Pick Through | health saved by the second look in a deck against the first: the second saves more |
| F10 `practice` (LN2062d) | the forms of 11.6 | each card's one number raised | where an upgrade and a new card are both offered, the share that takes the upgrade: higher with the built arm, and not near none |
| F11 `opening` | six cards, limit eight, a draw on turn one | seven and seven; or no draw on turn one | turns with nothing to play in the first three, and fights lost with sources unlaid: lower with the built arm |
| F12 `shop-lean` (LN2062b) | 2, 2, 1 and one card of a missing colour | the reward's 3, 2, 1 and no fixed card | the share of runs that end with a second colour's sources, and with Heat: higher with the built arm |

### 14.4 Every count the screen keeps

Each is a `CountDef` of its module. `raisedBy`, `loweredBy` and `does` are its claims. Maren's health, the hunter's
health and Block are the chassis's.

| Count (module) | Mechanic | Says | Raised by | Lowered by | Does, and where in the turn | The decision only it asks |
|---|---|---|---|---|---|---|
| **Mana by colour** (`fall`) | mana | "Each source gives me one of its colour a turn." | turn (each source, at the start), card (Change Colour) | card (paying a cost), turn (empties at the end) | `keeps` at card: taken away, nothing is cast | which cards this turn, and which source to lay |
| **The fall** (`fall`) | the fall | "What died sinks here; whoever eats first grows." | turn (deaths in the strikes), foes (deaths in the hunt's turn), card (Settle, What Falls), turn (Tend) | turn (Eat, Gulp), foes (Feed), card (Vent, Gobble) | `count` at turn-end (what an eater takes) and at the foes' turn (what a Feed takes); `hurts` at card and turn-end through Vent | eat it, burn it, or leave it to the hunt |
| **Grown** (`fall`, on each body) | the fall | "That one ate three, so it is three bigger till the fight ends." | turn (each bite), foes (each bite of theirs) | none; gone at the fight's end | `hurts` and `keeps` at turn-end (its strikes) and at the foes' turn (its guard); on the hunter, `costs` at the foes' turn | which follower eats, and whether it strikes this turn instead |
| **Sunk by you this turn** (`fall`) | the fall | "What my side put on the floor this turn: the Keeper burns that much." | turn (your followers' deaths, Tend), card (Settle, What Falls) | turn (empties at the end; the Keeper's Vent) | `hurts` at turn-end through the Vent Keeper; drawn on the Keeper, not as a standing gauge | which of mine to lose or rest for the Keeper |
| **Bold** (`fall`, on the hunter) | the hunt's nerve | "If I sit back it gets braver, and braver faster each time." | turn (a turn's end that cost the hunter nothing while a follower that could strike did not eat) | none | `costs` at the foes' turn: its strikes are bigger by the sum so far, and go Through | strike now with what I have, bite, or set up |
| **Inks this fight** (`ink`) | the ink | "Each ink halves this turn's hits. The next one costs a draw and more blood." | turn (the ink, at the end) | none; gone at the fight's end | `keeps` at the foes' turn (strikes halved); `hand` and `costs` at turn-start (the bill); `hurts` at card (Black Water, Long Jet, Out of the Cloud) | whether this turn's strikes are worth my next draw |

Two counts never do one job (LN174). The fall is shared and asks who gets it and in what form. Grown belongs to one
body. Bold is the price of the next quiet turn; grown on the hunter is what it has eaten. Inks is a price Maren
chooses; her health is the stake. No count ticks by the turn (all three judges): each is raised by a deed. No count
pays only at a far number: the first bite, the first ink and the first food vented each pay.

### 14.5 What a check counts

The probe pack T4 writes is the pool the simulation played. The game's pool is A3's (11.4); the target is
`content.counts` in `yard/harness/targets.ts`.

| Count | In T4's pack |
|---|---|
| cards | 40 kinds: 5 starter kinds, 3 basic sources, 32 of the pool (7 Glow, 10 Drift, 8 Heat, 7 of Maren's own), and the fry token |
| keepsakes | 12: the ten of 8.3 and the two boss keepsakes |
| enemies | 26 kinds: 20 hunters (17 of the fights below and the three bosses) and 6 kinds of kin (squid, thread, small light, drawn fish, hagfish, isopod) |
| encounters | 20: three plain fights an act (9), hard fights 3, 3 and 2 (8), Broadbill, Auntie Glim, Carmine |
| statuses | 9 (8.4) |
| growth systems | 6 |
| routes | 4 lines, of which 3 are claimed as routes (8.1) |
| promises | 27 |
| forks | 12 |
| counts on the screen | 6, beside the chassis's health and Block |

### 14.6 `scalesSaid`: how a card's words say each count

| The count `scales` names | The words on a card |
|---|---|
| `the fall` | "Vent the whole fall", "double the fall" |
| `food taken from the fall` | "Vent N", "Gulp N", "eats up to N" |
| `sunk by you this turn` | "as much as your side sank this turn" |
| `bites your other followers eat` | "each bite your other followers eat" |
| `Shoal followers striking` | "Shoal", "your other Shoal strikers", "when three or more Shoal followers strike" |
| `inks this fight` | "for each ink this fight" |

Nine cards state a count: Lantern Shark, Pelican Eel, Vent Keeper, Hot Plume, What Falls, Spout, Black Water, Out of
the Cloud and Long Jet, and every Shoal follower by its keyword. A card that puts a fixed 3 into the fall grows with
nothing and states nothing.

### 14.7 What T4 builds first

1. `fall` with promises 1 to 12 and the starter: sources, mana, followers on the module's board, the payload, the
   round's order, the kin's block rule, sinking, eating, the hunt's Feed.
2. Section 9's fight as one test, turn by turn.
3. `ink` (promises 15 to 17) with the L62 test, and 6.4's five checks.
4. Bold and Maren's Bite (promises 13, 14, 25), with the never-striking player as a test that no fight reaches the turn
   cap.
5. The three acts' hunts and bosses (promises 9, 10, 24), kin as chassis foes.
6. The pool of 8.1 and the keepsakes; `scales`, `counts`, `cardText`, `forecast`, `value`; the terms.
7. The Gang page and the button (promises 19, 20), the lean (21), behind the asks of 6.3; where an ask is open, T4 says
   what stood in.
8. `bible/plan.ts` from this section, the forks as `bible/forks.json`, and the practised forms (promise 27).

## 15. The joined simulation

A throwaway simulation in this seat's scratch folder: draft-2's fight and run (its map, rewards leaning 3, 2, 1, Rest,
cleaners, keepsakes), with the rules changed to this document's. It is not the engine and no harness check read it.
Seeds are its own dev and confirm pools; no frozen seed was read. Every cell is 200 runs or 200 fights; intervals are
95%. Three players: random, greedy (one-step best) and searching (draft-2's beam over orders, with ink and the Bite off
and on).

**What changed against draft-2's simulation.** The arms are gone. Ink is a flag of the turn's end with its rising
bill. Maren's Bite. The hunter's Feed grows its strikes and heals nothing. A guard deals nothing back to the hunter.
Bold as 3.4. Vent pays 4. The Keeper vents what Maren's side sank that turn; Hot Plume vents the whole fall. Maren's
cards read inks. A two-colour starter.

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
| as decided | 21.5% [16.4, 27.7] | 18.5% [13.7, 24.5] |
| eating forbidden | 1.5% [0.5, 4.3] | 0.5% [0.1, 2.8] |
| the fall empty | 1.0% [0.3, 3.6] | 1.5% [0.5, 4.3] |
| ink forbidden | 13.5% [9.4, 18.9] | 14.0% [9.9, 19.5] |
| Maren's Bite forbidden | 14.0% [9.9, 19.5] | 14.0% [9.9, 19.5] |
| no button (the starter's six sources kept) | 11.0% [7.4, 16.1] | 10.0% [6.6, 14.9] |

The fall is the game: without it the run is lost. Ink and the Bite each read lower when forbidden in both pools; on
the confirm pool each interval overlaps the decided one, so each is a likely cost and not a proved one at this size.
The button reads as worth half the runs.

### 15.3 The scalers, assembled (J3)

Hard fights and bosses in turn, Maren's and the hunter's health times the harness's stress (`routes.stress`), kin left
as they are (`T3-stress-hunter`). Each cell is the deck's damage a turn in the late window over the starter's in the
same window (`T3-routes-board-growth`: the starter's own late-over-early ratio reads 5.9 and 5.4, so the harness's
shape cannot tell a route from a floor filling up). dev, then confirm.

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
  1.50 alone three times: a lower height and the same shape, so it was dropped (bold judge).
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

The deck foe under the decided rules (draft-2's R5 read it under its own). The practised forms of 11.6: a practised
card is one number raised. Sources beyond the basic ones. The shop's own lean and its card of a missing colour. Catch
in ranges. The Unknowns' ways. The two boss keepsakes. The pool at 11.4's sizes: it plays 32 cards. A one-colour, a
splash and an even deck apart (F8). Its searching player is a beam of its own, not the harness's strong policy. The
hand's limit at seven from Act 3: it spent the newest above eight in every act, after the hunt's turn, with no pick.

## 16. Decisions an owner could have been asked

| # | Decision | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The definer is draft-2's fall. | draft-codex's falling card; draft-4's Light | 15.2: runs fall to about 1% without it; the rows judge's first; the most of Magic's table | section 2's table |
| 2 | The risk is draft-4's ink, read by Maren's cards. | draft-2's arms; no second module | 15.1, 15.2: paid 1.5 times a fight; lower runs when forbidden | fork F2 |
| 3 | Bold rises by one more each time and carries Through. | a flat +1 | 15.4 | fork F3 |
| 4 | The hunter's Feed grows its strikes; nothing heals in a fight. | it heals 3 a bite | LN154; no fight at the cap in 15.1 | fork F4 |
| 5 | Maren's Bite is always held. | a card in the starter | LN154; 15.2 | drop the `;bite` flag and add the card |
| 6 | The Pelican Eel doubles every bite of its other followers. | only gulped bites | 15.3 | fork F5 |
| 7 | Vent pays 4 a food. | 2 | 15.3 | fork F6 |
| 8 | Ink is not claimed as a route. | claim four routes | 15.3 | fork F7 |
| 9 | Shown intents are built first. | the deck foe | no core change; LN2029 leaves the pick to T5 | fork F1 |
| 10 | Kin are chassis foes; followers are the module's. | both in the module | every card's aim at a kin works today | 6.3, `T3-stress-hunter` |
| 11 | No card of the first pool aims at one of Maren's followers. | wait for an aim | buildable judge | `T3-follower-aim` |
| 12 | The starter holds two colours. | one colour | the button and the lean need two to read (LN2059a) | 11.1 |
| 13 | The pool is 14 a colour in the slice and 28 in the full game. | draft-4's 28 and no slice number | 11.4's reason; not measured | `content.counts`, in proportion |
| 14 | The shop holds seven cards and leans 2, 2, 1 with one card of a missing colour. | the reward's weights | LN2062b; not measured | fork F12 |
| 15 | A practised card changes what it does. | one number raised | LN2062d; not measured | fork F10 |
| 16 | Bring everyone through reads the gang's own two. | no follower dies | LN2042: trades feed the fall | section 12 |
| 17 | The hand is kept by the chassis's static. Above eight, then seven, `fall`'s turn end spends the extra, Maren's pick and then the newest; `handCap` stays the chassis's 10. | a core flag; or `handCap` at eight and a `draw` member that reads the act, so a full hand draws nothing | buildable judge; the referee's G1: `handCap` stops a draw and spends nothing, and a `draw` member governs only the turn's draw, not a card's; Magic spends down at the turn's end, the player's pick (LN2003) | ask `T3-hand-kept`, filed by draft-1 and not needed; or set `handCap` to eight, drop `;spend:`, and promise 3 becomes "a full hand draws nothing" |
| 18 | An ink whose bill would kill cannot be chosen. | it can, and ends the run | a price shown should not be a trap (LN319) | promise 16 |

## 17. Open, worst first

1. **Two of the lines read weakly as routes.** Gorge's partners add little over the Eel alone, and Vent's height is low
   (15.3). The cause is the mechanic's own: the fall feeds any eater in any fight. Levers: F5, F6, and a Gorge scaler
   that counts food Maren's side made, not all food. T5 reads them in the engine against `routes.line`.
2. **Ink is a risk that is paid, and not a line.** Its one-shot readers do not scale in a per-turn measure and its
   lasting form scales alone (15.3). Fork F7 names the form to try. Until then the plan's fourth archetype is a
   package.
3. **Heat is not ridden.** No win of the simulation rides Vent, and Vent is 1% of the searching player's damage (15.1).
   LN2041's worry stands unanswered by play: Heat is offered from Act 1 at the lowest weight, and nothing shows a run
   turning to it in time. Levers: F6, F12, the shop's missing-colour card.
4. **Practice is unmeasured.** The forms of 11.6 were not played (15.5). Fork F10.
5. **One colour, a splash and an even mix were not played apart** (LN2059a). Fork F8.
6. **Ink's worth to a run is likely and not proved on the confirm pool** (15.2): the intervals overlap at 200 runs.
7. **The deck foe was not played under the decided rules** (15.5). Fork F1.
8. **Seven asks are open** (6.3). T4 can build the fight with all of them open; the button's screens, the lean and
   free source edits stand in or wait.
9. **The pool's sizes, the shop's stock and catch's ranges are stated, not measured**, and the ranges are not verified
   on the wiki (11.4, 11.5).
10. **No card title was checked against Magic's card list** (section 13).
