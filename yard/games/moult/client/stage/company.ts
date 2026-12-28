// Everybody on the stage and what they are doing: who stands where, what each does when a cue comes, and how all of it
// looks at any moment (`at`). Nothing here draws or reads a clock: the same cues and the same moment give the same
// picture, whichever painter paints it (paint.ts, flat.ts). Times are the stage's, ms; places are design px in the
// stage's rect; forward is the way a figure faces.

import type { Beat, FigureId, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import type { Beast, Wings } from "./beasts.ts";
import { landed, swept } from "../book/tells.ts";
import "./bestiary.ts";
import { HUSK, beastOf } from "./beasts.ts";
import { GLAND } from "./beasts/act3.ts";
import type { Burst } from "./bits.ts";
import { SWEEPS_MS, lasts } from "./bits.ts";
import type { Blow } from "./blows.ts";
import { CHIPS, ROCKS, ROCKS_MS, lead, weighs } from "./blows.ts";
import type { Held } from "./limbs.ts";
import { limbsOf } from "./limbs.ts";
import { outlineOf, tallOf } from "./outline.ts";
import { PICTURES } from "./pictures.ts";
import { PARTS, SUIT, lordOf } from "./suit.ts";
import type { Hers } from "./reach.ts";
import { AWAY, castsAt, fromAbove, opensAt, reachOf, risesOf, roomOf, standsAt, tallAs } from "./reach.ts";
import type { Bent, Shape } from "./shape.ts";
import { REST, add, clamp, dice, ease, mix, part, seedOf, settle, shape } from "./shape.ts";
import { COMES, GREAT, HANGS, HARDENS, HERS, LANDS, LANDS_MS, MOULT, SAME, liesFor, SQUIRTS, cardBlow, comingOf, type Coming, early, setsOut, grown, moveBlow, readMove, wordAt } from "./told.ts";
import type { Moulting } from "./told.ts";

export const HERO: FigureId = "player";
export const CAST: FigureId = "cast";

/** How far a figure of the bestiary is finished, and what has been done to its paint (paint.ts `TEMPERA`). */
export type Made = {
  /** How much of it has its colour, and its contour: of her as much as she has Shell against what a shell of hers holds, plate by plate from below. */
  readonly done: number; readonly drawn: number;
  /** How far what she wears is hard, so far up its blue is deep, and so far its edges are gold: over it she is in the pale of a new shell. And how far a card pointed at would take it. */
  readonly hard: readonly [blue: number, gold: number]; readonly would: number;
  /** This is the paint alone that has come off her: from how much to how much, and how far it has crumbled. */
  readonly fell?: readonly [left: number, had: number, gone: number];
  /** Dead, it is scraped off the leaf: 1 its colour is gone, 2 the drawing under it too. */
  readonly scraped: number;
  /** Struck, how far its contour is behind it, forward and up, shares of its height. */
  readonly lag: readonly [number, number];
  readonly cracked: boolean; readonly numb: boolean; readonly leaking: boolean;
  readonly dice: number;
};
/** One picture as it is drawn at a moment. */
export type Look = {
  readonly who: FigureId;
  readonly pic: string;
  /** Its feet, how high the figure stands at rest, and which way its picture faces. */
  readonly x: number; readonly y: number; readonly tall: number; readonly face: 1 | -1;
  readonly s: Shape;
  /** Whitened by a blow; darkened, lying or behind; the hanging claw's lag, a share of its height. */
  readonly flash: number; readonly dark: number; readonly swing: number;
  /** How far its colours have gone back to the leaf's: an empty shell behind her has less of them than she has. */
  readonly pale?: number;
  /** It hangs from behind the border: nothing of it is seen over the picture's own top. */
  readonly hung?: true;
  /** How much of its health a foe has lost, a share: so much of its paint is scraped off where it was struck. */
  readonly lost?: number;
  /** Beaten and not dead: what lies to the left of this edge keeps its colour (beasts/kinds.ts). */
  readonly alive?: Beast["falls"]["alive"];
  /** Its wings as they beat. */
  readonly wings?: Wings;
  /** How far she, or the shell she has shed, is cooked: her blue plates go red. */
  readonly red?: number;
  /** How deep its feet are in sand, a share of its height. */
  readonly sunk?: number;
  /** It is walking on, out from behind the picture's border, and so far has it come: 0 to 1. */
  readonly comes?: number;
  /** Its picture turned round: `face` is then the way it goes. */
  readonly turned?: true;
  readonly made?: Made;
  /** How far what turns on a pin is turned, up and forward, and how much larger it is drawn. */
  readonly arm?: Arm;
  /** What is held can go to it: a line round its own outline; 2 for the one pointed at. */
  readonly aim?: 1 | 2;
  /** A part of what is drawn already: seen by itself only where it is aimed at. */
  readonly inside?: true;
};
export type Arm = { readonly turn: number; readonly large: number; /** A foe's parts, each by itself (limbs.ts). */ readonly turns?: readonly Held[] };
export type Seen = {
  readonly looks: readonly Look[];
  /** The table's knock, px, and how much nearer it comes about a point. */
  readonly shove: { readonly x: number; readonly y: number; readonly near: number; readonly cx: number; readonly cy: number };
  readonly bursts: readonly Burst[];
  /** What each blow came to, over whoever took it. */
  readonly numbers: readonly Struck[];
  /** The moment it is on the stage: behind the page's own clock by every time it stood still. */
  readonly t: number;
};

/** A number over a figure: what it lost, what its Shell held, what it gained; the sign of the rule it comes of, before it; how large it is, px, and since when, by the page's clock. */
export type Struck = { readonly id: number; readonly who: FigureId; readonly how: "hit" | "held" | "guard" | "heal" | "might"; readonly n: number; readonly why?: string; readonly x: number; readonly y: number; readonly px: number; readonly t: number };
/** Six is a Cut's, fourteen a Crusher's and twice as large; a hundred is a sight. */
const sizeOf = (n: number): number => clamp(44 + 50 * Math.log(Math.max(1, n) / 6), 34, 210);
const STANDS_MS = 700;
/** One that says by what rule it comes stands there a little longer. It holds nothing up. */
const READ_MS = 1200;
export const standsFor = (s: Pick<Struck, "why">): number => (s.why === undefined ? STANDS_MS : READ_MS);
/** As it is written: the number, and after it the sign of what of its own rises, where its colour does not say. */
export const written = (s: Pick<Struck, "how" | "n">): readonly [number: string, sign: string | null] => [`${s.n < 0 ? "\u2212" : s.how === "hit" || s.how === "held" ? "" : "+"}${Math.abs(s.n)}`, s.how === "might" ? "grit" : null];
/** How large a sign beside a number is, a share of its size, and with what is between the two. */
export const SIGNED = { px: 0.86, with: 1.02 } as const;
/** None is smaller than this, on a desk and on a phone; and what one takes of the page, shares of its size: a figure's width, its height, and what is left about it. */
const LEAST = [50, 30] as const, TAKES = { wide: 0.6, high: 0.86, about: 0.4 } as const;
/** Where one goes that would lie over another: beside it and up, by its own width and height. */
const BESIDE = [[0, 0], [1, -0.4], [-1, -0.4], [0, -1], [1, -1.4], [-1, -1.4], [2, -0.8], [-2, -0.8], [0, -2], [1, 0.6], [-1, 0.6], [2, -1.8], [-2, -1.8], [0, 1]] as const;

/** A blow landing on somebody. */
type Knock = {
  readonly t: number; readonly stop: number; readonly ms: number; readonly force: number; readonly dir: 1 | -1; readonly held: boolean;
  /** How far it is driven back over the ground before it steps home again, a share of its height, and how long that takes. */
  readonly drive?: number; readonly driven?: number;
  /** How far it is rocked back on its feet, and home at once, a share of its height. */
  readonly rock?: number;
};
const knockEnds = (k: Knock): number => k.t + k.stop + Math.max(k.ms, k.driven ?? 0);
/** `stays`: it goes into it in `ms`, and stays so. */
type Swell = { readonly t: number; readonly ms: number; readonly to: Bent; readonly stays?: true };
/** How far to it, px; how much of that she has come by the top of the wind-up; how high over the ground she ends, px. */
type Step = { readonly to: number; readonly stride: number; readonly up: number };
/** On a beast's back, a share of its height: where she comes down on one. */
const BACK = 0.6;

type Doing =
  | { readonly is: "blow"; readonly t: number; readonly blow: Blow; readonly step: Step; hits: number[]; /** How many land one on another, and how long after the last the next is due. */ readonly n: number; gap: number; readonly quiet: boolean; readonly from: Sample; /** How far down she bends to it, and how high over the ground it lands, px. */ readonly dip: number; readonly high: number; /** Who it was struck at first, and the next it goes on into. */ readonly at: FigureId | null; on: { readonly t: number; readonly from: number; readonly to: number; readonly up: number } | null }
  | { readonly is: "moult"; readonly t: number; readonly m: Moulting; readonly from: Sample; /** The Shell she climbs out of. */ readonly shed: number }
  /** `far`, `high`: from where, px off its place: out of the shell that broke, or from where he fetched one. */
  | { readonly is: "enter"; readonly t: number; readonly ms: number; readonly how: "side" | "walks" | "down" | "ground" | "rolls" | "back" | "grows" | "again"; readonly far?: number; readonly high?: number; readonly steps?: number; /** So hard each comes down. */ readonly heavy?: number }
  | { readonly is: "fall"; readonly t: number; readonly from: Sample }
  /** She goes down, for the last time. */
  | { readonly is: "dies"; readonly t: number; readonly from: Sample }
  | { readonly is: "leave"; readonly t: number; readonly ms: number; readonly to?: number; readonly how?: "walks"; /** Into somebody's claws, so high, and eaten there. */ readonly up?: number }
  /** What `by` has climbed out of and is now `as`: it stands there till it is set aside, and is then one of the row. */
  | { readonly is: "left"; readonly t: number; readonly by: FigureId; readonly as: string }
  /** A shell he has fallen out of: it stands there empty, and leans; and then it comes down, `far` before where it stood. */
  | { readonly is: "leans"; readonly t: number; readonly from: Sample }
  | { readonly is: "comes"; readonly t: number; readonly blow: Blow; readonly far: number }
  /** The shell he runs for: it stands there behind him, and has as much of its colour as it has health left. */
  | { readonly is: "waits"; readonly t: number; readonly since: number; readonly from: number; readonly to: number }
  /** Thrown over on its back, off what it ran into, and home. */
  | { readonly is: "over"; readonly t: number; readonly ms: number; readonly from: Sample; /** What it was seen as till then. */ readonly as: string; /** It gets up. */ readonly up?: boolean }
  | { readonly is: "turn"; readonly t: number; readonly ms: number };

/** When its hits land, ms from its start: those that have, and the next one where more are to come. */
const landings = (d: Extract<Doing, { is: "blow" }>): number[] => {
  const all = d.hits.map((h) => h - d.t), last = all.at(-1);
  return last === undefined || all.length >= d.n || d.on !== null ? all : [...all, last + d.gap];
};
/** When it is home again. */
const overAt = (d: Extract<Doing, { is: "blow" }>): number => d.t + Math.max(lead(d.blow), ...landings(d)) + d.blow.stop + d.blow.stay + d.blow.back;
/** Between two of them: how far it is drawn back again, a share of the first time; null while it is not. */
const again = (d: Extract<Doing, { is: "blow" }>, u: number): number | null => {
  const all = landings(d), i = all.findIndex((h) => h > u), from = all[i - 1], to = all[i];
  if (from === undefined || to === undefined) return null;
  const top = Math.max(from + AGAIN.holds + 40, to - AGAIN.go);
  return AGAIN.back * ease.out(part(u, from + AGAIN.holds, top)) * (1 - ease.hurl(part(u, top, to)));
};
type Actor = {
  readonly who: FigureId; readonly kind: "hero" | "foe"; foe: string; beast: Beast | null;
  x: number; y: number; tall: number; face: 1 | -1;
  doing: Doing | null;
  knocks: Knock[]; swells: Swell[];
  /** The pose it waits in. */
  pose: string;
  /** A pose it is put in for a while by what is done to it. */
  put: { readonly pose: string; readonly from: number; readonly to: number } | null;
  next: number;
  /** Loy in the open: the shell that has still to come down on her, by its number (told.ts `numbered`). */
  stands: number;
  /** Who it is once this step is told, where it stands then and how high, and where what it climbed out of does. */
  then?: { readonly foe: string; readonly x: number; readonly y: number; readonly tall: number; readonly left?: { readonly x: number; readonly tall: number } };
  /** How much of its health a foe has, a share. */
  health: number;
  /** The shell he runs for, a word, and how much of it is left. */
  runsFor: readonly [shell: number, left: number];
  /** How many of its kind stood before it when the fight began. */
  kin: number;
  fallen: boolean; gone: boolean;
  /** The last of them to go down: its drawing stays on the leaf until that is turned. */
  last?: boolean;
  /** When a dead one goes down into the leaves, out of the way of those that stand. */
  leaves: number;
  readonly rank: string;
  /** Moved to another place on the page: from how far, px, and since when. */
  slid: { readonly from: number; readonly t: number; /** And from so much higher, px. */ readonly up?: number };
  /** It has struck her down, and stays nearer to her than its place: by this share of the way it went. */
  over?: number;
  /** When Shell last went on it. */
  lit: number;
  /** She has clapped her cast over it: nothing else of it is seen. */
  shut: boolean;
  /** Cracked, Numb, Leaking, as the page has them. */
  cracked: boolean; numb: boolean; leaking: boolean;
  readonly seed: number;
  /** The pose it waited in before this one, and since when it has this one. */
  was?: string; posed?: number; /** How long it takes into it. */ turns?: number;
  /** How long it has waited to come on for its picture, ms. */
  waited?: number;
};

/** Where it is and in what shape: `gx`, `gy` px of its way across the stage. */
type Sample = { readonly pose: string; readonly s: Shape; readonly gx: number; readonly gy: number; readonly arm?: Arm };

/** It is on its way to be somebody's, and no longer hers (blows.ts `Blow.cast`): in `ms` from `t`, from where it lay or stood. */
type Gone = "worn" | "thrown" | "clapped";
const going = (is: Cast["is"]): is is Gone => is === "worn" || is === "thrown" || is === "clapped";

/** One of the two shells that are hers and that she is not in: the last she shed, behind her, and the one stood up before her. */
type Cast = {
  /** `left`: it is no longer there, and she steps back to her place. */
  is: "none" | "whole" | "left" | "falls" | "breaks" | Gone;
  readonly before: boolean;
  t: number; tall: number;
  /** How red it was as she climbed out of it. */
  red: number; knocks: Knock[]; from: number; onto: number;
  /** When it lands behind her. */
  over: number;
  /** When somebody else has it. */
  taken?: number;
  ms?: number;
  /** The one whose place it takes: it is seen until this one is there. */
  was?: Cast;
  /** A dead beast's, and not one of hers. */
  beasts?: boolean;
};
/** The Doorhead shut: whoever is behind it goes in by so much of the way between them, a little up the ground and into the shade. */
/** How long one that goes takes to be out of the picture, ms. */
const leaves = (foe: string): number => (fromAbove(foe) ? 560 : 380);
const DOOR = { is: "doorhead", open: "open", ms: 300, in: 0.24, up: 0.02, dark: 0.24 };
/** The shell behind her, against her own: two claws of one blue beside one another were one heap. */
const PALE = 0.34;
/** Pushed over: how long it tips, and how long it lies whole before it goes to pieces. */
const TOPPLES = { tips: 230, lies: 1000 } as const;
/** Where the others of a pile lie, off the feet of the one that stands on them, shares of its height: the furthest back first. */
const HEAPED = [{ x: -0.04, y: 0.02 }, { x: 0.1, y: 0 }, { x: -0.16, y: -0.01 }] as const;
/** Hers still: the Squire may have got into it, and left her another. */
const stillHers = (c: Cast): boolean => c.is === "whole" && c.taken === undefined;
const noCast = (before: boolean): Cast => ({ is: "none", before, t: Number.NEGATIVE_INFINITY, tall: 0, red: 0, knocks: [], from: 1, onto: 0, over: Number.NEGATIVE_INFINITY });

/** As it is there at rest, for the next to come to; and not what was there before it. */
const atRest = ({ was, ...c }: Cast): Cast => ({ ...c, t: Number.NEGATIVE_INFINITY, over: Number.NEGATIVE_INFINITY, from: 1, knocks: [] });

/** How long one takes to its new place when others come or go, ms. */
const SLIDES_MS = 260;
/** And the shell she shed to whoever takes it from her. */
const TAKEN_MS = 340;
/** How much of the way to whoever gets it a shell that is thrown goes. */
const THROWN = 0.86;
/** So far before where she stands she splits her shell, a share of her height. */
const SPLITS_AT = 0.12;
/** The dead beast she drags over, stood on end, and how it stands. */
const DRAGGED = "foe/slater/rest", ON_END = 1.38;
/** What its splinters are of. */
const bitsOf = (c: Cast): { readonly of: string; readonly red: number } => (c.beasts === true ? { of: DRAGGED, red: 0 } : { of: "cast/stand", red: c.red });

const ENTER_MS = 420;
/** How long a beast takes into another shape; and one that is thrown on its back: how long it sticks to what threw it, when it is down, how high it goes, and when it lies still. */
const TURNS_MS = 260;
export const OVER = { sticks: 90, lands: 520, high: 0.4, ms: 860 } as const;
/** So long after a foe comes on it shows its blow, over it is so quickly, and a picture is waited for no longer than this. */
const SHOWS_MS = -30, WAITS_MS = 2500;
/** How far one is that has gone such a share of its steps: the first are the longest. */
const WENT = (gone: number): number => 0.55 * gone + 0.45 * ease.out(gone);
/** Struck in the middle of her own card, so long passes before she draws back again. */
export const STAGGERS_MS = 280;
/** What has rolled home puts its head out again so near the end of the way. Between two hits of one blow: how long what strikes is held where it met, how far back it goes of the whole way it was drawn, and how long it takes in again. */
const OUT_AT = 0.86, AGAIN = { holds: 50, back: 0.6, go: 60 } as const;
/** Shown at nobody, a blow is shown larger than it is struck. */
const more = (b: Bent): Bent => Object.fromEntries(Object.entries(b).map(([k, n]) => [k, k === "sx" || k === "sy" ? 1 + (n - 1) * 1.9 : k === "about" ? n : n * 1.9]));
const SHOWS = { wind: 170, wait: 60, go: 60, stop: 60, stay: 50, back: 260, step: 0, leap: 0, mark: "none", force: 0 } as const;
/** On the leaf: how long her colour takes to be laid on, how long after it its contour is drawn, how long what comes off her falls, and a contour takes to catch up with a blow; when the colour of what has died is off, and its drawing begins to go and is gone. */
const TINTS_MS = 420, LINES_MS = 100, FALLS_MS = 460, LAGS_MS = 240, SCRAPES_MS = [420, 640, 960] as const;
/** The man with nothing on, and how long he takes to walk off. */
const MAN = "loy";
/** Let go, he gets up, stoops, puts the old gauntlet down, straightens, and walks out: when each is done, ms. */
const MEAL = { lifts: 300, bites: [400, 580, 760] };
const GOES = { up: 700, stoops: 1250, lays: 1450, straight: 2000, out: 4800 }, HIS_STEP = 370;
/** The second and third of a kind in a fight that have no picture of their own: a little shorter or taller, in more shade, and each holds itself its own way. */
const KIN: readonly (readonly [tall: number, dark: number, stands: Bent])[] = [
  [1, 0, {}], [0.955, 0.1, { rear: 0.06, lean: -0.05, sx: 0.98 }], [1.035, 0.04, { lean: 0.05, sy: 0.955, sx: 1.03 }], [0.975, 0.07, { rear: 0.03, bend: 0.04, sx: 0.97 }], [1.015, 0.12, { lean: -0.05, sy: 1.02 }],
];
/** A dead beast lies for so long while others stand, and then goes down into the leaves. */
const LIES_MS = 700, SINKS_MS = 900;
/** How far her blue has gone over to a cooked red, by how much Red she has: at 8 she is done. */
const REDS = [0, 0.14, 0.32, 0.42, 0.56, 0.66, 0.78, 0.88, 1] as const, REDDENS_MS = 320;
/** So little health, and what has come off it stays lying under it. */
const NEARLY = 0.34;
/** Who has struck her down stays over her: so much of the way it went for it. */
const OVER_HER = 0.6;
const STRIDE = 0.56;
/** How long she takes to draw herself up over the last of them. */
const UP_MS = 200;
/** How far her great claw comes down to her side as she does. */
const SETS = -0.3;
/** What a beast's one painted picture does for a pose that is not painted yet: over on its back, its wing-cases up, low, shut, open. */
const WITHOUT: Readonly<Record<string, Bent>> = {
  back: { rot: -2.98, about: 1, y: -0.03 }, charge: { sy: 0.95, rear: 0.1, rot: 0.04 }, low: { sy: 0.88, lean: 0.06 }, shut: { sy: 0.93, sx: 1.03 }, on: { sy: 0.92, rot: -0.12 },
  squeak: { rear: -0.12, x: -0.08 }, dart: { rot: 0.08, lean: 0.06 }, sting: { bend: 0.14, sy: 0.96 }, open: { sy: 1.05 },
  kneels: { sy: 0.84, bend: 0.16, lean: 0.08 },
};
/** How it is seen to become another, by the pose it takes: so long it draws in as it was, and then it gives. */
type Changes = { readonly ms: number; readonly draw: Bent; readonly gives: Bent; readonly force: number };
const CHANGES_AS: Changes = { ms: 130, draw: { sy: 0.95, sx: 1.03 }, gives: { sy: 0.86, sx: 1.07, shake: 0.006 }, force: 0 };
const CHANGES: Readonly<Record<string, Changes>> = {
  // The head and the foot go in, and the door comes to.
  shut: { ms: 230, draw: { reach: -0.16, sx: 0.9, x: 0.04 }, gives: { sy: 0.9, sx: 1.05, shake: 0.012 }, force: 0.7 },
  half: { ms: 90, draw: { sy: 0.9 }, gives: { sy: 1.12, sx: 0.95, shake: 0.008 }, force: 0.3 },
  bare: { ms: 110, draw: { sy: 0.88, shake: 0.01 }, gives: { sy: 1.1, sx: 0.96, shake: 0.008 }, force: 0.4 },
  whole: { ms: 200, draw: { sy: 0.94, sx: 0.97 }, gives: { sy: 1.09, sx: 1.03 }, force: 0 },
};
/** A dead beast as it lies till the fight is over. */
const FLAT: Bent = { sx: 0.8, sy: 0.62 };
/** The same of one who lies his whole length: he is turned, and it is his depth that goes. */
const LAID: Bent = { sx: 0.68, sy: 0.86 };
/** So long a great one lies there with all its colour on. */
const LIES_WHOLE_MS = 900;
/** How worn that picture is drawn: its bare places are not where they were on the standing one, and many of them hide how it lies. */
const DOWN_WORN = 0.4;
/** One that comes down in its own lying picture, as it lands. */
const LANDED = { sy: 0.8, sx: 1.08 } as const;
/** The shape one ends its fall in, and how it then goes flat; `lying`: it has a picture of itself down. With none a beast ends on its back, and one that stands upright flat on hers. */
const downAs = ({ falls: f, heavy }: Beast, lying: boolean): Bent => (lying || f.stays === true ? f.to : f.how === "flat" ? { rot: -1.5, sy: 0.96, y: 0.1, x: 0.36 } : f.how === "sinks" || heavy < 0.5 ? { ...f.to, rot: f.to.rot ?? 0 } : { rot: -3.02, about: 1, sy: 0.94 });
const flatAs = ({ falls: f }: Beast): Bent => (f.how === "flat" && f.stays !== true ? LAID : FLAT);
/** How `foe`, the `kin`th of its kind, lies on the pages after its fight: its picture, and how that is bent. */
export function liesAs(foe: string, kin: number): Pick<Look, "pic" | "s" | "alive"> {
  const beast = beastOf(foe), dir = faceOf(foe, kin) ?? dirOf(foe), down = `${dir}/${beast.falls.pose}`, own = has(down);
  return { ...(own && beast.falls.alive !== undefined ? { alive: beast.falls.alive } : {}), pic: own ? down : `${dir}/rest`, s: add(shape(own ? {} : downAs(beast, false)), beast.falls.stays === true || (own && beast.falls.reels !== undefined) ? {} : own ? FLAT : flatAs(beast)) };
}

/** A lord as the stage has him, his face where he is struck: seven tenths of his height up, over the ground his suit stands on. */
function inIt(f: StageFigure, suit: StageFigure): StageFigure {
  const l = lordOf(f.art.slice(6));
  return l === undefined ? f : { ...f, feet: { x: suit.feet.x - l.face[0] * suit.height, y: suit.feet.y }, height: (suit.height * l.face[1]) / 0.7 };
}
/** What she does bare with the crouch for a picture until its own comes. */
const FLINCHES = new Set(["hurt", "guard", "slip"]);

/** How far a shell of his that is broken leans till it comes down; and whether one does. */
const LEANS = 0.1;
const leaning = (a: { readonly doing: Doing | null }): boolean => a.doing?.is === "leans" || a.doing?.is === "comes";
/** She and the shell she is getting out of, in one picture. */
const BOTH = new Set(["hero/out", "hero/free"]);
/** How much of a blow's own bending is left where its pose is painted; and how long of its stay a painted one is held before she goes on up through it. */
const PAINTED = 0.3, MEETS = 0.4;

/** How high what she strikes with is in a picture, a share of her height. */
const TIPS: Readonly<Record<string, number>> = { "hero/crush": 0.57, "hero/jab": 0.83, "hero/soft-crush": 0.71, "hero/soft-jab": 0.53, "hero/guard": 0.5, "hero/idle": 0.86 };
/** The painted picture; of a foe that is not painted at all, the outline. */
const picOf = (key: string) => PICTURES[key] ?? (key.startsWith("foe/") && PICTURES[`${key.slice(0, key.lastIndexOf("/"))}/rest`] !== undefined ? undefined : outlineOf(key));
const has = (key: string): boolean => picOf(key) !== undefined;
/** Whom one leaves standing that climbs out a size larger, where that is painted. */
export const emptyOf = (foe: string): string | null => { const left = foe.replace(/_(\d)$/, "_empty_$1"); return left !== foe && has(`foe/${left.replaceAll("_", "-")}/rest`) ? left : null; };
/** Where a foe's pictures are. Loy in the shell of a boss has that boss's own. */
/** Where a foe's pictures are filed. */
export const dirOf = (foe: string): string => {
  // What she left him he wears as he wore her old one.
  const id = foe === "loy_cast" && PICTURES["foe/loy-her/rest"] !== undefined ? "loy-her" : foe.replaceAll("_", "-"), boss = id.replace(/^loy-/, "");
  return `foe/${PICTURES[`foe/${id}/rest`] === undefined && PICTURES[`foe/${boss}/rest`] !== undefined ? boss : id}`;
};

const kinOf = (f: StageFigure): number => f.mood?.["kin"] ?? 0;
/** Where the pictures of the second or third of a kind are, where it has a face of its own (`foe/chucker-out-2`). */
const faceOf = (foe: string, kin: number): string | null => {
  const dir = `${dirOf(foe)}-${kin + 1}`;
  return kin > 0 && PICTURES[`${dir}/rest`] !== undefined ? dir : null;
};

export class Company {
  private readonly actors = new Map<FigureId, Actor>();
  private order: FigureId[] = [];
  private bursts: Burst[] = [];
  private lying: Cast = noCast(false);
  private upright: Cast = noCast(true);
  /** How many more lie at the feet of the one that stands: the Dor's pile (scene.ts `heap`). */
  private heap = 0;
  /** The one a card uses: what lies there, else what stands (moult.ts `castOf`). */
  private used(): Cast | null { return [this.lying, this.upright].find(stillHers) ?? null; }
  private puts(c: Cast): void { if (c.before) this.upright = c; else this.lying = c; }
  /** The card she played last. */
  private card = "";
  /** When the cast last took a blow for her. */
  private took = Number.NEGATIVE_INFINITY;
  /** Her own state as the cues tell it: the scene's is the state the step began in while a step plays. */
  private soft = false;
  /** Since when, and until when, she is without the arm she has lost; and whether she is at the moment that is drawn. */
  private lost = { from: Number.POSITIVE_INFINITY, to: Number.POSITIVE_INFINITY };
  private short = false;
  private moults = 0;
  /** Her Shell against what her shell holds. */
  private full = 1;
  /** Her colour on its way from one height to another. */
  private tint = { from: 1, to: 1, t: Number.NEGATIVE_INFINITY };
  /** How much of her was painted as she began to moult: it stays on her till she is out of it. */
  private kept = 1;
  /** How red she is; `cooled`: she has shed it in the step that plays, whose page still says how red she was. */
  private red = { from: 0, to: 0, t: Number.NEGATIVE_INFINITY };
  /** How deep her feet are in the sand of the pit, a share of her height. */
  private sunk = 0;
  /** And how high they are over the floor of the picture, px. */
  private over = 0;
  private cooled = false;
  /** How far up her Shell is hard; `dried`: it has hardened in the step that plays, whose page still says how it was. */
  private hard = { from: 1, to: 1, t: Number.NEGATIVE_INFINITY };
  private dried = false;
  /** How far up her Shell would go with the card that is pointed at, or 0. */
  would = 0;
  /** How much of her is painted as she wakes, all of it hard, while the page shows her so; null else. */
  wakes: number | null = null;
  private hardness(t: number): readonly [number, number] {
    const { from, to, t: at } = this.hard, up = (a: number, b: number): number => from + (to - from) * ease.both(part(t, at + a, at + b));
    return [up(0, HARDENS.blue), up(HARDENS.gold, HARDENS.ms)];
  }
  private redness(t: number): number {
    return this.red.from + (this.red.to - this.red.from) * ease.both(part(t, this.red.t, this.red.t + REDDENS_MS));
  }
  /** What of it came off her last. */
  private fell = { left: 0, had: 0, hard: 1, t: Number.NEGATIVE_INFINITY };
  /** Her plates coming over her, from the middle outward. */
  private plated = Number.NEGATIVE_INFINITY;
  /** And since when she has had none, where that came by a blow and not by a moult. */
  private bared = Number.NEGATIVE_INFINITY;
  /** Where the first of the foes begins, where that was before, and since when: what is hers keeps clear of it. */
  private begins = { to: 1e4, was: 1e4, t: Number.NEGATIVE_INFINITY };
  /** After how many moults she had the shell that she last stood in. */
  private wore = 0;
  private last: { readonly who: FigureId; readonly blow: Blow; readonly doing: Extract<Doing, { is: "blow" }> } | null = null;
  private table: { t: number; px: number; near: number; dir: number; x: number; y: number }[] = [];
  private numbers: Struck[] = [];
  private ground = "";
  private count = 0;
  private struck = 0;
  /** Where everything stood still, by the page's clock: what the stage is at is that less all of it. */
  private clock = 0;
  private stills: { readonly from: number; readonly ms: number; readonly x: number; readonly y: number }[] = [];
  private felt(t: number): number {
    return this.stills.reduce((u, s) => u - clamp(t - s.from, 0, s.ms), t);
  }
  /** Nothing moves of itself, and nobody travels (motion off). */
  still = false;
  /** Whether the page is laid with gold, for a blow to knock off: Hasp's blue is not, nor the King's dark. */
  gilt = true;
  /** Every foe is down. */
  get lie(): boolean {
    const foes = [...this.actors.values()].filter((a) => a.kind === "foe");
    return foes.some((a) => a.fallen) && foes.every((a) => a.fallen || a.gone);
  }
  /** A boss has gone down, and nobody stands but her. */
  get won(): boolean {
    return this.lie && [...this.actors.values()].some((a) => a.rank === "boss" && a.fallen);
  }

  // ---- who is there -------------------------------------------------------------------------------------------------

  /** The scene as the page has it now; `playing`: a step's cues are still coming, and they say how everybody is. */
  /** `back`: one came to this by UNDO, or forward again, and no step led here. */
  place(scene: StageScene, clock: number, playing: boolean, back = false): void {
    const now = this.felt(clock), as = JSON.stringify(scene.figures.map((f) => [f.id, f.art, f.mood]));
    this.ground = scene.backdrop ?? "";
    this.room = roomOf(scene.rect.w);
    this.above = scene.rect.y;
    const first = this.actors.size === 0;
    const here = new Set(scene.figures.map((f) => f.id));
    if (!here.has(HERO)) return;
    // Another fight: nobody of the last one is left.
    const hero = scene.figures.find((f) => f.id === HERO)!;
    const fight = hero.mood?.["fight"] ?? 0;
    this.full = hero.mood?.["full"] ?? 1;
    const level = this.soft && playing ? 0 : clamp(this.full), another = !first && fight !== this.fight;
    const begins = hero.mood?.["begins"] ?? 1e4;
    if (begins !== this.begins.to) this.begins = first || another || this.still ? { to: begins, was: begins, t: Number.NEGATIVE_INFINITY } : { to: begins, was: this.begins.to, t: now };
    this.paints(level, now, first || this.still);
    if (!playing) { this.cooled = false; this.dried = false; }
    const old = Math.min(this.dried ? this.hard.to : clamp(hero.mood?.["old"] ?? 1), clamp(this.full));
    if (old !== this.hard.to) this.hard = { from: old, to: old, t: Number.NEGATIVE_INFINITY };
    const red = this.cooled ? 0 : REDS[Math.min(REDS.length - 1, hero.mood?.["red"] ?? 0)]!;
    if (red !== this.red.to) this.red = { from: first || another || this.still ? red : this.redness(now), to: red, t: now };
    if (another) this.clear();
    if (back) this.undone(here, as);
    else if (!playing && this.settled.at(-1)?.as !== as) this.settled.push({ as, count: this.count });
    this.fight = fight;
    this.opening = playing && (this.opening || first || another);
    if (this.opening && ![...this.actors.values()].some((x) => x.kind === "foe")) this.coming = { ...comingOf(scene.figures.filter((f) => f.id !== HERO).map((f) => f.weight)), t: now };
    this.order = scene.figures.map((f) => f.id);
    let k = 0;
    const suit = scene.figures.find((f) => f.art === `enemy/${SUIT}`);
    for (const told of scene.figures) {
      const f = suit === undefined ? told : inIt(told, suit);
      const was = this.actors.get(f.id);
      const a = was ?? this.enter(f, now, k);
      if (f.id !== HERO) {
        if (was === undefined && this.opening && !this.still) this.due.push({ t: now + setsOut(k, kinOf(f)) + this.coming.from + this.coming.ms + SHOWS_MS, who: f.id });
        k += 1;
      }
      const m = f.mood ?? {}, turned = m["then"] === undefined ? undefined : { foe: wordAt(m["then"]), x: m["thenAt"]!, y: m["thenOn"]!, tall: m["thenTall"]!, ...(m["leftAt"] === undefined ? {} : { left: { x: m["leftAt"], tall: m["leftTall"]! } }) };
      if (turned === undefined) delete a.then;
      else a.then = turned;
      // One that has become another in this step is not yet the one the page has, and stands where that will be.
      const foe = f.art.startsWith("enemy/") ? f.art.slice(6) : "", { x, y } = playing && foe !== a.foe && turned?.foe === a.foe ? turned : f.feet;
      if (was !== undefined && Math.abs(a.x - x) > 4 && !this.still) {
        const up = f.id === HERO && (f.mood?.["sunk"] ?? 0) > 0 ? a.y - f.feet.y : 0;
        a.slid = { from: a.x + this.slide(a, now) - x, t: now, ...(up === 0 ? {} : { up }) };
        // Down the sand she goes with some of it.
        if (up < 0) for (const k of [0, 90, 180]) this.kicks(now + k, a.x + (f.feet.x - a.x) * (k / 180), a.y - up * (k / 180), 1, 0.6, a.tall);
      }
      if (f.id === HERO) Object.assign(this, { sunk: f.mood?.["sunk"] ?? 0, over: f.mood?.["over"] ?? 0 });
      Object.assign(a, { x, y });
      if (!playing && foe !== a.foe) Object.assign(a, { foe, beast: beastOf(foe), pose: "" });
      a.tall = foe === a.foe ? f.height : a.then?.foe === a.foe ? a.then.tall : this.tallAs(a.foe, a.y);
      a.face = f.faces === "right" ? 1 : -1;
      if (back && was === undefined) a.doing = null;
      if (!playing || was === undefined) this.adopt(a, f, now, was === undefined);
    }
    // Who the scene has no more went down (and lies there), or was never told of: it is not there.
    for (const a of this.actors.values()) if (!here.has(a.who) && !a.fallen && a.doing?.is !== "leave" && !leaning(a) && a.doing?.is !== "waits" && !playing && !(a.doing?.is === "left" && this.actors.get(a.doing.by)?.foe === a.doing.as)) a.gone = true;
    if (!playing) { this.leftStanding(); this.nextShell(now, first || another); }
    const her = this.actors.get(HERO);
    if (her !== undefined && this.standing()) her.swells = her.swells.filter((w) => w.stays !== true);
  }
  /** How the fight stood after each step, and how many things had been flung about by then (`Burst.seed`). */
  private settled: { readonly as: string; readonly count: number }[] = [];
  /**
   * What the step taken back has done to the picture is undone with it. The foe it had killed stayed down, with his signs over
   * nobody, and the pieces of a shell it had broken lay there still (a player, 2026-12-27).
   */
  private undone(here: ReadonlySet<FigureId>, as: string): void {
    this.settled.length = this.settled.findLastIndex((x) => x.as === as) + 1;
    const { count } = this.settled.at(-1) ?? { count: 0 };
    this.bursts = this.bursts.filter((b) => b.lies === true && b.seed <= count);
    for (const a of [...this.actors.values()]) if (here.has(a.who) ? a.fallen || a.gone || a.doing !== null : !a.fallen) this.actors.delete(a.who);
    for (const a of this.actors.values()) Object.assign(a, { knocks: [], swells: [], put: null });
    Object.assign(this, { due: [], later: [], table: [], numbers: [], last: null });
  }
  /** The empty shell stands there as long as it has still to come down, and no longer; on a page opened after it broke too. */
  private leftStanding(): void {
    const loy = [...this.actors.values()].find((a) => a.stands !== 0 && !a.fallen && !a.gone), foe = loy === undefined ? "" : wordAt(loy.stands);
    const stands = [...this.actors.values()].filter((a) => a.doing?.is === "leans" && !a.gone);
    for (const a of stands) a.gone = a.foe !== foe;
    if (loy === undefined || stands.some((a) => !a.gone)) return;
    const h = this.husk({ ...loy, foe, tall: this.tallAs(foe, loy.y), beast: beastOf(foe), pose: "empty" });
    h.doing = { is: "leans", t: Number.NEGATIVE_INFINITY, from: { pose: "", s: shape(), gx: 0, gy: 0 } };
  }
  /** While he is in the open the shell he runs for stands behind him: what she does to him is done to that one. */
  private nextShell(t: number, quiet: boolean): void {
    const loy = [...this.actors.values()].find((a) => a.runsFor[0] !== 0 && !a.fallen && !a.gone), foe = loy === undefined ? "" : wordAt(loy.runsFor[0]), to = loy?.runsFor[1] ?? 0;
    const waits = this.waiting();
    if (waits !== undefined && waits.foe !== foe) waits.gone = true;
    if (loy === undefined) return;
    const w = waits === undefined || waits.gone ? this.husk({ ...loy, foe, tall: AWAY.tall * this.tallAs(foe, loy.y), beast: beastOf(foe), pose: "empty" }) : waits, d = w.doing?.is === "waits" ? w.doing : null;
    if (d === null) w.doing = { is: "waits", t: quiet || this.still ? Number.NEGATIVE_INFINITY : t, since: Number.NEGATIVE_INFINITY, from: to, to };
    else if (d.to !== to) w.doing = { ...d, since: t, from: d.to, to };
  }
  private waiting(): Actor | undefined {
    return [...this.actors.values()].find((a) => a.doing?.is === "waits" && !a.gone);
  }
  private fight = 0;
  /** The step that plays is the one the fight begins with. */
  private opening = false;
  /** How they come on in the fight that has just opened, and since when. */
  private coming: Coming & { readonly t: number } = { ...comingOf([]), t: Number.NEGATIVE_INFINITY };
  /** Whether a great foe's name stands in the border. */
  names(t: number): "is" | "goes" | null {
    const u = t - this.coming.t - GREAT.named;
    return this.still || this.coming.deals !== GREAT.deals || u < 0 || u >= GREAT.names ? null : u < GREAT.names - 200 ? "is" : "goes";
  }
  /** Whoever has come on and has not shown yet what it means to do. */
  private due: { t: number; readonly who: FigureId }[] = [];
  /** What comes by itself, a while after its cue. */
  private later: { readonly t: number; readonly then: (t: number) => void; /** Whose walk it goes with. */ readonly who?: FigureId }[] = [];
  /** Come on, it does one thing of its own: the blow it shows, where it stands, at nobody. */
  private shows(a: Actor, t: number): void {
    const [, move = ""] = wordAt(a.next).split(":");
    if (this.suit(a)?.doing?.is === "blow") return;
    if (a.shut || a.beast === null || move === "") return void a.swells.push({ t, ms: 420, to: { sy: 0.94, sx: 1.03 } });
    // The second of two alike looks up as the first one shows its blow.
    if (a.kin % 2 === 1 && this.face(a) === null) return void a.swells.push({ t, ms: 560, to: { rear: 0.13, lean: -0.07, sy: 1.05 } });
    const { draw, hit, poses, at } = moveBlow({ foe: a.foe, move, hits: 1, most: 6, through: false });
    this.strike(a, { draw: more(draw), hit: { ...more(hit), x: 1.9 * (hit.x ?? 0) + 0.1 }, poses, at, ...SHOWS }, t, null);
  }
  /** Nobody comes on before there is a picture of it: those still to be fetched wait at the edge, for a while. */
  awaits(ready: (pic: string) => boolean, clock: number): void {
    const t = this.felt(clock);
    for (const a of this.actors.values()) {
      const d = a.doing;
      if (a.kind !== "foe" || d?.is !== "enter" || (d.how !== "side" && d.how !== "walks" && d.how !== "down") || t < d.t || t > d.t + 60 || ready(this.picture(a, a.pose))) continue;
      const more = t - d.t + 17;
      if ((a.waited = (a.waited ?? 0) + more) > WAITS_MS) continue;
      a.doing = { ...d, t: d.t + more };
      this.due = this.due.map((x) => (x.who === a.who ? { ...x, t: x.t + more } : x));
      this.later = this.later.map((x) => (x.who === a.who ? { ...x, t: x.t + more } : x));
      if (a.rank === "boss") this.coming = { ...this.coming, t: this.coming.t + more };
    }
  }
  /** Whether everybody who has to be there has a picture. */
  painted(ready: (pic: string) => boolean): boolean {
    return this.order.length > 0 && this.order.every((id) => { const a = this.actors.get(id); return a === undefined || ready(this.picture(a, a.pose)); });
  }
  /** What the foes have of the page's width. */
  private room = 1000;
  /** How much of the page is above the stage. */
  private above = 0;
  /** Where the picture begins under its border. */
  top = 0;
  /** Where the foes' signs stand on the page now, by their middles: a number stands clear of them. */
  signs: () => readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] = () => [];
  /** Her shell on its nail: how much of it has its colour, since when, and since when it is on its way down to her. */
  private hung: { readonly n: number; readonly hard: number; readonly t: number; readonly off: number } | null = null;
  /** Where the picture on the leaf begins and ends across the page: they come from behind its border. */
  sides: readonly [number, number] = [36, 1692];
  /** How high one stands that the page has not laid out yet (table.tsx `layoutOf`). */
  private tallAs(foe: string, feet: number): number {
    return tallAs(foe, this.actors.get(HERO)?.tall ?? 400, feet, this.room);
  }

  private clear(): void {
    this.actors.clear();
    this.due = [];
    this.later = [];
    this.bursts = [];
    this.lying = noCast(false);
    this.upright = noCast(true);
    this.last = null;
    this.table = [];
    this.numbers = [];
    this.settled = [];
  }

  /** One that somebody has just climbed out of comes from there, not from the edge. */
  private leftBy(foe: string, x: number): { readonly far?: number } {
    const h = [...this.actors.values()].find((a) => a.doing?.is === "left" && a.foe === foe && !a.gone);
    return h === undefined ? {} : { far: h.x - x };
  }
  /** As a fight opens she comes from behind the left border and they from behind the right one; a great beast in fewer steps, a small one in more. */
  private walksOn(f: StageFigure, foe: string): { readonly far: number; readonly steps: number; readonly heavy?: number } {
    if (foe === "") return { far: this.sides[0] - f.feet.x - 0.5 * f.height, steps: COMES.steps };
    return { far: this.sides[1] - f.feet.x + reachOf(foe)[0] * f.height, steps: f.weight === "boss" ? 2 : f.weight === "heavy" ? 3 : kinOf(f) % 2 === 0 ? 5 : 4, ...(f.weight === "medium" ? {} : { heavy: this.coming.heavy }) };
  }
  private enter(f: StageFigure, now: number, k: number): Actor {
    const foe = f.art.startsWith("enemy/") ? f.art.slice(6) : "";
    const a: Actor = {
      who: f.id, kind: f.id === HERO ? "hero" : "foe", foe, beast: foe === "" ? null : beastOf(foe),
      x: f.feet.x, y: f.feet.y, tall: f.height, face: f.faces === "right" ? 1 : -1,
      doing: this.still ? null : this.opening ? { is: "enter", ...(foe === "" ? { t: now + COMES.from, ms: COMES.ms } : { t: now + this.coming.from + setsOut(k, kinOf(f)), ms: this.coming.ms }), how: foe === "grub" ? "ground" : fromAbove(foe) ? "down" : "walks", ...this.walksOn(f, foe) } : { is: "enter", t: now + 60 * k, ms: ENTER_MS, how: foe === "grub" ? "ground" : "side", ...this.leftBy(foe, f.feet.x) },
      knocks: [], swells: [], pose: "", put: null, next: 0, stands: 0, health: f.mood?.["health"] ?? 1, runsFor: [0, 0], kin: kinOf(f), fallen: false, gone: false, leaves: Number.POSITIVE_INFINITY, rank: f.weight, slid: { from: 0, t: Number.NEGATIVE_INFINITY }, lit: Number.NEGATIVE_INFINITY, shut: false, cracked: false, numb: false, leaking: false, seed: seedOf(f.id + foe),
    };
    this.actors.set(f.id, a);
    if (a.doing?.is === "enter" && (a.doing.heavy ?? 0) > 0) this.treads(a, a.doing);
    return a;
  }
  /** Each step of a heavy one comes down on the ground, and she feels it. */
  private treads(a: Actor, d: Extract<Doing, { is: "enter" }>): void {
    const n = d.steps ?? 3, heavy = d.heavy ?? 0, flies = a.beast?.hangs !== undefined;
    for (let k = 0; k < n; k++) this.later.push({ who: a.who, t: d.t + d.ms * LANDS(k, n, heavy), then: (t) => {
      const x = a.x + (d.far ?? 0) * (1 - WENT((k + 1) / n));
      this.feel(t, (flies ? 4 : 10) * heavy, (flies ? 0.006 : 0.016) * heavy, 1, x, a.y);
      if (!flies) this.kicks(t, x, a.y, 0, heavy, a.tall);
      if (heavy > 0.5) this.actors.get(HERO)?.swells.push({ t, ms: 420, to: { sy: 0.965, x: -0.012 * (k + 1), rot: -0.012 } });
    } });
  }

  /** A figure as the page says it stands, once nothing more is told of the step. */
  private adopt(a: Actor, f: StageFigure, now: number, fresh: boolean): void {
    const mood = f.mood ?? {};
    const pose = this.poseOf(a, wordAt(mood["pose"]));
    if (pose !== a.pose) { if (fresh) Object.assign(a, { was: a.pose, pose, posed: -1e9 }); else this.poses(a, pose, now); }
    const next = mood["next"] ?? 0;
    Object.assign(a, { cracked: (mood["cracked"] ?? 0) > 0, numb: (mood["numb"] ?? 0) > 0, leaking: (mood["leaking"] ?? 0) > 0 });
    const turned = a.next !== next && a.next !== 0;
    a.next = next;
    a.stands = mood["stands"] ?? 0;
    a.health = mood["health"] ?? 1;
    a.runsFor = [mood["runsFor"] ?? 0, mood["left"] ?? 0];
    if (a.kind === "hero") {
      const soft = (mood["soft"] ?? 0) === 1;
      const moults = mood["moults"] ?? 0;
      if (soft !== this.soft && !fresh && !soft) this.plated = now;
      if (fresh) this.wore = soft && (mood["cast"] ?? 0) > 0 ? moults - 1 : moults;
      else if (soft && !this.soft) this.wore = moults;
      this.soft = soft;
      this.moults = moults;
      this.heap = mood["heap"] ?? 0;
      const hung = mood["hung"] ?? 0;
      this.hung = hung === 0 ? null : this.hung === null || fresh ? { n: hung, hard: 0, t: Number.NEGATIVE_INFINITY, off: Number.POSITIVE_INFINITY } : { ...this.hung, n: hung };
      if ((mood["lost"] ?? 0) > 0 !== (now >= this.lost.from && now < this.lost.to)) this.lost = { from: (mood["lost"] ?? 0) > 0 ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY, to: Number.POSITIVE_INFINITY };
      const lay = stillHers(this.lying), dead = mood["dead"] === 1;
      for (const [c, want] of [[this.lying, (mood["cast"] ?? 0) > 0], [this.upright, (mood["stand"] ?? 0) > 0]] as const) {
        if (want && c.before && (dead || moults > 0)) c.beasts = dead;
        if (want === stillHers(c)) continue;
        // One that stands there before she has climbed out of any is not hers: she has bought it, or carried it off.
        this.puts(want ? { ...noCast(c.before), is: "whole", t: fresh ? Number.NEGATIVE_INFINITY : now, tall: a.tall * grown(this.moults - 1), red: this.lying.red, from: c.before && lay ? 0 : 1, beasts: c.before && (dead || moults === 0) } : { ...c, is: "left", t: now });
      }
      return;
    }
    a.shut = mood["shut"] === 1;
    if (turned && this.soft && !this.still) {
      // Bare, she starts at every one of them that changes its mind.
      const hero = this.actors.get(HERO);
      hero?.swells.push({ t: now + 40, ms: 420, to: { x: -0.035, lean: -0.05, sy: 0.965, shake: 0.004 } });
    }
  }

  // ---- what happens -------------------------------------------------------------------------------------------------

  snap(): void {
    for (const a of this.actors.values()) {
      if (a.doing?.is === "fall") a.fallen = true;
      if (a.fallen && a.leaves < Number.POSITIVE_INFINITY) a.gone = true;
      if (a.doing?.is === "leave" || a.doing?.is === "comes") a.gone = true;
      if (a.doing?.is === "fall" && this.still) a.gone = false;
      a.doing = a.doing?.is === "leans" || a.doing?.is === "dies" || a.doing?.is === "waits" ? { ...a.doing, t: Number.NEGATIVE_INFINITY } : a.fallen ? { is: "fall", t: Number.NEGATIVE_INFINITY, from: { pose: a.pose, s: shape(), gx: 0, gy: 0 } } : null;
      a.knocks = [];
      a.swells = [];
      a.put = null;
      a.posed = -1e9;
    }
    this.table = [];
    this.due = [];
    this.later = [];
    this.tint = { ...this.tint, from: this.tint.to, t: Number.NEGATIVE_INFINITY };
    this.fell = { left: 0, had: 0, hard: 1, t: Number.NEGATIVE_INFINITY };
    this.plated = Number.NEGATIVE_INFINITY;
    for (const c of [this.lying, this.upright]) {
      Object.assign(c, { t: Number.NEGATIVE_INFINITY, over: Number.NEGATIVE_INFINITY, knocks: [] });
      if (c.is !== "whole") c.is = "none";
    }
    this.bursts = this.bursts.filter((b) => b.lies === true && b.kind !== "chips").map((b) => ({ ...b, t: Number.NEGATIVE_INFINITY }));
    this.last = null;
  }

  beat(b: Beat, clock: number, dur: number): void {
    const t = this.felt(clock);
    if (b.beat === "own" && (b.move === "last" || b.move === "ends" || b.move === "stops")) {
      // The blow it falls to: everything stops dead on it, the look goes slowly in, and then it falls at once.
      const a = this.actors.get(b.who);
      if (a === undefined || this.still) return;
      this.stills.push({ from: clock + 16, ms: b.n ?? 0, x: a.x, y: a.y - a.tall * 0.5 });
      if (b.move === "stops") this.later.push({ t: t + 24, then: (at) => this.holds(a, at) });
      if (b.move === "ends") this.later.push({ t: t + 24, then: (at) => { if (!a.fallen) this.falls(a, at); } });
      return;
    }
    if (b.beat === "own" && b.move === "dies") {
      const her = this.actors.get(HERO);
      if (her === undefined) return;
      const down = (at: number, from: Sample): void => void Object.assign(her, { doing: { is: "dies", t: at, from }, knocks: [], swells: [] });
      if (this.still) return down(Number.NEGATIVE_INFINITY, this.sample(her, t));
      this.stills.push({ from: clock + 16, ms: HERS.holds, x: her.x, y: her.y - her.tall * 0.5 });
      this.later.push({ t: t + 24, then: (at) => down(at, this.sample(her, at)) });
      // Nothing comes off her any more, and who struck her stays over her.
      this.bursts = this.bursts.filter((x) => x.lies === true || (x.kind !== "flakes" && x.kind !== "litter" && x.kind !== "chips"));
      const by = this.last === null ? undefined : this.actors.get(this.last.who);
      if (by?.doing?.is === "blow") by.over = OVER_HER;
      return;
    }
    this.clock = clock;
    switch (b.beat) {
      case "turn": return b.who === HERO ? this.sweep(t) : undefined;
      case "own": return this.own(b, t);
      case "hit": return this.hit(b, t, dur);
      case "guard": return this.guard(b.who, b.amount, t);
      case "heal": this.numbered(b.who, "heal", b.amount); return this.swell(b.who, t, 520, { sy: 1.03, sx: 1.015, breath: 0.03 });
      case "status": return b.delta > 0 ? this.status(b.who, b.glyph, t) : undefined;
      case "arrive": {
        const a = this.actors.get(b.who);
        if (a !== undefined && !this.still) a.doing = { is: "enter", t, ms: Math.max(ENTER_MS, dur), how: a.foe === "grub" ? "ground" : "side", ...this.leftBy(a.foe, a.x) };
        return;
      }
      case "defeat": {
        const a = this.actors.get(b.who);
        // What has been eaten does not walk off as well.
        if (a === undefined || (a.doing?.is === "leave" && a.doing.up !== undefined)) return;
        if (b.how === "flee") {
          // She lets him go: he gets up, puts the gauntlet down where she can see it, and goes at his own pace.
          const man = a.foe === MAN, her = this.actors.get(HERO)?.tall ?? a.tall;
          if (man) this.burst({ kind: "gauntlet", t: this.still ? t : t + GOES.lays, x: a.x + a.face * her * 0.34, y: a.y + 4, dir: a.face, force: 0, size: her * 0.42, floor: a.y });
          a.doing = man ? { is: "leave", t, ms: GOES.out, how: "walks" } : { is: "leave", t, ms: leaves(a.foe) };
        }
        else if (!a.fallen) this.falls(a, t);
        return;
      }
      default: return;
    }
  }

  /** The blow has gone as far as it goes: a shell has borne it, and chips are all that comes off; a man in the open has slipped the rest. She is put back by it herself. */
  private holds(a: Actor, t: number): void {
    const open = a.foe === "loy_open", x = this.stood(a, t) - this.front(a, this.picture(a, a.pose)) * 0.42;
    a.swells.push({ t, ms: 460, to: open ? { x: -0.16, lean: -0.14, sy: 0.92 } : { sy: 1.035, sx: 1.02, rear: 0.04, shake: 0.005 } });
    this.swell(HERO, t, 420, { x: -0.06, lean: -0.1, sy: 0.97 });
    if (open) return;
    this.burst({ kind: "chips", t, x, y: a.y - a.tall * 0.55, dir: -1, force: 0.7, size: a.tall, of: this.picture(a, a.pose), floor: a.y, whose: a.who, n: 7, big: true });
    this.feel(t, 6, 0, -1, a.x, a.y);
  }
  /** The Dowager has what she climbed out of in her claws, and it goes in three bites. */
  private meal(a: Actor, empty: readonly Actor[], t: number): void {
    const x = a.x + a.face * this.front(a, this.picture(a, a.pose)) * 0.5, up = a.tall * 0.42;
    for (const e of empty) {
      if (e.doing?.is === "left") { e.gone = true; continue; }
      e.doing = { is: "leave", t, ms: MEAL.bites.at(-1)!, to: x - e.x, up };
      for (const [k, at] of MEAL.bites.entries()) this.burst({ kind: "chips", t: t + at, x, y: a.y - up - e.tall * 0.4, dir: k % 2 === 0 ? 1 : -1, force: 0.35, size: e.tall, of: this.picture(e, e.pose), floor: a.y, n: 5 });
    }
    a.swells.push({ t, ms: MEAL.lifts, to: { bend: 0.05, reach: 0.04, sy: 0.98 } });
    for (const at of MEAL.bites) a.swells.push({ t: t + at - 60, ms: 200, to: { lean: 0.05, reach: 0.04, sy: 0.97, bend: 0.05 } });
  }
  /** Whether any of them is on its feet. */
  private standing(): boolean { return [...this.actors.values()].some((x) => x.kind === "foe" && !x.fallen && !x.gone && x.doing?.is !== "leave" && x.doing?.is !== "left"); }
  private falls(a: Actor, t: number): void {
    const suit = this.suit(a);
    if (suit !== null) {
      // His window is empty, and what he worked jerks.
      const x = a.x, y = a.y - a.tall * 0.7;
      Object.assign(a, { fallen: true, doing: { is: "fall", t: Number.NEGATIVE_INFINITY, from: this.sample(a, t) } });
      this.burst({ kind: "chips", t, x, y, dir: 1, force: 0.8, size: suit.tall, of: this.picture(suit, ""), floor: a.y, n: 9 });
      return void suit.swells.push({ t, ms: 620, to: { sy: 0.95, rot: 0.03, shake: 0.012 } });
    }
    const f = a.beast!.falls;
    // Her cast lies on her side again, and he in his rags.
    if (a.foe === "squire") a.pose = "";
    const from = this.sample(a, t), stead = this.without(a, from.pose, t);
    if (stead !== null) add(from.s, stead);
    a.fallen = true;
    a.doing = { is: "fall", t, from };
    this.feel(t + f.ms * f.lands, f.force >= 0.5 ? 8 * f.force : 0, 0.02 * f.force, 0, a.x, a.y);
    if (f.force > 0.1) this.kicks(t + f.ms * f.lands, a.x, a.y, 0, f.force, a.tall);
    // The last of them is down: she draws herself up, once she is home.
    const her = this.actors.get(HERO), d = her?.doing, home = d?.is === "blow" ? d.t + Math.max(lead(d.blow), ...landings(d)) + d.blow.stop + d.blow.stay + d.blow.back * 0.7 : t;
    a.last = !this.standing();
    if (her !== undefined && a.last) her.swells.push({ t: Math.max(home, t + f.ms * f.lands + 100), ms: UP_MS, to: this.soft ? { sy: 1.07, lean: -0.1, bend: -0.1 } : { sy: 1.075, lean: -0.13, bend: -0.06, sx: 0.98 }, stays: true });
  }

  /** The empty shell he left comes down, on her: its head end lands where she stands. */
  private comesDown(blow: Blow, t: number, to: FigureId | null): void {
    const h = [...this.actors.values()].find((x) => x.doing?.is === "leans" && !x.gone), v = this.actors.get(to ?? HERO);
    if (h === undefined) return;
    if (this.still || v === undefined) return void (h.gone = true);
    const lands = t + lead(blow);
    h.doing = { is: "comes", t, blow, far: Math.max(0, (this.stood(h, t) - this.stood(v, t)) - 0.62 * this.size(h)) };
    this.feel(lands, 12, 0.03, h.face, v.x, v.y);
    this.kicks(lands, v.x, v.y, 0, 1, h.tall);
  }
  /** What it was stays there for a while as somebody else: the shell he came out of. */
  private husk(a: Actor): Actor {
    this.count += 1;
    const h: Actor = { ...a, who: `husk:${this.count}` as FigureId, knocks: [...a.knocks], swells: [], put: null, rank: "medium", stands: 0, runsFor: [0, 0] };
    this.actors.set(h.who, h);
    Object.assign(a, { knocks: [], swells: [], put: null, pose: "", doing: null });
    return h;
  }
  private changes(a: Actor, foe: string): void {
    a.tall = a.then?.foe === foe ? a.then.tall : this.tallAs(foe, a.y);
    Object.assign(a, { foe, beast: beastOf(foe) });
  }
  /** The shell it is in breaks, and what was in it falls out on the ground. */
  private becomes(a: Actor, foe: string, t: number): void {
    const from = this.sample(a, t), pic = this.picture(a, a.pose), was = a.tall, whole = (): void => {
      // Whoever climbs out of it was not struck: what has been done to the shell is done to that.
      this.changes(a, foe);
      Object.assign(a, { health: 1, cracked: false, numb: false, leaking: false });
    };
    if (foe === a.foe) {
      // The same beast, only its head is off: flat on the ground, a moment of nothing, and up on its legs again.
      this.burst({ kind: "chips", t, x: a.x + a.face * this.front(a, pic) * 0.6, y: a.y - was * 0.5, dir: -a.face, force: 0.8, size: was, of: pic, floor: a.y, n: 6, big: true });
      a.pose = "headless";
      a.doing = this.still ? null : { is: "enter", t, ms: 1050, how: "again" };
      return;
    }
    if (tallOf(foe) > tallOf(a.foe)) {
      // One that stands up larger out of what it was.
      const less = tallOf(a.foe) / tallOf(foe), left = emptyOf(a.foe);
      if (left !== null) {
        // It stays on its feet with nobody in it, before her, till it is set aside to its own place.
        const h = this.husk(a);
        Object.assign(h, { foe: left, beast: beastOf(left), doing: { is: "left", t, by: a.who, as: foe }, health: 1, cracked: false, numb: false, leaking: false });
        // They come apart as she climbs, each to the place it has from then on, or two of nearly one size are seen as neither.
        const to = a.then?.foe === foe ? a.then : undefined;
        if (to !== undefined) a.y = to.y;
        if (to?.left !== undefined && !this.still) for (const [who, x] of [[a, to.x], [h, to.left.x]] as const) Object.assign(who, { x, slid: { from: who.x + this.slide(who, t) - x, t: t + 120 } });
      } else this.burst({ kind: "chips", t, x: a.x, y: a.y - was * 0.6, dir: 1, force: 0.9, size: was, of: pic, floor: a.y, n: 10, big: true });
      whole();
      if (!this.still) a.doing = { is: "enter", t, ms: 760, how: "grows", far: less };
      return this.feel(t + 380, 6, 0.01, 0, a.x, a.y);
    }
    const h = this.husk(a);
    for (const [k, high] of [0.72, 0.45].entries()) this.burst({ kind: "chips", t: t + 40 * k, x: h.x, y: h.y - was * high, dir: k === 0 ? 1 : -1, force: 1, size: was, of: pic, floor: h.y, n: 10, big: true });
    if (foe === "loy_open" && h.foe !== "loy_open" && h.foe !== "loy_cast") {
      // It stays on its feet, with nobody in it, till she ends her turn.
      h.doing = { is: "leans", t, from };
      h.pose = "empty";
      whole();
      if (!this.still) a.doing = { is: "enter", t: t + 60, ms: 620, how: "rolls", far: -0.3 * a.tall, high: was * 0.42 };
      return;
    }
    h.fallen = true;
    h.beast = { ...h.beast!, falls: h.foe === "loy_open" ? h.beast!.falls : HUSK, hangs: 0 };
    h.doing = { is: "fall", t, from };
    h.leaves = t + h.beast.falls.ms + LIES_MS;
    this.feel(t + HUSK.ms * HUSK.lands, 9, 0.02, 0, h.x, h.y);
    this.kicks(t + HUSK.ms * HUSK.lands, h.x, h.y, 0, 0.9, was);
    whole();
    if (!this.still) a.doing = { is: "enter", t: t + 60, ms: 620, how: "rolls", far: -0.55 * a.tall, high: was * 0.42 };
  }
  /** The pose the page says; where it cannot tell, it stands as it stood, and with a shell again if it had none. */
  private poseOf(a: Actor, pose: string): string {
    return pose !== SAME ? pose : a.pose === "bare" ? "whole" : a.pose;
  }
  /** What a rule has done to a beast: it takes its new shape there and then, and keeps it until it is told otherwise. */
  private poses(a: Actor, says: string, t: number): void {
    const pose = this.poseOf(a, says);
    if (pose === a.pose) return;
    if (pose === "dressed" && !this.still && stillHers(this.lying)) return this.getsIn(a, pose, t);
    const from = this.sample(a, t), was = a.pose, seen = this.picture(a, was), painted = seen !== this.picture(a, pose), over = pose === "back" && !this.still, up = was === "back" && painted && !this.still;
    Object.assign(a, { was, pose, posed: over ? t + OVER.sticks : t, turns: over ? OVER.lands - OVER.sticks : TURNS_MS });
    if (this.still) return;
    // A pose with no picture of its own is drawn as it waits, and that is the new one from here on: it is named by the picture it had.
    const as = this.picture(a, was) === seen ? was : seen;
    if (up) {
      // It gets its legs under it again.
      Object.assign(a, { doing: { is: "over", t, ms: OVER.ms, from, as, up }, swells: [] });
      return this.kicks(t + OVER.lands, a.x, a.y, 0, 0.5, a.tall);
    }
    if (!over) {
      if (a.fallen) return;
      if (!painted) return this.swell(a.who, t, 420, { sy: 0.95, sx: 1.03, shake: 0.006 });
      // It is seen to become the other: it draws itself together as it was, and as it gives comes the other picture.
      const draws = CHANGES[pose] ?? CHANGES_AS;
      a.put = { pose: as, from: t, to: t + draws.ms };
      this.swell(a.who, t, draws.ms * 4.5, draws.draw);
      this.swell(a.who, t + draws.ms, 460, draws.gives);
      if (draws.force > 0) { this.feel(t + draws.ms, 9 * draws.force, 0.02 * draws.force, 0, a.x, a.y); this.kicks(t + draws.ms, a.x, a.y, 0, draws.force, a.tall); }
      // Off the Slater comes the half it has cast.
      if (a.foe === "slater" && pose !== "whole") this.burst({ kind: "chips", t: t + draws.ms, x: a.x + a.tall * (pose === "" ? 0.7 : -0.5), y: a.y - a.tall * 0.5, dir: pose === "" ? 1 : -1, force: 0.6, size: a.tall, of: this.picture(a, "whole"), floor: a.y, n: 12, big: true });
      return;
    }
    if (this.last?.who === a.who) this.last = null;
    a.doing = { is: "over", t, ms: OVER.ms, from, as };
    a.swells = [];
    const lands = t + OVER.lands;
    this.feel(lands, 7, 0.016, 1, a.x, a.y);
    this.kicks(lands, a.x, a.y, 0, 0.9, a.tall);
  }
  /** What of the Shell she climbs out of is still on her: it goes as she comes out of it, and not before the seam opens. */
  climbs(t: number): number | null {
    const d = this.actors.get(HERO)?.doing;
    return d?.is !== "moult" || this.still || t >= d.t + d.m.round * 0.72 ? null : Math.round(d.shed * (1 - part(t, d.t + d.m.splits * 0.8, d.t + d.m.round * 0.72)));
  }
  /** The Squire runs to her cast behind her, and comes back in it. */
  private getsIn(a: Actor, pose: string, t: number): void {
    const hero = this.actors.get(HERO), there = (hero === undefined ? 0 : this.castsOf(hero).lies) - a.x;
    this.husk(a).doing = { is: "leave", t, ms: 360, to: there };
    this.lying.taken = t + 330;
    Object.assign(a, { pose, posed: -1e9, doing: { is: "enter", t: t + 340, ms: 460, how: "back", far: there } });
  }
  /** Off to where the next shell is, and back in it. */
  private putsOn(a: Actor, foe: string, cast: boolean, t: number): void {
    // The one in front of her, if it still stands, is the one he takes.
    const hers = stillHers(this.upright) ? this.upright : this.lying;
    const hero = this.actors.get(HERO), waits = cast ? undefined : this.waiting(), there = cast && hero !== undefined ? this.castsOf(hero)[hers.before ? "stands" : "lies"] - a.x : waits !== undefined ? AWAY.x * a.y : 900;
    // He runs to where it stands, and comes forward in it.
    if (waits !== undefined) this.later.push({ t: t + 380, then: () => { waits.gone = true; } });
    if (!this.still) this.husk(a).doing = { is: "leave", t, ms: cast ? 300 : 340, to: there };
    this.changes(a, foe);
    if (cast) hers.taken = t + 280;
    if (!this.still) a.doing = { is: "enter", t: t + (cast ? 290 : 380), ms: cast ? 460 : 420, how: "back", far: there };
  }

  private own(b: Extract<Beat, { beat: "own" }>, t: number): void {
    const a = this.actors.get(b.who);
    if (a === undefined) return;
    if (b.move.startsWith("blow:")) this.card = b.move.slice(5);
    if (b.move.startsWith("blow:")) return this.strike(a, cardBlow(b.move.slice(5)), t, b.to ?? null, b.n);
    if (b.move.startsWith("again:")) return void this.later.push({ t: t + STAGGERS_MS, then: (at) => this.strike(a, cardBlow(b.move.slice(6)), at, b.to ?? null, b.n) });
    const move = readMove(b.move);
    if (move !== null) {
      const blow = moveBlow(move);
      this.strike(a, blow, t, b.to ?? null, b.n);
      // Her claw comes up before a blow that her shell will hold.
      const hero = this.actors.get(HERO);
      if (hero !== undefined && move.hits > 0 && !move.through && !this.soft) hero.put = { pose: "guard", from: t + lead(blow) - 90, to: t + lead(blow) + blow.stop + 260 };
      return;
    }
    if (b.move.startsWith("by:")) return void (this.why = b.move.slice(3));
    if (b.move.startsWith("poses:")) return this.poses(a, b.move.slice(6), t);
    if (b.move.startsWith("becomes:")) return this.becomes(a, b.move.slice(8), t);
    if (b.move.startsWith("puts:")) return this.putsOn(a, b.move.slice(5), b.to === CAST, t);
    switch (b.move) {
      case "falls": return this.falls(a, t);
      case "hardens": {
        this.dried = true;
        this.hard = { from: this.hard.to, to: clamp(this.full), t };
        a.swells.push({ t, ms: HARDENS.ms, to: { sy: 1.012, sx: 1.008 } });
        return;
      }
      // What was hard on her has been sprayed: the blue goes out of it as it came in.
      case "dulls": {
        this.dried = true;
        this.hard = { from: this.hard.to, to: 0, t };
        return;
      }
      // Up with its tail, and it goes over its back at her and runs down her.
      case "squirts": {
        const her = this.actors.get(HERO);
        a.swells.push({ t: t + SQUIRTS.waits, ms: SQUIRTS.ms, to: { rear: -0.24, bend: -0.12, x: 0.04, shake: 0.02 } });
        if (her === undefined) return;
        const goes = t + SQUIRTS.waits + SQUIRTS.up, land = goes + SQUIRTS.flies, x = her.x + this.front(her, this.picture(her, her.pose)) * 0.4;
        this.burst({ kind: "vinegar", t: goes, x: a.x + a.face * this.front(a, this.picture(a, a.pose)) * GLAND[0], y: a.y - a.tall * GLAND[1], dir: a.face, force: 0.5, size: a.tall, floor: a.y, to: { x, y: her.y - her.tall * 0.62, ms: SQUIRTS.flies } });
        this.swell(HERO, land, 360, { x: -0.03, lean: -0.05, sy: 0.98 });
        return;
      }
      case "moult": case "moult.first": {
        const m = b.move === "moult" ? MOULT.again : MOULT.first;
        // The page may have said already that she has none.
        this.kept = t - this.fell.t < 200 ? this.fell.had : this.colour(t);
        this.fell = { left: 0, had: 0, hard: 1, t: Number.NEGATIVE_INFINITY };
        // It goes red with the shell, and she is pale again.
        const red = this.redness(t);
        this.cooled = true;
        this.red = { from: 0, to: 0, t: Number.NEGATIVE_INFINITY };
        a.doing = { is: "moult", t, m, from: this.sample(a, t), shed: b.n ?? 0 };
        a.put = null;
        this.wore = this.moults;
        this.soft = true;
        this.lost = { ...this.lost, to: t + m.splits };
        const over = t + m.home + LANDS_MS;
        this.lying = { ...noCast(false), is: "whole", t: t + m.splits, tall: a.tall * grown(this.moults), red, over, ...(stillHers(this.lying) ? { was: atRest(this.lying) } : {}) };
        this.feel(over, 4, 0.01, -1, a.x - a.tall * 0.4, a.y);
        this.burst({ kind: "crack", t: t + m.splits * 0.5, x: a.x + this.splitAt(a), y: a.y, dir: 1, force: 1, size: a.tall * grown(this.moults), n: m.splits * 0.5 });
        this.kicks(over, this.castsOf(a).lies, a.y, 0, 0.5, a.tall);
        this.moults += 1;
        const cx = a.x + this.splitAt(a), y = a.y - a.tall * 0.5;
        this.burst({ kind: "chips", t: t + m.splits, x: cx - a.tall * 0.1, y: a.y - a.tall * 0.62, dir: -1, force: 0.45, size: a.tall, of: "cast/stand", floor: a.y, n: 5 });
        this.burst({ kind: "drops", t: t + m.out, x: cx - a.tall * 0.35, y, dir: -1, force: 0.9, size: a.tall, floor: a.y });
        // Wet: it runs off her as she comes round, and for a while where she stands.
        for (let i = 0; i < 5; i++) this.burst({ kind: "drops", t: t + m.round + (m.home - m.round) * (0.5 + i * 0.45), x: a.x - a.tall * (i === 0 ? 0.25 : 0.02), y: a.y - a.tall * (0.3 + 0.12 * (i % 3)), dir: 0, force: 0.22, size: a.tall, floor: a.y });
        this.feel(t + m.splits, 3, 0.01, -1, cx, a.y - a.tall * 0.6);
        return;
      }
      // Its head comes round, and it leans to her.
      case "smelt": a.swells.push({ t, ms: 900, to: { rear: 0.12, reach: 0.09, x: 0.05, sy: 1.03 } }); return;
      case "bare": {
        if (this.soft) return;
        this.paints(0, t, this.still);
        this.wore = this.moults;
        this.soft = true;
        this.bared = t;
        this.burst({ kind: "chips", t, x: a.x + this.sample(a, t).gx, y: a.y - a.tall * 0.6, dir: -1, force: 1, size: a.tall, of: "hero/idle", floor: a.y, n: 11 });
        return;
      }
      case "hangs": {
        const hard = this.hardness(t)[0];
        this.paints(0, t, true);
        this.wore = this.moults;
        this.soft = true;
        this.bared = t;
        this.hung = { n: b.n ?? 1, hard, t, off: Number.POSITIVE_INFINITY };
        return;
      }
      case "unhangs": this.hung = this.hung === null ? null : { ...this.hung, off: t }; return;
      case "broken": return this.burst({ kind: "chips", t, x: a.x, y: a.y - a.tall * 0.5, dir: 1, force: 0.8, size: a.tall, of: this.picture(a, a.pose), floor: a.y, n: 7 });
      case "limb": {
        a.knocks.push({ t, stop: 60, ms: 380, force: 0.6, dir: -1, held: true });
        // The one she throws is the one she has lost.
        if (this.last?.who === a.who && this.last.blow.flies === "limb" && t - this.last.doing.t < 3000) return;
        if (!(t >= this.lost.from && t < this.lost.to)) this.lost = { from: t, to: Number.POSITIVE_INFINITY };
        return this.burst({ kind: "limb", t, x: a.x + a.tall * 0.12, y: a.y - a.tall * 0.72, dir: -1, force: 0.6, size: a.tall, floor: a.y });
      }
      case "stood": {
        // A dead beast's is stood up as well with one of her own still lying there.
        const beasts = this.card === "drag" && has(DRAGGED), { tall, red } = this.lying;
        this.upright = { ...noCast(true), is: "whole", t, tall: tall || a.tall * grown(this.moults - 1), red: beasts ? 0 : red, from: 0, beasts, ...(stillHers(this.upright) ? { was: atRest(this.upright) } : {}) };
        if ((b.n ?? 0) === 0 && stillHers(this.lying)) this.lying = { ...this.lying, is: "left", t };
        return;
      }
      case "castBroken": {
        const x = this.castsOf(a).stands;
        this.took = t;
        this.burst({ kind: "chips", t, x, y: a.y - a.tall * 0.55, dir: -1, force: 1, size: a.tall, ...bitsOf(this.upright), floor: a.y, n: 16 });
        this.kicks(t, x, a.y, 0, 0.5, a.tall);
        this.upright = { ...this.upright, is: "breaks", t };
        return;
      }
      case "toppled": {
        const to = b.to === undefined ? null : this.actors.get(b.to);
        this.upright = { ...this.upright, is: "falls", t, onto: (to?.x ?? a.x + 500) - a.x };
        const down = t + TOPPLES.tips, x = a.x + this.toppledTo(a);
        this.kicks(down, x, a.y, 0, 0.7, a.tall);
        this.feel(down, 6, 0, 0, x, a.y);
        this.burst({ kind: "chips", t: down, x, y: a.y - a.tall * 0.3, dir: 1, force: 0.5, size: a.tall, ...bitsOf(this.upright), floor: a.y, n: 5 });
        this.burst({ kind: "chips", t: down + TOPPLES.lies, x, y: a.y - a.tall * 0.3, dir: 1, force: 0.35, size: a.tall, ...bitsOf(this.upright), floor: a.y, n: 12, big: true });
        return;
      }
      case "eats": {
        const empty = [...this.actors.values()].filter((x) => x.foe.startsWith("dowager_empty") && x !== a && !x.gone && !x.fallen);
        if (a.foe.startsWith("dowager") && empty.length > 0) return this.meal(a, empty, t);
        // It has what she threw it, and is at it for a while.
        const x = a.x + a.face * this.front(a, this.picture(a, a.pose)) * 0.7, thrown = this.lying.is === "thrown" || this.upright.is === "thrown";
        if (thrown) this.burst({ kind: "chips", t, x, y: a.y - a.tall * 0.3, dir: -a.face as 1 | -1, force: 0.8, size: a.tall, of: "cast/stand", floor: a.y, n: 9, big: true });
        for (const [k, at] of [0, 210, 420].entries()) {
          a.swells.push({ t: t + at, ms: 230, to: { lean: 0.1, reach: 0.07, sy: 0.95, bend: 0.06 } });
          this.burst({ kind: "chips", t: t + at + 60, x, y: a.y - a.tall * 0.35, dir: k % 2 === 0 ? 1 : -1, force: 0.3, size: a.tall, of: thrown ? "cast/stand" : "hero/idle", floor: a.y, n: 2 });
        }
        return;
      }
      case "shut": {
        a.shut = true;
        a.swells.push({ t, ms: 420, to: { sy: 0.93, sx: 1.05, shake: 0.008 } });
        this.kicks(t, a.x, a.y, 0, 0.6, a.tall);
        return this.feel(t, 5, 0, 0, a.x, a.y);
      }
      case "out": {
        a.shut = false;
        const tall = (this.actors.get(HERO)?.tall ?? a.tall) * grown(this.moults);
        for (const [k, high] of [0.7, 0.4].entries()) this.burst({ kind: "chips", t, x: a.x, y: a.y - tall * high, dir: k === 0 ? 1 : -1, force: 0.9, size: tall, of: "cast/stand", floor: a.y, n: 8, big: true });
        return this.swell(a.who, t, 420, { sy: 1.05, sx: 1.04, rear: 0.06 });
      }
      // Not where it struck.
      case "missed": return void a.swells.push({ t: t - 40, ms: 420, to: { x: -0.17, lean: -0.14, sy: 0.93 } });
      case "might": {
        const n = b.n ?? 0;
        this.numbered(b.who, "might", n);
        return n > 0 ? this.status(b.who, "grit", t) : undefined;
      }
      // What she had put down goes over to it, and it has it or eats it.
      case "takesCast": case "eatsCast": {
        const her = this.actors.get(HERO);
        if (her === undefined) return;
        for (const c of [this.lying, this.upright]) if (stillHers(c)) this.puts({ ...c, is: "thrown", t, ms: TAKEN_MS, onto: a.x - her.x });
        if (b.move === "eatsCast") this.later.push({ t: t + TAKEN_MS - 20, then: (at) => this.own({ beat: "own", move: "eats", who: b.who, ms: 0 }, at) });
        return;
      }
      case "ate": {
        // Where it lies, in three bites.
        const c = this.used(), lay = c?.before === false;
        if (c === null) return;
        for (const at of lay ? [0, 150, 300] : [0]) this.burst({ kind: "chips", t: t + at, x: this.castsOf(a)[lay ? "lies" : "stands"], y: a.y - a.tall * 0.35, dir: 1, force: 0.4, size: a.tall, ...bitsOf(c), floor: a.y, n: 4 });
        return this.puts({ ...c, is: "breaks", t });
      }
      case "sheds": {
        // He climbs out as she does: the front of it opens, and there is one under it.
        if (a.foe === "loy_you" && !this.still) a.put = { pose: "moult", from: t + 80, to: t + 820 };
        a.lit = t + 160;
        this.burst({ kind: "chips", t: t + 120, x: a.x, y: a.y - a.tall * 0.6, dir: 1, force: 0.9, size: a.tall, of: this.picture(a, a.pose), floor: a.y, n: 9, big: true });
        this.burst({ kind: "drops", t: t + 160, x: a.x, y: a.y - a.tall * 0.5, dir: 1, force: 0.6, size: a.tall, floor: a.y });
        return this.swell(b.who, t, 420, { sy: 1.05, sx: 1.05, rear: 0.05 });
      }
      case "body": return this.burst({ kind: "chips", t, x: a.x, y: a.y - a.tall * 0.7, dir: 1, force: 0.7, size: a.tall, of: this.picture(a, a.pose), floor: a.y, n: 4, big: true });
      case "stir": return this.swell(b.who, t, 420, { sy: 0.95, sx: 1.03, shake: 0.006 });
      default: return;
    }
  }

  /** The suit he is in, which does what he does. */
  private suit(a: Actor): Actor | null {
    return lordOf(a.foe) === undefined ? null : ([...this.actors.values()].find((x) => x.foe === SUIT && !x.gone) ?? null);
  }
  /** It, and what is each lord's in it: the hole where one is dead, and his part for a hand to point at. */
  private suited(a: Actor, t: number): Look[] {
    const all = this.look(a, t);
    return [all, ...PARTS.flatMap((foe): Look[] => {
      const lord = [...this.actors.values()].find((x) => x.foe === foe && !x.fallen && !x.gone), part = lordOf(foe)!.part, dir = dirOf(SUIT);
      const pic = `${dir}/${lord === undefined ? "gap" : "part"}-${part}`;
      return has(pic) ? [{ ...all, pic, ...(lord === undefined ? {} : { who: lord.who, inside: true as const }) }] : [];
    })];
  }
  /** A figure begins a blow: how far it goes to it, from the pictures' own widths, so that what strikes touches. */
  private strike(a: Actor, blow: Blow, t: number, to: FigureId | null, n = 1): void {
    const suit = this.suit(a);
    if (suit !== null) return this.strike(suit, blow, t, to, n);
    if (blow.husk === true) this.comesDown(blow, t, to);
    // Shut in, it can only throw itself about in there.
    if (a.shut) return void a.swells.push({ t, ms: 460, to: { rot: 0.05, x: 0.04, shake: 0.012 } });
    const from = this.sample(a, t);
    const v = to === null ? undefined : this.actors.get(to);
    let far = 0;
    const claw = this.tipOf(a, blow), shape = this.bent(a, blow.poses[1], blow.hit);
    if (v !== undefined && blow.step > 0) {
      const mine = (claw === null ? this.front(a, this.picture(a, blow.poses[1])) * (a.beast?.strikes ?? 1) : claw.far * this.size(a)) + (shape.reach ?? 0) * a.tall * 0.8 + (shape.lean ?? 0) * a.tall * blow.at * 0.8;
      const it = this.target(v, t);
      far = blow.onto === true ? (it.x - this.stood(a, t)) * a.face : Math.max(a.tall * 0.05, (it.x - this.stood(a, t)) * a.face - mine - it.front * 0.5) * blow.step;
    }
    const cast = blow.cast === undefined ? null : this.used();
    if (blow.cast !== undefined && cast !== null) {
      const at = blow.cast === "worn" ? t + 50 : t + blow.wind + blow.wait;
      this.puts({ ...cast, is: blow.cast, t: at, ms: t + lead(blow) - at, onto: v === undefined ? 0 : (v.x - a.x) * a.face });
    }
    if (blow.leaves !== undefined) this.later.push({ t: t + lead(blow) + blow.stop, then: (at) => { if (!a.fallen && a.pose !== blow.leaves) Object.assign(a, { was: a.pose, pose: blow.leaves, posed: at, turns: 110 }); } });
    const quiet = blow.mark === "none";
    // She bends to what is lower than her arm: the blow goes into it and not over its back.
    const tip = a.kind === "hero" && v !== undefined && blow.step > 0 && blow.leap < 0.2 ? (claw?.up ?? TIPS[this.picture(a, blow.poses[1]).replace("-short", "")]) : undefined;
    const reach = tip === undefined ? 0 : tip * this.size(a), dip = tip === undefined ? 0 : clamp((reach - v!.tall * (0.72 + (v!.beast?.hangs ?? 0))) / a.tall, 0, 0.4);
    const high = tip === undefined ? 0 : reach * (1 - 0.35 * dip) - 0.62 * a.tall * Math.sin(0.9 * dip);
    const doing: Extract<Doing, { is: "blow" }> = { is: "blow", t, blow, step: { to: far * a.face, stride: quiet || blow.leap > 0.2 ? 0 : clamp((blow.wind + blow.wait - 140) / 180) * STRIDE, up: blow.onto === true && v !== undefined ? v.tall * BACK : 0 }, hits: [], n, gap: 0, quiet, from, dip, high, at: to, on: null };
    a.doing = doing;
    a.put = null;
    this.last = { who: a.who, blow, doing };
    this.struck += 1;
    // The short ones before the one that counts.
    for (let i = 0; v !== undefined && i < (blow.taps ?? 0); i++) {
      const when = t + blow.wind + blow.wait + (blow.go * (i + 0.5)) / ((blow.taps ?? 0) + 1);
      v.knocks.push({ t: when, stop: 20, ms: 130, force: 0.3, dir: a.face, held: true });
      this.burst({ kind: v.beast?.sheds === "wet" ? "drops" : "chips", t: when, x: v.x - a.face * this.front(v, this.picture(v, v.pose)) * 0.6, y: v.y - (high > 0 ? high : v.tall * 0.5), dir: a.face, force: 0.3, size: v.tall, of: this.picture(v, v.pose), floor: v.y, n: 1 });
    }
    if (blow.flies !== undefined && v !== undefined) {
      const land = t + lead(blow), goes = land - blow.go;
      if (blow.flies === "limb" && a.kind === "hero" && !(t >= this.lost.from && t < this.lost.to)) this.lost = { from: goes, to: Number.POSITIVE_INFINITY };
      const from = blow.from ?? [blow.flies === "spray" ? -0.2 : 0.6, 0.62], y0 = a.y - a.tall * from[1], y1 = v.y - v.tall * blow.at;
      const x0 = a.x + a.face * this.front(a, this.picture(a, blow.poses[1])) * from[0];
      // Her old shell is on its horns by then: it goes over to it as it lowers them.
      const old = this.actors.get(HERO);
      if (blow.of === "cast/stand" && old !== undefined && stillHers(this.lying)) this.puts({ ...this.lying, is: "thrown", t, ms: goes - t, onto: (x0 - old.x) / THROWN });
      if (blow.flies !== "cast") this.burst({ kind: blow.flies, t: goes, x: x0, y: y0, dir: a.face, force: blow.force, size: blow.of?.startsWith("cast/") === true ? v.tall : a.tall, floor: a.y, ...(blow.of === undefined ? {} : { of: blow.of }), to: { x: this.target(v, t).x - a.face * this.target(v, t).front * 0.3, y: y1, ms: blow.go } });
      // It runs down him.
      if (blow.of === "jar/vinegar") { const x = this.target(v, t).x - a.face * this.target(v, t).front * 0.3; this.burst({ kind: "vinegar", t: land - 60, x: x - a.face * 0.08 * a.tall, y: y1, dir: a.face, force: 0.4, size: a.tall, floor: v.y, to: { x, y: y1, ms: 60 } }); }
    }
  }
  /** What her body does in a pose: one the book has painted leans and reaches already. */
  private bent(a: Actor, pose: string, to: Bent): Bent {
    if (a.kind !== "hero" || pose === "idle" || PICTURES[`hero/${this.soft ? "soft-" : ""}${pose}`] === undefined) return to;
    return Object.fromEntries(Object.entries(to).map(([k, v]) => [k, k === "sx" || k === "sy" ? 1 + (v - 1) * PAINTED : k === "y" || k === "x" ? v : v * PAINTED]));
  }
  /** What a blow at somebody meets, and how far it stands out before its feet: her cast, while it stands before her. */
  private target(v: Actor, t: number): { readonly x: number; readonly front: number } {
    const p = picOf("cast/stand");
    if (v.kind !== "hero" || this.upright.is !== "whole" || p === undefined) return { x: this.stood(v, t), front: this.front(v, this.picture(v, v.pose)) };
    return { x: this.castsOf(v).stands, front: (this.upright.tall * p.tall * p.w * (1 - p.foot[0])) / p.h };
  }

  private hit(b: Extract<Beat, { beat: "hit" }>, t: number, dur: number): void {
    const onCast = b.who === CAST;
    const v = this.actors.get(onCast ? HERO : b.who);
    if (v === undefined) return;
    // The cast had all of it: nothing of it is hers.
    if (!onCast && v.kind === "hero" && b.blocked && Math.abs(t - this.took) < 60) return;
    const l = this.last;
    const by = l !== null && l.who !== b.who && l.blow.mark !== "none" && t - l.doing.t < 6000 ? l : null;
    const striker = by === null ? null : (this.actors.get(by.who) ?? null);
    const dir: 1 | -1 = striker?.face ?? (v.kind === "hero" ? -1 : 1);
    const first = by === null || by.doing.hits.length === 0;
    if (by !== null) {
      by.doing.hits.push(t);
      by.doing.gap = dur;
    }
    const force = by === null ? 0.18 : by.blow.force * (first ? 1 : 0.75) * (b.blocked ? 0.7 : 1);
    const stop = by === null ? 30 : first ? by.blow.stop : Math.min(60, by.blow.stop);
    if (onCast) {
      this.took = t;
      const x = this.target(v, t).x - dir * this.target(v, t).front * 0.5, y = v.y - v.tall * (by?.blow.at ?? 0.5);
      this.upright.knocks.push({ t, stop, ms: 320 + 360 * force, force: Math.max(0.35, force), dir, held: true });
      this.numbered(CAST, "hit", b.amount, x + dir * 20, y);
      this.burst({ kind: "chips", t, x, y, dir: -dir as 1 | -1, force: 0.4 + 0.4 * force, size: v.tall, ...bitsOf(this.upright), floor: v.y, n: 3 + Math.round(4 * force) });
      if (force >= 0.45) this.kicks(t, x, v.y, dir, force * 0.6, v.tall);
      return this.struckBy(t, force, b.amount, dir, x, y, weighs(b.amount, force), v.y);
    }
    if (v.kind === "foe" && b.amount <= 0) {
      // Nothing of it reaches him: a man in the open slips it, and whoever stands there stands.
      v.swells.push(v.foe === "loy_open" ? { t: t - 40, ms: 320, to: { x: -0.1, lean: -0.12, sy: 0.93 } } : { t, ms: 200, to: { shake: 0.003 } });
      return this.numbered(b.who, "held", 0, this.stood(v, t) - dir * this.front(v, this.picture(v, v.pose)) * 0.42 + dir * v.tall * 0.26, v.y - (by?.blow.at ?? 0.5) * 0.8 * v.tall);
    }
    const heavy = v.beast?.heavy ?? 0.9, drive = b.blocked || (v.beast?.hangs ?? 0) > 0 ? 0 : (Math.max(0, force - 0.42) * 0.5) / (0.5 + 0.5 * heavy);
    const suit = this.suit(v), body = suit ?? v, weight = weighs(b.amount, b.blocked ? 0 : (by?.blow.force ?? 0));
    // Rooted, or a house on legs, it gives less; what is driven back over the ground does not rock on it.
    const rocks = by === null || drive > 0.05 ? 0 : ((ROCKS[weight] / 325) * (this.actors.get(HERO)?.tall ?? v.tall) * (b.blocked ? 0.5 : 1) * clamp(0.45 + 0.7 * heavy)) / body.tall;
    body.knocks = body.knocks.filter((k) => t - k.t < 1400);
    body.knocks.push({ t, stop, ms: 300 + 360 * force, force, dir, held: b.blocked, drive, driven: 420 + 460 * force, ...(rocks > 0 ? { rock: rocks } : {}) });
    if (drive > 0.05) for (const lag of [40, 150]) this.kicks(t + stop + lag, v.x + dir * v.tall * (0.2 + drive * (lag / 150)), v.y + 4, dir, 0.2 + force * 0.3, v.tall);
    // Through the first and into the next: she goes on to it.
    if (by !== null && striker !== null && by.blow.through === true && by.doing.at !== b.who) {
      const far = (v.x - this.stood(striker, t)) * striker.face - (by.blow.onto === true ? 0 : this.front(striker, this.picture(striker, by.blow.poses[1])) + this.front(v, this.picture(v, v.pose)) * 0.4), was = by.doing.on?.to ?? by.doing.step.to;
      by.doing.on = { t, from: was, to: Math.max(was * striker.face, far) * striker.face, up: by.blow.onto === true ? v.tall * BACK : 0 };
    }
    if (v.kind === "hero" && !b.blocked) v.put = { pose: "hurt", from: t, to: t + stop + 200 + 160 * force };
    const at = by?.blow.at ?? 0.5;
    const high = by?.doing.high ?? 0;
    const x = this.stood(v, t) - dir * this.front(v, this.picture(v, v.pose)) * (high > 0 ? 0.62 : 0.42);
    const y = suit !== null ? v.y - v.tall * 0.7 : v.y - (high > 0 ? clamp(high, v.tall * 0.25, v.tall * 0.9) : ((v.beast?.hangs ?? 0) + at * (v.kind === "hero" ? 1 : 0.8)) * v.tall);
    // What flies is of whoever is hit: bits of its own shell, or the wet of what has none; and what lay on the ground.
    const soft = v.kind === "hero" ? !b.blocked && this.soft : v.beast?.sheds === "wet";
    if (soft) this.burst({ kind: "drops", t, x, y, dir, force: 0.25 + 0.55 * force, size: v.tall, floor: v.y });
    else if (force >= 0.1) this.burst({ kind: "chips", t, x, y, dir, force: 0.35 + 0.5 * force, size: v.tall, of: this.picture(body, body.pose), floor: v.y, whose: v.who, n: Math.max(b.blocked ? 2 : CHIPS[weight], Math.round(8 * force * force)) });
    if (by !== null && by.blow.mark !== "none" && by.blow.mark !== "splash") this.burst({ kind: "stroke", t, x: this.met(striker, by.blow, t) ?? x, y, dir, force, size: this.actors.get(HERO)?.tall ?? v.tall, mark: by.blow.mark, weight });
    if (by !== null && by.blow.of === "jar/lime") this.burst({ kind: "cloud", t, x, y, dir, force: by.blow.force, size: this.actors.get(HERO)?.tall ?? v.tall });
    if (force >= 0.45) this.kicks(t, v.x - dir * v.tall * 0.1, v.y, dir, force * 0.8, v.tall);
    this.numbered(b.who, b.blocked ? "held" : "hit", b.amount, x + dir * v.tall * 0.26, y);
    this.struckBy(t, force, b.amount, dir, x, y, weight, v.y);
  }

  /** Where what strikes meets it: the tip of a claw, the front of whoever goes there itself; null where a thing flew. */
  private met(a: Actor | null, blow: Blow, t: number): number | null {
    if (a === null || blow.step === 0 || blow.flies !== undefined || blow.husk === true || this.still) return null;
    const claw = this.tipOf(a, blow), far = claw === null ? this.front(a, this.picture(a, blow.poses[1])) * (a.beast?.strikes ?? 1) : claw.far * this.size(a);
    return this.stood(a, t) + this.sample(a, t).gx + a.face * far * 0.97;
  }
  private guard(who: FigureId, amount: number, t: number): void {
    const a = this.actors.get(who);
    if (a === undefined) return;
    // It comes down off its nail first.
    if (a.kind === "hero" && this.hung !== null && !this.still && t < this.hung.off + HANGS.down && this.hung.off < Number.POSITIVE_INFINITY) return void this.later.push({ t: this.hung.off + HANGS.down, then: (at) => this.guard(who, amount, at) });
    this.numbered(who, "guard", amount);
    // What comes down off its nail has its colour already.
    const down = a.kind === "hero" && this.hung !== null && this.hung.off < Number.POSITIVE_INFINITY ? this.hung : null;
    if (down !== null) this.hung = null;
    if (down !== null && this.soft) this.paints(down.n, t, true);
    if (a.kind === "hero" && this.soft) {
      this.soft = false;
      this.plated = t;
      a.swells.push({ t, ms: 460, to: { sy: 1.04, lean: -0.05, sx: 1.02 } });
      return;
    }
    a.swells.push({ t, ms: 320, to: { sx: 1 + Math.min(0.05, 0.02 + amount * 0.002), sy: 1.015 } });
    a.lit = t;
  }

  private status(who: FigureId, glyph: string, t: number): void {
    if (glyph === "grit") return this.swell(who, t, 520, { sy: 1.055, sx: 1.045, lean: 0.03 });
    this.swell(who, t, 380, { sy: 0.96, bend: 0.05, shake: 0.006 });
  }
  private swell(who: FigureId, t: number, ms: number, to: Bent): void {
    const a = this.actors.get(who);
    (a === undefined ? a : (this.suit(a) ?? a))?.swells.push({ t, ms, to });
  }

  private burst(b: Omit<Burst, "seed">): void {
    this.count += 1;
    const lying = this.bursts.filter((x) => x.lies === true);
    if (lying.length > 14) this.bursts.splice(this.bursts.indexOf(lying[0]!), 1);
    const her = this.actors.get(HERO), room = b.floor === undefined || her === undefined ? {} : { room: { left: this.sides[0], right: this.sides[1], foot: her.y + this.over, deep: her.tall * 0.062 } };
    const red = b.red ?? (b.of === "cast/stand" ? this.lying.red : b.of?.startsWith("hero/") === true ? this.redness(b.t) : 0);
    this.bursts.push({ ...b, ...room, seed: this.count, ...(red > 0 ? { red } : {}), ...(b.kind === "chips" || b.kind === "limb" || b.kind === "claw" || b.kind === "gauntlet" ? { lies: true } : {}) });
  }
  /** As a turn of hers begins the ground is swept: what is struck off after that is seen. A few pieces stay under one that is all but dead. */
  private sweep(t: number): void {
    swept.tell();
    const low = [...this.actors.values()].filter((a) => a.kind === "foe" && !a.fallen && !a.gone && a.health <= NEARLY).map((a) => this.bursts.findLast((b) => b.kind === "chips" && b.whose === a.who));
    this.bursts = this.bursts.map((b) => (b.kind !== "chips" || (b.swept !== undefined && (b.keeps === undefined || low.includes(b))) ? b : low.includes(b) ? { ...b, swept: t, keeps: 3 } : { ...b, swept: t, keeps: undefined, ...(b.keeps === undefined ? {} : { n: b.keeps }) }));
  }
  /** What a weight coming down throws up off the ground. */
  private kicks(t: number, x: number, y: number, dir: number, force: number, size: number): void {
    this.burst({ kind: "litter", t, x, y, dir, force, size, ground: this.ground, floor: y });
  }
  /** The page takes a blow: a heavy one, or one that does much; a light one it does not. */
  private struckBy(t: number, force: number, n: number, dir: number, x: number, y: number, weight: 0 | 1 | 2, floor: number): void {
    if (this.gilt && weight === 1 && force < 0.6) this.burst({ kind: "flakes", t, x: x + dir * 24, y: y - 16, dir, force: 0.3, size: this.actors.get(HERO)?.tall ?? 400, floor, n: 4 });
    if (this.gilt && (force >= 0.6 || weight === 2)) {
      this.burst({ kind: "flakes", t, x: x + dir * 30, y: y - 20, dir, force, size: this.actors.get(HERO)?.tall ?? 400, floor });
      // The light falls beside whoever was struck, where it can be seen.
      landed.tell(x + dir * 20, Math.max(60, y - 0.5 * (this.actors.get(HERO)?.tall ?? 400)));
    }
    // The frame itself knocks, once, and only for what weighs.
    if (weight === 2) this.feel(t, clamp(3.4 + (n - 18) * 0.08, 3.4, 7), 0.014 * force, dir, x, y);
  }
  private feel(t: number, px: number, near: number, dir: number, x: number, y: number): void {
    if (!this.still && px > 0) this.table.push({ t, px, near, dir, x, y });
  }
  /** The sign of the rule that the next number comes of. */
  private why: string | undefined;
  /** Says what it came to over whoever it is about, beside the last one while that still stands there. */
  private numbered(who: FigureId, how: Struck["how"], n: number, x?: number, y?: number): void {
    const a = this.actors.get(who === CAST ? HERO : who), rule = this.why;
    this.why = undefined;
    // Nothing is said over the man himself.
    if (a === undefined || a.foe === MAN) return;
    const phone = this.sides[1] < 1000, px = Math.max(LEAST[phone ? 1 : 0], sizeOf(n) * (how === "hit" ? 1 : 0.75) * (phone ? 0.6 : 1));
    type Own = Pick<Struck, "px" | "n" | "how" | "why">;
    const wideOf = (s: Own): number => (([n, sign]) => s.px * (TAKES.wide * n.length + SIGNED.with * ((sign === null ? 0 : 1) + (s.why === undefined ? 0 : 1)) + TAKES.about))(written(s)), highOf = (s: Own): number => s.px * (TAKES.high + TAKES.about);
    const there = this.numbers.filter((s) => this.clock - s.t < standsFor(s));
    // Two that come of one rule have its sign once.
    const why = there.some((s) => s.who === who && s.why === rule) ? undefined : rule, own: Own = { px, n, how, ...(why === undefined ? {} : { why }) }, w = wideOf(own), h = highOf(own);
    // Each stands clear of those that are still there, beside them or over them, and in the page.
    const x0 = x ?? a.x, y0 = y === undefined ? a.y - a.tall * 0.62 : y - 0.55 * px - 16, places = BESIDE.map(([u, v]) => ({ x: clamp(x0 + u * w, this.sides[0] + w / 2, this.sides[1] - w / 2), y: Math.max(h * 0.6, y0 + v * h) }));
    const clear = (p: { readonly x: number; readonly y: number }, all: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]): boolean => all.every((s) => Math.abs(s.x - p.x) >= (s.w + w) / 2 - 1 || Math.abs(s.y - p.y) >= (s.h + h) / 2 - 1);
    // The shortest way out from behind a sign comes before any place beside it.
    const signs = this.signs(), first = places[0]!, behind = signs.find((s) => !clear(first, [s]));
    if (behind !== undefined) places.splice(1, 0, ...[[behind.x - (behind.w + w) / 2, first.y], [behind.x + (behind.w + w) / 2, first.y], [first.x, behind.y + (behind.h + h) / 2], [first.x, behind.y - (behind.h + h) / 2]].map(([px, py]) => ({ x: px!, y: py! })).filter((p) => p.x >= this.sides[0] + w / 2 && p.x <= this.sides[1] - w / 2 && p.y >= h * 0.6).sort((p, q) => Math.hypot(p.x - first.x, p.y - first.y) - Math.hypot(q.x - first.x, q.y - first.y)));
    const free = places.filter((p) => clear(p, signs)), open = free.length === 0 ? places : free, at = open.find((p) => clear(p, there.map((s) => ({ x: s.x, y: s.y, w: wideOf(s), h: highOf(s) })))) ?? open[this.count % open.length]!;
    this.count += 1;
    this.numbers = [...this.numbers.filter((s) => this.clock - s.t < 2000), { id: this.count, who, ...own, t: this.clock, ...at }];
  }

  /** The blow of this moment and the room everybody takes, for a tool that lays it out in pictures (tools/strip.mjs). */
  told(): { readonly n: number; readonly who: string; readonly t: number; readonly blow: Blow; readonly room: readonly [x0: number, y0: number, x1: number, y1: number] } | null {
    if (this.last === null) return null;
    const all = [...this.actors.values()].filter((a) => !a.gone).map((a) => ({ a, f: this.front(a, this.picture(a, a.pose)) }));
    const wide = all.flatMap(({ a, f }) => { const p = picOf(this.picture(a, a.pose)); return [a.x + a.face * f, a.x - a.face * (a.kind === "hero" ? 0.9 * a.tall : p === undefined ? 0.7 * a.tall : (this.size(a) * p.tall * p.w) / p.h - f + 0.2 * a.tall)]; });
    return { n: this.struck, who: this.last.who, t: this.last.doing.t, blow: this.last.blow, room: [Math.min(...wide), Math.min(...all.map(({ a }) => a.y - this.size(a) * 1.15)), Math.max(...wide), Math.max(...all.map(({ a }) => a.y))] };
  }

  // ---- how it looks -------------------------------------------------------------------------------------------------

  /** A picture of her, without the arm while that is lost. */
  private armless(pic: string): string { return this.short && has(`${pic}-short`) ? `${pic}-short` : pic; }
  /** The picture of a pose: its own, else the nearest there is, else how it rests. */
  private picture(a: Actor, pose: string): string {
    // Named whole: that one, whatever she stands in.
    if (pose.startsWith("hero/")) return this.armless(has(pose) ? pose : this.soft ? "hero/soft" : "hero/idle");
    if (a.kind === "hero") {
      if (this.soft) return [`hero/soft-${pose}`, ...(FLINCHES.has(pose) ? ["hero/soft-hurt", "hero/soft-slip"] : []), "hero/soft"].find(has) ?? "hero/idle";
      // Without the small claw she strikes with the great one.
      const by = this.short && pose === "jab" ? (a.doing?.is === "blow" && a.doing.blow.flies !== undefined ? "idle" : "crush") : pose;
      return this.armless(has(`hero/${by}`) ? `hero/${by}` : "hero/idle");
    }
    if (a.shut && !a.fallen && has("cast/stand")) return "cast/stand";
    if (pose.startsWith("foe/")) return pose;
    const lord = lordOf(a.foe);
    if (lord !== undefined && this.suit(a) !== null && has(`${dirOf(SUIT)}/part-${lord.part}`)) return `${dirOf(SUIT)}/part-${lord.part}`;
    const own = this.face(a), dir = own ?? dirOf(a.foe);
    // At rest it is as it waits: half of its shell gone, or shut in it.
    if (pose !== "" && pose !== "rest" && has(`${dir}/${pose}`)) return `${dir}/${pose}`;
    if (a.pose !== "" && has(`${dir}/${a.pose}`)) return `${dir}/${a.pose}`;
    return `${dir}/rest`;
  }
  private face(a: Actor): string | null { return faceOf(a.foe, a.kin); }
  /** What sets it apart from the first of its kind. */
  private apart(a: Actor): (typeof KIN)[number] {
    return a.kin === 0 || this.face(a) !== null ? KIN[0]! : KIN[a.kin % KIN.length]!;
  }
  /** How far one of them stands behind a shut door, 0 to 1: it steps in as the door comes to, and out to strike. */
  private behind(a: Actor, t: number): number {
    if (a.kind !== "foe" || a.fallen || a.foe === DOOR.is) return 0;
    const door = [...this.actors.values()].find((x) => x.foe === DOOR.is && !x.gone);
    if (door === undefined) return 0;
    const since = door.fallen ? (door.doing?.t ?? Number.NEGATIVE_INFINITY) : (door.posed ?? Number.NEGATIVE_INFINITY), k = this.still || t === 0 ? 1 : part(t, since, since + DOOR.ms), shut = door.fallen || door.pose === DOOR.open ? 1 - k : k;
    const d = a.doing, end = d?.is === "blow" && !d.quiet ? overAt(d) : null;
    return ease.both(shut) * (d === null || end === null ? 1 : 1 - ease.both(Math.min(part(t, d.t, d.t + DOOR.ms), 1 - part(t, end - DOOR.ms, end))));
  }
  private slide(a: Actor, t: number): number {
    return a.slid.from * (1 - ease.both(part(t, a.slid.t, a.slid.t + SLIDES_MS)));
  }
  private slips(a: Actor, t: number): number {
    return a.slid.up === undefined ? 0 : a.slid.up * (1 - ease.both(part(t, a.slid.t, a.slid.t + SLIDES_MS)));
  }
  private size(a: Actor, t = Number.POSITIVE_INFINITY): number {
    if (a.kind !== "hero") return a.shut && !a.fallen ? (this.actors.get(HERO)?.tall ?? a.tall) * grown(this.moults) : a.tall * this.apart(a)[0];
    // Bare she is no larger than the shell she was in, and fills the next one as its plates come on.
    if (this.soft) return a.tall * grown(this.wore);
    return a.tall * (grown(this.wore) + (grown(this.moults) - grown(this.wore)) * ease.over(part(t, this.plated, this.plated + 380)));
  }
  /** Whether he is down and not dead. */
  private lives(a: Actor): boolean {
    return a.fallen && a.beast?.falls.alive !== undefined && this.greatDown(a);
  }
  /** Whether it is a great one that has a picture of itself down. */
  private greatDown(a: Actor): boolean {
    const f = a.beast?.falls;
    return a.foe !== "" && f?.reels !== undefined && has(`${dirOf(a.foe)}/${f.pose}`);
  }
  /** The last of a great one's standing picture: as high as its own lying one is in the moment that takes its place. */
  private meets(a: Actor): Bent {
    const f = a.beast!.falls, stood = picOf(this.picture(a, a.pose)), lies = picOf(`${dirOf(a.foe)}/${f.pose}`);
    return f.meets ?? { sy: stood === undefined || lies === undefined ? 1 : clamp((LANDED.sy * lies.tall) / stood.tall, 0.3, 1), sx: 1.06 };
  }
  private front(a: Actor, pic: string): number {
    if (this.suit(a) !== null) return a.tall * 0.05;
    const p = picOf(pic);
    if (p === undefined) return a.tall * 0.4;
    return (this.size(a) * p.tall * p.w * (a.face === 1 ? 1 - p.foot[0] : p.foot[0])) / p.h;
  }
  /** Where she splits it, half a step before she stands there: she comes out of it backwards. */
  private readonly splitAt = (a: Actor): number => opensAt(a, this.herGround) - a.x + SPLITS_AT * a.tall;
  private get herGround(): Hers {
    return { from: this.sides[0], to: this.begins.to };
  }
  private readonly castsOf = (a: Actor): ReturnType<typeof castsAt> => castsAt(a, this.herGround);
  private readonly standsBy = (a: Actor): number => this.castsOf(a).stands - a.x;

  private resting(a: Actor, t: number): Shape {
    const s = shape(a.kind === "foe" && !a.fallen && !a.shut && a.pose === "" ? this.apart(a)[2] : {});
    if (this.still) return s;
    const [ms, deep] = a.kind === "hero" ? (this.soft ? [1150, 0.011] : [3300, 0.013]) : a.beast!.breath;
    const k = Math.sin(((t + a.seed % 5000) / (ms * (1 + 0.14 * a.kin))) * Math.PI * 2);
    const end = this.actors.get(HERO)?.doing, quick = end?.is === "dies" ? 1 - part(t, end.t, end.t + HERS.down) : 1;
    s.breath = quick * deep * (0.6 + 0.6 * k);
    s.lean += quick * 0.006 * Math.sin((t + a.seed % 7000) / (ms * 0.6));
    if (a.kind === "hero" && this.soft) {
      // Bare: folded over her belly, off square, and never quite still.
      const looks = Math.sin(t / 1700) > 0.55 ? 1 : 0;
      add(s, { lean: 0.035 + 0.018 * looks, bend: 0.05, sy: 0.972, x: -0.02, rot: -0.012 });
      s.shake = 0.0012;
    }
    // On its back it cannot get up, and tries to.
    if (a.kind === "foe" && a.pose === "back") add(s, { rot: 0.05 * Math.sin(t / 420) * (0.6 + 0.4 * Math.sin(t / 1900)), shake: 0.0025 * Math.max(0, Math.sin(t / 700)) });
    if (a.beast?.hangs !== undefined) {
      s.y += a.beast.hangs + 0.02 * Math.sin(t / 420);
      s.shake += 0.002;
    }
    return s;
  }

  private sample(a: Actor, t: number): Sample {
    const rest = this.resting(a, t);
    const d = a.doing;
    let pose = a.pose, s = rest, gx = 0, gy = 0, up = 0;
    const arm = d?.is === "blow" ? this.armed(a, d, t) : null;
    if (d !== null) {
      const at = this.done(a, d, t, rest);
      pose = at.pose; s = at.s; gx = at.gx; gy = at.gy;
    }
    if (a.put !== null && t >= a.put.from && t < a.put.to && (d === null || d.is === "enter")) {
      pose = a.put.pose;
      // It comes on under a jolt.
      add(s, { sy: 0.94, sx: 1.03 }, 1 - part(t, a.put.from, a.put.from + 110));
    }
    // Gone through, the claw takes her up with it.
    if (arm !== null) add(s, { sy: 1.09, lean: -0.2, bend: -0.12, y: 0.05 }, arm.over);
    if (arm?.pose !== undefined) pose = arm.pose;
    if (d?.is !== "fall") {
      for (const k of a.knocks) this.knocked(a, k, t, s);
      for (const w of a.swells) {
        const k = part(t, w.t, w.t + w.ms);
        if (w.stays === true) add(s, w.to, (up = ease.both(k)));
        else if (k > 0 && k < 1) add(s, w.to, k < 0.22 ? ease.out(k / 0.22) : 1 - ease.both((k - 0.22) / 0.78));
      }
    }
    if (arm !== null) gx += this.inside(a, s, arm.arm, t);
    const turns = a.beast === null || this.still ? undefined : limbsOf(a.beast, { t, seed: a.seed, knocks: a.knocks, blow: d?.is === "blow" ? { of: d.blow, t: d.t, hits: landings(d).map((h) => h + d.t) } : null, falls: d?.is === "fall" ? d.t : a.fallen ? 0 : null, pose: a.pose, was: a.was, into: ease.both(part(t, a.posed ?? -1e9, (a.posed ?? -1e9) + (a.turns ?? TURNS_MS))) });
    return { pose, s, gx, gy, ...(turns !== undefined ? { arm: { turn: 0, large: 1, turns } } : arm !== null ? { arm: arm.arm } : up > 0 ? { arm: { turn: SETS * up, large: 1 } } : {}) };
  }

  /**
   * Her great claw on its pin through a blow: back, held, into it, and on up through it; `over`: how far it has gone past what it met.
   * Where the blow is painted as it meets, that picture is held (`MEETS` of the stay), and she comes up through it as she stands.
   */
  private armed(a: Actor, d: Extract<Doing, { is: "blow" }>, t: number): { readonly arm: Arm; readonly over: number; readonly pose?: string } | null {
    const b = d.blow, turns = b.arm;
    if (turns === undefined || this.still) return null;
    const pins = (pose: string): boolean => PICTURES[this.picture(a, pose)]?.arm !== undefined, painted = !pins(b.poses[1]);
    if (painted && !pins("idle")) return null;
    const u = t - d.t, top = b.wind + b.wait, met = top + b.go, struck = Math.max(met, ...landings(d)) + b.stop, end = struck + b.stay, on = struck + (painted ? MEETS * b.stay : 0);
    const [drawn, meets] = turns, most = this.lifts(a, t), through = turns[2] <= meets ? turns[2] : clamp(most(1.26), meets, turns[2]), large = through > most(1.4) ? 0 : 0.14, back = 1 - ease.both(part(u, end, end + b.back * 0.8)), over = ease.out(part(u, on, on + 85)) * back;
    if (u < top) return { arm: { turn: drawn * ease.over(part(u, 0, b.wind)), large: 1 + 0.06 * part(u, 0, b.wind) }, over: 0 };
    if (u < met) { const k = ease.hurl((u - top) / b.go); return { arm: { turn: drawn + (meets - drawn) * k, large: 1.06 + 0.2 * k }, over: 0 }; }
    const drew = again(d, u);
    if (drew !== null && drew > 0.12) return { arm: { turn: meets + (drawn - meets) * drew, large: 1.26 - 0.2 * drew }, over: 0, ...(painted ? { pose: "idle" } : {}) };
    if ((painted && u < on) || through === meets) return null;
    return { arm: { turn: meets * back + (through - meets) * over, large: 1 + 0.26 * back + large * over }, over, ...(painted ? { pose: "idle" } : {}) };
  }
  /** How far her great claw can be turned up, so large, before its tip is out of the window: she grows, and the window does not. */
  private lifts(a: Actor, t: number): (large: number) => number {
    const p = PICTURES[this.picture(a, "idle")], arm = p?.arm?.[0];
    if (p === undefined || arm?.tip === undefined) return () => Number.POSITIVE_INFINITY;
    const x = ((arm.tip[0] - arm.pin[0]) * p.tall * p.w) / p.h, y = (arm.pin[1] - arm.tip[1]) * p.tall, room = (a.y + this.above) / this.size(a, t) - (p.foot[1] - arm.pin[1]) * p.tall - 0.17;
    return (large) => Math.asin(clamp(room / (large * Math.hypot(x, y)))) - Math.atan2(y, x);
  }
  /** How far she must stand further in, px, for a claw she has drawn back to be on the leaf: beyond its edge nothing is painted. */
  private inside(a: Actor, s: Shape, arm: Arm, t: number): number {
    const p = PICTURES[this.picture(a, "idle")], pin = p?.arm?.[0];
    if (p === undefined || pin?.tip === undefined || arm.turn >= 0) return 0;
    const wide = (p.tall * p.w) / p.h, x = (pin.tip[0] - pin.pin[0]) * wide, y = (pin.pin[1] - pin.tip[1]) * p.tall, c = Math.cos(arm.turn), n = Math.sin(arm.turn), up = (p.foot[1] - pin.pin[1]) * p.tall + (x * n + y * c) * arm.large;
    const tip = s.x + ((pin.pin[0] - p.foot[0]) * wide + (x * c - y * n) * arm.large + s.lean * up * up + 0.15 * s.bend) * s.sx + s.rot * up;
    return Math.max(0, 0.17 * this.size(a, t) + 4 - (a.x + tip * this.size(a, t)));
  }
  /** How far before her feet her claw's tip is as it meets, and how high, shares of her height; null where it is not on a pin. */
  private tipOf(a: Actor, blow: Blow): { readonly far: number; readonly up: number } | null {
    const p = PICTURES[this.picture(a, blow.poses[1])], arm = p?.arm?.[0];
    if (p === undefined || arm?.tip === undefined || blow.arm === undefined || this.still) return null;
    const wide = (p.tall * p.w) / p.h, x = (arm.tip[0] - arm.pin[0]) * wide * 1.26, y = (arm.pin[1] - arm.tip[1]) * p.tall * 1.26, c = Math.cos(blow.arm[1]), s = Math.sin(blow.arm[1]);
    return { far: (arm.pin[0] - p.foot[0]) * wide + x * c - y * s, up: (p.foot[1] - arm.pin[1]) * p.tall + x * s + y * c };
  }

  /** What a blow does to a body: struck stiff while both stand locked, then thrown back and swinging home. */
  private knocked(a: Actor, k: Knock, t: number, s: Shape): void {
    if (t < k.t || this.still) return;
    const hurt: Bent = a.kind === "hero" ? this.bent(a, a.put?.pose ?? "idle", this.soft ? { x: -0.2, rot: -0.12, bend: 0.12, sy: 0.93 } : { x: -0.13, rot: -0.09, bend: -0.06, sy: 0.96 }) : a.beast!.hurt;
    const heavy = a.kind === "hero" ? (this.soft ? 1.2 : 0.85) : a.beast!.heavy;
    const power = Math.min(1.35, k.force * (0.5 + heavy)) * (k.held ? 0.5 : 1);
    const fresh = t - k.t;
    if (fresh < k.stop) {
      add(s, hurt, 0.55 * power);
      s.shake += 0.014 * power;
      return;
    }
    if (k.rock !== undefined) {
      const r = part(fresh, k.stop, k.stop + ROCKS_MS), out = r < 0.22 ? ease.out(r / 0.22) : 1 - ease.both((r - 0.22) / 0.78);
      s.x -= k.rock * out;
      s.rot -= 0.45 * k.rock * out;
    }
    if (k.drive !== undefined && k.drive > 0) {
      // Driven back over the ground, its feet going, and a step at a time home.
      const d = part(t, k.t + k.stop, k.t + k.stop + k.driven!);
      s.x -= k.drive * (d < 0.2 ? ease.out(d / 0.2) : 1 - ease.both((d - 0.2) / 0.8));
      if (d > 0.3 && d < 1) s.y += 0.018 * Math.abs(Math.sin((d - 0.3) * 9));
    }
    const q = part(t, k.t + k.stop, k.t + k.stop + k.ms);
    if (q >= 1) return;
    // Up it goes, hangs there, and swings home; a great blow has it off its front feet.
    const k1 = power * (q < 0.14 ? 0.55 + 0.7 * ease.out(q / 0.14) : q < 0.3 ? 1.25 : 1.25 * settle((q - 0.3) / 0.7, 1.4));
    add(s, hurt, k1);
    if (a.kind === "foe" && !k.held && k.force > 0.6 && (a.beast!.hangs ?? 0) === 0) add(s, { rot: -0.14, y: 0.015 }, k1 * (k.force - 0.4) * Math.min(1, heavy));
  }

  private done(a: Actor, d: Doing, t: number, rest: Shape): Sample {
    const u = t - d.t;
    const stay = { pose: a.pose, s: rest, gx: 0, gy: 0 };
    switch (d.is) {
      case "blow": return this.striking(a, d, t, rest);
      case "enter": {
        const k = part(u, 0, d.ms);
        if (k >= 1) return stay;
        if (d.how === "ground") return { ...stay, s: add(rest, { sink: 0.95 * (1 - ease.over(k)), sy: 1 + 0.12 * (1 - k), shake: 0.01 * (1 - k) }) };
        if (d.how === "grows") {
          const to = (d.far ?? 0.6) + (1 - (d.far ?? 0.6)) * ease.over(k);
          return { ...stay, s: add(rest, { sx: to, sy: to, shake: 0.008 * (1 - k) }) };
        }
        if (d.how === "again") {
          const down = 1 - 0.46 * ease.out(clamp(k / 0.14)), up = ease.over(clamp((k - 0.52) / 0.48));
          return { ...stay, s: add(rest, { sy: down + (1 - down) * up, sx: 1 + 0.1 * (1 - up), shake: k > 0.36 && k < 0.6 ? 0.014 : 0 }) };
        }
        if (d.how === "rolls") {
          // Out of the middle of it, over once, and up.
          const fall = clamp(k / 0.45), y = (d.high ?? 0) * (1 - ease.in(fall)), over = ease.out(clamp(k / 0.8));
          return { ...stay, s: add(rest, { rot: 6.28 * (1 - over), about: 1, sy: 1 - 0.18 * Math.sin(Math.PI * clamp((k - 0.4) / 0.4)) }), gx: (d.far ?? 0) * ease.out(k) * (1 - ease.both(clamp((k - 0.7) / 0.3))), gy: y };
        }
        if (d.how === "down") return { ...stay, s: add(rest, { sy: 1 + 0.1 * (1 - k) }), gy: 1.3 * a.tall * (1 - ease.out(k)) };
        if (d.how === "walks") {
          // Step by step: each sets down before the next is taken, and the weight goes from side to side.
          const n = d.steps ?? 3, heavy = d.heavy ?? 0, at = Math.min(n - 1, Math.floor(k * n)), in_ = clamp((k * n - at) / (LANDS(0, 1, heavy))), gone = (at + ease.both(in_)) / n, up = Math.sin(Math.PI * in_ ** (1 + 0.5 * heavy));
          return { ...stay, s: add(rest, { rot: (at % 2 === 0 ? 0.045 : -0.02) * (1 + 0.5 * heavy) * up * a.face, lean: 0.05 * (1 - k), y: ((0.075 + 0.045 * heavy) / n) * up, sy: 1 - (0.025 + 0.03 * heavy) * (1 - up) * (1 - k) }), gx: (d.far ?? 0) * (1 - WENT(gone)) };
        }
        const far = d.far ?? (a.kind === "hero" ? -0.5 : 0.75) * 420;
        return { ...stay, s: add(rest, { rot: 0.05 * Math.sin(k * 9) * (1 - k), sy: 1 - 0.05 * Math.abs(Math.sin(k * 10)) * (1 - k) }), gx: far * (1 - ease.out(k)) };
      }
      case "leave": {
        if (d.how === "walks") {
          const up = ease.both(part(u, 120, GOES.up)), stoop = ease.both(part(u, GOES.up, GOES.stoops)) * (1 - ease.both(part(u, GOES.lays, GOES.straight))), on = Math.max(0, u - GOES.straight), sits = u < 330;
          // `walks` is as tall as he stands, where it is painted; till then he is the thin man in a shirt, or as he runs.
          const thin = PICTURES["foe/queue-4/rest"] === undefined, large = has("foe/loy/walks") ? 1 : (thin ? 0.92 : tallOf("loy_open")) / tallOf(MAN), sy = sits ? 1 + 0.2 * up : 0.7 + 0.3 * up, step = (on / HIS_STEP) * Math.PI;
          return { ...stay, pose: sits ? a.pose : has("foe/loy/walks") ? "walks" : thin ? "foe/queue-4/rest" : "foe/loy-open/rest", s: add(rest, { sx: sits ? 1 : large, sy: sits ? sy : sy * large, bend: 0.34 * stoop, lean: 0.1 * stoop, y: 0.012 * Math.abs(Math.sin(step)), rot: 0.014 * Math.sin(step) }), gx: (on / (GOES.out - GOES.straight)) ** 1.12 * 1000 };
        }
        if (d.up !== undefined) {
          const k = ease.both(part(u, 0, MEAL.lifts)), left = 1 - MEAL.bites.filter((at) => u >= at).length / MEAL.bites.length;
          return { ...stay, gx: (d.to ?? 0) * k, gy: d.up * k, s: add(rest, { rot: 0.5 * k, sx: 1 - 0.3 * k * (1 - left), sy: Math.max(0.05, left) }) };
        }
        const k = part(u, 0, d.ms);
        // What hangs down into the picture is drawn up out of it.
        if (fromAbove(a.foe)) return { ...stay, gy: 1.2 * a.tall * ease.in(k) };
        return { ...stay, gx: (d.to ?? 900) * ease.in(k) };
      }
      case "turn": case "left": return stay;
      case "waits": return { ...stay, gx: AWAY.x * a.y, gy: AWAY.y * a.y };
      case "leans": {
        // Off its balance, toward her, and it creaks.
        const k = part(u, 0, 700);
        return { ...stay, s: add(add(mix(d.from.s, shape(), ease.both(k)), { rot: LEANS }, ease.both(k)), { rot: 0.008 * Math.sin(t / 900), shake: 0.004 * (1 - k) }) };
      }
      case "comes": {
        const b = d.blow, top = b.wind + b.wait, k = ease.in(part(u, top * 0.6, top + b.go)), on = part(u, top + b.go, top + b.go + 420);
        const s = add(shape(), { rot: LEANS + 0.09 * ease.both(part(u, 0, top * 0.6)) + 1.28 * k, shake: 0.006 * part(u, 0, top) * (1 - k) });
        // It turns over its own front foot, not over the middle of it: nothing of it goes under the ground.
        s.y += (0.88 * this.front(a, this.picture(a, a.pose)) * Math.sin(Math.max(0, s.rot - LEANS))) / a.tall;
        if (on > 0) add(s, { sy: 1.03, sx: 0.9 }, settle(on, 2));
          return { ...stay, s, gx: d.far * k * a.face };
      }
      case "over": {
        const k = part(u, OVER.sticks, OVER.lands), on = part(u, OVER.lands, d.ms);
        const s = mix(d.from.s, rest, ease.out(k));
        s.y += OVER.high * (d.up === true ? 0.4 : 1) * Math.sin(Math.PI * k);
        add(s, { sy: 0.86, sx: 1.07 }, k < 1 ? 0 : settle(on, 2));
        if (this.picture(a, "back").endsWith("/back")) {
          // Rolled over along its length: thrown up in front, on its edge half way, and the other side of it comes round.
          const half = 0.48, edge = k < half ? ease.in(k / half) : 1 - ease.out((k - half) / (1 - half));
          add(s, { rot: (d.up === true ? 0.22 : -0.5) * Math.sin(Math.PI * k), y: 0.3 * edge }, 1);
          s.sy *= 1 - 0.7 * edge;
          return { ...stay, pose: k < half ? d.as : a.pose, s, gx: d.from.gx * (1 - ease.out(k)), gy: d.from.gy * (1 - k) };
        }
        return { ...stay, s, gx: d.from.gx * (1 - ease.out(k)), gy: d.from.gy * (1 - k) };
      }
      case "fall": {
        const f = a.beast!.falls;
        const k = part(u, 0, f.ms);
        const lying = a.foe !== "" && has(`${dirOf(a.foe)}/${f.pose}`);
        // A great one is itself until it meets the ground, and its own picture down there lies under the dust of it.
        const great = f.reels !== undefined, swap = great ? f.lands : f.lands * 0.72;
        // Down, it goes flat among the leaves, a little up the path, out of everybody's way.
        const away = f.stays === true || (lying && great) ? 0 : ease.both(part(t, d.t + f.ms * f.lands, d.t + f.ms * f.lands + 420)), sinks = 1.02 * ease.in(part(t, a.leaves, a.leaves + SINKS_MS));
        const hang = a.beast!.hangs ?? 0;
        const down = ease.in(clamp(k / f.lands));
        if (lying && k >= swap) {
          // Down in its own picture: it lands with its weight, and lies.
          const q = clamp((k - swap) / (1 - swap));
          return { pose: f.pose, s: add(add(add(shape(), f.firm === true ? {} : LANDED, settle(q, 2)), FLAT, away), { sink: sinks }), gx: d.from.gx, gy: hang * a.tall * (1 - down) * (k < f.lands ? 1 : 0) + 0.16 * a.tall * away };
        }
        const hop = (f.hop ?? 0) * 4 * clamp(k / f.lands) * (1 - clamp(k / f.lands));
        const to = lying && great ? this.meets(a) : downAs(a.beast!, lying);
        // A great one reels first, and then all of it comes down.
        const reels = f.reels === undefined ? 0 : 0.5 * f.lands, up = great ? mix(d.from.s, f.reels!, ease.out(clamp(k / (reels * 0.7)))) : d.from.s;
        const bent = mix(up, to, great ? ease.in(clamp((k - reels) / (f.lands - reels))) : lying ? ease.in(k / swap) * 0.55 : ease.both(clamp(k / f.lands)));
        // One that goes right over on the way down does it over its own ends, and none of it through the ground.
        if (great && lying) this.tumbled(a, a.pose, bent).y += bent.about * (f.hop ?? 0) * Math.sqrt(Math.abs(Math.sin(bent.rot)));
        else bent.y += Math.max(hop, lying || f.stays === true || great ? 0 : 0.14 * 4 * clamp(k / f.lands) * (1 - clamp(k / f.lands)));
        if (k > f.lands) add(bent, { sy: 0.9, sx: 1.04 }, settle(clamp((k - f.lands) / (1 - f.lands)), 2));
        return { pose: a.pose, s: add(add(bent, flatAs(a.beast!), away), { sink: sinks }), gx: d.from.gx, gy: 0.16 * a.tall * away };
      }
      case "dies": {
        // To her knees, over backward, and down her whole length, with her head to the left; and then she does not move.
        const knees = ease.in(part(u, 0, HERS.knees)), over = ease.in(part(u, HERS.knees - 40, HERS.down)), down = has(`hero/${this.soft ? "soft-" : ""}down`);
        // Her head comes down within the picture.
        const lies = Math.max(d.from.gx, this.sides[0] - a.x + HERS.long * a.tall);
        if (down && u > HERS.down * 0.86) return { pose: "down", s: add(shape(), { sy: 0.9, sx: 1.04 }, settle(part(u, HERS.down * 0.86, HERS.down + 260), 2)), gx: lies, gy: 0 };
        const s = add(mix(d.from.s, shape(), knees), { bend: 0.1, sink: 0.17 }, knees * (1 - over));
        add(s, { rot: -1.95 }, over);
        s.y += 0.25 * Math.sqrt(over);
        if (u > HERS.down) add(s, { sx: 0.94, y: 0.02 }, settle(part(u, HERS.down, HERS.down + 260), 2));
        return { pose: "hurt", s, gx: d.from.gx + (lies - d.from.gx + 0.42 * a.tall) * over, gy: 0 };
      }
      case "moult": return this.moulting(a, d, t, rest);
    }
  }

  /** One that rolls, so far on its way: it turns about the middle of itself, and what is longer than it is high rides up as it goes over its end. */
  private rolled(a: Actor, b: Blow, on: number, s: Shape): Shape {
    if (b.rolls === undefined) return s;
    s.about = 1;
    s.rot += on * Math.PI * 2 * b.rolls;
    return this.tumbled(a, b.poses[1], s);
  }
  private tumbled(a: Actor, pose: string, s: Shape): Shape {
    const p = picOf(this.picture(a, pose));
    if (p === undefined) return s;
    const high = p.tall / 2, long = (high * p.w) / p.h;
    s.y += s.about * (Math.hypot(long * Math.sin(s.rot), high * Math.cos(s.rot)) - high);
    return s;
  }
  /** A blow, from the drawing back to home. */
  private striking(a: Actor, d: Extract<Doing, { is: "blow" }>, t: number, rest: Shape): Sample {
    const b = d.blow, u = t - d.t, land = lead(b), drawn = this.bent(a, b.poses[0], b.draw);
    const last = Math.max(0, ...landings(d));
    const end = Math.max(land, last) + (last > land ? Math.min(b.stop, 60) : b.stop) + b.stay;
    if (this.still) return { pose: u < end ? b.poses[1] : a.pose, s: rest, gx: 0, gy: 0 };
    const { to, stride } = d.step;
    const top = b.wind + b.wait;
    if (u < top || (d.quiet && u < land)) {
      const k = part(u, 0, b.wind), held = part(u, b.wind, top);
      const draw = mix(d.from.s, { ...REST, ...drawn, y: (b.draw.y ?? 0) + rest.y, breath: rest.breath }, b.wind > 200 ? ease.over(k) : ease.out(k));
      add(draw, drawn, 0.08 * held);
      if (b.wait > 100) draw.shake += 0.003 + 0.004 * held;
      const go = ease.both(part(u, b.wind * 0.12, b.wind * 0.95));
      return { pose: k > 0.3 || b.wind < 60 ? b.poses[0] : d.from.pose, s: draw, gx: d.from.gx * (1 - k) + to * stride * go, gy: a.tall * 0.02 * Math.abs(Math.sin(go * Math.PI * 2)) * (stride > 0 ? 1 : 0) };
    }
    const from = { ...REST, ...drawn, y: (b.draw.y ?? 0) + rest.y };
    const hit = { ...REST, ...this.bent(a, b.poses[1], b.hit), y: (b.hit.y ?? 0) + rest.y };
    hit.rot += 0.9 * d.dip;
    hit.sy *= 1 - 0.35 * d.dip;
    if (u < land && b.taps !== undefined) {
      // Short ones, one on another, each a little way back; the last goes in with all of it.
      const each = b.go / (b.taps + 1), i = Math.floor((u - top) / each), k = (u - top) / each - i, last = i >= b.taps;
      const h = last ? ease.hurl(k) : 0.45 + 0.5 * Math.sin(Math.PI * k), near = last ? 0.9 + 0.1 * h : 0.9;
      return { pose: h > 0.5 ? b.poses[1] : b.poses[0], s: mix(from, hit, h), gx: to * (i === 0 && k < 0.5 ? stride + (near - stride) * (k / 0.5) : near), gy: 0 };
    }
    if (u < land) {
      const k = (u - top) / b.go, h = b.leap > 0.2 ? k : ease.hurl(k);
      const across = to * (stride + (1 - stride) * h);
      const speed = Math.abs(to) * (1 - stride) * (b.leap > 0.2 ? 16 / b.go : clamp(48 / b.go));
      return { pose: k > 0.42 ? b.poses[1] : b.poses[0], s: this.rolled(a, b, h, mix(from, hit, h)), gx: across, gy: b.leap * a.tall * 4 * k * (1 - k) + d.step.up * k };
    }
    if (u < end) {
      const done = d.hits.filter((h) => h - d.t <= u).length;
      const since = u - (done === 0 ? land : d.hits[done - 1]! - d.t);
      const drew = again(d, u);
      // Again and again: a little way back, and in once more, each landing on its own cue.
      if (drew !== null) {
        const s = mix(hit, from, drew);
        return { pose: drew > 0.12 && this.picture(a, b.poses[0]) !== this.picture(a, b.poses[1]) ? b.poses[0] : b.poses[1], s, gx: to - Math.sign(to) * 0.13 * a.tall * drew, gy: d.step.up };
      }
      const s = mix(REST, hit, 1);
      s.y = hit.y;
      if (since > b.stop) add(s, { x: 0, sy: 1 / (hit.sy || 1), sx: 1 / (hit.sx || 1) }, 0.35 * part(since, b.stop, b.stop + Math.max(60, b.stay)));
      const on = d.on === null ? 0 : part(t, d.on.t - 40, d.on.t + 50), far = d.on === null ? to : d.on.from + (d.on.to - d.on.from) * ease.out(on);
      const high = d.on === null ? d.step.up : d.step.up + (d.on.up - d.step.up) * on;
      return { pose: b.poses[1], s, gx: far, gy: high + (high > 0 ? 0.3 * a.tall * 4 * on * (1 - on) : 0) };
    }
    const k = part(u, end, end + b.back);
    if (k >= 1) return { pose: d.quiet ? b.poses[1] : a.pose, s: rest, gx: to * (a.over ?? 0), gy: 0 };
    const goes = ease.both(b.rolls === undefined ? k : clamp(k / OUT_AT)), e = goes * (1 - (a.over ?? 0));
    const s = mix(hit, rest, ease.both(k));
    if (b.rolls !== undefined && k < OUT_AT) return { pose: b.poses[1], s: this.rolled(a, b, 1 - goes, s), gx: (d.on?.to ?? to) * (1 - e), gy: 0 };
    if (b.rolls !== undefined) add(s, { reach: -0.14, sx: 0.96 }, 1 - ease.out(part(k, OUT_AT, 1)));
    if (k > 0.3) add(s, { sy: 0.955, sx: 1.025 }, settle((k - 0.3) / 0.7, 1));
    return { pose: k < 0.3 || d.quiet ? b.poses[1] : a.pose, s, gx: (d.on?.to ?? to) * (1 - e), gy: (d.on?.up ?? d.step.up) * (1 - ease.in(clamp(k * 1.6))) + a.tall * 0.025 * Math.abs(Math.sin(e * Math.PI * 2)) * clamp(Math.abs(to) / 200) };
  }

  /** She sets her feet and hunches, it splits down the back, she tugs herself out of it backwards, and shoulders past it to her place. */
  private moulting(a: Actor, d: Extract<Doing, { is: "moult" }>, t: number, rest: Shape): Sample {
    const m = d.m, u = t - d.t;
    const there = SPLITS_AT * a.tall, out = there - 0.63 * a.tall;
    if (u < m.splits) {
      // Down into it, and still, while it cracks.
      const k = u / m.splits, down = ease.both(clamp(k / 0.45));
      return { pose: "hero/idle", s: add(mix(d.from.s, { sy: 0.88, sx: 1.06, lean: 0.1, bend: 0.16 }, down), { shake: k < 0.5 ? 0 : 0.012 }), gx: d.from.gx * (1 - down) + there * down, gy: 0 };
    }
    if (u < m.out && has("hero/out")) {
      // One great tug, and it lets go of her.
      const k = part(u, m.splits, m.out), pull = Math.sin(Math.min(1, k * 1.15) * Math.PI);
      return { pose: "hero/out", s: shape({ lean: -0.09 * pull, sx: 1 + 0.05 * pull, sy: 1 - 0.04 * pull, shake: 0.004 + 0.006 * pull }), gx: there - a.tall * 0.02 * pull, gy: 0 };
    }
    if (u < m.round) {
      // Out: she and it, and her hand still on it.
      const k = part(u, m.out, m.round);
      const s = add(shape({ breath: 0.02 * Math.sin(k * Math.PI) }), { sx: 1.06, sy: 0.94, lean: -0.05, shake: 0.004 }, settle(clamp(k * 1.6), 2));
      return { pose: "hero/free", s, gx: there, gy: 0 };
    }
    if (u < m.home) {
      const k = part(u, m.round, m.home);
      const s = mix({ sy: 0.95, sx: 1.03, lean: -0.1, bend: 0.05 }, rest, ease.both(k));
      s.rot += 0.03 * Math.sin(k * Math.PI * 2);
      return { pose: "idle", s, gx: out * (1 - ease.both(k)), gy: a.tall * 0.022 * Math.abs(Math.sin(k * Math.PI * 2)) };
    }
    const k = part(u, m.home, m.home + 420);
    return { pose: "idle", s: add(rest, { sy: 0.94, sx: 1.035 }, settle(k, 2)), gx: 0, gy: 0 };
  }

  /** Everything as it looks at `t`. */
  at(clock: number): Seen {
    const t = this.felt(clock), now = this.due.filter((x) => x.t <= t), rest = this.later.filter((x) => x.t <= t);
    if (rest.length > 0) this.later = this.later.filter((x) => x.t > t);
    for (const x of rest) x.then(x.t);
    if (now.length > 0) {
      this.due = this.due.filter((x) => x.t > t);
      for (const x of now) { const a = this.actors.get(x.who); if (a !== undefined && !a.fallen && !a.gone) this.shows(a, x.t); }
    }
    this.short = t >= this.lost.from && t < this.lost.to;
    const looks: Look[] = [], one = (a: Actor): readonly Look[] => (a.foe === SUIT ? this.suited(a, t) : [this.look(a, t)]);
    const hero = this.actors.get(HERO);
    const seq = this.order.map((id) => this.actors.get(id)).filter((a): a is Actor => a !== undefined && !a.gone && this.suit(a) === null);
    const down = [...this.actors.values()].filter((a) => (a.fallen || a.doing?.is === "waits" || a.doing?.is === "leans" || (a.doing?.is === "comes" && t < a.doing.t + a.doing.blow.wind)) && !a.gone);
    const over = [...this.actors.values()].filter((a) => a.doing?.is === "comes" && t >= a.doing.t + a.doing.blow.wind && t < a.doing.t + lead(a.doing.blow) + 520 + SCRAPES_MS[2] && !a.gone);
    const up = [...[...this.actors.values()].filter((a) => a.doing?.is === "leave" && !a.fallen && !a.gone && t < a.doing.t + a.doing.ms), ...seq.filter((a) => !a.fallen && a.kind === "foe" && a.doing?.is !== "leave" && !(a.doing?.is === "enter" && t < a.doing.t))];
    const active = this.last?.who ?? null;
    // Who strikes is before the others, and what is set aside before whoever climbed out of it.
    const before = (a: Actor): number => (a.doing?.is === "enter" && a.doing.how === "side" && a.doing.far !== undefined ? 2 : a.doing?.is === "leave" && a.doing.up !== undefined ? 3 : this.behind(a, t) > 0.3 ? -1 : a.who === active ? 1 : 0);
    up.sort((p, q) => before(p) - before(q));
    for (const a of down) if (this.suit(a) === null) looks.push(...one(a));
    const front = active === HERO || this.last === null;
    if (hero !== undefined && !hero.gone) {
      const she = this.hers(hero, t);
      // She comes out from behind it, and steps round it.
      const m = hero.doing?.is === "moult" ? hero.doing : null;
      const inside = m !== null && t - m.t < m.m.round + (m.m.home - m.m.round) * 0.15;
      // Of her nothing is hidden: what stands before her is further on, and she before it on the page. Only what flies goes over her.
      const casts = [this.lying, this.upright].flatMap((c) => this.castLooks(hero, c, t, inside));
      const hung = this.hungLook(hero, t), comes = this.hung !== null && (t < this.hung.t + HANGS.up / 2 || t >= this.hung.off);
      const both: readonly Look[] = [...(hung === null || comes ? [] : [hung]), ...casts.filter((c) => !c.over).map((c) => c.look), ...she, ...casts.filter((c) => c.over).map((c) => c.look), ...(hung === null || !comes ? [] : [hung])];
      if (front) for (const a of up) looks.push(...one(a));
      looks.push(...both);
      if (!front) for (const a of up) looks.push(...one(a));
    } else for (const a of up) looks.push(...one(a));
    for (const a of over) looks.push(...one(a));
    for (const h of this.actors.values()) if (h.doing?.is === "left" && !h.gone && !seq.some((a) => a.foe === h.foe && !(a.doing?.is === "enter" && t < a.doing.t))) looks.push(this.look(h, t));
    return { looks, shove: this.shoved(t, clock), bursts: hero === undefined || this.hung === null || !has("cast/front") ? this.bursts : [...this.bursts, this.nail(hero, this.hung.t)], numbers: this.numbers.filter((n) => clock >= n.t && clock < n.t + standsFor(n)), t };
  }

  /** What stands in for the pose it is in, where that has no picture: nothing, where it has one. */
  private without(a: Actor, pose: string, t: number): Bent | null {
    const lacks = (of: string): Bent | undefined => (a.kind === "hero" || of === "" || a.shut || !this.picture(a, of).endsWith("/rest") ? undefined : WITHOUT[of]);
    // At nought a page is drawn that is held as it stands.
    const since = a.posed ?? -1e9, k = this.still || t === 0 || pose !== a.pose ? 1 : ease.both(part(t, since, since + (a.turns ?? TURNS_MS))), now = lacks(pose), was = k < 1 ? lacks(a.was ?? "") : undefined;
    return now === undefined && was === undefined ? null : add(mix({}, now ?? {}, k), mix({}, was ?? {}, 1 - k));
  }

  /** How much of her is painted. */
  private colour(t: number): number {
    const { from, to, t: since } = this.tint;
    return from + (to - from) * part(t, since, since + this.lays());
  }
  /** A plate is a stroke or two; many at once are not waited for. */
  private lays(): number {
    return Math.min(TINTS_MS, 90 + 900 * Math.abs(this.tint.to - this.tint.from));
  }
  /** Her Shell is another: more is laid on a plate at a time; what is gone comes off at once, and falls. */
  private paints(level: number, t: number, quiet: boolean): void {
    if (level === this.tint.to) return;
    const had = this.colour(t);
    if (level < had && !quiet && this.actors.get(HERO)?.doing?.is !== "moult") {
      this.fell = { left: level, had, hard: this.hard.to, t };
      // What is knocked off is pale as long as it has pale to lose.
      if (level >= this.hard.to - 0.001) this.bursts = this.bursts.map((b) => (b.kind === "chips" && b.of?.startsWith("hero/") === true && Math.abs(b.t - t) < 60 ? { ...b, pale: true } : b));
    }
    this.tint = { from: quiet || level < had ? level : had, to: level, t };
  }
  private made(a: Actor, t: number, pic: string): Made {
    let x = 0, y = 0;
    for (const k of a.knocks) {
      const u = t - k.t;
      if (u < 0 || this.still) continue;
      const off = (0.01 + 0.022 * k.force) * (u < k.stop ? 1 : settle(part(u, k.stop, k.stop + LAGS_MS), 2.5));
      x -= off;
      y += off * 0.3;
    }
    // Bare, she is a drawing already, and a picture of her own.
    const hers = a.kind === "hero" && !pic.startsWith("hero/soft") && !BOTH.has(pic), sheds = a.doing?.is === "moult" && t < a.doing.t + a.doing.m.splits, has = sheds ? this.kept : this.colour(t);
    const lands = a.doing?.is === "comes" ? a.doing.t + lead(a.doing.blow) + 520 : a.fallen && a.doing?.is === "fall" ? a.doing.t + a.beast!.falls.ms * a.beast!.falls.lands + (this.greatDown(a) ? LIES_WHOLE_MS : 140) : Number.POSITIVE_INFINITY;
    if (a.doing?.is === "waits") {
      const { t: came, since, from, to } = a.doing, on = part(t, came, came + LINES_MS + 500), left = (from + (to - from) * part(t, since, since + 260)) * part(on, 0.35, 1);
      return { hard: [1, 1], would: 0, done: left, drawn: left, scraped: 2 * (1 - part(on, 0, 0.35)), lag: [x, y], cracked: false, numb: false, leaking: false, dice: a.seed % 97 };
    }
    const wakes = hers && !sheds ? this.wakes : null;
    return { hard: hers && wakes === null ? this.hardness(t) : [1, 1], would: hers && !sheds && wakes === null ? this.would : 0, done: wakes ?? (hers ? has : 1), drawn: wakes ?? (hers ? (sheds ? has : Math.min(has, this.colour(t - LINES_MS))) : 1), scraped: part(t, lands, lands + SCRAPES_MS[0]) + (this.lives(a) || a.last === true ? 0 : part(t, lands + SCRAPES_MS[1], lands + SCRAPES_MS[2])), lag: [x, y], cracked: a.cracked, numb: a.numb, leaking: a.leaking, dice: a.seed % 97 };
  }

  private look(a: Actor, t: number): Look {
    const p = this.sample(a, t), stead = a.fallen ? null : this.without(a, p.pose, t), off = a.doing?.is === "leave" && a.doing.how === "walks" && t > a.doing.t + GOES.straight - 160;
    if (stead !== null) add(p.s, stead);
    const lying = a.fallen && !this.lives(a) ? part(t, (a.doing?.t ?? 0) + a.beast!.falls.ms * 0.6, (a.doing?.t ?? 0) + a.beast!.falls.ms + 500) : 0;
    // Whoever walks on, or off, goes behind the border.
    const d = a.doing, comes = d?.is === "enter" && d.how === "walks" && t < d.t + d.ms ? part(t, d.t, d.t + d.ms) : d?.is === "leave" && d.up === undefined ? 1 - part(t, d.t + (d.how === "walks" ? GOES.straight : 0), d.t + d.ms) : undefined;
    const tucks = this.behind(a, t), door = tucks === 0 ? undefined : [...this.actors.values()].find((x) => x.foe === DOOR.is && !x.gone);
    return { who: a.who, pic: this.picture(a, p.pose), x: a.x + p.gx + this.slide(a, t) - (door === undefined ? 0 : tucks * DOOR.in * (a.x - door.x)), y: a.y - p.gy + this.slips(a, t) - tucks * DOOR.up * a.tall, tall: this.size(a, t), made: this.made(a, t, this.picture(a, p.pose)), ...(a.kind === "foe" && !a.shut ? { lost: !a.fallen ? 1 - a.health : p.pose !== a.beast?.falls.pose || !this.greatDown(a) ? 1 : this.lives(a) ? 0 : DOWN_WORN } : {}), ...(this.lives(a) && p.pose === a.beast!.falls.pose ? { alive: a.beast!.falls.alive! } : {}), ...(p.arm === undefined ? {} : { arm: p.arm }), face: off ? 1 : a.face, ...(off ? { turned: true as const } : {}), s: p.s, flash: this.flash(a, t), dark: this.apart(a)[1] + DOOR.dark * tucks + 0.34 * (a.doing?.t === Number.NEGATIVE_INFINITY && a.fallen && !this.lives(a) ? 1 : lying), swing: 0, ...(leaning(a) ? { pale: PALE } : {}), ...(fromAbove(a.foe) ? { hung: true as const } : {}), ...(comes === undefined ? {} : { comes }), ...(a.beast?.wings === undefined || a.fallen || this.still ? {} : { wings: a.beast.wings }) };
  }
  private flash(a: Actor, t: number): number {
    let f = 0;
    for (const k of a.knocks) if (!k.held && t >= k.t && t < k.t + 50) f = Math.max(f, (a.kind === "hero" && this.soft ? 0.14 : 0.3) * Math.min(1, 0.3 + k.force));
    // Shell on: the plates catch the light as they close.
    if (t >= a.lit && t < a.lit + 170) f = Math.max(f, 0.2 * (1 - part(t, a.lit, a.lit + 170)));
    return f;
  }

  /** Her, as one picture, or as two while the paint comes off her. */
  private hers(a: Actor, t: number): Look[] {
    const one = { ...this.look(a, t) };
    one.x -= this.aside(a, t);
    const lag = this.still ? 0 : -0.55 * (this.sway(a, t - 150) - this.sway(a, t - 480)) + 0.006 * Math.sin(t / 700) + (this.soft ? 0.01 * Math.sin(t / 460) : 0);
    const her: Look = { ...one, swing: clamp(lag, -0.14, 0.14), ...(this.sunk > 0 ? { sunk: this.sunk } : {}), red: a.doing?.is === "moult" && t < a.doing.t + a.doing.m.round ? this.lying.red : this.redness(t) };
    const u = t - this.fell.t, hard = this.armless("hero/idle");
    if (u < 0 || u >= FALLS_MS || this.still || a.doing?.is === "moult") return [her];
    // The paint that was on her comes down in its pieces, and is dust before it is on the ground.
    const s = { ...her.s, y: her.s.y - 0.00000125 * u * u, x: her.s.x - 0.00012 * u };
    return [her, { ...her, pic: this.soft ? hard : her.pic, s, made: { ...her.made!, hard: [this.fell.hard, this.fell.hard], fell: [this.fell.left, this.fell.had, u / FALLS_MS] } }];
  }
  /** How far forward her body is, for what hangs from it. */
  private sway(a: Actor, t: number): number {
    const p = this.sample(a, t);
    return p.gx / a.tall * 0.35 + p.s.x + p.s.lean * 0.6 - p.s.rot * 0.5;
  }

  /** Where somebody stands: she not always at her place. */
  private stood(a: Actor, t: number): number {
    return a.kind === "hero" ? a.x - this.aside(a, t) : a.x;
  }
  /** How far there is one of the two to make room for: 0 to 1 as it comes, and back as it goes. */
  private takesRoom(c: Cast, t: number): number {
    if (c.is === "none") return 0;
    if (c.is === "left") return 1 - ease.both(part(t, c.t, c.t + 300));
    if (c.is === "whole") return c.taken !== undefined ? 1 - ease.both(part(t, c.taken, c.taken + 300)) : c.was !== undefined ? 1 : c.before ? ease.both(part(t, c.t, c.t + 260)) : ease.both(part(t, c.over - 300, c.over));
    return 1 - ease.both(part(t, c.t + 160, c.t + 460));
  }
  /** How far back of her place she stands (reach.ts `standsAt`): ahead of the one that lies, behind the one that stands, between the two, and never over the first foe. */
  private aside(a: Actor, t: number): number {
    const lies = this.takesRoom(this.lying, t), stands = this.takesRoom(this.upright, t), m = a.doing?.is === "moult" && !this.still ? a.doing : null;
    // She climbs out where there is room for it, whatever stands about.
    const out = m === null ? 0 : ease.both(part(t, m.t, m.t + m.m.splits)) * (1 - ease.both(part(t, m.t + m.m.round, m.t + m.m.home)));
    const plated = this.soft ? 1 - ease.both(part(t, this.bared, this.bared + 260)) : ease.both(part(t, this.plated, this.plated + 380));
    const { to: now, was, t: since } = this.begins, to = now + (was - now) * (1 - ease.both(part(t, since, since + SLIDES_MS)));
    return a.x - (1 - out) * standsAt(a, { from: this.sides[0], to }, this.size(a, t), plated, lies, stands) - out * opensAt(a, this.herGround);
  }

  /** Turned about: 0 as she wore it, its front to the page; 1 as it stands empty, the split in its back to the page. */
  private turned(s: Shape, k: number): string {
    s.sx *= Math.max(0.08, Math.abs(Math.cos(Math.PI * clamp(k))));
    return k < 0.5 && has("cast/front") ? "cast/front" : "cast/stand";
  }
  /** The shed shell on its way: over her and on, to the one that eats it, or down over the one it shuts in. */
  private castGoes(a: Actor, c: Cast, t: number): Look | null {
    const pale = c.before ? 0 : PALE * (1 - part(t, c.t, c.t + 160));
    const k = clamp(part(t, c.t, c.t + (c.ms ?? 300)));
    if (k >= 1 || !has("cast/stand")) return null;
    const from = this.castsOf(a)[c.before ? "stands" : "lies"] - a.x, worn = c.is === "worn", to = worn ? 0 : c.onto * (c.is === "thrown" ? THROWN : 1), q = worn ? ease.both(k) : k;
    const s = add(shape(), { rot: (c.is === "thrown" ? 1.3 : 0) * q, y: (worn ? 0.06 : 0.5) * Math.sin(Math.PI * q) });
    return { who: CAST, pic: this.turned(s, worn ? 1 - part(k, 0.1, 0.7) : 1), x: a.x + from + (to - from) * q, y: a.y - 8 * (1 - q), tall: c.tall, face: 1, s, flash: 0, dark: 0, swing: 0, pale };
  }

  /** The nail her shell hangs on, over the ground behind her, within the picture. */
  private nail(a: Actor, t: number): Burst {
    return { kind: "nail", t, x: Math.max(a.x - HANGS.back * a.tall, this.sides[0] + 0.5 * HANGS.large * a.tall), y: this.top + HANGS.under * a.tall, dir: 1, force: 0, size: a.tall, seed: 0 };
  }
  /** Her shell while it hangs there: lifted off her whole, a swing or two, still; and down on her again as her turn ends. */
  private hungLook(a: Actor, t: number): Look | null {
    const h = this.hung, p = picOf("cast/front");
    if (h === null || p === undefined) return null;
    const k = this.still ? 1 : ease.both(part(t, h.t, h.t + HANGS.up)) * (1 - ease.both(part(t, h.off, h.off + HANGS.down))), on = this.nail(a, h.t), tall = this.size(a, t) * (1 - k) + HANGS.large * a.tall * k;
    const x = a.x - this.aside(a, t), foot = on.y + 0.95 * p.tall * tall, u = t - h.t - HANGS.up, swings = this.still || u < 0 || u > HANGS.swings ? 0 : 0.09 * Math.sin(u / 105) * (1 - u / HANGS.swings) ** 2;
    return { who: CAST, pic: "cast/front", x: x + (on.x - x) * k, y: a.y + (foot - a.y) * k, tall, face: 1, s: shape({ about: 1.9, rot: swings }), flash: 0, dark: 0, swing: 0, pale: 0.08, made: { done: h.n, drawn: h.n, hard: [h.hard, h.hard], would: 0, scraped: 0, lag: [0, 0], cracked: false, numb: false, leaking: false, dice: 0 } };
  }

  /** Where it comes down when she pushes it over, from where she stands: half way to the first of them. */
  private toppledTo(a: Actor): number {
    const stands = this.standsBy(a);
    return stands + (this.upright.onto - stands) * 0.5;
  }
  /** Which of the two are still hers: what is in one is not, once it is thrown, climbed into, pushed over, broken, or taken. */
  castIs(t: number): "both" | "lies" | "stands" | null {
    const [lies, stands] = [this.lying, this.upright].map((c) => t < (c.taken ?? Number.POSITIVE_INFINITY) && (c.is === "whole" || (going(c.is) && t < c.t)));
    return lies === true ? (stands === true ? "both" : "lies") : stands === true ? "stands" : null;
  }

  /** It, and the one whose place it takes until it is there; `over`: before her on the page. `inside`: she is not out of it yet. */
  private castLooks(a: Actor, c: Cast, t: number, inside: boolean): readonly { readonly look: Look; readonly over: boolean }[] {
    const seen = (one: Cast, over: boolean) => { const look = this.castLook(a, one, t); return look === null ? [] : [{ look: one.red === 0 ? look : { ...look, red: one.red }, over }]; };
    const was = c.is === "whole" && c.was !== undefined && t < (c.before ? c.t + 230 : c.over) ? seen(c.was, false) : [];
    const looks = seen(c, (!c.before && inside) || (going(c.is) && t >= c.t) || c.is === "falls"), on = looks[0];
    const under = c.before && c.is === "whole" && on !== undefined && has("cast/fallen") ? HEAPED.slice(0, this.heap).map(({ x, y }): typeof on => ({ over: false, look: { ...on.look, pic: "cast/fallen", x: a.x + this.standsBy(a) + x * c.tall, y: a.y + 6 - y * c.tall, s: shape() } })) : [];
    return [...was, ...under, ...looks];
  }
  private castLook(a: Actor, c: Cast, t: number): Look | null {
    if (going(c.is)) return this.castGoes(a, c, t);
    if (c.is === "none" || c.is === "left" || t < c.t || t >= (c.taken ?? Number.POSITIVE_INFINITY) || !has("cast/stand")) return null;
    const s = shape();
    const m = a.doing?.is === "moult" && c.over > a.doing.t ? a.doing : null;
    // Till she lets go of it, it and she are one picture.
    if (!c.before && m !== null && t < m.t + m.m.round) return null;
    const stands = this.standsBy(a), lies = this.castsOf(a).lies - a.x;
    let x = stands, y = 6;
    if (!c.before && c.is === "whole") {
      // It stays on its feet, finished to the last line: she turns it about and puts it behind her as she steps round it.
      const goes = m === null ? 1 : part(t, m.t + m.m.round, c.over), split = this.splitAt(a);
      add(s, { rot: -0.09, y: 0.03 }, Math.sin(Math.PI * goes));
      return { who: CAST, pic: "cast/stand", x: a.x + split + (lies - split) * ease.both(goes), y: a.y - 8, tall: c.tall, face: 1, s, flash: 0, dark: 0, swing: 0, pale: PALE * goes };
    }
    if (c.is === "whole" && c.from === 0) {
      const k = part(t, c.t, c.t + 300);
      x = lies + (stands - lies) * ease.over(k);
      add(s, { rot: -0.9, sy: 0.9 }, (1 - k) ** 2);
      add(s, { sy: 0.95, sx: 1.03 }, k < 0.8 ? 0 : settle((k - 0.8) / 0.2, 1));
    }
    if (c.is === "falls") {
      const k = part(t, c.t, c.t + TOPPLES.tips), down = c.t + TOPPLES.tips;
      if (t >= down + TOPPLES.lies) return null;
      x += (this.toppledTo(a) - stands) * ease.in(k);
      if (k >= 1) {
        add(s, { sy: 0.9, sx: 1.05 }, settle(part(t, down, down + 260), 2));
        return { who: CAST, pic: has("cast/fallen") ? "cast/fallen" : "cast/stand", x: a.x + x, y: a.y + y, tall: c.tall, face: 1, s, flash: 0, dark: 0, swing: 0 };
      }
      add(s, { rot: 0.7 * ease.in(k) });
    }
    if (c.is === "breaks" && !c.before) {
      const bites = Math.floor((t - c.t) / 150);
      if (bites >= 3) return null;
      add(s, { shake: 0.02, sy: 1 - 0.12 * bites });
      return { who: CAST, pic: "cast/stand", x: a.x + lies, y: a.y - 8, tall: c.tall * (1 - 0.24 * bites), face: 1, s, flash: 0, dark: 0, swing: 0 };
    }
    if (c.is === "breaks") {
      if (t > c.t + 60) return null;
      add(s, { sy: 0.94, sx: 1.05, shake: 0.03 });
    }
    for (const k of c.knocks) if (t >= k.t && t < k.t + k.stop + k.ms) add(s, { rot: -0.07, x: -0.03, shake: 0.008 }, k.force * 1.6 * settle(part(t, k.t + k.stop, k.t + k.stop + k.ms), 3));
    const p = c.beasts === true ? picOf(DRAGGED) : undefined;
    if (p !== undefined) {
      // As long as she is tall, and on its head.
      const long = c.tall * 1.05, k = part(t, c.t, c.t + 300);
      return { who: CAST, pic: DRAGGED, x: a.x + x + 0.2 * long, y: a.y + y - long * p.foot[0] * 0.92 * k, tall: (long * p.h) / (p.tall * p.w), face: -1, s: add(s, { rot: ON_END }), flash: 0, dark: 0.3, swing: 0 };
    }
    return { who: CAST, pic: "cast/stand", x: a.x + x, y: a.y + y, tall: c.tall, face: 1, s, flash: 0, dark: 0, swing: 0 };
  }

  private shoved(t: number, clock: number): Seen["shove"] {
    let x = 0, y = 0, near = 0, cx = 0, cy = 0;
    for (const f of this.table) {
      const k = part(t, f.t, f.t + 180 + 14 * f.px);
      if (t < f.t || k >= 1) continue;
      const w = settle(k, 4) * f.px;
      x += (f.dir === 0 ? 0.35 : f.dir) * w;
      y += w * (f.dir === 0 ? 1 : 0.4);
      const n = f.near * (1 - ease.out(k));
      if (n > near) { near = n; cx = f.x; cy = f.y; }
    }
    for (const s of this.stills) {
      const k = ease.out(part(clock, s.from, s.from + s.ms)) * (1 - ease.both(part(clock, s.from + s.ms, s.from + s.ms + 700)));
      if (k > 0) { near += 0.075 * k; cx = s.x; cy = s.y; }
    }
    return { x, y, near, cx, cy };
  }

  // ---- what the page asks -------------------------------------------------------------------------------------------

  /** Who stands in their place. */
  present(clock: number): FigureId[] {
    const t = this.felt(clock);
    return this.order.filter((id) => {
      const a = this.actors.get(id);
      return a !== undefined && !(a.doing?.is === "enter" && t < a.doing.t + a.doing.ms * 0.8);
    });
  }
  /** How far each on its way from one place in the fight to another still is from it, px, and what share of the way is left: its bar and its signs go with it. */
  away(clock: number): ReadonlyMap<FigureId, { readonly x: number; readonly y: number; readonly left: number }> {
    const t = this.felt(clock), out = new Map<FigureId, { readonly x: number; readonly y: number; readonly left: number }>();
    for (const id of this.order) {
      const a = this.actors.get(id);
      if (a === undefined || a.slid.t >= 1e15 || t >= a.slid.t + SLIDES_MS || t < a.slid.t) continue;
      // Off the page he takes nothing along: Loy's health stood there with nobody over it, and was seen to run down to that of the shell he was getting into.
      if (a.doing?.is === "enter" && t < a.doing.t) continue;
      const left = 1 - ease.both(part(t, a.slid.t, a.slid.t + SLIDES_MS));
      if (left > 0) out.set(id, { x: a.slid.from * left, y: (a.slid.up ?? 0) * left, left });
    }
    return out;
  }
  placed(t: number): boolean {
    return this.present(t).length === this.order.length;
  }
  going(who: FigureId, flees: boolean): number {
    const a = this.actors.get(who);
    if (flees && a?.foe === MAN) return GOES.out;
    if (flees || a?.beast == null) return leaves(a?.foe ?? "");
    // The last of them to go down is left lying there for a while before the page turns; a press goes on.
    const last = [...this.actors.values()].every((x) => x.kind === "hero" || x.who === who || x.fallen || x.gone || x.doing?.is === "leave");
    return last ? liesFor(a.foe, a.rank) : Math.max(0, a.beast.falls.ms - early(a.rank)) + 160;
  }
  moving(clock: number): boolean {
    if (this.stills.some((s) => clock >= s.from && clock < s.from + s.ms + 700)) return true;
    const t = this.felt(clock);
    if (this.numbers.some((n) => clock < n.t + standsFor(n))) return true;
    for (const a of this.actors.values()) {
      const d = a.doing;
      if (a.fallen && !a.gone && a.leaves < Number.POSITIVE_INFINITY) {
        if (t < a.leaves + SINKS_MS) return true;
        a.gone = true;
      }
      if (d?.is === "left") continue;
      if (d?.is === "leans") { if (t < d.t + 700) return true; continue; }
      if (d?.is === "waits") { if (t < Math.max(d.t + LINES_MS + 500, d.since + 260)) return true; continue; }
      if (d?.is === "comes") { if (t < d.t + lead(d.blow) + 520 + SCRAPES_MS[2]) return true; a.gone = true; continue; }
      if (d !== null && !(d.is === "fall" && t > d.t + a.beast!.falls.ms + 800)) {
        const over = d.is === "blow" ? overAt(d) - d.t : d.is === "moult" ? d.m.home + 500 : d.is === "fall" ? a.beast!.falls.ms + 800 : d.is === "dies" ? HERS.down + HERS.lies : d.ms;
        if (t < d.t + over) return true;
        // A quiet thing done keeps the shape it was done in until the page says how it stands.
        if (d.is === "blow") {
          if (d.quiet && a.kind === "foe") a.pose = has(`${dirOf(a.foe)}/${d.blow.poses[1]}`) ? d.blow.poses[1] : a.pose;
          if (this.last?.doing === d) this.last = null;
        }
        if (d.is === "leave") a.gone = true;
        if (d.is === "blow" && a.over !== undefined) a.slid = { from: a.over * d.step.to, t: 1e15 };
        if (d.is !== "fall" && d.is !== "dies") a.doing = null;
      }
      if ((t < a.slid.t + SLIDES_MS && a.slid.t < 1e15) || t < (a.posed ?? -1e9) + (a.foe === DOOR.is ? DOOR.ms : a.turns ?? TURNS_MS)) return true;
      if (a.knocks.some((k) => t < knockEnds(k)) || a.swells.some((w) => t < w.t + w.ms)) return true;
      if (a.knocks.length > 0) a.knocks = [];
      a.swells = a.swells.filter((w) => w.stays === true);
      if (a.put !== null && t < a.put.to) return true;
      a.put = null;
    }
    this.table = this.table.filter((f) => t < f.t + 420);
    this.bursts = this.bursts.filter((b) => (b.lies === true ? b.swept === undefined || (b.keeps ?? 0) > 0 || t < b.swept + SWEEPS_MS : t < b.t + lasts(b)));
    const stirs = (c: Cast): boolean => (c.is !== "none" && (t < c.t + (c.is === "falls" ? TOPPLES.tips + TOPPLES.lies : 500) || t < c.over + 300 || (c.taken !== undefined && t < c.taken + 300))) || c.knocks.some((k) => t < k.t + k.stop + k.ms);
    return (this.hung !== null && (t < this.hung.t + HANGS.up + HANGS.swings || t >= this.hung.off)) || this.table.length > 0 || this.due.length > 0 || this.later.length > 0 || t < this.plated + 400 || t < this.tint.t + TINTS_MS + LINES_MS || t < this.red.t + REDDENS_MS || t < this.hard.t + HARDENS.ms || t < this.fell.t + FALLS_MS || this.bursts.some((b) => t < b.t + lasts(b) || (b.swept !== undefined && t < b.swept + SWEEPS_MS)) || stirs(this.lying) || stirs(this.upright);
  }
  /** Who acts now, for the page. */
  acting(): FigureId | null {
    return this.last?.who ?? null;
  }
  /** Numbers that a blow is made of, by chance and always the same. */
  static readonly dice = dice;
}
