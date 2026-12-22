# FE-3: Shared client breaks and dead parts wave 1 found

Wave 2, beside FE-2 (∥; the two share no file). Depends on nothing. Later units that need it: none directly; every game view gets the header's question, and the board units may pass `live={false}` where a view should leave without asking. Plan: `docs/draft-door/PLAN.md` §4.6, row FE-3. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and the dead code deleted. Wave 1 found two breaks in client code every game shares, and some dead parts and stale words, that no unit owned. This unit fixes them.

What a player sees when it is done:

- **The header asks before it leaves a live match.** Today "← Lab" and the HYPERDRAFT wordmark in every game's header (`GameViewLayout.tsx:82-89`, `:129-145`) leave at once, and in Finance and Depths "← Lab" also concedes the match without asking (`FinanceGameView.tsx:150` and `DepthsGameView.tsx:136` pass `onExit={handleConcede}`; `GameViewLayout.tsx:61-64` calls it, then navigates). After: both ask "Leave the match?" with Leave and Stay, the words Minecraft's Menu uses since MC-0. Stay keeps the match; Leave does what the button did before.
- **A browser that blocks storage can start a match and rematch.** Today `gameStore.setConnection` (`gameStore.ts:158-161`) calls `saveConnection` (`:133-139`), which writes `localStorage` with no `try`/`catch`; where storage is blocked it throws, and no match starts from the Draft page, and Rematch fails (HS-2, MC-0). `clearSavedConnection` (`:141-144`, called by `clearGame` at `:175-176`) has the same fault. After: both calls catch the error and the store still updates.
- **Less dead code and fewer false words.** `GameModeTile.tsx` and the `blurb` field of `GameModeMeta` go (nothing renders them since FE-0), with what only they used; three web fonts that only the deleted `.phx-*` rules used stop loading; the stale comments in `Timeline.tsx` and `usePendingChoice.ts` say what is true; `docs/design/brand.md:60` stops approving "No metas, no tutorial — figure it out." (PLAN §6 ask 11, default).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`; `docs/design/brand.md` (the copy guardrails at `:55-60`).
- PLAN §3.1, the fourth shared break under the table ("A browser that blocks storage cannot start a match, and the header leaves a live match without asking"); §4.3, the rows naming FE-3; §4.6 row FE-3; §4.8, the rows naming FE-3; §6 ask 11.
- Wave-1 reports: `MC-0.md` item 4 (the "Leave the match?" dialog) and "Not done" (the header's two exits), "Breaks met" (`saveConnection`); `HS-2.md`, "Breaks for others" (`saveConnection`); `FE-0.md`, "Not done" (`GameModeTile`, `modes.ts`'s `blurb`) and "Breaks met" (`Timeline.tsx:4`, `brand.md:60`); `PKM-1.md`, "Breaks met" (`usePendingChoice.ts`'s header); `MTG-1.md` (the deleted `PhyrexianCardFrame` and `.phx-*` rules); `INTEGRATION.md`, "FE-1 and shared client" and the closing's MTG-1 breaks (`index.html`).
- The code: `frontend/src/components/brand/GameViewLayout.tsx` whole and its test; `frontend/src/pages/MCGameView.tsx:129`, `:284-293` (the dialog to copy); `frontend/src/stores/gameStore.ts:110-182`; `frontend/src/components/brand/{GameModeTile.tsx,modes.ts,index.ts,Monogram.tsx}`; `frontend/src/index.css:270-319`; `frontend/src/components/lab/Timeline.tsx:1-25`; `frontend/src/hooks/usePendingChoice.ts:1-15`; `frontend/index.html`.

## Files you own

- `frontend/src/components/brand/GameViewLayout.tsx` and `GameViewLayout.test.tsx`
- `frontend/src/components/brand/GameModeTile.tsx` (deleted) and `frontend/src/components/brand/modes.ts` (the `blurb` field and its values)
- `frontend/src/components/brand/index.ts` (the `GameModeTile` export, and the `Monogram` export if step 3 deletes it) and `frontend/src/components/brand/Monogram.tsx` (deleted if step 3 finds no other user). The plan's row does not name these two; no wave-2 unit owns them, and the deletion does not compile without the first.
- `frontend/src/index.css`: only the `.brand-tile` rules, their `brand-tile-sweep` keyframes and their comment (`:270-319`), and only if step 3 finds no other user. The plan's row does not name this file; no wave-2 unit owns it.
- `frontend/src/stores/gameStore.ts`: the two storage functions only (`saveConnection`, `clearSavedConnection`), and a new `frontend/src/stores/gameStore.test.ts`
- `frontend/src/components/lab/Timeline.tsx` (the header comment only)
- `frontend/src/hooks/usePendingChoice.ts` (the header comment only)
- `frontend/index.html` (the font link and the comment above it)
- `docs/design/brand.md` (line 60 only)

## Do not touch

- Every game view that renders `GameViewLayout` (`HSGameView`, `FinanceGameView`, `GameView`, `MCGameView`, `DepthsGameView`, `YGOGameView`, `PKMGameView`): the game tracks own them. They keep working unchanged; the header asks by default.
- The rest of `gameStore.ts`: MTG-7 owns it in wave 4. `loadSavedConnection` (`:112-131`) already catches its errors; leave it.
- `frontend/src/components/lab/RulesSheet.tsx` (FE-2 this wave), `engineMeta.ts`, `EnginePicker.tsx` and the rest of `components/lab/`. ⌘E opening the deckbuilder is left as is (PLAN §7).
- Other storage calls outside your files, such as `useFinanceSounds.ts:46` and `EnginePicker.tsx:48`: list any that can throw where storage is blocked, for their owners.
- `frontend/tailwind.config.js` (its `shadow-brand-tile` and the `Fraunces` families): list what step 3 finds unused; do not edit.
- `src/**`: no Python changes.

## Change

Commit each item on its own.

### 1. The header asks before it leaves a live match

1. Add an optional prop `live?: boolean` to `GameViewLayout`, defaulting to `true` when `matchId` is given and `false` otherwise. The views do not change: each passes `matchId`, so each asks.
2. When `live` is true, the "← Lab" button (`:129-145`) and the HYPERDRAFT wordmark (`:82-89`) open a dialog instead of leaving: `role="alertdialog"`, "Leave the match?", with Leave and Stay (the words of `MCGameView.tsx:288-291`). Leave does what each did before: the button calls `onExit` if given, then goes to the Draft page (`DRAFT`); the wordmark goes to the front door (`DOOR`). Stay, Escape and a click outside close the dialog and nothing else happens: no `onExit`, no navigation. Focus starts on Stay.
3. When `live` is false, both leave at once, as today.
4. The dialog sits above the board and below the end screens (they are z-[70]; the header strip is z-30), so a finished game's end screen still covers it.

Tests, added to `GameViewLayout.test.tsx` (render inside a `MemoryRouter` with a route that shows the location):

- with a `matchId`, "← Lab" opens the dialog, and Stay leaves the location and the board in place and does not call `onExit`;
- Leave calls `onExit` once and goes to `/draft`;
- the wordmark asks too, and Leave goes to `/`;
- Escape closes the dialog and stays;
- with `live={false}`, "← Lab" goes to `/draft` at once.

Show the first, third and fourth failing at the base (PLAN §4.2's method: reverse only `GameViewLayout.tsx`, run, restore). The five existing tests stay green.

### 2. Storage that throws does not stop a match

1. Wrap `saveConnection` and `clearSavedConnection` in `try`/`catch`, around the access to `window.localStorage` as well as the call: in some browsers, reading the property itself throws when storage is blocked.
2. Swallow the error. The store's own state is the source of truth for the page; the saved connection only restores a match after a reload.

Test, `frontend/src/stores/gameStore.test.ts`: with `localStorage.setItem` and `removeItem` throwing (`vi.spyOn(Storage.prototype, ...)`), `setConnection('m1', 'p1')` sets `matchId` and `playerId`, and `clearGame()` clears them; and the same with the `window.localStorage` getter throwing (`Object.defineProperty` on `window`, restored after). Show it failing at the base.

### 3. `GameModeTile` and `GameModeMeta.blurb`

1. Grep first (rule under "Rules"): `GameModeTile`, `GameModeTileProps`, `.blurb`, `blurb:`, `Monogram`, `brand-tile`, `brand-tile-sweep`, `shadow-brand-tile`. At `2ecfae5aa`, outside `docs/`: `GameModeTile` is named only in its own file, `components/brand/index.ts:6` and the comments at `index.css:270` and `Monogram.tsx:4`; `GameModeMeta.blurb` is read only by `GameModeTile.tsx:64` (the Draft page's blurb is `blurb` in `frontend/src/draft/<game>.ts`, a different field, which stays, as do `WatchLive.tsx`'s own `blurb` and `deck_blurb`); `Monogram` is used only by `GameModeTile.tsx:15`, `:61` and exported at `index.ts:5`; `.brand-tile` is used only by `GameModeTile.tsx:44`.
2. Delete `GameModeTile.tsx` and its export (`index.ts:6`); delete the `blurb` field (`modes.ts:29-30`) and its ten values.
3. If your grep confirms it, delete `Monogram.tsx` and its export (`index.ts:5`), and the `.brand-tile` rules, the `brand-tile-sweep` keyframes and their comment in `index.css` (`:270-319`). Anything you keep, say why.

### 4. Three fonts

`frontend/index.html` loads VT323, Crimson Text and UnifrakturCook in one Google Fonts link. Only the `.phx-*` rules used them, and MTG-1 deleted those. Grep each family name in `frontend/src`, `frontend/index.html` and `frontend/tailwind.config.js`; at `2ecfae5aa` the only hits are the link itself. Remove the three families from the link, and fix the comment above it, which still names "Phyrexian frame demos". Leave the other families: list any your grep finds unused.

### 5. Stale comments

- `Timeline.tsx:2-8` says the scrubber has three jobs, the first being the lobby ticker ("currently at turn 4 of HD-8F4A"), which FE-0 removed. Say it has two: the in-board rail and the replay scrubber. The `HD-8F4A` in the diagram is an example match id and can stay.
- `usePendingChoice.ts:9` lists "SCP, HS, PKM, YGO, Finance, MC" as users. Today the users are the Hearthstone, Yu-Gi-Oh!, Finance and Minecraft views (`grep -rn "usePendingChoice" frontend/src`); write that list.

### 6. `brand.md:60`

PLAN §6 ask 11, default: strike "No metas, no tutorial — figure it out." from the approved line and keep "Pull one off the shelf." and "First-time play, on demand." The game now has an introduction per game (PLAN §3.4), and FE-0 removed the line from the Draft page and the front door. Change nothing else in the file.

## Proofs

1. **Each regression test fails at the base and passes at your head**: steps 1 and 2, both runs pasted. Run vitest with a cache directory outside the coordinator's `node_modules` (PLAN §4.2 "Machine"); link `frontend/node_modules` to hd-bots' packages and do not commit the link. A guess, not yet tried here: a config in your scratch folder that imports `frontend/vitest.config.ts` and adds `cacheDir: '<scratch>/vite-cache'`, run from `frontend/` with `npx vitest run --config <that file> <files>`.
2. **The views that render the header still pass**: `npx vitest run --config <cache config> src/components/brand src/stores src/pages/HSGameView.test.tsx src/pages/MCGameView.test.tsx src/pages/PKMGameView.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`. A view test that clicks "← Lab" and now meets the dialog is a test of a file you do not own: report it, with the line, for the coordinator; do not edit it.
3. **Nothing deleted has a caller**: each grep of step 3 and step 4 at your head, pasted. The only hits allowed are `docs/` and the Draft configs' own `blurb`.
4. **Types and build**: `cd frontend && npx tsc --noEmit` exits 0; `npm run build` exits 0.
5. **The whole client suite, once at the end**: every file passes.
6. **Python untouched**: `git diff --name-only <base>..HEAD | grep -v '^frontend/'` prints only `docs/design/brand.md` and your report. suite_diff is not needed.

## What must not change

- What every header shows and does when `live` is false, and what Leave does.
- The store's behavior where storage works: the saved connection is written and cleared as today.
- Every view and every game's play.

## Recordings

No server code changes, so no recording changes.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim. Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Start no dev server, no tournament and no long-lived process. Vite and vitest write their cache outside the coordinator's `node_modules`.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src frontend/index.html frontend/tailwind.config.js tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for steps 1 and 2.
- Each deletion: what went, the grep that shows no caller, and anything kept and why.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each: a view test that the header's question breaks, a storage call outside your files that can throw, a font or style found unused.
