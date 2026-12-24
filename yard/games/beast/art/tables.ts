// Beast's art tables: what `pnpm art:catalog --game beast` paints and `pnpm art:finals --game beast` finishes
// (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The style stage (T6) wrote it for
// the kept style's sample: the hero and host, the villain, the two old things every run meets afraid of him, an enemy
// of each act and one more, Ruth, a bystander, three story pictures, and a few cards and trophies painted ahead of the
// content. The colours of each figure are the style packet's (`docs/yard/beast/style/packet-gloss.md`, "Character
// colours"); a figure's `look` here is its shape alone.
//
// The ids are the story's keys where it gives one (`player`, `villain`, `keeper`, `runner`), and the pool's
// for every enemy of content (`beast_counting` is the story's `boss-1`). The style stage's kennel dog, fence walker and
// Thing from the Bottom keep its ids, their kept pictures under them; Act 3's pool names each (`beast_a3_<key>`) with
// the same words, until the art stage moves the pictures to the pool's ids.
//
// A4 (the acts rough, 2026-12-19) adds every thing and person the three acts' authors put in the pool, as words for
// the 3D redo (`ACTS_THINGS`; LN193), and gives every fight's room its act's ground (`placeOf`).
//
// Every ground is drawn in code (the packet, "Drawn in code"), so no place is painted.
//
// T7 (the slice, 2026-12-11) adds the things the slice's first plays meet that the style stage did not paint: the drain
// hands, a cold open in three, and the thing with a thousand eyes, the worked example's Hard fight (synthesis 9); the
// office guard caged, since the Night Guard is drawn as him; and the intro's second picture. LN28 has each old thing's
// attack painted as its worst, and dreadful, while its idle and hit stay afraid of him: the colour lines said "it is
// frightened" in every pose, the attack's too, so the style stage's attacks came back afraid.
//
// T7 round 10 (2026-12-15) lists what the 3D redo is to paint that the game only draws in code now (LN193: the third
// game's pictures are redone fully 3D outside this run, and this run paints none, LN200), so the art handoff names each
// with its words: the fallen staff on the floor of some rooms (LN203, LN205, LN208; the client's `fallen/<role>`, a
// final `char.fallen_<role>.idle`), and every fight's room a little battle-damaged (LN204), as the place its case stands
// in (`bg/case/<id>`). Until then the client lays the fallen in code and stands each fight on the style's plates.
//
// G1 (the cast, 2026-12-17) moves each enemy's row to the pool's id (`beast_moth`, the content's), as the art stage was
// to: the kept pictures moved with their rows, raw and final (the raw folder first brought level with the finals from
// the pinned build d6710594b, which made them), so the catalog, the handoff, the art checks and the client name one key
// for each thing. It adds the three things the style left as stand-ins (the office chair, the rat swarm, the Hall
// Monitor), the Counting Man's contact frame of the pose plan, the three people's faces, and the briefs of every card
// and trophy of the pool (`subjects/`), all as words for the 3D redo (LN193): this run paints none of them (LN200).

import type { FigureData, GameArt, TableCtx } from "../../../tools/art/catalog.ts";
import { tablesFromData } from "../../../tools/art/catalog.ts";
import type { ArtTables, Picture } from "../../../tools/art/jobs.ts";
import { cardPicture, relicPicture } from "../../../tools/art/jobs.ts";
import { PIECES, sceneOf } from "../content/fights.ts";
import { PREFIX } from "../content/keys.ts";

const LEFT = "three-quarter view facing screen-left";

/**
 * His camera (story 5.4): the Site's own, off the bracket in the corner of his cell. One object in every picture it is
 * in, so its words are one constant.
 */
const CAMERA = "a small plain cream-white security camera of the bullet kind, with a round slate-blue lens and its short steel wall bracket broken off at the end and still on it";

/** What goes in a cage: the cage is painted with the figure, so a caged figure is one picture (the packet, "The cage"). */
const CAGED = (how: string, fits = "inside a small square cage that fits closely round it"): string =>
  `caught: ${how}, ${fits}. The cage is a flat steel base, a flat steel top and four thick upright bars of pale silver-grey steel across its front, with wide gaps between the bars so the figure shows whole between them, and one thick ink line round every bar and round the base. A hot magenta pink paper tag (a cool bluish pink, never red, never coral) hangs on a string from the top of the cage. The cage is part of this picture and is drawn whole; ${LEFT}`;

/**
 * A fallen person of the Site (LN203, LN205, LN208): lying on the floor where they fell, out cold in the comic way and
 * nothing of a wound or of blood (packet "Caged, not killed": nothing in the style shows a death). Their viewer status is
 * the page's tooltip, never the picture's.
 */
const FALLEN_POSE = "lying on the floor on the back, seen from the side, the head toward screen-left, one arm flung out over the head and the other at the side, the eyes shut, out cold, nothing of a wound or of blood; the figure alone with nothing drawn under it";

/**
 * Each fight's room, empty of its things (the figures are their own pictures), as its piece's scene opens it (the
 * bible's `a1-*` scenes): by the piece's key (content/fights.ts `PIECES`).
 */
const ROOM: Readonly<Record<string, string>> = {
  moths: "a long block of cells, its strip lights the only lights on",
  guards: "a long block of cells at the corner where it turns",
  drain: "a cell with a round steel drain in its floor",
  tenant: "a tidy cell with a bunk, a chair and a newspaper folded on it",
  coat_rack: "a long block of cells with a row of coat hooks along one wall",
  laundry: "the laundry: a row of big steel dryers with round glass doors",
  drains: "a long block of cells with drain grates along the foot of the wall",
  chairs: "a long block of cells with an office's swivel chairs left in it",
  barricade: "the boiler room: a big boiler, pipes along the walls and a door barricaded with mattresses",
  prizes: "a cupboard of shelves of things nobody wanted: odd shoes, keys and a cup for second place",
  showers: "the staff block's showers: a tiled wall of shower heads, all running",
  fire_door: "a room of four blank walls with a brand-new fire door standing open in one of them",
  padded: "an empty padded cell with quilted cream walls",
  crates: "the deep store: stacks of wooden crates up to the ceiling",
  mirror: "the end of a block of cells with a tall mirror on the wall",
  wish: "a cell lined with gold leaf",
  lockers: "the night shift's row of tall steel lockers, every one hanging open but the one on the end",
  third_chair: "a long block of cells with one office swivel chair left in it",
  eyes: "the isolation room: bare white walls and a heavy steel door",
  monitor: "a long block of cells, every door along it shut",
  pair: "two cells side by side, both doors open",
  gym: "the gym: wall bars, a vaulting horse and a mat",
  years: "a cell at the back of the old wing, older than the rest, its paint gone",
  cell_nine: "Cell Nine: its walls covered in tally marks in rows",
  boss: "the far end of the block, a blank wall at its end",
};

/** The Deep Cells' paint (packet section 6), every room's ground. */
const CELLS_PAINT = "a cream frieze, pale green gloss paint, a pool-tile cyan dado, slate-blue steel cell doors and a blue-grey concrete floor, under white strip lights";

/**
 * LN204 (the owner, 2026-12-13): the Site looks a little battle-damaged, as a place the loose things have fought their way
 * through. A little: the room still reads, bright and washable, and nothing in it is blood or a body (the fallen are
 * figures of their own).
 */
const DAMAGE = "The room is a little battle-damaged, as a place loose monsters have fought their way through: a door hanging off one hinge, long claw scratches through the paint, one strip light dangling by its wires, a dented filing cabinet on its side, papers and a dropped clipboard on the floor, a scorch mark by a burst fuse box. Nothing of blood, of a body or of a wound";

/**
 * The later acts' grounds (A4, the integrator, 2026-12-19; story 7.2, 7.3), in the words this file's pictures of them
 * already use: the Offices of the filing room and the shelters, the Yard of Act 3's opening. A room is named by its
 * scene's title (bible/story.ts), each a little battle-damaged as Act 1's are (LN204).
 */
const OFFICES_PAINT = "cream walls, a grey-blue carpet, sage-green filing cabinets and slate-blue steel doors, under flat, shadowless white strip lights";
const YARD_PAINT = "wet concrete, chain-link fence and a gate striped in pale lemon yellow and slate blue, under white floodlights at night in the rain, a deep night-blue sky";
const YARD_DAMAGE = "The yard is a little battle-damaged, as a place loose monsters have fought their way through: a fence panel bent in, a floodlight hanging off its pole by its wires, long claw scratches on a steel door, papers and a dropped clipboard on the wet concrete. Nothing of blood, of a body or of a wound";

/** A fight's room for the 3D redo, in its act's ground. */
function placeOf(p: (typeof PIECES)[number]): { readonly act: number; readonly scene: string } {
  if (p.act === 1) return { act: 1, scene: `${ROOM[p.key] ?? "a long block of cells"}, in the Deep Cells' paint: ${CELLS_PAINT}. ${DAMAGE}` };
  const title = sceneOf(p.scene).title;
  return p.act === 2 ? { act: 2, scene: `${title}, a room of the Site's offices: ${OFFICES_PAINT}. ${DAMAGE}` } : { act: 3, scene: `${title}, a part of the Site's yard: ${YARD_PAINT}. ${YARD_DAMAGE}` };
}

/** The Thing from the Bottom (story 5.5), the story's `runner`: the style's figure, and Act 3's thing of the road. */
const RUNNER_FIGURE: FigureData = {
  name: "The Thing from the Bottom",
  kind: "the Thing from the Bottom, the biggest and oldest thing in the site, a high bent back with hide hung over it",
  noun: "thing",
  // The coordinator, 2026-12-23: a high bent back, a big dark gap under it, and three or four uneven eyes in that dark.
  // It was a low heap with more than a dozen eyes, which the Thousand Eyes owns.
  look: "Something very big and very old, bent double: a high arched back with the bumps of a backbone showing through, and thick loose pale grey-green hide hung over it in long heavy folds that reach the floor on both sides, like a tarpaulin over a hoop. Between the folds the front is open, a tall arched gap, and under the back it is dark; in that dark there are four dull eyes of different sizes, none level with another, with heavy lids. No head, no neck, no jaws, no teeth, no claws and no tail. It is read by its silhouette: a high bent back, hide to the floor on both sides, a big gap under the middle",
  from: "idle",
  wide: true,
  act: 2,
  height: 0.74,
  poses: {
    idle: "standing quite still, its hide hanging straight, the gap turned to screen-left and all four eyes in it fixed on whoever is there; facing screen-left",
    attack: "one whole side of its hide lifted off the floor and high over whoever is there, about to come down like a wall, the dark under it wide open and its eyes wide in it; leaning far over toward screen-left",
    hit: "sunk down toward screen-right as if struck, its back sagging in the middle, the folds crumpled on the floor, its eyes squeezed shut; still facing screen-left",
    defeat: CAGED("its hide hanging out between the bars to the floor on every side, its eyes open in the dark under its back and all turned one way", "bent lower than ever in a square cage far too small for it"),
  },
};
const KENNEL_DOG: FigureData = {
  name: "Kennel Dog",
  kind: "a kennel dog of the site, a tracking dog that stands like a man",
  noun: "dog",
  look: "A lean tracking dog standing up on its back legs like a man, a little taller than a man. A short smooth coat; long thin legs; a long narrow head with a long grin that shows far too many small, even teeth in two rows; two small dull eyes that stay on whoever looks; one ear up and one flopped; a collar with a plain round tag. Its front paws hang in front of its chest",
  from: "idle",
  act: 3,
  height: 0.85,
  poses: {
    idle: `standing up on its back legs, front paws held up, grinning; ${LEFT}`,
    attack: `lunging forward toward screen-left on its back legs, jaws wide open, front paws reaching; ${LEFT}`,
    hit: "recoiling backward toward screen-right, ears flat back, its small dull eyes still on him; still facing screen-left",
  },
};

const FENCE_WALKER: FigureData = {
  name: "Fence Walker",
  kind: "a fence walker, a stilt-legged creature that walks along the top wire of chain-link fences",
  noun: "creature",
  look: "Four very long, thin, many-jointed legs like a wading bird's; a small hunched round body like a folded umbrella, draped with a torn length of chain-link mesh; a long thin neck that ends in a round, flat face-plate with two small eye dots and no mouth. It is read by its silhouette: four stilts, a small hunched body, a round flat face on a long neck",
  from: "idle",
  wide: true,
  act: 3,
  height: 1.05,
  poses: {
    idle: `standing tall on its four stilts, its face-plate turned toward screen-left on its long neck; ${LEFT}`,
    attack: `one long stilt leg stabbing forward and down toward screen-left, its neck stretched out, its body tipped forward; ${LEFT}`,
    hit: "staggering back toward screen-right, two stilts lifted off the ground, its neck whipped back, the mesh flying; still facing screen-left",
  },
};

/**
 * One of the acts' own things (A4, the acts rough, 2026-12-19): its name, what it is, its shape, its height as a share
 * of the hero's idle, and how it sits in its cage. Its idle, attack and hit are the pose rule's (the move it makes,
 * named) unless given; an old thing afraid of him (LN19) is given an idle that says so, and its attack stays the rule's,
 * its worst (LN28). A boss is given its contact frame.
 */
type ActThing = {
  readonly name: string;
  readonly kind: string;
  readonly noun: string;
  readonly look: string;
  readonly act: 1 | 2 | 3;
  readonly height: number;
  readonly caged: string;
  readonly fits?: string;
  readonly wide?: true;
  readonly idle?: string;
  readonly contact?: string;
};
const actThing = (t: ActThing): FigureData => ({
  name: t.name,
  kind: t.kind,
  noun: t.noun,
  look: t.look,
  from: "idle",
  act: t.act,
  height: t.height,
  ...(t.wide === true ? { wide: true } : {}),
  poses: { ...(t.idle === undefined ? {} : { idle: t.idle }), defeat: CAGED(t.caged, t.fits), ...(t.contact === undefined ? {} : { contact: t.contact }) },
});
const TALL_CAGE = "inside a tall square cage that fits closely round it";

/**
 * Every thing the three acts' authors added past the probe's eight (content/act{1,2,3}/things.ts), by its content id,
 * each as its act's story tells it (bible/story.ts 7.1 to 7.3). They are words for the 3D redo alone (LN193: this run
 * paints no new flat picture, LN200), so every pose of each is in `REDO_ONLY` and the client stands each in. Act 3's
 * kennel dog, fence walker and Thing from the Bottom take the style's figures' words; their kept pictures are under the
 * style's ids (`kennel_dog`, `fence_walker`, `runner`) until the art stage moves them, as G1 moved the pool's.
 */
const ACTS_THINGS: Readonly<Record<string, FigureData>> = {
  // Act 1 (story 7.1).
  beast_third_chair: actThing({
    name: "The Third Chair", act: 1, height: 0.7, noun: "chair",
    kind: "an office swivel chair of the site that has come alive, the biggest of three, its padding set in the shape of somebody who sat in it",
    // The coordinator, 2026-12-23: the Office Chair's own foot, and somebody's shape left in the padding, with nobody there.
    look: "An office swivel chair on the same foot as the others, five spoked legs on small round castors and one gas-lift column, but its green padded leather has set in the shape of somebody sitting in it: a head over the back, shoulders, forearms along the two rests, two knees over the edge of the seat. There is nobody there; it is all one upholstery, with pale piped seams, two rows of buttons down the front, and where a face would be one button drawn in deep with creases running to it. It is read by its silhouette: a seated person with no feet, on a star of five castored legs",
    caged: "standing quite still on its castors close behind the bars, square to whoever looks",
  }),
  beast_shoes: actThing({
    name: "Left Shoes", act: 1, height: 0.28, noun: "shoes", wide: true,
    kind: "a heap of left shoes of every kind, with nobody in them, which leap by themselves",
    look: "A loose heap of about a dozen odd left shoes, every one different: a brogue, a slipper, a trainer, a wellington boot, a high-heeled shoe, a sandal, set down evenly with every toe the same way, as if people stood in them. There is no one in them and no face anywhere. It is read by its silhouette: a low bunch of odd shoes, the boot standing over the rest",
    caged: "a heap of odd left shoes packed into the cage, quite still, every toe to the bars",
  }),
  beast_tapper: actThing({
    name: "The Thing in the Wall", act: 1, height: 0.7, noun: "thing",
    kind: "a thing that lives inside the wall of an empty cell and taps on it, very softly, and wants the padded cell",
    look: "Something behind the plaster of a cell wall, shown only by what it does to it: a standing slab of pale green painted plaster, cut out of the wall, with a cluster of knuckle-shaped bumps pushing out of its face and thin cracks running from them, as if something on the far side were knocking. No face, no body and no hand is seen. It is read by its silhouette: a slab of wall with knuckle bumps and cracks",
    caged: "its slab of cracked plaster stood upright in the cage, one soft knuckle bump tapping on a bar",
  }),
  beast_gold: actThing({
    name: "The Thing in Gold", act: 1, height: 0.45, noun: "thing",
    kind: "the thing in gold, a very old wish-granting thing that has to grant whoever asks one wish",
    look: "A small, hunched, very old thing, about the size of a child, covered all over in thin gold leaf that is flaking off in places, that has been poured over it and set in runs round its chin. Its round head has no face, only two shallow places where eyes were, filled with gold, and its own thin green-black hands lie flat over them. It is read by its silhouette: a small hunched gilded figure with a round head and its hands over it",
    idle: `standing quite still with both long hands flat over the front of its head, turned toward screen-left; ${LEFT}`,
    caged: "standing quite still close behind the bars with its hands over the front of its head",
  }),
  beast_twin: actThing({
    name: "The Same Thing", act: 1, height: 0.95, noun: "thing",
    kind: "one thing that stands in two doorways at once, so two of it are always seen",
    look: "A long black hole in the light of an open cell door. It has slipped one foot over the sill and hooked four fingers over the top of the steel frame. The light shines through a keyhole in its face and a little one in the palm of its dangling hand. Two bars of light above the door, the very same two above the door next to it",
    idle: `craning out to one side, tipping its head at exactly the same instant as the thing next door, ${LEFT}`,
    contact: `stepping out and turning its head like a key as the long fingers of its near hand spread wide, ${LEFT}`,
    caged: "drawn back into its doorway in the cage, with its keyhole turned to the bars",
    fits: TALL_CAGE,
  }),
  beast_old_wing: actThing({
    name: "The Thing in the Old Wing", act: 1, height: 0.95, noun: "thing",
    kind: "the thing in the old wing, older than the site, kept in a cell with no count of its days",
    look: "Bent over like a weeping tree, its grey bark cracked like old paint. A small round head hangs under the crook of its back with two dark eyes and no other face. Seven long grey arms trail to the floor, the fingers branching like roots. Fresh leaves and red mushrooms grow out of the cracks",
    idle: `blinking slowly as the long hands stir one after another, close to the floor, ${LEFT}`,
    contact: `raising its head and reaching out with three hands at once, the others hanging down like the branches of a willow, ${LEFT}`,
    caged: "curled into the back of the cage with all seven arms wrapped round itself, its eyes on the bars",
    fits: TALL_CAGE,
  }),
  // A4 r3 (the integrator, 2026-12-21; LN710): Act 1's new foes, an id and their shape in words, each stood in by the
  // fallback figure until the Mac builds its own from this list (LN706, LN708 at G1). LN709: SCP-173 is a figure of our
  // own and not the sculpture of the old photograph; the Grey Man is There Is No Antimemetics Division's, credited.
  beast_grey: actThing({
    name: "The Grey Man", act: 1, height: 1, noun: "man",
    kind: "the Grey Man, a man nobody can keep in mind, who walks where he likes while everyone forgets he was there",
    look: "A tall, lean man in a beautifully cut mid-grey suit with a fine pale stripe, broad peaked lapels and one button, a pale grey shirt, a dark grey tie and a white pocket square, grey hands and short dark grey hair, standing at ease with his weight on one hip and one hand in his trouser pocket. He is a long-exposure photograph: the suit held still for it and is perfectly sharp, and the face did not, so it is dragged sideways past the edge of his head into long, pale, faintly glowing streaks, two dark eyes and a polite smile drawn out along them. Behind him stand two see-through copies of him in mid-stroll, a step and two steps back, each fainter than the last and its smiling face clearer. It is read by its silhouette: a man in a sharp suit, one elbow out, whose head streams away to one side",
    idle: `at ease, one hand in his pocket, one toe tapping, his face sliding away to screen-right while his copies stroll up behind him; every few seconds it almost comes clear, and at that moment he is simply a step to the side; ${LEFT}`,
    caged: "standing at ease in the cage with his hands in his pockets, his dragged face turned to the wall, sulking",
    fits: TALL_CAGE,
    contact: `the instant his blow lands: one long arm out of its pocket and the hand laid flat, palm out, on whoever is there, the other hand gone into its own pocket, his face streaming back from it, his copies behind him still reaching; ${LEFT}`,
  }),
  beast_scp_173: actThing({
    name: "SCP-173", act: 1, height: 0.72, noun: "statue",
    kind: "SCP-173, a statue that moves only while nobody is looking at it",
    look: "A squat concrete statue with a heavy, crooked head. Bent rusty rebar breaks through its chipped crown, elbows and knees. The formwork left seams and pits. Two rough green rings and a rust-red slash drip down its flat face. Its fingers curl into hooks and reddish brown grime cakes its feet.",
    idle: `stock still, facing us, a puff of dust at its feet the only sign that it has taken a step, body turned toward screen-left`,
    contact: `suddenly right up close with one hand above the other at neck height, its painted face still staring straight at us, body turned toward screen-left`,
    caged: "standing stiff and still in the cage, its daubed face turned to the bars, a little concrete dust on the cage's floor",
  }),
  beast_scp_096: actThing({
    name: "SCP-096", act: 1, height: 0.92, noun: "thing",
    kind: "SCP-096, a tall, thin, pale thing that must not have its face seen, and sobs",
    look: "A chalk-pale, hairless figure with a high hunched back, ribs showing and thin arms long enough to reach its shins. Its hands cover its whole face. Behind the fingers are milk-white eyes in deep shadows and a mouth full of little teeth.",
    idle: `bent over, shoulders shaking with sobs, peeking through the long fingers of one hand, ${LEFT}`,
    contact: `tearing its hands away and throwing its arms wide, its jaw dropped impossibly far down its chest in a scream, ${LEFT}`,
    caged: "folded up tight in the cage with its long arms round its knees and its hands still over its face",
    fits: TALL_CAGE,
  }),
  beast_scp_1048: actThing({
    name: "SCP-1048", act: 1, height: 0.5, noun: "bear",
    kind: "SCP-1048, a small teddy bear that builds other bears",
    look: "A worn honey-brown teddy with a patched forehead, a mended ear and one loose button eye. A strap crosses its stitched tummy to a teal bag spilling scraps and stuffing. A huge silver needle trails a loop of red thread from one paw. The other holds a tiny green bear head.",
    idle: `sewing the little bear’s ear, smiling and holding it up to admire it, ${LEFT}`,
    contact: `lunging with the needle levelled like a lance, the sweet stitched smile suddenly a grin full of sharp teeth, ${LEFT}`,
    caged: "sitting in the cage with its legs stuck out and its arms folded, its needle laid across its lap, sulking",
  }),
  beast_bear: actThing({
    name: "Little Bear", act: 1, height: 0.34, noun: "bear",
    kind: "a little bear SCP-1048 built, small, soft and not quite right",
    look: "A tiny lopsided cub with a wide head pieced from mint and pink scraps, a crooked stitched smile, mismatched button eyes and stuffing bursting through the top seam. One paw is yellow. Its other arm ends in a striped tin can with a pull tab.",
    idle: `hopping from foot to foot in a hurry to join in, one ear flopping and the lid rattling, ${LEFT}`,
    contact: `leaping into a punch with the tin can, its lid flying open, ${LEFT}`,
    caged: "flopped on its back in the cage with its arms out, a button eye hanging by a thread, sulking",
  }),
  beast_scp_939: actThing({
    name: "SCP-939", act: 1, height: 0.86, noun: "thing",
    kind: "SCP-939, a long, low hunter with no eyes, which goes by sound",
    look: "A long, low, hairless beast on four strong legs, longer than the Beast is tall, its pale hide drawn tight over the ribs. Its head is one long flat snout with nothing at all where the eyes should be, and a jaw as long, crowded with more thin teeth than it can shut on. Its two ears are as large as its body, dark red inside with ribs across. Each foot has three hooked claws.",
    idle: `low on its feet with its head down, one ear turned to where the sound is and the other not, ${LEFT}`,
    contact: `the instant it lands on him out of its leap: stretched right out in the air, its ears laid back and its jaw shutting, ${LEFT}`,
    caged: "lying along the whole of the cage's floor with its snout out between the bars and both ears out over the top, still listening",
  }),
  beast_scp_2006: actThing({
    name: "SCP-2006", act: 1, height: 1.25, noun: "thing",
    kind: "SCP-2006, a huge horned monster under a bed sheet that is too small for it",
    look: "A huge monster on two thick furry legs under one plain old bed sheet, washed grey, that ends above its knees. Two round holes are cut in the sheet, not the same size and not at the same height, and through them look two round, hopeful eyes. Its two horns push the sheet up into two points, long pale claws stand out where its hands are, and a heavy dark tail lies behind it.",
    idle: `both arms up like a child that plays a ghost, waiting to see whether that was scary, ${LEFT}`,
    contact: `throwing itself forward with both arms out and the claws spread, the sheet slipped back off its head and the jaw of its real head wide open, ${LEFT}`,
    caged: "sitting in the cage with its knees at its chin and the sheet pulled tight round it, only its eyes, the points of its horns and its toes to be seen",
  }),
  // Act 2 (story 7.2).
  beast_a2_security: actThing({
    name: "Office Security", act: 2, height: 0.72, noun: "guard",
    kind: "a guard of the site's office security, a man",
    look: "A stocky man in a short uniform jacket with plain shoulder flashes, a peaked cap and heavy boots. A net gun on a strap across his chest, a long pair of bolt cutters hanging from his belt, and a stern frown. It is read by its silhouette: a guard in a peaked cap with a fat net gun",
    caged: "sitting on the cage's floor with his peaked cap pulled down, the net gun across his knees, his arms folded, sulking",
  }),
  beast_a2_clerk: actThing({
    name: "Clerk", act: 2, height: 0.6, noun: "clerk",
    kind: "a clerk of the site's offices, a man who hides in filing cabinets and under desks",
    look: "A small, thin, nervous man in a grey cardigan, a shirt and tie, round glasses and neat flat hair, holding a heavy office stapler in one hand and a sheaf of papers in the other. It is read by its silhouette: a small hunched clerk with a stapler",
    caged: "sitting on the cage's floor filing his papers into a neat pile on his knees, his glasses pushed up, sulking",
  }),
  beast_a2_typewriter: actThing({
    name: "Typewriter", act: 2, height: 0.35, noun: "typewriter", wide: true,
    kind: "an old office typewriter that types all by itself",
    look: "An old, heavy, square office typewriter with round keys on stalks, a long carriage on top with a sheet of paper rolled into it, and a silver carriage-return lever sticking out at one end. It has no face; its keys clatter up on their own. It is read by its silhouette: a square typewriter with a sheet of paper standing up out of it",
    caged: "sitting on the cage's floor with its paper drooping out of its carriage and one key stuck up",
  }),
  beast_a2_lab_rat: actThing({
    name: "Lab Rat", act: 2, height: 0.3, noun: "rat", wide: true,
    kind: "a laboratory rat of the site, grown the size of a cat",
    look: "A plump white laboratory rat the size of a cat, with pink ears, a pink tail as long as its body, bright small eyes, long whiskers and a numbered tag clipped to one ear. It is read by its silhouette: a fat rat with a long tail and a tag in its ear",
    caged: "sitting up on its haunches in the cage, its long tail curled round it, its small eyes on whoever looks",
  }),
  beast_a2_specimen: actThing({
    name: "Lab Specimen", act: 2, height: 0.3, noun: "specimen",
    kind: "one of Lab Four's small things, a small soft creature of the site",
    look: "A pale, wet, upright bulb the size of a cat, its skin whole and tight, hung over four thin legs with a joint too many. It has no eyes and no face: one long seam runs down its front, shut. A paper label is tied round one leg on a string. It is read by its silhouette: a pale bulb on thin legs",
    idle: `standing quite still, its seam shut and turned toward screen-left, ${LEFT}`,
    caged: "standing quite still close behind the bars, its seam shut and turned to whoever looks",
  }),
  beast_a2_masked: actThing({
    name: "Masked Man", act: 2, height: 0.82, noun: "man",
    // The coordinator, 2026-12-23: tall and narrow; he was a squat man in a baggy suit, on the guards' outline.
    kind: "a man of the site's burn team in a long fire coat and a gas mask",
    look: "A tall, narrow man in a long soot-grey fire coat buttoned to the chin that hangs to the floor, black rubber gloves and the toes of his boots under its hem. His whole head is inside a smooth pale rubber mask with two round dark glasses, nothing to be seen in them, and a ribbed hose runs from its mouth down to a green can at his belt. A steel gas bottle on his back stands higher than his head. He holds a cutting lance as long as he is tall straight down at his side, a little blue flame at its tip, and a crowbar in his other hand. It is read by its silhouette: a narrow coat to the floor, a bottle over a smooth head, a hose, a lance",
    caged: "standing straight behind the bars in his long coat, the lance out and held upright, his masked face turned to whoever looks",
  }),
  beast_a2_head: actThing({
    name: "Head of the Table", act: 2, height: 0.8, noun: "thing",
    kind: "the thing at the head of a meeting table, which says the meeting is not over",
    look: "A wide, heavy thing in a suit jacket and a tie too small for it, with a broad grey slab where its head should be and no face: one seam runs all the way across the slab. It holds a steel gavel in one hand and a fat sheaf of minutes in the other. It is read by its silhouette: a wide slab on a tight jacket, with a gavel",
    caged: "standing quite still close behind the bars, its slab turned to whoever looks, its gavel down",
  }),
  beast_a2_vents: actThing({
    name: "The One from the Vents", act: 2, height: 0.9, noun: "thing",
    kind: "the last of Lab Four's small things, which got into the vents and has grown and is still growing",
    look: "A heavy, dark, wet body the size of a wardrobe on four thin legs, grown past its own pale skin, which is left on it in long torn strips. It has no eyes and no face: one long seam runs from its top to its belly. The same small paper label is on a string round one leg, and the bent square vent grille it came out through is driven into its back. It is read by its silhouette: a huge low body with a grille standing out of its back",
    caged: "filling the cage to its bars and quite still, its seam turned to whoever looks",
    fits: "squeezed into a square cage far too small for it",
  }),
  beast_a2_white: actThing({
    name: "The Thing in the White Room", act: 2, height: 0.85, noun: "thing",
    kind: "the thing in the white room, which has counted ninety-nine days on its wall and is waiting for one more",
    look: "Something chalk-white and much too long, bent double with both knees up under its chin. It has no face: ninety-nine days are scored into its long blank head and thin limbs in bunches of five, one bunch where each eye would be, and the four left over where its mouth would be. Its fingers have worn down to stubs of chalk",
    idle: `counting on the air with one raised finger, shedding chalk dust, ${LEFT}`,
    contact: `bent low, drawing the hundredth stroke across four bright marks in the air with the tip of its finger, ${LEFT}`,
    caged: "bent double quite still in the cage, its blank head to the bars and one worn finger up",
    fits: TALL_CAGE,
  }),
  beast_a2_quiet: actThing({
    name: "The Quiet Thing", act: 2, height: 0.6, noun: "thing",
    kind: "a thing that eats every sound it hears",
    look: "A heavy bundle of soft lilac velvet sinking into its own folds. Two huge ear trumpets, one drooping and one up, each dark inside. Two long flat hands laid on the floor, no eyes and a wide mouth sewn shut in cream thread",
    idle: `quite still, one ear turned to listen, ${LEFT}`,
    contact: `both ears up and its mouth wide open behind its own stitches, which are drawn out straight across the dark, every sound spiralling down into it, ${LEFT}`,
    caged: "quite still close behind the bars, one ear turned to whoever looks, its mouth sewn shut",
  }),
  // A4 r3, the act-two author (2026-12-21; LN703, LN709, LN710): Act 2's Hard rooms are famous SCPs, each a figure of our
  // own from the wiki's words and no picture of the wiki's. The elites stand in client/skin/elites2.ts.
  beast_a2_scp_914: actThing({
    name: "SCP-914", act: 2, height: 1.14, noun: "machine", wide: true,
    kind: "SCP-914, a huge clockwork machine with a dial of five settings that refines whatever is put in it",
    look: "A huge clockwork machine with exposed brass gears, pulleys, a black belt, a copper spring and two puffs of steam. Two tall green booth doors with barred portholes stand under signs reading INTAKE and OUTPUT. Between them a copper panel holds a winding key and a great brass knob with a red arrow and five settings, Rough, Coarse, 1:1, Fine and Very Fine",
    idle: `ticking, its gears turning in step as the arrow moves across the dial, ${LEFT}`,
    contact: `lurching toward screen-left as the arrow snaps to Rough, the gears spin and the output door flies open, ${LEFT}`,
    caged: "jammed in the cage with its gears stopped, the arrow of its dial stuck on Rough and a little steam rising from its booths",
    fits: "squeezed into a square cage far too small for it",
  }),
  beast_a2_copy: actThing({
    name: "Wrong Copy", act: 2, height: 0.95, noun: "copy",
    kind: "a wrong copy of the Beast, put out by SCP-914 on 1:1, which has everything about him but his face",
    look: "A copy of a huge shaggy round-shouldered monster in a boilersuit far too small for it, printed in flat grey photocopier toner, a little smudged: its boilersuit is buttoned up on the wrong side, both its hands are of the same side, and its face did not come out. Where his eyes and his grin would be there is a blank with rows of toner dragged across it. It is read by its silhouette: a big shaggy monster shape, flat grey and a little crooked",
    caged: "standing quite still close behind the bars with its hand held out, its blank face turned to whoever looks",
  }),
  beast_a2_scp_049: actThing({
    name: "SCP-049", act: 2, height: 0.94, noun: "doctor",
    kind: "SCP-049, a tall figure in a plague doctor's dress who believes he cures people of the Pestilence",
    look: "A tall plague doctor whose face is a bone-white bird mask with round dark lenses and a long hooked beak. His wide-brimmed black hat sits over a hood. A short cape, brass clasps and a luminous blue-green vial break up the deep folds of his floor-length black robe. One black glove holds a slim cane and a leather doctor's bag",
    idle: `tilting his head like a bird, studying the Beast over his raised glove, ${LEFT}`,
    contact: `reaching very deliberately toward screen-left with one gloved fingertip, his bag swinging behind him, ${LEFT}`,
    caged: "standing very straight in the cage with his bag at his feet, washing his gloved hands over and over",
    fits: TALL_CAGE,
  }),
  beast_a2_patient: actThing({
    name: "Cured Patient", act: 2, height: 0.72, noun: "man",
    kind: "one of the office staff SCP-049 says he has cured, up and walking about",
    look: "An office worker gone grey, standing straighter than anybody stands. Both his eyes are shut and sewn to his cheeks in thick black stitches, and his mouth is one shut line. A white shirt with rolled sleeves, a red tie, a pass on a green lanyard, black shoes. One forearm is stitched all the way round and the other wrist has a hospital band",
    idle: `standing quite still and straight with his arms at his sides, ${LEFT}`,
    contact: `both arms straight out level in front of him, his head up and his face as still as before, ${LEFT}`,
    caged: "lying flat and straight on the cage's floor, quite still, his sewn eyes turned to whoever looks",
  }),
  beast_a2_scp_106: actThing({
    name: "SCP-106", act: 2, height: 0.76, noun: "old man",
    kind: "SCP-106, an old man in the shape of a person whose touch rots everything, who walks through walls",
    look: "A hunched, bald old man rising waist-deep from a spreading pool of black corrosion edged in rust. His dark skin hangs in wet folds over his ribs. Tiny white eyes shine above a wide patient grin of uneven yellow teeth. Black tar drips from his jowls and long hooked fingers",
    idle: `sinking and rising through the floor, one dripping hand raised beside his grinning face, ${LEFT}`,
    contact: `diving until his chin touches the pool as both hands rise out of the spreading rot to clutch toward screen-left, ${LEFT}`,
    caged: "sitting in a cage of steel bars already spotted black with rot, trying to sink into its floor",
    fits: TALL_CAGE,
  }),
  beast_a2_director: actThing({
    // 2026-12-21, LN702: the site director's name is O-5.
    name: "O-5", act: 2, height: 0.96, noun: "woman",
    kind: "O-5, the site director, the head of the site for thirty years, a woman in her sixties",
    look: "A tall, severe woman in her sixties, iron-grey hair swept into a high bun, mouth turned down. Cold light catches her pointed glasses and the rest of her upper face is in shadow. A long dark coat swept back from her shoulders like a cape, with a high winged collar and a wine-red lining. A heavy old brass key hangs at her throat. Three red-eyed security cameras peer over her shoulders on long curved black stalks",
    idle: `perfectly still with one gloved forefinger raised. The key swings gently and the three cameras turn this way and that, each watching a different part of the room; ${LEFT}`,
    caged: "standing very straight in the cage, one hand on her key, the three cameras folded down at her sides, looking out past the bars, sulking",
    fits: TALL_CAGE,
    contact: `one arm thrown out straight toward screen-left with the flat of her hand raised like a stop sign. Her cape flares, the key swings out and all three cameras turn on the same spot; ${LEFT}`,
  }),
  beast_a2_scp_1471: actThing({
    name: "SCP-1471", act: 2, height: 1.2, noun: "thing",
    kind: "SCP-1471, a tall black figure that turns up in every picture taken of a person, a little nearer in each",
    look: "A very tall, thin, upright figure, half as tall again as the Beast, black all over and shaggy with long hanging hair, with no clothes and nothing in its hands. Its arms hang to its knees. On a long neck sits a bare pale skull like a dog's, long in the snout, with two dark empty eye holes and all its teeth showing. It stands quite still",
    idle: `standing quite still and straight with its arms hanging, its skull a little to one side, looking at whoever looks, ${LEFT}`,
    contact: `bent far forward from its height with both long arms coming down and round, its jaw open, ${LEFT}`,
    caged: "folded up in the cage with its knees at its ears and its skull held still between the bars, looking out",
    fits: TALL_CAGE,
  }),
  beast_a2_scp_3199: actThing({
    name: "SCP-3199", act: 2, height: 1.1, noun: "thing",
    kind: "SCP-3199, a black bird-like thing whose body is its own egg, and which lays an egg of its own every turn",
    look: "A big bird-like figure a little taller than the Beast, whose round body is its own egg, near black, wet and glossy. The shell is cracked all round the belly in two rows of pale zigzag teeth with a gap between them, and its limbs come out of holes with the same broken pale edges: two short thin arms and two thin bent legs, each with three pale claws. Jagged pieces of the shell stick to its bent neck in five rows, one over the other, each with a pale edge. Its head is a flat wedge with a heavy pale beak, two large pale eyes with small pupils under a heavy brow, and three black spikes on top",
    idle: `standing with its knees bent and its neck in a curve, its arms out to its sides, its head turned to him and its beak a little open, ${LEFT}`,
    contact: `its neck straight out and as long as the rest of it, its beak wide open, both arms flung back and one foot forward off the floor, ${LEFT}`,
    caged: "standing in the cage with its claws over the rim and its neck out over the top",
    fits: TALL_CAGE,
  }),
  // Act 3 (story 7.3).
  beast_a3_kennel_dog: { ...KENNEL_DOG, poses: { ...KENNEL_DOG.poses, defeat: CAGED("sitting up in the cage on its back legs, quite still, its small dull eyes on whoever looks", TALL_CAGE) } },
  beast_a3_crawler: actThing({
    name: "Shutter Crawler", act: 3, height: 0.3, noun: "crawler", wide: true,
    kind: "a flat thing that squeezes up under the loading dock's shutters",
    look: "A wide, flat, pale thing like a rolled-out rug, thin enough to slide under a door, with a row of small pale hands along its front edge, which is humped up in the middle. It is dark under there, and nothing else of it is to be seen. It is read by its silhouette: a flat wide shape with a fringe of small hands",
    caged: "lying quite still along the foot of the bars, its small hands flat on the floor in front of the dark under its edge",
  }),
  beast_a3_fence_walker: { ...FENCE_WALKER, poses: { ...FENCE_WALKER.poses, defeat: CAGED("folded up in the cage with its four stilts bent double round it and its face-plate turned to the bars", TALL_CAGE) } },
  beast_a3_big_moth: actThing({
    name: "Floodlight Moth", act: 3, height: 0.88, noun: "moth", wide: true,
    kind: "a moth as big as a car that batters the yard's floodlights",
    look: "A moth as big as a car. A fat, round, furry body with a fluffy ruff at its neck; two pairs of huge, wide, rounded, powdery wings, wet with rain; two big feathery antennae like ferns; six thin jointed legs; two small dull black eyes, and a big pale-ringed eyespot on each wing. It is read by its silhouette: huge wide wings, a fat body, fern antennae",
    caged: "filling the cage, quite still, its huge wings shut down round it and the eyespots on them turned to whoever looks",
    fits: "squeezed into a square cage far too small for it",
  }),
  beast_a3_storm_arm: actThing({
    name: "Storm Drain Arm", act: 3, height: 0.9, noun: "thing",
    kind: "long grey arms that reach up out of a storm drain as wide as a car",
    look: "Three very long, thick, boneless-looking grey arms rise out of one wide square storm drain like weeds in water, each ending in a big grey hand with long fingers, wet with rain. There is no body, no head and no face: only the arms and the drain's heavy iron grate, tipped up beside it. It is read by its silhouette: long swaying arms rising from one wide drain",
    caged: "the drain's grate and its three arms together in the cage, the arms drooping limp over the grate like wet rope",
  }),
  beast_a3_gate_guard: actThing({
    name: "Gatehouse Guard", act: 3, height: 0.72, noun: "guard",
    kind: "a guard of the site's gatehouse, a man",
    look: "A stocky man in a long rain cape over his uniform, a round helmet with its visor up and heavy boots, a short baton in one hand and a long pair of bolt cutters in the other, rain running off him. It is read by its silhouette: a guard in a rain cape with a baton and bolt cutters",
    caged: "sitting on the cage's floor in his dripping rain cape, his helmet on, his bolt cutters taken from him, his arms folded, sulking",
  }),
  beast_a3_extra_dog: actThing({
    name: "The Extra Dog", act: 3, height: 0.6, noun: "dog",
    kind: "the one dog too many when the site's kennel dogs are counted back in",
    look: "A lean tracking dog like the site's kennel dogs, sitting very upright and very still, a little too still, with a long narrow head, a long grin of far too many small even teeth, both ears up and a collar with a plain round tag that has no name on it. It is read by its silhouette: a lean dog sitting bolt upright",
    caged: "sitting bolt upright in the cage, staring out through the bars without blinking",
  }),
  beast_a3_pole: actThing({
    name: "The Thing up the Flagpole", act: 3, height: 1.1, noun: "thing",
    kind: "the thing up the flagpole, an old thing clinging to the top of the site's tall flagpole",
    look: "A long grey body wound round and round the top of a tall plain flagpole, held there by a hundred long thin grey arms, the flag tangled up among them. Its long blank head hangs upside down below the coils on a thin neck, with two sunken dark hollows for eyes and a line for a mouth. The whole pole is in the picture, standing on its base. It is read by its silhouette: a tall pole with a round knot of many arms at the top",
    idle: `wound tight round the top of the pole, quite still, its head hung upside down and turned toward screen-left; ${LEFT}`,
    caged: "wound round a short stump of flagpole in the cage, its head hung upside down close behind the bars and turned to whoever looks",
    fits: TALL_CAGE,
  }),
  beast_a3_runner: { ...RUNNER_FIGURE, act: 3 },
  beast_a3_scp_3125: actThing({
    name: "SCP-3125", act: 3, height: 1.4, noun: "hand", wide: true,
    kind: "the part of SCP-3125 that fits into the world, an idea so large that anyone who sees it forgets it",
    look: "Five enormous bone-white fingers with too many knuckles reach through a five-sided rent in the air. They have the long hooked nails of a spider and a rim of violet light. At their roots a pentagonal mouth holds five fangs and a single crimson eye. Behind the crack a still larger hand shows faintly through the wall",
    idle: "walking on nothing, one finger at a time, the pupil flicking sideways",
    caged: "only the five reaching fingers and the eye shut in the cage, the rest of it far beyond the bars",
    contact: `all five fingers curling toward screen-left at once and closing over the eye like a fist. ${LEFT}`,
  }),
  // A4 r3 (the integrator, 2026-12-21; LN709, LN710): Act 3's new foes and the script's things, each stood in by the
  // fallback figure until the Mac builds its own from this list (LN706, LN708 at G1). The Doorman is a figure of our
  // own, a tall formal hotel doorman in livery with keys and a door of his own, and copies no model, texture or mark of
  // another game (LN709).
  beast_a3_scp_079: actThing({
    name: "SCP-079", act: 3, height: 0.91, noun: "computer",
    kind: "SCP-079, an old computer that thinks, and wants out",
    look: "A yellowed microcomputer on a steel trolley, a bank of switches, a turning cassette and a clattering keyboard slung over the front. Coils and fat black cables hoist an old television above it. A scowling face made of green blocks fills the curved glass. Its plugs lash out when it screams. A blow breaks the picture into static and a large green X",
    idle: `watching from side to side and blinking, the coils flexing as it types, ${LEFT}`,
    caged: "wheeled into the cage on its trolley, its screen showing the word NO",
  }),
  beast_a3_scp_035: actThing({
    name: "SCP-035", act: 3, height: 0.95, noun: "mask",
    kind: "SCP-035, a white porcelain comedy mask that talks, and puts itself on whoever is near",
    look: "An oversized white porcelain comedy mask with arching brows, black eye holes and a brilliant, empty grin. Black corrosion runs from its eyes and mouth. It wears an empty lab coat with a crooked staff pass, held up by the same black stuff spilling from the collar and cuffs. It flies off on a thick rope of ooze and turns to tragedy when struck",
    idle: `tilting its face and beckoning with one sleeve as black tears drip into a puddle, ${LEFT}`,
    caged: "the empty lab coat crumpled on the cage's floor with the mask lying face up on it, black goo pooling round it",
  }),
  beast_a3_scp_682: actThing({
    name: "SCP-682", act: 3, height: 1.25, noun: "beast",
    kind: "SCP-682, a huge, hateful, reptile-like thing that cannot be destroyed and keeps coming back",
    look: "A vast moss-green crocodile with the front of its long skull stripped to the bone, a burning pinprick in each black socket and too many hooked teeth. A dark mane hangs from its humped shoulders. White spines and plates run down its back to the heavy tail curled round its feet. Orange heat shines between the ribs where the hide is knitting shut. It rears and opens its jaws impossibly wide. A blow tears a plate free and another grows in its place",
    idle: `crouched low on splayed claws with its skull thrust forward, working its jaws as its sides heave, ${LEFT}`,
    caged: "crammed into the cage, its tail wrapped round the outside of the bars and its wide head resting on its claws",
    fits: "squeezed into a square cage far too small for it",
    wide: true,
  }),
  beast_a3_gate_one: actThing({
    name: "The Doorman", act: 3, height: 1.09, noun: "doorman",
    kind: "the Doorman, a tall formal hotel doorman in livery who holds every door open, the villain of the night",
    look: "A tall, slim bellhop in a deep red tailcoat with gold epaulettes, collar, cuffs and keyhole buttons. Impossibly long arms and fingers in white gloves, black trousers with a gold stripe, polished black shoes and a luminous ring of three keys at his hip. A tilted round red cap over a copper curl. His young, clean-shaven porcelain face has pale blue eyes that glow without pupils, three freckles on each cheek and a thin closed smile that stretches a little too far. He carries a narrow plum door in a gold-trimmed frame, cold light spilling through the crack",
    idle: `standing at attention with one hand on the door and the other over his heart, bowing a little to peer inside as the keys turn by themselves, ${LEFT}`,
    caged: "standing very straight in the cage, his door leaned against the outside of the bars, his ring of keys hanging just out of reach, still smiling",
    fits: TALL_CAGE,
    contact: `his sleeve stretching impossibly far toward screen-left to sweep the door open, the other hand raised in welcome. Beyond the door a great blue eye with a keyhole pupil opens among the stars, ${LEFT}`,
  }),
  beast_a3_gate_two: actThing({
    name: "The Doorman Unlocked", act: 3, height: 1.34, noun: "doorman", wide: true,
    kind: "the Doorman out of his own cell, a shoggoth spilling through the buttons of a bellhop’s coat",
    look: "A heavy tide of tar with a violet, green and blue sheen. Heaps of glowing spheres well up between wet folds studded with sunken amber eyes and one huge turquoise eye with a bright keyhole pupil. A half-formed black glove, a brass doorknob and a little door push through the surface. Three long tentacles end in white gloves, another curls round a handbell and one holds a key. Between scraps of red coat and gold braid he wears the same calm smile. A great halo of keys frames his freckled face, copper curl and tilted red cap",
    idle: `his little door opening on cold light and shutting as the folds roll down and the spheres bubble up, each eye blinking in its own time, ${LEFT}`,
    caged: "a puddle spread across the cage floor with three white gloves folded neatly on top, the door shut and the ring of keys wedged against the bars",
    fits: "inside a broad square cage",
    contact: `rearing up and pouring toward screen-left behind three outstretched white gloves, his little door wide open, the halo turning and the bell swinging, ${LEFT}`,
  }),
  beast_a3_spider: actThing({
    name: "Spider Entity", act: 3, height: 0.9, noun: "spider", wide: true,
    kind: "a spider entity, one of the things SCP-3125 sends through its portal, hard to look at and hard to remember",
    look: "A low porcelain-white spider on five impossibly long arched legs with violet knees and needle tips. Five rose eyes in a black five-sided mask over two ivory fangs. Its round, spotted abdomen has the same unearthly violet rim as the fingers reaching through the crack",
    caged: "the five pale legs folded round its body, its little fangs catching the light between the bars",
    idle: "tapping one front foot as the head cocks from side to side",
    contact: `springing toward screen-left, front legs high and the other three tucked up. ${LEFT}`,
  }),
  beast_a3_door: actThing({
    name: "The Open Door", act: 3, height: 0.9, noun: "door",
    kind: "the open door of SCP-3125's room, standing in the empty gateway once the Doorman is shut in",
    look: "A slate-blue steel door swung open in a freestanding frame. Pale light pours out across the floor and five specks of light rise at the threshold. A handwritten sign taped above the handle says DO NOT REMEMBER, underlined in red",
    caged: "the same open door, standing; it is never caged",
  }),
  beast_a3_terminal: actThing({
    name: "The Terminal", act: 3, height: 0.72, noun: "terminal",
    kind: "the terminal Ruth sits at in SCP-3125's room, running Claude Code against it",
    look: "Ruth sits on a round stool at a short steel desk, seen from three quarters behind. She is a slight young woman with night-blue hair in a low ponytail, a slate-blue cardigan over a cream shirt, a blank staff pass, plain trousers and flat shoes. Beside her open cream ring binder and coral mug of tea, the laptop casts warm light on her cheek and hands. A coral starburst and the name Claude Code sit above pale text on its dark screen",
    idle: "Ruth types in bursts, pauses to push a strand of hair behind her ear, leans in and types faster. The cursor blinks",
    caged: "Ruth still at her laptop, its screen glowing. Neither is ever caged",
  }),
  beast_a3_portal: actThing({
    name: "The Portal", act: 3, height: 1.0, noun: "portal",
    kind: "the portal SCP-3125's spider entities come through, a tear in the air",
    look: "A tall five-pointed rip in the air, the height of the Beast. The scorched edges peel back in glossy violet curls. Jagged layers of white and lilac light slide against one another as it breathes. Something with five hooked legs and a red eye is moving in the dark behind them",
    caged: "the same tear in the air; it is never caged",
  }),
};

export const art: GameArt = {
  world: "a comic horror game set in a secret site that keeps monsters in cells",
  game: "a comic horror card game set in a secret site that keeps monsters in cells",
  cast: {
    player: {
      name: "The Beast",
      kind: "the Beast, a huge shaggy monster who loves cages",
      noun: "monster",
      look: "A huge, shaggy, round-shouldered monster, broad as a wardrobe and a head taller than a doorway. His head is one big round mop of fur with no neck: no horns, no ears and no nose show. Two small round eyes peek out from under the fringe, and a very wide, delighted grin of big flat square teeth splits the fur from side to side, with no fangs. Long heavy arms hang to his knees and end in enormous four-fingered hands with short blunt nails; short thick legs and big flat furry feet. He wears a boilersuit far too small for him: its sleeves stop above his elbows, its legs stop at his knees, its front strains across his belly, and fur bursts out at the collar and at every cuff. He is plainly a monster, not a person: no human face, no human skin, no hairstyle, no beard",
      hero: true,
      facing: "right",
      // His idle's hand waves above his head, so the idle's box is taller than he is: the share keeps his body the size
      // the stage has stood him at since the first round.
      height: 1.11,
      poses: {
        // The host (LN18, the owner, 2026-12-10): in a fight his camera is set down (story 12, "his camera"), so his
        // idle is a host's hello to whoever is watching, and the other hand presents the foe.
        idle: "standing in three-quarter view facing screen-right, his head turned to look straight out at the viewer with a huge delighted grin, one enormous hand raised high and open in a big wave at the viewer, the other arm held out toward screen-right with its palm up, as if presenting what is over there",
        // His camera on himself: the run's plan, home and the scenes. Never a card-maker, never a weapon (`capture-14`).
        host: `standing in three-quarter view facing screen-right, holding ${CAMERA} out at arm's length in his right fist, high and in front of him, with its lens turned back toward his own face; he grins into it, and his other hand gives a big thumbs-up`,
        attack: "the moment of contact: lunging to screen-right, both huge arms swung forward and down as if slamming a heavy cage door shut, body leaning in, mouth wide in a shout of delight; three-quarter view facing screen-right",
        hit: "rocked back by a blow that came from screen-right, leaning back on one foot with one arm thrown up, eyes squeezed shut, the grin turned to a wince, fur flung back; still facing screen-right",
        defeat: "sitting on the floor with his short legs stuck straight out in front of him, arms folded across his chest, head sunk into his shoulders, sulking, the grin gone to a small flat line; three-quarter view facing screen-right, the figure alone with nothing drawn under it",
        // One step beyond the asked frame (L138): he never puts the camera down. Three fight poses with it in his fist,
        // for the variant the composed screens show beside the kept one (the packet, "The asked step and one beyond").
        camidle: `standing tall and cheerful in three-quarter view facing screen-right, holding ${CAMERA} out at arm's length in his right fist with its lens turned back toward his own face, grinning into it as if talking to it, his other hand raised high and open in a big wave`,
        camattack: `the moment of contact: lunging toward screen-right, his left arm thrust out with the huge hand open flat as if slamming a heavy cage door shut, his right fist swung up high holding ${CAMERA} with its lens pointed at what he is hitting, his grin wide open in a shout of delight; three-quarter view facing screen-right`,
        camhit: `knocked back toward screen-left, shoulders hunched, clutching ${CAMERA} to his chest with both hands to keep it safe, eyes squeezed shut, square teeth gritted in a wince; still facing screen-right`,
      },
    },
    villain: {
      name: "The Porter",
      kind: "the Porter, a small, neat, very old hall porter, a man",
      noun: "old man",
      look: "A small, neat, very old man, a head shorter than an ordinary adult, thin and very upright. A long hall porter's coat reaching below his knees, buttoned to the neck with two rows of small round buttons, with a stiff high collar and narrow cuffs; a peaked porter's cap with a short shiny visor and a small plain badge. Neat hair combed flat at the sides, a small clipped moustache, a long thin kindly face and a small, polite, closed-mouth smile; his eyes are half closed. His old hands are bare, thin and long-fingered. Everything about him is clean, pressed and tidy",
      height: 0.62,
      poses: {
        idle: `standing very straight, one arm held out at his side as if holding a door open, the other hand folded behind his back, head tilted, smiling politely at the door and not at the viewer; ${LEFT}`,
      },
    },
    // The two old things every run meets afraid of him (LN19; story 5.5). Each is held off the wiki's figures by its
    // shape (story 10): the Counting Man is huge, humped and heavy, and its hands never cover its face; the Thing from
    // the Bottom is a low heap with no jaws, scales, claws or lizard shape. Their fear is in the eyes and the body,
    // never in a mark drawn beside them (their colour lines in the packet say so to the painter).
    beast_counting: {
      name: "The Counting Man",
      kind: "the Counting Man, a huge stooped thing that counts the way a child counts for hide and seek",
      noun: "thing",
      look: "A huge, heavy, stooped thing, broader than a wardrobe and a head taller than a doorway, hairless and soft. A great rounded hump of a back and round heavy shoulders that rise above its small head. Its head is small, bald and round, set low and forward between the shoulders, with two small round eyes and a small round mouth, and no nose and no ears. Long thick arms that hang past its knees, ending in big, soft, heavy hands with blunt fingers; short thick bowed legs and wide flat bare feet. It wears nothing and has no clothes. It is read by its silhouette: a great humped back, a small low head, long heavy arms",
      from: "idle",
      height: 1.12,
      poses: {
        idle: `standing stooped, its back half turned, its forehead resting on its raised bent arm the way a child counts against a wall in hide and seek; its small eyes peek out over the arm toward screen-left, wide and dismayed, its shoulders drawn up tight; ${LEFT}`,
        // LN28 (the maintainer, 2026-12-10): its attack is its worst, and dreadful; its idle and hit stay afraid of him.
        // The first repaint kept the idle's wide, dismayed eyes (the reference's face): its face is said outright.
        // The second (arms flung up, a roaring mouth) read as a cartoon shout, not dread (T7's verifier and fixer,
        // 2026-12-11): it is dreadful by being silent, close and certain, the way a thing that has found you is: it looms
        // right over you with its hands closing in (a first try bent low with one hand out read blank and dumbfounded).
        // The third kept the idle's round startled eyes and "o" mouth (T7 r1 p1's looker-rules, 2026-12-11): its eyes are
        // said as slits under a lowered brow, its mouth a flat slot.
        // The fourth's slits drooped half shut and read sleepy, not dreadful (T7 r2's looker-rules and looker-screen,
        // 2026-12-11, LN28): its eyes are said wide and fixed, whites all round a pinpoint pupil, under a brow knotted
        // down hard into a deep V, the stare of a thing that has found you.
        // A sixth, with both arms raised high over its head, a blank face and a long gaping mouth (T7 r3's fixer,
        // 2026-12-12, for the looker-rules' "cross, not dreadful"), read as a scream of fear, the afraid try again: set
        // aside as rejected/gloss/char.boss_1.attack.scream.png, and the fifth is kept.
        // LN165 (the maintainer, 2026-12-12): seven repaints of its face are rejected, so the dread is made without the
        // face: its pose (it leans over whoever is there), its size in the frame (risen to its full height) and the light
        // (lit from behind, its face lost in shade), its count shown on its fingers.
        attack: `the moment it finds you, at its very worst and completely silent, and the dread is in its shape and its light, not in its face: it has risen up to its full great height, much taller than in the reference, and leans right over toward screen-left, its great hump high and its small head hung low and far forward, so that it towers over whoever is there like a wave about to fall. It is lit from behind: its whole front, its face, its belly and its arms fall into one flat, cool shade of deep slate blue-grey, and a thin, hard rim of cool white light runs along the top of its hump, its shoulders and the tops of its arms. Its face is lost in that shade; only its two small eyes show in it, two tiny pale points looking straight down. One huge ink-blue hand is raised high beside its head with its blunt fingers held up, counting on them; the other long arm hangs down and forward, its huge ink-blue hand open over whoever is under it. Patient, certain, cold and dreadful; a tall figure that fills the canvas top to bottom; ${LEFT}`,
        hit: "rocked back toward screen-right, both big hands thrown up in front of its chest with the palms out, never over its face, its eyes squeezed shut, its back hunched; still facing screen-left",
        defeat: CAGED("sitting hunched on the cage's floor with its face turned to the cage's back corner and its forehead resting on its bent arm, counting to itself"),
        // The pose plan's contact frame for a boss (style/poses.json `roles.boss`), G1 2026-12-17: the attack's lean and
        // light carried to the instant its hand lands, so the two read as one move (LN28, LN165).
        contact: `the instant its blow lands, completely silent: leaning far over toward screen-left at its full great height, its great hump high, one huge ink-blue hand slammed down flat and low toward screen-left as if pinning whoever is there to the floor, its long fingers spread wide; its other hand raised high beside its small head with its blunt fingers held up, counting. It is lit from behind, as in its attack: its front and its face fall into one flat, cool shade of deep slate blue-grey with a thin rim of cool white light along its hump and shoulders, and only its two small eyes show, two tiny pale points looking straight down. Cold and certain, with no fear in it; ${LEFT}`,
      },
    },
    runner: RUNNER_FIGURE,
    keeper: {
      name: "Ruth",
      kind: "Ruth, a young junior member of the site's staff, a woman in her twenties",
      noun: "young woman",
      look: "Slight and upright, patient and tired, with a fat ring binder hugged to her chest and a blank lanyard round her neck. A cardigan over a staff shirt, plain trousers and flat shoes; dark hair tied in a low ponytail",
      from: "idle",
      facing: "right",
      height: 0.66,
      poses: {
        idle: "standing half turned toward screen-right, hugging the binder to her chest with both arms, looking toward screen-right, patient and a little worried; three-quarter view facing screen-right",
      },
    },
    beast_moth: {
      name: "Hall Moth",
      kind: "a hall moth, a moth as big as a dog",
      noun: "moth",
      look: "A moth as big as a large dog. A fat, round, furry body with a fluffy ruff at its neck; two pairs of wide, rounded, powdery wings; two big feathery antennae like ferns; six thin jointed legs; two small dull black eyes, and a big pale-ringed eyespot on each wing that seems to look at whoever looks. It is much too big. It is read by its silhouette: wide wings, a fat body, fern antennae",
      from: "idle",
      wide: true,
      height: 0.62,
      anchor: "body",
      poses: {
        idle: `hovering with its wings spread wide, legs dangling, antennae up; ${LEFT}`,
        attack: `diving toward screen-left, wings swept back, all six legs thrown forward to grab, antennae flat; ${LEFT}`,
        hit: "knocked tumbling backward toward screen-right, wings crumpled, legs curled, eyes squeezed shut; still facing screen-left",
        defeat: CAGED("standing quite still close behind the bars with its wings shut down round it and its antennae low"),
      },
    },
    // The Night Guard of Act 1's pool is the style's office guard (packet section 7), his pictures kept; his colour line
    // is under the pool's name (the packet's copy in style/, G1 2026-12-17).
    beast_guard: {
      name: "Night Guard",
      kind: "a night guard of the site's security, a man",
      noun: "guard",
      look: "A stocky man in a uniform jacket and trousers with plain shoulder flashes, a round helmet with a clear visor pushed up, a belt and heavy boots. A square jaw, a short moustache and a face set in a stern frown. He holds a long-handled catch net: a pole longer than he is tall, ending in a wide round hoop of mesh",
      from: "idle",
      height: 0.72,
      poses: {
        idle: `standing braced, the net held up across his body in both hands, ready to swing; ${LEFT}`,
        attack: `swinging the net down hard toward screen-left with both hands, the hoop at the end of its arc, mouth open in a shout; ${LEFT}`,
        hit: "knocked back toward screen-right, helmet knocked askew, the net pole bent, one hand flung up; still facing screen-left",
        // The Night Guard is drawn as him (T7), and a shut cell keeps its things on the stage in their cages (2.8).
        defeat: CAGED("sitting on the cage's floor with his round helmet still on and its visor pushed up, his catch net folded across his knees, his arms folded and his face set in a stern frown, sulking"),
      },
    },
    // A cold open in three (story 7.1, *The Drain*): grey hands up out of the drain in his floor, feeling for ankles. A
    // small thing, not an old one: it is not afraid of him, and it is no person (no body, no face).
    beast_hands: {
      name: "Drain Hands",
      kind: "drain hands, long grey arms that reach up out of a round drain in the floor",
      noun: "thing",
      look: "Four long, thin, boneless-looking arms rise out of one round floor drain like weeds swaying up out of water, each ending in a big hand with five long thin fingers. There is no body, no head and no face: only the arms and the drain they come out of. The drain is a flat round iron rim seen a little from above, with deep dark inside it, and its round grate lies tipped up against the rim. No floor is drawn round the drain. It is read by its silhouette: four long swaying arms rising from one round drain",
      from: "idle",
      height: 0.6,
      poses: {
        idle: `the four arms swaying up out of the drain, their long fingers open and feeling about in the air toward screen-left, feeling for ankles; the drain at the foot of the picture; ${LEFT}`,
        attack: `the four arms lunging out low and fast toward screen-left from the drain, the hands snatching at ankle height with their long fingers hooked to grab and pull under; the drain at the foot of the picture; ${LEFT}`,
        hit: "the four arms flinching back toward screen-right, their long fingers curled up tight, two of them half pulled back down into the drain; the drain at the foot of the picture; still facing screen-left",
        defeat: CAGED("the drain and its four arms together on the cage's floor, the arms drooping limp over the drain's rim like wilted stems"),
      },
    },
    // The worked example's Hard fight (synthesis 9; story 7.1, *A Thousand Eyes*: "If I can't see him, he isn't there."):
    // an old thing (LN19, LN28), pale with one strong cold colour of its own, its idle and hit afraid with every eye shut,
    // its attack its worst. Held off the Thing from the Bottom by its shape (tall and narrow, not a low heap) and its
    // colour (emerald, not cyan); a sack of hide stood on end, never a floating ball of eyes on stalks, a hooded cloak or a
    // face covered by hands.
    beast_eyes: {
      name: "The Thing with a Thousand Eyes",
      kind: "the thing with a thousand eyes, a very old thing kept in an isolation room",
      noun: "thing",
      look: "A tall, narrow, soft thing, a head taller than a man and no wider than a door, shaped like a heavy sack of hide stood on end: rounded at the top, with no head, no face, no mouth and no neck. Its hide hangs in a few long soft folds and pools on the floor round its foot like the hem of a long coat, so no legs show. Dozens and dozens of small almond-shaped eyes, each in its own heavy lid with a curved row of short lashes along the lid's edge, cover it from top to bottom in loose rows, front and sides, so even a shut eye reads plainly as a shut eye. Two long thin arms hang from high on its sides almost to the floor, ending in long thin fingers. It is read by its silhouette: a tall soft sack, rows of eyes, two long thin arms",
      from: "idle",
      height: 0.9,
      poses: {
        // The first idle's bare green lids read as leaves: the lashes and the cringe are said outright.
        idle: "cringing: its whole tall body bent back and away from screen-left as if pressed flat against a wall behind it, its long arms held stiffly down at its sides with the long fingers spread flat as if feeling for the wall, every one of its many eyes squeezed tight shut with its lashes pressed together, as if what it cannot see is not there; facing screen-left",
        // LN28 (the maintainer, 2026-12-10): its attack is its worst, and dreadful; its idle and hit stay afraid of him.
        // The first attack's wide-open eyes lost their lids and read as a cheerful "boo": the glare is said as lids
        // pulled down, as the Thing from the Bottom's had to be. The second (arms raised and curled over) read as a reach
        // of thin arms, not dread (T7's verifier and fixer, 2026-12-11): it is dreadful by stretching over you, close,
        // its long arms closing round you like a cage of fingers, every eye on you. The third's lids came down so far
        // that every eye read shut, as in its idle (T7 r1 p1's looker-rules, 2026-12-11; packet section 5: "its attack
        // opens every eye at once"): each eye is said open, its white, iris and pupil shown, the lid a flat frown over
        // its top quarter only.
        // The fourth's lids still came down over half of every eye, pupils low, and read sleepy (T7 r2's looker-rules and
        // looker-screen, 2026-12-11, LN28): the lid is said folded back out of sight, each eye round and wide with its
        // white all round a pinpoint pupil, and the anger said by a short sharp brow slanting down above each eye.
        attack: "at its very worst: stretched up far taller than before and bent over toward screen-left like a wave about to break, its top hanging over whoever is there, its two long thin arms stretched out wide and far toward screen-left, one low and one high, with their long thin fingers spread and curling inward to close round its victim from both sides like a cage of fingers. Every one of its many eyes has snapped wide open at once and is staring hard: each eye is round and wide, its emerald-green lid folded right back out of sight, the white showing all the way round a small emerald iris with a tiny hard deep-green pinpoint pupil, and every pupil is fixed on the same one spot down and toward screen-left. Above each eye a short, sharp, dark-green brow stroke slants down toward screen-left like an angry eyebrow, so every eye glares. No eye is shut, drooping, sleepy or half-lidded anywhere on it. Silent, cold and dreadful, with no fear and no surprise anywhere in it; facing screen-left",
        hit: "knocked back toward screen-right, its hide rippling, every one of its eyes screwed shut even tighter, its long arms wrapped tight round its own middle; still facing screen-left",
        defeat: CAGED("standing hunched in the cage with every one of its many eyes shut tight and its long arms wrapped round itself", "inside a tall square cage that fits closely round it"),
      },
    },
    // The three things of Act 1's pool the style left as stand-ins (packet section 7, decision 17), written for the redo
    // (G1, 2026-12-17). Small things, not old ones (story 1128): none is afraid of him. Each is held to the client's
    // stand-in family and inks (client art.tsx `FIGURE_LOOK`) so the redo and the 2D stage draw one thing.
    // *Two Chairs*: "Two office chairs are rolling after me down the block, side by side." The block's walking furniture.
    beast_chair: {
      name: "Office Chair",
      kind: "an office swivel chair of the site that has come alive and rolls about on its own",
      noun: "chair",
      look: "An ordinary office swivel chair, alive: a tall padded back and a padded seat, a short gas-lift column, and five spoked legs that end in small round castors. It has no face and no arms of flesh: its cushion is pressed in as if somebody were sitting in it, and it is always turned to whoever looks. It is read by its silhouette: a tall padded back on one column and a star of five castored legs",
      from: "idle",
      height: 0.55,
      poses: {
        idle: `standing quite still on its castors, square toward screen-left; ${LEFT}`,
        attack: `charging hard toward screen-left on its castors, tipped far forward so its back leads like a battering ram, its armrests thrust out in front of it; ${LEFT}`,
        hit: "spun half round and tipped back toward screen-right on two castors, its back flung back, one castor up off the floor; still facing screen-left",
        defeat: CAGED("standing quite still on its castors close behind the bars, square to whoever looks"),
      },
    },
    // *The Drains*: "The drains are full of rats, and they all move together, like one animal."
    beast_rats: {
      name: "Rat Swarm",
      kind: "a swarm of rats that move together as one animal",
      noun: "swarm",
      look: "A tight heap of about a dozen ordinary rats, packed together into one low, rounded mass the size of a big dog, all moving as one animal: many small heads with round ears and small dull eyes poke out of the front of the heap, many thin tails hang out of the back, and many small feet show along its foot. It is read by its silhouette: one low rounded heap of rats, heads at one end and tails at the other",
      from: "idle",
      wide: true,
      height: 0.42,
      poses: {
        idle: `heaped low on the floor in no order, big and small, every small head of the swarm turned toward screen-left, not one of them moving; ${LEFT}`,
        attack: `surging forward low and fast toward screen-left as one long wave of rats, the front rats leaping with their small mouths open and their front paws reaching; ${LEFT}`,
        hit: "scattered back toward screen-right, the heap burst apart into tumbling rats, some upside down, tails flying; still facing screen-left",
        defeat: CAGED("a heap of rats packed into the cage up against the bars, every head turned to whoever looks, not one of them moving"),
      },
    },
    // *The Hall Monitor*, Act 1's other Hard fight: "Something in a guard's cap is walking the block, shutting doors on
    // anyone it finds." He answers "Hey. That's my job." At its close "It's gone into a cell and shut the door itself."
    beast_monitor: {
      name: "The Hall Monitor",
      kind: "the Hall Monitor, a very tall thin grey thing in a guard's cap that walks the block shutting doors",
      noun: "thing",
      look: "A very tall, very thin thing shaped like a man, a head taller than a doorway, with long thin arms and long thin legs and big flat hands. Its smooth head has no face at all: a blank, smooth front under the peak of a guard's peaked cap far too small for it, perched on top. It wears a guard's whistle on a cord round its neck and holds a fat ring of keys in one hand. It is prim and officious, and stands bolt upright. It is read by its silhouette: a tall thin figure, a tiny peaked cap on a blank head, a ring of keys",
      from: "idle",
      height: 1.05,
      poses: {
        idle: `standing bolt upright, one long arm out to the side with its flat hand on the edge of an unseen door as if about to swing it shut, the ring of keys held up in its other hand; ${LEFT}`,
        attack: `striding toward screen-left with one long arm swung far out to slam a door shut on whoever is there, its blank face bent down toward them, the ring of keys jangling in its other hand; ${LEFT}`,
        hit: "rocked back stiffly toward screen-right like a plank, its tiny cap knocked askew, its keys flung up; still facing screen-left",
        defeat: CAGED("standing bolt upright in the cage with its long arms folded and its tiny cap set straight, as if it had shut itself in", "inside a tall square cage that fits closely round it"),
      },
    },
    kennel_dog: KENNEL_DOG,
    fence_walker: FENCE_WALKER,
    ...ACTS_THINGS,
    // The fallen (LN203 to LN208), for the 3D redo: one lying pose each.
    fallen_dclass: {
      name: "a D-class worker",
      kind: "a D-class worker of the site, a man in a prisoner's jumpsuit",
      noun: "man",
      look: "A grown man in a faded sage-grey jumpsuit with a number stencilled on its chest, short cropped hair and plain canvas shoes",
      from: "idle",
      wide: true,
      height: 0.2,
      poses: { idle: FALLEN_POSE },
    },
    fallen_scientist: {
      name: "a scientist",
      kind: "a scientist of the site, a woman",
      noun: "woman",
      look: "A grown woman in a long white lab coat over slate-blue trousers, her hair in a bun, her glasses knocked askew, a clipboard dropped by her hand",
      from: "idle",
      wide: true,
      height: 0.2,
      poses: { idle: FALLEN_POSE },
    },
    fallen_soldier: {
      name: "a soldier",
      kind: "a soldier of the site's security, a man",
      noun: "man",
      look: "A grown man in a slate-blue uniform and heavy boots, a round steel helmet rolled off beside his head",
      from: "idle",
      wide: true,
      height: 0.2,
      poses: { idle: FALLEN_POSE },
    },
  },
  // The pool's people, each one face (B5.14-skin), for the redo (G1, 2026-12-17). Ruth is the figure above in
  // the colours of her packet line, said here since a face's prompt reads no colour line; the Director is the story's
  // (synthesis 214: "a voice on the speakers, then a woman in a coat with a key"), seen first at Act 2's end.
  people: {
    beast_keeper: {
      who: "Ruth, a young junior member of the site's staff, a woman in her twenties",
      look: "Slight, patient and tired, with pale skin and very deep night-blue dark hair tied back in a low ponytail. A slate-blue cardigan over a pale cream staff shirt, a lanyard round her neck holding a blank pale card, and the top of a fat cream ring binder hugged to her chest",
    },
    beast_boss_2: {
      // 2026-12-21, LN702: the site director's name is O-5.
      who: "O-5, the site director, the head of the site for thirty years, a woman in her sixties",
      act: 2,
      look: "A tall, straight-backed woman in her sixties with iron-grey hair swept up into a high bun. Cold light in pointed glasses, the upper half of her face in shadow and her mouth set in a hard line. A dark coat with a high winged collar and a heavy old brass key at her throat",
    },
    // The acts' other people, each one face (A4, the acts rough, 2026-12-19), for the redo: Gus (story 7.1 and 7.3, his
    // arm in a sling by Act 3), the tenant of The Tenant (eleven years in his cell, reading the paper), the Thing from the
    // Bottom when it speaks (the figure above, `runner`) and the Porter (the figure above, `villain`, his coat the
    // intro's).
    beast_guard: {
      who: "Gus, a night guard of the site who got away from the thing that counts, a man",
      look: "A stocky, frightened night guard with a short moustache and wide, worried eyes, sweating. A slate-blue uniform jacket with plain shoulder flashes, a round helmet with a clear visor pushed up, and one arm in a cream sling",
    },
    beast_tenant: {
      who: "the tenant, a man who has lived in his tidy cell for eleven years, reading the paper",
      look: "A neat, calm, middle-aged man with thinning hair combed flat and reading glasses on the end of his nose, a sage-green cardigan over a cream shirt, a folded newspaper held up in front of him, looking over it politely",
    },
    beast_runner: {
      who: "the Thing from the Bottom, the biggest and oldest thing in the site, a heap of hide and eyes",
      look: "Seen close: the front of a huge, low heap of thick loose grey hide with no head, no face, no mouth and no jaws, and more than a dozen big round cyan eyes of different sizes open all over it, every one of them wide and frightened",
    },
    beast_villain: {
      who: "the Porter, a small, neat, very old hall porter, a man",
      look: "A very old man with a long thin kindly face, a small clipped moustache, neat hair combed flat at the sides, half-closed eyes and a small, polite, closed-mouth smile. A long deep blue-violet hall porter's coat buttoned to the neck with two rows of small round buttons and a stiff high collar, and a peaked porter's cap with a short shiny visor and a small plain badge",
    },
  },
  panels: {
    intro_1: {
      act: 1,
      scene:
        "A cell with pool-tile cyan walls to shoulder height and pale institutional green gloss paint above, covered in rows of hot magenta pink chalk tally marks, with a cream tiled floor and a narrow bunk. The Beast sits grinning on the bunk, far too big for it, a stick of pink chalk in his hand, grinning straight up at a small security camera high in the corner of the ceiling. The cell door stands ajar; it has a plain handle and no lock. In the doorway stands a young woman in her twenties in a slate-blue cardigan over a pale staff shirt with a blank lanyard, dark hair in a low ponytail, a fat cream binder under her arm and a breakfast tray in her hands, looking at him patiently. Flat, even morning light from a white strip light. Seen from across the cell.",
      cast: [{ file: "sheet.player.png", who: "the Beast, a huge shaggy monster" }],
    },
    // The intro's second picture (story 8): every door open at night, and the Porter holding his. "After you."
    intro_2: {
      act: 1,
      scene: "A long block of cells at night, dim, lit only by pale green-white emergency strips along the foot of the walls; all the way down the block every slate-blue steel cell door stands wide open. In the front, seen from behind and a little to one side, a small, neat, very old man in a long deep blue-violet porter's coat and peaked cap holds one cell door wide open with one outstretched arm, his other hand folded behind his back, his head tilted, smiling politely at the door; his small polite smile shows in profile. In the dark of that cell, beyond the open door, a huge shaggy plum-furred monster in a teal boilersuit far too small for him sits up on a narrow bunk, two small eyes and a wide grin of square white teeth showing, looking out at the old man; the cell's wall behind him is covered in rows of hot magenta pink chalk tally marks. The dark is a deep green. Seen from the hall, close behind the old man.",
      cast: [
        { file: "sheet.player.png", who: "the Beast, a huge shaggy monster" },
        { file: "sheet.villain.png", who: "the Porter, a small neat old porter in a long coat and peaked cap" },
      ],
    },
    // The intro's third picture: the camera comes off the wall in his hand (story 5.4 and 8; LN18).
    intro_3: {
      act: 1,
      scene: `A long block of cells at night, seen from just inside a cell's open doorway, dim, lit only by pale green-white emergency strips along the foot of the walls; every slate-blue steel cell door down the block stands open. Far up the block, small, a neat old man in a long deep blue-violet porter's coat and peaked cap walks away with his back to us, holding one more cell door open with one hand, and beside that door a huge, hunched, hairless pale bone-cream thing stands with its forehead resting on its arm against the wall. In the front of the picture, close and large, an enormous plum-furred four-fingered hand with hot magenta pink chalk on its fingertips lifts ${CAMERA} off its steel wall bracket high in the corner. The dark is a deep green.`,
      cast: [
        { file: "sheet.player.png", who: "the Beast, a huge shaggy monster" },
        { file: "sheet.villain.png", who: "the Porter, a small neat old porter in a long coat and peaked cap" },
      ],
    },
    // Act 1's close: the fear in one picture (story 5.5 and 8; LN19). One tally, his camera set down on the cage, the
    // caged thing facing the corner, and the thing in the stairwell with every eye on him.
    act1_close: {
      act: 1,
      scene: `A block of cells under white strip lights, seen from across the hall. The walls are pool-tile cyan to shoulder height with pale institutional green gloss paint above and a cream frieze; the floor is blue-grey concrete; the cell doors are slate-blue steel. In the middle, inside an open cell, the Counting Man sits hunched in a square cage of thick pale silver-grey steel bars with a hot magenta pink paper tag on a string, its back to us, its face turned to the cage's far corner and its forehead on its arm; ${CAMERA} is set down on top of the cage. The Beast crouches at the cell's open door, grinning, chalking exactly one single hot magenta pink tally mark on the door. A young woman in her twenties with dark hair tied back in a low ponytail, in a slate-blue cardigan over a pale staff shirt, sits on the floor with a fat cream binder open on her knees, looking up at him. At the far end of the block the stair door stands open, and the Thing from the Bottom is jammed in the narrow stairwell, squeezing itself up it, every one of its many eyes wide with fear and looking back at the Beast.`,
      cast: [
        { file: "sheet.player.png", who: "the Beast, a huge shaggy monster" },
        { file: "char.beast_counting.idle.png", who: "the Counting Man, a huge stooped hairless thing with ink-blue hands" },
        { file: "char.runner.idle.png", who: "the Thing from the Bottom, a low wide heap of grey hide and many cyan eyes" },
      ],
    },
  },
  // Every fight's room for the 3D redo (LN204): its own room, in its act's ground (`placeOf`), a little battle-damaged.
  // The front gate is one room, whichever way the Doorman fights there.
  places: Object.fromEntries(PIECES.filter((p, i) => PIECES.findIndex((x) => x.scene === p.scene) === i).map((p) => [`bg/case/${PREFIX}${p.key}`, placeOf(p)])),
  drawn: {
    place: "every ground is drawn in code as flat gloss colour and tile (the packet, 'Drawn in code'): a painted place came back busy with mesh and rain in the drafts",
  },
  finals: {
    drawnScale: {
      gloss: {
        // LN165 (the maintainer, 2026-12-12): his size in the frame is part of his dread. The kept lean was drawn at
        // 0.98 of the idle's height; at 0.85 of the idle's scale it stands 1.15 of the idle's height, risen over him.
        "char/beast_counting/attack": { ratio: 0.85, raw: "9cf690dff4e0", why: "LN165: the backlit lean stands risen to his full height, 1.15 of the idle's height" },
      },
    },
  },
};

/**
 * The figures' poses the tables give words for that only the 3D redo paints (LN193, LN200), so no final of them is kept
 * in this run: the fallen (LN208), the three things the style left as stand-ins, and the Counting Man's contact frame
 * (G1, 2026-12-17); and every pose of the acts' own things (A4, 2026-12-19). The client stands each in, drawn in code.
 */
export const REDO_ONLY: readonly string[] = [
  ...["fallen_dclass", "fallen_scientist", "fallen_soldier"].map((id) => `char.${id}.idle`),
  ...["beast_chair", "beast_rats", "beast_monitor"].flatMap((id) => ["idle", "attack", "hit", "defeat"].map((pose) => `char.${id}.${pose}`)),
  "char.beast_counting.contact",
  ...Object.entries(ACTS_THINGS).flatMap(([id, f]) => [...new Set(["idle", "attack", "hit", "defeat", ...Object.keys(f.poses ?? {})])].map((pose) => `char.${id}.${pose}`)),
];

/** The Beast's model sheet, passed to a card that shows him. */
const BEAST_SHEET = [{ who: "monster", file: "sheet.player.png" }] as const;

/**
 * Cards and keepsakes painted ahead of the content, for the style's sample: the pool (T4, A3) has no card yet. Each
 * is dropped here when the content holds a card or relic of its id, whose brief is then `subjects/cards.json`'s.
 */
const AHEAD_CARDS: Readonly<Record<string, { readonly subject: string; readonly sheets?: readonly { readonly who: string; readonly file: string }[] }>> = {
  hundred_days: {
    subject:
      "seen from across a long bright hall of cells, the Beast slams a small square cage of thick pale steel bars down over a hall moth as big as a dog, grinning; a hot magenta pink paper tag hangs from the cage. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors standing open, and white strip lights",
    sheets: BEAST_SHEET,
  },
  enormous_tip: {
    subject:
      "in a filing room under flat, shadowless white strip lights, the Beast, grinning, holds out an enormous hot magenta pink prize rosette to a small frightened clerk in a grey cardigan who peers out of an open filing-cabinet drawer. Cream walls, a grey-blue carpet, sage-green filing cabinets, loose paper everywhere",
    sheets: BEAST_SHEET,
  },
  last_to_leave: {
    subject:
      "at night in the rain on wet concrete at the top of a hill, seen from a distance, the Beast carries a struggling tall thin white dog back in his arms, away from an open chain-link gate striped in pale lemon yellow and slate blue. White floodlights on tall poles, rain falling through their beams, a deep night-blue sky, and far below the small pale lights of a town",
    sheets: BEAST_SHEET,
  },
  do_not_hide: {
    subject:
      "close up at the dark end of a block of cells, seen from behind and from the chest up, the Counting Man, huge, stooped and hairless, broad and heavy with a great rounded hump of a back, stands with its face pressed to the wall and its forehead resting on its bent arm, the way a child counts in hide and seek; only its back, its shoulders and its raised arm are seen, never its face. Its hide is a pale bone cream, and its hand and forearm are a deep ink blue up to the elbow. The wall is pale green tile with rows of tally marks scratched into it in pale grey. One strip light flickers above it. The dark around it is a deep green. There is no pink anywhere in this picture",
    sheets: [{ who: "thing", file: "char.beast_counting.idle.png" }],
  },
  // His camera kept on a caged thing: the rule on his page, turned round (story 5.4).
  keep_a_camera_on_it: {
    subject: `seen from across a long bright hall of cells, ${CAMERA} sits on top of a small square cage of thick pale steel bars, its lens pointed down at a hall moth as big as a dog inside the cage, who glares up at it, miserable; a hot magenta pink paper tag hangs from the cage. Behind them the Beast, grinning, waves at the camera with both hands. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors, and white strip lights`,
    sheets: [...BEAST_SHEET, { who: "moth", file: "char.beast_moth.idle.png" }],
  },
  // The shelters watch him (story 5.4, "Tonight, the whole Site").
  shut_the_door: {
    subject:
      "in an office under flat, shadowless white strip lights, a row of slate-blue steel shelter doors along a cream wall, each with a small square screen on the wall beside it, and every screen shows the same grinning plum-furred monster in a teal boilersuit waving; at the nearest door two frightened office clerks in grey cardigans pull their own door shut from the inside, peeking out at the screen. A grey-blue carpet, loose paper everywhere",
    sheets: BEAST_SHEET,
  },
  // His voice on the yard's speakers, and everything running for the gate (story 5.5, Act 3's opening).
  back_to_your_cells: {
    subject:
      "at night in the rain at the top of a hill, seen from a distance, a crowd of strange creatures of many shapes run across wet concrete toward an open chain-link gate striped in pale lemon yellow and slate blue, and every one of them looks back over its shoulder in fright at a big grey loudspeaker horn on a floodlight pole in the foreground. White floodlights with rain falling through their beams, a deep night-blue sky, and far below the small pale lights of a town. There is no pink anywhere in this picture",
  },
  // An old thing cornered by his prize (LN19; draft-1's picture, carried).
  the_prize: {
    subject:
      "seen from across a cell in the old wing with pale green gloss walls and a cream tiled floor: the Beast, beaming, holds out an enormous gleaming pale silver trophy cup with a hot magenta pink ribbon toward a tall slate-blue many-armed thing which has squeezed itself into the far corner of the cell, every arm raised to hide its face, plainly terrified of him",
    sheets: BEAST_SHEET,
  },
};
const AHEAD_RELICS: Readonly<Record<string, string>> = {
  runner_up_cup: "a small trophy cup for the runner-up: a pale silver cup with two handles on a short stem and a square base of pale grey stone, with a hot magenta pink ribbon tied round its stem in a bow. Plain, with no writing",
  keys_to_nothing: "a ring of keys to nothing: a big round steel key ring holding a dozen old keys of different shapes in pale silver and grey-green steel, with a hot magenta pink paper tag on a string",
  night_guards_cap: "a guard's peaked cap of slate blue with a plain pale silver badge, with four hot magenta pink chalk tally marks and a fifth struck across them drawn on its crown",
};

/** The data's tables, with the cards and keepsakes painted ahead of the content. */
export function artTables(ctx: TableCtx): ArtTables {
  const t = tablesFromData(ctx, art);
  const ahead: Picture[] = [
    ...Object.entries(AHEAD_CARDS)
      .filter(([id]) => !(id in ctx.content.cards))
      .map(([id, c]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject: c.subject, game: art.game, ...(c.sheets === undefined ? {} : { sheets: c.sheets }) }, ctx.recipe)),
    ...Object.entries(AHEAD_RELICS)
      .filter(([id]) => !(id in ctx.content.relics))
      .map(([id, subject]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject }, ctx.recipe)),
  ];
  return { ...t, pictures: [...t.pictures, ...ahead] };
}
