# T7 r1 p1: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder.

**In one line.** The turn is good to play: the order of the row matters, the wall before the hits and the Cairn
before Drive Home are choices a newcomer finds. But from the second Work of a run, the screen stops showing what
the row will do: no health after the Work, no ore a dig takes, no noise price. A reload brings it back.

## What I played

The build in `packages/shell/dist/delve/` (lane head 7737df31d), served with
`node tools/play-server/serve.ts --dir packages/shell/dist/delve --port <port> --logs <folder>`, played by mouse in a
headless browser: clicks and drags, hovers for every tooltip.

- **Regular, 1440x900.** Title, intro, Wolves at the Fold (won, 0 damage), the forge and a card, the run page, Three
  Wolves (won, 14 damage), a second forge and a card, the deck drawer, Settings, The Stones Get Up. I resized to
  1024x768 in the middle of that fight.
- **Hard, 1024x768.** One run lost on purpose (empty Works) to see the ending, then a second run's first fight.
- **Recorded.** All three runs reached the page's log. `pnpm sim:runlog <folder>` read 3 runs, 48 decisions, 0 refused.

## Findings

Each with where it shows and how to see it again. Worst is 1 to 4, higher is worse.

### F1. The forecast is gone after the first Work that fires a card (worst 4)

- **Where.** The fight screen. Before the first Work of a run, a laid row shows its outcome: "After this Work: N
  health" on each foe's plate (and on Wren's), "Digs N ore" on the face, and "This row wakes something" at the top
  right. After any Work in which a card fired, none of the three shows again, on any later turn or in any later
  fight. Only each block's tier mark stays.
- **How to see it.** New run, Hard, Wolves at the Fold. Turn 1: lay Drystone Wall, Cairn, Swing Through and Drive
  Home on blocks 1 to 4. Both plates show "→0". Work. Turn 2: lay a Pick on block 3. The wolf's plate shows nothing,
  though the Pick will take it from 20 to 12. Reload the page and press Continue. The same row now shows "After this
  Work: 12 health". Work again, lay a Pick on turn 3: nothing again. On Regular, The Stones Get Up, turn 1: a Mattock
  on the face shows no "Digs" chip and no noise chip. Work: the log says "Mattock digs 4 ore from the seam. The dark
  heard you", and a wolf is told at the room's edge.
- **Why it matters to a newcomer.** The forecast is how a newcomer learns the row. Without it the order the fight
  asks for cannot be seen before it is paid for (LN31 (3), LN32 (4)), the noise's price is not shown first
  (mechanic 2.10), and "what is shown is what happens" (2.3) holds on the first turn only.
- **Likely cause.** `client/engine.tsx`: the replay view's `fired` count grows at each `fired` event in `fold` and
  goes back to 0 only in `present` (a page load). `client/fight.tsx` draws `after` only while `fired === 0`, and
  `client/course.tsx` draws the dig chip the same way. The frames runner presents each page fresh, so no gate sees
  it.
- **Regression test.** A client test that plays a Work in which a card fires and then lays a card on the next turn.
  The next turn must draw the "After this Work" tag on the struck foe's plate.

### F2. The dig's ore and the noise's price are out of sight (worst 3)

- **Where.** When a Pick or Mattock lies on the face, the "Digs N ore" chip is drawn under the laid card. Only a
  sliver of its dashed border shows above the card's name. The face's own picture is covered too. Nothing on the
  laid card says it will dig and not hit. The price of the dig, "This row wakes something" with a 20-health wolf,
  is a 66x22 chip in the window's top-right corner, about 850 px from the face at 1440.
- **How to see it.** Regular, Wolves at the Fold, turn 1 (before F1 hides it): lay the Mattock on block 3. Look for
  "Digs 4 ore". At 1024x768 (Hard, turn 2, Mattock on block 3) the chip's border shows above "MATTOCK".

### F3. Every card's name is clipped at the top (worst 3)

- **Where.** Every card face: the hand, the course, the reward, the deck drawer, at 1440x900 and 1024x768. The tops
  of the capitals are cut: CAIRN, MUFFLE, BRACE on the reward; MATTOCK and DRIVE HOME when laid; READ THE GRAIN worst.
  The hand's cards are drag controls and the reward's cards are buttons (L140).
- **Cause.** Delve's display face (`client/skin.tsx`: Rockwell) has caps 12 px tall at 16 px against an 11 px
  ascent. The shell's name box (`packages/shell/src/ui/card/Card.tsx`, `data-card-name`) has line-height 1 and
  overflow hidden. `screen.clipping` passes, because the box's scroll height equals its height.
- **How to see it.** Win the first fight and look at the three reward cards' names.

### F4. A wolf that shied is "Turned to stone. Hesitate" (worst 2)

- **Where.** A foe whose move is lost shows the stone glyph and the tip "Turned to stone. Hesitate: it loses this
  move." A wolf that shied from the light is not stone. A just-arrived wolf showed it two turns running. "Hesitate"
  is the engine's action name (WORDS.md rule 7).
- **Cause.** `client/table.tsx` line 363 draws every hesitation as `stone`. The glyph's title is "Turned to stone"
  (`client/glyphs.tsx` line 77), and the tip uses the action's name.
- **How to see it.** Regular, Wolves at the Fold: lay a Lampstone while two wolves stand in the dark. Hover the third
  wolf's intent on the next turn.

### F5. The intent row reads as two attacks (worst 2)

- **Where.** Above each wolf: the intent chip ("8") and four marks (front, lit or in the dark, night thing, "snaps
  back 6") in one row. The snap mark carries its own number. A newcomer reads "8 … 6" as two hits. Lit and in the
  dark change during the fight like statuses, but they sit above the head. Only Rise sits on the plate under the
  figure (L74: a status is a chip under its owner).
- **How to see it.** Any Fell fight, turn 1.

### F6. A laid card shows its printed numbers, not the numbers it will fire at (worst 2)

- **Where.** A card raised by a Cairn, a Read the Grain or a Chisel still reads its own tier's numbers. Drive Home
  laid after a Cairn says "5 +5". The block's mark says "2", and its tooltip says "This Work fires it at bluesilver".
  No number on screen says 8 +8. With F1, the newcomer cannot see the real hit at all after turn 1.
- **How to see it.** Lay a Cairn, then Drive Home to its right, and compare the card's face with the mark above it.

### F7. A wolf doubles in size when its pack falls (worst 2)

- **Where.** A foe is sized to its share of the room, so the same Starving Wolf is about 250 px long beside two
  others and about 470 px alone at 1440. At 1024x768 two wolves are about 240 px and the third, alone, about 470 px.
  The jump comes at the turn's start, after the others die.
- **How to see it.** Hard, Wolves at the Fold: kill both wolves on turn 1. The third comes in at twice their size.
- **Note.** This follows the integrator's decision "A foe is sized to its place", whose alternative is "every foe at
  one height".

### F8. The card pictures do not tell the cards apart (worst 2)

- **Where.** Cairn, Read the Grain, Swing Through and Muffle wear one bar-chart picture. Mattock and Drive Home wear
  one pick stroke. Brace is a T-beam and Rubble a tag. Only Pick, Chisel, Drystone Wall and Lampstone have pictures.
  These are stand-ins, and no builder's report lists them (the brief asks for it).
- **How to see it.** Open the deck drawer.

### F9. CONTINUE after a lost run is a dead end (worst 2)

- **Where.** After "The night goes on.", Back to the title shows CONTINUE. It reopens the loss page, whose only
  control is Back to the title. The brief says no dead control. This is the shell's title, so it is an ask to harness.
- **How to see it.** Lose a run, go back to the title, and press Continue.

### F10. The first page speaks the workshop's words (worst 2)

- **Where.** The served page opens on "The Buried Sun" over two links, "As decided" and "Ring and a half", with no
  word on what either is (WORDS.md rules 7 and 8; the owner on "a whole selection screen at the beginning", LN34).
  The title is orange on black, a colour pair the owner has called a fault. The page is the harness's play server.
  The names come from delve's variants.

### F11. Small things a newcomer trips on (worst 1 each)

- What Regular and Hard mean is only in each button's aria-label. A hover shows nothing (L74: a tooltip on
  everything). This is the shell's.
- New Run over a saved run gives no warning that the saved run will be lost. This is the shell's.
- A drag that starts in a gap between cards selects the page's text. WORK and the pile counts stay highlighted in
  blue until the next click.
- After a forge raise, the forge row disappears and the reward cards jump down about 63 px. Nothing shows the raised
  card. Only the ore count changes.
- On Mattock, Chisel and Drive Home the face's glyph row wraps. The last number sits alone on a second line ("4", "+5←").

## What works for a first-timer

- The intro says who you are, what happened, who Stowe is and what you want, in plain sentences. It has no picture,
  and at four paragraphs it is more than a breath.
- Hovering a block says "Drag a card here to lay it". Clicking a card and then a block also lays it. A laid card
  lifts back with a click. A refused lay says why ("Mattock is 2 blocks wide, so from block 4 it runs past the
  course's 4 blocks").
- Every card, foe mark, plate, pile and told arrival has a tooltip in plain words.
- The fight is alive. Wren steps in and swings, the wolf takes the hit with its number, the snap lunges back and Wren
  flinches, and a dying wolf goes dark and fades. A resize mid-fight relaid the screen at once, with nothing blank.
- The run page ("Choose where to dig") names each fight's foes on hover.

## Open

1. F1: the forecast is lost after the first fired Work (graphics, `client/engine.tsx`, `client/fight.tsx`, `client/course.tsx`).
2. F2: the dig chip lies under the card, and the noise price is in the corner (graphics).
3. F3: clipped card names (graphics `client/skin.tsx`; the shell's name box and `screen.clipping` are harness's).
4. F4 to F8 (graphics), F9 to F10 and the shell items in F11 (harness; the play page's names are delve's variants).

## Left

- The run page is the chassis's board until A1 (LN28). In the live region it still says "lead", "day 2" and "open
  until day 5". Nothing on screen says them.
- "Pick+" and the other tier marks in the narration and the live region (`T4-tier-word`, the integrator's left).
- Gold: "+15 gold, 114 in all" is in the live region only (LN28 gives gold to A1).
- Balance (T5, A3): on Regular the first fight cost me 0 health, and on Hard the obvious first row (Wall, Cairn, Swing
  Through, Drive Home) killed both wolves on turn 1 before the third came in.
- I did not reach the Great Tor or a won ending, and I did not set the motion levels.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I filed no asks. Harness items (F3's check, F9, F10, F11's shell items) are listed here for the fixer to route | File each to `run/asks.jsonl` myself | T5's lookers left asks to their fixer (`T5-chassis-text` cites the lookers' reports). This keeps one ask per need across lookers | File them from this report |
| I drove the build with a scripted headless browser, by mouse coordinates, one browser at a time | A person at a real browser | The brief asks for play by mouse at two sizes. A gfx run held another browser at the time, and the browser slot has no lock file yet | Replay my steps by hand |

## Late notes

Read at the start, at the note appends and before finishing: LN1 to LN36, with no new rows.
