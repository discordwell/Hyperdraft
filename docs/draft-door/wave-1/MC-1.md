# MC-1: Minecraft: shared-card mutation and end-of-turn expiry

Wave 1. Depends on nothing. Later units that need it: MC-2. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

A Minecraft card played in one game never changes the same card in another game, and effects that last until end of turn end at end of turn.

## Read first

- `minecraft.md §7` units 2-3, §5 on the mutated definitions; `minecraft.play.md` (pumps that never wear off).
- `src/engine/minecraft.py:610` (`mc_keywords_of`) and the weapon attack read; `src/cards/minecraft/alpha.py` (Enchanting Table, Iron Sword), `horror.py:261`, `:274`, `:605` (The Mimicer, Skinwalker, Fog Roll), `phyrexia.py:655` (Inkmoth Surge), Bloodmoon Ritual; `src/engine/minecraft_turn.py` (turn end), and the base turn manager's end-of-turn cleanup.

## Files you own

`src/engine/minecraft.py`, `src/engine/minecraft_turn.py`, `src/cards/minecraft/alpha.py`, `src/cards/minecraft/phyrexia.py`, `src/cards/minecraft/horror.py`; new `tests/test_minecraft_regressions.py`.

## Do not touch

`src/server/modes/mc.py` and `src/engine/mode_adapter.py` (SRV-1 this wave, MC-3 later), `src/cards/minecraft/synergies.py`, the other Minecraft card files, the frontend (MC-0). No other rule change.

## Change

1. Enchanting Table's +1 and the keyword grants of Fog Roll, Bloodmoon Ritual, Inkmoth Surge, Skinwalker and The Mimicer write to the object's state, never to the card definition. `mc_keywords_of` and the weapon attack read the card's printed values plus the object's.
2. The Minecraft turn end clears `end_of_turn` power and toughness changes, temporary abilities and interceptors (reuse the base cleanup, without clearing damage).

## Proof

- Regression tests (each fails at the base): Enchanting Table played in game A leaves game B's Iron Sword dealing 4 and `MINECRAFT_CARDS["Iron Sword"].mc_attack == 4`; Fog Roll's keyword in game A is absent in game B; Elder Guardian's and Blaze's pumps are gone on the next turn.
- `pytest -q tests/test_minecraft*.py`.
- suite_diff: zero differences beyond the new ids, plus any test that relied on the mutation, named.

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
