# MC-4: Minecraft: fair blocking, several attackers in one declaration, refusals with their reason, and one number for what a mob deals

Wave 4. Needs MC-3 (merged in wave 3). No other wave-4 unit's work is needed, and no other wave-4 unit edits a file this one owns. Later units that build on it: MC-5 (wave 5, the card-target model; the next owner of `src/engine/minecraft.py`), MC-9 (wave 6, `minecraft_legal_actions.py`, which can list attacks and blocks with this unit's two refusal readers and offers avatar attacks by column only), MC-10 (wave 7, the combat model and solver, which follows this unit's blocker rule and its one-block-a-turn rule), MC-11 (wave 8, the port, whose `facts` must carry who blocked this turn), MC-13 (wave 10, the log and the board on the client kit). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-4 (`PLAN.md:728`), and §4.10 items 101 to 103 (`PLAN.md:1085-1087`). Brief written 2026-12-13. Every line number below was read at `hd-bots` `aeefe21f6` (wave 3 merged).

## Goal

The owner asked for the breaks a player meets to be fixed, for "normal mechanics" (PLAN §3.6: you choose your attackers and blockers, and a move works as printed), and for what happens in a game to be made clear. In Minecraft today a person attacks with one mob per request, and blocking never taps, so one bot blocker can block every one of those attacks in a turn (`minecraft.play.md` break 4: the bot's Bamboo Farmer blocked a Zombie, then Alex's Scout, and killed the Scout). The engine also drops an illegal attacker or block without a word and takes the rest, a person's turn ends without asking after 200 moves (refused ones counted), and a blocker hits back with a different number than the one it attacks with.

What a player or a caller sees when it is done:

| | At the base | After MC-4 |
|---|---|---|
| Declaring attacks | One mob per request: Attack, then a column, sent at once (`useMinecraftGame.ts:183-187`) | Pick any number of your ready mobs and a column for each, then press Attack once. They go in one declaration and deal damage in the order picked |
| One bot blocker against several of your declarations in a turn | It blocks each one (probe below: one Snow Golem blocked a Zombie, then a Spider) | A mob blocks at most once a turn. After it blocks, it is not a legal blocker again until the next turn starts |
| A declaration that names one mob that cannot attack | That mob is dropped, the others attack, and the answer is ok | Refused whole with the reason ("Spider is not ready"). Nothing taps and no attack trigger fires |
| A block answer with one illegal pair | The pair is dropped and the rest resolve | Refused whole with the reason ("Only Aerial or Reach can block Ghast"). The block prompt stays open and asks again |
| The block prompt's list | Every untapped mob of yours when the server's `legal_blockers` is empty (`MCGameBoard.tsx:571-574`) | Exactly the server's `legal_blockers` |
| What a blocker deals back | `get_power`: printed power and "until end of turn" pumps, without the night, pack and lord bonuses it attacks with. A night Zombie attacks for 3 and blocks for 2; Wolf Pack with two Workers attacks for 5 and blocks for 3 | Its ATK, the same number it attacks with. The tile and the block prompt show that one number |
| A person's turn | Ends after 200 moves, refused ones included, with no word (`minecraft_turn.py:116`) | Ends only on End Turn, the prompt's timeout or game over. Refused moves are not counted. After 200 taken moves, every move but End Turn is refused with "Move limit reached: end the turn" |
| An avatar attack called without a column | The engine hits the named object anywhere, or the avatar (`minecraft.py:503-510`); only the server path refuses it (MC-3) | The engine refuses it: "Pick a column to attack" |
| The rules sheet and the Ultra prompt | "block each attacker with one untapped mob"; "Hostile mobs attack with 1 more power" | Say a mob blocks once a turn, attacks go in one declaration, and ATK counts attacking or blocking |

Nothing else about how Minecraft plays changes. Bot-against-bot games change only where a blocker has a bonus (proof 3).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1, the Minecraft row (`PLAN.md:319`). §3.2 rules 5 and 6 (words at rest; every number has a tooltip). §3.3 items 3 and 4 (why a move is refused; current values). §3.5, the last bullet (a false rules sheet is rewritten until the wiki ships, `PLAN.md:380`). §3.6 (normal mechanics; design calls are the builder's, made on evidence and reported). §4.2 ("Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"). §4.3, the rows for `src/engine/mode_adapter.py` and `src/engine/game.py` (HS-6's in wave 4) and `src/engine/types.py` (no unit edits it). §4.7 rows MC-4, MC-5, MC-9, MC-10, MC-11 and MC-13. §4.10 items 101 to 103. §5, the row on id values and string hashing (`PLAN.md:1127`: every query builds an `Event` that draws an id).
- `docs/draft-door/games/minecraft.md`: §1 item 4 (line 12, the block rule as coded), §2 lines 25, 29, 33 and 35 (one declaration for the Bed and the face; digging is about width; every attack is also a defensive choice; a block saves only part), §6 break 3 (line 167), §7 units 6 and 13 (lines 186 and 193).
- `docs/draft-door/games/minecraft.play.md`: break 4 (lines 47-50) and line 132.
- Wave-3 reports: `wave-3/reports/MC-3.md` whole (the answer contract, lines 99-117; "Breaks met", lines 274-286); `wave-3/reports/INTEGRATION.md` lines 279-284 (the four items under MC-4) and line 562 (the Minecraft recording as re-recorded). The wave-3 brief `wave-3/MC-3.md` step 1 (how `human_action_result` reaches the client).
- The puzzle file's block positions: `tests/ai/minecraft/puzzles.yaml` lines 24-27 (`not_positions`, line 132 of the play note is MC-4's rules break, not a position), 281-310, 528-593; `tests/ai/minecraft/test_puzzles.py:497-541`.
- The code: `src/engine/minecraft.py:90-112` (`reset_for_turn`), `:483-519` (`avatar_attack`), `:685-709` (`_mob_attack_power`), `:746-1114` (`legal_blockers`, `can_block`, `auto_blockers`, `_column_from_raw`, `declare_attackers`, `declare_blockers`, `resolve_combat`); `src/engine/minecraft_turn.py` whole; `src/server/modes/mc.py:60-118` (how a block declaration reaches the engine off-turn) and `src/server/modes/base.py:251-365` (`get_human_action`, `submit_human_action`); `src/ai/minecraft_adapter.py:303-324` and `:612-639` (the legacy bot's attack and block calls, read only); `frontend/src/hooks/useMinecraftGame.ts` whole; `frontend/src/components/game/MCGameBoard.tsx:34-64`, `:134-175`, `:490-935`; `frontend/src/pages/MCGameView.tsx:140-165`, `:262-288`; `frontend/src/data/rulesSheets/minecraft.md`; `prompts/ultra_ai/minecraft.md:40-70`.

## Files you own

- `src/engine/minecraft.py`: only `reset_for_turn`, `avatar_attack`, `_mob_attack_power` (its docstring), `legal_blockers`, `auto_blockers` (the blocker's power, `:847`), `declare_attackers`, `declare_blockers`, `resolve_combat`, and the two new readers of step 1. MC-5 owns the rest of the file next wave; leave it.
- `src/engine/minecraft_turn.py`: `_run_human_turn`, `_run_pending_block_prompt`, the avatar-attack branch of `execute_action` (`:209-216`), and one new module constant.
- MC frontend files: `frontend/src/hooks/useMinecraftGame.ts` and `useMinecraftGame.test.ts`; `frontend/src/components/game/MCGameBoard.tsx` and `MCGameBoard.test.tsx`; `frontend/src/pages/MCGameView.tsx` and `MCGameView.test.tsx` (only if the hook's new `attack` type needs it).
- Beyond the plan's row (see "Scope against the plan's row"): `frontend/src/data/rulesSheets/minecraft.md` (lines 27 and 31); `prompts/ultra_ai/minecraft.md` (lines 44-47, 65-66); `tests/test_minecraft_tcg.py` (only `test_minecraft_aerial_attacker_cannot_be_blocked_by_ground`, `:921-960`); `tests/test_minecraft_regressions.py:49` and `tests/test_minecraft_interceptors.py:1297` (one call each); `tests/ai/minecraft/puzzles.yaml` only if a position's answer moves (the prototype below says none does).
- New: `tests/test_minecraft_fair_blocking.py`.
- Your report: `docs/draft-door/wave-4/reports/MC-4.md`.

## Scope against the plan's row

The row names `minecraft.py`, `minecraft_turn.py` (`_run_human_turn`) and the MC frontend files. This brief adds, each a Minecraft-track file no other wave-4 unit touches:

- `_run_pending_block_prompt` and the avatar branch of `execute_action` in `minecraft_turn.py`. Once a block can be refused (step 1), the person's block prompt must ask again. It asks once today (`:150-160`), so a refused block would end the bot's turn with its combat never resolved: the attackers stay tapped, nothing is dealt, and `minecraft_combat` stays at `declare_blockers` into the person's turn, where `modes/mc.py:62-66` would still take a block. The avatar branch collapses into the engine's check (step 4).
- `avatar_attack`'s `target_id` (step 4). The wave-3 integration placed it with MC-4 and MC-9 (`INTEGRATION.md:281`); no production caller passes it (every one passes `target_column`: `minecraft_turn.py:216`, `minecraft_adapter.py:284`, `scripts/play/mc_wet_test.py:391`, `tests/ai/minecraft/puzzle_setup.py:442`), and MC-4 owns the file this wave.
- The rules sheet and the Ultra prompt. Step 3 makes the sheet's block and night sentences false, and the plan rewrites a false sheet until the game's wiki ships (§3.5). The prompt documents the declaration and block actions whose answers this unit changes.
- `tests/test_minecraft_tcg.py::test_minecraft_aerial_attacker_cannot_be_blocked_by_ground` pins the silent drop this unit removes (`:946-960`: "Block was discarded — Ghast went unblocked"). It is a Minecraft-track test no other unit owns, so this unit rewrites it, keeping its id. The two `avatar_attack` calls in the regression and interceptor tests pass no column and must name one after step 4.

## Do not touch

- `src/server/modes/mc.py`. It already passes a list of attackers (`:101-109`) and a block list (`:110-111`) to the engine, and needs no change. Its `client_fields` docstring says `attack` is what a mob "hits for when it attacks", which stays true; list it for MC-13.
- `src/engine/mode_adapter.py` and `src/engine/game.py` (HS-6's this wave), `src/engine/turn.py`, `src/engine/types.py` (no unit edits it: no new `ObjectState` field, step 1 says where the record goes).
- `src/ai/**`. The legacy bot chooses blocks from `mc.legal_blockers` in both its modes (`minecraft_adapter.py:627-630`, `:639` through `auto_blockers`), so it obeys the new rule with no edit. MC-12 deletes it.
- `src/cards/**`: every card's text, cost and stats.
- `frontend/src/components/spectator/SpectatorGameBody.tsx` and `frontend/src/pages/ReplayView.tsx`. Both mount `MCGameBoard` and pass `canBlockMob` and `onAttack={noop}` (`SpectatorGameBody.tsx:233-252`, `ReplayView.tsx:197-215`). Keep both prop names in the board's props, or `tsc` fails there. A `() => void` noop still fits the new `onAttack` type.
- `frontend/src/components/draft/*` (the kit), `frontend/src/draft/minecraft.ts`, `frontend/src/types/game.ts`.
- `tests/server/**`, `tests/fixtures/**` (never commit a recording), `tests/ai/minecraft/puzzle_setup.py` and `test_puzzles.py`.
- `docs/**` other than your report, `CLAUDE.md`.

## The rules this unit makes

Write them as the engine runs them in the docstrings of `declare_attackers`, `declare_blockers` and `resolve_combat`. Where you change one on evidence, say so in the report with the reason (PLAN §3.6).

1. **Attacks go in one declaration.** A person names any number of their ready mobs, each with a column, in one request. They deal damage in the order named: `resolve_combat` walks `attacks` in order (`minecraft.py:1041`), and an unblocked attacker finds its column's front card at damage time (`:1076-1081`), so a front card killed by the first attacker lets the second reach the card behind. `handle_avatar_deaths` runs once at the end (`:1103`), which is why the Bed and the face go in one declaration (`minecraft.md` line 25).
2. **A declaration is taken whole or refused whole.** One attacker that cannot attack, or one block pair that is illegal, refuses the request with that entry's reason, and nothing in the game changes.
3. **A mob blocks at most once a turn.** Blocking does not tap. A mob that blocked is not a legal blocker again until the next turn starts.
4. **A mob's ATK is one number, and it is what the mob deals in combat, attacking or blocking.** Night, pack and lord bonuses count when it blocks, as they do when it attacks.

   The evidence, from the cards' text (`hd/w4/_plan/mc4/bonus_cards.txt` lists all 27 cards with a lord bonus or a dynamic one: pack, raid, trial, End):
   - The night bonus is printed as an ATK change with no "when attacking": Zombie (served) "Hostile. +1 ATK at Night.", and the same on Carnophage, Dread Husk, Phantom Wing and Backrooms Smiler.
   - Lords and packs are ATK or P/T changes: Pillager Patrol "Other Raiders you control gain +1 ATK.", Village Watchtower "Your Villagers get +1 ATK.", Wolf Pack "Pack: gains +1 ATK for each other Worker you control.", Stable Master "Other Animals and Friends get +1 ATK.", Stalker's Den "Other Stalker mobs you control get +1/+0."
   - The same words already count on defense when the engine stores them as a power change: Blaze "gets +1 ATK until end of turn" and Elder Guardian "each Worker you control gets +1 ATK until end of turn" are `PT_MODIFICATION`s (`alpha.py:410`, `:378`) that `get_power` reads, so a pumped Blaze deals its pump back as a blocker today while a night Zombie does not. One phrase, two rules: this unit makes it one.
   - No card text says a bonus applies only when attacking. The only line that does is the rules sheet's "Hostile mobs attack with 1 more power" (line 31), written in wave 1 from the code, and step 6 corrects it.
   - The losing reading (bonuses only when attacking) would need two numbers per mob on the board and would contradict "+1/+0".
5. **A person's turn ends only when they end it,** or when the prompt times out (`base.py:283-290`, unchanged) or the game ends. A refused move costs nothing. A cap on taken moves stays as a guard against an endless line of free moves, and at the cap the person is told to end the turn.

## Change

Do the steps in this order and commit each green step on its own. Steps 1, 2 and 4 must leave bot-against-bot play identical, event for event; step 3 is the one deliberate change to bot play.

Two notes on the digest of proof 3. First, PLAN §5 warns that every query builds an `Event` that draws an id, so a bot path that asks more could shift ids. In these games it does not show: `hd/w4/_plan/mc4/probe_block_bonus.py` wraps `resolve_combat` with two extra `get_power` calls per block, and all 24 games stay identical (the digest renumbers ids). Still, keep the bot path's calls as they are where you can. Second, a script must load `bot_digest.py`, which patches `uuid.uuid4`, before anything imports `src`: `src` binds `uuid4` at import, and a script that imports `src` first gets unseeded ids and a digest that does not match the seeded one (both such runs made for this brief differed from the base). `proto/digest_proto.py` and `probe_block_bonus.py` show the order. The same probe counted 91 blocks in the 24 games, 23 of them by a blocker whose ATK differs from its `get_power`, in 11 games. Step 3 changes 10 of those games; a guess for the eleventh: its bonus blocks met only Ranged attackers, which take nothing back.

### Step 0. Reproduce and record at the base (no commit)

Keep each output in your scratch folder.

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_mode_loop.py tests/server/test_action_result.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py`. Measured by the brief writer at a checkout whose code is `aeefe21f6`: `409 passed in 56.09s`.
2. The probe `hd/w4/_plan/mc4/probe_blocks.py` in the run's scratch folder (copy it to yours; it only reads). At `aeefe21f6` it printed (`probe_blocks.base.txt`):
   ```
   1. declaration 1: (True, 'Awaiting blockers') | block: (True, 'Combat resolved')
      declaration 2: (True, 'Awaiting blockers') | golem a legal blocker: True | block: (True, 'Combat resolved') | golem blocked spider: True
   1b. auto_block: golem blocked first: True | blocked second: True
   2. one sick attacker: (True, 'Awaiting blockers') | attackers taken: ['Zombie']
   3. ground blocker on Ghast + legal block: (True, 'Combat resolved') | wolf damage: 0 | golem damage: 2 | D life: 15
   4. night Zombie: printed 2 | attacks for 3 | deals back as a blocker 2
      Wolf Pack with two Workers: printed 3 | attacks for 5 | deals back as a blocker 3
   5. asked 200 times; last answer (False, 'Worker is not ready') | avatar mine taken: False
   ```
   Line 1 is the plan's break: one Snow Golem blocks two declarations in a turn, and line 1b shows the bot's own block choice doing it. Line 2 is item 102 for attackers, line 3 for blocks. Line 4 is item 101. Line 5 is item 103: a person who sends 201 refused moves and then a legal one loses the legal one, because the turn ended at 200.
3. The bot digest: copy `hd/w4/_plan/mc4/bot_digest.py` (MC-2's, as MC-3 ran it: 24 seeded bot-against-bot games, each starter deck against the next in both seat orders, every event with ids renumbered). Run it twice: `PYTHONHASHSEED=0 PYTHONPATH=. python3 <scratch>/bot_digest.py <scratch>/digest.base.jsonl`. The brief writer's two runs at `aeefe21f6`: `24 games, 540 turns, 9563 events`, `cmp` identical. Copy `hd/w4/_plan/mc4/first_diff.py` too (proof 3 uses it).
4. The Minecraft recording: `python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.base.json`.
5. `ruff check --select F src/engine/minecraft.py src/engine/minecraft_turn.py`: record what it prints.
6. `git grep -n "avatar_attack(" HEAD -- src tests scripts .claude prompts`: the callers step 4 must keep working (listed under "Scope against the plan's row").

### Step 1. One rule for who may attack and who may block, with its reason (`minecraft.py`)

1. Add `attacker_refusal(state, player_id, obj) -> str | None`: `None` when `obj` may attack now, else the reason. It holds today's checks from `declare_attackers` (`:930-938`), in their order:
   - `obj` missing, not yours, not on the battlefield, or not an `MC_MOB` → "Not your mob";
   - tapped or `mc_exhausted` → "<name> is exhausted" (the Worker's word, `:404`);
   - summoning sick without Haste → "<name> is not ready" (the Worker's word, `:406`). Call `has_ability` only for a sick mob, as `:937` does.
2. Add `blocker_refusal(state, defender_id, obj) -> str | None`: "Not your mob" (missing, not the defender's, not on the battlefield, not an `MC_MOB`); "<name> is exhausted" (tapped or `mc_exhausted`); "<name> already blocked this turn". `legal_blockers` (`:746-758`) returns the battlefield's objects, in battlefield order as today, for which it is `None`. It makes no query.
3. Who blocked this turn: `resolve_combat` adds each blocker it applies (the blocker on the battlefield at `:1047-1049`) to `state.turn_data["mc_blocked_this_turn"]`, a list of object ids. `reset_for_turn` sets it to `[]` beside its other per-turn keys (`:111-112`). It runs at every turn's start (`minecraft_turn.py:57`), and blocks happen only on the attacker's turn, so a mob that blocked can block again on the next opponent turn. Why there:
   - `types.py` takes no new field (§4.3).
   - The Minecraft turn never clears `turn_data`: it emits `TURN_END` itself (`minecraft_turn.py:101-104`), not through `TurnManager._emit_turn_end`, which clears it (`turn.py:658-661`). That is why `reset_for_turn` resets its own keys.
   - `obj.state.blocking` is cleared after each combat (`:1109-1112`), and `mc_last_blocked_attacker` is read by the Creeper's deathrattle (`alpha.py:430-433`, used at `:515`). Overload neither.
   - `turn_data` is not sent to the Minecraft client: `modes/mc.py` only writes `mc_human_players` into it (`:34`), and `client_fields` does not read it. Name the key in your report for MC-11, whose port puts it in `facts`.
4. `declare_attackers` (`:913-987`). First pass, with no side effect: check every entry with `attacker_refusal`, and an attacker named twice ("<name> is declared twice"). The first failure returns `(False, reason, [])`: nothing taps, no `mc_on_attack` fires, and `state.minecraft_combat` is untouched. An empty list keeps "No legal attackers" (`:956-957`). Second pass: today's loop body from `:939` (column, target, tap, `mc_on_attack`), in the order sent. An attacker that an earlier attacker's `mc_on_attack` took off the battlefield is skipped there, as it is today. The column rule stays (`_column_from_raw`, `_resolve_attack_target`: with no column the engine picks one).
5. `declare_blockers` (`:990-1016`). After the two phase checks (`:993-996`, unchanged), check every pair in the order sent, and return `(False, reason, [])` on the first that fails, leaving `state.minecraft_combat` at `declare_blockers` so the defender can answer again:
   - the attacker is not in this combat → "That mob is not attacking";
   - the attacker is named in two pairs → "<attacker> can have only one blocker" (one blocker per attacker is today's rule: `block_map` holds one blocker per attacker, `:1014`);
   - `blocker_refusal` gives a reason → that reason;
   - the blocker is named in two pairs → "<blocker> can block only one attacker";
   - `can_block` is false → "Only Aerial or Reach can block <attacker>".

   All legal: `resolve_combat`, as today.
6. You may word a reason differently if the report lists every one. Keep each under 8 words, with no engine word.

Regression tests in `tests/test_minecraft_fair_blocking.py`, at the engine, with objects made as `tests/test_minecraft_tcg.py:921-960` makes them (or as the probe's `put` does):

- **One Snow Golem cannot block two declarations in a turn** (the plan's engine test). A declares a Zombie, D's Snow Golem blocks it. A declares a Spider: the Golem is not in `state.minecraft_combat["legal_blockers"]`, and D's block with it answers `(False, "Snow Golem already blocked this turn")`. After `mc.reset_for_turn` for the next turn, the Golem is a legal blocker again.
- **The bot's block choice obeys it** (probe line 1b's position: D at 3 life with no Bed, A's two Zombies each into an empty column, `auto_block=True`). The Golem blocks the first Zombie and not the second, and D ends at 1 life. At the base the Golem blocks both and D stays at 3.
- **A declaration with one illegal attacker is refused with its reason.** A Zombie and a summoning-sick Spider: `(False, "Spider is not ready")`. The Zombie is untapped and not attacking, no `MC_DECLARE_ATTACKERS` event was emitted, and `minecraft_combat` is as before. The same Zombie named twice: `(False, "Zombie is declared twice")`.
- **A declaration with one illegal block is refused with its reason** (the plan's regression test; probe line 3's position). A Ghast and a Zombie attack. D answers Wolf Pack on the Ghast and the Snow Golem on the Zombie: `(False, "Only Aerial or Reach can block Ghast")`. No damage was dealt, and the phase is still `declare_blockers`. D then answers the Golem on the Zombie alone: `(True, "Combat resolved")`, and D takes the Ghast's 5. Also a tapped blocker: "<name> is exhausted".

At the base each refusal answers `(True, ...)` and the Golem blocks again, so every one of these fails.

Rewrite `tests/test_minecraft_tcg.py::test_minecraft_aerial_attacker_cannot_be_blocked_by_ground` (`:921-960`) under its own id. The Wolf Pack block on the Ghast is now refused with its reason, the combat still waits, and an empty block answer then lets the Ghast through for 5 (`p2.life == 15`).

Proof 3's digest must be byte-identical to the base after this step. The bot names only ready mobs (`minecraft_adapter.py:356-376`) and declares once a turn, so neither refusal nor the one-block rule reaches its games.

### Step 2. A person's turn and the block prompt (`minecraft_turn.py`)

1. `_run_human_turn` (`:110-138`). Replace `for _ in range(200)` (`:116`) with a loop that ends only on End Turn (`:122-128`), an empty action (`:120-121`) or game over (`:117-118`, `:136-137`). Add a module constant `MAX_MOVES_PER_TURN = 200` that counts taken moves only (an ok answer from `execute_action`). Once it is reached, answer every move but End Turn with `self.human_action_result = (False, "Move limit reached: end the turn")` without calling the engine, and keep asking. The rest of the loop body (`:129-135`) stays as it is.
2. `_run_pending_block_prompt` (`:140-180`), the person's branch (`:150-160`). Ask again while `state.minecraft_combat` is at `declare_blockers` and the game is not over. A refused block stores its answer, and the next ask releases that request with it: `get_human_action` sets the processed event (`base.py:266-268`), and `submit_human_action` returns the stored answer (`:362-365`). An answer that is not a block (the prompt's timeout sends `MC_END_TURN`, `base.py:283-290`) declares no blocks, as today (`:157-160`). The bot's branch (`:161-179`) does not change.

Regression tests (same file). Drive the turn manager of `Game(mode="minecraft")` with a stub `human_action_handler`, as probe step 5 does:

- **200 refused moves do not end a person's turn** (the plan's regression test). 201 Worker mines with a summoning-sick Worker, then an avatar mine of biome 0, then End Turn. The handler is asked 203 times, biome 0 is mined, and the turn ends on End Turn. At the base it is asked 200 times and the mine never happens (probe line 5).
- **At the cap a person is told, and the turn goes on.** With `MAX_MOVES_PER_TURN` patched to 2 (`monkeypatch.setattr` on the module): an avatar mine and a Worker mine are taken, a second Worker's mine answers `(False, "Move limit reached: end the turn")` and mines nothing, and only End Turn ends the turn.
- **The block prompt asks again after a refused block.** A's Ghast attacks with `auto_block=False`. D is not an AI seat and answers first Wolf Pack on the Ghast, then no blocks. The handler is asked twice. At the second ask, `human_action_result` is `(False, "Only Aerial or Reach can block Ghast")`. The final answer is `(True, "Combat resolved")`, and D took 5. At the base it is asked once and the first answer is `(True, "Combat resolved")`.

Proof 3's digest must still be byte-identical: neither path runs in a bot-against-bot game.

### Step 3. A blocker deals its ATK (`minecraft.py`)

Rule 4 above.

1. `resolve_combat`: the blocker's return damage (`:1073`, `"amount": int(get_power(blocker, state) or 0)`) becomes `_mob_attack_power(blocker, state)`.
2. `auto_blockers`: the blocker's power (`:847`, `b_pow = int(get_power(blocker, state) or 0)`) becomes `_mob_attack_power(blocker, state)`, so the engine's block chooser sees what a block will really deal. This is the legacy bot's block choice. MC-10's model follows the same rule.
3. `_mob_attack_power` keeps its name: `modes/mc.py:180` sends it as `mode_state.attack`, and tests call it (`tests/ai/minecraft/test_puzzles.py:499`). Give it a docstring: the mob's ATK now, which is what it deals in combat, attacking or blocking.

Each change swaps one `get_power` call for one `_mob_attack_power` call, which makes one `get_power` call itself.

Tests (same file), each blocking an Iron Golem (3/4) that A attacks with:

- A Zombie (2/2, Hostile) at night deals 3 back. At the base it deals 2.
- Wolf Pack (3/2) with two Steve's Helpers on D's side deals 5 back, and the Iron Golem dies. At the base it deals 3 and the Golem lives.
- A Piglin Raider (3/2, Raider) by day, with Pillager Patrol on D's side, deals 4 back, and the Iron Golem dies. At the base it deals 3.
- A Ranged attacker still takes nothing back (`:1072`).

The prototype: `hd/w4/_plan/mc4/proto/mc4_proto.py` makes exactly changes 1 and 2 in memory. Run under it, the step-0 test set passed (406 passed, `test_tool_paths.py` not run), the `[minecraft]` recording and every puzzle test among them. The digest (`proto/digest_proto.py`) gave `24 games, 538 turns, 9280 events`: 14 of 24 games identical. In each of the other 10, the first difference is a blocker's return `DAMAGE` with a larger amount (8 games) or an `MC_DECLARE_BLOCKERS` with other pairs (2 games) (`hd/w4/_plan/mc4/first_diff.proto.txt`). Your head should match those numbers. If it does not, explain each difference before you go on.

### Step 4. An avatar attack names a column, in the engine (`minecraft.py`, `minecraft_turn.py`)

1. `avatar_attack(game, player_id, *, target_column)` (`:483-519`). Delete the `target_id` parameter and its branches (`:503-510`). If `target_column` is not an int from 0 to 2, return `(False, "Pick a column to attack", [])` before the avatar action is spent. That is MC-3's wording, so `tests/test_minecraft_server_answers.py::test_an_avatar_attack_must_name_a_column` keeps passing.
2. `execute_action`'s attack branch (`minecraft_turn.py:209-216`) becomes one call that passes `action.get("target_column")`. The check now lives in the engine.
3. `tests/test_minecraft_regressions.py:49` and `tests/test_minecraft_interceptors.py:1297` pass `target_column=0`. In both, the defender's grid is empty (the Enchanting Table sits on the attacker's grid), so the hit still lands on the avatar.
4. Grep before deleting, as the rules below say. Proof 3's digest stays byte-identical, because the bot always passes a column (`minecraft_adapter.py:283-284`).

### Step 5. The client (MC frontend files)

1. `useMinecraftGame.ts`:
   - `attack` (`:183-187`) takes `attacks: { attacker_id: string; target_column: number }[]` and sends one `MC_DECLARE_ATTACKERS` with them, in that order.
   - The `MinecraftModeState` comment (`:8-13`) says `attack` is what a mob deals in combat, attacking or blocking.
   - `canBlockMob` stays.
2. `MCGameBoard.tsx`:
   - `onAttack` (`:53`) takes the list.
   - Picking. A mob's button (`:859-868`) reads "Attack" when it is not picked, "Cancel" while it waits for a column (as today), and "Col n" once it has one. Clicking a picked mob removes it. Its `title` names the column and says a click removes it.
   - `handleColumnAttack` (`:651-661`) adds the waiting mob with that column to the picks, or changes its column, and sends nothing. The avatar attack stays immediate.
   - One send button reads "Attack" with the number picked, and is shown only while at least one mob is picked. Its `title` reads "Send N attackers". Put it beside End Turn and the `RefusalNote` (`:823-824`), so a refusal shows next to it at every width. It calls `onAttack(picks)` once, in pick order, and clears the picks. End Turn also clears them, and so does the turn passing to the bot. A refused declaration shows its reason through MC-3's refusal note, and the person picks again.
   - The block prompt offers exactly the server's list. In `blockableMobs` (`:571-574`), drop `!legal.size ||`: an empty `legal_blockers` offers no mob, and "No ready mobs can block." shows.
   - Each blocker option (`:801-805`) reads the mob's ATK, `modeState.attack[mob.id]`, falling back to `mob.power`. Its `title` says the mob deals that much back to the attacker it blocks, and none to a Ranged one. This replaces MC-3's "with no attack bonus" (`:802`).
   - `CardTile`'s number title (`:169-170`) becomes "Deals N in combat". Its prop comment (`:146`) says the same.
   - Add no visible word but the send button's "Attack" (PLAN §3.2 rules 5 and 6). The board is over its word budget today, and MC-13 brings it down.
3. `MCGameView.tsx`: nothing, unless the hook's new type needs a line (`onAttack={attack}`, `:283`). If `MCGameView.test.tsx`'s hook mock (`:14-45`) needs one, change only that line.

Vitest regression tests:

- `MCGameBoard.test.tsx`:
  - Two of your mobs that `canUseMob` allows. Click the first's Attack, then column 2. Click the second's Attack, then column 3. `onAttack` has not been called. Click the send button (found by its title): `onAttack` is called once with `[{ attacker_id: <first>, target_column: 1 }, { attacker_id: <second>, target_column: 2 }]`. At the base the first column click calls `onAttack(<first>, 1)`.
  - A picked mob's button removes it, and the send button then holds one.
  - A block prompt (`minecraft_combat: { phase: 'declare_blockers', defending_player: 'alice', attackers: [...], legal_blockers: [] }`) with an untapped mob of yours and `canBlockMob: () => true` offers only "No block" and shows "No ready mobs can block.". With `legal_blockers: ['a']` and two untapped mobs `a` and `b`, only `a` is offered. At the base the first case offers the mob.
  - Wolf Pack (`power: 3`) as a blocker option, with `mode_state.attack` holding 5, reads 5.
  - MC-3's test at `:442` looks for the title "Deals 5 in combat".
- `useMinecraftGame.test.ts`: `attack([{a, 1}, {b, 2}])` makes one `submitAction` call whose body's `attackers` holds both, in that order.

### Step 6. The rules sheet and the Ultra prompt

1. `frontend/src/data/rulesSheets/minecraft.md`:
   - Line 27: the defender blocks each attacker with one untapped mob that has not blocked this turn. A blocker hits back with its full power, bonuses included, unless the attacker has Ranged. You may send several mobs in one attack, and they deal damage in the order you picked them.
   - Line 31: "By night, Hostile mobs have 1 more power, attacking or blocking."
   - Keep the sheet's word for the number ("power") and its plain style.
2. `prompts/ultra_ai/minecraft.md`:
   - `:44-47`: `attack` is what each mob deals in combat now, attacking or blocking, with night, pack and lord bonuses.
   - `:65`: `MC_DECLARE_ATTACKERS` takes `attackers:[{attacker_id, target_column}]`. Every attacker must be untapped and ready, and one that is not refuses the whole declaration with its reason. Attackers deal damage in list order.
   - `:66`: `MC_DECLARE_BLOCKERS` allows one blocker per attacker, and a mob blocks once a turn. One illegal pair refuses the whole answer with its reason, and you are asked again.
   - `tests/test_tool_paths.py` must stay green: name no new path.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # (PLAN §4.10) | Item | Found by | Step |
|---|---|---|---|
| — (§3.1, the plan's row) | One bot blocker blocks every attack; the client declares one attacker per request (`minecraft.md` §6 break 3, §7 unit 6; `minecraft.play.md` break 4) | reader's note, play note | 1, 5 |
| 101 | A blocker gets none of an attacker's bonuses: decide from the cards' text and make one rule (MC-10 follows) | MC-3 | 3 (rule 4) |
| 102 | An illegal attacker or block is dropped silently | MC-3 | 1, 2 |
| 103 | 200 actions, refused ones included, end a person's turn | MC-3 | 2 |
| — (`INTEGRATION.md:281`) | `mc.avatar_attack` still takes a bare `target_id` | MC-3 | 4 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. Each is a command and what its output must show.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2, "A test that fails at the base"). Python: `git diff <base>..HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py | git apply -R`, run `tests/test_minecraft_fair_blocking.py` and the rewritten `tests/test_minecraft_tcg.py::test_minecraft_aerial_attacker_cannot_be_blocked_by_ground`, then `git checkout -- src/engine/minecraft.py src/engine/minecraft_turn.py`, and confirm `git status --short` prints nothing. Every new test fails for its own reason. A test that patches `MAX_MOVES_PER_TURN` fails at the base on the missing name, which is expected; say so. Client: the same with `frontend/src/hooks/useMinecraftGame.ts frontend/src/components/game/MCGameBoard.tsx frontend/src/pages/MCGameView.tsx`, running the three test files. Paste both runs.
2. **Tests.** Step 0.1's command at your head: every base id passes, plus your new ids. The `[minecraft]` recording test passes (see "Recordings").
3. **Bot play.** The digest after steps 1, 2 and 4 is byte-identical to the base (`cmp`). After step 3: `python3 <scratch>/first_diff.py <scratch>/digest.base.jsonl <scratch>/digest.head.jsonl`. Every game it lists has as its first difference either a `DAMAGE` with `is_combat: true` whose source is a mob blocking in that combat and whose amount rose, or an `MC_DECLARE_BLOCKERS` with other pairs. Every other game is identical. Paste the output and the totals. The prototype's numbers are in step 3.
4. **Searches**, each with the output named:
   - `git grep -n "avatar_attack(" HEAD -- src tests scripts`: every call passes `target_column`.
   - `git grep -n "range(200)" HEAD -- src/engine/minecraft_turn.py`: no output.
   - `git grep -n "no attack bonus\|attack with 1 more power" HEAD -- frontend/src prompts`: no output.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
5. **Lint.** `ruff check --select F src/engine/minecraft.py src/engine/minecraft_turn.py tests/test_minecraft_fair_blocking.py` prints no finding the base did not have (step 0.5).
6. **Imports and the client build.** `python3 -c "import src.server.main"` exits 0. From `frontend/`: `npx tsc --noEmit` exits 0, which also checks that `SpectatorGameBody.tsx` and `ReplayView.tsx` still compile against the board's props. The build (`tsc && vite build` with the scratch config below) exits 0.
7. **suite_diff** (PLAN §2.1) against the wave's base files the run's prompt names. The only differences are your new ids, all passed. The rewritten Ghast test and the two avatar tests keep their ids and pass at both ends. Any other changed id is a defect, or flaky by the rerun rule. `tests/ai/core/test_bench.py::test_the_same_run_twice_gives_the_same_json_but_for_timing` flaked under load in wave 3 (T4 takes it this wave). If it differs, rerun it twice at the base and twice at your head.

## What must not change

- Every rule but the five above: columns, the front card, Aerial and Climb, overflow (`:1056-1071`), Ranged, Siege, the Bed, oil, the avatar attack's damage and armor, mining, play costs, a mob attack with no column (the engine still picks one).
- The legacy bot's choices, except where a blocker's ATK enters `auto_blockers` (proof 3).
- What the server sends, except that `minecraft_combat.legal_blockers` leaves out a mob that blocked this turn. The `mode_state` keys and values do not change (`_mob_attack_power` already was `attack`).
- What the client sends, except that one `MC_DECLARE_ATTACKERS` may carry several attackers.
- Every other mode. Every file under "Do not touch".
- Words on screen: nothing new at rest but the send button's "Attack" and its number.

## Recordings

`tests/fixtures/client_state/minecraft.json.gz` records one seeded game: a scripted human against the bot (`tests/server/snapshot_recorder.py:373-378`). The human never declares an attack, and it answers every block prompt with no blocks (`:376-377`). So neither seat ever blocks, and no turn of the human's reaches 200 moves. Step 3 ran under the prototype with the `[minecraft]` recording test green. Steps 1, 2 and 4 should leave the recording as it is; that is a guess, checked by the test.

If it differs at your head, record to scratch (`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.head.json`) and diff it with step 0.4's file, every path. Name each difference with its cause, and list the test id as changed on purpose. Do not commit a recording: the wave's integration re-records it on the merged head (PLAN §4.2).

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code is `hd-bots` at `aeefe21f6`. Work in the worktree the run's prompt gives you. Under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first. This unit needs `src`, `tests`, `frontend/src`, `prompts` and `docs`.
- **Precedence.** This brief wins over `PLAN.md` and the notes where they differ. Never edit `CLAUDE.md`.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it.
- **Git.** Commit each green step at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Leave no re-export or alias of a deleted name or parameter.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, ladder, server or long-lived process. The 24-game digest takes about a second and is allowed. `scripts/ci_quick.sh` is not a proof (PLAN §4.2, "Proof words"); suite_diff is.
- **The client.** Link `frontend/node_modules` to hd-bots' packages, and never commit the link. Run vitest from `frontend/` with a config in your scratch folder: a `.mts` file that spreads `frontend/vitest.config.ts` and sets `root` to your worktree's `frontend/` and `cacheDir` to your scratch folder. MC-3's are in the run's scratch folder at `hd/w3/MC-3/vitest.mc3.config.mts` and `vite.mc3.config.mts`; change their paths. Run it as `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch>/vitest.mc4.config.mts <files>`. Build the same way with `vite.config.ts` and `--outDir` in your scratch folder. If you cap workers, pass `--minWorkers` with `--maxWorkers`. Check that `hd-bots/frontend/node_modules/.vite` keeps its times.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head, shown with proof 1's method.
- **Deleting a name or a parameter.** First grep for it in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **suite_diff.** At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> after.xml --direct <base_direct.txt> after_direct.txt`. Rerun each differing id twice at the base and twice at your head. An id that changes between runs of one commit is flaky: list it, and it does not count. Keep the XML out of the repository.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, outputs and XML in your scratch folder (`scratchpad/hd/w4/MC-4/`; the run's prompt gives its full path), and name them relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output. Put the base run beside the head run for every regression test.
- Step 0's outputs (the probe, the digest totals, the greps).
- The rules as built: the docstrings of `declare_attackers`, `declare_blockers` and `resolve_combat` quoted, and every refusal reason in a table with the case that gives it.
- Where the "blocked this turn" record lives, and the key, for MC-11's `facts`.
- The digest after steps 1, 2 and 4 (`cmp`), and `first_diff.py`'s output after step 3, with totals.
- Every test id added, rewritten or deleted, and every test id whose outcome changed, with the reason. Every recording difference, with its cause and step, or "none".
- Any puzzle position whose answer moved, and what you changed in `puzzles.yaml` (expected: none).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these if they still hold:
  - (placed on MC-11, wave 8, by the wave-4 checker) `execute_action` declares a person's attack with `auto_block=True` (`minecraft_turn.py:220-221`, the default at `minecraft.py:918`). So when the defender is an Ultra seat or a second person, the bot's `choose_blockers` picks that seat's blocks, and it is never asked. A guess from the code, not run. It is not a Draft-door case today: a human plays the bot, and Ultra is off the selector.
  - The legacy bot's `chump_anything` preset pairs blockers without `can_block` (`minecraft_adapter.py:622-637`), so it can block an Aerial attacker with a ground mob, and `resolve_combat` takes it. The served bot uses `balanced`, which goes through `auto_blockers` (MC-12).
  - `modes/mc.py`'s `client_fields` docstring says `attack` is what a mob hits for "when it attacks". It now also deals that much when it blocks (MC-13).
