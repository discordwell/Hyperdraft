# T7 r6 p0: looker-screen

Stage T7 (the slice) of `only-skating`, round 6 (look-fix). Lens: the screen at every size of the size grid, every
control and every state shown. Lane: graphics at `2b3d1a4f4`, clean. Paths are from the lane's root; `client/` is
`yard/games/only-skating/client/`. I changed nothing in the lane.

## In one line

On the desk the slice holds at every size: no control off the window, covered or untipped, no page scroll, no page
error, and r5's desk faults are fixed. The faults left are on the phone and on the pages between fights. Worst is the
phone's run map: at rest it hides most of the ways open now, Scuff's own stop and the boss. The gate's
`screen.phone-fits` faults on the map are this real fault, not a misreading. None of the faults stops a player.

## What I ran

I built the lane's client with `pnpm yard play --game only-skating --build` (`build.json` says `2b3d1a4f`), served it
on my own port and ran it in the machine's one browser slot. Hooks only read the page; every action was a mouse press,
a drag or a finger's touch. Logs and shots are in my scratch folder.

| Run | Result |
|---|---|
| Every scripted frame (155) at the five desk sizes: off the window, covered, cut by a box, words cut, untipped, page scroll, page errors, figure heights | No fault but those under scene panels (meant) and the scrolled rows named below |
| Every frame at the four phone sizes in a touch context; six pages upright | Phone form throughout. Upright asks "Turn the phone." Found 1 to 3, 8, 9 |
| The phone map box, frame by frame at each phone size: stops in sight at rest, what says it holds more | Found 1 |
| Hover, right-click hold, going in by words, a click to the wiki, at 1024x768 and 1440x900; the same by finger at 844x390 | Works everywhere I tried; depth stops at 3 |
| Seed 1000731 Regular at 1440x900 and seed 1000740 Hard at 1024x768 by mouse; seed 1000751 Regular at 844x390 by finger; each new kind of screen swept at its grid | All three reach an ending (lost in Act 1). No page error, no refused gesture. Found 6 |
| A live resize of fight, run and shop through 24 sizes; the stage on a running clock at each motion setting; a no-foe card held over the stage; a phone turned upright mid-fight and back | No blank frame, regions steady. The stage moves at every setting (3.5 to 5.3% of its pixels in 450 ms). The held card draws the stage dashed and lit. The run is where it was after the turn |

## Found

1. **On a phone the run map shows a slice of the act's page, and most of the ways open now are out of sight** (worst 2;
   LN22, L20, B5.27-run-page, LN4013).
   - The map's box is 426x124 at 750x340 and 535x214 at 932x430. The page in it is about 710 to 740 by 320 to 330:
     `client/phone/pages.tsx` `zineSize` grows the page so each stop stays a tap across.
   - The box scrolls both ways while the gods' column stands beside it. Only a down chevron says it holds more
     (`ScrollMore`); nothing says the page goes on to the right.
   - Frame `run`, the four ways open now:
     - 750x340: one in sight, and the Fight, the Stash and the Shop hidden.
     - 800x360 and 844x390: the Stash and the Shop hidden, and a Fight 17% or 88% in sight.
     - 932x430: the Shop hidden, and the Stash 33% in sight.
   - Frame `run`, the rest of the act: the boss is hidden at every phone size, and at 750x340 so are 19 of 21 stops
     ahead.
   - Frames `run-harder`, `run-act-2` and `run-act-3`: one of the two first fights or the hard fight is hidden at
     750x340.
   - Live, seed 1000751 at 750x340 after the first fight: one of the two ways open was in sight, and Scuff's own stop
     was cut at the box's foot.
   - The key is cream, takes 2 taps and 8 px (`KEY_APART_H`), and at 750x340 stands taller than the map. Its stops are
     glyphs with no words.
   - The gate's `screen.phone-fits` faults on `run*`, `rest` and the scenes over them are this fault. Ask
     `T7-phone-scrolled-pictures` calls them a misreading; by eye they are not.
2. **On a phone the line's read-out wraps to a second row and covers Scuff** (worst 2; L74, L61-dress, LN4013). This
   happens when it holds Dead Hang's held count (frame `line-held`) or the sand (`sand`). At 844x390 only her legs
   show; at 750x340 only her board does. Cause: `client/phone/line.tsx` draws the row with `flexWrap: "wrap"` and no
   height cap, at the stage's top over her (`client/phone/table.ts` `phoneLine`).
3. **On a phone, Walk on stands below the fold on every page that offers it** (worst 2; LN593, LN597). The pages are
   `stash`, `run`, `run-offer`, `rest-offer` and `rest`, and the scenes over them. It is out of sight at all four
   phone sizes. The one exception is `run-owing` at 844x390 and 932x430. The gods' column shows one gift and a
   chevron. On the desk Walk on is in sight on every page.
4. **The Shop still lays the whole deck out as its removal row at rest, with no way back out** (worst 2; LN539). At
   1024x768 and 1280x720 its second row scrolls under a strip with a chevron, so no card is cut. Nothing over the row
   says what it is but the coin, the number and "Ends your visit". Waits on ask `T7-removal-back`.
5. **The pages and panels around the fights keep the old pale paper** (worst 2; LN518, LN267, B5.27-run-page; packet
   sections 7 and 15). The fights, scenes and the endings that are pictured are dark and heavy. The pages around them
   are not:
   - The run page's stops are cream discs under a flat cartoon skyline with green domes, over a cream key band. The
     packet asks for a soot-dark, burnt page, "never a bright sheet".
   - The Rest and Fix choices are two cream tiles.
   - The line's read-out on every fight is a cream band, the brightest thing on the screen. The packet's interface is
     dark iron and slate.
6. **A Stash met straight after a fight is headed "FIGHT WON +15" over "STASH"** (worst 2; B5.29-page-says).
   - Seen on seed 1000731 Regular, step 133, at every desk size.
   - The run went from the fight's card reward into the Stash with no map between (ask `T7-one-way-seen`). The page then
     said the fight's coin a second time, over parts the fight did not pay.
   - This brings back the confusion the STASH title was added to fix (r2 first-timer 13).
   - Cause: `client/slice.tsx` `wonOf` keeps `won` across any step from a reward page to a reward page. That rule was
     meant for a hard fight's part followed by its card.
7. **A run lost in Act 1 or 2 ends on "YOU LOST" and TITLE alone** (worst 1; LN555). The act's place is behind it,
   darkened, at every size. The story gives a picture to each act (`client/views.tsx` `lossLine`, story 8.6). All
   three plays ended here. The won endings are now pictured.
8. **On the smallest phone a fanned hand drops card names unevenly** (worst 1; L74). In frame `fight` at 750x340,
   Boneless shows no name beside four named Ollies, so it cannot be told from a Brace: both wear the shield. In
   `encounter-a2_boss`, one of two Braces shows no name.
9. **The last fight is hard to read on the smallest phone** (worst 1; L57-figure-size, LN4013). In `last` at 750x340,
   Velvet is covered by her ring and plate. In `last-receiver`, Scuff stands 25 px tall at 750x340 and 29 px at
   800x360. Carried from r5 (found 14).
10. **SKATE WITH HER stands on the stage** (worst 1; packet section 6). At 1024x768 it stands over the first Bailiff's
    head, and on a phone between Scuff and the Bailiffs. The packet puts it beside END TURN, "as plain and flat as the
    kicktail".
11. **Card pictures do not match the packet's stand-in** (worst 1; LN527, packet section 15). 55 of 60 cards draw their
    kind's glyph on a black box. The packet's list of stand-ins says "Scuff doing the card's kind of trick over its
    act's dark". `client/art.tsx` `cardArt` returns null for a card with no final, so `client/standins.tsx`
    `cardPicture` is never drawn in a card. Either the screen or the packet should change.
12. **Carried, the shell's:**
    - Title and new run are small buttons on bare slate at every size (worst 1; ask `T7-front-pages`).
    - At 16:9 the page stands between bare slate bands: 40 px a side at 1280x720, 96 px at 1920x1080 and 128 px at
      2560x1440 (worst 1; r2 found 9).

## Fixed from r5, seen on the screen

- 3: no card name is cut at 1024x768. A crowded hand hides a name rather than cut it.
- 5: a kind's held words no longer open themselves.
- 6: a gift's held words open its god's page.
- 7: the "+N" chip stands clear of the points at every size.
- 8: a no-foe card held draws the stage dashed and lit.
- 10: "FIGHT WON" and the coin head a fight's reward page in play, on the desk and on a phone.
- 11: a phone ring's crack sits at its edge, so "952" reads whole.
- 2, in part: the secret ending and Down at Last are pictured.
- 12, in part: 540, 360 and 900 show their names.
- 13: the key no longer covers the map. The map is now too small to show the ways (found 1).

## The gate's phone faults, by eye

- `title-settings` at 932x430 ("ON" and "OFF" past the bottom): the drawer shows its strip and chevron at all four
  phone sizes. This is the check's scroller-end reading (asks `T7-scroller-end`, `T7-title-settings-phone`), not a
  fault I can see.
- The Shop's price "75" under the fence's fold: the fence scrolls and shows a chevron, so I see no fault.
- The map's stops: found 1.

## Not found, on the owner's rows through this lens

- LN606, LN604, LN607, LN609, LN610: each kind says what it is for in one line, on the bar and the map key, by hover
  and by finger, and opens its page.
- LN600: Grip is a count beside the bar. LN615: "Land 2 more to clear the debt".
- LN528: a held card shows its upgrades, and "No further upgrade" on Ollie+.
- LN536, LN537: a hover shows the words, a right click holds them, words inside nest to depth 3 and never past, and a
  click opens the wiki.
- LN617, LN624: one glyph for each kind on the bar, cards, map, spots and walls, and each god's mark on its gifts.
- LN535: the title reads "In the grim darkness of the far future, there is only skating".
- Phone and page behaviour:
  - LN4014: a phone held upright asks to be turned, and turned back the run is where it was.
  - LN4012: every anchor opens by a finger.
  - LN294: coin shows on every page of a run.
  - B5.4-tip-every-control: every control has a tip.
  - L100: Whistled and Grabbed keep the hand in sight.
  - B5.13-resize: no page jumps or blanks on a resize.
  - B5.24-intro-pictured: three pictured intro screens.

## The judge rows

- **LN518, LN519, LN267:** the fights and scenes are dark and heavy, lit by beams and haze. The pages around them are
  not (found 5).
- **LN269, LN520, LN629:**
  - The conscripts carry bayonet rifles, the knight a hammer, and the Bailiffs scythes, each reading as its kind.
  - The brutes are green.
  - Scuff and Velvet read as grown women.
- **LN577:** each gift carries "DON'T" over a cracked wheel, and the gods speak in violet lower case.
- **LN372, LN527:** the slice made no picture batch. The card glyph stand-ins differ from the packet (found 11).
- **LN613, LN614, LN620, LN622:** the Last Park frames show Velvet on low health, Skate with her, the Receiver, and both
  pictured endings, at every size.
- **LN266, LN270, LN274:** I saw no Games Workshop name or design. The collector is Lord Alabaster.

## Asks

My paths are this report and my notes, so I filed none. Found 4 waits on `T7-removal-back`, found 12's title on
`T7-front-pages`, and found 6's map step on `T7-one-way-seen` (its heading is the client's own).

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Called the gate's map faults on a phone real (found 1) | Take ask `T7-phone-scrolled-pictures` at its word | At rest, 1 to 3 of 4 ways open now and the boss are out of the box at every phone size; the box scrolls sideways with nothing saying so | Hold the map as passing and close found 1 |
| Rated found 6 at 2 | 1, a heading only | It says the fight's coin over parts the fight did not pay, and brings back r2's first-timer 13 | Lower it in the fixer's round |
| Rated the phone faults 1 to 3 at 2 | 1, as phone-only | The phone is a form the slice ships (LN4013), and they hide a choice, a figure or a control | Lower them |
| Read the 3D Theatre, not the 2D fallback | Also sweep `?nowebgl` | The owner plays the Theatre; the screen gates read the fallback and pass; the slot was taken again by the next looker | Run the grid with `?nowebgl` |

## Late notes

Read at the start, at each append to my notes, and before finishing: 239 rows, LN257 to LN669, unchanged while I
worked. How I took each row is in my result.

## Done and open

**Done:**
- Every frame at every desk and phone size, upright on a phone, and the phone map box measured frame by frame.
- The explanations by mouse and by finger.
- Three runs to their endings, by mouse at two sizes and by finger.
- A live resize, the stage's motion, a held card, and a phone turned and back.

**Open**, worst first:
- Found 1 to 6 (worst 2).
- Found 7 to 12 (worst 1).

**Not done:**
- A run past Act 1: each of my three plays lost in Act 1, so I read the pages of Acts 2 to 4 on their frames only.
- The 2D fallback.
