# G2 r1 p1: looker-first-timer

Stage G2 (screens on fixtures) of `beast`, round 1, part 1. Lens: a first-time player who has read nothing. I fix
nothing. Notes: `run/notes/G2-r1p1-looker-first-timer.md`.

**Build played.** The graphics lane at `a66127700` with the p0 fixer's uncommitted work: the lane's own build
(`build.json` "a6612770-dirty"; no file under `yard/games/beast/` is newer than it). I copied it to the seat's scratch,
served it from there with the bundled play server, and played it by mouse in a headless browser held in the browser
slot. I wrote nothing in the lane. The browser and the server are closed.

- **Run 1, Regular, 1280 by 720: won.** The cover, the intro, all of Act 1: 9 fights (one Hard), Nan's trophy, two
  shops, two rests (Ruth once, sleep once), the Counting Man, the act's close, the end card, the cover, Past Videos and
  The Book. I won at 6 of 70 by holding the door on the boss for 38.
- **Run 2, Hard, 1024 by 768: three fights won.** In the first, I let the cage burst on purpose. I also ran a resize
  sweep on a fight page (1024, 1100, 1280, 1440, 1920, 1180, then 1024) and turned on the Settings NAMES toggle.

Shots are in the seat's scratch folder (`pnpm yard stage scratch G2 --game beast --round r1 --part p1 --seat
looker-first-timer`), at `shots/NNN-*.png`, numbered in play order. The page threw no console errors.

**In one line.** Act 1 plays through from the cover, and the fight reads by eye. Two things show something the engine
does not do: a door shut on two things draws two cells, and the Rest says one card where Ruth makes three better. One
thing is hidden: Hype, after I took a trophy and a card that raise it.

## Findings, worst first

1. **A door shut on two draws two cells, and the engine makes one** (worst 2).
   - END TURN's tip says "The door shuts on two: one cell, out of the fight". The door's own tip
     (`yard/games/beast/client/index.tsx` line 74) says "everything in the cage goes into one cell".
   - Each caught thing then stands in a cell of its own, at its own place (`yard/games/beast/client/table.tsx`, the shell's
     `kind: "down"`).
   - The pay counts one cell: "Your cells pay 5 prize money: each pays the square of its head count", which is 4 for
     the cell of two plus 1. LOCKED UP also shows one cell with a 2 on it.
   - Cells pay by head count, so the drawing hides the reason to shut two in one door.
   - To see it again: on the Coat Rack, cage both moths in one turn and end it (shot 058). It shows again on Cell Nine
     (098) and on the boss's two moths (113).
   - This is `B5.29-page-says`: the page draws a rule the engine does not have.
2. **Hype is hidden after a trophy and a card that raise it** (worst 2).
   - I took The Biscuit Tin ("Start each fight with 3 Hype") and Wait For It ("Gain 2 Hype").
   - In the next fight, no Hype count was on the page. Wait For It played, and Block rose, but nothing showed the Hype
     (shots 028 to 030).
   - The count appeared only after The Unboxing, a card that reads Hype, joined the deck (043).
   - No page says why. The cause is a choice: `yard/games/beast/client/cage.tsx` `CageCounts` shows Hype only when
     `yard/games/beast/mechanics/cage/words.ts` `hypeShown` finds a card that reads it.
   - To a first-timer, the trophy and the card look broken. The count the fight keeps is the one LN172 asks him to
     explain.
   - The Hype keyword's tip also says "It starts each fight at 0" while the Tin is held (`yard/games/beast/client/index.tsx` line 83;
     worst 1).
3. **The Rest says one card, and Ruth makes three better** (worst 2).
   - The map's Rest tip: "Ruth makes three of your cards better" (`yard/games/beast/client/grid.tsx` `doesSays`, `studyUpgrades` 3).
   - The Rest's own button tip: "Pick one card of your deck, and she makes it better" (`yard/games/beast/client/views.tsx` line 455).
   - The page's heading reads "MAKE ONE CARD BETTER" all three times, with no count of the picks left
     (`yard/games/beast/client/views.tsx` line 1065).
   - After the first pick, SKIP's tip says "Leave without making a card better", though one is made
     (`yard/games/beast/content/index.ts` `finishUpgrades`; shots 062 to 066).
   - A player plans a route by the map's words and then meets a page that says otherwise.
4. **A tooltip sticks over the hand at 1024 by 768** (worst 2).
   - To see it again: rest the pointer on Encore in a hand of five and play it by clicking twice.
   - The draw lays the hand out as six, and Duck slides under the still pointer. "PLAY DUCK" opens and stays open
     after the pointer leaves for the stage.
   - It comes back after I hover other things. It covers a Surprise!'s words and the Duck spine, and it clears only
     on the next play (shots 177 to 179).
   - It is the class of the closed ask `T7-tip-orphan`: the anchor moved, and nothing closed its tip. The cause is
     `yard/packages/shell/src/ui/Tip.tsx` and the hand's re-layout, so it is the harness's.
5. **Walking past a Hard room costs something, and no page says so before the choice** (worst 2).
   - The Hard stop's tip says only "Win a trophy and a card".
   - Choosing the shop at row 7 passed two Hard rooms: A7, and D9, whose doors that choice shut.
   - The bar then counts them (↑2: "What was in them got out, and is waiting further on"). The live region alone says
     "climbs the stairs ahead of you to the front gate" (shots 076, 091, 092).
   - The flag's words are ask `T5-walked-hard` (gameplay). What is missing on the map is the cost, drawn on the
     choice before it is made.
6. **The days on a door still have no job** (worst 2, LN171).
   - LOCKED UP says only what raises the days: "You chalk a day on its door for each row of the plan you climb".
   - The rules read nothing of them (`yard/games/beast/mechanics/cage/index.ts`: "Nothing reads the turns the fight took or the days on
     a door"). After the run I can say what raises them and not why I would want them higher.
   - This is ask `T7-days-job` (gameplay). The page no longer says they change nothing.
7. **A fight's opening draws numbers before the figures arrive** (worst 1).
   - The cage plate, the Hype chip and END TURN's "✸12" stand on the page for about the first 600 ms. Only then do the
     Beast and the things walk in (shots 190 to 199).
   - The rule is that "a number stays blank until the fight has dealt it" and that a plate waits for its figure.
8. **The push chip's picture is the thing's class, and nothing on the fight page names it** (worst 1).
   - Moths and chairs carry a box, Drain Hands and the guards a box with an eye, and the Eyes and the boss a third
     mark (crop of shot 067).
   - The chip's tip says only "PUSH: 4". The classes are named only in The Book (130) and in a card's "class" keyword.
   - Mixed Company pays by class. This is part of ask `T7-cold-words`.
9. **Hard's curse names Nan before she is met** (worst 1). On Hard's first fight, Buffering reads "Hard puts it in your
   deck, and Nan never takes it out" (shot 134).
10. **A Hundred Days' face at 1280 by 720** (worst 1).
    - The picture is squashed to a thin strip.
    - The dotted keyword lines cross the next line's letters ("hardest", "100", "up"; crop of shot 094).
11. **A fight won ends within half a second of the door** (worst 1). On the Tenant, the cell stood for 250 to 500 ms
    before the reward page (shots 032 to 039).

## Carried, still there (each has its ask)

- **Nan is offered before she is met.** The trophy page "Nan has kept these for sixty years. Take one:" comes before
  the scene that says "This is Nan" (shots 023 and 024; ask `T4-nan-order`).
- **Pages go on with no map seen,** five times in two runs:
  - the Unknown to the Coat Rack (047)
  - the Rest to the lockers (066)
  - the Hard fight to the shop (091)
  - the shop to Cell Nine (093)
  - row 2 to row 3 on Hard (185)

  This is ask `T7-map-skipped`.
- **After a won run, CONTINUE replays the act's close** (126; ask `T7-continue-won`).
- **"Gus is back in his locker"** comes before Gus is met (073; ask `T5-gus-early`).
- **The Tenant's man.** The caption says "This man's been reading the paper in his cell for eleven years". The only
  man drawn is a fallen staff member on the floor, and the close says "he waved" (028, 040).
- **"Keter" first appears in the act's close** (122; ask `T7-cold-words`).
- **LN402: "A Prize Nobody Asked For" is dealt into the hand,** a five-word block on fight pages (067, 094, 109;
  ask `T7-name-five`).
- **Nan's opening offers the same three trophies in both runs** (151; LN364, ask `A3-nan-draw`).

## What reads well

- A card with one way to play now plays on a second click. Its tip says "Click it twice, or drag it into the room",
  and a one-target card says "drag it onto The Thing with a Thousand Eyes".
- The preview on aim reads by eye: the Fright to come, the push, the check mark of a thing that runs in, and the
  yellow "short" chip. HOLD DOOR appears only when it applies, with its price.
- Every count I pointed at gave its job. Every enemy's hover gives its moves in order.
- The rested panel now has a GO ON control. The deck drawer opens over a card picked to aim and keeps it picked.
- The burst is no lock (LN152, LN153). On Hard I let the cage burst with no bars. The guard came out at 7 of 14,
  Cornered once and hitting 9. The next turn I caged both guards and held the door for 18.
- The map is a floor plan with its key, the way taken, Cleared and Walked past marks, and the Hard rooms' trophy.
  The boss's page is pinned by the stair.
- The fallen staff carry their viewer status ("Dr. Pell, Containment. They liked 229 of your videos and were a
  subscriber."), and no line says they do nothing.
- Settings offers one tuning, with no variant choice. Its NAMES toggle, off by default, writes Bars, Push, Hit, Draw,
  Discard and Used up under the glyphs. It is the clearest help a first-timer has, and he only finds it by opening
  Settings.
- The resize sweep showed no pop, jump or blank. After each resize, only the stage's idle and its specks changed: 2
  to 4 percent of the pixels, all inside the stage.

## LN185 (3): what each count does, before and after

**Before**, on fight 1 at rest with no tip hovered. I had read the late notes and the p0 reports, which name bars,
push and the held door, and none of the game's documents.

- **Bars:** "Put up 6 bars" and the plate "▥ 0 / →| 0". I guessed it was how strong the cage is. Nothing at rest says
  what bars do, or what "→|" is.
- **A thing's Fright:** "Frighten a thing 5" and "0/8" under each moth. I guessed that something happens at 8.
- **Hype:** nowhere on the page.
- **The pot:** nowhere. It is not in this build, and no card, count or word of it appeared in either run.
- **The days on the door:** nowhere on the fight page.

**After** both runs, with the tips read in play:

- **Bars:** clear. They must cover the push, or the door costs 2 health a bar short, or the cage bursts. Bars stay up
  while the cage is empty. I want more for a bigger push: the boss pushes 23.
- **Fright:** clear. Full, the thing runs into the cage. Past the nerve, it is panic, which pushes harder until Duck
  or Hold Still calms it. I want it exactly at the nerve.
- **Hype:** the word is clear from its tip, but the count was hidden until a card that reads it joined my deck
  (finding 2). I want it higher for The Unboxing: 3 more Fright for each Hype.
- **The pot:** not in this build.
- **The days:** I can say what raises them, a row climbed. I cannot say what they do or why I would want them higher,
  because no page says and no rule reads them (finding 6).

## What I kept to

- I worked from the rows and the screen, not the builders' tests. I read the p0 reports only for what they say they
  built.
- I filed no ask, because this seat writes only its report and its notes. Each finding names the file or the open
  ask that holds its cause, for the fixer.

## Done and open

Done:

- Act 1 played through on Regular at 1280 by 720, from the cover to the end card, Past Videos and The Book.
- Three Hard fights played at 1024 by 768, one of them with a burst.
- A resize sweep on a fight page.
- The LN185 (3) readings, before and after.
- The browser and the play server are closed.

Open, worst first:

- Findings 1 to 3 are this lane's: `yard/games/beast/client/table.tsx`, `yard/games/beast/client/cage.tsx` with `yard/games/beast/mechanics/cage/words.ts`, and
  `yard/games/beast/client/grid.tsx` with `yard/games/beast/client/views.tsx` and `yard/games/beast/content/index.ts`.
- Finding 4 is the harness's: `yard/packages/shell/src/ui/Tip.tsx`.
- Finding 5 is the map's to draw, beside ask `T5-walked-hard`.
- Finding 6 is ask `T7-days-job`.
- Findings 7 to 11 are minor, in this lane's client and the game's words.
- The carried items wait on their asks.
