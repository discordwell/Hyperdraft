# T7 r1 p1: looker-first-timer

Stage T7 (the slice) of `beast`, round 1, part 1. Lens: a first-time player who has read nothing. I changed no code
and wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r1/p1/looker-first-timer/shots/<n>-*.png`.

## In one line

The slice plays from the title to an ending, and the turn is tense, not dull. A first-timer hits fourteen things that
are hidden or unclear. The worst: caged stand-ins still stand in the room as if loose, one click in the shop's deck row
deletes a card, and at 1024 by 768 the hand shows almost no card's name.

## What I played

- **Build:** the lane's `packages/shell/dist/beast` as built at 11:03 local (`build.json`: `b23743e6-dirty`, the p0
  fixer's tree). I copied it to my scratch and served it there with
  `node tools/play-server/serve.ts --dir <copy> --game beast --logs <scratch>/logs --port 4871`, so a rebuild by
  another seat could not change it while I played.
- **Input:** a headless Chromium page driven by mouse events at screen points: clicks, drags and hovers
  (`driver.mjs` in my scratch). I read every screen as a screenshot.
- **Run 1, Regular, 1440 by 900, then 1024 by 768 from the row-6 fight on:**
  - The intro and the row-1 scene, then a fight with two Night Guards and a fight with three Hall Moths.
  - The Unknown (one moth), a fight with two Office Chairs and a Night Guard, and the shop.
  - A scene, then the row-6 fight (an Office Chair, Drain Hands and a Hall Moth). Lost there after two bursts.
  - The loss ending, then back to the title.
- **Run 2, Hard, 1024 by 768:** the title, the intro (skipped), the scene and the Hard fight (two Drain Hands and a moth),
  won in 4 turns. Then a reward, Nan's scene, the map and the next fight. I went back to the title from the settings,
  and Continue restored the fight exactly (165).
- **Run 3, Regular, 1440 by 900:** the intro and the row-1 scene only, to check finding 4.
- **Replay:** `pnpm sim:runlog <scratch>/logs` read 2 runs and 100 decisions, with 0 refused.
- **Closed:** the browser and the server.

## Findings for the fixer, worst first

`worst` is on a scale of 1 to 5.

1. **Caged things with no painted cage stand loose in the room** (worst 4). At the row-4 fight I shut the door on two
   Office Chairs. On the next turn both stand where they stood, in their idle, with no cage (107-109). Only their plates
   and intents are gone. Their tooltip says "Caged. It's out of the fight for good." The moths (068) and Drain Hands
   (154) are drawn in cages.
   - Cause, as I read it: a caged thing is staged as `kind: "down"` (`client/table.tsx` `sceneOfFramed`), and the cage
     is in the painted defeat picture. A stand-in has no defeat picture, and `client/art.tsx` `posesOf` leans its idle
     for that pose. So any thing without a painted defeat is never drawn caged. That is the Office Chair, the rat swarm
     and the Hall Monitor (stand-ins), and the fence walker and kennel dog (no `defeat` in the finals).
   - This is the live page, not the frozen frames of ask T7-snap-down.
   - To see it again: on a Regular run, take a fight with an Office Chair, frighten it to its nerve and end the turn
     with the door set to shut.
2. **One click in the shop's deck row deletes a card** (worst 4). The shop's bottom row looks like your deck shown for
   reference. Clicking any card in it takes that card out for 15 prize money at once (113, 115, 117: Surprise! gone,
   37 down to 22).
   - At rest the only sign is one remove mark with "15" above the row. Hovering a card shows only an outline and no
     words. There is no confirm and no undo.
   - The remove mark's own tip says it ("Take a card out: 15 prize money. Pick a card of your deck, and it goes for
     good."), but a player clicks a card to look at it.
   - Where: `client/views.tsx` `Shop`, `RemovePrice` and `CardRows zone="remove"`.
3. **At 1024 by 768 the hand shows almost no card's name** (worst 3). With six or seven cards, every card but the last
   shows only its Loud disc and an icon, with no name and no text (122, 128, 133, 145, 161).
   - Put Up Bars, Steel Bars and Lean on It all show the same bars icon. Only the Loud number or its absence tells them
     apart.
   - A first-timer must hover each card to know their hand. At 1440 by 900 the same hands lie flat and read whole.
   - Where: `client/fight.tsx`, the hand's slots with `spine`. The spine draws no name.
4. **The intro's last lines are said twice in a row** (worst 3). Intro screen 3 says "No, no. After you." and "I had
   one day to go! Right, everybody back in." (170). The row-1 scene then opens on the same "No, no. After you." with
   the Counting Man's "One. Two. Three.", and its second page says "I had one day to go!" and "Right. Everybody back
   in." (171, 144).
   - The second telling is over a crude stand-in, right after the painted picture.
   - SKIP shows only the scene's telling, which reads fine.
   - Where: `client/intro.ts` screen 3 against the row-1 scene's lines.
5. **Scenes show one figure for every speaker, and the Beast's scene lines have no name** (worst 3). Nan, the
   Director, Ruth and the Counting Man all speak over the same figure (049-050, 072-074, 143-144, 157, 171). That
   figure is purple, in a teal suit, with a pink tag: the Beast's own stand-in.
   - "This is Nan. She's had Cell One for sixty years..." over that figure reads as "the purple one is Nan".
   - The Beast's lines in scenes carry no speaker ("No, no. After you.", "This is Nan...", "Ruth! You came back."),
     while every other speaker's line does. In the intro his lines say THE BEAST.
   - An unnamed line reads as a narrator, and the voice page says there is none.
6. **Clicking a thing does not aim a card at it; only its plate does** (worst 3).
   - With Surprise! picked up, a click on the moth's body shows the moth's tooltip and plays nothing (166, also
     015-016 and 104).
   - A click on its plate plays the card, and so does a drag onto its body (102).
   - A first-timer clicks the monster. Only the plates light up as targets.
   - Where: `client/fight.tsx`. The `FigureTip` takes the click over the figure, the plate is the action, and the drop
     zone covers the figure for drags only.
7. **A thing's hit goes up with no reason given** (worst 3).
   - The Hall Moth's hit chip went 5, then 3 (Shaken), then 6 at Fright 10 of 8, then 10 after the pen burst (083,
     090). Its tip only ever says "Batter: it hits you for 10."
   - The Shaken chip explains the drop. Nothing explains either rise.
   - The burst count's tip says "each burst this fight costs more than the last" but not what it costs (091).
   - In the row-6 fight two bursts in a row took the run from 65 to 0 health in three turns (122-137). That is the
     lesson the screen never states: fright past nerve and a burst both make the hits harder.
   - Where: the intent chip's tip (`IntentRow`) and the burst count's tip on the pen.
8. **One currency, two names** (worst 2). Cards, dare chips and the dare tip say "gold": "for 10 gold", "Do it and you
   get 10 gold" (111, 131). The top bar, the shop, the map's tips and the remove mark say "prize money" (114). The
   client's own rule is prize money (`client/views.tsx`, line 9). "Gold" comes from `mechanics/dare/index.ts`
   (`payText`, `betText`, the dare words).
9. **Card names break mid-word in the shop at 1440 by 900** (worst 2). Two titles in the shop read "EVERYBOD / Y BACK
   IN" and "MEGAPHO / NE" (113, 117). The same cards read whole on the reward page (044, 111). Cause, as I read it: the
   shop's goods cards are 128 px wide (`GOODS_W`), and the Loud disc leaves the title too little room.
10. **Shop items you cannot afford look like the rest** (worst 2). With 22 prize money, the 30 cards look the same as
    the 10 card. My click on Megaphone showed no change I could see (118). The hover landed on the SKILL tag, whose
    tip says "SKILL / Megaphone" and repeats the name (119). The page holds a reason, "Not enough prize money."
    (`notNow`, `client/views.tsx`), but I never saw it.
11. **The top bar's dress numbers are never explained** (worst 2). The eye's 214 and the thumb's 1 stayed the same on
    every page of a whole run (094-097). None of the eye, the thumb, the bell, ROUTE or the host's face has a hover line.
    - Their jokes (214 staff watching from the shelters, and one like, Ruth's) are only in comments
      (`client/dress.tsx` `WATCHING`, `LIKES`).
    - "9 SUBSCRIBED" counts what he has caged, but nothing says so. The ending's "Locked up: 6 cells" beside the bell's
      9 reads as two counts that disagree (137).
12. **The NAMES setting names only Hit and Shaken** (worst 2). With NAMES on (136), these stay unnamed: the pen's row
    (bars, push, days, bursts), the class marks (Safe, Euclid), the piles, the dare chip and the plate's check. A
    first-timer who turns names on to learn the symbols still cannot read the pen.
13. **The End-turn tooltip covers what it describes** (worst 2).
    - Hovering the play disc opens its forecast over the pen's numbers and the door switch (034, 038 at 1440; 125 at
      1024), so the forecast cannot be read against the row.
    - After the click it stays up and rewrites itself while the turn resolves (086-089).
14. **A few quiet gaps** (worst 1).
    - "Steel Bars joins your deck." is said only to a screen reader (an `sr-only` live line). On screen the only sign is
      the deck count. The reward pages have no heading (044, 093, 111).
    - The map drawer opened in a fight has no key (134). The run page's map has one.
    - At 1024 the chapter drops "ACT 1:" (122).

## Seen, already filed

- **Dead Air on Hard:** it sits disabled in the hand with no reason given (150-151), and the Hard tip on the new-run
  page ("Harder fights and less healing.") does not mention it. This is ask T7-junk-words.
- **"GUARD POST":** the words sit in a box at row 0 under the start, which is not a stop and has no tip (053). The real
  guard post at row 10 draws a plain fight cross, and the key does not list it (054). This is ask T7-post-word, to
  gameplay, as far as it covers the word. I file nothing new for the row-0 box.

## Dull or not

Not dull. Each turn is a real choice: how far to frighten each thing, bars or Block, hold the door or shut it. The play
disc's forecast makes each choice readable before it is made (043, 105, 106).

The row-6 fight shows the game's edge:
- Turn 1: Hello, Everybody!, Room for One More and Surprise! took all three things past their nerve, a push of 28
  against 26 bars, and the pen burst (125).
- Turn 2: a dare card and Day One Hundred raised the push to 43 against 16 bars, and it burst again (129, 133).
- Turn 3: the run was lost.

It was tense. The fault is finding 7: the screen never said why the hits kept rising.

## What works for a first-timer

- The title: the hook in one sentence (139).
- The new-run page warns that a new run gives up the saved one (167).
- The intro's three painted screens (168-170).
- Every tooltip on the pen and the plates.
- The play disc keeps the words END TURN, with the like-and-subscribe joke beside it.
- Undo (032).
- The map shows every stop's kind ahead, with each one's pay in its tip (051, 112, 158).
- The hand stays visible while a card is picked up (163).
- Continue restores the run exactly (165).
- Resizing from 1440 to 1024 mid-fight lays the page out again cleanly (122).
- Figures move at rest: two frames 0.7 s apart differ on the hero and on every foe.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44, then LN115 and LN116 (41 rows). No
row was added while I worked. The result lists each row.

## Done

- Two runs played to a fight or an ending by mouse, at 1440 by 900 and 1024 by 768, on Regular and Hard, plus a third
  run to check the intro.
- Fourteen findings, each with screens and, where I read it, its cause.
- The runs replayed with no refusal.
- The browser and the server closed.

## Open

All fourteen findings above, for the fixer. None waits on an ask except the two under "Seen, already filed".

## Left

- Not reached: the boss, a Rest, a Read, the Stores room and a won ending.
- Motion was played at the default setting (match system) only.
- The gate's verdicts and the cold read's list were not read: they are the fixer's and the other lookers'.
