# HS-2: Hearthstone: hero power, end overlay, header turn, Mirror Image Taunt

Wave 1. Depends on nothing. Later units that need it: HS-5. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Fix four Hearthstone breaks a player meets: the hero power always errors, the end overlay traps the player, the header shows no turn, and Mirror Image's tokens have no Taunt.

## Read first

- `hearthstone.md §6`, `hearthstone.play.md` (hero power error, the trapped Victory and Defeat overlay).
- `frontend/src/components/game/HSHeroPortrait.tsx:140` (`onClick={onHeroPowerClick}` passes the click event; `HSGameBoard.tsx:561` wires it to `onHeroPower`), `frontend/src/hooks/useHSGame.ts:84-87` (`useHeroPower(targetId)` sends it as a target), `frontend/src/pages/HSGameView.tsx:131` (reads `turn`, which does not exist; the field is `turn_number`), the Victory and Defeat overlay in `HSGameBoard.tsx` or `HSGameView.tsx`.
- `src/cards/hearthstone/mage.py` (Mirror Image's tokens carry `'keywords': {'taunt'}`), `src/engine/pipeline/handlers/zone.py:36-37`, `:125`, `:167` (token payload: `abilities` is read; `keywords` should become keyword abilities).

## Files you own

`frontend/src/components/game/HSHeroPortrait.tsx`, `frontend/src/components/game/HSGameBoard.tsx`, `frontend/src/hooks/useHSGame.ts`, `frontend/src/pages/HSGameView.tsx`, `src/engine/pipeline/handlers/zone.py`; new tests `frontend/src/hooks/useHSGame.test.ts` (or next to the component) and `tests/test_hs_token_keywords.py`.

## Do not touch

`src/cards/hearthstone/**` (HS-1), every other pipeline handler, `src/server/**`, other games' frontend files. If the token fix needs a card file, stop and report it.

## Change

1. The hero-power button calls `useHeroPower()` with no event; a targeted hero power keeps its own target flow.
2. Victory and Defeat get "Rematch" and "Back to Draft" buttons, and Escape closes the overlay to the Draft page; nothing behind it stays clickable.
3. The header reads `turn_number`.
4. A token created with `keywords` in its payload gets those keyword abilities (as `abilities=[{'keyword': ...}]`), so Mirror Image's 0/2s have Taunt. Check that no other game's token path changes meaning (grep `CREATE_TOKEN` payloads that pass `keywords`).

## Proof

- vitest: clicking the hero power sends a request whose body holds no DOM event and no `targets` for an untargeted power (fails at the base).
- vitest: the end overlay shows both buttons and closes on Escape.
- Engine regression test: after Mirror Image, both tokens have Taunt and an enemy attack declared at the Mage hero is refused while they stand (fails at the base).
- `cd frontend && npx vitest run <the new tests>` and `npm run build`; `pytest -q tests/test_hs_token_keywords.py tests/test_hearthstone*.py`.
- suite_diff: zero differences beyond the new tests, plus any token test whose outcome changes, named with the reason.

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
