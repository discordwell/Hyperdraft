# MC-9: Minecraft's forward model: one legal-actions list and one synchronous `apply`, a seeded game that replays, the fork test and the ladder's registry; the board reads the list

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4 has merged there, not from `hd-bots`. Its proof runs against that branch at its cut, and its report names the cut's commit. Needs MC-5 (wave 5, merged at `910384974`) and, of this wave, CORE-4 (the fork's pickler and `tests/time_bounds.py`'s calibration) and MC-6 (∥, an early unit: every early unit has merged at your cut, the checker, 2026-12-15). Where the two meet (a Haste Worker's mine, Wardens Warning's targets, the Ultra prompt, `tests/test_minecraft_targets.py`'s client test) you check it at your cut, and you hold the two lines of the prompt and the one test that MC-6 held before you (PLAN §4.2, "Late units"). Later units that build on it: MC-10 (wave 7, the combat model, on this unit's actions), MC-11 (wave 8, the port and the planner bot, on this unit's `decision`, `legal_actions`, `apply` and `state_facts`), MC-12 (wave 9, the swap). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-9; §4.14 item 6; §3.1, the Minecraft row; §1.3; §5, the row on id values. Brief written 2026-12-15. Every line number below was read at `910384974`. MC-6 changes `src/engine/minecraft.py`, the card files, `handlers/zone.py`'s token handler and the Ultra prompt before your cut, so read those at your cut, with MC-6's report; the other Minecraft lines hold. Check them.

## Goal

The owner asked for a good non-LLM bot per game and for what happens in a game to be made clear. A Minecraft bot needs a forward model: one list of what a seat may do now, each move it refuses with the reason a person would be given, and one synchronous `apply` that a fork can step through a turn and into the next (PLAN §1.3). Today there is none (`minecraft.md` §4: "There is no legal-actions function"). Legality lives inside each `mc.*` call, is copied a second time in the client (`useMinecraftGame.ts:129-164`, which misses that the day discount was spent) and a third time in the legacy bot. The client's copy shows a person moves the engine refuses. A seeded bot game does not replay either: the legacy bot breaks score ties by raw object id.

What a player and a caller see when it is done:

| | At the base | After MC-9 |
|---|---|---|
| Explore on a level-3 biome | lit; the click is refused | greyed, with the engine's reason on hover |
| A Block or Structure after the day's discount is spent | its Play stays lit as if the discount still applied; the play is refused "Not enough materials" | greyed with that reason |
| A targeted card is waiting for its target and the person plays another card | the first card stays lit with "Pick a target" (`startPlay`, `MCGameBoard.tsx:670-683`) | nothing stays lit |
| A person blocks | the log reads "Human acted." (`modes/mc.py:122`) | the line names the blocker |
| A caller (the bot, the ladder, a test) | no list, no synchronous `apply` across a turn's end | `minecraft_legal_actions.decision`, `legal_actions`, `apply`, `start`, `from_request`, `to_request`, `state_facts`; the server's person moves go through `apply` |
| `mode_state` | `targets`, a map from each hand card to its targets | `legal`, every offer of the person's seat when it decides, each with its reason when disabled and the request that sends it; `targets` is gone |
| The ladder | no Minecraft | `src/ai/minecraft/registry.py`: `random` and `legacy`, every game a function of its seed |
| A seeded all-legacy game under two id streams | 4 of 12 games replay (`probe_ties.py`) | 12 of 12 |

Nothing about how Minecraft plays changes but the legacy bot's id-ordered tie (step 1), which changes which of two equal cards it plays.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.2 (package layout), §1.3 (the port, `facts`, the fork test every port adds, "the async whole-turn managers ... are cut into decisions in their port units"), §1.4 (what the planner does with `decision`, `legal` and `apply`), §1.10 (the ladder, its rungs, its first tests); §2.1 (the proof rule); §3.2 rules 5 to 7 (words at rest; a log line); §3.3 item 3 (why a move is refused); §4.2 ("Late units", "Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof greps"); §4.3, the rows for `src/ai/core/*` (you read it), `tests/time_bounds.py` (CORE-4's), `src/engine/mode_adapter.py` (PKM-7's this wave), `tests/server/snapshot_recorder.py` (HS-8's this wave), the kit (FE-5's this wave), the fixtures; §4.5's late-unit table; §4.7 rows MC-5 to MC-12; §4.14 item 6; §5, the rows on id values and on what redeal and replays cost.
- `docs/draft-door/games/minecraft.md`: §1 (the game in ten lines), §4 (lines 89-106: known and hidden, width and depth, "What the engine gives a bot today"), §6 break 2 (refusals, Explore on level 3, the discount), §7 unit 12 (line 192, this unit's seed: "a property test where every listed action succeeds on a copy, plus a random fuzz of 20 games in which no raw action the engine accepts is missing from the list").
- `docs/draft-door/games/minecraft.play.md`: "What is not clear" (lines 85-96).
- Reports: `wave-5/reports/MC-5.md` (the target rules; its note to MC-9: "`mode_state.targets` is the precursor of the legal-action list; a play's legal targets are `mc.target_choices`, and `target_refusal` is the reason a disabled play carries"); `wave-5/reports/INTEGRATION.md`, the Minecraft intake (lines 243-250) and "Still open for wave 6" (the "Human acted." line); `wave-4/reports/MC-4.md` (the refusal table and whole declarations); `wave-4/reports/T4.md` lines 75-85 (the Minecraft line that orders by id, not traced then); CORE-4's report (wave 6: the fork, the calibration module, what `tests/time_bounds.py` now exports); `wave-5/reports/DEP-8.md` and `FIN-7.md` (the two forward models built last wave: their shapes, their fork tests, their registries).
- The models to copy: `src/engine/finance_actions.py` (the action, decision and result types, `legal_actions`, `apply`, `from_request`, `legacy_answer`, `state_facts`) and `src/engine/depths_actions.py`; `src/ai/finance/registry.py` and `src/ai/depths/registry.py`; `tests/ai/depths/test_fork.py` whole (the live-session fork, the costs at turns 4, 8 and 12, the same seed twice); `tests/ai/depths/test_registry.py`; `src/server/modes/scp.py:168-176` (`_legal`: the offer shape a client reads).
- The code at `910384974`:
  - `src/engine/minecraft.py` (MC-6's this wave; you read it): `reset_for_turn` (`:91-115`), `apply_start_turn_bonuses` (`:118-158`), `maybe_flip_day_night` (`:161-172`), `_discounted_cost` (`:202-217`), `play_card` (`:284-370`), `mine_biome` (`:381-438`), `explore_biome` (`:441-463`), `avatar_attack` (`:487-518`), `handle_avatar_deaths` (`:587-613`), `target_choices` and `target_refusal` (`:749-788`), `attacker_refusal`, `blocker_refusal`, `legal_blockers`, `can_block` (`:894-950`), `declare_attackers` (`:1094-1190`), `declare_blockers` (`:1193-1234`), `resolve_combat` (`:1237-1354`).
  - `src/engine/minecraft_turn.py` whole (231 lines): `run_turn` (`:45-114`), `_run_human_turn` (`:116-149`), `_run_pending_block_prompt` (`:151-194`), `execute_action` (`:196-231`).
  - `src/engine/turn.py:407-426` (`_do_cleanup_step`: async, and for a Minecraft game it never waits); `src/engine/finance_turn.py:99-109` (`run_sync`, the pattern for driving such a coroutine).
  - `src/engine/game.py:906-931` (`start_game`: Minecraft keeps the seats' order, `shuffle_turn_order` is the default; the hands come from `MinecraftModeAdapter.setup_starting_hands`, `mode_adapter.py:776-813`, which keeps every hand when no mulligan handler is set).
  - `src/server/modes/mc.py` whole (200 lines): `setup_game` (`:21-43`), `handle_action` (`:45-117`), `_move_log` (`:119-138`, the fallback "acted." `:122`, the block branch `:133-134`), `client_fields` (`:140-200`, `targets` `:171-177`, `:198`).
  - `src/ai/minecraft_adapter.py` (read; one line is yours): `take_turn` (`:267-336`, which awaits nothing), `_play_affordable_cards` (`:338-354`), `_ready_mobs` (`:356-373`), `choose_blockers` (`:640-667`), `_choose_card_to_play` (`:669-870`, the tie `:869`).
  - `scripts/play/minecraft_capability_test.py:234-300` (`play_one_minecraft_game`: how a bot-against-bot game is built today, with a per-seat dispatcher).
  - `src/ai/core/bench.py:1-72` (the registry contract), `RandomLegal` (`:135-146`), `play_port` (`:153`); `src/ai/core/fork.py` (`fork`, `closure_census`, `state_digest`, `renumber`, `game_ids`, as CORE-4 leaves them).
  - `frontend/src/hooks/useMinecraftGame.ts` whole (243 lines): `MinecraftModeState` (`:15-26`), `readMinecraftModeState` (`:29-38`), `canPayCost`, `discountedCost`, `canPay`, `canPlayCard` (`:129-155`), `canUseMob` (`:157-164`), `canBlockMob` (`:166-171`), `playCard` (`:174-180`).
  - `frontend/src/components/game/MCGameBoard.tsx`: `BiomeRow` (`:464-509`; Avatar `:495`, Worker `:496`, Explore `:497`), `hasNoTarget` and `zonesFor` (`:554-559`), `readyWorkers` (`:565-572`), target mode (`:590-611`), `readyPicks` (`:633`), `startPlay` (`:666-683`), `handleHandClick` (`:698-738`), the mob Attack buttons (`:998`), the avatar attack button (`:1061`). `frontend/src/pages/MCGameView.tsx:140-161`, `:264-282` (the props it passes). `SpectatorGameBody.tsx:233-250` and `ReplayView.tsx:197-213` mount the board with no-op props.
  - Tests: `tests/ai/minecraft/puzzle_setup.py` (the brute-force legal list: `_candidates` `:508-538`, `_declarations` `:541-555`, `_blocks` `:558-571`, `_accepted` `:491-505`), `tests/ai/minecraft/test_puzzles.py`; `tests/server/test_mode_loop.py` (`new_match` `:33`, `wait_for_human_turn` `:59`); `tests/test_minecraft_server_answers.py:33-56` (a person's move driven through the session); `tests/test_minecraft_targets.py:440-460` (MC-5's `mode_state.targets` test); `frontend/src/components/game/MCGameBoard.test.tsx:320-410` (MC-5's target vitests), `frontend/src/hooks/useMinecraftGame.test.ts`.

## Files you own

From the plan's row (and the planner's file table):

- New `src/engine/minecraft_legal_actions.py`.
- `src/engine/minecraft_turn.py`.
- `src/server/modes/mc.py`: `client_fields` (`mode_state.legal`, `targets` deleted), `_move_log`, and `handle_action` only if a request field needs it.
- New `src/ai/minecraft/__init__.py` (a docstring) and `src/ai/minecraft/registry.py`.
- The Minecraft frontend files: `frontend/src/hooks/useMinecraftGame.ts` (+`.test.ts`), `frontend/src/components/game/MCGameBoard.tsx` (+`.test.tsx`), `frontend/src/pages/MCGameView.tsx` (+`.test.tsx`) only if a type needs a line.
- `tests/ai/minecraft/*`: new `test_fork.py`, `test_registry.py`, `test_replay.py`; `puzzle_setup.py` and `puzzles.yaml` only if a position moves (PLAN §4.2).
- New `tests/test_minecraft_legal_actions.py` and `tests/test_minecraft_legal_server.py`.

Added by this brief (see "Scope against the plan's row"): `src/ai/minecraft_adapter.py`, the one tie at `:869`, nothing else. Added by the checker (2026-12-15), held by MC-6 before you: `prompts/ultra_ai/minecraft.md`, the `mode_state` lines (`:44-47` at `910384974`) and the `MC_PLAY_CARD` row (`:61`) only; `tests/test_minecraft_targets.py`, `test_the_client_is_told_each_hand_cards_targets` (`:440-460` at `910384974`) only, which you delete once `tests/test_minecraft_legal_server.py` holds its replacement.

Your report: `docs/draft-door/wave-6/reports/MC-9.md`.

## Scope against the plan's row

- **"RNG on the state" is already true.** At `910384974` no Minecraft engine, card or mode file calls the global `random` (`git grep -n "random\." HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py src/cards/minecraft src/server/modes/mc.py` prints nothing; run it): ENG-RNG moved the shuffles to `_get_rng`, and the deal happens there. What does not replay is an order by raw id. PLAN §5 says MC-9's replay test finds the Minecraft line that orders by id; the brief writer found it. The legacy bot sorts its candidate cards as `(score, object id)` pairs (`candidates.sort(reverse=True)`, `minecraft_adapter.py:869`), so of two copies of one card it plays the one whose random id sorts last. `probe_ties.py` (step 0): over 12 seeded all-legacy games, 4 give one renumbered digest under two `uuid4` streams; with that sort keyed on the score alone, 12 of 12. No other wave-6 unit holds `minecraft_adapter.py` (MC-12 deletes it in wave 9), and a ladder rung that does not replay fails PLAN §1.10's first test, so the line is yours: the sort keyed on the score alone, ties kept in hand order. Nothing else in the file.
- **`apply` steps across a turn's end; `minecraft_turn.py` is split, not re-planned.** `run_turn` (`:45-114`) does the start of a turn, asks the bot or the person, and does the end. Its start and its end become two synchronous methods that `run_turn` and `apply` both call, so a fork plays through the next turn with no event loop. Splitting the bot's own turn around a person's block prompt (§7.16) stays MC-11's.
- **A person's move goes through `apply`.** `execute_action` (`:196-231`) becomes `from_request` then `apply` (PLAN §1.3: `apply` is "THE function the server's action path calls"), so the list a person is offered and the rules a person meets cannot drift apart. The bot's turn keeps calling `mc.*` (its swap is MC-12's).
- **The Ultra prompt** (`prompts/ultra_ai/minecraft.md`) was MC-6's file earlier in this wave, merged at your cut. Its `mode_state` line (`:44-47` at the base) and its `MC_PLAY_CARD` row (`:61`, which names `mode_state.targets`) become false when `targets` goes: you rewrite those lines, proved true at your head (step 9), and nothing else in the file.
- **`tests/test_minecraft_targets.py`** was MC-6's earlier in this wave (it changed the Wardens Warning lines). Deleting `mode_state.targets` breaks its `test_the_client_is_told_each_hand_cards_targets` (`:440-460` at the base): your `tests/test_minecraft_legal_server.py` holds its replacement (the person is told each card's targets through `legal`), and you delete the old test in the same commit, naming the id in your report. Nothing else in the file is yours.
- **The mulligan** stays the session's: `MinecraftModeAdapter.setup_starting_hands` is in `mode_adapter.py`, PKM-7's this wave. `start` deals as it does with no handler (every hand kept).

## Do not touch

- `src/engine/minecraft.py`, `src/cards/minecraft/*`, `src/engine/pipeline/**`, `tests/test_minecraft_tokens_and_gear.py`, `tests/test_minecraft_interceptors.py`, `tests/test_minecraft_tricky_trials.py` (MC-6's, merged at your cut); `prompts/ultra_ai/minecraft.md` and `tests/test_minecraft_targets.py` beyond the lines named under "Files you own". A rule your model needs changed goes in your report.
- `src/engine/mode_adapter.py` (PKM-7's), `src/engine/game.py`, `src/engine/turn.py`, `src/engine/types.py`, `src/ai/core/*` (CORE-4's and CORE-5's), `tests/time_bounds.py`.
- `src/server/session.py`, `src/server/models.py`, `frontend/src/types/game.ts`, `tests/server/**`, `tests/fixtures/**`: new per-game fields go in `mode_state` (PLAN §4.3). A recorder change goes to your report as a patch proved on a scratch copy (§4.3).
- `frontend/src/components/draft/*` (FE-5's), `SpectatorGameBody.tsx`, `ReplayView.tsx`: keep `MCGameBoard`'s props as they are, so both still type-check.
- `docs/**` other than your report; `CLAUDE.md`.

## The model's shape

Names are suggestions; the contract is PLAN §1.3's. Model it on `finance_actions.py`.

```python
# src/engine/minecraft_legal_actions.py: the one rules path of a Minecraft game (PLAN §1.3).
Kind = Literal["main", "block"]

@dataclass(frozen=True)
class MCDecision:
    seat: str          # the player id that owes it
    kind: Kind         # "main": the active seat's turn; "block": the defender, while a declaration waits
    turn: int

@dataclass(frozen=True)
class MCAction:
    kind: str                                   # play | mine | explore | avatar_attack | declare | block | end
    seat: str
    card: Optional[str] = None                  # play: the hand card; mine: the Worker (None: the avatar mines)
    cell: Optional[tuple[int, int]] = None      # play: a grid card's cell (x, y)
    target: Optional[str] = None                # play: the target (mc.target_choices; an avatar is its player id)
    biome: Optional[int] = None                 # mine, explore
    column: Optional[int] = None                # avatar_attack
    attackers: tuple[tuple[str, int], ...] = () # declare: (mob, column) pairs, in the order they deal damage
    blocks: tuple[tuple[str, str], ...] = ()    # block: (attacker, blocker) pairs; () is "no block"
    disabled_reason: Optional[str] = field(default=None, compare=False)
    label: str = field(default="", compare=False)
    @property
    def id(self) -> str: ...                    # built from the fields, stable for one action in one position

def decision(game) -> Optional[MCDecision]      # None once the game is over
def legal_actions(game, seat) -> list[MCAction] # every offer of the seat now, enabled and disabled
def apply(game, action) -> MCResult             # MCResult(ok, reason, events); refuses and changes nothing, or takes it
def start(game) -> list[Event]                  # deal, then begin the first turn; for the ladder and the tests
def from_request(seat, action_dict) -> MCAction # the dict execute_action takes today
def to_request(action) -> dict                  # the request fields a client sends for it
def state_facts(game) -> dict                   # the game's own state state_digest cannot see
```

What `legal_actions` lists, at a `main` decision of the active seat, in this order:

| Offer | Enabled | Disabled, with the engine's own reason |
|---|---|---|
| `play`, per hand card in hand order | a grid card: one per empty cell; a card with a target rule: one per `mc.target_choices` entry; any other card: one | one offer per card, with the reason `play_card` would give first: `target_refusal` ("No legal target for X"), "No empty cell", "Not enough materials" (the engine's `_discounted_cost`, so a spent discount counts). The disabled offer carries a cell or a target that makes `apply` give exactly that reason |
| `mine` with a Worker, per Worker in battlefield order × biome | the Worker may mine that biome now | the Worker's reason ("Worker is not ready", "Worker is exhausted"), once per Worker; a mined biome's "Biome already mined this turn" |
| `mine` with the avatar, per biome | | "Avatar action already used", "Biome already mined this turn" |
| `explore`, per biome | | "Avatar action already used", "Biome cannot be upgraded further" |
| `avatar_attack`, per column 0 to 2 | | "Avatar action already used". A column only, never a bare target (PUZ-mc, MC-3) |
| `declare`, per own mob in battlefield order × column | a declaration of that one mob | `attacker_refusal`'s reason, once per mob |
| `end` | always | |

At a `block` decision of the defender: one `block` offer per (attacker in declared order, blocker in battlefield order), enabled when `blocker_refusal` and `can_block` allow it, disabled with their reason ("Only Aerial or Reach can block X"); and the empty `block` ("No block").

- **A declaration is legal only whole** (the row; MC-4). The listed `declare` and `block` offers are each one-attacker or one-pair actions, and `apply` takes any whole set made of enabled offers with distinct mobs (a declaration) or distinct attackers and blockers (a block answer), and refuses a set that holds a disabled one with that one's reason, changing nothing. Give a helper that joins offers into one action (`declaration(offers)`, `block_answer(offers)`). Listing every whole declaration is 4^k − 1 for k ready mobs; MC-10's solver enumerates them.
- **Reasons are the engine's.** `legal_actions` reads the engine's own checks (`target_refusal`, `attacker_refusal`, `blocker_refusal`, `can_block`, `_discounted_cost` with `can_pay`) or calls the engine on a fork; it writes no second wording. If a check exists only inside an `mc.*` call, read the call; a check you need moved into `minecraft.py` goes to your report (MC-6 holds the file).
- **Order** is hand order, battlefield order, biome index, column: never an id value (PLAN §5).
- **`apply`** of `end` runs the turn's end and the next turn's start (step 2) and returns at the next decision; of any other action, the engine call, then the state-based check and `handle_avatar_deaths`, as `_run_human_turn` does (`:146-147`). A `declare` waits at the defender's `block` decision (`auto_block=False`); an answered `block` returns to the active seat's `main`. The move limit (`MAX_MOVES_PER_TURN`) stays the server's, in `_run_human_turn`.
- **`state_facts`**: what `state_digest` does not read: each seat's materials, gear, oil counters, avatar action, life cap; each seat's biomes (names, levels, mined); each grid cell's occupant; the day phase and `minecraft_round_turns`; the combat waiting (attackers with columns, defender, legal blockers); the turn's flags in `turn_data` (`mc_first_mine_used_*`, `mc_day_craft_discount_used_*`, `mc_blocked_this_turn`); the active seat and the turn number. Ids renumbered by `state_digest`'s rule.

## Change

Do the steps in this order and commit each green step on its own. Steps 2 to 4 change no game: the bot digest and the Minecraft recording stay as step 1 leaves them.

### Step 0. Reproduce at your cut (no commit)

Keep each output in your scratch folder (`hd/w6/MC-9/`).

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/server/test_action_result.py tests/test_tool_paths.py tests/ai/core`. Keep the count.
2. The id-ordered tie: copy `hd/w6/_plan/mc/probe_ties.py` from the run's scratch folder and run it (`PYTHONHASHSEED=0 PYTHONPATH=. nice -n 10 python3 <copy>`, about 10 CPU-seconds). At `910384974`: `served legacy bot: 4 of 12 games give one digest under two id streams`, `tie on the score alone: 12 of 12` (`probe_ties.base.txt`).
3. The fork's cost: copy and run `probe_fork.py` from the same folder. At `910384974`, before CORE-4, on this Mac at load 33: 3.35 to 5.10 ms on the reference machine at turns 4, 8 and 12, 0.58 to 0.98 of a deep copy, 100 objects and 31 interceptors, `closure_census` (0, 3) (`probe_fork.base.txt`). Run it at your cut on CORE-4's fork and keep both.
4. The breaks a person meets, each reproduced: the vitest of step 8's `startPlay` test at your cut (it fails: the first card stays lit); a server test that a person's block writes "Human acted." (the wave-5 closing: it is the Minecraft recording's last line); Explore on a level-3 biome lit (the board's `disabled={!canAvatarAct}`, `:497`); after the day discount is spent, `useMinecraftGame`'s `canPlayCard` is true for a Block that costs exactly its discounted price (`discountedCost`, `:134-149`, never reads `mc_day_craft_discount_used_*`), while `mc.play_card` refuses it "Not enough materials".
5. The bot digest, twice: copy MC-6's script and `first_diff.py` from its scratch folder (`<scratch>/hd/w6/MC-6/`) if they are there, else write them as MC-6's brief describes (`docs/draft-door/wave-6/MC-6.md`, step 0.4: 24 seeded all-legacy games, seeds 1000 to 1023, `uuid4` seeded before `src` is imported, ids renumbered; keep it in scratch). Run it at your cut, which holds MC-6's rules.
6. Record Minecraft to scratch: `python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.base.json`.
7. `ruff check --select F --output-format concise src/engine/minecraft_turn.py src/server/modes/mc.py src/ai/minecraft_adapter.py tests/ai/minecraft`. Keep the findings.
8. The suite at your cut: the coordinator hands a late unit its base files made at the cut; if none are handed to you, make them before your first commit with `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> base`.

### Step 1. The legacy bot's tie follows hand order (`minecraft_adapter.py:869`)

`candidates.sort(reverse=True)` sorts `(score, object id)` pairs, so equal scores are ordered by id. Key it on the score alone (`candidates.sort(key=lambda c: c[0], reverse=True)`); Python's sort is stable, so equal scores keep the order the loop built (hand order).

Regression test (`tests/ai/minecraft/test_replay.py`): **a seeded all-legacy game gives one digest under two id streams**: for three of the seeds step 0.2 shows diverging (name them), the same game played twice in one process with `src.engine.types.uuid4` replaced by two different seeded streams, ids renumbered, gives one event digest. At the base it gives two. (Step 5's registry test repeats it through the ladder.)

Digest: changes wherever the legacy bot met a tie between equal scores (8 of step 0.2's 12 games): show `first_diff.py`'s first difference for three games, each the play of another copy of one card. This is the one change to bot play in the unit.

### Step 2. The turn's start and end, synchronous (`minecraft_turn.py`)

1. `run_turn` (`:45-114`) is split: `begin_turn(player_id=None) -> list[Event]` (`:48-88`: the active seat, the turn number, `reset_for_turn`, the start bonuses, the day flip, `TURN_START`, the draw, `PHASE_START`) and `end_turn() -> list[Event]` (`:97-113`: `PHASE_END`, the cleanup, `TURN_END`, the next seat's index). `run_turn` calls `begin_turn`, asks the bot or the person as now (`:90-95`), then `end_turn`. 
2. The cleanup (`TurnManager._do_cleanup_step`, `turn.py:407-426`) is a coroutine that never waits in a Minecraft game; drive it in `end_turn` with a `run_sync` like `finance_turn.run_sync` (`:99-109`, copy it here: the Minecraft engine imports nothing from Finance), which raises if it ever waits.
3. No game changes: proof 3 (the digest) and the recording are identical to step 1's.

### Step 3. The model (`minecraft_legal_actions.py`)

Build "The model's shape". `start(game)` does what `Game.start_game` does for Minecraft (the seats' order as added, six cards each, every hand kept) and then `begin_turn` for the first seat, synchronously; use it in the ladder and the tests, never in the server, whose start is the session's.

Tests (`tests/test_minecraft_legal_actions.py`):

- **Property**: at every decision of 20 seeded random-legal games played through `apply` (fixed seeds, each starter deck in a seat at least once), every enabled offer applies on a fork and takes effect; every disabled offer is refused on a fork with exactly its `disabled_reason`, and the fork's `state_digest` with `state_facts` is unchanged. Sampled whole declarations and block answers made of enabled offers are taken whole; one holding a disabled offer is refused with that offer's reason and changes nothing.
- **Fuzz, the row's "no raw action the engine accepts is missing"**: at the same decisions, every raw move a client can send (each hand card with no cell or target, with each empty cell, with each permanent and each avatar as a target; each Worker at each biome; each avatar mine, explore and column; each single-mob declaration at each column; each blocker against each attacker), applied on a fork through the engine call `execute_action` makes today, is accepted only if an enabled offer is that move. `tests/ai/minecraft/puzzle_setup.py`'s `_candidates`, `_blocks` and `_accepted` are the model (its `_declarations` lists every whole declaration and stops past 400; keep yours to one mob). An accepted raw move with no offer fails the test, naming the move and the decision.
- **The puzzle positions agree**: on each position of `tests/ai/minecraft/puzzles.yaml`, the loader's accepted list, its multi-mob declarations aside, is the model's enabled offers, mapped field for field.
- **The row's cases**: an avatar attack is offered per column and never with a bare target; Explore on a level-3 biome is offered disabled with "Biome cannot be upgraded further"; once a Block has taken the day's discount, a second Block that costs exactly the discounted price is offered disabled "Not enough materials"; a play's enabled targets are `mc.target_choices` in its order, and a card whose list is empty is one disabled offer with `target_refusal`'s reason; a declaration with one exhausted mob is refused whole with that mob's reason.
- **`apply` steps a turn's end**: from a `main` decision, `apply(end)` returns at the next seat's `main`, its draw and start bonuses done, with no event loop running.

### Step 4. A person's move goes through `apply` (`minecraft_turn.py`)

`execute_action(player_id, action)` (`:196-231`) becomes `apply(game, from_request(player_id, action))`, returning `(ok, reason, events)` as now. `from_request` reads the same dict keys (`card_id`, `cell`, `target_id`, `worker_id`/`source_id`, `biome_index`, `kind`, `target_column`, `attackers`, `blockers`). A person's declaration waits for the defender's block (`auto_block=False`); `_run_human_turn` already runs `_run_pending_block_prompt` after each move, and its bot branch answers with the bot's `choose_blockers`, as `auto_block=True` did. Check that the events and their order are the same; the recording must be identical to step 1's. If any snapshot differs, stop and name the cause before you go on.

Regression tests: the server tests of MC-3, MC-4 and MC-5 pass unchanged (`tests/test_minecraft_server_answers.py`, `tests/test_minecraft_fair_blocking.py`, `tests/test_minecraft_targets.py`); a person's move the list shows disabled is refused through the session with the offer's reason.

### Step 5. The registry (`src/ai/minecraft/registry.py`)

To the contract in `src/ai/core/bench.py:1-72`, modelled on `src/ai/finance/registry.py`:

- `GAME = "minecraft"`; `pairings()`: every ordered pair of the 12 starter decks, mirrors included (144); `deck_list(deck)`.
- `BOTS`: `random` (`RandomLegal` over a minimal port in this file that maps `decision`, `legal`, `apply` and `outcome` onto the model; MC-11's port replaces it) and `legacy` (`MinecraftAIAdapter()`, the served bot: the server builds it with a difficulty it never reads, `modes/mc.py:24-27`, and its `balanced` preset draws on no RNG).
- `build_match(seed, deck_a, deck_b, bot_a, bot_b)`: `Game(mode="minecraft")`, two players in seat order, `state.rng_seed = seed` before any shuffle, `setup_minecraft_player` and `shuffle_library` for each, legacy seats in `ai_players` with one per-seat dispatcher as the handler (`take_turn` and `choose_blockers` by seat, as `minecraft_capability_test.py:268-284` builds it), `turn_data["mc_human_players"]` the port seats (so a legacy declaration waits for a port seat's block), then `start`. Bots kept off the game, so no fork copies one.
- `play(game, caps, meter)`: a port seat answers each of its decisions through `bot.decide` and `apply`. A legacy seat's turn runs as `run_turn` runs it: its `take_turn` (driven with `run_sync`; it awaits nothing), then a pending block (a port defender's `block` decision; a legacy defender answers inside `declare_attackers`), then `apply(end)`. Every bot call is metered and counted.
- `CAPS`: measured, as Finance's docstring says it measured its own: the longest of 50 legacy-against-legacy pairs and 25 random pairs with no cap, `turns` = ceil(1.5 × that), `decisions` = ceil(1.5 × the most bot calls in one game). Write how in the docstring.
- `casts`, `in_play`, `digest` as the other registries.

Tests (`tests/ai/minecraft/test_registry.py`): `bench.run(bench.load("minecraft"), "legacy", "random", 2)` twice gives the same JSON but `timing`; one seed's legacy game gives one digest in two processes under `PYTHONHASHSEED` 1 and 2; a seeded all-legacy game through the registry gives the digest `run_turn` gives for the same deal (the driver plays the served game); one pair of each rung against `legacy` finishes with no error; a mixed game asks the legacy seat through its dispatcher.

Recorded, not a bar (MC-11 reads it): `python3 scripts/ladder.py run --game minecraft --a legacy --b random --pairs 50 --run-seed 1` and the same with `random` against itself: the share, its interval, the per-deck table, the causes and the turn counts. A run over 10 CPU-minutes goes to the suite box (PLAN §4.2, "Machine").

### Step 6. The fork test and the costs (`tests/ai/minecraft/test_fork.py`)

On CORE-4's fork, through `tests/time_bounds.py` (whatever names CORE-4's report gives; at `910384974` they are `fork_cost` and `assert_fork_is_cheap`), with no waiver mark of your own. Modelled on `tests/ai/depths/test_fork.py`:

1. On a seeded random-legal game through `apply`: after 8 turns `closure_census(fork, game)` finds no cell of the copy pointing into the original; stepping a fork 2 turns through `apply` leaves the original's `state_digest(game, state_facts(game))` unchanged; a fork taken at a `block` decision plays on and leaves the original unchanged.
2. **A fork of a live game plays on without touching it.** Start a server match (`tests.server.test_mode_loop.new_match("minecraft")`), run its loop until `wait_for_human_turn`, fork `session.game`: the fork holds no `GameSession`, future or event (walk its references, as the Depths test does); `decision(fork)` is the person's `main`; play the fork 4 turns with random-legal through `apply`; the session's game digest is unchanged and its pending action future is still pending.
3. **The same seed gives the same digests twice**: in one process, two random-legal games from one seed give one list of per-turn digests; and a seeded game after other games in the same interpreter plays the same (a definition changed by one game would show here).
4. **Costs, recorded** (PLAN §5's row; MC-11 budgets its planner on them): the fork at turns 4, 8 and 12 (`fork_cost`), and `assert_fork_is_cheap` at turn 8 (no slower than a deep copy, at most 15 ms of CPU on the reference machine); `apply` per action and `legal_actions` per decision at p50 and p95 over 20 random-legal games, read through CORE-4's calibration; one whole random-legal game's decisions, turns and time. A bound the game comes near is read on the reference machine (PLAN §4.2). If turn 8 fails the deep-copy clause on CORE-4's fork, report the numbers; do not mark the test.

### Step 7. The server sends the list (`modes/mc.py`)

1. `client_fields`: `mode_state.legal`: when the viewer is the seat that decides now and a seat the server asks by request (a person or an Ultra seat), each offer of `legal_actions` as `{id, kind, label, disabled_reason, request}` (`request` is `to_request`: the fields the client sends); otherwise `[]`, a spectator included. `mode_state.targets` and its lines (`:171-177`, `:198`) go. Labels: at most 6 words, no ids. The docstring says what `legal` holds.
2. `_move_log`: a block names its blocker. One pair: "<player> blocked <attacker> with <blocker>." when it fits 8 words, else "<player> blocked with <blocker>."; more pairs: "<player> blocked with <n> mobs."; none: "<player> did not block."; icon `block`, `card_ids` the blockers. Every line passes `fits_log_line` (`modes/base.py:64`). The "acted." fallback stays only for a request type with no line of its own; name any that reach it.

Regression tests (`tests/test_minecraft_legal_server.py`), each through a live match as `tests/test_minecraft_server_answers.py:33-56` drives it:

- **A person's block writes a line naming the blocker** (the plan's test): the bot attacks, the person blocks with a named mob: the last log line names it. At the base: "Human acted."
- **The person is told each card's targets through `legal`** (replaces `test_minecraft_targets.py::test_the_client_is_told_each_hand_cards_targets`): Putrefy, TNT Blast and a Zombie in hand, an enemy Zombie and Wall: Putrefy's enabled play offers name the enemy Zombie (and the person's mobs), TNT Blast's the Zombie, the Wall and the bot's id, the Zombie card one offer with no target; the bot's view and a spectator's hold none.
- **Explore on a level-3 biome and a spent discount are offered disabled with their reasons**; each offer's `request`, sent as it is, is answered with that reason.

### Step 8. The board reads the list (Minecraft frontend files)

1. `useMinecraftGame.ts`: `MinecraftModeState` gains `legal: MinecraftOffer[]` (`{ id, kind, label, disabled_reason, request }`) and loses `targets`; `readMinecraftModeState` defaults it to `[]`. `canPlayCard`, `canUseMob` and the reasons come from the offers: a card is playable when it has an enabled `play` offer; a mob is usable when it has an enabled `declare` or `mine` offer. `canPayCost`, `discountedCost` and `canPay` (`:129-153`) are deleted: the client keeps no copy of the rules. `playCard`, `avatarExplore` and the rest keep their signatures.
2. `MCGameBoard.tsx`: the board reads `mode_state.legal` (it already reads `mode_state`): a card's targets are its enabled `play` offers' targets, and a card with one disabled offer shows that offer's reason (`hasNoTarget`, `zonesFor`, `handleHandClick`'s `blockedReason`); each biome's Avatar, Worker and Explore buttons are enabled by an enabled offer for that biome (and the picked Worker), disabled ones titled with the offer's reason. `startPlay` (`:666-683`) leaves target mode before anything else, so a card played after a targeted one leaves no card lit. Props do not change, so `SpectatorGameBody.tsx` and `ReplayView.tsx` still type-check.
3. Add no word at rest (PLAN §3.2): reasons show on hover only. MC-13 brings the board under its budget with the kit.

Vitest regression tests:

- `MCGameBoard.test.tsx`: **a card played after a targeted one leaves no card lit** (the plan's test): Putrefy in target mode, then a Zombie card played from its dialog: `onPlayCard('c-zombie')`, no tile titled "Target …", no "Pick a target". At the base the Putrefy targets stay lit. **Explore on a level-3 biome is disabled with its reason.** MC-5's five target tests, rewritten from `targets` to `legal` offers, keep their names and pass.
- `useMinecraftGame.test.ts`: **a card the list offers disabled cannot be played**: a state whose only offer for a Block is disabled "Not enough materials" (the spent discount): `canPlayCard` is false. At the base it is true. `reads mode_state, with empty maps for the keys a state lacks` expects `legal: []` and no `targets`.

### Step 9. The Ultra prompt's words (`prompts/ultra_ai/minecraft.md`)

Rewrite the `mode_state` lines (`:44-47` at the base; find them by their words at your cut) to say what `mode_state` holds, and the `MC_PLAY_CARD` row (`:61`) to say that a card's legal targets are its play offers in `mode_state.legal` and that the client sends an offer's `request`, each checked against a live state at your head. `tests/test_tool_paths.py` stays green. Nothing else in the file changes.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # | Item | Found by | Step |
|---|---|---|---|
| §3.1, the row | An avatar attack sent with a bare target hits a Bed behind walls (MC-3 refuses it; the list offers columns only) | PUZ-mc, MC-3 | 3 |
| the row | The client offers Explore and the day discount from the list, so not on a level-3 biome or after the discount is spent | MC-3 | 3, 7, 8 |
| the row | Attacks and blocks listed with `attacker_refusal` and `blocker_refusal`; a declaration legal only whole | MC-4 | 3 |
| the row | A play's legal targets are `mc.target_choices`; `target_refusal` is a disabled play's reason | MC-5 | 3, 7 |
| §4.14 item 6 | A targeted card stays lit after another card is played (`startPlay`) | the wave-5 closing | 8 |
| §4.14 item 6 | A person's block writes "Human acted." (`modes/mc.py:122`, `_move_log`) | MC-5, the closing | 7 |
| §5, ids | Which Minecraft line orders by id (T4) | T4, the brief writer | 1 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. Each is a command and what its output must show.

1. **Each regression test fails at your cut and passes at your head** (PLAN §4.2): reverse only your source change (`git diff <cut>..HEAD -- src/engine/minecraft_turn.py src/engine/minecraft_legal_actions.py src/server/modes/mc.py src/ai/minecraft_adapter.py src/ai/minecraft | git apply -R`), run the new Python tests, restore with `git checkout --` and remove the new source files, and confirm `git status --short` prints only what it printed before. The same for the client with the two frontend source files. Paste both runs. Tests of the new module fail at the cut on the missing module, which is expected; say so.
2. **Tests.** Step 0.1's command at your head: every cut id passes, but the recording test (see "Recordings") and the ids named under "Scope", plus your new ids, all passed.
3. **Bot play.** The digest after each step, `cmp`: step 1 changes the tie games (named); steps 2 to 9 identical to step 1's. Paste the totals and `first_diff.py` for step 1.
4. **The model.** `tests/test_minecraft_legal_actions.py` passes: the property, the fuzz (its totals: decisions visited, offers checked, raw moves tried, accepted moves with no offer: 0), the puzzle agreement, the row's cases.
5. **Fork and replay.** `tests/ai/minecraft/test_fork.py`, `test_replay.py` and `test_registry.py` pass; the costs of step 6.4 in your report beside step 0.3's, with the load average; `probe_ties.py` at your head prints 12 of 12 for the served bot.
6. **The ladder.** Step 5's two recorded runs: their shares, intervals, per-deck tables, causes and turn counts.
7. **Searches**, each over the paths named:
   - `git grep -n "canPayCost\|discountedCost" HEAD -- frontend/src`: no output. At the cut it prints `useMinecraftGame.ts`'s definitions and uses.
   - `git grep -n "mode_state\[.targets.\]\|\"targets\": targets" HEAD -- src/server/modes/mc.py`: no output. At the cut it prints line 198.
   - `git grep -n "acted\." HEAD -- src/server/modes/mc.py`: at most the fallback line, which your report says no request reaches.
   - `git grep -n "candidates.sort(reverse=True)" HEAD -- src/ai/minecraft_adapter.py`: no output. At the cut it prints line 869.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
8. **Lint.** Step 0.7's command plus every new Python file: no finding the cut did not have.
9. **Imports and the client.** `python3 -c "import src.server.main"` exits 0. From `frontend/`: `npx tsc --noEmit` exits 0 (it checks `SpectatorGameBody.tsx` and `ReplayView.tsx` against the board's props); the Minecraft vitest files pass; the build (`tsc && vite build` with the scratch config below) exits 0.
10. **suite_diff** (PLAN §2.1) against the base files made at your cut (step 0.8), the same way after your last commit (`... remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py`). The differences are your new ids, all passed; the recording test, passed → failure; the ids named under "Scope". Rerun each other differing id twice at the cut and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every rule of Minecraft: the engine's answers to every move, and its reasons (the model reads them, it does not reword them).
- The legacy bot but its one tie (proof 3).
- What the server sends, but `mode_state.legal` in place of `mode_state.targets` and the block's log line; what the client sends.
- Every other mode, and every file under "Do not touch".
- Words on screen at rest: none added.

## Recordings

`tests/fixtures/client_state/minecraft.json.gz` records a scripted human (the builder deck) against the bot (the raider deck). Expected differences, each to be named with its cause and step: the bot's plays where its tie fell another way (step 1; the recorder seeds `uuid4`, so whether the recorded game meets a tie is read from the diff); `mode_state.legal` in the person's view while the person decides, and no `targets` (step 7); the block's log line in place of "Human acted." (step 7, the recording's last line). Steps 2 to 4 change nothing. Record at your head to scratch (`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.head.json`), diff it path by path with step 0.6's file, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` as changed on purpose. Do not commit a recording: the wave's integration re-records on the merged head (PLAN §4.2). No Minecraft corpus exists yet (MC-13 adds its walk).

## Rules every wave-6 unit follows

- **Base.** A late unit: your base is `hd-w6-all` at the commit your worktree is cut from, after CORE-4 merged there. Name it in your report. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Leave no re-export or alias of a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. The digest, the probes and the 20-game fuzz take seconds of CPU and are allowed; a ladder run over 10 CPU-minutes goes to the suite box, one at a time, at its low priority, and leaves everything else there alone. Start no server or long-lived process outside a test. Never stop a process by pattern. `scripts/ci_quick.sh` is not a proof; suite_diff is.
- **The client.** Link `frontend/node_modules` to `hd-bots`' packages and never commit the link. Run vitest from `frontend/` with a config in your scratch folder: a `.mts` file that spreads `frontend/vitest.config.ts` and sets `root` to your worktree's `frontend/` and `cacheDir` to your scratch folder; run it as `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch>/vitest.mc9.config.mts <files>`. Build the same way with `vite.config.ts` and `--outDir` in your scratch folder. If you cap workers, pass `--minWorkers` with `--maxWorkers`. Check that `hd-bots/frontend/node_modules/.vite` keeps its times.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`), shown with proof 1's method. `PYTHONPATH=<another checkout>` does not run the base: `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, outputs, XML, ladder JSON and recordings in your scratch folder (`hd/w6/MC-9/`; the run's prompt gives its full path), and name them relative to the run's scratch folder. Write no host name into the repository.

## Return

- The cut's commit; the commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; the cut's run beside the head's for every regression test.
- Step 0's outputs: the test count, the tie probe, the fork probe at the base and at your cut, the four breaks reproduced, the digest totals, the ruff lines.
- As built: the decision, action and result types quoted; the offers table as built, with every reason it gives and the engine check each comes from; how a declaration and a block answer are joined; `begin_turn` and `end_turn`; `start`; `from_request` and `to_request`; `state_facts`' keys.
- The fuzz's and the property test's totals; the puzzle agreement.
- The registry: the rungs, the driver, `CAPS` with how it was set; the two recorded ladder runs.
- The fork's and a step's costs (PLAN §5's row), with the load average and the machine.
- The digest after each step (`cmp`), and `first_diff.py` for step 1.
- Every test id added, changed on purpose or deleted, with the reason; every id whose outcome changed, with the reason; every recording difference, with its cause and step.
- The Ultra prompt's new lines (step 9), quoted.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these if they still hold:
  - A Haste Worker (Alex's Scout) is offered a mine the turn it is played, since MC-6's engine allows it: checked at your cut (a test of `legal_actions`).
  - (MC-11) The bot's own turn still calls `mc.*` directly and is not split around a person's block (§7.16).
  - (no owner named) A served Minecraft match always gives the seat added first, the person, turn 1: `MinecraftModeAdapter` keeps the default `shuffle_turn_order` and there is no coin (`mode_adapter.py`, PKM-7's file this wave). Reproduce it through a served match before you report it.
