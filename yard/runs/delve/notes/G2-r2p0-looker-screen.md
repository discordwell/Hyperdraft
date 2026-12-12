# G2 r2 p0 looker-screen: notes

- 19:13Z start. Lane `yard-trunk-lanes/words`, branch yard/delve/G2, head be5a05be4 (clean; r1's work committed at
  15e061781, trunk merged). Build `packages/shell/dist/delve` stamped be5a05be, copied to scratch/build.
  Scratch: `yard-trunk-lanes/delve/scratch/G2/r2/p0/looker-screen`.
- Late notes read at start: 146 rows, LN1..LN191. G2-placed: LN121, LN158, LN168, LN191 (LN191 new for round 2:
  fill/names specs, Names-on pictures at 1024/1280, lookers play the merged build whole).
- The r2 fixer works in the lane at the same time: I read the be5a05be build copy, not the lane's tree.
- 19:40Z Tools copied from the r1 looker's scratch and repathed (frames-measure.ts adds each face's picture window and
  fit step: data-fit-art 0 whole, 1 75%, 2 half, 3 quarter, 4 none). Plans on dev pool seeds (1000003 + 7k): the expert
  loses every run by fight 2 to 5 on Regular and Hard (12 seeds each); beam 60 the same (6 seeds). No gesture run
  reaches Act 2 on this build's players.
- By eye at 1024 so far: names-faces (Names on) pictures cut to strips or none on 6 of 8 faces; trader-removed is a
  page with one way on (known ask G2-fence-one-way); the stock she can't sell at 39 gold is drawn at full ink; map key
  still drawn (known ask G2-map-key). r1's harder-mark overlap and the Mason's line look mended at 1024.
- Late notes at this append: 146 rows, LN191 last; none new.
- 20:20Z Frames: 97 x 6 sizes = 582 pages, 0 load fails, 0 errors, 0 scroll, every live control tipped. Only problems:
  names-faces (Names on in its tags) at 1024 and 1280: Raise the Fold words 0.67/0.63 px past (names after, picture
  none, 11 px: the fit found no fit), "+5/15/30" clipped by its ancestor. Names off: no face anywhere gives up any
  picture. Names on, all 97 frames at 1024 and 1280 (194 pages): every narrow hand/laid face is cut but Rubble
  (3/4: Pick, Brace, Lampstone, Read the Grain; 1/2: Drystone Wall, Burst the Vein, Swing Through, laid Drive Home and
  Mattock; 1/4: Chisel, Mattock, Cairn, Hone, Sledge, laid Set a Prop; none: Drive Home, Set a Prop, Temper, Raise the
  Fold). Reward, deck, shop faces whole. Same Pick/Brace/Lampstone face whole in the trader's removal row at the same
  96x134: hand words 50 px in a 48 px box at 11 px, trader's 48 (fitprobe.ts). Run page words 25-27 over 24 Names on.
- By eye: Act 3 forge heading "A raise here takes 6 roots-metal ore." over a tile that raises Brace for 3 bluesilver.
  Trader at 39 gold: stock at full ink, tooltip "Buy it for 75 gold." on a disabled card.
- Playing: Regular 1000073 at 1024 Names on, then Hard 1000010 at 2560 (play2.ts: tooltip-after-action check).
- Late notes at this append: 146 rows, LN191 last; none new.
- 19:33Z (the two clock times above were guesses; this one is read). Regular run at 1024 Names on is at fight 3 of 5.
  Seen in play: the hand's peek at 1024 stood over the first foe's plate, hiding its status chips; "Seam" (Names on)
  straddles the seam block's top edge at every size; the raised Mattock wears a bluer frame (LN121 holds).
- Late notes at this append: 146 rows, LN191 last; none new.
- 19:38Z Regular 1000073 at 1024 Names on played by gesture to its end (202 actions, lost to the Great Tor at 1.7):
  no refusal, no error, no scroll, L143 same both times, resize sweep same. Live fight a175-a178 (three wolves, Rise,
  walls) read 32 to 34 words at rest with Names on (owner's fight target in targets.ts is 30): "Loses its move" x2,
  "Batters walls", "Just in", "Changes nothing", "Wall Wall". Work 2's photo at 150 ms after the press: the three
  foes' plates and intents gone and the wolves ~80 px left of where they stood; back at 500 ms. Probing (work2.ts).
  The boss fight opened straight from the reward (rest skipped, its heal as "+4" on the bar): by design.
- Late notes at this append: 146 rows, LN191 last; none new.
- 19:49Z The browser slot is shared by three lookers; my Hard 1000010 at 2560 play took it at 19:48Z. Queued after it:
  work2.ts (plates at the second Work, 1024 Names on and 1440), peekside, resize (fit steps recorded), Names on at
  1440/1920/2560 over all frames, drag photos, the title's Continue after a reload.
- Measured: with Names on the seam chip's name "Seam" has its lower part on the seam block's pale top at 1.9:1
  (text-contrast left it unmeasured). Act 3 forge heading comes from views.tsx forgeShort; trader's "Buy it for N
  gold." from views.tsx Trader line 1231 (said on a card the gold can't reach).
- Late notes at this append: 146 rows, LN191 last; none new.
- 19:57Z Hard 1000010 at 2560 played by gesture to its end (151 actions, lost at fight 5): no refusal, error, scroll,
  orphan tooltip or tooltip off the window; L143 same twice; resize in a fight same. At 2560 too the hand's peek stands
  over the front foe's plate (health and statuses hidden).
- work2.ts reproduced the Work-start jump at 1024 Names on (Regular 1000073, Work 2, no L143 steps before it): foe
  plates at x 416/576/736 at rest; 23 ms after the press at 274/430/585 with opacity 0, figures already there; opacity
  back by ~424 ms. The 2560 Hard run's Work 2 (no arrival joined before it) did not do it.
- peekside: fight-peek still hops: 1280x720 up-left 2.1 widths -> 1312x738 straight above 1.9 heights up -> back at
  1568x882 (r1 F6's numbers, unchanged). forge-peek now steady; reward-peek steady; deck-peek drifts up smoothly.
- resize.ts crashed on names-faces (no app region read mid-render: my tool); made robust, requeued.
- Late notes at this append: 146 rows, LN191 last; none new.
- 20:14Z work2.ts at 1440 Names off, same seed and Work: the same. At rest the three wolves are drawn larger and wider
  apart (plates at x 589/828/1067); 20 ms after the press they are smaller and closer (582/762/941), plates and
  intents gone until ~400 ms. The line-up re-scales at the press, before the arrival this Work wakes appears.
  Correction: the 32-34 words fight was the Great Tor with two wolves that joined, not three wolves.
- Late notes at this append: 146 rows, LN191 last; none new.
- 20:26Z Report drafted at run/results/G2/r2/p0/looker-screen.md (10 findings, four worst 2). Waiting on the browser
  slot for: Names on at 1440/1920/2560 over all frames, drag photos, the title after a reload, the second resize sweep.
  Likely cause of finding 1: client/table.tsx layoutOfModel counts `ahead` from the newest page (the Work's end).
- Late notes at this append: 146 rows, LN191 last; none new.
- 20:40Z Names on at 1440/1920/2560 (291 pages): no words past, names over the floor, fights at 29 at most; ten faces
  still lose a quarter or half of their picture. Drag photos at 1024 and 2560: lift, target outlines, drop back, no
  error. Waiting on the slot for the Continue probe and the second resize sweep.
- Late notes at this append: 146 rows, LN191 last; none new.
- 21:24Z BLANK PAGE (worst 4). With Names on, React error #185 (maximum update depth) unmounts the app: names-faces and
  hall-8/hall-8-row blank at 1440x790, 1440x800, 1536x780, 1600x780, 1600x800, 1680x800, 1680x850, 1920x800,
  1920x850, 2000x800 (fresh loads and on resize; stays blank after resizing back); not at 1536x760, 1600x830,
  1700x820, 1800x820, 1920x900 or the grid sizes. Live: a new run at 1440x790 with Names on (dev seed 1000017, the
  opening's Drive Home taken) went blank at the first Work of the first fight; Names off at that size and Names on at
  1440x900 played the same keys to the ending. Evidence out/blank/, out/live-l1440b/ (blank.ts, blank2.ts, live.ts).
- Continue after a reload: shown with its tooltip, goes back to the fight (1024, 2560). Resize sweep over 17 Names-off
  states x 18 sizes (resize3): no blank, error or scroll.
- Late notes at this append: 146 rows, LN191 last; none new.
- 21:28Z Report written: run/results/G2/r2/p0/looker-screen.md (11 findings: one worst 4, the blank page with Names
  on; four worst 2). No browser or server of mine left running. Late notes at the last read: 146 rows, LN1..LN191;
  none new since the start.
