# On Air: the kept gloss, framed as his video

Stage T6 (style) of `beast` (*Everybody Back In*), round 2, draft-2, 2026-12-10. One treatment, painted. The owner sent
the style back on four things: the screen is a video and the Beast is its host (LN18), End turn is a play button with
like-and-subscribe jokes (LN17), the run is a branching map of the Site drawn in-universe (LN21, LN22, LN23), and the old
things are afraid of him (LN19). He did not fault the look itself. So this draft keeps the kept style, `gloss`, whole,
and redraws what his words change: the frame round every screen, the two controls a player touches most, the run page,
and the fear.

Paths are from the graphics lane's root. The pictures are in `art-runs/yard-beast/style/draft-2/`; this file is also the
treatment's packet, in the one format (`yard/tools/art/packets.ts`): its blocks and colour lines are at the end.

## On one page

- **The look is the kept one.** A flat cartoon with one bottle-green ink line, laid like gloss paint under tube light.
  The Site is bright, cold and washable. The Beast is the one hot thing in it: plum fur, a teal boilersuit, and a hot
  magenta pink that is his alone. Every block of the style is carried word for word.
- **The screen is his video, watched.** A light title bar holds the run's numbers and the video's dress: *214
  watching* (the staff in the shelters), *1* like (Ruth), and *12 subscribed* (what is in his cells). Under it, the
  Route bar is a progress bar in three parts for the acts, filled in his chalk. What anyone says is shown as the video's
  captions. The video site has no name and copies no real site's mark, layout or colour.
- **End turn is a play triangle in his pink chalk on a slate-blue steel plate, and it says End turn.** Energy is
  sticks of his chalk standing in a tin, with the count on the tin.
- **The run is the floor's plan, off the guard post's wall.** Slate-blue print on pale paper, rooms and corridors that
  branch and join, the guards' grease pencil marking every room's kind, a key in plain words on an index card beside it,
  the boss's page pinned by the stair, and his chalk: the way walked, the way he means to take, a ring where he is,
  and an arrow up beside each hard room he left behind.
- **The old things dread him, on the fight screens.** The Counting Man counts with its forehead on its arm and peeks
  at him, sweating. The Thing from the Bottom, a heap of grey hide and far too many eyes, hides behind the last guard.
  Their lines are captions over the fight.
- **Measured.** The art check passes on all 46 finals and on all 12 composed screens; red plus orange is 0.0% of the
  cast, the lead hue is cyan, and every figure keeps its outline.

## 1. The style paragraph

One ink line, deep bottle green, the same weight round every shape of every figure. No black: the darkest tone is a deep
green or a deep night blue. Colour is flat, with one soft step of shade. Light falls from straight above, flat, bright
and cool. Shapes are chunky, silhouettes are big, faces are big. The Site's colours are its ground's own: pool-tile cyan,
institutional green gloss, cream paint and tile, slate-blue steel, blue-grey concrete, night blue. Hazard yellow is the
Site's, small. The Beast's pink is on his things only: his chalk, his tallies, his cage tags, his route, and now his
controls (End turn, the energy, the Route bar). The old things are pale (bone cream, grey hide), so the horror is what
stands in plain light and the comedy is the one hot thing walking up to it.

This is `gloss`'s paragraph with one change: his pink now also marks the controls he works, because the video is his.

## Belongs to one work, and how each is held

From the research's list (`docs/yard/beast/research/belongs/`). A kind of look is anyone's; these are not.

| Near | Row | Held off by |
|---|---|---|
| The real man's face, clothes and channel look | `format-2`, `format-17` | The Beast has no human face, skin, hair or beard, and no mark on his clothes; his number is scrubbed out. The cover is his own portrait in his cell with a late day on the wall, which is the row's own "instead" |
| His recurring cast | `format-18` | Nobody films him but himself; no crew is drawn |
| The platform's name | `format-19` | The video site has no name anywhere on a screen |
| The platform's logo | `format-20` | The play triangle is pink chalk on a slate-blue steel plate with rivets; never a red rounded box with a white triangle. On the cover it sits on the same plate |
| The platform's award plaques | `format-21` | The trophies are a cup, a ring of keys and a cap; no plaque of a platform's shape |
| The platform's player and channel page | `format-22` | No red bar and no scrubber: the Route bar is three steel parts filled in pink chalk, with a chalk ring drawn on it, and it sits in the title bar, not under a player. No subscribe button, no dislike thumb, no views-and-age line under a title. The thumbs-up, the bell and the view count are small grey dress in the title bar, which LN24 names as anyone's and LN25 lets joke |
| Content Warning's camera viewfinder | `look-4` | A video watched, never a camera's view: no recording dot, battery, corner marks or readouts on any screen |
| Five Nights at Freddy's feeds, desk and mascots | `look-9`, `comedy-7` | No grid of feeds; the monitors in the Offices are single screens on a wall, each showing him |
| Lobotomy Corporation's cut-away facility | `look-16` | The plan is one floor on pale paper, seen from above, light on light; no rooms cut away on black, no neon frames, no hazard panels |
| SCP – Containment Breach's S-Nav map | `genre-16` | The plan is a sheet of paper on a wall, read whole, marked by hand; not a handheld screen of square rooms with flashing rings |
| Monsters, Inc.'s Sulley | `comedy-29` | No horns, no nose, no spots, no tail; a mop with no neck, in a boilersuit; plum and teal |
| Squid Game's guards | `format-27` | Guards in slate-blue uniform with nets; no masks, no numbered tracksuits, no pink on anyone but him |
| The wiki's figures (096, 682, 106) | story section 10 | The Counting Man is huge, heavy and humped, its hands never over its face. The Thing from the Bottom is a low heap with no jaws, scales, claws or lizard shape. The Porter is small, neat and uniformed |
| Slay the Spire's map | `comedy-41` | The plan keeps the reference's affordances (every kind seen ahead, branching paths) but is the Site's own drawing: corridors and rooms, a title block, the guards' marks, his chalk. No floating icons, no tower, no parchment |

`belongs.py check` and `entries.py check` (`yard/tools/research/`) exit 0 on this file, the jobs, the provenance files
and every compose script.

## 2. The frame: his video, watched (LN18, LN24, LN25)

Built first as the owner gave it (LN18, an example, loose): the screen looks like a video, and the Beast is its host.
The dated comments are on `title_bar` and `end_turn` in `compose/frame.py`.

| Part | What it is | Why |
|---|---|---|
| The title bar | Health, prize money, trophies; the act and place as the video's chapter (*Act 1 · The Deep Cells*); a chalk arrow and the count of hard fights loose ahead; the dress; the deck, the plan, the menu | The story's Top bar mark: "the video's own bar, the game's own design" |
| The Route bar | The title bar's second line: *Route*, then three steel parts named for the acts. His part of the night is a stroke of pink chalk; where he is, a chalk ring drawn on it | The story: no clock, no scrubber, fires nothing, moves when a room is entered |
| The dress | An eye and *214 watching*, a thumbs-up and *1*, a bell and *12 subscribed*, small and grey | LN25's jokes, each true in the story: the two hundred staff watch from the shelters; Ruth is his one viewer; what he has caged is "subscribed". None is a resource or a control; the 214 never moves with danger |
| Captions | What is said, as the video's captions: the speaker in small capitals, then the line, cream on the ink's green, under the bars | The host talks to camera and every exchange is spoken; captions are anyone's |
| The cover | The title screen as his video's cover: his tally wall, the camera on its bracket, the Beast waving, *EVERYBODY BACK IN*, the play triangle that says *New run*, and *214 watching · 1 like · day 99* | The story's title mark: "his video's cover" |
| The video inside the video | In the Offices every monitor and the shelter door's screen shows him waving, drawn in code at thumbnail size | Story 5.2: "every monitor shows his video" |

The frame never sits on an intent, a number or a card. The captions sit under the bars and over the ceiling, where no
figure stands.

## 3. The controls a player touches most (LN17, L61)

- **End turn** is a slate-blue steel plate with four rivets, a play triangle in his pink chalk (with the chalk's grain),
  and *End turn* stencilled in cream. It is the play button the owner asked for, it says what it does, and it is drawn in
  this game's own character: his chalk on the Site's steel. It is a plate, not a red box, and the triangle is alone.
- **Energy** is three fat sticks of his chalk standing in a slate tin, with *3/3* on the tin. A spent stick is a grey
  stub. The mechanic (T3) decides what energy is; this is how it looks in this style, and it reads without the number.
- **Rarity** is the kept style's punched tag on each card, with one, two or three holes; a rare card's tag is his pink.

## 4. The run: the floor's plan (LN21, LN22, LN23, B5.27)

`compose/plan.py` draws it; `compose/screens.py` hangs it.

- **What it is.** The Site's own drawing of the floor, seen from above: slate-blue print on pale paper, held to the
  guard post's wall by four drawing pins. A title block in the corner (*THE DEEP CELLS · LOWER FLOOR · PLAN · SHEET 1 OF
  3*), row numbers 0 to 12 down the margin (the bible's days) and columns A to G across the top.
- **Corridors that branch and join.** Corridors are the circulation tinted pale blue, as a plan tints it. Each room has
  a door of its own for each corridor (left, straight, right), so two corridors meet only inside a room, never in a
  hall: what the drawing connects is what the graph connects. Every route crosses the cold open (row 1), the *DAY ROOM*
  (row 6), the last *GUARD POST* (row 10), the Rest row (11) and the stair (12); the wide rooms are printed with their
  names.
- **Every room's kind, seen ahead.** The guards' grease pencil in each room: a cross (Fight), a cross ringed in red
  (Hard fight, their Keter mark), a question mark (Unknown), a crate (Stores), two bunks (Rest), the tray lift's hatch
  (Shop), the stair (Boss). The key is an index card taped beside the plan, each mark with its plain word. The boss's
  page from the book is pinned by the stair: a photograph clipped to it and its rule, *Do not hide from it.*
- **His chalk.** The way he has walked is a solid pink line along the corridors; the way he means to take is dashed (the
  player's own plotting); every room he cleared has one tally on its door; a pink ring marks the room he is in; the two
  rooms he can enter next carry a lemon highlighter's wash; each hard room he left behind has a chalk arrow up beside it,
  and the title bar counts them (*↑2*).
- **The Beast beside it,** holding his camera on himself with a thumbs-up: he is filming himself planning.
- **The shape** is one sample run of story 6.3's: no Hard fight, Rest or Shop on rows 2 and 3; four hard rooms, more than
  one way can reach. A1 sets the numbers; the drawing takes any graph whose corridors run to a room's own column or a
  neighbour's.

## 5. Who is afraid of him (LN19)

The rule is the story's: the old thing tries its worst, he answers as a host would, and the fear shows. In pictures:

- **The Counting Man** (Act 1's boss) idles as it counts, forehead on its raised arm, and peeks over the arm at him,
  sweating. It turns to grab in its attack (the contact frame), throws its hands up palm-out when hit (never over its
  face), and sits in its cage with its face to the corner. On the Deep Cells fight its line is the caption: *No. You're
  meant to hide.*
- **The Thing from the Bottom** cringes back with its stubby arms up and every eye on him, sweating. It lashes out with
  every eye shut (a frightened thing still bites), is squashed flat when hit, and bulges between the bars of a cage far
  too small. On the Offices fight it hides behind the last guard: *Don't let him near me.*
- **Act 1's close** (`panel.act1_close`, composed in `scenes/`): the Counting Man caged and peeking, his camera on the
  cage, the Beast chalking the door, Ruth with the book, and the Thing jammed in the stairwell door with every eye on
  him. The captions: *Not him. Please, not him.* / *Wait! You haven't heard the prize!*
- **In motion,** `cower` is a code move for an old thing: a small squash and slide away from him when he plays a card.

Their dread is in the eyes, the sweat and the body. A fight still reads them as dangerous: each carries an intent and a
number.

## 6. The places

Every ground is drawn in code (`compose/grounds.py`). Three are the kept style's, drawn by its own functions; two are new.

| Place | Plate | Ground and light |
|---|---|---|
| Act 1, the Deep Cells | `bg.cells.hall` (kept) | Cream frieze, green gloss, pool-tile dado, slate-blue cell doors, blue-grey concrete; one tube dead |
| Act 2, the Offices | `bg.offices.monitors` (new) | The kept Offices with every monitor on him, and the shelter door's small screen beside it |
| Act 3, the Yard | `bg.yard.gate` (kept) | Night blue going blue-violet at the hill's edge, the gatehouse in the Site's green, two floodlights, his cages by the fence, the gate in hazard stripes |
| Home, his block | `bg.block.home` (kept) | Ninety-nine chalk tallies, the camera on its bracket, his door with no lock, Cell One in faded lilac with a shadow far too big |
| The guard post | `bg.cells.post` (new) | The Deep Cells' paint: a cream frieze, green gloss, a pool-tile dado, the blue-grey floor; the plan hangs on it |

None drifts to orange on black: the darkest tone is the deep green of an open door, and the cast reads red plus orange
0.0%.

## 7. The cast, by silhouette

| Figure | Key | Silhouette | Pictures, this round | Carried from `gloss` |
|---|---|---|---|---|
| The Beast | `player` | a round mop of fur with no neck, long arms to the knees, a boilersuit far too small | idle (a host's hello: one hand waving, the other presenting the foe), host (his camera in his fist, turned on himself, a thumbs-up) | attack (the contact frame), hit, defeat, the model sheet |
| The Porter | `villain` | small, upright, a long coat and a peaked cap | | idle, holding a door; the model sheet |
| The Counting Man | `boss_1` | a great humped back, a small low head, long heavy arms | idle, attack, hit, defeat (caged) | |
| The Thing from the Bottom | `runner` | a low wide heap, far too many eyes, two stubby arms | idle, attack, hit, defeat (caged) | |
| A hall moth (Act 1) | `hall_moth` | wide wings, a fat body, fern antennae | | idle, attack, hit, defeat |
| An office guard (Act 2) | `office_guard` | a helmet and a long net | | idle, attack, hit |
| A kennel dog, a fence walker (Act 3) | `kennel_dog`, `fence_walker` | a dog on its hind legs; four stilts and a face-plate | | idle, attack, hit each |
| Nan | `trader` | a tiny woman in a wing chair | | seated |

**One face, one person.** Both new Beast pictures were painted from his model sheet, passed by path, and match it: the
same mop, eyes, square grin, chalk stick, scrubbed patch and pink fingertips. The Porter's two appearances (his idle and
the intro's third picture) were painted from his sheet. The old things' other poses were painted from their own idles.

## 8. Painted, drawn in code, built

- **Painted** (`yard/tools/art/codex_image.py batch`, no other route; `compose/jobs.py` writes the jobs from this file's
  blocks): 15 pictures. The Beast's idle and host; the Counting Man's four; the Thing from the Bottom's four; three cards
  (*On Camera* in the Deep Cells, *Shut the Door* in the Offices, *Back to Cells* in the Yard); the intro's third
  picture (the camera coming off its bracket in his hand) and Act 1's closing cutscene.
- **Carried** from `art-runs/yard-beast/final/gloss/` byte for byte: 26 finals (the Beast's attack, hit and defeat; the
  Porter; the moth, guard, dog and fence walker; Nan; four cards; three trophies; the intro's first picture).
- **Drawn in code** (`compose/frame.py`, `plan.py`, `grounds.py`): every ground, the frame and its dress, End turn, the
  energy, captions, the plan and its marks, the key card, the boss's page, the cover's title, and the kept style's card,
  plate, intent and chips (imported from `gloss/compose/kit.py`, not copied).
- **Built**: nothing. LN16 asks why: the story puts most of the Beast in his face and now in his talking to camera; a
  flat line carries a grin, a wince, a wave and a thumbs-up at any size, and a face of cubes does not. The comedy is a
  cartoon monster hosting; the horror is pale things in an ordinary building in plain light.

## 9. The pose plan

`art-runs/yard-beast/style/draft-2/poses.json`, in the art check's shape (it parses with `parsePosePlan`).

| Beat | How |
|---|---|
| idle | painted. For an old thing, its idle is its fear |
| attack | painted as the contact frame; the wind-up is the idle leaned back in code |
| hit | painted, held, with a shove away from the blow in code |
| recover | code: ease from the hit back to the idle |
| defeat | painted: a foe in its cage with his pink tag; the Beast sat on the floor sulking, for the loss |
| contact | a boss adds one (the Counting Man's attack is it) |
| cower | code: an old thing squashes and slides away when he plays a card |
| host | the Beast's own, painted: his camera on himself; used on the run, at home and in scenes, never in a fight |

## 10. The composed screens

`compose/screens.py`, at 2560 x 1440 and 1024 x 768 (the size grid's largest and smallest), in `screens/` with figure
masks in `screens/masks/`. Figures stand where the kept style's screens stand them: one scale for the whole cast, feet
on one floor line, the hero at a fifth of the width, foes from half way.

| Screen | What it shows |
|---|---|
| `1-the-Deep-Cells-fight` | The Beast waving to camera; the Counting Man peeking over its arm (a blow of 14, frightened 2); a hall moth in its cage; *No. You're meant to hide.* |
| `2-the-Offices-fight` | The Beast slamming a cage door; the last guard with his net (a net of 2); the Thing from the Bottom hiding behind him (frightened 4); every monitor on him; *Don't let him near me.* |
| `3-the-Yard-fight` | The Beast hit; a fence walker (a blow of 9); a kennel dog; the Porter at the gate (opens one door); his line on the speakers: *Please go back to your cells, and don't forget to subscribe.* |
| `4-the-run` | Act 1's plan on the guard post's wall, the key, the boss's page, the Beast filming himself |
| `5-the-home` | His block; the Beast with his camera; Nan in her chair before Cell One; her three things on cards, and *Leave them*; *I've kept these for sixty years. Take one.* |
| `6-the-cover` | The title as his video's cover |

Each fight has a hand of five with all three rarities, the chalk energy, End turn, the piles, intents as a symbol and a
number, and statuses as chips. `scenes/7-Act-1-close` is the cutscene in the frame, kept out of `screens/` because a
painted panel full frame is not a game screen with figures standing (its figure band reads 26%); its panel is measured
in `final/`.

## 11. Measures beside the references

`pnpm yard art check <folder> --game beast`, against `docs/yard/beast/style/references.json` (the research's 41).
Outputs: `measure/check.final.txt`, `measure/check.screens.txt`.

| Line | Reading | Held to |
|---|---|---|
| Red plus orange, the cast (28 figures) | 0.0% | at most the references' 12.5% |
| Dominant hue, the cast | cyan 10.5%, then magenta 5.9%, emerald 4.9%, yellow 3.9% | printed |
| Near-black, the cast | 8.7% | printed; the references hold 40.3% |
| Chroma, the cast | 16.0 | inside 8.7 to 26.5 |
| Strong colour, the cast | 31.5% | at least 27.2%, the kept style's floor |
| The busiest plate's figure band | 3.8% (`bg.block.home`) | at most 6.6% |
| Consistency | 28 figures, 0 faults | |
| Hues a screen holds | 4.30 (the run, 1024) to 5.34 (the Deep Cells, 2560) | at least 3.83 |
| A fight's figure band, 2560 wide | 9.6% to 10.1% | at most 10.7% |
| A fight's figure band, 1024 wide | 8.8% to 10.7% | at most 12.1% |
| The run, the home and the cover, figure band | 8.9% to 9.6% at 2560, 7.2% to 10.4% at 1024 | the same lines |
| The weakest figure's outline | median 17.7, 6.0% of its edge under 10 (the fence walker in the Yard, 1024) | at least 17.7, at most 12.9% under |

**This round's 15 paintings on their own** (a scratch copy, read the same way): red plus orange 0.0%, lead hue magenta
7.1%, chroma 12.6, strong colour 20.4%: under the 27.2% floor. The two old things are pale by design (LN11: the Site
plays it straight); with the cast they pass.

**Faults found while making it, and fixed** (my own draft's): the plan's first corridors all met on one hall between
rows, so the drawing joined rooms the graph does not (each room now has a door per corridor); the Route bar along the
bottom lifted the hand into the figure band (11.3% to 12.7%; it is now the title bar's second line, as the story's Top
bar mark has it); the Offices with two guards and the Thing read 12.7% (one guard now); the run held 3.04 hues on a
green wall (a cream frieze, a lemon wash on the rooms in reach, tinted corridors with no wall lines); the Beast at home
stood on his dark doorway and lost 35% of his edge (he stands on the wall now).

## 12. What the treatment costs, and what the image tool did badly

- **This round.** 15 sessions of the image tool in two batches, three at once, each 46 to 89 s; 15 kept, none set
  aside. Both batches waited on the shared lock behind another seat's batch. No usage limit was met.
- **At the full count** (an estimate from the story's lists; `pnpm art:plan --game beast` counts it once the pool
  exists): about 16 kinds in four poses (64), 9 hard fights in four (36), 3 bosses with a contact frame (15), 8 old
  things of one scene (8), the people and sheets (17), about 70 cards, about 25 trophies, 17 story pictures and about
  15 Unknown rooms: near 270 pictures, of which 26 exist. At about a minute a session and three at once, about 80
  minutes of the tool before redos and waits. Every ground, the frame, the plan and the controls cost nothing from it.
- **What it did badly.** It gives a colour the prompt does not name from its neighbours: the clerks on *Shut the Door*
  came back with plum hair (the Beast's family), and the Thing's sweat came back cyan. Asked for the Beast to look
  straight out at the viewer, it turned his eyes aside. Asked for only a huge hand in the front of the intro's third
  picture, it drew his head and shoulder too (kept: his face is the point of the shot). Asked for the caged Counting Man
  facing the corner in the closing scene, it has it peek at him. The Yard card is busy with rain and a crowd. Its
  provenance files hold absolute paths (ask `T6-sidecar-paths`); this draft's are rewritten to the lane and `~`.
- **The tool's lock follows TMPDIR.** A seat that keeps the tool's session folders in its own scratch holds a lock of
  its own unless it sets `YARD_IMAGE_LOCK` (ask `T6-image-lock`). This draft set it to the shared lock.

## 13. Carried, dropped, and why

- **Carried, because the owner did not fault them:** the whole look (the core block, the closings, the palette, the
  ink, the Beast with no horns or nose, the pink that is his alone), every kept figure and card, the three trophies, the
  intro's first picture, the cage as the defeat pose, the punched rarity tag, the plate, intents and chips, the three
  kept grounds, the references and the art check's lines.
- **Dropped, because his words change them:** the run's fire plan (a row of doors) for the floor's plan; the plain
  *End turn* button for the play triangle; the disc of energy for the chalk tin; the top bar's chalked door boxes for
  the Route bar; home's four service buttons (story 6.4: services are rooms on the plan; home is a scene) for Nan's
  three things; the Beast's idle (ready) for a host's hello.
- **New:** the host picture, the two old things and their fear, three cards, two story pictures, the frame and its
  dress, captions, the monitors, the guard post wall, the cover.

## 14. Decided here, and how to overrule

1. **The kept look, unchanged, as the base.** Other choice: a new look. Evidence: the owner faulted the frame, the
   map and the fear, not the look; the brief carries what he did not name. To overrule: take another draft's look.
2. **The Route bar is the title bar's second line, not a bar along the bottom.** Other choice: a player's bar at the
   bottom. Evidence: the story's Top bar mark puts it there, and at the bottom it lifted the hand into the figure band
   (11.3% to 12.7%). To overrule: `route_bar` in `compose/frame.py`, then move the hand down.
3. **End turn and energy are his pink chalk.** Other choice: the Site's teal. Evidence: L61 asks for the game's own
   character, and the video is his. To overrule: `end_turn` and `energy` in `compose/frame.py`.
4. **The dress jokes: 214 watching, 1 like, N subscribed (what is in his cells).** Other choice: plain counts. LN25
   allows it; each number is true in the story. To overrule: `title_bar`'s `items`.
5. **What is said is shown as captions, under the bars.** Other choice: speech bubbles. Evidence: captions are a
   video's own, and under the bars they cover no intent. To overrule: `caption` and `say`.
6. **A room has one door for each corridor.** Other choice: shared halls, which read as joining rooms the graph does
   not. To overrule: `door_x` in `compose/plan.py`.
7. **The rooms in reach get a lemon highlighter's wash.** Other choice: a pink outline. Evidence: it adds the yellow
   the run screen lacked (3.04 hues on its own) and says "you can go here" without a word. To overrule: `HIGHLIGHT`.
8. **The old things are pale.** Other choice: a saturated hide. Evidence: LN11 and the kept style's bet; the whole
   cast passes the strong-colour floor. Cost: a batch of old things alone does not (20.4%). To overrule: their colour
   lines below, then their eight pictures.
9. **The Offices fight has one guard, not two.** Evidence: two guards and the Thing read 12.7% against 10.7%. To
   overrule: `fight_offices`.
10. **The cutscene composes to `scenes/`, not `screens/`.** Evidence: a full-frame panel reads 26% in the band, a line
    made for game screens. To overrule: move `close` into `SCREENS`.
11. **Card names are stand-ins** (*On Camera*, *Shut the Door*, *Back to Cells*), named for his lines; A3 names cards.

## 15. How to make it again

From `art-runs/yard-beast/style/draft-2/compose/`:

```
python3 jobs.py        # the jobs, from this file's blocks; then, from the lane's yard/ folder, one batch at a time:
                       #   YARD_IMAGE_LOCK=<the shared lock> python3 tools/art/codex_image.py batch ../art-runs/yard-beast/style/draft-2/jobs/stage1.json -j 3
                       #   (then stage2.json)
python3 finals.py      # matte (codex_image.py matte), size, carry the kept finals, draw the plates, write the manifest
python3 screens.py     # the six screens at both sizes with masks, and the cutscene in ../scenes/
```

Then `pnpm yard art check ../art-runs/yard-beast/style/draft-2/final --game beast` and the same on `screens`.

## The blocks the catalog reads

### Core block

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

- **The Beast**: His fur is deep plum violet with paler mauve tips, drawn as a few heavy locks. His eyes are white with dark green pupils, and his teeth are big, flat, square and white. His palms and the soles of his feet are pale lilac-grey. His boilersuit is the Site's own issue, a deep sea-green teal, with a plain rectangular patch on the chest scrubbed over in hot magenta pink chalk where a number was. A fat stick of hot magenta pink chalk (a cool bluish pink, never red, never coral) is tucked into the fur at the side of his head, and the fingertips of his right hand are dusted with the same pink. The pink is his alone.
- **The Counting Man**: Its hairless hide is a pale bone cream with a cool grey shade, a little greyer on its huge hands and over the tops of its shoulders. Its small round eyes are white with tiny slate-blue pupils, and the inside of its small mouth is pale mauve-grey. Nothing on it is pink.
- **The Thing from the Bottom**: Its hide is a heavy grey with a faint cool sage-green cast, in thick loose folds, paler grey-green underneath. Its many eyes are white with small deep-green pupils, each in a heavy lid of the same grey hide. Nothing on it is pink.
