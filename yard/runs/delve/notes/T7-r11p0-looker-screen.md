# T7 r11 p0 looker-screen: notes

- 13:34 Started. Lane `yard-trunk-lanes/words` (graphics), branch `yard/delve/T7`, head `ceee15e20`, clean tree.
  Scratch `yard-trunk-lanes/delve/scratch/T7/r11/p0/looker-screen/` (`sx/`).
- Late notes read at start: LN1..LN114, LN117, LN118 (118 rows). T7 rows: LN25 31 33 34 37 39 49 68 106 107 108 114 117 118.
- Build: `packages/shell/dist/delve` stamp 7c811562 (r10 checkpoint). Head differs only by a core type (ModulePay) and
  sim/harness, so the build is head's client. Copied to `sx/build/` and serve the copy (a fixer may rebuild in parallel).
- LN118 work (Mechanic.pays) is not in the lane yet: the fixer's. Expect `screen.harder-way` still red at head.
- 13:45 Frames: 60 frames x 6 sizes (grid + 1728x923), 0 page errors, no scroll, no control clipped. Shell controls with no
  tooltip as before (intro SKIP/CONTINUE, drawer close, settings choices, title NEW RUN/SETTINGS, new-run BACK/START).
  Deck drawer list scrolls (ok). Card-title 2 px span overflow at 1728+ is no visible ink (crops).
- 13:55 Plans: dev seeds 1000003.. (16 each). Hard: every run loses at the Great Tor after 6 fights; Ice Cave forced on
  day 3, then Bear, then Tor (two run pages only). Regular: expert never takes the harder way; ~12 fights.
- 14:00 Played Hard 1000003 at 1024 by gestures: 134 actions, 0 refused, 0 errors. Work tip open mid-replay 33/34,
  at rest 28/34 (T7-tip-press still). Bare plates at rest 3/34 (T7-rest-bare still). Run log NOT written: hooks page
  records only with &record=1 (my tool's miss, rerun).
  NEW: reward after the Ice Cave draws "[Harder] [+3]" on a line of its own just above "Next: Bear in the Hill":
  reads as a mark of the next fight (same tags as "Next: The Ice Cave [Harder] [+3]"). 081-reward-open.png.
- 13:53 Correction: late notes hold 116 rows (LN1..LN114, LN117, LN118). Read again at this append: no new row.
  Machine load average ~62 (other seats): timings (rest-bare) read under load.
- Frames by eye at 1024 (10 sheets) and run/reward/hall/tor at 1280, 1728, 2560: Guard shield blue on plates now
  (r9 F2 fixed). reward-raised: the raised Mattock's box sits alone at the far left under a centred line, every size.
  No frame holds the reward after a harder fight (the Paid tags): the gate never reads that page.
- Hard 1024 by eye: Work tooltip over the Ice Cave's plate chips and the laid Pick's name mid-replay (061). Reward
  before the Tor: the 18-word sentence (base's). Three styles of the next-fight line on one page kind.
- Tools: frames.ts, plan.ts, play.ts (now &record=1), probe.ts, reach.ts, resize.ts, p-*.mjs (harness collectFacts +
  pageProblems at reached states).
- 14:10 Regular 1000010 at 1440 by gestures: 336 actions, 0 refused, 0 errors, recorded, `pnpm sim:runlog` replays
  336 decisions 0 refused (final hash checked by shell/node/replay.ts). Work tip at rest 64/76; bare plates 10/76.
  Hard 1000045 at 1728x923: 119 actions, 0 refused, 0 errors, recorded and replays (119, 0 refused). Tip at rest
  24/30; bare 2/30.
- Act Two run page (225 at 1440): dug path jumps two columns (3,2) -> Wren (4,4): the r9 fixer's edge decision
  (waysStart). Upper half of Act Two/Three run page is flat cover (stand-in, G1).
- Harness's own reading (collectFacts + pageProblems) on play states no frame holds, at all six sizes: reward after
  the Ice Cave 33 words (budget 30), before the Tor 46, act seam 49, before the Mason 44. Act Two run page 22 (ok).
  Paid tags' tooltip says it ("The harder fight paid 3 bluesilver ore..."); at rest only "[Harder] [+3]".
- Late notes read at this append: 116 rows, none new.
- 14:15 Names on (18 frames x 6 sizes): False Dawn (reward-one-way) loses "Night thing" (30-50 px) and the whole
  "Hit 10" group off its right edge at all six sizes; Drive Home's "Cairn" cut 9-14 px at 1440, 1920, 2560, 1728
  (hall-8). No scripted frame carries names:on.
- Resize: 3 passes x 11 steps during a Work replay (fell-row): stage drawn every step, 3 plates, no scroll, no error.
- Motion: OFF no breath/glide, poses still change; LIGHT/LIVELY breathe, Wren steps 221/238 px, the struck foe flashes.
- Drawers: deck/settings cover the page as drawers do; "Out of the fight" pile has no drawer (by design).
- Keyboard: hand cards in Tab order at the 11th Tab on `fight` 1024 (r9 F6 does not hold).
- Raised forge tile left-aligned: the r3 fixer's kept-room decision, not filed.
- Late notes read before writing the report: 116 rows, none new.
