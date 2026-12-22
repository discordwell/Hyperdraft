# HS-5: The opponent's secrets stay hidden, each weapon sits on its hero, and each seat's class and hero power show

Wave 3. Needs HS-2 (merged in wave 1) and SRV-2 (merged in wave 2, at `2851400b8`). Runs beside HS-4, whose files are disjoint from yours. Later units that build on it: HS-6 (wave 4: `hs.py`'s action path and refusal reasons), HS-8 (wave 6: the client takes playable cards, costs and targets from the server), HS-10 (wave 7: the board on the client kit, the log, faces to the word budget). Plan: `docs/draft-door/PLAN.md` §4.7, row HS-5; `docs/draft-door/games/hearthstone.md` §7 unit 3. Brief written 2026-12-13. Every path and line number below was read at `2851400b8` (wave 2 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be clear. Today the server sends the opponent's secrets to the human by name, the board draws secrets and weapons as minions in the rows, and the human never learns the opponent's class or hero power (`hearthstone.md` §6 break 4, `hearthstone.play.md` "The opponent is unknown"). This unit sends each seat only what it may see, draws secrets and weapons where they belong, and shows who the opponent is.

What a player sees when it is done:

- **The opponent's secrets are a count by their hero, never a card.** The server sends neither the name, the text nor the id of a secret to anyone but its owner, and the board draws one secret icon per secret by the opponent's hero. Today the human and a spectator receive the bot's Explosive Trap with its name, id and rules text (measured below), and the board draws it as a minion tile in the opponent's row.
- **The player's own secrets are icons by their own hero**, with the card on hover and on right-click, not tiles in the row.
- **A weapon sits on its hero** with its attack and durability, for both seats, and its card shows on hover. Today the opponent's Fiery War Axe is also a 3/2 tile in the opponent's minion row.
- **A secret or a weapon is never offered as an attack target.** Today the board offers every opponent object in the row (`useHSGame.ts:165-182`).
- **Each seat's class and hero power show.** The opponent's portrait reads its class (for example "Mage"), with the hero's name on hover, and shows its hero power's cost, with the power's name and text on hover; it cannot be clicked. Today the opponent is "AI Opponent" and its hero power is drawn nowhere.
- **Each number on a portrait has a tooltip that names it** (PLAN §3.2 rule 6): armor, weapon attack, weapon durability, the secret count, the hero power's cost. Today the armor badge has none (`hearthstone.play.md` line 73).
- **Rematch replays the match that was made**: the same variant, hero class and difficulty. Today it starts a Medium match with the variant's default class (`wave-1/reports/HS-2.md`, "Not done"). The server has sent the create request as `match_config` since SRV-2.

What a caller sees: in Hearthstone, `GameStateResponse.mode_state["seats"]` maps each player id to `{"hero_name", "hero_class", "secrets", "weapon_id"}`, and `battlefield` holds no secret except the viewer's own.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1 (the Hearthstone row: "opponent's secrets revealed → HS-5"; under the table, "Rematch forgets the match"), §3.2 rules 1, 5 and 6, §3.3 items 1 and 4, §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"), §4.3 (this wave: `session.py` is MTG-5's, `models.py` and `game.ts` SCP-4's, `mode_adapter.py` MC-3's, the kit's `ActionLog.tsx` and `test/setup.ts` FE-4's), §4.7 rows HS-5, HS-6, HS-8 and HS-10, §4.8 the row "Rematch keeps no difficulty, deck or hero class".
- `docs/draft-door/games/hearthstone.md`: §4 "Known and hidden"; §6 "Text at rest" (the last bullet: the opponent's hero power and class), "Breaks" item 4 (secrets revealed), item 5 (hero and weapon attacks, which are HS-8's); §7 unit 3.
- `docs/draft-door/games/hearthstone.play.md`: "What is not clear", the bullets "Unlabelled numbers and side effects" (line 72) and "The opponent is unknown" (line 75).
- Reports: `wave-1/reports/HS-2.md` (the end overlay lives in `HSGameView.tsx`; "Not done": Rematch); `wave-1/reports/SRV-1.md` (the `client_fields` hook and the recorder); `wave-2/reports/SRV-2.md` ("The log": the Hearthstone templates, a secret logged with no name and no id; `match_config`); `wave-2/reports/FE-1.md` ("How vitest's cache directory is set"); `wave-2/reports/INTEGRATION.md`, the line naming vitest's `cacheDir` and `--minWorkers` (line 632).
- The code: `src/server/modes/hs.py` whole (147 lines); `src/server/modes/base.py:378-398` (`serialize_card`, `client_fields`); `src/server/session.py:495-552` and `:683-715` (`get_client_state`: the shared battlefield and how mode fields lay over it), `:2098-2162` (`_serialize_permanent`); `src/engine/mode_adapter.py:536-541` (`excludes_from_battlefield_serialization`); `src/engine/game.py:2473-2509` (`make_hero`: the class is the hero's one subtype) and `:2880-2905` (a fired secret moves to the graveyard); `frontend/src/components/game/HSGameBoard.tsx`, `HSHeroPortrait.tsx` and `frontend/src/hooks/useHSGame.ts` whole; `frontend/src/pages/HSGameView.tsx:197-225` and its test `HSGameView.test.tsx`; `frontend/src/hooks/useCardPreview.ts` (`useCardPreviewBindings`, the hover and right-click the minions use, `HSMinionCard.tsx:100`).

## Files you own

- `src/server/modes/hs.py`: a new `client_fields` override and its imports. Not `setup_game`, `handle_action`, `log_line` or the hero-power queries.
- `frontend/src/components/game/HSGameBoard.tsx` and `HSHeroPortrait.tsx`; any other `frontend/src/components/game/HS*` file you need, new ones included (for example a small `HSModeState.ts` that reads `mode_state`, and the new test `HSGameBoard.test.tsx`).
- `frontend/src/hooks/useHSGame.ts`: `myMinions`, `opponentMinions` and `getAttackableTargets` only.
- `frontend/src/pages/HSGameView.tsx`: `handleRematch` (`:197-225`) only.
- `frontend/src/pages/HSGameView.test.tsx`: a Rematch test added; the existing tests kept as they are.
- `prompts/ultra_ai/hearthstone.md`: lines 31 and 47-48 only (see step 5). The spectator loads this prompt (PLAN §2.6), and this unit changes what the state it describes holds.
- New: `tests/test_hearthstone_client_state.py`.

## Do not touch

- `src/server/session.py` (MTG-5 this wave), `src/server/models.py` and `frontend/src/types/game.ts` (SCP-4). Add no field to `GameStateResponse` or `PlayerData`: new Hearthstone fields go in `mode_state` (PLAN §4.3), and the battlefield goes out through your `client_fields`.
- `src/engine/mode_adapter.py` (MC-3). Call `excludes_from_battlefield_serialization`; do not edit it.
- Every engine and card file. HS-4 edits `hearthstone_turn.py`, `hearthstone_legal_actions.py`, `src/ai/hearthstone_adapter.py` and three card files this wave; do not import from HS-4's new `src/engine/hearthstone_cost.py`.
- `hs.py`'s `handle_action`, `log_line` and hero-power queries: HS-6 and HS-10.
- The client's play and attack rules beyond the three filters named: `parseMana`, `canPlayCard`, `canAttack`, `canUseHeroPower` (HS-8). Hero and weapon attacks by a human (HS-8). The log, the paced bot turn and the card faces (HS-10).
- The kit `frontend/src/components/draft/*` and `frontend/src/test/setup.ts` (FE-4 this wave), `frontend/src/draft/hearthstone.ts`, `frontend/src/pages/ReplayView.tsx` (FE-4, a comment), `SpectatorView.tsx` and `frontend/src/components/spectator/SpectatorGameBody.tsx`. The last three render `HSGameBoard`; they must keep working unchanged.
- `tests/server/**`, `tests/fixtures/client_state/*.json.gz`.

## What is true now

Measured at `2851400b8` with `probe_client_state.py` (in the wave-3 planning scratch folder `hd/w3/_plan/hs/`; the run's prompt gives the scratch root). It builds a human-against-bot match with `tests/server/test_mode_loop.py:33-56`'s `new_match("hearthstone")`, moves an Explosive Trap and a Fiery War Axe from the bot's hand to the battlefield with a `ZONE_CHANGE` (as the bot's play path does, `hearthstone_adapter.py:807-859`), and reads `get_client_state` for three viewers.

- **Secrets and weapons go to every viewer as cards.** `get_client_state` lists every battlefield object except heroes and hero powers (`session.py:547-552`, `mode_adapter.py:536-541`). For the human, for the bot and for a spectator (`viewer None`), `battlefield` held `('Explosive Trap', types ['SECRET'])` and `('Fiery War Axe', types ['WEAPON'], power 3, toughness 2)`, and the state's JSON held the trap's name, id and rules text.
- **Mode fields lay over the shared ones.** `get_client_state` calls the mode's `client_fields` (`session.py:683-688`) and spreads its result last (`:714`), so a mode may replace `battlefield`; a new per-game field goes in `mode_state` (`base.py:384-398`; `models.py:605`; `game.ts:486`, typed `mode_state?: Record<string, unknown>`). No mode fills `mode_state` today, and Hearthstone overrides no `client_fields`. The recorder drops an empty `mode_state` (`wave-1/reports/SRV-1.md`).
- **What each seat already sends.** `PlayerData` carries each seat's `hero_power_name`, `hero_power_cost` and `hero_power_text` (`session.py:528-530`, `hs.py:128-147`), `weapon_attack` and `weapon_durability` (kept live by `hearthstone_combat.py:174-190`), `armor` and `hero_id`. The hero object is excluded from `battlefield`, and its name and class are sent nowhere: in the probe the bot's hero was Jaina Proudmoore (subtypes `['Mage']`) and the state's JSON did not hold "Jaina Proudmoore"; the seat's `name` was "AI Opponent".
- **A fired secret is revealed by its move.** `make_secret`'s handler moves the secret to its owner's graveyard after its effect (`game.py:2889-2899`), and both seats see both graveyards. Explosive Trap's filter accepts any `ATTACK_DECLARED` by an enemy (`hunter.py:353-354`), so any attack fires it.
- **The log.** SRV-2's `log_line` writes "<seat> set a secret." with no name and no card id (`hs.py:119-120`), and `tests/server/test_game_log.py::test_a_secret_is_logged_without_its_name` holds it. The row asks for a check of the whole state, not a fix; no leak through the log is known.
- **The client.**
  - `HSGameBoard.tsx:203-211` and `useHSGame.ts:153-162` split the battlefield by controller only, so secrets and weapons are drawn by `HSMinionCard` in the rows.
  - `getAttackableTargets` (`useHSGame.ts:165-182`) offers every opponent object in that list, or only its Taunt objects.
  - `HSHeroPortrait.tsx` draws a weapon box only when `weapon_attack > 0` (`:76-83`), an armor badge with no tooltip (`:120-125`), the seat's name and its Deck and Hand counts (`:128-135`), and the hero-power button only for the viewer's own seat (`:137-160`).
  - `handleRematch` (`HSGameView.tsx:197-225`) posts `mode`, `game_mode`, `variant` and `player_name`. `gameState.match_config` (`game.ts:492`) holds the whole create request and no Hearthstone page reads it.

## Change

Reproduce first, write the tests before the change, then change the code in separate commits. Commit each green step at once.

### Step 0. Reproduce at the base

Rebuild the probe above (or run it) and keep the output: the secret's name, id and text in the human's and the spectator's JSON, the weapon in `battlefield`, the bot's hero name absent, `mode_state == {}`. Run `cd frontend && npx vitest run --config <scratch>/vitest.hs5.config.ts src/pages/HSGameView.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx` (the config of step 3) and keep the result.

### Step 1. Tests first

Each must fail at the base (PLAN §4.2's form) and pass at your head, except test 11, a guard that passes at both.

New file `tests/test_hearthstone_client_state.py`. Build the match with `new_match("hearthstone")` from `tests/server/test_mode_loop.py`, and a Riftclash match with `new_match("hearthstone", variant="riftclash", hero_class="Cryomancer")`. Put cards on the battlefield with a `ZONE_CHANGE` from the hand, as `tests/server/test_game_log.py:84-103` does.

1. `test_an_opponents_secrets_reach_no_other_viewer`. The bot sets two secrets from the served decks (Explosive Trap and Freezing Trap, `decks.py:278`). For the human and for a spectator (`get_client_state(None)`): no `battlefield` entry is a secret; `model_dump_json()` holds neither secret's id, name or rules text, `game_log` included; `mode_state["seats"][bot]["secrets"] == 2`. For the bot: `battlefield` holds both secrets by name, and its own count is 2.
2. `test_a_fired_secret_is_revealed_and_leaves_the_count`. The bot sets Explosive Trap alone; a human minion with no summoning sickness attacks the bot's hero through `game.combat_manager.declare_attack`, with the human the active seat (`state.active_player` and `turn_manager.hs_turn_state.active_player_id`, as `tests/test_mtg_engine_rules.py:404-406` sets them). Then, for both viewers, the trap is in the bot's `graveyard` list and `mode_state["seats"][bot]["secrets"] == 0`.
3. `test_each_seat_names_its_hero_and_class`. For every viewer, `mode_state["seats"]` holds both seats, each with the hero's name and class (`hero_name`, `hero_class`), read from the hero object; in the Riftclash match the human's class is `"Cryomancer"`.
4. `test_each_weapon_is_named_on_its_seat`. Before any weapon, each seat's `weapon_id` is `None`. After the bot equips a Fiery War Axe: the bot's `weapon_id` is the axe's id, the axe is still in `battlefield` for both viewers (a weapon is public), and the bot's `PlayerData` reads `weapon_attack == 3`, `weapon_durability == 2`.

New file `frontend/src/components/game/HSGameBoard.test.tsx`, rendering `HSGameBoard` with a fixture state (model it on `HSGameView.test.tsx`'s). The state is what the server sends after step 2: the opponent's secrets only as a count in `mode_state`, the viewer's own secret in `battlefield`.

5. The rows hold only minions (an object whose `types` holds `MINION` or `CREATURE`): neither seat's weapon nor the viewer's secret is in a row.
6. The opponent's hero shows one secret icon per secret in its count, with a tooltip that names it (for example "2 secrets"); the viewer's own secret shows as an icon by the viewer's hero, and hovering it shows that card.
7. Each weapon is drawn at its hero with its attack and durability from `PlayerData`, each with a tooltip; hovering a weapon that has a card shows that card. A seat with `weapon_durability` 2 and no weapon card (a Dagger Mastery dagger) also shows its weapon.
8. The opponent's portrait shows its class at rest and the hero's name on hover, and its hero power's cost with the power's name and text on hover; that control is not a button and fires nothing.
9. The armor badge has a tooltip.
10. Selecting one of the viewer's minions marks as valid targets only the opponent's minions and hero: never a weapon, never a secret.
11. A state with no `mode_state` (a replay or spectator feed from before this unit) renders with no class, no secret icons and no error.

In `frontend/src/pages/HSGameView.test.tsx`, add:

12. With `match_config` in the state (for example Riftclash, hero class Cryomancer, difficulty hard), Rematch posts that request to `/match/create`. The existing test "Rematch starts a new Hearthstone match in the same variant and opens it", whose state has no `match_config`, keeps passing unchanged.

### Step 2. The server, in its own commit

Override `client_fields(self, session, game_state, viewer_id)` in `HearthstoneModeAdapter` (`hs.py`). It returns:

- `battlefield`: the objects `session.game.get_battlefield()` yields, without those `session.game.mode_adapter.excludes_from_battlefield_serialization(obj)` excludes, and without every secret (`CardType.SECRET`) whose controller is not `viewer_id` (a spectator, `viewer_id is None`, gets no secret), each serialized with `session._serialize_permanent(obj)`, in the same order as the shared list.
- `mode_state`: `{"seats": {<player id>: {"hero_name": ..., "hero_class": ..., "secrets": <that seat's secrets on the battlefield>, "weapon_id": <that seat's weapon on the battlefield, or None>}}}` for every seat, whoever views. The class is the hero object's one subtype (`make_hero`, `game.py:2495-2501`).

Nothing else in the state changes. A secret's id must not reach another viewer through any field; test 1 checks the whole JSON.

### Step 3. The client, in its own commit

- In `HSGameBoard.tsx` (`:203-211`) and `useHSGame.ts` (`:153-162`), a row holds only minions (`MINION` or `CREATURE` in `types`; a token made with no type is a `CREATURE`, `pipeline/handlers/zone.py:716`). `getAttackableTargets` (`useHSGame.ts:165-182`) reads those minion lists, so a weapon or a secret is never a target or a Taunt wall.
- Read `mode_state` through one small typed helper in an `HS*` file; a missing or malformed `mode_state` gives no class, no count and no weapon id, never an error.
- `HSHeroPortrait.tsx`: draw the seat's weapon at its hero whenever the seat holds one: a weapon card (`weapon_id`), or `weapon_durability > 0` with no card (Rogue's Dagger Mastery equips a 1/2 dagger by setting the seat's numbers, with no object, `hero_powers.py:185-224`). Today's rule, `weapon_attack > 0` (`:77`), hides a 0-attack weapon. Show `weapon_attack` and `weapon_durability` from `PlayerData`, each with a tooltip, and hover and right-click through `useCardPreviewBindings` on the weapon's card from `battlefield` when there is one (as `HSMinionCard.tsx:100` does). Draw the secret icons: for the viewer's own seat, one per own secret in `battlefield`, with the card on hover; for the opponent, one per secret in the count, with only a count tooltip. Show the class under the seat's name, with the hero's name on hover. Show the opponent's hero power as a non-interactive element with its cost at rest and its name and text on hover. Add a tooltip to the armor badge.
- Add as few words at rest as you can: the class is one word per seat; icons and numbers are not words (PLAN §3.2). Report the opponent portrait's word count at rest before and after, counted with `countWords` from `frontend/src/test/wordsAtRest.ts` (FE-1's counter).
- Run vitest and the build through a scratch config so Vite does not write into `hd-bots`' cache (PLAN §4.2, "Machine"; `wave-2/reports/FE-1.md`): `<scratch>/vitest.hs5.config.ts` imports `frontend/vitest.config.ts` and sets only `root` (your worktree's `frontend`) and `cacheDir` (a scratch folder). Pass `--minWorkers` with `--maxWorkers` if you cap workers (vitest 2.1.9). Link `frontend/node_modules` to `hd-bots`' packages and do not commit the link.

### Step 4. Rematch, in its own commit

`handleRematch` (`HSGameView.tsx:197-225`) posts `gameState.match_config` when the state has one, and today's request otherwise. Rewrite the comment at `:197-198`, which says the client state carries no difficulty or hero class. A deck or class the original request left to the server is dealt again at random, as SRV-2 decided ("the player asked for random").

### Step 5. The Ultra prompt, in its own commit

`prompts/ultra_ai/hearthstone.md:31` says to read `players[$AI_PLAYER_ID].hero_id` to identify your class; the state never sent the class. Point it at `mode_state.seats[$AI_PLAYER_ID].hero_class`. Lines 47-48 say `battlefield` holds minions; make them say what it holds after step 2: minions, both seats' weapons and your own secrets, with the opponent's secrets only as `mode_state.seats[<id>].secrets`. Change no other line.

### Step 6. The recording

This unit changes what the server sends in every Hearthstone snapshot. Record to scratch (`python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.head.json`) and compare with `tests/fixtures/client_state/hearthstone.json.gz` (the recorder's `load_fixture` and `first_difference`, or a whole-recording diff; read every difference). Expected, as a guess to check: `mode_state` added to every snapshot, and no other difference. The recorded game (a human Warlock against a bot Rogue, seed 20261212) holds only minions on its battlefield at every snapshot of the fixture: no secret and no weapon card. Name each difference with its cause, list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` as changed on purpose, never run `--write` and never commit a fixture (PLAN §4.2).

## Open items the planner gave this unit

- **The check the row asks for:** neither the state nor the log names an opponent's secret. SRV-2's templates log a secret as "set a secret" (`hs.py:119-120`); no leak is known. Step 1 test 1 checks the whole JSON for both the opponent and a spectator, `game_log` included.
- **Placed by this brief, not by the plan's row:** Rematch from `match_config` (step 4). PLAN §3.1 names it among the breaks that recur in every game and gives it to "each board unit that adopts the kit" (HS-10, wave 7); this unit owns `HSGameView.tsx` in wave 3, and a break a player meets goes to wave 3 where a wave-3 unit owns its file (PLAN §4.9). Reproduce it first: at the base, Rematch from a Hard Cryomancer match posts no difficulty and no hero class (`HSGameView.test.tsx`'s Rematch test shows the body).

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **The server tests fail at the base and pass at your head.** `git diff <base>..HEAD -- src/server/modes/hs.py | git apply -R`, run `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_client_state.py`, then `git checkout -- src/server/modes/hs.py` and confirm `git status --short` is clean. All four fail at the base (test 1 on the secret in the JSON, tests 2-4 on `mode_state` being empty). Show both runs.
2. **The client tests fail at the base and pass at your head.** The same form over the frontend files you changed (`git diff <base>..HEAD -- frontend/src/components/game frontend/src/hooks/useHSGame.ts frontend/src/pages/HSGameView.tsx | git apply -R`, leaving the new test files in place), then `cd frontend && npx vitest run --config <scratch>/vitest.hs5.config.ts src/components/game/HSGameBoard.test.tsx src/pages/HSGameView.test.tsx`, then restore. Tests 5-10 and 12 fail at the base; test 11 is a guard and passes at both, as do the existing `HSGameView.test.tsx` tests. For tests 5 and 10 to bite, the fixture holds the opponent's weapon card and the viewer's own secret in `battlefield`. Show both runs.
3. **The pages that render the board.** `npx vitest run --config <scratch>/vitest.hs5.config.ts src/pages/HSGameView.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx src/components/game`: green. `npx tsc --noEmit` exits 0. `npm run build -- --config <scratch>/vite.hs5.config.ts --outDir <scratch>/dist --emptyOutDir` exits 0. `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
4. **The server and Hearthstone tests.** `python3 -m pytest -q -p no:cacheprovider tests/server/test_game_log.py tests/server/test_client_state_fixes.py tests/server/test_mode_loop.py tests/server/test_match_config.py tests/test_hearthstone_client_state.py`: green. Then `scripts/ci_quick.sh --base <wave base> --plan hearthstone` (it must print `domain: hearthstone`: `hs.py` is not a shared path) and run the pytest command it prints, at your base and at your head: the same outcome for every id but your new ones. Do not let `ci_quick.sh` run its frontend step from this worktree; until FE-4's change merges, that step writes into `hd-bots`' Vite cache (PLAN §4.2).
5. **The server imports.** `python3 -c "import src.server.main"` exits 0.
6. **No secret in any viewer's state.** Rerun step 0's probe at your head: the trap's name, id and text are absent from the human's and the spectator's JSON and present in the bot's; `mode_state["seats"]` holds both heroes and classes.
7. **The recording**, as in step 6.
8. **suite_diff** (PLAN §2.1, with the base files the run's prompt names): the only differences are your new ids (all passed) and `test_client_state_matches_recording[hearthstone]`, changed on purpose. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- How a Hearthstone game plays: no engine, card, deck or bot file changes.
- Every field of the client state other than `battlefield` (only the other seats' secrets leave it) and `mode_state` (new).
- The end overlay, its Rematch and Back to Draft buttons and Escape (HS-2), apart from Rematch's request.
- The board's other behaviour: plays, attacks, drag targets other than the filtered ones, the hand, the detail panel, the turn bar.
- `ReplayView`, `SpectatorView` and `SpectatorGameBody`, which render `HSGameBoard`: their tests pass unchanged.
- **Recordings** (PLAN §4.2): a deliberate change to how a game plays or what the server sends changes that game's recording. Record to scratch, check every difference, name each with its cause, and list the recording test's id as changed on purpose. The wave's integration re-records on the merged head; no unit commits a recording.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names; its code equals `hd-bots` at `2851400b8`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts frontend/src` (cone mode also brings `frontend/`'s own files: `package.json`, the configs).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process (no dev server), and never stop a process by pattern. A test that could start the Ultra launcher patches `src.server.routes.match._spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **New test files** are named so that `tests/conftest.py`'s table gives them their game (`tests/test_hearthstone*`), PLAN §4.2.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML, recordings and the Vite configs in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The `mode_state` shape as built, with one example for each viewer of the probe match (human, bot, spectator).
- The opponent portrait's word count at rest, before and after, and what each added word is.
- Every test id added, deleted, or whose outcome changed, with the reason.
- The Hearthstone recording: each difference with its cause.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
