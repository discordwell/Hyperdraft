# Tidy look: rarity on every face and the client's nine leftover faults, played as the owner would

2026-12-06, branch `yard-hub` at c02cd4d9. I changed no code. I built the wiki and the client with
`YARD_ART_OUT=<main checkout>/art-runs/yard-noir/final/B` (458 real images, 0 stand-ins), served a copy of `dist/`,
and played it in Playwright's Chromium.

- **1440 by 900.** New Run, Regular, the cold open's fight by drags (Rough Up, Jab, a staged spend, END TURN), the
  rest by the hook's `driveTo`. Then the reward (an uncommon offered), the passage, the office's pages, DECK and CASE
  FILE by their plaques, the map, a lead's FOLLOW, Big Sal's fight and Snoop's scry. The hook's fight policy then lost
  that run, so the rest came from the recorded day-5 office, Study, reward and Fence frames, with saves edited
  through the hook (`notes/tidy-look-tools/setup.js`) to deal rares, uncommons, upgrades and windows. Every press,
  drag and right-click after that was a real one.
- **1024 by 768 and 1920 by 1080.** A day-5 office walk at each size (`walk.py`): the office, Study by its plaque,
  back, Rest by its plaque, back, CASE FILE, the map, Sorkin's, back. Each walk ran on a fresh profile, so the coach
  notes were live. Also a scry, a hand of every rarity, a reward and the Fence at each size, and the map's notes and
  the Fence at 1024 by 600.
- **Greyscale** is each screenshot converted to luminance. **Dimmed** is the veil the hand takes during a choice.
  I also ran one deuteranopia and one protanopia simulation of the Fence.
- I read the late notes at the start (none) and before finishing. Item 10, every enemy's pattern, was appended at
  20:41, after this head. It has its own row.
- The browsers, the driver and the static server are closed. There were no console errors.

The screenshots are in `packages/client/shots/tidy-look/`, which git ignores, so they stay local. `z-*` files are
crops, and `*-grey` files are the greyscale copies. The tools are in `notes/tidy-look-tools/`.

## Verdicts

| Item | Verdict | Evidence |
|---|---|---|
| The owner: "card rarity should have a visual indication ... like a card border or however Slay the Spire does it ... It should be pretty obvious." | **Met.** A common or starter keeps its plain frame. An uncommon has a steel frame and a small steel corner with a diamond. A rare has a gold frame, a large gold corner with a star and, when offered, gold rays. That is Magic's border and Spire's trim colours (blue-grey, gold), and I read it without the notes on every whole face: hand, reward, Fence, deck and pile drawers, the window drawer, scry panel, veiled hand, upgrade peek, Study and the wiki. The gap is an overlapped hand in greyscale (defect 4). | w08, r01-t5, f01, h01, s01, p01, d01, c02, u01, k10, x01, s10-1024 |
| 1. Coach hints over other screens | **Met as named.** "Spend a card for its symbols instead." ends at x=1012 at 1024. No note shows over Study, Rest or the Fence at 1024x600, 1024x768, 1440 or 1920, and the office's and the map's notes come back when the look closes. "Days off are earned" ends at x=1012 at 1024. Notes still land on the screen's own things (defect 3). | n02–n06, n11, n33–n34, w-1024x768-*, w-1920x1080-*, n20-…-6, k01 |
| 2. END TURN during a choice | **Met.** It has the ready cloth at opacity 0.5 (measured during Tip-Off's topdeck) and reads as unavailable in the scry at all three sizes. | g01, s01, s10-* |
| 3. Reward right of centre at 1920 | **Met at 1920.** Off-centre by 0 px at 1920x1080 and 1440x900, 0.5 at 1024x768, 10.5 at 1366x768. At 1280x800 it is still 53.5 px right (defect 6). | q01-*, q02-* |
| 4. Window chips under the counters | **Met.** A window of ten shows 8 chips and "+2" at 1024 and 6 chips and "+4" at 1440. All of them sit above the pile counters. "+N" opens the draw drawer at its WINDOW section. | z-c01, z-c03, c02 |
| 5. Office tags not clickable | **Met.** Each plaque, clicked below its box, opens its thing: STUDY, REST and CASE FILE at 1024, 1440 and 1920, and DECK at 1440. | w14, w15, o03, o05, w-*-02/04/05 |
| 6. Study's cut-off third row | **Met.** With 21 cards at 1440x900 and 1024x768, a strip with a down chevron sits under the cut row. A press scrolls to the end and the strip goes. | u01, u02, u04 |
| 7. "Deal 5 damage 0 times." | **Partly.** Combination+ reads "Deal 5 damage once for each card you played this turn." at 0, "Deal 5 damage." after 1 and "Deal 5 damage 3 times." after 3. But counted amounts other than hits still print 0 (defect 1). | t01–t03, t10 |
| 8. Below 1024x768 | **Met: answered, and I agree.** Text sizes in CSS px, smallest then median: fight 6.6 and 7.8 at 60%, 8.8 and 10.4 at 80%, 11 and 13 at 100%. Reward 6.6 and 8.4 at 60%, 8.8 and 11.2 at 80%. At 60% a card's rules are not readable on a 1x screen. At 80% they read. A floor of 0.8 is better than a separate small layout. At 844x390, which is already landscape, the prompt still says "Turn the device to landscape, or widen the window." Both changes are yard-ux's. | m01-*, m02-*, m03-844x390 |
| 9. Scry shuffle marks | **Met.** Canvass scried 4 with 1 card in the draw pile and 9 in the discard pile. It revealed Gumshoe, the log shuffled, then Crime Scene, Rumor Mill and Cheap Shot+. Numbers 1 to 4 are drawn alike, the header has no mark, and no tooltip says "shuffled". The counters went from 1 and 9 to 6 and 0. `shuffledAt` is still read by the engine (one shuffle per scry), by core's example checks and by the wiki's rule-90 example, which still prints "the discard pile shuffled in before its first card". That is an example's check line, not the panel. | y02, y03 |
| 10 (late). Every enemy shows its pattern | **Not built at this head.** In a fight, all 22 plates I clicked in 10 frames (Big Sal, Coyle, Hale, Penhallow, Pale Crawler, Ushers and others) open NOW with REPEATS or ONE OF and a WIKI link. Each of the 40 content enemies has a wiki page with "What it does". Two things show no pattern. The hover tooltip only says "Click: what it does now, and its pattern." And the next wave's waiting enemies ("Sewer Rat. Not in the fight yet.") show no pattern and no wiki link on either hover or click. | e03, e05 |

## Rarity, place by place

| Place | Colour, at a glance | Greyscale | Dimmed or upgraded |
|---|---|---|---|
| Hand of 5 (1024, 1440, 1920) | Yes | Yes: no corner; small corner and diamond; larger corner and star | Yes: veiled under a scry; Smoking Gun+ keeps gold and star |
| Hand of 6 or more (overlapped) | Gold left edges read. The steel edge is faint (1.8:1 on cream). Only the last card's corner shows. | Plain against marked reads (dark against light edge). Uncommon against rare does not. | as left |
| Reward | Yes. A rare is a find: rays, then one glint 0.3 to 0.5 s after the screen opens, with no timer. | Yes, and the rays mark the rare too | Yes |
| Fence | Yes, with rays behind each rare | Yes | n/a |
| Deck, pile and window drawers | Yes. Names wrap to two lines beside the corner ("PAPER / TRAIL+", "THE LONG / CON"). | Yes | Yes |
| Scry panel | Yes | Yes | Yes (the veiled hand below) |
| Upgrade peek | Yes, on both faces | Yes | Yes |
| Study | Yes | Yes | A rare or uncommon whose cost changes has a name of 11 to 14 px (defect 5) |
| Wiki | The face, the facts row ("★ Rare (the marks)"), a glyph and word in the cards table, and the glossary's legend at the end | Yes | The upgraded face keeps the wiki's red frame and the gold corner |
| Habits in play | No mark: they are name plaques (defect 7) | | |

The skin fit is good. The corner reads as a printed foil corner on pulp stock. The gold (#C9A52C) sits deeper than
the cost disc's lemon, and the two never merge. The corner sits above the bar's right end, clear of the cost and the
type tag. The steel corner on a skill's slate bar is the weakest pairing (3.75:1) but still reads. In the
deuteranopia simulation steel and gold stay apart. The attack bar turns olive there, close to the gold, but the star
and the corner's size still separate them. In greyscale, steel and gold are one grey (relative luminance 0.44 against
0.40, contrast 1.1), so the corner's size and glyph carry it alone. Hovering a corner opens the legend: "UNCOMMON.
Steel corner, a diamond. Rarer than a common." A Spire player reads gold as rare at once.

## Defects, worst first

1. **Counted amounts at 0 make cards read as dead in the hand** (fault 7's class). Paper Trail with an empty window
   reads "Deal 0 damage." Dutch Courage at Drunk 0 reads "Gain 0 Grit. Exhaust." Snap Judgment before anything is
   played reads "Gain 0 energy. Exhaust." They are correct, but they read as useless. Paper Trail is the window
   deck's payoff (2 energy), and the other two are rares. Out of a fight, the same cards print their rules ("for each
   card in your window"). Combination got the fix; these did not. t10.
2. **The next wave's waiting enemies show neither pattern nor wiki link** (item 10). Hovering one says "Not in the
   fight yet."; clicking it opens nothing. This is likely the "only some enemies" the owner saw. e03.
3. **Coach notes still land on the screen's own things.** The looks are fixed; these are other collisions.
   - At 1024x768 the first office's "The map is the way out." sits on the office caption and hides "repair. Four
     dollars on t". This is the first office of every run at that size (n21-…-1024).
   - At 1440 the same note hangs on the case pages' bottom edge, and its arrow runs under the page (z-n01).
   - On the map, "Each pin is a lead. One a day." covers a lead pin's portrait (z-n10).
   - In a three-enemy fight, "Spend a card for its symbols instead." covers the right-hand enemies' HP bars at 1440
     and 1920 (h01, x01).
   - At 1024 the spend note sits half under the scry panel (s10-1024).
   - "More are coming. Here, next turn." covers Bridget's speech line (e05).
4. **In an overlapped hand (6 or more cards), greyscale cannot tell an uncommon from a rare.** The next card hides
   the corner, and the steel and gold frames are the same grey. In colour the steel edge is also faint. Hovering a
   card lifts it and shows its corner. z-h10-1440-grey, z-h10-1024-grey.
5. **An upgraded card whose cost changes squeezes its name in Study.** The struck disc, the new disc and the corner
   leave The Long Con+ at 11 px, Crime Scene+ at 12 and Rumor Mill+ at 14, against 18 for the other cards. The
   size is the same at 1024. u01, u04.
6. **At 1280x800 a reward sits 53.5 px right of centre.** The receipt's column holds it there (left margin 287,
   right 180). The cards start at y=219 and the receipt ends at y=233, so a small drop would free the middle.
   q02-1280x800.
7. **Habits in play carry no rarity.** 13 of the 20 rares are Habits, and once played they show as name plaques.
   z-i01.
8. **Wiki details.** The glossary says a face shows rarity "in its top right corner and its frame", but the wiki's
   upgraded faces keep the red upgraded frame. "the swingiest cards" is a judgement in a wiki that holds exact
   rules. The wiki's gold (#c9962a) still differs from the client's (#C9A52C), as the builder said.

These were already there before this change; I give each one line.

- During a hand choice at 1440 the choice banner covers Augie's incoming-harm chip (♥ −6) and the first enemy's HP
  label (z-g01).
- "Days off are earned: close a case first." shows right after the first case is closed. Study's own label says the
  day off waits until a lead has been followed this act.
- Below the 0.6 floor, the prompt tells a phone held in landscape to turn to landscape (m03-844x390).
