# Pelagic: the style packet, `lime-mat`

Stage T6 (style) of `pelagic`, round 1, 2026-12-19. The kept style is `lime-mat`, the lime mat. It is the research's
direction A (LN2047): "the floor where life feeds, one light from above on a pool of lit ground, deep green beyond it
and never black." The look is code. No flat picture is generated and none is committed (LN2033). Codex wrote the code
(model gpt-6.3-astra at reasoning effort xhigh, LN2036); the style seats wrote the briefs and opened every render
(LN2037).

The code is the game's skin, `yard/games/pelagic/skin/` (LN2040). Section 6 says which part is three-dimensional and
which is flat. The client in `yard/games/pelagic/client/` uses the same models and marks. The measurements in
section 9 describe the original style selection. The client work below dates from T7 round 1.

**The one command.** From `yard/`:

```
node games/pelagic/skin/render.ts
```

It bundles the skin's browser entry with Vite in memory, opens headless Chromium with software GL (the `SOFTWARE`
flags of `yard/loops/picture-diff.ts`) in the machine's browser slot, draws every job, and writes the pictures, the
figure masks and `renders.json` into `art-runs/yard-pelagic/final/lime-mat/`, with the screens and scenes again under
`art-runs/yard-pelagic/style/lime-mat/`. It closes the browser, also on failure. It stops if a fight at
rest shows more words than the target `screen.words-at-rest-fight` in `yard/harness/targets.ts` allows. `--only
<names>` (a trailing `*` matches a prefix), `--out <folder>` and `--work <folder>` are optional. The whole set takes
about 72 s. Two runs give the same bytes. The pictures are never committed; `renders.json` is.

## On one page

- **The look.** Soft, solid three-dimensional animals, smooth-shaded like wet shell, each with a thin edge in its
  place's own dark. They stand on a pool of lit ground under one light from above. Lime is the light: the shafts, the
  pool, the mat on the bones, the living lights. Beyond the pool each depth falls to its own dark, never to black.
- **Three depths, three grounds, three second colours.** The Blue is a pale sand ledge in green sunlit water, the
  sun's pale yellow in its shafts and sand. The Sparks is a narrow canyon with deep violet walls, dark except one
  confined lime pool under a hanging chain of living light. The Bottom is a flat plain of pale lilac silt: far chimneys
  in true sulphur yellow, snow falling, and old whale bones that are a far white ridge with rose tufts until the
  story's turn, and ribs grown over with the lime mat and bone worms from it on.
- **The light and the clothes are different hues (L58).** The light is lime. Nothing a figure wears is lime.
- **A table a Magic player knows.** The gang on the left on the lit pool, the foes on the right. A plate under each
  figure. An attacker carries a claw mark. A block is a line from the blocker to what it blocks, with a shield on it.
  The sources in a row, a used one with its light low. A hand of five. The mana as lit beads in a shell's cup, and End
  turn as a whorled shell roundel, both in the lower right (L61).
- **Few words at rest.** The style's six fights show 21 to 23 words at rest. A card's rules sit behind a press. No turn number.
- **The run is the slope, side-on (B5.27).** A cliff falling from the upper left to the lower right; every stop on a
  ledge or in a crevice, drawn by its kind; Maren at her stop; the way taken a trail of small lights; Broadbill's
  outline at the foot; the whale's dark shape below it.
- **Measured at style selection.** Lime leads every one of the 18 screens. Every screen holds 4.26 hues or more. The cast's red plus
  orange is 0.8%. Near-black on a screen is at most 0.22%. The nearest yard look is Last Train's at 0.55 over all the
  screens, and 0.41 on the nearest single screen (the stage's bar is 0.29, LN2037).

## 1. The look

The deep sea as a lit floor where life feeds. One light falls from above in every place and lands on a pool of ground
where the figures stand. Beyond it the water falls off to the depth's own dark and never to black. The light is lime:
pale shafts in sunlit water, a lime mat on old bones, small living lights. Figures are solid, rounded animals with
smooth skin and a narrow white highlight like wet shell, lit by a clear near-white light from the upper left, a soft
lime bounce from the ground and a pale rim along their backs. A thin outline in the place's own dark runs round each.
They keep their own colours: dusky rose, wine, pearl, slate, steel, cream and lilac. Shapes are big and few and read
by their outline. The ground where figures stand is smooth; texture stays above and below them. Red is one small
flicker on the villain's skin and nothing else.

### Colour by role

The colours of the two tables below are named in `yard/games/pelagic/skin/palette.ts`: `p` for the roles, `outline`
for the line round a figure, `water` for each place. Each module also writes shades of its own, more than 300 in all
and most of them in `places.ts`: a place's rocks and washes, a figure's markings, the run page's cliff.

| Role | Colour | Where |
|---|---|---|
| The light | lime `#b8e05a`, its glow `#cfef8c`, its core `#e8f7b8` | shafts, the pool, living lights |
| The mat | `#9cc83c`, its moss `#6e9a2a` | on the bones, the lit ground's edge |
| The line and the panels | deep green ink `#1b4135` | plates, bars, card frames, the outline in the Blue |
| Health | Maren's pale pink `#e1bacc`, sea glass `#9bdaca` for the hunt, orchid `#e8a8e7` for bosses | bars on the deep green plates |
| The words | pale paper `#f6f8e2` | every label |
| Glow, a colour of mana | leaf lime `#d2f878` | a light in a ring |
| Drift, a colour of mana | pale lilac `#ddd3f1` | round specks of marine snow with short slanting trails |
| Heat, a colour of mana | sulphur `#f1e769` | a small vent with ripples over it |
| Maren | dusky rose `#996b89`, pale pink under | the hero |
| Agnes | wine `#80405b` | a follower |
| Carmine and the pack | pearl `#ede4e9`, red `#cd283c` in Carmine's flickering bands and tiny signals in the opening swarm | the villain |
| The fish | slate and grey-green, cream and lemon, steel | Bosun, Whisk, Broadbill, Hollis |
| The deep's own | plum `#504259`, lilac `#bdb6c6`, a pink-violet lure `#ec8cd9` | the gulper, the isopod, the crab |
| The outline | `#1b4135` in the Blue, `#561873` in the Sparks, `#393f4b` on the Bottom | round every figure |

### Each place

| Depth | Water, top to foot | Ground | Its second colour | Its light |
|---|---|---|---|---|
| The Blue | `#5ea879` to `#215642` | pale sand `#c4c5b0` | the sun's pale yellow | wide shafts from the surface |
| The Sparks | `#4e426d` to `#3e3556` | violet stone `#54395e` | deep violet | one chain of living light over one pool |
| The Bottom | `#8876aa` to `#b9a6d5` | pale lilac silt `#d4cedb` | sulphur yellow | the lit pool and the far chimneys; from the turn on, the bones' mat |

These are the colours a fight paints (`water` in the palette, which is what counts where this table differs). A card's
window on the Bottom has greener water, `#697f78` to `#b9b3c2` (`cardWater`).

**The Bottom's two plates.** The story keeps the old bones for its turn (*Like the Reef*, row 6 of Act 3, story 7.4).
`bg.bottom.plain` is every fight on the Bottom before that row: the bones are a long, low white ridge far off, in lumps
like rock, with rose tufts along its top, and nothing else of them shows. `bg.bottom.ribs` is every fight from that
row on: the far ribs and two near clusters, grown over with the lime mat and bone worms. Carmine's fight and the
ending show the ribs. `bottomPlate(row)` in `places.ts` gives a fight's plate from its row, reading the turn's row from
the bible; `plateKind(key)` reads a backdrop's key.

The Sparks is the dark depth: its screens read a mean L* of 42 to 44, the others 52 to 69. Its darkest ground reads
L* 22.5. The run page and the home deepen toward violet at their foot.

## 2. The cast, by silhouette

Each is one model function, used in every pose, picture and screen: one face, one animal.

| Figure | Role | Silhouette | Colours | Model |
|---|---|---|---|---|
| Maren | the hero, an octopus | a domed mantle behind a head with two raised eye bumps, the pupil a dark bar; eight tapering, curling arms with pale suckers; a small glass bottle held in one arm. Seven arms on the Bottom: one ends short, healed | dusky rose, pale pink underside, darker spots | `cephalopods.ts` `maren` |
| Bosun | follower, a big grouper | stocky deep body, huge underslung jaw, big pectoral fins, rounded tail; a V bitten out of his tail after the Blue | slate grey-green with dark mottling, pale belly | `fish.ts` `reefFish` |
| Whisk | follower, a little goatfish | slim, forked tail, two barbels under the chin | cream with one lemon stripe, yellow fins | `fish.ts` `reefFish` |
| Agnes | follower, a vampire squid | a small soft bell with two ear-like fins; eight arms joined by one web like a cloak, a corner of it bitten away; she pulls the cloak over her head when hit | wine, a paler edge, a large pale eye | `cephalopods.ts` `agnes` |
| Old Hollis | the bystander, a sleeper shark | a heavy round body, a short blunt snout, tiny fins set far back, a clouded pale eye, a low straight mouth, old scars | grey | `fish.ts` `hollis` |
| Carmine | the villain, leader of a hunting squid pack | a long heavy arrow of a body, a large diamond fin at the back, huge ringed eyes, eight short arms and two long arms curled forward in a fight | pearl with red bands that flicker | `cephalopods.ts` `squid` |
| A squid of the pack | the Blue's enemy | the same squid, slimmer and plainer: smaller eyes, short arms only, three rose dots | pearl | `cephalopods.ts` `squid` |
| Broadbill | the Blue's boss, a swordfish | a long steel body, a bill a third of his length, a tall sickle fin, a crescent tail | steel blue, silver belly | `hunters.ts` `broadbill` |
| A gulper | the Sparks' enemy | mostly mouth: a jaw that hinges open into a loose dark pouch, a tiny eye at the tip of the snout, a long thin whip of a tail with a small light at its tip | plum, a pink-violet tail light | `figures.ts` `gulper` |
| Auntie Glim | the Sparks' boss, an anglerfish | a round warty body, a vaulted gape with two combs of long teeth curving inward, a rod over her head with a pale yellow lure | dusky mauve-brown, a lemon-white lure | `hunters.ts` `glim` |
| A giant isopod | the Bottom's enemy | a long oval of overlapping shell plates, legs on the silt, two long antennae, a fan of tail plates | pale lilac-grey | `figures.ts` `isopod` |
| A hairy crab | the Bottom's enemy and a card | a low shield of a shell, long legs, two claws thick with pale bristles | pale lilac and pearl | `figures.ts` `hairyCrab` |
| The whale | scenery | belly up, tail and flippers hanging, mouth shut, pleats uppermost as the whale sinks | slate grey, a pale throat | `sea.ts` `sinking` in the intro, `fish.ts` `whale` on the Bottom |
| Jelly, Thread and the Long One | hunters and kin | trailing tentacles below a dome or a colony of bells | opal and pearl | `blue.ts` `stinger` |
| Lancetfish and Rockfish | hunter and follower | a tall sail over a long narrow jaw, or a spiny back over a stocky body | silver or dusky rose | `blue.ts` `lancet` and `rockfish` |
| Blue Shark and Lantern Shark | hunter and follower | long swept fin on the Blue Shark, small body with two spines and a glowing belly on the Lantern Shark | steel or dark plum | `blue.ts` `shark` |
| Carmine's Biggest | hunter | heavy pack squid with three scars on the mantle and no bands | pearl, dark scars | `cephalopods.ts` `squid` |
| The Long Arms | hunter | bigfin squid with broad ear fins, one great visible eye and ten long filaments hanging from bent elbows | opal | `rivals.ts` `bigfin` |
| Fangtooth | hunter | short deep body, deep jaw, fangs projecting past the other jaw | mottled plum and ivory | `rivals.ts` `fangtooth` |
| Long Legs | hunter | sea spider with eight long jointed legs and a tiny body | pale lilac | `rivals.ts` `spider` |
| Lanternfish and Firefly Squid | followers | a line of lights on the belly or mantle | grey-green or pearl | `shoal.ts` `lantern`, `cephalopods.ts` `squid` |
| Fry, Hatchetfish, Flashlight Fish, Barreleye and Tripod Fish | followers | yolk sac, silver keel and upturned eye, lamp under the eye, clear dome over two green eyes, or three long supporting rays | pale gold, silver, plum, green and rose | `schools.ts` `smallFish` |
| Moray, Grenadier, Slime Eel and Eelpout | followers | open jaws, a rat tail below a tall fin, blind head with barbels, or a heavy round head and paddle fin | mottled olive, slate, pink and dusk | `schools.ts` `eel` |
| Sea Lily, Feather Star, Brittle Star and Basket Star | followers | stalk and crown, feathered wheel, five narrow arms or a tangle of branching arms | cream, pink and opal | `shoal.ts` `star` and `benthos.ts` `basket` |
| Vent Shrimp and Glass Shrimp | followers | tucked segmented tail or flatter tail with glassy highlights and a visible gut | pearl or sea glass | `shoal.ts` `shrimp` |
| Vent Keeper and Squat Lobster | followers | pale vent crab with high pincers or long forward claws over a tucked tail | cream or pink | `benthos.ts` `clawed` |
| Vent Octopus and Pyrosome | followers | pale octopus with trailing arms or tube with a glowing rim | ghostly pearl or sea glass lit from within | `benthos.ts` `ventOctopus` and `pyrosome` |
| Krill, the First Ones There, the Fish from the Net, the Firefly Squid and the Sea Pigs | groups | a swarm of tiny prawns, scavenging crabs, freed fish, little squid or walking sea cucumbers | pearl, lilac, pink and silver | `benthos.ts` `group` |
| The Squid Left Behind | two kit followers | arms droop in the cold, then hang almost straight down on the Bottom | lilac and frosted grey | `cephalopods.ts` `squid` |

`shoal.ts` also holds the worms, snails and sea cucumber. The hungry isopod and Pelican Eel use the isopod
and gulper rigs. `roster.ts` gives each follower kind a separate figure key and reserves the three bosses for
their own fights. A new model goes on the same rig in `poses.ts`.

## 3. The fight

The player looks across a lit pool. The gang stands on the left: Maren and two followers. The foes stand on the right.

- **Plates.** Under each figure, its name and its health on a dark plate; a follower's attack in a roundel at the
  plate's end.
- **Attacking.** A follower that attacks carries a claw mark on its plate. No word.
- **Blocking.** A curved line runs from the blocker to what it blocks, with a shield at its middle. No word.
- **Tapped.** A creature of either side that has struck, eaten or tended leans over with its light low, and its plate
  carries the low-light mark (2026-12-21; "rested", and for followers alone, before). The mark is never a turned card or
  an arrow.
- **Power and toughness.** Every creature of either side has one box on its plate, "2/3", its numbers now; a number that
  is more than the printed one stands on leaf, one that is less on red. Maren and the hunter have a heart and a life
  total, and nothing else is written 2/3 (2026-12-21).
- **Intents.** The style's chips show strike, guard, grow and call. A strike carries the same claw as a follower's
  order to strike. The mark stays the same in the tooltip.
- **Sources.** A row of round tokens by colour over the mana; a used one with its light low.
- **Mana and End turn (L61).** Lit beads in a shell's cup with a big number, and beside it End turn as a whorled shell
  roundel with its two plain words. Both in the lower right.
- **The hand.** Five cards, flat. At rest a card shows its picture, its name, its cost as marks down the left edge, its
  rarity as one, two or three pearls on its crown, and a follower's power and toughness as two marks with no slash. A
  press opens it: its kind (Follower, Trick) and its rules.
- **The top bar.** Health, Catch, the keepsakes shown as the things held and never a count, the depth's name, and the
  way to the Gang page.
- **Words at rest.** 21 to 23 on the six style fights, under the target `screen.words-at-rest-fight`. The render command
  holds this. The word "Heat" is on no fight at rest: Heat is its mark.

**One mark for each thing (LN2088, LN2054).** `skin/marks.ts` supplies the same paths to the client glyphs,
card slots, pictures, intent chips, sources and style screens. Glow is a light in a ring. Drift is four soft,
unequal specks of marine snow falling on a slant, three with short trails. Heat is a vent with ripples over it.
Each sits on a small square of deep ink with rounded corners and keeps its own colour on paper and on ink.
Generic mana is a pale glinting pearl with the amount **beside** it. Omit it at zero. One coloured mark follows
for each pip, in the game's order. A source carries its colours at the foot and has no cost. A follower carries
power by the claw and toughness by a shell. The style's six samples come from the card pool at both tiers.
The practised examples on the sheet show their rules.

Eat is a jaw closing around a speck. Call shows a little kin arriving at a point. Grown shows the smaller
body inside the grown animal's outline. Gang is a fan of three cards. Titles start with capitals.

On the client stage Broadbill raises the bill toward the viewer and folds the tail back. Glim turns the tail
away. Carmine curls both feeding tentacles close. The flat stage projects those same fighting poses.

The three boss fights show Broadbill in the Blue, Auntie Glim in the Sparks with Agnes in Whisk's place, and
Carmine on the Bottom with the whale behind him.

## 4. The run, the Gang page and the home

**The client intro.** First the dead whale turns belly up below the shelf. Then small silhouettes rise toward
the whale below Old Hollis. Finally the gang is surrounded by hundreds of pearl squid with tiny red and white
flashes. Carmine comes close, the only animal with red bands.

**The run (B5.27-run-page).** The slope itself, seen side-on. A cliff falls from the upper left to the lower right.
In the Blue the ledges are green shelf rock. In the Sparks they are violet canyon stone under a hanging chain
of lights. On the Bottom soft silt banks slope past chimneys. The run page is visible when the act starts,
so the old bones stay a low white ridge with rose tufts on this page throughout the act. The ribs first
appear in the fight at the turn.
Every stop sits on a ledge or in a crevice and is drawn by its kind. Maren is at her stop. The way taken is a trail of
small lights. The ways open are lit and the ways shut are dark. The act's boss waits at the foot, Broadbill first. Below it the
whale's dark shape lies below the last ledge, drawn over the page's violet haze in a violet darker than it (and
above near-black), so a glance finds it and says how far is left. It is not a map on parchment.

**The Gang page.** The deck as cards in a row with a count under each. The sources of each colour, each with a minus
and a plus. Balance mana: one button, and its answer in one line beside it ("8 sources: 4 Glow, 2 Drift, 2 Heat, for a
curve of 2"). Maren and a follower stand beside the panel. The counts and controls are stand-ins until the pool
exists.

**The home.** The gang on the ledge at the shelf's edge under the sun's shafts, Old Hollis in the open water, the
whale small and far below, the title in the game's own drawn letters, and two pebbles: Start and Settings.

## 5. The controls (L61)

| Control | Where | Shape |
|---|---|---|
| End turn | lower right, every fight | a whorled shell roundel, its two words on a band across it |
| Mana | lower right, beside End turn | beads in a shell's cup, with the number |
| Sources | over the mana | round tokens by colour |
| A card | the hand, lower middle | press to open its rules; drag or press again to play |
| The Gang | top right | its words in the bar |
| A button | pages | a long pebble with its plain words |

## 6. What is three-dimensional and what is flat

Everything is code. Nothing is a picture file, a texture, a model file or a font file.

| Part | Module | How |
|---|---|---|
| Figures | `sculpt.ts`, `cephalopods.ts`, `fish.ts`, `hunters.ts`, `blue.ts`, `shoal.ts`, `schools.ts`, `benthos.ts`, `rivals.ts`, `figures.ts` | **three.js.** Tubes along curves for arms, tails and bills; ovals and lathes for mantles and bodies; extruded outlines for fins, jaws and plates. Shared lighting for the cast with a simpler shader for live play, using a near-white key, lime bounce, rim, shell highlight, spots, the squid's flicker, a dim for defeat. A hull behind each draws its thin outline |
| Poses | `poses.ts` | **three.js.** Six poses as functions of time over the rig's joints (section 7) |
| Live places | `seabed.ts`, `relief.ts` | **three.js.** Perspective ground and groups of solid forms at different distances, lit and fogged in the depth's colours |
| Style plates | `places.ts` | **three.js and canvas.** Water as a gradient, fog with distance, light shafts, the lit pool, the ground, the far shapes of each depth, marine snow as drifting points |
| Client pictures | `contours.ts`, `profile.ts`, `windows.ts`, `treasures.ts`, `sea.ts` | **SVG.** Side views of the same models, card motifs, keepsakes, the introduction, the slope and flat places |
| Style samples | `pictures.ts` | **three.js.** Small scenes in the fights' places and light; drawn once and reused in the hand |
| Story pictures | `tableaux.ts` | **three.js and SVG.** Each picture is a row of data; one function draws them all |
| Frames, marks, plates, chips, the bank, End turn, the bars | `ui.ts`, `marks.ts` | **SVG** |
| Screens and pages | `screens.ts`, `runpage.ts` | **SVG over three.js**, in the shell's design box |
| Washes and grain | `paint.ts` | **canvas** |
| The join to the shell | `theatre.ts` | the shell's `Cinema`: `makeWorld`, `makeCast`, and from them `Theatre` and `Title` |
| Frame time | `benchmark.ts` | the shell's own `world()` with five moving figures |
| The render | `page.ts`, `render.ts` | the jobs, the masks, the indexes |

**The join to the shell.** `theatre.ts` exports `Theatre` and `Title` for the client, built with the shell's
`makeStage` and `makeTitle` (`yard/packages/shell/src/cinema/`). `makeCast(key)` takes a catalog name (`char.maren`,
`char.carmine`, `hero`, `villain`) and gives a figure with `animate(time, attack, hit)`. `depthOf(backdrop)` picks the
depth from a backdrop's name. A figure's injury follows the depth.

**The live place.** The ground slopes away in perspective under both rows. Beyond it are the ledges, kelp
and columns of the Blue, the violet canyon walls and hanging chain of the Sparks, or the Bottom's chimneys,
old ridge or ribs and the fallen whale. Each layer shares one mesh across its still parts. The camera sees
the nearest rocks pass faster than the far forms as the place drifts. At time zero the view is at rest.
Only the scenery moves with that drift. The shell places the actors and their shadows.

**Without WebGL2 (LN2038).** `client/flat.tsx` draws the same place in SVG. `FlatJoint` runs each model in its
idle pose and projects tubes, ovals, fins, lathes and webs onto the side view. It sorts the parts by depth,
lays the outline under them and draws two steps of shade and a wet highlight. Measure each model before
simplifying its contours. Keep 360 units along its longer axis. Write projected ovals as two arcs and
remove intermediate points within a fraction of one unit of a straight segment. Snap the resulting paths
to whole units. The client caches the profiles. Each drawing defines the shapes once. SVG `use` places
the outline and the painted parts, the members of a school and the repeated squid. Animals in a picture
share a gradient for each combination of back and belly colours.
Each fits the shell's box, centred at the foot, with a foe looking left. An isolated figure uses its home
depth for the outline. A card takes its first colour's depth, or the Blue for generic mana alone.
Named sources show the place with the marks in one corner. Basic sources show the mark large.
A trick shows the animal performing the action, such as Maren disappearing behind ink or a squid
jetting away mantle first.

**Frame time at style selection.** Five moving figures in the shell's multisampled software GL stage took
24 to 47 ms a frame at 1024 by 518 and 48 to 66 ms at 2048 by 863 over three runs.
`benchmark.ts` repeats the same encounter through `world()`. The renderer records `stageMs` on the Sparks fight.

**Frame time in the client (T7).** In a single software GL session, the original style and the client alternated
five times at each size. The machine was shared with another job, so the two worlds are compared run by run. Each run used the same five warm-up frames and 36 measured frames in
`benchmark.ts`, with Maren, Whisk, Bosun, a pack squid and the gulper. Times are milliseconds per frame.

| Buffer | Original style | Client | Original median | Client median |
|---|---|---|---|---|
| 1024 × 518 | 30.71, 28.40, 34.28, 43.29, 43.49 | 23.85, 23.31, 30.98, 34.34, 34.05 | 34.28 | 30.98 |
| 2048 × 863 | 81.46, 84.15, 77.81, 84.08, 89.56 | 56.47, 67.17, 64.07, 70.59, 65.44 | 84.08 | 65.44 |

The Sparks scenery submits 4,154 triangles in six draws. Omit faces that remain out of view
through the entire drift. Draw the distant shaft plane last, with depth testing and no depth writes.
Skip the additive streak, ring and flash on frames when their opacity is zero.

**The drawings' size.** Every flat drawing goes into each page's markup as a URL-encoded `<img>`, and the harness's
page sweep scans that markup card by card, so a drawing's bytes cost on every page that shows it. Whole-unit contours
and shapes defined once keep that cost near nil. Raw bytes of three drawings before and after:

| Drawing | Before | After |
|---|---|---|
| `card/grouper` | 19,797 | 7,333 |
| `pack_squid` | 17,117 | 5,007 |
| `bg.blue.fight` | 91,008 | 16,481 |

## 7. Motion: the pose plan

`yard/games/pelagic/style/poses.json` is the plan the art check reads. Every move is made in code. `painted` there
means a pose that is rendered as a picture by its catalog name; `code` means a move that only runs.

| Move | Timing (beat 0 to 1) | Every figure | Its own move |
|---|---|---|---|
| Idle | a loop in seconds | a slow breath: rises, falls, sways | the squid's skin flickers; the gulper's jaw breathes; the isopod's legs paddle; arms curl; Agnes hovers on her fins |
| Attack | coil 0 to 0.25, **contact at 0.54**, eased back by 1 | coils back, strikes forward and stretches | Maren lunges arms first; Carmine darts, the long arms snapping out; the gulper gapes; Glim's jaw drops and her rod whips; Broadbill slashes his bill; the crab's claw swings |
| Hit | **peak recoil at 0.32**, eased back by 1 | knocked back, squashed, tilted | arms and tail flung back; Agnes's cloak goes over her head |
| Recover | 0 to 1 | what is left of the last attack or hit settles into the idle | |
| Defeat | 0 to 1 | sinks, tilts over and dims | |
| Leave | held at 0.81 | a foe's way out, one a family | a squid jets off backward behind a puff of plum ink; the gulper shuts its pouch and sinks tail first; the isopod curls into a ball; Broadbill wheels and drops away; Glim's lure goes out and she sinks; the crab backs off low |

Rendered as pictures: idle, attack and hit for every figure built, and leave for every foe. Recover and defeat run in
code and have no picture.

**Leave is a required pose (LN2044).** The story counts 37 ways in or out that are a picture with no words. A foe that
loses leaves; it is not struck out. So `leave` is in the plan's `painted` list, and the art check's coverage asks it of
every enemy.

**The story's pictures (LN2044).** 53 more lines carry a picture. Each is a tableau: a row of data in `tableaux.ts`
(the place, who stands where in which pose, the framing, the panel or none) drawn by one function. Six are built:
`intro-1`, `a1-late`, `a1-boss-out`, `a2-call`, `a2-open`, `a3-end`. Each of the rest is a row too, but most show an
animal or a thing that has no model yet. Each of those is a model function to write first,
on the same rig, and only then a row.

## 8. The asked step and one step beyond (L138)

The owner gave Pelagic's look no direction of degree. So no pair of an asked step and one beyond it is built.

## 9. Measured at style selection

`pnpm yard art check <folder> --game pelagic`, with the game's own references
(`docs/yard/pelagic/style/references.json`). The references are the research's 58. The accepted lines are the first
game's, carried until the owner accepts a screen of this game.

| Reading | The kept style | The line |
|---|---|---|
| Red plus orange, the cast's 44 pictures | 0.8% | at most 5.5% (the references) |
| Dominant hue of the cast | rose 8.4%; yellow 3.6%, violet 3.0%, magenta 3.0% | printed; rose is over the advisory margin (5.3%) |
| Near-black, the cast | 2.4% | printed (the references 40.5%) |
| Chroma, the cast | 15.2 | 4.8 to 25.8 (the references) |
| Strong colour, the cast | 19.6% | the floor it sets: 11.3% |
| The busiest plate's figure band | 2.1% (`bg.blue.ledge`), of the four plates | at most 6.6% |
| Consistency | 44 figures, 0 faults | |
| Hues a composed screen holds | 4.26 (the Bottom's fight at 2560 wide) to 5.68 | at least 3.83 |
| A screen's figure band, 1024 wide | 4.7% to 10.8% | at most 12.1% |
| A screen's figure band, 2560 wide | 4.7% to 9.4% | at most 10.7% |
| Strong colour, a screen | 43.4% (the Gang page) to 72.7% (a fight in the Blue) | the floor it sets: 43.4% |
| The colour that leads a screen | lime on all 18, at 31% to 48% of the saturated pixels | |
| The weakest figure's outline | median 33.9, at most 0.4% of an edge under 10 | the line it sets |
| Hues a scene holds | 4.36 to 5.16 | the floor it sets: 4.36 |
| A scene's figure band | 1.1% to 10.8% | at most 22.2% at 1024 wide, 27.8% at 2560 |
| Near-black, a screen | at most 0.22% | |
| Red plus orange, a screen | at most 0.45% | |

**Distance to the yard's looks (LN2034, LN2037).** Half the summed difference of the twelve hue bands' shares, against
each look in the research's table. Over all 18 screens: Last Train 0.55, Only Skating 0.68, the delve print 0.70. The
nearest single screen is Auntie Glim's fight at 0.41 from Last Train. The bar is 0.29.

**The gate.** `pnpm yard check --stage T6 --game pelagic`: `art.hue-spread` pass, `art.public-paths` pass,
`art.vibrancy-and-busyness` pass.

## 10. The tools (P13)

Only the yard's own. No new pipeline, and no image model.

| Step | Tool |
|---|---|
| The look's code | Codex, `codex exec -m gpt-6.3-astra` at effort xhigh, from a written brief (LN2036) |
| The pictures, masks and indexes | `node games/pelagic/skin/render.ts`, from `yard/` |
| The types | `node_modules/.bin/tsc -p games/pelagic/skin --noEmit`, from `yard/` |
| The references' lines | `node tools/art/check/record.ts`, from `yard/` |
| The public paths | `python3 yard/tools/art/paths.py fix <folder>` |
| The checks | `pnpm yard art check <folder> --game pelagic`; `pnpm yard check --stage T6 --game pelagic` |

A new figure, card picture or story picture is code in the skin, written the same way, then rendered by the one
command. `yard/tools/art/codex_image.py` is not used for this game.

## 11. What stands where each picture would have been (LN2033)

| A painted game has | Pelagic has |
|---|---|
| a sprite a pose (`char.<id>.<pose>`) | the figure's model function at the pose's moment; the render writes the same name |
| a place's plate (`bg.<place>.<name>`) | `makePlace(depth, kind)`: gradient, fog, shafts, pool, ground, far shapes |
| a card's picture (`card.<id>`) | a small scene of the same models in the card's depth |
| a relic's picture (`relic.<id>`) | a small model in three-quarter view; its icon is SVG |
| a story panel | a tableau: a row of data |
| a title picture | the shell's `Title` over the Blue's place |

The catalog blocks at the foot are the words a code model is given for each kind. They name no game, artist or work.

## Belongs to one work

From the research's lists (`docs/yard/pelagic/research/belongs/look.json` and `owned.json`). Every render was looked
at against them.

| Row | What belongs to that work | How the look keeps off it |
|---|---|---|
| owned-9, owned-39 | Magic's card frame and where it puts each part; its card art | Pelagic's own rounded frame: the picture on top, the name under it, cost as its own marks down the left edge, rarity as pearls on the crown, power and toughness as two marks with no slash; every picture made here |
| owned-10, owned-11 | the five mana symbols; the tap and untap symbols | three marks of Pelagic's own (a light in a ring, slanting round specks, a vent's ripples); a rested follower shows its light low, never a turned card or an arrow |
| Magic's snow mark | a six-armed snowflake as a kind of mana | Drift shows soft round specks on slanting trails, without a disc or a flake with arms |
| owned-34, owned-35 | a sea set's water column as tiers of feel; its manta-ray symbol | the depths are nature's, named by the story; no manta anywhere |
| owned-38 | a sea set's fallen whale gods | the whale is an animal, dead and sinking; nothing divine |
| look-1 to look-13 | a diver's or helmet's view, alien plants, a cockpit, a trawler's hold, a submarine cutaway and its sonar, a drowned station, a dive suit's contour map, a documentary blue ocean, a monochrome ink abyss, a yellow submersible | no diver, mask, helmet, craft or machine (LN2047); every animal is real; colour throughout; the look is led by lime and never by blue |
| look-14 | Slay the Spire's fight screen: an intent over each foe, a fan of cards, an energy orb in the lower left, a parchment map | the kind's layout is anyone's. Pelagic's own: a gang of three on a lit pool, attackers and blockers, sources in play, a flat hand of five, mana as beads in a shell's cup in the lower right, End turn as a shell; the run is the slope and not a map |
| look-15 to look-23 | a candlelit table; stacked train floors; a snowy town; pixel ships; a painted arena; a wooden board; hexes; a board of slots; an anime lobby | open water over a lit floor; no board and no slots |
| the yard's looks (LN2018) | flat figures side-on on a band; a cool cyan to violet ground; a dark bar over light cards | rounded figures on a lit pool in depth; lime-led grounds; frames edged in the card's own colour; 0.41 or more from each look on every screen |

## The blocks the catalog reads

The look is code, so each block is the words a code model is given. A game whose places are drawn in code writes no
stage line and no picture closing.

### Core block

```
Build everything in code at run time: three.js forms from tubes along curves, ovals, lathes and extruded outlines for animals, places and things; SVG for flat panels, marks and controls; canvas for washes and grain. No image file, texture, model file or font file. Forms are solid, rounded and smooth, with a narrow white highlight like wet shell, two soft steps of shade, a pale rim of light along the back and a thin outline in the place's own dark. Shapes are big and few and read by their outline at a small size. One light falls from above in every place and lands on a pool of ground where the figures stand. The light is lime (#b8e05a), its core pale (#e8f7b8). Beyond the pool the world falls off to the depth's own dark and never to black: every ground and water area keeps CIE L* 22 or more, and near-black lives only in small parts of a silhouette, a pupil or the inside of a jaw. Each depth holds lime first and one more hue of its own: the sun's pale yellow in sunlit green water; deep violet in the canyon of living lights; sulphur yellow and pale lilac on the floor. No screen is led by blue, cyan or azure. Red, orange, brown and tan are the smallest things on screen: only the villain's red flicker.
```

### Figure closing

```
A real animal only, nothing invented and no face made human: no lids, brows, smile or teeth an animal does not have. Its key light is near-white from the upper left, with a soft lime bounce from the ground below. The lime never tints the figure's own colours, and nothing the figure wears is lime. One model function a figure, used in every pose, picture and screen, so it is the same animal in all of them. Poses are functions of time over the model's joints: idle as a slow breathing loop, attack with a contact frame, hit, recover, defeat, and for a foe a way to leave. Every random number is seeded.
```

### Card closing

```
A small three.js scene with the same models, place and light as the fights: one subject, large and centred, on its depth's own ground and water, read at a glance at the size of a card's window. A light is a soft round glow, never a star with points. Snow is soft specks, never a flake with arms.
```

### Object closing

```
One keepsake alone, in three dimensions: a real thing of the sea floor, such as a glass bottle with a lime light caught in it or a shell's spiral, lit like a figure. Its flat icon for the interface is drawn separately in SVG.
```

### Frame line for relics

```
A single small object for a game, about 70% of the canvas height, centred, in three-quarter view.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, whole, with no backdrop, floor, ground line, cast shadow, reflection, glow, bubbles or motion lines.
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
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no signature. Words live only on the flat panels, in system fonts.
```

## Character colours

- **Maren**: A dusky rose-mauve octopus, pale pink on the underside of her arms, with darker spots on her mantle. Her iris is a soft yellow and her pupil a dark horizontal bar. She holds a small clear glass bottle with a lime light in it.
- **Bosun**: A slate grey-green grouper with dark mottling and a pale belly.
- **Whisk**: A cream goatfish with one lemon stripe and yellow fins.
- **Agnes**: A wine-red vampire squid with a paler rose edge to her web and one large pale eye.
- **Old Hollis**: A grey sleeper shark with a clouded pale eye and old pale scars.
- **Carmine**: A pearl-white squid whose red bands flicker along his body; his eyes are huge and ringed.
- **A squid of the pack**: Pearl-white with three small rose dots.
- **Broadbill**: Steel blue above and silver below, his bill a paler steel.
- **A gulper**: Plum, the inside of its pouch darker, the light at its tail's tip pink-violet.
- **Auntie Glim**: Dusky mauve-brown and warty, her teeth cream, her lure lemon-white.
- **A giant isopod**: Pale lilac-grey plates, each a little darker at its edge.
- **A hairy crab**: Pale lilac and pearl, its bristles nearly white.
- **The whale**: Slate grey, paler along the throat.

## Pose words

- **idle**: A slow breath: the body rises, falls and sways; arms curl; the skin's lights flicker.
- **attack**: Coiled back, then struck forward and stretched; the held frame is the contact.
- **hit**: Knocked back, squashed and tilted; arms and tail flung back; the held frame is the peak of the recoil.
- **leave**: The animal's own way out, nearly gone: jetting off behind ink, sinking tail first, curling into a ball.
