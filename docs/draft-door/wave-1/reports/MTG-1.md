# MTG-1 report: dead MTG bot code and two MTG bot bugs

Branch `hd-w1/MTG-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Below, `<base>` is a
checkout of the base, `<head>` is this branch's worktree, and `<scratch>` is the unit's
scratch folder. Round 2 (the fixer's pass after verification) is at the end.

## What changed for a player or a caller

- **The bot no longer taps lands as actions.** A land's mana ability is not a
  bot candidate. Lands are tapped when a spell or ability is paid for. In 15
  seeded games across five deck pairs, the bot tapped battlefield lands 0
  times; the base bot tapped lands 2 to 50 times a game per side. The only land taps left are
  of lands in the hand, which the engine wrongly offers (MTG-3).
- **Auto-pay charges what legality offers** (`src/engine/mana.py`, outside this
  unit's list; see Round 2 for why). At the base three kinds of cost passed
  legality and were then paid with nothing: floating mana plus lands, a hybrid
  symbol paid from lands, and the same for spells. Legality also read a
  multi-colour land as its first colour only, so a `{1}{B}` spell was not
  castable from two U/B duals. Now `can_cast` and `pay_cost` share one planner:
  floating mana first, then untapped lands, each multi-colour land trying the
  colours the cost names.
- **No crash on a costless graveyard activation.** An unearth, embalm or
  eternalize `LegalAction` without a `mana_cost` is scored from the card's
  printed mana value. At the base the scorer called `self._get_mana_value`,
  which `AIEngine` never defined, so `get_action` raised `AttributeError`, and
  the server re-raises it.
- **Dead code is gone**, about 2,000 lines of it (list below). Callers see two
  changes: `UltraStrategy()` takes no `provider` or `config`, and
  `AIEngine.create_ultra_bot()` no longer builds an LLM provider only to store
  it. `prepare_for_match` still asks for a provider when it makes layers.
- **The Phyrexian card frame is gone** (`PhyrexianCardFrame.tsx` and the `.phx-*`
  CSS). Nothing imported it, so nothing on screen changes.

## Commits

- `4f4f91039` fix(ai): stop the MTG bot tapping lands for nothing and crashing on a costless graveyard activation; cut AIEngine's dead entry points
- `29bbe5953` refactor(ai): delete the strategies', heuristics' and evaluator's dead MTG bot code
- `d14900254` refactor(frontend): delete the Phyrexian card frame and its .phx-* styles
- `e14636ac7` revert(ai): keep land mana abilities as bot candidates until the engine charges for what it offers
- `300869687` docs(draft-door): MTG-1 report
- `8f8da7d16` fix(mana): charge every cost legality offers, then drop land mana abilities from the bot's actions
- this report's Round 2 update

## Files changed, base to head (lines added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/PhyrexianCardFrame.tsx` (deleted) | 0 | 775 |
| `frontend/src/index.css` (the `.phx-*` block only) | 0 | 189 |
| `src/ai/engine.py` | 23 | 289 |
| `src/ai/evaluator.py` | 0 | 65 |
| `src/ai/heuristics.py` | 0 | 185 |
| `src/ai/strategies/aggro.py` | 0 | 12 |
| `src/ai/strategies/base.py` | 0 | 100 |
| `src/ai/strategies/control.py` | 0 | 27 |
| `src/ai/strategies/midrange.py` | 0 | 29 |
| `src/ai/strategies/ultra.py` | 9 | 397 |
| `src/engine/mana.py` (outside the brief's list, Round 2) | 72 | 83 |
| `tests/test_ai.py` | 0 | 98 |
| `tests/test_ai_regressions_w1.py` (new) | 206 | 0 |
| `docs/draft-door/wave-1/reports/MTG-1.md` (this file) | | |

In all, 310 lines added and 2,249 removed, not counting this report.

## What was deleted

- `engine.py`: `create_ai_action_handler`, `create_ai_attack_handler`,
  `create_ai_block_handler`, `create_aggro_bot`, `create_midrange_bot`,
  `create_hard_bot`, `prepare_for_match_sync`, `choose_targets` with
  `_should_target_creature`, `get_mulligan_decision`, `_score_action`, the first
  of the two identical `_get_opponent_id`, and the calls to the no-op refine
  hooks. These were used by tests only: `create_control_bot` and
  `create_random_strategy_bot`.
- `strategies/base.py`: `should_counter`, `refine_attack_plan`,
  `refine_block_plan`, `matchup_role`, `deck_archetype`, `layer_target_adjustment`,
  and `mulligan_threshold`. `mulligan_threshold` became dead when
  `get_mulligan_decision` went. Its overrides in aggro, control and midrange
  went with it, as did Control's `should_counter`.
- `strategies/midrange.py`: `_count_opponent_threats`.
- `strategies/ultra.py`: `evaluate_action_async` and everything only it used:
  `_score_with_layers`, `_build_llm_context`, `_hash_decision`, `_describe_board`,
  `_count_hand`, `_count_mana`, `_count_opponent_creatures`, `clear_decision_cache`,
  the decision cache, and the trace counters that only it incremented.
  `trace_metadata` now reports `strategy` and `pilot`. The cache and fallback
  counters it dropped were always 0, and `tracing.summary` reads them with
  `.get`, so the summary is unchanged. Also deleted: `should_counter`, the unused
  `_fallback`, the `provider` and `config` arguments, and the `set_card_layers`,
  `clear_layers` and `_get_opponent_id` overrides, which were identical to
  `AIStrategy`'s.
- `heuristics.py`: `should_attack_with_all`, `cast_priority_score`, and
  `is_good_opening_hand`, whose only production caller was
  `get_mulligan_decision`. Also the helpers only those three used (`_is_land`,
  `_is_creature`, `_is_removal`, `_is_draw`, `_get_mana_value`) and nine class
  constants that nothing reads.
- `evaluator.py`: `count_blockers`, and `get_lethal_attackers` (tests only).
- `mana.py`: `ManaSystem.auto_tap_and_pay`, whose only caller was `pay_cost`.
  It reported success without checking that the pool paid.
- Frontend: `PhyrexianCardFrame.tsx` and the 189-line `.phx-*` block in `index.css`.

## Proofs (all rerun at the head in Round 2)

**1. Regression tests: each fails at the base and passes at the head.**
`tests/test_ai_regressions_w1.py` has seven tests. pytest's `pythonpath = .`
puts the rootdir first on the path, so the base run copies the test file to
`<scratch>` and pins the rootdir and ini to the base checkout. The graveyard
traceback then shows the base's `engine.py:1464`.

```
cd <base> && PYTHONPATH=<base> python3 -m pytest -p no:cacheprovider --rootdir=<base> -c <base>/pytest.ini -q <scratch>/r2/test_ai_regressions_w1_copy.py
E   AttributeError: 'AIEngine' object has no attribute '_get_mana_value'
FAILED ::test_graveyard_activation_without_mana_cost_is_scored - AttributeErr...
FAILED ::test_bot_passes_when_only_land_mana_abilities_are_legal - assert [<A...     (the bot picks mana:0)
FAILED ::test_bot_casts_from_untapped_lands_without_tapping_them_first - Asse...     (the bot picks mana:0)
FAILED ::test_activation_needing_floating_mana_and_lands_is_paid - assert False     (Swamps untapped after {4})
FAILED ::test_spell_needing_floating_mana_and_a_land_is_paid - AssertionError...     (Swamp untapped)
FAILED ::test_hybrid_cost_is_paid_from_a_land - AssertionError: assert False        (Mountain untapped)
FAILED ::test_spell_needing_a_multicolour_lands_second_colour_is_offered_and_paid   (not offered)
7 failed in 0.98s

cd <head> && python3 -m pytest -p no:cacheprovider -q tests/test_ai_regressions_w1.py
7 passed in 0.68s
```

**2. The real path: seeded games through the engine's priority loop.**
`game.set_ai_action_handler` drives `AIEngine.get_action` as `session.py` does,
`AIEngine('medium')` on both seats, seeds 1-3, six deck pairs (34 of the 46
Draft decks have multi-colour lands; these pairs cover duals, five-colour lands
and mana creatures). `<scratch>/r2/sweep.sh` runs them; outputs are
`<scratch>/r2/sweep_{base,head}.txt`.

| Pair (3 games) | base: land taps per side, casts per side | head: land taps, casts |
|---|---|---|
| Azorius Control vs Mono-Red | 75 / 73 taps, 18 / 23 casts | 2 / 2 (all from hand), 30 / 23 |
| Dimir Midrange vs Golgari | 24 / 39, 10 / 19 | 3 / 2 (hand), 14 / 17 |
| Jeskai Control vs Izzet Aggro | 32 / 48, 15 / 19 | 0 / 0, 20 / 16 |
| Five-Color Rhythm vs Rakdos | 50 / 81, 17 / 24 | 0 / 0, 20 / 27 |
| Simic vs Boros Dragons | 45 / 83, 31 / 22 | 0 / 0, 29 / 24 |
| FBM Changeling 5c vs Elf Ramp | 35 / 41, 17 / 22 | 0 / 0, 10 / 21 |

No `get_action` raised. Every game ended by a win or the 20-turn cap, except
base FBM seed 2, which hit the probe's 60 s wall. A zone count over the first
five pairs at the head finds 9 land taps, all of lands in the hand
(`<scratch>/r2/probe_mana_game_zones.py`). Decisions now differ from the base,
as they must once land taps leave the candidate list.

**3. No stall: the stress games that stalled with the round-1 filter finish.**

```
PYTHONPATH=. PYTHONHASHSEED=0 python3 <scratch>/probe_slow.py golgari_midrange_netdeck sc64_2026_02_02_3rd_mono_red_aggro_netdeck 1 2 3 4
seed 1: finished; 5.5s turn=20 ... ('ACTIVATE_ABILITY', 'activated', 'Soulstone Sanctuary') 11
seed 2: finished; 4.9s turn=13
seed 3: finished; 8.6s turn=13
seed 4: finished; 5.0s turn=14
PYTHONPATH=. PYTHONHASHSEED=0 python3 tests/test_stress_netdecks_random.py      # 25 games, the direct-run file
head: exit 0 in 57s, OK        base: exit 0 in 79s, OK
```

With the round-1 filter alone, seeds 1 and 2 were cut at 150 s (95 and 177 free
Soulstone activations) and the stress file ran past 600 s.

**4. The 10 fixed benchmark scenarios give the same results.**

```
PYTHONPATH=. python3 scripts/play/ai_strategy_benchmark.py --out-dir <scratch>/r2/bench_head    # exit 0
diff <scratch>/bench_base.summary.txt <scratch>/r2/bench_head.summary.txt  -> empty (BENCH-SAME)
play_land_over_pass passed obs==exp PLAY_LAND
answer_large_threat_action passed obs==exp Doom Blade
cast_card_draw_over_pass passed obs==exp Quick Study
hold_removal_without_targets passed obs==exp PASS
burn_killable_creature_over_face passed obs==exp 1 ids
lethal_burn_targets_opponent passed obs==exp 1 ids
attack_with_unblocked_creature passed obs==exp 1 ids
attack_with_underblocked_menace passed obs==exp 1 ids
block_with_profitable_creature passed obs==exp 1 ids
avoid_nonlethal_trample_chump passed obs==exp 0 ids
pass_count 10 / 10 action_mix {'CAST_SPELL': 2, 'PASS': 1, 'PLAY_LAND': 1, 'attack': 2, 'block': 2, 'pending_target': 2}
```

Target ids are fresh uuids each run, so the summary compares
`observed == expected` and the number of ids.

**5. `git grep` finds no caller of any deleted name.** `<scratch>/grep_deleted.sh`
runs `git grep -w <name> HEAD` over `.claude .codex scripts prompts Makefile
deploy.sh Dockerfile src frontend/src tests`; 47 searches find nothing. The
hits left are a stale comment at `scripts/play/custom_set_tournament.py:848`
naming `AIEngine._score_action` (MTG-13), the `class UltraStrategy` line, and
`Game`'s own `get_mulligan_decision` handler attribute. `git grep -w
auto_tap_and_pay HEAD` finds nothing.

**6. The named tests and the client build.**

```
python3 -m pytest -p no:cacheprovider -q tests/test_ai.py tests/test_ai_strategy_refinement.py tests/test_targeting_integration.py tests/test_ai_regressions_w1.py
73 passed in 0.71s
cd frontend && npm run build
✓ built in 1.71s
```

**7. suite_diff at `8f8da7d16`.**

`run_suite.py` at the head, then `suite_diff.py` against the coordinator's
base files. This unit deleted test functions, not files, so `--deleted` is
empty.

```
python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
MISSING  tests.test_ai::test_evaluator_lethal_detection (was passed)
MISSING  tests.test_ai::test_heuristics_mulligan (was passed)
NEW      tests.test_ai_regressions_w1::test_activation_needing_floating_mana_and_lands_is_paid: passed
NEW      tests.test_ai_regressions_w1::test_bot_casts_from_untapped_lands_without_tapping_them_first: passed
NEW      tests.test_ai_regressions_w1::test_bot_passes_when_only_land_mana_abilities_are_legal: passed
NEW      tests.test_ai_regressions_w1::test_graveyard_activation_without_mana_cost_is_scored: passed
NEW      tests.test_ai_regressions_w1::test_hybrid_cost_is_paid_from_a_land: passed
NEW      tests.test_ai_regressions_w1::test_spell_needing_a_multicolour_lands_second_colour_is_offered_and_paid: passed
NEW      tests.test_ai_regressions_w1::test_spell_needing_floating_mana_and_a_land_is_paid: passed
12418 base ids, 12423 after, 9 differences
```

The pytest summary is `253 failed, 12146 passed, 24 skipped`, against
`253 failed, 12141 passed, 24 skipped` at the base (−2 deleted, +7 new). The
direct-run files match the base line for line (`diff` empty), so
`test_stress_netdecks_random.py` exits 0 as at the base. Each differing id ran
twice at each commit with the same result: the new file at the head
`7 passed` twice, against the base code `7 failed` twice, and the two deleted
tests at the base `2 passed` twice. No flaky ids.

## Tests deleted

- `tests/test_ai.py::test_heuristics_mulligan`: it tested only
  `Heuristics.is_good_opening_hand`, which is deleted.
- `tests/test_ai.py::test_evaluator_lethal_detection`: it tested only
  `BoardEvaluator.get_lethal_attackers`, which is deleted.
- `tests/test_ai.py::test_ai_engine_creation` stays. Only its lines for
  `create_control_bot` and `create_random_strategy_bot` are removed.

## Not done

- **Mana creatures and rocks are still bot actions.** Auto-pay taps only lands,
  so a dork's mana ability stays a candidate (`fbm_elf_ramp` depends on it).
  The brief's "pure mana abilities are never scored" holds for lands. Covering
  dorks needs auto-pay to tap non-land sources first.
- **`Heuristics.should_block` stays.** The brief lists it as test-only.
  `tests/test_ai_pain_points.py` (T1c's file, which T1c deletes) still calls it
  at import. Once T1c lands, its only user is
  `test_ai_strategy_refinement.py::test_combat_keyword_pain_points_are_assertions`,
  and the two can go together.

## Breaks for others

- MTG-3: battlefield mana abilities are offered from the hand (Soulstone
  Sanctuary, Demolition Field, Fountainport) and, in one stress game, from the
  graveyard (Soulstone Sanctuary, turn 14, global seed 1 of the Golgari pair:
  the graveyard loop at `priority.py:1548-1554` offers any object with
  `activated_abilities`, and `_get_activatable_abilities` adds the text mana
  lines). The bot taps them there for free mana. These are the only land taps
  the head bot makes.
- MTG-3 (`priority.py`): a `{T}: Add {U} or {B}.` land tapped by hand adds
  both colours (the execution loop at `priority.py:4096-4110` produces every
  symbol in the line). Auto-pay counts one.
- MTG-8 or whoever owns pool emptying: pools never empty, so floating mana is
  banked across turns. `pay_cost` now spends floating mana first, which
  shrinks the bank but does not end it.
- MTG-13: `scripts/play/custom_set_tournament.py:848` has a comment that says
  the play fundamentals "live in AIEngine._score_action". They live in
  `_play_fundamentals_bonus`, and `_score_action` is deleted.
- MTG-13: `src/ai/llm/prompts.py` `DECISION_SYSTEM`, `DECISION_SCHEMA` and
  `DECISION_PROMPT` have no reader now that `UltraStrategy.evaluate_action_async`
  is gone. The same holds for the prose layer fields (`when_to_play`,
  `targeting_advice`, ...).
- No owner named: `frontend/index.html` still loads the VT323, Crimson Text and
  UnifrakturCook Google fonts. Only the deleted `.phx-*` rules used them.
- T1c: `tests/test_ai_pain_points.py` is the last caller of
  `Heuristics.should_block` outside the owned tests.

## Round 2

The verifier's report is `<scratch>/verify-r1.md`. Its findings, and what was done:

1. **Blocks: brief item 4 and its regression test were not met.** Reproduced:
   `--runxfail` at `300869687` gave `3 failed, 1 passed`. Cause, as the
   verifier found: `ManaSystem.can_cast` counted the pool plus untapped lands,
   while `pay_cost` paid from the pool alone or from lands alone, and callers
   ignore its `False`. A probe found two more costs in the same class
   (`<scratch>/r2/probe_free_pay.py`, base output): a spell, not only an
   ability (`{1}{G}` from `{G}` floating plus a Swamp: Swamp untapped, `{G}`
   unspent, spell on the stack), and a hybrid `{R/G}` ability with an empty
   pool (the lands-only solver skips hybrid symbols and `auto_tap_and_pay`
   ignored the pool's failure). Putting the filter back also exposed a second
   engine gap: legality read each multi-colour land as its first colour only
   (`<scratch>/r2/probe_dual.py`: `{1}{B}` from two U/B duals, `{U}{B}` from
   Starting Town plus a Swamp, `{U}{B}` from two Watery Graves, all not
   offered). The base bot got around it by tapping duals by hand, which adds
   both colours (above). 34 of the 46 Draft decks run such lands.

   Fixed in `src/engine/mana.py` (`8f8da7d16`): one planner,
   `_pool_with_lands`, serves `can_cast` and `pay_cost`. It puts floating mana
   first, then single-colour lands, then multi-colour lands, and tries each
   multi-colour land's colours among those the cost names. `pay_cost` keeps
   the base's lands-only solver when nothing floats and the solver's lands
   really cover the cost, so those payments tap the same lands as before.
   Otherwise it pays from the planner. It taps nothing when the cost cannot
   be paid. A `can_cast` on artificial worst-case boards takes 0.03 to 0.5 ms,
   and 5.7 ms for ten five-colour lands paying a ten-symbol five-colour cost
   (`<scratch>/r2/time_can_cast.py`). `activated.py` and `priority.py` are
   unchanged. Since `pay_cost` now succeeds whenever `can_cast` does, their
   ignored `False` can no longer arise on the legality-checked paths, and
   `priority.py` belongs to MTG-3. The filter hunk from `4f4f91039` is back.
   The three strict xfails are now plain tests, and four more were added.

   **Why a file outside the list:** the brief's item 4 cannot be met without
   it. With the filter and the base `mana.py`, games stall (proof 3) and the
   bot cannot use multi-colour lands. No wave-1 unit owns `mana.py`
   (`grep` of `docs/draft-door/wave-1/*.md`).
2. **Note: the base run of a pytest file must pin `--rootdir` and `-c`.** Done
   in proof 1. The file is copied to `<scratch>` first, so the head's tree is
   not on the path at all.
3. **Note: `create_ultra_bot` no longer probes Ollama at construction.** No
   change needed, as the verifier says.
4. **Note: stale references in files this unit does not own.** Listed under
   "Breaks for others" (MTG-13 comment) and "Not done" (`should_block`). No
   change in this unit.
