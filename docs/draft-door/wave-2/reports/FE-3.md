# FE-3 report: shared client breaks and dead parts wave 1 found

Unit FE-3, branch `hd-w2/FE-3`, base `8ced7db79`. Client and docs only: no file under `src/`, `tests/` or `scripts/` changed, so the Python suite and `suite_diff` were not run (brief proof 6; the run's rule for client-only units).

## What a player sees now

- In every game header with a match (the seven views that render `GameViewLayout` all pass `matchId`), "← Lab" and the HYPERDRAFT wordmark open "Leave the match?" with Leave and Stay. Stay, Escape and a click outside keep the match. Leave does what the exit did before: "← Lab" calls `onExit` (Finance and Depths concede there) and goes to `/draft`; the wordmark goes to `/`. In Finance and Depths a stray click on "← Lab" no longer concedes the match. `live={false}` leaves at once, as before. The dialog sits at z-index 45: over the header (30) and the board's own prompts (40), under every end screen and game modal (50 and up). The brief assumed the end screens were all `z-[70]`, but only Hearthstone's (`HSGameView.tsx:75`) and Pokémon's (`PKMEndOverlay.tsx:113`) are. Minecraft's (`MCGameView.tsx:81`) and Yu-Gi-Oh!'s (`YGOGameBoard.tsx:1363`) are `z-50`. At 45, a game that ends while the question is open still covers it in all four. Focus starts on Stay. Keys pressed in the dialog do not reach the board's shortcuts, and Tab moves between its two buttons.
- Where the browser blocks storage, `setConnection` and `clearGame` still update the store, so a match starts from the Draft page and Rematch works. Where storage works, the saved connection is written and cleared as before.
- The page loads three fewer Google fonts. Nothing else on screen changes.

## Commits

- `3baccdfab` fix(frontend): ask "Leave the match?" before the header leaves a live match
- `4dcc4eb45` fix(frontend): keep the match going when the browser blocks storage
- `374c79d8f` refactor(frontend): delete GameModeTile, Monogram and the .brand-tile styles
- `0eb6c3d4f` chore(frontend): stop loading VT323, Crimson Text and UnifrakturCook
- `2026f8869` docs(frontend): make the Timeline and usePendingChoice headers true
- `d55c0ada7` docs(brand): strike "No metas, no tutorial" from the approved copy
- `04a873461` fix(frontend): keep focus in the leave question after a click on its panel
- `1b5f6a2a1` fix(frontend): put the leave question under every end screen
- the commit that adds this report

## Files changed (added, removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/brand/GameViewLayout.tsx` | 137 | 7 |
| `frontend/src/components/brand/GameViewLayout.test.tsx` | 87 | 4 |
| `frontend/src/stores/gameStore.ts` | 16 | 5 |
| `frontend/src/stores/gameStore.test.ts` (new) | 86 | 0 |
| `frontend/src/components/brand/GameModeTile.tsx` (deleted) | 0 | 82 |
| `frontend/src/components/brand/Monogram.tsx` (deleted) | 0 | 56 |
| `frontend/src/components/brand/index.ts` | 0 | 2 |
| `frontend/src/components/brand/modes.ts` | 4 | 1 |
| `frontend/src/index.css` | 0 | 51 |
| `frontend/index.html` | 3 | 3 |
| `frontend/src/components/lab/Timeline.tsx` | 5 | 6 |
| `frontend/src/hooks/usePendingChoice.ts` | 1 | 1 |
| `docs/design/brand.md` | 1 | 1 |
| `docs/draft-door/wave-2/reports/FE-3.md` (this report, new) | | |

## Proofs

Vitest ran with its cache outside the coordinator's `node_modules`: a scratch config that merges `frontend/vitest.config.ts` with `root` set to this worktree's `frontend/` and `cacheDir` set to the unit's scratch folder, run as `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch config> <files>` from `frontend/` (`NODE_PATH` lets the config outside the tree find `vitest/config`). Below, `vt` stands for that command. The coordinator's `node_modules/.vite` kept its times (`deps` Dec 12 20:23, `vitest` Dec 12 16:51) through every run. The `frontend/node_modules` link is ignored by git and not committed.

### 1. Each regression test fails at the base and passes at the head

Base run: `git diff 8ced7db79..HEAD -- <source file> | git apply -R`, run, `git checkout -- <source file>`, `git status --short` empty.

Step 1, `vt --reporter=verbose src/components/brand/GameViewLayout.test.tsx`, with only `GameViewLayout.tsx` reversed:

```
BASE                                                                     HEAD
 ✓ header strip > (the 6 existing tests)                                 ✓ (same 6)
 × asks on ← Lab, and Stay keeps the match without calling onExit        ✓
   → expect(received).toBeInTheDocument()
 × Leave calls onExit once and goes to the Draft page                    ✓
   → Unable to find an accessible element with the role "button" and name "Leave"
 × asks on the HYPERDRAFT mark too, and Leave goes to the front door     ✓
   → expect(received).toBeInTheDocument()
 × Escape closes the question and stays                                  ✓
   → Unable to find an accessible element with the role "button" and name "Stay"
 × a click outside the question closes it and stays                      ✓
   → Cannot read properties of null (reading 'parentElement')
 ✓ with live={false}, ← Lab leaves at once                               ✓
 Tests  5 failed | 7 passed (12)                                         Tests  12 passed (12)
```

The `live={false}` test passes at the base on purpose: it guards the behaviour that must not change.

Step 2, `vt --reporter=verbose src/stores/gameStore.test.ts`, with only `gameStore.ts` reversed:

```
BASE                                                                     HEAD
 ✓ saves the connection and clears it where storage works                ✓
 × starts and leaves a match when setItem and removeItem throw           ✓
   → The operation is insecure.
 × starts and leaves a match when reading window.localStorage throws     ✓
   → The operation is insecure.
 Tests  2 failed | 1 passed (3)                                          Tests  3 passed (3)
```

happy-dom's `localStorage` has no methods in this setup (`window.localStorage.getItem is not a function`), so the test installs an in-memory Storage per test and spies on that instance rather than `Storage.prototype`.

The rendered view, not only the component: a scratch copy of `MCGameView.test.tsx`'s harness (outside the repository) with one more test that renders the real `MCGameView`, clicks "← Lab", Stay, the wordmark, Escape, then "← Lab" and Leave. Head: `Tests 9 passed (9)`. With `GameViewLayout.tsx` reversed: `× MCGameView header exits (FE-3 real-path check) > "← Lab" asks, Stay keeps the match, Leave goes to the Draft page → Unable to find an accessible element with the role "alertdialog" and name "Leave the match?"`, `Tests 1 failed | 8 passed (9)`.

### 2. The views that render the header still pass

`vt src/components/brand src/stores src/pages/HSGameView.test.tsx src/pages/MCGameView.test.tsx src/pages/PKMGameView.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`

```
 ✓ src/stores/gameStore.test.ts (3 tests)
 ✓ src/pages/ReplayView.test.tsx (6 tests)
 ✓ src/components/brand/GameViewLayout.test.tsx (12 tests)
 ✓ src/pages/SpectatorView.test.tsx (5 tests)
 ✓ src/pages/HSGameView.test.tsx (5 tests)
 ✓ src/pages/MCGameView.test.tsx (8 tests)
 ✓ src/pages/PKMGameView.test.tsx (7 tests)
 Test Files  10 passed (10)
      Tests  84 passed (84)
```

No view test clicks "← Lab" or the wordmark (`grep -rn -e "← Lab" -e "HYPERDRAFT home" frontend/src` finds only the masthead tests of Replays, PokemonGatherer and WatchLive, whose "← Lab" is their own button, not `GameViewLayout`'s). `MCGameView.test.tsx`'s Menu test still finds a single "Leave the match?".

### 3. Nothing deleted has a caller

`git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src frontend/index.html frontend/tailwind.config.js tests` at the head:

```
== GameModeTile
HEAD:frontend/tailwind.config.js:128:        // Used by GameModeTile via an absolutely-positioned overlay whose
== GameModeTileProps
== Monogram
== brand-tile
HEAD:frontend/tailwind.config.js:143:        'brand-tile':
== brand-tile-sweep
== shadow-brand-tile
== \.blurb
HEAD:frontend/src/pages/Home.tsx:400:  ... {game.blurb} ...        (the Draft config's blurb)
HEAD:frontend/src/pages/WatchLive.tsx:608:  {row.blurb}               (WatchLive's own field)
== blurb:   (GameModeMeta.blurb is kept, see below; every other hit is the
             Draft configs' blurb, WatchLive's blurb/deck_blurb, or
             src/server/models.py deck_blurb)
HEAD:.claude/commands/new-game.md:222:  blurb: '<one-line marketing copy>', ...
HEAD:frontend/src/components/brand/modes.ts:33 (field) and :59-:140 (ten values)
== VT323
HEAD:.claude/commands/rulebook.md:50: | minecraft | ... | VT323 + Share Tech Mono | ...
== Crimson
HEAD:.claude/commands/rulebook.md:46, :49 (rulebook themes); card names in src/cards and tests ("Crimson Riot", "Carnage, Crimson Chaos", ...)
== Unifraktur
HEAD:.claude/commands/rulebook.md:49: | yugioh | ... | UnifrakturMaguntia + Crimson Text | ...
```

The two `tailwind.config.js` hits are a stale comment and the `shadow-brand-tile` utility's own key, in a file the brief says to list and not edit. The `rulebook.md` hits are the PDF rulebook's own themes, which it loads from the Google Fonts CDN itself (`rulebook.md:54`, `:260`); they do not use `index.html`'s link. The built page (`dist/index.html` from proof 4) loads `Instrument+Serif, Geist, Geist+Mono, Fraunces, JetBrains+Mono, Cinzel, Inter` and nothing else, and no built CSS file contains `brand-tile`.

### 4. Types and build

- `cd frontend && npx tsc --noEmit` → `tsc --noEmit exit 0`.
- `npm run build` is `tsc && vite build`. I ran the same two steps with `vite build --config <scratch config>`, which only moves `cacheDir` and `outDir` to the scratch folder, so the build writes nothing into the coordinator's `node_modules`: `✓ built in 10.48s`, `tsc && vite build exit 0`.

### 5. The whole client suite

`vt` (every file):

```
 Test Files  50 passed (50)
      Tests  376 passed (376)
```

### 6. Python untouched

`git diff --name-only 8ced7db79..HEAD | grep -v '^frontend/'` prints `docs/design/brand.md` and `docs/draft-door/wave-2/reports/FE-3.md`, nothing else.

## Deletions

- `frontend/src/components/brand/GameModeTile.tsx` and its export (`index.ts:6`). Nothing has rendered it since FE-0. The grep above finds only the stale comment at `tailwind.config.js:128`.
- `frontend/src/components/brand/Monogram.tsx` and its export (`index.ts:5`). Only `GameModeTile` used it. No hits remain.
- `frontend/src/index.css`: the `.brand-tile` rules, the `brand-tile-sweep` keyframes and their comment (51 lines). Only `GameModeTile` used them. No hits remain.
- `frontend/index.html`: VT323, Crimson Text and UnifrakturCook dropped from the font link. The comment above the link no longer names the "Phyrexian frame demos". It now names what the four older families still serve: default h1-h4 (Fraunces), Gatherer sketch cards (Cinzel and Inter, via `font-card-name` and `font-card-text`) and the card inspector (JetBrains Mono). Every other family in the link has a user (`grep` of each name in `frontend/src`, `index.html` and `tailwind.config.js`).

Kept:

- **`GameModeMeta.blurb` and its ten values** (`modes.ts`). The brief's step 3.2 deletes them, but its rule for deletions says a grep hit in a file I do not own stops the deletion unless the brief allows that hit. `.claude/commands/new-game.md:222` is such a hit: the `/new-game` template writes `blurb:` into each new `GAME_MODES` entry. With the field gone, the next `/new-game` run would hit a TypeScript excess-property error. Nothing reads the field. Its comment now says so and says why the field stays. To finish this deletion, remove line 222 of `new-game.md`, then delete `modes.ts:29-33` and the ten `blurb:` lines.

## Not done

- The `GameModeMeta.blurb` deletion (step 3.2, second half), for the reason above.

## Breaks for others

- `frontend/src/games/finance/SettingsPopover.tsx:30`, `:39`: `readTimer` and `readSounds` read `localStorage` with no try/catch inside `useState` initialisers, so where storage is blocked the Finance view throws on render. `:63` and `:70` write the same way. Finance track; no wave-2 unit names the file.
- `frontend/src/hooks/useFinanceSounds.ts:46`: `window.localStorage?.getItem(...)` with no try/catch. Where reading the getter throws, this throws. Finance track; no wave-2 unit names the file.
- `frontend/src/pages/AdminTraining.tsx:35`, `:44`: bare `localStorage.getItem` and `setItem` with no try/catch. No unit named.
- The other storage calls already catch: `roguelike/visit.ts`, `discoveryStore.ts`, `EnginePicker.tsx:48`, and `gameStore.loadSavedConnection`.
- `.claude/commands/new-game.md:222-223`: the template writes `blurb` (blocks the deletion above) and `accent`. No unit named.
- `frontend/src/components/brand/modes.ts:152-186` `ACCENT_CLASSES`, its re-export at `index.ts:7`, and the `accent` field of `GameModeMeta`: only the deleted `GameModeTile` and `Monogram` read them, so they are dead now. They are outside the part of `modes.ts` this unit owns (the `blurb` field), and `new-game.md:223` writes `accent`. No unit named.
- `frontend/tailwind.config.js` (list only, as the brief asks): the `brand-tile` box shadow (`:143`) has no user. The `brand-foil-sweep` background image (`:126-130`) has no user, and its comment (`:128`) names `GameModeTile`. The `legacy-serif` and `legacy-mono` families (`:19-20`) have no user (`font-legacy` has 0 hits in `frontend/src`). The comment at `:12-14` still names Phyrexian-frame components. The `Fraunces` families are still used: by `index.css` (h1-h4, `.brand-wordmark`) and as the fallback in `serif` and `display`. `font-display` is used at `Section.tsx:48` and `SpectatorView.tsx:352`.
- `frontend/src/pages/ReplayView.tsx:820`: its comment still calls the Timeline "Same widget as the lobby ticker", the ticker FE-0 removed. No wave-2 unit owns the file.
- MTG track: Magic's game-over panel is `absolute inset-0 z-50` inside the board (`GameBoard.tsx:556`), so it does not cover the header. After a Magic game ends, "← Lab" and the wordmark still ask "Leave the match?". `GameView.tsx` can pass `live={!gameState.is_game_over}`. The other six views do not have this problem: Hearthstone, Pokémon, Minecraft and Yu-Gi-Oh! cover the header with a `fixed inset-0` end screen, and Depths and Finance replace the whole view at game over (`DepthsGameView.tsx:98`, `FinanceGameView.tsx:114`).
- No view test breaks: no client test clicks `GameViewLayout`'s "← Lab" or wordmark.
