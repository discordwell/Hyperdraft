# T7 r11 p0 looker-rules: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/words (branch yard/delve/T7, head ceee15e20).
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T7/r11/p0/looker-rules
- Late notes read at start: LN1..LN118 (last LN118, 2026-12-11T19:33).
- Lens: the rules and the owner's rows. No code changes.

## Log
- Build: lane dist (7c811562, contentHash f0da7b7fc78dcf01 = the gate's), cloned to scratch/dist; head ceee15e20 changes no client source (only harness sim/core types). Driver: scratch/probe/driver.ts (play server + one headless chromium, mouse only), logs to scratch/logs.
- Played Hard by mouse, run r-fa09fed7 (seed 277345422): title, intro x3 (1440), Wolves at the Door (won t4, 70/70), Under the Floor (won), forge Mattock/Wall, run page with the Ice Cave "Harder +3" (tooltip says the ore), Ice Cave won (reward "Harder +3", 3 ore paid, log "The harder fight pays 3 bluesilver ore"), resized to 1024x768: Walking Rocks (won), reward "Next: Bear in the Hill" (forced day went straight on, name over first frame), Bear (won), Great Tor (opening card "ACT ONE'S LAST FIGHT / THE GREAT TOR", no line), won at 6 health; fight ran on after the Tor fell (two wolves); boss reward "Act one is over ... 39 more health"; Act 2 opens with "ACT TWO / THE KING'S STAIR" card over the first fight, no closing picture, no scene; Light the Room laid, moves beside course (distinct glyph); lost by empty Works: ending is one line.
- Candidates: (a) LN118 not done: course module declares no Mechanic.pays -> screen.harder-way still fails (to verify with the check). (b) map ahead blank (LN22/L20) carried (T7-map-ahead). (c) act seam no picture/scene (LN47/B5.14) carried (T7-act-seam). (d) boss opening has no line (T7-boss-opening). (e) forge raises several cards a visit (T7-forge-one-piece). (f) Set a Prop offered on the Fell (T7-prop-on-fell). (g) "Raise a card with ore." stays when no raise is possible (L60 / words). (h) just-in foe lit by a laid light never shies: course shy() pushes uid to shied before hesitate() which returns false for a null intent (Walking Rocks t2-t3: wolf 4/16 attacked 2x4 on t3) - verify with the replay.
- Dropped: told-arrival "next turn" wording (first showing says "next turn or the turn after"; I misread which turn).
- Late notes re-read: LN1..LN118 unchanged.
- Replay: pnpm sim:runlog scratch/logs: 2 runs, 162 decisions, 0 refused (the tool refuses a differing final hash).
- Dropped (h): the wolf that did not shy was the front foe by then (the Stone fell to the Pick's first fire before the Lampstone fired): rule light.fell-shy holds.
- Check run: node harness/bin/yard.ts check --check screen.harder-way --game delve --runs scratch/runs at ceee15e2: FAIL examined 10, "The Ice Cave pays nothing beyond a plain way that a word could draw (card choices 1)". Course module has no `pays` (LN118 not done yet).
- Regular run r-b1a9a4d7: 10 cards, intro again, one Work, reload -> CONTINUE -> same fight state.
- New, this lane: reward forge keeps "Raise a card with ore." after a raise leaves too little ore (views.tsx Forge: the price line shows only when tiles === 0).
- Browser, play server and driver closed. Lane git status clean. Late notes LN1..LN118 unchanged. Writing report.
