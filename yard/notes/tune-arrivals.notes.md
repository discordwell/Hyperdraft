# tune-arrivals: people who come in during your turn do not attack at once (2026-12-06)

The owner (BRIEF 5.8, 2026-12-06): "when you defeat the current enemy and new enemies come in, they should not attack
right away." The maintainer's reading: people who come in during your turn, because the room was cleared or a step
called them, do not act in the enemy turn that follows; they show what they will do on the turn after.

## Start

- Merged `hyperdraft-yard-design-64a80661` into `yard-core2` (BRIEF 5.8 and 5.9 only). The rulings file is the same
  in both trees.
- As built: `addEnemy` (core/src/engine/encounter.ts) shows an arrival's intent for this turn when it comes in during
  the player's turn, and `enemyPhase` (enemy-turn.ts) runs every enemy on the board as the enemy turn began, so the
  newcomer acts at once. Who it covers: a cleared room's wave (rule 180), a step's call (rule 138), an elite's or
  boss's last wave again (rule 182), an on-fill "arrives", and any arrival a card, relic, delayed effect or turn-start
  trigger makes in your turn. Arrivals in the enemy turn (the Scene's rats, an enemy's Call the Boys, a wave on its own
  turn) already show their first intent at rule 53 and first act in the next enemy turn.

## Plan

1. Engine: an enemy that comes in during your turn is marked `justIn`; it takes no part in the enemy turn that
   follows (its Block stays, it does not bleed, it does not act), shows at once the intent of the turn after (rolled
   with that turn's key), keeps it through rule 53 and drops the mark there.
2. Rules 47, 51, 54 (and 177, 180, 182 cross-read) reworded keeping their numbers.
3. Observation: `EnemyView.justIn`, the plan's actor `justIn`; the forecast leaves a just-in enemy out of Incoming and
   reads its intent's numbers as they would land in the enemy turn after. Client ask written.
4. Tests: a regression test that fails on the old behaviour; the old tests that held the old rule rewritten.
5. Measure, expert first, paired on dev seeds; resize what leaves its band.

## Built (uncommitted until measured)

- Engine: `EnemyState.justIn` (SCHEMA 10). `addEnemy` in your turn marks it and shows the intent of turn + 1 (rule 48's
  key names that turn); `enemyPhase` skips it whole (Block kept, no bleed, no act: rules 72 and 77 say "for an enemy,
  when it acts"); rule 53's `showIntents` keeps its intent and clears the mark.
- Forecast: a just-in enemy, on the board or brought in by the end of your turn, never comes to act on the copy; its
  entry is read on the copy as the enemy turn leaves it, with your Exposed and Shaken dropped once more (the end of
  your next turn), so its numbers are what the turn after lands if nothing changes. `nothing` is null while it still
  stands and the case goes on. The plan's arrivals are now always just in (acts false, hits 0); `hiddenPick` is never
  given (kept in the type for the client's compile).
- Rules: rule 54 rewritten, its number kept: "One that arrives during your turn is **just in** ("not this turn"): it
  sits out the next enemy turn, showing now its intent for the one after. One that arrives during the enemy turn, such
  as the drain's rats, shows its first intent with the others (rule 53) and acts in the next enemy turn." Rules 47, 51,
  53, 154 and 180 are unchanged: 54 is the exception to 51 and 53 as it already was for enemy-turn arrivals, and 154
  already counts only enemies that will live to act. I first wrote clauses into 47, 51, 53, 154 and 180 too: the manual
  went to 12,259 words (the cap is 12,000; it stood at 11,986), and the order rules are quoted twice there. Now 11,999,
  with the manual's opening dropping "the wiki plays them through as worked examples" (said in manual.ts's cut list).
- Observation: `EnemyView.justIn`, `PlanActor.justIn`; the text game: "just in, does not act this turn (rule 54);
  next turn: intends ...". Client ask written (gameplay-client-asks.md); art line `ui/glyph.just_in` (art-topup-2.md).
- Tests: a regression test that fails on the old engine (core enemy-turn.test.ts, checked by swapping the old files
  back in); verify/waves.test.ts gains a cleared room, a step's call at the end of the turn (the plan) and a boss's
  wave coming again; a truth test over random encounters (protocol truth/just-in.test.ts: a just-in enemy never comes
  to act, the plan lands nothing of it, its shown move is the one it keeps); the old tests that held the old rule now
  hold the new (Sorkin's Vault's Ragman, Big Sal's Call the Boys now on turn 3, the plan's called arrivals, the wiki's
  rule 155 test, the 4a enemy simulator's turn order and its held-over intent).
- Two bot behaviour tests moved for a real reason, not a defect: with Sal sitting his first turn out, the expert talks
  terms on turn 1 (presets.test.ts: one Get Under His Skin played for its Shaken, the other spent on the talk, never
  both stacked) and spends Con Artist on the talk rather than play it in a fight that is no longer long (leaf.test.ts:
  the talk asks 4 there so the fight stays long, which is what that test reads).
- Lint 8 fast reading: Big Sal's office 15 -> 22 (his Shakedown lands on turn 2 after a Grab's Exposed; ceiling 33).
- Wiki examples: exposed-rounds-down (Sal sits turn 1 out; Shakedown 12 and Punch 10 on turn 2, 22) and
  on-fill-and-swap (the Jungle's first bull lanterns up on turn 2, clubs on turn 3; the case ends at 62, was 51).

## What it moves (measured; the shipped run table, not refit; dev[0..300), paired by seed, B - A with 95% intervals)

Before: HEAD 3617e4ec played from a copy of its tree; after: this change. `sim:fights`, the same seeds.

**The expert first** (its own route):

| | old rule | just in | B - A |
|---|---|---|---|
| won | 298 (99.3%) | 297 (99.0%) | -0.3 [-1.0, 0.3] points |
| act damage | 60.2 | 56.0 | -4.2 [-5.2, -3.2] |
| ordinary fights: clean (0-1) / median / mean / P90 / 11+ | 24% / 4 / 5.4 / 12 / 15% | 28% / 3 / 4.9 / 11 / 13% | ordinary HP a run -3.3 [-4.1, -2.6] |
| ordinary turns: median / mean / one-turn closes | 3 / 3.4 / 1% | 3 / 3.4 / 1% | +0.0 |
| passed by fighting | 0 of 2098 | 1 of 2097 | |
| boss (the cage, 274 fights): HP, mean turns | 22.3, 8.5 | 21.6, 8.4 | -0.8 [-1.4, -0.1] HP |
| boss, all forms: HP, median turns | 22.6, 9 | 21.6, 8 | boss HP a run -1.0 [-1.6, -0.3] |
| Rest a run (share of 4 days off) | 0.79 (19.8%) | 0.71 (17.8%) | -0.08 [-0.12, -0.05] |
| HP as the boss starts | 59.3 | 60.7 | +1.3 [0.9, 1.8] |

- Where the ordinary half-HP comes from (paired by case): the Jungle -1.9 [-2.4, -1.5] (Dot's bedroll calls the yard
  bulls; the first bull no longer clubs the turn he comes), Somebody's Been in Her Room -1.4 [-1.9, -1.0] (the
  Ragpicker the floorboard calls), Fulton Street -0.5 [-0.8, -0.3], the Anchor -0.4 [-0.8, -0.0]; every other case
  within its interval of 0. These are the cases where a step's call, or the kill that clears the room, brought people
  in who hit at once. Why it is easier, not harder: the rule takes one enemy turn of the newcomers' hits off every
  early call, and nothing was added in its place.
- **The expert's ordinary fights moved toward the rulings' lines**, which the economy step left overshooting (clean
  22.8% against 30-40, median 4 against near 2, mean 5.5 against about 4): now 28%, 3, 4.9, 11+ 13%. Length is
  unchanged (median 3, mean 3.4, one-turn 1%), inside its band.

**Every elite** (`--run elite=1000`, the risky route):

| | old rule | just in | B - A |
|---|---|---|---|
| won | 290 (96.7%) | 287 (95.7%) | -1.0 [-3.7, 1.7] points |
| act damage | 78.0 | 71.8 | -6.2 [-8.3, -4.1] |
| elite fights, HP / turns (mean) | 18.0 / - | 16.3 / - | elite HP a run -3.5 [-5.4, -1.6] |
| Big Sal's office: HP mean (median), turns mean (median) | 18.3 (16), 5.17 (5) | 14.9 (11), 5.51 (4) | -3.4 [-4.9, -2.0] HP |
| Twelve Dollars and a Watch | 17.7 (13), 6.63 (6) | 17.8 (12), 6.43 (5) | -0.0 [-1.1, 1.0] |
| boss on that route, HP / turns | 19.4 / 8.4 | 19.3 / 8.3 | -0.3 [-1.1, 0.5] |
| ordinary on that route: clean / median / mean | 30% / 3 / 4.4 | 35% / 3 / 3.9 | |
| Rest a run | | | -0.22 [-0.30, -0.14] |

- Big Sal is the case the rule reaches most: the talk's call brings Sal, who now sits his first turn out, so the
  expert talks on turn 1 (he did before too, 1.1) and his Shakedown lands a turn later; his fight is bimodal (median
  turns 4, mean 5.5). Both elites stay inside the elite band (5 to 6 turns, 10 to 18 HP), so neither is resized.
  The boss's last wave coming again (rule 182) moved the cage by 0.8 HP on the expert's route and nothing measurable
  on the risky one: the Ragman's returning Debtors were never his damage (Shove 0.2 to 0.3 HP a fight).

**Mid** (the check that skill pays): won 169 -> 172, +1.0 [-4.1, 6.1] points; act damage 105.4 -> 101.9, -3.4
[-5.0, -1.9]; ordinary 10.0 -> 9.4 HP (clean 11% -> 14%, median 8, 11+ 38% -> 34%); the boss 36.7 -> 37.4 HP, 122 ->
118 of its deaths. Mid still pays about twice what the expert pays in ordinary fights and dies in 43% of runs.
Newcomer and careless were not rerun: the rule reaches every preset the same way, and the gap above them is large.

**The build each leaves with** (the expert, STAND-IN bench, dev[300..348), 48 builds each side, both on their own
rule): deck 16.9 cards, 2.2 -> 2.3 upgraded, 1.5 relics; bench -26.7 [-29.8, -23.6] -> -25.6 [-28.6, -22.6]. The
builds are the same shape; the bench's own Sal fight is easier under the rule (27.1 -> 21.6 HP), which is most of
the bench's move, so the bench reads no change in the build.

**Refit: not run.** The rule changes no card, relic or day's payout: an ordinary fight costs 0.5 HP less, an elite
1.7 to 3.4 HP less, Rest is taken 0.08 a run less. The policy's prices of an elite and of Rest move by about that
much, inside the noise the economy step found in its labels; the refit with better labels is that step's open item 1
and is the next step's to run. Every run-level number above is read on the shipped table.

**Speed**: the first expert run read 2.87 s a run against 1.36 because a copy of the tree was being written beside it;
the every-elite and mid runs, alone, read 1.96 / 1.97 and 1.46 / 1.49 s: no cost.

## Done (2026-12-06)

- `pnpm game` and `pnpm game:soak` green; the trace re-recorded (the game changed: 101 of 101 items differ, every
  encounter where someone came in during a turn); `pnpm game:frames` written, with a new tag `just-in` (two frames).
- Sim: `frames.ts` tags `just-in` (README's vocabulary), and the search's state keys (`model.ts`) carry the mark, so
  two states that differ only in it are not merged.
