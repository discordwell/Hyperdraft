# Wave 6's integration

## The early units

Written 2026-12-16 by the wave's first integrator, on `hd-w6-all`, cut from `8ea9e5a81`. Scratch files are under
`<scratch>/hd/w6/_integrate/`, with the notes in `notes.md`.

**What is true now.** All eleven early units merged in the order given, each as one `--no-ff` merge commit, with no
conflict: no path is changed by two units (`files.txt`, 171 paths). The whole suite at the merged head
`b536b3938` differs from wave 6's base in 436 ids; each one is a difference a unit's report names, except one test
that fails only when YGO-6 and YGO-14 meet (a fault of the merge, below). Every other id has the outcome its own
unit's suite run gave it. The merged head is therefore not green. Its 101 new failures are 1 merge fault, 1 from
the suite box's own environment, and 99 the units made on purpose and left for the closing: recordings to
re-record, expectations to apply, and Magic's model, which MTG-11 owns. The
client type-checks, its 924 tests pass, and it builds. `import src.server.main` exits 0.

### What merged

| Order | Unit | Unit head | Merge commit |
|---|---|---|---|
| 1 | CORE-4 | `55c96290e` | `2abbc4577` |
| 2 | CORE-5 | `6f7f6a1b0` | `fabe6096a` |
| 3 | PKM-7 | `0135a6288` | `3a387fa95` |
| 4 | HS-8 | `f3de8b6af` | `9a4cdb588` |
| 5 | HS-7b | `006fffddc` | `e2b81fbe1` |
| 6 | YGO-14 | `2c4660853` | `4c6be2505` |
| 7 | YGO-6 | `046c6d719` | `38605e84a` |
| 8 | MTG-21 | `4659e7cf1` | `1ebc9b607` |
| 9 | MC-6 | `93812db07` | `0fc22f77c` |
| 10 | CATS-9 | `ff7aeb001` | `a54a7b442` |
| 11 | CLK-6 | `457d1e881` | `b536b3938` |

Left out: none. Conflicts: none.

### The waiver marks (PLAN §4.6, §4.13)

CORE-4 had already deleted both `DEEP_COPY_CLAUSE_WAIVED` marks and the name in its own step 3, so this integration
made no source change. At the merged head:

- `git grep -n DEEP_COPY_CLAUSE_WAIVED -- src tests scripts .claude` prints nothing (exit 1), and
  `git grep -n waiver -- tests/ai/finance/test_fork.py tests/ai/depths/test_fork.py tests/time_bounds.py` prints
  nothing (exit 1).
- `nice -n 10 python3 -m pytest -q -p no:cacheprovider tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8 tests/ai/depths/test_fork.py::test_the_fork_is_cheap_at_turn_8 tests/test_time_bounds.py`
  → `9 passed in 5.93s` (this Mac, load average 21).

### The whole suite

On the suite box, at `b536b3938bb97a92b379ffd7048b9f14e968a22c` (the box's worktree `hd/wt/mid` checked out at that
commit with the card games' sparse list):

```
SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/_integrate <scratch>/hd/w6/_integrate mid
350 failed, 20118 passed, 223 skipped, 155 xfailed, 50 warnings in 2678.43s (0:44:38)
   (base6, hd-bots 910384974: 249 failed, 19894 passed, 223 skipped, 156 xfailed in 2576.61s)
python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/_integrate/mid.xml --deleted \
    --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/_integrate/mid_direct.txt
20522 base ids, 20846 after, 436 differences          (exit 1; suite_diff.txt)
```

No unit deleted a test file, so `--deleted` names none. The 17 direct-run files exit as at the base
(`diff base_direct.txt mid_direct.txt` is empty). The one fewer xfailed is CORE-4's two waived tests now passing and
MTG-21's one new strict xfail.

**The 436 differences, each with its unit.**

| Unit | Differences | What and why (the unit's report) |
|---|---|---|
| CORE-4 | 20 NEW passed; 2 CHANGED skipped → passed | `tests/test_time_bounds.py` 2, `tests/ai/core/test_bench_meter.py` 8, `tests/ai/core/test_fork_sharing.py` 10. Finance's and Depths' `test_the_fork_is_cheap_at_turn_8`: the fork is cheap, the strict mark is gone. |
| CORE-5 | 9 NEW passed | `tests/ai/core/test_planner_merge.py` 6, `tests/ai/core/test_planner_bot.py` 3. |
| PKM-7 | 50 NEW passed; 5 CHANGED passed → failure | Set A (45: `test_walk_pokemon` 15, `test_pokemon_server_board` 10, `test_pokemon_energy_choice` 9, `test_pokemon_checkup_log` 7, `test_pokemon_first_player` 4) and `test_mtg_empty_library_loss` 5. Failing on purpose: `test_client_state_matches_recording[pokemon]` (re-record); `test_non_mtg_mode_health`'s two ids (`src/engine/mode_metrics.py`'s Pokémon flag `skips_turn_order_setup` should be `True`); `tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[20]` (the last log line gains "Walker lost: empty deck."; re-walk) and `tests/test_depths_log_lines.py::test_each_template_writes_its_line` (its "empty deck" case now writes two lines). |
| HS-8 | 23 NEW passed; 1 CHANGED passed → failure | `tests/server/test_hs_requests.py` 23. `test_client_state_matches_recording[hearthstone]`: the person sends each offer's request, so the recorded game runs 26 points (re-record). |
| HS-7b | 16 NEW passed | `tests/test_hearthstone_w6_rules.py` 15, `tests/hearthstone/test_hs7_census.py` 1 (Shield Slam). |
| YGO-14 | 49 NEW passed; 3 CHANGED passed → failure; shares the `yugioh` recording | `tests/cards/yugioh/` 49. `tests/test_yugioh_server_path.py`'s three ids: the new expectations are in YGO-14's report (the paid card is `options(...)[0][0]`; Monster Reborn's and Brain Control's refusal texts). `test_client_state_matches_recording[yugioh]`: Book of Moon turns the bot's Celtic Guardian face-down. |
| YGO-6 | 14 NEW (13 passed, 1 failed: the merge fault); shares the `yugioh` recording | `test_yugioh_server_picks` 7, `test_yugioh_helpers` 5, `test_yugioh_server_slots` 2. `test_client_state_matches_recording[yugioh]`: every slot list now has 5 entries and `mode_state.ygo_cards` is added (re-record). |
| MTG-21 | 25 NEW (24 passed, 1 skipped: the strict xfail); 88 CHANGED passed → failure | `tests/test_mtg_engine_rules_w6.py` 11, `tests/test_mtg_deck_census.py` 3, Magic card tests 11. `tests/ai/mtg/test_combat_differential.py` 86 (84 shadow, 2 planeswalker lifelink) and `tests/ai/mtg/test_port.py`'s chance census: the engine now follows the rules and the model is MTG-11's. `test_client_state_matches_recording[mtg]`: Bitter Triumph asks its target once (re-record). |
| MC-6 | 13 NEW passed; 1 CHANGED passed → failure | `tests/test_minecraft_tokens_and_gear.py` 13. `test_client_state_matches_recording[minecraft]`: the Creeper Ambush token is the Creeper's copy (re-record). |
| CATS-9 | 11 NEW passed | `tests/cards/cats/test_cats_cards_wiki.py` 11. |
| CLK-6 | 99 NEW passed; 5 MISSING | The 5 missing are step 1's renamed armor tests, each passing under its new name among the 99. |
| The box, no unit | 1 CHANGED passed → failure | `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`. Every unit's box run shows it. Checked here: the box's `python3` on `PATH` is `/usr/bin/python3`, and `python3 -c "import pytest"` there raises `ModuleNotFoundError`, so `_verify_fix`'s `python3 -m pytest` fails at once. |

Totals: 329 NEW, 102 CHANGED, 5 MISSING. Each unit's NEW count is the count its report gives.

**Against each unit's own run.** `merge_check.py` (`<scratch>/hd/w6/_integrate/`) takes each id's expected outcome
from the base, or from the one unit whose own box run (`<scratch>/hd/w6/<unit>/after.xml`; each unit's head after
that run changed only its report) changed or added it, and compares that with the merged run. Two units never
changed one id differently. One id differs (`merge_check.txt`):

```
MERGE  tests.test_yugioh_server_picks::test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets: expected passed (YGO-6), mid failure
20846 mid ids, 1 differ from the units' own runs, 0 clashes
```

**The merge fault: YGO-6 × YGO-14.** YGO-6's test passed in YGO-6's own box run. YGO-14's head does not have the
test file. At the merged head it fails here as on the box:
`AssertionError: the board holds no legal target for Stamping Destruction`. YGO-14's `bb4365af4` made Stamping
Destruction's target `YgoTarget("a Spell or Trap; you need a Dragon", _spell_or_trap_while_you_control_a_dragon)`
(`src/cards/yugioh/ygo_optimized.py:1740`; at YGO-6's head it was `"a Spell or Trap on the field"`). YGO-6's test
board (`tests/test_yugioh_server_picks.py:37-50`) gives the person only a face-down Luster Dragon, so the person has
no legal target. YGO-6's report foresaw this ("a new declaration whose target that board lacks fails naming the
card"). The mend is the closing's. It is a test-board fix: give the person a Dragon that the new rule counts.

**New faults:** none other than that one. No difference is unexplained.

### The client

From `frontend/` at the merged head, with `node_modules` linked from the coordinator's checkout, on this Mac at load
average 21-26:

- `npx tsc --noEmit` → exit 0, no output.
- `npx vitest run --maxWorkers=2 --minWorkers=1` (the run's two-worker rule) → `Test Files 85 passed (85)`,
  `Tests 924 passed (924)`, exit 0.
- `npm run build -- --outDir <scratch>/hd/w6/_integrate/dist --emptyOutDir` (`tsc && vite build`, its output kept
  out of the repository) → `660 modules transformed`, `built in 2.51s`, exit 0.

`python3 -c "import src.server.main"` from the merged root → exit 0.

### Breaks for others, gathered by the unit that owns them

Each line names the unit that found it in brackets. A late unit reads its own heading first.

**SCP-8**
- [CORE-4] The registry's drivers call `meter.call(k)` with the seat only (`src/ai/scp/registry.py:153`, `:208`,
  `:226`); pass `meter.call(k, kind, turn)` to read criterion 5's whole turn from
  `timing.labels.<label>.turn_p95_ms`.
- [CORE-5] `src/ai/scp/bot.py:31-34` and `src/ai/scp/plans.py:7-12` are false since CORE-5's step 2; the new wording
  is in CORE-5's report.
- [CORE-5] The per-turn cap now binds every SCP budget (all under 96 search nodes): Hard Foundation turns spend 60
  copies (base up to 120), Hard Insurgency 44 (base 88-90). SCP-8's bar and budgets are read on this planner.
- [CORE-5] Step 0.3's probe runs the bare cell without TrapGuard at bot seeds 3 and 4, as at the base; with
  TrapGuard it never does. Whether TrapGuard stays is SCP-8's call.

**FIN-9, DEP-10, MTG-11**
- [CORE-4] The same `meter.call(k)` with the seat only: `src/ai/finance/registry.py:156`, `:217`;
  `src/ai/depths/registry.py:162`, `:212`; `src/ai/mtg/registry.py:191`, `:233`.

**FIN-9, DEP-10, MTG-11, HS-9, PKM-8**
- [CORE-5] A budget under 96 search nodes now binds its turn's cap of 2 × N copies (refused lethal replays
  included); at or above 96 the PLAN 1.4 step 5 rule is unchanged. A port whose lines are shorter than its turns
  plays the spent remainder along the last line, then the first enabled action in legal order.

**Every late unit with a fork**
- [CORE-4] A `_dumps` blob now loads only in the process that dumped it (`pickle.UnpicklingError` otherwise), and
  card closures in a fork share their module's live globals. No closure in Finance, Depths, SCP or Magic was found
  writing module state.

**MTG-11**
- [MTG-21] The model's `may_block` must refuse a creature with shadow blocking one without it (CR 702.28b): 84 ids of
  `tests/ai/mtg/test_combat_differential.py` fail until it does (listed in MTG-21's report).
- [MTG-21] The model must deal every hit of a damage step to a planeswalker the step takes to 0, each with its
  lifelink, and kill it once after the step: 2 ids of the same file.
- [MTG-21] `CHANCE_CARDS` must name Doomsday Excruciator
  (`tests/ai/mtg/test_port.py::test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng`).
- [MTG-21] `src/ai/mtg/port.py`'s `redeal` moves no `face_down` flag with the exile slots; the strict xfail
  `tests/test_mtg_engine_rules_w6.py::test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` passes
  when it does, and MTG-11 deletes the mark then.
- [MTG-21] `src/ai/mtg/combat.py:59-72`, departures 3, 4 and 5, are false now.
- [PKM-7] `src/ai/mtg/port.py:1106-1107` (`MTGPort.outcome`'s fallback for a loss with no `PLAYER_LOSES`) has no case
  now: a draw from an empty library writes `PLAYER_LOSES`.

**PKM-8**
- [PKM-7] List `discard_energy_ids` in the port's attack and retreat actions where `discard_choices` gives 2 or more
  ways (else refused "Choose the Energy to discard."). `offered_pokemon_actions` is the board's list (legal and
  refused with reasons, damage, discard), ordered by name and zone.

**PKM-9, PKM-10, PKM-11**
- [PKM-7, PKM-9] The legacy bot (`src/ai/pokemon/adapter.py:1646`, `:1697`, `:1783`; `lethal.py`) sends
  `PKM_RETREAT`/`PKM_ATTACK` without `discard_energy_ids`; in a mixed-Energy position (BRV guild decks, never a
  served deck) those are now refused.
- [PKM-7, PKM-10] The walk seeds the deal in `create_body` because `/create` deals from the global random.
- [PKM-7, PKM-11] The glossary terms are listed in PKM-7's report; the `end` log icon key is PKM-7's.

**HS-9, HS-12, HS-13, the Hearthstone track**
- [HS-7b, HS-9] `has_ability` (`src/engine/queries.py`, no unit this wave) builds a probe event with a uuid and
  scans every interceptor on each call; the elusive check raised live-query scans from 5427 to 7429 over 118 bot
  turn starts.
- [HS-7b, HS-12] A silenced minion bounced into a full hand is burned to the graveyard, the hand stays at 10, and
  its card reads printed again there.
- [HS-7b, HS-13] The legacy bot attacks from an attacker list built before the round; a minion taken mid-round
  (seed 109) is sent and refused "Not your turn", changing nothing.
- [HS-7b, no unit] Cabal Shadow Priest's `GAIN_CONTROL` has no duration and the Hearthstone turn manager never reads
  `_restore_controller_eot`: the steal is permanent by accident, and Shadow Madness (unserved) never ends.
- [HS-7b, unserved cards] Faceless Manipulator's copy of a silenced minion stays blank, and it picks its target at
  random; Redemption's resummon is printed only when the Silence's restore ran first (timestamp order).

**YGO-7, YGO-8, YGO-9, YGO-10, YGO-11**
- [YGO-14, YGO-7] The engine still accepts a monster effect whose cost cannot be paid and spends its once-per-turn
  mark until it calls `card_def.ygo_activation.refusal`; it spends Enemy Controller when its picks are refused; the
  target-refusal template is the base's.
- [YGO-6, YGO-7] The legal list still offers an untargeted Magic Cylinder (refused 3 times in the patched recorder
  run).
- [YGO-6, YGO-8] `_effect_ready` in `src/server/modes/ygo.py` is the mode's copy of the engine's monster-effect check;
  replace it with YGO-7's legal list.
- [YGO-14, YGO-9] Tribe-Infecting Virus's declared Type and Armed Dragon LV5's destroyed monster stay the card's
  pick; Stamping Destruction burns the opponent, not the destroyed card's controller; Call of the Haunted is not
  destroyed when its monster is.
- [YGO-14, YGO-11 and YGO-10] The legacy bot aims Snatch Steal (2550 refusals in 256 games) and Sword of Dark
  Destruction (2238) at its own best monster and casts Stamping Destruction (632) without a Dragon; the 20-ask valve
  stalls rose from 24 to 302. AI-dead: Armed Dragon LV5 and LV7, Tribe-Infecting Virus, Brain Control, Enemy
  Controller, Call of the Haunted, Interdimensional Matter Transporter, Snatch Steal.
- [YGO-14, the next owner of `src/engine/yugioh_helpers.py`] Helpers written in `ygo_starter.py` that belong in
  `yugioh_helpers.py` (listed in YGO-14's report); `make_ygo_equip_boost` keeps boosting after its Equip leaves the
  field (no served card uses it; the Beyond Kamigawa equips do).

**FE-5 (the kit)**
- [HS-8] The Hearthstone board wraps hand cards, minions, the hero and the Hero Power in `DisabledReason`, so a hover
  shows both the card panel and the reason, and the wrapper adds a second tab stop beside the face's `role=button`.
- [CATS-9] `useFirstMatchIntro` records the introduction as shown as soon as it is open, even when the page does not
  draw it: a browser whose first Cats page is a finished match never sees it.
- [PKM-7, YGO-6] No kit change needed.

**MC-7 to MC-15**
- [MC-6, MC-9] A Worker with Haste may mine the turn it is played; until MC-9's Worker offers come from the engine's
  check, `canUseMob` keeps a sick Scout's Worker button grey. No puzzle position's legal list or answer moved.
- [MC-6, MC-10] Siege destroys only the Block the attack hit, only on an unblocked attack; the avatar's attack takes
  Siege, Infect, Aerial and Climb from its weapon and armor. The combat model follows both.
- [MC-6, MC-8] The gear texts MC-6 wrote are the form MC-8 renders. Tokens named after a printed card whose maker
  prints no keyword stay plain tokens (listed in MC-6's report).
- [MC-6, MC-7 and MC-15] Phyrexian Sword's Infect is 5 oil counters from one avatar hit into an open column
  (unserved).
- [MC-6, MC-13] A Creeper Ambush token now carries the Creeper's text and `mc_cost` in the client state.

**CATS-10**
- [CATS-9] The Cats wiki names 33 proof ids in `tests/test_cats_core.py` (listed in CATS-9's report); do not rename
  them. A retune that cuts Duchess Velvet, Whispertoes, Karen the Dignified Calico or Sunbeam, or every card with
  "if behind", "As Counter:" or "pile cards", swaps in a served card of the same shape.
- [CATS-9] `_pile_points` in `cats_core.py` writes the scoring numbers as literals, so the wiki measures them from
  `score`.

**CLK-7, CLK-B2, CLK-8, CLK-9, CLK-11, CLK-12**
- [CLK-6] The new choices, events, disabled attacks and BULWARK's 31 cards, each listed under its unit in CLK-6's
  report ("Breaks for others"). Armor's `loss` is 0 for every card; the combat model does not know the host-blocks
  triggers, Riot Plating's damage back, the attack tax or "can't attack"; the port's chance census misses the new
  library verbs.

**The Magic track (`src/engine/stack.py`, `src/engine/priority.py`; MTG-13 in W8)**
- [MTG-21] `StackManager.cast_spell` puts no `target_requirements` on a cast spell's item, so the stack never counters
  a spell for want of a legal target (CR 608.2b).
- [MTG-21] A permanent spell's resolution `ZONE_CHANGE` names no `was_cast` (Geological Appraiser, unserved).
- [MTG-21] Target ids a caller supplies stay raw strings on the stack item; Burst Lightning, Maelstrom Pulse, Shoot the
  Sheriff and Negate (served) raise on a string. The kit's `Table.cast` passes strings.
- [MTG-21] Unserved LCI explore cards emit an `EXPLORE` that no handler carries out; `interceptor_helpers.explore`
  now exists for any caller.

**The next holder of `SpectatorGameBody.tsx` and `ReplayView.tsx` (YGO-6 held them and has merged)**
- [HS-8] Drop the Hearthstone board's eleven old props and `noopEmpty` in both callers, then the ten inert props in
  `HSGameBoard.tsx` (`<scratch>/hd/w6/HS-8/followup/followup.patch`, proved with `tsc` in HS-8's worktree).
- [PKM-7] Both still pass `PKMGameBoard` the old board's props; drop them, then delete its
  `[unread: string]: unknown`.

**Files with no unit this wave**
- [YGO-6] `extra_deck_sizes` (`src/server/models.py:521`, `frontend/src/types/game.ts:445`) has no reader in the
  client; `modes/ygo.py` still fills it.
- [YGO-6] `components/brand/GameViewLayout.tsx`: the header is 57px while the body's min-height is
  `calc(100vh - 3.5rem)`, so every game view is 1px taller than the window.
- [HS-8] `tests/server/snapshot_recorder.py`'s docstring still says the Hearthstone person sends the legal-action
  packet; it now sends its `mode_state.legal` offers' requests.
- [PKM-7] `frontend/src/components/pokemon-gatherer/PKMCardDisplay.tsx:7`'s comment names the deleted
  `PKMCardDetailPanel`; `GameSession._serialize_card` lists types and subtypes in set order (moves with
  `PYTHONHASHSEED`).
- [MC-6] `tests/test_minecraft_interceptors.py`'s comment on Creeper Ambush still speaks of a targeting fallback that
  no longer exists.
- [CATS-9, T3] `scripts/ci_quick.sh`'s frontend step hard-codes `--maxWorkers=4` and builds into `frontend/dist`.
- [CATS-9, every later wiki and introduction unit] Keep the game's glossary in `draft/<game>.ts` and have the board
  import it; a `draft/<game>.ts` that imports the board module puts the board in the entry chunk.

**The coordinator**
- [CORE-4] The moved calibration's best-of readings did not agree within 2% at nice 10 on this Mac (no fast core);
  the paired medians agree within 1.4%. Whether a fast-core reading is needed before the late units are cut is the
  coordinator's call. `REFERENCE_CALIBRATION_MS` is unchanged.
- [every unit] The suite box handed new worktrees a YARD-only sparse checkout, and the label `after` was one shared
  worktree and output folder. `remote_suite.sh` (dated 2026-12-16) now sets the card games' sparse list in the
  label's worktree; this integration's run used it unchanged with the label `mid` and collected the whole suite.
  The units left worktrees, branches and output folders on the box under their own labels (named in their reports).
- [every unit] `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` fails on the box: checked
  here, the box's `python3` on `PATH` is `/usr/bin/python3`, and `python3 -c "import pytest"` there raises
  `ModuleNotFoundError: No module named 'pytest'` (and `/app` does not exist), so `_verify_fix`'s subprocess fails at
  once. It is the box's environment, not a unit's code.
- [HS-8] A full vitest run at load about 20 once timed out a worker RPC in `src/test/corpus/finance.test.tsx` (passes
  alone and in the rerun). It did not recur in this integration's run.

### Left for the closing

This integration changed no source (the run allowed only step 4 and a conflict's resolution). The units leave these
to the wave's closing. Each makes a named test pass again:

- Re-record `pokemon`, `hearthstone`, `yugioh` (YGO-14's and YGO-6's changes together), `mtg` and `minecraft` with
  `python3 -m tests.server.snapshot_recorder <mode> --write` on the closing's head: 5 ids.
- `src/engine/mode_metrics.py`: Pokémon's `skips_turn_order_setup` becomes `True` [PKM-7]: 2 ids.
- Re-walk Depths seed 20 and apply the `test_depths_log_lines` expectation (`seen['empty deck']` holds both lines)
  [PKM-7; Depths track, DEP-10]: 2 ids.
- Apply YGO-14's three `tests/test_yugioh_server_path.py` expectations: 3 ids.
- The merge fault above (YGO-6's test board needs a Dragon that YGO-14's Stamping Destruction counts): 1 id.
- MTG-11's 87 Magic ids (the model's shadow and planeswalker rules, `CHANCE_CARDS`) are MTG-11's own work this wave,
  not the closing's.
- The HS-8 follow-up patch and PKM-7's prop removal in `SpectatorGameBody.tsx` and `ReplayView.tsx` (no test fails;
  `tsc` passes with the inert props).
- History only: YGO-6's `5e9947029` alone does not build the client (`14fe8884b` fixes it), and PKM-7's `c4011b212`
  to `d766e304c` do not compile the client. The merged head builds; the merge commits between were not built one by
  one.

### The late units' base files

`<scratch>/hd/base6b/`: `run_suite.py`, `suite_diff.py` and `direct_run_files.txt` copied from `base6`; `base.xml`,
`base_direct.txt` and `base.pytest.log` are this run's `mid.*`; `base.head` names
`b536b3938bb97a92b379ffd7048b9f14e968a22c`, the commit the suite ran at. No source commit followed it (step 4 had
nothing to delete), so no second run was needed. The branch's later commit adds only this report. Proved:

```
python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/base6b/base.xml --deleted \
    --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/base6b/base_direct.txt
20846 base ids, 20846 after, 0 differences          (exit 0)
```

`base6b` holds the 101 failures above as base outcomes, so a late unit's own suite_diff against it shows only that
unit's differences.
