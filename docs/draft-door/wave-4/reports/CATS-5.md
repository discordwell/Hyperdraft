# CATS-5 report: the Cats server on the pure core, the old engine deleted

Unit CATS-5, wave 4. Branch `hd-w4/CATS-5`, base `360f486bf9d7b959676b83b138be66c6ae843623`. Scratch files named below are in the run's scratch folder `hd/w4/CATS-5/`.

## What a player or a caller sees now

- The server plays Cats on `src/engine/cats_core.py`. A Countered Mood decides its trick, Commanders and card text apply, Trinkets attach, Bartholomew draws 2 (the core's rules, CATS-4's tests).
- A claim the core does not offer is refused with the core's reason, and nothing changes: a claim into a Snack of 4 ("Your Snack has no room for 2 more cards."), Attention while another pile has room ("Attention takes a claim only when no other pile has room."), a name that is not a pile ("There is no pile called 'pile_couch'."). A request from the seat that does not owe the move reads "Wait for the bot's card." or "Wait for the bot to claim the trick." (no seat number).
- A claim with one legal pile is made inside the move, and `mode_state.last_trick.forced` and a log line say why ("Own Snack forced Human into Snack: +6.").
- `mode_state.last_trick` holds the last trick; the log has one line per core event.
- Each card in the `cats` payload carries `flavor` and `sneaky`. The other seat's hand is placeholders with ids `hidden-0`, `hidden-1`, ...; a card that seat's Mister Whiskers saw is sent face up while it stays in the hand.
- The legacy bot plays on the core. Medium's claim order now works (Snack, Nap, Territory, Attention): in the recorded game its first free claim goes to Snack, where at the base every free claim went to Territory.
- Less code: 6,349 lines removed and 1,804 added. Gone: the interceptor engine (1,175 of `cats.py`'s lines), 32 card setups, the Mood factory, eight trigger builders, the Mood rule functions, `scripts/play/cats_tournament.py` and the old-engine tests.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `c1b39caf7` | 1 | The legacy bot plays on the core through `choose(state)`; `tests/test_cats_legacy_bot.py` |
| `d27e02029` | 2 | The server on the core: `modes/cats.py`, the Cats branches of `match.py` and `bot_game.py`, the unused `generate_id` import; the server tests moved onto the core; `tests/test_cats_server_refusals.py`, `tests/test_cats_server_core.py` |
| `8910cdd56` | 3 (tests) | The old engine's tests deleted; the rest play on the core |
| `63564cf7c` | 3 (tournament) | `scripts/play/cats_tournament.py` deleted |
| `3142d06d6` | 3 (bot) | The legacy bot keeps only its core path |
| `08ffc85e9` | 3 (cards) | Each card is `CardSpec` data built by `src/cards/cats/CATS/card.py`; setups, trigger builders and Mood rules deleted |
| `242bab0c4` | 3 (engine) | `src/engine/cats.py` keeps only the shared Game's adapter |
| `aea158991` | 2 (fix) | A claim that costs points logs `-4`, not `+-4`; a long play line keeps the seat |
| `f7bd70c51` | 2 (tests) | Two replay tests: `rng_seed` alone replays a match; two hash seeds send the same states |
| `b56edc842` | 2 (doc) | The seed sentence reworded so `git grep random` on the two files finds nothing |
| `cb76b6525` | 2 (log) | A long Trinket line keeps the seat |
| (this report) | | `docs/draft-door/wave-4/reports/CATS-5.md` |

Each step-3 commit is green on its own: the Cats tests (`tests/test_cats_*.py tests/cards/cats`) run in an archive of each intermediate commit give `233 passed` at `8910cdd56`, `63564cf7c`, `3142d06d6` and `08ffc85e9` (`step3_intermediate.txt`).

## Files changed (lines added, removed)

| File | + | − |
|---|---:|---:|
| `scripts/play/cats_tournament.py` (deleted) | 0 | 534 |
| `src/ai/cats_adapter.py` | 140 | 676 |
| `src/cards/cats/CATS/__init__.py` | 2 | 2 |
| `src/cards/cats/CATS/card.py` (new) | 46 | 0 |
| `src/cards/cats/CATS/commanders.py` | 29 | 286 |
| `src/cards/cats/CATS/fluffy_cats.py` | 41 | 270 |
| `src/cards/cats/CATS/moods.py` | 38 | 252 |
| `src/cards/cats/CATS/scrappy_cats.py` | 25 | 158 |
| `src/cards/cats/CATS/sleek_cats.py` | 27 | 261 |
| `src/cards/cats/CATS/snacks.py` | 25 | 149 |
| `src/cards/cats/CATS/sneaky_cats.py` | 25 | 149 |
| `src/cards/cats/CATS/trinkets.py` | 38 | 271 |
| `src/engine/cats.py` | 9 | 1175 |
| `src/server/modes/cats.py` | 420 | 530 |
| `src/server/routes/bot_game.py` | 14 | 18 |
| `src/server/routes/match.py` | 5 | 7 |
| `tests/test_cats_bot_game.py` | 20 | 27 |
| `tests/test_cats_decks.py` | 16 | 83 |
| `tests/test_cats_draws.py` | 6 | 103 |
| `tests/test_cats_engine_patches.py` (deleted) | 0 | 241 |
| `tests/test_cats_first_set.py` | 27 | 194 |
| `tests/test_cats_legacy_bot.py` (new) | 110 | 0 |
| `tests/test_cats_p1_punchlist.py` (deleted) | 0 | 109 |
| `tests/test_cats_p1p2_mechanics.py` (deleted) | 0 | 154 |
| `tests/test_cats_server_core.py` (new) | 404 | 0 |
| `tests/test_cats_server_refusals.py` (new) | 164 | 0 |
| `tests/test_cats_server_smoke.py` | 40 | 72 |
| `tests/test_cats_smoke.py` | 39 | 220 |
| `tests/test_cats_softlock.py` | 94 | 158 |
| `tests/test_cats_trick_setup.py` (deleted) | 0 | 250 |
| Total, 30 files | 1804 | 6349 |

Plus this report.

## Step 0 at the base

- `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/cards/cats tests/ai/cats tests/server/test_client_state_snapshots.py tests/server/test_concede.py tests/server/test_match_config.py`: `415 passed in 92.64s` (`step0_base_tests.txt`).
- `python3 -m tests.server.snapshot_recorder cats --out cats.base.json`: 32 snapshots (12 decision points, the end, 3 constructed points; two viewers each).
- `ruff check --select F` counts, one file at a time, match the brief's: `modes/cats.py` 8, `bot_game.py` 1, `match.py` 3, `engine/cats.py` 3, `cats_adapter.py` 2, `cats_tournament.py` 0, `scrappy_cats.py` 5, `snacks.py` 5, `sneaky_cats.py` 5, `fluffy_cats.py`, `moods.py`, `sleek_cats.py`, `trinkets.py` 1 each, `commanders.py` and `CATS/__init__.py` 0; `test_cats_engine_patches.py` 14, `test_cats_smoke.py` 8, `test_cats_p1p2_mechanics.py` 4, `test_cats_p1_punchlist.py` 2, `test_cats_first_set.py`, `test_cats_trick_setup.py`, `test_cats_server_smoke.py` 1 each, the other `tests/test_cats_*.py` 0 (`step0_ruff.txt`).

Open items, reproduced at the base (`step0_repro_items_2_3_4.txt`, `step0_item1_wire_base.txt`):

1. A pile the server does not offer: `repro_item1.py` drives `tests/test_cats_server_refusals.py`'s scripted human (wire only) to a free claim with its Snack at 4, then sends `pile_snack`:
   ```
   seed 0
   answer (True, 'Action accepted')
   snack before 4 after 6
   other piles before {'territory': 0, 'nap': 0, 'snack': 4, 'attention': 0}
   ```
2. `git grep -n -E "^def [a-z_]+_setup\(|_mood_setup_factory" -- src/cards/cats/CATS | wc -l` prints `41`; the trigger-builder grep prints `48` lines.
3. `cats.py:282-284`, `:411-413`, `:833-835` read `rng = random.Random(state.rng_seed ...)` / `else: rng = random`.
4. `ruff check --select F src/server/routes/bot_game.py`: `src/server/routes/bot_game.py:11:53: F401 [*] ..session.generate_id imported but unused`.

Item 1's regression test, `tests/test_cats_server_refusals.py`, with only the source change reversed (`git diff 360f486bf..HEAD -- src scripts | git apply -R`, run, `git checkout -- src scripts`, the re-created tournament file removed, `git status` clean), then at the head:

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_cats_server_refusals.py      # source reversed to the base
FAILED tests/test_cats_server_refusals.py::test_a_claim_into_a_snack_of_4_is_refused_and_names_snack
FAILED tests/test_cats_server_refusals.py::test_a_claim_into_attention_while_another_pile_has_room_is_refused
2 failed, 2 passed in 2.33s
$ python3 -m pytest -q -p no:cacheprovider tests/test_cats_server_refusals.py      # head
....                                                                     [100%]
4 passed in 2.18s
```

The other two ids of that file (a name that is not a pile; a request from the seat that does not owe the move) pass at the base too: the base already refused both, in words with no seat number.

## How the session holds the game

Attributes the mode sets on the session (`src/server/modes/cats.py`):

- `_cats_state`: the `CatsState`.
- `_cats_seats`: the player ids in seat order, `list(session.player_ids)`; against the bot the person is seat 0.
- `_cats_cards`: `{card id: CardDefinition}` for both decks, built from the `CATS_DECKS` pairs passed to `new_game`; `_cats_commanders`: each seat's Commander definition. They give `text` and `flavor`.
- `_cats_last_trick`: `(TrickResolved, Claimed | None)`.
- `_cats_ai_adapters`: `{player id: CatsAIAdapter}` for the bot seats.

Accessors: `cats_state(session) -> CatsState | None` (None before `setup_game`) and `seat_of(session, player_id) -> int | None`.

The seed: `_get_rng(session.game.state).getrandbits(32)`, one draw from the shared game's RNG at `setup_game`. `match.py` and `bot_game.py` record each seat's deck key in `session.deck_id_by_player` and its cards in `session.deck_card_defs_by_player`, and call no Cats engine.

Every change to the game is one `cats_core.apply` in `_take`. `handle_action` refuses before the core when another seat owes the move, then answers with `cats_core.check`'s reason word for word; a taken move writes its log lines, then `_drive_bots` plays the bot seats until a person owes the move or the game is over, with no `await` until the state is stored. A finished game marks the loser `has_lost` (nobody on a draw) and calls `session.finish_match()`, so `winner_id` is the core's winner. Bot against bot plays round by round and records one `CATS_ROUND_END` frame per round (one per round passed, should a round end without a play).

## The payload as built

`cats` (every key `useCatsGame.ts:27-86` reads, value types kept):

- `round_number`: the core's round, at most 9 (the core reads 10 after round 9; the board printed "Round 10 of 9").
- `phase`: `pounce`, `counter_pounce`, `claim`; a finished game sends `pounce` with `game_over` true.
- `lead_player`: `me` or `opponent`.
- `current_trick`: `pounce_card`, `counter_card`, `winner`, `installed_rule`. `installed_rule` is the Pounce card's Category, `"Sleek"` for a Pounce with none, and `None` for a Trinket Pounce (it forfeits; see "Choices").
- `player`, `opponent`: `hand`, `hand_size`, `piles` (`territory`, `nap`, `snack`, `attention`), `commander` (id `commander-<seat>`).
- `game_over`: the core's phase is `over`, or the session is finished (a concede).
- `final_scores` when `game_over`: `me` and `opponent`, each `territory`, `nap`, `snack`, `attention`, `total` and the new `bonus`, from `cats_core.score`.
- A card: `id` (`s<seat>c<index>`), `name`, `value`, `category`, `card_type`, `text`, `tapped` (false), and the new `flavor` and `sneaky`. A hidden card: `{"id": "hidden-<i>", "name": "Hidden Cat", "value": 0, "card_type": "Cat", "tapped": false}`.

`player_fields` sets each seat's `hand_size` and `library_size` from the core.

`mode_state.last_trick`, from the recording at point 2 (the bot's Counter won; cards trimmed to their stats here):

```json
{
 "round": 2,
 "pounce": {"seat": "me", "card": {"id": "s0c28", "name": "Mister Whiskers", "value": 7, "category": "Sleek", "card_type": "Cat", "sneaky": null}},
 "counter": {"seat": "opponent", "card": {"id": "s1c16", "name": "Empress Pomf", "value": 9, "category": "Fluffy", "card_type": "Cat", "sneaky": null}},
 "rule": "Sleek", "set_by": "Sleek", "values": [7, 9], "tie": null,
 "winner": "opponent", "forfeit": false,
 "pile": "snack", "points": 6, "forced": null
}
```

`values` are Pounce first and, under Sneaky, the hidden values (`[9, 7]` for Whispertoes against The Penumbra Twin, `test_a_sneaky_tricks_values_are_the_hidden_ones`). A Countered Mood gives `rule: "lowest"`, `set_by: "Knocking Things Off Tables"`. `pile`, `points` and `forced` are None until the claim; `forced` is the core's sentence (`FORCED_BY_SNACK` and the others). It holds until the next trick resolves.

The log: `log_line(session, event, round=None)`, one template per core event, each line at most 8 words with its numbers in the text (`amount` is always None). `turn` is the round. Seats are named by `session.player_names`. Examples from 60 seeded server games (`log_examples.txt`) and the tests:

| Event | Icon | Example |
|---|---|---|
| `CardPlayed` | `play` (kit) | "Human played Tabitha." / too long: "AI Opponent: That One Thing Off The Counter." |
| `TrinketPlayed`, attached | `set` (kit) | "AI Opponent attached Window Perch to Territory." / "AI Opponent: The Stolen Hair Tie on Attention." |
| `TrinketPlayed`, no room | `discard` (kit) | "Human discarded Sunbeam: Nap holds no more Trinkets." (template; not met in the 60 games) |
| `TrickResolved` | `trick` | "Human won: Sleek, 10 vs 6." (the winner's value first) · "AI Opponent won: fewer cards in hand, 0 vs 4." · "Human won: Fluffy, tie to fewer pile cards." · "AI Opponent won the tie: fewer pile cards." · "AI Opponent won: a Trinket forfeits the trick." · "Two Trinkets: no one won the trick." · "<seat> had no card: <seat> won." |
| `Claimed` | `claim` | "AI Opponent claimed into Snack: +6." · "AI Opponent claimed into Snack: -4." · "Own Snack forced Human into Snack: +6." · "Snack full: AI Opponent's claim went to Attention." · "Only Nap had room: Human claimed it, +4." · "No room: Human's claim went to Attention." |
| `Drew` | `draw` (kit) | "AI Opponent drew 2 (The Whole Roast Chicken)." · "Human drew 5 to refill." |
| `Shuffled` | `shuffle` | "Human shuffled 7 discards into the library." (template) |
| `Marked` | `attention` | "Human gained 1 Attention (The Stolen Hair Tie)." |
| `Scored` | `score` | "Human gained 2 points (Empress Pomf)." |
| `Peeked` | `peek` | "Scripted looked at AI Opponent's hand." |
| `RoundEnded` | `turn` (kit) | "Round 1 ended." |
| `GameEnded` | `end` | "AI Opponent won, 13 to 7." · "AI Opponent won on Attention, 19 to 19." · "Draw, 20 to 20." |

New icon keys for CATS-8 to map: `trick`, `claim`, `attention`, `score`, `peek`, `shuffle`, `end`. A draw line names its count and its cause, never the cards drawn; a peek names whose hand was seen. `card_ids` hold only cards on the table or in piles (the played card, the trick's cards, the cause).

## The legacy bot as built

`CatsAIAdapter(difficulty: str = "medium", seat: int = 0)`, `choose(self, state: CatsState) -> cats_core.Action`: a play at a Pounce or Counter, a claim at a claim decision, always one of `cats_core.legal_actions(state)`. Its tiers and Hard's weights are as they were; Hard still takes the opponent's real hand as its estimate (`_estimate_opponent_likely_plays(state, opp_seat)`), and Easy keeps the global `random.choice`.

What changed by reading the core (reported, not undone):

- Pile names match. Medium claims Snack, then Nap, then Territory. In the base recording every one of the bot's free claims went to `pile_territory`; in the head recording its first claim is "AI Opponent claimed into Snack: +6." (`test_medium_claims_snack_when_all_three_piles_are_offered`, `..._nap_when_snack_is_not_offered`).
- Pile sizes and caps are real. At the base `_pile_size("snack")` read `cats_piles[pid]["snack"]`, a key that does not exist, so every pile read 0 and none was ever full; cap pressure was 0. Now sizes and `cats_core.cap` (Sir Reginald's Nap of 8, Sunbeam) are read. Hard's claim used to get `pile_*` names, scored every pile 0 minus `3 × min(1, size)` and so took the first empty pile in Territory, Nap, Snack order; with empty piles and two cards (one ≥6) it now scores Territory 5, Nap 4, Snack 6 and takes Snack.
- Hard's trick simulation is a real `apply` on the frozen state, so a Mood Countered as its rule says and a Trinket forfeits; at the base it ran the category rule functions on a patched dict.
- `_has_effects` is "the card has effects" where it was "has a setup function": the 16 cards with no effect no longer get Hard's +1.

The twin positions pin the hidden-hand read for CATS-7: two round-1 states that differ only in seat 0's hand and library (`The Magnificent Bartholomew`, `Maximum Carnage` against `Toby the Tubster`, `Tabitha`) get Hard Pounces Gary Junior and The Brigadier, while Medium Pounces The Brigadier in both.

## Proofs

1. **The Cats tests**, twice: `python3 -m pytest -q -p no:cacheprovider -rA tests/test_cats_*.py tests/cards/cats` → `235 passed in 15.17s` and `235 passed in 41.85s`; the sorted outcome lists are equal; 188 passing ids are `tests/cards/cats` and `tests/test_cats_core.py` (`proof1_run1.txt`, `proof1_run2.txt`).
2. **The regression test bites**: above (step 0).
3. **The server on the core**, in `tests/test_cats_*.py`, all passing at the head:
   - `test_cats_softlock.py::test_200_human_vs_bot_games_reach_round_9`: every game finished after round 9; each round has a claim or a forfeit in the log.
   - `test_cats_server_core.py::test_after_a_trick_the_bot_won_last_trick_names_both_cards_the_rule_and_the_claim`, `::test_a_sneaky_tricks_values_are_the_hidden_ones`, `::test_a_countered_mood_is_named_as_what_set_the_rule`.
   - `::test_a_win_with_your_own_snack_is_claimed_without_asking_and_says_why`: the next state is round 2, `forced` is `FORCED_BY_SNACK`, the line is "Own Snack forced Scripted into Snack: +8.".
   - `::test_every_log_line_fits_and_names_no_hidden_or_drawn_card` over 36 games: every line fits, none holds its amount, no line names a drawn card or a peeked one, each step's lines are its events in order; every event type occurred except `Shuffled` (none of the 36 games emptied a library); `NO_LINE` is empty.
   - `::test_no_client_state_holds_the_id_of_a_card_the_viewer_cannot_see` (both seats and the spectator, every state of 12 games), `::test_after_mister_whiskers_wins_the_cards_it_saw_are_sent_face_up_while_they_stay`.
   - `::test_every_state_of_a_whole_game_has_the_payload_the_client_reads`.
   - `test_cats_server_refusals.py::test_a_request_from_the_seat_that_does_not_owe_the_move_names_no_seat_number`; each refusal there compares every seat's `get_client_state` before and after, ids and all.
   - `::test_the_game_ends_with_the_cores_winner_and_its_scores` (12 games; `final_scores` equals `cats_core.score`, bonus included).
4. **`/bot-game`**: `tests/test_cats_bot_game.py::test_watch_bot_plays_nine_rounds_and_names_the_result` passes: 9 `CATS_ROUND_END` frames plus the start frame, the core's winner or a draw, status turn 9.
5. **Other server tests**: `python3 -m pytest -q -p no:cacheprovider tests/server/test_concede.py tests/server/test_match_config.py` at the head → `18 passed in 6.88s`: the concede test's ten modes, `[cats]` among them, and `test_a_cats_ultra_request_starts_no_agent`, unchanged.
6. **Deletions** (`proof6_deletions.txt`):
   - `git grep -n -E "^def [a-z_]+_setup\(|_mood_setup_factory" HEAD -- src/cards/cats/CATS | wc -l` → `0`; the trigger-builder grep → `0`.
   - `git grep -n random -- src/engine/cats.py src/server/modes/cats.py` → nothing (exit 1).
   - `wc -l src/engine/cats.py` → `41`; its names: `_cats_mode_adapter_class`, `CatsModeAdapter`.
   - `python3 -c "from src.cards.cats.CATS import ALL_CARDS; print(len(ALL_CARDS), sum(c.setup_interceptors is not None for c in ALL_CARDS))"` → `56 0`.
   - `specs.py` (every card of `ALL_CARDS` and of each deck: `spec_of`, `text`, `flavor`, `rarity`, `domain`, `mana_cost`, types, subtypes, power, toughness) at the base checkout and at the head: `cmp specs.base.json specs.head.json` prints nothing. The deckbuilder's Cats pool (`card_to_data` and cost of all 56) is byte-equal too under `PYTHONHASHSEED=0` (`pool.base.json`, `pool.head.json`; under random hash seeds only the order of the subtype set differs).
   - The step-3 greps (`step3_grep_module.txt`, `step3_grep_names.txt`; at the head in `proof6_deletions.txt`) find, outside this unit's files, only the expected hits: `tests/ai/cats/puzzle_setup.py` and `test_puzzles.py` (CATS-6), `tests/server/snapshot_recorder.py:820-832` (T4; the patch below), the `see src/engine/cats.py` comments in `src/engine/types.py:644`, `:861`, `:933`, `frontend/src/draft/cats.ts:22` and `src/cards/cats/__init__.py:4` (CATS-9). Also met, none a caller: `tests/test_cats_core.py:775`, `:782` (checks the module name stays unloaded; the module still exists), `tests/test_suite_census.py:206`, `:280`, `:315` (writes `src/engine/cats.py` into a scratch repo as a sample path), the Clankers and Yu-Gi-Oh! files that define their own `_ensure_zone`, `_make_object_from_def`, `_dispatch_interceptors`, `_draw_one`, and two docstrings naming the deleted tournament: `scripts/play/clankers_tournament.py:6` (the brief named it) and `src/cards/cats/CATS/decks.py:6` (not this unit's file; under "Breaks for others").
7. **Purity**: `tests/test_cats_core.py::test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine` → `1 passed`.
8. **Lint**, `ruff check --select F --output-format concise`, head [base]: `modes/cats.py` 0 [8], `bot_game.py` 0 [1], `match.py` 3 [3] (lines 28 and 1063, outside the Cats branch), `engine/cats.py` 0 [3], `cats_adapter.py` 0 [2], every card file 0, `card.py` 0 (new), `test_cats_smoke.py` 0 [8], `test_cats_first_set.py` 0 [1], `test_cats_server_smoke.py` 0 [1], the other kept and new `tests/test_cats_*.py` 0 (`proof7_8_10.txt`).
9. **`ci_quick.sh cats`**: `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan cats` → `==> Shared code changed since 360f486bf... (src/server/routes/match.py) — escalating from 'cats' to 'full'.` / `domain: full` / `pytest: -q` / `frontend: skip`. The full run is shown by suite_diff (proof 12).
10. **Server import**: `python3 -c "import src.server.main"` → `exit=0`.
11. **The recording**: below.
12. **suite_diff**: below.

## Tests added, deleted and changed

Added (22 ids, all passing):

- `tests/test_cats_legacy_bot.py`: `test_each_tier_plays_50_games_on_the_core_to_the_end_with_legal_choices[easy|medium|hard]`, `test_hard_estimates_the_opponents_plays_as_its_real_hand`, `test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces`, `test_medium_claims_snack_when_all_three_piles_are_offered`, `test_medium_claims_nap_when_snack_is_not_offered`.
- `tests/test_cats_server_refusals.py`: `test_a_claim_into_a_snack_of_4_is_refused_and_names_snack`, `test_a_claim_into_attention_while_another_pile_has_room_is_refused`, `test_a_claim_into_a_name_that_is_not_a_pile_is_refused`, `test_a_request_from_the_seat_that_does_not_owe_the_move_names_no_seat_number`.
- `tests/test_cats_server_core.py`: `test_every_log_line_fits_and_names_no_hidden_or_drawn_card`, `test_no_client_state_holds_the_id_of_a_card_the_viewer_cannot_see`, `test_every_state_of_a_whole_game_has_the_payload_the_client_reads`, `test_the_game_ends_with_the_cores_winner_and_its_scores`, `test_after_a_trick_the_bot_won_last_trick_names_both_cards_the_rule_and_the_claim`, `test_a_sneaky_tricks_values_are_the_hidden_ones`, `test_a_countered_mood_is_named_as_what_set_the_rule`, `test_a_win_with_your_own_snack_is_claimed_without_asking_and_says_why`, `test_after_mister_whiskers_wins_the_cards_it_saw_are_sent_face_up_while_they_stay`, `test_a_match_that_sets_only_rng_seed_replays_its_game`, `test_one_seeded_match_sends_the_same_states_under_two_hash_seeds`.
- `tests/test_cats_smoke.py`: `test_cats_ai_easy_returns_a_legal_play`, `test_cats_ai_pile_choice_is_an_offered_pile` (the two legacy-bot smoke tests moved to `choose`).

Deleted (28 ids), each with what covers it:

| Id | Covered by |
|---|---|
| `tests/test_cats_engine_patches.py::test_mood_rule_replacement_changes_winner` | `tests/test_cats_core.py::test_a_counter_mood_rewrites_the_tricks_rule` |
| `...::test_on_win_trigger_actually_fires` | `test_cats_core.py::test_draw_n_on_win`; `tests/cards/cats/test_cats_cards_sleek.py::test_duchess_velvet_draws_when_it_wins` |
| `...::test_setup_on_pile_entry_runs_interceptors` | `test_cats_core.py::test_draw_n_on_entering_a_named_pile`; `test_cats_cards_sleek.py::test_the_magnificent_bartholomew_draws_2_on_entering_nap` |
| `...::test_trinket_score_mod_rewrites_score` | `test_cats_core.py::test_a_pile_score_change_while_attached` |
| `tests/test_cats_p1_punchlist.py::test_attach_trinket_to_territory_and_score_rewrites` | `test_cats_core.py::test_a_pile_score_change_while_attached`; `test_cats_cards_trinkets.py::test_yarn_ball_scores_1_per_sleek_card_in_its_territory` |
| `...::test_trinket_pile_cap_enforced` | `test_cats_core.py::test_a_trinket_with_no_room_goes_to_the_discard`, `::test_a_trinket_cap` |
| `...::test_attach_rejects_non_trinket` | tested deleted code only (`attach_trinket`); the core attaches only a Trinket's play (`test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone`) |
| `tests/test_cats_p1p2_mechanics.py::test_gary_reveals_sneaky_value` | `test_cats_core.py::test_under_sneaky_a_seat_can_use_printed_values`; `test_cats_cards_commanders.py::test_gary_the_one_eyed_tabby_plays_his_seats_sneaky_cards_at_their_printed_value` |
| `...::test_mood_vs_mood_counter_pounce_wins` | `test_cats_core.py::test_a_counter_mood_rewrites_the_tricks_rule`; `test_cats_cards_moods.py::test_the_quiet_interrogation_wins_as_counter_only_a_tie_at_0` |
| `...::test_mood_pounce_only_still_works` | `test_cats_core.py::test_a_mood_pounce_is_a_sleek_0_and_its_rule_does_nothing` |
| `tests/test_cats_trick_setup.py::test_play_card_to_trick_runs_setup_interceptors_on_win` | `test_cats_core.py::test_draw_n_on_win` |
| `...::test_play_card_to_trick_runs_setup_interceptors_on_lose` | `test_cats_core.py::test_draw_on_lose` |
| `...::test_real_duchess_velvet_draws_on_win` | `test_cats_cards_sleek.py::test_duchess_velvet_draws_when_it_wins` |
| `...::test_real_lord_tufts_draws_on_lose` | `test_cats_cards_sleek.py::test_lord_tufts_draws_when_it_loses` |
| `...::test_no_duplicate_interceptors_when_card_moves_trick_to_pile` | tested deleted code only (interceptor registration) |
| `tests/test_cats_smoke.py::test_cats_scoring_basic` | `test_cats_core.py::test_pile_scores` |
| `...::test_cats_scoring_nap_capped` | `test_cats_core.py::test_nap_scores_2_a_card_with_no_separate_maximum` (CATS-4's rule 15: no 12-point maximum) |
| `...::test_cats_scoring_snack_greed_penalty` | `test_cats_core.py::test_pile_scores`, `::test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card` |
| `...::test_cats_finalize_picks_winner` | `test_cats_core.py::test_the_higher_total_wins` |
| `...::test_cats_finalize_tiebreak_via_attention` | `test_cats_core.py::test_after_round_9_equal_totals_go_to_more_attention_then_a_draw` |
| `...::test_cats_rule_callables` | `test_cats_core.py::test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter`, `::test_scrappy_lowest_value_wins_with_fluffys_ties` |
| `...::test_cats_ai_easy_returns_string` | moved: `test_cats_smoke.py::test_cats_ai_easy_returns_a_legal_play` |
| `...::test_cats_ai_pile_choice_returns_string` | moved: `test_cats_smoke.py::test_cats_ai_pile_choice_is_an_offered_pile` |
| `tests/test_cats_first_set.py::test_cats_first_set_effect_coverage` | tested deleted code only (a count of setup functions); every card's effect: `tests/cards/cats/test_cats_cards_census.py::test_every_served_cats_card_has_a_behavior_test_for_its_printed_text` |
| `tests/test_cats_decks.py::test_tournament_runner_produces_results` | tested deleted code only (the tournament) |
| `tests/test_cats_draws.py::test_every_draw_the_engine_returns_has_drawn` | tested deleted code only (the old engine's draw key); the core's draws: `test_cats_core.py::test_draw_n_on_win`, `::test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random` |
| `tests/test_cats_softlock.py::test_end_round_refills_one_empty_hand_while_the_other_holds_cards` | `test_cats_core.py::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards` |
| `...::test_player_with_no_card_at_all_loses_each_remaining_trick` | `test_cats_core.py::test_a_seat_with_no_card_at_all_loses_every_trick_left_and_no_card_moves` |

Deleted test files: `tests/test_cats_engine_patches.py`, `tests/test_cats_p1_punchlist.py`, `tests/test_cats_p1p2_mechanics.py`, `tests/test_cats_trick_setup.py`.

Kept ids, moved onto the core (same id, still passing): `test_cats_smoke.py::test_cats_smoke_full_game`, `::test_cats_mode_adapter_registered` (unchanged); `test_cats_first_set.py::test_cats_first_set_full_game` (20 sampled-deck games on the core), `::test_cats_first_set_card_structure` (each Mood holds a `CounterRule`, each Commander has effects); `test_cats_decks.py::test_all_decks_legal` (unchanged), `::test_deck_plays_complete_game[<6 decks>]`; `test_cats_draws.py::test_200_human_vs_bot_games_replay_identically_in_one_process`; `test_cats_softlock.py::test_200_human_vs_bot_games_reach_round_9`, `::test_bot_with_no_card_loses_the_trick_and_the_game_ends`; `test_cats_bot_game.py` (3 functions, 4 ids); `test_cats_server_smoke.py` (5 ids; `test_cats_choose_pile_action` is now seeded and asserts its claim, where it asserted nothing when the human never won).

## Tests this change flips (files this unit does not own)

- `tests/ai/cats/test_puzzles.py`, all 144 ids (at the base: `test_a_card_outside_the_deck_fails_build` 21, `test_builds` 21, `test_changing_a_quote_word_fails_check_2` 21, `test_citation` 21, `test_deterministic` 21, `test_expected_action_is_legal` 17, `test_removing_the_expected_card_fails_check_6` 13, `test_avoided_actions_are_real` 4, and one each of `test_dropping_a_blunder_bullet_fails_check_3`, `test_duplicating_an_id_fails_check_1`, `test_every_blunder_bullet_is_accounted_for`, `test_shape`, `test_twins`; the full list in `puzzle_ids_base.txt`). The file fails to import (`from src.engine.cats import _ensure_zone`), and `puzzle_setup.py` imports the deleted engine and `CatsModeAdapter._available_piles`. CATS-6 moves the loader onto the core; they should pass on the merged head.
- `tests/test_suite_census.py::test_every_test_file_collects_a_test_and_none_skips_itself`: fails with `'tests/ai/cats/test_puzzles.py collects no test'`, from the same import error. It passes again once CATS-6's loader lands.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]`: changed on purpose (another game, on the core). At the head it fails in the recorder (`snapshot_recorder.py:978: RuntimeError`, the recorder reads `state.cats_current_trick`). On this Mac: at the base checkout `14 passed`, at the head `1 failed, 13 passed` (`[cats]`). The wave's integration applies the patch below, then re-records Cats.

## The recorder patch

Against `tests/server/snapshot_recorder.py` at the base. It changes `_hand_ids` (the Cats case reads the human's hand ids from `session.get_client_state(pid).cats`), `_cats_candidates` (the turn key and whether the human owes a claim from the same payload), and deletes `_cats_pile`, `_cats_pile_edges`, `_cats_unimportable`, `_cats_final_scores`, their `CONSTRUCTED` row and `_without` (only `_cats_unimportable` used it). `git apply --check` passes on the base file.

```diff
--- a/tests/server/snapshot_recorder.py
+++ b/tests/server/snapshot_recorder.py
@@ -220,8 +220,9 @@
         from src.engine import scp
 
         return list(scp.hand_ids(state, pid))
-    key = f"HAND_{pid}" if state.game_mode == "cats" else f"hand_{pid}"
-    zone = state.zones.get(key)
+    if state.game_mode == "cats":
+        return [card["id"] for card in session.get_client_state(pid).cats["player"]["hand"]]
+    zone = state.zones.get(f"hand_{pid}")
     return [oid for oid in zone.objects if oid] if zone is not None else []
 
 
@@ -403,10 +404,10 @@
 
 
 def _cats_candidates(session, human):
-    state = session.game.state
-    trick = state.cats_current_trick or {}
-    turn_key = (state.cats_round_number, "claim" if trick.get("winner") else "play")
-    if trick.get("winner") == human:
+    cats = session.get_client_state(human).cats
+    claim = cats["phase"] == "claim"
+    turn_key = (cats["round_number"], "claim" if claim else "play")
+    if claim and cats["current_trick"]["winner"] == "me":
         names = ("pile_territory", "pile_nap", "pile_snack", "pile_attention")
         return turn_key, [_request(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=name)
                           for name in names]
@@ -611,17 +612,6 @@
                 target[key] = old
             else:
                 setattr(target, key, old)
-
-
-@contextlib.contextmanager
-def _without(module, name: str):
-    """Hide ``module.name`` so ``from module import name`` raises ImportError."""
-    saved = getattr(module, name)
-    delattr(module, name)
-    try:
-        yield
-    finally:
-        setattr(module, name, saved)
 
 
 @contextlib.contextmanager
@@ -779,72 +769,9 @@
         yield
     finally:
         state.players[bot] = other
-
-
-def _cats_pile(state, pid: str) -> list:
-    piles = state.cats_piles.setdefault(pid, {})
-    return piles.setdefault("pile_territory", [])
-
-
-@contextlib.contextmanager
-def _cats_pile_edges(session, human, bot):
-    """Viewer pile cards: an unknown id, a Trinket, and a card whose
-    definition has no characteristics. Plus the resolve phase."""
-    from types import SimpleNamespace
-
-    from src.cards.cats import TRINKETS
-
-    state = session.game.state
-    pile = _cats_pile(state, human)
-    cards = [oid for oid in pile if oid in state.objects]
-    spare = _ids_in(state, f"LIBRARY_{human}", f"library_{human}", f"HAND_{bot}", f"LIBRARY_{bot}")
-    hand_bot = _ids_in(state, f"HAND_{bot}") + spare
-    trinket_def = next(iter(TRINKETS.values())) if isinstance(TRINKETS, dict) else TRINKETS[0]
-    bare_def = SimpleNamespace(text="A card definition with no characteristics.", cats_value=2, cats_category="Sleek")
-
-    trick = {"pounce_card": hand_bot[0], "counter_card": hand_bot[1], "winner": None,
-             "installed_rule": None}
-    with contextlib.ExitStack() as stack:
-        stack.enter_context(_patched(state.objects[cards[2]], card_def=trinket_def))
-        stack.enter_context(_patched(state.objects[cards[3]], card_def=bare_def))
-        saved_pile = list(pile)
-        pile.append(_MISSING_ID)
-        stack.callback(lambda: pile.__setitem__(slice(None), saved_pile))
-        stack.enter_context(_patched(state, cats_current_trick=trick))
-        yield
 
 
 @contextlib.contextmanager
-def _cats_unimportable(session, human, bot):
-    """The serializer's guarded imports failing (engine types, the rule table)."""
-    import src.engine.cats as cats_engine
-    import src.engine.types as engine_types
-
-    state = session.game.state
-    pile = _cats_pile(state, human)
-    first = next(oid for oid in pile if oid in state.objects)
-    rule = next(iter(cats_engine.CATS_CATEGORY_RULES.values()))
-    with contextlib.ExitStack() as stack:
-        stack.enter_context(_patched(state.objects[first].state, tapped=False))
-        stack.enter_context(_patched(state, cats_current_rule=rule,
-                                     cats_current_trick={"winner": None, "installed_rule": rule}))
-        stack.enter_context(_without(engine_types, "Event"))
-        stack.enter_context(_without(cats_engine, "CATS_CATEGORY_RULES"))
-        yield
-
-
-@contextlib.contextmanager
-def _cats_final_scores(session, human, bot):
-    state = session.game.state
-    scores = {
-        human: {"territory": 6, "nap": 2, "snack": 0, "attention": 1, "total": 9},
-        bot: {"territory": 3, "nap": 4, "snack": 2, "attention": 0, "total": 9},
-    }
-    with _patched(state, cats_game_over=True, cats_final_scores=scores):
-        yield
-
-
-@contextlib.contextmanager
 def _clankers_edges(session, human, bot):
     """Unknown ids on the floor, in a chassis's parts, in a hand and as a core;
     a missing core; a Core card in hand; a chassis whose power cannot be
@@ -926,11 +853,6 @@
         ("card_edges", _scp_card_edges),
         ("one_seat", _scp_one_seat),
     ],
-    "cats": [
-        ("pile_edges", _cats_pile_edges),
-        ("unimportable", _cats_unimportable),
-        ("final_scores", _cats_final_scores),
-    ],
     "clankers": [
         ("edges", _clankers_edges),
         ("card_type_missing", _clankers_card_type_missing),
```

## The recording

Recorded at `cb76b6525` with the patched scratch copy of the recorder (`rec/tests/server/snapshot_recorder.py`, which imports the head's `src`):

- Twice, into `cats.after.json` and `cats.after2.json`: byte-identical.
- Under `PYTHONHASHSEED=1` and `2` (`tools/rec_hashseed.py`, which calls the recorder's `_play` without its re-exec to hash seed 0): the two renumbered recordings are equal to each other and to the hash-seed-0 one.
- 28 snapshots: 13 decision points and the end, two viewers each (the base had 32: 12 decision points, the end, and 3 constructed points, which the patch drops). The game ends after round 9 (`round_number` 9, `game_over` true, an `end` snapshot); the bot wins on Attention, 19 to 19 (Attention 1 to 0), and the end's last line is "AI Opponent won on Attention, 19 to 19.". `last_trick` is first filled at point 1 (round 1, a Trinket Counter forfeits to the bot's Empress Pomf, claimed into Snack for 3).
- `tools/check_recording.py` over every snapshot: no id of a card in the other seat's hand (from that seat's own view of its hand) appears in either viewer's payload unless sent face up; every log line fits 8 words and holds no amount; each `cats`, `current_trick`, seat and card key the client reads is present. `problems 0` (`recording_facts.txt`).
- Shape against the base recording (`tools/paths.py`, `recording_paths.txt`): no key path of the base is missing; the head adds only `flavor` and `sneaky` on each visible card, `final_scores.*.bonus`, and `mode_state.last_trick` with its fields. Values differ throughout: another engine, another deal, other ids.

Not committed. On the Linux-box difference T4 is chasing (Cats from snapshot 3): reading the old engine and bot, I found no set order, dict order or global draw that differs by machine (its shuffles drew from `random.Random(state.rng_seed)`, and the recorder seeds uuid4). That is a reading, not a run on the box. The new recording orders by the core's ids (`s<seat>c<index>`), draws only from the core's own seeded RNG, and is equal under three hash seeds here, so I expect it to match on the box; it was not recorded there.

## suite_diff

Head files made on the Linux suite box from the committed head `cb76b6525c0f7a5fb2f2749daf9f2ee869fe34e4` (the last code commit), with the copy of `remote_suite.sh` that continues past a collection error (see "What the brief asked that I did not do"). Its pytest line: `254 failed, 15463 passed, 216 skipped, 162 xfailed, 50 warnings, 1 error in 466.37s` (base: `253 failed, 15612 passed, 216 skipped, 162 xfailed`).

```
$ python3 hd/base4/suite_diff.py hd/base4/base.xml hd/w4/CATS-5/after.xml \
    --deleted tests/test_cats_engine_patches.py tests/test_cats_p1_punchlist.py tests/test_cats_p1p2_mechanics.py tests/test_cats_trick_setup.py \
    --direct hd/base4/base_direct.txt hd/w4/CATS-5/after_direct.txt
...
16243 base ids, 16096 after, 183 differences
```

Exit 1, and each of the 183 differences is one of the brief's kinds (full list: `suite_diff.txt`). No direct-run file changed its exit code.

| Kind | Count | Ids | Cause |
|---|---:|---|---|
| New ids, all passed | 24 | the 22 added tests and the 2 renamed smoke tests above | this unit's tests |
| Deleted ids inside kept files | 13 | `test_cats_decks::test_tournament_runner_produces_results`, `test_cats_draws::test_every_draw_the_engine_returns_has_drawn`, `test_cats_first_set::test_cats_first_set_effect_coverage`, `test_cats_smoke::` the 8 old ids, `test_cats_softlock::` the 2 engine-level ids | deleted; each covering test is in the table above |
| A flipped file this unit does not own | 144 MISSING + 1 NEW error | `tests.ai.cats.test_puzzles::*` (all 144) and `::tests.ai.cats.test_puzzles: error` | the loader imports the deleted engine (CATS-6) |
| Anything else | 1 CHANGED | `tests.test_suite_census::test_every_test_file_collects_a_test_and_none_skips_itself`: passed → failure | `'tests/ai/cats/test_puzzles.py collects no test'`, the same import error |

The four deleted test files' ids are not in the list (`--deleted`). `test_client_state_matches_recording[cats]` is not a difference on the box: it already fails there at the base (the Linux recording difference T4 owns); on this Mac it is the change named above.

Reruns of the differing ids that exist on both sides (`reruns.txt`), each twice: at the base checkout `tests/test_suite_census.py::test_every_test_file_collects_a_test_and_none_skips_itself tests/ai/cats/test_puzzles.py` → `145 passed`, `145 passed`; at the head, the census id alone → `1 failed` (both runs, `'tests/ai/cats/test_puzzles.py collects no test'`), the puzzle file → `1 error` during collection (both runs). None changed between runs of one commit: no flaky id.

## The Cats members of `src/engine/types.py` nothing uses now (for PLAN §7)

`git grep -n -E "EventType\.CATS_|ZoneType\.CATS_" HEAD -- src tests scripts frontend/src .claude .codex prompts data` finds nothing, and no string of those names is used (`types_members_qualified.txt`):

- the 12 `EventType` members, `types.py:649-660`: `CATS_ROUND_START`, `CATS_ROUND_END`, `CATS_CARD_PLAYED`, `CATS_TRICK_RULE_QUERY`, `CATS_TRICK_RESOLVE`, `CATS_CLAIM_PILE`, `CATS_PILE_CAPPED`, `CATS_PILE_ACTIVATE`, `CATS_KNOCK_OVER`, `CATS_QUERY_PILE_SCORE`, `CATS_GAME_OVER`, `CATS_REVEAL` (the strings `"CATS_ROUND_END"` and `"CATS_CLAIM_PILE"` that remain are a replay frame's action type and the client's UI action, and `CATS_KNOCK_OVER` stays as an `ActionType` in `models.py`);
- the 4 `ZoneType` members, `types.py:934-937`: `CATS_PILE_TERRITORY`, `CATS_PILE_NAP`, `CATS_PILE_SNACK`, `CATS_PILE_ATTENTION`.

The 5 `CardType.CATS_*` members stay in use (`card.py`, `cats_core.py`, the client).

## Choices made where the brief left room

- `installed_rule` for a Trinket Pounce is `None`, not `"Sleek"`: a Trinket Pounce forfeits, so no rule decides that trick, and the client's type allows null.
- `round_number` is capped at 9 (the core reads 10 once round 9 is over).
- `final_scores` is sent whenever `game_over` is true, a concede included (the scores at the concede).
- A trick line orders its two values winner first ("Human won: Sleek, 10 vs 6."); `last_trick.values` keeps the Pounce first, as the brief says.
- The bot-against-bot frame for a round is recorded at the round's end, before the next Pounce (the old loop recorded it after the next Pounce).
- The cards keep `cats_attaches_to` as the core's pile name (`"nap"`, was `"pile_nap"`); `spec_of` reads both, and the spec dump is identical.
- No running score, attached Trinkets, Attention marks or per-pile claim previews are sent: the brief lists the payload's keys and none of these. CATS-8 needs them (below).

## What the brief asked that I did not do, and why

- **The suite command, exactly as given, could not run the suite at my head.** `remote_suite.sh` runs `pytest -q`, and pytest stops the whole session at a collection error: `tests/ai/cats/test_puzzles.py` (CATS-6's file) no longer imports, so the first run ended `1 error in 54.29s` with no test run (its files kept in `firstrun/`). I ran it once more from a copy, `tools/remote_suite_cce.sh`, whose only change exports `PYTEST_ADDOPTS=--continue-on-collection-errors` on the box. The base run had no collection error, so the flag changes nothing there; base and after are still both from the Linux box.
- `match.py`'s and `bot_game.py`'s bot-against-bot deck choice still draws from the global `random` (`random.shuffle`, `random.choice`): the brief says the branch keeps its deck choice. Drawing it from `_get_rng` instead would build the game's RNG before a test can set `rng_seed`.

## Breaks for others

- CATS-6: `tests/ai/cats/puzzle_setup.py` and `test_puzzles.py` import the deleted engine and `CatsModeAdapter._available_piles`; until the loader is on the core, `test_puzzles.py` collects nothing and `tests/test_suite_census.py::test_every_test_file_collects_a_test_and_none_skips_itself` fails.
- CATS-6 (owns `cats_core.py` this wave): `check`'s wording for a seat that does not owe the move names a seat number (`cats_core.py:642-643`, "It is not your turn: seat 1 is to ..."). The server never shows it (it refuses first, in a player's words), but a caller that surfaces `check` would.
- CATS-7: the legacy rung wraps `CatsAIAdapter(difficulty, seat=<0|1>).choose(state)`; Easy draws from the global `random`, so seed it for a paired run.
- CATS-8: the log's new icon keys are `trick`, `claim`, `attention`, `score`, `peek`, `shuffle`, `end` (with the kit's `play`, `set`, `discard`, `draw`, `turn`). The server sends no running score, no attached Trinkets, no Attention marks and no per-pile claim preview, which the board's "running score" and "pile previews with points" need; `modes/cats.py` is not CATS-8's file, so the coordinator assigns that edit.
- CATS-9: stale comments naming the old engine: `frontend/src/draft/cats.ts:22` ("src/engine/cats.py:1002-1039") and `src/cards/cats/__init__.py:4` ("Engine code lives in src/engine/cats.py").
- CATS-10 (owns `decks.py`): its docstring (`decks.py:1-6`) says "4 decks" and that the decks play via the deleted `scripts/play/cats_tournament.py`.
- Clankers track: `scripts/play/clankers_tournament.py:6` says it mirrors the deleted `cats_tournament.py`.
- PLAN §7 (`types.py`, no unit edits it): its Cats comments (`:644`, `:861`, `:933`) say "see src/engine/cats.py", which now holds only the shell adapter; the unused members above.
- `ARCHITECTURE.md:7` ("The games share one event-driven engine core") is now false for Cats, which plays on `cats_core.py` outside the pipeline (SCP-6 holds `ARCHITECTURE.md` this wave, for other lines).
- T4 and the wave's integration: apply the recorder patch above (its `_hand_ids` and `_cats_candidates` hunks may need applying by hand beside T4's own edits), then re-record Cats.
