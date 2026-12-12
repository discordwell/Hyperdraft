# PKM-1: Dead Pokémon UI and false words

Wave 1. Depends on nothing. Later units that need it: PKM-7. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Remove the Pokémon UI that never shows, make the end of a game say what really happened and let the player leave it, show the turn, load a second match in the same tab, and make the rules sheet's Prize line true.

## Read first

- `pokemon.md` break 11 (the four false strings), U1; `pokemon.play.md` (the game-over box traps the player; a second match in the same tab shows an empty board).
- `frontend/src/components/game/PKMGameBoard.tsx:939-942` (always "You collected all your prize cards!"), `frontend/src/pages/PKMGameView.tsx:151` (reads `gameState.turn`), `PKMSetupOverlay.tsx` and the `isSetupChoice` branch, the two modals that render the same pending choice (`PKMGameView.tsx:317-327` renders the shared `ChoiceModal`, `PKMGameBoard.tsx:896-910` renders `PKMChoiceModal`; `pokemon.md` section 5 item 4), `frontend/src/hooks/usePokemonGame.ts`, `frontend/src/data/rulesSheets/pokemon.md`.

## Files you own

`frontend/src/components/game/PKM*.tsx`, `frontend/src/pages/PKMGameView.tsx`, `frontend/src/hooks/usePokemonGame.ts`, `frontend/src/data/rulesSheets/pokemon.md`, and their vitest files.

## Do not touch

`frontend/src/pages/Home.tsx` (the Mewtwo blurb is FE-0's), `frontend/src/types/game.ts` and every `src/` file (SRV-1 owns the server's client state this wave). If a cause cannot be derived from what the client already receives, say so in the report; do not add a server field.

## Change

1. Delete `PKMSetupOverlay` and the `isSetupChoice` branch. Remove the shared `ChoiceModal` render from `PKMGameView.tsx:317-327` and keep `PKMChoiceModal`; the shared `components/actions/ChoiceModal.tsx` file stays (MTG uses it).
2. The game-over text names the real cause, derived from the final state the client already has: the winner took their last Prize; the loser could not draw (their deck is empty); the loser has no Pokémon in play. When none can be told, it says only who won.
3. The end box gets "Rematch", "Back to Draft" and Escape.
4. The header reads the turn field the server sends (`turn_number`).
5. A new match id resets the store, so a second match in the same tab shows its own board.
6. The rules sheet says a KO of a Pokémon ex takes 2 Prizes and other KOs take 1 (check the engine's numbers first).

## Proof

- vitest: each cause renders from a fixture end state; the end box has both buttons and closes on Escape; the header shows the turn; a store test that a new match id clears the old state (fails at the base).
- `cd frontend && npx vitest run <touched tests>` and `npm run build`.
- No Python file changed: say so (suite_diff not needed).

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
