# game2-rules: merge, rulings 9 to 15, the lead board

Task (2026-12-04): bring yard-core2 up to date (merge yard-bots and the main line), then the maintainer's rulings 9 to 15 (design-v2/rulings.md), then the lead board (act1-rulings item 18). Labels: measured, inferred, guess.

## Progress

- Started at 85aec069 (yard-core2). Notes file new.

## Step 1: the merges (2026-12-04 12:05-12:25 UTC)

- `git merge yard-bots` (head c4290f10; the branch forked from it at c6f6dcec, before the fit refinements, the newcomer calibration, the time-a-run columns, the new-content probe and D3's fix). Six conflicts, each read on both sides:
  - `core/src/observe.ts` imports: core2's side. The bots side imported `missesShown`/`reelMissesOf` for the Reeling knob, which core2 deleted (ac4b7d7c); nothing else in the file needed them.
  - `sim/src/eval.ts`: the bots' `named` list (the rush, defeatTarget) and `fillArrivals(..., named)` kept, both read over `progressSteps` (beats) in place of the deleted `progress.steps`.
  - `sim/src/fight-log.ts` (10 hunks): both kept. core2's waves counts and spend/idle turns, the bots' plays, picks, Fence visits and seconds. The bots' `inHeat` field (Heat's Grit) deleted with Heat.
  - `sim/src/fight-table.ts`: both sections (waves, then Habit play rates). `fight-log.test.ts`: the row fixture carries both.
  - `README.md`: core2's damage-by-source wording, the bots' `--carry` and `sim:calibrate`, and the time and Habit columns named.
- Readers of deleted things that typecheck found: `players.ts namedEnemies` read `CaseDef.steps` and the "all" target (now beats, no "all"); `test/probe-content.ts` and `test/new-content.test.ts` read `steps` (now beats).
- Tests whose premise the v2 rules changed (measured by tracing T2's turn):
  - new-content "with Big Sal at 6 HP on his Defeat step it takes the kill": Sal now waits until Talk terms calls him, so the test talks terms first; and with the ledger open the expert left Sal at 6 HP and read the ledger (killing him clears the room and brings his collectors, rules 180 and 182). That is the strong line, so the test now has the ledger read, where the kill closes the case and is the only right answer.
  - new-content "fills Dot's bedroll on turn 2 though two Enforcers walk in": under v2 killing the Buzzard brings the bulls at once and the bedroll is open together with "Out before dark"; the expert puts one symbol on each and holds the bedroll (to fill both in one turn, so the Enforcers never act) or fights toward the pass. Not a wrong play; the Enforcers half dropped, the Lookouts half kept. D3's trigger was the "Defeat all" way, which v2 deleted.
  - players.test "books each card reward ...": its seed's greedy run now dies at Big Sal with 3 rewards (the greedy bot never talks terms); moved to the next seed of the same stride (8 rewards).
  - players.test "the newcomer's run policy ... above -1.41": the board features read the players' leads with today's case data, which v2 changed (first waves, Sal in a wave), so the old table read -1.430. Refit by the tool's own command (`pnpm sim:calibrate --fit packages/sim/policy/newcomer.json --run-temp 4`, plays nothing): cards unchanged (-1.055 in sample, -1.105 held out), board -1.297 in sample, -1.413 held out (was -1.401). Board weights moved a lot (elite -27.7 -> -12.5, eliteDay 46 -> 26, rest 64 -> 81, urgency 8.5 -> 17.3, followSoured -11.9 -> -3.6): the newcomer's off-duty and elite habits changed with the content, and its survival match (bots-calibrate) has to be re-read by the players' step.
- For the players' step to rebuild (named, not done here): T2 does not talk terms at Big Sal when it can (traced: turn 1 with Duck, Sweet Talk and Gumshoe in hand it spends only the Duck; core2-check item 1); `fillArrivals` prices `summon` and `swapAction` but not the wave `call` op, so the leaf never sees what a call brings; `caseHp` in policy.ts reads the first wave only (core2-check item 4) and has the wrong sign (D2); the expert's run-policy.json was fitted before v2 (README: refit after any change to cases) and D1 and D4 stand.
- Gates on the merge (measured, load 12-35): typecheck clean; `pnpm test --maxWorkers=4` 161 files, 2,876 passed, 7 expected to fail (the six stalemates and D1's pin), 125 s; lint 20 passed; wiki:check all 8 ok (184 rules, 166 covered, 56 examples, manual 11,978 words); client:build ok (2 s).

## The baseline: the expert's Act 1 on dev[0..200) after the merges (measured, 00d80bf4)

`pnpm sim:fights --skill expert --runs 200 --seeds dev --workers 4` (157 s; 2 tasks of 100, so 2 threads; load 20-30). Table in `notes/game2-rules.base-fights.txt`.
- 200 of 200 won; act damage 38.2 [36.2, 40.3] (core2-check's 300 seeds before the merge: 33.4 [31.9, 34.9]; the merge brought the refit run policy, which goes to the Fence once and Studies 3 times). HP as the boss starts 65.4, after it 50.6. Study 3.00, Rest 0.00, Fence 1.00.
- Ordinary: 1,143 fights, 1.2 HP a fight, median 0, P90 4, median 3 turns, one-turn closes 3%, passed 87 (8%).
- Elite: 257 fights, 13.1 HP (median 13, P90 24), median 5 turns. Big Sal 58 fights, median 10 turns, Talk terms filled on turn 8.6 on average (the players' step's item 1). Twelve Dollars 199 fights, 14.5 HP.
- Boss: 200 fights, 14.8 HP, median 8 turns.
- Turns that start with no open step taking symbols ("no-symbol step"): elite 30%, boss 36% (core2-check: 25% and 44% under the bots before the merge).
- One enemy standing at 80% of ordinary turn ends.
- Never or almost never met in 200 runs: A Clean Pair of Hands 2, Two Drunks 2, Dips 5, Coffee 1, the Paddy Wagon 1, the Ragman's Cart 4, the Shell Game 3, Smoke Over Tar Street 17, the Ledger Cage 27, Big Sal 58; Cable Street, the Roofs, Rats in the Coal Cellar and A Truck Off Pier Nine 0.

## Ruling 15 (b1f8bd33) and ruling 14

- 15: `protocol/src/text.ts` sets a beat's steps in under its "Together, in any order:" header, so a single-step beat after it stands outside (Her Room's *Down the stairs*). Test in `protocol/test/truth/beats.test.ts`.
- 14: `core/src/engine/waves.ts` `oneWaveATurn`: a wave still to come due on the turn of an earlier wave still to come waits a turn (again if taken), applied as the encounter starts and after each coin toss; `toldWave` returns the one told wave, so the tell (observe, forecast) names exactly who comes. Rule 177 reworded ("a wave due on an earlier wave's turn comes the turn after"); lint 14 checks the written turns only (its shifted-turn check went: the engine now guarantees it). Tests: a small case with two waves written for turn 2 (`content-noir/test/verify/waves.test.ts`), and Her Room on Hard with a soured lead over 8 seeds (`sim/test/waves.test.ts`: the second picker on turn 2, the last wave told alone and in on turn 3). With the spacing disabled, 5 of the 9 fail (the 4 seeds whose coin fell heads) (measured).
- Manual 11,990 words after rule 177 (was 11,978); headroom is 10 words, so the next rulings' words must be paid for.
- Gates: typecheck; `pnpm test` 161 files, 2,885 passed, 7 expected fails (one run at load 39 failed one test, not shown; rerun at once all green); lint 20; wiki:check all ok.

## Ruling 10: held symbols

Build (measured unless marked):
- Engine: `CaseProgress.held` (SCHEMA 7). `mechanics/src/case/place.ts`: `holdable` (a max flow from the leftover symbols to the unfilled symbol steps after the open beat, each up to what it still needs, real symbols before wilds), and the planner counts held symbols as progress on the steps left open (rule 27's second key), so a symbol a later step takes is kept over one none takes. `spend.ts placePool`: what the open beat leaves is held (with what was held before, capped again) or lost; `placeHeld` puts the held on the case as a beat opens (from `steps.ts fillStep`), without counting again for the Floor. Held symbols count as going onto the case for the Floor (rule 29): otherwise two cards that fit only a later step would earn a wild on top of being held (inferred: a spend of off-beat cards would then be worth 3 against an on-beat spend's 2).
- The `held` event; `View` (the fold) and `EncounterView.held`; `spendLanding.held`; the text game's held line and its "No open step takes symbols" sentence now says held or lost truthfully; narration "N held for a later step (...)".
- Rules 28, 29, 33 reworded; §7's lines A, A2 and B rewritten from traced runs (A: lens held, 0 damage, turn 2 still fills the bottle with Sweet Talk and Case File, door then 0 of 2; A2: lens and key held, no Floor, 2 damage, door 1 of 2 after turn 2, as C); line C, the one taken, and the executable example unchanged. The wiki's `the-boss` example: the chute opens with the key Cross-Reference left on turn 2 (1 of 3).
- Manual: 12,003 words after the rewording. A glossary term whose rule runs past 40 words now points to the section quoting it (the established practice for terms that name a section): 11,699.
- Tests (each fails on the old engine, measured): placement against the brute-force oracle extended to holding (2,000 cases); held, capped and lost in `place.test.ts`, `case-track.test.ts`, `verify/case.test.ts` (its oracle's Floor reads holding); the wine cellar lines A, A2, B; the screen and the beat opening in `protocol/test/truth/beats.test.ts` (the Ledger Cage's chute); the Fill property counts held changes. Floor tests that relied on a catch-all later step moved to cases where no step takes the spent symbol (relics Fountain Pen, Rabbit's Foot, Rubber Stamp, Loaded Dice; V18, V22, V30; Fork 4).
- The Roofs stalemate (1,000,775) ends: held symbols put the last page together, cracked on turn 23. Mark off.
- T2's leaf: held symbols valued at `heldProgress` 0.25 of placed progress (eval.ts). At 0 T2 does not spend what only a later step takes (new leaf test: the rag chute's keys); at 0.35 or more it spends Old Grudge, Con Artist or Filing System on turn 1 of Big Sal's office to hold their symbols for the ledger (the existing Habit tests). A modelling choice bracketed by those tests, for the players' step to refit (inferred, not measured on runs).
- The hand run (seed 18) re-recorded by its recorder; its Both card is now #17.

**The expert before and after, paired by seed (dev[0..200), `--task-size 50`, measured):**

| | before | after | after - before (95%) |
|---|---|---|---|
| turns that lose a spend: ordinary / elite / boss | 27.9% / 18.5% / 36.9% | 19.2% / 15.4% / 23.9% | |
| turns that start with no open symbol step: elite / boss | 29.5% / 36.3% | 38.8% / 44.7% | |
| ordinary HP a fight (same seed, same case) | 1.12 | 0.75 | -0.38 [-0.52, -0.25] |
| ordinary turns a fight | 3.05 (median 3) | 2.77 (median 3) | -0.28 [-0.31, -0.24] |
| ordinary one-turn closes; fights at 11+ HP | 3.3%; 1.3% | 3.5%; 0.1% | |
| elite HP / turns | 13.1 / 6.27 | 13.2 / 5.72 | +0.09 [-0.62, 0.81] / -0.55 [-0.83, -0.27] |
| boss HP / turns | 14.8 / 7.71 | 15.3 / 6.75 | +0.54 [-0.43, 1.50] / -0.95 [-1.09, -0.81] |
| act damage | 38.0 | 36.6 | -1.38 [-2.97, 0.21] |

Reading (inferred from the table and traced turns):
- The core2-check's numbers (25% elite, 44% boss) were "turns that start with no open symbol step" under the bots before the merge; on the merged head that measure was 30% and 36%, and the direct measure, turns in which symbols were lost, 18% and 37%. Holding cuts the boss's to 24%. The elite's stays 15% because both Act 1 elites have their Defeat in the case's last beat (Big Sal's ledger, Twelve Dollars' who paid him), where no later step can hold anything: there a spend on a Defeat-only turn is still lost, as the ruling says ("lost only when the case has no later step").
- The no-symbol-step share rises because the symbol steps finish sooner and the fights then wait on the kill; those turns now hold spends wherever a later step exists.
- **The ruling's general form shortens fights**: an ordinary fight is 0.28 turns shorter and 0.38 HP cheaper, since what used to be lost on the open beat now waits for the next. It also opens a line the beats were meant to prevent: hold everything a later step needs, then fill the step whose on-fill brings enemies on the turn the held symbols close the case, so the arrivals never act. Traced on the refuter's ja Jungle: T2 held a lips and two keys for "Out before dark" over turns 2 and 3 and on turn 4 spent Case File alone: the bedroll filled, the bull and the Goon were summoned, the next beat opened, the held symbols filled it and the case closed before they acted. The Jungle's expert cost fell from 2.4 to 0.4 HP a fight. For the maintainer: the narrow form (hold only when the open beat has no step left that takes symbols, the "spends do not die on a kill" case) would keep the boss's gain and none of this; the ruling's sentence is built as written.

## Ruling 11: every fight can end, with no clock

- Rule 23: the spend limit is never below 1 (`spend.ts spendLimit`). Rule 29: the Floor's card count is lowered to the spend limit when that is under it, so one spend at a limit of 1 makes progress (`floorWilds`). Rule 126: the Fence never removes your last Attack card (`fence.ts removable`), so every deck a run holds can hurt the enemy a Defeat step names; `randomEncounterSetup` draws such decks (a deck with no Attack gets the starter's Jab, with no extra roll, so every other part of a seed's setup is unchanged).
- The five stalemates (`stalemate.test.ts`, the `it.fails` marks and the `open` field gone), each traced (measured, `playEncounter` to 3,000 actions):
  - 1,000,775, the Roofs, random: ended by ruling 10's held symbols, cracked on turn 22 (the deck held a Jab already).
  - 7,000,974, A Truck Off Pier Nine, random and greedy: Night Shift and Rainy Day Fund took the limit to 0; now 1, and a one-card spend earns the Floor: cracked on turns 7 and 5.
  - 7,001,235, Smoke Over Tar Street, greedy: limit 1, the Floor at one card: cracked on turn 6.
  - 7,000,651, Sorkin's Vault, greedy: the deck held no Attack (Talk Him Down's Block grows with the Ragman's Shaken, so it never lost); with the Jab no run can lose, cracked on turn 21.
  - 7,000,858, Cable Street, greedy: the same with the Professor; cracked on turn 132 (one Jab against him, slowly).
- Tests: rule 23 never below 1 and the Floor at a limit of 1 (`case-track.test.ts`); the Fence keeps the last Attack and with two lets either go (`core/test/run/off-duty.test.ts`); the five stalemates as plain tests.
- `pnpm sim`: 0 problems. Fire census (`pnpm sim:coverage --workers 4`, 221 s, on the code before ruling 12's data): 0 problems, 0 stalemates, T2 500 of 500 won.

## Ruling 12: a step that names a person

- Data: `CaseStepDef.names` (the enemy a step is worked with; no rule reads it). Big Sal's *Talk terms*: "Defeat Big Sal, or 2 of lips or key", `names: big_sal`. Cable Street: one first-wave Pickpocket cast as Stanley Kowalczyk (rule 146, encounter v2 6.6), *Talk Stanley out*: "Defeat Stanley Kowalczyk, or 2 of lips", `names` his cast.
- Lint 21 (`encounter-lints.ts namedWithNoSecondWay`, and in the bible): a step that names an enemy of its case (a fixed cast read as lint 20 reads a person, an enemy's own name only whole, so "Not a bull" is not the Yard Bull) says so in `names`, also fills when that enemy is defeated, and that enemy is in the first wave or drawn waiting. All 27 cases pass; a test shows it catching each clause.
- No engine change: with the Defeat way, a talk with someone gone fills the moment they fall (rule 35), so nothing is ever placed on it after; "while that person is there" is the lint's last clause.
- Traced (the proof-case test): the Goons down, Sal comes in; Sal down, *Talk terms* fills by its second way, its call brings the collectors (`waveIn` wave 1 `called`), his beat opens with no line and *Defeat Big Sal* fills at once; the ledger is all that is left.
- Big Sal's lead hint is now boot by rule 113 (two steps name boot); the story bible's A1-9 and its hint table follow, and the wiki's morning example checks boot.
- **A defect in the players, fixed (eval.ts `caseTurnsLeft`):** a Defeat way whose enemy was not on the board read as already done (no HP to beat), so the Defeat way on *Talk terms* made T2 think the case nearly closed and stop playing Habits on turn 1 (new-content's Old Grudge tests failed). It is core2-check's players' item 5 ("caseTurnsLeft reads Defeat the Peacoat as done before he arrives"). Now an enemy already defeated reads 0, one on the board its HP and Block, and one still to come its full HP. The Old Grudge tests are its regression tests.

## Ruling 13: nothing grows you without bound inside a fight

- Search (measured, a script over every relic's and Habit's triggers and the ops in them): the triggers on a hook that repeats in a fight (a kill, a turn's start or end, a drink, a status applied, a spend, a draw, a scry, Hunch, the Floor, a miss) whose effect heals or grows you for the rest of the encounter or pays past it (Grit, heal, Grit as a status on you, an encounter-long spend limit, a reward): Lead Pipe (a kill: 1 Grit), Mean Drunk (a drink: 1 Grit), Bad Temper (an enemy's status on you: 1 Grit). Prize Belt (a kill: +1 spend limit this turn) grows you only for the turn, and the ruling names it, so it gets a cap too. Dime Novel heals on a step filled and the Fence's relic on a case closed, both a bounded number of times. Not triggers, and left as they are: cards whose play or spend grows you (Spit on Your Hands' Spent: 1 Grit, Knuckle Up) grow only as often as they are drawn, and Talk Him Down's Block grows with the Shaken stacked on its target; neither is "by the turn or by the kill", and both are named here for the maintainer.
- New words (a `compare` condition on the trigger; the engine's text renders them): Lead Pipe "Whenever an enemy is defeated on your turn, if you have 3 or fewer Grit, gain 1 Grit." Mean Drunk "Whenever you play a Drink card, if you have 3 or fewer Grit, gain 1 Grit." Bad Temper "Whenever an enemy applies a status to you, if you have 4 or fewer Grit, gain 1 Grit." Prize Belt "Whenever an enemy is defeated on your turn, if your spend limit is 2 or less, your spend limit is 1 higher this turn." The last needed one count more in the vocabulary, `spendLimit` (interpreter and the three text phrases).
- Lint 22 (`encounter-lints.ts uncappedGrowth`, in the bible where the standing constraint was): every relic and Habit trigger on a repeating hook that grows you carries a cap ("at most" condition). It catches an uncapped Lead Pipe and leaves a once-an-encounter one alone.
- Tests: each cap stops where it says (Lead Pipe two kills from 3 Grit make 4; Mean Drunk at 4; Bad Temper at 5; Prize Belt 3 at most however many fall); part 4's texts and notes follow.

## Ruling 9: lethal left standing, in the fight tool

- `fight-log.ts lethalOnTheLast`: at each end of turn with exactly one enemy on the board, every order of plays of the cards in hand (each on that enemy when it takes a target) within the energy left, on copies of the state; a play that defeats it, or passes the case by doing so, is lethal. Cards a play draws are not played, a play that stops for a choice ends that line. Booked per fight (`waves.lethalLeft`) and printed in the waves table as a share of turn ends, with the ruling's 15%. Tests: a hand of three Jabs kills Her Room's Ragpicker and two energy does not, Ducks do not, two enemies standing never count; the log books exactly the turn ends the function finds (`fight-log.test.ts`). Lines checked by hand on six flagged turn ends: each a real kill (Gumshoe's 4 on a Yard Bull at 3; Duck, Jab and Closing In passing the Jungle; and so on).
- **The expert, dev[0..200), after rulings 9 to 15 (measured; `notes/game2-rules.after-rulings-fights.txt`): lethal left standing at 42% of ordinary turn ends, 14% of elite and 5% of boss.** One enemy standing at 84% / 74% / 97%. So the measure is well past the ruling's 15% for ordinary cases: in about half the turns it ends with one enemy up, the expert could have killed it and spent those cards on the case instead, since a kill that clears the room brings the next wave at once (rule 180). For the maintainer: ruling 9 asks to look again past 15%.
- The search costs little: time a run 1.39 s mean on its thread (1.55 before; load 20-40).
- Rulings 11 to 13 against ruling 10's run, paired by seed (measured): act damage -0.12 [-0.37, 0.14]; elite HP -0.12 [-0.32, 0.07]; nothing else moves. Rulings 11 and 13 barely touch the expert's Act 1 (it never sits at a spend limit of 1, never removes its last Attack, and its relics rarely include the four capped ones); ruling 12 moves Big Sal's case, where the expert's Talk terms rarely meets a dead Sal.

## The lead board (act1-rulings item 18)

Why the cases were almost never met (inferred from the code, then measured):
- **The street cases.** Rule 149 offers a street lead only when the act's pool has no lead left to draw. The pool holds ten texts for five cases (each case has two), and a run draws eight (three on day 2 less an elite, days 3 to 10 less the midpoint and the second elite), so the pool almost never ran dry: street leads came in about one run in five, each one in 1 to 3% of runs, and the expert started each in 0.5 to 2.5% (Rats in the Coal Cellar and A Truck Off Pier Nine never). Walking the beat (rule 111) needs an empty board and no off-duty day, which never happens.
- **Two texts of one case on the board.** The same twins: on 20% of board days (greedy, 200 runs; 71% of runs had such a day) and 19.5% (expert, 60 runs).
- **The School on Cable Street** is the Hard elite (rule 132): never on Regular, and on Hard the expert meets it in 82.5% of runs (measured). Reachable as designed.
- **The Roofs** needs *ragman_warned*, which only Sorkin's runner filling his meter sets. Since encounter v2 made the runner a person you can stop, the expert stops him or out-reads him every time (Sorkin's Vault 85.5%, the Ledger Cage 14%, the Roofs 0.5%); mid and the newcomer meet the Roofs in 1.5% of runs. It is the price of losing the race, which strong players do not lose. Named for the maintainer, not changed: the fix would be content (a second way to warn the Ragman, or a race that can be lost), and making it likelier moves the Ledger Cage's share instead.
- **Closing Time at the Anchor** is one route of the split follow-up "Her Employer's Letter"; the expert always takes the house route (0%), the newcomer the docks in 17% of runs.

The fix, at the cause (rule 149, `core/src/run/leads.ts drawLead`): a pool lead drawn whose case is already on the board is not offered, and the day's lead is a street lead in its place (the street draw already existed for an empty pool; each lead goes by its own keyed roll, rule 129). One rule answers both halves: no board shows a case twice, and the twins' repeats become the act's street days. Rule 149 reworded; the wiki's `day-two` example now shows it (seed 2's third lead was the wine cellar's other text; it is the Coal Cellar's street lead), and teaches rule 149. The hand run's rule 122 check ("A Wedding Band is gone: its case is already closed") can no longer happen in a run, since two texts of one case never share the board; it went from the recorder and the hand-run test, and rule 122's narration stays covered by the constructed boards in `board-truth.test.ts`, `calendar.test.ts` and `verify-4a/run.test.ts`. Test: `sim/test/lead-board.test.ts`, over 40 greedy runs, no board holds two leads to one case and most runs are offered a street lead; both fail on the old draw (measured).

Before and after (measured, expert dev[0..200) unless named; share of runs):

| | before | after |
|---|---|---|
| board days with one case twice (greedy, 200 runs) | 20.0% (71% of runs) | 0% |
| runs offered a street lead (greedy / expert 60 runs) | 16.5% / 23% | 82% / 80% |
| each street lead on the board | 1-3% | 10-20.5% |
| started: Two Drunks / the Ragman's Cart / the Paddy Wagon / Dips / Coffee / Shell Game / Coal Cellar / Truck | 1 / 2 / 0.5 / 2.5 / 0.5 / 1.5 / 0 / 0 | 19 / 9.5 / 7.5 / 6 / 5.5 / 5 / 1.5 / 0.5 |
| started, the newcomer (after only) | | 16 / 4.5 / 13.5 / 5 / 11 / 12 / 11.5 / 11.5 |
| started: wine cellar / Ninth Street / Sorkin / Water Tower / Tar Street | 60 / 87.5 / 86 / 61 / 8.5 | 50.5 / 79 / 81.5 / 57.5 / 5.5 |
| the Ledger Cage / Sorkin's Vault / the Roofs | 14 / 85.5 / 0.5 | 18.5 / 81.5 / 0 |
| the School on Cable Street (Hard) | 82.5 | 82 |
| Hard: each street lead on the board | 0-1% started | 4.5-9.5% on the board, 1-2.5% started |

The expert offered A Truck Off Pier Nine (13.5% of runs) takes it in 0.5%: a case with no enemies and cold water, a choice. The pool cases are each met a few points less, as a day that would have repeated one is now a street day.

## The weaker presets, read after (a check, never the dial)

mid and newcomer, dev[0..200), at the merge head 00d80bf4 (a `git archive` copy in the scratchpad with its own links) against the branch after every change here, paired by seed (measured):

| | mid: merge head | mid: now | newcomer: merge head | newcomer: now |
|---|---|---|---|---|
| won | 160 (80%) | 175 (87.5%) | 93 (46.5%) | 166 (83%) |
| act damage | 71.7 | 67.0 (-4.7 [-7.9, -1.5]) | 91.8 | 87.9 (-3.9 [-8.6, 0.8]) |
| elite deaths / median turns | 7 / 7 | 6 / 7 | 94 / 34 | 16 / 10 |
| boss deaths | 32 of 192 | 19 of 194 | 13 of 106 | 18 of 184 |
| ordinary HP a fight (paired) | 2.66 | 1.83 (-0.91 [-1.19, -0.63]) | 2.33 | 1.68 (-0.55 [-0.80, -0.30]) |

- **The merge head had broken the newcomer at Big Sal** (inferred from the table and the case rows): 94 elite deaths in 267 elite fights, a median elite fight of 34 turns. Its rush term priced Sal's Defeat step while T2 would not talk terms (core2-check's players' item 1), and the merged newcomer table sends it to Big Sal. After ruling 12 ("Talk terms, or put Sal down") and the `caseTurnsLeft` fix, killing Sal is progress the leaf sees: 16 elite deaths, a median of 10 turns, survival 46.5% -> 83%. That is a players' defect the rules change happened to route around; the players' step still has to teach T2 to talk terms.
- Skill still pays in the right order (expert 100% and 36.5 act damage; mid 87.5% and 67.0; newcomer 83% and 87.9), and the bosses now kill the weaker presets (mid 19, newcomer 18 boss deaths), as core2's B1 boss changes (the Ledger Cage at 140 HP, Count It Twice 7 twice) made them harder for everyone (the expert pays 15.3 HP there).
- These are inside the act1-rulings' "read after" check: the newcomer at 83% is under its 70 to 90% band's top and inside it.

## Checks on the final code, and what is open

- Gates (measured, load 5-10): `pnpm typecheck` clean; `pnpm test --maxWorkers=4` 162 files, 2,912 passed, 1 expected to fail (bots-check's D1 pin; the six stalemate marks are gone), 89 s; `pnpm lint` 20 passed; `pnpm wiki:check` all 8 ok (184 rules, 166 covered, 56 examples, manual 11,768 words); `pnpm client:build` ok; client unit tests 165 passed.
- Rule 129's probe, `YARD_PROBE_SEEDS=60`: 0 moved, 0 unmapped, 0 drift (2,934 shuffle, 1,041 pick, 8,411 pool-draw, 839 index, 25,766 below rolls compared).
- Hidden-information twins: 20 greedy runs (2,683 seed, 1,888 unseen-order twins) and 300 sampled encounters (4,966 seed, 3,385 unseen-order, 22 hidden-pick twins): 0 differences. (At 100 encounters the run found no hidden-pick twin to check, so the test's own count failed; 300 finds 22.)
- Fire census (`pnpm sim:coverage --workers 4`, 210 s): 0 problems, 0 stalemates, T2 500 of 500 won, every case started, every lead offered.
- Nothing new needs a picture: Stanley is a Pickpocket under a cast name (encounter v2 7), and every street case has its scene in the art catalog, so `art-topup-2.md` gets no line.

For the maintainer:
1. Ruling 9's measure is past its 15% for ordinary cases (42% of turn ends leave a last enemy the hand could kill; elite 14%, boss 5%).
2. Ruling 10 was built as written (any symbol a later step takes is held), and it shortens ordinary fights by 0.28 turns and 0.38 HP and opens a line: pre-load later steps, then fill the step whose on-fill brings enemies on the turn the held symbols close the case (traced in the Jungle). The narrow form (hold only while the open beat takes no symbols) would keep the boss gain without it. Both elites keep 15% of turns that lose a spend, since each has its Defeat in its last beat.
3. The Roofs stays at 0 to 1.5% of runs for every preset: only losing Sorkin's runner race warns the Ragman, and since the runner became a person you can stop, players stop him. A second way to warn the Ragman is content, not done here.
4. The Anchor is the docks route the expert never takes (the newcomer 17%).

For the players' step (named, not done): T2 still does not talk terms when it can (it now kills Sal instead, which the two-way step lets pass); the leaf's `heldProgress` 0.25 is a modelling choice bracketed by tests, to refit; `fillArrivals` does not price the `call` op; `caseHp` reads the first wave only and has D2's sign; the expert's run policy predates encounter v2 (README: refit after any case change), and D1 and D4 stand; the newcomer's table was refit on v2's case data by its own command, so its calibration against the model players needs re-reading.
