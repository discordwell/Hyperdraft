# T7 r11 p0 premise notes

- Start. Lane: graphics (branch yard/beast/T7), at 93d2c5d06 (the merge fcf7962c5 of the trunk into the lane, then the
  round's records), clean. Scratch: the seat's own (stage scratch T7 r11 p0 premise).
- Late notes read at start: 126 rows, LN6 to LN403 (LN399 to LN403 are r10's carried gates, placed G2 and G1).
- What failed: r10's gate held only on run.stage-end. The four screen gates were carried (LN385) and the band listed.
  The stage's end ran pnpm gfx at the merged head: 1 client type error (beats.tsx `counted`), 20 client tests of 292,
  4 frames over their words (ending-lost at three sizes, fight-hand-7 at 1440).
- The p1 fixer's suite on the lane's own tree, before the merge: 21 files, 290 tests pass (its scratch suite-3.log).
- The merge brought the gameplay lane's T5 r5 to r9 in one piece: 58 files of games/beast and packages, +2720 -507.
  T5 r5 to r8 were checkpointed on the gameplay lane before r10 began (12-13 07:39 to 12-14 09:50 local); r10 began at
  12-14 18:21 local from trunk 51f0d2431, which held none of them. T5's end put them on the trunk at 12-14 23:38 local.
  r10 p0 ran to 12-15 08:36 and p1 to 18:14 on the old game; the lane took the trunk only at its gate.
- Assumption to test: the game under the lane is the game the stage's end reads (what the probes do beside T7 is tuning
  a client does not read: LN381, the brief's "content as it stands when your round starts").
- Probe plan: the lane's tree before the merge (58231833a) in scratch, then with the gameplay paths of the merge laid
  over it, then with the harness's and shell's; the client's typecheck and suite on each. Attribute each fault.
- Late notes re-read: 126 rows, unchanged.
- Probe arm "base" (scratch copy of the lane's tree at 58231833a, before the merge): both client typechecks clean, 21 of
  22 test files pass; the 22nd (sweep-sample) still running under load 20 to 27. Arm "merged" is the stage's end's own
  log: 1 type error, 20 tests, 4 frames. The trunk's merge changed no file of the shell or the loops: every fault is
  from the gameplay lane's T5 r5 to r9.
- What the merge changed that the client reads: 16 new public cage events and one gone (`counted`; beats.tsx names every
  event by type, so each is a type error until the screen says what it shows); the door's view gained holdOff and takes;
  Hype is shown only in a deck with a reader (T5 r5), the big noise only with a usable reader in hand (T5 r7); a kept
  card is kept by its last copy (T5 r5); the pack holds the intro (T5 r8); a new variant No Holding the Door (T5 r8);
  Hello, Everybody! Loud 2 (T5 r9), Turn It Up draws for every 4 Hype (T5 r8), Ruth reads three cards (T5 r9), the Rest
  row is one room (T5 r5), Stores offer two trophies (T5 r8). So T5 changed rules and the screen's contract, not only
  numbers; and one tuned number (Hello's Loud) alone unseats the worked example's script (13 tests).
- r10's asks filed for things T5 had already mended: T7-one-way-rests (T5 r5, on the trunk 9 hours before the lookers
  played). The lookers and the p1 fixer worked a day on the older game.
- Mended in the lane after the probe (client paths only): beats.tsx (the 16 events named, `counted` gone); intro.ts (the
  pack's intro once each screen holds a line or two, else the client's own cut); index.tsx (Starstruck's line as the
  pack says it, the dead `status` keyword gone); views.tsx (Nan keeps the last one); facts.tsx (the worked example
  played by rule, not by named cards; Hype and the big noise with their readers; the held frames only where the pack
  offers a hold; the hundred-days moment plays what is left of its scares; the plan run framed from the first seed
  whose run plays every scene, `runReach`, `PLAN_SEEDS`); tests of engine, fight, cage, beats, run-pages, facts.
  State: both typechecks clean; engine, fight, words, run-pages, cage, beats, facts test files pass.
- Next: the whole client suite, then pnpm gfx (the 4 word frames), then the report.
- Late notes re-read: 126 rows, unchanged.
- More mends: views.tsx endingPages (a lost run that caged something says its report on one page and what it locked up
  on the next; new frame ending-lost-caged); facts.tsx HAND_SEVEN holds four-word names (the two five-word names wait
  on T7-name-five; the loop was red on fight-hand-7 all of round 10); the plan run takes back a short run's frames and
  tries the next of PLAN_SEEDS (no seed is played twice). The frames' player wins 4 seeds of 16 on the trunk's game
  and lost seed 7 before Cell Nine's row.
- Asks filed: T7-lane-behind (harness), T7-loop-carried (harness), T7-example-stale (gameplay).
- Art handoff written again: 189 keys, nothing added, dropped, renamed or reworded. The tool wrote into the lane's copy
  of yard/runs/beast (outside the lane's paths); both files put back as HEAD has them; my copy is in scratch.
- Stage sample written: run/results/T7/r11/p0/stage-sample.json (as round 10's: no multi-target or multi-hit action).
- Timings on one core at load 9 to 11: the frames' script 4.5 s before the merge, 19.9 s on the merged tree; one sweep of
  the first place 44 to 58 s on all three trees. The first whole-suite run (4 workers, load 18, a leftover worker of
  the base arm still running) timed frame-claims out at 412 s; nothing in it failed.
- The browser: one slot for the machine, held by another game's input loop for 85 minutes, a second game's drawing loop
  waiting 65 minutes before mine. pnpm gfx --game beast has waited 35 minutes and drawn nothing yet.
- Loops on the mended lane: both client typechecks clean; 20 test files together, 289 tests pass (scratch
  suite-lane-3.log); frame-claims alone, 2 pass (suite-lane-3b.log; it timed out twice beside other workers, 412 s and
  326 s against 300 s); sweep-sample not run to its end (the whole sweep, at this seat's priority). The frames pass,
  the input loop, the gate and the cold read not run: the browser slot was never free in the hour my loop waited. My
  loop stopped; no process of mine left; the scratch trees removed, the logs kept.
- Report written: run/results/T7/r11/p0/premise.md. Late notes at the last read: 126 rows, LN6 to LN403.
- Open for the next round: the frames pass and the gate on the mended lane; lookers on the trunk's game; the hold that
  is not offered says nothing (door.holdOff); the asks T7-name-five, T7-intro-lines, T7-example-stale, T7-lane-behind,
  T7-loop-carried.
