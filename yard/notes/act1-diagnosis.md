# Act 1: the one list to rule on (2026-12-03)

Two agents diagnosed Act 1 (Regular) independently: one by simulation (`act1-diagnosis-sim.md`) and one from the content and the players' logs (`act1-diagnosis-content.md`). This file merges their 18 proposals, tries to refute each one with a probe, and measures the changes that survive when they are applied together. The maintainer rules on the list below before the changes are made and before Acts 2 and 3 are built on Act 1.

Nothing under `yard/packages` changed. Every what-if is a content, tuning or bot-weight override passed to the sim. Progress, raw tables and the scratch tools are listed in `act1-diagnosis.notes.md`.

**How to read the numbers.**

- **Labels.** **Measured** means read off runs made here. **Inferred** means reasoned from runs or from the code. **Guess** means neither.
- **Three skills, the same three throughout.**
  - **N4** is the newcomer: the turn-search bot T2 at fallible epsilon 4 in fights, with a run policy that Studies about twice a run (`--bot t2 --fallible 4 --run study=7.5 --run rest=20`). The sim diagnosis fitted N4 to the 14 model players' HP at every case kind and to their survival.
  - **f10** is the mid dial: T2 at epsilon 10 with the fitted run policy. The content diagnosis used it as its "weaker policy", and it fights worse than the players at Twelve Dollars and the boss.
  - **T2** is the expert.
- **Seeds.** Probes ran on the confirm pool, `confirm[0..200)` or its first 100 seeds, paired by seed with each skill's base. The base rows are the sim diagnosis's; no engine, content or sim file has changed since they were played. Sizing searches ran on `dev[0..100)`. The frozen pool was never used.
- **Uncertainty.** Every ± is a 95% interval on the paired difference.

**What limits these numbers.**

- T2 wins 99.5% of confirm runs, so its win rate cannot show a change under about 2 points. For T2, read HP lost per fight and HP after the boss fight.
- At 200 seeds, a change in N4's survival under about 5 points is noise. At 100 seeds, under about 8.
- A fight's death count of 0 to 8 in 200 is a rate known to a few points.
- N4 stands in for 14 model runs on 4 seeds, whose own survival is known only to about ±15 points (86%). No human has played.
- The bots have four blind spots that bear on this list:
  - T2's leaf gives a Habit in play no value.
  - The run scorer almost never takes about 20 of the reward cards.
  - The run scorer takes an elite lead only at 91.4% HP or more.
  - New here: the one-turn leaf will not fill a step whose fill brings enemies in, so it stalls until Stalling kills it (item 7).

## The answer in one page

**Do now (6 items).**

- **1. Boss.** The Ragman attacks after "Read the debts", at 140 HP, in the content diagnosis's form. The newcomer's boss goes from 9 HP to 24 HP in 9 turns (band 24 to 31 HP, 8 to 10 turns), and the expert pays 15 HP (measured). The sim diagnosis's boss fails lint 8 (measured with a scratch copy of the lint) and is harsher at every skill.
- **2. The Peacoat at 42 HP.** Twelve Dollars comes into the elite band (N4 18 HP, 6 turns). When the newcomer walks into it hurt, it stops killing 10% of them (measured).
- **5. The Water Tower asks for kills.** The newcomer pays 5 to 6.5 HP there, the expert nothing (measured).
- **10. Fix the bots.** Four bot blind spots decide verdicts in this list. The newest: the leaf will not fill a step that brings enemies in, and waits on an empty board until Stalling kills it (measured).
- **18. Leads.** Rule 149 skips a lead whose case is already on the board. Two texts of one case share the board on 23% of days, in 76% of runs (measured).
- **19. Drinking.** Leave the bill's numbers, and add a Reeling size knob for Fork 3.

**Do not (7 items).**

- **6.** Asking for kills in the other "or N symbols" steps moves nothing (measured).
- **7.** On-fill waves: their measured cost is the bots' stall, not the enemies (measured).
- **11b.** Elite Defeat steps last.
- **13.** The Throw Him Out nerf: no effect (measured).
- **14.** The Matchbook nerf: no evidence it is too strong.
- **15.** Payoff floors as written: they fail lint 13 (inferred from the card data and the lint).
- **The sim diagnosis's boss and its Big Sal Shakedown 12:** both fail lint 8 (measured).

**Needs a decision (10 items).**

- **T. The newcomer target.** The decisive one.
- **3.** Big Sal shorter.
- **4.** The case heal.
- **8.** The midpoint's design.
- **9.** Study.
- **11a and 11c.** Spending in Defeat steps, and the boss's steps after the kill.
- **12.** Grifter's damage.
- **15.** The principle of payoff floors.
- **16 and 17.** Card rework and merges.
- **19c and 19d.** Reeling's size and a pouring enemy.

**The set applied together** (measured, confirm[0..200)). Items 1, 2 and 5 together (set F):

- Survival: newcomer 89%, weak fighter 88.5%, expert 100%. Today: 91%, 91.5%, 99.5%.
- HP after the boss fight, winners: newcomer 40, expert 54.
- HP into Act 2: 63 and 67.

The set widens the skill gap (survival 11 points, HP 15) and starts moving deaths to the boss. **No combination measured puts the newcomer at 80% with the bible's shape.**

- Adding the shorter Big Sal gives the shape (boss deaths, elites in band) but 95.5% survival.
- A 170-HP Ragman then gives 89%, but an 11-turn boss and 72% for the weak fighter.

The reason (inferred): the newcomer reaches the boss at 54 to 64 HP in every set, because normal cases still cost 1 to 2 HP, so no boss within its HP band can kill 13% of newcomers. The missing lever is normal cases that cost 2 to 5.6 HP. That is content, not a number.

**For Acts 2 and 3.** Build for a newcomer entering at about 60 to 63 HP, with an 18-card deck and 4 upgrades, and an expert at 65 to 67 HP with 8 upgrades. The 75% boss heal leaves only 3 to 4 HP of the Act 1 skill gap, so each later act must separate the two by its own fights. At 89% in Act 1, the one-in-four run needs about 53% in each of Acts 2 and 3.

## The list

The list is in ruling order. Probe results give N4 / f10 / T2 on confirm seeds unless marked; all are measured. "Sim n" and "content n" are the diagnoses' own numbers. Detail and every flag are under **Detail**.

| # | Change (source) | Evidence | Probe result | Verdict and reason |
|---|---|---|---|---|
| 1 | After "Read the debts" the Ragman attacks: Count It Twice deals 7 twice, Foreclose becomes Hooked Pole. Ragman 110 → 140 HP. (content 1; replaces sim 1's boss) | The boss costs N4 9 HP and kills nobody. After the read he attacks one turn in three. | Won −1.5 / −12.0 / 0. Boss HP lost 23.6 / 28.2 / 15.1 in 9 / 11 / 8 turns. Lint 8 passes. | **Do it.** It puts the boss in its HP and turn bands for the newcomer and makes fight skill pay there (deaths 1.6 / 14.5 / 0.5%). It does not bring the newcomer to 80% (see T). Sim 1's boss fails lint 8 (turns 2 and 3 show 20 to 24 against a top of 16) and is harsher at every skill. |
| 2 | The Peacoat at 42 HP, not 52. (sim 1) | Twelve Dollars costs N4 23 HP in 7 turns. Taken hurt, it kills 10% of N4's fights. | Twelve HP lost 23.6 → 18.1 / 29.0 → 18.9 / 10.2 → 9.4. Turns 7 → 6 / 8 → 6 / 6 → 5. At the bolder elite habit, N4's deaths there fall 18 → 4. | **Do it.** It brings the fight into the elite band and the expert still pays 9 to 10 HP. |
| 3 | Big Sal at 36 HP with "Past the door" at 2 symbols, Shakedown kept at 8. (sim 1, in the form lint 8 allows) | Big Sal holds most of the newcomer's deaths: N4 11 turns, 7% deaths. | Big Sal HP lost 29.3 → 19.8 / 25.0 → 12.4 / 9.2 → 5.9. Turns 10 → 7 / 8 → 5 / 6 → 5. N4 deaths there 6 → 0 of 100. In the set it lifts N4 to 95.5%. | **Needs a decision** (with T). It fixes Big Sal's turns and HP for the newcomer, but leaves no elite deaths (band 3%) and moves the newcomer away from 80%. Sim 1's own form (Shakedown 12) shows 17 on turn 1 against the elite top of 14: **do not**. |
| 4 | Case heal 5 → 2 (content 2) or 3 (sim 3). | Normal cases cost 0.5 to 1 HP and heal 5. | Alone at heal 2: HP as the boss starts −8 / −8 / −6, wins unmoved, Rest unmoved, N4 skips Twelve Dollars in half its runs. In the set, N4 wins 95.5% at heal 2 and 96.0% at heal 3. | **Needs a decision.** It is the only number found that makes HP carry inside the act, but it lowers every skill alike and the bots dodge the late elite. Both diagnoses made it conditional on normal cases costing HP, which only item 5 achieves, in one case. |
| 5 | The Water Tower's last step asks for kills: "Defeat all", no longer "or 3 boot or key". (sim 3 and 4) | Free case, often closed in one turn. | Tower HP lost 0.9 → 5.3 / 0.5 → 2.4 / 0.1 → 0.1. No deaths. | **Do it.** It is the one normal-case change that makes careless play pay and costs the expert nothing. |
| 6 | The same Defeat-only change on Somebody's Been in Her Room, Night Court, Fulton Street and Ninth Street. (sim 3) | Same as item 5. | 0 to 0.5 HP at every skill (dev). | **Do not.** It moves nothing and removes Grifter's talk-out routes. |
| 7 | Bring each normal case's next wave when a step fills (rule 138), not on a Scene timer. (content 3) | The empty-board pattern. | The cost is Stalling: the bots will not fill a step that brings enemies in, and wait on an empty board until Stalling kills them. 19.1 of the Jungle's 19.5 HP for N4 is Stalling; T2 dies there in 30 runs of 100, entering at 67 to 70 HP. The arrivals themselves cost under 1 HP. | **Do not**, as a way to make normal cases cost HP. It cannot be sized until item 10 is done, and where the bots did fill the step the arrivals cost nothing. |
| 8 | Rebuild the midpoint, the Jungle under the Viaduct. (sim 4, content 3) | 0 HP in 200 of 200 T2 runs and for all 13 players. | Eight overrides tried: each leaves it under 1.5 HP or turns it into item 7's stall. | **Needs a decision** (design): a timed threat the case cannot close before, inside lint 8. Measure after it is built. |
| 9 | Study: one or two Studies decide the newcomer's act. (sim 2) | Studying every off-duty day is worth +9 to +15 points to N4. | Under the set: 200 of 200, +9.0 ±4.0, unchanged. | **Needs a decision.** Accepting it as the act's lesson costs nothing. A Study cost or cheaper upgrades move every number in this file. |
| 10 | Fix the bots: the leaf values a Habit in play; refit the card scorer; the leaf sees Stalling coming; the elite-lead rule. (sim 5, plus two found here) | T2 plays 0 to 11% of the Habits it draws; items 4, 7 and T. | Not a game change. | **Do it**, in the sim, before ruling on items 7, 8, 12, 16 and 17. |
| 11 | Keep spending alive in Defeat steps: (b) each elite's Defeat step last; (a) a rule that holds spent symbols for the next step; (c) the boss's steps after the kill become a real fight. (content 7) | Spends are lost while a Defeat step is current. | (b): every skill within 1 HP; Big Sal still 11 turns for N4; turns with spends lost fall 4 to 15 points. | (b) **Do not**: small effect, and it reverses the story order. (a) and (c) **Needs a decision**: no override can probe them. |
| 12 | Give Grifter (lips) damage on Defeat steps, for example a common Grifter Attack. (sim 7) | lips is the weakest deck at N4 (dev 77% against boot's 89.5%). | N4 lips 82 → 92% against boot 88 → 99% under set B (100 seeds, gap not separable). The boss costs lips 27 HP against boot's 20. | **Needs a decision.** The mechanism holds and item 1 sharpens it. Measure all five decks under the chosen set first. |
| 13 | Throw Him Out shows [boot, lips], not [boot, wild]. (content 5) | 6 of 11 pilot picks; one hand-played run. | No effect at any skill. Still taken 100% of the time. | **Do not.** It does not end the always-pick, and forced out the card costs no skill measurable HP. |
| 14 | Matchbook gives 1 Block per Paired draw, not 2. (content 9) | Owned in 11 of 15 pilot runs. | 1 to 4 holders in 100 seeds: unreadable. The sim's seed-clustered screen: it helps, but no more than the other helpful relics. | **Do not.** The pilots' count is the uniform draw. There is no evidence it is too strong. |
| 15 | Give every payoff a floor (six text changes). (content 6) | The pilots' skip reasons. | As written, two cards fail lint 13 and three upgrades become downgrades. Picks rise for 4 of 6; HP unchanged. | **Do not, as written. The principle needs a decision.** Rewrite each floor on both faces. |
| 16 | Rework or move the cards dead in Act 1 (Eyes Open, Deduce, Canvass, Peephole, Second Opinion, Off the Books, Black Coffee, Crowd Control and others). (sim 8) | Forced in, they cost N4 5 to 11 HP. | Not probed here. | **Needs a decision**, after item 10 and after Act 2 exists: the optional-step fills pay off only in Acts 2 and 3. Black Coffee's new job can be ruled now. |
| 17 | Merge one-card pairs: Elementary and Theory; Cold Feet and Beat Him to It; Off the Books and Second Opinion. Move Stakeout and Crowd Control off the "Block plus per X" template. (content 10) | Read from the card text. | No override. | **Needs a decision**, at low priority. Elementary and Theory are the clearest pair. |
| 18 | Rule 149 also skips a lead whose case is already on the board. (content 4) | Seven pilots planned around a repeat. | The closed-case half is already the rule. The on-board half: 23 to 24% of board days, in 76 to 77% of runs. | **Do it.** It is cheap and frequent. Measure the cold rate after. |
| 19 | Drinking: (a) leave the bill's numbers; (b) add a Reeling size knob; (c) "every Attack misses while Reeling"; (d) an Act 1 enemy that pours a drink. (sim 6, content 8) | Bill turns are 1 to 3% of turns. | No override exists for (b) to (d). | (a) and (b) **Do it**. (c) and (d) **Needs a decision**, low stakes for Act 1. |
| T | The newcomer target: about 80% in Act 1, with risk at the boss. (both) | Today N4 is at 91% (confirm), with deaths at Big Sal and Twelve Dollars. | No set reaches it. The "do it" set F gives 89 / 88.5 / 100%. With item 3: 95.5 / 83.5 / 99.5%. With a 170-HP Ragman: 89 / 72 / 99%, but the boss runs 11 turns. | **Needs a decision.** With these levers you can have the newcomer near 85 to 89% or the bible's death shape, not both. The missing lever is normal cases that cost 2 to 5.6 HP, which is content. |

## The set applied together

All runs here are on confirm[0..200), paired by seed with each skill's base (measured).

**Which overrides each arm stacks:**

- **F**: the three "do it" changes with overrides: items 1, 2 and 5.
- **B**: F plus item 3 (Big Sal) plus item 4 at heal 2.
- **A**: B at heal 3.
- **E**: F at heal 2. This is B without Big Sal.
- **C**: B with the Ragman at 170 HP, the top of the bible's band.
- **D**: B at heal 0.

The other "do it" items are rules, bots or text, so they have no override and are not in the stack.

| Set | Won: N4 / f10 / T2 | N4 deaths: normal / Big Sal / Twelve / boss | N4 turns: Big Sal / Twelve / boss | Winners' HP after the boss fight: N4 / T2 | Into Act 2: N4 / T2 |
|---|---|---|---|---|---|
| Today | 91.0 / 91.5 / 99.5% | 0 / 14 / 4 / 0 | 11 / 7 / 8 | 53.8 / 63.6 | 66.8 / 69.1 |
| **F** | **89.0 / 88.5 / 100%** | 1 / 12 / 4 / 5 | 11 / 6 / 9 | 39.7 / 54.4 | 63.4 / 66.9 |
| E | 90.0 / 80.5 / 99.5% | 1 / 11 / 1 / 7 | 11 / 6 / 10 | 35.4 / 48.6 | 61.5 / 64.8 |
| A | 96.0 / 86.0 / 100% | 0 / 0 / 0 / 8 | 7 / 6 / 9 | 37.9 / 52.5 | 62.4 / 66.0 |
| B | 95.5 / 83.5 / 99.5% | 1 / 0 / 2 / 6 | 7 / 6 / 9 | 36.5 / 49.9 | 61.8 / 65.1 |
| C | 89.0 / 72.0 / 99.0% | 1 / 0 / 2 / 19 | 7 / 6 / 11 | 32.3 / 44.7 | 60.7 / 63.8 |
| D | 96.0 / 78.0 / 100% | 1 / 1 / 0 / 6 | 7 / 6 / 9 | 31.3 / 41.5 | 60.0 / 62.5 |

The same sets when N4 takes an elite lead at 60% HP or more (`--run eliteHpAbove=0.6`), not the run scorer's 91.4%:

| Set | N4 won | N4 deaths: normal / Big Sal / Twelve / boss | Twelve Dollars played |
|---|---|---|---|
| Today | 83.5% | 0 / 14 / 18 / 1 | 185 of 200 |
| F | 87.5% | 1 / 14 / 4 / 6 | 184 |
| B | 89.0% | 1 / 2 / 10 / 9 | 197 |

**Is the newcomer near 80% survival, with a clear HP gap to the expert? Not with any set measured.**

- **F, the changes ruled "do it", keeps the newcomer about where it is (89%; 87.5% at the bolder elite habit).**
  - It widens the survival gap to the expert from 8.5 to 11 points, and the HP gap after the boss fight from 9.8 to 14.7.
  - It starts moving deaths to the boss (0 → 5), but Big Sal stays the newcomer's main risk (12 deaths) at 11 turns.
  - F is the set this file recommends.
- **Adding item 3 (B, A, D) gives the bible's shape but raises the newcomer's survival.**
  - The shape: elites at 0 to 2 deaths and in their HP band, and the boss holding most deaths.
  - The cost: the newcomer reaches 95.5 to 96%, and the gap to the expert shrinks to 4 points.
  - Big Sal stops killing, and a boss that costs 23 HP rarely kills a newcomer who arrives at 58 to 60 HP.
- **C, a 170-HP Ragman, gets the shape and 89%**, but the boss runs 11 turns (band 8 to 10), and the weak fighter falls to 72% (54 boss deaths in 198).
- **The heal does little.** It lowers the HP the boss sees by 3 to 10 at every skill, and survival hardly moves. With less healing the bots skip Twelve Dollars: N4 plays it in 76 runs of 200 at heal 2 and in 14 at heal 0, so any heal cut reads easier than it is.
- **Pool caveat.** On today's content N4 wins 85.5% of dev[0..200) and 91% of confirm (the sim diagnosis). A confirm reading of 89% may be a dev reading in the mid 80s (inferred).
- **What the expert pays.** T2 wins 99 to 100% in every set and pays 15 to 20 HP at the boss, against the newcomer's 23 to 29.
- **The HP gap does not carry.** It is 10 to 15 HP after the boss fight and about 3 HP into Act 2, after the 75% boss heal.

**Why no set reaches 80% (inferred from the tables).** The bible's boss cell asks for 35 to 45% HP lost and a 13% death hazard. Those fit together only if the newcomer reaches the boss well below full HP. The bible measures its hazards "from entry HP of 100% and 60%". Here the newcomer arrives at 54 to 64 HP in every set, because:

- normal cases still cost 1 to 2 HP and heal 0 to 5;
- Rest is never needed;
- the bots dodge the late elite when hurt.

The lever that would put the newcomer at the boss near 60% HP is normal cases that cost the bible's 2 to 5.6 HP. That is content (items 5 and 8, and more like them), not a number.

## Detail

Item numbers match the list. "Sim n" and "content n" name the diagnoses' own proposal numbers. Every probe's exact flags are in the notes file and in scratch `m1/ov.py`.

### 1. The Ragman fights after "Read the debts" (content 1; replaces the boss half of sim 1)

- **Change.**
  - After "Read the debts" fills, Count It Twice becomes an attack of 7 twice, with no Block and no Grit.
  - Foreclose, which counts Debtors and so does nothing once they leave, becomes a second Hooked Pole.
  - The Ragman's HP goes from 110 to 140.
  - Overrides:
    - `enemies.ragman.pattern.actions.4.effect=[{"op":"attack","amount":7,"times":2}]`
    - a third swap in `enemies.ragman.pattern.swaps`: `{"when":{"swap":"stepFilled","step":"read_the_debts"},"from":"foreclose","to":"hooked_pole"}`
    - `enemies.ragman.hp=140`
- **Why.** Today the Ragman attacks one turn in three after the read. The boss costs N4 9.0 HP, T2 5.6 HP, and kills nobody (measured, confirm).
- **Probe** (confirm[0..200), measured):

  | Skill | Won | Boss HP lost | Boss turns (median) | Boss deaths | HP after the boss fight |
  |---|---|---|---|---|---|
  | N4 | 91.0 → 89.5% (−1.5 ±1.7) | 9.0 → 23.6 | 8 → 9 | 0 → 3 of 182 | 49.0 → 35.7 |
  | f10 | 91.5 → 79.5% (−12.0 ±4.7) | 13.2 → 28.2 | 10 → 11 | 3 → 27 of 186 | 40.7 → 26.8 |
  | T2 | 99.5 → 99.5% | 5.6 → 15.1 | 7.5 → 8 | 1 → 1 | 63.3 → 53.8 |

- **Attempts to refute it.**
  - *Bands.* Lint 8 is unchanged (turns 1 to 3 show 3, 16 and 14), because nothing changes before the read. The boss's turns are inside the 8-to-10 band for N4 (9) and for T2 (8); f10 takes 11. N4's HP lost (23.6) sits at the bottom of the 24-to-31 band. The 125-HP fallback is not needed.
  - *The claim "Act 1 survival goes to 80%" fails for the newcomer.* That number holds for f10, the content diagnosis's stand-in, and is confirmed here (79.5%). The calibrated newcomer, N4, loses 1.5 points: it reaches the boss at 63 of 70 HP, and a boss that costs 24 HP rarely kills it.
  - *Who pays.* The expert pays 9.5 HP and no survival. The weak fighter pays 12 points. So fight skill now pays at the boss: N4 1.6% deaths, f10 14.5%, T2 0.5%.
- **The sim's boss (Hooked Pole 14 or 18 every turn, Foreclose at least once at 6, Count It Twice 6 twice with Grit, 150 HP) loses on two counts.**
  - It fails lint 8: turns 2 and 3 show 20 to 24 against the boss top of 16, before the read can fill (measured with scratch `m1/lint8.ts`, which repeats the lint on overridden content).
  - It is harsher at every skill, measured alone on confirm[0..100): N4 30.2 HP and 4% deaths; f10 37.1 HP and 23% deaths (−21 points); T2 19.6 HP.
- **Verdict: do it**, in the content diagnosis's form.

### 2. The Peacoat at 42 HP (sim 1)

- **Probe** (confirm[0..100), in the elite arm with item 3; measured): Twelve Dollars costs N4 23.6 → 18.1 HP in 7 → 6 turns; f10 29.0 → 18.9 HP in 8 → 6 turns, with deaths 4 → 0; T2 10.2 → 9.4 HP in 6 → 5 turns. The sim diagnosis's own confirm run agrees (N4 23.3 → 18.3).
- **Attempts to refute it.**
  - It changes no intent, so lint 8 passes.
  - It brings N4 into the elite band (14 to 21 HP, 5 to 6 turns) and still costs the expert 9 to 10 HP.
  - In the set, Twelve Dollars still kills 5% of N4's fights when N4 takes it hurt (10 of 197, the fixed-habit run in the set section): it remains the act's second risk, not a free fight.
- **Verdict: do it.**

### 3. Big Sal shorter (sim 1)

- **The sim's form fails lint 8.** It sets Big Sal to 36 HP, Shakedown 8 → 12 and "Past the door" to 2 symbols. Turn 1 then shows 17 (Shakedown 12 and a Goon's Punch 5) against the elite top of 14 (measured). Shakedown 9 is the most the lint allows beside a Goon (inferred: 9 plus a Punch of 5 is 14).
- **The form that passes the lint:** 36 HP and "Past the door" at 2 symbols, with Shakedown kept at 8.
  - Overrides: `enemies.big_sal.hp=36`, `cases.big_sals_back_office.steps.0.goals.0.count=2`.
  - Probe (confirm[0..100), measured):
    - N4: 29.3 → 19.8 HP, 10 → 7 turns, deaths 6 → 0 of 100.
    - f10: 25.0 → 12.4 HP, 8 → 5 turns.
    - T2: 9.2 → 5.9 HP, 6 → 5 turns.
- **Attempts to refute it.**
  - It does what it claims for the newcomer: Big Sal's HP cost is in band, and its turns are one over the band.
  - It also makes the elite easier for everyone. The expert pays 3 HP less. Big Sal kills nobody, against a band of 3%.
  - In the set, this is the change that raises N4's survival: it removes 14 deaths in 200.
- **Verdict: needs a decision**, together with item T. Do not take the sim's form (lint 8).

### 4. The heal after a normal case, 5 → 2 or 3 (content 2, sim 3)

- **Probe alone** (confirm[0..100), measured):
  - HP as the boss starts falls at every skill: heal 3 by 3 to 5, heal 2 by 6 to 8. N4's falls 63.8 → 55.6 at heal 2.
  - Wins do not move (−2 to +1 points).
  - Rest does not become a choice for any bot (0.06 to 0.57 a run, unchanged).
  - It changes the route through a bot rule: the run scorer takes an elite lead only at 91.4% HP or more, so at heal 2 N4 plays Twelve Dollars in 33 runs of 100 instead of 69.
- **In the set** (confirm[0..200)): N4 wins 96.0% at heal 3 (set A), 95.5% at heal 2 (set B) and 96.0% at heal 0 (set D). HP as the boss starts is 59.9, 58.5 and 54.3. With less healing the bots skip Twelve Dollars: N4 plays it in 107, 76 and 14 runs of 200.
- **Attempts to refute it.**
  - Alone, it lowers every skill's HP by the same amount, so it does not widen the skill gap, as the sim diagnosis also found.
  - Both diagnoses said to make it only after normal cases cost HP. Item 5 is the only change found here that does that, and only in one case. So the heal's job of making HP carry falls mostly on the heal itself.
- **Verdict: needs a decision.** It is the only number measured that makes HP carry inside the act. It lowers every skill's HP alike, and the bots hide its cost by dodging the late elite. Heal 3, Hard's value, is the cautious step if the maintainer wants HP to carry before normal cases are rebuilt. Heal 2 belongs after them, sized so that a normal case nets about zero, as the content diagnosis said.

### 5. The Water Tower's last step asks for kills (sim 3 and 4)

- **Change.** "Over the fence" becomes "Defeat all" and drops "or 3 boot or key": `cases.chalk_on_the_water_tower.steps.2.goals=[{"goal":"defeat","enemy":"all"}]`.
- **Probe** (measured):
  - dev[0..100), alone: N4 0.8 → 7.4 HP; f10 0.2 → 2.9; T2 0.1 → 0.5.
  - confirm[0..200), in the set: N4 0.9 → 5.3; f10 0.5 → 2.4; T2 0.1 → 0.1.
  - No case death and no Stalling in any arm.
  - The sim diagnosis measured that T2 still closes the case in one turn 39% of the time.
- **Attempts to refute it.**
  - It does make careless play pay. The newcomer lands in the normal band (2 to 5.6 HP) and the expert pays nothing.
  - It removes one talk-out route from a case whose story is a chase over a fence.
- **Verdict: do it.**

### 6. Ask for kills in the other "Defeat all, or N symbols" steps (sim 3)

- **Probe** (dev[0..100), measured): the same change on Somebody's Been in Her Room, Night Court, Fulton Street and Ninth Street moves each by 0 to 0.5 HP at every skill. Their enemies are dead or nearly dead by the last step.
- **Against it** (inferred): each removes a talk-out route. Bible part 1 section 4 gives Grifter "boot or lips steps let it close fights by talking", and lips is already the deck that loses on Defeat steps (item 12).
- **Verdict: do not.**

### 7. Bring the next wave on a step's fill (content 3)

- **Probe** (dev[0..100), measured):
  - A Yard Bull, a Yard Bull and a Goon, or two Yard Bulls a turn apart, brought when "Dot's bedroll" fills.
  - The Water Tower's bull, the Room's second Ragpicker and the Anchor's two friends, each brought on a step's fill.
- **The cost is a bot artifact.**
  - Under the bull and the Goon, the Jungle cost N4 19.5 HP; 19.1 of it is Stalling. Under the waves, the Anchor cost N4 9.1 HP; 8.6 of it is Stalling.
  - All 30 of T2's deaths in the Jungle (of 100 runs) are a player who entered at 67 to 70 HP, killed by Stalling on turn 16 with "Dot's bedroll" never filled.
  - The one-turn leaf will not fill a step whose fill brings enemies in, so it waits on an empty board until Stalling kills it.
  - When the bots do fill, the arrivals cost under 1 HP. A Yard Bull's first act is Lantern Up, a Goon's is often a 2-damage Grab, and the last step ("Defeat all, or N symbols") is spent shut the next turn.
  - The content diagnosis's "two bulls kill 27%", with its 69% zero-progress turns, has the same signature (inferred).
- **Verdict: do not, as a way to make normal cases cost HP.** No bot measured here can size it until the leaf sees Stalling coming (item 10). Where the bots did trigger the arrivals, they cost nothing.

### 8. Rebuild the midpoint, the Jungle under the Viaduct (sim 4, content 3)

- **Evidence that it is free.** Measured: T2 lost 0 HP there in 200 of 200 runs, and so did all 13 players who reached it.
- **Eight overrides tried** across the two diagnoses and here:
  - Buzzards that do not flee (sim).
  - A Yard Bull from the start (sim).
  - A Defeat-only last step (sim).
  - One bull when "Dot's bedroll" fills (content, and here).
  - A bull and a Goon on that fill (here).
  - Two bulls a turn apart, the second by a swapped Scene action (here).
  - Two bulls on that fill (content).
  - Two bulls on that fill that club first (content).

  Each leaves the Jungle under 1.5 HP, or turns it into the Stalling artifact of item 7.
- **What blocks a timed version** (inferred). Lint 8 measures turns 1 to 3 with the player spending nothing, so the Buzzards stay. Bulls brought by timer before turn 3 would show a Bottle and a Club together (13 against the normal top of 8).
- **Verdict: needs a decision.** This is a design ruling, not a number: the set piece needs a threat that arrives on a timer, which the case cannot close before, inside lint 8.
- **Measurement once it is built:** N4 at 2 to 5.6 HP, 3 turns and at most 0.25% deaths; fewer than 10% of closes in one turn.

### 9. Study (sim 2)

- **Probe** (confirm[0..200), measured): under the set, N4 told to Study every off-duty day wins 200 of 200, +9.0 ±4.0 points. On today's content the sim diagnosis measured the same +9.0. The set does not touch it.
- The sim diagnosis already showed that halving Study, capping off-duty days at two and halving relic prices each leave the habit worth 7 to 17 points.
- Rest is no rival to Study under any heal tried here: Rest stays at 0.06 to 0.57 a run.
- **Verdict: needs a decision.**
  - (a) Accept Study as the act's lesson, and read the newcomer target as "a newcomer who has not learned it".
  - (b) Give Study a cost.
  - (c) Make an Act 1 upgrade worth less.

  Nothing measured here favours (b) or (c), and both move every number in this file. (a) is free.

### 10. Fix the bots before ruling on cards and waves (sim 5, plus two found here)

- **Changes to the sim, not the game:**
  - The leaf gives a Habit in play a value.
  - The card scorer is refit to the lookahead labels for the never-taken cards.
  - New: the leaf sees Stalling coming, so it fills a step that brings enemies in rather than wait on an empty board.
  - New: the run scorer's elite rule (take an elite lead only at 91.4% HP or more) is refit to how the players took elites (Twelve Dollars in 8 of 14 runs).
- **Evidence** (measured):
  - T2 plays 0 to 11% of the Habits it draws.
  - Items 7 and 8 above.
  - The run scorer's 91.4% elite rule decides how often the newcomer meets Twelve Dollars hurt (set section).
- **Verdict: do it**, before ruling on items 7, 8, 12, 16 and 17. It is no risk to the game.

### 11. Keep the spend choice alive during Defeat steps (content 7)

- **(b) Each elite's Defeat step last.** Probe (confirm[0..100), measured):
  - Wins move −4 to +2 points and HP by under 1 at every skill.
  - Big Sal still takes N4 11 turns.
  - The share of an elite's turns with a Defeat step current (spends lost) drops by 4 to 15 points. For N4: Big Sal 69 → 65%, Twelve 46 → 32%.
  - It reverses the story order: the ledger is read while Sal stands, and "who paid him" is asked before the Peacoat is beaten.
  - **Verdict: do not.** Item 3 shortens the Defeat step more.
- **(a) A rule that keeps spent symbols for the next step.** It cannot be probed by override. It changes rule 31 and would shorten every elite. **Verdict: needs a decision**, to be measured after it is built: zero-progress turns at elites, elite turns, and HP.
- **(c) Make the boss's steps after the kill a real fight.** After item 1 the board is still empty for the Vault's last step and the Ledger Cage's last two. **Verdict: needs a decision** (design). Measure the boss's turns after "Defeat the Ragman" fills, and the damage taken in them.

### 12. Grifter (lips) needs damage on Defeat steps (sim 7)

- **Probe** (N4, archetype-forced, confirm[0..100), measured):

  | Deck | Today: won | Today: deaths (Big Sal, Twelve, boss) | Under sB: won | Under sB: deaths (Big Sal, Twelve, boss) |
  |---|---|---|---|---|
  | lips | 82% | 14, 3, 1 | 92% | 0, 3, 5 |
  | boot | 88% | 11, 1, 0 | 99% | 0, 0, 1 |

  Under sB, the boss costs the lips deck 27.1 HP, against 20.1 for boot.
- **Attempts to refute it.**
  - The 6-to-7-point gap cannot be separated from noise at 100 seeds (about ±9). The sim diagnosis's 12.5 points on dev used 200.
  - The mechanism holds: the longer the Defeat step, the worse lips does, and item 1 lengthens the boss's.
  - The fix (a common Grifter Attack) has no text yet.
- **Verdict: needs a decision.** Measure all five forced decks under the chosen set first.

### 13. Throw Him Out shows [boot, lips], not [boot, wild] (content 5)

- **Probe** (confirm[0..100), measured): `--content cards.throw_him_out.symbols=["boot","lips"]`.
  - Wins move 0 at every skill.
  - Act damage: N4 +1.1 ±1.1, f10 −0.6 ±1.0, T2 0.0.
  - It is still taken every time it is offered, in both arms (N4 15 of 15, f10 14 of 14, T2 16 of 16), and played about as often.
- **Attempts to refute it.**
  - The nerf does not end the always-pick. The run scorer takes the card for its 12 damage, not its wild.
  - The sim diagnosis's forced-out arm: without it T2 loses nothing measurable (+1.8 ±2.7 HP), and N4's +5.7 ±7.7 cannot be told from zero.
  - The content diagnosis's case rests on one hand-played run and 6 of 11 pilot picks.
- **Verdict: do not.**

### 14. Matchbook gives 1 Block per Paired draw (content 9)

- **Probe** (confirm[0..100), measured): the elite relic draw gave Matchbook to only 4 of 100 seeds at N4, and 1 each at f10 and T2. That sample cannot show anything (N4 holders' act damage +4.8 ±8.7).
- **Other evidence.**
  - The sim diagnosis's relic screen, clustered by seed, has Matchbook among five relics that clearly help (−5.6 ±2.0 HP after it is given), but not above the others.
  - The pilots owned it in 11 of 15 runs. That is the uniform draw landing on it in 3 of 8 seed-and-case draws; the content diagnosis noted this itself.
- **Verdict: do not.** There is no evidence that it is too strong. A ruling needs a relic screen with far more holders.

### 15. Give every payoff a floor (content 6)

- **The numbers as written fail lint 13, or turn an upgrade into a downgrade** (inferred from the card data and `content-noir/test/upgrades.test.ts`, which asks only that the upgraded face behave differently):
  - Twist the Knife's proposed base equals its upgraded face exactly (3 Shaken). It fails lint 13.
  - Talk Him Down's proposed base equals its upgraded face exactly (2 Shaken). It fails lint 13.
  - Stakeout at 5 plus 1 a window card beats its upgrade's 4 plus 2 when the window is empty, which is Act 1's usual window.
  - Low Blow's floor of 1 Exposed is missing from its upgraded face.
  - Combination at 4 × (1 + cards played) beats its upgrade's 5 × cards played until 4 cards are played.
  - Only Iron Jaw's floor is clean.
- **Probe of the principle** (confirm[0..100), base faces only, measured).
  - Unforced, picks rise for:
    - Talk Him Down: 8 of 37 → 23 of 37 offers at N4.
    - Combination: 5 of 20 → 12 of 20.
    - Low Blow: 13 of 16 → 17 of 17.
    - Twist the Knife: 7 of 9 → 9 of 10.
  - Stakeout stays at 0 of 47, and Iron Jaw at 2 to 3 of 19.
  - Act damage does not move: N4 −1.4 ±1.7, T2 −0.5 ±2.2.
  - Forced into the deck, the floored cards are played more (Talk Him Down on 40% → 54% of draws at N4) and change no outcome (N4 −0.8 ±2.8 act damage, T2 0.0).
- **Verdict: do not, as written. The principle needs a decision.** A floor makes a payoff less dead to the drafter and changes nothing measurable in Act 1. Each floor must be written on both faces.

### 16. Rework or move the cards dead in Act 1 (sim 8)

- The sim diagnosis's evidence is measured. The newcomer loses HP when forced to take Deduce, Off the Books, Second Opinion, Eyes Open, Canvass, Peephole, Black Coffee or Crowd Control.
- Two reasons not to cut them now (inferred):
  - The optional-step fills (Off the Books, Second Opinion, Deduce on optional steps) pay through flags that only Acts 2 and 3 read.
  - The scry cards may earn their place in Act 2's longer symbol cases. Nothing measured here tests that.
- Black Coffee needs another job: the bill comes due on 1 to 3% of turns.
- The sim diagnosis also found that no always-pick needs a nerf. Forced out, none costs T2 HP. Item 13 is the content diagnosis's dissent from that.
- **Verdict: needs a decision, after item 10 and after Act 2 exists.** Black Coffee's new job can be ruled now.

### 17. Merge cards that are one card (content 10)

- **Pairs that read as one card** (inferred from the text):
  - Elementary and Theory: both deal 3 a different symbol; one counts the window, the other the hand.
  - Cold Feet and Beat Him to It: both move a rival meter 2; one adds 2 Shaken on all, the other draws 2.
  - Off the Books and Second Opinion: both fill an optional step; one is free, the other costs 1 and draws 1.
- **Merging only:**
  - Merging Elementary and Theory frees a slot without touching an archetype's payoffs.
  - Act 1 has 3 rival cases, so the rival pair is the more redundant.
  - The optional-step pair waits on Acts 2 and 3 (item 16).
- **Moving Stakeout and Crowd Control off the "Block plus per X" template** is a design call with no measurement behind it.
- **Verdict: needs a decision**, at low priority. After any merge, the pool count and part 4's lints move.

### 18. The lead board offers one case twice (content 4)

- **Half of it is already the rule** (inferred from `core/src/run/leads.ts`).
  - `drawLead` (rule 149) never draws a lead whose case has closed.
  - `dropClosedLeads` (rule 122) removes an open lead when its case closes through another lead.
  - Both are in the first commit, before pilot 1. No run in the 600 confirm base rows plays a case twice (measured).
  - The content diagnosis's 62% a case (C(8,2)/C(10,2)) counts closed cases too, so it overstates the problem.
- **The other half is real** (measured, scratch `m1/boarddup.ts`): two texts of one open case on the board at the same time. Under the greedy bot on dev[0..200), this happens on 23% of board days (453 of 1,941), in 76% of runs. Under N4 on dev[0..60), it is 24% of days, in 77% of runs.
- **Verdict: do it.** Rule 149 should also skip a lead whose case is already on the board. It is a small rule change with a frequent, visible effect.
- **Measurement after it is built:** the cold rate (bible band 30 to 65%) and the day street leads first appear. The pool runs dry sooner. Writing more Act 1 pool cases is a separate content call.

### 19. Drinking (sim 6, content 8)

- **Leave the bill's numbers.** Both diagnoses agree: no chance or free line measured so far changes a win rate or creates the burst decision. **Verdict: do it**, which means change nothing.
- **A size knob for Reeling** (sim 6), for example `reelMisses: first | bill | all`. As a tuning field, it is harmless and lets Fork 3 measure.
  - The owner asked for "a % chance ... of attacks missing that goes up as you get more drunk", which the current per-point chance already is. "Every Attack misses while Reeling" is a larger change than that.
  - Bill turns are 1 to 3% of turns (measured), so Reeling's size cannot move Act 1's numbers either way.
  - **Verdict: the knob, do it. The size, needs a decision (low stakes).**
- **An Act 1 enemy that pours a drink (content 8, rule 143).** It addresses how often the bill comes up, which is what Act 1 lacks. An added Drunk of 1 bills nothing alone (the free line is 2), so it bites only a player who also drinks.
  - Measurement after it is built: bill turns in that case, and how often Black Coffee and Hair of the Dog are played in runs that met it.
  - **Verdict: needs a decision** (design).

### T. The newcomer target (both diagnoses; new as a separate item)

- **The diagnoses disagreed on who the newcomer is, and that decided their headline numbers.**
  - The content diagnosis read its boss change's 80% off f10.
  - The sim diagnosis calibrated N4 to the players, within one standard error at every case kind (sum of squared z 1.4). f10 scores about 12 by the same measure (inferred from the sim diagnosis's table: it overpays at Twelve Dollars and the boss).
  - This file uses N4 for the target. The set section shows that no measured set brings N4 to 80%.
- **The options, measured on confirm** (N4 / f10 / T2 survival):
  - **(i) Set F**, items 1, 2 and 5: 89 / 88.5 / 100%. Risk stays mostly at Big Sal (12 of 22 N4 deaths). Survival stays near today's.
  - **(ii) F with item 3** (set B): 95.5 / 83.5 / 99.5%. The bible's shape, but the newcomer is safer and the skill gap is small.
  - **(iii) B with a 170-HP Ragman** (set C): 89 / 72 / 99%. The shape is right and the newcomer is at 89%, but the boss runs 11 turns and the weak fighter dies there in 27% of runs.
  - **(iv) Leave the 80% to Acts 2 and 3** (see the last section).
- **What would settle it** (inferred). Normal cases built to cost the newcomer 2 to 5.6 HP each, so that HP really runs down into the elites and the boss. Then re-run sets F and B with item 10's bot fixes and at both elite habits. On dev, F would most likely read in the mid 80s (pool caveat above).
- **This file's recommendation:** take (i) now. Rule on item 3 when the normal cases are rebuilt, because item 3 only puts the act where the bible wants it once HP carries.

## What Acts 2 and 3 need from Act 1

**What Act 1 hands on.** Winners only, on confirm[0..200). Today's numbers are in brackets. Measured, except the 50% column, which is arithmetic on the measured HP.

| | Newcomer (N4), set F | Expert (T2), set F |
|---|---|---|
| HP after the boss fight: mean / p10 | 39.7 / 19 (53.8 / 41) | 54.4 / 42 (63.6 / 55) |
| HP into Act 2 after the 75% boss heal: mean / p10 | **63.4 / 58** (66.8 / 64) | **66.9 / 64** (69.1 / 67) |
| HP into Act 2 if the boss heal were Hard's 50% | 54.8 | 62.2 |
| Deck / upgrades / relics before the boss relic | 17.6 / 4.3 / 2.5 | 17.0 / 7.8 / 1.7 |
| Act 1 survival | 89% (91%) | 100% (99.5%) |

- **Build Act 2 for a newcomer who enters at about 60 to 63 HP (85 to 90%)** and an expert who enters at 65 to 67 (93 to 96%) (measured).
  - The newcomer's deck is about 18 cards with 4 upgrades. The expert's has 8 upgrades.
  - Act 2's bible hazards are measured from entry HP of 100% and 60%. Even the newcomer's p10 (58 HP, 83%) is far above the 60% case (42 HP). Size Act 2 from an entry of 85 to 90%, not 60%.
- **The HP gap does not carry into Act 2** (measured). The 75% boss heal cuts the 14.7-HP gap after the boss fight to 3.5. Acts 2 and 3 must separate the newcomer from the expert inside each act, through their own fights.
  - At Hard's 50% heal the gap into Act 2 would be 7.4 HP (arithmetic).
  - Lowering Regular's boss heal is the only number found that makes health persist across acts. **Needs a decision** (not probed: it acts only after Act 1 ends).
- **The run target, act by act** (inferred: arithmetic on measured Act 1 survival).
  - At 89% in Act 1, the newcomer's one-in-four run needs Acts 2 and 3 at about 53% each (0.25 / 0.89, square-rooted), slightly harder than the bible's 57 and 55.
  - The expert's "most runs" (75% or more) needs at least 87% in each of Acts 2 and 3, since it wins Act 1 every time.
  - If the maintainer takes item 3 (newcomer at about 95% in Act 1), Acts 2 and 3 need about 51% each.
- **Measure Act 2 with item 10's bot fixes in place** (inferred). Today's run scorer dodges elites when below 91% HP. In an act where HP is meant to run down, that rule will hide most of the elites' danger, as it does here at heal 2 and heal 0.
