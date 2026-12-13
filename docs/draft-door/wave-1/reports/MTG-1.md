# MTG-1 report: dead MTG bot code and two MTG bot bugs

Branch `hd-w1/MTG-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Below, `<base>` is a
checkout of the base, `<head>` is this branch's worktree, and `<scratch>` is the unit's
scratch folder. Rounds 2 and 3 (the fixer's passes after verification) are at the end.
The sections above them describe the head as it is now.

## What changed for a player or a caller

- **The bot no longer taps mana sources as actions.** A mana ability is not a
  bot candidate when auto-pay taps its source: every land, and every permanent
  whose mana abilities are all `{T}: Add` one mana (Llanowar Elves, Great
  Forest Druid, Spider Manifestation, Firdoch Core). Nor is one that legality
  offers off the battlefield (MTG-3's bug). The source is tapped when a spell
  or ability is paid for. In 18 seeded games across six deck pairs the head
  bot made 0 land taps; the base bot made 2 to 50 a game per side. Sources that
  make more than one mana or carry a condition (Bloom Tender, Heritage Druid,
  Lys Alana Dignitary) keep their mana abilities as bot actions.
- **Auto-pay charges what legality offers, and taps one-mana creatures and
  rocks** (`src/engine/mana.py`, outside this unit's list; see Rounds 2 and 3
  for why). At the base, floating mana plus lands, a hybrid symbol paid from
  lands, and a `{2/W}` symbol all passed legality and were then paid with
  nothing; a multi-colour land counted as its first colour only; and a mana
  creature's mana counted for nothing. Now `can_cast` and `pay_cost` share one
  planner: one slot per mana symbol, filled from floating mana, then lands,
  then other one-mana permanents (not a creature that entered this turn), by
  augmenting paths. A human player gets the same auto-pay.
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
- `5f9bb8992` docs(draft-door): MTG-1 report, round 2 (item 4 done behind the mana.py payment fix)
- `c623e93fc` fix(mana): auto-pay taps one-mana creatures and rocks, pays {2/W}, and plans by matching; the bot drops their mana abilities and any offered off the battlefield
- `3a402a3c5` fix(mana): read a one-mana {T} ability that shares a line with another sentence (Elvish Harbinger)
- this report's Round 3 update

## Files changed, base to head (lines added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/PhyrexianCardFrame.tsx` (deleted) | 0 | 775 |
| `frontend/src/index.css` (the `.phx-*` block only) | 0 | 189 |
| `src/ai/engine.py` | 34 | 289 |
| `src/ai/evaluator.py` | 0 | 65 |
| `src/ai/heuristics.py` | 0 | 185 |
| `src/ai/strategies/aggro.py` | 0 | 12 |
| `src/ai/strategies/base.py` | 0 | 100 |
| `src/ai/strategies/control.py` | 0 | 27 |
| `src/ai/strategies/midrange.py` | 0 | 29 |
| `src/ai/strategies/ultra.py` | 9 | 397 |
| `src/engine/mana.py` (outside the brief's list, Rounds 2 and 3) | 214 | 108 |
| `tests/test_ai.py` | 0 | 98 |
| `tests/test_ai_regressions_w1.py` (new) | 297 | 0 |
| `docs/draft-door/wave-1/reports/MTG-1.md` (this file) | | |

In all, 554 lines added and 2,274 removed, not counting this report.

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
  It reported success without checking that the pool paid. The base's
  `_can_pay_with_pool_and_lands` (first colour of each land only) is replaced
  by `_plan_payment`.
- Frontend: `PhyrexianCardFrame.tsx` and the 189-line `.phx-*` block in `index.css`.

## Proofs (all rerun at the head `3a402a3c5` in Round 3)

**1. Regression tests: each fails at the base and passes at the head.**
`tests/test_ai_regressions_w1.py` has 18 tests (eleven, one of them with
seven cases). pytest's `pythonpath = .`
puts the rootdir first on the path, so the base run copies the test file to
`<scratch>` and pins the rootdir and ini to the base checkout. The graveyard
traceback then shows the base's `engine.py:1464`.

```
cd <base> && PYTHONPATH=<base> python3 -m pytest -p no:cacheprovider --rootdir=<base> -c <base>/pytest.ini -q <scratch>/r3/test_ai_regressions_w1_copy.py   (twice)
E   AttributeError: 'AIEngine' object has no attribute '_get_mana_value'
FAILED ::test_graveyard_activation_without_mana_cost_is_scored - AttributeErr...
FAILED ::test_bot_passes_when_only_land_mana_abilities_are_legal - assert [<A...     (the bot picks mana:0)
FAILED ::test_bot_casts_from_untapped_lands_without_tapping_them_first - Asse...     (the bot picks mana:0)
FAILED ::test_activation_needing_floating_mana_and_lands_is_paid - assert False     (Swamps untapped after {4})
FAILED ::test_spell_needing_floating_mana_and_a_land_is_paid - AssertionError...     (Swamp untapped)
FAILED ::test_hybrid_cost_is_paid_from_a_land - AssertionError: assert False        (Mountain untapped)
FAILED ::test_spell_needing_a_multicolour_lands_second_colour_is_offered_and_paid   (not offered)
FAILED ::test_bot_casts_with_a_mana_creature_without_tapping_it_first - asser...    (Bears not offered from Forest + Elf)
FAILED ::test_bot_ignores_a_mana_ability_offered_from_the_hand - assert [<Act...    (the bot picks it)
FAILED ::test_two_generic_hybrid_symbol_is_paid - AssertionError: assert not ...    ({2/W} payable with no lands)
FAILED ::test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability[{T}: Add {G}.-True]
FAILED ::test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability[Reach\n{T}: Add {R} or {G}.-True]
FAILED ::test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability[When this creature enters, ... {T}: Add one mana of any color.-True]
13 failed, 5 passed in 1.44s

cd <head> && python3 -m pytest -p no:cacheprovider -q tests/test_ai_regressions_w1.py   (twice)
18 passed in 1.06s
```

The five that pass at the base guard the new auto-pay rule, and the base never
taps a creature at all: `test_summoning_sick_mana_creature_is_not_tapped_to_pay`
and the four cases of `test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability`
that auto-pay must not tap (`{G}{G}{G}` with a condition, an extra tap cost,
a spend restriction, a land ability granted in reminder text).

**2. The real path: seeded games through the engine's priority loop.**
`game.set_ai_action_handler` drives `AIEngine.get_action` as `session.py` does,
`AIEngine('medium')` on both seats, seeds 1-3, six deck pairs (duals,
five-colour lands, mana creatures). `<scratch>/r3/sweep.sh` runs them and names
each non-land mana source the bot taps; `<scratch>/r3/sweep_totals.py` sums
them. Outputs: `<scratch>/r2/sweep_base.txt`, `<scratch>/r3/sweep_head.txt`.

| Pair (3 games) | base: land taps / non-land mana taps per side | head: land taps / non-land mana taps |
|---|---|---|
| Azorius Control vs Mono-Red | 75 / 0, 73 / 10 | 0 / 0, 0 / 6 (Zhao, MTG-3) |
| Dimir Midrange vs Golgari | 24 / 0, 39 / 8 | 0 / 0, 0 / 0 |
| Jeskai Control vs Izzet Aggro | 32 / 0, 48 / 0 | 0 / 0, 0 / 0 |
| Five-Color Rhythm vs Rakdos | 50 / 29, 81 / 0 | 0 / 16 (Gene Pollinator), 0 / 0 |
| Simic vs Boros Dragons | 45 / 31, 83 / 0 | 0 / 3 (Gene Pollinator), 0 / 0 |
| FBM Changeling 5c vs Elf Ramp | 35 / 18, 41 / 27 | 0 / 5, 0 / 11 (between them: Bloom Tender, Heritage Druid, Lys Alana Dignitary) |

No `get_action` raised. Every game ended by a win or the 20-turn cap; the FBM
pair took 70.8 s for three games at the head and 135.4 s at the base. The
non-land sources left each make more than one mana, pay an extra cost, or
carry a condition (Not done). Zhao's is a land ability its text grants that
legality offers as Zhao's own (MTG-3). At `5f9bb8992` the same sweep had
35 and 19 non-land taps for Five-Color and Simic.

The Azorius side made 82 cast actions at the head against 18 at the base: 70
were Three Steps Ahead, which stays in the hand each time (see Breaks for
others, MTG-3).

The verifier's `GameSession` probe (bot_vs_bot, the server's path), extended to
name sources, at the head (`<scratch>/r3/session_head.txt`): golgari vs
mono-red seed 2, dimir_control vs azorius seed 1, excruciator vs dimir seed 3
and mono-red aggro vs golgari seed 4 all give `land_mana 0, other_mana 0,
errors 0`.

**3. No stall: the stress games that stalled with the round-1 filter finish.**

```
PYTHONPATH=. PYTHONHASHSEED=0 python3 <scratch>/probe_slow.py golgari_midrange_netdeck sc64_2026_02_02_3rd_mono_red_aggro_netdeck 1 2 3 4
seed 1: finished; 4.1s turn=13
seed 2: finished; 8.9s turn=11
seed 3: finished; 10.7s turn=13
seed 4: finished; 6.9s turn=16
```

The same command at round 1's head `d14900254` (the filter on the base
`mana.py`), rerun this round: `seed 1: CUT at 150 s; turn=8 ... ('ACTIVATE_ABILITY',
'activated', 'Soulstone Sanctuary'), 89` and `seed 2: CUT at 150 s; turn=4 ...
158`. `tests/test_stress_netdecks_random.py` exits 0 in the suite's
direct-run pass, as at the base (proof 7).

**4. The 10 fixed benchmark scenarios give the same results.**

```
PYTHONPATH=. python3 scripts/play/ai_strategy_benchmark.py --out-dir <scratch>/r3/bench_head    # exit 0
diff <scratch>/bench_base.summary.txt <scratch>/r3/bench_head.summary.txt  -> empty (BENCH-SAME)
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
deploy.sh Dockerfile src frontend/src tests` (`<scratch>/r3/grep_deleted.out`);
47 searches find nothing. The hits left are a stale comment at
`scripts/play/custom_set_tournament.py:848` naming `AIEngine._score_action`
(MTG-13), the `class UltraStrategy` line, and `Game`'s own
`get_mulligan_decision` handler attribute. `git grep -w` finds no
`auto_tap_and_pay` and no `_pool_with_lands`.

**6. The named tests and the client build.**

```
python3 -m pytest -p no:cacheprovider -q tests/test_ai.py tests/test_ai_strategy_refinement.py tests/test_targeting_integration.py tests/test_ai_regressions_w1.py
84 passed in 1.38s
cd frontend && npm run build
✓ built in 2.52s
```

The 57 test files that touch the mana system or legality (`git grep -l
"mana_system\|pay_cost\|can_cast\|get_legal_actions\|ManaCost"`, Hearthstone
aside): `979 passed, 1 skipped`.

**7. suite_diff at `3a402a3c5`.**

`run_suite.py` at the head, then `suite_diff.py` against the coordinator's
base files (`<scratch>/r3/suite_diff.txt`). This unit deleted test functions,
not files, so `--deleted` is empty.

```
python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
MISSING  tests.test_ai::test_evaluator_lethal_detection (was passed)
MISSING  tests.test_ai::test_heuristics_mulligan (was passed)
NEW      tests.test_ai_regressions_w1::... 18 ids, all passed
DIRECT   tests/test_stress_standard_random.py: exit 1 -> 124
12418 base ids, 12434 after, 21 differences
```

The pytest summary is `253 failed, 12157 passed, 24 skipped`, against
`253 failed, 12141 passed, 24 skipped` at the base (−2 deleted, +18 new). No
other test id changed its outcome.

Reruns, twice at each commit: the new file at the head `18 passed` twice,
against the base code `13 failed, 5 passed` twice (proof 1); the two deleted
tests at the base `2 passed` twice.

`tests/test_stress_standard_random.py` is flaky and does not count. It draws
a fresh random seed on every run (`random.randrange` when `--seed` is not
given; `PYTHONHASHSEED` does not seed `random`), so its outcome depends on the
seed: a Bloomburrow card calls `make_life_loss_trigger`, which
`bloomburrow.py` never imports, and any game that draws it ends the run with
exit 1; a run that misses it plays 50 games of up to 60 turns and passes
600 s. Runs (`<scratch>/r3/run_direct.py`, logs `std_*.log`): head 124 (the
suite), 1, 1 (both `NameError: name 'make_life_loss_trigger' is not defined`
at game 1); base 1 (the coordinator's file), 1 (`Object Let's Play a Game ...
appears in 0 zones` at game 7 after 175 s), 1 (the NameError at game 4). The
head is not slower: the same ten seeded games (`<scratch>/r3/std_timing.py 1
10`, deck seed and `random` seeded, run side by side) take 155.6 s at the base
and 64.1 s at the head, and both hit the NameError on seeds 7 and 8.

## Tests deleted

- `tests/test_ai.py::test_heuristics_mulligan`: it tested only
  `Heuristics.is_good_opening_hand`, which is deleted.
- `tests/test_ai.py::test_evaluator_lethal_detection`: it tested only
  `BoardEvaluator.get_lethal_attackers`, which is deleted.
- `tests/test_ai.py::test_ai_engine_creation` stays. Only its lines for
  `create_control_bot` and `create_random_strategy_bot` are removed.

## Not done

- **Multi-mana and conditional mana creatures are still bot actions.** Auto-pay
  counts one mana per source and does not check conditions, so Bloom Tender
  (one mana per colour), Heritage Druid (`{G}{G}{G}`, only with three untapped
  Elves), Lys Alana Dignitary (`{G}{G}`, conditional), Flamebraider and
  Interdimensional Web Watch (two restricted mana) and Gene Pollinator (taps a
  second permanent) keep their mana abilities as candidates; dropping them
  would cost `fbm_elf_ramp` its ramp. Every `{T}: Add` one-mana source is
  covered. For the same reason a land whose ability makes two mana (Temporal
  Horizons' Suspended Island, `{U}{U}` while it has a time counter) pays one
  through auto-pay.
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
  lines). The base bot tapped them there for free mana; the head bot drops any
  mana ability whose source is off the battlefield, but a human can still
  click one.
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
- MTG-13 (`src/ai/tracing.py:114-162`): it still sums Ultra's `cache_hit` and
  `fallback_used`, which `UltraStrategy.trace_metadata` no longer reports (the
  cache and fallback went with `evaluate_action_async`), so those summary
  counters always read 0. Delete them.
- MTG-3 (`priority.py:2347-2356`) with SRV-1 (`mode_adapter.py:323-338`):
  legality offers a creature's `{T}: Add` ability the turn it enters. The MTG
  check is `entered_zone_at == state.timestamp`, the stale probe `combat.py`
  replaced with `turn_start_timestamp`. `<scratch>/r3/probe_sick_legal.py` at
  base and head: `legality offers: ['mana:0']` for an Elf that entered this
  turn. Auto-pay applies combat's rule and does not tap it, and the bot drops
  the action, but a human can still click it.
- MTG-3 (`priority.py:2756-2788`): legality offers a Spree spell when its base
  cost can be paid even if no mode can be, and the cast then returns `[]` with
  the card still in hand. The bot picks it again until the guard at
  `priority.py:305-312` forces a PASS after eight repeats, which can end its
  priority window early (that effect is a guess; I did not measure it). In the
  sweep, 70 of the Azorius side's 82 cast actions were Three Steps Ahead
  attempts (`<scratch>/r3/probe_tsa.py`: `modes=[] ... zone_after=ZoneType.HAND`
  with one Meticulous Archive untapped). The base hid it: it read Meticulous
  Archive as white only, so `{U}` was not castable from it
  (`<scratch>/r3/probe_archive.py`: base `can_cast {U}: False`, head `True`).
  The fix is MTG-3's: offer a Spree spell only when a mode it can pay for
  exists.
- DC-2a, or whoever owns `src/cards/bloomburrow.py`: lines 2371 and 3021
  (Waxwane Witness and one more) call `make_life_loss_trigger`, which the
  module never imports, so the card's setup raises `NameError` when it enters
  the battlefield. It ended three of the five reruns of
  `tests/test_stress_standard_random.py` (proof 7).
- MTG-3 (`priority.py:2347-2363`): a mana ability that a card grants to other
  permanents in its text is offered as the card's own. Zhao, the Moon Slayer's
  reminder text `have "{T}: Add {R}."` gives Zhao a `mana:` action that taps
  Zhao for `{R}`; the bot took it 6 times in the sweep. Auto-pay does not treat
  Zhao as a source, so the bot's filter keeps the action.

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

## Round 3

The verifier's report is `<scratch>/verify-r2.md`. Its findings, and what was
done (commits `c623e93fc` and `3a402a3c5`; probes and outputs in `<scratch>/r3/`):

1. **Blocks: `src/engine/mana.py` is outside the brief's files.** True:
   `git diff --stat 7fdc571e6..HEAD` lists it. It stays, because brief item 4
   cannot be met without it, and this round's should-fix needs it too.
   Rerun this round:
   - Round 1's head `d14900254` is the bot filter on the base `mana.py`.
     `probe_slow.py golgari_midrange_netdeck sc64_2026_02_02_3rd_mono_red_aggro_netdeck 1 2`
     there: `seed 1: CUT at 150 s; turn=8` with 89 Soulstone Sanctuary
     activations, and `seed 2: CUT at 150 s; turn=4` with 158. At the head
     the four seeds finish in 4.1 to 10.7 s (proof 3).
   - The head's code with only `mana.py` put back to the base
     (`<scratch>/r3/head_basemana`): 8 of the 11 regression tests fail. The
     payment tests fail as at the base (lands untapped, `{1}{B}` from two
     U/B duals not offered, the Elf not counted, `{2/W}` free); the bot tests
     fail because the filter asks `ManaSystem.taps_when_paying`
     (`<scratch>/r3/regress_head_with_base_mana.txt`, run at `c623e93fc`).

   No wave-1 brief owns `mana.py`. The coordinator decides between adding it
   to MTG-1's files and moving `8f8da7d16`, `c623e93fc` and `3a402a3c5`,
   with the filter hunk of `src/ai/engine.py`, into a unit that owns it.
2. **Should-fix: item 4 was met for lands only.** Reproduced with the
   verifier's session probe (`GameSession` bot_vs_bot, extended to name each
   source): golgari vs mono-red seed 2 at `5f9bb8992` gave `9 OTHERTAP Llanowar
   Elves` and `2 LANDTAP Soulstone Sanctuary ZoneType.HAND`. Fixed:
   - `ManaSystem.get_untapped_mana_sources` adds, after the lands, every
     untapped permanent whose mana abilities are all `{T}: Add` one mana with
     no condition or spend restriction, except a creature that entered this
     turn without haste (combat's `turn_start_timestamp` rule). `can_cast`,
     `pay_cost` and `get_available_mana` use it. Lands come first, so a
     creature is tapped only when the lands cannot pay.
   - `ManaSystem.taps_when_paying(obj)` says whether auto-pay taps a source.
     The bot's filter in `_score_actions_staged` drops a `mana:` action when
     it is true, or when the source is off the battlefield.
   - After: the same session probe gives `land_mana 0, other_mana 0` for
     golgari vs mono-red seed 2 and for the verifier's other three games
     (`<scratch>/r3/session_head.txt`). In the two FBM games the only mana
     actions left are Bloom Tender, Heritage Druid and Lys Alana Dignitary
     (see Not done); Firdoch Core's are gone.
   - New tests: `test_bot_casts_with_a_mana_creature_without_tapping_it_first`
     (Forest plus Elf pays `{1}{G}`; the bot casts without activating the Elf,
     and both are tapped after) and `test_summoning_sick_mana_creature_is_not_tapped_to_pay`
     (a guard for the new rule; it also passes at the base, where the Elf
     never counts).
   - `3a402a3c5`: Elvish Harbinger prints its trigger and `{T}: Add one mana
     of any color.` on one line, so the whole-line match missed it and the
     bot still tapped it once in the sweep. Auto-pay now reads each sentence
     that starts with a cost as its own ability; a condition sentence starts
     with a word and stays with its ability. Test:
     `test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability`, seven
     creature texts with Forest paying `{1}{G}`: three plain one-mana
     abilities are tapped, four are not.
3. **Note: `{2/W}` was paid with nothing.** Fixed in `ManaPool._try_pay`
   (the colour option, else two generic) and in the planner (each `{2/W}` is
   tried as its colour, then as two generic). `v2/probe_edge.py`: `{2/W} from
   1 Plains: can_cast=True paid=True tapped=[True] pool_left=0` (base:
   `tapped=[False]`). Test: `test_two_generic_hybrid_symbol_is_paid` (no lands:
   not payable; one Plains: tapped; two Swamps: both tapped).
4. **Note: the planner's search was exponential.** Replaced. `_plan_payment`
   makes one slot per mana symbol and fills the slots by augmenting paths
   (`_fill_slots`), offering floating mana, then single-colour lands, then
   multi-colour lands, then other permanents. Same machine, `v2/time_distinct.py`
   (head run at `c623e93fc`; `3a402a3c5` does not touch the planner):

   | Board, cost that cannot be paid | `5f9bb8992` | head |
   |---|---|---|
   | 10 distinct tri-lands | 5.2 ms | 0.1 ms |
   | 10 distinct duals | 5.6 ms | 0.1 ms |
   | 10 tri-lands plus 10 duals | 267.1 ms | 0.1 ms |

   All five answers match. A seeded comparison on 6,000 random boards of lands
   and floating mana (`<scratch>/r3/random_compare.py`, seeds 7 and 11) found
   4 boards where only the head can pay (`{W/U}{R/W}` from a `BGU` land and a
   `WG` land, and the like; the old greedy took the wrong hybrid option, and
   each payment the head makes is valid) and 23 where the head spends
   floating mana the old planner left floating and taps fewer lands. No
   other difference.
5. **Note: mana abilities offered from the hand were still chosen.** Done: the
   filter drops a `mana:` action whose source is off the battlefield. Test:
   `test_bot_ignores_a_mana_ability_offered_from_the_hand` (the base bot picks
   it).
6. **Note: dead telemetry in `src/ai/tracing.py`.** Not this unit's file.
   Listed under Breaks for others (MTG-13).
