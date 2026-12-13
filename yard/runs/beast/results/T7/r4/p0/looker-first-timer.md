# T7 r4 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 4, part 0. Lens: a first-time player who has read nothing. I changed no code and
wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r4/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

Round 3's build plays from the title to an ending on both difficulties, and most of round 3's findings are mended. The
owner's soft lock (LN152) is still in it, and a first-timer walks into it on turn one: on Hard, two scares on one Hall
Moth with a Loud bars card ended the run in six turns, and on Regular a trophy's extra Fright did the same to a Keter
thing. Ten smaller things are hidden or unclear.

## What I played

- **Build:** the lane's `packages/shell/dist/beast`, `build.json` `7029e7b9` (the lane's head, clean; client
  `45e3dc861e31`, as the r3 fixer and the gate built it). I copied it to my scratch and served it from there with
  `tools/play-server/serve.ts`, so a rebuild could not change it while I played.
- **Input:** a headless Chromium page driven by mouse events at screen points (clicks, hovers), read as screenshots and
  as the tooltips the hovers open (`driver.mjs`, `d.sh`, `tip.sh`, `pa.sh` in my scratch).
- **Run 1, Regular, 1440 by 900, by hand** (001-099):
  - Title, the three intro screens, the first fight (three moths, won on turn 4), Nan's scene, the plan.
  - Plotted a course on the plan. The Tenant (2B), the Barricade (3C), the shop (4B), the Read (5B), the Lockers (6A),
    the Hard room at 7A (the Hall Monitor and a Night Guard, won, a trophy), the Rest at 8A.
  - The Rest led straight into the Hard room at 9A, the Thing with a Thousand Eyes. Lost there after nine turns.
- **Run 2, Hard, 1024 by 768, by hand** (100-151):
  - The intro and the first fight (won on turn 4, Dead Air in the hand), Nan, the plan at 1024.
  - The resize sweep: the plan and a fight at 1280, 1440, 1920, 2560 and 1024, a frame at once and one after 0.7 s
    (`sheet-map-resize.png`, `sheet-fight-resize.png`). NAMES on (148).
  - The Coat Rack (2B): I over-frightened a moth on turn 1 to see the soft lock. Lost on turn 6.
- **Run 3, Regular, 1440 by 900:** SKIP on the intro, then the whole act by a mouse autopilot (`auto.py`, decision 3).
  It plays every card that does not make the pen burst and shuts when it can; it undid 40 plays that would have
  burst. It won at 43 of 70; the Counting Man cost it 9. The won ending says "You won the run! Locked up: 24, in 18
  cells" (154).
- **Run 4, Regular, 1440 by 900:** one moth caged, then reload and CONTINUE: the cage is drawn from the save (155-157).
  Motion OFF holds the stage still (0 pixels changed over 1.3 s); LIVELY moves it (79,475 pixels).
- **Replay:** `pnpm sim:runlog` read runs 1 and 2 (178 decisions) and run 3 (225 decisions, won), with 0 refused.
  Run 4 was left mid-fight.
- **Closed:** the browser and the server. The page logged no error, only the GPU's ReadPixels warnings.

## Findings for the fixer, worst first

`worst` is on the result's scale of 1 to 4. Finding 1 takes 4 (decision 1).

1. **A thing past its nerve bursts the pen every turn, and the fight can only be lost** (worst 4; LN152, LN153,
   LN154, LN156). I met it twice, once by a natural first move and once through a trophy.
   - Run 2, Hard, the Coat Rack (2B), turn 1 (149-151). Put Up Bars, then Surprise! twice on one Hall Moth: 13 of 8,
     a push of 11 against 6 bars. The pen burst. The moth kept its Fright and ran back in at every end turn, pushing
     11 or 12 against what one hand can raise.
     - Health went 65, 59, 41, 27, 9, 0 over six turns. The riled hit grew each time (the log: 6, then 10).
     - One hand of four could have held: turn 4, both Put Up Bars and both Lean on It, 16 bars against 13. The other
       hands raised 8, 0 and 6. Nothing on the screen points to the one hand that works, and no card in the deck takes
       Fright off a thing.
     - Run log `r-a78d7834`, decisions 21 to 35 (seed 329998529).
   - Run 1, Regular, the Hard room at 9A, the Thing with a Thousand Eyes (Keter, nerve 29; 083-099). It reached 28 of
     29. With Indoor Voice (finding 2), any card I played sent it in, and every bars line I could make was one short:
     17 against 18, then 22 against 23. It burst, then ran in at every end turn at 34 and 35 of 29. The hits grew 9,
     26, 22, 15, 42, 33. 70 health went to 0 in nine turns.
   - What a first-timer sees: the END TURN forecast says only "The pen breaks open ... and everything in it gets
     out." That it comes back next turn and every turn is said only on the thing's own plate tip ("Fright never wears
     off, so it runs back in every time you end the turn") and in the burst glyph's "still as frightened as it was".
2. **Indoor Voice frightens with a quiet card, and as you end the turn** (worst 2). The trophy reads "Your first card
   each turn is quiet, and your last is one louder." With one card played, Take Cover (no Loud), the forecast sent
   the Thousand Eyes from 28 to 29 and into the pen. With no card played, it stayed out (091 against 086).
   - A first-timer reads "first card quiet" and expects a lone quiet card to frighten no one.
   - The louder last card lands as the turn ends, on every loose thing, not as the card is played. Only the plate tip
     says so ("As you end the turn, Indoor Voice frightens it 1 more").
   - So a thing at one short of its nerve can only be kept out by playing nothing. That is how finding 1 began in run 1.
3. **The plan lets you plot a course that cannot be walked** (worst 2; LN22, LN23). Clicking rooms ahead marks them
   pink (040-042). I marked 3C, then 4A, then 5A. No corridor runs from 3C to 4A (the page's own `data-path` list),
   and the page took the marks anyway.
   - The dashes drew 2B to 3C (through a room I had not marked) and 4A to 5A, with nothing between.
   - Nothing said the course was broken. Clicking a marked room again takes its mark off, and nothing says that either.
4. **A Rest happens off screen, and the next stop opens with no map** (worst 2). I chose the Rest at 8A ("Rest: sleep,
   and heal up to 21"). There was no rest page: the next screen was the Hard room at 9A, its only way on, already
   fighting a Keter thing (083). A bunk chip "+12" on my plate says I slept, by its tooltip.
   - Nothing on the fight says it is a Hard room. I learned it from the trophy on the plan, before I chose the Rest.
   - The shop's LEAVE also went straight into the Read at 5B (061, then 063), its only way on. Skipping a page with
     one choice is the owner's rule; but a stop the player chose to rest at should be seen to happen.
5. **The shop's row of your own cards has no heading, and a buy makes the page jump** (worst 1; 059, 061). Under
   TAKE A CARD OUT stands a row of my cards with no word. Until I hovered one, it read as more cards for sale. After I
   bought Take Cover, the row wrapped to a second line and the whole page moved up by 84 px (the heading from y 233 to
   149).
6. **A card's Loud chip stays behind after the card leaves** (worst 1). As the turn's cards go to the discard pile,
   their Loud chips hang in the empty hand band for a moment (023, 027-crop-ghost). It reads as something left to play.
7. **Hello, Everybody!'s Loud chip covers the end of its name at 1440** (worst 1; 029-crop-hello, 044). The chip sits on
   "EVERYBODY!".
8. **The fight still reads as a game with a stream's counters, not as a video** (worst 1; LN18, LN26, a person's
   read). The timeline is a pink and blue bar across the stage's foot with no play head and no time (096-crop-foot).
   It reads as a divider. Round 3's finding 12, smaller now.
9. **The row-6 scene's picture shows none of its line** (worst 1; 064). "Every locker in the night shift's row is
   hanging open and empty, except the one on the end" stands over a corridor of cell doors with no lockers. If it is
   a stand-in, nothing names it.
10. **Long tooltips on the plan are all capitals** (worst 1; 039). "UNKNOWN: A FIGHT WITH ONE OR TWO THINGS IN IT; YOU
    FIND OUT WHICH WHEN YOU GET THERE" runs four lines of capitals. The shell sets a tooltip's title in capitals, so a
    long title is hard to read; the room's kind could be the title and the rest its line.
11. **The screen-reader log says "Relic: Indoor Voice."** (worst 1; LN124 asks for "trophy"). The page says trophy
    everywhere a player sees.
12. **Act 1 on Regular is flat until a wall** (worst 2, tuning; LN44 places it at A2). Four fights from row 1 to the
    Hard room at 7A cost me 12 health in all; the Hard room cost 0. The next Hard room, at 9A, took 70 to 0 (finding
    1). On Hard, the first natural over-scare on turn 1 of fight 2 ended the run. The autopilot, which never lets
    the pen burst and walks past every Hard room, won the act at 43 of 70, and the boss cost it 9 (LN44: a boss that
    does not threaten).

## Seen, already filed

- **A hand of seven or more at 1440 is blank spines** (worst 2 for a first-timer). In the Thousand Eyes fight every card
  was a spine with a glyph and a Loud chip, no name and no rules, with a gap in the middle where a card had been played
  (086-088). A hover shows the card. Asks T7-fan-names and T7-hand-wells.
- The lost ending leaves out the lost fight's cell: "Locked up: 12, in 9 cells" against my 13 in 10 (099). Ask
  T7-lost-cells. Run 2's "3, in 2 cells" was right: the lost fight caged nothing.
- The Tenant's caption tells of a man reading the paper over a fight with a moth (043). Ask T7-tenant-moth.
- Nan's "Take one." with nothing offered (037; T5-nan-take, LN125 at A1). "Gus is back in his locker" before Gus is
  met (070; T5-gus-early).
- Dead Air on Hard: faded, "Can never be removed." (112). Ask T7-junk-words.
- The top bar's view, thumb and SUBSCRIBED counts have no hover. Ask T7-dress-tips.
- The Hall Monitor is a stand-in figure (072; G1). A Room for One More card's rarity pin stands over "FOR" (035). Ask
  T7-rarity-pin.
- A Hard room's trophy is offered with no leave (080). LN41 names it as the chassis's.
- "Hard rooms walked past: 1. What was in it got out, and is waiting further on." (083) says nothing of what it will
  do. LN41 places a walked-past room's consequence with gameplay.

## Mended since r3, checked by playing

- The END TURN tooltip no longer stays open after the press: at the next turn no tip is open, though the button keeps
  focus (108).
- The plan's corridors leave and enter rooms by doors of their own and can be traced at 1440 (038-crop-r1r5) and at
  1024 (115-crop-r3r5). Rows 3 to 5 at 1024 are dense but each corridor can be followed.
- Narrow hand cards at 1024 show their numbers by glyph (105). Squeeze In says "in the pen now".
- The shop has its heading, and a card bought leaves a dashed SOLD space (059, 061).
- Hype's tip says how it is gained (034). The words say prize money (LN124). The Hard room's reward page reads
  "PICK A TROPHY" (080).
- The hits chip draws all of it and what reaches health (051). The press is named plain END TURN when nothing is in
  the pen.
- Captions stand across the top in rows, with no one-word wraps, at 1440 and 1024 (043, 105).
- The call is told once, on intro screen 3; SKIP on the intro goes straight to the first fight (153).
- The plan and a fight settle at every size of the grid, with no blank frame (the two sheets).
- Hidden intents read as "Unread" and "Hiding", and the hits forecast says one of them may hit more (136).

## Dull or not

The first fight is a real count: how far to frighten each moth against the bars, and when to shut. Fights 2 to 4 on
Regular were the same count with little at stake: each ended in two to four turns, and twelve health went in all.
The Hard room at 7A was a good puzzle: a 34-nerve thing frightened to 36 on the turn the bars reached 24 against 23.

Then the game turns on one point of Fright. At the Thousand Eyes, a trophy's single point put it in the pen a bar short,
and the fight became nine turns of watching the hit grow (finding 1). On Hard the same thing happened on turn 1 of the
second fight, by the plain play of scaring the nearest moth twice. Both times, after the burst most turns held nothing to
decide but how much Block to put up before taking the hit. That is the dullest stretch of the game and the place a
first-timer quits.

## Late notes

Read at the start, at each append to my notes, and before finishing. At the start: 46 rows (LN6 to LN44, LN115,
LN116, LN119, LN124 to LN127) and LN151, which was added after the brief's launch list. While I worked, LN152 to LN156
were added (the owner's soft lock); I read them before run 2 and took them by reproducing the lock (finding 1). 52 rows
at my last read. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Finding 1 takes worst 4 | 3, since the fight ends, in a loss | The owner calls it a soft lock (LN152) and LN156 says a fight a person cannot leave blocks play; in the owner's instance no hand could hold, and in mine one hand in four could, unseen | Read finding 1 as 3 |
| 2 | Run 2 over-scared a moth on purpose on turn 1 | Play it safe and look for the lock by chance | LN152 to LN156 arrived before run 2; the plain first-timer play (scare the nearest thing twice) is the owner's own path in | None needed |
| 3 | Run 3 played by the mouse autopilot (it plays every card that does not burst the pen, and shuts when it can) | Every fight by hand | Runs 1 and 2 were by hand at both sizes; the autopilot reaches the boss and the won ending in the time left, and still clicks the page at control centres | Play run 3 by hand |

## Done

- Round 3's build played whole, by mouse, at 1440 by 900 and 1024 by 768, on Regular and Hard: two losses by hand, a
  win by the autopilot, and a save test.
- The owner's soft lock reproduced on this build, from a first-timer's turn-1 play (LN152 to LN156).
- The resize sweep at five sizes on the plan and a fight, NAMES, motion OFF and LIVELY, and CONTINUE from a save.
- Twelve findings, each with its screens; the runs replayed with no refusal. The browser and the server closed.

## Open

Worst first.

- Finding 1, the burst spiral and soft lock (LN152, LN153, LN156 place its mend in this round).
- Findings 2 to 4: Indoor Voice's quiet card, the plan's broken course, the Rest off screen.
- A hand of seven or more at 1440 drawn as blank spines (asks T7-fan-names, T7-hand-wells).
- Finding 12, tuning, placed at A2 by LN44.
- Findings 5 to 11, each worst 1.
- The lost ending's count (ask T7-lost-cells), and the rest of "Seen, already filed".

## Left

- Not played this round: a dare taken and lost by hand, the Stores room, an Unknown that is not a fight, motion LIGHT.
- The boss and the close were played by the autopilot; I saw the won ending, not the boss's turns.
- Cell Nine on Hard seed 1001515 and the Barricade on 1000703 (LN156) were not replayed: they are the fixer's readings.
- The gate's verdicts and the cold read's list were not read: they are the fixer's and the other lookers'.
