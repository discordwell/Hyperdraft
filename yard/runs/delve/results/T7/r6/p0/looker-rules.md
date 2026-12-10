# T7 r6 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 6, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2 to 4), L74, L100, L140, B5.13-resize,
B5.21-words, B5.22-period-talk and the late notes placed at T7. I changed nothing. Paths are from the graphics lane's
`yard/` folder unless they start with `docs/`. `<scratch>` is this session's scratchpad folder; my screenshots are in
`<scratch>/lr6/shots/`.

**The build I played.** The lane at ef8e30b5a: round 5's checkpoint with the trunk (harness unit HH) merged in. The tree
is clean. I built that head into `<scratch>/lr6/dist` with `YARD_GAME=delve vite build` and served it with the play
server. The recorded run names the build `ef8e30b5`.

**In one line.** Round 5's fixes that I met again hold, and every Work matched its forecast. Two things on screen say
something the rules do not: a card's width glyph shows twice its blocks (finding 1), and a foe that has just come in
shows a move it will not make this turn (finding 2). Two smaller ones follow.

## What I did

- **Hard, by mouse, no hooks (recorded).** At 1440x900: the title, the intro, Wolves at the Fold (won on turn 3), The
  Stones Get Up (turn 2). Then I resized to 1024x768 and played on: The Ice Cave with Set a Prop (turn 2), Three Wolves
  with Struck Lode (turn 4), The Woken Bear (turn 2), The Great Tor (turn 4), the seam into Act 2, and Salt-Eels to its
  sixth turn. I forged Drive Home, Mattock, Pick, Drystone Wall, Chisel, Sledge and Pick, and took Sledge, Set a Prop,
  Struck Lode, Cairn, Drystone Wall and Light the Room.
- **Resize during a Work.** In Salt-Eels at 1024 I went 1024 → 1440 → 1280 → 1920 → 1024, with shots at 0, 120 and
  500 ms at each size (`74-rs-sheet.png`).
- **Frames under `?hooks=1`**, for what one run did not reach: `hall-row` and `hall-8-row` at 1024, `fell-face-wall`,
  and both endings.
- **The record.** `pnpm sim:runlog <scratch>/lr6/logs` read 1 run and 83 decisions, with 0 refused. The replay checks
  each step's state against its recorded hash (`packages/protocol/src/runlog/replay.ts` line 103).
- **The client's own checks at this head.** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.
  The client's vitest passes 238 of 238.
- **The gate at this head.** I read `verdicts/T7.json` (commit ef8e30b5aaca). I did not run the gate.

## Round 5's findings, checked again

| r5 | Now |
|---|---|
| 1. A winning row's rim and face said its noise wakes something | Fixed. The Fold turn 3 and Three Wolves turn 4: no rim chip; the told wolf reads "The course as laid ends the fight, so it never comes in." |
| 2. In the Salt the face promised a slate Pick a dig | Fixed on the face: "A Pick or a Mattock laid here digs ore instead of hitting, if it fires at bluesilver or higher." I had no slate Pick in the Salt, so I did not lay the too-soft case. |
| 3. Salt-Eels' third eel was never drawn | Fixed. It waits at the right from turn 1: "It comes in once every foe in the room has fallen." On turn 5: "This Work fells every foe in the room, so it comes in then." |
| 4. A shied night thing felled later was marked "won't" | Not met again. |
| 5. Every told arrival gave the act's noise as its reason | Fixed. The Woken Bear turn 2: only the carried wolf (20) says "The noise of your earlier fights in this act still carries here"; the wolf this fight woke (26) does not. |
| 6. A wall laid and fired twice showed no health | Not met again. |

## Findings, worst first

### 1. A card's width glyph shows twice its blocks (worst 2)

Rule 2.2: a card takes as many blocks as its width, and width is its only cost. LN31 (3): a card's width is seen on its
face.

How to see it: any hand, at either size (`05b-card-glyphs.png`). The width glyph draws two blocks under a span mark,
and a face repeats it once per block of width. So a Pick (width 1) shows two blocks, a Mattock (width 2) shows four,
and a Sledge (width 3) shows six. Set a Prop's "+1" is followed by two blocks. Only the tooltip says "Width 1".

Where: `games/delve/client/glyphs.tsx` line 83 (the `width` glyph is `block(2.5, …)` and `block(12.5, …)` under one
span), read by `table.tsx` `faceLine` line 885 (`g("width").repeat(width)`) and line 849 (`widen`).

The regression test: on every card's face, the blocks drawn by its width glyphs number its width.

### 2. A foe that has just come in shows a move it will not make this turn (worst 2)

Rule 2.10 (L117) and core rule 54 (the owner: new enemies "should not attack right away"): an arrival first acts in the
foes' turn after the turn it came in. Rule 2.3: what is shown is what happens.

How to see it: Hard, Salt-Eels, turn 4, at 1024 (`65b-salt-t4.png`). The told eel (65 health) has just come in. Its
intent reads "Lash: hits you 2 times for 8", and its tag reads "43 health left. The foes act after that." I laid no
wall. In the foes' turn it did nothing, and Wren stayed at 49 (`67c-salt-t5.png`). A player can spend a block on a wall
against a hit that never comes.

A second view of it: The Great Tor, turn 2, at 1024. A wolf came in unread, and I laid a Lampstone. Its tag read "It
loses its move, so it does nothing when the foes act." It did nothing that turn because it was just in. The shy took
its move on turn 3, which nothing on screen had said.

Where: `table.tsx` line 725 builds the plate's intent with `intentOf(e.intent, …)` and never reads `e.justIn`. The
tags come from `fight.tsx` line 106 and `course.tsx` lines 209 and 454. Core's observation says of `justIn` "The screen
says so beside it: it will not act this turn" (`packages/core/src/observe.ts` line 184). The text game says "just in,
does not act this turn; next turn: …" (`packages/protocol/src/text.ts` line 265).

The regression test: a foe just in. Its intent or a mark under it says it does not act this turn, and no tag says it
acts in the coming foes' turn.

### 3. The dig chip says "instead of hitting" when the card also hits (worst 1)

Rule 2.9: while the seam holds ore, the last block is its face; a card that cannot dig does as written.

How to see it: Hard, The Stones Get Up, turn 1, at 1440 (`17-stones-laid.png`). Lay a Drystone Wall, Swing Through and
a slate Mattock on blocks 3 and 4. The face's chip reads "Digs 4 ore. The card on the seam's face digs 4 of its 4
bluesilver ore this Work, instead of hitting." The stone's tag reads "→35". The log says "Mattock digs 4 ore from the
seam. Block 3: Mattock fires again at slate. Risen Stone 1 takes 12."

Where: `course.tsx` line 325 (`FaceMark`).

The regression test: a digging card fired twice, whose first fire empties the seam. The dig chip does not say it hits
nothing.

### 4. The forge raises two cards in one visit (worst 1; the gameplay lane's)

Synthesis 4.2: "Keld works one whole piece at a time." Section 4.3: the workbench, raised on the house, makes "Keld
work two pieces a visit". Without it, a visit is one piece.

How to see it: Hard, after Three Wolves, with 8 bluesilver ore. Forge Drystone Wall. The page then offers Sledge, Pick
and Chisel at 3 ore each, and Chisel is raised too.

Where: `games/delve/mechanics/course/forge.ts` `forgeMenu` offers a raise while ore lasts. This is the gameplay lane's
path: either the rule or the module changes. The house is A1's (LN28).

## What holds

- **The first minute.** The title and the hook come from `game.json`. The intro (`client/intro.ts`, LN33) says who
  Wren is and what she is doing, and names Aldous Stowe. Regular and Hard are both offered, each with a tooltip. The
  play server opens straight into the game.
- **The turn by its own gestures.** Cards are laid by drag, several to a turn, then one Work by the button or the W
  key. A two-wide card dropped on the last block takes the last two. The gesture table (`client/gestures.tsx`) names a
  control for lay, lift, Work and the pages between fights.
- **The rules, as played.** These matched their forecast in every Work:
  - the draw: blocks plus two, 6 on the Fell, 7 with a prop, 7 in the Salt;
  - up to two built things in every first hand;
  - tiers from the Cairn, Read the Grain and the Chisel, past roots-metal ("roots-metal +1");
  - Drive Home's count, with Swing Through counting twice;
  - a snap from a foe struck while no wall stands, none from a felled foe, and none while a wall stands;
  - Guard 10 on the Tor's plate, and batter on its intent and in the log ("a battering hit of 12 strikes a wall twice
    as hard");
  - the face, digs, a dry seam, a covered face, and the face moving to the new block after Set a Prop;
  - the Fell's dark (unread, past Guard), shy, and the Lampstone moving beside the course;
  - the Salt's Ravenous in the intent (Bite 15) and a light ending it (12);
  - Struck Lode and Light the Room ringing at every Work, the rim showing what the next ring wakes before anything is
    laid, and heavier arrivals (20, 26, then 65 and 80 in the Salt);
  - the act's count opening the Bear and the Tor with a tell;
  - a won fight cancelling what was told ("2 things that stirred in the dark never came");
  - a Work that wins the fight before its last card: "Never fires" on that block, and nothing dug;
  - the forge capped at the place's metal, with "It will read:".
- **L74.** Intents are a symbol and a number. Statuses and marks are chips under their owner. Sentences sit behind a
  hover. Findings 2 and 3 are wrong words behind a hover, not words at rest.
- **L100.** Delve has no pending choice. `screen.pending-choice` passes.
- **L140.** No control was cut off on any page I saw at 1440 or 1024, the eight-block Hall included.
- **B5.13-resize.** No frame was blank and nothing jumped during the Work's resize.
- **B5.22-period-talk.** The names keep the game's trade: Drive Home, Read the Grain, Drystone Wall, Struck Lode, Raise
  the Fold, Set a Prop, Cairn, bluesilver, salt-iron, roots-metal, the Fell, the Great Tor. The buttons stay plain.
- **LN25.** `client/engine.tsx` keeps `marks` (line 262) and `opening` (line 265).
- **LN37 and LN39.** `facts.figures` is stated and `screen.truth` passes. Guard is the shell's plate shield. A hidden
  intent is the shell's unread stamp. At motion off a strike's hold is 0 (`client/beats.tsx` line 248). I looked at the
  hand and at a blow at 1024 and 1440.
- **Recorded.** 1 run, 83 decisions, replayed step by step to its recorded states.
- **The gate at this head** (`verdicts/T7.json`): every gate passes, and so does `screen.covered`. `art.screens` (band)
  is out on 14 of 20. `words.cold-read-list` examined 0.

## Open, worst first

1. **The cold read has not run** (worst 2; B5.21-words, B5.22-period-talk, LN34). One reader seats of the two that must
   decide (ask `T7-cold-read-seat`). Delve also has no voice page, so a cold read would tell its readers the game states
   no period (LN41, A4's). My own read of every string I met is in findings 2 and 3 and in Left.
2. **I did not run the gate.** It writes the lane's verdict, which is not my path. I read the verdict at this head
   (worst 1).
3. **Not met by play:** a foe that reaches past walls, a refused lay, a slate Pick on the Salt's face, a shied night
   thing felled in the same Work, a wall fired twice as it is built, and an ending (worst 1).

## Left

- **Routed to other stages or lanes, seen again this round:**
  - **The run page with one choice** (WORDS rule 8, LN34): day 5 offered only The Woken Bear (A1, LN28).
  - **The first game's words in the live line:** "HP", "Act 1, day 2", "New lead", "goes cold and is gone" (A1, LN28
    and LN40).
  - **The live line's hit on Wren:** "you take 17: 0 into Guard, 10 taken by your walls, 7 off your HP" says 17 and
    then 7 (the chassis's `narrate.ts`, harness).
  - **The live line names a felled foe as the one that acts:** Three Wolves turn 3, Salt-Eels turn 1 (ask
    `T7-narrate-felled`).
  - **Undo at a fight's start:** "Nothing to take back: the last step showed something new." (ask `T7-undo-start`).
  - **Set a Prop offered on the Fell**, after The Stones Get Up (ask `T7-prop-on-fell`).
  - **Light the Room's text names the Fell's shy** in its reward offer (ask `T7-lamp-words`).
  - **The Fell on Hard is easy:** every fight won in two to four turns (A3, LN30).
  - **The endings are one line** (A1, LN40).
  - **The stand-in foes:** the Thaw, the bear, the Household (G1, G3, LN22).
- **Rule 2.3 says each laid card fires.** The engine ends a Work when the room is cleared, and the screen says so
  ("Never fires"). The rule text does not say it; that is the gameplay lane's document.
- **`useGlide`** is still in `client/fight.tsx` (lines 255, 306, 403). LN39 (2) says it can go, not that it must.
- **Two told arrivals** waiting at the right edge are drawn over each other (the Bear, Salt-Eels turn 3). It is the
  screen looker's lens.
- **Asks.** I filed none. My brief lets me write only my report and my notes. The fixer files any ask the findings need,
  finding 4's to the gameplay lane.
- My driver wrote one screenshot into the lane (`yard/shots/`) by a relative path. I moved it to `<scratch>`, and the
  lane's tree is clean.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the head into the scratchpad. | Play the lane's `packages/shell/dist/delve`. | Building into the lane writes its outputs. | Play the lane's dist. |
| I played both sizes in one browser, by resizing it mid-run. | Two browsers, or two runs. | `slots.browsers` is 1. | Play 1024 in its own run. |
| I stopped the Hard run in Salt-Eels and used frames for the Hall and the endings. | Play on to Act 3. | Act 3 is past one session's play; frames show its pages. | Play them. |
| Finding 2 is worst 2. | Worst 1, since a wall laid against it is only wasted. | It misstates the coming foes' turn, which the whole forecast exists to show. | Change the level in the fixer's list. |
| Finding 4 is a finding though the house is not built. | Leave it to A1. | Section 4.3 states the one-piece visit as the rule the workbench lifts. | Drop it, or route it to A1. |

## Late notes

I read LN1 to LN41 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

## Done and open

Done: one Hard run by mouse at 1440 and 1024 through Act 1 into the Salt, frames for the Hall and the endings, a resize
sweep, the replay, and the client's tests. Four findings for the fixer. Open: the cold read (ask `T7-cold-read-seat`)
and the cases listed under Open.
