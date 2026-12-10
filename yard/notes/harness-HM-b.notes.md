# HM-B notes (running)

Unit: the intro's pictured screens, the names check against titles, the built step's skips, the text floor with Names on.
Branch yard-hm-b, cut from the trunk at 8fa4e2294. Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/b/

## Log

- Read the asks (beast T2-entry-titles, T2-intro-pictures; delve T2-intro-pictures, T6-built-skip), harness-HL.md,
  harness-HL-check.md, harness-HK.md. T2-lane-verdict is not this unit's.
- Item 3 (T6-built-skip) reproduced on a scratch copy of the example style (yard-hm-scratch/b/repro/built-skip.ts):
  map.house.scene rendered nothing and the build's report never named it; with prowler.vox renamed after the build,
  check/built.ts `builtFacts` threw ENOENT on figures/prowler.vox. Fixed: BuildReport.skipped (every model, scene and
  stray file not rendered, with why; planned when the style's table lists the picture), `skippedLines` prints them and
  gives exit 1 for a planned one; the record keeps `sources` (a hash of each model and scene), and `recordStale` makes a
  renamed or changed model a reported fault (builtFacts returns its error). Tests red before, green after: built.test.ts
  "what the build does not render" (3), check/built.test.ts "renamed after it was built" (plant art.built-stale, which
  needed a line in harness/checks/art/built.check.ts: the plant's id).
