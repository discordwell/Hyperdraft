# T7 r6 p0: fixer

Stage T7 (the slice) of `beast`, round 6, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `b375535cf`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, probes, shots and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r6/p0/fixer/`.

## In one line

The three lookers' findings are mended at their causes, each with a test, or filed as asks. Every gate check passed at
this round's start (LN163). The work:

- The unaffordable trophy's hover now says what it does.
- A plate past its nerve names Duck only while the deck holds Duck. Core's shop may still take Duck out (ask).
- A hand of seven at 1024 shows its spine names whole, and every spine shows its numbers.
- Duck's narrow face shows its calm.
- Holding the door now forecasts the things the pen's scare will send in.
- The row-6 and Cell Nine scenes draw their lockers and tally marks.
- The fight wears more of a video: the likes climb, the timeline is in chapters, and his channel mark stands in the
  picture's corner.
- Three card names of five words are cut to four: on a hand card at rest they read as a block of words.

Nothing blocks at the gate. `art.screens` is still a band item, with the cause round 4 named.

## The build to play, and the loops on it

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The loops read the build
`packages/shell/dist/beast` with `index.html` `9d55856c0b8b`.

- **Client suite:** 11 files, 281 tests, all pass in the loop (273 at round 5's end). `tsc` is clean on the client and its
  tests.
- **The game's fast tests:** 25 files, 378 pass and 2 expected fails, after the card renames (`game-2.log`).
- **`pnpm gfx --game beast`** (`gfx-4.log`): green in 179 s. 108 frames, the new `fight-hand-7` among them, 0 failing.
  Facts at five sizes, 26 of 26 plants. Three earlier runs went before it. `gfx-1.log` was red on the five-word card name
  (row 21). `gfx-2.log` was red on a test whose premise the rename changed. `gfx-3.log` was green on the build before
  row 12's intents.
- **`pnpm gfx:input --game beast`** (`gfx-input-2.log`): 44 pass, the resize sweep among them. The harness's recorded-run
  spec passed in 48 s on this build. It failed after 3.1 min on the build before (`gfx-input-1.log`), as at round 5 (ask
  T7-record-progress), so I count it as flaky, not mended.
- The composed screens and scenes in `art-runs/yard-beast/final/gloss/` are from this build (`screens-2.log`).
- No rule of the pen changed this round, so `pnpm sim:ends` and the soak tests were not run again.

## The gate

`pnpm yard check --stage T7 --game beast --record` on build `9d55856c0b8b` (`gate-3.log`, and `gate-5.log` after the last
cold read; verdicts in
`yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T7.json`). Nothing blocks.

- **Pass, every gate:** `screen.clipping`, `screen.tip-every-control`, `screen.words-at-rest-fight`,
  `screen.map-shows-ahead`, `screen.truth`, `screen.harder-way`, `screen.dress`, `screen.figure-size`, `screen.scene-shown`,
  `screen.resize-sweep`, `page.says-true` (153 claims), `page.every-card-renders` (16,975), and the rest. As LN163 says,
  round 5's two open items on `screen.clipping` (asks T7-unseen-cut and T7-words-past-slack) are settled.
- **Fail, band:** `art.screens`, 38 faults, as at round 5's end. The figure band is over the accepted screens' line at
  every size (10.8% to 18.9% against 10.5% to 12.1%). Two screens at 1280 by 720 are under the hue line, and eleven
  painted scenes (the intro's, the act's close) are under the scenes' hue line. Round 4's probe named the cause (LN151,
  LN163): the cage bars drawn on caged figures, the plates, the ground. Its probe read 12.3% to 18.5% on four screens;
  this build reads 10.8% to 18.9% on five. I did not probe this round's chapters and channel mark on their own. The row
  scenes this round drew are not composed for the check.
- **Fail, advisory:** `words.cold-read-list`, 140 entries (148 at round 5's end): 72 lines the readers would cut, 41
  split, 23 that do not read cold, and 4 that fail by rule. The cold read (`node harness/readers/stage.ts --game beast
  --question words`, five runs, `coldread-1.log` to `coldread-5.log`) read all 351 lines with two trusted readers
  (claude-opus and claude-sonnet; codex and claude-haiku were replaced on the plant); 694 answers are on file, and the
  last run found nothing left to ask. Three pages were each refused a photograph in one run and read in a later one
  (drawn otherwise than their fact files). Of this round's new lines, two are on the list in three entries: the renamed
  card's tooltip "Never Seen This Before" and its buy, "Buy Never Seen This Before for 15", as every other card's are.

## The lookers' findings

R is looker-rules, S is looker-screen, F is the first-timer. Each test is in the client's `test/` folder unless it starts
with `games/`.

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | R1, F6 (2): an unaffordable trophy's hover said only "Not enough prize money." | The shell opens the innermost tooltip under the pointer. The disabled button inside `NotNow` made its own tooltip from its `reason` | The button carries the full words: why, and what the thing does (`CardButton` `notNowTip`, `TrophySale` `why`). Cards for sale had the same fault | run-pages "fades a card for sale he cannot afford ..." (red without the mend) |
| 2 | R2 (2): the past-nerve tip named Duck after Duck was taken out | `frightLine` named Duck for every deck | The plate names the deck's own calming card (`calmerIn`), or none | fight "says on a thing's plate and push the Fright Indoor Voice lands ..." |
| 3 | R3, S2, F3 (2): a hand of seven at 1024 cut "SURPRISE!" to "SURPRI" and "ROOM FOR ONE MORE" at its foot | The shell's named spine sets the name beside the Loud chip in about 31 px, and its last name step still overflows. No frame held a hand of seven at 1024 | Beast draws each spine's marks under its glyph (`SpineMarks`): its numbers, and in a hand of seven its name across what is in sight, at a size where every word stands whole, else none. New frame `fight-hand-7` | fight "draws each spine with its numbers, and its name whole ..." |
| 4 | F4 (2): in a hand of eight or more, alike spines could not be told apart | A spine showed its Loud chip and glyph only | Every spine shows its numbers (`cardNumbers`): Put Up Bars "6", Mixed Company "6×", Lean on It "5, 2", Hold the Door "5". Names stay off for eight or more, by the word budget | the same test |
| 5 | R8, S3 (2): at 1024, Duck's narrow face showed its Block alone, and I Bet I Can's no dare | `cardNumbers` dropped every operation with no number, and the dare's | Duck's calm is a glyph of its own (`calm`, no number), and the dare's bet a dare chip | fight "shows on a narrow hand card the numbers ..." |
| 6 | S4, F1 (1, 2): holding the door set up a burst on the next turn, and nothing said so | The forecast said only "every loose thing takes 1 Fright" | The forecast names the things the pen's scare takes to their nerve, and says they run in when that turn ends (`scaredIn`). Each loose plate's tip says it too | fight "names things of one name once ..." (the scare block) |
| 7 | F2 (2): the Rat Swarm took an aimed card on its middle 100 px | The figure's pointer box was 0.6 of its height wide | The figure's tooltip, click and drop zone are as wide as the thing reaches (`figureWidth`) | fight "takes the pointer, a click and a dropped card across the whole of a wide thing ..." |
| 8 | R4, S9, F11, LN163 (2): the row-6 scene showed no lockers, and Cell Nine no tally marks | Every story picture stood on the one hall | The stand-in draws what the lines name: open lockers with the end one shut (a1-mid), and tally marks in rows on the walls (a1-late) (`roomProps`) | look "draws in a scene's stand-in what its lines name ..." |
| 9 | R5, F12, S12, LN26, LN163 (2, 1): the fight read as a game with counters, and the likes never moved | The dress was a thin bar and one line, and the likes were a fixed 1 | The likes climb 3 for each thing caged. The timeline is in chapters, one for each thing in the room. His channel mark stands faint in the picture's top right corner, and the captions keep clear of it. The packet's dress rows say so | dress "counts the subscribed ...", "draws the chapter ..."; fight "stands his channel's mark ..." |
| 10 | R6 (1): SKILL's meaning was false for six cards | The meaning named four effects as if they were all | Scare: "Its words frighten things, more than its Loud number does." Skill: "Any other card: bars, Block, cards, Hype, the pot, the days, a rule for the rest of the fight, or its Loud number alone." | words "each kind of card's meaning" (red with the old words) |
| 11 | R7 (1): the Loud chip covered the glyph in the shop's deck row | The off-title chip stood at the picture's foot on 84 px faces | A face whose rules are its hover's stands the chip at its own foot, centred (`LoudOver` `under`) | run-pages "stands a rules-less small face's Loud chip at its foot ..." |
| 12 | R10 (1): a card's preview left the hits strip and the intents as they were | The preview held the pen and Block only | The preview holds the press's plan after the play (`PlayPreview.hits` and `caught`, from `planOf` on the played copy): the hits strip shows the hits dashed, and a thing the press would then catch wears the cage as its intent | engine "Duck's preview", "a card's preview" |
| 13 | S5 (1): "Forfeit owed: 0 health", "−0", "✸ 0" and "✚ −0" | Each count was drawn at 0 | None in the bar at 0; the Stunt Mat's take is its trophy glyph; no hits strip with no hit coming; a shield where Block stops all of it | run-pages "shows a forfeit owed ..."; fight "draws the hits coming ...", "says by his plate ... the forfeit owed ..." |
| 14 | S6 (1): with NAMES on, Loud chips had no names, and names sat over their glyphs | The name was drawn inside the 24 px chip, and the chips' row took the page's light ink on the card's paper | The name stands under the chip, in the card's ink | fight "names every glyph of the pen ..." |
| 15 | F10 (1): with NAMES on, a thing's push chip was named "Safe" or "Euclid" | The chip took its glyph's name | It is named "Push", as the pen's is | the same test |
| 16 | S7 (1): plotting a lower room dropped the rooms above it; an open room's tip said not that a click goes there | `plotCourse` cut the course at the room it came from | A room in a course room's row, joined to both neighbours, takes that room's place. An open room says "Click to go there." | run-pages "is a walkable chain ...", "has a stop for each way on ..." |
| 17 | S8 (1): for about 2 s of a burst the plates showed after and the pen before | The plates read the folded view; the pen read the presented observation | Once a calm has folded in a bursting press, the pen plate reads the newest pen, and no held door or runs-in tick is drawn (`burstLetOut`) | fight "reads a burst's pen as the press leaves it ..." |
| 18 | S11 (1): a lethal END TURN forecast did not say the run ends | The forecast knew nothing of his health | "That takes all your health, and the run ends." | fight "names things of one name once ..." |
| 19 | F9 (1): the Stunt Mat's forecast said a forfeit lands, then that the Mat takes it | The Mat's clause was added after the plain rule | The Mat's take is said first, and what is left after it | fight "says a forfeit ...", "says what a forfeit costs ..." |
| 20 | S13 (1): "Office Chair and two Hall Moths run into the pen"; the Read page's SKIP said "Close the book"; "A card is taken out" | No article for one thing; the game's word for leaving the Read; no name kept | "the Office Chair"; `finishUpgrades` "leave without making a card better" (content/index.ts); the take-out names the card it took | fight "names things of one name once ..."; run-pages "keeps the take-out's place ..." |
| 21 | (my loop) the new hand-of-seven frame read "a block of 5 words: Never Seen Anything Like It" at 1440 | Three card names are five words, which stand whole on a hand card at rest | Renamed to four words: A Prize Nobody Wanted, And the Prize Is..., Never Seen This Before (dated, `mechanics/pen/cards.ts`) | words "a card's name is four words at most" |

Not mended in the lane:

- S1 (2): once, an aim card's tooltip stayed open over the stage. Not reproduced. The likely cause is the shell's: an
  open tooltip whose anchor is unmounted is never closed. Filed as ask **T7-tip-orphan** (harness).
- R2's other half: Nan's hatch may take Duck out of the deck (core `run/fence.ts removable`), so LN153's means is not in
  every deck. Filed as ask **T7-keep-answer** (gameplay).
- S2's suggested gap ("clipping does not read words covered by a sibling"): the cut name was cut by its own box, and the
  gate had no frame of a hand of seven at 1024. The new frame `fight-hand-7` covers it, so no ask is filed (decision 6).
- R11: the Coat Rack's lines over an Office Chair are ask **T5-room-story** (gameplay), already open.
- R9, S10, F13 (1): the Counting Man's attack reads cross (LN28). Seven repaints are on file as rejected
  (`rejected/gloss/char.boss_1.attack.*`); I made no eighth (decision 7).
- S9, F11 (1): every fight room stands in the one corridor. Rooms of their own are a painting job of the style's, and
  more drawing in the figure band adds to the `art.screens` band (decision 8).
- F5 (T7-rest-seen), F7 (T5-card-now, T7-act1-wall), F8 (T7-act1-wall), F14 (T7-health-forms, T7-relic-word,
  T7-hard-healing): the open asks they name.

## Asks filed

To the harness: **T7-tip-orphan**. To gameplay: **T7-keep-answer**.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A plate past its nerve names the deck's calming card, or none; the shop's removal of Duck waits on core | Draw no Duck tip at all; or make Duck kept in the lane | The shop's removal list is core's (`run/fence.ts`), a gameplay path | `calmerIn` in `fight.tsx`; ask T7-keep-answer |
| 2 | Beast draws a spine's name under its glyph, across what is in sight, and only in a hand of seven or fewer; every spine shows its numbers | Name every spine (the first-timer's finding 4); or leave the shell's name beside the chip | Nine named spines read 33 words at rest (round 5); numbers are not words, and they part Put Up Bars from Mixed Company and Lean on It from Hold the Door | `SpineMarks` and `spinesNamed` |
| 3 | The kinds' meanings are reworded; no card is retyped | Type the noise-only cards as scares | A card's type sets core's `attack` flag and the simulation's card value (`sim/eval.ts`) | `words.kinds` in `client/index.tsx` |
| 4 | Three card names cut to four words: A Prize Nobody Wanted, And the Prize Is..., Never Seen This Before | Keep the names and file the block rule against card names as a harness ask | A five-word name on a whole hand card fails the owner's fight budget (L108) at 1440 and up | `KINDS` in `mechanics/pen/cards.ts` |
| 5 | LN26: likes that climb, a chaptered timeline and his channel mark in the corner | Captions restyled as bottom subtitles; a face cam in the stage | Subtitles at the picture's foot would cross the plates; a face cam adds edges to the figure band (`art.screens`) | `Timeline`, `ChannelMark`, `likes` in `dress.tsx` |
| 6 | No ask for "clipping does not read covered words" (the looker-screen's finding 2) | File it | The name was cut by its own box (scrollWidth 44 in a box of 31), and no frame held a hand of seven at 1024; the new frame holds one | File the ask |
| 7 | No eighth repaint of the Counting Man's attack | Paint again | Seven tries are rejected on file (afraid, blank, dismayed, googly, roar, scream, sleepy) | A style round on his attack |
| 8 | The fight rooms keep the one corridor | Draw each room's props in the stage | The figure band is already over the accepted edges at every size | A painted backdrop per room |
| 9 | The lockers and the tally marks are drawn in code in the packet's flat inks | Paint the two scenes | A stand-in reads the lines now, and no image job was needed | Paint `scene/a1-mid` and `scene/a1-late` |
| 10 | The Read page's leave says "leave without making a card better" | Keep "close the book" | Its SKIP said "Close the book" (S13) | `finishUpgrades` in `content/index.ts` |
| 11 | The likes climb 3 for each thing caged | Another number | About a tenth of the 37 views each thing brings | `LIKES_PER_CAGED` in `dress.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: 55 rows each time (LN6 to LN44, LN115, LN116,
LN119, LN124 to LN127, LN151 to LN156, LN160, LN161, LN163). LN163 was in the file when I started, though the brief's
launch list ends at LN161. No row was added while I worked. The result lists each row.

## Left

- The lookers have not played this build: that is the next look round's.
- The new scene stand-ins (lockers, tally marks) are not composed for `art.screens`, which reads the painted scenes only.
- The fight room props, a painted Counting Man's attack and a painted row-6 scene are not made.

## Done

- 21 mends from the three lookers' findings and my own loop, each with a regression test.
- LN26's dress louder: likes, chapters, the channel mark. LN163's row-6 picture: the lockers, and Cell Nine's tally marks.
- 2 asks filed.
- The client suite and the game's fast tests, both loops on one build, the composed screens, the gate, and the cold read.

## Open

Worst first. Each waits on the ask or band it names, or is this lane's own and small.

- Nan's hatch can take Duck out of a deck, so LN153's means is not in every deck (ask T7-keep-answer).
- Once, an aim card's tooltip stayed open over the stage (ask T7-tip-orphan).
- A Rest and the travel after it happen off screen (ask T7-rest-seen).
- Act 1 is flat until a wall, and the first rewards read counts the starter does not make (asks T7-act1-wall,
  T5-card-now).
- `art.screens`, a band: the figure band holds more edges than the accepted screens at every size; round 4 named the
  cause (LN151, LN163).
- The harness's recorded-run spec in `pnpm gfx:input` passed on the final build and failed on the one before: its policy
  can hold beast's first fight for ever (ask T7-record-progress).
- The lane's own, each weight 1: the Counting Man's attack reads cross (LN28); every fight room is the one corridor; the
  cold-read list (advisory) holds 140 entries, three of them on this round's lines (the renamed card's tooltips).
- The open asks of round 5 that this round's lookers saw again: T7-narrow-fit, T7-tip-clear, T7-hard-healing,
  T7-health-forms, T7-relic-word, T7-pen-source, T7-shaken-count, T7-dress-tips, T7-rarity-pin, T7-caption-wrap,
  T5-room-story, T7-tenant-moth, T7-room-lines, T7-cell-nine-line, T5-gus-early, T7-ruth-cold, T5-nan-take,
  T5-trophy-leave, T7-close-true, T7-won-speaker.
