# T6 r2 draft-1: *On Air*

Stage T6 (style) of `beast`, round 2 (sent back), seat draft-1, 2026-12-10. Work is in the graphics lane
(`yard-trunk-lanes/graphics`, branch `yard/beast/T6`), uncommitted. Paths are from that lane's root.

- The document: `docs/yard/beast/style/draft-1.md`.
- The treatment: `art-runs/yard-beast/style/draft-1/`. It holds `final/` (25 pictures and `manifest.json`), `screens/`
  (5 screens at 2 sizes, with `masks/`), `scenes/` (the Act 1 close in the frame), `raw/`, `matte/`, `rejected/`,
  `jobs/`, `poses.json`, and the scripts in `compose/` (`jobs.py`, `finish.py`, `grounds.py`, `frame.py`, `plan.py`,
  `screens.py`, `kit.py`, `test_style.py`).

## The treatment

**Painted, on the kept look, answering the send-back.** No direction was given to this seat. The owner faulted nothing
in the look, so this draft carries `gloss`'s core block word for word and spends the round on what his words name:

- **The screen is his video (LN18, LN17, LN24, LN25).** Every screen sits in a player frame on a made-up site's paper
  page. The top bar is the video's own: his face as host, the run's counts, and the dress. The dress is his furry
  thumbs-up, the Site's alarm bell by his name, and "212 watching from the shelters". The Route bar under the top bar
  is his chalk line in three parts. End turn is a pink chalk play triangle on a paper disc, labelled End turn, with
  "and subscribe!" chalked beside it. There is no red, no rounded box, no scrubber, no subscribe button and no
  thumbs-down.
- **The run is the floor's plan (LN21, LN22, LN23, B5.27).** It is the Site's printed plan off the guard post's wall.
  Every room carries the guards' grease mark, and the key gives the story's seven plain words. The boss's page is
  pinned by the stair. His way taken is solid chalk with a tally on each door. The ways open are lit cyan. The ways
  shut are washed grey and barred in chalk. His plotted course is chalk in dashes. A Hard fight left behind gets a
  chalk arrow up the sheet, and the top bar counts it.
- **The old things fear him (LN19).** Three are painted, one an act, each in idle, attack and hit, each frightened in
  its body. The thing with a thousand eyes shuts every eye. The thing behind every warning cringes, with seven
  worried faces. The tall thing stands stiff as a lamp post. A card shows an old thing cornered by his prize. The Act 1
  close shows the Thing from the Bottom jammed in the stairwell.
- **He carries his camera** (story 5.4). He has a new model sheet from `gloss`'s sheet, and idle, attack and hit
  painted from it.
- **Painted, not built (LN16).** The fear and the grin are in faces, and a flat line carries them.

## What I carried, what I dropped, and why

- **Carried from `gloss`** (the owner did not fault them): the core block, the closings and the colours; the Beast's
  look; the four plates; the card, its rarity tag, the plate and intent under and over a figure; the cage as a
  `defeat` picture; the pose plan's shape. Also carried as they are: the Porter, Nan, the hall moth (and caged), the
  office guard, the kennel dog, the intro's first picture and three trophies.
- **Changed by his words:**
  - the run page, from `gloss`'s fire plan of doors to the floor's branching plan;
  - the top bar, now the video's own;
  - End turn, now the play disc;
  - energy, now chalk tallies;
  - the home, now a scene with Nan's three things in place of four service buttons, since rest and the shop moved
    onto the plan (story 6.4);
  - the Offices plate, with a screen by the shelter door showing his video;
  - the Yard plate, with speakers on the floodlight pole.
- **Dropped:** `gloss`'s `bg.run.fire_plan` idea of rooms as doors along one hall (the owner asked for branching
  paths), and its keepsakes' word (the story now says trophies).
- **Round 1's draft-1 files** in my folder are deleted from the working tree, so it holds one treatment. They are at
  HEAD.

## Checked

- **Art check, pictures** (`final/`, 25): pass. Cast red plus orange 0.0% (references 12.5%), dominant cyan 21.4%, then
  magenta 11.5%, near-black 10.9%, chroma 19.8 (8.7 to 26.5), strong colour 41.2% (floor 27.2%). The busiest plate is
  3.8% (line 6.6%). Consistency: 13 figures, 0 faults.
- **Art check, screens** (`screens/`, 10): pass.
  - Hues: 4.44 to 5.56 (line 3.83).
  - Fights' figure band: 8.7% to 10.4% at 2560 wide (line 10.7%) and 9.6% to 11.6% at 1024 (line 12.1%).
  - Outlines: 28 figures keep theirs; the weakest has a median of 20.7, with 0% of its edge under 10.
  - The first run failed in four ways (section 11 of the document). Each cause was probed apart, then fixed.
- **The scene** (`scenes/`) reads 22.8% and 19.5% in the figure band. It is a painted panel, kept apart from the
  fights' lines; the document says so.
- **The gate**, `pnpm yard check --stage T6 --game beast --runs <my scratch>`: `art.hue-spread` pass,
  `art.vibrancy-and-busyness` pass. It reads the manifest's style, `gloss`, not this draft.
- **`compose/test_style.py`**: ok. It holds catalog names, his pink on him alone, the screens and masks, the pose plan,
  the plan key and End turn against the bible's strings, no belongs word in a prompt, and no account path in any text
  file. The path check is shown failing on a planted absolute path.
- **Names**: `belongs.py check` and `entries.py check` exit 0 on the document, the scripts, the jobs and the manifest.
  The kept style's `gloss/compose/test_style.py` still passes.
- I opened every picture and every screen at both sizes.
- `pnpm gfx --game beast` cannot run: beast has no client until T7. I changed no game code.

## Late notes

LN6 to LN25, as the file stood at my last read.

| Row | | How, or why |
|---|---|---|
| LN6 | taken | The Beast is a monster of the game's own who cages; his camera is now in every pose; the caged moth on the first fight |
| LN7 | taken | His chalk tallies on cells, on the Route bar and as energy; one tally on every door he cleared on the plan |
| LN8 | taken | The screens show caging: a cage on the first fight, his cages by the Yard's fence, doors shut behind him on the plan |
| LN9 | taken | The run page is a roguelike's branching map, on the Site's own plan |
| LN10 | not mine | The abilities are T3's and A3's; the sample card names are stand-ins |
| LN11 | taken | The Site plays it straight in its own cold colours; the old things' fear and his delight carry the clash |
| LN12 | taken | (1) No real face, name, mark or site dress; prompts checked against the belongs list. (2) No wiki entry drawn; the tall thing and the Thing from the Bottom are held off 173 and 682. (3) Defeat is a cage. (4) Nothing real mocked |
| LN13 | not mine | T3's mechanic drafts |
| LN14 | not mine | T4's mechanic module |
| LN15 | not mine | T2's round 3 |
| LN16 | taken | Scratch in my seat's folder; the gate run with `--runs` to it; one batch at a time under the image lock, three at once; no process left running; painted, and why |
| LN17 | taken | Built first as given, with a dated comment in `compose/frame.py`: the end-turn control is a play triangle, and the screen says "and subscribe!" by it |
| LN18 | taken | Built first as given, with a dated comment: every screen is his video in a player frame, his face the host's in the top bar |
| LN19 | taken | Three old things, each frightened in its body; the prize card; the Act 1 close with the Thing from the Bottom and its line |
| LN20 | not mine | The harness's |
| LN21 | taken | The run page is the floor's plan with branching corridors, rows 0 to 12 as story 6.3 |
| LN22 | taken | Every room's kind and every corridor drawn before choosing, a key of the bible's words, his plotted course in dashes |
| LN23 | taken | The plan is the Site's printed paper on the guard post's wall, marked in the guards' grease, his route in chalk |
| LN24 | taken | A made-up site with no name; no red box, red bar, scrubber or subscribe button; every control says what it does |
| LN25 | taken | The dress jokes too: his furry thumb, the Site's alarm bell, "watching from the shelters", "and subscribe!" by End turn |

## Asks

None filed. The plan needs the run layer in core and the shell (`T2-site-plan`, `T2-plan-settled`). A cage that stays
on the stage needs `T6-cage-stays`. The provenance paths need `T6-sidecar-paths`. I set `YARD_IMAGE_LOCK` by hand
while my scratch held `TMPDIR` (`T6-image-lock`).

## Decisions the owner would have been asked

The document's "Decided here" has fourteen, each with how to overrule it. The main ones:

1. **The kept look, carried; the round spent on his words.** Other choice: a new look. Evidence: he faulted no part
   of the look. To overrule: a draft with its own core block; the frame and plan are code and take any tokens.
2. **The frame is light, the site's paper page round the picture.** Other choice: a dark player. Evidence: the kept
   style dropped a dark panel in round 1. To overrule: `player_frame` and `videobar` in `compose/frame.py`.
3. **The Route bar at the top, in his chalk.** Other choice: under the picture, as real players have it. Evidence:
   story 9 and LN24. To overrule: `videobar`.
4. **The play triangle in his pink, "and subscribe!" chalked beside it.** Other choice: ink, no aside. To overrule:
   `play_disc`, the `aside` in `screens.furniture`.
5. **The guards' grease night blue; red only for the Hard fight's ring.** Other choice: all red. Evidence: red marks
   would fight his pink route. To overrule: `GREASE` in `compose/kit.py`.
6. **Three old things as this round's enemies.** Other choice: the kept moth, guard and dog alone. Evidence: LN19.
   To overrule: the fights in `compose/screens.py`.
7. **A caged figure at 0.8 of its size.** Other choice: full size, over the busy line (11.9%). Evidence: the probe
   found the cage carried about 3 points. To overrule: `CAGED` in `compose/screens.py`.
8. **The cutscene in `scenes/`, apart from the fights' lines.** To overrule: move it into `SCREENS` and record a
   scene line.
9. **Round 1's draft-1 files deleted from my folder.** To overrule: `git checkout HEAD --
   art-runs/yard-beast/style/draft-1`.

## Cost

22 sessions of the image tool, three at once, 34 to 68 seconds each; 21 kept, 1 set aside (a tall thing too thin to
read). No usage limit was met. My second batch waited about eight minutes on the image lock behind another seat's.
At the full count, `gloss`'s estimate of about 250 pictures (near 75 minutes) holds. The frame, the plan and the
grounds are code and cost nothing from the image plan.

## Done

- One whole treatment: the document (style, blocks, colours, frame, plan, fear, places, cast, cage, poses, screens,
  measures, route, cost, belongs list, decisions).
- 21 new pictures through `codex_image.py`:
  - the Beast's sheet, idle, attack and hit;
  - three old things in three poses each;
  - Ruth;
  - the Act 1 close;
  - four cards across the places;
  - two trophies.
- In code: the video frame, the floor's plan with its key and boss page, the four plates with this round's additions.
  Five screens and one scene, at 2560 x 1440 and 1024 x 768.
- Every picture and screen measured. The art check passes on both folders, and the gate passes. A test of the
  draft's own files passes.

## Open, worst first

1. The Deep Cells fight sits close under the busy line: 10.4% against 10.7% at 2560, and 11.6% against 12.1% at 1024.
   A third enemy, or a caged figure at full size, crosses it.
2. The plan needs a run layer in core and the shell before any of it can be played (`T2-site-plan`).
3. The Counting Man's close card is nearer the wiki's shy entry than the story's look line wants: an open, toothed
   mouth and a big ear. Paint it again with the mouth hidden in the arm.
4. On the Act 1 close the Beast chalks five marks where the story asks for one, Ruth's hair is loose, and the Thing
   from the Bottom's fright reads more in the caption than in the picture.
5. A caged figure leaves the stage after its fight (`T6-cage-stays`).
6. The thousand eyes' shut lids read as balls until the open-eyed attack is seen beside them.

## Left

- The old things' cages (`defeat`) and the bosses' contact frames are not painted. Neither are the Counting Man, the
  Director and the Thing from the Bottom as figures.
- Only Act 1's plan is drawn; Acts 2 and 3 (office security's and the gatehouse's marks) are not.
- The video's end card, the loss picture with the camera dark, and the rest of the seams are not drawn.
- The figures and the plan are not yet rows in `yard/games/beast/art/tables.ts`, and this draft's pose plan is not
  in the game's own `style/poses.json`; a draft writes only its own paths.
- Card names, numbers, intents and statuses on the screens are stand-ins for T3, A3 and T7.
