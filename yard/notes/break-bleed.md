# Breaking Act 1 with Bleeding and the statuses (break-bleed)

The plan: stack Bleeding, spread it, cash it in, with Exposed and Shaken in support. Four whole Act 1 runs on Hard
with the text game (`pnpm play:session`), all choices mine: two on loose and two on extra loose. Then fight-only
replays of the builds the runs left, the starter deck, and the same builds with the missing Bleeding cards forced in.
The game is `yard-core2` at 96032629. No code was changed. All numbers are measured unless marked.

## How to read the game states below

Each run is a **day table**: the board's choice, the case, the case turn it closed on, and the HP before and after.
Each fight that matters is a **turn table**. A row is one of my turns and what followed it:

- `E` is the energy I had (`+1` is Rap Sheet or a drink).
- `played` lists the cards I played, in order, with the damage each did (`x4` means four hits). `[B+3]` means it
  added 3 Bleeding.
- `spent` lists the spent cards and what their symbols filled.
- `enemy after` is the main enemy's HP after my cards, then the Bleeding tick at his action (`-bleed 13`).
- `me` is my HP at the end of that enemy turn.

The options I did not take are named only where the choice mattered.

## The four runs

### L1: loose, seed 1000003 (the first dev seed, not chosen): lost to Big Sal on day 10

No Bleeding card was offered in any of the 21 card offers, and the Fence had none either. I drafted utility, studied
only on day 9, and went in with a near-starter deck.

| day | choice | case | closed | HP |
|---|---|---|---|---|
| 1 | cold open | Fulton Street | t4 | 70 -> 63 (+3) |
| 2 | Dips on the Trolley | street | t5 | 66 -> 49 |
| 3 | Ninth Street | | t4 | 52 -> 42 |
| 4 | Chalk on the Water Tower | | t3 | 45 -> 40 |
| 5 | Wine Cellar | | t2 | 43 -> 43 |
| 6 | Fence (Theory, Bourbon) | | | |
| 7 | Smoke Over Tar Street | | t4 | 46 -> 43 |
| 8 | Sorkin | | t4 | 46 -> 26 |
| 9 | Study (Rough Up, Loose Lips) | | | |
| 10 | **forced**: Big Sal | elite | lost t5 | 29 -> 0 |

On day 10 the board read: `Today you can only follow Big Sal's Back Office: on Hard the act's first elite lead must
be followed by day 10 (rule 132).` Up to that morning, the lead had said only `Open until day 10`. On the last turn I
had 16 Block against 29 incoming: `Goon: you take 7. Mugger: you take 5. You go down on turn 5.`

### L2: loose, seed 1000675 (picked by the offer scan, below): won, 65/70 after the boss heal

| day | choice | case | closed | HP | took |
|---|---|---|---|---|---|
| 1 | cold open | Somebody's Been in Her Room | t3 | 70 -> 65 | Every Angle |
| 2 | Brakeman's Tab | Chalk on the Water Tower | t4 | 68 -> 68 | skip |
| 3 | Study (Rough Up+, Every Angle+) | | | | |
| 4 | Big Sal | elite | t5 | 70 -> 66 | Ward Boss's Card, Everybody Freeze |
| 5 | Jungle | | t4 | 69 -> 62 | Cheap Shot, Pick the Lock (optional step) |
| 6 | Fence | | | | Get Under His Skin, Theory |
| 7 | Twelve Dollars | elite | t4 | 65 -> 46 | Switchblade, Dead to Rights |
| 8 | Study (Theory+, Cheap Shot+) | | | | |
| 9 | School on Cable Street | elite | t5 | 49 -> 27 | Dime Novel, Sucker Punch |
| 10 | Fire Bell | Smoke Over Tar Street | t3 | 30 -> 17 | Bathtub Gin |
| 11 | Rest +21 | | | 41 | |
| 12 | The Ledger Cage (198 HP) | boss | t8 | 41 -> 20 | Late Hours, Everybody Freeze |

This deck pays out on statuses, not on Bleeding. Every Angle+ counts each different status on its target, and rule
78 counts the enemy's own Grit as one: `[100] play Every Angle+ #12 -> The Professor 4 > The Professor 4 takes 37.
> The Professor 4 is defeated.` Bleeding came only from Cheap Shot+ and Switchblade.

### X1: extra loose, seed 1000381 (The Long Con offered by the cold open): won, 64/70 after the boss heal

| day | choice | case | closed | HP | took |
|---|---|---|---|---|---|
| 1 | cold open | Fulton Street | t3 | 70 -> 70 | **The Long Con** |
| 2 | Rats in the Coal Cellar | street | t5 | 70 -> 70 | skip |
| 3 | Study (Long Con+ costs 0, Rough Up+) | | | | |
| 4 | Wedding Band | Sorkin, passed by fighting | t5 | 70 -> 60 | Shoe Leather |
| 5 | Big Sal (80 HP) | elite | t6 | 63 -> 29 | **Rap Sheet**, Spit on Your Hands |
| 6 | Fence | | | | Rumor Mill |
| 7 | Jungle | | t4 | 32 -> 32 | skip |
| 8 | Rest +21 | | | 56 | |
| 9 | Twelve Dollars (77 HP) | elite | t5 | 56 -> 40 | Bellboy's Tip, Shoe Leather |
| 10 | School (Professor 99 HP) | elite | t6 | 43 -> 19 | Ward Boss's Card, Cheap Shot |
| 11 | Rest +21 | | | 43 | |
| 12 | **The Roofs** (242 HP, warned) | boss | t6 | 43 -> 13 | Late Hours, Back Alley Rules |

In the rat cellar and Sorkin's back room, the crowds died to stacked Bleeding while I spent cards on the case:
`Ragpicker 1 loses 3 to Bleeding. Ragpicker 1 is defeated. Ragpicker 5 loses 7 to Bleeding.`

The boss, X1 (The Roofs: 3 boot/key, then 5 lips/book with the kill, then 2 + 2):

| T | E | played | spent | Ragman after | me |
|---|---|---|---|---|---|
| 1 | 3 | Long Con+, Rough Up+ 14 [Exp 3], Cheap Shot 9 [B+3] | Spit + Duck: lofts 3/3, Grit 1 | 219, -bleed 3 -> 216 | 33 |
| 2 | 3+1 | Gumshoe 7, Snoop, Sweet Talk, Shoe Leather 12 | Rumor Mill + Shot: debts 3/5 | 197, -bleed 6 -> 191 | 27 |
| 3 | 3+1 | Rough Up+ 22, Jab 10, Shoe Leather 12 | Shot + Case File: debts 5/5, debtors flee | 147, -bleed 9 -> 138 | 21 |
| 4 | 3+1 | Cheap Shot 10 [B+3], Gumshoe 7, Duck, Duck | | 121, -bleed 15 -> 106 | 21 |
| 5 | 3+1 | Rumor Mill, Jab 10, Shoe Leather 12 | Spit + Snoop: held (rule 28), Grit 2 | 84, -bleed 18 -> 66 | 13 |
| 6 | 3+1 | Cheap Shot 12 [B+3], Spit 13, Jab 12, Gumshoe 9 | Rumor Mill: held | 20, -bleed 20 -> dead | won |

`[182] ... > The Ragman 3 loses 20 to Bleeding. > The Ragman 3 is defeated. > Defeat the Ragman is filled. > Held: 2 on
The ledger's last page (2). ... > Case closed on turn 6.` Bleeding did 71 of the boss's 242 HP (29%).

### X2: extra loose, seed 1001641 (The Long Con offered by the cold open): won at 3 HP, 63/70 after the heal

| day | choice | case | closed | HP | took |
|---|---|---|---|---|---|
| 1 | cold open | Night Court | t4 | 70 -> 70 | **The Long Con** |
| 2 | Two Drunks Swinging | street | t4 | 70 -> 53 | Sucker Punch |
| 3 | Study (Long Con+, Rough Up+) | | | | |
| 4 | Brakeman's Tab | Chalk | t3 | 56 -> 48 | Cheap Shot |
| 5 | Gray Homburg | | t5 | 51 -> 34 | Every Angle |
| 6 | Rest +21 | | | 58 | |
| 7 | Twelve Dollars (77) | elite | t5 | 58 -> 31 | **Calling Card**, Flurry |
| 8 | Rest +21 | | | 55 | |
| 9 | Big Sal (80) | elite | t6 | 55 -> 44 | Umbrella, Everybody Freeze |
| 10 | School (Professor 99) | elite | t5 | 47 -> 32 | Sleeve Holdout, Lucky Break |
| 11 | **forced**: Jungle | | t3 | 35 -> 27 | Spit on Your Hands |
| 12 | The Ledger Cage (242) | boss | t7 | 30 -> 3 | Retainer |

On day 11 the board read: `Today you can only follow The Jungle Under the Viaduct: the act's midpoint lead must be
followed on day 11 if it is still open (rule 120).` I had planned to Rest. Until then the lead had said `Open until day
11 ... Cold: never goes cold.`

The boss, X2 (the Ledger Cage):

| T | E | played | spent | Ragman after | me |
|---|---|---|---|---|---|
| 1 | 3 | Snoop, Every Angle 15, Jab 9 | Sweet Talk: debts 1/3 | 218 | 30 (Umbrella's 8 Block) |
| 2 | 3 | Long Con+, Everybody Freeze, Sucker Punch 4x3, Flurry 4x4 | Spit: Grit 1 | 190 | 30 |
| 3 | 3 | Rough Up+ 22 [Exp 6], Cheap Shot 10 [B+3] | Lucky Break + Duck: debtors flee, cage 1/2 | 158, -bleed 7 -> 151 | 20 |
| 4 | 3+1 | Spit 12, Jab 10, Gumshoe 7 | Jab: cage 2/2 | 122, -bleed 10 -> 112 | 10 |
| 5 | 3 | Duck, Every Angle 31, Sucker Punch 6x3 | Case File + Rough Up: Dot's page 2/5 | 63, -bleed 13 -> 50 | 3 |
| 6 | 3 | Cheap Shot 10 [B+3, 19], Flurry 6x4, Duck | Lucky Break + Snoop: Dot's page 5/5 | 16, -bleed 16 -> dead | 3 |
| 7 | 3 | | Flurry: rag chute 2/2 | case closed | 3 |

On turn 6 the Ragman's HP was 16 and his Bleeding 16, so he died at his own action, before his 12 could land. The two
Ragpickers that came in did not act before I closed the case (rule 54). Bleeding did 46 of 242 (19%).

## What was asked

### The biggest single turn

| run | turn | how | total |
|---|---|---|---|
| X1 | boss T6 | Cheap Shot 12, Spit 13, Jab 12, Gumshoe 9, then Bleeding 20 at his action | 66 |
| X2 | boss T5 | Every Angle 31 (Grit, Exposed, Bleeding: 3 statuses, Exposed x1.5, my Grit 1), Sucker Punch 18, then Bleeding 13 | 62 |
| L2 | boss T6 | Theory+ 7x4 (4 symbols in hand, Grit 1 from Dead to Rights), Cheap Shot+ 12 and Switchblade 2, Gumshoe 7 | 49 |
| L2 | one card | Every Angle+ on the Professor: 5 + 5 x 4 statuses (his Grit counts), x1.5 | 37 |

With the pieces the seeds did not offer forced in (fight only, the expert bot, Hard): my extra loose builds plus Rub Salt
In, Twist the Knife, Con Artist and Switchblade have a best turn of 113/168/204 (median/P90/max). On the Ragman, The
Long Con stacks Bleeding, Rub Salt In doubles it, and Twist the Knife cashes it at +4 a stack through Exposed. The loose
build with The Long Con, Rub Salt In and Twist the Knife reaches 74/100/135.

### Turns to kill each elite and the boss

Turns are counted from the enemy's arrival to his death. The case closed on the turn in brackets.

| run | Big Sal | Peacoat | Professor | Ragman | HP lost: elites, boss |
|---|---|---|---|---|---|
| L2 loose | 3 (t5) | 2 (t4) | 4 (t5) | 7 (t8), 198 HP | 4, 19, 22; 21 |
| X1 extra loose | 5 (t6) | 3 (t5) | 5 (t6) | 6 (t6), 242 HP | 34, 16, 24; 30 |
| X2 extra loose | 3 (t6) | 4 (t5) | 4 (t5) | 6 (t7), 242 HP | 11, 27, 15; 27 |

I took every elite in L2, X1 and X2: the risky route. In all three runs I entered the boss at 30 to 43 HP, which is
why each boss cost me more than the 15 to 22 HP target. The kill speed (6 to 7 turns) beats the 8 to 10 turn target.

Fight only, the expert bot playing each build 40 times per elite and boss form at 70 HP (n = 120 fights a row; one or
two fixed builds, so the spread is shuffles only):

| build | tuning | elite: kill turn, HP lost | boss: kill turn, HP lost | boss best turn med/P90/max | boss Bleeding share, stacks at t6 |
|---|---|---|---|---|---|
| L2 as built | loose | 4.8, 10.4 | 8.7, 22.2 | 55/73/91 | 5%, 1.1 |
| L2 + The Long Con (forced) | loose | 4.5, 9.8 | 7.4, 17.1 | 61/79/104 | 18%, 11.5 |
| L2 + Long Con, Rub Salt In, Twist the Knife (forced) | loose | 4.2, 9.0 | 6.5, 15.2 | 74/100/135 | 21%, 13.9 |
| X1 and X2 as built | extra loose | 5.1, 11.8 | 8.0, 20.2 | 61/75/98 | 26%, 15.9 |
| X + Rub Salt In, Twist, Con Artist, Switchblade (forced) | extra loose | 3.7, 7.5 | 5.5, 14.0 | 113/168/204 | 16%, 12.4 |

### When the build started to feel broken

- **Loose, never.** In L2 the high point was a single card: Every Angle+ for 37 on day 9 (the Professor, turn 5),
  after Get Under His Skin brought him to four different statuses. Bleeding was a side dish: 5% of the boss's damage
  in the replay.
- **Extra loose, on day 2, in the rat cellar (X1).** I played The Long Con+ on turn 1 and spent every card on the
  case. Every rat died to Bleeding before it could bite twice. Then in Sorkin's back room (day 4) three Ragpickers and
  a Pickpocket died to stacked Bleeding while I spent cards on the case. In the boss fight the moment was T6 in both
  runs: the Ragman's own Bleeding was the killing blow, before his attack.

### Breaking the game a little, or solving it?

**Breaking it a little, against crowds.** The Long Con turns crowds and their waves, the game's main threat, into
fuel. A room that fills up with people only feeds the Habit. That is the owner's Demon Form shape: a play that makes
every later turn stronger, with no conditions.

**Not solved, and not broken against single targets.** The Long Con is slow. It takes three turns to reach 10 stacks,
and the elites come in late and grow Grit, so they cost me 11 to 34 HP each. I also reached both bosses with 30 to 43
HP and ended at 13 and 3. Every turn still asked something real:

- play a card or spend it;
- when to fill the step that calls the next wave;
- whether a Bleeding kill would land before the hit (turn 6 in X2);
- whether to bring a wave in on my turn (rule 54), so it sits out the coming enemy turn.

The forced replays show a real pop-off once Rub Salt In and Twist the Knife join (a best turn P90 of 168). On natural
offers, though, those pieces show up in about 0.7% of Act 1 card offers each (below), so the break comes only on a
lucky seed.

### Infinites, turns that would not end, and things that did not do what their words say

- **No true infinite, and no turn that would not end.** I checked the status chain on purpose: Con Artist, Switchblade,
  Rumor Mill, Swizzle Stick and The Long Con. Every one turns a status into damage. Nothing turns damage back into a
  status, so the chain ends.
- **Defect: Sorkin's case warns the Ragman without saying so.** In X1 I killed the runner at meter 1 of 3:
  `[36] ... The Runner 2 is defeated.` The case showed only `Rival: The runner reaches the Ragman: Set *ragman_warned*
  ... Meter 1 of 3` and `Clear the room and the case is passed (rule 181)`. Passing it by fighting then set the flag
  anyway: `[45] ... Case passed by fighting on turn 5. ... Flag set: *ragman_warned*: The Ragman was warned.` The boss
  became The Roofs, his dearest form, which cost me 30 HP. This is ruling 18 (cases.ts:477). It is written in the
  story bible but appears nowhere on the screen, the lead or the rival line. By the owner's rule that the text is the
  mechanic, a player cannot know it.
- **Defect, same kind: forced follows show up only on the day they bite.** Rule 132 (Hard: the first elite by day 10)
  and rule 120 (the midpoint lead on day 11) appear only on the forced morning. Before that, the leads read `Open until
  day 10` and `Open until day 11 ... Cold: never goes cold`. The first rule sent me into Big Sal at 29 HP in L1, and I
  died. The second took X2's planned Rest and sent me into the boss at 30 HP; I won at 3.
- **Works as written, but the two cards fight each other.** Rap Sheet misses The Long Con's first turn, because relics
  act before Habits (rule 13). On X1's Peacoat turn 2 there was Exposed but not yet Bleeding when Rap Sheet checked:
  `> The Long Con+ (Habit) triggers. > Pickpocket 1 has 4 Bleeding.` and no Rap Sheet line. It fired from turn 3 on.
- **Works as written, but blank against elites.** Calling Card and Ward Boss's Card act "at the start of each
  encounter". All three Act 1 elites arrive later (`The Professor 4 arrives (HP 99)` with no Exposed), so the grifter's
  status relics never touch an elite. Only the Ragman, who is there from turn 1, gets them.
- **Works as written:** Snoop with an empty draw pile scries nothing and does not shuffle (rule 19), so Dead to Rights
  gave no Grit that turn. Every Angle counts the target's Grit as a status (rule 78), which makes it strongest against
  the elites that grow Grit. Killing Stanley before his step opened still counted: `Talk Stanley out is filled.` The
  optional step's "gives a card" arrived as a second offer after the case reward.

### What a deck that never built faced in the same fights

The starter deck (plus Hard's Hangover), played by the expert bot, fight only, at 70 HP on day 11 (measured, n = 120
fights a row):

| tuning | elites: lost, kill turn, HP lost | boss: lost, kill turn, HP lost |
|---|---|---|
| loose | 63 of 120; 14; 62 | 34 of 120 (The Roofs 34 of 40, the other two forms 0); 22; 44 |
| extra loose | 119 of 120; 15 (the one kill); 70 | 59 of 120, 1 capped; 25; 63 |

The same fights with a built deck took 4 to 6 turns and 8 to 12 HP (the table above). So a deck that never built falls
well behind, and on extra loose it simply dies to every elite.

On loose the starter still outlasts two of the three Ragman forms, in about 22 turns. This matches the discovery tool's
finding that long fights carry no teeth. In my own L1 the near-starter deck died at Big Sal. On the L2 seed, the expert
preset itself lost to the Peacoat after a 12-turn fight, with a build of Index Cards, Inside Man and Fire Escape.

### Loose against extra loose

- **Extra loose is more fun.** The grifter has a plan from day 1. The crowds the owner disliked become a resource. Each
  turn's cash-in (Every Angle at 22 to 31, Rough Up+ at 22 into a stacked target) lands on a target the Habit has
  already softened.
- **Loose's grifter has no Bleeding plan in Act 1.** I scanned the Act 1 offer streams of 400 dev seeds at the
  starting pity (19,200 card offers per tuning; rule 129 keys an offer by seed and case; an estimate, because pity
  moves the rarity).
  - The Long Con is 8 of 19,200 offers on loose (0.04%), against 122 on extra loose (0.6%).
  - Rub Salt In is 0.7% on loose and 0.6% on extra loose.
  - All seven Bleeding cards together are 5.3% and 5.6%: about one Bleeding card a run.
  - No loose seed in 400 has The Long Con in its cold open's offer. On extra loose, 5 do.
  - On loose, the rare reaches a player at the boss, after Act 1 is over. That is the owner's "there's just not enough
    bleed".
- **Extra loose still asks a lot on Hard.** With the power on day 1, I ended the two bosses at 13 and 3 HP. Each elite
  cost 11 to 34 HP. The fight-only starter loses 119 of 120 elite fights. Extra loose kills sooner, but the risk stays
  real.

## The strongest line, and how I know

- **Who played what.** The four runs are my own play through the text game. The fight-only tables are the expert
  preset (the t2 turn search) playing fixed builds. The late notes say that pilot leaves about 6 HP a fight on the
  table, so these HP numbers are upper bounds.
- **Seeds L2, X1 and X2 were picked.** I scanned the offer streams for Bleeding pieces, with `scan2.ts`, `cold.ts` and
  `relics.ts` in the scratchpad's `break-bleed/tools`. L1 was the first dev seed, not picked.
- **The pieces no seed gave me** (Rub Salt In, Twist the Knife, Con Artist, plus The Long Con on loose) were forced in
  with the fight tool only (`damage.ts fight --builds`). Those rows say "forced".
- **My mistakes.** I studied late in L1. I wasted 4 energy in L1 at Big Sal. In X2 I let the midpoint lead trap me on
  day 11. A stronger line studies on day 2 or 3, Rests before day 10 if HP is low, and takes the midpoint lead earlier.

## The builds the runs left Act 1 with (before the boss reward)

- **L2 (loose).** Starter + Rough Up+, Every Angle+, Cheap Shot+, Theory+, Get Under His Skin, Sucker Punch, Dead to
  Rights, Pick the Lock, Bathtub Gin, Everybody Freeze. Relics: Ward Boss's Card, Switchblade, Dime Novel.
- **X1 (extra loose).** Starter + Rough Up+, The Long Con+, Cheap Shot, Shoe Leather x2, Spit on Your Hands, Rumor
  Mill. Relics: Rap Sheet, Bellboy's Tip, Ward Boss's Card.
- **X2 (extra loose).** Starter + Rough Up+, The Long Con+, Cheap Shot, Every Angle, Sucker Punch, Flurry, Everybody
  Freeze, Lucky Break, Spit on Your Hands. Relics: Calling Card, Umbrella, Sleeve Holdout.

## What I would change (for the builder; not tested here)

1. Print hidden consequences where the player chooses:
   - Sorkin's "pass by fighting warns the Ragman" on the case screen, beside the rival line.
   - Rules 120 and 132 on the lead line from the day the lead appears, for example "Hard: must be followed by day 10".
2. On loose, give the grifter's Bleeding an Act 1 source. The Long Con at uncommon (as extra loose has it), or one
   common that stacks, would make the owner's "not enough bleed" testable on the default tuning.
3. Make the start-of-encounter status relics reach late arrivals ("whenever an enemy comes in"). Otherwise Calling Card
   and Ward Boss's Card are blank against every Act 1 elite.
4. Consider whether Rap Sheet should read after Habits, so the grifter's own Habit and relic work together on turn 2.
