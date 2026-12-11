# T7 r2 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 2, part 0. Lens: a first-time player who has read nothing. I changed no code
and wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r2/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

The slice plays from the title to both endings, and the first fights are a real puzzle. A first-timer hits sixteen
things that are hidden or unclear. The worst: the plan's corridors show links that are not there, the call is still told
twice, a card with no target says it is junk, and a rule that moves Fright every turn is never shown.

## What I played

- **Build:** the lane's `packages/shell/dist/beast` as built at 14:17 local (`build.json`: `5977ef64`, the lane's clean
  head). I copied it to my scratch and served it there with
  `node tools/play-server/serve.ts --dir <copy> --game beast --logs <scratch>/logs --port 4891`, so a rebuild by another
  seat could not change it while I played.
- **Input:** a headless Chromium page driven by mouse events at screen points (clicks, one drag, hovers), read as
  screenshots and as the tooltips the hovers open (`driver.mjs` in my scratch).
- **Run 1, Regular:** 1440 by 900 from the title to the row-6 fight, then 1024 by 768 to the end.
  - The intro, the row-1 scene, two Night Guards (won on turn 3).
  - An Unknown with one moth (burst on purpose, then caged), an Unknown with an Office Chair.
  - One-way to a chair and a moth (held the door, then shut it, dare won), then the Stores (a trophy).
  - The row-6 fight of three, a Hard fight (the Thing with a Thousand Eyes and a moth), the shop.
  - A fight of three at row 9, the guard post (Cell Nine), a Read, then the boss.
  - Won. Ending at 1024, then at 1440 (108, 109).
- **Run 2, Hard, 1024 by 768:** skipped the intro, then ended turns without playing to reach the lost ending (118).
- **Run 3, Regular, 1440 by 900:** the first fight only, to read the plan's paths and the NAMES setting (119-121).
- **Replay:** `pnpm sim:runlog <scratch>/logs` read 2 runs and 148 decisions, with 0 refused.
- **Closed:** the browser and the server. No page error was logged.

## Findings for the fixer, worst first

`worst` is on a scale of 1 to 5.

1. **The plan draws links between rooms that do not exist** (worst 4). Run 1's plan drew the Unknown at row 3 (C) into one
   long corridor that also meets the Read at 4D and the fight at 4B (029, cropped in `029-crop-rows2-5.png`; 043). I chose
   it to reach the Read. It had one way only: after its reward the game walked me to the Unknown at 4F with no choice
   (run log: `travel:3b`, then no travel until `travel:7a`; drawer 050 says "You are here" at 4F).
   - Cause, as I read it: `client/grid.tsx` `corridor()` runs every corridor between two rows along the same middle
     line (`ym`), so a corridor that crosses sideways lies on top of its neighbours and reads as reaching every room it
     passes under.
   - This breaks the golden rule (LN22, LN23): the player cannot plot a course from the drawing. `screen.map-shows-ahead`
     reads `data-path`, not the drawing, so it passes.
   - To see it again: run 1's seed, or any plan where a row of four feeds a row of three with a sideways link.
2. **The call is still told twice** (worst 3). Intro screen 3 says "No, no. After you." and "I had one day to go! Right,
   everybody back in." (005). The row-1 scene then shows the same painted picture with the same lines over two pages
   (006, 007). After SKIP on Hard, only the scene shows it (113). LN119 makes this this round's to mend.
3. **A card with no target says it is junk** (worst 3). With every thing in the pen, both Surprise! cards are faded, and
   their hover says "This card can't be played. It does nothing in your hand." (055). That is Dead Air's line. Surprise!
   only lacks a loose thing to aim at this turn.
   - Cause: `client/fight.tsx`, `dead = choice === null && !h.playable && plays.length === 0` sends any card with no
     play now to `DeadCard`, whose line is fixed.
4. **A rule that moves Fright every turn is never shown** (worst 3). While something is held in the pen, every loose
   thing takes 1 Fright at the start of each turn. In the row-6 fight the chair and the moth went from 7/8 to 8/8 with
   nothing played, and ran in at the next press (067, then 068).
   - No word on screen says it: not the hold-door tip, not the door keyword, not the end-turn forecast ("Then they hit
     you for 7..."), not the plates' previews. Only the screen-reader log says "What is in the pen scares the rest".
   - A first-timer who counts to exactly a nerve overshoots and cannot tell why.
   - Rule: `mechanics/pen/index.ts` `scarecrow` ("At each turn's start every loose thing takes one Fright for each
     thing in the pen").
5. **The won ending never says the run is won** (worst 3). The page is an empty cell block, "That's day one.
   Ninety-nine to go." and "Locked up: 20, in 11 cells" (108, 109). "The run is won." is said only to a screen reader.
   - The route bar's two empty thirds and the plan's "Sheet 1 of 3" make it read as a break between acts.
   - The Beast is not on his own ending.
   - The lost ending reads at once (118: "Incident closed. The Beast is back in his cell. This time it has a lock.").
6. **A card name breaks mid-word in the hand at 1024 by 768** (worst 3). A hand of six stands side by side at 98 px, and
   each Surprise! reads "SURPRI / SE!" (114, measured: a 42 px title box at 11 px). This is r1's shop fault (F9), now in
   the hand. Where: the narrow hand card (`client/fight.tsx` `narrowCard`, `client/table.tsx` `CARD_WHOLE_LEAST`) over
   the shell's `Card` title, which wraps at any letter.
7. **A burst's cost is named before its cause** (worst 3). Before the first burst, a hit chip's tip says "It will be
   Riled 3, so each hit lands 3 harder." (031). Nothing says why it will be Riled. The burst warnings say only that the
   bars break and everything gets out: the yellow chip, the door's "can't be shut" line and the end-turn forecast. After
   the first burst, the burst count's tip says it (037: "Next time, each of them hits twice as hard."). r1's F7 is half
   mended.
8. **After plays, a fanned hand stays nameless beside empty slots** (worst 2). At 1024 a hand of seven or more fans as
   spines with no names, as filed (T7-fan-names). Playing three cards leaves three empty slots, and the rest stay
   nameless spines (066, 077). Last to Leave, Lean on It and Steel Bars are three identical bars icons. The slots kept
   through the turn (`keepPlaces`) keep the fan even when there is room.
9. **The game walks past one-way stops unseen, and the Stores reads as a second prize** (worst 2). Rows 3 to 6 passed
   with no plan on screen. A reward click opened the next fight (049), the next reward opened a trophy (059), and taking
   it opened the row-6 scene (060).
   - The Stores page has no name or heading. It stands under the last fight's way-out line ("I've shut the fire door..."),
     so it reads as a bonus for that fight.
   - B5.27 asks that a glance says where the player is. A page with one choice is not the fix; naming the stop is.
10. **The way in trickles in one clause a turn, and the Tenant's room is about a man while you fight a moth** (worst 2).
    - "Two night guards have come round the corner with nets," stands with its trailing comma for a whole turn
      (008-015), and so does "This room's got four blank walls," (049-055). The room's joke is never read whole.
    - The Unknown "The Tenant" says "This man's been in his cell for eleven years." and "He's reading the paper,"
      over a lone Hall Moth (030, 037). Its way out is "I've shut his door for him, and he waved." (039). Nothing
      links the man to the moth.
11. **Two kinds of card wear one glyph** (worst 2). Read Me the Rules (draw 2, no Loud) and Megaphone wear the same
    speaker as Hello, Everybody! (Loud 4). Side by side in the hand they read as the same kind of card (044, 070, 103).
12. **The Read page shows only the bettered faces** (worst 2). There is no heading, no "was", and no hover. Surprise!+ says
    "Frighten it 7" with nothing saying it was 5 (101). DONE reads as finishing, not as skipping.
13. **The Beast in scenes is a crude stand-in, though his figure is painted** (worst 2). Nan's, Ruth's and Cell Nine's
    scenes draw him as a purple blob with a teal bib (026, 040, 060, 094). That reads as another character beside the
    painted Beast of the fight. Also the scene picture grows when a page has one line, so it jumps between pages of one
    scene (027 to 028).
14. **The plan's marks are not in its key** (worst 2). The key lists the stop kinds and "Open now", "Door shut" and "Your
    route". It does not list the pink underline (walked past), the pink up-arrow by a Hard room walked past, or the pink
    slash on rooms taken (071, 081). The map drawer in a fight has no key at all (050, 119).
15. **The fight does not read at a glance as a video being watched** (worst 2, a person's read, LN26). The fight shows
    a game's top bar with a video site's counts (the eye, the thumb, the bell), a projector on a stand, and the play
    disc. There is no player frame round the stage: no title strip, no timeline under it (008, 064). I read "a game
    with a site's counters", not "a video".
16. **Act 1 on Regular stops pressing after the first fight** (worst 2, tuning). From the second fight on I took no
    damage: 58 of 70 from fight 1 to the end. Each fight ended in two or three turns once Hello, Everybody! and the bars
    piled up. The boss landed nothing past Block in three turns (103-107). The early fights were tense: fight 1's
    turn 1 (012) and the moth's burst (031-037). The later ones were routine: row 9 (087-092), the guard post (097-099).
    This matches LN44's last item (placed at A2).
17. **Small things** (worst 1).
    - Shaken is said before it shows. On turn 1 a guard's hit fell from 8 to 6, and its tip says "It's Shaken", with
      no Shaken chip under it until the press (011). Once the chip is there, the hit's tip stops saying why (017).
    - A dare won (+5) and "X joins your deck" are said only to a screen reader. The money jumped from 26 to 35 with
      nothing on screen (057, 058).
    - An unaffordable trophy in the shop is dashed, but its hover does not say why (082, 084).
    - With NAMES on, the piles and the hits-coming count stay unnamed (121).
    - At 1024 the end-turn tip covers a thing's plate while the press plays out (075), and the chapter drops "ACT 1:"
      (064).
    - The Hype tip does not say how Hype is gained (070).
    - The reward pages still have no heading (023, 039).

## Seen, already filed

- Dead Air on Hard: faded, with "Can never be removed." as its rules, and the Hard tip does not mention it (115;
  T7-junk-words).
- A Hard fight's trophy offer has no way to leave it (079; LN41, an ask to the harness).
- Taking the left Hard room on row 7 counts the right one as walked past: "Hard rooms walked past: 1" (073). Its
  consequence is not drawn on the choice (LN41, an ask to gameplay).
- "Gus is back in his locker" before Gus is met (070; LN41). Nan's "Take one." with nothing offered (028; T5-nan-take).
- The screen-reader log says "gold" and "Bleeding" (T4-money-words; LN41).
- "GUARD POST" at row 0 (029; T7-post-word). The fan at 1024 (T7-fan-names). A disabled Undo looks live (T7-undo-look).
- The top bar's 214 and 1 have no hover (r1 fixer's decision 5).

## Mended since r1, checked by playing

- A caged stand-in stands in a drawn cage (057: the Office Chair).
- Nan's take-out needs a pick and then "TAKE OUT DUCK 15". One click deletes nothing (084).
- A click on a thing's figure aims the card (011). A drag onto a figure works too (run 1, the chair and moth fight).
- The Beast's scene lines carry his name, and scenes draw who speaks.
- The shop's narrow faces keep whole names (082).
- An unaffordable card is faded.
- NAMES names the pen and the plates (121).
- The lost ending stands him in a locked cage.

## Dull or not

Not dull for the first three fights. Each turn was a count to make exactly: how far to frighten each thing against the
bars, and whether to hold the door or shut it. The forecast on the play disc made every choice readable before I made
it (021, 051). It went flat from the middle of the act (finding 16). Finding 4 broke my exact counts twice before I saw
the screen-reader log.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44, LN115, LN116 and LN119 (42 rows).
No row was added while I worked. The result lists each row.

## Done

- Two runs played by mouse to an ending each, at 1440 by 900 and 1024 by 768, on Regular and Hard, plus a third run for
  the plan's paths.
- Seventeen findings, each with screens and, where I read it, its cause.
- The runs replayed with no refusal. The browser and the server closed.

## Open

All seventeen findings above, for the fixer. Finding 8 partly waits on T7-fan-names. Finding 16 is tuning placed at A2
by LN44.

## Left

- Not played: a Rest, the Hard seed of LN43's S21 (Cell Nine on Hard), Continue from a save, and the motion levels
  other than "match system".
- The thousand eyes' and the Counting Man's attack poses were not caught in my shots (LN28).
- The gate's verdicts and the cold read's list were not read: they are the fixer's and the other lookers'.
