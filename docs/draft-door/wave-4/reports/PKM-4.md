# PKM-4 report: the person makes every Pokémon choice, the bot answers the same choices, Tools play, and Rare Candy reads the evolution line

Branch `hd-w4/PKM-4`, base `360f486bf9d7b959676b83b138be66c6ae843623` (code as `hd-bots` `aeefe21f6`), code head `750933d0c7ab3f854f3971d5cfc15a39e2edb319` after round 2 (this report is the commit after it). Every number below is measured at that code head unless it names another commit. Scratch files named below are in the run's scratch folder under `hd/w4/PKM-4/`.

## What a player or a caller sees now

| Who | Base (measured at step 0, `step0_probe.txt`) | Head (measured, `head_probe.txt` and the tests named) |
|---|---|---|
| A person starts a match | The first Basic in hand order is the Active and every other Basic goes to the Bench | Asked "Choose your Active Pokémon." over their Basics, then "Choose Pokémon for your Bench." (none to five). No Basic of either seat moves before the person answers. One Basic is placed without asking. An Ultra seat, the Codex referee and a test with no handler open as before |
| A person's Active is knocked out | The engine promotes the Benched Pokémon with the most Energy and HP (probe 4: Lapras, no choice) | The Active Spot stays empty and "Choose your new Active Pokémon." is open, also on the bot's turn (the End Turn request returns within 1 s with the choice). One Benched Pokémon is promoted without asking |
| Nest Ball | The card benches the highest-HP Basic (probe 2: Lapras) | A `nest_ball` choice: one Basic per name in deck order, or none |
| Ultra Ball | The card discards and searches by its own scores (probe 3: Potion and Switch discarded, Blastoise ex found) | "Discard 2 cards." over the rest of the hand (not asked with exactly two), then a search: one Pokémon per name, or none |
| Rare Candy | The card evolves the pair it scores best | A `rare_candy` choice: "Squirtle → Blastoise ex", "Charmander → Charizard ex". One pair evolves without asking |
| Rare Candy with no Wartortle anywhere | Refused: "Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand."; not listed (probe 1) | Listed as "Play Item Rare Candy" and played: Squirtle becomes Blastoise ex |
| Super Rod | The first three Pokémon or Energy in discard order (probe 5: Blastoise ex left behind) | A `super_rod` choice of none to three over the discard's Pokémon and Energy |
| A Tool | `PKM_PLAY_CARD` answers "Unknown card type for PKM_PLAY_CARD"; the client never offers it | Played from the hand; "Choose a Pokémon to hold Choice Belt." among the seat's Pokémon without a Tool (one holder is not asked) |
| Switch, Boss's Orders, Potion | Asked, options described "HP 80/80 · 0 Energy · Type R"; the engine asked for the next move with the choice still open | Asked through the same helper; options `{id, index, label}`; the engine waits on the answer; a choice with one possible answer is not asked |
| The bot | The cards and the engine called `choose_promote`, `choose_boss_target`, `choose_potion_target`, `choose_nest_ball_target`, `choose_setup_active` | Every choice reaches `make_choice`, which routes it by kind to the same chooser. Its seeded games are identical until step 7 |
| An Ultra seat | `"selected":[0]` refused: `(False, 'Invalid choice: 0')` (probe 8) | `validate_selection([0])` → `(True, '')`; the prompt says what an answer is |
| The Codex referee | A Switch choice stayed open for the rest of the game | Every open choice is answered with the card's own pick and recorded in the entry's `choices` |
| A game that ends on a knockout | The loser's Bench was still promoted | No promotion is made or owed once the knockout decides the game |

## Commits, in order

1. `e32039280fa7cc97b735db4a3fd8823ae230ea0a`: step 2. `pokemon_choices.py`, `make_choice` routing, Switch, Boss's Orders and Potion through `open_choice`; three `_choose_ai_*` deleted.
2. `46beb66b3ee1cea34735b8f6598285f929fb6afb`: step 3. `_await_human_choices`, `get_human_choice`, Tools as `PKM_PLAY_ITEM`, the `tool_holder` choice.
3. `10a5a3e04a33c12b6e3ebaebc62870b7570437be`: step 4. Nest Ball, Ultra Ball, Rare Candy and Super Rod; `_choose_ai_nest_ball_target` deleted.
4. `c99d6053926b86bc06056b3ad5bcb1e9358bf6aa`: step 5. The opening and the promotion; `_choose_promotion` and `_auto_place_basics` replaced; `PokemonSeatBots` trimmed; the two shared test helpers.
5. `f72e6f91b527cbdd9b31774cc441bd0bf78b86fb`: step 6. The Codex referee answers open choices.
6. `11ac7f2ec793f13bd07c1f66f85af3ab700bc46f`: step 7. No promotion once the game is over.
7. `e9bb8f1782f58b1beb0da52de2cd8cf5e55a6d38`: step 8. Rare Candy's pair from the evolution lines.
8. `0088cecc8d93b1e3a8f918fb176f096487c59620`: step 9. The modal, the board's card list, `canPlayCard`, the Ultra prompt.
9. `49d810f08f8207fa071d6c496213c814f780577c`: step 10. The puzzle loader's docstrings.
10. `291193a994b36eb093866462e79ee30680996547`: step 9's test. The not-"Cancel" check read `queryByText`, which throws on two matches at the base; it now reads every match, so it fails at the base on its own assertion.
11. `202791808c9387296626e035668a9bdfd97485ae`: step 6's fix. With Beyond Ravnica decks the referee's `answer_open_choices` raised on a choice with plain option strings and a single heuristic pick (6 of 30 seeded guild games, 150 actions each: `string indices must be integers`, `'int' object is not iterable`). `chosen_ids` reads a plain option as its id, `default_answer` wraps a single pick, and another set's answer is recorded as given; a choice the referee cannot answer stays open, as at the base. The 30 games then raise nothing. Round 2 replaced its test (commit 13).
12. `84980b7c148f6c905fb65c4ad072ee27e48697ef`: this report, round 1.
13. `607cf42e5c0fca6947a14c132a722580a82a93aa`: round 2, finding 1. The referee's Beyond Ravnica test plays Tezzy's Test through `apply_action_id`, so the file collects at the base.
14. `fa6f66c7e758166e2cf3c89351428f3cbf4a4f3c`: round 2, finding 3. The empty-Bench promotion marker that no game reaches is deleted.
15. `750933d0c7ab3f854f3971d5cfc15a39e2edb319`: round 2, finding 4. The turn keeps the events of a promotion owed behind a person's choice; one new test.
16. This report, round 2.

Each step's tests went in with the step that makes them pass (the bot-chooser test's cases grew from Switch, Boss's Orders and Potion at step 2 to all six at step 5).

## Files changed (base to code head)

| File | + | − |
|---|---|---|
| `src/engine/pokemon_choices.py` (new) | 132 | 0 |
| `src/engine/pokemon_turn.py` | 128 | 54 |
| `src/engine/pokemon_combat.py` | 83 | 74 |
| `src/cards/pokemon/sv_starter.py` | 251 | 455 |
| `src/ai/pokemon/adapter.py` (`make_choice` only) | 28 | 11 |
| `src/server/modes/pkm.py` | 57 | 20 |
| `scripts/play/pokemon_codex_match.py` | 47 | 0 |
| `frontend/src/components/game/PKMChoiceModal.tsx` | 13 | 11 |
| `frontend/src/components/game/PKMChoiceModal.test.tsx` (new) | 187 | 0 |
| `frontend/src/components/game/PKMGameBoard.tsx` | 1 | 0 |
| `frontend/src/hooks/usePokemonGame.ts` | 3 | 2 |
| `frontend/src/hooks/usePokemonGame.test.ts` | 15 | 1 |
| `prompts/ultra_ai/pokemon.md` (the pending choice flow only) | 7 | 2 |
| `tests/ai/pokemon/puzzle_setup.py` (three docstrings) | 11 | 9 |
| `tests/server/test_mode_loop.py` (`wait_for_human_turn` only) | 9 | 1 |
| `tests/server/test_action_result.py` (`_reporting_session` only) | 10 | 1 |
| `tests/test_pokemon_apply.py` (`:254`) | 2 | 1 |
| `tests/test_pokemon_legality.py` (`:238`, a comment) | 1 | 1 |
| `tests/test_pokemon_codex_playtest.py` (two new tests) | 64 | 1 |
| `tests/test_pokemon_choices.py` (new) | 623 | 0 |
| `tests/test_pokemon_choices_server.py` (new) | 427 | 0 |
| `tests/test_pokemon_choice_api.py` (new) | 119 | 0 |

`sv_starter.py` shrinks by 204 lines; its card definitions from `# FIRE POKEMON` on are byte-identical to the base's (checked with `diff`).

## The data shape as built

```python
class PokemonChoice(str, Enum):  # callback_data["pkm_choice"]
    OPENING_ACTIVE, OPENING_BENCH, PROMOTE, SWITCH, BOSS_ORDERS, POTION, NEST_BALL,
    ULTRA_BALL_DISCARD, ULTRA_BALL_SEARCH, RARE_CANDY, SUPER_ROD, TOOL_HOLDER

def open_choice(state, kind, player_id, prompt, options: list[tuple[str, str]], *,
                pick: tuple[int, int], default: list[str],
                resolve: Callable[[list[str], GameState], list[Event]],
                source: str | None = None) -> list[Event]
def chosen_ids(choice, selected) -> list[str]   # dict by "id", int by index, str as it is
def default_answer(choice) -> list[str]         # heuristic_pick (a single pick wrapped); else the first min_choices option ids
def choice_kind(choice) -> PokemonChoice | None
```

`open_choice` as the brief writes it, with four additions, each marked here:

- **`source`** (added): the card's name for a card's choice ("Switch", "Nest Ball", "Choice Belt"); omitted, the kind's value ("promote", "opening_active"). The brief gives the rule but no parameter for it.
- **One possible answer resolves in the default's order** (added): every option is the answer, ordered as the default orders them. Ultra Ball with exactly two other cards discards them in the card's score order, as the base did; without this the discard pile's order changed in 3 of 40 seeded games (ultra 18, hard 2 and 14) at step 4.
- **Each option once** (added): `callback_data["validator"]` refuses an answer that names an option twice (`[ "a", 0 ]`), with "Choose each option once.", so a two-card discard cannot be paid with one card.
- `choice_type` is `"target"` for a pick of at most one and `"pkm_select"` otherwise, as written.

| Kind | Options, in order | Pick | Default | Bot's chooser | Built otherwise? |
|---|---|---|---|---|---|
| `opening_active` | Basics in hand, hand order | 1 | the first | `choose_setup_active(pid, state, ids)` | no |
| `opening_bench` | the other Basics, hand order | 0 to min(5, n) | the first min(5, n) | none | no; opened from `opening_active`'s resolve |
| `promote` | the Bench, bench order | 1 | most Energy × 10 + HP | `choose_promote(pid, state)` | **yes**: a Benched Pokémon knocked out in the same check is not offered (in SV no attack damages the Bench, so no SV game meets it) |
| `switch` | your Bench | 1 | HP / 10 + 5 per Energy | `choose_promote(pid, state)` | no |
| `boss_orders` | the opponent's Bench | 1 | least HP left | `choose_boss_target(pid, state, ids)` | no |
| `potion` | your damaged Pokémon, zone order | 1 | most damage counters | `choose_potion_target(pid, state, ids)` | no |
| `nest_ball` | Basics in the deck, one per name | 0 to 1 | HP, +50 when its evolution is in hand | `choose_nest_ball_target(pid, state, ids)` | no |
| `ultra_ball_discard` | the other cards in hand, hand order | 2 | the two lowest scores | none | no |
| `ultra_ball_search` | Pokémon in the deck, one per name | 0 to 1 | today's best (a Basic while the Bench is empty), or none | none | no |
| `rare_candy` | each pair, "Squirtle → Blastoise ex" | 1 | the strongest Stage 2 | none | **yes**: one option per Basic and Stage 2 name (two Blastoise ex in hand make one option, not two identical rows), and a Basic whose name repeats is labelled "(Active)" or "(Bench N)" |
| `super_rod` | Pokémon and Energy in the discard | 0 to min(3, n) | the first min(3, n) | none | no |
| `tool_holder` | your Pokémon without a Tool, Active first | 1 | `choose_tool_holder(pid, state)` | none | no |

The promotion rule as built: `check_knockouts` finds every knocked-out Pokémon, sorts a bot seat's first (stable), and handles each still in play. `handle_knockout` opens `promote` when no choice is open; otherwise the seat waits in `combat_manager.promotions_owed`. A promotion's resolve opens the next owed one when no choice is open (a person's answer); **added**: `_await_human_choices` and the referee's `answer_open_choices` also open an owed promotion whenever no choice is open, so a promotion owed while a Trainer's choice was open is not lost, and both keep the events of one that resolves at once (a bot's, or one with a single Benched Pokémon). A knockout that decides the game (the last Prize taken, or no Pokémon left in play) promotes no one.

## Proofs

**Step 0, at the base** (`step0_*.txt`). Every break reproduced as the brief lists (probe 1 to 8 in `step0_probe.txt`). Set A `317 passed, 8 xfailed`; Set B `148 passed, 7 xfailed`; puzzles `107 passed, 1 xfailed` (`pokemon-promote-one-prize`, "needs PKM-4"); `ci_quick --base 360f486bf… pokemon`: `400 passed, 15 xfailed … ci_quick: pokemon passed.`; ruff F over the files to edit: `All checks passed!`; `pokemon.base.json` equals `load_fixture("pokemon")` (42 snapshots, 0 differing).

**1 and 2. Engine, bot and server regression tests.** Base run: `git diff 360f486bf..HEAD -- <the seven source files> | git apply -R`, then `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider --tb=line tests/test_pokemon_choices.py tests/test_pokemon_choices_server.py tests/test_pokemon_codex_playtest.py`, then `git checkout -- <files>` (status clean after). Base: `34 failed, 14 passed in 5.02s`, and each of the 34 failure lines is an assertion of the test's own (`r2/base_run_py_final.txt`). Head, the same files plus `test_pokemon_choice_api.py`: `58 passed in 2.21s` and `58 passed in 2.15s`. (Round 1 reported `32 failed, 14 passed`, measured at `291193a99`; at `202791808` the referee file stopped collecting at the base, which round 2 fixed.)

| Test (`tests/test_pokemon_choices.py`) | Base | Head |
|---|---|---|
| `test_the_person_chooses_the_opening_active_then_the_bench` | `:158 ['Growlithe'] == ['Pidgey']` | passed |
| `test_a_seat_with_no_handler_opens_as_before` | passed (as its docstring says) | passed |
| `test_the_person_promotes_after_a_knockout` | `:195` Active Spot not empty | passed |
| `test_a_bots_promotion_is_answered_before_the_persons_opens` | `:236` the person's Active promoted by the engine | passed |
| `test_two_people_promote_one_after_the_other` | `:257` | passed |
| `test_a_promotion_owed_behind_a_persons_choice_keeps_its_events` (round 2) | `:305` Squirtle still Active: the Switch choice is never answered | passed |
| `test_no_promotion_once_the_last_prize_is_taken` | `:286` Lapras promoted | passed |
| `test_nest_ball_asks_for_one_basic_by_name_or_none[pidgey, none]` | `:312` Lapras benched | passed |
| `test_ultra_ball_asks_the_two_discards_then_the_search` | `:342` the hand lost Potion and Switch | passed |
| `test_ultra_ball_with_two_other_cards_asks_only_the_search` | `:380` no search open | passed |
| `test_rare_candy_asks_which_pair` | `:399` Squirtle already Blastoise ex | passed |
| `test_super_rod_picks_up_to_three_from_the_discard` | `:421` three cards moved | passed |
| `test_a_tool_asks_for_its_holder[two_pokemon]` | `:448` the Active holds the Belt | passed |
| `test_a_tool_asks_for_its_holder[one_pokemon]` | passed (attached without asking at the base too) | passed |
| `test_rare_candy_reads_the_evolution_line_with_no_stage_1_left` | `:476 'Squirtle' == 'Blastoise ex'` | passed |
| `test_the_bot_answers_each_choice_through_its_chooser[boss_orders, potion, switch × its_pick, none]` | passed (as its docstring says) | passed |
| `…[nest_ball, promote, opening × its_pick, none]` | `make_choice` never called (`:578`, `:583`) | passed |

| Test (`tests/test_pokemon_choices_server.py`) | Base | Head |
|---|---|---|
| `test_the_person_chooses_the_opening_active` (seed 8) | `:158` the engine never waits on a choice | passed |
| `test_a_client_that_loads_late_sees_the_opening_choice` | `:191` `GET /state` has no choice | passed |
| `test_the_person_answers_the_cards_choice_and_plays_on[nest_ball, ultra_ball, rare_candy, super_rod]` | `:313` no choice in the human's state | passed |
| `…[switch, boss_orders, potion]` | `:314` the choice is in the state, but the engine asks for a move (no choice future) | passed |
| `…[tool]` | `:308 (False, 'Unknown card type for PKM_PLAY_CARD') == (True, '')` | passed |
| `test_an_index_answers_a_choice` | `:337` `[1]` refused, Active unchanged | passed |
| `test_the_person_promotes_when_the_bots_attack_knocks_out_their_active` | `:372` the engine promoted | passed |
| `test_the_bots_own_promotion_reaches_no_person` | passed (as its docstring says) | passed |

Each card test also checks that the play answers `(True, "")` within 1 s, that until the answer the session's choice future is open and its action future is not, and that the human is asked for a move again in the same turn.

**3. Parity** (`tools/parity.py`, scratch; `PYTHONHASHSEED=0`; seeds 1 to 20; `play_transcript(seed, 0)` for "ultra", a copy with "hard" on both seats; `random.seed(0)`):

- Base run twice: identical (`parity.base.json`, `parity.base2.json`).
- Steps 2, 3, 4 and 5: `ultra: identical 20/20`, `hard: identical 20/20` against the base.
- Step 7 (`tools/parity_step7.py`): all 40 games end on a knockout, and each differs on its last row only: the `PKM_PROMOTE_ACTIVE` event is gone. In 19 a Benched Pokémon stays on the Bench (ultra 1, 2, 4, 6, 9, 11, 12, 13, 19; hard 2, 3, 4, 5, 6, 9, 10, 11, 13, 19). In the other 21 the loser had no Bench, and the marker event without a `pokemon_id` is gone (no promotion is made or owed once the game is decided).
- Step 8: identical to step 7, 40 of 40. No seeded game met Rare Candy with no Stage 1 left (a record, not a gate).

**4. The modal and the hook** (vitest, own config `fe/vitest.pkm4.config.mts` with its `cacheDir` in scratch, `--minWorkers=1 --maxWorkers=2`). Base run: reverse `PKMChoiceModal.tsx`, `PKMGameBoard.tsx` and `usePokemonGame.ts` only (`proof4_base.txt`): `Tests 3 failed | 7 passed (10)`:

- `usePokemonGame > lets the viewer play a Pokémon Tool on their turn`: `AssertionError: expected false to be true`
- `PKMChoiceModal > answers none with a button that is not "Cancel", and with Escape`: `AssertionError: expected [ Array(2) ] to deeply equal []`
- `PKMGameBoard and the choice modal > draws Super Rod's discard options as faces`: `AssertionError: expected [ '1.Squirtle', '2.Blastoise ex' ] to deeply equal []`

The faces and rows test, the pick of exactly 2, and both board renders (the setup state at turn 0 with no Active, the promotion with the viewer's Active empty) pass at the base too, as the brief expects. Head (`proof4_head.txt`): `Test Files 2 passed (2)`, `Tests 10 passed (10)`. `npx tsc --noEmit`: no output.

**5. The referee** (`tests/test_pokemon_codex_playtest.py::test_the_referee_answers_a_trainers_choice_with_the_cards_pick`). Base run (with the source reversal above): `:160 assert PendingChoice(choice_type='target', … prompt='Switch your Active Pokemon with which Benched Pokemon?' …) is None`. Head: passed; the entry's `choices` is `[(seat, "switch", ["Lapras"])]`. The determinism test passes. `test_the_referee_answers_another_sets_choices` covers commit 11: it plays Tezzy's Test (Beyond Ravnica) through `apply_action_id`. Base: `:193 assert PendingChoice(choice_type='pkm_modal_with_callback', …) is None`. With the referee and `pokemon_choices.py` of `291193a99`: `TypeError: 'int' object is not iterable` (the bug commit 11 fixed). Head: passed. A smoke run of 30 Beyond Ravnica referee games (each guild against the next, seeds 1 to 3, 150 actions) raises nothing at the head and ends with no choice open; it answered 13 kinds, among them 24 `pkm_target_choice` and 4 `pkm_modal_with_callback`.

**6. Nothing deleted has a caller.** `git grep -n -e _choose_ai_ -e _choose_promotion HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (exit 1); at the base, 8 lines in `sv_starter.py` and 2 in `pokemon_combat.py`. `git grep -nE "(choose_setup_active|choose_promote|choose_boss_target|choose_potion_target|choose_nest_ball_target)" HEAD -- src/engine src/cards/pokemon src/server` prints nothing (exit 1); 19 lines at the base. `PokemonSeatBots` defines `__init__`, `take_turn`, `make_choice`. `_auto_place_basics` is gone too (no caller outside `pokemon_turn.py` at the base).

**7. One way to open a choice.** `git grep -n create_choice_and_resolve -- src/cards/pokemon/sv_starter.py 'src/engine/pokemon_*.py' src/server/modes/pkm.py` prints `src/engine/pokemon_choices.py:22` (the import) and `:81` only; 6 lines at the base, all in `sv_starter.py`.

**8. Lint.** `ruff check --isolated --select F` over the 16 Python files edited or added: `All checks passed!` at the code head (the base versions of the edited files: `All checks passed!`).

**9. Pokémon tests, three runs** (`proof9_*`):

- Set A: `371 passed, 7 xfailed` three times, the same ids each run (the base's 317 plus 53 new tests plus the promotion puzzle; 8 xfailed → 7).
- Set B: `148 passed, 7 xfailed` three times, the same ids each run (as at the base).
- `tests/ai/pokemon/test_puzzles.py -rxX`: `108 passed` twice, no xfail.
- `scripts/ci_quick.sh --base 360f486bf… pokemon`: exit 0, `454 passed, 14 xfailed`, frontend `Test Files 66 passed (66)`, `Tests 572 passed (572)`, build OK, `ci_quick: pokemon passed.` (400 + 53 new + 1 puzzle = 454).

**10. Imports.** `python3 -c "import src.server.main"`: exit 0. `python3 -m scripts.play.pokemon_codex_match --help`: exit 0.

**11. The recording.** See the next section.

**12. suite_diff.** Made by the run's `remote_suite.sh` (`SUITE_TOOLS=…/hd/base4`) on the Linux suite box for the committed code head `750933d0c` (`after.head`), then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` (`suite_diff.txt`):

- pytest's last line: `254 failed, 15665 passed, 216 skipped, 161 xfailed` (the base files: `253 failed, 15612 passed, 216 skipped, 162 xfailed`).
- `16243 base ids, 16296 after, 55 differences`: 53 `NEW … passed` (this unit's tests, listed under "Test ids whose outcome changed"); `CHANGED tests.ai.pokemon.test_puzzles::test_expected_action_is_legal[pokemon-promote-one-prize]: skipped -> passed` (the xfailed promotion puzzle; the box's XML records an xfail as skipped); and `CHANGED tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure`, which is flaky (below).
- No id deleted (no test file deleted). The direct-run exit codes are identical (`diff base_direct.txt after_direct.txt` prints nothing).
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` is not among the differences: on the box it fails at the base already (the open item this wave names), so its change shows only on this machine (below).
- Reruns on this machine: the promotion puzzle gave `1 xfailed` twice in `hd-bots` and `1 passed` twice at the head; the four new files gave `58 passed` twice at the head (the new ids do not exist at the base).
- **Flaky, does not count:** `tests/test_scp_actions.py::test_fork_is_independent_and_cheap`. On the box it failed `assert 15.09894011542201 <= 15`: the median wall time of an SCP fork at turn 8 has to stay at or under 15 ms. Here it gave `1 passed` twice in `hd-bots` and `1 passed` twice at the head, with medians of 3.3 to 3.8 ms. It loads none of the modules this unit changed (checked through `sys.modules` after importing the test), and no SCP file differs from the base. On the box the same test took 0.175 s at the base, 0.240 s at `291193a99` (passed) and 0.360 s at this head (failed), so the box ran slower during this run.
- Earlier box runs: at `291193a99`, `52 differences` (`run1_291193a99/`); at `202791808`, `53 differences` (round 1).

## Recording differences, per step

Recorded with the recorder at the base, `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out pokemon.<step>.json`, compared whole (`tools/diff_rec.py`, every differing path of every snapshot) and read.

| Step | Difference from the previous step | Cause | Counterfactual |
|---|---|---|---|
| 2 | Snapshots 18, 20, 22 and 24 (42 = 42): the open Switch choice's prompt "Switch your Active Pokemon with which Benched Pokemon?" → "Choose your new Active Pokémon.", each option loses `description` ("HP 80/80 · 0 Energy · Type R") and gains `index` | The recorded human's Switch choice now goes through `open_choice` (the brief's guess) | step 2 with its source reversed = base: identical |
| 3 | From snapshot 20 (point 10) on (42 = 42). At the base the Switch choice stayed open through four of the human's moves; now the engine waits on it, the recorder answers it with its first option, and the human no longer retreats while it is open ("Human retreated, promoting Growlithe." is gone), so the game differs from there | The engine waits on a person's choice (the brief's guess: new decision points at the choices) | step 3 reversed = step 2: identical |
| 4 | From snapshot 16 (point 8) on; 42 → 116 snapshots. The human's Nest Ball opens a choice (3 options); the recorder answers with its first `min_choices` options, none, so nothing is benched and the game runs longer | Nest Ball asks (the brief's guess) | step 4 reversed = step 3: identical |
| 5 | none (116 = 116) | At the recorder's seed the human's opening hand holds one Basic (Charmander): one possible Active and no Bench option, so nothing is asked; no promotion of the human's had two candidates. The brief guessed a difference from snapshot 0 | |
| 6 | none (recorded at `f72e6f91b`) | The referee is not on the server path | |
| 7 | Snapshots 112 to 115 (the end and the two constructed ones): the human's Pidgey stays on the Bench and the Active Spot stays empty after the bot takes the last Prize | No promotion once the game is over (the brief's guess) | step 7 reversed = step 6: identical |
| 8 | none | The recorded game plays no Rare Candy with no Stage 1 left | |
| 9, 10, head | none | Client, prompt and test files only | |

Counterfactuals were recorded in a temporary detached worktree in scratch at each step's commit, with that commit's `src`/`scripts` diff reversed (`git diff <c>^ <c> -- <files> | git apply -R`), then restored and removed. The head was recorded twice at `291193a99`: the two files are byte-identical and equal step 8's; recorded again at `202791808`, and twice at the round-2 code head (`pokemon.r2a.json`, `pokemon.r2b.json`), it is byte-identical to them. Snapshot counts: base 42 (= the fixture), head 116. No recording is committed; `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` is changed on purpose, for the integration to re-record.

`tests/server/test_client_state_snapshots.py` on this machine: base checkout (`hd-bots` at `360f486bf`) `14 passed`; head `1 failed, 13 passed`, the failure `pokemon: snapshot 8 (decision, human viewer) differs at .state.players.#2.library_size: 42 != 43` (the Nest Ball choice, step 4). `tests/test_build_yard.py` reads nothing this unit touched (the YARD build script and workspace), so it was not run.

## Test ids whose outcome changed, and tests edited

- 53 new ids, all passed: `tests/test_pokemon_choices.py` (28), `tests/test_pokemon_choices_server.py` (13), `tests/test_pokemon_choice_api.py` (10), `tests/test_pokemon_codex_playtest.py::test_the_referee_answers_a_trainers_choice_with_the_cards_pick` and `::test_the_referee_answers_another_sets_choices` (2).
- `tests/ai/pokemon/test_puzzles.py::test_expected_action_is_legal[pokemon-promote-one-prize]`: xfailed → passed (the engine now opens the promotion the position asks for). Its `after: [PKM-4]` stays.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]`: passed → failed on this machine, on purpose (the recording above). On the Linux suite box it already fails at the base.
- `tests/test_pokemon_apply.py::test_play_conditions` (edited, passed → passed): its `# no Wartortle` line asserted the old rule; it now expects `None`.
- `tests/test_pokemon_legality.py:238` (edited, a comment): the Wartortle in the library is no longer needed for the pair.
- The two shared helpers, as the checker granted: `tests/server/test_mode_loop.py::wait_for_human_turn` answers an open choice of the human (with a choice future open) with its first `min_choices` options through `session.handle_choice`, as it answers a mulligan; `tests/server/test_action_result.py::_reporting_session` runs `session.start_game()` as a task and answers the human's opening the same way until it completes. The answer is written inside each helper (no new function in either file). All ids of both files keep their outcome.
- No `tests/test_pokemon*.py` setup needed a change beyond these. No test in a file I do not own flipped: every BRV test is green (Set B and `ci_quick`).

## What the brief asked that I did not do, or did otherwise

- Proof 1's opening test, in the brief "the opening, seed 5", uses a seed whose opening hand holds two or more Basics: seed 2 for the engine test, seed 8 for the server test. At seed 5 the Fire seat's opening hand holds one Basic (Growlithe), so its opening is not asked (one possible answer). The engine test uses seed 2 (Fire holds Growlithe then Pidgey); the server test sets `tests.server.test_mode_loop.SEED` to 8 for its match (the human holds Squirtle, Squirtle, Lapras).
- Step 5's recording guess and step 8's parity guess did not happen (no difference); the causes are in the tables above.
- The four additions to the data shape and the two rows built otherwise are marked in "The data shape as built".
- Nothing in the brief is left undone.

## Breaks for others

- PKM-5: the puzzle loader meets the new open choices. Nest Ball, Ultra Ball's search, the Rare Candy pair and a Tool's holder open `target` choices, which `_listed` lists once per option; Ultra Ball's two discards and Super Rod open `pkm_select` choices, which the loader leaves open after the play (its answer to a Trainer's choice is PKM-5's). All 108 positions pass at the head.
- PKM-6: an answered choice writes no log line (the person's promotion, Nest Ball target, Ultra Ball discards and search, Rare Candy pair, Super Rod picks, Tool holder, opening).
- PKM-7: a deck search's options (Nest Ball, Ultra Ball's search) draw as rows with the card's name, not faces, since the client holds no deck cards; a Rare Candy pair is a row.
- PKM-7 (`pkm.py`): a move sent while the engine waits on the person's choice answers "No pending action expected" (the move is refused, nothing changes); "Choose first: <prompt>", as the MTG path says, would read better.
- PKM-8: a bot's choice inside a fork falls to the choice's default (`PokemonSeatBots` is cut by the fork, §4.10 item 25); its port maps these choices to decisions of kind `choice` and `promote`.
- PKM-9: deletes the legacy bot and the `make_choice` routing added here.
- The wave's integration: re-record `pokemon` (`tests/fixtures/client_state/pokemon.json.gz`) on the merged head; 42 → 116 snapshots from this unit alone.

## Round 2

The verifier's report (round 1) found one fault that blocks and three notes. Each is below, with what was done. The proofs above are rerun at the round-2 code head `750933d0c`.

1. **Blocks: proof 5's base run failed on an import.** Reproduced at `84980b7c1`: the brief's base run over the three files stopped at `ERROR collecting tests/test_pokemon_codex_playtest.py … ImportError: cannot import name 'answer_open_choices'` / `Interrupted: 1 error during collection`. The cause: commit 11's test imported `answer_open_choices`, a name the base lacks, at module level, and drove it on a hand-made choice. Done (`607cf42e5`): the test now plays a real Beyond Ravnica card through `apply_action_id`, which the base has. Tezzy's Test asks a mode as an int index over options that carry no id, and its Disrupt mode then asks a card in the opponent's hand over plain id strings with a single pick: the two shapes that raised. The test checks that no choice is left open and that the entry records `[("pkm_modal_with_callback", [2]), ("pkm_target_choice", [the opponent's first Trainer])]`. At the base it fails on its own assertion (`:193`, the modal choice is still open). With the two source files of `291193a99` it fails with `TypeError: 'int' object is not iterable`. At the head it passes. The hand-made half that left an index pick over plain options open is gone: no Beyond Ravnica card makes that choice (its plain-option helpers pick an option id, and its modal picks an index over options that carry one), so the referee's `if not ok: break` is only a guard. The brief's base run now gives `34 failed, 14 passed`, every failure an assertion (proofs 1 and 2 above).
2. **Note: proof 1's "the opening, seed 5".** True as the verifier says. Under the brief's rule that one possible answer is not asked, seed 5 asks nothing: its Fire hand holds one Basic. The wording is corrected under "What the brief asked that I did not do": a seed whose opening hand holds two or more Basics (seed 2 for the engine test, seed 8 for the server test).
3. **Note: the empty-Bench `PKM_PROMOTE_ACTIVE` branch in `handle_knockout` cannot be reached in play.** True. With `game_turn_count > 0`, an Active knocked out over an empty Bench leaves no Pokémon in play, so `check_win_conditions` names a winner and the promotion is skipped. Done (`fa6f66c7e`): the branch and its Bench guard are deleted, and the comment names both ways a knockout decides the game. In a hand-built game at turn 0 (`tests/test_pokemon.py::test_knocked_out_pokemon_goes_to_the_discard_pile`), `_promote` already returns the same marker when no Benched Pokémon can step up, so no event changes there either. The 40 seeded bot games (proof 3) are byte-identical to step 8's (`cmp r2/parity.r2.json parity.step8.json`), and the recording is byte-identical to round 1's head.
4. **Note: `_await_human_choices` dropped the events of an owed promotion that resolves at once.** True: `_open_owed_promotion()`'s return was ignored. It affects a bot's owed promotion and also a person's owed promotion with a single Benched Pokémon, since both resolve without asking. The verifier proposed emitting the events through the pipeline. I return them instead: a promotion's `PKM_PROMOTE_ACTIVE` was never emitted at the base either (`handle_knockout` returned it), and `answer_open_choices` already returns the events the same way. Done (`750933d0c`): `_await_human_choices` returns those events (the one-caller `_open_owed_promotion` wrapper is folded in), and the three turn sites (`_run_human_turn`, after `_run_ai_turn`, after the checkup's knockouts) add them to the turn's events. The opening's wait ignores its return value, because no Pokémon is in play at the opening and so nothing can be owed. New test `test_pokemon_choices.py::test_a_promotion_owed_behind_a_persons_choice_keeps_its_events`: a person plays Switch, the bot's Active is knocked out while that choice is open, and the person answers. It fails with the old turn manager (`:308 assert [] == ['b2e429de']`: the bot's Pidgey is Active but its event is lost), fails at the base (`:305`, the Switch choice is never answered), and passes at the head. No starter play knocks out an Active while a choice is open, so the test forces the knockout from inside the person's answer.

The whole suite was run again for `750933d0c`: `55 differences`, the 53 new ids, the promotion puzzle and one timing test that is flaky (proof 12).

Out of scope: no file outside "Files you own" was touched in round 2 (`git diff --stat 84980b7c1..HEAD`: `src/engine/pokemon_combat.py`, `src/engine/pokemon_turn.py`, `tests/test_pokemon_choices.py`, `tests/test_pokemon_codex_playtest.py`, and this report).
