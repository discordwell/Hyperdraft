# T7 r2 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 2, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`), the T7 stage text, L74, L100, L140, B5.13-resize and the
late notes placed at T7. I changed nothing. Paths are from the graphics lane's `yard/` folder unless they start with
`docs/`. `<scratch>` is this session's scratchpad folder, and my screenshots are in `<scratch>/lr2/shots/`.

**The build I played.** The lane at 8bdc8dd32, which is clean. The lane's own `packages/shell/dist/delve` was built at
11:51, before the trunk merge at 11:57 changed the shell. So I built the same head into the scratchpad
(`YARD_GAME=delve vite build --outDir <scratch>/lr2/dist`). The recorded runs name the build `8bdc8dd3`, not dirty.
I served it with `node tools/play-server/serve.ts --dir <scratch>/lr2/dist --game delve --port 4991`.

**In one line.** The turn plays as the rules say, and the worked example 9.1 plays exactly as written. Two defects reach
every player. Each fight won shows a row of live buttons named by action ids ("TAKECARD", "SKIPCARD", "MECH") over the
course. Pressing W while the new run's intro is up works the hidden first turn.

## What I did

- **1440x900, Hard, by mouse, no hooks (recorded).** I played the title, the intro, and Wolves at the Fold (won in 3
  Works). I forged Drive Home and took Pail of Daylight. Then I played The Stones Get Up (won), took Set a Prop and
  forged the wall. Then the Ice Cave, the harder fight (won). Then I took Raise the Fold and played The Woken Bear (won).
  During the bear's last Work I resized the window to 1024x768, 1920x1080, 1280x720 and 1440x900.
- **1024x768, Regular, by mouse.**
  - The worked example 9.1 on its seed (`?hooks=1&seed=1000290`). The bad order of 9.1 forecasts Wren at 58, which is
    two snaps. The good order wins on turn 2 at 70 of 70, as written.
  - The intro defect, reproduced with hooks and again without hooks (recorded).
- **Scripted frames, then played by mouse from them** (`?hooks=1`, `__yard.loadSave` and `place`):
  - `tor`: three Works, including the batter intent;
  - `salt-row`: Ravenous;
  - `hall-8-row`: eight blocks and nine cards at 1024;
  - `example-2-start`: three times, for finding 1;
  - `reward`, `reward-raised` and `run` at 1024;
  - `ending-won` and `ending-lost`.
- **The record.** `pnpm sim:runlog <scratch>/lr2/logs` read 2 runs and 58 decisions, with 0 refused.
- **The gate.** I did not run it. See Left.

## Findings, worst first

### 1. Every winning Work shows live buttons named by action ids over the course (worst 3)

How to see it:
- **1440x900.** Win Wolves at the Fold with the W key. For about 1.5 s, while the blow lands, a row of nine buttons
  stands across the course and the Work button: `TAKECARD TAKECARD TAKECARD SKIPCARD MECH MECH MECH MECH MECH`. See
  `17-work3-0.png`.
- **1024x768.** Open the frame `example-2-start` and lay Swing Through on 3 and Drive Home on 4. Press Work. Four
  buttons cover WORK and Drive Home. See `76-leftover-2.png`. The same row shows in every winning Work I played (five
  fights), and in `74-rs-0-1024-0.png` during a resize.
- The buttons are enabled. Their keys are the reward's: `takeCard:delve_muffle` and so on. A click on one during the
  replay took nothing, so they are dead controls while they show.

The rules and rows this breaks:
- LN34 and `WORDS.md` rule 7: no id reaches the player.
- The T7 text: "a part not built yet is absent, never a dead control".
- L140: the row lies over the course and the Work button.

The cause, read in the code: `games/delve/client/fight.tsx` lines 329 to 383. `others = m.legal.filter((x) =>
x.action.t === "inner")` reads the newest model's legal actions. While the fight is still being presented, those are
the reward's. Each one is drawn as an `ActionButton` labelled `x.key.split(":")[0].toUpperCase()`.

The regression test to write: replay a winning Work through the shell's replayer. While the presented view is still the
encounter, the fight page holds no button for an action the encounter does not offer, and no label is a key.

### 2. Pressing W while the intro is up works the hidden first turn (worst 3)

How to see it, at 1024x768 with no hooks:
1. Open the title and choose New run, then Start. The intro covers the screen.
2. Press W.
3. Wren goes from 70 to 54 behind the intro, and the first hand goes to the discard pile.
4. Press Continue. The first thing the player sees is turn 2, with three wolves and 54 of 70 health.

Evidence:
- The run log `r-3ef5a646-...jsonl` records act 1 as `work` at 2525 ms with no `look`.
- Undo cannot take it back: "Nothing to take back: the last step showed something new."
- Screenshots: `79-nohooks-intro-w.png` and `80-nohooks-after-intro.png`.
- On the worked example's seed, this throws away 9.1's own first hand (`53-after-intro-hidden-work.png`).

What it breaks:
- The story's first minute (T7 text, LN33).
- "The mechanic's turn, by its own gestures": a turn is worked that the player never saw.
- Rule 2.3: what is shown is what happens.

Where: `packages/shell/src/app/App.tsx` `onKey` returns early on `screen !== "game"` and on an open drawer, but not
while `shell.intro` is open. So `views.keys` reaches delve's `fightKeys`. Ctrl+Z goes through the same path. This is the
shell's path, so the fix is an ask to harness. The game cannot see the intro from its model. The regression test: with
the intro open, a W keydown sends no act.

### 3. The forecast leaves out a lost move: a shy or a foe turned to stone (worst 2)

Rule 2.3 says that before Work each block shows what will happen, and "what is shown is what happens". The text game's
forecast prints each shy. LN31 (3) and LN32 (4) ask that the order the fight asks for can be seen before it is paid for.

How to see it:
- **Hard, The Stones Get Up, turn 1.** Lay Cairn, Drystone Wall, Pail of Daylight and a Pick. Before Work the stone's
  intent still reads Crush 17. Its after tag reads "37 health left. The foes act after that." The Work then turns it to
  stone, it loses its move, and Wren stays at 68. See `22-f2t1-laid.png`.
- **Hard, Wolves at the Fold, turn 1.** Lay a Lampstone with a wolf in the dark. Before Work nothing says the wolf will
  shy. After the Work it shies and loses its next move. See `10-t1-laid.png`.

Where: `games/delve/client/turn.tsx` `outcomeOf` keeps only each foe's hp and block from `forecastWork`'s `after`. The
lost move is in that state too, as the foe's intent with `hesitate`, but it is dropped. The intent chip, or the after
tag, should show the lost move before Work.

### 4. Nothing says that a thing built on the face covers the seam (worst 2)

Rule 2.9 and promise 19 say that a thing built on the last block covers the face, so where a wall goes is a choice about
the seam too.

How to see it:
- **Before the Work** (1024x768, 9.1's seed, turn 1): lay the Drystone Wall on block 4. The face's chip still says
  "The seam's face. A Pick or a Mattock laid here digs ore instead of hitting." See `56-we-bad-order.png`.
- **After the Work:** the seam's ore chip is gone. The block's hover names the wall and the rings, and nothing says that
  the seam still holds 4 ore under it. See `57-wall-on-face-t2.png`.

A player cannot see the choice before making it, and cannot see the seam afterwards. Where: `course.tsx` `FaceMark` and
`blockWords`. The regression test: lay a wall on the face, and the face's words say it covers the seam. After the Work,
the covered seam still shows its ore.

### 5. A standing wall's mend is not forecast, and its hover reads at its own tier (worst 1)

This is what is left of round 1's finding 9. That fix covers a laid card, not a thing that stands.

How to see it: Hard, the Ice Cave, turn 2. A forged wall stands behind a Cairn.
- Its chip reads 16. Its block's mark says it fires at salt-iron.
- Its hover says "Stays on its block as a wall with 16 health. At each later Work it gains 8 health".
- The Work mends it 12, by salt-iron.
- Nothing before Work shows the 12 or the health after it.

Rule 2.3 says that what is shown is what happens.

### 6. A dragged Rubble: the block invites it, then its tooltip covers the refusal (worst 1)

How to see it: 1440x900, Hard, fight 1, turn 1. Drag Rubble over block 1 and hold it there for about a second.
- The block's tooltip says "Drag a card here to lay it."
- Drop the card. "Rubble is never laid" shows for about 3 s, but the block's tooltip stands over it, and only its last
  letter shows. See `07-rubble-mid.png` and `07-rubble-after.png`.

LN31 (3) asks that a refused row says why. Here it does, under a tooltip.

### 7. Status and figure words repeat themselves (worst 1, LN34)

- The Rise tooltip reads "RISE / Rise: each point adds 1 to every hit this foe makes, for the rest of the fight". It
  repeats its name, and it ends without a period. Ravenous does the same.
  - Source: `games/delve/content/statuses.ts` `note`, which the client shows as the line.
  - The content is gameplay's. The client can drop the name, or the fixer can file an ask.
- The Thaw's figure tooltip says "Breath of Rime" twice: "Breath of Rime: hits you for 8. Breath of Rime: freezes the
  last 2 free blocks…". The cause is `fight.tsx` line 350, which joins the chips' tips.

### 8. Two things have no tooltip (worst 1)

The T7 text asks for a tooltip on everything. These two have none:
- The reward page's Skip.
- The figure of a told arrival, the dark wolf waiting past the light. Its chip (`→|20`) has a tooltip.

### 9. A noise arrival changes size when another foe falls (worst 1)

Round 1's F7 fix sizes each place for the fight's pack, its foes plus its waves (`table.tsx` `packOf`). That count leaves
out an arrival the noise brings in.

How to see it: Hard, The Stones Get Up.
- The woken wolf stands about 415 px long beside the stone (`27-f2t3.png`).
- It grows to about 465 px once the stone falls (`30-f2t4.png`).
- That is 1.66 times the same wolf in fight 1 (`05-fight1-t1.png`).

The screen lens may own this one.

### 10. The bear's stand-in reads as built from boxes (worst 1, LN9 and LN7)

The Woken Bear's stand-in has a slab body on four straight rectangular legs (`72-bear-t1.png`). LN9 says to build no
creature from boxes, and LN7 makes every stage that draws a thing check it against that list.

Where: `art.tsx` family `beast`, at `heft: 1`. The same family draws the Heat-Hungry. G1 paints it later, but until then
the stand-in should be an organic silhouette.

### 11. Set a Prop is offered on the Fell (worst 1, a rules conflict)

The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks. Synthesis 13.6
says: "the Fell stays at four blocks and its pool holds no prop". Section 3 (T5 r4) says: "Every kind can be offered as a
reward". The two rules disagree, and the offer comes from the content pack, which is gameplay's. This is for an ask, not
for the client.

## What holds

- **The title and the hook** come from the manifest.
- **The intro** names Wren, says what she is doing, and names Stowe, as `bible/story.ts` `a1.intro` and `a1.call` have
  it.
- **The difficulties.** Regular and Hard. Rubble's hover explains it where it is first seen (LN32 (3)).
- **The worked example 9.1** plays move for move: the hand, the forecast of both orders, both turns, and 70 of 70.
- **LN31 (3), the first-timer's checklist:**
  - A card's width shows on its face as one block glyph for each block. The Mattock shows two.
  - Rime and batter show on the intent with their own chips and words. Reach is drawn by `intentOf`. I did not see a foe
    that reaches.
  - Cards are laid by drag, and click-to-lift and Undo work. Work works by click and by the W key.
  - A refused lay says why: "Mattock is 2 blocks wide, so from block 4 it runs past the course's 4 blocks".
  - Nothing on the fight's face uses the first game's words. Finding 1's ids and the screen reader's narration are the
    exceptions; the narration is routed.
- **The forecast on every turn.**
  - Round 1's finding 1 is fixed: after tags, dig chips, the rim and "Changes nothing" show on every turn I played.
  - So do the snap's price, "It falls before the foes act", and the rim's heavier arrival (20, then 26).
- **These rules play as written:**
  - Guard first, then walls (rule 2.8): "0 into Guard, 8 taken by your walls".
  - A wall at no health breaks and frees its block.
  - The full course's lay-over says so on hover and before the Work.
  - The Fell's Lampstone moves beside the course.
  - A won fight cancels what the noise told: "What stirred in the dark never came".
  - The draw is two more than the blocks, six and then seven with a prop.
- **L74.** Intents are a symbol and a number. Statuses and marks are chips under their owner, inside the plate. Sentences
  sit behind a hover.
- **L100.** Delve has no pending choice, so nothing hides the hand.
- **L140.** No control fell off screen on the reward, run, Hall-8 or deck pages at 1024. The deck drawer scrolls in its
  own box. Finding 1's row is the exception.
- **B5.13-resize.** During a Work I resized 1440 → 1024 → 1920 → 1280 → 1440, with shots at 0, 120 and 500 ms at each
  size. No frame was blank, nothing popped, and nothing jumped. The page went on to the reward. See `74-sheet.png`.
- **The reward changes the next fight.** The forged Drive Home fought at bluesilver in the next fight.
- **The ending either way.** "You dug the sun back up." and "The night goes on." both offer Back to the title. I saw
  them as frames only.
- **Recorded.** 2 runs and 58 decisions replay, with 0 refused.

## Left

- **I did not run the gate** (`pnpm yard check --stage T7`).
  - `verdicts/T7.json` is stale: every screen check examined 0 because the facts module changed with the trunk merge.
  - Making new facts means `pnpm gfx`, which writes the lane's outputs. That is not my path.
  - The fixer's run of the loops decides `screen.*` and `art.screens`.
- **I did not reach these by play:** the Great Tor's whole fight, the Salt, the Hall and a won ending. I saw them through
  frames.
- **I did not check the motion levels by eye.**
- **Already filed, so not repeated here:**
  - the play server's chooser of "As decided" and "Ring and a half" (`T7-play-chooser`, `T7-variant-titles`);
  - the ≡ button with no tooltip (`T7-settings-tip`);
  - a glyph and its number split across lines, such as the Mattock's "4" and Drive Home's "12" (`T7-glyph-break`);
  - the dark double behind a walking figure, seen in `11-sheet.png` frame 1 (`T7-keyline-walk`);
  - no tooltip on Hard, and New run replacing a save with no warning (`T7-title-pages`);
  - the narration's "Starving Wolf 2", "HP", "lead", "day", "upgraded" and gold (LN35's ask to harness, `T4-tier-word`);
  - the forge offer naming the card bare (LN36 (1), A1);
  - the stand-in foes: the Thaw, the Tor, the bear and the Noonman (G1, LN22);
  - the run layer of the story's own (A1, LN28).
- **The intro's 130 words, and the newcomer words in hovers** ("bluesilver", "the seam's face", "rings") are the
  first-timer lens's.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the lane's head into the scratchpad and played that build. | Play the lane's `dist/delve`. | That build is from 11:51. The trunk merge at 11:57 changed the shell (App, store, hooks, Stage). | Rebuild with `pnpm client:build --game delve` and replay. |
| Findings 1 and 2 are worst 3. | Worst 2 each: finding 1 lasts about 1.5 s, and finding 2 needs a key press. | Finding 1 shows on every win, with ids on enabled buttons (LN34 rule 7). Finding 2 loses a turn and 16 health that cannot be undone, before the first fight is seen. | Lower them in the fixer's list. |
| Finding 2 goes to harness as an ask. | Guard it in delve's `fightKeys`. | The intro flag lives in the shell's snapshot. The game's model cannot see it. | A client guard, if the shell passes the intro flag. |
| I used scripted frames for the Tor, the Salt, the Hall and the endings, then played turns from them by mouse. | Reach them by play. | Three acts by mouse did not fit the time. The frames are the client's real pages. | Play a full run to the Tor. |
| The intro's single Continue is not a `WORDS.md` rule 8 violation. | Report it as a page with one choice. | LN33 requires the intro, and round 1 made the same decision. | Raise it as a finding. |
| I filed no asks. The fixer files them for findings 2, 7 and 11. | File them now. | The brief lets me write only my report and notes. | `pnpm yard ask`. |

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.
