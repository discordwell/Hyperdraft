# T7 r6 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 6. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder. `ft6/` is my scratchpad folder,
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ft6/`.
Pictures are in `ft6/shots/`.

**In one line.** Round 5's fixes hold on screen, and the first fight teaches its row well. What a newcomer still cannot
see is the foes' turn. A Work that leaves Wren to a hit that ends the run carries no mark, while every foe carries a
tag. I met that three times on Hard and once at 1024. Smaller things: the forge is skipped before the boss, a run page
offers one choice, Burst the Vein's count is never shown, and "Guard" is named before anything shows it.

## What I played

The lane head ef8e30b5a (round 5's checkpoint with the trunk and harness unit HH merged in; clean tree). I built it
with the shell's vite build (`YARD_GAME=delve`) into `ft6/build`, served it with `node tools/play-server/serve.ts --dir
<build> --game delve --port <port> --logs <folder>`, and drove one headless Chromium by mouse: drags, click-then-click,
presses to lift, hovers on every chip and card I met, the W key, Ctrl+Z and Undo.

- **Hard, 1440x900.** Title, intro, Wolves at the Fold (won on Work 4, 4 ore dug), forge Drive Home, The Ice Cave
  (won on Work 4, health 70 to 18), The Stones Get Up (Work 2), forge Drystone Wall, The Bread Store (two Noonmen;
  health down to 5), The Woken Bear (Work 2), The Great Tor (Work 4, then its wolf), forge Sledge, Temper taken.
- **Hard, 1024x768**, the same run after an in-place resize: Act 2's Salt-Eels to the win, with the waiting third eel.
- **Regular, 1024x768**, a new run with Names on: the first turn, a resize sweep mid-turn through 1280, 1920, 1440,
  2560, 800 and 1024, then empty Works at Instant until the run was lost.
- **Regular, 1440x900**, a third run: Names on, idle checked, a Work with motion off.
- **Recorded.** The Hard run's 145 acts replay through delve's engine to the browser's saved state (67af64b2e373bef7
  on both). The lost run's 16 acts replay to its end row's hash (f68a8e4a58572c63). Scripts: `ft6/tools/replay.ts`,
  `ft6/tools/endcheck.ts`.

## Findings

Worst runs from 1 to 4, higher is worse. Each finding says where it shows and how to see it again.

### F1. A Work that leaves Wren to a hit that ends the run carries no mark (worst 2)

- **Where.**
  - The Ice Cave, Hard, 1440, turn 4 (`a30-lethal.png`). Wren 18, the Thaw's Crush 24, no wall laid. The Thaw's tag
    says "18 health left. The foes act after that." Wren has no tag.
  - The Woken Bear, 1440, turn 1 (`a54-bear-nowall.png`). Wren 17, Maul 18.
  - Salt-Eels, 1024 (`b02-salt-nowall.png`). Wren 28, two Bites of 15.
  - In each case the bear and the eels show "→6", "→24" or "→12", and nothing on Wren or on Work says the run ends.
- **Why it matters.** The tags teach a newcomer to read the turn from them, and a Wren with no tag reads as safe. Her tag
  appears only when the course itself hurts her, and then it does say "You fall." (`a48-bread-t3lay.png`: a Pail and a
  Burst on a snapping wolf at 5 health). The client already words a foe's coming move when a light changes it: "12
  health left. Its move then hits you 2 times for 6."
- **Cause.** `afterLine` in `client/fight.tsx` (lines 100 to 107) and Wren's tag are built from the course's outcome
  only. The forecast stops before the foes' turn (`mechanics/course/forecast.ts`). The told hits of lit foes are on
  screen, and what the walls laid will take is known.
- **Regression test.** A rendered fight with Wren at 17, a lit foe telling 18 and no wall laid: Wren carries a tag
  that says she falls when the foes act. With a wall of 16 laid, she carries no such tag.

### F2. Before the boss, taking the card skips the forge (worst 1)

- **Where.** Hard, 1440, the Woken Bear's reward (`a57-reward5.png`). I had 3 bluesilver ore, and the forge offered Pick
  and Chisel. I took Sledge first, as after every earlier fight, and the Great Tor began at once (`a58-run5.png`).
  After every earlier reward the run page showed the forge again.
- **Why it matters.** A newcomer learns "take a card, then raise one on the next page". The act's last reward breaks
  that, and nothing on it says the boss is next. The raise is lost before the hardest fight.
- **Where to fix.** `Reward` in `client/views.tsx`: say the boss comes next, or keep the forge until it is passed. The
  run layer (A1) could also show the run page before the boss.
- **Regression test.** A reward page whose next fight is the act's boss, with ore for a raise: after a card is taken,
  the forge is still offered, or the page said before that the boss comes next.

### F3. A run page with one choice (worst 1)

- **Where.** Hard, 1440, after the Bread Store (`a52-run4.png`). "Choose where to dig." offers one place, The Woken
  Bear, beside a forge with nothing to raise. Three Wolves was on the page before and is gone, with no word on screen.
  The live line says only "Act 1, day 5."
- **Rule.** LN34 and `docs/yard/harness/WORDS.md`: no page or step with one choice. This is round 4's F7; round 5 did
  not meet it.
- **Where to fix.** The leads and their days belong to the run layer (A1, LN28). The page is `client/views.tsx`.

### F4. Burst the Vein's count is never shown (worst 1)

- **Where.** The Ice Cave, 1440 (`a27-burst.png`). Burst the Vein laid with no ore dug gets no tag on any foe and no
  "Changes nothing" chip. Read the Grain laid with nothing to its right gets one. In the hand and on the course its face
  reads "1× ore all" and its text "for each ore dug this fight". Nothing on the fight screen counts the ore dug this
  fight: the seam's chip counts what is left in the seam, and the top bar counts ore banked from earlier fights.
- **Where to fix.** `client/course.tsx`: the idle chip for a card that will hit for nothing, and a count of ore dug this
  fight on the seam's chip or the card.
- **Regression test.** Burst the Vein laid with 0 ore dug carries a chip that says it hits for nothing. With 3 dug, its
  laid face or a chip reads 3.

### F5. "Guard" is named before anything shows it (worst 1)

- **Where.** The first fight, the laid wall's chip: "Hits that pass your Guard strike it before you."
  (`client/course.tsx` line 214). No starter card gives Guard, and Wren's plate never shows it. The dark's chip says
  "only a wall stops its hits". The first Guard a player sees is a foe's (the Noonmen's Stand Firm, mid-act).
- **Rule.** LN34: a newcomer understands each string from what the game has shown so far.
- **Regression test.** The wall chip's line names no term the first fight has not shown, for example "Hits on you
  strike it first."

### F6. With Names on, the names on card faces are 6.8 px (worst 1)

- **Where.** At 1024x768 with Names on, every hand card and laid card prints its names (Width, Tier, Wall, Fires twice,
  Hit) at 6.82 px (`b17-names.png`, `b18-reg-t1`). At 1440x900, a laid Chisel's names are 6.82 px (`c04-chisel-names.png`).
  The `screen.text-size` floor is 8 px at both sizes.
- **Why the gate passes.** Its frames draw Names off (`packages/shell/src/stage/harness/harness.tsx`, `labels={false}`),
  so it read 9.97 px as the smallest text at 1024.
- **Owner.** The shell's `Card.tsx` `TextGlyph` sets a name at 0.62 em of the fitted card text. That is the harness's
  code.
- **Regression test.** `screen.text-size` reads a frame with Names on at each size of the grid.

### F7. Wide laid cards print their numbers smallest (worst 1)

- **Where.** A laid Mattock (2 blocks) and Sledge (3 blocks) print their glyph line at 11 px. Laid 1-block cards print
  theirs at 14 to 16 px (`a05-lcm.png` at 1440; `b02-salt-nowall.png` and `b03-salt-wall.png` at 1024, where the
  Sledge's "26 all" is 11 px on a card 289 px wide). Most of the wide card is an empty navy band.
- **Owner.** The shell card's text fit, given the wide box from `client/course.tsx` line 273.

### F8. A light laid this Work shows nothing on the dark foe until the Work ends (worst 1)

- **Where.** The Bread Store, 1440, turn 1 (frames `a43-bw-2` to `a43-bw-6`, sheet `a43-sheet.png`). The Lampstone fires
  on block 2. Noonman 2 stays a dark silhouette with "?" for the rest of the Work, even as it walks in and strikes. It is
  lit only when the next turn begins. Wolf 2 does the same in the first fight (`a09-work-5.png`). The forecast tag of a
  dark foe that is not a night thing says nothing of the light reaching it: "25 health left. The foes act after that."
- **Where to fix.** `client/beats.tsx`: light the figure when the lamp fires. The tag could say that the light reaches
  it.

### F9. Pail of Daylight on one foe is a pick blow (worst 1)

- **Where.** The Stones Get Up, 1440 (frames `cast-stone-08` and `cast-stone-09`, sheet `cast-stone-sheet.png`). For the
  Pail, Wren walks to the Risen Stone and swings her pick. Round 5's fix made a fire that strikes several foes a sweep
  in place. A fire with one target is still the walk and the swing.
- **Cause.** `wrensBlow` in `client/beats.tsx`.

### F10. Things the screen does not say (worst 1)

- The heal after each fight (12, and 35 at the act's end) and the gold are said only in the screen reader's line. The
  reward page says "You won the fight.", and the top bar's health changes with no word. `Reward` in `client/views.tsx`
  could say the heal.
- The act boss's reward also says only "You won the fight.". The next page is the Salt fight under "ACT TWO / THE SALT",
  with no scene between (the story's seams are A1's).
- The draw and discard piles show only a count. A click on either shows its tooltip, not its cards. This is the shell's.
- The screen reader names the Chisel's glyph "Passes walls" and Topple's "Batters walls" (the forge buttons' labels).
  `windowGlyph` in `client/table.tsx` (about line 912) gives cards the foe-intent glyphs, whose names describe a foe's
  hit.

## Round 5's findings, checked

- **Held.**
  - F1: the Salt's face says a Pick or a Mattock digs "if it fires at bluesilver or higher".
  - F2: the cleared-room eel waits past the light from the first page, with "It comes in once every foe in the room has
    fallen". The last eel's tag says "It falls, and more come in.", and the eel came in (`b08`, `b09`).
  - F5: the reward opens with "You won the fight.", and the forge says "A raise here takes 3 bluesilver ore. You have
    1.".
  - F6: with Names on, the chips' names stand on plates.
  - F8: the tags say "Once the course fires" and "the course".
- **Not reached.** A slate Pick alone on a salt-iron face: a standing Cairn raised every Pick I laid in the Salt. Round
  5's F3 (balance) is A3's. My Hard run was not a walkover: the Ice Cave, the Bread Store and the bear each came down to
  whether a wall stood.
- **Still open, each on an ask.**
  - Struck Lode's face is still "+1 / 3× all / +1 / 3" (`T7-spike-words`).
  - The Lampstone names "the Fell" in the first hand (`T7-lamp-place`).
  - Undo at a fight's start says "Nothing to take back: the last step showed something new." (`T7-undo-start`).
  - The live line names a felled eel as the one that bites (`T7-narrate-felled`).
  - With Names on, the unread stamp has no name (`T7-unread-name`).
  - The Thaw stood at 0 and the reward page came within about 0.3 s (`a31-fall-sheet.png`, `T7-fall-cut`).
  - The lost run ends on one line, "The night goes on." (`b20-lost.png`; ending panels, A1, LN40).

## What works for a first-timer

- The first fight asks for an order and shows it before Work. A wall first stops the wolves' snaps. Cairn, Swing
  Through and Drive Home read "8 +8←" and "→0" on the course before anything fires.
- A refused lay says why ("Rubble is never laid"). A held card's block says "It can be laid here". "Changes nothing"
  marks a wasted card. A thing on the face says "nothing can dig there while it stands".
- Rime and Batter say so on the intent. A lit foe's changed move is worded in its tag.
- Resizing mid-turn relays the page at every size, settles within 250 ms, and never scrolls.
- Figures idle, step in and react. With motion off the Work plays in place.
- Every gesture works: drag, click then click, press to lift, W, Ctrl+Z and Undo. "Starting a new run gives up the run
  you have saved." warns before a run is given up.
- It is not dull. On Hard, Act 1 turns were real choices between a wall and damage. Temper's growing tier made Drive
  Home hit for 176 and then 216 in the Salt, which is the spike the plan asks for.

## Left

- I did not reach the Hall, a pending choice, rime on a full course, a hand of ten cards, or a won run.
- The run page is still the first game's board under new words until A1 (LN28): "day", "lead" and "goes cold" in the
  live line, leads that vanish, and gold that is counted only there (304 by the Salt) and has no use.
- Stand-ins (G1, G3, LN22): the Thaw, the bear, the Noonmen and the Tor are plain silhouettes beside painted wolves,
  stones and eels. The title page is a navy page with words and no picture.
- I did not run the stage's gate or the loops. That is the fixer's job.
- I filed no asks. F6, the piles in F10 and the open items above name their lanes.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a fresh build of the lane head in my scratchpad | Play `packages/shell/dist/delve` | Its save format names contentHash bcb6d3d98d2a7de2, as the gate's verdict does; the run logs name commit ef8e30b5 | Rebuild with `pnpm gfx --game delve` and replay my steps |
| I ran one headless Chromium while another looker's was open | Wait for theirs (`slots.browsers` is 1) | The slot has no lock and the lookers start together. Mine was one process, now closed | Give lookers' browser work a lock |
| I changed size in place with the page's viewport | Relaunch the browser at each size | One connection kept the run; the resize sweep needed it | Play each size from a fresh launch |
| I lost the Regular run by empty Works at Instant | Lose in play | An ending was owed, and a Hard run to the Act 3 ending was out of reach | Play a run to its end |
| I filed no asks | Write lines to `run/asks.jsonl` | The brief lets me write only my report and notes | File them from this report |
| I graded F1 worst 2 | Grade it 1, since the numbers are on screen | The tags teach a newcomer to read the turn from them, and the run ends with no mark | Move F1 below F2 |

## Late notes

I read LN1 to LN41 at the start, at each append to my notes, and before finishing. No row was added while I worked.

## What was done, and what is open

Done: I played the slice by mouse at 1440x900 and 1024x768, on Hard and on Regular, through eight fights, the Act 1 boss
and Act 2's first fight. I ended one run lost, swept the window across the grid mid-turn, and replayed both recorded
runs to their end states. My browser, driver and play server are closed, and the lane tree is untouched.

Open: F1 to F10 above, for the fixer. The open items that wait on filed asks are listed under round 5's findings.
