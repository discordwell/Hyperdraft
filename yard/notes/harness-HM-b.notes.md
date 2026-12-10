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
- Item 2 (T2-entry-titles): tools/research/titles.py (lint, check; titles/<list>.json with from and read a file or a
  title; names compared with case, accents, punctuation and a leading article dropped; belongs/own.txt never listed).
  run.ts `gameNames` (manifest title, the bible's name/title strings, the pack's, the client's name:/title: props) and
  listVerdict("names") runs belongs.py on the words and titles.py on the names. Plant research.titled-name ("the
  Doorman" listed, "the Doorman's Key" passes); fixture titles/index.json. research.test.ts: 2 new, red on the base
  run.ts. On beast's real bible (gameplay lane copy, scratch, five titles draft-4 dropped): 125 names, no hit; with the
  Porter renamed back to the Doorman, one hit at bible cast[1].name.
- Item 4 (Names on): loops/facts.ts `namesFrames` records one frame of each page kind with `names:on` at every size,
  kept apart in the index (`names`); `FactsSet.namesPages`; screen.text-size reads them and fails a v2 index with
  none (facts.no-names). Plant screen.names-tiny. On the stub: 8 Names-on frames (title to ending), text-size passes
  (smallest with Names on 10.99 px at 1024). words-at-rest budgets leave them out (a test).
- Item 1 (intro screens): game.ts Intro = who, doing and lines | screens (IntroScreen: picture key, IntroLine[] with
  `by`); ShellState.introAt; store.introOn / closeIntro / openIntro(at); press and undo refused behind the intro;
  Escape skips; app/Intro.tsx draws a screen (picture via Art, stand-in when the table has none; lines with speakers;
  SKIP, dots, CONTINUE focused); the page under it inert. Facts: GamePageFacts.intro = IntroFacts (screens, at,
  standIn). Template: three screens. Readers: the question asked of the last screen, earlier screens told; the no-who
  plant carries its own question; the route orders intro pages by screen. intro-read: screens missing, lines undrawn,
  stand-ins. Browser (scratch repro/intro-browser.ts, then gfx/input/intro.spec.ts): 1024x768 and 1440x900, off, light,
  lively, mouse, keyboard, touch: all pass; with the page's inert taken out, "Tab stays in the introduction" fails.
- HK's built footing, measured and left: a feet-based measure (the feet = fixed parts with a cube on the ground in the
  idle; below = how far any cube, loose or fixed, reaches under the feet in world y, times px and cos pitch; kept out
  of render.ts so no picture renders again) was built and run over every pose of the example style and delve's four
  built styles in the graphics lane (122 poses, scratch repro/feet-scan.kept.ts). The old measure flags none; the new
  flags 12, every one a pose meant to leave the feet: the example's prowler attack (7.2 px at 4 px a voxel, a lunge,
  jaw low) and hit (18.7, rearing back), the boss's attack (8.4); delve's defeat poses (wolf 9.2, stone 26.2, crawler
  3.3 and 8.0, a figure lying down) and draft-codex's crawler attack, recover, contact and hungry attack (3.6 to 12.3).
  A rule cannot tell a fist dropped under the feet from a lunge or a fall; HK's answer stands (the lookers look, a
  modeller marks a tool loose). Reverted; not committed.
- The same merge: origin/yard-trunk (beast T2 r2, r3; the briefs test fix) merged at cae1cb609, no conflict.
- The finals step measured (scratch repro/finals-time.ts, a cast of 30, 130 pictures): 211.6 s from nothing, 136.5 s
  with nothing changed. Left: the time is tools/art/finals.ts makeFinals, the painted route's too.
- Browser intro check found the stub's play.spec pastPanels waiting for the page-over to change on a player's page;
  with screens it stays "intro" a screen at a time. Fixed in the spec (58bab1b5f).
- The cold read's route read the fight's labels under the intro before its first line; fixed (778cec1af).
- The words build landed on the trunk (c9db978c6); merged at 356896c7c with no conflict; then the owner's beast rows
  (b5e8062b4). Final runs at the head: typecheck 31 clean; shell 298 + soak 3; screen/readers 192; harness 312; art 74,
  art check 59 (+12 skipped); research 44; delve client 268; gfx and gfx:input on the stub green (37); text digest 101 vs
  101 at c9db978c6, 0 differ; trace 101 played, 0 differ; pnpm game four-dollars 37/38 and stub 33/34, the one step the
  two briefs tests that fail with the temp folder under home (74/74 with the system temp folder; HM-A's).
- Report written: notes/harness-HM-b.md.
