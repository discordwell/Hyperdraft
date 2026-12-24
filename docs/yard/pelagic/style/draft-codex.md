## The direction

**Pelagic in rose mother-of-pearl.** Give each animal an ivory glint, a cool rim and a pink reflection from below.  
**Why rose.** The octopus holds the eye as the water changes from green to violet to pale silt. Even her little shape on the map leads you down.

Draw a curved, solid body in profile. Leave water between the arms, under the bill and inside the mouth. Let a narrow highlight travel round the body as it turns. Put the broadest dark beside the eye. Break the colour once with a saddle, a row of lights or a folded fin. Use plum for the cut edge in light water and cream for it in dark water. Distant shoals fade together. Keep stone, fans and dense growth at the margins. Carry the shape of a shell lip onto the cards, the curved stroke of a tentacle into the letters and the pearl spots into the rarity marks.

This is a new direction for T6. The reference for the surface of an animal is the bright rim of a living jelly, with the separated shapes of old natural history plates. The light crosses the body from two sides. Maren's rose, Bosun's green and Whisk's yellow stay local to their skins. The light stays ivory and mint. Carmine gets small flashes of actual red and white. The dark on the table is plum. No human, vessel or artificial lamp enters the scene.

### Round 2

1. The slope now fills most of the page. Three families watch from cracks at the top. I kept the light trail, three bright choices, dimmed branches and key so the route stays legible.
2. The dead whale falls belly up past the gang in a crevice. Its outline below Broadbill stays dark. Gravity carries it down. The flipper and flukes settle on the silt.
3. Glim has a round head, an upturned scoop of a mouth and a lure on her forehead. The gulper keeps its long wedge and tail light.
4. Agnes flares her web on impact and sinks with it open. Maren tips less far so her eyes and cheek stay in sight. Both keep their colours on impact.
5. Hollis keeps the grey skin and cloudy eye. A blunt nose, thick back, two low dorsals and a slow tail now mark him as a sleeper shark.
6. Violet water and mint light replace the pink haze in The Sparks. Sulphur light reaches the pale silt on The Bottom. Maren keeps her rose skin across both.
7. I kept the flat wine panels as the proposed shell colours. I measured each fight again without them and then without the smaller controls. This separates the shell's rose from the world's colour.

## The places

| Place | Water, ground and stone | What lights the dark |
|---|---|---|
| Shelf's edge | Bright green water over lemon-white sand. Two lips of green slate shelter the gang. Schools grow smaller in the haze beyond the crevice. | Surface ripples split the sun into sloping stripes. The upturned belly catches them. The overhang, back and trailing flukes stay dark. |
| The Blue | Open blue-green water. One wall of stone drops out of sight and the lower water thickens to ink. The fish at the back lose contrast. There is no floor in the middle. | Follow the narrowing sun shafts down past distant, silver-bellied schools. Their scale and the loss of daylight give the depth. Emerald leads the bare ground. Rose leads the whole fight. |
| The Sparks | A violet column between two dark ledges. The canyon walls fade into cool fog. The water darkens all the way down. | The sun has gone. Green light spills from translucent bells. Blue-green points glow in the water. A pale edge lifts the nearest bodies. The pack draws the eye down to one still yellow-green lure. The world alone averages L* 35.2 with 8.11% near-black. |
| The Bottom | Pale grey-lilac silt takes the lower half. The floor disappears into sulphur haze under falling snow. Tall broken chimneys stand to either side. | The light the gang carries picks out the snow. Yellow shimmers at the vents. Silt reflects it upward. The stone stays plum in shadow. Keep the soft lime of the whale's old bones for the reef. |

The opening is the first view in *The Whale Goes Down*. The dead whale passes the crevice broadside. The vertical trails above its belly mark the fall. *Lights All the Way Down* is the reveal on Bosun's “Oh.” The pack goes past the fading ledges toward the lure. The isopod fight takes place on the plain before the gang reaches the whale.

## The cast

`forms.ts` lofts rings along a spine, sweeps tapered tubes along curves, bevels fin polygons and places ellipsoids at joints. The shader uses the surface normal and the length along the body. It cuts broad bands of light, puts a glint on a curve and shades the ribs of a fin. `cast.ts` specifies the proportions and the movement of each joint. The same drawing makes the portrait, card, scene, tiny map figure and stage actor.

| Animal | Hand drawing and silhouette |
|---|---|
| Maren | A leaning rose mantle, two unequal eyes with horizontal pupils and low brows, a ring with six little spots on one cheek. Eight distinct curled paths splay around her. Each carries its own row of cups. Omit the fourth path when Glim's fight closes. The seven others keep their positions. |
| Carmine | A wine-coloured arrow. Tall swept wings, two long reaching tentacles with bright clubs and eight shorter arms. The yellow eye, steep white brow, cream streak and five red points identify him in the pack. |
| Pack squid | A silver arrow with shorter wings, a green eye and two reaching red tips. The red chevrons on the fins match Carmine's. |
| Gulper | The lower jaw is a separate hinge. Two combs of teeth surround a great wedge of open water. The back tapers to a long hook with a tiny light. |
| Giant isopod | Seven overlapping plates on a low arch. Seven bent legs in profile repeat the rhythm below. Two feelers reach well past the head. |
| Old Hollis | A long thick grey body lofted to a blunt nose. Two low rounded dorsals, a short paddle at the shoulder and a low unequal tail. Mottled back, five gill cuts and one small milky eye. Give him room and time to cross the view. |
| Bosun | Deep green grouper with a comb of short spines, broad dark saddles, spots, a heavy lip and a paddle tail. Cut a wedge out of the paddle from the late scene in Act 1. |
| Whisk | A slim yellow goatfish. One rose stripe runs to the fork. Two white barbels stream well below his chin. |
| Broadbill | A tall swept dorsal fin, thin fork and a second loft stretching out into the long straight sword. On the slope the sword points back across the paths. |
| Auntie Glim | Two rounded volumes form the head and body. Teeth fall down a steep face into a hinged lower jaw that curves up past the nose. A short fan tail balances the tall green rod on her forehead and its warm yellow-green bulb. |
| Agnes | A vampire squid with paired ear fins, a single round green eye in profile and a fluted web. Points of light hang from its scalloped edge. |
| Whale | A heavy inverted hull. Six pale pleats face up. A closed eye sits low on the cheek. Fold the flukes down and hang a loose flipper straight below the shoulder. The slope uses the entire shape in dark ink. |

Maren's eyes and cheek marks move with the head. Carmine keeps his brow, iris and mantle markings across turns. Neither has a replacement face for an impact. The narrow eyes on hit come from compressing the same parts. In motion one white pulse travels along the five red spots. The stills sample the red phase. The small squid in the seam share one pack model. Their size, facing and position change.

## What is drawn in three dimensions and what flat

**3D.** The twelve actors are meshes in three.js 0.180.0. A perspective camera sees the water plane and falling points. An orthographic camera sees the animals. The title puts the whale into the world behind Maren. The stills stroke the projected alpha. The live stage expands back faces and strokes the edge polygons of the fins in the vertex shader. This avoids a pixel readback for every stroke.

**2D.** `tide.ts` draws the distant gradients, rocks, light shafts, schools, jelly bells, haze, vents and fans on a 2D canvas. These layers share one texture on the plane. The depth in the rocks comes from overlapping profiles and fading colour. `marks.ts` supplies all the strokes of a pen alphabet, digits, icons and the glass bottle. `table.ts` lays out the flat panels and the hand. `paint.ts` sets the camera for each picture. A card is a fresh view of a model on its own depth's ground, cached by identity and injury state. All the scenery and letters come from paths and numbers in these files.

**A fight.** Maren and a smaller follower face right. A gap separates them from the hunter. A bite and a number float directly over its head. Health plates and shield or strike chips sit below the feet. The player sees named mana with amounts on the left, cards in the middle and a yellow tail-shaped End Turn on the right. The three cost tabs repeat a jelly bell for Glow, sinking flecks for Drift and a chimney for Heat. The closed eye means rest. Each arched ivory frame holds one, two or three pearls at the right shoulder. The deck and resting pile have separate marks. The bar above holds health, catch, keepsakes, depth and routes to the gang, slope, book and menu.

The stills use the shell's `boxFor` desk geometry and `handRow`. They draw the plates and controls on canvas as a layout study. A follower stays on Maren's side. The proposed attack cue takes the striker across the gap with a pink streak. A blocker would meet it there with the mint shield lit. Tap a card, pile or keepsake to inspect it, then choose the action or the rule word. These are directions for the slice. The preview uses a fixed hand across depths to compare legibility, including cards from later water. The numbers, sources, order of acquisition, intentions and blocks decide no rules.

**What the shell needs.** `makeStage` paints the world. The shell owns the bar, plates, controls, panels and cards. To match these compositions it needs a flat `#50233e` top bar and health plates, a `#642447` hand panel, `#572541` secondary panels, `#ffb1ce` separators and `#fff9e8` letters and card faces. Use mint `#6ef5c4`, lilac `#ddc6f0` and yellow `#ecff80` for the three sources. Repeat the yellow on End Turn. Reserve bright rose `#fa558e` for hearts and the threat. Carry over the arched frames, cost tabs, pearl counts and the rounded pen alphabet. Binding those to the shell is still open. These preview panels are drawn by `table.ts`.

**The run.** The Act 1 page looks across a broken basalt wall into open water. The cracks in the first row show a pack's flashes, stingers' threads and long teeth. Each has a pair of watching eyes. Bigger eyes inside two rings mark hard fights. The shrimp stands on a lip of rock. Three shells pile up at a door. A soft glow in a den means rest. An Unknown hangs free in the water. The key repeats all seven signs.

The dotted lights pass a shrimp on their way down to Maren at row three. The paths she passed up have gone dark. Three yellow currents lead to teeth, an Unknown and threads. Faint mint lines continue down to the last dens on row eleven. Both reach Broadbill on row twelve. The whale hangs dark below him. Each new depth gets its own page. On the second the whale is nearer. On the third it lies behind Carmine.

**Home.** I used The Gang, the Deck view in `yard/games/pelagic/bible/screens.json`. The player can keep coming back to it. The passing den of `story/synthesis.md` section 6.4 is scenery. It appears once per act. The deck holds twelve followers and tricks plus eight sources. Five Glow and three Drift make the eight. The player sees each count, plus and minus, Balance Mana, an example answer and Back to Slope. The shell and bottle sit on an arm. There is no collection fraction.

**Joining the game.** `theatre.ts` exports `Theatre` via `makeStage` and `Title` via `makeTitle`. The client can set `stage.renderer` to `Theatre`. Use `bg/act/blue`, `bg/act/sparks` or `bg/act/bottom`. Numeric act keys also work. `hero` and `enemy/<id>` select the cast. The depth changes Bosun from the second act and Maren from the third. `bosun-late` and `hero-late` allow the change in the preceding scene. I checked the variants against the geometry produced by the explicit keys. At the pick, move the whole folder to `yard/games/pelagic/skin/` and shorten the relative paths to yard packages and the base config by two levels. The renderer script remains separate from the client entry point.

**Without WebGL2.** T7 can reuse the joint transforms in profile. Trace the upper and lower radii of each ring, offset the two sides of each cord by its taper, then fill fins from their polygons and draw the ellipses in depth order. Use a plum shadow, a cream highlight, the same rim and the exact eye and spot coordinates. Omit the same arm and cut the same tail. Use the existing canvas ground, glyphs and panels. This fallback still needs implementation and a comparison at both sizes.

## The pose plan

Call `animal(id, late).pose(name, u, from)` in `cast.ts`. Each phase runs from 0 to 1. Idle breathes continuously through `animate`. Attack reaches its contact pose at 1. Align the director's lunge with that sample and start the target's hit there. Hit peaks at 1 with a brief ivory wash. Recover starts from the last hit or attack, releases the bend cubically, rises slightly and levels out. The render samples recovery at 0.49 from hit. On defeat the body tips down, the eye narrows and the moving parts slacken. The individual pictures fit each pose to the frame. On stage the actor keeps its scale and moves in space.

| Figure | Idle | Attack at contact | Hit | Recover | Defeat |
|---|---|---|---|---|---|
| Maren | Pulse the mantle and stir each crook in turn | Spread and extend the forward arms | Throw the head back and draw the arms in | Lift, unfurl, open both eyes | Tip the head, lower the brows and let the arms hang |
| Carmine | Fan the tall fins | Drive both clubs straight ahead | Split the clubs, recoil | Spread the wings again | Clubs drop before the mantle |
| Pack squid | Ripple the short fins | Point both tips together | Fold back at the eye | Float out to the short fan | Turn point down |
| Gulper | Jaw trembles and tail swings | Open the scoop to its full gape | Jaw clamps | Reopen and uncoil | Mouth closes on the way down |
| Isopod | Legs step out of phase | Antennae drop and feet rake back | Front legs buckle | Plant the legs again | Tip the carapace forward |
| Hollis | Barely move the tail | Push the snout forward slowly | Roll off the shoulder | Right the long body | Hang nose down |
| Bosun | Wave the paddle | Shoulder in with the lip | Kick up and squint | Spread the side fin | Fall on the heavy lip |
| Whisk | Quick tail beats | Shoot forward, chin low | Chin up, eye pinched | Lift on a tail beat | Dip the barbels |
| Broadbill | Hold the blade level | Lower the point into the line of travel | Blade kicks high | Bring it level | Pitch down behind the sword |
| Glim | Sway the bulb over an open bowl | Drop the lower lip and advance | Scoop the jaw up | Reopen below the bulb | Nod the rod and sink |
| Agnes | Ears flutter, web breathes | Tilt the web back | Fan it out beside the eye | Ease the ribs down | Hang the open cloak below the ears |

Hollis moves at 19% of the common idle speed. His five samples test the rig. The story uses his slow passage. The dead whale has two samples of its own. In `sink` the body descends without a tail beat. In `rest` the flipper folds back against the silt and the flukes settle. The whale ignores combat cues.

`leave(family, u)` plays one exit per family from synthesis 6.2. The group travels in actor heights. Discard it at the end. I checked the transforms at five samples of all eight paths.

| Family | Code key | Exit |
|---|---|---|
| Carmine's pack | `flashes` | Thrust, bank and dive away in a dwindling diagonal |
| Stingers | `threads` | Sway up out of frame on the current |
| Long teeth | `teeth` | Arch up, turn halfway round and sweep off to the side |
| Hunters with lights | `lure` | Bob sideways and dwindle to a point below |
| Big mouths | `jaws` | Dip, turn and slip back tail first |
| Scavengers | `slime` | Writhe from side to side as they sink |
| Shell and legs | `legs` | Scuttle sideways, rocking with the steps into the distance |
| Giant squid | `eye` | Squeeze the eye shut and shrink quickly away into the upper dark |

The shared cinema runs continuous idle, attack and hit. Recovery and defeat samples and the eight exits are available directly on the models. Binding those to the final cues and writing the picked pose manifest belong to the pick and slice.

## The renders

From `yard/` with the shell dependencies and Playwright Chromium installed, run one command.

```sh
node games/pelagic/art/look/draft-codex/render.ts
```

In this lane the shell environment points `TMPDIR`, `TMP`, `TEMP` and caches at the assigned scratch directory. The script builds in memory with the shell's Vite. It imports `SIZE_GRID`, `SOFTWARE` and `LAUNCH`, takes one `withBrowser` slot and closes Chromium in `finally`. It serves no files. The command also times the live fight. `node_modules/.bin/tsc --noEmit -p games/pelagic/art/look/draft-codex` passed with the strict settings inherited from `yard/tsconfig.base.json`.

All source is text under `yard/games/pelagic/art/look/draft-codex/`. The files are `names.ts`, `forms.ts`, `cast.ts`, `tide.ts`, `marks.ts`, `table.ts`, `theatre.ts`, `paint.ts`, `render.ts` and `tsconfig.json`. The illustrated work lives in that code. The disk renders are disposable and ignored. I opened the poses, cards, relic, grounds, scenes, screens and masks. Timings in the sidecars change with load.

The following paths are relative to the repository root. Each PNG has a JSON sidecar at the same path with `.png` changed to `.json`. The JSON gives the root-relative PNG name, dimensions and elapsed milliseconds. The figures and bottle use plain transparent ground. The masks show the three principal actors in white on black and leave out the UI, card art and distant wildlife.

<details>
<summary>All 88 renders and sidecars</summary>

```text
art-runs/yard-pelagic/style/draft-codex/bg.act.blue.png art-runs/yard-pelagic/style/draft-codex/bg.act.blue.json
art-runs/yard-pelagic/style/draft-codex/bg.act.bottom.png art-runs/yard-pelagic/style/draft-codex/bg.act.bottom.json
art-runs/yard-pelagic/style/draft-codex/bg.act.sparks.png art-runs/yard-pelagic/style/draft-codex/bg.act.sparks.json
art-runs/yard-pelagic/style/draft-codex/card.agnes.png art-runs/yard-pelagic/style/draft-codex/card.agnes.json
art-runs/yard-pelagic/style/draft-codex/card.bosun.png art-runs/yard-pelagic/style/draft-codex/card.bosun.json
art-runs/yard-pelagic/style/draft-codex/card.isopod.png art-runs/yard-pelagic/style/draft-codex/card.isopod.json
art-runs/yard-pelagic/style/draft-codex/card.maren.png art-runs/yard-pelagic/style/draft-codex/card.maren.json
art-runs/yard-pelagic/style/draft-codex/card.whisk.png art-runs/yard-pelagic/style/draft-codex/card.whisk.json
art-runs/yard-pelagic/style/draft-codex/char.agnes.attack.png art-runs/yard-pelagic/style/draft-codex/char.agnes.attack.json
art-runs/yard-pelagic/style/draft-codex/char.agnes.defeat.png art-runs/yard-pelagic/style/draft-codex/char.agnes.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.agnes.hit.png art-runs/yard-pelagic/style/draft-codex/char.agnes.hit.json
art-runs/yard-pelagic/style/draft-codex/char.agnes.idle.png art-runs/yard-pelagic/style/draft-codex/char.agnes.idle.json
art-runs/yard-pelagic/style/draft-codex/char.agnes.recover.png art-runs/yard-pelagic/style/draft-codex/char.agnes.recover.json
art-runs/yard-pelagic/style/draft-codex/char.bosun.attack.png art-runs/yard-pelagic/style/draft-codex/char.bosun.attack.json
art-runs/yard-pelagic/style/draft-codex/char.bosun.defeat.png art-runs/yard-pelagic/style/draft-codex/char.bosun.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.bosun.hit.png art-runs/yard-pelagic/style/draft-codex/char.bosun.hit.json
art-runs/yard-pelagic/style/draft-codex/char.bosun.idle.png art-runs/yard-pelagic/style/draft-codex/char.bosun.idle.json
art-runs/yard-pelagic/style/draft-codex/char.bosun.recover.png art-runs/yard-pelagic/style/draft-codex/char.bosun.recover.json
art-runs/yard-pelagic/style/draft-codex/char.broadbill.attack.png art-runs/yard-pelagic/style/draft-codex/char.broadbill.attack.json
art-runs/yard-pelagic/style/draft-codex/char.broadbill.defeat.png art-runs/yard-pelagic/style/draft-codex/char.broadbill.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.broadbill.hit.png art-runs/yard-pelagic/style/draft-codex/char.broadbill.hit.json
art-runs/yard-pelagic/style/draft-codex/char.broadbill.idle.png art-runs/yard-pelagic/style/draft-codex/char.broadbill.idle.json
art-runs/yard-pelagic/style/draft-codex/char.broadbill.recover.png art-runs/yard-pelagic/style/draft-codex/char.broadbill.recover.json
art-runs/yard-pelagic/style/draft-codex/char.carmine.attack.png art-runs/yard-pelagic/style/draft-codex/char.carmine.attack.json
art-runs/yard-pelagic/style/draft-codex/char.carmine.defeat.png art-runs/yard-pelagic/style/draft-codex/char.carmine.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.carmine.hit.png art-runs/yard-pelagic/style/draft-codex/char.carmine.hit.json
art-runs/yard-pelagic/style/draft-codex/char.carmine.idle.png art-runs/yard-pelagic/style/draft-codex/char.carmine.idle.json
art-runs/yard-pelagic/style/draft-codex/char.carmine.recover.png art-runs/yard-pelagic/style/draft-codex/char.carmine.recover.json
art-runs/yard-pelagic/style/draft-codex/char.glim.attack.png art-runs/yard-pelagic/style/draft-codex/char.glim.attack.json
art-runs/yard-pelagic/style/draft-codex/char.glim.defeat.png art-runs/yard-pelagic/style/draft-codex/char.glim.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.glim.hit.png art-runs/yard-pelagic/style/draft-codex/char.glim.hit.json
art-runs/yard-pelagic/style/draft-codex/char.glim.idle.png art-runs/yard-pelagic/style/draft-codex/char.glim.idle.json
art-runs/yard-pelagic/style/draft-codex/char.glim.recover.png art-runs/yard-pelagic/style/draft-codex/char.glim.recover.json
art-runs/yard-pelagic/style/draft-codex/char.gulper.attack.png art-runs/yard-pelagic/style/draft-codex/char.gulper.attack.json
art-runs/yard-pelagic/style/draft-codex/char.gulper.defeat.png art-runs/yard-pelagic/style/draft-codex/char.gulper.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.gulper.hit.png art-runs/yard-pelagic/style/draft-codex/char.gulper.hit.json
art-runs/yard-pelagic/style/draft-codex/char.gulper.idle.png art-runs/yard-pelagic/style/draft-codex/char.gulper.idle.json
art-runs/yard-pelagic/style/draft-codex/char.gulper.recover.png art-runs/yard-pelagic/style/draft-codex/char.gulper.recover.json
art-runs/yard-pelagic/style/draft-codex/char.hollis.attack.png art-runs/yard-pelagic/style/draft-codex/char.hollis.attack.json
art-runs/yard-pelagic/style/draft-codex/char.hollis.defeat.png art-runs/yard-pelagic/style/draft-codex/char.hollis.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.hollis.hit.png art-runs/yard-pelagic/style/draft-codex/char.hollis.hit.json
art-runs/yard-pelagic/style/draft-codex/char.hollis.idle.png art-runs/yard-pelagic/style/draft-codex/char.hollis.idle.json
art-runs/yard-pelagic/style/draft-codex/char.hollis.recover.png art-runs/yard-pelagic/style/draft-codex/char.hollis.recover.json
art-runs/yard-pelagic/style/draft-codex/char.isopod.attack.png art-runs/yard-pelagic/style/draft-codex/char.isopod.attack.json
art-runs/yard-pelagic/style/draft-codex/char.isopod.defeat.png art-runs/yard-pelagic/style/draft-codex/char.isopod.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.isopod.hit.png art-runs/yard-pelagic/style/draft-codex/char.isopod.hit.json
art-runs/yard-pelagic/style/draft-codex/char.isopod.idle.png art-runs/yard-pelagic/style/draft-codex/char.isopod.idle.json
art-runs/yard-pelagic/style/draft-codex/char.isopod.recover.png art-runs/yard-pelagic/style/draft-codex/char.isopod.recover.json
art-runs/yard-pelagic/style/draft-codex/char.maren.attack.png art-runs/yard-pelagic/style/draft-codex/char.maren.attack.json
art-runs/yard-pelagic/style/draft-codex/char.maren.defeat.png art-runs/yard-pelagic/style/draft-codex/char.maren.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.maren.hit.png art-runs/yard-pelagic/style/draft-codex/char.maren.hit.json
art-runs/yard-pelagic/style/draft-codex/char.maren.idle.png art-runs/yard-pelagic/style/draft-codex/char.maren.idle.json
art-runs/yard-pelagic/style/draft-codex/char.maren.recover.png art-runs/yard-pelagic/style/draft-codex/char.maren.recover.json
art-runs/yard-pelagic/style/draft-codex/char.squid.attack.png art-runs/yard-pelagic/style/draft-codex/char.squid.attack.json
art-runs/yard-pelagic/style/draft-codex/char.squid.defeat.png art-runs/yard-pelagic/style/draft-codex/char.squid.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.squid.hit.png art-runs/yard-pelagic/style/draft-codex/char.squid.hit.json
art-runs/yard-pelagic/style/draft-codex/char.squid.idle.png art-runs/yard-pelagic/style/draft-codex/char.squid.idle.json
art-runs/yard-pelagic/style/draft-codex/char.squid.recover.png art-runs/yard-pelagic/style/draft-codex/char.squid.recover.json
art-runs/yard-pelagic/style/draft-codex/char.whale.rest.png art-runs/yard-pelagic/style/draft-codex/char.whale.rest.json
art-runs/yard-pelagic/style/draft-codex/char.whale.sink.png art-runs/yard-pelagic/style/draft-codex/char.whale.sink.json
art-runs/yard-pelagic/style/draft-codex/char.whisk.attack.png art-runs/yard-pelagic/style/draft-codex/char.whisk.attack.json
art-runs/yard-pelagic/style/draft-codex/char.whisk.defeat.png art-runs/yard-pelagic/style/draft-codex/char.whisk.defeat.json
art-runs/yard-pelagic/style/draft-codex/char.whisk.hit.png art-runs/yard-pelagic/style/draft-codex/char.whisk.hit.json
art-runs/yard-pelagic/style/draft-codex/char.whisk.idle.png art-runs/yard-pelagic/style/draft-codex/char.whisk.idle.json
art-runs/yard-pelagic/style/draft-codex/char.whisk.recover.png art-runs/yard-pelagic/style/draft-codex/char.whisk.recover.json
art-runs/yard-pelagic/style/draft-codex/relic.bottle.png art-runs/yard-pelagic/style/draft-codex/relic.bottle.json
art-runs/yard-pelagic/style/draft-codex/scenes/lights.png art-runs/yard-pelagic/style/draft-codex/scenes/lights.json
art-runs/yard-pelagic/style/draft-codex/scenes/shelf.png art-runs/yard-pelagic/style/draft-codex/scenes/shelf.json
art-runs/yard-pelagic/style/draft-codex/screens/blue-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/blue-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/blue-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/blue-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/bottom-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/bottom-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/bottom-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/bottom-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/home-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/home-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/home-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/home-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/blue-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/masks/blue-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/blue-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/masks/blue-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/bottom-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/masks/bottom-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/bottom-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/masks/bottom-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/home-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/masks/home-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/home-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/masks/home-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/run-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/masks/run-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/run-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/masks/run-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/sparks-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/masks/sparks-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/masks/sparks-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/masks/sparks-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/run-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/run-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/run-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/run-2560x1440.json
art-runs/yard-pelagic/style/draft-codex/screens/sparks-1024x768.png art-runs/yard-pelagic/style/draft-codex/screens/sparks-1024x768.json
art-runs/yard-pelagic/style/draft-codex/screens/sparks-2560x1440.png art-runs/yard-pelagic/style/draft-codex/screens/sparks-2560x1440.json
```

</details>

The 57 pose studies (eleven sets of five and the two whale states) are 780 × 574. Cards are 640 × 480. The bottle is 480 square. The three empty grounds and two story panels are 1600 × 900. The five compositions and their masks use both extremes of `SIZE_GRID` in `yard/harness/targets.ts`. The Blue, Sparks and Bottom fights pair Maren with Bosun, Agnes and the injured Bosun respectively. The other screens are the slope (`run`) and The Gang (`home`).

## The measures

**Rose leads the ten composed screens at 43.64% of strong pixels. Red plus orange is 0.454% of all pixels. Near-black is 3.17%. Mean C* is 23.93.** Edges average 11.81% in the figure band. The weakest median outline among thirty figures is 29.9. In the six fights it is 45.7. The six fights with all interface elements excluded lead violet at 37.44%.

I ran these from `yard/` with the art tools. The reference file is the harness fallback for Pelagic. I left it untouched.

```sh
pnpm yard art check ../art-runs/yard-pelagic/style/draft-codex --game pelagic
pnpm yard art check ../art-runs/yard-pelagic/style/draft-codex/screens --game pelagic
pnpm yard art check ../art-runs/yard-pelagic/style/draft-codex/scenes --game pelagic
```

All three returned exit 1.

- **Things, 66 pictures, UNDECIDED.** The 57 cast images pass hue spread at 4.2% red plus orange against 5.5%. There are zero consistency faults. Rose is 21.5% of visible cast pixels, above the advisory 5.3% for that band. Strong colour is 44.8%. The picked saturation floor and accepted busyness line are missing. The busiest empty ground is The Sparks at 1.9%. The scaffold lists zero catalog keys, so coverage is untested. The face tool matched Agnes to Maren at 0.571. It missed the other nine idle heads, including Carmine. Judge the faces and silhouettes by eye.
- **Screens, FAIL.** The command finds ten compositions and also reads the two sibling scenes. It flags both scenes for missing reference readings. Screens and outline are each undecided pending accepted screens and outlines.
- **Scenes, FAIL.** Both pictures lack the picked scene hues and accepted busyness line to compare against. The stage has yet to choose a treatment. The failed checks cannot establish acceptance.

I used the same `yard/tools/art/check/measure.py` and `screen.py` readings for the additional columns. Near-black is L* below 20. Strong pixels have C* and L* at least 20. Red plus orange includes browns and tans. The lead percentage uses the strong pixels. For a group of renders I average the bands first, then divide each by their sum. C* and L* are means. The edge column uses the figure band on the cover crop, except for transparent subjects and cards where it measures the picture at 300 pixels wide. Outlines use the smallest of the figures' median local CIE76 differences. Only the screens have figure masks. Individual leads use the same calculation on the printed bands. Rounding these fractions can shift the last decimal from the checker’s own lead.

| Set | Red + orange | Near-black | Lead | C* | L* | Edges | Outline |
|---|---:|---:|---|---:|---:|---:|---:|
| T1's 58 references | 5.5% | 40.5% | Azure, 26.5% | 16.8 | 35.4 | 14.8% | — |
| T1's 13 deep games | 3.5% | 56.5% | Cyan, 27.6% | 15.0 | 23.2 | 7.9% | — |
| Cast | 4.198% | 1.90% | Rose, 48.04% | 21.86 | 57.9 | 11.08% picture | — |
| Five cards | 0.610% | 3.16% | Violet, 21.52% | 25.00 | 54.1 | 12.86% picture | — |
| Glass bottle | 0.000% | 0.00% | Cyan, 42.92% | 28.25 | 58.9 | 6.80% picture | — |
| Three grounds | 0.057% | 3.22% | Violet, 45.77% | 25.91 | 53.1 | 1.71% | — |
| Two scenes | 0.320% | 13.78% | Violet, 43.16% | 27.85 | 44.4 | 5.70% | — |
| Ten screens | 0.454% | 3.17% | Rose, 43.64% | 23.93 | 49.5 | 11.81% | 29.9 |

Reference means come from `docs/yard/pelagic/research/references/references.json` and `research/look.md` sections 2, 3 and 10. For reference leads each non-grey reference contributes its own share vector. T1's p10 to p90 span is 4.8–25.8 for cast chroma and 4.4–28.6% for the band edges. The cast average fits. The Blue and Sparks screens go above the cast range. The floor stays quiet by moving the chimneys out to the sides and letting the snow grow sparse over the figures. The harness owns the rules in `yard/harness/targets.ts`.

| Screen or scene | Red + orange | Near-black | Lead | C* | L* | Band edges | Weakest outline |
|---|---:|---:|---|---:|---:|---:|---:|
| blue-1024x768 | 0.780% | 0.86% | Rose, 36.43% | 28.01 | 53.5 | 10.70% | 45.7 |
| blue-2560x1440 | 0.810% | 0.54% | Rose, 39.43% | 28.13 | 51.8 | 11.35% | 53.7 |
| bottom-1024x768 | 0.330% | 0.67% | Rose, 63.62% | 19.72 | 60.1 | 12.29% | 57.3 |
| bottom-2560x1440 | 0.310% | 0.37% | Rose, 66.81% | 20.08 | 58.6 | 12.74% | 70.3 |
| home-1024x768 | 0.480% | 0.15% | Rose, 47.12% | 21.18 | 63.9 | 13.94% | 29.9 |
| home-2560x1440 | 0.610% | 0.17% | Rose, 43.10% | 21.64 | 61.8 | 13.23% | 31.7 |
| run-1024x768 | 0.090% | 9.16% | Rose, 52.46% | 19.92 | 35.7 | 11.29% | 37.0 |
| run-2560x1440 | 0.050% | 9.27% | Rose, 45.90% | 19.90 | 35.5 | 9.33% | 38.0 |
| sparks-1024x768 | 0.530% | 4.66% | Violet, 51.10% | 30.23 | 38.1 | 11.42% | 53.9 |
| sparks-2560x1440 | 0.550% | 5.87% | Violet, 49.08% | 30.47 | 36.3 | 11.79% | 60.7 |
| lights | 0.410% | 26.70% | Violet, 81.80% | 31.63 | 31.1 | 5.06% | — |
| shelf | 0.230% | 0.85% | Cyan, 33.25% | 24.08 | 57.8 | 6.34% | — |

Maren on the smaller Gang page has the lowest median. Bosun in the smaller Blue fight has the lowest fight median. In every fight the tool reports 0.0% of each outline below its default difference of 10. The highest such fraction overall is 3.4% on Broadbill at the small size. His median is 37.0. The dark whale below measures 40.2 there and 38.0 on the larger slope. These are readings pending an accepted outline line.

<details>
<summary>Individual grounds, cards, relic and figure readings</summary>

Each name is the render stem in the file list. Only the three grounds use figure-band edges here. The other rows use whole-picture edges. A grey reading has less than 1% strong colour.

| Render | Red + orange | Near-black | Lead | C* | L* | Edges |
|---|---:|---:|---|---:|---:|---:|
| bg.act.blue | 0.080% | 0.00% | Emerald, 47.33% | 28.70 | 57.1 | 1.46% |
| bg.act.bottom | 0.000% | 0.00% | Yellow, 84.34% | 15.39 | 72.4 | 1.73% |
| bg.act.sparks | 0.090% | 9.65% | Violet, 91.78% | 33.65 | 29.9 | 1.93% |
| card.agnes | 0.850% | 10.26% | Violet, 66.07% | 30.23 | 35.7 | 13.55% |
| card.bosun | 0.120% | 0.50% | Cyan, 40.88% | 24.04 | 57.4 | 12.18% |
| card.isopod | 0.000% | 0.07% | Yellow, 49.36% | 14.09 | 65.0 | 12.24% |
| card.maren | 1.130% | 4.80% | Rose, 30.61% | 29.34 | 51.9 | 15.42% |
| card.whisk | 0.950% | 0.16% | Emerald, 29.04% | 27.30 | 60.7 | 10.92% |
| char.agnes.attack | 2.160% | 1.90% | Rose, 94.62% | 28.75 | 43.7 | 12.33% |
| char.agnes.defeat | 2.700% | 0.87% | Rose, 94.68% | 28.99 | 43.2 | 13.81% |
| char.agnes.hit | 12.310% | 0.00% | Rose, 83.98% | 24.32 | 51.4 | 10.69% |
| char.agnes.idle | 2.610% | 2.37% | Rose, 93.87% | 28.66 | 43.3 | 12.22% |
| char.agnes.recover | 3.220% | 2.18% | Rose, 93.14% | 27.96 | 44.3 | 12.05% |
| char.bosun.attack | 0.090% | 1.29% | Cyan, 82.86% | 19.96 | 56.9 | 6.40% |
| char.bosun.defeat | 0.030% | 0.87% | Cyan, 86.20% | 20.86 | 56.1 | 8.23% |
| char.bosun.hit | 0.090% | 0.00% | Cyan, 48.67% | 16.10 | 68.1 | 5.23% |
| char.bosun.idle | 0.080% | 1.50% | Cyan, 82.78% | 19.92 | 57.7 | 6.48% |
| char.bosun.recover | 0.070% | 1.39% | Cyan, 81.15% | 19.56 | 59.2 | 6.46% |
| char.broadbill.attack | 0.050% | 1.16% | Azure, 91.74% | 18.42 | 49.4 | 9.02% |
| char.broadbill.defeat | 0.000% | 0.84% | Azure, 91.86% | 19.25 | 48.7 | 10.64% |
| char.broadbill.hit | 0.040% | 0.00% | Emerald, 88.12% | 10.80 | 63.3 | 9.82% |
| char.broadbill.idle | 0.040% | 1.22% | Azure, 90.89% | 17.97 | 50.1 | 9.07% |
| char.broadbill.recover | 0.040% | 1.00% | Azure, 83.46% | 16.80 | 52.2 | 9.35% |
| char.carmine.attack | 15.240% | 2.03% | Rose, 79.07% | 35.62 | 50.8 | 15.41% |
| char.carmine.defeat | 18.740% | 0.87% | Rose, 76.70% | 38.72 | 46.9 | 21.85% |
| char.carmine.hit | 25.500% | 0.00% | Rose, 64.40% | 28.73 | 60.7 | 15.13% |
| char.carmine.idle | 15.390% | 2.70% | Rose, 78.86% | 36.70 | 49.2 | 15.40% |
| char.carmine.recover | 16.670% | 2.47% | Rose, 77.46% | 35.86 | 50.6 | 14.03% |
| char.glim.attack | 0.370% | 6.00% | Violet, 66.87% | 18.50 | 46.2 | 11.27% |
| char.glim.defeat | 0.270% | 4.66% | Violet, 70.61% | 18.19 | 47.1 | 11.59% |
| char.glim.hit | 0.310% | 0.00% | Yellow, 58.81% | 11.99 | 59.4 | 11.40% |
| char.glim.idle | 0.270% | 6.38% | Violet, 66.75% | 18.85 | 45.5 | 11.92% |
| char.glim.recover | 0.260% | 5.42% | Violet, 59.58% | 17.94 | 47.2 | 11.93% |
| char.gulper.attack | 0.340% | 8.72% | Violet, 40.94% | 19.34 | 40.2 | 13.10% |
| char.gulper.defeat | 0.300% | 9.43% | Violet, 46.55% | 19.59 | 39.3 | 19.95% |
| char.gulper.hit | 0.700% | 0.00% | Rose, 84.32% | 12.88 | 51.7 | 9.56% |
| char.gulper.idle | 0.340% | 9.53% | Violet, 43.46% | 20.11 | 38.7 | 11.61% |
| char.gulper.recover | 0.430% | 8.14% | Magenta, 51.79% | 19.14 | 40.0 | 10.59% |
| char.hollis.attack | 0.000% | 0.16% | Rose, 72.67% | 7.98 | 57.5 | 5.64% |
| char.hollis.defeat | 0.000% | 0.24% | Rose, 75.78% | 7.81 | 57.0 | 7.40% |
| char.hollis.hit | 0.000% | 0.00% | Grey | 4.90 | 68.8 | 5.17% |
| char.hollis.idle | 0.000% | 0.20% | Rose, 67.16% | 7.36 | 57.6 | 4.56% |
| char.hollis.recover | 0.000% | 0.19% | Grey | 6.59 | 58.8 | 4.90% |
| char.isopod.attack | 0.000% | 0.32% | Rose, 93.89% | 12.53 | 70.5 | 10.81% |
| char.isopod.defeat | 0.000% | 0.12% | Rose, 87.84% | 12.73 | 69.8 | 15.76% |
| char.isopod.hit | 0.000% | 0.00% | Rose, 93.12% | 9.86 | 75.8 | 10.98% |
| char.isopod.idle | 0.000% | 0.38% | Rose, 93.35% | 12.77 | 69.6 | 11.06% |
| char.isopod.recover | 0.000% | 0.36% | Rose, 94.99% | 12.19 | 70.3 | 11.31% |
| char.maren.attack | 4.260% | 2.18% | Rose, 93.16% | 46.93 | 58.1 | 14.86% |
| char.maren.defeat | 3.550% | 1.33% | Rose, 94.62% | 45.96 | 57.2 | 14.04% |
| char.maren.hit | 4.280% | 0.00% | Rose, 92.57% | 38.34 | 63.1 | 13.83% |
| char.maren.idle | 3.730% | 2.83% | Rose, 92.57% | 45.31 | 57.6 | 14.98% |
| char.maren.recover | 3.790% | 2.77% | Rose, 92.64% | 44.57 | 58.1 | 15.50% |
| char.squid.attack | 12.620% | 2.38% | Red, 63.70% | 17.01 | 69.7 | 12.00% |
| char.squid.defeat | 17.120% | 1.05% | Red, 79.08% | 18.04 | 68.3 | 21.10% |
| char.squid.hit | 18.440% | 0.00% | Red, 96.64% | 14.41 | 74.6 | 12.08% |
| char.squid.idle | 12.490% | 3.07% | Red, 61.20% | 17.35 | 68.5 | 11.55% |
| char.squid.recover | 13.130% | 2.81% | Red, 67.44% | 16.63 | 69.7 | 9.79% |
| char.whale.rest | 0.000% | 0.47% | Magenta, 83.94% | 12.26 | 52.4 | 8.48% |
| char.whale.sink | 0.000% | 0.46% | Magenta, 81.03% | 12.16 | 51.5 | 10.28% |
| char.whisk.attack | 5.210% | 0.97% | Yellow, 84.69% | 31.27 | 78.0 | 7.75% |
| char.whisk.defeat | 5.560% | 0.60% | Yellow, 82.14% | 33.06 | 78.6 | 10.13% |
| char.whisk.hit | 5.960% | 0.00% | Yellow, 84.85% | 26.34 | 82.7 | 5.91% |
| char.whisk.idle | 5.100% | 1.17% | Yellow, 85.27% | 30.81 | 78.2 | 7.64% |
| char.whisk.recover | 5.400% | 1.08% | Yellow, 85.04% | 30.26 | 78.5 | 7.34% |
| relic.bottle | 0.000% | 0.00% | Cyan, 42.92% | 28.25 | 58.9 | 6.80% |

</details>

### What leads the fights

The flat panels give rose much of its share. In the six full fights it has 42.36% of strong pixels. Removing the top bar and hand leaves 14.11%. Removing the plates, chips and intent as well leaves 9.92%. The animals, reflections, terrain and water together lead violet across those six views. Each depth has its own lead. The last column uses the same twelve bands as the distance table below.

I measured the rendered pixels with `colour_pixels` and `colour` in `measure.py`. I set excluded pixels transparent before sampling. Coordinates here are in page units at height 768. The first mask cuts through y 54 at the top and from y 570 down, including the centre lip from y 561. The second mask also cuts the bounds of the three health plates and chips from y 492 to 553 and the bite from y 119 to 170. The rectangles include a little water at the rounded corners. Both sizes contribute equally to the mean band fractions.

| Fight | Excluded | Red + orange | Near-black | Lead | C* | Nearest yard look | Distance |
|---|---|---:|---:|---|---:|---|---:|
| The Blue | None | 0.795% | 0.70% | Rose, 37.93% | 28.07 | Her Mark (grounds) | 0.5326 |
| The Sparks | None | 0.540% | 5.27% | Violet, 50.09% | 30.35 | Last Train | 0.3926 |
| The Bottom | None | 0.320% | 0.52% | Rose, 65.24% | 19.90 | Only Skating | 0.5538 |
| All six | None | 0.552% | 2.16% | Rose, 42.36% | 26.11 | The King Below (print) | 0.5136 |
| The Blue | Bars and hand | 1.020% | 1.00% | Emerald, 41.25% | 28.05 | Her Mark (grounds) | 0.4878 |
| The Sparks | Bars and hand | 0.650% | 7.79% | Violet, 72.14% | 31.42 | Last Train | 0.4089 |
| The Bottom | Bars and hand | 0.320% | 0.73% | Yellow, 50.97% | 15.87 | Only Skating | 0.5565 |
| All six | Bars and hand | 0.663% | 3.17% | Violet, 35.60% | 25.11 | Last Train | 0.3955 |
| The Blue | All UI | 1.060% | 1.05% | Emerald, 42.94% | 28.17 | Her Mark (grounds) | 0.5242 |
| The Sparks | All UI | 0.665% | 8.11% | Violet, 74.88% | 31.60 | Last Train | 0.4133 |
| The Bottom | All UI | 0.330% | 0.77% | Yellow, 58.54% | 15.47 | Only Skating | 0.5578 |
| All six | All UI | 0.685% | 3.31% | Violet, 37.44% | 25.08 | Last Train | 0.3774 |

<details>
<summary>Both masks at each window size</summary>

| Fight | Excluded | Red + orange | Near-black | Lead | C* | Nearest yard look | Distance |
|---|---|---:|---:|---|---:|---|---:|
| blue-1024x768 | Bars and hand | 0.970% | 1.23% | Emerald, 41.60% | 28.17 | Her Mark (grounds) | 0.4872 |
| blue-2560x1440 | Bars and hand | 1.070% | 0.77% | Emerald, 40.89% | 27.94 | Her Mark (grounds) | 0.4883 |
| sparks-1024x768 | Bars and hand | 0.610% | 6.88% | Violet, 72.40% | 31.46 | Last Train | 0.4074 |
| sparks-2560x1440 | Bars and hand | 0.690% | 8.70% | Violet, 71.88% | 31.38 | Last Train | 0.4105 |
| bottom-1024x768 | Bars and hand | 0.300% | 0.95% | Yellow, 50.06% | 15.82 | Only Skating | 0.5579 |
| bottom-2560x1440 | Bars and hand | 0.340% | 0.52% | Yellow, 51.90% | 15.91 | Only Skating | 0.5550 |
| blue-1024x768 | All UI | 1.020% | 1.29% | Emerald, 43.50% | 28.31 | Her Mark (grounds) | 0.5282 |
| blue-2560x1440 | All UI | 1.100% | 0.80% | Emerald, 42.36% | 28.04 | Her Mark (grounds) | 0.5201 |
| sparks-1024x768 | All UI | 0.630% | 7.19% | Violet, 75.61% | 31.66 | Last Train | 0.4133 |
| sparks-2560x1440 | All UI | 0.700% | 9.03% | Violet, 74.14% | 31.54 | Last Train | 0.4133 |
| bottom-1024x768 | All UI | 0.310% | 1.00% | Yellow, 58.70% | 15.36 | Only Skating | 0.5590 |
| bottom-2560x1440 | All UI | 0.350% | 0.54% | Yellow, 58.37% | 15.59 | Only Skating | 0.5567 |

</details>

### Light and skin

I took the figure masks out of the world to measure the visible ground. I used the left figure alone to measure Maren, including her eyes, cups and outline. The bare ground is the separate empty plate. The visible ground includes the local light around each figure. This compares both rounds at both sizes. Lead, rose and magenta are shares of strong pixels. The last column is the strong fraction of the sample.

| Depth | Sample | Round 1 lead | Round 2 lead | Rose now | Magenta now | Strong now |
|---|---|---|---|---:|---:|---:|
| Sparks | Whole fight | Magenta, 37.63% | Violet, 50.09% | 34.62% | 1.37% | 83.31% |
| Sparks | Bare ground | Magenta, 54.04% | Violet, 91.78% | 0.65% | 0.43% | 89.13% |
| Sparks | Visible ground | Magenta, 62.34% | Violet, 82.64% | 0.75% | 0.52% | 88.98% |
| Sparks | Maren | Rose, 87.36% | Rose, 87.36% | 87.36% | 0.25% | 75.05% |
| Bottom | Whole fight | Rose, 54.98% | Rose, 65.24% | 65.24% | 1.22% | 42.27% |
| Bottom | Bare ground | Magenta, 67.48% | Yellow, 84.34% | 2.46% | 0.61% | 22.81% |
| Bottom | Visible ground | Magenta, 73.29% | Yellow, 81.48% | 3.77% | 0.82% | 17.67% |
| Bottom | Maren | Rose, 88.57% | Rose, 88.59% | 88.59% | 1.54% | 76.55% |

The original pink fog and Maren were in neighbouring bands. Now the visible water of The Sparks has only 0.75% rose among strong pixels. Yellow leads the much quieter Bottom ground. Only 17.67% of that ground has strong colour. Most of it is pale silt. On The Blue the same masks find emerald at 47.52% on the ground and rose at 89.14% on Maren. She keeps the same skin across the three depths. The clothes test in L58 applies here to the skin.

### Distance by hue

I compared the whole ten screens, including the hand, with the T1 contact sheet and table Y in `research/look.md` section 5. The shared convention is a side view with a row of cards below. Here the animals overlap their own fins in depth. Pink reflections, a deep berry rail, the pearl shoulders of the frames and pale curved letters recur across the fights. The five composed yard looks give cyan through violet 60–86% of their strong pixels. Here the four bands together hold 27.66%. Cyan leads the single bright shelf panel. It leads none of the ten screens or six masked fights.

I used the twelve 30-degree bands of `research/look.md` section 2. For table Y, take each screen's fraction of all pixels in each band, take the ten-screen mean and divide by the sum of those twelve means. In order from red through rose, the vector in percent is

```text
red    orange  yellow  lime   green  emerald  cyan   azure  blue   violet  magenta  rose
0.67   0.15    5.18    1.78   5.83   14.21    7.13   0.10   3.04   17.38   0.88     43.64
```

The effective number of hues is 5.59. Distance is half the sum of the absolute differences from the twelve `shares` in T1's `yard-looks.agg.json`. The first column follows table Y. The second normalizes each screen before averaging, as `t1-dist.py` does for individual references. This gives rose 46.41% and gives equal weight to the paler screens. The nearest neighbour changes with this choice.

| Yard look | Table Y mean bands | Mean of individual shares |
|---|---:|---:|
| The King Below, print | **0.5573** | 0.6096 |
| Only Skating, hot-rose | 0.5611 | **0.5574** |
| Last Train, night-line | 0.5805 | 0.6242 |
| Her Mark, B, three backgrounds only | 0.5808 | 0.5727 |
| The King Below, voxel | 0.6044 | 0.6532 |
| Everybody Back In, gloss | 0.7272 | 0.7319 |
| Mothlight | No kept art run | — |

The closest yard look is The King Below in print, at 0.5573. Even the six fight worlds alone at 0.3774 from Last Train exceed the 0.29 comparison in LN2037. The nearest individual deep game with enough colour to compare is R41 at 0.6434. Its cabin and instruments are absent here.

For the look itself I used the rim and luminous points of R4 and R6, the mantle, mouth and web profiles of R8–10 and R13, the layers of silt and suspended particles of R17 and R20–21 and the separate fins and light organs of R33–35. The references include the Periphylla photograph with its bright animal on a coloured ground. Their mean share vector sits 0.4663 from Everybody Back In, its nearest yard look. I kept the shapes and placement of the lights. Copying the paper tones of the plates or the blue fields of the photographs would change the lead.

### Frame time

The benchmark uses the shell's `world` in `packages/shell/src/cinema/scene.tsx` and the live `sparks` style with the outlined meshes. It places Maren, Agnes and the gulper, animates a lunge and hit and reads one pixel to wait for software GL. It discards five warm-up frames and samples thirty. The hand and plates stay still outside that canvas. It excludes React layout and user input.

| Window | Live GL buffer | Mean ms | Median ms | p90 ms |
|---|---|---:|---:|---:|
| 1024 × 768 | 1024 × 518 | 36.51 | 32.05 | 57.20 |
| 2560 × 1440 | 2048 × 863 | 54.22 | 53.95 | 57.30 |

The larger buffer follows the shell's resolution cap. Keep the contact pose present through a displayed frame, especially at the larger size.

## What belongs to one game

I used `docs/yard/pelagic/research/research.md` sections 6 and 9.4 and its closing list, `research/belongs/look.json` and `research/belongs/owned.json`. The names below identify the checks. The game screens contain no source brand, product, person or trade dress.

| Rows | What stays with the named work | How this drawing differs |
|---|---|---|
| look-1, 2, 3, 10, 11, 12 | Subnautica's mask and alien base, Below Zero's ice cockpit, ABZÛ's lone diver, Beyond Blue's lab display, Under The Waves' diver and yellow sub, Narcosis' helmet | The eye is level with an octopus. The gang watches a whale. Small shoals are scale marks in open water. |
| look-4, 5, 6, 7, 8, 13 | DREDGE's trawler and tiled hold, Iron Lung's red cabin and noisy stills, Barotrauma's cutaway and sonar, SOMA's drowned station, In Other Waters' suit map, Diluvion's brass hull and ice | The slope is a wall of rock in section. The trail starts at an animal and passes living signs. The player carries a deck. |
| look-9 | SILT's monochrome ink abyss | Broad coloured skin and changing rims separate the cast from the fog. |
| look-14, 15, 16, 17, 18 | Slay the Spire's painted opponents, intent art and fanned hand, Inscryption's candle table and eyes, Monster Train 2's floors, Wildfrost's town and counters, Cobalt Core's opposing pixel ships | A persistent follower faces the hunter beside Maren. There is one open span of water, a bite token, separate health and status plates and a straight row of arches. |
| look-19, 20, 21, 22, 23 | Eternal's arena, GWENT's wooden rows, Faeria's growing hex field, Mythgard's slots and comic figures, Shadowverse's anime lobby and board | Empty water and the feet of the actors define the table. There are no board tiles. |
| owned-1 to 11 | Magic's names, publisher and digital brands, logos, card back, frame, mana marks, tap and untap marks | `marks.ts` draws every glyph. `table.ts` gives every card a shell profile, pearl count, left cost tab, centred name and paired marks. A shut eye marks rest. |
| owned-12 to 22 | The five-colour wheel, identities, mottos, alliances, sets of colours, land and character types and coined keywords | Three resources come from conditions in the water. Their words, shapes and amounts are visible together. |
| owned-23 to 38 | Its worlds, peoples and heroes, the names, factions, powers, keywords, depths, manta mark, products and divine whale remains of Nauctis, and the Avatar verbs | These are real sea animals. The whale is food and shelter. Its ordinary fall ties the three physical depths together. The proposed trick is Ink Veil. |
| owned-39, 40 | Printed illustrations and card text | The same twelve hand-built profiles make all the art. The preview contains no borrowed text. |

The shared rules are visible through a hand, costs, sources in the deck, durable creatures, attack and health. The descending fork, changing companions and carried objects show a run. The preview leaves the choice between enemy deck and shown intents to play tests. The model builders accept their own named animals. The mark set is a closed list of paths. There is no texture, font, art or model loader for outside work.

## What it costs, and what the route did badly.

The run took **9.189 seconds for 88 renders**, about 104 ms each including masks, PNG encoding, transfer and file writes. This excludes the bundle build, browser launch and live fight benchmark. There were zero image calls. The estimates use the per-picture sidecars, rounded to whole milliseconds before averaging.

I counted `when` on the actual line objects in `yard/games/pelagic/bible/story.ts`, including the lines made by `shown`. An empty text field means the picture alone carries the beat. Counting the word in source would miss the helper calls.

| Act | Scenes | Fights | Silent pictures | Spoken with picture | Total with `when` | Scenes without `when` |
|---|---:|---:|---:|---:|---:|---:|
| The Blue | 25 | 14 | 15 | 22 | 37 | 4 |
| The Sparks | 22 | 12 | 11 | 14 | 25 | 5 |
| The Bottom | 19 | 10 | 11 | 17 | 28 | 0 |
| All | 66 | 36 | 37 | 53 | **90** | 9 |

For a full run of the renderer, allow one frame for each of those 90 beats, one for each of the remaining nine scenes, plus the silent third ending and the loss from synthesis 8.4–8.5. That makes 101. The three intro frames and the pictured lines of the seams are already included. If every scene also needs a separate establishing shot, count all 66 alongside the 90 and the two extra frames, or 158. Family exits can carry the silent farewells with a new placement and background. Distinct events such as freeing Whisk, the eggs and the old reef need their own arrangements and props.

The final pool has yet to replace `yard/games/pelagic/content/index.ts`. This is an estimate at the advisory `content.counts` in `yard/harness/targets.ts`. I allowed 25 enemy types including the rank squid, three bosses including Carmine, six more bodies for Maren, Bosun, Whisk, Hollis, Agnes and the whale, and four for the crab, firefly squid, sea pig and cleaner shrimp. Add two injury variants to those 38 forms. I allowed three distinct source pictures and five separate starter designs in addition to the 100 reward cards. Repeated copies reuse art. The 39 living forms and variants take five poses each. The dead whale takes two.

| Kind | Measured count | Mean ms each | Full allowance | Estimated seconds |
|---|---:|---:|---:|---:|
| Figure pose | 57 | 53.54 | 39 × 5 + 2 = 197 | 10.55 |
| Card | 5 | 110.20 | 108 | 11.90 |
| Relic | 1 | 5.00 | 50–60 | 0.25–0.30 |
| Ground | 3 | 102.00 | 3 | 0.31 |
| Story | 2 | 229.00 | 101 | 23.13 |
| Screen | 10 | 336.00 | 10 | 3.36 |
| Figure mask | 10 | 143.10 | 10 | 1.43 |

**Estimated total is 479–489 renders in 50.93–50.98 seconds.** With a separate establishing shot for every scene it is 536–546 renders in 63.98–64.03 seconds. These are software render costs only. Add 0.268 seconds per additional unique follower for five poses, 0.110 seconds per extra illustration, 0.005 per flat relic and 0.229 per extra story view. A screen with a fresh hand costs more than a cached one. One bottle and two scenes are small samples.

**The work by hand.** Each new fish needs a profile of roughly six to twelve rings, separate fin and tail polygons, a face, markings, pivot placement and five pose checks. A new outline like Agnes needs a separate web and rib paths. Maren has eight hand-drawn curves with nine positions for cups on each. An isopod repeats one hand-built leg and plate seven times. The code places the repeated parts and animates the joints. Time to draw, pose, inspect and correct new silhouettes is additional. The measured times cannot price that labour.

**Limits.** Thin barbels and antennae lose contrast first when reduced. The stills can stroke an entire projection once. Live GL pays for extra surfaces at every frame. The large window slows to about 18 frames per second in this run. At oblique angles a fin is visibly a bevelled plane. The rigs favour a side view. Distant haze and relief share a single canvas and have no independent parallax. The pack's white signal is small at map scale. Final timing against combat cues is open.

## Late notes

| Row | Disposition | Scope |
|---|---|---|
| LN2001 | taken | The game is Pelagic. |
| LN2002 | taken | Three fights descend from daylight to the abyssal plain. |
| LN2003 | taken | Costs, a persistent follower, attack, health and a hand use original forms. T3 decides the rules. |
| LN2004 | not mine | T3 supplies the starter list. |
| LN2005 | taken | The Gang shows plus and minus on each basic source. |
| LN2006 | taken | Balance Mana is visible in the deck view. |
| LN2007 | not mine | T1 supplies the published mathematics. The displayed answer is illustrative. |
| LN2008 | not mine | Reward bias belongs to the pool and tuning. |
| LN2009 | not mine | T7 and the kit own phone play. The preview exposes the frequent controls and counts directly. |
| LN2010 | not mine | The book marks the entry. The kit supplies the wiki. |
| LN2011 | not mine | Keyword definitions and popouts belong to mechanics and the kit. |
| LN2012 | not mine | The optional hosted tutorial is outside the style. |
| LN2013 | not mine | Common enablers are a pool decision. |
| LN2014 | not mine | Cards joining strategies are a pool decision. |
| LN2015 | not mine | The slope shows Unknowns. The event pool and ways belong to story and mechanics. |
| LN2016 | taken | Show the keepsakes themselves. |
| LN2017 | not mine | Marking later entrants is an engine rule. |
| LN2018 | taken | Compared the sheet and all six measured yard looks. Rose leads. |
| LN2019 | not mine | The King Below's Cracks pool, per LN2022. |
| LN2020 | not mine | The King Below's artifact trigger, per LN2022. |
| LN2021 | not mine | The King Below's voxels, per LN2022. |
| LN2022 | taken | The three repairs stay on that game's trunk. |
| LN2023 | not mine | T1's formula and tables govern the future button. |
| LN2024 | not mine | T1 compares the two foe models. |
| LN2025 | taken | Measured against T1's deep art, games and yard screens. |
| LN2026 | taken | Checked the owned list for symbols, card layout, words and art. |
| LN2027 | taken | Three resource drawings, pearl frame, original cast and resting eye. |
| LN2028 | not mine | T3 decides timing, blocks and responses. The preview reserves a combat gap. |
| LN2029 | not mine | T3 and T5 compare enemy models. The bite is a visible intent sample. |
| LN2030 | taken | The Gang shows editable counts and a one-line answer. Computation is T3's. |
| LN2031 | not mine | Tuning sets the nonzero colour weights. |
| LN2032 | not mine | The pack and kit supply terms and touch behaviour. |
| LN2033 | taken | Codex wrote all forms and the renderer in text. Only ignored renders go to disk. |
| LN2034 | taken | Hue shares, distance, red plus orange and darkness measured beside T1. |
| LN2035 | not mine | T7 makes the playable slice. The preview needs no picture files as inputs. |
| LN2036 | not mine | The launching seat selects the model. The installed list names gpt-6.3-astra as strongest and the instruction specifies xhigh. This worker cannot verify the parent invocation. No sign-in. |
| LN2037 | taken | Three.js, both grid extremes, single-slot software Chromium, masks, timings and measurements. The pick owns the move, pose manifest and finals. |
| LN2038 | not mine | The stage and flat projection plan are supplied. T7 connects the art table and implements the fallback. |
| LN2039 | not mine | T4 supplies terms under the correction in LN2046. |
| LN2040 | taken | Treatment source stays in `art/look/draft-codex` for the pick. |
| LN2041 | not mine | Heat has its own mark. Availability is a mechanics question. |
| LN2042 | not mine | T3 resolves deed difficulty, costs, rewards and rule names. |
| LN2043 | not mine | The page illustrates a choice. T3 owns Unknown frequency. |
| LN2044 | taken | Counted 37 silent and 53 spoken picture lines. Coded eight family exits. |
| LN2045 | not mine | T7 revises choice text, touch and line lengths. |
| LN2046 | not mine | T4 and the kit use the terms path. The manifest stays untouched. |
| LN2047 | taken | Rose with crossed rim light, all depths and the requested cast. No crew or craft. |

## Open

1. **Reference checks remain unresolved.** The scene checks fail for missing comparison lines. The picked saturation, accepted busyness, screen and outline readings do not exist yet. The pick and accepted work supply those.
2. **Large fights are expensive in software GL.** Check contact with a full follower row and real input. Watch the thin appendages, Broadbill on the small slope and Maren against the ledge on The Gang.
3. **Only the cinema moves in this study.** The slice still needs the shell colours and frames, the real table, rule text, scrolling slope, injury cues, departures, touch, book, piles and fallback. Only the first slope page and a sample deck are composed here.
4. **The remaining catalog and story staging depend on the pick.** The 90 pictured lines are counted. The two samples cover the opening and first seam. Recalculate production time once the roster, cards, relics and extra followers are known.
