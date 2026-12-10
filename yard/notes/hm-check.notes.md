# HM check: running notes

Checker and merger of HM-A (`yard-hm-a`) and HM-B (`yard-hm-b`). Scratch: `yard-hm-scratch/a/check/`.

## Log

- 06:05 Started. Base of both branches `c9db978c6`. HM-A head `53fd6cf36`, HM-B head `cb0b67dfb`, trunk `8505dccdf`.
- 06:06 Merged origin/yard-hm-b into yard-hm-a (6d7e9cc83): no conflict, A and B touch disjoint files; origin/yard-trunk
  (8505dccdf) already in through B. `pnpm typecheck` 31 clean at 6d7e9cc83.
- Suites at 6d7e9cc83 (bin/suites.sh, logs/merged1-*): stage 62, lanes-run 24, machine 42 so far.
- Scratch machines (bin/machine.sh): a bare remote cloned from the repository at yard-trunk, a sparse trunk checkout,
  the shared four made by the OLD code's `stage lanes --make`, lanes.json as the live one (yard-trunk, origin) plus a
  loop and bench a loaded machine can run, the live words record, the live run folders (beast, delve; four-dollars has
  none on the trunk) committed. Live records today: gameplay held by delve T3, graphics by beast T6, words free (last
  beast T1), harness none. The scratch machines start the same two stages with the old code.
- m1 (merge mid-stage): old code started delve T3 (gameplay) and beast T6 (graphics) and checkpointed one file each;
  HM merged into the trunk; `stage lanes` reads both holds and two spares, "not adopted yet"; `--adopt --dry` wrote
  nothing (snapshot equal); `--adopt` moved no worktree, head or branch; a second `--adopt` "nothing to adopt", snapshot
  equal. The lanes' own old code after adoption: `stage where` from the lane fails "lanes.json names no worktree for the
  gameplay lane" (no write). Briefs run `stage where` from the trunk checkout, which is new code.
- m2 (an old end in flight across the merge): DEFECT. Old `stage end T3 --game delve` was in its loop when HM merged and
  `--adopt` ran; it finished under its old code, merged and pushed, and wrote `lanes/gameplay.json` free (old path).
  delve's own record still said held by T3: `stage lanes` showed it held, and `stage start T4 --game delve` was refused
  `lane.held ... held by its stage T3`. Re-adopting removed the old file and kept the stale hold. Fixed f4bbe7c7d:
  readRecord reads an own held record as free when an old-path free record ends that hold (same game and stage,
  ended after it started, config adopted); adoptPlan writes it so. Test red on 6d7e9cc83 (redgreen worktree), green 11/11.
- Lock format across the merge (bin/../lockmix): a new-code holder of trunk.lock ("pid token") is broken by an
  old-code waiter, which reads NaN as a dead holder: old went in 1.5 s into new's 4 s hold. The reverse waits. Not
  fixed (only old-code processes in flight at the merge do it); the maintainer merges between advances.
- m3 (the same in-flight scenario at f4bbe7c7d): after the old end, `stage lanes` reads delve's gameplay lane free, last
  T3; `stage start T4 --game delve` holds it; the old file is folded and removed at that start.
- Item 6 (wt, a scratch worktree of m3 at f4bbe7c7d): titles/check.json with "The Doorman", "The Lonely Room", "The
  Counting Engine"; beast's villain renamed "the Doorman", the guard "lonely ROOM". `research.names-list` (advisory,
  pass) lists exactly those two; "the Counting Man" not listed; `research.names` fails on them. delve (no titles
  folder): "its names are held to none", titles.py exit 0 "nothing is asked".
- Item 2 (item2/briefs.ts): writeBriefs for two scratch games, T2 T6 T3 A3 G2, first and fix rounds, repo m1: 200
  briefs, each names one `stage scratch` command, 200 distinct folders, each made, keyed by game/stage/round/part,
  none inside a worktree. With scratchPart returning nothing for the referee, briefs.test.ts's scratch test fails
  ("T2 first p0 referee").
- Item 3 (m3): beast T2 took the spare harness lane; a checkpoint; `pnpm yard check --stage T2 --game beast` in the
  lane's yard: 16 checks pass, verdicts written to m3/lanes/beast/scratch/checks/beast/verdicts/T2.json; lane status
  empty; `stage end` merged, the trunk took the one file.
- Item 4 (wt, a scratch copy of lanes-run/back.test.ts, uncommitted): yard new, to stop 1, intake, `yard back --to
  T2,T6,T3 --keep T3`, then dry.t4 failing every round: T4 r6 stepped back to T3; T3 r3 opened `following`, briefs
  critic-bold, critic-buildable, critic-rows, referee, revise (no drafts), each with "## Sent back" naming LN2, LN3,
  what changed, and "stepped back from T4". logs/item4-report.md.
- Suites at 6d7e9cc83 (+ the fold fix for those run after 06:16): dryrun 29, shell 298, art tools 74, research 44;
  pnpm game four-dollars: harness 313, briefs 76, screen 192, art check 59 (+12 skipped), wiki ok.
- Item 7 (wt, scratch copies of delve's draft-1 built style): `pnpm art:build --game delve hmcheck` with
  scenes/map.house.scene and scenes/notes.txt: exit 0, "not rendered: 2", each named with why. A copy whose
  delve_wolf.vox has no pose: exit 1, "FAIL: 1 file the style's table plans made no picture". After the build, the
  model renamed: `yard art check <finals> --game delve` reports "built: the batch is older than its models ...
  figures/delve_wolf.vox is no longer in ..." as a fault, no throw (the batch fails coverage anyway: a partial draft).
- Item 9, wiki: `wiki:build` at the HM head and at the trunk 8505dccdf (m1's words spare): 365 files each, diff -r empty.
  No file of the first game's packages differs (git diff 8505dccdf..HEAD over core, content-noir, sim, protocol,
  mechanics, client, wiki, players, games/four-dollars: empty, before 374d365b5).
- Suites at 6d7e9cc83 done: pnpm game four-dollars ok 269 s, stub ok 248 s (2 workers).
- m1 ends, started in the same second: beast T6 merged and pushed (gfx skipped, no client). delve T3 FAILED its loop:
  `pnpm game --game delve` at 2 workers, 3 tests of packages/content-noir/test/card-close.test.ts (the words build,
  on the trunk since c9db978c6) read art-runs/yard-noir/final/B on disk; a lane checks out yard/ and docs/yard/
  only. The live lanes are the same (none holds yard-noir/final/B): every gameplay-lane end of any game fails there.
  Fixed 374d365b5: painted() also reads the commit's tree (git ls-tree). Red 3/12 in m1's delve lane, green 12/12
  there and in the full checkout.
- B3 (m3): beast's free gameplay lane folder removed by hand: `stage lanes` "its worktree is missing"; `stage start
  T3 --game beast` refused `lane.missing ... its record stays until the worktree is back`; `--install` and `--adopt`
  do nothing for it. Fixed 8e423e43e: a FREE lane whose folder is gone has its record dropped (git worktree remove of
  that one entry, no force) and is taken or made again; a held one stays lane.missing. Test red on 6d7e9cc83+fold,
  green 12/12.
- m1 again, after HM with the fixes merged into its trunk (as the maintainer would): `stage end T3 --game delve` (the
  stage the old code started) merged and pushed; pnpm game on delve at 2 workers green in 260 s; the trunk holds all
  four checkpoints of both stages (two before the merge, two after); the remote is the trunk.
- m3 again, with the fixes: `stage start T3 --game beast` says the gone lane's record is dropped and takes the spare
  words lane. B2 on m3: `stage end T3 --game beast` twice in one second: one merged; the other threw "git branch -d
  yard/beast/T3: error: branch not found" after the first had merged. The record ends free, the commit on the trunk.
  Pre-existing (the same lines in the old endStage); one game's advance never runs twice at once.
- Merged origin/yard-trunk (09a072843: delve T3 r3 records, LN62) into yard-hm-a at 9c6491f98, clean.
- m1 Part B/C (bin/m1-games.sh, m1/games.log): delve T4 and beast T3 started at once: delve on its adopted gameplay lane,
  beast took the spare that was the shared harness lane; delve T5 refused `lane.held ... held by its stage T4`; two
  checkpoints each; both ends started in the same second: both merged and pushed, beast's end "the trunk moved while
  the loop ran; merging it again"; 4 stage commits, none missing from the trunk; the trunk moved by fast-forwards only;
  remote = trunk. four-dollars A1 took the last spare (the shared words lane); stub T2 had none: "stub's gameplay lane
  is made: 141 MB checked out, sparse (yard, docs/yard)", installed by `pnpm install --frozen-lockfile` (1 s, pnpm's
  store), start 3 s, 394 MB with modules. `pnpm game --game stub --workers 2` in that lane: ok in 275 s.
- T1.architect.md: HM-B's line added (82d9e21bb); briefs 76 pass.
- Item 8 (the stub's facts from `pnpm gfx --game stub` at the head, YARD_GFX_PORT 4917, one browser: 33 frames, 8 with
  Names on, 26 of 26 plants): as recorded, text-size, words-at-rest and words-at-rest-fight pass; the index without
  its Names-on frames: text-size fails "the facts hold no frame drawn with Names on"; a word on the fight page drawn
  with Names on set to 6 px at 1024x768: text-size fails "the smallest words drawn with Names on are 6 px"; the
  words-at-rest verdicts are byte-equal across the three. At the trunk (m2's words spare, 8505dccdf): 31 frames,
  words-at-rest-fight "90 fight pages, the most words at rest 12 against 30", the same as the head.
- Item 5: `pnpm gfx:input --game stub --workers=1 intro.spec.ts layers.spec.ts play.spec.ts` (port 4917): 10 passed.
  My own probe (wt/yard/packages/shell/gfx/hm-probe.ts, scratch): both sizes x off/light/lively x mouse/touch: one
  screen at a time with its own lines only and 3 dots; picture drawn as the stand-in and the facts say standIn; the
  picture's box the same on every screen once its entrance ends (measured mid-entrance it moves 3 px: the 6 px rise);
  19 controls under it, all in an inert subtree, a press where each stands lands on the intro; e, 1, 2, d, Tab,
  Ctrl+Z, ArrowRight move nothing; CONTINUE has the focus as it opens; SKIP tapped leaves it; after it, the page's own
  controls are live: 120 held. The stub rebuilt with a lines-only intro: no SKIP, no dots, CONTINUE focused, gone at
  one press, the page under it inert: 96 held. screen.intro-read on the head's facts with screen 2's line removed from
  its page: fails `screen.intro-line-undrawn` "screen 2: its line ... is not drawn whole" (and the readers' part, no
  reader key in a scratch root, which fails the untouched facts too).
- DEFECT (live, read only): the live graphics lane, held by beast T6 r1, has cones yard, docs/yard, art-runs/yard-delve
  and 577 untracked files of beast's art run in art-runs/yard-beast. T6's paths hold `art-runs/yard-beast/**`; git does
  not add a file outside the cones ("will not be updated in the index", exit 1), so the round's checkpoint throws. The
  old shared lane had the same cones; HM's adoption keeps them. Fixed ab8b64014: `holdCones` adds the game's cones a
  lane lacks (never takes one away) at stage start and before each checkpoint. Test red ("git add -A --
  art-runs/yard-warren: The following paths ... outside of your sparse-checkout definition"), green 13/13. On m3 (beast
  T6 held in the adopted graphics lane, cones set as the live one's): `stage checkpoint T6 --game beast --path
  art-runs/yard-beast` committed the picture; cones now art-runs/yard-beast, art-runs/yard-delve, docs/yard, yard.
- Item 9 digest and trace running (bin/digest.sh, logs/digest.log).
- Item 9 digest: the machine's load reached 22; the head's two shards ran at about 1.3 items a minute. The trunk
  side is HM-B's record at c9db978c6 (yard-hm-scratch/b/digest/trunk-*.txt): no file the digest plays changed since
  (git diff c9db978c6..HEAD over core, content-noir, sim, protocol, mechanics, players, games/four-dollars: only
  content-noir/test/card-close.test.ts). bin/digest2.sh compares, then runs the trace gate.
- Reports drafted: harness-HM-check.md, harness-HM.md. Final suites wait for the digest (2 workers).
- Item 9 done: text digest at the head 101 lines, HM-B's trunk record 101, 0 differ. Trace gate at the head (two
  shards, against the game's record): 101 played, 0 differ, none unrecorded.
- Final suites running at ab8b64014 (bin/final.sh, logs/final-*).
- Final at ab8b64014: typecheck 31 clean; stage 65; lanes-run 24; machine 42; dryrun 29; shell 298; pnpm game
  four-dollars ok 243 s (harness 313, briefs 76, screen 192, story 50, art check 59+12, fast 4112).
- The live files read with `--adopt --dry` from this branch (nothing written): the same plan as m1.
- Reports written: harness-HM-check.md, harness-HM.md.
- The report's five `yard ask --answer` commands, run twice on a scratch copy of the live run folders: each closes its
  ask; the second pass changes no file.
