# SCP-2 report: the SCP board says what happened, what is refused and how the game ended

Branch `hd-w2/SCP-2`, base `8ced7db79`, code head `049044e19`. Brief: `docs/draft-door/wave-2/SCP-2.md`.

## What a player sees now

- A refused move shows the server's reason under the action bar (`role="alert"`). It stays until the next move is sent, and the line is empty at rest.
- Gain, Draw, Play, advance, contain, infiltrate and raid are disabled when the state rules them out. The engine's own reason ("No actions left", "Insufficient credits") is on a wrapping element's `title`, so a hover reaches it.
- contain shows on your anomaly only once its heat reaches its threshold. Each of your cells reads heat as `3/4`.
- While a move is in flight, every action button and End Turn are disabled and the hook sends nothing.
- The header reads "Game over". The banner reads "You win." or "You lose.", then the cause sentence, with the number taken from `state.targets`. No reason code reaches the page.
- `/scp` with no match, or with another game in the store, says "No match open.". A route to a match the server does not have says "Match not found.". Both offer "Back to Draft". A real match still waiting reads "Connecting…". "← Home" stays on every one of these screens.
- `?` on `/scp` opens the SCP sheet. The sheet teaches the game the engine runs.

A caller sees one change: `client_fields` adds `threshold` to each cell anomaly that the viewer may see. The two retired Ultra prompts are gone.

## Commits

1. `275cf6173` chore(scp): delete the two retired Ultra prompts
2. `450f29787` docs(scp): name SCPModeAdapter.client_fields as the SCP payload's builder
3. `14aa1a7f7` feat(scp): send a face-up cell anomaly's threshold to the client. The subject says face-up, but the body is the accurate statement: the key goes on each anomaly whose view is not hidden. Commit 6 fixes the code comment.
4. `6839fd7c4` docs(scp): rewrite the ? rules sheet to the game the engine runs
5. `7bd704ab5` fix(scp): show refusals, gate ruled-out verbs, name the ending, end the /scp hang
6. `4e14b007b` docs(scp): say which cell anomalies carry a threshold in client_fields
7. `049044e19` fix(scp): a reload of a dead match link says so instead of waiting
8. this report

## Files changed (added / removed lines, base..code head)

| File | + | − |
|---|---|---|
| `frontend/src/components/game/SCPBoard.tsx` (comment only) | 1 | 1 |
| `frontend/src/data/rulesSheets/scp.md` | 20 | 8 |
| `frontend/src/data/rulesSheets/scp.test.tsx` (new) | 53 | 0 |
| `frontend/src/hooks/useSCPGame.ts` | 26 | 7 |
| `frontend/src/pages/SCPGameView.test.tsx` | 276 | 25 |
| `frontend/src/pages/SCPGameView.tsx` | 112 | 35 |
| `prompts/ultra_ai/scp.md` (deleted) | 0 | 324 |
| `prompts/ultra_ai/scp_codex_player.md` (deleted) | 0 | 12 |
| `src/server/modes/scp.py` (`client_fields._seat` only) | 7 | 0 |
| `tests/test_scp_client_fields.py` (new) | 97 | 0 |

## Proofs, at the code head

Vitest runs used a config in the unit's scratch folder that spreads `frontend/vitest.config.ts` and sets `cacheDir` there. The build used a config that spreads `frontend/vite.config.ts` and puts `cacheDir` and `outDir` there. `hd-bots/frontend/node_modules/.vite/deps` still reads Dec 12 20:23 after every run.

1. `cd frontend && npx vitest run --config <scratch>/vitest.scp2.config.ts src/pages/SCPGameView.test.tsx src/data/rulesSheets/scp.test.tsx`
   ```
    Test Files  2 passed (2)
         Tests  20 passed (20)
   ```
   The 20 cases: a refused Draw shows the reason and the next accepted move clears it; Gain, Gain and End Turn clicked before the first response send one request; at 0 actions Gain, Draw, Play, advance and contain are disabled, each with "No actions left"; with 0 Funding, Play (a card that costs 2) and advance are disabled with "Insufficient credits", and Play with a 0-cost card stays enabled; contain is absent at heat 3/4 and present at 4/4, and the cell reads `heat 3/4`; a cell anomaly with no threshold reads `heat 5` and offers no contain; one case for each of the five reasons checks the banner's exact sentence, with targets of 5, 8 and 20 so that each number is seen to come from the state, and checks that no `_` is on the page and no code is in the header or the banner; "No match open." and "Back to Draft" at `/scp` with an empty store, and with a Minecraft state in the store; "Match not found." when `getState` rejects; "Connecting…" and "← Home" for a route match with no state yet; "Match not found." on a reload of a match the server no longer has; "No match open." at `/scp` when the saved match is gone; `?` on `/scp` opens "SCP: Subvert rules sheet"; the sheet's six headings and the sentences that carry numbers; none of Secrecy, Ethics Debt, Personnel, Paperwork, Site Floor, Banished or mandate.

   **At the base** (PLAN §4.2 form: `git diff 8ced7db79..HEAD -- frontend/src/pages/SCPGameView.tsx frontend/src/hooks/useSCPGame.ts frontend/src/data/rulesSheets/scp.md | git apply -R`, run, then `git checkout -- <those files>`, and `git status` clean):
   ```
    Test Files  2 failed (2)
         Tests  20 failed (20)
   Unable to find role="alert"
   expected "spy" to be called 1 times, but got 3 times
   expect(element).toBeDisabled()                                (x2)
   Unable to find an element with the text: heat 3/4
   expected <button …(1)></button> to be null                    (contain with no threshold)
   Unable to find an accessible element with the role "status"  (x5)
   Unable to find an element with the text: No match open.      (x3)
   Unable to find an element with the text: Match not found.    (x2)
   expected "spy" to be called with arguments: [ 'm1' ]          (Connecting… case: no probe at the base)
   Unable to find an accessible element with the role "dialog" and name "SCP: Subvert rules sheet"
   Unable to find an element with the text: Goal, which matches selector 'h2'
   expect(element).not.toHaveTextContent()                       (the old sheet names Secrecy)
   ```
   At the base the Connecting… case would also fail on its text, because with the socket connected the base reads "Loading containment site…".

2. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_client_fields.py tests/test_scp_server.py` → `8 passed in 1.63s`.
   The new file builds a human-versus-bot session through `create_match` (with `_spawn_ultra_subprocess` patched) and installs a card through the server's `SCP_PLAY` handler. Case 1: Anomalous Specimen. The Foundation viewer's cell anomaly has `threshold == 4`, and the Insurgency viewer's copy of the same cell is hidden and has no `threshold` key. Case 2: Worldspine Wurm. A spectator (`get_client_state(None)`) sees the Foundation's view with `threshold == 5`.
   **At the base** (`git diff 8ced7db79..HEAD -- src/server/modes/scp.py | git apply -R`, run, restore):
   ```
   E       KeyError: 'threshold'
   E       KeyError: 'threshold'
   FAILED tests/test_scp_client_fields.py::test_owner_sees_the_threshold_and_the_insurgency_does_not
   FAILED tests/test_scp_client_fields.py::test_a_spectator_sees_the_foundation_view_with_the_threshold
   2 failed in 0.93s
   ```

3. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py -k scp`
   ```
   E           AssertionError: scp: snapshot 4 (decision, human viewer) differs at .state.scp.me.cells[1].anomaly.threshold: unexpected in actual
   1 failed, 10 deselected in 1.26s
   ```
   It fails only because of the new key. The full recording diff is below.

4. `git grep -n "ultra_ai/scp\|scp_codex_player" -- ':!docs/draft-door'` and `git grep -n "_serialize_scp_state" -- frontend/src` both print nothing (exit 1). `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` → `3 passed`.
   Before the deletion, `git grep -n -F <name> HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` found nothing for `scp_codex_player` or `ultra_ai/scp`. For the basename `scp.md` it found only `RulesSheet.tsx:39`, which imports `rulesSheets/scp.md`, a different file, and `tests/test_strategy_doc.py:73,75`, which write `scp.md` into a temporary strategy folder.

5. `cd frontend && npx tsc --noEmit` exits 0. `npx vitest run --config <scratch config>` exits 0 with `Test Files 50 passed (50)`, `Tests 386 passed (386)`. The build is `npx tsc && npx vite build --config <scratch>/vite.scp2.config.ts`, the two steps of `npm run build` with the cache and the output kept in scratch. It exits 0 with `✓ built in 2.11s`.

6. `PYTHONPATH=. python3 -c "import src.server.main"` exits 0.

7. suite_diff (`run_suite.py` at `049044e19`, then `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`):
   ```
   CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]: passed -> failure
   NEW      tests.test_scp_client_fields::test_a_spectator_sees_the_foundation_view_with_the_threshold: passed
   NEW      tests.test_scp_client_fields::test_owner_sees_the_threshold_and_the_insurgency_does_not: passed
   13314 base ids, 13316 after, 3 differences
   ```
   The direct-run files are identical to the base. Reruns: the `[scp]` recording passed twice in the hd-bots checkout (at `8ced7db79`) and failed twice at head. The new file passed twice at head and does not exist at the base. No id is flaky.

## The recording diff

`python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.before.json` before the server edit, the same into `scp.after.json` after it, then a walk of both files (`<scratch>/tools/diff_recording.py`). Each file has 32 snapshots. The diff has 12 added `threshold` keys and 0 other differences. Every added key is on `scp.me.cells[i].anomaly` in a snapshot whose viewer is the human Foundation, on its own cells, on an anomaly with `hidden: false`. The added values are 3, 4 and 5. By point: decisions 4, 6, 7 and 8 (two cells), the end (9), and the constructed points 10 to 15 (won_by_containment, won_by_burnout, won_by_total_breach, won_by_collapse, card_edges and one_seat). No snapshot whose viewer is the bot (Insurgency) changed. The fixture is not re-recorded, as the brief and PLAN §4.2 say. The wave's integration re-records `scp` on the merged head.

## Test ids added, deleted or changed

- Added (Python): `tests.test_scp_client_fields::test_owner_sees_the_threshold_and_the_insurgency_does_not` and `::test_a_spectator_sees_the_foundation_view_with_the_threshold`. They hold the new key and the fog rule.
- Changed on purpose: `tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]`, passed → failure. The cause is the new `threshold` key (commit `14aa1a7f7`). It passes once the integration re-records.
- Client: `SCPGameView.test.tsx`'s one case ("exposes a ← Home back-link on the connecting screen") is rewritten into the no-match and Connecting… cases, as the brief asks. The file now holds 18 cases, and `rulesSheets/scp.test.tsx` adds 2.
- Deleted: none.

## Beyond the brief, and why

- **The reload probe** (`049044e19`, with 2 regression cases). The store restores the last match id from localStorage (`gameStore.ts`, `loadSavedConnection`). So a reload of `/game/<id>/scp` skips the route bootstrap, and `/scp` in a browser that has played before names the saved match. When that match is gone, for example after a server restart, the socket's join answers "Match not found" into `ui.error` (`src/server/main.py:90-95`). The page then read "Connecting…" forever, and a link to a match that does not exist never said so. When the store names the shown match and holds no state, the view now asks `matchAPI.getState(id)` whether the match exists. A rejection shows "Match not found." on a route match and "No match open." on `/scp`. The cost is one extra GET when Draft opens a match.
- **Identities in the sheet.** Black Queen Cell is the Draft door's default bot deck, and it adds 1 Liberation to every free. Without that line, the sheet's "Liberation … rise by its Value" is false in the default match, which is the 3-for-a-value-2 surprise in `scp.play.md`. The sheet names the three identities a Draft match can deal besides Site-19 Command, which the hand-size line already names. Black Lodge Cell is not reachable from the Draft door and is not named.
- **"Loading containment site…" is gone.** The waiting screen reads "Connecting…" whether or not the socket is up. That is what the brief's case asks for with the socket mocked as connected.

## Not done, and why

- **The sheet is 345 words**, counted as tokens that contain a letter, against the brief's "about 300 words at most". Every fact of step 6 is in it, and the identities add 17 words. The model sheet, `clankers.md`, is 338.
- **The recording was not re-recorded with `--write`.** The run's kickoff says to re-record. The brief says "Never run `--write`, and never commit a fixture", PLAN §4.2 gives re-recording to the wave's integration, and `tests/fixtures/client_state/*` is not one of this unit's files. I followed the brief.
- `npm run build` itself was not run. Its two steps were run with a scratch Vite config, so Vite writes nothing into the coordinator's `node_modules` (PLAN §4.2 "Machine").
- No browser walk. The brief allows no dev server. The proofs are the real hook and view rendered under vitest, and the real server path (`create_match`, `handle_action`, `get_client_state`).

## Breaks met that belong to other units

- The header never reads "OPPONENT'S TURN": the bot's whole turn runs inside the End Turn request (`modes/scp.py` `handle_action`, `SCP_END_TURN`). (SCP-4, SCP-5)
- `useSocket`'s `handleError` and `onActionError` write socket errors into the store's `ui.error`, which no SCP page reads. A refusal that arrives by socket would still be silent. The SCP hook submits over HTTP, so no SCP move takes this path today. (SCP-5, `RefusalNote`)
- `SCPBoard.tsx` (replays, spectators) still reads `heat N`, although the spectator payload now carries `threshold`. The brief keeps the board's rendering unchanged. (SCP-5 merges it.)
- Rig and asset chips are disabled buttons with `title`, and some browsers show no tooltip on a disabled button, so an installed card's text may never show. This is a guess from `scp.md` §6, not probed. (SCP-5)
- Two quick contains can still score an anomaly twice if they reach the server some other way. The client now sends one. (SCP-3, the engine)
- An SCP match requested at Ultra still spawns the launcher, which now exits 1 at once with "Ultra AI brief not found". (SRV-2 refuses the request.)
