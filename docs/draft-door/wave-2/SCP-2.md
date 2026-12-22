# SCP-2: The SCP board says what happened, what is refused and how the game ended

Wave 2. Runs beside SCP-3, with no file in common. Needs SCP-1 (wave 1, merged). Later units that build on it: SCP-4 (the server through `apply`, the bot's turn logged), SCP-5 (the board on the client kit; it folds this unit's refusal line into `RefusalNote`), SCP-9 (the wiki replaces this unit's rules sheet). Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-2 and §3.1 row SCP. Brief written 2026-12-13. Line numbers are at `2ecfae5aa` (hd-bots with wave 1 merged).

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be made clear. Today a person plays SCP as the Foundation, and the game tells them almost nothing. A refused move changes nothing on screen. The Contain button shows on every anomaly from heat 0. The game ends on a raw code such as `foundation_collapse`. `?` teaches a retired game. `/scp` with no match waits forever.

When this unit is done, a player sees this:

- A refused move shows the server's reason under the action bar. The reason stays until the next move is accepted.
- A verb that the state already rules out is disabled, with the engine's reason on hover. That covers no actions left and too few credits.
- Contain shows on your anomaly only once its heat reaches its threshold. Each of your cells shows heat as `2/4`.
- A second click while a move is still in flight sends nothing.
- The game-over line names the winner and the cause in words.
- `/scp` with no match says "No match open." and offers the way back. A link to a match that does not exist says "Match not found."
- `?` opens a sheet that teaches the game the engine runs.

A caller sees one change. The two retired Ultra prompts are deleted, so no agent can be briefed on the retired game.

## Read first

- PLAN §3.1 (row SCP), §3.2 (the text rules; this unit adds no standing sentence), §3.3 items 3 and 5, §4.2 ("Recordings", "A test that fails at the base", "Machine"), §4.3, §4.7 rows SCP-2, SCP-4, SCP-5 and SCP-9, §4.8 row "Stale comments: `SCPBoard.tsx:6`, `useSCPGame.ts:5,26`", §6 ask 2 (Ultra).
- `docs/draft-door/games/scp.md` §1 (the rules in ten lines, the source of the sheet), §2.1, §5 (the prompts row), §6 breaks 4, 6, 7 and 9.
- `docs/draft-door/games/scp.play.md` "Breaks, worst first" items 2, 5 and 8, "What is not clear" (how close an anomaly is to locking; the ending) and "Text".
- Wave-1 reports: `wave-1/reports/SRV-1.md` (the SCP serializer moved to `SCPModeAdapter.client_fields`; the recording), `FE-0.md` (`frontend/src/draft/scp.ts`; how `?` picks a sheet), `SCP-1.md` (it left the prompts to this unit), `INTEGRATION.md` section "SCP (SCP-2, SCP-8)".
- `docs/design/brand.md` before writing any copy a player reads.
- Code:
  - `frontend/src/pages/SCPGameView.tsx`: the route bootstrap `:189-204` (its `catch` swallows a failed load at `:200-202`), the loading screen `:209-224`, the cell's heat `:88-93`, the advance and contain buttons `:110-115`, the header status `:254-256`, the game-over banner `:290-297`, the raids `:304-313` and the action bar `:337-349`.
  - `frontend/src/hooks/useSCPGame.ts`: `SCPCellAnomaly` `:55-60`; `dispatch` `:227-245`, which writes refusals into the global store at `:239` and `:241`.
  - `frontend/src/pages/GameView.tsx:650-652`: the SCP branch returns before the only error banner at `:839`. You do not own this file. `App.tsx:72` and `:93` mount `SCPGameView` alone on `/game/:matchId/scp` and on `/scp`.
  - `frontend/src/components/lab/RulesSheet.tsx`: `usePageRulesSheet` `:92-97`, and the route map `:115`, which matches only `/game/<id>/scp`.
  - `src/server/modes/scp.py`: `client_fields` `:325-433`; the board from `scp.public_board` at `:343`; `_seat` `:375-393`. `src/engine/scp.py:997-1006` builds a cell's anomaly view as `id`, `advancement`, `name` and `hidden`, with no threshold.
  - `frontend/src/pages/SCPGameView.test.tsx:26-38`: the one existing case.

## Files you own

- Deleted: `prompts/ultra_ai/scp.md`, `prompts/ultra_ai/scp_codex_player.md`.
- Edited:
  - `frontend/src/pages/SCPGameView.tsx`
  - `frontend/src/hooks/useSCPGame.ts`
  - `frontend/src/components/game/SCPBoard.tsx` (the comment at `:6` only)
  - `frontend/src/data/rulesSheets/scp.md`
  - `frontend/src/pages/SCPGameView.test.tsx`
  - `src/server/modes/scp.py` (`client_fields` only, one key)
- New: `frontend/src/data/rulesSheets/scp.test.tsx`, `tests/test_scp_client_fields.py`.

`src/server/modes/scp.py` and `tests/test_scp_client_fields.py` are not in the plan's row. The client cannot show Contain only at threshold unless it gets the threshold, and the server sends none (`scp.py:997-1006`). No other wave-2 unit owns `modes/scp.py`: SRV-2 owns `modes/{base,finance,hs,mc,pkm,ygo}.py`, and SCP-3 owns `src/engine/scp*.py`. SCP-4 owns it next, in wave 3. The server test goes in a new file because SRV-2 owns `tests/test_scp_server.py` this wave (PLAN §4.3).

## Do not touch

- `frontend/src/pages/GameView.tsx`, `frontend/src/App.tsx` (FE-2 this wave), `frontend/src/types/game.ts`, `src/server/session.py`, `src/server/models.py`, `src/server/routes/match.py` (SRV-2 this wave; SRV-2 also refuses an SCP Ultra request before any agent spawns).
- `frontend/src/components/lab/*` and `frontend/src/components/brand/*`: import `usePageRulesSheet`, but do not edit these files.
- `frontend/src/draft/scp.ts` (SCP-8, SCP-9), `frontend/src/games/scp.tsx` (SCP-10), `frontend/src/pages/SCPCardViewer.tsx`.
- `tests/test_scp_server.py` (SRV-2 edits `:307` this wave), `tests/server/*` and `tests/fixtures/client_state/*` (§4.2).
- `src/engine/**` and `src/ai/**` (SCP-3, CORE-2).
- `scripts/launch_*_agent.sh` and `src/server/spectator.py` (no unit edits them).
- Rendering beyond what this brief names: no new icons, no log and no layer stats. Those come with SCP-4 and SCP-5.

## Change

Steps 1 and 3 have a fixed order inside them: grep before deleting, and record before editing the server. The other steps can come in any order. Commit after each step.

1. **Prompts.** Both prompts describe the retired game (Secrecy, Archives, mandates), and the spawned agent cannot act on the current one (`scp.md §3.3`, `§5`). Nothing names either file. `git grep -n "ultra_ai/scp\|scp_codex_player" HEAD -- ':!docs/draft-door'` prints nothing at the base. The three launchers read `prompts/ultra_ai/${GAME_MODE}.md` by mode name (`scripts/launch_ultra_agent.sh:31-37`, `launch_codex_agent.sh:20`, `launch_ultra_agent_local.sh:20`). `tests/test_tool_paths.py:95` checks prompts only for the spectator's four modes, and SCP is not one of them. Run the basename grep of the deletion rule (below), then delete both files.

   After this step, an SCP match requested at Ultra still seats the in-process hard bot (`modes/scp.py:74-80`). No Draft control sends that request since FE-0; only a hand-made API call can. The launcher it spawns exits 1 at once with "Ultra AI brief not found", instead of briefing an idle agent on the wrong game. SRV-2 stops the spawn itself.

2. **Comments.** `SCPBoard.tsx:6` and `useSCPGame.ts:5` and `:26` name `session.py:_serialize_scp_state`. SRV-1 moved it to `SCPModeAdapter.client_fields` in `src/server/modes/scp.py`. Name that instead.

3. **The threshold reaches the client.**
   1. Before you edit, record SCP: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.before.json`.
   2. In `client_fields`, each cell anomaly whose view has `hidden` false gains `threshold`, an int read from its `card_def.scp_threshold`. For a live viewer that is only the owner. A spectator sees the Foundation's view (`:342`). A face-down anomaly gets no new key, so fog holds. Do this in `_seat` (`:375-393`), on the cell dicts that `public_board` built for this call. Do not edit `scp.public_board`, which belongs to SCP-3. Nothing else in the payload changes.
   3. Record again into `<scratch>/scp.after.json` and diff the two recordings. The only difference must be the added `threshold` on the Foundation's own cell anomalies.
4. **The hook** (`useSCPGame.ts`):
   - `SCPCellAnomaly` gains `threshold?: number`. It is absent for a face-down anomaly.
   - **Refusals.** The hook keeps the last refusal in its own state as `refusal: string | null`, and returns it. It is set from `result.message` when `success` is false, or from the thrown error's message. It is cleared when the next dispatch starts. Stop writing refusals into the store's `ui.error` (`:239`, `:241`). Nothing on an SCP page reads that value: `GameView.tsx:650-652` hands over to `SCPGameView` before its banner, and `/game/:matchId/scp` renders `SCPGameView` alone.
   - **In flight.** While a submit is pending, `dispatch` sends nothing and returns. The hook also returns `busy`. A double click on contain can score an anomaly twice at the server today (SCP-3 fixes the engine). A double End Turn can arrive after the bot's turn and end the human's next turn. That second case is read from the code, not probed. The guard closes both cases from the client side.
5. **The view** (`SCPGameView.tsx`):
   1. **Refusal line.** It sits in the action bar (`:337-349`), with `role="alert"`, and shows `refusal`. It renders nothing when `refusal` is null.
   2. **Gates.** Each reason is the exact string the engine's verb returns, so the hover and a server refusal read the same:

      | Control | Disabled when | Reason (`src/engine/scp.py`) |
      |---|---|---|
      | Gain, Draw | `me.ap === 0` | "No actions left" (`:459`, `:466`) |
      | Play | `me.ap === 0`; the selected card's `cost` is greater than `me.credits` | "No actions left" (`:483`); "Insufficient credits" (`:485`) |
      | advance | `me.ap === 0`; `me.credits < 1` | "No actions left" (`:615`); "Insufficient credits" (`:617`) |
      | contain | shown only when `threshold` is known and `advancement >= threshold`; disabled when `me.ap === 0` | "No actions left" (`:638`) |
      | infiltrate, raid (the Insurgency side, unreachable until SCP-8) | `me.ap === 0` | "No actions left" (`:768`) |
      | every action button and End Turn | `busy` | none (the move is in flight) |

      Put each reason where a hover can reach it on a disabled button, for example on a wrapping element's `title`. Some browsers fire no pointer events on a disabled button (`scp.play.md` "Text").
   3. **Heat.** The heat label (`:92`) reads `heat {advancement}/{threshold}` when the threshold is known. Otherwise it reads `heat {advancement}`, as today.
   4. **Endings.** The header (`:254-256`) reads "Game over" with no reason code. The banner (`:290-297`) reads "You win." or "You lose.", then the cause by `winReason`. Each number comes from `state.targets`:

      | `win_reason` | Cause shown |
      |---|---|
      | `containment` | The Foundation contained {targets.containment} points. |
      | `liberation` | The Insurgency freed {targets.liberation} points. |
      | `total_breach` | Total Breach reached {targets.breach}. |
      | `burnout` | The Insurgency took damage with no cards in hand. |
      | `foundation_collapse` | The Foundation can no longer reach {targets.containment} Containment. |
      | anything else, or null | no cause |

      No reason code reaches the DOM. The server keeps sending the codes (`modes/scp.py:398-413`).
   5. **No match.**
      - When the route has no `matchId`, and the store holds no match or holds a loaded state whose `game_mode` is not `scp`, show "No match open." with a "Back to Draft" button (`navigate(DRAFT)`).
      - When the route has a `matchId` and `matchAPI.getState` rejects (`:200-202`), show "Match not found." with the same button.
      - "Connecting…" stays for a real match whose socket has not answered yet. The "← Home" button stays on every one of these screens.
   6. **`?` on `/scp`.** Call `usePageRulesSheet('scp')` in `SCPGameView`, so `?` opens the SCP sheet on `/scp` too. The route map (`RulesSheet.tsx:115`) matches only `/game/<id>/scp`.
6. **The rules sheet** (`frontend/src/data/rulesSheets/scp.md`). Rewrite it to the game the engine runs now, for a player seated as the Foundation, the only seat a person can take until SCP-8. Use the form of `frontend/src/data/rulesSheets/clankers.md`: `##` headings, short paragraphs and bold terms, in about 300 words at most. Say only what is true. Give no strategy (the owner's standing word). Every number comes from `src/engine/scp.py` constants or the card files. Each fact below must be in the sheet:
   - You play the Foundation and move first. The bot plays the Chaos Insurgency (`modes/scp.py:55`, `scp.py:1111-1113`). You start with 5 Funding (`STARTING_CREDITS`).
   - Each turn you get 4 actions, your assets pay out, and you draw 1 (`AP_PER_TURN`, `DRAW_PER_TURN`, `scp_turn.py:52-66`). Actions you do not spend are lost.
   - Each of these costs 1 action:
     - Gain 2 Funding.
     - Draw a card.
     - Play a card, and pay its Funding cost.
     - Advance one of your anomalies, and pay 1 Funding.
     - Contain an anomaly whose heat has reached its threshold.

     Leave out Activate: no control sends it until SCP-5.
   - An anomaly goes face-down into a new cell. Its heat is public and its name is not. Contained at its threshold, it scores its Value (threshold → Value): Safe 3 → 1, Euclid 4 → 2, Keter 5 → 3. A trap looks the same, scores nothing, and hurts the Insurgency when it reaches it.
   - A layer goes face-down on your newest cell (`scp.py:553`). There are three types:
     - A barrier ends the run.
     - A sentry trashes one of the Insurgency's breakers, or deals 1 damage when it has none. Kill-on-Sight deals 2 damage instead.
     - A sensor exposes the Insurgency. Amnestic Mist instead makes it discard a random card.

     A layer works only once rezzed. During the bot's runs the game decides for you whether to rez each layer the run meets, and pays from your Funding (`src/ai/scp_adapter.py:73-108`, passed at `:386`). A rezzed layer stays face-up.
   - The Insurgency installs breakers face-up and runs. A run meets your layers in order. It passes an unrezzed layer. It breaks a rezzed one with a breaker of that type by paying Cells, or the layer fires. A run that gets through a cell frees the anomaly: Liberation and Total Breach both rise by its Value (5 Breach for Worldspine Wurm and Keter Horror). A run on HQ trashes a random card from your hand. A run on Research trashes your top 2 cards. A run on Archives lets the Insurgency draw 1.
   - Damage makes the Insurgency discard a random card. Damage with an empty hand burns it out.
   - At the end of your turn, cards over 5 (6 with Site-19 Command) are discarded at random (`modes/scp.py:182`). This stays true until SCP-5.
   - You win at Containment 6, or when the Insurgency burns out. The Insurgency wins at Liberation 7, at Total Breach 24, or by collapse. Collapse comes when your Containment plus the Value of every anomaly still in your hand, deck and cells falls below 6, while the Insurgency holds 2 or more cards (`scp.py:935-965`).
7. **Tests.** Model the tests on `frontend/src/pages/MCGameView.test.tsx` (it mocks `matchAPI` and sets the store) and on `frontend/src/data/rulesSheets/minecraft.test.tsx` (it opens the sheet with `?`).
   - Render the real hook. Mock `../hooks/useSocket` to `{ isConnected: true }` and mock `../services/api`. Set the store's `matchId`, `playerId` and a `gameState` that holds an `scp` payload fixture.
   - Rewrite the existing case at `SCPGameView.test.tsx:26-38`, which expects "Connecting…" at `/` with no match. It becomes the no-match case. Add a case that keeps "Connecting…" and "← Home" for a route match whose socket has not answered.

## Open items the planner gave this unit

Reproduce each one before you fix it.

- **§4.8, the stale comments (found by SRV-1).** Reproduce: `git grep -n "_serialize_scp_state" -- frontend/src` prints `SCPBoard.tsx:6`, `useSCPGame.ts:5` and `useSCPGame.ts:26`.
- **INTEGRATION.md: "the `scp.md` rules sheet is false" (found by FE-0).** Reproduce: `frontend/src/data/rulesSheets/scp.md` names Secrecy, Breach 12, Ethics Debt, Personnel and a Paperwork Queue.
- **The breaks this row fixes.** Write each test first and watch it fail:
  - A refusal is silent (`scp.play.md` break 2: contain at heat 0, Gain at 0 actions).
  - Raw win reasons (`scp.md §6` break 6).
  - `/scp` hangs (`scp.play.md` break 8).
- **The part of the row that moved.** The SCP Ultra refusal in `routes/match.py` is SRV-2's. This unit deletes only the prompts.

## Proofs

1. Run `cd frontend && npx vitest run src/pages/SCPGameView.test.tsx src/data/rulesSheets/scp.test.tsx`. Every case passes. The cases:
   - The server's refusal text shows after a refused Draw, and is gone after the next accepted move.
   - Two clicks before the first response send one request.
   - At 0 actions, Gain, Draw, Play, advance and contain are disabled, and each carries "No actions left".
   - Play with a card that costs more than your credits is disabled with "Insufficient credits".
   - Contain is absent at heat 3 of 4 and present at heat 4 of 4. The cell reads `heat 3/4`.
   - For each of the five reasons, the banner holds the cause sentence with the fixture's target number. No text contains `_` or a reason code.
   - "No match open." and "Back to Draft" at `/scp` with an empty store, and with a store holding a Minecraft state.
   - "Match not found." when `getState` rejects.
   - "Connecting…" and "← Home" for a route match with no state yet.
   - `?` on `/scp` opens the SCP sheet.
   - The sheet case checks its `##` headings and the sentences of step 6 that carry numbers. It also checks that none of these appear: Secrecy, Ethics Debt, Personnel, Paperwork, Site Floor, Banished, mandate.

   Each new case fails at the base. Show it with PLAN §4.2's form on `frontend/src/pages/SCPGameView.tsx`, `frontend/src/hooks/useSCPGame.ts` and `frontend/src/data/rulesSheets/scp.md`.
2. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_client_fields.py tests/test_scp_server.py`. It passes. The new test builds a human-versus-bot SCP session, as `tests/test_scp_server.py` does (copy its builder, with `_spawn_ultra_subprocess` patched), and installs an anomaly for the Foundation. Then the Foundation viewer's cell anomaly carries the card's threshold, and the Insurgency viewer's copy of the same cell has no `threshold` key. Its first case fails at the base (§4.2 form on `src/server/modes/scp.py`).
3. **The recording.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py -k scp` fails at your head only because of the new key. The scratch diff from step 3 shows nothing else. List `tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]` as changed on purpose.
4. Both of these print nothing: `git grep -n "ultra_ai/scp\|scp_codex_player" -- ':!docs/draft-door'` and `git grep -n "_serialize_scp_state" -- frontend/src`. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
5. `cd frontend && npx tsc --noEmit && npx vitest run && npm run build` exits 0. The whole client suite passes.
6. `python3 -c "import src.server.main"` exits 0.
7. suite_diff: the only new ids come from `tests/test_scp_client_fields.py`, and the only changed id is the `[scp]` recording.

## What must not change

- The SCP payload, except the one new key. The Insurgency viewer never gets the `threshold` of a face-down anomaly.
- What the server accepts and refuses, and every rule. No engine file changes in this unit.
- Every other game's page, and the Draft page.
- `SCPBoard.tsx` renders exactly as before. Only its comment changes.
- The words at rest (PLAN §3.2). The refusal line is empty at rest. The only characters this unit adds at rest are the `/threshold` digits.

## Recordings

The new `threshold` key changes `tests/fixtures/client_state/scp.json.gz` on purpose. Record into your scratch folder (`python3 -m tests.server.snapshot_recorder scp --out <file>`) before and after the server edit. Check that every difference is the new key, name it with its cause in your report, and list the recording test id as changed on purpose. Never run `--write`, and never commit a fixture. The wave's integration re-records each changed mode once, on the merged head (PLAN §4.2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. This unit needs `prompts`, `src`, `tests`, `frontend/src` and `scripts`, all in that list.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff.
  - Start no tournament, no ladder and no long-lived process (no dev server).
  - A test that could start the Ultra launcher patches `_spawn_ultra_subprocess` first.
  - A Vite or vitest run through the coordinator's linked `node_modules` sets Vite's `cacheDir` to a folder in your scratch, so nothing is written to `hd-bots/frontend/node_modules/.vite` (PLAN §4.2 "Machine").
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs with PLAN §4.2's form:
  1. Reverse only your source change: `git diff <base>..HEAD -- <source files> | git apply -R`.
  2. Run the test.
  3. Restore with `git checkout -- <those files>`.

  `PYTHONPATH=<hd-bots>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a path or a name.** First grep for the path, its basename and the names it defines, in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **suite_diff** (PLAN §2.1). The run's prompt gives you the wave base's `base.xml` and `base_direct.txt`.
  1. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, outside the repository.
  2. Run `python3 scripts/safety/suite_diff.py base.xml after.xml --deleted <test files you deleted> --direct base_direct.txt after_direct.txt`.
  3. Rerun each differing test id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output.
- The base failure of each new test: the command and its failing lines.
- The recording diff: what changed, in which snapshots and for which viewer.
- Every test id added, deleted or changed in outcome, each with its reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, with the owning unit if you know it. For example: the header never reads "OPPONENT'S TURN" (SCP-4, SCP-5).
