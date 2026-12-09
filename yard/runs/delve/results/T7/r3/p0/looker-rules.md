# T7 r3 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 3, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2 and 3), the story bible, the T7 stage text, L74,
L100, L140, B5.13-resize and the late notes placed at T7. I changed nothing. Paths are from the graphics lane's `yard/`
folder unless they start with `docs/`. `<scratch>` is this session's scratchpad folder; my screenshots are in
`<scratch>/lr3/shots/`.

**The build I played.** The lane at bee566043 (checkpoint T7 r2), which is clean. I built that head into
`<scratch>/lr3/dist` with `YARD_GAME=delve vite build` and served it with the play server. The recorded runs name the
build `bee56604`.

**In one line.** Round 2's two worst defects are fixed: no reward buttons show during a winning Work, and W under the
intro does nothing. The turn plays as the rules say. Four forecast and intent gaps remain, each of which tells the
player something other than what the Work does next.

## What I did

- **1440x900, Hard, by mouse, no hooks (recorded).** I played the title, the intro and all of Act 1:
  - Wolves at the Fold (won in 2 Works, at 70 of 70);
  - The Bread Store, the Ice Cave (the elite), The Stones Get Up and The Woken Bear;
  - The Great Tor (won on turn 5).
  
  Along the way I forged six cards and took Burst the Vein, Set a Prop, Struck Lode, Raise the Fold, Pail of Daylight
  and Light the Room. Then I played into Act 2's first fight (Salt-Eels) and worked empty rows until Wren fell, to see
  the losing ending.
- **1024x768, Regular, by mouse, no hooks (recorded).** I played the title, the intro and Wolves at the Fold (won on turn
  4). I took Sledge and opened The Stones Get Up. During the first Work I resized the window 1024 → 1440 → 1280 →
  1920 → 1024, with shots at 0, 120 and 500 ms at each size (`74-sheet.png`).
- **The record.** `pnpm sim:runlog <scratch>/lr3/logs` read 2 runs and 117 decisions, with 0 refused.
- **The code.** For each finding I read the client and module code that draws it.
- **The gate.** I did not run it. See Left.

## Round 2's findings, checked again

| r2 | Now |
|---|---|
| 1. Reward buttons named by ids during a winning Work | Fixed. Six winning Works showed only the laid cards and Work. |
| 2. W under the intro works the hidden turn | Fixed. W and Ctrl+Z under the intro left Wren at 70 and the hand whole. |
| 3. The forecast leaves out a lost move | Fixed for a shown foe. Shy (Wolves t1, Tor t4) and stone (Tor t3) say "It loses its move". It is still missing for a foe whose intent is not shown (finding 1). |
| 4. A wall on the face | Not played. The Fell's Lampstone on the face keeps the seam's chip, which is right, since it moves off the course. |
| 5. A standing wall's mend | Fixed for the drystone wall (→15, →24, →64). It is still missing for a flat Raise the Fold (finding 6). |
| 7, 8. Status words; Skip and told-figure tooltips | Fixed. |
| 9, 10. A noise arrival's size; the bear's stand-in | Fixed. The bear is now one rounded mass. |
| 11. Set a Prop offered on the Fell | It is still offered, twice in this run. Ask `T7-prop-on-fell` is open. |

## Findings, worst first

### 1. The forecast leaves out what a light or a stone does to the foes' next hits (worst 2)

Rule 2.3 says what is shown before Work is what happens. Rule 2.11 says that in the Salt, a light puts a Ravenous
thing back to sleep. LN31 (3) asks that the order the fight asks for can be seen before it is paid for.

How to see it:
- **The Salt** (Act 2, Salt-Eels, Hard). Each eel shows Ravenous 3 and the intent "Bite: hits you for 15". Lay a
  Lampstone on block 1 and a Pick on block 2. Before Work, the intent still reads 15, and the after tag reads "42 health
  left. The foes act after that." (`63-salt-lamp.png`). The Work lights the eels and removes Ravenous, and the eel bites
  for 12 (`65-salt-t2.png`).
- **The Fell** (the Great Tor, turn 3). Lay a Pail of Daylight with a wolf that came in this turn. The forecast says
  "1 health left. The foes act after that." The Work turns it to stone: "Starving Wolf 2 turns to stone and loses its
  next move." On the next turn its intent is Hidden, so nothing on screen shows the stone.

Where: `games/delve/client/turn.tsx` `outcomeOf` (lines 71 to 90) keeps each foe's hp, Guard, down and `lost`.
- `lost` needs a shown intent with `hesitate` both before and after the Work. A foe that came in this turn, or one in
  the dark, never gets it.
- The hit as it will land is in the after-state's intent, and it is dropped.

The regression test: in the Salt, lay a Lampstone before a Ravenous foe. Before Work, its intent or its after tag shows
the bite as it will land (12, not 15).

### 2. A card to the right of the winning blow shows no mark, and the face still promises a dig (worst 2)

Rule 2.3 says that before Work each block shows what will fire there.

How to see it: Hard, the Ice Cave, turn 3, on five blocks after a prop. Lay Read the Grain on 2, Swing Through on 3,
Drive Home on 4 and a Pick on 5, which is the face.
- Blocks 1 to 4 show their fire marks. Block 5 shows only the seam's chip: "The seam's face. A Pick or a Mattock laid
  here digs ore instead of hitting." (`31-ice-t3-laid.png`).
- Drive Home fells the Thaw, and the fight ends. The Pick never fires and digs nothing. The ore stays at 1. The
  narration says so: "The fight is over, so the card to the right does not fire."
- Drive Home's "×2" from the Swing Through is dropped without a word. A told arrival's chip on a winning row still says
  "It comes in next turn or the turn after" (Wolves t2, the bear t2).

Where: the module emits `unfired` (`mechanics/course/words.ts` line 190). The client's `idleOf` (`turn.tsx` line 96)
reads only `nothing` and `alone`, so no block is marked.

The regression test: forecast a row whose block 4 wins the fight. Block 5 is marked as not firing, and the face's chip
does not promise a dig.

### 3. A foe that will not live to act shows "Hit 0", and its sentence says "Slam: hits you for 0." (worst 2)

How to see it: Hard, the Great Tor, turn 5, at rest. The Tor is at 37, and what stands (Struck Lode, the wall and Raise
the Fold) fells it before it acts.
- The intent chip reads Hit 0. Its hover reads "Slam: hits you for 0." (`58-tor-t5.png`).
- The after tag reads "It falls before the foes act". The Slam as written is 26.

Core's rule 155 (`packages/core/src/plan.ts` `intentView`) zeroes the parts of an action that does nothing now and gives
the reason in `IntentView.nothing`. Delve's client never reads `nothing`, so the hover states a false hit instead of
saying the foe will not live to act. The owner's row L74 puts sentences behind a hover, and this sentence is wrong.

The regression test: a foe that the standing things fell before it acts. Its intent's words say why it does nothing.
They do not say "hits you for 0".

### 4. Act 2 starts with nothing on screen to mark the seam (worst 2; round 2 fixer's open 3, raised again)

How to see it: win the Great Tor and take the reward. The next page is the Salt-Eels fight, in a new place with a
five-block course. Nothing on screen says that Act 1 is over or that this is the Salt (`62-after-act1.png`).

The engine has the seam. Its log holds "ACT TWO: THE SALT. Act 2, day 1." The client reads it only into the screen
reader's narration. The story bible's `a1.close` ("Stone Again") and LN13 (8) put a cutscene at each seam. The T7 text
says the run layer shows "as far as the engine has it", and this part is in the engine.

The regression test: a step that crosses into Act 2 draws the act's name on the page before the fight, or over its
start.

### 5. A frozen block's words give one turn too many (worst 1)

How to see it: Hard, the Ice Cave. The Thaw's intent on turn 1 reads "freezes the last 2 free blocks of your course
until after your next turn". That is right when read on turn 1.
- On turn 2, blocks 3 and 4 are frozen, and each says "Nothing can be laid here until after your next turn."
- On turn 3 both are free.

During the turn the rime holds, "your next turn" is one turn too far. Where: `client/course.tsx` lines 89 and 147.

The regression test: on the turn the rime holds, a frozen block's words say it thaws after this turn.

### 6. A flat Raise the Fold's coming stand is not forecast (worst 1)

How to see it: Hard, the Woken Bear, turn 2. Raise the Fold lies flat.
- The Work stands it again with 13 health and hits the bear for 13. The bear's after tag counts the 13 ("48 health
  left").
- The Fold shows no "→ 13". Its hover says only "It stands again at the next Work."

Rule 2.5 says it mends at the next Work and stands again. Where: `client/course.tsx` line 162 draws the wall-after chip
only for `!s.flat`. The forecast's `walls` already has the Fold standing after the Work.

The regression test: with a flat Raise the Fold on the course, the forecast shows the health it stands with.

### 7. A fight that opens on a tell gives no reason for it (worst 1; round 2 fixer's open 6, still there)

How to see it: The Woken Bear and the Great Tor, both on Hard. Each opens with a wolf told at the edge before any card is
laid. This is the act's count carried in, and it follows rule 2.10. The told chip says only "It comes in next turn or
the turn after, with 20 health."

The noise module's text-game words already carry the reason: "The noise of your earlier fights in this act still
carries here." (`mechanics/noise/index.ts` line 308). The client does not show it.

The regression test: a fight opened by the act's count has the reason in its told chip's words.

## What holds

- **The first minute.**
  - The title and the hook come from the manifest.
  - The intro names Wren and what she is doing, and names Stowe, as the story's first scenes have him.
  - Regular and Hard are both offered. Hard's Rubble explains itself where it is first seen.
- **The turn by its own gestures.** Cards are laid by drag, lifted back by a click, and worked by the Work button or W.
  - A refused lay says why: "Cairn stands on block 1".
  - A Mattock dropped on the last block is laid across the last two.
- **These rules play as written, and the forecast matched every Work I checked:**
  - width as cost; the draw of blocks plus two (six, then seven after a prop);
  - up to two built things in the first hand;
  - tiers from the Cairn and Read the Grain, up to roots-metal;
  - Swing Through's double fire, and Drive Home counting each fire before it;
  - Guard first, then walls, the one nearest the foes first; a drystone wall breaking and freeing its block;
  - a flat Raise the Fold, and the Fold mending and hitting;
  - snaps, including two from Struck Lode and the dig (Wren forecast at 38, and 38 it was);
  - Struck Lode's ore hits against Guard (forecast 11, and 11 it was);
  - Burst the Vein counting Lode's ore;
  - the face, digs and a dry seam;
  - a prop moving the face to block 5;
  - rime;
  - the Fell's dark, light and shy; the Lampstone moving beside the course;
  - Noonmen lit but not shying;
  - an arrival shying from a standing light;
  - heavier arrivals at 20, 26, 32, 38 and 44;
  - the act's count opening the bear's fight with a tell;
  - a won fight cancelling what was told;
  - the forge up to the place's metal, at 3 ore, more than one raise a reward, and offered on the run page when skipped;
  - the Salt's five blocks, its Ravenous and the light ending it.
- **L74.** Intents are a symbol and a number, and the batter and rime flags show on the intent. Statuses and marks are
  chips under their owner. Sentences sit behind a hover. Finding 3 is the exception.
- **L100.** Delve has no pending choice, so nothing hides the hand.
- **L140.** No control was cut off on the title, the intro, any fight, the reward, the map or the ending, at 1440 or at
  1024.
- **B5.13-resize.** During a Work I went from 1024 to 1440, 1280, 1920 and back to 1024. No frame was blank, nothing
  popped or jumped, and the Work went on. The dark double behind a walking figure shows in one frame, as filed in
  `T7-keyline-walk`.
- **The endings.** "The night goes on." with Back to the title, reached by play. The winning ending lies past Act 3,
  which I did not reach.
- **Recorded.** 2 runs and 117 decisions replay, with 0 refused.
- **LN25.** `engine.tsx` keeps `marks` and `opening`.
- **LN31 (1).** `docs/yard/delve/style/packet-print.md` exists.
- **LN31 (2).** No ask to graphics is open.

## Open, worst first

1. Whether the Pail's stone on a wolf that came in this turn costs it its next move. The engine says it does, but the
   wolf fell before it could act, so I did not see it (worst 1).
2. I did not play the worked example 9.1 again this round. Round 2 played it move for move, and nothing since
   changed the module (worst 1).

## Left

- **I did not run the gate.** The verdict at bee566043 (`verdicts/T7.json`) passes every screen gate and both advisories
  on 245 pages. `art.screens` (band) is out on 11 of 20 screens. Running the gate writes the lane's verdict file, which
  is not my path.
- **Not checked by eye:** the motion levels; round 2's Rubble drag and wall-on-face fixes, by play.
- **Already filed or routed, so not repeated as findings:**
  - Set a Prop on the Fell (`T7-prop-on-fell`);
  - Continue after a loss reopens the loss (`T7-title-pages`);
  - the keyline ghost (`T7-keyline-walk`);
  - Drive Home's number broken onto a second line (`T7-glyph-break`);
  - the play server's chooser (`T7-play-chooser`);
  - the narration's "HP", "day", "upgraded" and gold (`T4-tier-word`, the chassis text);
  - the forge offer's card name and the rule id in `canPlay` (LN36, A1);
  - the stand-in foes (G1);
  - the run layer of the story's own, and gold with no use (+15 to +100 a fight; LN28, A1).
- **Story lines.** The story's fight openings and closes and the boss's two lines are not on screen. Under LN34 they
  wait for the stage that rewrites each one for the screen.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played both sizes in one browser by resizing it. | Run two browsers at once. | `slots.browsers` is 1, and another looker's browser was running. | Play 1024 in a second browser. |
| I built the head into the scratchpad. | Play the lane's `dist/delve`. | That build is from 13:17, 4 minutes before the checkpoint commit. Building it again would write the lane's outputs. | Play the lane's dist. |
| Finding 4 is a finding, though round 2's fixer chose not to build the seam. | Leave it in the fixer's open list. | The slice now plays across the seam. The engine has the act line, and the T7 text asks for the run layer as far as the engine has it. | Drop it to open with the fixer's reason. |
| Findings 1 to 3 are worst 2. | Worst 3 for finding 3, since it is the boss's intent. | Each one misstates the coming turn, but none costs health the player could not see coming. Finding 1 shows a bigger hit than lands, finding 2 costs ore, and finding 3's after tag is right. | Change the levels in the fixer's list. |
| I filed no asks. Every finding is in the lane's own client. | File asks. | The brief lets me write only my report and notes. | `pnpm yard ask`. |

## Late notes

I read LN1 to LN36 at the start, at each append to my notes and before finishing. The file did not change while I
worked.
