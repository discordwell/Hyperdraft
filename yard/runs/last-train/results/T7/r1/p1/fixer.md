# T7 r1 p1: fixer

Stage T7 (the slice) of `last-train` (*Last Train*), round 1, part 1. Lane: graphics, from `a7c251fd7` with p0's
uncommitted work. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`).
Nothing is committed: the stage's end commits the tree.

**In one line.** The lookers' findings in this lane are fixed at their cause, each with a test that fails without its
fix: a press picks up any hand card, a drag rings its target, a drop on a foe's head plays at it, a car that sits out is
veiled, a junk card's car shows its load, the Yard Bull steps toward the train, the intro tells the bible's opening in
three screens with Daisy's name and her lot number, each fight's closing line is on its reward, and the chart, HARD and
HIGHBALL say what they do. The machine was restarted four times during the round (18:14Z, 19:11Z, 19:36Z, 20:53Z), so
every loop ran in its parts, one at a time, on one worker.

## What I ran

One heavy command at a time, one worker, after the fourth restart.

- `tsc` on `yard/games/last-train`, its `client` and `client/test`: clean.
- The client's suite (`vitest --config yard/games/last-train/client/vitest.config.ts --maxWorkers 1`): 23 files, 233
  pass, 5 skip, after the two test updates below. The new tests added since (CarLoad, the intro) pass in their files.
- The new regression tests with their fixes reverted (the fixed files kept in the seat's scratch, restored and compared
  after): 15 fail. The four not reverted read a function or a line the old tree lacks (`onNewestTurn`, `straightInto`,
  the desk's lines, the press that picks up a one-play card), so they fail on it by construction.
- `pnpm art:handoff --game last-train --out run/ --since` the architect's handoff (as p0's decision 7): 212 keys, 189
  with a final, 23 with none. Its one change since p0's: `panel.devil_desk` added (the intro's new second picture).
- The client's build (`packages/shell/bin/build.ts --game last-train`, `a7c251fd-dirty`), then on it, one browser and one
  worker each: the frames pass (`packages/shell/gfx/run.ts`): 94 frames (the intro's third among them), 110 pictures,
  0 failing; the facts (`loops/facts.ts`): 94 frames at five sizes, 510 files, 26 of 26 plants shown. Read by eye: the
  reward says "DAISY: Tell him it was open.", the intro's second screen draws the desk's stand-in over the lot number,
  the ten-flatcar train's Drag stands over the caboose, a car that sits out is veiled, HIGHBALL has its word.
- The input loop (`loops/gfx-input.ts --game last-train --workers 1`): the resize sweep passed (8 screens, 3 of 3
  plants; the gate's `screen.resize-sweep` reads it). Specs: 39 pass, 11 skip, 8 fail:
  - `start.spec` x4 and `wide-card.spec`: as at p0 (`T7-early-hero-entry`, `T7-early-chip-text`). Run again alone, all
    six `start.spec` fights read 0 frames of the fight (motion off had passed in the full run on the same build): the
    recorder's 400 ms of quiet ends before the click lands. Filed `T7-start-click-race`.
  - `play.spec`, its first test: timed out waiting for the page after `loops/play-plan.ts` (the sim's expert, in Node)
    took about 39 minutes of its 20. Its second test, a page without hooks playing the first fight and sending its
    record, passed. Filed `T7-play-plan-time`.
  - `resize.spec`: its 10-minute timeout, on one worker at load 15 to 25; not run again alone (the slot was held).
  - `stage-contract.spec`, "a replay draws the same twice": the stage's picture differs at frame 8 (160 ms), in the full
    run and again alone. At p0 it timed out under load and passed alone. A probe with the foes ahead facing left again
    waited an hour for the browser slot and was stopped unrun; the cause is not found (Open).
- The gate, `node harness/bin/yard.ts check --stage T7 --game last-train` (reading this build's records): every gate
  passes, among them `screen.clipping`, `screen.dress`, `screen.glyphs`, `screen.text-contrast`, `screen.text-size`,
  `screen.tip-every-control` and `screen.words-at-rest-fight` on 470 pages, `screen.figure-size` on 360,
  `screen.installed-card-seen` on 95, `screen.intro-pictured` on 15, `page.says-true` on 18728 claims and
  `page.every-card-renders` on 9621. The band `art.screens` examined nothing: its screens were composed from p0's build
  (the stage's end composes them again with `--record`). Advisories: `screen.covered` lists 10 controls on 4 pages
  (the picked card's flatcar presses under a Heeler's head at 1024 by 768, by decision 2, and SKIP under the Berth's
  heading, fixed below); `words.cold-read-list` has no answers on this build.
- After the gate, one fix of my own: the fight's closing line on the reward took 32 px the page did not keep, and SKIP
  stood 8 px under the Berth's "Pick a card for flatcar 2" at 1024 by 768 and 1280 by 720. `client/pages.tsx`
  `REWARD_AROUND` keeps the line's row (`CLOSE_ROW`). Rebuilt; the three reward frames' facts at three sizes, read again
  on that build: SKIP ends at y 493 over the heading's 510, and no control is clipped, covered, cut or outside.
- The cold read (`node harness/readers/stage.ts --game last-train --question words`): stopped before its first call,
  after nine minutes waiting for the browser slot another session's looker held.
- The stage sample, `node packages/shell/bin/stage-sample.ts --game last-train`, written to
  `run/results/T7/r1/p1/stage-sample.json`: 7 figures at 1440 by 900 and 1024 by 768; the Yard Bull (`e1`, ahead) now
  faces right. Multi-target and multi-hit beats are still absent from the first fight (`T7-sample-reach`). No Theatre
  commit is named, so the renderer slot stays open (LN328, LN342, LN368).

## What I fixed

| Finding | Fix | Regression test |
|---|---|---|
| First-timer 3: a one-play card ignored a press with one foe and was picked up with two | Every hand card with a play or a lay is picked up by a press (`client/fight.tsx` `AimButton`, `handLine`); a picked card with no foe to aim at plays by a press on the open ground (`PlayHere`). Drag still plays and lays. | `client/test/fight.test.tsx` "a hand card pressed": both tests |
| Looker-screen 3: a drag marked no target | `DropRing` rings the flatcar or foe a drop would take the card to, from the shell's drag store | `fight.test.tsx` "a card dragged" |
| First-timer 2, looker-screen 1 (part): a drop on a Heeler's head laid the card on flatcar 1 | A foe alongside's drop reaches up to its head, short of each flatcar's middle (`client/table.tsx` `foeDrop`); its feet stand 10 px lower, the plate's foot on the band (`client/layout.tsx` `FEET_OVER_BAND`) | `client/test/layout.test.tsx` "a foe alongside whose figure stands up over the rail": both tests |
| Looker-screen 2: the Yard Bull's attack left the window | A foe ahead faces right, toward the train (`client/scene.tsx` `facesOf`); nothing is mirrored | `fight.test.tsx` "the stage's foes face the train"; "the stage" updated to the rule |
| Looker-screen 6, first-timer 7: a car that sits out looked like it runs; Drag said "rearmost cars" | `SitsOut` veils the car on the train; `DRAG_LINE` says "your coupled cars, counted from the back" | `fight.test.tsx` "a car that sits out": both tests |
| Looker-screen 4: a laid Cinder drew a bare flatcar | `CarLoad`: while a card's car has no final, its card picture stands on the bare flatcar as a crate framed in its paint (`client/art.tsx` `hasOwnCar`) | `fight.test.tsx` "a junk card coupled on" |
| Looker-screen 5 (part): the caboose's Drag count covered the caboose | The count stands over the caboose's roof (`layout.tsx` `dragAt`) | `layout.test.tsx` "the caboose's Drag count" |
| Looker-rules 8: HIGHBALL had no words at rest | `Highball` draws HIGHBALL beside its glyph and cost | `fight.test.tsx` "says its word at rest beside its cost" |
| Looker-screen 10 (part): the next turn's HIGHBALL showed during the foes' turn | `onNewestTurn`: HIGHBALL waits until the replay has folded in the engine's newest turn | `fight.test.tsx` "waits for the turn it is for" |
| Looker-screen 9 (part): Names on named only the foes' chips | `NameUnder` writes the name under the gauge, the piles, the Cinders, the Heat and the Drag | (the shell's `names.spec` holds the floor; the bar is `T7-names-bar`) |
| First-timer 18: a drag selected the page's text | The fight sets `user-select: none` | (a style) |
| Looker-rules 2, first-timer 5 and 16: the intro cut the Devil's desk, so her name and lot number were never shown | `client/intro.ts`: three screens, as `a1-intro` is written: the road, the Devil's desk ("Name?" "Daisy." "...lot nine hundred and four."), the engine pulling out. The owner's captions are verbatim, one a screen (dated comment kept and extended). `panel.devil_desk` has words for Codex in `art/tables.ts` and a stand-in (`art.tsx` `deskPanel`) until it is painted. | `client/test/said.test.tsx` "the run's introduction" |
| Looker-rules 2: each fight's closing line was never drawn | `client/said.ts` `closingOf`; the reward page says it under "<fight>: beaten", by its speaker (`client/pages.tsx` `Haul`) | `client/test/lay-taught.test.tsx` "the reward after a fight" |
| Looker-rules 7: HARD did not say it adds the Ear Tag | `client/hard.ts`: "Harder fights, and an Ear Tag in your deck." from the pack's `hardJunk` | `fight.test.tsx` "HARD's words" |
| Looker-screen 12, first-timer 6: "scrip" and "fitting" on the chart | A fight's pay is said from the lead's pays, "pays 30, a fitting and a card" (as the reward's "Paid 15"), and a line says what a fitting is (`client/chart.tsx` `paysLine`, `FITTING_LINE`) | `client/test/chart.test.tsx` "a fight's pay on the chart" |
| First-timer 12: the shut way's disc had no key line | The chart's key draws the disc, "Shut today" | `chart.test.tsx` "a way shut on the chart" |
| First-timer 4: a day fought straight in read "Passed" | `client/slice.tsx` `straightInto` keeps a fight entered with no way taken as that day's way | `chart.test.tsx` "a fight entered straight" |

Two tests follow the new rules: `client/test/ahead.test.tsx` reads the pay as "pays N"; `client/test/unclaimed.test.tsx`
reads the plays' controls on the frame with a card picked up, since a press on a hand card now picks it up.

Asks filed to the harness: `T7-names-bar` (the run bar's glyphs with Names on), `T7-intro-bar-room` (the intro's
picture under the run bar, looker-screen 11), `T7-intro-continue-press` (the intro's last CONTINUE on END TURN at 1024
by 768, looker-rules 9), `T7-start-click-race` and `T7-play-plan-time` (the input specs above).

## Late notes

Read at the start, at each append to my notes and before this report: 58 rows, LN209 to LN395, unchanged. The result
lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A press on any hand card picks it up; a press on its target plays it | Keep a one-play card keyboard-only and teach the drag | First-timer 3: 140 s to a first action; the same card behaved two ways | `AimButton` for every card in `client/fight.tsx` |
| 2 | Foes alongside keep the one foe height and their plate under the feet; at 768 high they still stand 20 px over the rail | Shrink foes alongside at short windows | The struck-figure test and `screen.figure-size` need 0.245 of the height; one height for every foe is T6's finding 3 | `FOE`, `FEET_OVER_BAND` in `client/layout.tsx` |
| 3 | A junk card's car shows its card picture as a crate until Codex paints its car | A car drawn in code (the early slice's verifier rejected a drawn box), or the bare flatcar | Looker-screen 4; LN374 paints nothing here | `CarLoad` in `client/fight.tsx` |
| 4 | The intro takes three screens, the second a stand-in until `panel.devil_desk` is painted | Two screens, the desk's lines under the road picture | The bible's a1-intro is written for three pictures; B5.24 allows three | `client/intro.ts` |
| 5 | A fight's pay says "pays 30" with the money glyph on its sign | "30 money", or the board's "30 scrip" | WORDS rule 9 and p0's decision 5; the reward says "Paid 15" | `paysLine` in `client/chart.tsx` |
| 6 | No commit during the round, despite the restarts | Commit each piece | The brief forbids commits; the diff and the changed files are copied to the seat's scratch after each piece | Commit at the stage's end |

## Open

Worst first; the result's `open` gives each with its asks.

- First-timer 1 (worst 3): a foe's hit on a car is not named before it lands. Waits on `T7-early-named` (gameplay).
- Looker-rules 1: the scenes between fights never play (`T7-scene-days`, gameplay). Clinker is still met only by his
  first caption.
- Looker-rules 3: Coupling Rod's car says it swaps and swaps nothing on flatcar 1 (`T7-car-words`, `T7-early-rod-ends`).
- Looker-rules 4: days ahead cannot be planned (`T7-early-ahead-days`, harness).
- Looker-rules 5, first-timer 9: the train stands still (`T6-moving-ground`, harness, or the Theatre).
- Looker-screen 1 (rest): at 1024 by 768 and 1280 by 720 two Heelers still overlap and stand 20 px over the rail.
- First-timer 8: a foe's fall moves the foes left in one step.
- Looker-screen 5 (rest): a ten-flatcar train's cars stand 44 px at 1440 by 900; one side-on row is the width's limit.
- Worst 1: the Devil's intent on his chest; a foe aboard's plate over a Heeler's head; the next hand dealt before the
  gauge refills; the same fight drawn on today's way and its day; the hard reward's card row with no heading; the
  hooked car's tooltip after the Hook Car falls; CowTrain's mark on no engine or sign; the intro under the bar, the
  intro's CONTINUE on END TURN and the bar's names (asks above); the card words (`T7-cold-words`, `T7-ear-tag-words`).
- Tuning for T5: Drag in every run's first fight, and Act 1 on starters (looker-rules 6, first-timer 10).
- `stage-contract.spec` (input loop): the stage's picture differs between two replays at frame 8; the cause is not
  found. The change to the stage this round is the foes ahead facing right (`client/scene.tsx` `facesOf`).
- `art.screens` (band): composed from p0's build, so examined nothing at this build; p0's 27 faults stood there.
- `words.cold-read-list` (advisory): no answers on this build; the new lines (the intro's desk, the closing lines, the
  pay, HIGHBALL, "Shut today") are unread.

## Left

- `pnpm gfx` as one command did not run: its parts ran one at a time (above), as the machine froze under load and was
  restarted four times. The cold read did not run (the browser slot); `resize.spec` was not run again alone.
- The composed scene of the intro's new third screen, and `panel.devil_desk` itself (Codex, from the handoff).
- Codex's pictures: the Cinder's and the Ear Tag's cars, the Devil's repaints (looker-rules 10), the title's new mark
  (looker-rules 11, first-timer 19), and the 23 keys with no final.
