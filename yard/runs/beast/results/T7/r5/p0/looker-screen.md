# T7 r5 p0: looker-screen

Stage T7 (the slice) of `beast`, round 5. My lens is the screen at every size of the grid, with every control and every
state shown. I changed no code. Shots, the browser driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r5/p0/looker-screen/` (`shots/`, `runlogs/`, `runlog-report/`, `driver.mjs`,
`act.py`, `st.py`, `g.sh`).

## In one line

Round 4's build plays from the title to a won ending and a lost one. The owner's soft lock is gone on his own seed. No
control is off the window, cut or covered on any page at any of the five sizes. These are the main problems:

- A card dealt under the pointer stays raised with a forecast and a tooltip after the pointer leaves.
- One card is Loud but has no Loud chip, and at 1024 no card on the Read page shows its Loud chip.
- The new-run page has no tooltips, and the gate never records that page.
- The gate's clipping faults on the trophy and Stores offers come from a hidden separator in the shell. No word is
  cut on the screen.

## What I played

I played the lane's `packages/shell/dist/beast`, built at `4a13432c`, the lane's head. The head adds only records on
top of that build (`fe52350b7`). I copied the build to my scratch before the round-5 fixer touched the lane, served it
on its own port, and played it by mouse in a headless browser.

- **Run 1: Regular, 1024 by 768, won.**
  - Title, the new-run page, the intro's three screens, and fight 1. I burst the pen on purpose on turn 1, then shut
    three in on turn 4 with Duck's calm.
  - Nan's scene, then a plotted course (3A, 4A, 5A), and 2A.
  - Ruth's scene, then 3A (two chairs and a guard), and the Shop. The run went straight on to the Shop with one way
    out: I bought a card and took a card out.
  - 5A, the lockers scene, and 6A, where I won a dare.
  - 7A, the Hard fight (two rat swarms), and its trophy offer.
  - 8A, then 9A, the Read: I made a card better.
  - The Cell Nine scene and fight. Then 11A, a Rest that happened off screen.
  - The boss (the Counting Man and two moths, 6 turns), the act's close, and the won ending ("LOCKED UP: 26, IN 14
    CELLS", which matches my count).
- **Run 2: Hard, 1280 by 720, lost.** The owner's seed 3919102971, opened with `?hooks&seed=…&record=1`.
  - Fight 1.
  - The Tenant, with the owner's first turn played as he played it: Hello, Everybody!, Surprise!, Put Up Bars and Lean
    on It. Then the night guards with NAMES on and lively motion.
  - A loss on purpose, which reached the lost ending ("4, IN 4 CELLS", correct).
- **Run 3: Regular, 1728 by 923, the owner's window.** Fight 1, the deck drawer, the map drawer, the settings drawer,
  and Undo.
- **Checks at every state.** The control check ran at every state I reached, at all five sizes. Tooltips were swept
  on fight 1, the map, the card reward, the Shop, the Read, the trophy offer and the settings drawer. A resize sweep
  ran mid-fight across six sizes, read at 0 and 150 ms.
- **Replay.** `node packages/sim/bin/runlog.ts <runlogs> --bot none`: 3 runs, 224 decisions, 0 refused. One of the 3
  is an empty run I started by mistake. The page logged no errors.

## Findings

Worst first, on the result's scale of 1 to 3. No defect I found stops a player from going on.

1. **A card dealt or moved under the pointer stays pointed after the pointer leaves (2).**
   - **2A.** I entered 2A from the plan. Steel Bars was dealt under where the stop had been and stood raised with its
     forecast (→2 on every plate, →13 bars). I moved the pointer away twice. The card stayed raised, and its tooltip
     "PLAY STEEL BARS" opened over its title (`24-2a.png`, `24b-2a-rest.png`, `24c-2a-moved.png`).
   - **3A.** Surprise! did the same (`32-3a.png`).
   - **The boss.** After Head Count drew two cards, "PLAY LEAN ON IT" stayed open over the hand with the pointer
     elsewhere and nothing focused (`80-headcount.png`, `80b-headcount-later.png`).
   - It clears only when the pointer goes over the card and off again. Round 4 mended this when the hand changes;
     the first deal of a fight, and a draw, still leave it. The screen forecasts a play nobody is making
     (B5.29-page-says).
2. **A Loud card with no Loud chip (2).**
   - You Haven't Heard the Prize! is Loud 1, and its text says so. It wears no Loud chip anywhere: on the reward, on
     its raised face, as a compact face, as a fanned spine, and on the Read page at 1280 (`59-map-row8.png`,
     `64-hover-prize.png`, `80b-headcount-later.png`). Its preview does draw →12 from its Loud.
   - On the Read page at 1024, no card shows its Loud chip. At 1280 and up, every Loud card does except the Prize
     (`69-read-sheet.png`).
   - Loud is what bursts the pen (LN152). L74 has it read by eye, by the chip.
3. **The new-run page's controls have no tooltips, and no frame records that page (2).**
   - REGULAR, HARD, BACK and START say nothing on hover, at every size (`02-newrun-1024.png`).
   - The gate's `screen.tip-every-control` lists the title's NEW RUN and SETTINGS, the aim cards and the endings'
     buttons. It never lists this page, because the recorded frames do not reach it (B5.4-tip-every-control, LN160).
4. **The gate's "words cut inside" faults are a hidden separator, not cut words (2).**
   - The faults on the trophy offer and on the Stores ("The Old Padlock: The first door you shut", "The Bullhorn: …",
     "Crowd Pleaser: …") come from the shell's own part. `packages/shell/src/ui/Offer.tsx` line 46 draws a
     screen-reader ": " in a 1 by 1 box with its overflow hidden (`UNSEEN`). That box came in with the answer to ask
     T7-offer-words (`e64d1ab42`).
   - On the screen, the trophy texts are whole at all five sizes (`58-trophy-*.png`).
   - The shell's part fails the harness's own check. That is an ask to the harness for the fixer to file. "A Week Goes
     By" standing 0.58 px past its box at 1920 is a separate fault of the client's card.
5. **A hand of eight at 1024 is still nameless spines (2).** The client still draws its own fan. In 8A, Cell Nine and
   the boss, the cards show only their chips, so the hand cannot be read without hovering each card
   (`61-fan8-sheet.png`, `72-cell9.png`). The shell's `handRow` (ask T7-fan-names, answered) is LN160's for this round.
6. **A held thing's pen is drawn narrower than the thing (1).**
   - A held Rat Swarm gets its bars over a third of the swarm, and the rest stands outside. A held moth's wings stand
     outside its bars, at all five sizes (`56z.png`, `57-held-sheet.png`, `78-boss-t2.png`).
   - The held-door picture also carries a pink tick at its corner. It looks like the plates' "runs into the pen" tick
     (`data-held-door` svg).
7. **The plan's room tips run a scene's name into the sentence (1).**
   - "Win a card. The Night Shift's Lockers Click to plot your course through it." and "Win a card. Cell Nine Click to
     plot…" (`22z.png`).
   - The room he stands in says only "FIGHT Hall Moths" or "FIGHT The Drain".
   - An open room's tip says what it pays, but not that a click goes there.
8. **Taking a card out moves LEAVE 370 px (1).**
   - After TAKE A CARD OUT, the deck row and the take-out row vanish, and LEAVE jumps from y 718 to 348 at 1024.
     Nothing says which card went (`41-shop-picked.png`, `42-shop-tookout.png`).
   - Buying a card moves the deck row and LEAVE down 5 px.
   - The shelf itself now stands still, which was round 4's mend.
9. **During a burst's press, the plate shows a number that is neither before nor after (1).**
   - In the Tenant, the moth's plate went from 11/8 to "7/8" with the +3 past-nerve mark, held that for 2.2 s, then
     showed 4/8. The pen strip kept "8 / 9" until the step ended (`96z.png`, `96y.png`).
   - The step tells the calm before the burst: "Hall Moth mends 4, to 4." comes before "The pen bursts". The forecast
     said the burst lets it out "back down to half its nerve". "Mends" is the health word (ask T7-health-forms).
10. **The hits total says "0 +?" while the forecast says the room clears (1).** In 5A, the chair with a hidden move
    was set to run into the pen, and END TURN said "That clears the room". The hits strip still read "0 +?"
    (`44-5a-set.png`).
11. **Compact faces leave out a card's main effect (1).**
    - A Week Goes By shows its bars and Block chips, but not its days.
    - Head Count and You Haven't Heard the Prize! show no chip at all (`43-after-shop.png`, `50-6a-t2.png`).
12. **With NAMES on, the hand's chips have no names (1).** The intents, plates and pen strip are named, but Frighten,
    Loud, bars and Block on the cards are not (`102-names-1024x768.png`).
13. **The Hard rooms' trophy mark reads as an hourglass at 1024 (1).** It is about 10 px across (`21z-hard.png`).
14. **The boss asked for no choices, and the fight was dull (1).** In the boss fight, turns 2 to 5 were the same: play
    every card in hand and hold the door. The fight cost 13 health (63 to 50). This is LN44's boss that does not
    threaten, and it belongs to the gameplay lane (A2).
15. **The view count and the likes never move (1).** The counts read 214 views and 1 like for the whole run. Only the
    subscribers count moves (3 to 26). The video reads at a glance as a video when its counts move (LN26).

Known and waiting on asks, seen again and not counted:

- The trophy offer has no leave (T5-trophy-leave).
- The Tenant's lines are about a man (T7-tenant-moth).
- Ruth is named cold (T7-ruth-cold).
- A Rest happens off screen. Its note says "You passed a bunk room on the way and slept" after the player picked it
  (T7-rest-seen).
- Shaken's chip reads "≈1" (T7-shaken-count).
- The Cell Nine scene's wrapped line stands far from its speaker (T7-caption-wrap).
- The bar's counts have no tooltip (T7-dress-tips).
- The boss's cage shows for under half a second before the close (T7-last-blow-hold).
- Nan says "Take one." and nothing is offered (T5-nan-take).
- The row-6 scene shows no lockers.

## What passed

- **Controls.** On every page I reached, at all five sizes, no control is off the window, cut by a parent or covered.
  The only exceptions are by design: the drawers cover what is under them, and scenes dim and cover the bar.
  - The pages: the title (with and without a save), the new run, the intro, fights, card and trophy rewards, the
    map, the Shop, the Read, scenes, the act's close, both endings, and the three drawers.
  - Fight 1 at 1728 by 923 is clean too.
- **The owner's soft lock (LN152, LN155, LN156).** On Hard, seed 3919102971, I played his first turn as he did. The
  moth went 3 past its nerve and the pen burst. The moth came out at 4/8, half its nerve, with the bars at none. On
  turn 2, Put Up Bars, Lean on It and Surprise! put it at 11/8 against 8 bars, and Duck calmed it to 8. The door shut
  on it, and the fight was won (`95-tenant-set.png`, `97-tenant-t2.png`).
- **LN153: the means to deal with a thing past its nerve is on the screen.**
  - Duck's text says it.
  - Its preview draws →8 on the plates, →6 on the push and →18 on the pen (`12-duck-preview.png`).
  - The forecast says what a burst leaves (`08-f1t1-played.png`).
- **Round 4's mends that hold.**
  - A plotted course is kept after each fight (`31-map-row3.png`, `52-map-row7.png`).
  - The Shop's shelf stands still.
  - A fanned card shows its face once its neighbour is played.
  - END TURN names the dare won.
  - TAKE A CARD OUT looks disabled while it is.
- **Forecast against result.** Every END TURN line I checked matched the press that followed: holds, shuts, bursts,
  hits and dares.
- **Tooltips.** Every target on fight 1 (44), the map, the card reward, the Shop, the Read, the trophy offer and
  the settings drawer opened inside the window. The exceptions are the controls in finding 3 and those the gate
  lists.
- **Resize.** Across 1100x700, 1500x800, 1024x768, 2000x1200, 1300x1000 and 1280x720, nothing went blank. END TURN and
  the first hand card stood still between the 0 and 150 ms reads at five sizes. At 1500x800 the 0 ms read still gave
  the old size's places; the screenshot taken at the same moment was already laid out.
- **Alive.** At lively motion, guards step across to hit him, he flashes and reels, and the intents leave during the
  enemies' turn and come back (`103-sheet.png`). Cages drop in on a shut (`15-press-sheet.png`).
- **LN119.** The call is told once: intro screen 3 leads straight into fight 1.
- **LN17, LN24, LN26, LN27.** The play disc keeps END TURN in words, with LIKE & SUBSCRIBE in his chalk beside it.
- **LN22, LN23, B5.27.**
  - The plan shows every room's kind ahead and the corridors between them.
  - It marks the way taken, the rooms walked past and the rooms cleared.
  - The Hard rooms carry a trophy mark, and their tooltip says "pays a trophy".
- **LN124.** The screen says "prize money", "trophy" and "ends".
- **Recorded.** Every run replays to its final state, with nothing refused.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played the lane's build at `4a13432c` from a copy in my scratch | Wait for the round-5 fixer's build | Lookers come first in this round; a copy writes nothing in the lane | Rebuild at the fixer's head and replay `act.py` |
| 2 | Filed no asks; findings 4 and 3 name what the fixer should file to the harness | Append asks to `run/asks.jsonl` | The brief lets a looker write only its report and notes | File them from the findings |
| 3 | Used `?hooks&seed=` for the owner's seed | Random seeds only | LN155 names seed 3919102971; the hooks page records with `&record=1`, and the run replays | Replay at random seeds |
| 4 | Rated nothing at 4 | Rate the stuck card higher | Every page could be left; both endings were reached | Raise it in the result |
| 5 | Played two sizes, 1024 whole and 1280 on Hard, and checked states at all five and at 1728 by 923 | Play whole runs at every size | The brief names two play sizes | Replay at 1440, 1920 and 2560 |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 54 rows each time: LN6 to
LN44, LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160 and LN161. The result lists each row.

## Done

- Three runs by mouse at 1024, 1280 and 1728: 13 fights entered, 11 won, 1 lost on purpose, and 1 left at its first
  turn.
- I reached the boss and both endings, a Hard fight and its trophy, the Shop (a buy and a take-out), the Read, a Rest,
  every scene on the route, the three drawers, NAMES, lively motion, Undo, and the owner's soft-lock fight.
- Every state was checked at all five sizes.
- 15 findings, with shots.
- The browser and the server are closed.

## Open

Findings 1 to 15 above, for the fixer, worst first. Findings 3 and 5 are LN160's work this round. Finding 4 needs an
ask to the harness. Finding 14 belongs to the gameplay lane (LN44).

## Left

- Not reached: the Stores, an Unknown that deals no fight, Indoor Voice in play, and the forfeit chip.
- The gate, the composed screens and art.screens were not read. Those are the fixer's.
- No whole run was played at 1440, 1920 or 2560. At those sizes I checked states only.
