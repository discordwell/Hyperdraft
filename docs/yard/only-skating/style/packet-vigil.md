# Only Skating: the kept style, `vigil`

The kept style of `only-skating`, picked at stage T6's third round on 2026-12-19. The owner sent the first round's
bright 1980s ink back with three words: make it grimdark (LN518), call the grim dark far future to mind more directly
(LN519), and give the metal dead weapons that read as weapons (LN520). This round the look is drawn in code by a Codex
agent (LN526): a three.js scene and an SVG interface, with no image tool, no downloaded texture, model or font, and no
binary. The art tool reads this file: `pnpm art:catalog --game only-skating vigil` takes each prompt block from the
first fence under its `###` heading (`yard/tools/art/packets.ts`). Paths are from the repository's root.

| Where | Holds |
|---|---|
| `yard/games/only-skating/client/skin/` | The look's code, where the client imports it: the palette and style paragraph, materials, the cast and its rig, the places, the pictures, the interface, the stage for composed screens, and `theatre.tsx`, the plug for the shell's 3D stage |
| `yard/games/only-skating/client/skin/render/` | `render.ts`, the render script, and the page it opens (`index.html`, `page.ts`: every shot the look draws) |
| `art-runs/yard-only-skating/final/vigil/` | The kept finals, rendered from the code: every figure in every pose, the places, the cards, the gift and the story pictures, each named as the catalog names it |
| `art-runs/yard-only-skating/style/vigil/screens/` | The composed screens the theme stop shows: screens 1 to 5 are the kept style's own, screens 6 to 8 the same look one step beyond; `masks/` holds the figure masks of screens 1 to 5 |
| `art-runs/yard-only-skating/style/vigil/scenes/` | The scenes shown whole: the intro's first picture and the wagon in the gate, each with its line |
| `art-runs/yard-only-skating/style/vigil/proof/` | The cast at the stage's scale, and a fight drawn with no pass over the frame |
| `art-runs/yard-only-skating/style/vigil/render/` | The working renders (not committed) |
| `yard/games/only-skating/style/poses.json` | The pose plan, as data |
| `docs/yard/only-skating/style/references.json` | The references and the lines the art check holds, written by `art-runs/yard-only-skating/style/vigil/refs.mts` |

## On one page

- **The look.** A sky at war lit rose. The far guns and the burning towers light the sky from the horizon up, one
  long rose vigil lamp under a bruised slate zenith. Everything else is a heavy dark shape cut against it: soot, wet
  slate, rust, bone and mud, a cold slate haze between the planes, and on every figure a thin rose rim along its back
  edge with a dim cold fill on its face. Warm light is small points only: candles in high windows, a furnace far off,
  sparks. Searchlights and flares are cold white. The dark gods are a crack of black edged violet, the same everywhere.
- **Light and clothes never share a hue (L58).** Rose is the light alone, and nobody wears it. Scuff wears a
  weathered verdigris parka, the Levy a grey olive drab, the Unbending blackened iron and bone cloth, the Attendants
  charcoal slate coats over dark metal, Lord Alabaster a white frock coat, the Greedyguts their own green, the Bailiff
  a bruised violet-grey, Velvet black velvet.
- **The grim dark far future at a glance (LN519, LN269).** Giant knights in gothic plate with bell hammers as long as
  a man. Conscripts in mud-heavy greatcoats and mismatched helmets with bayonets fixed. Tall skeletons of dark metal
  with long lit-core blades. Hunched green brutes with cleavers the size of doors. A horned collector with hooked
  blades. A cathedral city, a front and a dome at a scale that dwarfs them all. Every design is the game's own
  ("Belongs to one work").
- **What a figure holds is a weapon of its kind (LN520, LN524).** The Attendants' "plungers" are gone: each carries a
  tall staff ending in a long blade whose core is lit cold white.
- **She skates in the fight (LN258).** A fight is staged on levels. Scuff rides something she would skate (a
  handrail, the lip of a broken ramp, the pool's coping) and the foes stand on ground of their own.
- **The controls are the game's own (L61).** Energy is a skate wheel with the count on its hub. End turn is a
  kicktail cut from a battered iron plate, and says END TURN. Panels are flat.
- **The run page is a map of the place (B5.27-run-page).** The act's place drawn across the zine's double page, dark
  and worn: her pen line behind her, the ways open dotted, a way shut scribbled over, a lifted spot a square hole on a
  chain, each stop by its kind, the boss drawn big at the far edge.
- **One symbol for each kind of trick (LN617).** Flip is a halfpipe, spin an arrow going round, grind a rail, Hands an
  open hand: one drawing each, the same on a card, in the line's read-out and on a skate spot of the run page.
- **One step beyond is built too (L138).** The same code has a second setting, `beyond`: darker, nearer, heavier, more
  war in the sky. Screens 6 to 8 show it beside the kept look. Section 2.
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
| The war's light | Rose, HSV hue 328 to 340 (never red, never orange) | The low sky, the rim on a back edge, a glint on wet stone. Never a cloth, never a face of a thing |
| The fill | A dim cold slate blue | The side of a figure toward the camera, the haze |
| Warm points | Candle and furnace yellow, a few pixels each | High windows, lamps, sparks off a grind |
| Cold lights | White | Searchlights, flares, the Attendants' blade cores and eye points |
| The gods | A crack, black at its heart and violet at its edges | Velvet's board, the wagon's armour, the cook's cleaver, the Oathless's plate, the Bailiff's hooks, the gift |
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
| The place | Colossal, behind the stage | Taller and nearer, looming over the stage |
| The knights | 1.70 of a trooper's height | A little bigger still |
| Wear | Soot, mud, rust | Heavier soot streaks, rust, torn banners |

Screens 6, 7 and 8 are the three fights one step beyond. They are shown, not kept: they carry no mask and set no line
of the references. The client can offer both, since each is one export.

## 3. What is drawn in three dimensions, and what as SVG (LN526 (6))

| Drawn in three dimensions (three.js 0.180.0, the shell's) | Drawn as SVG and HTML |
|---|---|
| Every figure, with its weapon, board, cart or wagon, on one rig a figure | Each figure's plate: name, health, block |
| The four places: ground, ledges, rails, buildings, statues, guns, the dome's ribs | Each foe's intent: a symbol and a number |
| The sky, smoke, searchlights, flares, tracers and ash (canvas textures made at run time) | Status chips: an icon and a number |
| The card pictures, the gift, the stash things | The line's read-out and the Grip count |
| The story pictures (the intro's city, the wagon in the gate) | The hand's frames, costs, names, kind and rarity marks |
| The surface wear of every material (noise made at run time) | Energy, End turn, the piles, the top bar |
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
| 1, *Holy Ground* | Black wet slate on a landing of the holy stair, worn to a shine | The rose war sky behind the spires, searchlights crossing, candles in high windows, a cold slate haze low | The stair and its handrail, buttresses, bell towers, statues of armoured giants many storeys tall, torn plain banners, chains, a cathedral on legs in the far haze |
| 2, *No Man's Land* | Dark churned mud and puddles | A low cloud lit rose from beneath by the guns, white flares hanging, the camp's fires small | Gun barrels the size of towers on the horizon, a sandbag parapet, wire on stakes, old bone, a wrecked tank, the flyover's broken end, a broken concrete ramp at a crater's rim |
| 3, *The Deep End* | Dark stained concrete and old tiles, the pool's bowl in shadow | Black ribs close overhead, and between them whole panels painted as a noon sky: even, cold and shadowless, a dim clean blue kept like new, the only blue sky left. No war sky reaches inside. The Attendants' blades are the brightest cold light | The pool and its coping, plinths behind ropes on brass posts |
| Home | Under the oldest rail in the city | As Act 1, nearer | The iron rail on its posts, the stash under it |

The ground where figures stand is calm in every place: the detail is above and behind them. The catalog's keys are
`bg.city.stair`, `bg.front.trench`, `bg.dome.pool` and `bg.city.rail`.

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

These are where wheels and soles touch the set. The shell centres a figure above the point it is given, so what the
slice passes as `StageFigure.feet` is this contact lowered by 0.07 of the figure's drawn height, with its height the
figure's size on the stage divided by 0.92. As shares of the stage's height: Scuff 0.279 tall, a Trooper 0.358, an
Unbending Sentry 0.615, a Greedygut 0.586, a Bailiff 0.526, an Attendant 0.483, Lord Alabaster 0.494. The rigs carry
the scale between parties themselves.

## 5. The cast

One rig a figure, posed, so a figure is the same in every picture of it. A trooper is the unit of height.

| Figure | Keys | Known at a glance by | Holds |
|---|---|---|---|
| **Scuff**, the hero | `hero`, `player` | A small, slight young woman in her twenties, grown in her face and build, the smallest fighter, in a weathered verdigris parka too big for her, a bag with the zine across her back, always on her board | Her board |
| **Velvet**, the villain | `villain`, `velvet` | A tall, thin woman with a young face and old eyes, short dark hair in a woman's crop, a long black velvet coat worn shiny and cut to her waist, an old perfect board that hangs a finger above the ground with the gods' crack in it | Nothing: Velvet sells |
| **Wheels** | `mentor`, `wheels` | An old woman whose legs end in struts on skate wheels, a faded sulphur shawl, a cart of boards | Nothing |
| **The Levy** | `trooper`, `sergeant`, `front_trooper`, `deep_trooper` | Tired young faces under mismatched dented helmets, long mud-heavy greatcoats in grey olive drab, empty sacks | Rifles with bayonets fixed |
| **The Unbending** | `knight`, `knight_captain`, `oathless` | Giants in scarred, blackened gothic plate, 1.70 of a trooper's height and more than twice his width, a smooth bell helm with one slit, a torn bone tabard | A bell-headed war hammer as long as a man |
| **The Attendants** | `attendant`, `crater_attendant`, `deep_attendant` | Tall skeletons of dark, ancient metal in long charcoal museum guards' coats, cold white points for eyes | A tall staff ending in a long blade with a core lit cold white |
| **Lord Alabaster** | `lord` | The same dark metal, taller and thinner, in an alabaster-white frock coat, white gloves, a lens on a chain | Nothing: no staff |
| **The Greedyguts** | `brute`, `cook` | Huge, hunched and green, a heavy jaw with tusks, scrap armour, a stained bib | A cleaver the size of a door, a meat hook on a chain |
| **A Bailiff** | `bailiff` | Horned, hooved and tailed, a long dark coat, bruised violet-grey skin | Two long hooked blades edged in the gods' violet |
| **The Pay Wagon** | `pay_wagon` | A strongbox on tracks with a cannon on top and the gods' crack across its armour | Its cannon |

Each id of a built party has its own mark: the Sergeant a whistle on a cord and a pistol at his belt; the Front
Trooper mud to the chest and a netted helmet; the Footsore Trooper bandaged feet and his rifle as a crutch; the
Unbending Captain a head taller in a heavy cloak; the Oathless Knight plate split with the gods' cracks and a sword
gone black along its edge; the Crater Attendant mud to the knees and a torn coat; the Gallery Attendant a peaked cap
with a plain band and white gloves; Suet the Cook half as big again as a Greedygut, in an apron, the gods' crack in
his cleaver.

**The knights' weight (LN553).** The story's glance calls them "as tall and narrow as a cathedral's pillars". LN519
asks for the trope's weight, which a player knows by its bulk, so they are built massive.

**Velvet is built as a woman.** The owner's words of 2026-12-19 call Velvet "she" (LN614, LN620, LN622); the story
this look was drawn from says "he". The figure reads as a woman at a glance: a tall, thin woman with a fine face and
old, tired eyes, short dark hair in a side-parted crop, narrow shoulders, the black velvet coat fitted at the waist and
falling to her shins, her feet close and a hand on her hip. The story's next round settles the words.

**Scuff is a grown woman.** She is small and slight, in her twenties, and the smallest fighter. Her head, for her
height above her board, is no larger than the grown cast's, and her face and eyes are a grown woman's
(`client/test/vigil.test.tsx`). The owner's secret ending has her and Velvet kiss (LN622).

**Twelve parties are plain stand-ins.** `makeCast` answers every key the client asks, and an id whose party is not
built draws a plain figure in place of throwing: `provost`, `sister`, `wright`, `marshal`, `shrine_walker`, `crawler`,
`owing`, `privateer`, `huntsman`, `swarm_mother`, `mummer`, `seer`. The stage that builds each holds it to this table:

| Party | Known at a glance by | Barred |
|---|---|---|
| The Provosts | Peaked caps, long black leather coats, a whistle, a heavy pistol drawn | No badge on the cap |
| The Sisters of the Stair | Tall starched white headdresses over black plate, door-shaped shields, long swords, a hand bell | No fleur-de-lis |
| The Wrights | Hooded robes of soot-black wool over iron bodies, brass hands, cutters and clamps on rigid jointed arms, smoking censers | No rust-red robe, no tendrils, no cog-and-skull |
| The Teeming | Pale grey crawling things in thousands, chewing the concrete | No named swarm's forms |
| The Bought | Skaters changed by what they bought: one floats, one cannot stop | Never gory |
| The Licensed | Long coats, a stamped paper waved in one hand, a cutlass or heavy pistol | No seal on a ribbon |
| The Huntsman | Tall, a plain brass visor, a long gun, a weighted net, a belt of trophies of wheels, boards and horns | No film hunter's mask, no skull trophies |
| The Mummers | Ragged painted masks, a cart stage, bells, thin blades they dance with | No shimmering suit that blurs, no acrobat's leaps |
| The Forewarned | Tall and thin, long masks with the eyeholes too high, long thin glaives | No setting's elf helms |

## 6. The fight screen (L61)

- **A plate under each figure:** its name, its health on a bar, its block. Its statuses are chips, each an icon and
  a number, never a word and a number.
- **An intent over each foe:** a symbol and a number. A blade and its damage, a shield and its block, and the party's
  want beside it: a sack (the Levy's booty), an open jaw (the brutes' hunger), a keep-off plate on a post (the
  Attendants' "off my floor"). No want wears a kind of trick's symbol.
- **The line's read-out over the hand:** the tricks ridden as their kinds' symbols and the line's worth. Grip is a
  count of its own beside it, a closed fist and a number (LN600).
- **One symbol for each kind of trick (LN617),** the same drawing everywhere the kind is shown: **flip** a halfpipe,
  **spin** an arrow going round in a circle, **grind** a rail on two posts, **Hands** an open hand. A trick of no kind
  carries none.
- **The hand:** five cards, each with its picture, cost, name, its kind's symbol and a rarity mark that is a shape as
  well as a colour (a circle, a diamond, a triangle), so it reads in grey. The frames are dark iron and slate.
- **Energy** is a skate wheel in a brass ring with the count on its hub and the word Energy under it. **End turn** is
  a kicktail cut from a battered iron plate with END TURN on it; the same plate says Continue or Land when the line
  rides. The piles carry their words. Panels are flat: no bevel, no gloss.
- Every number on a composed screen is a stand-in for the pack's.

## 7. The run page and the home (B5.27-run-page)

- **The run** is the zine's double page as a map of the act's place: for Act 1 the cathedral city, its streets the
  roads between the stops, the river down the binding. Her pen line is solid behind her, in her verdigris. The ways
  open are dotted. A way shut is scribbled over. A spot the lord has lifted is a square hole with a chain drawn up
  from it. Each stop is drawn by its kind: a Fight by its party's face, with the symbol of the kind of trick its spot
  helps beside it; a Hard fight ringed twice; Stash an X; Rest a sleeping bag; Shop a wheel. The boss is drawn big at
  the far edge. Scuff is drawn at the stop she is on. The key runs along the bottom margin in the game's plain words:
  Fight, Hard fight, Stash, Rest, Shop, Boss, and the four kinds' symbols. The page is soot-dark, water-stained and
  burnt at its edges, never a bright sheet.
- **The home** is under the oldest rail: Velvet seated on the iron rail with the board hanging under her feet, Scuff
  on her board and Wheels with her cart beside it, and under the rail the stash: three things left by earlier skaters
  and a fourth wrapped in a page with DON'T on it.

## 8. Motion, and the pose plan

Every move is code (`poses.ts`): a pose is a set of joint targets, and a move is a list of poses at times. The plan
as data is `yard/games/only-skating/style/poses.json`.

| Who | Poses | Moves, with the contact frame |
|---|---|---|
| Scuff | `idle`, `roll`, `pop`, `spin`, `grab`, `grind`, `land`, `attack`, `hit`, `defeat`, and `flip` | ollie: roll, land, pop at 0.24, grab at 0.5, land at 0.84. flip: pop at 0.21, flip at 0.49, land at 0.78. grind: pop at 0.19, grind from 0.32 to 0.83, land. spin: pop, spin at 0.4, land at 0.9 |
| Every foe | `idle`, `attack`, `hit`, `recover`, `defeat` | strike: idle, attack at 0.36 (the contact frame: the blade, hammer, bayonet or cleaver at the point of contact), recover at 0.64, idle |
| Velvet | `idle`, `sit` | |
| The Levy's column | `march` | |

- `makeCast(key)` gives `{ root, animate(time, attack, hit) }`, a pure function of its arguments, so a replay draws
  the same twice. `attack` blends toward the contact frame and `hit` toward the recoil, as the shell's stage asks.
- A hit throws the whole body: a hit trooper goes over backwards, a hit knight rocks back on his heels with the
  hammer swinging wide. Idle, attack and hit are three silhouettes.
- **Rendered as pictures:** every foe in `idle`, `attack` and `hit`; Scuff in ten poses; Velvet standing and seated;
  Wheels. In the figures alone one figure is one scale and one feet line in every pose.
- **Not yet on the shell's stage:** the stage hands the cast time, attack and hit and never the pose's name, so on
  it every trick is one blend into `attack` (ask `T6-cinema-pose`).

## 9. Tools, and how to make everything again

No picture is painted and no image tool is used. Later stages use these and add no pipeline of their own (P13):

1. **Change the look** in `yard/games/only-skating/client/skin/`. The Codex agent draws it (LN493); a brief to it
   carries this packet's section 1, the "Belongs to one work" table, and the faults seen in the renders.
2. **Render:** from `yard/`, `node games/only-skating/client/skin/render/render.ts` (all shots; `--only id,id` or
   `--kinds screen` for some). It opens the page in headless Chromium with the SOFTWARE flags of
   `yard/loops/picture-diff.ts`, in the machine's browser slot, and writes `art-runs/yard-only-skating/style/vigil/
   render/`. The full set takes about three minutes (182 seconds for 92 shots and 16 masks).
3. **Keep:** `python3 art-runs/yard-only-skating/style/vigil/keep.py` copies the renders to the finals, the screens,
   the scenes and the proofs (`--check` says whether they are current).
4. **Measure:** `pnpm yard art check art-runs/yard-only-skating/final/vigil --game only-skating`, the same on
   `style/vigil/screens`, and `pnpm yard check --stage T6 --game only-skating`.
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
| The cast (58 figures): red plus orange | 0.8% | at most the references': pass |
| The cast's lead hue | rose 2.9% (azure 2.4%, cyan 1.9%, yellow 1.6%, lime 1.5%) | not orange, not red |
| The cast's near-black (printed, deciding nothing) | 38.3% | the references hold 32.2% |
| The cast's chroma | 10.1 | inside the references' band: pass |
| The cast's strong colour | 12.4% | the floor is this cast's own, its mean less two standard errors |
| The busiest plate's figure band | 4.7% (`bg.front.trench`) | under the accepted plates' busiest: pass |
| Consistency | 58 figures, 0 faults | pass |
| Kept screens: hues held | 4.16 to 6.53 | over the accepted screens' least: pass |
| Kept screens: figure band | at most 11.2% at 1024 wide, 10.1% at 2560 wide | under the accepted screens' at each width: pass |
| Kept screens: strong colour | 7.3% to 17.4% | the least is this style's own floor |
| One step beyond: hues, figure band, strong colour | 4.16 to 6.83; at most 10.1% and 8.8%; 8.2% to 12.2% | pass |
| Scenes: hues, figure band | 2.24 to 5.89; at most 21.3% | pass |
| Outline: the weakest figure on a kept screen | a median of 24.4 (an Attendant against the dome's painted noon), 4.1% of its edge under 10 | this style's own line, read on its kept screens |
| A fight's stage, mean lightness at 1024 x 768 | 24 in each act; one step beyond 18 to 19 | the draft read 36, 37 and 52 |

- **The stage's gate passes:** `art.hue-spread` (58 examined), `art.public-paths` (200), `art.vibrancy-and-busyness` (62).
- **`coverage` fails, as it does for every style sample:** the pool asks 179 keys and the style stage draws 58 figures,
  4 places, 5 cards and a gift. Twelve foes' parties, nine faces, 28 cards, 12 board parts and 44 places are a later
  stage's.
- **The outline part faults screens 6 to 8** for having no mask: the step beyond is shown, not kept, and sets no line.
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
(174 minutes). The pick took three more on one fresh thread, each briefed with the faults seen in the last renders:

| Round | Wall clock | Input tokens (cached) | Output tokens | What it did |
|---|---|---|---|---|
| Pick 1 | 34 min | 24.0 M (23.6 M) | 66 k | The judges' mends, the grafts from the two looks set aside, every foe id, one step beyond |
| Pick 2 | 28 min | 50.0 M (49.1 M) | 109 k | One scale a figure, a thin rim, a small Scuff, Velvet, dark haze, the run page's inks, iron frames, the kinds' symbols |
| Pick 3 | 15 min | 59.7 M (58.6 M) | 132 k | The referee's five: Scuff grown, Velvet a woman at a glance, the Attendants' keep-off plate, the dome whole under its painted noon, the brutes' plates plain |

The image plan spent nothing: no picture was generated.

**The render.** Software GL in one browser slot: 92 shots and 16 masks in 182 seconds.

**At the full count.** Rendering every key the pool asks is minutes. Drawing them is the cost: twelve parties are
stand-ins (two or three rounds to build their rigs from the glance table), 28 more card pictures (the same rig at the
tricks' spots: one round), 12 board parts (one round), the places as variations of the four grounds and Act 4's (one
or two rounds), nine faces (one round): six to eight rounds of about half an hour, each on a fresh thread.

**What the tool did badly.**

- Its first figures were clean toys under front light. It takes "dark" as a grade over the frame unless told to put
  the light in the materials.
- It let the rose light onto cloth three times (coat linings, the Levy's column, chains) until the rim was made thin.
- It drew a pale fog bank across every place to buy the figures their outline, and had to be told to make it dark.
- It rescaled a figure between its poses to fit a fixed canvas.
- It sat Velvet on air twice before building the rail.
- Faces and hands still show the primitives they are built from, and small kit (the Sergeant's whistle) does not read
  at 1024 x 768.
- A long thread slows: brief a fresh thread from the notes for each batch.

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
| grimdark-36 | "a two-headed eagle with spread wings, on armour, banners and buildings; a winged skull beside it" | Nothing: the gods' crack is the only sign in the game | Every eagle and winged skull |
| grimdark-14 | "Cadian helmet with flak breastplate and shoulder plates and a lasgun; Krieg's gas mask and dark greatcoat" | The Levy: long greatcoats and steel helmets ("steel helmets, greatcoats and gas masks are the trench armies' and are history"), mismatched and dented, rifles with bayonets | The flak breastplate and shoulder plates, the lasgun, the gas mask; their coats are grey olive drab, faces bare |
| grimdark-18, LN553 | "rust-red robes over a body of machine parts, mechadendrites, the Cog Mechanicum sigil" | Not built. The glance table gives the Wrights robes and rigid jointed tools ("robes and cybernetics are the trope's") in soot-black wool with brass | Rust red, tendrils, the cog-and-skull |
| grimdark-20 | "power armour with the Sisterhood's fleur-de-lis on the helm" | Not built | The fleur-de-lis; the glance table bars it |
| grimdark-37 | "skulls set into armour, banners, buildings and machines; floating skulls with lenses" | Gothic stone ("Gothic architecture and ossuaries are public domain"): the city's spires, buttresses and statues in plain faceless bell helms | Every skull on stone, statue, banner or armour; the only skulls are the metal dead's own heads |
| grimdark-16 | "a high-peaked cap with a death's-head badge, a black leather long coat, gloves and jackboots" | The Gallery Attendant's peaked cap, long coat and white gloves ("a political officer's peaked cap and long coat are history's") | The death's-head badge (his cap has a plain band), black leather (his coat is charcoal wool) |
| xenos-13 | "a hunched green-skinned brute with a huge fanged jaw, small red eyes, long arms, ramshackle scrap weapons and armour, clan colours and crude glyphs; WWI German helmets and stick grenades in the first models; Cockney speech" | The Greedyguts: hunched, a heavy jaw with tusks, long arms, a brutish frame ("fangs and tusks, long arms, a heavy jaw, a brutish frame", the trope's); green, as the owner's rows name the brutes (LN269); plain scrap iron strapped on, a butcher's cleaver and a meat hook, for his want (LN260) | Red eyes (his are small and pale), clan colours and glyphs (no paint, mark or coloured strip anywhere on him), the helmets and grenades; Cockney is the words' to leave off |
| xenos-29 | "skeleton-like androids with Egyptian-styled heads, glyphs and the ankh-like Ankh of the Triarch, in pyramidal tomb complexes with Monoliths and viridian gauss beams" | The Attendants: metal skeletons ("the metal skeleton (The Terminator) ... are older works' cues") of dark ancient metal in museum guards' coats, cold white eye points and blade cores | Egyptian heads, glyphs, the ankh, pyramids, monoliths, any green light |
| xenos-66 | "a chrome-plated metal skeleton under human skin, drawn by Cameron and built by Stan Winston's team" | A metal skeleton ("metal dead are an older image") | Chrome, skin over the frame, that film's skull and frame |
| xenos-22, LN270 | "a richly adorned skeletal metal overlord of the Necrons, carrying a staff (the Empathic Obliterator)" | Lord Alabaster: a collector of the game's own, a plain metal skeleton in a white frock coat, one lens on a chain, white gloves | Every adornment, and any staff: nothing in his hand |
| chaos-27 | "eight arrows from one centre" | Nothing: the gods are a crack of black edged violet | Eight arrows, and any sign of the gods |
| chaos-60 | "an eight-pointed star of arrows from a centre, in the gods' colours" | Nothing | The star and the gods' colours |
| chaos-61 | "a skull-like figure-eight rune in brass on red; the other gods' runes" | Nothing | Every rune |
| chaos-63 | "four great daemons, one a god, in the gods' colours" | The Bailiff: horns, hooves and a tail ("horns, hooves, tail and bat wings are the Christian art trope"), a long coat, hooked blades | The four designs, bat wings, the gods' colours |
| xenos-89, LN553 | "a hunter from another world who takes skulls as trophies and hangs skinned prey" | Not built. The glance table gives the Huntsman trophies of wheels, boards and horns ("a hunter that collects trophies of its prey is open") and a plain brass visor | Skull trophies, skinned prey, that film's mask |
| T6 r3's judge | A game villain's long silver hair over a long dark coat | Velvet's long dark coat | The long silver hair: hers is short and dark |
| research, house rows | The nearest skating deckbuilder's zine of falls, its centrefold, a trick earning a page | A zine: the booklet she carries, and the run's map drawn across its double page | Falls, a centrefold, a page earned by a trick: the run page is a map of the place and nothing else |

## 13. A painted picture, if one is ever needed

Nothing here is painted, and the slice makes no flat picture (LN527). If a later stage must paint one, it is a
paint-over: render the scene from the code, and pass the render to `yard/tools/art/codex_image.py` as the reference
with the blocks below. The blocks name no game and none of its signs.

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
- **Wheels**: a small old woman with short pale hair, a faded sulphur shawl, her legs ending below the knee in two struts on skate wheels, pulling a small cart of boards.
- **A trooper of the Levy**: a long mud-heavy greatcoat in grey olive drab, a dented steel helmet that does not match, an empty sack, a long rifle with a bayonet fixed, a tired young face.
- **One of the Unbending**: scarred blackened iron plate with a bone-coloured tabard, a smooth bell helm with one slit, a bell-headed war hammer.
- **A brute of the Greedyguts**: dull green skin, a heavy jaw with two tusks, scrap iron, a stained bib, a chipped cleaver and a meat hook on a chain.
- **An Attendant**: dark ancient metal, almost black, a long charcoal slate coat, two cold white points for eyes, a tall staff ending in a long blade lit cold white at its core.
- **Lord Alabaster**: dark ancient metal, an alabaster-white frock coat, white gloves, a small lens on a chain.

## Pose words

- **idle**: at rest, the weight set, the weapon held ready.
- **attack**: the contact frame: the blade, hammer, bayonet or cleaver at the point of contact, the whole weight behind it.
- **hit**: thrown back, the whole body, the weapon swinging wide.
- **sit**: seated sideways on a short length of old iron handrail, the board hanging under the feet a finger above the ground.
