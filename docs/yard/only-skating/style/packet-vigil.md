# Only Skating: the kept style, `vigil`

The kept style of `only-skating`, picked at stage T6's third round on 2026-12-19. The owner sent the first round's
bright 1980s ink back with three words: make it grimdark (LN518), call the grim dark far future to mind more directly
(LN519), and give the metal dead weapons that read as weapons (LN520). This round the look is drawn in code by a Codex
agent (LN526): a three.js scene and an SVG interface, with no image tool, no downloaded texture, model or font, and no
binary. The art tool reads this file: `pnpm art:catalog --game only-skating vigil` takes each prompt block from the
first fence under its `###` heading (`yard/tools/art/packets.ts`). Paths are from the repository's root.

Round 4 (2026-12-19, a look-fix round) mended what three lookers found on the composed screens
(`run/results/T6/r4/p0/`): both ends of the turn drawn, status chips that are the pack's statuses, the line counted by
kind, a mark for each dark god, the top bar's gifts, debts and parts, Act 2's white light, far-future cues, the home's
gift, the run page's key, one ink a kind, the hand's states, Wheels, the wagon scene, and a table from the look's
symbols to the client's glyphs (section 14). `client/test/vigil.test.tsx` holds each.

Round 5 (2026-12-19) follows the story's new round (`docs/yard/only-skating/story/synthesis.md`, T2 rounds 4 and 5):
the four gods have names and shapes, a blessing changes her body and a debt cracks her board in its god's sign, the
offer is held out in long hands from the dark, the bar holds eight blessings and stands on every screen, the read-out
says the act's feat, and Act 4 is drawn: the pump room, the Last Park, Velvet as the last fight's foe and the Receiver.
Everything else stands as round 4 left it.

| Where | Holds |
|---|---|
| `yard/games/only-skating/client/skin/` | The look's code, where the client imports it: the palette and style paragraph, materials, the cast and its rig, the places, the pictures, the interface, the stage for composed screens, and `theatre.tsx`, the plug for the shell's 3D stage |
| `yard/games/only-skating/client/skin/render/` | `render.ts`, the render script, and the page it opens (`index.html`, `page.ts`: every shot the look draws) |
| `art-runs/yard-only-skating/final/vigil/` | The kept finals, rendered from the code: every figure in every pose, the places, the cards, the gift and the story pictures, each named as the catalog names it |
| `art-runs/yard-only-skating/style/vigil/screens/` | The composed screens the theme stop shows: screens 1 to 5, 9 and 10 are the kept style's own (9 the Last Park's fight, 10 the gods' offer in the pump room), screens 6 to 8 and 11 the same look one step beyond; `masks/` holds the figure masks of the kept screens |
| `art-runs/yard-only-skating/style/vigil/sizes/` | Every screen at 1280 x 720, where the fight draws its words smallest: shown for reading, measured by nothing |
| `art-runs/yard-only-skating/style/vigil/scenes/` | The scenes shown whole: the intro's first picture and the wagon in the gate, each with its line |
| `art-runs/yard-only-skating/style/vigil/proof/` | The cast at the stage's scale, a fight drawn with no pass over the frame, Scuff with each god's change on her close up and at a fight's size, and the four gods' shapes in the dark |
| `art-runs/yard-only-skating/style/vigil/render/` | The working renders (not committed) |
| `yard/games/only-skating/style/poses.json` | The pose plan, as data |
| `docs/yard/only-skating/style/references.json` | The references and the lines the art check holds, written by `art-runs/yard-only-skating/style/vigil/refs.mts` |

## On one page

- **The look.** A sky at war lit rose. The far guns and the burning towers light the sky from the horizon up, one
  long rose vigil lamp under a bruised slate zenith. In No Man's Land the low sky is lit white by flares and the far
  guns, and the camp's furnace fires are its only warm points (story 5.2). Everything else is a heavy dark shape cut against it: soot, wet
  slate, rust, bone and mud, a cold slate haze between the planes, and on every figure a thin rose rim along its back
  edge with a dim cold fill on its face. Warm light is small points only: candles in high windows, a furnace far off,
  sparks. Searchlights and flares are cold white. The dark gods are a crack of black edged violet, the same everywhere,
  and each god's mark is its kind of trick's symbol cut as that crack (LN624).
- **Four gods, and a bargain that looks like one (LN577, LN624).** The Carver is spin's, the Scab grind's, the Kick
  flip's and the Catch Hands's. Each is a shape past where the light reaches, and none has a colour, a number or a star
  of its own. A blessing is held out in a long hand from the dark, wrapped in a torn zine page with DON'T on it, under
  its own god's name and sign. Taken, it is on her body, one small change a god: fine forking cracks
  over one hand and arm, as in old glaze, a grey crust on an elbow and a knee with the same cracks in it, eyes that catch the dark light, fingers a joint too long. What she owes
  is in her board: one crack a debt, cut in the shape of its god's sign. Nothing on the page names a price.
- **Act 4 is drawn.** The Deep End's old pump room, with the one warm point of the act in its stove. The Last Park:
  white concrete nobody has touched, unmarked by any joint, with no light of its own but the four signs burning in its
  corners. Velvet hangs there at 1 health, where she cannot fall and no line holds her, and the Receiver is her shadow
  stood up: a Bailiff's horns on her cropped head, her long coat open over her legs, the hooked blade low.
- **Light and clothes never share a hue (L58).** Rose is the light alone, and nobody wears it. Scuff wears a
  weathered verdigris parka, the Levy a grey olive drab, the Unbending blackened iron and bone cloth, the Attendants
  charcoal slate coats over dark metal, Lord Alabaster a white frock coat, the Greedyguts their own green, the Bailiff
  a bruised violet-grey, Velvet black velvet.
- **The grim dark far future at a glance (LN519, LN269).** Giant knights in gothic plate with bell hammers as long as
  a man. Conscripts in mud-heavy greatcoats and mismatched helmets with bayonets fixed. Tall skeletons of dark metal
  with long lit-core blades. Hunched green brutes with cleavers the size of doors. A horned collector with hooked
  blades. A cathedral city, a front and a dome at a scale that dwarfs them all. Every design is the game's own
  ("Belongs to one work").
- **The far future, not a gothic 1916 (LN258, LN519, B5.25-kind).** A void ship's hull hangs in the war sky over the
  spires and the cathedral walks on machine legs; drop ships cross the sky over the city and the front; a lander lies in
  the mud of the front beside guns on tracked mounts with cable runs; conduits and lit tubes run along the dome's ribs and a cold field glows round its plinths. The
  Levy's rifles carry a power cell and a small lit sight, the knights armoured cables, pistons and a lit slit, the
  metal dead a lit core in the chest. Every cue is small and dark, so each trope still reads first.
- **What a figure holds is a weapon of its kind (LN520, LN524).** The Attendants' "plungers" are gone: each carries a
  tall staff ending in a long blade whose core is lit cold white.
- **She skates in the fight (LN258).** A fight is staged on levels. Scuff rides something she would skate (a
  handrail, the lip of a broken ramp, the pool's coping) and the foes stand on ground of their own.
- **The controls are the game's own (L61).** Energy is a skate wheel with the count on its hub. End turn is a
  kicktail cut from a battered iron plate, and says END TURN, with the ride's glyph beside it while a line is open; at
  each foe's feet a rose ring says what the line lands for there (LN501, LN502). The read-out says the act's feat and
  how many more tricks land it (LN611, LN615). The top bar stands on every screen. Panels are flat.
- **The run page is a map of the place (B5.27-run-page).** The act's place drawn across the zine's double page, dark
  and worn: her pen line behind her, the ways open dotted, a way shut scribbled over, a lifted spot a square hole on a
  chain, each stop by its kind, the boss drawn big at the far edge. The key names every mark and party face it draws.
- **One symbol for each kind of trick (LN617).** Flip is a board going over, spin an arrow going round, grind a rail, Hands an
  open hand: one drawing and one ink each (pale blue, pale gold, amber, pale olive), the same on a card, in the line's
  read-out, beside a spot's name and on a skate spot of the run page. No kind wears the gods' violet or Scuff's
  verdigris.
- **One step beyond is built too (L138).** The same code has a second setting, `beyond`: darker, nearer, heavier, more
  war in the sky. Screens 6 to 8 and 11 show it beside the kept look. Section 2.
- **Drawn in three dimensions:** every figure, weapon, board and prop, the places, the card pictures, the gift, the
  story pictures and the stash things. **Drawn as SVG and HTML:** the plates, intents, chips, the line's read-out, the
  hand's frames, Energy, End turn, the run page and the captions. Section 3.

## 1. The look

The style paragraph is the comment at the top of `yard/games/only-skating/client/skin/palette.ts`, and every module
is held to it:

> Vigil. The war burns low behind everything, one long rose vigil lamp beneath a bruised slate sky. Dust every surface
> with ash and cake the low edges in mud. Let the underside fall into night. Catch only the backs of edges in fire and
> let cold skylight pick out the tooth of wool, bruised metal, old faces and wet stone. The cloth keeps its dye. Put
> the noise of war in the distance and leave the wheel paths quiet. Only the gods cut through this light, like a rent
> in the film, black inside and seared violet at the lip.

### Colour by role

| Role | Colour | Where |
|---|---|---|
| The war's light | Rose, HSV hue 328 to 340 (never red, never orange) | The low sky of the city and the home, the rim on a back edge, a glint on wet stone. Never a cloth, never a face of a thing |
| The front's light | Cold white | No Man's Land's low sky, lit from beneath by flares and the far guns' flashes; the camp's furnace fires its only warm points |
| The fill | A dim cold slate blue | The side of a figure toward the camera, the haze |
| Warm points | Candle and furnace yellow, a few pixels each | High windows, lamps, sparks off a grind |
| Cold lights | White | Searchlights, flares, the Attendants' blade cores and eye points |
| The gods | A crack, black at its heart and violet at its edges, the same for all four | Velvet's board, the wagon's armour, the cook's cleaver, the Oathless's plate, the Bailiff's hooks and the sign of the god owed in his blade, a blessing's wrapping and the long hand that holds it; a Bailiff's Dues; each debt in her board on the top bar, a crack in the shape of its god's sign; each god's mark (`godMark` in `client/skin/ui.ts`): its kind's symbol, black edged violet, a crack through it; each god's shape in the dark (`godShape` in `client/skin/gods.ts`); the cracks in her arm and the points in her eyes; the four signs in the Last Park's corners; the Receiver's lip |
| The kinds of trick | One pale ink a kind (`kindInk`): flip pale blue, spin pale gold, grind amber, Hands pale olive | A card's strip and kind symbol, the read-out, a spot's kinds, the run page |
| The hero | Weathered verdigris | Scuff's parka, her pen on the run page, her plate's bar |
| The ground | Black wet slate, dark mud, dark stained concrete | Under the feet, calm |
| The interface | Dark iron and slate, bone letters, dull brass | Plates, the hand's frames, the controls |

Dark, never a black screen: the shadow side of a figure and the underside of a building fall near black, and the sky
band, the rims, the blades, the candles and the interface carry the picture. Every figure, card and number reads at
1024 x 768.

## 2. One step beyond, built and shown (L138)

The owner asks that a direction he gives is built as the asked step and one step beyond. Both are the same code:
`palette.ts` exports a `step` of `"asked"` or `"beyond"`, the world, the materials and the stage read it, and
`theatre.tsx` exports two settings of the shell's stage, `vigil` (asked) and `vigilBeyond`.

| | Asked (`vigil`, kept) | One step beyond (`vigilBeyond`, shown) |
|---|---|---|
| The sky | A rose band from the horizon up | A thin burning seam on the horizon, gun flashes inside the smoke, tracers, falling debris, ash coming down |
| The dark | Shadow sides near black | The broad fields lower again |
| The place | Colossal, behind the stage | Taller and nearer, looming over the stage; in the Last Park the sheet's folds nearer and the signs larger |
| The knights | 1.70 of a trooper's height | A little bigger still |
| Wear | Soot, mud, rust | Heavier soot streaks, rust, torn banners |

Screens 6, 7, 8 and 11 are the four fights one step beyond. They are shown, not kept: they carry no mask and set no line
of the references. The client can offer both, since each is one export.

## 3. What is drawn in three dimensions, and what as SVG (LN526 (6))

| Drawn in three dimensions (three.js 0.180.0, the shell's) | Drawn as SVG and HTML |
|---|---|
| Every figure, with its weapon, board, cart or wagon, on one rig a figure | Each figure's plate: name, health, block |
| The six places: ground, ledges, rails, buildings, statues, guns, the dome's ribs, the Last Park's concrete and its sheet, the pump room's pipes | Each foe's intent: a symbol and a number |
| The sky, smoke, searchlights, flares, tracers and ash (canvas textures made at run time) | Status chips: an icon and a number |
| The card pictures, the gift, the stash things | The line's read-out, the act's feat and the Grip count |
| The four gods' shapes, the long hands and the wrapped blessings they hold; the changes on Scuff's body; the sign in a Bailiff's blade; the Last Park's four signs | A blessing's plate at an offer: its god's mark and name, its name, what it gives, her board with the crack it will cost; the gods' line; the Rest's choices; DON'T and the god's name scrawled by a blot |
| The story pictures (the intro's city, the wagon in the gate) | The hand's frames, costs, names, kind and rarity marks |
| The surface wear of every material (noise made at run time) | Energy, End turn, the piles, the top bar |
| | The top bar on every screen: her debts as cracks in their gods' signs, her blessings by god |
| | The run page: the map, the roads, the stops, the key |
| | Narration and speech under a scene |

**The finish is in the materials.** The shell's stage has no pass over the frame, so the rose rim and the haze are
written into every material's shader: a rim term from the war-light's direction, and a haze by height and distance.
The render page's own pass adds only bloom, grain and a vignette, and the look holds without it:
`art-runs/yard-only-skating/style/vigil/proof/panel.no_pass` is the Act 1 fight drawn with no pass at all.

**A fight is a few dozen draws.** Each place's solids are merged by material and each figure's rigid parts by joint
(`batches.ts`): 88, 75 and 81 draws for the three fights (the draft drew 3,952, 2,477 and 2,080), and 129 thousand, 102 thousand and 81 thousand triangles.

**No file is downloaded.** Textures are canvas noise and gradients made at run time. The type is the yard's own
packages (League Gothic, Courier Prime, Source Serif 4), which the client already ships.

## 4. The places

| Act | Ground | Light | What stands there |
|---|---|---|---|
| 1, *Holy Ground* | Black wet slate on a landing of the holy stair, worn to a shine | The rose war sky behind the spires, searchlights crossing, candles in high windows, a cold slate haze low | The stair and its handrail, buttresses, bell towers, statues of armoured giants many storeys tall, torn plain banners, chains; a void ship's dark hull low in the war sky, rows of small lit ports along it; the cathedral on legs, its legs and pistons a machine |
| 2, *No Man's Land* | Dark churned mud and puddles | A low cloud lit cold white from beneath by hanging flares and the far guns' flashes, the zenith bruised slate; the camp's furnace fires the only warm points | Gun barrels the size of towers on tracked mounts with cable runs and lit couplings, a searchlight on a pylon, a fallen lander, a sandbag parapet, wire on stakes, old bone, the flyover's broken end, a broken concrete ramp at a crater's rim |
| 3, *The Deep End* | Dark stained concrete and old tiles, the pool's bowl in shadow | Black ribs close overhead, and between them whole panels painted as a noon sky: even, cold and shadowless, a dim clean blue kept like new, the only blue sky left. No war sky reaches inside. The Attendants' blades are the brightest cold light | The pool and its coping, plinths behind ropes on brass posts, each in a cold field's glow; conduits and lit tubes along the ribs |
| 4, *Private Collection*: the Last Park | White, unmarked concrete, perfectly smooth, the palest ground in the game, falling off into black; no joint runs down its banks, so no line ends at a figure (T6 r5, the referee's finding 1) | None of its own (story 5.2): the four gods' signs burn in dark light in its four corners, and the cracks; no war sky, no rose, no warm point | A stair set with a rail, a bowl and a ramp in one piece; the white dust sheet slid off it, in heavy folds round its edge |
| 4, *Private Collection*: the pump room | Dark iron plate and old tiles | The stove's small fire, the one warm point of the act; everything past its reach is the dark the god stands in | Iron pipes and valves, the iron stove, a sleeping bag on a hook that has never been unrolled, an old board on the wall with its tail worn through, a blot of ink over the stove in the shape of Hands' sign |
| Home | Under the oldest rail in the city | As Act 1, nearer | The iron rail on its posts, the stash under it |

The ground where figures stand is calm in every place: the detail is above and behind them. The catalog's keys are
`bg.city.stair`, `bg.front.trench`, `bg.dome.pool`, `bg.city.rail`, `bg.park.last` and `bg.park.pump`. The look's
names for the places are `places` in `client/skin/world.ts`: the last two are `last-park` and `pump-room`.

**A fight is staged on levels.** Scuff rides a rail, a lip or the coping, and each foe stands on a step, a plinth or
a rim of its own; the plates stay on one row under the stage. The shell gives each figure its own feet point
(`StageFigure.feet`). As composed, in shares of the stage's width and height from its top left:

| Fight | Figure | x | y |
|---|---|---|---|
| 1, *Holy Ground* | Scuff, on the stair's handrail | 0.165 | 0.613 |
| | Trooper | 0.460 | 0.738 |
| | Sergeant, on a step | 0.638 | 0.683 |
| | Unbending Sentry | 0.860 | 0.728 |
| 2, *No Man's Land* | Scuff, on the lip of a broken ramp | 0.165 | 0.639 |
| | Greedygut | 0.549 | 0.740 |
| | Bailiff, on the crater's far rim | 0.850 | 0.654 |
| 3, *The Deep End* | Scuff, on the pool's coping | 0.165 | 0.625 |
| | Attendant | 0.435 | 0.721 |
| | Lord Alabaster, on a plinth | 0.630 | 0.654 |
| | Gallery Attendant | 0.861 | 0.735 |
| 4, *The Last Park* | Scuff, on the stair set's rail | 0.157 | 0.560 |
| | Velvet, hanging a finger above the floor | 0.603 | 0.726 |
| | Bailiff, on the bank's coping | 0.380 | 0.524 |
| | Bailiff, on the ramp's lip | 0.817 | 0.540 |

These are where wheels and soles touch the set. The shell centres a figure above the point it is given, so what the
slice passes as `StageFigure.feet` is this contact lowered by 0.07 of the figure's drawn height, with its height the
figure's size on the stage divided by 0.92. As shares of the stage's height: Scuff 0.279 tall, a Trooper 0.358, an
Unbending Sentry 0.615, a Greedygut 0.586, a Bailiff 0.526, an Attendant 0.483, Lord Alabaster 0.494. The rigs carry
the scale between parties themselves. In the cast's own unit (`heights` in `client/skin/pictures.ts`, a trooper 1)
Velvet is 1.14, a Bailiff 1.47, a knight 1.72 and the Receiver 1.95.

## 5. The cast

One rig a figure, posed, so a figure is the same in every picture of it. A trooper is the unit of height.

| Figure | Keys | Known at a glance by | Holds |
|---|---|---|---|
| **Scuff**, the hero | `hero`, `player` | A small, slight young woman in her twenties, grown in her face and build, the smallest fighter, in a weathered verdigris parka too big for her, a bag with the zine across her back, always on her board; on her body the change of each god whose blessing she holds | Her board |
| **Velvet**, the villain | `villain`, `velvet` | A tall, thin woman with a young face and old eyes, short dark hair in a woman's crop, a long black velvet coat worn shiny and cut to her waist, an old perfect board that hangs a finger above the ground with the gods' crack in it; in the last fight all air, her wheels never on the floor | Nothing: Velvet sells |
| **The Receiver**, the last boss | `receiver`, `holder` | Velvet's shadow stood up off the floor: flat black, her narrow shoulders drawn out tall and wrong, her own cropped head with a Bailiff's horns (the collectors' kin), her long coat fitted at the waist and open from it to mid-calf over two legs that run down into the shadow it stood up from, two violet points for eyes, the gods' violet along one edge | One hooked blade, held low and forward with its point to the foe; the other hand empty |
| **Wheels** | `mentor`, `wheels` | A small old woman with short pale hair and spectacles, a faded sulphur shawl over her shoulders, her legs ending below the knee in struts on skate wheels; her cart of boards stands beside her, a thing of its own | Her cart's handle |
| **The Levy** | `trooper`, `sergeant`, `front_trooper`, `deep_trooper` | Tired young faces under mismatched dented helmets, long mud-heavy greatcoats in grey olive drab, empty sacks | Long bolt rifles with bayonets fixed, a power cell clamped on and a small lit sight |
| **The Unbending** | `knight`, `knight_captain`, `oathless` | Giants in scarred, blackened gothic plate, 1.70 of a trooper's height and more than twice his width, a smooth bell helm with one slit lit cold, a torn bone tabard, armoured cables at the joints and neck, pistons at the elbows | A bell-headed war hammer as long as a man |
| **The Attendants** | `attendant`, `crater_attendant`, `deep_attendant` | Tall skeletons of dark, ancient metal in long charcoal museum guards' coats, cold white points for eyes, a lit core in the chest | A tall staff ending in a long blade with a core lit cold white, a conduit up the staff |
| **Lord Alabaster** | `lord` | A very tall, stooped old man, white and smooth as porcelain, bald, in a wide pleated ruff and a long white coat, the end of a pale blue satin train over one arm | A long thin rod with a little carved white hand at its tip |
| **The Greedyguts** | `brute`, `cook` | Huge, hunched and green, a heavy jaw with tusks, scrap armour, a stained bib | A cleaver the size of a door, a meat hook on a chain |
| **A Bailiff** | `bailiff` | Horned, hooved and tailed, a long dark coat, bruised violet-grey skin | Two long hooked blades edged in the gods' violet, the sign of the god owed cut into the flat of one |
| **The Pay Wagon** | `pay_wagon` | A strongbox on tracks with a cannon on top and the gods' crack across its armour | Its cannon |

Each id of a built party has its own mark: the Sergeant a whistle on a cord and a pistol at his belt; the Front
Trooper mud to the chest and a netted helmet; the Footsore Trooper bandaged feet and his rifle as a crutch; the
Unbending Captain a head taller in a heavy cloak; the Oathless Knight plate split with the gods' cracks and a sword
gone black along its edge; the Crater Attendant mud to the knees and a torn coat; the Gallery Attendant a peaked cap
with a plain band and white gloves; Suet the Cook half as big again as a Greedygut, in an apron, the gods' crack in
his cleaver.

**The knights' weight (LN553).** The story's glance calls them "as tall and narrow as a cathedral's pillars". LN519
asks for the trope's weight, which a player knows by its bulk, so they are built massive.

**Velvet is a woman, in the story and in the look (LN629).** The figure reads as one at a glance: a tall, thin woman
with a fine face and old, tired eyes, short dark hair in a side-parted crop, narrow shoulders, the black velvet coat
fitted at the waist and falling to her shins, her feet close and a hand on her hip.

**Scuff is a grown woman (LN629).** She is small and slight, in her twenties, and the smallest fighter. Her head, for
her height above her board, is no larger than the grown cast's, and her face and eyes are a grown woman's
(`client/test/vigil.test.tsx`). The owner's secret ending has her and Velvet kiss (LN622).

**A blessing is on her body (LN577; story 3.3).** `makeCast(key, rank, step, close, gods)` takes the gods on a figure
by their kinds. For Scuff they are the blessings she holds, and each god changes her once, however many of its
blessings she holds, for as long as she holds one. Each change is small, clear and never gory, and no god's sign is
drawn on her:

| God | Its change, a group of her rig |
|---|---|
| The Carver (spin) | `change:spin` (`client/skin/cracks.ts`): fine forking cracks from the back of one hand over the elbow up to the shoulder, over skin, bandage and cloth alike, with small islands between them as in old glaze: a dark gap with the violet light deep in it. Never a cut, and no line that goes the way the arm goes longer than a third of the forearm (the owner's side, 2026-12-24, ADDENDUM-424) |
| The Scab (grind) | `change:grind`: a grey crust, as hard as plate, over one elbow and one knee and spreading past them: a matte, cool grey shell in broad lumps, chipped at its edge, in it the same cracks as the Carver's, with less of their light on it, so that it stays grey |
| The Kick (flip) | `change:flip`: her eyes catch the dark light, two violet points whose light fills the sockets |
| The Catch (Hands) | `change:hands`: her fingers a joint too long, long and thin past her gloves, black with the violet at the knuckles, like the Catch's own hands |

A second blessing of one god does not deepen its change: the count of a god's blessings is the bar's to say. In every
composed fight she wears the changes of the blessings its bar shows. `proof/panel.changes` is Scuff unblessed, with
each change, and with all four. Each change must read at the size she stands in a fight, about 135 pixels tall at
1024 x 768 (T6 r5, the referee's finding 2), so the eyes, the cracks in her arm and in the crust are drawn bolder at the
stage's detail than close up. `proof/panel.changes_fight` holds that: Scuff at a fight's size in her riding pose, on
the slate behind her in Acts 1 to 3 and on the Last Park's concrete, unblessed, with each change, unblessed again as the
measure's check, and with all four (`client/skin/render/sizes.ts` `CHANGES_AT_FIGHT`). The client's test compares each
blessed figure with the unblessed one beside it.

**Velvet in the last fight, and the Receiver (story 7.4; LN614, LN620).** Velvet has three more moves: `attack` and
`hit`, all air, and `hang`, the story's picture of her at 1 health: hanging in the air with her head down and her arms
loose, her board a finger above the floor, nothing holding her up. The Receiver is no bigger Bailiff. A Bailiff is a
horned, hooved, tailed man in a coat with two hooks; the Receiver is a woman's shadow, with no skin, no hooves and no
tail, one blade, and a pool of shadow where its feet would be. It wears the Bailiffs' own horns, as their kin, on her
cropped head, and nothing of an animated film's horned dark fairy: no tall horns curving up and in, no robe to the
floor, no staff held upright, no high collar (T6 r5, the referee's finding 3). Its coat is a long coat open over its
legs, and its hooked blade is held low and forward, as a blade.

**A Bailiff wears the sign of the god owed (story 6.5).** Given a god, his rig cuts that god's sign into the flat of
his blade (`sign:<kind>`). In the Last Park the Bailiffs come on Velvet's account and wear the Catch's.

**Velvet's shadow (story 7.5), in pictures only.** At the home it lies on the flags under the rail, plainly bigger
than she is (`velvet-shadow`). The later pictures of it, horned in the firelight on the front and up to the ribs in
the dome, are scenes of a later stage; the Receiver's rig is what it stands up into.

**Twelve parties are plain stand-ins.** `makeCast` answers every key the client asks, and an id whose party is not
built draws a plain figure in place of throwing: `provost`, `sister`, `wright`, `marshal`, `shrine_walker`, `crawler`,
`owing`, `privateer`, `huntsman`, `swarm_mother`, `mummer`, `seer`. The stage that builds each holds it to this table:

| Party | Known at a glance by | Barred |
|---|---|---|
| The Provosts | Peaked caps, long black leather coats, a whistle, a heavy pistol drawn | No badge on the cap |
| The Sisters of the Stair | Tall starched white headdresses over black plate, door-shaped shields, long swords, a hand bell | No fleur-de-lis |
| The Wrights | Hooded robes of soot-grey wool over iron bodies, brass hands, a cutter or a clamp held in each hand, smoking censers | No rust-red robe, no tendrils, no jointed arms beyond their own two, no cog-and-skull |
| The Teeming | Pale grey crawling things in thousands, chewing the concrete | No named swarm's forms |
| The Bought | Skaters who wear the gods' changes, the same four Scuff can: the floating man's fingers a joint too long, the circling skater's eyes two violet points | Never gory; no sign of a god on a body |
| The Licensed | Long coats, a stamped paper waved in one hand, a cutlass or heavy pistol | No seal on a ribbon |
| The Huntsman | Tall, bare-faced, a long gun, a string of skate wheels hung across the chest | No film hunter's mask or visor, no net, no trophy belt, no skull trophies |
| The Mummers | Ragged painted masks, a cart stage, bells, thin blades they dance with | No shimmering suit that blurs, no acrobat's leaps |
| The Forewarned | Tall and thin, long masks with the eyeholes too high, long thin glaives | No setting's elf helms |

## 6. The fight screen (L61)

A composed fight is data (`FightState`, `fights` in `client/skin/ui.ts`: every number a stand-in for the pack's) drawn
by one pure function, `fightOverlay`. Each mark it draws is tagged `data-mark`, which draws nothing and lets the tests
read what is on the screen.

- **A plate under each figure:** its name, its health on a bar, its block. Under it its chips, each an icon and a
  number, never a word: a foe's chips are the pack's own statuses (Ridden `closing`, Rattled, Slowed, Dues, Strongbox),
  each a drawing no intent, want, Block or kind of trick wears. A Bailiff's Dues is the gods' crack: a black ring split
  by a violet crack, with no gold in it. Scuff's chip is the turns her line has ridden.
- **An intent over each foe:** the pack's move it stands for, part by part: a hit is a blade and its number, Block a
  shield and its number, and a move's other parts by their own symbols: the sack only on a hit that takes coin (the
  Levy's want), the jaw only on the bite that eats (the brutes'), the floor's polish, rope and heave (the keepers'). A
  plain hit wears no want.
- **Both ends of the turn (LN501, LN502).** While a line is open, a rose ring at each foe's feet says what the line
  lands for on that foe, and the kicktail carries the ride's glyph beside END TURN: the turn ends by a landing or by
  riding on. The kicktail says END TURN whatever the line (the bible's `fight/end-turn`).
- **The line's read-out over the hand:** the line's worth, and each of the four kinds always, once, with four pips:
  how far it has built toward its Ultimate at four of a kind (LN509). It names no 720. Grip is a count of its own
  beside it, a closed fist and a number (LN600).
- **The act's feat (LN611, LN615).** Beside the read-out stands the feat that lets the next debt go, by the screen's
  own name for it (Ultimate or Hat Trick in Act 1, 4x4 in Act 2, Emperor's Own Groove in Act 3, and the 8x4 in the
  Last Park), with how many more tricks land it. A feat the line already holds reads as reached. In the Last Park the
  four kinds count to eight (LN621). The names and the sizes are the story's and the rules'; the look draws the name
  and the number, and no sentence.
- **Skate with her (LN621, LN622).** In the Last Park, while Velvet hangs at 1 health on a run that has earned it, a
  second control stands beside END TURN, as plain and flat as the kicktail. Nothing on the screen says what it does.
- **The top bar, on every screen:** the act and its place, the spot's name with the symbol of each kind it helps
  (LN616), her health, coin, cans, board parts, what she owes the gods, the blessings she holds, the deck and the map.
  What she owes is her board, with one crack of dark light for each debt, cut in the shape of its god's sign, and the
  count. Her blessings are one mark a god, the god's own, with how many of that god's she holds: four marks carry all
  eight a run can hold (LN612). A page that is no fight (the run page, the home, a Rest) carries the same bar, with
  where she is in the spot's place (`RunState`, `runs` in `client/skin/ui.ts`).
- **One symbol and one ink for each kind of trick (LN617),** the same everywhere the kind is shown: **flip** a
  board going over in pale blue, **spin** an arrow going round in pale gold, **grind** a rail on two posts in amber, **Hands**
  an open hand in pale olive. A trick of no kind carries none.
- **The four dark gods (LN624).** Spin is the Carver's, the god of slaughter; grind the Scab's, the god of rot; flip
  the Kick's, the god of excess; Hands the Catch's, the god of schemes (`godNames`; the bible's `gods` holds the
  strings). Each god's mark is its kind's own symbol cut as the gods' crack, black at heart, edged violet, a crack
  through it: four marks in one treatment, with no star, rune or colour of a god. A blessing shows its own god's name
  beside that mark wherever it is offered.
- **The hand:** five cards, each with its picture, cost, name, its kind's symbol on a strip of its kind's ink, and a
  rarity mark that is a shape set into the frame (a circle, a triangle, a diamond), so it reads in grey. A card too
  dear for the energy left is dimmed and its cost ring dashed. A card that takes a foe, held, stands raised above the
  hand, and each foe it can go to wears a target mark (LN503). The frames are dark iron and slate.
- **Energy** is a skate wheel in a brass ring with the count on its hub and the word Energy under it. The piles carry
  their words. Panels are flat: no bevel, no gloss.

## 7. The run page and the home (B5.27-run-page)

- **The run** is the zine's double page as a map of the act's place: for Act 1 the cathedral city, its streets the
  roads between the stops, the river down the binding. Her pen line is solid behind her, in her verdigris. The ways
  open are dotted. A way shut is scribbled over, and a stop passed is struck out with a cross, which no stop's own
  mark is. A spot the lord has lifted is a square hole with a chain drawn up from it. Each stop is drawn by its kind:
  a Fight by its party's face, with the symbol of the kind of trick its spot helps beside it; a Hard fight ringed
  twice and wearing its own party's face; Stash a crate under a rail; Rest a sleeping bag; Shop a wheel. The boss is
  drawn big at the far edge. Scuff is drawn at the stop she is on. The key runs along the bottom margin in the game's
  plain words and names every mark the page draws: Fight, Hard fight, Stash, Rest, Shop, Boss, Lifted, Scuff, each
  party's face by its name (The Levy, The Attendants, The Unbending) and the four kinds. The page is soot-dark,
  water-stained and burnt at its edges, with a few small stains clear of the stops, never a bright sheet.
- **The home** is under the oldest rail: Velvet seated on the iron rail with the board hanging under her feet, her
  shadow on the flags bigger than she is, Scuff on her board, and Wheels with her cart beside it, and under the rail
  the stash: three things left by earlier skaters and a fourth, a god's blessing, wrapped in a dark torn page tied with
  string, no bow, the gods' crack leaking through the paper, and DON'T scrawled on it in old bone ink. A long hand
  holds it out from the dark under the rail, and the Carver, Act 1's god, is a shape past the rail's light. Its label
  carries its own god's mark and name, and the god's line stands over it in the gods' lower case (LN577).
- **The gods' offer at a Rest (screen 10; LN577, LN614; story 3.3, 6.5).** The pump room, Act 4's one Rest. Scuff
  stands by the stove. The rest of the room is the dark, where the Catch is, the act's god: many long hands. Two of
  them hold the last two blessings out into the stove's light, each wrapped as the stash's is. Over them is the god's
  line, in lower case, in the gods' violet. Under each is a flat plate: its own god's mark and name, the blessing's
  name, what it gives, and its price as a picture, her board with one more crack in that god's sign. No word on the
  page names a price. The Rest's own choices stand apart: Rest, Fix the board, and Walk on, plainly a way past
  (LN597). On the wall over the stove is the blot in Hands' sign, with the Catch written beside it and DON'T over it.
- **The scenes** each end in the shell's Continue, drawn as a small iron plate at the caption's right. The wagon in
  the gate shows the two who speak, Scuff and Wheels, from behind in the near foreground, looking at the glowing
  wagon, and Velvet small beyond it, skating off.

## 8. Motion, and the pose plan

Every move is code (`poses.ts`): a pose is a set of joint targets, and a move is a list of poses at times. The plan
as data is `yard/games/only-skating/style/poses.json`.

| Who | Poses | Moves, with the contact frame |
|---|---|---|
| Scuff | `idle`, `roll`, `pop`, `spin`, `grab`, `grind`, `land`, `attack`, `hit`, `defeat`, and `flip` | ollie: roll, land, pop at 0.24, grab at 0.5, land at 0.84. flip: pop at 0.21, flip at 0.49, land at 0.78. grind: pop at 0.19, grind from 0.32 to 0.83, land. spin: pop, spin at 0.4, land at 0.9 |
| Every foe | `idle`, `attack`, `hit`, `recover`, `defeat` | strike: idle, attack at 0.36 (the contact frame: the blade, hammer, bayonet or cleaver at the point of contact), recover at 0.64, idle |
| Velvet | `idle`, `sit`, `attack`, `hit`, and `hang` | |
| The Receiver | `idle`, `attack`, `hit`, `recover`, `defeat` | strike, as every foe: the hooked blade at the contact frame |
| The Levy's column | `march` | |

- `makeCast(key)` gives `{ root, animate(time, attack, hit) }`, a pure function of its arguments, so a replay draws
  the same twice. `attack` blends toward the contact frame and `hit` toward the recoil, as the shell's stage asks.
- A hit throws the whole body: a hit trooper goes over backwards, a hit knight rocks back on his heels with the
  hammer swinging wide. Idle, attack and hit are three silhouettes.
- **Rendered as pictures:** every foe in `idle`, `attack` and `hit`, the Receiver among them; Scuff in ten poses;
  Velvet standing, seated, in `attack`, `hit` and `hang`; Wheels. In the figures alone one figure is one scale and one feet line in every pose.
- **Not yet on the shell's stage:** the stage hands the cast time, attack and hit and never the pose's name, so on
  it every trick is one blend into `attack` (ask `T6-cinema-pose`).

## 9. Tools, and how to make everything again

No picture is painted and no image tool is used. Later stages use these and add no pipeline of their own (P13):

1. **Change the look** in `yard/games/only-skating/client/skin/`. The Codex agent draws it (LN493); a brief to it
   carries this packet's section 1, the "Belongs to one work" table, and the faults seen in the renders.
2. **Render:** from `yard/`, `node games/only-skating/client/skin/render/render.ts` (all shots; `--only id,id` or
   `--kinds screen` for some). It opens the page in headless Chromium with the SOFTWARE flags of
   `yard/loops/picture-diff.ts`, in the machine's browser slot, and writes `art-runs/yard-only-skating/style/vigil/
   render/`. The composed screens are shot at 2560 x 1440 and 1024 x 768, the size grid's largest and smallest, and at
   1280 x 720, where the fight draws its words smallest (0.745 of their size), for reading only
   (`client/skin/render/sizes.ts`). The full set, 120 shots and 22 masks, took 263 seconds on a loaded machine.
3. **Keep:** `python3 art-runs/yard-only-skating/style/vigil/keep.py` copies the renders to the finals, the screens,
   the scenes and the proofs (`--check` says whether they are current). It puts the 1280 x 720 screens in `sizes/`:
   no mask, no line of the references. Which screens are the kept style's own is its `OWN` list, by number.
4. **Measure:** from `yard/`, `pnpm yard art check ../art-runs/yard-only-skating/final/vigil --game only-skating`,
   the same on `style/vigil/screens`, and `pnpm yard check --stage T6 --game only-skating`.
5. **Record the references again** when the kept screens change:
   `node art-runs/yard-only-skating/style/vigil/refs.mts`.
6. **Typecheck:** `node_modules/.bin/tsc -p games/only-skating/client` from `yard/`.

A sandboxed agent cannot start Chromium, so the seat ran the render script for it from a request folder (ask
`T6-sandbox-render`).

## 10. The measures

`pnpm yard art check` on the kept finals and the kept screens, beside the game's references. Each line's number is
the references file's or `yard/harness/targets.ts`'s, read there.

| Reading | Kept (`vigil`) | Line |
|---|---|---|
| The cast (64 figures): red plus orange | 0.7% | at most the references': pass |
| The cast's lead hue | rose 2.9% (azure 2.3%, cyan 1.8%, yellow 1.4%, lime 1.2%, violet 1.2%) | not orange, not red |
| The cast's near-black (printed, deciding nothing) | 42.3%: the Receiver and Velvet's three poses are dark figures | the references hold 32.2% |
| The cast's chroma | 10.0 | inside the references' band: pass |
| The cast's strong colour | 12.1% | the floor (10.8%) is this cast's own, its mean less two standard errors |
| The busiest plate's figure band | 4.7% (`bg.front.trench`) | under the accepted plates' busiest: pass |
| Consistency | 64 figures, 0 faults | pass |
| Kept screens (1 to 5, 9 and 10): hues held | 4.02 to 7.02 | over the accepted screens' least: pass |
| Kept screens: figure band | at most 11.8% at 1024 wide, 10.5% at 2560 wide | under the accepted screens' at each width: pass |
| Kept screens: strong colour | 6.9% to 16.6% | the least is this style's own floor: the Last Park's fight at 2560 wide, a dark place lit by the gods' violet alone |
| One step beyond (6 to 8 and 11): hues, figure band, strong colour | 3.98 to 6.52; at most 11.5% and 9.7%; 6.8% to 12.8% | hues and band pass; the Last Park one step beyond at 2560 wide reads 6.8%, a tenth of a point under the kept screens' least, which is the same fight a step lighter |
| Scenes: hues, figure band | 2.58 to 6.91; at most 20.3% | pass |
| Outline: the weakest figure on a kept screen | a median of 25.2; at most 13.5% of an edge under 10 | this style's own line, read on its kept screens: 42 figures on 14 screens |
| A fight's stage, mean lightness at 1024 x 768 | 25 to 26 in Acts 1 to 3, 28.8 in the Last Park, 20.5 at the offer; one step beyond 20 to 22, and 26.4 in the Last Park | the draft read 36, 37 and 52 |
| Act 2's low sky (`bg.front.trench`, the art check's colour method) | rose and magenta 0% of the top quarter's tinted pixels; white light 2.1% of the top half; warm points 0.14% of the place | the test's lines: under 25%, over 1.5%, over 0.03% |
| Act 4's places, alone (the art check's colour method) | `bg.park.last`: red, orange and rose 0% of its tinted pixels, no bright warm point, mean L* 14.3: lit by the four signs only. `bg.park.pump`: bright warm points 0.16% of the place, the stove; mean L* 12.9 | the test's lines: under 10%, under 0.01%, under 40; over 0.03%, under 40 |

- **The stage's gate passes:** `art.hue-spread` (64 examined), `art.public-paths` (200), `art.vibrancy-and-busyness` (70).
- **`coverage` fails, as it does for every style sample:** the pool asks 179 keys and the style stage draws 64 figures,
  6 places, 5 cards and a gift. Twelve foes' parties, nine faces, 28 cards, 12 board parts and 44 places are a later
  stage's.
- **The outline part faults screens 6 to 8 and 11** for having no mask: the step beyond is shown, not kept, and sets no line.
- **Beside the yard's other looks (LN526 (5)).** No harness tool measures this (ask `T6-look-near`). Read by hand on
  each look's kept finals with the art check's `measure.py`, two ways, the line being delve's `voxel` to beast's
  `gloss`:

| Look | Distance, absolute shares (line 0.652) | Distance, hue mix (line 1.046) |
|---|---|---|
| `vigil` to delve's `voxel` | 1.100 | 1.131 |
| `vigil` to beast's `gloss` | 0.750 | 1.002 |
| `vigil` to last-train's `night-line` | 0.612 | 0.978 |
| `vigil` to the first game's `B` | 0.523 | 1.185 |

  *Absolute shares* is the sum of differences over the twelve hue bands' shares of all pixels and the near-black
  share. *Hue mix* is the same over each band's share of the saturated pixels alone. On absolute shares every dark,
  muted look reads near every other. By eye a rose war sky over slate with heavy 3D figures is none of the four:
  delve is blue cubes, beast flat cyan gloss, last-train a violet night line, the first game orange pulp. Neither
  reading is the harness's.

## 11. What it costs, and what the tool did badly

**The drawing.** A Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) drew the look. The draft took three rounds
(174 minutes). The pick took three more on one fresh thread, round 4's look-fix three more on another, and round 5,
which follows the story's new round, three more on a third, round 5's fixer three more on a fourth, and the slice
(T7 r5) three more on a fifth, each briefed with the faults seen in the last renders (input tokens are the thread's
running total):

| Round | Wall clock | Input tokens (cached) | Output tokens | What it did |
|---|---|---|---|---|
| Pick 1 | 34 min | 24.0 M (23.6 M) | 66 k | The judges' mends, the grafts from the two looks set aside, every foe id, one step beyond |
| Pick 2 | 28 min | 50.0 M (49.1 M) | 109 k | One scale a figure, a thin rim, a small Scuff, Velvet, dark haze, the run page's inks, iron frames, the kinds' symbols |
| Pick 3 | 15 min | 59.7 M (58.6 M) | 132 k | The referee's five: Scuff grown, Velvet a woman at a glance, the Attendants' keep-off plate, the dome whole under its painted noon, the brutes' plates plain |
| Look 4a | 20 min | 15.5 M (15.2 M) | 36 k | The lookers' 16 items, on a fresh thread (sections 6 and 7 as they stand) |
| Look 4b | 10 min | 23.3 M (22.8 M) | 51 k | Act 1's hull and walker into the fight's frame, Slowed a weight, the wagon's crack, the gift's DON'T dimmer |
| Look 4c | 4 min | 26.6 M (26.1 M) | 56 k | The wagon scene's band at 1024 wide, 22.9% to 20.3%: plainer gate masonry |
| Story 5a | 39 min | 21.4 M (21.1 M) | 54 k | The story's twelve, on a fresh thread: the changes on her body, the gods' shapes and the offer, debts in their gods' signs, eight blessings in the bar, the bar on every screen, Act 4's two places and its fight, the feat, Velvet's fight poses, the Receiver, the Bailiff's sign, Velvet's shadow, drop ships |
| Story 5b | 74 min | 35.6 M (34.7 M) | 89 k | Ten mends the seat saw: the signs into the park, the park a park, hands that read as hands, smaller changes, a feat that reads, one face for the gods, the bar's air, the pump room's light, a heavier Receiver, blunter ships |
| Story 5c | 90 min, stopped at its limit | not reported | not reported | The Last Park lit by the gods alone, and screen 1's band off its line (12.1% to 11.8%). It was stopped before its own last render and message; the seat rendered and measured what it left |
| Fix 5a | 13 min | 9.4 M (9.2 M) | 23 k | The referee's three, on a fresh thread: the Last Park's joints off its banks, her four changes bold enough to read at a fight's size, the Receiver with a Bailiff's horns, a split coat over legs and the blade low |
| Fix 5b | 16 min | 18.9 M (18.6 M) | 47 k | Four the seat saw: the no-pass panel following the fights, the Receiver's coat a long coat and not shorts, the crust no longer ice, the cut's black heart |
| Fix 5c | 13 min | 29.3 M (28.6 M) | 64 k | The crust a hard grey shell, no longer fur |
| Slice 7a | 30 min | 13.8 M (13.5 M) | 35 k | T7 r5, on a fresh thread, the Theatre on the client's real layout (section 15): the world by the plate key, Scuff's gods and a Bailiff's god off their keys, the front's ships, the shell's dust as ash, a move for every card |
| Slice 7b | 22 min | 26.9 M (26.3 M) | 66 k | Her board on the handrail, the ramp's lip and the coping at every aspect from 1.7 to 4, proved by projection first |
| Slice 7c | 12 min | 33.9 M (33.2 M) | 77 k | Each figure on the Theatre at the layout's height, as the 2D stage draws it (the Cook had run off the stage's top) |

The image plan spent nothing: no picture was generated.

**The render.** Software GL in one browser slot: 119 shots and 22 masks in 142 to 263 seconds, by the machine's load.

**At the full count.** Rendering every key the pool asks is minutes. Drawing them is the cost: twelve parties are
stand-ins (two or three rounds to build their rigs from the glance table), 28 more card pictures (the same rig at the
tricks' spots: one round), 12 board parts (one round), the places as variations of the six grounds (one round), nine
faces (one round), and the endings' pictures, Velvet old among them (one round): six to eight rounds of about half an
hour to an hour, each on a fresh thread.

**What the tool did badly.**

- Its first figures were clean toys under front light. It takes "dark" as a grade over the frame unless told to put
  the light in the materials.
- It let the rose light onto cloth three times (coat linings, the Levy's column, chains) until the rim was made thin.
- It drew a pale fog bank across every place to buy the figures their outline, and had to be told to make it dark.
- It rescaled a figure between its poses to fit a fixed canvas.
- It sat Velvet on air twice before building the rail.
- Faces and hands still show the primitives they are built from, and small kit (the Sergeant's whistle) does not read
  at 1024 x 768.
- A long thread slows: brief a fresh thread from the notes for each batch. Round 5's third turn, on a thread 36 M
  tokens long, spent ninety minutes on two small mends and was stopped at its limit.
- It built the long hands as strings of beads, Scuff's crust as boulders and her longer fingers as claws, and set the
  Last Park's four signs at the corners of the frame like buttons, until told what each should read as.
- It lights a figure's ground with a pool that has no source. Name every light's source in the brief.
- Told to keep a picture byte for byte that the change should reach, it adds a special case to keep it. List only the
  pictures the change cannot reach.
- It drew a coat's open skirts as shorts, and a grey crust first as white ice and then as fur, until told what each
  read as.

**What it did well.** Weapons read as weapons from the first render. It measured its own renders against the lines,
merged 3,952 draws to 88 without changing a picture, checked its own rigs in every pose, stayed in its paths, and
never touched the render script.

## 12. What the shell's stage lacks

The look is written to the shell's plug (`Cinema`), and four things the shell does not do yet are asked of the
harness. Until they are answered the composed screens are drawn by the look's own stage on the shell's camera pair.

| Ask | What is missing | Until then |
|---|---|---|
| `T6-cinema-pose` | The pose's name is never handed to the cast | Every trick is one blend into `attack` on the 3D stage |
| `T6-cinema-colours` | A cyan glow behind every foe, warm flashes and rings and a hemisphere light in fixed colours; dimming by material colour, which these shaders do not read | The shell's stage puts its own colours over the look |
| `T6-cinema-pass` | No pass over the frame | Bloom, grain and the vignette are left out; the rim and the haze are in the materials and stay |
| `T6-sandbox-render` | No harness route renders a code-drawn look | The look's own `render.ts` |
| `T6-look-near` | No measure of how near two looks are (LN526 (5)) | Section 10's reading, by hand |

## Belongs to one work, and how each is held off

From the research's belongs lists (`docs/yard/only-skating/research/belongs/`: `grimdark`, `xenos`, `chaos`, `look`)
and LN281. Every brief to the Codex agent carried this list, and every figure was looked at against it. No name,
insignia, emblem, heraldry or model of Games Workshop's is copied, and no figure is a copy of one of its characters or
kits (LN266, LN272, B5.26-send-up).

Each row's look is quoted in the row's own words. "Takes" names what the figure shares with that look, each a cue
the row's `instead` (or an owner's row) gives to the trope; "Leaves off" is the rest.

| Row | Its look, in the row's words | Takes | Leaves off |
|---|---|---|---|
| grimdark-9 | The Space Marines and the word battle-brother: a name, not a look | The Unbending are armoured giants under a name of their own | The name and the word |
| grimdark-11, LN281 | "a giant in ceramite plate: rounded shoulder guards with a chapter badge, a two-headed eagle across the chest, wax purity seals with parchment strips, a backpack, a bolter" | The Unbending: giants in plate with a helm that hides the face ("a helmet that hides the face", the trope's), layered gothic plates close to the body, a smooth bell helm with one slit, a plain torn bone tabard, a bell-headed war hammer | Rounded shoulder guards, any badge, the eagle, seals and parchment, a backpack, any boxy rifle; LN281's grilled or beaked helm, numerals and heraldry |
| grimdark-36 | "a two-headed eagle with spread wings, on armour, banners and buildings; a winged skull beside it" | Nothing: the only signs in the game are the gods' crack and the gods' four marks, each a kind of trick's symbol cut as that crack | Every eagle and winged skull |
| grimdark-14 | "Cadian helmet with flak breastplate and shoulder plates and a lasgun; Krieg's gas mask and dark greatcoat" | The Levy: long greatcoats and steel helmets ("steel helmets, greatcoats and gas masks are the trench armies' and are history"), mismatched and dented, rifles with bayonets | The flak breastplate and shoulder plates, the lasgun, the gas mask; their coats are grey olive drab, faces bare |
| grimdark-18, LN553 | "rust-red robes over a body of machine parts, mechadendrites, the Cog Mechanicum sigil" | Not built. The glance table gives the Wrights robes over iron bodies ("robes and cybernetics are the trope's") in soot-grey wool with brass hands, their tools held in the hand | Rust red, tendrils, any jointed arm beyond their own two, the cog-and-skull |
| grimdark-20 | "power armour with the Sisterhood's fleur-de-lis on the helm" | Not built | The fleur-de-lis; the glance table bars it |
| grimdark-37 | "skulls set into armour, banners, buildings and machines; floating skulls with lenses" | Gothic stone ("Gothic architecture and ossuaries are public domain"): the city's spires, buttresses and statues in plain faceless bell helms | Every skull on stone, statue, banner or armour; the only skulls are the metal dead's own heads |
| grimdark-16 | "a high-peaked cap with a death's-head badge, a black leather long coat, gloves and jackboots" | The Gallery Attendant's peaked cap, long coat and white gloves ("a political officer's peaked cap and long coat are history's") | The death's-head badge (his cap has a plain band), black leather (his coat is charcoal wool) |
| xenos-13 | "a hunched green-skinned brute with a huge fanged jaw, small red eyes, long arms, ramshackle scrap weapons and armour, clan colours and crude glyphs; WWI German helmets and stick grenades in the first models; Cockney speech" | The Greedyguts: hunched, a heavy jaw with tusks, long arms, a brutish frame ("fangs and tusks, long arms, a heavy jaw, a brutish frame", the trope's); green, as the owner's rows name the brutes (LN269); plain scrap iron strapped on, a butcher's cleaver and a meat hook, for his want (LN260) | Red eyes (his are small and pale), clan colours and glyphs (no paint, mark or coloured strip anywhere on him), the helmets and grenades; Cockney is the words' to leave off |
| xenos-29 | "skeleton-like androids with Egyptian-styled heads, glyphs and the ankh-like Ankh of the Triarch, in pyramidal tomb complexes with Monoliths and viridian gauss beams" | The Attendants: metal skeletons ("the metal skeleton (The Terminator) ... are older works' cues") of dark ancient metal in museum guards' coats, cold white eye points and blade cores | Egyptian heads, glyphs, the ankh, pyramids, monoliths, any green light |
| xenos-66 | "a chrome-plated metal skeleton under human skin, drawn by Cameron and built by Stan Winston's team" | A metal skeleton ("metal dead are an older image") | Chrome, skin over the frame, that film's skull and frame |
| xenos-22, LN270 | "a richly adorned skeletal metal overlord of the Necrons, carrying a staff (the Empathic Obliterator)" | Lord Alabaster: a collector of the game's own, a stooped, porcelain-white old man in a ruff, with a satin train over one arm | The metal, the skeleton, every adornment and the staff: his rod ends in a little carved hand |
| chaos-27 | "eight arrows from one centre" | Nothing: the gods are a crack of black edged violet, and each god's mark is its kind's own symbol cut as that crack ("a sign of the game's own for its dark gods"); the four signs in the Last Park's corners are those four marks | Eight arrows, and any sign of that setting's gods |
| chaos-60 | "an eight-pointed star of arrows from a centre, in the gods' colours" | Nothing | The star and the gods' colours |
| chaos-61 | "a skull-like figure-eight rune in brass on red; the other gods' runes" | Four marks of the game's own ("marks of the game's own"): spin's arrow, grind's rail, flip's halfpipe and Hands's open hand, each black edged violet with a crack through it | Every rune, any skull, brass on red |
| chaos-44 | Four rival gods with domains, sacred numbers and colours: no look of its own in the row | The owner's four gods of slaughter, rot, excess and schemes (LN624), under the story's own names (the Carver, the Scab, the Kick, the Catch), told apart by their kinds' signs and by four shapes in the dark: blades on a rack, a crusted mass, a scatter of eyes, long hands | The numbers 8, 7, 9 and 6, and the four colour sets: all four marks and shapes share the one gods' violet, and no kind's ink is a god's colour. Eight is the owner's count of blessings in a run (LN612), a count of things held and no god's number |
| chaos-63 | "four great daemons, one a god, in the gods' colours" | The Bailiff: horns, hooves and a tail ("horns, hooves, tail and bat wings are the Christian art trope"), a long coat, hooked blades. The Receiver: horns on a woman's shadow in a long coat, one hooked blade | The four designs, bat wings, the gods' colours; the Receiver is flat black with the one violet lip, and is none of the four by sight |
| xenos-89, LN553 | "a hunter from another world who takes skulls as trophies and hangs skinned prey" | Not built. The glance table gives the Huntsman a long gun and a string of skate wheels across the chest ("a hunter that collects trophies of its prey is open") and a bare face | Skull trophies, skinned prey, that film's mask, and with them any visor, net or trophy belt |
| T6 r3's judge | A game villain's long silver hair over a long dark coat | Velvet's long dark coat | The long silver hair: hers is short and dark |
| T6 r5's referee (ask `T6-belongs-horned` for the research's row) | An animated film's horned dark fairy: a tall thin woman in black, two tall horns curving up and in, a long black robe flared to the floor, a staff held upright | The Receiver: a tall thin woman's shadow in black, horned, in the story's long coat | Her horns are a Bailiff's, on her own cropped head; her coat opens over her legs and ends at mid-calf; her hooked blade is held low and forward; no high collar |
| research, house rows | The nearest skating deckbuilder's zine of falls, its centrefold, a trick earning a page | A zine: the booklet she carries, and the run's map drawn across its double page | Falls, a centrefold, a page earned by a trick: the run page is a map of the place and nothing else |

## 13. A painted picture, if one is ever needed

Nothing here is painted, and the slice makes no flat picture (LN527). If a later stage must paint one, it is a
paint-over: render the scene from the code, and pass the render to `yard/tools/art/codex_image.py` as the reference
with the blocks below. The blocks name no game and none of its signs.

## 14. The look's symbols in the client

The look's symbols are `icons` in `client/skin/ui.ts`. Since T7 r5 the played client draws each glyph below as the
look's symbol, in the look's ink, under the glyph's own name (`client/glyphs.tsx`), so a player sees one drawing for a
kind on the composed screens and in the game (LN617; `client/test/look.test.tsx`):

| The look's symbol | The client's glyph | What it is |
|---|---|---|
| `flip` | `flip` | Flip: a board wheels up under an arrow going over, pale blue |
| `spin` | `spin` | Spin: an arrow going round, pale gold |
| `grind` | `grind` | Grind: a rail on two posts, amber (the client's `rail` is a spot's shape) |
| `hands` | `hands` | Hands: an open hand, pale olive (the art pose is `grab`) |
| `grip` | `grip` | Grip: a closed fist and its count |
| `ride` | `ride` | Riding on: on the kicktail while the line is open, and Scuff's turns ridden (the client's `ridden`) |
| `closing` | `closing` | Ridden, on a foe while her line rides |
| `dues` | `dues` | Dues: the gods' crack through a black ring |
| `sword` | `hit` | A hit: a blade and its number (the client's one sword for every hit) |
| `shield` | `guard` | Block, on a plate and in an intent (the client's `armour`) |
| `sack` | `hit_coin` | A hit that takes coin |
| `jaw` | `mend` | A bite that eats: what he gets back by it |
| `polish` | `seized` | A padlock: a trick of hers taken if she rides, with `ride` behind it. A card somebody keeps until he falls is `kept`, a card in a fist |
| `rope` | `roped` | Grinds roped off: a rope wound round a rail. Whom no landing reaches is `unreached`, a man behind a wall |
| `heave` | `heave` | The floor heaves |
| `heart` | `health` | Health |
| `coin` | `gold` | Coin: two coins, one behind the other |
| `cards` | `deck` | The deck and the piles |
| `parts` | `relic` | Board parts |

The gods' four marks (`godMark`) stand for the client's gift glyphs by each gift's god, and her board with a crack a
debt, each in its god's sign, for its `debt`. The gods' names beside a blessing are the bible's (`gods`), and the
client reads the answer to a blessing taken by its god's kind (ask `T2-gods-answer`, the slice's). The map's stop marks (`client/skin/map.ts`) stand for its `fight`, `hard`, `stash`, `rest`, `shop`
and `boss`, a spot's kinds for its spot shapes, and the party faces for its faces.

## 15. The slice: what the played game draws (T7 r5)

The slice's client (`yard/games/only-skating/client/`) draws this look and no other: no picture of the retired zine
ink is named (`client/test/look.test.tsx`), and the slice makes no picture of its own (LN372, LN527).

- **The stage.** A fight is drawn by the Theatre (`client/skin/theatre.tsx`, `vigil`) through the shell's 3D stage
  route (`client/art.tsx` `stage.renderer`; LN369). Without WebGL2, or with `?nowebgl`, the shell's 2D stage draws
  instead, and it is the one the screen checks read: each figure's final in each pose it was rendered in, and a
  stand-in's own drawing for a figure with none.
- **The places.** A fight stands in its act's place (`client/shape.tsx` `placeOfFight` and `PLATE`): Act 1 on
  `bg/city/stair`, Act 2 on `bg/front/trench`, Act 3 on `bg/dome/pool`, the Last Park on `bg/park/last`; the home is
  `bg/city/rail` and the pump room `bg/park/pump`. The 2D stage draws the place's final; the Theatre's world is chosen
  by the same key. On the slash keys the shell hands it, the world builds the played set and fits it to the stage's
  aspect when it is first drawn and at each resize, from 1.7 to 4, desk and phone (`client/skin/world.ts` `fitView`,
  `client/skin/terraces.ts` `fightTerraces`). The dotted keys and place names the composed screens use draw as before.
  The 44 cases' own plates (`bg/case/<id>`) are never drawn: a case has no plate of its own.
- **The sets' levels.** Scuff's board stands on what she rides at `SET[place].hero` and every foe on the floor at
  `SET[place].floor` or on a perch (section 4's contacts, as shares of the stage's rectangle). The fight's layout
  (`client/table.tsx`, `client/phone/table.ts`) and the Theatre's set read the same numbers, so no figure stands on air
  (`client/test/vigil.test.tsx` holds each top edge to its level at four aspects).
- **Each figure's height is the layout's.** The 2D stage draws a figure so its idle drawing, feet to the highest point
  with its weapon or horns, is the height the layout gives it. The rigs carry the scale between parties themselves, so
  on the Theatre each is measured once at rest and stood at that same height, its feet on its contact
  (`client/skin/theatre.tsx` `fightCast`). The composed screens and the title keep the rigs' own scale.
- **Who is drawn by which final.** Every foe is drawn by its own key (`enemy/<id>`); a key the pack names by an id of
  its own is drawn by the finals of the figure it is (`client/art.tsx` `finalIdOf`): Velvet (`velvet`) by `villain`'s,
  every Bailiff (`bailiff_spin`, `bailiff_grind`, `bailiff_hands`, `bailiff_flip`, `rails_bailiff`) by `bailiff`'s.
  Scuff's key carries the gods whose blessings she holds (`player~spin~hands`, `heroArt`): the Theatre draws each
  god's change on her (section 5), the 2D stage her unblessed finals. A Bailiff's god is read off his id, and he wears
  that god's sign in his blade; the rails' Bailiffs, whose god is not in their id, wear none.
- **Poses off the ground.** The look renders every pose of a figure in one window on one feet line, and the 2D stage
  stands each pose on its own feet, so a pose in the air is lifted by how far it stands over the idle's feet, as a
  share of the idle's height, measured off the finals (`client/spans.ts`, written by
  `yard/games/only-skating/art/spans/measure.mjs`): her pop 0.092, attack 0.127, spin 0.197 (and the 720, her spin),
  grab 0.211; Velvet's attack 0.104 and hit 0.083, all air in the last fight.
- **A card's move.** Every card she can play has its move in the pose plan (`yard/games/only-skating/style/poses.json`
  `cards`): its kind of trick's (flip, spin, grind, grab for Hands, ollie for a trick of no kind, play for no trick;
  ask `T4-card-poses`). The look's own moves for each card are `cardMoves` in `client/skin/poses.ts`; the shell's 3D
  stage does not hand the pose's name to the cast yet (ask `T6-cinema-pose`), so there every trick is one blend into
  `attack`. The 2D stage draws the final of the card's move (`client/art.tsx` `poseOfCard`): pop for a flip and a
  trick of no kind, spin, grind, grab, and roll for a card that is no trick.
- **The shell's own parts.** The Theatre's `accent` is a low charcoal, so the shell's dust motes read as ash and its
  lamp by Scuff stays out of the light; the shell still puts a cyan glow behind every foe (ask `T6-cinema-colours`).
- **The page's inks.** `client/skin.tsx` holds the page's inks by role, the composed overlay's (`client/skin/ui.ts`)
  value for value: the interface dark iron and slate with bone letters and dull brass, rose for the light alone (a hit,
  a landing's ring), verdigris Scuff's (her plate, her health, the focus, her pen), violet the gods' alone, one pale ink
  a kind. Every page reads them as `--game-<name>`.
- **The symbols.** Section 14, in the client. A skate spot's shape is drawn as the symbol of the kind it helps, by the
  pack's own table (`mechanics/types.ts` `SHAPE_KIND`): a rail and ledges grind, a ramp flip, a bowl and a floor spin,
  stairs and a gap Hands (LN616, LN617; T6 r5's referee, finding 5).
- **The type.** The shell's build ships none of the yard's faces (League Gothic, Courier Prime, Source Serif 4), so the
  page draws a condensed sans, a serif and a typewriter's face in their place.

**Every stand-in, by key.** What the client draws in code where the art run has no final (`client/standins.tsx`), in the stand-in inks of the
skin (`client/skin.tsx` `FIGURE_INKS`): a dark silhouette with a thin rose rim along its back edge, as the cast is lit.

| Key | Drawn as |
|---|---|
| `enemy/provost`, `enemy/marshal` | The Provosts: peaked caps, long coats, a whistle, a heavy pistol |
| `enemy/sister` | The Sisters of the Stair: tall starched headdresses, door-shaped shields, long swords, a hand bell |
| `enemy/wright`, `enemy/shrine_walker` | The Wrights in soot-grey hoods with brass hands, and their walking shrine |
| `enemy/crawler`, `enemy/swarm_mother` | The Teeming: pale crawling heaps |
| `enemy/bought` | A Bought skater on a floating board, the gods' crack on him |
| `enemy/privateer` | The Licensed: a wide hat, a stamped paper |
| `enemy/huntsman` | The Huntsman: a long gun, bare-faced |
| `enemy/mummer` | The Mummers: painted masks, a cap of points and bells |
| `enemy/seer` | The Forewarned: long masks with the eyeholes too high |
| On the Theatre, the same twelve | The cast's plain figure (section 5) |
| `card/<id>`, 55 of the 60 cards (all but `fifty_fifty`, `five_forty`, `kickflip`, `melon`, `ollie`) | Its kind's sign on the card's dark (a plain card's shield or mark), the same sign the bar, the map and the line draw (LN617); the card face draws no picture for it (`client/art.tsx` `look.cardArt`). T7 r6: the screen kept the sign, since a small drawn Scuff read less well than the one sign a kind |
| `relic/<id>`, the 14 board parts | The part, on the dark |
| `panel/intro_zine` | The intro's second picture: Wheels's shop by its one lamp, the zine open on the pool with 720 in chalk |
| `panel/intro_road` | The intro's third picture: the road on the zine's dark page, and under it one long black hand held out of the dark with DON'T over it |
| Every other story picture (`panel/<id>`, `scene/<id>`) with no final | The act's place, Scuff in it |
| `map/act1` to `map/act4` | The zine's soot-dark double page, water-stained and burnt at its edges, the act's skyline dim along its top; the stops slate discs in steel rings, the key a dark band (`client/grid.tsx`) |

## The blocks

### Core block

```
Style: one frame from a computer-animated war film set in a grim, dark far future, not a drawing: heavy forms with true mass, worn and dirty, soot, wet slate, rust, bone and mud. A sky at war lit rose from the horizon up under a bruised slate zenith; everything else is a heavy dark shape against it. Each figure has a thin rose rim of light along its back edge and a dim cold slate-blue fill on the side toward the camera; its shadow side falls almost to black. A cold slate haze separates the planes. Warm light only as small points: candles in high windows, sparks. Cloth keeps its own colour and is never rose. Colossal gothic architecture dwarfs every figure. No orange light, no red, no bright paper, no outline drawn round anything.
```

### Figure closing

```
Keep the figure exactly as the reference render shows it: the same shapes, colours, proportions, weapon and wear, the whole body in frame.
```

### Card closing

```
One subject large in the middle of the frame, on the ground of its place, as the reference render shows it, the place behind in a few large dark shapes.
```

### Object closing

```
One object at a shallow three-quarter view, as the reference render shows it, worn and dirty, lit by a thin rose rim and a dim cold fill.
```

### Frame line for relics

```
A single object for a 2D game, about 60% of the canvas height, centred, seen from slightly above.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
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
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature, no interface.
```

## Character colours

How the style builds each figure, under the story's name for it. A painted picture takes the figure from its render;
these lines say what must not drift.

- **Scuff**: a small, slight young woman in her twenties, a grown face and build, in a weathered verdigris parka too big for her, patched and grimy, dark leggings and boots, a canvas bag with a battered paper booklet, a short wooden board with pale wheels.
- **Velvet**: a tall, thin woman, a young face and old tired eyes, short dark hair in a woman's crop, a long black velvet coat fitted at the waist and worn shiny at the elbows and shoulders, an old perfect board that hangs a finger above the ground with a crack of black edged violet in it.
- **The Receiver**: a tall flat-black shadow in the shape of a thin woman with cropped hair and a Bailiff's horns, in a long coat open from the waist over two legs, with two small violet points for eyes and a thin violet edge down one side, one long hooked blade held low and forward, its legs running down into a pool of shadow.
- **Wheels**: a small old woman with short pale hair, a faded sulphur shawl, her legs ending below the knee in two struts on skate wheels, pulling a small cart of boards.
- **A trooper of the Levy**: a long mud-heavy greatcoat in grey olive drab, a dented steel helmet that does not match, an empty sack, a long rifle with a bayonet fixed, a tired young face.
- **One of the Unbending**: scarred blackened iron plate with a bone-coloured tabard, a smooth bell helm with one slit, a bell-headed war hammer.
- **A brute of the Greedyguts**: dull green skin, a heavy jaw with two tusks, scrap iron, a stained bib, a chipped cleaver and a meat hook on a chain.
- **An Attendant**: dark ancient metal, almost black, a long charcoal slate coat, two cold white points for eyes, a tall staff ending in a long blade lit cold white at its core.
- **Lord Alabaster**: porcelain white, a white ruff and coat, a pale blue satin train, a thin rod with a small carved white hand.

## Pose words

- **idle**: at rest, the weight set, the weapon held ready.
- **attack**: the contact frame: the blade, hammer, bayonet or cleaver at the point of contact, the whole weight behind it.
- **hit**: thrown back, the whole body, the weapon swinging wide.
- **hang**: hanging in the air with the head down and the arms loose, the board a finger above the ground under the feet, nothing holding her up.
- **sit**: seated sideways on a short length of old iron handrail, the board hanging under the feet a finger above the ground.
