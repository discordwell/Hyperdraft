# T7 r1 p1: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1, part 1. My lens: does the slice do what the mechanic's rules
(`docs/yard/delve/mechanic/synthesis.md`), the T7 stage text and the owner's rows say. I changed nothing. Paths are from
the graphics lane's `yard/` folder unless they start with `docs/`.

**The build I played.** The lane at 7737df31d with the p0 fixer's uncommitted client changes. Its build,
`packages/shell/dist/delve`, was made at 10:21:58, after the last client edit (10:20:52). I served it with
`node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4975`.

**In one line.** The plan's worked encounter plays as written, and the first turn of every page session reads as the
rules say. After the first Work, the course's forecast is gone from the screen until the page is reloaded. This is the
worst finding. It takes away the price shown first (rules 2.3 and 2.10) on every turn but the first, and it also stops
the click-to-lay gesture.

## What I did

- **1440x900, Hard, by mouse.** I played Wolves at the Fold, won in 6 Works at 70 of 70, and used the forge and a
  reward. Then I played the Ice Cave (the harder fight), won it, and entered The Stones Get Up. On the way I reloaded
  and continued once, resized across the grid mid-fight, and set the motion level to Lively.
- **1024x768, Regular.** I played a new run and lost it on purpose with empty Works, which reached "The night goes on."
  with a way back to the title.
- **The worked example.** Plan section 9.1 on its own seed (`?hooks=1&seed=1000290`, Regular), laid by drag:
  - The first hand is the plan's: Drystone Wall, Cairn, Drive Home, two Picks and the Mattock.
  - Turn 1: Cairn on 1, Wall on 2, Drive Home on 3. The front wolf shows `→0` before Work.
  - Turn 2: Swing Through on 3, Drive Home on 4. The fight is won at 70 of 70.
- **A recorded run.** I played one run with no test hooks. `pnpm sim:runlog` read it: 1 run, 11 decisions, 0 refused.
- **How I played.** The pages ran with `?hooks=1` so I could read the legal keys and the forecast. Every action was a
  real drag, click or the W key. The driver and screenshots are in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/lr/`.
- **The gate.** `pnpm yard check --stage T7 --game delve --runs <scratch>`. Every gate and advisory passes. The band
  check `art.screens` fails 10 of 20 screens, as the p0 fixer reports.

## Findings

### 1. After the first Work, the forecast never shows again in that page session (worst 3)

These parts are gone from every turn after the first Work, in every fight, until the page is reloaded:
- the "after this Work" tags on Wren and on each foe;
- the face's dig chip;
- the rim's "This row wakes something";
- the click-a-card-then-a-block gesture.

The rules this breaks:
- Rule 2.3: before Work, each block shows what fires there, and the seam's face shows what a dig would take.
- Rule 2.10: the rim shows the price of the row before Work is pressed.
- LN31 (3) and LN32 (4): the order the fight asks for can be seen before it is paid for.
- The gesture table in `gestures.tsx`: "a click on the card, then on the block, too".

How to see it:
- **Worked example, turn 2.** The observation's forecast says both wolves fall (`turn.after.foes` hp 0, `won` true).
  No tag is drawn, and the page has no `[aria-label^="After this Work"]`.
- **Hard run, fight 2, turn 1.** The forecast says the Thaw goes from 112 to 88, and no tag is drawn. After a reload
  and Continue, the same row shows `→88`.
- **Hard run, fight 1, turn 3.** I laid a Pick on the face with an arrival owed. The screen shows no dig chip and no
  rim chip.
- **Click to lay.** On a first turn, clicking Cairn and then block 1 lays it. After one Work, a click on a card raises
  it, the blocks light nothing, and a click on a block lays nothing.

The cause, read in the code:
- The presented view's `fired` count is never set back to 0. `engine.tsx` `fold` adds one for each `fired` event, and
  `differ` does not compare `fired`.
- When the replay settles, `packages/shell/src/stage/timeline.ts` `settle` keeps the folded view unless `differ` reports
  a mismatch. So `fired` stays at the last Work's count.
- The forecast is drawn only while `fired === 0`. The gates are `fight.tsx` (`const after = fired === 0 ? ...`), which
  also feeds `Rim`, and `course.tsx` (`dig` and `aim`).

Why no check catches it:
- Each scripted frame loads a save, so `fired` is always 0 there.
- `engine.test.tsx` line 155 asserts that the folded view's `fired` equals the Work's count, and nothing asserts what
  the next turn shows.

The regression test to write: play a lay and a Work through the session and its replayer, then lay a card on the next
turn and assert the after tag, or assert that the settled view's `fired` is 0. The fix is the lane's. One way is to
fold the Work's last `row` event (`card: null`, the row cleared) to `fired: 0`.

### 2. A foe that shied from a light reads "Turned to stone" and "Hesitate" (worst 2)

How to see it: Hard, fight 1, turn 2. The third wolf came in to a standing Lampstone and lost its move. Its intent chip
is the stone glyph, and its tooltip reads "TURNED TO STONE / Hesitate: it loses this move."

What is wrong:
- Nothing turned it to stone. Rule 2.11 calls this shying, and only a Pail of Daylight turns things to stone.
- "Hesitate" is the chassis's intent name, from the first game's rules 56 and 57. LN31 (3) says nothing on screen uses
  the first game's words, and WORDS.md bars workshop words.

Where: `table.tsx` `intentOf` draws every lost move as `stone` with `tip: \`${i.name}: it loses this move.\``, and
`glyphs.tsx` titles the glyph "Turned to stone". When the screen cannot tell shying from stone (ask `T7-mech-about`),
the chip should name no cause.

### 3. The dig's take and the seam's ore are drawn under the card laid on the face (worst 2)

Rule 2.3 says the face shows what a dig would take. `course.tsx` `Block` draws the "Digs N ore" chip and the seam chip at
`face.y - 30` inside the block, and the laid card covers them.

How to see it: 1024x768, a fresh first turn. Lay Cairn, Wall, Swing Through, and a Pick on the face. `elementFromPoint`
at both chips returns the Pick, and on screen nothing says 4 ore. Finding 1 hides the same chip on every later turn.

### 4. A "next" word with nothing next shows nothing before Work (worst 2)

Rule 2.4 says that with nothing in the next block, the effect does nothing, "and the block says so before Work". The
module says so only in the Work's lines (`course/words.ts` `nothing` and `alone`). The client's forecast
(`turn.tsx`, `fireMarks`) draws only tiers and "×2".

How to see it: Hard, the Ice Cave, turn 3. Swing Through went on block 1 over the Cairn, with block 2 frozen. The
screen showed nothing wrong. The wall then fired once, not twice, and Wren lost 11 instead of 6.

### 5. No card face says the card stands (worst 2)

Rule 2.12 says every fight opens on what to build. At rest, the faces of Cairn and Read the Grain are the same: the same
window glyph, and the same line `1 +1 →→`. Lampstone and Hone carry no mark either. Only a hover says that one of them
stays for the fight.

L74 says combat is read by eye. Where: `table.tsx` `faceLine` and `windowGlyph`. The face line has a mark for a wall and
for a spike, and none for a card that stands.

### 6. A built thing's hover on the course does not say what it does (worst 1)

A standing Cairn, Wall or Temper hovers as "It stands here for the fight and fires at every Work." It does not say what
it does, so a player cannot read the course back. In hand and while laid, the card's own sentence shows. Where:
`course.tsx` `blockWords`, line 113.

### 7. One-line titles are cut too (worst 1, for ask `T7-card-name-ink`)

At 1024x768 the hand's one-line titles that shrink to fit are cut at the top as well as the two-line ones. Example:
LAMPSTONE at 12 px with a 12 px line box. Measured: `fs=12px lh=12px ov=hidden`. L140 says no control is ever clipped.
The ask names only two-line titles. It should name every title whose line box is its font size.

### 8. The Fell's state chips sit in the intent's row, not under their owner (worst 1)

L74 says a status is a chip under its owner. Rise is drawn under the plate, as the row says. Four marks sit beside the
intent, above the figure: the front foe, lit or in the dark, night thing, and snaps back. Lit and in the dark change in
a fight when a light is set down, so they are statuses by the rule's meaning. A foe then reads as a row of five chips,
with the intent among them. Where: `fight.tsx` `FoeHead` and `marksOf`.

### 9. A laid card shows its own tier's numbers, not the raised one's (worst 1)

How to see it: Hard, fight 1, turn 1, with Cairn first. The laid Drystone Wall reads `10 +5` and its tooltip says 10
health. The badge says it fires at bluesilver, and it stands at 16. A foe's result is shown by its after tag, but a
wall's health after the Work is shown nowhere. Rule 2.3 says that what is shown is what happens.

### 10. The figures have no tooltip (worst 1)

The T7 text asks for a tooltip on everything. Wren, the wolves and the Thaw carry none on the stage. Their plates do.

## What holds

- **The title.** It shows the title from the manifest and the hook's line.
- **The intro.** `intro.ts` matches the story's first two scenes (`bible/story.ts` `a1.intro` and `a1.call`). Wren and
  her goal are named, and Stowe is met.
- **The difficulties.** A new run is offered on Regular and on Hard. Hard's Rubble is named and explained on its hover.
- **The worked example (9.1).** Its hand, its two turns and the win at 70 of 70 all match the plan.
- **The Fell's rules on screen:**
  - the snap, forecast as `→64` when a hit lands before the wall;
  - the hidden intent behind the front foe;
  - the Lampstone moving beside the course;
  - the shy;
  - rime on the rightmost free blocks;
  - the full course's lay-over, which its hover explains;
  - the told arrival, with its chip and words.
- **Gestures.** Drag, the click on a laid card to lift it, the Work button, the W key (named on Work's keycap) and UNDO
  all work. A refused drop says why ("Mattock is already on block 3").
- **The reward.** It changes the next fight: the forge on the reward page raised Drive Home, and the raise showed in
  the next fight.
- **The run layer and the ending.** The run layer offers only real choices. The ending has a way back to the title.
- **Alive.** The figures walk in, step in to strike, flash and knock back when hit, and the plates wait for their
  figures.
- **Resizing.** From 1440x900 to 1280x720, 1024x768, 1100x900, 1920x1080 and back, it shows no blank frame, pop or
  jump. I screenshot each size at 0, 120 and 720 ms.
- **Recorded.** The recorded run replays with 0 refused.

## Left

- I did not reach a won ending by play. I read it only in `views.tsx` `Ending`: "You dug the sun back up."
- I did not check the OFF and Light motion levels by eye. `gfx:input`'s start spec covers them.
- I did not reach the Salt or the Noon Hall.
- The Work's pacing (3.9 to 5.8 s at Normal in my timings) and whether the slice is dull are the screen and first-timer
  lenses' to judge.
- These are filed or routed already:
  - the play server's chooser of "As decided" and "Ring and a half" (`T7-play-chooser`, `T7-variant-titles`);
  - the chassis narration's "Starving Wolf 4", "lead" and "day" in the screen reader's lines (LN35's ask to harness,
    `T4-tier-word`);
  - the stand-in foes, such as the Thaw (G1);
  - the run layer of the story (A1, LN28).
- The `screen.pending-choice` gate passes with nothing to check. Delve's fight has no pending choice
  (`T7-plants-no-choice`). L100 holds by having no pending choice at all.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I read legal keys and forecasts through `?hooks=1`, and made every action by mouse or key. One run went without hooks, for the record. | Play blind, with no hooks. | Hooks pages record no run. The forecast numbers proved finding 1 against the screen. | Replay the steps with no hooks. Finding 1 shows by eye on turn 2 of the worked example. |
| Finding 1 is worst 3. | Worst 2, since the first turn of each session shows the forecast. | The price shown first is the course's core promise (2.3, 2.10). It is gone on every later turn. | Lower it in the fixer's list. |
| The intro's one CONTINUE is not an LN34 violation. | Call it a page with one choice before the game. | LN33 requires the intro over a new run. It is a story panel, not a chooser. | Raise it as a finding. |
| The Fell's marks above the figure are a finding at worst 1. | Pass them as traits, not statuses. | Lit and in the dark change in a fight. L74 says under its owner. | Drop finding 8. |
| I filed no asks. The fixer amends `T7-card-name-ink` (finding 7). | File it now. | The brief lets me write only my report and notes. | `pnpm yard ask`. |

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.
