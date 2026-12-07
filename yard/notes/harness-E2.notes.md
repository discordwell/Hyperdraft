# harness E2: the anchor game (notes)

2026-12-07. Unit E2 of docs/yard/harness/BUILD.md section 3.

## Log

- Read worker.md, BUILD.md section 0 and E2, DESIGN.md preamble and 3.8.
  No owner-late-notes.md at start.
- Anchor content read with git archive of tag yard-anchor (17a6f39b) into a
  scratch folder outside the repository.
- content-noir differs between anchor and trunk in 13 src files (act1 boss,
  cases, elites, hooks, leads, spine; act3 enemies; economy; examples;
  flags; index; relics archetype and neutral) plus tests.
- packages/content-anchor made: src/ is the tag's content-noir/src copied whole; only index.ts's header
  and two export names changed (noir -> anchor, noirAct1 -> anchorAct1). Typechecks on the trunk's
  engine with no other change. contentHash = d1d0edd40a08017c, the same on the anchor build's own
  core (scratch tree) and on the trunk's: the content is the commit's to the byte.
- The tag's own wine-cellar example passes on the trunk engine.
- Shipped expert at the tag vs trunk, compared programmatically (EVAL_WEIGHTS, T2_DEFAULTS, RUN_TABLE,
  BOT_DEFAULTS): one number differs, eval drunkLater 0.7 (tag) vs 0.9 (trunk, 6eb2895b).
  players/expert-shipped.json pins all 34 leaf weights, 7 search numbers and the run policy table.
- Player code on trunk not at the tag: bb7ab4f5 (T2's closing-line search) and the scry answer
  rewrite of 3169ccba. Neither is a weight; listed in anchor.md.
- Engine commits since the tag that change play: 5e0b7061 (just in, rule 54), 3169ccba (one-panel
  scry, short-pile shuffle), 097dcbb1 (rule 90's last clause). 0ac03cde changes names only (trace
  outcomes identical, per its message).
- bin/baseline.ts: resumable JSON-lines rows, 2 workers by default. Smoke: 6 seeds, 3.3 s a run a
  thread. Measurement started ~06:30 UTC: the 220 measured seeds, then dev[0..1000)+confirm[0..1000).
- The tag's examples: content-noir's wine cellar + the wiki's 57 (packages/wiki/src/examples at the
  tag), copied to packages/content-anchor/examples with imports re-pointed and the old scry answer
  typed through unknown. On the trunk engine 53 of 58 pass; 5 fail, each traced: exposed-rounds-down
  and on-fill-and-swap (5e0b7061 just in), scry-and-the-window and scry-stacks (3169ccba one-panel
  scry), empty-piles (3169ccba short-pile shuffle). The trunk's wiki changed the same examples in
  those same commits. test/anchor.test.ts: 66 tests pass; a heal changed in src fails the hash test.
- Tag content fault the trunk fixed in 3169ccba's content part: Hale's lamp swap missed Harrow
  Endures, Alone. Kept in the anchor.
- Measured rate on the trunk: ~9 runs a minute at 2 workers under load 8-11, so about 550 runs fit
  in an hour, not 2000. The chained 2000-seed phase will be stopped at the hour.
- Scratch trees for tracing (outside the repo): the tag itself; the tag + 5e0b7061 (core+sim src);
  the tag + 3169ccba + 097dcbb1. Each applies cleanly; core typechecks in both.
- RESULT on the 220 measured seeds (trunk e0d213af, 2 workers, 17 min, 7.7 s a run a thread):
  dev[0..120) won 6, ended in Acts 1/2/3 24/68/28 (then 2, 35/69/16); confirm[0..100) won 0,
  20/69/11 (then 0, 30/66/4). Wins 6/220 (2.7%) inside then's [0.25%, 3.25%]. Through Act 1
  176/220 (80.0%, [74.2, 84.8]) OUTSIDE then's [64.1, 76.1]; now minus then +9.5 [1.5, 17.5].
  So the difference must be traced. Stopped the chained 2000-seed phase after 10 rows.
- Tracing, 2 workers, same 220 seeds, paired: (1) the tag build itself (does the measured number
  reproduce here?), (2) the tag + 5e0b7061 just in, (3) the tag + 3169ccba + 097dcbb1 scry.
  Started 12:28 UTC.
- The tag build itself (scratch, its own engine, bot and bin: sim-runs --skill expert --hard, 2
  workers) reproduces the record exactly: dev[0..120) 2 won, 35/69/16; confirm[0..100) 0 won,
  30/66/4. The measurement is deterministic here, and the confirm number taken at d8434ddd holds at
  the tag. Paired over the 220 seeds, trunk vs tag: through Act 1 +9.5 points [4.1, 15.0] (30 seeds
  gained, 9 lost); wins gained 4, lost 0.
- Fourth arm queued: the tag + bb7ab4f5 (closing-line search), for the player's share.
- The tag + 5e0b7061 alone (just in, rule 54; core+sim src): dev 3 won, 25/72/23; confirm 0 won,
  22/70/8. Through Act 1 173/220 (78.6%, [72.8, 83.5]): outside then's interval by itself. Paired
  vs the tag: +8.2 points [2.9, 13.4] (27 gained, 9 lost); wins +1. Trunk vs tag+just-in: +1.4
  [-2.5, 5.2] through Act 1 (11 gained, 8 lost), wins +3, gained 0 lost: the rest is not told
  from zero. TRACED: the move through Act 1 is 5e0b7061.
- The tag + 3169ccba + 097dcbb1 (scry): 2 won, 159 through Act 1: +1.8 [-1.5, 5.1] (9 gained, 5
  lost). The tag + bb7ab4f5 (closing line): 2 won, 157: +0.9 [-0.3, 2.2] (2 gained, 0 lost).
  Parts sum +10.9 against the whole +9.5. Sim time in all: about 63 minutes at 2 threads (trunk 17,
  tag 13, just in 12, scry 6.5, closing line 6.5, plus the 10 stray rows). No more trunk seeds were
  run: the hour went to the paired trace, which the check needs once a share falls outside.
- harness/fixtures/anchor.md written with the trace and what it means for checks on the anchor.
- Tests: packages/content-anchor/test/anchor.test.ts 66 pass (2 s); baseline.soak.test.ts 1 pass.
  tsc -p packages/content-anchor and tsc -p tsconfig.test.json clean for these files.
- No owner-late-notes.md at the end either. Core and sim had no uncommitted change while measuring.

## Unit check (BUILD.md E2)
- Typechecks: passed.
- The tag's examples that still apply pass: passed (53 of 58; the 5 others fail for named changes).
- Wins inside the build's interval: passed (6/220, 2.7%, in [0.25, 3.25]).
- Reach through Act 1 inside: failed (176/220, 80.0% [74.2, 84.8], against [64.1, 76.1]).
- Difference traced to a named engine change in anchor.md: passed (5e0b7061, rule 54, +8.2 alone).
- pnpm game green at the merged head: not run (the integrator's; the package is not yet in the
  vitest projects or the typecheck script).
