# MTG-3: MTG: hand-zone abilities, flash, required targets, Floodfarm Verge

Wave 1. Depends on nothing. Later units that need it: MTG-5. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

The legal-action list offers only what the rules allow: no battlefield ability from a card in hand, instants and flash cards at instant speed, no spell with a required target when there is none, and no conditional mana ability whose condition fails.

## Read first

- `mtg.md §7` units 4, 6 and 7; `mtg.play.md` break 13 (Floodfarm Verge offers {U} with no Plains or Island).
- `src/engine/priority.py:1557-1564` (hand-zone abilities), its `_can_cast` (flash), the target check at cast, and where it offers mana abilities; `src/cards/duskmourn.py:10403` (Floodfarm Verge, read only).

## Files you own

`src/engine/priority.py`; new `tests/test_mtg_priority_rules.py`.

## Do not touch

Every card file, `src/cards/duskmourn.py` included (DC-2a owns the real set files this wave); `src/engine/combat.py` (MTG-2); `src/engine/turn.py`; `src/server/**`. If a fix needs a card file, leave it, write the failing test as a strict xfail naming MTG-6, and report it.

## Change

1. Abilities offered from the hand come only from `setup_in_hand` (cycling and the like); a battlefield ability of a card in hand is not offered.
2. Flash and instants are castable whenever the caster has priority.
3. A spell with a required target is offered only when a legal target exists.
4. A mana ability whose text says "Activate only if …" is offered only when the condition holds (read it from the ability; do not special-case one card).

## Proof

- Regression tests (each fails at the base): Zhao and Demolition Field in hand offer nothing, a cycling card still offers Cycle; Aang's Iceberg is castable in the opponent's end step; No More Lies is not offered on an empty stack; Floodfarm Verge offers no {U} without a Plains or Island and offers it with one.
- `pytest -q tests/test_mtg_priority_rules.py` and the existing priority tests.
- suite_diff: zero differences beyond the new ids, plus any test that relied on the old offers, named.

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
