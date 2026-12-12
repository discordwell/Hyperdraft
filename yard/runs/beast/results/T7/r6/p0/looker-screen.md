# T7 r6 p0: looker-screen

Stage T7 (the slice) of `beast`, round 6. My lens is the screen at every size of the grid, with every control and every
state shown. I changed no code. Shots, the driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r6/p0/looker-screen/` (`shots/`, `runlogs/`, `runlog-report.txt`, `driver.mjs`,
`act.py`, `st.py`, `g.sh`, `spines.py`, `stillend.sh`).

## In one line

Round 5's build plays from the cover to a won ending and a lost one. The owner's soft lock is gone on his own seed, and
Duck's calm works and is forecast. No control is off the window, cut or covered on any page at any of the five sizes.
These are the main problems:

- Once, an aim card's tooltip stayed open over the stage after the pointer left. It hid the rat swarm's Fright plate.
- At 1024, a hand of seven cuts every SURPRISE! spine to "SURPRI". The gate does not see it.
- At 1024, once a hand holds six cards, Duck shows only its Block. Its calm, the answer LN153 wants on the screen, is
  not drawn until you hover.

**Can a person who has read nothing play Act 1 through from the cover (LN163)?** Yes, from what the screen shows. I
played Act 1 from the cover to the won ending on Regular at 1024 using only the screen and its tooltips. Nothing
stopped play, every page could be left, and every END TURN forecast matched what followed. A cold player will still
hit these:

- Duck's calm is hidden at rest in a hand of six or more at 1024.
- The pen's scare can force a burst the next turn that nothing in hand can stop (finding 4).
- Room lines name things the stage does not draw.
- Nan says "Take one." and nothing is offered (T5-nan-take).

## What I played

I played the lane's `packages/shell/dist/beast` (`index.html` `e6fd461dd256`, `build.json` `f248720e`), which is
round 5's build after the merge from the trunk. I copied it to my scratch, served it on its own port, and played it by
mouse in a headless browser.

- **Run 1: Regular, 1024 by 768, won.**
  - The title, the new-run page, the intro's three screens, and fight 1. In fight 1 I held one moth, took the forced
    burst, then caged the rest with Duck.
  - Nan's scene, then a course plotted through the Stores, the Shop, the Read and a Rest.
  - 2A (the Coat Rack), Ruth's scene, 3F, the Stores (Stunt Mat), 5E, the lockers scene and fight, and the Shop (a buy
    and a take-out).
  - 8B (the gym), the Read, Cell Nine's scene and fight, a Rest, the boss, the act's close, and the won ending
    ("LOCKED UP: 22, IN 12 CELLS", which matches my count).
- **Run 2: Hard, 1280 by 720, lost.** The owner's seed 3919102971 (`?hooks&seed=…&record=1`).
  - Fight 1, then The Tenant entered with the pointer held still on the stop.
  - In The Tenant I played the owner's first turn as he played it: Hello, Everybody!, Surprise!, Put Up Bars and Lean
    on It.
  - The Barricade, with NAMES on and lively motion, lost on purpose. The lost ending reads "LOCKED UP: 3, IN 2
    CELLS", which is correct.
- **Run 3: Regular, 1440 by 900, left in play.** Fight 1 and 2B, with four tries at dealing a hand under a still
  pointer. A resize sweep mid-fight, the deck, map and settings drawers, Undo, and the title with a saved run.
- **Checks at every state.** The control check ran at every state I reached, at all five sizes. Tooltips were swept on
  the title, the new run, the intro, fight 1, both rewards, the map, the Stores, the Shop, the Read, the endings and the
  drawers.
- **Replay.** `node packages/sim/bin/runlog.ts <runlogs> --bot none`: 3 runs, 219 decisions, 0 refused. One run was
  won, one lost and one left in play, as played. The page logged no errors.

## Findings

Worst first, on the result's scale of 1 to 3. No defect I found stops a player from going on.

1. **An aim card's tooltip stayed open after the pointer left (2).**
   - **Where.** 8B at 1024, a hand of eight, entered from the Shop's LEAVE. The pointer was still over the hand while
     the cards were dealt.
   - **What I saw.** I moved the pointer to the stage twice, with nothing hovered or focused. "PLAY SURPRISE! Drag it
     onto a thing, or click it and then the thing." stayed open over the rat swarm's Fright plate (`61-after-shop.png`,
     `61b-after-move.png`). It closed only when I hovered that spine and left it.
   - **Not repeated.** Four more deals under a still pointer did not do it: two keyboard ends of turn, a map stop at
     1440, and a draw into a fan at 1024. For a play card, the pointed state now clears on the first move
     (`94-tenant-moved.png`, `112-t3-dealt.png`). That is round 5's finding 1, mended for play cards. The stuck case
     was an aim card in a fan, where the cards overlap.
2. **At 1024, a hand of seven cuts SURPRISE! to "SURPRI" (2).**
   - The spine's title is 44 px wide in a 31 px box, and the next spine covers the rest. This shows in 5E, the lockers
     fight and run 3 (`44-5e.png`, `51-6a.png`, `45-hand7-sheet.png`). At 1280 and up, the same hand shows whole
     faces.
   - `screen.clipping` passes because it does not read words covered by a sibling. That is a gap in the harness, and
     the fixer should file it as an ask (B5.18-harness-gap).
3. **At 1024, compact faces drop the effect that has no number (2).**
   - In a hand of six or more, Duck's compact face and spine show only its shield and "6"
     (`29b-2a-before-duck.png`, `31-2a-six-sheet.png`). "Everything past its nerve calms back down to it" appears only
     on hover. This is the means LN153 wants on the screen. The deck reaches eleven cards after the first reward, so
     from fight 2 on, a hand of six or more is usual at 1024.
   - I Bet I Can's compact face shows its bars and Loud but not its dare.
   - At 1280 and up, full faces show both.
4. **Holding the door can force a burst the next turn (1).**
   - In fight 1 I held one moth. The pen's scare took two moths from 7/8 to 8/8, so they had to run in. Duck cannot
     calm a thing that is at its nerve, only past it.
   - The door could not be shut ("Pen will burst … so the door can't be shut"). The hand had 2 bars to give against a
     push of 22 on 15 bars (`14-f1t3.png`).
   - The hold forecast said "every loose thing takes 1 Fright". It did not say that two would run in and burst the
     pen. The burst is no lock: things come out at half their nerve. This is for the rules lens too.
5. **Counts at zero stand on the screen (1).**
   - In the bar, "Forfeit owed: 0 health" (`65-reward-8b.png`).
   - Over the Beast's plate, "−0" (`70-cell9-moved.png`).
   - On the hits strip, "✸ 0" (`97-tenant-t2-preduck.png`) and "✚ −0" (`18-f1t4-shut.png`).
   - Each says nothing and counts as words at rest (L60).
6. **With NAMES on at 1024, Loud chips have no name, and names sit over their glyphs (1).**
   - The bars, Block and Frighten chips are named. The Loud chips on compact faces are not.
   - "BARS" and "FRIGHTEN" are written over the icons they name (`103-names-hand-zoom.png`). Round 5's finding 12 is
     half mended.
7. **Plotting a lower room drops the rooms plotted above it (1).**
   - Plotting 9C after 11B dropped 10 and 11B, though 9C still joins 10 (`27c-plotted.png`, `27d-plotted.png`).
   - An open room's tip still says what it pays but not that a click goes there ("FIGHT Win a card."). The rooms ahead
     say "Click to plot your course through it."
8. **A burst's press shows the plates after and the pen before (1).** For about 2 s, the plates read 4/8 while the pen
   strip still reads 17 / →22. The held door stays drawn over the first moth, and the runs-in ticks stay on things that
   are out (`15-burst-12-1677.jpg`). Round 5 mended the plate's middle number. The pen strip and the door still lag.
9. **The pictures do not show what the lines name (1).**
   - The row-6 scene shows no lockers (LN163's open item, seen again, `50-row6.png`).
   - Cell Nine's "walls covered in tally marks" stand over the plain corridor (`68-after-read.png`).
   - Every fight room uses the same corridor: the laundry's dryers, the gym, the boiler room, the staff showers and
     the lockers (`95-rs-sheet.png`, `51-6a.png`).
10. **The Counting Man's attack reads cross, not dreadful (1).** He frowns and raises his gloved hands
    (`78-boss-attack-zoom.png`). This is LN28, and LN163's open item, seen again.
11. **A lethal END TURN forecast does not say the run ends (1).** At 10 health it reads only "Then they hit you for
    24.", and the press ends the run.
12. **The likes never move (1).** Views climb (214 to 1,028) and subscribers climb (0 to 22), but likes stay at 1 all
    run (LN26).
13. **Small wording faults (1).**
    - The Read page's SKIP button has the tooltip "Close the book".
    - The Shop's "A card is taken out" does not say which card.
    - Forecasts name things with no article: "Office Chair and two Hall Moths run into the pen", "Drain Hands runs
      into the pen".

Known and waiting on asks, seen again and not counted:

- I Bet I Can+ is cut at the Read page's edges at 1024 (T7-narrow-fit).
- The Coat Rack's line is about a coat rack over an Office Chair, and its win line too (T5-room-story).
- The gym's lines (T7-room-lines). The Tenant is "this man" (T7-tenant-moth).
- Cell Nine's scene and win line name the Counting Man (T7-cell-nine-line). Gus is named in the lockers' win line
  (T5-gus-early). Ruth is named cold (T7-ruth-cold).
- Nan says "Take one." and nothing is offered (T5-nan-take).
- A Rest happens off screen (T7-rest-seen). A wrapped caption stands far from its speaker (T7-caption-wrap). The
  rarity pin sits over long titles (T7-rarity-pin).
- Hard says "less healing" (T7-hard-healing). The first reward offers Hype cards with nothing that reads Hype
  (T5-card-now).

## What passed

- **Controls.** On every page I reached, at all five sizes, no control is off the window, cut by a parent or covered.
  The only exceptions are by design: drawers and scenes cover what is under them, and a Hard room's trophy mark
  stands past its box.
- **The owner's soft lock (LN152, LN155, LN156).** On Hard, seed 3919102971, The Tenant came to 11/8 (+3) against 8
  bars, just as for the owner. The pen burst, and the moth came out at 4/8 with the bars at none. On turn 2, Steel
  Bars, Put Up Bars, Lean on It, two Surprise!s and Duck shut it in (`95` to `98`).
- **LN153.** Duck's preview draws →8 on the plates, →6 on the push and the pen's new push (`17-duck-preview.png`). I
  used it in 11 of the 13 fights to bring things back to their nerve before a shut.
- **Round 5's mends that hold.**
  - The new-run page's controls have tooltips.
  - A play card dealt under the pointer clears on the first move.
  - The held door is as wide as the thing.
  - A room's name is its own sentence in its tip.
  - LEAVE moves 10 px after a take-out, not 370.
  - Narrow faces show up to three numbers. Views climb with each thing caged.
  - The trophy mark reads as a cup.
  - The lost ending gives its count.
- **Forecast against result.** Every END TURN line I checked matched the press that followed: holds, shuts, bursts,
  hits, dares won and lost, and the Stunt Mat taking a forfeit.
- **Resize.** I swept 1100x700, 1500x800, 1024x768, 2000x1200, 1300x1000 and 1280x720 mid-fight. Nothing went blank,
  and END TURN and the first hand card stood still between the 0 and 150 ms reads.
- **Alive.** Figures idle. Guards and the Counting Man step in to hit, and the Beast flashes and reels at lively
  motion. Cages drop in on a shut (`13-press-sheet.png`, `104-lively-sheet.png`, `78-boss-press-sheet.png`).
- **Recorded.** Every run replays to its final state, with nothing refused.
- **LN119, LN17, LN22, LN23, LN24, LN26, LN27, LN124, B5.27.**
  - The call is told once.
  - The play disc keeps END TURN in words, with LIKE & SUBSCRIBE in his chalk.
  - The plan shows every room's kind ahead, the corridors, the way taken, the rooms walked past and cleared, and what
    waits ahead.
  - The screen says "prize money", "trophy" and "ends".

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played the lane's built client (`e6fd461dd256`) from a copy in my scratch | Rebuild at the lane's head | It is round 5's build, which LN163 asks the lookers to play; a copy writes nothing in the lane | Rebuild and replay `act.py` |
| 2 | Filed no asks; finding 2 names the harness gap for the fixer to file | Append the ask myself | The brief lets a looker write only its report and notes | File it from finding 2 |
| 3 | Rated Duck's hidden calm 2 | Rate it 1, since a hover shows it | LN153 asks for the means "shown on the screen"; at 1024 it is hidden at rest from fight 2 on | Lower it in the result |
| 4 | Reported the stuck aim tooltip from one sighting at 2 | Leave it out until it repeats | It hid a plate's numbers, and it is round 5's finding 1 in a form the mend did not reach | Drop it if the fixer's test shows it cannot happen |
| 5 | Rated nothing 4 | Rate the forced burst higher | Every fight ended; both endings were reached | Raise it in the result |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 55 rows each time: LN6 to
LN44, LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161 and LN163. LN163 was new since the brief's
launch list. The result lists each row.

## Done

- Three runs by mouse at 1024, 1280 and 1440: 13 fights entered, 11 won, 1 lost on purpose and 1 left in play.
- I reached the boss and both endings, the Stores, the Shop (a buy and a take-out), the Read, a Rest, every scene on
  two routes, the three drawers, NAMES, lively motion, Undo, the owner's soft-lock fight, and the title with and
  without a save.
- Every state was checked at all five sizes, and the window was resized mid-fight.
- 13 findings, with shots.
- The browser and the server are closed.

## Open

Findings 1 to 13 above, for the fixer, worst first. The fixer should file finding 2's gap as an ask to the harness.
The band `art.screens` (38 faults at the last gate) is the fixer's, and LN163 names its cause.

## Left

- I did not read the composed screens, `art.screens` or the cold read. Those are the fixer's.
- I did not replay Cell Nine on Hard seed 1001515.
- I made no whole run at 1920 or 2560. At those sizes I checked states only.
- The stuck aim tooltip did not repeat in four tries, so I have no steps that bring it back every time.
