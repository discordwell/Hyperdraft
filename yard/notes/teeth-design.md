# teeth-design: a boss that asks more the longer he lasts, elites worth the bet, and a spike on loose

**The goal.** The owner played Four Dollars on Hard and asked for it bolder (BRIEF 5.10, 5.11). The retune built Act 1 as
two tunings, loose and extra loose. Its final check (act1-tuned.md) and five players who tried to break it found four
things still wrong: the boss's danger can be declined and a Block deck outlasts him; elites are death, not a chosen
risk; on loose a deck's power rarely arrives in Act 1; and four smaller faults. This note designs the fix for each: two
or three candidate mechanics from other deckbuilders, a probe of each run now, what it showed, the one chosen with its
numbers for loose and for extra loose, what was rejected, and what the player will see that is new. Nothing in the game
changed here; the probes are overrides and forced builds.

Labels: **measured** (run here), **inferred** (read from code or reasoned from runs), **guess**. The worktree is
`yard-core2` at d4c8900f. The owner's late notes (owner-late-notes.md) were read at the start and again before finishing.

## The choices

| item | chosen | loose | extra loose | new on screen |
|---|---|---|---|---|
| 1. The boss | **He stops hiding on a clock, and his ledger charges interest.** After one round behind his Debtors he fights whatever the player does; Read the debts only sends the Debtors out. The loft's Scene counts down five turns, then gives him Grit every enemy turn. | countdown 5, then 1 Grit a turn. The expert's boss 15.6 HP over 10.5 turns (14.0 over 11.6); the turtle's (fight only) 13.1 HP (6.1); decks with their power within 0.7 HP of today | the same countdown, then 2 a turn. The expert's boss 13.7 HP (12.1) | the Scene's chip "Interest due in 5 ... 1", then "Interest: the Ragman gains 1 Grit"; his Grit climbing; his two phases on hover |
| 2. Elites | **The elite's take.** Each elite case pays a second card reward of three rares, beside its relic and its own card. The pay is fixed; the price is not settled (section 2: the sim's elite routes still lose 12 to 19 points to attrition they never Rest off). | the timed route +11.5 points, the every-elite route +8.0, the ready route +7.5; a power by the boss in 30 to 61% of their runs (6 to 11%) | the take offers the multipliers (its powers are uncommon there): the timed route +4.5 | the elite's lead says what it pays; a second reward screen of rares, titled "Big Sal's take" |
| 3. The spike on loose | **The elite's take** (item 2's): a run finds its engine by betting on an elite, and Hard's forced elite gives every run one offer of rares. | every line plays its power by the boss in 38 to 45% of runs (5 to 11%) | 51% as now through its uncommon powers, the take's multipliers on top | as item 2 |
| 4a. Growth buys nothing | **No game change; the measure is wrong.** Growth for the day, forced by Study, buys a lot in ordinary cases. | measured below | | nothing |
| 4b. Regular 10 points over Hard | **Regular keeps Hard's enemies** (+10% HP, waves a turn earlier) and differs only by Hard's penalties. | +4.5 points over Hard on dev (+6.0 today) with Hangover still in; act damage within 1.4 HP of Hard's | not measured | the new-run screen's line for Regular |
| 4c. The fight tool's stall | **A won encounter outranks every state of it that has not ended** in the bot's evaluation; a behaviour test holds it. | | | nothing |
| 4d. A scry that reveals nothing | **In the player's favour:** every scry counts for "whenever you scry". One sentence in rule 90, one line in scry.ts. | | | nothing |

## How the probes were run

- **Fights** (`pnpm sim:damage fight`, the expert's T2 turn search as pilot, Hard, from 70 HP on day 11 with the late
  flags, 2 shuffles a build and form): the three Ragman forms, fight only (every symbol step asks 99, so no step fills
  and the fight stops when he falls). Fight only is the boss a player meets who never reads the debts: the declined
  boss. The builds: 30 of the expert preset's leaving builds (confirm, loose); 15 each of the committed lines' builds
  with their deck's power (the bruiser with Bad Temper and Dutch Courage, the owner's deck with Bad Temper, the grifter
  with The Long Con and Rub Salt In, the fixer with On the Payroll: act1-tuned's `aug-*` files); and the breakers'
  own pre-boss builds, each replayed on 8 to 10 shuffles: the turtle (act1-tuned's P1, two Filing Systems), break-owner's
  L1 and L2, and break-unlucky's runs A and C. Extra loose plays its own builds (`aug-xl-*`, break-owner's X1 and X2,
  break-unlucky's B and D).
- **Whole runs** (`pnpm sim:damage runs`, Hard, dev[0..200), paired by seed with the shipped content): the expert
  preset; the every-elite route (`--run elite=1000`, every elite as it opens); the timed route (`elite=100`); a ready
  route (`elite=-40`: the shipped policy already prices a later elite higher, so a lower bar takes more elites, and none
  before day 5); the owner's deck and the forced lines as tune-cards defined them (`at/lines.zsh`), alone and with the
  ready route's bar.
- Every arm is a `--content` override (`packages/sim/out/td/arms.ts`, gitignored with the driver `run.zsh`, the batteries
  `b1.zsh` to `b8.zsh`, the build combiner `combine.mjs` and the analysers `an.mjs` and `ar.py`). 6 workers, one sim at
  a time.
- "Power" below is one of the five decks' powers (Bad Temper, The Long Con, Dead to Rights, On the Payroll, Airtight
  Case) played in a fight: before the boss, and by the boss (the boss fight included).

## 1. The boss: a clock and interest

**What is wrong** (act1-tuned, the breakers; measured there). Read the debts is the switch that hardens the Ragman
(Foreclose becomes a second Hooked Pole, Call in a Debt becomes Count It Twice). A player who leaves it unfilled keeps
him soft, at no cost in Sorkin's Vault (the step shares the kill's beat) and at the cost of a frozen case in the Ledger
Cage. His Foreclose counts Debtors, so it does nothing once the 8-HP Debtors die. break-unlucky held the step in four of
four runs and paid 2 to 14 HP for the boss. And a Block-and-draw deck outlasts him: the expert 11.5 turns for 12.8 HP,
the last third the same turn again.

**The probe's baseline** (measured; fight only, loose, Hard; HP lost a fight and turns, by build group):

| builds | declined (as shipped) | read from turn 1 (`hard`) | what declining saves |
|---|---|---|---|
| expert (180 fights) | 7.1 HP, 12.2 turns | 10.9, 12.8 | 3.8 HP |
| the turtle, P1 (60) | 6.1, 13.0 | 9.2, 14.0 | 3.1 |
| owner's deck + Bad Temper (90) | 7.9, 6.9 | 12.2, 7.5 | 4.3 |
| bruiser + Bad Temper + Dutch Courage (90) | 9.6, 5.9 | 12.7, 6.3 | 3.1 |
| grifter + The Long Con + Rub Salt In (90) | 8.4, 7.8 | 10.8, 7.7 | 2.4 |
| fixer + On the Payroll (90) | 11.3, 8.0 | 15.2, 8.4 | 3.9 |
| break-owner L1 / L2 (48 each) | 15.4 / 14.0 | 22.6 / 20.4 | 7.2 / 6.4 |

Two faults in one table: declining is worth 3 to 7 HP to every deck, and the turtle that takes 13 turns pays less than
every bold deck that kills him in 6 to 8. (`hard` keeps the Debtors standing, so it is a little harsher than a real
read; inferred.)

### Candidates

| | mechanic | from | the Ragman's version |
|---|---|---|---|
| A | **Growth on a clock the player cannot stop** | Spire's Heart (Buff every third turn, +2 then +10 and +50 Strength), Act 3 enemies gaining Strength each turn, Gremlin Nob's Enrage, Book of Stabbing's growing stab; Monster Train's boss climbing a floor each turn | **Interest.** The loft's Scene (rule 49: it acts every enemy turn and cannot be targeted or made to Hesitate) charges interest: the Ragman gains Grit each enemy turn. Probed flat (`i1` +1 a turn, `i2` +2, `i1alt` +2 every other turn) and after a countdown of Scene turns that do nothing (`due1`: 3 turns then +1; `i1late`: 3 then +2; `due5`: 5 then +1; `due5x2`: 5 then +2). |
| B | **A danger the player does not switch off** | Spire's Guardian (mode shift on damage taken), Champ (executes at half HP), Hexaghost (Inferno on a clock), Time Eater | Two forms. **B1, he stops hiding on a clock** (`phase`): his first round as now (Open the Ledger, Hooked Pole, Foreclose, Call in a Debt), then from his fifth action he fights (Hooked Pole, Hooked Pole, Count It Twice); Read the debts no longer swaps him, it sends the Debtors out. **B2, Foreclose never empties** (`fore`): "12 damage, minus 4 for each Debtor on the board" (he takes from you what his Debtors cannot pay), so killing the Debtors no longer blanks it. In fight only no step fills, so each is exactly the boss a decliner meets. |
| C | **The room grows each turn it is not cleared** | Spire's Reptomancer and Gremlin Leader, Monster Train's waves, this game's wine-cellar drain | **His pickers come up the stairs**: the Scene brings a Ragpicker every enemy turn, up to 2 (`pick1`). |

### What the fights showed (measured; fight only, loose, Hard; HP lost a fight, turns; deaths in brackets)

| builds | as shipped | B1 | B2 | A i1 | A i2 | A i1alt | A i1late | B1 + i1 | B1 + i1late | B1 + due1 | B2 + due1 | **B1 + due5** | C pick1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| expert | 7.1, 12.2 | 9.6, 12.8 | 9.2, 12.4 | 16.3, 11.5 (10) | 26.5, 11.2 (27) | 16.6, 11.5 (10) | 17.9, 11.3 (15) | 24.4, 11.3 (24) | 28.2, 10.9 (34) | 18.3, 11.5 (12) | 15.9, 11.8 (8) | **15.3, 11.6 (9)** | 32.2, 14.8 (34) |
| turtle P1 | 6.1, 13.0 | 8.1, 14.1 | 7.8, 13.2 | 16.9, 11.7 | 33.3, 11.6 (10) | 16.3, 11.7 | 18.8, 11.7 | 29.1, 11.6 | 34.4, 11.4 (1) | 18.0, 11.7 | 14.0, 11.7 | **13.1, 12.1** | 55.7, 17.4 (32) |
| owner + BT | 7.9, 6.9 | 8.2, 7.0 | 10.1, 6.9 | 11.2, 6.3 | 14.4, 6.0 | 10.5, 6.3 | 8.8, 6.3 | 11.7, 6.3 | 9.3, 6.3 | 8.7, 6.3 | 10.6, 6.3 | **7.9, 6.6** | 17.1, 6.7 |
| bruiser | 9.6, 5.9 | 9.8, 5.9 | 11.1, 5.9 | 12.6, 5.3 | 15.4, 5.3 (1) | 11.6, 5.3 | 10.1, 5.4 | 12.7, 5.3 | 10.1, 5.3 | 10.0, 5.5 | 11.0, 5.4 | **9.5, 5.6** | 20.2, 5.6 |
| grifter | 8.4, 7.8 | 8.6, 7.8 | 10.1, 7.8 | 12.0, 7.7 | 15.4, 7.6 (1) | 11.6, 7.7 | 10.2, 7.7 | 13.2, 7.7 | 11.6, 7.7 | 10.0, 7.8 | 11.2, 7.7 | **9.1, 7.8** | 19.1, 8.5 |
| fixer | 11.3, 8.0 | 12.6, 8.6 | 14.1, 7.9 | 15.1, 7.3 (2) | 20.3, 7.2 (5) | 15.1, 7.3 (2) | 14.4, 7.2 (2) | 18.3, 7.4 (2) | 17.3, 7.3 (2) | 14.7, 7.6 | 16.7, 7.5 | **13.7, 7.8** | 25.6, 8.3 (3) |
| L1 / L2 | 15.4 / 14.0 | 18.1 / 14.5 | 21.0 / 18.3 | 19.4 / 19.4 | 25.6 / 21.9 | 19.4 / 17.7 | 16.6 / 14.6 | 22.4 / 20.5 | 19.9 / 15.4 | 19.7 / 14.9 | 23.1 / 19.0 | **18.3 / 14.5** | 33.6 / 29.1 (2) |
| unlucky A, C | 12.2, 8.8 | 16.9, 8.8 | 16.3, 8.7 | 17.4, 8.1 (4) | 22.6, 7.9 (8) | 16.8, 8.2 (3) | 16.9, 8.2 (4) | 26.1, 8.0 (6) | 25.8, 8.2 (4) | 22.3, 8.5 (1) | 20.9, 8.5 (1) | **19.1, 8.7** | 33.3, 9.3 (10) |

- **Interest punishes length, not Block.** Every form costs the turtle and the expert most and the bold decks least.
  The flat forms tax every fight from its first turn (the bold decks 3 to 5 HP more); `i2` kills 15% of the expert's
  fights from 70 HP. A countdown spares the short fights: after it, damage from his Grit grows with the square of the
  turns he stands, which is the shape a long fight should have.
- **B1 removes the decline and little else.** It costs the expert 2.5 HP, the turtle 2.0, the bold decks 0.2 to 1.3
  (they kill him in his first round or just after it). **B2 removes it too, but taxes the wrong decks**: the decks that
  kill Debtors with Bleeding or blows to all (the owner's, the grifter's, break-owner's) pay 1.7 to 5.6 more and the
  turtle 1.7.
- **The pickers punish everyone.** A Ragpicker every turn taxes the bold decks 9 to 19 HP and kills half the turtle's
  fights: a crowd tax from the first turn, not a length tax.

**Whole runs meet the read boss.** The expert's turn search fills Read the debts early (break-unlucky guessed it; here
the B1 and B2 sets and the interest alone give the same expert run for run: 84.5% each, boss deaths 24 each), so
whole runs size the interest on the boss as read, and the fights above size the decline fix. On whole runs (loose,
Hard, dev[0..200), with the elite's take of section 2 in every arm, paired with the shipped content):

| line | shipped: won, boss turns / HP | B1 + due1 + take | B1 + due5 + take (chosen) |
|---|---|---|---|
| expert | 93.7%, 11.6 / 14.0 | 84.5% (-8.0 [-12.9, -3.1]), 10.6 / 20.0 | **89.5% (-3.0 [-6.9, +0.9]), 10.5 / 15.6** |
| owner's deck | 91.0%, 9.2 / 18.3 | 80.0% (-12.0 [-16.9, -7.1]), 8.4 / 22.0 | **86.0% (-6.0 [-9.8, -2.2]), 8.4 / 18.9** |
| forced fixer | 92.0%, 8.5 / 17.1 | 88.0% (-4.0), 7.9 / 18.8 | **90.5% (-1.5 [-5.3, +2.3]), 8.0 / 16.9** |
| forced bruiser | 88.5%, 8.3 / 20.6 | 88.0% (-0.5), 7.7 / 22.9 | **90.5% (+2.0 [-2.2, +6.2]), 7.7 / 20.6** |

`due1` doubled the boss's share of every line's deaths and cost the owner's deck 12 points; `due5` keeps every line's
boss inside the 15-22 HP band and makes him the act's main killer (the expert's boss 14 of its 21 deaths; the owner's
24 of 28) at a cost of 1.5 to 6 points.

### Chosen: B1 and A, the interest after a countdown of 5: 1 Grit a turn on loose, 2 on extra loose

**Loose.** The Ragman's pattern: an opener of his first round (Open the Ledger, Hooked Pole, Foreclose, Call in a Debt),
then a cycle of Hooked Pole, Hooked Pole, Count It Twice. The stepFilled swaps go; Read the debts keeps its on-fill (the
Debtors walk out), so filling it is worth the Debtors' shoves and Foreclose's count, never his teeth. The warned swaps
stay (the Roofs: hardened from his first action, ruling 29). The loft's Scene in all three boss cases: "Interest due in
5", "4", "3", "2", "1" (no effect), then "Interest: the Ragman gains 1 Grit" every enemy turn. The countdown runs from
the case's first turn, so in Sorkin's Vault, where he comes down on turn 4 or 5, interest falls due as he arrives (the
heist has kept him waiting). HP stays 180 (lint 1's edge).

Measured: fight only (the decliner's boss), the expert's builds pay 15.3 HP (7.1 today) and the turtle 13.1 (6.1), while
the owner's deck, the bruiser and the grifter with their powers pay within 0.7 HP of today; whole runs, the table above.

**Extra loose.** The same clock and the same countdown, then 2 Grit a turn: its decks kill him in 4.6 to 8 turns, so the
boss grows faster once it starts, one step beyond loose's 1. HP stays 220.

| builds (fight only, extra loose) | as shipped | read from turn 1 | B1 + due5x2 (chosen) | B1 + i1late | B2 + i1late |
|---|---|---|---|---|---|
| expert (180) | 6.4, 7.7 | 9.0, 8.0 | 8.3, 7.4 | 10.7, 7.3 (1) | 10.5, 7.4 (1) |
| owner + BT | 10.3, 6.1 | 12.0, 6.3 | 10.6, 5.8 | 11.5, 5.6 | 11.6, 5.7 |
| bruiser | 9.6, 4.8 | 11.1, 5.0 | 9.6, 4.7 | 9.4, 4.6 | 10.5, 4.6 |
| grifter | 10.6, 6.6 | 14.1, 6.5 | 11.1, 6.6 | 11.5, 6.4 | 13.2, 6.5 |
| fixer | 9.2, 6.1 | 11.5, 6.3 | 9.3, 5.9 | 9.7, 5.7 | 10.5, 5.8 |
| break-owner X1 / X2 | 18.1 / 20.3 | 28.5 / 28.5 | 23.7 / 21.2 | 30.5 / 21.5 | 29.8 / 26.6 |
| unlucky B, D | 8.1 | 10.6 | 8.1 | 8.0 | 10.1 |

Whole runs, extra loose (dev[0..200), the take in every arm): the expert 96.3% to 94.5% (-2.0 [-4.4, +0.4]), the boss
13.7 HP over 7.7 turns; the owner's deck 93.0% to 86.5% (-6.0 [-10.1, -1.9]), 18.3 HP. The 3-turn countdown with 2 a
turn cost them 6.5 and 11.5 points.

**What it changes for a strong player.** Outlasting stops being free: a deck that has not ended him by his sixth turn
pays more for each turn after it, so a strong player drafts and plays to kill, and a deck with its power still breaks
him at today's price. Reading the debts becomes a plain case choice (send the Debtors out, or leave them and their
shoves), not a switch on his danger. Bluff and Everybody Freeze still make him Hesitate, but the interest is the room's,
so they buy a turn of his swing and none of his growth.

**Rejected.**
- `i1`, `i1alt` (flat +1): they tax the bold decks from the first turn; the cost should fall on length.
- `i2` (+2 from the first turn) and B1 with `i1late`: walls, not clocks (15% and 19% of the expert's fights die from 70
  HP).
- B1 with `due1` (a countdown of 3): the owner's deck loses 12 points on whole runs, and the boss takes twice the
  deaths. Good in fight only; too much on the read boss whole runs meet.
- B2 (Foreclose never empties): it fixes the blank Foreclose but charges the decks that clear the Debtors with
  Bleeding and blows to all, the owner's "multiple systems combining", for doing it. B1 makes Foreclose matter only in
  his hiding round, so it is the same fix without the tax.
- C (pickers every turn): a crowd tax on every deck, and a head count the owner asked to keep from running away
  (BRIEF 5.13).
- A tooth that reads Block (an attack that strips or pierces Block): not a candidate. It is a cap on Block by another
  name and the owner ruled it out ("never a cap on the player's Block or Habits").
- More HP: tune-extra-loose's g1 and g2 (measured there) lengthen every fight and threaten no one; lint 1 holds the
  Ragman at 180.
- Interest on his own attacks (as extra loose v5 puts Grit on two of them): Hesitate would switch it off, and it grows by
  his pattern's count, not by the turn.

**What the player sees that is new.**
- The Scene's chip in the loft, every turn: "Interest due in 5" (then 4, 3, 2, 1), then "Interest: the Ragman gains 1
  Grit" (2 on extra loose). The countdown is a no-effect Scene action shown by its name; today an action that does
  nothing shows no chip (core `plan.ts` intentView, "a Scene's Quiet"), so this needs the engine change below.
- His Grit chip climbing, and every intent's number with it (already drawn).
- On hover and in the wiki (BRIEF 5.15's pattern listing): his two phases and the interest. The renderer today prints
  the interest as "every Ragman gains 1 Grit" (a `named` target); it should read "the Ragman gains 1 Grit".

## 2. Elites: the take

**What is wrong** (act1-tuned; measured there and here). Every elite as it opens: 22% (loose) and 19% (extra loose)
against 90% and 97% for the safe route. The deaths are early elites met by decks that have not built: Big Sal on days
0-2 kills 55% of the decks that meet him on act1-tuned's timed route (confirm, 95 fights), on days 3-5 24%, on days
6-8 21%; the expert,
who meets him on day 9-11 with six upgrades, 5%, paying 11.7 HP. The few who live leave builds barely better. And the
expert's run policy, fitted on the real pay, takes Hard's forced elite and a third more (1.29 a run), late: it prices an
elite by its relic and by how late it is met (`policy.ts`, `eliteDay`), and its labels found a second elite worth less
than the Study day it costs (inferred from its weights).

### Candidates

| | mechanic | from | here |
|---|---|---|---|
| A | **A bigger take** | Spire's elites (a relic every time, better card odds), burning elites (an extra reward) | **The elite's take**: each elite case's close pays a second card reward of three rares (`erarex`: the case's onClose `reward card rare`), beside its relic and its own card. Also probed: the elite's own card reward made all rares (`erare`) and a relic choice of three (`erelic3`). |
| B | **The hot tip** (the owner's own, BRIEF 5.14) | Across the Obelisk's corrupted fights, Spire's burning elite: a harder or extra fight chosen for its pay | An optional step's reward is a tip: an elite lead open one day, where he is caught unready. Probed by its discount: Big Sal's office with no boy at the door (`tip`). |
| C | **An elite sized by the day he is met** | act1-tuned's candidate; Spire's acts | The first elite smaller early. Probed at one size: Big Sal at 35 HP (`sal35`). |

### What the probes showed (measured)

Whole runs, loose, Hard, dev[0..200), paired by seed with the shipped content:

| line | arm | won | vs shipped | elites a run | power before / by the boss | relics (won) |
|---|---|---|---|---|---|---|
| expert | shipped | 93.7% | | 1.29 | 7% / 11% | 2.30 |
| | `erare` (its card reward all rares) | 95.0% | +2.5 [-0.1, +5.1] | 1.28 | 15% / 37% | 2.30 |
| | `erarex` (a second reward of rares) | 94.5% | +2.0 [-1.1, +5.1] | 1.29 | 24% / 45% | 2.31 |
| | `erelic3` (three relics) | 89.0% | -3.5 [-7.0, +0.0] | 1.61 | 6% / 10% | 2.66 |
| timed route | shipped | 36.5% | | 2.29 | 6% / 8% | 3.90 |
| | `erare` | 44.0% | +7.5 [+1.8, +13.2] | 2.31 | 35% / 46% | 3.93 |
| | `erarex` | 48.0% | +11.5 [+5.4, +17.6] | 2.33 | 41% / 46% | 3.95 |
| | `erelic3` | 33.0% | -3.5 [-8.8, +1.8] | 2.25 | 5% / 9% | 3.95 |
| every elite | shipped | 21.0% (300) | | 2.07 | 5% / 6% | 4.05 |
| | `erare` | 23.0% | +3.0 [-2.7, +8.7] | 2.02 | 23% / 26% | 4.02 |
| | `erarex` | 28.0% | +8.0 [+2.9, +13.1] | 2.06 | 25% / 30% | 4.02 |
| ready route | shipped | 66.5% | | 2.25 | 7% / 11% | 3.47 |
| | `erarex` | 74.0% | +7.5 [+1.8, +13.2] | 2.31 | 50% / 61% | 3.52 |
| owner's deck | shipped / `erare` | 91.0% / 89.5% | -2.5 [-5.7, +0.7] | 1.23 / 1.25 | 3% / 5%, 16% / 32% | |
| extra loose, expert | shipped (dev[0..300)) / `erarex` | 96.3% / 96.5% | +0.0 [-1.4, +1.4] | 1.42 / 1.38 | 41% / 51%, 41% / 50% | 2.42 / 2.36 |
| extra loose, timed | shipped / `erarex` | 36.0% / 40.5% | +4.5 [-0.2, +9.2] | 2.04 / 2.02 | 26% / 28%, 24% / 26% | 3.89 / 3.94 |

Where the elite routes die (measured, loose, Hard; elites met, deaths, HP lost by those who won):

| route | days 1-4 | days 5-7 | days 8-11 |
|---|---|---|---|
| timed, `erarex` | 145 met, 29%, 39.4 HP | 144, 15%, 19.9 | 177, 14%, 10.7 |
| ready, shipped | none | 174, 9%, 24.8 | 275, 9%, 14.6 |
| ready, `erarex` | none | 174, 9%, 24.8 | 288, 5%, 13.2 |
| expert, `erarex` | none | 1 | 257, 2%, 12.2 |

Strong decks taking the bet (measured; the committed lines with the ready route's elite bar, dev[0..200), paired with
each line's own shipped run):

| line, elites when ready | shipped | with the take | power by the boss | boss turns / HP (take) | deaths: elite / boss / ordinary (take) |
|---|---|---|---|---|---|
| bruiser | 71.0% (-17.5) | 71.5% (-17.0 [-23.5, -10.5]) | 6% to 67% | 6.5 / 14.9 | 14 / 31 / 12 |
| owner's deck | 67.5% (-24.5) | 73.0% (-19.0 [-25.9, -12.1]) | 4% to 62% | 7.0 / 12.0 | 27 / 17 / 10 |
| fixer | 71.0% (-21.0) | 79.5% (-12.5 [-18.4, -6.6]) | 8% to 55% | 7.3 / 11.9 | 11 / 25 / 5 |

The take turns the bet into power (a power by the boss in 55 to 67% of these runs, the boss down in 6.5 to 7.3 turns
for 12 to 15 HP), and still the route through 2.4 elites costs these decks 12 to 19 points of Act 1. The deaths are
spread over the elites, the boss and ordinary cases: HP the elites took and nothing gave back. Every route in this note
Rests 0.0 times a run (the fitted run policy never rests; a `--run rest=200` override did not move it), so the sim's
elite routes never do what a human does after an elite at low HP.

The ready route waits for day 5 and still loses 20 points to the expert: it takes 2.3 elites and pays 25 HP for each
one it meets on days 5 to 7, and the T2 pilot leaves about 6 HP a fight to a rollout pilot (late notes item 5). The
breakers, playing every elite by hand with an engine in the deck, won every such run (break-unlucky C and D,
break-owner X1, break-bleed L2, X1 and X2).

A deck that never built (the Hard starter, the T2 pilot, 70 HP, day 3, 60 shuffles) into Big Sal's office:

| arm | lost | HP lost | turns |
|---|---|---|---|
| as shipped | 26 of 60 (43%) | 58.1 | 10.1 |
| `tip` (no boy at the door) | 7 of 60 (12%) | 45.0 | 9.3 |
| `sal35` (Big Sal 35 HP) | 7 of 60 (12%) | 36.1 | 7.6 |

- **Rares are what an elite should pay.** A rare reward is the one pay that changes the rest of the act: on the timed
  route a power is played before the boss in 41% of runs (6% shipped), the boss falls 2.3 turns sooner, and survival
  rises 11.5 points. On the expert it rises 2.0 (inside the noise) because its policy, fitted on the old pay, still
  takes the elite only when forced; the power then arrives on day 9-10 and is played by the boss in 45% of runs.
- **Relics are not.** Three relics make the expert's policy (which prices an elite by its relic) take a third more
  elites, and it loses 3.5 points for 0.36 more relics. On the bench a relic goes with about 2 HP a fight and a power
  or multiplier with about 5 (act1-tuned's correlation over 145 builds; inferred).
- **The discounts rescue the wrong deck.** The tip's missing boy and the smaller Sal each cut a starter deck's deaths
  from 43% to 12%, and it still pays 36 to 45 of its 70 HP. They make the unready bet survivable, which is the safety
  the owner rules out; they do nothing for the ready deck, which already kills Sal for 12 HP.

### Chosen: the elite's take

**Loose.** Each Act 1 elite case (Big Sal's Back Office, The School on Cable Street, Twelve Dollars and a Watch) gets
`onClose: [reward card rare]`: when it closes, a second card reward of three rares, after its own card and its relic
(the order an optional step's card already takes, rule 43). The relic offer stays 2, the elite's card odds stay
50/40/10. Content only.
In the fiction: the elite is the one holding something worth taking (Big Sal's cash box, the Professor's stash of
lifts, the Peacoat's watch money), and the take is the kind of lesson a common case never teaches. Measured alone (the
table above): the expert +2.0, the ready route +7.5, the every-elite route +8.0, the timed route +11.5, each route's
runs playing a power by the boss in 30 to 61% (6 to 11%). With the boss's set: section 5.

**Extra loose.** The same take. Its powers are uncommon there, so they are not in its rare pool: the take offers the
multipliers and rule-changers (Dutch Courage, Con Artist, Master Plan, Case Board, Mind Palace and the rest), a second
spike on top of the engine its runs already find (the expert plays a power by the boss in 51% of runs either way).
Measured: the expert +0.0 [-1.4, +1.4], the timed route +4.5 [-0.2, +9.2]. Section 5 has the set.

**What it changes for a strong player.** An elite becomes the way to find the deck's power in Act 1, so a strong player
takes one as soon as the deck can kill Sal for about 12 HP, not only when Hard forces it. The bet is still the
player's: the elite's fight is unchanged, and a deck that never built still loses 43% of the time on day 3.

**What it does not settle.** The pay is fixed; the price in the sim is not. A route through two or three elites still
loses 12 to 19 points of Act 1 for committed decks, from attrition the bots never Rest off. Whether that is the bots or
the act's HP economy (3 HP after a case on Hard, a Rest of 21 that costs a day) needs a pilot that rests when it must
and a run policy refitted to price the take; the breakers, who did both by hand, won every elite route they ran. If that
pilot still pays more than a few points, the next lever is the HP economy around elites, not the elites' fights.

**Rejected.**
- `erare` (the elite's own card reward all rares): smaller than the take (+7.5 against +11.5 on the timed route) and it
  blurs the boss's mark: only a boss offers only rares (the owner, BRIEF 5.14).
- `erelic3`: measured harmful above. More gold (not probed): it pays through the Fence, which the expert reaches before
  it can hold a relic's 150 (act1-tuned: Fence relics never held in about 17,800 runs).
- The tip's discount and the elite sized by day (`sal35`): they lower the risk for the deck that should not take the
  bet. The hot tip as the owner asked it (an optional step's reward, an elite lead lost if not chased the next day)
  stays a good optional-step reward for whoever builds those (late notes item 2), without a discount, and needs one
  engine change (a reward that adds a lead, open one day); it is not the elite fix.
- Later elite leads (act1-tuned's third candidate, rule 121's days): a number, and the early leads are already
  declinable.

**What the player sees that is new.** The elite's lead says what it pays ("Pays: a relic, a card and a rare card"). After
the case's own reward, a second reward screen of three rares, titled by the case ("Big Sal's take"). The rarity marks the
client branch draws already set the rares apart.

## 3. The spike on loose

**What is wrong** (act1-tuned; measured there). On loose a deck plays its power before the boss in 5 to 10% of runs;
The Long Con is 8 of 19,200 Act 1 offers. Extra loose: 47% for the expert.

### Candidates

| | mechanic | from | here |
|---|---|---|---|
| A | **The elite's take** (item 2) | Spire's elites and boss (the Forms are rares; a run meets them through the risk it takes) | a run finds its engine by betting on an elite |
| B | **The powers at uncommon** | extra loose's own step; Spire's uncommon spikes (Inflame, Noxious Fumes, Catalyst) that a run without rares still finds | the five powers' rarity uncommon on loose (`powunc`) |
| C | **Faster rare pity** | Spire's rare pity (rule 124 already copies it) | the pity's rise 3 points a common, not 1 (`pity3`) |

### What the probes showed (measured; whole runs, loose, Hard, dev[0..200), paired)

| line | arm | won | vs shipped | power before / by the boss | boss turns / HP |
|---|---|---|---|---|---|
| expert | shipped | 93.7% | | 7% / 11% | 11.6 / 14.0 |
| | A `erarex` | 94.5% | +2.0 [-1.1, +5.1] | 24% / 45% | 10.4 / 11.8 |
| | B `powunc` | 95.5% | +3.0 [-0.4, +6.4] | 38% / 47% | 10.4 / 12.0 |
| | C `pity3` | 93.0% | +0.5 [-3.3, +4.3] | 17% / 25% | 11.0 / 12.4 |
| timed route | A `erarex` | 48.0% | +11.5 [+5.4, +17.6] | 41% / 46% | 8.1 / 8.6 |
| | B `powunc` | 45.0% | +8.5 [+3.9, +13.1] | 24% / 28% | 9.5 / 10.3 |
| | C `pity3` | 39.0% | +2.5 [-2.2, +7.2] | 11% / 13% | 9.9 / 10.0 |
| extra loose, expert | shipped (dev[0..300)) | 96.3% | | 41% / 51% | 7.9 / 12.1 |

A and B bring loose to extra loose's count by the boss (45 to 47% against 51%); C reaches 25%, because a faster pity
raises every rare and only 5 of the 20 are powers. B hands the spike to every route alike; A gives it to the route that
bets.

### Chosen: the elite's take on loose; extra loose keeps its uncommon powers and adds the take

Loose finds its engine through the risk it takes (the owner: "Strong decks take more risk and gain more power"): on Hard
every run meets at least one elite (rule 132), so every run is offered three rares by day 10, and a run that bets
earlier is offered them earlier (the ready route plays a power before the boss in 50% of runs, by the boss in 61%).
Extra loose is one step beyond: its powers come in ordinary rewards (as now), and its elites' take adds the multipliers
on top. Numbers: section 5.

**Rejected.** B on loose: it makes loose's spike extra loose's, so extra loose would need a new step of its own; and it
pays the cautious route as much as the bold. C: half of A's spike, and it moves a printed rule's number (rule 124) for
every rare rather than the powers.

## 4. The smaller items

### 4a. Growth for the day buys nothing in ordinary cases: the measure, not the game

**Candidates.** (A) Make later ordinary people demand growth (rule 185's calendar people harder). (B) Make later cases
ask more symbols. (C) Test the measure first.

**Probe** (measured; the expert, loose, Hard, dev[0..200), the same seeds, Study's upgrades forced to 0, 2 as shipped
and 4; ordinary fights by day):

| Study upgrades | days 1-4 HP, turns | days 5-8 | days 9-12 | won |
|---|---|---|---|---|
| 0 | 3.7, 3.5 | 7.2, 3.0 | 4.5, 3.2 | 61.5% (-31.0 [-37.7, -24.3]) |
| 2 (as shipped) | 3.7, 3.5 | 5.0, 3.1 | 3.8, 3.2 | 93.7% |
| 4 | 3.3, 3.5 | 3.5, 3.2 | 2.4, 3.2 | 100% (+7.5 [+3.8, +11.2]) |

Growth pays in ordinary cases: from day 5 the deck with twice the upgrades pays about half (3.5 against 7.2, 2.4
against 4.5). The thirds measure (`fight-table.ts` growthForDay) ranks one preset's decks against each other, and the
expert's decks grow alike: the spread of growth for the day is 0.46 of a point (measured on loose confirm), so its
thirds cannot part. Pooling presets does not help: it ranks skill, not growth (mid's decks grow like the expert's and
pay twice).

**Chosen: C, no game change.** The target is read by intervention (Study 0 / 2 / 4 on the same seeds), and the thirds
line is retired. A and B were not run: C's probe disproves the premise they share (that growth buys nothing in an
ordinary case), and each would make ordinary cases harder to fix a measuring fault.

### 4b. Regular 10 points over Hard

**Candidates.** (A) Regular keeps Hard's enemies and drops only Hard's penalties (Spire's shape: A20 adds 4-7% enemy HP
and its weight is penalties). (B) Regular's enemies a little weaker than Hard's but Hard's penalties kept. (C) Leave
the gap and say so.

**Probe** (measured; the expert, loose, dev[0..200), Hard with one of its steps turned off, paired with Hard):

| Hard without | won | vs Hard | act damage |
|---|---|---|---|
| (Hard as shipped, dev[0..300)) | 93.7% | | 53.5 |
| the forced first elite (rule 132) | 94.0% | +1.5 [-1.1, +4.1] | 53.1 |
| the heal after a case at 3 (rule 133; Regular's 5) | 95.0% | +2.5 [-0.7, +5.7] | 55.1 |
| elites and the boss +10% HP (rule 137) | 95.5% | +3.0 [-0.1, +6.1] | 51.2 |
| waves a turn earlier (rule 134) | 94.5% | +2.0 [-2.2, +6.2] | 46.0 |
| leads a day shorter (rule 131) | 92.5% | +0.0 [-4.4, +4.4] | 53.9 |
| all of them (Regular) | 99.7% (300) | +6.0 [+3.2, +8.8] | 33.1 |
| A: the forced elite, the heal at 3, the short leads and the third elite lead (rule 132) together | 97.0% | +4.5 [+0.5, +8.5] | 52.1 |

Each of Hard's steps alone moves the expert by 0 to 3 points, inside the noise; together they make Regular's 6 points
on dev (10 on confirm, where the expert sits lower) and take 20 HP off the act's damage. The dev pool puts the expert
near its ceiling, so act damage is the clearer reading of the step: Hard 53.5, A 52.1, Regular today 33.1. B is the
two enemy steps off (HP and waves: +3.0 and +2.0 alone, act damage 51.2 and 46.0) with every penalty kept.

**Chosen: A.** Regular keeps Hard's enemies (+10% HP on elites and the boss, waves a turn earlier) and drops only Hard's
penalties: the heal after a case is 5, not 3; no Hangover; two elite leads, the first not forced; leads a day longer;
the boss heals all missing HP, not 90%. Measured without Hangover's removal (an override cannot take it out of the
deck): +4.5 points over Hard and the same act damage within 1.4 HP, so Regular is Hard with its penalties forgiven, the
owner's "small step" in Spire's shape ("Look at how closely, in terms of total damage numbers, the Slay the Spire on Max
Ascension and on Normal are"). Taking Hangover out adds a little more (inferred: one Junk card in 11 to 20). B rejected:
it keeps the penalties a newcomer feels most and changes the numbers the owner said should stay close. C (leave the 10
points) rejected: the owner asked for the small step. The step is measured again on confirm with the set in place,
where the expert is not at its ceiling.

### 4c. The fight tool's expert stalls in the Ledger Cage

**Root cause** (measured; break-unlucky's run D build, extra loose, sample 3, `out/td/repro2.ts`): from turn 8 the case
needs one boot or key on Out the rag chute; the hand holds Jab and Duck; the bot plays every card into the Ragpickers
that come back each time the room clears (rule 182) and ends every turn with no spend, to the 31-turn cap. Its Grit
goes 40, 44, 48, 56, 68 ... 228: Lead Pipe pays 2 a kill. The evaluation (`sim/src/eval.ts` evaluate) scores a won
encounter at `win 150 + hp`, and a state still open at `hp + case value + 2 x your Grit + ...`. Once Grit passes about
40, staying in the fight outscores winning it, so the search farms.

**Candidates.** (A) Cap Grit's value in the evaluation (Grit worth at most what the enemies left can absorb). (B) Make a
won encounter outrank every state of the same encounter that has not ended (victory scored above the best open
state: the win term plus the open terms' bound). (C) Always try the spend that closes the case first.

**Probe** (measured; the same repro, each fix in a copy of eval.ts loaded by a module hook, `out/td/hook-eval.mjs`, the
copies deleted): as shipped the case is still open on turn 32 (Grit 228). A (your Grit valued at most the enemies' HP
left over 10) closes it on turn 5. B (a won encounter scored 100,000 above any open state) closes it on turn 7. C not
probed: it needs a change to the search, not to a number.

**Chosen: B.** It is the first wrong step: a leaf that wins must beat a leaf that does not, whatever the open leaf
holds, and B changes nothing else. A also fixes the stall, and closing two turns sooner says the Grit term pulls play
away from the case in every fight; that is a tuning of the evaluation to measure on its own (`bin/tune-eval.ts`), not
the defect's fix. C patches one search path. **The behaviour test** (`sim/test`): the Ledger Cage after the Ragman's
fall, the player at Grit 60 with Lead Pipe, Out the rag chute at 1 of 2 and a key card in hand: the expert closes the
case that turn. The repro it is cut from stalls on the shipped evaluation and closes with B.

### 4d. A scry that reveals no card fires no "whenever you scry"

**Candidates.** (A) In the player's favour: every scry counts. (B) Say it in rule 90. (C) Leave it to the scry branch,
whose shuffle (BRIEF 5.12) makes an empty reveal rare.

**Probe** (measured: break-spike's loop driver `out/break-loop.ts`, loose, Hard, with the one line changed in a copy of
scry.ts loaded by a module hook, `out/td/hook.mjs`; the copy is deleted). The guard is `if (card === null) return; //
rule 90` in `core/src/engine/scry.ts`; the `scried` hook fires only after a revealed card is placed (V24).

| deck (Field Glasses held) | Peepholes played, as shipped | with the line changed |
|---|---|---|
| Peephole x2, Long Way Round, Dead to Rights | 2 | 28, stopped by rule 160 at 30 plays: Grit 28, 56 damage to every enemy |
| the same plus Jab, Duck, Snoop | 3 | 3 |

The guard stops one loop: Peephole, Long Way Round's draw and an empty draw pile, which only happens when the hand holds
nearly the whole deck. Once the scry branch's shuffle lands (BRIEF 5.12: a scry that runs out shuffles the discard in
beneath), the same loop runs through the shuffle whatever the guard says (inferred from the rule as the brief states
it), and rule 160 bounds it either way.

**Chosen: A.** Two players expected Dead to Rights' Grit; the card says "whenever you scry". Rule 90 gains one sentence:
"A scry counts for anything that happens whenever you scry, even when it reveals no card." Engine, one line:
`if (card === null) { fireHook(es, { on: "scried" }); return; }`. The client branch owns rules 85 to 90; this is the one
sentence and the one line to carry across when the branches join. The loop it opens is the owner's "breaking the game a
little" at its far edge: it needs a hand that holds the deck, two Peepholes and Long Way Round, and rule 160's 30 plays
(a cap with the job of ending a turn) stops it. B rejected: it writes a trap into the rules to guard a loop the scry
branch reopens anyway. C rejected: the branch's shuffle does not cover a scry with both piles empty, and the text gap
stands until then.

## 5. The set together (whole runs, Hard)

Loose: B1, interest after a countdown of 5 at 1 a turn, and the elite's take. Extra loose: B1, the same countdown at 2 a
turn, the take, and its powers at uncommon as now. Measured, dev[0..200), each line paired by seed with the shipped
content (the expert's and the owner's shipped rows are act1-tuned's dev[0..300) files, paired on their first 200).

| line | tuning | won (shipped) | vs shipped | power by the boss (shipped) | boss turns / HP (shipped) | elite turns / HP | boss's share of deaths |
|---|---|---|---|---|---|---|---|
| expert | loose | 89.5% (93.7%) | -3.0 [-6.9, +0.9] | 45% (11%) | 10.5 / 15.6 (11.6 / 14.0) | 7.5 / 13.1 | 14 of 21 |
| owner's deck | loose | 86.0% (91.0%) | -6.0 [-9.8, -2.2] | 38% (5%) | 8.4 / 18.9 (9.2 / 18.3) | 5.4 / 10.7 | 24 of 28 |
| forced fixer | loose | 90.5% (92.0%) | -1.5 [-5.3, +2.3] | 44% (10%) | 8.0 / 16.9 (8.5 / 17.1) | 5.3 / 10.6 | 18 of 19 |
| forced bruiser | loose | 90.5% (88.5%) | +2.0 [-2.2, +6.2] | 42% (6%) | 7.7 / 20.6 (8.3 / 20.6) | 5.1 / 10.5 | 14 of 19 |
| expert | extra loose | 94.5% (96.3%) | -2.0 [-4.4, +0.4] | 50% (51%) | 7.7 / 13.7 (7.9 / 12.1) | 5.9 / 10.5 | 6 of 11 |
| owner's deck | extra loose | 86.5% (93.0%) | -6.0 [-10.1, -1.9] | 28% (28%) | 7.5 / 18.3 (8.0 / 17.9) | 5.4 / 11.3 | 24 of 27 |

The elite routes were run with the first set (B1, the 3-turn countdown at 1 a turn, the take), whose interest costs
more than the chosen one: loose, the timed route +8.5 [+2.2, +14.8] (45.0%) and the ready route +3.0 [-2.5, +8.5]
(69.5%, a power by the boss in 61% of runs); extra loose, the timed route +0.0 (36.0%).

Against the targets (the maintainer's bands, a sketch; the owner's words decide):
- **The boss** is inside 15-22 HP for every loose line and is now the act's main killer for each. The expert's 10.5
  turns is half a turn over 8-10; the cautious deck is where the length should cost.
- **Survival**: the strongest lines found (the forced fixer and bruiser, piloted by the T2 turn search with tune-cards'
  draft preferences) sit at 90.5%; the expert at 89.5%, the bottom
  edge; the owner's deck at 86.0% pays most. The owner's own winning deck was draw, Grit, multi-hits and big Block over
  three acts; the forced line that imitates it reaches its power by the boss in 38% of runs and is the slow medium
  deck the interest is built to charge. A human who reads the countdown kills sooner (inferred; break-owner's builds
  with their power pay within 0.7 HP of today in fight only).
- **The spike**: every loose line plays its deck's power by the boss in 38 to 45% of runs, from 5 to 11%; extra loose's
  51% stays one step beyond through its uncommon powers, with the take's multipliers on top.
- **Extra loose** stays easier than loose for the expert (94.5% against 89.5%) and costs the owner's deck the same 6
  points.

Not measured here, for the builder's battery: the confirm pool; Regular with the set (4b's step on top); the STAND-IN
bench of the leaving builds (the take's "paid for" in the builds Acts 2 and 3 inherit); the run policy refitted to
price the take (today it prices an elite by its relic only, so the expert takes the forced elite and no more); and a
pilot that Rests when it must, without which every elite route here pays attrition no player would.

## What is new on screen (for the client's asks)

Each line is what the player sees, the field it reads, and the screen. None needs a new protocol type; the save
`SCHEMA` does not move.

1. **The loft's interest chip.** In every boss case the Scene shows an intent each turn (rule 49): "Interest due in 3",
   "... in 2", "... in 1", then "Interest: the Ragman gains 1 Grit" (2 on extra loose). Field: `EncounterView.scene.intent`
   (`text`, and `parts`: none for the countdown, a `status` part of Grit for the interest). The combat screen draws a
   Scene chip at the scene's spot, as it does for the drain and the fire; the countdown wants a clock glyph with the
   number, the interest a Grit glyph with "+1" pointing at the Ragman. The loft has no `scene.at` today; the content
   gives it one (the ledger on its table).
2. **His two phases and the interest on hover and in the wiki** (BRIEF 5.15's pattern listing): "Hides behind his
   Debtors for one round (Open the Ledger, Hooked Pole, Foreclose, Call in a Debt), then fights (Hooked Pole, Hooked
   Pole, Count It Twice). The room charges interest from its fourth turn." Read from content, as every enemy's pattern
   is.
3. **The elite's lead says what it pays**: "Pays: a relic, a card and a rare card." The board's lead card reads the
   case's `onClose` reward with its tier.
4. **The take's reward screen.** After an elite case's own card reward, a second card reward of three rares, titled by
   the case ("Big Sal's take"). It is the boss's rare screen with the case's name; the rarity marks are already asked
   for (`CardFaceView.rarity`).
5. **Regular's line on the new-run screen** says what Regular drops from Hard (rule 130's list as reworded in 4b).

## Engine changes (said loudly)

No change adds engine state; no save shape moves. Three small code changes outside content:

1. **A Scene action with no effect shows its name** (core `plan.ts` intentView, which today returns no intent for "a
   Scene's Quiet"). Needed for the interest's countdown. Rule 49 already says a Scene shows an intent each turn. If the
   builder must stay in content, the fallback is interest of 1 a turn from the first turn (`i1`, measured above: the
   bold decks pay 3 to 5 HP more than with the countdown).
2. **The interest's text** names the boss ("the Ragman gains 1 Grit", not "every Ragman ..."): the renderer of a `named`
   target when one enemy of that type can stand (text only).
3. **One line in `core/src/engine/scry.ts`** and one sentence in rule 90 (4d), to carry to the scry branch, which owns
   rules 85 to 90.

And in the bot: **`sim/src/eval.ts`, a won encounter outranks any open state** (4c), with its behaviour test.

Content only: the Ragman's pattern (opener and cycle; the stepFilled swaps removed), the three boss cases' Scene pattern
and spot, the three elite cases' `onClose`, and their rule texts. Regular's steps (4b) are content if the 10% and the
earlier waves are written into the enemies and waves themselves, or a two-field move in core's `Economy` (out of
`economy.hard`) if they stay knobs; either way no state. The rule texts that move: rule 96 (an elite case's take), rules
130 to 137 (what Regular keeps), rule 90's sentence, and the Ragman's wiki sentence. Every changed number carries a dated comment naming the
owner's ask (BRIEF 5.10, 5.11; 2026-12-06), never in player text. The trace is re-recorded with `--write` (the boss
and the elites play differently), and `pnpm game`, both soaks and `pnpm sim:coverage` are the gates.
