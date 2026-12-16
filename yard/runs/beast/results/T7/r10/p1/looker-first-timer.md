# T7 r10 p1: looker-first-timer

Stage T7 (the slice) of `beast`, round 10, part 1. Lens: a first-time player who has read nothing. I fix nothing.

**Build played.** The graphics lane at `5d98ae013` with the p0 fixer's uncommitted work (`build.json` "5d98ae01-dirty"),
built with `pnpm yard play --game beast --build` and played by mouse through a headless browser held in the browser
slot. Run logs went to the seat's scratch. Both runs replay to their final state with `pnpm sim:runlog <file> --bot none`
(30 and 142 decisions, 0 refused).

- **Run 1, Regular, 1280 by 720: won.** Title, three intro screens, all of Act 1: 9 fights (one Hard), Nan's trophy,
  a shop, a rest, the Counting Man, the act's close. Ended at 8 of 70 health after holding the door on the boss for 38.
- **Run 2, Hard, 1024 by 768: two fights won**, one with a cage I let burst on purpose. A resize sweep on a fight page
  (1100, 1280, 1440, 1920, 1180 wide) showed no pop, jump or blank: only the stage's idle motion moved.

**In one line.** A person who has read nothing can play Act 1 through from the cover, and the fight reads by eye. One
thing stops a mouse player cold: a card with only one way to play cannot be played by clicking, only by dragging.

Shots are in the seat's scratch, `shots/NNN-*.png`, numbered in play order.

## Findings, worst first

1. **A card with one way to play does nothing when clicked** (worst 3). The cards affected are Put Up Bars, Duck,
   Hello, Everybody!, Bump in the Night, Turn It Up, Lean On It, A Hundred Days, and any scare when one loose thing is
   left (Surprise!, Double Take, Jump Scare, Found You!).
   - A click outlines the card and draws its preview. A second click on the card, the cage, the Beast or the target
     does nothing. Only a drag plays it, or Enter.
   - Its tip says only "PLAY DUCK", with no word of how. The two-target scare's tip does say "Drag it onto a loose
     thing, or click it and then the thing".
   - A mouse player who clicks can play only Surprise! on turn 1. On the boss's last turn, with only the boss loose, no
     card in the hand can be clicked.
   - Cause: `yard/games/beast/client/fight.tsx` line 1135 draws such a card as `ActionButton keyboardOnly`, and
     `yard/packages/shell/src/ui/Button.tsx` drops any click with `event.detail !== 0`.
   - To see it again: start fight 1, click Put Up Bars, click it again, then click the cage. The bars stay at 0 (shots
     007 to 009, 021, 022, 110).
   - It is not worst 4, because a drag and Enter both still play the card.
2. **END TURN's tip says what the Old Padlock does not do** (worst 2).
   - With the Old Padlock, the first door of a fight takes only the bars it needs. END TURN's tip and the door chip
     still say "The cell takes every bar, and a new cage stands empty."
   - Fight 2, turn 1: the cage had 12 bars and a push of 4, and 8 bars were left. Fight 5, turn 1: 6 bars and a push of
     3 left 3 bars. The tip said every bar both times.
   - The words come from `yard/games/beast/client/cage.tsx` lines 438 and 498, and the bars' word in
     `yard/games/beast/client/index.tsx` line 71. This is `B5.29-page-says`: the page says something the step does not do.
3. **Nan is offered before she is met** (worst 2).
   - After fight 1, the trophy page opens on "NAN HAS KEPT THESE FOR SIXTY YEARS. TAKE ONE:"
     (`yard/games/beast/content/index.ts` line 224, `opening`).
   - The scene that says "This is Nan" plays after the pick. It ends "I've kept these for sixty years. Take one."
     (`yard/games/beast/bible/story.ts` line 175), when the pick is already made.
   - To a cold reader, the first page names a stranger, and the scene then offers what was already taken (shots 027 to
     030). Either the scene goes first or the offer's title does not name her. The order is the shell's opening against
     the row's scene, so it is an ask for the fixer to file.
4. **After a won run, the cover's main control is CONTINUE, and it leads nowhere new** (worst 2).
   - Its tip says "Go back to your saved run, where you left it". It replays the act's closing scene and "YOU WON THE
     RUN!", and then shows the cover again. It does this every time (shots 117 to 119).
   - A first-timer reads it as more game to play. The words are in `yard/games/beast/client/cover.tsx` line 33, but
     whether a finished run still counts as saved is the shell's (`yard/packages/shell/src/app/Title.tsx`), so this is an ask
     to the harness.
5. **A caught thing is not drawn in a cell, and each kind is drawn differently** (worst 2).
   - Every kind's tip says "Caught. It's shut in a cell for the rest of the fight."
   - Hall Moths lie flat where they stood (fight 2), and they read as dead. Night Guards stand smaller at their homes
     (fight 4, and Hard fight 1), and they read as still in the room.
   - Drain Hands sink into their drain. Only the Office Chair is drawn in a cell box (fight 5, shots 036, 055, 067, 069).
   - A Hundred Days says "with 100 days on its door", and no 100 appears on any fight page. The 100 appears only on the
     map's LOCKED UP panel.
   - LN194's core, a beaten thing goes into a box, is drawn only part of the time.
6. **A fight won by a card in mid-turn ends with nothing of the card seen** (worst 2). In fight 4, A Hundred Days shut
   the last guard. Within 400 ms the reward page stood, with no frame of the cell, the door or the days (shots 058
   and 059).
7. **Rooms' lines name what the room does not deal** (worst 2).
   - The Tenant: the caption says "This man's been in his cell for eleven years. He's reading the paper ...", and the
     close says "I've shut his door for him, and he waved." Both runs dealt one Hall Moth there, and no man is drawn
     (`yard/games/beast/bible/story.ts` line 242; shots 043, 047, 134).
   - The Coat Rack: "There's a coat rack following me down the block" over an Office Chair and two moths (shot 081).
   - Cell Nine: "The Counting Man. Do not hide from it." over rats, hands and a moth (shots 095 to 097).
   - These are the class of the open asks `T7-room-lines` and `T7-cell-nine-line` (gameplay).
8. **Two caged things' intent chips overlap over the cage at 1280 by 720** (worst 2).
   - In fight 4, turn 2, it read "✸13 |x| ✸13 |x|2". The first guard's bar cut is under the second one's hit (shot 053).
   - A player cannot read what the first will cut.
9. **The days say on screen that they do nothing** (worst 2).
   - The map's LOCKED UP tip: "Locked up 0 days. You chalk a day on its door for each row of the plan you climb. It's
     for the video, and changes nothing in a fight." (`yard/games/beast/client/grid.tsx` line 1007).
   - This is the kind of line LN207 forbids for the fallen staff, said here of the days.
   - LN171 asks that a player can say why he would want the days higher. The page now tells him he never would.
10. **Close lines claim a shared cell however the things were caught** (worst 1).
    - "That's two guards in one cell, with a chalk mark on the door for each of them."
      (`yard/games/beast/bible/story.ts` line 162) after two doors on two turns. The LOCKED UP panel showed two cells of
      one each (shots 131, 133).
    - "They're shut in together, and they seem happier." (line 282) after two doors on two turns (shot 079).
11. **Words met cold, never shown in a whole act** (worst 1).
    - "big noise" (Air Horn) never appears as a count on any page.
    - Dares are named by two trophies (Crowd Pleaser, Double or Nothing) and their tip, and no dare was offered in nine
      fights.
    - "classes" is explained only in the word's own tip ("How hard a thing is to hold"). No class has a name.
    - "Keter" appears in the act's close.
12. **Hype sits idle through Act 1** (worst 1, data for A3; LN175, LN176).
    - Run 1 was offered Hype makers (Hype Man; Turn It Up three times) and one reader (Megaphone, in the shop).
    - Turn It Up raised Hype to 3 in four fights, and the 3 never did anything.
    - On Hard, Cool Down spent 3 Hype for 9 Block, and the count was understood at once.
13. **Pages go on with no map seen** (worst 1).
    - Three times a stop with one way on went straight into the next page: Unknown 3D to the Shop, Hard fight 7D to
      fight 8B, and 8B to 9A.
    - A shop opened that I had not chosen. Nothing said where I was going.
    - This is the core's one-way-on rule (`LN379` allows the stretch). The missing line is the shell's.
14. **Row 11 offers four Rests that are all one kind** (worst 1). They read "Go to the Rest on the left" to "... on the
    right", and all lead to the boss. The page draws one option as four (`B5.24-harder-shown`, `LN379`).
15. **"YOU SLEPT. GO ON." is a page-wide button with no control drawn** (worst 1). It waits for a click, and nothing
    tells the player to click (shot 103).
16. **Early fights are solved by one line** (worst 1, a turn for the mechanic stage; LN170).
    - No card costs energy, so every turn I played all five cards. The only choices were order and target.
    - Fights 1 to 5 on Regular each ended in one to three turns. I lost 16 health over five fights, every time with
      the same line: scare one thing to its nerve, put up bars, Duck.
    - The turn that shows it is fight 2, turn 1 (shots 033 to 035).
    - The Hard fight and the boss were tense. On the boss, the choice was to hold the door for 38 or let the cage burst.

## What reads well

- The intro's three pictures say who I am and what I want ("Right, everybody back in"). Nan's scene names the Porter.
- The fight reads by eye:
  - A thing's Fright line shows "0/8", and its push sits under it.
  - The intent is a glyph and a number, and the cage's plate shows bars against push with a yellow "short" chip.
  - END TURN carries the hits coming and what the door will do. HOLD DOOR appears only when it applies and says its
    price.
- Hovering a count gave me its job every time.
- The map is a floor plan. It shows its kinds, a key, the hard rooms with their trophy, and the route walked.
- The fallen staff carry their viewer status ("Corporal Hardy, Night Shift. They liked 4 of your videos and were not
  a subscriber."), and no line says they do nothing.
- LN152 holds:
  - On Hard I pushed a guard 4 past its nerve with bars short and let the cage burst.
  - It came out at 7 of 14, Cornered once.
  - The next turn I caged it with Hello, a Surprise!, bars and Duck. No lock.
- LN179 holds as I played. A thing in the cage does not stay there across turns: at the turn's end the door shuts, is
  held or bursts. I found no line that lets me wait.

## LN185 (3): what each count does, before and after

**Before**, at rest on fight 1 with no tip hovered. I had read the late notes and the p0 integrator's and fixer's
reports, which name bars, push and the held door. I had not read the game's documents.

- **Bars:** "Put up 6 bars" and a plate under the cage reading "▥ 0 / →| 0". I guessed the cage's strength. Nothing
  at rest says what bars are for.
- **A thing's Fright:** "Frighten a thing 5" and "0/8" under each moth. I guessed that something happens at 8. Nothing
  at rest says what.
- **Hype:** the word is nowhere on the fight page.
- **The pot:** nowhere.
- **The days on the door:** nowhere on the fight page.

**After** the run, with the tips read in play:

- **Bars:** clear. "If they cover the push, the door shuts on everything in your cage for free; short, you pay health
  for each bar missing or the cage bursts." I want more bars to cover a bigger push. The boss pushes 23.
- **Fright:** clear. "Full, it runs into your cage", and past the nerve "It pushes harder for it ... Duck takes it
  off." I want it at the nerve exactly, never past it.
- **Hype:** the word is clear: "the cards that name it turn it into Fright, bars or Block". In Act 1 I never held a
  card that names it (finding 12). I want it higher only with such a card.
- **The pot:** not in this build. No card, count or word of it.
- **The days:** only on the map's LOCKED UP panel, where a row climbed adds a day and A Hundred Days writes 100. The
  page says they change nothing in a fight, so I have no reason to want them higher (finding 9).

## What I kept to

I worked from the rows and the screen, not the builders' tests. I read the p0 integrator's and fixer's reports only for
what they say they built. I wrote no ask, because this seat writes only its report and notes. Each item names whose
path holds its cause, for the fixer to file.

## Done and open

Done:

- Act 1 played through on Regular at 1280 by 720, from the cover to the end.
- Two Hard fights played at 1024 by 768, one of them with a burst.
- A resize sweep on a fight page.
- The LN185 (3) readings, before and after.
- Both runs replayed from their logs.
- The browser and the play server are closed.

Open, worst first:

- Finding 1, the click-dead card. It is this lane's to fix.
- Findings 2 to 9, each with its owner named above.
- Findings 10 to 16, minor items and data for later stages.
