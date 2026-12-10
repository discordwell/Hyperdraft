# T7 r7 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 7, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2 to 4), L74, L100, L140, B5.13-resize,
B5.21-words, B5.22-period-talk and the late notes placed at T7. I changed nothing. Paths are from the graphics lane's
`yard/` folder unless they start with `docs/`. `<scratch>` is this session's scratchpad folder; my screenshots are in
`<scratch>/lr7/shots/`.

**The build I played.** The lane at 3842eef27, round 6's checkpoint. The tree is clean. I built that head into
`<scratch>/lr7/dist` with `YARD_GAME=delve vite build` and served it with the play server. The recorded run names the
build `3842eef2`.

**In one line.** Round 6's fixes hold, and every Work matched its forecast, a killing turn included. What is left is
small: foe hovers built from fragments (finding 1), an arrival's coming move kept behind a hover (finding 2), wall words
that say a wall mends once a Work (finding 3), a "Loses its move" chip on a foe that simply falls (finding 4), and
Rubble showing a width it can never use (finding 5).

## What I did

- **Hard, by mouse, no hooks (recorded).** At 1440x900: the title, the intro, Wolves at the Fold (won on turn 5), The
  Bread Store (turn 3), The Stones Get Up (turn 2). Then I resized to 1024x768 and played on: The Ice Cave (turn 5),
  The Woken Bear (turn 3), The Great Tor (turn 5), the seam into the Salt, Salt-Eels (turn 4), and Road-Crawlers. In
  Road-Crawlers I laid Topple to throw down my own wall, so the run ended in a loss and I saw that ending by play. I
  forged Drive Home, Mattock, Pick, Sledge, Drystone Wall and Raise the Fold. I took Sledge, Pail of Daylight, Burst the
  Vein, Raise the Fold, Light the Room, Temper and Topple.
- **Regular, by mouse.** A new run: ten cards and no Rubble. I resized 1440 → 1280 → 1920 → 1024 during its first Work,
  with shots at 0, 120 and 500 ms at each size (`78-rs-sheet.png`).
- **Frames under `?hooks=1`**, for what the run did not reach: `hall-row`, `fell-rime`, Maren's encounter, and
  `ending-won`.
- **The record.** `pnpm sim:runlog <scratch>/lr7/logs` read 1 run and 128 decisions, with 0 refused.
- **The client's own checks at this head.** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.
  The client's vitest passes 250 of 250.
- **The gate at this head.** I read `verdicts/T7.json` (round 6's gate on 3842eef, 2026-12-10T01:41Z). I did not run the
  gate.

## Round 6's findings, checked again

| r6 | Now |
|---|---|
| 1. A card's width glyph drew twice its blocks | Fixed. Pick and Chisel show one block, Mattock two, Sledge three (`04b-hand2.png`). |
| 2. A foe just in showed a move it would not make | Fixed. Fold turn 5, Ice Cave turn 3, Tor turn 3, Salt-Eels turn 4: a "Just in" chip. A shied arrival adds "It loses its move after that too." It did nothing in each of those foes' turns. |
| 3. The dig chip said "instead of hitting" on a card that also hits | Not met again: no double fire emptied a seam. |
| 4. The forge raised two cards in one visit | Still so, after the Ice Cave: I forged Sledge and still had Pick, Chisel and Drystone Wall on offer. This is ask `T7-forge-one-piece` (gameplay lane, A1). |
| r6 open: things not met by play | A refused lay: met. Rubble says "Rubble is never laid". Sledge says "Sledge is 3 blocks wide, so from block 3 it runs past the course's 4 blocks". A slate Pick on the Salt's face: met. The face chip says "Pick fires at slate, too soft to dig salt-iron, so it hits instead". A wall fired twice as it is built: met. It stands at 16, mends 8, and the forecast reads 24. A loss ending: met. A reach past walls: seen in a frame. |

## Findings, worst first

### 1. A foe's hover sentence is put together from fragments (worst 1)

The rows are B5.21-words and LN34 (WORDS.md): whole plain sentences that a person would say aloud.

How to see it: hover a foe or its intent chip.
- Salt-Eels turn 4, an eel just in: "It just came in, so it does nothing when the foes act this turn. Next turn, Bite:
  hits you for 14."
- Maren's encounter frame: "Spear: hits you 2 times for 14, this hit passes your walls." Two hits are called "this hit",
  and two clauses are joined by a comma.
- Fold turn 5: "Howl: 2 Rise on itself." This has no verb.
- Bread Store turn 3: "Stand Firm: gains 6 Guard, 1 Rise on itself."

Where: `games/delve/client/table.tsx`.
- `justInLine` (line 598) writes `Next turn, ${next}`.
- `intentLine` (lines 580 and 581) joins the parts with ", ".
- `flagParts` (lines 530 and 531) writes "this hit".
- `partsOf` (line 545) writes "N Status on itself".

The cold read that should catch these seats no reader (ask `T7-cold-read-seat`).

The regression test: every intent line and just-in line is a sentence with a verb. It never puts "Name:" after
"Next turn,", and a two-hit move never says "this hit".

### 2. An arrival's coming move is only behind a hover (worst 1)

Rule 2.10 says an arrival "shows its intent at once unless the place's dark hides it". L74 says an intent is a symbol
and a number.

How to see it: Hard, Salt-Eels, turn 4, at 1024 (`70-salt-t4.png`). The told eel (65 health, lit by the Lampstone) wears
one "Just in" chip with no number. Its bite of 14 next turn is only in the chip's sentence. A first turn's choice (lay a
wall now for next turn's bite) needs a hover to read it.

Where: `table.tsx` `intentOf` line 623. Every just-in foe is one `waits` chip there. Round 6's fixer chose this, and
their report lists the alternative, "its next move drawn after a just-in mark, as the first game does". Drawing that
mark and then the next move's own chips meets both the rule and round 6's finding.

The regression test: a lit foe just in draws a mark that says it does not act this turn, then its next move's glyphs and
numbers. A hidden one draws the mark and the unread stamp.

### 3. The wall's words say it mends once a Work; it mends at every fire (worst 1)

Rule 3 (Drystone Wall): "Each time it fires after that, in the same Work or a later one, it gains M health." The rule
under the cards says the same: "A wall fired twice in the Work it is built stands on the first fire and mends on the
second."

How to see it: Hard, the Ice Cave, turn 2, at 1024 (`38-ice-t2-laid.png`). Lay Swing Through, then a bluesilver
Drystone Wall. The forecast says "Drystone Wall stands with 24 health" (16, then 8 more), and the Work did that. The
card says "Stays on its block as a wall with 16 health. At each later Work it gains 8 health". The wall chip says "It
gains health at each Work." Raise the Fold's card says the same "At each later Work". The forecast is right, and the
words undersell a Swing Through before a wall.

Where:
- The chip is in this lane: `course.tsx` line 206, `WALL_LINE`.
- The card words are the gameplay lane's: `mechanics/course/words.ts` line 96. That part is an ask to gameplay.

The regression test: a wall fired twice in one Work. Its card words and its chip do not say it gains health only at a
later Work.

### 4. A foe that will fall wears a chip titled "Loses its move" (worst 1)

Rule 2.11 says "loses its next move" is what a light's shy and a Pail's stone do. Rule 2.3 says what is shown is what
happens.

How to see it: Hard, The Woken Bear, turn 3, at 1024 (`51-bear-t3.png`). The standing Fold and wall will fell the wolf
at the next Work. Its intent chip's title is "LOSES ITS MOVE", and its line is "It falls at your next Work, before it
can act." The Great Tor's last turn shows the same. A player who has learned that this chip means a light or a Pail
took the move reads that here too.

Where: `glyphs.tsx` line 83 gives `lost` the title "Loses its move". `table.tsx` line 630 uses `lost` for each
`nothing` reason (falls, closes, noEffect).

The regression test: a foe whose move comes to nothing because it falls first wears a chip whose title does not say it
loses its move.

### 5. Rubble shows a width it can never use (worst 1)

Rule 2.2 says a card takes as many blocks as its width, and width is its only cost. LN31 (3) says a card's width is
seen on its face.

How to see it: any Hard hand or the draw pile drawer (`05-drawpile.png`, `08-rubble-drag.png`). Rubble's face draws one
width block and nothing else. Dragging it over a block says "Rubble is never laid". Its hover says "It takes up a place
in your hand". The only glyph on the face says it costs a block.

Where: `table.tsx` line 926 (`faceLine` gives a card with no course data its width blocks) and line 991 (`faceOf` sets
width 1 for junk).

The regression test: a card the course never lays shows no width glyph on its face.

## What holds

- **The first minute.** The title and the hook come from `game.json`. The intro (`client/intro.ts`, LN33) says who Wren
  is, what she is doing, and names Aldous Stowe. Regular and Hard each have a tooltip.
- **The turn by its own gestures.** Cards are laid by drag, several to a turn, then one Work by the W key. A press lifts
  a laid card back. Refusals say why.
- **The rules, as played.** These matched their forecast in every Work:
  - the draw: blocks plus two, so 6 on the Fell and 7 in the Salt;
  - up to two built things in every first hand, a spike counted as one;
  - tiers from the Cairn, Read the Grain, the Chisel fired twice (+2) and Temper's count, past roots-metal ("roots-metal
    +1");
  - Drive Home counting every fire before it, a double fire twice;
  - snaps: from a foe struck by a card laid this Work while no wall stands. None came from a foe the hit felled, none
    while a wall to the left stood, and none from a thing that stood before this Work;
  - the Fell's dark (unread, only walls stop it). A lit front foe in the splinter's light. The shy, from a light laid
    and from a light already standing when an arrival comes in;
  - the Lampstone moving beside the course on the Fell and staying on the course in the Salt;
  - Ravenous in the Salt, and a light ending it ("Its move then hits you for 12");
  - the Pail turning a night thing to stone. Noonmen and Maren are not night things;
  - batter and reach on the intent and in the log ("a battering hit of 5 strikes a wall twice as hard"). Rime freezes
    the face in its frame;
  - walls taking hits nearest the foes first, the Fold lying flat and standing again, and its count adding to every mend
    and hitting the front foe;
  - the face, digs, a dry seam, the too-soft Pick, and "the fight is over before the card laid here fires, so nothing is
    dug";
  - noise: the rim, a tell, arrivals heavier for the noise (the rim's wolf at 20, 26, 32 and 38 on the Fell, a 65 eel
    in the Salt), the act's count carried
    into the Bear and the Tor with a tell, the count starting again in the Salt, a won fight cancelling what was told,
    and a wave that comes in when the room is cleared and first acts the turn after;
  - the forge capped at the place's metal and paid in the lowest metal that holds a price.
- **The killing turn.** Wren's tag says "Then the foes act, and their hits take 32, so you fall." (Ice Cave turn 5), and
  the same before the loss in Road-Crawlers (72).
- **Before a fight that opens at once.** "The Great Tor starts as soon as you take a card or skip.", and after the Tor
  "Salt-Eels starts as soon as you take a card or skip. Use the forge before that."
- **L74.** Intents are a symbol and a number, except finding 2. Statuses and marks are chips under their owner.
  Sentences sit behind a hover.
- **L100.** Delve has no pending choice. `screen.pending-choice` passes.
- **L140.** No control was cut off on any page I saw at 1440 or 1024.
- **B5.13-resize.** No frame was blank and nothing jumped during the Work's resize. Tooltips opened by themselves under
  the still pointer (ask `T7-tip-on-open`).
- **B5.22-period-talk.** The names keep the game's trade, and the buttons (WORK, SKIP, NEW RUN, BACK TO THE TITLE) stay
  plain.
- **LN25, LN37, LN39.**
  - `marks` and `opening` are in `engine.tsx` (lines 277 and 280).
  - `figuresOf` is stated, and Guard is `words.block` (`index.tsx` line 40).
  - The hold at motion off is 0 (`beats.tsx` line 252).
  - I looked at the hand and a blow at 1024 and 1440.
- **Recorded.** 1 run and 128 decisions, replayed with 0 refused.
- **The gate at this head** (`verdicts/T7.json`). Every gate passes, `blocking` is empty, and no ask to graphics is open.
  `art.screens` (band) is out. `words.cold-read-list` examined 0.

## Open, worst first

1. **The cold read has not run** (worst 2; B5.21-words, LN34). No reader seats (ask `T7-cold-read-seat`). Delve has no
   voice page yet (LN41, A4's). Finding 1 is my own read of the hovers.
2. **Not met by play** (worst 1): a shied night thing felled in the same Work, a dig chip whose first fire empties the
   seam, and the Hall played rather than framed.
3. **I did not run the gate** (worst 1). It writes the lane's verdict, which is not my path.

## Left

- **Routed, seen again this round:**
  - A run page with one choice (Fell day 4 and day 5; WORDS rule 8): A1, LN28.
  - The first game's words in the live line ("HP", "Act 1, day 2", "New lead", "goes cold and is gone"): A1, LN28 and
    LN40.
  - The live line names a felled foe as the one that acts ("Noonman 1 is defeated … Noonman 1: you take 6"): ask
    `T7-narrate-felled`.
  - Set a Prop offered on the Fell, after The Bread Store: ask `T7-prop-on-fell`.
  - The Pick and Mattock card words promise a dig with no condition, next to the face's correct words: ask
    `T7-dig-words`.
  - The forge raises a second piece in one visit: ask `T7-forge-one-piece`.
  - Two told arrivals at the right edge drawn over each other (Tor, Salt-Eels): the screen looker's lens.
  - The endings are one line ("THE NIGHT GOES ON.", "YOU DUG THE SUN BACK UP."): A1, LN40.
  - The run log's variant reads "as-decided": ask `T7-variant-titles`.
- **Rule text left open (gameplay lane's document).** The Great Tor turned to stone by a Pail still snapped at Light
  the Room and Burst the Vein laid after the Pail in the same Work. Rule 2.8 says only that the hit that turns a foe to
  stone draws no snap. The module reads that literally, and the forecast showed both snaps. Whether a foe of stone
  snaps is for the rule to say.
- **The act's count** in the module (`noise/tuning.ts` `actStep` 12, cells not counted) is not rule 2.10's "noise
  level that count has reached" with cells opened. This is the run layer and tuning, so A1 and A3.
- **LN42.** The owner's first Hard runs died at the Great Tor and in the Salt. I do not repeat round 6's reading that
  the Fell on Hard is a walkover.
- **Asks.** I filed none. My brief lets me write only my report and my notes. The fixer files finding 3's ask to the
  gameplay lane.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the head into the scratchpad. | Play the lane's `packages/shell/dist/delve`. | Building into the lane writes its outputs. | Play the lane's dist. |
| I ran one browser while the first-timer looker ran one too. | Wait for `slots.browsers` (1) to be free. | The lookers run side by side with no lock on the slot, and each closes its own. | Run the lookers one after another. |
| I ended the Hard run with a loss on purpose (Topple threw down my own wall). | Play on to the Salt's boss. | A loss by play shows the loss ending and the killing-turn mark. Frames show the Hall. | Play on. |
| Finding 2 asks for the alternative round 6's fixer named. | Keep one "Just in" chip with the move in words. | Rule 2.10's "shows its intent at once", and L74. | Keep their row in the fixer's report. |
| The stone-snap question goes to the rule text, not to the findings. | Call it a defect. | The module does what rule 2.8 says, and the forecast shows it. | Make it a finding for the gameplay lane. |

## Late notes

I read LN1 to LN41 at the start. LN42 was added while I worked (the owner's four Hard runs, placed at A2), and I read it.
I read the file again before finishing, and it held LN1 to LN42.

## Done and open

Done: one Hard run by mouse at 1440 and 1024 from the title through Act 1 into the Salt, ending in a loss. A Regular
start with a resize sweep during a Work. Frames for the Hall, rime, reach and the won ending. The replay, and the
client's tests. Five findings for the fixer, all worst 1. Open: the cold read (ask `T7-cold-read-seat`) and the cases
listed under Open.
