# DC-2a: Unreferenced definitions in the real MTG sets

Wave 1. Depends on nothing. Later units that need it: MTG-4 and MTG-6 (they wire the cards that stay). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the module-level functions and classes in the 15 real MTG set modules that nothing names, among them the 80 old `_execute` resolvers replaced in the Phase 5b migration, with the suite unchanged.

## Read first

- `dead-code.md §C` (method, the 80 old resolvers such as `foundations.py:3651 _negate_execute` beside `negate_resolve` at `:3682`), "Order of deletion" item 2, "Limits of this census" (names built at run time look unreferenced).
- `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/deadsyms.py` and `deadsyms.json` (593 entries; 458 under `src/cards`).

## Files you own

The 15 set modules: `src/cards/{aetherdrift,avatar_tla,bloomburrow,duskmourn,edge_of_eternities,final_fantasy,foundations,lorwyn_eclipsed,lost_caverns_ixalan,murders_karlov_manor,outlaws_thunder_junction,spider_man,tarkir_dragonstorm,the_big_score,wilds_of_eldraine}.py`.

## Do not touch

`src/cards/custom/**` (DC-2b), `src/cards/{interceptor_helpers,ability_bundles,card_factories,text_render,set_registry,test_cards,__init__}.py`, every other directory. Do not fix a card, change a card's text or wire a stub; only delete what nothing names.

## Change

1. Re-run `deadsyms.py` at your base (the census was taken at `c86569bdf`); take its `unreferenced` entries in these 15 files.
2. Before deleting each, grep its name once more across `src`, `tests`, `scripts`, `frontend/src`, `prompts`, `.claude`, `.codex`, `data`, including string uses (`getattr`, registries by name, `globals()`).
3. Delete, one commit per set file. A definition whose deletion breaks an import or a test is restored and listed.

## Proof

- `python -c "import src.cards"` and `python -c "import src.server.main"` after each commit.
- suite_diff at your head: zero differences.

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
- Per set file: definitions and lines deleted; any definition kept after all, with the reason.
