# Vigil: style draft-2 for *Only Skating*

Stage T6 (style), round 3, seat draft-2, 2026-12-19. One treatment, drawn in code by a Codex agent on the terms of
LN526: a three.js scene and SVG interface, no image tool, no downloaded texture, model or font, no binary. The owner
sent the look back grimdark (LN518), nearer the grim dark far future (LN519), and with weapons that read as weapons
(LN520, LN524). Paths are from the graphics lane's root.

| Where | Holds |
|---|---|
| `yard/games/only-skating/look/draft-2/` | The treatment's code (committed): the palette and style paragraph, materials, the cast, the places, the pictures, the interface, the stage for the composed screens, and `theatre.tsx`, the plug for the client |
| `yard/games/only-skating/look/draft-2/render/` | `render.ts` (the seat's render script) and the page it opens (`index.html`, `page.ts`: every shot the treatment draws) |
| `art-runs/yard-only-skating/style/draft-2/render/` | The renders (not committed; a `.gitignore` of `*`): `final/` (figures, places, cards, the gift, the story pictures, the lineup), `screens/` with `masks/`, `scenes/`, `render-log.json`, `shots.json` |

Render it again: from `yard/`, `node games/only-skating/look/draft-2/render/render.ts` (all shots; `--only id,id` or
`--kinds screen` for some). It opens the page in Chromium with the SOFTWARE flags of `yard/loops/picture-diff.ts`, in
the machine's browser slot, and takes about two minutes (121.6 s for the 55 shots and 10 masks of round 3) for the whole set.

## On one page

- **The look.** A sky at war lit rose. The far guns and the burning towers light the sky from the horizon up, one
  long rose vigil lamp under a bruised slate zenith. Everything else is a heavy dark shape cut against it: soot, wet
  slate, rust, bone and mud, a cold slate haze between the planes, and on every figure a rose rim along its back edge
  with a dim cold fill on its face. Small warm points only (candles in niches, sparks, a furnace far off); searchlights
  and flares cold white; the dark gods a crack of black edged violet, the same everywhere.
- **Light and clothes never share a hue (L58).** Rose is the light alone. Scuff wears a weathered verdigris parka,
  the Levy olive drab, the Unbending blackened iron and bone cloth, the Attendants slate-blue coats over dark bronze
  bones, Lord Alabaster a white frock coat, the Greedyguts their own green, the Bailiff a bruised violet-grey.
- **The grim dark far future at a glance (LN519).** Giant knights in gothic plate twice a trooper's bulk; conscripts
  in greatcoats and mismatched helmets with bayonets fixed; tall metal skeletons with long lit-core blades; hunched
  green brutes with cleavers; a horned collector in a long coat with hooked blades; a cathedral city at a scale that
  dwarfs them all. Every design is the game's own (section 2).
- **Each act keeps the story's ground and light (story 5.2).** The holy stair in a cold haze under the rose war sky;
  the front's mud and wire under a low cloud lit rose from beneath, flares hanging white; the collector's dome with
  its painted, flaking noon and one torn panel where the war's rose shows through.
- **Drawn in three dimensions:** every figure, weapon and prop, the places, the card pictures, the gift, the story
  pictures, the stash things. **Drawn as SVG and HTML:** the plates, intents, chips, the hand's frames, Energy, End
  turn, the run page and the captions.

## 1. The direction, and why

The research gave five look directions (`docs/yard/only-skating/research/look.md` section 7); the style stage's seats
take one each, and on round 1 this seat took B, paper and one hot rose, the eighties. LN518 retires the bright
eighties ink, so the seat keeps B's lead hue and moves it into the dark: rose stops being a print colour on paper and
becomes the one light of the world. It differs from direction A (a cold blue haze lit from behind, the finish) in both
lead hue and light: here the lead light is low and rose, from the horizon, and the cold blue is only the haze.

Why rose holds the grim dark far future: a war sky glowing red behind gothic spires is the kind's own picture, and
the cathedral's red vigil lamp is a light that never goes out. It is kept off red and orange (HSV 328 to 340 degrees,
the art check's rose band), so no screen is led by orange, and off violet, which is the gods' crack alone.

## 2. What belongs to the game the look is of, and how each is held

From the research's belongs lists (`docs/yard/only-skating/research/belongs/`: `grimdark`, `xenos`, `chaos`) and LN281.
Every brief to Codex carried this list, and every figure was looked at against it.

| The cue (whose) | Row | Held by |
|---|---|---|
| The armoured knight as Games Workshop draws him: oversized rounded shoulder pads with badges, the backpack unit, an eagle or winged skull on the chest, chapter numerals and heraldry, wax seals with parchment, a grilled or beaked helm, a boxy rifle | grimdark-9, grimdark-11, grimdark-36, LN281 | The Unbending: layered gothic lames close to the body, a tall smooth bell helm with one slit, a plain torn bone tabard, a bell-headed war hammer; nothing on the back; no device anywhere |
| The conscript as drawn there: flak breastplate and shoulder plates, the gas-masked greatcoat regiment | grimdark-14 | The Levy: greatcoats and mismatched steel helmets (history's), faces bare, empty sacks, rifles with bayonets |
| The machine priest's cog-and-skull and rust-red robes with tendrils | grimdark-18, LN553 | Not drawn here; for the stage that draws the Wrights, the glance table below gives soot-black wool with brass, and arms that are rigid jointed tools |
| The warrior nun's fleur-de-lis helm | grimdark-20 | Not drawn here (the Sisters are stand-ins) |
| The skull hung on everything as the empire's ornament | grimdark-37 | No skull on the city's stone, banners or armour; the only skulls are the metal dead's own heads |
| The commissar's death's-head cap badge | grimdark-16 | Not drawn here (the Provosts are stand-ins) |
| The brutes as drawn there: fungus, clan glyphs, red paint, teeth-money | xenos-13 | The Greedygut: green skin, tusks and heavy jaw (the trope's), scrap armour and a stained bib with no mark on it |
| The metal dead as drawn there: green glow, ankh, glyphs, pyramids; the film robot's chrome skull | xenos-29, xenos-66 | The Attendants: dark bronze skeletons in museum guards' coats, cold white eye points and cold white blade cores, never green |
| The collector as drawn there: an adorned overlord with his staff | xenos-22, LN270 | Lord Alabaster: a plain metal skeleton in a white frock coat, one lens on a chain, white gloves, nothing in his hand |
| The eight-pointed star, the eight arrows from a centre, the gods' marks and colours | chaos-27, chaos-60, chaos-61 | The gods are a crack of black edged violet; no sign of any kind |
| The greater daemons' designs | chaos-63 | The Bailiff: horns, hooves and tail (the Christian art trope), a long coat, hooked blades |
| The film hunter's mask and skull trophies | xenos-89, LN553 | Not drawn here; the glance table gives the Huntsman a plain brass visor and trophies of wheels, boards and horns |

## 3. The places

| Act | Ground | Light | Built here |
|---|---|---|---|
| 1, *Holy Ground* | Wet black slate on a landing of the holy stair, the steps rising behind into the haze, an iron handrail, huge hooded statues' bases, plain banners, candles in niches | The rose war sky behind the spires, searchlights crossing, a cold slate haze low | `bg.holy-ground.stair`, the Act 1 fight, the intro, the wagon gate, the lineup |
| 2, *No Man's Land* | Dark churned mud and puddles, a sandbag parapet and broken concrete, wire on stakes, old bones, the wrecked tank and the flyover's broken end far off | A low cloud lit rose from beneath by the guns, white flares hanging | `bg.no-mans-land.trench`, the Act 2 fight, the flip card |
| 3, *The Deep End* | The pool's pale coping and old tiles, ropes on brass posts, plinths, black metal ribs | The painted noon between the ribs, chalky and shadowless, one torn panel showing the war's rose | `bg.deep-end.pool`, the Act 3 fight, the grab card |
| Home | Under the oldest rail in the city | As Act 1, nearer | `bg.home.rail`, the home screen |

The ground where figures stand is calm in every place: the detail is above and behind them. The busiest plate reads
5.7% (`bg.no-mans-land.trench`) in the figure band, under the accepted screens' 6.6%.

## 4. The cast

One face, one person: each figure is one rig, posed, so it is the same in every picture of it.

| Figure | Silhouette, colour, and what it holds | Scale on the stage |
|---|---|---|
| Scuff (`hero`) | A scrappy teenager on a short wooden board, a patched verdigris parka, a bag with the zine | The smallest fighter |
| Velvet | Tall and thin, a black velvet coat worn shiny, an old board whose wheels hang a finger above the ground, the gods' crack in it | Taller than a trooper |
| Wheels | An old woman on two struts on skate wheels, a dull mustard shawl, a cart of boards | |
| The Levy (trooper) | Greatcoat in olive drab, mud to the knee, mismatched helmets, empty sack, rifle with bayonet fixed | 1 (the unit) |
| The Unbending | Gothic plate, layered lames, bell helm with one slit, torn bone tabard, bell-headed war hammer | 1.70 times a trooper's height, 2.56 times his width |
| The Attendants | Dark bronze skeletons in slate-blue guards' coats, cold white eye points; a long staff ending in a long blade with a lit cold-white core | Taller than a man, thin |
| Lord Alabaster | The same metal skeleton in a white frock coat, one lens on a chain, white gloves; no staff | The tallest of the dead |
| The Greedygut | Hunched, wide, darker green, tusks, scars, scrap armour, a stained bib; a chipped cleaver and a meat hook on a chain | About 1.5 |
| The Bailiff | Horned, hooved, tailed, a tattered long coat, violet crack-light in its eyes and on two hooked blades | Taller than a trooper |

**Weapons read as weapons (LN520, LN524).** The undead's "plungers" of the last build are long staves ending in long
blades whose cores are lit cold white, fitted with old bronze rings; the knights carry bell-headed war hammers as
long as a man; the Levy rifles with bayonets; the brute a cleaver and a hook; the Bailiff hooked blades.

**The knights' weight (LN553).** The story calls them "as tall and narrow as a cathedral's pillars"; LN519 asks for the
trope's weight, which a player knows by its bulk, so they are drawn massive: 1.70 times a trooper's height and 2.56 times his width, in layered plate, measured on the rigs without their weapons.

**A glance table for the parties not drawn here** (each id has a plain stand-in in `cast.ts` until a stage draws it):

| Party | Known at a glance by | Barred |
|---|---|---|
| The Provosts | Peaked caps, long black leather coats, a whistle, a heavy pistol drawn | No badge on the cap |
| The Sisters of the Stair | Tall starched white headdresses over black plate, door-shaped shields, long swords, a hand bell | No fleur-de-lis |
| The Wrights | Hooded robes of soot-black wool over iron bodies, brass hands, cutters and clamps on rigid jointed arms, smoking censers | No rust-red robe, no tendrils, no cog-and-skull |
| The Teeming | Pale grey crawling things in thousands, chewing the concrete | No named swarm's forms |
| The Bought | Skaters changed by what they bought: one floats, one cannot stop | Never gory |
| The Licensed | Long coats, a stamped paper waved in one hand, a cutlass or heavy pistol | No seal on a ribbon |
| The Huntsman | Tall, a plain brass visor, a long gun, a weighted net, a belt of trophies of wheels, boards and horns | No film hunter's mask, no skull trophies |
| The Mummers | Ragged painted masks, a cart stage, bells, thin blades they dance with | No holo-suit blur, no flip-belt leap |
| The Oathless | The Unbending's plate split with cracks of the gods' violet, swords black along the edge, a paper to sign (built as the Unbending with cracks) | No spikes and trophies of the setting's fallen knights |
| The Forewarned | Tall and thin, long masks with the eyeholes too high, long thin glaives | No setting's elf helms |

## 5. The controls, the run page and the home (L61, B5.27)

- **Energy** is a skate wheel in a brass ring with the count on its hub and the word Energy under it. **End turn** is
  a battered board's deck, END TURN stamped on it. The draw and discard piles carry their words. Panels are flat.
- **The hand** is five cards, each with its picture, cost, name and a rarity mark on its frame that is a shape as well
  as a colour (a circle, a diamond, a triangle), so it reads in grey.
- **Intents** are a symbol and a number over each foe: a blade and its damage, a shield and its block, and the party's
  want beside it: a sack (the Levy's booty), an open jaw (the brutes' hunger), a palm (the Attendants' "off my
  floor"). Status chips sit under each plate.
- **The run** is the zine's double page lying on wet slate: her pen line solid behind her, dotted roads ahead, a shut
  road scribbled over, a lifted spot a square hole with a chain drawn up, every stop drawn by its kind (a Fight by its
  spot and its party's face, a Hard fight ringed twice, Stash an X, Rest a bag with DON'T, Shop a wheel), the boss
  drawn big at the far edge, Scuff at the stop she is on, and the key along the bottom margin.
- **The home** is under the oldest rail: Velvet sitting on the iron rail with his board hanging under his feet, Scuff on her board and Wheels with her cart beside it, and the stash under it: three things left by earlier skaters
  and a fourth wrapped in a page with DON'T on it.

## 6. The pose plan

Every move is code (`poses.ts`): a pose is a set of joint targets, and a move a list of poses at times.

| Who | Poses | Moves, with the contact frame |
|---|---|---|
| Scuff | roll (idle), pop, spin, grab, grind, land, attack, hit, defeat, and flip in code | ollie: roll, land, pop at 0.24, grab at 0.5, land at 0.84; flip: pop at 0.21, flip at 0.49, land at 0.78; grind: pop at 0.19, grind 0.32 to 0.83, land; spin: pop, spin at 0.4, land at 0.9 |
| Every foe | idle, attack, hit, recover, defeat | strike: idle, attack at 0.36 (the contact frame: blade, hammer, bayonet or cleaver at the point of contact), recover at 0.64, idle |
| Velvet, Wheels | idle, sit (Velvet), march (the Levy's column) | |

`animate(time, attack, hit)` blends toward the contact frame and the recoil for the shell's stage contract. Each
figure's defeat pose lies on the floor (checked in code against 286 pose and blend samples).

## 7. The pictures and the screens

All in `art-runs/yard-only-skating/style/draft-2/render/`.

- **Figures alone** (`final/char.<id>.<pose>.png`, 900 x 1200, cut out): Scuff in nine poses; the Levy, the Unbending,
  the Attendant, Lord Alabaster, the Greedygut and the Bailiff in idle, attack and hit; Velvet and Wheels idle. 29.
- **Places** (`final/bg.*`, 2560 x 1440): the stair, the trench, the pool, the home's rail.
- **Cards** (`final/card.spin|flip|grab|grind`), one for each kind of trick, each at a different spot; **the gift**
  (`final/relic.gift`); **the story pictures** (`final/panel.intro-city`, `panel.wagon-gate`); **the lineup**
  (`final/panel.lineup`, every figure at the stage's scale).
- **Composed screens** at 2560 x 1440 and 1024 x 768 (`screens/`, masks in `screens/masks/`): the Act 1 fight (Scuff
  against two of the Levy and one of the Unbending on the stair), the Act 2 fight (a Greedygut and a Bailiff at a
  crater's rim), the Act 3 fight (Lord Alabaster and two Attendants at the pool's coping), the run, the home.
- **Scenes** (`scenes/`, both sizes): the intro's first picture with its line ("Everybody in this city is at war.
  Scuff would rather be skating.") and the wagon gate with Scuff's question and Wheels's answer, as the bible has them.

Every number on a screen is a stand-in for the pack's (T3 and T4).

## 8. The measures

`pnpm yard art check <folder> --game only-skating` on the renders, beside the game's references
(`docs/yard/only-skating/style/references.json`, its lines read there).

| Reading | Round 1 | Round 2 | Round 3 (kept) | Line |
|---|---|---|---|---|
| The cast's red plus orange | 1.9% | 0.8% | 1.0% | at most the references' 9.8%: pass |
| The cast's lead hue | rose 5.6% (magenta 5.4%, violet 4.5%) | rose 10.0% | rose 6.0% (azure 4.6%, cyan 3.2%) | not orange: pass |
| The cast's near-black (printed, deciding nothing) | 8.9% | 4.4% | 19.0% | the references hold 32.2% |
| The cast's chroma | 17.4 | 14.1 | 14.1 | 6.6 to 22.9: pass |
| The cast's strong colour (with the kept cast) | 27.6% | 18.8% | 19.1% (the batch alone 19.1%) | at least 12.2%: pass |
| The busiest plate's figure band | 6.0% | 4.9% | 5.7% | at most 6.6%: pass |
| Screens: hues held, least | 4.53 | 4.12 | 5.01 | at least 3.83: pass |
| Screens: figure band, most | 11.6% (1024), 10.7% (2560) | 11.3%, 10.2% | 11.4% (the run, 1024), 10.0% (the Deep End, 2560) | at most 12.1% and 10.7%: pass |
| Screens: strong colour, least | 6.2% | 5.9% | 5.9% (the home, 2560) | at least 5.1%: pass |
| Scenes: hues, figure band | 3.76 to 4.70; 10.7% to 16.7% | 3.22 to 4.42 | 2.37 to 4.79; 3.8% to 14.4% | hues at least 2.02, band at most 22.2% (1024) and 27.8% (2560): pass |
| Outline: the weakest figure on a screen | 25.9 | 24.8 (11.6% of its edge under 10) | 25.5 (2.9% under 10) | at least 23.7, at most 17.5% under: pass |
| Consistency | 0 faults | 0 faults | 0 faults (29 figures) | pass |

`coverage` fails on every reading: the pool holds 185 keys (27 enemies in 87 poses, 33 cards, 12 relics, 44 places)
and a style draft draws 29 figures, 4 places, 4 cards and a gift. The kept treatment's run covers the pool (section 9).

The stage's gate run in the lane (`pnpm yard check --stage T6 --game only-skating`) reads the manifest's art, which is
still round 1's `hot-rose`: `art.public-paths` passes (197 files); `art.hue-spread` and `art.vibrancy-and-busyness`
fail because hot-rose's kept cast holds 18 and 22 pictures against the plan's 27 enemies. The pick names its own art
run and renders a figure for each enemy (`makeCast` answers all 27 ids now, 12 of them as stand-ins).

I opened every render of all three rounds: the cast as contact sheets beside each round's, every screen and scene at
1024 x 768, the places, cards, gift, panels and the lineup.

**Beside the yard's other looks (LN526 (5)).** No tool measures this yet (ask `T6-look-near`, open, filed by another
seat). Read by hand on each look's kept finals with the art check's `measure.py`, two ways:

| Look (kept finals) | Distance, absolute shares | Distance, hue mix |
|---|---|---|
| delve's `voxel` to beast's `gloss` (the line) | 0.652 | 1.046 |
| Vigil to delve's `voxel` | 0.894 | 1.100 |
| Vigil to beast's `gloss` | 0.580 | 0.988 |
| Vigil to last-train's `night-line` | 0.444 | 1.130 |
| Vigil to the first game's `B` | 0.377 | 1.306 |
| Vigil to this game's `hot-rose` (retired) | 0.348 | 0.537 |

*Absolute shares:* L1 over the twelve hue bands' shares of all pixels and the near-black share, each look's mean over
its finals (up to 80 pictures, figures read inside their alpha). *Hue mix:* L1 over each band's share of the look's
saturated pixels alone, so a muted look and a vivid one of the same hues read as near. On absolute shares every muted
look sits near every other (beast and last-train are 0.485 apart); Vigil is muted and, since round 3, dark, so it
reads near the first game's and last-train's. On the hue mix it is farther than the line from all but beast's gloss
(0.988 against 1.046), whose cyan and azure it shares through Scuff's verdigris, the Attendants' slate-blue coats and
the dome's painted sky. Neither reading is the harness's; the line is the pick's to read when `T6-look-near` is
answered. Scripts and readings: the seat's scratch, `looks/`.

## 9. What it costs, and what the tool did badly

**The drawing.** Three Codex rounds on one thread (`gpt-6.3-astra`, reasoning `xhigh`), each briefed by the seat with
the faults it saw in the last round's renders:

| Round | Wall clock | Input tokens (cached) | Output tokens | Shots |
|---|---|---|---|---|
| 1 | 42 min | 22.9 M (22.3 M) | 85 k | 54 and 10 masks |
| 2 | 30 min | 37.4 M (36.4 M) | 131 k | 55 and 10 masks (adds the lineup) |
| 3 | 102 min | 46.9 M (45.4 M) | 156 k | 55 and 10 masks |

The image plan spent nothing: no picture was generated.

**The render.** Software GL in one browser slot: round 3's full set took 121.6 s (figures 0.8 to 1.4 s, places 2.2 to
3.4 s, cards about 2 s, panels 4.7 to 6.4 s, screens with masks 1.4 to 11.5 s, scenes 2.8 to 6.1 s); round 1's took 45 s
before the darker passes.

**At the full count.** The pool asks 185 keys. Rendering all of them at round 3's times is about five minutes. Drawing
them is the cost: twelve parties are stand-ins (two or three Codex rounds to build their rigs from the glance table),
twenty-nine more card pictures (the same Scuff rig at the tricks' spots: about one round), eleven relics (one round),
and forty more places as variations of the four grounds (one or two rounds): five to seven rounds of 30 to 100 minutes,
each in a fresh thread (section 10, decision 6).

**What the tool did badly.**

- Round 1 drew clean plastic toys: frontal light, chibi heads, a pink glow round every outline like a sticker, knights
  as boxy robots the height of a trooper, the metal dead as masked men in coats, a mirror floor in every act, the
  intro's column bright yellow, the brutes' hunger intent as a crown.
- It twice sat Velvet on air at home before building the rail under him.
- It let the rose onto clothes (the Levy's coats in the intro, the Attendants' coat linings) until told twice.
- In round 3 the Levy's olive came back as a bright lime green, near the brutes' green (open, section 12).
- Faces and hands still show the primitives they are built from; the ranks repeat; at 1024 x 768 the cards in the
  hand lose most of their trick detail; the knight's hammer crowds the sergeant's intent on the Act 1 fight.
- The thread slowed as it grew: round 3's turns took minutes each after the stream fell back from WebSockets to HTTPS
  ("websocket request exceeds the peer's message size limit").

**What it did well.** The Attendant's lit blade read as a weapon from its first render; the screens' layout and type
read at 1024 x 768 from round 1; it checked its own rigs (286 pose and blend samples), measured its own renders against
the references' lines, stayed in its paths and never touched the render script.

## 10. Decisions

1. **The direction.** B's rose kept as the lead and moved into the dark as the one light of the world, since LN518
   retires B's paper. Other choice: take another of the research's directions (C's violet nave). Evidence: the seat
   must differ from the others in lead hue and light; violet is the gods' and delve's; rose holds in the check's rose
   band with red plus orange at 1.0%. To overrule: `P.vigil` and the light rig in `palette.ts`, `materials.ts`,
   `stage.ts`.
2. **The knights are massive,** where the story says "tall and narrow as a cathedral's pillars" (LN553 names the
   conflict; LN519 asks for the trope's weight). Evidence: the lineup panel. To overrule: the proportions in
   `armour.ts`, and the story's glance in its section 5.3.
3. **Dark, with near-black in the shadow cores** (the cast's near-black 19.0%, the screens' broad fields still above
   it). Other choice: round 2's grey haze (4.4%). Evidence: the owner's "dark, heavy"; the references hold 32.2%; every
   line still passes. To overrule: the grade in `stage.ts`.
4. **The composed screens are drawn by the treatment's own stage** on the shell's camera contract, not by the shell's
   `world()`, which would put a fixed cyan halo behind every foe. Ask `T6-cinema-colours` filed. To overrule: draw
   them through `packages/shell/src/cinema/scene.tsx`.
5. **The render service.** Chromium cannot start inside Codex's sandbox, so a service in the seat's scratch ran the
   seat's render script (pinned by its hash) on Codex's requests, letting Codex look at its own renders. Other choice:
   Codex blind, the seat rendering after each round. Nothing to overrule in the treatment.
6. **One thread for all three rounds,** so Codex kept its own code in mind. Cost: round 3 ran three times slower. A
   later stage should brief a fresh thread from `notes-codex.md`.
7. **The lineup panel** (`panel.lineup`) was added to judge scale; it is measured as a picture. To overrule: drop it
   from the shot list in `render/page.ts`.
8. **System fonts** (Arial, Courier New, Georgia) in the interface, since no font file may be added. To
   overrule: the stacks in `ui.ts`.

**Carried from round 1's result (`run/results/T6/r1/`), and dropped.** Carried: the run page's grammar (the zine's
double page, her pen line, dotted roads, scribbled roads, the lifted square on a chain, each stop by its kind, the boss
drawn big, the key), Energy as a skate wheel and End turn as a board's deck, intents as each party's want (sack, jaw,
palm), rarity marks as shapes, the knights on the intro's wall (LN281), rose as this treatment's own hue, the 720 as
two full turns. Dropped: the paper ground and the ink (LN518), every painted picture (LN526: no image tool), Scuff's
rose (rose is the light now, L58), the knights drawn narrow (LN519, LN553), the zine page's bright paper (now
soot-stained).

## 11. For the pick (LN526 (6))

- **The code to move:** everything in `yard/games/only-skating/look/draft-2/` but `render/`. `theatre.tsx` builds the
  client's `Theatre` and title from `makeStage` and `makeTitle` with this treatment's `Cinema` (`makeWorld` with
  backdrops `holy-ground`, `no-mans-land`, `deep-end`, `home`, `title`; `makeCast` for `hero`, the named figures and
  every `enemy/<id>` in the content). It typechecks; it has not been mounted in the client.
- **poses.json** is written from `poses.ts` (section 6).
- **The shell's stage fights this look** (ask `T6-cinema-colours`): it puts a sprite in a fixed cyan (`0x66ccff`)
  behind every foe, warm flashes and rings in fixed colours, its own hemisphere light, sparks and a dark vignette, and
  dims a figure by scaling its materials' colours, which this treatment's shaders do not read. The composed screens
  were drawn by the treatment's own stage on the shell's camera contract, without those.
- **Stand-ins:** `provost`, `sister`, `wright`, `marshal`, `shrine_walker`, `crawler`, `owing`, `privateer`,
  `huntsman`, `swarm_mother`, `mummer`, `seer` draw a plain figure until their party is built (the glance table).

## 12. Open

- The Levy's coats render a bright lime green since round 3, near the brutes' green; the brief asked a muddy olive
  drab (`P.drab` and `P.fern` in `palette.ts`, the Levy's costume in `costume.ts`).
- The look's distance from beast's gloss on the hue mix is 0.988 against the line of 1.046, and on absolute shares
  Vigil is under the line against every look but delve's (section 8), pending `T6-look-near`.
- Faces and hands show their primitives; the ranks repeat; the hand's card pictures lose their trick detail at
  1024 x 768; the knight's hammer crowds the sergeant's intent on the Act 1 fight at 1024 x 768.
- Twelve parties are plain stand-ins (section 4's glance table), and the pool's other cards, relics and places are not
  drawn.
- Not mounted in the client; the shell's stage fights the look until `T6-cinema-colours` is answered.
