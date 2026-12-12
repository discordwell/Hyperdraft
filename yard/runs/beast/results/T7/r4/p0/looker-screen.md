# T7 r4 p0: looker-screen

Stage T7 (the slice) of `beast`, round 4. My lens is the screen at every size of the grid, with every control and
every state shown. I changed no code. Shots, the browser driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r4/p0/looker-screen/` (`shots/`, `runlogs/`, `runlog-report/`, `driver.mjs`,
`act.py`, `st.py`, `g.sh`).

## In one line

Round 3's build plays from the title to a won ending, and no control is off the window, cut or covered on any page at
any of the five sizes. These are the main problems:

- A thing frightened past its nerve still traps the fight, at Regular as well as Hard (LN152, LN156).
- A plotted course is wiped after every fight.
- A card drawn into the hand can stay raised with a forecast nobody asked for.
- Cards in a fanned hand stay blank after the cards beside them are played.

## What I played

The build I played is round 3's: the lane's `packages/shell/dist/beast`, built at `7029e7b9` (the beast and shell
sources are the same as at the round-3 checkpoint `324db9e94`). I copied it to my scratch before the round-4 fixer
touched the lane, served it on its own port, and played it by mouse in a headless browser.

- **Run 1: Regular, 1024 by 768, won.**
  - Title, the new-run page, the intro's three screens, and fight 1 (two Drain Hands and a moth), won on turn 3.
  - Nan's scene, then 2A (The Tenant: a burst on purpose, then a shut).
  - Ruth's scene, then 3A (rats and a moth: held, then shut), then 4A (the chair).
  - 5B, the Shop: bought a card and took out Duck.
  - The lockers scene, then 6A: three things shut on one turn, with a dare won.
  - 7A, the Hard fight (the Hall Monitor and a guard), and its trophy (the Tally Stick).
  - 8A and 9A, then the Cell Nine scene and fight, with a dare paid at the next press.
  - 11B, the Read: upgraded a card.
  - The boss (the Counting Man and two moths), the act's close, and the won ending ("LOCKED UP: 22, IN 15 CELLS",
    which matches my own count).
- **Run 2: Hard, 1024 by 768, lost.** The owner's seed 3919102971, opened with `?hooks&seed=…&record=1`.
  - Fight 1: I over-frightened a guard on purpose and got out by luck on turn 3.
  - The deck, map and settings drawers.
  - The Tenant with NAMES on and motion off: I was trapped and lost.
- **Run 3: Regular, 1280 by 720, lively motion, lost.** My own Surprise! put the last moth of fight 1 past its nerve,
  and I lost there.
- **Run 4: Regular, 1024 by 768.** Fight 1, a plotted course, 2A, and the map again.
- **Checks at every state.** At each state I ran the control check at all five sizes (1024x768, 1280x720, 1440x900,
  1920x1080, 2560x1440). Tooltips were read on fight 1, the map, the card reward and the won ending. The resize sweep
  ran mid-fight across six sizes, read at 0 and 150 ms. Fight 1 was also checked at the owner's window, 1728 by 923.
- **Replay.** `node packages/sim/bin/runlog.ts <runlogs> --bot none`: 4 runs, 261 decisions, 0 refused. The page logged
  no errors.

## Findings

Worst first, on the result's scale of 1 to 3. I found no screen defect that stops a player from going on. Finding 1 ends
the run, and LN156 says it blocks play: see decision 4.

1. **A thing past its nerve traps the fight, and nothing on the screen gets the player out (3).**
   - **Hard, the Tenant (one moth), seed 3919102971.**
     - Hello, Everybody!, Surprise! and the bars put the moth at 11/8 against 8 bars, so the pen burst.
     - From then on, each hand put up 8 bars at most against a push of 9 to 10, and Put Up Bars is itself Loud.
     - The burst count climbed (Riled 7, 8 … 21), and I lost about eight turns later.
     - Shots: `92-2b-hard.png`, `93-tenant-t1.png`, `94-tenant-t2.png`, `95-rs-4-a.png`.
   - **Regular, fight 1, run 3.**
     - Surprise!'s own Loud 1 put the last moth at 11/8 against 8 bars, and the pen burst.
     - In the next six turns, only one hand could have held it (two Put Up Bars and Duck: 12 against 12).
     - The fight cost 64 health and the run (`102-reg-trap-t4.png`).
   - **Hard, fight 1, run 2.** A guard at 17/14 burst twice. I got out only because the other guard stayed at 7/14 and
     a hand reached 14 bars against 13.
   - **What the screen shows.** The forecast does show the burst before the click: hovering Hello, Everybody! draws
     →8 on the plates, the push →18 and the burst mark (`101-hover-hello.png`). No card, control or tooltip offers a
     way to bring a thing back from past its nerve (LN153).
   - This is LN152 to LN156, seen on round 3's build at Regular too. The fixer mends it this round.
2. **A plotted course is wiped after every fight (2).**
   - On the plan I plotted 3C, 4C and 5C, which draws the dashed course (`105z.png`). I then went to 2D on that course
     and won the fight. The plan came back with no course on it (`107z.png`).
   - Round 1 lost the same way: 5A, 6A and 7A, plotted before 4A, were gone at row 5 (`42-map-row5.png`).
   - LN23 and LN22 ask for a map the player plots a course out on. As drawn, the course must be plotted again at every
     stop.
3. **A card drawn into the hand stands raised with a forecast, after the pointer has left (2).**
   - In 8A I played Read Me the Rules. The Surprise! it drew stood raised over the hand, and both plates drew →6, with
     nothing held and the pointer moved to three places (`62-8a-after-draw.png`, `62bz.png`).
   - It cleared only when I moved the pointer over the card and off again.
   - The screen forecasts a play nobody is making (B5.29-page-says).
4. **Cards in a fanned hand stay blank when the cards beside them are played (2).**
   - At 1024, a hand of seven or more fans with name-less spines (ask T7-fan-names). After a few plays, the cards left
     keep that look while they stand wholly in view.
   - In 4A, a 112 px card showed only a bars glyph, and the next showed only a Loud chip and a glyph
     (`40-4a-set.png`). 6A, a hand of nine at 1024 and Cell Nine at 1280 by 720 look the same (`51-6a-set.png`,
     `56-hand9-1024.png`, `66-cell9-sheet.png`).
   - The hand cannot be read without hovering each card (L74).
5. **A held aim card with nothing pointed at draws the target's number on every plate (1).**
   - With Surprise! held and the pointer on empty floor, all three plates draw →6. Pointed at the moth, they draw the
     right numbers: →1, →1 and →6 (`07cmp.png`).
   - Round 3's mend for the pointed case holds. The unpointed case still reads as "each goes to 6".
6. **The map key's last line overruns its row (1).** "Got out, waits ahead" runs 13 px past its row and stops 2 px
   from the key card's edge, at every size (`68k.png`; measured at all five sizes).
7. **The Shop's shelf jumps when a card is taken out (1).** Once the take-out row goes, the shelf is centred again and
   drops about 180 px at 1024, away from where the player was buying (`45-shop-pick.png`, then
   `46-shop-tookout.png`).
8. **A caption on his side wraps badly at 1024 (1).** On 7A the label stands alone in a wide box, with the line
   centred and broken as "Something in a guard's / cap is walking the block," (`55z.png`).
9. **The won ending still says something waits ahead (1).** The bar's "Hard rooms walked past: 2" tooltip says "What
   was in them got out, and is waiting further on", after the run is won.
10. **The Gym's line does not match its room (1).** 8A says "Something in the gym is doing push-ups" and deals rats
    and a guard. It is the same kind of fault as ask T7-tenant-moth, and the gameplay lane's.
11. **A reward card splits a keyword from its number (1).** The card texts break as "LOUD / 2." and "Gain 4 /
    BLOCK." (`18-reward-1024x768.png`, `27-after-2a.png`).

Known and waiting on asks, seen again and not counted:

- Scenes and the intro cover the band and the bar (T7-scene-click).
- Nan's picture jumps between pages (T7-scene-steady).
- The last blow is barely seen before the reward (T7-last-blow-hold).
- The trophy offer has no leave (T5-trophy-leave).
- A disabled TAKE A CARD OUT looks live (T7-undo-look).
- The Tenant's lines are about a man (T7-tenant-moth).
- Ruth's scene names no one the player has met (T7-ruth-cold), and Gus is named before he is met (LN41).
- The bar's counts have no tooltip (T7-dress-tips).
- A lost ending counts no cages from the lost fight (T7-lost-cells).
- The plan's "Hard fight" labels overflow their buttons. The label is hidden text: the control check flags it and the
  plan draws a glyph.

## What passed

- **Controls.** On every page I reached, at all five sizes, no control is off the window, cut by a parent or covered.
  The exceptions are by design: the band under scenes (known) and the plan under an open drawer. The pages: the title,
  the new run, the intro, fights, card and trophy rewards, the map, the Shop, the Read, scenes, the act's close, both
  endings, and the drawers. Fight 1 at 1728 by 923 is clean too.
- **Round 3's mends.**
  - The END TURN tooltip no longer sticks through the enemy turn (`12-press-sheet.png`).
  - A pointed figure takes the aim preview.
  - The Shop has a heading and a Sold space.
  - END TURN names the dare won or lost.
  - The forfeit chip, Indoor Voice's tips and the cleared tally on the room being fought were not reached this round.
- **Forecast against result.** Every END TURN line I checked matched the press that followed: holds, shuts, bursts,
  hits and dares.
- **Tooltips.** Every target on fight 1 (42), the map (36), the card reward and the won ending opened inside the window
  at 1024.
- **Resize.** Across 1100x700, 1500x800, 1024x768, 2000x1200, 1300x1000 and 1280x720, END TURN and the first hand card
  stood at the same place at 0 and 150 ms, with no blank.
- **Alive.** At lively motion, a moth steps across to hit him, "-5" shows at his feet, the held moth keeps its place,
  and its cage drops in (`99-lively-sheet.png`).
- **LN119.** The call is told once: intro screen 3 leads straight into fight 1.
- **LN17, LN26, LN27.** The play disc keeps END TURN in words, with LIKE & SUBSCRIBE in his chalk beside it.
- **LN22, LN23.** The plan shows every room's kind ahead and the corridors between them. The Hard rooms show a trophy
  mark, and the key says what each means.
- **Recorded.** Four runs replay to their final state, with nothing refused.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played round 3's build (`7029e7b9`) from a copy in my scratch | Wait for and play the round-4 fixer's build | LN151 says the lookers play round 3's build whole; a copy writes nothing in the lane | Rebuild at the fixer's head and replay `act.py` |
| 2 | Used `?hooks&seed=` to start runs on the owner's seed and Cell Nine's | Random seeds only | LN156 names seed 3919102971; the hooks page records with `&record=1`, and every run replays | Replay at random seeds |
| 3 | Filed no asks; finding 10 is named for the fixer to pass to gameplay | Append asks to `run/asks.jsonl` | The brief lets a looker write only its report and notes | File it from the finding |
| 4 | Rated finding 1 at 3, not 4 | 4 | The fight ends, in a loss, so the player can start again. LN156 says a fight a person cannot leave blocks play | Raise it to 4 in the result |
| 5 | Played two sizes, 1024 and 1280, and checked states at all five | Play whole fights at every size | The brief names two play sizes | Replay at 1440, 1920 and 2560 |

## Late notes

I read the file at the start (47 rows, to LN151), at each append to my notes, and before finishing. At my last read it
held 52 rows: LN6 to LN44, LN115, LN116, LN119, LN124 to LN127, and LN151 to LN156. LN152 to LN156 were added while I
worked, and I played the owner's seed for them. The result lists each row.

## Done

- Four runs by mouse at 1024 and 1280: 15 fights entered, 13 won and 2 lost.
- I reached the boss and the won ending, a Hard fight and its trophy, the Shop, the Read, every scene on the route, the
  three drawers, NAMES, and motion off and lively.
- Every state was checked at all five sizes.
- 11 findings, with shots.
- The browser and the server are closed.

## Open

Findings 1 to 11 above, for the fixer, worst first. Finding 1 is LN152 to LN156, which the fixer is on this round.

## Left

- Not reached: a Rest page, Nan's hatch, Indoor Voice and the forfeit chip.
- The gate, the composed screens and art.screens were not read. Those are the fixer's (LN151).
- No whole fight was played at 1440, 1920 or 2560. At those sizes I checked states only.
