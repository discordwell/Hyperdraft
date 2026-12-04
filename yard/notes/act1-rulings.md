# Act 1: the maintainer's rulings (2026-12-04)

These rule on `act1-diagnosis.md` (the merged list; item numbers are its own), with `act1-diagnosis-sim.md` and `act1-diagnosis-content.md` behind it. They are the brief for the Act 1 retuning. The retuning starts only after the bots run (`bots-check.md`) has landed, and measures everything with its presets and tools on the fixed simulator.

The owner's words that bind here (`docs/yard/BRIEF.md` 1.4 and 5): "Enemies keep coming until the mystery is resolved"; "Elite encounters: defeat the elite and also resolve the symbols"; "about one win in four for a competent first-time player"; "skill must pay off"; and, of an earlier game, cards that were "too samey and not game-changing enough".

## The target (item T)

The target stays: the calibrated newcomer survives Act 1 about 80% of the time (accept 78 to 85% on the confirm pool), the expert 95% or more. The boss holds the largest share of the newcomer's deaths, each elite about 3%, and ordinary cases together may hold a real share (see below). The diagnosis could not reach this with numbers because health is never scarce: a normal case costs about 1 HP and heals 5, so the newcomer meets every elite and the boss nearly full. So the retuning does not inflate the boss to reach 80%. It gives the act's ordinary cases the power to hurt, and then sizes the elites, the boss and the heals around a newcomer who often arrives hurt.

Acts 2 and 3 are built for 57% and 55% after it. If the finished Act 1 lands above 85% for the newcomer with the right shape, say so and stop: the shape matters more than the last five points, and pilot 2's model players are the second opinion.

## Rulings

| # | Ruling |
|---|---|
| 1 | **Do it.** The Ragman fights after "Read the debts" in the content form (Count It Twice 7 twice, Foreclose becomes Hooked Pole, 140 HP), then resize once the newcomer arrives hurt: boss band 8 to 10 turns, 24 to 31 HP lost by the newcomer. |
| 2 | **Do it.** The Peacoat at 42 HP. |
| 3 | **Do it**, in the lint-safe form (Big Sal 36 HP, "Past the door" 2 symbols, Shakedown 8). A 12-turn damage race is not a good elite. Its danger comes back through the newcomer arriving hurt, not through length. Resize after the attrition work so each elite sits in its band (5 to 6 turns, 14 to 21 HP, about 3% deaths for the newcomer) and the expert still pays about 10 HP. |
| 4 | **Do it, last.** The case heal is sized after ordinary cases can hurt, so that health lost in a bad fight is still mostly missing at the next one (a heal of 2 or 3 against a mean cost near 5), and Rest has a job. Then revisit the boss heal: health should carry some skill into Act 2 (today 3 HP of a 15 HP gap survives the 75% heal). |
| 5 | **Do it.** The Water Tower asks for kills. |
| 6 | **Do not**, as written. Superseded by the attrition work below. |
| 7 | **Reopened.** The refuter showed the measured cost was the bots stalling. After the bots run it can be measured. The owner's design is that enemies keep coming until the case is cracked, so reinforcements while steps stand unfilled are the first lever for attrition, not the last. |
| 8 | **Do it.** Rebuild the midpoint (the Jungle under the Viaduct) as the act's set piece: a threat the case cannot be closed before, inside the incoming bands, that costs the newcomer about what an elite costs in turns without an elite's deaths. |
| 9 | **Fix the cause, then measure.** Study is the only sensible day because health is never scarce and the Fence sells little a day is worth. After attrition and the heal are in: for the newcomer the best off-duty action by lookahead should be something other than Study on at least 30% of off-duty days, and "always Study" should beat the fitted policy by no more than 5 points. If it still fails, change Study itself (one upgrade a visit, or a gold cost) and Fence prices, by measurement. |
| 10 | **Doing it** (the bots run). |
| 11 | **Do it: spends must stay alive in elite and boss fights.** The owner's sentence is "defeat the elite and also resolve the symbols", so the default is that an elite's or boss's Defeat goal stands beside its symbol steps and the case closes when both are done, in either order. Prototype it against the smaller rule (symbols spent while a Defeat step is current are held for the next step), measure the share of turns with no progress, fight length and the play-or-spend split at three skills, and keep the one that reads in one sentence and leaves the fewest dead turns. 11b (Defeat step last) is dropped. |
| 12 | **Do it** after the five decks are measured under the new act: the Grifter gets damage through its own idea (statuses that pay in damage), not a plain Attack copied from the Bruiser. |
| 13, 14 | **Do not.** |
| 15 | **Do it, properly.** Every payoff card has a floor on both faces; the upgraded face is never worse at any state than the base. |
| 16, 17 | **Do it.** This is the owner's standing complaint. Every card in the Act 1 reward pool must be worth taking in Act 1 by lookahead for at least one deck at some skill, or it is reworked, or it moves to a later act's pool. Merge the same-template pairs and spend the freed slots on cards that change how a turn or a fight is played. Black Coffee gets a new job. A new or reworked card is done only when the bots play it in runs (the fire census) and its picture brief is written for the art top-up. |
| 18 | **Do it.** Also make every Act 1 case reachable: no run starts the Ragman's Cart or the Paddy Wagon today. |
| 19 | (a), (b) **do it**. (c) The size of Reeling is decided with pilot 2's players using the knob; the default stays "the first Attack misses". (d) **Do it**: one Act 1 enemy pours a drink, so the bill comes due often enough to be learned. |

## The attrition work (new; items 5 to 8 and T), as the owner corrected it on 2026-12-04

The owner (`docs/yard/BRIEF.md` 5.2): "Ordinary cases do not need to cost health. They should always have the potential. If your build is strong for where in the game you are, then you can get by but if you get a good draw you can get by, but with randomness. Ordinary hallway fights should cost health and often can cost a lot of health."

So an ordinary case is tuned to a spread, not to a median band, and no case is a fixed tax. For the newcomer preset, over the ordinary cases of the act (the maintainer's numbers, to be adjusted by measurement; the owner's sentence is what binds):

- **Clean is real.** 15 to 30% of ordinary fights cost 0 or 1 HP.
- **Costing health is the usual case.** The mean is about 5 HP (7% of 70) and the median 3 to 5.
- **A lot happens.** One fight in ten costs 12 HP or more (P90 12 to 16), and an ordinary case can kill: up to about 1% of the newcomer's fights each, none for the expert.
- **The build against the day decides.** Ordinary cases get harder through the act (an early pool and a later pool, or cases that scale with the day). Split runs by how much the deck has grown by that day (rewards taken, upgrades, relics): the top third should get by on about half of what the bottom third pays, in the same cases on the same days.
- **The draw decides.** For one deck in one case, the spread across shuffles is wide: a good opening hand gets by clean, a bad one pays. Measure it as the spread of HP lost across reshuffled seeds with the deck and the case held fixed; if that spread is near zero the case is a tax or a non-event.
- **Skill pays.** The expert's mean is at most half the newcomer's and its clean share clearly higher; the careless preset pays clearly more.
- The cost comes from the game: enemy intents, arrivals, a clock. Stalling, Heat and the bill stay traces unless the case is built on them. No case closes in one turn more than about 5% of the time, and none is a non-event (a mean under 1 HP for the newcomer).

The levers, in the order to try them:

1. Enemies keep coming while steps stand unfilled (the owner's design), sized per case.
2. Enemies that act on turns 1 and 2 inside lint 8's bands, with enough HP that the starter deck does not clear the board on turn 1, and with intents that swing (a big hit telegraphed, a hit that grows, two enemies whose turns line up), so the hand a player draws matters.
3. Steps whose symbols cannot be met by one turn's two spends before any enemy has acted.
4. Defeat goals where the story wants a fight.

The incoming lint gains the on-fill reading the bots run adds, and every case passes both. Three to five new Act 1 pool cases may be written where the lead board repeats; each needs its scene written for the art top-up.

## Order of work

1. Rules: item 18, item 11's prototype and choice, item 19(d)'s enemy if it needs a rule.
2. Attrition: normal cases, the midpoint, the Water Tower, reachability, new cases.
3. Elites and the boss: items 1 to 3, resized under the new attrition.
4. Economy: the heals, then item 9.
5. Cards and relics: items 12, 15, 16, 17, and any relic the census shows never firing (Hair of the Dog).
6. Refit the run policy (`pnpm sim:fit`), then an independent check on the confirm pool at every preset against the target above, the fire census, the lints and the wiki.

After each step the run policy is refit and the numbers are taken on paired seeds; a step does not start until the one before it has its numbers.
