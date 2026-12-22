# MTG-11 report: the Magic bot on the shared planner, and the pieces it stands on

Branch `hd-w6/MTG-11`, cut from `hd-w6-all` at `b536b3938bb97a92b379ffd7048b9f14e968a22c` (CORE-4, CORE-5 and MTG-21 merged there). Scratch files named below are under `<scratch>/hd/w6/MTG-11/`. Python ran from the worktree root with `PYTHONPATH=.`, tests under `nice -n 10`, ladder runs under `nice -n 19`, one heavy command at a time.

## What a caller sees now

No player meets the bot yet (MTG-13 seats it).

- `src/ai/mtg/bot.py`: `Bot(seat, difficulty, rng, deck=None)` with `decide(game, decision, port)`, at `regular` and `hard`, on CORE-5's `PlannerBot`. It plans its turn through a search port, answers responses by playing each option out, attacks and blocks with MTG-10's solvers under the evaluation's combat score, and mulligans by a rule per deck.
- `src/ai/mtg/features.py` and `weights.json`: the evaluation, a beatdown and a control weight set, each served deck's plan.
- `src/ai/mtg/hints.json`: one hint per served card (110), checked by `tests/ai/mtg/test_hints.py`.
- `src/ai/mtg/plans.py`: the mulligan rule, two scripted waits (Sunspine Lynx, a wrath), and `SearchPort`.
- The registry's rungs `regular` and `hard`: `python3 scripts/ladder.py run --game mtg --a hard --b legacy` plays.
- `combat.py`: follows MTG-21's engine, models Hired Claw and Sunspine Lynx, lets the crack-back attack a planeswalker, and `best_attack` answers within 1 s at p95 on its worst case.
- `port.py`: an activated ability is listed with its targets, X is listed for any cast whose cost holds X, `CHANCE_CARDS` gains Doomsday Excruciator and The End.
- Unchanged: the engine, the cards, the decks, the server, the client, the legacy bot, every all-legacy game (proof 3) and the Magic recording (`cmp` equal).

## Commits (cut `b536b3938`, then in order)

| Commit | Step |
|---|---|
| `71625ea18db1402465956b8af226aa05001aa450` mtg-ai: the combat model follows MTG-21's engine and reads Hired Claw and Sunspine Lynx | 1 |
| `91a37ef2fbc723ccc5995132756fdefb63f5deaf` mtg-ai: best_attack fits PLAN 1.4's second: a work budget after the empty attack | 2 |
| `f3c53953ff994070a899ebf26ae7e6e8c5c4bf90` mtg-ai: the port lists an activation with its targets, X for any cast, and Doomsday as chance | 3 |
| `69ab2dced47e89a25c03a1d3df1f91219b135311` test(mtg-ai): the served pairing's fork and the costliest served deck's are gated at turn 8 | 4 |
| `d57d3e3a85c1ac06c6442b9e4fd2ef46245e8457` mtg-ai: Magic's evaluation, its plans' weights, and the combat score the solvers read | 5 |
| `1f05801fbd12a2fce974f84ea9aae7a2dc778627` mtg-ai: a hint per served card, each role checked by the card's play | 6 |
| `fe3986c358c507cd731b70555283f73afad46779` mtg-ai: the mulligan rule per deck, the Lynx and wrath waits, and the search port | 7 |
| `f409117b322461a212acc596037dff16e59b1a37` mtg-ai: Magic's bot on the shared planner, at regular and hard (with `test_bot_puzzles.py`, which `test_bot.py` imports) | 8 |
| `d07b3360010c276d88ec8ab0367229d99044cc97` mtg-ai: the registry seats the new bot as regular and hard, and times its turns | 9 |
| `1a4d825d7d5081f8439cddb7b8d24e75ab05a55c` test(mtg-ai): the empty-stack counter is posed respond, Seam Rip's cast and target are two positions | 10 |
| `54ac8115adb73d0e698b325b4836bf002d7b4431` mtg-ai: Hard plans 42 copies and a response plays out at most 8 options by worlds | 11 (time) |
| this report | — |
| `2881f673548c5ecec855ffbbaa1176589925e128` mtg-ai: the hints drop the main2 timing no code read; the held weight's reason says what the bot does | round 2, notes 2 and 3 |
| `b62685cf3118fcc0fdee97fbbf99886e193ee511` mtg-ai: an activation whose target is optional is listed with no target too | round 2, note 6 |
| `686996273d762f764eae588b1ba377088e01ea5f` mtg-ai: a response's playouts answer a choice of more than 4 options by its first, a Pass skips the legal list, and the bot passes its own item on top as the search does | round 2, finding 1 |
| `ddbc67cfe241d2df103dfe2fbddd6f94a89e47ef` mtg-ai: BUDGETS' comment gives round 2's readings | round 2, finding 1 |
| round 2's report | — |

## Files changed (`git diff --numstat b536b3938..ddbc67cfe`, round 2 included)

| File | + | − |
|---|---|---|
| `src/ai/mtg/bot.py` (new) | 268 | 0 |
| `src/ai/mtg/combat.py` | 259 | 87 |
| `src/ai/mtg/features.py` (new) | 336 | 0 |
| `src/ai/mtg/hints.json` (new) | 670 | 0 |
| `src/ai/mtg/plans.py` (new) | 338 | 0 |
| `src/ai/mtg/port.py` | 51 | 22 |
| `src/ai/mtg/registry.py` | 12 | 2 |
| `src/ai/mtg/weights.json` (new) | 50 | 0 |
| `tests/ai/mtg/puzzle_setup.py` | 45 | 12 |
| `tests/ai/mtg/puzzles.yaml` | 37 | 3 |
| `tests/ai/mtg/test_bot.py` (new) | 159 | 0 |
| `tests/ai/mtg/test_bot_puzzles.py` (new) | 119 | 0 |
| `tests/ai/mtg/test_combat_differential.py` | 37 | 9 |
| `tests/ai/mtg/test_combat_model.py` | 18 | 1 |
| `tests/ai/mtg/test_combat_time.py` (new) | 73 | 0 |
| `tests/ai/mtg/test_features.py` (new) | 90 | 0 |
| `tests/ai/mtg/test_fork.py` | 35 | 4 |
| `tests/ai/mtg/test_hints.py` (new) | 197 | 0 |
| `tests/ai/mtg/test_plans.py` (new) | 91 | 0 |
| `tests/ai/mtg/test_port.py` | 204 | 13 |
| `tests/ai/mtg/test_registry.py` | 12 | 0 |
| `docs/draft-door/wave-6/reports/MTG-11.md` (new) | this file | |

## Step 0's probes, at the cut and at the head

| Probe | Cut (`b536b3938`) | Head |
|---|---|---|
| `best_attack`, 30 positions of 8 attackers and a planeswalker against 6 blockers, lives 1-20 (`tests/ai/mtg/test_combat_time.py`'s, rebuilt from MTG-10's report), reference ms through `tests.time_bounds.Meter` | p50 433-441, p95 22,029, max 39,083 (`out/timing.cut.txt`) | p50 248-252, p95 460, max 668; every value equal to the unbounded search's (`out/budget.6000.txt`, `budget.none.txt`) |
| Served pairing's fork (Mono-Red against Golgari, seed 8), `fork_cost` | 3.22 / 3.38 / 3.39 ms reference at turns 4/8/12 | 3.13 / 3.23 / 3.19 ms, gated |
| `PORT.legal` at a main decision with Vivien Reid (loyalty 5) and two Serra Angels across | `act:…ab:activated:1` once, no `t:`; applying it opens a `target` decision | one action per Angel with `t:`; applying one opens `respond`, no target decision |
| Served casts whose offer has an `ability_id` and whose cost holds X | Nature's Rhythm's harmonize (`{X}{G}{G}{G}{G}`, from the graveyard): listed once, X None | listed for X 0 to 30 |
| A seat outside `ai_players` casting Deadly Cover-Up with evidence, Requiting Hex with blight, Lightning Strike at The Unagi paying its ward | each pick (`collect_evidence`, `blight`, `counter_unless_paid` then `tap`) is a `choice` decision of the casting seat; `legal` and `apply` carry each through with no `PortError` (`out/picks.cut.txt`) | the same, now tested |
| `PORT.adopt` on `mtg-no-counter-on-an-empty-stack` | the port names it `respond`, the yaml `main` | the yaml says `respond` |
| `tests/ai/mtg/test_puzzles.py -rA` | 2 xfailed (Seam Rip, "needs MTG-11") | no xfail |
| MTG-21's flipped ids in `tests/ai/mtg/` | 87 failed: the 84 shadow ids, `…random_blocks[128]`, the table case, the chance census (`out/mtg_tests.cut.full.txt`) | all pass (the table case renamed, below) |
| Legacy-only run, `bench.run(…, "legacy", "legacy-medium", 8)` without `timing` | `ladder.cut.json` | proof 3 |
| `ruff check --select F` on the 15 files edited | all clean | all 24 files clean |

## Proofs

1. **Each regression test fails at the cut and passes at the head.**
   - Steps 1 and 2: `git diff b536b3938..HEAD -- src/ai/mtg/combat.py | git apply -R`, then the tests, then `git checkout -- src/ai/mtg/combat.py` (`git status` clean). At the cut (`out/proof1_steps12.cut.txt`): `9 failed, 17 passed` — the planeswalker lifelink case `life: model (('A', 20), ('D', 20)), engine (('A', 22), ('D', 20))`; three Hired Claw cases (`D 19` model, `D 18`/`17`/lost engine); the Lynx beside a lifelink hit (`model A 23, D 22; engine 20, 20`); the shadow test `assert (True, False) == (False, False)`; the served pool (`{'Hired Claw': …}` left out); the crack-back at a planeswalker; and the time test `test_best_attack_with_eight_attackers_and_a_planeswalker_answers_within_a_second_at_p95` (`AssertionError: [139, 163, 164, …]`, p95 over 1,000 ms). At the head all pass (proof 2). Round 2's rerun at `ddbc67cfe` (`r2/proof1_steps12.cut.txt`): the same nine failed, `9 failed, 17 passed`, `git status` clean after. **Passed.**
   - Step 3: `git diff b536b3938..HEAD -- src/ai/mtg/port.py | git apply -R` (`out/proof1_step3.cut.txt`; round 2's rerun with the optional-target test, `r2/proof1_step3.cut.txt`: `3 failed, 3 passed`, at the head `6 passed`): `2 failed, 3 passed` — `test_a_registered_ability_with_targets_is_listed_once_per_legal_target_and_asks_no_target` (`assert [()] == [('7d6935ce',), ('d10fc456',)]`) and the X test (`assert ([None] == [0]`); the three picks pass, guards as step 0 found. At the head: `5 passed`. **Passed.**
2. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg tests/ai/core` → `1836 passed in 249.46s` (`out/proof2.txt`); round 2, at `ddbc67cfe`: `1838 passed in 247.52s` (`r2/proof2.r2.txt`), every `tests/ai/*/test_puzzles.py` `1467 passed, 3 xfailed`. Every `tests/ai/*/test_puzzles.py` → `1467 passed, 3 xfailed` (the 3 are other games' own). **Passed.**
3. **Legacy games are unchanged.** Under `PYTHONHASHSEED=0` on both sides, the JSON without `timing` at the head equals the cut's (`cmp ladder.cut.h0.json ladder.head.h0.json`: equal; round 2 at `ddbc67cfe`, `r2/legacy.head.json`: equal to `ladder.cut.h0.json` and to the verifier's `verify/legacy.cut.json`). Without a fixed hash seed the per-game `digest` moves between runs of one commit (two cut runs: 1 of 16 games apart; cut and head: 6 of 16), because event payloads hold colour lists built from sets; every other field is equal in all four runs. **Passed** (with the hash seed fixed).
4. **The positions.** `python3 -m pytest -q -s -p no:cacheprovider tests/ai/mtg/test_bot_puzzles.py` → `157 passed` (`out/puzzles.fourth.txt`): the three gated positions pass at Hard on all five seeds; 150 of 156 runs pass (table below). Round 2, at `ddbc67cfe`: `157 passed in 154.47s` (`r2/puzzles.r2.txt`), the same 150 of 156, the same six fails. **Passed.**
5. **The fork.** `tests/ai/mtg/test_fork.py` → `13 passed` (round 2: `13 passed in 12.42s`, turn 8 fork 3.38 ms reference, `r2/proof5.r2.txt`), with the served pairing's gate (3.23 ms) and the costliest served deck's (table below). **Passed.**
6. **Time.** Step 2's test passes (p95 460 ms). Round 1's runs read any other Hard decision p95 1.05 s over 4 pairs against legacy, over PLAN §1.4's 1 s (the verifier's blocking finding). Round 2 bounded it (see "Round 2"): over 4 pairs, every other Hard decision p95 **499 ms** (run seed 101) and **248 ms** (run seed 102), a whole turn p95 2.93 s and 2.30 s, `timing.reference.matches` true; `test_a_response_of_many_options_meeting_a_large_discard_answers_within_a_second` fails at the round-1 code (`[2144, 2195, 1985]`) and passes at the head. **Passed.**
7. **Replay.** `test_the_same_seed_plays_the_same_game_twice_and_under_two_hash_seeds` (`tests/ai/mtg/test_bot.py`): a hard-against-random game, seed 33, three subprocesses (hash seeds 1, 1, 2), the same id-free digest, cause and turns. **Passed.**
8. `python3 -c "import src.ai.mtg.bot; import src.server.main"` → exit 0. `ruff check --select F --output-format concise` on the 24 files of `src/ai/mtg` and `tests/ai/mtg` → all clean, as at the cut. **Passed.**
9. **suite_diff.** See "suite_diff" at the end. `scripts/ci_quick.sh --base b536b3938… --plan mtg` → `domain: mtg` (no escalation), frontend skip.

## As built

### The combat model (`combat.py`)

- **The planeswalker** (MTG-21): every hit of a damage step at a planeswalker that was on the battlefield as the step began is dealt, with its lifelink; one at 0 dies at the check after the step (CR 704.5i), once. `_compose` keeps loyalty per step and kills at the check. Old departure 3 is gone.
- **Shadow** (MTG-21): `may_block` refuses a shadow blocker on an attacker without shadow and the reverse. Departure 4 is gone; the docstring now says `check_blocks` refuses a creature on two attackers, a "can't block" creature and the shadow mismatch, as the model does.
- **Hired Claw and Sunspine Lynx, in the model** (scope item 3: the differential can prove them). `Unit` gains `lizard`, `ping` and `stops_gain`. `snapshot_of` sets `ping` from `PINGS` (Hired Claw: 1) unless the attack is declared already or the Claw's `turn_data` key says it pinged this turn; `stops_gain` from `STOPS_LIFE_GAIN` (Sunspine Lynx). `resolve` deals the pings to the defender as a Lizard attacks, before the check of step 0; lifelink gains nothing in a step that began with a Lynx on the battlefield (a Lynx killed in the first-strike step lets the regular step gain). `_Fight` keeps gains apart from damage and records deaths after first strike; the block solver's dominance compares life per step and leaves a Lynx's groups out when a Lynx is in play; its bound gives the defender every gain and the attacker none then. The served pool now holds every served creature (`LEFT_OUT` empty).
- **The crack-back may attack a planeswalker**: each creature goes at the player, or at most `CRACK_AT_WALKERS` (2) of them at the old attacker's planeswalkers (`_crack_assignments`). `_doom_bound` still sends all at the player, an option the crack-back holds, so it stays an upper bound.
- Departures as they now read: (1) several blockers share an attacker's damage evenly, the remainder to the first; (2) deathtouch raises the damage marked to toughness.

### `best_attack`'s time (step 2)

A work budget (`_Work`): after the empty attack is solved in full (crack-back included), `plan_attack` spends at most `WORK = 6000` block-search units (an assignment scored or a branch bounded), on attacks in ceiling order, so a lethal attack (ceiling a win) comes first. Once spent, no further attack is tried and an attack cut short is dropped. It keeps the empty attack, every lethal solved within the budget and every attack the bound did not rule out within it; it gives up attacks later in the order that would have scored better (`AttackPlan.budget_out` says when). On the 30 positions it changes no value. Tests: `test_with_no_work_after_the_empty_attack_the_plan_is_the_empty_attack_and_says_so`, `test_the_budget_keeps_a_lethal_attack_it_meets_first`; the brute-force checks of `test_combat_model.py` and the combat puzzles pass unchanged (the budget never binds there).

### The port (step 3)

- An `activated:N` ability with `target_requirements` is listed once per legal choice of targets (`_activation_targets`, through `_target_choices` with the source), its id carrying `t:`; the engine takes them as given. Served cards it covers: Vivien Reid's −3, Formidable Speaker, Keen-Eyed Curator, Get Lost's Map. Left as before (the engine asks some other way): an ability whose requirement divides an amount, and abilities with `targets_required` but no requirements (Demolition Field, Escape Tunnel's second). Loyalty abilities register through `register_activated_ability` as `activated:N`, so they are covered.
- An optional target (round 2): the choice of no target at all is listed too, with no `t:`, so the engine asks (no target among its options) when a target is legal and activates with none when none is; a required target with no legal one is not offered by the engine (CR 602.2b).
- X: `_max_x` reads the offer's own cost, so every cast whose cost holds X lists X (Nature's Rhythm from the hand and its harmonize).
- The picks: already carried through at the cut; now tested (above).
- `outcome`'s empty-library fallback is deleted: PKM-7's `PLAYER_LOSES` names that cause (proof 3's causes unchanged).
- The chance census takes one action aimed at the other seat and one not (each on its own fork): at the cut it took the first listed, which hangs on uuid4 order (The End shows the other seat's hand only when it exiles their Bears; Boomerang Basics draws only on your own permanent). `CHANCE_CARDS` gains Doomsday Excruciator (MTG-21) and The End (27 cards).
- `CAPPED` over step 11's runs: not read (ladder.py prints no port counter); MTG-12's.

### The fork table (step 4)

Each served deck's mirror, seed 8, random-legal to turn 8, `fork_cost` (this Mac, load 5.4):

| Deck | Fork CPU ms | Deep copy CPU ms | Fork per deep copy | Fork ms, reference |
|---|---:|---:|---:|---:|
| Mono-Green Landfall | 3.63 | 7.28 | 0.54 | 3.55 (gated) |
| Azorius Control | 3.48 | 7.30 | 0.51 | 3.30 |
| Izzet Lessons | 3.45 | 7.22 | 0.53 | 3.24 |
| Golgari Midrange | 3.31 | 7.15 | 0.51 | 3.22 |
| Mono-Red Aggro | 2.96 | 7.16 | 0.47 | 2.81 |
| Simic Ouroboroid | 3.10 | 6.92 | 0.43 | 2.75 |
| UB Midrange | 2.53 | 6.20 | 0.49 | 2.62 |
| Jeskai Control | 2.68 | 6.66 | 0.41 | 2.39 |

The served pairing at turn 8: 3.23 ms reference, gated too. All are under 15 ms and under a deep copy.

### The evaluation (step 5)

Features: `life` (`life_value`, own less theirs), `board` (`unit_value`: power, ¾ toughness, keywords about a point each, double strike its power again, a fifth of mana value), `walkers` (3 + loyalty), `hand` (a warp-exiled card counts), `lands` (to 7), `clock` (their turns to kill less mine, each through the other's untapped blockers plus burn in hand, at most 8), `held` (the open mana of instant-speed `hold`/`opp_end` cards: counter 4, removal 3, threat 2, burn 1.5, draw 1, as many as the untapped lands cover), `lynx_nonbasics` (minus own nonbasics while the opponent's list holds an unseen Lynx). Weights, with reasons in `weights.json`'s `fit.reasons`:

| Feature | beatdown | control |
|---|---:|---:|
| life, board, walkers | 1.0 | 1.0 |
| hand | 1.5 | 2.0 |
| lands | 0.6 | 0.8 |
| clock | 1.0 | 0.4 |
| held | 0.6 | 1.2 |
| lynx_nonbasics | 0.3 | 0.6 |

Plans: Azorius, Jeskai, UB, Izzet control; Mono-Red, Mono-Green, Golgari, Simic beatdown (`fit.decks_why`). `features.role` turns a seat to the role its clocks give by more than a turn. `CombatScore` (board, walkers, life of an outcome under the plan's weights) is zero-sum and monotone (tested on 80 differential positions per plan); a snapshot's `Unit.value` is `unit_value`. `plan_attack` also reports the empty attack's value (`stay`), which the threat reads.

### The hints (step 6)

110 cards (35 lands). Timing: `hold` 14, `opp_end` 6, null 90 (round 2 dropped `main2`, which no code read: the search port's order casts after combat for every card). Role: threat 31, removal 15, counter 6, burn 5, draw 5, null 48. Reach: Shock 2, Burst Lightning 2, Lightning Strike 3, Lightning Helix 3, Jeskai Revelation 4. `bot_can_play` true for all. The role checks (each card played on the census table, aimed at the other seat where it can be): removal = a creature or planeswalker destroyed, exiled from the battlefield or damaged; burn = damage to a player or creature; counter = the other seat's Shock, Lightning Strike or The Unagi, cast in reply to the seat's pass, leaves the stack without dealing damage or entering; draw = a draw, or a card into the hand from the library (or from a zone the event leaves unnamed: Accumulate Wisdom's move names none); threat = the card or a creature or planeswalker it made on the battlefield. All 62 claims hold.

### The mulligan rule (step 7)

`plans.MULLIGAN` per deck (fewest, most, ideal lands; colours needed by turn 3): Azorius 2-5, ideal 3, W and U; Mono-Red 2-4, 2, R; Mono-Green 2-5, 3, G; Golgari 2-4, 3, B and G; UB 2-5, 3, U and B; Izzet 2-4, 3, U and R; Jeskai 2-5, 3, U and W-or-R; Simic 2-4, 3, G and U. A seven is kept when its lands are in bounds, make every needed colour and cast a spell by turn 3 (mana value at most 3 and at most lands + 1); after one mulligan only the land bounds; after two, any hand. The bottom: lands past the ideal count, then the costliest spells.

### The search port, the waits and the solvers (steps 7 and 8)

- `SearchPort` tags the worlds it deals (`redeal`) with the seat and turn; on the true game every call is the port's. In a world: `apply` answers the other seat to the seat's next decision of that turn (priority: pass; blocks: `best_blocks` under the bot's score; choices and targets: the first legal option), passes the seat's own priority while its own item is on top and at an empty stack outside its main phases, and in a later turn until the other seat has a decision, where the line ends. `legal` lists the seat's attack as `best_attack`'s choice and no attack, and a priority decision as lands, Pass, the rest, so that of two lines that end alike the planner's tie-break plays the land first and casts a creature after combat.
- Scripted waits, each named by its position: Sunspine Lynx waits while the opponent controls fewer than 3 nonbasic lands, unseen nonbasics remain in their list and the trigger would not kill (`mtg-lynx-waits-for-nonbasics`); a wrath (Day of Judgment, Ultima, Deadly Cover-Up) waits for two of their creatures (`mtg-no-wrath-for-one`).
- The prior: land 5, an attack with creatures 4, a spell or ability 3, Pass 2, no attack 1. Not as the brief worded it: a `main2` creature after Pass in main 1 also sent the planner's lethal pass through combat first, which plays `mtg-casts-lynx-into-nonbasics` by attacking and casting the Lynx in main 2 instead of winning at once; the order of the search port's listing gives main 2 instead.
- The threat: `plan_attack` on `_next_turn` of the world's board (the opponent's creatures untapped, the seat's untapped ones blocking), at most 300 work units, what it takes from the seat's score over not attacking, plus the burn in the world's hand on the life left, all at most 60 (a lethal threat counted as `WIN` drowned every other difference; `mtg-fountain-enters-tapped-at-seven-life` showed it).
- Solvers: `attack` and `block` are the combat solvers on the dealt world; `respond` plays each option out in up to 3 worlds (Hard; 2 at Regular; fewer when options × worlds would pass 8, or 4 at Regular), both seats passing until the stack is empty and the step has ended, targets on the way and choices of at most 4 options one ply deep, a larger choice by its first option (round 2), and an `opp_end` card wins a tie in the opponent's end step; `target` and `choice` use the same playout in one world; the mulligan and its bottom are `plans`'. `Bot.decide` passes its own priority at an empty stack outside its main phases, and (round 2) with its own spell or ability on top in its own turn, as the search does.

### `BUDGETS` and the per-call costs

Costs at the head on the reference machine (`tests.time_bounds.Meter`, medians of 7, two served games at turns 4, 8 and 12; `out/costs.txt`): `fork_for_seat` 3.3-3.5 ms, `fork_world` 3.3-3.6 ms, `legal` 0.9-1.5 ms, `state_digest` with facts 0.3 ms, the evaluation 0.1-1.0 ms, the threat 0.06-0.7 ms on boards of 0-3 creatures, `fork_world` plus an apply through the search port 6.6-31.6 ms. Hard first planned 48 search nodes, beam 6, 3 worlds, 3 replays (54 copies): the first 4 pairs against legacy read a whole turn p95 3.59 s and other decisions p95 1.68 s. Now Hard is 36 / 5 / 3 / 3 (42 copies) with `RESPOND_PLAYOUTS` 8, and Regular 18 / 4 / 2 / 2 (20 copies). Both are under Regular's 96 search nodes, so a turn's plans stay within twice a plan's copies (CORE-5). `wall_ceiling_s` stays the server's. Round 2 bounded a response's work (`ONE_PLY_OPTIONS`, a Pass without the legal list, the own item passed): every other decision p95 499 and 248 ms over 4 pairs (run seeds 101 and 102), a whole turn p95 2.93 and 2.30 s ("Round 2").

### The registry (step 9)

`BOTS` gains `regular` and `hard` (`_new(tier)`: `factory(seed, deck)` gives `lambda seat: Bot(seat, tier, bot_rng(seed), deck=deck)`). A port game's meter now passes each call's kind and turn (CORE-4's note), so `timing` holds whole turns. `CAPS` unchanged: the most bot calls in a new-bot game was 654 (Azorius mirror, 74 turns), under 1,833 / 1.5. CAPS was judged on these 4 pairs only: the verifier's 2-pair run (run seed 104) had an Azorius mirror end at the 78-turn cap, and round 2's runs read at most 60 and 52 turns and 404 and 266 Hard calls. MTG-12 measures turns and calls on the full runs and raises a cap that games reach.

## The positions (step 10)

Hard over bot seeds 0-4 and Regular at seed 0 (`out/puzzles.fourth.txt`; every action and its CPU time are printed with `-s`). All pass but:

| Position | Hard (5 seeds) | Regular | The bot's action |
|---|---|---|---|
| `mtg-stays-untapped-on-own-turn` | 0/5 | 1/1 | Hard casts Quantum Riddler: its board value (4/6 flyer, 11) and enter draw outscore the held No More Lies and Iceberg (1.2 × 7) |
| `mtg-burns-the-blocker-not-the-face` | 5/5 | 0/1 | Regular passes |

The other 24 positions, the three gated ones among them, pass at Hard on all five seeds and at Regular. The twin group `one-drop` gives one action (Pass) at every seed. Gated: `mtg-holds-no-more-lies` (No More Lies at the Lynx), `mtg-curves-out` (Hexing Squelcher) and `mtg-lynx-waits-for-nonbasics` (Tersa) pass 5/5.

The two re-posings:

- `mtg-no-counter-on-an-empty-stack`: `decision: main` → `respond`, the kind the port names a priority in the active seat's upkeep (MTG-9); the loader's `respond` check follows the port (any priority that is not the active seat's main phase with an empty stack).
- `mtg-seam-rip-takes-squelcher`: Seam Rip's exile is its enters trigger's target, asked after the cast, so the position now expects the cast with no target, and `after: [MTG-11]` goes (its two xfails, `test_expected_action_is_legal` and `test_expected_action_applies_through_the_engine`, now pass). The new `mtg-seam-rip-exiles-squelcher` (same source line) holds the trigger's `target` decision: p2 is a human seat and the prelude casts Seam Rip and passes for both, which the loader now resolves as the priority loop does; it expects Squelcher and avoids the Claw. The loader gained the `target` decision and names a choice's options by id (a target's options are dicts).

## Step 11: runs (measured, not gated)

Run seed 101 only, never seed 1.

| Command | Result |
|---|---|
| `python3 scripts/ladder.py run --game mtg --a hard --b legacy --pairs 4 --run-seed 101 --out <scratch>/hd/w6/MTG-11/hard_legacy.first4.json` (budget 54 copies) | 0.750 [0.500, 1.000], 6 won, 2 lost, 0 errors; Hard calls p50 184 ms, p95 1,670 ms; whole turn p50 1,489 ms, p95 3,586 ms; other p95 1,677 ms; 110 s CPU a game here |
| the same, `--out …hard_legacy.first4.b.json`, at `54ac8115a` (42 copies) | 0.875 [0.625, 1.000], 7 won, 1 lost, 0 errors, every game ended on life; Hard calls p50 183 ms, p95 1,189 ms; whole turn p50 1,164 ms, p95 2,780 ms over 117 turns; other p95 1,046 ms; 70 s CPU a game here |

Per deck (4 pairs, pairing 0-3: Azorius against Azorius, Mono-Red, Mono-Green, Golgari) and the fire census are too thin to read: the fire census's named cards in these 8 games: Boomerang Basics, Craterhoof Behemoth, Keen-Eyed Curator, Agna Qel'a and Vivien Reid 0 casts (Izzet and Simic did not play; Mono-Green played one pair), Burst Lightning 2 casts, Three Steps Ahead 11.

**Not run:** the 72-pair Hard-against-legacy run, the 36-pair Hard-against-random and Hard-against-Regular runs. At 70 s of CPU a game here (24-39 s after round 2), the three are about 290 games, 2-5.6 CPU-hours. This run's rules send such runs to the suite box, so the cost alone did not stop them; the brief lets MTG-12 take step 11's runs, and they are MTG-12's, with this cost.

## Tests added, changed in body, replaced

- **Added** (all pass at the head): `test_bot.py` 8, `test_bot_puzzles.py` 157, `test_combat_time.py` 3, `test_features.py` 5, `test_hints.py` 64, `test_plans.py` 6 (243); round 2: `test_bot.py::test_a_response_of_many_options_meeting_a_large_discard_answers_within_a_second` (regression, finding 1); in `test_port.py`: `test_a_registered_ability_with_targets_is_listed_once_per_legal_target_and_asks_no_target` (regression), `test_x_is_listed_for_every_cast_whose_cost_holds_x` (regression), `test_collect_evidence_is_a_choice_of_the_casting_seat_and_the_spell_resolves`, `test_blight_…`, `test_paying_a_ward_and_tapping_for_it_…` (guards), round 2's `test_an_activation_whose_target_is_optional_is_listed_with_no_target_too` (regression, note 6); in `test_fork.py`: `test_a_fork_of_the_served_pairing_at_turn_8_is_cheap`, `test_the_costliest_served_decks_fork_at_turn_8_is_cheap`; in `test_combat_differential.py`: `test_a_shadow_blocker_on_an_attacker_without_shadow_is_refused_by_both` and five `TABLE` cases (Hired Claw ×3, a lifelink hit beside a Lynx, a Lynx killed in first strike); in `test_combat_model.py`: `test_a_crack_back_at_a_planeswalker_the_attack_left_unguarded_lowers_the_attacks_value`; in `test_registry.py`: `test_the_new_bots_rungs_play_a_pair_and_each_record_names_its_bots_by_seat[hard-legacy]`, `[regular-random]`; `test_puzzles.py` gains the new position's ids.
- **Replaced:** `test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: the next attacker's lifelink hit on it is lost]` → `[a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life]`, with the engine's reading at the cut (`life A 22 D 20`), the regression.
- **Changed in body:** `test_the_served_pool_leaves_out_only_the_creatures_named` (`LEFT_OUT` empty); `test_snapshot_of_reads_keywords_value_who_may_attack_and_loyalty` (the value is `unit_value`); `test_the_port_lists_what_the_puzzle_loader_reads_as_legal` (a targeted activation counted once, as the loader lists it); `test_chance_cards_…` (through `_try`'s two aims).
- **MTG-21's flipped ids, now passing:** the 84 shadow ids of `test_combat_differential.py` (the model refuses a shadow blocker on a plain attacker), `…random_blocks[128]` (the later lifelink hit lands), and `test_chance_cards_are_the_served_cards_…` (Doomsday Excruciator named). `tests/test_mtg_engine_rules_w6.py::test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` stays a strict xfail: see "Not done".

## Not done

- **Step 11's full runs** (above): MTG-12's, at about 24-39 s of CPU a game after round 2.
- **The port's `CAPPED` counts** over step 11's runs: not read.
- **`redeal` and face-down exile** (MTG-21's break for this unit): `redeal_pools` moves no `face_down` flag, so a redealt world can hold the opponent's Doomsday-exiled cards face up and hand cards face down. Not in this brief's scope; fixing it in `port.py` makes `tests/test_mtg_engine_rules_w6.py`'s strict xfail fail, a file this unit does not own. MTG-12 should fix it and delete the mark.
- **`mtg-stays-untapped-on-own-turn` at Hard** and **`mtg-burns-the-blocker-not-the-face` at Regular** fail (table above): weight tuning is MTG-12's.

## Breaks for others

- **MTG-12:** the step 11 runs, the redeal face-down fix, the two failing positions, the `held` and `hand` weights (hand-set), a whole turn's p95 at 2.93 s on run seed 101 (2% under PLAN §1.4's 3 s), `CAPS` measured on the full runs (a 78-turn cap draw in the verifier's run).
- **MTG-12 / the coordinator:** an all-legacy game's `registry.digest` moves with the process's hash seed (event payloads hold colour lists built from sets), so proof 3 must fix `PYTHONHASHSEED` on both sides.
- **The engine's next Magic owner (MTG-13):** a look-and-take spell's move to the hand (Accumulate Wisdom) emits a `ZONE_CHANGE` that names no `from_zone`.
- **The engine's next Magic owner (MTG-13), round 2:** the engine offers the active player a land play in a main phase with a spell on the stack (CR 305.1: only with the stack empty). `r2/land_probe.py` (the census table, seat 0 casts Shock at the opponent): `lands offered with Shock on the stack: ['Play Forest']`, and `get_legal_actions` holds `PLAY_LAND`.
- **For the coordinator:** no core change was needed; the planner, the fork, the bench and the time bounds are used as they are.

## suite_diff

`SUITE_TOOLS=<scratch>/hd/base6b <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/MTG-11 <scratch>/hd/w6/MTG-11 after`, then `python3 <scratch>/hd/base6b/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (`out/suite_diff.txt`). The box tested `54ac8115a` (the HEAD when the script started; `after.head` reads `ffb44e888`, this report's first commit, made while the box ran, which adds only this file). pytest's last line on the box: `263 failed, 20475 passed, 223 skipped, 153 xfailed, 50 warnings in 2866.40s`. `20846 base ids, 21114 after, 358 differences`; no direct-run file differs. Every difference is one this unit meant:

- `NEW` × 269, all `passed`: this unit's tests (243 in the six new files, the rest in the files it extended and the new position's ids in `test_puzzles.py` and `test_port.py`).
- `CHANGED … failure -> passed` × 85 in `test_combat_differential.py`: MTG-21's 84 shadow ids and `…random_blocks[128]`.
- `CHANGED tests.ai.mtg.test_port::test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng: failure -> passed`: MTG-21's Doomsday flip.
- `CHANGED tests.ai.mtg.test_puzzles::test_expected_action_is_legal[mtg-seam-rip-takes-squelcher]` and `::test_expected_action_applies_through_the_engine[mtg-seam-rip-takes-squelcher]: skipped -> passed`: the re-posed Seam Rip (its xfails).
- `MISSING …test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: the next attacker's lifelink hit on it is lost] (was failure)`: replaced by `[a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life]` (passed, among the new ids).

No base id went from passed to failure. Reruns of the differing ids here (`test_combat_differential.py`, the census, `test_puzzles.py`): at the cut, `87 failed, 854 passed, 2 xfailed` twice (step 0 and `out/rerun.cut.txt`); at the head, all passed twice (proof 2 and `out/rerun.head.txt`). None is flaky. **Passed** by PLAN §2.1's rule.

**Round 2**, the same command at `ddbc67cfe` (`after.head`: `ddbc67cfe241d2df103dfe2fbddd6f94a89e47ef`). pytest's last line on the box: `263 failed, 20477 passed, 223 skipped, 153 xfailed, 50 warnings in 2855.90s`. suite_diff: `20846 base ids, 21116 after, 360 differences` (`r2/suite_diff.txt`), which are round 1's 358 and round 2's two new tests, both `NEW … passed`; apart from those two lines it is identical to round 1's `out/suite_diff.txt`. No direct-run file differs. Reruns of the differing files (`test_combat_differential.py`, `test_puzzles.py`, `test_port.py`): with `src/ai/mtg` and `tests/ai/mtg` reversed to the cut, `87 failed, 889 passed, 2 xfailed` twice; at the head, `998 passed` twice (`r2/rerun.*.txt`). None is flaky. `scripts/ci_quick.sh --base b536b3938… --plan mtg`: `domain: mtg`, frontend skip. **Passed** by PLAN §2.1's rule.

## Round 2

The verifier's round 1 (`<scratch>/hd/w6/verify-r1.md`, at `42609d805`) found one blocking fault and six notes. Each, and what was done. Probes and outputs are under `<scratch>/hd/w6/MTG-11/r2/`; tests ran here under `nice -n 10`, ladder runs under `nice -n 19`, one heavy command at a time.

### 1. Blocks: every other Hard decision over 1 s at p95 (proof 6)

**Reproduced.** `r2/kinds.py` plays the games of `ladder.py run --game mtg --a hard --b legacy --pairs 4 --run-seed 101` at `42609d805` and records each Hard call's kind, path and parts. Bench's `other_p95_ms`: 1,042 ms (the builder read 1,046 on the same games). By kind, reference ms (`r2/kinds.head.101.jsonl`):

| Kind, path | Calls | p50 | p95 | max |
|---|---:|---:|---:|---:|
| respond, solved | 367 | 389 | 1,301 | 2,337 |
| respond, own pass or one option | 184 | 3 | 8 | 139 |
| respond, the plan's queue tried first | 92 | 4 | 585 | 1,595 |
| choice, solved | 66 | 147 | 807 | 5,845 |
| target, solved | 16 | 152 | 474 | 744 |
| attack, mulligan, queued choices and targets | 36 | 0 | 0-10 | 10 |

**Cause.** The tail was responses of many options: 39 of the 761 non-turn calls had 12 to 18 options (34 responses: two Three Steps Ahead with their mode sets and targets, Get Lost at each creature, Aang's Iceberg; one choice of 13) or 36 (4 discards to hand size, 2 from 9). `RESPOND_PLAYOUTS` bounds only the worlds, so each option was played out once, and inside each playout every choice met was answered one ply deep at a copy per option: Three Steps Ahead's discard after its draw cost a copy per card in hand. In cProfile of the three slowest solves, `get_legal_actions` took 42-65% of the time, and 30-39% of its calls came from `_apply_priority`, most of them applying a Pass, for which `_take` reads no list. 262 of the 367 solved responses were at an empty stack in the opponent's turn. 52 were in the bot's own turn with an item on the stack: the search port passes the seat's own item there, but `Bot.decide` sent it to the planner, whose queued action then did not match, so the plan's line was dropped and the response solver ran.

**Fix** (`686996273`):
- `bot.ONE_PLY_OPTIONS = 4`: a choice met in a playout with more options is answered by its first option, as the search port answers the other seat's. A target is still answered one ply deep (Aang's Iceberg's exile is where the one ply matters).
- `port._apply_priority`: a Pass skips the engine's legal list. Two random-legal games through the port (`r2/np_same.py`, seeds 3 and 4 to the 30-turn cap) give the same `state_digest`, event log length and cause with and without the list.
- `Bot.decide` passes the seat's own priority in its own turn while its own spell or ability is on top, as the search port does, so the game follows the line the plan scored.

The verifier's suggestion, `RESPOND_PLAYOUTS` 8 to 6, was not taken: it binds only at 8 options or fewer (above 8, every option gets one world), and the tail was above.

**How the bound was chosen** (`r2/corpus.py`: Hard's game of pairing 0 against legacy, Hard second, run seed 101, played to turn 50; every response, target and choice solve was kept and solved again under each variant; CPU ms on this Mac, `r2/corpus.p0w1c.log`):

| Variant | Solves | p50 | p95 | max | Same action as round 1 |
|---|---:|---:|---:|---:|---:|
| round 1: every choice one ply deep, a Pass through the legal list | 131 | 522 | 2,349 | 2,787 | — |
| choices over 4 options by their first, targets one ply deep, a Pass without the list (taken) | 131 | 244 | 959 | 1,148 | 131 |
| choices and targets over 4 options by their first, a Pass without the list | 131 | 249 | 859 | 1,035 | 131 |

Over 203 solves of two earlier runs (the same game, and the pairing's other game, `r2/corpus.p0w1b.log`, `corpus.p0w0.log`), a first option at every choice changed one action: Three Steps Ahead's draw-and-discard at an empty stack, which a first-option discard prices below Pass.

**Regression test:** `tests/ai/mtg/test_bot.py::test_a_response_of_many_options_meeting_a_large_discard_answers_within_a_second`. The position is `mtg-iceberg-in-their-end-step` with Azorius out of `ai_players` (as a ladder seat of this bot is), eight lands, a Quantum Riddler and a hand of 22 (three Three Steps Ahead, Get Lost, Aang's Iceberg and 17 lands). It has 15 options, and each mode-3 cast meets a discard from 23. The test asserts that the median of three decisions, read through `tests.time_bounds.Meter`, is under 1,000 ms. With `bot.py`, `plans.py` and `port.py` as committed before the fix: `AssertionError: [2144, 2195, 1985]`, `assert 2143.73 < 1000.0`, 1 failed (`r2/proof_time_before.txt`). At the head it passes (`r2/pos_probe.py` read 452 and 510 ms).

**The readings** (proof 6): `python3 scripts/ladder.py run --game mtg --a hard --b legacy --pairs 4 --run-seed <s> --out <scratch>/hd/w6/MTG-11/r2/hard_legacy.r2.<s>.json`, at `686996273` (the head's code):

| Run seed | Share | Errors | Hard calls p50 / p95 | Whole turn p50 / p95 | Every other decision p95 | CPU a game here |
|---|---|---:|---|---|---:|---:|
| 101 (round 1: 1,046) | 0.750 [0.500, 1.000] | 0 | 74 / 868 ms | 947 / 2,930 ms | **499 ms** | 38.6 s |
| 102 | 0.625 [0.500, 0.875] | 0 | 4 / 913 ms | 1,194 / 2,301 ms | **248 ms** | 24.2 s |

`timing.reference.matches` is true in both. Every other Hard decision is under PLAN §1.4's 1 s at p95 in both readings. A whole turn reads 2.93 s at run seed 101, 2% under 3 s. Round 1's readings of it were 2.78 s (the builder, seed 101), 2.64 s (the verifier, seed 104) and 2.92 s (`kinds.py`, seed 101), so this round did not move it; MTG-12 reads it on its full runs.

### 2. Note: the `main2` timing was read by no code

Dropped (`2881f6735`). The 14 `main2` hints are now null, `test_hints.TIMINGS` no longer allows the value, and `hints.json`'s `about` and `bot.py`'s docstring say the search port's order (lands, Pass, the rest) casts after combat for every card. Timing counts: `hold` 14, `opp_end` 6, null 90.

### 3. Note: the `held` weight's reason was contradicted by play

Corrected (`2881f6735`). The reason now says that Hard taps out for Quantum Riddler on `mtg-stays-untapped-on-own-turn` at every seed, and that MTG-12 retunes the weight.

### 4. Note: `CAPS` was judged on 4 pairs

Corrected in "The registry (step 9)". `CAPS` stays as it is: MTG-12 measures turns and calls on the full runs.

### 5. Note: an inaccurate reason in "Not done"

Corrected in "Step 11" and "Not done". The cost reason stands, and the brief lets MTG-12 take step 11's runs.

### 6. Note: `_activation_targets` dropped the choice of no target

Real. A registered ability whose only target is optional (`count_type="up_to"`, `optional=True`) was not listed when no target was legal, though the engine offers it and activates it with none (`priority.py` `_emit_activate_target_choice_step`). With legal targets, it lost its choice of none. Fixed in `b62685cf3`: `_activation_targets` returns every choice that `_target_choices` makes. Regression test: `tests/ai/mtg/test_port.py::test_an_activation_whose_target_is_optional_is_listed_with_no_target_too`. With round 1's filter it fails with `assert [] == [()]` (`r2/proof_optional.txt`); at the head it passes.

### 7. Note: redeal and face-down exile

Unchanged. The fix belongs to MTG-12, because the strict xfail is in `tests/test_mtg_engine_rules_w6.py`, which this unit does not own.

### Found on the way

The engine offers a land play in a main phase while a spell is on the stack ("Breaks for others"). After its own cast the new bot now passes, so it no longer meets this.
