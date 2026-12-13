# T7 r5 p0: fixer

Stage T7 (the slice) of `beast`, round 5, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `fe52350b7`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, probes, shots and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r5/p0/fixer/`.

## In one line

The three gate checks that failed after the trunk's merge are mended where the lane can mend them: every control has a
tooltip, and the hand stays within the fight's word budget. What still fails `screen.clipping` is the shell's own
offer and the shell's card fit, both filed as asks. LN160's client half is done. The Ceiling no longer brings back the
relapse that LN156 took off the burst. The forfeit's words now follow the Stunt Mat and the run's last fight. The
lookers' other findings are mended at their causes, each with a test, or filed as asks.

## The build to play, and the loops on it

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The loops read the build
`packages/shell/dist/beast` with `index.html` `e6fd461dd256`.

- **Client suite:** 11 files, 273 pass (262 at round 4's end). `tsc` is clean on the client, its tests and the game.
- **The game's fast tests:** 25 files, 378 pass and 2 expected fails. Its soak tests pass (the whole-run tests and
  S21's fight-ends test, 5).
- **`pnpm gfx --game beast`** (`gfx-4.log`): green in 166 s. 107 frames, 0 failing; facts at five sizes, 26 of 26
  plants.
- **`pnpm gfx:input --game beast`** (`gfx-input-3.log`): 43 pass and 1 fails, on the same build. The resize sweep
  passes. The one red is the harness's recorded-run spec on beast's first fight (ask T7-record-progress, below). My
  first input run (`gfx-input-1.log`) also failed `tip-open` at 1024 by 768; that was mine, and it is mended (row 20).
- The composed screens and scenes in `art-runs/yard-beast/final/gloss/` are from that build (`screens-2.log`).
- `pnpm sim:ends` on Hard (`ends/`): 40 dev seeds, 308 fights, 0 that cannot end (24 past the fence, 21 of them the
  Counting Man; ask T7-act1-wall); 40 confirm seeds, 301 fights, 0 that cannot end (16 slow, all the Counting Man; 5 where the
  sim's player dawdles).

## The gate

`pnpm yard check --stage T7 --game beast --record` on build `e6fd461dd256` (`gate-3.log`; verdicts in
`yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T7.json`), and again after the cold read (`gate-5.log`: the same
verdicts but the cold-read list's). Blocking: `screen.clipping` alone.

- **Pass, every gate but one:** `screen.tip-every-control` and `screen.words-at-rest-fight` (round 4's head failed
  both), `screen.map-shows-ahead`, `screen.truth`, `screen.harder-way`, `screen.dress`, `screen.figure-size`,
  `page.says-true` (153 claims), `page.every-card-renders` (16,974), and the rest.
- **Fail, gate:** `screen.clipping`, 29 faults, every one the shell's: 25 the offer's hidden ": " (ask T7-unseen-cut)
  and 4 A Week Goes By's words under a pixel past their box at 1920 and 2560 (ask T7-words-past-slack).
- **Fail, band:** `art.screens`, 38 faults, as at round 4's end: the figure band over the line at every size, two
  screens at 1280 by 720 under the hue line, and eleven scene pictures under it (LN151).
- My first gate of the round (`gate-1.log`) also blocked on `screen.map-shows-ahead`: my first mend of room 10a had
  titled it by the key's word, and the check wants the kind's own. The kind is now worded "Fight" in the content.
- **Fail, advisory:** `words.cold-read-list`, 148 entries (180 at round 4's end): 74 lines the readers would cut, 23
  that do not read cold, and the rest split or unread. The cold read (`node harness/readers/stage.ts --game beast
  --question words`, three runs, `coldread-3.log` to `coldread-5.log`) read all 349 lines with two trusted readers
  (claude-opus and claude-sonnet; codex and claude-haiku were replaced on the plant); 658 answers are on file. Of this
  round's new lines one is on the list: the disc's tooltip title "End turn: the pen bursts" (2 of 2 would cut it). Three
  pages were refused a photograph in run 4 (drawn otherwise than their fact files: `example-1-scared`, `example-2-laid`,
  `fight-hand-9`).

## The Ceiling (looker-rules 7, first-timer 5; LN152, LN154, LN156)

**Cause.** Under The One with the High Ceiling, a pen short of its push never bursts. Once the rattle has taken its last
bar, everything in it walks out. The rule let it walk out "with its Fright kept, neither riled nor calmer"
(`mechanics/pen/press.ts rattle`). A thing past its nerve therefore ran back in at the next press, which is the `stays`
relapse.

**Read first** (scratch `read/ceiling.ts`). The Loud-first player of round 4 played the Hard starter with the Ceiling,
in every fight of the pack, on 21 seeds:

| | fights | won | ended | walks | relapses | fights with a relapse |
|---|---|---|---|---|---|---|
| Before | 525 | 404 | 525 | 630 | 1,355 | 213 |
| After | 525 | 448 | 525 | 398 | 0 | 0 |
| After, 21 more seeds | 525 | 455 | 525 | 357 | 0 | 0 |
| After, Regular | 525 | 449 | 525 | 406 | 0 | 0 |

**Mend.** A walk now lets things out as a burst does (`letOut`, shared by `burstPen` and `rattle`). Each thing loses its
panic and goes back down to half its nerve under the pack's `half`, and it is not riled. The trophy's words say so
("walks out, back down to half its nerve"), and so do the forecast and the plate's tip. The synthesis has an
"As built (T7 r5)" block under 7.3.

**Tests.** `test/press.test.ts` "The One with the High Ceiling ..." fails with the old walk (read red); `probes-t7` holds
the trophy's words.

## The lookers' findings

S is looker-screen, R looker-rules, F the first-timer.

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | R1, F3, F9 (2): `screen.tip-every-control`, 150 faults | An aimed hand card was a `UiButton` with no tooltip; the cover's and the ending's buttons were plain buttons | `AimCard` ("Play Surprise!", how to aim it); the cover's controls and the ending's are `TipButton`s with the shell's words; `GameWords.kinds` says what scare, skill and junk mean | `test/tips.test.tsx`, copied from the template (read red with the aim tooltip taken off, and with the title button's) |
| 2 | R2 (2): `screen.words-at-rest-fight`, `fight-hand-9` at 33 words; S5, F6, R10 (2): a hand of eight at 1024 is nameless spines | `handSlots` called the shell's new `handRow` with no rule, so nine cards stood side by side, all named | The shell's `handRow` with `{ wholeLeast: 96, wholeMost: 7 }` (LN160). A spine keeps its name where 72 px of it is in sight, in a hand of seven or fewer; a hand of eight or more stays nameless spines by the owner's word budget (decision 2) | fight "stands a hand of six side by side ..." (the nine fan); the gate's check passes on the new facts |
| 3 | R5 (2): LN160's client half | The trunk's shell had moved on | Kinds' meanings; `PlayDisc` drops its own `quiet` and `hushDisc` (the shell's `pressed` and `quiet` close it); the style's screens floor recorded again (16 screens, 28.1%). The client's `if (h === undefined) return null` is the template's own line now, kept, since beast draws its own hand | tips test; the disc's two old tests went with the code they held |
| 4 | R7, F5 (2): the Ceiling's relapse | above | above | above |
| 5 | R6, F8 (2): the forfeit's words ignore the Stunt Mat and the run's last fight | Every forfeit line said the plain rule | `owedNow` (the bar: the Mat takes the first; nothing owed with no fight to come), `dareSaid` with `Owing` (the forecast), the dare chip's Mat clause; `moreAhead` says whether a fight is to come | fight "says what a forfeit costs ...", run-pages "shows a forfeit owed ..." |
| 6 | S1 (2): a card dealt under a still pointer stayed pointed | Its enter came and its leave never did | `watchPointed`: each move of the pointer reads the pointed card again | fight "reads a pointed card again at each move ..." |
| 7 | S2 (2): You Haven't Heard the Prize! and the Read page at 1024 wore no Loud chip | A title over 20 letters, or a face under 136 px, dropped the chip | `BeastFace.loud` keeps the number; `LoudOver` draws the chip at the picture's foot wherever the title or the width leaves none, and none where the words took the picture's room | run-pages "draws a card for sale with its whole name, and a narrow face's Loud chip off its title" |
| 8 | F2 (2): "→10" read "→1" at 1024 | The past-nerve chip and the preview did not both fit a narrow plate | While a card shows its number, the number takes the chip's place | fight "puts a held card's number in the past-nerve chip's place ..." |
| 9 | R8 (1): a press that met a dare said nothing | The plan judges only dares due now | `metSaid`: a shut that catches as many as an open dare bets on says it meets it | fight "says a press meets an open dare ..." |
| 10 | R9, S7 (1): a room's name ran into the next sentence; 10a titled "Guard post" under the fight's cross | The name had no full stop; the content worded the last guard post "Guard post", a word the key does not have, under the fight's mark | `roomLine` (the name as its own sentence, first); the kind `post` worded "Fight" in `content/map.ts`, as `open` and `middle` are (what ask T7-post-word wanted; the file is this stage's by LN119) | run-pages "says a room's name as a sentence of its own, and gives each mark of the plan one word" (read red with the old word); map.test's words |
| 11 | R10 (1): "TAKE TAKE COVER" | The engine's name for a take | A card won's tooltip is its name, its rules and "Click to add it to your deck." | run-pages "names itself once in its tooltip ..." |
| 12 | R10 (1): "is waiting further on" on the last fight | The tip read only the ending | `behindTip` takes `moreAhead` | run-pages "says what got out waits further on while a fight is to come ..." |
| 13 | S6 (1): a held thing wider than its door | The door was 0.72 of the height for every thing | `heldDoorWidth` by the thing's reach, as a cage's | fight "draws the held door as wide as ..." |
| 14 | S8 (1): LEAVE jumped 370 px after a take-out | The take-out and the deck row went | `TakenOut` keeps the place: "A card is taken out" and the deck at its size | run-pages "keeps the take-out's place ..." |
| 15 | S9 (1): a burst's plate held a number neither before nor after | The calm was told before the burst, and a plate drew panic on a thing with nerve left | The burst is told first; a plate draws no panic on a thing below its nerve | soft-lock "tells the pen bursting before ...", fight "draws no Fright past its nerve ..." |
| 16 | S11 (1): narrow faces left out the main effect | Two numbers at most, and no scaler | Up to three numbers; a scaler's as "2×" and the glyph of what it counts | fight "shows on a narrow hand card the numbers ..." extended |
| 17 | S12 (1): NAMES left the hand's chips unnamed | `NamedUnder` stood only on the pen's, the plates' and the piles' counts | `NamedUnder` on a narrow card's chips and the off-title Loud chip | fight "names every glyph ..." extended |
| 18 | S13 (1): the trophy mark read as an hourglass | A 14 px mark drew an 11 px cup | At least 19 px (tiny, no test) | none |
| 19 | S15 (1): the views never moved | A fixed 214 | 214 and 37 more for each thing caged; the packet's dress row says it | dress "counts the subscribed only from ..." extended |
| 20 | (my loop) gfx:input tip-open at 1024: after a fight opened under a still pointer, a move on Lean on It opened Surprise!'s tooltip | The deal laid the row for the cards dealt so far, so the sixth card re-laid it and Lean on It slid in where Surprise! had stood; the aim card now holds a tooltip, so its hover stayed | While a turn's hand is dealt, the row is laid for the hand it is dealt to (`dealtTo`): nothing slides as cards land | fight "lays the hand's row, while a turn's hand is dealt, ..."; the spec alone and in the loop |
| 21 | (merge) Two client tests and the soft-lock tests broke with the trunk's merge | The shell's tooltip carries `data-tip-line`; seed 7 now deals the moths; the owner's keys no longer reach The Tenant | Read by attribute, by the guards' room, and from the pack's Tenant on the seed whose two hands are the owner's (22) | the same tests |

Not mended in the lane, each with its ask:

- R3, S4: 25 of the 29 clipping faults are the shell's offer's hidden ": " (`ThingOffer` `UNSEEN`), read as words cut:
  ask **T7-unseen-cut**. The other 4 are A Week Goes By's words 0.58 to 0.78 px past their box at 1920 and 2560, on the
  shell's Card fit: ask **T7-words-past-slack**.
- R4: on the Read page at 1024, the shell's narrow face cuts I Bet I Can+'s title and rules at its edges (reproduced in
  scratch `betread.mjs`): ask **T7-narrow-fit**. The off-title Loud chip no longer stands over those rules.
- F10: a hand card's tooltip at the hand's ends covers the pen's counts or the piles: ask **T7-tip-clear**.
- F11: Hard's "less healing" on the shell's new-run page: ask **T7-hard-healing**. "mends 4, to 4" (T7-health-forms),
  "Bleeding" (T7-pen-source), "Relic:" (T7-relic-word) are open asks.
- R10: Cell Nine's scene names the Counting Man over a fight he is not in: ask **T7-cell-nine-line** (gameplay).
- F1: the Rest off screen (T7-rest-seen). F4, S14: the first reward and the boss (T5-card-now, T7-act1-wall; LN44).
  F7: the Barricade's close (T7-close-true). The caption's wrap (T7-caption-wrap).
- The template's tips test pops on an svg leaf's close tag: ask **T7-tips-parser** (beast's copy is mended).
- The input spec "a run recorded as a player's page" never ends beast's first fight: a fresh run opens on the three
  moths, and its policy (the first action not taken in the last two) sets the door to shut, back to hold, then ends the
  turn held, every turn; at 200 clicks the pen held them at day 93. Nothing in this lane changed that fight's flow:
  ask **T7-record-progress** (T7-record-undo's answer did not end it).

Not reproduced, so not changed:

- S3: on this build REGULAR, HARD, BACK and START, and the cover's controls, open their tooltips by mouse at 1024 by 768
  (scratch `newrun.mjs`), and the gate reads the new-run frame (`page:newRun`).
- S10: "0 +?" beside "That clears the room" in 5A: the hits strip and the disc read the same plan, and no saved state
  of it was kept.

## Asks filed

To the harness: **T7-unseen-cut**, **T7-words-past-slack**, **T7-narrow-fit**, **T7-tip-clear**, **T7-tips-parser**,
**T7-hard-healing**, **T7-record-progress**. To gameplay: **T7-cell-nine-line** (A1).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Under the Ceiling, what walks out is calmed as a burst's are (back to half its nerve) and not riled | Keep its Fright and leave it to Duck; or rile it too | 1,355 relapses in 525 fights before, none after; the Loud-first player won 448 against 404 | The `letOut` call in `press.ts rattle` |
| 2 | A hand of eight or more fans by nameless spines; seven or fewer keep their names | Name every spine with 72 px in sight | Nine named read 33 words at rest against the owner's 30 (L108) | `spinesNamed` in `table.tsx` |
| 3 | The off-title Loud chip stands at the picture's foot, and a face whose words took the picture wears none (its words say "Loud 6.") | Over the words; or no chip on any narrow face | On the Read page it stood over I Bet I Can's rules | `LoudOver` in `fight.tsx` |
| 4 | The views climb by 37 for each thing caged | The packet's fixed 214 | The looker-screen: the video never moved (LN26); still never moved by danger | `WATCHING_PER_CAGED` in `dress.tsx` |
| 5 | The held door keeps his chalk tick | Take it off (S6: it looks like the plate's "runs in" tick) | The packet's section 9 puts his tick "in" on the door: it says the thing went in | `tick` in `art.tsx heldDoor` |
| 6 | A plate's preview number takes the past-nerve chip's place while a card is held | Smaller type for both | At 1024 a plate holds one of them; the bar's run still shows what is past | `ThingPlate` in `fight.tsx` |
| 7 | The last guard post's kind is worded "Fight", its room's name in the line | A mark of its own and a key line for a guard post | The key gives a mark one word (the verifier, T7 r1); the gate's `screen.map-shows-ahead` wants each stop's kind's own word, so the title cannot take the key's instead (my first mend did, and the gate refused it) | `PLAN.kinds.post.word` in `content/map.ts` |
| 8 | The soft-lock tests deal the owner's Tenant from the pack on the seed with his two hands | Pin the round-2 build to replay his keys | The trunk's merge changed the run's draw; his keys no longer reach The Tenant | `OWNER_HANDS` in `test/soft-lock.test.ts` |
| 9 | With one door setting, the disc's tooltip says "End turn: the door stays open" (or "the pen bursts") | Keep the plan's "hold the door" | The switch said "Door stays open" under it (R7) | `discTitle` in `pen.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: 54 rows each time (LN6 to LN44, LN115, LN116,
LN119, LN124 to LN127, LN151 to LN156, LN160, LN161). None was added while I worked. The result lists each row.

## Done

- The three gate checks that failed at this head: `screen.tip-every-control` and `screen.words-at-rest-fight` pass on
  the new facts; `screen.clipping` fails only on the shell's offer and card fit (asks).
- LN160's client half: the kinds' meanings, the shell's hand row, the disc's own quiet gone, the style's screens floor.
- The Ceiling's relapse mended in the pen's rules, read on 525 fights before and after.
- 20 more mends from the lookers' findings and my own loop, each with its test but one tiny one; two client tests and
  the soft-lock tests mended after the trunk's merge.
- 8 asks filed (7 to the harness, 1 to gameplay).
- The client suite, the game's tests and soak tests, both loops on one build, the composed screens, the gate, and the
  cold read.

## Open

Worst first. Each waits on the ask or band it names, or is this lane's own and small.

- `screen.clipping` (gate) fails on the shell's offer: its hidden ": " is read as words cut, 25 faults on the trophy
  offers and the Stores (ask T7-unseen-cut). Nothing is cut on the screen.
- `screen.clipping` (gate) fails on A Week Goes By's words 0.58 and 0.78 px past their box on the reward at 1920 and
  2560, on the shell's card fit (ask T7-words-past-slack).
- `pnpm gfx:input` is red on the harness's recorded-run spec, whose policy holds beast's first fight for ever (ask
  T7-record-progress).
- `art.screens`, a band: the fight screens' figure band holds more edges than the accepted screens; round 4 named the
  cause (LN151), and nothing this round changed it.
- On the Read page at 1024, the shell's narrow face cuts a long card's title and lines at its edges (ask T7-narrow-fit).
- A Rest and the travel after it happen off screen (ask T7-rest-seen).
- Act 1 is flat until a wall, the first reward offers cards the starter cannot use, and the boss asks for no choices
  (asks T7-act1-wall, T5-card-now; LN44).
- A hand card's tooltip at the hand's ends covers the pen's counts or the piles (ask T7-tip-clear).
- The new-run page says Hard heals less, and it does not (ask T7-hard-healing).
- The chassis's words: a calm told as "mends" (T7-health-forms), the pen's scare as Bleeding (T7-pen-source),
  "Relic:" (T7-relic-word), Shaken's "1" (T7-shaken-count), a keyword split from its number (T7-keyword-break), a wrapped
  caption away from its speaker (T7-caption-wrap), the bar's counts with no tooltip (T7-dress-tips), the rarity pin over
  a long name (T7-rarity-pin), the last blow barely seen (T7-last-blow-hold), the lost ending with no count
  (T7-lost-cells).
- The story's lines: Cell Nine's scene (T7-cell-nine-line), the Tenant's (T7-tenant-moth), the gym's and One Wish's
  (T7-room-lines), the Barricade's close (T7-close-true), Ruth named cold (T7-ruth-cold), the won ending's speaker
  (T7-won-speaker), the bible's burst promises (T7-burst-half), Nan's "Take one." (T5-nan-take), the trophy offer with
  no leave (T5-trophy-leave), Gus named early (T5-gus-early), the loss report (T7-loss-report), the SCP credits
  (T1-credits, G1's).
- This lane's own, each weight 1: the fight reads more as a game with counters than as a video, though the views now
  climb (LN26); the Counting Man's attack reads cross rather than dreadful (LN28); the row-6 scene's picture shows no
  lockers; the cold-read list (advisory) holds 148 lines, one of them this round's.

## Left

- S10 ("0 +?" beside "That clears the room") is not reproduced.
- With the Stunt Mat and one forfeit owed, the bar reads "Forfeit owed: 0 health", the Mat's line behind its hover; a
  bar item with nothing to pay could go instead.
- The cold-read list (advisory) is not worked through line by line; the one new line on it is named above.
- The lookers have not played this build: that is the next look round's.
- The arms of LN156 were not read again: the burst's rule did not change; the Ceiling's walk was read by the sweep above,
  and `pnpm sim:ends` on 40 dev seeds on Hard read 308 fights, 0 that cannot end (24 past the fence, 21 the Counting
  Man's; ask T7-act1-wall).
