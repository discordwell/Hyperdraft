# act1-tuned: the final independent check of the retuned Act 1

**The goal.** HYPERDRAFT YARD's first game, the noir detective deckbuilder, has to work and be fun on the first try,
and Acts 2 and 3 are built on Act 1's curve. The tuning steps rebuilt Act 1 for the owner's words of 2026-12-06 (BRIEF
5.8, 5.10, 5.11, 5.13; the late notes of 5.14): bold cards, Exposed that lasts, Shaken a third, people just in, two
tunings (loose, the default, and extra loose), Hard first. This check measured it again without trusting the steps'
numbers, on the confirm pool, Hard first and the expert first; played two whole Act 1 runs by my own choices; broke the
new rules on purpose; fixed what said less than the mechanic; and lists what stays for the maintainer. Labels: measured
(I ran it), inferred (read from code or reasoned from runs), guess. Branch `yard-core2`, from 96032629 (the main line
was already merged; the rulings' two copies were identical; owner-late-notes.md read at the start and before finishing).

## The verdict

- **Ordinary cases are what the rulings ask, on both tunings** (measured, the expert, Hard, confirm): 38-39% clean,
  median 2 HP, mean 4.0, 9% at 11 or more, 3.3-3.4 turns, 1% closed in one turn, and the draw alone moves a case by 10
  HP between its best and worst shuffle. One line is out: growth for the day buys nothing (the top third pays 3.9 HP,
  the bottom 3.8-4.0).
- **Elites are not a risk a strong player chooses** (measured). Taking every elite as it opens costs 67 points of Act 1
  survival on loose (22% against 90%) and 77 on extra loose: Big Sal on days 2 to 5 with no upgrade kills 39% of those
  fights. Timing them by the policy's weight (elite=100) still loses 54-59 points. Big Sal on day 2 kills 55%
  (loose) and 72% (extra loose) of the starter decks that meet him, on day 6 with two upgrades 13-21%, on the expert's
  day 10 with six upgrades 5%. The few who live leave a better build on loose (+5.1 [0.4, 9.9] on the bench, 11 seeds)
  and not on extra loose (+0.6). The expert takes the forced one on day 9-10 and a third more (1.29 a run).
- **The boss is long and cheap for the cautious expert on loose** (measured): 11.5 turns for 12.8 HP (band 8-10, 15-22),
  and not the act's main killer (the forced Big Sal is). Its Block-and-draw deck outlasts the Ragman, as my P1 did with
  two Filing Systems. The committed decks are inside the band (8.2-9.6 turns, 17-23 HP). On extra loose the expert's
  boss is 7.9 turns and 12.5 HP: short and cheap.
- **Survival**: the expert 89.0% on loose (the bottom edge of 90-95%; 93.7% on dev, the one dev-confirm disagreement)
  and 96.0% on extra loose; the strongest line found is the forced fixer (93.2% loose, +4.2 [1.0, 7.4] over the
  expert). Each weaker preset pays clearly more (loose 89 / 28 / 20 / 5%). Regular is 10 points over Hard for the loose
  expert, not a small step.
- **Built decks break it a little; a deck that never built falls behind** (measured): fight only
  from 70 HP, the committed decks with their power kill the elites in 3.6-6.7 turns for 6-10 HP and the Ragman in
  6.0-9.9 for 9.6-13.3 HP (extra loose 4.9-7.8 turns), with best boss turns up to 270 (loose) and 435 (extra loose);
  the starter deck loses 44 of 120 of the same fights on loose and 87 of 120 on extra loose. On loose the powers rarely
  arrive before the boss (5-10% of runs play one); on extra loose they do (47% for the expert).
- **The text is the mechanic** (measured): Exposed, Shaken, Bleeding, just in, summons, drinking at 3, 5 and 10, and
  Grit 30 / Bleeding 50 / Grit 999 all do and show what they say; breaking rules 54, 75, 76 or The Long Con fails 6 to
  17 tests each. **Three gaps fixed**, each with a test (c3a796d4): rule 43's card from an optional step, Sorkin's
  pass-by-fighting warning to the Ragman, and the text game's lead line for rules 120 and 132.
- **Played as an expert** (two whole runs, both won): extra loose built for damage broke the elites (an 80-HP Big Sal
  dead on his third turn) and landed 88 in one boss turn; loose with two Filing Systems turtled the Ragman for 11 turns
  and 11 HP. The runs are recorded as game state, a block a turn, by a new `play:session turns` (0a47bccf), the owner's
  BRIEF 5.13 ask.
- **Gates**: `pnpm game`, `pnpm game:soak` (both tunings; the trace 101 items identical), `pnpm sim:coverage` (0
  problems, 0 stalemates) and `pnpm game:frames` (both tunings) are green at the head.

## 0. The owner's sentences

Met, partly or not, each with its evidence (measured unless marked). "Loose" is the default game; "extra loose" the
second tuning. All on Hard, the confirm pool, the shipped run policy table, unless a row says otherwise.

| the owner's sentence | | evidence |
|---|---|---|
| **5.8** "damage feels low" | met | A committed build's boss turn, fight only: loose, median 22-31 a turn and P90 47-96 by line (the census's own builds before the rework: 19 / 40); extra loose 33-44 / 70-139. My P2 landed 88 in one boss turn and killed an 80-HP Big Sal on his third turn. |
| "not a lot of options for scaling damage" | met | Five powers (Bad Temper, The Long Con, Dead to Rights, On the Payroll, Airtight Case) and five multipliers (Dutch Courage, Rub Salt In, Throw the Book at Him, Paper Trail, Jimmy), each taken and played by its deck's line in whole runs (every card in the pool is taken and played in the about 17,800 runs of this check, Follow the Trail and Case Board thinly; the fire census finds every card firing). |
| "a big chunk of damage very quickly ... in Slay the Spire there's a lot" | met | Best boss turn, fight only, median/P90/max: loose 50-100 / 81-153 / 131-270 by line (target 60 / 100 / 150+), extra loose 74-136 / 111-221 / 230-435. P2: 62 on the Peacoat's second turn, 88 on the Ragman's sixth. |
| "Expose, that ends after the turn ends, is fairly weak" | met | Rule 76: Exposed you apply holds through the first enemy turn (probe: 2, 2, 1, 0). Exposed is 13-20% of a boss fight's damage (15% for the expert's builds on loose; the census's band 20-25%). |
| "Weaken ... should probably do a little bit more" | met | Rule 75: a third (probe: a 10 hit lands 6; 1.5 x 2/3 lands exactly 10). |
| "it's much easier to finish the cases than it is to fight. Which is fine." | met | Ordinary cases passed by fighting: 0-1% of fights in every line; the case closes first. |
| "when you defeat the current enemy and new enemies come in, they should not attack right away" | met | Rule 54 (just in): every time in my two runs; the just-in truth test; breaking it fails 17 tests. |
| **5.10** "the only way to scale damage is the grit" | met | Bleeding (the grifter with The Long Con and Rub Salt In has 17 stacks at turn 6, and Bleeding is 28% of its boss damage on loose; 21 stacks and 23% on extra loose); Exposed (13-20% of a boss fight's damage); Paired multi-hits (Jimmy 6 hits of 9 in P2); Throw the Book's Exhausts; Airtight Case's steps. |
| "multiple systems combining ... cards that hit multiple times, plus strength gain" | met | P2's boss turn: Paired count x Exposed x Grit x multi-hits, with The Long Con's Bleeding underneath. The forced bruiser's Grit at turn 6 is 14.0 (25.1 on extra loose). |
| "there's just not enough bleed" | partly | On extra loose The Long Con is uncommon and the grifter's Bleeding is a plan (with Rub Salt In: 21 stacks at turn 6, 23% of the boss's damage; on loose, once held, 17 stacks and 28%). On loose The Long Con is rare: 8 of 19,200 Act 1 offers (break-bleed's scan), so a loose grifter rarely has it before the boss. |
| "nothing that feels like it's going to absolutely pop off ... Like a demon form" | partly | Every deck has one (above), and they pop when held (best boss turn median/P90/max: loose 50-100 / 81-153 / 131-270 by line, extra loose 74-136 / 111-221 / 230-435). On loose they are rare and come mostly with the boss's rare reward, after Act 1's fights; the shipped expert holds a power before the boss in 10% (extra loose 47%) of its runs. On extra loose they are uncommon and the expert took Bad Temper on 55 of 55 offers (tune-extra-loose). |
| "you have to have the right conditions for it to be good" | partly | The powers need none. The conditions left are identities, not safety (the list below); the window's 3 (legwork) and Paired (fixer) are conditions a deck builds toward. |
| Mean Drunk "why not just let Mean Drunk scale indefinitely?" | met | Mean Drunk, Bad Temper, Lead Pipe, Thermos, Rap Sheet and the window's 4 uncapped (tune-cards). Every cap left and its job: rule 160's 30 plays a turn (a zero-cost draw loop would never end a turn); lint 22's anti-farm (nothing that outlasts the encounter, healing, gold, cards, relics, earned without limit; Grit, statuses, energy and the spend limit grow without limit); Prize Belt's spend limit 2 or less (a real loop with Double Shift and kills); Drunk 10 (the owner's rule); a hand of 10 and a spend limit of at least 1 (the table's rules); Index Box's five symbols (at four a free play and spend every turn); Exhaust on the doublers and burners (Dutch Courage, Rub Salt In, Throw the Book at Him, Knuckle Up, Black Coffee, Bathtub Gin, Under the Table: a doubling on every redraw is geometric); Thermos 10 (a meter's top); summons 'up to 1' a caller and 2 for a boss (BRIEF 5.13); and conditions that are a card's identity (the window's 3, Paired, Rap Sheet's two statuses, the turn-1 relics, 'if this defeats the target'). tune-cards section 3 states each job. |
| "games are meant to feel like you're breaking the game a little bit" | met on extra loose, partly on loose | My P2 and three of the breakers' four builds broke the boss; on loose my P1 and the breakers' loose runs scraped by or turtled (break-spike L1, break-unlucky A). |
| "I feel like the overall difficulty is well-tuned for hard mode" (against the anchor) | not measured whole | Act 1 only: the expert preset survives 89.0% (93.7% on dev) against the anchor's 68.7% (yard-hub 17a6f39b, the owner's build); HP into the boss 49.3 against 38.8. Act 1 is easier for the bot than the act the owner played; the owner's verdict was on three acts, which wait for Acts 2 and 3. |
| "absolutely get overwhelmed by a crowd ... fine" | met | Crowds stay: the wine cellar's drain brings rats every turn beside its Goons (up to 4 of each), Sorkin's back room holds five (break-unlucky), Big Sal's office four (my P1, turn 4). |
| "enemies spawning their equal-power-level enemies feels a little bit broken" / 5.13 "one guy who was calling two dudes" | met | One call brings one person (summons.test.ts); Big Sal "up to 1 Goon", the Professor's Pickpockets, the Nightbird one Mack, the Ragman up to 2 Debtors (a boss). A weak caller of a hard person is allowed (the Nightbird, 8 HP, whistles in a Mack). |
| "Slay the Slayer enemies gain significantly in health over each act" | partly | Act 1's elites and boss grew (loose: Big Sal 50, the Professor 62, the Ragman 180; extra loose 72/90/220, Hard +10%); Acts 2 and 3 are resized on yard-acts by acts-growth-targets.md (section 7). |
| **5.11** Study 2 upgrades; days off unequal; Rest when you must | met | Study 2 upgrades (rule 110); the expert Studies 2.94 times a run, goes to the Fence 1.06, Rests never (0.00). No Rest target. |
| "you should be tuning on hard"; Regular a small step | partly | Every target here is Hard first. Regular is not a small step: the expert survives Regular 99.0% on loose, +10.0 [7.3, 12.7] points over Hard (+4.0 on extra loose), and mid +50 points. |
| "A good player ... should be able to beat hard. Even an AI player should be able to beat hard." | met for Act 1 | The expert preset survives Act 1 on Hard 89.0% on loose (93.7% on dev) and 96.0% on extra loose; the strongest line found, the forced fixer: 93.2% on loose (+4.2 [1.0, 7.4] over the expert preset) and 95.7% on extra loose; my two text-game runs on confirm seeds won, one where the loose expert dies. Whole-game wins wait for Acts 2 and 3. |
| "The deck that I did well with was draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks" | partly | The owner's deck as a forced line survives 90.6% on loose (+1.6 [-1.9, 5.1] against the expert) and 92.0% on extra loose (-4.0); the shipped expert does not draft it (it takes Block and draw, few multi-hits, no power before the boss), but it spends Spit on Your Hands for Grit twice as often as it plays it. |
| "The card that gives you a strength when you toss it is actually incredibly powerful" | met | Spit on Your Hands' Spent Grit unchanged; the expert spends it more than it plays it (played 0.58 and spent 1.15 times a run; the owner's deck 1.22 and 1.54). |
| "Best runs are likely to simply just go off" | met | Best boss turn P90 and max: loose 81-153 and 131-270 by line, extra loose 111-221 and 230-435; P2's 88. |
| "avoid ... Only the luckiest runs get through or only a run where you're initially lucky and you can just pure greed" | met / not measured | Luck is not the gate: the poorest quartile of first offers survives 88.8% [83.3, 94.3] for the loose expert (its best quartile 84.8%), 97.3% on extra loose; the owner's deck 86.4% and 90.7% (card values are loose's from the damage census; break-unlucky notes they read extra loose's cards at loose's worth). "Pure greed after early luck" was played by break-unlucky (two wins); not measured as a rate. |
| "retune, kind of based around being swingier" | partly | The spread across shuffles with deck and case held: eight shuffles of one ordinary case are 10.4 HP apart from best to worst (SD 3.7 within a case, as large as the 3.5 between cases), and 84% of cases have a best and a worst 5 or more apart (88% on extra loose). The elite and boss numbers are set by the build more than the draw (section 2). |
| "make it loose ... additionally go and make it extra loose. And let me play both" | met | Both tunings ship, both played whole on Hard here (P1, P2) and by the breakers; the 141 numbers that differ are tabled in tune-extra-loose.notes.md section 2 and on the wiki's Tunings page. |

## 1. The targets, measured

How: whole Act 1 runs, `pnpm sim:damage runs` on the confirm pool (confirm[0..500) loose, confirm[0..300) extra loose),
Hard first, then Regular; the shipped run policy table (the refit fitted on dev, tune-cards); no refit here (no content
moved a card's or a day's worth). The lines are tune-cards' and tune-extra-loose's (`out/tc/forced.sh`,
`out/xl/lines.sh`): each forced deck is the expert's table with `--archetype` and `--prefer` its deck's cards and power,
Attacks upgraded first; the owner's deck prefers Spit on Your Hands, Knuckle Up, the multi-hits, the draw and the big
Block. The risky route is the expert with `--run elite=1000` (every elite lead as soon as it is open), the safe route
`--run elite=-1000` (only Hard's forced first elite). The fight table is the sim's own (`fightTable` over the runs'
fight rows, `out/at/table.ts`); every comparison is paired by seed with a 95% interval. Scripts and outputs:
`packages/sim/out/at/` (gitignored): `battery.zsh`, `phase2.zsh`, `phase3.zsh`, `analyze.py`, `table.ts`.

### The table: target, measured, in or out (the expert preset, Hard, confirm)

| target (rulings; the owner's words bind, the numbers are the maintainer's) | loose | in? | extra loose | in? |
|---|---|---|---|---|
| Act 1 survival about 90-95% at the risk it chooses | 89.0% [86.3, 91.7] (445 of 500) | edge | 96.0% [93.8, 98.2] (288 of 300) | just over |
| ordinary: 30-40% clean (0-1 HP) | 39% | in | 38% | in |
| ordinary: median near 2 HP | 2 | in | 2 | in |
| ordinary: mean about 4 | 4.0 | in | 4.0 | in |
| ordinary: one in ten 11+ HP (P90 near 11) | 9% (P90 10) | in | 9% (P90 10) | in |
| ordinary: a rare death | 3 of 2,827 fights | in | 0 of 1,676 | in |
| ordinary: the top third by growth for the day pays about half the bottom | 3.9 against 4.0 HP | **out** | 3.9 against 3.8 | **out** |
| ordinary: the draw's spread wide (deck and case held) | 8 shuffles of one case: SD 3.7 HP, best to worst 10.4; 84% of cases 5+ apart; 68% hold a clean and a costly shuffle | in | SD 3.9, best to worst 10.6; 88%; 69% | in |
| ordinary length: median 3 turns, mean 3.3-3.7 (Spire's Act 1 hallway: 3, 3.3 / 3.7) | 3 / 3.3 | in | 3 / 3.4 | in |
| ordinary: one-turn closes about 5% at most | 1% | in | 1% | in |
| elites: 5-6 turns | 7.9 (median 7) | **out** | 5.9 (median 5) | in |
| elites: 10-18 HP | 14.1 | in | 9.9 | edge |
| elites: a real chance to die when taken hurt | 15% of elite fights begun under 40 HP (4% above) | in | 6% under 40 (1-4% above) | in |
| elites taken a run | 1.29 (Hard forces 1) | | 1.39 | |
| the risky route loses a few points against the safe one | every elite: 22.0% against 90.2% (-68); timed by the policy (`--run elite=100`, elites when the board weighs them high, not as they open): 35.3% (-54.0 [-59.9, -48.1]); `=200`: 25.0% | **out** | 19.3% against 97.3% (-78); `=100`: 37.3% (-58.7 [-64.2, -53.1]); `=200`: 30.3% | **out** |
| ... and leaves with a clearly better build | survivors' builds +5.1 [0.4, 9.9] on the bench, paired on the 11 seeds both left | | +0.6 [-1.6, 2.8] (10 seeds) | |
| boss: 8-10 turns | 11.5 (median 11) | **out** | 7.9 (median 8) | edge |
| boss: 15-22 HP | 12.8 | **out** | 12.5 | **out** |
| boss: the largest share of the act's deaths | 23 of 55 (elites 29) | **out** | 5 of 12 (elites 7) | **out** |
| Rest the valve (withdrawn by BRIEF 5.11) | Rest 0.00 a run; Study 2.94, Fence 1.06 | | Rest 0.00; Study 2.89, Fence 1.10 | |
| each weaker preset pays clearly more | 89.0 / 28.0 / 20.0 / 4.8% | in | 96.0 / 56.0 / 36.3 / 10.3% | in |
| Regular a small step from Hard | +10.0 [7.3, 12.7] points (99.0%) | **out** | +4.0 [1.8, 6.2] (100%) | in |
| luck is not the gate (the poorest quartile of first offers) | 88.8% [83.3, 94.3] (best 84.8%) | in | 97.3% [93.7, 100] (best 93.3%); card values loose's | |
| the build each preset leaves with, on the stand-in bench | section 2 | | section 2 | |

The other side of the act: act damage 52.8 (loose) and 48.0 (extra loose); HP into the boss 49.3 and 53.0; after the
boss fight 38.4 and 41.2; into Act 2 after the 90% heal 66.7 and 67.0.

### Every preset and line, Hard (whole runs, confirm)

| line | loose won [95%] | vs expert (paired) | act dmg | ordinary t / HP | elite t / HP | boss t / HP | boss best turn med/P90/max | extra loose won | vs expert | xl boss t / HP | xl boss best turn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| expert | 89.0% [86.3, 91.7] | | 52.8 | 3.3 / 4.0 | 7.9 / 14.1 | 11.5 / 12.8 | 38/63/129 | 96.0% [93.8, 98.2] | | 7.9 / 12.5 | 66/112/258 |
| the owner's deck | 90.6% | +1.6 [-1.9, 5.1] | 59.4 | 3.4 / 4.8 | 6.0 / 12.0 | 9.2 / 17.6 | 46/74/157 | 92.0% | -4.0 [-7.6, -0.4] | 7.7 / 17.7 | 65/115/179 |
| forced fixer | **93.2%** | **+4.2 [1.0, 7.4]** | 58.7 | 3.4 / 4.9 | 5.4 / 10.5 | 8.6 / 17.3 | 49/79/136 | 95.7% | -0.3 [-3.3, 2.7] | 7.4 / 17.4 | 72/117/207 |
| forced grifter | 90.2% | +1.2 [-2.2, 4.6] | 61.9 | 3.4 / 5.0 | 5.8 / 11.6 | 9.0 / 18.5 | 46/64/99 | 94.3% | -1.7 [-4.9, 1.6] | 7.5 / 18.7 | 67/104/222 |
| forced scholar | 87.4% | -1.6 [-5.2, 2.0] | 61.8 | 3.3 / 4.6 | 6.1 / 13.1 | 9.6 / 20.3 | 46/69/120 | 92.0% | -4.0 [-7.7, -0.3] | 7.9 / 19.7 | |
| forced bruiser | 85.4% | -3.6 [-7.6, 0.4] | 64.4 | 3.5 / 5.3 | 5.2 / 11.2 | 8.2 / 20.2 | 49/75/174 | 89.7% | -6.3 [-10.5, -2.2] | 7.0 / 20.3 | 72/114/198 |
| forced legwork | 68.8% | -20.2 [-24.8, -15.6] | 73.2 | 3.4 / 5.5 | 6.3 / 16.4 | 9.0 / 23.0 | 42/66/114 | 78.7% | -17.3 [-22.0, -12.7] | 7.4 / 22.7 | 62/104/166 |
| safe route | 90.2% | +1.2 [-0.2, 2.6] | 51.6 | 3.3 / 4.0 | 7.7 / 14.0 | 11.8 / 13.7 | | 97.3% | +1.3 [-0.5, 3.2] | 8.2 / 13.3 | |
| every-elite route | 22.0% | -67.0 [-71.2, -62.8] | 76.8 | 3.3 / 3.4 | 9.5 / 32.9 | 9.4 / 9.7 | | 19.3% | -76.7 [-81.5, -71.9] | 7.3 / 10.3 | |
| mid | 28.0% | -61.0 [-65.3, -56.7] | 84.0 | 3.6 / 8.1 | 8.9 / 27.9 | 11.8 / 19.0 | | 56.0% | -40.0 [-45.8, -34.2] | 8.7 / 15.4 | |
| newcomer | 20.0% | -69.0 [-73.4, -64.6] | 111.3 | 3.6 / 9.5 | 6.2 / 31.4 | 7.9 / 27.5 | | 36.3% | -59.7 [-65.5, -53.9] | 6.8 / 24.2 | |
| careless | 4.8% | -84.2 [-87.4, -81.0] | 108.0 | 3.9 / 12.6 | 6.5 / 38.5 | 7.2 / 25.8 | | 10.3% | -85.7 [-89.7, -81.6] | 6.4 / 22.4 | |

Where deaths fall (loose, of 500): the expert: elites 29 (Big Sal 25), the boss 23, ordinary 3; mid: elites 184 (Big
Sal 163), the boss 123, ordinary 53; the newcomer: the boss 193, elites 148, ordinary 59; careless: elites 280, the boss
100, ordinary 96; the every-elite route: elites 347 (Big Sal 192, the School 78, Twelve Dollars 77). Extra loose (of
300): the expert elites 7 and the boss 5; mid the boss 59, elites 43, ordinary 30.

Extra loose against loose, paired on confirm[0..300): the expert +6.7 [2.8, 10.5] points, mid +27.0, the newcomer
+17.7, careless +6.0, the owner's deck +3.3, the bruiser +6.3, legwork +9.0, the grifter +1.7, the fixer +2.3. Extra
loose is easier for every line, most for the middle presets.

### Regular (confirm)

| line | loose won | Regular - Hard (paired) | elite t / HP | boss t / HP | extra loose won | Regular - Hard |
|---|---|---|---|---|---|---|
| expert | 99.0% | +10.0 [7.3, 12.7] | 6.7 / 9.9 | 10.5 / 10.3 | 100.0% | +4.0 [1.8, 6.2] |
| the owner's deck | 99.6% | +9.0 [6.4, 11.6] | 4.9 / 9.4 | 8.1 / 15.1 | 100.0% | +8.0 [4.9, 11.1] |
| mid | 77.8% | +49.8 [44.9, 54.7] | 9.6 / 30.6 | 13.6 / 27.3 | 93.0% | +37.0 |
| newcomer | 63.4% | +43.4 [38.1, 48.7] | 5.5 / 23.4 | 8.9 / 33.4 | 77.7% | +41.3 |
| careless | 28.0% | +23.2 [18.9, 27.5] | 6.3 / 35.6 | 8.9 / 35.1 | 58.7% | +48.3 |

### Drinking

| line (loose Hard) | turns read at Drunk 3+ | fights with one | damage a turn at Drunk 0-2 / 3-4 / 5+ | symbols placed a turn | misses a turn (3-4 / 5+) and the damage they cost |
|---|---|---|---|---|---|
| expert | 5.7% | 8.4% | 10.6 / 13.5 / 11.2 | 1.59 / 0.63 / 0.29 | 0.04 / 0.11; 0.3 / 0.6 |
| the owner's deck | 4.1% | 7.7% | 12.4 / 16.2 / 14.2 | 1.75 / 1.02 / 0.67 | 0.06 / 0.23; 0.4 / 1.4 |
| bruiser | 2.7% | 6.4% | 13.2 / 16.8 / 16.5 | 1.78 / 1.33 / 0.93 | 0.04 / 0.14; 0.5 / 1.8 |
| mid | 4.6% | 7.0% | 8.9 / 11.2 / 6.4 | 1.51 / 0.73 / 0.28 | 0.11 / 0.32; 0.8 / 2.2 |
| newcomer | 2.7% | 6.0% | 10.9 / 13.2 / 11.6 | 1.61 / 1.07 / 0.52 | 0.15 / 0.46; 1.0 / 4.6 |
| careless | 1.9% | 4.8% | 8.6 / 12.2 / 8.5 | 1.55 / 1.11 / 0.83 | 0.20 / 0.60; 1.2 / 2.9 |

Extra loose, the expert: 3.5% of turns at 3+, damage 14.9 / 23.1 / 22.5. Reading (inferred): drinking pays in a fight
(the energy buys more damage at Drunk 3-4 than the misses cost) and costs the case (dead symbols halve what a turn
places at 3-4 and leave a fifth at 5+). The expert drinks into 3+ on one turn in eighteen, so the bill is a decision,
not a habit; weaker players drink less and miss more.

### The five forced decks and their ceilings (fight only)

Each line's leaving builds from its confirm runs (40 a line), with its deck's power added, fight only (every symbol
step asks 99, so the case closes only by the kill; an elite or boss fight stops when he falls), every elite and boss
form twice, from 70 HP on day 11 with the late flags (`damage.ts fight`; `out/at/ceil.py` reads them). The census's
targets for a committed build: damage a turn at the boss median 25 / P90 60; best boss turn 60 / 100 / 150+; the Cage
in 6-7 turns.

| builds + power | tuning | elite t / HP | boss t / HP | the Cage t | boss dmg a turn med/P90/max | best boss turn med/P90/max | Grit at t3 / t6 | Bleeding at t3 / t6 | Bleeding / Exposed share of boss damage |
|---|---|---|---|---|---|---|---|---|---|
| expert, as built | loose | 8.3 / 6.4 | 12.7 / 7.9 (7 of 240 at the 30-turn cap) | 11.3 | 16/41/187 | 48/77/187 | 1.0 / 2.2 | 0.9 / 2.5 | 6% / 15% |
| expert + Bad Temper | loose | 5.7 / 6.0 | 8.7 / 8.5 | 7.9 | 22/67/202 | 78/121/202 | 2.7 / 9.2 | | 3% / 15% |
| bruiser + Bad Temper + Dutch Courage | loose | 3.6 / 6.2 | 6.0 / 10.5 | 5.7 | 31/96/270 | 100/153/270 | 6.1 / 14.0 | | 1% / 16% |
| grifter + The Long Con + Rub Salt In | loose | 5.1 / 7.3 | 7.6 / 9.6 | 7.4 | 27/59/181 | 62/98/181 | | 5.6 / 17.1 | 28% / 13% |
| legwork + Dead to Rights | loose | 5.7 / 10.0 | 8.4 / 13.3 | 8.1 | 24/60/154 | 68/99/154 | 1.6 / 5.5 | | 5% / 16% |
| fixer + On the Payroll | loose | 4.8 / 8.5 | 7.9 / 10.0 | 7.3 | 23/70/209 | 78/129/209 | 2.0 / 3.9 | | 3% / 18% |
| scholar + Airtight Case | loose | 6.7 / 10.0 | 9.9 / 11.2 | 9.6 | 22/47/131 | 50/81/131 | 0.7 / 1.8 | | 8% / 15% |
| the owner's deck + Bad Temper | loose | 4.8 / 7.8 | 7.1 / 11.1 | 6.6 | 27/76/168 | 81/120/168 | 3.2 / 9.3 | | 2% / 19% |
| expert, as built | extra loose | 5.5 / 4.6 | 8.3 / 6.0 | 7.8 | 30/67/187 | 70/123/187 | 2.9 / 4.1 | 2.4 / 6.3 | 11% / 19% |
| expert + Bad Temper | extra loose | 4.7 / 5.0 | 6.5 / 7.5 | 6.1 | 35/100/310 | 107/172/310 | 5.8 / 13.8 | | 6% / 19% |
| bruiser + Bad Temper + Dutch Courage | extra loose | 3.4 / 6.3 | 4.9 / 11.8 | 4.6 | 44/139/435 | 136/221/435 | 9.6 / 25.1 | | 1% / 17% |
| grifter + The Long Con + Rub Salt In | extra loose | 4.6 / 6.5 | 6.4 / 11.6 | 6.1 | 38/88/315 | 91/140/315 | | 8.6 / 20.8 | 23% / 15% |
| legwork + Dead to Rights | extra loose | 4.6 / 8.3 | 6.8 / 14.3 | 6.4 | 35/90/285 | 96/139/285 | 3.4 / 10.2 | | 3% / 17% |
| fixer + On the Payroll | extra loose | 4.4 / 7.5 | 6.7 / 11.0 | 6.3 | 34/90/230 | 99/156/230 | 2.8 / 7.0 | | 4% / 17% |
| scholar + Airtight Case | extra loose | 5.1 / 9.5 | 7.8 / 15.6 | 7.4 | 33/70/255 | 74/111/255 | 1.6 / 2.4 | | 5% / 18% |
| the owner's deck + Bad Temper | extra loose | 4.0 / 5.8 | 5.9 / 8.5 | 5.5 | 40/115/292 | 117/168/292 | 6.3 / 16.2 | | 1% / 20% |
| the starter deck (Hangover in it), 120 fights | loose | 14.3 / 61.7 | 20.0 / 43.7 | 21.1 | 12/18/31 | 24/27/31 | | | 0% / 13%; 44 of 120 fights lost |
| the starter deck, 120 fights | extra loose | 11.6 / 70.0 (every elite fight lost) | 21.9 / 61.7 | 24.5 | 12/18/28 | 24/27/28 | | | 0% / 13%; 87 of 120 lost |

Against the census's targets: on loose the bruiser, the fixer, the owner's deck and legwork meet the best boss turn
(60 / 100 / 150+) and the damage a turn (25 / 60) or come within two; the grifter's best turn P90 is 98 and its
Bleeding is 28% of the boss's damage with 17 stacks at turn 6; the scholar misses (50 / 81 / 131), as tune-cards found
(fight only asks 99 of every step, so Airtight Case reads its base). The Cage in 6-7 turns: the bruiser 5.7, the owner's
deck 6.6, the fixer 7.3, the grifter 7.4 (legwork 8.1, the scholar 9.6). On extra loose every committed line meets them
and the bruiser's best boss turn reaches 435. Exposed is 13-20% of a boss fight's damage (the census's target band
20-25% for the expert; 15% as built on loose). These match tune-cards' and tune-extra-loose's dev-pool ceilings within a
turn and a few points, on fresh builds.

### Dev against confirm (300 dev seeds; the dev rows are tune-cards' and tune-extra-loose's at the same content, checked)

The expert's dev runs reproduce fight for fight (300 of 300 on both tunings), so the earlier dev files stand.

| line | loose dev | loose confirm | difference [95%] | extra loose dev | confirm | difference |
|---|---|---|---|---|---|---|
| expert | 93.7% (act damage 53.9) | 89.0% (52.8) | **-4.7 [-8.6, -0.8]** | 96.3% (48.7) | 96.0% (48.0) | -0.3 [-3.4, 2.8] |
| mid | 30.0% | 28.0% | -2.0 [-8.5, 4.5] | 56.3% | 56.0% | -0.3 [-8.2, 7.6] |
| the owner's deck | 91.0% | 90.6% | -0.4 [-4.5, 3.7] | 93.0% | 92.0% | -1.0 [-5.2, 3.2] |
| every-elite route | 21.0% | 22.0% | +1.0 [-4.9, 6.9] | 21.7% | 19.3% | -2.4 [-8.9, 4.1] |
| expert, Regular | 99.7% | 99.0% | -0.7 | 99.7% | 100.0% | +0.3 |
| forced lines (tune-cards' dev) | fixer 90.7, grifter 89.3, bruiser 88.3, scholar 87.0, legwork 68.7 | 93.2, 90.2, 85.4, 87.4, 68.8 | +2.5 [-1.5, 6.5], +0.9, -2.9 [-7.7, 1.9], +0.4, +0.1 | | | |

Dev and confirm agree within the pool noise for every line but one: the loose expert survives 4.7 points less on
confirm, just outside the noise, while its act damage agrees (53.9 against 52.8). Its run policy was fitted on dev
labels; the forced lines use the same table and agree. Inferred: a small overfit in the expert's own choices (the
elite timing is the likeliest: its deaths are at the forced Big Sal), or a confirm pool a little harder for it; the
next refit should be held to confirm.

## 2. Easy, skill, builds

**Is it still easy for the expert, and why?** On loose, no and yes. The expert survives 89% on confirm (93.7% on dev):
the bottom of its band, not easy. But it is safe, not strong: it takes Hard's forced elite and a third more (1.29 a run),
Studies three times, never Rests, and drafts Block and draw (Duck upgraded twice a run; Bluff, Index Cards, Fire Escape,
Applejack and Cross-Reference are the picks its leaving decks hold most). Measured, each piece:

- **Ordinary cases are on every line of the spread** (39% clean, median 2, mean 4.0, 9% at 11+, 3.3 turns), and the
  draw moves them: with deck and case held, eight shuffles of the same ordinary case are on average 10.4 HP apart from
  best to worst, and 84% of those fights have a best and a worst 5 or more apart (`sim:spread`, confirm[0..60)). The one
  line out: growth for the day buys nothing (the top third pays 3.9, the bottom 4.0). The expert's decks all grow
  alike (three Studies on the same days, the Fence once), so the thirds barely differ in growth; the rule that should
  part them (ordinary cases sized by day, rule 185's calendar) moves every deck together.
- **The boss is long and cheap: it turtles.** 11.5 turns for 12.8 HP, damage a turn 17 / 35 at the median and P90, its
  best boss turn 38 / 63. A Block-and-draw deck outlasts the Ragman; I did the same in P1 with two Filing Systems (0 HP on
  six of his seven later turns). This is the late notes' finding 3, unchanged: nothing in the boss punishes a long fight
  enough to make the cautious deck pay. The bold lines kill him sooner (8.2-9.6 turns) and pay more for it (17-23 HP).
- **Its deaths are the forced elite and the boss.** Big Sal on day 9-10 with six upgrades costs it 13.8 HP over 7.5 turns
  and kills it in 5% of those fights (25 runs of 500); taken under 40 HP an elite kills it 15% of the time.
- **On extra loose it is easy**: 96%, the boss 7.9 turns and 12.5 HP, elites 5.9 turns and 9.9 HP. The powers are
  uncommon there and the expert holds one before the boss in 47% of runs (10% on loose), and every Study jumps the
  starters (Jab+ 12, Duck+ 10).

**Skill pays, and what the gaps are made of.** Each weaker preset pays clearly more on both tunings (loose 89 / 28 / 20 /
5%; extra loose 96 / 56 / 36 / 10%). Mid plays the expert's draft and days with a fight dial of 10, so its 61-point gap
on loose is all fight play: it dies at Big Sal 163 times in 500 (the expert 25) and at the boss 123 (the expert 23); its
ordinary fights cost twice the expert's (8.1 HP, 27% at 11+). The newcomer drafts by the players' table and Studies
0.29 times a run (Rest 1.27), so it reaches the forced elite with one upgrade and the boss with 32.5 HP. Careless adds a
wider dial. Extra loose narrows the expert-mid gap (40 points) and lifts the middle most (mid +27).

**Proper build or scraping by.** The STAND-IN bench (ten harder fights made from Act 1's cases, each from full HP;
a build's value is minus the HP it loses a fight, a death 100 more; `sim:bench`, Hard, confirm[0..40), the builds of the
runs that left Act 1; each tuning on its own bench, so the two columns are not the same fights):

| line | loose | extra loose | the loose build: cards, upgraded, relics |
|---|---|---|---|
| expert | -13.7 [-17.1, -10.4] (37 builds) | -8.8 [-10.7, -6.9] (38) | 20.7, 5.9, 2.2 |
| mid | -9.2 [-11.6, -6.9] (13 of 40 left) | -7.1 (24) | 20.2, 6.0, 2.1 |
| newcomer | -16.9 [-21.6, -12.2] (7) | -14.7 (18) | 21.3, 0.6, 2.7 |
| careless | -29.1 (4) | -30.6 (1) | 21.0, 0.5, 2.3 |
| the owner's deck | -13.3 [-16.1, -10.5] (39) | -10.9 (36) | 21.1, 5.8, 2.2 |
| forced bruiser | -12.4 [-14.6, -10.1] (34) | -9.9 (36) | 20.9, 5.7, 2.2 |
| every-elite route | -9.5 [-12.8, -6.1] (11) | -5.8 (10) | 22.5, 2.9, 4.0 |

Paired on the seeds both lines left: the every-elite route's builds +5.1 [0.4, 9.9] over the expert's on loose and +0.6
[-1.6, 2.8] on extra loose; the owner's deck -0.5 [-4.0, 3.1] and the bruiser -0.5 on loose, -3.1 [-6.0, -0.2] and -2.2
[-4.2, -0.2] on extra loose; mid's builds are the expert's (+0.1). Mid's and the risky route's columns are their
survivors only, the easier seeds. So the bold lines leave builds no better than the expert's on this bench (a little
worse on extra loose's, whose enemies hit harder), and the every-elite route's few survivors leave a better one at the
price of most of the runs.

What separates the builds (145 loose builds of every line pooled; correlation, inferred): holding a power or a
multiplier, nearly always the boss's rare, -10.8 against -16.0 without (79 of 145 hold one); four relics -9.5 against
two -13.7; six or more upgrades -12.4 against two or fewer -16.6. The Act 1 choices behind them are Studying (the
upgrades) and the elites (the relics). The expert's build is a proper one by its upgrades, a middling one by its relics
(two, from the Fence and the boss), and it takes its power only from the boss's rare offer. Inferred: it scrapes by on
Block in Act 1 and leaves with the upgrades and the boss's rare that Act 2 will need; whether that holds is Acts 2 and
3's to show (the bench is a stand-in until they exist).

**Does a built deck feel broken, and does one that never built fall behind?** Yes on both counts, and more so on
extra loose (fight only, from 70 HP on day 11, every elite and boss form twice; section 1's ceilings). With their power the committed decks kill the elites in 3.6-6.7 turns
for 6-10 HP and the Ragman in 6.0-9.9 turns for 9.6-13.3 HP on loose (4.9-7.8 turns on extra loose), their best boss
turn reaching 131-270 (loose) and 230-435 (extra loose). The starter deck in the same fights takes 14-16 turns an elite
and 20-22 a boss form and loses 44 of 120 fights on loose and 87 of 120 on extra loose, where it loses every elite fight.
My play agrees: P2's built deck put an 80-HP Big Sal down on his third turn and a 77-HP Peacoat at 15 after my second;
P1's barely built deck paid 40 HP to Big Sal on day 6. The gap is the owner's: a deck that never built falls behind.

Where it does not feel broken: on loose the powers are rare and the committed lines play one before the boss in 5-7% of
runs (the expert 10%), so most loose Act 1 runs are P1, not P2. The breakers said the same (break-spike: "Loose's
spikes are rare, and most of their offers come from the boss's rare reward after Act 1 has ended"; break-unlucky:
"Loose felt like solving it").

## 3. No timer, sameness, and what nobody uses

**No timer.** Every cost and arrival I met in two runs was on the screen before it landed: a wave's tell names who and
how many the turn before ("then 1 Mugger comes in at the end of the enemy turn (rule 179)"), the room's line names who
a clear brings ("Clear the room and 1 Goon and 1 Mugger come in (rule 180)"), a step that changes the Scene says so on
the step ("When it fills, the Scene does 'Fire: 8 damage to you'"), Incoming matched what landed on every turn of the
boss fights, and people who came in during my turn showed "just in, does not act this turn (rule 54); next turn:
intends ...". The engine's own holds pass in `pnpm game` (protocol/test/truth: plan, tell-fixed, waves-said, just-in,
held-floor). Two places said less than the mechanic until this check (both found by the breakers), and one is a
note:

- Sorkin Writes Everything Down warned the Ragman when passed by fighting (ruling 18) and no screen said so
  (break-bleed). **Fixed** (c3a796d4): once the last wave is in, the room's line reads "Clear the room and the case is
  passed, which sets *ragman_warned* (The Ragman was warned) (rule 181)."
- Rules 120 and 132 (the midpoint on day 11, Hard's first elite by day 10) showed only on the forced morning in the
  text game; the client's lead card already said it (break-bleed). **Fixed** (c3a796d4): the board's lead line says "It
  never goes cold, but on day 10 it must be followed (rule 132)." from the first day.
- In the text game an intent reads "if you end your turn now" with no spend (rule 47): the Ragman's Open the Ledger
  read "does nothing now: it would change nothing (rule 155)" with two Debtors in, then brought one after my spend read
  the debts and sent them out (P1, boss turn 3). The client's END TURN plan can count a staged spend; the text game has
  no spend preview. Not a defect of the rules; a note for whoever next works the text game.

**Sameness.** The 100 reward cards sorted by template (type, keywords, the base face's operations with every number
taken out, its Spent: text and its Habit's trigger; `out/at/same.ts`): 98 templates. Two pairs share one:

| template | cards |
|---|---|
| Skill: Scry N | Canvass (common, 1 energy, lens/lips, Scry 4; up 6) and Peephole (common, 0 energy, wild, Scry 2; up 3) |
| Skill: Draw N | Cross-Reference (common, 1, lens/key/book, Draw 2; up 3) and Lucky Break (uncommon, 1, two wilds, Draw 1; up 2) |

Each pair plays the same verb and differs on the spend side (a three-symbol spend against a two-wild one; a big scry
against a free wild). Inferred: these are the two closest to "one card"; no other two cards in the pool are.

**What nobody takes, plays or meets** (every preset and line, both tunings, Hard and Regular: about 17,800 runs;
`out/at/never.ts`):

- Cards: every card in the pool is taken (it is in a leaving build) and played; the thin ones are Follow the Trail
  (11 plays in all) and Case Board (5; tune-cards' Open 3: the turn search seldom plays a Habit for a later spend).
  Sneaky Pete is a temporary card a case gives, never a reward.
- Relics never held at the end of a run: the Fence relics Forged Library Card ("Study upgrades 3 cards, not 2"),
  Pawnbroker's Loupe ("Card rewards offer 4 cards, not 3") and Wanted Poster ("Leads stay open 1 day longer"), and the
  boss relic Desk Drawer ("Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn."). The
  expert goes to the Fence on day 3.4 on average, before it can hold 150 gold (inferred: 99 at the start and 15 a case),
  and Fence relics cost 150 or more. The fire census fires each in sampled encounters.
- Cases: every Act 1 case is met at least 20 times.

## 4. Text against mechanics

**Probed on the real rules** (`out/at/probe-text.ts`; the shown number against what then happened; all hold):

| what | shown | happened |
|---|---|---|
| Exposed 2 you apply: as applied, then after each of the next three enemy turns (rule 76) | 2, 2, 1, 0 | 2, 2, 1, 0 |
| Jab into an Exposed target | "Deal 9 damage." | 9 |
| a 10 hit from an enemy with Shaken 1 (rule 75) | intent "Hit Ten 6", Incoming 6 | 6 lost |
| you Exposed (1 by the enemy turn) and it Shaken 1 | Incoming 10 | 10 lost (1.5 x 2/3 cancel) |
| Bleeding 5 on an enemy (rule 77) | stacks 4, 3, 2, 1, 0 | HP lost 5, 4, 3, 2, 1 |
| Grit 30 | Jab "Deal 36", Flurry "Deal 33 damage 3 times", Haymaker "Deal 105", Iron Jaw "Gain 64 Block" | Flurry 99, Haymaker 105 |
| Bleeding 50 | 50 | 50 lost, 49 stacks left |
| Grit 999 on you and on an enemy | integers, Incoming over 999 | the turn ends, the run ends at 0 HP (screen "over") |
| Drunk read 3 / 5 / 10, 400 draws each (rules 165, 166) | 20/0, 40/20, 80/80 (% miss / % dead) | 19.4/0.0, 38.1/18.6, 79.0/81.2 |
| Drunk 10 (rule 81) | Shot of Rye and Bourbon "you refuse another drink at Drunk 10 (rule 81)" | not playable |
| a person in during your turn (rule 54) | "just in, does not act this turn" | sat out the enemy turn every time (my runs; the just-in truth test) |
| summons: Big Sal's Call the Boys "up to 1 Goon", the Ragman's "up to 2 Debtors" | "does nothing now" with the room full | nothing came; one came when the room had room |

The debuff after a turn starts names the Drunk you hold after the drop ("Drunk 4: 20% miss, 20% dead symbols" on a turn
read at 5): rule 172's words, the chances your next turn will read.

**In play** (two whole runs, every card's line in the log): Jimmy and Combination never count themselves; Theory counts
the other cards' kinds; Throw the Book at Him counts the cards it Exhausts; Exposed you apply holds one enemy turn
("Exposed 2 (none lost this enemy turn, rule 76)"); Calling Card's 2 Exposed covers turns 1 and 2; The Long Con's
Bleeding went 4, 7, 10, 13, 16 as rule 77 says; Filing System gave 2 Block a spent card a copy; Field Glasses fired once
a scry after its last card was placed; Rubber Stamp's Floor gave 2 wilds; Retainer cut the boss's rare offer to 2 cards
at once ("Card rewards offer 2 cards, not 3"); the optional step's "gives a card" came as a second offer after the
case's own. Each did exactly its words, with the one exception below that this check fixed.

**Fixed here** (each with a test; c3a796d4): rule 43 said an optional step's reward "happens at once"; its card comes
when the case closes (break-multi measured it; the engine's bonusRewards, as the wiki's on-fill example already played
it). The rule now reads "When an optional step fills, its printed reward happens at once, except a card or relic it
gives, which comes when the case closes, after the case's own (rule 96)." The manual is 11,979 words (cap 12,000).

**Left for the maintainer** (not changed here):
- A scry that reveals no card (an empty draw pile) fires no "whenever you scry" (Dead to Rights, Field Glasses; engine
  V24), and no numbered rule says so (break-multi, break-spike). Rule 90 is the scry branch's to reword (BRIEF 5.12: an
  empty pile will shuffle there, so the case goes away); if it does not, rule 90 needs the clause.
- A log line names a person who has fled as the actor of the next enemy's Bleeding ("Stanley Kowalczyk: Pickpocket 2 has
  2 Bleeding.", break-unlucky). Cosmetic, the event text only.
- The fight tool's stall (break-unlucky: with cracking on, the expert's turn search ended turns with no spend once the
  Ragman was dead, 6 of 60 samples to the 31-turn cap, Lead Pipe farming Grit). Not seen in whole runs: on loose Hard
  confirm the expert's 16 boss fights of 20 or more turns are slow kills with the debts read early and the last step
  filled on the kill's turn, not stalls. A bot defect for the sim's owner; it pollutes the fight tool's Lead Pipe rows.

**The mutation check** (a scratch copy; `vitest --project game`, 2,974 of 2,974 pass unbroken):

| broken on purpose | tests that fail |
|---|---|
| rule 76: an enemy's Exposed drops at the first enemy turn after you apply it | 6 (cards-bruiser-grifter rule 76, relics-a and verify-4a Calling Card, verify V34b, hand-text kept Exposed, harness-books) |
| rule 75: Shaken cuts a quarter (7500 for 6667) | 13 (verify-4a: every Act 1 enemy's wiki sentence, rule 53 and rule 65 order; wiki build) |
| rule 54: an enemy just in acts in the next enemy turn | 17 (verify waves: rule 54 three ways and rule 138; lint 1 at Big Sal five ways and Sorkin's Vault; wiki build) |
| The Long Con applies 2 Bleeding, not 3 | 6 (its card tests, the bible's table, part 4's pairings, the rares) |

## 5. My play: two whole Act 1 runs on Hard, by my own strongest choices

The runs are recorded the way the owner asked for (BRIEF 5.13: "the game state: what's played, what happens on each
turn, and what cards they choose ... what are their options, what do they do, and what's the status"). A run is its
start and its ordered actions; `pnpm play:session turns --dir D` (built here, 0a47bccf) replays the log with every hash
checked and writes a block a turn. The records are `notes/act1-tuned-play/P1.turns.txt` and `P2.turns.txt` beside each
run's log and session file. A turn reads:

```
T6 HP 33 B0 E3/3 D0 Gri1 | case: Defeat the Ragman 0/Defeat
   foes: The Ragman 120/242 [Exp5 Ble13] -> Count It Twice: 7 damage twice and gains 2 Grit | incoming 14/14
   hand: Jab(1 boot)P Flurry(1 boot/key)P Jab(1 boot)P Spit on Your Hands(1 boot/key)P Jimmy+(1 wild)P
   did: Jimmy+ -> The Ragman 5 (54) · Flurry -> The Ragman 5 (24) · Jab -> The Ragman 5 (10) · spend Jab + Spit on Your Hands
   then: 2 held for a later step (boot, boot in all).; The Ragman: you take 7. The Ragman: you take 7.
```

**P1: loose, Hard, seed 2000003 (confirm[0], not chosen). Won, 68/70 after the boss's heal.** The strongest line I
knew: crack every case, Study early, Block that outlasts, a damage card when offered.

| day | choice (options) | case: turns, HP | took |
|---|---|---|---|
| 1 | the cold open | Fulton Street: 4 turns, -3 | Coffee Royale (of Brass Tacks, Make the Connection) |
| 2 | the Fire Bell (of the Brakeman's Tab, the Cigar Box) | Smoke Over Tar Street: 4, -3 | Inside Man (of Talk Him Down, Peephole) |
| 3 | Study: Rough Up+, Case File+ | | |
| 4 | the Brakeman's Tab | Chalk on the Water Tower: 3, -7 | Deduce (of Low Blow, Shoe Leather) |
| 5 | Study: Deduce+, Duck+ | | |
| 6 | Big Sal (elite; of the Jungle, the Gray Homburg, A Wedding Band) | Big Sal's Back Office: 7, **-40** (66 to 26) | Field Glasses (of Reading Glasses); Haymaker |
| 7 | Rest (+21) | | |
| 8 | the Cook Won't Go Down | the wine cellar: 2, -7 | Index Cards |
| 9 | Sorkin Writes (of the School, elite, and Twelve Dollars, elite) | 3, -8 | Filing System |
| 10 | Rest (+21) | | |
| 11 | the Jungle (forced) | 3, -4; the optional step's second card | Bourbon; Filing System |
| 12 | Sorkin's Vault (the Ragman, 198 HP) | **11 turns, -11** (61 to 50) | Retainer; Bad Temper |

**P2: extra loose, Hard, seed 2000010 (confirm[1]), built for damage. Won, 65/70.** On loose this seed killed the
expert preset (Chalk on day 2 cost it 25 HP, Big Sal 38, and it died in the Jungle at 4 HP).

| day | choice | case: turns, HP | took |
|---|---|---|---|
| 1 | the cold open | Fulton Street: 4, -8 | Get Under His Skin |
| 2 | A Wedding Band | Sorkin Writes: 5, -15 (3 books asked of a starter with one: two Floors) | Rotgut |
| 3 | the Fence: Jimmy (25, the half-price card), Throw the Book at Him (75) | | |
| 4 | the Brakeman's Tab | Chalk: **2**, -6 (Rough Up, then Jimmy 4 x 6 into the Exposed gate bull: his Defeat way) | Jimmy |
| 5 | Study: Rough Up+, Jimmy+ | | |
| 6 | the Gray Homburg | 4, -6 | Theory |
| 7 | Rest (+21) | | |
| 8 | Big Sal (80 HP) | **5 turns, -7**: dead on turn 3 | Calling Card (of Rap Sheet); Bar Brawl |
| 9 | Twelve Dollars (the Peacoat, 77 HP) | 5, -10 | Rubber Stamp (of Reading Glasses); Spit on Your Hands |
| 10 | Study: Jimmy+, Theory+ | | |
| 11 | the Jungle | 4, -5 | Flurry; The Long Con |
| 12 | Sorkin's Vault (the Ragman, 242 HP) | **7 turns, -36** (55 to 19) | Violin Case; Everybody Freeze |

**Biggest turn.** P2, the boss's turn 6: 88 landed. Jimmy+ with all five cards Paired, 6 hits of 9 (5 + 1 Grit from a
spent Spit, x1.5 for the Exposed 5 left by Get Under His Skin and Rough Up+ two turns earlier), Flurry 4 x 6, Jab 10.
The Ragman went 120 to 32 and The Long Con's 13 Bleeding took him to 19 before he acted. Runner-up: P2's turn 2 against
the Peacoat, 62 (Jimmy+ 6 x 5, Jimmy 5 x 4, Bar Brawl 3 x 4), and Big Sal's turn 3, 55 (Jimmy+ 4 x 7, Throw the Book 3
x 9 into Exposed 3: an 80-HP elite dead on his third turn). P1's best: the boss's turn 11, 38 landed of 46 (Coffee
Royale's Field Glasses 2, Bourbon, Rough Up+ 11 and 2 Exposed, Jab 9, Snoop's Field Glasses 2, Haymaker 22).

**Where it was easy, and why.**
- Ordinary cases, both tunings: cracked in 2 to 5 turns. A spend of two cards a turn, a Hunch when the five symbols
  line up (Index Cards with Inside Man gave 2 wilds and closed Sorkin's case), the Floor when the step wants a symbol
  the hand lacks (Rubber Stamp doubles it). Fighting mattered only to stop the runner and to keep Incoming down.
- P1's boss: two Filing Systems turned every spend into 4 Block. From turn 4 to turn 11 I spent any two cards and lost
  6 HP in seven Ragman turns; the fight was long (11 turns) and cheap (11 HP), the late notes' finding 3 exactly. The
  expert preset on the same seed took 17 turns and 2 HP in the Ledger Cage.
- P2's elites: Exposed that lasts a turn (rule 76) under multi-hits that count Paired cards. Big Sal (80) never
  swung twice; the Peacoat (77) was at 15 after my second turn.

**Where I had a real decision.**
- When to take Big Sal on Hard. P1 took him on day 6 with four upgrades and paid 40 HP over 7 turns: his wave (a Goon
  and a Mugger) and his called Goon stood while my 6-damage Jabs worked on 55 HP. The expert preset waits for day 10 with
  six upgrades (5% deaths there). P2 took him on day 8 with Jimmy, Throw the Book and Rough Up+ and paid 7.
- Killing the last enemy brings the next wave at once, but just in. In P2's Big Sal fight I killed the Goon on turn 1
  so Sal came in just in and sat out that enemy turn; in P1's Jungle I spent the two lips that sent everyone running so
  the Mack came in just in.
- Reading the debts early or late. Reading them sends the Debtors out and arms the Ragman (Hooked Pole twice, Count It
  Twice with Grit). P1 read them on turn 3 under two Filing Systems; P2 read them on turn 5 with The Long Con already on
  him.
- Play or spend, every turn: Case File+ for two cards or for its lens and book; Spit on Your Hands spent for Grit (P2
  turn 6) or played for 7.
- Rest against Study at 41 to 50 HP before the boss (P1 rested twice and ended the boss fight at 50 HP).

**What was tedious.** The text game reveals a scry one card at a time, one command each (Coffee Royale was four calls);
the scry branch's panel (BRIEF 5.12) ends that. Its case display marks the open beat with "[now]" on the first line and
nothing on the later beats, and on my first turn I read three sequential steps as one beat and lost two symbols. The
last third of P1's boss fight was the same turn eight times.

**What was fun.** P2's elites and boss: every turn a puzzle of order (Jimmy before the cards it counts are played,
Throw the Book after, Rough Up before the hits), and an 80-HP elite dead on turn 3.

**What did other than its words.** Nothing in either run. Rule 43's sentence (fixed above) was the one gap I read
against the log, and it was break-multi's find first.

**Against the expert preset on the same seeds.**

| seed | | the expert preset | my run |
|---|---|---|---|
| 2000003, loose | result, HP after the boss's heal | won | won, 68 |
| | elites | Big Sal day 10: 12 turns, -29; Twelve Dollars day 11: 11 turns, -8 | Big Sal day 6: 7 turns, -40 |
| | boss | the Ledger Cage: 17 turns, -2 | Sorkin's Vault: 11 turns, -11 |
| | days off | Fence 3, Study 5, 7, 9 | Study 3, 5; Rest 7, 10 |
| 2000010, extra loose | result; elites; boss | won; Chalk on day 2: 5 turns, -25; Big Sal day 10: 7 turns, -0; Sorkin's Vault: 8 turns, -29 (39 to 10); Fence 3, Study 5, 7, 9 | won, 65; Big Sal day 8: 5 turns, -7; Twelve Dollars day 9: 5, -10; Sorkin's Vault: 7 turns, -36 |
| 2000010, loose | result | lost in the Jungle on day 11 (Chalk -25 on day 2, Big Sal -38) | (not played) |


## 6. The gameplay loop's gates (measured, at 0a47bccf; d23ab79a after it merges only the main line's docs)

- `pnpm game`: ok in 32.6 s; 147 test files, 2,977 tests; wiki:check ok (344 pages, rule coverage 167 of 185; the manual
  11,979 words, under 12,000).
- `pnpm game:soak`: ok (80.7 s), and `pnpm game:soak --tuning extra-loose` ok (88.7 s); the trace gate alone: 101
  items, 0 differ (play unchanged by this check's text fixes and the new verb).
- `pnpm sim:coverage` (3,000 encounters, 300 runs, 500 T2 runs): problems 0, stalemates 0, every card and relic fires
  in a sampled encounter (`packages/sim/out/at/coverage.txt`).
- `pnpm game:frames`: ok (174 s, `loops/frames.jsonl`), and `--tuning extra-loose` ok (127 s,
  `loops/frames.extra-loose.jsonl`). Recorded again because the engine's code changed (the room's line in Sorkin's
  case).
- Not run, as the task says: the client's build and tests, `pnpm full`, any browser.

## 7. For the maintainer

**Contract changes.** This check changed no protocol type and no SCHEMA (still 11). The words of two observation texts
changed (IfClearedView.text for a case whose close by fighting sets a flag; the text game's lead line). The client's
asks as they stand (`notes/gameplay-client-asks.md`, copied in full in the appendix), with one added here (792eb9c1:
IfClearedView.text names the flag a pass by fighting sets, for the fist and the aim preview): BoardView.restHeals on the REST
tile; rule 54's just in (EnemyView.justIn, PlanActor.justIn, the "not this turn" mark); the withdrawn Bagman and
Greenhorn; rule 76's kept Exposed and SCHEMA 11 (EnemyView.exposedFresh); CardFaceView.rarity on every face and the
optional steps' reward parts; the named tunings (RunSetup.tuning, RunView.tuning, VITE_YARD_TUNING, the new-run choice,
the run bar's title).

**Art with no picture** (every Act 1 card, relic, enemy and case against the frozen folders B, B-frozen-hub and
B-frozen-1205c; `out/at/art.ts`): six cards, each with its painter's line in `notes/art-topup-2.md`:
`card/dead_to_rights`, `card/rub_salt_in`, `card/on_the_payroll`, `card/method`, `card/throw_the_book`,
`card/airtight_case`. The Runner and the Debtor have no painted figure; the client draws them (`client/src/assets/
figures.ts` runner and debtor; the Debtor's cast faces in `cast.ts`). Also with no picture from art-topup-2: the glyphs
`ui/glyph.just_in` and `ui/glyph.exposed_kept` (no file in the frozen folders or the client's art; the client draws
stand-ins). Every person and bust art-topup-2 lists is painted. This check adds nothing that needs a picture (the turn
record is text).

**What Acts 2 and 3 inherit, and what they should be resized to.** They inherit Act 1's curve as built: loose's
ordinary boards about 81 HP over all waves, elites Big Sal 50, the Peacoat 48, the Professor 62, the Ragman 180, Hard
+10% on elites and bosses (extra loose: 72, 70, 90 and 220); one call brings one person (summons.test.ts); rule 54's just
in; rule 76's kept Exposed; Shaken a third; the heal between acts (all missing HP on Regular, 90% on Hard), so each act
is its own budget. `notes/acts-growth-targets.md` asks Act 2 for x2.0 ordinary boards, x1.6 elites and x1.7 the boss,
Act 3 x1.4, x1.3 and x1.5 more, hits x1.5 and x2.2, turns flat, each deck's power answered by one enemy, and the
summons fixes on yard-acts (the Picket Captain, Benny Lusk and the Masked Guest to "up to 1").

My view, from this check's numbers (inferred):
1. The ratios are Spire's and right for the bold lines. Sized on HP and hits alone they will repeat Act 1's two
   misses. The cautious expert outlasts the Ragman (11.5 turns, 12.8 HP), and tune-extra-loose found that raised hits
   punish the bold, low-Block decks first. So the Act 2 and 3 bosses need the targets' "growth inside a fight" row
   built first: Grit that a long fight lets them gather, which punishes length, not Block.
2. Elites must become a chosen risk in Act 1 before Acts 2 and 3 copy their shape. Today an early elite is a wall for
   a deck with no upgrades; 80-130 HP elites in Act 2 will be the same wall for a deck that took Act 1's elites and
   left with fewer upgrades.
3. Size each tuning on its own: extra loose's Act 1 is 6.7 points easier for the expert than loose's, and its Acts 2 and
   3 need their own growth on top (tune-extra-loose Open 6).
4. The owner's "well-tuned for Hard" was a three-act verdict (a close loss at the final boss). Act 1 now loses 11% of
   the expert on loose against the anchor's 31% (yard-hub 17a6f39b: 68.7% survived Act 1, 38.8 HP into its boss, Act 1
   deaths boss 52, elites 28, ordinary 14 of 94). So Acts 2 and 3 must carry more of the run's risk than they did when
   the owner played, measured with the strongest line on Hard first.

## Defects and design questions

Fixed here, each with a test that fails without the fix (c3a796d4):

1. **Rule 43 said an optional step's reward happens at once; its card comes when the case closes.** Measured by
   break-multi (run 1 line 131: the flag at once, the card as a second offer after the case's own) and by the wiki's
   on-fill example, which already played it. The rule now says so. Test: act1-enemies-spine, the Jungle's Learn the
   marks holds its card in `bonusRewards` until the case closes.
2. **Sorkin Writes Everything Down warned the Ragman when passed by fighting, and no screen said so** (ruling 18;
   break-bleed measured it costing 30 HP at the Roofs). The room's line now reads "Clear the room and the case is
   passed, which sets *ragman_warned* (The Ragman was warned) (rule 181)." once the last wave is in. Test:
   act1-leads.
3. **The text game named rules 120 and 132 only on the forced morning** (break-bleed: sent into Big Sal at 29 HP; the
   client's lead card already said it). The lead line now reads "It never goes cold, but on day 10 it must be followed
   (rule 132)." from the first day. Test: screen-economy.

Built here: `play:session turns`, a played run as game state (0a47bccf; the owner's BRIEF 5.13 ask), test in
session.test.ts.

Open, for the maintainer (measured unless marked):

4. **Elites are not a chosen risk.** Every elite as it opens: 22.0% (loose) and 19.3% (extra loose) against the safe
   route's 90.2% and 97.3%; Big Sal on days 2-5 with no upgrade is the wall (48 HP, 39% deaths). Timed by the policy
   (`--run elite=100` and `200`) the route still survives only 25-37%. By day: Big Sal on day 2 kills 55% (loose) and
   72% (extra loose) of the decks that meet him, on day 4 24-26%, on day 6 with two upgrades 13-21%, on the expert's day
   10 with six upgrades 5%. The survivors' builds are better on loose's bench (+5.1 [0.4, 9.9], 11 seeds) and not on
   extra loose's (+0.6). Candidates, each a design choice: the first elite sized by the day he is met (as ordinary cases
   grow by day), so an early elite is a risk and not a wall; an elite's pay worth its risk (a relic choice of three, or
   a relic and an upgrade); elite leads that arrive later (the first on day 2, 3 or 5 today, rule 121), so a route of
   three can follow two Studies.
5. **The loose boss is long and cheap for a cautious deck**: 11.5 turns, 12.8 HP (band 8-10, 15-22); fight only, the
   expert's leaving builds take 12.7 turns and 7 of 240 Ragman fights reach the 30-turn cap. Long fights need teeth the
   player can see (the late notes' finding 3); extra loose v5's Grit gains are one answer that punishes length only.
6. **Growth for the day buys nothing in ordinary cases** (top third 3.9 HP against the bottom 4.0, loose; 3.9 against
   3.8, extra loose). The expert's decks grow alike; the rulings' target is the top paying half the bottom.
7. **Regular is not a small step from Hard for the loose expert**: +10.0 [7.3, 12.7] points (+4.0 on extra loose).
8. **Dev and confirm disagree for the loose expert only** (93.7% against 89.0%, -4.7 [-8.6, -0.8]; act damage agrees):
   the run policy was fitted on dev labels. Hold the next refit to confirm.
9. **The strongest line is not the expert preset**: the forced fixer beats it on loose (+4.2 [1.0, 7.4]); the expert
   holds a deck's power before the boss in 10% of loose runs and drafts no deck (break-spike: Mean Drunk 0 of 32
   offers, Dead to Rights 0 of 36, Method 0 of 27). A bot limit; the maintainer's late note names the rollout pilot.
10. **On loose the powers rarely pop in Act 1**: every committed line plays its power before the boss in 5-7% of runs
    (rares; The Long Con is 8 of 19,200 Act 1 offers, break-bleed). On extra loose 47% of the expert's runs do. The
    owner's "demon form" and "not enough bleed" are met on extra loose and only at the boss's rare reward on loose.
11. **A scry that reveals no card fires no "whenever you scry"**, and no numbered rule says so (break-multi,
    break-spike; engine V24). For the scry branch (BRIEF 5.12), whose rule 90 makes an empty pile shuffle.
12. **A fled person named in a log line** ("Stanley Kowalczyk: Pickpocket 2 has 2 Bleeding.", break-unlucky).
    Cosmetic.
13. **The fight tool's stall with cracking on** (break-unlucky: 6 of 60 samples to the 31-turn cap, no spend, Lead Pipe
    farming Grit). Not seen in whole runs; pollutes the tool's Lead Pipe rows. A bot defect for the sim's owner.
14. **Never held at the end of a run** in about 17,800 runs: the Fence relics Forged Library Card ("Study upgrades 3
    cards, not 2"), Pawnbroker's Loupe and Wanted Poster, and the boss relic Desk Drawer. The expert goes to the Fence on
    day 3.4 on average, before it can hold 150 gold, and Fence relics cost 150 or more. Every card is taken and played
    (Follow the Trail 11 plays, Case Board 5, both thin); every Act 1 case is met.
15. **Two pairs share a template** (section 3): Canvass and Peephole (Scry N), Cross-Reference and Lucky Break (Draw
    N). Each differs on the spend side.
16. **The text game**: the case display marks only the open beat ("[now]"), so sequential later steps read like one
    beat (I lost two symbols to it on my first turn); a scry is placed one card a command; an intent reads "if you end
    your turn now" with no spend, so a spend that empties the room changes what it does (the Ragman's Open the Ledger).

## Appendix: the client's asks as they stand (`notes/gameplay-client-asks.md`, copied)

Each entry: the field, what it means, which screen needs it. The gameplay side made the contract change; the client is
the graphics loop's to change.

### BoardView.restHeals (tune-fit, 2026-12-05)

- **The field**: `BoardView.restHeals: number` on the board's view (`packages/core/src/observe.ts`).
- **What it means**: rule 110, the HP Rest would heal today: 30% of max HP rounded down, no more than is missing, 0 at
  full HP. It is there whether or not Rest may be taken today. Stepping Rest heals exactly this
  (`packages/protocol/test/truth/rest-heals.test.ts`); the heal after it is `obs.run.hp + restHeals`.
- **Which screen**: the board's REST tile (`packages/client/src/run/Board.tsx`, `OffDuty`): its `+N` and its tooltip
  ("Heal N, to H of M") read `board.restHeals` in place of `session.previewRest()`, so the page never steps the engine
  on a board frame (loops-verify gap 2). `previewRest` and `restHeal` in `shared/preview/preview.ts` then have no caller.
- The text game's board says it too: "Rest would heal N HP (rule 110)." while a day off is left.

### Rule 54's just in (tune-arrivals, 2026-12-06)

The owner (BRIEF 5.8): "when you defeat the current enemy and new enemies come in, they should not attack right away."
A person who comes in during your turn (a cleared room, a step's call, an elite's or boss's last wave again, any
arrival a card makes) is **just in**: he sits out the enemy turn that follows and shows at once his move for the enemy
turn after. People who come in at the end of an enemy turn (the tell's wave, the drain's rats, Call the Boys) are never
just in. `SCHEMA` is 10 (a save of 9 is refused, as with every shape change).

- **The fields**:
  - `EnemyView.justIn: boolean` (`packages/core/src/observe.ts`): this enemy will not act in the coming enemy turn.
    Its `intent` is its move in the enemy turn after, with the numbers that turn would land if nothing else changed.
  - `PlanActor.justIn: boolean` (`packages/core/src/plan.ts`), with `acts: false` and `hits: 0`; Incoming and the
    heart tag (`total`, `afterBlock`) leave it out.
  - The plan's arrivals (`actors` with `arrival !== null`, the enemies the end of your turn brings in) are now always
    just in: `acts` is false and `hits` 0; `intent` is their move for the turn after (null with `unknown` when it is a
    pick not yet rolled, rule 48). `PlanUnknown`'s `hiddenPick` is never given any more (nothing they do lands in the
    coming turn); it stays in the type until the client stops reading it, then the gameplay side removes it.
- **What the stage should draw**: under a just-in enemy, a small mark ("not this turn", `ui/glyph.just_in` in
  `notes/art-topup-2.md`; a stand-in glyph until it is painted) beside his intent chip, the chip drawn as a later move
  (dimmed or with a "next turn" tab), and no ghost hit toward Augie. Its tooltip: "Just in: he came in during your turn,
  so he does not act this turn. Next turn he does this." The figure's arrival motion ends with him standing, not
  swinging. On END TURN's plan, an arrival the spend brings in walks in from its waiting place or way in with the same
  mark, and adds nothing to the heart tag.
- **Which screens**: the combat screen's enemy row (`encounter/Enemies*`, the intent chips in `WayChips.tsx`), the plan
  preview (`encounter/plan.ts` and `WayChips.tsx`, whose arrival chip says "Comes in and acts this turn": now it comes in
  and waits), and `PlayerPlate.tsx`'s `hiddenPick` line, which no plan gives now.
- The text game says it on the enemy's line: "Goon 3: HP 18/18, Block 0; just in, does not act this turn (rule 54);
  next turn: intends Punch 7".

### Withdrawn: the Bagman, the Greenhorn and the Nightbird's call (tune-summons, 2026-12-06)

The ask e999d9f6 wrote here (two new enemy types, `bagman` and `greenhorn`, and the Nightbird's Whistle as a `call`) is
withdrawn: the owner corrected the step (BRIEF 5.13: "Honestly being able to call in one guy is fine"). Neither enemy
exists any more, Big Sal calls a Goon and the Professor a Pickpocket again, and the Nightbird's Whistle is a summon of
one Mack (Leon Hatch) as before, which the client already draws. No protocol type changed (`SCHEMA` stays 10). A
`DERIVED_ENEMY` stand-in or a `DRAWN_CHARACTERS` entry added for `bagman` or `greenhorn` can go.

### Rule 76's kept Exposed, and SCHEMA 11 (tune-cards, 2026-12-06)

The owner (BRIEF 5.8): "the giving one, Expose, that ends after the turn ends, is fairly weak." An enemy keeps its
Exposed the first time the enemies' statuses drop after you put Exposed on it (rule 76), so Rough Up's 1 Exposed covers
this turn and the next. `SCHEMA` is 11 (a save of 10 is refused).

- **The field**: `EnemyView.exposedFresh: boolean` (`packages/core/src/observe.ts`): you put Exposed on this enemy
  since the enemies' statuses last dropped, so its Exposed loses no stack at the end of the coming enemy turn.
- **What it means on screen**: the enemy's Exposed chip carries a small mark while this is true, and its tooltip says
  "Lasts through your next turn (rule 76)". The plan and Incoming already count it (the forecast plays the real drop).
- **Which screen**: the combat screen's enemy status chips and their tooltips. The text game prints it beside the
  enemy: "Exposed 1 (none lost this enemy turn, rule 76)".
- The status note for Shaken now reads "a third less" (rule 75), and for Exposed it says the kept stack.
- Card types changed: Twist the Knife and Jimmy are Attacks now (their frames read `type`). Six cards are new and six
  left the pool (art lines in `art-topup-2.md`, tune-cards).

### A card's rarity on every face, and optional steps that always pay (tune-cards, 2026-12-06)

- **`CardFaceView.rarity`** (`packages/core/src/observe.ts`): `"starter" | "common" | "uncommon" | "rare" | "special"`
  on every card face the observation shows (the hand, the deck list, the piles, card rewards and the Fence). The owner,
  BRIEF 5.14: "card rarity should have a visual indication." The mark itself (a border, or Spire's banner and trim) is the
  client branch's; this field is what it reads, so the client no longer looks rarity up by card id.
- **Optional steps' rewards** (rules 41-43; BRIEF 5.14: every optional step pays something small, its flag kept beside
  it): `OptionalStepView.rewardParts` may now hold a reward part and a flag part together: Pocket the cufflink gives 10
  gold and sets *cufflink*; Learn the marks gives a card (a `reward` part whose grant is `{ grant: "card", tier:
  "normal" }`, a second card reward when the case closes) and sets *tuesday_taught*; Copy it into the notebook heals 3
  and sets *mark_copied*. The band should draw each part (the coin and "+10", a card glyph for the extra card, the heart
  and "+3", then the clue). The printed sentence speaks about the step: "gives 10 gold and sets *cufflink*", "heals 4".
- **Rule 101** heals all your missing HP after the Act 1 boss (Hard 90%, rule 133): the boss's reward screen shows the
  heal as it now is.

### Named tunings: loose and extra loose (tune-extra-loose, 2026-12-07)

The owner, BRIEF 5.11: "I want you to make a mode where you take that and then you go a bit further ... let me play
both the loose and the extra loose ones." One source tree carries two named tunings of the noir game: **loose** (the
content as written, the default) and **extra loose** (numbers set on top of it; the wiki's Tunings page lists every
one). A run is started under one and keeps it. No protocol type broke and `SCHEMA` stays 11.

- **Starting a run under a tuning** (the new-run action): `newRun(game, { seed, difficulty, tuning: "extra-loose" })`
  (`RunSetup.tuning`, `packages/core/src/run/new-run.ts`). The state then plays on `gameForRun(noir, state.run)` (core
  `tunings.ts`), which is `withNamedTuning(noir, "extra-loose")`: the client's Session should keep that game, not
  `noir`, for every `step`, `observe` and `legalActions` of the run. A loaded save picks its game the same way:
  `gameForRun(noir, save.state.run)`; `RunState.tuning` is absent for loose, so every loose save already on disk loads
  as before. The save envelope's `contentHash` must then be read against that game's content
  (`contentHash(gameForRun(noir, state.run).content)`), since each tuning has its own hash.
- **A build per tuning, or a choice on the new-run screen** (the client branch picks one or both):
  - a build default: `VITE_YARD_TUNING=extra-loose` at build time (as `VITE_YARD_HOME` is read in `run/Title.tsx`)
    names the tuning `store.newRun` passes when the player does not choose; unset, loose;
  - a choice: the new-run screen (`run/NewRun.tsx`) shows the tunings as `noir.tunings.list` gives them (each has
    `name`, `title` and a one-sentence `about`), loose first, beside Regular and Hard; `store.newRun(difficulty,
    { tuning })` passes the choice to `Session.newRun`, and "Play again" on the Over screen keeps the run's tuning.
- **The tuning's name on the top bar**: `RunView.tuning: { name, title, isDefault } | null` on every observation
  (`packages/core/src/observe.ts`). The run bar (`shared/ui/RunBar.tsx`) shows `title` ("Extra loose") beside the
  difficulty; it may leave loose unmarked (`isDefault`), as the text game does ("Act 1, day 3 (hard, extra loose)").
- Frames for the graphics loop: `pnpm game:frames --tuning extra-loose` writes `loops/frames.extra-loose.jsonl`;
  `loops/frames.jsonl` stays loose's.
- Extra loose changes card numbers and some costs and rarities, never a card's art, name or type, so no new picture is
  needed for it.

### A pass by fighting that sets a flag says so (act1-tuned, 2026-12-07)

- **The field**: `IfClearedView.text` (`packages/core/src/observe.ts`), no type change. When `then` is `"passed"` and
  the case's close sets a flag only when it is passed by fighting, the text now ends ", which sets *ragman_warned* (The
  Ragman was warned)". Today only Sorkin Writes Everything Down does (ruling 18: passed by fighting, the Ragman hears of
  it and the boss becomes the Roofs).
- **What it means on screen**: the fist (rule 181's "beat the N standing to pass the case") and the aim preview of a
  blow that clears the room should show it beside the rival's meter, so a player who fights Sorkin's room through knows
  the boss changes. break-bleed lost 30 HP to the Roofs without a word on any screen.
- The text game says it on the room's line: "Clear the room and the case is passed, which sets *ragman_warned* (The
  Ragman was warned) (rule 181)."
