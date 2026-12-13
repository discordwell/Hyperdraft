# PKM-1 report: dead Pokémon UI out, a true end box, header turn, a second match loads

Unit PKM-1, branch `hd-w1/PKM-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Written 2026-12-12.

## What a player sees now

1. **One box per choice.** Switch, Boss's Orders and Potion open one box with one Confirm. Before, the view drew the shared `ChoiceModal` and the board drew `PKMChoiceModal` for the same pending choice, one Confirm hidden behind the other. `PKMChoiceModal` stays. Its submit dropped the server's reply, so it now applies `new_state` (the removed path did; without this the box would stay up until a socket push).
2. **The end box says what happened.** The heading is "You win", "You lose", or "Game over" when there is no winner. One line under it names the cause, read from the final state the client already has, in this order:
   - the winner has 0 Prizes left: "You took your last Prize card." / "AI Opponent took their last Prize card.";
   - the loser has no Active and an empty Bench: "You have no Pokémon left in play." / "AI Opponent has no Pokémon left in play.";
   - the loser's deck is empty: "Your deck is empty, so you could not draw." / "AI Opponent's deck is empty, so they could not draw.";
   - none of these (a concession): no line, the heading alone says who won.

   The order follows the engine: a game ends the moment the last Prize is taken or the last Pokémon leaves play, while a deck-out ends it only at the draw. The fixed "You collected all your prize cards!" is gone. In the one real bot game I played out first (seed 11), the winner still had 1 Prize and the loser had no Pokémon, so the old text would have been false there.
3. **A way out.** The box has "Rematch" and "Back to Draft", and Escape leaves for the Draft page (the same choice HS-2 made; PLAN §3.3.5 says nothing behind the box stays live). Focus starts on Rematch and Tab stays on the two buttons. The box is z-[70], above the header strip, a pinned card panel and the discard viewer (z-50). Rematch creates a new Pokémon match with the player's name, starts it and opens it in the same view. It uses the default difficulty, because the client state carries none. Once the game is over it is nobody's turn: the header reads `GAME OVER`, the sidebar and the board strip say "Game over", no action is live, and no "Opponent's Turn" banner flashes. The overlay moved from `PKMGameBoard` to `PKMGameView`, so spectator and replay boards no longer draw a buttonless box over the page (SpectatorView has its own "Winner:" line).
4. **The header shows the turn.** It reads `turn_number`. Before, it read `gameState.turn`, which the server never sends.
5. **A second match in the same tab draws its own board.** The store outlives a match. After Back to Draft and a new match, it still held the last game's state. That state's players are not the new match's, so the board drew nothing ("Waiting for opponent..." over a blank board, with the old log). `usePokemonGame` now treats a state whose `match_id` is not the store's `matchId` as absent and clears it from the store, and the view fetches the new match's state.
6. **Rules sheet.** "A KO of an opposing Pokémon ex takes 2 Prizes; any other KO takes 1." I checked the engine first: `make_pokemon` sets `prize_count = 2 if is_ex else 1` (`src/engine/game.py:2969-2970`), and no card in `src/cards/pokemon` passes `prize_count`.
7. **Deleted.** `PKMSetupOverlay.tsx` (155 lines) and the `isSetupChoice` branch. Nothing on the server emits `pkm_select_active` or `pkm_select_bench`.

## Commits

```
42a6e1fe18fa38782b26f61126995a80d14cc1f6 fix(pkm-client): the end box names the real cause and has a way out; one choice box; header turn; a second match loads
227dd167859c6a41a8610d5fc3b75ac530f2f393 test(pkm-client): the second-match and Rematch tests wait for the board's own turn line
```
The commit that adds this report comes after these.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/PKMEndOverlay.tsx` (new) | 145 | 0 |
| `frontend/src/components/game/PKMEndOverlay.test.tsx` (new) | 152 | 0 |
| `frontend/src/components/game/PKMGameBoard.tsx` | 7 | 45 |
| `frontend/src/components/game/PKMSetupOverlay.tsx` (deleted) | 0 | 155 |
| `frontend/src/pages/PKMGameView.tsx` | 53 | 23 |
| `frontend/src/pages/PKMGameView.test.tsx` (new) | 241 | 0 |
| `frontend/src/hooks/usePokemonGame.ts` | 15 | 4 |
| `frontend/src/hooks/usePokemonGame.test.ts` (new) | 87 | 0 |
| `frontend/src/data/rulesSheets/pokemon.md` | 1 | 1 |
| `frontend/src/data/rulesSheets/pokemon.test.ts` (new) | 14 | 0 |

No Python file changed.

## Proofs

Scratch root `S=/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/w1/PKM-1`.

**1. The new tests pass at the head.** `cd frontend && npx vitest run src/components/game/PKMEndOverlay.test.tsx src/pages/PKMGameView.test.tsx src/hooks/usePokemonGame.test.ts src/data/rulesSheets/pokemon.test.ts`
```
 ✓ src/data/rulesSheets/pokemon.test.ts (1 test)
 ✓ src/hooks/usePokemonGame.test.ts (3 tests)
 ✓ src/components/game/PKMEndOverlay.test.tsx (11 tests)
 ✓ src/pages/PKMGameView.test.tsx (7 tests)
 Test Files  4 passed (4)
      Tests  22 passed (22)
```
They cover each cause from a fixture end state, from both seats, plus the unknown and no-winner cases; both buttons; Escape; focus; the header turn; one Confirm per choice and the reply closing it; Rematch; the second match; and the store test that a new match id clears the old state.

**2. They fail at the base.** The base frontend is `git archive 7fdc571e6 frontend/src …` into `$S/base-frontend`, with the same four test files copied in and run the same way:
```
   × pokemon rules sheet > says a KO of a Pokémon ex takes 2 Prizes and any other KO takes 1
   × usePokemonGame > clears the store when the match id is not the stored state's match
     → expected { match_id: 'm-1', …(16) } to be null
   × usePokemonGame > makes it nobody's turn once the game is over
   × PKMGameView > shows the turn the server sends in the header
   × PKMGameView > draws one box with one Confirm for a pending choice, and the reply closes it
     → expected [ <h2 …(1)></h2>, <p …(1)></p> ] to have a length of 1 but got 2
   × PKMGameView > ends on the real cause with a way out, and nothing says it is anyone's turn
   × PKMGameView > Escape leaves the end box for the Draft page
   × PKMGameView > Back to Draft leaves for the Draft page
   × PKMGameView > Rematch opens a new Pokémon match in place
   × PKMGameView > a second match in the same tab shows its own board, not the last one
     → Unable to find an element with the text: Turn 1.
 FAIL  src/components/game/PKMEndOverlay.test.tsx: Failed to resolve import "./PKMEndOverlay"
      Tests  10 failed | 1 passed (11)
```
The one that passes at the base ("keeps the state of the match it belongs to") guards against clearing too much.

**3. The causes hold on real server end states.** `$S/real_end_states.py` builds bot-vs-bot Pokémon sessions the way `POST /api/match/create` does, and writes `GameSession.get_client_state(...)` for three endings: a game the bots played out to a Prize win (seed 12), a deck-out (seat B's library emptied, then B's real `_run_draw_phase`), and no Pokémon (seat B's Active and Bench moved to the discard, then the engine's `check_win_conditions`). `$S/real_end_render.tsx` renders the real `PKMEndOverlay` over each state from each seat (`npx vite-node`):
```
prizes.json as AI 1: You lose / AI 2 took their last Prize card. / Rematch / Back to Draft
prizes.json as AI 2: You win / You took your last Prize card. / Rematch / Back to Draft
deck_out.json as AI 1: You win / AI 2's deck is empty, so they could not draw. / Rematch / Back to Draft
deck_out.json as AI 2: You lose / Your deck is empty, so you could not draw. / Rematch / Back to Draft
no_pokemon.json as AI 1: You win / AI 2 has no Pokémon left in play. / Rematch / Back to Draft
no_pokemon.json as AI 2: You lose / You have no Pokémon left in play. / Rematch / Back to Draft
played_out.json as AI 1: You lose / You have no Pokémon left in play. / Rematch / Back to Draft
played_out.json as AI 2: You win / AI 1 has no Pokémon left in play. / Rematch / Back to Draft
```
(`played_out.json` is seed 11, played out by the bots: it ended with no Pokémon, the winner on 1 Prize.)

**4. Live, in a browser, base against head.** I ran a server on a free port (`uvicorn src.server.main:socket_app`, cwd in scratch) and the client with Vite: the head on one port, the base archive on another. `$S/live/second_match.js` (headless Chromium) opens a Pokémon match from the Draft page, presses End Turn until the bot wins, reads the end box, presses Escape (or browser Back when Escape does nothing), and opens a second Pokémon match in the same tab. All three processes were stopped by pid afterwards.
```
[head] match 1: 97f70a66/pkm | header: MATCH 97F70A66 · TURN 1 · YOUR TURN
[head] after 15 End Turn clicks, end box: {"text":"You lose / You have no Pokémon left in play. / Rematch / Back to Draft","buttons":["Rematch","Back to Draft"]} | header: MATCH 97F70A66 · TURN 30 · GAME OVER
[head] Escape left for the Draft page: true
[head] match 2: 526051f7/pkm | header: MATCH 526051F7 · TURN 1 · YOUR TURN | board: {"endTurnButton":true,"deckLabels":2,"sidebarStatus":"Your Turn"}
[base] match 1: 0f76ee4f/pkm | header: MATCH 0F76EE4F · YOUR TURN
[base] after 5 End Turn clicks, end box: {"text":"Defeat / Your opponent wins!","buttons":[]} | header: MATCH 0F76EE4F · OPPONENT
[base] Escape left for the Draft page: false
[base] match 2: 327d2b5d/pkm | header: MATCH 327D2B5D · OPPONENT | board: {"endTurnButton":false,"deckLabels":0,"sidebarStatus":"Waiting for opponent..."}
```
Screenshots: `$S/live/shots/{head,base}-{1-end-box,2-second-match}.png`. The base's second match is the blank board from `pokemon.play.md` break 4. In both runs the bot won on its own turn, and the page was reloaded once to read the end state (see the first break below).

**5. Build.** `cd frontend && npx tsc --noEmit` prints nothing; `npm run build` ends `✓ built in 3.03s`.

**6. Deletion search.** `grep -rn -e PKMSetupOverlay -e pkm_select_active -e pkm_select_bench -e isSetupChoice .claude scripts prompts src frontend/src` and `git grep` of the same over every tracked file at HEAD (covers `.codex/`, `Makefile`, `deploy.sh`, `Dockerfile`) found only `PKMSetupOverlay.tsx` and `PKMGameBoard.tsx` (both mine) and the draft-door notes.

**7. Whole suite.** No Python file changed; I ran it anyway, at `227dd1678`, with the coordinator's runner:
```
python3 …/hd/base/run_suite.py /Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-w1/PKM-1 $S after
  → 253 failed, 12141 passed, 24 skipped, 53 warnings in 281.04s; direct files 26
python3 …/hd/base/suite_diff.py …/hd/base/base.xml $S/after.xml --deleted --direct …/hd/base/base_direct.txt $S/after_direct.txt
  → 12418 base ids, 12418 after, 0 differences   (exit 0)
```
The base has the same 253 failures (`base.pytest.log`: 253 failed, 12141 passed, 24 skipped).

## Tests deleted

None.

## Test outcomes changed

None. suite_diff found 0 differences, so no id needed reruns.

## Not done

- Rematch does not keep the difficulty. The client state carries no bot difficulty, and the brief forbids adding a server field, so Rematch takes the default (medium). It needs a difficulty in the client state (SRV-1's state this wave).

## Breaks met that belong to others

- **When the bot wins on its turn, the human's End Turn waits 30 s and then fails with no state.** Measured over REST on a live server (`$S/live/end_turn_timing.py`): `END_TURN 1: http 200 in 0.06s | turn 3`, `END_TURN 2: http 200 in 30.00s | … | action timed out (>30s)`, `END_TURN 3: http 400 in 0.00s | Game is finished`. `src/server/modes/pkm.py:261-268` waits up to 30 s for `_action_processed_event`, and nothing sets it once `run_game_loop` breaks on game over (`pkm.py:90-97`). The end state then reaches the client only through the socket push in `run_game_loop`. In my headless runs the websocket closed right after `join_match` and did not reconnect (cause not found), so the end box appeared only after a reload. Owner: the server's Pokémon mode (SRV-1 this wave; `pokemon.md` U4/U6 later).
- **Rematch keeps no difficulty** (above): a client-state field, SRV-1 / `frontend/src/types/game.ts`.
- `frontend/src/hooks/usePendingChoice.ts`'s header comment still lists PKM among its users; the Pokémon view no longer uses it. No unit is named for that file.
- **For the coordinator:** my head Vite run used `frontend/node_modules`, a symlink to hd-bots', so Vite re-optimized its dependencies into `hd-bots/frontend/node_modules/.vite/deps` (files dated 20:22-20:23 local). The base run used a scratch `cacheDir`. Afterwards the client on :5273 still served `react.js`, `react_jsx-dev-runtime.js` and `react-dom_client.js` with HTTP 200. If a page there shows "Outdated Optimize Dep" or two copies of React, a hard reload or a restart of that Vite fixes it.
