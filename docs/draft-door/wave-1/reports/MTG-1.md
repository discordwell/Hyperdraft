# MTG-1 report: dead MTG bot code and two MTG bot bugs

Branch `hd-w1/MTG-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Below, `<base>` is a
checkout of the base, `<head>` is this branch's worktree, and `<scratch>` is the unit's
scratch folder.

## What changed for a player or a caller

- **No crash on a costless graveyard activation.** An unearth, embalm or
  eternalize `LegalAction` without a `mana_cost` is scored from the card's
  printed mana value. At the base the scorer called `self._get_mana_value`,
  which `AIEngine` never defined, so `get_action` raised `AttributeError`, and
  the server re-raises it. The engine fills `mana_cost` on the actions it offers
  (`priority.py:1288-1320`), so a game reaches this case only through an action
  built without one.
- **Dead code is gone**, about 2,000 lines of it (list below). Callers see two
  changes: `UltraStrategy()` takes no `provider` or `config`, and
  `AIEngine.create_ultra_bot()` no longer builds an LLM provider only to store
  it. `prepare_for_match` still asks for a provider when it makes layers.
- **The Phyrexian card frame is gone** (`PhyrexianCardFrame.tsx` and the `.phx-*`
  CSS). Nothing imported it, so nothing on screen changes.
- **The bot still taps lands for nothing.** The fix was built and then taken
  back out, because it made the bot stall games. See "Not done".
- In seeded games the bot now makes the same decisions as at the base, game for
  game (proof 2).

## Commits

- `4f4f91039` fix(ai): stop the MTG bot tapping lands for nothing and crashing on a costless graveyard activation; cut AIEngine's dead entry points
- `29bbe5953` refactor(ai): delete the strategies', heuristics' and evaluator's dead MTG bot code
- `d14900254` refactor(frontend): delete the Phyrexian card frame and its .phx-* styles
- `e14636ac7` revert(ai): keep land mana abilities as bot candidates until the engine charges for what it offers
- this report

## Files changed, base to head (lines added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/PhyrexianCardFrame.tsx` (deleted) | 0 | 775 |
| `frontend/src/index.css` (the `.phx-*` block only) | 0 | 189 |
| `src/ai/engine.py` | 9 | 288 |
| `src/ai/evaluator.py` | 0 | 65 |
| `src/ai/heuristics.py` | 0 | 185 |
| `src/ai/strategies/aggro.py` | 0 | 12 |
| `src/ai/strategies/base.py` | 0 | 100 |
| `src/ai/strategies/control.py` | 0 | 27 |
| `src/ai/strategies/midrange.py` | 0 | 29 |
| `src/ai/strategies/ultra.py` | 9 | 397 |
| `tests/test_ai.py` | 0 | 98 |
| `tests/test_ai_regressions_w1.py` (new) | 168 | 0 |
| `docs/draft-door/wave-1/reports/MTG-1.md` (this file) | | |

In all, 186 lines added and 2,165 removed, not counting this report.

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
- Frontend: `PhyrexianCardFrame.tsx` and the 189-line `.phx-*` block in `index.css`.

## Why the mana-ability fix was taken back out

Commit `4f4f91039` dropped a `mana:` action from the bot's candidates when its
source was a land that auto-pay taps (`ManaSystem.get_untapped_lands`). It did
what the brief asked. In three seeded Elf Ramp vs Mono-Red games the bots tapped
lands 3 to 33 times a game at the base and 0 times with the filter, and they
still cast spells.

The whole suite then showed `tests/test_stress_netdecks_random.py` running past
its 600 s cap, where the base finishes in about 190 to 250 s. I traced the cause
with seeded runs of the stalled pairing (golgari_midrange_netdeck vs
sc64_2026_02_02_3rd_mono_red_aggro_netdeck, global seeds 1-4):

| | seed 1 | seed 2 | seed 3 | seed 4 |
|---|---|---|---|---|
| base | done, 5.9 s, 6 Soulstone activations | done, 7.7 s, 17 | done, 6.5 s | done, 6.8 s |
| with the filter | cut at 150 s on turn 8, 95 activations, 450 interceptors | cut at 150 s on turn 4, 177 activations, 464 interceptors | done, 7.9 s | done, 3.1 s |

The stall is an engine bug that the bot's random land taps used to hide:

1. The engine offers Soulstone Sanctuary's `{T}: Add {C}` from the **hand**
   (MTG-3 removes hand-zone battlefield abilities). The bot taps it there twice
   on turn 1, which floats `{C}{C}` (pools never empty: MTG-8).
2. On turn 4 the bot has two untapped Sanctuaries and `{C}{C}` floating. The
   `{4}` animate ability passes legality, because `ManaSystem.can_pay` counts
   pool plus lands. `ManaSystem.pay_cost` pays from the pool alone, or else
   from an auto-tap of lands alone, so it pays nothing. `pay_activation_cost`
   ignores the `False` it returns, and the ability resolves for free. The lands
   stay untapped and the pool stays `{C}{C}`, so the same ability is offered
   again.
3. At the base the bot sometimes picks a land's mana ability instead. That tops
   the pool up to `{4}`, the pool pays, and the loop ends. With the filter, the
   bot's only choices were PASS and the free activation, so it chose the
   activation every time. Each activation registers interceptors, and every
   later decision got slower.

`test_activation_needing_floating_mana_and_lands_is_paid` pins step 2 as a
strict xfail. It puts two Swamps in play, floats `{C}{C}` and activates a `{4}`
ability. The ability is offered, and afterwards both Swamps are still untapped.
Commit `e14636ac7` takes the filter out. The two land-tap tests stay as strict
xfails that point at that test.

## Proofs

**1. The graveyard crash: a regression test that fails at the base and passes at
the head.** `tests/test_ai_regressions_w1.py::test_graveyard_activation_without_mana_cost_is_scored`
calls `get_action` with PASS and an unearth action that has no `mana_cost`. It
asserts that the bot unearths. pytest's `pythonpath = .` puts the rootdir first
on the path, so the base run sets the rootdir and ini to the base checkout. The
traceback then shows the base's `engine.py:1464`.

```
cd <base> && PYTHONPATH=<base> python3 -m pytest -p no:cacheprovider --rootdir=<base> -c <base>/pytest.ini -q -rxX <head>/tests/test_ai_regressions_w1.py
E                   AttributeError: 'AIEngine' object has no attribute '_get_mana_value'
src/ai/engine.py:1464: AttributeError
XFAIL ::test_bot_passes_when_only_land_mana_abilities_are_legal - Dropping land mana abilities ...
XFAIL ::test_bot_casts_from_untapped_lands_without_tapping_them_first - Dropping land mana abilities ...
XFAIL ::test_activation_needing_floating_mana_and_lands_is_paid - engine: legality counts floating mana plus untapped lands, ...
1 failed, 3 xfailed in 0.61s

cd <head> && python3 -m pytest -p no:cacheprovider -q -rxX tests/test_ai_regressions_w1.py
1 passed, 3 xfailed in 0.56s
```

With `--runxfail` at the head, the three xfails fail on their own assertions.
The land-tap tests fail because the bot picks `mana:0`. The engine test fails on
`assert all(s.state.tapped for s in swamps)`.

**2. The real path: seeded games through the engine's priority loop, with the
same decisions as at the base.** `game.set_ai_action_handler` drives
`AIEngine.get_action` the same way `session.py` does. Two probes ran at the base
and at the head, and each pair of outputs is identical (`diff` empty):

```
PYTHONPATH=. python3 <scratch>/probe_mana_game.py fbm_elf_ramp mono_red_aggro 1 2 3   # AIEngine('medium') both seats
PROBE-SAME
PYTHONPATH=. PYTHONHASHSEED=0 python3 <scratch>/probe_slow.py golgari_midrange_netdeck sc64_2026_02_02_3rd_mono_red_aggro_netdeck 1 2 3 4   # the stress script's game, AIEngine('hard')
SAME AS BASE (ignoring wall time)
```

No `get_action` call raised in any of these games.

**3. The 10 fixed benchmark scenarios give the same results.**

```
PYTHONPATH=. python3 scripts/play/ai_strategy_benchmark.py --out-dir <scratch>/bench_{base,head}
```

Exit 0 at both. The two summaries below are identical (`diff` empty):

```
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

**4. `git grep` finds no caller of any deleted name.** `<scratch>/grep_deleted.sh`
runs `git grep -w <name> HEAD` over `.claude .codex scripts prompts Makefile
deploy.sh Dockerfile src frontend/src tests`. For names that another class also
defines, it searches the qualified form (`Heuristics._get_mana_value`,
ultra.py's own helpers, `phx-`). 47 searches find nothing. The remaining hits
are:

```
_score_action: 1
    HEAD:scripts/play/custom_set_tournament.py:848:# (mana efficiency + wincon deployment) live in AIEngine._score_action
/UltraStrategy\([^)]/: 1
    HEAD:src/ai/strategies/ultra.py:22:class UltraStrategy(AIStrategy):
get_mulligan_decision (all hits): Game's own handler attribute (src/engine/game.py:114, :949-950,
    :1293; mode_adapter.py:746-752; `game.get_mulligan_decision = lambda ...` in seven scripts),
    not AIEngine's method
```

The first hit is a stale comment in a file this unit does not own. The second
is the class statement.

**5. The named tests and the client build.**

```
python3 -m pytest -p no:cacheprovider -q tests/test_ai.py tests/test_ai_strategy_refinement.py tests/test_targeting_integration.py tests/test_ai_regressions_w1.py
67 passed, 3 xfailed in 0.75s

cd frontend && npm run build        # tsc && vite build
✓ built in 3.05s
```

**6. suite_diff at `e14636ac7`.** I ran `run_suite.py` at the head, then
`suite_diff.py`. This unit deleted test functions, not files, so `--deleted`
is empty.

```
python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
MISSING  tests.test_ai::test_evaluator_lethal_detection (was passed)
MISSING  tests.test_ai::test_heuristics_mulligan (was passed)
NEW      tests.test_ai_regressions_w1::test_activation_needing_floating_mana_and_lands_is_paid: skipped
NEW      tests.test_ai_regressions_w1::test_bot_casts_from_untapped_lands_without_tapping_them_first: skipped
NEW      tests.test_ai_regressions_w1::test_bot_passes_when_only_land_mana_abilities_are_legal: skipped
NEW      tests.test_ai_regressions_w1::test_graveyard_activation_without_mana_cost_is_scored: passed
12418 base ids, 12420 after, 6 differences
```

junit records an xfail as "skipped". The pytest summary is
`253 failed, 12140 passed, 24 skipped, 3 xfailed`, against
`253 failed, 12141 passed, 24 skipped` at the base. The direct-run files match
the base line for line (`diff` empty). I reran each differing id twice at each
commit with the same results:

- The new file at the head: `1 passed, 3 xfailed` twice.
- The new file against the base code: `1 failed, 3 xfailed` twice.
- The two deleted tests at the base: `2 passed` twice.

No flaky ids.

The first whole-suite run was at `d14900254`, with the filter in. It differed
in two direct-run files: `test_stress_netdecks_random.py` went from exit 0 to
124, and `test_stress_standard_random.py` from 1 to 124. A paired rerun showed
the base netdecks script finishing 25 games in 187 s, while the head's ran past
600 s. That run led to the revert.

## Tests deleted

- `tests/test_ai.py::test_heuristics_mulligan`: it tested only
  `Heuristics.is_good_opening_hand`, which is deleted.
- `tests/test_ai.py::test_evaluator_lethal_detection`: it tested only
  `BoardEvaluator.get_lethal_attackers`, which is deleted.
- `tests/test_ai.py::test_ai_engine_creation` stays. Only its lines for
  `create_control_bot` and `create_random_strategy_bot` are removed.

## Not done

- **Brief item 4 is not done: the bot still taps lands as actions.** Dropping
  them stalled games, because the engine gives an ability away for free when
  its cost needs floating mana plus lands (see above). The brief's premise,
  "mana is paid when a spell is cast", fails twice at this base:
  - A cost that needs both pool and lands is not paid at all.
  - Auto-pay taps only lands, so a mana creature or mana rock makes mana only
    through its own action. `fbm_elf_ramp` and `fbm_changeling_5c` depend on
    these.

  The order that works:
  1. `ManaSystem.pay_cost` taps lands for the part of a cost that the pool does
     not cover, and `pay_activation_cost` refuses an activation it could not
     pay. The engine test then xpasses.
  2. MTG-3 stops offering hand-zone mana abilities.
  3. The filter from `4f4f91039` comes back: one hunk in `_score_actions_staged`
     (`git show 4f4f91039 -- src/ai/engine.py`), and the two land-tap tests
     lose their xfail.
  4. Later, auto-pay taps non-land mana sources, and the filter covers every
     `mana:` action.
- **`Heuristics.should_block` stays.** The brief lists it as test-only.
  `tests/test_ai_pain_points.py` (T1c's file, which T1c deletes) still calls it
  at import. Once T1c lands, its only user is
  `test_ai_strategy_refinement.py::test_combat_keyword_pain_points_are_assertions`,
  and the two can go together.

## Breaks for others

- Engine (no wave-1 owner named for `src/engine/mana.py` or `activated.py`):
  an activated ability whose cost needs floating mana plus untapped lands is
  offered and then resolves unpaid (`pay_activation_cost` ignores
  `pay_cost`'s `False`). The base bot does this too (17 free Soulstone
  activations in one seeded game), and a human could too. The strict xfail
  `test_activation_needing_floating_mana_and_lands_is_paid` pins it.
- MTG-3: Soulstone Sanctuary's `{T}: Add {C}` is offered from the hand, and the
  bot taps it there for free mana (seed 2 above, turn 1).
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
