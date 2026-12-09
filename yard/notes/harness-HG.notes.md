# Harness HG: the integrator's running notes

2026-12-09. Branch `yard-hg-a`, the integrator's worktree. Builders' reports: `harness-HG-a.md`, and on their branches
`harness-HG-b.md`, `harness-HG-c.md`.

## Plan

1. Merge origin/yard-hg-b, origin/yard-hg-c, origin/yard-hf, origin/yard-trunk.
2. The builders' leftovers: A's contract patch (figures), FIX duty + `ask` in the shapes, the progress rule's files,
   stops 2 and 3's play items; B's players' lines; C's stop page lines, hover words, shell words.
3. Run everything once at the merged head.
4. Write `harness-HG.md`.

## Log

- Started. A, B, C tips fetched; A already holds yard-hf and yard-trunk.
- Merged B and C (clean; no file touched by two builders). yard-hf and yard-trunk already in. `pnpm typecheck` 27 clean.
- d532cedc3: A's contract patch (figures), doc comment moved to its type; FigureFacts re-exported from game.ts;
  template test holds facts.figures against the page (plant: a wrong glyph fails it).
- 3e6719e61: FIX duty + `ask` in ITEMS (common.js, pasted to the nine shapes); `open` line in briefs names `ask`.
- 36778ae7c: policy.ts and policy.test.ts deleted with their COPY.json entries; page.ts comment names start.spec.
- bcc98b615: stops 2 and 3 name the game as tuned and its other variants by pack names (regression test).
- 9ad72dfc5: advisory lists' lines on the runner page and the stop page (C item 1), with a test.
- c0bf4f176: players' records leave out energy, Drunk, the spend and flags a game lacks (core unusedParts; flags by
  the content's table). The first game's record test (session.test.ts) still holds E3/3 D0 and "nothing placed".
- 3b363ecfd: protocol `spokenName`; the template's engine.name uses it. Test on the first game's walk; template test
  holds no "#n" or arrow in any control's name (plant: the old names fail it).
- 127a022f6: shell words the stub's cold read failed (settings, Regular, chip labels, template status lines).
- Not built from B's list: the story's "No story yet: it starts when the first case closes" (needs a Words member
  for when a game's story starts); the one-line end screen is delve's (it has no ending panels yet).
- 3211e13ee T7-settings-tip; 57504eb4e T7-glyph-break (glyphGroups); f714cdbea T7-title-pages. Each with a test.
  Not built: T7-card-text-fill, T7-keyline-walk, T7-drag-resize (filed during the unit; need the browser).
- Runs at f714cdbea (12:15): suites chain and the fixture's browser chain in the background (scratch hgint/runs).
  gfx stub green 59 s; screen.truth on the stub: 155 pages, 285 figures, 645 controls, no fault. T7 stage checks on
  the stub: every screen gate passes; resize-sweep blind (no gfx:resize run), art.screens and the cold-read list have
  nothing on disk for the fixture.
- Suites at f714cdbea, all green (12:15 to 12:21): unit 233, stage 49, lanes-run 14, machine 42, briefs 73, screen and
  readers 167, story 42 (+1 skipped), intake and stop 69, shell 237, contract (sim) 96, loops 50, play server 29.
- Fixture at f714cdbea: gfx stub green 59 s (24 of 24 plants); gfx:input 14 passed (seed 20 reached every kind);
  pnpm full green (4 runs won by gesture, 3 plants caught) 108 s.
- Text digest of the first game, full (x4c text-shard, 1063010 skipped), at the trunk (scratch git archive with
  node_modules linked) and at the head, one worker each, from 12:22. Then pnpm game, the trace, the dry run.
- Text digest (full, 100 items, 1063010 skipped): the trunk 7be0fcdf0 and the head (f714cdbea's code) the same, every
  line (base 903 s, head 893 s, one worker each).
- 12:38: pnpm game --game four-dollars --workers 2, then the trace in two shards, then the dry run.
- pnpm game (12:37, at c8a74dac6, code of f714cdbea): 37 of 38 in 224 s; fast tests 4015 (+22 skipped), harness 233,
  screen 167, briefs 73, wiki check 360 pages, ledger ok. Failed only the art check tests: the three accepted screens
  were LFS pointers. Pulled those three (`git lfs pull -I` on each), running the loop again whole.
- Trace (two shards): 100 the same, 0 differ, 426 s; 1063010 not recorded, not played.
- Dry run: 28 of 28 in 308 s.
- pnpm game again at 05990553c (same code): ok, 38 of 38, 233.5 s; art check 47 with the three screens pulled.
- Every run done. Report written; branches re-fetched: trunk, hf, hg-b, hg-c all in.
