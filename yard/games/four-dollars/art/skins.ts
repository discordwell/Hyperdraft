// Top-up 4 (2026-12-07): the poses the motion study asks for, and the enemies that still wore another's painting.
//
// The motion study (yard-anim worktree, yard/notes/motion-design.md §4.12, "Paintings to ask for, worst gap first") found
// that seven enemies' attack paintings show the weapon still raised, so the blow lands on a raised club; it asks for a
// contact frame each (the weapon brought down or let go, the moment the blow lands), a fall for the two biggest Act 1
// figures, who drain in their hit paintings like anyone, and the detective's guard and heavy-hit stagger (rows.ts
// EXTRA_AUGIE_POSES). Each pose here is painted from what painted that character's others: an Act 1 enemy from its model
// sheet, an Act 2 or 3 figure (acts.ts) from its own idle, so the swap between poses does not change the person; the
// finals lay it on the character's one canvas with the feet on the same baseline and anchor.
//
// The names, as the existing poses are named: `contact` for the frame where the blow lands (shown at contact, after the
// raise its attack painting shows); `defeat` for the frame a figure falls in at the kill, the name a boss's has; and (top-up
// 5) `recover` for the frame halfway from its hit painting back to rest.
//
// The owner, BRIEF 5.14: "Every new monster needs a new skin." Content (yard-join content-noir) still draws the Runner on
// the Pickpocket's painting and the Debtor on the Mugger's: OWN_SKINS paints each its own, as acts.ts paints a figure,
// the idle first and the attack and hit from it.

import type { ActFigure } from "./acts.ts";
import { DEBTOR_LINE } from "./debtors.ts";

/** A pose painted beyond a character's three or five: its words (facing included) and why it is asked. */
export type ExtraPose = { readonly words: string; readonly why: string };

const LEFT = "three-quarter view facing screen-left";
/** The moment a blow lands, said the same way for every contact frame. */
const LANDS = "the instant the blow lands, the weapon at the end of its swing, not raised";
/**
 * Top-up 4's independent look (2026-12-07, failure 3): "brought down" at "a man's shoulder" landed the Yard Bull's club at
 * 35% of his idle's height, the Sandhog's pick at 43% and Benny's revolver at 44%, where the motion study's impact mark
 * sits at 55 to 70%. These three now strike level and high, at the other man's chin, jaw or chest (the look's words).
 */
const STRIKES = "the instant the blow lands, the weapon struck home high and nearly level, not raised overhead and not swung low";
const DOWN = (what: string): string => `${what}, dazed and spent, with no blood, cuts or wounds, still facing screen-left, the figure alone with nothing drawn under it`;
const MOTION = "motion-design.md §4.12: its attack painting raises the weapon, so the blow lands on a raised";
/**
 * Top-up 5 (2026-12-07; the motion look's defect 7, yard-anim notes/motion-look.md): the stage cuts from a hit painting
 * straight back to rest, which moves a head 30 to 80 px in one frame. A recover pose is the frame between: halfway from
 * reeling back to standing ready, the weight coming back over the feet.
 */
const RECOVER = (what: string): string =>
  `recovering from a hard blow that came from screen-left, halfway between reeling back and standing ready again: the body coming upright and the weight coming back over both feet, the head coming forward again and the eyes open, ${what}, with no blood, cuts or wounds, ${LEFT}`;
/**
 * Top-up 5's redo (2026-12-07, try 2): "halfway between reeling back and standing ready ... coming upright" drew the Goon
 * and the Mugger back at rest (head 1.15 and 0.76 of the way from hit to idle, catalog/B/topup5tools/halfway.py), so the
 * cut from the hit painting stayed as big. These name the lean that is left: half the hit's, still off balance.
 */
const RECOVER_HALF = (what: string): string =>
  `caught halfway through recovering from a hard blow that came from screen-left: the body still leaning back toward screen-right and off balance, but only half as far as at the moment the blow landed, the weight still on the back foot and starting to come forward, the head still tipped back a little and coming forward, the eyes open, ${what}, with no blood, cuts or wounds, ${LEFT}`;
const RECOVERS = "motion-look.md defect 7: the cut from its hit painting back to rest jumps; the frame between (a figure the player hits most)";
const FALLS = "motion-design.md §4.12 and §4.2: a heavy that drains in its hit painting at the kill; the frame a boss falls in";

/** Poses beyond a character's own, by character id (an Act 1 enemy with a sheet, or an acts.ts figure) and pose name. */
export const EXTRA_POSES: Readonly<Record<string, Readonly<Record<string, ExtraPose>>>> = {
  hale: {
    contact: {
      words: `${LANDS}: the heavy wooden gavel brought down hard overhand at someone at screen-left, his left arm swung down and out straight in front of him so the gavel's head is at the height of a man's shoulder ahead of him, his body bent forward behind the blow and his weight on his front foot, his right hand flung back for balance, his smile gone hard, ${LEFT}`,
      why: `${MOTION} gavel in both of his attack paintings (worst gap: every blow of the last fight)`,
    },
  },
  yard_bull: {
    contact: {
      words: `${STRIKES}: the short dark wooden club driven at someone at screen-left, his right arm thrust straight out ahead of him at shoulder height, the club in his fist held level with his own chest and its end at the height of the other man's chin, his heavy body leaning forward behind it and his weight on his front foot, the brass lantern swinging back behind him in his left hand, ${LEFT}`,
      why: `${MOTION} club (an Act 1 regular)`,
    },
  },
  flatfoot: {
    contact: {
      words: `${LANDS}: the short black nightstick brought down overhand at someone at screen-left, his left arm swung down and out in front of him so the stick's end is at the height of a man's shoulder ahead of him, his belly and body leaning forward behind it and his weight on his front foot, his other hand flung back for balance, the white envelope still in his breast pocket, ${LEFT}`,
      why: `${MOTION} nightstick (Act 2's most common enemy)`,
    },
  },
  benny: {
    contact: {
      words: `${STRIKES}: the pistol-whip landing, the dark steel revolver held flat in his left fist like a club, its butt foremost and striking at someone at screen-left at the height of the other man's jaw, his left arm out ahead of him at shoulder height, the revolver's muzzle pointing back past his own wrist and at no one, his body bent forward behind the blow and his weight on his front foot, his teeth bared so the gold tooth shows, ${LEFT}`,
      why: `${MOTION} revolver (an Act 2 elite; the study's "baton" is his pistol-whip: he carries no stick)`,
    },
  },
  picket_captain: {
    contact: {
      words: `${LANDS}: the picket sign brought down like an axe on someone at screen-left, both hands low on the post, the post swung down and forward so the blank white board is low ahead of him at the height of a man's shoulder, his body bent forward behind it and his front knee bent, his mouth open, shouting, ${LEFT}`,
      why: `${MOTION} sign`,
    },
    // Top-up 5 (2026-12-07): a heavy (motion-design.md §4.2) that drains in its hit painting.
    defeat: {
      words: DOWN("knocked down: the rawboned man down on one knee, his picket sign fallen flat on the floor beside him with its blank white board face down, one hand on the floor, his head hanging, his loud mouth shut at last, the white armband still on his arm"),
      why: FALLS,
    },
  },
  sandhog: {
    contact: {
      // The look's redo (try 2, 2026-12-07): "his hands at the height of his own chest" put the pick's head at 0.54 of his idle;
      // his hands now at his shoulders, so the head's lower point strikes at the other man's chest.
      words: `${STRIKES}: the pick swung in both hands and stopped where it struck, the handle near level ahead of him at the height of his own shoulders, his arms reaching out toward screen-left, the steel head at the handle's far end with its lower point struck home at someone at screen-left at the height of the other man's chest, his body bent forward behind it and his weight on his front foot, his face set, ${LEFT}`,
      why: `${MOTION} pick`,
    },
    // Top-up 5 (2026-12-07): a heavy (motion-design.md §4.2) that drains in its hit painting.
    defeat: {
      words: DOWN("knocked down: the big tunnel worker sunk to one knee, the long pick fallen on the floor beside him, one big hand braced on his raised knee and the other arm hanging, his head bowed, the dented helmet knocked crooked on his head and its carbide lamp gone out"),
      why: FALLS,
    },
  },
  bootlegger: {
    contact: {
      words: `the instant after the throw: his left arm flung out straight ahead toward screen-left at shoulder height at the end of an overhand throw, his left hand open and empty, the bottle already gone from it and not drawn, the crate of bottles tipped against his hip in his right arm, his body following through forward and his weight on his front foot, ${LEFT}`,
      why: `${MOTION} bottle drawn back; the release frame, the bottle let go (the stage flies its own bottle)`,
    },
  },
  // Top-up 4's look (2026-12-07): the Deep Shift's attack (story v2 A5, "bringing the short pick down") came back with the pick
  // raised overhead, as the seven the motion study named did; his contact frame, in its spirit.
  deep_shift: {
    contact: {
      words: `${LANDS}: the short pick brought down overhand so its glossy black point has struck at screen-left at the height of a man's chest, his inked arm swung down ahead of him, his body bent forward behind it, his empty face unchanged, ${LEFT}`,
      why: "top-up 4 look: his attack painting raises the pick (motion-design.md §4.12's rule for a raise)",
    },
  },
  // Story v2 (art-list.md A5, 2026-12-07): Ashworth becomes Act 3's boss, painted ahead of its build; his attack and hit
  // stand, and he gains a second attack and a defeat, from his idle as the others were.
  ashworth: {
    attack2: {
      words: `holding the sliver of mirror glass up high in his left hand so its flat silver face turns toward someone at screen-left, his other gloved hand open, his mouth open, reciting, ${LEFT}, a different action from his first attack`,
      why: "story v2 art-list A5: Ashworth as boss, a second attack",
    },
    defeat: {
      words: DOWN("coming apart like an old coat, slumped to his knees, his dove-grey coat hanging empty from one shoulder, a pale dust drifting from his cuffs and collar, his homburg fallen beside him, his face a smooth oval of flat pale silver glass reflecting nothing"),
      why: "story v2 art-list A5: Ashworth as boss, his defeat",
    },
  },
  big_sal: {
    defeat: {
      words: DOWN("knocked down: the huge man sunk heavily to his knees and toppling back, his big ringed hands fallen open at his sides, his chin on his chest, the camel coat slid off his shoulders and lying crumpled on the floor behind him, his pearl-grey fedora fallen off beside his knees"),
      why: "motion-design.md §4.12: the biggest Act 1 elite drains in its hit painting at the kill; the frame a boss falls in",
    },
  },
  peacoat: {
    defeat: {
      words: DOWN("knocked down: the giant sailor down on one knee with one huge bare fist planted on the floor, his other arm hanging, his head down, the laugh gone from his face, his red knit watch cap fallen on the floor beside him"),
      why: "motion-design.md §4.12: the biggest Act 1 figure drains in its hit painting at the kill; the frame a boss falls in",
    },
  },
  // Top-up 5 (2026-12-07). The recover poses (RECOVER above) for the three Act 1 regulars the player hits most; the
  // detective's is rows.ts EXTRA_AUGIE_POSES. Then a contact frame for each enemy whose attack painting still shows the
  // weapon raised (every attack painting in final/B looked at: looks/topup5/attacks): the Chorister's hymnal overhead,
  // the Bookkeeper's ledger drawn back by his head, the Professor's pointer up, Penhallow's quill at his face, Dunne's
  // valve key cocked over his shoulder (his attack2 is a valve turned at the floor, not a blow landing). Each strikes
  // high and level, as the look's redo asked (the weapon's end at 55% or more of the idle's height). Then a fall for the
  // heavies (motion-design.md §4.2) that still drain in their hit paintings (the Picket Captain's and the Sandhog's sit
  // beside their contacts above).
  mugger: {
    recover: {
      words: RECOVER_HALF("the lead pipe still held up high in the hand that holds it, his other arm coming down from where it was flung out wide, his jaw set, sore and angry"),
      why: RECOVERS,
    },
  },
  goon: {
    recover: {
      words: RECOVER_HALF("catching himself on his back foot, one big arm still out to the side for balance and coming down, the other hand going to his jaw"),
      why: RECOVERS,
    },
  },
  pickpocket: {
    recover: {
      words: RECOVER("the pocket watch swinging on its chain from his hand as it comes back down in front of him, his other hand at the front of his coat, a wary look"),
      why: RECOVERS,
    },
  },
  chorister: {
    contact: {
      words: `${STRIKES}: the heavy hymnal brought down hard in both hands like a club and stopped where it struck, his arms out straight ahead of him toward screen-left at the height of his own shoulders, the closed book level at the end of the swing and its edge striking someone at screen-left at the height of the other man's head, his body bent forward behind the blow and his weight on his front foot, his mouth still open, singing, ${LEFT}`,
      why: `${MOTION} hymnal (overhead)`,
    },
  },
  bookkeeper: {
    contact: {
      words: `${STRIKES}: the closed red ledger swung flat in both hands like a paddle and stopped where it struck, both arms out straight ahead of him toward screen-left at the height of his own shoulders, the ledger's broad flat side slapping into someone at screen-left at the height of the other man's face, his narrow body twisted into the swing and his weight on his front foot, the green eyeshade and the spectacles still on, ${LEFT}`,
      why: `${MOTION} ledger (drawn back by his head)`,
    },
  },
  professor: {
    contact: {
      words: `${STRIKES}: the long thin pointer brought down hard and stopped where it struck, his arm out straight ahead of him toward screen-left at the height of his own shoulder, the pointer level and its tip rapping someone at screen-left at the height of the other man's chest, his stooped body bent forward behind it in the ragged gown and his weight on his front foot, his mouth pursed, ${LEFT}`,
      why: `${MOTION} pointer`,
    },
  },
  penhallow: {
    contact: {
      // Top-up 5's redo (try 2): "at the height of his own shoulder" landed at 0.48 of his idle (reach.py): bent double, his
      // shoulder is low, so his fist now goes higher than his head.
      words: `${STRIKES}: the long white quill stabbed home like a dagger, his arm thrust out and up ahead of him toward screen-left with his fist higher than his own head, the quill held point foremost in his fist and its sharp point struck home at someone at screen-left at the height of the other man's face, rising and lunging forward under the weight of the desk on his back, his weight on his front foot, ${LEFT}`,
      why: `${MOTION} quill (at his face)`,
    },
    defeat: {
      words: DOWN("knocked down: the very old clerk fallen forward onto his knees and both hands under the weight of the tall desk on his back, the desk tipped forward over his bowed head, old ledgers in faded mauve and grey bindings sliding out of its pigeonholes to the floor in front of him, the long white quill dropped on the floor, his long white hair hanging over his face"),
      why: FALLS,
    },
  },
  dunne: {
    contact: {
      // Top-up 5's redo (try 2): "at the height of his own chest" held the bar at his belt, 0.51 of his idle (reach.py).
      words: `${STRIKES}: the long iron valve key swung round in both hands like a club and stopped where it struck, his arms raised so the bar is level out ahead of him toward screen-left at the height of his own shoulders, its T-handle end foremost and struck home at someone at screen-left at the height of the other man's jaw, his whole weight thrown forward behind it onto his front foot, his face red, ${LEFT}`,
      why: `${MOTION} valve key in attack1 (attack2 turns a valve at the floor)`,
    },
  },
  bouncer: {
    defeat: {
      words: DOWN("knocked down at last: the shaved-headed giant sunk heavily to both knees, his huge arms hanging loose at his sides with the open hands on the floor, his bald head bowed, his black bow tie pulled crooked, his heavy brow knotted"),
      why: FALLS,
    },
  },
  gus: {
    defeat: {
      words: DOWN("knocked down: the short enormous man sunk to one knee, the hod slid off his shoulder and lying on its side against his back with a few red bricks spilled out of it beside him, the trowel dropped by his boot, one ham of a forearm across his raised knee, his bullet head hanging"),
      why: FALLS,
    },
  },
};

/**
 * An enemy whose figure was painted under its person's id, by content's enemy id: the finals write that figure's poses
 * again under the enemy's own name (`char.<enemy>.<pose>`, the same pixels) with a `characters` entry of its own, so the
 * enemy has a picture named for it, and keep the person's files beside them while the client still draws the enemy from
 * them (yard-join ART_OF). Top-up 4's independent look (2026-12-07, failure 2): `char.benny.*` is Benny Lusk himself
 * (art-acts, from his bust), but the art check reads an enemy's own picture by its id, so `enemy/benny_lusk` had none.
 */
//
// Her Mark 4b (the split's rulings 1 and 4): Act 2's Mayor Hale and Act 2's Pale Crawler are kinds of their own under
// second ids, drawn on the figures painted for `hale` and `pale_crawler` (the client's ART_OF); the finals write those
// poses again under the second ids, no new image.
//
// Her Mark 4c (the split's rulings 11 and 12): Graves is Act 1's butler named in Act 3, on `butler`'s figure, and Ashworth's
// Reflection is Ashworth's own figure, silvered by the client; the same, no new image.
export const ENEMY_NAMES: Readonly<Record<string, string>> = {
  benny_lusk: "benny",
  mayor_hale: "hale",
  pale_crawler_act2: "pale_crawler",
  graves: "butler",
  ashworths_reflection: "ashworth",
};

/** An enemy painted a figure of its own where content still draws it on another's (BRIEF 5.14), as acts.ts paints one. */
export type OwnSkin = Omit<ActFigure, "act"> & { readonly act: 1 | 2 | 3 };

const HIT = (extra: string): string =>
  `reeling back from a hard blow that came from screen-left, still facing screen-left in three-quarter view: the head knocked back, the eyes squeezed shut and the mouth open in pain, the body thrown backward toward screen-right and off balance, ${extra}, the weight on the back foot, with no blood, cuts or wounds`;

export const OWN_SKINS: Readonly<Record<string, OwnSkin>> = {
  // Content: "A rival: the Ragman's runner in Sorkin's back room, a Pickpocket's build"; story v2 (art-list.md A6) gives
  // his look: "Nothing like the Pickpocket: no cap, no fine clothes, the patched coat his master's livery". The design's
  // coat was one dull green; he shares Sorkin's back room with the Pickpocket's jade green, so his is wine red (packet B:
  // no two enemies of a case in one colour family).
  runner: {
    act: 1,
    role: "regular",
    name: "The Runner",
    kind: "the runner of a loan shark, a wiry young man of twenty who carries his messages and money, an adult",
    look: "A wiry, narrow-shouldered young man of twenty with a sharp, quick face and cropped dark hair, bare-headed. A long coat stitched together from strips of many old coats, every strip a different faded shade of one strong dull wine red, belted with a rope and too long for him, its hem at his shins; light grey trousers under it and cracked black boots. A canvas satchel stuffed with paper slips hangs on a strap across his chest. No cap and no fine clothes.",
    share: 0.95,
    why: "story v2 art-list A6: a slight young man, a little shorter than the detective",
    poses: {
      idle: `poised to run, his weight on his back foot, one hand on the satchel's strap at his chest, his eyes darting toward screen-left, ${LEFT}`,
      attack: `swinging the heavy satchel by its strap at someone at screen-left, the satchel at the end of its swing out ahead of him at the height of a man's shoulder, his body twisted into the swing, ${LEFT}`,
      hit: HIT("one arm flung out wide, paper slips flying out of the satchel in mid-air"),
    },
  },
  // Content's Debtor wears a face the run met (debtors.ts), or else "a yard man"; its own rows showed the Mugger's
  // painting. This is the Debtor itself: a man of the rag yards in debt, unlike the seven figures and the Mugger, with
  // the tag the story's first catalog gave him (jobs.ts ACCENT: "the debt tag round his neck").
  debtor: {
    act: 1,
    role: "regular",
    name: "Debtor",
    kind: "a working man of the Flats who owes money to a crime boss, a man",
    look: `A stooped, grey-bearded man in his sixties with a long, gaunt, tired face and big work-worn hands, a flat cap of black wool. A long shabby knitted cardigan of faded mulberry violet, frayed at the cuffs, over a collarless grey shirt; mid-grey trousers with both pockets pulled inside out, empty; worn black boots. A small manila tag on a loop of white string hangs round his neck, a few faint pencil strokes on it and no readable writing. ${DEBTOR_LINE}`,
    share: 0.95,
    why: "story §10: a yard man, stooped: a little shorter than the tall detective",
    poses: {
      idle: `standing stooped where he has been made to stand, his empty hands hanging open at his sides, his head bowed and his tired eyes on screen-left, ${LEFT}`,
      attack: `a slow, unwilling shove at someone at screen-left with both big open hands, his arms out straight and his head turned half away, ashamed, ${LEFT}`,
      hit: HIT("one arm flung out wide, his flat cap knocked from his head in mid-air"),
    },
  },
};
