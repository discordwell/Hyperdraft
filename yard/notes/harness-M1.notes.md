# M1 notes: `art check`

2026-12-07. Unit M1 of `docs/yard/harness/BUILD.md` (wave 2). Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Trunk head fecdac57, clean tree. `harness/checks/` holds only `types.ts` and `registry.ts`; no `plants/` yet.
- Rows pending on M1 in `harness/ledger/rows.json`: L57 (`check:band:art.vibrancy-and-busyness`), L58
  (`check:band:art.hue-spread`, 5 points†), L59 (`check:advisory:art.weather`), L110 (`check:gate:art.coverage`).
  B5.14-skin (`story.one-face-one-person`) is D2's; the likeness measure is shared.
- Targets already in `targets.ts` (H2): `art.hue-spread` (band, reference-matched), `art.hue-margin` (advisory, 5†),
  `art.vibrancy` (band, owner), `art.busyness` (band, owner).
- The art is not in the trunk worktree (sparse). The first game's art run is read from the main checkout's
  `art-runs/yard-noir`, read only, through `--runs` or `YARD_ART_RUNS`.

## What the palettes are

- Kept: B, the pulp palette (`raw/B`, `final/B`).
- Discarded: C (Dark Deco cel; the owner's pick taken back, 36 batch images unused) and B-orange (B cleared, 126
  images unused: "a bit less orange"). `audit-process.md` 2.3: 162 batch images thrown away = 36 + 126.
- The references: B3's 40 pulp covers 1928-36 (`style/B3/ref/covers`, source list `ref/sources.tsv`), measured on
  the art zone (rows 25-95%, cols 3-97%).

## Log
- Built the pixel half `tools/art/check/measure.py` (hue.py's colour method and B3 measure.py's edges, unchanged; a
  matte's pieces and stray pieces; a face likeness), and the TS half: `pixels.ts` (bridge, cache in the OS temp
  folder), `batch.ts`, `game.ts`, `rules.ts`, `check.ts`, `record.ts`, and `harness/cmd/art.ts`.
- Measured, the cast of each palette (model sheets, figures, busts, bystanders; 2 workers):
  B kept: red+orange 26.3%, chroma 20.8, strong colour 36.2%. B-orange: 62.3%, chroma 41.1, 75.9%.
  C: 24.1%, chroma 12.2, 24.2%. The 40 covers' art zone: red+orange mean 34.2% (p90 55.6%), chroma p10-p90
  15.2-39.7, strong colour p10 22%.
- Decision, the hue band: the cast's red-plus-orange share at most the references' mean. No † inside the band: the
  5 points† (`art.hue-margin`) is printed beside, on every band, and decides nothing (H2's split; L136). The other
  bands are printed only: the covers' cool bands are under 1% because ninety years of paper greyed them (B3), so
  "every band within the references' share" would fail any style with a blue coat. Departure from DESIGN 7.3's words.
- Decision, vibrancy: chroma inside the covers' p10-p90; strong colour at least the picked style's measure (raw/B
  cast mean less two standard errors: 33.1%). C fails both: the owner took C back for B's vibrancy.
- Decision, busyness: every plate's band edge share at most the busiest plate of the screens the owner accepted:
  B2's cleared plates ("that's fine") and the kept style's plates (raw and final, since one picture re-encoded
  measures a few tenths apart). Anchor 6.55%. The original B ("so busy") reads 15.8% and 24.9%.
- Decision, consistency: a matte's stray piece at the canvas edge fails (the pilot's corner block); several pieces
  are listed only. The first game's matte gate failed 11 hit poses for pieces (flying hat, papers, bricks) and its
  lookers kept them; looked at, they are props in flight.
- Decision, likeness: faces from busts, and from the top 30% of every figure brought to portrait size; L* and
  gradient maps correlated over shifts, scales and mirrors. The list's bar before any reader has accepted a pair:
  the median likeness of one person's own two paintings (23 such pairs on final/B, median 0.618). On final/B it
  lists 9: Dot's Act 2 figure with Lottie's bust, Dot's League figure with Bridget's bust, Bridget with Rosa (bust
  and figure), and the same-person-other-id pairs (June and her Debtor figure, Leon and his, Ostrow the inspector),
  and Leon with the Mack. Busts alone ranked the young women's pairs 1 to 4 of 351.
- `yard art check --game four-dollars` on final/B: hue, vibrancy, busyness, consistency pass; coverage fails on 6
  (runner, debtor, benny_lusk, hales_shadow borrow another's painting; old_sandhog is the sandhog's; trapped_sandhog
  has none), which is the story audit's list.
- Registered: `harness/checks/art/{hue-spread,vibrancy-and-busyness,coverage,consistency,weather,likeness}.check.ts`
  (one runner, `run.ts`) and eight plants in `harness/plants/art/`. `yard ledger check` exits 0 and lists L57, L58,
  L59 and L110 as ready to bind to them. No refusals.
- Matte rule changed after looking: "pieces > 1" failed 11 kept hit poses; a stray part touching the canvas edge
  (no size floor beyond the matte's 64 px speck) catches the pilot's corner block
  (`rejected/B-orange/char.mugger.idle_v1.matte.png`, stray 1) and passes every kept pose.
- Likeness bar needs at least 3 self pairs: on B-orange one self pair set the bar at 0.262 and listed 174 pairs.
- The references file records measure.py's hash; a reading on another method prints STALE.
- My plants on my own code: (1) coverage let a borrowed painting count for an enemy: the rules test failed. (2) the
  stray-piece fault never raised: the rules test failed. Both restored.

## Finished (2026-12-07)

BUILD.md M1's check, run with YARD_ART_RUNS at the main checkout's `art-runs/yard-noir` (read only), 2 workers:

| Line | Result |
|---|---|
| One verdict for a batch | passed: `pnpm yard art check <dir>` prints PASS or FAIL per batch; exit 1 when one fails |
| It fails the two discarded palettes and passes the kept one | passed: raw/B PASS; raw/B-orange FAIL (hue 62.3% against 34.2%; chroma 41.1 over 39.7); raw/C FAIL (chroma 12.2 under 15.2; strong colour 24.2% under 33.1%) |
| It prints each style's red-plus-orange share | passed: B 26.3%, B-orange 62.3%, C 24.1%, beside the discarded palettes and the references' 34.2% |
| The likeness list names the pairs of the old cast that share a face | passed in part: on final/B it lists Bridget with Rosa, Lottie with Dot's Act 2 figure, Bridget with Dot's League figure (9 pairs in all); June's pairs with the other women (0.59 to 0.60) sit just under the bar (0.618), and the busts-only ranking puts them 2nd and 4th |
| A drawn stand-in for an enemy fails coverage | passed: the Nightbird's pictures dropped, coverage fails naming enemy/nightbird "draws a stand-in"; a card dropped is listed only |

Tests: `vitest --config tools/art/check/vitest.config.ts`: 23 of 23 with the art named (28 s cached), 13 pass and 10
skip without it (1.2 s). `tsc -p tools/art/check`, `tsc -p harness`, `tsc -p tools/art` clean. Harness tests 57 of 57.
No `notes/owner-late-notes.md` at the end.
