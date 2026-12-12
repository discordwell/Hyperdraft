# G2 r1 p1: looker-screen

Lens: the screen at every size of the size grid, every control and every state shown. I looked at the graphics lane of
delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`) at `b63498bef` plus the p0 fixer's uncommitted changes, on the
build `packages/shell/dist/delve` stamped `b63498be-dirty` (built 15:21Z after the last edit). I copied the build to my
scratch folder and served the copy. I changed no code. Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p1/looker-screen/`
(tools, photos in `out/`, logs). Notes: `run/notes/G2-r1p1-looker-screen.md`.

## What I ran

| What | Result |
|---|---|
| All 97 frames at the 5 grid sizes and 1728 by 923, read with the harness's walker (`collectFacts`, `pageProblems`) and photographed (`frames.ts`) | 582 pages. No page error, no page scroll, no control off the window or clipped, every pressable control anchors a tooltip. Card words past their box: 1.33 px at most (2560). |
| The 60 fight frames with Names on, at the same 6 sizes (`--addtag names:on`) | 360 pages. Words past a face's box: 0.67 px at most at 1024 by 768 and 1280 by 720, 1.33 px at 2560. `beside` reads 31 words at rest. |
| By eye: every frame as a sheet of its 6 sizes, every fight frame on a grid at 1024 by 768 and 1280 by 720, and crops at full size where a sheet looked wrong | Findings 1 to 4, 7 and 8 |
| A Regular run (dev seed 1000004) at 1024 by 768, and a Hard run (dev seed 1000011) at 1280 by 720, each from the title to the ending, every action made by its gesture with the mouse (`play.ts`; the expert's keys from `plan.ts`) | 323 and 178 actions, none refused, no page error, no scroll. Act 2 reached on Regular. 293 controls hovered outside drawers; each opened a tooltip inside the window. |
| L143 in those runs: with cards laid, the deck drawer, settings and a peek opened and closed, 4 times | The state and every card's place unchanged each time |
| A window resize through 7 sizes in a fight with cards laid, in both runs | The state, the figures and the hand unchanged; no scroll |
| A resize through 18 sizes over 16 states the resize sweep does not record: a peek open (hand, reward, deck, forge), the deck, discard and settings drawers, the intro, a row scene, the act seam, the run page, trader, rest, ending (`resize.ts`) | No blank, no error, no scroll, nothing vanished. A peek hops sides (finding 6). |
| The act seam played by gesture and photographed at 80, 400, 1200 and 3000 ms on each of its 6 panels (`seam.ts`) | Each panel fades in over 220 ms and is opaque by 400 ms. See "Withdrawn". |
| The fight played with the deck drawer open (`drawer.ts`) | Finding 5 |

The gate's verdicts at this build (`scratch/checks/delve/verdicts/G2.json`): 20 of 21 pass, `screen.clipping` fails on the
three 1.33 px faces at 2560 that LN168 leaves to the trunk's merge. I did not run the gate again.

## Findings for a fixer

1. **The harder way's pay chip sits on the stop below it (worst 2).** At 1024 by 768 and 1280 by 720, the "Harder"
   label and its "+3" chip of a harder fight in the middle column hang under its stop, and the chip runs 3.8 and 3.6 px
   into the top of the next stop down. On the live run page that stop is the rest, so the heart reads as the stop that
   pays 3 ore. From 1440 by 900 up the gap is 12 px or more.
   - See it: frame `run` at 1024 by 768 (row 2's harder fight over row 3's fight); the live run page in both runs,
     `out/play-reg1024/037-run-a85.jpg` and `out/play-hard1280/037-run-a96.jpg` (the harder fight over the rest);
     crops `out/crop-harder.jpg`.
   - Rows: B5.24-harder-shown, LN22 (ledger), LN46.
2. **The trader's removal rows look like her stock (worst 2).** The three cards for sale and the deck's cards to take out
   are the same card faces over the same coin price (75 under each), in one block under one heading. Only the heading
   sentence and each card's tooltip ("Take it out of your deck for 75 gold") say which row buys and which removes. One
   click on a lower card spends 75 gold and takes the card out, with no step between.
   - See it: frame `trader` at every size; live, `out/play-reg1024/029-service-a26.jpg`.
   - Rows: L74 (read by eye), the screen list's Merchant line, the stage's "a scarce action can be opened, read and left".
3. **A reward card's peek stands in the reward row as a fourth card (worst 1).** Right-clicking a reward card draws its
   raised face at the card's size, at the card's height, one place to its left in the row. The row then reads "Read the
   Grain, Read the Grain, Cairn, Chisel". The tiny mark between them is the only sign. The p0 fixer mended this class for
   the hand ("never in the row beside the hand"); the reward page still does it.
   - See it: frame `reward-peek` at all 6 sizes; crop `out/crop-rpeek-2560.jpg`. Facts: the peek at x 98 to 250 and
     the cards from x 266 at 1024 by 768, all at y 252.
4. **A speaker's line stands over the speaker's own feet (worst 1).** The Mason's line and the King's line are drawn
   across the lower legs of their figures at every size. Their boxes are 521 and 571 px wide at 1024 by 768. The dress
   check reads intents, statuses, plates, cards and controls, and no figure, so it passes. The Tor's shorter line just
   clears the Tor.
   - See it: `salt-mason` and `encounter-delve_fight_14`, `encounter-delve_fight_20`; crops `out/crop-mason-*.jpg`,
     `out/crop-king.jpg`.
   - Row: L61-dress ("never makes the fight harder to read").
5. **The fight stays live under the deck drawer (worst 1).** With the deck drawer open, a hand card dragged onto a block
   is laid, and a press on WORK plays the turn. The turn plays under the drawer, which covers the second foe's plate, the
   arrival, the piles and Undo. During that turn's replay the drawer's own grid drew the Mattock as a blank space, which
   came back once the page was still. The shell's `App.tsx` makes the page inert under a panel and the intro but not
   under a drawer, while `screen.tip-every-control` describes a control under a drawer as inert. The fix is the shell's,
   so a fixer files an ask to harness (`packages/shell/src/app/App.tsx`, `DrawerLayer`).
   - See it: `drawer.ts`; `out/drawer-work.jpg` (the Mattock's place blank 0.7 s after WORK), `out/drawer-still.jpg`.
6. **An open peek hops sides when the window is resized (worst 1).** The p0 fixer's `peekAt` picks a clear place each
   layout, so the peek jumps between windows 32 px apart:
   - `fight-peek`: up and left of its card at 1280 by 720 (2.1 card widths left), straight above it at 1312 by 738;
   - `forge-peek`: 3.8 card heights above its tile at 1120 by 810, beside it at 1152 by 824.
   The resize sweep records 8 page kinds at rest and no open peek, so no check reads this.
   - See it: `out/peekside.log` (`peekside.ts`). Row: B5.13-resize.
7. **The rest says +21 twice (worst 1).** On the rest page the bar draws "♥ +21" beside health and the bunk's chip under it
   draws "+21". Both tooltips say the same thing ("You rested and got back 21 health", "You slept in the bunk at home and
   got back 21 health").
   - See it: frame `rest` at every size. Row: L60.
8. **The won ending's frame is a state no run reaches (worst 1).** `ending-won` draws a won run with "You got 0 rows down
   its map", 0 keepers, and the bar at 3·0. A won run has beaten the King on the act's last row, so a winner would read
   7 rows down. The gate checks this frame's page, and no frame holds the summary a winner sees.
   - See it: frame `ending-won`; its facts' labels.
9. **With Names on, a fight of three lit foes passes the fight's word budget (worst 1).** `beside` with Names on reads 31
   words at rest, over the 30 of `screen.words-at-rest-fight`. The words are the foes' status names and the plates'
   forecasts, each repeated per foe. The gate holds Names-on frames to the budget (`names-faces` reads 24), and no
   Names-on frame of a fight with three lit foes is recorded.
   - See it: `out/names.jsonl`, `beside` at all 6 sizes.

## What holds

- **LN168 at this build.** Names on, at 1024 by 768 and 1280 by 720, over all 60 fight frames (`names-faces` among them):
  no face stands past its box by more than 0.67 px (Raise the Fold, `names-faces`). The trunk's build had Sledge at
  55 px and Raise the Fold at 37 px. Nothing is left to mend at the face. The 0.83 to 1.33 px at 1440 and up belong to
  the trunk's fit, which this lane holds at the stage's end.
- **LN121.** On `reward-peek` at 2560 the tier-2 raised face wears the bluesilver frame and the tier-1 cards wear stone.
- **LN158.** Every control on every frame anchors a tooltip, and so does every control I hovered in play. The plates'
  tooltips carry their lines (a foe's hover names its moves and their order).
- **L143.** Opening the deck drawer, settings or a peek moved no laid card (4 times, 2 sizes).
- **Map.** Each run page I saw draws the way taken, the three ways open and the ways shut (faded, dashed), with each
  stop's kind ahead. Finding 1 is the one fault there.
- **Alive.** In the replay photos, Wren steps in, the struck foe reacts, an arrival walks in without its plate until
  it stands, and the hand leaves after the Work.

## Withdrawn

- **The act seam panels looked see-through.** In the play photos, act 2's opening panels let the fight show through, with
  the hand over their lines and Undo over CONTINUE. The seam probe shows a 220 ms fade-in: opacity 0.55 at 80 ms and 1
  at 400 ms. My photo was taken inside the fade, because `__yard.idle()` is already true during it. This is not a defect
  of the page.
- **The 46 and 48 words read on Marl's scenes.** The walker counted the run page's words under an opaque panel.

## Open

These are known, and each waits on a filed ask:

- `screen.clipping` fails at 2560 by 1440 on three faces 1.33 px past their box, until the stage's end merges the trunk's
  fit (G2-fit-subpixel, closed on the trunk).
- The "This run" drawer shows one line, the depth the bar already shows (G2-run-counts, G2-dug-count).
- The run page's key of stop kinds is drawn, and its order changes from page to page: "Fight, Trader, Bench…", then
  "Trader, Hard fight, Fight…" (G2-map-key).
- A harder fight's keepsakes have no way to leave them (`reward-keepsake`, `boss-keepsakes`: G2-keepsake-leave).

## Left

- The pictures of row scenes and of act 2's opening are one stand-in (a lamp and a green block with a door) whatever the
  lines say. They belong to the art stages (LN22, LN47).
- In acts 2 and 3 the run page's upper rows stand on a flat band. The base already had this, and the stand-in waits on
  the art run.
- I did not play act 3 by gesture: no expert run on dev seeds reaches it. Act 3 was read on its 13 fight frames and its two run pages, at 6 sizes.

## Decisions

1. **I played two runs, at 1024 by 768 and 1280 by 720.**
   - Not chosen: 2560 by 1440 for the second run.
   - Why: the two smallest sizes are where the layout is tightest. The 2560 pages are drawn from the same design box
     and were read on every frame.
   - Overrule: `node play.ts plans-hard.json 1000011 2560x1440 big` in my scratch folder.
2. **Finding 5 goes to the fixer as an ask to file, not one I filed.**
   - Why: the brief has me write only my report and notes. The fault is in the shell, so the fixer files it to harness.
   - Overrule: file `G2-drawer-inert` to harness from this report.
3. **Findings 1 and 2 are worst 2.**
   - Why: each makes a player misread a choice they cannot take back: what a harder way pays, and whether a press buys a
     card or removes one. The others misdraw something the player opened or sees once.
   - Overrule: lower them in the result.

## Done, and open

**Done:** every frame at the 6 sizes, with Names on and off; two whole runs by mouse at the two smallest sizes; the
drawers, peeks, scenes and seam opened, resized and played under. There are nine findings above, two of them worst 2.

**Open:** the four items under "Open", each on its ask.
