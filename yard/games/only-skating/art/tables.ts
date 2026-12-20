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
// asked for: weapons that read as weapons (LN520, LN524) and knights known by their bulk (LN519, LN553). The places',
// panels' and cards' scenes are still round 1's, in the inks of the retired style `hot-rose`: a painted picture in
// `vigil` is a paint-over of a render (the packet, "A painted picture, if one is ever needed"), never these words.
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
import type { ArtTables, Picture } from "../../../tools/art/jobs.ts";
import { cardPicture, relicPicture } from "../../../tools/art/jobs.ts";
import type { Repaint } from "../../../tools/art/scenes.ts";
import { PANEL_FRAME, placePicture } from "../../../tools/art/scenes.ts";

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
  panels: {
    // The intro's first picture (story 8.1). The Unbending stand on it, so every run sees them (LN281; the T2
    // referee's finding 4); the staging, a row of giants on the wall with the hero tiny and bright above, is
    // draft-1's and draft-2's both. The Levy wear the pot helmets they wear in every fight.
    intro_city: {
      act: 1,
      scene:
        "The first picture of the story: a cathedral city at war, seen from high up. Gothic spires, bell towers and one stair a mile long climb into a cold haze printed in flat cobalt blue; the steep roofs and the bells are printed in a flat blue-green verdigris ink, a few tall narrow windows are flat pale lemon yellow, and three searchlight beams of bare paper cross the haze. Across a bridge in the lower left marches a long column of small soldiers in long grey-olive greatcoats and round steel pot helmets, with rifles and empty sacks. On the high city wall in the lower right stands a rank of four armoured giants, all alike and as still as statues: tall narrow plate armour like cathedral pillars, smooth bell-shaped helms with no faces, long plain surplices, each holding a long hammer whose head is a church bell, planted head-down. High above all of them, on a thin iron handrail against the haze, one small young woman in a hot rose parka balances on a skateboard and looks out over the city. Nothing else in the picture is rose, and nothing is violet.",
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman on a skateboard" },
        { file: "char.unbending.idle.png", who: "one of the Unbending, an armoured giant under a bell-shaped helm" },
      ],
      // The first painting read 28.3% edges in the middle band at the narrowest size, against the busiest accepted
      // scene's 22.2%: the owner disliked busy screens. Painted again from it in fewer, larger shapes.
      repaint: {
        from: "panel.intro_city.r1.png",
        change:
          "the picture is drawn in far fewer and larger shapes: the far city in the haze is three large flat silhouettes of cobalt and pale blue with no windows, no arcades, no stair treads and no clouds drawn inside them; the near tower at the left is one plain shape with one bell; the column of soldiers is seven larger figures, not a long line of small ones; the wall under the four giants is a few large plain blocks; the four giants, the young woman on the rail and the three searchlight beams stay as they are",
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
        "Wheels's shop, a cramped workshop under a stair of the cathedral city, at night: racks of old skateboard decks along the back wall in pale grey and bare paper, one caged work lamp of flat cold lemon yellow, the walls and the dark the slate key ink. In the front of the picture, held open on the counter in two old hands whose sleeves are a flat cyan-teal, is a fat battered paper booklet, a hand-made skate zine, its two pages bare paper covered in old pencil notes in many hands. On the right-hand page is a hand-drawn drained swimming pool seen from the side, one deep curved bowl in pencil, and scrawled big up its curved wall in hot rose marker are the three digits 7, 2 and 0, reading 720. Beside the counter a small young woman in a hot rose parka leans in to look. Nothing in the picture is violet, and the digits are the only lettering in it.",
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman in a hot rose parka" },
        { file: "char.mentor.idle.png", who: "Wheels, an old woman in a cyan-teal mechanic's jacket" },
      ],
    },
    intro_road: {
      act: 1,
      scene:
        "A double page of a hand-made skate zine, seen flat from straight above and filling the whole picture: bare paper with its gutter down the middle and a few old pencil lines. On it the whole road is drawn in pencil as a map: from a small inked cathedral city of spires with verdigris caps in the lower left, along a winding road past a trench and a great pale dome, to a small drawn swimming pool of flat cyan in the top right corner. The first stretch of the road, out of the city, is drawn over in hot rose marker. In the margins are three blots of the slate key ink, each edged in electric ultraviolet like a crack of dark light, and over each blot the word DON'T is hand-lettered in bare paper capitals. Nothing else in the picture is violet or rose, and the three words are the only lettering in it.",
    },
    // Act 1's midpoint, The Lift (story 7.1): the collector lifts the square out of the street with her on it.
    act1_lift: {
      act: 1,
      scene: `A whole city square of grey slate ledges, steps and iron handrails is lifting out of the street on four great iron chains that come down out of the haze, tilting as it rises, with a velvet rope of deep plum already hung round its edge on small lemon-yellow posts. A small young woman in a hot rose parka rides her skateboard off the square's rising edge toward the rooftops, in mid-air. On a high iron gallery in the haze above stands ${LORD} At the square's edge stands one of his servants, a tall thin polished metal figure shaped like a skeleton in a long plum museum guard's coat and a plum peaked cap, holding the end of the velvet rope. Where the square has left the street there is a clean square hole. The sky is a cold haze printed in flat cobalt blue with searchlight beams of bare paper; the far roofs are flat blue-green verdigris. Nothing in the picture is violet.`,
      cast: [
        { file: "sheet.player.png", who: "Scuff, a small young woman on a skateboard" },
        { file: "char.attendant.idle.png", who: "an Attendant, a polished metal servant in a plum coat and cap" },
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
 * The four places of the sample: a fight's ground in each act, and Act 1's home (story 5.2, 6.4, 12). Each is one
 * plate: the place stands in the top third, and the rest is one calm ground where the figures stand, because the art
 * check reads rows 39.8% to 81.5% of a screen as the figure band. Each prints three inks of its own besides the grey
 * of its stone, so a fight on it holds several hues with no one of them in charge.
 */
const PLACES: Readonly<Record<string, { readonly act: number; readonly scene: string; readonly repaint?: Repaint }>> = {
  "bg/city/stair": {
    act: 1,
    scene:
      "Holy Ground, a landing on the Holy Stair of a cathedral city at war. Along the top third of the picture runs the city's skyline, seen across the landing's low stone balustrade: gothic spires, flying buttresses and bell towers crowded shoulder to shoulder in pale grey stone, so that little sky shows between them. Their steep roofs, their spire caps and their bells are printed in a flat blue-green verdigris ink, a cold sea-green. A row of tall narrow windows in them is printed flat pale lemon yellow, cold and a little green. The little sky that shows is a cold haze of flat cobalt blue, crossed by two searchlight beams of bare paper. The ground is wet slate printed in one flat pale cool grey.",
    // The first painting stood its balustrade from 36% to 52% of the plate's height, inside the band where figures
    // stand: the plate read 10.6% edges there against the busyness line of 6.55%. Painted again from it, the place the same.
    repaint: {
      from: "bg.city.stair.r1.png",
      change:
        "the whole skyline and its balustrade are moved up and made a little shorter, so that the foot of the balustrade is one third of the way down the picture, and everything below that line, two thirds of the picture, is the empty flat pale grey ground with at most two long thin level lines across it",
    },
  },
  "bg/front/trench": {
    act: 2,
    scene:
      "No Man's Land, the floor of the Long Trench at the front. Along the top third of the picture runs the trench's far lip under a flat white overcast that is bare paper: a broken concrete flyover that ends in the air with its bent rods sticking out, coils of wire, a row of sandbags, and one wrecked tank lying on its side whose hull is printed in a flat blue-green verdigris ink. A thick plume of signal smoke, printed flat pale lemon yellow, cold and a little green, drifts sideways across the sky from behind the lip, and a flare hangs in it as a small round ball of bare paper. Far off, a huge round iron cooking pot as big as a house stands on the skyline. Below the lip the trench's far wall curves down like the wall of a half-pipe into the ground. The ground and the wall are concrete printed in one flat pale cool grey.",
    // The first painting's far wall stood down to 58% of the plate's height: a fight on it read 12.0% in the figure band
    // at the narrowest size, against the screens line of 12.06%. Painted again from it, the wall shorter.
    repaint: {
      from: "bg.front.trench.r1.png",
      change:
        "the trench's far lip and its curved far wall are moved up and made shorter, so that the foot of the wall, where it meets the floor, is exactly one third of the way down the picture from its top edge, and the lower two thirds of the picture are completely empty flat pale ground with at most two long thin level lines",
    },
  },
  "bg/dome/plinth": {
    act: 3,
    scene:
      "The Deep End, a kept plaza inside a collector's dome as big as a city. Along the top third of the picture, across the plaza's far edge, stand the collector's exhibits on plain grey stone plinths: a set of stairs with a handrail, a round fountain basin, and one drained swimming pool raised on its plinth, with a band of flat cyan tiles under its coping. Along the whole far edge runs a velvet rope printed in flat deep plum, hung in swags between short posts printed flat pale lemon yellow, each with a small lemon label on a stand. Behind the exhibits the inside of the dome rises in huge pale grey ribs and panels, and between the ribs shows the dome's painted noon sky, one flat clear azure blue, cloudless. The ground is sun-bleached concrete, bare paper with one flat pale grey second tone.",
    // The first painting showed a wide azure sky: a fight on it held 2.9 hues, 68% of its strong colour azure, against
    // the screens line of 3.83. Painted again from it with less sky and more of the place's other inks (r2), whose
    // rope and posts stood at 40% to 49% of the plate's height, inside the band where figures stand (7.1% edges there
    // against the busyness line of 6.55%). Painted a third time from the second, the same place moved up.
    repaint: {
      from: "bg.dome.plinth.r2.png",
      change:
        "far less of the painted sky shows: the dome's ribs and panels are wide flat pale grey bands, and the azure sky shows only through four narrow panels between them; the plum velvet rope is thick and hangs in deep swags, with twice as many lemon-yellow posts and lemon-yellow labels along it; the band of flat cyan tiles under the pool's coping is tall and bright, and the fountain's basin holds flat cyan water; the whole row of exhibits, the rope and the posts is moved up and made a little smaller, so that the feet of the posts and the far edge of the plaza are exactly one third of the way down the picture from its top edge, and the lower two thirds of the picture are completely empty flat pale ground with at most two long thin level lines",
    },
  },
  "bg/city/rail": {
    act: 1,
    // Painted five times. The first four stood the wall down to about half the plate's height, inside the band where
    // figures stand, however the change was worded (rejected/hot-rose/bg.city.rail.r1 to r4): the home on them read
    // 13.1% to 15.0% edges in that band at the narrowest size against the screens line of 12.06%, and r3 held 3.65
    // hues at the widest size against 3.83. A plate painted again from an earlier one keeps its layout, so the fifth
    // is painted from these words alone, with the wall low.
    scene:
      "The stash, at the foot of the oldest wall in a cathedral city at war. The wall is low: it fills only the top quarter of the picture, a plain wall of a few very large flat pale grey stone blocks with thin joints and no cracks. In its middle is one small arched niche, dark inside, with a flat ultraviolet glow in it that spills one flat violet shape onto the ground in front of the niche. Along the wall hang three caged work lamps, each a plain caged globe of flat bright lemon yellow about as big as the niche is wide. Above the wall shows only a thin strip of cold cobalt-blue haze, with one searchlight beam of bare paper and two small bells of pale grey with flat blue-green verdigris rims. A blot of spilled key ink stains the wall beside the niche. From the foot of the wall down to the bottom edge, three quarters of the picture, is a landing of wet slate printed in one flat pale cool grey.",
  },
};

/**
 * Tricks and board parts painted ahead of the content, for the style's sample: the pool (T4, A3) has no card yet, and
 * the names here are skating's common words, stand-ins for T3's. Each is dropped here when the content holds a card or
 * relic of its id, whose brief is then `subjects/cards.json`'s.
 */
const HER = [{ who: "young woman on a skateboard", file: "sheet.player.png" }];
const WITH_BRUTE = [...HER, { who: "brute", file: "char.brute.idle.png" }];
const AHEAD_CARDS: Readonly<Record<string, string>> = {
  ollie:
    "a small young woman in a hot rose parka ollies on her skateboard off the top step of an enormous grey slate stair, high in the air over the steps with the board under her feet; far below, a few small soldiers in long grey-olive greatcoats and pot helmets look up, holding empty sacks. Behind her a cold haze of flat cobalt blue, one searchlight beam of bare paper, and spires with flat blue-green verdigris caps",
  grind:
    "a small young woman in a hot rose parka grinds down a long iron handrail on her skateboard's trucks, arms out, past a pale grey gothic buttress; behind her a cold haze of flat cobalt blue crossed by one searchlight beam of bare paper, and one tall narrow window of flat pale lemon yellow. Nothing in the picture is violet, and there is no crack of light anywhere",
  kickflip:
    "a small young woman in a hot rose parka kickflips across a deep concrete trench, her skateboard spinning under her feet in mid-air; below in the trench a huge round-bellied brute in a white cook's bib, his skin a flat clear cold green and never yellow, reaches up after her with a long three-pronged fork, too late. The sky is a flat white overcast of bare paper with a drift of flat pale lemon-yellow signal smoke; the concrete is flat pale grey",
  carve:
    "a small young woman in a hot rose parka carves on her skateboard round the wall of a huge round shell crater as if it were a bowl, leaning hard into the turn, one long curved line of ink trailing behind her wheels. The crater is dry flat pale grey concrete; on its rim lies a wrecked tank printed in flat blue-green verdigris; the sky is a flat white overcast of bare paper",
  drop_in:
    "a small young woman in a hot rose parka stands on the coping of a drained swimming pool raised on a stone plinth, the tail of her skateboard over the edge, about to drop in; behind her a tall thin polished metal servant shaped like a skeleton, in a long plum museum guard's coat and cap, holds up one white-gloved finger, about to ask her to step off. A band of flat cyan tiles runs under the pool's coping; behind them a plum velvet rope on lemon-yellow posts under a flat azure-blue painted sky. No statue, no throne and no seated figure",
  seven_twenty:
    "a small young woman in a hot rose parka high in the air above a deep, wide, pale drained swimming pool, spinning two full turns with her skateboard under her feet, the two turns drawn as two bold curved spin-lines of ink round her. A band of flat cyan tiles runs under the pool's coping, a plum velvet rope on lemon-yellow posts runs round its edge, and behind her is a flat azure-blue painted sky. Nobody else is in the picture, and there is no writing",
};

const AHEAD_RELICS: Readonly<Record<string, string>> = {
  marble_wheels: "four skateboard wheels turned from pale grey marble veined with thin lines of key ink, on a short steel axle",
  bell_truck: "one skateboard truck cast in old metal gone verdigris, printed in a flat cold blue-green ink, in the shape of a small church bell, its kingpin a bell's clapper, with two plain white wheels",
  ration_grip: "a square sheet of pale grey skateboard griptape cut from the lid of a ration tin, its corners curling up, with one crude hot rose arrow pointing forward drawn on it in marker; no star and no other symbol",
};

/**
 * One step beyond each direction the owner gave the look (L138), shown beside the kept style and never kept as a
 * final: their pictures are asked by `beyond.json`, which the catalog writes beside its jobs, into
 * `raw/<style>/beyond/`, where the finals do not look.
 *
 *  - The eighties (LN271, LN272), one step beyond: the same Act 1 landing inked as densely as the story pictures, the
 *    whole plate full of drawing, with nothing kept calm for the figures.
 *  - The fan film's finish (LN267), one step beyond: the kept designs in a film frame's finish, not in ink.
 */
const FILM_FINISH =
  "Style: one frame from a high-end computer-animated war film, not a drawing: physically real, heavy forms with true mass; chipped enamel, dented and scratched steel, wet stone, dry heavy cloth, grime and grit in the air; a cold, observing camera at a low angle with a long lens and a shallow depth of field; hard white-blue backlight through smoke and haze making shafts of light and a thin bright rim along every figure's back edge, with a soft neutral fill from the front that shows each figure's own colour true; a cool blue-grey grade, the darkest tones a deep slate blue and never pure black; fine film grain. No orange, no gold, no brass, no copper, no rust, no fire and no warm light anywhere: a spark is a tiny point of white. No text, letters, numbers, logos, emblems, badges, eagles, wings or heraldry anywhere, and no skull used as an ornament.";

function beyond(ctx: TableCtx): readonly { readonly out: string; readonly prompt: string; readonly transparent: boolean; readonly refs?: readonly string[] }[] {
  const cleared = ctx.recipe.cleared;
  if (cleared === null) return [];
  const raw = "../../raw/" + ctx.style;
  const join = (...lines: readonly string[]): string => lines.filter((l) => l !== "").join("\n");
  return [
    {
      out: `${raw}/beyond/bg.city.stair_dense.png`,
      transparent: false,
      prompt: join(
        "A background for a side-on 2D fight screen of a game, wide (16:9), seen from eye level and straight on, with no figures in it.",
        "Holy Ground, a landing on the Holy Stair of a cathedral city at war, drawn as densely as the wildest page of a 1980s punk-gothic science-fiction comic, every part of the picture full of obsessive ink drawing: gothic spires, flying buttresses, gargoyle spouts, bell towers and chimneys crowd the whole upper half, their stone hatched and cross-hatched; a stair a mile long climbs through them; smoke coils in rings; the steep roofs and bells are flat blue-green verdigris, the windows flat pale lemon yellow, the haze flat cobalt blue with searchlight beams of bare paper and a coarse halftone of dots. The lower half is the landing itself: cracked wet slate flags drawn one by one with puddles, chains, a broken bell lying on its side, old posters of bare paper and pale grey peeling off the balustrade with no writing on them, and weeds in the cracks. Nothing in the picture is rose, pink or violet.",
        ctx.recipe.style("card", 1, { hero: false, accent: "" }).join(" ").replace(/no fine hatching and no cross-hatching/, "with dense hatching and cross-hatching everywhere"),
        "Nobody is in the picture: no people, no figures and no statues of people.",
        ctx.recipe.framing,
      ),
    },
    {
      out: `${raw}/beyond/panel.film_stair.png`,
      transparent: false,
      refs: [`${raw}/sheet.player.png`, `${raw}/char.unbending.idle.png`],
      prompt: join(
        "The reference images show who is in this picture: the first shows a small young woman on a skateboard, the second an armoured giant under a bell-shaped helm. Show those same two designs, with the same shapes, clothes, armour and colours, but rendered in the film finish described below, not in the references' ink line. This is a new image, not an edit of the references.",
        PANEL_FRAME,
        `A landing on the great stair of a gothic cathedral city at war, at night, in cold haze and searchlights. At the left a small young woman in an oversized hot fluorescent rose parka rolls on a battered skateboard toward screen-right, low and balanced, grinning. At the right, facing her, stand two armoured giants half again her height, all alike: tall narrow plate armour of chipped pale stone-grey enamel shaped like cathedral pillars, slim sloping shoulders, smooth helms shaped like upturned church bells with no faces, no eye slits and no grilles, long plain grey surplices with nothing on them, nothing on their backs, each holding a long hammer whose head is a blue-green verdigris church bell; one has just brought its hammer down on the wet slate. Behind them, far and soft in the haze, spires and bell towers with blue-green verdigris roofs and a few cold pale lemon windows. The young woman's rose parka is the only strong warm colour in the frame.`,
        FILM_FINISH,
        ctx.recipe.framing,
      ),
    },
  ];
}

/**
 * The styles drawn in code (LN526, 2026-12-19): every figure, place, card, board part and story picture of such a
 * style is rendered from `client/skin/` (`client/skin/render/render.ts`), so nothing of it is asked of the image tool
 * and the art plan counts no picture to paint.
 */
const IN_CODE = "drawn in three.js by the style's own code (yard/games/only-skating/client/skin) and rendered by client/skin/render/render.ts; no picture is painted (LN526, LN527)";
export const DRAWN_IN_CODE: Readonly<Record<string, NonNullable<GameArt["drawn"]>>> = {
  vigil: { figure: IN_CODE, face: IN_CODE, card: IN_CODE, relic: IN_CODE, place: IN_CODE, panel: IN_CODE },
};

/** The data's tables, with the places and the tricks and board parts painted ahead of the content. */
export function artTables(ctx: TableCtx): ArtTables {
  const drawn = DRAWN_IN_CODE[ctx.style];
  if (drawn !== undefined) return tablesFromData(ctx, { ...art, drawn });
  const t = tablesFromData(ctx, art);
  const places: Picture[] = Object.entries(PLACES).map(([key, p]) => placePicture({ key, kind: "place", file: key.replaceAll("/", "."), act: p.act, scene: p.scene, ...(p.repaint === undefined ? {} : { repaint: p.repaint }) }, ctx.recipe));
  const ahead: Picture[] = [
    ...Object.entries(AHEAD_CARDS)
      .filter(([id]) => !(id in ctx.content.cards))
      .map(([id, subject]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject, game: GAME, sheets: id === "kickflip" ? WITH_BRUTE : HER }, ctx.recipe)),
    ...Object.entries(AHEAD_RELICS)
      .filter(([id]) => !(id in ctx.content.relics))
      .map(([id, subject]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject }, ctx.recipe)),
  ];
  return { ...t, pictures: [...t.pictures, ...places, ...ahead], files: { "beyond.json": beyond(ctx) } };
}
