# PKM-6 report: the Pokémon log, written from the engine's events for both seats

Unit PKM-6, wave 5, branch `hd-w5/PKM-6`, base `876b24019` (wave 4 merged; its code is `ce560a848`'s).

## What a person sees now

The recorded seeded game (`tests/server/snapshot_recorder.py pokemon`, 116 snapshots), whole log at the game's end:

| | Lines | By seat | Lines with `amount` set |
|---|---|---|---|
| Base | 63 | the person 63, the bot 0 | 6 ("Pidgey attacked with Gust for 10!", amount 10) |
| This head | 87 | the person 44, the bot 43 | 0 |
| This head with PKM-5 merged (scratch) | 126 | the person 66, the bot 60 | 0 |

At the base the bot's turn wrote nothing, no knockout was ever logged (`_check_and_log_kos` read the Active Spot after `handle_knockout` had already moved the Pokémon out, so it never fired in the recorded game), and the person's last attack (turn 25, Ember knocking out Riolu) was in no state sent: the bot's next turn ended the game before the move's answer came back. Now the bot's turn reads, for example, "Turn 8: AI Opponent." "AI Opponent played Boss's Orders." "Charmander is now Human's Active." "AI Opponent played Nest Ball." "AI Opponent benched Lapras." "Lapras used Splash Arch." "Charmander took 200 damage." "Charmander was knocked out." With PKM-5 merged, the same turn also writes its Energy, evolutions, Prizes ("AI Opponent took 1 Prize, 5 left.") and the person's promotion ("Human sent out Charmeleon.", stamped with the bot's turn and the person as `player`).

## Commits, in order

- `0120c2f8b` steps 1 and 2: `feat(pokemon server): write the game log from the engine's events, for both seats`. `pkm_log.py`, `PokemonModeAdapter.log_line`, the deletions, `_move_log` cut to the four moves, `tests/test_pokemon_log.py`.
- `4c7d1abd4` step 3: `refactor(pokemon server): drop the request-built lines of four moves (revert if PKM-5 is not merged)`. **This is the commit to revert if PKM-5 is not merged in this wave.**
- `e9eb4ec32` after step 3: `feat(pokemon log): count a name Ultra Ball's two discards share`. Found on the scratch merge with PKM-5: the recorded game wrote "Human discarded Fire Energy and Fire Energy."; it now reads "Human discarded 2 Fire Energy.". Independent of step 3.
- The commit that adds this report.

## Files (lines added, removed)

| File | + | − |
|---|---|---|
| `src/server/modes/pkm.py` | 23 | 139 |
| `src/server/modes/pkm_log.py` (new) | 347 | 0 |
| `tests/test_pokemon_log.py` (new) | 1111 | 0 |
| `docs/draft-door/wave-5/reports/PKM-6.md` (new) | 158 | 0 |

`tests/test_pokemon_server.py` needed no edit: its turn-line test reads `session._game_log` after three moves, and every submitted move records a replay frame (`_record_frame` builds a client state, which drains the event log), so the turn line is there.

## The lines as built

`pkm_log.pokemon_line(state, names, log, index) -> Line | None`, `Line(text, icon, event_type, card_ids, player)` frozen; `pkm_log.turn_at(log, index) -> (turn_number, seat)`. `log_line` (`pkm.py`) finds the event's index (the drain cursor, else a search), builds the entry with `log_entry` and sets `turn` from `turn_at`. `pkm_log.py` imports only `fits_log_line` from the server.

Every line: at most 8 words with "Human", "AI Opponent" and "Claude Ultra A" (each template tested with all three); its number in the text and `amount` `None`; `player` the payload's seat for the first player, a mulligan, the opening, a promotion and a Prize, else the seat of the nearest `TURN_START`; `turn` that `TURN_START`'s number, 0 before turn 1.

| Event | Text (short form after the arrow) | `icon` | `event_type` | `card_ids` |
|---|---|---|---|---|
| `TURN_START` | `Turn {n}: {seat}.` | `turn` | `turn_start` | — |
| `PKM_SETUP` | `{first} goes first.` | `turn` | `setup` | — |
| `PKM_MULLIGAN` | `{seat} took a mulligan.` | `draw` | `mulligan` | — |
| `PKM_PROMOTE_ACTIVE` opening | `{seat} opened with {name}.` | `play` | `opening` | the Pokémon |
| `PKM_PLAY_BASIC` (not the opening's) | `{seat} benched {pokemon_name}.` | `play` | `play_basic` | the Pokémon |
| `PKM_EVOLVE` | `{from_name} evolved into {to_name}.` | `evolve` | `evolution` | the Pokémon |
| `PKM_ATTACH_ENERGY` | `{seat} attached {energy} to {target}.` → `{seat} attached {energy}.` | `energy` | `energy` | the Energy, the Pokémon |
| `PKM_PLAY_ITEM`/`_SUPPORTER`/`_STADIUM` | `{seat} played {card_name}.` | `cast` | `trainer` | the card |
| `PKM_ATTACH_TOOL` | `{holder} now holds {tool}.` | `play` | `tool` | the Tool, the holder |
| `PKM_DETACH_TOOL`, reason not "knockout" | `{tool} was discarded.` | `discard` | `tool` | the Tool |
| `PKM_RETREAT` | `{old} retreated for {new}.` | `retreat` | `retreat` | both |
| `PKM_SWITCH` | `{new} is now {seat}'s Active.` → `{new} is now Active.` | `retreat` | `switch` | the new Active |
| `PKM_PROMOTE_ACTIVE` knockout, with a Pokémon | `{seat} sent out {name}.` | `play` | `promote` | the Pokémon |
| `PKM_USE_ABILITY` | `{pokemon} used {ability}.`; a Stadium's: `{seat} used {ability}.` | `ability` | `ability` | the Pokémon or the Stadium |
| `PKM_ATTACK_DECLARE` | `{attacker} used {attack}.` → `{attacker} attacked.` | `attack` | `attack` | the attacker |
| `PKM_PLACE_DAMAGE_COUNTERS` | `{pokemon} took {count×10} damage.` | `damage` | `damage` | the Pokémon |
| `PKM_HEAL` | `{pokemon} healed {hp_healed or amount}.` | `heal` | `heal` | the Pokémon |
| `PKM_APPLY_STATUS` | `{pokemon} is now {Condition}.` | `status` | `status` | the Pokémon |
| `PKM_COIN_FLIP` | `{pokemon} flipped {heads or tails}.` | `coin` | `coin_flip` | the Pokémon |
| `PKM_CHECKUP_POISON`/`_BURN` | `{pokemon} took {counters×10} from Poison.` (Burn) | `damage` | `checkup` | the Pokémon |
| `PKM_CHECKUP_SLEEP` | `{pokemon} woke up.` / `{pokemon} is still Asleep.` | `status` | `checkup` | the Pokémon |
| `PKM_KNOCKOUT` | `{pokemon} was knocked out.` | `death` | `ko` | the Pokémon |
| a run of `PKM_TAKE_PRIZE` | `{seat} took {k} Prize(s), {left} left.` → `{seat} took {k} Prize(s).` | `prize` | `prize` | — |
| a run of `PKM_DISCARD_ENERGY` | `{pokemon} discarded {k} Energy.` | `discard` | `discard` | the Pokémon |
| `PKM_REVEAL` partial draw | `{seat} drew only {n} card(s).` | `draw` | `reveal` | — |
| `PKM_REVEAL` Ultra Ball whiff | `Ultra Ball found no Pokémon.` | `cast` | `reveal` | — |
| `PKM_REVEAL` Rare Candy whiff | `Rare Candy evolved nothing.` | `cast` | `reveal` | — |
| `PKM_REVEAL` `ultra_ball_discard` | `{seat} discarded {a} and {b}.` (`2 {name}` when both share a name) → `{seat} discarded 2 cards.` | `discard` | `reveal` | the two cards |
| `PKM_REVEAL` `ultra_ball_search` | `{seat} took a Pokémon from the deck.` → `{seat} searched out a Pokémon.` | `draw` | `reveal` | — |
| `PKM_REVEAL` `super_rod` | `{seat} shuffled {k} card(s) into the deck.` | `discard` | `reveal` | — |
| `TURN_END`, `GAME_START`, `DRAW`, `PKM_PRIZE_TAX`, `PKM_REMOVE_STATUS`, `PKM_CHECKUP_PARALYSIS`, the opening's `PKM_PLAY_BASIC`, a knockout's `PKM_DETACH_TOOL`, a promotion with no Pokémon, any other kind or result | no line | | | |

Built otherwise, and why:

- The partial draw says "cards": "Human drew only 3." does not say of what.
- `ultra_ball_search` has a short form the brief did not give: its full form is 9 words with "Claude Ultra A".
- `ultra_ball_discard` counts a shared name ("Human discarded 2 Fire Energy."), commit `e9eb4ec32`.
- `PKM_ATTACK_DECLARE` has a short form, `{attacker} attacked.`; no SV name reaches it. Nor does Switch's short form: the longest SV case, "Blastoise ex is now Claude Ultra A's Active.", is 8 words (the template row `switch_short` tests that case).
- A `PREVENTED` event writes no line (it did not happen; `pipeline_log_line`'s rule). A promotion whose `reason` is neither "opening" nor "knockout" writes none.
- `detach_tool` (a Tool replaced) sends no `reason` key at all; "reason not knockout" covers it.

Icon keys PKM-7 must map through `ActionLog`'s `icons` prop (not in `LogIconKey`): `evolve`, `energy`, `retreat`, `status`, `coin`, `prize`.

The "Names" rule (a Pokémon that evolves later in the same drain): 0 lines in the recorded game at this head (it logs no evolution: those events are PKM-5's) and 0 with PKM-5 merged (3 evolutions in that game; measured by wrapping `log_line` to keep each line's event index and checking for a `PKM_EVOLVE` of a named card between the event and the drain).

## Proofs

Every command ran from the worktree root with `PYTHONPATH=.`, at `nice -n 10`.

1. **The templates** (`tests/test_pokemon_log.py`, 39 template rows, the turn line, 12 no-line rows, 9 missing-key or missing-card events, 4 run tests). Head: `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon_log.py tests/test_pokemon_server.py` → `83 passed, 14 xfailed`. Base run (`git diff 876b24019..HEAD -- src/server/modes/pkm.py src/server/modes/pkm_log.py | git apply -R`, run, `git checkout -- src/server/modes/pkm.py`, `git checkout HEAD -- src/server/modes/pkm_log.py`, `git status` clean) → `56 failed, 27 passed, 14 xfailed`; all 56 fail on an assertion (42 `AssertionError: []`, the rest a named list), none on an import. The 24 of this file passing at the base are the 12 no-line rows, the 9 missing-key events, the refused attack, the drawn card and the whole-game hidden check, which expect no line (the base wrote none).
2. **End to end at this head** (each fails at the base on its assertion):
   - `test_the_bots_turn_is_logged_and_the_persons_promotion_after_it`: head passes; base `AssertionError: ["Turn 1 - Human's turn.", 'Human ended their turn.']` (the bot's Supporter, attack, damage and knockout wrote nothing).
   - `test_a_persons_answer_writes_its_line_once[nest_ball|rare_candy|switch|potion|tool]`: head passes ("Human benched Pidgey.", "Charmander evolved into Charizard ex.", "Pidgey is now Human's Active.", "Pidgey healed 10.", "Pidgey now holds Choice Belt.", each once, the Trainer's line once); base `AssertionError: ["Turn 1 - Human's turn.", 'Human played Nest Ball.']` and the like.
   - `test_the_bots_own_nest_ball_benches_one_line`: head passes; base `assert [] == [('AI Opponent benched Pidgey.', ...)]`.
   - `test_every_turn_of_either_seat_has_one_turn_line`: head passes; base lists the person's turns only.
   - `test_a_refused_attack_writes_no_line`: passes at the base too (SRV-2 and PKM-3 already wrote a move's line only when the engine took it); kept so the lines from events keep it (its docstring says so).
   - `test_a_persons_attack_says_what_the_engine_did`: head "Lapras used Icy Wind." and "Pidgey took 30 damage."; base `assert [('Lapras attacked with Icy Wind for 30!', ...)] == [('Lapras used Icy Wind.', ...)]`.
3. **The merged head** (14 strict xfails, `raises=AssertionError`, reason "PKM-5 puts <kind> in the game's event log (wave 5)"): the bot's Energy, Basic from the hand, evolution from the hand, retreat; the person's same four; the Prizes after a knockout; a bot's promotion; the opening; the first player; Ultra Ball's discards and search; Super Rod. At this head: `14 xfailed`, no `XPASS`. PKM-5 was committed (`79b649067`), so a scratch worktree merged it into `e9eb4ec32` (clean merge, `abc987374`): `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon_log.py --runxfail` → `94 passed`; without `--runxfail` the 14 are strict `XPASS` → `14 failed, 80 passed`, as they should be once PKM-5 lands. On the merge, the Pokémon sets (A, `tests/cards/pokemon`, and four server files) → `16 failed, 563 passed, 7 xfailed`: the 14 XPASS and the two flips below, nothing else.
4. **Hidden cards.** (a) `test_a_drawn_card_writes_no_line`, `test_a_mulligan_names_no_card`, `test_prizes_taken_name_no_card` (each Prize card a Charizard ex; the line holds no card and no "Charizard"), `test_ultra_balls_search_names_no_card`: pass at head; the three that expect a line fail at the base. (b) `test_no_line_names_a_card_out_of_sight_in_a_whole_game` (a seeded game to its end, a collector as `session.on_state_change`): passes at head and on the PKM-5 merge; passes at the base (the person's own lines only), as its docstring says.
5. **Nothing deleted has a caller.** `git grep -n -E "_check_and_log_kos|_move_log" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints six lines, all Finance's, Minecraft's and Yu-Gi-Oh!'s own `_move_log` (`finance.py:196,235`, `mc.py:117,120`, `ygo.py:157,162`, each defined in and called by its own adapter class). Scoped to this game, `git grep -n -E "_check_and_log_kos|_move_log" HEAD -- src/server/modes/pkm.py src/server/modes/pkm_log.py 'tests/test_pokemon*.py'` prints nothing (exit 1). `git grep -n -E "def (on_human_prompt|add_log)|_ICONS" HEAD -- src/server/modes/pkm.py` prints nothing (exit 1). `.add_log(` is called only in `ygo.py:87,100`, Yu-Gi-Oh!'s own method (`ygo.py:284`).
6. **Lint.** `ruff check --isolated --select F --output-format concise src/server/modes/pkm.py src/server/modes/pkm_log.py tests/test_pokemon_log.py tests/test_pokemon_server.py` → `All checks passed!` (base: 0 on `pkm.py` and `tests/test_pokemon_server.py`).
7. **Pokémon tests, three runs at head.** Set A (`tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py tests/ai/pokemon`): `451 passed, 21 xfailed` three times (base `371 passed, 7 xfailed`; +80 passed and +14 xfailed, the new file). Set B: `2 failed, 150 passed, 7 xfailed` three times (base `152 passed, 7 xfailed`; the 2 are the flips). Every id had the same outcome in all three runs of each set. `scripts/ci_quick.sh --base 876b24019 pokemon` → `534 passed, 28 xfailed`, `ci_quick: pokemon passed.`, exit 0 (base `454 passed, 14 xfailed`, exit 0).
8. **Imports.** `python3 -c "import src.server.main"` → exit 0.
9. **The recording.** Below: only `game_log` differs.
10. **suite_diff.** Below.

## Open items, reproduced at the base

- An answered choice writes no line (§4.12 item 23): base run of `test_a_persons_answer_writes_its_line_once[*]` shows only "Turn 1 - Human's turn." and "Human played <card>."; the person's promotion is missing from the base run of the bot-turn test. Head: each answer whose event reaches the log at this head writes its line once (Nest Ball, Rare Candy, Switch, Potion, Tool, promotion); the opening, Ultra Ball and Super Rod need PKM-5's events and pass on the scratch merge.
- `_check_and_log_kos` and the bot's unlogged turn (wave-3 integration): the brief writer's `probe_server_log.py` at the base gives 6 lines, the person's turn and end lines only, while the event log held the bot's 2 Supporters, 3 Items, 1 bench, 2 attacks, 2 damage events and 1 knockout. Deleted; the knockout line comes from `PKM_KNOCKOUT` for either seat.
- A number in the text and in `amount` (FE-1): base recorded game, 6 attack lines with both; head 0 lines set `amount` (every template test asserts `amount is None`).

## The recording

Recorded with `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>` at the base (equal to `load_fixture("pokemon")`, 116 snapshots), after step 2, after step 3 and at the head (twice, byte-identical; equal to step 3, since `e9eb4ec32` changes a line only PKM-5's events reach). Compared path by path:

- Base → step 2: 116 → 116 snapshots, every differing path under `state.game_log` (0 outside). Whole-log diff: removed the person's 13 "Turn N - Human's turn.", 6 "attacked with" and 6 "ended their turn" lines; added 13 "Turn N: Human." and 13 "Turn N: AI Opponent." lines, the person's 7 attack, 7 damage, 2 switch and 1 knockout lines, and the bot's 9 Trainer, 2 switch, 6 attack, 6 damage, 6 knockout and 1 bench lines. Counterfactual (step-2 source reversed): equal to the base recording, byte for byte.
- Step 2 → step 3: every difference under `game_log`; removed the person's 13 Energy, 6 Basic-from-the-hand and 5 retreat lines, added none. Counterfactual (step-3 source reversed): equal to the step-2 recording.
- Line counts at the game's end: base 63, step 2 111, head 87, head with PKM-5 merged 126. "Names" count: 0 at head, 0 merged.
- On the scratch merge, the recording against PKM-5's own head recording (100 snapshots each): every non-`game_log` difference is an `id` field, and those form a one-to-one renumbering of 62 card ids (the recorder numbers ids by first appearance, and log lines now name some cards earlier).

`tests/server/test_client_state_snapshots.py` here: `1 failed, 14 passed`, the failure `[pokemon]` at snapshot 0, `"Turn 1 - Human's turn." != 'Turn 1: Human.'`. No recording committed; the id is changed on purpose.

## Test ids added or changed in outcome

- Added, passing: the 80 non-xfail ids of `tests/test_pokemon_log.py`.
- Added, strict xfail: `test_the_bots_move_writes_its_line[energy|basic|evolution|retreat]`, `test_the_persons_move_writes_its_line_once[energy|basic|evolution|retreat]`, `test_the_prizes_after_a_knockout_are_one_line`, `test_the_bots_promotion_writes_its_line`, `test_the_opening_is_one_line_per_seat_after_both_chose`, `test_the_first_player_is_one_line`, `test_ultra_balls_discards_and_search_write_their_lines`, `test_super_rods_answer_writes_its_line`.
- Passed → failed, on purpose: `tests/server/test_action_result.py::test_the_answer_is_the_engines[taken]` and `[not-reporting]`, from `0120c2f8b`. Their stubbed turn manager applies no move, and the attack's line now comes only from the engine's `PKM_ATTACK_DECLARE`. Expectation for the wave's integration: with the Pokémon stub, `logged` is `False` in all four cases; the contract that a move's `log` lines are written only when the engine answers ok is proved on a mode that still passes them (`src/server/modes/mc.py:118`, `finance.py:197` or `ygo.py:158`).
- Passed → failed, on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` (above).

## The whole suite

Made at `e9eb4ec32` by the run's `remote_suite.sh` (the same Linux box and script as the base files, made at `876b24019`), compared by the run's `suite_diff.py` with `--deleted` empty (no test deleted):

- Base `249 failed, 16693 passed, 216 skipped, 158 xfailed`; head `252 failed, 16770 passed, 216 skipped, 172 xfailed`.
- `17316 base ids, 17410 after, 97 differences`:
  - 94 `NEW`, all `tests/test_pokemon_log.py`: 80 passed and the 14 strict xfails (written as `skipped` in the XML).
  - 3 `CHANGED`, passed → failure, each on purpose: `tests.server.test_action_result::test_the_answer_is_the_engines[taken]` and `[not-reporting]` (the flips above) and `tests.server.test_client_state_snapshots::test_client_state_matches_recording[pokemon]` (the recording).
- The direct runs (`base_direct.txt` against `after_direct.txt`): identical.
- The 3 changed ids rerun here, twice at the base checkout (`3 passed`, `3 passed`) and twice at this head (`3 failed`, `3 failed`): not flaky. The 94 new ids ran three times here in set A with one outcome each.

## Not done

- Proof 5's first grep, as written, cannot print nothing: three other modes define their own `_move_log`. Shown scoped instead (proof 5).
- Nothing else in the brief is left undone.

## Breaks for others

- PKM-7: map the icon keys `evolve`, `energy`, `retreat`, `status`, `coin`, `prize` through `ActionLog`'s `icons` prop; replay the bot's lines paced (each line's `player` is the bot's seat and `turn` the bot's turn, so the kit replays them to the person).
- PKM-7 (`pkm.py`, §4.12 item 24): a move sent while the person's own choice is open still answers "No pending action expected"; "Choose first: <prompt>" would read better.
- PKM-7: today's panel (`gameLogShared.ts:iconForEvent`) reads the new `setup` line as "set" (📌) and gives `prize`, `status`, `coin_flip`, `switch`, `promote`, `opening`, `mulligan`, `reveal` and `checkup` its default glyph.
- The wave's integration (with PKM-5 merged): remove the 14 strict xfail marks (all pass on the merge); re-record `pokemon`; apply the two `test_action_result.py` flips above.
- SRV-3 (`src/engine/mode_adapter.py`) or the wave's integration, then the Pokémon track: **a served Pokémon match always gives the person turn 1, whatever the coin says.** `PokemonTurnManager.setup_game` flips the coin and sets `turn_order` and `first_player_id`, then `GameSession.start_game` calls `Game.start_game`, which calls `set_turn_order(player_ids)` (`src/engine/game.py:915-916`): the Pokémon engine adapter has `delegates_start_to_session` but not `skips_turn_order_setup` (`mode_adapter.py:668-716`; Yu-Gi-Oh!'s has both, `:743-746`). Probe, served matches of seeds 1-8: seeds 7 and 8 "coin says bot goes first; turn 1 is the person's". So when the coin picks the bot, the person plays first and is not held by the first turn's rules (no draw, no Supporter, no attack), which `is_first_players_first_turn` applies to the bot's id; this is the cause of the play notes' break 7 ("the first-turn rules change from game to game"). With PKM-5 merged, this unit's `PKM_SETUP` line then reads "AI Opponent goes first." above "Turn 1: Human." (the recorded game shows it). Not in this unit's files; the fix changes how every served game plays and its recording.
- SRV-3: its step 4 (a move's `log` lines written before the next push) no longer meets Pokémon, which passes no `log`.
- No owner (the contract's "left out"): the checkup's Burn flip and status removals, and a deck-out's `PLAYER_LOSES`, write no line.
- PKM-5: no contract row was missing or different; every line of the 14 xfails is written from PKM-5's events on the merge. PKM-5's two extra sources: Refinement's `DRAW` writes no line (as every `DRAW`), and Thunderbolt's one `PKM_DISCARD_ENERGY` per Energy falls under the run rule (one line, as the two-discard test shows); neither card is in the recorded game.
