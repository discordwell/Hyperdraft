# The pictures still to draw: one line a card

For whoever draws the rest of Mothlight's cards. Checkout with the kit: branch moth/art-opus, `yard/games/mothlight/client/card-art/`.

**Before you draw.** Read the top of `kit.ts` (how a picture is made, what makes one fail), then look at what is there: `~/moth-notes/art-join/final/sheet.png` (large) and `at115.png`, `at190.png` (in the card). Copy the way a picture near yours is built.
- Add each picture under its id to the file of its plan. A shape only your plan needs stays in that file. The kit, `things.ts` (lantern, moth, rope, pines), `skin.ts` and `index.ts` are settled: six people draw at once, so if you think one must change, say so in your report and do without.
- Colours come from `p.c` only (`skin.ts`). A colour you miss is a colour of another plan.
- Look: `node ~/moth-notes/art-join/tools/draw.mjs OUT.png id,id` (a second, no build: large, the windows a card and a phone give it, then all at 100 wide plain, blurred and grey). In the real card: `node ~/moth-notes/art-join/tools/frame.mjs '[{"out":"/tmp/a.png","w":115,"cols":10,"keys":["trim","stump"]}]'` (7 seconds, any width). Both draw from `CHECKOUT=<your checkout>`.
- Four to six at a time on one sheet, beside their neighbours in the plan. Two that could be taken for each other: change the crop or the ground of the one that is easier to change. Whatever takes a second look is drawn again from another side, not mended.
- Then `npx vitest run games/mothlight/client/test/card-art.test.tsx` and `npx tsc --noEmit -p games/mothlight/client`.

**How to read a line.** The thing and what it does; the crop and where the horizon is; the light, and in brackets how bright the ground is: the first thing the eye takes in from a fan of cards. (dark), (mid), (light), (full: the ground itself glows). Rare cards are scenes with scale; common ones a thing at arm's length.

**Taken already**, so not again as the main thing: tilted lit lantern with a spark (Lantern Spark), white fire between dead lanterns (White Flame), splash on a stone arm (Breakwater), headland and moon doubled (Mirror Bay), reef knot (Reef Knot), folded paper boat (Paper Boat), half sun with a wreck (Daybreak), squid (Ink Cloud), spiky ball (Urchin Spines), curling wave with a small boat under it (Long Swell), ship before a giant moon (Dead Calm), diving bird (Kingfisher), cut shell (Echo Chamber), lighthouse with its beam (First Light), curved wake to a sail (Afterglow), hanging cocoon (Cocoon), one great wing with dust (Wing Dust), firefly from the side (Firefly), smoking lamp in grey (Soot), a moth's shadow (Shadow).

**Shared out over the pool**, so that nothing comes too often: a whole moon only in Mirror Bay, Long Swell, Dead Calm, Moonrise and Blood Moon, each of another size and height. A ship or boat only where its line says so. A lantern only in Cover the Lamp, Lightkeeper and Anchor Light. An open flame only in Candle Stub, Marsh Wisp, Pilot Light, Burn Both Ends, Feed the Wick, Burn the Boats, Beach Fire: look at those seven side by side once they are there.

## The Wick (`wick.ts`): lantern gold in a navy night

- **Trim the Wick** `trim`: brass scissors closing from the right on a thick glowing wick; so close that we are inside the lamp, no horizon; everything is lit, the scissors dark against it (full, gold).
- **Candle Stub** `stump`: a short fat stub drowned in its own wax on a saucer, one tiny flame, standing low with two thirds of empty night over it; the flame lights only the wax (dark).
- **Marsh Wisp** `wisp`: a pale blue-white flame with no wick hanging over black water between tall reeds that cut the window from foot to top; its long broken reflection; horizon high, in mist (mid, misty blue; no gold at all).
- **Pilot Light** `pilotlight` (Power): the round window of an iron stove door, bolts round its rim, filling the height; one small steady flame behind the glass, alone in the gold (dark iron, a full gold disc).
- **Cover the Lamp** `cover`: a heavy cloth thrown over a lantern, its folds a wide dark tent; light only under the hem, a flat bright pool on the table; no horizon (dark above, bright along the foot).
- **Strike a Match** `match`: one match held up from the lower right to the upper left, its head just bursting white, the first sparks flung in an arc; close crop, the stick as thick as a mast (dark, a white-gold burst off centre, upper left).
- **Spark Shower** `spark`: a willow of thin gold streaks springing from the bottom middle and drooping to both sides like a firework, white where they start; nothing else (dark blue, fine bright lines: the only picture made of lines).
- **Pour the Oil** `pour`: a tin jug tipped in the upper left corner, a thick ribbon of glowing oil falling in one slow bend to a round pool at the lower right (mid blue, one gold S).
- **Burn Both Ends** `ends`: one candle lying level across the middle, a flame at each end, wax dripping from both; plain ground, no horizon (mid blue; a long pale bar with two lights).
- **Night Watch** `vigil` (rare): a small moth with a lantern sitting on a black headland at the lower left, and over the whole sky the stars drawn out into circles round one point; the night turns, the moth stays (dark, fine pale arcs from edge to edge).
- **Smoulder** `smoulder` (rare): the end of a burnt wick as big as a tree, bent to the right, its tip one deep glowing point, no flame; a slow band of pale smoke climbing from it in a great curl that fills the left (dark, nearly black; the smoke is the light shape).
- **Everburning Lamp** `everlamp` (rare): a wide bowl lamp hung on three chains, seen from below, a crown of flames all round its rim; its light opens the vault above it (full gold above, a dark bowl below, the chains a triangle).

## The Wall (`wall.ts`): cold green water and stone

- **Shellback** `shellback`: a sea turtle straight from above, so close that the shell's plates fill the window, head and one flipper at the right; light ripples over it; no horizon (mid green, a pale rim round every plate).
- **Life Raft** `raft`: logs lashed side by side, seen from the end, a row of five pale rings of wood low in the window; on them a small moth wrapped in a blanket; it rides up a dark swell, horizon tilted (dark, the row of rings light).
- **Turn the Wave** `wave`: a wedge of black rock in the middle and the wave thrown back from it to both sides in two curling horns of white (dark green; a wide white ram's head shape, open above).
- **Cupped Hands** `cupped`: two dark hands from the bottom edge, held together as a bowl, lit from what they hold: a little bright water with one star in it; no horizon (dark, a bright bowl in the middle).
- **Lightkeeper** `keeper`: the old keeper to the chest, round moth's head, drooping feelers, white collar, his lantern held up beside his face; the only portrait in the pack, turned to the right (dark green room, half his face gold).
- **Anchor Light** `anchor` (Power): a big iron anchor on the bed of the bay, leaning, weed on it, a lantern hung in its ring; chain going up out of the window; seen under water (mid green, brighter toward the top, one round light high).
- **Sea Glass** `glass`: one rounded lump of green glass stuck in black wet sand, the light coming through it and lying in front of it as a green patch; close crop, very low (dark sand, the glass full emerald: the brightest green in the pack).
- **Breakers** `breakers`: three white rollers one behind the other straight across the window, seen from the beach, the nearest widest and torn at its foot; horizon at the very top (dark and white stripes, level).
- **Spray** `spray` (Power): eight or nine big single drops flying across the window from lower left to upper right, each with the light caught in it; the wet top edge of a wall in the lower left corner, nothing more (dark teal, round bright drops of different sizes: no splash).
- **Twin Stars** `twins`: two great white stars side by side, close together, over the points of black pines; a green curtain of northern light behind them (mid, green light from the top; the horizon is the treeline, low).
- **Sea Wall** `wall` (rare): the wall itself from the water at its foot, a huge curve of courses that takes the whole left and top, one tiny lit window near its crown, one thin line of foam at the bottom (mid stone, almost no sky: scale does it).

## The Ash (`ash.ts`): rose smoke, paper and embers

- **Kindling** `kindling`: a bundle of split sticks tied with cord, lying across the window from lower left to upper right, the cut ends pale toward us; the topmost stick just catching (mid rose grey, pale ends).
- **Moult** `moult`: the empty skin of a moth clinging to an upright twig, split down the back, thin as paper, the light behind shining through it (light: pale rose smoke, the skin amber).
- **Live Ember** `ember`: one lump of charcoal filling the window, black crust with glowing cracks, brightest at its underside; no ground (dark, a net of coral cracks).
- **Driftwood** `driftwood`: a bleached root like an antler lying on dark sand, branches up to the right, bone white; low rose dusk behind it, horizon at the middle (mid, a pale branching shape).
- **Feed the Wick** `feed`: a strip of paper hanging in from the upper right and curling as the small flame at the lower left takes its end; brown edge between white and black (dark plum, the paper a light band across the corner).
- **Sootfall** `sootfall`: large black flakes coming down over a row of small snow-pale roofs, the roofs half black already; horizon low (light rose sky, black flakes: the only light sky full of black).
- **Tinderbox** `tinder` (Power): a small tin box, lid up, turned a little to the left; inside, a flint, a steel and a rag that glows, so the light comes up out of the box onto the lid (dark, a bright box mouth).
- **Salt Kiln** `kiln`: a round brick kiln like a beehive on a white plain, its low arched mouth full of fire, one straight thin smoke; horizon low (mid rose sky, white ground, one dark dome).
- **Flying Cinders** `cinders`: the wind carries cinders across the window in one long bending stream from the lower right to the upper left, large and slow in front, small behind; dark grass bent the same way along the foot (mid mauve, coral flecks, no thing in the middle).
- **Letters Home** `letters`: a bundle of folded letters tied with a ribbon, standing a little on edge, one corner glowing and curling; no writing on them (dark, cream paper, one coral corner).
- **Ash Moths** `ashmoths`: three moths of grey ash with edges still glowing, rising in a loose turn, the largest nearest and cut by the right edge; flakes falling off their wings (mid smoke mauve; use `moth`, each turned another way).
- **Burn the Boats** `boats` (rare): a wall of fire from edge to edge, and black before it the high prows of three boats drawn up on the beach; the whole sky coral, the water in front too (full, coral: the hottest card in the pack).
- **Beach Fire** `bonfire` (rare): a tall cone of driftwood burning on a wide empty beach, seen from a dune, tiny moths standing round it with long shadows; sparks going up to the stars (dark plum, one steep bright cone at the left third, a round of lit sand).

## The Brine (`brine.ts`): red violet, under the water

- **Salt Spray** `salt`: a crust of big salt cubes grown on an old post, sharp corners, each with one white, one pink and one violet side; close crop, no horizon (dark, a cluster of bright cubes).
- **Fishhook** `barb`: one great steel hook coming down on its line from the top, a red bead on its point; deep water behind, nothing else (mid, pink above to violet below; one clean J).
- **Rust Water** `rust`: the riveted plates of a hull, and red-brown water running down them from a ring bolt in long uneven streaks (mid grey violet, crimson streaks from top to bottom, a row of rivets).
- **Red Buoy** `buoy`: a red bell buoy leaning hard to the left in a violet chop, bell and cage on it, a small lamp on top; the only Brine card above the water, horizon at the middle (mid, pink dusk sky, one red cone).
- **Drift Net** `drift`: a net hanging from a line of cork floats that sags across the top, its mesh wide enough to see through, two small pale fish on the wrong side of it (mid violet, a pale lattice from edge to edge).
- **Prism** `prism`: a wedge of clear glass on wet rock, one white beam coming in low from the left and leaving at the right as four broad bands (dark; pink, violet, coral, white).
- **Razor Shells** `shells`: five long razor shells standing upright in the sand like blades, of different heights, their edges white; low crop (dark wine, bright upright strips).
- **Feeding Frenzy** `shoal` (Power): from below, a turning ring of small dark fish against the bright surface, a hole of light in its middle, one long shape coming through the ring (full pink light, black darts in a circle).
- **Nettle Sting** `sting`: a sea nettle, its bell at the upper left, long thin stings trailing down and right through the whole window (deepest violet, coral bell lit from inside, fine lines).
- **Sea Sparkle** `sparkle`: an oar's blade drawn through black water at night, and where it has been a curl of violet-white sparks (nearly black, one glittering hook shape from left to right).
- **Red Tide** `red` (Power, rare): the whole sea crimson, in long level bands, up to a horizon near the top; two black cliffs at its edges and a small empty boat lying still in the red (full crimson: colour does it).
- **Blood Moon** `shark` (rare): a dark red moon as wide as half the window standing half in the sea, and one black fin crossing in front of it, its wake a thin bright line (mid violet, the disc deep red, not white: hold it beside Dead Calm).

## The Tide (`tide.ts`): moon silver and long swells

- **Dusk Oil** `dusk`: a square glass bottle with a cork on a window sill, the last of the evening shut up in it: blue at its neck, gold at its foot; a plain dark window behind (dark, the bottle full of light).
- **Signal Flare** `flare`: a flare hanging high at the right under its little parachute, a thin bent smoke trail up to it from the lower left, the clouds and the sea lit white below; horizon low (mid, white light from the top right).
- **Ripples** `ripples`: still water from straight above, wide rings going out from one drop left of the middle, the rings cut by the edges; no horizon (light silver blue, thin dark and bright ovals).
- **Mooring Line** `mooring`: an iron bollard on the quay at the left with three turns of thick rope round it, the line running taut out of the window at the upper right; use `rope` (mid, the quay dark, the rope light).
- **Soundings** `soundings`: a lead weight going down on its line from the dark hull at the very top, knots along the line, into water that grows darker; the lead lies a little above the foot of the window (light at the top, black at the foot; one vertical line).
- **Undertow** `under`: a whirlpool seen from the side and a little above, a wide funnel of silver bands turning down into a black eye right of the middle (mid, bands of light round a dark hole).
- **Low Water** `low`: the tall bare legs of a pier standing in a thin shine of water, wet and dark up to the line where the sea used to be, a starfish on one; seen from under the pier, sky between the legs (light, black uprights).
- **Open the Sluice** `sluice`: a wooden gate half raised between two stone posts, and water coming at us under it in one smooth broad sheet; from the front, no horizon (dark frame above, full silver below).
- **Moonrise** `tonight`: only the upper third of a very large apricot moon above the edge of the sea, reeds black in front of it at the left; its road on the water; horizon at two thirds (mid blue, warm: the one Tide card with a warm moon).
- **Comet Tail** `comet`: a comet low over the water at the lower left, its tail opening up and right across the whole sky; the same again, broken, on the sea (dark, one long bright feather on a slant).
- **Groundswell** `groundswell`: the sea itself rising in one huge smooth dome from edge to edge, and a string of round net floats lying over it that shows how high it stands; no foam, no boat, a thin bright sky along the top (mid blue, a line of pale beads bent into an arch).
- **Hush** `hush`: a ship's bell with a cloth tied round its clapper, hanging dead still, filling the window; frost on its shoulder (light, pale silver mist; one dark bell).
- **Spring Tide** `spring` (rare): the sea come up into the street: three narrow houses standing in bright water to their window sills, one window lit, a door ajar, everything doubled; horizon hidden by the houses (light silver water, dark gables).
- **High Water** `highwater` (Power, rare): stone steps coming up out of a brim-full sea toward an open door with light in it, the water lying level with the top step; from the front (dark sides, a bright door and its long reflection in the middle).

## The Wings (`wings.ts`): dawn air and dust

- **Open the Jar** `openjar`: a glass jar lying on its side at the lower left, lid off, and fireflies going out of it in a widening trail to the upper right (mid dawn blue, warm dots, the jar pale).
- **Sea Foam** `foam`: the lace edge of a spent wave on sand, from above, its scallops running on a slant from the lower left to the upper right, bubbles behind it (light: peach sand, white lace, thin blue water).
- **Cast Off** `launch`: a loop of rope in the air, just thrown off the post at the lower left, open like an eyelet against the sky; use `rope` (light, peach sky; one dark ring in the air).
- **Low Flight** `swoop`: a long-winged tern flat over the water, wings from edge to edge, one wing tip drawing a line in the surface; horizon just above it (light, dawn on the water, a thin white bow).
- **Leave the Nest** `nest`: a round nest in a fork at the lower right, half an eggshell in it, and the small bird on its rim, wings just open, leaning out to the left over nothing (mid, sky blue, the nest dark, the bird warm).
- **Slipstream** `stream`: five geese in a wedge from below, the first large at the right, the others smaller behind; long pale bands of air closing after them (light, peach to blue, dark birds).
- **Moth Dance** `dance` (Power): three moths circling one small bright light, their paths drawn behind them as rings of dust; from above (mid violet blue, a wheel of gold dust; use `moth`).
- **Updraft** `updraft`: a tower of cloud from the foot to the top of the window, lit pink from below, and one tiny moth being carried up its side (light, the cloud white and coral, blue on both sides).
- **Moth Swarm** `swarm`: hundreds of small dark moths rising from reeds at the lower right as one bending plume of smoke would, thick below, single ones above (light, pale yellow sky, black specks with wings).
- **Dawn Chorus** `chorus` (Power, rare): a row of small round birds on one bare branch across the window, beaks open, every one with the first sun along its back; the sun itself just out of the window at the right (full, apricot light, dark birds).
- **Every Third Wave** `third` (Power, rare): three crests from the side, small, larger, and the third as high as the window with the rising sun shining through its lip, turquoise and coral (mid; hold it beside Long Swell: that one is silver night, curls the other way and is alone).
