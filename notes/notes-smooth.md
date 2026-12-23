# smooth: what a frame costs (branch pelagic/smooth, ~/wt/smooth, from bd127832d6, begun 10:18)
Tool: ~/play/smooth/cost.ts (a copy of the pages' scenes in it). Page: see below.
- Run: `~/play/smooth/build.sh NAME` (client only, 19 s, served on 5871/NAME/), then `cd ~/wt/smooth/yard && YARD_BROWSER_SLOTS=6 node ~/play/smooth/cost.ts (the local page)NAME/ --only slope1,hunt4 [--why] [--shots DIR]`; `who.ts` same way on a build with names (vite --minify false): which functions the dearest tasks are.
- Times are the page thread's own CPU clock (tdur). Chrome runs with its graphics path on (SwiftShader behind), so layers are cut as on a Mac.
## Found (10:35, first pass of ~/play/smooth/before.log on bd127832d6)
- AT REST NO PAGE PAINTS: Paint 0.00 to 0.17 ms a frame everywhere. The slope's 117 to 167 ms were the COMPOSITOR blending 50 to 80 layers without a chip.
- At rest the page's thread still wakes 5 to 16 times a second on the living pages with nothing to do (2 to 6 ms each): guess: React listens for `animationiteration`, so every infinite animation wakes it once a round. To prove.
- Layers: slopes 21 to 27 MP at 1x (so 85 to 107 MP at 2x), den 18, Unknowns 23 to 28, others 5 to 12.
- Busy: the long tasks are single presses: END TURN 134 to 161 ms, into a boss 283, a prize taken 137 and 106, a purchase 75, a card picked up 76.
## Landed
- 10:55 a2b5d70697: skin-cloud.ts ghostly() no getImageData (was 6.5 s of GPU waits in one carry here).
- 11:16 83a75268f1: glass.ts (contexts and programs kept), ready.ts inTurn/useHuntReady, cast.ts fore measured as made. WebGL waits into Broadbill 980 ms -> 0 to 12 (tool ~/play/smooth/gl.ts NAME...). Pages before: ~/play/smooth/h2.log (h2 = screen of 10:49 + the first mend).
- Shell experiment (NOT to land, for the lead): ~/wt/smooth-shell: Card memo, textParts cache; builds shell1-names.
## 11:40
- Local, landing after the suite: ddb8dbe34b (glass.ts learn(): the chip is asked for a hunt's programs on the slope; card pictures drawn ahead only while the pointer rests 400 ms). WebGL waits in both boss hunts: 0 (gl.ts a4).
- live.ts plates layer change: patch ~/play/smooth/live.patch, build a6 (with) and a6-flat (without); raster1.log compares the tiles. Not committed until it is shown to help.
- New check client/test/still.browser.ts (uncommitted until still1.log is green): counts painted area over 60 frames per page at rest, and readbacks in a carry; ends with a page made bad to prove the count.
- iter.log: the pages at rest with and without React's `animationiteration` listener (NOITER=1 in cost.ts). mem1.log: true memory at 2x (mem.ts).
### What each number is limited by
- 11:42 DROPPED: a layer for each riding plate (live.patch). raster1.log: a whole END TURN draws 28 to 51 tiles anew in 2 to 8 ms in all without it; with it nine more layers and the same two window-sized layers still recorded. Nothing gained that can be shown.
- 12:00 DROPPED: the title waiting for its 12 programs without stopping the page (title.patch, title1.log, title2.log): no gain can be shown here (the software chip has them ready one by one all the same). On the owner's Mac the first title of a visit may stop once for those 12.
- iter.log PROVEN for the lead: without React's `animationiteration` listener the page's thread draws 0 frames in 6 s on slope, den, Unknown (33 to 49 with it), and the compositor twice as many. Shell line in main.tsx, in ~/play/smooth/shell.patch.
- mem1.log: true memory at 2x, tiles held: slope1 166 MB, slope3 111, unknown2 190, den 127, treasure 135, hunt4 20 (+ canvases), boss3 88, won3 252, title 30.
- still.browser.ts first form could count nothing (layer tree not told yet) and passed falsely; mended: it waits for the tree, runs with the chip's path on, and carries an ink card.
## 12:35
- LANDED fe6ba2f1e5: live.ts layers() (plates ride on their own layer; UNDROPPED: at rest a fish that never lies still had the window's layer painted anew each frame, lay2.log 10 of 10 frames -> 0), still.browser.ts mended (its first form counted nothing at rest: the browser tells its layers only when one changes; now a 1 px dot is made to change). still3.log: f1 and `before` fail, f3 passes all 13.
- Running: pair2.log here (h2 against f3, same load), pair.log on w3 (all pages, slow), still4.log (f4 = merged screen with the new line and map), shell2.log (the shell patch itself).
- Shell patch for the lead: ~/play/smooth/shell.patch (main.tsx only; textParts cache is already in the shell since 79d591fc21; Card memo was measured at 79 -> 48 ms for a carry's dearest task, text of it in this lane's transcript and below).
## 12:50
- suite4 (b74c37c480 on w2 at load 35 to 57): 4 red, all "timed out in 300000ms" (frame-claims, promised, sweep-sample, water's numbers); 629 green. No assertion failed.
- Card memo in the shell: DROPPED (shell3.log: carry 43/36 without, 47/ similar with). shell.patch is main.tsx only.
- New: useHerReady (client/ready.ts, views.tsx Stop, slope.ts keeps four of her): herAlive costs 46 to 137 ms cold for each new `lost` and was made in the frame the slope came in. her.log: f4 against f5, scenes den2 and reward2 (a slope seen before the stop, as in a run).
- pair2.log (h2, f3) and pair3.log (h2, f4) are the after table.
## 12:58 END
- her.log second round: den2 f4 207 204, f5 232 188 (first round 142 125, 98 95): load decides; the gain of useHerReady (landed d1f961dae3) is not shown in the frame. Next: profile the turn den -> slope on a quiet machine: node ~/play/smooth/prof.ts f4-names den2 34.
- still6.log (check on the landed d1f961dae3, build f6: slope1, hunt, den): look whether it ended; still4.log (fe6ba2f1e5, all 13 pages) is green.
- Table: h2.json (before), a4.json, pair-*.json (h2 against f3 / f4 under the same load).
- My own to throw away: ~/wt/smooth-shell, ~/play/smooth/built, server 5871 and gz.mjs on 5872 (stopped at the end).

- 1 LANDED 9e8741f226. Tools: ~/play/smooth/turn.ts (five turns each), dear.ts, cur.ts (currents pixel for pixel), WK=w2|w3 ~/play/smooth/w3.sh LOG 'cmd', sync.sh lays my tree on the workers for the repo's checks.
- 2: true measure is ~/play/smooth/first.ts (no hooks; needs gz.mjs on 5872, w3.sh starts it): g0: NEW RUN 0.26, asked 1.0, script 8.2, story's words 8.5, its picture 16.0 (three 128 KB comes before deep 415 KB). Plan: split deep.ts so that the story's picture comes first; run pages behind the title; engine 292 KB gz stands in the first script.

## 14:25 order from the lead (after START on a slow line)
1. A boss's shadow in the dark: its first half second is only three pictures, in both takes (link 40 filmed on a real machine). Find what the page does then (his figure drawn large the first time, the water's colours, shaders) and do it ahead, while the map rests on the stop before him, or in the dark itself.
Then the list is through: say so on the board.
START so far: branch pelagic/smooth, parts PAGES, STORY, DRAWINGS, DEEP in client/later.tsx; first script 601 -> 540 KB; measured by ~/play/smooth/first.ts (g0 before, g4 now).

## 14:50
- LANDED shell-made (*.made.ts + guard). ITEM 1 (boss): written in ~/wt/smooth, not committed: board/cast.ts early figures (readyOne draws Maren and the boss once at rest), sea drawn once, glass widened before a boss, ready.ts Thing may give false = not yet. Test in looms.test.tsx. To measure: build g8, boss.ts / bossgl.ts g7-names against g8-names on w2.
## 15:20 findings
- BOSS (g7 landed screen, g8 mine): firsts.ts counts: after the press g7 draws with 4 programs for the first time and sends 109 buffers, 778 KB; g8 none, 8 buffers, 14 KB. Page's own work in the first half second 106 to 134 ms -> 77 to 81 (first of a visit), 72 to 89 -> 47 (gate-1). NOT YET LANDED (commit 338157ad5b in ~/wt/smooth, tests 138 green).
- FIRST CARD: skp.ts counts Skia programs (GPU drawing programs the browser makes): 7 as a card is first pointed at, 32 as it is taken up, 8 as it is let go; the second time none. Each is compiled by the graphics driver: this is the freeze. Mend: draw those things once at rest.
- Also: the first press of a visit makes the AudioContext (42 to 73 ms wait here, macOS more) and all sounds back to back: branch origin/pelagic/shell-sounds (28bb146d6e) makes the context ahead (early games) and draws the sounds as the page rests. Shell tests audio 72 green. To offer to yardkit.

16:35 The first card of a visit (item 2). Counted on the way from the slope (skp.ts NAME slope,at=run-1): programs made for the first time h0 (screen of 15:50): hunt comes 38, pointed at 6, carried 18, let go 11 = 35 for the card. h4 (rehearsed.tsx on the slope, readyPlace for the ink's place): hunt comes 18, then 3 to 8 + 4 + 2 = 9 to 14. Cause: a card that stands straight in a layer of its own is drawn with other programs than one that leans; the ghost itself costs 0 to 6, rings 2, ways 2. Nothing is seen (shots/laid.png). At opacity 0.01 the browser draws nothing of it; at scale 0.02 it makes others. who.ts lags unless it waits 7 s a step.
Next: tests (waiting for a place), land, board; then calm.ts h0 g9 (both with beds now) for shell-sounds, offer it.

17:45 END of the list. Landed b5f046afa5 (cards drawn once on the slope) and 70b4d53e89 (they come before the hunt's 3D). Offer for yardkit: origin/pelagic/shell-sounds 295f6ef66d (sound context made ahead only; the drawing at rest is theirs already).
- Programs for the first card (pointed at + carried + let go). Saved slope: h0 35, with it 9 to 17. NEW RUN from the title (skp.ts NAME hurry, or hurry,rests): h0 16, 27, 30; h6 10 (one run, stayed until the cards were done); h4/h5 17, 18, 22, 18 where nothing had been laid out yet.
- TRIED AND TAKEN OUT: the same in the hunt itself for whoever hurried (HandReady): here it never got an idle moment in 6 s, so nothing could be shown.
- Hidden costs, newest numbers: hunt at rest 4.7 to 5.1 ms of script a picture (pair2.log 12:37); 482 sounds, 413 s, 6.5 ms of the page each (takes1/2.log 15:00); 213 card pictures 1.3 s once a visit, dearest 138 ms (node, 17:26); memory mem1.log 11:55; turn to the slope turn4.log 14:32.
- When the new card pictures and the new hand are in: skp.ts NAME slope,at=run-1 and hurry,rests; build with build.sh; serve built/ on 5871 (servers stopped, w3.sh starts them on w1). ~/wt/smooth stays, ~/wt/smooth-shell is gone.
