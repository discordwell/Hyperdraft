// Only Skating's art tables: what `pnpm art:catalog --game only-skating` paints and `pnpm art:finals --game
// only-skating` finishes (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The style
// stage (T6) wrote it for the kept style's sample: the hero, the villain standing and seated, Wheels, a foe of each
// act in three poses, the armoured knights in three poses, four places, two story pictures, and a few tricks and board
// parts painted ahead of the content.
//
// A figure's `look` here is its shape. Its colours are the style packet's ("Character colours"), found by its `name`.
//
// 2026-12-19 (T6 r3; LN518, LN526): the kept style is `vigil`, drawn in code (`client/skin/`; the packet is
// `docs/yard/only-skating/style/packet-vigil.md`), and nothing is painted from these tables this round. The foes'
// looks and poses below say what `vigil` builds, so a painted picture, if one is ever asked, holds what the owner
// asked for: weapons that read as weapons (LN520, LN524) and knights known by their bulk (LN519, LN553).
//
// 2026-12-19 (T6 r4; the rules looker's finding 8, L58): the story pictures are written in `vigil`'s terms (rose is the
// light alone and nobody wears it; Scuff's parka is verdigris), and the places, the cards and board parts painted
// ahead of the content, and the two pictures one step beyond the retired ink, which only the retired 1980s ink style
// asked of the image tool, are taken out: a style drawn in code paints nothing, and a painted picture in `vigil` is a
// paint-over of a render (the packet, "A painted picture, if one is ever needed").
//
// The ids are the story's keys where it gives one (`player`, `villain`, `mentor`). The foes' ids are this stage's: the
// pool (T4, A3) names its own, and the art stage after it moves these rows to them.
//
// A figure's `height` is its idle's share of the hero's idle on the finals' canvas, which sets its pixels. Every
// enemy faces screen-left and the hero screen-right, as the art check asks.
//
// No party here carries a cue that is another game's design (LN266, LN274, LN281): the lines that say what a figure
// must not carry are part of its look, and stay when the pool renames it.

import type { GameArt, TableCtx } from "../../../tools/art/catalog.ts";
import { tablesFromData } from "../../../tools/art/catalog.ts";
import type { ArtTables } from "../../../tools/art/jobs.ts";

const WORLD = "a game about a young woman crossing a grim gothic far future at war on a skateboard";
const GAME = "a card game about a young woman crossing a grim gothic far future at war on a skateboard";
const LEFT = "three-quarter view facing screen-left";

const SCUFF =
  "A small, slight young woman in her twenties, wiry and quick, standing on her skateboard. Messy short hair with a straight blunt fringe; a narrow, cheerful, stubborn grown face with a small sticking plaster on her chin and a few freckles; a small plain oval scab on each elbow. An oversized parka worn open, its sleeves shoved up past her elbows, with three big square patches held on with big safety pins; a plain T-shirt under it; leggings ripped at both knees; plain high-top canvas shoes with a plain toe cap and no badge, stripe or mark of any maker. A canvas bag hangs across her back on a strap, and a fat, battered paper booklet sticks out of it. Her skateboard is a battered deck with chipped edges and one crude, fat, filled-in arrow drawn on it in marker, pointing to the board's nose, plain trucks and four plain wheels; there is no star, no circle and no other mark on the board or on her";

const VELVET =
  "A tall, thin, elegant woman on a skateboard: a young unlined face with old, tired, heavy-lidded eyes and a small easy smile; short dark hair in a woman's crop. A long black velvet coat fitted at the waist and falling to her shins, worn shiny at the elbows and shoulders; a shirt open at the neck; narrow trousers and old canvas shoes. Her skateboard is old and beautifully kept, with pale trucks and four pale wheels, and it never touches the ground: it floats a finger's width above it on one thin, flat line of light";

const WHEELS =
  "A small, sharp, wiry old woman with a lined, shrewd face and short spiky hair, a long scarf wound twice round her neck. A mechanic's jacket with the sleeves rolled up over strong forearms, its pockets stuffed with spanners, and work trousers cut off at the knee. Below each knee her legs are two thin steel struts, each ending in a skate truck with two wheels, so she stands and rolls on four wheels. She pulls a small two-wheeled hand cart behind her, stacked with skateboard decks";

const TROOPER =
  "A thin, tired young soldier, a conscript, in a long greatcoat far too big for him, its hem dragging, a dented round steel helmet like an upturned pot that does not match his coat, cloth wound round his shins, and huge boots. An empty canvas sack is tied to his belt. He carries a long plain bolt-action rifle with a long bayonet. His face is thin and hungry, with a hopeful grin. No mask, no breathing hose, no goggles, no badge, no emblem, no eagle and no skull anywhere on him. It is read by its silhouette: a long coat, a pot helmet, a long rifle and a sack";

const UNBENDING =
  "A giant in scarred, blackened gothic plate armour, massive: far taller than a soldier and more than twice as wide, built of layered overlapping plates worn close to the body, with a deep chest and thick limbs and no big round shoulder plates. A tall smooth helm shaped like an upturned church bell covers the whole head, with one narrow dark slit and no face, no grille and no beak. A plain torn tabard of bone-coloured cloth hangs to the knees, with no badge, emblem, skull, eagle, wing, numeral or heraldry on it, and there is nothing on his back. He holds a two-handed war hammer as long as a man whose head is a heavy church bell. He plants his feet and turns slowly, and he has no gun. It is read by its silhouette: a wall of plate under a bell, with a bell on a pole";

const BRUTE =
  "A huge, hunched green brute, nearly as wide as he is tall: a small bald head sunk into huge shoulders, tiny hungry eyes, long heavy arms, and a very wide heavy jaw with two blunt tusks. A stained cook's bib is tied round his neck, and plates of scrap iron are strapped to his forearms and shins. He carries a chipped cleaver as big as a door in one fist and a meat hook on a chain in the other. No fungus, no horns, no glyphs, no checks, no paint marks, no tattoos, no hair, no torn shorts and no spiked iron plate on his jaw. It is read by its silhouette: a wide hunched body, a heavy jaw, a bib and a huge cleaver";

const ATTENDANT =
  "A tall, very thin guard made of dark, ancient metal in the shape of a skeleton, bronze gone almost black with a dull sheen along its edges: a skull of dark metal with two small cold white points of light for eyes, a neck of metal vertebrae, ribs showing at its open collar, thin metal hands. It wears a long museum guard's coat to the shin, buttoned, in a dark charcoal slate. It carries a tall staff that ends in a long blade whose core is lit cold white: an ancient energy weapon, plainly a weapon that could kill. It is calm and polite. No green light anywhere, no chrome, no broom, no cloth, no symbol and no glyph anywhere on it. It is read by its silhouette: a thin upright skeleton of dark metal in a long coat, with a tall lit blade";

const LORD =
  "Lord Alabaster, the collector: a very tall, very thin gentleman made of dark, ancient metal in the shape of a skeleton, taller and thinner than his guards, bare-headed, in a long alabaster-white frock coat with a high stiff collar and white gloves, holding a small round lens on a fine chain up to one eye; upright, fastidious and calm, with two small cold white points of light for eyes. No crown, no green light, no staff, nothing else in his hands and no symbol";

// T7 r5 (the look unit, 2026-12-20; LN613, LN620): Act 4's last fight, which the slice draws. The Receiver is Velvet's
// shadow stood up (packet-vigil.md section 5): its words are the packet's, so a paint-over of its render holds them.
const RECEIVER =
  "A tall flat-black shadow in the shape of a thin woman, Velvet's own shadow stood up off the floor: her narrow shoulders drawn out tall and wrong, her own short cropped head with a pair of short curved horns like a bailiff's, a long coat fitted at the waist and open from it to mid-calf over two legs that run down into the pool of shadow it stood up from. Two small violet points for eyes and one thin violet edge down one side; no skin, no hooves, no tail, no tall horns curving up and in, no robe to the floor, no staff and no high collar. One long hooked blade held low and forward with its point toward the foe; the other hand empty. It is read by its silhouette: a woman's tall shadow with short horns and one low hooked blade";

export const art: GameArt = {
  world: WORLD,
  game: GAME,
  cast: {
    player: {
      name: "Scuff",
      kind: "Scuff, the hero, a young woman who would rather be skating",
      noun: "young woman on a skateboard",
      look: SCUFF,
      hero: true,
      poses: {
        idle: "rolling on her skateboard toward screen-right, seen side-on, knees bent, weight low and balanced, her back foot on the tail, arms loose, looking straight ahead with a cheerful, set grin; all four wheels on one level line",
        attack:
          "the contact frame of a trick, the pop: seen side-on facing screen-right, she stamps the tail of her board hard down so the tail's tip strikes the ground and the nose kicks up steeply toward screen-right with the front wheels high in the air; her back leg is straight on the tail, her front knee driven up high, both arms flung wide, her parka flying behind her, her eyes fixed ahead toward screen-right. The tail's tip is the lowest point of the whole picture",
        hit: "struck from screen-right: knocked back toward screen-left and off balance, still side-on facing screen-right, her back foot still on the board as it skids out from under her front foot, both arms windmilling, her eyes squeezed shut, her bag swinging out behind her",
      },
    },
    villain: {
      name: "Velvet",
      kind: "Velvet, a smooth old skater who sells other people power they will pay for later",
      noun: "woman on a floating skateboard",
      look: VELVET,
      height: 1.3,
      poses: {
        idle: `standing at ease on her floating board, arms folded, her weight on her back foot, looking down toward screen-left with a warm, knowing smile; ${LEFT}; the thin line of light under her board is the lowest thing in the picture`,
        sit: `sitting sideways on a short length of plain old iron handrail, which stands on two plain posts; one leg dangles and her other foot rests on her board, which floats a finger's width above the ground under her on its thin line of light; her hands are loosely clasped between her knees, and she leans forward a little, looking down toward screen-left with her small easy smile; ${LEFT}. The whole short rail and both its posts are in the picture, and the feet of the posts and the line of light are level with each other at the bottom`,
      },
    },
    mentor: {
      name: "Wheels",
      kind: "Wheels, an old skater who trades boards from a hand cart",
      noun: "old woman",
      look: WHEELS,
      from: "idle",
      facing: "right",
      height: 0.95,
      poses: {
        idle: "standing on her wheeled struts in three-quarter view facing screen-right, one hand on her hip and the other on the cart's handle behind her, looking ahead with a shrewd half-smile; her four wheels and the cart's two wheels on one level line",
      },
    },
    trooper: {
      name: "A trooper of the Levy",
      kind: "a trooper of the Levy, the unpaid conscript infantry of a cathedral city at war, a young man",
      noun: "soldier",
      look: TROOPER,
      from: "idle",
      height: 1.12,
      poses: {
        idle: `standing with the rifle held across his body, its bayonet up, the empty sack at his hip, leaning forward eagerly as if he has just spotted something worth taking; ${LEFT}`,
        attack: `the contact frame of a lunge toward screen-left: the bayonet thrust out at full length in one hand and the empty sack held wide open in the other, his mouth open in a shout, his front knee bent deep and both boots on the ground; ${LEFT}`,
        hit: `struck from screen-left: knocked back toward screen-right, his helmet tipped down over his eyes, the rifle flung up in one hand, the empty sack flapping, his mouth a round O, one boot off the ground; ${LEFT}`,
      },
    },
    unbending: {
      name: "One of the Unbending",
      kind: "one of the Unbending, the armoured knights who stand on the walls of a cathedral city at war, a giant",
      noun: "armoured giant",
      look: UNBENDING,
      from: "idle",
      height: 1.45,
      poses: {
        idle: `standing square with his feet planted wide, the bell-headed hammer planted head-down on the ground before him, both gauntlets on the top of its handle, perfectly still; ${LEFT}`,
        attack: `the contact frame of a downward blow: the bell-headed hammer brought straight down in both hands, its bell striking the ground in front of him toward screen-left; his whole weight comes down behind it; both feet flat on the ground; ${LEFT}`,
        hit: `struck from screen-left: rocked back toward screen-right on his heels all in one heavy piece, like a wall that has been pushed, the hammer's bell swinging wide off the ground in his gauntlets; ${LEFT}`,
      },
    },
    brute: {
      name: "A brute of the Greedyguts",
      kind: "a brute of the Greedyguts, the hungry green brutes of a no man's land",
      noun: "brute",
      look: BRUTE,
      from: "idle",
      wide: true,
      act: 2,
      height: 1.4,
      poses: {
        idle: `standing hunched forward, the huge cleaver resting on one shoulder and the meat hook hanging on its chain from his other fist, his wide jaw hanging open and drooling; both feet flat on the ground; ${LEFT}`,
        attack: `the contact frame of a chop toward screen-left: the huge cleaver brought down and forward at full reach in one fist, his huge jaw wide open to bite, his bib flying, his front foot stamped down; ${LEFT}`,
        hit: `struck from screen-left: rocking back toward screen-right, belly first, his bib flapping up over his chin, the cleaver flung up and back in one fist, his jaw clamped shut and his tiny eyes squeezed tight; ${LEFT}`,
      },
    },
    // Act 4's last fight (T7 r5; LN614, LN620): Velvet at the Last Park, all air, and what comes out of her.
    velvet: {
      name: "Velvet",
      kind: "Velvet, a tall thin woman who sells the dark gods' gifts, in the last fight",
      noun: "woman on a floating skateboard",
      look: VELVET,
      from: "idle",
      act: 4,
      height: 1.46,
      poses: {
        idle: `standing on her floating board in the air, her weight on her back foot, looking down toward screen-left with her small easy smile; ${LEFT}; her board never touches the ground`,
        attack: `the contact frame of a strike from the air: she sweeps down toward screen-left off her floating board, one hand flung out, her long coat flying; ${LEFT}; nothing of her touches the ground`,
        hit: `struck from screen-left: knocked back up into the air toward screen-right, her coat flaring, her board tipping under her; ${LEFT}; nothing of her touches the ground`,
        hang: `hanging in the air with her head down and her arms loose, her board a finger's width above the floor under her feet, nothing holding her up; ${LEFT}`,
      },
    },
    receiver: {
      name: "The Receiver",
      kind: "the Receiver, the thing the dark gods put in Velvet, a woman's shadow stood up",
      noun: "shadow",
      look: RECEIVER,
      from: "idle",
      act: 4,
      height: 2.5,
      poses: {
        idle: `standing tall and still over its pool of shadow, the hooked blade held low and forward; ${LEFT}`,
        attack: `the contact frame of a cut toward screen-left: the hooked blade swept forward and up at full reach, its coat opening; ${LEFT}`,
        hit: `struck from screen-left: bent back toward screen-right like smoke in a draught, the blade flung wide; ${LEFT}`,
      },
    },
    attendant: {
      name: "An Attendant",
      kind: "an Attendant, one of the guards of dark ancient metal who keep a collector's exhibits untouched",
      noun: "metal guard",
      look: ATTENDANT,
      from: "idle",
      act: 3,
      height: 1.35,
      poses: {
        idle: `standing very straight, the tall lit blade held upright at its side in one hand like a guard's pike, the other hand raised with its flat palm out toward screen-left to say stop, its head politely tilted; ${LEFT}`,
        attack: `the contact frame of a sweep: stepping toward screen-left and sweeping the lit blade low and hard across the ground at full stretch in both hands, its coat tails swinging, its head still politely tilted; ${LEFT}`,
        hit: `struck from screen-left: knocked back toward screen-right, its head jolted back, the lit blade held up and back in one hand, the other hand raised in polite protest; ${LEFT}`,
      },
    },
  },
  // The places a fight stands in (T7 r5, the look unit, 2026-12-20; client/shape.tsx `PLATE`, packet-vigil.md section 4):
  // a case has no plate of its own and stands in its act's place, so these are the plates the game draws.
  places: {
    "bg/city/stair": { act: 1, scene: "A landing of a holy stair a mile long in a cathedral city at war at night: black wet slate worn to a shine, an iron handrail running down the stair at the left, buttresses and bell towers and statues of armoured giants many storeys tall in a cold slate haze, torn plain banners and chains, a void ship's dark hull low in a war sky lit rose from the horizon, searchlights of cold white crossing, a few candles in high windows. The ground where figures stand is calm; the detail is above and behind it." },
    "bg/front/trench": { act: 2, scene: "No man's land at night: dark churned mud and puddles, the lip of a broken concrete ramp at the left over a crater's rim, gun barrels the size of towers on tracked mounts in the distance, a searchlight on a pylon, a fallen lander, wire on stakes, a sandbag parapet; a low cloud lit cold white from beneath by hanging flares, the zenith bruised slate, the camp's furnace fires the only warm points. The ground where figures stand is calm." },
    "bg/dome/pool": { act: 3, scene: "Inside a great dome: dark stained concrete and old tiles, a drained swimming pool's coping at the left and its bowl in shadow, plinths behind ropes on brass posts each in a cold glow, black ribs close overhead with whole panels between them painted as an even, cold noon sky, conduits and lit tubes along the ribs. No war sky reaches inside. The ground where figures stand is calm." },
    "bg/city/rail": { act: 1, scene: "Under the oldest iron rail in a cathedral city at war at night: the rail on its posts, worn flagstones, a stash under the rail, the war sky lit rose behind the spires. Calm ground." },
    "bg/park/last": { act: 4, scene: "The last skate park, kept hidden by a collector: white concrete nobody has touched, perfectly smooth and unmarked by any joint, a stair set with a rail, a bowl and a ramp in one piece, a white dust sheet slid off it in heavy folds round its edge, falling off into black; no light of its own but four signs burning in dark violet light in its four corners. No war sky, no rose, no warm point." },
    "bg/park/pump": { act: 4, scene: "An old pump room under a drained pool: dark iron plate and old tiles, iron pipes and valves, an iron stove with a small fire, the one warm point, a sleeping bag on a hook, an old skateboard on the wall with its tail worn through; everything past the stove's reach is dark." },
    "bg/case/a4_park": { act: 4, scene: "The last skate park, kept hidden by a collector: white concrete nobody has touched, perfectly smooth and unmarked by any joint, a stair set with a rail, a bowl and a ramp in one piece, a white dust sheet slid off it in heavy folds round its edge, falling off into black; no light of its own but four signs burning in dark violet light in its four corners." },
  },
  panels: {
    // The intro's first picture (story 8.1). The Unbending stand on it, so every run sees them (LN281; the T2
    // referee's finding 4); the staging, a row of giants on the wall with the hero tiny and bright above, is
    // draft-1's and draft-2's both. The Levy wear the pot helmets they wear in every fight.
    intro_city: {
      act: 1,
      scene:
        "The first picture of the story: a cathedral city at war at night, seen from high up. Gothic spires, bell towers and one stair a mile long climb into a cold slate haze under a bruised slate sky, lit rose from the horizon by the far guns and the burning towers; three searchlight beams of cold white cross the haze, and a few candles burn in high windows. Across a bridge in the lower left marches a long column of small soldiers in long mud-heavy grey olive greatcoats and dented steel helmets, with rifles, bayonets fixed, and empty sacks. On the high city wall in the lower right stands a rank of four armoured giants, all alike and as still as statues: massive scarred blackened gothic plate, smooth bell helms with one slit, torn bone tabards, each holding a bell-headed war hammer as long as a man, planted head-down. High above all of them, on a thin iron handrail against the haze, one small young woman in a weathered verdigris parka balances on a skateboard and looks out over the city. Nobody wears rose: it is the light alone, and nothing is violet.",
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman on a skateboard" },
        { file: "char.unbending.idle.png", who: "one of the Unbending, an armoured giant under a bell-shaped helm" },
      ],
      // The first painting read 28.3% edges in the middle band at the narrowest size, against the busiest accepted
      // scene's 22.2%: the owner disliked busy screens. Painted again from it in fewer, larger shapes.
      repaint: {
        from: "panel.intro_city.r1.png",
        change:
          "the picture is drawn in far fewer and larger shapes: the far city in the haze is three large dark silhouettes against the slate haze with no windows, no arcades, no stair treads and no clouds drawn inside them; the near tower at the left is one plain shape with one bell; the column of soldiers is seven larger figures, not a long line of small ones; the wall under the four giants is a few large plain blocks; the four giants, the young woman on the rail and the three searchlight beams stay as they are",
      },
    },
    // The intro's second and third pictures (T7 r1, the look unit, 2026-12-14), from the bible's `a1-intro` lines' `when`:
    // the slice paints neither (LN372), so these are the briefs the art handoff gives Codex, and the client draws a
    // stand-in of each until a final is kept (client/standins.tsx). Each carries the story's own hand lettering, 720 and
    // DON'T, the one lettering in any picture of the game: the scene says it letter for letter, ahead of the no-text
    // line every request ends on (packet, "Painted, drawn in code, built").
    intro_zine: {
      act: 1,
      scene:
        "Wheels's shop, a cramped workshop under a stair of the cathedral city, at night: racks of old skateboard decks along the back wall in dark worn wood, one caged work lamp giving a small warm candle-yellow light, the walls soot-dark slate. In the front of the picture, held open on the counter in two old hands under a faded sulphur shawl, is a fat battered paper booklet, a hand-made skate zine, its two soot-darkened pages covered in old pencil notes in many hands. On the right-hand page is a hand-drawn drained swimming pool seen from the side, one deep curved bowl in pencil, and scrawled big up its curved wall in bone-white chalk are the three digits 7, 2 and 0, reading 720. Beside the counter a small young woman in a weathered verdigris parka leans in to look. Nothing in the picture is violet, and the digits are the only lettering in it.",
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman in a weathered verdigris parka" },
        { file: "char.mentor.idle.png", who: "Wheels, a small old woman in a faded sulphur shawl" },
      ],
    },
    intro_road: {
      act: 1,
      scene:
        "A double page of a hand-made skate zine, seen flat from straight above and filling the whole picture: soot-darkened, water-stained paper burnt at its edges, with its gutter down the middle and a few old pencil lines. On it the whole road is drawn in pencil as a map: from a small inked cathedral city of spires in the lower left, along a winding road past a trench and a great dark dome, to a small drawn swimming pool in the top right corner. The first stretch of the road, out of the city, is drawn over in her verdigris pen. In the margins are three blots of black ink, each edged in the gods' violet like a crack of dark light, and over each blot the word DON'T is hand-lettered in bone-white capitals. Nothing else in the picture is violet, and the three words are the only lettering in it.",
    },
    // Act 1's midpoint, The Lift (story 7.1): the collector lifts the square out of the street with her on it.
    act1_lift: {
      act: 1,
      scene: `A whole city square of black wet slate ledges, steps and iron handrails is lifting out of the street on four great iron chains that come down out of the haze, tilting as it rises, with a rope of dark velvet already hung round its edge on small brass posts. A small young woman in a weathered verdigris parka rides her skateboard off the square's rising edge toward the rooftops, in mid-air. On a high iron gallery in the haze above stands ${LORD} At the square's edge stands one of his servants, a tall skeleton of dark ancient metal in a long charcoal museum guard's coat and a peaked cap with a plain band, two cold white points for eyes, holding the end of the rope. Where the square has left the street there is a clean square hole. The sky is a bruised slate haze lit rose from the horizon, crossed by searchlight beams of cold white; the far roofs are dark gothic shapes. Nothing in the picture is violet.`,
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman on a skateboard" },
        { file: "char.attendant.idle.png", who: "an Attendant, a skeleton of dark ancient metal in a charcoal coat and cap" },
      ],
      // The first painting read 22.6% edges in the middle band at the narrowest size, against the busiest accepted
      // scene's 22.2%. Painted again from it, the far city plainer.
      repaint: {
        from: "panel.act1_lift.r1.png",
        change:
          "the far city behind the square is two large flat silhouettes in the haze with no windows and no small roofs drawn inside them, and the square's paving is plain, with a few long lines and no small flagstones; the chains, the square, the young woman, the servant, the lord on his gallery and the square hole stay as they are",
      },
    },
  },
  // The stage a fight stands on, as shares of a plate's height: the hero's idle from 0.30 to 0.62. The tallest foe of
  // the sample (the Unbending, 1.45 of her) keeps its head and its intent under the run bar. A plate and its chips fit
  // under the feet above row 0.736, where the art check's figure band ends on a 4:3 screen and the hand begins.
  finals: { stage: { head: 0.3, feet: 0.62, detectiveX: 0.17, enemyX: [0.6, 0.84] } },
};

/**
 * The styles drawn in code (LN526, 2026-12-19): every figure, place, card, board part and story picture of such a
 * style is rendered from `client/skin/` (`client/skin/render/render.ts`), so nothing of it is asked of the image tool
 * and the art plan counts no picture to paint.
 */
const IN_CODE = "drawn in three.js by the style's own code (yard/games/only-skating/client/skin) and rendered by client/skin/render/render.ts; no picture is painted (LN526, LN527)";
export const DRAWN_IN_CODE: Readonly<Record<string, NonNullable<GameArt["drawn"]>>> = {
  vigil: { figure: IN_CODE, face: IN_CODE, card: IN_CODE, relic: IN_CODE, place: IN_CODE, panel: IN_CODE },
};

/** The data's tables; a style drawn in code says so, and the plan counts no picture of it to paint. */
export function artTables(ctx: TableCtx): ArtTables {
  const drawn = DRAWN_IN_CODE[ctx.style];
  return tablesFromData(ctx, drawn === undefined ? art : { ...art, drawn });
}
