// Where the fight stands in the design box, and what its plates and intents say (T7 r1, the fight unit, 2026-12-14; the
// contract is shape.tsx). One layout for the stage and the page, so a plate always stands under its figure:
//
// - The stage fills the page between the run bar and the hand's band. A fight stands in its place's set, on levels
//   (T7 r5, unit fight, 2026-12-20; shape.tsx `SET`, packet-vigil.md section 4): Scuff on what she rides (the stair's
//   handrail, a broken ramp's lip, the pool's coping, the stair set's rail), each foe on the floor or on a perch of its
//   own (a step, a crater's rim, a plinth, a bank's coping), at the shares of the stage the Theatre builds its set at, so
//   no figure stands on air. Each figure stands at its party's size of the composed screens (packet section 4: Scuff
//   0.279 of the stage, a trooper 0.358, the Unbending 0.615), all of them smaller together where a fight is too wide or
//   too tall for its room, and its tallest over half the figure band `screen.figure-size` reads a fight by.
// - Under the stage: each figure's plate, one row; under the plates the line, from under Scuff toward them, whole inside
//   the box at every size.
// - The band: the piles and Energy at the left, the hand, UNDO and the sticker at the right.
// - On a phone box the phone's layout (phone/table.ts `phoneLayoutOf`) stands the same parts.
//
// An intent is a glyph by the party's want or its act and a number; a status a chip under its owner; sentences sit
// behind a hover (L74). Every chip's words are its own part's.

import type { CardFaceView, CardUid, EncounterView, EnemyView, FoeTrait, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { andList, cardLabel, opsIn } from "../../../packages/core/src/index.ts";
import type { Manners } from "../../../packages/shell/src/cinema/figure/index.ts";
import type { CardFace, CardMark, DesignBox, Ground, Intent, IntentChip, PlateModel, Point, Rect, StageFigure, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { plaquesOf } from "../../../packages/shell/src/ui/InPlay.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { hitsYou, meantOf } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { castName } from "../content/act2.ts";
import { game } from "../content/index.ts";
import { FOES, foe, looksLike } from "../content/keys.ts";
import { debtHitWords } from "../mechanics/debt/observe.ts";
import { DEBT, type ManagementView } from "../mechanics/types.ts";
import { KIND_WORD } from "../mechanics/line/words.ts";
import { toThird } from "../mechanics/line/cardop.ts";
import { cardFxOf, cardLineOf, costShown, foeLineOf, kindOf } from "../mechanics/line/data.ts";
import type { Her } from "../mechanics/line/data.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { NTH, oneOf } from "../mechanics/line/say.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { Take } from "../mechanics/line/glance.ts";
import { countSaidNow, glanceOf, pointsSaid } from "../mechanics/line/glance.ts";
import { deedMarks } from "./deeds.ts";
import { signsPinned } from "./signs.tsx";
import { FOE_STATUS, lineHitWords } from "../mechanics/line/foes.ts";
import { ONCE_DONE } from "../mechanics/line/effects.ts";
import { growsSaid, readySaid } from "../mechanics/line/grows.ts";
import { longSays, risesSaid } from "../mechanics/line/habits.ts";
import { HITS_BACK, POT } from "../mechanics/line/spots-bosses.ts";
import { barLine } from "./bill-words.ts";
import type { Left, Over } from "./costs.ts";
import { godName } from "./gods.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { NEXT_FOOT, clearOfNext, nextKept } from "./next-in.tsx";
import { clearOfChalk } from "./chalked.ts";
import { cornerSizes, marginOf, underCorner } from "./margins.ts";
import { unitOf } from "./unit.ts";
import { TOP, besideHer, phoneLayoutOf } from "./phone/table.ts";
import type { End, Fallen, FaceOf, FightLayout, FightMech, FightPlace, GlyphName, Gods, Kind, LaidFoe, LayoutOf, LineTurn, PartyId, SceneOf, Seized, SetLevels, Share } from "./shape.tsx";
import { ART, DRAWN_SHARE, FEET_DROP, FIG, KINDS, PLATE, SET, godGlyph, heroArt, kindGlyph, mechOf, pageObs, placeOfFight } from "./shape.tsx";
import { art, look } from "./art.tsx";
import { type SmallCard, faceTitle, smallCard } from "./card-plus.tsx";
import { HELD, withOf, moveMood } from "./blows.ts";
import { DARK, litBy } from "./boss-comes.ts";
import { canDance } from "./her-line.tsx";
import { FROM, OFF, UP, WORN } from "./her-entrance.ts";
import { hangsInAir } from "./people.ts";
import { HITS, MECH_GLYPH, MECH_NUMBERED, hitGlyphOf, partyOf } from "./foe-signs.ts";
import type { MarkOn } from "./marks.tsx";
import { thingGlyph } from "./place-marks.ts";
import { NO_HIT } from "../mechanics/line/spots.ts";
import type { SpotId } from "./spots.ts";
import { SPOTS, spotOf } from "./spots.ts";
import { ONE_BAR, manyAt } from "../mechanics/debt/daemons.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { SIDE_BY_SIDE } from "./side-by-side.ts";
import { PAINTED } from "./painted-spans.ts";
import { bareHead } from "./hammers.ts";
import { HIGHEST, headOn, upOf } from "./plank.ts";
import { headAt } from "./stands.ts";
import { figureId } from "./standins.tsx";
import type { HandRules } from "./hand-row.ts";
import { kerbFalls } from "./kerb.tsx";

export { MECH_GLYPH, MECH_NUMBERED, partyOf } from "./foe-signs.ts";

// ---- sizes, in design px ------------------------------------------------------------------------------------------------

/**
 * The lines of a fight's page on a desk, in px of the page they were drawn on (cost.tsx `unitOf`; the owner's sheet,
 * 2026-12-24): the kerb's iron and its stone, where all that stands on the stone has its feet, and her board from above
 * under it, whose top is the hand's; the tail at its right end.
 */
export const LINES = { iron: 500, stone: 554, stands: 640, land: 645, floor: 690, grip: 694, ply: 914, hand: 704 } as const;
/** The tail there, over the page's right edge by `over`. */
export const TAIL = { w: 236, h: 262, top: 674, over: 4 } as const;
/** The stage's foot, as a share of the page's height: the kerb stands before it. */
const STAGE = 660 / 900;
/** Energy at the grip's left end, a pile of cards, how far from the page's middle the piles stand there, and what is between any two of these. */
const GRIP = { wheel: { x: 42, w: 128 }, pile: 82, off: 560, gap: 14 } as const;
/** The least of the grip that is her hand's: the piles stand no nearer to the page's middle than leaves her that. */
export const pilesAt = (wide: number): { readonly draw: number; readonly played: number } => ({
  draw: Math.max(wide / 2 - GRIP.off, GRIP.wheel.x + GRIP.wheel.w + GRIP.gap + GRIP.pile / 2),
  played: Math.min(wide / 2 + GRIP.off, wide + TAIL.over - TAIL.w - GRIP.gap - GRIP.pile / 2 - 16),
});
/** A card's size in the hand, and what stands between two. */
export const SLOT = { w: 120, h: 170, gap: 10 } as const;
/**
 * The most a slot grows to where the row has the room (hand-row.ts): the owner's window, 1728 by 934,
 * stands a hand of seven at it. As tall in every hand: a full one is narrower, and its words need the height. The tops of
 * the cards stand a little over the band, a dear one's (stickers.ts `tallBy`) up to the line.
 */
export const SLOT_MOST = { w: 172, h: 200 } as const;
/** The dearest reaches up to the line and not under it. */
export const HAND_TALLEST = 222;
/**
 * How far along the page's top the place's sign may reach, in px of the page as drawn, with a gap after it: at the Last Park
 * it says what every kind does there, and Velvet stands under its end. How far down it hangs.
 */
const SIGN = { to: 425, last: 551, foot: 76 } as const;
const signTo = (place: FightPlace): number => (place === "last-park" ? SIGN.last : SIGN.to);
/** How high the row over a head is, and how much more with what a debt asks, which stands over it: on a perch in Single File that stood half off the page. */
const ROW = { high: 72, asks: 24 } as const;
/** How far over a head that row stands. */
const OVER_HEAD = 6;
/** Room over the tallest head for the whole of it: with less, `layoutOf` took a foe as high as the stage for one under the signs, and drew the fight a fifth smaller. */
const INTENT_ROOM = ROW.high + OVER_HEAD;
/** The same for a foe who stands under the signs at the page's corner. */
const roomUnder = (W: number, asks: boolean, k: number): number => Math.max(underCorner(W, false), Math.ceil(NEXT_FOOT * k)) + (asks ? ROW.asks : 0) + ROW.high + OVER_HEAD;
/** The foes' part of the stage starts here, as a share of the width; a place with a perch nearer her starts it there. */
const FOES_FROM = 0.44;
/** How far left of a perch the foes' part starts, as a share of the width, where the perch stands left of `FOES_FROM`. */
const PERCH_REACH = 0.08;
const GAP = 12;
/** A foe's column of the stone, in px of the page as drawn: his health and his bar beside it, and LAND under them; and where a crowd stands close. */
export const COLUMN = { w: 248, tight: 168 } as const;
/**
 * The stone is hers up to here and theirs from here on, as a share of the width: the same all through a fight, whoever
 * falls or comes in. On a page too narrow for both, five of them stand beside each other first. Where a place stands one of
 * them nearer her (the Last Park's first perch), his health is where anybody's first is all the same. Regression (a stranger's
 * last fight, 2027-01-01): under him it left her longest lines a strip over her health, and two thirds of the stone lay empty.
 */
const THEIRS = { from: 840 / 1728, narrow: FOES_FROM, under: 1190 } as const;
const theirsFrom = (w: number): number => Math.round(w * (w < THEIRS.under ? THEIRS.narrow : THEIRS.from));
/** What stands between two stones and the last thing on hers, and the first on theirs. */
const JOINT = { hers: 18, theirs: 4 } as const;
/**
 * Where her line lies, in px of the page as drawn (the owner's sheet, 2026-12-24, sections 5 and 12): on her stone past her
 * health, up to the joint; and where that comes nearer than `least`, on the free end of the iron over her health.
 */
const LINE = { from: 352, high: 82, least: 700, lip: { x: 28, y: 504, w: 320, h: 44 } } as const;
export function lineLies(joint: number, u: number): FightLayout["line"] {
  const px = (n: number): number => Math.round(n * u), { lip } = LINE;
  if (joint + JOINT.theirs * u < LINE.least * u) return { x: px(lip.x), y: px(lip.y), w: px(lip.w), h: px(lip.h), on: "lip" };
  return { x: px(LINE.from), y: px(LINES.stands - LINE.high), w: Math.round(joint - JOINT.hers * u) - px(LINE.from), h: px(LINE.high), on: "stone" };
}

// ---- the foes as the story draws them ---------------------------------------------------------------------------------

/** A foe's kind (content/keys.ts `FOES`), a boss by the pack's own role too (the Last Park's Velvet and Her Highness). */
export const kindOfFoe = (enemy: string): string | null => {
  const role = (game.content.enemies as Readonly<Record<string, { readonly role?: string }>>)[enemy]?.role;
  return role === "boss" ? "boss" : ((FOES as Readonly<Record<string, { readonly kind: string }>>)[enemy]?.kind ?? null);
};

/**
 * Scuff's drawn height, as a share of the stage's height, and each figure's in Scuffs: the composed screens' sizes
 * (packet-vigil.md section 4: Scuff 0.279 of the stage, a trooper 0.358, an Unbending Sentry 0.615, a Greedygut 0.586,
 * a daemon 0.526, an Attendant 0.483, the Collector 0.494:
 * Velvet 1.14, Her Highness 1.95, the Pay Wagon 1.92). A party the look has not built (a plain stand-in) stands by its
 * glance in the bible: a nun, an officer or a priest a head over her, a huntsman or a seer taller, the Teeming a heap.
 */
const SCUFF_SHARE = 0.279;
const SCUFF_IN_TROOPERS = 0.78;
const inScuffs = (troopers: number): number => Math.round((troopers / SCUFF_IN_TROOPERS) * 100) / 100;
const PARTY_SCALE: Readonly<Record<PartyId, number>> = {
  conscripts: inScuffs(1.05),
  officers: inScuffs(1.1),
  nuns: inScuffs(1.08),
  priests: inScuffs(1.12),
  knights: inScuffs(1.72),
  keepers: inScuffs(1.7),
  brutes: inScuffs(1.6),
  swarm: inScuffs(0.5),
  debtors: inScuffs(1.05),
  privateers: inScuffs(1.08),
  hunter: inScuffs(1.22),
  troupe: inScuffs(1.3),
  preserved: inScuffs(1.05),
  turncoats: inScuffs(1.7),
  seers: inScuffs(1.6),
  collectors: inScuffs(1.47),
  undercity: inScuffs(1.4),
};
/** A foe who is not as high as his party: as the cast has them (docs/yard/only-skating/cast.md), with what he holds over his head as he stands. */
const FOE_SCALE: Readonly<Record<string, number>> = {
  // With its colonel on it, under whom its signs hang no more, it is as high as a fight has room for.
  pay_wagon: inScuffs(1.75),
  town_clock: inScuffs(2.1),
  giant: inScuffs(2.1),
  lord: inScuffs(1.95),
  prizefighter: inScuffs(1.95),
  brother: inScuffs(1.5),
  // Whichever people he is one of: the one in the Collector's glass case is as large as those at the front.
  brute: inScuffs(1.6),
  velvet: inScuffs(1.2),
  receiver: 2.2,
  skinner: inScuffs(1.15),
  weeper: inScuffs(1.1),
  heel: inScuffs(1.1),
  two_for_one: inScuffs(1),
  two_for_one_half: inScuffs(0.55),
  // Those on beasts are longer than they are high, and the great ones as high as a fight has room for under what stands over their heads.
  hill_bomb: inScuffs(1.55),
  good_boy: inScuffs(1.3),
  seen_it: inScuffs(1.7),
  fine_print: inScuffs(1.6),
  butchers_bill: inScuffs(2.1),
  old_bellyful: inScuffs(1.9),
  too_much: inScuffs(2.05),
  told_you_so: inScuffs(2.1),
  swarm_mother: inScuffs(0.95),
  shrine_walker: inScuffs(2.0),
  marshal: inScuffs(1.22),
  many: inScuffs(1.5),
  handful: inScuffs(0.55),
  bedtime: inScuffs(1.35),
  quiet: inScuffs(1.75),
  inspector: inScuffs(0.72),
  lost: inScuffs(1.15),
  old_no: inScuffs(2.05),
  critic: inScuffs(1.0),
  framer: inScuffs(1.6),
  mummer: inScuffs(1.4),
  cook: inScuffs(2.0),
  provost: inScuffs(1.12),
  knight_captain: inScuffs(1.85),
  crawler: inScuffs(0.5),
  no_spin: inScuffs(1.24),
  no_grind: inScuffs(1.24),
  no_hands: inScuffs(1.24),
  no_flip: inScuffs(1.24),
};

/** How many turns she has ridden on with the Tick there, by what it has drunk of them: its picture is so full. */
const DRINKS = foeLineOf(game, foe("bedtime"))?.habit?.n ?? 1;
const turnsWaited = (statuses: object): number => Math.round(((statuses as Readonly<Record<string, number>>)[FOE_STATUS.upLate] ?? 0) / DRINKS);

/** A foe's height in Scuffs: the look's size for it, else its party's. */
export function scaleOf(enemy: string): number {
  const own = FOE_SCALE[looksLike(enemy)];
  if (own !== undefined) return own;
  const party = partyOf(enemy);
  return party === null ? inScuffs(1) : PARTY_SCALE[party];
}

/** How heavy a figure moves: a boss a boss's, a hard fight's or a big one heavy, a swarm small, the rest medium. */
export function weightOf(enemy: string): Weight {
  const kind = kindOfFoe(enemy);
  if (kind === "boss") return "boss";
  const s = scaleOf(enemy);
  return kind === "hard" || s >= 1.7 ? "heavy" : s < 1 ? "small" : "medium";
}

// ---- the place ------------------------------------------------------------------------------------------------------------

/** The fight whose place this one is fought in, by its case: its own, and at the stop of one of the gods' daemons that of whoever he drove out (engine.tsx). */
export const groundCase = (enc: Pick<EncounterView, "case">): string => (enc.case as { readonly ground?: string }).ground ?? String(enc.case.id);
/** The place a fight stands in (shape.tsx `placeOfFight`), from its case: the case's act, and its id as core keys it. */
export function placeIn(enc: Pick<EncounterView, "case">, act?: number): FightPlace {
  const id = groundCase(enc);
  const def = (game.content.cases as Readonly<Record<string, { readonly act?: number }>>)[id];
  return placeOfFight(def?.act ?? act ?? 1, id);
}

// ---- the layout ---------------------------------------------------------------------------------------------------------

/** A figure's reach either side of its feet, as shares of its height, as it is painted (painted-spans.ts). */
type Reach = { readonly left: number; readonly right: number };
const WIDEST: Reach = { left: 0.5, right: 0.5 };
/**
 * Who keeps more ground in a fight than his picture takes. The places' marks lie where these leave them free: closer
 * together, one of them stands on a mark.
 */
const KEEPS: Readonly<Record<string, Reach>> = { brute: { left: 0.6, right: 0.45 }, brother: { left: 0.6, right: 0.6 },
  // As he and his signs are painted (skin/cutouts): with three of them up the last stood behind his own hands.
  old_no: { left: 0.74, right: 0.35 }, ...Object.fromEntries(["no_spin", "no_grind", "no_hands", "no_flip"].map((k) => [k, { left: 0.2, right: 0.2 }])), };
export function spanOf(art: string): Reach {
  const id = figureId(art) ?? "";
  return KEEPS[id] ?? PAINTED[id] ?? WIDEST;
}
/** How high a foe stands as a share of its drawn height, what is over its head with it: its intent's row stands on that. */
export function crestOf(enemy: string): number {
  // One of the Two Brothers with his end of the plank all the way up.
  if (enemy === "brother") return HIGHEST;
  return (PAINTED[looksLike(enemy)] ?? PAINTED[enemy])?.top ?? 1;
}
/** The ground kept before one who stands apart, as a share of his height: across a gap from the others (The Flyover, whose far man could not be told from the two beside him), or no part of what the place does to them. */
const APART = 0.5;
/** How much of it one of a swarm lies over whoever stands before it by, where there is no more room, as a share of its height: it is long and low, and its head comes to the front of the other's tail. */
const HEAPS = 0.55;
/** The room a foe's drawing takes either side of its feet, in shares of its height, with the ground before one who stands apart. */
export const roomOf = (f: Pick<LaidFoe, "enemy" | "apart" | "many">): Reach => {
  const one = spanOf(look.figureArt(f.enemy)), more = ((f.many ?? 1) - 1) * 0.5 * SIDE_BY_SIDE * DRAWN_SHARE, reach = { left: one.left + more, right: one.right + more }, span = partyOf(f.enemy) === "swarm" ? { ...reach, left: Math.max(reach.right, reach.left - HEAPS) } : reach;
  return f.apart === true ? { ...span, left: span.left + APART } : span;
};
/** What of its room a foe covers as it stands: he may keep more ground than he has (`KEEPS`). */
const coversOf = (f: Pick<LaidFoe, "enemy" | "apart" | "many">): Reach => {
  const room = roomOf(f), has = (f.many ?? 1) > 1 ? room : PAINTED[figureId(look.figureArt(f.enemy)) ?? ""] ?? room;
  return { left: Math.min(room.left, has.left), right: Math.min(room.right, has.right) };
};
/** What a place has standing on a foe it sets apart from the others (mechanics/line/spots2.ts). */
const SET_APART = "across";
/** And on each of those who hold the far end of it (mechanics/line/spots-hard.ts). */
const FAR_END = "right_end";
const has = (e: Pick<EnemyView, "traits"> | undefined, trait: string): boolean => (e?.traits ?? []).some((t) => t.id === trait);
/** Whether clear ground lies before him, the `i`th of the row: across a gap from the others, or first of those at the far end. */
const clearOf = (row: readonly Pick<EnemyView, "traits">[], i: number): boolean => has(row[i], SET_APART) || (i > 0 && has(row[i], FAR_END) !== has(row[i - 1], FAR_END));

/**
 * A fight too small to read draws every figure larger, its tallest up to this share of the box's height (a little over
 * half the figure band `screen.figure-size` reads a fight by); a crowd too wide for its rooms at that size stands closer
 * than its rooms. The stage draws Scuff's picture about 0.92 of her layout height (her canvas's own margin), so at 0.22
 * three crawlers left her the tallest at 20.2% of the screen against the 20.8% the check holds (the integrator, T7 r5).
 */
export const LEAST_TALLEST = 0.23;
/** Half a landing mark: it stands on its foe's plate. */
const LAND_HALF = 26;

/** The least room a foe's plate is given on the row (its plate and a gap), where the floor gives it as much. */
const PLATE_LEAST = 162;

/** A foe that stands on a perch before others where it can: a boss, a hard fight's lead, one of the gods' daemons. */
function perchRank(enemy: string): number {
  const kind = kindOfFoe(enemy);
  return kind === "boss" ? 3 : kind === "hard" ? 2 : kind === "daemon" || kind === "park" ? 1 : 0;
}

/**
 * The rooms' left edges for widths in board order across [from, to], each foe pinned to a perch standing with its feet
 * at the perch's x (`pins`: by foe, its feet's x and its reach left of them), the others shared out between the pins:
 * the spare of each stretch shared between its rooms, half a share at each end; a crowd too wide for its stretch stands
 * closer than its rooms, the first at the stretch's start and the last at its end. Null where a pin leaves a stretch too
 * narrow for its rooms, or stands outside [from, to].
 */
function arrange(widths: readonly number[], from: number, to: number, pins: readonly { readonly i: number; readonly x: number; readonly left: number }[]): number[] | null {
  const lefts: number[] = new Array<number>(widths.length).fill(0);
  let lo = from;
  let first = 0;
  const stretch = (a: number, b: number, hi: number, crowd: boolean): boolean => {
    const ws = widths.slice(a, b);
    const over = hi - lo - ws.reduce((s, w) => s + w, 0);
    if (over < -0.5 && !crowd) return false;
    const n = ws.length;
    const spare = over >= 0 ? over / Math.max(1, n) : over / Math.max(1, n - 1);
    for (let i = 0, x = lo + (over >= 0 ? spare / 2 : 0); i < n; i++) {
      lefts[a + i] = x;
      x += ws[i]! + spare;
    }
    return true;
  };
  for (const p of pins) {
    const left = p.x - p.left;
    if (left < lo - 0.5 || left + widths[p.i]! > to + 0.5) return null;
    if (!stretch(first, p.i, left, false)) return null;
    lefts[p.i] = left;
    lo = left + widths[p.i]!;
    first = p.i + 1;
  }
  if (!stretch(first, widths.length, to, pins.length === 0)) return null;
  return lefts;
}

/**
 * Which foe stands on which perch: of every way to put foes on the set's perches (in board order, left to right), the
 * one that perches the most, then the highest-ranked foes (`perchRank`), then moves them least from where they stand on
 * the floor; a perch takes no foe whose head and intent it would lift past the stage's top. A fight with no foe that fits
 * a perch stands on the floor.
 */
function perched(widths: readonly number[], lefts0: readonly number[], ranks: readonly number[], perches: readonly number[], from: number, to: number, reach: readonly number[], headroom: readonly ((perch: number) => boolean)[]): { readonly pins: readonly { readonly i: number; readonly x: number; readonly left: number; readonly perch: number }[]; readonly lefts: number[] } {
  type Pin = { readonly i: number; readonly x: number; readonly left: number; readonly perch: number };
  let best: { readonly pins: readonly Pin[]; readonly lefts: number[]; readonly score: readonly number[] } = { pins: [], lefts: [...lefts0], score: [0, 0, 0] };
  const better = (a: readonly number[], b: readonly number[]): boolean => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! > b[i]!;
    return false;
  };
  // A perch never narrows a foe's part of the plates' row below the least the floor leaves it, or `PLATE_LEAST`.
  const narrowest = (lefts: readonly number[]): number => {
    const feet = lefts.map((l, i) => l + reach[i]!);
    return Math.min(...feet.map((x, i) => (i === feet.length - 1 ? to : (x + feet[i + 1]!) / 2) - (i === 0 ? from : (feet[i - 1]! + x) / 2)));
  };
  const room0 = Math.min(PLATE_LEAST, narrowest(lefts0));
  const walk = (p: number, from_i: number, pins: readonly Pin[]): void => {
    if (p === perches.length) {
      if (pins.length === 0) return;
      const lefts = arrange(widths, from, to, pins);
      if (lefts === null || narrowest(lefts) < room0 - 0.5) return;
      const score = [pins.length, pins.reduce((s, x) => s + ranks[x.i]!, 0), -pins.reduce((s, x) => s + Math.abs(x.x - lefts0[x.i]! - reach[x.i]!), 0)];
      if (better(score, best.score)) best = { pins, lefts, score };
      return;
    }
    walk(p + 1, from_i, pins);
    for (let i = from_i; i < widths.length; i++) if (headroom[i]!(p)) walk(p + 1, i + 1, [...pins, { i, x: perches[p]!, left: reach[i]!, perch: p }]);
  };
  walk(0, 0, []);
  return { pins: best.pins, lefts: best.lefts };
}

/** The places nearest `xs`, in their order, that stand at least `d` from each other, inside [least, most] where it holds them. Pure. */
export function apart(xs: readonly number[], d: number, most = Infinity, least = -Infinity): readonly number[] {
  // Neighbours too close stand about their middle, as one run; a run that then meets the next takes it in.
  const runs: { at: number; n: number }[] = [];
  xs.forEach((x, i) => {
    let run = { at: x - i * d, n: 1 };
    for (let last = runs.at(-1); last !== undefined && last.at > run.at; last = runs.at(-1)) {
      runs.pop();
      run = { at: (last.at * last.n + run.at * run.n) / (last.n + run.n), n: last.n + run.n };
    }
    runs.push(run);
  });
  const end = most - (xs.length - 1) * d;
  return runs.flatMap((r) => Array.from({ length: r.n }, () => Math.max(least, Math.min(r.at, end)))).map((at, i) => at + i * d);
}

/** How far foes step after their healths, and, where more than four stand, how much of the narrower's room may come before the other by it. */
const FOLLOWS = 0.7, BEFORE = 0.4;
/**
 * What the last of them keeps before the page's edge, px, so that what he carries is on the page as he sways. Regression (2026-12-24, two owed for in the
 * first fight): the end of the last one's crook was cut in half.
 */
const EDGE = 20;
/** What two foes side by side keep between them, px, so that no whole pixel their feet and heights are rounded to puts one over the other. */
const ROUNDED = 2;
/**
 * Where foes standing at `row` stand once they have stepped towards `mids`, all by one share of their way: none comes
 * before another by it, or in a crowd by more than `BEFORE` of the narrower's room (`wide`), by what each covers `left`
 * and `right` of his feet, and none leaves a page `w` wide. Pure.
 */
function stepped(row: readonly number[], mids: readonly number[], left: readonly number[], right: readonly number[], wide: readonly number[], w: number): number[] {
  let share: number = FOLLOWS;
  /** No more of the way than takes `now` by `by` down to `least`. */
  const no = (now: number, by: number, least: number): void => {
    if (by > 0) share = Math.min(share, Math.max(0, (now - least) / by));
  };
  row.forEach((x, i) => {
    no(w - x - right[i]!, mids[i]! - x, 0);
    if (i === 0) return;
    const before = i - 1, gap = x - row[before]!, narrower = Math.min(wide[i]!, wide[before]!);
    no(gap, gap - (mids[i]! - mids[before]!), right[before]! + left[i]! + (row.length > 4 ? -BEFORE * narrower : ROUNDED));
  });
  return row.map((x, i) => x + (mids[i]! - x) * share);
}

/** The window a fight's perches are chosen at (`pinsOf`): the desk's design size the composed screens are read at. */
const PERCH_AT = { w: 1440, h: 900 } as const;

/**
 * A fight's geometry at a window size: the stage, its contacts and plates' row, the one share every figure is drawn at,
 * each foe's room and reach, and the rooms shared out on the floor (`lefts0`). Pure.
 */
function rooms(size: { readonly w: number; readonly h: number }, foes: readonly Pick<LaidFoe, "enemy" | "apart" | "asks">[], place: FightPlace, perchOf: readonly (number | null)[] = [], /** Whoever stands under the signs at the page's corner. */ low: readonly boolean[] = []) {
  const set: SetLevels = SET[place];
  const { w: W, h: H } = size;
  const u = unitOf({ form: "desk", size }), at = (y: number): number => Math.round(y * u);
  const bandTop = at(LINES.floor);
  const stage: Rect = { x: 0, y: 0, w: W, h: Math.round(H * STAGE) };
  const on = (s: Share): Point => ({ x: stage.x + s.x * stage.w, y: stage.y + s.y * stage.h });
  // The kerb lies over the stage's foot; the contacts are the set's.
  const kerb = { y: at(LINES.iron), iron: at(LINES.stone) - at(LINES.iron), stone: bandTop - at(LINES.stone) };
  const heroAt = on(set.hero);
  const floorY = stage.y + set.floor * stage.h;
  const perchesX = set.perches.map((p) => on(p).x);
  /** How high the feet of the foe `i` are on a perch: one who hangs in the air has a height of her own over some. */
  const perchY = (p: number, i: number): number => on({ ...set.perches[p]!, y: (hangsInAir(foes[i]!.enemy) ? set.perches[p]!.air : undefined) ?? set.perches[p]!.y }).y;
  const unit = SCUFF_SHARE * stage.h;
  const from = Math.round(W * Math.min(FOES_FROM, ...set.perches.map((p) => p.x - PERCH_REACH)));
  const to = W - marginOf(W, false);
  const part = to - from;
  // Each foe's drawn height at its party's size, and its drawing's reach either side of its feet (spans by its height).
  const drawnWanted = foes.map((f) => unit * scaleOf(f.enemy));
  const spans = foes.map(roomOf);
  const crests = foes.map((f) => crestOf(f.enemy));
  // One share for every figure: the rooms fit across the part, each head and its intent under the stage's top as it stands
  // on the floor or on the perch it is given (`perchOf`), and the tallest over the least a fight reads at.
  const wide = drawnWanted.reduce((s, d, i) => s + (d / DRAWN_SHARE) * (spans[i]!.left + spans[i]!.right), 0);
  const fitsW = wide === 0 ? 1 : (part - GAP * foes.length) / wide;
  // The share at which every perched foe's room stands about its perch and the foes between fit beside it (`arrange`):
  // each room's width and reach grow with the share, so each stretch between two perches, or a perch and an end, bounds it.
  const fitsPerched = (): number => {
    const at1 = drawnWanted.map((d, i) => ({ w: (d / DRAWN_SHARE) * (spans[i]!.left + spans[i]!.right), reach: (d / DRAWN_SHARE) * spans[i]!.left }));
    const pinned = perchOf.flatMap((p, i) => (p === null || p === undefined ? [] : [{ i, x: on(set.perches[p]!).x }]));
    const between = (a: number, b: number): number => at1.slice(a, b).reduce((s, r) => s + r.w, 0);
    let bound = Infinity;
    let edge = from;
    let edgeGrows = 0;
    let first = 0;
    for (const p of pinned) {
      const grows = at1[p.i]!.reach + edgeGrows + between(first, p.i);
      if (grows > 0) bound = Math.min(bound, (p.x - edge) / grows);
      edge = p.x;
      edgeGrows = at1[p.i]!.w - at1[p.i]!.reach;
      first = p.i + 1;
    }
    const after = edgeGrows + between(first, foes.length);
    if (pinned.length > 0 && after > 0) bound = Math.min(bound, (to - edge) / after);
    return bound;
  };
  const standsAt = (i: number): number => {
    const p = perchOf[i];
    return p === undefined || p === null ? floorY : perchY(p, i);
  };
  const roomOver = (i: number): number => (low[i] === true ? roomUnder(W, foes[i]!.asks === true, u) : INTENT_ROOM + (foes[i]!.asks === true ? ROW.asks : 0));
  const fitsH = Math.min(...drawnWanted.map((d, i) => (standsAt(i) - stage.y - roomOver(i)) / (d * crests[i]!)), (heroAt.y - stage.y - GAP) / unit);
  const tallest = Math.max(unit, ...drawnWanted) / DRAWN_SHARE;
  const least = (LEAST_TALLEST * H) / tallest;
  const k = Math.min(fitsH, fitsPerched(), Math.max(least, Math.min(1, fitsW)));
  const drawn = drawnWanted.map((d) => d * k);
  const heights = drawn.map((d) => d / DRAWN_SHARE);
  const widths = heights.map((h, i) => h * (spans[i]!.left + spans[i]!.right));
  const reach = heights.map((h, i) => h * spans[i]!.left);
  const lefts0 = arrange(widths, from, to, []) ?? widths.map(() => from);
  // On a perch he is drawn as much smaller as his row needs: it is enough that it nearly fits.
  const headroom = drawn.map((d, i) => (p: number) => perchY(p, i) - d * crests[i]! >= stage.y + ROW.high);
  return { u, stage, bandTop, kerb, heroAt, floorY, perchesX, perchY, unit, k, least, drawn, heights, widths, reach, lefts0, from, to, headroom };
}

/**
 * Which foe stands on which perch, the fight's own at every window size: chosen at `PERCH_AT` among the foes a perch is
 * for (a boss, a hard fight's lead, one of the gods': `perchRank` above 0), the plain foes on the floor. Pure.
 */
function pinsOf(foes: readonly Pick<LaidFoe, "enemy" | "apart">[], place: FightPlace): readonly { readonly i: number; readonly perch: number }[] {
  const g = rooms(PERCH_AT, foes, place);
  const ranks = foes.map((f) => perchRank(f.enemy));
  const headroom = g.headroom.map((ok, i) => (p: number) => ranks[i]! > 0 && ok(p));
  const pins = perched(g.widths, g.lefts0, ranks, g.perchesX, g.from, g.to, g.reach, headroom).pins.map((p) => ({ i: p.i, perch: p.perch }));
  // A perch that would draw every figure under the least a fight is drawn at, there, stands no one.
  const at = rooms(PERCH_AT, foes, place, foes.map((_, i) => pins.find((p) => p.i === i)?.perch ?? null));
  return at.k >= at.least - 1e-9 ? pins : [];
}

/**
 * The fight's layout for a box, the foes standing now in board order and the place it stands in (shape.tsx
 * `FightLayout`, `LayoutOf`). Pure.
 *
 * Scuff stands on her set's rail and each foe on the floor or a perch (`SET`), each at its size of the composed screens
 * (`SCUFF_SHARE`, `scaleOf`): its feet the contact lowered by `FEET_DROP` of its drawn height and its height the drawn
 * height over `DRAWN_SHARE`, as the shell centres a figure over the point it is given. Each foe stands in a room as wide
 * as it is painted at its height (painted-spans.ts) and a gap, the rooms side by side across the foes' part, a perched
 * foe's room about the perch. A fight whose drawings are wider than the part, or taller than the stage leaves over the
 * contacts, draws every figure smaller by one share, Scuff too, so each still stands at its party's size of her: two
 * Greedyguts ran past the window's edge at 1440 by 900, and one of them stood over the Pay Wagon's wheel (the T7
 * verifier's finding 1, 2026-12-15).
 */
export const layoutOf: LayoutOf = (box, foes, place = "holy-ground", kept = 0) => {
  const { x, foot } = cornerSizes(box.size.w, false);
  // Whoever's head is under the signs at the corner and who is next in beside them, or under the place's own.
  const under = (f: FightLayout["foes"][number]): number => (f.intent.x + INTENT_HALF > x - kept ? Math.max(foot, kept > 0 ? NEXT_FOOT * unitOf(box) : 0) : f.intent.x < (signTo(place) + OVER_HEAD) * unitOf(box) ? SIGN.foot * unitOf(box) : 0);
  const bare = new Set(foes.filter((f) => bareHead(f.enemy)).map((f) => f.uid));
  // Asked of everybody as he stands with his head all the way up, so that nobody is drawn at another size for ducking it or coming up on the end of a plank.
  const up = foes.map(({ head: _, ...f }) => f);
  let low: ReadonlySet<number> = new Set();
  clearOfSigns(up, (now) => deskLaid(box, up, place, (low = new Set(now))), (f) => !bare.has(f.uid) && f.intent.y - ROW.high + 2 - (f.asks === true ? ROW.asks : 0) < under(f));
  return deskLaid(box, foes, place, low);
};
/** What the place's sign takes of the stage. */
export const placeSignRect = (place: FightPlace, u: number): Rect => ({ x: 0, y: 0, w: signTo(place) * u, h: SIGN.foot * u });
/** How far to the left what stands over a foe may reach: up to the place's sign, where it stands as high. */
export const overFrom = (l: FightLayout, f: FightLayout["foes"][number], place: FightPlace): number => (f.intent.y - ROW.high * l.u < SIGN.foot * l.u ? signTo(place) * l.u : 0);

/**
 * How far to the right, for a row whose top is at `top`: up to the signs at the page's corner, where it stands as high as they
 * do. Regression (2026-12-24, somebody's whole evening): `overFrom` had no other side, and five signs over Her Highness's head
 * ran on under the deck's picture.
 */
export const overTo = (top: number, box: DesignBox): number => { const { x, foot } = cornerSizes(box.size.w, false); return top < foot ? x - GAP : box.size.w - GAP; };

/**
 * A layout whose foes keep their intents out from under the signs at the page's corner: laid again with whoever stands
 * `under` them asked lower, until nobody new is.
 */
export function clearOfSigns(foes: readonly LaidFoe[], lay: (low: ReadonlySet<number>) => FightLayout, under: (f: FightLayout["foes"][number]) => boolean): FightLayout {
  const low = new Set<number>();
  for (;;) {
    const l = lay(low), more = l.foes.filter((f) => !low.has(f.uid) && under(f));
    if (more.length === 0 || low.size === foes.length) return l;
    for (const f of more) low.add(f.uid);
  }
}

function deskLaid(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, low: ReadonlySet<number>): FightLayout {
  const { w: W, h: H } = box.size;
  // Which foe stands on which perch is the fight's, chosen once at the reference size (`PERCH_AT`), so a foe never
  // moves from the floor to a perch as the window is resized (B5.13-resize: the resize sweep caught the cold open's
  // troopers jumping 100 px at 1254 by 725; the integrator, T7 r5); every figure is drawn small enough for a perched
  // foe's head to stand under the stage's top. Where the choice's rooms do not fit across, all stand on the floor.
  const chosen = pinsOf(foes, place);
  const g = rooms(box.size, foes, place, foes.map((_, i) => chosen.find((c) => c.i === i)?.perch ?? null), foes.map((f) => low.has(f.uid)));
  const { u, stage, bandTop, kerb, heroAt, floorY, perchY, unit, k, drawn, heights, widths, reach, lefts0, from, to } = g;
  const heroX = Math.round(heroAt.x);
  const pins = chosen.map((c) => ({ ...c, x: g.perchesX[c.perch]!, left: reach[c.i]! }));
  const arranged = pins.length === 0 ? null : arrange(widths, from, to, pins);
  const placed = arranged === null ? { pins: [] as typeof pins, lefts: lefts0 } : { pins, lefts: arranged };
  const { lefts } = placed;
  const rowX = lefts.map((l, i) => l + reach[i]!);
  const contactY = foes.map((_, i) => {
    const p = placed.pins.find((x) => x.i === i);
    return p === undefined ? floorY : perchY(p.perch, i);
  });
  // A foe's health stands on the stone under its feet, inside its own part between its neighbours'. Where a crowd's feet
  // stand closer than that needs, or before their half of the stone, the parts stand apart as little as holds it, and each
  // foe on the floor steps after his own (`stepped`).
  const theirs = theirsFrom(W), least = Math.min(COLUMN.tight * u, (to - theirs) / Math.max(1, foes.length));
  const mids = apart(rowX, least, to - least / 2, theirs + least / 2);
  const covers = foes.map(coversOf);
  const feetX = stepped(rowX, rowX.map((x, i) => (placed.pins.some((p) => p.i === i) ? x : mids[i]!)), heights.map((h, i) => h * covers[i]!.left), heights.map((h, i) => h * covers[i]!.right), widths, W).map((x, i) => (placed.pins.some((p) => p.i === i) ? x : Math.min(x, W - EDGE - heights[i]! * covers[i]!.right)));
  const bounds = mids.map((x, i) => ({ lo: i === 0 ? theirs : (mids[i - 1]! + x) / 2, hi: i === mids.length - 1 ? to : (x + mids[i + 1]!) / 2 }));
  const stoneY = kerb.y + kerb.iron;
  const heroDrawn = unit * k, stands = Math.round(LINES.stands * u);
  // As wide each as it was drawn, about his own middle; closer than that all of them are narrow, so that they read alike.
  const roomy = bounds.every(({ lo, hi }) => hi - lo >= COLUMN.w * u - 1);
  const columns = bounds.map(({ lo, hi }, i): Rect => {
    const w = Math.floor(Math.min((roomy ? COLUMN.w : COLUMN.tight) * u, hi - lo) - 1), x = feetX[i]!;
    return { x: Math.round(Math.min(Math.max(x - w / 2, lo), hi - w)), y: stoneY, w, h: stands - stoneY };
  });
  // Her stone and theirs meet at the first of them, and each two of theirs half way between.
  const joints = columns.map((c, i) => (i === 0 ? Math.min(theirs, c.x - JOINT.theirs * u) : (columns[i - 1]!.x + columns[i - 1]!.w + c.x) / 2));
  const line = lineLies(joints[0] ?? theirs, u);
  const piles = pilesAt(W / u), handFrom = Math.round((piles.draw + GRIP.pile / 2) * u), handTo = Math.round((piles.played - GRIP.pile / 2) * u);
  return {
    u,
    stage,
    bandTop,
    kerb: { ...kerb, joints },
    hero: { feet: { x: heroX, y: Math.round(heroAt.y + FEET_DROP * heroDrawn) }, height: Math.round(heroDrawn / DRAWN_SHARE), plate: { x: 0, y: stoneY, w: line.on === "stone" ? line.x : Math.round(joints[0] ?? theirs), h: kerb.stone } },
    foes: foes.map((f, i) => {
      const x = Math.round(feetX[i]!);
      const height = Math.round(heights[i]!);
      const contact = contactY[i]!;
      const plate = columns[i]!;
      const land = Math.min(Math.max(x, plate.x + LAND_HALF), plate.x + plate.w - LAND_HALF);
      const head = contact - drawn[i]! * crestOf(f.enemy) * (f.head ?? 1);
      return {
        uid: f.uid,
        feet: { x, y: Math.round(contact + FEET_DROP * drawn[i]!) },
        height,
        plate,
        intent: { x, y: clearOfNext(Math.round(Math.max(stage.y + (low.has(f.uid) ? roomUnder(W, f.asks === true, u) : INTENT_ROOM) - OVER_HEAD, head - OVER_HEAD)), f.asks === true, u) },
        land: { x: land, y: Math.round(Math.min(contact, kerb.y) - LAND_HALF) },
        ...(f.asks === true ? { asks: true as const } : {}),
        ...(bareHead(f.enemy) ? { holds: true as const } : {}),
      };
    }),
    line,
    hand: { x: handFrom, w: handTo - handFrom, y: Math.round(LINES.hand * u), h: H - Math.round(LINES.hand * u) },
    counters: { x: 0, y: bandTop, w: handFrom, h: H - bandTop },
    endColumn: { x: handTo, y: bandTop, w: W - handTo, h: H - bandTop },
  } satisfies FightLayout;
}

/** Half a foe's row of three signs, the most he shows of what he will do. */
const INTENT_HALF = 90;
/**
 * Where a line said over the stage stands (fight.tsx `SaidOver`): the top of the stage over Scuff, from the window's
 * edge to where the first foe's intent and plate stand, so it covers no intent, plate, card or control, and Scuff, the
 * shortest of the cast, stands under it.
 */
export function saidRect(l: Pick<FightLayout, "stage" | "foes">, box: DesignBox): Rect {
  const to = Math.round(Math.min(box.size.w * FOES_FROM, ...l.foes.map((f) => Math.min(f.plate.x, f.feet.x - INTENT_HALF)))) - GAP, x = marginOf(box.size.w, false);
  return { x, y: l.stage.y + GAP, w: Math.max(0, to - x), h: Math.round(l.stage.h * 0.3) };
}

/**
 * Where the Styles in play stand (the shell's ui/InPlay.tsx): on a desk where a line is said over the stage, under the foot
 * of the place's sign (`under`, spot-sign.tsx). `high`: on a phone the room over them is free, and something of the place's
 * own stands where they would (Suet's pot). `chalked`: the numbers written on the place, and whatever else it lies on none of.
 * Regression (2026-12-24): on a phone the row's place was on one of them in five fights. `rows`: how many a phone's Styles
 * ask for (`stylesRows`), and what they lie in is as high as those it has room for.
 */
export function inPlayRect(l: Pick<FightLayout, "stage" | "foes" | "hero" | "kerb">, box: DesignBox, high = false, under = 0, chalked: readonly Rect[] = [], rows = 1): Rect {
  // On a phone between what else comes there: what is said, the next one in and Skate with her over them, the crowd's sign and her board's under them.
  if (box.form === "phone") {
    const r = besideHer(l, box), y = high ? r.y : r.y + PHONE.tap + 2, h = stylesHigh(rows);
    const lies = [y, ...chalked.flatMap((c) => [c.y - 2 - h, c.y + c.h + 2]), l.kerb.y - 2 - h].filter((top) => top >= r.y && top + h <= l.kerb.y).map((top): Rect => ({ x: r.x, y: Math.round(top), w: Math.min(r.w, clearOfChalk(chalked, r.x, top, top + h) - r.x), h }));
    const clear = lies.find((x) => x.w >= 0.8 * r.w);
    return clear ?? (rows > 1 ? inPlayRect(l, box, high, under, chalked, rows - 1) : lies.reduce((a, b) => (b.w > a.w ? b : a), { ...r, y, w: 0, h }));
  }
  const said = saidRect(l, box);
  return { ...said, y: Math.max(said.y, under + GAP), h: IN_PLAY_H };
}
export const IN_PLAY_H = 30;
/** How wide a Style comes out: what is round its name, and a letter of it at most; and what is between two (ui/InPlay.tsx). */
const STYLE = { desk: { round: 48, letter: 8.1 }, phone: { round: 38, letter: 5.2 }, gap: 6 } as const;
/** In how many rows `w` wide the Styles in play lie. */
export function stylesRows(w: number, faces: readonly CardFace[], form: "desk" | "phone"): number {
  const { round, letter } = STYLE[form];
  let rows = 0, left = 0;
  for (const { face, uids } of plaquesOf(faces)) {
    const wide = round + letter * (titleOf(face).length + (uids.length > 1 ? 3 : 0));
    if (rows === 0 || wide > left) [rows, left] = [rows + 1, w];
    left -= wide + STYLE.gap;
  }
  return rows;
}
/** How high so many rows are. */
const stylesHigh = (rows: number): number => rows * (IN_PLAY_H + STYLE.gap) - STYLE.gap;
/**
 * How far down a desk's Styles in play reach, in as many rows as `r` has room for: what stands under them begins there.
 * Regression (2026-12-24, somebody's whole evening): a second row was reckoned nowhere, and her parts' names came up behind it.
 */
export function stylesFoot(r: Rect, faces: readonly CardFace[]): number {
  const rows = stylesRows(r.w, faces, "desk");
  return rows === 0 ? 0 : r.y + stylesHigh(rows);
}
/** Where a line is said: in the place (`r`) of the Styles in play, or under them where they reach down to `foot`. */
export const saidUnder = (r: Rect, foot: number, h: number): Rect => ({ ...r, y: Math.max(r.y, foot === 0 ? 0 : foot + GAP), h });

/** How the desk's hand lies in the layout's `hand` (hand-row.ts); one looked at stands from under the landing signs to the page's end (`HAND_HEAD`). */
export const HAND_ROW: HandRules = { most: SLOT_MOST.w, whole: 106, sight: 40, gap: 14, lap: 24, grows: 1.15, large: 198 };
/** A px of the page as drawn, on the page 900 high its cards were laid out on. */
const SEEN = 900 / 934;
/** How high LAND hangs from its line, its price with it (land.tsx). */
const LAND_HIGH = 50;
/** Where a card looked at has its head, in px of the row from its top: right under LAND's foot. As large as `HAND_ROW` has it, it ends at the page's end. */
export const HAND_HEAD = (LINES.land + LAND_HIGH - LINES.hand) * SEEN;
/** How large her hand is drawn on a page `u` px of the drawn one: as it is laid out, on a page 900 high. */
export const handScale = (l: Pick<FightLayout, "u">): number => l.u / SEEN;
/** The same in a fight's layout, about the page's middle, and how wide its row is, both in px of a card as it is laid out. */
export const handRules = (l: Pick<FightLayout, "hand" | "stage" | "u">): HandRules => ({ ...HAND_ROW, middle: (l.stage.w / 2 - l.hand.x) / handScale(l) });
export const handRoom = (l: Pick<FightLayout, "hand" | "u">): number => l.hand.w / handScale(l);

// ---- what the fight shows now -------------------------------------------------------------------------------------------

/** The encounter a page draws: the observation's, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The foes standing as the replay has folded them: none before the fight's start folds in (the recipe's step 6). */
/** The boss who stands dark in his place until he is lit (boss-comes.ts): his fight's first picture has him, before he has been told of. */
function inTheDark(m: { readonly obs: Observation | null; readonly view: View | null }, enc: EncounterView): readonly EnemyView[] {
  const v = m.view?.encounter ?? null;
  return enc.turn !== 1 || (v?.turn ?? 0) !== 0 || encounterOf(m.obs) === null ? [] : enc.enemies.filter((e) => litBy(e.enemy as string) !== null && !(v?.enemies ?? []).some((x) => x.uid === e.uid));
}

export function standing(enc: EncounterView, v: View | null): readonly EnemyView[] {
  const shown = v?.encounter ?? null;
  return enc.enemies.filter((e) => shown !== null && shown.enemies.some((x) => x.uid === e.uid));
}

/**
 * The foes a fight's page lays out: every foe of the page's observation, then each foe of the newest one that has come
 * in as the replay folded it (one of the gods', a called Trooper), from its arrival on. T7 r2 (looker-screen
 * 3): laid out over the page's observation alone, he was drawn only as the replay ended, every figure shrinking
 * in one frame and him standing on the third Trooper; from his arrival he walks into a place the others make for him.
 * That place is his in the row: the Pay Wagon's men came in behind it and changed over with it as the turn ended.
 * Once nobody of the page stands any more, the ground is whoever's comes next, all of them: beside the three she had felled
 * at once, the four who step in on The Road crowded into the last of it, tails off the page, and spread out as the replay ended.
 */
export function laidFoes(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): EncounterView | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const shown = m.view?.encounter?.enemies ?? [];
  const come = (newest?.enemies ?? []).filter((e) => !page.enemies.some((x) => x.uid === e.uid) && shown.some((x) => x.uid === e.uid));
  if (come.length === 0) return page;
  if (!page.enemies.some((e) => shown.some((x) => x.uid === e.uid))) return { ...page, enemies: newest!.enemies };
  // Each in his own place of the row: a man called to stand before his caller, or the end of it. Where one fell for good just there he takes
  // that one's place, and nobody is moved up for a dead man: whoever brought the Cook his next pot stood on the hand with his cleaver till the turn was over.
  const enemies = [...page.enemies];
  for (const e of [...come].reverse()) {
    const after = shown.slice(shown.findIndex((x) => x.uid === e.uid) + 1);
    const found = enemies.findIndex((x) => after.some((y) => y.uid === x.uid)), at = found < 0 ? enemies.length : found, beside = enemies[at - 1];
    const fell = beside !== undefined && [shown, newest!.enemies].every((all) => !all.some((x) => x.uid === beside.uid));
    enemies.splice(fell ? at - 1 : at, fell ? 1 : 0, e);
  }
  return { ...page, enemies };
}

/** The figure a foe is drawn as: his kind's, and of the Two Brothers the right one is another man. */
const drawnAs = (e: EnemyView): string => (e.cast === "The Right Brother" ? "brother_right" : (e.enemy as string));

/** The foes of a page as a layout stands them, each with how many chips its plate starts from (its statuses, and what a boss's own rule puts there), and whether it is he who asks a debt back. */
function foesLaid(enc: EncounterView): readonly LaidFoe[] {
  const mech = enc.mech as Partial<FightMech> | undefined, rules = mech?.line?.management, owed = mech?.debt?.owed ?? [];
  // Whoever stands as his place has him stand (the Prizefighter, one of the Two Brothers by his end of the plank) holds his head by the same share.
  const stands = mech?.line?.spot.trick?.things ?? {}, head = (e: EnemyView): number => ((up) => (up === null ? headAt(e.enemy as string, stands) : headOn(up)))(upOf(e, enc.enemies));
  const ruled = (uid: number): number => (rules === undefined ? 0 : [rules.seen, rules.fat, rules.getsUp].filter((of) => of.some((x) => x.uid === uid)).length);
  return enc.enemies.map((e, i) => ({ uid: e.uid as number, enemy: e.enemy as string, ...((n) => (n > 1 ? { many: n } : {}))(manyOf(e, enc)), chips: statusChips(e.statuses).length + ruled(e.uid as number), ...(clearOf(enc.enemies, i) ? { apart: true as const } : {}), ...(owed.some((d) => d.stands === (e.uid as number)) ? { asks: true as const } : {}), ...(head(e) < 1 ? { head: head(e) } : {}), ...(drawnAs(e) === (e.enemy as string) ? {} : { drawn: drawnAs(e) }) }));
}

/** How many of a foe stood there as he came, where several are one foe with one bar (mechanics/debt/daemons.ts `ONE_BAR`): he keeps the room of all of them, whoever has been sent home since. */
function manyOf(e: Pick<EnemyView, "uid" | "enemy">, enc: EncounterView): number {
  const key = String(e.enemy), his = (enc.mech as Partial<FightMech> | undefined)?.debt?.daemons.some((d) => d.uid === (e.uid as number)) === true;
  return his && ONE_BAR.has(key) ? manyAt(debtTuning(game), key, game.content.cases[enc.case.id]!.act) : 1;
}

/**
 * The fight's layout with a place for every foe of the page's observation, standing yet or not: a foe keeps its place
 * while the next walks in. Laid out over the presented foes alone, the first foe of a fight stood where one foe stands
 * and jumped aside when the second came in, a pop at motion off (the integrator, 2026-12-14; gfx/input/start.spec.ts).
 * It stands on its place's set (`placeIn`), and on a phone box by the phone's layout (T7 r5).
 */
export function layoutFor(box: DesignBox, enc: EncounterView): FightLayout {
  const laid = laidIn(enc), { foes, here } = laid, l = layoutLaid(box, laid);
  return foes === here ? l : { ...l, foes: l.foes.filter((f) => here.some((e) => e.uid === f.uid)) };
}
/** Who a fight's layout is made of, on a box of either form: its place and everyone who has a place in it, `here` those of them who are still in the fight. */
export function laidIn(enc: EncounterView): LaidIn & { readonly here: readonly LaidFoe[] } {
  const place = placeIn(enc), here = foesLaid(enc), more = calls(enc);
  if (!(place in SPOTS && spotOf(place as SpotId).keeps === true)) return { place, foes: here, more, here };
  // Where each man keeps his place, the room is laid out as it stood when they came in, and the ones who are gone leave a gap.
  const came = game.content.cases[enc.case.id]!.enemies.map((e, i) => here.find((h) => h.uid === i + 1) ?? { uid: i + 1, enemy: e.enemy as string });
  return { place, foes: [...came, ...here.filter((e) => e.uid > came.length)], more, here };
}
/** What a fight's layout is made of. `more`: others come in later, so the room that shows who is next is kept free all through. */
export type LaidIn = { readonly place: FightPlace; readonly foes: readonly LaidFoe[]; readonly more: boolean };
/** The layout made of it. The run's last page is laid by the same (stood.ts), or whoever stands there is another size than he was a picture ago. */
export const layoutLaid = (box: DesignBox, { place, foes, more }: LaidIn): FightLayout => layoutAt(box, foes, place, more ? nextKept(box) : 0);
const layoutAt: LayoutOf = (box, ...at) => (box.form === "phone" ? phoneLayoutOf : layoutOf)(box, ...at);

/** The picture of her trick that foe `uid` has in his frame now, the one its card has in her hand, by its address: as the step replayed has it by now (slice.tsx `framedAt`), else as the page's observation says. */
function framedBy(m: Parameters<SceneOf>[0], uid: number): string | null {
  const o = pageObs(m), now = m.framed?.[uid], card = now === undefined ? mechOf(o)?.line.cards.findLast((c) => c.framed === uid)?.uid : now;
  const def = card == null ? undefined : o?.run.deck.find((c) => (c.uid as number) === card)?.card, key = def === undefined ? null : look.cardArt(def as string);
  return key === null ? null : art.picture(key);
}

/** Whether more of them wait to come in, all through a fight where some did: nobody is laid out anew as the last ones do. */
const calls = (enc: EncounterView): boolean => {
  const { waves, hardWaves } = game.content.cases[enc.case.id]!;
  return waves.length + (hardWaves?.length ?? 0) > 0;
};

/** A standing foe's place in a layout. */
export const placeOf = (l: FightLayout, uid: number): FightLayout["foes"][number] => {
  const f = l.foes.find((x) => x.uid === uid);
  if (f === undefined) throw new Error(`the layout has no place for foe ${uid}`);
  return f;
};

/** How high over his feet the words over a foe that fell stand, as a share of his height. */
const WORDS_UP = 0.6;
/** Where the middle of those words stands; he keeps his place, standing or not, until others have the ground (`laidFoes`): null from then on. `over`: on a phone, how high over his plate the words' own foot has to stay, for his signs stand there. */
export const overFallen = (l: FightLayout, fallen: Fallen | null, over?: { readonly signs: number; readonly size: number }): { readonly x: number; readonly y: number } | null => {
  const f = l.foes.find((x) => x.uid === fallen?.uid);
  if (f === undefined) return null;
  const y = f.feet.y - WORDS_UP * f.height;
  return { x: f.feet.x, y: over === undefined ? y : Math.min(y, f.plate.y - over.signs - over.size) };
};

/** As the last blow lands the picture stands so long at least, ms of the stage's own time, then goes along with her and comes down so far `under` the kerb's edge, where that comes to stand (last.tsx). */
export const TRAVELS = { after: 120, under: 4 } as const;
/** How far down the picture's lower edge is once the kerb has come down by `falls`, from the stage's top. */
const footOf = (l: FightLayout, falls: number): number => l.kerb.y + falls + TRAVELS.under - l.stage.y;
/** How far a perch reaches to either side of its middle, a share of the stage's height: what the sets build there. */
const PERCH_HALF = 0.2;
/** Whoever has just stepped in is still on his way: so far behind his place, a share of his height, or as far as the page has room for him, and so much of the light on him (`StageFigure.value`). */
const ON_HIS_WAY = { back: 0.2, value: 0.45 } as const;
/**
 * Whether he has just stepped in, at the moment the replay has come to: from when he comes in until her next turn begins.
 * The page's own observation knows it of all who stood there as she pressed, and the newest of all others and from that turn on;
 * but where that one is a turn ahead, whoever came in on the way there sat the rest of the turn out.
 */
function onHisWay(e: Pick<EnemyView, "uid">, m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): boolean {
  const newest = encounterOf(m.obs), page = encounterOf(m.shown ?? m.obs), turn = m.view?.encounter?.turn ?? 0;
  const at = (enc: EncounterView | null) => enc?.enemies.find((x) => x.uid === e.uid), his = at(page);
  if (page !== null && turn <= page.turn && his !== undefined) return his.justIn;
  return newest !== null && turn > 0 && turn < newest.turn ? his === undefined : at(newest)?.justIn === true;
}
/** The layout with every foe where the stage has him: one on his way in stands back from his place, but never past the picture's edge. */
export function asTheyStand(l: FightLayout, m: Parameters<typeof onHisWay>[1]): FightLayout {
  const all = laidFoes(m)?.enemies ?? [], edge = l.stage.x + l.stage.w;
  return { ...l, foes: l.foes.map((f) => {
    const e = all.find((x) => (x.uid as number) === f.uid);
    if (e === undefined || !onHisWay(e, m)) return f;
    const furthest = edge - coversOf({ enemy: e.enemy as string }).right * f.height;
    return { ...f, feet: { x: Math.max(f.feet.x, Math.min(f.feet.x + ON_HIS_WAY.back * f.height, furthest)), y: f.feet.y } };
  }) };
}
/** The ground of a place as the stage has it (`StageScene.ground`): its floor, what she rides, and the perches. */
export function groundOf(l: FightLayout, place: FightPlace): Ground {
  const { w, h } = l.stage, { floor, perches, hero } = SET[place];
  const raised = (p: Share): Ground["raised"][number] => ({ from: p.x * w - PERCH_HALF * h, to: p.x * w + PERCH_HALF * h, top: p.y * h });
  return { floor: floor * h, raised: [{ ...raised(hero), from: 0 }, ...perches.map(raised)] };
}
/** The gods whose blessings she holds, in `KINDS` order: each changes her body once (packet section 5; `heroArt`). */
export const godsHeld = (gods: Pick<Gods, "places">): Kind[] => KINDS.filter((k) => gods.places.some((p) => p.blessing?.god === k));

/** Whom a round of No Brakes goes round (skin/ring.ts): how far off the last of them stands and how far under her ground theirs lies, in her heights. */
function ringOn({ hero, foes }: Pick<FightLayout, "hero" | "foes">): Readonly<Record<string, number>> {
  if (foes.length === 0) return {};
  const last = Math.max(...foes.map((f) => f.feet.x + f.height * 0.2)), low = foes.reduce((n, f) => n + f.feet.y, 0) / foes.length;
  return { ringFar: Math.max(1.6, (last - hero.feet.x) / hero.height), ringDown: Math.max(0, (low - hero.feet.y) / hero.height), ringBold: Math.min(2, Math.max(1, 100 / hero.height)), ringStands: hero.feet.x };
}

/** How far to the left of Her Highness's place Velvet hangs, in Her Highness's heights: that is where she comes from. */
const fromVelvet = (f: FightLayout["foes"][number], velvet: EnemyView | undefined, l: FightLayout): number => (velvet === undefined ? 0 : (f.feet.x - placeOf(l, velvet.uid as number).feet.x) / f.height);

/**
 * Velvet on her board where Her Highness stood, from the moment it goes down for good: she fades in there as it falls.
 * Regression (a reader new to it, 2026-12-28): "You set Velvet free." stood over an empty park.
 */
function freed({ obs, view: v }: Presented, enc: EncounterView, there: FightLayout, local: (p: Point) => Point): readonly StageFigure[] {
  const it = enc.enemies.find((e) => e.enemy === foe("receiver"));
  if (it === undefined || encounterOf(obs) !== null || (v?.encounter ?? null) === null || standing(enc, v).some((e) => e.uid === it.uid)) return [];
  const { feet, height } = placeOf(there, it.uid as number), art = look.figureArt("velvet");
  return [{ id: FIG.free, art, faces: "left", feet: local(feet), height: (height * FOE_SCALE["velvet"]!) / FOE_SCALE["receiver"]!, weight: "small", kind: "bystander", dark: false }];
}

/** How many of those who are one foe are still there. */
const bodiesNow = (e: EnemyView, m: Parameters<SceneOf>[0]): number => Math.max(1, (mechOf(m.shown ?? m.obs)?.debt.daemons.find((d) => d.uid === (e.uid as number))?.bodies ?? 1) - (m.sent ?? []).filter((uid) => uid === (e.uid as number)).length);

/** Whoever was to be at a daemon's stop lies about on its ground (skin/cutouts/driven-out.ts): who, how high one of them would stand, and where the floor is, in shares of the stage. */
function drivenOut(enc: EncounterView, l: FightLayout): { readonly scenery?: Readonly<Record<string, string | number>> } {
  const was = groundCase(enc), them = was === String(enc.case.id) ? [] : (game.content.cases[was as keyof typeof game.content.cases]?.enemies ?? []).map((e) => String(e.enemy));
  return them.length === 0 ? {} : { scenery: { lies: them.slice(0, 3).join(" "), wide: l.stage.w / l.stage.h, floor: Math.max(...l.foes.map((f) => f.feet.y - l.stage.y)) / l.stage.h, high: scaleOf(them[0]!) * SCUFF_SHARE } };
}

/**
 * What the stage stands now (shape.tsx `SceneOf`): Scuff and each foe the presented view still shows, where the layout
 * puts them, on the place's plate; Scuff drawn with the changes of the gods whose blessings she holds (`heroArt`).
 */
/**
 * How the deed of one of the gods' daemons stands on his body (skin/cutouts/who.ts): Hill Bomb further back for every turn she has left him
 * alone, the axe over Butcher's Bill's head or at his hip, Good Boy on his back once her line would fell him, Old Bellyful open once it
 * would reach what he has in there, Too Much enchanted with a trick of every kind in it, and Told You So when he was wrong.
 */
function deedMood(m: Parameters<SceneOf>[0], o: NonNullable<ReturnType<typeof pageObs>>, e: EnemyView): Readonly<Record<string, number>> {
  const uid = e.uid as number, d = mechOf(o)?.line.daemons.find((x) => x.uid === uid), land = o.turn?.ends.find((x) => x.foe === uid && x.key.startsWith("endTurn:land")), on = land?.took.find((t) => t.uid === uid);
  if (d === undefined) return {};
  return {
    ...((d.left ?? 0) > 0 ? { back: Math.min(3, d.left!) } : {}),
    ...(d.axe === true ? { axe: 1 } : {}),
    ...(d.key === "good_boy" && on !== undefined && (on.goes === true || (on.falls && on.up === undefined)) ? { rolls: 1 } : {}),
    ...(d.under !== undefined && (land?.deals ?? 0) >= d.under ? { open: 1 } : {}),
    ...((d.held?.length ?? 0) >= KINDS.length ? { spellbound: 1 } : {}),
    // From where she does what his first board doesn't say: as she lands, or as his turn comes with no landing. He may not strike at all then.
    ...(d.boards !== undefined && (m.landed != null ? d.boards[0] === "ride" : m.theirs === true && d.boards[0] === "land") ? { wrong: 1 } : {}),
  };
}

export const sceneOf: SceneOf = (m, box) => {
  const o = pageObs(m);
  const enc = laidFoes(m);
  if (o === null || enc === null) return null;
  const waits = inTheDark(m, enc), foes = [...standing(enc, m.view), ...waits];
  const l = layoutFor(box, enc), there = asTheyStand(l, m);
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  // What lies on her bar would end the fight, and LAND says so (land.tsx).
  const ending = o.turn?.ends.some((e) => e.wins) === true;
  // As her plate has her health by now; and she stands as one who has that little left (skin/theatre.tsx), and goes up in a trick as far as there is `room` for her.
  const mood = { low: (m.view?.hp ?? o.run.hp) * 4 < o.run.maxHp ? 1 : 0 };
  const hero: StageFigure = { id: FIG.hero, mood: { ...mood, rounds: mechOf(o)?.line.wheel?.rounds ?? 0, ...ringOn(l), room: (l.hero.feet.y - l.stage.y) / l.hero.height }, art: heroArt(godsHeld(o.gods)), faces: "right", feet: local(l.hero.feet), height: l.hero.height, weight: "small", kind: "fighter", dark: false };
  return {
    rect: l.stage,
    // The place's plate: the key the 2D stage draws and the Theatre's world is chosen by (shape.tsx `PLATE`).
    backdrop: PLATE[placeIn(enc, o.run.act)],
    ...drivenOut(enc, l),
    // Under a quarter of her health the light behind her goes down to her board (skin/cutouts/places.ts).
    mood,
    figures: [
      hero,
      ...foes.map((e): StageFigure => {
        const f = placeOf(there, e.uid as number);
        const many = manyOf(e, enc), figure = `${look.figureArt(drawnAs(e))}${many > 1 ? `~${many}` : ""}`, coming = onHisWay(e, m);
        const held = heldNow(e, m.view), ready = held ? HELD : (m.view?.encounter?.turn ?? 0) > enc.turn ? undefined : readyWith(e, enc), shows = framedBy(m, f.uid), now = m.view?.encounter?.enemies.find((x) => x.uid === e.uid), block = now?.block ?? e.block;
        const his = { ...(has(e, "in_the_air") ? { air: 1 } : {}), ...deedMood(m, o, e), ...(many > 1 ? { bodies: bodiesNow(e, m) } : {}), ...(bare(e, enc, o.run.difficulty === "hard") ? { grim: 1 } : {}), ...(e.enemy === foe("velvet") ? { cold: 1, [OFF]: (f.feet.x - l.hero.feet.x) / f.height, [UP]: (f.feet.y - l.hero.feet.y + l.hero.height * 0.5) / f.height } : {}), ...((now?.hp ?? e.hp) * 4 < e.maxHp || ending ? { fright: 1 } : {}), ...(block > 0 ? { pane: 1 } : {}), ...(e.enemy === "critic" ? writes(enc, m) : {}), ...(e.enemy === foe("receiver") ? { [WORN]: block, [FROM]: fromVelvet(f, foes.find((x) => x.enemy === foe("velvet")), there) } : {}), ...(!held && (m.view?.encounter?.turn ?? 0) <= enc.turn && showsMove(e, enc) ? { [moveMood(e.intent!.name)]: 1 } : {}), ...(e.enemy === "bedtime" ? { late: turnsWaited(now?.statuses ?? e.statuses) } : {}), ...(waits.includes(e) ? { [DARK]: 1 } : {}) };
        return { id: FIG.foe(f.uid), art: figure, faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(e.enemy as string), kind: "fighter", dark: false, ...(ready === undefined ? {} : { ready }), ...(held ? { staysReady: true as const } : {}), ...(shows === null ? {} : { shows }), ...(Object.keys(his).length > 0 ? { mood: his } : {}), ...(waits.includes(e) ? { value: litBy(e.enemy as string)!.dark } : coming ? { value: ON_HIS_WAY.value } : {}) };
      }),
      ...freed(m, enc, there, local),
    ],
    acting: null,
    bandTop: l.stage.y + l.stage.h,
    ground: groundOf(l, placeIn(enc, o.run.act)),
    travels: { foot: footOf(l, kerbFalls(l.kerb, box)), after: TRAVELS.after },
  };
};

// ---- the hand -----------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly health?: number };

type Presented = { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null };

/** The cards of her deck, by their uids. */
const facesOf = (m: Presented): Map<number, CardFaceView & { readonly uid: number }> => new Map(((m.obs ?? m.shown)?.run.deck ?? []).map((c) => [c.uid as unknown as number, c as CardFaceView & { readonly uid: number }]));

/** Her draw pile: what a Scry left on top of it, and the rest. Regression (played by hand, 2026-12-28): ten cards kept in a Scry were in no pile, neither in its number nor in what it opened. */
const drawPile = (v: Pick<NonNullable<View["encounter"]>, "window" | "unseen">): readonly CardUid[] => [...v.window, ...v.unseen];
/** The cards of a pile beside her hand as the replay has folded it, as many as its number says; none before the fight has dealt. Not in their order: the draw pile's is hidden, and the page has none (core `foldPlayerEvents`). */
export function pileOf(m: Presented, pile: "draw" | "discard"): readonly CardFace[] {
  const v = m.view?.encounter ?? null;
  if (v === null || v.turn === 0) return [];
  const faces = facesOf(m);
  return (pile === "draw" ? drawPile(v) : v.discard).flatMap((uid) => {
    const c = faces.get(uid as unknown as number);
    return c === undefined ? [] : [faceOf(c)];
  });
}

/** Cards by what they are, then by name: the tricks a kind at a time, the plain ones, her Styles, and Junk. */
export function byKind(a: CardFace, b: CardFace): number {
  return kindPlace(a) - kindPlace(b) || a.title.localeCompare(b.title) || (a.tier ?? 0) - (b.tier ?? 0) || a.uid - b.uid;
}
const FACE_KINDS = ["trick", "plain", "style", "junk"];
function kindPlace(f: CardFace): number {
  const def = game.content.cards[f.id as keyof typeof game.content.cards], kind = def === undefined ? null : kindOf(def);
  return Math.max(0, FACE_KINDS.indexOf(f.kind)) * KINDS.length + (kind === null ? 0 : KINDS.indexOf(kind));
}

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck; it can be played only as the newest observation says. `inPlay`: the Styles in play, oldest first. Null
 * off a fight.
 */
export function presentedHand(m: Presented): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null; /** The card that lies on top of the discard pile. */ readonly last: SmallCard | null; readonly inPlay: readonly CardFace[] } | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = facesOf(m);
  for (const h of [...page.hand, ...page.habits, ...(newest?.hand ?? []), ...(newest?.habits ?? [])]) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  const inPlay = (v?.habits ?? []).flatMap((uid) => {
    const f = faces.get(uid as unknown as number);
    const line = mechOf(m.shown ?? m.obs)?.line;
    return f === undefined ? [] : [onceDone(counting(faceOf(f), line?.tricksThisTurn ?? 0), line?.onceDone ?? [])];
  });
  // Before the fight's first turn has folded in, the piles are not dealt yet: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null, last: null, inPlay };
  const last = faces.get(v.discard.at(-1) as unknown as number);
  return { hand, draw: drawPile(v).length, discard: v.discard.length, last: smallCard(last), inPlay };
}

/**
 * A Style in play that waits for a turn's third trick says how far along the turn is, "Quick Feet 2/3". Regression
 * (2026-12-22): a hand trick, a flip and two plain cards went by and Quick Feet did nothing, for a plain card is no
 * trick, and nothing on the screen said so.
 */
function counting(f: CardFace, tricks: number): CardFace {
  const def = game.content.cards[f.id as keyof typeof game.content.cards];
  const far = def === undefined ? null : toThird(cardFxOf(def)?.fx.flat() ?? [], tricks);
  return far === null ? f : { ...f, title: `${faceTitle(f)} ${far.has}/${far.asks}`, upgraded: false };
}

/** A Style in play that has done what it does once a fight (Whiplash Claim) lies there faint, and says so. */
const onceDone = (f: CardFace, done: readonly number[]): CardFace => (done.includes(f.uid as unknown as number) ? { ...f, idle: [f.text], text: `${f.text} ${ONCE_DONE}` } : f);

/** A card's line data, or null where it has none or the line cannot read it yet. */
function lineOf(def: Parameters<typeof cardLineOf>[1]): ReturnType<typeof cardLineOf> {
  try {
    return cardLineOf(game, def);
  } catch {
    return null;
  }
}

/**
 * A card's glyph on its face (LN617: a kind has one symbol everywhere): a trick's kind, the kind its card is filed under;
 * a card of no kind by what it does: the guard where it gives Block, a draw where it draws, the gods' crack where it opens
 * a debt (the Oathless's Sign Here), else the plain card's mark; Junk its own. T7 r2
 * (looker-rules 6, first-timer 10): every card that is no trick wore the Block shield, so Sign Here, which leaves the
 * deck once played, looked like Brace, which stays.
 */
function cardGlyph(c: Pick<CardFaceView, "type" | "card">): GlyphName {
  if (c.type === "junk") return "junk";
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return "guard";
  const kind = kindOf(def);
  if (kind !== null) return kindGlyph(kind);
  const ops = [...def.base.effect, ...def.upgraded.effect];
  if (ops.some((o) => o.op === "mech" && (o as { readonly id?: string }).id === DEBT)) return "debt";
  if (ops.some((o) => o.op === "block")) return "guard";
  if (ops.some((o) => o.op === "draw")) return "draw";
  return "plain";
}

/**
 * What a card gives as icons, for a face too small for its words (the shell's `CardFace.marks`; mechanics/line/glance.ts):
 * on the first row what it puts on the line, as the line's own sticker of it reads, a plain card's number alone; under it its Block, its
 * cards and its energy. What it takes stands beside its cost (signs.tsx `TakeMarks`), and what more there is to it is read on
 * the card looked at: no dots stand for it (2026-12-23, the owner's hand of cards). Its points are the ones its words say. One
 * that gives nothing of the sort says what it does instead (deeds.ts).
 *
 * In a hand its Block and its points are what they come to now, with what its words count. Regression (a cold reader,
 * 2026-12-25): on a phone Duck! showed the card it draws, and not the 24 Block it would have given.
 */
export function cardMarks(c: Pick<CardFaceView, "type" | "card" | "tier"> & { readonly text?: string }, her?: Her, uid?: number): readonly (readonly CardMark[])[] {
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  if (def === undefined) return [[{ glyph: cardGlyph(c) }]];
  const g = glanceOf(game, def, c.tier, her, uid);
  const kinds = g.line?.symbols ?? [];
  const own = pointsSaid(c.text ?? ""), printed = own?.n ?? g.line?.points ?? 0;
  const now = g.counts === null ? null : countSaidNow(c.text ?? ""), sum = (n: number, more: typeof now): number | "?" => (more === "?" ? more : n + (more ?? 0));
  // What a plain card counts goes to the line, and its own points on after it: they are no one number.
  const joins = g.counts === "points" && (own === null ? kinds.length > 0 : !own.plain), points = joins ? sum(printed, now) : printed;
  const lineToo: CardMark[] = g.counts === "points" && !joins && now !== null ? [{ glyph: "line", text: `+${now}` }] : [];
  // Past four symbols, as many of each kind: each kind once and how many times ("Say Your Prayers+", eight).
  const each = [...new Set(kinds)];
  const times = kinds.length / Math.max(1, each.length);
  const many = kinds.length > 4 && each.every((k) => kinds.filter((x) => x === k).length === times);
  // Three of a kind or more are said once and counted, so a phone's spine has room left for the picture.
  const counted = (k: Kind): CardMark[] => {
    const n = kinds.filter((x) => x === k).length;
    return n > 2 ? [{ glyph: kindGlyph(k) }, { text: `×${n}` }] : Array.from({ length: n }, () => ({ glyph: kindGlyph(k) }));
  };
  const icons: CardMark[] = many ? [...each.map((k) => ({ glyph: kindGlyph(k) })), { text: `×${times}` }] : kinds.length > 0 ? each.flatMap(counted) : g.line !== null ? (points !== 0 || lineToo.length > 0 ? [] : [{ glyph: "plain" }]) : c.type === "junk" ? [{ glyph: cardGlyph(c) }] : [];
  const line = [...icons, ...(g.line !== null && (points !== 0 || (joins && now !== null)) ? [{ text: `+${points}` }] : []), ...lineToo];
  const some = (glyph: GlyphName, n: number): CardMark[] => (n > 0 ? [{ glyph, text: String(n) }] : []);
  // In her hand it is all that comes of it, by whatever words: Block doubled, the trick before it done again. One that brings none keeps its own, faint (fight.tsx `withIdle`).
  const all = uid === undefined ? undefined : her?.brings?.[uid]?.now?.gives, comes = (n: number, of: "block" | "draw" | "energy"): number => (all === undefined || all[of] === 0 ? n : all[of]);
  const guard: CardMark[] = g.counts === "block" && now !== null ? [{ glyph: "guard", text: String(now === "?" ? now : comes(g.block + now, "block")) }] : some("guard", comes(g.block, "block"));
  const rows = [line, [...guard, ...some("draw", comes(g.draw, "draw")), ...some("energy", comes(g.energy, "energy"))]].filter((row) => row.length > 0);
  return rows.length > 0 ? rows : deedMarks(g.deeds);
}

/** The kinds of trick a card lays on the line as it is played, one for each ("Two grinds and a spin"), and what it takes from her besides its cost. */
function signsOf(c: Pick<CardFaceView, "card" | "tier">, her?: Her, uid?: number): { readonly symbols: readonly Kind[]; readonly takes: readonly Take[] } {
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  if (def === undefined) return { symbols: [], takes: [] };
  const g = glanceOf(game, def, c.tier, her, uid);
  return { symbols: g.line?.symbols ?? [], takes: g.takes };
}

/** A card's kind tag on its face: `style` for one that stays in play, `trick` for a card that prints a symbol, `plain` for one of the line's that prints none, else its type. */
export function faceKind(c: Pick<CardFaceView, "type" | "card">): string {
  if (c.type === "junk") return c.type;
  if (c.type === "habit") return "style";
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  const line = def === undefined ? null : lineOf(def);
  return line === null ? c.type : line.kind !== null ? "trick" : "plain";
}

/**
 * A name whose lines end between its words and nowhere else: held together at a hyphen. Regression (2026-12-24, somebody's
 * whole evening): a raised Pop Shove-It read "POP SHOVE-" and under that "IT+".
 */
const whole = (name: string): string => name.replace(/-/g, "\u2060-\u2060");

/**
 * A card's face as the shell's frame draws it; an offered card (no uid) takes the one given. Its tier reads as core's
 * `tierMark` says: by the game's word in the title, or by its "+" marks, the last of them the frame's own mark. Its
 * picture is the art run's where one is painted (look's `cardArt`), else its kind's glyph.
 */
export const faceOf = (c: Parameters<FaceOf>[0], uid: number = c.uid ?? 0, her?: Her): ReturnType<FaceOf> => {
  const { word, plus } = c.tierMark;
  const own = pointsSaid(c.text);
  const { symbols, takes } = signsOf(c, her, uid);
  // Its points are for all the times it goes off, and with what raises them, in the colour of what is raised: why is under the pointer.
  const now = her?.brings?.[uid], up = now === undefined || now.times === 0 ? "" : [now.again, now.from].filter((x) => x !== null).join(" ");
  const signs = signsPinned(symbols, c.text, own !== null && up !== "" ? { ...own, up } : own, takes);
  const face = {
    uid,
    id: c.card as string,
    tier: c.tier,
    title: whole(word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`),
    // Its own points are the number on its name's strip (signs.tsx), and its rule is the rest of its words.
    text: own?.rest ?? c.text,
    // Under the pointer it is all there: the number is explained with the rest.
    ...(own === null ? {} : { said: c.text }),
    kind: faceKind(c),
    rarity: c.rarity,
    art: look.cardArt(c.card as string),
    glyph: cardGlyph(c),
    marks: cardMarks(c, her, uid),
    cost: costShown(game.content.cards[c.card as keyof typeof game.content.cards], c.tier, c.cost, her, uid),
    upgraded: plus > 0,
    ...(signs === undefined ? {} : { pinned: signs }),
  } satisfies CardFace;
  VIEW_OF.set(face, c);
  return face;
};

/**
 * The core card each face was drawn from, so the shell's held explanation reads a card's upgrades off the face it holds
 * (game.ts `GameClient.upgradesOf`, turn.tsx `upgradeFaces`): core's printed next tier counts the parts she holds.
 */
const VIEW_OF = new WeakMap<CardFace, CardFaceView>();
export const viewOfFace = (face: CardFace): CardFaceView | undefined => VIEW_OF.get(face);
/** `face` drawn otherwise, still the face of the card it was. */
export function redrawn(face: CardFace, now: CardFace): CardFace {
  const view = VIEW_OF.get(face);
  if (view !== undefined) VIEW_OF.set(now, view);
  return now;
}

// ---- statuses and plates ------------------------------------------------------------------------------------------------

/**
 * A status's sentence as its chip's tooltip line: the status table's note, less the name it opens with, since the chip
 * says the name first ("Rattled. Rattled: the next landing ..." did not read cold; T7 r1 fixer, 2026-12-15).
 */
export function noteLine(def: { readonly name: string; readonly note?: string } | undefined, id: string): string {
  if (def === undefined) return id;
  const note = def.note ?? def.name;
  const lead = `${def.name}: `;
  if (!note.startsWith(lead)) return note;
  const rest = note.slice(lead.length);
  return upper(rest);
}

/** The game's statuses as chips under their owner: the status table's own sentence behind the hover, its count as the game's words say. */
export function statusChips(s: Statuses): StatusChip[] {
  const table = game.statuses ?? [];
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n <= 0) return [];
    const def = table.find((d) => d.id === k);
    const shown = game.words?.statusCounts?.[k];
    return [{ glyph: k, n, tip: noteLine(def, String(k)), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** What Her Highness's line has made her hits harder by has her line before it; with nothing on that yet it is all her Block's, and she stands on that. */
const dances = (c: StatusChip, mech: FightMech | null): MarkOn => {
  const line = c.glyph === "interest" && canDance() ? (mech?.line.herLine ?? null) : null;
  return line === null ? c : line.length === 0 ? { ...c, glyph: thingGlyph("receiver") } : { ...c, dance: line };
};

/** A foe's name as the fight shows it, by uid. */
const nameIn = (enc: EncounterView, uid: number): string => enc.enemies.find((e) => (e.uid as number) === uid)?.name ?? "one of them";

/** What the undercity's people are doing to her, as marks of hers (line/habits.ts `managementNow`). */
export function managementChips(v: ManagementView, /** The place's own sign counts her tricks up to it. */ counted = false): MarkOn[] {
  return [
    ...(v.worms > 0 ? [{ glyph: "spin", title: "Worms", n: v.worms, minus: true as const, tip: `Worms in your bearings: ${v.worms === 1 ? "one spin" : `${v.worms} spins`} of each landing ${v.worms === 1 ? "counts" : "count"} for nothing. Beat what they came from.` }] : []),
    ...(v.hush === null || counted ? [] : [{ glyph: "hush", n: v.hush.nth, tip: v.hush.next ? "Your next trick scores nothing." : `Your ${NTH[v.hush.nth]!} trick each turn scores nothing.` }]),
    ...(v.long === null ? [] : [{ glyph: "trick", n: v.long.left, tip: `The Gunner: ${longSays(v.long)}` }]),
  ];
}

/** Her marks as chips under her plate (the line's `marks`): Grabbed, Roped, Whistled, and the Bought's mark on her next landing. */
export function markChips(mech: FightMech | null, enc: EncounterView): StatusChip[] {
  if (mech === null) return [];
  const m = mech.line.marks;
  const on = (glyph: GlyphName, tip: string): StatusChip => ({ glyph, n: 1, tip, shown: "none" });
  const thing = m.heldTo?.thing, him = m.heldTo?.him !== false;
  const held = him ? `him${thing === undefined ? ", until he falls or" : ` or on ${thing}, until he falls, ${thing} tips or`}` : `${thing}, until it tips or`;
  return [
    // Each chip says its name first, so its line does not (the cold read: "Whistled. Whistled: ...").
    ...(m.grabbedBy === null ? [] : [on("grabbed", `${oneOf(nameIn(enc, m.grabbedBy))} has you. You land only on ${held} you ride on: that tears you loose, for ${mech.line.tearGrip} Grip or a wipe-out.`)]),
    ...(m.roped ? [on(m.ropedOff === undefined ? "roped" : `no-${m.ropedOff}`, `Roped off. You can't play ${KIND_WORD[m.ropedOff ?? "grind"].many} this turn.`)] : []),
    ...(m.whistled ? [on("whistled", "You can't ride this turn.")] : []),
    ...(m.marked ? [on("marked", "Your next landing is a fifth smaller.")] : []),
    ...(m.heckled ? [on("heckled", `A trick of the same kind as the one before it scores nothing this turn.${mech.line.stale === null ? "" : ` Your last was a ${KIND_WORD[mech.line.stale].one}.`}`)] : []),
    ...(m.lifted.length === 0 ? [] : [{ glyph: "shorthanded", n: m.lifted.length, tip: `${andList([...new Set(m.lifted)].map((uid) => nameIn(enc, uid)))} took ${m.lifted.length === 1 ? "a card" : `${m.lifted.length} cards`}: you drew ${m.lifted.length} fewer this turn.` }]),
    ...managementChips(mech.line.management, mech.line.spot.trick?.key === "a1-under-hush"),
  ];
}

/** Her plate: health, Block, the game's statuses and her marks; on a phone, the line's held and sand too. What she owes stands on the kerb (kerb-bar.tsx). */
export function heroPlate(o: Observation, enc: EncounterView, v: View | null, mech: FightMech | null): PlateModel {
  const p = v?.encounter ?? null;
  return {
    figure: FIG.hero,
    hp: v?.hp ?? o.run.hp,
    maxHp: o.run.maxHp,
    block: p?.block ?? enc.block,
    owner: "hero",
    statuses: [...statusChips(p?.statuses ?? enc.statuses), ...markChips(mech, enc)],
    intent: null,
    tip: `Health ${v?.hp ?? o.run.hp} of ${o.run.maxHp}. At 0 the run is over.`,
    page: HERO_PAGE,
  };
}

/** Whose one of the gods' daemons is, by his content (`mech.debt.god`, content/gods.ts), or null for a foe who is none. */
export function daemonGod(enemy: string): Kind | null {
  const def = game.content.enemies[enemy as keyof typeof game.content.enemies] as { readonly mech?: { readonly debt?: { readonly god?: Kind } } } | undefined;
  return def?.mech?.debt?.god ?? null;
}

/** Whose he is, said under his god's mark: for a debt of hers, or for none. Regression (played by thumb, 2026-12-28): one a room of Act 3 has of its own "collects your debt to the Scab", and she owed nobody. */
export const collectsFor = (god: Kind, owed: boolean): string => (owed ? `He has come for what you owe ${godName(god)}.` : `He is ${godName(god)}'s, and no debt of yours brought him.`);
const forDebt = (mech: FightMech | null, uid: number): boolean => mech?.debt.daemons.some((d) => d.uid === uid && d.debt > 0) ?? false;

/** The fight with how often each gets back up as it is once one of them has: the page's own says it as it was before, till all of her landing has been played. Regression (a stranger's run, 2027-01-01): the Collector's last body stood there with "1 Gets Back Up". */
export const upBy = (mech: FightMech | null, newest: FightMech | null, fallen: Fallen | null): FightMech | null =>
  mech === null || newest === null || fallen === null || fallen.up === null ? mech : { ...mech, line: { ...mech.line, management: { ...mech.line.management, getsUp: [...mech.line.management.getsUp.filter((x) => x.uid !== fallen.uid), ...newest.line.management.getsUp.filter((x) => x.uid === fallen.uid)] } } };
/** Whether foe `uid` has a second part to come, so its empty bar is not its end. */
export const risesAgain = (mech: FightMech | null, uid: number): boolean => mech?.line.management.getsUp.some((x) => x.uid === uid) ?? false;

/** What a foe holds of hers, as chips under its plate: a trick seized from her discard pile, a trick of her line in its frame, and the mark of the god whose he is (not on a phone: `foePlate`). */
function holdsChips(e: EnemyView, seized: readonly Seized[], mech: FightMech | null, phone = false): StatusChip[] {
  const framed = (mech?.line.cards ?? []).filter((c) => c.framed === (e.uid as number));
  const held = seized.filter((x) => x.by === (e.uid as number));
  const lifted = (mech?.line.marks.lifted ?? []).filter((by) => by === (e.uid as number)).length;
  const god = phone ? null : daemonGod(e.enemy as string);
  const seen = mech?.line.management.seen.find((x) => x.uid === (e.uid as number));
  const fat = mech?.line.management.fat.find((x) => x.uid === (e.uid as number));
  const up = mech?.line.management.getsUp.find((x) => x.uid === (e.uid as number));
  return [
    // A boss's rule stands on his plate from the first turn (line/habits.ts).
    ...(seen === undefined ? [] : [{ glyph: "seen", n: seen.best, tip: `A landing no bigger than your best on him does half.${seen.best === 0 ? "" : ` Your best is ${seen.best}.`}` }]),
    ...(fat === undefined ? [] : [{ glyph: "fat", n: fat.per, tip: `Every ${fat.per} health a landing takes off him hits you for 1. Block stops it.` }]),
    ...(up === undefined ? [] : [{ glyph: "gets_up", n: up.times ?? up.with, tip: risesSaid(up, mech?.line.board?.on === "encore") }]),
    ...(held.length === 0 ? [] : [{ glyph: "kept", n: held.length, tip: `Has taken ${held.map((x) => x.card).join(", ")} from your discard pile. Beat it to get ${held.length === 1 ? "that card" : "them"} back.` }]),
    ...(lifted === 0 ? [] : [{ glyph: "shorthanded", n: lifted, tip: `Took ${lifted === 1 ? "a card" : `${lifted} cards`} of this turn's hand.` }]),
    ...(framed.length === 0 ? [] : [{ glyph: "framed", n: framed.length, tip: `${framed.map((c) => `${c.name} (${c.points})`).join(", ")} ${framed.length === 1 ? "sticks" : "stick"} to him. Land on him, or fell him, and ${framed.length === 1 ? "it counts" : "they count"}.` }]),
    ...(god === null ? [] : [{ glyph: godGlyph(god), n: 1, shown: "none" as const, tip: collectsFor(god, forDebt(mech, e.uid as number)) }]),
  ];
}

const upper = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1), lower = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);

// ---- intents ------------------------------------------------------------------------------------------------------------

/** What else than riding makes a hit larger by the time it lands, which its number counts already ("counting 3 more for Filling Up by then"), or null. */
export function byThenWords(p: Hit): string | null {
  const parts = p.byThen.flatMap((b) => {
    if (b.on !== "it" || b.stacks <= 0 || String(b.status) === FOE_STATUS.cue) return [];
    const name = (game.statuses ?? []).find((d) => d.id === b.status)?.name ?? String(b.status);
    return [`counting ${b.stacks} more for ${name} by then`];
  });
  return parts.length === 0 ? null : parts.join(", ");
}
type Hit = Extract<PartView, { readonly part: "hit" }>;
/** What riding adds to each hit of a cue, where she has a line and the number counts it already. */
const cueIn = (p: Hit): number => p.byThen.reduce((n, b) => n + (b.on === "it" && String(b.status) === FOE_STATUS.cue ? b.stacks : 0), 0);

/** A hit word's words, the line's or the debt's ("past"), or null. */
function hitWordsOf(flag: string): string | null {
  try {
    return lineHitWords(game, flag) ?? debtHitWords(game, flag);
  } catch {
    return null;
  }
}

/**
 * A hit's own words: its damage, and each word on it the line reads ("whatever your Block doesn't stop, you also lose in
 * coin"). `over`: what stands over him (costs.ts `Over`), so the words have the same two numbers: "5 damage, 10 if you
 * ride". `tricks`: he hits for so much more for each trick she played this turn, and the number counts it.
 */
function hitLine(p: Hit, over?: Over, tricks = 0): string {
  const n = typeof over?.n === "number" ? over.n : null, rides = typeof over?.ride?.n === "number" ? over.ride.n : null, cue = cueIn(p), cues = (p.flags ?? []).includes("cue"), counted = byThenWords(p);
  const whole = (k: number): string => (p.hits > 1 ? `${k} damage in all` : `${k} damage`);
  const own = p.hits > 1 ? `${p.perHit} damage, ${p.hits === 2 ? "twice" : `${p.hits} times`}` : `${p.perHit} damage`;
  if (n === 0 && !rides) return NO_HIT;
  const dmg = over?.ifRides === true && n !== null ? `${whole(n)} if you ride`
    : n === 0 ? `doesn't hit you if you land, ${whole(rides!)} if you ride`
    : n !== null && rides !== null ? `${whole(n)}, ${rides === 0 ? "none" : rides} if you ride`
    : n !== null && typeof over?.falls?.n === "number" ? `${whole(n)}, ${over.falls.n === 0 ? "none" : over.falls.n} if your landing takes one of them out`
    : cue > 0 ? `${whole((p.perHit - cue) * p.hits)}, ${p.perHit * p.hits} if you ride`
    : cues ? `${whole(p.perHit * p.hits)}, ${2 * p.perHit * p.hits} if you ride with a line`
    : n !== null && n !== p.perHit * p.hits ? whole(n)
    : counted === null ? own : `${own}, ${counted}`;
  const words = [...(tricks > 0 ? [`${tricks} of it for each trick this turn`] : []), ...(p.flags ?? []).flatMap((f) => (f === "cue" ? [] : (hitWordsOf(f) ?? [])))];
  return words.length === 0 ? dmg : `${dmg}; ${words.join("; ")}`;
}

/** The traits that size a hit and have no sign of their own beside it (`growsChip`, `STANDS`): what the blow says of him besides itself, and the rest is on his plate and in the wiki. */
const SIZES: ReadonlySet<string> = new Set(["levy", "up_late", "sworn", "sent_home", "up_in_the_air", HITS_BACK]);
/**
 * A foe's traits as a person reads them ("The Levy: its hits are 1 more for each other Trooper standing."), or "" for a
 * foe with none. Core gives each foe its kind's traits from the first turn (rule 188, `EnemyView.traits`), and a hit
 * that grows by one is said nowhere else: T7 r2 (looker-rules 2, first-timer 2) found the Troopers' Bayonet drop from
 * 7 to 5 as a Trooper fell, and the Cook's cleaver grow, with no word on the page why.
 */
function traitWords(e: Pick<EnemyView, "traits">, only?: ReadonlySet<string>, apart = " "): string {
  return (e.traits ?? []).filter((t) => only === undefined || only.has(t.id)).map((t) => `${t.name}: ${t.says.charAt(0).toLowerCase()}${t.says.slice(1)}`).join(apart);
}

/** Health or Block that comes to nothing as he gets to it: nobody is hurt, or he is gone by then. */
const givesNothing = (p: PartView): boolean => (p.part === "block" || p.part === "mend" || p.part === "heal") && p.amount === 0;
/** What his move does, part by part: a part that comes to nothing isn't said beside one that does something, and where nothing does, the move is said once. */
const partsOf = (i: IntentView): readonly PartView[] => (i.parts.every(givesNothing) ? i.parts.slice(0, 1) : i.parts.filter((p) => !givesNothing(p)));

/** Whether an end of the turn has him hit her though he doesn't as things stand: the lighter of the Two Brothers, once she lands on the other. */
const comesAll = (over: Over | undefined): boolean => over !== undefined && (over.n !== 0 || (over.ride !== undefined && over.ride.n !== 0));

/** One part of an intent as a chip, with its own words: what this part does, never the others', after the move's name on the first of them (`named`); a hit's with what sizes it (`SIZES`) after it. */
function chipOf(p: PartView, i: IntentView, e: Pick<EnemyView, "traits">, over: Over | undefined, spare: number, named: boolean): IntentChip {
  const said = (line: string) => (named ? `${i.name}: ${line}.` : `${upper(line)}.`);
  if (givesNothing(p)) return p.part === "block" ? { glyph: "armour", n: null, times: 1, tip: said("gains no Block this turn") } : { glyph: "mend", n: null, times: 1, tip: said("heals nothing, since nobody is hurt") };
  switch (p.part) {
    case "hit": {
      const flags = p.flags ?? [];
      const traits = traitWords(e, SIZES);
      // A place that holds his hit back for a turn sizes it at none (the Collector under his collection, the lighter of the Two Brothers).
      if (p.hits === 0 && !comesAll(over)) return { glyph: "spares", n: null, times: 1, tip: `${said(NO_HIT)}${traits === "" ? "" : ` ${traits}`}` };
      const tricks = i.parts.reduce((n, x) => n + (x.part === "mech" && x.ev === "penance" ? x.n : 0), 0), line = said(hitLine(p, over, tricks));
      return { glyph: hitGlyphOf(flags), n: p.perHit, times: Math.max(1, p.hits), tip: traits === "" || p.hits === 0 || (over?.n === 0 && !over.ride) ? line : `${line} ${traits}`, ...(flags.includes("cue") && cueIn(p) === 0 ? { later: true as const } : {}) };
    }
    case "block":
      return { glyph: "armour", n: p.amount, plus: true, times: 1, tip: said("name" in p ? `gives ${p.amount} Block to ${p.name}` : p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the one on its left`) };
    case "mend":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(p.who === "self" ? `heals itself for ${p.amount}` : `heals ${p.name} for ${p.amount}`) };
    case "heal":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(`heals itself for ${p.amount}`) };
    case "status": {
      const name = (game.statuses ?? []).find((d) => d.id === p.status)?.name ?? String(p.status);
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(`${name} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on each of them"}`) };
    }
    case "arrives":
    case "call": {
      const n = p.arrivals.reduce((sum, a) => sum + a.count, 0);
      return { glyph: "arrive", n, times: 1, tip: said(n === 1 ? "one more comes in" : `${n} more come in`) };
    }
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks off") };
    case "card":
      return { glyph: "sign", n: null, times: 1, tip: said(`puts ${p.name} in your hand`) };
    case "junk":
      return { glyph: "junk", n: null, times: 1, tip: said(`puts ${p.name} in your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "mech":
      // The Block she would have to spare if she rode on now is the number on the chip that takes it.
      if (p.ev === "collect" || p.ev === "strip") return { glyph: MECH_GLYPH[p.ev]!, n: spare > 0 ? spare : null, times: 1, tip: `${said(p.text)}${spare > 0 ? ` Ride on now, and that's ${spare}.` : ""}` };
      return { glyph: MECH_GLYPH[p.ev] ?? "unknown", n: MECH_NUMBERED.has(p.ev) ? p.n : null, times: 1, tip: said(p.text) };
    default:
      return { glyph: "unknown", n: null, times: 1, tip: i.text };
  }
}

/** What a place has standing on a foe (mechanics/line/spots.ts `stands`) that she plays by, by its trait's name, as its chip before his move. */
const STANDS: Readonly<Record<string, IntentChip["glyph"]>> = {
  reading: thingGlyph("forms"),
  his_spin: "spin",
  his_grind: "grind",
  his_hands: "hands",
  his_flip: "flip",
  // One sign for whoever no landing reaches, now or in her next turn; the same in the place of LAND (board-sign.tsx).
  at_back: "unreached",
  across: "unreached",
  behind_pots: "unreached",
  his_only: "unreached",
  // How a landing goes on among the Collector's (mechanics/line/habits.ts `STOPS`).
  on_base: "on_base",
  holds_rope: "holds_rope",
  weakest: "praised",
  says_hurt: "letter",
  at_front: "first",
  bids_coin: "gold",
  bids_card: "deck",
  came_spin: "spin",
  came_grind: "grind",
  came_hands: "hands",
  came_flip: "flip",
  strikes_hour: "health",
  strikes_next: "health",
  // The sign The Great No nails up next, and the same where his row is full.
  next_no_spin: "no-spin",
  next_no_grind: "no-grind",
  next_no_hands: "no-hands",
  next_no_flip: "no-flip",
  waits_no_spin: "no-spin",
  waits_no_grind: "no-grind",
  waits_no_hands: "no-hands",
  waits_no_flip: "no-flip",
};
/** What of those is not so yet, and is pale. */
const notYet = (id: string): boolean => id === "strikes_next" || id.startsWith("waits_");
/** What has a sign of its own on him, with its words under the pointer there: his plate's need not say it again, but for what is all he does (the Gatehouse Clock's face is the first thing anybody points at). A place's reason why no landing reaches him has its sign where LAND would stand (board-sign.tsx `noLanding`), and is in his plate's words too: a thumb asks him, and not the sign. */
const SIGNED: ReadonlySet<string> = new Set([...Object.keys(STANDS), "standing_up", "clean_floor"]);
const standsChips = (e: Pick<EnemyView, "traits">, enc: Pick<EncounterView, "mech">): IntentChip[] =>
  (e.traits ?? []).flatMap((t) => {
    if (t.id === "in_line") return inLineChips(t);
    const glyph = STANDS[t.id];
    return glyph === undefined ? [] : [{ glyph, n: t.n === undefined ? null : glyph === "health" ? -t.n : t.n, times: 1, tip: `${t.name}. ${t.says}`, ...(t.id.startsWith("next_") ? { plus: true as const } : {}), ...(notYet(t.id) ? { later: true as const } : {}) }];
  });

/** Whether what the place takes of her health stands over him: the hour the Gatehouse Clock strikes. */
export const takesHealth = (e: Pick<EnemyView, "traits">): boolean => (e.traits ?? []).some((t) => STANDS[t.id] === "health");

/** One who waits in a queue doesn't hit, and there is no saying for how many turns; beside it what he will hit for at its front. */
const inLineChips = (t: FoeTrait): IntentChip[] => [{ glyph: "spares" as const, n: null, times: 1, tip: `${t.name}. ${t.says}` }, ...(t.n === undefined ? [] : [{ glyph: "hit" as const, n: t.n, times: 1, tip: `${t.name}. ${t.says}`, later: true as const }])];

/**
 * Of a hit that grows by itself: what it will be the next time, unless something is done about it. It stands beside the hit where that is in his next
 * turn, and else in the hit's own words: regression (2026-12-24), the Cook's next cleaver, three turns off, was taken for next turn's blow.
 */
const growsChip = (g: FightMech["line"]["grows"][number], times: number, move: string): IntentChip => {
  return { glyph: "grows", n: g.to, times: g.times ?? times, tip: growsSaid(g, times, move) };
};

/** One of The Great No's signs makes no move of its own: what stands over it is what a trick of its kind costs her. Undefined for anybody else. */
const banOf = (e: Pick<EnemyView, "uid">, enc: Pick<EncounterView, "mech">) => (enc.mech as Partial<FightMech> | undefined)?.line?.management.bans.find((b) => b.uid === (e.uid as number));

/** What one who gets himself ready does the turn after (a Greedygut with his plate up), said after what he does now; "" for anybody else. */
const readyFor = (e: Pick<EnemyView, "uid">, enc: Pick<EncounterView, "mech">): string => {
  const r = (enc.mech as Partial<FightMech> | undefined)?.line?.readied?.find((x) => x.uid === (e.uid as number));
  return r === undefined ? "" : ` ${readySaid(r)}`;
};

/** A call for people who are all here already: nobody comes, so it has no sign. */
const callsNobody = (p: PartView): boolean => (p.part === "arrives" || p.part === "call") && p.arrivals.every((a) => a.count === 0);

/** Whoever's blows stand on what he holds, each with its number, by the trait that says so: over his head it would be there twice, and only the one for a ride. */
const HOLDS_BLOWS: ReadonlySet<string> = new Set(["two_hammers"]);
const holdsBlows = (e: Pick<EnemyView, "traits">): boolean => (e.traits ?? []).some((t) => HOLDS_BLOWS.has(t.id));

/**
 * A foe's intent as chips, each with its own part's words as its tooltip; the unread stamp while it is hidden. Null for a foe with none. `over`: what stands over him, for the words. The facts give the same chips as the
 * state's (facts.tsx `figures`), so the held glyph is the drawn one.
 */
export function intentOf(e: EnemyView, enc: Pick<EncounterView, "intentsHidden" | "mech">, over?: Over): Intent | null {
  if (enc.intentsHidden || e.intentHidden === true) return { chips: [], unread: true };
  const ban = banOf(e, enc);
  if (ban !== undefined) return { chips: [{ glyph: `no-${ban.kind}`, n: ban.hits, times: 1, tip: `Each ${KIND_WORD[ban.kind].one} you play hits you for ${ban.hits}.` }], unread: false };
  if (holdsBlows(e)) return null;
  if (e.intent === null) {
    // The Gatehouse Clock makes no move: what it strikes is all that stands over it.
    const stands = standsChips(e, enc);
    return stands.length === 0 ? null : { chips: stands, unread: false };
  }
  const i = e.intent;
  // What this one takes, not what is taken: of two Magnets the first has it all.
  const spare = (enc.mech as Partial<FightMech> | undefined)?.line?.ride.collectors?.reduce((n, c) => n + (c.foe === (e.uid as number) ? c.n : 0), 0) ?? 0;
  const grows = (enc.mech as Partial<FightMech> | undefined)?.line?.grows?.find((g) => g.uid === (e.uid as number));
  const does = partsOf(i), first = does.findIndex((p) => p.part === "hit");
  // Each of the Pay Wagon's men comes for his pay and for nothing else: that it is coin too is in the words of his hit, and no sign on every one of them.
  const blow = (c: IntentChip): IntentChip => (c.glyph === "hit_coin" && has(e, "back_pay") ? { ...c, glyph: "hit" } : c);
  // Her Block stops all of his hit, so that he does something else: its sign stands beside the hit.
  const sign = over !== undefined ? over.sign : (enc.mech as Partial<FightMech> | undefined)?.line?.ride.signs?.filter((s) => s.foe === (e.uid as number)).map((is) => ({ is, pale: false }))[0];
  if (sign !== undefined) return { chips: [...standsChips(e, enc), ...i.parts.flatMap((p) => (p.part === "hit" ? [blow(chipOf(p, i, e, over, spare, !e.justIn))] : [])), { glyph: sign.is.does, n: null, times: 1, tip: sign.is.says, ...(sign.pale ? { later: true as const } : {}) }], unread: false };
  // Nobody is hurt yet, and with a line up somebody may be before he gets to it: what he then takes back of it is said with the rest of the move.
  const heals = i.parts.some((p) => (p.part === "mend" || p.part === "heal") && givesNothing(p)) && ((enc.mech as Partial<FightMech> | undefined)?.line?.cards.length ?? 0) > 0 ? mendsBy(e, i.name)?.say.replace(/\.$/, ", if hurt by then.") : undefined;
  // The first sign has the name of his move, and the rest of them only what they are.
  const names = e.justIn ? -1 : does.findIndex((p) => !callsNobody(p));
  const stands = standsChips(e, enc), chips = [...stands, ...(i.hesitate ? [stilledBy(e, enc) ?? LOST_CHIP] : []), ...does.flatMap((p, k) => {
    const his = callsNobody(p) ? [] : [blow(chipOf(p, i, e, over, spare, k === names))].map((c) => (heals === undefined || k !== 0 ? c : { ...c, tip: `${c.tip} ${heals}` })).map((c) => (k === Math.max(names, 0) ? { ...c, tip: c.tip + readyFor(e, enc) } : c)), next = grows === undefined || p.part !== "hit" || k !== first ? null : growsChip(grows, p.hits, i.name);
    return next === null ? his : grows!.soon ? [...his, next] : his.map((c) => ({ ...c, tip: `${c.tip} ${next.tip}` }));
  })];
  // A foe just in sits out the coming turn (core rule 54): its move shown is the one after. A waiting mark stands first
  // and each chip says so, so it is not read as this turn's hit (T7 r1 p1 fixer, 2026-12-15; the first-timer's found 10). How he stands there is so already.
  if (!e.justIn) return { chips: sparesOnce(chips), unread: false };
  const his = waitOf(e, enc);
  return { chips: sparesOnce([his === null ? WAITS_CHIP : { ...WAITS_CHIP, n: his.n, tip: his.says }, ...chips.map((c) => (c.glyph === "spares" || stands.includes(c) ? c : HITS.has(c.glyph) ? { ...c, later: true as const, tip: comesNext(c, his) } : { ...c, tip: `${his?.then ?? "Next turn:"} ${lower(c.tip)}` }))]), unread: false };
}

/** What one who waits will hit her for: the number first and once, then what else his hit does. */
function comesNext(c: IntentChip, his: ReturnType<typeof waitOf>): string {
  const says = `${his?.when ?? "Next turn"} ${his === null ? "it" : "he"} hits for ${(c.n ?? 0) * c.times}`, bare = `${c.n} damage`;
  if (c.times !== 1 || !c.tip.startsWith(bare)) return `${says}. ${c.tip}`;
  const rest = c.tip.slice(bare.length);
  return rest.startsWith("; ") ? `${says}. ${upper(rest.slice(2))}` : `${says}${rest}`;
}

/** What a move heals, whoever is hurt by then: the page's own sign counts only what somebody has lost. */
function mendsBy(e: EnemyView, name: string): Pick<Meant, "n" | "say"> | null {
  const does = game.content.enemies[e.enemy]?.pattern.actions.find((a) => a.name === name)?.effect ?? [];
  const op = opsIn(does).find((o) => o.op === "mend");
  if (op === undefined || typeof op.amount !== "number") return null;
  const whom = op.target.sel === "named" ? `every ${game.content.enemies[op.target.enemy]!.name}` : "itself";
  return { n: op.amount, say: `Heals ${whom} for ${op.amount}.` };
}

/**
 * What a foe's signs say of its next move, for the wiki's tables of turns, which stand under the rules of the foe and of
 * the place: so a hit leaves the foe's rules out, and what a place has standing on a foe is no part of his turn.
 */
export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === foe) : undefined;
  if (o.screen.view !== "encounter" || e === undefined) return null;
  const name = e.intent?.name ?? "", rules = ` ${traitWords(e)}`;
  const stands = (tip: string): boolean => (e.traits ?? []).some((t) => tip.startsWith(`${t.name}. `));
  // The turn after is the table's next row.
  const ready = readyFor(e, o.screen);
  return meantOf((intentOf(e, o.screen)?.chips ?? []).map((c) => (ready === "" ? c : { ...c, tip: c.tip.replace(ready, "") })), name, ({ glyph, n, times, tip }) => {
    if (glyph === "spares") return e.intent?.hesitate === true ? { n: null, say: "Does nothing this turn." } : { n: null };
    if (stands(tip)) return null;
    if (glyph === "mend") return { tone: "quiet", ...mendsBy(e, name) };
    if (!(glyph === "hit" || glyph === "hit_coin" || glyph === "cue")) return glyph === "armour" ? { tone: "quiet" } : {};
    if (n === null || n === 0) return null;
    // Who has just come in hits her a turn later, and his words begin with when (`comesNext`): nothing of it is taken in this one.
    if (e.justIn === true) return { say: tip.replace(rules, "") };
    // "7 damage, counting the 2 Ridden it will have by then; doubled if you ride."
    const more = /^[^,;]*?damage(?:, (?:twice|\d+ times))?(?:, ([^;]*))?(?:; (.*))?$/.exec((tip.startsWith(`${name}: `) ? tip.slice(name.length + 2) : tip).replace(rules, "").replace(/\.$/, ""));
    const words = [more?.[1], ...(more?.[2]?.split("; ") ?? [])].filter((x) => x !== undefined && !x.endsWith("as hard")) as string[];
    return { hurts: "you", tone: "hurts", say: [hitsYou(n, times), ...words.map((x) => `${upper(x)}.`)].join(" ") };
  }).map((m) => {
    if (e.justIn !== true || !HITS.has(m.glyph)) return m;
    // Regression (2026-12-31): a plain hit of somebody who only watches was still counted as taken in the turn he watches.
    const { hurts: _, tone: __, ...later } = m;
    return { ...later, glyph: "grows", n: (m.n ?? 0) * m.times, times: 1 };
  });
}

/** One sign says that he doesn't hit her, for however many reasons: the one that names no turn he will hit on, or else the first. */
function sparesOnce(chips: readonly IntentChip[]): IntentChip[] {
  const says = chips.filter((c) => c.glyph === "spares"), kept = says.find((c) => c.n === null) ?? says[0];
  return chips.filter((c) => c.glyph !== "spares" || c === kept);
}

/** Velvet stopped at 1, from the blow that does it on: she hangs there whatever the badge over her still says. */
function heldNow(e: EnemyView, v: View | null): boolean {
  const hp = v?.encounter?.enemies.find((x) => x.uid === e.uid)?.hp ?? e.hp;
  return e.enemy === foe("velvet") && hp > 0 && hp <= lineTuning(game).velvetFloor;
}

/** The Cook has no pot before him and none on its way: he knows it, and it is in his face (the shell's cinema/figure/features.ts). */
const bare = (e: EnemyView, enc: Pick<EncounterView, "mech">, hard: boolean): boolean => {
  const trick = (enc.mech as Partial<FightMech> | undefined)?.line?.spot.trick;
  return e.enemy === "cook" && trick?.key === "a2-boss" && trick.n === 0 && trick.on[0]! >= POT.pots[+hard]!;
};
/** Her landing has met whoever it is on, as the page shows him by now. */
const metBy = (enc: EncounterView, m: Pick<Parameters<SceneOf>[0], "landed" | "view">): boolean => {
  const on = m.landed?.foe ?? null, was = enc.enemies.find((e) => (e.uid as number) === on), now = m.view?.encounter?.enemies.find((e) => (e.uid as number) === on);
  return was !== undefined && (now === undefined || now.hp < was.hp || now.block < was.block);
};
/**
 * What the Gunner makes of her first landing at The Proving Ground, which goes through so many of his plates (the shell's cinema/figure/idles.ts `MANNERS`): he
 * weighs a line that has one; none for what it was, and he has seen enough; all there are, and he is pleased, as nobody has seen him in
 * thirty years. He knows as she lands, and not once the turn is over.
 */
export const writes = (enc: EncounterView, m: Pick<Parameters<SceneOf>[0], "landed" | "view" | "obs">): Readonly<Partial<Record<Manners, 1>>> => {
  const has = (enc.mech as Partial<FightMech> | undefined)?.line?.spot.trick, trick = (metBy(enc, m) ? mechOf(m.obs)?.line.spot.trick : undefined) ?? has;
  if (has?.key !== "a3-review" || trick?.key !== has.key) return {};
  const stars = trick.things["stars"] ?? 0;
  if (trick.state === "open") return stars > 0 ? { weighs: 1 } : {};
  return stars >= 1 ? { praises: 1 } : stars === 0 ? { enough: 1 } : {};
};
/** Whether he stands there for all to see that he is about to make the move he shows. */
const showsMove = (e: EnemyView, enc: Pick<EncounterView, "intentsHidden" | "mech">): boolean =>
  e.intent !== null && !e.intent.hesitate && !e.justIn && banOf(e, enc) === undefined && intentOf(e, enc)?.unread !== true && !e.intent.parts.some((p) => p.part === "hit" && p.hits === 0);
/** What he will make his next move with (blows.ts `withOf`), as far as the badge over him shows that move for their next turn: he stands ready for it. One whose hit is held back this turn stands as ever, and gets ready as soon as something she does brings it on. */
function readyWith(e: EnemyView, enc: Pick<EncounterView, "intentsHidden" | "mech">): string | undefined {
  if (!showsMove(e, enc)) return undefined;
  const { action } = e.intent!, act = game.content.enemies[e.enemy as keyof typeof game.content.enemies]?.pattern.actions.find((a) => a.id === action);
  return act && withOf(act);
}

/** One of the gods' own who does nothing for more than the one turn everybody just in does (`DaemonView.waits`): how many of their turns go by, and the turn he begins on. Null for any other foe. */
function waitOf(e: Pick<EnemyView, "uid">, enc: Pick<EncounterView, "mech"> & Partial<Pick<EncounterView, "turn">>): { readonly n: number; readonly says: string; readonly when: string; readonly then: string } | null {
  const n = (enc.mech as Partial<FightMech> | undefined)?.debt?.daemons.find((d) => d.uid === (e.uid as number))?.waits ?? 0, turn = Math.max(1, enc.turn ?? 1) + n;
  return n < 2 ? null : { n, says: `He does nothing until turn ${turn}.`, when: `On turn ${turn}`, then: `On turn ${turn}:` };
}

/** A just-in foe's chips open with this: what it does now, before the move it shows. */
const JUST_IN = "Just in: it does nothing this turn. Next turn:";

/** A foe who has lost its turn already, before hers is over, or would by the end of hers that is pointed at. */
export const LOST_CHIP: IntentChip = { glyph: "spares", n: 1, times: 1, tip: "It has lost its turn." };

/** One who does nothing this turn by the place's own rule has lost none: the same sign, with the sentence of the place. `lost`: no end of the turn leaves him his, and only what the place says of that very thing is said (`stillSays`). */
export function stilledBy(e: Pick<EnemyView, "enemy">, enc: Pick<EncounterView, "mech">, lost = false): IntentChip | null {
  const trick = (enc.mech as Partial<FightMech> | undefined)?.line?.spot.trick, whom: readonly string[] = trick?.state === "open" ? (rowOf(trick.key)?.stills ?? []) : [];
  const says = trick == null || !whom.includes(e.enemy as string) ? undefined : (rowOf(trick.key)!.stillSays ?? (lost ? undefined : trick.says));
  return says === undefined ? null : { ...LOST_CHIP, tip: says };
}

/** The mark a just-in foe's intent opens with: it waits this turn. */
const WAITS_CHIP: IntentChip = { glyph: "spares", n: 1, times: 1, tip: "Just in: it does nothing this turn." };

/** His move in words: the engine's own, or the chips' where riding makes another number of his hit or a part of it comes to nothing. */
const moveSays = (i: IntentView, over: Over | undefined): string => (over?.ride === undefined && over?.falls === undefined && !i.parts.some((p) => givesNothing(p) || (p.part === "hit" && p.flags?.includes("cue") === true)) ? `${i.text}.` : partsOf(i).map((p, k) => chipOf(p, i, {}, over, 0, k === 0).tip).join(" "));

/** A foe's plate: its numbers as presented, its statuses and what it holds of hers, its intent, and its next move behind the hover. */
/**
 * A foe's plate. `phone`: whose one of the gods' is has no chip of its own there but is said with his health: on a phone each chip
 * is a tap's press area, and a narrow plate wrapped to three rows (T7 r5, the verifier's finding 1).
 * `back`: a press on him lands there, and this is whose blow comes back for it (`hitsBackFor`): said in the place of what he
 * means to do as things stand.
 */
export function foePlate(e: EnemyView, enc: EncounterView, v: View | null, mech: FightMech | null, gods: Gods, seized: readonly Seized[] = [], phone = false, over?: Over, left: Left | null = null, back?: string): PlateModel {
  const p = v?.encounter?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const intent = intentOf(e, enc, over);
  // What he does next and each thing he is good for begins a line: all of it in one was the longest text of the game, read three times (a stranger's last fight, 2027-01-01).
  // A foe just in waits out their next turn (T7 r2, first-timer 11: the plate said "Next: Hook 6" under his waiting mark).
  const next = back !== undefined ? ` Land on him and ${back}.` : e.intent === null || banOf(e, enc) !== undefined || holdsBlows(e) ? "" : intent?.unread === true ? " Its next move is hidden." : e.justIn ? ` ${waitOf(e, enc)?.then ?? JUST_IN} ${e.intent.text}.${readyFor(e, enc)}` : `\nNext: ${moveSays(e.intent, over)}${readyFor(e, enc)}`;
  // A landing that fells him has no blow of his after it: his two are not said beside it.
  const falls = left?.falls === true;
  const traits = traitWords({ traits: (e.traits ?? []).filter((x) => !(falls && HOLDS_BLOWS.has(x.id)) && (!SIGNED.has(x.id) || STANDS[x.id] === "health" || STANDS[x.id] === "unreached") && !(back !== undefined && SIZES.has(x.id))) }, undefined, "\n");
  // One of the gods' says what sends him home.
  const due = gods.daemons.find((d) => d.uid === (e.uid as number)), god = phone ? daemonGod(e.enemy as string) : null;
  return {
    figure: FIG.foe(e.uid as number),
    hp,
    maxHp: e.maxHp,
    block: p?.block ?? e.block,
    owner: "enemy",
    statuses: [...statusChips(p?.statuses ?? e.statuses).map((c) => dances(c, mech)), ...holdsChips(e, seized, mech, phone)],
    intent,
    tip: `Health ${hp} of ${e.maxHp}.${god === null ? "" : ` ${collectsFor(god, forDebt(mech, e.uid as number))}`}${barLine(left)}${next}${due === undefined ? "" : ` ${due.asks} That sends ${due.bodies > 1 ? "one of them" : "him"} home.`}${traits === "" ? "" : `\n${traits}`}`,
    page: foePage(e.enemy as string),
  };
}

/**
 * Where of two only one hits her a turn: whose blow comes back once she has landed on this one, for his words while a press on
 * him does that. Regression (2026-12-24, somebody new, five fights): his words said "Next: Swing 12", which stood until she
 * landed, and 18 or 21 came from the other.
 */
export const hitsBackFor = (turn: LineTurn | null, uid: number, presses: End | null): string | undefined => (turn?.oneBlow?.includes(uid) === true ? presses?.trick?.then : undefined);

/** Who he is under the pointer: a man of the Collector's by whose he is as well, and so a giant of the Cook's where the act ends on him (`cooks`, stop-figure.tsx `endsOnTheCook`), which the map says of them too; anybody else by his name, his own where two of a kind have one each. */
export function whoHeIs(e: Pick<EnemyView, "enemy" | "name" | "cast">, cooks: boolean): string {
  const party = weightOf(e.enemy as string) === "boss" ? null : partyOf(e.enemy as string);
  return party === "keepers" || party === "troupe" ? `${castName("boss-3")}'s ${e.name}` : party === "brutes" && cooks ? `The Cook's ${e.name}` : (e.cast ?? e.name);
}

/**
 * A foe's wiki page (the wiki's `e:<foe id>`): a click on its plate or its figure opens it (LN496; T7 r5 p1, looker-rules
 * 1: every foe's plate and figure opened nothing, though the wiki holds a page for each). The shell shows no way to a
 * page the build's wiki lacks.
 */
export const foePage = (enemy: string): string => `e:${enemy}`;

/** Her own page: her health, what it is and how the run ends at 0 (the game's `health` term; LN496). */
export const HERO_PAGE = "t:health";

