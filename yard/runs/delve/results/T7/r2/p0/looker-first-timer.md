# T7 r2 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 2. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder.

**In one line.** Round 1's fixes hold: the forecast shows on every turn, raised cards show the numbers they fire at,
names are whole, and marks sit under their owner. Two things still hide the turn from a newcomer: the forecast never
shows a move the row takes away (a light's shy, the Pail's stone), though the row's order decides it; and at
1024x768 the dig's noise price and other block chips lie under the laid card.

## What I played

The lane head 8bdc8dd32 (clean tree), built with the shell's vite build into my scratchpad, because
`packages/shell/dist/delve` was built at 11:51, before the 11:57 merge of the trunk. Served with
`node tools/play-server/serve.ts --dir <build> --game delve --port <port> --logs <folder>`. One headless Chromium,
driven by mouse: drags, clicks and hovers on every chip I met.

- **Hard, 1440x900.** Title, intro, Wolves at the Fold (won, 0 damage), the forge and a card, The Stones Get Up (won
  in 2 turns, 0 damage), The Ice Cave (the Thaw, won at 44 of 70).
- **Hard, 1024x768**, the same run continued: Three Wolves, The Woken Bear, the Great Tor (won), and into Act 2's
  first fight. A resize sweep in the middle of Three Wolves (1280, 1920, 800, 1440, 1024). Settings, with Names on.
- **Regular, 1024x768.** A new run, lost on purpose with empty Works: "The night goes on."
- **Recorded.** `pnpm sim:runlog <folder>` read 2 runs, 97 decisions, 0 refused.

## Findings

Worst is 1 to 4, higher is worse. Each says where it shows and how to see it again.

### F1. The forecast never shows a move the row takes away (worst 3)

- **Where.** The fight screen, before Work. A Lampstone that will make a night thing in the dark lose its move, or a
  Pail of Daylight that will turn every night thing to stone, changes nothing on screen: the foe's intent chip and
  its plate stay as they were. Only health shows ("Once your row fires: 15 health left").
- **Why it matters.** The shy is often the turn's biggest effect, and the row's order decides it. The mechanic's
  promise is that what is shown is what happens (synthesis 2.3: the forecast covers each hit, snap, shy, wall, dig and
  noise). LN32 (4) asks whether the order the fight asks for can be seen before it is paid for: for walls and snaps,
  tiers, Drive Home and digs, yes; for the shy, no.
- **How to see it.** Hard, The Ice Cave, turn 4 of my run: the Thaw at 34 in front, a Starving Wolf in the dark
  behind it, a Cairn on block 1. Row A: Drystone Wall 2, Drive Home 3, Lampstone 4. Row B: Lampstone 2, Drystone Wall
  3, Drive Home 4. Both kill the Thaw, and the screen shows the same thing for both. Played through the engine from my
  run's log, row B makes the wolf shy and lose its move; row A does not, and the wolf tears for 4 twice. (Likely why:
  once the Thaw falls, the wolf stands in front, in the splinter's light, so the Lampstone no longer reaches it in the
  dark.) Simpler: Wolves at the Fold, turn 1, lay the Lampstone with a wolf in the dark behind the front one. Nothing on
  the dark wolf's plate says it will lose its move.
- **Likely cause.** `games/delve/client/turn.tsx` `outcomeOf` takes each foe's health and Guard from the forecast's
  after-state. It never reads the after-state's intent, where the shy and the stone show as a lost move.
- **Regression test.** A client test on a state with a night thing in the dark: with the Lampstone laid before the
  kill, the foe's forecast says it loses its move; with it after, it does not.

### F2. At 1024x768, chips over a block lie under the laid card (worst 3)

- **Where.** The row of chips over each block wraps at 1024 when it holds three chips. The wrapped chips are drawn
  under the laid card. Seen: "This row wakes something" beside "Digs 3 ore" over a Pick on the face; "Changes
  nothing" and the seam's "4 bluesilver ore" over a Chisel on the last block. At the chip's centre the topmost element
  is the card, so its hover never opens. At 1440 the same chips stand in one line and show.
- **Why it matters.** It is round 1's F2 back at the other size. At 1024 the noise price of a dig shows only in the
  window's top-right corner, far from the face.
- **How to see it.** 1024x768, Three Wolves, turn 1: Drystone Wall 1, Lampstone 2, Chisel 3, Pick 4 (on the face). Look
  for the noise chip beside "Digs 3 ore". Only a dashed sliver shows under the "2".
- **Regression test.** At 1024x768, a Pick on the face whose dig wakes something: every chip over block 4 is topmost
  at its own centre.

### F3. A told arrival is drawn at a lone foe's size (worst 2)

- **Where.** In a one-foe fight, the wolf the noise calls in is given half the stage. In The Ice Cave at 1440 it stood
  about 415 by 210 px beside the Thaw (175 by 280), so the 20-health wolf looked bigger than the 112-health elite. In
  Wolves at the Fold the same wolf is about 276 by 140. Once the Thaw fell, the wolf alone was about 465 px long.
- **Why it matters.** A newcomer reads size as threat.
- **Likely cause.** `client/table.tsx` `packOf` counts the room's foes and its waves, not the noise's arrivals.
- **How to see it.** Hard, The Ice Cave: dig on turn 1 and wait for the told wolf.

### F4. Act 1 ends and Act 2 starts with nothing on screen (worst 2)

- **Where.** After the Great Tor's reward, the next screen is a fight in the Salt: new ground, eels, a five-block course.
  "ACT TWO: THE SALT." is only in the live region. Nothing says the act is won or where Wren is now.
- **Note.** The story's seams may belong to a later stage. If so, this is for the fixer to route.

### F5. Names labels only the intents and the seam (worst 2)

- **Where.** Settings, Names: "Prints each glyph's name under it, for a player who wants words." With it on, only the
  intent chip ("Hit") and the face's chip ("Seam") get a name. The plate's marks (Ravenous, front, night thing, in
  the dark) and every glyph on a card's face (width, tier, stands, hit) stay bare. In the Salt the name is white on
  the pale ground and is hard to read.
- **Note.** The card faces are the shell's (`RulesText`); the plate's marks are delve's (`fight.tsx` `MarkView`).

### F6. Stand-in foes do not read as their names (worst 1)

- The Woken Bear's stand-in (`client/art.tsx` `beast`) has a long tail, a pointed ear and straight legs. It reads as a
  horse or a dog. The Great Tor, the act's boss, is a plain rounded slab with two leaves. The Thaw is a blob. G1 paints
  these (LN22). Until then, the bear's stand-in should still look like a bear.

### F7. Small things a newcomer trips on (worst 1 each)

- The first intent of the run is "Rise 2. Howl: 2 Rise on itself." Rise is explained only later, on the plate's chip.
- A chosen Rubble lights every block as a target. A drag of it does nothing and says nothing. A click on a block then
  says "Rubble is never laid".
- A wolf that arrives told and then shies shows "Loses its move. It does nothing this turn." on two turns running.
  Nothing says why. (`justIn` is read nowhere in the shell or the client. On the Fell such a foe is hidden or shying,
  so no wrong intent showed in 40 random Hard runs.)
- A laid card loses its painting and shows a glyph (`course.tsx` `laidFace`, chosen for the busy line). A newcomer
  knows a card by its picture.
- The mark over a block shows the tier as a large digit, and its tooltip's title names the fire count ("Fires once"
  over "2"). "Fires 2 times, the last at bluesilver" when both fires are at bluesilver.
- The rarity tooltips describe the mark: "A large corner and a star. Seldom offered." and "A small corner and a
  diamond. Rarer than a common." The game never shows "common". This is the shell's (`ui/card/rarity.tsx`).
- The Great Tor's fight opens with "Something stirs out in the dark" before any card is laid. Nothing says why.
- Settings' last heading is "ELSEWHERE" over a TITLE button. This is the shell's.

## What works for a first-timer

- The intro says who Wren is, what happened, who Stowe is and what she wants, in plain sentences.
- The forecast now holds on every turn. Wren's plate shows what snaps will cost ("→46"), and a foe's plate shows its
  health after the row or "It falls before the foes act". Laying the wall first and seeing the snaps vanish teaches the
  row in one turn.
- A raised card shows the numbers it fires at, and its tooltip says "This Work raises it to bluesilver."
- Intents say rime and batter in plain words: "freezes the last free block of your course until after your next
  turn", "this hit strikes walls twice as hard".
- The forge's tiles say what the card will read after the raise, and the raised card shows on the page.
- Resizing mid-fight relaid the screen at once at every size, with nothing blank.
- Wren steps in and swings, foes lunge and recoil, and dying foes fade.

## Open

1. F1: the forecast does not show a lost move (graphics, `client/turn.tsx`, `client/fight.tsx`).
2. F2: chips under the laid card at 1024 (graphics, `client/course.tsx`).
3. F3: a told arrival's size (graphics, `client/table.tsx`).
4. F4: no act seam on screen (graphics or a later stage).
5. F5: Names (graphics for the marks; harness for the card faces).
6. F6, F7 (graphics; the rarity words and "ELSEWHERE" are harness's).

## Left

- Balance (A3, LN30): on Hard, the first two fights cost 0 health, the Woken Bear fell on turn 1, and I left Act 1 at
  65 of 70. The turn is still fun to work out, but the Fell is not a threat on Hard.
- The run page is the first game's board until A1 (LN28): every choice wears one glyph, the dug path jumps columns,
  day 5 offers one choice, and the live region says "lead" and "day". Gold has no use (+100 for the Tor).
- Open asks to harness from round 1 that I met again: `T7-glyph-break` (a glyph alone at a line's end on Pail of
  Daylight and Drive Home), `T7-card-text-fill`, `T7-keyline-walk` (a dark double behind Wren on a walk),
  `T7-title-pages` (no warning before New Run replaces a save; Continue after a loss), `T7-play-chooser` and
  `T7-variant-titles` (the served page still opens on "As decided" and "Ring and a half", orange on black).
- I did not try the motion levels Off, Light and Lively, the deck drawer, or the keyboard.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a fresh build of the lane head in my scratchpad | Play `packages/shell/dist/delve` as it stood | That dist was built at 11:51. The trunk merge with shell changes landed at 11:57 | Rebuild with `pnpm gfx --game delve` and replay my steps |
| I filed no asks. Harness items (F5's card faces, F7's rarity words and "ELSEWHERE") are listed for the fixer to route | File them to `run/asks.jsonl` myself | One ask per need across lookers, as in round 1 | File them from this report |
| I checked F1 by replaying my run's log through delve's engine with the two rows | Show it by eye only | Both rows look the same on screen; only the engine's log shows the shy | Play both rows by hand from the same state |
| I did not read the other lookers' reports | Read them to avoid repeats | The brief asks for an independent look | Merge duplicates at the fixer |

## Late notes

I read LN1 to LN36 at the start, at each note append, and before finishing. No row was added while I worked.
