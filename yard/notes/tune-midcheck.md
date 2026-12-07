# tune-midcheck: an independent check of the retuning's first three steps (2026-12-06)

The steps checked: ordinary cases at hallway numbers and rule 185's calendar (b094d3a4, tune-attrition), labels and
the refit (tune-fit: a315c531, de35d29c, c8692924), the elites, the boss and four relics (tune-fights: f200f817,
d9fbe74f, 815bad40, 00c18b03). No game content changes here. Labels: measured (I ran it), inferred, guess.

Scratch: `yard/packages/sim/out/mc/` (git-ignored). Seeds: confirm[1000..1300), which no step used (they used
confirm[0..240) and dev).

## Progress

- 06:55 merged hyperdraft-yard-design-64a80661 (9052e97f; it touches no package, only art tools and notes).
  rulings.md identical to the main line's. Load 77-185 on 16 cores (other projects) through the start.
- 06:56 started every preset's act on confirm[1000..1300), then the expert forced safe and every elite
  (`out/mc/acts.sh`).
- 06:59-07:10 the act at every preset on confirm[1000..1300) and the expert forced down the safe route and every
  elite (`out/mc/cf-*`, `rt-*`; trunk table, content 00c18b03). Summaries: `node ../tf/elites.ts`, `out/mc/pair.ts`
  (paired by seed, 95%), `out/mc/drunk.ts` (Drunk read by turn), `out/mc/cases.ts` (cases met).
- Played seed 2007003 by my own choices through the text game, every elite taken (`out/mc/play1`, 182 log lines),
  and seed 2007010's cold open passed by fighting (`out/mc/play2`).
- Traced the expert's one death (seed 2007570, Twelve Dollars) with `out/mc/trace-fight.ts` (prints each turn's
  screen, the bot's action and what happened, as the text game words it): `out/mc/trace-2007570.txt`.
- 07:13 benches of the leaving builds (confirm[1300..1348), T2, 2 samples) started; then the draw's spread and a
  deeper-search expert paired with the expert (`out/mc/after.sh`).
- 07:18 benches done (own, every elite, mid, newcomer; careless running). Found two bot defects by tracing deaths:
  the expert drinks itself to Drunk 9-10 in a long elite (seed 2007570) and T2's beam drops a three-play lethal on
  Big Sal that closes the case (seed 2007822, turn 9; `out/mc/probe-turn.ts` shows beam 10 misses it, beam 40 finds
  it at +179). And one text defect: on the Roofs, "Read the debts" promises swaps the warned flag already made.
- 07:21-07:24 the draw's spread (expert, confirm[1000..1060), 8 shuffles) and a deeper search (beam 20, 400 nodes, 6
  chance samples) paired with the expert on confirm[1000..1150).
- 07:24 fixed the beam defect in T2 (`closingLine`, turn-search.ts) with a behaviour test that fails without it
  (leaf.test.ts, "a kill that wins the encounter is never pruned"); measured on the same 300 seeds; trace re-recorded
  (3 of 101 items, all fallible presets); `pnpm game`, `pnpm game:soak`, `pnpm sim:coverage`, `pnpm game:frames` ok.

## Verdict

The three steps' headline numbers reproduce on 300 confirm seeds no step used: the expert's ordinary-case spread and
length, the elites' and the boss's bands on the expert's own boards, the safe route against the risky one, and the
weaker presets paying more. The rest of their open list stands as they wrote it (growth for the day pays nothing; Rest
has no job; the expert never takes an elite; the boss is a little short and never kills the expert; two boss forms are
rare). What I found that they did not: two bot defects that killed the expert in elites (one fixed here, one open), a
screen sentence on the Roofs that promises a change the game never makes, and smaller text points. No timer in
disguise: every arrival tied to a turn number is told a turn ahead, and the calendar shows on the leads.

## 1. The headline claims, re-measured (confirm[1000..1300), trunk table, content 00c18b03; measured)

Ordinary cases, expert (2,092 fights), theirs on confirm[0..200) in brackets:

| line | target | measured | theirs | holds |
|---|---|---|---|---|
| clean (0-1 HP) | 30-40% | 29% | 28% | yes (a point under the band, as they said) |
| median / mean HP | near 2 / about 4 | 3.0 / 4.5 | 3 / 4.5 | yes |
| P90 / 11+ | near 11 / one in ten | 10 / 9% | 10 / 10% | yes |
| deaths | rare | 0 | 0 | yes |
| turns median / mean / one-turn | 3 / 3.3-3.7 / <=5% | 3 / 3.5 / 1% | 3 / 3.5 / 1% | yes |
| growth thirds (bottom / middle / top) | top about half the bottom | 4.9 / 4.1 / 4.4 | 4.4 / 3.9 / 4.8 (dev) | their miss reproduces: growth for the day pays nothing |
| the draw's spread (60 runs, 358 boards, 8 shuffles) | wide | 5.0 a shuffle; SD 3.4 within a board, 3.2 between; best to worst 9.4; a clean and a 5+ shuffle on one board 61% | 4.7; 3.2 / 2.8; 9.1; 57% | yes |
| closed in two turns or fewer | | with a Hunch 22% of 477, without 3% | | (ruling 28's reading) |

The swing is the game's, not the bot's (measured): a search four times larger (beam 20, 400 nodes, 6 chance samples)
paired on 150 seeds takes ordinary fights from 4.6 to 4.4 HP (-1.4 [-2.5, -0.3] HP a run over about 7 fights), same
median turns, and the boss 14.6 -> 14.4. Damage by source in ordinary fights is spread over every enemy (Jostle 0.9,
Fire 0.6, Punch 0.5, Club 0.5, Swing 0.5 a fight; no source over 1); turns with nothing put on the case 1%; a kill left
in hand at 14% of turn ends (theirs 15%), costing 0.2 HP an enemy turn against 2.2 in all.

Elites and the boss, the expert forced down every elite (300 runs; theirs on 300-511 boards):

| fight | measured: HP, turns med/mean, deaths at 60+ HP | theirs |
|---|---|---|
| Big Sal | 18.2, 5 / 5.1, 4 of 295 (1.4%) | 18.1, 5, 0.8% at 70 |
| Twelve Dollars | 15.1, 5 / 6.2, 0 of 239; 2 of 46 at 45-59; 2 of 8 at 30-44 | 15.0, 5 / 6.0, 0.2% at 70, 3% at 40 |
| the Cage (own route) | 14.1, 8 / 8.0 | 15.1, 8 |
| the Vault (own route, n 22) | 18.2, 9 / 9.8 | 17.3, 10 |
| the Roofs (own route, n 7) | 17.6, 6 / 6.9 | 19.3, 8 (300 forced boards) |
| boss, all forms | 14.5, 8; 0 deaths | 15.4, 8 |

The routes, paired by seed (every elite against safe, 300 runs): survival -3.0 [-5.1, -0.9] points before the fix
below, -1.0 after it (296 against 299 of 300); act damage +23.0 [20.0, 26.1]; Rest +0.9 a run, Study -1.3. The
leaving builds on the STAND-IN bench (confirm[1300..1348), T2, 2 samples, paired): every elite -19.0 against own
-20.0, +1.0 [-2.0, 4.0]: not clearly better, as they found. Builds: own 16.9 cards, 5.7 upgraded, 1.4 relics; every
elite 17.3, 2.6, 3.4.

The act at every preset (300 runs each; theirs on confirm[0..200)):

| | expert | mid | newcomer | careless |
|---|---|---|---|---|
| survival | 299 (99.7%) [100%] | 255 (85.0%) [87.5%] | 140 (46.7%) [49%] | 48 (16.0%) [15%] |
| paired against the preset above | | -14.7 [-18.7, -10.7] | -38.3 [-45.1, -31.6] | -30.7 [-37.0, -24.3] |
| act damage | 45.9 | 90.9 | 119.0 | 122.9 |
| deaths | Twelve 1 | Cage 30, Vault 5, Roofs 4, ordinary 5, Twelve 1 (boss 39 of 45) [22 of 25] | Twelve 55, Vault 44, Cage 26, Roofs 21, Big Sal 9, ordinary 5 (boss 91 of 160) | Twelve 129, Vault 39, Big Sal 32, Cage 23, Roofs 13, ordinary 16 (elites 161 of 252) [101 of 170] |
| elites a run | 0.03 [0.03] | 0.02 [0.02] | 1.83 [1.88] | 1.73 [1.61] |
| boss forms Cage / Vault / Roofs (of runs) | 90 / 7 / 2% | 89 / 6 / 3% | 30 / 37 / 11% | 18 / 17 / 6% |
| Study / Rest / Fence a run | 2.85 / 0.15 / 1.00 | 2.18 / 0.82 / 1.00 | 0.36 / 1.18 / 0.29 | 0.28 / 1.29 / 0.24 |
| bench of the leaving build (48 runs) | -20.0 [-22.5, -17.5] (48 alive) | -21.3 [-24.0, -18.5] (42); paired with the expert -1.8 [-3.3, -0.3] | -27.9 [-36.0, -19.9] (12) | -22.7 [-32.6, -12.8] (4) |

Every claim above reproduces within its interval. Against the targets, what they already reported still misses:
Rest is 0.15 a run (about 4% of off-duty days, target one in five); the expert takes 0.03 elites a run and survives
99.7% because it never takes the risk; the boss is 14.5 HP over 8 turns (target 15-22 over 8-10) and holds none of
the expert's deaths; the Vault and the Roofs are met in 7% and 2% of the expert's runs (ruling 18 asks one in ten);
growth for the day pays nothing in ordinary cases.

## 2. Are the simulated players the cause of a number? (measured)

- **Defect B1, fixed here: T2's beam dropped a kill that wins the encounter.** On the risky route the expert died at
  full HP in Big Sal's office on day 3 (confirm seed 2007822). On turn 9, after Snoop drew Rough Up, it held Sweet
  Talk, Jab, Shot of Rye and Rough Up with 2 energy; Big Sal had 18 HP and no Block, the talk and the ledger were done.
  Shot of Rye, Rough Up on Sal (9 and Exposed), Jab on Sal (9) closes the case. The log:
  `play Rough Up #5 -> Goon 3 / Goon 3 is defeated / play Shot of Rye #8 / play Sweet Talk #7 -> Big Sal 2 / end turn`,
  then four turns later it was dead. The turn search at beam 10 never kept the depth-2 node (Rye and Rough Up on Sal),
  whose leaf looks poor until the Jab lands; at beam 40 the line is found at +179 against -2.5
  (`out/mc/probe-turn.ts 2007822 big_sals_back_office 9 4 --skill expert --run elite=1000`). Fix: when a kill can end
  the encounter (every unfilled step is a Defeat in the open beat, or an ordinary case's last wave is in) and the beam
  found no winning line, a depth-first search over the plays that meet no hidden information looks for one (at most
  4 x maxNodes expansions; G1 left one play at a time). Test: leaf.test.ts "a kill that wins the encounter is never
  pruned", which fails without it. Measured on the same 300 seeds: the risky route's survival +2.0 [0.4, 3.6] points
  (deaths 10 -> 4: Big Sal 4 -> 2, Twelve 6 -> 2), act damage -0.1 [-0.7, 0.5]; the expert's own route identical in
  every run (0.0 everywhere: it never meets such a turn without the risk). Trace: 3 of 101 items changed (mid Hard,
  newcomer, careless), re-recorded. Not refit: the expert's own play is unchanged; the next refit's labels price an
  elite with the fixed search (it makes the risky route slightly cheaper for the labels' rollouts).
- **Defect B2, open: the expert drinks itself into a lock in a long elite.** Its one death on its own route (confirm
  seed 2007570, Twelve Dollars on day 11 at 70 HP) is a deck of five drinks played to Drunk 9-10 from turn 3: from turn
  5 on, its start-of-turn hands read `Drunk 9: 80% miss, 60% dead symbols`, and it keeps drinking (turn 8:
  `play Shot of Rye #8 / Drunk 9. / play Absinthe #12 / Drunk 10.`) while the Peacoat's Grit climbs to 5 and two Goons
  come back each time the room clears (rule 182): 12 turns, 62 plays, 10 Goons killed, the Peacoat never. A competent
  player stops drinking for the turns it takes to sober. Cause (inferred from eval.ts drunkCost): a drink at Drunk 9
  costs little at the margin, because each later turn counts 0.7 of the one before (`drunkLater`), so the turns of
  sobering it adds sit far down the discount; the lock is a many-turn plan a one-turn search cannot see. Size
  (measured, fights with 3+ turns read at Drunk 6+): expert 2 of 2,399 (1 death), mid 10 of 2,389 (5 of its 45
  deaths), every-elite route 9 of 2,444. Not fixed: any fix moves the leaf's Drunk price for every fight and needs its
  own A/B and a refit; the probe to try first is `--eval drunkLater=0.9` on the risky route.
- Damage by source in every case is the case's own people (the tables in `out/mc/cf-expert.txt`); no stall: the
  expert puts nothing on the case on 1% of ordinary turns and 25% of boss turns (the boss's turns of killing while the
  step beside the Defeat is full, as tune-fights said).
- Cases a preset never takes (`out/mc/cases.ts`): the expert and mid never follow Big Sal (0 of 300) and Twelve Dollars
  8 of 300; the newcomer 287 and 262. Sorkin's case: expert 30 of 300, newcomer 178. The School on Cable Street (Hard's
  elite) is met by no Regular preset, as expected. Ruling 19 reads a route the expert never takes as a defect to
  explain; tune-fights explained it (an Act-1-only table, relics worth less than a Study) and it stands.
- Cards never played in whole runs (`pnpm sim:coverage`, 500 T2 runs): Dutch Courage, Bad Temper, Ahead of the Story,
  Case Board, Con Artist, The Long Con, Master Plan, Double Dealing, The Fix Is In, Eureka, Mind Palace, Night Shift;
  38 relics never fired in a whole run, Pawn Ticket among them (a reworked relic: by the gate, not done until a whole
  run plays it; tune-fights said so).

## 3. Is anything a timer in disguise? (read from the content and traced runs; inferred)

No. Every arrival tied to a turn number is a wave with a tell the turn before (rule 179): Big Sal on turn 2 ("then
Big Sal comes in at the end of the enemy turn", shown on turn 1 in my run and the bot's), the calendar's turn-2 people
from day 9, and the last waves on turn 4 or 5 (5 or 6 for elites), whose coin is tossed as the turn before shows its
intents. The calendar (rule 185) is a clock on the run, not the fight, and it is printed on every lead that reads it
("Word is out ...", "The Ragman is paying ..."). Costs that run by the turn are Scene intents shown every turn (the Fire
5 then 8, the Cold Water 5 then 7) and Sorkin's runner, a person who acts and can be stopped. Enemy growth forces no
line: the Mugger (Swing 3, 2 Grit a swing) is killed in 35-48% of the ordinary fights where he stands and acts 2 to 2.6
times a fight (expert); the Peacoat's and Big Sal's Grit and the Ragman's are their fights' pressure, shown in their
intents. The one escalation without a ceiling is an elite's: its last wave comes back whenever the room clears (rule
182), and a Mugger in Big Sal's last wave swung 15 by turn 12 in seed 2007822. That makes a long elite lethal on
purpose; it is what killed the drunk expert (B2), not a hidden clock.

## 4. Played as an expert (the text game; `out/mc/play1`, seed 2007003; `out/mc/play2`, seed 2007010)

I read the manual (11,979 words) and the changed case and enemy pages, then played seed 2007003 to a win taking both
elites, and passed seed 2007010's cold open by fighting. My run, beside the expert preset on the same seed:

| day | mine: case, turns, HP lost | the preset |
|---|---|---|
| 1 | Night Court, 3, 1 (cracked) | Night Court, 4, 1 |
| 2 | Ninth Street, 4, 11 | Ninth Street, 4, 11 |
| 3 | Tar Street, 2, 3 | (day 4) Tar Street, 4, 11 |
| 4 | Study (Bar Brawl, Case File) | Study |
| 5 | Sorkin's case, 5, 35 | - |
| 6 | Rest (+21) | - |
| 7 | Big Sal, 3, 7 | never |
| 8 | Twelve Dollars, 5, 15 | never |
| 9 | the Water Tower (both calendar flags), 3, 9 | - |
| 10 | Study | - |
| 11 | the Jungle, 4, 3 | (day 6) 5, 0 |
| 12 | Sorkin's Vault, 11 turns, 26 | the Cage, 7 turns, 36 |
| | won, act damage 110, 2 elites, 3 relics | won, act damage 78, no elite |

- Real decisions on most turns, yes. The best ones: in Big Sal's office, *Talk terms* calls the next wave when it fills,
  so filling it on turn 1 brings Sal on my terms, while filling it after he has come on turn 2 would call his last wave
  (the page and the screen both say "When it fills, the next wave comes in"); his "Call the Boys ... does nothing now"
  while a Goon stands made killing the Goon a real question. In the Vault the read is the boss's dial: reading the
  debts turns Call in a Debt into Count It Twice, so I left it at 3 of 4 and killed the Ragman first. The Mugger's
  growing swing ("Swing: 7 damage and gains 2 Grit") was visible and answered with Shaken.
- Where it was easy, and why: Big Sal on day 7 cost 7 HP in 3 turns (band 10-18, 5-6), because Bar Brawl+ (6 twice to
  all) killed his Goon and took 12 off him, his Call the Boys then spent a turn summoning, and Theory+ for 12 and a Jab
  killed him at 18 before Count the Money's Block. Tar Street closed in 2 turns for 3 HP because two dual cards with
  four kinds earn a Hunch: `Spent Bar Brawl + Gumshoe: boot, lens, lips, key. / Hunch: 1 wild.` filled two steps on
  turn 1, and Snoop's scry set up the second Hunch. The expert preset paid 11 HP there on day 4; on its seed and deck
  Hunch is 22% of its two-turn closes.
- Where it cost, and whether I could see it: Sorkin's case on day 5 cost 35 HP over 5 turns. Its first step is "3 of
  book" and my deck held two book cards; the calendar's Goon and the turn-2 Pickpocket made 3-4 people swinging while I
  dug for books, and the case's last wave (2 Ragpickers and a Goon) came on turn 4. All of it was on the screen; the
  cost was my draft (no book) and one misplay (a Duck before Snoop). The bot meets Sorkin's case in 10% of runs at 8.0
  HP. Passing it by fighting would have warned the Ragman, a real reason to dig.
- Passed by fighting (Her Room, day 1, starter deck): 7 turns, 12 HP, against 3 turns and about 3 HP to crack it. The
  screen said it plainly: "The last of them are in: beat the 2 standing to pass the case (rule 181)." / "Case passed by
  fighting on turn 7." The expert passes 1 of 2,092 ordinary cases. The way through exists; nobody strong takes it.
- The boss: the Vault took 11 turns and 26 HP from 43 (I studied on day 10 instead of resting). Ragman damage came
  from Hooked Pole 10-12 and his returning pickers; reading the debts last kept Count It Twice off me. Not tedious: the
  kill was the clock and every turn asked block or damage.
- Where I did better than the bot: Tar Street (scry for a Hunch: 3 HP against its 11, different day and deck) and the
  boss (26 HP over 11 turns against its 36 in the Cage, a different form). Neither is a clear bot defect on its own; the
  defect the play pointed to (a missed closing kill) is B1 above, found in its traces.
- Read wrongly or did something other than its words: see section 5.

## 5. Text against the mechanics (traced runs, the wiki's pages, the gates)

- **Defect T1 (measured): on the Roofs, "Read the debts" promises swaps that never happen.** The screen and the wiki's
  case page say: "When it fills, every Debtor flees, the Ragman's Call in a Debt becomes Count It Twice and the
  Ragman's Foreclose becomes Hooked Pole." Warned, the Ragman already fights with those swaps from turn 1 (f200f817's
  flag swaps): in the traced Roofs (confirm seed 2007745) he intends "Count It Twice: 7 damage twice" while the step
  is at 2 of 5. So the read changes nothing but the Debtors, and the words tell a player it makes him
  dearer (ruling 20: words that say something happened when nothing did). Cause: observe.ts `swapsOn` lists a
  step's swaps for every enemy type present without asking whether the from-action is already swapped by a flag swap
  in force (`enc.swaps`); the Vault drops the clause correctly once the Ragman is dead. Fix belongs to the core
  (skip a step swap whose from-action an active swap already replaces), with the wiki's case page following.
- Small: Big Sal's lead still says "he keeps the books himself, behind a door and two of his boys"; the office now
  opens with one Goon and Call the Boys keeps one in the room (f200f817).
- Small: an enemy that arrives is narrated as "Ragpicker 3 changes its intent: now Hook 6." (also the Yard Bull and the
  Ragman as they came in): it had no intent to change.
- Small: Debtors take names of people from closed cases (rule 146); Leon Hatch, defeated twice in the Vault, arrived a
  third time. Rule 146 forbids only a name standing now, so the words hold, but "a person is one person" does not.
- Small (text game): an enemy row shows "the Ragman's yard man (Mugger) 4" but the command must say "the Ragman's
  yard man 4"; typing the row's name is rejected.
- Held to its words in my play and the traces: Big Sal's pattern and his "does nothing now" (rule 155), the Peacoat's
  Two Swings 5x2 and 1 Grit a laugh, the Ragman's cycle and Grit, the Mugger's Swing, Pawn Ticket (4 energy on turn 1),
  Skeleton Key (spend limit 4 on turn 1), Telephone Slug (1 energy a step filled, 2 after two), the waves' tells and
  "Clear the room and ..." lines, rule 28's held symbols, rule 181's pass, rule 185's flags on the leads.
- Gates at the head: `pnpm game` ok (2,938 tests, every lint, wiki:check 8 of 8: 43 of 43 enemy and Scene statements
  over 400 seeds, the manual 11,979 words); `pnpm game:soak` ok (10 slow files including the hidden-information twins,
  the trace gate, census 0 problems); `pnpm sim:coverage` 0 problems, 0 stalemates, T2 500 of 500 won.

## Defects, worst first

1. B1 (fixed): T2's beam dropped a closing kill that needed a set-up play; the risky route lost 2 points of survival
   to it. Fixed with a closing-line search and a test that bites; trace re-recorded.
2. T1 (open): on the Roofs, "Read the debts" promises the Ragman's swaps, which the warned flag already made, so a
   player is told reading makes him dearer when it changes nothing.
3. B2 (open): the expert drinks itself to Drunk 9-10 in long elites (its only death on its own route; 5 of mid's 45
   deaths); a one-turn search underprices the turns of sobering.
4. The targets they already listed as open still miss (Rest, elites taken, the boss's cost and share of deaths, the
   Vault and Roofs rare, growth for the day); reproduced, not new.
5. Small text points: Big Sal's lead's "two of his boys"; "changes its intent" on arrival; Leon Hatch returning; the
   text game's enemy names with "(Mugger)".
