# line: what stands round every page of Pelagic (frame.md, piece 2)

Worktree ~/wt/line, branch pelagic/line, lands on pelagic/screen. Page: port 5891. Camera: port 5892 on worker 3. My tools: ~/play/line (cam.sh with SIZE, shots.sh, shotf.sh, sheet.sh, set.sh, land.sh, which merges, typechecks, pushes and tries again).

How each moment should go
- A page of a run on a desk: nothing stands on top. The water goes to the top edge. Down the left 56 px a line hangs and sways: snail (settings), seahorse (rules), her catch in the net, her keepsakes, the lead.
- A page turns: the line stays where it is, whole, while the water behind it goes. When the new page has come, the lead goes down from where it hung to her new depth (900 ms).
- A fish is paid or caught: it leaves the net or comes into it, and the net gives.
- A keepsake is found: it flies to its place on the line and is tied on. When there are many they close up, one to each side. None is ever cut off.
- The lead is pressed: the map opens.
- Her health: the plate under her in the hunt goes with her. Slope: it swims with her. Den: it lies on her bed. Unknowns: what a choice costs is taken there, under the red. After a rest the hearts rise out of her as she sleeps and turn after her to the slope.
- A page without her (a grid of cards): the plate stands by her cards at the left foot. In the shop and at the treasure that is under her.
- Settings: sand comes up over the page. A press on LOW and the snail goes there in its groove. A press on a clam shuts it.

Found
- A page turn is one picture of the page that goes, over the page that comes. What must stand still needs a view-transition-name under data-goes-from, on the page that goes (turns.ts ROUND). Named only on the page that comes it fades in from nothing.
- The names in a turn are read off attributes on the root: goes-from before the change, turn-from after it.
- The sway of a new page's line starts where the last one's was (--since), or it jumps at every page.
- `load` after a film's `roll` hangs the camera: the page's time stands. Start the camera afresh.
- git fetch of everything trips over other people's branches here. Fetch the one ref: `git fetch origin +pelagic/screen:refs/remotes/origin/pelagic/screen`.
- The shell draws its own settings page and no game can put its own in that place. All of it can be drawn otherwise by CSS on its marks (client/bed.ts). test/bed.test.tsx holds the marks.

A stranger's look at three stills (12:10): health, what to pay, how to go on read at once. The number of her catch had no fish by it (mended), the snail looked cut off (mended), the line was lost on the shop's eye (darker water behind it now). Not at a glance: which cards of the hand can be paid for (the hand's lane).

Times
11:58 landed a4c9b84f76 the line. 12:09 landed f0f55bd0d5 her plate. 12:19 landed c9c7994072 the settings.

12:28 `1fe68415f8`: what is said of a thing on the line stands beside it; long catch numbers fit.
The checks deck.browser and homing.browser (phone) of 12:20 to 12:35 ran in an older copy than the page, which by then had "nobody stays home but whom she sends": run them in the page's own commit.
13:00 A stranger with the shop's still alone: 175 first, "sure"; 32 second; LEAVE "sure"; the net was a cage or lantern to it, and what can be pressed on the line was a guess.
13:03 The camera (5892) and the page (5891) are stopped. Nothing of mine is unlanded; deck.browser is with choices (board 12:56 and 13:03).

13:23 `f0e43ef183`: water.test at 1024x768 green again: words in the water 13 px at least under 1280 wide (61a6cfd8c1 had made them 16 there; not the line's width, tried).

## Last piece, 15:14: settings page, course, story's door, what is pressed (landed 2e845911aa)
- client/bed.tsx (SeaBed over useSettings), in pages.tsx, the first part behind the title; opened before it is here the shell's own Settings stand.
- client/begin.tsx Story: bubble with scenes.tsx Picture of intro_1 (first.made.ts). Dress in title.tsx.
- skin/line.ts bubbleArt, netArt; client/line.tsx Pressed has bubble=[wide, top, aside].
- client/letters.ts holds only readable(); the rest is the shell's or skin.tsx SHEET (a tooltip's own hint at 16 px, one long name in a hand of eleven).
- Checks: ~/play/line/bed.sh [--small], chk.sh letters, faces.sh CSS --n N (all need my camera's tunnel and page 5891).
- A check that presses right after a page or drawer closes must wait until html has no data-turn-from.
- Known: bed.browser --small faults at 667x375 (tap targets 41 to 43 px, the page scrolls there).
