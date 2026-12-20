# T7 round 1, part 0: the integrator

Pelagic's slice, joined on the lane `yard/pelagic/T7` (the graphics lane). Files are named from the lane's root
(`yard/...`) or the run folder (`run/...`).

## The join

Each unit's result is a checkpoint on the lane, in order. No file shrank by half.

| Checkpoint | What |
|---|---|
| 688d16438 | architect: the client template and the contract |
| e99203adb | unit-1 engine |
| 252f9440d | unit-2 fight |
| 1fc24e65b | unit-3 run |
| ec6a7f616 | unit-4 stops |
| 94f02e457 | unit-5 look |
| 466e01e63 | unit-6 frames |
| 4402d0e8e | unit-7 words |
| 78f21a67f | unit-8 screens |
| 4d2970ab9 | integrator join 1: the contract, the `three` alias, the screens tool in the manifest, card zones, scry claims |
| de4d07fe7 | integrator join 2: the hand row with no jump as the window widens |
| 57bf908e4 | integrator join 3: a tap reaches every hand card; the gang drawer's faces at the hand's size |
| 22d314749 | integrator join 4: no two marks of a face under one key |
| b5e13e762 | integrator join 5: the gang strip over the deck in the drawer |
| f66165d06 | integrator cold read: the readers' answers and calibration (`yard/games/pelagic/readers/`) |

`yard/games/pelagic/game.json` names the screens tool (`art.screens`: `yard/games/pelagic/art/screens.ts`).

## The art handoff

The architect's handoff stands: `run/results/T7/r1/p0/art-handoff.json` and `art-handoff.md` (style `lime-mat`, 221
keys, 3 finals, 218 with nothing, 54 finals that name no key). I wrote it again on the joined lane with `--since` the
architect's: 0 keys added, dropped, renamed or reworded, and the finals unchanged. No round changed content, so it was
not rewritten. Under LN2033 and LN2035 no picture was painted; the look is code (`yard/games/pelagic/skin/`).

## The stage sample

`node packages/shell/bin/stage-sample.ts --game pelagic --out run/results/T7/r1/p0/stage-sample.json`: the first fight's
layout at 1440x900 and 1024x768 (the hero and three pack squid, their boxes and feet), its turn in 2 steps, and no
action that aims at more than one foe or hits more than once (121 tried). No 3D stage built elsewhere was named by a late
note; Pelagic's own stage (`skin/theatre.ts` on the shell's cinema world) is the renderer, with the 2D stage kept.

## What the integrator mended

Each is a real defect with a regression test that fails without its fix.

1. **The client contract.** `PgAction` was a cast in `client/engine.tsx`; it is now a union of a pack action and a
   client key (`client/shape.tsx`). The observation carries the scry's outcome (`PgObs.scry`, read from the pack's own
   step), so each press of a scry claims what it does to the unseen pile (`page.says-true` on `fight-scry`). Test:
   `client/test/fight.test.tsx` "claims on each press of a scry what the engine's own step does to the unseen pile".
2. **Cards a follower or a source stands for.** `screen.installed-card-seen` failed on 61 cards: a follower's anchor
   and a source's token carry `data-card-uid` and their zone (`client/fight.tsx`). END TURN says why it waits while a
   scry is open (`screen.tip-every-control`). Held by `client/test/facts.test.tsx` and `tips.test.tsx`.
3. **The `three` alias** in `client/vitest.config.ts`: the client's tests that import the look loaded no module.
4. **The hand row's jump.** The resize sweep failed the fight with 14 jumps: at 1101x754 seven cards went from 118 to
   81 px wide as the window grew by one pixel (the shell's rule 2 giving way to rule 3). The hand fans straight
   (`client/table.tsx` `ROW_RULE`). Test: `client/test/hand.test.tsx` "the hand as the window widens". Ask
   `T7-hand-rule-jump` to the harness for the shell's rule itself.
5. **A tap on a card no play takes.** It was a disabled button, so a finger's first touch showed nothing (hand.spec:
   Bosun). It is marked `aria-disabled` (`client/fight.tsx` `AimButton`). Test: `client/test/fight.test.tsx` "lets a tap
   and the keys reach a hand card no play takes".
6. **The gang drawer's faces.** At 96x134 a source's words ran past its face (fill.spec: Glow Source on fight-gang at
   1024x768). The drawer draws the hand's desk face, 120x170 (`client/gang.tsx`). Test: `client/test/gang.test.tsx`
   "draws the deck's faces in the drawer no smaller than the hand's on a desk".
7. **Two marks under one key.** A follower's strike and toughness marks were both keyed 0
   (`client/skin.tsx` `mark`), and React's duplicate-key error failed 61 frames of `pnpm gfx`. Test:
   `client/test/cards.test.tsx` "draws its face's parts with no two children of one element under one key".
8. **The gang strip under the deck.** In the drawer the strip stood under the deck's rows, its controls and counts past
   the window's foot on run-gang at every size (`screen.clipping`, 29 faults; the larger faces of item 6 made it
   worse). The strip stands over the deck (`client/gang.tsx`). Test: `client/test/gang.test.tsx` "draws the strip over
   the deck in the drawer".

## The loops (LN2090)

This machine is slower than the loops' budgets assume (eight threads, software GL; load 4 to 9 during the runs).

`pnpm gfx --game pelagic`, start to end in the lane, three runs:

| Run | On | Wall time | Ended |
|---|---|---|---|
| 1 | join 1 | 1576.4 s (26 m 16 s) | red |
| 2 | join 3 | 1480.3 s (24 m 40 s) | red |
| 3 | join 4 | 1553.8 s (25 m 54 s) | red |

Run 3 by part: typecheck ok; build 10.8 s; shell unit tests 9.3 s; frames 84 frames and 100 pictures, 4 failing (58.3
s); the client's tests ok (177.0 s); facts ok (487.5 s: 84 frames at 5 sizes, the phone's 84 at 4 sizes); phone run
red (994.9 s: 11 passed, 1 skipped, 4 failed). Its phone frames: median 16.7 ms, 95th 166.8 ms (run 2 read 33.3 ms and
named `screen.phone-frame`; run 1 read 66.7 ms).

`pnpm gfx:input --game pelagic` on the same build: red in 729.4 s. The resize sweep is green (8 screens, 3 plants,
131.3 s). Input specs: 51 passed, 9 skipped, 4 failed.

What stays red, each named:

- **frames, shop at 1024x768, 1280x720, 1440x900 and shop-removal at 1440x900**: `removeCard:N` and the list's controls
  are not on the page drawn now. LN2089: the failure stands until the harness's gesture for a control behind a click
  lands; nothing works round it.
- **phone-play "runs played" (touch-chromium, touch-webkit) and play.spec**: seed 15's first action is the button
  (`mech:fall:button`); its step changes the deck with no event, and the replay never ends on the step's view ("the
  presented deck differ", reproduced in the store). Ask `T7-setting-events`, mended on the trunk, not in this lane
  until the stage's end merges it (LN2093).
- **phone-play "step aside" (both browsers)**: the play plan is derived inside the 300 s test. Ask `T7-plan-timeout`,
  mended on the trunk, not in this lane.
- **ink.spec**: `document.fonts.check("12px Rockwell")` is true with no Rockwell on the machine. Ask `T7-ink-face`.
- **start.spec "the first turn's cards flow"**: Pelagic's first END TURN moves no card. Ask `T7-start-flow`.
- **wide-card.spec**: it reads `.card-text` in every `[data-card-uid]`, and a follower's figure and a source's token
  carry one for `screen.installed-card-seen`. Ask `T7-wide-card-face`.

WebKit runs on this machine now: the touch-webkit specs ran in runs 2 and 3. Ask `T7-webkit` no longer blocks.

## The composed screens

`pnpm client:build --game pelagic`, then from `yard/`: `node games/pelagic/art/screens.ts`. It wrote 45 screens and 15
scenes (12 frames at the five grid sizes) into `art-runs/yard-pelagic/final/lime-mat/` in 82 s, not committed. T6's 10
scene renders stay beside them (unit-8's decision) and pass.

The stage's frame through the shell (36 frames, software GL): 12.0 to 22.0 ms at 1024x768 and 27.1 to 39.5 ms at
2560x1440, against T6's 24 to 47 and 48 to 66 ms (LN2048, LN2056: no worse).

The art check reads them red:

- **Screens, 30 of 45 out.** The title page draws no picture (1.0 hues at every size). The run page (2.7 to 2.9 hues)
  and the gang drawer (3.1 to 3.4) are under the accepted 3.83. The busiest fights' figure band is over the accepted
  line at some sizes (fight-blue, boss-carmine, boss-glim at 1280x720).
- **Scenes, 15 of 25 out.** The three intro pictures are stand-ins (`panel/intro_1` to `_3`: the game has no picture
  under the key), 2.2 to 2.8 hues against 4.36.
- **Outline, 33 of 195 figures** lose their outline on the ground, boss-carmine most (up to 14.1% of an edge).

Seen on the screens: `compose-fight-blue` shows an empty hand (the turn it picks has two followers standing and every
card played); on that fight the near row's last two plates overlap, and the far row's status chips sit over their
plates.

## The gate

`pnpm yard check --stage T7 --game pelagic` read nothing of the screens or facts at first: the facts were of `pnpm gfx`'s
build and `client:build` had made another. With `--record` the gate builds the client, makes the facts, the resize
sweep and the screens for the tree it gates, then reads them. Its verdicts are written outside the lane, in the game's
scratch (`checks/pelagic/verdicts/T7.json`).

On join 5 (b5e13e762), 1619 s: **red.** 24 of 33 checks pass, among them `screen.installed-card-seen` (305 cards),
`page.says-true`, `screen.tip-every-control`, `screen.resize-sweep`, `screen.figure-size`, `screen.intro-pictured`,
`screen.words-at-rest-fight`, `screen.text-contrast` and `content.card-words` (band).

Gates that block:

- **`screen.clipping`**: 203 faults on 14 pages; of the first 150 listed, the practice page (`study`, 121): practised names ("Rockfish
  (practised)", "Nip (practised)") and their words cut by their faces. The clean-out (`shop-removal`, 25): "Rockfish"
  and Whisk's words. `fight-played` and `fight-ink` at 1024x768: "Rockfish" cut on a hand face.
- **`screen.harder-way`**: the game has a harder fight, and none of the 45 recorded run pages offers one among its ways.
- **`screen.phone-fits`**: 6492 faults on the phone. The phone's hand faces (80x92) cannot hold their words: names cut,
  words past their faces, words under the phone's 12 px, words drawn past the design box; run-gang's strip on a phone.
- **`screen.phone-no-hover-only`**: 7. A tap or hold on a hand card opens a glyph's tip inside it ("Drift", "follower",
  "foe") instead of the card's own; the shop's Pumice opens "Vent"; the scry's Guard Squid tip has no point a finger
  reaches.
- **`screen.phone-press-size`**: 2596. The phone fight's tip spans (the fall, mana, hand, spent, unseen, the outcome
  line) give a finger under 44 px.

Band: **`art.screens`** fails on the faults listed under the composed screens. Advisories: `page.look-alike` (four
pairs of cards whose words open alike, "Gulp #." and "Shoal.": the content's words), `screen.covered` (23: on
`fight-aim` each foe's aim target is partly under its plate), `words.cold-read-list` (empty until the cold read ran; see below).

## The cold read

Run last, from the lane's `yard/`: `node harness/readers/stage.ts --game pelagic --question words`, three times (the
bound is 120 lines a run): 258 lines on the route, 720 answers on file. Three readers were seated and trusted (Claude
Opus, Sonnet and Haiku); the Codex reader was not, its CLI not signed in on this machine. Then
`pnpm yard check --check words.cold-read-list --game pelagic`: 187 lines read by two or more readers, 71 not passed, 130
the readers would cut (advisory). Among them: the title's "Pelagic", the settings' headings, the difficulties' tips,
"Maren" and "Old Hollis" unknown when first said, "It's a big pack.", "The Gang" for the deck. The list is the fixer's.

## Asks

Answered (closed) with `pnpm yard ask`: `T4-snow-word`, `T4-settings-client`, `T4-fall-view`, `T4-card-head`.

Filed by the integrator: `T7-setting-events` (gameplay; closed on the trunk), `T7-webkit`, `T7-plan-timeout` (closed on
the trunk), `T7-hand-rule-jump`, `T7-wide-card-face`, `T7-ink-face`, `T7-start-flow` (all harness).

The units' asks stay open: `T7-face-head`, `T7-stop-thing`, `T7-keyword-case`, `T7-cinema-mask` (harness);
`T7-kit-held`, `T7-run-terms`, `T7-ending`, `T7-intro-lines`, `T7-hard-same` (gameplay).

## Late notes

LN2092 and LN2093 came in during the round. LN2093 corrects LN2092: this lane does not hold the merged trunk, so the
shell's terms and wiki card face are a fix round's work after the stage's end, not this round's. No screen test moved
because the shell changed under it.

## Decisions

- A hand card no play takes is `aria-disabled`, not `disabled`, so a tap shows it and the keys reach it; a press on it
  picks nothing up. To overrule: give `AimButton` back `disabled={props.plays === 0}` in `client/fight.tsx`.
- The gang drawer draws the hand's desk face (120x170), two to a row, and its strip over the deck. To overrule: change
  `DRAWER_CARD` and the order in `client/gang.tsx` `GangDrawer`.
- A follower's figure and a source's token keep `data-card-uid` and their zone, which `screen.installed-card-seen`
  reads, and the harness is asked to read faces only in wide-card.spec (`T7-wide-card-face`), rather than hiding a
  `.card-text` in them. To overrule: drop the two attributes in `client/fight.tsx`; the gate then fails on 61 cards.
- The hand fans past its cards' size instead of laying them smaller side by side (`client/table.tsx` `ROW_RULE`), until
  the shell's rule is continuous (`T7-hand-rule-jump`). To overrule: remove `ROW_RULE`; the resize sweep then fails.
- The trunk's mends for `T7-setting-events` and `T7-plan-timeout` were not brought into the lane: LN2093 says the
  harness merges the trunk at the stage's end, never under a running workflow. The phone run and play.spec stay red
  until then.
- The gate was run with `--record`, the recipe's command reading nothing of a build it had not made.
- T6's ten scene renders stay in the art run beside the build's (unit-8's choice). To overrule: delete
  `art-runs/yard-pelagic/final/lime-mat/scenes/a*-*.png` and make the screens again.

## Done and open

Done: the eight units joined, in fifteen checkpoints with the cold read's; eight defects mended, each with a test that fails without its
fix; the four T4 asks answered; the art handoff checked; the stage sample written; the drawing and input loops run on
one build and timed; the composed screens made (their `screens.json` and `scenes.json` left uncommitted with the pictures, LN2038); the gate run on the tree it gates; the cold read run last.

Open, worst first:

1. The phone form: the hand's faces cannot hold their words, tip spans are under a finger's size, and a tap on a hand
   card opens a glyph's tip (`screen.phone-fits`, `screen.phone-press-size`, `screen.phone-no-hover-only`).
2. Pressing BALANCE or a basic-source setting between fights changes the deck with no event, and the page's replay never
   ends (phone-play, play.spec). Mended on the trunk (`T7-setting-events`); it reaches this lane at the stage's end.
3. Practised names and words cut on the practice page, the clean-out and two fights (`screen.clipping`).
4. No recorded run page offers a hard fight among its ways (`screen.harder-way`).
5. The art check: the title page draws no picture, the intro pictures are stand-ins, the run page and the drawer hold
   few hues, the busiest fights' figure band is over the line, and 33 figures lose their outline (`art.screens`).
6. The clean-out's list fails the frames (LN2089), until the harness's gesture behind a click lands.
7. The composed fight at The Blue shows an empty hand, and on its ten figures two plates overlap and the far row's chips
   sit over their plates; each foe's aim target is partly under its plate on `fight-aim` (`screen.covered`).
8. Four shell specs wait on harness asks: `T7-ink-face`, `T7-start-flow`, `T7-wide-card-face`, `T7-plan-timeout` (on
   the trunk).
9. Four pairs of cards open with alike words (`page.look-alike`, the content's).
10. The units' open asks, listed above.
