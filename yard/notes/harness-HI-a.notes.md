# Harness unit HI-A: notes

Progress, appended as I go. Continue from here if this file exists.

- 2026-12-09 start: branch yard-hi-a at 8ebb1e85b. Reading HH report, HH check, hh-check notes, HG report, asks, T7 journal.
- read: HH report, HH check, hh-check notes; live asks (7 open to harness: mine is T7-cold-read-seat; narrate-felled,
  undo-start, shield-digits, fall-cut, unread-name, knock-edge are packages/shell+protocol = builder B's).
- journal: T7 r3 opened by r2's 6 items (art.screens band item among them), r5 by r4's 3 items (cold read waits;
  art.screens band item + last foe's walk). Live T7: r5 running, loop look 2, band 0.
- design for 1+2: open items carry `ask` (ids, [] when none) and `band` (a check id, "" when none), both required
  by the OPEN schema in common.js; found stays lenient. parseResult never reads `what` for ids. afterGate: an ask
  not filed, a band not failing (or not a band) at this gate, or both on one item -> fix round. Band items leave the
  look defects; the band round's why carries their words once. Legacy results (no field) read as the lane's own.
- b2216c2ca items 1+2 (fields ask/band; placeOpen; band items to the band loop). unit 253 green.
- 8f8103194 item 3 code: long speech in one mouth (first speaker or SOMEONE), >= max(60, 2x longest story line);
  each plant borrows the reference when the route lacks what it needs. Live calibration on file (lane):
  opus, codex, haiku passed "a speech of 66 words"; only sonnet trusted.
- 78dc0b38c item 4 code: buildId = all built files less the commit (VITE_YARD_COMMIT:`..` in the inlined env)
  and the script names hashing it; .map skipped; hashed assets by name; art/ only status.json. 16 ms on delve.
  RecordKind 'screens': manifest art.screens (core/src/manifest.ts, flag for checker) names the game's tool;
  stamp loops/.cache/<g>/screens.json {build, held}. Band with nothing examined -> RECORDS_HOLD, no round.
- scratch: $S/hi/lane = worktree (branch hicheck/lane-scratch) of the live graphics lane at 2e351b611 + its
  uncommitted r5 work rsynced 00:13 UTC (checkpoint 51f123ad0), yard-hi-a merged, own pnpm install.
  On it before records: facts stale (walker 5ff0a7448fd2 vs 1b22157e7936) -> route 0 lines; delve's story
  scenes hold no lines (its words are on its pages).
- gate on the scratch (merged yard-hi-a at 78dc0b38c + delve game.json art.screens line): built 483480c05217;
  facts 93.8 s and sweep 89.4 s made again (old formula's ids, once); screens by delve's tool 13.5 s; every gate
  passes on 250 pages; art.screens band 16 of 20 out (examined 20); words.cold-read-list advisory examined 0.
  Then a docs-only commit (21e8a9e46): gate 6.8 s total, build 483480c05217 again (bundle names 21e8a9e4, entry
  index-W1gUuuWg.js), facts/sweep/screens "this tree's, read as they stand". One char in delve intro.ts ->
  f7258816f004; put back -> 483480c05217.
- cold read on the scratch, fresh facts: route 173 lines (story 5, no speakers). Speech plant 124 words in one
  mouth ("one of the people on the screen"). Seated codex, claude-sonnet, claude-haiku; opus replaced (passed the
  speech: "reads"). --sample 12: 36 answers asked. (live lane before: only sonnet seated, 0 asked.)
- a8a0fc6e9 item 5: paysOf tip; content seams with closing/opening scenes, act card, safe (telling acts captions);
  naming checks only with spine. First game content: seams 8 -> 0, optional-step-pays 6 -> 4; refrains and
  no-text-says-no-effect examine more lines (469, 3980), same findings. Plants act-ends-bare, tip-pays-nothing.
- ed39615d9 item 6: WORDS.md rule (list leaves off control words); voice.ts refuseOnControls (periodWordsIn on each
  button/link, names quoted stripped); routeOfGame refuses, wordsStage asks nothing and fails; T2.synthesis line.
  First game: its voice section is on yard-words, not the trunk (HH check: its own words hold none of the list).
- trunk unmoved (8ebb1e85b) at 18:35 local. Next: final suites, pnpm full stub, pnpm game four-dollars, digest.
- 90edb3a33: no build for screens of a game with no tool. 7894e1793: r1/r3 cases.
- final suites at 7894e1793-ish: typecheck 27 clean; unit 260 (262 in pnpm game after the new cases); lanes-run 15;
  machine 42; dry run 28 (690 s under load ~35); briefs 74; screen+readers 179; story 47 (+1 skip); intake 69;
  stage 49; shell 253 (43 files). pnpm full --game stub green (4 runs, 3 plants, 110 s).
- pnpm game four-dollars --workers 2: first run 1 of 38 failed: art check's accepted-screens tests read
  art-runs/yard-noir/review/b-quiet/img/screen_*.jpg, LFS pointers in this worktree; git lfs pull of those 7; rerun
  ok 38 of 38 in 323 s (fast 4066 | 22 skipped).
- text digest: base = git archive of 8ebb1e85b + own install ($S/hi/base); head shards running.
- text digest 8ebb1e85b vs head: 101 of 101 lines the same (1063010 skipped on both).
- again at the head: stage 49, lanes-run 15, machine 42, dry run 28, shell 253.
- scratch worktree hi/lane + branch hicheck/lane-scratch, hi/base, hi/runs removed 01:43 UTC.
- report written: notes/harness-HI-a.md.
