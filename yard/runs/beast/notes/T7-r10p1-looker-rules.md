# T7 r10 p1 looker-rules notes

- Started 2026-12-15. Lane: yard-trunk-lanes/graphics. Scratch: the seat's scratch (pnpm yard stage scratch).
- Read late-notes.md at start: rows LN6..LN390 (last LN390).
- Browser slot held by another game's looker; queued my driver behind it (lock.ts --browser). Own copy of the lane's build (df27e660cd0c, commit 5d98ae01-dirty) served from my scratch with runlogs there.
- LN185 (3) slow line, Regular, text game (same pack), seed dev 1000353, session sess-reg-slow:
  fights 1a Drain 3t 70->57; 2a Coat Rack 2t ->52; 3a Drains 2t ->48; 4a Barricade 3t ->25 (guards cut bars, 9-hits);
  5c Crates 3t ->11; 6a Lockers 2t ->8; rest ->29; 8d Prize Cupboard 1t; shop (Spare Key); 10a Cell Nine 2t ->19;
  rest ->40; boss Counting Man LOST turn 8 at 67/68 Fright with 62 bars standing and Hype 10 unspent.
  Pressed by: every room's hits each turn (the cage empties every end of turn, so nothing waits); at the boss his count +1 a move.
  Known asks seen again: T5-barricade-close ("each got a cell of their own" after a cell of two), T7-cell-nine-line, T5-walked-hard, T5-gus-early, T5-shop-text-ends.
- LN185 (3) slow line, Hard, text game, seed dev 1000360, session sess-hard-slow (Buffering junk in deck):
  1a Moths 2t 70->63; 2d Coat Rack 3t ->50 (fast branch from the same start: 2t, ->59); 3d Barricade 4t ->27;
  rest ->48; 5c Showers 3t ->21; 6a Lockers 2t ->11; Stores; rest ->32; 9b Gym 3t ->22; 10a Cell Nine 3t ->17;
  rest ->38; boss turn 6 at 9 health, CM 56/75: the slow line dies this turn (13 incoming, no Block). Won only by
  leaving it: Rattle the Bars (all 28 bars into Fright), the run-in, 24 bars, held the door 1 short for 2. Won at 7/70.
  Slow and fast lines are the same line in most rooms: no energy, every card is played, and the cage empties each
  turn, so "waiting" only means holding loud cards back, which costs the room's hits. What pressed: the hits each
  turn; at the boss the count.
- Text-game notes (not this stage's lens): "You lose 2 health. You hold the door, and lose 2 health." said twice.
- Paired branches (same start, shut as soon as it can): Regular Crates slow 3t 25->11 vs fast 2t 25->22 (held the door 1 short for 2);
  Hard Coat Rack slow 3t 63->50 vs fast 2t 63->59. Elsewhere the hands made the two lines the same.
- Text protocol: a bare "End turn" on a short cage took the burst (first listed end). Protocol/harness, not T7; noted.
- Screens read by eye (fixer's composed + older gfx shots): a caged thing's plate stays at its home column, not under it
  in the cage; on cells-1440/1024 a fallen body lies at that empty home, so "12/8 +4" reads as the body's (L74).
- Run page cell tip says the days are "for the video, and changes nothing in a fight": LN171 asks why want it higher; none.
- First fight: synthesis 2.9 says it teaches nerve filling, bars over push and Loud by script; nothing in client/content scripts it.
- 09:00 still waiting on the browser slot (only-skating's first-timer holds it since 08:38). Read older gfx shots
  (Dec 14 23:19) for marks, dare, burst-forecast, held, shop, opening, scenes, credits, ending-lost.
  marks frame confirms the caged moth's plate "8/8 [4][!!]" stands at its empty home with nothing above it.
  Shop: "Nan keeps the greyed cards in: every deck needs them." (LN185 (2) holds.) Credits: SCP-3125 line with the
  share-alike sentence (LN230, LN356 hold); cover hook names a real site (known, T7-hook-site to owner).
- Late notes re-read 09:00: 121 rows, last LN390, none new.
- 09:47 late notes re-read: 121 rows, none new. Still waiting on the browser slot (beast looker-screen holds it since ~09:28).
- 09:52-10:25 browser (own driver under the browser slot; own copy of build df27e660cd0c). Hard run by mouse, 1440x900
  then 1024x768 (Barricade, Showers) then 1440 again: won Act 1 at 29/70 (runlog r-c06ec346, 172 actions; sim:runlog
  replays it, won). Regular run started: first fight burst checked (out at 7/14, Cornered 1, hit 13). Driver quit,
  slot released, play server stopped.
- Findings by mouse: (1) 3D stage draws a shut moth/guard/drain hands flattened on the open floor with no cell; only
  the Office Chair gets a cell (fight.tsx CellOver is skipped when the 2D art has a defeat pose; the 3D stage draws
  kind "down" flat). (2) caged things' plates stay at their homes (three plates over empty floor at 1024). (3) the
  press that shuts the room's last thing cuts to the reward page in ~0.3 s; the last door is never drawn. (4) prize
  tip on the Counting Man says "does nothing" while his count rises. (5) dare won at the last door pays with no word.
  (6) row 11: four Rests to the boss. (7) "You slept. Go on." after the next row's scene. (8) 3D Counting Man attacks
  with his afraid face (LN28).
- Late notes re-read 10:26: 121 rows, last LN390, none new.
- 10:30 report written at run/results/T7/r10/p1/looker-rules.md; late notes 121 rows (LN6..LN390), none new.
