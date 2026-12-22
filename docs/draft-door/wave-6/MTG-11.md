# MTG-11: The Magic bot: a turn planner with a hold option, responses, card hints, a mulligan per deck, a combat solver that fits its time, and a port that lists every choice with its action

Wave 6, a late unit (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4, CORE-5 and MTG-21 have merged there, not from `hd-bots`. Your report names the commit you were cut from; every line number below was read at `910384974` (`hd-bots`, waves 1 to 5 merged), so read each again at your cut before you rely on it. It needs MTG-9 (wave 5: the port, the driver, the registry), MTG-10 (wave 5: the combat model and its solvers) and PUZ-mtg (wave 2: the puzzle file), all merged, and, of this wave, CORE-4 (the fork's pickler, the time bounds and the ladder's meter), CORE-5 (the planner's merge and re-plan floor) and MTG-21 (the engine's planeswalker and block rules, and six served spells' targets, which your combat model and port read). Later units that build on it: MTG-12 (wave 7: determinized risk, tuning and the bar), MTG-13 (wave 8: the swap, which seats this bot in the server). Plan: `docs/draft-door/PLAN.md` §1.3 to §1.10, §4.7 rows MTG-11 and MTG-12, §4.14 items 7, 22 and 35. Brief written 2026-12-15.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Magic's bot today is the legacy `AIEngine`: its hard tier scores 0.500 [0.424, 0.569] against its own medium tier, and random-legal takes 0.354 [0.264, 0.444] of the pairs from it (MTG-9's ladder runs, 36 pairs). A first-time player watched it cast Sear with no target, burn face on turn 2 with creatures to clear, mulligan to 5, cast No More Lies on an empty stack in its own upkeep, and block Hired Claw with its 6/7 while Sunspine Lynx's 5 killed it (`mtg.play.md:245-271`). Wave 5 built the pieces of a new bot: a port with a synchronous driver that forks (MTG-9) and a combat model that agrees with the engine on 240 seeded positions, with a block solver and an attack chooser (MTG-10). This unit builds the bot on them, on the shared planner, and closes what wave 5 left open in those pieces.

What a caller sees when it is done (no player meets it yet: MTG-13 seats it):

- **`src/ai/mtg/bot.py`: `Bot(seat, difficulty, rng)`** with `decide(game, decision, port) -> Action`, at `regular` and `hard`, as SCP's and Cats' bots are. It plans its main phase over the whole turn (land, spells, attack, main 2) in worlds re-dealt from its own view, with "hold this mana for an instant" as a line of its own; answers the opponent's spells and attacks (counter the spell that matters, flash in an answer at end of turn); attacks and blocks with MTG-10's solvers scored by its own evaluation; keeps or mulligans by a rule per deck.
- **`src/ai/mtg/hints.json`**, one entry per served card, keyed by name and a sha256 of its rules text and stats, with a test that fails on a missing or stale entry (PLAN §1.8).
- **`src/ai/mtg/features.py` and `weights.json`**: the evaluation, with a weight set per deck plan (beatdown, control), replacing the combat model's placeholder score and unit value.
- **The registry** gains the rungs `regular` and `hard`, so `scripts/ladder.py run --game mtg --a hard --b legacy` plays.
- **The combat model** fits its time: `best_attack` with 8 attackers and a planeswalker answers within PLAN §1.4's 1 s at p95 on the reference machine (today up to 43.9 s); it counts Hired Claw's attack trigger and Sunspine Lynx's "Players can't gain life", and its crack-back may attack a planeswalker. It follows the engine MTG-21 leaves.
- **The port** lists an activated ability with its targets, and the fork of a served game is gated at §1.3's 15 ms of CPU on the reference machine.
- **The puzzles**: every position of `tests/ai/mtg/puzzles.yaml` is played by the new bot, and three of them are this unit's gate: Azorius holds No More Lies on red's turn, Mono-Red curves out, the Lynx waits for the nonbasics.

What does not change: the engine, the cards, the server, the client; the legacy bot and every all-legacy ladder game (proof 3); every recording.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.3 (the port, the fork and redeal tests, the 15 ms rule and what happens over it); §1.4 (the search, the budgets, the time targets); §1.5 (the evaluation); §1.6 (lethal and combat); §1.7 row MTG; §1.8 (hints); §1.10 (the ladder and the bar, all five criteria, the pooled and discordant readings); §2.1; §4.2 ("Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Late units", "Proof greps"); §4.3 row `src/ai/core/*`; §4.7 rows MTG-9 to MTG-13; §4.14 items 7, 22, 35, 36; §5, the rows on bars and on fork and replay costs.
- `docs/draft-door/games/mtg.md`: §2 "How it is played well" (lines 23-62, whole: the two decks' lines and the general lines), §4 "A bot for this game" (lines 117-154: the main-phase planner with a hold option, responses, determinization, mulligan, card profiles), §7 units 18 and 19. Its line numbers into the code are stale.
- `docs/draft-door/games/mtg.play.md`: "What the bot did that a person would find stupid or unfair" (lines 245-271).
- `docs/draft-door/wave-2/PUZ-schema.md`: "The normalized action", "How a bot passes a position" (the `twin` rule), "How a consuming bot unit uses the file".
- Reports: `wave-5/reports/MTG-9.md` whole (the port, the cursor, the decisions, the id grammar, "What `legal` supplies with a cast, and what is still asked", the costs, "Not done"); `wave-5/reports/MTG-10.md` whole (the model, the pruning, the crack-back, step 8's times, "Not done"); `wave-5/reports/MTG-20.md` "Breaks for others" (the legacy bot's optional casts; the mid-action picks); `wave-5/reports/INTEGRATION.md` "Breaks for others", Magic (lines 168-180), and in its Closing "The verifiers' findings" (MTG-10's planeswalker chump fix) and "Still open for wave 6"; `wave-5/LANDING.md` "Time bounds" (how `tests/time_bounds.py` reads a bound; the box reads Magic's fork 1% to 15% under the Mac). This wave's reports at your cut: CORE-4's (the pickler, `bench`'s meter, where the calibration lives), CORE-5's (the merge rule and the re-plan floor) and MTG-21's (above all its "Tests this unit flips", addressed to you). Read SCP-8's brief or report if merged, for how a bot unit set its budgets and read its time through the meter.
- The code (at `910384974`; read again at your cut):
  - `src/ai/core/planner.py` whole (389 lines at `910384974`; CORE-5 changes it, so read it at your cut): the docstring (a line ends where the decision leaves the seat; the true game is read only through `port.decision`, `port.legal` and `fork_for_seat`), `_Search`, `plan_turn`, `choose` (a `solver` gets one dealt world), `PlannerBot`. `src/ai/core/budget.py` (the presets). `src/ai/core/port.py` (`Action`, `Decision`, `Result`, `View`). `src/ai/core/fork.py` (`fork_for_seat`, `fork_world`, `state_digest`). `src/ai/core/bench.py`: the docstring `:1-72`, `Meter` `:111`, `RandomLegal` `:135`, `play_port` `:153`, `run` `:194`, `bar` `:402`. `scripts/ladder.py`.
  - `src/ai/scp/bot.py` (a bot on `PlannerBot`: per-faction budgets set from measured costs and written in the docstring, solvers per decision kind, and `plans.TrapGuard`, a port wrapper the bot plans through) and `src/ai/cats/bot.py`.
  - `src/ai/mtg/port.py` whole (1,259 lines): the docstring `:1-52` (decisions, the id grammar), `CAPPED` `:80`, `CHANCE_CARDS` `:95`, `_block_pairs` `:378-384`, `_target_choices` `:571-595`, `_max_x` `:598`, `_spree_variants` `:615`, `priority_actions` `:637-680` (an action whose card is not a spell being cast, an activation among them, is listed once with no targets, `:660-670`), `_cast_variants` `:683-691` (X only when the offer has no `ability_id`, `:689`), `_attack_actions` `:715`, `_block_actions` `:733-751`, `choice_actions` `:777`, `player_action` `:808-837` (it already decodes `t:` for any prefix), `_apply_block` `:885-906`, `MTGPort` `:1006-1136`.
  - `src/ai/mtg/combat.py` whole (1,056 lines): the docstring `:1-131` (the engine departures `:51-72`, the pruning `:78-122`), `Unit` `:153` (`value`, `:162`), `snapshot_of` `:216-242` (`value=_mana_value(obj) + power + toughness`, `:235`), `may_block` `:272-283`, `_compose` `:433-495` (the planeswalker's death at a hit), `default_score` `:515-546`, `plan_blocks` `:581`, `_BlockSolver` `:585`, `plan_attack` `:890-956`, `_doom_bound` `:959`, `_crack_back` `:1022-1056` (it attacks the player only, `:1046`).
  - `src/ai/mtg/registry.py` whole (307 lines): `CAPS` `:59`, `deal` `:78`, `_Legacy` `:93`, `BOTS` `:140-144`, `_play_port` `:229`.
  - `src/engine/priority.py:1041-1095` (`_handle_activate_registered_ability_sync`: an activation that arrives with `action.targets` skips the target prompt) and `get_legal_actions`.
  - `tests/ai/mtg/` whole: `puzzles.yaml` (25 positions; `mtg-no-counter-on-an-empty-stack` `:100-127` is posed `decision: main`; `mtg-seam-rip-takes-squelcher` `:646-670` holds `after: [MTG-11]`), `puzzle_setup.py`, `test_puzzles.py` (`_xfail_if_after` `:197`), `test_port.py` (the chance census `:300-384`), `test_fork.py` (the served pairing recorded, not gated, `:225-240`; the fixture's gate `:262-268`), `test_redeal.py`, `test_driver.py`, `test_registry.py`, `test_combat_differential.py` (the legality check `:196-210`, `TABLE` `:413-490`), `test_combat_model.py`, `test_combat_puzzles.py`.
  - `tests/time_bounds.py` at your cut (CORE-4 holds it: `fork_cost`, `assert_fork_is_cheap`, `Meter`, `at_reference`, `REFERENCE_CALIBRATION_MS`).
  - `src/decks/served.py` (the 8 served decks).

## Files you own

- `src/ai/mtg/*`: `port.py`, `combat.py`, `registry.py`, `__init__.py`, and new `bot.py`, `features.py`, `plans.py`, `weights.json`, `hints.json`.
- `tests/ai/mtg/*`: `puzzles.yaml` and `puzzle_setup.py` (only as "Puzzle files move with the change" asks: a re-posed position, a loader that follows the engine), every existing test file there, each test you change named in your report, and new test files there (suggested: `test_bot.py`, `test_bot_puzzles.py`, `test_hints.py`, `test_features.py`).
- Your report: `docs/draft-door/wave-6/reports/MTG-11.md`.

## Scope against the plan's row

1. **MTG-21 is a need.** The row's late table names CORE-4 and CORE-5. MTG-21 (this wave, early) changes what your files model and test: a planeswalker that combat takes to 0 now dies at the state-based check after the step, so a later hit lands with its lifelink (`combat.py`'s departure 3, `_compose`, and the differential's `TABLE` case "a planeswalker a hit takes to 0 dies at once …"); a shadow creature may no longer block one without shadow (departure 4, `may_block`, and the differential's legality check, which compares both ways); `check_blocks` refuses a blocker declared twice and a "can't block" creature (departure 5); six served spells take their target as they are cast; Doomsday Excruciator exiles libraries face down (the chance census). Your step 1 brings the model and its tests to that engine. If MTG-21 has not merged at your cut, stop and ask the coordinator before step 1.
2. **The bar is MTG-12's**, not this unit's (§4.7: MTG-12 "Determinized risk, tuning, the bar"). This unit gates criterion 4 on the three positions the row names and criterion 5's time on the decisions it builds, and measures the rest on tuning seeds for MTG-12 (step 11).
3. **Hired Claw and Sunspine Lynx** go into the model, not `plans.py`, if the differential can then prove them (a snapshot field each: a unit's attack-trigger damage to the defending player, and "no life is gained" while a Lynx is on the battlefield). The row says `plans.py` takes them; the model is the place the differential checks, so prefer it, and say which you chose.
4. **Not yours:** the planner, the fork, the bench and the time bounds (`src/ai/core/*`, `tests/time_bounds.py`; a change you need goes in your report, PLAN §4.3); the engine and the cards (an engine break you meet goes in your report with a probe); the server's seating of the bot (MTG-13); the faces of the choices (MTG-14).

## Do not touch

- `src/ai/core/*`, `scripts/ladder.py`, `tests/ai/core/*`, `tests/time_bounds.py`, `tests/test_time_bounds.py`.
- `src/engine/**`, `src/cards/**`, `src/decks/**`, `src/server/**`, `frontend/**`.
- The legacy bot (`src/ai/{engine,evaluator,heuristics,...}.py`, `src/ai/strategies/*`).
- `tests/ai/mtg/puzzles.yaml`'s positions, `expect`s and `avoid`s, except the two re-posings of step 10 and a change that a rule of PLAN §4.2 asks, each named with its reason. Your bot may not pass by changing what a position expects.
- `tests/server/snapshot_recorder.py`, `tests/fixtures/**`: never commit a recording.
- `CLAUDE.md`.

## Change

Commit each green step on its own, in this order. Steps 1 to 4 fix the pieces the bot stands on; steps 5 to 9 build the bot; steps 10 and 11 measure it. The unit is large: if it runs long, finish and commit whole steps, and the report names the steps left, which MTG-12 takes.

### Step 0. Reproduce at your cut

Before any edit, write probes in `<scratch>/hd/w6/MTG-11/` and keep their output. Expect (wave 5's numbers; at your cut CORE-4 and MTG-21 may have moved some):

| Probe | Expected |
|---|---|
| `best_attack` on 30 positions of 8 attackers and one planeswalker against 6 blockers, lives 1-20 (MTG-10's `tools/timing.py` was lost with the scratch folder; rebuild it from its report, "Step 8: time"), each call read on the reference machine through `tests/time_bounds.py` | p50 about 0.5 s, p95 3.7 to 6.0 s, max 43.9 to 47 s (MTG-10, its verifier) |
| A served pairing's fork at turns 4, 8, 12 (`tests/ai/mtg/test_fork.py`'s `played` fixture, Mono-Red Aggro against Golgari Midrange, seed 8) through `fork_cost` | 9.6 to 10.4 ms of CPU on the Mac at load 14 at MTG-9's head; 20.3 ms on the loaded box; after CORE-4, lower (its report gives Magic's number) |
| `PORT.legal` at a `main` decision where Vivien Reid or Ugin, Eye of the Storms can activate a targeted ability | the activation listed once, with no `t:`; applying it opens a `target` decision |
| The served X spells and casts: each served card whose cast offer has an `ability_id` and whose cost holds X | the brief writer knows of none; Nature's Rhythm's normal cast is the only X listed |
| A bot seat (not in `ai_players`) casting Deadly Cover-Up with evidence, Requiting Hex with blight, and a spell at The Unagi of Kyoshi Island paying its ward through the port | each pick (`collect_evidence`, `blight`, the ward's `tap`) is a `choice` decision of the same seat; say whether `apply` and `legal` carry each through with no `PortError` |
| `PORT.adopt` on `mtg-no-counter-on-an-empty-stack` | the port names the decision `respond`; the yaml says `main` |
| `tests/ai/mtg/test_puzzles.py -rA` | 2 xfailed, both `mtg-seam-rip-takes-squelcher` ("needs MTG-11") |
| The tests MTG-21's report names as flipped in `tests/ai/mtg/` | each fails at your cut as that report says |
| A legacy-only run: `bench.run(bench.load("mtg"), "legacy", "legacy-medium", 8)` as JSON without `timing` | keep it as `ladder.cut.json` (proof 3) |

Record Magic to scratch at your cut: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/hd/w6/MTG-11/mtg.cut.json`. Run `ruff check --select F --output-format concise` on each file you will edit and keep the counts.

### Step 1. The combat model follows the engine at your cut (`src/ai/mtg/combat.py`)

1. **The planeswalker** (MTG-21): a planeswalker at 0 loyalty dies at the check after the damage step, not at the hit; a later hit at it in that step is dealt, removes nothing more and gains its lifelink. `_compose` (`:433-495`) settles it per step. Fix the docstring's departure 3.
2. **Shadow** (MTG-21): `may_block` refuses a shadow blocker on an attacker without shadow; departure 4 goes. Departure 5 now reads that `check_blocks` refuses both, as the model does.
3. **Hired Claw and Sunspine Lynx** (scope item 3): the snapshot reads Hired Claw's attack trigger (1 damage to the defending player as it attacks) and a Sunspine Lynx on the battlefield (no player gains life, so lifelink gains nothing); `resolve` applies both; the differential's served pool takes both creatures, and `test_the_served_pool_leaves_out_only_the_creatures_named` names none of them. If either cannot be modelled exactly, it stays out of the pool and the bot's `plans.py` prices it; say why.
4. **The crack-back may attack a planeswalker** (`_crack_back`, `:1046`; `_doom_bound`, `:974`): the defender's next attack may go at each of the attacker's planeswalkers too, within step 2's time.
5. **Tests:** the differential's `TABLE` cases follow the engine (each changed case named, with the engine's reading at your cut); the random-position tests pass on all their seeds; new cases: a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life (regression, fails at your cut with the model as merged); a shadow blocker on a plain attacker is refused by both; Hired Claw's attack and a lifelink fight beside a Lynx resolve as the engine does; a crack-back at a planeswalker the attack left unguarded lowers the attack's value.

### Step 2. `best_attack` fits PLAN §1.4's 1 s

1. The time: any Hard decision other than a whole turn under 1 s at p95 on the reference machine, read through `tests/time_bounds.py` (§4.2). Today `best_attack` with 8 attackers and a planeswalker reads p95 3.7 to 6.0 s and max 43.9 s (step 0).
2. The fix is yours, on evidence. MTG-10's suggestion: a node budget that returns the best attack found so far, since attacks are tried best bound first (`plan_attack`'s order). Others: a tighter bound for the crack-back of unblockable defenders (MTG-10's slowest position spent 34 of 42 s on defender replies for attacks the crack-back then ruled out), or a cap on assignments with many attackers at a planeswalker. A cut must keep the empty attack, every found lethal and every attack the bound cannot rule out within the budget; say what it gives up.
3. The score: from step 5 on, the solvers score with the bot's evaluation. `plan_attack`'s pruning needs a zero-sum score (`score(o, attacker) == -score(o, defender)`) and `plan_blocks`' a monotone one (MTG-10's report): step 5 keeps both properties, with a test.
4. **Tests:** a regression test: over 30 seeded positions of 8 attackers and a planeswalker against 6 blockers, `best_attack`'s p95, read on the reference machine through `tests/time_bounds.py`, is under 1,000 ms (fails at your cut); the brute-force checks of `test_combat_model.py` still pass where the budget does not bind; the 15 combat puzzles and the three yaml combat positions still pass. Mark the timing test `slow` only if it takes over five minutes on the suite box.

### Step 3. The port (`src/ai/mtg/port.py`)

1. **An activation with targets.** `priority_actions` (`:660-670`) lists an activation once, with no targets, and the engine then asks them as a `target` decision. For a registered ability (`activated:N`) with `target_requirements`, list one action per legal choice of its targets (`_target_choices`), its id carrying `t:` (already decoded by `player_action`, `:808-837`); the engine takes pre-supplied targets and skips its prompt (`priority.py:1078-1095`). Loyalty abilities (Ugin, Eye of the Storms; Vivien Reid) are among them: check how `make_loyalty_ability` registers its targets. An activation whose targets the engine asks some other way stays as it is, named in the report.
2. **X for any cast whose cost holds X** (`_cast_variants`, `:689`, lists X only with no `ability_id`). Reproduce which served offers need it (step 0); list X wherever the offer's total cost holds X, and test it on Nature's Rhythm and on any served alternative cast with X, or on a test-local card if no served one has it.
3. **The mid-action picks** (MTG-20): `collect_evidence` and `blight` asked on a `hand:additional` cast before its targets, and The Unagi's ward's `tap` after `pay`. Each is a `choice` decision of the casting seat; make each carry through `legal` and `apply` for a bot seat, as step 0 found them, and test each through the port.
4. **Listing sizes.** `CAPPED` counts listings that met `MAX_LISTED`; with step 3.1 a planeswalker's targets multiply the main decision's actions. Report the counts over step 11's runs.
5. **Tests** in `tests/ai/mtg/test_port.py`: Vivien Reid's targeted ability is listed once per legal target, and applying one opens no `target` decision (regression, fails at your cut); the X listing; the three picks played through `PORT` by a bot seat to the spell's resolution; `test_the_port_lists_what_the_puzzle_loader_reads_as_legal` still passes (the loader reads activations as one action each: extend the comparison, not the loader, unless the loader must follow, PLAN §4.2 "Puzzle files move with the change"); the chance census passes, with `CHANCE_CARDS` following MTG-21's Doomsday Excruciator if the census now finds it.

### Step 4. The fork of a served game is gated (`tests/ai/mtg/test_fork.py`)

PLAN §1.3: a game whose fork costs more than 15 ms at turn 8 on the reference machine gets a game-specific fork before its bot. MTG-9 gated the core's fixture decks (`test_a_fork_of_the_core_fixture_at_turn_8_is_cheap`) and recorded the served pairing (9.7 ms on the Mac, 20.3 ms on the loaded box).

1. `test_costs_are_recorded_at_turns_4_8_and_12` (or a new test beside it) asserts `assert_fork_is_cheap` (CORE-4's, from `tests/time_bounds.py`, with no mark or waiver of your own) on the served pairing at turn 8, and on the one game of each served deck in seat 0 (8 games, seed 8, random-legal to turn 8) whose fork is the costliest; record the table of all 8 in your report.
2. If a served game's fork is over 15 ms or slower than a deep copy at your cut, stop this step: report the numbers to the coordinator (PLAN §1.3: such a game gets its own fork before its bot unit; the fork is CORE-4's), keep the test asserting the bound, and say in the report that it fails.
3. Fix the module docstring (`:1-25`): the served pairing is gated, not only recorded.

### Step 5. The evaluation (`src/ai/mtg/features.py`, `weights.json`)

PLAN §1.5 and `mtg.md` §2's general lines. A linear sum of features with weights from JSON, one set per deck plan:

1. **Features** (names are suggestions): each seat's clock (turns to kill through the other's untapped blockers, from power on board and burn in a known hand), life with a steeper weight near 0 (MTG-10's `life_value`), board value per creature from its stats and keywords (not mana value alone), planeswalkers and their loyalty, cards in hand, lands and untapped mana, nonbasic lands under the opponent's Sunspine Lynx, and **mana held for an instant-speed card in hand** whose hint says `hold` or `opp_end` (step 6), so a line that leaves No More Lies' mana up scores its value at end of turn. A feature reads only what the seat's view holds; in a dealt world, the world's hand is the opponent's.
2. **Plans.** Each served deck gets a plan, beatdown or control, in `weights.json` (Mono-Red Aggro, Mono-Green Landfall, Simic Ouroboroid as you judge; Azorius and Jeskai Control as control), and the role is read from the clocks when the plan's label and the clocks disagree (`mtg.md`: "Who is the beatdown is set by the clocks"). Each weight carries its reason in a `"fit"` note, as SCP's do. Fitting weights from positions (§1.5's logistic regression) is MTG-12's; set them by hand here.
3. **The combat score** for the solvers is the evaluation's combat part: zero-sum and monotone (step 2.3), and `Unit.value` comes from it, not from `_mana_value + power + toughness` (`combat.py:235`).
4. **Tests** in `tests/ai/mtg/test_features.py`: zero-sum and monotone on the differential's positions; a held No More Lies with {1}{U}{U} up scores above the same board tapped out; the clock reads beatdown for Mono-Red ahead on board and control for Azorius behind; two true states with one view score alike in one world.

### Step 6. Card hints (`src/ai/mtg/hints.json`, `tests/ai/mtg/test_hints.py`)

PLAN §1.8. One entry per served card (the 8 decks' cards; `src/decks/served.py`), keyed by name, with `sha` a sha256 of its rules text and stats, and `{"timing": "hold" | "main2" | "opp_end" | null, "bot_can_play": true | false, "role": ...}`. Expected users: the counters (No More Lies, Disdainful Stroke), the flash answers (Aang's Iceberg), the instants (Three Steps Ahead, Get Lost, Lightning Helix, the burn), the creatures best cast in main 2. Draft them yourself: no API key is given (PLAN §6, ask 3). No served card is `bot_can_play: false` unless you show it misplays, and a served deck may hold none (§1.8 item 3).

**The test** fails on a served card with no entry, on an entry whose `sha` differs from the card's text and stats now, and on a `role` claim the card's events do not show: play the card on MTG-9's chance-census table (`tests/ai/mtg/test_port.py`'s `census_position`) and check the events its role implies (`removal`: a destroy, exile or damage to a creature or planeswalker; `counter`: a countered spell; `burn`: damage to a player or creature; `draw`: a draw; `threat`: a creature or planeswalker that stays). Keep the role vocabulary that small, and say what each checks.

### Step 7. Scripted lines and the mulligan (`src/ai/mtg/plans.py`)

1. **Mulligan, a rule per deck** (`mtg.md` §4: land count, colours, a play by turn 2-3): keep 7 with 2 to 5 lands (the deck's own bounds), both colours a two-colour deck needs by turn 3, and a spell castable by turn 3; mulligan otherwise, never below 5 by this rule (`mtg-keeps-a-good-seven`). The bottom cards after a mulligan (MTG-9's `choice` decision): the ones the keep rule values least.
2. **A line the search cannot see**, only where a position shows it, with the position named. The hold option (step 5's feature) is the evaluation's, not a script.
3. **The search port** (a wrapper the bot plans through, as SCP's `plans.TrapGuard` wraps its port): a planner line ends where the decision leaves the seat (`planner.py:12-28`), and in Magic the other seat gets a decision after nearly every cast (its `respond`) and at every attack (its `block`), so without a wrapper a line ends at the first cast. Inside a dealt world, the wrapper's `apply` answers the other seat's decisions until the seat's own decision, the game's end, or the end of the seat's turn: its `respond` by passing (the risk of its answer is MTG-12's "determinized risk"; the threat term prices it until then), its `block` by `best_blocks` with the bot's score, its `choice` and `target` by the first legal option. At the seat's own `attack` decision it lists only `best_attack`'s choice and no attack, so the beam does not spend a copy per assignment. The wrapper never touches the true game: the planner calls `apply` only on its copies (`planner.py:56-60`), and `decision` and `legal` on the true game stay the real port's. Test that: a plan of the wrapped bot leaves the true game's `state_digest` unchanged.

### Step 8. The bot (`src/ai/mtg/bot.py`)

1. `Bot(seat, difficulty, rng)` with `decide(game, decision, port)`, built on `PlannerBot` (CORE-5's, at your cut) with the evaluation of step 5, a threat (the opponent's best attack into the seat's untapped board next turn by `best_attack` on the world's board, plus burn from the world's hand), a prior (land first; a cast of a hint's `main2` card after combat; `best_attack`'s choice first at an attack), the search port of step 7, and solvers per kind:
   - `attack`: `best_attack` on the dealt world with the bot's score;
   - `block`: `best_blocks`;
   - `respond`: apply each enabled option in each world, then pass for both seats until the stack is empty (or a decision of another kind), and score there, so a counter is priced by what it stops (`mtg.md`: "Counter the spell that matters (Lynx, Hellkite, a second threat), not the first spell cast"; "Hold mana on their turn and spend it at instant speed"); a hint's `opp_end` card is cast in the opponent's end step when the scores tie;
   - `mulligan` and its `choice`: `plans.py`;
   - every other `choice` and `target`: `planner.choose`.
2. **Budgets** (`BUDGETS`, `regular` and `hard`), set from your measured costs at your cut (fork, `fork_world`, `apply`, `legal`, `state_digest` with facts, the evaluation, the threat), as SCP-7 set SCP's, so that a Hard turn, re-plans included, fits 3 s at p95 and every other Hard decision 1 s at p95, on the reference machine, read through `bench`'s meter (CORE-4: a call's CPU time converted through the calibration). Write in the docstring how each number was set. Regular is the same bot with a smaller budget. `wall_ceiling_s` stays the server's.
3. **Tests** in `tests/ai/mtg/test_bot.py`: the same view gives the same choice (CORE-3's test, `tests/ai/core/test_planner.py`'s, on two Magic states that differ only in the opponent's hand and library order, at Hard, for a `main` and a `respond` decision); a seeded `hard` against `random` game through `bench.play_port` finishes with no error or `PortError`; the same seed plays the same game twice, and under `PYTHONHASHSEED` 1 and 2 (id-free digests); a plan reaches main 2 (a line passes the attack and the opponent's blocks).

### Step 9. The registry (`src/ai/mtg/registry.py`)

1. `BOTS` gains `regular` and `hard`: `factory(seed, deck)` giving a function of the seat that builds `Bot(seat, tier, bot_rng(seed))`, as SCP's `_new` does. `legacy`, `legacy-medium` and `random` stay as they are.
2. `CAPS` (78 turns, 1,833 decisions) was set from legacy games: measure the most bot calls in one game over step 11's runs; if a new-bot game comes within 1.5 times that of the cap, raise `decisions` to 1.5 times the measured most and say so. A cap draw names its cause.
3. The docstring's "The new bot's `regular` and `hard` are MTG-11's" becomes what they are.
4. **Tests** in `tests/ai/mtg/test_registry.py`: one pair of `hard` against `legacy` and one of `regular` against `random` finish with no error, each record naming its bots by seat; the existing tests pass unchanged.

### Step 10. The puzzles (`tests/ai/mtg/test_bot_puzzles.py`; two re-posings)

1. **`mtg-no-counter-on-an-empty-stack`** (`puzzles.yaml:100-127`): its `decision: main` becomes `respond`, the kind the port names a priority in the active seat's upkeep (MTG-9). Name the change in your report with that reason.
2. **`mtg-seam-rip-takes-squelcher`** (`:646-670`): Seam Rip's exile is its enters trigger's target, asked after the cast (MTG-9's "still asked" list), so a cast with `targets: [squelcher]` is never offered. Re-pose it by the schema so the bot is judged on the choice the note makes ("Take Squelcher first"): the `main` position expects the Seam Rip cast, and the trigger's `target` decision, built through the loader, expects Squelcher (a second position with its own id and the same source line, or the schema's form for a decision after a prelude: PUZ-schema decides). Remove `after: [MTG-11]`; the two xfails become passes, named.
3. **The bot on every position**: each of the 25 (26 with a split Seam Rip) at Hard over bot seeds 0 to 4 (`seed_for(1, <position id>, k)`), and at Regular with seed 0; the bot's action normalized to the loader's pattern and checked against `expect` and `avoid` by PUZ-schema's rule, `twin` included. **Gated here:** `mtg-holds-no-more-lies`, `mtg-curves-out` and `mtg-lynx-waits-for-nonbasics` pass at Hard on all five seeds (the row's proof). Every other position is reported (pass or fail, with the bot's action, its line and that line's score beside the expected line's); criterion 4 (every blunder position, at least 90% of the play-well ones) is MTG-12's bar, so a failing position here is fixed in the bot if you can, else reported, never by changing the position.

### Step 11. Measured, not gated: the runs MTG-12 starts from

PLAN §1.10's bar is MTG-12's. Give it numbers, on the tuning seeds only (run seeds 101 to 110); never play run seed 1, which the bar reads and no unit tunes on.

| Run | What it tells |
|---|---|
| `python3 scripts/ladder.py run --game mtg --a hard --b legacy --pairs 72 --run-seed 101 --out <scratch>/hd/w6/MTG-11/hard_legacy.json` | criterion 1's direction (two pairs per served pairing), the per-deck table (criterion 2), the fire census |
| `--a hard --b random --pairs 36 --run-seed 102` | criterion 3a's direction (the bar reads it on a pooled 1,000-pair run, §1.10) |
| `--a hard --b regular --pairs 36 --run-seed 103` | criterion 3b's direction |
| every run | errors (none allowed), the turn and decision caps met, and `timing`: per call and per whole turn, Hard and Regular, p50 and p95, read through `bench`'s meter on the reference machine (criterion 5) |

- **The fire census** (the runs' `fire`): for each served card, whether the new bot played it. Report on each card the row names: Boomerang Basics (never cast by the medium bot in 6 Izzet games), Craterhoof Behemoth, Keen-Eyed Curator and Agna Qel'a (never fired), a Spree card's modes past the first, a land played from exile and a waterbend (none in MTG-6b's games), Burst Lightning kicked (the legacy bot never kicked it, MTG-20), Vivien Reid cast (the medium bot did not). A served card the bot never plays is named with why.
- **Cost.** MTG-9's legacy games took about 3 s of CPU each; a new-Hard seat at a 3 s turn over 15-25 turns is about a minute a game. Time the first 4 pairs before you plan the rest. Runs over 10 CPU-minutes go to the suite box (`<scratch>/hd/remote_suite.sh`, a copy with its run line changed, as SCP-7's `remote_ladder.sh` was; one run at a time, at its low priority), at most two shard processes at once there.
- **When a number is poor,** report it with its run: the share and interval, the per-deck table, the causes, the caps, the times. Never a lowered bar, a cut run or a changed position.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Found by | Step |
|---|---|---|
| §4.14 items 7 and 22: `best_attack` with 8 attackers and a planeswalker takes p95 6.0 s, max 43.9 s, against 1 s; its score and `value` are placeholders | MTG-10, its verifier | 2, 5 |
| §4.14 item 35: the model leaves out Hired Claw and Sunspine Lynx; the crack-back spares planeswalkers | MTG-10 | 1 |
| §4.14 item 35: the port lists activated abilities without targets, and X only for a normal cast | MTG-9 | 3 |
| §4.14 item 35: a served pairing's fork is recorded, not gated | MTG-9 | 4 |
| §4.14 item 35: `mtg-no-counter-on-an-empty-stack` is posed as `main` | MTG-9 | 10 |
| §4.14 item 35: mid-action `collect_evidence`, `blight` and The Unagi's `tap` | MTG-20 | 3 |
| §4.14 item 35: the legacy seat answers casts the engine refuses ("Bitter Triumph: nothing happened"), which the registry asks again | MTG-9 | none: context for MTG-12; the registry keeps asking |
| §4.14 item 36: list blocks through `may_block` and `blocks_are_legal`, never `check_blocks` alone | MTG-10 | 1, 3 (MTG-21 makes `check_blocks` refuse them too; `_block_actions` keeps its check) |
| The row: Seam Rip's position re-posed if its target is a pending choice | PUZ-mtg, MTG-6 | 10 |
| The row: Boomerang Basics, Craterhoof Behemoth, Keen-Eyed Curator, Agna Qel'a; Spree modes, lands from exile, waterbend; Burst Lightning's kicker; Vivien Reid | MTG-6, MTG-6b, MTG-18, MTG-20 | 11 |
| MTG-21's "Tests this unit flips" in `tests/ai/mtg/` | MTG-21 | 1, 3 |
| PKM-7 (this wave, an early unit, merged at your cut): the base empty-library draw now emits `PLAYER_LOSES` with reason "empty library", so `MTGPort.outcome`'s fallback branch (`port.py:1106-1107` at `910384974`) has no case. Delete it, or keep it with its reason; say which (the checker, 2026-12-15) | PKM-7's brief | 3 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at your cut and passes at your head**: reverse only that step's source commit in your worktree (`git diff <cut>..HEAD -- <source files> | git apply -R`), run the test, restore with `git checkout -- <files>`. Paste both runs for steps 1 (the planeswalker lifelink case), 2 (the time test), 3 (the targeted activation).
2. **The tests:** `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg tests/ai/core` passes; so does every `tests/ai/*/test_puzzles.py`.
3. **Legacy games are unchanged:** step 0's `bench.run(..., "legacy", "legacy-medium", 8)` JSON without `timing`, at your head, equals `ladder.cut.json`.
4. **The positions:** `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg/test_bot_puzzles.py -rA` passes, with each position's action and time printed; step 10's table in your report.
5. **The fork:** `tests/ai/mtg/test_fork.py` passes, with the served game's gate (step 4); the table of the 8 decks' turn-8 forks.
6. **Time:** step 2's test; and step 11's `timing`, Hard per decision and per whole turn at p95 on the reference machine.
7. **Replay:** step 8's two-hash-seed test.
8. `python3 -c "import src.ai.mtg.bot; import src.server.main"` exits 0; `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0 did not.
9. **suite_diff** (PLAN §2.1) against the base files the run's prompt names (a late unit's proof runs against the wave's branch at its cut, §4.2). The only allowed differences: your new test ids, all passed; the ids MTG-21 flipped in `tests/ai/mtg/`, now passing; the ids you changed on purpose, each named (the Seam Rip xfails, the re-posed position). A differing id that changes between runs of one commit is flaky: rerun it twice at your cut and twice at your head. `scripts/ci_quick.sh --base <cut> mtg` should not escalate (no shared path); show it or show the full run.

## What must not change

- The engine, the cards, the decks, the server, the client.
- Every all-legacy game (proof 3), and the legacy bot's code.
- `tests/ai/mtg/test_driver.py`'s equality of the driver and `run_turn`.
- The puzzle file's positions, `expect`s and `avoid`s, but for step 10's two re-posings.
- Every recording: the server does not seat this bot (MTG-13 does). Record Magic at your head (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/hd/w6/MTG-11/mtg.head.json`) and `cmp` it with `mtg.cut.json`; a difference is a defect of this unit (`port.py` is not on the server's path), found before you go on.

## Rules every wave-6 unit follows

- **Base.** Your cut of `hd-w6-all`, after CORE-4, CORE-5 and MTG-21 merged there; your report names that commit. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff, on the suite box. Ladder runs and profiles under 10 CPU-minutes run here at `nice -n 19`, one at a time; longer ones go to the suite box as step 11 says. Start no long-lived process. Never stop a process by pattern. A time bound is read through `tests/time_bounds.py` and is a bound on the reference machine; one your work comes near is read on this Mac, never decided by the box alone (§4.2).
- **Bugs.** A real bug you fix gets a regression test that fails at your cut and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** Compare a box run only with a box run.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch files go in `<scratch>/hd/w6/MTG-11/` (make it; keep `notes.md` there and continue from it after an interruption: this machine rebooted three times on 2026-12-15), never `/tmp` and never the repository.

## Return

- The cut commit, then the commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the cut run beside the head run for every regression test.
- Step 0's probe table, at your cut and at your head.
- As built: the combat model's changes and its departures as they now read; `best_attack`'s time fix and what it gives up; the port's activation targets, X and picks; the fork table of the 8 decks; the evaluation's features, each plan's weights with their reasons, the combat score's properties; the hints (counts by timing and role; the role checks); the mulligan rule per deck; the search port and what it answers for the other seat; the solvers; `BUDGETS` with how each number was set and the per-call costs; the registry's rungs and `CAPS`.
- The positions: per position, Hard's action over the five seeds and Regular's, pass or fail, time; the twin pairs; the two re-posings.
- Step 11's runs: each command, share and interval, per-deck table, causes, caps, timings, and the fire census with each named card.
- Every test id added, changed in body or replaced, with the reason; MTG-21's flipped ids and what each now holds.
- What this brief asked that you did not do, and why; the steps left for MTG-12 if the unit ran long.
- Breaks you met that belong to another unit, one line each; any core change the bot needed (the planner, the bench, the fork), for the coordinator.
