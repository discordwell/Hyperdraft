# blows: every blow is felt

Lane `blows`, worktree ~/wt/blows, branch pelagic/blows. Camera: ~/play/blows/f.sh NAME SCENE MS "FROM TO EVERY COLS crop" (worker 2, port 5612; page server port 5611). Scenes on the worker: ~/film-blows/sB.json (snake mackerel, 8 3 3 2 at Maren), sA.json.

## Before (film b0, END TURN, 8 3 3 2)
- 275 wind heard and seen: it coils, rears over its own place. Nothing crosses; the way lies there and fades after.
- 775 number comes, she sways 19 units. Sound of the blow at 775, and AGAIN at 1050 (`hit`, then `reaches`).
- 1550, 2325, 3125 the same, each the same length, each heard twice; no wind-up heard but the first.
- 3525 her turn.

## Two forms, same hunter, same turn (pA-100.jpg, pB-100.jpg)
- A: its own body goes down the way, mouth first, and takes the way with it. Contact in one place: mouth, burst, her.
- B: it rears at home and the water of the way runs down. The eye has to be right and left at once; at contact the mouth is 700 px from the blow, so nobody hit her.
- KEPT: A. For bodies that throw something (arm, thread, claw) the thing thrown goes down the way as A's body does; the lean at home from B stays under it.
- Wrong in A still: draws back out of the picture (250 to 350 ms), number under the burst, picture does not give.

## Where it lives now
- client/blow.ts: how hard a blow is (`force`), how long each part takes, the row of hers (420, 340, 280, 240 ...), what is heard. One measure for picture, time and sound.
- client/beats.tsx: `winds`, `struck`, `sets`, `waits` (what a guard still does before a strike with Through goes on), `last` (the blow that fells the hunter is ends').
- client/board/blows.ts: draws back, goes, lands, marks, numbers, goes on past a guard. client/board/skin-blows.ts paints it. The way of striking by the kind of body is `STRIKES` there: darts, throws, sweeps, own.
- cast.ts `spot`: a mark's place is found on the body itself and is cut to it.

## Parts 2 to 6
- 2 Through: held at the guard while it answers and sinks, then goes on. Before, the guard's answer threw it back and Maren was struck from afar.
- 3 Hers: a row, each a tone above the one before, the last the loudest, numbers in a fan. Eight in 1.8 s.
- 4 Kin: one after another 575 ms apart (800 before): each sets out as the one before goes home. One that turns off to a fish lands on the fish.
- 5 Tricks have their own lane now (works), which lands them with `lands`.
- 6 It shuts its jaws on what it eats, then draws back. Dive, grow, rest, swallow looked at and left.
- Fast: a wind-up is laid so that it ends as its blow lands (`SoundAsk.lands`); hurried, only the end of it is heard.

## Measured (END TURN with eight strikes and one back, 3.6 s, thread's own clock, worker loaded 25 on 8 cores, three runs each, no graphics card)
- Before the lane (534a3ebdda): 417, 316, 386 ms of script in 19, 18, 22 frames. Now: 411, 345, 397 in 30, 29, 42. Frames over 16 ms: 12, 11, 12 and 11, 10, 12. No idle core was to be had, so 16 ms a frame is NOT shown.

## Weak
- The burst and its number cover the mouth for the 100 ms in which it shuts. The row of tones was judged by its numbers, nobody heard it.

## Last
- Jaws: open on the way (`strike` 1), shut to `SHUT` at 0.45 of the hold, the mouth kept where it bit (`Fore.shut`, measured on the drawing).
- Barracudinas: `sends`. One of them is a figure of its own (`sentFigure`), the school is drawn without it (`Motion.away`).
- A row of a hunter's strikes closes up from its third on (`closing`).
