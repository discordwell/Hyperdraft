# Everybody Back In: style draft-1, *On Air*

Stage T6 (style) of `beast`, round 2, seat draft-1, 2026-12-10. One treatment, painted. It answers the owner's send-back
(LN17 to LN25): the screen is the Beast's video as it is watched, the run is travelled on the Site's own floor plan, and
the old things are afraid of him in their faces.

## On one page

- **The look is the kept one.** The owner did not fault `gloss`, so this draft carries its line, paint and palette word
  for word: a flat cartoon with one even bottle-green ink line, a bright, cold, washable Site (pool-tile cyan, green
  gloss, cream, slate blue), a plum Beast in the Site's teal, and a hot magenta pink that is his alone. What this round
  changes is what his words name.
- **The screen is his video (LN18, LN17, LN24, LN25).** Every screen sits in a player frame on a made-up video site's
  paper page. The top bar is the video's own: his face as the host, the run's counts, and the dress (his own furry
  thumbs-up, the Site's alarm bell by his name, "212 watching from the shelters"). Under it the Route bar is his chalk
  line in three parts. The end-turn control is a pink chalk play triangle on a paper disc that says End turn, with
  "and subscribe!" chalked over it.
- **The run is the floor's plan (LN21, LN22, LN23, B5.27).** The plan off the guard post's wall: printed in slate blue
  on cream, every room and corridor seen from above, every room marked by the guards in grease pencil, a key of the
  story's seven plain words, the boss's page pinned beside the stair. His way taken is solid chalk; the ways open are
  lit; the ways shut are washed grey and barred in chalk; his plotted course is chalk in dashes; a Hard fight left
  behind gets a chalk arrow up the sheet.
- **The old things are afraid of him (LN19).** Three old things are painted for this round, one an act, and each
  shows fear in its body: the thing with a thousand eyes shuts every eye, the thing behind every warning cringes away
  with seven worried faces, and the tall thing stands stiff as a lamp post hoping not to be seen. A card has an old
  thing in a corner hiding from his prize, and the Act 1 close has the Thing from the Bottom jammed in the stairwell.
- **He carries his camera.** His model sheet and every pose now hold the small Site camera off his cell's bracket
  (story 5.4), with one pink light beside its lens.
- **Painted, not built (LN16).** Built cubes would make the video frame easy and lose what this round is about: a
  frightened face. Seven worried faces, a lamp post sweating, a thousand shut eyelids and a host's grin all live in a
  flat line, not in blocks.
- **Where things are.** Pictures: `art-runs/yard-beast/style/draft-1/final/`. Screens:
  `art-runs/yard-beast/style/draft-1/screens/`. Scripts: `art-runs/yard-beast/style/draft-1/compose/`. Pose plan:
  `art-runs/yard-beast/style/draft-1/poses.json`.

## 1. The look, carried

One ink line of deep bottle green, the same weight round every shape. No black: the darkest tone is a deep green or a
deep night blue. Flat colour with one soft step of shade, light from straight above, bright and cool. Chunky shapes,
big silhouettes, big faces. The core block, the closings and the background lines are `gloss`'s word for word, with
one addition, the fear closing (section 4).

- **The Site's colours** are its own ground (story 5.2): pool-tile cyan, green gloss, cream, slate blue, blue-grey
  concrete, night blue. Hazard yellow is the Site's, on the gate and nowhere large.
- **His colour** is hot magenta pink: his chalk, the tag on a cage he fills, his route on the plan, the Route bar, the
  play triangle he presses, his camera's light. No other figure wears it, and the test holds that (section 12).
- **The guards' red** is one small thing on screen: the ring round a Keter's cross on the plan (story 6.1). It is a
  scarlet, far from his cool pink, and it is drawn as a ring, never as a line.
- **Comic shots far, dread close** (story 5.2). The prize card is seen across a cell; the Counting Man's card fills
  its frame.

## 2. The video frame

LN18 and LN17 are the owner's examples, built first as given, with a dated comment at the head of
`compose/frame.py`: "You could make it look like a video and your protagonist is the beast of [the video site]", "You
could make the next turn button look like a [video site] play, with references to like and subscribe." The site is a
made-up one with no name (story 5.4; LN24), and its dress is anyone's (LN24) or his.

| Part | How it is drawn | What it does |
|---|---|---|
| The player frame | The picture sits in a rounded window with a thin ink line, on the site's paper page; a margin of the page shows round it | Nothing. It says "this is a video" without covering a figure, an intent, a number or a card |
| The video's own bar | Paper, along the top: his face in a pink ring as the host, "The Beast", the Site's alarm bell by his name, then health, prize money, trophies, the hard fights loose ahead (the guards' ringed cross with his chalk arrow and a count), the act and place, then his furry thumbs-up with a count, "212 watching from the shelters", the deck, the plan, the menu | Health, money, trophies, the loose count, the deck and the plan are the game's. The thumbs-up, the bell and the view count are dress: never a resource, never a control (story 9) |
| The Route bar | Under the top bar: "ROUTE", then a track in three parts, one an act, a tick a row of the plan, his chalk along it to where he is | Fires nothing. No knob, no time, no red, and it cannot be dragged (story 5.4) |
| The play disc | Bottom right: a paper disc with a thick ink ring and a pink chalk play triangle, a paper label "End turn" under it, and "and subscribe!" in his chalk over it | Ends the turn, and says so in its label (LN24). The aside is the joke the screen is in on (LN25) |
| Energy | Bottom left: a paper disc with his chalk tallies, one an energy, the spent ones grey, and the count under them | Energy, drawn in the game's own character (L61) |
| Captions | Who speaks in teal, then the line, on a paper chip over the picture's top or foot | Used by scenes (the home, the cutscenes), never over a fight |

**How it stays clear of the real site (LN24, `format-20`, `format-22`).** No red anywhere in the frame. No rounded
red box: the play control is a disc. The progress line is at the top, in chalk, with no scrubber. The thumbs-up is a
furry fist and has no thumbs-down beside it. The bell is a wall alarm, not a button's bell, and no subscribe button
exists. The count says who is watching, not views and an age. No title line sits under the picture. The type is the
shell's own.

**Why the frame is light.** It is the site's paper page round the picture, so the fight keeps its bright Site and no
dark panel comes back (the kept style dropped one in round 1).

## 3. The run between fights: the floor's plan

`compose/plan.py` draws it; the fourth screen is Act 1's.

- **The paper.** The Site's own drawing of one floor, printed in slate blue on cream with a faint grid, taped to the
  guard post's tiled wall. A title block in its corner: the floor, "KEEP ON THE WALL", the sheet's number of three.
- **The rooms and corridors** (story 6.3): row 0 the guard post at the foot of the sheet; row 1 the cold open; rows 2
  to 5 and 7 to 9 branching; row 6 the middle room every way crosses; row 10 the last guard post; row 11 the Rest row;
  row 12 the stair at the top. Corridors are a pale lane between two printed walls. Each room's door is on its
  corridor.
- **The guards' marks** (story 6.1), in deep night-blue grease pencil, quick and a little wobbly: a cross for a Fight,
  the cross ringed in red for a Hard fight, a question mark for Unknown, a crate for Stores, two bunks for Rest, the
  tray lift's hatch for the Shop, the stair for the Boss.
- **The key** in plain words, on its own sheet pinned to the wall: Fight, Hard fight, Unknown, Stores, Rest, Shop,
  Boss, each beside its mark. They are the bible's `plan/key/*` strings, and the test holds that.
- **The boss's page**, out of the book, pinned over the sheet's edge beside the stair: the picture, the name, the rule
  ("Do not hide from it.").
- **His chalk** (B5.27: where he is and what is being chosen, at a glance):
  - the way taken: a solid chalk line from the guard post up through every room he entered, a tally on each;
  - where he is: his own face, pinned on the room;
  - the ways open: the corridors out of his room, lit pale cyan, and the rooms they reach;
  - the ways shut: every room and corridor below him that he did not take, washed grey, its mark faint, and each door
    he passed barred with a stroke of chalk, because he shuts every door behind him (story 6.1);
  - his plotted course: chalk in dashes from his room to the stair (LN22: "plot your way out");
  - a Hard fight left behind: its mark stays, and a chalk arrow points up the sheet; the top bar counts them (6.2).
- **The host beside it.** The Beast stands at the sheet's left with his camera, as a host stands by the board.

Which room holds what is a stand-in; A1 deals the plan, and the run layer is the harness's (`T2-site-plan`).

## 4. Who is afraid of him

The story's rule (5.5): an old thing tries its worst on him, it does nothing, and its next words show the fear. The
pictures show the fear in the body, and a fear closing in each old thing's prompt keeps it there and out of drawn marks.

| Old thing | Act | Idle (afraid) | Attack | Hit |
|---|---|---|---|---|
| The thing with a thousand eyes (*A Thousand Eyes*) | 1 | huddled low, every eye shut tight: "If I can't see him, he isn't there." | every eye snaps open in one glare | squashed flat, every eye screwed shut |
| The thing behind every warning (*Every Warning*) | 2 | leaning away, seven worried faces, sleeves drawn up | all seven mouths open on one note | sleeves thrown over its faces |
| The tall thing (*Very Still*) | 3 | stiff as a lamp post, arms flat, eyes sideways: "No, you can't [see me]." | folds down in a zigzag, long fingers out | buckles at every joint like a dropped folding ruler |

- **The prize card**: the Beast holds out a silver cup with a pink bow; an old thing of many arms has squeezed into the
  cell's far corner, every arm over its face.
- **The Act 1 close** (*Ninety-Nine to Go*): he chalks the Counting Man's door with his camera set on top of it; Ruth
  sits with the book; at the end of the hall the Thing from the Bottom is jammed in the stairwell, every eye on him.
  The sixth screen frames it as a scene of his video with its two lines.
- **Fear on the plate.** On a fight, an old thing wears a sweat-drop chip, the fight's status glyph for fright. What it
  does is T3's.

## 5. The places

Each place is one plate drawn in code (`compose/grounds.py`), carried from `gloss` with two additions for the frame:

| Place | Plate | What this draft adds |
|---|---|---|
| Act 1, the Deep Cells | `bg.cells.hall` | nothing |
| Act 2, the Offices | `bg.offices.filing` | a small screen by the shelter door showing his video: his plum mop and grin, a pink play triangle (story 5.2: every monitor shows him) |
| Act 3, the Yard | `bg.yard.gate` | two speaker horns on the left floodlight pole: "don't forget to subscribe" is said on them |
| Home, his block | `bg.block.home` | nothing |

A ground carries no ink line where figures stand; a wall meets its floor by a change of hue (gloss, carried).

## 6. The cast

Painted this round (`raw/`, finished into `final/` by `compose/finish.py`):

| Figure | Key | Pictures | One face |
|---|---|---|---|
| The Beast | `player` | a model sheet with his camera; idle (talking into the camera held out at arm's length, waving), attack (the contact frame: a door slammed with his flat hand, the camera swung up to keep it on the action), hit (curled round the camera to keep it safe) | The sheet is painted from `gloss`'s sheet, and every pose from this sheet |
| Ruth | `keeper` | idle, the binder hugged to her chest | Painted from `gloss`'s intro picture, where she stands in his doorway |
| The thing with a thousand eyes | `thousand_eyes` | idle, attack, hit | attack and hit from its idle |
| The thing behind every warning | `every_warning` | idle, attack, hit | the same |
| The tall thing | `tall_thing` | idle, attack, hit | the same |

Carried from `gloss` as they are (`art-runs/yard-beast/final/gloss/`), because nothing in the owner's words names
them: the Porter's idle, Nan, the hall moth (and in its cage), the office guard, the kennel dog, the intro's first
picture and three trophies.

Ids are this draft's (`thousand_eyes`, `every_warning`, `tall_thing`, `keeper`); the pool names its own.

## 7. Drawn in code

Nothing here is generated.

- `compose/kit.py`: the tokens, the glyphs, the plate under a figure, the intent over its head, the status chip and
  the card with its punched rarity tag, all `gloss`'s; plus this draft's tokens (his fur for the thumbs-up, the
  guards' grease and red, the plan's print and paper).
- `compose/frame.py`: the video's own bar, the Route bar, the player frame, the play disc, energy, captions, his
  thumbs-up, the alarm bell, the guards' ringed cross, his chalk stroke and the guards' grease stroke.
- `compose/plan.py`: the floor's plan, the key, the boss's page.
- `compose/grounds.py`: the four plates.

## 8. The cage

As `gloss`: a flat steel base and top, four thick bars, one ink line round every part, his pink tag. A caged figure
is one picture, its `defeat` pose painted in its cage, so the stage shows it with nothing new from the shell. The
hall moth in its cage stands on the Deep Cells fight. The three old things' cages are not painted this round.

**A caged figure stands at 0.8 of its size** (`CAGED` in `compose/screens.py`): it huddles in its cage. This keeps
the Deep Cells fight under the busy line. The cage carried about 3 points of that fight's figure band, the most of
any part of it (section 11).

## 9. Motion: the pose plan

`art-runs/yard-beast/style/draft-1/poses.json`, in the art check's shape, `gloss`'s carried:

- **Painted for every enemy:** idle, attack (its contact frame), hit, defeat (in its cage).
- **A boss adds** a contact frame of its own.
- **Made in code:** walk, lunge, knock, shake, flinch, bob, recover.
- **For an old thing**, `shake` on its idle is its fear when he comes near; it costs no picture.

## 10. The screens

`compose/screens.py` writes each at 2560 x 1440 and 1024 x 768, with its figure mask in `masks/`. Every picture on a
screen is a final, this draft's or `gloss`'s.

| Screen | What it shows |
|---|---|
| `screens/1-the-Deep-Cells-fight` | The Beast talking into his camera and waving; the thing with a thousand eyes, every eye shut, a sweat-drop chip on its plate and an intent of an eye and a 9; a hall moth in its cage with his tag. The Route bar a quarter along Act 1 |
| `screens/2-the-Offices-fight` | The Beast slamming a door shut, his camera up; the thing behind every warning with its sleeves over its faces; an office guard ready with a net; the shelter door with his video on the screen beside it. One hard fight loose ahead |
| `screens/3-the-Yard-fight` | The Beast hit, curled round his camera; the tall thing folding down at him; a kennel dog; the Porter at the gate; the speakers on the floodlight pole. The Route bar full |
| `screens/4-the-run` | Act 1's plan on the guard post's wall, with the key, the Counting Man's page by the stair, and the Beast beside it with his camera (section 3) |
| `screens/5-the-home` | His block after the first fight: the Beast, Ruth with the book, Nan by Cell One, her caption, and her three things to take one of |
| `scenes/1-the-Act-1-close` | The Act 1 close in the frame, with the Thing from the Bottom's line and his answer as captions, and the play disc labelled Next |

Every fight has the same furniture: the hand of five (cost, name, picture, a glyph and a number, the punched rarity
tag), energy as chalk tallies, the play disc, the piles. Card names, numbers, intents and statuses are stand-ins for
T3 and A3.

**The scene is apart from the screens.** It is a painted story picture filling the frame, and a painted picture holds
far more edges than a fight's stage: it reads 22.8% in the figure band at 2560 wide and 19.5% at 1024, where the fights'
line is 10.7% and 12.1%. Its panel is measured with the pictures, as a panel. It shows the frame on a scene: whose
lines, the play disc as Next. It is in `scenes/` so the screens' lines read the five screens the stage asks for.

## 11. Measured

By the art check (`pnpm yard art check <folder> --game beast`) against `docs/yard/beast/style/references.json`. Its
outputs are in this seat's scratch folder.

**The pictures** (`final/`, 25: the cast's 14, four cards, two trophies, the panel, the four plates): pass.

| Line | Reading | Held to |
|---|---|---|
| Red plus orange, the cast | 0.0% | at most the references' 12.5% |
| Dominant hue, the cast | cyan 21.4%, then magenta 11.5%, emerald 4.7%, azure 1.5% | printed |
| Near-black, the cast | 10.9% (the ink line) | printed; the references hold 40.3% |
| Chroma, the cast | 19.8 | inside the references' 8.7 to 26.5 |
| Strong colour, the cast | 41.2% | the kept style's floor, 27.2% |
| The busiest plate's figure band | 3.8% | at most 6.6% |
| Consistency | 13 figures, 0 faults | |

**The screens** (`screens/`, 10): pass.

| Screen | Hues, 2560 / 1024 (at least 3.83) | Figure band, 2560 (at most 10.7%) | Figure band, 1024 (at most 12.1%) |
|---|---|---|---|
| The Deep Cells fight | 5.07 / 4.67 | 10.4% | 11.6% |
| The Offices fight | 4.86 / 4.62 | 8.7% | 9.6% |
| The Yard fight | 5.36 / 4.97 | 9.2% | 10.0% |
| The run | 4.44 / 4.90 | 8.7% | 11.2% |
| The home | 5.56 / 4.80 | 9.6% | 10.0% |

28 figures keep their outline. The weakest has a median of 20.7, with 0.0% of its edge under 10; the line is 17.7 and
12.9%.

**What the first reading found, and what changed.** The first run of the screens failed four ways. Each part was
probed on its own (with the parts taken out one at a time) before anything changed.

- The Deep Cells fight read 11.9% and 12.8%. The caged moth carried about 3 points. The cage now stands at 0.8, the
  thousand eyes at 0.33 units, the hand 6 units lower, and on a wide screen the chalk aside sits right of the disc.
- The run read 2.93 hues and 12.5%. The key's words carried 1.8 points and the host 2.3. The key now hangs high on the
  wall, the page sits beside the stair on no room, the host stands at 0.85, the corridors are flat tint with no wall
  lines, and the wall has its cream band, a door and the Site's caution stripe.
- Ruth lost her outline on the open doorway's deep green (37.3% of her edge under 10). She stands on the tiled wall now.
- The scene read 22.8%. It moved to `scenes/`, as said above.

## 12. The route, the tools and the test

Every picture is made with the art tools in `yard/tools/art`, and no other pipeline is written.

- `compose/jobs.py` writes `jobs/a.json` and `jobs/b.json`. It builds each prompt from this document's blocks and
  colours and from the shapes it holds, and it refuses a prompt that holds a word on the belongs list.
- `python3 yard/tools/art/codex_image.py batch jobs/<a|b>.json` painted them, three at a time, one batch at a time, under
  the machine's image lock.
- `compose/finish.py` mattes each figure with `codex_image.py matte`, crops it, and scales each figure by one constant
  taken from its idle. It pads every pose to one canvas with one baseline and one anchor, and writes `final/manifest.json`
  in the finals' shape. `pnpm art:finals` does this for the rows the art tables name; this draft's figures are not
  rows there yet. It also writes the provenance files' paths from the repository's root (ask `T6-sidecar-paths`).
- `compose/grounds.py` and `compose/screens.py` draw the plates and compose the screens with Pillow.
- `compose/test_style.py` holds what the art check does not:
  - every final has the catalog's name;
  - no figure but the Beast wears his pink, and he keeps it;
  - five screens at two sizes with masks, and the scene beside them;
  - the pose plan's shape;
  - the plan's key and the End turn label say the bible's words;
  - no prompt holds a belongs word;
  - no text file holds an account's path. Shown failing on a planted absolute path, then passing.
- `belongs.py check` and `entries.py check` (in `yard/tools/research/`) exit 0 on this document, the scripts and the
  jobs.

## 13. Cost, and what the image tool did badly

- **This round:** 22 sessions of the image tool, three at once, each 34 to 68 seconds. 21 pictures kept. One was set
  aside: the tall thing's first idle came back as a stick figure too thin to read, and its shape was written again (a
  big round head, limbs as thick as an arm). It is in `rejected/`. No usage limit was met. Batch B waited about eight
  minutes on the image lock behind another seat's batches.
- **At the full count** (an estimate until `pnpm art:plan --game beast` counts the pool): `gloss`'s estimate of about
  250 pictures holds, near 75 minutes of the image tool at three at once, before the redo allowance. This draft adds
  nothing per picture. Its frame, plan, key, trophies' frames and every ground are code, and cost nothing from the
  image plan.
- **What the tool did badly:**
  - It drew five tally marks where the Act 1 close asks for one, and Ruth's hair loose where the intro ties it back.
  - The Thing from the Bottom is small at the end of the hall, and its fright reads more in the caption than in the
    picture.
  - The Counting Man's close card gave him an open, toothed mouth and a big ear. That is nearer the wiki's shy entry
    than the story's look line wants (the hands are off the face, as it asks).
  - The thousand eyes' shut lids read as balls until its open-eyed attack is seen beside them.

## Belongs to one work

What this draft's look and frame draw near, and how each is held off. The research's lists are
`docs/yard/beast/research/belongs/`; `compose/jobs.py` refuses a prompt that holds any of their match strings (its `banned`), and
`compose/test_style.py` holds that.

| Near | Row | Held off by |
|---|---|---|
| The real video site's logo: a red rounded box with a white triangle | `format-20`, LN24 | The play control is a paper disc with a pink chalk triangle and an ink ring. No red is in the frame |
| The real site's player and channel page: a red progress bar and scrubber, a subscribe button with a bell, like and dislike thumbs, a views-and-age line under the title | `format-22`, LN24 | The Route bar is chalk on a grey track at the top, with no knob. No subscribe button. The bell is the Site's wall alarm by his name. One thumb, his own furry one. "212 watching from the shelters", with no age. No title line under the picture |
| The creator awards' plaques | `format-21` | No plaque anywhere. The trophies are a cup, a grease pencil and a pair of many-lensed spectacles |
| The real man's face, clothes and channel look, his thumbnails | `format-2`, `format-17` | The Beast has no human face, skin, hair or beard, no mark on his clothes, his number scrubbed out. No thumbnail is drawn |
| A camera's view: a recording dot, a battery, frame corners, a tablet of camera feeds | `look-4`, `comedy-7` | The screen is a video watched, in a player frame. His camera is a thing in his hand, seen, never looked through |
| Monsters, Inc.'s furry monster | `comedy-29` | Carried from `gloss`: no horns, no nose, no spots, no tail; plum and teal |
| Lobotomy Corporation's cut-away facility | `look-16` | The plan is one floor on paper seen from above, light on light: no cut-away, no neon frames, no hazard panels |
| The S-Nav map device: a handheld map of square rooms | `genre-16` | A sheet of paper off a wall, read whole, with grease and chalk on it |
| The reference's map and its drawn icons, and its Merchant | the reference (story 9's Map mark), `comedy-41` | The map's affordances are kept on purpose (story 9). Its marks here are the guards' grease (a cross, a crate, two bunks, a hatch), not the reference's icons; it is a building's plan, not a tower of nodes. The shop is the tray lift's hatch, with Nan at the bottom |
| The wiki's shy entry (a pale figure with its hands over its face) | story 10, entry 096 | The Counting Man's card shows his forehead on his arm against the wall and one hand on the tiles, not on his face. Section 13 says what is close |
| The wiki's statue | story 10, entry 173 | The tall thing is a folding-ruler figure with a big round head and two eyes, not concrete, and it moves when it is watched |
| The wiki's large reptile | story 10, entry 682 | The Thing from the Bottom is a heap of blue-grey hide and eyes, with no jaws, scales or lizard's shape |

## Decided here

Each choice the owner might have been asked, with how to overrule it.

1. **The look is `gloss`, carried, and this round's work is his words.** No direction was given to this seat; the
   owner faulted no part of the look. Other choice: a new look. To overrule: a style draft with its own core block;
   this draft's frame and plan are code and take any palette's tokens.
2. **The frame is light: the site's paper page round the picture.** Other choice: a dark player, as video sites often
   are. Evidence: the kept style dropped its dark panel in round 1, and the Site's brightness is where its horror lives.
   To overrule: `PAPER` in `frame.player_frame` and the bar.
3. **The Route bar is at the top, in his chalk.** Other choice: the foot of the picture, where real players keep it.
   Evidence: story 9 puts it in the top bar; the foot of the picture is the hand's; LN24 forbids copying a real
   layout. To overrule: `videobar` in `frame.py`.
4. **The play triangle is his pink.** Other choice: ink or teal. Evidence: it is the control touched most (L61), it is
   his video, and pink is his. To overrule: `play_disc` in `frame.py`.
5. **"and subscribe!" is chalked over the play disc; the bell is the Site's alarm; the count is "watching from the
   shelters".** These are the dress's jokes LN25 allows. The label still says End turn. To overrule: the `aside` in
   `screens.furniture`, `bell` and `videobar` in `frame.py`.
6. **The guards' grease is night blue, and only the Hard fight's ring is red.** Other choice: all the guards' marks in
   red. Evidence: red marks all over the sheet would fight his pink route. To overrule: `GREASE` in `kit.py`.
7. **The three old things are this round's enemies, one an act**, in place of the kept style's moth, guard and dog,
   which stay on the screens beside them. Evidence: LN19 asks for the fear to be shown; these three each have an
   exchange in the story's pool (7.1 to 7.3). To overrule: the fights in `compose/screens.py`.
8. **He carries his camera in every pose.** Evidence: story 5.4 and 1: "a small camera in his fist". To overrule: his
   colour line and `BEAST` in `jobs.py`, then four pictures.
9. **Carried as they are: the Porter, Nan, the moth, the guard, the dog, the intro's first picture, three trophies.**
   To overrule: name them in `compose/jobs.py` and paint them again.
10. **I deleted round 1's draft-1 files from `art-runs/yard-beast/style/draft-1/`** so that this folder holds one
    treatment. They are at HEAD in git (`git checkout HEAD -- art-runs/yard-beast/style/draft-1` brings them back).
11. **A caged figure stands at 0.8 of its size.** Other choice: full size, over the Deep Cells fight's busy line
    (11.9%). Evidence: section 11's probe. To overrule: `CAGED` in `compose/screens.py`.
12. **The home is a scene, not a menu.** Nan's caption and her three things replace `gloss`'s four service buttons,
    because the story moved rest and the shop onto the plan (6.4). To overrule: `home` in `compose/screens.py`.
13. **The cutscene is in `scenes/`, apart from the screens.** Evidence: a painted panel reads twice a fight's figure
    band, and the screens' lines are the fights'. To overrule: move it into `SCREENS` in `compose/screens.py` and
    record a scene line with `record.ts --screens`.
14. **This draft's pose plan is in its own folder**, `art-runs/yard-beast/style/draft-1/poses.json`, the same as the
    game's `yard/games/beast/style/poses.json`. A draft writes only its own paths. The synthesis moves it.

## The blocks the jobs read

`art-runs/yard-beast/style/draft-1/compose/jobs.py` reads each block from the first fence under its `###` heading,
the same format the art tool's packets use (`yard/tools/art/packets.ts`).

### Core block

Carried word for word from the kept style `gloss`: the owner did not fault the look.

```
Style: a flat-colour cartoon illustration with a clean, even ink line of deep bottle green, the same weight everywhere, round every shape. Colour is laid in flat areas with one soft step of shade, like gloss paint under a strip light: the light falls from straight above, flat, bright and cool white; no texture, no grain, no gradients beyond that one step. Simple, chunky shapes with big readable silhouettes and few details; big expressive faces. The palette is clean, cold and bright, the colours of a washable public building: pool-tile cyan, sea-green teal, institutional green, cream, slate blue and night blue. A figure's own colours are the ones its description names; a colour named neither there nor here stays out of the picture. No orange, no brown, no red, no gold, and no black: the darkest tone is a deep bottle green.
```

### Figure closing (sprites, model sheets)

```
One flat colour on each large part, with one step of shade: fur, feathers and cloth are drawn as a few big shapes, never as many small locks or folds, and no hatching. Mouths, tongues and the insides of ears are a pale mauve-grey.
```

### Fear closing (the old things)

The old things are grand and frightened of him (story 5.3, 5.5; LN19). The fear is in the face and the body, never
in a mark drawn beside them.

```
It is an old, grand, dreadful thing that has always been the worst thing in the room, and it is frightened: the fear shows in its eyes, its mouths and how it holds its body, never in marks, symbols or lines drawn beside it.
```

### Card closing (card pictures, story panels)

```
A few large flat shapes. What is funny is seen whole from across the room; what is frightening is seen close. The place takes its colour from its own tile, gloss paint, concrete and sky, under flat bright tube light; where it is dark, the dark is a deep green or a deep night blue. No hot colour is anywhere in the picture unless the scene names it, and then only on the things it names.
```

### Object closing (trophies)

```
One flat colour on each large part, with one step of shade, few lines inside a shape and no hatching.
```

### Frame line for trophies

```
A single small object for a 2D game, about 60% of the canvas height, centred, in three-quarter view.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, dust or motion lines.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no screens with writing, no signature.
```

## Character colours

Each line is how this style paints a figure. `jobs.py` adds it to the figure's shape. The Beast and Ruth face right;
every other figure faces left.

- **The Beast**: His fur is deep plum violet with paler mauve tips, drawn as a few heavy locks. His eyes are white with dark green pupils, and his teeth are big, flat, square and white. His palms and the soles of his feet are pale lilac-grey. His boilersuit is the Site's own issue, a deep sea-green teal, with a plain rectangular patch on the chest scrubbed over in hot magenta pink chalk where a number was. A fat stick of hot magenta pink chalk (a cool bluish pink, never red, never coral) is tucked into the fur at the side of his head, and the fingertips of his right hand are dusted with the same pink. His camera is a small pale grey box with a round lens of pale cyan glass, a stub of slate-blue wall bracket on top, and one small hot magenta pink light beside the lens. The pink is his alone.
- **Ruth**: Her cardigan is slate blue over a pale cream staff shirt, her trousers slate grey, her flat shoes pale grey, and the lanyard round her neck holds a blank pale card. Her dark hair is a very deep night blue, tied in a low ponytail. Her skin is pale. Her fat ring binder is cream.
- **The thing with a thousand eyes**: Its small round body and its many thin stalks are a pale lilac-grey, each eyelid a soft pale lilac, and every open eye white with a big round deep slate-blue iris.
- **The thing behind every warning**: Its long robe is a bright pool-tile cyan with a broad cream collar and cream cuffs. Its seven faces are pale lilac-grey, with small deep slate-blue eyes, and the insides of their round mouths are pale mauve-grey.
- **The tall thing**: Its long jointed limbs, its narrow body and its small round head are a pale bone white with a cool lavender-grey shade, its many joints are small rings of slate blue, and its two small dot eyes are deep slate blue.
