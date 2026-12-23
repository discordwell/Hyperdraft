# smooth: what a frame costs (branch pelagic/smooth, ~/wt/smooth, from bd127832d6, begun 10:18)
Tool: ~/play/smooth/cost.ts (a copy of the pages' scenes in it). Page: see below.
- Run: `~/play/smooth/build.sh NAME` (client only, 19 s, served on 5871/NAME/), then `cd ~/wt/smooth/yard && YARD_BROWSER_SLOTS=6 node ~/play/smooth/cost.ts (the local page)NAME/ --only slope1,hunt4 [--why] [--shots DIR]`; `who.ts` same way on a build with names (vite --minify false): which functions the dearest tasks are.
- Times are the page thread's own CPU clock (tdur). Chrome runs with its graphics path on (SwiftShader behind), so layers are cut as on a Mac.
## Found (10:35, first pass of ~/play/smooth/before.log on bd127832d6)
- AT REST NO PAGE PAINTS: Paint 0.00 to 0.17 ms a frame everywhere. The slope's 117 to 167 ms were the COMPOSITOR blending 50 to 80 layers without a chip.
- At rest the page's thread still wakes 5 to 16 times a second on the living pages with nothing to do (2 to 6 ms each): guess: React listens for `animationiteration`, so every infinite animation wakes it once a round. To prove.
- Layers: slopes 21 to 27 MP at 1x (so 85 to 107 MP at 2x), den 18, Unknowns 23 to 28, others 5 to 12.
- Busy: the long tasks are single presses: END TURN 134 to 161 ms, into a boss 283, a prize taken 137 and 106, a purchase 75, a card picked up 76.
