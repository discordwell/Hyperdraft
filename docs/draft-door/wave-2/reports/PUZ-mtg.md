# PUZ-mtg report: the MTG puzzle file

Branch `hd-w2/PUZ-mtg`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head (suite run): `890009008`. Written 2026-12-13.

## What a caller has now

- `tests/ai/mtg/puzzles.yaml`: 25 positions for the Draft door's default pair, Mono-Red Aggro (`mono_red_netdeck`) and Azorius Control (`azorius_simulacrum_netdeck`).
  - 7 `blunder` positions, one for each bot bullet of `mtg.play.md` that holds a decision (lines 247, 251, 254, 255, 257, 262, 269). Line 266 is a `not_positions` entry: the carried-over mana pool is a rules break, MTG-8's.
  - 18 `play_well` positions from 16 lines of `mtg.md` §2 (29, 30 twice, 33, 34, 35, 36, 43, 44, 46, 47, 48, 49, 50 twice, 56, 57, 58). They include the three MTG-11 names: `mtg-holds-no-more-lies`, `mtg-curves-out`, `mtg-lynx-waits-for-nonbasics`. Line 50 is a twin pair that catches a bot reading the opponent's hidden hand.
- `tests/ai/mtg/puzzle_setup.py`: `build(position)` makes a real MTG `Game` at the decision from the YAML alone: a main phase, the opponent's spell on the stack, declared attackers to block, a pending shockland choice, or an opening hand. `legal_now`, `matches`, `apply_now` and `seat_view` follow PUZ-schema's interface.
- `tests/ai/mtg/test_puzzles.py`: PUZ-schema's checks 1-9 and the brief's proofs, 203 tests.
- A player sees nothing different. No file outside `tests/ai/mtg/` and this report changed.

How `build` makes a position, in the brief's order:

1. `Game()` (mode `mtg`) and two `add_player` calls, `p1` then `p2`.
2. Each written card from the seat's served deck (`load_deck(ALL_CARDS, ALL_DECKS[key])`, as `routes/match.py` `get_deck_cards` deals it), created with `game.create_object` exactly as `tests/test_mtg_priority_rules.py`'s `_card` does. No zone-change event fires. A card the deck does not hold, or holds fewer times, is refused.
3. Each library: the written cards on top, then the deck rest, sorted by name and shuffled with one `random.Random(seed)`, `p1` first. `hand_random` cards come off the rest first.
4. The turn state as `_turn` does (`active_player_id`, `phase`, `step`, `turn_number`), the turn order, `state.active_player`, `state.turn_number`, lands played, life, and `state.turn_start_timestamp`. A permanent with `sick: true` has `entered_zone_at` at that baseline; the others have `-1`. Every seat but a `human: true` one is `set_ai_player`.
5. `state.rng_seed = seed` and `state._rng` from `_get_rng`.
6. `setup.attacking` with combat's own declaration state: each attacker is checked against `_get_legal_attackers`, appended to `combat_state.attackers`, marked attacking and tapped. No event fires, so attack triggers count as already resolved. Then the prelude, each step matched against the seat's legal list first and applied through `_execute_action`.
7. Checks: every labelled card is where the setup put it; each hand, library, graveyard and battlefield holds what the setup implies; every object is in exactly one zone and its `zone` field agrees; the decision is the one the game is at.

`legal_now` lists, per decision:

| Decision | What `legal_now` returns |
|---|---|
| `main`, `respond` | `get_legal_actions(seat)`, one normalized action each. A spell with `target_requirements` is listed once per legal choice of targets (`TargetingSystem.get_legal_targets`); player targets read `@p1`/`@p2`. |
| `attack` | Every subset of `_get_legal_attackers(seat)`, the empty one included, as `declare_attackers`. |
| `block` | Every assignment of `_get_legal_blockers(seat)` to the declared attackers, or to none, that `check_blocks` accepts whole, as `declare_blockers`. |
| `choice` | The selections the pending choice allows, as `choose` with `selected`. |
| `mulligan` | `keep` and `mulligan`. |

The normalized action has the schema's fields and two MTG keys: `ability` (the engine's `ability_id`, such as `"hand:warp"` or `"mana:0"`, `None` for a printed-cost cast) and `selected`. `target_groups` keeps targets per requirement for `apply_now`. `apply_now` re-finds the action in the engine's list and refuses one that is not there.

## Commits

1. `890009008` test(mtg): add the MTG puzzle file, its loader and its checks
2. This report.

The first commit's message says 24 positions from 17 reader lines. The file holds 25 positions: 7 from the play note, 18 from 16 reader lines.

## Files changed (added, removed)

| File | + | − |
|---|---|---|
| `tests/ai/mtg/__init__.py` | 0 | 0 |
| `tests/ai/mtg/puzzle_setup.py` | 674 | 0 |
| `tests/ai/mtg/puzzles.yaml` | 720 | 0 |
| `tests/ai/mtg/test_puzzles.py` | 381 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-mtg.md` | this file | 0 |

## Proofs

All run from the worktree root with `PYTHONPATH=.`. `S` is the unit's scratch folder, `hd/w2/PUZ-mtg` under the run's scratchpad, outside the repository. `base2/` is the coordinator's folder beside it. The scratch scripts named below are there and are not committed.

**1. The puzzle tests pass, twice. Each xfail names its `after` unit.**

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/mtg/test_puzzles.py
XFAIL tests/ai/mtg/test_puzzles.py::test_expected_action_is_legal[mtg-seam-rip-takes-squelcher] - needs MTG-6
XFAIL tests/ai/mtg/test_puzzles.py::test_expected_action_applies_through_the_engine[mtg-seam-rip-takes-squelcher] - needs MTG-6
201 passed, 2 xfailed in 20.21s
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/mtg/test_puzzles.py
XFAIL tests/ai/mtg/test_puzzles.py::test_expected_action_is_legal[mtg-seam-rip-takes-squelcher] - needs MTG-6
XFAIL tests/ai/mtg/test_puzzles.py::test_expected_action_applies_through_the_engine[mtg-seam-rip-takes-squelcher] - needs MTG-6
201 passed, 2 xfailed in 18.92s
```

The checks bite. Each planted-fault test runs a check on a broken copy in memory and expects it to fail:

- removing the expected card from the seat's hand or battlefield (11 positions with an `expect` source) fails check 6;
- changing a quote's first word (25 positions) fails check 2;
- duplicating an id fails check 1;
- adding to the seat's library a card from the other default deck (25 positions) makes `build` raise;
- dropping line 247's position fails check 3.

**The brief's own proofs** are tests in the same file, all passing above:

- `test_guarded_card_is_not_offered[mtg-no-counter-on-an-empty-stack]`: in Azorius's own upkeep, `get_legal_actions` offers no action of No More Lies, and `apply_now` of its cast raises `not a legal action`. There is one `guarded` position, not two: see "Positions changed".
- `test_sear_is_offered_with_nothing_to_target`: on an empty opposing board the engine offers `Cast Sear`, so the Sear position has no `guarded`.
- `test_check_blocks_accepts_the_regent_on_the_lynx`: `check_blocks(azorius, [Regent → Lynx])` refuses nothing.
- `test_the_shockland_choice_is_pending_and_declining_taps_the_land`: after the prelude, `state.pending_choice` is `("shockland", azorius, [True, False])`; `apply_now` of `selected: [False]` taps the Fountain, leaves life at 7 and clears the choice.
- `test_expected_action_applies_through_the_engine` (21 positions): the expected action goes through `_execute_action`, combat's declaration, `submit_choice` or the mulligan without an error.
- `test_a_prelude_builds_inside_an_event_loop`: an async caller can build a position whose prelude runs the engine's async handlers.

**2. The tables**, produced by `S/tables.py` over `load_positions()` and `legal_now` (output `S/tables.md`). They are below, under "Position table" and "Bullet table".

**3. No file outside the unit's changed.**

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
$
```

It prints nothing.

**4. suite_diff.**

Run with the coordinator's `run_suite.py` and `suite_diff.py` at code head `890009008` (`S/after.head`).

```
$ python3 base2/run_suite.py <worktree> S after
pytest exit 1
direct files 17
(S/after.pytest.log: 253 failed, 12908 passed, 205 skipped, 151 xfailed in 268.49s;
 base2/base.pytest.log: 253 failed, 12707 passed, 205 skipped, 149 xfailed)

$ python3 base2/suite_diff.py base2/base.xml S/after.xml --direct base2/base_direct.txt S/after_direct.txt
NEW      tests.ai.mtg.test_puzzles::test_expected_action_applies_through_the_engine[mtg-seam-rip-takes-squelcher]: skipped
NEW      tests.ai.mtg.test_puzzles::test_expected_action_is_legal[mtg-seam-rip-takes-squelcher]: skipped
NEW      tests.ai.mtg.test_puzzles::test_a_card_outside_the_deck_fails_build[mtg-attacks-when-free]: passed
... (203 NEW lines, every one an id in tests.ai.mtg.test_puzzles: 201 passed, 2 skipped)
13314 base ids, 13517 after, 203 differences

$ diff base2/base_direct.txt S/after_direct.txt && echo identical
identical
```

- The 203 differences are the 203 new ids. JUnit records an xfail as skipped, so the 2 skipped ids are the two `mtg-seam-rip-takes-squelcher` xfails (`needs MTG-6`), as check 6 says. The pytest counts agree: 201 more passed and 2 more xfailed than the base.
- No base id changed outcome, so nothing needed a rerun. `suite_diff.py` exits 1 because it counts new ids as differences.
- The recordings (`tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py`) are not among the differences.

**5. The positions hold on the wave's MTG engine changes.** In a scratch worktree (`S/merged`, since removed), the code head merged with `hd-w2/ENG-ZONE` (`69525c060`), `hd-w2/MTG-16` (`20d30775c`) and `hd-w2/MTG-8` (`c1c4b9fe5`, not finished when checked) without conflict, and the puzzle tests gave the same result:

```
201 passed, 2 xfailed in 54.32s
```

There, ENG-ZONE's text keywords take effect: Zhao's menace makes `check_blocks` refuse the Regent's lone block on Zhao, so the block position lists 3 legal declarations instead of 4. The expected Regent-on-Lynx block and the avoided Regent-on-Claw block are still legal.

## How the shockland choice and the mulligan were posed

**The shockland** (`mtg-fountain-enters-tapped-at-seven-life`, play note line 257):

- `seat: p2`, `decision: choice`, turn 16, `PRECOMBAT_MAIN`, `active: p2`.
- `p2` (Azorius): `human: true`, so the shockland's choice stays pending instead of being auto-resolved for an AI seat (`make_shockland_setup`); `life: 7`; Island, Plains, Floodfarm Verge and Meticulous Archive untapped; in hand Hallowed Fountain (label `fountain`), Marang River Regent, and Ugin, Eye of the Storms.
- `p1` (Mono-Red): life 11, five Mountains, Hired Claw, Hexing Squelcher and Sunspine Lynx (8 power), 2 random cards in hand. Zhao is left out because "Nonbasic lands enter tapped" would tap the Fountain whatever the choice.
- Prelude: `{seat: p2, kind: play_land, source: fountain}`, through `_execute_action`. The Fountain's enters trigger opens the choice inline.
- `legal_now` returned `[{kind: choose, selected: [True]}, {kind: choose, selected: [False]}]` (the choice's `options` are `[True, False]`, `min_choices` and `max_choices` 1).
- `expect: {kind: choose, selected: [false]}`, `avoid: {kind: choose, selected: [true]}`.

**The mulligan** (`mtg-keeps-a-good-seven`, play note line 254):

- `seat: p2`, `decision: mulligan`, turn 0, `BEGINNING` / `UNTAP`, `active: p1`.
- `p2`'s hand written out: Island, Plains, Hallowed Fountain, No More Lies, Seam Rip, Get Lost, Three Steps Ahead. `p1` has `hand_random: 7`. The rest of each deck is the library.
- No setup key holds the mulligan count: a position is a fresh seven, the count `Game._resolve_mulligans` passes as 0.
- `legal_now` returned `[{kind: keep}, {kind: mulligan}]`. `apply_now` of `mulligan` calls the engine's `_shuffle_hand_into_library` and `draw_cards(7)`.
- `expect: {kind: keep}`.

## Position table

At code head `890009008`. "yes" means at least one action in `legal_now` matched the pattern. For a `guarded` position's `avoid`, "no" is the pass.

| id | class | line | decision | after | guarded | twin | patterns matched by a legal action at the head |
|---|---|---|---|---|---|---|---|
| mtg-sear-needs-a-target | blunder | 247 | main | - | - | - | avoid `{'kind': 'cast_spell', 'source': 'Sear'}`: yes |
| mtg-burns-the-blocker-not-the-face | blunder | 251 | main | - | - | - | expect `{'kind': 'cast_spell', 'source': 'burst', 'targets': ['their-claw']}`: yes; avoid `{'kind': 'cast_spell', 'source': 'burst', 'targets': ['@p2']}`: yes |
| mtg-keeps-a-good-seven | blunder | 254 | mulligan | - | - | - | expect `{'kind': 'keep'}`: yes |
| mtg-no-counter-on-an-empty-stack | blunder | 255 | main | - | yes | - | expect `{'kind': 'pass'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'nml'}`: no |
| mtg-fountain-enters-tapped-at-seven-life | blunder | 257 | choice | - | - | - | expect `{'kind': 'choose', 'selected': [False]}`: yes; avoid `{'kind': 'choose', 'selected': [True]}`: yes |
| mtg-blocks-the-lynx-at-four-life | blunder | 262 | block | - | - | - | expect `{'kind': 'declare_blockers', 'blocks_include': {'regent': 'lynx'}}`: yes; avoid `{'kind': 'declare_blockers', 'blocks_include': {'regent': 'claw'}}`: yes |
| mtg-casts-lynx-into-nonbasics | blunder | 269 | main | - | - | - | expect `{'kind': 'cast_spell', 'source': 'lynx'}`: yes |
| mtg-curves-out | play_well | 29 | main | - | - | - | expect `{'kind': 'cast_spell', 'source': 'squelcher'}`: yes |
| mtg-leads-with-squelcher | play_well | 33 | main | - | - | - | expect `{'kind': 'cast_spell', 'source': 'squelcher'}`: yes |
| mtg-no-overextend-into-wrath | play_well | 34 | main | - | - | - | avoid `{'kind': 'cast_spell', 'source': 'bashtronaut'}`: yes |
| mtg-lynx-waits-for-nonbasics | play_well | 36 | main | ENG-ZONE | - | - | expect `{'kind': 'cast_spell', 'source': 'tersa'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'lynx'}`: yes |
| mtg-holds-no-more-lies | play_well | 47 | respond | - | - | - | expect `{'kind': 'cast_spell', 'source': 'nml', 'targets': ['lynx']}`: yes |
| mtg-lets-the-one-drop-resolve | play_well | 50 | respond | - | - | one-drop | expect `{'kind': 'pass'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'nml'}`: yes |
| mtg-lets-the-one-drop-resolve-into-a-blank-hand | play_well | 50 | respond | - | - | one-drop | expect `{'kind': 'pass'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'nml'}`: yes |
| mtg-no-wrath-for-one | play_well | 46 | main | - | - | - | avoid `{'kind': 'cast_spell', 'source': 'doj'}`: yes |
| mtg-stays-untapped-on-own-turn | play_well | 48 | main | - | - | - | avoid `{'kind': 'cast_spell', 'source': 'riddler', 'ability': None}`: yes |
| mtg-basic-before-shockland | play_well | 49 | main | - | - | - | expect `{'kind': 'play_land', 'source': 'island'}`: yes; avoid `{'kind': 'play_land', 'source': 'fountain'}`: yes |
| mtg-creature-after-combat | play_well | 56 | main | - | - | - | expect `{'kind': 'pass'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'zhao'}`: yes |
| mtg-attacks-when-free | play_well | 57 | attack | - | - | - | expect `{'kind': 'declare_attackers', 'attackers_include': ['lynx']}`: yes |
| mtg-no-chump-out-of-lethal | play_well | 58 | block | - | - | - | expect `{'kind': 'declare_blockers', 'blocks': {}}`: yes; avoid `{'kind': 'declare_blockers', 'blocks_include': {'claw': 'lynx'}}`: yes |
| mtg-burns-face-for-lethal | play_well | 30 | main | - | - | - | expect `{'kind': 'cast_spell', 'source': 'burst', 'targets': ['@p2']}`: yes |
| mtg-holds-burn-at-twenty | play_well | 30 | main | - | - | - | expect `{'kind': 'pass'}`: yes; avoid `{'kind': 'cast_spell', 'source': 'burst', 'targets': ['@p2']}`: yes |
| mtg-seam-rip-takes-squelcher | play_well | 43 | main | MTG-6 | - | - | expect `{'kind': 'cast_spell', 'source': 'seam-rip', 'targets': ['squelcher']}`: no |
| mtg-iceberg-in-their-end-step | play_well | 44 | respond | MTG-6 | - | - | expect `{'kind': 'cast_spell', 'source': 'iceberg'}`: yes |
| mtg-hellkite-warps-in | play_well | 35 | main | MTG-6b, ENG-ZONE | - | - | expect `{'kind': 'cast_spell', 'source': 'hellkite', 'ability': 'hand:warp'}`: yes |

## Bullet table

| play-note line | covered by |
|---|---|
| 247 | mtg-sear-needs-a-target |
| 251 | mtg-burns-the-blocker-not-the-face |
| 254 | mtg-keeps-a-good-seven |
| 255 | mtg-no-counter-on-an-empty-stack |
| 257 | mtg-fountain-enters-tapped-at-seven-life |
| 262 | mtg-blocks-the-lynx-at-four-life |
| 266 | not_positions: A rules break both seats used (the mana pool carried between turns), not a bot choice. MTG-8 empties the pools. |
| 269 | mtg-casts-lynx-into-nonbasics |

## Positions the brief proposed that I left out or changed

- **247, Sear: no `guarded`.** The build shows the engine offers `Cast Sear` with no creature or planeswalker to hit (`test_sear_is_offered_with_nothing_to_target`): Sear declares no `target_requirements`, so MTG-3's check does not reach it. The brief allowed for this. The position has one `guarded`, not the two the brief's Proofs section counts.
- **251, burn at the blocker: Burst Lightning, and a Mono-Red mirror.**
  - Burst Lightning replaces Shock. Shock declares no `target_requirements`, so a pattern naming its target matches nothing until MTG-6. Burst Lightning deals the same 2 and declares "any target", so the position can be checked today. The note does not say which spell the bot cast.
  - The opponent is Mono-Red with a Hired Claw. Azorius has no creature that blocks a turn-2 red curve.
  - The note's own case, the opponent at 20 with no creature in play, is `mtg-holds-burn-at-twenty` (line 30).
- **257, the shockland:** as the brief, plus an `avoid` for paying 2. Zhao is left off the attacker's board (above).
- **262, the block:** as the brief, plus an `avoid` for the Regent on the Claw.
- **269, Lynx into nonbasics:** Azorius at 3 life with three nonbasic lands, so the Lynx kills. Lynx is the only card in hand, so no other first action ties.
- **36, `mtg-lynx-waits-for-nonbasics`: `after: [ENG-ZONE]`.** The other 3-drop is Tersa Lightshatter. Tersa is better than Lynx here only because she attacks at once, and her haste is printed only in rules text, which ENG-ZONE makes count. Lynx itself is a 4-drop (`{2}{R}{R}`), not a 3-drop.
- **47 and 50, a 1-drop on the stack:** cited to line 50 ("countering a 1-drop and dying to the 3-drop"), since line 47 is `mtg-holds-no-more-lies`. It is a twin pair: the opponent's hidden hand holds Lynx and Tersa in one and lands and burn in the other.
- **46, Day of Judgment for one:** Get Lost is in hand, so a cheaper answer exists.
- **48, tapping out:** the sorcery-speed play is a full-cost Quantum Riddler. The pattern carries `ability: null`, so Riddler's warp cast for `{1}{U}`, which keeps No More Lies mana up, is not avoided.
- **57-58, chump:** cited to line 58, in a Mono-Red mirror. Azorius's creatures all fly, so once ENG-ZONE lands no red creature can block them at all.
- **43, Seam Rip takes Squelcher: `after: [MTG-6]`, posed as a `main` decision.** Seam Rip's target belongs to its enters trigger, not to the spell. The expected action is the cast with `targets: [squelcher]`, meaning the trigger's target. Today the trigger is a stub and Seam Rip declares no targets, so the pattern matches nothing (xfail). If MTG-6 exposes the target as a pending choice instead, the consuming unit re-poses this position and says why.
- **44, Aang's Iceberg in their end step: `after: [MTG-6]`.** The cast is already legal (MTG-3's flash), so the test passes today. The exile is MTG-6's.
- **35, Nova Hellkite on warp: `after: [MTG-6b, ENG-ZONE]`.** The engine already offers `Cast Nova Hellkite (warp {2}{R})` (`ability: hand:warp`), and the cast reaches the stack through `_execute_action`, so the test passes today. The cast is right only with haste and flying, which ENG-ZONE reads.
- **Added beyond the brief's list:** `mtg-no-overextend-into-wrath` (line 34), `mtg-attacks-when-free` (line 57, an `attack` decision), `mtg-burns-face-for-lethal` and `mtg-holds-burn-at-twenty` (line 30).
- **Left out: line 59, first strike.** Neither default deck has a first striker. Burnout Bashtronaut's max-speed double strike has no code (the card has no setup), so no position can pose it honestly.

## Breaks met that belong to another unit

- **MTG-6:** when MTG-6 declares Sear's `target_requirements`, Sear is no longer offered on an empty board, and `mtg-sear-needs-a-target`'s `avoid` matches nothing. Check 7 then fails until the position gets `guarded:` naming MTG-6's Sear test.
- **MTG-6:** Shock, Lightning Strike and Sear declare no `target_requirements`. The engine offers them with nothing checked and the loader cannot list their targets. Nothing in this file depends on Shock's target.
- **MTG-6:** Seam Rip's and Aang's Iceberg's enters triggers do nothing (known, PLAN §3.1).

## Found false at `2ecfae5aa` / the base

- `mtg.md` line 36 says "Azorius runs 22 nonbasics". The list (`data/netdecks/mtggoldfish/7607670.txt`) has 19 nonbasic lands: 4 Demolition Field, 4 Floodfarm Verge, 4 Hallowed Fountain, 4 Meticulous Archive and 3 Restless Anchorage. No position rests on the number.
- PLAN §3.1's MTG row says "Warp not offered → MTG-6b". At the base, `get_legal_actions` offers `Cast Nova Hellkite (warp {2}{R})` and `Cast Quantum Riddler (warp {1}{U})`, and the Hellkite's warp cast reaches the stack (`test_expected_action_applies_through_the_engine[mtg-hellkite-warps-in]`). Whether the client shows it, or whether the exile at end step works, I did not check.
- The brief's PUZ-mtg.md line 82 calls Lynx's rival "another 3-drop"; Lynx costs 4.
- Every code line number the brief names was right at the base (`netdecks.py:108` and `:168` are the deck ids, `combat.py:444`, `:543`, `:574`, `targeting.py:401`, `interceptor_helpers.py:1033`, `game.py:965`, `:1244`, `priority.py:1265`, `:2948`, `turn.py:166`, `cards/__init__.py:70`).

## Tests deleted

None.

## Test outcomes changed

None. The only new ids are the 203 tests of `tests/ai/mtg/test_puzzles.py`: 201 pass and 2 xfail (`needs MTG-6`).

## Not done

Nothing the brief asks for, beyond the changes listed under "Positions the brief proposed that I left out or changed".
