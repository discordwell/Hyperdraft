# MTG-10 report: a Magic combat model that agrees with the engine, a block solver and an attack chooser

Branch `hd-w5/MTG-10`, base `876b24019` (wave 4 merged on `hd-bots`; its code is `ce560a848`'s). No player meets this unit yet: MTG-11 seats it.

## What a caller sees now

- `src/ai/mtg/combat.py` (new; no `src/ai/mtg/__init__.py`, the folder imports as a namespace package): `snapshot_of`, `resolve`, `best_blocks`, `best_attack`, `default_score`, the legality the model reads (`attack_is_legal`, `may_block`, `blocks_are_legal`), and `plan_blocks` / `plan_attack`, which return what the search found.
- Three new test files under `tests/ai/mtg/` (1,165 tests).
- Nothing else changed: no engine, server, legacy bot or recording file, and no existing test's outcome.

## Commits

| Commit | Step |
|---|---|
| `474dddeec` | Steps 1-3: the model, `resolve`, the solvers and score as first written, and the differential test |
| `93ed33b91` | Steps 4-6 tested: the solvers against a brute-force search, the cuts, ties, the score, `snapshot_of` |
| `57964cd5f` | Step 7: fifteen puzzles and the three `puzzles.yaml` combat positions |
| `b56c26042` | Step 8: pruning for the 8-attacker worst case (82 s became 0.1 to 43 s), faster `_compose` |
| `c06c00cc7` | Step 8: tied block branches that would lose the tie are dropped; the shadow departure named |
| `1d8d8a38f` | Fix, found by the remote suite run: a planeswalker dies the moment a hit takes it to 0 loyalty, as in the engine; the differential's positions no longer depend on the hash seed |
| this commit | the report |

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/ai/mtg/combat.py` (new) | 1,047 | 0 |
| `tests/ai/mtg/test_combat_differential.py` (new) | 521 | 0 |
| `tests/ai/mtg/test_combat_model.py` (new) | 249 | 0 |
| `tests/ai/mtg/test_combat_puzzles.py` (new) | 252 | 0 |
| `docs/draft-door/wave-5/reports/MTG-10.md` (new) | this file | 0 |

## Step 0's table

`<scratch>/engine_combat.py` builds each case with `_creature`'s method on a bare `Game`, declares through `CombatManager.run_combat` with sync handlers (its priority loops run the state-based check between the damage steps) and prints the result. Its output at the base (`step0.base.txt`) and at the head (`step0.head.txt`) is identical (`diff` prints nothing): the engine did not change. Every expectation of the brief held.

| Case | Expected (brief) | Engine at the base and at the head |
|---|---|---|
| a 4/4 blocked by two 2/2s, no trample | 2 and 2: both die | all three die; life 20 |
| a 5/5 trampler blocked by a 1/1 | 1 to the blocker, 4 to the player | the 1/1 dies; the 5/5 has 1 marked; defender 16 |
| a 3/3 trampler with deathtouch blocked by two 2/2s | 1, 1, then 1 to the player | all three die; defender 19 |
| a 2/2 first striker blocked by a 2/2 | the blocker dies first | the blocker dies, the first striker lives unmarked |
| a 2/2 double striker unblocked | 4 to the player | defender 16 |
| a double striker whose blocker died in the first-strike step | nothing in the regular step | the blocker dies; defender 20 |
| a 1/1 deathtouch blocker on a 5/5 | the 5/5 dies | both die |
| an indestructible 2/2 dealt 5 | survives with 5 marked | survives with 5 marked |
| the same, dealt 1 by deathtouch | survives | survives with 2 marked (raised to its toughness) |
| a 2/2 lifelink blocker dealt lethal by a 3/3 | its controller gains 2 | defender 22 |
| an unblocked 3/3 lifelink on a planeswalker with 4 loyalty | loyalty 1, gains 3 | loyalty 1; attacker 23 |
| a lone blocker on a menace attacker | refused | `check_blocks` refuses it ("… has menace: block it with two or more creatures"); the attacker hits for 2 |
| a ground creature on a flyer; a reach creature on a flyer | refused; taken | `_block_refusal` gives the flying reason; `None` |

Each line is a case of the differential (`TABLE` in `test_combat_differential.py`, which also asserts the engine's result as written here), with six more for the edges between and within the damage steps:

- a planeswalker dead after first strike takes no regular damage, and its lifelink attacker gains nothing;
- a planeswalker one hit takes to 0 dies at once, so a lifelink hit declared after it is lost (life 20);
- declared before the killing hit, the same lifelink hit lands (life 22);
- a trampler's excess goes to the planeswalker it attacks;
- a player at 0 after first strike has lost, although lifelink then raises the life;
- a double-strike trampler gives an indestructible blocker that already has lethal damage nothing more in the regular step.

## As built

**Types** (frozen dataclasses, hashable):

- `Unit(id, seat, power, toughness, damage, keywords, can_attack, can_block, value, attacks_next_turn=True)`. `keywords` holds the ones of `KEYWORDS` it has, by `has_ability`; `unblockable` is recorded as `cant_be_blocked`. `can_attack` is `CombatManager._can_attack` for its controller now, and `can_block` is membership in `_get_legal_blockers` of its controller now. `value` is mana value plus power plus toughness, a placeholder MTG-11 replaces. Added to the brief's shape: `attacks_next_turn` (no defender and no "can't attack"), which the crack-back reads.
- `Snapshot(attacker, defender, units, life, planeswalkers)`, with units in battlefield order and planeswalkers as `(id, controller, loyalty)`.
- `Outcome(dead, damage, life, loyalty, lost, snapshot)`. `dead` holds the creatures and planeswalkers that died. Added to the brief's shape: `lost`, the players who were at 0 life or less at a check (lifelink after that check does not undo it, as in the engine), and `snapshot` (not compared), so that a score can read seats and values.

**Signatures**:

- `snapshot_of(game, attacking_seat: str) -> Snapshot`
- `resolve(snapshot, attacks, blocks) -> Outcome`
- `best_blocks(snapshot, attacks, score=default_score) -> Blocks`, and `plan_blocks` (a `BlockPlan`: blocks, outcome, score, `cut`, leaves)
- `best_attack(snapshot, score=default_score) -> Attack`, and `plan_attack` (an `AttackPlan`: attacks, the reply, outcome, value, the crack-back that lowered it, assignments tried and solved, `held`)
- `default_score(outcome, seat) -> float`

Shapes are MTG-9's contract: an attack is `((attacker id, player or planeswalker id), ...)`, and a block assignment is `((blocker id, attacker id), ...)`, with each attacker's blockers in declaration order.

**`resolve`** mirrors `_combat_damage_step` and `_deal_combat_damage`. First comes the check the declare steps' priority loops run. Then the first-strike step, only if an attacker or blocker has first strike or double strike, followed by the check. Then the regular step (creatures without first strike, and double strikers, still alive), followed by the check. In each step, attackers act in declaration order and then blockers do:

- An unblocked attacker deals its power to its defender.
- A blocked attacker with trample gives lethal damage to each blocker still alive, in order (toughness less damage marked, at most 1 with deathtouch), and the rest to its defender.
- A blocked attacker without trample splits its damage evenly among its blockers still alive, the remainder to the first. With none alive, it deals nothing.
- A blocker deals its power to its attacker if that attacker is alive.

Damage to a planeswalker removes loyalty, never below 0; a planeswalker at 0 dies at once, and damage to it afterwards does nothing. Lifelink gains its controller the full amount dealt to a player, a live planeswalker or a creature. The check: a player at 0 life or less has lost; a creature dies at toughness 0, or at lethal damage unless indestructible; a planeswalker at 0 loyalty dies. An attacker and its blockers fight alone, so `resolve` fights each attacker on its own (`_fight`, cached by the units' stats, which the solvers reuse) and adds the fights up step by step (`_compose`), where life, losing and planeswalker deaths are settled.

**Engine departures from the Comprehensive Rules**, each followed by the model and named in the module docstring:

1. Several blockers share an attacker's damage evenly, the remainder to the first. CR 510.1c lets the attacker choose.
2. Deathtouch raises the damage marked to the creature's toughness when it is dealt (MTG-16). CR 704.5h destroys the creature.
3. A planeswalker dies the moment a hit takes it to 0 loyalty, because `planeswalker.py`'s zero-loyalty interceptor (`:451-481`) reacts to that `COUNTER_REMOVED`. CR 704.5i makes this a state-based action after all combat damage is dealt at once. In the engine, a later attacker's damage to it in that step is lost, and so is that damage's lifelink. The order of attackers matters, and the model keeps declaration order. Probe: `<scratch>/walker_probe.py`.
4. A creature with shadow may block a creature without shadow, because `_block_refusal` checks only the attacker's shadow. CR 702.28b forbids this. Probe: `<scratch>/shadow_probe.py` prints `shadow blocker on a plain attacker: engine refusal None; model may_block True`.
5. `check_blocks` takes one creature declared as the blocker of two attackers, which then damages both, and it takes a creature with "can't block". The model allows neither. See "Engine findings".

**Pruning** in `best_blocks`. It assumes a monotone score: more of your creatures and life, fewer of theirs, never score lower, and damage marked on a survivor does not count.

- A chump is a group in which a blocker dies and the attacker lives. It is tried only when the attackers on the player could deal the defender's life or more unblocked (power, twice for double strike).
- Units equal in every field but id are tried once in each assignment, and so are identical attackers at one target.
- An attacker without trample orders its blockers only by which one comes first, and only when the split leaves a remainder. A trampler tries every distinct order.
- A group is dropped when a group of some of the same blockers does as well on that attacker: the attacker dies if it died, the dead blockers are among the other group's, and the life and loyalty lost are no more.
- Past 6 attackers or 6 blockers, the 6 most dangerous attackers meet the 6 most valuable blockers that can block one of them, and the rest go unblocked (`BlockPlan.cut`).
- A search of over 64 assignments looks at each attacker's best groups first (ranked by the fight alone, once per solver), most dangerous attacker first. It drops a branch whose bound is below the best found, or ties it and would lose the tie. The bound counts the attackers left as dead and harmless, and gives the defender all the life its free blockers could gain.

Ties go to fewer blockers, then to the earlier enumeration key, which comes from snapshot order and never from ids (`test_identical_assignments_break_ties_by_the_snapshot_order_not_ids`).

**The attack chooser and its crack-back.** It tries each subset of the creatures that can attack; past 8, the 8 with the most power go and the rest are `held`. Each attacker goes at the player or at one of the defender's planeswalkers, in a stable order (fewer at a planeswalker first, then fewer attackers), and at most 4,096 assignments are tried. With 8 attackers and one planeswalker there are 6,561; the 4,096 kept are every assignment with 0 to 2 attackers at the planeswalker and 1,024 of those with 3. The defender's reply is `best_blocks`, scored for the attacker.

The crack-back is the defender's next attack. Every surviving defender creature that can attack on its own turn may attack (untapped, damage gone). They attack the player only, not the attacker's planeswalkers. The attacker blocks with its creatures still untapped (those that stayed home, and attackers with vigilance) by `best_blocks`. The defender picks the crack-back that scores best for it. A creature no blocker can stop always attacks, one with no power never does, and the rest are tried in every subset. The attack's value is its score less what the crack-back loses it, so `min(before, after)`. No further turn is looked at. Ties go to fewer creatures sent, then to the earlier assignment.

The pruning is minimax with alpha-beta cutoffs and needs a zero-sum score, `score(o, attacker) == -score(o, defender)`, which `default_score` is. An attack is dropped when it cannot beat the best found; a tie counts when it would lose the tie. Each attack is bounded from above by its unblocked result, by the defender's greedy reply, and by the crack-back of the defender's creatures that no attacker here can kill, against an attacker that lost nothing and gained all its lifelink. The empty attack goes first, since it wins every tie. Where only a value is needed (the attacker's blocks inside a crack-back), the block search also drops branches that could only tie.

**The default score.** A win (the opponent lost, you did not) is `WIN` (the planner's 1e9), a loss is `-WIN`, and both losing is 0. Otherwise the score is the value of your surviving creatures less theirs, plus planeswalkers at 3 plus 1 per loyalty each, plus `life_value(yours) − life_value(theirs)`, where `life_value(L) = 40·(1 − e^(−L/5)) + 0.1·L`. A point of life is worth about 6.6 at 1 life, 3 at 5, 1.2 at 10 and 0.3 at 18: the race-clock idea of `mtg.md` §2, that a few points matter near lethal and little far from it. The score is antisymmetric.

## The differential's pool

- **Synthetic creatures.** Power 0-6 and toughness 1-6. Each keyword of `KEYWORDS` is drawn at 12%, and `haste`, `defender`, `cant_block` and `unblockable` at 5% each. Mana value is 0-6. 30% have damage marked (0 to toughness−1), 10% are tapped and 15% are summoning sick.
- **Served creatures** (27 of the 29 creatures in the 8 served decks): Badgermole Cub, Bristly Bill, Burnout Bashtronaut, Craterhoof Behemoth, Deep-Cavern Bat, Demon Wall, Doomsday Excruciator, Fecund Greenshell, Formidable Speaker, Gene Pollinator, Gran-Gran, Harvester of Misery, Hexing Squelcher, Icetill Explorer, Keen-Eyed Curator, Llanowar Elves, Marang River Regent, Mightform Harmonizer, Nova Hellkite, Ouroboroid, Qarsi Revenant, Quantum Riddler, Sazh's Chocobo, Sentinel of the Nameless City, Spider Manifestation, Tersa Lightshatter, The Unagi of Kyoshi Island. Placed creatures: 453 served, 940 synthetic.
- **Left out, for MTG-11's `plans.py`** (the test pins these two):
  - Hired Claw: its attack trigger deals 1 damage to the defending player (model 20, engine 19).
  - Sunspine Lynx: "Players can't gain life", so lifelink gains nothing while it is on the battlefield (model 23 and 21, engine 20 and 19). The brief's filter (its own attack into a 2/2 and its block of a 2/2) cannot see this, so I added two checks: a lifelink fight beside it on each side.
- **The filter's menace fault, fixed.** The filter first blocked menace attackers (Burnout Bashtronaut, Harvester of Misery) with one 2/2, an illegal block. It now blocks them with two.
- **What the 240 random positions exercise** (`<scratch>/coverage.txt`; with random declarations / against `best_blocks`):

  | Event | Random declarations | Against `best_blocks` |
  |---|---|---|
  | an attack | 169 | 169 |
  | a block | 94 | 102 |
  | a double block | 54 | 35 |
  | a first-strike step | 64 | 70 |
  | a double striker | 44 | 49 |
  | a deathtouch fighter | 41 | 42 |
  | a blocked trampler | 13 | 15 |
  | a lifelink fighter | 46 | 52 |
  | an attack on a planeswalker | 33 | 33 |
  | a planeswalker dies | 13 | 14 |
  | an indestructible creature survives lethal damage | 16 | 11 |
  | a player loses | 25 | 15 |

  `best_attack` sent creatures in 107 positions, and its crack-back lowered the value in 143.
- **Beyond the suite**, offline: 2,000 more seeds (240-2,239) with random declarations and against `best_blocks`, and 1,000 more (240-1,239) through `best_attack`. All agree with the engine.
- **Mutations.** The differential catches 5 of 5 deliberate model mutations (`<scratch>/tools/mutants.py`):

  | Mutation | Failing positions |
  |---|---|
  | remainder to the last blocker | 19 |
  | trample ignores damage marked | 5 |
  | loss checked only at the end | 1 (the table case) |
  | reach ignored | 19 |
  | indestructible ignored | 19 |

  The planeswalker rule fixed in `1d8d8a38f` is a sixth: with the previous model the table case "a planeswalker a hit takes to 0 dies at once …" fails (`1 failed, 16 passed` for the table cases), and at the head all 17 pass.
- **The hash seed, and how the planeswalker rule was found.** Until `1d8d8a38f` the generator drew keywords by iterating the `KEYWORDS` frozenset. Its order follows the process's hash seed, so each run tested a different set of positions. The remote suite run at `c06c00cc7` drew one (seed 128) in which a lifelink attacker hit a planeswalker that another attacker had just killed: the engine gained nothing and the model gained 4. The generator now iterates `sorted(KEYWORDS)`: the 240 positions have one digest under every hash seed (checked under seeds 0 and 7), and the three files pass under hash seeds 0 to 3.

## Engine findings (reported, not fixed: `src/engine/**` is read-only this wave)

Probes: `<scratch>/check_blocks_probe.py`, `walker_probe.py` and `shadow_probe.py`, with their `.txt` outputs.

1. `CombatManager.check_blocks` accepts one creature declared as the blocker of two attackers, and it then damages both: `accepted 2, refused 0`, then `['Left 2/2', 'Right 2/2'] died; wall damage 4`. CR 509.1a allows one attacker.
2. `check_blocks` accepts a creature with "can't block" (`_get_legal_blockers: []`, `accepted 1, refused 0`, then `2/2 died`).
3. A creature with shadow blocks one without it (above).
4. A planeswalker that combat damage takes to 0 loyalty is destroyed at once, and twice: its interceptor's filter takes both the `COUNTER_REMOVED` and the `PLANESWALKER_DAMAGED` of one hit. A later hit in the same step is lost. `walker_probe.py` (a 3/3 and then a 2/2 lifelink attack Vivien Reid at 3 loyalty) prints `COUNTER_REMOVED Vivien Reid 3`, `OBJECT_DESTROYED Vivien Reid zero_loyalty` twice, `DAMAGE Vivien Reid 2`, `attacker's life 20`. A "when this dies" trigger on a planeswalker would hear both events (not checked: no served planeswalker has one).

No player meets 1 or 2. The session offers only `_get_legal_blockers` pairs and its validator refuses a blocker on two attackers (`session.py` `_declare_blockers`). A bot port that lists blocks through `check_blocks` alone would offer them. The model refuses both, so the solver never proposes them.

## The puzzles

Each is answered the same under the default score and two other sensible ones: every point of life worth 1 ("flat life"), and the life term tripled ("heavy life").

| # | Puzzle | Answer | Source |
|---|---|---|---|
| 1 | At 18, a 5/5 attacks; your 1/2 | no block | `mtg.md:58` |
| 2 | At 4, the same | the 1/2 chumps | `mtg.md:58` |
| 3 | At 4 against a 1/2, a 2/2 and a 5/4, with a 6/7 flyer | the 6/7 blocks the 5/4 | `mtg.play.md:262-265` |
| 4 | Your 3/3 against their untapped 1/1, they at 10 | attack | `mtg.md:57` |
| 5 | Your 1/1 against their untapped 1/1 first striker | no attack | `mtg.md:38` |
| 6 | Your 5/5 against their 1/1 deathtouch at 20 | no attack | `mtg.md:59` |
| 7 | Their 2/2 attacks your 2/2 first striker | it blocks and lives | `mtg.md:59` |
| 8 | At 2, a 5/5 trampler; your 1/1 and 3/3 | both block it | `mtg.md:59` |
| 9 | A 3/3 attacks your two 2/2s | both block it | CR 509.1a, 510.1c |
| 10 | A 3/3 menace attacks your 4/4 and 1/1 | both block it, never one | CR 702.110b |
| 11 | A 2/2 flyer attacks your 3/3 and 3/3 reach | the reach blocks | CR 702.9b, 702.17b |
| 12 | At 3, your only untapped 2/2 against their 3/3 | stay home | PLAN §1.10 |
| 13 | At 2, your 3/3 vigilance against their tapped 2/2 | attack; without vigilance it stays home (twin test) | CR 702.20b |
| 14 | Your indestructible 2/2 against their 1/1 deathtouch wall, they at 6 | attack | CR 702.12b |
| 15 | A 2/2 attacks your 2-loyalty planeswalker; your 2/2 | it blocks | CR 506.2, 509.1a |

The puzzles bite. With no crack-back, puzzle 12 fails under all three scores. With chumps always allowed, puzzle 1 fails under flat and heavy life.

**`puzzles.yaml`'s positions**, through `build` and `snapshot_of`, under all three scores. Each answer is one of `legal_now`'s actions, matches every `expect` and no `avoid`:

- `mtg-blocks-the-lynx-at-four-life`: Marang River Regent blocks Sunspine Lynx.
- `mtg-attacks-when-free`: Sunspine Lynx attacks.
- `mtg-no-chump-out-of-lethal`: no block.

## Step 8: time

At `1d8d8a38f`, each call with a cold fight cache, on this Mac. The load average was 17.9 / 27.3 / 28.4 before and 16.1 / 24.3 / 27.2 after (`<scratch>/timing.final2.txt`, `tools/timing.py`). The p95 of 30 is the second-largest value. A run at `c06c00cc7` under similar load gave the 8-attacker case p95 3.7 s and max 47 s.

| Case | n | p50 | p95 | max |
|---|---|---|---|---|
| differential positions, `best_blocks` (its random attack) | 240 | 0.1 ms | 3.1 ms | 46 ms |
| differential positions, `best_attack` | 240 | 1.1 ms | 22 ms | 416 ms |
| `best_blocks`, 6 v 6, keywords as the differential's, all attack, defender at 1-20 | 40 | 33 ms | 119 ms | 140 ms |
| `best_blocks`, 6 v 6, six distinct tramplers, all attack, defender at 10 | 20 | 262 ms | 463 ms | 467 ms |
| `best_attack`, 6 v 6, lives 1-20 | 40 | 132 ms | 275 ms | 388 ms |
| **`best_attack`, 8 attackers and a planeswalker v 6, lives 1-20** | 30 | 555 ms | **5,246 ms** | **44,356 ms** |
| `best_blocks`, 8 attackers v 6, all attack (the cut) | 30 | 31 ms | 116 ms | 150 ms |

- **The 1 s target** (PLAN §1.4, p95) is met everywhere but `best_attack` with 8 attackers and a planeswalker.
- **That case's slowest position** has both players at 4 and the attacker facing 4 unblockable damage on the crack-back. 34 of its 42 s go to exact defender replies (3,672 of the 4,096 assignments) for attacks that the crack-back then rules out; its bound cannot rule them out first, because each of the defender's unblockable creatures could die blocking.
- **Not shrunk.** The enumeration is as the brief sets it.
- **What would fix it**, for MTG-11 to choose: a node budget that returns the best attack found so far (attacks are tried best bound first), as PLAN §1.4's server wall ceiling does.
- **Before this step's work**, one such position took 82 s and 6 v 6 attacks took up to 18 s.
- **How often step 4.4's cut applied:**
  - on the differential positions: 0 of 240 calls, since no side has more than 6 creatures;
  - on 8 attackers all attacking: 30 of 30;
  - inside `best_attack` with 8 attackers and a planeswalker: on the 269 of its 4,096 assignments that send 7 or 8 creatures.

## Proofs

Each was run from the worktree root with `PYTHONPATH=.`.

1. **The differential.** `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg/test_combat_differential.py` → `740 passed in 10.28s`. That is 240 seeds × 3 (random declarations; the same attack against `best_blocks`; `best_attack` against its reply), plus the 17 table cases, 2 legality cases and the pool test. No position is marked `xfail`: the one disagreement found (the planeswalker rule, above) was a model defect and is fixed. The pool and the table are above.
2. **The puzzles.** `python3 -m pytest -p no:cacheprovider tests/ai/mtg/test_combat_puzzles.py -rA` → `57 passed in 1.06s`. That is `test_puzzle[<each of the 15>-<default|flat life|heavy life>]`, `test_puzzle_file_combat_position[<each of the 3 yaml ids>-<each score>]`, the vigilance twin, the scores test and the count test. Listing: `<scratch>/puzzles_rA.txt`.
3. **Time.** See Step 8.
4. **Nothing else moves.** `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg tests/test_mtg_combat_rules.py tests/test_mtg_engine_rules*.py` gives `1467 passed, 2 xfailed` at the head. At the base checkout (`hd-bots` at `876b24019`) it gives `302 passed, 2 xfailed`. The 1,165 difference is this unit's new tests.
5. **Lint and import.** `ruff check --select F -q` on the four new files prints nothing (exit 0; without `-q`, "All checks passed!"). `ls src/ai/mtg/__init__.py` reports no such file, and `python3 -c "import src.ai.mtg.combat"` exits 0.
6. **suite_diff.** See the "suite_diff" section below. It ran the whole suite on the remote box at `1d8d8a38f`, the last code commit; this report's commit adds only this file. `ci_quick.sh` was not run: the brief accepts suite_diff in its place.

## Tests added

- **`tests/ai/mtg/test_combat_differential.py`** (740): the model against the engine's combat.
  - `test_the_served_pool_leaves_out_only_the_creatures_named` pins the pool.
  - Three parametrized tests × 240 seeds: random declarations, `best_blocks`, `best_attack`.
  - `test_step_zero_case_resolves_as_the_engine_does` × 17: the table and the step edges. The two planeswalker-order cases are the regression test for `1d8d8a38f`.
  - Two legality cases: menace, and flying against reach.
- **`tests/ai/mtg/test_combat_model.py`** (368).
  - Brute-force checks:
    - `best_blocks` × 150, and again × 150 with the bounded search forced on;
    - `best_attack` × 60.
    - The solver mutants (`<scratch>/tools/solver_mutants.py`) each fail them: wrong dominance fails 19 block positions, no crack-back fails 33 attack positions, and a loose bound fails 1.
    - An offline run on 400 more positions of up to 4 a side found 0 mismatches.
  - The 6-by-6 cut and the 8-attacker cut.
  - Equal units tried once, and ties by snapshot order.
  - The default score: zero-sum, `WIN` on a loss, and steeper near 0.
  - `snapshot_of` on a real game.
- **`tests/ai/mtg/test_combat_puzzles.py`** (57): the 15 puzzles under three scores, the vigilance twin, the scores test, and the three yaml positions.

No test was deleted. No existing test's outcome changed (proof 4; see suite_diff). No recording changed and none was re-recorded.

## suite_diff

Both runs used `remote_suite.sh`, on the owner's Linux box. `after` was run at `1d8d8a38f3596b3e2c03018504ccc275bfef6bc8`; `base` is the coordinator's run at `876b24019`.

- pytest at the head: `249 failed, 17858 passed, 216 skipped, 158 xfailed`. At the base: `249 failed, 16693 passed, 216 skipped, 158 xfailed`.
- `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` prints `17316 base ids, 18481 after, 1165 differences`. All 1,165 are `NEW tests.ai.mtg.test_combat_*: passed`, and no base id changed outcome, so nothing needed a rerun. The script exits 1 only because it counts new ids as differences.
- The direct-run files are identical (`diff` prints nothing).
- The ten recordings (`tests/server/test_client_state_snapshots.py`) pass as at the base. This unit touches nothing they read.
- The run before the fix, at `c06c00cc7`, had 1,163 new ids, one of them failing (`…random_blocks[128]`). That failure led to the planeswalker fix above.

## Not done

- The 1 s target for `best_attack` with 8 attackers and a planeswalker: p95 3.7 s, max 47 s (Step 8). The enumeration was not shrunk.
- The crack-back attacks the player only, never the attacker's planeswalkers (a choice made to keep its cost down).
- `ci_quick.sh --base <wave-5 base> mtg`: not run; suite_diff instead.
- `xfail(strict=True)` for an engine bug (step 3.4): none was needed. Each engine departure found is one the model follows, so every position agrees.

## Breaks for others

- **MTG-9 and MTG-11:**
  - `check_blocks` accepts a creature on two attackers and a "can't block" creature. A port that lists block actions through it alone offers illegal blocks. `may_block` and `blocks_are_legal` in `combat.py` do not.
  - The default score and `value` are placeholders. `plan_attack`'s pruning needs a zero-sum score, and `plan_blocks`' needs a monotone one.
- **The next owner of `src/engine/combat.py`** (MTG-20 holds it this wave for its imports; MTG-13 in wave 8): engine findings 1 to 3 above, with their probes.
- **The MTG track (`src/engine/planeswalker.py`; the plan names no unit):** engine finding 4. A planeswalker taken to 0 by combat damage is destroyed mid-step and twice. A fix that waits for the state-based check changes `resolve`'s planeswalker rule, and the differential's two order cases will show it.
- **MTG-11 (`plans.py`):** Hired Claw's attack trigger and Sunspine Lynx's "Players can't gain life" are outside the model.
