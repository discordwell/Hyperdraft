# Bell Brass · Tarnished yellow brass
Cold light from above catches a strip of polished metal at wheel height. A low yellow reflection cuts across the smoke.

## 1. Style

Build from the height of a wheel. Put a small girl in a patched petrol-blue coat and oxblood scarf on a pale, scarred deck against ranks of iron, a wall of sentries with bell hammers planted on the stone, a broad jaw above a butcher’s stained bib, knife-thin mechanical ribs or two hooked horns above a split tailcoat. Make a weapon break the outside edge of its owner. Cut plate from broad planes. Turn up the hems, crush the boots, scratch the steel and leave the brightest silver on the working edge. Set lit vapour behind the bodies. Let the cold sky fill the dents. Throw a narrow brass reflection up from the worn track onto the underside of steel. Keep human eyes in shade. Give the floor a dark, quiet strip for feet and type. Save fire for pinpricks. Draw lines with light on bevels, with the skaters’ pens on the page and with thin enamel strokes on flat charcoal panels. Set numbers and commands tall in League Gothic, speech in Source Serif 4. Choose the lens for the trick. Get under the deck for a flip and bring the rail through the frame for a slide. Give the gods one black cut with a violet lip.

[Seven views](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.screens.png) · [sheet.cast](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.cast.png) · [sheet.deck](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.deck.png) · [sheet.motion](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.motion.png)

The lead comes from the city's bells, repeated in the rails, bearings, smoke, route and engraved trim. A uses blue light through haze from behind. Here the cold fill stays, while yellow comes from below. B lights a paper field with hot rose. This paper is dark and confined to a book. C colours the whole nave with violet and magenta lamps. Here only a small cut means a debt. D gives the bowl an azure sky. Painted noon lasts one act here. E sets lime against white overcast concrete. The yellow here comes up off a polished strip in three different weathers.

The yard's first two games use warm red and orange paint. These metals carry grey pits even in the light. The King's square blocks and blue-violet steps give way to bent sheet steel and long diagonals. The Beast's coloured gloss and pink figure give way to worn patches and a blue rider. The train's plum outlines and storybook dusk give way to an edge of bare metal. No rose ink ground survives.

## 2. Scene in code

Everything loads from [the treatment](../../../../yard/games/only-skating/look/draft-codex/). Run `node yard/games/only-skating/look/draft-codex/render.mjs` at the root. The optional argument replaces [shots.json](../../../../yard/games/only-skating/look/draft-codex/shots.json). [The renderer](../../../../yard/games/only-skating/look/draft-codex/render.mjs) loads Chromium from the client’s `@playwright/test` with `createRequire`. It takes the machine’s browser slot once with `withBrowser` from `yard/packages/lock/src/browsers.ts`. The slot covers launch, all pages and shutdown, including the close on error. Playwright routes requests to the treatment, Three and three shipped font families. No port opens.

I ran the entry point from the root with an empty list under Node 25.8.1. The imports resolved, including the client’s test package. I checked the launch function and compared the software flags with `yard/loops/picture-diff.ts` for exact equality. A separate lock test saw one holder in the callback and zero after return. The seat service rendered the full list. Chromium cannot start in this sandbox, so independent pixel comparison through the standalone entry point remains with the seat.

- `forge.js` owns palette, light, fog, surface, metal, lit, the ring loft, joint and plate helpers and repeatable random numbers. The metal shader darkens contiguous pits, stains the edges with oxide and reserves hard reflections for grazing angles. Most front planes sit in shadow. Side light catches cheekbones, bent fingers and the edges of overlapping plates. Five finishes share that light. Use `casting` for wet graphite, `dye` for uniforms, `flesh` for skin and `nap` for hair. `velvetCloth` keeps the coat black in the brass light. Give the elbows full wear so a narrow reflection of the window slides over each bend. The shader works in display space. The sharp lip stays readable in a hand.
- `world.js` builds the spot with Three 0.180.0. A 53.13° perspective camera looks downstage from 1,000 units out. The runway has its own plane. `air.js` puts the distant skyline, guns, shafts, smoke and dome behind it. Canvas adds the directed scratches, tile faces, light caught in wet stone, projected shadows, weather and grit. Cold fog takes a different grey in each act.
- **Holy Ground.** Scuff rolls along the handrail above the steps. The knight plants his feet in broken black marble. The conscript covers her from a higher stair. Bells, pipes and long runs of steps measure the city. Rain crosses searchlights. Far batteries light the smoke. The candles are at the edges. The west lancets hold blue glass, the east ones bottle green. Their colour stops at the wall. The lower floor is plain, in shadow.
- **No Man’s Land.** She catches the tail over the snapped edge of a ramp. The butcher has the trench lip. The Bailiff stands above the debris on the far bank. Mud, bone, wire, tank, pot, snapped highway and a white flare sit behind. The one small furnace burns low.
- **The Deep End.** She turns above the tiled lip of an exhibit. The guard covers the coping from a step below the keeper’s raised plinth. Brass posts, ropes, suspended stairs and black ribs break up the pale noon. Painted noon shows in two high bays between iron ribs. Cold lamps under the plinths pick out the short cast shadows.
- `studio.js` draws the actual meshes through an orthographic camera onto transparent canvases. A measured bounding box leaves the blade tip and feet intact. The scene composes the projections over the ground. It shears the same silhouette away from the lamp into a ground shadow and adds a small patch at the contact point. There is no edge glow pass. This method does not solve collisions, reflections or mutual occlusion in a single depth buffer. `main.js` waits for the shipped fonts, draws and signals readiness on the next frame.

**Move into the shell.** Follow `yard/games/delve/client/skin/theatre.tsx`. Wrap a Cinema in `makeStage` and `makeTitle`, then supply the stage renderer from the game's art adapter. Feed the spot to `makeWorld`, scale its root by 5/1000 for the shell perspective camera at z = 5 and keep the atmospheric canvas behind it. Map art IDs to `makeFigure` in the cast factory. Centre each model on the shell's body origin, normalise by standing height and pin its feet about half a height below that origin. Use the orthographic layer at z = 10 with five units of vertical view. Keep float at zero. Give Velvet his own clearance. Track models by rig.who. Keep the shell clock, reduced motion, contact and the 2D fallback for missing WebGL2. The existing stage passes attack, hit and guard amounts. Forward the named pose, trick, phase and debt through a game adapter at the director sample too. Cache meshes by rig, update joints in place and dispose geometry on unmount. Reuse the line, plate, hand and intent components with this spacing and icon set. This draft leaves that live wiring to the slice.

## 3. Figures

Thirty-one transparent prints. The lowest point sits at 95% of print height. For a grind that includes the rail. In recoil it may be the hem or the sack. Print scale fits the widest pose. The fight restores relative size. The [cast sheet](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.cast.png) shows all 31 prints. The four sentries share the watch pose in the intro. Individual links and readings are in part 8.

| Model | First read | Second read |
|---|---|---|
| player · Scuff | Petrol-blue parka and a streaming scarf, flying ponytail, teal cap, white shoes astride a kicked deck | Scabs on both elbows, coat patch, satchel strap and a zine in the bag. She looks past the nose at the landing. |
| trooper · Levy | Sloping helmet, long fir-green greatcoat and a steel point ahead of a long barrel | Dark, empty canvas sags under a tied neck. A continuous curved seam and a square patch distinguish it from the blade. Two helmet pressings alternate in the march. |
| knight · Unbending | Ribbed graphite breast, sloped shoulders with open pins, hydraulic shins, layered hip plates and a slit in a smooth flared bell helm | A full-length hammer with an actual bell across the shaft, a spike behind the head and rings at the striking face. |
| attendant | Open metal ribs, peaked cap and split claret museum coat | A double-ended staff. Black ribs and two ice-blue seams enclose an incandescent white core, with a guard and a sharp butt spike. Its attack puts the point into clear space. |
| lord · Alabaster | Verdigris frock coat, ivory lapels, two narrow eye slits and long, jointed fingers | A smoked inspection lens hangs from a chain on his lapel. The long pale hand comes forward with the fingers spread to seize her. |
| brute · Greedyguts | Huge green shoulders under scrap iron, a filthy bib and a riveted lower jaw | A chipped cleaver with a sharpened bevel and a separate hanging meat hook. Reserve the long spits for the camp’s other fighters. |
| bailiff | Striped horns, cloven feet, tail and long flaring coat | A hooked blade with a studded inner curve. The elbow leads the pull. |
| villain · Velvet | A long, narrow coat of black velvet with charcoal lapels, a warm young face and tired eyes | His mouth smiles while his heavy lids stay still. One knee bends above the front truck. His hands float wide for balance. Light skims the worn elbows. His old board remains just clear of the coping. No track. |
| tagalong · Nibs | Young brute with that great jaw, teal cap and bib | Both hands on a snapped piece of his own board. No blade. Keep Scuff's deck whole. |

## 4. Card pictures, gift and relics

[All the pictures together](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.deck.png). `cards.js` moves the camera for each trick. Ollie takes a whole flight of cathedral steps. Kickflip fills the frame with the underside and lifted feet at the broken highway. Boardslide crosses the rail in a spray of metal. Tail Grab stretches from one raised arm to the hand at the tail above the trench. The 540 turns her back to us under the dome. Borrowed Air lifts her between dark points at the wire. The 720 shows two turns, compression and four rings. It is a feat study using the art table's ID. It adds no playable card.

In Air a long hand comes out of a dark sleeve with a tied parcel on its palm. A length of chain already runs from the parcel to her board. The same cut goes through both. The cut is black at its heart with a violet edge. Repeat it once per debt on Scuff’s board. Use that same cut on the wagon, the Cook's cleaver, the turncoats, the pool floor and Velvet's board when those story beats call for it. Keep ordinary steel clear of it. The wrap at home already leaks it.

Three board parts double as item icons. Trench Wheels have thick tread, the Bell-Metal Bearings show balls in a brass race, the Patchwork Deck shows its repairs, axles and wheels. Their silhouettes survive losing the lettering.

## 5. First picture and cutscene

`story.js` puts the city in three horizontal ranks. Bayonets cross the bridge. The Unbending hold the high wall above it in the first picture of every run. Four sentries stand 298 drawing units tall to a trooper’s 129. The centres are 224 apart. Feet planted, spine vertical, two hands on a shaft with the head resting on the wall. The empty space runs from one helm down past the next elbow. One small diagonal breaks the march above them. The second panel is *Still Skating*, the ending where the gods forgive no debt. She crouches at the edge of the pool. The black gap under his wheels remains. Hold on “Nice line, kid.” The player must earn the landing.

## 6. Furniture

`ui.js` draws inline SVG paths for tricks, tools, intents, deck, map, parts and effects. HTML and CSS set the panels, captions, square cost tabs, health and Block, status row, line and controls. Trace the foe's weapon in the intent token and put its number beside it. Put current and maximum health against a length bar. Put Block in a cut shield and effects on their own row. Keep the hand below all three plates. Put a hollow or counted diamond on each frame so colour alone never carries rarity. Repeat the muted colour of the trick icon at the foot of the frame. Keep the card name clear of the art. Energy is a worn wheel bearing with eight steel balls around the numeral. End turn is a riveted steel plate with a cut nose and two thin brass wear lines. These are flat targets, each with a plain label. The ledger above the hand leaves room for the line, a number, the spin fraction and Ultimate.

## 7. Composed screens

The five compositions each run at 1024 × 768 and 2560 × 1440. [The small views together](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.screens.png) also include both panels. The masks and all full views follow in part 8.

**Fights.** Use the slice's order of play space, plates, line and hand. Put Scuff 16–18% across. Give the main foe 55–58% and the high ground to another at 86–87%. In the first fight the rail is 41.5% down, the step 46.1% and the cracked floor 54.5%. The plates stay aligned at 57.25%. The hand starts at 74.5% or 78.1% on the wide view. The screen shows a sample line on the way to 720. The pairs of foes, values, status stacks, costs and rarity marks test composition. They specify no encounter, offer, turn rule or balance change.

**Run.** `map.js` binds Holy Ground into two soot-stained leaves. Naves and buttresses fill the leaves. A river runs down the binding. Streets follow raised arcades up to the gate. On the west bank the skaters inked the streets green. East of the river they used sepia. Violet stays with the gods’ cut. A fold of dark red and blue-green marks each church roof. Red pencil crosses a closed road. Pigment follows the drawing throughout. Scuff inks the route solid and stands at its end. Pencil dots show open ways. Cross strokes close an old one. A cut square hangs from a chain. Read the helmet or skull above the stair, rail, ramp or floor. A second ring makes a hard fight. The tracked Pay Wagon blocks the gate with a low gun, four bogies, thick plate and twin exhausts. The six marks are named below the fold. This is a page study with sample branches.

**Home.** Velvet has taken the oldest rail for a seat. The open trunk offers three loose parts with names and a page marked DON'T. The warning parcel sits apart from the three as a prop. The window lights one cheek. He watches from under lowered lids. A pale glint on each bent elbow breaks up the black sleeves. Candlelight at either end of a worn brass rail leaves its middle unpainted. The number of live offers and how the random draw works belong to the mechanic.


## 8. Measures and render index

The final list has **70 ready, 0 failed**, no console errors and no blocked requests. Every size matches the list. I opened all the prints, masks and sheets. The links resolve from this document to `art-runs/yard-only-skating/style/draft-codex/r3/` at the repository root. The masks contain the same figure alpha in white over black. Cast shadows, terrain, atmospheric light and type stay out. On the book I measured Scuff and the wagon. On the home I measured Velvet.

From `yard` I ran `pnpm yard art check <batch> --game only-skating --measure --json <scratch-file>` for screens with scenes, figures, cards, relics and the four sheets in the root. I repeated each with `--refs tools/art/check/references/only-skating.json`. The first reads `docs/yard/only-skating/style/references.json`. I used the check's own `screen.py` and `measure.py` functions for individual numbers that the batch report omits. The two passes use the same pixels.

| Batch | Default | T1 research |
|---|---|---|
| Screens with scenes | **Pass**. 0/10 screens outside, 0/4 scenes outside, 0/24 outlines outside | **Fail**. All four scenes have no reference line. Screens and outlines undecided. |
| Figures | **Fail** on coverage, 122/185 missing, and no background plates. Consistency 31, zero faults. Hue and vibrancy pass. | Same coverage and absent plates. Hue passes. Vibrancy undecided without the picked floor. |
| Cards | **Fail**. 140/185 missing. No cast for hue or vibrancy, plates for busyness or figures for consistency. | Same failures. |
| Relics | **Fail**. 140/185 missing and the same four empty readings as cards. | Same failures. |
| Sheets | **Fail**. 140/185 missing, no plates or matted figures. Hue and vibrancy pass. | Same coverage and empty readings. Hue passes, vibrancy undecided. |

Coverage asks for the game in each folder. It credits 45 existing code keys in the figure and sheet runs. The card run credits 39 and the relic run 42 alongside the pictures. These batches carry no weather manifest. The check counts the four sheets as cast. On their own they have 0.7% red plus orange, 15.4% near-black, 6.9% strong colour and C* 8.5. Yellow leads at 3.6%. Including kept material, the sheet run reads 18.6% strong colour and C* 14.5 across 22 pictures.

The 31 figures alone measure **2.6% red plus orange, 41.1% near-black, 18.3% strong colour and C* 13.6**. Azure leads at 5.3% across those prints. Scuff has nine of the 31. The uniforms can now be separated by their dyes at 1024. Yellow leads on all ten composed screens. The 52 research references read 9.8% red plus orange and 32.2% near-black. Two discarded warm schemes read 62.3% and 24.1% red plus orange. No band exceeds its advisory line in either the cast or sheets. The default vibrancy result includes five kept pictures. Its 36 read 16.8% strong against a 12.2% floor, C* 12.9 within 6.6–22.9.

The default screens need 3.83 held hues, 5.1% strong colour and no more than 12.1% edges at 1024 or 10.7% at 2560. Scenes need 2.02 held hues and at most 22.2% or 27.8% edges. Outline medians must reach 23.7 with at most 17.5% under 10. The minimum here is 27.8 and the greatest share below 10 is 9.4%. Against grey smoke, the green butcher has a lit jaw edge, a stained steel bib and dark straps. There is no green lamp behind him. At 1024 his median is 32.4 with 3.5% under 10.

**Colour checks on finished pixels.** Coordinates start at the upper left. I took each channel’s median across a square, then converted that RGB to HSV. At both sizes the Levy’s wool sits more than 80° from the brass light. The sample on the right skirt of the coat clears the stock and sack. Black cloth and its worn patch differ mainly in value. The east street has brown ink under the pencil.

| View | Centre in pixels | Square side | Median RGB | Hue |
|---|---|---:|---|---:|
| Act 1 wide · greatcoat | 2234, 558 | 21 | 28, 70, 45 | 144.3° |
| Act 1 wide · reflection | 1766, 615 | 21 | 133, 133, 100 | 60.0° |
| Act 1 small · greatcoat | 893, 294 | 9 | 28, 69, 44 | 143.4° |
| Act 1 small · reflection | 707, 328 | 9 | 133, 133, 100 | 60.0° |
| Home small · upper sleeve | 765, 192 | 11 | 14, 15, 16 | 210.0° |
| Home small · worn elbow | 762, 225 | 5 | 131, 139, 145 | 205.7° |
| Run small · east street | 750, 278 | 7 | 87, 70, 59 | 23.6° |

**Small read.** I read the 1024 pictures at the target size and checked the silhouettes again in the masks. I could trace each tip to its grip, see the wheels under the board, separate the two foes and read 9 and 6 above them. Scuff reads 47/60 with 6 Block. The line reads 14 and 540/720. The five names read Kickflip, Boardslide, 540, Tail Grab and Ollie with costs 1, 1, 2, 1 and 1. I checked each rarity corner, the 3 in the wheel, the piles, Undo and End turn, the six map marks, the three part names and DON'T. The smallest cues are the status drawings and the contact of the hand with the tail. This is a visual inspection. The outline test measures contrast only.

### Screens and masks

R+O is red plus orange. Black is the check's near-black. Lead is the strongest chromatic band. C* and L* are mean chroma and lightness. Strong is the strong-colour share. Edges uses the figure band for screens and scenes, the whole picture elsewhere. Held is the effective number of hues. Each last cell gives median edge difference and the percent of the outline below 10, in figure order from the left. Blank means the measure does not apply. The masks serve only as selectors.

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [fight-act1-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act1-1024x768.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act1-1024x768.png) | 0.73 | 36.4 | yellow | 8.2 | 28.4 | 6.0 | 9.63 | 4.86 | 28.8 / 3.1 · 28.7 / 9.4 · 29.0 / 4.6 |
| [fight-act1-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act1-2560x1440.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act1-2560x1440.png) | 0.53 | 30.3 | yellow | 7.8 | 28.4 | 5.6 | 9.28 | 4.44 | 29.7 / 3.9 · 27.9 / 7.8 · 28.9 / 2.8 |
| [fight-act2-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act2-1024x768.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act2-1024x768.png) | 1.87 | 39.3 | yellow | 8.4 | 27.3 | 6.7 | 8.41 | 5.19 | 28.2 / 1.9 · 32.4 / 3.5 · 31.9 / 4.2 |
| [fight-act2-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act2-2560x1440.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act2-2560x1440.png) | 1.87 | 32.8 | yellow | 7.9 | 27.6 | 6.0 | 7.51 | 4.43 | 28.4 / 4.2 · 32.8 / 1.4 · 31.4 / 3.2 |
| [fight-act3-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act3-1024x768.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act3-1024x768.png) | 0.41 | 33.9 | yellow | 8.6 | 31.5 | 6.3 | 9.68 | 4.12 | 27.8 / 4.6 · 39.6 / 2.7 · 28.8 / 5.1 |
| [fight-act3-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/fight-act3-2560x1440.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/fight-act3-2560x1440.png) | 0.25 | 28.9 | yellow | 8.2 | 31.4 | 5.6 | 8.41 | 4.04 | 28.7 / 4.4 · 38.7 / 3.2 · 28.3 / 5.5 |
| [home-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/home-1024x768.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/home-1024x768.png) | 0.83 | 42.2 | yellow | 9.4 | 27.8 | 9.7 | 6.36 | 4.79 | 31.1 / 6.1 |
| [home-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/home-2560x1440.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/home-2560x1440.png) | 0.68 | 40.1 | yellow | 9.5 | 28.3 | 9.7 | 7.97 | 4.51 | 32.0 / 5.1 |
| [run-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/run-1024x768.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/run-1024x768.png) | 0.97 | 28.1 | yellow | 8.3 | 27.3 | 9.5 | 11.65 | 4.05 | 72.7 / 0.0 · 55.5 / 4.4 |
| [run-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/run-2560x1440.png) · [mask](../../../../art-runs/yard-only-skating/style/draft-codex/r3/screens/masks/run-2560x1440.png) | 0.96 | 28.9 | yellow | 8.2 | 26.9 | 9.2 | 9.75 | 4.12 | 69.6 / 0.0 · 59.7 / 2.8 |

### Story panels

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [a3_still-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/scenes/panel.a3_still-1024x768.png) | 0.25 | 40.0 | yellow | 8.7 | 26.7 | 3.6 | 5.95 | 2.77 |  |
| [a3_still-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/scenes/panel.a3_still-2560x1440.png) | 0.23 | 40.3 | yellow | 8.6 | 26.4 | 3.5 | 5.48 | 2.73 |  |
| [intro_city-1024x768](../../../../art-runs/yard-only-skating/style/draft-codex/r3/scenes/panel.intro_city-1024x768.png) | 0.37 | 41.0 | yellow | 7.8 | 24.9 | 3.5 | 12.85 | 2.91 |  |
| [intro_city-2560x1440](../../../../art-runs/yard-only-skating/style/draft-codex/r3/scenes/panel.intro_city-2560x1440.png) | 0.37 | 41.1 | yellow | 7.8 | 24.5 | 3.5 | 12.12 | 2.87 |  |

### Figures on alpha

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [attendant.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.attendant.attack.png) | 4.21 | 29.9 | rose | 16.7 | 31.8 | 25.5 | 34.17 |  |  |
| [attendant.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.attendant.hit.png) | 3.34 | 40.2 | rose | 16.3 | 30.7 | 21.1 | 41.55 |  |  |
| [attendant.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.attendant.idle.png) | 3.23 | 35.8 | rose | 16.0 | 30.3 | 19.5 | 38.79 |  |  |
| [bailiff.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.bailiff.attack.png) | 0.10 | 61.5 | azure | 13.6 | 22.4 | 8.1 | 26.08 |  |  |
| [bailiff.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.bailiff.hit.png) | 0.09 | 57.9 | blue | 14.6 | 22.1 | 14.3 | 25.73 |  |  |
| [bailiff.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.bailiff.idle.png) | 0.14 | 59.2 | blue | 13.9 | 22.1 | 10.4 | 26.91 |  |  |
| [brute.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.brute.attack.png) | 0.17 | 44.6 | green | 16.0 | 26.5 | 22.9 | 18.93 |  |  |
| [brute.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.brute.hit.png) | 0.04 | 38.3 | lime | 16.9 | 28.0 | 27.2 | 24.52 |  |  |
| [brute.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.brute.idle.png) | 0.09 | 43.0 | lime | 16.3 | 27.1 | 23.4 | 20.58 |  |  |
| [knight.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.knight.attack.png) | 2.07 | 50.7 | orange | 5.5 | 26.2 | 3.2 | 30.52 |  |  |
| [knight.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.knight.hit.png) | 0.05 | 52.6 | yellow | 5.1 | 23.8 | 1.2 | 27.47 |  |  |
| [knight.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.knight.idle.png) | 0.49 | 50.7 | yellow | 5.3 | 25.0 | 1.7 | 31.40 |  |  |
| [knight.watch](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.knight.watch.png) | 1.51 | 53.8 | orange | 5.7 | 25.2 | 2.9 | 32.69 |  |  |
| [lord.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.lord.attack.png) | 0.01 | 23.2 | azure | 11.8 | 31.7 | 4.6 | 29.56 |  |  |
| [lord.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.lord.hit.png) | 0.01 | 31.4 | azure | 12.4 | 30.2 | 7.4 | 30.19 |  |  |
| [lord.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.lord.idle.png) | 0.01 | 27.3 | azure | 11.9 | 30.9 | 5.1 | 34.51 |  |  |
| [player.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.attack.png) | 6.77 | 27.5 | azure | 16.6 | 31.1 | 27.2 | 18.61 |  |  |
| [player.grab](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.grab.png) | 6.70 | 31.6 | azure | 16.1 | 29.6 | 26.8 | 21.09 |  |  |
| [player.grind](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.grind.png) | 6.24 | 27.6 | azure | 16.1 | 31.3 | 26.8 | 23.97 |  |  |
| [player.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.hit.png) | 6.83 | 33.8 | azure | 15.9 | 27.5 | 30.0 | 17.19 |  |  |
| [player.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.idle.png) | 4.74 | 33.1 | azure | 15.4 | 29.3 | 21.7 | 22.96 |  |  |
| [player.land](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.land.png) | 4.75 | 32.7 | azure | 15.9 | 29.7 | 21.8 | 19.54 |  |  |
| [player.pop](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.pop.png) | 4.67 | 33.5 | azure | 15.6 | 30.3 | 23.9 | 23.59 |  |  |
| [player.roll](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.roll.png) | 6.55 | 27.2 | azure | 16.9 | 31.4 | 29.5 | 20.63 |  |  |
| [player.spin](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.player.spin.png) | 7.42 | 18.0 | azure | 17.4 | 36.4 | 37.6 | 24.34 |  |  |
| [tagalong.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.tagalong.idle.png) | 0.00 | 35.4 | emerald | 19.9 | 28.1 | 37.1 | 19.99 |  |  |
| [trooper.attack](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.trooper.attack.png) | 0.31 | 39.1 | emerald | 14.9 | 26.2 | 23.8 | 15.26 |  |  |
| [trooper.hit](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.trooper.hit.png) | 1.45 | 40.7 | emerald | 15.3 | 25.4 | 22.6 | 15.26 |  |  |
| [trooper.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.trooper.idle.png) | 0.36 | 43.0 | emerald | 14.8 | 25.5 | 21.9 | 15.79 |  |  |
| [villain.idle](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.villain.idle.png) | 3.60 | 79.3 | orange | 5.1 | 14.8 | 5.4 | 12.60 |  |  |
| [villain.seated](../../../../art-runs/yard-only-skating/style/draft-codex/r3/figures/char.villain.seated.png) | 5.32 | 70.5 | orange | 8.4 | 17.5 | 12.6 | 13.66 |  |  |

### Trick and gift pictures

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [air](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.air.png) | 4.15 | 60.2 | violet | 16.7 | 20.7 | 18.9 | 12.60 |  |  |
| [boardslide](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.boardslide.png) | 3.27 | 34.3 | orange | 8.5 | 29.4 | 6.5 | 17.22 |  |  |
| [borrowed_air](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.borrowed_air.png) | 0.78 | 49.3 | violet | 10.7 | 23.6 | 5.4 | 11.27 |  |  |
| [five_forty](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.five_forty.png) | 0.86 | 38.4 | yellow | 13.3 | 30.8 | 9.5 | 18.19 |  |  |
| [kickflip](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.kickflip.png) | 2.95 | 36.9 | orange | 10.3 | 29.6 | 8.2 | 13.30 |  |  |
| [ollie](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.ollie.png) | 0.77 | 36.6 | azure | 6.0 | 28.3 | 2.7 | 12.75 |  |  |
| [seven_twenty](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.seven_twenty.png) | 2.80 | 37.5 | yellow | 12.1 | 32.5 | 12.8 | 21.13 |  |  |
| [tail_grab](../../../../art-runs/yard-only-skating/style/draft-codex/r3/cards/card.tail_grab.png) | 2.84 | 36.4 | orange | 9.5 | 29.0 | 8.7 | 12.58 |  |  |

### Board parts

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [bell_metal_bearings](../../../../art-runs/yard-only-skating/style/draft-codex/r3/relics/relic.bell_metal_bearings.png) | 0.12 | 12.1 | yellow | 19.7 | 42.9 | 37.0 | 27.99 |  |  |
| [patchwork_deck](../../../../art-runs/yard-only-skating/style/draft-codex/r3/relics/relic.patchwork_deck.png) | 0.00 | 15.4 | yellow | 13.8 | 34.1 | 9.2 | 8.16 |  |  |
| [trench_wheels](../../../../art-runs/yard-only-skating/style/draft-codex/r3/relics/relic.trench_wheels.png) | 0.00 | 26.5 | yellow | 15.5 | 29.7 | 22.1 | 14.16 |  |  |

### Contact sheets from live pages

| Render | R+O % | Black % | Lead | C* | L* | Strong % | Edges % | Held | ΔE / low % |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| [sheet.cast](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.cast.png) | 0.46 | 7.9 | yellow | 6.6 | 30.6 | 4.3 | 10.75 |  |  |
| [sheet.deck](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.deck.png) | 0.97 | 18.0 | yellow | 9.5 | 29.1 | 7.8 | 10.27 |  |  |
| [sheet.motion](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.motion.png) | 0.64 | 3.3 | yellow | 9.4 | 28.6 | 9.3 | 7.44 |  |  |
| [sheet.screens](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.screens.png) | 0.69 | 32.6 | yellow | 8.3 | 29.2 | 6.5 | 13.52 |  |  |

### Distance to the yard

I used total variation between hue distributions. This is my comparison, outside the harness. Average the twelve colour shares over the ten screens with equal weight. Divide each mean by their sum. Repeat separately for the 31 figure prints. For each reference file use its twelve `summary.bands` means and the same normalisation. Distance is half the sum of absolute differences. Zero means the same hue mix, one means no overlap. The comparison between delve and the Beast is **0.2479**. Every distance below clears it.

| Reference family | From screens | From figures | Picked cast strong % | Picked C* | Picked R+O % |
|---|---:|---:|---:|---:|---:|
| beast · gloss | 0.4486 | 0.3552 | 36.40 | 17.65 | 0.00 |
| delve · voxel | 0.4867 | 0.3529 | 79.97 | 30.41 | 3.67 |
| last-train · night-line | 0.5571 | 0.5730 | 16.56 | 17.92 | 0.95 |
| four-dollars · B | 0.6548 | 0.6760 | 36.17 | 20.83 | 26.32 |
| only-skating · T1 | 0.4621 | 0.4037 | — | — | — |
| Bell Brass | 0 | 0 | 18.3 | 13.6 | 2.6 |

Sources are `docs/yard/{beast,delve,last-train}/style/references.json` and `yard/tools/art/check/references/{four-dollars,only-skating}.json`. The distance columns compare against their reference families. The last three columns report actual picks where recorded. The files lack a twelve-band vector for the picks and their named screen pixels are absent here. This is a proxy for palette distance. It cannot certify visual distance to those exact frames. It ignores brightness, composition, material and silhouette. The visual comparison in part 1 matters too.

## 9. One face, one person

`riders.js` builds one face per person. Scuff keeps the same cap, nose, hair and mouth as she turns. Scuff’s dark iris, upper lid and shaded eye white use the skin material. No emission, yellow reflection or specular spot can light the eyes. Velvet keeps the same low eyelids, under-eye folds, narrow smile and swept fringe in both pictures. Home, ending, hand, cards and fight call the same constructors. I checked every pose, the hand, the separate trick prints, the landing at the coping, the rider on the upper rail and all three fights. The zine deliberately reduces her to a silhouette.

The figures run with `--parts likeness` printed **PASS**. It found three faces, three pairs of different people and one mutual nearest pair, `char/player` and `char/villain` at 0.293. It found no face in attendant, bailiff, brute, knight, lord or tagalong. I also passed each pose separately to the same likeness function. For Scuff it returned nine boxes and 36 pairs, from 0.0161 for grind and idle to 0.8770 for land and roll. In grind the box is on her outstretched arm. Velvet returned two boxes with idle and seated at 0.8590. Detection alone cannot establish identity. The shared heads and inspection at the target size matter here.

## 10. Pose plan for motion

The prints are discrete keys. `riders.js` stores hip height, lean, deck pitch and yaw, elbows and wrists. Two shoe targets follow the deck rotation. Knees fold between hip and shoe. A grab takes its rear wrist from a point on the deck. Flip frees the shoes and rolls the deck on its long axis. Grind places the deck across an iron rail with opposite yaw angles of 0.785 radians. In the spin still, 2.319 radians of body yaw bring the bag into view. Idle hangs the arms. Roll crouches forward. Attack drives a long reach over a raised nose. Hit throws her back through 1.114 radians. The face corrects against the torso tilt. `foes.js` builds legs under a moving pelvis and sets the elbow between shoulder and grip. `arms.js` locates the head of a weapon on the same pivot as the handle. A staff stays rigid. The additional `watch` key in the city sets pitch and yaw to zero, plants both knees above the feet, inverts the bell head and stacks both grips over it. Velvet pivots the torso over a separate pelvis. The forward knee bends out over the toe and the coat tails follow the lean. His board stays level. The seated key rests the deck across his knees. Both poses keep the same face, charcoal lapels and black tails. The brightest cloth reflection follows the elbow joint.

| Beat | Scuff | Foes |
|---|---|---|
| Idle | Idle to roll. Flex the knees, send the hair back and rotate the four wheels by distance travelled. | For watch, stack both hands above the grounded bell. In combat hold the planted foot. Breathe through the chest. Delay a knight's turn. Let the two tails of a coat follow the body. |
| Load and contact | Drop into land, stamp the tail at pop, drive the front knee and lean into attack. Key the impact to the leading truck or landing wheels. | Before contact lift the striking hand. On attack the root moves 0.398 left, lowers 0.263 and pitches 0.396 radians. Widen stance. Aim the full length at contact. |
| Hit | Bend away, raise both hands and pitch the deck down. Keep the feet with it. | The root recoils 0.292, lowers 0.41 and tips back 0.824 radians. Preserve the grip. |
| Recover | Catch the deck, compress into land, extend into roll. | Ease back through the hips first. Finish the weapon last. |
| Defeat | Settle low on the board, roll out of frame, cut to the act's loss picture. | Buckle the front leg and lower the weapon. The guard folds at the waist. The lord retreats upright. Fade only after weight transfers. |

For contact, use the bell's flat face, the bayonet point, the cold cutting edge, the cleaver bevel, the crook pulled back or the lord’s open grasp. The live plan is to load for the first third, hit near halfway, keep a short hold and recover over the remainder of the beat. Fit to the director's duration. With reduced motion show contact and result. Recovery, defeat, wheel travel and the interpolation are a plan for the slice.

[The motion sheet](../../../../art-runs/yard-only-skating/style/draft-codex/r3/sheet.motion.png) turns the whole rig by 4π in eight quarter turns. The bag comes round twice. Pop starts at zero. The tuck clears the ground. The knees take the landing at 720. Four wheels strike with four small expanding rings. The cut goes out on release. Flip accumulates four curls of the underside, grab four caught points and grind four lengths of hot rail. Each fourth picture gets the same concentrated burst. These are visual counts for four kinds. The words, timing of payment and effects stay with T3.

## 11. Cost

About 37 minutes for the original submission, 24 for the first revision, 15 for the second and about 14 for the last, including inspection and checks. The final service request took 204.394 seconds including overhead. The 70 shot times total 202.989 seconds, mean 2,900 ms. The previous pass took 46.802 seconds overall. These times vary substantially between runs. The slowest screen took 9.088 seconds. The sheet that draws all seven views again took 20.205 seconds.

| Work | Prints | Mean ms | Slowest ms |
|---|---:|---:|---:|
| screens | 10 | 5859 | 9088 |
| masks | 10 | 2303 | 3608 |
| scenes | 4 | 3072 | 3872 |
| figures | 31 | 1644 | 2634 |
| cards | 8 | 1354 | 1563 |
| relics | 3 | 879 | 883 |
| sheets | 4 | 11159 | 20205 |

For a production estimate, budget all 15 parties. The check counts 27 enemies in 87 poses and nine people. Allow 106 solo prints including Scuff’s extra eight, Velvet’s second and the sentry. The pack has 31 card keys. Reserve 33 as the check does, plus five separate gifts and twelve parts. At 44 places allow one environmental print each. At two sizes allow three intro pictures, two seams of four beats each, six ending images including both outcomes for the salesman, and four losses including the shared pickup. That is 42 panel prints. A fight, book and home per act at two sizes add 18 screens and 18 masks. Allow four sheets. That sample of a full pass totals 282 prints. Using screen time for an environment, card time for gifts and the means above gives about 13.6 minutes of shot work, around 13.7 minutes with the same overhead ratio. More seam frames or a larger card pool increase this count directly.

Allow roughly four to seven hours of authoring and inspection at this seat's pace, before animation and live integration. That estimate allows 21 more enemy builds or variants, the rest of the cast, over 30 item and card compositions, 41 more spot arrangements and at least 19 more panel compositions. Reuse makes a new guard cheaper than a new boss. The hard work is silhouette, hand placement and separating weapons from faces at the small size. One home trial stopped at a missing drawing helper. One wide nave trial lost colour in the fog. I imported the oval helper and exposed the three central panes in the east window before the full run. Layered rendering is fast for stills. It needs a cached rig, stable object-space wear and true foot contacts for motion.

## 12. Gate

From `yard` I ran `pnpm yard check --stage T6 --game only-skating --runs "$WORK/gate-runs"`. It returned **ok**, exit 0, 3 of 118 registered checks at `a9570bf1ab9b`.

| Check | Result | Examined |
|---|---|---:|
| art.public-paths | gate pass | 197 |
| art.hue-spread | band fail, at least 27 required | 18 |
| art.vibrancy-and-busyness | band fail, at least 27 required | 22 |

Both bands cite the kept finals in `final/hot-rose`. Neither examined this treatment. The stage gate and both direct art passes are separate results. No game reference or kept final changed.


## What was carried from round 1, and what was dropped

Keep the cast, their wants, one face apiece, the three grounds, a distinct moving coat, a quiet strip behind feet and plates, a wheel counter, a board-shaped turn control, rarity marks, the skaters’ inks and the little black debt. The book still feels made by hand. It is the only place the eighties survive. The screen order, short names and flat panels kept the small fight easy to scan.

After the first review I moved the brass from Scuff’s coat to the rail and replaced the bright outlines with directed light and cast shadows. I rebuilt the sack as hanging cloth, raised the sentries above the bridge and lit the inside of the staff blade. The keeper reaches forward to seize her. The gift carries a chain. The fighters now stand at different heights. The run crosses the city by street and bridge. The hand shows the movement of each trick against a place.

The second review moved the weight of the knight below the shoulders. I kept the rider’s petrol blue for her alone. Separate dyes distinguish cloth from graphite, steel and skin. The book gets its colour from the drawn structures and the city from its visible lamps, windows and worn rail. The empty band above the hand has no extra lights or lines. Velvet balances. The keeper wears the glass on a chain beside the ribs.

The last review separated the Levy’s fir green from the light on the floor. It also restored black velvet with worn elbows and put sepia on the east bank of the book. The client’s test package now supplies Chromium. One slot covers the whole list.

Drop the pale field and hot rose. The earlier fights read L* 70.8–77.6. These read 27.3–31.5. A lit wall or bank of mist gives the figure its outline. The cast shadow starts at the ground under it. In the fight the figures take 90% brightness and 106% contrast. Replace the illustrated outline and single printed shadows with dents, bevels and coloured light. Replace the soft cleaning implements and fork with an energy blade, cleaver and hook. Keep the polishing joke in the action of the blade. The giant has a wider chest. The metal dead catch silver light on separate ribs. Open up the home and put the route text below its stops. The old failed 13% busy band at 1024 is above every new screen at that width.

## The finish

The still carries LN267 through a low horizon, weight pushed into bent legs, a second edge of cold light through smoke, a slit of reflected window on steel and small practical lights at different depths. The card keeps the pose and edges even when the scenery falls away. A broad shaft of backlight holds a group together. Pitting eats into the face of the plate. The brightest white in the last fight sits inside a blade. A still cannot carry silence, the sound of a boot or the delay before a giant turns.

For LN518, the darkest shapes are nearby walls, armour and the ground in the shadow of the fight. Even in the city the sky has light behind it. One line of iron repeats into the haze. Rust and old bone sit by the wheels. The furnace catches a small patch of mud. For LN519, the city fields a church as an army. Rows of metal giants watch a bridge full of hungry infantry. Across the front a butcher waits with his bib on. The last enemy polices a museum of stolen ground with an armed metal skeleton. Scuff cuts across the order of all three.

## The parties at a glance

Built means a complete solo figure in three poses. Five parties have those figures, plus the keeper, the skater, the salesman and Nibs. Other rows give the direction for later builds. The last column applies to every pose, incidental figure and icon. The row IDs refer to `docs/yard/only-skating/research/belongs/`.

| Party | Shape, colour and want | Keep out |
|---|---|---|
| Levy · built | Fir-green column, long steel points, sagging sacks with stitched hems for her loot. | Regiment-specific helmet, coat or mask patterns, shoulder badges and chest birds. grimdark-14, 36. |
| Provosts | Black leather wedge, peaked cap, whistle, pistol held out to make an example. | Death's-head cap, badges of office from an existing setting. grimdark-16, 21. |
| Sisters of the Stair | Starched white tower over black plate, door shield and long sword. They want her back up the stair on her knees. | Lily helm crest, borrowed orders, devotional seals. grimdark-20. |
| Wrights | Flax-grey cloth over an iron body. Rigid hinged arms end in brass clamps and cutters. They want the wheels. | Rust-red robes, tendrils, cog with skull. No mechanical tentacles in silhouette. grimdark-18. |
| Unbending · built | Giant in soot-dark graphite with a slit of light under the helm. Weight in the breast, forearms, knees and planted feet. In ranks they resemble pillars. They want her still. | No shoulder plates of any shape, blue and gold livery, backpack power unit, winged skull, chest eagle of either kind, chapter numbers, heraldry, grilled or beaked helmet, box rifle, wax seals or parchment strips. No gold spear guard. grimdark-11, 36–39. |
| Attendants · built, with Alabaster | Tall dark ribs, claret uniform, long cold-white cutting staff. Her tracks must go. Their lord’s verdigris tails, ivory collar and empty hands demand she leave. | Green cores, ankh, dynasty glyphs, pyramids, a film robot's chrome skull or frame. No staff, ornate crown or living statues for the lord. No suction cup, brush or cloth. xenos-22, 29, 66, 73. |
| Greedyguts · built, with Nibs | Very wide green jaw above a dirty pale bib, heavy rectangular edge and loose hook. Dinner. | Fungal forms, clan plate or glyphs, chequers, teeth as currency, speed paint, accent or torn shorts. No three-prong utensil. xenos-9, 13, 62. |
| Teeming | Grey, low and granular. A sheet of small hinged mouths eats the floor from below. | Eyeless elongated skull, nested jaw, ridged hive monsters and named swarm forms. xenos-45, 69, 71. |
| Bought | Two bent skaters in faded street clothes. One hovers, the other keeps running. They want to pass on the bill. | Gore, ritual mutations, trophy boards, hooks on chains or a gang uniform. xenos-40, bargain rows 61–64. |
| Licensed | Prussian blue long coat, white stamped sheet in one hand, cutlass in the other. A licence for her loot. | Warrant insignia, ribbon seal, existing officer costume. grimdark-21, 26. |
| Huntsman | Reed-thin hunter, flat porcelain survey mask, long gun, lead-weighted net, belt of stolen wheels. He wants the fastest thing here. | Skull trophies, cable hair, mandibles, shoulder cannon, the film mask or its sight. xenos-89. |
| Mummers | Ragged masks and loose ochre sleeves round a cart stage. Dancing blades pick out the Fool. | Optical blur suits, leap belts, borrowed mask patterns and troupe symbols. xenos-42–44. |
| Oathless | The same slab of iron split at the seams, black sword edge, a contract to sign. | All knight exclusions, trophy spikes, mutation, patron signs or ritual colours. bargain rows 60–62. |
| Forewarned | Nearly vertical silhouettes, long ivory masks with the eyes too high, needle glaives pointing back the way she came. | Rune armour, named craft symbols, crested war masks and psychic bone gear. xenos-32–35. |
| Bailiffs · built | Long purple coat, two banded horns, split hoof and arrow tail. A hooked edge takes what is owed. | No eight spokes, god marks, sacred colours or numbers, winged axe and whip, bird sorcerer, plague swarm or borrowed fiend design. bargain rows 27, 60–64. |

Scuff and Velvet have ordinary wheeled decks. Keep off blades, trophies, gang signs and maker graphics. A debt changes the light in the deck. Velvet's curse changes its contact. Nibs uses the brute exclusions. No spectator crowd, skull servants, auxiliaries, star eater, bird mercenaries, throne ruler or police with summary powers. Leave violence in the pot, bib and blade. Never show anyone eaten. No clock, copyright notice or joke at a real person's expense.

## Belongs to one work

I checked silhouettes and empty space in the cast against the research rows, then read the small screens, names, captions, props and control outlines against the copy tables in research §7, look §8 and style §5. The scanner tests words. It cannot judge a pose or costume.

**Armour check.** I compared all three fighting poses, the separate watch print, the sentries in the intro and both Act 1 screens with LN281 and `belongs/grimdark.json` row grimdark-11. There is no outer shoulder shell. From the neck to the exposed hinge, the breast slopes down without a step. Two thin rods drive the elbow. Soot-black ribs, wet slate facets and dull worn edges replace the blue and gold pairing also named by `belongs/chaos.json` row chaos-44. The bell itself is old bronze. The helm flares over the throat. There are no badges, chest birds, wax, paper seals, backpack, grill, beak or rifle. The same checks apply to the silhouettes on the book. No side has a sacred colour paired to a number.

- **Warhammer 40,000 and Games Workshop.** The bargain rows in the table refer to chaos.json. Leave all faction and character names, models, silhouettes specific to kits, symbols, mottos, text, logos, interface and era-specific illustration there. The party table rules out the Space Marine kit, regiment pattern, priest, nun and officer insignia. No decorative skull empire. No Trazyn staff or gallery of captive people, Necron dynasty or tomb machinery, Ork culture, Chaos pantheon, emblems, star or numbered system of patrons. The owner's description belongs on its assigned surfaces only. Take no renamed parties from Grimdark Future, team trappings from Blood Bowl or faction signs from any other game.
- **Astartes.** Light, material wear and mass are the lesson. Exclude the squad, armour, chapter, ship, action, shot compositions, soundtrack and story. No frame was used. Leave the capes and orbital beams to Helldivers 2, the recruitment reels to Starship Troopers and the luminous spine to Dead Space.
- **British comics and film.** No 2000 AD title lettering, Judges, Chopper, Powerboard, places, costumes or page copies. No Rogue Trader illustration, Blade Runner streets or Aliens machinery. No Predator face or trophies, Terminator skull, Alien jaws, StarCraft swarm, Warcraft clan gear, Marvel Collector costume or Mad Max rigs. No flaming skull from Ghost Rider, soul sword from Elric or radial arrows from Moorcock.
- **Skating.** Tony Hawk's Pro Skater 1 + 2 owns its skaters, levels, goals, clock display, score furniture, specials, bail lines and recordings. Exclude them. Skate Story keeps the glass demon, red moon and black-water underworld. No OlliOlli World wizard, Rollerdrome suit or arena, Jet Set Radio crews or radio, Bomb Rush Cyberfunk reputation, tags or combo display. No real deck brand, likeness, park or slogan. The deck here shows trucks, grip, wear and paint repairs.
- **Cards and pages.** Slay the Spire keeps its painted figures, frames, icons, stances and display. Use the shell's plate order with our own enamel strokes. No Grab Your Deck stickers or ten pips, Skate Summer balance track, Balatro jokers, Fights in Tight Spaces grid, Neon White gun cards, Hades gates, Isaac heart shop, Dead Cells talking chest or Monster Train shards. No Beast video frame, King's blocks or Her Mark rival meter. MÖRK BORG Heresy Supreme keeps its acid yellow and black cut-type pages. The book here uses stitched blue-grey leaves with multiple inks, even spacing and no cut letters. No monochrome manor or magenta puzzle language from Lorelei and the Laser Eyes.

`python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/style/draft-codex.md yard/games/only-skating/look/draft-codex/*` printed nothing and exited 0. It skips the attribution section by design. The check covered the document and every treatment file, including the list. The separate visual review above covers the cues that have no word match.

## Decided in your seat

| Choice and reason | Alternative and how to change it |
|---|---|
| Brass bounced from below ties the board to the bells without making the city burn. A petrol coat and bone-coloured board keep the light separate from the clothing. | A greyer coat would leave the rail in charge. Change the coat material in riders and the bounce in forge, then repeat the hue and outline readings. |
| A teal cap and flying ponytail give the turn a front and back. Velvet's eyes are visible even seated. | Restore the earlier loose fringe or longer hair in the shared face and repeat the nine keys and two salesman views. |
| A stack of iron plates puts the knight’s bulk through the middle. Restrict the shoulder to a mechanical joint. The brute has close-set pointed teeth to make the bite read. The lord reaches for the rider with a foreshortened hand. | Deepen the cuirass in the knight loft or square the teeth in the butcher head. Keep the weapon clear in all three keys. |
| Four sentries give each bell room on the wall. The keeper’s lens hangs at his lapel so both eyes read alike. | Change the sentry count and centres in `story.js`, or lower the glass to the waist in `keeper`. Check the bridge at the narrow width. |
| Fir green separates the Levy from brass haze, Scuff’s blue and the butcher’s yellow-green skin. | Change `army`, `watchCoat` and `frock` in `foes.js`. Keep the rider’s coat distinct. Remeasure the fight and intro. |
| Sepia streets mark the far bank without spending the gods’ violet. A cool sheen shows where Velvet has worn the black pile flat. | Change `roadInk` in `map.js` to a graphite ink or tune the elbow wear in `riders.js`. Check both crops and the full page. |
| Show each required fighter at readable scale by pairing them in three studies. The knight stands on broken stone below the conscript. The brute is nearly twice the rider’s height in frame. Use representative cards, route and values. | Bind the same slots to a real encounter, seed, rarity and price table in the slice. Do not infer legal pairs from the screens. |
| Three named parts plus a separate warning parcel reconcile LN545 and the requested home. | If T3 removes the parcel after LN551, omit the parcel call and centre the three parts. |
| A short cut in Velvet’s deck stands for his own curse. It appears even when he bears none of Scuff’s debts. | Reserve all cuts on his board for her debts by passing zero to `board` in `velvet` for home and *Still Skating*. |
| Use Nibs to test the limits of the brute face. Choose Still Skating for the closing panel to show clearance under a board. | Swap in Wheels as the bystander or stage the other ending after the debt outcome is known. Keep the first city frame. |
| Keep separate cameras to control small silhouettes. In the fight, all figures share the same exposure under the vault. Use four counts per Ultimate and show all eight quarter turns of the 720. | For a continuous moving camera, join cast and scenery in depth and key contacts again. Source counts and names from the live trick record. |
| Compare reference hue mixes and disclose the proxy. | With all kept frames present, run the same distance on the ten matched screens per game. |

## Open

1. The stage bands still lack enough kept pictures. T1 has no scene, screen or outline baselines. Isolated batches fail full-game coverage. Distances use reference colours.
2. The standalone imports, flags and slot passed local checks. The seat still has to compare an actual Chromium run to the service. The seven-view sheet took just over 20 seconds on the last pass.
3. These are staged stills with discrete pose keys. Live interpolation, recovery, defeat, contact, depth ordering, mobile controls and replay remain untested.
4. The faces and fingers remain angular and stylised. The smallest details disappear at game size. A projected shadow can run over a stair edge. Some cards crop the rider to show the trick. Nibs still shares much of the butcher's face. The face detector sometimes selects an arm.
5. The draft covers the requested sample. It leaves the other parties, full deck, remaining spots and story panels for production. The wrapped gift's status and the final rule values remain with their stages.

