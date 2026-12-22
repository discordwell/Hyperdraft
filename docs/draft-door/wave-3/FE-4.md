# FE-4: Shared client breaks and dead parts wave 2 found

Wave 3, beside ENG-RNG (∥; the two share no file). Depends on FE-1 and FE-3 (both merged in wave 2). Later units that need it: every board unit that adopts the kit's `ActionLog` (CATS-8 first, W5), which can then mount the log before its state loads; MC-3 runs in this wave and drops the two template lines of `/new-game` that write the fields this unit deletes (neither unit's head needs the other's). Plan: `docs/draft-door/PLAN.md` §4.6, row FE-4. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, the dead code deleted, and what happens in a game made clear with far less text on screen. Wave 2 found a few breaks and dead parts in client code every game shares, and two faults in how the client's tests and `ci_quick.sh` run on this machine. No board unit owns these files, so this unit fixes them.

What a player sees when it is done:

- **`?` on a deckbuilder page opens that game's rules.** Today `?` on `/deckbuilder/pokemon` opens Magic's sheet (FE-2): `RulesSheet` is mounted outside `<Routes>` (`App.tsx:58`), so `useParams()` inside it is always empty.
- **Admin Training opens where the browser blocks storage.** Today its first render reads `localStorage` with no `try` (`AdminTraining.tsx:35`), so the page throws (FE-3).
- **The log shows what happened, not the whole game again.** The kit's `ActionLog` treats the first entries it receives as history. A board that mounts the log before its state loads no longer replays the whole game's log as new, line by line (FE-1). At rest the log shows at most its last 6 lines (PLAN §3.2 rule 7). No board uses the kit yet; CATS-8 (W5) is the first.

What a caller sees:

- **A client test can use `localStorage` without a shim of its own.** Under Node 25 with happy-dom 15, `window.localStorage` is Node's own object with no methods, so `getItem` throws (FE-1). `src/test/setup.ts` installs one working store for every test.
- **`ci_quick.sh` leaves the coordinator's Vite cache alone and runs vitest with a worker cap it accepts.** Today its frontend step (`scripts/ci_quick.sh:180-193`) runs `npm test` and `npm run build` with Vite's default cache, `frontend/node_modules/.vite`; from a worktree whose `node_modules` links to hd-bots' packages, that is hd-bots' cache (T2). And vitest 2.1.9 refuses `--maxWorkers` without `--minWorkers` (wave-2 closing).
- **Less dead code.** `ACCENT_CLASSES`, `GameModeMeta.accent` and `GameModeMeta.blurb` with their ten values each (nothing reads them since FE-3 deleted `GameModeTile`), the Tailwind theme entries no class uses, and a stale comment in `ReplayView.tsx`.

## Read first

- `CLAUDE.md`; `docs/design/brand.md:33` (the lab's paper, ink and sodium palette and its three faces, which the `brand` colors and the `sans`, `serif`, `display` and `mono` families in `tailwind.config.js` carry; they stay).
- PLAN §3.1, the shared breaks under the table (the last two bullets: storage, and `?` on a deckbuilder page); §3.2 rule 7 (a log line; at most 6 lines at rest; log words are not counted in the screen's 100 and 40); §3.3 item 2; §4.2 ("Machine", "A test that fails at the base", "New test files"); §4.3, the rows naming FE-4 (`components/lab/*` and `components/brand/*`, the kit, `AdminTraining`/`ReplayView`/`tailwind.config.js`/`setup.ts`, `ci_quick.sh`); §4.6 row FE-4; §4.9 items 5, 123, 126, 127, 128, 134, 136, 137 and 138.
- Wave-2 reports:
  - `wave-2/reports/FE-1.md`: "Design calls" (an own-seat entry flushes the replay; new entries are found by overlap, `appendedCount`; log lines are outside the screen budget), "How vitest's cache directory is set" (lines 93-103), and "Breaks and notes for other units" (lines 138-143).
  - `wave-2/reports/FE-2.md` line 171 (`?` on `/deckbuilder/<game>`; the suggested `matchPath`).
  - `wave-2/reports/FE-3.md`: the proofs' vitest method (line 44), "Kept" (why `GameModeMeta.blurb` stayed, line 163) and "Breaks for others" (lines 169-180: `AdminTraining`, `ACCENT_CLASSES`, `tailwind.config.js`, `ReplayView.tsx:820`).
  - `wave-2/reports/T2.md` lines 11, 200 and 205 (the frontend step, never run in T2; it writes into hd-bots' cache).
  - `wave-2/reports/INTEGRATION.md`: "The client" (lines 153-159) and the closing's "Final numbers" (`--maxWorkers=4 --minWorkers=1`; `hd-bots/frontend/node_modules/.vite` kept its mtimes).
- The code at `2851400b8`:
  - `frontend/src/components/lab/RulesSheet.tsx` whole (header `:1-19`, `ROUTE_SUFFIX_TO_ENGINE` and its comment `:106-124`, `resolveEngine` `:133-165`, `RulesSheet` `:350-371`) and `RulesSheet.test.tsx` whole; `frontend/src/App.tsx:55-95`.
  - `frontend/src/pages/AdminTraining.tsx:1-60`.
  - `frontend/src/components/draft/ActionLog.tsx` whole and `ActionLog.test.tsx` whole.
  - `frontend/src/test/setup.ts` (8 lines) and one of the per-file storage shims it makes unneeded, `frontend/src/pages/MCGameView.test.tsx:115-130`.
  - `frontend/src/components/brand/modes.ts` whole and `brand/index.ts`; `frontend/src/components/lab/engineMeta.ts:14-20` (`LabEngineMeta extends GameModeMeta`).
  - `frontend/tailwind.config.js` whole; `frontend/src/pages/ReplayView.tsx:818-824`.
  - `scripts/ci_quick.sh` whole; `tests/test_suite_census.py:200-305` (T2's tests run `ci_quick.sh --plan` in scratch repositories and read its `frontend:` line); `frontend/package.json` (`test` is `vitest run`, `build` is `tsc && vite build`), `frontend/vitest.config.ts`, `frontend/vite.config.ts`.

## Files you own

- `frontend/src/components/lab/RulesSheet.tsx` and `RulesSheet.test.tsx`
- `frontend/src/pages/AdminTraining.tsx`; new `frontend/src/pages/AdminTraining.test.tsx`
- `frontend/src/pages/ReplayView.tsx`: the comment at `:820-823` only
- `frontend/src/components/brand/modes.ts` and `frontend/src/components/brand/index.ts`
- `frontend/tailwind.config.js`
- `frontend/src/components/draft/ActionLog.tsx` and `ActionLog.test.tsx`
- `frontend/src/test/setup.ts`; new `frontend/src/test/storage.test.ts`
- `scripts/ci_quick.sh`: the frontend step only (`:180-193`)

## Do not touch

- `.claude/commands/new-game.md`: MC-3 owns it this wave and drops `:222-223` (the template's `blurb` and `accent` lines). Your deletion's grep will show those two lines; they are the one allowed hit.
- The kit's other files, `frontend/src/components/draft/index.ts` included (FE-1's; a kit change a board needs goes through the coordinator, PLAN §4.3). Export anything new from `ActionLog.tsx` itself.
- Every game view and board, and the twelve test files that install their own storage shim (`discoveryStore.test.ts`, `gameStore.test.ts`, `IntroScreens.test.tsx`, `EngineRack.test.tsx`, `EnginePicker.test.tsx`, `usePokemonGame.test.ts`, `PKMGameView.test.tsx`, `MCGameView.test.tsx`, `HSGameView.test.tsx`, `FrontDoor.test.tsx`, `SCPGameView.test.tsx`, `games/finance.test.tsx`). Their shims keep working; list them in your report as now unneeded. Decided by the wave-3 checker (2026-12-13): the unit that next edits one of those files may delete its shim, and T3 (W12) deletes what is left.
- `frontend/src/stores/gameStore.ts` (MTG-7, W4); `frontend/src/games/finance/SettingsPopover.tsx` and `frontend/src/hooks/useFinanceSounds.ts` (FIN-4 this wave, PLAN §4.9 #113); `frontend/src/test/wordsAtRest.ts` (log words stay out of the screen's count, as FE-1 built it).
- `frontend/package.json`, `frontend/vitest.config.ts`, `frontend/vite.config.ts`: step 8 needs none of them.
- The rest of `scripts/ci_quick.sh` (the domain logic and the `--plan` output, which T2's tests in `tests/test_suite_census.py` read), `tests/**`, `.gitignore`, `src/**`.

## Change

Commit each step on its own. Run vitest and the build only in the ways "Machine" below allows.

### 1. A working `localStorage` in every client test

`frontend/src/test/setup.ts` today only adds the jest-dom matchers.

1. Add an in-memory `Storage` (all of `length`, `key`, `getItem`, `setItem`, `removeItem`, `clear`; values stored as strings).
2. Install a fresh, empty one when the setup file loads and again before each test (`beforeEach`), on `window` and, if it is a different object, on `globalThis`, with `configurable: true` and `writable: true`. Installing before each test means no test reads another's writes, and a test that left storage blocked or replaced does not leak into the next. A file that installs its own shim in its own `beforeEach` still wins, since the setup file's hook runs first.
3. Regression test, new `frontend/src/test/storage.test.ts`, with no shim of its own: `localStorage.setItem('k', '1')` then `getItem('k')` gives `'1'`, through both `localStorage` and `window.localStorage`; a second test in the same file finds `'k'` absent. Show it failing at the base (`getItem is not a function`).

### 2. `?` on `/deckbuilder/<game>` opens that game's rules

1. In `RulesSheet.tsx`, drop `useParams` (`:31`, `:351`). `resolveEngine`'s step 3 (`:149-156`) reads `:game` with `matchPath('/deckbuilder/:game', pathname)` from `react-router-dom`, the one route in `App.tsx` that names a game this way (`:84`; the wiki route `/draft/:game/wiki` names its game through `usePageRulesSheet`, `DraftWiki.tsx:319`). The loop over `'game'`, `'mode'` and `'engine'` goes: no route has the other two. An unknown `:game` falls through to the default, as today.
2. Make the header (`:6-8`) and the comment in `ROUTE_SUFFIX_TO_ENGINE` (`:121-123`) say what is true now.
3. Regression tests in `RulesSheet.test.tsx`, with its `renderAt` helper and a `sheets` prop: at `/deckbuilder/pokemon`, `?` shows the Pokémon sheet's first heading (at the base, Magic's); at `/deckbuilder` and at `/deckbuilder/not-a-game`, `?` shows Magic's, as the deckbuilder itself does (`Deckbuilder.tsx:46-47`). Show the first failing at the base.

### 3. Admin Training where storage is blocked

1. `AdminTraining.tsx:35` reads the saved secret inside `try`/`catch`, around the access to `localStorage` as well as the call, and starts from `''` when it throws. `:44` writes it inside `try`/`catch` and swallows the error: the field's state is the page's truth, and the saved secret only survives a reload. Model: `gameStore.ts:133-153` (FE-3).
2. Keep the doc comment at `:7-8` true.
3. Regression test, new `frontend/src/pages/AdminTraining.test.tsx`: with a storage whose `getItem` and `setItem` throw, and again with a `localStorage` getter that throws (`Object.defineProperty` on `window` and `globalThis`), the page renders its heading and the secret field takes typed text; where storage works, a saved secret fills the field on render and a typed one is saved. Show the blocked cases failing at the base.

### 4. The log: the first entries are history, and at most 6 lines at rest

Today `ActionLog` (`ActionLog.tsx:88-108`) keeps the list it rendered last and, when a new list arrives, hides every entry `appendedCount` (`:73-82`) calls new, then reveals the other seat's entries one step each. Mounted with `[]`, it calls every entry of the first real state new and replays the whole log.

1. **The first entries are history.** Until the log has received a non-empty list, every list it receives is shown at once: no hidden entries, no `onStep`, no Skip. That includes the first non-empty list. From then on FE-1's rules apply unchanged (new entries by overlap; the other seat's replayed one step each; an own-seat entry flushes everything before it). A board may mount the log with `[]` before its state loads or with its first state's entries; both show the same.
2. **The trade-off, decided here and accepted by the wave-3 checker (2026-12-13):** a game whose first loaded log is empty shows the first entries that arrive at once, not replayed. That is rare, because the first state a board loads already holds the setup and the first turn's lines, and the plan asks for this rule (PLAN §4.6 row FE-4, proof: "mounted with `[]` and then given a state of 12 entries animates none of them"). Mounting before the state loads is the mistake the rule guards against, and a board cannot tell the kit which `[]` it passed.
3. **At most 6 lines at rest** (PLAN §3.2 rule 7). Render only the last 6 revealed entries; older lines are not in the DOM. Export the count from `ActionLog.tsx` (for example `LOG_LINES_AT_REST = 6`). Add no "show more" control: it would add words outside the card faces, and nothing in the plan asks for it.
4. Rewrite the header comment (`:1-8`) to say both rules.
5. Tests in `ActionLog.test.tsx`:
   - Regression: mounted with `[]`, then given 12 entries of the other seat, `onStep` is never called (advance the fake timers well past 12 steps), no Skip button shows, and exactly 6 `[data-log-line]` lines show, the last 6 in order. Then one more entry of the other seat replays: `onStep` is called once, with it. Show the first part failing at the base.
   - Mounted with the same 12 entries directly: the same 6 lines, no step (a guard of FE-1's rule).
   - 20 entries revealed: 6 lines.
   - FE-1's tests that this changes, each rewritten to keep its meaning and named in your report: "Skip reveals the rest at once…" (`:56-67`) and "shows a line of neither seat with the step before it…" (`:87-95`) mount with `[]` and expect the next list to replay, so mount them with one opening line first; "replays only the new entry when the server's window of 50 slides" (`:97-107`) expects 50 lines, now 6.

### 5. `GameModeMeta.accent`, `GameModeMeta.blurb` and `ACCENT_CLASSES`

1. Grep first (rule under "Rules"; use `git grep -P` for the patterns with `\b`): `ACCENT_CLASSES`, `\.accent\b`, `accent:`, `\.blurb\b`, `blurb:` and `GameModeMeta`. At `2851400b8`, outside `docs/`: `ACCENT_CLASSES` is named only at `modes.ts:155` and its re-export `brand/index.ts:7`; no file reads a mode's `.accent` or `.blurb` (`engineMeta.ts:17` extends the type and reads neither); the other `accent:` hits are unrelated props (`HSHandCard.tsx:74`, `cardZoneStore.ts:109` and the rest) and the other `blurb` hits are the Draft configs' own `blurb` (`frontend/src/draft/<game>.ts`, read at `Home.tsx:400`) and `WatchLive.tsx`'s own field, which all stay. `.claude/commands/new-game.md:222-223` is the allowed hit (MC-3).
2. Delete from `modes.ts` the `blurb` field with its comment (`:29-33`), the `accent` field (`:34-35`), the ten `blurb:` values (`:59`, `:68`, `:77`, `:86`, `:95`, `:104`, `:113`, `:122`, `:131`, `:140`), the ten `accent:` values (`:60`, `:69`, … `:141`) and `ACCENT_CLASSES` (`:155-189`). Delete `ACCENT_CLASSES` from `brand/index.ts:7`.
3. The header comment (`:1-7`) names "accent colors": make it say what the registry holds now.

### 6. Tailwind theme entries no class uses

1. **The entries wave 2 named** (FE-3), at their lines now: the comment about the legacy faces (`tailwind.config.js:12-14`), the `legacy-serif` and `legacy-mono` families (`:19-20`), the `brand-foil-sweep` background image and its comment naming `GameModeTile` (`:127-131`), and the `brand-tile` box shadow (`:143-144`).
2. **The rest of the theme, found while writing this brief.** A census at `2851400b8` (a regex for `-<key>` over every tracked file under `frontend/src` and `frontend/index.html`) found no user for these keys either: the `brand-tight` and `brand-wide` letter spacings (`:25-26`); the `mana-*` colors, defined twice (`:66-72` and `:73-80`); `card-parchment-dark` and `card-bg-dark` (`:88-89`); the ten `pkm-*` colors (`:100-109`); `ygo-surface` and `ygo-monster` through `ygo-link` (`:112`, `:117-124`); the `brand-vignette` and `brand-grid` background images (`:132-137`; `AppShell.tsx:27` uses the CSS class `brand-grid-bg` from `index.css:271`, not this entry); the `brand-inset` shadow (`:145`); the `brand-shimmer`, `brand-foil-sweep`, `brand-rise`, `brand-pulse`, `shake`, `float-in`, `ygo-glow`, `ygo-summon` and `ygo-chain-pulse` animations (`:149-162`), with the keyframes of the same names (inside `keyframes`, `:164-219`; `glow`, `pkm-glow` and `ygo-lp-flash` are used and stay). Redo the census at your base with a script you keep in your scratch folder; a regex is a first filter, not the proof.
3. **The proof that decides each entry is the built CSS.** Tailwind writes a utility or a keyframe only when a class in `content` uses it (`:3-6`), and a `theme()` or `@apply` that names a deleted entry fails the build. Build at the commit before this step and at this step, each into its own folder in your scratch space (`--outDir <scratch>/dist-before --emptyOutDir`, then `dist-after`), and compare the CSS files Vite writes (`assets/*.css`): they must be byte-identical. An entry whose deletion changes the CSS stays; say which and why.

### 7. The stale comment in `ReplayView.tsx`

`:820-823` calls the Timeline "Same widget as the lobby ticker", which FE-0 removed. Say what is true: the same widget as the in-board rail, here as the scrubber over the selected axis (`Timeline.tsx:1-8` says the same since FE-3).

### 8. `ci_quick.sh`'s frontend step

Today (`:180-193`): `(cd frontend && npm test && npm run build) > "$log" 2>&1`, with Vite's default cache, which vitest also uses (`node_modules/.vite/vitest`).

1. **The cache leaves `node_modules`.** Vitest and Vite take `cacheDir` from their config only (vitest 2.1.9 has no flag for it; `--cache.dir` is refused as deprecated). So the step writes two small configs into a fresh `mktemp -d` folder under `${TMPDIR:-/tmp}` (the script already puts its log there, `:183`), each importing the real config by its absolute path and moving the cache into that folder, and removes the folder when the script exits (`trap`). FE-1's form, which worked in wave 2, needs no import of `vitest` itself:

   ```ts
   import base from '<checkout>/frontend/vitest.config.ts';
   export default { ...base, root: '<checkout>/frontend', cacheDir: '<tmp>/vite' };
   ```

   and the same over `vite.config.ts` for the build. Run them through the package scripts, so `package.json` stays the source of the commands: `npm test -- --config <tmp>/vitest.ci.config.mts --minWorkers=1 --maxWorkers=4` and `npm run build -- --config <tmp>/vite.ci.config.mts`.
2. **Why a temporary folder, not one in the checkout** (the plan's row says "in the worktree"): a folder under `frontend/` would be an untracked path. The script reads every untracked path into its change list (`:103-105`), and any path under `frontend/` sets `FRONTEND=1` (`:100-101`), so every later run would see a frontend change and run vitest. Ignoring it needs a `.gitignore` line, and no wave-3 unit owns `.gitignore`. The temporary folder costs only vitest's results cache, which orders test files by past duration.
3. **Workers:** `--minWorkers=1 --maxWorkers=4`, the pair the wave-2 closing ran 525 tests with. Vitest 2.1.9 refuses `--maxWorkers` alone (a Tinypool `RangeError`).
4. The `--plan` output does not change: it still prints `frontend: vitest and build` or `frontend: skip` (`tests/test_suite_census.py:299-304` reads that line).
5. Update the usage comment at the top of the script (`:25-26`) if it says where the frontend step writes.

## Open items the planner gave this unit

Reproduce each at your base first.

| Item (PLAN §4.9) | Found by | Step |
|---|---|---|
| #5 `ActionLog` mounted with `[]` replays the first state's whole log as new | FE-1 | 4 |
| #123 `?` on `/deckbuilder/<game>` opens Magic's sheet | FE-2 | 2 |
| #126 `AdminTraining.tsx:35,:44` use storage with no `try`/`catch` | FE-3 | 3 |
| #127 `GameModeMeta.blurb` and `accent` (the template lines are MC-3's) | FE-3 | 5 |
| #128 `ACCENT_CLASSES`, the dead Tailwind entries, the stale `ReplayView` comment | FE-3 | 5, 6, 7 |
| #134 `ci_quick.sh`'s frontend step writes hd-bots' Vite cache | T2 | 8 |
| #136 under Node 25, `window.localStorage` has no methods | FE-1 | 1 |
| #137 vitest 2.1.9 refuses `--maxWorkers` without `--minWorkers` | wave-2 closing | 8 |
| #138 log words are kept out of the screen budget; the log shows at most 6 lines at rest | FE-1 | 4 (the count stays as FE-1 built it) |

## Proofs

Run from `frontend/` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head**: steps 1, 2, 3 and 4. PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source file> | git apply -R` (`src/test/setup.ts`, `src/components/lab/RulesSheet.tsx`, `src/pages/AdminTraining.tsx`, `src/components/draft/ActionLog.tsx`), run the test file, then `git checkout --` the file. Paste both runs.
2. **Nothing deleted has a caller.** At your head, from the worktree root: `git grep -n -P "ACCENT_CLASSES|\.accent\b|\.blurb\b" HEAD -- frontend/src .claude` prints only `Home.tsx:400` (`game.blurb`, the Draft config's) and `WatchLive.tsx:608` (`row.blurb`, its own); `git grep -n -E "^[[:space:]]*(blurb|accent):" HEAD -- frontend/src/components/brand .claude` prints only `new-game.md:222-223`. (This git's `-E` has no `\b`; use `-P`.) For each Tailwind entry deleted, step 6.3's CSS comparison: `cmp` of the two builds' CSS files prints nothing.
3. **Types and build.** `npx tsc --noEmit` exits 0; the build exits 0 (run as "Machine" allows).
4. **The whole client suite, once at the end**: every file passes. Name each test whose outcome changed and why (step 4's three rewritten tests; any test that passed only because storage threw).
5. **`ci_quick.sh` writes nothing under `node_modules`.** A method, not yet tried here: make a scratch folder of symlinks to every entry of `hd-bots/frontend/node_modules` except `.vite` (`.bin` and `.package-lock.json` included), and point your worktree's `frontend/node_modules` at that folder (not committed). Vite's default cache then lands in the scratch folder, never in hd-bots. With one untracked file `frontend/src/__ci_probe.ts` holding `export {};` (removed afterwards), run `scripts/ci_quick.sh --base HEAD cats` from the worktree root: `--base HEAD` keeps the committed `ci_quick.sh` out of the change list, so the run stays in the `cats` domain, and the untracked file under `frontend/` turns the frontend step on.
   - The base script: `git show <base>:scripts/ci_quick.sh > <scratch>/ci_quick.base.sh`, then `bash <scratch>/ci_quick.base.sh --base HEAD cats` from the worktree root (it `cd`s to the checkout it is run in). Run it as a copy, not by reversing the file: a changed `scripts/ci_quick.sh` is a shared path and would escalate the run to the full suite. The scratch folder gains `.vite/vitest/`: the fault, shown where it harms nothing.
   - At your head: the scratch folder has no `.vite`, the run ends `ci_quick: cats passed`, and the log shows vitest's file and test counts.
   - Before and after both runs, `ls -laR` of `hd-bots/frontend/node_modules/.vite` is identical.
   - `scripts/ci_quick.sh --base HEAD --plan cats` prints the same three lines as at the base.
6. **T2's tests of the script**, from the worktree root: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_tool_paths.py` passes; `bash -n scripts/ci_quick.sh` exits 0.
7. **Python untouched.** `git diff --name-only <base>..HEAD | grep -v '^frontend/'` prints only `scripts/ci_quick.sh` (and your report, if you commit one). No Python source or test changes, so suite_diff is not needed.

## What must not change

- What every page shows and does, apart from `?` on a deckbuilder page, Admin Training with blocked storage, and `ActionLog`'s two rules. No board renders `ActionLog` yet.
- Where storage works: Admin Training saves and restores the secret as today.
- `ActionLog`'s other behavior: the replay of the other seat's later entries, the own-seat flush, Skip, the Log toggle, icons, `amount`, `data-log-line`, `data-seat` and `data-card-ids`.
- The built CSS (step 6.3) and the `brand` colors, which the lab palette uses everywhere.
- `ci_quick.sh`'s domains, escalation, untracked-import check and `--plan` output.

## Recordings

No server code changes, so no recording changes.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names (`hd-bots` at `2851400b8` when this brief was written). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim. Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; the whole client suite once, at the end. Start no dev server and no long-lived process. Never stop a process by pattern. Vitest and Vite never write into hd-bots' `node_modules`: link `frontend/node_modules` to hd-bots' packages (or to proof 5's folder of links; never commit either), and run vitest and the build with a config in your scratch folder that imports the real one and sets `root` and `cacheDir` (FE-1's form, step 8.1), with `--minWorkers=1 --maxWorkers=4`. Before your first run and after your last, `ls -laR hd-bots/frontend/node_modules/.vite` must be identical; paste both.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src frontend/index.html frontend/tailwind.config.js tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, configs and builds in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for steps 1 to 4.
- Each deletion: what went, the grep or the CSS comparison that shows no user, and anything kept and why. The Tailwind census as run at your base, with each entry's verdict.
- The three `ActionLog.test.tsx` tests rewritten in step 4, each with what it asserted before and after.
- The `ci_quick.sh` frontend step as built, and proof 5's listings.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include the twelve test files whose own storage shim is now unneeded (for their owners, or T3), and any storage call outside your files that can throw.
