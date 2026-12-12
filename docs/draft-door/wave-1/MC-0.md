# MC-0: Minecraft client: end screen, Menu, one-click placement, Worker list, rules sheet

Wave 1. Depends on nothing. Later units that need it: MC-3, MC-13. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

A Minecraft game that ends shows an end screen, Menu asks before leaving a match, a grid card places on one click, a tapped Worker is not offered, and the rules sheet describes this game.

## Read first

- `minecraft.play.md` table rows 1 and 3 (wins with no end screen), `:28` (placing takes two clicks), `:68` (the rules sheet is for another game), `:69` (Menu leaves without asking), `:92` (the tapped Worker "mined" with a success answer).
- `frontend/src/pages/MCGameView.tsx` (187 lines), `frontend/src/components/game/MCGameBoard.tsx` (836) and `MCGameBoard.test.tsx`, `frontend/src/hooks/useMinecraftGame.ts`, `frontend/src/data/rulesSheets/minecraft.md`; the server's `is_game_over` and `winner` fields (read `src/server/models.py`, do not edit).

## Files you own

`frontend/src/pages/MCGameView.tsx`, `frontend/src/components/game/MCGameBoard.tsx`, `frontend/src/components/game/MCGameBoard.test.tsx`, `frontend/src/hooks/useMinecraftGame.ts`, `frontend/src/data/rulesSheets/minecraft.md`, and new vitest files beside them.

## Do not touch

`src/**` (the server's refusal is MC-3's), `frontend/src/types/game.ts` (SRV-1), `MCMulliganModal.tsx`, other games' files.

## Change

1. An end screen from `is_game_over` and `winner`: who won, "Rematch", "Back to Draft", Escape.
2. Menu asks before leaving a live match.
3. A grid card places on the first click on a legal empty cell.
4. The Worker list offers only untapped Workers that can act.
5. Rewrite the rules sheet to this game, read from the engine (avatar, biomes, cells, Workers, Beds, how a game is won and lost, oil counters); say only what is true now.

## Proof

- vitest: the end screen renders from a game-over fixture; Menu shows a confirm in a live match; one click places a grid card; a tapped Worker is not in the list.
- `cd frontend && npx vitest run <touched tests>` and `npm run build`.
- No Python file changed: say so.

## Rules every wave-1 unit follows

- **Base.** The wave-1 base commit the coordinator names (origin/main when wave 1 is dispatched). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-1 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof. No tournament, no ladder, no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path.** First grep for the path and its basename in `.claude/`, `.codex/` (read tracked files with `git show HEAD:<path>` if the sparse checkout hides them), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/` and `frontend/src/`. A hit outside the files you own stops that deletion; report it.
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base. If you have none, make them at your base before your first edit, with the two commands at the top of `suite_diff.py`. At your head, run the same into `after.xml` and `after_direct.txt`, then `python <suite_diff.py> base.xml after.xml --deleted <test files you deleted> --direct base_direct.txt after_direct.txt`. Use `scripts/safety/suite_diff.py` and `scripts/safety/direct_run_files.txt` if DC-1 has landed at your base, else `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/suite_diff.py` and `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/direct_run_files.txt`. Rerun each differing test id twice at the base and twice at your head: one whose outcome changes between runs of one commit is flaky, is listed, and does not count. Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
- Each rules-sheet sentence and the engine line it rests on.
