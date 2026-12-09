# T7 r4 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 4, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2 to 4), L74, L100, L140, B5.13-resize,
B5.21-words, B5.22-period-talk and the late notes placed at T7. I changed nothing. Paths are from the graphics lane's
`yard/` folder unless they start with `docs/`. `<scratch>` is this session's scratchpad folder. My screenshots are in
`<scratch>/lr4/shots/`.

**The build I played.** The lane at 8052d0be5, which merges the trunk's harness unit HG into round 3's checkpoint
(d8d0d258d). The lane is clean. I built that head into `<scratch>/lr4/dist` with `YARD_GAME=delve vite build` and served
it with the play server. The recorded runs name the build `8052d0be`.

**In one line.** Round 3's fixes hold in play, and the turn plays as the rules say. One of those fixes now misleads: in
the Salt, a light makes the eels' bite look bigger. LN37's changes to the client have not been made, so the gate at this
head reads nothing.

## What I did

- **1440x900, Hard, by mouse, no hooks (recorded).** I played the title, the intro and all of Act 1:
  - Wolves at the Fold (won on turn 4, at 70 of 70);
  - The Stones Get Up (won on turn 1);
  - The Ice Cave (won on turn 3);
  - The Woken Bear (won on turn 2);
  - Three Wolves (won on turn 2);
  - The Great Tor (won on turn 4).

  Along the way I forged two Drive Homes and a Mattock, and took Light the Room, Cairn, Struck Lode, Drive Home, Brace
  and Raise the Fold. Then I played the act seam and three turns of Act 2's Salt-Eels.
- **1024x768, Regular, by mouse, no hooks (recorded).** I played the title (with a saved run), a new run, the intro and
  Wolves at the Fold (won on turn 3). I took Set a Prop and opened The Bread Store. During the first Work I resized the
  window 1024 → 1440 → 1280 → 1920 → 1024, with shots at 0, 120 and 500 ms at each size (`64-rs-sheet.png`).
- **Pages I could not reach by play** I loaded as the client's own frames, under `?hooks=1`: `hall-8` at 1024, both
  endings, the Tor's frames and settings.
- **The record.** `pnpm sim:runlog <scratch>/lr4/logs` read 2 runs and 98 decisions, with 0 refused.
- **The client's own checks at this head.** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.
  The client's vitest passes 207 of 207.
- **The code.** For each finding I read the code that draws it.

## Round 3's findings, checked again

| r3 | Now |
|---|---|
| 1. A light's change to a foe's hit is not forecast | Forecast now, but wrong for a move of several hits (finding 1). |
| 2. No mark on a card right of the winning blow | Fixed. The Pick right of a winning Drive Home says "Never fires". A told wolf says "Your row as laid ends the fight, so it never comes in." |
| 3. "Hit 0" for a foe that will not live to act | Not seen in play. `intentOf` now reads `IntentView.nothing` (`table.tsx` line 553). |
| 4. Nothing marks the start of Act 2 | Fixed. "ACT TWO / THE SALT" stands over the stage, and "THE GREAT TOR" opens the boss fight. |
| 5. A frozen block's words give one turn too many | Fixed. "Nothing can be laid here this turn. It thaws when the turn ends." |
| 6. A flat Raise the Fold's stand is not forecast | Fixed. It shows "→ 13" and "Raise the Fold stands again with 13 health." |
| 7. A fight opening on a tell gives no reason | Fixed. "The noise of your earlier fights in this act still carries here." |

## Findings, worst first

### 1. In the Salt, a light makes a two-hit bite look bigger (worst 2)

Rule 2.3 says what is shown before Work is what happens. Rule 2.11 says a light puts a Ravenous thing back to sleep.
L74 says an intent is a symbol and a number.

How to see it: Hard, Act 2, Salt-Eels, turn 1 (`53-salt-lamp.png`).
- Each eel shows Ravenous 3 and the intent "⁄ 2×9" ("Lash: hits you 2 times for 9").
- Lay a Lampstone on block 1. Each eel's after tag reads "→50 ⁄ 12", and its hover reads "Its move then hits you for
  12."
- After the Work each eel hits twice for 6. The 12 is the two hits added together.

A player reads 9 → 12 and thinks the light makes the eels hit harder. It makes each bite 3 smaller.

Where: `games/delve/client/turn.tsx` `hitOf` (lines 71 to 75) adds `perHit × hits` into one number. `fight.tsx` draws it
with one hit glyph (line 93) and words it as one hit (line 109).

The regression test: in the Salt, lay a Lampstone before a Ravenous foe whose move is two hits of 9. The forecast shows
two hits of 6, in the intent's own form. It never shows 12 with one hit glyph.

### 2. Ten cards in the hand at 1024x768 overlap (worst 2, a gate; LN37 (5))

How to see it: the frame `hall-8` at 1024x768 (`71-hall8-1024.png`). Each of the ten hand cards is 84 px wide, and they
stand 79 px apart, so each covers 5 px of the next. LN37 (5) says this fails `screen.hand-veiled` and that the layout
is delve's. Ask `T7-cover-wrapper`, which says the measure is at fault, is overruled by that row.

The regression test: at 1024x768, eight blocks and ten cards in the hand, no card's box overlaps its neighbour's.

### 3. LN37's changes to the client are not made, and the gate reads nothing at this head (worst 2)

The lane took the trunk at 8052d0be5. None of LN37's client items is in it:
- **(1)** `client/facts.tsx` states no `figures`. `screen.truth` compares delve's controls and not its figures, their
  statuses or their intents.
- **(2)** `fight.tsx` still draws delve's own `GuardShield` (lines 46, 527 and 543). No `words.block` names Guard for
  the shell's plate shield.
- **(3)** A hidden intent is still delve's own chip, with `unread: false` (`table.tsx` line 547). It is not the shell's
  unread stamp.
- **(6)** The stage's verdict at this head (`verdicts/T7.json`, 21:11) reads "examined 0" on every screen gate except
  the resize sweep, because the facts are stale until `pnpm gfx --game delve` runs.

The regression test for (1): delve's facts name each figure's statuses and its intent's glyphs, and `screen.truth`
counts delve's figures as compared.

### 4. The cold read of the game's words was never run (worst 2; B5.21-words, LN34)

`games/delve/readers/` does not exist. `words.cold-read-list` reads "examined 0" in the verdict. The stage text says to
run the cold read last (`node harness/readers/stage.ts --game delve --question words`). HG's notes say to run it after
the last client change and commit the folder. B5.21-words is read by this stage's checks, so it has not been read at
all.

### 5. A row that ends the fight still says "The foes act after that." (worst 1)

How to see it:
- **Hard, The Ice Cave, turn 3.** Chisel, Swing Through and Drive Home fell both foes. Wren's tag reads "47 health
  left. A foe snaps back at you as the row fires. The foes act after that."
- **Wolves at the Fold, turn 4.** The wall's chip reads "Drystone Wall has 17 health. The foes act after that."

No foe acts. The fight ends.

Where: `fight.tsx` line 110 and `course.tsx` lines 174 and 177 add the sentence every time.

The regression test: forecast a row that ends the fight. Neither Wren's tag nor a wall's chip says the foes act.

### 6. The boss's opening card covers its intent for about 3 seconds (worst 1; L74)

How to see it: Hard, the Great Tor, at 1440x900 (`41-map5.png`). "THE GREAT TOR" lies over the Tor's "⁄ 26" chip until
the card fades. Round 3's fixer said the card "covers no control". It does cover the boss's intent, the one thing the
first turn is read from.

Where: `fight.tsx` `OpeningCard` (line 328).

The regression test: while the opening card stands, no intent chip lies under it.

### 7. The narration names a felled foe as the one that bites (worst 1; the harness's, an ask)

How to see it: Hard, Salt-Eels, turn 2. Drive Home fells Salt-Eel 1, then the live region reads: "Salt-Eel 1 is
defeated. ... Raise the Fold on block 2 takes 12. Salt-Eel 1: you take nothing of 12". That bite was Salt-Eel 2's "Bite:
hits you for 12".

Where: `packages/protocol/src/narrate.ts` `actingNames` (lines 196 to 216) matches the foes' turn to the row of foes
from before the Work, the felled ones included. This is the harness's path, so the fixer files it as an ask to
`harness`.

The regression test: fell the first of two foes of one kind in the Work. The second foe's act is named as the second.

### 8. Two "Changes nothing" lines nobody would say (worst 1; B5.21-words)

How to see it: lay a Chisel on the last block, or a Cairn with nothing to its right.
- "The next block is empty, so what this card does to the next card does nothing."
- "Nothing is to its right, so what this card does to the cards on its right does nothing."

A person would say "Nothing is in the next block, so this card's boost is wasted."

Where: `course.tsx` lines 255 and 256.

### 9. The Undo button's words at a fight's start (worst 1; the shell's, an ask)

At the start of every fight the Undo button's hover reads "Nothing to take back: the last step showed something new."
Nothing has been played. "The last step showed something new" is the engine's reason, not a player's words.

Where: `packages/shell/src/ui/UndoButton.tsx` line 12. This is an ask to `harness`.

## What holds

- **The first minute.**
  - The title and the hook come from the manifest.
  - The intro (`client/intro.ts`, LN33) says who Wren is and what she is doing, and names Stowe. It is four
    paragraphs of plain, whole sentences.
  - Regular and Hard are both offered. With a saved run, the new-run page says "Starting a new run gives up the run you
    have saved." Hard's Rubble explains itself.
- **The turn by its own gestures.**
  - Cards are laid by drag and lifted back by a click. Work is a button, or the W key.
  - A refused lay says why: "Lampstone stands on block 1".
  - On a full course, a card can be laid over a thing that stands, and each block says so ("The course is full, so a
    card laid here sends it to the discard pile.").
- **These rules play as written, and the forecast matched every Work I checked (finding 1 aside):**
  - width as cost, and the draw of blocks plus two (6 on the Fell, 7 in the Salt);
  - up to two built things in the first hand;
  - tiers from the Cairn, Read the Grain and the Chisel, up to roots-metal;
  - Swing Through's double fire, and Drive Home counting each fire before it, built things included (24, 32, 48, 60, 96);
  - Guard first, then walls; a broken drystone wall freeing its block;
  - a flat Raise the Fold that stands again and hits;
  - snaps, which a wall stops and a hit that fells does not draw;
  - Struck Lode's hits, its ore and its ring;
  - the face, digs, a dry seam, and a face covered by a spike;
  - rime on the last two free blocks for one turn;
  - the Fell's dark, light and shy; the Lampstone moving beside the course; an arrival shying from a standing light;
  - the Salt's Ravenous and a light ending it;
  - heavier arrivals at 20, 26, 50 and 65;
  - the act's count opening Three Wolves and the Tor with a tell;
  - a won fight cancelling what was told;
  - the forge up to the place's metal at 3 ore, with no offer for a card at the top.
- **L74.** Intents are a symbol and a number. Batter and rime show on the intent. Statuses and marks are chips under
  their owner. Sentences sit behind a hover. Findings 1 and 6 are the exceptions.
- **L100.** Delve has no pending choice, so nothing hides the hand.
- **L140.** No control was cut off on the title, the new-run page, the intro, any fight, the reward, the forge, the run
  page or the endings, at 1440 or at 1024. Finding 2 is an overlap, not a cut.
- **B5.13-resize.** During a Work I went from 1024 to 1440, 1280, 1920 and back to 1024. No frame was blank, nothing
  popped or jumped, and the Work went on. The dark double behind a walking figure (ask `T7-keyline-walk`) shows again.
- **B5.22-period-talk.** The names keep the game's own talk: Read the Grain, Drive Home, Struck Lode, Raise the Fold,
  Drystone Wall, the Fell, the Salt, the Great Tor, Rubble. The game's own words to the player are plain.
- **The endings.** "The night goes on." and "You dug the sun back up.", each with Back to the title (frames). Round 3
  reached the loss by play.
- **Recorded.** 2 runs and 98 decisions replay, with 0 refused.
- **LN25.** `engine.tsx` keeps `marks` (line 262) and `opening` (line 265).
- **LN31.** `docs/yard/delve/style/packet-print.md` exists. No ask to graphics from another lane is open. Its checklist
  holds: a card's width is on its face, batter and rime show on the intent, several cards are laid and then one Work,
  and a refused lay says why. The first game's words are left only in the narration (see Left).
- **LN37 (4).** The client's tests pass at this head (207 of 207), and both its typechecks are clean.

## Open, worst first

1. **I did not run the gate.** Running it writes the lane's verdict, which is not my path. Finding 3 says why it reads
   nothing at this head (worst 2).
2. Round 3's finding 3 ("Hit 0" at rest) was not met in play. The code reads `nothing` (worst 1).
3. Not played: a prop in a fight; the Pail's stone on a foe that came in this turn (worst 1).
4. The motion levels were not checked by eye. Settings offers Off, Light and Lively (worst 1).

## Left

- **Routed to other stages, so not repeated as findings:**
  - **The Fell is a walkover on Hard** (A3, LN30). It passes its checks and is dull to play. The turn that shows it is
    The Stones Get Up, turn 1, at 70 of 70: Drystone Wall, Swing Through and Drive Home (bluesilver after one forge)
    hit for 24 and 32, against 47 health. I left Act 1 at 64 of 70.
  - **The first game's words in the narration**: "Act 1, day 2", "New lead", "goes cold and is gone", "HP", "+15 gold"
    (A1, LN28; ask `T5-chassis-text`).
  - Set a Prop offered on the Fell, at 1024 this round too (ask `T7-prop-on-fell`, LN38).
  - The stand-in foes: the Thaw, the bear and the Noonman (G1, G3, LN22).
  - The keyline double (`T7-keyline-walk`).
  - The story's seam cutscene and the boss's lines. The act card has no story line (LN34).
  - One-line endings (HG, not built).
- **Asks.** I filed none: my brief lets me write only my report and my notes. Findings 7 and 9 name the ask to
  `harness` the fixer files.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the head into the scratchpad. | Play the lane's `packages/shell/dist/delve`. | That build is from before the merge. Building into it writes the lane's outputs. | Play the lane's dist. |
| I played both sizes in one browser by resizing it. | Two browsers at once. | `slots.browsers` is 1, and another browser was running. | Play 1024 in a second browser. |
| I loaded `hall-8`, the endings and settings as frames, not by play. | Play to Act 3 and to a loss. | Act 3 is past what one session plays. Round 3 reached the loss by play. | Play them. |
| I ran the client's tests and typechecks in the lane. | Leave the lane untouched. | They write nothing, and the tree stayed clean. They show LN37 (4) holds. | Drop the line from What holds. |
| Finding 2 follows LN37 (5) over ask `T7-cover-wrapper`. | Leave it to the harness's ask. | Late notes outrank the brief, and the cards' boxes do overlap by 5 px. | Close it as the measure's. |
| Finding 1 is worst 2. | Worst 3, since it turns the Salt's one answer into a trap. | The total is right and Wren loses no health she could not see coming. The chip still says the opposite of what the light does. | Change the level in the fixer's list. |

## Late notes

I read LN1 to LN38 at the start, at each append to my notes and before finishing. The file did not change while I
worked.
