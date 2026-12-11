# T7 r1 p0: fixer

Stage T7 (the slice) of `beast`, round 1. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`), on
`b23743e62`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, paints and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r1/p0/fixer/`.

## In one line

The verifier's eight findings are mended at their causes, each with a test that fails without its mend. The title is
now his video's cover, and his camera stands on the floor of every fight. The two LN28 attacks are painted again. The
client's own words are reworded where the cold read could not read them. The gate blocks on the same four checks as
before, each waiting on a harness ask.

## The build to play

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The owner's play servers hold ports
4832 to 4850. Run the loops with `YARD_GFX_PORT=4951`: port 4838 was taken while I worked.

## What was done

Each mend has a regression test. I broke each mend in place, ran its test red, and put the mend back
(`mutate.py` in my scratch).

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | S21's burst count can vanish unseen | The plate drew the count with no `data-value-of`, and the facts held no number for it | `VALUE.bursts` on the plate and in `facts.truth` (`client/{shape,pen,facts}.tsx`) | fight.test "draws the bursts so far on the pen's plate after a burst, as a number the facts hold" |
| 2 | LN116's claim for a caught thing is never read | The generated sweep never presses a door set to shut | A client test holds both shutting presses of the worked example to the engine's step, with the sweep's own `saysIn` and `heldTo`; ask T7-sweep-press for the sweep | fight.test "claims at a press that shuts that each thing it catches leaves, and the engine's step holds it" |
| 3 | A status under its owner is held only by the gate | No client test read the status row | A test of every held status's chip and count on two frames | fight.test "draws each status a thing holds as a chip under it, with its count" |
| 4 | LN28: the attacks do not read as dreadful | The pose words asked for a roar with arms flung up, and for arms raised over him. Both read as a cartoon shout | New words in `games/beast/art/tables.ts`: silent, close, closing in. Painted again: the Counting Man looms over him to peer down, both hands closing in; the thousand eyes bends over him like a breaking wave, its fingers closing round him from both sides. Three sessions (`art-runs/yard-beast/jobs/t7-r1-fix.json`). Set aside in `rejected/gloss/`: `*.roar.png`, `*.reach.png`, and `*.blank.png`, a first try that read blank. Finals made. Art check: hue, vibrancy 30.4%, busyness and consistency pass; coverage fails as at the base | `games/beast/art/art.test.ts` (9 pass): it reads the prompts. The pictures are a judgement, in decision 8 |
| 5 | LN26: the fight does not read as a video; the title is the shell's | No title view; packet section 2's camera and cover were never drawn | `client/cover.tsx` (`Views.title`): his block's hall with the wall of tallies and the camera, the Beast waving, the title, *Like & shut the door* in his chalk, a play disc that says NEW RUN, and SETTINGS and CONTINUE as the shell's title has them. His camera stands on the floor at his left in every fight (`art.tsx` `look.camera`, `table.tsx` `cameraSpot`) | fight.test "his video": the cover at every size; the camera in every fight, clear of every plate |
| 6 | Figures overlap and run off the window at 1024 by 768 | A thing stood at its style height whatever its width | Each thing's share of the stage is in proportion to its width at style height. All shrink by one measure when they do not fit, so each keeps its height beside the others (`table.tsx` `sharesOf`, `art.tsx` `figureReach`, from the manifest's canvas and anchor) | fight.test "stands each thing whole in its own place, inside the stage, in every fight at <size>" (5 sizes) |
| 7 | The plan's key gives one mark two names | The key dropped kinds by word, not by mark | One line a mark (`grid.tsx` `keyKinds`). The stop's own word waits on T7-post-word | run-pages.test "names each mark on the plan once in the key, with one word..." |
| 8 | Played cards leave dashed wells in the hand | The template draws an empty slot as a card-sized dashed well | An empty slot draws nothing, and the cards keep their places. Ask T7-hand-wells for the template | fight.test "draws nothing where a played card was: the hand shows its cards only" |

**The cold read's list: the client's own words.** I reworded these, keeping what each says:
- The door's switch: "Held" and "Shut" became *Hold door* and *Shut door*. The door's column is 28 px wider, and the
  disc, the joke and the undo moved with it. The setting in force says "The door will be held when you end the turn".
- The pen's tooltips: "Bars: 10", "Push when you end the turn: 6", "Days on the door: 2", "The pot: 0",
  "Cells locked this fight: 1". A bursting pen, a pen that cannot hold, and "This ends the fight".
- The hits line: "When you end the turn, they hit you for 15."
- The dare chips, and a thing's plate: "Hall Moth, Fright 0 out of 8".
- Its class line: what it pushes with, and why when there is more than its kind.
- Its tick: "Runs into the pen when you end the turn".
- The intent chips: "it hits you 2 times, for 3 each" and "it gives itself 2 Counted". The lost move says "Skips its move".
  A held thing's rattle says what it does on its turn. A lone door setting says only why it is the one.
- The map's control: "Map". The deck: "Deck: 10 cards". "You are here: Fight".
- "Hard rooms walked past: 1" and "Cards played this turn: 0".
- The ending: "Locked up: 16 cells".
- The chapter is said whole in one run: "Act 1: The Deep Cells".

The packet now says the same (section 2's chapter and camera, section 3, section 16, the LN28 lines).

## The loops and the gate, on the final build

The last build is `1d0aad0c7f36` (the gate's), with the drawing loop, the input loop, the cold read and the gate run on
its tree (logs `gfx-3`, `gfx-input-3`, `coldread-3` and `gate-3` in my scratch).


- **Client tests:** 10 files, 185 pass (174 at the base). `tsc` is clean on the client and its tests. The art tables test passes (9).
- **`pnpm gfx --game beast`:** 107 frames, 25 failing: the same 25 moment frames as the integrator's (asks
  T7-moment-truth, T7-fx-words). Facts at five sizes: ok.
- **`pnpm gfx:input --game beast`:** 39 pass and 2 fail.
  - Play spec, flash at LIGHT: ask T7-flash-blocked.
  - The recorded run's click-the-first-control policy: ask T7-record-undo.
- **`pnpm yard check --stage T7 --game beast --record`** (verdicts in my scratch `gate-runs/beast/verdicts/T7.json`):
  - Pass: page.every-card-renders, page.says-true (148), and every screen gate but four.
  - Fail, on asks: screen.harder-way (T7-harder-pay-words, T7-harder-near). Also screen.truth, screen.text-size and
    screen.words-at-rest-fight on the moment frames (T7-moment-truth, T7-fx-words).
  - Fail, band: art.screens. The fight screens' figure band holds 11.9% to 20.0% edges, against 10.5% to 12.1%. The
    intro's scenes hold 3.44 to 4.34 hues, against 4.48. Two 1280 by 720 screens hold 3.48 and 3.54 hues, against 3.83.
- **The cold read** (`node harness/readers/stage.ts --game beast --question words`, three runs, three trusted readers):
  295 lines, 251 read by two or more. The list fell from 184 entries to 142: 44 not passed (was 82) and 98 the readers
  would cut (was 102). Most cuts are the names of controls whose own words already say them ("Take X", "Buy X for
  10"). The entries still left of this lane's own are listed under Open.

## Asks filed

To harness:
- **T7-hand-wells:** the template's empty hand slot.
- **T7-sweep-press:** the sweep reads no claim on a scripted action.
- **T7-offer-words:** an offered trophy's or shop item's name runs into its rules, and the unread tip.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Each thing's place is in proportion to its width at style height, with one shrink for all | Equal places with each height capped | By the layout's numbers, equal places would stand the Counting Man about 240 px tall beside 150 px moths at 1440 by 900, and shares about 300 px. At 1024 by 768, with two moths, he stands shorter than the Beast | `sharesOf` in `table.tsx` |
| 2 | A figure's reach comes from the art manifest's canvas and anchor | Measure each idle's alpha box at build time | The canvas holds every pose at the idle's scale. On all 12 figures it is at least the idle's measured reach (the moth 0.777 against 0.756) | `figureReach` in `art.tsx` |
| 3 | The title is the packet's cover. The hook is kept, and the difficulty stays on the shell's new-run page | The style's cover with Regular and Hard on it | The input specs and the frames click `new-run`. The title's word budget is 40 (advisory) | `title: Cover` in `views.tsx` |
| 4 | His camera stands on the floor at his left in every fight | Only on a cage he has filled (packet section 2) | A cold open has no cage, and LN26 asks for every fight screen | `cameraSpot` and the camera in `fight.tsx` |
| 5 | An empty hand slot draws nothing | A fainter well | The verifier: wells read as missing cards | `fight.tsx`, the hand's slots |
| 6 | The door's words are *Hold door* and *Shut door*, with the column 28 px wider | Keep *Held* and *Shut* | 3 of 3 cold readers could not read "Held" | `DOOR` in `pen.tsx`, `penSpots` in `table.tsx` |
| 7 | The status notes (`content/statuses.ts`) and the press's names (the pen's words) keep their wording | Reword them for the cold read | T5's tests hold "at the press" and the names, and the text game says the same words | Reword them with the module's tests |
| 8 | I kept the second repaint of the Counting Man's attack (looming, silent) and the first of the thousand eyes' (closing round him) | Keep the style stage's roar and reach, or paint again | My contact read: the silhouettes threaten. The Counting Man's small eyes still read a little dim, which is the look round's to judge | Put `rejected/gloss/char.boss_1.attack.roar.png` or `char.thousand_eyes.attack.reach.png` back in `raw/gloss` and run `pnpm art:finals --game beast gloss` |
| 9 | The moment frames stay, though the gate fails them (as the integrator's decision 9) | Drop the staging frames so the gate passes | The faults are the runner's and the walker's reading (asks) | `facts.tsx` frames |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44, LN115 and LN116 (41 rows). No row
was added while I worked. The result lists each row.

## Done

- The verifier's eight findings, with seven regression tests and one judged repaint.
- The cover and the camera (LN26), and the cold read's client words.
- Three harness asks.
- The loops, the screens, the gate and the cold read, run on the final build.

## Open

- screen.truth fails on the 25 moment frames (ask T7-moment-truth).
- screen.text-size and screen.words-at-rest-fight fail on a card in flight (ask T7-fx-words).
- screen.harder-way: a trophy's pay is never counted (ask T7-harder-pay-words), and a plain stop under a Hard stop
  ahead reads as harder (ask T7-harder-near).
- The input loop's flash at a blocked turn's end (ask T7-flash-blocked) and the recorded run's policy (ask
  T7-record-undo).
- art.screens, a band: the fight screens' figure band and the intro scenes' hues.
- The cold read's list, the lane's own entries: the pen's longer tooltips (bars, push, the pot, a thing's class line)
  still read as nobody's words to two or three readers. The status notes and the press's names are the module's words,
  held by T5's tests (decision 7). The story's lines are the bible's.
- The cold read's list, the shell's: an offer's name runs into its rules, and the unread tip (ask T7-offer-words).
- The plan's stop word "Guard post" (ask T7-post-word) and the lost ending's report (ask T7-loss-report), to
  gameplay.
- A caged thing stands on a frozen frame (ask T7-snap-down).

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768: the look round's.
- The office chair, the rat swarm, the Hall Monitor, the trophies and most card pictures are still stand-ins: G1's.
- The base already has this: the game loop's scaffold test (ask T7-scaffold-projects).
