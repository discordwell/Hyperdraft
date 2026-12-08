# teeth-check: an independent check of the teeth, by play and by measurement

**The goal.** The owner played Four Dollars on Hard and asked for it bolder (BRIEF 5.10, 5.11). The teeth build
(f8dc0d88 to 2fae1c52) answered four faults the act1-tuned check and five breakers found: the boss's danger could be
declined and a Block deck outlasted him; elites were death, not a bet; on loose a deck's power rarely arrived in Act 1;
and four smaller items. This check played the build by hand, measured it again on seeds nobody had used, broke each new
mechanic on purpose, and fixed the one place where text said less than its mechanic. Labels: **measured** (run here),
**inferred**, **guess**. Branch `yard-core2` from 2fae1c52 (the trunk's clone fix in); the late notes
(owner-late-notes.md) read at the start and again before finishing.

## The verdict

- **The boss's danger can no longer be declined, and outlasting him now costs** (measured). He fights after one round
  whatever the player reads: in my R3, debts never read, his Hooked Pole read 10, then 12 on turn 7, then 17 on turn
  11, and he killed my turtle on turn 11. In fight only (the decliner's boss, fresh shuffles) the turtle pays 15.1 HP
  over 12.3 turns, more than every bold deck (7.9 to 12.9). Whole runs on loose: decks holding a power kill him in 8.8
  turns for 12.8 HP; decks without one take 12.0 turns, 21.5 HP, and 26 of the 32 boss deaths. Every step of it is on
  the screen first: "Interest due in 5" to "1", then "Interest: the Ragman gains 1 Grit", his Grit, every intent's number.
- **Elites are a bet a ready deck can take and is paid for, but the sim's routes still lose to attrition** (measured).
  The take offers a power in 58 to 61% of loose takes. A committed deck that takes elites from day 5 loses 2 to 6% of
  the elite fights it starts and leaves with about 3 rares (the safe route 1.8), and its boss is cheaper. But the routes
  still survive 6 to 10 points less than the safe route on loose (16 for the owner's deck) and 23 on extra loose,
  because they reach the boss with 35 HP against 49 and **no sim line ever Rests** (0.00 a run, every line). My R2
  rested after Big Sal on day 2 and before the third elite, took all three, and won with the boss dead on turn 4.
  Big Sal met on days 1 to 4 still kills 46% (loose) and 67% (extra loose) of the every-elite route: the first elite
  is unchanged by design.
- **The spike arrives on loose** (measured): a power played before the boss in 27% of the loose expert's runs and by
  the boss in 49% (before the teeth, same seeds: 9% and 13%); the committed ready lines 48 to 54% before. **Extra loose is no longer a step
  beyond loose on this measure**: its expert plays a power by the boss in 46% (loose 49%), because its powers are
  uncommon and its take never offers one (2 of its 15 rares multiply damage; the expert skips a third of its takes).
  Extra loose stays beyond loose in survival (+10.0 points for the expert) and in the big turn (best boss turn median 67
  against 43), not in elite routes (-6 to +0).
- **The teeth cost the cautious lines and pay the bold ones** (measured, paired against the build before them on the
  same fresh seeds): the expert 91.3% to 85.0% (-6.3 [-10.1, -2.5]), the safe route -8.0, the ready route +4.0 [-0.6,
  +8.6], every elite +8.3 [+3.9, +12.7]. The expert's 85.0% is under the maintainer's 90-95% sketch; the owner's words
  ask for bold play to win, and it does more often than before.
- **Smaller items**: Regular is still not a small step from Hard on loose (+12.3 [+8.2, +16.5] points for the expert,
  +13.7 for the owner's deck; 4b was not built). Growth for the day pays in ordinary cases when read by intervention
  (days 5 to 8: 7.4 HP a case with no upgrades, 4.8 with Study's 2, 3.1 with 4). The stall is fixed, and its behaviour
  test fails when the fix is taken out. Rule 90's sentence does what it says and opens one bounded loop (28 plays,
  stopped by rule 160).
- **Play** (five runs, section 1): the break runs broke the game a little (R2's 178-damage turn, the Ragman dead on turn
  4 for 6 HP); the outlast runs lost, two at the forced Big Sal and one at the boss.
- **Text against mechanic**: the new mechanics do what they say. One page said less: the wiki's Tunings page showed the
  loft's interest (and the elites' and the Ragman's Grit) as content paths. **Fixed** with a test (22981b76). Reported,
  not changed: the extra-loose take is not "the multipliers"; rule 100 promises the take for every elite case, true only
  while Acts 2 and 3 have none.
- **Mutation**: each of 13 breaks of the new mechanics fails 1 to 23 tests; none passes unnoticed.
- **Gates**: `pnpm game` (2,991 tests after the fix), `pnpm game:soak` and `--tuning extra-loose` (the trace gate
  unchanged: no rule or number moved), `pnpm sim:coverage` (0 problems, 0 stalemates).
- **Said loudly**: while stopping my own mutation runner I killed one `vitest run --project game --maxWorkers=3`
  process (pid 22322, started 18:38) that was not mine. If another session's `pnpm game` failed near 18:40, run it again.

## 0. The owner's words

One row each: BRIEF 5.10 and 5.11 sentence by sentence, then the four items as this step was given them. Hard,
confirm[500..800), the expert unless a row names another line; "loose" is the default game. Rows the teeth did not touch
cite act1-tuned's measure and say so.

| the owner's words | | the number or the turn that shows it |
|---|---|---|
| **5.10** "the only way to scale damage is the grit" | met | R2's boss turn was Drunk times hits times Grit with Exposed under it (Needle Beer+ 10 hits of 12); Bleeding, Exposed and multi-hits as act1-tuned measured them (not re-measured). |
| "multiple systems combining ... cards that hit multiple times, plus strength gain" | met | R2's 178 (multi-hit x Drunk x Grit x Exposed); best boss turn median, fight only, 62 to 96 for the committed decks (loose), 92 to 158 (extra loose). |
| "there's just not enough bleed" | partly | The Long Con is now taken from the take 34 to 67 times in 300 runs a line on loose (the expert's second most-taken take card). On loose it still arrives mostly through an elite. |
| "enemies don't get that much tougher over time" | met in a fight, Act 1 | Within the boss fight he gets tougher every turn after the fifth (Grit +1, extra loose +2; R3: Hooked Pole 10, 12, 17). Across acts: Acts 2 and 3 are not on this branch. |
| "there's nothing that feels like it's going to absolutely pop off ... Like a demon form" | met on loose; partly on extra loose | A power by the boss in 49% of the loose expert's runs (13% before the teeth, same seeds), 58 to 64% of the ready lines'; R2 popped by day 7 and broke the boss on turn 4. Extra loose: 46% by the boss, level with loose, though its turns are bigger. |
| "you have to have the right conditions for it to be good" | met | The take's powers need none; R2's engine needed only drinks in the deck. Not re-measured beyond play. |
| "Why not just let Mean Drunk scale indefinitely?" | met | R2: Mean Drunk+ to Grit 5 and Drunk 9 in one turn, no cap met; Drunk 10 (rule 81) is the owner's own rule. |
| "games are meant to feel like you're breaking the game a little bit" | met for a built deck | R2: 178 in a turn, the Ragman dead on turn 4 for 6 HP, three elites dead on turns 6, 3 and 2. R5 solved rather than broke (9 HP at the boss case's close). |
| "absolutely get overwhelmed by a crowd ... fine" | met | Sorkin's Vault's crowd killed R3; Big Sal's refilling room cost R5 29 HP after Big Sal fell. |
| "enemies spawning their equal-power-level enemies feels a little bit broken" | met | One call brings one person (summons.test.ts); no change here. |
| "Slay the Slayer enemies gain significantly in health over each act" | not measured | Acts 2 and 3 are on yard-acts. |
| "you need to both allow for bolder play and plan for bolder play" | met for the boss, partly for elites | The boss: decks with a power pay 12.8 HP, decks without 21.5 and 26 of 32 boss deaths. Elites: the bold route is paid (3 rares, a cheaper boss) but still survives 6 to 16 points less on loose and 23 on extra loose (section 2). |
| "I feel like the overall difficulty is well-tuned for hard mode" | not measured whole | Act 1 only: the expert 85.0% on loose, 95.0% on extra loose, against the owner's build's 68.7% (yard-hub 17a6f39b). |
| **5.11** "2 cards upgraded is powerful ... Fence sometimes beats Study ... Rest is something that you do when you have to" | partly | Study 2 (rule 110); the expert Studies 3 times and visits the Fence once a run. No sim line ever Rests (0.00 a run, every line), including the elite routes that reach the boss with 25 to 37 HP: a strong player rests there (my R2 rested twice). |
| "assume that players are playing somewhat optimally" | partly | The strongest lines here are the committed decks (77.3% bruiser ready) and the safe expert (85.0%); my R2 beat both styles' bosses. The sim's elite routes are not optimal: they never rest. |
| "you should be tuning on hard" | met | Every number here is Hard first. |
| "A good player ... should be able to beat hard. Even an AI player" | met for Act 1 | The expert 85.0% loose, 95.0% extra loose; R2 and R5 won. |
| "Look at how closely ... Max Ascension and on Normal are" (Regular a small step) | not met | Regular minus Hard, paired: the loose expert +12.3 [+8.2, +16.5] points (97.3% against 85.0%; act damage 37.4 against 57.8), the owner's deck +13.7 [+9.7, +17.7]; extra loose's expert +3.3 [+0.9, +5.8]. 4b (Regular keeps Hard's enemies) was not built. |
| "Best runs are likely to simply just go off" | met | R2 178 in one boss turn. Fight only, fresh shuffles, best boss turn P90 / max for the committed decks with their power: loose 90 to 146 / 140 to 215, extra loose 155 to 243 / 235 to 444; the turtle P1 55 / 64. |
| "If you're powerful you end up taking more risks and by taking those risks you sort of increase your expected power" | partly | The pay is there: ready lines leave with 2.8 to 3.6 rares (safe 1.8) and a power before the boss in 48 to 54% (safe 20%). The survival is not: ready -9.7 points against safe (loose), -22.7 (extra loose). |
| "If you're not powerful you have to make less aggressive decisions in order to survive" | met | The safe route 83.7%; the every-elite route 29.7%; an elite on days 1 to 4 kills 46%. R1 and R4, the decks that never built damage, died to the forced elite. |
| "avoid ... Only the luckiest runs get through or ... pure greed" | partly | R2's day-2 Big Sal greed won, with a Rest after; the every-elite route survives 29.7%: greed is a real risk, not the only line. The luck quartiles were not re-run (act1-tuned: 88.8% for the poorest quartile). |
| "heal after a case was strong because the rest power was kind of weak" | not measured | Healing unchanged by the teeth (3 on Hard). |
| "The card that gives you a strength when you toss it is actually incredibly powerful" | met | Spit on Your Hands spent more than played by the expert (act1-tuned); unchanged. |
| "draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks" | partly | The owner's deck line 86.0% on loose, its boss 8.4 turns for 18.6 HP; with elites 70.0%. Extra loose 92.7%, a power by the boss in 27%. |
| "figuring out that level of optimal strategy is fun" | met in play | R2's turns were puzzles of order (Rough Up before Needle Beer, the drink count before the hits). |
| "retune ... swingier" | met | The boss now ranges 6.7 to 12.0 turns by whether the deck scales; R2 and R3 on the same tuning: dead on turn 4 against killed on turn 11. |
| "make it loose ... additionally go and make it extra loose. And let me play both" | partly | Both ship and both were played (R4, R5). Extra loose is beyond loose in survival (+10.0) and turn size (67 against 43), level in power by the boss (46% against 49%), and no better for elite routes. |
| **Item 1**: the boss's danger can be declined; a Block deck outlasts him | met | Declining buys nothing after his first round (R3); the turtle pays 15.1 HP in fight only, more than any bold deck; decks without a power pay 21.5 HP and 26 of 32 boss deaths; shown first by the countdown and his intents. |
| **Item 2**: elites are death, not a chosen risk; a strong player should take one when ready and be paid | partly | A ready deck's elite kills 2 to 6% and pays about 3 rares and a cheaper boss; the first elite on days 1 to 4 still kills 46 to 67%; the betting routes still lose 6 to 23 points, from attrition no sim line rests off. |
| **Item 3**: on loose the spike rarely arrives; extra loose one step beyond | met on loose; not on extra loose | Loose, the expert: a power before the boss 9% to 27%, by the boss 13% to 49% (before and after the teeth, same seeds). Extra loose: 36% and 46%, no longer ahead of loose on this measure. |
| **Item 4**: growth buys nothing; Regular 10 over Hard; the stall; the empty scry | partly | Growth pays when forced (Study 0 / 2 / 4: days 5 to 8 cost 7.4 / 4.8 / 3.1 HP a case; survival 61.0 / 84.5 / 100%); Regular +12.3 points over Hard on loose (not built); the stall fixed with a behaviour test; the empty scry ruled in the player's favour, in one sentence and one engine line. |

## 1. Play: five Act 1 runs on Hard in the text game

How: every choice between fights (cards, leads, days off, relics, the take) by hand, and the turns of the fights each
question is about (the elites I bet on, the bosses I tried to decline or outlast) by hand. To fit five runs, the
ordinary cases and the tail of three elite and boss fights were played by the expert's turn search through the same
session log (a scratch `auto` verb that logs each action exactly as `act` does, so `play:session replay` checks every
hash); the table says whose turns were whose. Seeds: confirm 2006303, 2006310, 2006317, 2006324 (unused by any earlier
step), and act1-tuned's P1 seed 2000003 for one turtle, so it could follow P1's route and picks and be held against P1's
turtle before the teeth. The runs are in the scratchpad (`teeth-check/play/R1` to `R5`; `play:session turns` replays each).

| run | build | result | elites | boss |
|---|---|---|---|---|
| R1 loose | outlast: Block and draw (Fire Escape+, Inside Man+, Applejack, Absinthe+, Get Under His Skin); no Filing System offered | **lost to the forced Big Sal, day 10** | Big Sal: I played turns 1-7 (67 to 47), the search turns 8-17, dead | not reached |
| R2 loose | break: the drink engine (Mean Drunk+, Needle Beer+, Rotgut, Absinthe, Coffee Royale, Iron Liver, Thermos), Throw the Book, Back Alley Rules+; **Big Sal on day 2 on purpose**, then every elite | **won**, 67/70 after the heal | Big Sal day 2: 6 turns, 63 to 27 (Rest next day); the Peacoat day 8: dead on turn 3, 12 HP; the Professor day 10: dead on turn 2, 16 HP | Sorkin's Vault from 44 HP, debts never read: **the Ragman dead on turn 4**, 6 HP |
| R3 loose | outlast on P1's seed and route: one Filing System (P1 had two), Crowd Control, Talk Him Down, Index Cards, Field Glasses; the take's Bad Temper passed over for Mind Palace | **lost at the boss, turn 11** | Big Sal day 6 (search): 12 turns, 70 to 30 | Sorkin's Vault from 51 HP, debts never read, all by hand: 51 to 0 in 11 turns, the Ragman at 115 of 198 |
| R4 extra loose | outlast: two Stakeouts+, Walk It Off, Sleeve Card, Cross-Check, Field Glasses bought; The Long Con passed over on day 2 | **lost to the forced Big Sal, day 9** (search) | 63 to 0, 11 turns | not reached |
| R5 extra loose | break: Combination+, Throw the Book+, Airtight Case (day 10), Night Shift from the take, Rough Up+, Jab+ | **won**, 64/70 after the heal | Big Sal day 6: dead on my turn 4; the case 9 turns, 54 to 21 (the room refills while the ledger fills) | The Roofs (warned) from 56 HP: I played turns 1-2, the search the rest; dead on turn 7 (56 to 15), case closed turn 13 at 9 HP |

**Did the long fight ask more as it ran, and was it shown first?** Yes, both tunings. R3, by hand with the debts never
read: his first round (Open the Ledger, Hooked Pole 10, Foreclose 4x2, Call in a Debt), then Hooked Pole 12 on turn 7,
Count It Twice 11 twice on turn 9, Hooked Pole 17 on turn 11 at Grit 7, which killed me. Each number was on his intent the
turn before; the Scene read "Interest due in 5", 4, 3, 2, 1, then "Interest: the Ragman gains 1 Grit" every turn. In R5
(extra loose) the Scene read "Interest: the Ragman gains 2 Grit" and his Count It Twice read 11 twice by turn 7. When he
was dead, the Scene read "Interest: the Ragman gains 1 Grit does nothing now: it would change nothing (rule 155)" (R2,
turn 6): the text held. Leaving the debts unread bought nothing after his first round: the Debtors stayed and shoved 3 a
turn each, and he hardened on schedule.

**Did the elite feel like a bet?** R2's Big Sal on day 2 was a real bet: 36 of 63 HP with the starter deck and Absinthe, and a
Rest after. The take that time offered no power (Old Partner, Eureka, Back Alley Rules); Back Alley Rules+ paid in every crowd
after. The second and third elites, taken with the engine in the deck, cost 12 and 16 HP and fell on turns 3 and 2: the
ready deck's bet, paid in rares (the third take offered On the Payroll). R5's Big Sal on day 6 died on my turn 4, but his
case stayed open for the ledger and the room refilled Goons and a Mugger, so the case cost 33 HP: in an elite case the
kill is not the end, and the fight-only numbers (which stop at the kill) do not see that cost. For the outlast decks
(R1, R4) the forced Big Sal was a wall, not a bet: he Blocks 10 and gains 2 Grit every third turn, his Mugger gains 2 Grit
a swing, and a deck that deals under about 10 a turn never gets him down.

**Did the run find its engine?** R2 by day 7 (Mean Drunk, uncommon, and Needle Beer, common, from case rewards; Rotgut,
common, from an optional step): commons and uncommons, as break-spike found; the takes added Back Alley Rules, Everybody
Freeze and On the Payroll. R5 late: Airtight Case on day 10, Night Shift from the take. The outlast runs never looked
for one, which is the point of them.

**Biggest turn.** R2, the boss's turn 3: **178** (Rough Up 13 and Exposed, Needle Beer+ 10 hits of 12 at Drunk 8 and Grit
4, Jab 16 twice, Gumshoe 13), the Ragman 192 to 14. R2's Professor, turn 2: 69. R5: 87 on the boss's turn 4 (the
search's), mine 38. R1, R3, R4: 18 to 27.

**Breaking it a little, or solving it?** R2 broke it: the Ragman never left his first round. R5 solved it, narrowly (9 HP
at the case's close). R1, R3 and R4 lost: the conservative play now loses, which is the owner's ask; whether a
two-Filing-System turtle should still scrape through is a call the numbers leave open (act1-tuned's P1 won the same
seed's boss for 11 HP before the teeth; my one-Filing-System R3 died there).

## 2. Measured on fresh seeds

How: whole Act 1 runs on Hard, `pnpm sim:damage runs`, **confirm[500..800)** (300 seeds no earlier step used: act1-tuned
took confirm[0..500) on loose and [0..300) on extra loose, the teeth build [0..300)), 6 workers, the shipped run policy
table, on a snapshot of 2fae1c52. Lines as act1-tuned and teeth defined them (`notes`' `out/at/lines.zsh`): the expert;
the safe route (`elite=-1000`), every elite as it opens (`elite=1000`), timed (`elite=100`), ready (`elite=-40`, none
before day 5); the owner's deck; the forced bruiser, owner's deck and fixer with the ready bar. Base: the teeth build's
own baseline tree (61e0b2e4) on the same seeds. Fight only: the teeth build's build groups (the expert's leaving builds,
the committed decks with their power, the turtle P1, the breakers' builds) on fresh shuffles (each build's id moved, so
every deck is drawn anew), every elite and boss form twice, from 70 HP on day 11. Every sim line is piloted by the T2
turn search (the late notes' item 5: a rollout pilot plays about 6 HP a fight better). Paired differences by seed, 95%
intervals. Scripts and outputs: the scratchpad's `teeth-check/` (`battery.zsh`, `battery2.zsh`, `an.py`, `take.py`,
`fights.py`, `reg.py`, `out/`).

### Whole runs (Hard, confirm[500..800))

| line | loose won | boss turns / HP | boss deaths of all | power before / by the boss | rares leaving | HP into the boss | extra loose won | xl boss turns / HP | xl power before / by |
|---|---|---|---|---|---|---|---|---|---|
| expert | 85.0% | 10.4 / 17.1 | 32 of 45 | 27% / 49% | 1.98 | 47.6 | 95.0% | 8.0 / 14.0 | 36% / 46% |
| owner's deck | 86.0% | 8.4 / 18.6 | 31 of 42 | 23% / 45% | 1.81 | 46.8 | 92.7% | 7.6 / 19.8 | 20% / 27% |
| safe route | 83.7% | 10.7 / 18.7 | 38 of 49 | 20% / 42% | 1.83 | 49.4 | 95.7% | 8.3 / 15.4 | 36% / 47% |
| ready route | 74.0% | 8.5 / 11.7 | 30 of 78 | 48% / 58% | 3.00 | 36.2 | 73.0% | 7.2 / 11.6 | 39% / 47% |
| timed route | 46.7% | 8.0 / 9.6 | 18 of 160 | 43% / 46% | 3.51 | 30.3 | 46.0% | 6.6 / 10.9 | 29% / 33% |
| every elite | 29.7% | 7.6 / 9.1 | 20 of 211 | 32% / 34% | 3.58 | 24.9 | 23.7% | 6.6 / 10.3 | 19% / 21% |
| bruiser, ready | 77.3% | 6.7 / 15.8 | 45 of 68 | 54% / 64% | 2.93 | 34.5 | | | |
| owner's deck, ready | 70.0% | 7.2 / 13.1 | 38 of 90 | 51% / 58% | 2.83 | 36.0 | | | |
| fixer, ready | 76.0% | 7.0 / 13.0 | 28 of 72 | 48% / 58% | 3.58 | 36.9 | | | |

Against the build before the teeth (61e0b2e4, the teeth build's own baseline tree, same fresh seeds, paired): the expert
91.3% to 85.0% (-6.3 [-10.1, -2.5]), the safe route 91.7% to 83.7% (-8.0 [-11.7, -4.3]), the ready route 70.0% to 74.0%
(+4.0 [-0.6, +8.6]), every elite 21.3% to 29.7% (+8.3 [+3.9, +12.7]). The ready route's gap to the safe route closes from
-21.7 [-27.3, -16.0] to -9.7, every elite's from -70.3 to -54.0. A power played before the boss: the expert 9% to 27%,
the ready route 10% to 48%; rares in the leaving deck 0.98 to 1.98 and 0.96 to 3.00. The boss: the expert's 11.7 turns
and 13.2 HP become 10.4 and 17.1, fights reaching turn 12 43% to 32%, the boss's share of its deaths 14 of 26 to 32 of 45.
The teeth cost the cautious lines a little more on these seeds than on the teeth build's pool (the expert -6.3 against
its -3.0 [-6.4, +0.4], the safe route -8.0 against -5.0); the intervals overlap, and here both are clear of zero.

Against the teeth build's own numbers on confirm[0..300) (its "new" column): the expert 85.0% against 86.3%, the owner's
deck 86.0 against 86.0, safe 83.7 against 84.7, every elite 29.7 against 25.7, timed 46.7 against 40.7, ready 74.0
against 70.7; the committed ready lines 70.0 to 77.3 against 73.0 to 76.0; extra loose's expert 95.0 against 95.3.
Every line repeats within its pool noise on fresh seeds.

### Item 1: the boss

- **Whole runs, loose**: the boss is the act's main killer for every line that does not bet on elites (31 to 38 of 42
  to 49 deaths), 10.4 turns and 17.1 HP for the expert. Count It Twice acts in 95% of the expert's boss fights and the
  interest in 92%; his Grit by the end averages 6.5. Fights reaching turn 12: 32% (43% before the teeth, same seeds).
- **It asks more of the deck that does not scale**: the expert's runs that play a power fight him 8.8 turns for 12.8 HP
  (6 deaths of 144 fights); those that do not, 12.0 turns for 21.5 HP (26 of 143). The ready route with a power: 8.0 / 10.4.
  Extra loose, the expert: 7.1 / 11.4 with a power, 8.7 / 16.2 without.
- **By form** (loose, the expert): the Ledger Cage 15.0 HP, Sorkin's Vault 23.3, the Roofs 19.3. The Vault is the dearest
  now; its crowd (Debtors, then the tickets' two Ragpickers) is where my R3 died.
- **Fight only, the decliner's boss** (no step fills, fresh shuffles; loose / extra loose): the expert's builds 14.8 HP,
  11.8 turns, 6 of 180 dead / 8.2 HP, 7.5 turns; the turtle P1 15.1 HP, 12.3 turns (his worst acts in 98%, the interest in
  100%); the bold decks with their power 7.9 to 12.9 HP in 5.9 to 8.1 turns / 7.4 to 10.0 HP in 4.9 to 7.0. The turtle now
  pays the most of any group, as the teeth build found (15.1 against its 13.4). Best boss turn (median) for the bold
  decks 62 to 96 loose, 92 to 158 extra loose; the expert's builds 43 and 78.
- **What declining still saves** (fight only, the same builds and shuffles with his first round hardened from turn 1, the
  designer's `hard` arm; it keeps the Debtors standing, so it overstates what a real read costs): the expert's builds
  0.7 HP (14.8 against 15.5), the bold decks 2.6 to 3.5 (loose) and 1.4 to 2.4 (extra loose), break-owner's L1 6.1, and
  the turtle nothing: it pays 1.6 HP less read than unread. Before the teeth, declining was worth 3 to 7 HP to every deck
  (teeth-design). Against the build before the teeth on the same shuffles, the decliner's boss: the expert's builds 7.2 to
  14.8 HP, the turtle 7.8 to 15.1, every bold deck within 1.1 HP of before (loose); extra loose, the expert 6.5 to 8.2, the
  bold decks 1.2 to 2.0 HP cheaper. Base fight only had 2 of 180 expert boss fights at the 30-turn cap; the teeth, 0.

### Item 2: elites

- **The routes** (loose, paired against the safe route): ready -9.7 [-15.1, -4.2], timed -37.0 [-43.7, -30.3], every elite
  -54.0 [-60.6, -47.4]; the committed decks with the ready bar: the bruiser -6.3 [-12.5, -0.1], the fixer -7.7 [-13.7,
  -1.6] against the expert's safe route, the owner's deck -16.0 [-21.6, -10.4] against its own line. Extra loose: ready
  -22.7 [-27.9, -17.4], timed -49.7, every elite -72.0.
- **The fight is not what kills a ready deck.** Elites met on days 5 to 7 kill 2 to 6% of the committed ready decks and
  12% of the expert's ready route (8% on extra loose); on days 8 to 11, 2 to 4%. Their deaths fall at the boss (the
  bruiser's 45 of 68) after they arrive with 34 to 37 HP against the safe route's 49. Every line Rests 0.00 times a run.
- **The first elite is still the wall**: an elite met on days 1 to 4 (nearly always Big Sal) kills 46% of the
  every-elite route (loose) and 67% (extra loose), 38% and 51% of the timed route. An elite taken under 40 HP kills 13%
  of the expert's (2% above 40).
- **The pay**: the take offers one of the five powers in 58 to 61% of loose takes and the bot takes it 56 to 66% of those
  times; the routes leave with 2.8 to 3.6 rares against the safe route's 1.8, the ready lines play a power before the boss in 48
  to 54% of runs (the safe route 20%), and fight the boss in 6.7 to 8.5 turns for 11.7 to 15.8 HP against 10.7 and 18.7. The
  leaving build is the better one (the teeth build's bench: about 5 points; not re-run here). On extra loose the take
  never offers a power (they are uncommon there) and a third of takes offer Dutch Courage or Con Artist.

### Item 3: the spike

- Loose: a power played before the boss in 20 to 27% of the safe lines' runs (the expert, the owner's deck, the safe
  route) and 32 to 54% of the lines that bet on elites; by the boss 42 to 49% and 34 to 64%. Before the teeth, same
  seeds: the expert 9% and 13%, the ready route 10% and 12%, every elite 5% and 7%.
- Extra loose: the expert 36% before and 46% by the boss, the owner's deck 20% and 27%: level with loose or below it on
  this measure. What extra loose keeps beyond loose: survival (the expert +10.0 [+5.7, +14.3] points, the safe route
  +12.0, the owner's deck +6.7) and the size of the turn (best boss turn median 67 against 43 for the expert, the
  breakers' and committed builds 92 to 158 against 62 to 96 in fight only). The elite routes are no better on extra loose
  (every elite -6.0 [-12.0, -0.0], timed -0.7, ready -1.0).

### Item 4: the smaller faults

- **Regular against Hard** (paired by seed): the loose expert +12.3 [+8.2, +16.5] (97.3% against 85.0%; act damage 37.4
  against 57.8), the owner's deck +13.7 [+9.7, +17.7] (99.7% against 86.0%); extra loose's expert +3.3 [+0.9, +5.8]. The
  teeth build measured +11.3 and +13.3 on confirm[0..300): the same. Not built (teeth.notes: it moves two knobs out of
  core's `economy.hard`, a change for the join).
- **Growth for the day** (the teeth build retired the thirds line and reads growth by intervention): repeated on fresh
  seeds, confirm[500..700), the expert, Study's upgrades forced to 0, 2 (as shipped) and 4. Ordinary cases on days 1 to 4
  cost 3.6 / 3.6 / 3.5 HP, days 5 to 8 7.4 / 4.8 / 3.1, days 9 to 12 5.0 / 2.9 / 2.5; survival 61.0% / 84.5% / 100% (0
  against 2: -23.5 [-31.1, -15.9]; 4 against 2: +15.5 [+10.5, +20.5]). Growth buys a lot from day 5; the thirds measure
  could not see it because the expert's decks all grow alike. No game change was needed, as the teeth build found.
- **The fight tool's stall**: fixed. Taking the bend out fails the behaviour test (section 4). On fresh shuffles fight
  only, 1 of 1,488 loose fights reached the 30-turn cap (an expert build against the Peacoat), none on extra loose.
- **A scry that reveals nothing**: rule 90 now says it counts, and it does (R3; section 3 for the bounded loop it opens).

## 3. Breaking the new mechanics on purpose

| attempt | what happened |
|---|---|
| Decline the danger (leave Read the debts unfilled) | No longer works (R3 by hand; mechanism read in boss.ts). After his first round he cycles Hooked Pole, Hooked Pole, Count It Twice whatever the step says. Unread, the Debtors stay and shove; read, they leave. Reading inside his first round hardens only that round's last two actions. Measured, fight only: leaving it unread now saves the expert's builds 0.7 HP, the bold decks 2.6 to 3.5 (loose), the turtle nothing (section 2). |
| Ignore the tooth: kill him before it bites | Works, as intended: R2 killed him on turn 4, before the interest fell due. Fight only (fresh shuffles, loose), the interest never acts in 67% of the bruiser's boss fights and 46% of the owner's deck's; it acts in 94% of the expert's builds' fights and in every one of the turtle's. |
| Dodge it: keep him off the board in Sorkin's Vault | Nothing to dodge: the countdown runs from the case's first turn, the Ragman comes in on turn 4 or 5 at the latest (rule 178's coin) or sooner, and interest on an absent Ragman does nothing and does not bank. |
| Freeze his growth: Bluff, Everybody Freeze, Forged Warrant | They skip a swing (Hesitate takes the place of an action already picked when it was shown, so his pattern moves on; inferred from intents.ts and rule 57); the interest is the Scene's (rule 49: cards cannot target it), so his Grit grows on. Shaken (rule 75) cuts every hit by a third: an answer, not an off switch. |
| Farm it | Nothing to farm: no card or relic reads an enemy's Grit (grep of the content); after his death the interest does nothing ("does nothing now", R2); Lead Pipe's Grit from the Ledger Cage's returning Ragpickers ends with the encounter (rule 97), and nothing earned there outlasts it (lint 22). |
| An infinite through rule 90's new sentence | Bounded. Peephole x2, Long Way Round, Dead to Rights and Field Glasses, with the whole deck in hand: 28 Peepholes, Grit 28, 2 x 28 to every enemy, stopped by rule 160 at 30 plays (break-loop probe on the shipped content; before the sentence the chain stopped at 2 to 4). It needs a draw pile emptied into the hand mid-turn; no run of mine came near it. |
| The take: shrink it, sour it | Retainer makes it 2 rares (its own words, "Card rewards offer 2 cards"). A soured elite's lead reads "Reward: 30 gold, a relic and a rare card" (R1, day 10): no card, the take kept, as rule 100 says. The take resets the rare pity (rule 124: "resets ... when a rare is offered"). |

## 4. Mutation: each new mechanic broken in a scratch copy

A copy of the tree at 2fae1c52 with the docs beside it; vitest's `game` project, 2,990 tests, 0 failing unbroken; each
break made alone and undone (`teeth-check/mutate.py`).

| broken on purpose | tests that fail | where |
|---|---|---|
| his cycle back to Hooked Pole, Foreclose, Call in a Debt (he hides for ever) | 6 | act1-enemies-spine, verify-4a enemies, wiki behaviour and build |
| the interest gives 0 Grit | 7 | act1-enemies-spine, tunings, wiki build and manual |
| the countdown 3 turns, not 5 | 6, and 3 suites that no longer load | act1-enemies-spine, session, pools, won-outranks-open, manual; tunings, wiki build, elite-take |
| extra loose's interest back to 1 in the Ledger Cage | 1 | tunings |
| no take after Big Sal | 7 | board-data, screen-economy, elite-take, wiki build, run-examples |
| the take offers uncommons | 23, and 6 suites | board-data, screen-economy, elite-take, frames, harness-books, pools, run-policy, spread, wiki |
| the forecast hides a Scene's empty action again | 5 | act1-b3-cases, act1-enemies-spine, wiki build |
| "every Ragman gains 1 Grit" again | 4 | act1-enemies-spine, wiki build and manual |
| an empty scry fires nothing | 2 | relics-a, verify-4a rares |
| a step names a swap whose action can no longer come | 1 | act1-enemies-spine |
| a lead does not count the take | 5 | board-data, screen-economy, wiki build, run-examples |
| the bots' evaluation without the bend under a win | 2 | won-outranks-open (the behaviour test) |
| Read the debts' two swaps removed | 14 | act1-b3-cases, act1-enemies-spine, act1-proof-cases, verify-4a enemies, onfill, wiki behaviour, build, cases |

The thinnest guards are one test each: extra loose's interest (a table test) and the stillToCome text (one walk of turns
1, 4 and 5). Both fail on the break, so neither passes unnoticed.

## 5. Text against mechanic

Checked in play, on the screen the player reads (each held): the Scene's countdown by name and its interest ("the
Ragman gains 1 Grit", extra loose "2 Grit"); "does nothing now (rule 155)" once he is dead; Read the debts naming the
swaps while they can still come and only "every Debtor flees" after (R2 after his death; R3 after his first round); an
elite's lead "Reward: 30 gold, a relic, a card and a rare card", soured "30 gold, a relic and a rare card"; the take as
a third reward choice of 3 rares, skippable; an empty scry firing Field Glasses (R3: Coffee Royale's scry with no unseen
card dealt 2 to every enemy before its draw shuffled the discard), as rule 90's new sentence says; the wiki's Ragman page
(his opener, then his cycle, then the swaps) and the loft's worked example.

**Fixed (22981b76), with a regression test that fails without it:** the wiki's Tunings page printed what extra loose
changes in a Scene or an enemy's actions as content paths: "cases.the_ledger_cage.scene.pattern.actions.5.effect.0.stacks
1 2" three times, and for the Ragman and the three elites "pattern.actions.3.effect.1.stacks 1". It now prints each
changed action as the game does: "Scene: The Ragman's Loft (The Ledger Cage, Sorkin's Vault, The Roofs) | Interest: the
Ragman gains 1 Grit | Interest: the Ragman gains 2 Grit", "The Ragman | HP 180. Call in a Debt: ... gains 1 Grit; Count It
Twice: 7 damage twice and gains 1 Grit | HP 220. ... gains 2 Grit". Wiki code only; no rule, number or play moved.

**Reported, not changed:**
1. **"On extra loose that pool is the multipliers"** (the builder's summary) is not so. Extra loose's rares are 15 cards,
   of which two multiply damage (Dutch Courage, Con Artist); the rest are case tools and rule-changers (Eureka, Mind
   Palace, Old Partner, Crime Scene, Night Shift, ...). Measured: a third of extra-loose takes offer Dutch Courage or Con
   Artist; the expert skips 33% of extra-loose takes (135 of 412). Said in teeth.notes and the build's summary only; no
   player text says it.
2. **Rule 100 promises the take for every elite case**, and the content gives it only to Act 1's three. True on this
   branch; at the join with Acts 2 and 3, either their elite cases get the same `onClose` or the rule names Act 1. The
   elite-take test lists the three Act 1 ids, so it will not see the gap; iterating every `tier: "elite"` case would.
3. The text game prints the take as a bare "Choose a card:" with no word that the three are rares (the client titles it,
   per the client asks; the text game shows no card's rarity anywhere). For whoever next works the text game.
4. Pre-existing, not the teeth: leaving the Fence without buying spends the day (R1, day 9); BRIEF 5.9's backing out is
   not on this branch.

## 6. Gates

- `pnpm game`: ok at 2fae1c52 (2,990 tests) and at 22981b76 after the fix (149 files, 2,991 tests; wiki:check 345
  pages, rule coverage 167 of 185).
- `pnpm game:soak`: ok (621.6 s; the slow tests 23 of 23, the fire census, the trace gate); `pnpm game:soak --tuning
  extra-loose`: ok (527.7 s). The trace was not re-recorded: this check moved no rule, number or play (the fix is wiki
  code), and the gate found the trace identical.
- `pnpm sim:coverage` (22981b76): 3,000 encounters and 300 runs each for random and greedy, 500 T2 runs (490 won, 0
  capped), Tier 0 on every step: 0 problems, 0 stalemates, every Scene action shown (the two never shown are Act 3's
  Chorister's, out of Act 1's reach). 697 s.
- Not run, as the task says: the client, `pnpm full`, a browser.

## Open, for the maintainer

1. **The elite routes lose to attrition no sim line rests off.** Every line Rests 0.00 times a run; the routes reach the
   boss with 25 to 37 HP against the safe route's 49, and their deaths fall at the boss (the bruiser with the ready bar:
   45 of 68). Until a pilot rests when it must, the routes' survival says more about the bot than about the bet (my R2,
   which rested twice, took all three elites and won). Next, as the teeth build said: a run policy that prices the take
   and a pilot that Rests; then, only if that still costs more than a few points, the HP economy around an elite.
2. **An elite case is dearer than its fight.** After the elite falls the case stays open for its steps and its room
   refills (rule 182): R5's Big Sal died on turn 4 and the case cost 29 more HP over 5 turns. Fight only stops at the
   kill, so the elite numbers there (2 to 15 HP for built decks) leave this out; whole runs carry it (elite fights 15.0 HP
   for the expert, 15.5 to 18.7 for the ready lines, 24.7 and 29.4 for the timed and every-elite routes).
3. **Extra loose is no longer a step beyond loose on the spike.** A power by the boss: 46% against 49% (the owner's deck
   27% against 45%). Its take never offers a power (powers are uncommon there) and two of its 15 rares multiply damage;
   the expert skips a third of its takes; its elite routes are no better than loose's while its safe route is 12 points
   easier. A design choice for the maintainer (for instance, the take on extra loose drawing from rares and the five
   powers together); not decided here.
4. **The first elite on days 1 to 4** kills 46% (loose) and 67% (extra loose) of the decks that meet it, unchanged on
   purpose. The owner's "Only the luckiest runs get through" is about whole runs, and the every-elite route's 29.7% says
   greed is a real risk rather than the only line; whether a day-2 Big Sal should be a 1-in-2 bet is the maintainer's.
5. **The turtle.** In fight only the two-Filing-System turtle (P1's build) still survives every boss fight from 70 HP for
   15.1 HP; in whole runs my one-Filing-System turtle died in Sorkin's Vault from 51 HP, and two Block-and-draw decks
   without damage died to the forced Big Sal (he Blocks 10 and gains Grit every third turn). The conservative play now
   pays, as the owner asked; if the maintainer wants a pure Block deck to have a slow, dear way through Big Sal, that is
   a deck question (a Block card that deals damage), not a boss question.
6. **Regular** is 12 points over Hard on loose (4b, a core change for the join).
7. **Rule 100 at the join**: Acts 2 and 3's elite cases need the take, or the rule names Act 1; the elite-take test lists
   three ids and will not see the gap.
8. The text game prints no card's rarity (the take's three rares read as any "Choose a card:"); leaving the Fence
   spends the day (BRIEF 5.9's backing out is not on this branch).
9. I killed one process that was not mine (pid 22322, `vitest run --project game --maxWorkers=3`, started 18:38) while
   stopping my own mutation runner; whoever owned it should run it again.

No engine state was added by this check; the save schema does not move. The one change is wiki code and its test
(22981b76).
