# T7 r7 p0: looker-screen

Stage T7 (the slice) of `beast`, round 7. My lens is the screen at every size of the grid, with every control and every
state shown. I changed no code. Shots, the driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r7/p0/looker-screen/` (`shots/`, `runlogs/`, `runlog-report/`, `driver.mjs`,
`act.py`, `st.py`, `g.sh`, `burst.py`).

## In one line

Round 6's build plays from the cover to a won ending and a lost one, by mouse, at 1024, 1280 and 1920. No control is
off the window, cut or covered on any page I reached, at any of the five sizes. Most of round 6's screen mends hold.
Nothing stops a player. These are the main problems:

- In the boss fight, every forecast names him "the The Counting Man". This is new: round 6's article mend puts "the"
  before a name that already starts with "The".
- A burst with no calm in the press still shows the pen strip from before the burst, for about 1.3 s.
- At 1024, the narrow faces of Hold the Door and Room for One More drop or crowd an effect.
- The act's closing picture pops in after its lines.

## What I played

I played the lane's `packages/shell/dist/beast` (`build.json` `5b98410d`, `index.html` `f4cb2c98759a`). That is round 6's
build after the merge from the trunk, the build the gate made at 13:25Z. I copied it to my scratch, served it on its
own port, and played it by mouse in a headless browser.

- **Run 1: Regular, 1024 by 768, won.**
  - The title, the new-run page, the intro's three screens, and fight 1, which I won on turn 3 with two shuts.
  - Nan's scene. Two plotted courses.
  - 2C (the laundry, three moths: a hold, then a shut on three), Ruth's scene, 3G (The Tenant), the Stores (The One
    with the High Ceiling), and the Shop (a buy and a take-out).
  - The row-6 scene and the lockers fight, under High Ceiling. 7F, a Hard fight with two Rat Swarms, and its trophy.
  - 8A, the Stores (Stunt Mat), Cell Nine's scene and fight, the Read (Duck+), and the boss on turn 3.
  - The act's close and the won ending, "LOCKED UP: 20, IN 10 CELLS", which matches my count.
- **Run 2: Hard, 1280 by 720, lost.** The owner's seed 3919102971 (`?hooks&seed=…&record=1`).
  - Fight 1 (two guards). Then The Tenant, entered with the pointer held still on the stop.
  - In The Tenant I played the owner's first turn as he did: Hello, Everybody!, Surprise!, Put Up Bars and Lean on It.
    The pen burst. On turn 2 I shut the moth in.
  - The boiler room (three guards), with NAMES on and lively motion, lost on purpose. The lost ending reads "LOCKED UP:
    3, IN 2 CELLS", which is correct.
- **Run 3: Regular, 1920 by 1080, left in play.** Seed 4242.
  - Fight 1: a hold, then the burst the forecast promised, this time with Duck in the press.
  - A deal under a still pointer at 1024, ended from the keyboard. The aim card's pending state. Undo. The title with a
    saved run, and CONTINUE. The fight at 2560.
- **Checks at every state.** The control check ran at every state I reached, at all five sizes. Tooltips were swept on
  the title, the new run, the intro, the fights, the rewards, the trophy offers, the map, both Stores, the Shop, the
  Read, the drawers, the settings and both endings.
- **Resize.** I swept 1100x700, 1500x800, 1024x768, 2000x1200, 1300x1000 and 1280x720 mid-fight. Nothing went blank,
  and END TURN and the first hand card stood still between the 0 and 150 ms reads.
- **Replay.** `node packages/sim/bin/runlog.ts <runlogs> --bot none` read 3 runs and 185 decisions, with 0 refused:
  one won, one lost and one in play, as I played them. The page logged no errors.

## Findings

Worst first, on the result's scale of 1 to 3. No defect I found stops a player from going on.

1. **The boss fight says "the The Counting Man" (2).**
   - **What I saw.** Every END TURN forecast in the boss fight that names him:
     - "That takes the The Counting Man to its nerve, so it runs in when you end that turn."
     - "The The Counting Man runs into the pen."
     - "Two Hall Moths and the The Counting Man stay behind the door."
     - "The door shuts on two Hall Moths and the The Counting Man."
   - **Where it comes from.** `client/pen.tsx:52`: one thing of a name is said `the ${x}`, and his name already starts
     with "The". Round 6's mend 20 added the article, and its test has no name that starts with "The".
   - **Why 2.** It is the boss's main forecast, on every turn of the run's last fight, and no one would say it aloud
     (B5.21-words).
   - **How to see it.** Run 1's boss: play Found You! twice, Surprise! and Room for One More on him, then hover END
     TURN (`89-boss-t3`, `91-boss-duck`).
2. **A burst with no calm in it shows the pen from before the burst (1).**
   - **What I saw.** In The Tenant (Hard, seed 3919102971, the owner's first turn), the plate read 4/8 from about
     470 ms into the press. But the pen strip kept "8 / →9" with the burst chip, and the plate kept its runs-in tick,
     until about 2 s (`106-burst-zoom.png`).
   - **The mended case.** In run 3 the press held Duck's calm, and the strip went to 0 / 0 by 565 ms
     (`124-burst1920-sheet.png`).
   - **Cause.** Round 6's mend (`burstLetOut`) covers only a press where a calm folded. The owner's own soft-lock fight
     is the case it misses. This is round 6's finding 8, half mended.
3. **At 1024, narrow faces drop or crowd an effect (1).**
   - **Dropped.** Hold the Door's narrow face and its spine show only "▥5". "Nothing rattles this turn" is gone, with no
     glyph for it (`37-3d.png`, `48-lockers.png`).
   - **Crowded.** Room for One More's two chips wrap onto its picture and cover the glyph's foot (`52-room-zoom.png`).
   - **Why it matters.** This is the class round 6 mended for Duck's calm and I Bet I Can's dare. At 1280 and up, full
     faces show both cards whole.
4. **A held Rat Swarm's door covers only half of it (1).**
   - **What I saw.** In Cell Nine, the bars drawn over the held swarm stand over its right half at every size. The rest
     of the swarm stands outside the door (`76-rats-held-sheet.png`, `75-cell9-t2.png`).
   - **Why it matters.** The swarm's pointer box was widened in round 6 (finding 7). The held door was not.
5. **The act's closing picture pops in after its lines (1).**
   - **What I saw.** On the boss's shut, the close panel first drew its two lines and CONTINUE over an empty dark
     panel. The picture arrived about 125 ms later (`92-popin-pair.png`: frames at 1379 and 1503 ms).
   - **Rule.** "Nothing pops in" (the slice's "Alive").
6. **With lively motion, guards that step in to hit walk into one clump (1).**
   - **What I saw.** In the boiler room, three guards hit in turn. By 1984 ms all three stood overlapped in one place,
     while their plates and intents stayed at their own slots. When the hits ended at 2891 ms, one guard was still
     walking back over another (`116-lively-guards.png`).
   - **Why it matters.** Which one hit is hard to read for about 1.5 s. They do settle back.
7. **The map's key changes order between visits (1).**
   - "Unknown" is seventh on the first two maps and third from row 6 on (`map-keys.png`).
   - A key that moves cannot be read at a glance.
8. **Tips that still say what was true before (1).**
   - **The Shop.** Once a card is picked, the button reads "TAKE OUT SURPRISE! 15", but its tooltip still says "Pick
     a card of your deck, then take it out here." (`44b-takeout-tip.png`).
   - **A thing past its nerve.** Its figure's tooltip still says "Loose. Frighten it to its nerve and it runs into the
     pen." The plate's tooltip is right: "12 out of 8: it's 4 past its nerve" (`29-2c-pastnerve.png`).
   - **High Ceiling.** With a short pen, END TURN is labelled "End turn: hold the door" while its tooltip says "THE DOOR
     STAYS OPEN" (lockers fight).
9. **With NAMES on at 1024, an aimed first card covers the discard count (1).**
   - The "DISCARD" label pushes the count right. The picked card's ring then cuts the "5" (`128-discard-zoom.png`).
10. **The row-6 picture shows the lockers but no one crowding round them (1).**
    - The lockers and the shut end locker are drawn now: LN163's item, mended.
    - The line goes on "…and things are crowding round it", and the picture holds only the Beast (`47-row6-sheet.png`).
11. **Small layout faults (1).**
    - **The Shop's deck row.** Its titles flip from centred to flush left after a take-out (`44-45-titles.png`).
    - **The hand.** One-line titles sit flush left while two-line titles are centred (`37-titles.png`).
    - **The row-6 caption at 1280.** It leaves "it." alone on its last line (`47-row6-sheet.png`).

Seen again and not counted, because they are LN165's items for this round's fixer or open asks:

- **LN165.**
  - The Counting Man's attack still reads cross (`87-cm-attack-zoom.png`), which is LN165 (1).
  - Every fight room still stands in the one corridor, among them the laundry, the boiler room, the lockers and Cell
    Nine. That is LN165 (2).
- **Open asks.**
  - The rarity pin stands over "HOLD THE DOOR" in the hand (T7-rarity-pin).
  - The Read page's faces are cramped at 1024 and 1280 (T7-narrow-fit).
  - Nan says "Take one." and nothing is offered (T5-nan-take).
  - The lockers' win line names Gus (T5-gus-early).
  - Ruth names the Counting Man over Cell Nine (T7-cell-nine-line).
  - The Tenant is "this man" over a moth (T7-tenant-moth).
  - With one way on, a stop is entered with no map page, and row 3's scene plays over the next fight (T7-rest-seen's
    class).
- **LN26: the fight as a video.** The likes climb (1 to 61 over run 1), the channel mark sits in the corner, and
  LIKE & SUBSCRIBE sits by the play disc. The chapters line reads as the band's divider until a thing is held and its
  chapter fills pink.

## What passed

- **Controls.** On every page I reached, at all five sizes, no control is off the window, cut by a parent or covered.
  The exceptions are by design: drawers and scenes cover what is under them, and fanned hands of eight or more overlap.
- **The owner's soft lock (LN152, LN155, LN156).** On Hard, seed 3919102971, The Tenant came to 11/8 (+3) against 8
  bars, as for the owner. The pen burst, and the moth came out at 4/8 with the bars at none. On turn 2, Steel Bars,
  Put Up Bars, Lean on It, two Surprise!s and Duck shut it in.
- **LN153.** Duck is in every deck I played and shows its calm on every face, at every size, from its glyph to its
  full text. Its preview draws "→" on the plates and the push (`61-duck-preview.png`). Duck+ brought the boss to
  exactly 50 against 50.
- **Round 6's mends that hold on screen.**
  - A hand of seven at 1024 shows its spines with their numbers (`49-hand7-sheet.png`).
  - Duck's narrow face shows its calm.
  - Holding the door forecasts the things the pen's scare will send in.
  - A lethal END TURN says "That takes all your health, and the run ends."
  - There is no "0" chip in the bar or the hits strip.
  - With NAMES on, the names stand under the chips.
  - An open room's tip says "Click to go there."
  - The take-out names its card: "SURPRISE! IS TAKEN OUT".
  - The Read page's leave says what it does. The likes climb.
  - Cell Nine's scene draws its tally marks.
  - A play card dealt under a still pointer clears on the first move, at 1280 and at 1024.
- **Forecast against result.** Every END TURN line I checked matched the press that followed: holds, shuts, bursts,
  High Ceiling's short pen, and the hits.
- **Alive.** Figures idle. Guards, moths and the Counting Man step in to hit. The Beast flashes and reels at lively
  motion. Cages drop in on a shut.
- **Recorded.** Every run replays to its final state, with nothing refused.
- **LN17, LN22, LN23, LN24, LN27, LN119, LN124, B5.27.**
  - The play disc keeps END TURN in words, with LIKE & SUBSCRIBE beside it.
  - The plan shows every room's kind ahead, the corridors, the way taken, the rooms walked past and cleared, and the
    trophies.
  - The call is told once.
  - The screen says "prize money", "trophy" and "ends".
- **Can a cold player play Act 1 from the cover?** Yes. Run 1 went from the cover to the won ending with only the
  screen and its tooltips. A cold player will still meet two things. Holding the door can set up a burst the next
  turn, which the forecast now says. And finding 1's words appear in the last fight.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played the lane's built client (`f4cb2c98759a`, `5b98410d`) from a copy in my scratch | Rebuild at the lane's head | It is round 6's build after the merge, the one the gate made at this round's start; the lane's head since adds only records | Rebuild and replay `act.py` |
| 2 | Did not hold the machine's browser slot for interactive play | Hold it for the whole look | The other lookers play at the same time; rounds 5 and 6 lookers did the same; the slot is for loops and gate records | Run the look under `withBrowser` |
| 3 | Rated "the The Counting Man" 2 | Rate it 1 like other wording faults | It is a regression of round 6's mend, in every forecast of the run's last fight | Lower it in the result |
| 4 | Did not count LN165's three items as new findings | List them as findings | LN165 gives them to this round's fixer with a direction each | Add them to `found` |
| 5 | Rated nothing 4 | Rate the forced burst after a hold higher | Every fight ended; both endings were reached; the forecast now says the burst is coming | Raise it in the result |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 56 rows each time: LN6 to
LN44, LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161, LN163 and LN165. LN165 was new since the
brief's launch list. The result lists each row.

## Done

- Three runs by mouse at 1024, 1280 and 1920: 12 fights entered, 10 won, 1 lost on purpose and 1 left in play.
- I reached the boss and both endings, both Stores, the Shop (a buy and a take-out), the Read, a Hard fight and its
  trophy, every scene on two routes, the three drawers, NAMES, lively motion, Undo, the aim's pending state, the
  owner's soft-lock fight, and the title with and without a save.
- Every state was checked at all five sizes, and the window was resized mid-fight.
- 11 findings, with shots.
- The browser and the server are closed.

## Open

Findings 1 to 11 above, for the fixer, worst first. LN165's three items are the fixer's by that row.

## Left

- I did not read the composed screens, `art.screens` or the cold read. The gate's verdicts at 13:25Z pass every gate
  check. The band `art.screens` fails 38, and the advisory cold-read list fails. Those are the fixer's.
- I made no whole run at 1440 or 2560. At those sizes I checked states only.
- I did not reach a Rest. Run 1's walk past Hard rooms was seen only in the bar's count and its tooltip.
