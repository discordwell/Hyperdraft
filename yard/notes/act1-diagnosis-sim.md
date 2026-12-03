# Act 1 diagnosed by measurement (2026-12-03)

This report says what is wrong with Act 1 (Regular) and what to change, so the maintainer can rule before the changes are made and before Acts 2 and 3 are built on it. Nothing under `yard/packages` was changed: every what-if below is a tuning, content or bot-weight override passed to the sim. Progress, raw tables and the measuring tool are in `act1-diagnosis-sim.notes.md`.

Labels: **measured** is read off runs made here; **inferred** is reasoning from them; **guess** is neither. Seeds: the dev pool for search and probes, the confirm pool for the findings the proposals rely on, the frozen pool never. Every comparison pairs runs by seed. Intervals are 95%.

## The answer in one page

- **The newcomer is N4** (section 1): T2 at fallible epsilon 4 in fights, with a run policy that Studies about twice a run instead of four times and Rests only when badly hurt. It matches the 14 model newcomers' HP at every case kind within about one standard error and their survival (86%; N4 85.5% on dev, 91% on confirm). The fight dial alone matches nothing: the players fight about as well as T2 at epsilon 3 to 6 but spend their days differently.
- **Act 1's totals are near the targets; its shape is not** (sections 2-4). N4 survives 85-91% (target about 80%), T2 98-99.5%. But nearly all the newcomer's risk is one fight: Big Sal's Back Office kills 11% of N4's runs in a 12-turn damage race that Heat turns lethal. Twelve Dollars kills 3%. The boss kills about 2% and costs 8 HP, because "Read the debts" (turn 3-4) leaves the Ragman attacking one turn in three. Normal cases kill no one and cost 0.5-1 HP, less than the 5 HP each case heals, so every normal case is a net heal.
- **Skill in Act 1 is one habit: Study** (sections 2, 7). N4 told to Study on every off-duty day survives 99-100% (dev +15.3 ±5.8, confirm +9.0 ±4.0 points), T2's level. Every alternative day (Rest, Fence, another lead) costs T2 24-37 HP of damage over the act and costs a weak fighter 43-63 points of survival. Halving Study, capping off-duty days at two, halving relic prices and reshaping the fights each leave the habit worth 7-17 points. Fight skill from epsilon 0 to 3 buys nothing measurable once the deck is upgraded.
- **Health does not persist in practice** (sections 2, 3). The 75% boss heal cuts the newcomer's 8.5 HP deficit after the boss fight to 2.0 HP entering Act 2, and normal cases refill any deficit inside the act. Skill can pay over a run only through each act's survival unless the heals change.
- **Fixes that measured well**: Big Sal at 36 HP with Shakedown 12 and a 2-symbol door (N4 11-12 -> 7 turns, deaths 7-11% -> 1.5-4% on the two pools), the Peacoat at 42 HP (N4 7 -> 6 turns), and a Ragman who attacks every turn after Read the debts at 150 HP (N4 boss 9 -> 30-37 HP over 10 turns). Together on the confirm pool they keep N4's survival (90-95%) while moving its risk to the boss, and make T2 pay 10-11 HP at each elite and 18-24 at the boss.
- **Archetypes** (section 5): lips (Grifter) is now the weakest at every skill (N4 77%, boot 89.5%), because its cards deal little damage on Defeat steps, not because the act lacks lips steps (lips is the most-asked symbol).
- **Most card verdicts are about the bots** (section 6): T2 never plays most Habits (its leaf gives a Habit in play no value), and the run scorer almost never takes 20 of the 100 reward cards, most of them Legwork, some of which the players took often.
- **Reeling is too light, and no chance can fix it** (section 8): a miss costs about a Jab, but the bots skip Attacks while Reeling, so a Reeling turn costs 3-4 enemy HP at any chance. Only "every Attack misses while Reeling" would pass Fork 3's bar of 6, and it needs a knob.

## Ranked proposals

Ranked by how much of Act 1 each one fixes and how much of Acts 2 and 3 depends on it. Each gives the probe behind it (paired seeds), its expected effect at N4 / f10 / T2, and its risk. "Override" is the exact sim flag, so each probe can be rerun with `pnpm sim:ab --a "<base>" --b "<base> <override>"`.

**1. Move the act's risk from Big Sal to the boss** (three content changes, measured together on the confirm pool).
- Changes and overrides:
  - The Ragman attacks every turn after Read the debts, at 150 HP: `enemies.ragman.hp=150`; Hooked Pole 10 -> 18 (P2) or 14 (P1) (`enemies.ragman.pattern.actions.1.effect.0.amount`); Foreclose hits at least once, at 6 (`...actions.2.effect.0.times.base=1`, `...actions.2.effect.0.amount=6`); Count It Twice deals 6 twice and keeps its Grit (`...actions.4.effect=[{"op":"attack","amount":6,"times":2},{"op":"applyStatus","status":"grit","stacks":1,"target":{"sel":"self"}}]`).
  - Big Sal shorter but no gentler a turn: `enemies.big_sal.hp=36`, Shakedown 8 -> 12 (`enemies.big_sal.pattern.actions.0.effect.0.amount=12`), "Past the door" 3 -> 2 symbols (`cases.big_sals_back_office.steps.0.goals.0.count=2`).
  - The Peacoat at 42 HP (`enemies.peacoat.hp=42`).
- Probe: dev[0..150) one fight at a time (section 4), then all three as P2 and P1 on confirm[0..200), paired with each skill's base.
- Expected effect (measured, P2): N4 survival unchanged (-1.0 ±4.6, 90%); Big Sal 11 -> 7 turns, deaths 7% -> 1.5%; Twelve Dollars 7 -> 6 turns; boss 9 -> 37 HP over 10 turns, deaths 0 -> 7.7%. T2 unchanged in survival, but it now pays 10-11 HP at each elite and 24 at the boss (today 10 / 11 / 6). f10 -22.5 ±6.6, nearly all at the boss. P1 (Hooked Pole 14): N4 +4.0 ±4.1 (95%), boss 30 HP and 2.6% deaths; f10 -14.0 ±6.2.
- Risk: a weak fighter's run is decided at the boss (f10 dies there in 20-29% of runs); a person who fights worse than the model players would feel it most, so P1 is the cautious step. Big Sal stays one turn over the elite band for N4 (7). The bible puts 13% of newcomer deaths at the boss; P2 gives 7.7%.

**2. Rule on Study: one or two Studies decide a newcomer's Act 1, and no economy knob tried changes that.**
- Probe (section 7): N4 Studying every off day +15.3 ±5.8 (dev), +9.0 ±4.0 (confirm, 200 of 200). Any other use of the day costs T2 24-37 HP of act damage and f10 43-63 points. Study at 1 upgrade (`--content economy.studyUpgrades=1`): the habit gap stays (+16.0 ±6.2). Two off-duty days an act (`--content economy.offDutyPerAct=2`, a stand-in for a Study cap): N4 Studying both days still wins 150 of 150 against 124 (+17.3 ±6.1). Fence relics at half price: no gain over the full-price Fence.
- Reading (inferred): Study is an always-pick because the act's one danger, Big Sal, is a damage race a starter deck loses slowly and an upgraded deck wins; four upgrades are enough. Under proposal 1's package the habit is still worth +7.5 ±4.4 to N4 on confirm (180 -> 195 of 200; +9.0 without the package), so spreading the danger does not end it either (measured).
- Change (guess, not probed): cut what an upgrade adds in Act 1, or give Study a cost (gold, or a lead left to go cold), and give Rest a reason to exist (proposal 3). A Study cap, a halved Study and the package each leave the habit worth 7-17 points (measured above). Or accept it: if knowing to Study is the act's lesson, the newcomer target should be read as "a newcomer who has not learned it", and Act 1 is about 99% for anyone who has.
- Risk: every fight here was measured against T2's 8 upgrades and N4's 3-4; any change to Study moves every number in this report, so rule on it before retuning more fights.

**3. Make normal cases cost something, then lower the case heal.**
- Probe: normal cases cost 0.5 / 0.9 / 1.1 HP (T2 / N4 / f10) and heal 5 (section 3). Heal 2 (`--content economy.healAfterCase.regular=2`): HP as the boss starts -5.6 to -9.3 at every skill, f10 wins -6.0 ±5.6, and the run scorer then skips the second elite (a bot rule: no elite under 91% HP). Defeat-only last steps (J3) raise the Water Tower's cost for N4 from 0.7 to 7.7 HP and leave T2's at 0.5: the kind of change that makes careless play pay.
- Change: retune normal cases toward the bible's 3-8% (2-5.6 HP) for a newcomer, by asking for kills where a step now reads "Defeat all, or N symbols", then lower the case heal to 3 (Hard's).
- Expected effect (inferred): health starts to persist inside the act, Rest becomes a real choice (proposal 2), and the newcomer reaches the elites below full HP.
- Risk: broad content work; the heal change alone only lowers everyone's HP (measured).

**4. Rebuild the midpoint (the Jungle under the Viaduct) and the Water Tower.**
- Probe: three single changes fail to make the midpoint cost anything (Buzzards that do not flee; a Yard Bull at the start; a Defeat-only last step): 0-0.9 HP and median 2 turns at every skill, because "Not a bull" sends every Buzzard away. The Water Tower closes in one turn 39-41% of the time under T2 with every change tried.
- Change: content, not a number: the midpoint needs an enemy that stays and arrives before turn 2, and the Water Tower's symbols must not fit in one turn's two spends (6 symbols across three steps today).
- Risk: none to the balance; it is the act's story beat and today it is free (players' X3).

**5. Fix two bot blind spots before ruling on cards.**
- Probe: T2 plays 0-11% of the Habits it draws (Bad Temper, Back Alley Rules, Master Plan, Con Artist, Night Shift, Old Partner never); the fallible N4 plays the same Habits 30-60% of the time, so the leaf rates them just below the best plan (section 6). The run scorer takes 20 reward cards at 5% or less at every skill, most of them Legwork (scry and window cards); the players took Deduce, Jimmy and Night Owl often.
- Change (sim, not content): give the leaf a value for a Habit in play (its passives over the turns left), and refit the scorer's card terms to lookahead labels for the never-taken cards.
- Risk: none to the game; until then every Habit and scry card verdict below is partly the bot's.

**6. Reeling: add a size knob and measure "every Attack misses while Reeling".** No chance passes Fork 3's bar (section 8). Expected (inferred): 6-8 enemy HP a Reeling turn before the bot adapts. Risk: drinking past 2 gets rarer still (bill turns are 1-3% of turns today).

**7. Lips (Grifter) needs damage on Defeat steps.** N4 77% against boot 89.5%; it fills symbol steps as fast as any deck and loses on kills (section 5). Change (guess): a common Grifter Attack, or make an existing status payoff deal damage. Risk: lips is the most-asked symbol, so a stronger lips deck also closes cases faster.

**8. Cards and relics** (after proposal 5's bot fixes; measured unless marked).
- Dead in Act 1 at both skills, and harmful to the newcomer: Eyes Open, Deduce, Canvass, Peephole, Second Opinion, Off the Books, Black Coffee, Crowd Control; near zero at T2 and unmeasured at N4: Stack the Deck, Follow the Trail, Lucky Break, Elementary, Shoe Leather, Walk It Off, Sacramental Wine, Inside Job, Paper Trail, Stakeout, Dragnet, Leap of Logic. Change or move them (guess: the scry and window cards may earn their place in Act 2's longer symbol cases; nothing here tests that).
- Black Coffee resets Drunk, which matters on 1-3% of turns under the bill: it needs another job.
- No always-pick needs a nerf: none costs T2 HP when forced out. Double Cross is the newcomer's best card (+15.8 ±8.6 forced out); watch it, do not cut it.
- Relics: none is measurably too strong or harmful at this sample (10-28 seeds each). Check Rosa's Tab: its holders died twice as often (10.1% against 5.0%, 27 seeds), probably through the leaf's lighter bill term rather than the relic.

## 1. Who is the first-timer

**The newcomer is N4: T2 with the fallible dial at 4 in fights, and a run policy that Studies and Rests less** (`--bot t2 --fallible 4 --run study=7.5 --run rest=20`; measured). No setting of the fight dial alone matches the players. They fight about as well as T2 at epsilon 3 to 6, but they go off duty half as often as the fitted run scorer and Study once a run where it Studies four times, and the Study habit decides Act 1 (section 7).

How the match was made (measured). The 14 counted pilot runs were parsed from their logs (`playtests/pilot-1/*/log.jsonl`; HP before each action, "Case closed on turn N", "You heal N, to M"), giving HP lost and turns per encounter, deaths and where, cards taken and off-duty choices. Each candidate then played **the players' own four seeds (101 to 104) with 15 fallible salts each**, so cold opens, offers and boss case match, and the dev pool for volume.

| Who | Won | HP lost a case: normal / Big Sal / Twelve Dollars / boss | Median turns: normal / Big Sal / Twelve / boss | Study / Fence / Rest a run |
|---|---|---|---|---|
| Players (14 runs, 4 seeds) | 86% (12/14; 13/14 without sonnet-2's H1 lock, which the bill removed) | 0.9 ±0.2 / 24.6 ±4.8 / 20.8 ±6.8 / 8.0 ±2.3 | 3 / 7 / 7 / 9.5 | 1.0 / 0.8 / 0.5 |
| N4, players' seeds (60 runs) | 92% | 0.8 / 23.8 / 24.1 / 6.4 | 3 / 9 / 7 / 8 | 1.8 / 0.9 / 0.6 (dev) |
| NRP at fallible 3 / 5 / 6, players' seeds | 95% / 92% / 85% | 0.7-1.2 / 21.1-30.2 / 18.9-29.6 / 6.4-8.6 | 3 / 8.5-10 / 6-7 / 8-9 | |
| f10 (fitted policy), players' seeds | 87% | 1.1 / 17.9 / 32.3 / 13.9 | 2 / 7 / 8 / 12 | 3.7 / 0 / 0.2 |
| T2, players' seeds (4 runs) | 4/4 | 0.2 / 5.0 / 6.8 / 4.0 | 2 / 5.5 / 6 / 8 | 3.9 / 0 / 0.1 |
| N4, dev[0..200) | 85.5% | 0.9 / 33.1 / 23.2 / 8.3 | 3 / 12 / 7 / 8 | 1.8 / 0.9 / 0.6 |

**How good the match is** (inferred from the above). On the four HP numbers and the win rate N4 is within one player standard error on all five (sum of squared z 1.4, against 3.0 at fallible 3 and 5.4 at fallible 6). It misses in three places: the bots take 9 to 12 turns at Big Sal where the players took 7 (the players kill him faster for the same HP); the players followed more leads (9.1 encounters a run against 7.7) and so reached the boss with more case heals (67 HP against 62); and the card scorer is the bot's, not the players' (the players took Deduce, Jimmy, Night Owl and Bluff, which the scorer takes 0 to 12% of the time). The players are 14 runs on 4 seeds, so their survival is known to about ±15 points; this calibration fixes a skill, not a number to tune to. Greedy, the old proxy, matches the players' HP (23.7 / 25.5 / 10.0) but with the fitted scorer's four Studies and 95% wins.

## 2. What skill buys in Act 1

Paired on dev[0..200) (measured):

| T2 minus | Won (points) | HP as the boss starts | HP after the boss fight | HP after the boss heal (into Act 2) |
|---|---|---|---|---|
| N4 | +12.5 ±5.0 | +6.1 ±1.4 | +8.5 ±1.6 | +2.0 ±0.4 |
| f10 | +7.0 ±3.8 | +11.2 ±1.8 | +17.8 ±2.1 | +4.3 ±0.5 |
| greedy | +4.0 ±2.7 | +9.5 ±1.6 | +13.3 ±1.9 | +3.2 ±0.5 |

Levels: T2 wins 97.7% (300 runs), f3 97.7%, greedy 95.0%, f10 89.3%, N4 85.5%, f20 69.7%, f30 63.0%.

**Almost all of the newcomer's gap is one habit.** N4 forced to Study on every off-duty day wins 99.3% of dev[0..150) (+15.3 ±5.8 points) and 200 of 200 on confirm[0..200) (+9.0 ±4.0), as often as T2, with Big Sal deaths 20 to 0 (measured). Part of it is routing (Studying early lets Big Sal's lead go cold in about 40% of runs); in the Big Sal fights it does play, the Studied deck loses 8 HP where N4 loses 30 (section 7). Fight skill from epsilon 0 to 3 costs nothing measurable once the deck is upgraded (T2 and f3 both 97.7%).

**What end-of-act gap would make skill pay over a run, and how far Act 1 is from it** (inferred from measured parts). HP does not carry skill from one act to the next today, for two reasons:
- The boss heal (75% of missing) cuts any gap to a quarter: N4 leaves the boss fight 8.5 HP behind T2 and enters Act 2 2.0 HP behind.
- Inside the act, every normal case is a net heal at every skill: it costs 0.5 (T2) to 2.0 (f30) HP and heals 5, so HP after a normal case's heal is 1.4 to 2.7 above HP going in (section 3).

How much HP is worth: in Act 1, the share of runs that die later in the act after winning their first elite is 3.0% at 60-69 HP, 6.5% at 40-49 and about 9% at 20-39 (pooled fallible and N-policy runs, so skill confounds it; inferred). A deficit that doubles later-death risk is about 20 HP. To carry 20 HP into Act 2 through a 75% heal takes an 80 HP gap after the boss fight, which cannot happen; through Hard's 50% heal, 40. So if health persisting is to make skill pay, the heals have to change, not the fights. Without that, skill pays over a run only through each act's survival: for a newcomer at about 80/57/55% and an expert at 75% or better, the expert needs about 95% in Act 1 and 88-90% in Acts 2 and 3. Act 1 today gives 85.5% against 97.7%: the size of the gap (12 points) is near the 15 the targets imply, the newcomer is about 5 points above 80% (within the players' own uncertainty), but the gap comes from the Study habit rather than from play.

## 3. Attrition

Per case at three skills (measured; dev, T2 300 runs, N4 200, f10 300). Bible targets for normal cases: 3-8% median HP lost (2-5.6 HP), 3 turns, 0.25% deaths each.

| case | played (T2/N4/f10) | HP lost T2 / N4 / f10 | P90 N4 | median turns T2 / N4 / f10 | closed in 1 turn T2 / N4 | deaths T2 / N4 / f10 |
|---|---|---|---|---|---|---|
| big_sals_back_office | 210/199/197 | 7.9 / 33.1 / 24.8 | 70 | 7 / 12 / 9 | 0% / 0% | 1 / 22 / 9 |
| twelve_dollars_and_a_watch | 299/137/258 | 12.1 / 23.2 / 29.9 | 43 | 6 / 7 / 8 | 0% / 0% | 0 / 4 / 18 |
| sorkins_vault | 65/22/58 | 8.0 / 9.0 / 15.6 | 14 | 8 / 8 / 11 | 0% / 0% | 2 / 1 / 1 |
| the_ledger_cage | 231/151/198 | 6.5 / 8.2 / 11.8 | 18 | 8 / 8 / 10 | 0% / 0% | 4 / 2 / 4 |
| night_court | 106/67/106 | 2.0 / 2.6 / 1.8 | 4 | 2 / 2 / 3 | 0% / 0% | 0 / 0 / 0 |
| fulton_street_at_dawn | 99/67/99 | 1.3 / 1.9 / 4.0 | 4 | 4 / 4 / 4 | 0% / 0% | 0 / 0 / 0 |
| smoke_over_tar_street | 151/154/145 | 0.7 / 1.5 / 1.7 | 4 | 2 / 3 / 3 | 4% / 3% | 0 / 0 / 0 |
| wine_cellar | 187/113/172 | 0.6 / 1.0 / 1.3 | 4 | 2 / 2 / 3 | 8% / 12% | 0 / 0 / 0 |
| somebodys_been_in_her_room | 95/66/95 | 0.5 / 0.8 / 1.9 | 5 | 3 / 3 / 3 | 15% / 14% | 0 / 0 / 0 |
| chalk_on_the_water_tower | 192/129/181 | 0.2 / 0.7 / 0.6 | 4 | 2 / 2 / 2 | 38% / 25% | 0 / 0 / 0 |
| ninth_street_shakedown | 213/159/205 | 0.6 / 0.7 / 1.2 | 3 | 2 / 3 / 3 | 4% / 2% | 0 / 0 / 0 |
| sorkin_writes_everything_down | 68/23/77 | 0.2 / 0.5 / 0.6 | 1 | 2 / 2 / 3 | 12% / 17% | 0 / 0 / 0 |
| ashworth_study | 38/14/34 | 0.3 / 0.3 / 1.2 | 0 | 2 / 3 / 3 | 5% / 0% | 0 / 0 / 0 |
| closing_time_at_the_anchor | 81/30/85 | 0.0 / 0.1 / 0.3 | 0 | 3 / 3 / 3 | 1% / 0% | 0 / 0 / 0 |
| the_gray_homburg | 42/4/42 | 0.3 / 0.0 / 0.7 | 0 | 2 / 1.5 / 2 | 10% / 50% | 0 / 0 / 0 |
| the_jungle_under_the_viaduct | 299/177/282 | -0.1 / -0.2 / 0.1 | 0 | 2 / 2 / 2 | 24% / 31% | 0 / 0 / 0 |

- **Normal cases are too easy to matter at any skill** (measured). They cost 0.5 (T2), 0.9 (N4), 1.1 (f10), 2.0 (f30) HP a case, 3 to 10 times under the band, and the +5 case heal makes each a net heal. Careless play does not pay either: f30 (deaths 37% of runs) still loses only 2.0 HP a normal case. No normal case killed anyone in 4,150 played across T2, N4 and f10.
- **Non-events** (under 1 HP for everyone, median 2 turns or less): the Jungle under the Viaduct (the midpoint: about 0 HP, slightly negative where a relic heals inside the fight, 24-31% closed in one turn), Chalk on the Water Tower (25-38% in one turn), Sorkin Writes Everything Down, the Gray Homburg. Nearly so (under 1.2 HP, 3 turns): Closing Time at the Anchor, the Ashworth Study, Ninth Street, Somebody's Been in Her Room, the wine cellar.
- **The only normal cases that reliably cost HP** are the cold opens Night Court (1.8-2.6) and Fulton Street at Dawn (1.3-4.0), and Smoke Over Tar Street (0.7-1.7, the Fire).
- **Spikes**: Big Sal's Back Office (N4 33.1 HP, P90 70 = a death; 11% of N4's Big Sal fights kill) and Twelve Dollars and a Watch (N4 23.2, P90 43). These two fights are the act.
- Probes that did not fix the free cases (measured): Buzzards that do not flee, or a Yard Bull added at the start, leave the Jungle at 0-0.9 HP and 2 turns; the Water Tower's last step at 4 symbols leaves one-turn closes at 40%; Heat 2 turns earlier leaves normal cases unchanged (they close before turn 3). Both last steps read "Defeat all, or N symbols", so two spends close them without a fight. J3 below makes them Defeat-only.

## 4. The elites and the boss

Bands (bible part 1 section 3.3, Act 1, newcomer): elites 5-6 turns, 20-30% median HP lost (14-21 HP), 3% deaths; boss 8-10 turns, 35-45% (24-31 HP), 13% deaths.

By forced deck and skill, dev[0..200) (measured; HP lost / median turns / deaths):

| Deck | Skill | Won | Big Sal | Twelve Dollars | Boss |
|---|---|---|---|---|---|
| boot | N4 | 89.5% | 29.8 / 11 / 8% | 21.0 / 6 / 5% | 7.7 / 8 / 0% |
| boot | f10 | 96.0% | 18.9 / 8 / 0% | 25.4 / 7 / 3% | 10.8 / 9 / 1% |
| boot | T2 | 100.0% | 4.6 / 6 / 0% | 10.7 / 5.5 / 0% | 4.5 / 7 / 0% |
| key | N4 | 83.0% | 31.9 / 12 / 12% | 23.9 / 7 / 5% | 8.4 / 9 / 2% |
| key | f10 | 92.0% | 20.8 / 9 / 1% | 32.7 / 8 / 6% | 13.1 / 11 / 2% |
| key | T2 | 100.0% | 5.8 / 6 / 0% | 10.8 / 6 / 0% | 4.1 / 8 / 0% |
| lens | N4 | 85.5% | 34.8 / 12 / 10% | 27.7 / 7 / 5% | 11.1 / 9 / 2% |
| lens | f10 | 89.0% | 22.2 / 8 / 0% | 32.2 / 8 / 7% | 17.5 / 11 / 5% |
| lens | T2 | 99.0% | 5.0 / 6 / 0% | 11.4 / 6 / 0% | 6.2 / 8 / 1% |
| book | N4 | 83.5% | 34.2 / 12 / 12% | 28.9 / 8 / 7% | 10.6 / 10 / 0% |
| book | f10 | 89.0% | 22.9 / 9 / 0% | 34.4 / 9 / 7% | 17.7 / 12 / 6% |
| book | T2 | 99.0% | 4.9 / 6 / 0% | 11.3 / 6 / 0% | 5.4 / 8 / 1% |
| lips | N4 | 77.0% | 34.7 / 12 / 12% | 30.8 / 7 / 10% | 12.4 / 9 / 5% |
| lips | f10 | 85.0% | 28.4 / 9 / 7% | 32.9 / 8 / 6% | 13.7 / 11 / 4% |
| lips | T2 | 99.0% | 10.8 / 7 / 1% | 12.6 / 6 / 0% | 6.3 / 8 / 1% |

**Why each kills** (measured, from damage by enemy and intent and the turn each step filled):
- **Big Sal's Back Office kills by length.** "Defeat Big Sal" takes N4 8.2 turns after "Past the door" (3 lips or key) takes 2; 91% of N4's fights reach Heat on turn 7, and deaths come at median turn 16-18, when Heat's Grit and Count the Money's have grown Shakedown (45 of the dying fight's ~70 HP; the Goons 17-22). It is a damage race the starter-sized deck loses slowly. Every deck at N4 takes 11-12 turns and loses 8-12% of fights; symbol steps take 1.4-1.6 turns for every deck, so it is not symbol demand.
- **Twelve Dollars and a Watch kills through one intent:** the Peacoat's Two Swings (7 twice, plus Grit) is 20 of N4's 23 HP and 61-64 HP of each dying fight, deaths at median turn 10-12 (past Heat). Lips and book decks die most (7-10%).
- **The boss does not kill.** "Read the debts" fills by turn 3-4, sends the Debtors out and swaps Call in a Debt to Count It Twice (12 Block); Foreclose then hits 0 times. From then on the Ragman attacks one turn in three (Hooked Pole 10): 5-7 of N4's 8 HP. T2's 6 boss deaths in 299 are stalls, not danger: the Ragman left at 1-3 HP for 10+ turns while Stalling and Hooked Pole kill. Inferred: the one-turn leaf will not make the board empty (which starts Stalling past Heat) with two symbol steps still to fill. Making him hit every turn (B2) cut them from 2 to 0 on dev[0..150); on confirm P2 left T2 at 1 boss death, as before.

**Probes, dev[0..150), paired per skill** (measured; HP lost mean (median) / median turns / deaths of fights played). Base rows are the full dev bases.

| Big Sal | N4 | T2 | f10 |
|---|---|---|---|
| today (56 HP, Shakedown 8, Past the door 3) | 33.1 (28) / 12 / 22 of 199 | 7.9 (5) / 7 / 1 of 210 | 24.8 (21) / 9 / 9 of 197 |
| 40 HP | 21.9 (18) / 8 / 1 of 149 | 6.4 (3) / 5 / 0 | 17.8 (13) / 6 / 2 of 95 |
| 40 HP, Call the Boys up to 1, Shakedown 11 | 22.8 (19) / 8 / 1 | 7.9 (7) / 4 / 0 | 17.7 (15) / 6 / 3 |
| 44 HP, Count the Money 5 Block | 22.5 (20) / 9 / 0 | 6.4 (4) / 5 / 0 | 19.3 (14) / 7 / 3 |
| **G3: 36 HP, Shakedown 12, Past the door 2** | **28.7 (25) / 7 / 6 of 149** | **11.5 (9) / 5 / 0** | **21.2 (17) / 6 / 5 of 95** |

| Twelve Dollars | N4 | T2 | f10 |
|---|---|---|---|
| today (Peacoat 52 HP) | 23.2 (19) / 7 / 4 of 137 | 12.1 (10) / 6 / 0 | 29.9 (25) / 8 / 18 of 258 |
| **Peacoat 42 HP** | **17.2 (15) / 6 / 1 of 96** | **9.8 (9) / 5 / 0** | **22.3 (18) / 6 / 3 of 125** |
| Peacoat 42, Two Swings 8 | 21.0 (18.5) / 6 / 3 | 12.5 (12) / 5 / 0 | 26.3 (21) / 7 / 6 |

| Boss (all three cases) | N4 | T2 | f10 |
|---|---|---|---|
| today | 8.3 (7) / 8 / 3 of 174 | 6.8 (4) / 8 / 6 of 299 | 12.7 (11) / 10 / 5 of 273 |
| Foreclose hits at least once | 11.0 (10) / 8 / 2 | 7.4 (6) / 7 / 1 | 15.2 (14) / 10 / 4 |
| Count It Twice hits 6 twice | 12.6 (12) / 8 / 1 | 7.1 (6) / 7 / 0 | 16.9 (15) / 9 / 3 |
| Debtors stay after Read the debts | 9.8 (9) / 9 / 0 | 6.2 (5) / 7 / 1 | 15.7 (12) / 11 / 5 |
| Hooked Pole 14 | 14.8 (13) / 8 / 1 | 9.8 (9) / 7 / 1 | 20.7 (18) / 10 / 4 |
| B2: Hooked Pole 14, Foreclose 6 at least once, Count It Twice 6 twice | 19.2 (18) / 8 / 3 | 13.4 (13) / 7 / 0 | 24.9 (24) / 10 / 6 |
| B2 + Ragman 130 HP | 23.2 (22) / 9 / 2 of 141 | 16.7 (15.5) / 8 / 1 | 30.9 (30.5) / 10 / 18 of 138 |
| **B2 + Ragman 150 HP** | **27.0 (26) / 10 / 4 of 141** | **19.7 (18.5) / 9 / 2** | **34.6 (33.5) / 11 / 30 of 138** |

**The smallest changes that reach the bands at N4 without making the fight a non-event for T2** (inferred from the probes):
- **Twelve Dollars: the Peacoat at 42 HP.** One number. N4 6 turns, 17 HP (in band), 1% deaths; T2 still loses 10.
- **Big Sal: 36 HP, Shakedown 12, "Past the door" 2 symbols.** N4 12 -> 7 turns (one over the band), 29 HP, deaths 11% -> 4%; T2 loses more than today (11.5 against 7.9). HP 40 alone is the one-number change (8 turns) but takes Big Sal's danger away (deaths under 1%). Getting N4 to 6 turns would take Big Sal near 30 HP (guess); the turns go to his Goons and Count the Money as much as to his HP.
- **The boss: give the Ragman an attack on every turn after Read the debts, and 150 HP.** No single number does it: the largest one-number change (Hooked Pole 14) reaches 15 HP. With B2 + 150 HP N4 loses 27 (in band) over 10 turns (in band) and T2 20, but N4 still rarely dies (3%) because it reaches the boss at about 62 HP; the bible's 13% is not reachable without hurting f10 badly (22% deaths).

**The package on the confirm pool** (measured, confirm[0..200), paired with each skill's base there). P1 = Big Sal G3 + the Peacoat at 42 + B2 + the Ragman at 150. P2 = P1 with Hooked Pole 18. Bases on confirm: N4 182/200 (91%; dev gave 85.5%, so pool to pool moves about 5 points), T2 199/200, f10 183/200.

| | N4 | T2 | f10 |
|---|---|---|---|
| Won, P1 minus base | +4.0 ±4.1 (95%) | +0.5 ±1.0 | -14.0 ±6.2 (77.5%) |
| Won, P2 minus base | -1.0 ±4.6 (90%) | 0.0 | -22.5 ±6.6 (69%) |
| Big Sal (both) | 30.0 -> 27.4 HP, 11 -> 7 turns, deaths 14 -> 3 of 199 | 9.6 -> 11.0, 6 -> 5 | 25.3 -> 19.1, 8 -> 5, deaths 6 -> 3 |
| Twelve Dollars (both) | 23.3 -> 18.3, 7 -> 6, deaths 4 -> 2 | 11.2 -> 10.1, 6 -> 5 | 29.4 -> 22.1, 8 -> 6, deaths 8 -> 3 |
| Boss, P1 | 9.0 -> 30.0 HP, 8 -> 10 turns, deaths 0 -> 5 of 195 | 5.6 -> 18.4, 7.5 -> 9 | 13.2 -> 37.9, 10 -> 11, deaths 3 -> 39 of 194 |
| Boss, P2 | 9.0 -> 37.1, 8 -> 10, deaths 0 -> 15 of 195 (7.7%) | 5.6 -> 23.8, 7.5 -> 9, deaths 1 -> 1 | 13.2 -> 43.7, 10 -> 11, deaths 3 -> 56 (29%) |
| Act damage | P1 +16, P2 +23 | P1 +12.5, P2 +18 | P1 +17, P2 +23 |

So P2 keeps the newcomer's survival where it is (90%) and moves its risk from Big Sal to the boss: elites at 6-7 turns, the boss at 10 turns and 37 HP (above the 24-31 band) with 7.7% deaths (the bible's hazard is 13%), while T2 now pays 10-11 HP at each elite and 24 at the boss. P1 is the gentler choice: N4 to 95%, boss 30 HP and 2.6% deaths. Both cost f10, the weak fighter with the expert's economy, 14-22 points, nearly all at the boss.

## 5. Archetypes

Forced decks, refit scorer, dev[0..200) (measured). Act damage is HP lost over all encounters, a death counting the HP going in.

| Deck | T2 won / act damage | N4 won / act damage | f10 won / act damage |
|---|---|---|---|
| boot | 100% / 20.5 | 89.5% / 54.0 | 96.0% / 49.7 |
| key | 100% / 21.0 | 83.0% / 58.0 | 92.0% / 59.5 |
| book | 99% / 22.3 | 83.5% / 64.9 | 89.0% / 65.2 |
| lens | 99% / 23.4 | 85.5% / 65.6 | 89.0% / 63.4 |
| lips | 99% / 30.0 | 77.0% / 70.3 | 85.0% / 67.7 |
| natural (unforced) | 97.7% / 27.0 | 85.5% / 60.6 | 89.3% / 59.5 |

- **Lips (Grifter) is now the weakest at every skill and boot (Bruiser) the strongest**; lens, last before the scorer refit, is now mid-pack (measured). At N4 the spread is 12.5 points (boot 89.5%, lips 77.0%, n 200 each, so about ±8 per arm); within reach of one another except lips at N4.
- **Why lips is weak: Defeat steps, not the symbol mix** (measured). Act 1 asks for lips more than any symbol (14.1 symbols a run where a step accepts lips, against key 12.0, boot 10.8, book 8.6, lens 8.4), and lips decks fill symbol steps as fast as any deck (1.0-1.6 turns a step). They lose on the Defeat steps: the boss's Defeat step takes N4's lips deck 5.7 turns against boot's 3.4, Big Sal's 9.3 against 8.6, and lips is the only deck that dies at every fight (N4: Big Sal 12%, Twelve 10%, boss 5%).
- **It is the cards more than the bot** (inferred). The forced lips deck takes 29% Attacks (boot 58%): Bluff, Make the Connection, Brass Tacks, Bourbon, Get Under His Skin lead its picks. Grifter's damage engines are Con Artist and The Long Con, both Habits, which T2's leaf cannot value (section 6), but a lips deck is offered them in under a quarter of runs, so the bot's blind spot is a small part of the gap. Every Angle, its Attack payoff, is picked 91% and played.
- Forced decks beat the natural deck under T2 (99-100% against 97.7%; measured): the natural card scorer is the weaker drafter, not the archetypes.

## 6. Cards and relics

Full per-card table (pick rate at three skills, the players' takes, forced in and forced out at T2 and N4) is in the notes file. The forced arms use a property of paired seeds: a `--prefer X` run is identical to its base until the first offer of X the base did not take, and a `--omit X` run until the base first took X, so each arm plays only the seeds where it can differ (offers before the boss; the boss's rare reward comes after the act) and the effect is read there. Effects are HP lost over the act (act damage; negative = the card helps), HP as the boss starts, and wins, each as arm minus base on those seeds.

**What limits these numbers** (inferred). HP as the boss starts is at its ceiling under T2 (68.7 of 70: the case heals top it up), so it cannot show a card; act damage can. A card is offered in 5-40% of runs before the boss, so most arms have 10-100 seeds and intervals of ±3-8 HP: they separate a strong card from a dead one, not a good card from a slightly better one. Wins move for no single card at either skill (T2 wins 98%).

**Always picked** (85% or more at T2, N4 and f10; measured): Crime Scene 100%, Rumor Mill 100%, Cold Feet 97-98%, Haymaker 92-95%, Throw Him Out 90-97%, Bar Brawl 91-92%, Every Angle 90-98%, Double Cross 89-100%.

**Never picked** (5% or less at all three; measured): Ahead of the Story, Black Coffee, Canvass, Con Artist, Deduce, Dragnet, Elementary, Eyes Open, Follow the Trail, Inside Job, Leap of Logic, Lucky Break, Paper Trail, Peephole, Sacramental Wine, Second Opinion, Shoe Leather, Stack the Deck, Stakeout, Walk It Off. Twelve more under 12%: Case Board, Crowd Control, Double Dealing, Jimmy, Loose Lips, Mean Drunk, Mind Palace, Mutual Friend, Night Owl, Off the Books, Pick the Lock, Theory.

**Forced in and forced out** (measured; act damage, arm minus base on the seeds where they differ; negative = the arm took less damage). T2: every card from Absinthe to Mean Drunk alphabetically, and the targeted cards after it (the machine's load forced the cut); N4: the targeted cards (always-picked forced out, never-picked forced in, drinks and the players' favourites both ways), at most 40 seeds an arm. About 230 arms are read at 95%, so a dozen will look significant by chance: trust a pattern, or a card whose two arms agree.

- **No always-pick is needed** (measured). Forced out, none costs T2 HP: Cold Feet -2.5 ±2.2 and Rumor Mill -7.2 ±6.6 (T2 does better without them), Bar Brawl -2.1 ±2.2, Crime Scene -1.8 ±4.4, Haymaker -0.2 ±2.5, Every Angle +1.3 ±3.0, Throw Him Out +1.8 ±2.7, Double Cross +2.7 ±4.3. At N4 only Double Cross costs HP when forced out (+15.8 ±8.6). So the always-picks are the run scorer's, not the cards' (the bot step's lookahead did not want Cold Feet or Rumor Mill either: -7.6 and -3.6 HP); the play finds substitutes. Double Cross is the one the newcomer relies on.
- **The never-picked cards are dead in this act, and they hurt the newcomer** (measured). Forced in, only Jimmy helps T2 (-4.2 ±2.2); Night Owl -5.7 ±6.7, Theory -4.8 ±5.8, Dragnet -3.9 ±5.8 and Pick the Lock -3.4 ±5.4 lean that way; the rest sit within ±3 of zero. N4 loses HP when forced to take Deduce (+11.0 ±6.1), Off the Books (+9.6 ±7.6), Second Opinion (+9.5 ±7.4), Eyes Open (+9.4 ±6.4), Canvass (+8.5 ±7.2), Peephole (+7.0 ±7.0), Black Coffee (+6.7 ±6.0) and Crowd Control (+5.1 ±5.0); Theory is the exception (-9.3 ±8.2). Inferred: in an act whose danger is a damage race, a scry, a Fill or an optional-step card drawn in place of an Attack costs HP; T2 has the upgrades to absorb it and N4 does not. So these verdicts are the cards' (for Act 1), except the Habits among them (Ahead of the Story, Con Artist, Case Board, Mind Palace, Double Dealing, Mean Drunk), which cannot be judged until the leaf values a Habit. The players took Deduce in 6 of 14 runs; by this measure it cost them.
- **Rarely taken but good** (measured): Applejack (forced in T2 -6.3 ±2.7, out +4.2 ±3.7), Needle Beer (in T2 -3.9 ±2.8 and N4 -6.6 ±6.2, out N4 +8.3 ±7.5), Fire Escape (in T2 -4.7 ±2.6), Spit on Your Hands (in T2 -4.0 ±3.1 and N4 -5.9 ±6.0; the players took it in 6 runs), Cheap Shot (in -2.7 ±2.0, out +3.9 ±3.0), Jimmy (in T2 -4.2 ±2.2; the players took it in 6 runs). The scorer undervalues these: bot.
- **Taken often, better left** (measured, T2): Get Under His Skin (in +6.2 ±4.4, out -9.1 ±6.2), Make the Connection (out -7.3 ±5.5), Clear Your Head (out -5.4 ±4.3), Dig Up Dirt (in +6.6 ±6.2). Inferred: the leaf values enemy statuses and draws above what they are worth in a damage race, so T2 plays them in place of a blow or a Block; bot more than card. Eyes Open hurts at both skills: card.
- **Drinking cards under the bill**: Applejack and Needle Beer help when forced in (above); Black Coffee (T2 -0.8 ±2.2, N4 +6.7 ±6.0) and Sacramental Wine (T2 +0.6 ±6.1, N4 -6.7 ±7.6) do nothing measurable; Mean Drunk (T2 +3.5 ±4.0, N4 -4.6 ±6.1) is a Habit; Bourbon, Coffee Royale, Rotgut, Bathtub Gin and Absinthe sit inside ±4 at T2 (N4 Coffee Royale forced in +8.2 ±7.7). No drink is an auto-pick: Rotgut is the most taken (75-80%) and forcing it out costs nothing (-0.5 ±4.6).

**Habits are the bot's blind spot, not the cards'** (measured). T2 plays 0% of the Back Alley Rules, Bad Temper, Master Plan, Double Dealing, The Fix Is In, Con Artist, Night Shift, Old Partner, Case Board and Mind Palace it draws, and 4-11% of Filing System, Long Way Round, Train of Thought, Rainy Day Fund and Eureka. N4, the same leaf with the fallible dial, plays Bad Temper 50%, Eureka 60%, Rainy Day Fund 39%, Long Way Round 30% and Filing System 25%: picking among plans within 4 HP-equivalents of the best reaches them, so the leaf prices a Habit just under the best plan and never above it. Every Habit verdict here is therefore the bot's until the leaf values a Habit in play (proposal 5).

**Drinking cards under the bill** (measured, picked when offered T2 / N4 / f10; played when drawn N4): Rotgut 76 / 80 / 75% (51%), Bathtub Gin 76 / 83 / 70%, Needle Beer 60 / 62 / 61%, Absinthe 58 / 52 / 55%, Applejack 31 / 33 / 31%, Bourbon 31 / 32 / 30%, Coffee Royale 20 / 17 / 19%, Dutch Courage 80 / 80 / 82% (71%), Mean Drunk 11 / 9 / 8% (35%), Sacramental Wine 3 / 0 / 4%, Black Coffee 0 / 0 / 0%. Black Coffee and Sacramental Wine are dead to the scorer at every skill; Mean Drunk is a Habit (above).

**Relics cannot be forced with `--prefer`/`--omit` in Act 1** (inferred from the rules and measured runs): elite relics are given, not chosen (rule 96); the boss relic is chosen after the act ends; and T2 never visits the Fence (N4 buys about 0.8 relics in 0.9 visits). So pick rate does not exist for elite relics, and boss relics (Gin Mill among them) cannot be held in Act 1. Instead, elite relics are drawn at random, so runs given relic R at an elite against runs given another there is a randomized comparison. Clustered by seed (the same seed gives the same relic in every arm; 10-28 seeds a relic), HP lost after the grant, minus the slot's mean (measured): Matchbook -5.6 ±2.0, Telephone Slug -3.6 ±2.0, Marked Deck -4.6 ±2.6, Lead Pipe -5.3 ±3.3 and Sleeve Holdout -6.7 ±4.6 clearly help; nothing clearly hurts; the other 36 are inside ±2-7 of zero, which this sample cannot tell from dead. Drinking relics: Bar Tab -3.2 ±3.6, Swizzle Stick -1.1 ±4.7, Iron Liver -0.2 ±2.6, Hip Flask +1.7 ±3.0, Bootlegger's Truck +2.8 ±5.3, Rosa's Tab +3.3 ±4.4, Breath Mints +4.5 ±6.6, Hair of the Dog +5.1 ±6.2. Runs holding Rosa's Tab died 10.1% against 5.0% and were Reeling twice as often (1.13% of turns against 0.60%; 27 seeds), a lead to check: the leaf's lighter bill term with Rosa's Tab (eval.ts, drunk verify finding 9) may make the bot over-drink.

## 7. The economy of the act

Off-duty actions a run (measured): T2 Study 3.9, Rest 0.1, Fence 0.0; f10 3.7 / 0.2 / 0.0; N4 1.8 / 0.6 / 0.9; the players 1.0 / 0.5 / 0.8.

Forcing the other choice, dev[0..150) paired with each base (measured): wins in points / act damage / HP as the boss starts.

| Forced | T2 | N4 | f10 |
|---|---|---|---|
| No Study (the policy picks Rest, Fence or leads) | -2.0 ±3.5 / +37 / -0.2 | -4.0 ±3.1 / +16 / -1.1 | -48.7 ±8.0 / +39 / +4.1 |
| Fence on every off-duty day | -3.3 ±4.3 / +24 / -11 | -4.0 ±7.8 / +2 / -10 | -43.3 ±8.8 / +18 / -13 |
| Rest on every off-duty day | -4.0 ±4.1 / +27 / -13 | -18.0 ±9.1 / +9 / -13 | -63.3 ±8.2 / +21 / -21 |
| Never off duty (9-10 leads) | -4.0 ±4.1 / +34 / -9 | -4.0 ±4.9 / +15 / -9 | -48.0 ±8.4 / +29 / -14 |
| Study on every off-duty day | +0.7 ±2.3 / -4 / +0.2 | **+15.3 ±5.8 / -28 / +4.4** | +3.3 ±3.4 / -5 / +0.8 |
| Study gives 1 upgrade, not 2 (policy unchanged) | +0.7 ±2.3 / +9 / -2.1 | -1.3 ±3.2 / +5 / -2.0 | -14.0 ±6.9 / +12 / -7.2 |

- **There is no real choice: Study is the always-pick at every skill** (measured). Every alternative costs T2 24 to 37 HP of act damage, and costs f10, the weaker fighter, 43 to 63 points of survival. The Fence buys T2 about half a card a visit and never a relic (relics cost 150-300 against about 200 gold); Rest heals a player who is almost never hurt, because normal cases heal more than they cost.
- **The newcomer's Act 1 is decided here** (measured): N4 Studying every off day reaches 99.3%, T2's level.
- Halving Study alone (1 upgrade) does not make the Fence a rival: four upgrades are worth about 9 HP of act damage to T2, while four Fence days instead of four Studies cost it 24 (inferred: the gap shrinks to about 15, still Study's).
- **Halving Study does not narrow the habit gap either** (measured): at 1 upgrade a Study, N4 Studying every off day still wins +16.0 ±6.2 over N4 (124 -> 148 of 150). Part of that gain is routing: Studying on the early days leaves Big Sal's lead to go cold in about 40% of runs (played 84-86 of 150 against 149); in the Big Sal fights it does play, the Studied deck loses 8-11 HP and never dies (N4: 30-35 HP, 11-14% deaths).
- **The Fence does not rival Study even with relics at half price** (measured): forced to the Fence on every off day with relics at 75/125/150, T2 buys 0.9 relics and 1.0 card a run and takes the same act damage as at full price (-0.9 ±3.2), 23 more than Studying.
- Confirm pool (measured): N4 Studying every off day 182 -> 200 of 200 (+9.0 ±4.0), Big Sal deaths 14 -> 0, Twelve 4 -> 0.
- **A cap would not end the habit's grip either** (measured): with two off-duty days an act (`--content economy.offDutyPerAct=2`, which for these policies acts as a Study cap), T2 Studies 1.9 times and still wins 99% (+9.5 act damage); N4 Studying both days wins 150 of 150 against 124 of 150 when it Studies 0.8 times (+17.3 ±6.1). Four upgrades are enough to make Big Sal safe (34 -> 12 HP, deaths 20 -> 0). The act's danger is a starter-deck damage race, so whoever upgrades early wins it, at any cap.

- **Spreading the danger does not end it either** (measured, confirm[0..200)): under proposal 1's package (P2), N4 Studying every off day wins 195 of 200 against 180 (+7.5 ±4.4; +9.0 without the package). T2 minus N4 under P2 is +9.5 ±4.3 (today +8.5 ±4.1), so the package keeps the skill gap and the habit stays most of it; what it adds is that the always-Studying newcomer still dies at the boss 5 times in 200 where T2 dies once.

## 8. Reeling

Boot deck (the fighter), dev[0..200), the bill's Reeling chance a point at 25% (today), 50% and 100% (measured). The miss's cost is the enemy HP the same play takes on a copy that is not Reeling, as `fork-meter.ts` counts it.

| Skill, chance | Won | Reeling turns (share of turns) | Enemy HP lost a Reeling turn | a miss | Attacks a Reeling turn / other turn | Reeling turns with 0 Attacks |
|---|---|---|---|---|---|---|
| T2, 25% | 100% | 34 (0.59%) | 3.4 | 5.8 | 1.24 / 1.41 | 41% |
| T2, 50% | 100% | 54 (0.93%) | 2.9 | 6.3 | 1.00 / 1.42 | 54% |
| T2, 100% | 100% | 97 (1.67%) | 2.7 | 5.4 | 1.09 / 1.42 | 51% |
| N4, 25% | 89.5% | 16 (0.22%) | 2.8 | 7.5 | 0.75 / 1.44 | 63% |
| N4, 50% | 89.5% | 31 (0.43%) | 4.0 | 6.5 | 1.06 / 1.44 | 39% |
| N4, 100% | 88.5% | 85 (1.19%) | 3.7 | 5.5 | 1.16 / 1.45 | 32% |
| f10, 25% | 96.0% | 57 (0.82%) | 3.6 | 6.7 | 0.86 / 1.36 | 46% |
| f10, 50% | 95.5% | 100 (1.43%) | 4.0 | 6.1 | 1.04 / 1.36 | 34% |
| f10, 100% | 96.0% | 162 (2.32%) | 4.4 | 6.7 | 1.09 / 1.37 | 35% |

- **Yes, one miss on the first Attack is too light by the fork's own measure, and no chance can fix it** (measured). A miss already costs about a Jab (5.4-7.5), but a Reeling turn costs only 2.7-4.4 because the bots play fewer Attacks while Reeling and none on a third to two thirds of Reeling turns. Raising the chance to 100% a point triples Reeling turns and leaves the cost a Reeling turn under 6 and every win rate unchanged.
- **"The first N Attacks miss, N your bill" would not pass either** (inferred). Bill 2 (Drunk 4) is about a quarter of Reeling turns (drunk-verify item 12: 18 of 72), and under T2 about half of all Reeling turns play 2 or more Attacks (16 of 34; N4 6 of 16, f10 16 of 57), so N = bill adds about 0.25 x 0.47 x 6 = 0.7 a Reeling turn: about 4, still under 6, before the bot steers around it.
- **"Every Attack misses while you are Reeling"** would cost about 1.1-1.2 Attacks x 5.4-6.7 = 6-8 a Reeling turn at today's play (inferred upper bound; the bot will play fewer Attacks once each one misses). It is the only reading that clears 6, and it matches the owner's words ("attacks missing").
- **The knob needed** (no override exists): `enc.turnState.reeling` is a boolean cleared by the first miss (`core/src/engine/encounter.ts:257-258`). A tuning such as `reelMisses: "first" | "bill" | "all"` (or a count of misses left, set from the bill) would let Fork 3 measure the three readings.
- Reeling's size matters little to the act either way: bill turns are 1-3% of turns and no arm moved a win rate.

## What limits this report

- **The newcomer is 14 model runs on 4 seeds**, read through the pilot build (commit 41e8f213, before the bill). N4 matches their HP and survival within their own error, which is about ±15 points of survival; it does not match their Big Sal turns (7 against 9-12) or their card picks (N4 drafts with the bot's scorer). A human first-timer is not measured here at all.
- **The bots' blind spots are in every number**: T2's leaf gives a Habit in play no value; the run scorer skips 20 cards the players and the forced arms say are not all dead; the leaf will stall a nearly dead boss rather than empty the board after Heat. Verdicts on Habits, on scry cards and on T2's boss deaths are the bot's until those are fixed.
- **Win rate cannot see small changes**: T2 wins 98-99.5%, so a 200-pair arm cannot show under about 2-3 points; HP as the boss starts sits at its ceiling under T2 (68.7 of 70). Act damage, per-fight HP and deaths per fight are the numbers that move, and the report leans on them.
- **Pools differ by about 5 points**: N4 wins 85.5% of dev[0..200) and 91% of confirm[0..200). Every probe is paired within its pool, and the package was read on confirm.
- **Combined probes were read fight by fight**: the round-1 and round-2 arms changed one elite and the boss together, and the package changes three fights; a change to one fight moves the HP and cards that reach the next, so the per-fight effects are close to, not exactly, what each change does alone.
- **The card arms were cut** when the machine's load rose to 130: T2 has every card from Absinthe to Mean Drunk and the targeted cards after; N4 has only the targeted cards, at most 40 seeds each. About a dozen of the ~230 card arms will look significant by chance.
- **The relic screen is weak**: elite relics are random, which makes the comparison fair, but each relic has only 10-28 distinct seeds behind it.
- **Act 1 only, Regular only.** Statements about Acts 2 and 3 (what HP gap carries, what per-act survival the targets need) are arithmetic on the bible's targets and the measured heals, not measurements.

