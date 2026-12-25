// Beast's art tables: what `pnpm art:catalog --game beast` paints and `pnpm art:finals --game beast` finishes
// (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The style stage (T6) wrote it for
// the kept style's sample: the hero and host, the villain, the two old things every run meets afraid of him, an enemy
// of each act and one more, Ruth, a bystander, three story pictures, and a few cards and trophies painted ahead of the
// content. The colours of each figure are the style packet's (`docs/yard/beast/style/packet-gloss.md`, "Character
// colours"); a figure's `look` here is its shape alone.
//
// The ids are the story's keys where it gives one (`player`, `villain`, `keeper`, `runner`), and the pool's
// for every enemy of content (`beast_counting` is the story's `boss-1`). The style stage's kennel dog, fence walker and
// SCP-2662 keep its ids, their kept pictures under them; Act 3's pool names each (`beast_a3_<key>`) with
// the same words, until the art stage moves the pictures to the pool's ids.
//
// A4 (the acts rough, 2026-12-19) adds every thing and person the three acts' authors put in the pool, as words for
// the 3D redo (`ACTS_THINGS`; LN193), and gives every fight's room its act's ground (`placeOf`).
//
// Every ground is drawn in code (the packet, "Drawn in code"), so no place is painted.
//
// T7 (the slice, 2026-12-11) adds the things the slice's first plays meet that the style stage did not paint: the drain
// hands, a cold open in three, and the thing with a thousand eyes, the worked example's Hard fight (synthesis 9); the
// office guard caged, since the Site Security is drawn as him; and the intro's second picture. LN28 has each old thing's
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

/** SCP-2662 (story 5.5), the story's `runner`: the style's figure, and Act 3's thing of the road. */
const RUNNER_FIGURE: FigureData = {
  name: "SCP-2662",
  kind: "SCP-2662, the biggest and oldest thing in the site",
  noun: "figure",
  look: "Four metres of grey-green giant stooping in the road, wet hide, small tired eyes, today's newspaper under one arm. Strangers keep breaking in to worship it, and all it wants is to be left alone. The large thing is the twenty tentacles on its back. They spread across the whole row, so whatever you throw at the others hits one of them. In the cage it turns its back and puts the newspaper up. It is the only one here who is glad of the door.",
  from: "idle",
  wide: true,
  act: 2,
  height: 1.3,
  poses: {
    idle: `stoops, and tries to read; ${LEFT}`,
    attack: `every tentacle on his back thrown out toward screen-left at once, his head down; ${LEFT}`,
    hit: "all the tentacles flinch together; still facing screen-left",
    defeat: CAGED("turns its back and puts the newspaper up, It is the only one here who is glad of the door"),
  },
};
const KENNEL_DOG: FigureData = {
  name: "Foxhound",
  kind: "a Foxhound, one of the dogs of MTF Epsilon-11, Nine-Tailed Fox",
  noun: "dog",
  look: "A black shepherd on four feet, hip-high to the men, in an armoured vest with the white fox and a small lamp. Never upright. The large thing is its open jaws, with the steel muzzle hanging from one strap. Each bark goes out as a ring with the noise of your card. In the cage it takes the lowest bar in its teeth and pulls. The last one outside sits with its head up and watches the cage.",
  from: "idle",
  act: 3,
  height: 0.55,
  poses: {
    idle: `both ears turn to every sound you make; ${LEFT}`,
    attack: `springing toward screen-left on its front feet, its jaws wide open; ${LEFT}`,
    hit: "jumps straight up and comes down low; still facing screen-left",
  },
};

const FENCE_WALKER: FigureData = {
  name: "SCP-3008-2",
  kind: "SCP-3008-2, one of the staff of the endless furniture store",
  noun: "figure",
  look: "One of the staff of the endless furniture store, polite the whole time: yellow shirt, blue trousers, a name badge with nothing on it, a smooth head with no face. The large thing is its legs, twice as long as they should be, so that it stands three metres tall, looks over your wall and lifts one leg across. In the cage it stoops under the roof with one shoe already on the top bar, for as long as the wall is too low for it.",
  from: "idle",
  wide: true,
  act: 3,
  height: 1.28,
  poses: {
    idle: `hands folded, head on one side, at your service; ${LEFT}`,
    attack: `one leg twice as long as it should be coming down toward screen-left, its hands held out politely; ${LEFT}`,
    hit: "bows from the waist; still facing screen-left",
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
 * kennel dog, fence walker and SCP-2662 take the style's figures' words; their kept pictures are under the
 * style's ids (`kennel_dog`, `fence_walker`, `runner`) until the art stage moves them, as G1 moved the pool's.
 */
const ACTS_THINGS: Readonly<Record<string, FigureData>> = {
  // Act 1 (story 7.1).
  beast_third_chair: actThing({
    name: "Fox Breacher", act: 1, height: 0.96, noun: "man",
    kind: "Fox Breacher, one of MTF Epsilon-11, Nine-Tailed Fox",
    look: "The broadest Fox: the same kit and lenses under a padded blast collar, thick forearm guards, one side of his helmet scorched. He carries a two-handed steel ram, longer than he is wide, its red paint worn to bare metal at the front, and holds it swung back for as long as a door can still shut without him. In the cage he swings it at the hinges, as regular as a clock.",
    idle: `rocks the ram, as if a door were already in front of him; ${LEFT}`,
    caged: "swings it at the hinges, as regular as a clock",
  }),
  beast_captain: actThing({
    name: "Fox Captain", act: 1, height: 0.96, noun: "man",
    kind: "Fox Captain, one of MTF Epsilon-11, Nine-Tailed Fox",
    look: "The only bare face in the squad: about fifty, grey crop, broken nose, headset, the same kit worn hard. He carries a signal baton as long as his forearm, lit red. It is the one bright light among them, so you find him in any row. In the cage he stands in the middle with the baton up. Each time it comes down, everyone in there puts a shoulder to the bars.",
    idle: `baton low, counting heads with two fingers; ${LEFT}`,
    caged: "stands in the middle with the baton up, Each time it comes down, everyone in there puts a shoulder to the bars",
  }),
  beast_shoes: actThing({
    name: "SCP-966", act: 1, height: 0.8, noun: "figure",
    kind: "SCP-966, an SCP",
    look: "Hairless, starved and up on its toes, a head shorter than a soldier, a long face full of needle teeth, five claws on each hand as long as kitchen knives. It is drawn in the green grain of a night camera: whole while your next card finds it, a faint outline while it would miss. A pair takes turns, so you never see both at once. In the cage it draws its claws along the bars, in the picture for one card and gone for the next.",
    idle: `stands quite still, then stands a step to the side; ${LEFT}`,
    caged: "draws its claws along the bars, in the picture for one card and gone for the next",
  }),
  beast_tapper: actThing({
    name: "SCP-650", act: 1, height: 0.86, noun: "figure",
    kind: "SCP-650, an SCP",
    look: "A smooth black statue the size of a person, with no face and no hands, its arms and legs running out to blunt points. It is polished where SCP-173 is rough. It carries nothing. The large thing is the pose: a new one each turn, and nobody ever sees it move. In the cage it stands with both points out between the bars, in another pose each time you look.",
    idle: `leans over your shoulder, crouches at your feet or sits with its back to you, another each turn; ${LEFT}`,
    caged: "stands with both points out between the bars, in another pose each time you look",
  }),
  beast_gold: actThing({
    name: "SCP-738", act: 1, height: 0.93, noun: "figure",
    kind: "SCP-738, an SCP",
    look: "Whoever sits at this desk sees somebody he can't refuse, and the Beast sees a sponsor: a man of fifty in a red and gold suit with a very good smile, behind mahogany, brass and purple velvet. The large thing is his arm, much too long, which holds your own card out to you across the desk between two fingers. A quill writes the bill by itself, and the paper gets longer each time you play the card again. In the cage he offers the others a price for the way out.",
    idle: `leans over the desk with your card held out; ${LEFT}`,
    caged: "offers the others a price for the way out",
  }),
  beast_twin: actThing({
    name: "SCP-303", act: 1, height: 1.05, noun: "figure",
    kind: "SCP-303, an SCP",
    look: "Starved and red-brown, without eyes, and seen only round the edge of a lit steel door frame, which stays as it is today: a mouth, one long hand, a knee. The plate shows the number alone, since its name on the wiki is the Doorman. The large thing is the mouth, which fills the whole head and has ordinary human teeth, far too big. In the cage it leans out of its frame behind the bars. If only one of the two is in there, the frame outside stays lit, and that is where it will step out.",
    idle: `wheezes, and the fingers shift on the frame; ${LEFT}`,
    caged: "leans out of its frame behind the bars, If only one of the two is in there, the frame outside stays lit, and that is where it will step out",
  }),
  beast_old_wing: actThing({
    name: "SCP-4975", act: 1, height: 1.22, noun: "figure",
    kind: "SCP-4975, an SCP",
    look: "Long and thin, grey hide as hard as horn, folded up under the ceiling, with a beak and arms that run out to points without hands. The large thing is the neck, whose bones turn one after another with a loud click. While it winds up it clicks, and when the clicking stops it strikes. In the cage it stands bent under the roof and lays its beak on the newest bar. This turn's bars stand pale beside the old ones, as they do today.",
    idle: `turns its neck bone by bone: click, click; ${LEFT}`,
    caged: "stands bent under the roof and lays its beak on the newest bar, This turn's bars stand pale beside the old ones, as they do today",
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
    name: "Red Right Hand", act: 2, height: 1.03, noun: "man",
    kind: "Red Right Hand, one of MTF Alpha-1, Red Right Hand",
    look: "The O5 Council's own: tall and slim, black armour with no name, number or patch, and a smooth black face plate without eyes. His right arm is blood red to the elbow. It holds a net gun out in front of him, its mouth as wide as a dustbin lid, and your cards hang in the net below it where you can count them. In the cage he takes one bar in the red hand and slowly bends it.",
    idle: `stands quite still, Only the net with your cards turns; ${LEFT}`,
    caged: "takes one bar in the red hand and slowly bends it",
  }),
  beast_a2_clerk: actThing({
    name: "Law's Left Hand", act: 2, height: 0.7, noun: "man",
    kind: "Law's Left Hand, one of MTF Omega-1, Law's Left Hand",
    look: "The Ethics Committee's marksman, a lean man of fifty down on one knee: long pale grey coat over a thin vest, reading glasses, the face of somebody who has heard every excuse. He has a long rifle, with a white glove on his left hand at the trigger. Its red beam ends on the cards you still hold, one dot on each card that will cost you. In the cage he looks every bar over through the scope, then kicks the lowest hinge.",
    idle: `on one knee, the dots going from card to card in your hand; ${LEFT}`,
    caged: "looks every bar over through the scope, then kicks the lowest hinge",
  }),
  beast_a2_typewriter: actThing({
    name: "Sound Man", act: 2, height: 0.91, noun: "man",
    kind: "Sound Man, one of MTF Eta-11, Savage Beasts",
    look: "Short and square in the charcoal kit, steel ear defenders as big as fists, a throat microphone, no mouth showing. He carries a flat loudspeaker dish a metre across, strapped to his chest and held in both hands. It lights up as loud as your loudest card this turn, and stays dark if you made no noise. In the cage he holds the dish against the bars, turned up, until the bolts walk.",
    idle: `one hand on an ear, the dish turning after you; ${LEFT}`,
    caged: "holds the dish against the bars, turned up, until the bolts walk",
  }),
  beast_a2_lab_rat: actThing({
    name: "Forget-Me-Not", act: 2, height: 0.91, noun: "man",
    kind: "Forget-Me-Not, one of MTF Epsilon-7, Forget Me Nots",
    look: "Slim, in plain grey-green, with a face nobody would remember and a small blue flower on the shoulder. He wears a steel collar with a needle in it, fed from a large bottle of milky blue on his back. The bottle never gets emptier, because he can do this every turn. His orders are written on his glove. In the cage he tries the bars one by one, loses count and starts again.",
    idle: `reads his orders off his glove as if for the first time; ${LEFT}`,
    caged: "tries the bars one by one, loses count and starts again",
  }),
  beast_a2_specimen: actThing({
    name: "Maz Hatter", act: 2, height: 0.98, noun: "man",
    kind: "Maz Hatter, one of MTF Beta-7, Maz Hatters",
    look: "A grown man in a sealed yellow hazard suit, taped at wrists and ankles, as heavy and slow as a diver. The helmet is a glass-fronted drum, lit from inside, with a tired, worried face in it. With two in the cage he holds up two fingers. In the cage he checks the next man's seals, then both put their backs to the same bar.",
    idle: `the glass fogs up and clears as he breathes; ${LEFT}`,
    caged: "checks the next man's seals, then both put their backs to the same bar",
  }),
  beast_a2_masked: actThing({
    name: "Fire Eater", act: 2, height: 0.98, noun: "man",
    kind: "Fire Eater, one of MTF Epsilon-9, Fire Eaters",
    look: "Today's Masked Man, kept: tall, long grey fire coat scorched at the hem, pale gas mask. New are the height and his unit's patch. He carries a cutting lance with a blue flame, and the gas bottle for it on his back. The dial on the bottle shows full or empty: he has gas for one cell. In the cage he puts the lance down and takes the crowbar to the hinges.",
    idle: `the flame turned low, his mask towards the last cell you shut; ${LEFT}`,
    caged: "puts the lance down and takes the crowbar to the hinges",
  }),
  beast_a2_head: actThing({
    name: "Dr. Gears", act: 2, height: 0.98, noun: "man",
    kind: "Dr. Gears, of the Foundation",
    look: "Tall and quite bald, in a plain grey suit with a Foundation badge, a face on which nothing has moved for years. No white coat, because that is the Researcher. He has a thick grey file under one arm. His other hand comes up flat towards you while you can aim no card. In the cage he looks at his watch and opens the file again.",
    idle: `reads, and turns a page; ${LEFT}`,
    caged: "looks at his watch and opens the file again",
  }),
  beast_a2_vents: actThing({
    name: "SCP-058", act: 2, height: 0.95, noun: "figure",
    kind: "SCP-058, an SCP",
    look: "A bull's heart grown to the size of the bull, black-red, wet and beating, on four long jointed legs, with four spined cords whipping round it. The large thing is the sting at its back, longer every turn as its hit goes 5, 10, 15, 20. On top are two open valves, one for each card that still reaches it. Each card you play shuts one. In the cage it winds its cords round three bars at once and pulls.",
    idle: `beats, shifts on its legs and never stops talking, in the deep voice of an old Englishman; ${LEFT}`,
    caged: "winds its cords round three bars at once and pulls",
  }),
  beast_a2_white: actThing({
    name: "D-9341", act: 2, height: 0.5, noun: "man",
    kind: "D-9341, of the Foundation",
    look: "Today's body from the White Room, kept: chalk white, folded up, no face left, worn-down fingers. New are the rags of a D-class jumpsuit washed white, with 9341 on the chest. He carries nothing. The large thing is his tally of ninety-nine days, scored over the wall and on over his own arms and scalp. In the cage he sets his whole back against the door and pushes harder than any soldier on the floor: he has done this before.",
    idle: `sits facing the door and counts under his breath; ${LEFT}`,
    caged: "sets his whole back against the door and pushes harder than any soldier on the floor: he has done this before",
  }),
  beast_a2_quiet: actThing({
    name: "●●|●●●●●|●●|●", act: 2, height: 1.12, noun: "figure",
    kind: "●●|●●●●●|●●|●, an SCP",
    look: "SCP-2521, which comes for whatever is said or written about it, so its plate shows these signs and never the number, as its entry does. A flat black figure three metres tall, faceless, bent under the ceiling, long strands trailing from its back. The large thing is its arms, which reach the floor, close round each of your sound waves and draw it in. In the cage it holds its arms out between the bars with the palms up, waiting for a sound.",
    idle: `the strands move as if under water, without a sound; ${LEFT}`,
    caged: "holds its arms out between the bars with the palms up, waiting for a sound",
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
    name: "SCP-049", act: 2, height: 1.12, noun: "doctor",
    kind: "SCP-049, a tall figure in a plague doctor's dress who believes he cures people of the Pestilence",
    look: "A tall plague doctor whose face is a bone-white bird mask with round dark lenses and a long hooked beak. His wide-brimmed black hat sits over a hood. A short cape, brass clasps and a luminous blue-green vial break up the deep folds of his floor-length black robe. One black glove holds a leather doctor's bag, and one gloved finger is held out",
    idle: `tilting his head like a bird, studying the Beast over his raised glove, ${LEFT}`,
    contact: `reaching very deliberately toward screen-left with one gloved fingertip, his bag swinging behind him, ${LEFT}`,
    caged: "standing very straight in the cage with his bag at his feet, washing his gloved hands over and over",
    fits: TALL_CAGE,
  }),
  beast_a2_patient: actThing({
    name: "SCP-049-2", act: 2, height: 0.92, noun: "man",
    kind: "one of the office staff SCP-049 says he has cured, up and walking about",
    look: "An office worker gone grey, standing straighter than anybody stands. Both his eyes are shut and sewn to his cheeks in thick black stitches, and his mouth is one shut line. A white shirt open at the neck on a long sewn seam, a red tie pulled round, dark trousers, one black shoe and one bare foot. The top of his head is sewn on again, one sleeve is torn off at the elbow, and from there that arm is somebody else's",
    idle: `standing quite still and straight with his arms at his sides, ${LEFT}`,
    contact: `both arms straight out level in front of him, his head up and his face as still as before, ${LEFT}`,
    caged: "standing with his sewn eyes and both hands to the bars, quite still",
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
  beast_a3_kennel_dog: { ...KENNEL_DOG, poses: { ...KENNEL_DOG.poses, defeat: CAGED("takes the lowest bar in its teeth and pulls, The last one outside sits with its head up and watches the cage") } },
  beast_a3_crawler: actThing({
    name: "Mole Rat", act: 3, height: 0.4, noun: "man",
    kind: "Mole Rat, one of MTF Zeta-9, Mole Rats",
    look: "The smallest man of them all, flat on his belly on his elbows: tight grey tunnel suit white with dust, knee and elbow plates, a breather. The lamp on his forehead, as big as his face, lights a strip of floor in front of him. While there are bars to spare, it rests on the gap he will go through. In the cage he breathes out, turns his head sideways and feeds one shoulder between two bars.",
    idle: `up on his elbows, the beam going along the floor; ${LEFT}`,
    caged: "breathes out, turns his head sideways and feeds one shoulder between two bars",
  }),
  beast_a3_fence_walker: { ...FENCE_WALKER, poses: { ...FENCE_WALKER.poses, defeat: CAGED("stoops under the roof with one shoe already on the top bar, for as long as the wall is too low for it", TALL_CAGE) } },
  beast_a3_big_moth: actThing({
    name: "Angle Grinder", act: 3, height: 0.95, noun: "man",
    kind: "Angle Grinder, one of MTF Theta-90, Angle Grinders",
    look: "A welder in armour: leather apron over the plates, gauntlets, a black welding mask with one lit green window. He carries a two-handed grinder with a disc as wide as his chest. While anyone is in your cage, the disc is on your bars and throws a fan of sparks. In the cage he changes the disc and carries on from the other side.",
    idle: `runs the disc up and lets it die; ${LEFT}`,
    caged: "changes the disc and carries on from the other side",
  }),
  beast_a3_storm_arm: actThing({
    name: "Field Medic", act: 3, height: 0.91, noun: "man",
    kind: "Field Medic, one of MTF Nu-7, Hammer Down",
    look: "Steel-grey kit, a white cross on helmet and back, a trauma pack open down his front. He has a yellow rescue line on a winch at his belt. Its hook is already on whoever ran in last, so you see who comes out before you end your turn. Two Medics have two lines, on the last two. In the cage he bandages whoever is worst off before he touches a bar. A Medic still outside has a hook in his belt.",
    idle: `kneels with the line in his hands; ${LEFT}`,
    caged: "bandages whoever is worst off before he touches a bar, A Medic still outside has a hook in his belt",
  }),
  beast_a3_gate_guard: actThing({
    name: "Hammer Down", act: 3, height: 1.15, noun: "man",
    kind: "Hammer Down, one of MTF Nu-7, Hammer Down",
    look: "The biggest human in the game, as broad as a door, in steel-grey bomb-disposal plate with NU-7 in white on the chest. His face shield is flat and bare, because that is where SCP-035 sits when it wears him. He carries a sledgehammer with a head like an anvil. It rests on the floor while your bars still count, and is up on his shoulder as soon as anyone is in the cage. In the cage he hits the same bar once a second.",
    idle: `both hands on the end of the handle; ${LEFT}`,
    caged: "hits the same bar once a second",
  }),
  beast_a3_extra_dog: actThing({
    name: "SCP-023", act: 3, height: 0.74, noun: "dog",
    kind: "SCP-023, an SCP",
    look: "A shaggy black dog as tall at the shoulder as a man's chest. It has no vest and no collar, so nobody takes it for a Foxhound. The large thing is its eye sockets. They burn orange, smoke, light the floor in front of it and stay on you wherever you point. In the cage it sits down again, facing you.",
    idle: `sits bolt upright, A little ash falls from its coat; ${LEFT}`,
    caged: "sits down again, facing you",
  }),
  beast_a3_pole: actThing({
    name: "SCP-076-2", act: 3, height: 1.0, noun: "figure",
    kind: "SCP-076-2, an SCP",
    look: "Able: a lean man of nearly two metres with black hair and grey eyes, bare to the waist, leering faces tattooed over chest, arms and throat. He stands at the foot of the flagpole. He carries a black sword as long as he is, which he pulls out of the air. It has no shine at all, as if it were cut out of the picture. In the cage he cuts at one bar, always in the same place.",
    idle: `leans on the flagpole with the sword on his shoulder, bored; ${LEFT}`,
    caged: "cuts at one bar, always in the same place",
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
  // The small fry (2026-12-24): lesser-known numbers for the first hallways, each with one odd fact of its page. Built as
  // figures of the 3D cast (client/skin/fodder).
  beast_balloons: actThing({
    name: "SCP-4743", act: 1, height: 0.88, noun: "heap of balloons",
    kind: "SCP-4743, party balloons that fly like starlings",
    look: "A floating heap of about thirty ordinary latex balloons that holds the shape of one circus animal, a seal in blues, a tiger in orange and dark red, or an elephant in greens and yellows. No strings, no faces, no print. Every balloon moves a beat after its neighbour.",
    idle: `turns and breathes as a flock does; ${LEFT}`,
    caged: "lies flat under the roof, looking for a gap",
  }),
  beast_hut: actThing({
    name: "SCP-3168", act: 1, height: 0.5, noun: "house",
    kind: "SCP-3168, a house that hatched from a hen's egg",
    look: "A real small building of boards, brick and nails on two living hen's legs, a third of its height. No head, no wings and no eyes. Lamps burn inside. Three of them are three buildings: a ranch house with a garage, a log lodge with a steep roof, and a little cathedral with a dome.",
    idle: `lifts a foot, sets it down and turns with a jerk; ${LEFT}`,
    caged: "stands with its lamps on and its front door open, a bar half way in",
  }),
  beast_gorilla: actThing({
    name: "SCP-3092", act: 1, height: 0.46, noun: "stuffed gorilla",
    kind: "SCP-3092, a stuffed gorilla that thinks it's at war",
    look: "A stuffed gorilla of grey-brown felt on all fours, much mended with black thread and odd patches, cotton coming out at a shoulder, glitter in the felt, two plain black buttons for eyes and a dead serious look. One has a forked slingshot, the other a red bucket.",
    idle: `lies flat behind something far too small to hide it; ${LEFT}`,
    caged: "plays dead with one eye open",
  }),
  beast_king: actThing({
    name: "SCP-6409", act: 1, height: 0.36, noun: "bowling ball",
    kind: "SCP-6409, a bowling ball that thinks it's a king",
    look: "A black polished bowling ball with three curved blue lines and three finger holes that must not read as a face, knee-high to a man. It thinks it's a king, and nobody else can tell.",
    idle: `rocks a finger's breadth to and fro; ${LEFT}`,
    caged: "rolls at the bars, back, and at them again",
  }),
  beast_pin: actThing({
    name: "Bowling Pin", act: 1, height: 0.42, noun: "bowling pin",
    kind: "a bowling pin of SCP-6409's",
    look: "A white bowling pin, chipped and scratched, with a red ring at its neck. One of the four is dented, one has tape round its belly, one is a finger shorter and one is new.",
    idle: `stands stock-still in its line; ${LEFT}`,
    caged: "stands in a row with the others",
  }),
  beast_lizard: actThing({
    name: "SCP-1779", act: 1, height: 0.32, noun: "lizard", wide: true,
    kind: "SCP-1779, a lizard that eats coins",
    look: "A long low lizard with smooth bare skin the dull green of old copper and a collar of bright round coins laid over each other like scales. It sits by a heap of coins. A heavy jaw, big yellow eyes, short strong legs, a tail as long as the rest of it, and what it ate shining through the skin of its belly.",
    idle: `lies curled round a little heap of coins and counts them; ${LEFT}`,
    caged: "gnaws at a bar",
  }),
  beast_penguin: actThing({
    name: "SCP-7598", act: 1, height: 0.5, noun: "penguin",
    kind: "SCP-7598, a polite penguin that explodes",
    look: "An ordinary Magellanic penguin, true to nature: a black back, a white front with two black bands across it, bare pink skin over the eyes and a metal tag round its left foot. No fuse, no bomb and no mad eyes: nothing on it gives away what it does.",
    idle: `waddles two steps, looks up and tilts its head; ${LEFT}`,
    caged: "stands at the bars and coos at whoever comes past",
  }),
  beast_scout: actThing({
    name: "SCP-3198", act: 1, height: 0.5, noun: "tiny task force", wide: true,
    kind: "SCP-3198, a task force as high as a hand",
    look: "An armoured four-wheeled car as long as a man's forearm, with a heavy gun or a long whip aerial on its roof and yellow headlamps, four round-eyed soldiers on foot beside it in khaki with green helmets too big for them, and a low wall of a child's coloured wooden blocks they have put up in front.",
    idle: `two keep watch over the wall while the car creeps forward and back; ${LEFT}`,
    caged: "builds its wall again and aims out",
  }),
  // Act 2's of them, and Act 3's.
  beast_a2_gull: actThing({
    name: "SCP-3586", act: 2, height: 0.46, noun: "gull",
    kind: "SCP-3586, a gull out of which gulls come",
    look: "An ordinary common gull, true to nature: a white head and breast, a grey back, black wing tips with a white spot, a thin yellow-green beak and legs, and a dark eye. The first one has a tracking tag round one ankle and the others have none.",
    idle: `walks up and down and looks at his hand of cards with one eye; ${LEFT}`,
    caged: "swells, and one more bursts out of it and squeezes the others against the bars",
  }),
  beast_a2_suit: actThing({
    name: "SCP-4723", act: 2, height: 0.92, noun: "man in a suit",
    kind: "SCP-4723, a cat everybody takes for a man in a suit",
    look: "A man in a business suit with a small pistol, and at his shins what is really there: a house cat with the same pistol in its mouth. The man is only a picture and throws no shadow. Each suit has the colour of its cat: smoke grey for a Persian, blue-grey for a Russian Blue, cream for a Siamese.",
    idle: `stands with folded hands while the cat washes a paw; ${LEFT}`,
    caged: "stands with both hands on the bars",
  }),
  beast_a3_scrap: actThing({
    name: "SCP-1661", act: 3, height: 1.05, noun: "flying heap of scrap",
    kind: "SCP-1661, aircraft parts that fly round one squid's eye",
    look: "Pieces of aeroplane hanging in the air at the height of his head, put together by somebody who has only heard of aeroplanes, and in the middle one wet living squid's eye a size too big. Two thin arms with too many small fingers hold pliers and a cutter with a red point. One is built on a bent propeller, one on a wheel, one on a wing tip with a red lamp.",
    idle: `hangs and tips while the eye goes from bolt to bolt; ${LEFT}`,
    caged: "feels along the hinges, tries each screw and turns none",
  }),
  // Fourteen more numbers of the wiki (2026-12-24), figures of the 3D cast as well (client/skin/scps).
  beast_squonk: actThing({
    name: "SCP-9192", act: 1, height: 0.36, noun: "weeping pig",
    kind: "SCP-9192, a pig that cries itself into a puddle",
    look: "A small pig, knee-high to the Beast, in a grey-pink skin two sizes too big that hangs in folds over its ankles and brow, full of warts and moles. The two left feet are webbed and the right ones are trotters. Small red-rimmed eyes, always weeping, and a wet floor round it.",
    idle: `sits facing the wall and sobs, one webbed foot over its eyes; ${LEFT}`,
    caged: "sobs, and whoever stands beside it lifts a wet foot",
  }),
  beast_a2_robot: actThing({
    name: "SCP-1370", act: 2, height: 0.52, noun: "small robot",
    kind: "SCP-1370, a small robot that has declared war on everybody",
    look: "A robot a metre high, put together from old housings and tools: a grey box, one yellow drill body, a red cable, one foot a flat-iron. Its head is a voltmeter soldered on upside down, so that the dial looks like a friendly smile. A speaker in the chest, pincers for hands. It leans, always.",
    idle: `shakes a pincer at each of the others in turn; ${LEFT}`,
    caged: "tells everybody they are its prisoners",
  }),
  beast_a2_brass: actThing({
    name: "SCP-531", act: 2, height: 0.44, noun: "brass cat",
    kind: "SCP-531, a guard cat of solid brass",
    look: "A seated cat of solid polished brass, stylised and bolt upright, ears up, a little higher than the Beast's knee. Its eyes are inlaid tiger-eye stones that seem to shine and give no light. The floor under it is cracked by its weight. No collar and no writing.",
    idle: `is never seen to move; ${LEFT}`,
    caged: "sits and stares at the other one",
  }),
  beast_a2_ink: actThing({
    name: "SCP-2303", act: 2, height: 1.0, noun: "blot of ink",
    kind: "SCP-2303, printer's ink that walks",
    look: "Oily press ink in cyan, magenta, yellow and black that never quite mix, up on the wall as flat and symmetrical as a sheet folded over wet ink, so that one nearly sees a face. As high as the Beast. No eyes of its own.",
    idle: `lies flat on the wall, one blot folding into the next; ${LEFT}`,
    caged: "whoever is beside it goes pale from the feet up",
  }),
  beast_a2_grub: actThing({
    name: "SCP-7416", act: 2, height: 0.86, noun: "grub", wide: true,
    kind: "SCP-7416, an enormous grub that knows every law",
    look: "The front half of an enormous grub under thick pinkish blubber, wet with slime, as wide as the corridor. Three black eyes on each side of its head, and round a complicated mouth four long feelers it uses as hands. One holds a rule book, one turns the page, one points at the line and one is raised for silence.",
    idle: `leafs through its book and hums, slow waves going down its body; ${LEFT}`,
    caged: "reads the house rules to whoever is squeezed beside it",
  }),
  beast_a2_hawk: actThing({
    name: "SCP-4384", act: 2, height: 0.98, noun: "hawk",
    kind: "SCP-4384, a young hawk with nothing inside it but noise",
    look: "A young red-tailed hawk, true to nature: a brown back, a pale speckled breast, yellow feet, still a little fluffy, about half a man high, stock-still on top of a loudspeaker. Where a noise reaches it, its feathers ripple outwards in rings as water does.",
    idle: `sits stock-still, with one slow blink; ${LEFT}`,
    caged: "finds the highest place and begs like a chick",
  }),
  beast_a2_hider: actThing({
    name: "SCP-9404", act: 2, height: 1.3, noun: "thing that hides",
    kind: "SCP-9404, a thing nobody has ever seen all of",
    look: "A mass of shaggy brown-black fur up to the ceiling behind somebody much too small to hide it: long claws round one edge, fur above, a row of teeth, and never a face.",
    idle: `leans a little further out from behind its neighbour, and back; ${LEFT}`,
    caged: "stands behind whoever is in there, or behind one bar",
  }),
  beast_a2_snake: actThing({
    name: "SCP-8647", act: 2, height: 1.05, noun: "snake of doors",
    kind: "SCP-8647, a snake made of doors",
    look: "A thick snake whose every joint is another door: steel cell doors, office doors with frosted glass, a red fire door, a lift gate, each hung on the next, one narrow cupboard door at the tail. Its head is a double door that opens on nothing. No eyes, and no numbers on the doors.",
    idle: `crawls on the spot, its doors swinging a little; ${LEFT}`,
    caged: "tries the lock, very gently",
  }),
  beast_a3_squid: actThing({
    name: "SCP-7566", act: 3, height: 0.96, noun: "door with a squid behind it",
    kind: "SCP-7566, a land squid that wears a door",
    look: "A door standing by itself where no door belongs, and behind it a pale squid, mother-of-pearl where light falls on it: thick arms come round the edges, and two short heavy forelegs carry it. Three of them are three doors: a grey one with a wired window, a blue office door, a white one with a push bar.",
    idle: `stands there and is a door; now and then a knock; ${LEFT}`,
    caged: "knocks politely before each push",
  }),
  beast_a3_corgi: actThing({
    name: "SCP-3097", act: 3, height: 1.1, noun: "enormous corgi", wide: true,
    kind: "SCP-3097, a Welsh corgi as big as a delivery van",
    look: "A Welsh corgi, true in every proportion and as big as a delivery van: legs as thick as tree trunks, ears like sails, an honest, confused face, and a torn loading harness. Three are told apart by the coat: red and white, sable, black and tan.",
    idle: `pants, its tail going; ${LEFT}`,
    caged: "turns round three times, with everybody else against the bars",
  }),
  beast_a3_goat: actThing({
    name: "SCP-1175", act: 3, height: 1.15, noun: "metal skeleton with a goat's skull",
    kind: "SCP-1175, a metal statue that wakes up at night",
    look: "A human skeleton with a goat's skull and horns, two and a half metres tall, welded together out of rusty iron, dull steel and brass, the seams thick and plain to see, one foot still bolted to a piece of its concrete base. Its eyes are holes. Each carries another weapon: a staff, a glaive, two short swords, two reworked sickles.",
    idle: `a statue, and only its head turns after him; ${LEFT}`,
    caged: "hits only the newest bar",
  }),
  beast_a3_gator: actThing({
    name: "SCP-3579", act: 3, height: 0.36, noun: "alligator", wide: true,
    kind: "SCP-3579, an alligator that comes out of any puddle",
    look: "A full-grown American alligator, long and low, a heavy, wet, true animal, coming up out of a puddle a finger deep with the back half of it still in there. Every one is the same animal to the last scale: the same chipped tooth, the same scar over the left eye.",
    idle: `lies there, and all of them turn their heads together; ${LEFT}`,
    caged: "lies on the others like a roof tile, and they push as one",
  }),
  beast_a3_truck: actThing({
    name: "SCP-3899", act: 3, height: 1.3, noun: "black truck", wide: true,
    kind: "SCP-3899, a black truck that comes only at night",
    look: "A black long-nosed truck backing out of a cloud of black smoke, chrome gone dull: a tall grille, two lamps too bright, and in the cab the outline of a heavy man in a peaked cap. Never his face, no badge and no lettering.",
    idle: `idles, and shakes a little; ${LEFT}`,
    caged: "stands wedged at a slant, its trailer in the air and the cab lamp on",
  }),
  beast_a3_crab: actThing({
    name: "SCP-1568", act: 3, height: 1.0, noun: "hermit crab in a boat", wide: true,
    kind: "SCP-1568, a hermit crab that lives in a fishing boat",
    look: "A blue-green hermit crab with a white wooden fishing boat with a red stripe on its back for a shell, algae and barnacles all over it. Its claws are far too long and bend like arms. Eyes on stalks that look into the cage.",
    idle: `measures things with one claw, then its boat; ${LEFT}`,
    caged: "turns round until it fits",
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
      name: "D-Class",
      kind: "D-Class, of the Foundation",
      noun: "man",
      look: "An ordinary thin man with a shaved head, in an orange jumpsuit a size too big and canvas slip-ons. Three in a room are three different people. His hands are empty, and an open handcuff hangs from one wrist. The large thing is his number, D- and four digits in black across chest and back, a different one on each. In the cage he shakes two bars with both fists. Once the door is shut he sits down with his hands on his head, as he was taught.",
      from: "idle",
      height: 0.85,
      anchor: "body",
      poses: {
        idle: `leans towards the way out and looks over his shoulder for somebody to follow; ${LEFT}`,
        attack: `in the middle of a blow toward screen-left; ${LEFT}`,
        hit: "arms over his head, one step back; still facing screen-left",
        defeat: CAGED("shakes two bars with both fists, Once the door is shut he sits down with his hands on his head, as he was taught"),
      },
    },
    // The Site Security of Act 1's pool is the style's office guard (packet section 7), his pictures kept; his colour line
    // is under the pool's name (the packet's copy in style/, G1 2026-12-17).
    beast_guard: {
      name: "Site Security",
      kind: "Site Security, of the Foundation",
      noun: "man",
      look: "A grown man in real kit: navy fatigues, a plate vest with SECURITY across it in white, helmet, goggles down, balaclava. No skin shows. He carries a steel catch pole half as long again as he is tall, with a hoop and net on one end and a hook on the other. The hook points at your cage's door, because that is what he shuts it with. In the cage he puts the pole out between two bars and feels for the catch with the hook.",
      from: "idle",
      height: 1.09,
      poses: {
        idle: `feet apart, the pole across his body, the hook towards your door; ${LEFT}`,
        attack: `in the middle of a blow toward screen-left; ${LEFT}`,
        hit: "the pole jumps up and knocks on his helmet; still facing screen-left",
        // The Site Security is drawn as him (T7), and a shut cell keeps its things on the stage in their cages (2.8).
        defeat: CAGED("puts the pole out between two bars and feels for the catch with the hook"),
      },
    },
    // A cold open in three (story 7.1, *The Drain*): grey hands up out of the drain in his floor, feeling for ankles. A
    // small thing, not an old one: it is not afraid of him, and it is no person (no body, no face).
    beast_hands: {
      name: "Fox Shield",
      kind: "Fox Shield, one of MTF Epsilon-11, Nine-Tailed Fox",
      noun: "man",
      look: "The first task force man you meet: charcoal kit, plate carrier, helmet with four green night lenses, balaclava, a white fox with nine tails on the shoulder. He carries a black ballistic shield as tall as he is, with a narrow window and claw marks down the front. His free arm is stretched back across whoever he is holding. In the cage he wedges the shield between two bars and leans on it.",
      from: "idle",
      height: 0.89,
      poses: {
        idle: `down behind the shield, one arm back across the man behind him; ${LEFT}`,
        attack: `in the middle of a blow toward screen-left; ${LEFT}`,
        hit: "the shield bangs against his helmet and he slides back a foot; still facing screen-left",
        defeat: CAGED("wedges the shield between two bars and leans on it"),
      },
    },
    // The worked example's Hard fight (synthesis 9; story 7.1, *A Thousand Eyes*: "If I can't see him, he isn't there."):
    // an old thing (LN19, LN28), pale with one strong cold colour of its own, its idle and hit afraid with every eye shut,
    // its attack its worst. Held off SCP-2662 by its shape (tall and narrow, not a low heap) and its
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
        // pulled down, as SCP-2662's had to be. The second (arms raised and curled over) read as a reach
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
    // *Two Chairs*: "Two Researchers are rolling after me down the block, side by side." The block's walking furniture.
    beast_chair: {
      name: "Researcher",
      kind: "Researcher, of the Foundation",
      noun: "man",
      look: "A junior doctor of about thirty: white coat to the knee, shirt half out, badge on a lanyard, one lens of his glasses cracked. He hugs an armful of case files to his chest. When he breaks, the pages fly along the row and land on the one who gets the spare Fright. In the cage he kneels at the lock with a straightened paper clip.",
      from: "idle",
      height: 0.88,
      poses: {
        idle: `reads the top page, looks up at you, and reads it again; ${LEFT}`,
        attack: `in the middle of a blow toward screen-left; ${LEFT}`,
        hit: "drops half the files and catches the rest; still facing screen-left",
        defeat: CAGED("kneels at the lock with a straightened paper clip"),
      },
    },
    // *The Drains*: "The drains are full of rats, and they all move together, like one animal."
    beast_rats: {
      name: "SCP-610",
      kind: "SCP-610, an SCP",
      noun: "figure",
      look: "The Flesh that Hates: several people and the wall they leaned on, grown into one red mass of scar and muscle, with hands in the wrong places and half a face still awake. The large thing is its size. With every card you play it swells and puts out one more arm, up to twice as tall, and as your next turn starts it sinks back. In the cage it grows round the bars, one more arm through them with each card.",
      from: "idle",
      height: 0.62,
      poses: {
        idle: `something moves about under the skin; ${LEFT}`,
        attack: `in the middle of a blow toward screen-left; ${LEFT}`,
        hit: "the fright goes through it like a wave; still facing screen-left",
        defeat: CAGED("grows round the bars, one more arm through them with each card"),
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
      who: "Gus, a Site Security of the site who got away from the thing that counts, a man",
      look: "A stocky, frightened Site Security with a short moustache and wide, worried eyes, sweating. A slate-blue uniform jacket with plain shoulder flashes, a round helmet with a clear visor pushed up, and one arm in a cream sling",
    },
    beast_tenant: {
      who: "the tenant, a man who has lived in his tidy cell for eleven years, reading the paper",
      look: "A neat, calm, middle-aged man with thinning hair combed flat and reading glasses on the end of his nose, a sage-green cardigan over a cream shirt, a folded newspaper held up in front of him, looking over it politely",
    },
    beast_runner: {
      who: "SCP-2662, the biggest and oldest thing in the site, a heap of hide and eyes",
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
      scene: `A block of cells under white strip lights, seen from across the hall. The walls are pool-tile cyan to shoulder height with pale institutional green gloss paint above and a cream frieze; the floor is blue-grey concrete; the cell doors are slate-blue steel. In the middle, inside an open cell, the Counting Man sits hunched in a square cage of thick pale silver-grey steel bars with a hot magenta pink paper tag on a string, its back to us, its face turned to the cage's far corner and its forehead on its arm; ${CAMERA} is set down on top of the cage. The Beast crouches at the cell's open door, grinning, chalking exactly one single hot magenta pink tally mark on the door. A young woman in her twenties with dark hair tied back in a low ponytail, in a slate-blue cardigan over a pale staff shirt, sits on the floor with a fat cream binder open on her knees, looking up at him. At the far end of the block the stair door stands open, and SCP-2662 is jammed in the narrow stairwell, squeezing itself up it, every one of its many eyes wide with fear and looking back at the Beast.`,
      cast: [
        { file: "sheet.player.png", who: "the Beast, a huge shaggy monster" },
        { file: "char.beast_counting.idle.png", who: "the Counting Man, a huge stooped hairless thing with ink-blue hands" },
        { file: "char.runner.idle.png", who: "SCP-2662, a grey-green giant with tentacles on his back" },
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
      "seen from across a long bright hall of cells, the Beast slams a small square cage of thick pale steel bars down over a D-Class as big as a dog, grinning; a hot magenta pink paper tag hangs from the cage. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors standing open, and white strip lights",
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
    subject: `seen from across a long bright hall of cells, ${CAMERA} sits on top of a small square cage of thick pale steel bars, its lens pointed down at a D-Class as big as a dog inside the cage, who glares up at it, miserable; a hot magenta pink paper tag hangs from the cage. Behind them the Beast, grinning, waves at the camera with both hands. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors, and white strip lights`,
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
