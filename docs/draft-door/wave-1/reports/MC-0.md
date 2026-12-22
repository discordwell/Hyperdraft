# MC-0 report: Minecraft end screen, Menu, one-click placement, Worker list, rules sheet

Unit MC-0, branch `hd-w1/MC-0`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Written 2026-12-12.

## What a player sees now

1. **A game that ends shows an end box** over the whole page, the header strip included. It names the winner ("You win", "AI Opponent wins", or "No winner"), says why the loser lost, shows both HP, and offers Rematch and Back to Draft. Escape goes to the Draft page, and Tab moves only between the two buttons. The cause comes from the final state: the loser at 0 HP or below reads "dropped to 0 HP". A loser with no cards left in their deck reads "had no card to draw". Any other loser reads "reached 5 oil counters". The engine has only these three losses: `src/engine/minecraft.py:576-596` and the empty-library draw in `src/engine/pipeline/handlers/draw.py` with `mode_adapter.py:163`. Oil counters are not sent to the client, so the third line is inferred.
2. **Nothing behind the end box acts.** `useMinecraftGame.isMyTurn()` is false once `is_game_over` is set, so End Turn, plays, mining and the Attack buttons go dark.
3. **Rematch** creates, starts and opens a new human-vs-bot Minecraft match in the same tab. It uses the player's name and the server's default decks and difficulty (Builder Control vs Raider Aggro, medium). Neither the client state nor any route says which decks this match used. See "Not done".
4. **Menu asks before it leaves.** In the sidebar it opens "Leave the match?" with Leave and Stay. Before, it went straight to the Draft page.
5. **A grid card places on one click.** A structure or block now takes the empty cells of your 3×3 as its zones, and every other card takes the three columns. Clicking the card, or pressing Play in its dialog, arms it. The empty cells light up, and one click on one places the card. Dropping the card on an empty cell also places it. Before, the armed card also lit the columns. The first cell click went to the column, which only armed the card again, so it took a second click. A drop on a column armed the card, and you still had to click a cell. A full grid now disables Play with "No empty cell in your 3x3".
6. **Playing a mob from its dialog no longer leaves the grid lit.** The card stayed primed after Play.
7. **The Worker list cannot send a tapped Worker.** The selected Worker used to be stored by id. After it mined and tapped, it dropped out of the list, but the Worker buttons stayed lit and sent it again. The server answered success, and nothing was mined. The selection is now worked out from the Workers that can act. A lone ready Worker is picked without asking, and Workers that share a name are numbered ("Steve's Helper 1", "Steve's Helper 2"). The select is hidden when no Worker can act.
8. **The `?` sheet on a Minecraft page describes this game.** The old sheet listed an End raid track, an Ender Dragon to beat, a discard pile that reshuffles and creatures in columns, and the engine has none of these. Its sentences and the code each one rests on are listed below.

## Commits (oldest first)

```
fb8560421988069d4f780e41a589a47ad8739c34 fix(mc-client): end screen, Menu asks, one-click placement, Worker pick follows taps
9eeba434defba2aede2b45d34cef9c2dc8ef94b5 docs(mc-rules): the rules sheet describes this game, read from the engine
31c11d33cc7d15448a120e0ce95442dce8894e38 docs(mc-rules): tighten the Avatar and Workers paragraphs
c8c24f66f7566a802a7e76f0661cbf756273f815 fix(mc-client): nothing behind the end box acts once the game is over
```
The commit that adds this report is the last one.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/MCGameBoard.tsx` | 144 | 143 |
| `frontend/src/components/game/MCGameBoard.test.tsx` | 207 | 2 |
| `frontend/src/pages/MCGameView.tsx` | 169 | 13 |
| `frontend/src/pages/MCGameView.test.tsx` (new) | 245 | 0 |
| `frontend/src/hooks/useMinecraftGame.ts` | 4 | 1 |
| `frontend/src/hooks/useMinecraftGame.test.ts` (new) | 89 | 0 |
| `frontend/src/data/rulesSheets/minecraft.md` | 32 | 8 |
| `frontend/src/data/rulesSheets/minecraft.test.tsx` (new) | 40 | 0 |
| `docs/draft-door/wave-1/reports/MC-0.md` (new) | this file | 0 |

Deleted from `MCGameBoard.tsx`:
- the `placingCard` state and its two-step cell picker (the primed card in the shared card-zone store is now the only "armed" state);
- the `Grid` component's `title`, `exposed`, `isMine`, `placing` and `onCell` props. Its only caller passed `""`, `[]`, `false`, `null` and a no-op, so `OpponentGrid` takes only rows;
- `onColumnPlay`'s structure branch;
- the footer's duplicate "Select an empty cell for X".

Search, showing no caller is left: `grep -rn "placingCard\|MyGridZones\|onColumnPlay\|exposed=" frontend/src` → no output.

## Proofs

All vitest runs use `cd frontend && npx vitest run <files>`, with `node_modules` linked to the base's packages.

1. **The new tests fail at the base.** I checked out the base versions of the four source files (`git checkout 7fdc571e6 -- MCGameBoard.tsx MCGameView.tsx useMinecraftGame.ts minecraft.md`), ran the four test files, and restored HEAD (`git status` clean afterwards):
   ```
   × useMinecraftGame > lets nobody act once the game is over
   × Minecraft rules sheet > covers the avatar, biomes, cells, Workers, Beds, oil counters and how a game ends
   × Minecraft rules sheet > names nothing the engine does not have
   × MCGameBoard grid placement > places a grid card on the first click on an empty cell after Play   (expected "spy" to be called 1 times, but got 0 times)
   × MCGameBoard grid placement > places a grid card dropped on an empty cell
   × MCGameBoard grid placement > leaves no zone lit after a mob is played from the card dialog
   × MCGameBoard Worker list > never sends a Worker that tapped after it was picked   (expected last "spy" call to not have been called with [ 'w1', 1 ])
   × MCGameBoard Worker list > turns the Worker buttons off once the only Worker has tapped
   × MCGameBoard Worker list > tells two Workers with one name apart
   × MCGameView end screen > names the winner, the cause and both HP when the game is over   (Unable to find ... role "dialog" and name "You win")
   × MCGameView end screen > says the loss came from oil counters when the loser still had HP and cards
   × MCGameView end screen > says the loss came from an empty deck when the loser had no card to draw
   × MCGameView end screen > goes back to the Draft on Back to Draft and on Escape
   × MCGameView end screen > keeps Tab on its two buttons
   × MCGameView end screen > starts a new Minecraft match on Rematch and opens it
   × MCGameView Menu > asks before leaving a live match   (expected '/draft' to be '/game/m1/mc')
    Test Files  4 failed (4)
         Tests  16 failed | 6 passed (22)
   ```
   Six tests also pass at the base: the three art tests, "offers no tapped Worker", "shows no end screen while the match is live", and "lets the active player act while the game is live". The base list already left out tapped Workers. Its fault was the stale selection.
2. **At HEAD the touched tests pass, along with the other suites that render the board or the sheet.** `npx vitest run src/components/game/MCGameBoard.test.tsx src/pages/MCGameView.test.tsx src/hooks/useMinecraftGame.test.ts src/data/rulesSheets/minecraft.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx src/components/lab/RulesSheet.test.tsx`
   ```
    ✓ src/hooks/useMinecraftGame.test.ts (2 tests)
    ✓ src/pages/ReplayView.test.tsx (6 tests)
    ✓ src/pages/SpectatorView.test.tsx (5 tests)
    ✓ src/data/rulesSheets/minecraft.test.tsx (2 tests)
    ✓ src/components/lab/RulesSheet.test.tsx (5 tests)
    ✓ src/components/game/MCGameBoard.test.tsx (10 tests)
    ✓ src/pages/MCGameView.test.tsx (8 tests)
    Test Files  7 passed (7)
         Tests  38 passed (38)
   ```
   The board tests render the real `MCGameBoard` beside the real `CardInspector`, and they click the card, then Play, then the cell. The view tests render the real `MCGameView` inside a router, with only the socket hook and `matchAPI` mocked. The sheet test opens the real `RulesSheet` with `?` on the route `/game/m1/mc`.
3. **Type check and build.** `npx tsc --noEmit` → exit 0. `npm run build` → `✓ built in 6.27s`, exit 0.
4. **No Python file changed.** `git diff --name-only 7fdc571e6 HEAD | grep -vc '^frontend/'` → `0`, before this report, which is under `docs/`. No file under `src/`, `tests/` or `scripts/` changed. This is a client-only unit, so I did not run the Python suite or suite_diff, as the run's rules allow.

## Tests deleted, outcomes changed

- Tests deleted: none.
- Python test outcomes changed: none, because no Python file changed and the suite was not run.
- Vitest: 22 tests are new or extended. The 16 listed above fail at the base and pass at HEAD. The 3 art tests that were already there pass at both.

## Not done

- **Rematch keeps the server's default decks and difficulty, not the ones just played.** The client state has no deck ids or difficulty (`src/server/models.py` GameStateResponse), and no route returns them for a Minecraft match (`src/server/routes/match.py:404-426` uses them and keeps neither). Keeping them needs a file outside this unit: the state shape (`frontend/src/types/game.ts` belongs to SRV-1, the server state to MC-3), or the Draft page passing the request along (FE-0, `draft/minecraft.ts`). After a game from Customize, Rematch switches to Builder Control vs Raider Aggro at medium.
- **The header's "← Lab" button and HYPERDRAFT wordmark still leave a live match without asking.** They live in the shared `frontend/src/components/brand/GameViewLayout.tsx`, which is not this unit's file. Its `onExit` cannot cancel the navigation.
- **No live server or browser check.** I tried to play a match to its end through FastAPI's `TestClient` (`/api/match/create`, `/start`, `/action`). The call did not return within 5 minutes, so I stopped it by its task id, and it left no process. The end screen reads `is_game_over` and `winner`. The server sets them from `session.is_finished` and `session.winner_id` (`src/server/session.py:895-896`), which `src/server/modes/mc.py:60-66` sets when the game ends and then pushes to each seat. The plan puts the whole-game browser check at the end of the track (BROWSER-minecraft).

## Breaks met that belong to other units

- `src/server/modes/mc.py:174-202` answers "Action accepted" (success) whether or not the engine refused the move. A tapped Worker sent by another path still "mines" with success: MC-3.
- From reading the code: the winning action's request hangs about 5 s. `mc.py:188-193` waits up to 5 s (30 s for End Turn) for `_action_processed_event`. Only the next `get_human_action` sets that event (`mc.py:75-77`), and none comes once the game is over: MC-3.
- `frontend/src/stores/gameStore.ts:133-139` `saveConnection` writes `localStorage` with no try/catch. In a browser that blocks storage, `setConnection` throws, which breaks Rematch and the Draft page's match start. The plan gives `stores/gameStore.ts` to MTG-7 (wave 4).
- `frontend/src/components/lab/engineMeta.ts:86` "biomes · mines · raid the End" is in the rules-sheet header: FE-0, already in its brief.
- `GameViewLayout`'s "← Lab" and wordmark exits leave with no question (above). The plan names no owner. FE-1 builds the shared kit.
- The end box's oil line is inferred, because oil counters are not sent. When MC-3 sends `mc_oil_counters`, `lossCause` in `MCGameView.tsx` can read them: MC-3.

## The rules sheet, sentence by sentence

Paths are under `src/engine/` unless named otherwise. The line numbers are at the base commit.

| Sentence | Rests on |
|---|---|
| Each avatar starts at 20 HP and never heals above 20. | `minecraft.py:82-83` (life 20, max_life 20); `mode_adapter.py:726-729` (`life_cap` = max_life); `pipeline/handlers/damage.py:76-80` (heals capped) |
| A player loses when their avatar drops to 0 HP with no Bed, when they reach 5 oil counters, or when they must draw from an empty deck. | `minecraft.py:584-596` (life ≤ 0, no Bed → `avatar_no_bed`); `:504`, `:578-583` (oil ≥ 5 → `compleated`); `pipeline/handlers/draw.py:43-51` and `mode_adapter.py:163-164` (empty-library draw sets `has_lost`; Minecraft's adapter does not override it) |
| Your mobs untap. | `minecraft_turn.py:51` → `minecraft.py:102-111` |
| Your structures give their start-of-turn materials or cards, and each Compleated mob you control deals 1 damage to you. | `minecraft_turn.py:54` → `minecraft.py:134-156` (`mc_turn_bonus`, `mc_turn_draw`, one damage per Compleated mob). Every starter card with a turn bonus is an `MC_STRUCTURE` (37 cards, listed from `MINECRAFT_STARTER_DECKS`) |
| Draw 1 card, then act in any order and end the turn. | `minecraft_turn.py:65-69` (DRAW 1), `:99-125` (the human's actions until `MC_END_TURN`) |
| You start with 6 cards. | `mode_adapter.py:754` (`starting_hand = 6`) |
| Cards cost wood, stone, iron, redstone and diamond. | `minecraft.py:33`, `:194-198` |
| Unspent materials stay for later turns. | `minecraft.py:92-114` (`reset_for_turn` never touches `mc_materials`) |
| Your three biomes are Forest (1 wood), Hills (1 stone) and Cave (1 stone, 1 iron). | `minecraft.py:35-39` |
| Each biome can be mined once a turn, by your avatar or by a Worker. | `minecraft.py:388-389`, `:428` (`mined`), `:99-100` (reset each turn) |
| Your avatar takes one action a turn: mine a biome, explore a biome, or attack a column. | `minecraft.py:392-394`, `:445-446`, `:475-476` (one `mc_avatar_action_used`), `:96` (reset) |
| Exploring upgrades a biome to richer yields, at most twice. | `minecraft.py:40-47` (two steps per biome), `:450-452` |
| The avatar's attack hits a column the way a mob's does, cannot be blocked, and deals your weapon's damage, or 1 with no weapon. | `minecraft.py:488-489` (`column_target` with the weapon's keywords), `:496` (a direct DAMAGE, with no block step), `:482` |
| Armor takes its value off any damage to you. | `mode_adapter.py:808-816` (every DAMAGE event aimed at the player) |
| A tool adds its material when your avatar mines. | `minecraft.py:396-398`, `:414-419` |
| A new weapon, armor or tool replaces the old one. | `minecraft.py:347-356` |
| A Worker is a mob that can mine a biome. | `minecraft.py:403-404` |
| Mining taps it, and it cannot mine the turn it is played. | `minecraft.py:405-410`; `:359` (sick when played); `:111` (cleared on your next turn) |
| Some add a material of their own. | `minecraft.py:411`, `:414-419` (`mc_mining_bonus`, such as Ancient Miner's stone and iron) |
| Structures and blocks go in the empty cells of your 3×3. | `minecraft.py:307-313`, `:336-346` |
| The bottom row is the front. | `minecraft.py:636` (row 2 is the front); the client draws row 2 at the bottom of both grids |
| Damage stays on a card from turn to turn, and a card is destroyed when its damage reaches its second number. | `minecraft_turn.py:33-97` never runs the base cleanup that clears damage (`turn.py:419-427`); `game.py` `_check_sbas_once` (mobs), `mode_adapter.py:818-834` (structures and blocks) |
| A mob can attack from your next turn on, or at once with Haste. | `minecraft.py:936`; `src/cards/minecraft/alpha.py:75` (`keywords={"haste"}` becomes an ability) |
| It attacks a column: it hits the front card in that column, or the avatar if the column is empty. | `minecraft.py:617-649`, `:717-718` |
| Aerial passes over blocks and Climb passes over Walls. | `minecraft.py:643-647` |
| The defender can block each attacker with one untapped mob, but only Aerial or Reach mobs can block Aerial. | `minecraft.py:739-751`, `:754-762`, `:1007-1013` |
| A blocker takes damage up to its remaining HP and the rest goes on to the column; it hits back unless the attacker has Ranged. | `minecraft.py:1057-1074` |
| After an unblocked Siege mob hits, a block at the front of that column is destroyed. | `minecraft.py:1086-1096` (only in the unblocked branch) |
| Day and night swap every round, starting with day. | `minecraft.py:160-171`; `types.py:1645` (`minecraft_day_phase = "day"`) |
| By day, your first mine each turn gives 1 more, and your first structure or block costs 1 less wood or stone. | `minecraft.py:421-426`; `:201-216`, `:322-323` |
| By night, Hostile mobs attack with 1 more power. | `minecraft.py:680-681` |
| A Bed is a structure. | Both starter Beds ("Bed", "Cursed Bed") are `MC_STRUCTURE`; `minecraft.py:547-554` reads the subtype `Bed` on the grid |
| If your avatar drops to 0 HP while a Bed is in your 3×3, it comes back at 20 HP and loses all its gear. | `minecraft.py:586-591`, `:557-568` |
| The Bed stays. | `minecraft.py:586-591` does not remove the Bed |
| With no Bed, you lose. | `minecraft.py:592-596` |
| A mob with Infect that hits your avatar gives you oil counters equal to the damage, and some cards give them too. | `minecraft.py:507-525`, `:1070`, `:1084`; `src/cards/minecraft/phyrexia.py:550-557` (Glistening Pool) |
| At 5 oil counters you lose, whatever your HP and even with a Bed. | `minecraft.py:576-583` (checked before HP and the Bed) |
