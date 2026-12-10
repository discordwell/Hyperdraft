# Everybody Back In, style draft-1: Tiled

Stage T6 (style), round 1, draft-1, written 2026-12-10. Direction A of `docs/yard/beast/research/look.md` (studio
cyan), taken by this seat as the first of the research's five: no late note assigns the seats, so seat 1 took the
first. The places are the story's own (`docs/yard/beast/story/synthesis.md` 5.2 and 12). Everything is under
`art-runs/yard-beast/style/draft-1/`.

The treatment is **painted**, through `yard/tools/art/codex_image.py` alone, with the grounds, plan, icons, frames,
tokens and chips drawn in code. The scripts are in `art-runs/yard-beast/style/draft-1/scripts/`.

## 1. The look in one paragraph

The Site is a tiled building: walls, floors, doors and cabinets are washable surfaces in pool-tile cyan, aqua-green,
mint and cream, the kind of tile a place puts up where it hoses the floor down. That one surface is the joke and the
horror at once. Under the Beast's eye it is a swimming-pool studio; under anybody else's it is a morgue. Every
picture is flat gouache: crisp chunky shapes, one flat fill a colour with one shade step and one small highlight, a
faint dry-brush grain, and one thick, even keyline in deep green-teal round every figure and thing. The light is the
tube light of an institution: flat and even, shadows small and straight underneath. So nothing hides in shadow:
the horror is what stands in plain light, and the dread is in close shots of things seen clearly. There is no black:
the darkest dark is the deep green of the bottom floor at night. The cast is cool and pale (cream fur, aqua and
grey-teal cloth) so each figure keeps its keyline on any ground. Two colours belong to two people only. The Beast's is
a cool lemon, on his chalk, his tags, his marks and his rare cards, never on a ground. The Porter's is a deep violet,
his coat and cap. The one red on any screen is the lamp over a worse door.

## 2. Painted, not built (LN16)

Painted. This game is not made of blocks: it is a facility and a grin. Its comedy lives in faces: the Beast's grin
splitting his fur, the Porter's polite little smile at a door, Ruth's flat look over her binder, a guard's blank face
behind a visor. Cubes give a toy's face, and a toy in a horror place reads as a toy, not as a joke against horror.
Flat gouache keeps faces readable at fight size and keeps the place clean enough that the thing in it is the only
wrong shape. The image plan is spent on the cast, cards, keepsakes and story pictures; every ground is drawn in code
(section 7), so the plan buys no place picture.

## 3. Places: ground, dark, light

Each place takes its colour from the story's ground, sky, water, fog and stone (story 5.2, 12). Hues are the art
check's bands, read on the code-drawn plates by `scripts/bands.py` (measure.py's own functions).

| Place | Ground | Its dark | Its light | Air, water, stone | Measured on its plate |
|---|---|---|---|---|---|
| Act 1, *The Deep Cells* | institutional green glazed tile `#488e76`, cream tile dimmed green, cell doors in aqua | deep green `#124638`, never black | pale green-white floor strips `#d6ffe2`; white tubes, one stuttering | concrete underfoot | emerald 34%, cyan 13%; near-black 0%; band edges 3.6% |
| Act 2, *The Offices* | cream walls, pale cyan-grey partitions and cabinets, grey-blue carpet `#7892ac`, paper | none: every tube on | flat, shadowless, the brightest act | pale smoke where the burn team has been | chroma 11.8; cyan 6.5%; near-black 0%; band edges 4.9% |
| Act 3, *The Yard* | wet concrete `#3a5e7c` with floodlight pools in it; a barrier wall; the gate in white and deep-blue stripes | the night sky's deep blue `#1a3468`, L* above 20 | white floodlights on poles, rain only inside their beams; the town's lights far down the hill | rain; chain-link mesh, kept above where figures stand | azure 87% (the sky and wet concrete); band edges 3.1% |
| Home, his own block | the same green tile, cells in a row with his chalk on each door, Nan's Cell One at the end | none | tube light | | emerald 33%, cyan 18%; band edges 5.1% |
| The run between fights | the floor's fire plan on cream paper on the tiled wall by the stair | | | | emerald 21%; band edges 4.9% |

Act 1 is green and Act 3 is blue because the story says so; the cyan the treatment is led by is the Site's own tile
and the cast's cloth, and it carries across all three floors (doors, cabinets, the shine on wet concrete).

## 4. The cast, by silhouette

| Figure | File | Silhouette and inks |
|---|---|---|
| The Beast (`player`) | `char.player.{idle,attack,hit}`, `sheet.player` | the widest shape on any screen: a round mop of cream-white shaggy fur with no neck, two small dot eyes, a grin of flat square teeth from side to side; long arms to the knees, huge four-fingered hands; a pale aqua boilersuit far too small (sleeves at the elbow, legs at mid-shin, fur bursting at every cuff); a plain patch over his number, painted out in deep teal; a lemon chalk stick in the fur at the side of his head |
| The Porter (`villain`) | `char.villain.idle` | the smallest grown figure: thin, very upright, a head shorter than an adult; a long deep violet porter's coat with two rows of silver buttons, stiff collar, white cuffs; a violet peaked cap; bare old hands; a polite closed-mouth smile at the door beside him, never at the viewer; one palm up, "after you" |
| Ruth (`keeper`), the bystander | `person.keeper` | slight, round-faced, freckled, dark hair in a low ponytail; a sea-green cardigan, grey-green trousers, a blank lanyard card; a fat cream binder hugged to her chest |
| Hall moth (Act 1) | `char.moth.{idle,attack,hit}` | a dog-sized moth: a fat lilac-grey barrel body, two wide mint-grey wings with one big teal eye-spot each, fern antennae, six thin dangling legs, glassy pale eyes |
| Office security (Act 2) | `char.security.{idle,attack,hit}` | stocky, a peaked cap and a clear face visor, a grey-teal uniform and dark teal padded vest, a capture net on a long pole |
| Fence walker (Act 3) | `char.fence_walker.{idle,attack,hit}` | four very long jointed stilts, a small hunched body like a folded umbrella draped with torn chain-link, a long neck ending in a round flat pale-cyan face-plate with two dot eyes and no mouth |

Held by eye against the story's looks (story section 10): the Porter is small, neat, smiling, uniformed and bright,
nothing rotten or dark, and no wall-walker. No figure is a tall grey thing with its hands over its face. The Beast has
no human face, build, hair or clothes that could be the real channel host's (belongs `format-2`); he is a monster in
the Site's issue, his number painted out (story 4).

## 5. The prompt blocks

Every prompt is the style block, one subject block, and one framing block; `scripts/jobs.py` holds them and prints
each stage's jobs for `codex_image.py batch`. The blocks below are the ones the kept pictures were made with.

**Style (every prompt).**

> Flat gouache illustration with crisp, simple, chunky shapes that read at a small size. Every figure and object has
> one thick, even outline in deep green-teal, the colour of deep pool water, never black. Each colour is a flat fill
> with one darker shade step and one small highlight; no soft gradients, no airbrush, no photographic texture, only a
> faint dry-brush grain. The light is flat and even, like strong overhead tube light: shadows are small and sit
> straight under things. The palette is cool and clean: pool-tile cyan, aqua-green, mint, cream, warm white and pale
> grey-green, with deep green-teal for every dark (deep blue only for a night sky). There is no black, no orange, no
> brown and no red anywhere. Nothing is written anywhere: no letters, no numbers, no logos.

**The Beast.**

> THE BEAST: a huge, shaggy, round-shouldered monster, far taller and wider than a doorway. Long cream-white shaggy
> fur in thick locks covers him. His head is one big round mop of fur with no neck; two small round deep-teal eyes
> peek out, and a very wide grin of many flat, square white teeth splits the fur from side to side. Long arms hang to
> his knees; enormous hands with four thick fingers and short blunt pale-grey claws; short thick legs and big flat
> feet. He wears a pale aqua boilersuit far too small for him: the sleeves stop at his elbows, the legs stop at
> mid-shin, the zip strains, and fur bursts out at every cuff and at the collar. On his chest is a plain rectangular
> patch painted over in solid deep teal. A fat stick of bright lemon yellow (a cool, greenish lemon, never gold) chalk
> is tucked into the fur at the side of his head. He is a monster, not a person: no human face, no human skin, no
> hairstyle, no beard.

**The Porter.**

> THE PORTER: a small, neat, very old man, a head shorter than an ordinary adult, thin and very upright. A long hall
> porter's coat in deep violet reaching below his knees, two rows of round silver buttons, a stiff high collar and
> white cuffs; a matching deep violet peaked cap with a short shiny visor. His old hands are bare, thin and
> long-fingered. Polished dark blue-grey shoes. A narrow, clean-shaven, kindly wrinkled face with pale cool-toned skin,
> white eyebrows and a small, polite, closed-mouth smile. He looks at the door beside him, never at the viewer.

**Framing.** A figure: "One full figure, whole from head to feet, nothing cut off by the frame, centred with clear
space all round, on a plain transparent background. No ground, no floor, no cast shadow, no scenery, no text," with
"Side three-quarter view, the figure facing right" for the hero and "facing left" for enemies. A pose names its
moment ("attack, the contact frame", "hit"), and a later pose takes the idle as its reference with "Keep the same
character as in the reference picture: the same face, shape, colours and clothes." A card: "A small square picture
for a playing card: one clear subject, big and simple, readable when small, a few flat shapes behind it. No border,
no frame, no text," plus its place's block. A story picture: "A wide story picture, like a single panel from a
picture book, 16 by 9. Comic staging: the people are seen from across the room, whole, small enough to show what they
are doing," plus its place's block and the cast's pictures as references.

The other subject and place blocks (Ruth, the hall moth, office security, the fence walker, the Deep Cells, the
Offices, the Yard, home) are in `scripts/jobs.py` as written.

## 6. What belongs to the games this look draws on

A kind of look is anyone's: flat gouache, a keyline, pool tile, tube light, a cool palette. What one game owns is not.
From the research (`docs/yard/beast/research/belongs/look.json`, `format.json`, `comedy.json`, `genre.json`), the rows
this treatment is nearest, and how each prompt and drawing keeps off them:

| Belongs to | What it owns | Held off by |
|---|---|---|
| Fall Guys (`look-1`, `look-2`) | jelly-bean contestants on inflatable rainbow courses | no bean figure, no inflatable; the bright colour is tile and cloth, not a course |
| Crab Game (`look-3`) | numbered tracksuits under a black countdown panel | no tracksuit, no number on anyone (the Beast's patch is painted out), no countdown |
| Content Warning (`look-4`) | a recording frame over the view | no screen has a viewfinder, corner marks or a record dot (story 9) |
| Portal (`look-17`) | white panel test chambers, a one-eyed core | the tile is glazed and coloured, never white panels; no core |
| Lobotomy Corporation (`look-16`) | a cut-away facility in neon on black, hazard-striped panels, a DAY counter | no cut-away, no black, no neon frames; the gate's stripes are white and deep blue, not hazard yellow |
| Five Nights at Freddy's (`look-9`, `look-10`, `comedy-7`) | animatronic mascots, a checkered pizzeria floor, the night clock, the camera tablet | no mascot animal, no checker, no clock, no camera feed |
| Cuphead (`look-6`) | rubber-hose cel animation, watercolour, film grain | flat gouache with straight construction, no pie-cut eyes, no grain filter |
| Slay the Spire's Merchant (`comedy-41`) | a masked blue-skinned merchant on a rug | Nan is never painted in this round; she sits in her armchair, her shadow too big |
| Vault Boy (`comedy-10`) | a smiling cartoon man in a blue jumpsuit giving a thumbs up | the Beast is a monster with no human face; his suit is aqua and too small; no pose has a thumbs up |
| Monsters, Inc. (`comedy-29`) | its monsters and cast | the Beast's fur is cream-white, never blue with spots |
| The real channel host (`format-2`, `format-17`, `format-20` to `format-22`) | his face, build, hair, clothes; his thumbnails; the platform's logo, plaques and player | no human face; no thumbnail framing; no play triangle, plaque or progress bar on anything |
| The SCP Wiki's entries (`licence-1`, `licence-2`, `licence-7`) | the first statue entry and its sculpture; the Foundation's emblem | no statue is drawn; no emblem; the Counting Man and the Porter held by eye (section 4) |

`scripts/jobs.py --check` fails on any of 36 words that pull one of these looks or a real person (among them bean,
rubber hose, 1930s, sepia, animatronic, pixel, voxel, thumbnail, tracksuit, thumbs up, yeti, scp-). It found one in my
own first draft ("thumbnail", in the card block) and the word was cut.

## 7. Drawn in code, not generated

`scripts/drawn.py` draws, in the palette's tokens only:

- **Grounds:** the Deep Cells (wall tile, cell doors open and shut with his chalk on some, tubes with one stuttering,
  the floor strip and its glow); the Offices (partitions, shelter doors shut, filing cabinets, the window strip, a
  ceiling of tubes all on, carpet, paper kept in front of the figures' feet, smoke); the Yard (two sky bands, the
  town's lights, the fence mesh on a barrier wall above the figure band, the striped gate standing open, floodlights
  with beams and rain inside them, wet concrete with the lights in it); home (his block, his chalk on each door, Cell
  One's open door and a shadow too big); the run's fire plan. Each is saved as a place picture,
  `final/bg.<act>.<place>.png`, so the art check reads its busyness.
- **The run between fights:** the floor's fire plan (story 6.1): halls from above, the stair down and the stair up,
  the doors in reach lit, each showing what is behind it through wired glass (eyes, a person, a crate), a red lamp
  over a worse door with what it pays, a shut door with his chalk mark, an empty doorway where he walked past, the far
  end of the floor faded, and his own lemon mark where he stands.
- **Item icons:** health, prize money (an envelope with a star), deck, plan, door, card, chalk, bunk, book, cup, cage.
- **Frames:** a card is a cream face with a deep-teal keyline in a frame whose colour is its rarity (steel, cyan, his
  lemon), and its rarity is also marked as chalk tallies on the frame's top right (one, two, three), so it reads
  without colour. The cost is a round aqua token on the corner.
- **Intent tokens:** a white rounded token over an enemy's head, a symbol and a number: claws (attack), a net (cage
  the hero), a shield (block), chevrons (grow).
- **Status chips:** a round-ended aqua chip under its owner, a symbol and a number, under a health bar.
- **The cage** (story 12): a frame and four thick bars dropped over what was beaten, his lemon tag on a string, his
  chalk marks above it. It is the treatment's defeat (section 10).
- **The top bar:** health, prize money, keepsakes (the relic pictures), the act and the place, a row of doors for how
  far along the floor, the deck, the plan.

The type in the screens is a stand-in, the system's DIN Condensed and DIN Alternate: a signage face, the Site's flat
voice. The skin stage picks the game's own.

## 8. Composed screens

`scripts/compose.py` builds every screen from `final/` and `drawn.py` at the size grid's largest and smallest sizes,
2560 x 1440 and 1024 x 768 (`SIZE_GRID` in `yard/harness/targets.ts`), into `screens/`, with each screen's figure
mask in `screens/masks/` (the figures over 127, for the art check's outline reading).

| Screen | Files (`screens/`) | What it shows |
|---|---|---|
| A fight in Act 1 | `fight_act1.2560x1440.png`, `fight_act1.1024x768.png` | the Deep Cells; the Beast at idle, left, with a rim of the floor strip's light; two hall moths (idle, attack) with intents claws 6 and grow 2; a third moth already caged at the right (frame, four bars, lemon tag, one chalk mark); health bars and chips under each; the hand of five, each frame marked with its rarity; energy, end turn, the piles |
| A fight in Act 2 | `fight_act2.*` | the Offices, every tube on; the Beast in his attack's contact frame; two office security (idle, hit) with intents net 2 and claws 8 |
| A fight in Act 3 | `fight_act3.*` | the Yard in the rain; the Beast hit; the fence walker striking (claws 12) and a gate guard (net 3), all rimmed with floodlight |
| The run between fights | `run.*` | the floor's fire plan: the doors in reach lit, a red lamp over a worse door with its pay, a shut door with his chalk, an empty doorway walked past, the far end faded, his lemon mark |
| Home | `home.*` | his block: his own cell open behind him with its wall of chalk, the shut doors with their marks, Ruth with the book, Cell One with Nan's armchair and her shadow too big; the three services, each costing a door |

The intents and chips are symbols with numbers, never words; the only words on a fight are the card names and rules,
the place, and END TURN. Card text at 1024 x 768 is too small to read at a 107 px card: the client sets its card
face at its own size, and these frames only show where the parts go.

## 9. The measures

Every number below is the art check's own: `pnpm yard art check <folder> --game beast` for the verdicts
(`measure/final.txt`, `measure/screens.txt`), and measure.py's and screen.py's functions, unchanged, for each picture
and screen (`measure/pictures.txt`, `measure/screens-measure.jsonl`). The references are beast's 41
(`yard/tools/art/check/references/beast.json`), read by the harness's fallback because no style is picked yet.

**The cast** (15 pictures: the sheet, every figure, Ruth).

| Measure | This treatment | The references |
|---|---|---|
| Red plus orange | 0.2% of the cast's pixels: **pass** | 12.5% (the line) |
| Dominant hue | **cyan** 24.4%; then azure 8.0%, emerald 3.3%, violet 3.2% (the Porter) | orange; cyan 1.8% |
| Near-black | 1.0% | 40.3% |
| Chroma | 18.6, inside 8.7 to 26.5 | mean 16.9 |
| Strong colour | 42.6% | 29.4% |
| Bands over the references' mean plus 5 points (advisory) | cyan 24.4% over 6.8%: the treatment's own lead | |

Vibrancy and busyness read **undecided**, as for any draft: beast has no picked style or accepted screen recorded, so
there is no floor and no line yet. The verdict on `final/` is undecided, on nothing that failed.

**The places** (the code-drawn plates, edges where figures stand, rows 430 to 880 of 1920 x 1080):
Deep Cells 3.6%, Offices 4.9%, Yard 3.1%, home 5.1%, the fire plan 4.9%. The references' figure band runs 4.2% to
21.8% (p10 to p90); the first game's accepted plates were 6.55% at most. The Offices first read 7.3% and home 6.6%;
I took the drawer handles off the cabinets, moved the paper below where figures stand and softened home's tile lines.

**The composed screens** (screen.py, the whole screen; the outline reads each figure's mask).

| Screen | Lead hue | Red + orange | Near-black | Chroma | Mean L* | Edges in the figure band | Each figure's outline: median difference, share under 10 |
|---|---|---|---|---|---|---|---|
| Act 1, 2560 | emerald | 0.0% | 0.0% | 18.6 | 51 | 17.3% | 34.8/2%, 36.0/0%, 36.9/2%, cage 33.6/5% |
| Act 1, 1024 | emerald | 0.0% | 0.0% | 18.1 | 51 | 20.8% | 22.3/7%, 21.8/6%, cage 29.2/0% |
| Act 2, 2560 | cyan | 0.0% | 0.0% | 12.9 | 72 | 14.3% | 44.7/0%, 45.4/2%, 46.6/0% |
| Act 2, 1024 | cyan | 0.0% | 0.3% | 13.2 | 70 | 16.9% | 21.2/14%, 26.0/3%, 25.7/4% |
| Act 3, 2560 | azure | 0.0% | 0.0% | 23.3 | 45 | 16.0% | 44.0/2%, 46.6/0% (the fence walker and guard touch, read as one) |
| Act 3, 1024 | azure | 0.0% | 0.1% | 22.4 | 46 | 19.0% | 33.1/5%, 35.7/1% |
| Home, 2560 | emerald | 0.0% | 0.0% | 18.3 | 74 | 8.4% | 43.5/0%, 47.1/0% |
| Home, 1024 | emerald | 0.0% | 0.1% | 17.7 | 74 | 10.8% | 33.8/0%, 39.0/12% |
| Run, 2560 | emerald | 0.1% | 0.0% | 11.2 | 82 | 5.2% | no figures |
| Run, 1024 | emerald | 0.1% | 0.1% | 11.1 | 79 | 8.2% | no figures |

No screen is led by orange or near-black; none holds more than 0.3% near-black. The outline has no line for beast
yet; beside the art check's own control (`art.outline` in `yard/harness/targets.ts`: a pass at a median of 19.9 with
7% under, a fail at 10.0 with half under), the weakest figure here is the Beast in Act 2 at 1024 x 768, 21.2 with 14%
under: cream fur on a cream wall. Two faults were found and fixed while composing. The Act 1 figures stand on a deep
green the keyline nearly matches, so a rim of the floor strip's light (2 to 3 px) goes round each figure on a dark
ground, and Act 3 takes a floodlight rim the same way. The caged moth read 14.1 with 32% under until the cage
itself was read as the figure (its frame and base, with a keyline as thick as the frame's).

The screens' figure band is busier than the plates (14% to 21%) because the figures and their health bars stand in
it; the hand sits below it.

## 10. The pose plan

Painted for every enemy and the hero: **idle**, **attack** (painted as its contact frame: the moment the hand, net,
neck or claws land) and **hit**. Everything else is code, on those three:

| Beat | How | Frames at 60 per second |
|---|---|---|
| idle | the painted idle, a slow bob of 2% of its height (a moth's wings breathe instead) | loop, 90 |
| attack | wind-up in code (lean back 4%, squash), then the painted contact frame held, then ease back | 8 + 6 held + 10 |
| hit | the painted hit, knocked back 3% of the width, a 2-frame flash of the place's light on its keyline | 4 + 12 |
| recover | code: ease from hit back to idle with a small overshoot | 12 |
| defeat | code: **caged**. The cage frame drops from above over the hit pose, four bars slide in one by one, the lemon tag swings, one chalk mark is written above it. Nothing dies (LN12 (3)) | 20 + 4 x 4 + 10 |
| the hero's defeat | code: the hit pose sinks, the fight fades to the loss picture (his cell with a lock on it) | 30 |

`poses.json` in the treatment's folder says it as the art check reads a plan: painted `idle`, `attack`, `hit`; a boss
role adds a painted `windup` (the Counting Man turning round at a hundred, the Director raising her key); the rest is
code.

## 11. One face, one person

The art check's likeness finds faces in three pictures (the Porter, Ruth, the guard) and calls every pair different
people (nearest pair the guard and the Porter, 0.275). It finds no face in the Beast, the moth or the fence walker,
so they are held by eye, on `contact/cast.png`, `contact/enemies.png` and the story pictures:

- **The Beast** is one figure in seven pictures: the sheet's three views, idle, attack, hit, the intro, and his
  hand on *Paperwork*: cream locks, the dot eyes, the square-toothed grin, the aqua suit too small, the painted-out
  patch, the lemon chalk at the side of his head. The poses were made with the sheet as their reference.
- **The Porter** is the same small man in violet with silver buttons and the same smile in his idle and in the Act 3
  picture, where he was given as the reference.
- **Ruth** keeps her low ponytail, freckles, sea-green cardigan and cream binder from her own picture into the intro.
- Each enemy's attack and hit took its idle as reference and kept its shape and inks (`contact/enemies.png`).

## 12. What it costs, and what the image tool did badly

**This draft spent** 32 image sessions: 25 pictures kept, 4 made again in cyan (`raw/rejected/`), and 3 stopped in
flight (below). Each took 35 to 60 s of wall time, three at once, so about 17 s of the image lock a picture. No usage
limit was met. Nothing else spent from the plan: every ground, the plan, the icons, frames, tokens and chips are code.

**At the full count**, from the story's kinds (section 12 of the story: about eight enemies an act, elites and bosses
among them) and the reference game's sizes: 24 enemies at three poses (72), three boss wind-ups, the hero's four,
four people besides (Nan, Gus, the Director's portrait, the Porter's extra poses), about 75 card pictures, about 30
keepsakes, and about 16 story pictures (three intro, four seams, eight ending, one loss): **about 200 pictures**, and
with a quarter made again about 250 sessions, near 75 minutes of the lock alone. No place picture is in that count.

**What the image tool did badly.**

- **Colour words drift toward blue.** "Pale blue-grey" cloth and a "deep teal-blue" keyline came back azure, and the
  first cast was led by azure (the guard 51%, Ruth 24%), next to the second game's kept print. Green-leaning words
  (sea-green, grey-teal, deep green-teal) fixed it in one round. The same words still give the Beast's suit cyan in
  one pose (idle 46% cyan) and azure in another (attack 19% azure).
- **A figure not given as a reference is redrawn.** In the Act 3 picture the fence walkers came back as jellyfish on
  stilts and the guards in another uniform; only the Porter, given as the reference, held. Every recurring figure in a
  story picture must go in as a reference.
- **Transparent figures carry a faint dark halo** under alpha 16, which `codex_image.py matte` drops cleanly.
- **Facing is loose:** the guard faces left but holds his net on the right, away from the hero.
- **A stopped batch leaves its sessions running.** I stopped my own batch to change the cast's colours; its three
  sessions in flight ran on outside the lock with no parent, beside another draft's three, and I stopped them by
  hand. Ask `T6-batch-orphans` to the harness.

## 13. What is done and what is open

**Done.** One treatment, painted: 25 pictures through `codex_image.py` (the hero's sheet and three poses, the Porter,
Ruth, three enemies at three poses, five cards, three keepsakes, the intro's first picture, the Act 3 opening);
everything else drawn in code; ten composed screens at 2560 x 1440 and 1024 x 768 with their masks; the measures of
every picture and screen beside beast's references; the pose plan (`poses.json`); the list of what belongs to the
games it draws on, held by `scripts/jobs.py --check`.

**Open.**

- The gate (`pnpm yard check --stage T6 --game beast`) fails both checks with "beast has no art run on disk": the
  manifest names no art run or kept style until the synthesis writes them. The art check on this folder reads hue
  pass, vibrancy and busyness undecided.
- Card text on the frames is unreadable at 1024 x 768; the skin stage sets the card face.
- The Act 3 picture's fence walkers and guards do not match their figures (section 12); a kept style makes it again
  with them as references.
- Nan, Gus, the Director and the Counting Man are not painted in this round; the Counting Man is to be drawn from the
  story's own description (big, stooped, face to the wall, forehead on its arm, hands off its face).
