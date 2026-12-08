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
// raise its attack painting shows); `defeat` for the frame a figure falls in at the kill, the name a boss's has.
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
const DOWN = (what: string): string => `${what}, dazed and spent, with no blood, cuts or wounds, still facing screen-left, the figure alone with nothing drawn under it`;
const MOTION = "motion-design.md §4.12: its attack painting raises the weapon, so the blow lands on a raised";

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
      words: `${LANDS}: the short dark wooden club brought down overhand at someone at screen-left, his right arm swung down and out in front of him so the club's end is at the height of a man's shoulder ahead of him, his heavy body bent forward behind it and his weight on his front foot, the brass lantern swinging back behind him in his left hand, ${LEFT}`,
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
      words: `${LANDS}: the pistol-whip landing, the revolver swung down backhand like a club at someone at screen-left, his left arm swung down and across in front of him so the revolver's butt is at the height of a man's shoulder ahead of him, his body bent forward behind the blow and his weight on his front foot, his teeth bared so the gold tooth shows, ${LEFT}`,
      why: `${MOTION} revolver (an Act 2 elite; the study's "baton" is his pistol-whip: he carries no stick)`,
    },
  },
  picket_captain: {
    contact: {
      words: `${LANDS}: the picket sign brought down like an axe on someone at screen-left, both hands low on the post, the post swung down and forward so the blank white board is low ahead of him at the height of a man's shoulder, his body bent forward behind it and his front knee bent, his mouth open, shouting, ${LEFT}`,
      why: `${MOTION} sign`,
    },
  },
  sandhog: {
    contact: {
      words: `${LANDS}: the pick driven home, brought down overhand in both hands so its steel point has struck at screen-left at the height of a man's chest, the handle slanting down from his hands ahead of him, his body bent forward behind it and his weight on his front foot, his face set, ${LEFT}`,
      why: `${MOTION} pick`,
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
