# T6 r2 p0 synthesis: notes

Seat: synthesis. Lane: `yard-trunk-lanes/graphics` (branch `yard/beast/T6`). Scratch: the seat's own, from `pnpm yard stage scratch`.

## 1. Read (2026-12-10)

- Late notes LN6 to LN25 read (20 rows). LN16, LN17, LN22, LN23, LN24, LN25 are this stage's.
- Three drafts and three judges read. All three judges rank draft-2, draft-1, draft-codex.
- All three say: draft-2's picture (the two spine old things afraid on the fights, captions, the plan as a building's drawing, the dress's three counts) inside draft-1's frame (a player window, the host's face in the bar, the play disc) with draft-1's plan states (taken, open, shut, his face pinned), its test and its fear closing. Give each pale old thing one strong cold colour.
- Lean: that pick, nothing averaged. The kept look is r1's, which the owner did not fault.

## 2. Decided and started (late notes read again: LN6 to LN25, no new row)

- Pick: draft-2's picture (the two spine old things afraid on the fights, their lines as captions, the plan as the Site's drawing, the three true counts, the cover, the monitors) inside draft-1's frame (the player window, the host's face in the bar, the play disc), with draft-1's plan states (taken, open, shut, his face pinned), its test, its fear words, Ruth and the prize card. From draft-codex: the key of states, "Like & shut the door", the camera set down in a fight.
- The kept style's id stays `gloss`: the look is the one the owner did not fault, its blocks are word for word, 25 finals are the same pictures. The treatment's name on the packet is *On Air*.
- The camera: set down in a fight (story 12; two judges), in his fist on the plan, at home and in scenes (`host`). One step beyond the asked frame (L138): he never puts it down, three fight poses `camidle`, `camattack`, `camhit`, shown on a second Deep Cells screen.
- The old things: pale, with one strong cold colour each. The Counting Man's hands, forearms and feet are ink blue. The Thing from the Bottom's eyes have wide pool-cyan irises. No sweat drops: the fear words are in each colour line (the packet format reads no fear block).
- Route: the art tool's own. Tables gained `boss_1`, `runner`, `keeper`, the Beast's `host` and three camera poses, two panels, five cards. `pnpm art:catalog --game beast gloss` wrote the jobs.
- Seeded into `raw/gloss` under the catalog's names: draft-2's Beast idle and host, three cards, `panel.intro_3`; draft-1's Ruth and `card.the_prize`. r1's `card.do_not_hide` (grey-green) moved to `rejected/gloss`.
- Painting now, 13 sessions in two batches (5, then 8): the two old things in four poses each, three camera poses, `panel.act1_close`, `card.do_not_hide`. Runner and logs are in the scratch folder; TMPDIR is the scratch's, YARD_IMAGE_LOCK the machine's shared lock.

## 3. Made and measured (late notes read again: LN6 to LN25, 20 rows, no new row)

- Painted: 13 sessions in two batches (5, then 8), all ok, none set aside, 47 to 69 s each. The Counting Man: bone cream with ink-blue hands, forearms and feet, no sweat. The Thing from the Bottom: grey hide, wide pool-cyan irises, no sweat. The Beast with the wall camera in his fist: `camidle`, `camattack`, `camhit`. `panel.act1_close` (one tally, the camera on the cage, the Thing in the stairwell). `card.do_not_hide` again in the Counting Man's colours.
- `pnpm art:finals --game beast gloss`: 46 finals. The hero's `height` is 1.11 (his idle's hand waves above his head), so his body is the size it was. The Thing's is 0.62, draft-2's size.
- Compose scripts in `style/gloss/compose`: `frame.py` (new: the bar, the Route bar, the player window, the steel play disc, the chalk tin, captions, the set-down camera, the guards' marks, his chalk), `plan.py` (new: draft-2's drawing with the three states, his face pinned, the key's states, and the step beyond), `grounds.py` (the Offices' monitors, the guard post wall, the cabinets as two flat banks), `screens.py` (eight screens at two sizes and the Act 1 close in `scenes/`), `refs.mts`, `test_style.py`.
- First screens check failed three ways; each cause probed apart (`probe.py` in scratch) before it moved:
  - The Counting Man lost its outline (22.6% of its edge under 10): it stood on an open doorway, and an ink line on that dark is no outline. Moved to the wall between the doors.
  - The Offices fight read 11.8% and 13.1% in the figure band. Parts, each taken out alone at 2560: the Thing 3.56 points, the Beast 3.04, the guard 1.81, the plates 1.14, the window 0.57, the hand 0.31, the intents 0.11. The Thing was painted at 0.8 of the hero; set to draft-2's 0.62. Then the furniture gave way: the window's line to 2 units at half ink (0.21), the hand to 0.88 so its tops leave the band (0.23), the six cabinets to two flat banks.
  - No figure was drawn smaller on a screen than the stage will draw it.
- Art check, `final/gloss`: PASS. Cast 32, red plus orange 0.0%, lead cyan 12.0%, chroma 17.6, strong colour 36.4% (floor 27.2% then; recorded again as 27.4% on 32), busiest plate 3.8%, consistency 0 faults.
- Art check, 16 screens: PASS. Hues 4.44 to 5.50. Fights' figure band 9.8% to 10.5% at 2560 and 9.2% to 11.8% at 1024. 36 figures keep their outline; weakest 17.7, 6.0% under.
- Gate with `--runs` to scratch: `art.hue-spread` pass (32), `art.vibrancy-and-busyness` pass (37).
- `refs.mts` wrote `docs/yard/beast/style/references.json`: picked gloss n 32, floor 27.4%; outline at least 17.7, at most 11.9% under; set aside r1's two by value and r2's draft-codex measured.
- `test_style.py`: ok. New checks shown failing: the pale drafts read 0.0% ink blue and 0.0% cyan; a planted red box reads 0.69%.
- Scrubbed 13 provenance files of absolute paths.
- Running: `pnpm game --game beast`. Left: the packet's prose, the names checks, asks, the report.

## 4. Finished (late notes read last: LN6 to LN25, 20 rows, no new row)

- The Yard's camera stands on his cage by the fence (it had been placed on the gatehouse wall). The Act 1 close keeps its picture whole on a narrow screen.
- The packet's prose is written for this round; the blocks and colour lines are kept, with the three new colour lines. `Object closing` is headed for trophies.
- Last runs, after the last edit: art check `final/gloss` PASS (cast 32, strong colour 36.4%, floor 27.4%); art check on 16 screens PASS (hues 4.44 to 5.49; fights 9.8% to 10.5% at 2560, 9.2% to 11.8% at 1024; weakest outline 17.7, 6.0% under); the gate with `--runs` to scratch: both pass (32, 37); `refs.mts --check`: the file is what the script writes; `test_style.py`: ok; names checks exit 0; `pnpm game --game beast`: ok in 76.9 s.
- Asks filed to the harness: `T6-screen-vibrancy`, `T6-scene-line`, `T6-video-bar`.
- No image process is left. Nothing is committed. `game.json` and `poses.json` are unchanged.
- The report is `run/results/T6/r2/p0/synthesis.md`.
