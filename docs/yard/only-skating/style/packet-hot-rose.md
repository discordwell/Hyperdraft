# Only Skating: the kept style, `hot-rose`

Stage T6 (style), round 1, the synthesis, 2026-12-13. This is the style packet the art tool reads
(`yard/tools/art/packets.ts`; the catalog finds it by the manifest's `art.style`). The blocks every request carries are
at the end, word for word. Paths are from the repository's root.

## On one page

- **The look.** A page of a cheap 1980s British science-fiction comic, crossed with a photocopied punk skate zine. A
  bold brush-and-pen line. Colour printed flat inside it, one ink a part. Faces and hands left the white of the paper.
- **The key ink is slate, never black.** Every line and every dark is one deep cool slate-grey ink. The image tool is
  asked for it in the core block, so no picture goes through a second step to lose its black.
- **A hard light from behind.** A figure's shade is a few large flat shapes of the key ink, and its back edge keeps a
  thin rim of bare paper. It is the fan film's backlight, drawn as an inker draws it. Figures carry few lines inside.
- **Hot rose is hers.** A dayglo magenta-pink marks Scuff and what she touches: her parka, her pen line on the zine,
  Energy, End turn, a card's cost. Wheels, who is on her side, has rose wheels. Nothing else on a screen is rose.
- **Ultraviolet is the dark gods'.** Their "dark light" is a crack of the key ink with electric violet at its edges:
  under Velvet's board, in a debt's chip, in the stash's niche, on the Pay Wagon. Nothing else is violet.
- **Each place prints three inks of its own** on pale grey stone, so no one hue carries a screen: cobalt haze,
  verdigris roofs and cold lemon windows in the city; lemon signal smoke, a verdigris wreck and the brutes' green at
  the front; plum ropes, lemon posts, cyan tiles and slivers of the dome's azure noon.
- **Every place is one painted plate,** inked in the story pictures' hand. The place stands in the top of the plate.
  The rest is one calm ground, where the figures stand.
- **The armoured knights fight.** The Unbending are Act 1's hard fight, at full size, and stand on the wall in the
  intro's first picture (LN281). They are pillars under bell helms with bell-headed hammers.
- **The controls are parts of her board** (L61): Energy is a skate wheel, End turn a kicktail sticker, a card a taped
  cut-out with stars for its rarity. Panels are flat.
- **The run is the zine's double page** (B5.27): her rose pen line behind her, dotted pencil ahead, scribble over what
  is gone, each party's face on its stop, the boss drawn big.

## 1. The style

An ink drawing printed in flat colour. The line is a brush and a pen, heavy, varied and a little rough. Everything is
drawn worn, heavy, grotesque and gothic. Shadow is ink: a few large flat shapes on the shade side, never a gradient.
Colour is printed: one flat ink a part, and at most one flat second tone. The paper is a cool white and shows through
as light. Nothing is orange, red, gold, brown or warm, and nothing is lit by fire.

### Colour by role

| Role | Ink | Where |
|---|---|---|
| The key | deep cool slate grey, never black | every line and every dark |
| The light | bare paper | faces, hands, searchlights, flares, the rim on a figure's back edge |
| Scuff and what she touches | hot rose | her parka, her pen, Energy, End turn, a card's cost, her health |
| Wheels | cyan-teal, with rose wheels and scarf | her jacket; her struts' wheels |
| The dark gods | ultraviolet at the edges of a key-ink crack | Velvet's board and coat's shine, debts, the niche, what he sold |
| The Levy | grey-olive | greatcoats |
| The Unbending | pale stone grey, a verdigris bell | plate; the hammer's head |
| The Greedyguts | acid green, a white bib | skin |
| The Attendants and the lord | deep plum, lemon buttons, pale silver | coats and caps; metal |
| The city | cobalt haze, verdigris roofs, cold lemon windows | Act 1's plates and pictures |
| The front | cold lemon smoke, a verdigris wreck | Act 2's plates and pictures |
| The dome | plum rope, lemon posts, cyan tiles, azure noon between the ribs | Act 3's plates and pictures |
| The interface | paper, the key ink, rose; cyan for Block and for an uncommon star | every plate, card, chip and bar |

No one hue carries both the light and the clothes (L58). The light is paper. Nobody wears cobalt or azure.

## 2. The places

Each is one painted plate (`bg.<place>.<name>`), 16:9, with nobody in it.

- The place stands in the top of the plate, down to about four tenths of its height.
- From there down the plate is one calm ground, where the figures stand: one flat pale ink and a few long lines. The
  art check reads rows 39.8% to 81.5% of a screen as the band where figures stand.
- The image tool puts a place's foot near the middle of a plate whatever the words say, and a plate painted again from
  an earlier one keeps its layout. Ask for "the top quarter" to get four tenths.
- A fight stands on a spot of the place, never on the act's showpiece: Act 3's fight is on a kept plaza, since the
  pool's floor is the boss's.

| Plate | Act | The place | Its inks |
|---|---|---|---|
| `bg.city.stair` | 1 | a landing on the Holy Stair, the skyline across its balustrade | cobalt, verdigris, cold lemon |
| `bg.front.trench` | 2 | the floor of the Long Trench, its far lip above | cold lemon, verdigris, bare paper |
| `bg.dome.plinth` | 3 | a kept plaza in the dome, the exhibits across its far edge | plum, lemon, cyan, a little azure |
| `bg.city.rail` | 1 | the stash at the foot of the old wall: Act 1's home | cobalt, cold lemon lamps, one violet glow |

## 3. The cast

One face, one person. Scuff and Velvet each have a model sheet, and every picture of them passes it. Every other figure
is painted idle first, and each later pose passes the idle.

| Who | Pictures | Read at a glance by |
|---|---|---|
| Scuff, the hero | `sheet.player`, `char.player.idle`, `.attack`, `.hit` | a small girl in a rose parka on a board, a marker arrow on its deck |
| Velvet, the villain | `sheet.villain`, `char.villain.idle`, `.sit` | a tall thin man in a long coat, his board a finger's width up |
| Wheels | `char.mentor.idle` | an old woman on two struts with wheels, pulling a cart of decks |
| A trooper of the Levy | `char.trooper.*` | a long coat, a pot helmet, a long rifle, an empty sack |
| One of the Unbending | `char.unbending.*` | a pillar under a bell, with a bell on a pole |
| A brute of the Greedyguts | `char.brute.*` | a wide round body, a letterbox jaw, a bib, a long fork |
| An Attendant | `char.attendant.*` | a thin metal figure in a long coat and cap, with a broom, its palm up |

The other eleven parties are not painted yet. T4 and A3 start from the glance cue each has in the story's bible
(`parties` in `yard/games/only-skating/bible/story.ts`), and from this rule: a party is known by its trope and its own
joke, in one silhouette and one prop, never by a cue that is another game's design.

| Party | Silhouette | Its own joke |
|---|---|---|
| The Provosts | a peaked cap, a long coat | a whistle on a chain, blown at anything that moves |
| The Sisters of the Stair | a tall starched headdress, a door for a shield | a hand bell, rung to send her back up the stair |
| The Wrights | a pointed hood, long sleeves | a censer on a chain, a shrine of hung wheels |
| The Teeming | a low heap of small pale crawling things | they eat the ground she is standing on |
| The Owing | a skater who floats, a skater who cannot stop | each is one price, landed |
| The Licensed | a long coat, a seal on a ribbon | a paper waved before every blow |
| The Huntsman | a tall mask, a net | a belt of trophies, one hook empty |
| The Mummers | ragged masks, a cart for a stage | bells; they need a Fool who falls |
| The Oathless | a knight's plate, split | cracks of dark light where the plate split |
| The Forewarned | tall and thin, eyeholes too high | they point at where she will fall |
| The Bailiffs | horns, hooves, a long coat | a hook, and a list |

## 4. The fight screen, and what is drawn in code

The furniture is drawn in code, flat, as things cut out and taped onto a page. The composed screens in
`art-runs/yard-only-skating/style/hot-rose/screens/` show it; T7's skin and client build it.

- **Energy** is a skate wheel seen face-on, the count on its rose hub, the word Energy under it.
- **End turn** is a rose sticker cut like a board's kicktail, with two truck bolts, lettered End turn.
- **The hand** is a straight row of whole cut-outs of paper, each taped at the top: the cost in a rose ring, the
  picture, the name, one line, and the rarity as one, two or three stars. The count carries the rarity; the star's ink
  (paper, cyan, rose) only repeats it.
- **Plates** sit under the feet as the shell lays them: health as a number and a bar (rose for Scuff, the key ink for a
  foe), Block as a cyan shield with its number, statuses as chips under it. A plate carries no name.
- **Intents** stand over a foe's head: an oval stamp with a symbol and a number. The symbols are the parties' wants:
  an empty sack, a jaw of square teeth, a broom, a bell, a jagged burst.
- **A debt** is a chip on her plate, a crack of the key ink edged violet, with its count, and the same count on the
  run bar. Nothing is drawn over her figure.
- **A chip has one ink.** Whose it is shows in its glyph: rose for hers, violet for the gods'.
- **The run bar** is a strip of paper across the top: the act, the place, her skin, coin, cans, board parts, and at
  the right her debts, the deck and the zine.
- **The speech strip** is a typed line on a taped strip, the speaker's name in rose capitals.
- **Type on the composed screens** is League Gothic and Courier Prime, both faces the yard already ships.

A fight's figures stand with their feet on one line (`stage` in the art tables: 0.62 of the plate's height), the hero
at the left facing right, foes at the right facing left. A foe stands at its own scale: a trooper a head over Scuff; a
brute, an Attendant and one of the Unbending about half again her height.

The hand, Energy and End turn sit under the band where figures stand, at every size. Only the plates and their chips
stand in it under the feet, and a plate has no box of its own.

### As built in the slice (T7)

The slice's client draws the fight on the shell (`yard/games/only-skating/client/`). Its inks are the skin's
(`skin.tsx`: `PALETTE` is `compose/frame.py`'s inks, value for value) and its symbols the glyph table's (`glyphs.tsx`).

- **The ground is dark** (LN314, the T6 referee's finding 1). Each Act 1 and Act 2 plate and the stash keep their
  painted place; from the place's foot down, the ground is laid over in the key ink at nine tenths (`art.tsx` `VEILED`:
  the stair from 0.392 of the plate's height, the trench from 0.456, the stash from 0.475, under its violet spill). The
  dome's ground stays the story's sun-bleached noon. Every figure has a rim of bare paper round it (the stage's
  keyline), as a cut-out taped to a page. A hit prints the figure one frame in paper; a beaten foe prints out of
  register and is gone; the light under whoever acts is two rings of paper.
- **The line** lies under her feet: one chip a trick, its kind's glyph (`flip`, `grind`, `grab`, `spin`, `plain`) and
  what it adds, the count, the spin dial with its half turns and a 720 marked, Ridden, Hold as pips, the sand it will
  lose, and the spot's shape (`line`, `spin`, `ridden`, `hold`, `sand` and the seven spot glyphs). The fight unit
  draws it (`line.tsx`); dragged onto a foe, it lands.
- **A landing mark** stands on each foe the line can land on: a rose ring with what the landing deals there. A 720 that
  lets a debt go shows the gods' crack opening (`debt`).
- **The sticker** is the kicktail cut in hot rose with its two truck bolts, lettered "Ride on" while a line is open
  and "End turn" while it is empty, its words in paper (`hot` in the skin).
- **Plates** are paper on the dark ground: health in rose for Scuff and in the key ink for a foe, Block a cyan shield,
  statuses as paper chips under the plate. A debt's chip is the crack edged in ultraviolet with its count.
- **The gods' offer** puts each gift in its own place, its glyph edged in ultraviolet (`speed`, `air`, `grip`, `nerve`,
  `luck`), what it gives and "a debt" as its price, and Walk on apart; the gods' line is a caption, never a control.
- **Controls** are paper cut-outs with a key line round each (`button` in the skin); the focus of what she is about to
  touch is rose.
- **Type.** The shell's faces stand in for League Gothic and Courier Prime, which no shell game can load yet (ask
  `T7-faces`): a narrow sans for the cut letters, a serif for the words, a typewriter face for numbers set apart.

## 5. The run page

The zine's double page fills the screen under the run bar, its gutter down the middle.

- **Where she is:** a small drawing of Scuff on her board, in her rose pen.
- **The way taken:** her rose pen line, solid.
- **The ways open:** dotted pencil, each stop drawn by its kind.
- **The ways shut:** a stop behind her that she did not take is scribbled out.
- **Each fight** is its party's face in an inked ring over its spot's shape; a hard fight is bigger and ringed twice.
  A Stash is a marker X, a Rest a sleeping bag, a Shop a rose wheel, the boss drawn big at the far edge.
- **The place is on the page:** the act's skyline along the top in the place's own inks, old pencil streets under it.
- **The key** runs along the bottom margin in plain words: Fight, Hard fight, Stash, Rest, Shop, Boss.

A road a party has closed (BUST) and a spot the lord has lifted (a square hole with a chain) are on the composed page
as the story draws them. The map's facts do not hold either yet (ask `T6-map-shut`), nor a stop's party (ask
`T2-party-mark`).

## 6. Motion, and the pose plan

`yard/games/only-skating/style/poses.json` is the plan as data.

| Pose | Painted or code | What it is |
|---|---|---|
| idle | painted | Scuff rolls on her board; a foe stands in its trope's stance. In code, `roll` glides her a few pixels back and forth: she is never still |
| attack | painted, at its contact frame | The moment the blow lands. Scuff's is the pop: the tail's tip on the ground, the nose high. In code, `pop` then lifts her off the ground; the stage keeps her shadow on the floor |
| hit | painted | Knocked back. In code, `knock` shoves the figure away from the blow and prints it one frame in bare paper, as if the colour plate missed (the stage's `flash`) |
| recover | code | From the hit back to the idle |
| defeat | code | A beaten foe prints out of register and is gone (the stage's `split`). No defeat is painted for a regular foe |
| a boss | painted | idle, attack and hit as every foe, and besides a second blow's contact frame and a defeat |
| Velvet | painted | His board floats a finger's width up in every picture, on one violet line, which is his lowest row |
| a spin | code | A trick with a spin draws one ink spin-line a half turn; a 720 draws four |

A painted pose stands its lowest row on the figure's baseline. So a pose painted in the air would land on the floor,
and the hero's air is made in code from the pop. A pose's own height off its baseline is asked of the harness (ask
`T6-pose-lift`).

**The poses the slice's beats name** (LN331; `poses.json` lists each as made in code). Before a blow, a `pose` beat
names the card she played by its art slug (its id: `kickflip`, `fifty_fifty`), and a landing of four half turns or more
names `seven_twenty`. A 3D stage animates each. The 2D stage draws `pop` and `seven_twenty` as her painted attack lifted
off the ground (`art.tsx` `LIFTS`: 0.28 and 0.5 of her height), her shadow on the floor; the 720 with its four half
turns of paper climbing round her, two in front and two behind. Any other slug is drawn as the pose its beat falls back
to. Every card she can play has its slug in the plan; a card added to the pack adds its own
(`client/test/look.test.tsx` holds it).

**Contact.** A figure touches its ground by its wheels or its soles, on one level line, in every pose. Sheet and poses
share one facing and one scale.

## 7. Painted, drawn in code, built

- **Painted**, through `pnpm art:catalog`, `yard/tools/art/codex_image.py batch` and `pnpm art:finals`, and no other
  route: the model sheets, every figure, the places, the cards, the board parts and the story pictures.
- **Drawn in code:** every frame, plate, intent, chip, icon, the wheel, the sticker, the cut letters, the tape, and
  the whole run page; and, until a final is kept, a stand-in for every figure and picture the art run has not painted
  (section 12).
- **Built:** nothing. No model is rendered for this game.

Finals are in `art-runs/yard-only-skating/final/hot-rose/`, each named as the catalog names it. The art tables are
`yard/games/only-skating/art/tables.ts`.

## 8. One step beyond, shown and not kept

The owner gave the look two directions. Each is built as asked and one step beyond, on composed screens beside the
kept style's (`art-runs/yard-only-skating/style/hot-rose/screens/`).

| Direction | As asked | One step beyond |
|---|---|---|
| The eighties (LN271, LN272) | the kept style: screens 1 to 5 | `6-one-beyond-the-eighties`: the Act 1 fight on a plate inked as densely as the story pictures, nothing kept calm |
| The fan film's finish (LN267) | `8-beside-the-film-finish`: the first draft's painted candidate, *Arc Haze*, as drafted | `7-one-beyond-the-film-finish`: the kept designs in a film frame's finish |

## 9. The measures

Read with the art check's own tools on the kept finals and the kept screens (screens 1 to 5 at 2560 x 1440 and
1024 x 768). The lines are in `docs/yard/only-skating/style/references.json`, which
`art-runs/yard-only-skating/style/hot-rose/compose/refs.mts` writes.

| Reading | Kept style | Held to |
|---|---|---|
| Cast, red plus orange | 0.0% | the references' mean |
| Cast, near-black | 0.2% | printed only |
| Cast, chroma | 15.8 | inside the references' band |
| Cast, strong colour | 21.2% | its own floor, recorded here |
| Busiest plate's figure band | 4.6% (`bg.dome.plinth`) | the first game's accepted plates, carried |
| Fights, hues held | 4.35 to 5.73 | the first game's accepted screens, carried |
| Fights, figure band | 10.0% to 10.4% at 1024 wide; 6.6% to 8.2% at 2560 | the same, at each width |
| The run page | 4.08 hues; 9.1% and 7.4% | the same |
| The home | 5.64 hues; 9.0% at 2560 wide; 13.2% at 1024 wide, over the line | the same |
| Scenes, figure band | 14.5% to 19.1% | the first game's accepted scenes, carried |
| Weakest figure's outline | median 23.7; at most 17.5% of an edge under 10 | its own, recorded here |

The home at the narrowest size is over the line because three figures with props stand in it: Wheels and her cart add
3.6 points and Velvet on his rail 3.4.

## 10. What it costs

53 generations for 37 kept pictures, 51 to 107 seconds each, three at once, none failed. 16 were set aside
(`art-runs/yard-only-skating/rejected/hot-rose/`): six for what they drew, ten plates and story pictures painted again
to be calm where figures stand. At that rate the whole game, about 300 pictures, is about 430 generations. Everything
drawn in code costs none.

## 11. What the image tool does badly in this style

- **It paints black as a mass** when asked for black line. Asked for a slate key ink and no black, it holds it.
- **It adds the gods' violet where nobody asked,** and rose on figures that are not hers. Both inks are drawn only
  where a picture's own words name them, and Velvet's line bars rose.
- **It adds skulls and hooded statues as gothic ornament.** The core block bars them.
- **It draws a star as a pentagram and a flare or a scab as an eight-pointed burst.** Her deck carries a marker arrow,
  not a star; a flare is "a small round ball"; a scab is "a small plain oval".
- **It draws a metal skeleton as bone, or as a robot with no skull.** The Attendants are described as a skull built of
  metal plates, with a seam, rivets and a bolted jaw.
- **It leaves a green brute's hands and feet paper,** by the rule for faces and hands. His line says all his skin is green.
- **It gives every figure a skateboard** if the world's line names one before the figure. The board is in Scuff's and
  Velvet's own lines only.

## 12. The slice's stand-ins, and what it hands Codex

The slice paints nothing (LN372). It draws the 33 finals by their names and, for every figure and picture with none, a
stand-in made in code in this packet's inks (`client/standins.tsx`), the same for a key and pose every time. A stand-in
is a cut-out: a heavy key line round flat inks, the front one flat shade (the light is behind), faces and hands paper.
Each figure has its own idle, attack and hit; a boss adds its contact and its defeat.

**Figures painted** (finals): Scuff (`player`), a trooper of the Levy (`trooper`), one of the Unbending (`unbending`,
which draws the Unbending Sentry, `knight`), a Greedygut (`brute`), an Attendant (`attendant`); Wheels and Velvet
(idle, and his seat) for the pages that stand them.

**Figures drawn as stand-ins**, each by its party's silhouette and prop:

| Foe | Party | Drawn as |
|---|---|---|
| Sergeant, Front Trooper, Footsore Trooper | the Levy | the greatcoat, pot helmet, rifle and empty sack; the sergeant taller with his order in hand and stripes, the front's man with a rolled blanket and mud, the footsore one on a stick |
| Provost's Man, The Provost | the Provosts | a slate long coat, a plain peaked cap, a whistle on a chain blown in the blow, a baton; the Provost taller, in a cape |
| Sister of the Stair | the Sisters | a long habit, a breastplate, a white cornette with stiff wings, a door for a shield, a verdigris hand bell |
| Wright, The Walking Cathedral | the Wrights | a verdigris hooded robe, lemon hands, a smoking censer, a shrine of hung wheels on a pole; the Cathedral a chapel with a spire on robed bearers' legs, hung with wheels |
| Unbending Captain | the Unbending | the pillar under a bell, taller, a ring on the helm's crown, a bigger bell on the hammer |
| Crater Attendant, Gallery Attendant, Lord Alabaster | the Attendants | silver skulls of plates with a seam, rivets and a bolted jaw, plum coats with lemon buttons, paper gloves; a velvet rope on a lemon post, a polishing cloth; the lord bare-headed and taller, a white cravat, a lens on a chain, sand thrown in a blow |
| Gristle the Cook | the Greedyguts | the round green body, letterbox jaw and bib, a cook's toque and a ladle |
| Crawler, Gorged Crawler | the Teeming | a heap of pale crawling things; the Gorged one a grub rearing out of it |
| Owing Skater | the Owing | a skater who cannot stop, her board a hand off the ground on a violet line, cracks of the gods' light through her |
| Licensed Privateer | the Licensed | a long coat, a wide plain hat, a lemon seal on a ribbon, the licence waved |
| The Huntsman | the Huntsman | a tall mask, a fur collar, a belt of trophies with one hook empty, a net thrown wide |
| Mummer | the Mummers | a painted mask with a grin, a cap of points with lemon bells, a patched tunic, a slapstick |
| Oathless Knight | the Oathless | a rounded great helm and plate split by cracks of the gods' light, a cracked long sword |
| Long Mask | the Forewarned | a pale robe, a long mask with its eyeholes too high, a finger pointing where she will fall |
| Bailiff | the Bailiffs | curled horns, pale violet skin, hooves, a long coat, a hook glinting violet and a list |
| The Pay Wagon | the Levy (the boss) | an armoured wagon on spoked wheels, its cannon toward her, a lemon-banded strongbox, the gods' light in its seams |

**Pictures drawn as stand-ins:** the intro's second and third pictures (`panel.intro_zine`, the zine open on the pool
with 720 up its wall; `panel.intro_road`, the road as a page of the zine with DON'T over its blots: their briefs are in
the art tables), the map's page for each act (`map/act<n>`: the act's skyline across the top of the zine's double
page), a case's plate where one is asked (its act's place over the dark ground), a scene's picture, a card's picture
(Scuff doing its trick's kind) and a board part's.

**For Codex, from the T6 referee (LN314),** to carry into any finish:

- **Finding 1, the dark.** The fights of Acts 1 and 2 stand on a dark ground with a rim of bare paper round each figure;
  the slice lays it in code over the kept plates. A painted finish carries the dark in the plate itself: the city's deep
  stone and black marble, the trench's dark floor. The dome stays the noon.
- **Finding 3, the run page.** Each stop is drawn over its spot's shape, the cathedral city is the skyline, and no word
  crosses a stop, a line or the skyline.
- **Finding 4, the metal dead.** The kept Attendant reads as bone. Its metal is a cool silver (`PALETTE.silver`, CIELAB
  b* under 0) with paper for its shine and the key ink in its joints, as the stand-ins draw it; Lord Alabaster the same.
- **Finding 5, the home.** At 1024 by 768 the stash with Wheels and Velvet stands over the busy line: fewer and larger
  shapes in Wheels's cart and Velvet's rail.
- **The finish** (ask `T6-finish-pick`) is the owner's. The skin's inks and the dark ground (`skin.tsx` `PALETTE`,
  `GROUND`, the stage's tokens) are the one place a pick changes. LN281 holds whichever is picked.

## Belongs to one work, and how each is held off

A kind of look is anyone's: ink line on paper with a flat spot colour, cut-out letters, a photocopied zine, a hero at
the left facing foes at the right with a hand along the bottom. These are one work's own, by the research's rows
(`docs/yard/only-skating/research/belongs/`). Every prompt, table row and drawn part is held to the line beside each.
No word in any prompt names a game, a studio, a film, a comic, a magazine, a band or an artist.

| Near | Rows | Held off by |
|---|---|---|
| Games Workshop's own 1980s look and its artists | `style-32` to `style-35`, `grimdark-2`, `grimdark-40` to `grimdark-42` | The decade is taken from its roots: punk sleeves, photocopied zines, British comic ink. No Games Workshop picture or design is copied |
| 2000 AD, its lawmen and its artists | `style-13` to `style-31`, `grimdark-85`, `grimdark-86` | The way of drawing only. No faceless lawman, no visored helmet, no hooded fanatic |
| The setting's armoured knight | `grimdark-9` to `grimdark-11`, LN281 | The Unbending: slim sloping shoulders, no round shoulder plates, nothing on the back, no eagle, skull, wing, numeral or heraldry, a smooth bell helm with no grille, beak or slit, a bell-headed hammer and no gun |
| The setting's conscript | `grimdark-12` to `grimdark-14` | A greatcoat too big, a pot helmet, a bolt-action rifle, an empty sack; no mask, hose, goggles or badge |
| The officer's death's-head cap, the machine priest's cog and skull, the warrior nun's crest | `grimdark-16`, `grimdark-18`, `grimdark-20` | A plain peaked cap; a plain pointed hood; a plain starched headdress |
| The skull as the empire's ornament | `grimdark-37` | No skull on any wall, armour or banner |
| The setting's green brute; another game's orc | `xenos-1` to `xenos-13`, `xenos-62` | Round-bellied, bald, a letterbox jaw of flat teeth, no tusks, fungus, glyphs, checks or red paint; a bib and a fork |
| A comic's green giant | not in the research's lists; the judges found one in a draft | The brute is bald, round-bellied and bibbed, with no hair and no torn shorts |
| The setting's metal dead and its collector | `xenos-14` to `xenos-29`, `xenos-66` | Made servants in museum guards' coats with brooms; no glowing eyes, green light, ankh, staff or pyramid |
| A board that rides the air as the setting's raiders draw it | `xenos-40` | Velvet's is an old skateboard kept perfect, a finger's width up; no blades, hooks or trophies |
| The eight-arrow sign of the dark gods | `chaos-27`, `chaos-38` to `chaos-41` | The gods' sign is a crack and a blot with DON'T; no star, no arrows, no god colours |
| The flaming-skulled rider | `chaos-31` | Nothing burns |
| Punk sleeves and logos by name | `style-43` to `style-47` | Cut-out letters are a common device; no sleeve's layout, words or emblem |
| Skate magazines and board makers by name | `style-51` to `style-63` | The zine is the story's own; her deck carries one marker arrow; her shoes carry no maker's mark |
| Other skating games | `look-17` to `look-22` | No glass body, red moon, graffiti crew, police, guns or trick-combo meter |
| The deckbuilder the kind is named for | `look-23`, `look-24` | The shell's plates and hand, drawn as paper cut-outs |
| The fan film | `style-1`, `style-2` | Its squad, ship, shots and title are its own. The step beyond takes a finish only |

## The blocks

### Core block

```
Style: an ink drawing printed in flat colour, like a page of a cheap 1980s science-fiction comic crossed with a photocopied punk skate zine: a bold, confident brush-and-pen line of varied weight, a little rough at its ends, drawing everything heavy, worn, grotesque and gothic, with real weight and full of character. The key ink: every line and every dark in the picture is printed in one deep, cool slate-grey ink with a slight blue cast, like wet slate (about #3A3F4C), and never in black: there is no black anywhere in the picture, and whatever would be black (hair, dark cloth, deep shade) is that slate key ink. Shadow is drawn in the key ink, never painted: a hard, cold light falls from behind, so the shade side of a form is a few large flat shapes of the key ink, and the form's back edge keeps a thin rim of bare paper; no fine hatching and no cross-hatching. Colour is printed, not painted: each part is one flat area of clear ink inside the line, with at most one flat second tone of the same ink for its shade, and no gradients, no airbrush, no soft modelling, no glow and no texture but the line. The ground of the print is cool white paper, and faces and hands are left the white of the paper, drawn in line only, as a two-colour comic leaves them. The game's own spot ink is a hot fluorescent rose (a dayglo magenta-pink like a highlighter pen, never coral, never salmon, never red): it is printed only where this picture's own description names it, and nowhere else. The dark gods' power is 'dark light', a jagged crack of the key ink glowing at its edges in electric ultraviolet (a deep violet, never pink, never blue): it is drawn only where this picture's own description names it, and nowhere else. The light of the world is cold and white: bare paper where a lamp or the sky falls. No orange, no red, no scarlet, no gold, no brass, no brown, no tan, no sepia and no warm light anywhere; nothing is lit by fire. No skull, skeleton or hooded statue is an ornament anywhere, and there is no emblem, badge, eagle, wing, numeral, heraldry, logo or lettering on anything.
```

### Figure closing

```
Big clear shapes: a silhouette that reads at a glance from across a room, one flat ink on each large part, a heavy line round everything and very few lines inside it. A figure's own inks are the ones its description names; nothing else on it is coloured.
```

### Card closing

```
A few large flat shapes, wide calm areas of paper and of flat ink for the sky and the ground, and the figure big and clear in front of them; very few lines inside any shape; nothing small and busy across the picture.
```

### Object closing

```
One object alone, drawn whole and centred, seen slightly from above and to the side, in the key ink's line with flat ink and one flat shape of shade; no hands, no figure and no scenery.
```

### Stage line (backgrounds)

```
A background for a side-on 2D fight screen of a game, wide (16:9), seen from eye level and straight on, with no figures in it. The place itself, as described next, stands in the top third of the picture only. From there down to the bottom edge, the lower two thirds of the picture, is the ground the game's figures will stand on, seen side-on: one wide, level, empty floor in one flat pale ink, running the whole width of the picture.
```

### Picture closing (backgrounds), dry

```
Everything in the top third is drawn in a few large flat shapes with a heavy line. The lower two thirds of the picture, the ground, is almost empty: one flat pale ink from edge to edge, with at most three long thin level lines across it and one wide flat shape of a second pale tone, and nothing else: no objects, no debris, no puddles, no cracks, no hatching, no texture and no cast shadows. Nobody is in the picture: no people, no figures and no statues of people.
```

### Frame line for relics

```
A part of a skateboard, an object drawn alone for a game's icon.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, dust, speed lines or motion lines.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no backdrop, table, shadow, reflection, glow or smoke.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no speech balloons, no captions, no text, no letters, no numbers, no signs with writing, no signature.
```

## Character colours

- **Scuff**: Her parka is the hot fluorescent rose ink, flat, with one flat darker rose tone in its shade; its three square patches are bare paper. Her hair and her leggings are the slate key ink. Her T-shirt, her shoes and her skateboard's deck are bare paper; the arrow on the deck is the key ink, and the board's wheels are the key ink's line on paper. Her bag is flat pale grey. Her face and hands are bare paper. Nothing else on her is coloured.
- **Velvet**: His long coat, his hair, his trousers and his shoes are flat masses of the slate key ink, and the worn shine at the coat's elbows, shoulders and folds is picked out in flat pale violet. His shirt, face and hands are bare paper. His board is the key ink with pale grey trucks, and the thin line of light under it is electric ultraviolet. There is no rose and no pink anywhere on him, not in the coat's lining and not on the board.
- **Wheels**: Her jacket is a flat cyan-teal ink. Her hair is bare paper. Her scarf and the four wheels of her struts are the hot fluorescent rose ink. Her trousers, her struts and her cart are flat pale grey. Her face and hands are bare paper.
- **A trooper of the Levy**: His greatcoat is a flat dull grey-olive ink, never brown. His helmet, rifle and boots are flat pale grey and the key ink. His sack is bare paper with one pale grey tone. His face and hands are bare paper. Nothing on him is rose or violet.
- **One of the Unbending**: His plate is flat pale stone grey, chipped, with the key ink in its shade and bare paper along its lit edges. His surplice is a flat mid grey. The bell that is his hammer's head is a flat blue-green verdigris ink, a cold sea-green. Nothing on him is rose or violet.
- **A brute of the Greedyguts**: His whole skin, his face, his hands and his feet included, is a flat acid-green ink, a clear cold green and never yellow, with one flat darker green tone in its shade: no part of his skin is left paper. His bib is bare paper. His scrap plates, trousers and fork are flat pale grey and the key ink. Nothing on him is rose, violet or red.
- **An Attendant**: Its metal is flat pale silver-grey with bare paper for its shine and the key ink in its joints and eyeholes: it is plainly polished metal, never bone-white. Its coat and cap are a flat deep plum ink, a dark red-violet. Its buttons and its cap's band are flat pale lemon yellow. Its gloves are bare paper. Its broom is pale grey. Nothing on it is rose or electric violet.
