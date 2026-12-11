# T7 r9 p1: looker, first-timer

Stage T7 (the slice) of `delve` (*The King Below*), round 9. Lens: a first-time player who has read nothing: what is
unclear, what is hidden. I fixed nothing. Paths are from the graphics lane's `yard/` folder (`yard-trunk-lanes/words`).
`sc/` is my scratch folder, `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T7/r9/p1/looker-first-timer/`.
Pictures are in `sc/shots/`.

**In one line.** The fight reads well and is not dull: the forecast shows what the row's order does before Work, and the
new voxel figures idle, strike and react. The run page between fights is where a newcomer gets lost. It shows only the
next row, its ways do not start under Wren, and the harder way pays nothing the screen shows.

## What I played

The build the gate built, `packages/shell/dist/delve` (`3bf9d80f-dirty`, contentHash `d1c80c2bc3c5dfcc`). I played a copy
in `sc/build`, served by `node tools/play-server/serve.ts --dir sc/build --game delve --logs sc/logs`. One headless
Chromium was driven by mouse: drags, presses to lift, hovers on every chip I met, the piles' drawer, Undo and the menu.

- **Hard, 1440x900.** Title, the three-screen intro, then six fights won: Wolves at the Door (7 Works), Walking Rocks, The
  Ice Cave (harder), Bear in the Hill, Three Wolves, and The Great Tor. Then Act 2's title card into Out of the Lake. I
  took Cairn, Read the Grain, Drive Home, Light the Room, Hone and Temper, and forged five cards.
- **Regular, 1024x768, Names on, motion off.** One loss by empty Works, which shows the ending. A resize sweep with a card
  held through 1280, 1920, 800, 2560, 1440 and 1024. A Work with motion off.
- **Hard and Regular, 1024x768, Names on.** Refused lays, Undo, the draw pile's drawer, one Hard loss, and a Regular fight
  won to the run page.
- **Recorded.** All 5 runs replay through delve's engine to their end rows: 128, 14, 10, 7 and 23 acts. The two open runs
  also replay to the browser's saved state (`594bd3c4624e3c3b`, `3b74ccc14907ee2f`). The tool is `sc/tools/replay.ts`.

## Findings

Worst runs from 1 to 4, higher is worse. Each finding says where it shows and how to see it again.

### F1. The run page shows only the next row, so no route can be planned (worst 3)

- **Where.** Every run page, at both sizes (`a25-after-take.png`, `b11-run2.png`, `c12-run3.png`, `d09-run4.png`,
  `n01-run-1024.png`).
  - Below the row of ways, every row is plain rock until the boss's cell at the bottom.
  - A newcomer cannot see where the harder fight or the next fights lie until he reaches their row. The Ice Cave appeared
    with no warning in row 3 on Hard and in row 2 on Regular.
- **Rule.** Ledger `LN22`, the owner's golden rule: the paths and the kind of every stop ahead are visible before
  choosing.
- **Why the gate passes.** `screen.map-shows-ahead` reads 0 because delve declares no map. It passes without reading the
  page.
- **Where to fix.** The content's `map` (`MapRules`, core `content.ts`), which is the gameplay lane's run layer (A1, LN28).
  Then the client draws it with `RunMap` or the `data-stop`, `data-stop-kind` and `data-path` attributes.
- **Regression test.** On Act 1's day 2 run page, the rows below the open ways carry `data-stop-kind` for every stop
  ahead, so `screen.map-shows-ahead` examines more than 0.

### F2. The ways on do not start under Wren (worst 2)

- **Where.** Hard, Act 1, after The Ice Cave and Bear in the Hill (`d09-run4.png`).
  - Wren stands in column 5, the cell she dug.
  - The open ways are columns 3 and 4, and the cell straight below her is "Solid rock".
  - Column 3 touches nothing she has dug. The page reads as a map with a jump in it, not a tunnel going down.
- **Rule.** `B5.27-run-page`: a glance says where the player is and which ways are open from there.
- **Cause.** `client/grid.tsx` `cellsOf` centres the ways in the grid (`start = Math.floor((width - ways.length) / 2)`)
  whatever column was dug last.
- **Also seen.** Under the Floor and Three Wolves stand in every row, from row 2 to row 5, until they "go cold". A
  newcomer reads them as stops that follow him down. The run layer is still the first game's board of leads drawn as rows
  (A1, LN28).
- **Regression test.** After the right-hand way is dug, the next row's ways sit in Wren's column and the columns beside
  it.

### F3. The harder way pays nothing the screen shows (worst 2)

- **Where.** Hard, The Ice Cave (`b12-harder-hover.png`, `c10-reward3.png`).
  - The cell says "Harder" and its hover says "A harder fight. The Thaw."
  - After the win, the page held the same 12 health back and one card from three, as Bear in the Hill's did.
  - Its only extra was "+30 gold" against "+15", and only the screen reader's line says that. No screen shows gold, and
    gold buys nothing.
- **Rule.** `B5.24-harder-shown` and LN45 (3). `screen.harder-way` fails on it.
- **Waits on.** Ask **T7-elite-pay** (open, gameplay, A4).

### F4. Drive Home's face reads weaker than the card is (worst 2)

- **Where.** On the reward and in the hand (`c11-drive-face.png`; at 1024 with Names on, "Hit 5× Cairn").
  - The face says "5×" and a Cairn, which reads as 5 for each Cairn: 5, 10, 15.
  - The words say 10 with one Cairn, 20 with two, 35 with three and 55 with four. At bluesilver the face says "8×", and
    the words say 16, 32, 56 and 88.
  - Light the Room's face uses the same "5×" and mark for a straight 5, 10, 15 (`d08-reward-zoom.png`). The same sign
    means two different curves.
- **Why it matters.** It is the card LN44 and LN70 are about. A newcomer judges it from its face and undervalues it.
- **Where to fix.** The face's glyph line for `hitStanding` (`client/table.tsx` `opLine`).
- **Regression test.** Drive Home's face, drawn with zero to three Cairns standing, shows the number its words give for
  that count, and never a "5×" that one Cairn does not give.

### F5. The long cards are paragraphs (worst 2)

- **Where.** The hover on reward cards after the Great Tor (`f09-end-1.png`):
  - Raise the Fold: 140 words.
  - Temper: 112 words.
  - Light the Room: 75 words.
  - A newcomer must judge these in one look, and they are full of rules: "If two of these stand, only the larger counts,
    and the other is a plain wall that makes no noise".
- **Rule.** WORDS.md and `B5.21-words`: far fewer words, the picture first.
- **Lanes.** The ask on this, T7-spike-words, closed when these cards were 50 to 60 words. They have about doubled since.
  The words are the gameplay lane's (`mechanics/course/words.ts`).
- **Regression test.** A test that holds every offered card's words to a budget. No budget for card words exists in
  `harness/targets.ts`, so the budget is the harness's to set.

### F6. Nothing on screen says the act ended, or that 21 health came back (worst 1)

- **Where.** After the Great Tor (`f09-end-1.png`, `g00-sheet.png`).
  - The page is the plain "You won the fight." with "You get back 12 health." Then Act 2's title card appears over the
    next fight.
  - Health went from 41 to 62 between the two, and only the screen reader's line says "You heal 21, to 62."
- **Rule.** LN47: each act's end gets a picture. That is G1's work. The heal is this stage's words.
- **Where to fix.** `nextWords` in `client/views.tsx`. The last fight's reward can say that the act ends and what it gives
  back.

### F7. The intro never says what Wren is doing (worst 1)

- **Where.** Intro screens 1 to 3 (`a02-intro1.png`, `a03-intro2.png`, `a04-intro3.png`).
  - They say who she is and that the king's things come for her door. They end on the King's "You're building on my
    roof."
  - Only the title page's line says "so you dig down to him". The first run page then says "Choose where to dig." with
    nothing to tie the digging to the king.
- **Rule.** `B5.24-intro-pictured`: who he is and what he is doing, before the first fight.
- **Smaller points.** "His things" (on the title, in the intro and in the ending) is vague: wolves, a stone and a bear
  could be named once. The third screen's "the hole at the top of the hill" is not drawn in screens 1 and 2.

### F8. A light laid after the front foe falls silences nothing (worst 1)

- **Where.** Hard, Walking Rocks, turn 4 (`b07-stone-t4-laid.png`).
  - I laid the Mattock on block 2 to fell the stone and the Lampstone on block 4 to silence the wolf in the dark.
  - The wolf was the front foe by the time the light fired. It lost nothing and bit Wren for 8.
  - The forecast was honest: there was no lost-move mark, and Wren's tag warned of the dark. But the card says the night
    thing loses its next move.
  - The night chip ends "The light on your course won't do that." A newcomer cannot tell "the light on your course" from
    "a light you set down".
- **Waits on.** Ask **T7-lamp-words** (open, gameplay), seen again.

### F9. With Names on, the run page's stops have no names (worst 1)

- **Where.** 1024x768, Names on (`n01-run-1024.png`).
  - The three ways are small pictures: a digger, a wolf and a crystal beast. Only the harder one carries a word,
    "Harder".
  - Setting Names says "Writes each symbol's name under it."
  - Round 7's F6 is half fixed: the pictures now differ.
- **Where to fix.** The open cell in `client/grid.tsx`.

## Round 7's findings, checked

- **Held.**
  - F1: with a foe in the dark, Wren's tag says "You can't see what the one in the dark will do, and it can hit you."
  - F3: the ore dug shows on the bar as "0 +3".
  - F4: Brace's words say what Guard does and when it goes.
  - F5: a forge offer says "It costs 3 bluesilver ore."
  - F7, for the boss: "ACT ONE'S LAST FIGHT / THE GREAT TOR".
  - F8: "Act two starts as soon as you take a card or skip."
- **Not met.** The Pail (F2) never came up.

## What works for a first-timer

- **The order shows before Work.**
  - "Fires at tier 2" and "Digs 3 ore" on laid cards, and "→0" on a foe.
  - "A foe snaps back at you as the course fires" on Wren when a hit comes before a wall.
  - A Chisel with nothing to its right shows a "changes nothing" chip.
  - The rime chip says which blocks freeze. On the Ice Cave I swapped my wall for a Brace so a block stayed free next
    turn.
- **Refused lays say why.** "Rubble is never laid", and "Mattock is already on block 3". A Mattock dropped on the last
  block lays itself one block left.
- **It is not dull.** On the Ice Cave's first turn, Cairn, then Read the Grain, then a Pick at tier 4 hit the Thaw for 24.
  Light the Room beside the course then grew each Work, until the Tor's last intent read "Comes to nothing."
- **Motion.** The voxel figures idle, step in, recoil and show their numbers. With motion off they change pose in place.
- **Resizing.** Resizing with a card held never scrolled, popped or opened a tooltip by itself.
- **Undo and the drawer.** Undo takes back a lay. The draw pile opens a drawer of its cards.

## Left

- Seen again, each on an ask or a lane, with nothing new:
  - The screen reader's line still says "Act 1, day 2. New lead: ... open until day 5.", "goes cold and is gone", "HP"
    and gold no screen shows. These are the chassis's and A1's (LN28, LN35, LN40).
  - The ending is one line on a flat page: "You fall, and his things go on to your door." (`k00-end.png`, A1, LN40).
  - The cold read reads no line (T7-cold-read-seat-2), so no reader has judged the intro, the ending or F5's words.
- Stand-ins (G1, LN22, LN47):
  - The Risen Stone, the Woken Bear and the Lake Eels are flat pictures beside the voxel figures.
  - The title page has no picture.
  - No act ends on a picture.
- Not reached: a won run, Act 2's run page, Act 3, a pending choice, Burst the Vein and the Pail.
- I filed no asks: my brief lets me write only this report and my notes. F1, F2, F5 and F6 name their lanes above.
- I did not run the gate or the loops, which are the fixer's and the integrator's.
- My browser and play server are closed. The lane's tree is as the fixer left it.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a copy of the gate's build in my scratch folder | Serve `packages/shell/dist/delve` in the lane | The copy names the same contentHash as the gate's build, and no other seat can rebuild it under me | Replay my logs in `sc/logs` against the lane's build |
| I graded F1 worst 3 | Leave it to A1 as "left", as the fixer did | The owner's golden rule is one of this stage's rows, and its gate reads 0 on every page I saw | Move it to left |
| I dropped a draft finding on the Tor's battering hit | Report that the wall broke when no forecast said so | The intent has a "Batters walls" chip with words ("The hit strikes walls twice as hard"), and the wall's forecast counts only the course, by design | Reopen it as a forecast ask |
| I ran one headless Chromium while other lookers may run theirs | Wait for a browser slot | `slots.browsers` has no lock (ask T7-browser-slot is open) | Give lookers' browser work a lock |

## Late notes

I read LN1 to LN114 at the start, at each append to my notes and before finishing. No row came while I worked.

## What was done, and what is open

**Done.** I played the slice by mouse at 1440x900 and 1024x768, on Hard and Regular, with Names on and motion off:
Act 1 whole to Act 2's first fight, a resize sweep with a card held, two losses and the ending. All five recorded runs
replay.

**Open.** F1 to F9 above, for the fixer and the lanes they name.
