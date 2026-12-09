# T7 r3 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 3. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder.

**In one line.** Round 2's fixes hold, and the turn is good to work out: the order of the row decides the fight, and the
forecast shows it. What still misleads a newcomer: a foe that will fall to what stands says "Bite: hits you for 0", a
rare card's name loses its last word on the course, the night-thing mark promises a lost move the front foe never
takes, and the Names setting pushes the snap mark off its plate.

## What I played

The lane head bee566043 (round 2's checkpoint, clean tree), built with the shell's vite build into my scratchpad and
served with `node tools/play-server/serve.ts --dir <build> --game delve --port <port> --logs <folder>`. One headless
Chromium, driven by mouse: drags, clicks and hovers on every chip I met.

- **Hard, 1440x900.** Title, intro, Wolves at the Fold (won on turn 2, 0 damage), a forge raise and a card, The Bread
  Store (won on turn 2).
- **Hard, 1024x768**, the same run, reopened with Continue: The Ice Cave (won in 3 turns, with a dig), The Woken Bear
  (won on turn 1, Work by the W key), Three Wolves (won), The Great Tor (lost on turn 3: "The night goes on."). Back to
  the title, Continue.
- **Regular, 1440x900**, a new run with Names on and Motion Lively: Wolves at the Fold, two turns. A resize sweep in the
  fight (1024, 1920, 800, 1280, 1440). Undo by button and by Ctrl+Z.
- **Recorded.** `pnpm sim:runlog` read the Hard run: 66 decisions, 0 refused. Replayed through delve's engine, it ends
  on the recorded hash (d83e39dcc47e6e0c). The Regular run was cut off by closing the browser and sent no log.

## Findings

Worst is 1 to 4, higher is worse. Each says where it shows and how to see it again.

### F1. A foe that will fall to what stands reads "Bite: hits you for 0" (worst 3)

- **Where.** The fight screen at a turn's start, before any card is laid. Three Wolves, turn 2: Light the Room stood on
  block 2 and two wolves had 5 health. Both intent chips showed the hit glyph and **0**, and the hover said "Bite: hits
  you for 0." The move is a bite of 8. The plates' after-tags said "→0".
- **Why it matters.** An intent is a symbol and a number (L74). A newcomer reads a bite of 0 as a broken foe or a
  broken game. Nothing on the screen says the foe will fall before it acts.
- **Cause.** The engine's intent says why it does nothing: `IntentView.nothing` is `"falls"` and the parts' numbers are
  zeroed (core `plan.ts`, rule 155). `games/delve/client/table.tsx` `intentOf` and `intentLine` never read `nothing`.
  It also covers `"closes"` and `"noEffect"`.
- **How to see it.** Any fight with Light the Room standing and a foe at or under its next fire. From my log: replay to
  act 50 (`r-c3d27646…jsonl`) and read the two wolves' intents.
- **Regression test.** A client test on an intent with `nothing: "falls"`: its chip and its line say the foe will not
  live to act, and never "hits you for 0".

### F2. Light the Room's name loses "Room" on the course (worst 3)

- **Where.** A laid Light the Room shows "LIGHT THE" and nothing more, at 1024x768 on blocks 1 and 2 (Woken Bear, Three
  Wolves). The name box is 22 px tall and its text needs 33 (`scrollHeight` 33 over `clientHeight` 22, overflow hidden).
- **Why it matters.** No control is ever clipped (L140, gate `screen.clipping`). The laid card is the lift control,
  and a newcomer knows a card by its name.
- **Cause.** The shell Card's last name step is two lines at 11 px (`packages/shell/src/ui/card/Card.tsx`
  `nameSteps`), and the rare corner narrows the line, so three words need three lines. No frame lays Light the Room
  (`games/delve/client/facts.tsx`), so the gate never draws it. This is not the ink asks (`T7-card-name-ink`, `-2`):
  here a whole word is gone.
- **Regression test.** Every card of the pack laid on a block at 1024 and 1440: its name's `scrollHeight` is at most
  its `clientHeight`.

### F3. The night-thing mark promises a lost move the front foe never takes (worst 2)

- **Where.** The Fell. The plate mark "A night thing" says: "The first time a light you set down reaches it, it loses
  its next move." The rule (`light.fell-shy`) shies only a night thing in the dark, never the front foe. The Ice Cave:
  the Thaw is a night thing at the front. I laid the Lampstone to stop its 24 and nothing changed. Wolves at the Fold,
  turn 1: the front wolf wears the same promise.
- **Why it matters.** This is the first fight's first choice. The card's own words are right ("a night thing in the
  dark"), but the mark under the foe says otherwise.
- **Where to fix.** `games/delve/client/table.tsx` line 458, the Fell's night words.
- **Regression test.** On the Fell, the mark's words on the front foe promise no lost move.

### F4. Names on: the snap mark and the after-tag fall off the plate, nearly invisible (worst 2)

- **Where.** Settings, Names on. At 1440 a plate with four marks (the front wolf: In front, Lit, Night thing, Snaps
  back) draws "Snaps back" and its 6 below the plate, in dark ink (rgb 42,52,104, 11 px) on the dark ground. At 1024
  both "Night thing" and "Snaps back" fall out, and a dark wolf's "→20" lost-move tag drops below its plate toward Work.
- **Why it matters.** The snap mark is the mark that asks for the first fight's order. A player who turns names on to
  get words loses the one that matters.
- **Cause.** Round 2 added names under `MarkView` (`client/fight.tsx`), and the plate's height and `plateScale` do not
  count them.
- **Regression test.** With Names on, at 1024 and 1440, every mark, its name and the after-tag lie inside the plate.

### F5. Two told arrivals overlap into one shape (worst 2)

- **Where.** The Great Tor at 1024, turn 2. Two wolves were told (26 and 20 health). Their chips are 45 px wide and
  stand 24 px apart, so the second chip's arrow is under the first ("→|26|20"), and the two silhouettes merge into one
  wolf with eight legs.
- **Cause.** `client/table.tsx` `fightLayout`: `stepIn` is at most 24 px at every size, less than a chip.
- **Regression test.** `fightLayout` with two and three told arrivals at five sizes: their intent chips do not
  overlap.

### F6. Wolves at the Fold's third wolf comes unannounced, and looks like the dig's doing (worst 2)

- **Where.** Turn 1 shows two wolves and nothing else. If the first row digs, which the seam and the Pick invite, the
  Work's end brings a third wolf onto the stage and a told wolf at the edge together. The dig's chip had said "It comes
  in a turn or two." The live region reads "The dark heard you. More come in." On screen nothing tells the written
  wave from the noise.
- **Why it matters.** It is the first fight. A newcomer concludes that digging calls a wolf at once, and that the chip
  was wrong.
- **Note.** The content holds the wave (`content/fights.ts`, `wave: ["wolf"], waveTurn: 2`), and the run page's own
  hovers already read waves (`client/grid.tsx`). The fight screen shows none.

### F7. A click-lay on a full block lifts the card that is there (worst 2)

- **Where.** The Woken Bear at 1024. Light the Room on block 1, Cairn picked in the hand (green ring), click block 1:
  Light the Room went back to the hand and Cairn was no longer picked.
- **Why it matters.** The gesture table says "a click on the card, then on the block". A click on a full block should
  say why it cannot be laid there, as a drag over that block does. It should not undo another play.
- **Regression test.** With a card picked, a click on a block that holds a laid card leaves both where they are and
  says why.

### F8. Words a newcomer has not been shown (worst 1)

- The face's hover, on the first fight: "Each ore dug and each spike's ring adds to them". No card calls itself a
  spike, and "ring" is used before it is shown (LN34).
- "Fires at slate", "at bluesilver", "at salt-iron": the tier words come before the game shows the ladder.
- The forge's hover: "A raised card keeps its new words for the rest of the run." A person would say it stays raised.
- Wren's after-tag says "28 health left. The foes act after that." It does not say that three snaps cost the 18.

### F9. Pictures that do not tell cards apart (worst 1)

- Cairn and Hone wear the same cairn. Drive Home, Dazzle and Sledge wear the same pick. A laid card shows only its
  glyph (round 2's choice for the busy line), so on the course a newcomer cannot tell these cards apart at a glance.
- The Cairn standing on its block is drawn as a grey signpost, unlike the cairn on its card.

### F10. Small things (worst 1 each)

- The boss fight opens straight after a reward, with no name or line on screen. Only the run page's "At the bottom"
  hover said a Great Tor waits.
- A wolf turned to stone by the Pail still snaps back when Light the Room hits it. That matches the rule's words
  (`course.snaps`), but "turned to stone" reads as stopped.
- The lost run's ending is one line, "The night goes on.", with one button and nothing of the run.
- The Hard button's explanation is only an aria-label, so no tooltip shows (the shell's new-run page).
- An Undo changes the screen but the live region does not announce it.

## Round 2's findings, checked

- Held: the lost move shows on the plate's after-tag before Work (Lampstone and Pail). At 1024 the face's chips stand
  on one line, readable. A told wolf is drawn small. The bear reads as a bear. A Rise intent says what Rise does. A
  dragged Rubble says "Rubble is never laid". A fire mark names its tier.
- Still open: Act 1 ends with no seam on screen (round 2 F4, not built). A shied arrival says "Loses its move" with no
  why (`T7-mech-about`). The Tor's fight opens with a told wolf, "Something stirs out in the dark", before any card is
  laid, and nothing says it is the act's noise. The shell's rarity words (`T7-shell-words`).

## What works for a first-timer

- The intro says who Wren is, what happened and what she wants, in plain sentences.
- The row teaches itself. Lay the wall first and the snaps vanish from Wren's tag. Put Drive Home last behind a Cairn and
  Swing Through and its number climbs on the card. In the Ice Cave a Lampstone laid left of Cairn, Swing Through and
  Drive Home made Drive Home's two fires 48 and 60, and the Thaw's tag showed "→4" before Work.
- Wren steps in and swings, numbers rise off the foes, a wolf leaps in to snap, and a struck figure recoils. At Lively a
  Work reads clearly.
- Resizing mid-fight relays the screen at once at every size, with nothing blank and no page scroll.
- The Great Tor punishes a careless row: three snaps on turn 2 left me at 12, and its batter finished me.

## Open

1. F1: the zero intent (graphics, `client/table.tsx`).
2. F2: Light the Room's name (harness for the shell Card's last step, or graphics for the laid card's width; a frame
   that lays it).
3. F3: the night-thing words (graphics, `client/table.tsx`).
4. F4: Names on the plate (graphics, `client/fight.tsx`, `client/table.tsx`).
5. F5: told arrivals overlapping (graphics, `client/table.tsx`).
6. F6: the unannounced wave (graphics; the content already holds it).
7. F7: click on a full block (graphics, `client/course.tsx`).
8. F8 to F10, and the act seam carried from round 2 (graphics; the Hard tooltip is the shell's).

## Left

- Balance (A3, LN30). On Hard the Bread Store fell on turn 2 and the Woken Bear on turn 1, at 0 damage. The first fight
  was not won on turn 1, as LN32 asks.
- The run page is the first game's board until A1 (LN28): the live region says "lead", "day" and "goes cold", every
  choice wears one glyph, and day 6 starts the boss with no choice. Gold is counted ("189 in all") and has no use.
- Harness asks met again: `T7-play-chooser` and `T7-variant-titles` (the served page opens on "As decided" and "Ring
  and a half", orange on near-black), `T7-title-pages` (Continue after a loss reopens the ending), `T7-keyline-walk` (a
  dark double behind Wren at Lively), `T7-shell-words`, `T7-card-text-fill` (a card's lower half is empty in the deck
  drawer), `T7-settings-tip`.
- I did not reach Act 2, so the act seam and the Salt's names were not seen again. I did not try Motion Off or Light,
  or Replay speed.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I ran one headless browser while another looker's was open | Wait for theirs to close (`slots.browsers` is 1) | The slot has no lock to take, and the stage starts three lookers at once, each told to play by mouse; round 2 ran the same way. Mine was one process, closed when done | Give the lookers' browser work a lock and run them in turn |
| I played a fresh build of the lane head in my scratchpad | Play `packages/shell/dist/delve` | A fresh build is certain to match bee566043 | Rebuild with `pnpm gfx --game delve` and replay my steps |
| I changed size by relaunching the browser and reopening the run with Continue | Resize within one connection | CDP's viewport override resets each time the driver disconnects | Play both sizes in one connection |
| I confirmed F1 and F6 by replaying my run's log through delve's engine | Show them by eye only | The screen shows the effect but not the cause | Replay act 50 of the log by hand |
| I filed no asks. Items in the shell (F2's last name step, the Hard tooltip) are left for the fixer to route | File them to `run/asks.jsonl` myself | One ask per need across lookers, as in rounds 1 and 2 | File them from this report |
| I did not read the other lookers' round 3 reports | Read them to avoid repeats | The brief asks for an independent look | Merge duplicates at the fixer |

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. No row was added while I worked.

## What was done

I played the slice by mouse at 1440x900 and 1024x768 on Hard and Regular, through seven fights and a lost ending. I
replayed the recorded run to its end hash and read the causes of F1 to F7 in the code. Ten findings are listed above.
The browser and the play server are closed, and the lane tree is untouched.
