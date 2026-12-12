# T7 r2 p0: fixer

Stage T7 (the slice) of `beast`, round 2, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `5977ef646`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, the paint batch, probes and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r2/p0/fixer/`.

## In one line

The call is told once (LN119), and the three lookers' findings are mended at their causes where the cause is this
lane's: 24 mends, each with a test that fails without it, four small ones, and LN28's two attacks painted again. Five
findings whose cause is the shell or the story's content are filed as asks. The gate blocks on the same four checks as
round 1, each waiting on a harness ask.

## The build to play

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The loops ran with `YARD_GFX_PORT=4971`.
The build the loops, the cold read and the gate read is client `8739705636dd`.

## What was done

Finding numbers are the lookers': R (looker-rules), S (looker-screen), F (first-timer). I broke each mend in place, ran
its test red, and put it back (`mut.py` in my scratch), except where the test names a function the mend adds.

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | LN119, R1, F2: the call told twice, a run opening on five screens | `content/map.ts` `SCENE_SOURCES` played the call (slot `call`) on the cold open's row | The plan's row scenes leave the call out: it is the intro's third picture alone. `game.json` names `content/map.ts` in the graphics lanes. The client's `PAINTED_AS` (the call's painting) goes with it | games/beast/test/map.test "tell the call nowhere on the plan: it is the intro's third picture, so no row's scene says its lines again" |
| 2 | F1: the plan drew links that are not there | `grid.tsx` `corridor()` ran every corridor between two rows along one middle line | Each corridor is a short stub out of each door and one straight run of its own; corridors are drawn thinner (6, 3 and 2.5 px), so runs that leave one door side by side read apart | run-pages.test "draws each corridor on a run of its own: two corridors touch only at a room they share, on every seed's plan" (24 seeds, two sheet sizes) |
| 3 | S1: a row's scene flashed back over the fight | `onStep` counts a step's scenes from 0, while the page replays from the observation before the step, which still holds the scene | A scene is drawn over the page only while the page's observation holds the newest observation's scenes (`views.tsx` `scenesNow`) | facts.test "draw a row's scene over the page only while the page shows the newest observation's scenes" |
| 4 | R6, R7, F13: scenes drew code dolls, the lost ending grinned | The stand-in panel drew every person in code | Scenes stand painted Nan, Ruth and him as host (camera, thumb up); the lost ending stands his painted sulk behind the drawn cage. The pictures are held inside the drawing, since an SVG shown as a picture loads no file (`art.tsx` `painted`, `INLINE`) | look.test "stands the painted figures in a scene's stand-in and the lost ending..." |
| 5 | R4, F5, S11b: the won ending dropped Act 1's close and never said the run was won; TITLE SCREEN moved | `endingLines` said one line over his block | The won ending stands over `panel.act1_close` with the bible's `a1-close` lines by speaker, two a page as a scene says them, then a last page: "You won the run!", what he locked up, TITLE SCREEN, always at the right (`views.tsx` `endingPages`, `Ending`; `ART.close`). Its first frame is a scene shown whole, composed into `final/gloss/scenes/act1-close-*` | fight.test "ends a lost run on him locked in his cell, and a won one on Act 1's close, painted, with its exchange and the run won"; run-pages "ends on the story's own words" |
| 6 | R3, F10a: a way in said a clause a turn | `captionsOf` cut a sentence into captions and the fight drew one a turn | A turn says one beat: a line whole in up to three captions stacked at once, or a sentence of a longer line; its speaker named on its first caption (`dress.tsx` `beatsOf`, `captions`) | dress.test "open each room with its way in, said whole..." (every beat is whole sentences) |
| 7 | R2, S4, F6: hand names split mid-word at 1024 | The Loud chip took 43 of a 98 px face's title bar | A narrow hand card draws its Loud chip in the room its rules leave, its name across the face's top (`fight.tsx` `NarrowCard`) | fight.test "gives a narrow hand card's name the whole top of its face..." |
| 8 | S4: deck drawer names split at 1024 and 1280 | Twenty faces stood at 72 px | The drawer shows each card once with its copies (×n), at 96 px at every height of the grid (`views.tsx` `deckGroups`) | run-pages.test "shows each card of the deck once in the drawer, with its copies..." |
| 9 | F3: a card with no target said it was junk | Every card with no play now went to Dead Air's line | Junk says it can never be played; a card with nothing loose to aim at says so for now (`fight.tsx` `deadLine`) | fight.test "says a card with nothing to aim at can't be played right now, and keeps never for junk" |
| 10 | F4: the pen's scare at each turn's start never shown | No page read `PenView.scareNext` | The forecast and the hold's tooltip say it: "at your next turn, every loose thing takes 1 Fright" (`pen.tsx` `scareLine`) | fight.test "says on the forecast and the hold's tooltip that what is in the pen scares..." |
| 11 | F7, S7b, R10c: Riled named before its cause; a Shaken chip not counted | `hitWhy` read only core's `byThen`, which leaves out what the screen shows now | A hit's tip names the burst as Riled's cause and counts a status shown now (`table.tsx` `hitWhy`) | fight.test "says on a hit's chip why it lands at its number..." |
| 12 | S5: a card's forecast stayed after the card was gone | A card that leaves the hand fires no pointer-leave | Pointing ends when the card leaves the hand (`fight.tsx` `livePeek`) | fight.test "ends a card's pointing when it leaves the hand, so its forecast goes with it" |
| 13 | R9, S12, F17e: the disc's tooltip covered the press | It stayed open while the press played out | While a replay plays, the disc's tip closes and none opens (`pen.tsx` `PlayDisc` `quiet`) | fight.test "gives the play disc no tooltip while the press plays out..." |
| 14 | S3: the pen's row ran past its plate | Nine counts at 20 px and 14 px gaps in 270 px | Past two optional counts the plate draws them at 16 px, closer, and wraps (`pen.tsx` `penDense`) | fight.test "draws a crowded pen's counts smaller and lets them take two rows..." |
| 15 | R5, S14, F14: a Hard room's pay only in its tooltip; marks not in the key | The plan drew no pay; the key listed kinds only | A trophy on every Hard room ahead; the key names each mark the plan draws (cleared, walked past, got out, pays a trophy) (`grid.tsx` `PayMark`, `keyMarks`) | run-pages.test "draws a trophy on every room ahead that pays one, and names in the key each mark the plan draws" |
| 16 | S6, S8: a Rest passed into a fight healed with no word; the run page's heal unreadable | Only the run, reward and hatch drew it, in white on the picture | The fight says it by his plate; every heal stands on a chip of paper (`fight.tsx` `RestedNote`, `RESTED_CHIP`) | fight.test "says on the fight what a Rest passed on the way there healed, on its own chip of paper" |
| 17 | S10, F12, F9, F17g: no headings; the Stores read as a bonus; Ruth's page showed no before | No page had a heading; the Stores stood under the last fight's way out | "Pick a card", "Pick a trophy", "The Stores: pick a trophy"; the way out is not said over the Stores; Ruth's page: "Make one card better", each card's hover says what it is now, its leave says SKIP (`views.tsx` `Heading`, `rewardHeading`, `wasOf`; `dress.tsx` `closing`) | run-pages.test "heads each page between fights by what it offers, and says on Ruth's page what each card is now" |
| 18 | S16, F17d: NAMES left the piles unnamed | Only `Count` wrote names | The piles, the cards played and the hits coming are named under NAMES (`pen.tsx` `NamedUnder`) | fight.test "names every glyph of the pen ... when the NAMES setting is on" (extended) |
| 19 | F11: a draw card and two powers wore the Loud speaker | `cardGlyph` fell back to the speaker | A card that draws wears the draw pile's glyph; Megaphone, Everybody Back In and Hold the Door their power's | fight.test "gives a card that draws, and each power, a face glyph of its own..." |
| 20 | R10b: "Hall Moth runs into the pen" with two alike | `namesSaid` knew nothing of the room | Some of several alike are said as "one of the Hall Moths" | fight.test "names things of one name once, counted..." (extended) |
| 21 | F17c: an unaffordable trophy said nothing on hover | A disabled button takes no hover | Faded, with why behind a hover, as a card for sale is (`views.tsx` `TrophySale`) | run-pages.test "fades a card for sale he cannot afford..." (extended) |
| 22 | F15, LN26: the fight did not read as a video | Nothing ran along the picture's foot | A thin progress bar along the top of the hand's band, played in his chalk as far as the room is caged: dress, no knob, no number, no word (`dress.tsx` `Timeline`) | fight.test "runs the video's timeline along the hand's band..." |
| 23 | R8, S17, LN28: the attacks read sleepy | The words asked a lid over each eye's top quarter, and slits | Painted again, one batch of two jobs: the Counting Man's eyes wide and fixed under a brow knotted into a V; every one of the thousand eyes round and wide, its lid folded back, an angry brow over it. The old pair set aside as `rejected/gloss/*.sleepy.png`; words in `art/tables.ts` (dated); job record `art-runs/yard-beast/jobs/t7-r2p0-fix.json`; finals made | art.test "the thousand eyes opens every eye wide round a pinpoint..."; "the Counting Man stares wide and fixed under a brow knotted into a V..." (they read the prompts; the pictures are decision 6) |
| 24 | The first gate run: stacked captions covered tall things' intents at 1024 and 1280 (mine, from mend 6) | The captions stood centred across the window's top | They stand on his side, left of every standing thing's intent by 90 px (`fight.tsx` `captionSpot`) | fight.test "stands the lines said over a fight on his side, clear of every standing thing's intent, at every size of the grid" |

Small, without tests (tiny): the run bar says prize money, the deck and the map in the same words in a fight and between
(R10e, S18c); the drawn cage stands a margin round its figure (S15); the bullhorn's stand-in is a horn with its sound,
not a ringed triangle (S13); the Hype tip says how Hype is gained (F17f).

Tests changed by mend 1: engine.test "passes the row's scenes" and the game's probes-r2 S8 now set Cell One's scene on
the state, since the first row plays none. The style packet says the same: sections 2, 5, 7 and 15.

## The loops and the gate, on one build

Client build `8739705636dd`. Logs: `logs/client-4.log`, `gfx-4.log`, `gfx-input-4.log`, `screens-4.log`,
`coldread-4.log` and `coldread-5.log`, `gate-2.log` in my scratch; the verdicts are `gate-runs/beast/verdicts/T7.json`.

- **Client tests:** 10 files, 238 pass (222 at the start). `tsc` is clean on the client and its tests. The game's own
  fast tests: 22 files, 367 pass and 2 expected fails. The art tables test: 11 pass.
- **`pnpm gfx --game beast`:** 107 frames, 25 failing: the moment class alone, as in round 1 (asks T7-moment-truth,
  T7-fx-words). Facts at five sizes ok, 26 of 26 plants shown. An earlier run failed `ending-won` at three sizes (53
  words against the ending's 30): mend 5 pages it.
- **`pnpm gfx:input --game beast`:** the resize sweep passes on all seven page kinds. Specs: 39 pass, 2 fail: flash at
  LIGHT (ask T7-flash-blocked) and the recorded run's policy (ask T7-record-undo, seed-dependent; it passed on the run
  before), as in round 1.
- **The composed screens:** made again into `art-runs/yard-beast/final/gloss/{screens,scenes}`, Act 1's close added.
- **`pnpm yard check --stage T7 --game beast --record`:**
  - Pass: page.every-card-renders, page.says-true (148 claims), screen.clipping, screen.dress, screen.figure-size,
    screen.glyphs, screen.hand-veiled, screen.intro-pictured, screen.map-shows-ahead, screen.pending-choice,
    screen.resize-sweep, screen.scene-shown, screen.text-contrast, and every advisory but the cold-read list.
  - Fail, on asks, as in round 1: screen.harder-way on run-6a and run-7c (T7-harder-pay-words, T7-harder-near; the
    trophy is drawn now); screen.truth, screen.text-size and screen.words-at-rest-fight on the moment frames alone
    (`burst` and `encounter-*-scare-*`; T7-moment-truth, T7-fx-words).
  - Fail, band: art.screens. 20 of 25 screens hold a figure band over the accepted line (12.6% to 16.6% where out);
    the intro's first scene holds 3.46 to 3.70 hues against 4.48. Act 1's close, composed this round, passes (5.06 to
    5.12 hues).
  - The first gate run (build `c9bd51a62d50`) blocked on screen.dress too: mend 24.
- **The cold read** (`node harness/readers/stage.ts --game beast --question words`, five runs over the two builds,
  three trusted readers): 353 lines, 303 read by two or more. The list holds 180 entries (158 in round 1): 50 not passed,
  130 the readers would cut. This round's lines on it: the hit tips with a Shaken or Riled reason, the Hype tip, "Pays a
  trophy" and "Got out, waits ahead", each with the readers' near-same wording; the rest are the module's and the
  bible's, and the class words (Safe, Euclid, Keter) fail by rule.

## Asks filed

- **T7-scene-click** (harness): while the intro or a row's scene stands, the bar's deck, map and settings buttons look
  live, and a click on them turns the page (S2).
- **T7-scene-steady** (harness): a scene's picture grows on a page of one line, so it jumps between pages (F13).
- **T7-name-break** (harness): the shell's card title breaks a word anywhere at its last step and no check reads it;
  Ruth's page at 1024 still shows it (S4).
- **T7-attack-hold** (harness): the stage shows an old thing's painted attack for a flash at contact (R8).
- **T7-tenant-moth** (gameplay, A1): The Tenant's lines are about a man, and its case deals one moth (S9, F10b).
- T7-call-twice (round 1's, to gameplay) is answered by mend 1, as LN119 asks.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A fight's line is said whole in up to three captions stacked at once, or a sentence a turn when longer | One caption a turn; or the way in on a page of its own before the fight | Every looker read the fragments; captions are `line` words, outside the fight's 30 (it stands at 30 of 30); screen.dress holds each caption to twelve words | `CAPTION_LINES` in `dress.tsx` |
| 2 | The won ending is paged like a scene: the close two lines a page, then the run's end | One page (53 words against 30), or a larger budget | The first loop run failed `ending-won`; a scene's pages hold two lines | `endingPages` in `views.tsx` |
| 3 | The deck drawer shows each card once with its copies | Every copy as its own face at 72 px | Names broke mid-word at 72 px; at 96 px they stand | `deckGroups` in `Deck`, `views.tsx` |
| 4 | A narrow hand card's Loud chip stands in its lower half | In the title bar | The chip took 43 of 98 px of the title | `NarrowCard` in `fight.tsx` |
| 5 | LN26 answered with a plain progress bar along the picture's foot, no knob | A scrubber and knob; a title strip | Packet section 2 and B5.26 keep the real site's scrubber off; the fight's words stand at 30 of 30 | `DRESS.timeline` in `dress.tsx` |
| 6 | The two LN28 repaints are kept | Keep round 1's, or paint again | My read: both now glare, wide-eyed under angry brows, not sleepy; the look round judges | Put `rejected/gloss/*.sleepy.png` back in `raw/gloss` and run `pnpm art:finals --game beast gloss` |
| 7 | Scene stand-ins hold the painted figures inside their drawing | Code dolls | Four pictures, about 180 KB in the bundle | `INLINE` and `painted` in `art.tsx` |
| 8 | Corridors are straight runs between stubs, thinner | One lane each, square-cornered | The gap between two rows is about 22 px: no room for a lane each | `corridor`, `CORRIDOR_W` in `grid.tsx` |
| 9 | Ruth's page's leave says SKIP | DONE | The page goes on by itself after one card is made better | `nameOf` in `views.tsx` |
| 10 | At 1024 the chapter keeps the place and drops "Act 1:" (F17e) | Both | Packet section 2: the place alone on a narrow screen | `CHAPTER_NARROW` in `dress.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44, LN115, LN116 and LN119 (42 rows). No
row was added while I worked. The result lists each row.

## Done

- The call told once (LN119) and 23 more mends with their regression tests; four small ones.
- Two LN28 repaints, the finals, the composed screens and scenes.
- Five asks.
- The client suite, both loops on one build, the screens, the cold read and the gate.

## Open

Worst first.

- screen.truth, screen.text-size and screen.words-at-rest-fight fail on the 25 moment frames (asks T7-moment-truth,
  T7-fx-words).
- screen.harder-way: a Hard room's trophy, now drawn on the room, is never counted as pay (asks T7-harder-pay-words,
  T7-harder-near).
- art.screens, a band: the fight screens' figure band and the intro's first scene's hues.
- A card name still breaks mid-word on a narrow face off the hand: Ruth's page at 1024 (ask T7-name-break).
- During the intro and a scene the bar's buttons look live and a click turns the page (ask T7-scene-click).
- The Tenant's lines are about a man, and its case deals a moth (ask T7-tenant-moth).
- A Hard fight's trophy offer has no leave (ask T5-trophy-leave).
- A hand of seven at 1024 fans with no names, and the fan stays after plays (ask T7-fan-names).
- An old thing's painted attack shows for a flash (ask T7-attack-hold); a scene's picture jumps between pages (ask
  T7-scene-steady).
- The input specs' flash at LIGHT and recorded-run policy (asks T7-flash-blocked, T7-record-undo).
- Older asks seen again: a disabled Undo looks live (T7-undo-look), the kind tip (T7-kind-tip), offer words
  (T7-offer-words), "Guard post" (T7-post-word), the loss report (T7-loss-report), Nan's "Take one." (T5-nan-take), Dead
  Air's words (T7-junk-words), Gus named early (T5-gus-early), a caged thing standing on a frozen frame (T7-snap-down).
- This lane's own, each small (worth 1):
  - The lost ending forgets the lost fight's cages: the bell drops to 0, and a loss before any fight is won shows no
    "Locked up" line. The run's end keeps no record of what the lost fight caught.
  - A Shaken chip appears under a thing only at the next turn's start, when the pen sets it; the hit's tip now says why
    the hit fell before then.
  - The cover's lower third is a flat band; the reward, Read, trophy and new-run pages stand on a bare field.
  - At 1024 by 768 the plan hides him; the map drawer in a fight has no key.
  - A dare won (+5) and "X joins your deck" are said to a screen reader only.
  - The intro's third painting has a mark like a sweat drop by the Counting Man.
  - The plan's kind word "Read" may not read cold; a room on a row of three that reaches all four rooms above draws a
    fan of close runs.
  - The cold read's entries for this round's own lines (the hit tips, the Hype tip, the key's two new marks), each with
    the readers' near-same wording, and this lane's older lines (the pen's tooltips, the class words).

## Left

- F16 (Act 1 on Regular stops pressing after the first fight) and S19 (forced bursts on Hard): tuning, placed at A2 and
  T5 (LN44, LN37, LN43), not this lane's.
- The lookers' play of this build by mouse at two sizes: the next look round's.
- The office chair, the rat swarm, the Hall Monitor, the scene pictures, the lost ending's picture, the trophies and
  most card pictures are stand-ins: G1's. No SCP credits in the client yet (T1-credits, assigned to G1).
- The game's tsc has one fault this round did not make: `test/dare.test.ts` line 238, `plan.promises` possibly undefined
  (the base has it).
