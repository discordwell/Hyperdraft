# FE-0: Draft page by registry

Wave 1. Depends on nothing. Later units that need it: every game's intro and wiki unit (they fill `frontend/src/draft/<game>.ts`), MTG-13 (the duel buttons). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

One config file per game for the Draft page, a `?` key and a visible Rules button that open the selected game's rules, a Regular and Hard selector, and no false copy on the Draft page or the front door.

## Read first

- PLAN §3.3 item 7, §3.4 (last bullet), §6 ask 2; `cats.play.md` and `minecraft.play.md:20`, `:68` (the Draft-page `?` shows Magic's sheet), `mtg.play.md` break 14 (the fake "Live now" match), `pokemon.md` break 11 (no Mewtwo in the pool).
- `frontend/src/pages/Home.tsx` (1,393 lines): `DIFFICULTIES` `:56`, the Ultra branches `:157-160`, `:701`, `:908`, the duel handlers `:223-300` and their button `:1064`, "No metas, no tutorial" `:448`, the hard-coded live pill `:529-565` (`HD-8F4A`), the Pokémon blurb `:881`. `frontend/src/pages/FrontDoor.tsx:8`, `:143`. `frontend/src/components/brand/modes.ts:56`, `:83`, `:92`; `frontend/src/components/lab/engineMeta.ts:34`, `:86`; `components/lab/RulesSheet.tsx`; `hooks/useQuestionMark.ts`.

## Files you own

- `frontend/src/pages/Home.tsx`, `frontend/src/pages/FrontDoor.tsx`, `frontend/src/components/brand/modes.ts`, `frontend/src/components/lab/RulesSheet.tsx`, `frontend/src/components/lab/engineMeta.ts`, `frontend/src/hooks/useQuestionMark.ts`.
- New: `frontend/src/draft/{index,mtg,hearthstone,pokemon,yugioh,cats,clankers,depths,finance,minecraft,scp}.ts` and their vitest files.

## Do not touch

`frontend/src/types/game.ts` (SRV-1; keep the `AIDifficulty` type as it is), the rules-sheet markdown in `frontend/src/data/rulesSheets/` (PKM-1, CLK-1 and MC-0 rewrite three of them), every game board, hook and view, `WatchLive.tsx` and the spectator, `src/**`.

## Change

1. Each game's Draft config moves to `frontend/src/draft/<game>.ts`: blurb, deck source, difficulty list, Watch-bot flag, Customize panel, rules-sheet key. `Home.tsx` renders from `draft/index.ts`; no per-game `gameMode === '<game>'` branch is left in it beyond the registry lookup.
2. `?` and a visible, clickable Rules button open the selected game's sheet.
3. The difficulty selector shows "Regular" and "Hard", sending today's `medium` and `hard`. Easy and Ultra leave the selector, and with them the Ultra agent picker tied to it (ask 2).
4. The LLM-duel, Ultra-mirror and Claude-against-Ultra buttons and their handlers move unchanged into `draft/mtg.ts`'s config (they start MTG bot games). MTG-13 decides them later. The Watch page and the spectator are not touched.
5. False copy, each checked against the code before it is rewritten, written as what is true now: "Charizard ex vs Mewtwo VMAX"; "Twelve real Standard sets" and "12 real Standard sets" (count the sets the MTG Draft list really loads); "Chain links" (there is no chain); "raid the End"; the deck counts; "No metas, no tutorial" (`Home.tsx:448`, `FrontDoor.tsx:143` and its doc comment) becomes a short line that points at the Rules button; the hard-coded "Live now · HD-8F4A" pill (`Home.tsx:529-565`) is removed.
6. SCP's human deck list shows the Foundation decks only, labelled "Foundation", until SCP-8 lets a human play the Insurgency.

## Proof

- vitest, one case per game: with that game selected, `?` and the Rules button open that game's sheet.
- vitest: the selector offers exactly Regular and Hard and sends `medium` and `hard`; none of the false strings above renders on the Draft page or the front door; SCP lists only Foundation decks; the live pill is gone.
- `cd frontend && npx vitest run <new and touched test files>` and `npm run build`.
- Python suite untouched: state that no file outside `frontend/` changed (suite_diff not needed).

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
- Each false string: where it was, what it says now, and the code fact behind the new words.
