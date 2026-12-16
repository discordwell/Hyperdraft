# T7 r10 p0: verifier

Stage T7 (the slice) of `beast`, round 10, checked at the lane's `5d98ae013` (the integrator's last checkpoint, client
build `a4bfa791148a`). I fixed nothing and changed no file of the lane. Every break and every probe ran in a copy of the
lane in my scratch folder (`pnpm yard stage scratch T7 --game beast --round r10 --part p0 --seat verifier`). Paths below
are from the lane's root or the run folder.

**In one line.** The gate reads as the integrator reports it: 19 of 24 gate checks pass, and the five that fail are the
same five. The client's tests catch 31 of 45 deliberate breaks. The gate catches one more. Thirteen breaks pass every
test and the gate. Two look defects come from the fallen staff: a body moves across the floor in the middle of a turn
and can end up lying over a caged thing's plate, and on both stages bodies lie inside the open cage or under the moths.

## What I checked

- **Typecheck and suite.** `tsc` is clean on `games/beast/client` and its `test` project. The suite passes: 22 files,
  262 tests.
- **The gate**, run again with `--record` on a copy of the lane, into scratch `gate-runs/`. The build is the
  integrator's, `a4bfa791148a`. The verdicts are the integrator's:
  - Fail, gate: screen.clipping 3, screen.glyphs 5, screen.hand-veiled 1, screen.installed-card-seen 85,
    screen.words-at-rest-fight 10.
  - Fail, band: art.screens, with 45 screens and scenes examined.
  - Pass: every other gate check.
  - words.cold-read-list examined nothing on the copy, because the cold read's answers are in the game's scratch. The
    integrator's own run lists 57 lines not passed.
- **What each failing gate check fails on**, read from its faults:
  - **installed-card-seen**: all 85 faults are on frames held at a step's moment (`run-in`, `encounter-*-scare-*`).
    The non-moment frames pass with the `played` zone drawn.
  - **glyphs**: all on Starstruck in the `marks` frame. The engine applies Starstruck only while it has no stacks
    (`mechanics/cage/port.ts`), and the game's words say it has no count (`statusCounts` none). The ask to the harness
    (`T7-onoff-starstruck`) holds.
  - **words-at-rest-fight**: two card names of five words in `fight-hand-7`.
  - **clipping**: "SURPRISE!+" on the shop's deck row at 1440, 1920 and 2560.
  - **hand-veiled**: `pick-hundred` at 1024 by 768.
- **The loops.** The integrator's last drawing loop (`gfx-6.log` in its scratch) is red on one frame, `fight-hand-7` at
  1440, which is the same five-word names. The input loop is green: 47 passed and 11 skipped, with the recorded-run spec
  among those passed.
- **No guarded file was touched.** The round changed nothing under `yard/harness/` or `yard/packages/`, and no file on
  `harness/check-files.txt`.
- **The composed screens and the 3D shots**, by eye: `cells`, `eyes`, `caged`, `boss` and `run` at 1024 and 1440,
  `intro-1` and `intro-3`, and the integrator's `shots-down/fight-3d.png` and `fight-2d.png`.
- **Probes**, in scratch `probes/`: where the fallen lie before and after a run-in, and what a burst's hit is.
- **`pnpm sim:ends --game beast --hard --runs 40 --seeds dev --first 20`**, in scratch `ends-hard.json`.
- **LN169 (2)'s premise probe**, in scratch `probe-premise/`, which no one ran this round.

## The breaks

There were 45 breaks, each made in the copy, run against the test files that should hold it, and then put back.
Definitions are in scratch `tools/mutants1.json` and `tools/mutants2.json`. Results are in `mutants/results.jsonl`.

The client's tests caught 31. Among them:

- the short plate, the held door, an end's catch, price and hits total;
- Cornered, the pick mark, the cage's marks and the previews;
- the ends the player cannot take, H holding, the dares' numbers and the like-and-subscribe joke;
- a pending choice's turn and the cards played;
- the fallen's hover, rooms and resize;
- Duck kept on the shop, the days of A Hundred Days, the trophy mark, the credits and their licence line, and the
  intro's screens;
- the burst's half nerve and its Cornered, both mechanic breaks that LN155's test catches;
- Read Me the Rules' line, the pay word, a caged thing as a drop target, and a drop on any thing.

The remaining 14 passed every client test. I applied all of them together and ran the gate with `--record` (scratch
`gate-mut/`):

| Break | Caught by |
|---|---|
| The prize money left off the run bar | screen.money-always-shown (120 faults) |
| A thing's panic not drawn: neither the run past the bar nor the `+N` chip (T3-cage-screen (2)) | nothing |
| The hits past Block shown as the whole hit (`turn.tsx` `afterBlock`) | nothing |
| The "runs in" mark not drawn on the thing a held card takes to its nerve | nothing |
| Hype, the big noise and the Stick of Chalk's count not drawn | nothing |
| A caged thing's intent not lifted over the cage's top | nothing |
| END TURN reading "PLAY", and HOLD DOOR reading "PAUSE" (LN24, L61) | nothing |
| A room walked past not barred, while the key still names the bar | nothing |
| The cover's "Like & shut the door" emptied (LN17's built example) | nothing |
| The burst said to leave "a quarter" of the nerve | nothing |

screen.truth holds every number the page draws to the facts, but it does not ask that a count the facts give is drawn.
screen.dress asks the end-turn control for letters of any kind. The input loop's `dress.spec` holds "END TURN" word for
word, but only on the stub-frame fixture, so nothing holds beast's words.

## Findings for the fixer, worst first

1. **The fallen move in the middle of a turn, and a body can lie over a caged thing's plate.**
   - **Cause.** `table.tsx` lays the bodies clear of whatever stands in the scene now. A thing in the cage leaves its
     home out of what stands, so when things run in or are shut, the bodies are laid again. The stage then walks a
     moved figure that is down to its new place, with the walk's bob (`stage/director.ts`).
   - **Probe.** In the worked example's room (seed 4, 1440 by 900), the body lies at x 579. After both moths run in it
     is at x 1031, which is moth 1's empty home. Moth 1's line stays at its home (at x 1041), so its Fright, panic and
     push sit under the body.
   - **The composed screens show it.** On `cells-1440x900` the caged moth's "12/8 +4" stands under a body, and on
     `eyes-1024x768` its "10/8 +2" does. L74 asks for a status under its owner.
2. **Bodies lie inside the open cage and under the fighters** (LN208: "a thing on the stage a pointer can rest on").
   - On `boss-1440x900` (2D), a body lies inside the open cage.
   - In the moths' room on 2D, one body is drawn tiny inside the cage, and the others lie behind the moths.
   - On the 3D stage, which a player with WebGL sees, one body lies in the open cage and two under the moths.
   - Their hovers stand under the cage's and the moths' hovers. A person in the cage reads as caged. The 3D shot also
     cuts the Beast's left side at the stage's edge.
3. **screen.clipping (3):** "SURPRISE!+" is cut on the shop's deck row at 1440, 1920 and 2560.
4. **screen.hand-veiled (1):** on `pick-hundred` at 1024 by 768, A Hundred Days shows 0% of itself on a play turn.
5. **Counts and words that nothing holds.** These are the 13 breaks in the table above that nothing caught. Each wants
   a test that fails without it: panic, the runs-in mark, Hype, the big noise, the chalk, the caged intent, the hits
   past Block (no test has Block against a hit), END TURN and HOLD DOOR word for word, the walked-past bar, the cover's
   line and the burst's words.
6. **The cold read.** 57 lines are not passed and 121 are cuts (the integrator's `words.cold-read-list` run). They are
   the fixer's list, as the integrator groups them.

## The band's premise (LN169 (2), LN185 (1))

Nobody read the band with the premise's probe this round. The fight unit could not, and the integrator did not. I ran
it in the copy:

```
node games/beast/art/screens.ts --out <scratch> \
  --hide '[data-open-cage]' --hide '[data-cell-drawn]' --hide '[data-plate-of]' --hide '[data-region="cage"]'
```

With the open cage, every plate and the cage's plate hidden:

- **Fight screens** drop 3.0 to 7.6 points. For example, `cells-1440` goes from 18.6% to 13.7%, and `boss-1024` from
  20.3% to 12.7%.
- **Only three of 25 come inside the line:** `eyes` at 1024, 1280 and 2560.
- **17 of the 20 fight screens stay over the line,** most by 8 to 12 points where the figures stand and 2 to 6 under
  their feet.
- **The run page does not move** (10.7% to 12.9%), because it has no cage.

So the line read off cage-free screens is part of the cause, not all of it. What stands in the figure band carries the
rest: the figures, and the fallen bodies, which are new this round. The probe's log is scratch `probe-premise.log`.

## Soft locks (LN152 to LN156) on the cage

- **The owner's instance.** LN155's test plays The Tenant on Hard on the cage. It fails when a burst keeps the Fright
  that landed, and when a burst leaves nothing Cornered.
- **On Hard**, `sim:ends` over 40 runs finds no fight that cannot end. 27 fights end slowly: the Counting Man, in 9 to
  11 turns.
- **The first-time player's 20 runs** have 3 states flagged "soft lock", all against the Counting Man from turn 2.
  - The hero stands at 21 to 37 health.
  - The reason is "work undone" (two bursts).
  - The strongest player loses each fight from its start too, in 4 to 8 turns.
  - So each fight ends in a loss. None is a fight the player can neither win nor leave (LN154's words). I read these
    as lost positions, which are the gameplay lane's tuning data and not this stage's (decision 3).

## Asks

- `T3-cage-screen` and `T3-noise-count` are answered. What their answers say is on the page:
  - plate, nerve bar, push, the two ends and their names, Cornered, the run-in, the big noise, the put-back line, the
    pick mark and the Used up pile.
  - Item (1)'s "red" is drawn in the hazard yellow, by the packet's rule that nothing on a fight's frame is red (the
    cage unit's choice).
- The open asks the failing gate checks wait on: `T7-moment-installed` and `T7-onoff-starstruck` (harness), and
  `T7-name-five` (gameplay). Each is as the integrator describes it.
- I filed no ask.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Breaks, probes and gate runs in a copy of the lane in my scratch | Break the lane's files and put them back | The brief: I write only my report and notes | Run `tools/mutate.py` against the lane |
| 2 | A break that the gate catches (the prize money) is not a finding | Count every break that passes the client's tests | The gate is the stage's check | Add a client test for the run bar's money |
| 3 | The first-time player's three flagged Counting Man states are lost positions, not LN152's lock | Treat them as blocking soft locks | Each is lost in 4 to 8 turns, the strongest player loses it from its start, and LN154 names a fight that can be neither won nor left | Send them to the gameplay lane as soft locks |
| 4 | I ran LN169 (2)'s probe, which the round's builders left | Leave it to the band round | LN169 names it the cheap probe, and it changes no file of the lane | Disregard its numbers |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing. It held 115 rows each time,
LN6 to LN383. Each row is in the result as taken or not mine.

## Done and open

Done:

- The suite, the typecheck and the gate were run again, and match the integrator's.
- 45 breaks were made: 31 caught by the client's tests, 1 more by the gate, and 13 by nothing.
- The screens and the 3D shots were read by eye.
- The fallen probe, the burst probe, `sim:ends` and LN169 (2)'s premise probe were run.

Open, worst first:

- The fallen move in the middle of a turn and lie over a caged thing's plate (finding 1).
- Bodies lie in the open cage and under the moths (finding 2).
- screen.clipping (3) and screen.hand-veiled (1).
- screen.installed-card-seen (85), waiting on `T7-moment-installed`.
- screen.words-at-rest-fight (10), and the drawing loop's `fight-hand-7`, waiting on `T7-name-five`.
- screen.glyphs (5), waiting on `T7-onoff-starstruck`.
- The band art.screens.
- The 13 breaks that nothing catches (finding 5), and the cold read's list (finding 6).
