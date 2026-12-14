# The join checked: block world's two lines in `yard-combo` (2026-12-13)

The independent check of the join reported in `yard/notes/combo.md`, at `yard-combo` head `770ce957b`. I built none of
it and changed no tracked file but this one. Every line below was run or looked at; a guess says so. Scratch (logs,
screenshots, tools, notes) is in `yard-combo-scratch/checker/`, outside every checkout; paths below are relative to it.

## Verdict

**The join holds for block world.** It plays a whole Act 1 by the mouse with the money on the bar at every page, the
map shows every stop's kind ahead, it is heard, a reload comes back where it was, and a run started on Codex's pinned
build continues in the joined build with the same state. Her Mark, Mothlight and the two new text games play. Every
suite I ran is green. The release pins are Codex's, byte for byte.

What a line had that the head has not: **Codex's Beast** (v0.5 on the pen, its 37-file 3D client and cast, the
press-choice fix). It was taken out by the join's plan (the trunk's cage kept whole). The shelf still serves Codex's
Beast from its pin, so no player loses it, but the head cannot open the Beast at all.

## Findings

| # | Worst | Side | What | Proof |
|---|---|---|---|---|
| 1 | 2 | Codex | The Beast cannot be opened in the joined build. Codex's `yard/games/beast/client/` (37 files: the 3D stage, cast and skin, cards only by drag), `mechanics/pen/*`, the `pressView` fix (`1dc2b7f5e`) and its tests, and Codex's 179 `art-runs/yard-beast` paths are at the trunk's state. The 3D Beast the owner asked for lives only in history (`a79c75b48`). The shelf keeps v0.5 through the pin `d6710594b`. The plan chose this (`combo-plan.md`), and the join report names it; the cage's T7 must take the cast back from `a79c75b48`. | `pnpm yard play --game beast --build --port 4993` printed `ManifestError: beast has no client: yard/games/beast/game.json names none, and yard play needs one`. `codex-class.tsv`: under `yard/games/beast`, 48 paths at the parting's state, 13 deleted, 14 merged, 2 equal to Codex's (`cover.webp`, `release.json`) |
| 2 | 1 | the pool stage | A3 meets 8 conflicted files when it takes the join (below). Its guard measures from where it last met the trunk (`run/guard.ts`, base = merge base of the trunk and the stage's head). If A3 merges `yard-combo` before the trunk holds it, that base stays `f364e58e6`. Then A3's diff touches all four `release.json` (fault `pin.moved`, `run/pin.ts`) and 2,489 paths (`path.outside`). Once the trunk holds `yard-combo`, A3's diff touches no pin. So land the join on the trunk first. | In the trial: `git diff --name-only $(git merge-base yard-trunk yard/delve/A3) -- 'yard/games/*/release.json'` printed the four pins. `git diff --name-only <base> \| wc -l` printed 2489. `git diff --name-only yard-combo -- 'yard/games/*/release.json' \| wc -l` printed 0 |
| 3 | 1 | the trunk | `yard-combo` was cut from the trunk at `f83252e9d`, and the trunk has moved 136 commits since, to `f9612e215`. One of them is `test(beast, delve): harness HW mends the faults their pins held`. They merge cleanly. | `git log --oneline f83252e9d..yard-trunk \| wc -l` printed 136. `git merge-tree --write-tree --name-only --no-messages yard-combo yard-trunk` exited 0 with no paths |
| 4 | 1 | both (pre-existing) | The sim's expert loses Act 1 on Regular on every seed I tried. The joined head and Codex's pin `82c364ec4` play the same keys, so the join did not cause it. On a guided route the expert reaches the boss and loses there. This runs against the owner's "the expert walks Act 1". It is a matter for block world's tuning (A3, T5), not for the join. | `tools/probe.ts 1 16` on the head: 16 of 16 seeds `end="lost"`. On `codex-pin`, seeds 1 to 6 lost with the same key lists (seed 5 took 162 keys on Codex's pin, 149 on the head) |

The join's own "Not done" list stands as it wrote it: block world fails the intro, scene and seam gates
(`screen.intro-read`, `screen.intro-pictured`, `content.act-seams`, `screen.scene-shown`) until the owner's story ask
is filed as a row, and `page.credits-shown` fails because delve names no wiki. Neither line's `game.json` names a wiki
for delve (`git show <each>:yard/games/delve/game.json`). I did not rerun those gates.

## 1. Nothing of either line is lost

- **Release pins**: `git diff hyperdraft-yard-design-64a80661 yard-combo -- 'yard/games/*/release.json'` printed
  nothing (exit 0).
- **Every path Codex changed** since the parting `1a541e848`, 443 paths, is classed by the blob in `yard-combo`
  (`codex-class.tsv`). 157 equal Codex's and 45 are merged. 228 are at the parting's state and 13 are deleted. All 241
  of those are the Beast's (finding 1), except `docs/yard/beast/style/references.json`, which the join decided.
  Outside the Beast, nothing of Codex's is lost.
- **Every path the trunk changed**, 2,142 paths (`trunk-class.tsv`): 2,103 equal the trunk's, 38 are merged, and 1 is
  deleted: `games/delve/client/intro.ts`, at the owner's ask through Codex.
- **The digests**: `git diff --stat f83252e9d yard-combo -- yard/packages/sim/test/trace yard/packages/sim/test/text`
  printed nothing, and the same against `yard-trunk` (`f9612e215`) printed nothing. No line moved.

Codex's rows (`combo-codex.md`), where each was found:

| Row | Found by |
|---|---|
| Deliberate drops (shell) | Browser: a click on a hand card left the revision at 1. A drag let go back over the hand left it at 1. A drag onto `block:0` made it 2, with 1 card on the row (`tools/drop.ts`). `pnpm shell:test` passed |
| A game draws its own 3D stage | Browser: `canvas[data-cinema]` "title" and "fight" on block world, and the voxel stage in every fight shot. `?nowebgl` falls back to the 2D voxel stage (`extra/nowebgl-fight.png`) |
| A save survives a content change (`migrateSave`) | Browser, carried from Codex's pinned build (section 2) |
| `paid?` for refund cards; `*word*` in italics | Files equal to Codex's; shell suite green |
| Block world: 3D title and fight, story taken out, King's Miners, shorter words, hook and cover | Browser: the 3D title, then the first page "Choose a starting card" with no page drawn over, and the ending "The King’s miners got through." `game.json` holds Codex's hook and cover |
| Her Mark: deliberate drops, 3D Harrow, skin choice removed, hook | `e2e/act1.spec.ts` "a won Act 1 run, every action clicked" passed on the joined client (seed 10, 498 actions, 10.8 min) |
| The Beast: T7 lane, press fix, cards by drag, 3D stage | **Lost** (finding 1). Hook and cover kept |
| Mothlight | Browser: title to its first fight's reward (section 3) |
| Front door, shelf, landing | 43 `frontend/` and `scripts/` paths equal Codex's |
| Wikis (`pages.ts` merged with the trunk's Credits tile) | `pnpm game --game four-dollars`: `wiki check: 375 pages` ok |
| Sim and core (`hardEffect`, strategic drafting), stage texts | Files equal or merged; `harness shapes and briefs` 93 passed; fast tests green |
| Build script, lock | `scripts/roguelike/build-yard.sh` equals Codex's; `pnpm typecheck` clean with `three` installed |

The trunk's rows (`combo-trunk.md`), where each was found:

| Row | Found by |
|---|---|
| G2 bar: gold, depth, ore, deck, stats | Browser: the bar's gold was equal to the engine's after each of 162 keys at 1024 px, 115 at 1440 px and 60 at 2560 px, with 0 off |
| G2 map down from the house, the harder way marked | Browser: `play-1440/006-run.png`, `play-1024/012-run.png` |
| G2 fight: hint, plates, opening line | Browser: "Drag cards onto blocks." beside WORK; the boss's caption |
| G2 forge, trader, rest | Browser: raises taken on rewards (`mech:course:raise:*`, sound `forge.raise`); two traders; the rest shown as "+21" on the bar at the boss (`play-1024/014-fight.png`) |
| G2 peek, stats drawer, keepsakes, won counts and credits | `games/delve/client tests` 548 passed (inside `pnpm game --game delve`) |
| G5 sound and credits | Browser: the audio context "running" after the first press. 30 kinds of sound were logged; the beds were meadow, boss and ending. The CREDITS page lists the CC0 beds (`extra/credits.png`) |
| HV device flags, won reload | Shell suite; delve client suite |
| Her Mark tuning, Beast cage, last-train, only-skating | Paths equal to the trunk's; the text games play (section 3) |

## 2. Block world plays whole

Built and served by `pnpm yard play --game delve --build --port 4990`. One headless Chromium with WebGL (SwiftShader).
The title's buttons were clicked. The sim's expert chose fights and rewards on a headless copy, and I chose the route
(a trader, then a bench, then a fight: `tools/guided.ts`). Each key was made on the page by its own gesture: a card
dragged to its block, a button clicked (`tools/play.ts`, `packages/shell/gfx/drive.ts`).

| Run | Played | Money | Covered or off-window controls | Reload | Errors |
|---|---|---|---|---|---|
| 1440×900, seed 3 (`play-1440/`) | Act 1 to the boss: 4 fights, 2 traders (a card removed for 75), 4 raises, the rest, the Great Tor, the lost ending | 0 of 115 keys off the engine | 0 | CONTINUE came back to the same place on reward, fight, map and trader | none |
| 1024×768, seed 5 (`play-1024/`) | Act 1 to the boss: 4 fights, a trader, a bench, 5 raises, the rest (+21 health), the boss, the lost ending | 0 of 162 off | 0 | same place ×4 | none |
| 2560×1440, seed 3 (`play-2560/`) | 60 keys: 3 fights, a trader, 2 raises | 0 of 60 off | 0 | same place ×4 | none |

At every map page, every stop ahead shows its kind as a glyph. The paths are drawn, the legend reads Fight, Trader,
Bench, Hard fight, Rest, Boss, and the harder ways carry "Harder" and "+3" ore. The 3D stage, the plates, the row, WORK
and the hand sit apart at all three sizes. My check sampled 25 points of every visible control, and each control was
hit at some point of itself.

**A run saved on Codex's build, continued on the joined one** (`tools/carry.ts`, `carry/`). I built Codex's pin
`82c364ec4` in a scratch worktree and served it on port 4991. A run was started there by mouse, and its storage
(`yard.delve.save`) was taken mid-fight, with two cards on the row (key 6), and again on the map (key 20). Each was put
into the joined build's storage. The title then offered CONTINUE, and pressing it opened the same page with the same
health, gold, deck and legal keys (`same as the old build: kind,hp,gold,deck,legal`). From each, 25 more keys played on
with the bar's gold equal to the route's. The old build's bar showed no gold; the joined build's shows 99 and 114.

## 3. The other games

- **Her Mark**: `YARD_E2E_PORT=4995 npx playwright test e2e/act1.spec.ts -g "a won Act 1 run"` gave `1 passed
  (10.9m)`. It clicked a whole won Act 1 (screens title, encounter, reward, board, fence, study, seam, over).
- **Mothlight**: `pnpm yard play --game mothlight --build --port 4992`, then `tools/onefight.ts`. The 3D title showed
  NEW RUN and SETTINGS. The intro was drawn over the page and SKIP was pressed. Then the reward, its first fight (the
  3D crab at Glass Harbour, `moth/4-fight.png`) won, and the next reward. No errors.
- **The Beast**: does not open (finding 1).
- **last-train, only-skating**: `pnpm play --game <id> --seed 1` with plays and end turns. Both won the first fight
  (gold 99 to 114) and reached day 2 (`text-*.log`).

## 4. The suites, run by me

| Suite | Last line |
|---|---|
| `pnpm typecheck` | `typecheck: 44 projects clean` |
| `pnpm game --game delve --workers 1` | `pnpm game: ok in 569.4 s`. It includes delve client `548 passed \| 1 expected fail`, harness tests 556 passed, briefs 93, intake 140, ledger check ok, and fast tests `5562 passed` |
| `pnpm game --game four-dollars --workers 1` | `pnpm game: ok in 931.5 s`. Fast tests had 1 fail under load, `protocol/test/truth/properties.test.ts`, which the loop ran again alone: `2 passed` |
| `harness/test/stage` | `Test Files 6 passed (6); Tests 81 passed (81)` |
| `harness/test/lanes-run` | `Test Files 7 passed (7); Tests 31 passed (31)` |
| `harness/test/dryrun` | `Test Files 5 passed (5); Tests 43 passed (43)` |
| `pnpm shell:test` | `Test Files 67 passed (67); Tests 392 passed (392)` |
| Trace and text digests against the trunk | no line moved (section 1) |

## 5. What the pool stage will meet

I made a detached scratch worktree at `yard/delve/A3` (`c4d8efaa1`) and ran `git merge --no-commit --no-ff yard-combo`.
It exited 1. Then `git merge --abort` and the worktree removed. `git merge-tree` lists the same 8 paths:

| File | Hunks |
|---|---|
| `games/delve/client/facts.tsx` | 2 |
| `games/delve/client/index.tsx` | 3 |
| `games/delve/client/table.tsx` | 2 |
| `games/delve/client/test/facts.test.tsx` | 1 |
| `games/delve/client/test/fight.test.tsx` | 2 |
| `games/delve/client/test/map-run.test.tsx` | 1 |
| `games/delve/client/test/words.test.tsx` | 1 |
| `games/delve/content/words.ts` | 1: A3's `opening: "Take one before they reach your door:"` and `relic: "keepsake"` against Codex's `opening: "Choose a starting card"` |

Also ahead of A3:

- Its pool moves the content hash (`2506a6befbc5ae28`, `combo-trunk.md`). The join's guard `175b1d3f4` then fails
  until `migrateSave` learns the released hashes.
- A3's client still writes "King's Folk" in comments (`course.tsx`, `table.tsx`, `fight.tsx`) where Codex's content
  says Miners.
- Finding 2: land `yard-combo` on the trunk before A3 takes it.

## Not checked

- A won run: no seed I tried reached it, so a won ending and its reload were not played.
- `pnpm gfx:input` for delve and Her Mark, and Her Mark's resize sweep. The joiner ran them; I did not rerun them.
- The intro, scene and seam gates, and `page.credits-shown`, for delve. Both are carried from the join's report.
