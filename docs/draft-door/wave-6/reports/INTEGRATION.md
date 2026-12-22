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

## The late units

Written 2026-12-18 by the wave's late integrator, on `hd-w6-all` from `23515ce0e`. Scratch files are under
`<scratch>/hd/w6/_integrate/`, with the notes in `notes.md`.

**What is true now.** All ten late units merged in the order given, each as one `--no-ff` merge commit, with no
conflict: no path is changed by two late units (`late_files.txt`, 231 paths), and each was cut from `b536b3938`. The
whole suite at the merged head `05f20c138` differs from wave 6's base in 1,443 ids. Every one is a difference a
unit's report names. Every id that a late unit changed or added has the outcome that unit's own suite run gave it,
and every other id has its outcome at `b536b3938`, so the late merges added no fault.
The early merge fault (YGO-6 × YGO-14) still fails, and no late unit touched it. The head is therefore not green:
it has 332 failures against the base's 249. The 83 more are that 1 merge fault, 1 failure caused by the suite box's
environment, and 81 that the units made on purpose and left for the closing. The client type-checks and builds.
Its vitest run fails exactly the 2 tests that SCP-8 names as flipped on purpose. `import src.server.main` exits 0.
This integration changed no source.

### What merged

| Order | Unit | Unit head | Merge commit |
|---|---|---|---|
| 12 | SCP-8 | `9a21f540c` | `52bf6f980` |
| 13 | YGO-7 | `aad13d1ff` | `9e5c0a95a` |
| 14 | FE-5 | `67e023598` | `2128a1458` |
| 15 | DEP-10 | `06c6d9461` | `786b0eeca` |
| 16 | HS-9 | `a2db22812` | `f18c858a8` |
| 17 | MC-9 | `3ea1f2a4c` | `4e4c7bddd` |
| 18 | CATS-10 | `41d92caf3` | `2eb78ccc3` |
| 19 | FIN-9 | `fbb782b57` | `07a045cf6` |
| 20 | MTG-11 | `f54a1866c` | `08d48dcdf` |
| 21 | PKM-8 | `4c1717b62` | `05f20c138` |

Left out: none. Conflicts: none. Each unit's own box run was at a commit whose only later change is its report
(`git diff --name-only <after.head> hd-w6/<unit>` prints only `docs/draft-door/wave-6/reports/<unit>.md`). FE-5
changed no file under `src/`, `tests/` or `scripts/`, so it has no suite run of its own.

### The whole suite

On the suite box, at `05f20c1387a7f0932824de8c995c02af158c2042` (the box's worktree `hd/wt/after`, checked there
with `git rev-parse HEAD`):

```
SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/_integrate <scratch>/hd/w6/_integrate after
332 failed, 21136 passed, 223 skipped, 153 xfailed, 50 warnings in 5207.13s (1:26:47)
   (base6, hd-bots 910384974: 249 failed, 19894 passed, 223 skipped, 156 xfailed in 2576.61s)
python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/_integrate/after.xml \
    --deleted tests/ai/cats/test_legacy.py tests/test_cats_legacy_bot.py \
    --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/_integrate/after_direct.txt
20522 base ids, 21844 after, 1443 differences          (exit 1; suite_diff_late.txt)
```

The wave deleted two test files, both CATS-10's: `tests/ai/cats/test_legacy.py` and `tests/test_cats_legacy_bot.py`
(`git diff --diff-filter=D --name-only 8ea9e5a81 HEAD -- tests` lists only these). No early unit deleted a test file.
The 17 direct-run files exit as they did at the base: `diff base_direct.txt after_direct.txt` is empty. There are 3
fewer xfailed than at the base: CORE-4's two waived tests now pass (−2), MTG-21 adds one strict xfail (+1), and
MTG-11's two Seam Rip xfails now pass (−2).

**The 1,443 differences, each with its unit.** `classify.py` (in the scratch folder) reads an early unit's own run
against `base6` and a late unit's own run against `base6b` (its cut). It names the late units that changed an id,
or else the early units. No id is left without an owner (`classify_late.txt`). It counts the 8 ids of the two
deleted files as well, which `suite_diff` leaves out. The table below does not.

| Unit | Differences | What and why (the unit's report) |
|---|---|---|
| SCP-8 | 25 NEW passed; 1 NEW failure; 4 CHANGED passed → failure; 1 MISSING | NEW failure `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[100]` (seed 100 is not written yet). CHANGED: `[5]`, `[61]` (Honeypot Cell's text and flavor, the refusal words), `test_the_corpus_folder_holds_its_seeds_only` (`CORPUS_SEEDS` adds 100), `test_client_state_matches_recording[scp]` (the refusal words; with SCP-8's recorder patch the recorded person plays the Insurgency). MISSING: `test_scp_client_fields::test_a_spectator_sees_the_foundation_view_with_the_threshold`, replaced by `test_a_spectator_sees_the_face_down_anomaly_with_its_heat_and_no_threshold` (passing, among the NEW). |
| YGO-7 | 57 NEW passed; 6 NEW failure; 7 CHANGED passed → failure | The 57 ids are `test_yugioh_legal_actions` 21, `test_yugioh_legal_apply` 25, `ai/yugioh/test_replay` 4 and `ai/yugioh/test_fork` 7. The 6 NEW failures are YGO-14's new `tests/cards/yugioh` ids (Brain Control with a full zone, Stamping Destruction with no Dragon, Book of Moon, Call of the Haunted, Snatch Steal, Sword of Dark Destruction). The 7 CHANGED are in `tests/test_yugioh_server_path.py` (Magic Cylinder, Ring of Destruction, Sakuretsu Armor, Bottomless Trap Hole, Nobleman of Crossout, Lava Golem, a face-down monster's effect). All 13 fail because of the new refusal templates. YGO-7's report gives each new expected text. YGO-7 also gives new texts for YGO-14's two failing ids below, passes `test_a_person_activates_a_face_up_monsters_effect` again, and changes the `yugioh` recording (already failing). |
| FE-5 | none | It changed no Python file. Its client tests are under "The client". |
| DEP-10 | 146 NEW passed; 48 CHANGED passed → failure; 1 MISSING | 45 `tests/cards/depths/test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side[…]` and `tests/ai/depths/test_puzzles.py::test_loader_places_attachments_doctrines_and_attach_choices` fail because `1c7503208` refuses a target to a card with no `depths_target`. Their expectations are in DEP-10's report. `tests/play/test_walk_depths.py::…[35]` fails on the new "Walker used Battery Reroute." line (re-walk). `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` fails because the second shot's DAMAGE and two SPELL_CAST targets are gone (re-record). MISSING: `[Defender: can't attack]`, renamed `[Has Defender]` (passing). |
| HS-9 | 158 NEW passed | `tests/ai/hearthstone/test_{port,chance,fork,redeal,replay,hints,bot,registry,bot_puzzles}.py` 153, the added puzzle position's 5. |
| MC-9 | 75 NEW passed; 1 MISSING | `tests/test_minecraft_legal_actions.py` 50, `test_minecraft_legal_server.py` 7, `tests/ai/minecraft/` fork 8, registry 7, replay 3. MISSING: `tests/test_minecraft_targets.py::test_the_client_is_told_each_hand_cards_targets`, replaced by `tests/test_minecraft_legal_server.py::test_the_person_is_told_each_hand_cards_targets_through_legal`. It also changes the `minecraft` recording (`mode_state.legal`; already failing from MC-6). |
| CATS-10 | 27 NEW passed; 4 CHANGED passed → failure; 8 MISSING (and the 8 ids of its two deleted files) | CHANGED: `test_client_state_matches_recording[cats]` (the new Regular's round-1 Pounce, 28 → 26 snapshots), `tests/play/test_walk_cats.py::…[0]`, `[3]` and `test_the_corpus_seeds_hold_every_frame_the_vitest_reads` (re-walk on seeds 2 and 8). MISSING, each named with what covers it: `ai/cats/test_registry`'s two legacy-rung ids, `test_cats_smoke`'s two legacy-tier ids, and the three Mood ids and Gary's id that the new ids under the same subject replace. |
| FIN-9 | 173 NEW passed | `tests/test_finance_activation_event.py` 3 and `tests/ai/finance/` 170. |
| MTG-11 | 271 NEW passed; 2 CHANGED skipped → passed; 1 MISSING | MTG-11's 269 round-1 ids and 2 round-2 ids. CHANGED: the re-posed `mtg-seam-rip-takes-squelcher`'s two puzzle ids. MISSING: `test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: …]`, replaced by `[a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life]` (passing). MTG-11 also passes again MTG-21's 84 shadow ids, the 2 planeswalker ids and the chance census, so they are no longer differences. |
| PKM-8 | 85 NEW passed | `tests/ai/pokemon/` (port 9, fork 6, redeal 6, replay 4, registry 9, bot 6, bot_puzzles 45). |
| CORE-4 | 20 NEW passed; 2 CHANGED skipped → passed | As in the early section. |
| CORE-5 | 9 NEW passed | As in the early section. |
| PKM-7 | 50 NEW passed; 5 CHANGED passed → failure | As in the early section. DEP-10 left `test_walk_depths[20]` and `test_depths_log_lines::test_each_template_writes_its_line` failing (its seed 20 also differs by its 1.3). |
| HS-8 | 23 NEW passed; 1 CHANGED passed → failure | As in the early section (`hearthstone` recording). |
| HS-7b | 16 NEW passed | As in the early section. |
| YGO-14 | 43 NEW passed; 2 CHANGED passed → failure | YGO-7 now owns the outcome of 6 of its 49 new ids (above). Still failing: `test_monster_reborn_with_no_target_is_refused` and `test_brain_control_with_no_target_is_refused_before_its_cost`, with YGO-7's new texts. |
| YGO-6 | 13 NEW passed; 1 NEW failure | The failure is the merge fault (below). |
| YGO-14 + YGO-6 (+ YGO-7) | 1 CHANGED passed → failure | `test_client_state_matches_recording[yugioh]` (re-record with all three units' changes). |
| MTG-21 | 24 NEW passed; 1 NEW skipped; 1 CHANGED passed → failure | The strict xfail stays (MTG-11's "Not done"); the `mtg` recording. |
| MC-6 | 13 NEW passed; 1 CHANGED passed → failure | The `minecraft` recording. |
| CATS-9 | 11 NEW passed | As in the early section. |
| CLK-6 | 99 NEW passed; 5 MISSING | As in the early section. |
| The box, no unit | 1 CHANGED passed → failure | `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` (the box's `/usr/bin/python3` has no pytest). |

Totals: 1,347 NEW, 79 CHANGED, 17 MISSING. Each late unit's counts are the ones its own `suite_diff` against `base6b`
gives (`late/<unit>.diff.txt`).

**Against each late unit's own run.** `merge_check.py` takes each id's expected outcome from `base6b`, or from the
one late unit whose own box run changed or added it, and compares that with the merged run:

```
python3 merge_check.py <scratch>/hd/base6b/base.xml after.xml SCP-8=… YGO-7=… DEP-10=… HS-9=… MC-9=… CATS-10=… FIN-9=… MTG-11=… PKM-8=…
21844 mid ids, 0 differ from the units' own runs, 0 clashes          (merge_check_late.txt)
```

No two late units changed one id, and no id fails at the merged head while it passes in its own unit's run.

**New faults.** The late merges add none. The early merge fault, YGO-6 × YGO-14, is unchanged:
`tests/test_yugioh_server_picks.py::test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets` fails on the
box with the same message, `the board holds no legal target for Stamping Destruction`. No late unit changed it:
it fails in YGO-7's own run too.

### The client

From `frontend/` at the merged head, on this Mac under `nice -n 10`:

- `npx tsc --noEmit` → exit 0, no output.
- `npx vitest run --maxWorkers=2 --minWorkers=1` → `Test Files 2 failed | 85 passed (87)`,
  `Tests 2 failed | 988 passed (990)`, exit 1. The two are the ones SCP-8's report names as flipped on purpose by
  its `b14985c57`. `src/draft/draft.test.tsx` > "SCP decks" > "lists only Foundation decks for the player, …" fails
  with `Unable to find an accessible element with the role "combobox" and name "Foundation"`, because the lists are
  now "Your deck" and "Bot's deck". `src/data/rulesSheets/scp.test.tsx` > "SCP rules sheet" > "teaches the turn, …"
  expects "You play the Foundation and move first. …" and receives "You play the faction of the deck you pick; the
  bot plays the other. …". The new expectations of both tests are in SCP-8's report, "Changed on purpose".
- `npm run build -- --outDir <scratch>/hd/w6/_integrate/dist_late --emptyOutDir` → `661 modules transformed`,
  `built in 1.87s`, exit 0.

`python3 -c "import src.server.main"` from the merged root → exit 0.

### The two patches the units left for the integration

The run allowed no source change here, so neither patch is applied. Their state at the merged head:

- **FE-5's `SCPFace` and Pokémon patch** (`<scratch>/hd/w6/FE-5/patches/boards-and-tests.patch`) no longer applies as
  a whole. `git apply --check` exits 1 with `patch failed: frontend/src/pages/SCPGameView.test.tsx:249`. Its
  `PKMCard.tsx`, `PKMGameBoard.tsx` and `SCPParts.tsx` parts apply (`--include` per file, exit 0). The test part
  fails because SCP-8's `6da360f8b` changed the two expectations it edits from "Insufficient credits" to "Not enough
  Funding". The fix is to apply the three board files and re-cut the two `SCPGameView.test.tsx` expectations with
  "Not enough Funding".
- **SCP-8's recorder patch** (its report, "The recorder patch") applies at the merged head (`git apply --check` exits
  0; no late unit changed `tests/server/snapshot_recorder.py`).

### Breaks for others, gathered by the unit that owns them (the late units' findings)

Each line names the unit that found it in brackets. This list is the next wave's intake, together with the early
section's.

**The wave's closing**
- [PKM-7, HS-8, YGO-14, YGO-6, YGO-7, MTG-21, MC-6, MC-9, CATS-10, SCP-8] Re-record `pokemon`, `hearthstone`, `yugioh` (YGO-14, YGO-6 and
  YGO-7 together), `mtg`, `minecraft`, `cats`, and `scp` (after SCP-8's recorder patch): 7 ids.
- [SCP-8] Write the SCP corpus with `CORPUS_SEEDS` (61, 4, 45, 5, 100): 4 ids.
- [CATS-10] Re-walk the Cats corpus on seeds (2, 8), and set `CORPUS_SEEDS` and the corpus vitest's list to them:
  3 ids.
- [DEP-10, PKM-7] Re-walk Depths seeds 20 and 35, apply the `test_depths_log_lines` expectation, and re-record the
  Depths event log: 4 ids.
- [DEP-10] Apply its 46 expectations: 45 census ids send `targets=[target.id] if spec else []`, and the loader test
  expects `attaches == {(host.id,)}`.
- [YGO-7] Apply its 15 expected texts (`test_yugioh_server_path.py` 9, `tests/cards/yugioh` 6).
- [PKM-7] `src/engine/mode_metrics.py`: Pokémon's `skips_turn_order_setup` becomes `True`: 2 ids.
- [first integration] The YGO-6 × YGO-14 merge fault: 1 id.
- [SCP-8] The client's two SCP expectations above.
- [FE-5] The `SCPFace` and Pokémon patch, re-cut as above.
- [FE-5] `ci_quick.sh depths` cannot exit 0 on `hd-w6-all` until the two Depths tests settle.

**SCP's next units (the swap, SCP-9, SCP-10)**
- [SCP-8] Part C is not done. The bar is not met: criterion 3a is 0.853 [0.831, 0.875] for the Foundation over
  1,000 held-out pairs, against 0.95, and 3b is 0.535 [0.503, 0.569]. So the server still seats the legacy bot, and
  `src/engine/pending_choice_helpers.py:39` keeps the `scp_ai_handler` name.
- [SCP-8, SCP-9] `docs/design/scp_rules.md:293` and `:392` name `scripts/play/scp_tournament.py`. The rules sheet
  beyond its lines 3 and 17 still speaks to a Foundation person.
- [SCP-8, SCP-10] Against random, over 1,000 pairs, the Foundation lost 67 by liberation and 57 by collapse, and drew
  22 at the cap. Site-19 Containment and Sentry Aggro stage nothing against a rig of every breaker type.

**YGO-8, YGO-9, YGO-11, YGO-12**
- [YGO-7, YGO-11] `scripts/play/yugioh_codex_match.py:334` and `:370` read `YGO_ENTER_BATTLE`, which is never listed
  now. Its `YGO_END_PHASE` branch (`:337-339`) sets Main Phase 2 directly, so a Codex match no longer reaches a Battle
  Phase.
- [YGO-7, YGO-8 and YGO-9] A trap that answers an attack (Mirror Force, Solemn Judgment, Magic Cylinder, Sakuretsu
  Armor, Dimensional Prison, Bottomless Trap Hole) can be activated on its owner's own turn wherever a target is
  legal. Mirror Force and Solemn Judgment can be activated with no target at all.
- [YGO-7, YGO-8] `_effect_ready` in `src/server/modes/ygo.py` is the server's copy of the effect test. Replace it
  with `legal_actions`/`apply`.
- [YGO-7, the recorder's next owner] `_ygo_move` sends only `YGO_ACTIVATE_SPELL` among the activations, so the trap
  and monster-effect activations the list now holds are never played. YGO-5's `targets[0]` patch is still not
  applied.
- [YGO-7, YGO-12 or YGO-14's next owner] The name of Black Luster Soldier - Envoy of the Beginning has 7 words, so
  reasons that carry a name run to 11-12 words.
- [YGO-7, no unit] `tests/test_yugioh.py::test_ai_battle_phase_logging` calls `_run_battle_phase`, which is kept for
  it.

**DEP-11, DEP-12**
- [DEP-10, DEP-11] Play the bar's remaining runs (3a, 3b, the floor, Regular against legacy) on `22a0deeea` with the
  scratch shard tools (`<scratch>/hd/w6/DEP-10/bar/`), about 18 CPU-hours. All 12 of Hard's losses in criterion 1
  were draws from an empty library while ahead. The dear finishers are rarely or never played.
- [DEP-10, DEP-11] `src/cards/depths/submarine_fleet/decks.py:181`'s comment on Skipjack Drone is stale. The board can
  take its highlights and reasons from `depths_actions.legal_actions` or `port.ENGINE_PORT`.
- [DEP-10, DEP-11 or the census owner] Frogman Squad's `TAP_TARGET` has no engine handler, and it is missing from
  the census's `UNDONE`.
- [DEP-10, DEP-12] The manual's combat facts (shots one at a time, a sunk target, both an intercepted attacker and
  its interceptor firing, what attaches where, Skipjack Drone's offer), as DEP-10's report lists them.

**HS-10, HS-11, HS-13**
- [HS-9, HS-11] Frierenrift is the weak spot. Hard against Regular is 0.573 [0.510, 0.635]. The chance rule marks 193
  of 374 deterministic actions. The weights are hand-set.
- [HS-9, HS-13] `src/server/modes/hs.py`'s `_moves` and the port's `_disabled` compute the same refusals.
  `scripts/play/hearthstone_codex_match.py` awaits the turn manager's private step coroutines.
- [FE-5, HS-10] The hero portrait's native `title`s sit beside a `DisabledReason`.

**MC-10 to MC-13**
- [MC-9, whichever of MC-10, MC-11 and MC-12 moves the legacy bot's attack onto `apply`] An avatar that its own attack
  trigger takes to 0 respawns at a Bed the same attack destroys (`minecraft_adapter.py:321-322`; the probe is
  `<scratch>/hd/w6/MC-9/r2/bot_attacks_person_bed.py`).
- [MC-9, MC-11] The bot's own turn still calls `mc.*` directly and is not split around a person's block (§7.16).
  MC-11 can drop "a person's attack asks a defending seat that is not a bot to block": it is done.
- [MC-9, MC-13] The board's `canBlockMob` and its Aerial check in `blockersForAttacker` remain, and can read the block
  offers instead.

**FIN-10, FIN-12, the owner of `src/cards/finance`, the next owner of `finance_combat.py`**
- [FIN-9, FIN-10] Seat `src.ai.finance.bot.Bot(seat, tier, rng)` with `PORT`, and wire `wall_ceiling_s` through
  `PlannerBot`'s `clock`. The new `ACTIVATE` event can write a person's activation line. `modes/finance.py:158-162`
  is false now, and `_LINES` has no `ACTIVATE` entry.
- [FIN-9, FIN-10] On the tuning seeds, Hard is 0.890 against random-legal (3a needs 0.95 on 1,000 held-out pairs)
  and 0.550 [0.500, 0.600] against Regular. The effect table values Coupon Assets and Leverage pumps at nothing.
- [FIN-9, the card owner and FIN-12] Vega Spike and Gamma Hedge never ask for a target (Gamma Hedge reads
  `targets[0][0]`), so through `finance_actions` they do nothing. The FINM burn and removal Orders do not check
  "hostile".
- [FIN-9, the engine] Combat damage is not simultaneous (Latency Arbitrageur). Block Trade Sweep reads printed
  toughness.
- [FIN-9, FIN-12] `known_lists` gives true deck lists. If the picker hides the bot's deck, the redeal needs a belief.
- [FIN-9, PUZ-fin / FIN-10] `finance-swing-wide-into-one-blocker`'s `why` does not count Risk Manager dying.
- [FE-5] Delete `Apart` (the next Finance board unit).

**MTG-12, MTG-13**
- [MTG-11, MTG-12] The step 11 runs. The redeal must move `face_down` with exile, and then the strict xfail in
  `tests/test_mtg_engine_rules_w6.py` is deleted. Two positions fail: `mtg-stays-untapped-on-own-turn` at Hard and
  `mtg-burns-the-blocker-not-the-face` at Regular. The `held` and `hand` weights are hand-set. A whole turn's p95 is
  2.93 s on run seed 101. `CAPS` must be measured on the full runs.
- [MTG-11, MTG-12 and the coordinator] An all-legacy game's `registry.digest` moves with `PYTHONHASHSEED`.
- [MTG-11, MTG-13] Accumulate Wisdom's `ZONE_CHANGE` names no `from_zone`. The engine offers a land play while a
  spell is on the stack (CR 305.1; `r2/land_probe.py`).

**PKM-9, the Pokémon track**
- [PKM-8, PKM-9] Seat `Bot` through `PORT` decisions inside `_run_ai_turn`: `Bot` has no `take_turn`.
  `scripts/play/pokemon_codex_match.py:179-227` is a second copy of the turn's steps, and its
  `answer_open_choices` checks no knockout.
- [PKM-8, PKM-9] Water wins about nine games in ten whoever pilots it. A pair costs 46-70 s of CPU on the box, so
  3a's 1,000 held-out pairs take about 13 CPU-hours. The legal list's trial forks are a quarter of a Hard plan.
- [PKM-8, the holder of `pokemon_legal_actions.py`] Lists ordered by `(name, id)` with `uuid4` ids
  (`:480`, `:482`, `:737`, `:777`) move between processes. `pokemon_status.py:89` walks a set.
- [PKM-8, the holder of `tests/test_pokemon_checkup_log.py`] It awaits `turns._run_draw_phase()`. Calling
  `_draw_for_turn()` lets the coroutine wrapper go.
- [FE-5] Put the terms into `pkmInspectorCard`'s `keywords` and delete `Tip` (the next Pokémon board unit).

**Cats (the next Cats board unit, the next owner of `cats_core.py`, the wiki's owner)**
- [FE-5] Put the terms into the inspector's `keywords`, delete `Tip`, and keep the log's ground from covering its
  brown panel class.
- [CATS-10] `_pile_points` still writes the scoring numbers as literals. The glossary keeps "Printed under Sneaky",
  though no served card prints it now.

**The Clankers track**
- [CATS-10] `src/ai/clankers_adapter.py:84` and `scripts/play/clankers_tournament.py:6` name deleted Cats files.

**Every later swap unit and every later board**
- [CATS-10] The five commands already prefer `src/ai/<game>/registry.py`. A swapped game's registry should offer
  `hard` or `regular` for `/build-decks`' balance mode. A seeded served match replays only while no decision reaches
  the wall ceiling, so a replay test turns the ceiling off.
- [FE-5] `KeywordTip` rechecks for a control after each of its own renders. A board that sets a control's role
  around a memoised subtree must re-render that subtree.

**The core (planner, bench; PLAN 4.3, the coordinator assigns)**
- [SCP-8, DEP-10] Once a turn's cap of copies is spent, `PlannerBot` plays the first enabled action in legal order.
  Every port must order its list so that this is harmless (SCP works around it with `plans.contain_first`; Depths
  lists the end of the phase first).
- [HS-9] A chance action is scored only in the search world's one outcome, so a line whose first random outcome is
  bad there falls out of the beam (seen with a Sylvanas kill).
- [FIN-9] `bench._timing` sums only a seat's `main` calls. A seat wrapper that holds the run's `Timings` breaks a fork
  (`_Counted.__reduce__` fixes it in Finance).

**The BROWSER passes**
- [FE-5] Check in Hearthstone, Pokémon, Magic and Yu-Gi-Oh! whether the game's own end flashes before the conceded
  `EndScreen` (`match.py:1404-1406` pushes the state before it answers). The fix is to draw the conceded end while
  `concede.pending` and `is_game_over` are both true.

**Files with no unit this wave**
- [FE-5] After a concede, a reload in Magic, Hearthstone, Pokémon or Yu-Gi-Oh! shows the game's own end with no cause:
  the server sends `conceded` only for Depths and Finance. `components/brand/index.ts` does not re-export
  `LeaveMatchDialog`.
- [SCP-8] `bot_game.py`'s `_format_deck_blurb`/`_pretty_deck_name`: an SCP bot game's lobby blurb reads "Scp Site19
  Containment".
- [MC-9; PKM-7 holds `mode_adapter.py`] A served Minecraft match always gives turn 1 to the seat added first, the
  person.
- [MC-9; MC-6 decided the rule] A Haste Worker (Alex's Scout) is offered a mine on the turn it is played, and the
  board now lights it.
- [HS-9] A synchronous `Game.attune_card` would replace the port's `run_sync`.

**The coordinator**
- [HS-9] The added position `hearthstone-attack-before-execute-past-a-damaged-minion` holds PLAN 4.14 item 41.
- [DEP-10, PKM-8, CATS-10, FIN-9, YGO-7] `remote_suite.sh`'s label `after` is one worktree and one output folder on the
  box for every unit. Units that run at once must use labels of their own.
- [HS-9, FIN-9, PKM-8] `remote_suite.sh`'s ssh can stay open after the box has finished. This run's did not.
- [every late unit] No core change was needed.

### Left out, and why

Every unit merged, and nothing was left out. Nothing was resolved by hand. Three things remain the closing's, as
listed above: the 81 on-purpose failures, the merge fault, and the two patches.

## Closing

Written 2026-12-18 by the wave's closer, on `hd-w6-all` from the late integration's `e55fd4f69`. Scratch files are
under `<scratch>/hd/w6/_close/`, with the notes in `notes.md`.

**Amended after the verifier.** The verifier held this closing with five findings, none worse than 1; the last
part, After the verifier, says what became of each. Two sentences below are corrected in place, each marked
"(corrected after the verifier)": the merge fault's, on the card text the game showed, and the Yu-Gi-Oh!
templates', on what a refusal names.

**What is true now.** **Verdict: green.** The whole suite on the box fails 250 tests: the base's 249, and
`tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`, which fails at the base commit on the box
today as well (the box's `python3` has no pytest), so no failure comes from the wave's code. Every changed outcome is
one a unit's report or this closing names. The merge fault is settled: YGO-14 is right that Stamping Destruction needs a
face-up Dragon, and YGO-6's test board now gives the person one. Every expectation a unit named is applied, each
checked against the unit's report and the card's or rule's text. Seven of the verifiers' eleven open findings were
real defects a player, a bot or a gate meets, and each is fixed at its cause with a regression test that fails
without the fix; three were wrong words in two reports and a rules sheet, now corrected (CATS-10's also names a
design weakness, left to the Cats track); one (DEP-10's threat) is work the brief asked for that the unit left
undone, and it goes to DEP-11. The seven changed client-state
recordings, the Depths event log and the SCP, Cats and Depths corpora are re-recorded; each recording at the closing
head equals, path for path, the last unit's own recording of that mode, every step of that chain is a difference
a unit's report names, and the one change of this closing's own is the Pokémon recording's cap, so its game reaches
its end. CORE-4 is merged, so the fork waiver ended: both marks are gone and every ported game's
turn-8 fork test passes both clauses. No unit was left out. Suite on the box at `a138f4bc3`: `250 failed, 21225 passed, 223 skipped, 153 xfailed`, against the base's `249 failed, 19894 passed, 223 skipped, 156 xfailed`. The client
type-checks, its 991 tests pass, and it builds. `import src.server.main` exits 0.

### What was fixed

| Fault | Which side is right, and the fix | What proved it |
|---|---|---|
| The merge fault: `tests/test_yugioh_server_picks.py::test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets` (YGO-6 × YGO-14), "the board holds no legal target for Stamping Destruction" | YGO-14 is right: the real card reads "Activate only while you control a face-up Dragon-Type monster", and YGO-14 made its target need one. The text the game showed said only "If you control a Dragon:" until `b3eccc6c8` (corrected after the verifier). YGO-6's board gave the person only a face-down Luster Dragon. The board now also holds a face-up Luster Dragon of the person's, and its docstring says why (`a54923550`) | The file: `7 passed` |
| MTG-21's verifier: No More Lies exiled a spell it failed to counter (Hexing Squelcher against No More Lies, a served pairing) | The rule exiles the spell only "if that spell is countered this way". `counter_unless_paid` now marks the stack item for exile only when the item can be countered (`57270af93`) | New `tests/cards/mtg/test_mtg_cards_murders_karlov_manor.py::test_no_more_lies_at_a_spell_that_cant_be_countered_leaves_it_to_its_graveyard`: with the fix reversed `1 failed`, with it the Shock goes to the graveyard and the file gives `6 passed`; `tests/cards/mtg` `97 passed` |
| CORE-4's verifier: a meter call inside another calibrated inside the outer call's reading (SCP's legacy turn reaches the port's own call) | `RECALIBRATE_MS`'s docstring is right ("It sits outside every call's reading"). The calibration now counts the calls each thread holds open, and only a call no other holds open may calibrate; an inner call takes the open call's factor (`0960ac6c5`) | New `tests/ai/core/test_bench_meter.py::test_a_call_inside_another_takes_no_calibration_inside_the_outer_reading`: before the fix it read `259.065` where `257.355` is due (the verifier's numbers), after it passes; `test_bench_meter.py` and `test_bench.py` `31 passed` |
| FIN-9's verifier: `test_hard_plays_every_position` let a blunder miss pass while at most one play_well position was missed, and the count depended on which tests ran first | The docstring is right: Hard passes every blunder position. A blunder position now asserts its pass; a play_well miss counts every play_well position and seed itself, whatever ran before (`f6a7867e0`, `5fed1ef53`) | New `test_a_missed_blunder_position_fails_whatever_the_play_well_count` (only the blunder positions miss): with the old gate `1 failed`, with the new `1 passed`; the whole file `100 passed in 48.32s`, so criterion 4 still holds |
| DEP-10's verifier: two of the person's Skipjack Drones sunk at 1T asked a second modal whose only option was "Don't pay" | The owner's rule: no chooser with one choice. An offer whose pay the seat can no longer afford is declined without a prompt (`9e941d533`) | New `tests/test_depths_skipjack_offer.py::test_two_persons_skipjacks_sunk_at_1t_ask_once_and_the_second_offer_is_declined_unasked`: at the head it was asked twice, the second `["Don't pay"]`; now once, and one 1/1 Drone is made. With `test_depths_turn_server.py`: `14 passed` |
| PKM-8's verifier: after an attack's answer (Aura Sphere) the port ran the checkup before the knockout check | The server checks knockouts right after an answer (`_run_human_turn`), so the port now does too, before the turn's end runs (`c678d5628`) | New `tests/ai/pokemon/test_port.py::test_an_answer_that_knocks_out_is_checked_before_the_turns_checkup`: before the fix `PKM_CHECKUP_POISON` came first, after it `["PKM_KNOCKOUT", "PKM_CHECKUP_POISON", "TURN_END"]`, the order the verifier's probe reads on the server path. `tests/ai/pokemon`: `198 passed in 607.60s` |
| YGO-7's verifier: the Codex referee's fallback matches never attacked, since its `YGO_END_PHASE` always set Main Phase 2 | YGO-7's list is right: Main Phase 1's `end_phase` leads to the Battle Phase. The referee now takes the engine's own step (`_move_on`), and Main Phase 2's `end_phase` ends the turn; the dead `YGO_ENTER_BATTLE` branch is gone (`1da700734`) | New `tests/test_yugioh_codex_playtest.py::test_a_fallback_match_reaches_the_battle_phase_and_attacks`: failed before (no attack), passes now. The verifier's 5-seed smoke: 32 attacks (its cut read 33) |
| PKM-7's verifier: the legacy Pokémon bot sent `PKM_RETREAT` and `PKM_ATTACK` with no Energy named, so with mixed Energy (Beyond Ravnica decks) both were refused | PKM-7's rule is right (a person picks the Energy). For a caller that does not choose, `pokemon_legal_actions.with_a_discard_named` names the first way to pay, and the legacy bot's three requests use it (`fe93fe098`). No served deck mixes Energy, so no served game changes | New `tests/test_pokemon_energy_choice.py::test_the_legacy_bot_names_the_energy_its_attack_and_its_retreat_discard`: failed before the bot used it (no attack), passes now. The verifier's probe, 10 games of Izzet against Fire: no "Choose the Energy" refusal, 32 retreats (its base 32, the merged head 27 with 10 refusals) |
| The Pokémon recording never ended: PKM-7's coin gives the bot turn 1, and the seeded game ran past the recorder's cap of 80 points, so `test_client_state_matches_recording[pokemon]` fails "no end snapshot within the cap" once re-recorded | The recording test is right: a mode in `ENDS` must reach its end. Recorded with a high cap, the game ends after 85 points (turn 58, a deck-out), so its cap is 128, as Depths' and Finance's are set at 1.5 times their end (`98b40aa77`) | The first 160 points are those of the cap-80 recording; the recording tests `17 passed` |
| Two client tests read the Cats corpus as it was: `CatsGameView.test.tsx` opened `seed-0.json.gz`, and `draft/cats.test.tsx`'s glossary test expected one tooltip on the first card, which in seed 0 had no rules text | CATS-10's corpus seeds are right (its report). The view test reads seed 2, the corpus's first; the glossary test looks for the Value tip among the tooltips, since the face's own rules tip shows beside it on a card with text (`a27d40209`) | The whole client run before: `2 failed | 85 passed` files; after: `87 passed`, `991 passed` |

Wrong words, corrected:
- MC-6's verifier: the Minecraft rules sheet still had the old Siege, a mob-only Infect and a Worker that never
  mines on its first turn. It now says that an unblocked Siege attack destroys the block it hit if that block still
  stands, that the avatar's attack has its weapon's and armor's Siege, Infect, Aerial and Climb, that an Infect
  attack gives oil counters, and that a Haste Worker mines the turn it is played; a new sheet test holds the four
  sentences (`bba67812a`).
- MTG-21's verifier: its report named only Doomsday Excruciator in the chance-census flip. It now names The End too
  and expects 26 cards; MTG-11's `CHANCE_CARDS` holds both (26 entries) and the census passes (`bfbe059ed`).
- CATS-10's verifier: the report and `moods.py` said each retuned Mood uses "a test no other Mood uses". Each copies
  another Mood's first test, and with a Mood's Value at 0 a second "highest" test gives the tie to any Pounce worth
  more, so The Quiet Interrogation is a strictly better Aggressive Loafing, Sudden Suspicion a strictly worse The
  Dignified Sulk, and The Inscrutable Stare a strictly worse Sitting In The Box. Both now say so (`344784bb7`). The
  cards are left as they are: what each should do is a design call for the Cats track (below).
- HS-8's note: the recorder's docstring said the Hearthstone person sends the legal-action packet; it says each
  offer of `mode_state.legal` now, and that the SCP person plays the Insurgency and runs (`7e6140cf9`).

### Test expectations the units named, applied

Each was checked against the unit's report and against the card's or rule's text.

| Tests | New expectation, and why | Unit, commit | Checked |
|---|---|---|---|
| `tests/test_yugioh_server_path.py`: Magic Cylinder, Ring of Destruction, Sakuretsu Armor, Bottomless Trap Hole at a wrong target; Monster Reborn, Brain Control and Nobleman of Crossout with none; Lava Golem with the person's own monsters; a face-down monster's effect | YGO-7's templates: "{card} can't target that.", "Pick {what}.", "Tribute 2 monsters your opponent controls.", "Tribe-Infecting Virus is not your face-up monster." A move with no target is refused "Pick {what}.", which names the rule the card prints ("Pick a face-down monster on the field."); a target the card does not take is refused "{card} can't target that.", which names only the card (Ring of Destruction at a face-down monster does not say face-up). Through the board a person reads the first, since the board sends no target when the server lists none (corrected after the verifier) | YGO-7 (YGO-14 for Monster Reborn and Brain Control), `76874a45b` | with the six below, `89 passed` |
| `tests/cards/yugioh/test_ygo14_control.py` (Brain Control with a full zone, Stamping Destruction with no Dragon) and `test_ygo14_targeted.py` (Book of Moon at a face-down monster, Snatch Steal with no room, Call of the Haunted with an empty Graveyard, Sword of Dark Destruction at a monster that is not DARK) | The same templates | YGO-7, `76874a45b` | as above |
| `src/engine/mode_metrics.py`: Pokémon's expected `skips_turn_order_setup` | `True`: the coin decides who plays turn 1, as the Pokémon rules do | PKM-7, `92bfdcc32` | `test_non_mtg_mode_health.py`'s two ids pass |
| `tests/test_depths_log_lines.py::test_each_template_writes_its_line` | The "empty deck" case writes "Human drew from an empty deck." then "Human lost: empty deck.": the Depths rules sheet says a seat that must draw from an empty deck loses | PKM-7 (Depths: DEP-10), `92bfdcc32` | passes |
| `tests/cards/depths/test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side[45 spells]` | A spell with no `depths_target` is sent no target, since one is now refused "Takes no target" | DEP-10, `1a53f713b` | the file `398 passed` with the loader test |
| `tests/ai/depths/test_puzzles.py::test_loader_places_attachments_doctrines_and_attach_choices` | `attaches == {(host.id,)}`: a Crew never attaches to a Flagship (DEP-10's brief: only a Crew or a Weapon, onto your own Vessel that is not the Flagship) | DEP-10, `1a53f713b` | as above |
| `frontend/src/draft/draft.test.tsx` > "SCP decks" | All ten decks for each seat, "Your deck" and "Bot's deck", grouped Foundation and Insurgency; Black-File Bait for the person still sends the bot Black Queen Cell. The person plays either faction (SCP-8) | SCP-8, `bd66d53be` | passes |
| `frontend/src/data/rulesSheets/scp.test.tsx` > "teaches the turn, …" | The sheet's first three sentences: "You play the faction of the deck you pick; the bot plays the other." and the two win lines for each faction | SCP-8, `bd66d53be` | passes |
| `frontend/src/pages/SCPGameView.test.tsx`: the two disabled-offer tooltips, and SCP-8's new flavor test | FE-5's patch (one tooltip: the reason, then the rules text), re-cut on SCP-8's "Not enough Funding"; the flavor test reads the joined tooltip text ("Not your turnTRAP. On access, deal 3 damage."), never the flavor | FE-5 × SCP-8, `7ca127005` | FE-5's scratch proof test and the six board files: `167 passed`, as FE-5's own proof read |
| `tests/server/snapshot_recorder.py` | SCP-8's patch: the recorded SCP person plays Black Queen Cell against Site-19 Containment and takes its first offered run | SCP-8, `665f670a9` | the SCP recording equals SCP-8's own (below) |
| `SpectatorGameBody.tsx`, `ReplayView.tsx`, `HSGameBoard.tsx`, `PKMGameBoard.tsx` | HS-8's follow-up patch, and PKM-7's break: both callers pass the two boards only `gameState` and `playerId`, and the boards' inert props and `[unread: string]: unknown` are gone | HS-8, PKM-7, `288cb83b7` | `tsc` exit 0; spectator, replay, Hearthstone and Pokémon tests `73 passed` |
| `tests/play/test_walk_cats.py`'s `CORPUS_SEEDS` and `frontend/src/test/corpus/cats.test.tsx`'s seed list | `(2, 8)`: the fewest seeds that hold all seven frames the vitest reads | CATS-10, `5b4a20ef5` | the walk tests and the corpus vitest pass (below) |

### Ids the units removed

The integration listed 17 ids as MISSING, besides the 8 ids of CATS-10's two deleted files. Each is covered by the
test that replaced it, which passed in the merged run (`missing_check.py`, `missing_check.txt`: `17 missing ids, 0
not covered`):

| Unit | Removed | What covers it |
|---|---|---|
| CLK-6 | 5 armor ids (`test_combat` 2, `test_clankers_core`, `_ethos` row 34, `_mirth` row 39) | The same tests under their new names (row 51: armor never leaves its host weaker) |
| CATS-10 | `test_registry`'s two legacy-rung ids, `test_cats_smoke`'s two legacy-tier ids, three Mood ids, Gary's printed-Value id | `test_registry::test_a_run_replays_whatever_the_global_random_holds` and `::test_the_bench_loads_the_cats_registry`; `test_bot::test_every_choice_is_legal_over_50_games_in_either_seat[p1]`, `[p2]`; the three Mood tests of the new texts; `test_gary_the_one_eyed_tabby_looks_at_the_other_hand_before_a_round_when_behind` |
| MTG-11 | `test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: …]` | `[a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life]` |
| SCP-8 | `test_scp_client_fields::test_a_spectator_sees_the_foundation_view_with_the_threshold` | `::test_a_spectator_sees_the_face_down_anomaly_with_its_heat_and_no_threshold` |
| DEP-10 | `test_each_attack_refusal_is_in_a_players_words[Defender: can't attack]` | `[Has Defender]` |
| MC-9 | `test_minecraft_targets::test_the_client_is_told_each_hand_cards_targets` | `test_minecraft_legal_server::test_the_person_is_told_each_hand_cards_targets_through_legal` |

CATS-10's deleted `tests/test_cats_legacy_bot.py` (7 ids) and `tests/ai/cats/test_legacy.py` (1) tested the legacy
bot it removed; its report names what covers each subject (`test_bot.py`'s and `test_hard.py`'s legal-choice tests,
`test_cats_served_bot.py`'s hidden-hand and replay tests, the claim positions), and each of those passed in the merged
run.

### The verifiers' findings

| Finding (unit, severity) | What became of it |
|---|---|
| CORE-4, should-fix: a nested meter call calibrates inside the outer reading | Fixed, with a regression test (above) |
| PKM-7, should-fix: the legacy bot is refused retreats and attacks with mixed Energy | Fixed, with a regression test (above) |
| MTG-21, should-fix: No More Lies exiles a spell it failed to counter | Fixed, with a regression test (above) |
| MTG-21, should-fix: the chance-census flip in its report omits The End | Report corrected (above) |
| MC-6, should-fix: the rules sheet states the old Siege and a mob-only Infect | Sheet corrected, with a sheet test (above) |
| YGO-7, should-fix: the Codex referee's matches never attack | Fixed, with a regression test (above) |
| DEP-10, should-fix: a chooser with one option | Fixed, with a regression test (above) |
| DEP-10, should-fix: the threat leaves out the other seat's castable damage | Not a defect of what was built: work step 5.2 asked for and DEP-10 reports as not done. It goes to DEP-11 with the bar runs DEP-10 left (below) |
| CATS-10, should-fix: three retuned Moods are strict copies of others | Real and confirmed from the specs (`moods.py`); the report and the comment are corrected. Which effect each card should have is a design call for the Cats track, measured as CATS-10 measured its retune (below) |
| FIN-9, should-fix: the blunder half of criterion 4 is not enforced | Fixed, with a regression test (above) |
| PKM-8, should-fix: the port's knockout check after an answer comes after the checkup | Fixed, with a regression test (above) |

### The units left out

None: all 21 units merged.

### The recordings

**Method.** Every mode and the Depths event log were recorded at `7e6140cf9` (`rec/head/`, `rec_all.sh`, each
under `PYTHONHASHSEED=0`) and diffed against the committed fixtures (`jdiff.py`; `rec/diff/`). Finance, Depths and
Clankers equal their fixtures. Each of the other seven, and the event log, equals path for path the recording the
last unit that changed it made at its own head, and each link back to the fixture is a recording a unit's report
names (`chain.py`, `rec/chain.txt`, every link `0` paths but the one in the Yu-Gi-Oh! row):

| Mode | Snapshots | The chain, each step named by its unit's report |
|---|---|---|
| mtg | 160 → 160 | fixture = MTG-21's base; MTG-21's head (Bitter Triumph asks its target once, so the same game runs one point earlier with ids one lower) = MTG-11's cut = MTG-11's head (MTG-11: the Magic recording unchanged) = the closing's |
| hearthstone | 56 → 52 | fixture = HS-7b's head (HS-7b: identical); HS-9's cut (HS-8 and HS-7b: the person's `mode_state.legal`, `costs` and refusals, and the person sends each offer's request, so it plays Dire Wolf Alpha at slot 0 and the game runs 26 points) = HS-9's head = the closing's |
| pokemon | 100 → 174 | fixture = PKM-7's base; PKM-7's head (the coin picks the bot, so turn 1 is the bot's and the game is another) = PKM-8's cut = PKM-8's head (PKM-8: unchanged) = the closing's at the old cap; the closing's cap of 128 adds points 80 to 85 and the end (above) |
| yugioh | 36 → 86 | fixture = YGO-6's base; YGO-6's head (every slot list has 5 entries; `mode_state.ygo_cards`). YGO-6's head → YGO-7's cut, 21 paths: YGO-14's Book of Moon turns the bot's Celtic Guardian face-down at snapshots 4 and 5 (11, its report), and YGO-14's declarations as YGO-6's field sends them (10: Monster Reborn's `what` trimmed to "a monster in either Graveyard, with room", Book of Moon's new target). YGO-7's step 4 (the deal from the state's RNG; Main Phase 1's `end_phase` to the Battle Phase) = the closing's |
| minecraft | 134 → 134 | fixture = MC-6's base; MC-6's head (the Creeper Ambush token is the Creeper's copy: domain, `mc_cost`, text) = MC-9's cut; MC-9's final (`mode_state.legal` in place of `targets`, "Human did not block.") = the closing's |
| cats | 28 → 26 | fixture = CATS-10's base; CATS-10's head (Regular's round-1 Pounce, the retuned decks) = the closing's |
| scp | 32 → 70 | fixture = SCP-8's cut; SCP-8's patched recording (the person plays the Insurgency; "Not enough Funding") = the closing's |
| Depths event log | 660 events, 30 turns → 618, 30 | fixture = DEP-10's cut; DEP-10's head (its fixes 1.2 and 1.6: the second shot's DAMAGE and two SPELL_CAST targets go) = the closing's |

Written with `python3 -m tests.server.snapshot_recorder <mode> --write` and `python3
tests/test_depths_event_log_unchanged.py --write` (`73691b108`); each written file equals its checked recording (`0
differences`). `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py`: `17
passed`.

**The corpora.** Walked at the head to `walk/`: SCP 61, 4, 45, 5, 100; Cats 2, 8; Depths 20, 35, 40; Finance 0, 12;
Pokémon 3, 6. Finance, Pokémon, Depths 40 and SCP 4 and 45 equal their committed files. SCP 61 and 5 differ in 18
and 84 paths, as SCP-8's report counts them (Honeypot Cell's text and flavor, "Not enough Funding"); every SCP seed,
100 included, equals SCP-8's own walk. Cats 2 and 8 equal CATS-10's walk. Depths 20 and 35 equal DEP-10's walk;
the committed 20 differs from DEP-10's cut walk only in the last state's 50-line log window, where PKM-7's "Walker
lost: empty deck." enters. Written with `python3 -m tests.play.walk <game> --seed … --write` (`c9606b273`;
Cats seeds 0 and 3 removed). `tests/play/test_walk_{scp,cats,depths}.py`: `47 passed`; the corpus vitest `143
passed`.

### The fork

CORE-4 is merged (`2abbc4577`) and had deleted both `DEEP_COPY_CLAUSE_WAIVED` marks and the name;
`git grep -n DEEP_COPY_CLAUSE_WAIVED -- src tests scripts .claude` prints nothing. PLAN §4.13's waiver row now says
the waiver ended in wave 6, with these readings (`a138f4bc3`). Each game's turn-8 fork test, run once alone on this
Mac under nice 10 at load 12-25 (`fork/`), passes both clauses through `tests/time_bounds.py`; at turn 8, fork per
deep copy and fork CPU ms on the reference machine:

| Game (unit that reads it) | Fork per deep copy | Reference ms |
|---|---:|---:|
| Finance (FIN-9) | 0.55 | 2.93 |
| Depths (DEP-10) | 0.62 | 2.47 |
| Minecraft (MC-9) | 0.43 | 2.22 |
| Pokémon (PKM-8) | 0.31 | 1.75 |
| Yu-Gi-Oh! (YGO-7) | 0.38 | 1.86 |
| SCP (SCP-8), and its actions' fork | 0.34, 0.37 | 1.59, 1.55 |
| Hearthstone (HS-9) | 0.53 | 2.39 |
| Magic (MTG-11): the core fixture, the served mirrors | 0.34, 0.49-0.58 | 2.09, 3.04-3.60 |
| Cats (CATS-10): round 8, a live session's fork | 0.38, 0.42 | 0.14, 0.16 |
| Clankers | 0.38 | 0.24 |

SCP's live-session fork test and Magic's served-pairing fork test pass.

### Final numbers

- **Python suite**, on the box at `a138f4bc3` (the commits after it change two client test files and this report):
  `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/_integrate <scratch>/hd/w6/_close/suite w6close`
  → `250 failed, 21225 passed, 223 skipped, 153 xfailed, 50 warnings in 5314.53s (1:28:34)`. The base (`base6`, hd-bots
  `910384974`): `249 failed, 19894 passed, 223 skipped, 156 xfailed`. The merged head before this closing
  (`05f20c138`): `332 failed, 21136 passed, 223 skipped, 153 xfailed`. The box finished, but the local `ssh` stayed
  open (as HS-9 and PKM-8 met), so I copied the three files with `rsync` and stopped my own `ssh` by its process id.
- **Against the base:** `python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml w6close.xml --deleted
  tests/ai/cats/test_legacy.py tests/test_cats_legacy_bot.py --direct <scratch>/hd/base6/base_direct.txt
  w6close_direct.txt` → `20522 base ids, 21851 after, 1380 differences` (`suite_diff.txt`):
  - 1,356 NEW: 1,355 passed (the units' 1,347 the integration listed, this closing's 7 regression tests, and the Cats
    corpus ids `[2]` and `[8]`) and 1 skipped (MTG-21's strict xfail, which MTG-12 deletes once the redeal moves
    `face_down`).
  - 5 CHANGED: 4 skipped → passed (CORE-4's two fork gates, MTG-11's two Seam Rip positions), and
    `tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists` passed → failure, the box's environment:
    rerun today at `910384974` in the box's `hd/wt/_land-refute1`, `1 failed in 1.23s`.
  - 19 MISSING: the 17 above ("Ids the units removed") and the Cats corpus ids `[0]` and `[3]`, which CATS-10's seeds
    replace with `[2]` and `[8]`.
  - The 17 direct-run files exit as at the base (`diff` prints nothing).
  - Every failure but `test_auto_repair` is a failure of `base.xml`; no failure of the base passes now.
- **Against the merged head** (`vs_merged.py`, `vs_merged.txt`): 91 ids differ. 80 failure → passed: the 82 the units
  made on purpose and the merge fault, less the two Cats corpus ids that are gone. 9 new and passed: this closing's 7
  regression tests and the Cats corpus `[2]` and `[8]`. 2 failure → gone: the Cats corpus `[0]` and `[3]`. Nothing
  passed → failure.
- **Client**, from `frontend/` at `a27d40209`, with a scratch `cacheDir` (configs that import the real ones, as
  `ci_quick.sh` writes them): `npx tsc --noEmit` exit 0, no output; `npx vitest run --minWorkers=1 --maxWorkers=2`
  `Test Files 87 passed (87)`, `Tests 991 passed (991)` (the first run, at `a138f4bc3`, failed the two Cats tests fixed
  in `a27d40209`); `tsc && vite build` into a scratch `--outDir`, `661 modules transformed`, `built in 1.54s`, exit 0.
- `python3 -c "import src.server.main"`: exit 0.
- FE-5's "`ci_quick.sh depths` cannot exit 0 until the two Depths tests settle": both pass now
  (`test_depths_log_lines`, `test_walk_depths[20]`).

### Still open for wave 6, by owner

The integration's "Breaks for others" stand as filed, less what this closing settled (the merge fault, every named
expectation, the two patches, the recordings and corpora, and the seven fixes above). From the verifiers and this
closing:

- **DEP-11:** DEP-10's threat leaves out the damage the other seat's hand can deal on its next turn's charges
  (step 5.2), beside its unplayed bar runs (3a, 3b, the floor, Regular against legacy; about 18 CPU-hours).
- **The Cats track:** The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare each copy another Mood's
  test (one better, two worse). Give the worse two an effect of their own, or cut them and refill, and look again at
  Aggressive Loafing; measure as CATS-10 did.
- **HS-12 (the Hearthstone engine):** Cabal Shadow Priest's `GAIN_CONTROL` carries no duration, and the turn manager
  never reads `_restore_controller_eot`, so its steal is permanent only by accident and Shadow Madness (unserved)
  never ends (HS-7b's writer's note, which PLAN §4.15 left for this closer to place). No player meets it: the served
  card does what it prints.
- **The swaps not made:** SCP-8's bar is not met (3a 0.853 [0.831, 0.875] for the Foundation over 1,000 held-out
  pairs against 0.95; 3b 0.535 [0.503, 0.569]), so the server still seats SCP's legacy bot; FIN-9 read Hard at 0.890
  against random-legal and 0.550 [0.500, 0.600] against Regular on tuning seeds; DEP-10's and MTG-11's bar runs are
  left to DEP-11 and MTG-12. Each report gives its numbers; this closing changed no bar and no reading.
- **The Cats board:** hovering a glossary term on a Cats face with rules text shows the term's tip and the face's
  rules tip at once (seen by `draft/cats.test.tsx` once the corpus moved to seed 2); the board unit decides whether
  that is wanted.

### Waits on the coordinator

- **The suite box's `python3`.** `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` fails on
  the box because its `_verify_fix` runs `python3 -m pytest` and the box's `/usr/bin/python3` has no pytest. It is no
  wave's code: rerun today at the base (`910384974`, the box's `hd/wt/_land-refute1`) it fails the same way (`1
  failed`), and it passes on this Mac at the base and the head. The choices: install pytest for the box's system
  `python3`, have `_verify_fix` run `sys.executable`, or keep reading it as the box's own.
- **CORE-4's calibration reading.** Its moved calibration's best-of readings did not agree within 2% at nice 10 on
  this Mac (no fast core); the paired medians agree within 1.4%. `REFERENCE_CALIBRATION_MS` is unchanged (§6 ask
  14). Whether a fast-core reading is needed is still the coordinator's call.
- **The bars that held the swaps back,** each with its report's numbers: SCP-8 (3a 0.853 [0.831, 0.875] for the
  Foundation over 1,000 held-out pairs; 3b 0.535 [0.503, 0.569]; the swap, Part C, not made), FIN-9 (tuning seeds
  only: Hard 0.890 against random-legal, 0.550 [0.500, 0.600] against Regular), DEP-10 (criterion 1 only; about 18
  CPU-hours of bar runs left for DEP-11), MTG-11 (step 11's runs left for MTG-12), HS-9 (Frierenrift 0.573 [0.510,
  0.635] against Regular). Only Cats was swapped this wave. Where these readings go in PLAN §4.13 and §5 is the
  coordinator's; this closing changed no bar and no reading.
- **Rows to place:** DEP-10's threat with DEP-11; the three Cats Moods with the next Cats unit; Cabal Shadow Priest's
  end-of-turn mark with HS-12.
- **The box's leftovers.** This closing's run left the worktree `hd/wt/w6close`, the branch `hd-suite/w6close` and
  the folder `hd/out/w6close`; the units' own are named in their reports.
- **The record handed to this seat.** The run script writes `JSON.stringify(UNITS).slice(0, 60000)` into the
  closer's prompt, which cut the units record inside YGO-7's (wave 5's closer met the same). This closer rebuilt the
  whole array from the run's journal, checked that its first 60,000 characters equal the text given, and wrote the
  whole array to `<scratch>/hd/w6/_close/units.json` (the given text is beside it in `units.given.txt`), so the later
  seats read all 21 records. The script should write the file itself, or not cut it.

### After the verifier

Written 2026-12-18 and 2026-12-19 by the wave's last seat, on `hd-w6-all` from `a80eb6553`. Wave 6 was closed on the
Mac and the suite box; the verifier and this seat ran on a Linux machine with 8 threads, not the suite box, so every
whole suite below ran there. Scratch files are under `<scratch>/w6/_close/land/`, with the notes in `notes.md`; the
verifier's are under `<scratch>/w6/_close/verify-boat/`.

**What is true now.** **Verdict: green**, at `8db82f708` on this machine: the whole suite fails 250 tests, this
machine's base's 251 less Magic's fork id, which its base run read under load, so no failure is the wave's or this
part's. Against the box's base the one more failure is `test_auto_repair`, a difference between the two bases that is
this machine's (below). The verifier held the closing with five findings, none worse than 1. Four are fixed, each
with a test that fails without the fix: the Cats introduction's example faces are legible, Stamping Destruction's
text says its Dragon is face-up, the SCP rules sheet says the person picks the cards discarded down to the hand limit,
and a person's Yu-Gi-Oh! attack writes its battle damage. The fifth, `test_auto_repair`, is this machine's, as it is
the box's, and waits on the coordinator. Two sentences of the closing are corrected above: a Yu-Gi-Oh! refusal of a
target the card does not take names the card, not the rule, and the merge fault's Stamping Destruction showed no
"face-up" in its text. The `yugioh` recording is re-recorded for the battle-damage line alone.

**The verifier's run.** At `a80eb6553`, on this machine: `250 failed, 21236 passed, 212 skipped, 153 xfailed` in
8,653 s. Against this machine's base, 1,380 differences: the closer's 1,356 NEW and 19 MISSING exactly, and 5
CHANGED (CORE-4's two fork gates and MTG-11's two Seam Rip ids skipped → passed, and Magic's
`test_a_fork_of_the_core_fixture_at_turn_8_is_cheap` failure → passed, a time bound under load, below). Its 250
failures equal the closer's box run's 250.

**The two bases.** Both are `910384974`: the box's (`base6`, 2026-12-15: `249 failed, 19894 passed, 223 skipped,
156 xfailed`) and this machine's (`base6-here`, 2026-12-18: `251 failed, 19903 passed, 212 skipped, 156 xfailed`,
4,057 s beside the verifier's suite and a ladder run). `suite_diff.py` from the box's to this machine's gives 13
differences, the coordinator's list byte for byte (`bases_diff.mine.txt`), each this machine's and not the wave's:

- `tests/test_build_yard.py`, 11 ids, skipped → passed: the box has no node and pnpm, this machine has both.
- `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`, passed → failure. `_verify_fix` runs
  `python3 -m pytest` from `PATH`, in `/app` when `/app` exists. This machine's `/usr/bin/python3` has no pytest,
  and with the venv first on `PATH` it still fails, because `/app` exists here and pytest collects nothing there
  (the verifier's probe). It fails alone at the base and at the head. The box fails it at the base today too (the
  closing above); its base file of 2026-12-15 holds it passed.
- `tests/ai/mtg/test_fork.py::test_a_fork_of_the_core_fixture_at_turn_8_is_cheap`, passed → failure in this
  machine's base run only: the fork read 1.156 times a deep copy beside two other heavy runs, and 3.91 reference ms
  against 15. Alone it passes at the base (4 of 4) and at the head (3 of 3, the verifier). It is the deep-copy clause
  read under load, so an outcome of this id is read alone before it counts.

So a head is judged here against this machine's base, and against the box's base for every id but those 13.

**The findings.**

| Finding (worst) | What became of it | Proof |
|---|---|---|
| The Cats introduction's example faces draw their names and small numbers near-white on cream (1; CATS-9's `99736d425`) | Fixed at its cause (`21c21e0bd`): a Cats face sets its ground, so it now sets its ink too, and no longer takes the dialog's light text | New `frontend/src/draft/cats.test.tsx` > "draws screen 1's faces in the board's ink, not the dialog's light text": before the fix the name read `rgb(243, 244, 246)` (1 failed), after it passes. In headless Chromium through this seat's own server, screen 1's names read `rgb(62, 44, 28)` on `rgb(255, 248, 231)` (`fe/out-cats/cats-intro-dialog.png`) |
| Yu-Gi-Oh!: "{card} can't target that." names the wrong cause for Stamping Destruction with only a face-down Dragon, and for Brain Control and Snatch Steal with a full Monster Zone; the closing's "each refusal still names the rule the card prints" is false of that template (1) | What a person meets was read first (`ygo/board_words.py`): in all three cases the server lists no target, the board sends the move with none, and the person reads "Pick a Spell or Trap; you need a Dragon." or "Pick a face-up monster your opponent controls, with room.", which name the rule. "{card} can't target that." comes only from a request that names a target itself (a bot, a test, a stale board). The real fault a person meets was the card's shown text, "If you control a Dragon:", which a face-down Dragon seems to meet: it now reads "If you control a face-up Dragon:" (`b3eccc6c8`). The closing's sentence is corrected above. The template is left as YGO-7 made it, for YGO-8, which holds `yugioh_turn.py` in wave 7: saying "Pick {what}." whenever no legal pick exists would rewrite nine expectations YGO-7 set (`ygo/probe_plugin.py` makes that change: exactly those nine fail, 82 pass), for words only a request the server never offered reads | New `tests/cards/yugioh/test_ygo14_control.py::test_a_person_with_only_a_face_down_dragon_is_told_and_shown_the_dragon_must_be_face_up` drives the board's path (`_card_picks` lists no id; the move is sent with none) and failed on the old text; the Yu-Gi-Oh! card, server-path, picks and legal-list files: `144 passed` |
| `test_auto_repair` fails here at the base and the head for two reasons; `sys.executable` alone would not fix it here (1) | This machine's, as above, and the coordinator's: the choices are below | The verifier's probe, and this seat's suite run (below) |
| The SCP rules sheet says cards over the hand limit are discarded at random, but the person picks them ("Discard down to 5"); at the base too (1) | Fixed (`853e210c4`): "At the end of your turn, you discard down to 5 cards (6 with Site-19 Command), and you pick them." The rules API asks the person (`scp_actions`' `discard` decision); only `scp.discard_to_max`, for a caller that does not ask, discards at random | `frontend/src/data/rulesSheets/scp.test.tsx` holds the new sentence and failed on the old one; the sheets' and lab's tests `63 passed` |
| A person's Yu-Gi-Oh! attack writes only "X attacks Y!", while a bot's writes its battle damage too; at the base too (1) | Fixed (`8db82f708`): the engine writes "N battle damage!" for either seat's attack. A person's attack line is the mode's, inserted where the log stood at the submit, so the damage line follows it | New `tests/test_yugioh_server_path.py::test_a_persons_attack_writes_its_battle_damage_after_its_attack_line`: with the engine change reversed the lines are only `["Blue-Eyes White Dragon attacks directly!"]` (1 failed); with it, that line then "3000 battle damage!" |

**The `yugioh` recording** is re-recorded for the last fix alone (`8db82f708`). Recorded at the fix and compared
with the fixture before it (`rec/ygo_log_check.py`): the 86 snapshots are equal outside `game_log`, and each
snapshot's log is the old one with "N battle damage!" lines added, each right after a person's attack line (the
final log gains four: 1000 on turn 6, 300 and 500 on turn 8, 1700 on turn 12). The written fixture equals that
recording (`0 differences`). `tests/server/test_client_state_snapshots.py`: `15 passed`.

**Final numbers**, at `8db82f708`, the last commit that changes a test or the source (the commit after it adds
only this part):

- **Whole suite**, on this machine (`run_suite.py`, label `w6land`, beside the client checks for its first three
  minutes and nothing heavy after): `250 failed, 21238 passed, 212 skipped, 153 xfailed` in 7,447.56 s (2:04:07).
  Against the verifier's run at `a80eb6553`, 2 differences, both NEW and passed, this part's two Python tests; the
  250 failures are the same ids.
- **Against this machine's base** (`base6-here`), 1,382 differences: 1,358 NEW (the closer's 1,356 and this part's
  two, all passed but MTG-21's strict xfail
  `tests/test_mtg_engine_rules_w6.py::test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down`), the
  closer's 19 MISSING, and 5 CHANGED: CORE-4's Depths and Finance fork gates and MTG-11's two Seam Rip ids skipped →
  passed, and Magic's fork id failure → passed (its base run's load, above). No id fails at the head that passes at
  this base.
- **Against the box's base** (`base6`), 1,393 differences: the same 1,358 NEW and 19 MISSING, and 16 CHANGED: the
  same four, and the 12 ids the two bases differ in other than Magic's fork id (11 `test_build_yard` ids skipped →
  passed, `test_auto_repair` passed → failure), each this machine's. Magic's fork id passes at that base and here.

- **Client**, from `frontend/` at `8db82f708`, with a scratch `cacheDir` and `--outDir`: `npx tsc --noEmit` exit 0,
  no output; `npx vitest run --minWorkers=1 --maxWorkers=2` `Test Files 87 passed (87)`, `Tests 992 passed (992)`
  (the closing's 991 and the Cats ink test); `npm run build` (`tsc && vite build`) `661 modules transformed`, exit 0.
  `import src.server.main`: exit 0.

**Waits on the coordinator, from this part.**

- `test_auto_repair` on any machine with `/app` or a system `python3` without pytest. The choices: have
  `_verify_fix` run `sys.executable` and take its working folder from the caller (the test passes its own), which
  fixes both machines; install pytest for the system `python3` and keep `/app` off the suite's machines; or keep
  reading the id as each machine's own, as the bases now do. The closing's `sys.executable` alone fixes the box, not
  this machine.
- The Yu-Gi-Oh! refusal template, for YGO-8, as above.
- The open items of the whole wave, one line each by track with the owner each finder suggested, are in the run's
  scratch file `<scratch>/w6/wave-6-open-items.md`, for the wave-7 plan.
