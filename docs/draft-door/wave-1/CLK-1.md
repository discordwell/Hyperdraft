# CLK-1: Clankers client: honest states

Wave 1. Depends on nothing. Later units that need it: CLK-8, CLK-9. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

The Clankers board never shows a fake match, reaches an end screen when the game ends, shows the server's numbers once, has a pass in every phase, shows the server's refusal, and its rules sheet says only what is true.

## Read first

- `clankers.md §7` units 1-2, §5 item 1 (the mock fixture); `clankers.play.md` (no game reaches an end screen; a game link in a fresh browser shows a fake board; Combat with no eligible attacker has no button; bonuses counted twice).
- `frontend/src/hooks/useClankersGame.ts` (697 lines; `projectClankersState`), its test, `frontend/src/games/clankers.tsx` (2,420 lines; `ClankersBoardInner`), `frontend/src/data/rulesSheets/clankers.md`.

## Files you own

`frontend/src/hooks/useClankersGame.ts`, `frontend/src/hooks/useClankersGame.test.ts`, `frontend/src/games/clankers.tsx`, `frontend/src/data/rulesSheets/clankers.md`, and new vitest files beside them.

## Do not touch

`src/**` (the server and engine are CLK-2's and later), `frontend/src/types/game.ts` (SRV-1), other games' files, the Clankers art.

## Change

1. Delete the mock fixture and its dispatch; with no match, show an empty state with a way back to the Draft page.
2. Read `is_game_over` and `winner` from the top-level state and show the end overlay.
3. Show power and integrity as the server sends them (no client bonus on top); the HP maximum; the structure cost; the Core's passive.
4. A pass button in every phase, Combat with no eligible attacker included; drop the client-only rule that a damaged chassis cannot attack.
5. A refused action shows the server's message on the board.
6. Rewrite the rules sheet to what the engine does now (read the engine; write the result, not the history).

## Proof

- vitest on `projectClankersState` and `ClankersBoardInner`: the game-over overlay renders from a game-over state; power and integrity equal the server's numbers in a fixture with bonuses; Combat with no eligible attacker shows pass; a refused action shows its reason; with no match the empty state renders, not a board.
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
- Each rules-sheet sentence and the code line it rests on.
