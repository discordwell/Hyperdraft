# tune-cards-design-spikes: power that spikes, and the cap audit

A design, not a build (2026-12-06). This file is the only thing written; nothing else in the tree changed and nothing is
committed. Angle: the owner's Demon Form (BRIEF 5.10: "there's nothing that feels like it's going to absolutely pop off
and make your power level really spike. Like a demon form in Slay the Spire"), at least one per deck, and every cap and
narrow condition the census lists (`tune-damage-census.notes.md` section 3), each with a verdict. Labels: **measured**
(a sim run, named with its seeds and preset), **inferred** (arithmetic on measured numbers or on the rules), **guess**.

## Progress

- 20:00 read the brief's task text, `owner-late-notes.md` (BRIEF 5.14: rarity is a lean; each rare does something no
  common does), the rulings (1 to 29, identical in both trees), the census and the research (`tune-research-bold.md`),
  every card and relic file, core's vocabulary (`packages/core/src/ops.ts`) and the Habit leaf (`turn-search.ts`
  habitWorth). Did not read the other four designers' files.
- 20:05 tallied what the shipped expert does with the rares today (census files `out/tdc/*.json`, Hard, dev[0..300)):
  section 1.
- 20:09 probes started (section 5): one copy of a spike in every run's starting deck, paired by seed against the same
  copy with Bad Temper's own text. The machine was shared with other runs (load average 170 to 440), so the probes ran
  one at a time at whatever speed that allowed.
- 20:17 Bad Temper as the Demon Form, the expert, measured (5.1): the Ragman falls 2.6 turns sooner, the best boss turn
  goes 38 to 61, growth inside a fight 1.19 to 1.96; played in 95% of boss fights and 26% of ordinary ones.
- 20:23 Bad Blood: Bleeding goes from 5% to 20% of the boss's damage, the boss 1.1 turns shorter and 4.1 HP cheaper.
- 20:29 On the Payroll: the boss 3.3 HP cheaper but no faster (damage a turn +1.1): the expert spends the energy on Block.
  Queued a variant on the Fixer's own number (energy for each Paired card in hand).
- The comparator's slot cost (measured): the near-dead copy itself costs the expert 6.0 points [2.3, 9.8] of survival
  and 5.2 HP of act damage against no card (paired with the census's `expert-hard.json`). Each spike's worth against an
  empty slot is its arm's difference less that (section 5.0).
- 20:33 Bad Temper at extra loose (cost 2; upgraded +3): it now pays in elites too (0.8 turns shorter, 1.1 HP cheaper),
  the boss falls on turn 6.4, best boss turn 67 median, 133 at most. The cost moved it more than the Grit did.
- 20:42 mid (200 runs): Bad Temper lifts mid's Act 1 survival 19.5% to 50.5% (+31.0 [23.5, 38.5]), Bad Blood to 40.0%
  (+20.5 [13.2, 27.8]). The spikes raise the floor more than the ceiling at today's enemy numbers: they must land with
  enemy growth (section 8).
- 20:50 fight-only on the arms' leaving builds; the STAND-IN bench via `sim:bench` ignored `--card` (its `runBuild`
  plays `newRun` without the starting-deck override, so the arms' builds did not hold the card): a tool defect, noted
  in section 8, and the bench is instead scored on the arms' own builds by a scratch script (`benchbuilds.ts`).
- 21:11 Lead Pipe uncapped, held from the start (expert, 300 runs): no fight gets longer (ordinary 3.77 to 3.76 turns,
  elites 4.51 to 4.54, the boss 7.98 to 7.95), survival +1.0 [-0.1, 2.1]. The cap had no job.
- 21:15 the committed bruiser with every bruiser change, offers as they come (paired with the census's forced bruiser):
  +2.3 points [-0.7, 5.3], the boss's best turn +1.7. Bad Temper was taken in 31 runs but played in 5 fights: 27 of
  its takes were the boss's rare reward on day 12 (rule 101), after the act. So in Act 1 a rare spike is almost never
  in the deck, and Act 1's growth is the uncommons' job (section 5.4).
- 21:20 Airtight Case at 3 + 3 a step: the strongest card measured (+12.3 points; +6.3 over an empty slot); its loose
  face drops to 2 + 2. 21:25 Dead to Rights does nothing in the expert's deck, which barely scries: queued in the forced
  legwork deck. 21:31 On the Payroll on the Paired count: twice the flat one's worth; it becomes the loose face.
- 21:50 the bench on the arms' own builds: Bad Temper +8.7 [6.1, 11.2] a fight, Bad Blood +5.3 [3.1, 7.6], flat On the
  Payroll +1.7 [-0.4, 3.8].
- 21:52 Dead to Rights in the forced legwork deck: +4.0 [-0.3, 8.3] points, a quarter of Bad Temper's effect; its loose
  face drops to cost 1. Re-read `owner-late-notes.md` before finishing: unchanged since the start.

## 0. In short

Every deck gets one play that makes each later turn of the fight stronger and asks nothing of the fight but its length.
Two of the five are existing rares reworked in place (Bad Temper, The Long Con); three take the slot of a rare that no
player takes; one uncommon (Bad Blood) takes the slot of an uncommon nobody takes.
Everything in the loose column is expressible in today's vocabulary except The Long Con's reach to Bleeding, which is one
line in `engine/statuses.ts`.

| deck | the spike (rarity; the slot) | loose | what multiplies it |
|---|---|---|---|
| Bruiser (boot) | **Bad Temper**, reworked (rare Habit; in place) | 3 energy (2 upgraded): "At the start of your turn, gain 2 Grit." | every hit (Flurry, Sucker Punch, Bar Brawl, Combination); **Knuckle Up** reworked as the multiplier (uncommon): "Gain 2 Grit, plus 1 for each Grit you have. Exhaust." |
| Grifter (lips) | **The Long Con**, widened (rare Habit; in place) | 2 (1): "Statuses on enemies do not drop." (Bleeding now too) | **Bad Blood** (uncommon Habit; Twist the Knife's slot), 1 (0): "At the start of your turn, apply 2 Bleeding to all enemies." Mark, Cheap Shot, Con Artist, Switchblade |
| Legwork (lens) | **Dead to Rights** (rare Habit; Ahead of the Story's slot) | 1 (0): "Whenever you scry, gain 1 Grit." | Peephole, Snoop, Canvass, Shoe Leather; Telegraphed's and Dragnet's hits |
| Fixer (key) | **On the Payroll** (rare Habit; Double Dealing's slot) | 2 (1): "At the start of your turn, gain 1 energy for each Paired card in your hand." | two-symbol key cards, The Fix Is In, Master Plan; Combination and Snap Judgment spend it |
| Scholar (book) | **Airtight Case** (rare Habit; Leap of Logic's slot) | 2 (1): "At the start of your turn, deal 2 damage to all enemies, plus 2 for each filled step." | the case itself: every step the scholar fills raises it |

Relics, where an elite's risk should pay (section 4): **Lead Pipe** uncapped; **Fighting Drunk** (rare, drinking): "At
the start of your turn, gain 1 Grit for each Drunk you have."; **Razor in the Hatband** (rare, grifter): "Whenever you
apply Exposed or Shaken to an enemy, apply 2 Bleeding to it."; **Bad Reputation** (boss): "At the start of your turn,
gain 2 Grit and apply 1 Grit to all enemies."; **Thermos** carries up to 10.

Caps (section 2): remove Mean Drunk's 4, Bad Temper's 5 and Lead Pipe's 4; rewrite constraint 22 to keep only what has a
job (a true infinite, and anything that outlasts the encounter); Thermos 3 to 10 for readability; keep Prize Belt's
loop guard, rule 160's 30 plays, the owner's Drunk 10 and Exhaust where it guards a loop or a lock; loosen Rap Sheet,
Index Box, Telegraphed, Case Board and Cross-Check; Eyes Open's upgrade is a text defect.

Probes (measured, section 5; Hard, dev[0..300), the expert first, one copy held from the start, paired by seed with
the same copy as a near-dead card):
- **Bad Temper** (loose) puts the expert's own builds on the census's targets at the boss: damage a turn 19.9 to 26.4,
  the best boss turn 38 to 60 at the median and 141 at most, growth inside a fight 1.19 to 1.96, the Ragman down on turn
  6.9 instead of 9.5; survival +6.3 [2.5, 10.1]. On the STAND-IN bench its builds score +8.7 [6.1, 11.2] a fight over the
  same builds without it, 3.6 times the owner's deck's edge. At 3 energy it costs 1.4 HP in an elite; at extra loose
  (2 energy) it pays there too.
- **Bad Blood** takes Bleeding from 5% to 20% of the boss's damage, survival +6.7 [2.8, 10.5], bench +5.3 [3.1, 7.6].
- **Airtight Case** at 3 + 3 a step is the strongest card measured (+12.3 [8.6, 16.1]; the only one worth more than an
  empty slot in Act 1, +6.3 [3.3, 9.4]) and every deck wants it: its loose face is two thirds of that.
- **On the Payroll** flat (+1 energy a turn) is a Block card for the expert (+3.0, bench +1.7, not significant); read on
  the Fixer's own number (energy for each Paired card) it is worth twice as much (+6.0 [2.3, 9.8]): that is the loose face.
- **Lead Pipe** uncapped makes no fight longer: the cap had no job.
- Against an empty slot, every spike but Airtight Case is about neutral over Act 1 (a 19th card costs the expert 6
  points), and mid gains three to five times what the expert gains (Bad Temper: 19.5% to 50.5%). Rares are almost never
  in an Act 1 deck before the boss (0.85 offered a run, 0.12 taken). So the spikes are Acts 2 and 3's power, chosen at
  the Act 1 boss and from elites, and they land only with the enemy growth the brief binds.

## 1. What the players do with the rares today (measured; the census files, Hard, dev[0..300))

Tallied from the census's own run files (`out/tdc/expert-hard.json` and the forced lines; my script
`scratchpad/rares.cjs`, take = taken / offered):

- **The shipped expert takes no rare Habit but Back Alley Rules.** 0 of 45 to 64 offers each for Bad Temper, Con
  Artist, The Long Con, Ahead of the Story, Case Board, Master Plan, Double Dealing, The Fix Is In, Eureka, Mind Palace,
  Old Partner and Night Shift; 0 of 57 for Dutch Courage, 0 of 51 for Leap of Logic, 0 of 49 for Snap Judgment. It takes
  the one-shot rares (Crime Scene 44 of 44, Everybody Freeze 52 of 63, Smoking Gun 38 of 54).
- **Held, the rare Habits are seldom played.** The forced grifter holds Con Artist in 41 leaving decks and plays it in 15
  fights; The Long Con in 20 decks, 5 fights; the forced bruiser holds Bad Temper in 31 decks and plays it in 1 fight
  (its trigger needs an enemy to put a status on you). Mean Drunk, at 1 energy, is played in 104 of the forced
  bruiser's fights.
- **Reading** (inferred): the rare slot of every deck is spent on cards that no line takes or plays, so the rarity
  where the owner wants the run to break holds nothing that breaks it. Some of this is the run policy's price of a Habit
  (it never takes one even when its text is strong); some is the cards (Bad Temper's trigger never comes). The probes
  below separate the two for the new texts: the card is held from the start, so whether T2 plays it and what it does
  are measured without the run policy's taste.

## 2. The cap audit

The test for every cap: does it do a job other than keeping the card weak? Three jobs count (the research's, 12.1, which
I hold to): a **true infinite** (a loop that would never end a turn), **anti-farm** (anything that leaves the encounter:
healing, gold, max HP, cards), and **readability** (a printed top the screen can show). Grit, Bleeding, Exposed, Shaken,
Drunk and Block all die with the encounter (rules 83, 97), so growth inside a fight farms nothing.

| cap or condition | verdict | the job it does, if kept | notes |
|---|---|---|---|
| Mean Drunk: Grit per Drink "if you have 3 or fewer Grit" (stops at 4) | **remove** | none: safety only (ruling 13), named by the owner | the bill already prices each drink (misses from Drunk 3, dead symbols from 4) and the owner's Drunk 10 stops the source. Uncapped it is still half a Bad Temper at best (section 3.1) |
| Bad Temper: "if you have 4 or fewer Grit" (stops at 5) | **remove** (the card is reworked; its old trigger came in 1 fight of 4,800) | none | if the builder keeps the old trigger anywhere, uncapped |
| Lead Pipe: "if you have 3 or fewer Grit" (stops at 4) | **remove** | none: Grit dies with the fight, so a farm of kills pays only inside it, where it ends the fight sooner | measured (5.4): held from the start, uncapped against capped, no fight gets longer (ordinary 3.77 to 3.76 turns, elites 4.51 to 4.54, the boss 7.98 to 7.95) and survival moves +1.0 [-0.1, 2.1]. Nothing to farm, and nobody lingers |
| Bible constraint 22 (ruling 13): "no card or relic heals you or grows you by the turn or by the kill without limit inside an encounter" | **rewrite**, number kept | the part with a job: healing and anything that outlasts the encounter | proposed sentence: "No card or relic gives you anything that outlasts the encounter (healing, gold, max HP, cards) without limit by the turn, the kill, a drink, a status or a spend; growth that ends with the encounter (rule 97) has no limit, and lint 12 and rule 160 bound what one turn can do." Dime Novel (6 HP an optional step, bounded by the steps) and Shoeshine Kit (once a case) already meet it |
| Thermos: unused energy carries "up to 3" | **loosen to 10** | readability: the same printed top as the hand (rule 18) and Drunk (rule 81), so the screen's energy counter has a top | banked energy dies with the fight; banking is skipping plays while enemies hit you, which is a choice, not a stall. Probe to run when it lands: Thermos at 10 held from the start, expert, Hard; the fight lengths must not rise |
| Prize Belt: +1 spend limit on a kill "if your spend limit is 2 or less" | **keep** | a true loop: with Double Shift and kills that refill, the spend limit would climb without end in a crowd; and the spend limit is the case's pace, which the owner wants kept easier than fighting, not trivial | it is a cracking engine, not damage, so it is outside the owner's complaint |
| Rule 160: 30 plays a turn | **keep** | the true infinite (Combination with a zero-cost draw loop) | the one cap the census names as having a job |
| Drunk 10 (rule 81) | **keep** | the owner's rule (BRIEF 5.3: "You refuse to drink any more once you've hit ten") | binding |
| Knuckle Up's Exhaust | **keep in loose; drop on the upgraded face in extra loose** | with the rework (3.1) it doubles your Grit, and an un-Exhausted doubler played every shuffle grows the fight without end: Spire's Limit Break+ does exactly that, which is why extra loose may | today's +2 Grit Exhaust is Spire's Inflame in all but a Power's name: fair |
| Dutch Courage's Exhaust | **keep in loose; drop on the upgraded face in extra loose** | once a fight keeps "your Drunk becomes Grit" a single big moment to read | without Exhaust it is a 0-cost Grit-for-Drunk played every shuffle: strong, not a loop (it draws nothing) |
| Exhaust on Bluff, Everybody Freeze, Deduce, Crime Scene, Under the Table, Marked Bill, Snap Judgment, Double Shift, Black Coffee, Sacramental Wine, Bathtub Gin (base), Sneaky Pete, Off the Books (base), Clear Your Head | **keep** | each guards a real loop (energy and cards back, lint 12) or a lock of every intent | none is a damage card |
| Rap Sheet: energy "if Exposed, Shaken and Bleeding are each on at least one enemy" | **loosen** to "if Exposed and Bleeding are each on at least one enemy" | (a condition, not a cap) | the narrowest condition in the game; the two statuses that pay in damage keep its grifter job. With The Long Con widened and Bad Blood, it fires every turn for a built grifter, which is the point |
| Index Box: Both "if your hand shows all 5 symbols" | **loosen to 4** different symbols | (a condition) | 4 is Hunch's number (rule 26), so a player reads one threshold in two places |
| Telegraphed: the second pair "if your window holds 4 or more cards" | **loosen to 3** | (a condition) | Snoop's own Scry 3 opens it the turn you play both, so the bridge works with the starter |
| Eyes Open: energy if the window holds 4, **5 upgraded** | **text defect: fix** | (a condition) | an upgrade that asks more is worse in a thin window (act1-rulings item 15: the upgraded face is never worse). Both faces read 3; the upgrade's Scry 4 is its gain |
| Case Board: spend limit +1 "if your window holds 4 or more" | **loosen to 3** | (a condition) | cracking; the case side keeps its multipliers (research 12.8) |
| Cross-Check: draw 2 "if your window shows 4 or more different symbols" | **loosen to 3** | (a condition) | |
| Lateral Thinking: energy "if the other cards in your hand show 4 or more different symbols" | **keep** | (a condition) | the scholar's own number, Hunch's 4 |
| Twist the Knife: Fill 1 "if the target has 4 or more Shaken" | **replaced** by Bad Blood (3.2) | | 0 of 65 offers taken by the expert, 0 of 63 by the owner's deck |
| Elementary, Theory (at most 5 symbols), Every Angle (4 statuses), Closing In (a case's steps), Paper Trail (the window) | **keep the counts**; the fix is elsewhere | readability: each counts a quantity the screen shows | they are ceilings, not caps; they stop being dead ends when the engines multiply them (Paper Trail, for one, as hits rather than one hit: a body for Grit; left to the dead-end designer) |
| Flashlight, Ashtray, Union Card thresholds; turn-1 relics (Bellboy's Tip, Forged Warrant, Skeleton Key, Pawn Ticket); Hip Flask, Breath Mints, Typewriter; Throw Him Out, Brass Tacks, Back Alley Rules on a kill; Rotgut; Old Partner; the Paired cards; Process of Elimination's and Clear Your Head's "up to" | **keep** | the card's or relic's shape (its identity, not a limit on its size) | |
| Hand of 10 (rule 18), spend limit at least 1 (rule 23) | **keep** | rules of the table | |

## 3. The spikes, deck by deck

Each card: its two faces as core data (the DSL of `content-noir/src/dsl.ts`) and the sentence core's renderer prints,
then the decision it makes, what it does when it works, when it pays, its floor, and loose against extra loose. A Habit
stays until the encounter ends (rule 5) and returns to the deck after it (rule 97), as every Habit does.

The arithmetic used throughout (inferred, rules 13, 65, 73, 77): a Habit played on turn t first acts at the start of
turn t+1. "Grit-turns" are the sum over turns of the Grit on hand; each is one point of damage on every attack hit that
turn. The expert's deck lands about 2.5 attack hits a turn at the boss and a committed bruiser about 4 (inferred from the
census's damage a turn over its per-hit numbers; a guess within a hit).

### 3.1 Bruiser (boot): Grit, grown every turn and then multiplied

**Bad Temper** (rare Habit; boot, key; reworked in place). The old text ("Whenever an enemy applies a status to you, if
you have 4 or fewer Grit, gain 1 Grit") fired in 1 fight of 4,800; the name fits the new one better: his temper gets
worse every round.

| | loose | extra loose |
|---|---|---|
| base | cost 3: `habit(3, { on: "turnStart", when: null, effect: [gainGrit(2)] })`: "At the start of your turn, gain 2 Grit." | cost 2, gain 2 |
| upgraded | cost 2, gain 2 | cost 2, gain 3 |

- **The decision on the turn it is drawn.** Three energy is the whole turn: no Block, no blow. Play it and take this
  enemy turn's hit for every turn after, or spend it (boot, key) and keep the turn. In an ordinary case of 3 turns it is
  worth about 6 Grit-turns (2 on turn 2, 4 on turn 3: about 15 damage at 2.5 hits); in an elite of 5 it is 20 Grit-turns;
  in a boss of 9, played on turn 2, it is 56. So the read is the fight's length, which the player knows from the case.
- **When it works.** Measured, one copy from the start, the expert's own mixed deck (5.1): at the boss, damage a turn
  19.9 to 26.4, the best turn 38 to 60 at the median and 141 at most, growth inside a fight 1.19 to 1.96, the Ragman down
  on turn 6.9 instead of 9.5, Grit 6 or more as turn 6 starts in 83% of boss fights (1% before). Fight only, the same
  builds hit the census's committed-build targets: damage a turn 25 / 60, best turn 65 / 92 / 143. One fight on the
  Roofs reached 56 Grit. In an elite at 3 energy it costs 1.4 HP for 0.4 turns; at 2 energy (extra loose) it pays there
  too (-1.1 HP, -0.8 turns).
- **Pays later.** Nothing the turn it lands; from turn 2 on, more each turn.
- **Floor.** Two symbols when spent; a turn's Block lost when played early in a short case.
- **Who else wants it.** Every deck with multi-hits: Legwork's Telegraphed and Dragnet, Grifter's Bar Brawl (bridge),
  the Fixer's borrowed Flurry and Double Cross. A Scholar that took Theory.
- **A common becomes the pick.** Once it is in, Flurry (common, 3 x 3) is worth more than a second rare: each Grit is 3
  more damage a play.

**Knuckle Up** (uncommon Skill; boot; reworked in place: the multiplier, Spire's Limit Break with Inflame's floor).

| | loose | extra loose |
|---|---|---|
| base | cost 1: `face(1, [gainGrit({ base: 2, per: 1, of: grit })], ["exhaust"])`: "Gain 2 Grit, plus 1 for each Grit you have. Exhaust." | the same |
| upgraded | cost 1, base 3, Exhaust | cost 1, base 3, **no Exhaust** |

The count is read as the operation runs (rule 68), before the gain, so the card doubles the Grit you have and adds 2.
- **Decision.** Play it now for today's floor (+2), or spend it and hope to draw it again when the Grit is built. It
  leaves the deck when played, so the later you play it, the more it gives: a timing decision of the kind Spire's
  Limit Break makes.
- **When it works.** Bad Temper on turn 2, Knuckle Up on turn 6 (Grit 8): Grit 18. Flurry upgraded then hits (4 + 18) x 3
  = 66, or 99 on an Exposed target, for 1 energy (inferred). Spit on Your Hands spent twice, then Knuckle Up: 2 + 2 = 4
  Grit, where today's text gives 2 more (inferred).
- **Pays now** (+2 at worst) and more later. **Floor:** today's card.

**Mean Drunk** (uncommon Habit; lips; cap removed, the owner's named example).

| | loose | extra loose |
|---|---|---|
| base | cost 1: `habit(1, { on: "drinkPlayed", when: null, effect: [gainGrit(1)] })`: "Whenever you play a Drink card, gain 1 Grit." | gain 2 |
| upgraded | cost 0, gain 1 | cost 0, gain 2 |

- **Decision.** Each drink is now Grit for the rest of the fight, against the bill: from Drunk 3 an Attack may miss,
  which is the one card the Grit feeds. One drink a turn keeps Drunk near 1 (it drops 1 a turn) and never misses; a
  Drink 2 a turn climbs. Iron Liver (pay to hit), Rosa's Tab and the Fixer's held cards (rule 169) are the answers.
- **When it works** (inferred). A drink a turn over a 9-turn boss is 36 Grit-turns, about 90 damage at 2.5 hits: half of
  Bad Temper for a third of the energy, but only in a deck that holds four or more drinks. In the census it was played
  in 104 of the forced bruiser's fights and reached its stop of 4 in 30 (measured).
- **Pays later**, a little each drink. **Floor:** a lips symbol; a turn's energy when played.

### 3.2 Grifter (lips): Bleeding that grows, and statuses that stay

**The Long Con** (rare Habit; lips, key; widened in place). Today: "Exposed and Shaken on enemies do not drop." The census
probes show Exposed that lasts is worth 5 to 14% of boss damage (measured), and BRIEF 5.8's own ruling (Exposed
outlasts its turn) takes part of this card's job. Widened, it becomes the grifter's multiplier: every stack of Bleeding
you put on stays, and ticks every enemy turn.

| | loose | extra loose |
|---|---|---|
| base | cost 2: `statics(2, { mod: "enemyStatusesStay" })`, the static now also skipping Bleeding's drop: "Statuses on enemies do not drop." | cost 1 |
| upgraded | cost 1 | cost 0 |

- **New mechanic.** Small: `engine/statuses.ts` `bleed()` skips its `changeStacks(..., "bleeding", -1)` for an enemy
  while `enemyStatusesStay` is in force, and `text/render.ts` prints the new sentence. No rule changes: rule 77's "then
  loses 1 stack" is what the card's text overrides, as rule 76's drop is today. Worth it: it turns the three Bleeding
  cards that exist (Mark, Cheap Shot, Mutual Friend) into a plan without a new card.
- **Decision.** Two energy now or a Mark now. Con first, Mark next turn: the Mark's 4 is 4 every enemy turn for the rest
  of the fight (32 over 8 enemy turns, against 10 today; inferred). Mark first: 4, 3, 2, 1.
- **When it works** (inferred). With Bad Blood below, each enemy carries 2 more Bleeding each turn and loses none: turn k
  ticks 2(k - 1), 72 over a 9-turn boss, to every person in the room; with one Mark on turn 3, about 100 to the boss
  (the Ragman has 165 on Hard). Exposed that stays makes every attack x1.5 for the fight.
- **Pays later. Floor:** Exposed and Shaken stay (today's whole card); two symbols.

**Bad Blood** (uncommon Habit; lips; new, in Twist the Knife's slot). Spire's Noxious Fumes, uncommon there too.

| | loose | extra loose |
|---|---|---|
| base | cost 1: `habit(1, { on: "turnStart", when: null, effect: [apply("bleeding", 2, allEnemies)] })`: "At the start of your turn, apply 2 Bleeding to all enemies." | apply 3 |
| upgraded | cost 0, apply 2 | cost 0, apply 3 |

- **Decision.** One energy for a fight-long tick against a Block card now. Against one big enemy it is slow; against a
  crowd (the cellar's rats, the Ragman's Debtors, an elite's returning wave) it is the best card in the deck.
- **When it works.** Measured, one copy from the start, the expert (5.1): Bleeding goes from 5% to 20% of the boss's
  damage and from 3% to 13% of an elite's, with 7.7 stacks on the board as turn 6 of a boss starts (fight only; 1.6
  before); the boss 1.1 turns shorter and 4.1 HP cheaper, elites 1.7 HP cheaper. Mid's survival 19.5% to 40.0%. Without The Long Con the stack grows by 1 a turn (2 on, 1 off): turn k ticks k,
  44 over a 9-turn boss per enemy (inferred). Every application is a status applied to each enemy (rule 79), so Con
  Artist deals 3 and Switchblade 2 to each enemy each turn too.
- **Pays a little now, more later.** **Floor:** 2 to every enemy from the next turn, which finishes rats and Debtors.
- **Who else wants it.** Any deck that meets crowds; Bruiser's Bar Brawl team; Legwork's Dragnet.

### 3.3 Legwork (lens): the more you know, the harder you hit

**Dead to Rights** (rare Habit; lens; new, in Ahead of the Story's slot: 0 of 52 offers taken by the expert, 0 of 47 by
the forced legwork).

| | loose | extra loose |
|---|---|---|
| base | cost 1: `{ ...face(1, []), passives: { triggers: [{ on: "scried", when: null, effect: [gainGrit(1)] }], statics: [] } }`: "Whenever you scry, gain 1 Grit." | cost 1, gain 2 |
| upgraded | cost 0 | cost 0, gain 2 |

Measured at cost 2 (1 upgraded) in its own deck (5.4) it was about a quarter of Bad Temper's effect in the expert's, so
its loose face costs 1 (inferred from Bad Temper, where the cost moved the card more than the Grit did), and extra
loose doubles the Grit.

- **Decision.** Its own energy against the scries it will feed. It makes Peephole (0 energy, Scry 2) a free Grit and
  Snoop, Canvass, Shoe Leather and Coffee Royale grow the fight: every scry card in the deck changes worth the turn it
  lands. With BRIEF 5.12's scry (every revealed card shown at once, so scrying twice is better than once) the scries are
  the plays a legwork deck makes anyway.
- **When it works.** Measured at cost 2, one copy from the start, the census's forced legwork (5.4): survival +4.0
  [-0.3, 8.3], the Ragman 0.6 turns sooner, the best boss turn +5.0, growth 1.34 to 1.51, Grit 6 or more at a boss's
  turn 6 in 9% of fights (0% before); played in 55% of boss fights. In the expert's deck, which barely scries, nothing
  (-0.7). The forced legwork line takes Attacks first and few scry cards, so this is its floor in a legwork deck; one
  built on Peephole, Snoop and Canvass scries about twice a turn (guess) and gets a Bad Temper fed by its own plays,
  with the deck's hits multiplying it: Telegraphed's four, Dragnet's one per enemy.
- **Pays later. Floor:** a lens symbol; Snoop alone gives a Grit a turn it is drawn.
- **Why Grit and not a legwork number.** I looked for a window quantity that grows turn on turn and found none: the
  window shrinks by every draw, scry cannot sit in a passive (lint 11) and Paper Trail counts it once. Grit is the one
  accumulator the vocabulary has that every hit reads. The road in is the deck's own (scrying), so it is not "Spit on
  Your Hands again". The other non-Grit option, "Whenever you scry, deal damage to all enemies equal to your window", is
  Field Glasses grown up: strong, flat, never larger on turn 8 than on turn 2.

### 3.4 Fixer (key): the payroll

**On the Payroll** (rare Habit; key, key; new, in Double Dealing's slot: 0 of 46 offers taken by the expert; a
cracking engine where the case side keeps Master Plan and The Fix Is In).

| | loose | extra loose |
|---|---|---|
| base | cost 2: `{ ...face(2, []), passives: { triggers: [{ on: "turnStart", when: null, effect: [gainEnergy({ base: 0, per: 1, of: { count: "pairedInHand" } })] }], statics: [] } }`: "At the start of your turn, gain 1 energy for each Paired card in your hand." | cost 1 |
| upgraded | cost 1 | cost 0 |

I first wrote it flat ("You get 1 more energy each turn", `energyPerTurn` +1) and probed both (5.1). The flat one is a
plain card: the expert spends its energy on Block, the boss lasts as long, and in Act 1 it is worth less than an empty
slot (-3.0 points). The Paired one is the Fixer's own number, swingier, and better even in the expert's deck, which is
no pair deck: the boss 5.6 HP cheaper (against 3.3), the best boss turn +7.8 (against +4.5), survival +6.0 [2.3, 9.8]
against the dead copy. Rule 13 starts start-of-turn effects after the draw, so it reads the hand just drawn; a Pocket
card held Paired counts (rule 8).

- **Decision.** Two energy and a card now for energy every later turn by how the hand falls: break-even on the second
  turn after it lands. Play it in an elite or a boss; spend it (two keys) in a 3-turn case. Once it is in, every
  two-symbol key card is worth more (Gumshoe, Inside Man, Sleeve Card), and The Fix Is In (Paired cards stay in hand)
  makes the count climb turn on turn.
- **When it works.** Measured, one copy from the start, the expert (5.1): played in 87% of boss fights; the boss 0.4
  turns shorter and 5.6 HP cheaper, damage a turn +1.7. Inferred: with Master Plan (every drawn card Paired) it is 5
  energy a turn, a rare-and-rare combo the owner's "breaking the game a little" allows; with Combination (4 a card
  played) every extra energy is about 4 more damage.
- **Pays later. Floor:** two keys when spent.
- **Why not Deva Form.** Spire's Deva Form grows its energy every turn. That needs a count of turns a Habit has been in
  play, which the vocabulary does not have (no Count reads the turn, only `turnIs`). It would be a new mechanic worth a
  rule only if On the Payroll measures flat; at loose it does not need it.
- **The risk.** Every deck wants energy, so it may be an always-pick: the shipped policy took 42 of 45 offered, in a
  deck that is no pair deck (measured). The owner's note allows a rare that is simply always welcome ("you never are sad
  to pick up a fucking adrenaline"); the Paired count at least makes it better in the Fixer than anywhere else.

### 3.5 Scholar (book): the case closes in

**Airtight Case** (rare Habit; book; new, in Leap of Logic's slot: 0 of 51 offers taken by the expert, 0 of 43 by the
owner's deck).

| | loose | extra loose |
|---|---|---|
| base | cost 2: `{ ...face(2, []), passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "damage", amount: { base: 2, per: 2, of: { count: "filledSteps" } }, times: 1, target: allEnemies }] }], statics: [] } }`: "At the start of your turn, deal 2 damage to all enemies, plus 2 for each filled step." | base 3, per 3 (the measured arm) |
| upgraded | cost 1 | cost 1, base 3, per 3 |

Measured at 3 + 3 (5.1): the strongest card of the probes, worth more than an empty slot even in Act 1, and played by an
expert who is no scholar. So the loose face is two thirds of it (inferred) and the measured numbers are extra loose.

- **What it changes.** For the scholar, a spend is no longer a blow given up: every step it fills raises what the room
  takes each turn. That turns the census's spend-or-play tax around for the one deck that is weak in fights. It is not
  an attack (rule 64): Grit and Exposed do not change it and Block absorbs it, so it is a system of its own, multiplied by
  the case's progress and the size of the crowd, not by Grit.
- **Decision.** Two energy now for a per-turn hit on everyone that grows with the case. It is worth most where the case
  is long and the room is full: the boss (five steps), an elite (three or four steps and a Defeat), the cellar.
- **When it works.** Measured at 3 + 3, one copy from the start, the expert (5.1): the boss 1.5 turns shorter and 4.9 HP
  cheaper, damage a turn 19.8 to 26.0, growth 1.77, elites 0.6 turns shorter and 2.1 HP cheaper; Act 1 survival 98.0%.
  Inferred at loose: a boss case filling a step every turn or two gives 2, 4, 6, 8, 10 a turn to each enemy, about 45
  to the boss and as much again to his Debtors over 9 turns.
- **Pays a little now, more later. Floor:** 2 to every enemy a turn from the next turn, and a book symbol.
- **Who else wants it.** Everyone: every deck fills steps. That is its risk (an always-pick across decks, "samey"),
  which is why loose holds it at two thirds. A scholar fills the most steps soonest, so it is still the scholar's best.

## 4. Relics: what an elite is risked for

The owner: "elites drop better gear (they drop artifacts, the things that you will need to empower your build)". An
elite's relic is a choice of two (ruling 23), so a rare relic that breaks a deck is what makes the red pencil worth it.

**Lead Pipe** (uncommon, bruiser; cap removed): "Whenever an enemy is defeated on your turn, gain 1 Grit." Extra loose:
gain 2. Crowds become fuel: the cellar's rats and the Ragman's Debtors each pay a Grit. Measured (5.4): uncapped, it
adds Grit 6 or more as a boss's turn 6 starts in 14% of fights (5% capped) and makes no fight longer.

**Fighting Drunk** (rare drinking relic; new, the ninth drinking relic, or Breath Mints' slot if the count must hold).
`{ on: "turnStart", when: null, effect: [gainGrit({ base: 0, per: 1, of: { count: "drunk" } })] }`: "At the start of your
turn, gain 1 Grit for each Drunk you have." Extra loose: "gain 1 Grit, plus 1 for each Drunk you have."
- Rule 13 reads Drunk and drops it before start-of-turn effects, so the Grit is the Drunk after the drop.
- The drinker's Demon Form, and the drawback is built in: the Drunk that pays the Grit is the Drunk that makes Attacks
  miss. A Drink 2 a turn climbs about 1 Drunk a turn: by turn 6 Drunk 5 (40% miss, 20% dead symbols) and 15 Grit gained
  (1 + 2 + 3 + 4 + 5; inferred). Half the hits miss and the other half hit for 15 more. With Iron Liver (pay 1 to hit) it
  breaks the game; without it, it is a gamble. That is the owner's "drink cards can be more powerful than otherwise would
  be because of the drawback" (BRIEF 5.3), carried into a relic.

**Razor in the Hatband** (rare grifter relic; new, in Forged Warrant's slot; Forged Warrant's free first turn can move to
the neutral uncommons if the builder keeps it). Two triggers, each filtered so it cannot feed itself (rule 79):
`{ on: "statusApplied", to: "enemy", status: "exposed", when: null, effect: [apply("bleeding", 2, subject)] }` and the
same for `"shaken"`: "Whenever you apply Exposed or Shaken to an enemy, apply 2 Bleeding to it." Extra loose: 3.
- Spire's Champion Belt for Bleeding: every status card becomes a Bleeding source. Sweet Talk (starter) bleeds 2;
  Rumor Mill against three people is 6 applications, 12 Bleeding; Get Under His Skin 4. With The Long Con none of it
  drops.

**Bad Reputation** (boss relic; new, in Violin Case's slot, the fifth "+1 energy and a drawback"). `{ on: "turnStart",
when: null, effect: [gainGrit(2), apply("grit", 1, allEnemies)] }`: "At the start of your turn, gain 2 Grit and apply 1
Grit to all enemies." Extra loose: gain 3.
- Spire's Brimstone. A Demon Form for any deck, paid in a room that grows too: by turn 6 you have 10 more Grit on every
  hit and each enemy 5 more on each of his. A multi-hit deck wins the race by a mile; a scholar or a fixer loses it. That
  is a boss relic as a real choice, and the only one here that grows. Grit applied to an enemy is a status you apply
  (rule 156), so Con Artist deals 3 to each enemy each turn on top: a joke the rules already allow.
- Taken after the Act 1 boss, so it is read in Acts 2 and 3 only.

**Thermos** (rare; loosened): "Unused energy carries over to your next turn, up to 10." With On the Payroll it banks a
boss-turn of energy (section 2).

## 5. Probes (measured; Hard, dev seeds, the shipped run policy, no refit)

### 5.0 How they were built

The three I thought strongest going in were the two Demon Forms that need no new mechanic (Bad Temper, Bad Blood) and
the Fixer's (On the Payroll), with Bad Temper also at its extra loose numbers; Airtight Case, Dead to Rights, On the
Payroll's Paired face, Lead Pipe uncapped and the committed bruiser followed. Measured, the three strongest are Airtight
Case, Bad Temper and Bad Blood. A new text cannot enter the reward pool without a
build, so each probe puts one copy in every run's starting deck (`--card bad_temper`) and gives that copy the new text
by `--content cards.bad_temper.base=…` and `.upgraded=…`. The comparator is the same copy with Bad Temper's own text:
T2 plays it now and then and it almost never fires, and its two symbols spend, so the difference between the arms is
the new text alone, with the slot, the symbols and the deck's size held equal. Scripts: `scratchpad/probe/arms.sh`,
`drive.sh`, `after.sh`, `extra.sh`; the reading script `read.cjs` (my files, outside the tree).

- No refit: the run policy is the shipped table. It took every Bad Temper and Bad Blood offered beyond the starting copy
  (46 of 46 each; 48 of 48 at extra loose), 45 of 45 Airtight Cases, 42 of 45 Paired On the Payrolls and 14 of 42 flat
  ones, and none of the Dead to Rights in a deck that barely scries, so it reads the new texts by their features.
- **The slot's own cost** (measured, expert, dev[0..300), paired with the census's `expert-hard.json`, which holds no
  extra card): the near-dead copy costs 6.0 points of survival [2.3, 9.8] and 5.2 HP of act damage [2.4, 8.0]. A 19th
  card that does nothing is a real cost in Act 1 (the memory's "an A/B neuter hides slot cost"). So every arm is
  given twice below: against the dead copy (the text's worth) and against no card at all (whether a player should
  take it in Act 1).
- Expert first, 300 runs; mid after, 200 runs (dev[0..200)). Fight-only (`sim:damage fight`): 40 of each arm's leaving
  builds into the three elites and the three boss forms, 1 shuffle, 70 HP on day 11 with the late flags, every symbol
  step asking 99. The STAND-IN bench: 30 of each arm's leaving builds scored on the ten harder fights (5.3).
- "Against no card" is paired by seed with the census's `expert-hard.json` where an interval is given; where none is,
  it is the arm's difference less the dead copy's own cost (inferred).

### 5.1 Whole runs, the expert (measured; Hard, dev[0..300); intervals 95%)

| arm (B), against the dead copy (A) | won B-A | won against no card | act damage B-A (against no card) | elite: HP, turns B-A | boss: HP, turns B-A; the Ragman fell | boss: damage a turn | best boss turn med / P90 / max | growth t7-8 / t1-2 | played in (ordinary / elite / boss fights) |
|---|---|---|---|---|---|---|---|---|---|
| A: the dead copy | 85.7% | -6.0 [-9.8, -2.3] | 78.4 (+5.2) | 11.3 HP, 5.18 turns | 23.0 HP, 9.40 turns; turn 9.45 | 19.9 | 38 / 51 / 84 | 1.19 | 15 / 43 / 10% |
| **Bad Temper** loose (3; 2) | **+6.3 [2.5, 10.1]** | +0.3 [-3.2, 3.9] | -0.1 [-2.2, 2.1] (+5.1) | +1.4 [0.3, 2.5] HP, -0.41 | -3.2 [-4.4, -2.1] HP, -1.95; turn 6.88 | 26.4 (+6.5 [5.9, 7.1]) | **60 / 84 / 141** | **1.96** | 26 / 74 / 95% |
| **Bad Temper** extra loose (2; 2 and +3) | **+8.7 [4.5, 12.8]** | +2.7 [-0.9, 6.2] | -5.0 [-7.2, -2.8] (+0.2) | -1.1 [-2.1, -0.1] HP, -0.77 | -5.3 [-6.5, -4.1] HP, -2.30; turn 6.36 | 28.8 (+8.9 [8.3, 9.5]) | 66 / 91 / 133 | 1.86 | 47 / 87 / 97% |
| **Bad Blood** loose (1; 0) | **+6.7 [2.8, 10.5]** | +0.7 [-2.8, 4.1] | -4.9 [-7.1, -2.7] (+0.3) | -1.7 [-2.6, -0.8] HP, -0.37 | -4.1 [-5.2, -3.0] HP, -1.06; turn 8.15 | 22.1 (+2.3 [1.9, 2.7]) | 40 / 54 / 79 | 1.51 | 46 / 83 / 97% |
| **On the Payroll**, Paired (2; 1), the loose face | **+6.0 [2.3, 9.8]** | 0.0 | -6.4 [-8.4, -4.4] (-1.3) | -0.2 [-1.1, 0.8] HP, -0.07 | -5.6 [-6.8, -4.5] HP, -0.44; turn 8.53 | 21.5 (+1.7 [1.3, 2.1]) | 46 / 61 / 98 | 1.36 | 13 / 53 / 87% |
| On the Payroll, flat +1 energy (2; 1), dropped | +3.0 [-0.4, 6.4] | -3.0 [-6.7, 0.7] | -4.2 [-6.0, -2.3] (+1.0) | -0.1 [-1.0, 0.7] HP, +0.07 | -3.3 [-4.4, -2.3] HP, -0.22; turn 8.86 | 20.9 (+1.1 [0.7, 1.4]) | 42 / 55 / 98 | 1.34 | 11 / 49 / 88% |
| **Airtight Case** at 3 + 3 a step (2; 1), measured as the extra loose numbers | **+12.3 [8.6, 16.1]** | **+6.3 [3.3, 9.4]** | -8.9 [-11.1, -6.8] (-3.8 [-6.3, -1.2]) | -2.1 [-3.1, -1.1] HP, -0.64 | -4.9 [-6.0, -3.9] HP, -1.48 | 26.0 (+6.2 [5.7, 6.7]) | 46 / 61 / 101 | 1.77 | 33 / 75 / 98% |
| **Dead to Rights** (2; 1), in the expert's deck | -0.7 [-3.7, 2.4] | -6.7 | -0.2 [-1.7, 1.3] (+5.0) | +1.4 [0.6, 2.3] HP, +0.23 | -0.2 [-1.1, 0.7] HP, -0.20 | 20.5 (+0.5) | 38 / 53 / 84 | 1.26 | 5 / 11 / 23% |

- **Bad Temper does what the owner asked, in the fights it is for.** At the boss it moves every line the census set:
  damage a turn 19.9 to 26.4, the best turn 38 to 60 at the median and 141 at most, growth 1.19 to 1.96, the Ragman down
  2.6 turns sooner; Grit at 6 or more as turn 6 starts in 83% of boss fights (1% before). At 3 energy it costs a turn in
  an elite (1.4 HP more, though 0.4 turns shorter) and T2 still plays it in 74% of them; at 2 energy it pays there too.
  **The cost moved it more than the Grit number did**: the extra loose arm is mostly the cheaper base face.
- **Bad Blood is the best value of the three**: one energy, played nearly every elite and boss fight, a fifth of the
  boss's damage from Bleeding (5.2% before; the census's target for a committed grifter is 30%), and cheaper elites
  (-1.7 HP). It does not make a big turn (the best boss turn moves 3): Bleeding is a steady system, not a burst. That is
  the multiplier's job (The Long Con widened, Razor in the Hatband), which this probe cannot reach without the engine
  line.
- **On the Payroll, flat, was not a spike**: the expert spends a flat extra energy on Block, the boss costs 3.3 HP less
  and lasts as long, and in Act 1 it is worth less than an empty slot (-3.0 points). **Read on the Fixer's own number**
  (energy for each Paired card in hand) it is worth twice as much in the same deck (the boss 5.6 HP cheaper, the Ragman
  0.9 turns sooner, survival +6.0) and it is swingy, which is what the owner asked of a rare. That is the loose face now.
  Its damage still comes from what the deck plays with the energy; the Fixer's pop is a combo (Master Plan, Combination),
  not a number on the card.
- **Airtight Case is the strongest card measured, and too strong at those numbers for loose.** It is the only spike worth
  more than an empty slot in Act 1 (+6.3 points, 3.8 HP less over the act), it pays in elites (-2.1 HP) and at the boss,
  and the expert plays it in 98% of boss fights. Every deck fills steps, so it is not a scholar's card but everyone's: an
  always-pick that makes decks alike. Its loose numbers drop to 2 + 2 a filled step (inferred: about two thirds of the
  measured damage, still above Bad Blood) and the measured 3 + 3 is its extra loose.
- **Dead to Rights does nothing in a deck that does not scry.** The expert's deck scries about once a turn at most
  (Snoop), T2 plays it in 23% of boss fights and it is worth nothing (-0.7). That is the card working as written: it is
  a legwork rare. Its probe in the forced legwork deck is in 5.4.
- **Against an empty slot** every other spike is about neutral over Act 1 (act damage +0.2 to +5.1, survival -3.0 to +2.7),
  because Act 1's ordinary cases and elites are too short to repay a Habit and Act 1 on Hard is already easy for the
  expert (census). Each one moves HP from the boss to the elites and the first turns. That is Spire's Demon Form in Act 1;
  the bench (5.3) and Acts 2 and 3 are where they are meant to pay.

### 5.2 Fight only, and mid (measured)

Fight only, 40 leaving builds of each arm (Hard; Big Sal, the Peacoat, the School; the Vault, the Roofs, the Cage):

| arm | elites: turns, HP | the Peacoat's turns | boss: turns, HP | the three forms' turns | boss: damage a turn med / P90; best turn med / P90 / max | Grit (boss) at t6, most | Bleeding on enemies at t6 (boss) |
|---|---|---|---|---|---|---|---|
| the dead copy | 5.6, 7.8 | 6.7 | 9.5, 12.1 | 9.4 / 10.0 / 9.0 | 21 / 40; 43 / 57 / 80 | 0.8, 10 | 1.6 |
| Bad Temper | 5.1, 9.3 | 5.7 | **7.5**, 12.4 | 6.9 / 8.8 / 7.0 | **25 / 60; 65 / 92 / 143** | 9.0, 56 | 0.8 |
| Bad Blood | 5.3, 7.3 | 5.9 | 8.4, 9.4 | 8.8 / 8.2 / 8.2 | 22 / 43; 47 / 61 / 76 | 1.0, 6 | 7.7 |
| On the Payroll | 5.8, 8.2 | 7.0 | 9.6, 11.4 | 9.3 / 10.7 / 8.8 | 20 / 42; 47 / 64 / 71 | 0.6, 5 | 1.3 |

Bad Temper alone puts the expert's mixed builds on the census's targets for a committed build at the boss (damage a turn
25 / 60 against the target's 25 / 60; best turn 65 / 92 / 143 against 60 / 100 / 150; the Ragman on turns 7 to 9 against
6 to 7). The Roofs' 56 Grit is a 14-turn fight's Bad Temper: lingering paid nothing there (the fight cost 24 HP).

Mid (200 runs, paired against its own dead copy): survival 19.5% to **50.5%** with Bad Temper (+31.0 [23.5, 38.5]; the
boss 2.2 turns shorter and 6.4 HP cheaper), **40.0%** with Bad Blood (+20.5 [13.2, 27.8]) and 30.5% with On the Payroll
(+11.0 [4.2, 17.8]). Mid gains three to five times what the expert gains, because mid dies at the boss and a Demon Form
is a boss card. Each weaker preset still pays more (mid 50.5% against the expert's 92.0%), but the gap narrows: skill
matters less once the spike is in. Read with section 8: the spikes land with enemy growth or not at all.

### 5.3 The STAND-IN bench: what the builds that took them leave Act 1 with (measured)

Thirty of each arm's leaving builds (Hard, dev[0..300), evenly spaced among the won runs), scored on the ten harder fights
by the expert on 2 shuffles each, from 70 HP; each build scored with the spike's text and again with the dead copy's,
paired by build (`benchbuilds.ts`; a build's value is minus the mean HP a fight, a death 100 more; higher is better).
The census's scale for reading it: the owner's deck, the strongest line found, scores +2.4 [-1.1, 5.9] over the
expert's builds.

| builds of | with the text | the same builds, dead copy | paired | where it pays (HP a fight, text against dead) |
|---|---|---|---|---|
| the dead copy (base) | -24.8 [-29.7, -19.8] | | | |
| Bad Temper (loose) | **-16.4 [-19.0, -13.8]** | -25.1 [-29.1, -21.0] | **+8.7 [6.1, 11.2]** | the Peacoat 54.6 to 32.9, the Cage 32.6 to 26.1, the water tower 26.1 to 18.1 |
| Bad Blood | -21.1 [-26.2, -16.0] | -26.4 [-32.1, -20.8] | **+5.3 [3.1, 7.6]** | the Peacoat 52.1 to 42.4, the Cage 38.2 to 32.5, Big Sal 22.2 to 19.2 |
| On the Payroll (flat, dropped) | -26.1 [-30.4, -21.9] | -27.8 [-32.9, -22.8] | +1.7 [-0.4, 3.8] | the Cage 37.3 to 33.2; nothing else |

The Paired On the Payroll and Airtight Case were measured after this bench was queued and are not on it.

- **This is where the spikes are worth taking.** In Act 1 each is about neutral against an empty slot (5.1); on the
  harder fights that stand in for Act 2, Bad Temper is worth 3.6 times the owner's deck's whole edge, and it is the
  first thing measured that makes a leaving build score clearly above the expert's (the census found every line's
  leaving build within the noise of the expert's). The bench's hardest fight, the Peacoat's Block against Two Swings,
  falls by 22 HP a fight: a built deck that grows outruns a fight that is long because it is hard.
- Inferred: a deck that took its spike leaves Act 1 for an Act 2 sized by Spire's shape with a real margin; a deck that
  never built does not. That is the brief's "a deck that never built falls behind, a deck that built still feels broken".

### 5.4 The Lead Pipe stall probe, the committed bruiser, and Dead to Rights in a legwork deck (measured)

- **Lead Pipe uncapped** (held from the start by both arms; the expert, 300 runs): ordinary turns 3.77 to 3.76, elites
  4.51 to 4.54, the boss 7.98 to 7.95; survival +1.0 [-0.1, 2.1]; Grit 6 or more as a boss's turn 6 starts in 14% of
  fights against 5%. Nobody lingers to farm kills, and uncapping it alone moves little. Lead Pipe from the start is
  itself strong (the expert survives 97.7% against 91.7% with no relic): its value was never the cap.
- **The committed bruiser with every bruiser change** (the census's forced bruiser flags; Bad Temper, Knuckle Up and
  Mean Drunk reworked, Lead Pipe uncapped; offers as they come; paired with `forced-bruiser.json`): survival +2.3
  [-0.7, 5.3], act damage -1.1 [-2.4, 0.2], the boss's best turn +1.7, Grit 6 or more at a boss's turn 6 in 6% of fights
  (0% before). Bad Temper was in 31 leaving decks and played in 5 fights: 27 of the takes were the boss's rare reward.
  Without the rare in the act, Knuckle Up's multiplier has little Grit to double and Mean Drunk needs drinks.
- **Dead to Rights in the forced legwork deck** (the census's forced legwork flags, one copy from the start at cost 2,
  paired with the same deck holding the dead copy): survival 51.0% to 55.0% (+4.0 [-0.3, 8.3]), act damage +0.2
  [-1.3, 1.7], the boss 0.29 turns shorter, the Ragman 0.59 sooner, the best boss turn 32.9 to 37.9, damage a turn
  +1.3 [0.8, 1.8], growth 1.34 to 1.51; played in 55% of boss fights, 24% of elites. A quarter of Bad Temper's effect:
  the forced line scries little. Hence the loose face at cost 1 (3.3).

## 6. What the builder needs

- **Slots and rarity.** No deck's count moves: 4 common, 6 uncommon, 3 rare each (bible section 4). Reworked in place:
  Bad Temper, Knuckle Up, Mean Drunk, The Long Con. Replaced: Twist the Knife (by Bad Blood), Ahead of the Story (Dead to
  Rights), Double Dealing (On the Payroll), Leap of Logic (Airtight Case). Relics: Lead Pipe and Thermos in place; Razor
  in the Hatband for Forged Warrant (rare grifter), Bad Reputation for Violin Case (boss), Fighting Drunk added to the
  drinking relics (8 to 9; or for Breath Mints).
- **Rarity, by the owner's lean.** Every rare above does something no common does and is the swingiest card of its deck.
  Each deck's common becomes the right pick once its rare is in: Flurry after Bad Temper, Cheap Shot after The Long Con,
  Peephole after Dead to Rights, Pick the Lock after On the Payroll, Cross-Reference after Airtight Case.
- **Engine.** One line for The Long Con (3.2) and its rendered sentence. Everything else is data.
- **Bots.** No bot defect found. The shipped run policy reads the new texts by their features: it took every Bad Temper
  and Bad Blood offered (46 of 46 each), 42 of 45 On the Payrolls (Paired) and 45 of 45 Airtight Cases, and none of the
  Dead to Rights in a deck that does not scry, which is right. T2's Habit leaf (`habitWorth`: one turn played with and
  without the Habit, times the turns left) prices growth linearly, so it undervalues a Demon Form's later turns, yet it
  plays each spike in 87 to 98% of boss fights and seldom in 3-turn cases (Bad Temper 26%, at 2 energy 47%). The one
  close call: at 3 energy it plays Bad Temper in 74% of elites, where it costs 1.4 HP; that is a real trade a player
  makes too, not a habit no competent player has. A refit is still needed once the cards land (they change what a deck
  is worth), and the fire census (`pnpm sim:coverage`) must show each played in whole runs.
- **Wiki and manual.** Card text is rendered from data; the wiki's card pages regenerate. Constraint 22's new sentence
  (bible section 5) and The Long Con's static description (`ops.ts` V34b) change; no rule number changes.
- **Tests.** Each reworked card's behaviour test: Bad Temper's Grit on turn 3 after a turn-1 play is 4; Knuckle Up at 5
  Grit gives 12; Mean Drunk past 4 Grit still gains; The Long Con keeps an enemy's Bleeding through its tick; Bad Blood
  ticks k on turn k with nothing else; Airtight Case's damage after two filled steps is 6 to each enemy; On the
  Payroll gives 2 energy on a turn that starts with two Paired cards in hand; Dead to Rights gives 1 Grit for each scry
  that revealed a card, none for a scry of an empty draw pile (rule 90, V24); Lead Pipe past 4 Grit. Fire census for each.
- **Pictures** (for `art-topup-2.md`; the builder copies them, since I write one file):
  - `card.bad_temper`: check the existing picture; repaint only if it shows a man being grabbed or jeered rather than
    seething. "Augie at a bar rail, knuckles white on the brass, a vein at his temple; the bartender has stepped back."
  - `card.bad_blood`: "A cut lip and a slow drip onto a tiled washroom floor, a straight razor folded on the sink edge;
    seen from the doorway, low light."
  - `card.dead_to_rights`: "Augie leaning on a desk under a green lamp, a photograph pinned under one finger, looking
    straight at a sweating man across from him."
  - `card.on_the_payroll`: "A desk sergeant's hand closing over a folded bill passed under a ledger, a precinct clock
    behind; nobody's face in frame."
  - `card.airtight_case`: "A cork board of photographs and string, every pin tied in to one face at the centre; a hand
    pushing the last pin home."
  - `relic.fighting_drunk`: "A dented hip flask with a boxer's taped knuckles around it, on a bar towel."
  - `relic.razor_in_the_hatband`: "A grey fedora turned over on a table, a thin razor tucked under the band, catching a
    streetlight through the blinds."
  - `relic.bad_reputation`: "A newspaper front page with Augie's blurred photo and the headline 'HARROW'S HARD MAN', a
    cigarette burn through the corner."

## 7. Loose and extra loose: which the owner will prefer

| card or relic | loose | extra loose | which I expect the owner to prefer, and why |
|---|---|---|---|
| Bad Temper | 3 (2): +2 Grit a turn | 2 (2): +2, upgraded +3 | **extra loose.** Measured: at 3 it is a boss card that costs HP in elites; at 2 it pays in elites too, and the elite route is where the owner wants a strong player ("you want to be playing a more risky Act 1 intentionally") |
| Knuckle Up | 2 + your Grit, Exhaust both faces | upgraded without Exhaust | **extra loose**: an un-Exhausted doubler is the "pop off" moment he described (Limit Break+), and it needs Grit first, so it never carries a deck alone |
| Mean Drunk | +1 Grit a drink | +2 | **extra loose**: he named this card; a drink a turn at +2 is a full Demon Form paid for with the bill |
| The Long Con | 2 (1); statuses on enemies, Bleeding too, do not drop | 1 (0) | **loose**: at 2 energy it is already the grifter's multiplier; the cheap face would put it in every deck that applies one status |
| Bad Blood | 1 (0): 2 Bleeding to all a turn | 3 a turn | **loose**: measured, it is the best value per energy of the probes already; 3 a turn makes it the pick in every deck, which is his "samey" |
| Dead to Rights | 1 (0): +1 Grit a scry | 1 (0): +2 | **extra loose**: it only works in a scrying deck, so the bigger face does not leak into other decks, and measured at cost 2 it was the weakest spike in its own deck |
| On the Payroll | 2 (1): energy for each Paired card | 1 (0) | **loose**: energy is everyone's; the cheap face is an always-pick |
| Airtight Case | 2 (1): 2 + 2 a filled step to all | 3 + 3 (the measured arm) | **loose**: measured at 3 + 3 it is the strongest card here and every deck wants it |
| Lead Pipe | +1 Grit a kill | +2 | either: it barely moves (measured) |
| Fighting Drunk | Grit = your Drunk, each turn | 1 + your Drunk | **extra loose**: the drink's bill stays the brake |
| Razor in the Hatband | +2 Bleeding on Exposed or Shaken | +3 | loose |
| Bad Reputation | +2 Grit a turn, enemies +1 | +3 for you | **extra loose**: a boss relic should be the most broken thing in a run, and the room grows with you |
| Thermos | carry up to 10 | the same | (one number) |

Overall I expect him to prefer **extra loose** on the first runs. Everything he said about damage asks for more pop, not
less (the Mean Drunk cap, "nothing that feels like it's going to absolutely pop off", "games are meant to feel like
you're breaking the game a little bit"), and the measured loose Bad Temper is the cautious Demon Form: worth it only in
a boss. The exception is the cards every deck wants (Bad Blood, On the Payroll, Airtight Case, The Long Con's cheap
face): at extra loose they become the pick in every deck, and the decks start to look alike, which is the owner's oldest
complaint ("too samey"). So the extra loose tuning should go further on the deck-bound spikes and the boss relics and
stop at loose on the universal ones. That is a guess about a person; the two tunings exist so that he can say.

## 8. Risks and open

- **The spikes raise the floor more than the ceiling at today's enemies** (measured, 5.2): mid's Act 1 survival goes
  19.5% to 50.5% with Bad Temper held from the start, the expert's 85.7% to 92.0%. They must land with the enemy growth
  the brief binds (Spire's shape), or Hard stops being what the owner played. Re-measure each weaker preset after both.
- **In Act 1 a rare is almost never in the deck** (measured, the census's expert, Hard, dev[0..300)): 0.85 rare
  cards are offered a run before the boss and the expert takes 0.12; the committed bruiser took Bad Temper on the
  boss's reward (day 12) in 27 of 31 runs. So the rare Demon Forms are Acts 2 and 3's cards, chosen at the Act 1 boss
  (rule 101's three rares), and an elite's 10% rare odds (rule 123) are what put one in Act 1. Act 1's own growth is the
  uncommons' job: Bad Blood is one (measured), Knuckle Up and Mean Drunk need Grit or drinks first and moved the
  committed bruiser little alone (+2.3 points [-0.7, 5.3]). If the card designers want Act 1 itself to spike for every
  deck, each deck needs an uncommon grower of Bad Blood's size; I did not design those (fewer, sharper).
- **The probes hold one copy from the start**, which a real run does not; they measure what the text does when held,
  not how often it is held. The bench reads the builds that hold it (5.3).
- **Grit is two decks' currency** (Bruiser and Legwork). The road in differs (Bad Temper's turns, a scry), but a player
  may read Legwork's spike as "the bruiser's again". The non-Grit alternative is in 3.3.
- **Not probed:** The Long Con widened (it needs its engine line), Razor in the Hatband, Fighting Drunk, Bad Reputation
  (a boss relic, read only in Acts 2 and 3), Thermos at 10, Knuckle Up alone. Each is expressible (The Long Con after
  its line) and should be probed the same way before it ships.
- **Bad Reputation and Con Artist.** Grit applied to an enemy is a status you apply (rule 156), so Con Artist deals 3
  to each enemy each turn on top. The rules allow it; the builder should confirm the wiki's example reads it so.
- **A tool defect** (found here, not fixed: I change no code): `sim:bench` ignores `--card`. Its `runBuild`
  (`packages/sim/src/bench.ts`) plays `newRun` without the starting-deck override that `playMeasuredRun` honours, so a
  bench of an arm with `--card X` scores builds that never held X unless offered. My bench numbers come from a scratch
  script that scores the arms' own builds. Another run on this machine was using `sim:bench --card` at the same time
  and will have met the same thing.
- **Load.** The machine ran at load 170 to 440 from other runs. Every number here is deterministic by seed; only the
  times suffered. The bench smoke test briefly overlapped one probe run.
