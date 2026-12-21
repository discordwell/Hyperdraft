# PKM-8: Pokémon's port, its registry and the first bot on the planner

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4, CORE-5 and PKM-7 have merged there, not from `hd-bots`. Needs PKM-5 (wave 5: evolution stacks, the SV pool), CORE-3 (wave 3: the planner, determinization, the evaluation), CORE-2 (the ladder) and PUZ-pkm (wave 2: the puzzle file), all merged at the wave's base `910384974`; and, from this wave, CORE-4 (the fork's pickler, the calibration under `src/ai/core/`, `bench`'s meter on the reference machine, `tests/time_bounds.py`), CORE-5 (the planner's merge and re-plan floor) and PKM-7 (the coin, the Energy a move discards as a field of the move, the board's offers, the deck-out's event). Runs beside the other late units; no unit that builds beside it shares a file with it. Later units that build on it: PKM-9 (W7: the opponent reply and determinization, the bar, then the swap that seats this bot and deletes the legacy one), PKM-10 (W8: decks retuned with Hard on both seats). Plan: `docs/draft-door/PLAN.md` §4.7 row PKM-8; §1.2 to §1.8; §1.10; §4.5 (the late units); §4.14 item 39; §5 (the rows on fork cost, replay determinism and strategy fusion). Brief written 2026-12-15. Every line number below was read at `910384974`; the cut moves some of the files CORE-4, CORE-5 and PKM-7 changed, so read those at your cut.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Pokémon's bot today is the legacy rule list (`src/ai/pokemon/adapter.py`, 1,835 lines and seven helper modules), which a first-time player watched strand a Riolu with no Fighting Energy, retreat into nothing for five turns, skip a free knockout, drag an Energy-less Pidgey out with two Boss's Orders, and stack six Water on one Lapras (`pokemon.play.md`, "What the bot did that a person would find stupid or unfair"). It won 6-1 on Water's Weakness, not on a plan. It also takes a retreat target from a context it built at the turn's start, so it asked 15 times in 20 games to retreat to a Pokémon no longer on its Bench, and it retries a refused Ultra Ball on every pass (PKM-3; the recorded game shows it at point 13).

This unit gives Pokémon what every game's new bot stands on (PLAN §1.2-1.3): a port (decisions, legal actions, apply, the seat's view, the outcome, the redeal, the game's own facts), a ladder registry, and a first bot on the shared planner at Regular and Hard. The bar and the swap are PKM-9's. No player meets this bot yet.

What a caller sees when it is done:

- **`src/ai/pokemon/port.py`: `PORT`, Pokémon's `GamePort`.** A whole game steps one decision at a time through `PORT.apply`, with no turn manager loop and no server: the turn's start and end run as the server's turn does, a knockout's promotion and every card's choice are decisions of the seat that owes them, and the Energy a move discards is a field of the move (PKM-7). `PORT.legal` lists disabled moves with the engine's reason, the same list the board reads (`mode_state`'s offers, PKM-7).
- **A fork of a live game plays on without touching it.** A fork of a served match, a person's action pending, holds no session and plays to its end, with every bot seat's choice answered through the port (the server's `PokemonSeatBots` is cut by the fork). The cards beneath an evolved Pokémon stay where they are.
- **A world is dealt from the seat's view alone:** the opponent's hand, library and Prizes pooled; the seat's own library and Prizes pooled (a seat cannot see its own Prizes); no beneath-card, Energy, Tool or discard moves.
- **The same seed gives the same game twice**, in two processes with different `PYTHONHASHSEED` and with the id stream disturbed, so the ladder replays.
- **`src/ai/pokemon/registry.py`** puts Pokémon on `scripts/ladder.py`: the served pairings, the rungs `random`, `regular`, `hard`, `legacy`, `legacy-medium`, `legacy-easy`, and caps measured as PLAN §1.10 says.
- **`src/ai/pokemon/bot.py`: `Bot(seat, difficulty, rng)`**, the planner bot with Pokémon's evaluation (`features.py`, `weights.json`), a cheap prior, and the opening as a scripted line (`plans.py`). It takes its targets from the position it acts on and never sends a refused action. It passes the play note's blunder positions.
- **The costs PKM-9 budgets on:** a fork, a redeal, an apply, `legal`, `state_digest` with facts, and the evaluation, per call, at turns 4, 8 and 12; a Hard and a Regular plan's time on the reference machine.

What does not change: how Pokémon plays (no rule; the turn's steps are moved, not changed, and every recording and corpus stays as it was), the server (it still seats the legacy bot until PKM-9), the legacy bot, the puzzle file's positions, `expect`s and `avoid`s.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (the package layout), §1.3 (the port, the fork test, the redeal test: read every bullet), §1.4 (the search, the budgets and the time targets), §1.5 (the evaluation), §1.7 row Pokémon, §1.8 (card knowledge), §1.10 (the ladder; the bar is PKM-9's, but read what it will measure);
  - §2.1 (the proof rule); §2.5, the last bullet ("Every engine that gets a port: its fork test and its replay-determinism test, before its planner");
  - §4.2: "Files", "Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Puzzle files move with the change", "New test files", "Late units", "Proof greps";
  - §4.3 rows `src/ai/core/*` (CORE-4 and CORE-5 this wave; a port reads it) and `tests/time_bounds.py`;
  - §4.5's late-unit table (row PKM-8); §4.7 rows PKM-7 to PKM-11; §4.14 item 39;
  - §5, the rows "Fork cost and coherence", "Whether id values or string hashing change play" (PKM-8's replay test finds which line orders by id in Pokémon), "What redeal and replays cost per game", "Whether one search world picks lines that hold up in the others".
- `docs/draft-door/games/pokemon.md`: §2 "How it is played well" (lines 41-120), §3 "The bot today" (lines 121-211), §4 "A bot for this game" (lines 212-310: known and hidden, width and depth, the evaluation's terms), §7 U12 and U13 (lines 608-621). Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/pokemon.play.md`: "What the bot did that a person would find stupid or unfair" (lines 225-259).
- `docs/draft-door/wave-2/PUZ-schema.md`: "The normalized action", "How a bot passes a position" (lines 121-127), "How a consuming bot unit uses the file" (lines 211-215). `docs/draft-door/wave-2/PUZ-pkm.md`, whole.
- Reports:
  - this wave's `reports/CORE-4.md` (the fork as built, the calibration module's name, the meter, `fork_cost` and `assert_fork_is_cheap`), `reports/CORE-5.md` (the merge rule, the re-plan floor) and `reports/PKM-7.md` (the Energy field's name and refusals, the offers' function and `mode_state` fields, the turn order, the deck-out's `PLAYER_LOSES`, the Burn flip's events), at your cut;
  - `wave-5/reports/PKM-5.md`: "The data shape as built" (`pokemon_stack`, the Stadium's use, `stadium_used_this_turn`) and "Breaks for others";
  - `wave-5/reports/SCP-7.md` and `wave-4/reports/SCP-6.md`: a port and a planner bot on a shared-engine game, built and measured (the cost table, the budget, the bot positions, the shards); `wave-5/reports/FIN-7.md`: a registry with a legacy driver;
  - `wave-3/reports/CORE-3.md`: "The shapes as built" and "Choices the brief left open" (replays match actions by `Action.id`); `wave-2/reports/CORE-2.md`: the registry contract;
  - `wave-2/reports/PUZ-pkm.md`: how the loader reads Pokémon.
- The code (at your cut; line numbers at `910384974`):
  - `src/ai/core/port.py` (140 lines, whole), `src/ai/core/fork.py` (`fork`, `fork_for_seat`, `fork_world`, `redeal_pools` `:114-143`, `state_digest`, `closure_census`), `src/ai/core/planner.py` (the docstring `:1-63`, `PlannerBot`), `src/ai/core/budget.py`, `src/ai/core/determinize.py`, `src/ai/core/evaluate.py`, `src/ai/core/seeds.py`, `src/ai/core/bench.py` (the docstring `:1-72`: the registry contract; `play_port` `:153`; `RandomLegal` `:135`; `RefusedAction` `:131`), `scripts/ladder.py`. `tests/time_bounds.py` at your cut (CORE-4's).
  - Models: `src/ai/scp/{port,bot,registry}.py` and `src/ai/mtg/port.py` (shared-engine ports: `redeal`, `facts`, `outcome`); `src/ai/finance/registry.py` (a legacy seat in a port match, `:1-30`); `src/ai/cats/registry.py` (bots kept off the game, `Match`). Tests: `tests/ai/mtg/test_fork.py`, `test_redeal.py`; `tests/ai/finance/test_fork.py` (`test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session`, `:126`), `test_replay.py`; `tests/ai/core/test_planner.py:205-240` (the same view, the same choice).
  - `src/engine/pokemon_turn.py`: `setup_game` `:94-158`, `run_turn` `:160-223`, `_run_draw_phase` `:225-257`, `_run_human_turn` `:259-288`, `_await_human_choices` `:290-316`, `_check_pokemon_knockouts` `:715-720`, `check_win_conditions` `:722-764`, `_reset_turn_flags` `:766`, `_choose_opening` `:874`, `_place_opening` `:911`, `_emit` `:973`, `_is_game_over` `:980-986`, `_emit_turn_start` `:988`, `_emit_turn_end` `:1003`, `_run_ai_turn` `:1032-1049`.
  - `src/engine/pokemon_legal_actions.py`: `refusal_reason` `:373`, `legal_pokemon_actions` `:407` (it numbers its ids by position, `a000`, `a001`, ...), `apply_pokemon_action` `:499`, `visible_pokemon_packet` `:559`; and the offers' function PKM-7 adds.
  - `src/engine/pokemon_choices.py` (136 lines, whole: `open_choice`, `default_answer`, `choice_kind`) and `src/engine/pending_choice_helpers.py:221-260` (`create_choice_and_resolve`: a bot seat's choice is answered inline through the turn manager's handler; any other seat's is left on `state.pending_choice`).
  - `src/engine/pokemon_stack.py` (97 lines, whole: a card beneath is zone `BATTLEFIELD`, in no zone list, reached by `evolved_from_id`). `src/engine/pokemon_combat.py`: `declare_attack` `:97`, `calculate_damage`, `handle_knockout`, `open_owed_promotion`. `src/engine/pokemon_energy.py`, `pokemon_status.py`.
  - `src/server/modes/pkm.py:33-50` (`PokemonSeatBots`, which the fork cuts) and `:59-89` (`setup_game`).
  - `src/ai/pokemon/adapter.py`, read only: `PokemonAIAdapter.__init__` `:154`, `make_choice` `:169`, `take_turn` `:728`; its draws on the global `random` (`:913`, `:987`, `:992-993`, `:1034`, `:1537`, `:1546`, `:1767`, `:1775-1776`, `:1805`).
  - `scripts/play/pokemon_codex_match.py:179-227` (`begin_turn_if_needed`, `end_turn`: a second copy of the turn's steps, PKM-9's to remove) and `tests/test_pokemon_rng.py:100-140` (`play_transcript`).
  - `tests/ai/pokemon/` whole: `puzzle_setup.py` (617 lines; `legal_now`, `apply_now`, `seat_view`, `_listed` forks each Trainer that may open a choice), `puzzles.yaml` (22 positions: 9 blunders, 13 play-well), `test_puzzles.py`.
  - `src/cards/pokemon/sv_starter.py`: the two served decks (`make_fire_deck` `:1344`, `make_water_deck` `:1370`).

## Files you own

From the plan's row, "new files in `src/ai/pokemon/`":

- New `src/ai/pokemon/port.py`, `features.py`, `weights.json`, `plans.py`, `bot.py`, `registry.py`. Not the legacy files beside them (`adapter.py`, `scoring.py`, `biases.py` and the rest; PKM-9 deletes them).
- `tests/ai/pokemon/*` (the planner's file table gives the folder to this unit): new `test_port.py`, `test_fork.py`, `test_redeal.py`, `test_replay.py`, `test_registry.py`, `test_bot.py`, `test_bot_puzzles.py`; `puzzle_setup.py` only to move `legal_now` and `apply_now` onto `PORT` if you choose to (PUZ-schema line 214), never a position's `expect` or `avoid`.
- Beyond the row: `src/engine/pokemon_turn.py`, the turn's start and end as synchronous steps (see "Scope against the plan's row"). PKM-7 held this file earlier in the wave; a late unit may hold a file a unit it waits for held (PLAN §4.2, "Late units").
- Your report: `docs/draft-door/wave-6/reports/PKM-8.md`.

## Scope against the plan's row

- **The turn's start and end become synchronous steps of the engine.** PLAN §1.3: "the async whole-turn managers (Hearthstone, Pokémon, Minecraft, SCP) are cut into decisions in their port units". `run_turn` (`pokemon_turn.py:160-223`) is async because it awaits the bot's turn and a person's answers; around that main phase it sets the active player and the turn counters, resets the turn's flags, emits `TURN_START`, draws (or ends the game on a deck-out), and after it runs the checkup, the knockouts, any promotion owed, `TURN_END`, and moves to the next seat. A fork has no loop to run, so the port must run those steps itself. Written in the port they would be a third copy (the Codex referee's `begin_turn_if_needed` and `end_turn` are the second, `pokemon_codex_match.py:179-227`). So they become synchronous methods of `PokemonTurnManager` (names yours, for example `begin_turn(player_id)` and `end_turn()`), which `run_turn` calls around its main phase and the port calls on a fork. Nothing in how a game plays changes: every recording and corpus is unchanged (proof). HS-9 does the same for Hearthstone this wave. The referee's copy is PKM-9's to remove (its row holds `pokemon_codex_match.py`); name it in your report.
- **A search is a chance action, its pick a later decision.** PLAN §1.3 asks that targets be fields of the action. For a choice over public things (Switch's and Boss's Orders' Benched Pokémon, Potion's target, a Rare Candy pair, a Tool's holder, Super Rod's picks from the discard, Ultra Ball's two discards from the hand), the port lists the play once per option, the option in `targets`, as the puzzle loader does. A search of the library (Nest Ball's target, Ultra Ball's search) cannot be: which Basics are in the library and which are Prizes is hidden from the seat, so listing "Nest Ball → Charmander" on the true game would tell the planner where its Prizes are. The play is listed once, marked `chance`; the pick is a `choice` decision of the same seat. The planner plays a line up to and including its first chance action and plans again (§1.4 step 5), so it sees the pick when the search has shown it.
- **The bar and the opponent's reply are PKM-9's** (U13). This unit's bot has the evaluation, a prior and no threat term, or the cheapest one a position needs (name which). It measures a first reading of the ladder on tuning seeds (step 9), which gates nothing.

## Decided by the coordinator

PLAN's decisions of 2026-12-15 (§4.2, §4.3, §4.5); they override anything else here.

- **Your base is the wave's branch at your cut**, after CORE-4, CORE-5 and PKM-7 merged into it. Your report names that commit. Your proofs run against it; your suite_diff base files are made at it (the run's prompt names them, or you make them first, before your first change).
- **Every fork test reads its time through `tests/time_bounds.py`** (CORE-4's at your cut: `fork_cost`, `assert_fork_is_cheap`, both clauses: no slower than a deep copy, and at most 15 ms of CPU at turn 8 on the reference machine). There is no waiver: `DEEP_COPY_CLAUSE_WAIVED` is gone once CORE-4 merged, and you add no mark of your own. If Pokémon's fork fails either clause at your cut, report the numbers: PLAN §1.3 then gives Pokémon a fork of its own before its bot is held to a time.
- **Times are read on the reference machine** (PLAN §4.2): a time you report goes through `tests/time_bounds.py` or `bench`'s meter (CORE-4), never raw wall time.
- **A core change you need** (the planner, the fork, the port's types) goes in your report; the coordinator assigns it (PLAN §4.3).

## Do not touch

- `src/ai/core/*`, `tests/ai/core/*`, `tests/time_bounds.py`, `scripts/ladder.py`.
- The legacy bot: `src/ai/pokemon/{adapter,scoring,biases,lethal,trainers,context,choices,attacks,brv_spice_scorers,brv_spice_attack_scorers}.py`, `src/ai/pokemon_adapter.py` (PKM-9). The registry wraps the legacy bot; it does not change it.
- `src/engine/pokemon_*.py` other than `pokemon_turn.py`'s turn steps; `src/engine/mode_adapter.py`; `src/cards/pokemon/**` (PKM-10). A rule the port or the bot needs changed goes in your report.
- `src/server/**`, every frontend file, `scripts/play/**`, `.claude/**`.
- `tests/ai/pokemon/puzzles.yaml`'s positions, `expect`s and `avoid`s, and `tests/ai/pokemon/test_puzzles.py`'s checks. A position you believe wrong is changed only with a reason from the notes or the rules, named in your report (PUZ-schema line 215). Your bot may not pass by changing what a position expects.
- `tests/test_pokemon_*.py` (PKM-7's this wave), `tests/server/**`, `tests/fixtures/**`, `tests/play/**`: never commit a recording or a corpus. `CLAUDE.md`.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives; `<scratch>` is your folder in it, `hd/w6/PKM-8/`, with your `notes.md`. Do the steps in this order and commit each green step on its own. Steps 1 to 4 build and prove the forward model before any bot.

### Step 0. Reproduce at your cut (no commit)

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon tests/test_pokemon*.py tests/cards/pokemon tests/ai/core tests/server/test_client_state_snapshots.py tests/play/test_walk_pokemon.py tests/test_pokemon_rng.py`; keep the output.
2. Record Pokémon to scratch (`PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.cut.json`) and walk the Pokémon corpus seeds PKM-7 committed (`python3 -m tests.play.walk pokemon --seed <n> --out <scratch>/walk.cut/`).
3. `ruff check --isolated --select F --output-format concise src/engine/pokemon_turn.py`; keep the count.
4. Probes, each your own script in `<scratch>`, at `nice -n 19`:

   | Probe | Expect (a guess where not measured) |
   |---|---|
   | a seeded Fire-against-Water game played by `play_transcript`'s bots to turns 4, 8 and 12: `fork(g)`'s and `deepcopy(g)`'s cost through `tests/time_bounds.fork_cost` | not measured for Pokémon on the cloudpickle fork; a deep copy was 6.2-6.4 ms at turn 6 (`pokemon.md` §4), before CORE-4 |
   | the same game: `closure_census(fork(g), g)` | `(0, n)`: SV cards register no interceptors in play, but a Stadium does (Artazon, PKM-5) |
   | a fork of a served match (`tests.server.test_mode_loop.new_match("pokemon")`) at the person's main decision: the fork's `turn_manager.pokemon_ai_handler`, `human_action_handler`, `human_choice_handler` | each `None` (the fork cuts `src.server`); in the fork, a bot seat's Trainer choice is left on `state.pending_choice` |
   | an evolved Pokémon (Squirtle, Wartortle, Blastoise ex) in a fork: `cards_beneath` | both lower cards, zone `BATTLEFIELD`, in no zone list, linked by `evolved_from_id`, in the fork as in the original |
   | `Player.stadium_used_this_turn` on a fork after Artazon's use (constructed) | kept by the round trip; not a declared field of `Player` |
   | `legal_pokemon_actions` on two worlds of one position that differ only in the opponent's hand order | the same ids (`a000` ...) name different moves only if the seat's own lists differ; record whether an id is stable for one move across worlds |
   | the legacy bot (`legacy` tier, `hard`) over 20 seeded games: the retreats it asks for a Pokémon no longer on its Bench, and the refused actions it sends again | PKM-3 counted 15 stale retreats in 20 games and a refused Ultra Ball retried each pass |

### Step 1. The turn's steps, synchronous (`src/engine/pokemon_turn.py`)

1. Move the steps around `run_turn`'s main phase into synchronous methods of `PokemonTurnManager`, which `run_turn` calls (Scope). Their order stays exactly `run_turn`'s: the active seat and the counters, the turn's flags, `TURN_START`, the draw or the deck-out; then, after the main phase, the promotion owed by the main phase's knockouts answered before the checkup, the checkup, its knockouts and their promotions, `TURN_END`, the next seat. A step that would wait on a person's or a bot's answer stops there and resumes when the choice is answered: say how (for example, `end_turn` returns while a promotion is owed, and is called again).
2. Nothing else changes: no event is added or removed, no rule moves.
3. **Proof for this step:** the Pokémon recording at your head equals `pokemon.cut.json` byte for byte; the Pokémon walks equal `walk.cut/`; `tests/test_pokemon*.py`, `tests/cards/pokemon`, `tests/test_pokemon_rng.py` and the server's Pokémon tests give step 0.1's outcomes.

### Step 2. The port (`src/ai/pokemon/port.py`)

`PORT` implements `GamePort` (`src/ai/core/port.py`), on the shared `Game` engine.

1. **`decision(game)`.** None once the game is over (`check_win_conditions`, `has_lost`). A seat owing `state.pending_choice` decides first: `choice` (a promotion, a Trainer's pick after its play, a search's pick, the opening if a seat is asked). Otherwise the active seat's `main`. The mulligan is forced by the rules and is no decision.
2. **`legal(game, d)`.** At `main`: the board's offers (PKM-7's function), each an `Action`: `kind` the move's type lowercased without its prefix, `source` the card or Pokémon, `targets` the move's targets, `modes` the attack's index, the Energy a move discards as PKM-7 names it, `disabled_reason` for a refused move, `chance` where it draws, searches, shuffles a library, flips a coin or takes a Prize the seat cannot see (Professor's Research, Iono, Judge, Nest Ball, Ultra Ball's search, Super Rod's shuffle, Confusion's flip, an attack that may knock out). A Trainer whose choice is over public things is listed once per option (Scope). At `choice`: each answer the pending choice takes, a several-card pick as one action per set it allows (or the card's own pick where the sets are too many: say where you capped it and why).
   - **Ids are stable across worlds.** `legal_pokemon_actions` numbers its moves by position (`a000`, ...). An `Action.id` built that way names different moves in two worlds whenever the lists differ, and the planner's replays match actions by `Action.id` (CORE-3), so a line would stop or misplay in the other worlds. Build each id from the move's type and the ids of the objects it names, which the seat sees in every world of one position.
3. **`apply(game, a)`.** At `main`: `apply_pokemon_action` with the move's payload; a listed option's target answers the choice the play opens; an accepted End turn or attack runs the turn's end and the next turn's start (step 1's methods), stopping at a choice owed. At `choice`: `game.submit_choice`, then the knockout check, as `_run_human_turn` does after an answer. Returns `Result(ok, reason, events)`; a refused action changes nothing.
4. **`view(game, seat)`.** What the seat may see, with no raw id (as `puzzle_setup.seat_view` does): both boards (each Pokémon's name, HP left, damage, Energy by name, Tool, statuses, the cards beneath it, whether it was played or evolved this turn), both discard piles, the Stadium, the turn's flags of both seats (`stadium_used_this_turn` read as an attribute), Prizes left, hand, library and Prize counts, the seat's own hand by name, the turn and phase, who went first. Two true states the seat cannot tell apart give one `View`.
5. **`outcome(game)`.** The winner, the cause (Prizes, no Pokémon in play, deck-out: the deck-out's `PLAYER_LOSES` PKM-7 makes reach the log names it), the turn.
6. **`known_lists(game)`.** Each seat's decklist by card name (both decks are public: the door deals Fire and Water, `sv_starter.py:1344`, `:1370`).
7. **`facts(game)`.** What `state_digest` cannot read (PLAN §1.3; PUZ-pkm: 5 more counters left the digest equal): each Pokémon's damage counters, attached Energy (by name, in order), Tool, statuses, the cards beneath it, `turns_in_play` and `evolved_this_turn`; per seat the turn's flags, `stadium_used_this_turn` (read with `getattr`, default false), `prizes_remaining`; the turn state (phase, first player, game turn count, active seat). JSON values only.
8. **`redeal(fork, seat, rng)`.** `redeal_pools(fork, seat, rng, [[library_<seat>, prize_cards_<seat>], [hand_<opp>, library_<opp>, prize_cards_<opp>]])`, which also reseeds `state._rng`. Pin nothing the seat has not seen; a card in play, beneath a Pokémon, attached, in a discard pile or in the Stadium zone is in no pool. A seat that has searched its library knows which of its cards are Prizes; keeping that is optional (a weaker belief is never a leak): say what you chose.
9. **The fork answers its own choices.** The server's `PokemonSeatBots` (`pkm.py:33-50`) is cut by the fork, so a bot seat's choice in a fork is left on `state.pending_choice`; `decision` names that seat and `legal` lists its answers. Check it on a fork of a served match (step 3).
10. **Tests** in `tests/ai/pokemon/test_port.py`: `legal` holds exactly the moves `apply` takes at 200 seeded positions (each listed enabled move is taken; each disabled one is refused with its reason and changes nothing); a public-target Trainer is listed once per target; Nest Ball is listed once, `chance`, and its pick is a `choice` decision; the Energy field is listed per set where it matters (PKM-7's constructed position) and once where it does not; an id names one move in two worlds of one position; a whole random-legal game plays through `bench.play_port` to its end with no `PortError`.

### Step 3. The fork test (`tests/ai/pokemon/test_fork.py`)

PLAN §1.3, every clause, as `tests/ai/mtg/test_fork.py` and `tests/ai/finance/test_fork.py` hold them:

- after 8 seeded turns, no closure cell of the fork points into the original (`closure_census`);
- stepping the fork two turns through `PORT.apply` leaves the original's `state_digest(g, PORT.facts(g))` unchanged;
- a fork of a served match held by a live `GameSession` with a person's action pending succeeds, holds no reference to the session, and plays on to its end through `PORT`, every bot seat's choice answered through the port;
- the round trip's cost at turns 4, 8 and 12 through `tests/time_bounds.fork_cost`, and `assert_fork_is_cheap` at turn 8 (both clauses, no mark);
- **regression test** (PKM-5's finding): a fork keeps every card beneath every evolved Pokémon, by name and link, and the fork's evolved Pokémon knocked out puts its whole stack in its discard pile in the fork and nowhere in the original. The module is new, so it cannot fail at the base: show it bites with a planted fault (a fork whose port drops the beneath-cards from `facts`, or a redeal that pools a zone holding one), then restore.

### Step 4. The redeal and replay tests (`test_redeal.py`, `test_replay.py`)

- Over 50 redeals of a mid-game position: each library's top 5 cards, each seat's Prize cards and the next 3 draws of `state._rng` match the true game's no more often than chance (`tests/ai/mtg/test_redeal.py:73`'s form).
- Two true states the seat cannot tell apart (the opponent's hand differs; the seat's own Prizes differ) deal one world digest from one `rng`.
- **Regression test** (the row): a redeal leaves every beneath-card, every attached Energy and Tool, both discard piles and the Stadium where they were, by id and zone. Shown to bite with a planted pool that holds a beneath-card.
- The redeal's cost for each seat, recorded.
- **Replay:** one seeded random-legal game and one seeded legacy-against-legacy game through the registry replay to one id-free digest in two processes under `PYTHONHASHSEED` 1 and 2; and again with the id stream disturbed (a few extra `new_id()` draws between moves). PLAN §5: a line that orders by raw id in Pokémon (a guess: a tie between same-named cards) makes the second fail; find it. A tie in a file you hold is fixed with a stable order; one in another file goes in your report with the fix.

### Step 5. The registry (`src/ai/pokemon/registry.py`)

The contract of `bench.py:3-16`, as `src/ai/cats/registry.py` and `src/ai/finance/registry.py` meet it:

- `GAME = "pokemon"`; `pairings()`: the served pairings, Fire against Water and Water against Fire (the door deals one of each, `routes/match.py:518-523`); `deck_list(deck)`.
- `BOTS`: `random` (`RandomLegal`), `regular` and `hard` (`Bot`, step 6), `legacy` (the legacy bot's `hard` tier, the served Hard, frozen under that name until PKM-9's swap), `legacy-medium`, `legacy-easy`.
  - The legacy bot draws on the global `random` (the lines in "Read first"). A run must replay: give each legacy bot its own `random.Random(bot_seed)` stream, swapped in around each call (`random.getstate()`/`setstate()`), or another way that leaves the global `random` as it found it; say which.
  - A legacy seat plays its turn as the server plays it: its `take_turn` on the real game, its own choices through its `make_choice` (a seat in `ai_players` with a handler kept off the game, so no fork copies it, as Cats' `Match` keeps its bots). A port bot's seat plays one decision at a time through `PORT`. Write the answer table in the docstring, as Finance's does (`finance/registry.py:19-30`).
- `build_match`, `play`, `casts`, `in_play`, `digest` (id-free, from the event log).
- `CAPS`: measured as PLAN §1.10 says (1.5 times the longest game; 1.5 times the most bot calls in one game) over legacy-against-legacy and random-against-random runs on run seed 1; write how in the docstring.
- **Tests** (`test_registry.py`): one pair of each rung against `legacy` finishes with no error, each record naming its bots by seat; a `random` pair replays under two `PYTHONHASHSEED`s; the legacy wrapper leaves the global `random`'s state as it found it.

### Step 6. The bot (`features.py`, `weights.json`, `plans.py`, `bot.py`)

The bot is CORE-3's `PlannerBot` (with CORE-5's merge) with Pokémon's evaluation, prior and solvers, as `src/ai/scp/bot.py` builds SCP's.

1. **Evaluation** (`features.py`, `weights.json`), from `pokemon.md` §4: the Prize difference; the race (turns for each Active to knock out the other, with Weakness, from the Energy attached); Energy that enables an attack next turn; evolution progress (a Stage 2 ex in play; Rare Candy with a Stage 2 in hand); at least two Benched Pokémon (none loses on the next knockout); Supporters in hand; distance from deck-out; damage on the seat's Pokémon weighted by the Prizes it gives (an ex gives 2). Weights set by hand from the note, each with its reason in `weights.json`'s `"fit"`, as SCP's are. A fit from positions (PLAN §1.5) is allowed, on tuning seeds only; it writes its seed list, the count of positions and the fit beside the weights.
2. **Prior** (`legal` order otherwise): a knockout attack, the evolution and Energy that make one, Boss's Orders onto a Pokémon the Active can knock out, Basics to the Bench, draw Supporters, other plays, retreat, End turn.
3. **Threat.** None, or the cheapest term a position needs (name which); the opponent's reply is PKM-9's (U13).
4. **Choices** (`planner.choose`): a promotion, a Trainer's pick, a search's pick, scored by the evaluation over worlds; a solver only where a position needs one (name it).
5. **The opening** (`plans.py`, PLAN §1.7: "Scripted lines: opening Active and Bench"): the Active that survives longest against the other deck's opening attackers and can attack soonest, the rest of the Basics benched while the Bench has room. Say how the registry and a served match reach it (the opening is chosen in `setup_game`, `pokemon_turn.py:874-946`; a bot seat is not asked today).
6. **The legacy faults, gone by construction:** every target is read from the position the bot acts on, and no refused action is sent twice. Tests: over 20 seeded games of `hard` against `legacy`, the bot's actions refused by `PORT.apply` are 0 (the bench counts a refused action as an error, `RefusedAction`); the bot never names a Pokémon not on its Bench as a retreat's target.
7. **The budget** (`bot.py`'s `BUDGETS`): set from step 2's and step 3's measured costs so that a Hard turn fits 3 s at p95 and any other Hard decision 1 s on the reference machine (PLAN §1.4), Regular a smaller budget of the same bot. Write in the docstring how each number was set (the per-call costs, the copies a plan spends, the estimate, the measured p50 and p95 through `bench`'s meter).
8. **Tests** (`test_bot.py`): the same view, the same choice (CORE-3's test on Pokémon: two true states the seat cannot tell apart, one bot seed, one action, for Hard and for a choice); a seeded game with the new bot on both seats plays to its end through `bench.play_port` with no error; Regular and Hard differ only in their budget.

### Step 7. The positions (`tests/ai/pokemon/test_bot_puzzles.py`)

Every position of `puzzles.yaml` whose `after` units have landed (PUZ-schema line 213), at Hard over bot seeds 0 to 4, and at Regular: build it with the loader, ask `Bot` through `PORT`, map its `Action` to the normalized action (`kind`, `source`, `targets`, `modes`, ...), and check PUZ-schema's rule (line 127): it matches an `expect`, matches no `avoid`, and the `free-ko` twins get one action. The bar's criterion 4 (PKM-9 reads it) asks every blunder position and 90% of the play-well ones: all 9 blunders and at least 12 of the 13 play-well positions here. `pokemon-promote-one-prize` is a `choice` decision. A position the bot fails is reported with its choice, its best line and that line's score beside the expected line's; then the bot is fixed, not the position.

### Step 8. Costs for the next wave

Plain timers (median of 7, through `tests/time_bounds` or `bench`'s meter, never raw wall time) at turns 4, 8 and 12 of three seeded games: the fork round trip, `fork_world`, the redeal per seat, `PORT.apply`, `PORT.legal`, `state_digest` with facts, the evaluation. A `cProfile` of one Hard plan and one Hard choice. The table goes in `bot.py`'s docstring and your report; PLAN §5's "What redeal and replays cost per game" row is set from it.

### Step 9. A first reading of the ladder (reported, not the bar)

On tuning seeds only (`--run-seed 101` to `110`; never run seed 1, the bar's), with the costs measured first and runs over 10 CPU-minutes on the Linux suite box (a copy of `<run scratch>/hd/remote_suite.sh` with its run line changed; one run at a time, at its low priority):

- `hard` against `legacy`, `regular` against `legacy`, `hard` against `random`, `hard` against `regular`, 24 pairs each, and the self-play floor `regular` against `regular`, 24 pairs;
- for each: the paired share and interval, the causes, the cap counts, the fire census of each card, and the bot's p50 and p95 per decision and per whole turn on the reference machine.

This is the reading PKM-9 plans its bar runs from. A share under 0.60 against legacy is a finding for PKM-9, not a failure of this unit; report it with the positions and games that show why.

## Open items the planner gave this unit

Reproduce each in step 0 before you change anything.

| Item | Found by | Step |
|---|---|---|
| Row: `facts` hold each Pokémon's damage counters and attached Energy, which the shared digest misses | PUZ-pkm | 2 (item 7) |
| Row (wave 3): `PokemonSeatBots` lives in `src.server`, which the fork cuts, so in a fork of a served game a bot seat's choices fall to the non-bot fallback; the port answers them itself | PKM-3 | 2 (item 9), 3 |
| Row (wave 3): the bot takes a retreat target from the state it acts on and does not retry a refused action | PKM-3 | 6 (item 6) |
| §4.14 item 39: a fork and a redeal keep the cards beneath a Pokémon public and in place | PKM-5 | 3, 4 |
| §4.14 item 39: `Player.stadium_used_this_turn` is an attribute, not a declared field (`types.py`, which no unit edits); `facts` and the fork read it as one | PKM-5 | 0, 2 (items 4, 7) |
| Row: the port lists the Energy a move discards, which PKM-7 makes a field of the move | PKM-7 | 2 (item 2) |
| §5: which line orders by id in Pokémon | ENG-RNG, T4 | 4 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. For each, the command and the last lines of its output.

1. **The turn's steps change nothing** (step 1.3): the recording and the walks equal step 0.2's byte for byte; the listed Pokémon tests give step 0.1's outcomes.
2. **The regression tests bite:** the beneath-card fork and redeal tests fail under their planted faults and pass restored (paste both runs); the retreat-target and no-retry test on the legacy bot's behaviour is a measurement of the old bot (step 0.4) beside the new bot's 0.
3. **The tests:** `python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon tests/ai/core tests/test_pokemon*.py tests/cards/pokemon` passes, three runs with one outcome per id. Every `tests/ai/*/test_puzzles.py` passes.
4. **The fork:** `tests/ai/pokemon/test_fork.py` passes, with the round trip at turns 4, 8 and 12 and `fork_cost`'s numbers printed (fork, deep copy, ratio, reference ms).
5. **The positions:** `python3 -m pytest -q -p no:cacheprovider tests/ai/pokemon/test_bot_puzzles.py -rA`, each position's action and time printed; step 7's table in your report.
6. **The ladder's first reading:** step 9's table, each run's command and JSON path in `<scratch>`.
7. **The server imports:** `python3 -c "import src.server.main"` exits 0; `python3 scripts/ladder.py run --game pokemon --a random --b random --pairs 2 --out <scratch>/smoke.json` exits 0.
8. **No new lint:** `ruff check --isolated --select F --output-format concise` on `pokemon_turn.py` and every new file: no finding step 0.3's count did not have.
9. **suite_diff** (PLAN §2.1) against the base files made at your cut, the run's prompt naming them (or yours, made at the cut before your first change: `SUITE_TOOLS=<run scratch>/hd/base6 <run scratch>/hd/remote_suite.sh <worktree at the cut> <scratch> cut`). Your head's files: the same script after your last commit, label `after`. The only differences are your new ids, all passed. A differing id that changes between runs of one commit is flaky: rerun it twice at the cut and twice at your head.

## What must not change

- How Pokémon plays, seed for seed: the recording, the corpus walks and every Pokémon test (proof 1).
- The legacy bot's choices (the registry wraps it; it is the rung PKM-9's bar reads against).
- The server, the client and the cards.
- `puzzles.yaml`'s positions, `expect`s and `avoid`s.
- `state_digest(g) == state_digest(g, {}) == state_digest(g, None)`, and the core's behaviour for every other game.

## Recordings

This unit changes no recording and no corpus: the server still seats the legacy bot, and step 1 moves the turn's steps without changing them. Record Pokémon and walk its corpus at your cut and at your head (step 0.2, proof 1); if anything differs, find the cause before you go on: it is a defect. Do not commit a recording (PLAN §4.2).

## Rules every wave-6 unit follows

- **Base.** The wave's branch `hd-w6-all` at your cut, after CORE-4, CORE-5 and PKM-7 merged; the run's prompt names the commit. Work in your own git worktree; its sparse checkout includes `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's `hd-bots` checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a planted fault or a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; the full suite runs once, at the end. Ladder runs and profiles under 10 CPU-minutes run here at `nice -n 19`, one at a time; longer ones on the Linux suite box (PLAN §6 ask 9), one at a time, at its low priority, leaving everything else on it alone. Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at your cut and passes at your head (`CLAUDE.md`); show both runs. A bug this brief does not name: reproduce it, report it, fix it only if it is in a file you own and the fix is small.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`). Scratch files, JSON runs, profiles and recordings go in your scratch folder.

## Return

- Your cut's commit on `hd-w6-all`, and what you read from CORE-4, CORE-5 and PKM-7 there (names and behaviours).
- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the planted-fault runs beside the restored runs.
- Step 0.4's probe table, filled in again at your head.
- As built:
  - the turn's steps: their names, their order, how a step stops at a choice and resumes;
  - the port: the decision kinds and when each is asked; how `legal` lists a public-target Trainer, a search, a several-card pick and the Energy field; how an `Action.id` is built; which actions are `chance`; `view`'s fields; `facts`' fields; the redeal's pools and what is pinned;
  - the fork's and the redeal's costs, and step 8's table on the reference machine;
  - the replay: the two processes, the disturbed id stream, and any id-ordered line found and where;
  - the registry: the rungs, the legacy wrapper's stream, the answer table, `CAPS` with how it was set;
  - the bot: each feature with its weight and reason, the prior, the threat if any, the choices' scoring, the opening, `BUDGETS` per tier with how each number was set.
- The positions: per position, Hard's action, pass or fail, its time; Hard over bot seeds 0 to 4; Regular on all 22; the twins' actions.
- The ladder's first reading: step 9's table.
- Every test id added, with what it proves.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its owner. Include: the Codex referee's copy of the turn's steps (`pokemon_codex_match.py:179-227`) for PKM-9; any core change the port or the bot needed (the coordinator, PLAN §4.3); any rule the port found wrong (its owner); what PKM-9's bar runs should expect in cost per pair.
