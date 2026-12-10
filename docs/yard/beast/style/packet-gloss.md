# Everybody Back In: the style packet, `gloss`, framed as his video (*On Air*)

The kept style of `beast`, picked at stage T6's second round on 2026-12-10. The art tool reads this file: `pnpm
art:catalog --game beast gloss` takes each prompt block from the first fence under its `###` heading
(`yard/tools/art/packets.ts`), and the game's art tables (`yard/games/beast/art/tables.ts`) say who and what is painted.

The owner sent the first round back on four things and faulted nothing in the look. So the look is the first round's,
block for block, and this round redraws what his words name: the frame round every screen, the two controls a player
touches most, the run's page, and who is afraid of whom.

## On one page

- **The look.** A flat-colour cartoon with one even ink line of deep bottle green, laid like gloss paint under tube
  light. The Site is bright, cold and washable: pool-tile cyan, institutional green, cream, slate blue. Nothing hides
  in shadow, so the horror is what stands in plain light. The Beast is the one hot thing in it: plum fur, and a hot
  magenta pink that is his alone.
- **The screen is his video, watched (LN18).** The picture sits in a player window on a made-up site's paper page.
  The bar over it is the video's own: the host's face, the run's counts, the act as the video's chapter, and the
  dress. Under it the Route bar: three steel parts, one an act, filled in his chalk. What anyone says is the video's
  captions. The site has no name and copies no real site's mark, layout or colour (LN24).
- **End turn is a play button (LN17).** A play triangle in his pink chalk on a disc of the Site's riveted steel, and
  its label says End turn. Energy is sticks of his chalk standing in a tin.
- **Like and subscribe (LN17, LN25).** The dress counts who is watching (the staff in the shelters), the likes (Ruth)
  and the subscribed, which is what is in his cells. The cover says *Like & shut the door*. On the yard's speakers he
  says it himself.
- **The run is the floor's plan (LN21, LN22, LN23).** The Site's own drawing off the guard post's wall. The guards'
  grease pencil marks every room's kind, and a key says each in a plain word. His chalk is the way taken, a lemon
  highlighter is the ways open, a grey wash and a chalk bar are the ways shut, dashes are the course he plots, and his
  face is pinned where he is.
- **The old things are afraid of him (LN19).** The Counting Man peeks over its arm at him. The Thing from the Bottom
  hides behind the last guard. Their lines are captions on the fights. Each is pale, with one strong cold colour of its
  own, and its fear is in its eyes and its body, never in a mark drawn beside it.
- **Painted, not built (LN16).** The fear and the grin are faces, and a flat line carries a face at any size. The
  frame, the plan and every ground are drawn in code and cost nothing from the image plan.
- **Caged, not killed (LN12 (3)).** A beaten thing's `defeat` pose is the thing sat in its cage, with his pink tag
  on it. Nothing in the style shows a death.
- **Where things are.** The pictures: `art-runs/yard-beast/final/gloss/`. The composed screens:
  `art-runs/yard-beast/style/gloss/screens/`, and the Act 1 close in `style/gloss/scenes/`. The pose plan:
  `yard/games/beast/style/poses.json`. The references and the lines the art check holds:
  `docs/yard/beast/style/references.json`.

## 1. The look

One ink line, deep bottle green, the same weight round every shape of every figure. No black: the darkest tone
anywhere is a deep green or a deep night blue. Colour is flat, with one soft step of shade. Light falls from straight
above, flat, bright and cool. Shapes are chunky, silhouettes are big, faces are big.

- **The Site's colours** are the ground's own: pool-tile cyan, institutional green gloss, cream paint and tile,
  slate-blue steel, blue-grey concrete, night blue. Hazard yellow is the Site's too, on the gate's stripes, on caution
  marks and as the highlighter on the plan, and nowhere large.
- **The Beast's colour** is hot magenta pink. Nobody and nothing else wears it. It is not in the core block: a
  prompt names it only where the picture shows one of his things. His things are his chalk, his tallies, the tag on
  every cage he fills, his route on the plan and on the Route bar, and the two controls he works: the play triangle
  and the energy.
- **The old things' colours.** An old thing is pale, and carries one strong cold colour that is its own: the Counting
  Man's hands, forearms and feet are ink blue, as if dipped; every eye of the Thing from the Bottom has a wide iris of
  pool cyan. A pale thing in plain light is the bet. A colourless one is not: it washes the cast out and reads as
  unfinished.
- **His colour grows.** A shut door keeps his chalk. A filled cage keeps its tag on the screen. The Route bar fills.
  So Act 1's first fight is the plainest screen in the game, and the Yard at the end has his cages along its fence.
- **The Porter's colour** is a deep blue-violet, and the Yard's sky takes it at the hill's edge.
- **Comic shots far, dread close** (story 5.2). A card that is funny is seen from across the room. A card that is
  frightening fills its frame.

## 2. The frame: his video, watched (LN18, LN17, LN24, LN25)

Built first as the owner gave it. The dated comments are in `art-runs/yard-beast/style/gloss/compose/frame.py`, on the
file's head and on `play_disc`. Everything here is drawn in code.

| Part | What it is | Why |
|---|---|---|
| The player window | The picture in a rounded window on the site's paper page, held by one thin line | A fight reads as a video being watched. A window round the picture, never a viewfinder over it: no corners, no dot, no battery, no grid of feeds (`look-4`, `comedy-7`) |
| The host | His face in a ring of his pink, at the bar's left | He is the video's host (LN18). No name beside it: a fight keeps its words few |
| The run's counts | Health, prize money, trophies; then, when a hard room is left behind, the guards' red-ringed cross, his chalk arrow and the count | Story 9, the Top bar's mark. "Hard fights ahead" is the count's tooltip, the client's |
| The chapter | *Act 1 · The Deep Cells* in the middle; the place alone on a narrow screen | The act and place as the video's chapter |
| The dress | An eye and *214 watching*; his furry thumbs-up with chalk on its tip and *1*; a bell and *12 subscribed* | LN17's references to like and subscribe, each true in the story: the staff watch from the shelters, Ruth is his one viewer, and what he has caged is subscribed. None is a resource or a control, and the 214 never moves with danger. On a narrow screen the words drop and the numbers stay |
| The Route bar | *Route*, then three plain steel parts, one an act, filled in his chalk as far as he has got | Story 5.4: no clock, no knob, no red; it cannot be dragged and fires nothing. No names and no ticks on it: the chapter says where he is |
| Captions | Who speaks in small capitals, then the line, cream on the ink's green, under the bar | A video's own, and it puts the exchange on the fight (LN19) without touching an intent, a number or a card. Under the tubes on a narrow screen |
| His camera | The Site's cream bullet camera on the stub of its bracket, set down in the room and pointed at him: on the cage he has filled, on a filing cabinet, on one of his cages by the fence | Story 5.4 and 12: he carries it all night, "in his fist or set down", and it is set down while he fights |
| The video inside the video | In the Offices every monitor and the shelter door's small screen show him waving | Story 5.2 and 5.4: tonight his camera is the only picture the Site has |
| The cover | The title as his video's cover: his wall of tallies whole, the camera on its bracket, the Beast waving, *EVERYBODY BACK IN*, *Like & shut the door* in his chalk, and the play disc that says *New run* | Story 9, the title's mark |

**Nobody's site (LN24, B5.26).** No name. No red anywhere on a fight's frame, and a test holds it. No rounded box with
a triangle: the play control is a round steel disc and the triangle is chalk. No scrubber and no knob. No row of
views, like and subscribe under the picture: the dress is in the bar. No subscribe button: nothing in the dress looks
pressable or fires.

**The joke never costs the fight (LN24).** The frame sits round the picture. Every control says what it does. The
fight's words at rest are counted at T7 against the fight's own target; the dress's words are five, and the Route bar
holds one.

## 3. The controls a player touches most (LN17, L61)

- **End turn** is a play triangle in his pink chalk, with the chalk's grain, on a disc of the Site's slate-blue steel
  riveted round its rim. Its label, on a chip under it, says *End turn*. It is this game's own character twice over:
  his chalk on the Site's steel.
- **Energy** is three fat sticks of his chalk standing in a slate tin, with the count on the tin. A spent stick is a
  grey stub. It reads without the number. What energy is, is the mechanic's (T3).
- **Rarity** is the punched tag on each card, with one, two or three holes; a rare card's tag is his pink.
- **Panels stay flat** (L61): the bar, the page, the card, the plate under a figure and the key are flat paper.

## 4. The run: the floor's plan (LN21, LN22, LN23, B5.27)

`compose/plan.py` draws it; `compose/screens.py` hangs it on the guard post's wall (`bg.cells.post`).

- **What it is.** The Site's own drawing of the floor, seen from above: slate-blue print on pale paper, held to the
  wall by four drawing pins. A title block in the corner (*THE DEEP CELLS · LOWER FLOOR · PLAN · SHEET 1 OF 3*), row
  numbers 0 to 12 down the margin (the bible's days) and columns A to G across the top.
- **Corridors that branch and join.** Corridors are tinted pale blue, as a plan tints its circulation. A room has a
  door of its own for each corridor, so two corridors meet only inside a room: what the drawing joins is what the
  graph joins, and each path is one line. Every route crosses the cold open (row 1), the *DAY ROOM* (row 6), the last
  *GUARD POST* (row 10), the Rest row (11) and the stair (12); the wide rooms are printed with their names.
- **Every room's kind, seen ahead (LN22).** The guards' grease pencil in each room: a cross (Fight), a cross ringed
  in red (Hard fight), a question mark (Unknown), a crate (Stores), two bunks (Rest), the tray lift's hatch (Shop),
  the stair (Boss). The key is an index card taped beside the plan, each mark with the bible's plain word; a test
  holds the words. The boss's page from the book is pinned by the stair: its picture and its rule.
- **Where he is, and what is being chosen (B5.27).**

| State | How it is drawn | The key's words |
|---|---|---|
| The way taken | A solid line of his chalk along the corridors, and one tally on the door of every room he cleared | |
| Where he is | His face, pinned on the room | |
| The ways open | The rooms he can enter next, under a lemon highlighter's wash, with a heavier line | Open now |
| The ways shut | Every room he can no longer reach, and its corridors, washed grey; its mark still read; a bar of his chalk across the foot of each one he has passed | Door shut |
| The course he plots | His chalk in dashes, from where he is to the stair: the player's own plotting | Your route |
| A hard room left behind | A chalk arrow up beside it, and the bar's count | |

- **The Beast beside it,** holding his camera on himself with a thumbs-up: he is filming himself plotting.
- **The shape** is one sample run of story 6.3's. A1 sets the numbers; the drawing takes any graph whose corridors run
  to a room's own column or a neighbour's.

## 5. Who is afraid of him (LN19)

The rule is the story's (5.5): the old thing tries its worst, he answers as a host would, and the fear shows.

- **The Counting Man** (Act 1's boss) idles as it counts, forehead on its raised arm, and peeks over the arm at him
  with its shoulders up. It turns to grab in its attack, throws its hands up palm-out when hit (never over its face),
  and sits in its cage with its face to the corner. On the Deep Cells fight its line is the caption: *No. You're meant
  to hide.*
- **The Thing from the Bottom** cringes back with its stubby arms up and every eye on him, the pupils shrunk small.
  It lashes out with every eye shut (a frightened thing still bites), is squashed flat when hit, and bulges between
  the bars of a cage far too small. On the Offices fight it hides behind the last guard: *Don't let him near me.*
- **Fear is in the eyes and the body.** No sweat drop, mark, symbol or line is drawn beside a figure. Each old
  thing's colour line below says so to the painter, because the packet's format reads no block for it.
- **A fight still reads them as dangerous.** Each carries an intent and a number.
- **Act 1's close** (`panel.act1_close`, shown in `scenes/`): the Counting Man caged with its face to the corner, his
  camera set down on the cage, the Beast chalking one mark on the door, Ruth with the book, and the Thing jammed in
  the stairwell with every eye on him. *Not him. Please, not him.* / *Wait! You haven't heard the prize!*
- **A card** (`card.the_prize`): an old thing cornered by his prize.

Held off the wiki's figures (story 10): the Counting Man is huge, humped and heavy, and its hands never cover its
face. The Thing from the Bottom is a low heap with no jaws, scales, claws or lizard shape.

## 6. The places

Each is one plate, drawn in code (`compose/grounds.py`), from the story's own ground (5.2).

| Place | Plate | Ground | Light |
|---|---|---|---|
| Act 1, the Deep Cells | `bg.cells.hall` | Cream paint, green gloss, a pool-tile dado, slate-blue cell doors, blue-grey concrete | White tubes, one dead; the hall's ends fall to deep green |
| The guard post | `bg.cells.post` | The Deep Cells' own paint: a cream frieze, green gloss, a pool-tile dado. The plan hangs on it | Tubes, all on |
| Act 2, the Offices | `bg.offices.filing` | Cream paint over a tiled dado, two banks of sage cabinets, a notice board, a shelter door with its small screen, a grey-blue carpet; every monitor on him | Every tube on: the brightest place |
| Act 3, the Yard | `bg.yard.gate` | A night-blue sky going blue-violet at the hill's edge, a hedge and a fence with his cages along it, the gatehouse in the Site's green, wet slate concrete, the gate in hazard stripes | Two white floodlights, each with a pale cyan pool on the concrete |
| Home, his block | `bg.block.home` | His cell's wall with ninety-nine chalk marks, the camera on its bracket, his door with no lock, Cell One in faded lilac with a shadow far too big | Tubes, all on |

**A ground carries no ink line where figures stand.** The ink line belongs to figures, doors and things. A wall meets
its floor by a change of hue and a soft step of value. Tile joints, and the joints of a bank of cabinets, are a few
steps of luma off their colour. This is why the fights are calm.

**A figure never stands on an open doorway's dark.** An ink line against that deep green is no outline: the Counting
Man read 22.6% of its edge lost there, and stands on the wall between the doors.

## 7. The cast

The art tables hold each figure's shape, and "Character colours" below holds its colours.

| Figure | Key | Pictures | From |
|---|---|---|---|
| The Beast | `player` | a model sheet; idle (a host's hello: one hand waving, the other presenting the foe), host (his camera on himself, a thumbs-up), attack (the contact frame), hit, defeat (sat on the floor, sulking); and the step beyond: `camidle`, `camattack`, `camhit`, his camera in his fist | idle and host are draft-2's; attack, hit, defeat and the sheet are the first round's; the three camera poses are this round's |
| The Porter | `villain` | a model sheet; idle, holding a door | the first round's |
| The Counting Man | `boss_1` | idle, attack, hit, defeat (caged) | this round's |
| The Thing from the Bottom | `runner` | idle, attack, hit, defeat (caged) | this round's |
| Ruth | `keeper` | standing, the book hugged to her chest | draft-1's |
| A hall moth (Act 1) | `hall_moth` | idle, attack, hit, defeat (caged) | the first round's |
| An office guard (Act 2) | `office_guard` | idle, attack, hit | the first round's |
| A kennel dog, a fence walker (Act 3) | `kennel_dog`, `fence_walker` | idle, attack, hit each | the first round's |
| Nan | `trader` | seated in her armchair | the first round's |

Cards: *Hundred Days*, *Enormous Tip*, *Last to Leave* (the first round's); *Do Not Hide* (painted again in the
Counting Man's colours); *Keep a Camera on It*, *Shut the Door*, *Back to Your Cells* (draft-2's); *The Prize*
(draft-1's). Story pictures: the intro's first (the first round's) and third (draft-2's), and Act 1's close (this
round's). Three trophies (the first round's).

**The Beast.** A mop of plum fur with no neck, no horns and no nose: two small eyes and a grin of square teeth. His
boilersuit is the Site's issue, a deep teal, far too small. The number on its chest is scrubbed over in his chalk, and
his fingertips are pink with it. He looks like no real person and no other work's monster (LN12 (1)).

**One face, one person.** Every pose of the Beast and the Porter is painted from its model sheet, passed by path.
Every other figure's poses are painted from its own idle. His camera is one constant of words in the art tables, so it
is the same object in every picture.

## 8. Drawn in code

Nothing here is generated. The tokens are in `compose/kit.py`; the frame's parts in `compose/frame.py`.

- **Every ground** (section 6), **the frame** (section 2), **the controls** (section 3) and **the plan** (section 4).
- **The interface.** It is light and sits on the room's own floor: there is no dark panel under the stage. A plate
  under each figure (its health as a number on its bar, its block, its statuses as chips). An intent over each
  enemy's head, a symbol and a number.
- **A card.** Its cost, its name, its picture in a two-to-one window, what it does as a glyph and a number, and its
  rarity as a hanging tag.
- **The glyphs**: a blow, a net, a door, a shield, a cage, a tally, a drop of sweat, an eye, a person, a crate, and
  the bar's.

The shell draws its own plate, card, bar and map. These drawings say how they look in this style; the game's skin and
client (T7) make them. The shell's map takes a game's own drawing with a stop, its kind and each path marked, one
element a path, which is how T7 draws this plan.

## 9. The cage

- A cage is a flat steel base, a flat steel top and four thick upright bars, with one ink line round every part, and
  his pink paper tag on a string. Never mesh across a figure.
- **A caged figure is one picture:** its `defeat` pose is painted in its cage. The stage already plays a `defeat`
  pose where a figure has one.
- **A caged figure is drawn at its full size.** Where a screen reads over the busy line, the furniture gives way,
  never the cage and never an old thing.
- A cage that drops from above, and a caged figure that stays on the stage after its fight, are the shell's to give
  (ask `T6-cage-stays`).

## 10. Motion: the pose plan

`yard/games/beast/style/poses.json`, in the art check's shape. It is the first round's, unchanged.

- **Painted for every enemy:** idle, attack, hit, defeat. The defeat is the enemy in its cage. An old thing's idle is
  its fear.
- **A boss adds** a contact frame.
- **Made in code:** walk, lunge, knock, shake, flinch, bob, recover. No move is made in code for fear: the shell has
  no such beat, and a caption with a hold says it.
- The Beast's own are in the art tables: idle, host (on the plan, at home and in scenes, never in a fight), attack,
  hit, defeat, and the three camera poses of the step beyond.

## 11. The screens: the asked step and one step beyond (L138)

`art-runs/yard-beast/style/gloss/screens/`, each at 2560 x 1440 and 1024 x 768, with its figure mask in `masks/`
(`compose/screens.py`). Every picture on a screen is a kept final.

| Screen | What it shows |
|---|---|
| `1-the-Deep-Cells-fight` | **The asked step** for LN17 and LN18. His video in its window, the bar, the dress, the play disc. The Beast waving to camera; the Counting Man peeking over its arm; a hall moth in its cage, his camera set down on it; *No. You're meant to hide.* |
| `2-the-Offices-fight` | The Beast slamming a cage door; the last guard with his net; the Thing from the Bottom hiding behind him; every monitor on him; *Don't let him near me.* |
| `3-the-Yard-fight` | The Beast hit; a fence walker; a kennel dog; the Porter at the gate; his line on the speakers: *Please go back to your cells, and don't forget to subscribe.* |
| `4-the-run` | **The asked step** for LN23. Act 1's plan on the guard post's wall, the key, the boss's page, the Beast filming himself |
| `5-the-home` | His block at the run's opening; the bracket bare, his camera in his fist; Nan before Cell One; her three things by name, and *Leave them* |
| `6-the-cover` | The title as his video's cover |
| `7-one-beyond-the-fight` | **One step beyond** screen 1: he never puts the camera down. The same fight with his camera in his fist (`camidle`; `camattack` and `camhit` are painted too) |
| `8-one-beyond-the-run` | **One step beyond** screen 4: the sheet as a thing the night happened to. Its folds, a torn corner under tape, a guard's frightened second mark beside each hard room, and his doodles in chalk: a cage drawn round the stair, and a tally for every room he has shut |

`scenes/the-Act-1-close` is the scene in the frame: the picture, with its lines as captions. It is kept out of
`screens/` because a painted panel shown whole is not a game screen with figures standing; its panel is read in
`final/gloss`.

The layout is this stage's mock. The turn's furniture is the mechanic's (T3) and the client's (T7): the hand of five,
the costs, the card names and every number are stand-ins.

## 12. Measured

By the art check (`pnpm yard art check`), against `docs/yard/beast/style/references.json`.

| Line | Reading | Held to |
|---|---|---|
| Red plus orange, the cast (32 pictures) | 0.0% | at most the references' 12.5% |
| Dominant hue, the cast | cyan 12.0%, then magenta 8.4%, emerald 4.1%, azure 3.7%, yellow 3.4% | printed |
| Near-black, the cast | 9.1% | printed; the references hold 40.3% |
| Chroma, the cast | 17.6 | inside the references' 8.7 to 26.5 |
| Strong colour, the cast | 36.4% | the floor this style sets: 27.4%, recorded on these 32 (it was 27.2% on the first round's 19) |
| The busiest plate's figure band | 3.8% (`bg.block.home`) | at most 6.6% |
| Consistency | 32 figures, 0 faults | |
| Hues a composed screen holds | 4.44 to 5.49 | at least 3.83 |
| A fight's figure band, 2560 wide | 9.8% to 10.5% | at most 10.7% |
| A fight's figure band, 1024 wide | 9.2% to 11.8% | at most 12.1% |
| The run, the home and the cover, figure band | 9.2% to 10.2% at 2560, 7.8% to 10.8% at 1024 | the same lines |
| The weakest figure's outline | median 17.7, 6.0% of its edge under 10 (the fence walker in the Yard at 1024) | the line this style sets: at least 17.7, at most 11.9% under |

The references are the research's 41. The plates' line, the screens' lines and their widths are the first game's,
carried until the owner accepts a screen of this game. The strong-colour floor and the outline line are this style's
own, set on these pictures, so neither can fail here; they bind the batches that follow.

**What the frame cost, and what gave way.** The first reading of these screens failed on the Offices fight (11.8%
and 13.1%). Each part was taken out alone and the band read again, at 2560 wide:

| Part | Its share of the band |
|---|---|
| The Thing from the Bottom | 3.56 points |
| The Beast | 3.04 points |
| The guard | 1.81 points |
| The plates under the three | 1.14 points |
| The player window | 0.57 points |
| The hand, the tin and the disc | 0.31 points |
| The intent | 0.11 points |

The Thing had been sized at 0.8 of the hero and is 0.62, the size it was judged at. Then the furniture gave way: the
window's line is 2 units at half the ink's weight, the hand is at 0.88 so its tops leave the rows figures stand in,
and the Offices' six cabinets are two flat banks. No figure is drawn smaller on a screen than the stage will draw it.

## 13. The tools

Every picture is made with the art tools in `yard/tools/art`, and no other pipeline is to be written.

- `pnpm art:catalog --game beast gloss` writes the jobs from this packet and the art tables.
- `python3 yard/tools/art/codex_image.py batch <jobs>` paints them, three at a time, one batch at a time under the
  machine's image lock.
- `pnpm art:finals --game beast gloss` mattes and sizes them into `final/gloss` with its manifest.
- `pnpm yard art check <folder> --game beast` measures a batch or a folder of screens.
- A figure that comes back wearing a colour its description does not name, or with a mark drawn beside it, is
  painted again from its prompt. It is never recoloured in code.
- The grounds, the screens and the references file are made by the scripts in
  `art-runs/yard-beast/style/gloss/compose/` (`grounds.py`, `screens.py`, `refs.mts`), which draw with Pillow and
  measure with the art check's own functions. `test_style.py` there holds what the art check does not.

## 14. Cost

- **This round:** 13 sessions of the image tool for the kept style, in two batches, three at once, 47 to 69 seconds
  each. All 13 were kept. Eight pictures are carried from this round's drafts (six of draft-2's, two of draft-1's),
  and 25 finals are the first round's. No usage limit was met.
- **At the full count** (an estimate; `pnpm art:plan --game beast` counts it once the pool exists): about 16 kinds in
  four poses, nine hard fights in four, three bosses with a contact frame, eight old things of one scene, the people
  and sheets, about 70 cards, about 25 trophies, 17 story pictures and about 15 Unknown rooms. Near 270 pictures, of
  which 46 exist: about 80 minutes of the image tool at three at once, before the redo allowance. Every ground, the
  frame, the plan and the controls cost nothing from it.

## Belongs to one work

What the look draws near, and how it is held off. The research's list is `docs/yard/beast/research/belongs/`.

| Near | Row | Held off by |
|---|---|---|
| The real man's face, clothes and channel look | `format-2`, `format-17` | The Beast has no human face, skin, hair or beard, and no mark on his clothes; his number is scrubbed out. The cover is his own portrait in his cell |
| His recurring cast | `format-18` | Nobody films him but himself; no crew is drawn |
| The platform's name | `format-19` | The video site has no name anywhere on a screen |
| The platform's logo | `format-20` | The play triangle is pink chalk on a round slate-blue steel disc with rivets; never a red rounded box with a white triangle |
| The platform's award plaques | `format-21` | The trophies are a cup, a ring of keys and a cap; no plaque of a platform's shape |
| The platform's player and channel page | `format-22` | No red bar and no scrubber: the Route bar is three steel parts filled in pink chalk, in the bar over the picture. No subscribe button, no dislike thumb, no row of views, like and subscribe under the picture, no title line under it. The thumbs-up, the bell and the count are dress in the bar, which LN24 names as anyone's |
| Content Warning's camera viewfinder | `look-4` | A video watched, never a camera's view: no recording dot, battery, corner marks or readouts on any screen |
| Five Nights at Freddy's feeds, desk and mascots | `look-9`, `look-10`, `comedy-7` | No grid of feeds; the Offices' monitors are single screens on a wall, each showing him; no mascots; no clock |
| Lobotomy Corporation's cut-away facility | `look-16` | The plan is one floor on pale paper, seen from above, light on light; no rooms cut away on black, no neon frames |
| SCP – Containment Breach's S-Nav map | `genre-16` | The plan is a sheet of paper on a wall, read whole, marked by hand; not a handheld screen of square rooms |
| Monsters, Inc.'s Sulley | `comedy-29` | No horns, no nose, no spots, no tail; a mop with no neck, in a boilersuit; plum and teal |
| Fall Guys | `look-2` | No bean figure, no inflatable course; a tiled public building |
| Squid Game's guards | `format-27` | Guards in slate-blue uniform with nets; no masks, no numbered tracksuits, no pink on anyone but him |
| Portal's test chambers | `look-17` | Glazed square tile and gloss paint, doors with handles; no white panels, no ovals, no robot |
| The wiki's figures (096, 682, 106) | story section 10 | The Counting Man is huge, heavy and humped, its hands never over its face. The Thing from the Bottom is a low heap with no jaws, scales, claws or lizard shape. The Porter is small, neat and uniformed |
| Slay the Spire's map, turn and Merchant | `comedy-41` | The plan keeps the reference's affordances (every kind seen ahead, branching paths) and is the Site's own drawing: corridors and rooms, a title block, the guards' marks, his chalk. No floating icons, no tower, no parchment. The screens' furniture is a stand-in for T3 and T7; Nan sits in an armchair in a cell |

## 15. Decided here

Each with how to overrule it. The report of the style stage's second round gives the evidence.

1. **The look is the first round's, and its id stays `gloss`.** The owner faulted the frame, the map and the fear,
   not the look. To overrule: name another style in `yard/games/beast/game.json` and write its packet.
2. **A player window round the picture, on a light page.** To overrule: `player_window` in `compose/frame.py`.
3. **The play control is a steel disc with his chalk triangle, labelled End turn.** To overrule: `play_disc`.
4. **The dress is three true counts in the bar, and nothing under the picture.** To overrule: `videobar`.
5. **His camera is set down while he fights, and in his fist elsewhere.** The step beyond has it in his fist always.
   To overrule: stand `camidle`, `camattack` and `camhit` in place of `idle`, `attack` and `hit`.
6. **The plan is the Site's drawing, with the three states drawn and keyed.** To overrule: `draw_plan` and `STATES`
   in `compose/plan.py`.
7. **An old thing is pale with one strong cold colour.** To overrule: its line in "Character colours", then its four
   pictures.
8. **Fear is painted, never drawn beside a figure and never a move made in code.** To overrule: the old things'
   colour lines; a code move needs an ask to the shell.
9. **Captions are on the fights.** To overrule: `say` in `compose/screens.py`.
10. **Carried from the first round:** pink is his and lemon is the Site's; his suit is the Site's teal; the hall moth
    is cream and lemon; a caged figure is one painted picture; the Porter's buttons are silver.

## The blocks the catalog reads

### Core block

One for every act. The line and the paint are draft-2's, which made its measured cast. The palette is the kept one:
a bright, cold, washable building. The Beast's pink is not named here, so no other figure's prompt carries the word.

```
Style: a flat-colour cartoon illustration with a clean, even ink line of deep bottle green, the same weight everywhere, round every shape. Colour is laid in flat areas with one soft step of shade, like gloss paint under a strip light: the light falls from straight above, flat, bright and cool white; no texture, no grain, no gradients beyond that one step. Simple, chunky shapes with big readable silhouettes and few details; big expressive faces. The palette is clean, cold and bright, the colours of a washable public building: pool-tile cyan, sea-green teal, institutional green, cream, slate blue and night blue. A figure's own colours are the ones its description names; a colour named neither there nor here stays out of the picture. No orange, no brown, no red, no gold, and no black: the darkest tone is a deep bottle green.
```

### Figure closing (sprites, model sheets, busts)

```
One flat colour on each large part, with one step of shade: fur, feathers and cloth are drawn as a few big shapes, never as many small locks or folds, and no hatching. Mouths, tongues and the insides of ears are a pale mauve-grey.
```

### Card closing (card pictures, story panels)

```
A few large flat shapes. What is funny is seen whole from across the room; what is frightening is seen close. The place takes its colour from its own tile, gloss paint, concrete and sky, under flat bright tube light; where it is dark, the dark is a deep green or a deep night blue. No hot colour is anywhere in the picture unless the scene names it, and then only on the things it names.
```

### Object closing (trophies)

```
One flat colour on each large part, with one step of shade, few lines inside a shape and no hatching.
```

### Frame line for relics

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
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no signature.
```

## Character colours

Each line is how this style paints a figure, under the game's name for it. The catalog finds a line by that name and
adds it to the figure's description from the art tables. The Beast faces right; every other figure faces left.

- **The Beast**: His fur is deep plum violet with paler mauve tips, drawn as a few heavy locks. His eyes are white with dark green pupils, and his teeth are big, flat, square and white. His palms and the soles of his feet are pale lilac-grey. His boilersuit is the Site's own issue, a deep sea-green teal, with a plain rectangular patch on the chest scrubbed over in hot magenta pink chalk where a number was. A fat stick of hot magenta pink chalk (a cool bluish pink, never red, never coral) is tucked into the fur at the side of his head, and the fingertips of his right hand are dusted with the same pink. The pink is his alone.
- **The Porter**: His long hall porter's coat and his peaked cap are a deep blue-violet, the coat's two rows of small round buttons and the cap's plain badge a pale silver, his narrow cuffs cream. His hair and his small clipped moustache are white. His skin is pale and cool, almost lilac-grey. His shoes are polished slate blue.
- **The Counting Man**: Its hairless hide is a pale bone cream with a cool grey shade. Its huge hands and its forearms up to the elbows, and its feet up to the ankles, are a deep, strong ink blue (a cold cobalt blue, never purple, never black), as if it had dipped them in ink, with a clean edge where the blue stops. Its small round eyes are white with tiny ink-blue pupils, and the inside of its small mouth is pale mauve-grey. It is an old, dreadful thing that has always been the worst thing in the room, and it is frightened: the fear shows in its eyes and in how it holds its body, never in sweat drops, marks, symbols or lines drawn beside it. Nothing on it is pink.
- **The Thing from the Bottom**: Its hide is a heavy pale grey with a faint cool sage-green cast, in thick loose folds, paler grey-green underneath. Every one of its many eyes is big and round and white, with a wide iris of bright, strong pool-tile cyan round a small deep-green pupil, each eye in a heavy lid of the same grey hide. It is an old, dreadful thing that has always been the worst thing in the room, and it is frightened: the fear shows in its eyes and in how it holds its body, never in sweat drops, marks, symbols or lines drawn beside it. Nothing on it is pink.
- **Ruth**: Her cardigan is slate blue over a pale cream staff shirt, her trousers slate grey, her flat shoes pale grey, and the lanyard round her neck holds a blank pale card. Her dark hair is a very deep night blue, tied in a low ponytail. Her skin is pale. Her fat ring binder is cream.
- **Hall Moth**: Its fur is cream white. Its wings are a pale lemon yellow (a cool, greenish lemon, never gold, never orange), each forewing with one large round eye-spot of deep slate blue ringed in cream. Its legs, its feathery antennae and its big round glossy eyes are deep slate blue.
- **Office Guard**: His uniform jacket, trousers and round helmet are slate blue, his shoulder flashes, belt and boots pale grey, with nothing written on them. His face is pale. The pole of his catch net is pale grey and its mesh grey-green.
- **Kennel Dog**: Its short smooth coat is pale bone white with slate-grey patches on its back and over one ear. Its eyes are small and pale. Its collar is sage green with a plain round silver tag.
- **Fence Walker**: Its four stilt legs and its hunched body are a wet slate teal, the torn chain-link mesh draped over it a pale cream-grey, and its round flat face-plate a pale cyan with two small dark teal eye dots and no mouth.
- **Nan**: Her wing-backed armchair is faded teal velvet. Her cardigan is a soft lavender grey over a sage-green dress, her stockings thick and cream, her slippers small and grey. Her hair is white, in a neat bun. Her eyes are pale, flat and unblinking behind round spectacles.
