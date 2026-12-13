# T7 r3 p0: looker-screen

Stage T7 (the slice) of `beast`, round 3. Lens: the screen at every size of the grid, every control and every state
shown. I changed no code. Shots, the browser driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r3/p0/looker-screen/` (`shots/`, `runlogs/`, `runlog-report/`, `driver.mjs`,
`g.sh`, `tips.py`, `tipat.py`, `sizes.py`, `resize.py`).

## In one line

Round 2's screen mends hold: no control is off the window, cut or covered on any page I reached at any of the five
sizes, every tooltip opens inside the window, resizing mid-fight never jumps or blanks, and both lost endings count
the cages right. What is wrong now is mostly what the screen says will happen:

- A held aim card forecasts the target's number on every thing.
- Indoor Voice's extra Fright at the turn's end shows on the forecast and on no plate.
- A dare lost by clearing the room is not said before the click.

Beside those: the END TURN tooltip still sticks over a thing's plate through the enemy turn, NAMES hides a count at
1024, and the turn after a burst on Cell Nine and the Hard laundry is END TURN and watch.

## What I played

The served build is a copy of the lane's `packages/shell/dist/beast`, built from `3c759ab2`. The lane's HEAD,
`5acbb4e6a`, adds only records on top of it. I served the copy from my scratch on its own port and played by mouse in
a headless browser: clicks at coordinates and drags from card to figure. At each state I ran the control check at all
five sizes. It reports a control that is off the window, cut by a parent, covered at its middle, or whose text
overflows.

- **Run 1: Regular, 1024 by 768.**
  - Title, the new-run page, the intro's three screens, and fight 1 (two night guards), won on turn 3 with a shut.
  - Nan's scene and the map.
  - The 2D Unknown (The Tenant, one moth): a burst on purpose, then caged.
  - The Director and Ruth's scene, and the 3C chair, held a turn, then shut.
  - The 4G Stores (Indoor Voice), the 5F fight, and the lockers with a dare met.
  - The 7A Hard fight (the thousand eyes and a moth), won with a dare lost, and its trophy (the Bullhorn).
  - The 8A Rest passed (+18), and the 9D Shop: took out Duck, bought Lights Out.
  - The Cell Nine scene and fight: burst on turns 1 to 3, lost. Then the lost ending.
- **Run 2: Hard, 1024 by 768.** Started by mistake and given up at once.
- **Run 3: Hard, 1280 by 720.**
  - Fight 1, won on turn 3. Nan's scene and the map.
  - The 2B laundry (three moths): one held, then bursts from turn 3 and the loss on turn 6. Then the lost ending.
  - Settings mid-fight: motion off and NAMES on, then back.
- **Run 4: Regular, 1024 by 768.** One turn, to confirm finding 1, and the tooltip audit.
- **Drawers and settings.** The deck drawer, the map drawer and the settings drawer at all five sizes, and the title
  with a save.
- **Resize.** Mid-fight, with the door choice pending, across six sizes, read at 0 and 150 ms.
- **No page errors.** `node packages/sim/bin/runlog.ts <runlogs> --bot none`: 3 runs, 166 decisions, 0 refused. Each
  record replays to its footer's hash.

## Findings

Worst first, on the result's scale of 1 to 3. No defect I found stops a player from going on. Each finding says where it
shows and how to see it again.

1. **A held aim card forecasts the target's number on every thing (3).**
   - What shows: with Surprise! picked and the pointer on guard 1, both guards' plates draw "→6". Dropped on guard 1, the
     card leaves them at 6/14 and 1/14. On fight 1's turn 2, the plates drew "→19" and "→13", the same whether the
     pointer was on guard 1, on guard 2 or on nothing.
   - The pen's forecast does not move until the card is dropped. A thing the card will push past its nerve gets no
     runs-in mark, and the push and the burst are not shown.
   - Shots: `123-aim-held-g1.png` (held), `124b-plates.png` (dropped).
   - See it: in any fight with two things, click Surprise! and point at one of them.
   - The forecast is on the turn's main gesture, and the screen gives a number the play will not produce
     (`B5.29-page-says`, L74).
2. **The END TURN tooltip sticks through the enemy turn (2).**
   - What shows: after a click on the disc, its tooltip stays open with the pointer far from it. It stays through the
     whole replay and into the next turn, over the rightmost thing's plate and its intent.
   - It closes only when the disc is hovered and left again. Seen on every turn I ended, at 1024 and 1280.
   - Shots: `35-stuck-tip.png`, `43-held-t2.png`, `89-cell9-burst-sheet.png`, `121-laundry-after-burst-1280.png`.
   - Round 2's mend 13 (`pen.tsx` `PlayDisc` `quiet`) does not hold.
   - Likely cause, read and not proved: the click makes the disc quiet (disabled), and a disabled button gets no
     pointer-leave, so the tip that opened on the hover never closes.
3. **Indoor Voice's extra Fright at the turn's end shows on the forecast only (2).**
   - What shows: with Indoor Voice held, the forecast counts the 1 Fright every loose thing takes at the turn's end, and
     no plate or tip does. On the lockers:
     - A moth at 7/8 wears the runs-in mark.
     - The END TURN tip says it runs into the pen.
     - Its plate's tip says "Fright 7 out of 8. At 8 it runs into the pen."
   - A thing past its nerve shows a push that its tip does not add up to. Drain Hands at 14/10 shows "+4" and pushes 12,
     and its tip says "7 for its kind, 4 more". A moth at 9/8 pushes 8, and its tip says "6 for its kind, 1 more".
   - Shots: `61-lockers-b.png`, `52-5f-mid2.png`, `55b-hands-plate.png`, `60c-hands-plate.png`.
   - See it: take Indoor Voice at the Stores, then frighten a thing to one under its nerve.
   - Cause: `mechanics/pen/press.ts` line 137 adds `louder` at the press. The plate and the push tip read the Fright the
     thing holds now. The trophy's text is the only clue: "your last is one louder."
4. **A dare lost by clearing the room is not said before the click (2).**
   - What shows: on 7A, with "shut the door on two by the end of next turn" open, END TURN said only: "The door shuts on
     The Thing with a Thousand Eyes. That clears the room."
   - Clearing the room lost the dare. After the fight the bar showed "Forfeit owed: 7 health", taken at the next
     fight's first turn.
   - Shots: `74b-shut-dare.png`, `75b-bar.png`.
   - The page leaves out what the action costs (`B5.29-page-says`).
5. **With NAMES on, a count is hidden at 1024 and cut at 1280 (2).**
   - What shows: the label "CARDS PLAYED THIS TURN" runs under the first hand card. At 1024 it reads "CARDS PLAYE", and
     its count is under the card. At 1280 it reads "CARDS PLAYED THIS TU".
   - It stands clear at 1440 and up.
   - Shot: `117-names-pile-sheet.png`.
6. **The fight after a burst is END TURN and watch (2, tuning).**
   - Cell Nine, Regular: after the turn 1 burst, Drain Hands and the moth stay past their nerve and run back in at every
     turn's end. On turn 2 my best hand made 8 bars against a push of 26. On turn 3 the push was 62 against 0 bars.
     The loss came on turn 3.
   - The 2B laundry, Hard: the pen's own scare put two moths at 8/8 on turn 3, a forced run-in. From the burst on, no
     hand came near the push, until the loss on turn 6.
   - Each burst now costs more than the last, so the fight ends (LN43's S21). Once things are past their nerve, though,
     no play I had changed the turn.
   - Shots: `90-cell9-t2.png`, `91-cell9-t2-played.png`, `92-cell9-t3.png`, `120-laundry-t3.png`,
     `121-laundry-after-burst-1280.png`.
   - This is the rules seat's (LN37, LN43), named here because the brief counts a dull slice as a finding.
7. **The fight's captions cover his head at 1024, and their wraps leave one word on a line (2).**
   - What shows: three stacked captions on his side cover his raised hand and crown at 1024 (3C, 7A).
   - At every size, a caption wraps with one word or two left alone: "nets,", "room", "them.", "going round,".
   - Shots: `41b-caption-over-head.png`, `67-7a-t1.png`, `102-hard-f1-t1.png`, `110-rs-sheet.png`.
   - L61-dress: the dress never makes the fight harder to read. Round 2's mend 24 cleared the things' intents and now
     stands the captions on the hero.
8. **Two trophies in the bar read as a player's rewind (2).**
   - What shows: Indoor Voice and the Bullhorn draw as the same ringed, left-pointing horn. Side by side, between the
     money and the deck button, they read as a video player's rewind control (LN24: dress never passes for a control).
   - Two trophies wear one glyph, and only the tooltip tells them apart.
   - Shots: `76b-two-horns.png`, `84-after-shop.png`.
9. **The map drawer marks the room being fought as cleared (1).** Opened mid-fight on the 2B laundry, the plan drew
   2B with the cleared stroke before the fight was won. Shot: `119b-zoom.png`.
10. **The shop draws a sold card like one he cannot afford (1).**
    - What shows: Lights Out, once bought, fades exactly as the Biscuit Tin does at 23 prize money. Only the tooltip
      says "Sold." against "Not enough prize money."
    - The shop has no heading, while every other page between fights has one.
    - Shots: `83-shop-bought.png`, `79-shop-1024x768.png`.
11. **The plan prints "GUARD POST" under row 1, with no way to it (1).**
    - What shows: the room that the tooltips call the Guard post (row 10, Cell Nine) is drawn as a plain fight, and the
      key has no guard post.
    - Read cold, there are two guard posts, and the printed one looks like a room.
    - Shot: `77-after-7a-card.png`. It touches ask T7-post-word.
12. **At motion off, the last shut of a fight cuts straight to the reward (1).**
    - What shows: the page changed in under 26 ms, with no frame of the door shutting or of the pen's count.
    - Other steps at off keep their numbers: hits show "-0" and "-1" at his feet (`118b-dive.png`).
    - Shot: `112-motionoff-sheet.png`.

Known and waiting on asks, seen again and not counted:

- During the intro and scenes, the bar's buttons stand covered (T7-scene-click).
- A hand of seven at 1024 fans with no names (T7-fan-names).
- The disabled TAKE A CARD OUT looks live (T7-undo-look).
- The Tenant's lines are about a man, and its room deals a moth (T7-tenant-moth).
- The trophy offer has no leave (LN41, T5-trophy-leave).
- A Hard room's pay is a trophy glyph on the plan, with the word only in its tooltip (LN127, T7-harder-pay-words).
- "Guard post" (T7-post-word).
- A Shaken chip appears only at the next turn (round 2's open item). On 7A the thousand eyes' hit fell from 10 to 6,
  and the chip came a turn later.

## What passed

- **Controls.** On every page I reached, at all five sizes, no control is off the window, cut by a parent or covered.
  The bar's buttons under the intro and scenes are known (T7-scene-click). Under an open drawer they are covered by
  design.
- **Pages reached.** The title with and without a save (the save warning reads), the new-run page, the intro and the
  scenes. The fight in every state I made: holding, set to shut, bursting, caged, after a burst, with a dare open and
  met, and Dead Air in hand. Also the card and trophy rewards, the Stores, the shop and its take-out, the map with
  walked-past and got-out marks, a Rest passed, the deck, map and settings drawers, and both lost endings.
- **Tooltips.** Fight 1 at 1024, 1440 and 2560 has 33 targets, and each opened inside the window. Every other control
  I hovered had a tooltip.
- **Resize.** Across 1100x700, 1500x800, 1024x768, 2000x1200, 1300x1000 and 1280x720, the END TURN disc and the first
  hand card stood at the same place at 0 and 150 ms. No blank, and the pending door choice was kept.
- **LN119.** The call is told once: intro screen 3 led straight into fight 1, with no row-1 scene.
- **LN17, LN26 and LN27.** The play disc keeps END TURN in words, with LIKE & SUBSCRIBE in his chalk beside it. The fight
  reads as a video: a view count, a bell, and the timeline along the hand's band.
- **Round 2's mends I saw work.**
  - Card names on narrow faces stand whole at 1024.
  - The pen's row stays inside its plate after a burst.
  - Undo leaves no stale forecast.
  - A Rest passed shows "+18" on paper.
  - Both lost endings count the cages ("12, in 9 cells" with the bell at 12; "2, in 1 cell" with the bell at 2), with
    TITLE SCREEN at the right.
  - The bar says prize money in a fight and between fights.
- **No page error.** All three recorded runs replay to their final state.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's built client (`3c759ab2`) from my scratch | Rebuild at HEAD | HEAD `5acbb4e6a` adds records only; a copy writes nothing in the lane | Rebuild, then rerun `driver.mjs` against it |
| 2 | Filed no asks; finding 2's likely cause and finding 8's glyphs are named for the fixer | Append asks to `run/asks.jsonl` | The brief lets a looker write only its report and notes | File them from the findings |
| 3 | Played Regular at 1024x768 and Hard at 1280x720; checked states at all five sizes | Play at every size | The brief names two play sizes; round 2 played the same two | Replay at 1440, 1920 and 2560 |
| 4 | Gave the burst spiral (finding 6) as tuning | Count it as the screen's fault | Its cause is the pen's rules, which LN37 and LN43 place with the rules | Raise it as a defect for the module |
| 5 | Ranked finding 1 at 3, the top value short of a stop | 2 | The forecast is on the turn's main gesture, and it is off by 5 on the thing not aimed at | Lower it in the result |

## Late notes

I read the file at the start, at each append to my notes and before finishing. It held 46 rows: LN6 to LN44, LN115,
LN116, LN119, LN124 to LN127. LN127 was there at my first read, though the brief's launch list ends at LN126. No row was
added while I worked. The result lists each row.

## Done

- Three runs by mouse at 1024 and 1280: 10 fights entered, 7 won, 2 lost and 1 left after a turn. Also a Stores, a shop,
  a Rest, a Hard fight and its trophy, a dare met and a dare lost.
- Every state reached was checked at all five sizes with the control check.
- The tooltips were checked at three sizes.
- A resize sweep mid-fight, NAMES, and motion off.
- The recorded runs replayed with nothing refused.
- 12 findings with shots.
- The browser and the server are closed.

## Open

Findings 1 to 12 above, for the fixer, worst first. Finding 6 is tuning for the rules seat.

## Left

- Not reached: a Read page, Nan's hatch, a Rest page chosen, the boss and the won ending, and an Unknown that is not a
  fight.
- Light and lively motion were not compared.
- The gate and the composed screens were not read. Those are the fixer's (LN127).
- No whole fight was played at 1440, 1920 or 2560. At those sizes I checked states only.
