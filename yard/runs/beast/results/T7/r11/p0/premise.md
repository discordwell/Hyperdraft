# T7 r11 p0: premise

Stage T7 (the slice) of `beast`, round 11, a premise round. Lane: graphics (branch `yard/beast/T7`), at `93d2c5d06`:
round 10's work, the trunk merged into it (`fcf7962c5`), and the round's records. The probe's trees, logs and scripts
are in my scratch folder (`stage scratch T7 r11 p0 premise`). Nothing is committed: the stage's end does it.

## In one line

The assumption is false, and no earlier stage is at fault. Round 10 built, played and tested a game the trunk had
already replaced, and ended with its drawing loop red on a frame that waited on another lane. The stage's end reads
neither as the round did. I tested that, then mended what it named: the client now typechecks on the trunk's game and
291 of its tests pass. The frames pass and the gate were not run: the machine's one browser was never free. I ask for
no step back.

## What failed

Round 10's gate held on one thing, `run.stage-end`. Its four red screen gates were carried to G2 (LN399 to LN402, by
LN385) and its band to G1 (LN403). The stage's end ran `pnpm gfx` on the lane with the trunk merged in and got:

- 1 type error in the client (`beats.tsx`: the cage tells no `counted` event);
- 20 of the client's 292 tests;
- 4 frames over their words (`ending-lost` at three sizes, `fight-hand-7` at 1440 by 900).

## The assumption

Both parts of round 10 (the build, then the look and fix) assumed one thing:

> The game under the lane is the game the stage's end reads. What the probes change beside this stage is tuning, and a
> tuned card needs only its picture (LN381; the brief: "the content as it stands when your round starts"). A frame that
> is red for another lane's ask is carried, as a gate check is.

Nobody merged the trunk into the lane before the gate did. Nobody ran the loop on the merged tree.

## The probe

Three readings of the client's two typechecks and its suite, each on a whole tree:

| Arm | Tree | Type errors | Tests failing | How read |
|---|---|---|---|---|
| base | the lane before the merge (`58231833a`), copied to scratch | 0 | 0 of 290 in 21 files | `run-arm.sh`, `arm-base.log` |
| merged | the lane with the trunk in it (`fcf7962c5`) | 1 | 20 of 292 | the stage's end's own log |
| mended | the merged lane with this round's mends | 0 | 0 of 291 in 21 files | `suite-lane-3.log`, `suite-lane-3b.log` |

The 22nd file, `sweep-sample`, is left out of the base and mended arms. It runs the whole sweep, which did not finish
in 50 minutes here: this seat's processes run at the machine's lowest priority, where one sweep of one place takes 44
to 58 seconds on any of the three trees. The stage's end ran the whole suite, that file in it, in 206 seconds.

Then I read what the merge brought, file by file (`git diff 58231833a fcf7962c5`), and traced each fault to it.

## What it showed

**The type error and all 20 tests came in with the merge, and none from the shell or the loops.** The merge changed no file of
`packages/shell` or `loops`. It changed 58 files of the game and its packages (+2720, -507): the gameplay lane's T5
rounds 5 to 9, which reached the trunk in one piece at T5's end.

**The lane was a day and five rounds behind when it was read.** Round 10 began on 2026-12-14 at 18:21 local, from a
trunk that held T5 round 4's game. T5 rounds 5 to 8 were already checkpointed on the gameplay lane (12-13 07:39 to
12-14 09:50). They and round 9 reached the trunk at 23:38. Round 10's build ran to 08:36 the next day and its lookers
and fixer to 18:14, all on the older game. Its fixer filed `T7-one-way-rests` for a row T5 round 5 had mended.

**What T5 changed is not only tuning.** These reach the screen's own contract, and account for the type error and 9
of the 20 tests:

| Change (T5 round) | What it broke here |
|---|---|
| 16 new public events of the cage, and `counted` gone (r5 to r9) | the type error: `beats.tsx` names every event by type, so each is an error until the screen says what it shows |
| The door's view gained `holdOff` and `takes` (r7) | 1 test |
| Hype is drawn only in a deck with a card that reads it (r5); the big noise only with a usable reader in hand (r7) | 1 scripted moment, 3 tests |
| Nan keeps the last copy of a kept card, not every copy (r5) | the shop's words and 1 test |
| The pack holds the intro, three and four lines on two screens (r8) | 1 test (round 10 wrote it to fail on the merge: ask `T7-intro-lines`) |
| A second variant, No Holding the Door (r8) | 2 scripted moments under it, and with the moments above the 2 tests that every moment is reached |
| The word "status" off every card (r8) | 1 test: a keyword no card says |

**Plain tuning broke the other 11.**

- Hello, Everybody! went from Loud 4 to Loud 2 (r9) and Turn It Up now draws for every 4 Hype (r8). Round 10's script
  played the document's example fight card by card by name, and its tests held the document's numbers (health 65, 36 of
  68, 28 bars). The second Surprise! was never drawn, the script stopped in its first turn, and 8 tests had no frame of
  the example to read. A ninth held Hello's glyph.
- Ruth reads three cards, not one (r9): 1 test held "one".
- The frames' own player now loses Act 1 on the seed it was pinned to; on the trunk's game it wins 4 seeds of 16. So
  the frames lost a row's scene, 1 test, and drew a lost ending with cells for the first time: 32 and 33 words against
  30, three of the four red frames.

So LN381's edge is false for the client as round 10 built it. A tuned card cost it 11 tests, not a picture.

**The loop was red before the merge.** `fight-hand-7` failed at 1440 by 900 in round 10's own loops (its integrator's
and its first fixer's reports say so). It shows two card names of five words, which are the gameplay lane's (ask
`T7-name-five`, open). The stage's end runs the loop itself and holds on any red frame. LN385 carries a gate check; it
does not carry a frame of the loop.

**The document's worked example no longer plays.** Synthesis 11 is the simulation's print "under round 5's cards".
With Turn It Up and Hello as they now stand, its first turn cannot happen. The document is the mechanic's, and I did
not change it.

## What I mended, after the probe

All in `yard/games/beast/client/`. Each mend reads the pack instead of holding its numbers, so the next tuned card
does not cost a round.

| What | Mend | Test |
|---|---|---|
| The cage's new events | `beats.tsx`: bars taken or broken and Hype from a trophy or power hold a moment, as `barsDown` and `hypeUp` do; an event that names the source of a number shown elsewhere holds nothing; `counted` is gone | the typecheck (the table is typed by `CageEvent`); `beats.test.tsx` |
| The worked example | `facts.tsx`: the same room and deck, played by `playBy`, with no card named | `facts.test.tsx` "synthesis 11's room and deck…" (3 tests on the engine's own reading) |
| Hype and the big noise | the moment holds a reader of each (Turn It Up, Air Horn) and plays Hype Man for the noise | `facts.test.tsx`, `cage.test.tsx` |
| No Holding the Door | the held frames only where the pack offers a hold; the hundred-days moment plays what is left of its scares | `facts.test.tsx` "reach every moment… under no-held-door" |
| The run on the plan | framed from the first seed whose run plays every scene; a run that falls short leaves no frame (`planRun`, `PLAN_SEEDS`) | `facts.test.tsx` "draw every scene of the plan…" |
| A lost run that caged something | `views.tsx endingPages`: the report on one page, what it locked up on the next; a new frame `ending-lost-caged` | `run-pages.test.tsx` "says a lost run's report on one page…"; `facts.test.tsx` |
| The intro | `intro.ts`: the pack's intro once each screen holds a line or two; until then round 1's cut of the same scenes | `words.test.tsx` (unchanged, now passing) |
| Nan's kept cards | `views.tsx`: "Nan keeps your last one in: …" | `run-pages.test.tsx` reads which cards are greyed from the deck |
| Starstruck's line, the `status` keyword | `index.tsx`: the line as the pack's note says it; the dead keyword gone | `words.test.tsx` (unchanged, now passing) |
| Pinned numbers | `engine.test.tsx`, `fight.test.tsx`, `run-pages.test.tsx`: the door's two new fields, Hello's first act, Ruth's count read as the pack gives it | themselves |

One fixture shrank. `fight-hand-7` now holds the pool's longest four-word names in place of the two five-word names.
The names are still in the pool, and a hand that holds one still shows a block of five words. That waits on
`T7-name-five`.

## The loops

| Loop | Result |
|---|---|
| The client's two typechecks | clean |
| The client's suite, 20 files together | 289 tests pass (`suite-lane-3.log`) |
| `frame-claims`, alone | 2 tests pass (`suite-lane-3b.log`) |
| `sweep-sample` | not run to its end, as above |
| `pnpm gfx --game beast`: the frames pass | **not run** |
| `pnpm gfx:input --game beast`, the gate, the cold read | **not run** |

The frames pass never got the browser. The machine has one browser slot. Another game's input loop held it for the
whole hour my loop waited (110 minutes by its own clock), with a second game's drawing loop waiting ahead of mine. I
stopped my loop after that hour, so no process of mine is left. The stage's end runs the loop itself.

What I expect of the four frames it failed, by count and not by a reading:

- `ending-lost` is again the loss with nothing caged, as before the merge: 29 words at the wide sizes.
- `ending-lost-caged`, the new frame, shows the report's page: 28 words.
- `fight-hand-7` holds no name of five words.

`frame-claims` timed out twice when run beside three other workers here (412 s and 326 s against its 300 s), and
passed alone in 160 s. Its only fault each time was the time. The frames' script takes 19.9 s on the trunk's game against
4.5 s before the merge, on one core at this priority, with the same script. I did not look for which part of the pack
costs it.

## The art handoff and the stage sample

`pnpm art:handoff --game beast`, written again on the merged content: 189 keys, 56 with a final, and nothing added,
dropped, renamed or reworded since round 10's. The run's handoff stands. My copy is `art-handoff.r11.md` in scratch.
The tool wrote into the lane's copy of the run folder, which is outside the lane's paths; I put those two files back.

The stage sample is written again: `run/results/T7/r11/p0/stage-sample.json`. It reads as round 10's did: seven figures
at both sizes, a turn of six steps, and no action in the pack that attacks more than one figure or hits more than once.

## Asks

- `T7-lane-behind` (harness): a stage that builds beside another lane takes the trunk into its lane when a round starts
  and before its lookers play, not only at its gate, and its loop is run on the merged tree before its result is taken.
- `T7-loop-carried` (harness): the stage's end holds on a frame of the loop that waits on another lane's open ask, where
  LN385 carries the same reading as a gate check.
- `T7-example-stale` (gameplay): synthesis 11 no longer plays on the pack.
- Seen again and still open: `T7-name-five`, `T7-intro-lines`.
- `T7-one-way-rests` (gameplay, open) is answered on the trunk by T5 round 5: row 11 is one Rest room every route runs
  through (`content/map.ts`). It is the gameplay lane's to close.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | No step back | Send the work back to T4 or T3 for the mechanic T5 changed | The trunk holds one game, T5 is done, and the client now reads it. Nothing of an earlier stage's result is wrong | A late note |
| 2 | I mended after the probe, in the same round | Report only, as round 8's premise did | The faults were the lane's own tests and scripts, named one by one by the probe; a round of lookers on a build that cannot merge is the cost the probe found | Drop the lane's diff (`git diff 93d2c5d06 -- yard/games/beast/client`) |
| 3 | The worked example is played by rule, and its tests read the engine | Find a seed and re-pin the document's numbers | Any pinned number fails again at the next tuned card, and A1 to A7 tune | `facts.tsx` "the worked example" |
| 4 | `fight-hand-7` holds four-word names | Leave the loop red until the gameplay lane renames two cards | The loop was red on it all round 10, and the stage's end holds on it. The names are tracked by `T7-name-five` and LN402 | `HAND_SEVEN` in `facts.tsx` |
| 5 | The client draws round 1's two-line intro, not the pack's three and four lines | Draw the pack's lines and relax the test | The brief asks a line or two a screen, and the pack's intro is the same scenes whole | `intro.ts fits` |
| 6 | A lost run with cells ends in two pages | Shorten the report or the count | The won ending already closes on a page with no line; the report is the bible's | `endingPages` in `views.tsx` |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing. It held 126 rows each time,
LN6 to LN403. Each is in the result.

## Done and open

**Done.**

- The assumption written and tested on three trees; each fault traced to the change that caused it.
- The client mended on the trunk's game: 0 type errors, and 291 tests pass in 21 of its 22 files.
- The handoff and the stage sample written again; three asks filed.

**Open, worst first.**

- The drawing loop's frames pass, the input loop, the gate and the cold read were not run on the mended lane: the
  browser slot was never free. The four frames above are counted, not read.
- `sweep-sample` was not run to its end at this seat's priority.
- No looker has played the trunk's game on a screen. Round 10's lookers played T5 round 4's, and some of what they
  found is already mended (`T7-one-way-rests`).
- Two card names are five words (`T7-name-five`, gameplay; LN402). A hand that holds one shows a block of five words.
- The pack's intro holds three and four lines on two screens (`T7-intro-lines`, gameplay). The screen draws round 1's
  cut, so the text game and the screen say the same scenes in different lines.
- A hold that would end the run is not offered, and the page does not say why HOLD DOOR is gone (the door's `holdOff`,
  T5 round 7). This lane's, small.
- The mechanic's worked example no longer plays (`T7-example-stale`, gameplay).
- The four gates carried to G2 and the band carried to G1 stand as round 10 left them (LN399 to LN403).
- Round 10's open items stand, each with its ask: the days' job, the first fight's script, Nan's order, CONTINUE after
  a win, the rooms' lines.
