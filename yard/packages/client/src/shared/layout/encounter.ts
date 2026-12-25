// The encounter screen's rectangles (SPEC §5.2, §5.3, §5.5): the 1440 by 900
// and 1024 by 768 tables, interpolated by `between`, the crowding rules for
// enemies and the hand, the case band's panel, and the whole-picture stage.
// Pure, so tests check that no two regions overlap at every size and count the
// spec names.
//
// The stage (the maintainer's ruling, 2026-12-03): "a background is shown
// whole, behind the whole encounter screen, with the characters' heads at about
// 40% of its height and their feet at about 82%, and the hand of cards over its
// bottom edge." The picture is the screen's width at its own 16:9 shape. The
// screen stacks, top to bottom: the run bar and the case band (one panel of
// tiles at the top left, one tile tall, ui-v2 D9; audit 5.3 C2), the intent lane,
// the figures, their plates under their feet, and the hand. Where the picture's
// full height leaves no room for the plates above the hand (1440 by 900, 1280 by
// 720), its top rises above the screen by what is missing, never its bottom or
// its sides, and never more than 12% of it (the maintainer's ruling, 2026-12-03,
// replacing "shown whole": "the picture keeps its full width and its bottom, and
// up to 12% of its top may stand behind the run bar and case band").
// A box wider than 1440 is as tall as before, so its picture, and everyone on it, is larger by the same share and its
// top goes higher: 19% of it at 1728 by 934. The hand's row takes the added width, and the spend slots and END TURN
// keep to the right edge.
//
// The lane under the case band is one intent chip tall (ui-v2 D1: an intent is a
// symbol and a number, no sentence), and no head of the detective's height
// stands in it, so each figure's chips stand over its head. A big enemy's head
// may rise into the lane, up to its top, and that enemy's chips then stand
// beside its head (the maintainer's ruling, 2026-12-03): the chips are laid
// round every head in the lane. A figure shorter than the detective (a rat)
// has its chips over its own head, under the lane. In a fight whose case can
// bring an enemy taller than that room allows, every figure is drawn shorter
// as one, by at most an eighth, so the big one stands nearer its story size.

import type { AugiePose, Mark } from "@yard/core";
import type { Frame, Point, Rect } from "./screens.ts";
import { between, bottom, rect, right, spare } from "./screens.ts";
import { STAGE, markLift, seatAt, standAt } from "./stand.ts";
import { skin } from "../theme/skin.ts";
import type { TextSize } from "../theme/text.ts";
import { textPx } from "../theme/text.ts";
import { phoneEncounterLayout } from "./encounter-phone.ts";
import { hisPlaces } from "./his.ts";

export { STAGE } from "./stand.ts";

export type EncounterCounts = {
  /**
   * Each enemy on the board, in order: its story height as a share of the detective's (layout/figures.ts
   * `heightShare`: Big Sal 1.2, the Peacoat 1.5, a rat 0.4).
   */
  readonly heights: readonly number[];
  /** Where an enemy who sits over the floor has his seat, in the order of `heights`; null for one who stands on it. */
  readonly seats?: readonly (Mark | null)[];
  /** The tallest share among every enemy the case can bring (layout/figures.ts `tallestOfCase`), so a fight keeps one scale. */
  readonly tallest: number;
  readonly hand: number;
  readonly spendSlots: number;
  /**
   * Where Augie stands: the spot of the step he last worked (core's `stage.augie.at`; encounter v2 2.6, ui-v2 D14). The
   * owner, 2026-12-04 (BRIEF 5.4): "the characters will need to change their positions relative to what they're doing."
   */
  readonly augie: Mark;
  /** The pose he stands in there (core's `stage.augie.pose`): how far he reaches toward the enemies (`AUGIE_AHEAD`). */
  readonly pose?: AugiePose;
  /**
   * The scale the stage drew the enemies' row at (`rowFit`, from the art's own reach; 1 when they fit), so the chips,
   * the line and the aim stand by the figures as drawn (screen look 1, defect 11: in a crowded row the faces stood
   * lower than the screen thought). The stage reports it (stage/fit.ts); 1 until it has.
   */
  readonly rowK?: number;
  /** How much of the floor between them the enemies' row has crossed, 0 to 1 (a room rule's `near`: dummies who walk while nobody looks). */
  readonly near?: number;
  /** How many lots of enemies have come into the emptied room before those who stand there (shared/app/store.ts `KnownEnemy.floor`): they take other places than the last. */
  readonly floor?: number;
  /**
   * The run carries the last act's kit (rule 189): the phone's fight bar draws its four slots beside the relics, and
   * takes that much more of the top strip from the case band (encounter-phone.ts).
   */
  readonly kit?: boolean;
  /** A step is bought with money here: on a phone the purse stands in the top strip too, beside what he keeps (encounter-phone.ts). */
  readonly purse?: boolean;
  /** On a phone the photograph of whoever tells the run stands there too, beside the sign of his relics (His.tsx `photoOnPhone`). */
  readonly photo?: boolean;
  /** Which cards of the hand stand up, in its order: they serve the open step. */
  readonly stands?: readonly boolean[];
  /** How many things he keeps, at the top right beside the tabs. */
  readonly kept?: number;
  /** How many lines the list of what the case pays has under the band (Says.tsx `payLines`); none on a phone. */
  readonly pays?: number;
  /** The odd rule's words while its slip lies under the band (Says.tsx); none after the first turn, and none on a phone. */
  readonly says?: string;
  /** How large he has the words: the slip's letters. */
  readonly text?: TextSize;
  /** A band plays (Tune.tsx): on a phone its sign hangs first under the file. */
  readonly tune?: true;
  /** How many people owe you one: each a calling card (Favors.tsx). None: no ground is kept for them. */
  readonly owed?: number;
  /** How many Habits are in play: on a phone they and the calling cards share one margin. */
  readonly inPlay?: number;
  /** Where whoever stands by is: the cards in play don't lie over them. */
  readonly by?: readonly Mark[];
};

/** A calling card's row and the gap under it, its widest, and the heading over the lot, at u = 1; and the least a row is drawn at, in pixels. */
export const OWED = { row: 32, gap: 4, w: 172, head: 22, least: 24 } as const;
/** The IN PLAY rail: a card's height with the gap under it. */
export const RAIL = { row: 32 } as const;
/** How far before the detective's reach it stands where it has no room over his head: some of his poses hold a hand out. */
const CLEAR_OF_HANDS = 32;

/** The list of what the case pays, under the band: a line's height, the gap between two, its padding, and how far under the band it hangs, clear of the steps' tabs or with none there. */
export const PAYS = { line: 22, gap: 3, pad: 6, tabs: 34, bare: 8 } as const;

/**
 * The slip the odd rule comes on (Says.tsx): its letters' size, at u = 1 and on a phone, and there the least; in parts of that about how wide
 * a letter is, how many a row of wide ones holds fewer, how tall a row, how much taller the rule's own sign makes the one it stands in, and the margins; its widths, the narrowest
 * first, and how far in from the band's edge it lies.
 */
export const SLIP = { size: 22, phone: 15, least: 12, wide: 0.48, spare: 2, row: 1.22, sign: 0.3, side: 0.7, foot: 0.5, widths: [390, 470, 560, 660, 780, 920], in: 10 } as const;

/** How many rows words take where a row holds `letters` of them: a word goes whole to the next, and "\n" begins one. */
export const rowsOf = (words: string, letters: number): number =>
  words.split("\n").reduce((rows, line) => {
    let at = 0;
    for (const { length } of line.split(" ")) {
      if (at > 0 && at + 1 + length <= letters) at += 1 + length;
      else {
        rows++;
        at = length;
      }
    }
    return rows;
  }, 0);

/** The fewest letters a row has to hold for the words to stand in so many rows, none of them cut. */
export function lettersIn(words: string, rows: number): number {
  let letters = Math.max(...words.split(/\s/).map((w) => w.length));
  while (letters < words.length && rowsOf(words, letters) > rows) letters++;
  return letters;
}

/**
 * About how tall the slip is with its words at a width, `top` of it blank under the band's own tabs. Regression (2026-12-24, the pictures of
 * this change): reckoned by the count of its letters it came out a row taller in a narrow place, and at the Mayor's his men's signs lay on it.
 */
export const slipTall = (words: string, w: number, size: number, top: number): number => top + (rowsOf(words, (w / size - 2 * SLIP.side) / SLIP.wide - SLIP.spare + 1e-6) * SLIP.row + SLIP.sign + SLIP.foot) * size;

export type EncounterLayout = {
  /** The symbols' scale (ui-v2 section 8: `u = max(0.8, min(W/1440, H/900))`): an intent chip is 42u tall. */
  readonly u: number;
  /** Laid out for the phone form (encounter-phone.ts): the hand is a row of tabs, the strip holds the band and the bar. */
  readonly phone?: true;
  readonly runBar: Rect;
  /** How what he keeps lies in it; none on a phone, where the first stands for all. */
  readonly kept?: KeptAt;
  /** The strip under the run bar that the case band's panel and its on-fill tabs stand in: no head rises into it. */
  readonly caseBand: Rect;
  /**
   * The case band's panel (ui-v2 D9): its top-left corner, its widest (a band wider than this is drawn smaller, never
   * taller), and its height with a tray in it. Its tiles are laid out by the page, left to right.
   */
  readonly band: Rect;
  /** The whole screen: the stage's canvas, behind everything. */
  readonly backdrop: Rect;
  /** Where the background picture is drawn: the screen's width at the plates' shape; its top may sit above the screen. */
  readonly picture: Rect;
  /** The band the figures act in, from the case band to the hand: where a card dropped plays. */
  readonly stage: Rect;
  readonly inPlay: Rect;
  /** The calling cards of those who owe you one, the first at the foot, and the heading over them; empty and null with none. */
  readonly favors: readonly Rect[];
  readonly favorsHead: Rect | null;
  /** The stage between Augie's reach and the enemies' row, from the case band to the bottom band: the inspect panel's column. */
  readonly midStage: Rect;
  /** The stage's two clear columns from the case band to the bottom band: between Augie's reach and the enemies' row, and behind him. */
  readonly asides: { readonly ahead: Rect; readonly behind: Rect };
  /** The Scene's chips in the lane, between Augie's reach and the enemies' row: its intent and a wave's tell (rules 49, 179). */
  readonly scene: Rect;
  readonly intentLane: Rect;
  /** Augie's feet at his spot, and his height there: the detective's (`figureH`), smaller on a raised spot (layout/stand.ts). */
  readonly augie: { readonly feet: Point; readonly height: number };
  /** Where Augie's back stands (his idle's reach left of his feet): what stands in the left margin stops short of it. */
  readonly augieBack: number;
  /** The fight line: the y every enemy's feet, and Augie's on an unraised spot, stand on (the picture's 82%). */
  readonly floor: number;
  /**
   * The detective's idle height on the fight line: the ruling's 40% to 82% of the picture, or less where the lane needs
   * the room. Every figure's size is a share of it.
   */
  readonly figureH: number;
  readonly enemySlots: readonly Rect[];
  readonly enemyFeet: readonly Point[];
  /** Each enemy's idle height on screen, before a crowded row's fit (`rowFit`) shrinks the row: what the stage draws from. */
  readonly enemyHeights: readonly number[];
  /** Each enemy's height as the stage draws it, after the row's fit (`EncounterCounts.rowK`): what stands over and beside it reads this. */
  readonly enemyDrawn: readonly number[];
  /** Each enemy's head where it rises into the intent lane, or null for one under the lane: what the chips stand clear of. */
  readonly heads: readonly (Rect | null)[];
  /** The picture's height on screen: the stage unit every figure's manifest height is a share of. */
  readonly unit: number;
  /** The highest a head of the detective's height or less stands: under the whole intent lane. */
  readonly ceiling: number;
  readonly enemyPlates: readonly Rect[];
  /** Each enemy's intent chips: the stretch they may take and the line they stand on (`ChipSlot`). */
  readonly chips: readonly ChipSlot[];
  readonly playerPlate: Rect;
  /** On a phone, the slip with his health; on the desk it lies on his plate. */
  readonly health?: Rect;
  readonly bottom: Rect;
  readonly leftColumn: Rect;
  readonly hand: Rect;
  readonly handCards: readonly Rect[];
  /** How high a card under the pointer stands: under his health, whether it stood up before or lay low. */
  readonly raisedTop: number;
  /** And how wide it is there. */
  readonly raisedW: number;
  readonly card: { readonly w: number; readonly h: number };
  readonly clip: Rect;
  readonly clipSlots: readonly Rect[];
  /** Where he can spend more cards than lie side by side: the one place they are let go on, where each lies as a slip of its symbols (`slipRects`). */
  readonly slips?: Rect;
  /** One spend slot's size, for `spendSlotRects`. */
  readonly spendSlot: { readonly w: number; readonly h: number };
  readonly endTurn: Rect;
};

/** Every top-level region by its `data-region` name, for `__yard.layout()` and the overlap test. */
export function namedRegions(l: EncounterLayout): Record<string, Rect> {
  const out: Record<string, Rect> = {
    "run-bar": l.runBar,
    "case-band": l.caseBand,
    stage: l.stage,
    "in-play": l.inPlay,
    scene: l.scene,
    "intent-lane": l.intentLane,
    "player-plate": l.playerPlate,
    "left-column": l.leftColumn,
    hand: l.hand,
    clip: l.clip,
    "end-turn": l.endTurn,
  };
  l.enemyPlates.forEach((r, i) => (out[`enemy-plate-${i + 1}`] = r));
  return out;
}


/**
 * Four to six enemies (worked out 2026-12-03, notes/client-stage-b.notes.md): centres evenly from 0.48 to 0.92 of the
 * width, so the slots stay 0.088 of the width at six (90 px at 1024, a plate of 82) and the first leaves the gap
 * after Augie for the Scene's chips and the played card. The row is then shrunk as one (`rowFit`) until no two
 * neighbours overlap by more than a fifth of the narrower.
 */
export const CROWD = { from: 0.48, to: 0.92 } as const;

/** A figure on the enemies' row at its own scale: its feet's x, and how far it reaches left and right of them. */
export type RowFigure = { readonly x: number; readonly left: number; readonly right: number };

/** Neighbours may overlap by this share of the narrower figure. */
export const ROW_OVERLAP = 0.2;

/**
 * The one scale for the enemies' row, 1 when they fit: the largest at which no two neighbours overlap by more than
 * a fifth of the narrower. A figure's reach is lopsided (a rat's body runs far ahead of its feet), so each pair is
 * measured, not each width against its slot.
 */
export function rowFit(row: readonly RowFigure[]): number {
  const by = [...row].sort((a, b) => a.x - b.x);
  let k = 1;
  for (let i = 1; i < by.length; i++) {
    const a = by[i - 1]!;
    const b = by[i]!;
    const reach = a.right + b.left - ROW_OVERLAP * Math.min(a.left + a.right, b.left + b.right);
    if (reach > 0) k = Math.min(k, (b.x - a.x) / reach);
  }
  return Math.max(0.05, k);
}

/**
 * The enemies' centres as shares of the width; the first at `clear` or right of it, the row then drawn together toward
 * its right end (screen look 3, defect 8, 2026-12-05: with four in a row the first stood 0.14 of the width from Augie, and
 * his boot or jab landed in that enemy's face). `near`: how much of the way from there to `clear` the whole row has come.
 * `floor`: one or two who come into the emptied room leave free the one of the three places where the last man fell, and
 * one alone keeps his feet off the head he lies with that way. Nobody rises out of him (2026-12-24).
 */
export function enemyCentres(n: number, clear = 0, near = 0, floor = 0): number[] {
  if (floor > 0 && near === 0 && (n === 1 || n === 2)) {
    const [first, second, third] = enemyCentres(3, clear) as [number, number, number];
    const odd = floor % 2 === 1;
    return n === 1 ? [odd ? second + (third - second) / 5 : first] : odd ? [second, third] : [first, third];
  }
  const base = n <= STAGE.enemyX.length ? STAGE.enemyX.slice(0, n) : Array.from({ length: n }, (_, i) => CROWD.from + (i * (CROWD.to - CROWD.from)) / (n - 1));
  const from = base[0];
  const to = base[base.length - 1];
  if (from === undefined || to === undefined) return base;
  if (clear <= from) return clear === 0 || near === 0 ? base : base.map((x) => x - near * (from - clear));
  const start = Math.min(clear, ROW_FROM_MAX);
  return n === 1 ? [start] : base.map((x) => start + ((x - from) * (to - start)) / (to - from));
}

/**
 * Where the first enemy's plate begins, which the detective's keeps clear of: in an emptied room, and once it has been
 * emptied (`floor`), where the first of the row had his. Regression (2026-12-24): on a phone the detective's bar grew over
 * the bar of the man just beaten as it went out.
 */
export function firstPlate(plates: readonly Rect[], plateW: number, width: number, clear: number, floor = 0): number {
  const first = plates[0]?.x ?? width;
  return plates.length > 0 && floor === 0 ? first : Math.min(first, enemyCentres(1, clear)[0]! * width - plateW / 2);
}

/** The width each enemy's slot takes, as a share of the width: the spacing of the centres (as `enemyCentres` lays them). */
export function slotShare(n: number, clear = 0): number {
  const c = enemyCentres(Math.max(2, n), clear);
  return c[1]! - c[0]!;
}

/** The room left between Augie's reach and the first enemy's, at u = 1, so the two read as two figures squaring up. */
export const ROW_CLEAR = 20;

/** The furthest right a row's first enemy is moved to keep clear of Augie: past it the row would crowd the right edge. */
const ROW_FROM_MAX = 0.64;

/** How far Augie's idle reaches left and right of his feet, as shares of the width (style B's idle at 1440: 59 and 80 px). */
export const AUGIE_REACH = { left: 0.041, right: 0.056 } as const;

/**
 * How far each pose reaches ahead of his feet, toward the enemies, as a share of the width at the ruling's height:
 * measured 2026-12-05 on style B's finals (B-frozen-1205, `look` on B-frozen-1205c), each pose's alpha from the anchor
 * at the idle's scale (the idle's 172 texture px is AUGIE_REACH's 0.056). The force pose's shove and the boot's kick
 * reach furthest. A pose painted facing left reaches right no further than its twin (lips.left 0.075, force.left
 * 0.092, boot.left 0.084, book.left 0.055, lens.left 0.075), but look.left 0.064, which `look` carries.
 */
export const AUGIE_AHEAD: Readonly<Record<AugiePose, number>> = { idle: 0.056, boot: 0.096, lens: 0.075, look: 0.064, lips: 0.092, key: 0.095, book: 0.055, drink: 0.066, hurt: 0.079, force: 0.121 };

/**
 * How far the first enemy reaches toward Augie, as a share of the detective's height (times the enemy's own height
 * share when it is taller): measured on the same finals, an idle's alpha ahead of its anchor, from the Mack's 0.19 and
 * a Pickpocket's watch held out (0.26) to the Mugger's 0.29 and the Jungle Buzzard's crouch (0.26 of a man); a rat's long
 * body runs 1.14 of its own height ahead, about 0.29 of a man's.
 */
export const ENEMY_AHEAD = 0.3;

/**
 * An enemy's head as shares of its drawn height, with room to spare: how far it reaches ahead of its feet (every enemy
 * faces left, toward the detective), how far behind, and how deep it stands from the top. Measured 2026-12-03 on style
 * B's finals, the idle's top 15%: Big Sal 0.078 ahead and 0.105 behind, the Peacoat 0.059 and 0.126, the Butler 0.033
 * and 0.09, a Goon 0.062 and 0.127.
 */
export const HEAD = { ahead: 0.09, behind: 0.14, deep: 0.15 } as const;

/** In a fight with a big enemy every figure is drawn at most this much of the ruling's height (an eighth shorter). */
export const BIG_SHRINK = 0.875;

/** The most of the picture's top that may stand above a screen up to 1440 wide (the maintainer's ruling, 2026-12-03). */
export const MAX_TOP_CUT = 0.2;

/** The Scene's chips stand ahead of Augie unless that gap is narrower than this at u = 1 (one chip and its margin). */
export const SCENE_MIN = 120;

/** The room between two chip stretches, and between a stretch and a head in the lane. */
const BUBBLE_GAP = 4;
/** A stretch that slides along the lane keeps this share of a slot's stretch over its own enemy's feet. */
const OVER_FEET = 0.1;
/** A big enemy's chips go on the far side of its head when the side it faces cannot give them this share of a slot's stretch. */
const BIG_BUBBLE_MIN = 0.5;
/** No stretch is made narrower than this share of a slot's; past it a stretch of lane is shared out evenly. */
const SPLIT_FLOOR = 0.4;

/** An intent chip's height at u = 1 (ui-v2 D1, section 4: 42 px at 1440 by 900, 34 at 1024 by 768). */
export const CHIP_H = 42;

/** The symbols' scale for a frame (ui-v2 section 8). */
export const symbolScale = (f: Frame): number => Math.max(0.8, Math.min(f.size.w / 1440, f.size.h / 900));

/**
 * Where one enemy's intent chips stand: the stretch of x they may take, the y their row stands on (its foot; a row
 * that will not fit the stretch is drawn smaller, never taller), and how the row sits in the stretch: centred over
 * the feet at `over`, or against the big head beside it (`end`: the head on its right, `start`: on its left).
 */
export type ChipSlot = {
  readonly x: number;
  readonly w: number;
  readonly foot: number;
  readonly over: number;
  readonly align: "centre" | "start" | "end";
  /**
   * For a big head that rises into the lane, whose chips stand over it in the case band's strip: where they stand
   * beside the head instead, when the case band's panel is over it (the page measures that; ChipRow).
   */
  readonly beside?: ChipSlot;
};

/** A figure as the intent lane lays its chips: its feet's x, and its head's span where it rises into the lane, or null. */
type LaneFigure = { readonly x: number; readonly head: { readonly from: number; readonly to: number } | null };

type Span = { from: number; to: number };

/**
 * The chips' stretches along the lane, one per figure, as spans of x. With no head in the lane each is a slot's
 * width (`w`) over its feet. A head in the lane is room no stretch takes, and that enemy's own stretch stands against
 * it, on the side it faces (the left) or, when that side cannot give it `BIG_BUBBLE_MIN` of a slot, on the other.
 * Stretches that would overlap first slide apart, each keeping `OVER_FEET` of a slot over its own enemy's feet, then
 * give way to each other between their enemies; a stretch of lane too crowded for that is shared out evenly, in
 * order. No stretch crosses a head, another stretch, `from` or `to`.
 */
export function laneBubbles(from: number, to: number, w: number, figures: readonly LaneFigure[]): Span[] {
  // The heads in the lane, with room round them, merged where they touch; the stretches of lane between them.
  const blocks: Span[] = [];
  for (const h of figures.flatMap((f) => (f.head === null ? [] : [f.head])).sort((a, b) => a.from - b.from)) {
    const last = blocks[blocks.length - 1];
    if (last !== undefined && h.from - BUBBLE_GAP <= last.to) last.to = Math.max(last.to, h.to + BUBBLE_GAP);
    else blocks.push({ from: h.from - BUBBLE_GAP, to: h.to + BUBBLE_GAP });
  }
  const stretches: Span[] = [];
  let at = from;
  for (const b of blocks) {
    if (b.from > at) stretches.push({ from: at, to: b.from });
    at = Math.max(at, b.to);
  }
  if (to > at) stretches.push({ from: at, to });
  if (stretches.length === 0) stretches.push({ from, to });
  const away = (x: number, s: Span) => (x < s.from ? s.from - x : x > s.to ? x - s.to : 0);
  const nearest = (x: number) => stretches.reduce((best, s, i) => (away(x, s) < away(x, stretches[best]!) ? i : best), 0);
  const keep = OVER_FEET * w;

  /** A bubble in a stretch: the box it wants, and either the feet it stays over or the edge it is pinned to. */
  type Want = { stretch: number; box: Span; feet: number | null; pin: "from" | "to" | null };
  const wants = (behind: ReadonlySet<number>): Want[] =>
    figures.map((f, i) => {
      const bw = w - BUBBLE_GAP;
      if (f.head === null) return { stretch: nearest(f.x), box: { from: f.x - bw / 2, to: f.x + bw / 2 }, feet: f.x, pin: null };
      const block = blocks.find((b) => b.from <= f.head!.from && f.head!.to <= b.to)!;
      const before = stretches.findLastIndex((s) => s.to <= block.from);
      const after = stretches.findIndex((s) => s.from >= block.to);
      if (after < 0 || (before >= 0 && !behind.has(i))) return { stretch: Math.max(0, before), box: { from: block.from - bw, to: block.from }, feet: null, pin: "to" };
      return { stretch: after, box: { from: block.to, to: block.to + bw }, feet: null, pin: "from" };
    });

  const place = (ws: readonly Want[]): Span[] => {
    const out: Span[] = ws.map(() => ({ from: 0, to: 0 }));
    stretches.forEach((s, si) => {
      // In order along the stretch; a bubble pinned against a head stays next to it, at the stretch's end.
      const order = (x: Want) => (x.pin === "from" ? -Infinity : x.pin === "to" ? Infinity : x.box.from + x.box.to);
      const mine = ws.flatMap((x, i) => (x.stretch === si ? [{ ...x, i }] : [])).sort((a, b) => order(a) - order(b));
      // Each box's width, at most the stretch's; the range its left edge may slide in.
      const boxes = mine.map((x) => {
        const width = Math.min(x.box.to - x.box.from, s.to - s.from);
        const lo = x.pin === "to" ? s.to - width : x.pin === "from" ? s.from : Math.max(s.from, x.feet! + keep - width);
        const hi = x.pin === "to" ? s.to - width : x.pin === "from" ? s.from : Math.min(s.to - width, x.feet! - keep);
        return { from: Math.min(hi, Math.max(lo, x.box.from)), width, lo, hi };
      });
      // Slide apart: rightward, then leftward, each within its range.
      for (let k = 1; k < boxes.length; k++) boxes[k]!.from = Math.min(boxes[k]!.hi, Math.max(boxes[k]!.from, boxes[k - 1]!.from + boxes[k - 1]!.width + BUBBLE_GAP));
      for (let k = boxes.length - 2; k >= 0; k--) boxes[k]!.from = Math.max(boxes[k]!.lo, Math.min(boxes[k]!.from, boxes[k + 1]!.from - BUBBLE_GAP - boxes[k]!.width));
      const spans = boxes.map((b) => ({ from: b.from, to: b.from + b.width }));
      // Still overlapping: the two give way at the middle of the overlap, each keeping its feet or its pinned edge.
      let even = false;
      for (let k = 1; k < spans.length; k++) {
        const a = spans[k - 1]!;
        const b = spans[k]!;
        if (a.to + BUBBLE_GAP <= b.from) continue;
        const wa = mine[k - 1]!;
        const wb = mine[k]!;
        const low = wa.feet !== null ? wa.feet + keep : a.from + SPLIT_FLOOR * w;
        const high = (wb.feet !== null ? wb.feet - keep : b.to - SPLIT_FLOOR * w) - BUBBLE_GAP;
        if (low > high) even = true;
        const cut = Math.min(high, Math.max(low, (b.from + a.to - BUBBLE_GAP) / 2));
        a.to = Math.min(a.to, cut);
        b.from = Math.max(b.from, cut + BUBBLE_GAP);
      }
      if (spans.some((sp) => sp.to - sp.from < SPLIT_FLOOR * w)) even = true;
      const each = (s.to - s.from - BUBBLE_GAP * (spans.length - 1)) / Math.max(1, spans.length);
      spans.forEach((sp, k) => (out[mine[k]!.i] = even ? { from: s.from + k * (each + BUBBLE_GAP), to: s.from + k * (each + BUBBLE_GAP) + each } : sp));
    });
    return out;
  };

  // Each big enemy's bubble on the side it faces, unless that leaves it too narrow and the other side does better.
  const behind = new Set<number>();
  let spans = place(wants(behind));
  figures.forEach((f, i) => {
    const width = spans[i]!.to - spans[i]!.from;
    if (f.head === null || width >= BIG_BUBBLE_MIN * w) return;
    const other = place(wants(new Set(behind).add(i)));
    if (other[i]!.to - other[i]!.from > width) {
      behind.add(i);
      spans = other;
    }
  });
  return spans;
}

// x and w of the stage's regions come from the tables; their y comes from the stack (encounterLayout).
const N = {
  runBar: rect(0, 0, 1024, 30),
  inPlay: { x: 12, w: 148 },
  // The Scene's chips' widest stretch of lane.
  scene: { w: 252 },
  minPlate: 80,
  plateH: 54,
  leftColumn: { x: 10, w: 142 },
  hand: { x: 164, w: 638 },
  card: { w: 120, h: 180 },
  clip: { x: 814, w: 200 },
  // A spend slot holds a staged card as a small card: its picture over its symbols (ui-v2 D19, mock 7a).
  slot: { w: 56, h: 74 },
  endTurn: { w: 138, h: 52 },
} as const;

const W = {
  runBar: rect(0, 0, 1440, 36),
  inPlay: { x: 16, w: 200 },
  scene: { w: 320 },
  minPlate: 96,
  plateH: 62,
  leftColumn: { x: 12, w: 200 },
  hand: { x: 226, w: 958 },
  card: { w: 152, h: 212 },
  clip: { x: 1194, w: 234 },
  slot: { w: 76, h: 98 },
  endTurn: { w: 172, h: 64 },
} as const;

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;

/**
 * The case band at u = 1 (ui-v2 final/tools/screen.css `#band`, `.tile`, `.beat.group`, `.tile .tab`): the panel stands
 * `inset` in from the screen's left and the run bar's foot, `pad` round its tiles; a tile is `tile` tall, a tray adds
 * `tray` and its 2 px rim round its tiles, and an on-fill tab hangs `tab` under its tile. The old band (a title block
 * and a row of worded step cards, 148 px at 1440) is 106 px now, and the picture has the rest (audit 5.3 C2).
 */
export const BAND = { inset: 10, pad: 7, tile: 68, tray: 4, tab: 25 } as const;
/** A tray's rim, in pixels at every scale. */
const TRAY_RIM = 2;
/** The gap between two cards of the hand, and between two of a hand too big to stand at a card's full width. */
const HAND_GAP = 12;
const HAND_GAP_FULL = 6;
/** How much wider than on a page of 1440 a card is at most. */
const WIDER_CARD = 38;
/** And how much taller. */
const TALLER_CARD = 16;
/** How much larger than on a page of 1440 what lies left and right of the hand is at most. */
const WIDER_ENDS = 1.2;
/** How far a card that serves the open step stands over the others: they lie as one row, and the lit symbol says the rest (the owner, 2026-12-23: all cards of a hand lie evenly). */
export const STANDS = 14;
/** What is kept free over the row for the card that stands up (`RAISED_K`). */
const RISES = { low: 24, high: 42 } as const;
/** What he keeps, beside the tabs: a thing's side and the gap after it, at u = 1; `two`, its side where they lie in two rows. */
export const KEPT = { side: 46, gap: 7, small: 30, two: 26 } as const;
/** The photograph on what he keeps, and the gap after it (ui/his/style.ts `.fight-kept .leaf-photo`). */
const PHOTO = 54;
/** The room the last case's file, the longest there is, needs at u = 1 to be read: four open steps with their names, three that wait, and the house. */
const FILE_W = 760;
/** How what he keeps lies there: how large each thing is, in one row or in two, and how wide it is in all, with the kit of the last act. */
export type KeptAt = { readonly rows: 1 | 2; readonly side: number; readonly w: number };
/**
 * `n` things in the `room` they share with the case's file: in one row, small where they are many. In the last act, whose last
 * file is the longest and whose kit lies there too, they are small and then in two rows where it would be drawn too small to
 * read (2026-12-24, the last case with thirteen things: its steps at two thirds of their size on a page of 1440, at two fifths
 * on one of 1024). One of them is the photograph of whoever tells it, which keeps its size and stands by itself.
 */
export function keptAt(n: number, kit: boolean, u: number, room: number): KeptAt {
  const row = (side: number): KeptAt => ({ rows: 1, side, w: n * (side + KEPT.gap) + (kit ? 4 * 32 * u + 26 : 0) });
  const small = row(KEPT.small * u), large = n > 6 ? small : row(KEPT.side * u);
  const leaves = (k: KeptAt): boolean => k.w + FILE_W * u <= room;
  if (!kit || leaves(large)) return large;
  if (n < 4 || leaves(small)) return small;
  const side = KEPT.two * u;
  return { rows: 2, side, w: Math.ceil((n - 1) / 2) * (side + KEPT.gap) + PHOTO + 2 * side + KEPT.gap + 12 };
}
/**
 * An enemy's plate is at most this wide at u = 1 (ui-v2's mocks: 176), and Augie's this wide, standing this share of
 * its width left of his feet (ui-v2 final/tools/screen.js: 262 and 0.42; wider here, for a status row that holds his
 * four statuses, the Drunk chip and the next turn's marks on one line).
 */
export const ENEMY_PLATE_MAX = 176;
export const AUGIE_PLATE = { w: 440, left: 0.49 } as const;
/** The least gap between Augie's plate, his heart tag at its end, and the first enemy's plate, at u = 1. */
export const PLATE_GAP = 30;
/**
 * A slot number is a badge on its card's top-left corner and stands this far above the card (styles.ts
 * `.enc-slot-no`). Regression (2026-12-03, VERIFY-client-b defects 1 and 2): a row of numbers over the cards took
 * 22 px the plates and the lane needed.
 */
const SLOT_NO = 6;
/** The gap between stacked regions. */
const GAP = 4;

/** The spend clip's inner margin. */
const CLIP_PAD = 14;

/** How much larger than itself a card stands up in the hand. */
export const RAISED_K = 1.18;
/** And at most this many places wide in a full hand, so the place a pointer makes for is still under the card it sees there. */
const RAISED_PLACES = 2;

/** How a hand of `n` lies in its row: each card's width, from one card's left edge to the next one's, where the first begins, and how wide the card that stands up is. */
export type HandRow = { readonly x: number; readonly w: number; readonly step: number; readonly raised: number };

/**
 * The row keeps room for the card that stands up, so that its neighbours move aside for it and none is covered: every
 * card a card's width while that fits, else as wide as lays them all beside it, one as wide as the other. Asked for by
 * the owner of every game, 2026-12-23: a raised card whole, larger and over nobody's cost or name.
 */
export function handRow(row: { readonly x: number; readonly w: number }, card: { readonly w: number }, n: number): HandRow {
  const most = RAISED_K * card.w;
  const spare = row.w - n * card.w - (n - 1) * HAND_GAP;
  if (n <= 1 || spare >= most - card.w) return { x: row.x + Math.min(spare, most - card.w) / 2, w: card.w, step: card.w + HAND_GAP, raised: most };
  const room = row.w - (n - 1) * HAND_GAP_FULL;
  const beside = (room - most) / (n - 1);
  const w = Math.min(card.w, most <= RAISED_PLACES * beside ? beside : room / (n - 1 + RAISED_PLACES));
  const raised = Math.min(most, RAISED_PLACES * w);
  return { x: row.x + (raised - w) / 2, w, step: w + HAND_GAP_FULL, raised };
}

/** The hand's cards where they lie, from the row's left end (pushed off the block of cards). */
export function handCardRects(row: { readonly x: number; readonly w: number }, y: number, card: { readonly w: number; readonly h: number }, n: number): Rect[] {
  const { x, w, step } = handRow(row, card, n);
  return Array.from({ length: n }, (_, i) => rect(x + i * step, y, w, card.h));
}

/**
 * The spend slots (ui-v2 D19: "The spend limit is the number of dashed slots"): one row in the middle of the clip's top, each
 * a slot's size while they fit, all smaller together when they do not. The layout's `clipSlots` are the spend limit's;
 * the clip draws more with the same call when a card would open one (rules 11 and 13 let the limit be 1 to 3, a card
 * one more).
 */
export function spendSlotRects(clip: Rect, slot: { readonly w: number; readonly h: number }, n: number): Rect[] {
  const w = Math.min(slot.w, (clip.w - CLIP_PAD) / Math.max(1, n) - CLIP_PAD);
  const h = (slot.h * w) / slot.w;
  const from = clip.x + (clip.w - n * w - (n - 1) * CLIP_PAD) / 2;
  return Array.from({ length: n }, (_, i) => rect(from + i * (w + CLIP_PAD), clip.y + CLIP_PAD, w, h));
}

/**
 * How many slots lie side by side on a desk; of more, as few as a witness who spends ten has, none is large enough for a
 * card. Regression (2026-12-24): Dot's ten were 12 px wide each.
 */
const SIDE_BY_SIDE = 4;

/** How far the slips keep from the edge of their place and from each other, and how many lie under each other. */
const SLIPS = { edge: 4, gap: 3, rows: 3 } as const;

/**
 * Where what is spent lies in the one place of more than lie side by side: `n` slips under each other, column after column.
 * Up to three places take one, up to six two, and never larger for being few, so that those that lie there stay where they
 * are as the next one comes.
 */
export function slipRects(place: Rect, n: number, limit: number): Rect[] {
  const columns = Math.max(n, Math.min(limit, 2 * SLIPS.rows)) <= SLIPS.rows ? 1 : n <= 2 * SLIPS.rows ? 2 : 3;
  const rows = Math.max(SLIPS.rows, Math.ceil(n / columns));
  const w = (place.w - 2 * SLIPS.edge - (columns - 1) * SLIPS.gap) / columns;
  const h = (place.h - 2 * SLIPS.edge - (rows - 1) * SLIPS.gap) / rows;
  return Array.from({ length: n }, (_, i) => rect(place.x + SLIPS.edge + Math.floor(i / rows) * (w + SLIPS.gap), place.y + SLIPS.edge + (i % rows) * (h + SLIPS.gap), w, h));
}

/** The calling cards' places from the foot up, in `columns` of one height. */
export function favorRects(x: number, foot: number, w: number, h: number, n: number, columns: number): Rect[] {
  const rows = Math.ceil(n / columns);
  return Array.from({ length: n }, (_, i) => rect(x + Math.floor(i / rows) * (w + OWED.gap), foot - ((i % rows) + 1) * h - (i % rows) * OWED.gap, w, h));
}

/** Their heading, over the highest of them. */
export function headOver(cards: readonly Rect[]): Rect | null {
  if (cards.length === 0) return null;
  const top = Math.min(...cards.map((r) => r.y));
  return rect(Math.min(...cards.map((r) => r.x)), top - OWED.head, cards[0]!.w, OWED.head);
}

/** Whether two stand in one column, whatever their heights. */
export const lieOver = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w;

/** The encounter's rectangles for a frame: the phone form's own (encounter-phone.ts), else the desk's tables. */
export function encounterLayout(f: Frame, c: EncounterCounts): EncounterLayout {
  return f.form === "phone" ? phoneEncounterLayout(f, c) : deskEncounterLayout(f, c);
}

function deskEncounterLayout(f: Frame, c: EncounterCounts): EncounterLayout {
  const x = (n: number, w: number) => lerp(n, w, f.fx);
  const y = (n: number, w: number) => lerp(n, w, f.fy);
  const u = symbolScale(f);
  const W_ = f.size.w;
  const H_ = f.size.h;
  const more = spare(f);
  // Over the picture at its right end: the paper tabs, and what he keeps beside them.
  const his = hisPlaces(f.size);
  const kept = keptAt(c.kept ?? 0, c.kit === true, u, W_ - 2 * BAND.inset * u - his.tabs - 12);
  const barW = Math.ceil(his.tabs + 12 + kept.w);
  const runBar = rect(W_ - barW, 0, barW, Math.ceil(his.tab.h));
  // The case band: its panel at the top left, one tray tall, and the strip it stands in down to its tabs' feet.
  const bandTop = BAND.inset * u;
  const panelH = (2 * BAND.pad + 2 * BAND.tray + BAND.tile) * u + 2 * TRAY_RIM;
  const band = rect(BAND.inset * u, bandTop, W_ - barW - 2 * BAND.inset * u, panelH);
  const tabFoot = bandTop + (BAND.pad + BAND.tray + BAND.tile + BAND.tab) * u + TRAY_RIM + GAP;
  const caseBand = rect(0, 0, W_ - barW, tabFoot);

  // The hand sits on the screen's foot; its slot numbers stand over the cards, and the bottom band starts there.
  // On a wide page a card is wider, so that its words are read at 16 px and it keeps some of its picture (Card.tsx).
  const card = { w: x(N.card.w, W.card.w) + Math.min(WIDER_CARD, more / 6), h: y(N.card.h, W.card.h + Math.min(TALLER_CARD, more / 11)) };
  const handBottom = H_ - 8;
  const lowY = handBottom - 4 - card.h;
  const risesTo = lowY - y(RISES.low, RISES.high);
  const tableTop = risesTo - SLOT_NO - GAP;

  // The stack from the foot up: the plates over the bottom band, the feet over the plates, and the picture placed so
  // its 82% line is the feet, never lower than its top at the screen's top, and never more than a fifth of it above the
  // screen (the plates give up what that costs), but for a box wider than 1440, where the
  // plates keep their height and the picture's top gives.
  const unit = W_ * STAGE.aspect;
  const platesAt = tableTop - GAP - y(N.plateH, W.plateH) - GAP;
  const feetY = Math.min(STAGE.feet * unit, more > 0 ? platesAt : Math.max(platesAt, (STAGE.feet - MAX_TOP_CUT) * unit));
  const plateH = Math.min(y(N.plateH, W.plateH), tableTop - GAP - feetY - GAP);
  const picture = rect(0, feetY - STAGE.feet * unit, W_, unit);
  const plateY = feetY + GAP;
  const below = bottom(caseBand);
  const stage = rect(0, below, W_, tableTop - below);
  // The lane is one chip tall under the case band. No head of the detective's height stands in it; a big enemy's may
  // rise to its top.
  const laneH = CHIP_H * u;
  const laneY = below + GAP;
  const ceiling = laneY + laneH + GAP;
  // Augie at the ruling's height, or what the lane leaves; in a fight that can bring a big enemy, shorter as one (by at
  // most an eighth) so the big one, its head at the lane's top, stands nearer its story size.
  const ruling = (STAGE.feet - STAGE.head) * unit;
  const bigRoom = feetY - laneY;
  const tallest = Math.max(1, c.tallest, ...c.heights);
  const base = Math.min(ruling, feetY - ceiling);
  const figureH = tallest <= 1 ? base : Math.min(base, Math.max(bigRoom / tallest, BIG_SHRINK * ruling));
  const heights = c.heights.map((share) => Math.min(share * figureH, share > 1 ? bigRoom : feetY - ceiling));
  const seats = heights.map((h, i) => (c.seats?.[i] ? seatAt(picture, c.seats[i], h, bottom(runBar) + GAP) : null));
  const enemyHeights = heights.map((h, i) => seats[i]?.height ?? h);

  // Enemies across the right; Augie at his spot, smaller where it stands raised. On the fight line the row's first
  // enemy stands clear of his reach in his pose, and of its own toward him (screen look 3, defect 8); a raised spot
  // stands back off the fight line, behind the row.
  const spot = standAt(picture, c.augie);
  const augieX = spot.x;
  const augieH = figureH * spot.scale;
  const clear = markLift(c.augie) > 0 ? 0 : (augieX + AUGIE_AHEAD[c.pose ?? "idle"] * W_ * (augieH / ((STAGE.feet - STAGE.head) * unit)) + ENEMY_AHEAD * figureH * Math.max(1, c.heights[0] ?? 1) * Math.min(1, c.rowK ?? 1) + ROW_CLEAR * u) / W_;
  const shares = enemyCentres(c.heights.length, clear, c.near, c.floor).map((at, i) => (seats[i] ? seats[i].x / W_ : at));
  const slotW = slotShare(Math.max(1, c.heights.length), clear) * W_;
  const enemySlots = shares.map((s) => rect(s * W_ - slotW / 2, below, slotW, feetY - below));
  const enemyFeet = shares.map((s, i) => ({ x: s * W_, y: seats[i]?.y ?? feetY }));
  // A plate keeps its readable minimum while its slot allows it; in the rows the retuning's later rooms bring (rule 185,
  // 2026-12-05: up to nine where rats swarm, day 9 on), it takes its slot, so no two plates lie on each other.
  const minPlate = x(N.minPlate, W.minPlate);
  const fits = slotW - 8;
  const plateW = fits >= minPlate ? Math.min(ENEMY_PLATE_MAX * u, fits) : fits;
  const enemyPlates = enemySlots.map((s) => rect(s.x + (s.w - plateW) / 2, plateY, plateW, plateH));
  // A head that rises into the lane, every enemy facing left toward the detective, as the stage draws it.
  const enemyDrawn = enemyHeights.map((h) => h * Math.min(1, c.rowK ?? 1));
  const heads = enemyFeet.map((p, i) => {
    const h = enemyDrawn[i]!;
    return p.y - h < laneY + laneH ? rect(p.x - HEAD.ahead * h, p.y - h, (HEAD.ahead + HEAD.behind) * h, HEAD.deep * h) : null;
  });

  // The Scene's chips stand in the lane, in the gap between Augie's reach and the first enemy's slot; when his spot
  // leaves that gap too narrow for a chip (the cellar's door stands inside a crowd of rats), in the one behind him.
  const rowX = enemySlots[0]?.x ?? STAGE.enemyX[0] * W_;
  const rowRight = enemySlots.length > 0 ? right(enemySlots[enemySlots.length - 1]!) : W_ - 16;
  const reach = augieH / ruling;
  const augieBack = augieX - AUGIE_REACH.left * W_ * reach;
  const ahead = { from: augieX + AUGIE_REACH.right * W_ * reach + 8, to: rowX - 8 };
  const behind = { from: x(16, 16), to: augieBack - 8 };
  const room = SCENE_MIN * u;
  const gap = ahead.to - ahead.from >= room || behind.to - behind.from <= ahead.to - ahead.from ? ahead : behind;
  const sceneW = Math.max(0, Math.min(x(N.scene.w, W.scene.w), gap.to - gap.from));
  // Centred in its gap; against Augie's side of it when a big head stands in the lane, so the lane has the room.
  const scene = rect(heads.some((h) => h !== null) && gap === ahead ? gap.from : gap.from + (gap.to - gap.from - sceneW) / 2, laneY, sceneW, laneH);
  const midStage = rect(gap.from, below, Math.max(0, gap.to - gap.from), tableTop - below);

  // The chips' stretches along the lane, from the Scene's chips to the screen's edge, laid round the heads in it. A
  // figure under the lane (the detective's height, or a rat) has its chips over its head; a big one's stand beside its
  // head, in the lane.
  const spans = laneBubbles(right(scene) + 2 * GAP, W_ - 8, slotW, enemyFeet.map((p, i) => ({ x: p.x, head: heads[i] === null ? null : { from: heads[i]!.x, to: right(heads[i]!) } })));
  const laneFoot = laneY + laneH;
  // A big head's chips stand over it in the case band's strip when there is a chip's height under the run bar (screen
  // look 1, defect 11: beside the head, Big Sal's chip stood between his Goon's chip and him and read as the Goon's);
  // beside it, on the side it faces, where there is not or where the band's panel stands over it.
  const chips = spans.map((sp, i): ChipSlot => {
    const head = heads[i];
    const over = enemyFeet[i]!.x;
    const base = { x: sp.from, w: sp.to - sp.from, over };
    // Over the head clear of its breathing: an idle rises by the skin's breath at its top.
    const top = enemyFeet[i]!.y - enemyDrawn[i]! * (1 + skin.motion.breathScale);
    if (head === null || head === undefined) return { ...base, foot: Math.max(laneFoot, top - GAP), align: "centre" };
    const beside: ChipSlot = { ...base, foot: laneFoot, align: sp.to <= head.x + 1e-9 ? "end" : "start" };
    const foot = top - GAP;
    if (foot - CHIP_H * u < bottom(runBar) + GAP) return beside;
    const x = Math.max(8, Math.min(W_ - 8 - slotW, over - slotW / 2));
    return { x, w: slotW, foot, over, align: "centre", beside };
  });
  const laneFrom = Math.min(rowX, ...spans.map((sp) => sp.from));
  const intentLane = rect(laneFrom, laneY, Math.max(rowRight, ...spans.map((sp) => sp.to)) - laneFrom, laneH);

  // Augie's plate under his feet, a little more of it left of them than right (ui-v2's mocks), and never over the
  // enemies' plates: on a spot inside their row it stands left of them, a clear gap between his heart tag and the first
  // enemy's HP (screen look 1, defect 11: 5 px apart, "−13 14/14" read as one run).
  const firstAt = firstPlate(enemyPlates, plateW, W_, clear, c.floor);
  const pw = Math.min(AUGIE_PLATE.w * u, firstAt - PLATE_GAP * u - x(16, 16));
  const plateTo = firstAt - PLATE_GAP * u - pw;
  const playerPlate = rect(Math.max(x(16, 16), Math.min(plateTo, augieX - AUGIE_PLATE.left * pw)), plateY, pw, plateH);
  // The IN PLAY rail and the margin notes stand in the left margin, from under the case band, and what the case pays
  // where that is listed, to over the plate; over the head of whoever stands in that margin, the detective or somebody
  // who stands by, and before the detective under the row of badges, where there is no room over it.
  const ip = { x: x(N.inPlay.x, W.inPlay.x), w: x(N.inPlay.w, W.inPlay.w) };
  const lines = c.pays ?? 0;
  // The slip goes back at his first press, and one that is out keeps off the Habits in play (Says.tsx): they leave it no room. Regression (a
  // newcomer on Hard, 2026-12-25): in the Vault they found none over Dot's head for it, and Connections lay on the Ragman who waits there.
  const slip = c.says === undefined || (c.inPlay ?? 0) > 0 ? 0 : slipTall(c.says, SLIP.widths[0] * u, textPx(SLIP.size, c.text ?? "normal") * u, PAYS.tabs * u);
  const paysFoot = lines === 0 ? 0 : bottom(band) + (PAYS.tabs + 2 * PAYS.pad + lines * PAYS.line + (lines - 1) * PAYS.gap) * u;
  const railTop = Math.max(below, bottom(band) + slip, paysFoot + slip) + 8;
  const standBy = (c.by ?? []).map((mark) => {
    const s = standAt(picture, mark);
    const tall = figureH * s.scale;
    return rect(s.x - tall / 8, s.y - tall, tall / 4, tall);
  });
  const inColumn = (from: number): Rect[] => standBy.filter((r) => lieOver(rect(from, 0, ip.w, 0), r));
  const under = [...(ip.x < ahead.from && ip.x + ip.w > augieBack ? [spot.y - augieH] : []), ...inColumn(ip.x).map((r) => r.y)];
  const over = Math.min(...under) - 8 - railTop;
  const beforeHim = ahead.from + CLEAR_OF_HANDS * u;
  const before = over < RAIL.row && ahead.to >= beforeHim + ip.w && inColumn(beforeHim).length === 0;
  const y0 = before || gap === behind ? Math.max(railTop, laneFoot + 8) : railTop;
  // With no room over somebody's head there either, it ends before his face, if that leaves it as wide as on a small desk.
  const short = Math.min(...inColumn(ip.x).map((r) => r.x + r.w / 2 - HEAD.ahead * r.h - 8 - ip.x));
  const railW = over < RAIL.row && !before && short < ip.w && short >= (ip.w * N.inPlay.w) / W.inPlay.w ? short : ip.w;
  const rail = rect(before ? beforeHim : ip.x, y0, railW, under.length > 0 && !before ? Math.max(over, RAIL.row) : playerPlate.y - 8 - y0);
  // Who owes you one stands at the foot of the left margin; where the detective does, before him.
  const owed = c.owed ?? 0;
  const ow = Math.min(ip.w, OWED.w * u);
  const inHisPlace = ip.x + ow - 12 * u > augieBack && ahead.to - ahead.from >= ow + CLEAR_OF_HANDS * u;
  const owedFoot = playerPlate.y - 8;
  // A judge's six in a low window are each a little lower, so the rail over them keeps a row; with no Habit in play they have that
  // room too, and are no lower than they are drawn. Regression (2026-12-24): in the first turn at Mrs. Toth's two of them lay on each other.
  const rowIn = (room: number): number => Math.min(OWED.row * u, (room - OWED.head - Math.max(0, owed - 1) * OWED.gap) / Math.max(1, owed));
  const owedRow = (c.inPlay ?? 0) > 0 ? rowIn(owedFoot - rail.y - RAIL.row - 8) : Math.max(OWED.least, rowIn(owedFoot - rail.y));
  const favors = favorRects(inHisPlace ? ahead.from + CLEAR_OF_HANDS * u : ip.x, owedFoot, ow, owedRow, owed, 1);
  const favorsHead = headOver(favors);
  const inPlay = favorsHead === null || !lieOver(rail, favorsHead) ? rail : { ...rail, h: Math.max(RAIL.row, favorsHead.y - 8 - rail.y) };

  // Past 1440 what lies left and right of the hand is larger with the page, and the hand has the rest.
  const ends = Math.min(WIDER_ENDS, W_ / Math.min(W_, W.runBar.w));
  const row = (r: { readonly x: number; readonly w: number }) => rect(r.x, tableTop, r.w, handBottom - tableTop);
  const leftColumn = row({ x: x(N.leftColumn.x, W.leftColumn.x) * ends, w: x(N.leftColumn.w, W.leftColumn.w) * ends });
  const edge = (W.runBar.w - W.clip.x - W.clip.w) * ends;
  const clipW = x(N.clip.w, W.clip.w) * ends;
  const et = { w: x(N.endTurn.w, W.endTurn.w) * ends, h: y(N.endTurn.h, W.endTurn.h) * ends };
  const clipX = W_ - Math.min(edge, x(10, 12) * ends) - clipW;
  // END TURN at the foot; the place where symbols are handed in is a piece of the case's file over it.
  const endTurn = rect(clipX + clipW - et.w, handBottom - et.h, et.w, et.h);
  const clipY = risesTo + 4;
  const clip = rect(clipX, clipY, clipW, endTurn.y - 10 - clipY);
  const slot = { w: x(N.slot.w, W.slot.w) * ends, h: y(N.slot.h, W.slot.h) * ends };
  const slips = c.spendSlots > SIDE_BY_SIDE ? rect(clip.x + CLIP_PAD, clip.y + CLIP_PAD, clip.w - 2 * CLIP_PAD, slot.h) : null;
  const clipSlots = slips === null ? spendSlotRects(clip, slot, c.spendSlots) : Array.from({ length: c.spendSlots }, () => slips);
  const handX = x(N.hand.x, W.hand.x) * ends;
  const hand = row({ x: handX, w: clipX - x(10, 12) * ends - handX });
  // The row begins at the block, not in the middle; what serves the open step stands up out of it.
  const handCards = handCardRects(hand, lowY, card, c.hand).map((r, i) => (c.stands?.[i] === true ? { ...r, y: lowY - STANDS } : r));

  return {
    u,
    runBar,
    kept,
    caseBand,
    band,
    backdrop: rect(0, 0, W_, H_),
    picture,
    stage,
    inPlay,
    favors,
    favorsHead,
    midStage,
    asides: { ahead: rect(ahead.from, below, Math.max(0, ahead.to - ahead.from), tableTop - below), behind: rect(behind.from, below, Math.max(0, behind.to - behind.from), tableTop - below) },
    scene,
    intentLane,
    augie: { feet: { x: augieX, y: spot.y }, height: augieH },
    augieBack,
    floor: feetY,
    figureH,
    enemySlots,
    enemyFeet,
    enemyHeights,
    enemyDrawn,
    heads,
    unit,
    ceiling,
    enemyPlates,
    chips,
    playerPlate,
    bottom: rect(0, tableTop, W_, H_ - tableTop),
    leftColumn,
    hand,
    handCards,
    raisedTop: risesTo - 6,
    raisedW: handRow(hand, card, c.hand).raised,
    card,
    clip,
    clipSlots,
    ...(slips === null ? {} : { slips }),
    spendSlot: slot,
    endTurn,
  };
}
