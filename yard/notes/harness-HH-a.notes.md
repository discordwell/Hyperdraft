# Harness HH-A notes

Branch `yard-hh-a`, cut from the trunk at 767f176e6. Items in order: 1 the gate and stale facts, 2 the look-fix rule's
ask forms, 3 the four guards in the stage texts, 4 the cold read and period talk, 5 the HG table.

## Progress
- start: read worker.md, the HG report, the HG check and its notes, the open asks (9 open to the harness in the live
  run; all but T5-chassis-text are the shell's, which the other builder owns).
- item 1 reproduced: scratch worktree `$S/slice` = lane head bee566043 (T7 r2) + trunk 767f176e6 (HG) merged (local
  4553a3b6b), own `pnpm install --offline`; the lane's records copied read-only (facts walker 57cd2312ceba, build
  1f3da04e02cc; resize record build 1f3da04e02cc). `yard check --stage T7 --game delve`: every screen gate and
  screen.truth "examined 0" ("the facts were read by walker 57cd2312ceba, the facts module is now 5ff0a7448fd2"),
  resize-sweep passes on the pre-merge build (6 screens). The same as the HG check's part 1.
- item 1 built (9b5af4bdf): records.ts, check.ts --record (gateInLane passes it), Check.reads, nothing-examined
  verdicts, afterGate holds (RECORDS_HOLD, halt "machine", regate). Unit tests (records.test.ts 11), registry, a
  lanes-run halt-and-regate test: green.
- real path, first try in $S/slice (lane records, --record, port 4871): the port was held by another worker's process
  (packages/client/gfx/run.ts), so the facts and the sweep failed twice: every screen gate "nothing examined: the gate
  could not make the frame facts ... (EADDRINUSE)", no defect. That is the hold path, on a real machine fault.
- the build id: the shell's vite config embeds the commit ("-dirty" with changes) in the bundle, so every commit and
  every dirty tree makes a new build id. That explains the HG check's open note (0b6e873ee930 vs e962c87c5f4c: dirty
  vs clean). So a gate after any merge re-records; correct, costs the facts step and the sweep.
- real path, port 4893: the gate built delve (226bda76d305), found the facts and the sweep of build 1f3da04e02cc
  (walker 57cd2312ceba), made the facts again in 98.7 s and the sweep in 87.3 s, and every screen gate read: 245
  pages each, resize-sweep 6 screens, all pass; only art.screens (no art run in scratch) and the advisory cold-read
  list (no reader answers) are red. 3 min 10 s in all. Log: $S/gate-record2.log.
- item 2 built: state.ts `waitsOf` (bare filed ids in any form; waits when the field names the asks or every
  ";"-part names one, and every named ask is open); ITEMS.ask is a list (common.js, pasted into 9 shapes); FIX duty
  and the brief's `open` line: one defect an item, every id in `ask`, nothing of the fixer's own. Tests: the fixers'
  real r1/r2 items word for word and the check's passing-mention case (open-asks.test.ts, 10).
- item 3 built: F6 (Nothing new is built; a band fix is not made; frozen seeds never drawn again; results fire one
  way only), J1 (It builds nothing new), T7 (never from another game's; checked before use), and from reading every
  text HG changed against 7be0fcdf0: W1 (the all-cards page with picture and text), F5 (the all-cards page), A4
  (draft numbers marked draft). Each text within 500 words; a test holds each guard (stage-texts.test.ts). F5 and F6
  also now say a line fails on "would a person say it" or "understood cold", never on a period or trade word alone,
  and a failed line is said again keeping those words, or cut (item 4's text half).
- item 4 built (code, 53d2509c4 + type fix): readers/voice.ts (the voice page `<docs>/words/VOICE.md`, section
  `## Period and trade`); words.ts: names on the route (`namesOf` from content and story; a page's words that are a
  name read as `name`), the reader told the period and trade, Q1/Q2 say period talk in a mouth or a name is no fault,
  `gradeLine` excuses a voice word in a story line or a name, `ruleFault` fails a voice word in the game's own words
  (a name it quotes kept, a label that is only the word failed); words-stage.ts: every line read (no one-in-three),
  rule-failed lines asked of no reader, the yard-bull line a known-good line (words-known.md, with the reference's
  period and trade); verdict.ts: the rule first. Plant words.cold-read-period-button. WORDS.md "A game's voice",
  DESIGN 6.8, T2.synthesis writes the voice page. Screen and readers suite green.
- item 4 calibration ($S/cal/summary.json; census, words and first-run files from origin/yard-words b0e154d41;
  the first game's voice page with a `## Period and trade` section written in scratch, VOICE.period.md; seed 7,
  30 pairs, as the HG check): opus, codex (gpt-6.2-sol), sonnet seated, each passing the yard-bull known-good line and
  failing the three plants. Opening before 12 of 33 fail, after 1 of 23 ("Drag a card here to spend it instead of
  playing it.", on "spend"); pairs before 11 of 30, after 4 of 30 (old fails new reads 10, both read 16, both fail 1,
  old reads new fails 3). The check's three cases: the yard-bull line in Augie's mouth reads (3 of 3; no reader named
  "yard bull" unknown), "Yard Bull" as a button fails by rule and every reader says "nobody says it" too, "Yard Bull"
  as an enemy's name reads (2 readers named it unknown, excused as a period word in a name). Of 357 answers outside
  calibration, none named a period word unknown in a story line.
- item 5: harness-HG.md's table gains the six asks (5a3b56afa); HH-B answers the five shell ones on yard-hh-b.
- the gate's records now serve on a free port (0321cf895); real path again without YARD_GFX_PORT: facts 65.5 s,
  sweep 79.0 s, every screen gate reads 245 pages, 2 min 28 s in all.
- suites so far: unit 246+1, stage 49, lanes-run 15, machine 42, briefs 74, screen and readers 173, shell 237,
  contract 96, dry run 28; typecheck 27 projects clean; pnpm full --game stub green (4 runs, 3 plants, 104 s).
- first game: no file under yard/packages, yard/games or yard/tools changed. `pnpm game --game four-dollars
  --workers 2` failed 2 of 38 at first: a test of mine named a live game (fixed), and the art check read LFS pointers
  (pulled the accepted screens). It ran again ok, 38 of 38, in 282 s.
- report written: notes/harness-HH-a.md.
