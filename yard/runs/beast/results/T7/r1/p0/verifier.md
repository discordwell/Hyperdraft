# T7 r1 p0: verifier

Stage T7 (the slice) of `beast`, round 1. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`) at
`b23743e62`. I changed no code and wrote nothing in the lane. Every break, probe, log and picture named below is in my
scratch folder, `yard-trunk-lanes/beast/scratch/T7/r1/p0/verifier/`.

## In one line

The slice's tests catch 23 of 28 deliberate breaks. The gate catches 3 of the other 5. Two breaks pass every test and
the gate: a hidden burst count on the pen (S21's only sign on the screen) and a caught thing's claim at the press
(LN116). The gate's four blocking failures are as the integrator reports them. Each sits on a moment frame or on the
harder way's pay, and each waits on a filed ask.

## What I ran, on the lane's head

- Client tests: 10 files, 174 pass. Beast's fast tests: 22 files, 365 pass and 2 expected fails. The S21 soak test
  passes: the fight from the S21 board ends within eight turns (15 s).
- The gate, `yard check --stage T7 --game beast`, into my scratch `gate-runs/`. Its verdicts match the integrator's:
  - Fail: `screen.harder-way`, `screen.text-size`, `screen.truth` and `screen.words-at-rest-fight`.
  - Fail as a band: `art.screens`.
  - Pass: every other gate.
- I read the failing frames in the verdicts:
  - `screen.truth` fails on the frame `burst` and on the `encounter-*-scare-*` staging frames only.
  - `screen.text-size` and `screen.words-at-rest-fight` fail on the `-scare-light` and `-scare-lively` frames only. The
    words they read are the Surprise! card in flight ("Pick a thing. Frighten it Loud", 3.2 to 6.2 px).
  - That matches asks T7-moment-truth and T7-fx-words.
  - `screen.harder-way`: `payWords` (`packages/sim/src/fight-pay.ts`) never yields a word for a relic, and the map's pay
    has no named things. A Hard room that pays a trophy therefore fails whatever the page draws (ask T7-harder-pay-words).
  - On the frame `run-7c`, the open Unknown room in column A stands under the Hard room ahead of it (ask T7-harder-near).
- A probe of the press against its forecast, on six seeds, two of them bursts: the hits the play disc forecasts equal
  the health the press takes (16 = 16, 17 = 17, and so on; `probe/burst.test.tsx`).
- Two runs played headless on the served build (`node tools/play-server/serve.ts --dir packages/shell/dist/beast`),
  through the page's own controls, logs into my scratch:
  - Regular at 1024 by 768, and Hard at 1440 by 900.
  - No page error. Both runs reached the ending.
  - `pnpm sim:runlog` replays both: 48 decisions, 0 refused, each run lost as played.
  - The server was stopped afterwards.

## Deliberate breaks

Each break was made in a copy of the lane in my scratch (`mut/yard`, with node_modules linked), run against the
relevant test files, then put back. Definitions: `tools/mutants*.json`. Results: `mutants/results.jsonl`.

**Caught by the stage's own tests (23).**

| Break | Caught by |
|---|---|
| S21: every burst riles by the same half | `probes-t7` |
| S23: the hold is offered when the door locks | `probes-t7` |
| LN115: the press names no card | `probes-t7` |
| S22: the scarecrow forecast ignores a pen that walks out | `probes-t7` |
| M10: the dare's forfeit is said one high | `dare`, `probes-t7` |
| S29: "end turn" is taken while two ends are offered | `probes-t7` |
| The play disc says PLAY | `fight.test` |
| The joke is gone from the play disc | `dress.test` |
| The joke is a button | `dress.test` |
| A caged thing stands as a fighter | `fight.test` |
| The cages are not read from `screen.caged` | `fight.test` |
| A play's preview is one bar high | `engine.test` |
| The press that locks is named as a hold | `engine.test` |
| A Hard room is drawn as a plain fight | `run-pages.test` |
| A Hard room's tooltip leaves out the trophy | `run-pages.test` |
| The lemon is red | `look.test` |
| Fright drawn one high | `fight.test` |
| Days drawn one high | `fight.test` |
| Bars drawn one high | `fight.test` |
| `newRun` differs for the same setup | `engine.test`, `facts.test` |
| A cage shows no days | `fight.test` |
| An aimed play is never a drag | `fight.test` |
| An intro screen has three lines | `words.test` |

**Passed all 174 client tests (5), together and alone.** On the copy with these breaks in, I then ran the build, the
frames, the facts and the gate:

| Break | The loop and the gate |
|---|---|
| The play disc's hits show the total, not what gets past Block | Caught: `pnpm gfx` frames and `screen.truth` (hits-past, 4 frames) |
| A thing's statuses are not drawn under it (L74) | Caught: `screen.truth` ("the status shaken 1 of e1 is held and not drawn") |
| A walked-past room's mark is not drawn | The whole mark removed: caught by `screen.map-shows-ahead`. The glyph alone removed passed `run-pages.test`; the gate reads the mark's attributes, and I did not run it on that break |
| **The pen's count of this fight's bursts is not drawn** (`pen.tsx` line 178) | **Passed everything.** The count carries `data-bursts` and no `VALUE` field, so neither truth nor any test reads it |
| **A caught thing's press tick claims nothing** (`table.tsx` `pressSays`) | **Passed everything.** `page.says-true` still reads 148 claims, all held, the same count as on the head: the sweep reads no claim of a press that shuts |

## Findings

Worst first. The worst-score scale runs from 1 to 5.

1. **S21's burst count can vanish unseen (3).** LN43 put `burstsSoFar` on the pen for the fight to draw. It is the
   screen's only sign that each burst costs more than the last. Removing it passes every test, the frames and the gate.
   A regression test that the pen's plate shows the count after a burst is needed.
2. **LN116's claim for a caught thing is never read (3).** If `pressSays` drops the `leaves` claim for a thing the press
   catches, the client tests, the generated sweep (`test/pages.test.tsx`) and `page.says-true` all still pass. The claim
   count stays at 148. A cage is the case LN116 names ("such as a cage"). It needs a test of a press that shuts.
3. **A status under its owner is held only by the gate (2).** Removing `StatusRow` from a thing's plate passes all 174
   client tests. The gate's truth catches it, so this is a gap in the client's tests and not in the build.
4. **LN28's test reads prompts, not pictures (2).** `art/art.test.ts` checks that the attack prompt says "no fear" and
   that the idle and hit prompts say "frightened of him". Nothing reads the kept pictures. The Counting Man's kept
   attack (`char.boss_1.attack`) is arms up with the mouth open, a cartoon shout. The thousand eyes' attack is a reach
   of thin arms. Neither reads as the thing at its worst and dreadful (contact sheet: `ln28-sheet.png`).
5. **The fight does not yet read as a video at a glance (LN26, 2; a looker's call).** The dress is a top bar of counts
   and a Route line, the rounded window and the captions. Packet section 2 also gives his camera set down in the room,
   and no fight screen draws it. The title page is the shell's default (a dark page, the title, NEW RUN, SETTINGS). It
   is not the packet's cover: his wall of tallies, the camera, the Beast waving, *Like & shut the door* and a play disc
   that says *New run*. The shell takes a title view (`Views.title`), so this is the client's part.
6. **Figures overlap and run off the window at 1024 by 768 (2).** On `cells-1024x768` and `boss-1024x768`, each moth's
   wings cover its neighbour's, and the rightmost moth's wing runs past the window's edge. Figures are not controls, so
   `screen.clipping` does not read them.
7. **The plan's key gives one mark two names (1).** "Fight" and "Guard post" both use the cross (`run-*` frames). Ask
   T7-post-word, to gameplay, covers the word.
8. **Played cards leave empty dashed slots in the hand (1).** After a few plays, two or three dashed outlines stand in
   the hand. They read as missing cards (`eyes-1440x900`, `burst-forecast`).

The base already has this: the text and the run's account say a Fright as "loses 5 to Bleeding" (ask T4-fright-say,
to the harness).

## Open

- My findings 1 to 8, each for the fixer.
- `screen.truth`, `screen.text-size` and `screen.words-at-rest-fight` fail on the moment frames (asks T7-moment-truth
  and T7-fx-words).
- `screen.harder-way` fails (asks T7-harder-pay-words and T7-harder-near).
- `art.screens`, a band: the fight screens' figure band holds 11.7% to 16.5% edges, against the accepted 10.5% to 12.1%.
  Two intro scenes hold 3.4 to 4.0 hues, against 4.48. On frozen frames the caged screen draws its moth standing (ask
  T7-snap-down).
- The input loop's flash check and the recorded-run policy (asks T7-flash-blocked and T7-record-undo). I did not run
  the input loop: it is the integrator's.

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768. My two headless runs used a policy that plays every card,
  and each lost its first fight in four turns to a burst at every press. That shows the bursts end a fight. It is not a
  judgment of how the game plays.
- I did not run the input loop, `pnpm game` or the cold read: they are the integrator's.
- I did not run the gate on the glyph-only mark break.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Breaks made in a copy of the lane in my scratch, with its node_modules linked and its vite caches its own | Break the lane's files and put them back | The brief: I write only my report and notes | Run `tools/mutate.py` against the lane |
| 2 | Each break was run against the test files that cover it, and the survivors were run together on the whole client suite | The whole suite for each break | The suite took 285 s under a load near 45 on 16 cores. The five survivors together passed all 174 tests | Run `tools/mutate.py` with no `clientFiles` |
| 3 | A break that the stage's loop or gate catches is not a finding | Count every break that passes the unit tests | The brief counts the loop and the gate as the stage's checks | Count findings 3 and the hits-after break as defects |
| 4 | LN26, LN28 and the overlap at 1024 are findings of weight 2, which a looker judges | Leave them to the lookers | The pictures named above | Drop findings 4 to 6 |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44, LN115 and LN116. No row was added
while I worked. The result lists each row.
