// How a body goes down, by a word of its game's table: each a line of what its bones and the whole of it do over the fall.
// The stage says when he falls and what the ground does then (stage/director.ts `goDown`); whatever way he lies, he is laid
// on the floor by his own shape (cast.ts).

import { GOES_DOWN } from "../../stage/timing.ts";
import type { Pose } from "./blows.ts";
import type { Rise } from "./rises.ts";
import { RISES } from "./rises.ts";

/** What a fall has done to a body by a moment. Angles in radians, lengths in its heights. */
export type Fallen = {
  /** The whole of it turned over in the picture's plane, away from whom it faces, from its soles; and first about its own upright, away from whom it faces. */
  readonly over: number;
  readonly round: number;
  /** The whole of it pitched forward, about its hips. */
  readonly pitch: number;
  /** Its legs bent back from the hips, and how far they are brought together, 0 to 1. */
  readonly knees: number;
  readonly close: number;
  /** Bent forward at the chest and the neck. */
  readonly chest: number;
  readonly crown: number;
  /** The arm with what it carries, down from where it holds it. */
  readonly arm: number;
  /** For one with knees and elbows: his shins bent back from there, and his arms hanging from the shoulder. */
  readonly shins?: number;
  readonly arms?: number;
  /** What he carries, from his hands to where it lies on the floor before him, 0 to 1; what is on a hinge shuts on the way (hinge.ts). */
  readonly drops?: number;
  /** How far each part of him is into the pose his fall ends in (`Fall.ends`), 0 to 1; `holds`: how he lays what is still in his hand, for one who has it there to the end. */
  readonly sinks?: { readonly legs: number; readonly trunk: number; readonly head: number; readonly hands: number; readonly holds?: number };
  /** How far what is round and in his other hand has gone its own way, down on its rim, off and flat on the floor (joints.ts `Rolls`), 0 to 1. */
  readonly rolls?: number;
  /** How far the hand that carries nothing sinks on to him, and how far he is on what of him hangs on a pin (joints.ts `Door`), 0 to 1. */
  readonly limp?: number;
  readonly shuts?: number;
  /** For one in a cloak: how far down what is over his belt goes into it, and how far it has spread on the floor by itself, 0 to 1. */
  readonly into?: number;
  readonly spreads?: number;
};
export type Fall = {
  /** When it knocks on the ground, ms from the end of the blow's stop, and how hard, 1 for a man's whole weight. */
  readonly knocks: readonly { readonly at: number; readonly hard: number }[];
  /** When he lies himself, where something of his comes down after him. Absent: at the last of those. */
  readonly lies?: number;
  /** How much of what he rests on as he lies is his feet, 0 to 1: all but nothing where they give. */
  readonly feet?: number;
  /** He lies on the doors he wears as well: iron does not give. */
  readonly broad?: true;
  /** The tails of his coat lie flat on the floor round him, however they hung. */
  readonly tails?: true;
  /** By when what goes its own way as he falls lies (joints.ts `Apart`), ms: absent, as he does. */
  readonly apart?: number;
  /** He goes over from where his feet are: no blow throws him up or back as he falls, however heavy (stage/director.ts `DirectorEnv.stays`). */
  readonly stays?: true;
  /** He is as deep as he is broad: he takes all of the ground from its front edge back, and lies no further up it (cinema/stage.tsx `LIES`). */
  readonly deep?: true;
  /** It is his heels he goes over from, however far behind him they are: the feet of one who is as broad as a door would slide out from under him else. */
  readonly heels?: true;
  /** What of that stays his all the same, by its joint's name: what he strikes with, in the hand that has it. */
  readonly keeps?: RegExp;
  /** He looks after what he lets go of as he falls, as his file has it (joints.ts `Glance`). */
  readonly minds?: true;
  /** How he goes down where he will be up again from it by himself. Absent: as he does for good. */
  readonly back?: "hands" | "tips";
  /** How he gets up again from it, one with knees (rises.ts). */
  readonly rises?: Rise;
  /** For one with knees: how he sits as he lies, in the words of a blow's pose. */
  readonly ends?: Pose;
  /** The face he is left with, by its name in his file, where that says none itself (joints.ts `Looks.ends`). */
  readonly face?: string;
  /** `own`: this body's own number, 0 to 1, so that three of a kind do not go down as one. */
  at(ms: number, own: number): Fallen;
};

const UP: Fallen = { over: 0, round: 0, pitch: 0, knees: 0, close: 0, chest: 0, crown: 0, arm: 0 };
const part = (ms: number, from: number, to: number): number => Math.min(1, Math.max(0, (ms - from) / (to - from)));
const soft = (u: number): number => u * u * (3 - 2 * u);
/** What gives a little and settles as it meets the ground at `at`: 0 before it, and soon after. */
const jar = (ms: number, at: number, lasts: number): number => (ms < at || ms > at + lasts ? 0 : Math.sin(((ms - at) / lasts) * Math.PI) * (1 - (ms - at) / lasts));

/** When he lies: the time the stage and the sound of it give a fall. */
const LIES = GOES_DOWN.fall;
/** And one as heavy as a tree: what comes next has begun by then. */
const TREE = 580;
/** One who goes down in what he stood in: the last of it is on the floor. */
const WRECK = 700;
/** One who hangs over his heels before he goes over: he lies; and what he let go of has stood on by itself till then, and lies over him, as his hat does behind him. */
const TOPPLED = 860, CROSSED = 1120;
/** One like a door, who hangs over his heels before he goes over too: he lies; and what fell out of his hand after that does, last of all. */
const SLAMS = 870, CLANGS = 1120;
/** One as heavy as three who sits down: his knees give and what he held is on the floor; he is; and what rolled away from him lies flat, last of all. All of it is over while his fight is still on the page, which goes 1500 ms after the blow, and he falls only once the blow has let go of him, where a game holds its boss's last blow: with that hold the first two are when the biggest of its falls are heard. */
const GIVES = 540, SITS = 930, ROLLED = 1140;
/** One who is set down on something: he sits. */
const PERCHED = 420;
/** One who settles in a heap: his head is down last, as what comes next has begun. */
const HEAP = 480;
/** One who comes down on his hands: on his knees, and on those. */
const KNEELS = 250, HANDS = 560;
/** The same for good, slower, for he looks after what he lets go of: on his knees; on his hands; and what he bears breaks, a moment before his fight is off the page. */
const FAILS = 500, BOWS = 860, SNAPS = 950;

/** They give under him, he sinks on them, and all that is over them comes down forward. */
function onKnees(ms: number, own: number): Fallen {
  const knees = part(ms, 0, 140 + 20 * own) ** 1.5, down = part(ms, 120 + 20 * own, LIES) ** 1.7, jars = jar(ms, LIES, 160), sags = soft(part(ms, 0, 160));
  return {
    over: 0,
    round: -(0.1 + 0.25 * own) * down,
    pitch: 0.22 * sags + 1.12 * down - 0.05 * jars,
    knees: -0.55 * knees * (1 - down) - (0.5 + 0.2 * own) * down,
    shins: 1.35 * knees + 0.45 * down,
    close: 0.5 * sags,
    chest: 0.2 * sags + 0.12 * down,
    crown: 0.45 * sags - 0.5 * down + 0.12 * jars,
    arm: -1.18 * down,
    arms: 0.3 * sags - 1.1 * down,
  };
}

/** Over from his heels in one piece. */
function overAsADoor(ms: number): Fallen {
  const down = part(ms, 0, SLAMS), jars = jar(ms, SLAMS, 200);
  return { ...UP, over: 0.06 * soft(part(down, 0, 0.26)) + 1.5 * down ** 2.8 - 0.06 * jars };
}

export const FALLS = {
  /** He sways forward off the blow, comes back over his heels, and goes over from those in one piece, slowly and then fast, and the ground knows it. */
  tree: {
    knocks: [{ at: TREE, hard: 1.9 }],
    at(ms, own) {
      const down = part(ms, 110 + 40 * own, TREE) ** 2.6, jars = jar(ms, TREE, 190), sways = Math.sin(Math.PI * part(ms, 0, 230 + 40 * own));
      return { ...UP, over: 1.5 * down - 0.08 * sways - 0.09 * jars, round: -(0.55 + 0.45 * own) * Math.sqrt(down), chest: 0.14 * sways + 0.06 * jars, crown: 0.24 * sways - 0.22 * down + 0.12 * jars, arm: -2 * down, close: 1.35 * down };
    },
  },
  /** In iron, broad and stiff: he hangs over his heels, and goes over from there in one piece like a cupboard. What he held falls out of his hand and lies flat beside him. */
  cupboard: {
    knocks: [{ at: TREE, hard: 1.7 }],
    broad: true, rises: RISES.heaves,
    at(ms, own) {
      const down = part(ms, 110 + 40 * own, TREE) ** 2.6, jars = jar(ms, TREE, 190), sways = Math.sin(Math.PI * part(ms, 0, 230 + 40 * own));
      return { ...UP, over: 1.58 * down - 0.05 * sways - 0.07 * jars, round: -(0.16 + 0.16 * own) * Math.sqrt(down), chest: 0.1 * sways + 0.04 * jars, crown: 0.2 * sways - 0.16 * down + 0.12 * jars, close: 0.5 * down, limp: soft(part(ms, 240, TREE + 60)), shuts: soft(part(ms, TREE - 160, TREE + 110)), drops: part(ms, 330, TREE + 40) ** 1.5 };
    },
  },
  /** Stiff as the door he is made of: he hangs over his heels, goes over backwards from those in one piece with what he holds still in his fist, and gives once as he lands. Then his hand opens, what was in it drops beside him, last of all, and the hand sinks on to him. */
  slams: {
    knocks: [{ at: SLAMS, hard: 1.9 }, { at: CLANGS, hard: 0.4 }],
    lies: SLAMS, apart: CLANGS, feet: 1, stays: true, deep: true, heels: true, back: "tips",
    at: overAsADoor,
  },
  /** The same one, who will be up again: he has not let go of what he holds, and comes up from his heels as stiff as he went. */
  tips: {
    knocks: [{ at: SLAMS, hard: 1.9 }],
    feet: 1, stays: true, deep: true, heels: true, keeps: /./,
    at: overAsADoor,
  },
  /** Thin, leaning back already, and too proud to put a foot behind him: he lets go of what he holds, leans further back than anybody can, hangs there, and goes over in one piece. */
  topples: {
    knocks: [{ at: TOPPLED, hard: 1 }],
    apart: CROSSED, tails: true, stays: true,
    at(ms) {
      const down = part(ms, 0, TOPPLED), jars = jar(ms, TOPPLED, 200);
      return { ...UP, over: 0.07 * soft(part(down, 0, 0.26)) + 1.43 * down ** 2.8 - 0.07 * jars, crown: -0.2 * soft(part(down, 0.1, 0.8)) + 0.1 * jars, chest: 0.04 * jars, limp: soft(part(ms, 0.42 * TOPPLED, TOPPLED + 120)) };
    },
  },
  /** Straight as what he holds, and holding it: over from his heels in one piece, his front to the one who plays all the way down. */
  plank: {
    knocks: [{ at: LIES, hard: 1.3 }],
    feet: 0.75,
    at(ms, own) {
      const down = part(ms, 50 + 40 * own, LIES) ** 2.2, jars = jar(ms, LIES, 170);
      return { ...UP, over: 1.5 * down - 0.08 * jars, round: (0.12 + 0.12 * own) * Math.sqrt(down), chest: 0.03 * jars, crown: -0.1 * soft(part(ms, 0, 110)) + 0.1 * jars };
    },
  },
  /** His knees go, and then the rest of him, forward over them or onto his side. */
  fold: {
    knocks: [{ at: 130, hard: 0.45 }, { at: LIES, hard: 0.8 }],
    at(ms, own) {
      const knees = part(ms, 0, 118 + 24 * own) ** 1.7, down = part(ms, 135 + 24 * own, LIES) ** 1.8, jars = jar(ms, LIES, 130), sags = soft(part(ms, 20, 170));
      const aside = own > 0.55;
      return {
        over: aside ? 1.36 * down - 0.06 * jars : 0,
        round: aside ? 0.5 * down : -(0.6 + own * 0.6) * down,
        pitch: 0.16 * sags + (aside ? 0.1 : 1.3) * down - (aside ? 0 : 0.07 * jars),
        knees: 1.3 * knees * (1 - (aside ? 0.6 : 0.7) * down),
        close: 0.5 * sags + 0.45 * down,
        chest: 0.3 * sags - (aside ? 0 : 0.36) * down,
        crown: 0.55 * sags - (aside ? 0.1 : 0.6) * down,
        arm: (aside ? 0.4 : -0.8) * down,
      };
    },
  },
  /** For one with knees: they give under him, he sinks on them, and all that is over them comes down forward in a heap, his arms out before him. */
  folds: {
    knocks: [{ at: 150, hard: 0.9 }, { at: LIES, hard: 1.5 }],
    at: onKnees,
  },
  /** The same for one who stands in a frame (joints.ts `bearsIn`): it is out of his hand as his knees go, opens at its corners and comes down round him, its top rail last. */
  wreck: {
    knocks: [{ at: 150, hard: 0.9 }, { at: LIES, hard: 1.2 }],
    apart: WRECK,
    ends: { hips: { ahead: 0, down: 0.36, faces: 56 }, trunk: { bent: 74, turned: 0 }, head: { faces: 44, down: 26 }, front: { ahead: -0.04, up: 0, heel: 64 }, back: { ahead: -0.24, up: 0, heel: 64 }, hand: { at: -40, out: 0.8, aside: 0.04, up: 0 }, holds: 0, other: { at: -58, out: 0.8, aside: 0.06, up: 0 } },
    at(ms, own) {
      const sits = part(ms, 0, 200 + 20 * own) ** 1.7, sinks = part(ms, 90, LIES) ** 1.6, jars = jar(ms, LIES, 170);
      return { ...UP, sinks: { legs: sits * (1 - 0.05 * jar(ms, 210, 130)), trunk: 0.2 * sits + 0.8 * sinks - 0.06 * jars, head: part(ms, 150, LIES + 40) ** 1.5 - 0.1 * jars, hands: soft(part(ms, 60, LIES - 20)) }, spreads: soft(part(ms, 20, 260)), drops: part(ms, 60, 250) ** 1.7 };
    },
  },
  /** One too old to be thrown: his knees give in his long coat, and he comes down over them on to his hands, what he bears whole in the one of them and lying along the floor. */
  hands: {
    knocks: [{ at: KNEELS, hard: 0.6 }, { at: HANDS, hard: 0.7 }],
    keeps: /./, rises: RISES.climbs,
    ends: { hips: { ahead: 0.02, down: 0.2, faces: 58 }, trunk: { bent: 58, turned: 0 }, head: { faces: 44, down: 6 }, front: { ahead: -0.06, up: 0, heel: 70 }, back: { ahead: -0.2, up: 0, heel: 70 }, hand: { at: -72, out: 0.94, aside: 0, up: 0 }, holds: 3, other: { at: -84, out: 0.94, aside: 0, up: 0 } },
    at(ms) {
      const sits = part(ms, 0, KNEELS) ** 1.6, sinks = part(ms, 120, HANDS) ** 1.5, jars = jar(ms, HANDS, 200);
      return { ...UP, sinks: { legs: sits * (1 - 0.05 * jar(ms, KNEELS, 140)), trunk: 0.15 * sits + 0.85 * sinks - 0.06 * jars, head: soft(part(ms, 160, HANDS + 60)) - 0.25 * jars, hands: soft(part(ms, 60, HANDS - 10)), holds: soft(part(ms, 60, HANDS - 10)) } };
    },
  },
  /** The same, and for good: he has let go of what he wore over his arm and looks after it as it goes, then his knees give, then his hands, and what he bears breaks under him, last of all. */
  lets: {
    knocks: [{ at: FAILS, hard: 0.5 }, { at: BOWS, hard: 0.8 }, { at: SNAPS, hard: 0.3 }],
    apart: SNAPS / 0.84, keeps: /^weapon$/, minds: true, back: "hands",
    ends: { hips: { ahead: 0.02, down: 0.2, faces: 58 }, trunk: { bent: 60, turned: 0 }, head: { faces: 44, down: 24 }, front: { ahead: -0.06, up: 0, heel: 70 }, back: { ahead: -0.2, up: 0, heel: 70 }, hand: { at: -72, out: 0.94, aside: 0, up: 0 }, holds: 8, other: { at: -84, out: 0.94, aside: 0, up: 0 } },
    at(ms) {
      const gives = soft(part(ms, 170, FAILS)), sits = 0.25 * soft(part(ms, 40, 280)) + 0.75 * gives ** 1.6, sinks = part(ms, FAILS - 90, BOWS) ** 1.7, hands = soft(part(ms, FAILS - 80, BOWS - 10)), jars = jar(ms, BOWS, 200);
      return { ...UP, sinks: { legs: sits * (1 - 0.05 * jar(ms, FAILS, 150)), trunk: 0.2 * sits + 0.8 * sinks - 0.05 * jars, head: 0.75 * soft(part(ms, FAILS - 40, BOWS + 50)) + 0.25 * soft(part(ms, SNAPS, SNAPS + 220)) - 0.15 * jars, hands: 0.25 * gives + 0.75 * hands, holds: hands } };
    },
  },
  /** One in a cloak to his shins: his legs give under it, it settles straight down and spreads on the floor, and what is in it goes on down, his head last, nodding over. What he held lies before him. */
  heap: {
    knocks: [{ at: 190, hard: 0.6 }, { at: HEAP, hard: 0.7 }],
    ends: { hips: { ahead: -0.02, down: 0.165, faces: 52 }, trunk: { bent: 30, turned: 0 }, head: { faces: 34, down: 40 }, front: { ahead: -0.06, up: 0, heel: 58 }, back: { ahead: -0.16, up: 0, heel: 58 }, hand: { at: -62, out: 0.85, aside: 0, up: 0.05 }, holds: 0, other: { at: -76, out: 0.8, aside: 0, up: 0 } },
    at(ms, own) {
      const sits = part(ms, 0, 185 + 20 * own) ** 1.8, sinks = soft(part(ms, 130, 340)), jars = jar(ms, 190, 150);
      return { ...UP, sinks: { legs: sits * (1 - 0.06 * jars), trunk: 0.25 * sits + 0.75 * sinks, head: part(ms, 190 + 30 * own, HEAP) ** 1.6 - 0.12 * jar(ms, HEAP, 200), hands: soft(part(ms, 40, 260)) }, into: 0.08 * sinks, spreads: soft(part(ms, 20, 240)), drops: part(ms, 60, 250) ** 1.7 };
    },
  },
  /** One who was held up in the air, let go of: down through her knees with nothing in her to break it, and back over her heels on to the floor. The board is out from under her. */
  dropped: {
    knocks: [{ at: 150, hard: 0.4 }, { at: LIES, hard: 0.9 }],
    feet: 0,
    face: "bare",
    at(ms, own) {
      const knees = part(ms, 0, 150) ** 1.6, down = part(ms, 110, LIES) ** 1.9, jars = jar(ms, LIES, 170);
      return { ...UP, over: 1.52 * down - 0.05 * jars, round: 0.3 * Math.sqrt(down), knees: -0.5 * knees * (1 - 0.9 * down), shins: 1.1 * knees * (1 - 0.85 * down), chest: 0.3 * knees * (1 - down) + 0.05 * jars, crown: 0.5 * soft(part(ms, 0, 160)) * (1 - down) - 0.12 * down + 0.1 * jars };
    },
  },
  /** One too heavy to go over: what he had in his hands is out of them, his knees give, and he sits down on his behind with his legs out before him, and the ground knows it; the lid he held is off on its rim, and falls flat last of all. His head is down by then. */
  sits: {
    knocks: [{ at: GIVES, hard: 0.5 }, { at: SITS, hard: 1.9 }, { at: ROLLED, hard: 0.35 }],
    // His knees give under him first: lifted by the blow, he would stand on nothing meanwhile.
    stays: true,
    ends: { hips: { ahead: -0.03, down: 0.342, faces: 57 }, trunk: { bent: 12, turned: 0 }, head: { faces: 42, down: 22 }, front: { ahead: 0.24, up: 0.065, heel: 0, out: 0.33, sole: 57 }, back: { ahead: -0.3, up: 0.065, heel: 0, out: 0.33, sole: 57 }, hand: { at: -72, out: 0.99, aside: 0.03, up: 0 }, holds: 0, other: { at: -104, out: 0.99, aside: 0.08, up: 0 } },
    at(ms) {
      const gives = soft(part(ms, 40, GIVES)), down = part(ms, GIVES - 40, SITS), sits = 0.24 * gives + 0.76 * down * down, jars = jar(ms, SITS, 190);
      return { ...UP, sinks: { legs: sits * (1 - 0.05 * jars), trunk: 0.3 * sits + 0.7 * soft(part(ms, SITS - 160, SITS + 210)) - 0.25 * jars, head: 0.25 * gives + 0.75 * soft(part(ms, SITS - 40, SITS + 270)) - 0.2 * jars, hands: soft(part(ms, 160, SITS + 40)) }, spreads: soft(part(ms, 160, SITS + 40)), drops: part(ms, 120, GIVES) ** 1.7, rolls: part(ms, 0, ROLLED / 0.94) };
    },
  },
  /** One who has something under him to sit on, as high as his knees: off his feet by the blow, his arms up, and down on that with all of himself, his hands between his knees; and his head goes last. What he held stays in his hand. */
  perches: {
    knocks: [{ at: PERCHED, hard: 1.2 }],
    keeps: /./, stays: true,
    ends: { hips: { ahead: -0.04, down: 0.19, faces: 66 }, trunk: { bent: 15, turned: 0 }, head: { faces: 58, down: 16 }, front: { ahead: 0.09, up: 0, heel: 0, out: 0.19, sole: 8 }, back: { ahead: -0.09, up: 0.01, heel: 0, out: 0.17, sole: 8 }, hand: { at: -96, out: 0.8, aside: 0.16, up: 0 }, holds: -64, other: { at: -84, out: 0.62, aside: -0.04, up: 0 } },
    at(ms) {
      const off = Math.sin(Math.PI * part(ms, 0, PERCHED)), down = part(ms, 0.35 * PERCHED, PERCHED) ** 1.6, jars = jar(ms, PERCHED, 210);
      return { ...UP, sinks: { legs: down * (1 - 0.08 * jars), trunk: 0.8 * down + 0.2 * soft(part(ms, PERCHED, PERCHED + 200)) + 0.3 * jars, head: 0.35 * down - 0.4 * off + 0.65 * soft(part(ms, PERCHED, PERCHED + 260)) - 0.3 * jars, hands: soft(part(ms, 0.5 * PERCHED, PERCHED + 120)), holds: soft(part(ms, 0.5 * PERCHED, PERCHED + 120)) } };
    },
  },
  /** For one on many legs (crawl.ts): flung over on to its back, where it rocks, its legs still running, and shuts over its belly. `over`: how far round it is, 1 on its back; `close`: how far it is shut. */
  rolls: {
    knocks: [{ at: 210, hard: 0.35 }, { at: LIES, hard: 0.25 }],
    at(ms, own) {
      const over = part(ms, 0, 210 + 30 * own), after = Math.max(0, ms - 210 - 30 * own);
      return { ...UP, over: over ** 1.3 * (1 + 0.05 * Math.sin(after / 34) * Math.exp(-after / 110)), close: soft(part(ms, 170, 440 + 60 * own)) };
    },
  },
} as const satisfies Readonly<Record<string, Fall>>;
export type Falls = keyof typeof FALLS;
/** How one goes down who will be up again from it by himself. */
export function fallBack(falls: Falls): Falls {
  const { back }: Fall = FALLS[falls];
  return back ?? falls;
}
/** From when one goes over so until he lies, ms. */
export function liesAfter(falls: Falls): number {
  const { lies, knocks }: Fall = FALLS[falls];
  return lies ?? knocks.at(-1)!.at;
}
/** How one gets up again from it, if he does by himself. */
export const riseFrom = (falls: Falls): Rise | undefined => (FALLS[fallBack(falls)] as Fall).rises;
