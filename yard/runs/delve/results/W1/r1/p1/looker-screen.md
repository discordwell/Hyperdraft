# W1 r1 p1 looker-screen: delve's wiki at every size of the grid

Lens: the built wiki at each size of `SIZE_GRID` (`yard/harness/targets.ts`: 1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440), every control and every state it shows. I fixed nothing.

## How I looked

- Built the lane's wiki into my seat's scratch folder with `pnpm wiki:build --game delve --out <scratch>/site` (lane head 39eac48e9c, the wiki data uncommitted in `yard/games/delve/wiki/`). It exits 0 with 13 of 13 own checks ok and 313 pages.
- Swept all 313 pages at all five sizes in one browser slot (`node packages/lock/bin/lock.ts --browser`). Per page: sideways overflow, broken pictures, overlapping boxes, the smallest text, and tip keys with no entry.
- Took screenshots of 22 pages at every size, full height at 1024 and 2560, with the web fonts loaded as a visitor gets them. I took a second set with the fonts blocked.
- Drove every control at every size: the search box (`/`, typing, arrows, Enter, Escape, no hits), each gallery's filters, sorts, Find box, Upgraded box and + tab, the address keeping filters, the enemies' Show Act 3 box, the spoiler folds, and the tooltips. For tooltips I checked hover, right-click hold, nesting to depth 3, click outside, keyboard focus, Escape, and the rightmost and lowest words in view.

The scripts are `probe.mjs` and `controls.mjs` in my scratch folder (`pnpm yard stage scratch W1 --game delve --round r1 --part p1 --seat looker-screen`).

## What holds

- No page scrolls sideways at any size. No picture fails to load. No `data-tip` names a missing entry. No script error.
- Search works at every size: `/` focuses it, results stay in the window, the arrows and Enter go to the page, a miss says "Nothing found.", and Escape clears it.
- The galleries work at every size. Each filter value gives a count, and an empty result says "Nothing matches these filters." The sorts reorder the cards. Upgraded swaps every face. The address keeps the filters (`?deck=starter&sort=name` comes back as set). Show Act 3 reveals the 8 folded enemies.
- Tooltips work at every size. They show on hover and on keyboard focus. A right click holds one. A word inside a held tip opens a second tip beside it, and nesting stops at depth 3. A click outside closes them all, and so does Escape. Every tip measured stays inside the window, including those for the rightmost and lowest words.
- The tab title reads "Delve!" on every page. "King Below" and "DELVE" appear in no page's text, and Slop Mountain is named.

## Findings, worst first

1. **42 of the 52 example pages print the example's script instead of sentences (worst 3).**
   - Examples: "End the turn with {BraceA}@0,{PickA}@3." (`examples/face-dig.html`, step 2) and "Answer the course: raise:{Mattock}." (`examples/forge-raise.html`, `forge-free.html` and `forge-step.html`).
   - "Work: Mattock (roots-metal) #3 on 1." shows a card id on 22 pages.
   - Setups and checks name copies by label: "Deck: Brace (BraceA), Pick (PickA)", "Brace17", "WolfA has 6 health", "Bear has 47 health" for the Woken Bear.
   - 20 pages open with an empty "NOW" step.
   - A player cannot read these steps (LN34: no id or workshop text reaches the player). The `{` and `@` text shows at every size.
   - Where it comes from: `actionText` in `yard/packages/wiki/src/examples.ts` prints a mechanic's `endTurn` and `hub` payload as it is, and `cardNamesOf` adds the label. The `#uid` comes from the course module's `name` (`yard/games/delve/mechanics/course/data.ts` line 320).
   - "Every example passes" and "Player text states the result only" both pass over all of it.
2. **The starter deck page is unreadable below its cards, at every size (worst 3).**
   - `starter.html`: each card's keyword chips ("Edge 23 cards with it" and the rest) spill past their tile. The first row's chips go under the second row's cards. The second row's chips lie over the page's own sentences: "Before the first fight, you are offered 3 of these cards…", "A card reward never offers a starter card…", "On Hard the deck also holds Rubble." and "See also".
   - At 2560 every row's chips cover those sentences, and they run past the bottom of the page.
   - These are the sentences L112 asks for. The p0 report lists this overlap as open (`.faces { height: 100% }` in `yard/packages/wiki/src/site/assets.ts`).
3. **The title is drawn "DELVE!", not "Delve!" (worst 2; LN672, LN670).** The manifest's string is right, but the stylesheet uppercases `.brand-name` and `h1`. So the masthead of all 313 pages and the front page's heading read "DELVE!". LN672 sets the title as capital D, lower case, with the mark, everywhere a visitor reads it, and LN670 names the wiki. The tab title and body text keep "Delve!".
4. **The + tab does nothing visible on 63 of the 119 cards that have it (worst 2).**
   - For 63 cards, the upgraded face's words match the base face word for word: Temper, Cairn, Lampstone, Light the Room, Struck Lode and 58 more. Only the metal in the title changes ("(stone)" to "(bluesilver)").
   - The gallery's lede says "Select + to preview one upgrade". On these cards, + and Upgraded change nothing a reader can see.
   - The card pages' Tiers list prints the same sentence five times (`cards/delve-temper.html`).
   - Either show no + where the words do not change, or say what the tier changes.
5. **The King's intent chips leave out the parts a held item stops (worst 2).** On `enemies/delve-stowe.html`:
   - Call the Rows shows one chip, Rise 4. The move deals 19 twice and calls a Hall Miner.
   - Call a Miner shows Hit 14 and no call chip, though the gallery's icon filter has "Calls one in".
   - Every other enemy's chips match its words. Read at a glance, the boss's opening move looks like a buff.
6. **The King's helpers' items are plain text with no tooltip or link (worst 2; LN496).** His moves say "unless you have the King's horn", "the bucket the King's menders patch him with" and "the shield that takes the King's first blow". None is a link or has a tooltip. `flags.html` explains all four items, and only `cases/index.html` links to it.
7. **The pictures do not tell things apart (worst 2; L101).** The wiki shows the client's own drawings:
   - 48 keepsakes use 12 pictures, up to 7 keepsakes to a picture. Felt Boots, Keld's File and Pick Strap share one; Bag of Wedges, Hobnail Boots and Sheepskin Vest share another.
   - 120 cards use 77 pictures; Ambush, Clear the Rubble, Follow the Vein and Hush share one.
   - 48 fights use 3 place plates: every Act 1 tile on `cases/index.html` is the same meadow. That part waits on ask `W1-case-plate`.
   - The People page (`people.html`) shows four empty frames, because the p0 seat left out the busts.
   - The keepsake and card drawings are the client's (graphics lane): this needs an ask from the fixer, not a wiki edit.
8. **Intent icon tooltips cannot be followed into (worst 1; LN537).** The Hit tip says "It hits Wren for N. Her Guard takes the hit first, then her walls." "Guard" and "walls" are plain text, so a held Hit tip opens nothing nested, and the reader sees a bare "N".
9. **At 1024, a depth-2 tip covers the held depth-0 tip (worst 1).** On `glossary.html`: Gate Hurdle, then Wall, then Guard. The Guard tip lands on the Gate Hurdle tip and hides its words. It stands clear of its parent (Wall) but not of the first tip.
10. **The examples index says "each showing a few rules at work" (worst 1; LN449, LN450).** "Work" is the turn's act in this game. The words come from the generator's default in `yard/packages/wiki/src/pack.ts` line 154, and the game's `wikiData` words can override them.
11. **With the web fonts blocked, the nav loses Manual at 1024 (worst 1).** The fallback face is wider, and `.sitenav` scrolls sideways with no visible cue. "Examples" is cut and "Manual" is out of view. With the fonts loaded, all ten links fit at every size.
12. **The smallest text is 11 px at every size (worst 1).** At 2560 this is under the 13 px floor of `screen.text-floor` on 237 pages: the card type line, "WIKI", and the spoiler stamp. That floor is held for the client's frames, so for the wiki it is a reading, not a gate.

Already in the base, one line: the tab title of every Act 3 page names what its spoiler fold hides, for example "The King (Act 3 enemy) · Delve!" (`tab` in `yard/packages/wiki/src/site/pages.ts`, since 464c11fb8b).

## Owner rows read

- L51, L54: the pages hold exact sentences, and the odds are rounded ("about 50%"). On this site, only the examples break plain reading (finding 1).
- L101: the pages lead with pictures, but the pictures repeat (finding 7).
- L103: every keyword and status is a link with a tooltip. Exceptions: the King's items (finding 6) and the intent tips' inner words (finding 8).
- L104: `cards/index.html` shows all 120 cards with picture and text.
- B5.26-licence: `credits.html` lists six music credits and the synth line.
- LN473, LN496, LN536, LN537: hover, hold, nesting, and click-to-page work. Findings 6, 8 and 9 are the gaps.
- LN4001: not my lens.
- L84: each fight page says its place, seam and arrivals. I did not judge what selects its forms.
- L112: the page has the sentences, and the overlap hides them (finding 2).
- LN449, LN450: no "worked" anywhere, apart from finding 10.
- LN670, LN671, LN672: Slop Mountain is right, the title's case is not (finding 3).
- LN495, LN238, LN494, LN534, B5.14-tone: nothing on screen against them that I saw.

## Decisions

- I judged the pages with the web fonts loaded, as the hosted wiki serves them. The blocked-font state is finding 11 alone. To overrule: read the screenshots taken with the fonts blocked as the main look.
- I read `SIZE_GRID` only, not `PHONE_GRID`, as the brief names the size grid. To overrule: run the same probes at 844x390 and the rest of the phone grid.
- The lane's Playwright wants headless shell build 1254, and the machine holds 1260. I passed that browser's path rather than install a browser. To overrule: install 1254 and run the probes again.

## What was done

All 313 pages were swept at five sizes, 22 pages were photographed, and every control was driven at every size. The controls all work. Twelve findings are listed, and one line covers a base problem.

## What is open

Findings 1 to 12 above, all for a fixer. The worst are the example pages' raw script and the starter page's overlap. Finding 7's fight plates wait on ask `W1-case-plate`. Its keepsake and card drawings need an ask to the graphics lane.
