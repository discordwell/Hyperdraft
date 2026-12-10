# T7 r7 p0: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 7, a band round. My lens is the screen at every size of the
grid: every control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`) at 3842eef27, round 6's checkpoint. The tree was clean before and
  after my work.
- **Build:** I copied the lane to a scratch folder and built it there, so no other looker's build moved under me.
- **Paths:** code paths are from the lane's `yard/` folder. A path that starts with `ls7/` is in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls7/`.
  The scripts that made each picture and number are in `ls7/tools/`.

**In one line.** Both loops are green and every screen gate passes on one build. The band is out on 15 of 20 composed
screens, and the busyness comes from the cards laid on the course, not from the figures. Round 6's new discard-pile
drawer never shows a card, and by keyboard no card can be laid. Round 6's four shell findings still wait on their asks.

## What I did

- **The loops and the gate**, on one build (`ls7/gfx.log`, `ls7/gfx-input.log`, `ls7/gate.log`):
  - `pnpm gfx --game delve`: green. 52 frames and 64 pictures, 0 failing. The client's own tests ran. Facts read 260
    pages, and 24 of 24 plants are shown.
  - `YARD_GFX_PORT=5471 pnpm gfx:input --game delve`: green. The resize sweep passes, and 20 of 20 specs pass.
    `play.spec` plays listed seed 11 from title to ending.
  - `pnpm yard check --stage T7 --game delve --runs ls7/runs`: every gate and both advisories pass on 260 pages.
    `art.screens` (band) is out on 15 of 20, and `words.cold-read-list` examined 0. This is the committed verdict.
- **Every scripted frame at all five sizes:** 260 photographs with no page error (`ls7/shots/`, sheets
  `ls7/sheets/s00.png` to `s12.png`). A scan of the facts finds no text over other text (`ls7/tools/textlap.py`).
- **The owner's window (LN42):** he played at 1728x923, a size outside the grid. All 52 frames there, with no page
  error (`ls7/shots-owner/`, sheets `ls7/sheets-owner/`).
- **Played by mouse at two sizes no round had played**, on the play server. Every card was dragged and every button
  clicked with the mouse. The hooks only listed the legal actions and the sim's expert's choices
  (`ls7/tools/plan-seed.ts`, `playplan7.ts`). In each Work I sampled every figure, plate and intent until 2.5 s after
  rest.
  - **1440x900, Regular, seed 1.** 222 actions over 14 fights, through the Great Tor, Act Two and Maren into the Noon
    Hall. I lost to the Heat-Hungry (`ls7/play/1440-seed1/`). Hovers on the first fight, the reward and the run page:
    86, 51 and 39 targets, every one with a tooltip inside the window.
  - **2560x1440, Hard, seed 19.** 182 actions over 12 fights, through the Great Tor and Act Two. I lost to Maren
    (`ls7/play/2560-seed19-hard/`). Hovers on the first fight, the reward and the run page: 87, 52 and 39 targets,
    every one with a tooltip inside the window.
  - **Recorded.** `pnpm sim:runlog ls7/runlogs` replays both runs: 404 decisions, 0 refused, and both end lost as
    recorded.
- **States no frame holds**, at all five sizes unless an item says otherwise:
  - a planned run taken by the page's own `act()` to a chosen moment (`ls7/tools/statek.ts`): the reward before the
    Great Tor and before Act Three (`ls7/states/k69`, `k183`), and three fight turns in Act Three, with the draw and
    discard drawers opened by mouse, scrolled to their end and closed (`k187`, `k220`, `k221`);
  - where each dig cell of the run page lies on the fight page it opens, and a person's double-click there (two presses
    180 ms apart) (`ls7/tools/dbl.ts`, `ls7/dbl/`);
  - Names on, on 8 frames (`ls7/names/`);
  - Maren's first turn on Hard, with Wren's falling mark (`ls7/states/h181`);
  - keyboard focus on the fight and the reward at 1024 and 2560 (`ls7/tools/focus.ts`, `ls7/focus/`);
  - one Work photographed frame by frame at 1024 and 1440, at Light and Lively (`ls7/tools/blow.ts`, `ls7/blow/`);
  - the composed screens against this tree's frames, and where each screen's figure band takes its edges
    (`ls7/tools/bandwhere.py`).
- **The discard pile over 16 planned runs** (`ls7/tools/plan-trace.ts`, `ls7/plans/trace-*.jsonl`): its size at every
  moment a player can act.

## Found

1. **The band is out on 15 of 20 composed screens, and the cards laid on the course are what make it busy** (worst 2;
   L57, `art.screens`).
   - The gate reads busyness in the figure band: rows 430 to 880 of the screen cover-cropped to 1920x1080. At 1024x768
     that is the screen's y 325 to 565: the figures' lower half, the plates and the course. At 1920 it is y 430 to 880:
     the figures' feet, the plates, the course and the top of the hand.
   - On every composed screen, 82 to 98% of the band's edges lie outside the figures' masks (`ls7/tools/bandwhere.py`
     on all 20, with the check's own edge map). On `hall-6` the figures give 0.3 to 0.5 points of 10.5 to 14.5.
   - The same fight with nothing laid is inside the line at every size I read. With the course laid, it is out
     (the check's own `plate_edges` on my photographs):

     | Fight | 1024 laid / empty | 1440 laid / empty | 1920 laid / empty |
     |---|---|---|---|
     | Fell (`fell-row` / `encounter-delve_fight_1`) | 13.0 / 9.4 | 10.9 / 7.9 | 9.9 / 7.4 |
     | Salt (`salt-row` / `encounter-delve_fight_8`) | 14.9 / 10.7 | 12.6 / 9.0 | 11.5 / 8.5 |
     | Hall (`hall-row` / `encounter-delve_fight_15`) | 14.5 / 9.2 | 11.9 / 7.5 | 10.6 / 6.9 |
     | Hall boss (`hall-8-row` / composed `hall-8`) | 14.4 / 7.9 | 11.8 / 6.6 | 10.5 / 6.0 |

   - So `hall-8` passes the busy line only because its composed screen lays no card. Laid, it would be out at 1024 and
     1440 and on the line at 1920.
   - `hall-8` fails on hues instead: 3.56 to 3.79 against the least of 3.83. Its saturated pixels are 47% blue (the navy
     band, run bar and card frames), then azure and violet. The boss's rose coat is 0.65% of the screen. `hall-6` holds
     4.07 only because of the three Households' green.
   - The edge map of the Hall at 1024 shows it: the laid cards' words, glyphs and picture windows and the plates' rims
     fill the band (`ls7/crops/band-edges-hall-row-1024.png`).
   - Red plus orange is 0.00 to 0.09% and near-black 0.05 to 0.23% on all 20 (LN9 holds).
   - **To see it:** `python3 ls7/tools/bandwhere.py <screens> hall-6-1024x768.png 48 <lane yard>`. Of the band's 14.5
     points, the course (y 480 down) holds 6.3, the plates' strip (y 384 to 432) 3.0, and the figures 0.4.
2. **The discard pile's new drawer never shows a card** (worst 1; brief: "a part not built yet is absent, never a dead
   control").
   - Round 6 made the draw and discard piles open drawers of their cards. But the draw takes two more than the course's
     blocks, which is always more than the draw pile holds. So the discard pile is shuffled back in at every turn's
     draw, and it is empty whenever a player can press it.
   - Over 16 planned runs (seeds 1 to 5, 17, 19 and 39, Regular and Hard), the discard pile held 0 cards in all 2,082
     fight states where the player acts (`ls7/plans/trace-*.jsonl`).
   - Its frame, `fell-discard`, is commented in `games/delve/client/facts.tsx:290` as "the pile's cards in it". It shows
     "No cards are in the discard pile." at all five sizes (`ls7/shots/fell-discard@*.png`). So do three turns of Act
     Three at all five sizes (`ls7/states/k187`, `k220`, `k221`, `*-discard-pile-open.png`).
   - Both runs I played are among those 16, so its count read 0 at every turn I played. Its tooltip still says "Press
     it to see its cards."
   - The client test "the draw and discard piles" (`client/test/rendered.test.tsx:1567`) moves a hand card into the
     discard pile by hand, a state that play never reaches.
   - **To see it:** in any fight, on any turn, press the discard pile.
   - **The test it wants:** a fight taken by legal actions to a turn after its first Work, then the discard pile's
     drawer, shows what the player is told it shows; or the pile is not offered as a control.
3. **The warning that a boss starts at once is drawn in the reward page's smallest type, away from the forge it is
   about** (worst 1; first-timer F2 of round 6).
   - "The Great Tor starts as soon as you take a card or skip. Use the forge before that." stands between "You won the
     fight." and "Take a card for your deck.", in the `small` class (`games/delve/client/views.tsx:363`).
   - It is the page's smallest text: 11.2 px at 1280x720, 12 px at 1024 and 1440, beside a 24 px heading. It reads as
     a footnote, like "You get back 16 health." above it. The forge it names sits below SKIP, two blocks lower
     (`ls7/states/k69/k69-1280x720.png`, `k69-1024x768.png`; before Act Three, `ls7/states/k183/`).
   - **To see it:** seed 1 Regular, win the fight before the Great Tor with ore in hand; the reward page.
4. **By keyboard, a fight can be Worked but no card can be laid** (worst 1; every control, every state).
   - Tab walks 22 stops on the fight page at 1024 and at 2560: the bar, Wren, every foe's plate and each status chip,
     the told arrival, the seam's face, "Work, laying no card" and the three piles. Every stop has a focus mark and lies
     inside the window (`ls7/focus/fight-1024x768.json`, `fight-2560x1440.json`).
   - No hand card and no block of the course takes focus, and no key lays a card. The fight's only key is W for Work
     (`fightKeys`, `games/delve/client/fight.tsx:677`), and a hand card's tooltip is built `focusable: false`.
   - So the one fight action a keyboard reaches is a Work with nothing laid, which cannot be undone. The shell draws
     number keycaps for cards and slots once the keyboard is used (`packages/shell/src/app/input.ts`); delve gives its
     cards none.
   - The reward page by keyboard reaches every card, Skip and each raise (`ls7/focus/reward-*.json`).
   - **To see it:** open a fight and press Tab until it wraps.
5. **A build stamp cannot tell the composed screens' tree** (worst 1; ask `T7-screens-build`).
   - The bundle carries the commit (`VITE_YARD_COMMIT`). Built from the same tree, the lane's build and mine differ only
     in that stamp and the chunk names that follow from it (`index.html` 02520feb5896 against bcf92f602cb1). The screens
     were made at build 051d153853ca, before round 6's checkpoint commit.
   - So a check that compares `screens.json`'s build with the tree's build would refuse every screen made before a
     commit, though here they are of the tree (see round 6's finding 4 below). The ask should compare pictures, or
     the build without its stamp.

## Round 6's screen findings on this build

| Round 6 finding | Now | Evidence |
|---|---|---|
| 1. A tooltip opens by itself when a fight opens | Still there; waits on `T7-tip-on-open` | 4 of 14 fight starts at 1440, 5 of 12 at 2560. Twice it is WORK's own tooltip, with WORK drawn in its hover ring, at Maren's opening among them (`ls7/play/1440-seed1/148-fight12-w37.png`). Act Three's opening: BLOCK 6's 50 words over a Household's plate (`166-fight13-w43.png`) |
| 2. Walked foes show no numbers just after rest | Still there; waits on `T7-rest-walk` | 14 of 51 Works at 1440, 11 of 47 at 2560 (`ls7/tools/rest.py`). The last wolf stands bare at rest (`ls7/play/1440-seed1/032-fight1-w5-rest.png`) |
| 3. A two-block laid card has the smallest words | Still there; waits on `T7-wide-card-words` | `hall-8-row` at every size and at 1728x923 |
| 4. `art.screens` measured screens of another tree | Fixed | The 20 committed screens equal this tree's frames to 0 to 421 px each (antialiasing and idle phase) |
| 5. With Names on, the unread stamp prints no name | Still there; waits on `T7-unread-name` | `ls7/names/hall-8-row@*.png` |

## What holds

- **Every page draws at every size**, and at the owner's 1728x923: 260 and 52 photographs, every state above and both
  runs show no page error. At 1728x923 the game stands in a 1476 px wide frame with 126 px bars, as it does at 1920 and
  2560; nothing there differs from the grid.
- **The composed screens are of this tree.** All 20 equal this tree's `fell-row`, `salt-row`, `hall-row` and `hall-8`
  frames to within 0 to 421 px, from antialiasing and the idle's phase.
- **Round 6's new parts at every size:** the draw pile's drawer lists its cards and closes on Escape; the third pile's
  tooltip ("Out of the fight") sits inside the window; the "Just in" chip names itself with Names on; the heal line and
  the next fight's line fit the reward page at every size.
- **A double-click on a dig cell is safe.** At 1440, 1920 and 2560 one dig cell of seed 1's run page lies on the fight
  page's WORK (the Woken Bear's). Two presses 180 ms apart there: the second lands on WORK while the fight opens, and
  the page drops it (one step taken, not two). A Work cannot be undone, so this matters.
- **Wren's falling mark** (round 6) draws inside her plate at every size: at Maren's first turn on Hard, with 13
  health against a 2x14 hit, it reads "→13 ⟋28" (`ls7/states/h181/`, `ls7/crops/falls-tag-1024-1280-2560.png`).
- **Alive (LN39 (4)):** one Work photographed every 40 to 60 ms at 1024 and 1440, at Light and at Lively: no figure
  passes an edge in 1,496 figure boxes, and no dark double follows a walk (`ls7/blow/`,
  `ls7/crops/blow-1024-lively-sheet.png`).
- **Names on:** across 8 frames at 5 sizes, no name leaves the window, lies over another or runs past a plate.
- **Every control works by mouse:** a card dragged to a block, Work, Skip, a reward card, the forge's raise, the dig
  cells, the draw and discard drawers, the settings drawer and its NAMES switch, NEW RUN, the difficulty, START, the
  intro's CONTINUE and the ending's button.
- **Tooltips:** at 1440, 86 targets on the first fight, 51 on the reward and 39 on the run page, every one with a
  tooltip inside the window. At 2560, 87, 52 and 39, the same.

## Open

I fix nothing, so everything I found is open, worst first.

1. The band is out on 15 of 20 screens, from the laid course (finding 1, worst 2). The band round's work.
2. A tooltip opens by itself when a fight opens (round 6's finding 1, worst 2). Waits on `T7-tip-on-open`.
3. The discard pile's drawer never shows a card (finding 2, worst 1).
4. The boss warning on the reward is in the smallest type (finding 3, worst 1).
5. By keyboard a fight can be Worked but no card laid (finding 4, worst 1).
6. Walked foes show no numbers just after rest (round 6's finding 2, worst 1). Waits on `T7-rest-walk`.
7. A two-block laid card has the smallest words (round 6's finding 3, worst 1). Waits on `T7-wide-card-words`.
8. With Names on, the unread stamp prints no name (worst 1). Waits on `T7-unread-name`.
9. A build stamp cannot tell the screens' tree (finding 5, worst 1). Belongs in `T7-screens-build`.

## Left

- **Routed to the harness**, as open asks I did not test again: `T7-names-card-size` (card glyph names still small
  with Names on), `T7-knock-edge`, `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut` and
  `T7-cold-read-seat`.
- **Routed to the gameplay lane:** `T7-variant-titles`, `T7-prop-on-fell`, `T7-lamp-words`, `T7-spike-words`,
  `T7-sleep-words`, `T7-dig-words`, `T7-lamp-place`, `T7-forge-one-piece`; the one-line ending (LN40).
- **Routed to other stages:** the cold read examined 0 (the voice page is A4's, LN41); the owner's four runs are A2's
  and A3's to read (LN42).
- **Not reached by play:** Stowe's fight; no planned seed reaches him.
- **LN39 (2):** delve's own `useGlide` (`games/delve/client/fight.tsx:325`) is still there, by round 6's decision. I saw
  no harm from it.
- **Not checked by me:** the wording of lines and whether the turn is fun (the other lookers' lenses).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built, ran the loops and played on a copy of the lane in the scratchpad | Run them in the lane | A build empties the dist under any other looker's server | Lookers run the loops in the lane |
| I played at 1440x900 and 2560x1440 | Round 6's 1024 and 1920 again | No round had played these two by mouse | Play at 1024 or 1920 |
| I photographed every frame at 1728x923 | Keep to the grid | LN42: the owner plays at that window | None: it adds a size and removes none |
| Both runs play the sim's expert's choices, each made by its mouse gesture | Play by hand | Only the expert's seed 1 reaches Act Three on Regular | Play by hand |
| Finding 1 is worst 2 | Worst 1 | It is the check this band round exists for, and its cause is the course, not the art | Rate it 1 |
| Finding 2 is a defect | A harmless empty drawer | Round 6 built it to show cards, and it never can | Drop the finding |
| Finding 4 is a defect | The slice is played by mouse, and a lay has its click and its drag | The only fight action a keyboard reaches is an empty Work, which cannot be undone; the shell has card keycaps | Drop the finding |
| I filed no ask | File them with `pnpm yard ask` | The brief gives me only my report and notes to write. The fixer files asks | Lookers file asks |
| I ran my browser jobs one at a time | Run them in parallel | `slots.browsers` is 1 | None |

## Late notes

I read LN1 to LN41 at the start. LN42 and LN43 were added while I worked, and I read each. My last read, before
finishing, found 43 rows.

- **Taken:**
  - LN4: the block world is on screen at every size: the course of blocks, walls stacked in blocks, the dig grid.
  - LN7: every figure in the 312 photographs and both runs is one organic silhouette, and none is built from boxes.
    Names are the other lenses'.
  - LN9: the 20 composed screens hold 0.00 to 0.09% red plus orange and 0.05 to 0.23% near-black, led by blue.
  - LN12: the title page shows the title and the hook at every size and at 1728x923.
  - LN25: the client keeps `marks` and `opening` (`games/delve/client/engine.tsx:277`, `:280`), and my runs' logs
    replay (Recorded, above).
  - LN31: each card shows its width on its face; a hit that batters walls says so on the intent; cards are laid by
    gesture and then one Work; no first-game word showed on any page I photographed.
  - LN33: the intro draws over a new run at every size, and `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: I read every page for words cut, covered or shown unasked. Round 6's finding 1 is words shown unasked, and
    finding 3 is a needed line drawn as a footnote. The wording itself is the other lookers' lens.
  - LN37: items 1 to 3 hold (`screen.truth` reads the figures, `words.block`, the shell's stamp) and item 5 (the hand of
    ten passes `screen.hand-veiled`); item 4 holds (the loop runs the client's tests). Item 6 is replaced by LN39 (3).
  - LN39: (1) the client's tests are green in `pnpm gfx`, and `start.spec` passes with motion off; (2) `useGlide` is
    still there, with no harm seen (in Left); (3) the gate ran on records of this tree; (4) I photographed a blow frame by
    frame and the hand at 1024 and 1440, and the band was measured on screens of this tree.
  - LN42: I photographed every frame at the owner's 1728x923, which is outside the grid. Reading his runs for tuning is
    A2's and A3's.
- **Not mine:** LN43 is placed at A2: the Undo button's going unused is no defect, so I report none about it, and how
  much of each fight is hidden is A2's and A3's to judge. Every other row is placed at another stage (T0 to T6, T8,
  A1 to A4, G3) or concerns the mechanic, the story, the run layer, the first game, the voice page (LN41) or how the
  run is built. LN5 is about the first game; delve's own figures are checked under the brief's "Alive".

## What was done, and what is open

Done: both loops and the gate on one build, every frame photographed at five sizes and at the owner's window, two runs
played by mouse at 1440x900 and 2560x1440, the states no frame holds checked at every size, the composed screens
compared with this tree, and the band traced to where its edges lie. Open: the nine items above.
