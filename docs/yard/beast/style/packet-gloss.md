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
  its label says End turn. The game has no energy, so the tin of chalk is gone (T7): the pen sits by the disc instead,
  with its door's two settings (section 16).
- **Like and subscribe (LN17, LN25).** The dress counts who is watching (the staff in the shelters), the likes (Ruth)
  and the subscribed, which is what is in his cells. The cover says *Like & shut the door*. On the yard's speakers he
  says it himself.
- **The run is the floor's plan (LN21, LN22, LN23).** The Site's own drawing off the guard post's wall. The guards'
  grease pencil marks every room's kind, and a key says each in a plain word. His chalk is the way taken, a lemon
  highlighter is the ways open, a grey wash and a chalk bar are the ways shut, dashes are the course he plots, and his
  face is pinned where he is.
- **The old things are afraid of him (LN19).** The Counting Man peeks over its arm at him. The Thing from the Bottom
  hides behind the last guard. Their lines are captions on the fights. Each is pale, with one strong cold colour of its
  own, and its fear is in its eyes and its body, never in a mark drawn beside it. Its attack is its worst, and
  dreadful (LN28): the joke is a horror that is one, afraid of him.
- **Painted, not built (LN16).** The fear and the grin are faces, and a flat line carries a face at any size. The
  frame, the plan and every ground are drawn in code and cost nothing from the image plan.
- **Caged, not killed (LN12 (3)).** A beaten thing's `defeat` pose is the thing sat in its cage, with his pink tag
  on it. Nothing in the style shows a death.
- **Where things are.** The pictures: `art-runs/yard-beast/final/gloss/`. The style stage's composed screens:
  `art-runs/yard-beast/style/gloss/screens/`, and the Act 1 close in `style/gloss/scenes/`; the slice's, of the
  built game, in `final/gloss/screens/` and `final/gloss/scenes/`. The slice's batch: `jobs/` and `batches/t7-r1/`.
  The pose plan: `yard/games/beast/style/poses.json`. The references and the lines the art check holds:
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
  every cage he fills, his route on the plan and on the Route bar, the play triangle, and what he puts on the pen:
  the Fright he fills a thing's nerve with, his tick on a thing that runs in, and the door's setting in force.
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
| The chapter | *Act 1: The Deep Cells* in the middle, said in one run; the place alone on a narrow screen | The act and place as the video's chapter. Drawn apart, *Act 1 ·* read cold as nobody's words (T7, the fixer) |
| The dress | An eye and *214 watching*; his furry thumbs-up with chalk on its tip and *1*; a bell and *12 subscribed* | LN17's references to like and subscribe, each true in the story: the staff watch from the shelters, Ruth is his one viewer, and what he has caged is subscribed. None is a resource or a control. The watching never moves with danger: it starts at 214 and 37 more tune in for each thing he cages (T7 r5: at a fixed 214 the video never moved), and the likes start at Ruth's 1 and climb 3 for each (T7 r6: the likes never moved). On a narrow screen the words drop and the numbers stay |
| The video's own marks (T7 r6, LN26) | The timeline over the hand in chapters, one for each thing in the room, split by a gap of the ink line; his face on a faint disc in the picture's top right corner, as a video wears its maker's mark | Anyone's (LN24): chapters and a maker's corner mark are on every video, no real site's. Both are pictures with no words that take no pointer; the captions keep clear of the mark |
| The Route bar | *Route*, then three plain steel parts, one an act, filled in his chalk as far as he has got | Story 5.4: no clock, no knob, no red; it cannot be dragged and fires nothing. No names and no ticks on it: the chapter says where he is |
| The room's progress bar | In a fight, the player's foot: the picture darkens toward its foot, and along it a steel bar 10 px thick with an ink edge, played in his chalk as far as the room is caged and loaded ahead in a paler chalk as far as the pen holds | LN26: the fight reads as a video being watched, louder than a thin line, and a video's picture has its bar along a darkened foot. A plain progress bar is anyone's (LN24): no knob, no scrubber, no time, no number, no word, and it fires nothing (T7 r2; made louder in T7 r3, the fixer: round 2's 5 px line read as one more counter) |
| Captions | Who speaks in small capitals, then the line, cream on the ink's green, under the bar | A video's own, and it puts the exchange on the fight (LN19) without touching an intent, a number or a card. Under the tubes on a narrow screen |
| His camera | The Site's cream bullet camera on the stub of its bracket, set down in the room and pointed at him: on the cage he has filled, on a filing cabinet, on one of his cages by the fence. The slice sets it on the floor at his left in every fight, drawn in code (`look.camera`) | Story 5.4 and 12: he carries it all night, "in his fist or set down", and it is set down while he fights. LN26: a fight reads as his video at a glance |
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
- **The door** is the other control he touches every turn: its two settings, *Hold door* and *Shut door*, sit on the pen by the
  disc (section 16). The setting in force is his pink chalk; the other is the Site's slate on paper. When only one is
  offered it is a state, flat and plain, *Stays open* or *Will shut*, never an order a button would give.
- **No energy.** The game has none (the mechanic, 2.2), so the style stage's tin of chalk sticks is struck (T7,
  decision 6 of the architect's report): the days are his tally on the pen's door, and fewer parts by the disc keep
  the fight's words few.
- **Rarity** is the punched tag on each card, with one, two or three holes; a rare card's tag is his pink.
- **Panels stay flat** (L61): the bar, the page, the card, the plate under a figure and the key are flat paper.

## 4. The run: the floor's plan (LN21, LN22, LN23, B5.27)

`compose/plan.py` draws it; `compose/screens.py` hangs it on the guard post's wall (`bg.cells.post`).

- **What it is.** The Site's own drawing of the floor, seen from above: slate-blue print on pale paper, held to the
  wall by four drawing pins. A title block in the corner (*THE DEEP CELLS · PLAN · SHEET 1 OF 1*: a sheet an act of the
  run), row numbers 1 to 12 down the margin (the bible's days) and columns A to G across the top. The bible's row 0, his
  block's guard post, holds no room of the plan and is not printed: a printed *GUARD POST* box read as a room with no
  way to it (T7 r3), and its height goes to the corridors.
- **Corridors that branch and join.** Corridors are tinted pale blue, as a plan tints its circulation. A room has a
  door of its own for each corridor (its doors out along the right half of its top, its doors in along the left half
  of its foot; one way out into the one way in straight over it runs up the middle), and each corridor runs up out of
  its door, across the gap at a height of its own, and up into its door. Two corridors never run along each other;
  where a graph makes two cross, they cross square, so what the drawing joins is what the graph joins, and each path
  is one line (T7 r3: corridors run straight from door to door lay within a few pixels of each other in the gap
  between two rows and read as links that are not there). A room is about two fifths of its row high and nearly its column
  wide, to give the corridors and the doors their room. Every route crosses the cold open (row 1), the *DAY ROOM* (row 6), the last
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
- **The thing with a thousand eyes** (Act 1's Hard fight, *A Thousand Eyes*) stands pressed back with every eye
  squeezed shut: "If I can't see him, he isn't there." It is hit with its eyes screwed tighter and its arms round
  itself, and caged with every eye still shut. Its attack opens every eye at once.
- **Fear is in the eyes and the body.** No sweat drop, mark, symbol or line is drawn beside a figure. Each old
  thing's colour line below says so to the painter, because the packet's format reads no block for it.
- **The attack is its worst (LN28).** An old thing's attack is the one picture where it is what it has always been:
  the Counting Man risen to its full height and leaning over him to look straight down, its hands closing in from
  both sides, silent; the Thing from the Bottom reared into a wave of hide with every eye open and glaring; the
  thousand eyes bent over him like a breaking wave, its long fingers closing round him from both sides like a cage,
  every eye snapped wide open and staring at him, white, iris and pupil, under a flat frowning lid. Dread is silence
  and closeness: a roar with arms flung up read as a cartoon shout, and arms raised over him as a reach (T7's verifier
  and fixer); lids pulled down to a glare read as every eye shut, and the Counting Man's round startled eyes as the
  idle's fright (T7 r1 p1's looker-rules); then slits and a lid over each eye's top quarter read sleepy (T7 r2's
  lookers): the Counting Man's eyes are wide and fixed, white all round a pinpoint, under a brow knotted into a deep V,
  its mouth a flat slot; every one of the thousand eyes is round and wide with its lid folded back, a pinpoint pupil and
  a short angry brow over it. The sleepy pair is kept aside as `rejected/gloss/*.sleepy.png`. Its idle and its hit stay afraid
  of him, so the fight cuts between the horror and the joke. The style stage's two attacks came back afraid because
  each colour line said "it is frightened" to every pose, the attack's too; the lines now say it of every pose but
  the attack, and the first attacks are kept aside in `rejected/gloss/` as `*.afraid.png`.
- **The Counting Man's attack: dread without the face (LN165, T7 r7).** Seven repaints of its face read cross,
  afraid, blank, sleepy or a shout, so its dread is its shape and its light: risen to its full height, 1.15 of its
  idle's (`drawnScale` 0.85 in `games/beast/art/tables.ts`), leaning right over him, lit from behind so its front and
  face fall into one flat slate shade with a cool white rim along its hump, two pale points for eyes, one ink-blue hand
  raised with three fingers up, counting. The fifth repaint (the wide stare under a V) is kept aside as
  `rejected/gloss/char.boss_1.attack.stare.png`.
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
| The Deep Cells' rooms (LN165, T7 r7) | `bg.cells.<room>` | The hall's paint with one way in, and the room's own furniture on its wall, above its foot: the laundry's dryers, the boiler room's boiler and pipes, the showers' stalls, the padded cell's quilted felt, the isolation room's four blank walls, the room with no door's new fire door, the deep store's crates, the prize cupboard's shelves, the gym's wall bars, the night shift's lockers, Cell Nine's tally. A fight in a room the story names stands in it (client `art.tsx` `ROOMS`); the rest stand in the hall | The hall's |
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
| The Counting Man | `boss_1` | idle, attack, hit, defeat (caged) | this round's; the attack T7's (LN28) |
| The Thing from the Bottom | `runner` | idle, attack, hit, defeat (caged) | this round's; the attack T7's (LN28) |
| The thing with a thousand eyes (Act 1's Hard fight) | `thousand_eyes` | idle, attack, hit, defeat (caged) | T7's |
| Drain hands (a cold open of Act 1) | `drain_hands` | idle, attack, hit, defeat (caged) | T7's |
| Ruth | `keeper` | standing, the book hugged to her chest | draft-1's |
| A hall moth (Act 1) | `hall_moth` | idle, attack, hit, defeat (caged) | the first round's |
| An office guard (Act 2), and Act 1's night guard drawn as him | `office_guard` | idle, attack, hit; defeat (caged, his helmet still on) | the first round's; the defeat T7's |
| A kennel dog, a fence walker (Act 3) | `kennel_dog`, `fence_walker` | idle, attack, hit each | the first round's |
| Nan | `trader` | seated in her armchair | the first round's |

Cards: *Hundred Days*, *Enormous Tip*, *Last to Leave* (the first round's); *Do Not Hide* (painted again in the
Counting Man's colours); *Keep a Camera on It*, *Shut the Door*, *Back to Your Cells* (draft-2's); *The Prize*
(draft-1's). Story pictures: the intro's first (the first round's), second (T7's: the Porter holding his door, "After
you.") and third (draft-2's), and Act 1's close (this round's). Three trophies (the first round's).

**Still stand-ins** (T7; no picture yet, drawn by the client in the packet's inks as an organic silhouette): the
office chair, the rat swarm and the Hall Monitor. They are G1's to paint. Caged, a stand-in has no caged pose, so the
fight draws section 9's cage over it (steel top and base, four bars, his pink tag), as it draws over any figure whose
`defeat` is not painted yet. A story picture not painted yet is the hall with whoever speaks in the scene, each
painted where the style kept them (Nan in her armchair, Ruth with the book, him as the host with his camera and his
thumb up; the Director's voice on the wall's loudspeaker); the lost ending is him sat sulking, painted, behind a locked
cage drawn in code. Each is a stand-in until G1 paints it. The call is told once, as the intro's third painting (LN119:
no row's scene says it again), and the won ending stands over Act 1's close, painted, with its exchange (T7 r2).

**The thing with a thousand eyes** is a tall soft sack of chalk-white hide stood on end, with dozens of almond eyes
in emerald lids and two long thin arms. It is held off the Thing from the Bottom by its shape (tall and narrow, never
a low heap) and its colour (emerald, never cyan), and off other works by never being a floating ball of eyes on
stalks, a hooded cloak, or a face covered by hands. Draft-1's bouquet of eyes on stalks was not kept.

**The drain hands** are four long slate-teal arms swaying up out of one round iron drain, with no body and no face;
the drain is the figure's foot, so it stands on the stage's floor line. A small thing, not an old one: they are not
afraid of him.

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
  under each figure: his health as a number on its bar and his Block; a thing's nerve bar that his Fright fills, its
  class mark and its push (section 16); statuses as chips. An intent over each thing's head, a symbol and a number.
- **A card.** Its cost, its name, its picture in a two-to-one window, what it does as a glyph and a number, and its
  rarity as a hanging tag.
- **The glyphs**: a blow, a net, a door, a shield, a cage, a tally, a drop of sweat, an eye, a person, a crate, and
  the bar's; and the pen's, in section 16. The client's closed list is `GLYPHS` in
  `yard/games/beast/client/shape.tsx`.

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
- **No cage is seen arriving** (T3-pen-cage). The pen stands in the room from the fight's first turn and he builds
  its bars, so nothing drops on a thing from above: the open door drawn over a held thing shuts, and that is the cage.
  A caged figure stays where it stood, in its `defeat` pose, for the rest of the fight (the shell's `kind: "down"`).
  `T6-cage-stays`'s drop is not asked for.

## 10. Motion: the pose plan

`yard/games/beast/style/poses.json`, in the art check's shape. It is the first round's, unchanged.

- **Painted for every enemy:** idle, attack, hit, defeat. The defeat is the enemy in its cage. An old thing's idle
  and hit are its fear, and its attack its worst (LN28).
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

**The slice's figure band, taken apart** (T7 r4, LN151; `games/beast/art/screens.ts --hide`, each part hidden in
turn on the four fight screens, read as `art.screens` reads them). At 1920 the band holds 12.3% to 15.9% of edges: the
figures' own drawing 4.2 to 6.4 points (their inside reads 22% to 35% edges; the caged ones most, the bars drawn on
them), the stage's ground about 2, the plates 1.2 to 2.4, the hand's top 0.5 to 1.5, and the intents, the captions,
the pen, the cages drawn in the page and the timeline none to 0.4. At 1024 the plates are the largest part the slice
added since this style's screens were read: hidden, the band falls from 13.2% to 14.9% to 10.3% to 10.9% on three of
the four fights (from 18.5% to 13.9% in the deep cells). The figures and the ground are this style's own paint; the
plates are the fight's reading by eye (L74).

The references are the research's 41. The plates' line, the screens' lines and their widths are the first game's,
carried until the owner accepts a screen of this game. The strong-colour floor and the outline line are this style's
own, set on these pictures, so neither can fail here; they bind the batches that follow.

**T7's batch, read** (2026-12-11; `art-runs/yard-beast/batches/t7-r1/`, the twelve finals and the manifest):

| Line | The batch alone | The kept cast with it (41 figures) |
|---|---|---|
| Red plus orange | 0.0% | 0.0% |
| Dominant hue | emerald 7.6%, then azure 2.5% | cyan 9.5%, then magenta 6.5%, emerald 4.9% |
| Strong colour | 11.4%: **under the 27.4% floor** | 30.6%: over it |
| Chroma | 12.8 | 16.5 |
| Consistency | 11 figures, 0 faults | 41 figures, 0 faults |

The batch alone is under the floor because of what it paints, not how: three pale old things, a slate guard and grey
hands, with no Beast in it. The floor was set on a cast where the Beast's nine poses stand near 65% each. The kept
cast with the batch in it stays over the floor, so the floor binds the kept cast, read with each batch in it, and not
a batch alone (ask `T7-batch-floor` to the harness, for the check to read it so). Coverage fails as it did before the
batch: the content's things are `beast_*` and the pictures stand under the style stage's ids, which the client maps
(`THING_ART`); the art stage moves the rows.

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
- **T7, the slice** (2026-12-11): one batch of twelve pictures (LN28's two attacks; the drain hands and the thousand
  eyes in four poses each; the office guard caged; the intro's second picture), in three runs of the tool under the
  machine's image lock, three at once, 45 to 75 seconds each: the six that need nothing painted first
  (`jobs/t7-r1-a.json`), three painted again (`jobs/t7-r1-a2.json`), and the six poses painted from the new idles
  (`jobs/t7-r1-b.json`). Fifteen sessions; three pictures set aside in `rejected/gloss/` with why in their names
  (the Counting Man's attack still dismayed, the Thing's attack startled, the eyes' bare lids read as leaves). No usage
  limit was met. The fixer painted the Counting Man's and the thousand eyes' attacks again (`jobs/t7-r1-fix.json`, three
  sessions, 60 to 76 seconds each): the roar (`*.roar.png`), a first try that read blank (`*.blank.png`) and the
  eyes' reach (`*.reach.png`) are set aside in `rejected/gloss/`.
- **At the full count** (an estimate; `pnpm art:plan --game beast` counts it once the pool exists): about 16 kinds in
  four poses, nine hard fights in four, three bosses with a contact frame, eight old things of one scene, the people
  and sheets, about 70 cards, about 25 trophies, 17 story pictures and about 15 Unknown rooms. Near 270 pictures, of
  which 46 exist: about 80 minutes of the image tool at three at once, before the redo allowance. Every ground, the
  frame, the plan and the controls cost nothing from it.

## 16. The pen on the fight screen (T3-pen-screen, T3-pen-cage, T3-pen-push)

The mechanic's furniture as this style draws it, for T7's fight (the architect's report, unit `fight`; synthesis 2.1,
2.3, 2.4 and 2.8). All of it is drawn in code in the packet's inks. The turn reads by eye: a glyph and a number at
rest, a sentence behind a hover (L74). Two rules hold every part:

- **His pink is what he has done.** Fright he put in, his tick on a thing that runs in, the door's setting in force,
  the days, the tag on a cage. The Site's slate, steel and paper are everything else. Nothing is red.
- **Danger is hazard yellow, kept small.** A pen short of its push, a burst coming, a thing's panic: a yellow chip,
  never a yellow panel. The Site paints its caution marks this colour, so it reads as a warning without red.

| Part | Where | How it looks | At rest; behind a hover |
|---|---|---|---|
| **The pen's plate** | One plate by the play disc, since the pen is one however many stand in it (2.8) | A flat paper plate like a figure's, headed by a small drawing of the pen: a slate-blue steel frame and four thick pale silver-grey bars. Its bars over the push at the press, each a glyph and a number, as a fraction; the days as his pink tally in fives on the drawn pen's door; the pot (a crate glyph) and Hype (a megaphone glyph), shown at 0 when the deck names them; the powers down (Megaphone, the chain of Everybody Back In, Hold the Door's still bars) as small glyphs; the bursts so far as burst glyphs, once the pen counts them | Numbers and glyphs; each line's sentence |
| **Bars against the push** | On the plate | The bars' number in the Site's slate over the push's number. When the push at the press is more than the bars, the push sits on a hazard-yellow chip with the burst glyph beside it | The burst, the lock or a short pen as a glyph; what it does as a sentence |
| **The door's switch** | On the pen, by the disc | Two settings side by side, each a small cell door: *Held* is the door ajar with his chalk tick; *Shut* is the door closed with a bar of his chalk across it. The setting in force is outlined and ticked in his pink; the other is slate on paper, a control of its own. When only one is offered (the hundred days' lock, a door a thing shuts), that one is drawn plain and alone, with its reason behind a hover | *Hold door*, *Shut door* (T7's fixer: *Held* alone read cold as nobody's words); why only one |
| **The forecast** | On the things and the plate, before the press | What the press will do with the door as set (2.4: who runs, a burst, the lock, who is caught) is drawn where it lands: a tick on each thing that runs in, the plate's chip for a burst or the lock, and the *Shut* door glyph by each thing the press will cage. Changing the door's setting redraws it | Glyphs; the press's sentence on the disc |
| **The play disc** | By the pen | Section 3: his chalk triangle on the riveted steel disc, its chip *End turn*. Under it, the hits after the press: the blow glyph and all of it, then, where his Block stops some, the health glyph and what reaches his health (never *8/14*, a nerve bar's form) | *End turn*; the plan's name ("End turn: shut the door on two") |
| **A thing's nerve bar** | On its plate | A flat bar as long as its nerve, slate-edged on paper. Fright fills it from the left in his pink chalk, with the chalk's grain. Past the nerve the chalk runs on over the bar's end, and the panic number sits on a hazard-yellow chip beside it (T3-pen-push) | Fright and nerve as numbers; what panic does |
| **Its class mark and push** | On its plate, left of the bar | A small slate steel tag punched with its rattle: one notch Safe, two Euclid, four Keter. Beside it the push glyph (a flat hand pressed to two bars) and the number it will push with: its strain, its panic, less what the prize will cover | The push number; the class's word and its rattle |
| **The tick** | By its plate | His pink chalk tick when it runs in at the press with the door as set; with the crate glyph when the pot brings it in | None; who runs and why |
| **Its intent** | Over its head | A glyph and a number: a blow; *Cut the Bars* as a snapped bar; *Shut the Door* as a door slammed; *After You* as a door held open; a move lost as an empty ring; a hidden one as a question mark | Numbers; the move's name and what it does |
| **A held thing** | Where it stood, in its idle | The pen's open door drawn over it: the four pale bars in front, the slate door ajar to one side, his chalk tick "in" on the door. Its nerve bar stays, full. Its rattle (two bars with a shake mark, and the bars it takes) sits where its intent was | The rattle number; what rattling costs |
| **A caged thing** | Where it stood | Its painted `defeat` pose: it sits in its own cage with his pink tag (section 9). The cell's days are one pink tally on the cage's top, repeated on each cage of that cell, so a cell of three reads as one | None; the cell's line |
| **An open dare** | Under the pen's plate | A paper slip, pinned: the bet's glyph and number, the forfeit's, the pay's, and a pink dot for due this turn or a ring for next | Numbers; the dare's sentence |
| **A card's Loud number** | The card's cost slot | A speaker and a number in the Site's slate; a quiet card's slot is empty | The number; what Loud does |
| **Statuses** | Chips under their owner | Flat paper chips, a glyph and a number: Shaken as a wobble, Riled as a burst in hazard yellow, Counted as ink-blue tallies (the Counting Man's colour) | Numbers; the status's sentence |

**What is not drawn.** No energy and no tin. No timer. No plate, intent or number before its figure stands in place.
No figure crosses the stage: a thing that runs in stays where it stood, and the pen is drawn over it (2.8).

**What stays on the screen.** A shut door keeps its chalk; a filled cage keeps its tag and its tally (section 1, "his
colour grows"). So a fight that has shut two cells shows two cells' marks, and the last screen of a fight is the
pinkest.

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

Decided at T7, the slice (2026-12-11):

11. **An old thing's attack is its worst, painted again (LN28).** The colour lines say "frightened" of every pose but
    the attack, and each attack's words say its face outright, since a pose painted from the idle copies the idle's
    face. To overrule: put the `*.afraid.png` in `rejected/gloss/` back in `raw/gloss` and run `pnpm art:finals`. The
    fixer's: the Counting Man looms silent over him and the thousand eyes closes round him; to overrule, put the
    `*.roar.png` and `*.reach.png` back the same way.
    T7 r2: both attacks painted again, the eyes wide and glaring under angry brows (the lookers read the slits and
    half-lids as sleepy); to overrule, put the `*.sleepy.png` back the same way.
12. **The thing with a thousand eyes is a tall sack of chalk-white hide with emerald lids.** To overrule: its `look`
    in the art tables and its colour line, then its four pictures.
13. **The drain hands are four slate-teal arms out of one drain, and are not afraid of him.** To overrule: the same.
14. **The Night Guard is the office guard, with a caged pose of his own** (the architect's decision 7). To overrule:
    `THING_ART.guard` in the client's `shape.tsx`, and a night guard in the art tables.
15. **The tin of chalk is struck** (the architect's decision 6): the game has no energy. To overrule: draw the days in
    the tin in the client's `pen.tsx`.
16. **On the pen, his pink is what he has done and hazard yellow is danger, kept small** (section 16). To overrule:
    the two rules at the head of section 16, and the client's skin.
17. **The office chair, the rat swarm and the Hall Monitor stay stand-ins** (the architect's decision 8). To overrule:
    add them to the art tables and paint a batch.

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
- **The Counting Man**: Its hairless hide is a pale bone cream with a cool grey shade. Its huge hands and its forearms up to the elbows, and its feet up to the ankles, are a deep, strong ink blue (a cold cobalt blue, never purple, never black), as if it had dipped them in ink, with a clean edge where the blue stops. Its small round eyes are white with tiny ink-blue pupils, and the inside of its small mouth is pale mauve-grey. It is an old, dreadful thing that has always been the worst thing in the room. When it attacks it is at its worst, cold and dreadful, with no fear in it. In every other pose it is frightened of him: the fear shows in its eyes and in how it holds its body, never in sweat drops, marks, symbols or lines drawn beside it. Nothing on it is pink.
- **The Thing from the Bottom**: Its hide is a heavy pale grey with a faint cool sage-green cast, in thick loose folds, paler grey-green underneath. Every one of its many eyes is big and round and white, with a wide iris of bright, strong pool-tile cyan round a small deep-green pupil, each eye in a heavy lid of the same grey hide. It is an old, dreadful thing that has always been the worst thing in the room. When it attacks it is at its worst, cold and dreadful, with no fear in it. In every other pose it is frightened of him: the fear shows in its eyes and in how it holds its body, never in sweat drops, marks, symbols or lines drawn beside it. Nothing on it is pink.
- **The Thing with a Thousand Eyes**: Its hide is a pale, cool chalk white with a soft grey shade in its folds. Every one of its many eyelids is a strong, cold emerald green (a clear blue-green emerald, never lime, never yellow) with a curved row of short deep-green lashes on its edge, so that with its eyes shut it is dotted all over with green shut eyes; each eye, open, is white with a small emerald iris round a tiny deep-green pupil. Its long thin arms and fingers are the hide's chalk white. It is an old, dreadful thing that has always been the worst thing in the room. When it attacks it is at its worst, cold and dreadful, with no fear in it. In every other pose it is frightened of him: the fear shows in its eyes and in how it holds its body, never in sweat drops, marks, symbols or lines drawn beside it. Nothing on it is pink.
- **Drain Hands**: Its long arms and hands are a cold, wet grey with a strong slate-teal cast, the colour of deep drain water, smooth, with pale grey nails. The drain is a flat round rim of slate-blue iron with its round grate tipped up against it, and the dark inside the drain is a deep bottle green. Nothing on it is pink.
- **Ruth**: Her cardigan is slate blue over a pale cream staff shirt, her trousers slate grey, her flat shoes pale grey, and the lanyard round her neck holds a blank pale card. Her dark hair is a very deep night blue, tied in a low ponytail. Her skin is pale. Her fat ring binder is cream.
- **Hall Moth**: Its fur is cream white. Its wings are a pale lemon yellow (a cool, greenish lemon, never gold, never orange), each forewing with one large round eye-spot of deep slate blue ringed in cream. Its legs, its feathery antennae and its big round glossy eyes are deep slate blue.
- **Office Guard**: His uniform jacket, trousers and round helmet are slate blue, his shoulder flashes, belt and boots pale grey, with nothing written on them. His face is pale. The pole of his catch net is pale grey and its mesh grey-green.
- **Kennel Dog**: Its short smooth coat is pale bone white with slate-grey patches on its back and over one ear. Its eyes are small and pale. Its collar is sage green with a plain round silver tag.
- **Fence Walker**: Its four stilt legs and its hunched body are a wet slate teal, the torn chain-link mesh draped over it a pale cream-grey, and its round flat face-plate a pale cyan with two small dark teal eye dots and no mouth.
- **Nan**: Her wing-backed armchair is faded teal velvet. Her cardigan is a soft lavender grey over a sage-green dress, her stockings thick and cream, her slippers small and grey. Her hair is white, in a neat bun. Her eyes are pale, flat and unblinking behind round spectacles.
