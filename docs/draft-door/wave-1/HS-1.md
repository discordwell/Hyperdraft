# HS-1: Dead Hearthstone code and one definition per card

Wave 1. Depends on nothing. Later units that need it: HS-3. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the Hearthstone scripts and engine stubs nothing runs, and make every Hearthstone card name resolve to one definition, so the decks stop picking whichever duplicate a star import loaded last.

## Read first

- `hearthstone.md §5` table rows 1-8, §7 units 1-2; PLAN §2.6 (why `scripts/play/play_hearthstone.py` stays).
- `src/engine/hearthstone_combat.py:27-32` (`HearthstoneAttack`), `:56-58` (`get_attack_decision`), `:444-463` (MTG no-op methods); `src/engine/hearthstone_turn.py:666-678` (no-op phase overrides); `src/engine/hearthstone_mana.py:108-135` (`add_temporary_crystal`, `refill_crystals`, `add_empty_crystal`, the last called only from `tests/hearthstone/unhappy/test_hs_unhappy61.py:654`, `:666`); the 12 duplicates in `src/cards/hearthstone/basic.py` and `classic.py` (Fiery War Axe and Arcanite Reaper also in `warrior.py`), and `decks.py:13-23`'s star imports.

## Files you own

- Deleted: `scripts/play/meta_tournament.py`, `scripts/stress/stress_test_hearthstone.py`, `scripts/stress/stress_test_stormrift.py`.
- Edited: `src/engine/hearthstone_combat.py`, `src/engine/hearthstone_turn.py`, `src/engine/hearthstone_mana.py` (the dead parts above only), `tests/hearthstone/unhappy/test_hs_unhappy61.py` (the two `add_empty_crystal` uses), `src/cards/hearthstone/{basic,classic,warrior,decks}.py`.
- New: `tests/test_hearthstone_one_definition.py`.

## Do not touch

`scripts/play/play_hearthstone.py` (the only Hearthstone harness `/ultra-loop` and `/ng-plus` find; it goes in HS-13), `scripts/smoke_hs_secret_fix.py` (DC-1), the HS frontend and `src/engine/pipeline/**` (HS-2), `src/ai/hearthstone_adapter.py`, `hearthstone_legal_actions.py`, every other card file. Do not fix the cost functions or the play paths (HS-4, HS-6).

## Change

1. Delete the three scripts and the dead engine parts.
2. For each duplicated name keep the definition the decks should use (the one with the correct text and stats; Fiery War Axe in `basic.py` has empty text), delete the other, and point every import at the survivor.
3. Replace `test_hs_unhappy61.py`'s `add_empty_crystal` setup with a direct state write the test still means, or delete those two tests by id with the reason.

## Proof

- New test: every Hearthstone card name is defined once across `src/cards/hearthstone/`, and each deck in `decks.py` resolves to the same card names, in the same counts, as at the base (record the base lists in the test).
- `python -c "import src.cards.hearthstone"`.
- `pytest -q tests/test_hearthstone*.py tests/hearthstone/unhappy/test_hs_unhappy61.py`.
- suite_diff: zero differences beyond the new test, any `test_hs_unhappy61` ids you list, and any test whose outcome changes because a deck now gets the right definition, each named.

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
- For each duplicated name, which definition survived, why, and whether the decks' resolved text or stats changed (old and new).
