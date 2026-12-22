# MC-3: Minecraft: the engine's answer, the numbers a player loses to, and the dead combat module out

Wave 3. Needs MC-2 and SRV-2 (both merged in wave 2). Later units that build on it: MC-4 (W4, fair blocking; the next owner of `src/engine/minecraft.py`), MC-5 (W5, the card-target model), SRV-3 (W5, deletes the `minecraft_exposed_targets` field this unit stops filling), MC-9 (W6, legal actions; offers avatar attacks by column only), MC-13 (W10, the log and the board on the client kit). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-3 (`PLAN.md:709`). Brief written 2026-12-13. Every line number below was read at `hd-bots` `2851400b8` (wave 2 merged).

## Goal

The owner asked for the breaks a player meets to be fixed, what happens in a game made clear, and dead code deleted. In Minecraft today the server answers "Action accepted" to every move, even one the engine refused, and two ways to lose (oil counters, an empty deck) and the bot's gear never reach the screen. A player in a browser lost a game to oil counters with the bot at 8 HP and nothing on screen to say why (`minecraft.play.md` break 2), and watched a tapped Worker "mine" with a success answer (break 5).

What a player or a caller sees when it is done:

| | At the base | After MC-3 |
|---|---|---|
| A move the engine refuses: a Worker that is tapped or summoning sick, an occupied cell, too few materials, a biome already mined, an explore past level 3, a block with no attack pending | The server answers `(True, "Action accepted")`, nothing happens, and the log says it did ("Human assigned a worker to mine.") | The engine's reason ("Worker is not ready") shows next to the board at every width. No log line |
| A move the engine takes | "Action accepted" | The engine's own message ("Mined biome") |
| Oil counters | Not sent. The end screen guesses oil by elimination (`MCGameView.tsx:18-29`) | "Oil 3/5" by a seat's HP once it has a counter. The end screen reads the count |
| Deck sizes and the bot's hand size | Sent (`session.py:517-518`), never drawn | Drawn for both seats, each with a tooltip |
| The bot's weapon and armor | Invisible (`minecraft.play.md` break 7) | The bot's avatar hit and armor value, each with the gear card's name in its tooltip. Your own gear panel shows the same numbers |
| A mob's number | Its power. Wolf Pack reads 3 and hits for 5; a Hostile hits for 1 more at night (break 6) | What it deals when it attacks now: night, pack and lord bonuses included |
| An avatar attack request that names a target and no column (the client never sends one; a crafted request does) | Hits that object wherever it stands. A probe hit a Bed behind an Iron Door and a Cobblestone Wall (PUZ-mc) | Refused: "Pick a column to attack" |
| Rematch | Medium, the server's default decks (`MCGameView.tsx:197-209`) | The same match: the state's `match_config` posted back |
| An Ultra pilot (`prompts/ultra_ai/minecraft.md`) | Told to answer a mulligan it is never asked, that a player has 8 biomes, that every card takes a cell and that exploring costs 1 wood | Told what is true, and where oil and the live numbers are |
| `/new-game` | Points agents at the dead `minecraft_combat.py` and writes `GameModeMeta.blurb` and `accent`, which FE-4 deletes this wave | Points at the column combat in `minecraft.py`; writes neither field |

Nothing else about how Minecraft plays changes. Bot games are unchanged event for event (proof 3).

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN §4.7 row MC-3 (`PLAN.md:709`), and rows MC-4, MC-5, MC-9 and MC-13 for what comes later. §3.1, the Minecraft row. §3.2 rules 5 and 6 (words at rest; every number has a tooltip). §3.3 items 3 and 4 (why a move is refused; current values). §2.1 (the proof rule). §2.6, the `/new-game` row. §4.2 ("Files", "Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"). §4.3, the rows for `src/engine/mode_adapter.py`, `src/engine/game.py`, `src/server/session.py`, `src/server/models.py` and `.claude/commands/*.md`. §4.9 items 65, 114, 119 and 127.
- `docs/draft-door/games/minecraft.md`: §5 items 3 and 4 (lines 122-123), §6 "Missing" (line 162) and breaks 2, 4 and 5 (lines 166, 168, 169), §7 units 1, 4 and 5 (lines 181, 184, 185). This brief overrides the note where they differ. §5 item 4 says to make `create_combat_manager` return `None`: that breaks every Minecraft session (step 3).
- `docs/draft-door/games/minecraft.play.md`: breaks 2, 5, 6 and 7 (lines 39-61); "What is not clear", the lines on refusals and the bot's state (lines 92 and 95).
- Wave-2 reports: `wave-2/reports/SRV-2.md` ("The answer contract as built", lines 147-156; "Breaks met", line 213), `MC-2.md` (whole; proof 4 is the bot digest this unit reruns), `PUZ-mc.md` (line 22, "the front row is row 2"; "Breaks met", line 201), `MTG-8.md` line 69, `FE-3.md` lines 163 and 175, `INTEGRATION.md` lines 77, 288-291, 306-308 and 603 (the Minecraft recording).
- The client kit's refusal parts: `frontend/src/components/draft/RefusalNote.tsx` (`useRefusal`, `RefusalNote`). Import them; do not edit the kit.
- The code: `src/engine/minecraft_turn.py` whole; `src/server/modes/mc.py` whole; `src/server/modes/base.py:296-365` (`submit_human_action`); `src/engine/minecraft.py:377-501` (`mine_biome`, `explore_biome`, `avatar_attack`), `:621-692` (`column_target`, `_mob_attack_power`), `:1002-1060` (`resolve_combat`); `src/engine/mode_adapter.py:31-41`, `:223-226`, `:319-338`, `:505-512`, `:716-847`; `src/server/session.py:220-226`, `:510-545`, `:596-600`, `:683-715`, `:1945-1968`; `src/engine/game.py:1269-1281`; `frontend/src/pages/MCGameView.tsx`, `frontend/src/components/game/MCGameBoard.tsx` and `frontend/src/hooks/useMinecraftGame.ts` whole.

## Files you own

- `src/engine/minecraft_turn.py`
- `src/server/modes/mc.py`
- `src/engine/mode_adapter.py`: only the `GameModeAdapter` docstring bullet at `:39`, `GameModeAdapter.tap_ability_blocked_by_summoning_sickness` (`:323-338`), Hearthstone's override of it (`:505-506`), `MinecraftModeAdapter.create_combat_manager` (`:731-733`) and `MinecraftModeAdapter.apply_player_damage` (`:808-816`, to call step 5's armor reader)
- deleted: `src/engine/minecraft_combat.py`
- `src/engine/minecraft.py`: only step 5 (two public readers; `avatar_attack` calls one of them)
- `frontend/src/pages/MCGameView.tsx` and `MCGameView.test.tsx`; `frontend/src/components/game/MCGameBoard.tsx` and `MCGameBoard.test.tsx`; `frontend/src/hooks/useMinecraftGame.ts` and `useMinecraftGame.test.ts`
- `.claude/commands/new-game.md`: only line 115 (Agent 2's `minecraft_combat.py` pattern), the accent sentence at the end of line 201, and the `blurb` and `accent` template lines (`:222-223`)
- `prompts/ultra_ai/minecraft.md`
- new: `tests/test_minecraft_server_answers.py`, `tests/test_minecraft_client_state.py`

Beyond the plan's row: `src/engine/minecraft.py`, `apply_player_damage`, step 8 (Rematch) and the two new test files. The server must send the avatar's hit and its armor. Today the engine computes each inline (`minecraft.py:478-484`, `mode_adapter.py:810-815`), so without step 5 the server would hold a second copy of two rules. No wave-3 unit owns `minecraft.py` (MC-4 owns it next, in W4), and `mode_adapter.py` is this unit's file in W3 (§4.3). Step 8 is a break a player meets, fixed in a file this unit owns.

## Do not touch

- `src/server/session.py` (MTG-5 this wave). Nor `src/server/models.py` or `frontend/src/types/game.ts` (SCP-4): `GameStateResponse.minecraft_exposed_targets` (`models.py:565`) and its TS type (`game.ts:445`) stay, and SRV-3 deletes them in W5. `src/engine/game.py` and `src/engine/turn.py` (ENG-RNG).
- In `mode_adapter.py`: the Hearthstone first-player shuffle (`shuffle_turn_order`, `:508-512`; HS-6 moves it in W4, and ENG-RNG leaves it to this file's owner), every `includes_game_log_in_state` (SRV-3, W5), and everything else not listed above.
- `src/ai/**`. `mc.exposed_grid_targets` (`minecraft.py:657-665`) stays: the legacy bot calls it (`minecraft_adapter.py:387`), and MC-12 deletes both.
- `src/cards/**`, every card's text, cost and stats.
- `frontend/src/components/draft/*` (the kit; FE-4 edits `ActionLog.tsx` this wave). `frontend/src/draft/minecraft.ts`. `frontend/src/data/rulesSheets/minecraft.md`: it already states the oil rule (line 39).
- `tests/server/**`, `tests/fixtures/**` (never commit a recording), `tests/ai/minecraft/*`. PUZ-mc's loader already calls `mc.avatar_attack` with a column only (`tests/ai/minecraft/puzzle_setup.py:429-445`), so no position's answer moves.
- `docs/**`, `CLAUDE.md`.

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Reproduce and record the base

Before any edit, at your base, keep each output in your scratch folder:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_mode_loop.py tests/server/test_client_state_fixes.py tests/server/test_action_result.py tests/server/test_client_state_snapshots.py tests/test_mode_adapter_dead_llm.py tests/test_tool_paths.py tests/test_non_mtg_mode_health.py`. Measured by the brief writer on a checkout of `2851400b8`: `437 passed in 48.06s`.
2. The probe `hd/w3/_plan/mc3/probe_answers.py` in the run's scratch folder (copy it to yours). It makes a real match with `create_match`, waits for the human's turn, and submits each move through `session.handle_action`. At `2851400b8` it printed:
   ```
   sick Worker: (True, 'Action accepted') 0.05s biome mined: False new log lines: ['Human assigned a worker to mine.']
   tapped Worker: (True, 'Action accepted') biome mined: False
   frontmost of column 1 is the Wall: True
   bare-target avatar attack: (True, 'Action accepted') Bed zone: ZoneType.BATTLEFIELD Bed damage: 1 avatar action used: True
   client state mode_state: {} | exposed targets sent: True
   ```
   The unarmed avatar's 1 damage landed on a Bed behind an Iron Door and a Cobblestone Wall. PUZ-mc's `hd/w2/PUZ-mc/bare_target.py` shows the same with a Diamond Sword: the Bed goes to the graveyard (rerun at `2851400b8`: `True Avatar attacked Bed zone after a bare target_id avatar attack: ZoneType.GRAVEYARD damage 6`).
3. The probe `hd/w3/_plan/mc3/probe_combat_none.py`:
   ```
   as shipped: combat_manager: MinecraftCombatManager
   as shipped: GameSession built
   returning None: combat_manager: NoneType
   returning None: GameSession raised AttributeError 'NoneType' object has no attribute 'get_attack_declarations'
   override removed (base factory): combat_manager: CombatManager
   override removed (base factory): GameSession built
   ```
4. The Ultra mulligan. `GameSession._get_mulligan_decision` asks a Minecraft seat only if it is in `human_players` (`session.py:1961-1968`). An Ultra seat is not, so it keeps at once. The comment at `mc.py:30-33` says otherwise. `mc_human_players` is read only by the legacy bot (`minecraft_adapter.py:312`). Show it with a match made like SRV-2's step 0.6: `create_match(game_mode="minecraft", ai_difficulty="ultra")` with `_spawn_ultra_subprocess` patched to a recorder. After `start_game`, the Ultra seat has no entry in `minecraft_mulligan_pending`, and its hand is its first deal.
5. `git grep -n "tap_ability_blocked_by_summoning_sickness" HEAD -- . ':!docs'`: only the two definitions (`mode_adapter.py:323`, `:505`).
6. Record what the proofs compare:
   - The bot digest. Copy MC-2's `hd/w2/MC-2/bot_digest.py` (24 seeded bot-against-bot games, each starter deck against the next in both seat orders, every event with ids renumbered). Run it twice at the base with `PYTHONHASHSEED=0`; the two outputs must be identical. MC-2 measured 24 games, 606 turns and 9,729 events at its own head. Wave 2's other units may have moved those numbers, so take yours from your base.
   - The Minecraft recording: `python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.base.json`.
   - `ruff check --select F` on the four Python files you edit prints `All checks passed!` for each at `2851400b8`.

### Step 1. The engine answers the human path

`src/engine/minecraft_turn.py` adopts SRV-2's contract (`base.py:313-318`, `:329-331`, `:360-365`): a turn manager that defines `human_action_result` has its answer passed to the client, and the move's log line is written only when that answer is ok.

1. `MinecraftTurnManager.__init__` (`:18-25`) sets `self.human_action_result: tuple[bool, str] | None = None`.
2. `_run_human_turn` (`:107-133`): after `execute_action` (`:125`), store `(ok, message)`. In the `MC_END_TURN` branch (`:119-124`), store `(True, "Turn ended")` before the `break`. An End Turn that ends the game during the bot's turn must still answer ok: `tests/server/test_mode_loop.py:155` asserts it.
3. `_run_pending_block_prompt` (`:145-154`): after the human's `MC_DECLARE_BLOCKERS` reaches `execute_action` (`:148`), store its `(ok, message)`.
4. The reasons are the engine's own, unchanged: "Worker is exhausted" (`minecraft.py:404`), "Worker is not ready" (`:406`), "Grid cell is occupied" (`:311`), "Not enough materials" (`:315`), "Biome already mined this turn" (`:387`), "Avatar action already used" (`:391`, `:444`, `:474`), "Biome cannot be upgraded further" (`:450`), "No legal attackers" (`:940`), "No blocks are being declared" (`:977`).
5. Nothing changes in `mc.py` for this. `_move_log` (`mc.py:120-139`) composes the line before the submit, and the base method now writes it only on an ok answer.

Regression tests in `tests/test_minecraft_server_answers.py`, through a real match made by `create_match`, as `tests/server/test_mode_loop.py:33-79` does (`new_match`, `wait_for_human_turn`; import them, or copy them if the import misbehaves under pytest). Put each Worker on the battlefield with `game.create_object` (the probe's `put` does), then:

- A summoning-sick Worker, `MC_ASSIGN_WORKER`: `session.handle_action` returns `(False, "Worker is not ready")`. The biome is not mined, the materials are unchanged, and `session._game_log` gains no line. `routes.match.submit_action` (called as `tests/server/test_action_result.py:84` does) answers `success=False` with that message. This is the plan's proof.
- A tapped Worker: `(False, "Worker is exhausted")` (`minecraft.play.md` break 5).
- An avatar mine of an unmined biome: `(True, "Mined biome")`, and its log line is written.
- `MC_DECLARE_BLOCKERS` on the human's own turn with no attack pending: `(False, "No blocks are being declared")`.

At the base each of the four answers `(True, "Action accepted")`.

### Step 2. An avatar attack names a column

PLAN §4.9 item 119 (PUZ-mc). `avatar_attack` (`minecraft.py:462-501`) hits `target_id` when no column is given, and `mc.py` copies `request.targets[0][0]` into the avatar action (`:69`, `:93`).

1. `mc.py:88-95`: the `MC_AVATAR_ACTION` dict carries `target_column` and no `target_id`.
2. `MinecraftTurnManager.execute_action`, attack branch (`minecraft_turn.py:203-208`): when `target_column` is not an int from 0 to 2, return `(False, "Pick a column to attack", [])`. Otherwise call `mc.avatar_attack(game, player_id, target_column=...)` with no `target_id`. This is the one check, on the path every human or Ultra move takes. The client always sends a column (`useMinecraftGame.ts:149-151`), so no player loses a move.
3. `mc.avatar_attack` keeps its `target_id` parameter. Two tests call it with no column to hit the avatar (`tests/test_minecraft_regressions.py:49`, `tests/test_minecraft_interceptors.py:1297`), and the function is MC-4's next. List it in your report for MC-4 and MC-9.

Regression test (same file): the bot's column 1 holds a Bed at the back, an Iron Door and a Cobblestone Wall in front (row 2 is the front: `minecraft.py:641`, PUZ-mc report line 22). `MC_AVATAR_ACTION` with `action_kind="attack"`, `targets=[[bed_id]]` and no column returns `(False, "Pick a column to attack")`. The Bed has no damage, and `mc_avatar_action_used` is still false. Then the same request with `target_column=1` returns `(True, "Avatar attacked")`: the Wall takes the hit and the Bed does not. At the base the first request answers `(True, "Action accepted")` and the Bed takes 1 (step 0.2).

### Step 3. `minecraft_combat.py` out

1. Delete `src/engine/minecraft_combat.py` and `MinecraftModeAdapter.create_combat_manager` (`mode_adapter.py:731-733`). The base factory (`:223-226`) then builds MTG's `CombatManager`, as it does for SCP and Cats. Do not return `None`. `GameSession.__post_init__` (`session.py:224-225`) calls `game.set_attack_handler` and `set_block_handler`, which write onto the combat manager (`game.py:1269-1281`), so `None` raises `AttributeError` in every Minecraft session (step 0.3). The MTG manager does nothing here. `MinecraftTurnManager.run_turn` never calls `run_combat` (the combat step at `turn.py:297` belongs to the base turn), and the Minecraft turn never enters `Phase.COMBAT` (`minecraft_turn.py:51`, `:74`, `:94`), so `session.py:598-600` never reads `combat_state`.
2. In the same commit, `.claude/commands/new-game.md:115`: Agent 2's patterns become `src/engine/minecraft.py` (column-based: `declare_attackers`, `declare_blockers`, `resolve_combat`, `column_target`) and `src/engine/combat.py` (MTG attacker/blocker). Without it, `tests/test_tool_paths.py` fails on the deleted path.
3. Grep first, as the rules below say: at `2851400b8` the only other hit for `minecraft_combat.py`, `minecraft_combat import` or `MinecraftCombatManager` outside `docs/` is `mode_adapter.py:732-733`.

### Step 4. The two dead hooks out

PLAN §4.9 item 65 (MTG-8). Delete `GameModeAdapter.tap_ability_blocked_by_summoning_sickness` (`mode_adapter.py:323-338`) and Hearthstone's override (`:505-506`). Nothing has called them since MTG-8, which moved the rule to `mana.summoning_sick`. Also delete the class docstring's bullet "summoning sickness uses timestamp + haste" (`:39`): it describes that hook.

### Step 5. Two readers in `minecraft.py`

1. `avatar_hit(state, player_id) -> int`: what that seat's avatar attack deals now. It is the body of `avatar_attack`'s amount (`minecraft.py:478-484`): the equipped weapon's `mc_attack` (1 when it has none) plus the weapon's own power changes (`get_power`; Enchanting Table's +1), or 1 with no weapon. `avatar_attack` calls it.
2. `avatar_armor(state, player_id) -> int`: the equipped armor's `mc_armor`, else 0. `MinecraftModeAdapter.apply_player_damage` (`mode_adapter.py:808-816`) calls it (a local import, as `:839` does).
3. No behavior change. Proof 3 (the digest) and the existing tests show it, `tests/test_minecraft_regressions.py`'s Enchanting Table test among them. You may name the readers differently if the report says so.

### Step 6. The server sends the numbers and stops sending exposed targets

In `MinecraftModeAdapter.client_fields` (`mc.py:141-172`):

1. Delete the exposed targets (`:152`, `:163`, `:170`). The response then carries `minecraft_exposed_targets: {}` (the default, `models.py:565`) until SRV-3 deletes the field. Correct the docstring (`:142-143`).
2. Return `mode_state` (`models.py:605`; PLAN §4.3: new per-game fields go there) with exactly these keys:
   ```python
   "mode_state": {
       "oil": {pid: player.mc_oil_counters for each seat},
       "oil_to_lose": mc.OIL_COUNTERS_TO_LOSE,                     # 5, minecraft.py:504
       "attack": {obj.id: mc._mob_attack_power(obj, state) for each MC_MOB on the battlefield, both seats},
       "avatar": {pid: {"attack": mc.avatar_hit(state, pid), "armor": mc.avatar_armor(state, pid)} for each seat},
   }
   ```
   `_mob_attack_power` (`minecraft.py:668-692`) is what `resolve_combat` deals for an attacker (`:1028`). Call it under its current name: tests already do (`tests/test_minecraft_tcg.py:660`), and renaming it is not this unit's. The whole board is public (`minecraft.md` §4), so both viewers get every key.
3. Hand size, deck size and gear need nothing new. `PlayerData.hand_size` and `library_size` (`session.py:517-518`) and `mc_avatar_gear` (`:537`) go to both viewers, and the gear cards are on the battlefield with `mc_gear_slot`.
4. Correct the comment at `mc.py:30-33` (step 0.4). The session asks only `human_players` for the mulligan. `mc_human_players` tells the legacy bot which defenders block through the prompt.

Regression tests in `tests/test_minecraft_client_state.py`. Build a `GameSession` directly, as `tests/test_minecraft_tcg.py:1946-1965` does (no game loop needed), and read `session.get_client_state(human)`:

- A seat at 3 oil counters: `mode_state["oil"][seat] == 3` and `oil_to_lose == 5`. A Phyrexian Crusader (aerial, infect) hitting an empty column raises the sent count by the damage it deals.
- Wolf Pack (printed 3) with two other Workers: `attack[wolf] == 5`. An unblocked attack into an empty column takes exactly that from the defender's life. A Zombie (Hostile) at night: its printed power plus 1.
- The avatar's `attack` is 1 unarmed, 4 with an Iron Sword, and 5 with the Sword after an Enchanting Table. Each equals the life the defender loses to `mc.avatar_attack` into an empty column. With Diamond Armor on the defender, `armor == 4`, and a hit of 6 takes 2.
- With grid cards in front, `minecraft_exposed_targets == {}`.

At the base `mode_state` is `{}`, so every case but the last fails, and the last fails because the targets are sent.

### Step 7. The client shows them, and shows a refusal by the board

1. `useMinecraftGame.ts`:
   - Export a `MinecraftModeState` type with step 6's shape. Return `modeState`, read from `gameState.mode_state`, with empty maps for missing keys. `types/game.ts` types `mode_state` as `Record<string, unknown>` (`:486`) and is not yours, so narrow it here.
   - `sendMCAction` (`:18-55`) submits through the kit's `useRefusal().submit` and answers `{ ok: result.success, reason: result.message }`. A thrown error shows its message the same way and does not reach the click handler as a rejection. Drop `setError(result.message)` for a refusal. The store's `ui.error` stays for socket errors (`:15`).
   - Return `refusal` (the reason, or `null`) and `dismissRefusal`.
2. `MCGameBoard.tsx`:
   - A `RefusalNote` with the hook's `refusal`, inside the board next to End Turn (`:736-740`). It must not sit in the sidebar `aside`, which is `hidden` below `lg` (`MCGameView.tsx:278`). The note clears when the next submit starts.
   - `CardTile` (`:134-170`) takes an attack number. Battlefield mob tiles show `modeState.attack[card.id]` in place of `card.power`, with a tooltip saying it is what the mob hits for when it attacks: your mobs (`:768-785`), the opponent's (`:636`) and the attacker tiles of the block prompt (`:709`). Hand cards keep their printed power. The block prompt's blocker list (`:722`) keeps `mob.power`, because a blocker deals back its power without attack bonuses (`minecraft.py:1056`). Its tooltip says so.
   - In the header (`:591-604`), for each seat: the deck count (`library_size`), and for the opponent also the hand count (`hand_size`). "Oil n/5" when that seat's oil is above 0, nothing at 0. The avatar hit, and the armor value while armor is equipped. Every new number has a `title` naming it. The weapon's and the armor's titles also name the gear card, found through `mc_avatar_gear` and the battlefield.
   - The gear panel (`:805-827`): each slot keeps its card name and gains its number (the weapon's hit, the armor's value).
   - Add no visible word but "Oil" (PLAN §3.2 rules 5 and 6). The board is over its word budget today, and MC-13 brings it down.
3. `MCGameView.tsx`: `lossCause` (`:25-29`) reads oil from `mode_state`. Its order: HP at 0 or below, then oil at `oil_to_lose` or more, then an empty deck. Update the comment at `:18-24`. The sidebar's error box (`:310`) shows only what the store's error still carries.

Vitest regression tests:

- `MCGameBoard.test.tsx`:
  - With `mode_state.oil = { alice: 0, bob: 3 }` and `oil_to_lose: 5`, the opponent's side shows "Oil 3/5", and no "Oil" shows for you. This is the plan's proof.
  - With Diamond Armor on bob (the armor card on the battlefield with `mc_gear_slot: 'armor'`, `bob.mc_avatar_gear.armor` its id, `mode_state.avatar.bob.armor = 4`), an element whose title names "Diamond Armor" shows 4. Bob's weapon is shown the same way with its hit. This is the plan's other proof.
  - Both deck counts and bob's hand count are found by their titles.
  - Wolf Pack with `power: 3` and `mode_state.attack` 5 shows 5.
  - A `refusal` of "Worker is not ready" renders with `role="alert"` inside the board, outside any `aside`.
  - Delete the fixture's `minecraft_exposed_targets` (`:82`).
- `useMinecraftGame.test.ts`: a submit answered `{ success: false, message: 'Worker is not ready' }` sets `refusal` to that message and leaves `ui.error` unset. The next submit clears it when it starts.
- `MCGameView.test.tsx`: the oil end-screen test (`:154-163`) gets `mode_state.oil.alice = 5` and keeps its id. The hook mock (`:14-41`) gains the new return values.

At the base each new assertion fails: no "Oil", no counts, and Wolf Pack reads 3.

### Step 8. Rematch replays the match

`handleRematch` (`MCGameView.tsx:197-223`) posts `gameState.match_config` when the state carries one (SRV-2 sends it, `session.py:713`; typed at `game.ts:492`), and today's three-field request otherwise. Delete the comment at `:197-199`: it says no state tells the client the match's decks or difficulty, which SRV-2 made false. Vitest: with a `match_config` of `{ ai_difficulty: 'hard', ... }` in the state, Rematch calls `api.create` with that object. The existing Rematch test (`:207-225`) passes as it is. At the base `api.create` gets only `mode`, `game_mode` and `player_name`.

The plan gives Rematch to the kit's `EndScreen` when MC-13 adopts it (§3.1, "Rematch forgets the match"). It is done here because a player meets it now, and MC-13 replaces this end screen anyway.

### Step 9. The Ultra prompt and `/new-game`

1. `prompts/ultra_ai/minecraft.md` (PLAN §4.9 item 114). Correct each line the code contradicts:
   - `:41` "biome slots per player (8 each)": each player has 3 (`minecraft.py:33-37`).
   - `:44-45` and the turn loop's step 1 (`:79-80`): an Ultra seat is never asked for a mulligan. The server keeps its opening hand at once (`session.py:1961-1968`), so `minecraft_mulligan_pending` never names it. Delete both mulligan instructions, and say in one line that the opening hand is kept.
   - `:59`: `cell` is needed only for a structure or a block (`minecraft.py:305-311`). A mob, tool or action plays without one.
   - `:61`: `action_kind` is `mine`, `explore` or `attack`. `biome_index` goes with mine and explore. An attack needs `target_column` (0-2) and takes no `target_id` (step 2).
   - `:62` and `:94` "(1W)": exploring spends the avatar action and costs no material (`minecraft.py:437-459`).
   - Under "Key fields", add one line for `mode_state` (step 6: oil, `oil_to_lose`, attack, avatar).
   - Leave the strategy-document pointers (`:14-25`). The wiki unit (MC-14) replaces them.
2. `.claude/commands/new-game.md` (PLAN §4.9 item 127): delete the template's `blurb` and `accent` lines (`:222-223`) and the last sentence of `:201` ("If the engine reuses an existing accent, that's fine; do not invent a new accent without a UI reason."). FE-4 deletes both fields from `GameModeMeta` this wave. Neither unit's head needs the other's: the command is text.

## Open items the planner gave this unit

Reproduce each first (step 0).

| Item | Found by | Step |
|---|---|---|
| Refused moves answer "Action accepted" (`minecraft.md` §6 break 2, §7 unit 4) | reader's note, MC-0 | 1, 7 |
| Oil counters, both decks, the opponent's hand size and gear not shown; shown power is not what a mob hits for (§7 unit 5) | reader's note, play note | 5, 6, 7 |
| `minecraft_exposed_targets` built and never read (§5 item 3) | reader's note | 6 |
| `minecraft_combat.py` has no caller (§5 item 4) | reader's note | 3 |
| 119: an avatar attack with a bare `target_id` ignores the columns | PUZ-mc | 2 |
| 65: `tap_ability_blocked_by_summoning_sickness` and its Hearthstone override have no caller | MTG-8 | 4 |
| 114: the Ultra prompt describes a mulligan it is never asked | SRV-2 | 9 |
| 127: `/new-game`'s template writes `GameModeMeta.blurb` and `accent` | FE-3 | 9 |

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head.** Python: `git diff <base>..HEAD -- src/engine/minecraft_turn.py src/server/modes/mc.py src/engine/minecraft.py src/engine/mode_adapter.py src/engine/minecraft_combat.py | git apply -R`, run `tests/test_minecraft_server_answers.py` and `tests/test_minecraft_client_state.py`, then `git checkout -- src/engine/minecraft_turn.py src/server/modes/mc.py src/engine/minecraft.py src/engine/mode_adapter.py` and `rm src/engine/minecraft_combat.py` (the reverse recreates the deleted file, and git does not track it at your head). Confirm `git status --short` prints nothing. Client: the same with `frontend/src/pages/MCGameView.tsx frontend/src/components/game/MCGameBoard.tsx frontend/src/hooks/useMinecraftGame.ts`, running the three test files. Paste both runs.
2. **Tests.** Step 0.1's command at your head: every base id passes except `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` (changed on purpose, "Recordings" below), plus your new ids.
3. **Bot play unchanged.** The step-0.6 digest at your head is byte-identical to the base's. Steps 3 and 5 touch the engine every bot game runs, and the digest shows they changed nothing. Any difference stops the unit until it is explained and fixed.
4. **Searches, each with no output:**
   - `git grep -n "minecraft_combat\.py\|minecraft_combat import\|MinecraftCombatManager" HEAD -- . ':!docs'`
   - `git grep -n "tap_ability_blocked_by_summoning_sickness" HEAD -- . ':!docs'`
   - `git grep -n "blurb:\|accent:" HEAD -- .claude/commands/new-game.md`
   - `git grep -n "minecraft_exposed_targets" HEAD -- src frontend/src tests prompts .claude` shows only `src/server/models.py:565` and `frontend/src/types/game.ts:445` (SRV-3's).
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
5. **Lint.** `ruff check --select F src/engine/minecraft_turn.py src/server/modes/mc.py src/engine/minecraft.py src/engine/mode_adapter.py tests/test_minecraft_server_answers.py tests/test_minecraft_client_state.py` prints `All checks passed!`.
6. **Imports and the client build.** `python3 -c "import src.server.main"` exits 0. From `frontend/`: `npx tsc --noEmit` exits 0, and the build (`tsc && vite build` with the scratch config below) exits 0.
7. **suite_diff** (PLAN §2.1) with the base files the run's prompt names. The only differences are your new ids (all passed) and the `[minecraft]` recording id. Any other changed id is a defect, or flaky by the rerun rule.
8. **The prompt.** Quote each corrected line of `prompts/ultra_ai/minecraft.md` beside the code line that makes it true.

## What must not change

- Bot play (proof 3), the card pool, and every rule, apart from the human path's avatar attack, which now needs a column.
- Every other mode. The deleted hooks had no caller. The Hearthstone shuffle and the log hooks in `mode_adapter.py` stay as they are.
- What the client sends, apart from Rematch's request body.
- Words on screen: nothing new but "Oil" and numbers.
- Every file under "Do not touch".

## Recordings

`tests/fixtures/client_state/minecraft.json.gz` records one seeded human-against-bot game (`tests/server/snapshot_recorder.py`). This unit changes what the server sends, and which lines the log keeps, so the `[minecraft]` recording test fails on purpose:

1. Record to scratch after steps 1 and 6 (`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.<step>.json`). Diff each with the base recording, every differing path and not only the first.
2. Name each difference with its cause. Expected, as a guess to check:
   - Step 1: the `game_log` lines of the scripted human's refused plays are gone. The recorder plays each hand card with no cell (`snapshot_recorder.py:358-378`), so a grid card is refused ("A grid cell is required") and a card it cannot pay for is refused ("Not enough materials"). At the base each still wrote "Human crafted X.". Later entries shift.
   - Step 6: `minecraft_exposed_targets` is `{}` in every snapshot, and `mode_state` holds the four keys.
   - Nothing else. Any other difference stops the unit until it is explained.
3. Do not commit a recording. List the test id as changed on purpose. The wave's integration re-records it on the merged head (§4.2).

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Its code is `hd-bots` at `2851400b8`. Work in your own git worktree. Under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first.
- **Precedence.** This brief wins over `PLAN.md` and the notes where they differ. Never edit `CLAUDE.md`.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it.
- **Git.** Commit each green step at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Leave no re-export of a moved or deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Run no tournament, ladder, server or long-lived process. The 24-game digest takes about a second and is allowed. Do not run `scripts/ci_quick.sh`: until FE-4 lands, its frontend step writes hd-bots' Vite cache.
- **The client.** Link `frontend/node_modules` to hd-bots' packages and never commit the link. Run vitest from `frontend/` with a config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` to your worktree's `frontend/` and `cacheDir` to your scratch folder: `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch>/vitest.mc3.config.mts <files>`. Name it `.mts`, as FE-2 found. Build the same way with `vite.config.ts`, `--outDir` in your scratch folder. If you cap workers, pass `--minWorkers` with `--maxWorkers` (vitest 2.1.9 refuses one alone). Check that `hd-bots/frontend/node_modules/.vite` keeps its times.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head, shown with proof 1's method.
- **Deleting a name or path.** First grep for it in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **suite_diff.** At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> after.xml --direct <base_direct.txt> after_direct.txt`. Rerun each differing id twice at the base and twice at your head. An id that changes between runs of one commit is flaky: list it, and it does not count. Keep the XML out of the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Name scratch files relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's outputs (the probes, the Ultra mulligan check, the grep).
- The answer contract as built: where `human_action_result` is set, and the answer for an End Turn, a refused move, an accepted move and a block.
- `mode_state` as sent, one example from a real state.
- The digest: games, turns, events, and the cmp result.
- Every test id deleted, and every test id whose outcome changed, with the reason. Every recording difference, with its cause and step.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these:
  - `mc.avatar_attack` still takes a bare `target_id` (MC-4, MC-9).
  - A blocker deals back `get_power`, without the night, pack and lord bonuses an attacker gets (`minecraft.py:1056` against `:1028`). Whether a bonus applies on defense is a rule question for MC-4 and MC-10.
  - `exposed_grid_targets` and `mc_human_players` are now read only by the legacy bot (MC-12).
  - The client still offers Explore on a level-3 biome, and the day discount after it was used (`minecraft.md` §6 break 2). The engine now says why it refuses. MC-9's legal actions retire the client's copy.
  - `declare_attackers` drops an illegal attacker, and `declare_blockers` an illegal block, without a word, when the rest of the declaration is legal (MC-4).
  - `_run_human_turn` ends a turn without asking after 200 actions, refused ones included (`minecraft_turn.py:113`).
  - `/new-game` Stage 10b (`new-game.md:230-265`) still tells a run to write `subtitle`, `stat` and `pickerStats` into `engineMeta.ts`'s `META`. Since FE-0 that record holds only `ix`, `completeness` and `leadEngine` (`engineMeta.ts:26`), and the rack copy lives in each game's `frontend/src/draft/<game>.ts`, which the command never asks a run to write (`DRAFT_GAMES`, `draft/index.ts:130`). A guess from the types, not run: a run that follows the command fails `tsc`, since `META`'s type rejects the extra keys and `DRAFT_GAMES` must hold every `GameModeId`. These lines are not this unit's.
