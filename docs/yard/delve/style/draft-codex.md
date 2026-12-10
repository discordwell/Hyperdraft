# Fernlight
Fern green in daylight, with hard raking light on stepped faces and a cooler fill in the shadows.

## 1. Style and prompts

The Long Meadow is a green roof over a country of violet stone. Give the block faces long planes, small stepped edges and a clear light direction. Quarry faces meet at right angles. Cloth, stone bodies and faces step around curved volumes at a smaller scale. Cut the foreground sharply and soften the farther strata. Keep the lit and shadowed faces in different colours. The print has flat ink. The painted tabletop has teal stone under diffuse light. Fernlight starts with fern and milk-green daylight and keeps the facets visible by moon, moss and ore light.

| Place | Ground and air | What lights it | Cast against it |
|---|---|---|---|
| The Long Meadow at home | Fern turf, a blue river, cool plank door and slate | Clear sky. The small forge slot is the one warm source | Rose scarf and navy pack. The smith’s apron is leather with wine sleeves |
| The Long Meadow at night | Blue sky, green-blue terraces, blue-grey slate | Round blue-white moon, pale green lampstone by Wren | Risen Stone in lilac with an uneven pale crown |
| The King’s Stair | Teal cave walls, grey-green shelves, water across the floor | Patches of blue-green glow moss above and water below | Crawlers in shell-white and pink with violet legs |
| The Old Country | Violet and indigo rock. Roots enter the stone roof | Small ore glints in white, gold and rose. Lampstone makes a local pool of light | A jade Lamp-eater with lit jaws. The King’s pale root-beard and rough ore crown cut across his indigo coat |

**Core prompt**

> Render one still from the supplied Fernlight model. Preserve its stepped silhouette, the proportions of the parts and their colours. Use one hard grazing key from the upper far side and a weaker blue fill from the camera side. Keep faces broad and matte and the step edges crisp. Shadows are visibly coloured. Keep fern green and sky blue in daylight, moon blue and pale green at night, teal and moss green by cave water, and indigo and violet under stone. A rose scarf or a gleam of gold can take a small area. Use an original silhouette and materials. Leave out letters, emblems, borders, frames and signatures.

**Figure opening and closing**

> One figure in the supplied pose, full body at a shallow three-quarter view. Keep the features, joints, costume and held objects from the model. One subject on true transparency. Leave room around the hands, head and feet. Keep the ground and backdrop transparent.

Pass the model render as the reference. State the pose after the appearance block.

| Subject | Appearance block |
|---|---|
| Wren | A small digger with a rounded jaw, swept dark hair tied high, a rose scarf with two short tails, a fern work jacket, a broad rolled pack and a short ash-handled slate pick. The arrival pose is empty-handed. |
| The King | The largest, oldest figure. A stepped, irregular ore crown rises in three unequal points. A broad indigo mantle, buried eyes, a long chalk beard crossed by roots and heavy blunt hands. |
| Risen Stone | A leaning boulder wider at the shoulders, with one crooked ledge at its crown and small bent legs beneath it. Pale lavender planes and deep indigo fissures. A narrow pair of low pink glints. |
| Crawler | One low segmented shell, six feet spread wide of its body and two long thin feelers ahead of a low pale jaw. Chalk above, pink under the shell, lilac at the feet. |
| Lamp-eater | A long low knotted body, a great eyeless brow over a wide mouth and little planted feet. A pale green light inside its mouth. |
| Keld | A broad smith with a stepped swept grey head of hair, rolled sleeves, leather apron, low boots and a short hammer at her belt. |

**Picture opening and closing**

> Render the supplied scene at its composition. Use broad surfaces with regular joints and few marks. Let the place give the air and shadows their colour. Show the single object large on a card. In a story panel, keep the figure at the scene’s intended scale and let the place carry the rest. The picture fills the frame edge to edge. Leave it wordless.

**Object opening and closing**

> One object at a shallow three-quarter view, with visible top and side faces. Match the model’s profile and material. Clear alpha outside the object. Keep the object isolated.

The art route is `yard/tools/art/built` and `pnpm art:build`. It uses directional face light, local point lights and ambient occlusion. The optional prompt blocks are for `yard/tools/art/codex_image.py`. This batch uses built renders throughout. The picture checks use `pnpm yard art check`.

## 2. Pictures

The [models](../../../../yard/games/delve/art/built/draft-codex/), [raw renders](../../../../art-runs/yard-delve/style/draft-codex/raw/) and [finished WebPs](../../../../art-runs/yard-delve/style/draft-codex/final/) share stems. The raw cut-outs carry their own alpha. The build keeps its model and pose stamps in `built.json`.

| Picture set | Rendered subjects |
|---|---|
| Fighters | Wren, Risen Stone, Crawler, Lamp-eater and the King. Idle, attack, contact, hit, recover and defeat for each. Wren also has an empty-handed arrival. The contact frame is rendered in addition to the wind-up pose. |
| Portraits and bystander | Busts for Wren and the King. Keld in her working clothes with a wedge-headed hammer. |
| Cards | Pick and Drystone Wall on slate, Lampstone on cave green, Cairn on Old Country violet. |
| Relics | The Mender’s bucket and the keystone. |
| Ground and house | One fight ground per place and a day plate for the house, with the raised lantern and workbench visible. |
| Story panels | [Arrival](../../../../art-runs/yard-delve/style/draft-codex/raw/panel.arrival.png). A small empty-handed Wren, river, woods and the crag in the hill’s opening. [Rubble](../../../../art-runs/yard-delve/style/draft-codex/raw/panel.rubble.png). Wren and her lamp at the hole below the Tor. Both panels are wordless. |

[Cast contact sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-cast.jpg) · [Places, objects and story contact sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-world.jpg)

## 3. Drawn parts

The terrace, water, rock shelves, ore-stars, house, plank door and lantern are voxel props rendered in scenes. Every face on the cast is part of a model. The card pictures and the two relics use the same geometry and lights.

The [Pillow composer](../../../../art-runs/yard-delve/style/draft-codex/compose.py) places the renders and draws the game furniture. The hand uses pale faces with a lozenge per rarity step and a small width box. The strike glyph is a chipped diagonal with its damage beside it. The unread stamp carries a question mark. The Ravenous chip has a small mark of its own. Health is a strip with a value. Item marks for ore, picks, walls and lampstone are drawn shapes.

| Verb | What the player sees |
|---|---|
| Gather | Pale ore on the pack line. The shaft’s exposed richer face names Bluesilver. |
| Dig | Wren stands at the foot of her shaft with a pick on its contact frame. Left, right and down are the only marked faces. The rest of the section is closed rock. |
| Craft | Keld at the outdoor workbench. Pick, wall, lampstone and cairn each have a material and a shape. Forge is one action at the house. |
| Build | An added lantern and bench outside the same plank door. Lampstone or wall takes a place on the fight’s row. |
| Survive | Moonlight on the meadow, a lamp by Wren, visible or unread intent and live health. |

## 4. Composed screens

The voxel figures stand at the two sides of the same playfield in both strengths. **Voxel figures** keeps the title band, hand and stamps flat. **Voxel-built** gives the scene more room, raises the course and furniture on lit faces, shows thickness at the edges of the hand, and turns closed shaft tiles into fitted rock prisms. The same hero scale and control order carry through.

| Screen | Voxel figures | Voxel-built |
|---|---|---|
| The Long Meadow | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.2560x1440.png) | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.2560x1440.png) |
| The King’s Stair | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.2560x1440.png) | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.2560x1440.png) |
| The Old Country | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.2560x1440.png) | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.2560x1440.png) |
| Shaft | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.2560x1440.png) | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.2560x1440.png) |
| House | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.2560x1440.png) | [1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.1024x768.png) · [1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.1440x900.png) · [2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.2560x1440.png) |

The figures have exact screen-sized alpha masks under [screens/masks](../../../../art-runs/yard-delve/style/draft-codex/screens/masks/). Wren’s health, standing items and the one Work button stay in view. Health totals, intent stamps and card values depict staged turns. The shaft shows the maintained house above the route and puts the harder fight’s pay against the right-hand face. The house shows daylight and four actions side by side.

[1024×768 contact sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-1024x768.jpg) · [1440×900 contact sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-1440x900.jpg) · [2560×1440 contact sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-2560x1440.jpg)

## 5. Measures

Read the finished pictures and all composed screens with the unmodified art check. Read each asset separately with its own pixel helper. The check reads cast colour and plate busyness in its batch verdict. It does not publish card, panel and relic colour for every file. The per-file tables below use those same helper functions.

- Cast hue passed. Red plus orange covers 0.1% of the cast, against 14.2% in the game’s print references. The discarded palettes recorded 62.3% and 24.1%. Cast near-black is 5.0%.
- Cast vibrancy passed. Mean chroma is 31.3 in the reference band of 11.7–33.7. Strong colour is 74.4% against a 65.7% floor.
- The four plates pass busyness. The house is the busiest plate at 6.4% edges in the figure band.
- All 30 screens pass hue spread and figure-band busyness.
- All 72 measured figure outlines pass. The weakest median is 20.0, with 14.0% of its edge below the difference line.

The red plus orange and near-black percentages use all measured pixels. The dominant hue is the largest band among strongly coloured pixels. Chroma is mean CIELAB C*. Edges are the band where figures stand on plates and screens, the figure interior for cut-outs, and the whole picture for card art, props and panels. Widths come from SIZE_GRID. [Harness targets](../../../../yard/harness/targets.ts)

The reference file used by the check is the game’s existing print file. In targets.ts, art.hue-spread reads against the named references, art.hue-margin is their share plus 5 points† and advisory, art.vibrancy reads against the reference chroma band and the picked style’s strong-colour floor, and art.busyness reads against accepted screens. The first game’s accepted screens in the recorded file span 3.83–5.74 effective hues. The width anchors are 12.06% at 1024, 11.22% at 1440 and 10.71% at 2560. The separate plate anchor is 6.55%. The outline anchor is a 14.5 median CIE76 difference with at most 14.6% of the edge below 10.

### Reference pictures

| Population | Pictures | Red + orange | Near-black | Dominant | C* | Figure-band edges |
|---|---:|---:|---:|---|---:|---:|
| Game’s print reference set | 23 | 14.16% | 15.28% | orange | 19.30 | 22.18% |
| Monument Valley | 6 | 9.78% | 26.02% | blue | 24.32 | 4.36% |
| Okami HD | 5 | 14.30% | 29.83% | yellow | 21.18 | 19.37% |
| Hokusai prints | 6 | 16.83% | 7.50% | azure | 18.73 | 33.10% |
| Hiroshige prints | 6 | 15.73% | 0.21% | orange | 13.29 | 31.44% |
| Minecraft (the founder's base game) | 5 | 12.62% | 42.69% | orange | 17.19 | 15.77% |
| Hytale | 6 | 15.09% | 44.70% | azure | 21.99 | 6.27% |
| Cube World | 6 | 15.88% | 24.11% | green | 40.42 | 9.98% |
| Veloren | 6 | 27.07% | 29.30% | orange | 27.35 | 14.03% |
| Teardown | 6 | 27.12% | 17.28% | orange | 17.67 | 14.57% |
| Cloudpunk | 6 | 3.07% | 52.55% | azure | 9.97 | 10.55% |
| Core Keeper | 6 | 17.39% | 73.09% | orange | 16.67 | 9.81% |

The reference sources and population are recorded in [research](../research/look.md), its [reference measures](../research/references/references.json) and the [game’s check file](references.json). The measured cast leads blue. The green design lead is at the surface and on Wren’s jacket. Blue leads the night fight, cyan the cave and violet the stone sky.

### Pictures

Each cell gives the raw render / finished WebP reading when they differ. The raw and finished files are linked on each row.

| Picture | Red + orange | Near-black | Dominant | C* | Edges |
|---|---:|---:|---|---:|---:|
| [bg.country.ground](../../../../art-runs/yard-delve/style/draft-codex/raw/bg.country.ground.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bg.country.ground.webp) | 0.00% | 0.00% | violet | 38.27 / 38.06 | 1.39% / 1.46% |
| [bg.house.day](../../../../art-runs/yard-delve/style/draft-codex/raw/bg.house.day.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bg.house.day.webp) | 0.00% | 0.00% | emerald | 28.28 / 28.20 | 6.36% / 6.43% |
| [bg.meadow.ground](../../../../art-runs/yard-delve/style/draft-codex/raw/bg.meadow.ground.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bg.meadow.ground.webp) | 0.00% | 0.00% | blue | 35.65 / 35.68 | 1.39% |
| [bg.stair.ground](../../../../art-runs/yard-delve/style/draft-codex/raw/bg.stair.ground.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bg.stair.ground.webp) | 0.00% | 0.00% | cyan | 23.36 / 23.45 | 0.74% / 0.59% |
| [bust.delve_stowe](../../../../art-runs/yard-delve/style/draft-codex/raw/bust.delve_stowe.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bust.delve_stowe.webp) | 0.00% | 6.71% / 6.83% | blue | 29.64 / 29.27 | 16.91% / 16.95% |
| [bust.wren](../../../../art-runs/yard-delve/style/draft-codex/raw/bust.wren.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/bust.wren.webp) | 0.00% / 0.05% | 11.72% / 11.83% | azure | 29.84 / 29.59 | 13.88% / 14.01% |
| [card.delve_cairn](../../../../art-runs/yard-delve/style/draft-codex/raw/card.delve_cairn.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/card.delve_cairn.webp) | 0.00% | 0.00% | violet | 38.36 / 38.17 | 3.62% / 3.60% |
| [card.delve_lamp](../../../../art-runs/yard-delve/style/draft-codex/raw/card.delve_lamp.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/card.delve_lamp.webp) | 0.00% | 0.00% | cyan | 21.63 / 21.62 | 4.17% / 4.16% |
| [card.delve_pick](../../../../art-runs/yard-delve/style/draft-codex/raw/card.delve_pick.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/card.delve_pick.webp) | 0.00% | 0.09% | azure | 24.87 / 24.77 | 2.61% / 2.59% |
| [card.delve_wall](../../../../art-runs/yard-delve/style/draft-codex/raw/card.delve_wall.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/card.delve_wall.webp) | 0.00% | 0.00% | azure | 20.60 / 20.57 | 4.79% / 4.78% |
| [char.delve_crawler.attack](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.attack.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.attack.webp) | 0.00% | 0.10% / 0.11% | violet | 22.82 / 22.50 | 13.11% / 13.21% |
| [char.delve_crawler.contact](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.contact.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.contact.webp) | 0.00% | 0.46% / 0.35% | violet | 21.94 / 21.60 | 14.16% / 14.18% |
| [char.delve_crawler.defeat](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.defeat.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.defeat.webp) | 0.00% | 0.08% / 0.09% | violet | 22.44 / 22.13 | 14.30% / 14.18% |
| [char.delve_crawler.hit](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.hit.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.hit.webp) | 0.00% | 0.14% / 0.15% | violet | 25.52 / 25.27 | 11.37% |
| [char.delve_crawler.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.idle.webp) | 0.00% | 0.10% / 0.16% | violet | 24.52 / 24.20 | 14.31% / 14.23% |
| [char.delve_crawler.recover](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_crawler.recover.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_crawler.recover.webp) | 0.00% | 0.08% / 0.09% | violet | 22.88 / 22.54 | 13.69% / 13.63% |
| [char.delve_hungry.attack](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.attack.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.attack.webp) | 0.00% | 0.03% / 0.05% | azure | 27.98 / 27.87 | 10.52% / 10.49% |
| [char.delve_hungry.contact](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.contact.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.contact.webp) | 0.00% | 0.00% | azure | 28.67 / 28.49 | 9.87% |
| [char.delve_hungry.defeat](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.defeat.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.defeat.webp) | 0.00% | 0.21% / 0.24% | azure | 29.09 / 28.97 | 11.09% / 11.13% |
| [char.delve_hungry.hit](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.hit.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.hit.webp) | 0.00% | 0.67% | azure | 28.02 / 27.92 | 9.55% / 9.56% |
| [char.delve_hungry.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.idle.webp) | 0.00% | 0.00% / 0.02% | azure | 28.21 / 28.08 | 9.25% / 9.19% |
| [char.delve_hungry.recover](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_hungry.recover.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_hungry.recover.webp) | 0.00% | 0.04% / 0.03% | azure | 27.99 / 27.87 | 9.60% / 9.57% |
| [char.delve_stone.attack](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.attack.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.attack.webp) | 0.00% | 4.21% / 4.17% | blue | 42.44 / 42.24 | 10.21% / 10.15% |
| [char.delve_stone.contact](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.contact.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.contact.webp) | 0.00% | 6.40% / 5.87% | blue | 42.35 / 42.10 | 12.14% / 12.07% |
| [char.delve_stone.defeat](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.defeat.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.defeat.webp) | 0.00% | 0.60% / 0.59% | blue | 43.93 / 43.66 | 7.26% / 7.18% |
| [char.delve_stone.hit](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.hit.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.hit.webp) | 0.00% | 0.16% | blue | 45.40 / 45.21 | 7.72% / 7.67% |
| [char.delve_stone.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.idle.webp) | 0.00% | 0.13% / 0.15% | blue | 44.27 / 44.06 | 8.77% / 8.69% |
| [char.delve_stone.recover](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stone.recover.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stone.recover.webp) | 0.00% | 0.13% / 0.15% | blue | 44.33 / 44.10 | 8.82% / 8.87% |
| [char.delve_stowe.attack](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.attack.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.attack.webp) | 0.00% / 0.09% | 5.56% / 5.37% | blue | 35.89 / 35.57 | 18.28% / 18.14% |
| [char.delve_stowe.contact](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.contact.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.contact.webp) | 2.38% / 1.19% | 6.86% / 6.56% | blue | 35.12 / 34.81 | 18.72% / 18.63% |
| [char.delve_stowe.defeat](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.defeat.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.defeat.webp) | 0.01% / 0.03% | 13.05% / 12.85% | blue | 33.44 / 33.12 | 18.12% / 18.08% |
| [char.delve_stowe.hit](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.hit.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.hit.webp) | 0.00% / 0.01% | 4.37% / 4.24% | blue | 37.36 / 37.08 | 18.93% / 18.91% |
| [char.delve_stowe.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.idle.webp) | 0.01% / 0.09% | 4.05% / 3.97% | blue | 36.27 / 36.02 | 18.51% / 18.47% |
| [char.delve_stowe.recover](../../../../art-runs/yard-delve/style/draft-codex/raw/char.delve_stowe.recover.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.delve_stowe.recover.webp) | 0.01% / 0.10% | 4.15% / 4.12% | blue | 36.12 / 35.85 | 18.55% / 18.47% |
| [char.keld.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.keld.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.keld.idle.webp) | 0.01% / 0.07% | 6.34% / 6.22% | azure | 23.57 / 23.32 | 15.19% / 15.18% |
| [char.wren.arrival](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.arrival.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.arrival.webp) | 0.00% / 0.02% | 12.43% / 12.65% | azure | 30.06 / 29.68 | 16.24% / 16.27% |
| [char.wren.attack](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.attack.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.attack.webp) | 0.00% / 0.12% | 15.50% / 15.68% | azure | 28.27 / 27.96 | 14.77% / 14.79% |
| [char.wren.contact](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.contact.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.contact.webp) | 0.29% / 0.13% | 13.20% / 13.34% | azure | 29.10 / 28.71 | 15.38% / 15.36% |
| [char.wren.defeat](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.defeat.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.defeat.webp) | 0.00% / 0.01% | 18.58% / 19.00% | azure | 28.33 / 27.93 | 12.30% / 12.20% |
| [char.wren.hit](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.hit.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.hit.webp) | 0.01% / 0.12% | 10.08% / 10.31% | azure | 29.62 / 29.19 | 15.35% / 15.37% |
| [char.wren.idle](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.idle.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.idle.webp) | 0.00% / 0.06% | 12.68% / 12.72% | azure | 29.54 / 29.17 | 17.83% / 17.84% |
| [char.wren.recover](../../../../art-runs/yard-delve/style/draft-codex/raw/char.wren.recover.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/char.wren.recover.webp) | 0.00% / 0.07% | 12.55% / 12.63% | azure | 29.62 / 29.27 | 17.07% / 17.06% |
| [panel.arrival](../../../../art-runs/yard-delve/style/draft-codex/raw/panel.arrival.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/panel.arrival.webp) | 0.00% | 0.09% / 0.08% | cyan | 29.91 / 29.80 | 12.39% / 12.44% |
| [panel.rubble](../../../../art-runs/yard-delve/style/draft-codex/raw/panel.rubble.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/panel.rubble.webp) | 0.00% | 0.27% | azure | 33.15 / 33.17 | 13.18% / 13.11% |
| [relic.bucket](../../../../art-runs/yard-delve/style/draft-codex/raw/relic.bucket.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/relic.bucket.webp) | 0.00% / 0.01% | 0.00% / 0.50% | azure | 29.29 / 28.94 | 7.25% / 10.41% |
| [relic.keystone](../../../../art-runs/yard-delve/style/draft-codex/raw/relic.keystone.png) · [WebP](../../../../art-runs/yard-delve/style/draft-codex/final/relic.keystone.webp) | 0.00% | 0.00% / 0.28% | blue | 36.56 / 36.20 | 6.31% / 9.27% |

### Screens

The last column gives the median difference across each figure’s edge / percent of its edge under 10, from left to right.

| Screen | Red + orange | Near-black | Dominant | C* | Strong colour | Hues | Figure-band edges | Figure outlines |
|---|---:|---:|---|---:|---:|---:|---:|---|
| [The Long Meadow · voxel-figures · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.1024x768.png) | 0.00% | 0.19% | blue | 30.27 | 92.34% | 4.01 | 7.65% | 34.4 / 0.4% · 29.6 / 12.4% · 31.7 / 0.0% |
| [The Long Meadow · voxel-figures · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.1440x900.png) | 0.00% | 0.24% | blue | 29.85 | 91.39% | 4.00 | 7.40% | 30.9 / 0.0% · 20.0 / 14.0% · 32.3 / 0.0% |
| [The Long Meadow · voxel-figures · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-figures.2560x1440.png) | 0.00% | 0.26% | blue | 29.52 | 90.04% | 4.03 | 7.72% | 29.4 / 0.0% · 20.4 / 13.4% · 28.2 / 0.0% |
| [The Long Meadow · voxel-built · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.1024x768.png) | 0.00% | 0.19% | blue | 31.20 | 91.16% | 4.26 | 9.21% | 34.4 / 0.4% · 29.6 / 12.4% · 31.7 / 3.6% |
| [The Long Meadow · voxel-built · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.1440x900.png) | 0.00% | 0.24% | blue | 30.96 | 90.28% | 4.40 | 9.46% | 30.9 / 0.0% · 20.0 / 14.0% · 32.3 / 0.0% |
| [The Long Meadow · voxel-built · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/long-meadow.voxel-built.2560x1440.png) | 0.00% | 0.26% | blue | 30.79 | 88.65% | 4.44 | 9.97% | 29.4 / 0.0% · 20.4 / 13.4% · 28.2 / 0.0% |
| [The King’s Stair · voxel-figures · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.1024x768.png) | 0.00% | 0.19% | cyan | 24.25 | 90.38% | 3.96 | 9.15% | 36.1 / 0.5% · 40.5 / 0.0% · 37.3 / 0.0% |
| [The King’s Stair · voxel-figures · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.1440x900.png) | 0.00% | 0.24% | cyan | 24.20 | 89.28% | 4.23 | 8.60% | 36.2 / 0.0% · 40.4 / 0.0% · 38.1 / 0.0% |
| [The King’s Stair · voxel-figures · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-figures.2560x1440.png) | 0.00% | 0.25% | cyan | 24.08 | 87.99% | 4.38 | 8.92% | 36.0 / 0.0% · 40.4 / 0.0% · 36.0 / 0.0% |
| [The King’s Stair · voxel-built · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.1024x768.png) | 0.00% | 0.19% | cyan | 23.95 | 88.45% | 3.96 | 11.04% | 36.1 / 0.5% · 40.5 / 0.0% · 37.3 / 0.0% |
| [The King’s Stair · voxel-built · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.1440x900.png) | 0.00% | 0.24% | cyan | 23.81 | 86.65% | 4.24 | 10.33% | 36.2 / 0.0% · 40.4 / 0.0% · 38.1 / 0.0% |
| [The King’s Stair · voxel-built · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/kings-stair.voxel-built.2560x1440.png) | 0.00% | 0.25% | cyan | 23.69 | 85.38% | 4.39 | 10.64% | 36.0 / 0.0% · 40.4 / 0.0% · 36.0 / 0.0% |
| [The Old Country · voxel-figures · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.1024x768.png) | 0.00% | 0.19% | violet | 31.46 | 93.33% | 3.89 | 8.98% | 28.3 / 0.0% · 39.4 / 0.0% · 43.6 / 0.0% |
| [The Old Country · voxel-figures · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.1440x900.png) | 0.00% | 0.24% | violet | 30.83 | 92.30% | 4.10 | 8.43% | 27.1 / 0.0% · 35.2 / 0.0% · 38.4 / 0.0% |
| [The Old Country · voxel-figures · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-figures.2560x1440.png) | 0.00% | 0.25% | violet | 30.45 | 91.81% | 4.23 | 8.73% | 24.1 / 0.0% · 26.2 / 0.0% · 30.5 / 0.0% |
| [The Old Country · voxel-built · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.1024x768.png) | 0.00% | 0.19% | violet | 32.36 | 93.05% | 3.84 | 9.92% | 28.3 / 0.0% · 39.5 / 0.0% · 43.6 / 0.0% |
| [The Old Country · voxel-built · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.1440x900.png) | 0.00% | 0.24% | violet | 31.93 | 91.92% | 4.02 | 9.81% | 27.0 / 0.0% · 35.1 / 0.0% · 38.4 / 0.0% |
| [The Old Country · voxel-built · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/old-country.voxel-built.2560x1440.png) | 0.00% | 0.25% | violet | 31.66 | 91.42% | 4.16 | 10.30% | 24.1 / 0.0% · 26.3 / 0.0% · 30.6 / 0.0% |
| [Shaft · voxel-figures · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.1024x768.png) | 0.00% | 0.01% | emerald | 18.21 | 30.36% | 4.18 | 2.60% | 32.3 / 3.5% |
| [Shaft · voxel-figures · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.1440x900.png) | 0.00% | 0.02% | emerald | 18.47 | 32.07% | 4.26 | 3.61% | 28.6 / 3.2% |
| [Shaft · voxel-figures · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-figures.2560x1440.png) | 0.00% | 0.01% | emerald | 18.50 | 32.45% | 4.28 | 3.27% | 29.8 / 5.2% |
| [Shaft · voxel-built · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.1024x768.png) | 0.00% | 0.01% | emerald | 18.02 | 29.82% | 4.23 | 4.13% | 32.3 / 3.5% |
| [Shaft · voxel-built · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.1440x900.png) | 0.00% | 0.02% | emerald | 18.28 | 31.44% | 4.33 | 4.78% | 28.6 / 3.2% |
| [Shaft · voxel-built · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/shaft.voxel-built.2560x1440.png) | 0.00% | 0.01% | emerald | 18.29 | 31.51% | 4.35 | 5.23% | 29.8 / 5.2% |
| [House · voxel-figures · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.1024x768.png) | 0.00% | 0.08% | emerald | 25.54 | 49.43% | 4.01 | 8.13% | 43.1 / 4.8% · 31.5 / 3.5% |
| [House · voxel-figures · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.1440x900.png) | 0.00% | 0.09% | emerald | 25.44 | 47.80% | 4.00 | 7.96% | 42.3 / 3.8% · 26.6 / 3.1% |
| [House · voxel-figures · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-figures.2560x1440.png) | 0.00% | 0.10% | emerald | 25.34 | 46.31% | 3.96 | 8.41% | 39.8 / 4.4% · 21.2 / 3.8% |
| [House · voxel-built · 1024×768](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.1024x768.png) | 0.00% | 0.08% | emerald | 25.84 | 56.69% | 3.97 | 8.13% | 43.1 / 4.8% · 31.5 / 3.5% |
| [House · voxel-built · 1440×900](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.1440x900.png) | 0.00% | 0.09% | emerald | 25.76 | 56.08% | 4.00 | 7.96% | 42.3 / 3.8% · 26.6 / 3.1% |
| [House · voxel-built · 2560×1440](../../../../art-runs/yard-delve/style/draft-codex/screens/house.voxel-built.2560x1440.png) | 0.00% | 0.10% | emerald | 25.69 | 55.25% | 4.02 | 8.58% | 39.8 / 4.4% · 21.2 / 3.8% |

[Art check report](../../../../art-runs/yard-delve/style/draft-codex/check.txt) · [Verdicts JSON](../../../../art-runs/yard-delve/style/draft-codex/check.json) · [Raw picture measures](../../../../art-runs/yard-delve/style/draft-codex/raw-measures.jsonl) · [Finished picture measures](../../../../art-runs/yard-delve/style/draft-codex/final-measures.jsonl) · [Screen measures](../../../../art-runs/yard-delve/style/draft-codex/screen-measures.jsonl)

## 6. One face, one person

Wren’s dark pinned hair, bright scarf knot, squared shoulder of the rolled pack and stepped jaw carry across the stills. She arrives with her hands empty. The King keeps an uneven crown of ore, one pale root-beard and the broad mantle as he calls forward, lunges and kneels. Each portrait uses the same head, palette and pose as its figure. The change is the camera. On the contact sheet, Wren and Keld also differ in head contour, hair colour, apron and stance.

- likeness: 3 faces, 2 pairs of different people; listed for a reader, each face's nearest look-alike, where the two are each other's nearest: 1
- char/keld and char/wren: 0.423.
- no face found in 5: bust/delve_stowe, char/delve_crawler, char/delve_hungry, char/delve_stone, char/delve_stowe.
- Same-person scores from the check’s pixel helper: Wren bust to idle 0.423, attack to idle 0.710, hit to idle 0.336. The changing top-of-sprite crop affects the hit score. The skin-region helper returns null on the King’s portrait and all his sampled poses.
- built: 32 figure pictures on their baselines, 26 poses against their idles, 15 pairs of figures; 0 faults: pass
- The King’s beard, eye band and three unequal crown points remain visible in the cast sheet. [Face boxes and scores](../../../../art-runs/yard-delve/style/draft-codex/likeness.json) · [Finished cast sheet](../../../../art-runs/yard-delve/style/draft-codex/contact-cast-finals.jpg)

## 7. Motion

| Beat | What the body does |
|---|---|
| Idle | Plant the feet. Wren breathes through the scarf tail, the stone settles on its legs, the crawler lifts a feeler and the eater opens its jaw a little. Let the King’s mantle rise as he leans forward. |
| Attack | Raise Wren’s pick. Roll the boulder over the lead leg. Lift the crawler’s front feet, open the eater’s jaws, and draw the King’s hand back from his mantle. |
| Contact | Advance the pivot towards the other figure. Wren brings the pick down. The stone lands on its leading leg, the crawler plants its feet, the eater snaps shut and the King’s arm comes through. The contact frame is the point at which the blow reads. |
| Hit | Pull back through the torso. The scarf, feelers and crown follow the body a beat later. Colour stays with the material. |
| Recover | Return the weight to the planted side over the next beat. Reset the hand, legs or jaw separately before reaching idle. |
| Defeat | Wren goes down on a bent knee. A stone tips onto its shoulder, the crawler’s feet fold, the eater sinks closed and the King drops to one knee. The Great Tor’s eventual model breaks into rock pieces at the seam. |

Each beat has an explicit pose in the figure model. The build holds the joints in one local coordinate frame, saves the feet column and checks a loose part reaching below the baseline. Drift is an edit to the asset, not a change at runtime. A client can interpolate those joints for full motion or hold a short sequence of these stills. With motion off, show the relevant contact and reaction without a travelling camera.

## 8. Cost

| Built work | Count | Elapsed |
|---|---:|---:|
| First build | 40 pictures | 121.9s |
| All 9 build passes | 158 renders, 112 repeats or renamed outputs | 479.0s |
| Kept | 46 assets and 30 composed screens | All opened in contact sheets |

The current catalog counts 94 keys from content alone, with an allowance of 45 further pictures. The first build rate of 3.05s per render extrapolates to 4.8 minutes for 94 and 7.1 minutes for 139. The first pass bundles raster and finishing time. Rebuilds still spent about 38s on the full finals even when only one source changed.

The research’s 420-picture plan covers 180 figure stills, 100 cards, 15 panels, 80 style pictures, 15 slice pictures and 30 pilot pictures. For this design, six poses on 38 fighters and one idle for each of seven people make 235 stills. That adds 55 to the research plan. Add 55 relics and 27 place plates as an illustrative budget, for 557 outputs. That is about 28 minutes at the first build rate or 33 with a 15% top-up. This is render time only. The authored silhouettes, joints and scene layout determine the art labour.

Painted pictures, failures and redos were all zero. The image plan was unused. For scale, the previous painted probe measured 12.2 seconds per image at three concurrent jobs. The research’s 445–515 attempts would take about 90–105 minutes at that rate. That older probe saw crop drift and unreliable repeated placement. This treatment has no new paint evidence.

The built route initially ignored the map-prefixed house scene. Using a place stem produced it. Portrait crops clipped the King’s beard and the first card crop clipped the Pick. Adjusting the camera gave those shapes room. Two recover poses read as idle until the joints changed. The finished figures have no baseline or duplicate-pose faults.

Rebuild from the repository root with the following commands.

```sh
cd yard
draft=../art-runs/yard-delve/style/draft-codex
pnpm art:build --game delve draft-codex --raw "$draft/raw" --out "$draft/final" -j 2
python3 "$draft/compose.py"
pnpm yard art check "$draft/final" "$draft/screens" --game delve
```

## Belongs to the founder

The [research exclusions](../research/research.md#belongs-to-one-game) apply to the whole treatment. The model data uses the story’s own names. The prompt blocks describe silhouette, light and materials and take the model render as their visual reference.

- Minecraft and Mojang’s title, logo, title lettering, yellow splashes, notices, advancements and music. Steve, Alex, Herobrine and the Far Lands. Their names and marks stay out of the pictures, words and prompts.
- The square-headed player and box figures with pixel faces. Wren and Keld have stepped curved faces, offset noses, hair and shoulders. The King’s crown, mantle and rooted beard form a different outline.
- Creeper and its hiss and burst, Enderman and its stare, Ender Dragon with pillars and healing crystals, Ghast, Blaze, Piglin, Hoglin, Wither, Wither Skeleton, Magma Cube, Wildfire, Silverfish, Warden, Sculk and Iron Golem. The publisher’s zombie, skeleton and raider silhouettes, Illagers and Pillagers, bells and Omen names. The big-nosed villager and emerald trading. The slime cube, Phantom, Creaking, Shulker, Guardian, Drowned, Husk, Stray, snow golem and spider jockey. Our boulder, crawler and lamp-eater each have a distinctive outline and motion.
- The Nether, Overworld and End, the End Poem and the twelve-frame portal, Ender pearl and eye, and the dark fire gate. Netherite, deepslate, redstone, Elytra, Totem of Undying, netherrack, glowstone, soul sand, end stone and prismarine. The exact tool and badge ladder with its cyan diamond pick. Our deepest materials are lake-iron and roots-metal. Lampstone is pale and luminous without flame.
- The 16-pixel block textures, green grass top on dirt sides, red stripe and white label on the explosive block, square sun and moon and realistic path-traced block lighting. Our grass terrace is green through its thickness. The round moon, code-built smooth lit planes and strong silhouettes carry the mood.
- The nine-slot hotbar, shaped crafting grid, heart, drumstick and armour rows, green experience orbs, grey inventory bevels, furnace arrows, enchantment glint, enchanting offers, anvil, pick crack overlay, black selection outline, spinning drop, red hurt flash, tip-and-smoke death and Respawn screen. Our Work fires the stone row in sequence. Thin lozenges mark card rarity. The shaft uses lit open faces and three direction marks. Light has no numbered level and the bunk rests the player without skipping a timed night.
- The Dungeons and Legends cast and named relics, the Story Mode cast and Wither Storm, and the licensed cube boards and adventure names. The valley, house, King, keepers and shaft are drawn from this story.

Nearby block games have their own signatures. Cube World’s floating square map and Hytale and Luanti’s box-headed humans are excluded. Hytale’s Kweebec, Trork and temple belong there. Keep Vintage Story’s seraphs, drifters, storms and Rust World out. Cloudpunk’s rain-soaked neon delivery city and Teardown’s smoky photoreal block destruction are also theirs. The stepped ground here carries a meadow, a still lake and an underground country. Core Keeper’s speaking Core and Cavelings, Dome Keeper’s glass dome and resource trio, and Terraria’s bosses, named nights and split biomes never enter these models. The card frames and unread mark avoid Spire’s sword-intent progression and energy panel. The round roof lines, block materials and shaft are also separate from Trove’s floating-island map, the LEGO stud and minifigure, and the Toriyama designs and blue droplet of Dragon Quest Builders. The course sits over the hand with Work on the course itself.

## Carried and dropped

| Kept from the last style | Reason |
|---|---|
| Quiet grounds behind figures, a limited warm accent and flat material colour at the level of each face | The playfield stays legible with raking light and multiple hues |
| Individual act palettes, broad value separation, restrained detail inside each figure | These protect the cast’s outline and the owner’s preference for vibrancy |
| Figure positions, readable health, hand below the course, an unread stamp and rarity on the frame | These carry the already-built course’s play |
| Cross-section with dug-out cells and a home built up over the run | These show the player building and digging in the world |

The print’s paper, cut lines, gouges, unlit figures and flat printed lights give way to facets, local lampstone light and filled shadows. The Old Country has ore-stars and a roof of stone in place of the white noon hall, cage and sun. The colour goes from meadow blue to cave cyan to deep violet. The last plot’s splinter and its keeper vessels give way to the pick, lamp and this story’s bucket and keystone.

## Decided in your seat

| Choice | Other reading | How to overrule |
|---|---|---|
| Fern green and a hard grazing key | Lead with the cave, or shade the whole run with one soft key | Change the look and palette and rebuild the same models. Keep the three act lights separate |
| Built pictures throughout | Use a painted portrait or caption panel on the same models | If the look is reopened, pass the source render and its appearance block to the existing wrapper. The current treatment uses the built result |
| Risen Stone, Crawler and Lamp-eater | A wolf, lake eel and Mender would put a different cast across the same grounds | Swap the specific enemy models and recheck the three figure bands |
| Flat bands at the first strength, stone furniture in the second | Render the furniture as separate scene assets | Keep numbers and words live in the composer and replace the furniture faces |
| Bluesilver on the harder right tile | Offer a larger haul on another branch | Move the arrow, warning and reward together to the branch the run data gives |
| Show a lantern and bench at the house | Show the larder or Tansy’s shelves instead | Swap the additions in the house model to match the play state |
| Arrival and Rubble | Make the King’s first emergence the seam probe | Render the opening or another seam from the same palette and cast models |
| Use the game’s recorded print and accepted-screen lines | Record a fern-lit built anchor if Fernlight is chosen | Read the selected built screens through the existing reference-recording route after the choice |

### Late notes

| Row | Reading |
|---|---|
| LN1 | Taken. Three depths and the existing art harness. |
| LN2 | Taken. The fight uses the course and Work. |
| LN3 | Taken. A width in the row and a laid order, with no case checklist. |
| LN4 | Taken. Gather, dig, craft, build and survive each show on a screen. |
| LN5 | Not mine. Motion direction for Four Dollars. |
| LN6 | Taken. Reads the existing visual research. |
| LN7 | Taken. The exclusions above hold every model and prompt. |
| LN8 | Taken. One King, an original shaft and house, with no colliery plot. |
| LN9 | Taken as amended. Terrain in code, place light and per-image warm and black shares. |
| LN10 | Not mine. Mechanic drafts and simulations. The decided row is shown. |
| LN11 | Not mine. Research gate and push guard. |
| LN12 | Taken. Current story, cast and title. |
| LN13 | Not mine. The story draft’s scope. The treatment reads the synthesis. |
| LN14 | Taken where it survives. House grows and crafting is visible. The earlier hook and cast threads have been replaced. |
| LN15 | Taken as amended. One treatment, two composed strengths, with new built figures and story. |
| LN16 | Taken as amended. Blocks, separate hues, measured screens and a finished course. |
| LN17 | Taken. Uses the harness art commands. |
| LN18 | Not mine. Last print’s publication and synthesis files. |
| LN19 | Not mine. Scarcity and mechanic alternatives. |
| LN20 | Taken. Course, left-to-right Work, standing things and depth. Balance remains with the mechanic. |
| LN21 | Taken. Seat decisions are documented and reversible. |
| LN22 | Taken. The plan is recorded through 2026-12-12. Zero plan calls here. |
| LN23 | Not mine. Forks and balance trials. |
| LN24 | Not mine. X4 wiring. |
| LN25 | Not mine. Client recording hooks. |
| LN26 | Not mine. X4b wiring. |
| LN27 | Not mine. Starter measurement and T5 findings. |
| LN28 | Taken. Down a shaft, the house above, ore on the pack line. |
| LN29 | Not mine. Reference-player tuning. |
| LN30 | Not mine. Encounter pool and spikes. |
| LN31 | Taken visually. Width, the course and one Work are legible. Skin integration is T7. |
| LN32 | Not mine. Module fixes and the Hard balance probe. |
| LN33 | Taken visually. Intro panel and readable hand at the requested sizes. Client intro wiring is T7. |
| LN34 | Taken. Short labels, no workshop text, wordless panels. |
| LN35 | Not mine. Text-game readings and chassis asks. |
| LN36 | Not mine. Offer words and won-fight wiring. |
| LN37 | Taken visually. Shield and unread marks, with the composed screen measured at 1024. Client facts stay with T7. |
| LN38 | Not mine. Forecast, noise and variant wiring. |
| LN39 | Taken in the motion plan and small-size review. Replay wiring is T7. |
| LN40 | Not mine. Gameplay words and end-screen module. |
| LN41 | Not mine. A4 voice and cold read. |
| LN42 | Not mine. Play logs and tuning the reference player. |
| LN43 | Taken. Unread intent is kept with a visible lamp. No separate Undo. |
| LN44 | Not mine. Growth and the starter scaler. |
| LN45 | Taken visually. A hard branch shows pay. The King’s attack poses can carry an active boss. |
| LN46 | Taken. A downward shaft, three choices, closed rock, named pay. |
| LN47 | Taken as amended. Wordless arrival and seam panels from the new story. The rest of the intro and ending are G1. |
| LN48 | Taken. One look built at the asked and further strengths. |
| LN49 | Not mine. Client screen entry and harness asks. |
| LN50 | Taken. Story names on the sample screens and the course as decided. |
| LN51 | Not mine. Scaler evidence and drafted decks. |
| LN52 | Not mine. First-hand tuning. |
| LN53 | Taken visually. Lampstone is present beside the fight and on the course and cards. Forecast and balance are gameplay work. |
| LN54 | Not mine. Boss kit and attack tuning. |
| LN55 | Not mine. Endless-fight fix and regression. |
| LN56 | Not mine. Hard tuning against a stronger player. |
| LN57 | Not mine. Scaling contract. |
| LN58 | Not mine. Tiered routes measurement. |
| LN59 | Not mine. Human logs for Act 3 tuning. |
| LN60 | Taken. This seat’s process and evidence are independent. New scratch paths use the run prefix. |

## Open

1. **Full-catalog coverage.** The unchanged check reads the live 94-key catalog. It reports 59 unsupported enemy-pose and place keys. The T6 cohort is complete. The next art stages owe the rest of the cast and places, the remaining intro and seam pictures, and the roofless house.
2. **Likeness for a stone face.** The unchanged detector gives the King no face box. The model and portrait provide the visual evidence. The nearest cross-person pair, Keld and Wren, is a reader advisory and uses the skin crop.
3. **Build and check handoff.** Running the art check while a build was replacing renamed models read the old finals stamp and threw ENOENT on the earlier model path. Running after the build returned its report. A regression plant can build a figure, rename its model and read the stale stamp, expecting a reported fault instead of an uncaught read. A scene named map.house.scene was silently skipped. The same scene named bg.house.day.scene built as a place. A plant can check that a scene the route cannot finish is named in the build output.
4. **Client size and motion.** The plate sizes intentionally match the static composition. The finals builder retains their proportions and reports catalog-shape warnings. The contact, recoil and recovery assets are rendered stills. Live animation, the eight-block ten-card stress case and linking the draft from the skin are later work.
