# T7 r4 p0: looker-rules

Stage T7 (the slice) of `beast`, round 4. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, head `7029e7b9c`, a clean tree: round 3's fixer, its checkpoint and the trunk's merge). I
changed nothing in the lane. Paths are from the lane's `yard/` unless they start with `docs/`. Shots, tools and replays are
in my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r4/p0/looker-rules/`.

## In one line

Round 3's build plays from the title to both endings, and round 3's mends hold: the END TURN tooltip no longer sticks, an
intent under Shut shows the cage, and the plan draws a Hard room's trophy. The worst defect is the one the owner hit
(LN152 to LN156). The soft lock is still in this build: the owner's run replays into the same spiral, and I reproduced it
on Hard. Second, a course plotted on the plan is lost whenever the player enters an Unknown room.

## What I played

The build: a copy of the lane's `packages/shell/dist/beast` (`build.json` `7029e7b9`, the gate's own build), served from
my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click, or a drag of a card onto its thing.

- **Run 1, Regular, won.** At 1440 by 900: the cover, NEW RUN, START, the intro's three pictures, the Drain (won on turn
  4, with one hold), Hold the Door taken, Nan's scene, the plan, and a plotted course. At 1024 by 768: the Laundry (Hold
  the Door in hand and played), the Prize Cupboard (an Unknown), the Shop (bought Found You!, took out a Surprise!), the
  Stores (the Biscuit Tin), the Lockers, the Room With No Door (an Unknown), Side by Side (Hard: the Old Padlock, then
  Steel Bars), One Wish, Cell Nine (Last to Leave's dare won), the Rest passed, and the Counting Man, caged on turn 3 at
  57 of 70. Then the won ending: "Locked up: 21, in 14 cells", which matches my count.
- **Run 2, Hard, lost, 1440 by 900.** SKIP on the intro. Two Night Guards. I over-frightened one guard on purpose, to 17
  of 14 against 10 bars. The run was lost on turn 5. Then the lost ending.
- **Run 3, Regular, motion OFF.** One press. Then the fight at 1920 by 1080, 1280 by 720 and 1024 by 768: no control is
  clipped or off the screen.
- **Replays.** `pnpm sim:runlog` replays my two runs to won and lost: 177 decisions, 0 refused. It replays the owner's run
  `r-df8d1870` (Hard, seed 3919102971) on this build with `--bot none`: 38 decisions, 0 refused.

## Findings

Worst first. Weight 1 to 3.

1. **The owner's soft lock is still in this build (3).** Rows LN152, LN153, LN154, LN155 and LN156. A thing frightened
   past its nerve bursts the pen. It keeps its Fright, and the bars go to 0. It runs back in at every press, and every
   Put Up Bars that rebuilds the pen frightens it again.
   - The owner's run, replayed on `7029e7b9c` (`owner-replay/out/...turns.md`): the moth pushes 9, 10, 11 and then 16.
     Each hand raises 8 bars at most, and its Riled grows 3, 7, 8, then 14. No hand can win that fight. Since round 3's
     S21 mend, the fight ends in a slow loss, not in the player's favour.
   - Live on Hard (shots `86`, `87`, `88`): one guard at 17 of 14 bursts 10 bars, and then a push of 11 meets 0 bars. The
     run was lost on turn 5.
   - No card in the starter brings a thing back from past its nerve or holds it there (LN153). The starter holds
     Surprise! 4, Put Up Bars 2, Lean on It 2, Duck and Hello, Everybody!.
   - The forecast at the bursting press says "everything in it gets out". It does not say that the bars go to none, or
     that the thing keeps its Fright and comes back at the next press (LN156 (3)).

   To see it: on Hard, play Hello, Everybody! and two Surprise! on one guard, then Put Up Bars and both Lean on It, and
   press. I weigh it 3 and not 4: the fight does end, in a loss (decision 2).
2. **A plotted course is lost when the player enters an Unknown room (2).** Rows LN22 and LN23. I plotted 4c and 5d, then
   entered the Unknown 3d: the course was gone. Then I plotted 7b, 8b and 9a. That course held through the Stores and the
   row-6 fight, and was gone after the Unknown 7b. The cause is in `client/grid.tsx` `useCourse` (lines 310 to 330): it
   keys the course by `signature(map)`, which joins every stop's kind, and an Unknown's kind changes from `unknown` to
   `odd` once it is dealt. Shots `23`, `39`, `51`, `56`.
3. **At 1024 by 768 a fanned hand stays nameless all turn (2).** Row L74. A hand of seven or more fans into spines with no
   names (ask T7-fan-names). The client keeps the turn's first slots (`client/fight.tsx` lines 711 to 717,
   `keepPlaces`), so the cards left keep their spines as the hand empties. With two cards left, Mixed Company was still
   a nameless spine beside Lean on It's face (shot `60`), and four cards stayed spines with gaps between them (shot
   `45`). This part is the lane's: a spine whose right-hand slot is empty has room to show its face.
4. **Hello, Everybody!'s name runs under its Loud chip (2).** Row L140. Its two-line title meets the tab of the chip that
   `LoudOffCard` (`client/fight.tsx` line 304) stands over the picture. The chip covers "Y!", and the dark window cuts
   the second line's foot. This shows on a full hand face at 1440 and on the last fanned face at 1024. Shots `11z-hello`
   and `11zz-hello`. `screen.clipping` and `screen.covered` pass, so neither check reads it.
5. **One Wish's lines name a thing the room does not hold (1).** Rows B5.21-words and LN19. The room opens on "something
   very old in a cell lined with gold" and closes on "It has to give me what I wished for". Its case deals one Drain
   Hands (`content/fights.ts` line 68, `wish`). The meeting with the thing in gold ("Name your wish, and I go free." /
   "I wish you were back in your cell.", `bible/story.ts` line 258) never shows. This is the class of ask T7-tenant-moth,
   in a second room. It is the gameplay lane's, so it needs an ask.
6. **LN26: the video still reads mostly by its bar and subtitles (1).** The player's foot is a 10 px line
   (`client/dress.tsx`, `TIMELINE_H = 10`) under the plates' band. With the top bar, the subtitled captions, the camera
   prop and "Like & subscribe", the fight reads as a video. But the foot is still a thin line (decision 3).
7. **Small ones (1 each).**
   - The screen-reader line says "Relic: The Biscuit Tin." and "Relic: The Old Padlock.", while the game's word is
     trophy (LN124). It comes from `packages/protocol/src/narrate.ts` line 583, so it needs an ask to the harness.
   - At the start of a turn, the pen's scare is told as "Office Chair loses 1 to Bleeding." Ask T4-fright-say is closed,
     and a card's Fright now names its card. The pen's own scare still names no source: see the pen module, which is
     in this lane (`mechanics/**`).
   - The Stores page is headed "The Stores: pick a trophy" over one trophy.
   - With nothing in the pen, the door reads "Door stays open" at rest, while its control's tip is titled "Hold the
     door". The press that will burst hides the door's controls, and the label still says "Door stays open".
   - A hit tip says "it hits you 2 times, for 2 each in all".
   - A thing frightened past its nerve, which the set door will shut in at this press, says "Fright never wears off, so
     it runs back in every time you end the turn" (the Office Chair at 13 of 8).
   - The forecast of the press that meets a dare does not say that the press meets it. Afterwards the chip says "You
     shut the door on one", although the door shut on two.
   - The Shaken chip shows "1" for a state that has no count.
   - Wide fans still run as bundles of lines 3 px apart: room 3a's three corridors to row 4 (shot `22z-rows1to5`; LN22).
   - LN28: the Counting Man's attack is round 2's picture, a lunge that reads cross more than dreadful. Round 3 set a
     repaint aside.
   - The won ending's speaker, "The Thing from the Bottom", is not named before then (B5.21-words).
   - In the lost ending, the Beast's sulk pokes out of the left side of the drawn cage (shot `88`).

## What holds

- **The intro and the call (LN119, B5.24-intro-pictured, LN6 to LN9).** Three pictures with a line or two each. The call
  is told once, and SKIP works.
- **The end-turn control (L61, LN17, LN24, LN25, LN27).** It is the play disc. It keeps END TURN, and "Like &
  subscribe" stands by it in his chalk. No real name, logo or red is shown (LN12).
- **The pen reads by eye (L74, mechanic 2.8).** Bars over push, the days in chalk, a tick for who runs, the cage chip
  under Shut, panic as "+N" on the nerve bar, the burst glyph and its count, the dare chip with its bet and forfeit.
  Every number has a tip.
- **The forecasts match the press.** Every press I read matched its forecast: 12 / 6, 15 / 13, 20 / 15, 26 / 20,
  30 / 28, 42 / 16 and 85 / 38. Hits matched, with and without Block. Hold the Door's "nothing rattles" held. The Old
  Padlock kept the bars. Tally chalked 2 days. Each burst hit harder than the last (LN43's S21). Undo restored the
  Fright.
- **The run (LN21, LN22, LN23, B5.27, LN33, B5.24-harder-shown, L20).**
  - Every stop's kind is marked, keyed and tipped.
  - The way taken is drawn in chalk, rooms walked past are underlined, and a Hard room walked past waits with his arrow.
  - Hard rooms stand on rows 7 to 9 and draw their trophy.
  - A row with one way on is passed without a page.
  - A taken card was in the next fight's hand.
  - The Hard room paid a trophy, then a card.
- **The scenes and endings (B5.14-scene-shown, LN40).** Each row's scene is drawn over the page with its picture. Both
  endings were reached by play.
- **The game's words (LN124).** "Prize money" and "trophy" are on the screen.
- **The records.** Every run is recorded and replays to its end.
- **The gate.** The re-gate at `7029e7b9c` (`run/verdicts/T7.json`, 04:19) passes every gate check. `screen.truth` and
  `screen.harder-way` pass (LN127, LN151).

## Open

These wait on a filed ask or a band. The fixer cannot close them in the lane alone:

- `art.screens`, a band: 38 faults. The figure band holds 12.3% to 16.3% edges against 10.5% to 12.1%, and some scene
  pictures fall under the hue line (LN151).
- A full hand of seven or more at 1024 fans with no names (T7-fan-names). Finding 3 adds the lane's part.
- Nan says "Take one." and nothing is offered (T5-nan-take; LN125, LN126).
- A Hard fight's trophy offer has no leave (T5-trophy-leave).
- "Gus is back in his locker" before Gus is met (T5-gus-early).
- A fight's close is fixed whatever happened (T7-close-true), and Ruth's scene names no one (T7-ruth-cold).
- The last blow is barely seen before the reward (T7-last-blow-hold). In fight 1 the reward page stood 1 s after the
  press.
- The lost ending has no count of what was locked up (T7-lost-cells), and its report (T7-loss-report).
- The bar's dress counts take no tooltip (T7-dress-tips).
- The rarity pin stands over long names (T7-rarity-pin).
- During a scene the bar's buttons look live (T7-scene-click).
- "Loses 2 nerve left" (T7-health-forms).
- No SCP credits in the client (T1-credits).

## Left

- I did not run the gate, the loops or the cold read. I read `run/verdicts/T7.json` (the re-gate at `7029e7b9c`).
- I did not re-read LN43's lines S22 to M11 one by one.
- I watched motion at OFF and at the system default, not at LIGHT or LIVELY.
- I did not reload a save mid-fight (round 3 did: the cage stands, LN40).
- I did not find which grid size the art band counts, and did not probe its edges (the fixer's work, LN151).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's build, the gate's own (`7029e7b9`) | Rebuild in the lane | A looker writes nothing in the lane | Rebuild and play again |
| 2 | The soft lock weighs 3 | 4 (a fight the player cannot go on past) | Since S21 the fight ends, as a loss: 5 turns on Hard from 70; the owner's replay shows the Riled growing each burst | Weigh it 4, as LN156's "blocks play" reads |
| 3 | LN26 counted as partly met, weight 1 | Unmet, weight 2 as in round 3 | The subtitles, the bar, the camera and the chalk read as a video; the foot is a 10 px line | Rule on LN26 |
| 4 | LN124's RunMap half counted as settled by round 3's decision 1 (the plan stays `SitePlan`, using RunMap's attributes) | Count it as a defect | LN23 asks for an in-universe plan; `screen.map-shows-ahead` passes | Ask for RunMap with the plan's inks |
| 5 | Finding 3's slot part counted as the lane's, beside ask T7-fan-names | Leave it all to the ask | `keepPlaces` and the slot count are in `client/fight.tsx` | Fold it into the ask |

## Late notes

Read at the start, at each append to my notes, and before finishing. At the start the file held LN6 to LN44, LN115,
LN116, LN119, LN124 to LN127 and LN151 (LN151 was not in the brief's list). LN152, LN153, LN154, LN155 and LN156 were
added while I worked: I read them, replayed the owner's run they name and took them (finding 1). The result lists each row.

## Done and open

Done: one full run by mouse at 1440 by 900 and 1024 by 768 on Regular, to the won ending. One Hard run to the lost
ending. One run at motion OFF, and the fight at three more sizes. My runs and the owner's run replayed. This report.

Open: findings 1 to 7 for the fixer, the soft lock first. The asks and the band are listed under Open.
