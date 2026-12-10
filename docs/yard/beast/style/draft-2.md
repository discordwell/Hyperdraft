# Gloss Paint and Chalk: the Site in institutional green

Style draft-2 for *Everybody Back In* (working id `beast`), stage T6, round 1, written 2026-12-10.

**In one line.** A flat cartoon with one bottle-green ink line, on a government building painted institutional green;
the only hot colour in the Site is the Beast's magenta pink, on his chalk, his tally marks and the tags on his cages.

## On one page

- **The direction.** Research 4.3's direction B, institutional green (look.md, "Five look directions"). No late note
  gives the seats their directions; draft-1 and draft-2 take A and B in order, and the last draft takes its own.
- **Painted, not built (LN16).** The theme is not a game of blocks, and the story puts most of the Beast in his face
  ("most of what he is shows in his face", synthesis section 4). A flat cartoon line carries a grin, a wince and a
  polite closed-eyed smile at any size; a face of cubes does not. The horror half needs the place to be ordinary and
  official: flat gloss paint, cream tile, strip lights, a fire plan on the wall. Painted figures on code-drawn flat
  ground hold together because both are flat colour with one ink line.
- **The places** take their colour from the story's ground (synthesis 5.2 and 12): the Deep Cells pale green walls, a
  cream tile skirting and grey concrete in a deep green dark, lit by white strips and pale green-white emergency strips; the Offices mint, cream
  and grey-blue under every strip light on full, with smoke; the Yard night blue, wet slate concrete, white floodlight
  and rain. No place is led by red, orange or near-black.
- **The clash.** The Site plays it straight in its colours (green, cream, grey, slate, night blue). The Beast is the
  bright voice in colour too: plum fur and one hot magenta pink that nothing else in the Site wears. A thing he has
  caught carries his pink tag.
- **Cost.** 27 calls of the image tool: 26 pictures made, 25 kept (one taken again for a fault; that retake was
  blocked once by the tool's own moderation). At the full count, about 230 pictures and 3 to 6 hours of the shared tool
  (section 10). Places, interface and cages cost nothing from the image plan: they are drawn in code.
- **Measured.** Red plus orange 1.4% of the cast and 0.0% of the screens (references 12.5%). Near-black 8.5% of the
  cast, 1.3% of the screens (references 40.3%). Cast chroma 15.0 (references 8.7 to 26.5). Every screen is led by
  emerald or, in the Yard, azure; no figure loses its outline (weakest median 14.1). Section 9.
- **Where everything is.** Prompts, scripts, pictures, mattes, drawn parts, screens and measures:
  `art-runs/yard-beast/style/draft-2/`. The pose plan: section 7 and `art-runs/yard-beast/style/draft-2/poses.json`.

## 1. The style paragraph

*Everybody Back In* is a flat-colour cartoon drawn with one clean ink line of deep bottle green, the same weight
everywhere, round every shape. Colour sits in flat areas with one soft step of shade, like gloss paint under a strip
light: the light falls from straight above, flat, cool and a little sickly. There is no texture and no grain. Shapes
are simple and chunky, with big readable silhouettes and big faces. The Site is institutional green, cream tile, cool
grey, slate blue and, outdoors, night blue under white floodlight. Every dark is a deep bottle green or a deep blue,
never black. One hot magenta pink, a cool bluish pink and never red, belongs to the Beast alone: his chalk, his tally
marks, the tags on his cages, the ribbon on a prize he gives. Comic shots are seen from across the room; a thing coming
at you is seen close.

## 2. The prompt blocks

Built in `scripts/jobs.py`, which refuses any prompt holding a word of the hold list (section 3). No prompt names a
game, a studio, a person or a show. Creatures are described by silhouette, parts and colours.

- **Style block** (every figure, sheet and keepsake): "Style: a flat-colour cartoon illustration with a clean, even
  ink line of deep bottle green, the same weight everywhere, round every shape. Colour is laid in flat areas with one
  soft step of shade, like gloss paint under a strip light: the light falls from straight above, flat, cool and a
  little sickly green-white; no texture, no grain, no gradients beyond that one step. Simple, chunky shapes with big
  readable silhouettes and few details; big expressive faces. Palette: institutional greens (pale mint, sage, bottle
  green), cream, cool greys, slate blue and deep plum violet, with one hot magenta pink (a cool bluish pink, never red,
  never coral) that belongs only to the Beast's things. No orange, no brown, no red, no yellow-gold, and no black: the
  darkest tone is a deep bottle green."
- **Scene block** (cards and panels): the same line and paint, then "The place takes its colour from its walls, tile,
  concrete, sky and fog: pale institutional green gloss-paint walls, cream tile and grey-green steel indoors; night
  blue and white floodlight outdoors. The only hot colour is the Beast's magenta pink, on his chalk and his things only,
  never on the ground. ... where it is dark, the dark is a deep green or a deep blue. No text, no letters, no numbers,
  no signs with writing."
- **Frames.** A figure: "A tall picture of one full figure, from the top of its head to its feet, centred with clear
  space on every side ... Transparent background. No ground, no cast shadow, no glow ...", with the tool's
  transparency flag. A sheet: three views on a flat pale grey ground. A card: "a square picture for a playing card:
  one subject, clear, filling the middle". A panel: "a wide picture for a story panel", no speech bubbles.
- **Likeness.** Every pose of the Beast and the Porter is drawn with the figure's sheet as the reference ("Draw the
  same figure exactly as on the sheet ..."); a foe's attack and hit take its idle as the reference; every card and
  panel with the Beast in it takes his sheet.
- **The appearance blocks** are in section 5 and, word for word, in `scripts/jobs.py`.

## 3. What belongs to one game or one person, and how each rule is held

A kind of look is anyone's: a flat cartoon with an ink line, gloss-green institutional walls, a monster in a too-small
jumpsuit. What belongs to one work is listed by the research (`docs/yard/beast/research/belongs/`); the rows this
direction's references and the theme bring close are below. `scripts/jobs.py`'s hold list refuses the words that
would pull them.

| Whose | What is theirs | Held here by |
|---|---|---|
| Cuphead (look-5, look-6) | rubber-hose limbs, pie-cut eyes, watercolour backdrops, film grain, a jazz-age title card | no period cartoon words in any prompt; round eyes with pupils; flat grounds drawn in code, no grain; no title cards |
| Cult of the Lamb (look-15) | round cute animals in red-and-black ritual halls, candles, skulls | no ritual, no candles, no red; the Site's horror is official, not occult |
| Content Warning (look-4) | a recording frame with corner marks over a first-person view | no screen is seen through a camera (synthesis 9); the camera is a thing in a room |
| Balatro (look-19) | pixel cards on a felt that changes colour, chips times mult | cards drawn in code as cream paper with ink frames; one ground a place, no felt |
| Lobotomy Corporation (look-16) | a cut-away facility on black with neon departments, hazard panels, a DAY counter | the run is a paper fire plan on a wall, top-down, pale; no neon, no black, no day counter in a corner |
| SCP – Containment Breach (genre-14, genre-16) | the orange-jumpsuited test subject; the S-Nav map device | the Beast's jumpsuit is pale grey with a blacked-out patch; no orange; the plan is paper |
| Vault Boy (comedy-10) | a smiling cartoon man in a blue jumpsuit with a thumbs-up | the Beast is a shaggy horned monster, not a man; grey jumpsuit; no thumbs-up anywhere |
| Poppy Playtime's toys (comedy-8, look-11) | a tall blue fur giant with a zipper grin; its pink twin | the Beast is bulky and short-legged, plum with lilac tips, with flat square teeth and no zipper; his pink is chalk, not fur |
| Five Nights at Freddy's (look-9, look-10, comedy-6) | animatronic mascots, a pizzeria, the night clock | no mascots, no animatronics, no clock |
| Don't Hug Me I'm Scared (comedy-2) | felt puppets in a bright children's set | no puppets or felt |
| The SCP Wiki's entries (licence-2, synthesis 10) | the statue of the first entry; the tall grey thing with hands over its face (096); the rotting old man (106) | the Counting Man is broad and stooped with its forehead on its arm, hands off its face, seen from behind; the Porter is small, neat, clean and smiling |
| The SCP Foundation's emblem (licence-7) | the wiki's emblem | none drawn; the cap badge and tags are plain |
| The real channel host (format-2, format-17, format-20 to 22) | his face and likeness, his thumbnails, the platform's logo, play buttons, player and channel page | the Beast has no human face; no play triangle, no red rounded rectangle, no subscribe or progress bar; the counters are tally marks on walls |
| Real brands (format-6 to 13, 23 to 25) | his companies' products; prize cars and phones by name | prizes are a ribbon rosette, a trophy, a key ring; nothing carries a mark or a word |

## 4. The places

| Place | Ground | Dark and light | Lead hue (screen, 2560 / 1024) |
|---|---|---|---|
| The Deep Cells (Act 1) | pale institutional green gloss walls over a darker green dado and a skirting of cream tile; grey cell doors, most standing open on the dark; grey concrete underfoot | white strip lights, the far one dead; a pale green-white emergency strip along the foot of the wall; between the pools of light the dark is deep green | emerald / emerald |
| The Offices (Act 2) | mint walls, sea-green dado; shelter doors shut, one already chalked; a window onto the control room's board; cream tile at the wall and grey-blue carpet; desks knocked over, paper everywhere | every strip on, flat and shadowless, the brightest act; grey smoke high up where the burn team has been | emerald / emerald |
| The Yard (Act 3) | wet slate concrete, a chain-link fence high and behind, the hill and the town's lights below, the gate's posts striped pale lemon and slate blue | night blue sky; two white floodlights with rain falling only through their cones and their light on the wet ground | azure / azure |
| His block (home) | the Deep Cells' walls and light; his own cell open, its back wall full of his pink tallies, his bunk, the camera in the corner, the door with no lock; Cell One's doorway, papered in faded lilac, with Nan in it | the block's light; Nan's shadow on the wall far bigger than she is | emerald / emerald |
| The run (Act 1's floor) | the floor's fire plan, pale green paper on the block's wall, bottle-green walls | the doors in reach show what is behind them through wired glass; past the reach the plan fades blank | emerald / emerald |

The Offices' control-room board is drawn with slate lamps, not red: the story's "every light on the big board is
red" is one late scene's picture and is the cutscene's to paint, small. The run's red lamp over a worse door is the
story's own word and is kept, small: 16 px across at 1024x768, 35 px at 2560x1440.

## 5. The cast, by silhouette

| Figure | Silhouette | Colours against its ground |
|---|---|---|
| The Beast (hero) | the largest figure: a barrel body on short thick legs, a broad flat-topped head with two short blunt grey horns, long heavy arms with huge four-fingered hands, shaggy locks over the shoulders and brow; a wide grin of flat square teeth | deep plum violet fur with lilac tips; a pale grey jumpsuit too small for him with its number blacked out; a stick of magenta pink chalk behind one ear |
| The Porter (villain) | small and very straight: a long coat to below the knee, a peaked cap, thin bare hands, a long thin face with a clipped white moustache and a closed-eyed smile | pale dove grey coat with slate-blue collar and cuffs, silver buttons (not brass: section 3's no-gold rule) |
| A hall moth (Act 1) | a fat round furry body, two pairs of wide rounded wings with one eye-spot each, feathery antennae, six thin legs | pale mint and cream wings, bottle-green eye-spots and eyes |
| An office security guard (Act 2) | stocky, a round helmet with its visor up, a catch net on a pole longer than he is | slate-blue uniform, grey-green mesh |
| A kennel dog (Act 3) | a lean dog standing on its back legs like a man, a long narrow head with far too many small teeth, one ear up | bone white with slate patches, a sage collar |
| Nan (bystander) | tiny, upright in a wing-backed armchair, a bun and round spectacles; her shadow on the wall far too big | lavender-grey cardigan, sage dress, a faded teal chair |

**One face, one person.** The Beast is drawn from his sheet in all nine of his pictures (sheet, three poses, three
cards, two panels): the horns, the plum locks over the brow, the round dark nose, the flat-toothed grin, the grey
jumpsuit with its blacked-out patch and the pink chalk behind the ear hold in every one, looked at one by one
(`review/beast.poses.png`; the cards and panels in `raw/`). The Porter is drawn from his sheet; his closed-eyed smile,
clipped moustache, cap and long grey coat hold. The art check's likeness finds a face only on painted skin: it reads the
Porter and the office guard as two people (0.149) and finds no face on the Beast, whose face is fur. So the Beast's
likeness rests on the eye, not on that measure. Ruth, drawn from words alone, came out the same person in both panels.

## 6. What is painted, drawn in code, built

- **Painted** (the image tool, `yard/tools/art/codex_image.py batch`, no other route): two model sheets; the Beast in
  idle, attack and hit; the Porter; a hall moth, an office guard and a kennel dog, each in idle, attack and hit; Nan;
  four card pictures across the places; three keepsakes; the intro's first picture; Act 1's closing cutscene panel.
- **Drawn in code** (`scripts/kit.py`, `scripts/compose.py`): every place's ground (the three fight grounds, the
  block, the plan), the cage (a frame and five thick bars with his pink tag and its days), intent tokens (a glyph and
  a number on a cream token), status chips, health plates, the top bar, card frames with their rarity tags, the
  energy tag, the buttons, the services at home, the fire plan, the tally walls, the camera, Nan's shadow, one card
  picture (a chalk tally). Glyphs: a blow, a net, a door, a guard, a cage, a tally, fright, an eye, a person, a
  crate, a first-aid cross, coins, a card, the plan, a stair, a bunk, a book, a teacup, an arrow up.
- **Built**: nothing.

**The rarity convention.** A card's tag hangs from its top right corner on a string, with one, two or three punched
holes: steel grey for common, slate blue for uncommon, magenta pink for rare. Its border says what it does: slate for
a blow, green for a hold, plum for a show. Its cost is a round ink token at its top left.

## 7. The pose plan

Motion is planned from the start (`poses.json`). Every figure faces the other side: the Beast screen-right, every foe
screen-left, so no picture is flipped and no badge or grin reads backwards.

| Beat | How |
|---|---|
| idle | the painted idle; the client breathes it with a 2% squash on a slow loop |
| attack | the wind-up is the idle leaned back in code; the painted attack is the contact frame, held 120 ms |
| hit | the painted hit, held 160 ms, with a short shove away from the blow in code |
| recover | code: ease from the hit back to the idle over 240 ms |
| defeat | a foe is caged, never killed (LN12 (3)): the drawn cage drops over its idle and the tag is chalked. The Beast's defeat is a pose to paint: sat on the floor, arms folded, sulking at a shut door |

The Porter needs three more paintings at the full count: holding a door open (his move), a step back with a hand to
his cap (hit), and stepping into the cell holding its door from the inside (defeat).

## 8. The composed screens

`scripts/compose.py` builds each screen from the matted pictures and the drawn parts, at 2560x1440 and 1024x768 (the
size grid's largest and smallest, `SIZE_GRID` in `yard/harness/targets.ts`), into `screens/`, with the figures'
masks in `screens/masks/` and their boxes in `screens/placements.json`. Figures stand where the shell's fight stands
them: the hero at 17% of the width, foes from half the width rightward, feet on one floor line just above the
health plates; the hand, the energy tag and the end-turn button below, on a dark grey-green panel.

| Screen | What it shows |
|---|---|
| `fight.cells.*` | The Beast against two hall moths in the block: one diving at him (a blow of 6, frightened 2), one already in a drawn cage with his pink tag chalked three times (holding 2 more turns) |
| `fight.offices.*` | The Beast's attack frame against two office guards: one swinging his net (a net of 2, guard 5), one waiting (a blow of 7); shelter doors shut, one chalked |
| `fight.yard.*` | The Beast against a kennel dog lunging (a blow of 9) and the Porter in the open gate (a door glyph and 1: he opens one door) |
| `run.cells.*` | The Deep Cells' fire plan on the block's wall: the stair down at the near end, two shut doors with his chalk on the upper side and one below, one empty doorway walked past (its thing gone up ahead, an arrow up), the three doors in reach showing eyes, a person and eyes through wired glass, the last under a red lamp with what it pays (+1 card); the plan fades blank past the reach; the Beast small on the corridor |
| `home.*` | His block: his own cell open, its back wall full of his pink tallies, the bunk, the camera in the corner, the door with no lock standing open; the Beast in the corridor; Nan in Cell One's doorway with her shadow on the wall far too big; the six things to do there, each in place of a door |

Every fight shows a hand of five cards with all three rarities, cost tokens, a glyph and a number for what each does,
and intents as a symbol and a number.

## 9. Measures beside the references

`scripts/measure_refs.py` reads every picture and screen with the art check's own `measure.py` and `screen.py` and
sets them beside the research's measured references (`docs/yard/beast/research/references/references.json`): direction
B's six (Content Warning, Cult of the Lamb, Cuphead, the jail cells, the live traps, Balatro) and all 41. Full tables:
`measure/tables.txt`. The art check's own verdicts: `measure/check.final.txt` and `measure/check.screens.txt`.

| | pictures | red+orange | near-black | lead hue | chroma | strong colour | figure-band edges |
|---|---|---|---|---|---|---|---|
| The cast (figures) | 14 | 1.4% | 8.5% | emerald (9.3%) | 15.3 | 23.0% | |
| Places (drawn plates) | 3 | 0.0% | 3.5% | azure (20.6%) | 20.1 | 41.0% | 4.8% mean, 5.7% most |
| Things (cards, keepsakes, panels, sheets) | 11 | 0.3% | 6.8% | magenta (7.1%) | 18.1 | 27.7% | |
| Composed screens | 10 | 0.0% | 1.3% | emerald (11.4%) | 15.1 | 18.8% | 8.8% mean, 11.0% most |
| Direction B's references | 6 | 9.9% | 25.9% | emerald (5.0%) | 18.0 | 33.2% | 22.8% mean |
| All 41 references | 41 | 12.5% | 40.3% | orange (8.9%) | 16.9 | 29.4% | 13.8% mean |

**The art check** (`pnpm yard art check <folder> --game beast`), on `final/` (the cast, sheets, cards, keepsakes,
panels and plates): hue spread passes, red plus orange 1.4% of the cast against the references' 12.5%; vibrancy chroma
15.0 inside 8.7 to 26.5, strong colour 23.0%; consistency passes on 14 figures; busyness reads 5.7% at most (the Offices'
plate). Vibrancy and busyness are undecided because beast records no picked style and no accepted screens yet; so are
the screens and outline parts on `screens/`. The batch verdict is UNDECIDED, as any draft's is before a style is kept.

**The cast's lead.** Counted over the figures alone the cast is led by emerald (9.3%) with magenta second; the art check
counts the two sheets in the cast too, and there magenta leads by 1.7 points (9.9% to 8.2%). Magenta is the Beast's
plum fur: he is the largest figure in four of its sixteen pictures. Every composed screen is led by the Site's green,
or by the Yard's night blue. The hero is the hot spot on a green ground by design (section 1), not a drift.

**The composed screens** (`screen.py`'s own readings: hues held is exp of the entropy of the saturated pixels' bands):

| Screen | hues held, 2560 / 1024 | figure band, 2560 / 1024 | weakest outline: median, share under 10 |
|---|---|---|---|
| Deep Cells fight | 2.31 / 2.44 | 10.3% / 10.3% | 15.6, 25.9% (the caged moth) / 14.1, 25.2% |
| Offices fight | 3.03 / 3.34 | 11.0% / 10.4% | 42.4, 0.2% / 29.7, 2.2% |
| Yard fight | 2.48 / 2.70 | 8.6% / 8.3% | 30.9, 0.0% / 25.4, 0.0% |
| The run | 1.28 / 1.29 | 4.7% / 6.2% | 52.3, 0.0% / 50.5, 0.0% |
| The home | 1.50 / 1.53 | 8.5% / 9.4% | 23.0, 16.7% / 20.4, 11.0% |

**Faults found and fixed while making it** (each my own draft's, so none needs a regression test; `measure_refs.py`
exits 1 on each line):

1. **The panel led every screen.** A saturated bottle-green interface panel made every screen emerald with 1.3 to 1.5
   hues. The panel is now a dark grey-green under chroma 12; the fights hold 2.3 to 3.3 hues.
2. **The Yard was busy.** Chain-link mesh and rain across the figure band read 12.9%; quieter mesh and rain, only in
   the floodlights' cones, read 4.8%. The cells' tile grout came down too.
3. **Pale on pale.** A pale moth on a pale-lit green wall and cream tile floor read median 10.9 with 44% of its edge
   under 10. The Deep Cells now have the story's grey concrete underfoot, and the far strip light is the dead one, so a
   caged thing sits in the dark: 15.6. Nan on a lit then a dim green doorway read 9.8, 52% under; Cell One is papered in
   faded lilac, a hue her teal chair is not: 23.0.
4. **The cage cut the reading.** Subtracting the bars from the figure's mask cut a caught moth into slivers. The mask now
   keeps the figure's own whole alpha, and a bar crossing its edge counts against it.

## 10. What the treatment costs at the full count

- **This draft.** 27 calls of `codex_image.py batch`, three at a time, each turn only when no other batch ran: 25 kept
  pictures, one rejected on looking (section 11), one call blocked by the tool's moderation. A call takes 34 to 75 s alone; a turn of
  three took 59 to 272 s, the long ones waiting on the shared lock behind other seats.
- **At the full count.** From the story's lists (synthesis 7 and 12): about 25 foes (16 kinds, 6 elites, 3 bosses) in
  idle, attack and hit; the Beast and the Porter in four or five poses each with sheets; Ruth, Gus and Nan; about 70
  card pictures; about 25 keepsakes; 17 story panels (intro 3, seams 5, ending 8, the loss 1); about 15 pictures for
  pieces with nobody to fight. About 230 pictures, and at this draft's rate one in 26 taken again. At 45 s a call and
  three at a time that is about an hour of the tool alone, and 3 to 6 hours with other seats' and games' turns.
- **Nothing for places.** Every ground, the plan, the cages, the tally walls, Nan's shadow and the whole interface are
  drawn in code: a new place is a function in `scripts/kit.py`, and renders in a second.
- **Matting** is the existing tool's `matte`; `scripts/sprites.py` adds two steps (a far glow cleared, his pink held off
  others) in seconds.

## 11. What the image tool did, and did badly

- **It held the look.** Every picture came back in the same line weight, the same flat paint and the same palette; no
  prompt pulled another game's look; nothing came back orange.
- **It held the Beast.** Nine pictures, one monster: horns, chalk, patch and grin in every one. It drew him two chalk
  sticks once (the Act 1 close panel).
- **It spread his pink.** The first Counting Man card gave the thing pink chalk sticks and pink tallies; the moth's and
  the dog's mouths and ears, and Nan's handbag clasp, came back hot pink, as did the dog's ear on the Yard card. The
  card was taken again with "no pink anywhere"; on figures `sprites.py` holds it to a dusty mauve (800 to 9,000 pixels a
  figure). Cards are not held in code: the dog's ear on `card.carry` is still pink.
- **It blocked a picture.** The Counting Man's first take was a huge backside filling the card; the second, asked the
  same way with no pink, was refused by the tool's output moderation as sexual. Framed from the chest up, it came back.
- **It eased the poses.** "Far too small" came back only a little small; the Beast's "slamming a cage door down"
  came back as a two-handed lunge, which works as a contact frame.
- **Transparency.** Asked for a transparent ground, the moth came back with a dark glow in its alpha.
- **The tool is shared.** Twice its lock passed to another seat's batch between my check and my start; the lock held,
  and nothing ran four at once.

## 12. What is weak

- **One hue a screen.** The run and the home hold about 1.3 and 1.5 hues: green on green, with the pink as the only
  accent. That is the direction, and a reader may find it flat; the fights hold 2.3 to 3.3.
- **Green on green.** Pale green things on the Site's green walls are the direction's own risk. The ink line carries
  them, and the measure holds (weakest median 14.1), but a pale foe in a lit stretch of wall is the weakest case.
- **The Beast's likeness has no measure.** He has no skin, so the art check finds no face on him.
- **Busy cards.** The Yard card is full of rain; card pictures in the hand add edges a plate does not have.
- **The Porter's skin is his only colour.** His coat is grey, so his one picture is led by orange (7.6%, peach skin);
  in the cast as a whole red plus orange is 1.4%.
- **The red lamp.** The story's red lamp over a worse door is kept, small, on the plan.
- **No mechanic yet.** The intents, chips and card numbers are placeholders in the shapes the story gives (a blow, a
  net, a door, a cage, a tally); T3 and T4 own what they mean.

## 13. How to make it again

From the graphics lane's root (`art-runs/yard-beast/style/draft-2/scripts/`):

```
python3 jobs.py                       # the prompts, held to section 3's word list
python3 turns.py ../jobs/stage1.json  # sheets, idles, keepsakes, the counting card; three at a time, each turn
python3 turns.py ../jobs/stage2.json  #   only when no other batch runs (the tool's lock holds the rest)
python3 sprites.py                    # matte with codex_image.py matte; clear a far glow; hold his pink off others
python3 compose.py                    # the drawn places and interface, the ten screens and their masks, the plates
python3 finals.py                     # gather the pictures the art check reads into ../final/
python3 measure_refs.py               # section 9's tables; exits 1 when a line fails
sh check.sh                           # the art check on ../final and ../screens, kept in ../measure/
```
