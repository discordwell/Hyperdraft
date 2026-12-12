# MTG-2: MTG trample and menace

Wave 1. Depends on nothing. Later units that need it: MTG-5, MTG-10. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Trample assigns lethal damage to blockers first and the rest to the player, and a creature with menace cannot be blocked by one creature alone.

## Read first

- `mtg.md §7` unit 5 and its probe cases; `src/engine/combat.py` (damage assignment, block legality).

## Files you own

`src/engine/combat.py`; new `tests/test_mtg_combat_rules.py`.

## Do not touch

`src/engine/priority.py` (MTG-3), `src/engine/turn.py`, every card file, `src/ai/**`. Do not change first strike, deathtouch or lifelink beyond what trample's lethal-damage count needs (1 is lethal with deathtouch).

## Change

1. Trample: assign lethal damage to each blocker in order (1 with deathtouch, else toughness minus damage already marked), then the rest to the defending player or planeswalker.
2. Menace: a block of a menace attacker by exactly one creature is refused, with a reason.

## Proof

- Regression tests (each fails at the base): a 5/5 trampler blocked by a 1/1 deals 4 to the player; with deathtouch, a 5/5 trampler blocked by a 3/3 deals 4 to the player; a lone blocker on a menace attacker is refused; two blockers on it are allowed.
- `pytest -q tests/test_mtg_combat_rules.py` and the existing combat tests (`git grep -l "combat" tests/test_*.py | head`).
- suite_diff: zero differences beyond the new ids, plus any test that asserted the old wrong damage, named.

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
