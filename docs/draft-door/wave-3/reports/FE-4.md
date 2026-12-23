# FE-4 report: shared client breaks and dead parts wave 2 found

Unit FE-4, branch `hd-w3/FE-4`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (hd-bots, wave 3). Written 2026-12-13. Paths below: `<hd-bots>` is the coordinator's checkout, `<wt>` this unit's worktree, `<scratch>` this unit's scratch folder and `<base3>` the coordinator's folder of base suite files (both outside the repository).

## What changed

What a player sees:

- `?` on `/deckbuilder/<game>` opens that game's rules. At the base `?` on `/deckbuilder/pokemon` opened Magic's sheet. `/deckbuilder` and `/deckbuilder/not-a-game` still open Magic's, as the deckbuilder shows Magic there.
- Admin Training opens where the browser blocks storage. At the base its first render threw.
- The kit's `ActionLog` shows the first entries it receives at once, so a board that mounts it with `[]` before its state loads does not replay the whole game. It shows at most its last 6 lines (`LOG_LINES_AT_REST`). No board renders the log yet; CATS-8 (W5) is the first.

What a caller sees:

- Every client test gets a working, empty `localStorage` from `src/test/setup.ts`, with no shim of its own.
- `scripts/ci_quick.sh`'s frontend step keeps Vite's and vitest's cache in a `mktemp -d` folder that it removes on exit, runs vitest with `--minWorkers=1 --maxWorkers=4`, and prints vitest's file and test counts. `--plan` prints what it printed before.
- Deleted: `ACCENT_CLASSES`, `GameModeMeta.accent` and `GameModeMeta.blurb` with their ten values each, 56 Tailwind theme entries no class uses (the twice-defined `mana-*` colors counted once), and a stale comment in `ReplayView.tsx`.

## Commits (oldest first)

```
cdada8450a170ea7e1bbb31064d29f161efe6f52 step 1  test(client): one working localStorage for every vitest test
fffa1dc6770ed7e1c01b003c809ff5fd8dc99ad0 step 2  fix(rules-sheet): ? on /deckbuilder/<game> opens that game's rules
75116e27a52442afdadbd029b73accd6ba87f593 step 3  fix(admin-training): open the page where the browser blocks storage
c47c071728f7165b1e36aebd23b0d326ebd4f878 step 4  fix(draft-kit): ActionLog treats its first entries as history and shows 6 lines
def6df3f8105357be04ea8ec63bce604048b97a7 step 5  chore(brand): delete GameModeMeta.accent, GameModeMeta.blurb and ACCENT_CLASSES
3a78cff54fe5f54422f04909965825bd17b1e999 step 6  chore(tailwind): delete the theme entries no class uses
77930bdf63004e4dd2531c2a1b3584e2cc83f0e1 step 7  docs(replay): say what the replay Timeline is now
540e5cf98d1db45eda7a9c083678572a0b6ace22 step 8  fix(ci_quick): keep the frontend step's Vite cache out of node_modules
```

The commit that adds this report is the last one.

## Files changed (added / removed lines, base..`540e5cf98`)

| File | + | − |
|---|---|---|
| `frontend/src/test/setup.ts` | 45 | 0 |
| `frontend/src/test/storage.test.ts` (new) | 24 | 0 |
| `frontend/src/components/lab/RulesSheet.tsx` | 13 | 21 |
| `frontend/src/components/lab/RulesSheet.test.tsx` | 19 | 2 |
| `frontend/src/pages/AdminTraining.tsx` | 24 | 4 |
| `frontend/src/pages/AdminTraining.test.tsx` (new) | 52 | 0 |
| `frontend/src/components/draft/ActionLog.tsx` | 35 | 18 |
| `frontend/src/components/draft/ActionLog.test.tsx` | 57 | 10 |
| `frontend/src/components/brand/modes.ts` | 2 | 64 |
| `frontend/src/components/brand/index.ts` | 1 | 1 |
| `frontend/tailwind.config.js` | 1 | 121 |
| `frontend/src/pages/ReplayView.tsx` (the comment at `:820-823`) | 3 | 4 |
| `scripts/ci_quick.sh` (the frontend step) | 20 | 3 |
| `docs/draft-door/wave-3/reports/FE-4.md` (this report) | new | |

## How each step was built

1. **Storage.** `setup.ts` defines a `MemoryStorage` class (`length`, `key`, `getItem`, `setItem`, `removeItem`, `clear`; values stored as strings) and installs a fresh one on `window` and, since it is a different object under vitest, on `globalThis`, with `configurable: true` and `writable: true`, when the file loads and in a top-level `beforeEach`. All twelve files with their own shim install it in their own `beforeEach`, which runs after the setup file's, so theirs win (checked: each calls its installer from `beforeEach`; none installs at module load).
2. **`?` on the deckbuilder.** `RulesSheet.tsx` drops `useParams`; `resolveEngine`'s step 3 reads `matchPath('/deckbuilder/:game', pathname)?.params.game` and looks it up with `getLabEngine`; an unknown game falls through to the suffix patterns and then Magic. The header and the comment in `ROUTE_SUFFIX_TO_ENGINE` now say the sheet reads the path itself because App mounts it outside `<Routes>`.
3. **Admin Training.** `loadSecret()` and `saveSecret()` wrap the access to `window.localStorage` and the call in `try`/`catch`; a blocked read starts from `''`, a blocked write is dropped. The doc comment says the secret is stored "where the browser allows it". The model is `gameStore.ts:133-153`.
4. **`ActionLog`.** The log's state gains `started`: whether a non-empty list has arrived. Until then, every list it receives shows at once (`hidden` stays 0, so no step, no `onStep`, no Skip). From then on FE-1's code runs unchanged (`appendedCount`, the other seat's entries one step each, the own-seat flush). It renders only the last `LOG_LINES_AT_REST = 6` revealed entries, exported from `ActionLog.tsx`; `components/draft/index.ts` (FE-1's) is not touched. Design call: each line's React key is its index in the list (`first + i`), not its index among the 6 shown, so revealing a line adds one `<li>` and drops one rather than rewriting all six inside the `aria-live` list. The header comment states both rules and the accepted trade-off (a game whose first loaded log is empty shows its first entries at once).
5. **Brand registry.** Deleted from `modes.ts`: the `blurb` field with its comment, the `accent` field, the ten `blurb:` and ten `accent:` values, and `ACCENT_CLASSES`; from `brand/index.ts:7` the `ACCENT_CLASSES` re-export. The header now says the registry holds "the order of the games, their names and codes, and per-mode routing".
6. **Tailwind.** See "Deletions" below.
7. **`ReplayView.tsx`.** The comment now reads: "Lab Timeline — HD-CRIT 17. The same widget as the in-board rail, here as the scrubber over the selected axis (phases or actions, whichever viewMode is selected)."
8. **`ci_quick.sh`.** Below, as built.

### `ci_quick.sh`'s frontend step, as built

```bash
# ---------- 5. Frontend (only if frontend changed) ----------
# Vite and vitest keep their cache in a temporary folder, not in
# frontend/node_modules/.vite: in a worktree whose node_modules links to
# another checkout's packages, that is the other checkout's cache. Both take
# cacheDir from their config only, so two configs written into the folder
# import the real ones and move it. A folder in the checkout would be an
# untracked path under frontend/ and turn this step on for every later run.
# vitest 2.1.9 refuses --maxWorkers without --minWorkers.
if [[ $FRONTEND -eq 1 ]]; then
    echo "==> Frontend changed — running vitest and the build..."
    fe_tmp=$(mktemp -d "${TMPDIR:-/tmp}/ci_quick_fe.XXXXXX")
    trap 'rm -rf "$fe_tmp"' EXIT
    js_str() { node -e 'process.stdout.write(JSON.stringify(process.argv[1]))' "$1"; }
    for tool in vitest vite; do
        printf 'import base from %s;\nexport default { ...base, root: %s, cacheDir: %s };\n' \
            "$(js_str "$PWD/frontend/$tool.config.ts")" "$(js_str "$PWD/frontend")" "$(js_str "$fe_tmp/vite")" \
            > "$fe_tmp/$tool.ci.config.mts"
    done
    log="$fe_tmp/log"
    (cd frontend \
        && npm test -- --config "$fe_tmp/vitest.ci.config.mts" --minWorkers=1 --maxWorkers=4 \
        && npm run build -- --config "$fe_tmp/vite.ci.config.mts") > "$log" 2>&1 || {
        echo "Frontend tests or build failed:"
        cat "$log"
        exit 1
    }
    grep -E '^[[:space:]]*(Test Files|Tests)[[:space:]]+[0-9]' "$log" | sed -E 's/^[[:space:]]*/    /' || true
    echo "    OK"
else
```

The paths are written into the two configs as JSON strings (`node -e`), so a checkout path with a quote or a space cannot break them. The log now lives in the same folder, so the trap removes it too. The usage comment at the top (`:25-26`) does not say where the step writes, so it is unchanged.

## Proofs

Every vitest and Vite run here used FE-1's form: `<scratch>/vitest.fe4.config.mts` is `import base from '<wt>/frontend/vitest.config.ts'; export default { ...base, root: '<wt>/frontend', cacheDir: '<scratch>/vite-cache' };` (and `vite.fe4.config.mts` over `vite.config.ts`), run from `<wt>/frontend` as `npx vitest run --config <scratch>/vitest.fe4.config.mts --minWorkers=1 --maxWorkers=4 …`. `frontend/node_modules` was a link to `<hd-bots>/frontend/node_modules` (to proof 5's folder of links during proof 5), never committed.

### 1. Each regression test fails at the base and passes at the head (passed)

For each step, with everything committed: `git diff 7851c1f6f..HEAD -- <source> | git apply -R`, run the test file with `--reporter=verbose`, `git checkout -- <source>` (`git status --short` printed nothing after each), run it again.

| Step | Source reversed | Base run | Head run |
|---|---|---|---|
| 1 | `src/test/setup.ts` | `× stores and reads a value through localStorage and window.localStorage → localStorage.setItem is not a function`; `× starts each test empty → localStorage.getItem is not a function`; `Tests 2 failed (2)` | `Test Files 1 passed (1)`, `Tests 2 passed (2)` |
| 2 | `src/components/lab/RulesSheet.tsx` | `× shows the game the deckbuilder route names on ? → Unable to find an accessible element with the role "dialog" and name "Pokémon rules sheet"` (the page held `Name "Magic rules sheet"` and the heading `The mtg sheet`); `Tests 1 failed \| 18 passed (19)` | `Tests 19 passed (19)` |
| 3 | `src/pages/AdminTraining.tsx` | `× renders and takes the secret when getItem and setItem throw → The operation is insecure.`; `× renders and takes the secret when reading localStorage itself throws → The operation is insecure.`; `Tests 2 failed \| 1 passed (3)` | `Tests 3 passed (3)` |
| 4 | `src/components/draft/ActionLog.tsx` | `× shows the first entries it receives as history when mounted with none, then replays what follows → expected "spy" to not be called at all, but actually been called 1 times` (with `Bot line 0`: the replay had started); `× shows the same 6 lines and steps none when mounted with the 12 entries → expected [ '🂠Bot line 0', …(11) ] to deeply equal [ Array(6) ]`; `× replays only the new entry when the server's window of 50 slides → expected [ '🂠line 1', '🂠line 2', …(48) ] …`; `× shows at most undefined lines, … → expected undefined to be 6`; `Tests 4 failed \| 10 passed (14)` | `Tests 14 passed (14)` |

### 2. Nothing deleted has a caller (passed)

From `<wt>` at the head:

```
$ git grep -n -P "ACCENT_CLASSES|\.accent\b|\.blurb\b" HEAD -- frontend/src .claude
HEAD:frontend/src/pages/Home.tsx:400:            meta={<span data-testid="draft-blurb">{game.blurb}</span>}
HEAD:frontend/src/pages/WatchLive.tsx:608:                    {row.blurb}
$ git grep -n -E "^[[:space:]]*(blurb|accent):" HEAD -- frontend/src/components/brand .claude
HEAD:.claude/commands/new-game.md:222:  blurb: '<one-line marketing copy>',         // ~6-10 words, smart-kid-adult voice
HEAD:.claude/commands/new-game.md:223:  accent: 'sheen',                            // pick one of: gold | sheen | ember | spore | violet
```

`Home.tsx:400` is the Draft config's `blurb` and `WatchLive.tsx:608` its own row field; `new-game.md:222-223` is the allowed hit (MC-3). The CSS comparisons for steps 5 and 6 are under "Deletions".

### 3. Types and build (passed)

```
$ npx tsc --noEmit; echo "tsc exit $?"
tsc exit 0
$ npm run build -- --config <scratch>/vite.fe4.config.mts --outDir <scratch>/dist-final --emptyOutDir; echo "build exit $?"
> tsc && vite build --config <scratch>/vite.fe4.config.mts --outDir <scratch>/dist-final --emptyOutDir
vite v5.4.21 building for production...
✓ built in 2.01s
build exit 0
```

### 4. The whole client suite (passed)

At the head (`540e5cf98`): `npx vitest run --config <scratch>/vitest.fe4.config.mts --minWorkers=1 --maxWorkers=4 --reporter=default --reporter=json --outputFile.json=<scratch>/vitest_head.json`, exit 0:

```
 Test Files  63 passed (63)
      Tests  536 passed (536)
```

At the base, for comparison, the same over a `git archive 7851c1f6f frontend/...` copy in `<scratch>/base-fe` (its own config and cache folder): `Test Files 61 passed (61)`, `Tests 525 passed (525)`. A script comparing the two JSON reports by file and full test name finds 525 tests with the same outcome (passed) and 11 new ones, all passed: the 2 in `storage.test.ts`, the 3 in `AdminTraining.test.tsx`, the 3 new in `RulesSheet.test.tsx` (the Pokémon route and the two Magic routes) and the 3 new in `ActionLog.test.tsx`. No existing test changed outcome. No test had been passing only because storage threw: every file passes with the working store.

The three FE-1 tests rewritten in step 4 keep their names and pass at both commits, with changed assertions:

| Test | Before | After |
|---|---|---|
| Skip reveals the rest at once and calls onStep for none of them | Mounted with `[]`, then given 3 bot entries: 1 line shows, Skip shows 3, `onStep` called once. | Mounted with one opening line (`Round 1`), then given it plus 3 bot entries: 2 lines show, Skip shows 4, no Skip button after, `onStep` called once. Under the new rule a `[]` mount shows the first list at once, so the opening line makes the 3 bot entries arrive after history, as the test means. |
| shows a line of neither seat with the step before it, not a step of its own | Mounted with `[]`, then given bot / neither / bot: 1 line, one step later 3, `onStep` twice. | Mounted with the opening line, then given it plus bot / neither / bot: 2 lines, one step later 4, `onStep` twice. |
| replays only the new entry when the server's window of 50 slides | After the window slides by one, 50 lines show and `onStep` is called once with `Bot drew 1`. | After the slide, the 6 lines are `line 45`…`line 49` and `Bot drew 1`; `onStep` is called once with `Bot drew 1`; the `appendedCount` checks are unchanged. |

### 5. `ci_quick.sh` writes nothing under `node_modules` (passed)

Set-up: `<scratch>/nm-links` holds a link to every entry of `<hd-bots>/frontend/node_modules` except `.vite` (244 of its 245 entries, `.bin` and `.package-lock.json` included); `<wt>/frontend/node_modules` pointed at it; one untracked `frontend/src/__ci_probe.ts` holding `export {};`. Both runs had `TMPDIR=<scratch>/tmp`, so `mktemp` stayed in the scratch folder.

`--plan`, head and base copy (`git show 7851c1f6f:scripts/ci_quick.sh > <scratch>/ci_quick.base.sh`), each printed the same three lines, without the probe (`frontend: skip`) and with it:

```
domain: cats
pytest: -q tests/ai/cats/test_puzzles.py tests/test_cats_bot_game.py tests/test_cats_decks.py tests/test_cats_draws.py tests/test_cats_engine_patches.py tests/test_cats_first_set.py tests/test_cats_p1_punchlist.py tests/test_cats_p1p2_mechanics.py tests/test_cats_server_smoke.py tests/test_cats_smoke.py tests/test_cats_softlock.py tests/test_cats_trick_setup.py
frontend: vitest and build
```

The base script, `bash <scratch>/ci_quick.base.sh --base HEAD cats` from `<wt>`, exit 0:

```
195 passed in 6.85s
==> Frontend changed — running vitest and the build...
    OK

ci_quick: cats passed.
```

and the links folder gained the fault, where it harms nothing:

```
$ ls -R <scratch>/nm-links/.vite
vitest
<scratch>/nm-links/.vite/vitest:
results.json
```

That `.vite` was then removed. The head script, `scripts/ci_quick.sh --base HEAD cats` at `540e5cf98`, exit 0:

```
195 passed in 6.56s
==> Frontend changed — running vitest and the build...
    Test Files  63 passed (63)
    Tests  536 passed (536)
    OK

ci_quick: cats passed.
```

and after it `ls -la <scratch>/nm-links/.vite` printed `No such file or directory`; `<scratch>/tmp` held no `ci_quick_fe.*` folder (the trap removed it). Afterwards the probe was deleted, the `frontend/dist` both builds wrote (ignored by `.gitignore`) removed, the link pointed back at `<hd-bots>/frontend/node_modules`, and `git status --short` printed nothing.

`ls -laR <hd-bots>/frontend/node_modules/.vite` was identical before my first vitest run (10:11), before proof 5 and after my last run (`diff` printed nothing; the three listings share the SHA-1 `702a0cdab8e416e1ab885ab0310b1e2c46564fd0`). The listing, with the checkout's path shortened:

```
<hd-bots>/frontend/node_modules/.vite:
drwxr-xr-x@   4  128 Dec 12 20:23 .
drwxr-xr-x@ 247 7904 Dec 12 11:55 ..
drwxr-xr-x@  32 1024 Dec 12 20:23 deps
drwxr-xr-x@   3   96 Dec 12 16:51 vitest
<hd-bots>/frontend/node_modules/.vite/deps: 30 files, each dated Dec 12 20:22 or 20:23
  (_metadata.json 2494 B, package.json 23 B, chunk-G3PMV62Z/QRAPAK2D/RNUXW3IY/S2UI4JPF.js, clsx.js,
   framer-motion.js, react-dom.js, react-dom_client.js, react-router-dom.js, react.js,
   react_jsx-dev-runtime.js, react_jsx-runtime.js, socket__io-client.js, zustand.js and their .map files)
<hd-bots>/frontend/node_modules/.vite/vitest:
-rw-r--r--@ 1 4274 Dec 13 00:19 results.json
```

(Owner and group columns dropped here; the full listings are `<scratch>/vite_listing_start.txt`, `<scratch>/proof5/vite_before.txt` and `<scratch>/proof5/vite_after.txt`.)

### 6. T2's tests of the script (passed)

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_tool_paths.py
..............                                                           [100%]
14 passed in 135.00s (0:02:14)
$ bash -n scripts/ci_quick.sh; echo $?
0
```

### 7. Python untouched, and the suite

```
$ git diff --name-only 7851c1f6f..HEAD | grep -v '^frontend/'
scripts/ci_quick.sh
docs/draft-door/wave-3/reports/FE-4.md
```

No Python file changed. The run's rule asks for the suite when a file under `scripts/` changed, so it ran at `540e5cf98`:

```
$ python3 <base3>/run_suite.py <wt> <scratch> after && git -C <wt> rev-parse HEAD > <scratch>/after.head
pytest exit 1
direct files 17
$ cat <scratch>/after.head
540e5cf98d1db45eda7a9c083678572a0b6ace22
$ tail -1 <scratch>/after.pytest.log
249 failed, 14457 passed, 205 skipped, 163 xfailed, 51 warnings in 266.41s (0:04:26)
$ python3 <base3>/suite_diff.py <base3>/base.xml <scratch>/after.xml --direct <base3>/base_direct.txt <scratch>/after_direct.txt
15074 base ids, 15074 after, 0 differences
suite_diff exit 0
```

The base run by the coordinator ends the same way (`249 failed, 14457 passed, 205 skipped, 163 xfailed`): the 249 failures are the base's, not this unit's. No test id differs, so none needed a rerun, and no Python test outcome changed. No test file was deleted.

## Deletions

### Step 5: `GameModeMeta.accent`, `GameModeMeta.blurb`, `ACCENT_CLASSES`

The grep in the HEAD tree before the deletion (`git grep -n … HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src frontend/index.html frontend/tailwind.config.js tests`): `ACCENT_CLASSES` only at `modes.ts:155` and `brand/index.ts:7`; `\.accent\b` nothing; `\.blurb\b` only `Home.tsx:400` and `WatchLive.tsx:608` (their own fields); `GameModeMeta` in `modes.ts`, `brand/index.ts:8`, `engineMeta.ts:14,17` (extends it, reads neither field) and `new-game.md:201,237`; `blurb:` and `accent:` only the registry, `new-game.md:222-223`, the Draft configs' own `blurb`, `WatchLive.tsx`'s field and unrelated `accent:` props (`HSHandCard.tsx:74`, `cardZoneStore.ts:109` and others). `tsc --noEmit` passes without the fields, so no typed reader is left.

The built CSS changed, as it should: Tailwind had been writing the classes `ACCENT_CLASSES` named. Comparing the CSS of a build at step 4 with one at step 5, rule by rule, 15 rules went and none came: `.bg-brand-ember/15`, `.bg-brand-spore/10`, `.bg-brand-violet/10`, `.text-brand-spore`, `.text-brand-violet`, the five `shadow-[0_0_24px_-4px_rgba(…,0.45)]`, and `.ring-brand-{ember,foil,sheen,spore,violet}/40`. Each is a string only `ACCENT_CLASSES` held, and no element rendered `ACCENT_CLASSES`. Its other classes (`text-brand-foil`, `bg-brand-foil/15`, `text-brand-sheen`, `bg-brand-sheen/10`, `text-brand-ember`) stay in the CSS because other files use them.

### Step 6: the Tailwind theme

The census, a script in `<scratch>/census/tailwind_census.py`, reads `tailwind.config.js` at a commit with node, then searches every tracked file under `frontend/src` and `frontend/index.html` at that commit for each `theme.extend` key, two ways: as a utility (`font-`, `tracking-`, `bg-`/`text-`/`border-`/`ring-`/… for colors, `shadow-`, `animate-`, with any variant before and `/opacity` after) and broadly as `-<key>`. A keyframe counts as used when a used animation names it. As run at the base (number of utility hits in brackets):

- **Used:** fontFamily `serif` (4), `display` (2), `mono` (56), `card-name` (2), `card-text` (2); colors `brand-ink` (17), `brand-obsidian` (16), `brand-shelf` (16), `brand-glass` (1), `brand-hairline` (30), `brand-foil` (38), `brand-foil-bright` (4), `brand-foil-deep` (2), `brand-sheen` (8), `brand-sheen-glow` (1), `brand-cream` (24), `brand-parchment` (2), `brand-chalk` (25), `brand-dust` (9), `brand-ember` (12), `brand-spore` (3, all in `ACCENT_CLASSES`), `brand-violet` (3, all in `ACCENT_CLASSES`), `game-bg` (2), `game-surface` (10), `game-accent` (17), `game-gold` (3), `card-parchment` (4), `card-white`, `card-blue`, `card-black`, `card-red`, `card-green`, `card-gold` (2 each), `card-colorless` (4), `card-land` (2), `ygo-dark` (24), `ygo-gold` (33), `ygo-gold-bright` (8), `ygo-gold-dim` (31), `ygo-purple` (1); boxShadow `brand-foil` (2), `brand-foil-strong` (1); animation `pulse-slow`, `pkm-glow`, `ygo-lp-flash` (1 each); keyframes `pkm-glow`, `ygo-lp-flash`. **Verdict: stay.**
- **No utility, only other text:** fontFamily `sans` (hits are `var(--font-sans)`); colors `brand-velvet`, `brand-mist`, `brand-foil-shadow`, `brand-sheen-deep` (hits are `--brand-*` CSS variables in `index.css` and `styles/lab.css`); animation `glow` (hits are `-glow` inside other names: `pkm-glow`, `ygo-glow`, `brand-sheen-glow`). **Verdict:** `sans` and the brand colors stay, as the brief says (the lab palette and its four faces; preflight's `html` font comes from `fontFamily.sans`); `glow` is deleted, with its keyframes.
- **No hit:** fontFamily `legacy-serif`, `legacy-mono`; letterSpacing `brand-tight`, `brand-wide`; colors `mana-white`, `mana-blue`, `mana-black`, `mana-red`, `mana-green`, `mana-colorless` (each defined twice), `card-parchment-dark`, `card-bg-dark`, the ten `pkm-*`, `ygo-surface`, `ygo-monster`, `ygo-effect`, `ygo-spell`, `ygo-trap`, `ygo-ritual`, `ygo-synchro`, `ygo-xyz`, `ygo-link`; backgroundImage `brand-foil-sweep`, `brand-vignette`, `brand-grid`; boxShadow `brand-tile`, `brand-inset`; animation `brand-shimmer`, `brand-foil-sweep`, `brand-rise`, `brand-pulse`, `shake`, `float-in`, `ygo-glow`, `ygo-summon`, `ygo-chain-pulse`; keyframes `glow`, `shake`, `float-in`, `ygo-glow`, `ygo-summon`, `ygo-chain-pulse`, `brand-shimmer`, `brand-foil-sweep`, `brand-rise`, `brand-pulse`. **Verdict: deleted**, with the comments that named them (the legacy faces at `:12-14`, `brand-foil-sweep`'s naming `GameModeTile`, "Legacy tokens (kept for incremental migration)", "Pokemon type colors"). The comment over the colors that stay now reads "Older boards' colors (MTG, the Gatherer, Yu-Gi-Oh!)".

No `theme()` call names a theme entry, and the only `@apply` of a theme entry is `bg-game-surface` (`index.css:345`), which stays.

**The proof is the built CSS.** `npx vite build --config <scratch>/vite.fe4.config.mts --outDir <scratch>/dist-step5 --emptyOutDir` at step 5 and the same into `dist-after` at step 6:

```
$ cmp <scratch>/dist-step5/assets/*.css <scratch>/dist-after/assets/*.css; echo "cmp exit $?"
cmp exit 0
$ shasum <scratch>/dist-step5/assets/*.css <scratch>/dist-after/assets/*.css
7ec440f8339755b156641deaa8cf5c970798fabb  <scratch>/dist-step5/assets/index-DMFQnRKR.css
7ec440f8339755b156641deaa8cf5c970798fabb  <scratch>/dist-after/assets/index-DMFQnRKR.css
$ diff -r <scratch>/dist-step5 <scratch>/dist-after && echo "whole dist identical"
whole dist identical
```

Vite writes one CSS file. The comparison is sensitive: as a control, deleting the used `pulse-slow` entry and building again made exactly one rule go (`.animate-pulse-slow{animation:pulse 3s cubic-bezier(.4,0,.6,1) infinite}`); the entry was restored before the commit (`cmp` of the committed file with a copy taken before the control printed nothing). The build at the head (`dist-final`) has the same CSS as `dist-after`. No entry whose deletion would change the CSS was deleted, so none had to stay for that reason.

## Not done

- **The grep for `GameModeMeta` found `new-game.md:201`**, a sentence about choosing an "accent" for a new game ("If the engine reuses an existing accent, that's fine…"). It is MC-3's file and not one of the allowed `:222-223` lines; it reads no field, so it does not block the deletion. Left for MC-3 (below).
- No check above the brief's was run (no `/deslop` or review pass: both need a subagent, and this run allows none).

Departures from the brief, each decided on the evidence named:

- **`glow` deleted.** The brief says `glow` is used and stays. At the base no file names `animate-glow` (the census's broad hits for `-glow` are `pkm-glow`, `ygo-glow` and `brand-sheen-glow`), and the built CSS has no `@keyframes glow` or `.animate-glow` before or after. The byte-identical CSS is the proof the brief asks for.
- **The step prints vitest's counts**, so proof 5's "the log shows vitest's file and test counts" is visible in the run's output; on success the log file itself is removed with the folder, as before.

## Breaks for other units

- **MC-3:** `.claude/commands/new-game.md:222-223` still write `blurb` and `accent`, and `:201` still tells the author to pick an "accent", a field that no longer exists. With FE-4 merged, a `/new-game` that follows the template writes two fields `GameModeMeta` no longer has, and `tsc` fails on them.
- **FIN-4 (PLAN §4.9 #113):** storage calls outside my files that can throw where storage is blocked: `frontend/src/games/finance/SettingsPopover.tsx:30` and `:39` (read at first render, no `try`), `:63` and `:70` (writes, no `try`), and `frontend/src/hooks/useFinanceSounds.ts:46` (`window.localStorage?.getItem` when a sound plays; `?.` does not catch a getter that throws). Every other storage call in `frontend/src` (`gameStore.ts`, `discoveryStore.ts`, `IntroScreens.tsx`, `EnginePicker.tsx`, `roguelike/visit.ts`) is inside `try`.
- **The twelve test files whose own storage shim is now unneeded** (the unit that next edits one may delete it; T3, W12, deletes what is left): `src/stores/discoveryStore.test.ts`, `src/stores/gameStore.test.ts`, `src/components/draft/IntroScreens.test.tsx`, `src/components/lab/EngineRack.test.tsx`, `src/components/lab/EnginePicker.test.tsx`, `src/hooks/usePokemonGame.test.ts`, `src/pages/PKMGameView.test.tsx`, `src/pages/MCGameView.test.tsx`, `src/pages/HSGameView.test.tsx`, `src/pages/FrontDoor.test.tsx`, `src/pages/SCPGameView.test.tsx`, `src/games/finance.test.tsx`. Each still works: it installs its shim in its own `beforeEach`, after the setup file's. `gameStore.test.ts` and `IntroScreens.test.tsx` also install a blocked or throwing store on purpose; that part of theirs stays.
- **Every board unit that adopts `ActionLog` (CATS-8 first, W5):** the log may now be mounted with `[]` before the state loads. `LOG_LINES_AT_REST` is exported from `ActionLog.tsx` but not from the kit's `index.ts` (FE-1's file); a board that needs it imports it from `components/draft/ActionLog` or asks the coordinator to add it to the index.
