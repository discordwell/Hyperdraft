# Pelagic: style draft-1, *the lime mat*

> Kept. The stage's pick took this treatment as the style `lime-mat` and moved its code from
> `yard/games/pelagic/art/look/draft-1/` to `yard/games/pelagic/skin/`, then built on it (LN2040). The packet is
> `docs/yard/pelagic/style/packet-lime-mat.md`, and the command is now `node games/pelagic/skin/render.ts`. What
> follows is the draft as it stood; its numbers are the draft's, not the kept look's.

Stage T6 (style) of `pelagic`, round 1, seat draft-1, 2026-12-19. One treatment, built in code. It takes direction A,
the lime mat (LN2047; research `look.md` section 8): "the floor where life feeds, one light from above on a pool of lit
ground, deep green beyond it and never black." No flat picture is generated and none is committed (LN2033). The
treatment is a three.js scene with drawn parts, under `yard/games/pelagic/art/look/draft-1/` (LN2040). Codex wrote it
(model gpt-6.3-astra at reasoning effort xhigh, LN2036) in three rounds, from the seat's briefs; the seat opened every
render after each round and sent the faults back (LN2037).

**The one command.** From `yard/`:

```
node games/pelagic/art/look/draft-1/render.ts
```

It bundles the treatment's browser entry with Vite, serves it, opens headless Chromium with software GL (the `SOFTWARE`
flags of `yard/loops/picture-diff.ts`) in the machine's browser slot, draws every job, and writes 50 pictures, 12
figure masks and `renders.json` (each render's path from the repository's root, its kind, size and pose, the frame
times, the command) into `art-runs/yard-pelagic/style/draft-1/`. It closes the browser and the server, also on failure.
`--only <names>` (a trailing `*` matches a prefix), `--out <folder>` and `--work <folder>` are optional. The full set
takes about 32 s. Renders are never committed.

## On one page

- **The look.** Soft, solid three-dimensional animals, smooth-shaded like wet nacre, standing on a pool of lit ground
  under one light from above. Lime is the light: the shafts, the pool, the mat on the bones, the living lights. Beyond
  the pool the world falls to deep green, plum or grey-green, and never to black. The figures keep their own colours
  (rose-mauve, pearl, slate, cream, lilac) under a near-white key with a lime bounce from below.
- **Three depths, three grounds.** The Blue is a pale sand-grey ledge at the shelf's edge in green sunlit water, the
  sea dropping away beside it. The Sparks is a narrow plum canyon, dark except one small pool under a hanging chain of
  living light. The Bottom is a flat plain of pale grey-lilac silt, whale bones glowing lime, far chimneys shimmering
  sulphur-yellow under falling snow.
- **The light and the clothes are different hues (L58).** The light is lime; nothing a figure wears is lime.
- **A table a Magic player knows (Q-look-7).** The gang on the left on the lit pool, the foes on the right; each
  figure's plate under its feet; followers marked Attacking or Blocking; intents over the foes as a mark and a number;
  the player's sources in a row, a used one with its light low; a hand of five with a rarity pearl on each frame; the
  mana as lit beads in a shell's cup and End turn as a pebble, both in the lower right (L61).
- **The run is the slope, side-on (B5.27).** A cliff falling from the upper left to the lower right; every stop perched
  on a ledge or set in a crevice, drawn by its kind; Maren at her stop; the way taken a trail of small lights; the
  ways open lit, the ways shut dark; Broadbill's silhouette at the foot; the whale below.
- **Measured.** Every screen is led by lime. The cast's red plus orange is 1.3% (the references' 5.5%); near-black on
  the screens is 0.1%. The nearest yard look is Last Train at 0.71 over all screens (the stage's bar is 0.29, LN2037).
  Every figure keeps its outline: the weakest on any fight reads a median 23.0 at its edge.

## 1. The look

### The style paragraph

The deep sea as a lit floor where life feeds. One light falls from above in every place and lands on a pool of ground
where the figures stand; beyond it the water falls off to deep green, then to each depth's own dark, and never to
black. The light is lime: pale lime shafts in sunlit water, a lime mat on old bones, small living lights in lime and
pale green. Figures are solid, rounded three-dimensional animals with smooth skin and a narrow white highlight like
wet shell, lit by a clear near-white light from the upper left, a soft lime bounce from the ground below and a pale
rim along their backs. They keep their own colours: dusky rose-mauve, pearl, slate, cream and lilac. Shapes are big
and few and read by their outline; the ground where figures stand is smooth, and texture stays above and below them.
Red is one small flicker on the villain's skin and nothing else.

### Colour by role

From `palette.ts`, the one place every colour is set. L*, C* and band are CIE L*, chroma and the art check's HSV band.

| Role | Colour | Reads as | Where it is |
|---|---|---|---|
| The light | `#B8E05A` | L* 84, C* 68, lime | shafts, the pool's core, the Glow colour |
| The glow | `#CFEF8C` | L* 90, C* 51, lime | lights of living things, lit edges |
| The mat | `#9CC83C` | L* 75, C* 71, lime | the bacterial mat on whale bones; the lime of a lit ledge |
| Deep green beyond | `#1F4A3A` | L* 28, C* 20, emerald | the far water of the Blue; panel ink is `#1B4135` (L* 24) |
| Heat | `#F1E769` | L* 90, C* 62, yellow | the chimneys' shimmer, the Heat mark and frame |
| Drift | `#DDD3F1` | L* 86, C* 16, pale lilac | the Drift mark and frame |
| The hero | `#996B89`, underside `#E1BACC` | L* 51, C* 25, rose | Maren, and only Maren |
| The villain | pearl `#EDE4E9`, flicker `#CD283C` | white; red | Carmine's skin and his red bands, the only red |
| The pack | pearl, a few red dots | white | squid of Carmine's ring |
| Fish of the gang | slate-green `#778A80`, cream `#EDE6C7`, lemon `#E5D53D` | neutral; yellow | Bosun; Whisk |
| The deep's animals | lilac `#BDB6C6`, plum `#504259`, lure `#EC8CD9` | neutral; magenta tip | isopod; gulper and its tail light |
| The old and the dead | shark `#7D8987`, whale `#616C77` | neutral | Old Hollis; the whale |
| Panels | ink `#1B4135`, paper `#F6F8E2`, leaf `#D2F878` | | plates, frames, controls |

### Each place, dark and light

| Act | Ground (story 5.2) | Light | Dark | Drawn here as |
|---|---|---|---|---|
| 1, The Blue | blue-green, deepening to ink blue | the sun's last shafts, pale lime, slanting from above | deep bottle-green (`#1C493A`, L* 28) | water from green-lime haze (`#79A366`, L* 63) through emerald (`#408164`) to bottle-green; a pale sand-grey ledge (`#C9C6AC`, C* 14) at the shelf's edge with the drop beside it; rounded boulders; a far school of lanternfish |
| 2, The Sparks | deep violet, darkening, never black | one living light: a hanging siphonophore chain over the ledge | muted plum (`#403748`, L* 25, C* 12) | tall narrow canyon walls, vertical and dim; a ledge of dark olive silt; one small lime pool; sparks as tiny points, mostly green |
| 3, The Bottom | pale grey-lilac silt under falling snow | pale and diffuse; the lime mat round bones; sulphur shimmer of chimneys | grey-green haze (`#697F78`, L* 51) | a flat silt plain (`#B9B3C2` to `#C9C6CF`, C* under 9) to a soft horizon; whale bones with the mat; far chimneys as thin silhouettes with rippling yellow above; marine snow |
| Home and intro | the shelf's edge, pale sand under bright water | the sun from above, the brightest light of the game | the drop's deep green | a crevice at the edge, a rock overhang over a lit sand floor; the whale sinking past |

**How the Blue is the open sea without being led by blue.** The open sea is told by depth and light, not hue: the
light comes down from above as shafts, the water darkens downward from green-lime haze to bottle-green, the ledge
ends and the sea drops away beside it, a far school drifts in the shafts. No water area is cyan or azure. Measured:
the Blue's fight is led by lime (45% to 47% of its strong colour), then emerald and green; blue, cyan and azure
hold 0% of it.

**How the Sparks stays dark without being led by near-black.** Its water is a muted plum at L* 24 to 28 with chroma
under 20, so it is dark but not near-black (under L* 20) and not saturated, and the screen's strong colour is the one
lime pool, the living light and the sparks. Measured: near-black 0.2% to 0.3% of the screen, mean L* 38, led by lime
(52% of its strong colour); in the empty canyon (`bg.sparks.canyon`) the darkest pixel is L* 21.9, 99% of it is above
L* 24.5 and its median is 28.2.

## 2. The prompt blocks

This treatment is code, so its blocks are the words a code model is given for each kind of part. They are written
for any model that builds in three.js and SVG, name no game, artist or work, and describe animals by silhouette. The
cast's lines are in section 3. A figure takes *Light for figures*; a place, a card's picture, a scene and a relic take
*Light for places*.

### Core block

```
Build everything in code at run time: three.js forms from primitives, lathe, tube and extruded shapes for animals, places and things; SVG for flat panels, marks and controls; canvas for washes and grain. No image file, texture, model or font file. Forms are solid, rounded and smooth, with a narrow white highlight like wet shell, two soft steps of shade and a pale rim of light along the back. Shapes are big and few and read by their outline at a small size. One light falls from above in every place and lands on a pool of ground at mid key where the figures stand; beyond the pool the world falls off to deep green, plum or grey-green and never to black: every ground and water area keeps CIE L* 22 or more, and near-black lives only in small parts of a silhouette (a pupil, the inside of a jaw). No water is cyan or azure as the screen's colour. Red, orange, brown and tan are the smallest things on screen: only the villain's red flicker.
```

### Light for places

```
The light is lime (#B8E05A): pale lime shafts falling from above, additive and soft; a lit pool on the ground, its core pale (#E8F7B8); lime glow on living lights and on the mat round old bones. The light fades with depth into the place's own dark, never to black.
```

### Light for figures

```
The figure's key light is near-white from the upper left, with a soft lime bounce from the ground below and a pale rim (white to faint lime) along its back. The lime never tints the figure's own colours: a lime light on a rose or warm surface turns it tan. The figure keeps its own hue; one hue never carries both the light and the clothes.
```

### Figure closing

```
A real animal only, nothing invented, no face made human: no lids, brows, smile or teeth an animal does not have. One model function a figure, used in every pose, picture and screen, so it is recognisable across all of them. Poses are functions of time over the model's joints: idle (a slow breathing loop), attack with a contact frame, hit, recover, defeat, leave. Every random number is seeded.
```

### Ground line for figures

```
On a picture of a figure alone: a transparent ground, the figure whole, nothing else. On a screen: the figure stands or hovers on the lit pool with a soft contact shadow under it, never in mid-water above the ground.
```

### Card picture closing

```
A card's picture is a small three.js scene with the same models, place and light as the fights: one subject, large and centred, on its depth's own ground and water, read at a glance at the size of a card's window. No frame, text, letter or number in the picture.
```

### Object closing

```
One keepsake alone, in three dimensions, three-quarter view, about 70% of the canvas, on a transparent ground: a real thing of the sea floor (a glass bottle with a lime light caught in it, a shell's spiral). Its flat icon for the interface is drawn separately in SVG.
```

### Scene closing

```
A scene is a wide composition of the same models and places, framed for the story's moment, with its title above and its first line under it in a flat panel, as the player sees a cutscene. No sparkle stars: a light is a soft round glow.
```

### No-text line

```
No text, letters, numbers, logos or signs anywhere in a picture; words live only on the flat panels, in system fonts.
```

## 3. The cast, by silhouette

Each is one model function in the treatment, used in every pose, picture and screen (one face, one person).

| Figure | Role | Silhouette | Colours | Model |
|---|---|---|---|---|
| Maren | the hero, an octopus | a domed mantle behind a head with two raised eye bumps (gold-lime iris, dark horizontal bar of a pupil), eight tapering, curling arms with pale suckers; a small glass bottle held in one arm. **Seven arms in Act 3's screens**: one ends short, healed | dusky rose-mauve, pale pink underside, darker spots | `cephalopods.ts` `maren` |
| Carmine | the villain, leader of a hunting squid pack | a long, heavy arrow of a body about 1.6 times a pack squid's length, a large diamond fin at the back, huge ringed eyes, eight short arms and **two long arms held forward** | pearl skin with red bands that flicker | `cephalopods.ts` `squid` |
| A squid of the pack | Act 1's enemy | the same squid, slimmer and plainer: smaller eyes, short arms only, three red dots | pearl | `cephalopods.ts` `squid` |
| A gulper | Act 2's enemy | mostly mouth: a jaw that hinges open into a loose dark pouch, a tiny eye at the tip of the snout, a long thin whip of a tail trailing behind with a small light at its tip; nothing over the head | plum-grey, pink-violet tail light | `figures.ts` `gulper` |
| A giant isopod | Act 3's enemy | a long oval of overlapping shell plates, seven pairs of legs standing on the silt, two long antennae, a fan of tail plates | pale lilac-grey | `figures.ts` `isopod` |
| Bosun | follower, a big grouper | stocky deep body, huge underslung jaw, big pectoral fins, rounded tail; **a V bitten out of his tail** in every screen after Act 1 | slate grey-green with dark mottling, pale belly | `fish.ts` `reefFish` |
| Whisk | follower, a little goatfish | slim, forked tail, two barbels under the chin | cream with one lemon stripe, yellow fins | `fish.ts` `reefFish` |
| Old Hollis | the bystander, a sleeper shark | a heavy round body, a short blunt snout, tiny fins set far back, a clouded pale eye, a low straight mouth, old scars | grey | `fish.ts` `hollis` |
| The whale | scenery | a baleen whale, huge, limp and rolled, flippers slack, jaw hanging; lying on the Bottom under Carmine at the end | slate grey | `fish.ts` `whale` |

Not built in this draft: Broadbill (drawn only as his silhouette on the run page), Auntie Glim (her lure only, as the
warm round light in *Lights All the Way Down*), the whale's jaw and ribs as the act's ground (the bones on the Bottom
stand for them), and the story's other foes.

## 4. What is three-dimensional and what is drawn in code

Everything is code; nothing is a picture file. 2072 lines of TypeScript, importing `three` only.

| Part | Module | How |
|---|---|---|
| Figures and poses | `sculpt.ts`, `cephalopods.ts`, `fish.ts`, `figures.ts`, `poses.ts` | three.js: tube geometry along curves for arms and tails, lathe for mantles and bodies, extruded outlines for fins, jaws and plates; one shader for every figure (near-white key, lime bounce, rim, nacre highlight, spots, the squid's flickering chromatophores, a dim for defeat) |
| Places | `places.ts` | three.js and canvas: water as a vertical gradient, fog with distance, additive light shafts, the lit pool, the ground's plane, far shapes per act (boulders and the drop; canyon walls and the hanging light; the plain, bones, mat and chimneys), marine snow as drifting points |
| Card pictures and relics | `pictures.ts` | three.js scenes in the fights' places and light: lanternfish and ink cloud (Blue), comb jelly and falling snow (Sparks), hairy crab and hot jet (Bottom); a glass bottle and a shell. Rendered once and reused in the hand |
| Card frames, rarity, cost | `ui.ts` | SVG: Pelagic's own rounded frame coloured by the card's colour (Glow lime, Drift pale lilac, Heat sulphur), its art window, its name, its text, attack and health as two marks with no slash, its kind (Follower, Trick); a rarity as one, two or three pearls on the frame's crown |
| Marks of colour | `ui.ts` | SVG: Glow a light in a ring, Drift a cluster of falling diamonds, Heat a small vent with horizontal ripples above it |
| Intent tokens | `ui.ts` | SVG: a mark and a number in a speech-shaped chip: strike, guard, grow, sting |
| Status chips | `ui.ts` | SVG: Attacking, Blocking, Resting (a follower that has rested: its light low, never a turned card) |
| Plates | `ui.ts` | SVG: name and health under each figure's feet; a follower's attack on its plate |
| Sources in play | `ui.ts` | SVG: a row of round source tokens by colour; a used one with its light low |
| Mana and End turn (L61) | `ui.ts` | SVG: lit beads in a shell's cup with a big number, beside a pebble-shaped End turn with its plain words |
| Top bar | `ui.ts` | health, Catch, the keepsakes shown as the things held (never a count), the act's name, the gang |
| Keepsake icons | `ui.ts` | SVG: a bottle, a shell, a stone, a tooth |
| Screens, scenes, run page | `screens.ts`, `runpage.ts` | composition in the shell's design box (1024x768 to 1440x900, uniform scale above it) |
| Browser entry and render | `page.ts`, `render.ts`, `paint.ts`, `palette.ts` | the jobs, the drawing protocol, the masks, the frame time; canvas helpers; every colour |

## 5. The screens

In `art-runs/yard-pelagic/style/draft-1/screens/` at the size grid's largest and smallest, 2560x1440 and 1024x768
(the 4:3 one laid out for 4:3, not cropped), each with its figure mask in `screens/masks/`; the two story pictures in
`scenes/`. Card names, numbers and text are stand-ins for later stages.

| Screen | What is on it |
|---|---|
| `fight-blue` | the ledge at the shelf's edge; Maren, Bosun (Blocking) and Whisk (Attacking) on the lit pool; two squid of the pack, intents a sting of 3 and a strike of 5; a hand of five |
| `fight-sparks` | the canyon, low key; the gang in the one pool under the hanging light; a gulper, jaw open, and a squid of the pack; Bosun's tail torn |
| `fight-bottom` | the silt plain, bones and mat, far chimneys, snow; two giant isopods on the silt; Maren with seven arms |
| `boss-carmine` | Carmine resting on the whale's back on the Bottom, two squid of his ring beside him, his intent a strike of 8 |
| `run` | Act 1's page of the slope (section 5.1) |
| `home` | the title *Pelagic* over the shelf's edge; the gang in their crevice; Old Hollis drifting past; the whale far below, small, limp, sinking; Start and Settings |
| `scenes/intro-1` | *The Whale Goes Down*, the first picture: the whale huge, limp and rolled, sinking past the edge; the gang small in their crevice; Whisk: "Is it asleep?" |
| `scenes/a2-open` | *Lights All the Way Down*: Maren on the last dim ledge stretching one arm over the edge; the dark full of tiny lights; far down the pack's red and white; the slope narrowing into one canyon and a single warm round glow in its mouth; Bosun: "I can't see a thing down there." |

Every fight keeps its tallest figure taller than half the figure band (L57-figure-size): Maren stands 460 px tall at
2560x1440 and 214 px at 1024x768, where half the band is 300 px and 120 px. The figure masks hold every animal that stands as a figure (Hollis included) and leave out
the whale.

### 5.1 The run: the slope, side-on (B5.27-run-page)

| What a glance must say | How it is drawn |
|---|---|
| Where she is | Maren herself, on the lit ledge of her stop |
| The way taken | a trail of small lime lights behind her along the rock |
| The ways open | paths along the rock lit faintly, the next stops' ledges lit and labelled |
| The ways shut | gone dark, their stops shapes with no light |
| What each stop is | a thing of the slope: Fight, a hunter's eyes in the dark with its mark; Hard fight, bigger eyes ringed twice; Unknown, a light nobody knows; Treasure, a heap of shells; Shop, small pale shrimp on a rock; Rest, a crevice with a soft light in it; Boss, Broadbill's silhouette drawn big at the foot |
| Where it leads | the whale's dark shape in the water below the foot |
| What the signs mean | the key in plain words (Fight, Hard fight, Unknown, Treasure, Shop, Rest, Boss) |

## 6. The measures

All from the art check's own code: `pnpm yard art check <folder> --game pelagic` for the verdicts, its `measure.py`
for each picture and `screen.py` for each screen with its mask. The references are the harness's fallback for
pelagic (`yard/tools/art/check/references/pelagic.json`, the research's 58): red plus orange 5.5%, chroma 4.8 to 25.8,
near-black 40.5%. No style is picked yet, so the vibrancy floor, the busyness line, the screens' line, the outline
line and the scenes' lines are not recorded.

### The cast and the pictures

`art check art-runs/yard-pelagic/style/draft-1`: **UNDECIDED** (no part failed).

| Reading | Value | Verdict |
|---|---|---|
| Red plus orange, the cast's 22 pictures | 1.3% (the references 5.5%) | pass |
| Dominant hue of the cast | rose 6.0% (magenta 5.6%, violet 5.0%, yellow 3.1%, red 1.3%) | rose and magenta over the references' mean plus 5 points: advisory |
| Near-black, the cast | 3.6% (the references 40.5%) | printed |
| Chroma, the cast | 15.8 (the references 4.8 to 25.8) | inside the band |
| Strong colour, the cast | 21.6% | undecided: no floor until a style is picked |
| Busiest plate's figure band | 2.0% (`bg.blue.ledge`) | undecided: no line |
| Consistency | 22 figures, 0 faults | pass |
| Likeness | one face found (Maren's); no pair of different people | listed |

Each picture (measure.py; figures inside their alpha, plates as plates):

| Picture | Red + orange | Near-black | Dominant | Chroma | Strong colour | Edges |
|---|---|---|---|---|---|---|
| bg.blue.ledge | 0.0% | 0.0% | lime | 28.8 | 74.9% | 1.4% / band 2.0% |
| bg.bottom.plain | 0.0% | 0.0% | lime | 10.9 | 6.0% | 1.1% / band 1.0% |
| bg.sparks.canyon | 0.0% | 0.0% | lime | 9.3 | 7.3% | 0.4% / band 0.1% |
| card.comb_jelly | 0.0% | 0.0% | magenta | 11.1 | 1.9% | 11.8% |
| card.hairy_crab | 0.0% | 0.1% | lime | 7.0 | 0.2% | 10.1% |
| card.ink | 0.0% | 0.0% | emerald | 27.5 | 86.1% | 4.5% |
| card.jet | 0.0% | 0.0% | yellow | 8.2 | 4.1% | 5.1% |
| card.lanternfish | 0.0% | 1.0% | emerald | 26.8 | 82.1% | 10.6% |
| card.snow | 0.0% | 0.0% | lime | 10.7 | 0.0% | 8.5% |
| char.bosun.idle | 0.0% | 1.6% | lime | 8.6 | 3.4% | 12.6% |
| char.carmine.idle | 8.3% | 7.1% | red | 15.0 | 10.0% | 14.1% |
| char.carmine.attack | 8.2% | 6.5% | red | 14.8 | 9.7% | 12.6% |
| char.carmine.hit | 6.7% | 8.2% | red | 16.2 | 8.3% | 20.2% |
| char.carmine.leave | 4.6% | 3.9% | violet | 18.2 | 41.3% | 14.1% |
| char.gulper.idle | 0.0% | 11.3% | violet | 18.0 | 22.4% | 16.3% |
| char.gulper.attack | 0.0% | 15.6% | violet | 18.5 | 22.2% | 15.8% |
| char.gulper.hit | 0.0% | 6.0% | violet | 18.4 | 30.1% | 21.3% |
| char.gulper.leave | 0.0% | 0.2% | magenta | 14.3 | 3.4% | 12.7% |
| char.isopod.idle | 0.0% | 0.9% | lime | 10.6 | 1.1% | 7.2% |
| char.isopod.attack | 0.0% | 0.9% | lime | 10.9 | 1.3% | 10.1% |
| char.isopod.hit | 0.0% | 0.9% | lime | 10.8 | 1.0% | 10.8% |
| char.isopod.leave | 0.0% | 0.9% | lime | 11.7 | 1.2% | 8.6% |
| char.maren.idle | 0.0% | 0.7% | rose | 23.0 | 72.0% | 14.8% |
| char.maren.attack | 0.0% | 0.7% | rose | 23.2 | 73.6% | 13.8% |
| char.maren.hit | 0.0% | 0.8% | rose | 22.9 | 69.3% | 16.4% |
| char.pack_squid.idle | 0.4% | 2.9% | yellow | 11.0 | 1.9% | 6.8% |
| char.pack_squid.attack | 0.4% | 2.8% | yellow | 10.7 | 1.5% | 4.9% |
| char.pack_squid.hit | 0.4% | 3.3% | yellow | 13.6 | 2.4% | 11.6% |
| char.pack_squid.leave | 0.2% | 1.3% | violet | 17.3 | 47.5% | 7.8% |
| char.whisk.idle | 0.1% | 2.2% | yellow | 35.6 | 49.3% | 6.7% |
| panel.parts | 0.0% | 0.0% | emerald | 21.6 | 74.2% | 30.7% |
| person.hollis | 0.0% | 0.4% | lime | 5.1 | 2.4% | 3.0% |
| relic.bottle | 0.0% | 0.0% | lime | 19.2 | 34.1% | 7.9% |
| relic.shell | 0.0% | 0.0% | magenta | 12.0 | 21.6% | 15.6% |

Carmine carries the cast's red (about 8% of his own pixels, his flicker): the villain's one accent, by design. The
gulper's near-black is the inside of its pouch.

### The screens

`art check art-runs/yard-pelagic/style/draft-1/screens`: screens and outline **undecided** (no line recorded); the
four scenes **fail** as "a scene read against no line", because the references record no scene line before a style
is picked. The fault is the check's state, not the pictures; the synthesis records the line when it picks a style.

| Screen | Red + orange | Near-black | Leads (share of strong colour) | Chroma | Strong colour | Hues held | Figure band | Weakest outline (median / share under 10) |
|---|---|---|---|---|---|---|---|---|
| fight-blue 1024 | 0.0% | 0.1% | lime 46.9% | 27.3 | 60.1% | 3.74 | 8.4% | 29.4 / 0.0% (Bosun) |
| fight-blue 2560 | 0.0% | 0.1% | lime 45.0% | 27.5 | 61.4% | 3.80 | 11.6% | 29.4 / 2.1% (Bosun) |
| fight-sparks 1024 | 0.0% | 0.3% | lime 52.0% | 12.9 | 13.8% | 4.49 | 8.2% | 23.0 / 0.3% (Bosun) |
| fight-sparks 2560 | 0.0% | 0.2% | lime 51.7% | 12.8 | 14.1% | 4.53 | 11.0% | 27.6 / 0.1% (Bosun) |
| fight-bottom 1024 | 0.0% | 0.1% | lime 42.4% | 14.3 | 13.2% | 4.41 | 9.8% | 28.2 / 0.0% (an isopod) |
| fight-bottom 2560 | 0.0% | 0.1% | lime 42.0% | 14.2 | 13.8% | 4.40 | 12.7% | 29.6 / 0.0% (an isopod) |
| boss-carmine 1024 | 0.2% | 0.2% | lime 41.3% | 14.6 | 13.7% | 4.88 | 10.6% | 30.7 / 0.0% (Maren) |
| boss-carmine 2560 | 0.2% | 0.2% | lime 40.6% | 14.6 | 14.6% | 4.93 | 12.8% | 29.9 / 0.3% (Maren) |
| run 1024 | 0.0% | 0.1% | lime 56.0% | 29.3 | 79.1% | 2.74 | 9.5% | 69.0 / 0.0% |
| run 2560 | 0.0% | 0.1% | lime 52.1% | 29.6 | 84.3% | 2.83 | 7.3% | 65.5 / 0.0% |
| home 1024 | 0.0% | 0.0% | lime 40.2% | 28.0 | 71.5% | 3.23 | 3.7% | 17.8 / 0.6% (Bosun on pale sand) |
| home 2560 | 0.0% | 0.0% | lime 40.5% | 28.0 | 71.6% | 3.24 | 4.3% | 21.3 / 1.6% (Bosun) |
| scenes/intro-1 1024 | | | | | 58.9% | 3.21 | 4.3% | |
| scenes/intro-1 2560 | | | | | 52.4% | 3.20 | 4.7% | |
| scenes/a2-open 1024 | | | | | 5.7% | 4.67 | 1.4% | |
| scenes/a2-open 2560 | | | | | 4.7% | 4.86 | 1.7% | |

**No figure loses its outline.** Round 2's Bottom lost it: pale lilac isopods and pearl Carmine against pale silt and
haze read a median 10.4 to 10.9 with 46% to 48% of their edges under 10. Round 3 darkened the far haze and silt
behind the figures' band a step toward grey-green, kept the pale silt in the foreground and the lit pool, and added
no outline line; the weakest figure on the Bottom now reads 28.2.

### Distance from the yard's looks (LN2034, LN2018, LN2037)

The distance is half the summed absolute difference of the twelve-band shares of saturated pixels, against the yard's
looks as T1 measured them (research `look.md` table Y), on all twelve composed screens.

| Screens | Leads (of saturated) | Nearest yard look | Distance |
|---|---|---|---|
| All twelve | lime 47%, green 23%, emerald 21% | Last Train | 0.71 |
| fight-blue | lime 45% to 47%, emerald 27% | Her Mark (backgrounds) | 0.67 to 0.68 |
| fight-sparks | lime 52%, yellow 13% to 14%, rose 11% | Last Train | 0.66 |
| fight-bottom | lime 42%, yellow 28% to 29% | Only Skating | 0.67 to 0.68 |
| boss-carmine | lime 41%, yellow 26% to 27% | Only Skating | 0.66 to 0.67 |
| run | lime 52% to 56%, green 29% to 30% | Last Train | 0.76 |
| home | lime 40%, green and emerald 29% each | Her Mark (backgrounds) | 0.68 to 0.69 |

Every screen is at least 0.66 from every yard look; the stage refuses a look nearer than 0.29 (LN2037). Its red plus
orange is 0.0% to 0.2% and its near-black 0.0% to 0.3%: it is neither orange on black nor led by near-black. The
research measured direction A's own references at 0.67 from their nearest yard look; the built look keeps that
distance.

### Frame time

`render.ts` animates each fight for 36 frames (the idles playing, the Bottom's snow falling), forcing each frame to
finish with a one-pixel read, in headless Chromium with software GL:

| Fight | 1024x768 | 2560x1440 |
|---|---|---|
| fight-blue | 11.0 ms | 9.6 ms |
| fight-sparks | 11.3 ms | 12.2 ms |
| fight-bottom | 15.5 ms | 17.7 ms |
| boss-carmine | 12.3 ms | 12.3 ms |

This is the animated layer: the figures and the snow, redrawn each frame over the place, which is drawn once and held
(water, ground and light do not move during a beat). The wide stage draws that layer without multisampling. Round 1
redrew the whole scene each frame: 21 to 28 ms at 2560x1440. Codex's own repeats in round 3 ranged 13 to 30 ms with
one 66 ms outlier at 1024 on a busy machine; the numbers above are the seat's run of `render.ts`.

## 7. What belongs to other works, and how this draft keeps off it

From the research's lists (`docs/yard/pelagic/research/belongs/look.json` and `owned.json`); the briefs carried the
list to Codex, and every render was checked against it by eye.

| Row | What belongs to that work | How this draft keeps off it |
|---|---|---|
| owned-9, owned-39 | Magic's card frame and where it puts each part; its card art | Pelagic's own rounded frame: the art window on top, the name and text under it, the kind on a band at the foot with attack and health as two marks and no slash, the cost as Pelagic's marks on the left edge, rarity as pearls on the crown; every picture made here |
| owned-10, owned-11 | the five mana symbols and the tap and untap symbols | three marks of Pelagic's own (a light, falling diamonds, a vent's ripples); a rested follower shows its light low and a Resting chip, never a turned card or an arrow |
| owned-34, owned-35 | a sea set's water column as tiers of feel; its manta-ray symbol | the depths are nature's, named by the story (The Blue, The Sparks, The Bottom); no manta anywhere |
| owned-38 | a sea set's fallen whale gods | the whale is an animal, dead and sinking; its bones feed a mat of life and nothing divine is left there |
| look-1, look-2, look-12 | a diver's or a helmet's view, alien plants, a vehicle cockpit | no diver, mask, helmet or craft in the story or the look (LN2047); every animal is real |
| look-3 | a lone diver among vast sunlit schools | no diver; the school of lanternfish is far and small |
| look-4, look-5, look-6, look-7, look-13 | a trawler's grid hold; a rust-red cabin; a submarine cutaway and its sonar; a drowned station; a brass submarine | none of these; no machine at all |
| look-8, look-10 | a dive suit's contour map; a documentary blue ocean and a lab's scanner | the run is the slope itself seen side-on; the look is led by lime, never blue |
| look-9 | a monochrome ink abyss with a helmeted diver | colour throughout; nothing near black |
| look-11 | a 1970s diver and a little yellow submersible | no diver or submersible |
| look-14 | Slay the Spire's fight screen (hero left with an intent over each foe, a fan of cards, an energy orb lower left, a parchment map) | the kind's layout is anyone's; drawn Pelagic's way: a gang of three on a lit pool, followers' Attacking and Blocking, sources in play, a flat hand of five, the mana as beads in a shell cup in the lower right; the run is the slope, not a map |
| look-15 to look-23 | a candlelit table; stacked train floors; a snowy town; two pixel ships; a painted arena; a two-row wooden board; hexes; a board of slots; an anime lobby | open water over a lit floor, no board or slots |
| the yard's looks (LN2018) | flat figures side-on on a band, a cool cyan to violet gradient ground, a dark-slate bar with light cards | rounded three-dimensional figures on a lit pool in depth; lime-led grounds; a dark-green top bar and card frames edged in the card's own colour; 0.66 or more from each look (section 6) |

## 8. The pose plan

Built in code from the start, in `poses.ts` and each model's own moves. Every pose is a function of time over the
model's joints; a picture shows its held moment.

| Move | Timing (beat 0 to 1) | Every figure | Its own move |
|---|---|---|---|
| Idle | a loop in seconds | a slow breath: the body rises and falls, sways, scales a little | the squid's chromatophores flicker; the gulper's jaw breathes; the isopod's legs paddle; arms curl |
| Attack | wind-up 0 to 0.25, **contact at 0.54**, follow-through to 1 | coils back, strikes forward and stretches, eases back | Maren lunges with her arms forward and her mantle's jet; Carmine darts arrow-first, the long arms snapping out; the gulper's jaw gapes; the isopod rears and clamps its mandibles |
| Hit | **peak recoil at 0.32**, eased back by 1 | knocked back and squashed, tilted | arms and tail flung back |
| Recover | 0 to 1 | the residue of the last attack or hit settles into the idle | |
| Defeat | 0 to 1 | sinks, tilts over and dims | |
| Leave (LN2044) | held at 0.81 | the leaving move a family | a squid jets away backward behind a puff of plum ink, Carmine's long arms trailing; the gulper closes its pouch and sinks back tail-first into the dark; the isopod curls into a ball and settles into the silt |

The pictures hold idle, attack (its contact frame) and hit for the hero, the villain and an enemy of each act, and
leave for each enemy family; recover and defeat run in code and are not rendered as pictures.

LN2044 also counts 37 ways in or out that are a picture with no words, and 53 more lines with a picture, all to be
drawn in code. Here each is a composition like `intro-1` and `a2-open`: the same models and places framed for the
moment, in `screens.ts`. A leaving move a family is above; the rest wait for the pictures' list from the story.

## 9. What it costs, and what the tool did badly

**This draft.** No image plan spent: no picture was generated. Three Codex rounds, each a fresh run with the seat's
brief:

| Round | Wall time | Input tokens (cached) | Output tokens | What it did |
|---|---|---|---|---|
| 1 | about 35 min | 14.8 M (14.4 M) | 52 k | the whole treatment: 15 files, 1670 lines |
| 2 | about 36 min | 14.0 M (13.8 M) | 44 k | seventeen faults the seat saw by eye in round 1's renders |
| 3 | about 21 min | 8.3 M (8.1 M) | 16 k | the Bottom's outline and five small faults |

Rendering the full set (50 pictures and 12 masks) takes about 32 s in software GL. All under the ChatGPT plan.

**The full count, estimated.** A built look's cost is code, not pictures. Each new animal is one model function: this
draft's run from about 25 lines (Hollis) and 35 (the gulper) to about 60 (Maren, the squid, the isopod); each new place is a branch
of `places.ts`; each card picture is a small scene of about 20 to 40 lines in `pictures.ts` reusing the models; each
story picture is a composition in `screens.ts`. Once written, every picture and every size re-renders in seconds, and
a change to the palette or the light reaches every picture at once.

**What the tool did badly.**

| What | How it showed | What fixed it |
|---|---|---|
| A second style for the cheap parts | round 1's cards and relics were flat 2D vector stickers beside 3D figures | asked for every picture as a three.js scene in the fights' light; the flat icons kept for the interface only |
| One model for two roles | Carmine was the pack squid scaled up | his own proportions, eyes, arms and bands, checked side by side |
| Human faces | Maren with heavy-lidded yellow eyes; Hollis with a smile | the animal's own eye and mouth named, and "no face made human" |
| Mixed-up animals | the gulper took an anglerfish's lure and a fangtooth's teeth | the gulper's own parts named, the lure named as another animal's |
| One ground for three acts | the same lime sand and tube worms everywhere; the dark act lit like day; green silt on the Bottom | each depth's ground, light and far shapes named, tube worms named as wrong on a sunlit ledge |
| Placement | isopods standing in mid-water | figures on their ground with a contact shadow |
| A node graph for a run page | stops as circles on straight lines over a green field | the slope side-on, stops on ledges, paths along the rock |
| Fixing one reading broke another | true pale lilac silt (round 2) made pale figures lose half their edge | `screen.py`'s outline reading per figure, then a darker far haze behind the figures' band |
| A number's scope moved | to bring the frame time down it began drawing the place once and timing only the figures | said in section 6 beside the earlier whole-scene numbers |
| Its sandbox | Chromium cannot start in Codex's workspace sandbox (the system refuses a socket option) | the seat ran a render bridge outside it that ran none of Codex's node code; the seat runs `render.ts` |

## 10. The research's questions for T6, answered

| Question | Answer here |
|---|---|
| Q-look-1: the direction, and its distance from the yard's looks | A, the lime mat (LN2047); built, it sits 0.71 from the nearest yard look over all screens and 0.66 or more on every screen, as far as its references (0.67) |
| Q-look-2: the midnight zone dark without near-black | a muted plum water at L* 24 to 28 and chroma under 20, one small lime pool; near-black 0.2% to 0.3% of the Sparks' screens, led by lime (section 1) |
| Q-look-3: vivid, inside the references' chroma band? | the cast sits inside (15.8 against 4.8 to 25.8); the vividness is in the light (lime at C* 68 to 71) and the grounds, not the figures |
| Q-look-4: which animals can be built in code | all of this cast, the midnight's included: the gulper's pouch is a hinged extrusion and its tail a tube; the isopod is overlapping plates; the squid is a lathe mantle with tube arms; the comb jelly, the siphonophore chain and the lanternfish's photophores are rings, lines and points of light |
| Q-look-5: a calm floor in the figure band | no thicket, stipple or rubble where figures stand; tube worms removed; the busiest plate's band 2.0%, the fights' figure band 8.2% to 12.8% |
| Q-look-6: does the light change going down? | yes, by depth and with no craft: sun shafts in the Blue, one living light in the Sparks, the mat and the chimneys' shimmer on the Bottom |
| Q-look-7: the deep and a Magic table at once | the gang left on the pool, foes right, followers marked Attacking and Blocking, sources in play in a row, a hand along the bottom, mana and End turn lower right; the deep is the ground and the light round it |

## 11. Decided here

Each is a choice the owner could have been asked; each says how to overrule it.

| Decided | Instead of | Why | To overrule |
|---|---|---|---|
| Direction A, the lime mat | another direction | given to this seat (LN2047) | pick another draft |
| Every picture a three.js scene, cards and relics included | cards and relics as flat SVG pictures | round 1's flat cards read as a second style beside the 3D figures | draw the card art in `pictures.ts` as SVG |
| A near-white key light on figures; lime only in the place's light | a lime key over everything | a lime light on rose or warm skin turns it tan, which the check counts as orange; L58's one hue for light and clothes | change the key in `sculpt.ts` |
| The Sparks' water a muted plum (C* under 20), not a saturated violet | the story's "deep violet" at full colour | a saturated violet ground would lead the screen and take it toward the yard's cool gradients; the muted plum keeps lime leading | raise the chroma of `water.sparks` in `palette.ts` |
| The Blue told by the drop and the green water, no blue | blue-green to ink blue water | LN2047: no look led by blue, cyan or azure | — (a late note) |
| A squid of the pack beside the gulper in the Sparks | another animal of the act | the brief left the second foe open; the pack is hunting her down the slope | change the Sparks' foes in `screens.ts` |
| No drawn outline on figures; contrast and rim instead | a dark-green outline on every figure | the rim and a darker far haze brought every figure's edge to 23 or more; an outline would add a line style | add an inverted-hull outline in `sculpt.ts` |
| The place drawn once and only the figures redrawn each frame; no multisampling on the wide stage | redrawing the whole scene | water, ground and light do not move in a beat; the frame time fell from 21 to 28 ms to 10 to 18 ms at 2560 | animate the place's layers in `page.ts` |
| The mana as beads in a shell cup, lower right beside End turn | a round counter lower left | look-14: an energy orb lower left is Slay the Spire's; L61 | move it in `screens.ts` |
| Codex in its workspace sandbox with the seat's render bridge outside | Codex with no sandbox | Chromium cannot start in the sandbox; the bridge ran none of Codex's node code | — (how the work was done) |
| Stopped at three rounds | more rounds | LN2037's three rounds at most; round 3 left only small faults (section 12) | a later round from this document |

## 12. Open

- **The scenes' line.** The art check fails the four scenes as "read against no line" before a style is picked; the
  screens, the outline, the vibrancy floor and the busyness are undecided in the same state. The synthesis records
  them when it picks a style (`record.ts --style-scenes`, `--scenes`, `--screens`, `--outline`).
- **The gate's two bands read nothing yet.** `art.hue-spread` and `art.vibrancy-and-busyness` fail at the gate because
  `yard/games/pelagic/game.json` has no art block; the synthesis writes it.
- **The hot jet** reads close to a small volcano: a dark cone with a yellow plume. The story says shimmer, never fire;
  a paler, clearer rising shimmer would keep it off.
- **Maren's eyes** read large and cartoon-yellow at 1024. They are an octopus's (raised bumps, a bar pupil, no lid),
  but a smaller, more golden iris would read less like a face.
- **Rough edges at 2560.** The wide fights draw their figures without multisampling for the frame time; thin arms and
  antennae step a little.
- **The cast's rose** is over the references' mean plus 5 points (advisory): Maren is the hero and dusky rose by the
  story's own colours.
- **Not built:** Broadbill, Auntie Glim and the rest of the story's foes; recover and defeat as pictures; the ways in
  and out of LN2044 beyond one leaving move a family.
