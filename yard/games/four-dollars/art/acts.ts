// Acts 2 and 3 painted ahead of content (art-acts, 2026-12-05). The owner, 2026-12-06: "I'd like you to go ahead and
// start building the next two acts just so I can see how they all fit together." The designs are the yard-acts
// worktree's docs/yard/noir/bible/acts/act2-staged.md §10, act3-staged.md §8 and run-whole.md §7 (the merged list:
// 103 painted). Content lists none of it yet, so the art paints it under its own rows (rows.ts), as top-up 3 painted
// the Debtors: each enemy, elite and boss of the two acts as a figure here, its idle painted first (from its portrait
// bust where the client has one: Benny, Hale) and its other poses from that idle, so every pose is one person.
//
// Every figure faces screen-left, toward the detective, as every enemy does; none is mirrored (packet B). Each one's
// look names its colours: one main colour family on its largest garment, legs and shoes clear of every band of its
// act's plates (packet B, Legs and shoes; the catalog test checks every case below), the cast spread over the wheel,
// no yellow, mustard or tan main garment (ruling 1). Act 3's figures are painted in Act 3's core: the League's
// servants carry light (the Lamplighter's flame), the Landlord's Tenants are shadow with one lit window (story §5).
//
// ACT_CASES is each case's staging as the designs give it (who can stand in it, who is in the picture), for the
// checks and the looks; content will own it when it lands.

import type { Facing } from "../../../packages/client/src/shared/assets/catalog.ts";

export type ActId = 2 | 3;

/** An Act 2 or 3 enemy painted ahead of content. */
export type ActFigure = {
  readonly act: ActId;
  readonly role: "regular" | "elite" | "boss";
  /** Its row in packet B's Legs and shoes, and its name in the story (§10). */
  readonly name: string;
  /** What it is in plain words, so a painter does not draw the slang. */
  readonly kind: string;
  /** The client's portrait bust (assets/cast.ts) the idle is painted from, so the figure is the face on its disc. */
  readonly bust?: string;
  /** The story's look (§10, the staged designs' painter's sentence) in style B's colours. */
  readonly look: string;
  /** The idle figure's alpha-box height as a share of the detective's idle (finals.ts HEIGHTS), with the reason. */
  readonly share: number;
  readonly why: string;
  /** Anchored at its body's middle rather than its feet (a low, long animal), as the rat is. */
  readonly anchor?: "body";
  /** Painted on the landscape canvas: wider than tall. */
  readonly wide?: boolean;
  /** Its poses' words, facing included: idle, attack and hit; a boss's idle, attack1, attack2, hit and defeat. */
  readonly poses: Readonly<Record<string, string>>;
};

const LEFT = "three-quarter view facing screen-left";
/** Packet B's hit words (Pose words, hit), with what the design adds for each one. */
const HIT = (extra: string): string =>
  `reeling back from a hard blow that came from screen-left, still facing screen-left in three-quarter view: the head knocked back, the eyes squeezed shut and the mouth open in pain, the body thrown backward toward screen-right and off balance, ${extra}, the weight on the back foot, with no blood, cuts or wounds`;
const DEFEAT = (what: string): string => `${what}, dazed and spent, with no blood, cuts or wounds, still facing screen-left, the figure alone with nothing drawn under it`;

export const ACT_FIGURES: Readonly<Record<string, ActFigure>> = {
  // ---------------------------------------------------------------------------------------------- Act 2, Dry Work
  bootlegger: {
    act: 2,
    role: "regular",
    name: "Bootlegger",
    kind: "a bootlegger who carries crates of smuggled liquor, a man",
    look: "A stocky, short-necked man in his thirties with a broad, unshaven face and a flat nose. Work coveralls of a strong, clear chestnut-brown duck canvas, oil-stained darker in patches, the sleeves rolled to the elbow over bare forearms, a grey flat cap, heavy black work boots. He carries a wooden crate of pale pine boards at chest height in both arms, full of brown glass bottles: a box on legs.",
    share: 0.95,
    why: "story §10: stocky, a crate at his chest; a little shorter than the tall detective",
    poses: {
      idle: `standing square with his feet apart, the crate of bottles held high against his chest in both arms, his chin over its top edge, ${LEFT}`,
      attack: `swinging a brown bottle out of the crate overhand at someone at screen-left in his left hand, the crate tipped against his hip in his right arm, weight thrown toward screen-left, ${LEFT}`,
      hit: HIT("the crate tipping out of his arms and brown bottles spilling from it in mid-air"),
    },
  },
  torpedo: {
    act: 2,
    role: "regular",
    name: "Torpedo",
    kind: "a hired gunman of the 1931 mob, a man",
    look: "A lean, hard-faced man in his twenties with a thin moustache. A double-breasted suit of pale dove grey with fine white chalk stripes, a black shirt and a white tie, a pale grey snap-brim fedora with a black band tipped low over one eye, black-and-white shoes. A Thompson submachine gun of dark steel and walnut held at his hip, its round drum magazine reading as a dark disc under the gun.",
    share: 1,
    why: "story §10: lean, a gun at the hip; an ordinary adult",
    poses: {
      idle: `standing loose with his weight on one hip, the Thompson held level at his hip in both hands, its muzzle toward screen-left and the round drum under it plain, ${LEFT}`,
      attack: `firing the Thompson from the hip toward screen-left, his body braced against its kick, a small flat white star of muzzle flash at its muzzle with no smoke and no glow, ${LEFT}`,
      hit: HIT("his hat knocked askew on his head, the gun swinging up and away from him in one hand"),
    },
  },
  sandhog: {
    act: 2,
    role: "regular",
    name: "Sandhog",
    kind: "a tunnel digger on the city's subway dig, an honest working man",
    look: "A big, broad tunnel worker in his forties with a tired, honest, heavy-browed face. A dented steel helmet with a carbide lamp on its front, its small flame a flat white shape with no glow. A strong red flannel work shirt with its sleeves rolled, and from the waist down he is caked in pale grey tunnel mud: grey-mudded trousers and grey-mudded boots, the mud up to his chest in patches. A long pick with a pale ash handle and a steel head rests on his left shoulder.",
    share: 1.05,
    why: "story §10: a big tunnel worker; a little taller than an ordinary adult",
    poses: {
      idle: `standing heavily, tired, the pick resting on his shoulder with one hand on its handle, his other arm hanging, ${LEFT}`,
      attack: `bringing the pick down overhand in both hands at someone at screen-left, his whole weight behind it, ${LEFT}`,
      hit: HIT("a stagger with one arm flung out, the helmet knocked crooked on his head"),
    },
  },
  picket_captain: {
    act: 2,
    role: "regular",
    name: "Picket Captain",
    kind: "a union picket captain, a working man",
    look: "A rawboned man in his thirties with a jutting jaw and a loud, angry face. A clear moss-green work shirt with its sleeves rolled to the elbow, a white union armband round his left upper arm with no writing on it, grey work trousers, black braces, black boots. A picket sign on a long two-by-four held high over his head: a plain blank white board with no letters, words or marks, on a pale wooden post, a flag shape above him.",
    share: 1.25,
    why: "story §10: the sign held high over his head is in his box, a fifth of it above his cap (art-acts look); the man himself an ordinary adult",
    poses: {
      idle: `standing with his feet apart, the picket sign held high and upright on its post in both hands, his mouth open, shouting, ${LEFT}`,
      attack: `swinging the picket sign down like an axe at someone at screen-left, both hands on the post, the blank board swinging down ahead of him, ${LEFT}`,
      hit: HIT("the blank board of the sign splintering into pieces of white wood on its post"),
    },
  },
  flatfoot: {
    act: 2,
    role: "regular",
    name: "Flatfoot on the Take",
    kind: "a crooked city beat cop of 1931, a man",
    look: "A paunchy beat cop in his forties with a red, jowly face and small greedy eyes. A police uniform of a clear, mid police blue, lighter than any night shadow, a size too tight, its brass buttons straining, a peaked police cap with a small brass badge, a black belt, trousers of the same clear mid blue, black shoes. A white envelope sticks up out of his breast pocket. A short black nightstick in his left hand.",
    share: 1,
    why: "story §10: a beat cop a size too big for his uniform; an ordinary adult",
    poses: {
      idle: `standing with his belly out, tapping the nightstick against his palm, the white envelope plain in his breast pocket, ${LEFT}`,
      attack: `bringing the nightstick down overhand at someone at screen-left, ${LEFT}`,
      hit: HIT("the white envelope flying out of his breast pocket and fluttering in mid-air"),
    },
  },
  precinct_dick: {
    act: 2,
    role: "regular",
    name: "Precinct Dick",
    kind: "a plainclothes police detective of 1931, a man",
    look: "A sour, heavy-lidded man in his forties with a toothpick in his mouth. A black derby hat. A belted raincoat of a strong dusty violet, buttoned, its belt tied, to the knee, over mid-grey trousers and black shoes. A small black notebook and a stub of pencil in his hands.",
    share: 1,
    why: "story §10: plainclothes, leaning back; an ordinary adult",
    poses: {
      idle: `leaning back on his heels, the notebook held open in his left hand and the pencil in his right, looking down his nose at screen-left, ${LEFT}`,
      attack: `throwing a short, low rabbit punch at someone at screen-left with his right fist, the notebook tucked under his left arm, ${LEFT}`,
      hit: HIT("the notebook flying from his hand in mid-air, his derby tipped back"),
    },
  },
  bouncer: {
    act: 2,
    role: "regular",
    name: "Bouncer",
    kind: "a nightclub bouncer, a huge man",
    look: "A shaved-headed giant in his thirties with no neck, a heavy brow and a flattened nose, his bald head pale and shining. A black dinner suit cut too tight across his huge shoulders, a white shirt and a black bow tie, black trousers, black shoes. His arms folded across his chest: a block with no neck.",
    share: 1.15,
    why: "story §10: a giant; taller and much broader than the tall detective",
    poses: {
      idle: `standing like a wall with his feet planted wide and his huge arms folded across his chest, his chin down, ${LEFT}`,
      attack: `shoving forward at someone at screen-left with both huge open hands, his arms straight out, his weight driving forward, ${LEFT}`,
      hit: `barely moved by a blow that came from screen-left, still facing screen-left in three-quarter view: his feet still planted, his arms still half folded, his head turned a little aside and his face in a grimace, one eye squeezed shut, with no blood, cuts or wounds`,
    },
  },
  bookkeeper: {
    act: 2,
    role: "regular",
    name: "Bookkeeper",
    kind: "a mob bookkeeper, a narrow clerk",
    look: "A narrow, thin clerk in his fifties with a pinched face and round steel spectacles. A green celluloid eyeshade on a band round his head, a white shirt with black sleeve garters on his upper arms, a strong peacock-teal waistcoat buttoned to the top, mid-grey trousers, black shoes. A big ledger bound in red cloth held up in front of his chest like a shield.",
    share: 0.97,
    why: "story §10: a narrow clerk, an ordinary adult",
    poses: {
      idle: `standing narrow and stiff, the ledger held up in front of his chest in both hands like a shield, peering over it, ${LEFT}`,
      attack: `swatting at someone at screen-left with the closed ledger swung in both hands, ${LEFT}`,
      hit: HIT("the ledger falling open and loose white papers flying out of it in mid-air"),
    },
  },
  coyle: {
    act: 2,
    role: "elite",
    name: "Leland Coyle, the Deacon",
    kind: "a bootlegger boss who dresses as a preacher, a tall gaunt man",
    look: "A tall, gaunt man in his sixties with a long, hollow-cheeked face, deep-set eyes and long grey hair to his collar. A preacher's long black frock coat to the knee, buttoned high, a white clerical collar, black trousers and black boots, a flat-brimmed black hat with a round crown. A small black Bible held open in his right hand, and a long-barrelled revolver of dark steel in his left.",
    share: 1.08,
    why: "story §10: tall and gaunt",
    poses: {
      idle: `standing straight and still, the Bible held open in front of him in his right hand, the long revolver hanging at his side in his left, preaching with his mouth open, ${LEFT}`,
      attack: `levelling the long revolver at arm's length at someone at screen-left, the open Bible held up beside his face, ${LEFT}`,
      hit: HIT("the black Bible falling from his hand in mid-air, his hat tipped back"),
    },
  },
  gus: {
    act: 2,
    role: "elite",
    name: "Gus the Bricklayer",
    kind: "a bricklayer who works for the mob, a short enormous man",
    look: "A short, enormous man in his forties, as wide as he is tall, with a bullet head, close-cropped grey hair and a squashed nose. Faded mid-blue denim bib overalls over a bare chest, bare forearms like hams, dusted with pale lime mortar, heavy black boots. A bricklayer's trowel of grey steel in his right fist and a wooden hod piled with red bricks on his left shoulder.",
    share: 0.92,
    why: "story §10: short and enormous; the hod on his shoulder rises above his head, so the box is a little shorter than the detective",
    poses: {
      idle: `standing wide and square, the hod of bricks balanced on his left shoulder, the trowel held low in his right fist, ${LEFT}`,
      attack: `slashing the trowel across at someone at screen-left in a short sideways sweep, the hod still on his shoulder, ${LEFT}`,
      hit: HIT("red bricks tumbling off the tilted hod in mid-air"),
    },
  },
  benny: {
    act: 2,
    role: "elite",
    name: "Sergeant Benny Lusk",
    kind: "a police sergeant on the take, a man",
    bust: "benny",
    look: "Sergeant Benny Lusk, 44, the detective's old partner, the man of his portrait: a thick neck, a heavy, jowly face with a knowing grin and one gold tooth. A tight police uniform of police blue with brass buttons and gold sergeant's chevrons on the sleeves, a peaked police cap with a brass badge, a black belt, police-blue trousers, black shoes. A white envelope half out of his breast pocket. A revolver of dark steel drawn in his left hand.",
    share: 1,
    why: "story §7: thick-necked, an ordinary adult's height",
    poses: {
      idle: `standing at ease with the revolver drawn and held low at his side in his left hand, his other thumb hooked in his belt, grinning so the gold tooth shows, ${LEFT}`,
      attack: `swinging the revolver backhand like a club at someone at screen-left, a pistol-whip, ${LEFT}`,
      hit: HIT("his peaked cap knocked off his head in mid-air"),
    },
  },
  dunne: {
    act: 2,
    role: "boss",
    name: "Harlan Dunne",
    kind: "a corrupt union boss of the tunnel diggers, a big florid man",
    look: "Harlan Dunne, a big, florid union boss in his fifties with a red, fleshy face, a thick grey moustache and slicked grey hair, no hat. A three-piece suit of a strong bottle green, its waistcoat crossed by a gold watch chain, a white shirt and a red tie, the trousers tucked into black rubber hip waders that reach his thighs. A long iron valve key, a T-handled bar as long as his leg, in his hands.",
    share: 1.05,
    why: "story §10: big and florid; a little taller than an ordinary adult",
    poses: {
      idle: `standing with his feet apart in his waders, the long valve key held across his body in both hands, smug, ${LEFT}`,
      attack1: `swinging the long iron valve key round like a club at someone at screen-left, both hands on it, weight thrown toward screen-left, ${LEFT}`,
      attack2: `heaving with both hands on the T-handle of the long valve key, its foot down at the floor as if fitted to a valve stem that is not drawn, leaning his whole weight into turning it, his face red with effort, ${LEFT}, a different action from the first attack`,
      hit: HIT("staggering as if in deep water, his arms flung out for balance, the valve key in one hand"),
      defeat: DEFEAT("down on his knees, slumped, his empty hands hanging, the valve key gone"),
    },
  },
  // Story v2 (docs/yard/noir/story-v2/art-list.md A5, 2026-12-07): Act 2's two new regulars, painted ahead of its build.
  deep_shift: {
    act: 2,
    role: "regular",
    name: "The Deep Shift",
    kind: "a coal miner who has worked too deep and is not right in the head, a man",
    look: "A gaunt miner in his thirties with a slack, empty face, his eyes open too wide and fixed on nothing, his head tilted a little as if listening. A leather miner's cap with its carbide lamp dark and unlit; a collarless work shirt of a strong dull violet with the sleeves torn off at the shoulder, black braces, dark canvas trousers caked pale grey at the knees, black work boots. His hands and forearms are black to the elbow and glossy, as if dipped in ink. A short-handled miner's pick held loosely low in one hand, its point a glossy black.",
    share: 1,
    why: "story v2 art-list A5: an ordinary adult, a little shorter than the Miner",
    poses: {
      idle: `standing slack with the pick hanging from one hand and his head tilted toward screen-left as if listening, ${LEFT}`,
      attack: `bringing the short pick down overhand at someone at screen-left with no expression at all, ${LEFT}`,
      hit: HIT("his cap knocked crooked and his empty face unchanged"),
    },
  },
  diver: {
    act: 2,
    role: "regular",
    name: "The Diver",
    kind: "a hard-hat diver in old brass diving dress who works a flooded mine, a big man whose face is never seen",
    look: "A big man entirely in old diving dress: a round brass helmet with three small round glass ports, the face port dark so that no face shows, bolted to a brass breastplate; a heavy suit of stiff rubberised canvas in a strong sage green, creased at the joints; heavy lead-soled boots in dull grey; thick canvas gloves; a coiled black air hose running from the back of the helmet down out of the picture at the right. His gloved hands are empty: he carries no weapon.",
    share: 1.1,
    why: "story v2 art-list A5: the helmet raises him a head over an ordinary man",
    poses: {
      idle: `standing heavy and still with his gloved hands hanging open at his sides, the helmet turned toward screen-left, ${LEFT}`,
      attack: `leaning his whole weight forward and shoving with both open gloved hands at someone at screen-left, no weapon, ${LEFT}`,
      hit: "reeling back from a hard blow that came from screen-left, still facing screen-left in three-quarter view: the helmet thrown back and the air hose swinging, no face showing, the body thrown backward toward screen-right and off balance, one arm flung out wide, the weight on the back foot, with no blood, cuts or wounds",
    },
  },
  // ------------------------------------------------------------------------------------- Act 3, The Long Night
  lamplighter: {
    act: 3,
    role: "regular",
    name: "Lamplighter",
    kind: "a lamplighter in the livery of a rich men's charity, a tall man",
    look: "A tall, thin man with a long, pallid, expressionless face. A livery coat of pallid lilac to the knee with sick-ochre braid on its cuffs and collar, a peaked lilac cap with an ochre band, lilac breeches, white stockings and black buckled shoes. A long brass pole nearly twice his height held upright beside him, a small live flame at its tip painted as a flat shape of white and pale lemon yellow, the flame the brightest thing on him.",
    share: 1.1,
    why: "story §10: the brass pole is in his box; it came back a tenth above his cap (art-acts look), so the box is 1.1 and the man as tall as the detective",
    poses: {
      idle: `standing very straight, the brass pole held upright beside him in his left hand, its flame high above his head, ${LEFT}`,
      attack: `swinging the brass pole down like a club at someone at screen-left in both hands, its small flame at the far end, ${LEFT}`,
      hit: HIT("the brass pole tilting away from him in one hand, its small flame still lit"),
    },
  },
  masked_guest: {
    act: 3,
    role: "regular",
    name: "Masked Guest",
    kind: "a rich gentleman at a masked charity ball, a man",
    look: "A gentleman of middle age in full evening dress: a white tie, a white waistcoat and a stiff white shirt front, a black tailcoat and black trousers with a satin stripe, black patent shoes, white gloves. A plain white half-mask over his eyes and nose, smooth and blank. A champagne coupe of clear glass in his left hand.",
    share: 1,
    why: "story §10: a gentleman standing very straight; an ordinary adult",
    poses: {
      idle: `standing very straight and still, the champagne coupe held out at arm's length toward screen-left, his other hand behind his back, ${LEFT}`,
      attack: `raising the champagne coupe high over his head in his left hand, ringing for the staff, his masked face turned up, ${LEFT}`,
      hit: HIT("the coupe flying from his hand in mid-air, the white half-mask still on"),
    },
  },
  usher: {
    act: 3,
    role: "regular",
    name: "Usher",
    kind: "a funeral usher of a secret society, a broad, still man",
    look: "A broad, still man of middle age with a heavy, pale, blank face. A mourning coat of bruised-plum black buttoned to the throat, a black band round its sleeve, dove-grey striped trousers, black shoes, a black bowler hat. A black enamel plate held flat at his chest in both hands like a tray.",
    share: 1.02,
    why: "story §10: broad and still; an ordinary adult",
    poses: {
      idle: `standing still and square, the black enamel plate held flat at his chest in both hands like a tray, his face blank, ${LEFT}`,
      attack: `swinging the black enamel plate edge first at someone at screen-left in one hand, ${LEFT}`,
      hit: HIT("the black plate tipping out of his hands, his bowler knocked crooked"),
    },
  },
  hollow_man: {
    act: 3,
    role: "regular",
    name: "Hollow Man",
    kind: "a drowned working man come back wrong, a man",
    look: "A workingman with no shoes, his bare feet pale. A washed-out grey work coat hanging wet and limp to his knees, washed-out grey trousers. His face is smoothed blank like wet paper, with no eyes, nose or mouth, only the faint shape of a face. His palms are turned out, chalked bright lemon yellow.",
    share: 1,
    why: "story §10: a man standing like a lamppost; an ordinary adult",
    poses: {
      idle: `standing straight and stiff like a lamppost, his arms hanging a little out from his sides, his chalked yellow palms turned out toward screen-left, ${LEFT}`,
      attack: `reaching forward with both arms stretched out stiff toward someone at screen-left, his chalked yellow palms open, ${LEFT}`,
      hit: HIT("one arm flung out wide, his blank face tipped back"),
    },
  },
  guest_from_below: {
    act: 3,
    role: "regular",
    name: "Guest from Below",
    kind: "a thing from under the city in the shape of a man, made of shadow",
    look: "A man-shape of flat, deep plum-black dark, the only near-black thing in the picture, its surface stippled with fine dots of bruised plum, with no features, clothes, eyes, teeth or wounds. Its arms are a little too long, its hands hanging below its knees. Its head is one small lit window of warm bone-white light in a plain dark frame, with a blind half pulled down across it: the only light on it, painted flat.",
    share: 1.08,
    why: "story §10: a man-shape with arms a little too long; a little taller than an ordinary adult",
    poses: {
      idle: `standing still, its long arms hanging, its lit window of a head turned toward screen-left, ${LEFT}`,
      attack: `reaching for someone at screen-left with one too-long arm stretched out, its dark fingers spread, ${LEFT}`,
      hit: `recoiling from a blow that came from screen-left, still facing screen-left: its dark body bent back toward screen-right and off balance, its long arms flung out wide, its lit window of a head tipped back, with no blood or wounds`,
    },
  },
  pale_crawler: {
    act: 3,
    role: "regular",
    name: "Pale Crawler",
    kind: "a huge blind cave salamander as long as a man, an animal, not a person",
    look: "A blind white salamander as long as a man, flat to the floor on four short splayed legs, bone white with a faint corpse-pink flush, frilled mauve gills at the sides of its broad flat head and no eyes, a long flat tail. Its mouth is wide and low, open. The act's only white thing that crawls.",
    share: 0.22,
    anchor: "body",
    wide: true,
    why: "story §10: flat to the floor and as long as a man; its idle came back 4.85 times as long as tall (art-acts look), so at 0.22 its length is about the detective's height; anchored at its body's middle",
    poses: {
      idle: `lying flat to the floor along its whole length, its head toward screen-left and its tail toward screen-right, its mouth a little open, seen from the side, its head turned a little toward the viewer`,
      attack: `lunging forward toward screen-left with its head raised and its wide mouth gaping open, its front legs off the floor, seen from the side`,
      hit: `thrown back toward screen-right, its head jerked up and its body twisted, its mouth open, its legs splayed, seen from the side, with no blood or wounds`,
    },
  },
  ashworth: {
    act: 3,
    role: "elite",
    name: "Alderman Corwin Ashworth",
    kind: "a rich alderman of a secret society, a lean gentleman",
    look: "A lean gentleman in his fifties with a long, pale, handsome face and a clipped grey moustache. A grey homburg hat, a dove-grey overcoat to the knee over a dark charcoal suit, a pearl-grey tie, grey gloves, black shoes. A long, narrow sliver of mirror glass held low in his left hand like a knife, its face a flat pale silver.",
    share: 1.03,
    why: "story §10: lean; an ordinary adult",
    poses: {
      idle: `standing at his ease, the sliver of mirror glass held low at his side in his gloved left hand, his other hand in his coat pocket, a thin smile, ${LEFT}`,
      attack: `slashing the sliver of mirror glass across at someone at screen-left in a low sweep, ${LEFT}`,
      hit: `turned by a blow that came from screen-left, still facing screen-left in three-quarter view, his body thrown back toward screen-right and off balance, his head turned fully toward the viewer: and his face is a mirror, a smooth oval of flat pale silver glass with no eyes, nose or mouth, under the homburg, reflecting nothing but pale lilac haze, with no blood, cuts or wounds`,
    },
  },
  vail: {
    act: 3,
    role: "elite",
    name: "Honoria Vail",
    kind: "the choirmistress of a secret society's choir, a tall woman",
    look: "Honoria Vail, a tall woman in her fifties with a long, severe, pale face and dark hair drawn back in a tight coil. A long gown of pale silver satin to the floor, close at the arms, with a high collar. A thin black conductor's baton in her left hand. Her mouth is open, holding a note.",
    share: 1.1,
    why: "story §10: tall, her baton raised above her head in her box",
    poses: {
      idle: `standing tall and straight, the baton raised high in her left hand, her other hand open at her breast, her mouth open on a held note, ${LEFT}`,
      attack: `bringing the baton down hard toward someone at screen-left, her whole arm sweeping down, her mouth wide open, ${LEFT}`,
      hit: HIT("the baton flung wide in her hand, the silver gown swinging"),
    },
  },
  penhallow: {
    act: 3,
    role: "elite",
    name: "Recorder Josiah Penhallow",
    kind: "the city's old recorder of deaths, an old clerk",
    look: "A very old clerk with long white hair and a long white face, bent double under a tall wooden standing desk of dark walnut brown strapped to his back with leather straps, its slanted top rising above his head, old ledgers in faded mauve and grey bindings spilling from its pigeonholes. A rusty black frock coat, black trousers, black shoes. A long white quill pen raised in his left hand like a dagger.",
    share: 1.05,
    why: "story §10: bent double, but the desk on his back rises above his head; the box is the desk's height",
    poses: {
      idle: `bent double under the desk on his back, looking up from under his white brows toward screen-left, the long quill raised in his left hand like a dagger, ${LEFT}`,
      attack: `stabbing the long quill down at someone at screen-left like a dagger, lunging under the desk's weight, ${LEFT}`,
      hit: HIT("ledgers spilling out of the desk on his back in mid-air"),
    },
  },
  hale: {
    act: 3,
    role: "boss",
    name: "Mayor Ambrose Hale",
    kind: "the mayor of the city, a silver-haired gentleman",
    bust: "hale",
    look: "Mayor Ambrose Hale, apparently 71, the man of his portrait: silver hair with soft grey shadows, a handsome, smiling face and perfect white teeth. Full evening dress: a black evening tailcoat, a white tie, a white waistcoat and a stiff white shirt front, a broad red sash across his chest from shoulder to hip, a white carnation in his lapel, black trousers and black patent shoes. A heavy wooden gavel in his left hand.",
    share: 1,
    why: "story §7: an ordinary adult's height",
    poses: {
      idle: `standing at his ease, smiling, the heavy gavel held in his left hand at his side, his right hand open, ${LEFT}`,
      attack1: `bringing the heavy gavel down hard overhand at someone at screen-left, ${LEFT}`,
      attack2: `the gavel held aloft in his left hand, his right hand raised open, his mouth open, reciting, ${LEFT}, a different action from the first attack`,
      hit: HIT("his silver hair thrown forward, the gavel flung wide in one hand"),
      defeat: DEFEAT("down on one knee, slumped, one hand on the floor, the white carnation falling from his lapel in mid-air"),
    },
  },
  // Top-up 4 (2026-12-07). Story §10: "Hale's sprite filled black, standing at an angle no body holds"; content (yard-join
  // act3/enemies.ts) counts him with the boss and the client drew Hale's own poses filled plum-black. The owner, BRIEF 5.14:
  // "Every new monster needs a new skin." His own figure: Hale's outline (the swept hair, the tailcoat's tails, the sash's
  // edge, the carnation) as a stretched shadow, the act's only near-black things being the Tenants' and his.
  hales_shadow: {
    act: 3,
    role: "boss",
    name: "Hale's Shadow",
    kind: "the mayor's shadow, stood up off the floor and walking on its own, a man-shape made of shadow, not a man",
    look: "A man-shape of flat, deep plum-black dark, the only near-black thing in the picture, stippled at its edges with fine dots of bruised plum, with no face, eyes, teeth, wounds or features of any kind: the outline of Mayor Hale in evening dress, his swept-back hair, the long tails of his tailcoat and his trouser legs all one dark, but stretched too tall and too thin, like a shadow thrown long by a low lamp, its arms too long, its hands hanging past its knees. Across its chest the edge of his sash shows as one dull band of deep wine red, the only colour in the dark, and in its lapel his white carnation stays white.",
    share: 1.2,
    why: "story §10: Hale's shadow stood up; stretched a fifth taller than the man, as a shadow thrown long",
    poses: {
      idle: `standing at an angle no body holds, leaning far forward from the ankles toward screen-left without falling, its long arms hanging, its blank head turned toward screen-left, ${LEFT}`,
      attack1: `reaching for someone at screen-left with one arm stretched out far too long, half again as long as a man's arm, its dark fingers spread, its body still leaning from the ankles, ${LEFT}`,
      attack2: `rising up taller and bending over toward screen-left as a shadow climbs a wall, both long arms spread wide and high over someone at screen-left, standing over them, ${LEFT}, a different action from the first attack`,
      hit: `recoiling from a blow that came from screen-left, still facing screen-left: its dark body bent back toward screen-right and off balance, its long arms flung out wide, its blank head tipped back, the white carnation knocked from its lapel in mid-air, with no blood or wounds`,
      defeat: DEFEAT("sinking down into itself as a shadow does when its lamp goes out, slumped low to the floor in a shrinking heap of plum-black dark, its long arms lying limp along the floor, the white carnation lying on top of the heap"),
    },
  },
};

/** A figure's poses, in order: a boss's five, every other enemy's three (the client's BOSS_POSES and ENEMY_POSES). */
export const posesOf = (f: ActFigure): readonly string[] => Object.keys(f.poses);

// -------------------------------------------------------------------------------------------- the plates and cases

/** The case plates the two acts paint (act2-staged §10.1, act3-staged §8): case id to act. */
export const ACT_PLATES: Readonly<Record<string, ActId>> = {
  last_call_at_the_gilded_bell: 2,
  rosa_hears_things: 2,
  union_hall_thursday_night: 2,
  sluice_gate_nine: 2,
  the_hill_account: 2,
  the_deacons_furnace: 2,
  pour_night: 2,
  glass_plates: 2,
  section_four: 2,
  the_civic_improvement_ball: 3,
  the_reading_room: 3,
  stop_press: 3,
  the_athenaeum_choir: 3,
  every_death_in_harrow: 3,
  under_crown_hill: 3,
  // Story v2 (art-list.md A7): Act 2's midpoint.
  down_number_nine: 2,
};

/** A person in a case's picture: a bystander (people.ts) or an enemy's idle at bystander scale (Benny at the Bell's door), at its spot. */
export type InPicture = { readonly id: string; readonly x: number; readonly lift?: number; readonly enemy?: boolean };

/** A case's staging as the designs give it: its plate, everyone who can come into it (every wave, every calendar day), and who is in the picture. */
export type ActCase = { readonly act: ActId; readonly plate: string; readonly enemies: readonly string[]; readonly people: readonly InPicture[] };

const P = (id: string): string => `bg/case/${id}`;
export const ACT_CASES: Readonly<Record<string, ActCase>> = {
  // Act 2 (act2-staged §4 to §8)
  last_call_at_the_gilded_bell: { act: 2, plate: P("last_call_at_the_gilded_bell"), enemies: ["bouncer", "precinct_dick", "flatfoot", "torpedo"], people: [{ id: "dot", x: 0.12 }, { id: "benny", x: 0.96, lift: 0.1, enemy: true }] },
  // Words-art 2 (2026-12-09; act2/act3.pictures.md): Gorski in his chair and Dot at the clerk's table on the dais, a figure of its own.
  union_hall_thursday_night: { act: 2, plate: P("union_hall_thursday_night"), enemies: ["picket_captain", "sandhog", "torpedo", "goon"], people: [{ id: "chairman", x: 0.9, lift: 0.18 }, { id: "dunne", x: 0.58 }, { id: "chairman_seated", x: 0.08, lift: 0.18 }, { id: "dot_clerk", x: 0.1 }] },
  sluice_gate_nine: { act: 2, plate: P("sluice_gate_nine"), enemies: ["dunne", "sandhog", "torpedo"], people: [] },
  crates_off_the_molly_b: { act: 2, plate: "bg/district/narrows", enemies: ["bootlegger", "precinct_dick", "torpedo", "goon"], people: [] },
  the_steward_in_the_footing: { act: 2, plate: "bg/district/cut", enemies: ["picket_captain", "sandhog", "goon", "torpedo", "flatfoot"], people: [] },
  // Top-up 4 (2026-12-07): content's Coffee on the Picket Line (yard-join act2/street.ts), the old sandhog at his drum at 0.07.
  // Words-art 2 (2026-12-09; act2.pictures.md): the strikers' can of coffee up on the strikebreakers' wagon, a thing of its own.
  picket_coffee: { act: 2, plate: "bg/district/cut", enemies: ["picket_captain", "precinct_dick", "flatfoot", "goon", "sandhog", "bootlegger", "torpedo"], people: [{ id: "old_sandhog", x: 0.07 }, { id: "old_miner", x: 0.07 }, { id: "coffee_wagon", x: 0.8 }] },
  rosa_hears_things: { act: 2, plate: P("rosa_hears_things"), enemies: ["bouncer", "bookkeeper", "precinct_dick", "torpedo", "bootlegger", "flatfoot"], people: [{ id: "rosa", x: 0.06 }] },
  the_hill_account: { act: 2, plate: P("the_hill_account"), enemies: ["bouncer", "precinct_dick", "torpedo", "bootlegger", "flatfoot"], people: [] },
  glass_plates: { act: 2, plate: P("glass_plates"), enemies: ["precinct_dick", "picket_captain", "bootlegger", "torpedo", "sandhog", "goon"], people: [{ id: "inspector", x: 0.04 }] },
  // Words-art 2 (2026-12-09; act2/act3.pictures.md): the company guard and Strand at the gate at the left, a figure of its own.
  section_four: { act: 2, plate: P("section_four"), enemies: [], people: [{ id: "trapped_sandhog", x: 0.72 }, { id: "company_guard", x: 0.04 }, { id: "strand", x: 0.11 }] },
  the_deacons_furnace: { act: 2, plate: P("the_deacons_furnace"), enemies: ["bootlegger", "bookkeeper", "precinct_dick", "coyle", "torpedo"], people: [] },
  pour_night: { act: 2, plate: P("pour_night"), enemies: ["gus", "sandhog", "precinct_dick", "picket_captain", "torpedo"], people: [{ id: "men_in_the_forms", x: 0.1, lift: 0.04 }] },
  bennys_envelope: { act: 2, plate: P("last_call_at_the_gilded_bell"), enemies: ["flatfoot", "precinct_dick", "benny"], people: [] },
  the_raid_wagon_act2: { act: 2, plate: "bg/case/the_paddy_wagon_act1", enemies: ["flatfoot", "precinct_dick", "torpedo"], people: [{ id: "rosa", x: 0.12 }] },
  // Story v2 (art-list.md, BUILD.md C4, C5; 2026-12-07): Down Number Nine (two Deep Shift and a Miner, a Pale Crawler from the
  // old workings, Nell at the cage), Hale's Black Water on the sluice plate (Hale, two Divers, a Deep Shift, Coyle's
  // Torpedoes; the strikers by the far wall), and Act 3's truck off Pier Nine with its laundry driver.
  down_number_nine: { act: 2, plate: P("down_number_nine"), enemies: ["deep_shift", "sandhog", "pale_crawler"], people: [{ id: "nell", x: 0.06 }] },
  black_water: { act: 2, plate: P("sluice_gate_nine"), enemies: ["hale", "diver", "deep_shift", "torpedo"], people: [{ id: "strikers", x: 0.9, lift: 0.1 }] },
  a_truck_off_pier_nine_act3: { act: 3, plate: "bg/case/a_truck_off_pier_nine_act1", enemies: ["hollow_man", "usher", "lamplighter"], people: [{ id: "laundry_driver", x: 0.14 }] },
  // Act 3 (act3-staged §3)
  // Words-art 2 (2026-12-09; act2/act3.pictures.md): Ashworth at a lectern before the gilt mirror, a figure of its own.
  the_civic_improvement_ball: { act: 3, plate: P("the_civic_improvement_ball"), enemies: ["usher", "lamplighter", "masked_guest", "guest_from_below"], people: [{ id: "hale", x: 0.5, lift: 0.08 }, { id: "ashworth", x: 0.5, lift: 0.08 }, { id: "ashworth_lectern", x: 0.84, lift: 0.08 }, { id: "hale_crepe", x: 0.72, lift: 0.08 }] },
  // Words-art 2 (2026-12-09; act2/act3.pictures.md): Dot at the long table with the ledgers, a figure of its own.
  the_reading_room: { act: 3, plate: P("the_reading_room"), enemies: ["usher", "lamplighter", "guest_from_below"], people: [{ id: "dot", x: 0.08 }, { id: "dot_ledgers", x: 0.08 }] },
  the_man_in_the_rain: { act: 3, plate: "bg/case/the_jungle_under_the_viaduct", enemies: ["hollow_man", "usher", "lamplighter", "guest_from_below"], people: [{ id: "tuesday", x: 0.03 }] },
  the_lamplighters_round: { act: 3, plate: "bg/case/chalk_on_the_water_tower", enemies: ["lamplighter", "masked_guest", "guest_from_below"], people: [] },
  stop_press: { act: 3, plate: P("stop_press"), enemies: ["usher", "lamplighter", "guest_from_below"], people: [{ id: "foreman", x: 0.05 }] },
  ashworths_mirrors: { act: 3, plate: "bg/case/ashworth_study", enemies: ["lamplighter", "masked_guest", "ashworth", "guest_from_below"], people: [] },
  // Words-art 2 (2026-12-09; act2/act3.pictures.md): the forty-first robe at the back of the risers, a figure of its own.
  the_athenaeum_choir: { act: 3, plate: P("the_athenaeum_choir"), enemies: ["vail", "chorister", "guest_from_below"], people: [{ id: "forty_first", x: 0.9, lift: 0.14 }] },
  // Words-art 2 (2026-12-09; act3.pictures.md): the black candle the Recorder writes by, a thing of its own.
  every_death_in_harrow: { act: 3, plate: P("every_death_in_harrow"), enemies: ["penhallow", "lamplighter", "guest_from_below"], people: [{ id: "black_candle", x: 0.62 }] },
  under_crown_hill: { act: 3, plate: P("under_crown_hill"), enemies: ["hale", "hales_shadow", "usher", "pale_crawler", "guest_from_below"], people: [{ id: "dot_league", x: 0.5, lift: 0.1 }] },
};

/** The plates each act's street and reused cases stand on (act2-staged §8, act3-staged §3.11, run-whole §7.2), every enemy of the act on each. */
export const ACT_REUSED_PLATES: Readonly<Record<ActId, readonly string[]>> = {
  2: ["bg/district/narrows", "bg/district/cut", "bg/district/lantern_row", "bg/case/a_truck_off_pier_nine_act1", "bg/case/the_paddy_wagon_act1", "bg/case/dips_on_the_trolley_act1", "bg/case/closing_time_at_the_anchor", "bg/act/2"],
  3: [
    "bg/case/shell_game_act1",
    "bg/case/rats_in_the_coal_cellar_act1",
    "bg/case/a_truck_off_pier_nine_act1",
    "bg/case/two_drunks_swinging_act1",
    "bg/case/the_paddy_wagon_act1",
    "bg/case/the_ragmans_cart_act1",
    "bg/case/coffee_in_the_jungle_act1",
    "bg/case/dips_on_the_trolley_act1",
    "bg/case/the_jungle_under_the_viaduct",
    "bg/case/chalk_on_the_water_tower",
    "bg/case/ashworth_study",
    "bg/district/crown_hill",
    "bg/act/3",
  ],
};

// -------------------------------------------------------------------------------------------- overlays and panels

/**
 * A cut-out laid over a plate (act3-staged §8, Overlays): `fx/<id>` or `scene/<id>`, painted on a clear ground in its
 * act's core (Act 3's unless `act` says).
 */
export type Overlay = { readonly kind: "fx" | "scene"; readonly frame: string; readonly subject: string; readonly act?: number };

export const OVERLAYS: Readonly<Record<string, Overlay>> = {
  // Her Mark 4d (item 5; act2.read.md screen 435, BUILD-WORDS section 4's Act 2): Dunne's green hat by Sluice Gate Nine's
  // open valve wheel, and no Dunne. The client lays it on its drawn water (stage/look.ts PLATE_PROPS), a stand-in drawn
  // in code until this is painted.
  dunnes_hat: {
    kind: "fx",
    act: 2,
    frame: "One small cut-out object for a game overlay, seen from a little above, centred, filling about 80% of the canvas's width, with clear margins above and below.",
    subject:
      "A man's soft felt hat afloat: a wide-brimmed fedora of a strong bottle green, the green of a florid union boss's three-piece suit, a black band round its crown, the crown pinched at the front, the brim tipped a little as if turning. Its lower quarter is under the water, cut off flat and level along the bottom; no water, ripple, reflection, head or anything else is painted.",
  },
  mirror_door: {
    kind: "fx",
    frame: "One flat cut-out shape for a game overlay, seen straight on, centred, filling about 85% of a tall canvas's height, with clear margins: the glass of a tall mirror, tall as a door, its top edge a round arch, with no frame, no wall and nothing around it.",
    subject:
      "The glass has gone to a deep plum dark, the only near-black thing in the picture, stippled with fine dots of bruised plum and mauve, flat as a still pool. High in the dark, a little above its middle, one small lit window of warm bone-white light in a plain dark frame, with a blind half pulled down across it, painted flat; nothing else in the glass, no reflection of a room.",
  },
  landlord: {
    kind: "scene",
    frame: "One huge figure for a game overlay, seen straight on, centred, filling about 85% of a tall canvas's height, with clear margins.",
    subject:
      "A man-shaped dark the size of a tenement front, seen as if through glass: broad shoulders and a head, its arms hanging, its body ending at the bottom in a straight horizontal cut at about the knees, every edge crisp; a mass of deep plum-black dark stippled with bruised plum, with no eyes, teeth, wounds or clothes. Its face is one tall lit window of warm bone-white light in a plain dark frame, with its blind half pulled down. Across its chest and body, smaller lit windows in rows, each with a blind half down, and in each window the small dark seated silhouette of a person, one to a window, sitting still.",
  },
};
