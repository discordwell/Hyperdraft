// The fight's layout on the phone form (T7 r5, unit phone, 2026-12-20; the contract is shape.tsx `LayoutOf`): a phone
// held on its side, its box 712 by 300 to 932 by 430 at scale 1 (packages/shell/src/layout/screens.ts `FORMS.phone`),
// so a design px is a CSS px. Every size is read from the box and the shell's PHONE (theme/css.ts), whose numbers the
// harness holds to targets.ts `screen.phone-press`, `screen.phone-text` and `screen.phone-rules`.
//
// - The stage from the top, the kerb under it (docs/yard/only-skating/frame.md, section 1), her board from above along the
//   foot: Energy, the cards to draw and UNDO at its left, the hand, the played cards and the tail at its right.
// - The stage stands every figure on its set's levels (shape.tsx `SET`), as the desk does, so the Theatre's rail, floor
//   and perches stand under the same feet: Scuff on what she rides, a boss or a hard fight's lead on the first perch,
//   the rest on the floor across the foes' part.
// - The kerb is the desk's, lower: the line runs on its iron, her health and what is hers stand on the left of its stone and
//   each foe's health on the right of it, under him, with the landing on him under that. The stage is as high as brings the floor down to the iron.
// - The spot's rule hangs from the top over Scuff, so the foes have the whole height of the stage: they are what is tallest.
// - The hand is one row: side by side while the cards fit, else fanned with every spine at least a tap wide.
//
// Pure: the same box, foes and place give the same layout.

import { raisesOf, topOf } from "../bodies.ts";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { HandRules } from "../hand-row.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../content/keys.ts";
import { cornerSizes, underCorner } from "../margins.ts";
import type { FightLayout, FightPlace, LaidFoe, LayoutOf, Share } from "../shape.tsx";
import { DRAWN_SHARE, FEET_DROP, SET } from "../shape.tsx";
import { unitOf } from "../unit.ts";
import { SLOT, apart as spread, clearOfSigns, crestOf, roomOf, scaleOf } from "../table.tsx";
import { bareHead } from "../hammers.ts";

// ---- sizes, in design px (a CSS px on a phone) ----------------------------------------------------------------------------

/**
 * A hand card's height: a share of the box's height, held between the least that has its picture, its name and its signs one under another and the most.
 */
export const CARD_H = { share: 0.3, least: 102, most: 128 } as const;
/** The least a hand card is wide on a phone while the row has the room: the longest word of a name stands on one line of it. */
const CARD_W_LEAST = 106;
/**
 * The lines of a phone's page about the grip's top, in px of the page as drawn (../unit.ts; the owner's sheet, 2026-12-24):
 * how high the stone over it is, and where on that a foe's health and hers have their foot and the landing on him its top; how far under
 * it her cards begin, and what is left under them.
 */
const LINES = { floor: 264, stone: 58, stands: 34, hers: 19, land: 28, hand: 2, foot: 7 } as const;
/** Her line on that stone: from here on, so high, and to so far before the joint, which is where a foe's stones begin (the owner's sheet, section 12). */
const LINE = { from: 166, high: 38, before: 12 } as const, JOINT = 416 / 844;
/** Along the grip: her cards from here on, past Energy, the draw pile and UNDO, and to here off the page's right edge, before the played ones and the tail. */
const HAND = { from: 158, off: 180 } as const;
/** The middles of the two piles there, the played one's off the page's right edge, and where UNDO ends. */
export const PILES = { draw: 108, played: 152, undo: 148 } as const;
/** The kerb over it: its iron, which the line runs on. */
export const KERB = { iron: 30 } as const;
/** How far over the iron the floor of a place stands: a figure's soles are drawn a little under it. */
const FLOOR_OVER = 8;
/** What hangs from the top of the stage over Scuff, the spot's rule or a choice the hand has to answer, and what is said under it. */
export const TOP = { edge: 8, foot: 48 } as const;
/** How high her hair stands over her wheels where she stands tallest, as a share of what she is drawn at (measured on the page). */
const HER_TALLEST = 1.12;
/** A foe's part of the stone, PLATE_W wide or as wide as its chips ask, inside its own part of the width. */
const PLATE_W = 170;
/**
 * The least of it each has where all of them have the room, in drawn px: LAND in letters with a price of three figures
 * (land.tsx `landWide`). Regression (2026-12-24, the first lesson by thumb): of two who stood near each other the strips
 * had LAND's sign alone, which she had not been told yet; and of four on a page wider than the drawn one, too.
 */
const PLATE_HOLDS = 102;
/** What a foe will do, over his head (../does.tsx), in px of the page as drawn: his splash's height and a deed's, the same where a crowd stands, and how far they reach to a side. */
export const OVER_HEAD = { splash: 43, deed: 28, crowd: 27, gap: 3, half: 44 } as const;
/** How far a foe's head reaches to a side, as a share of his height: an intent beside it ends there. */
const HEAD_SIDE = 0.2;
/** How much more room there is over a Bailiff who asks a debt back: that stands over his splash (phone/fight.tsx `asksAt`), and not across the horns under it. */
const OVER_HORNS = 9;
/** Room over a foe's head for that, on a page `k` px a drawn one. */
export const intentRoom = (k: number, foes: number): number => Math.ceil((foes >= CROWDED ? OVER_HEAD.crowd : OVER_HEAD.splash) * k) + OVER_HEAD.gap;
/** Where the foes' part of the width starts, as a share of it. */
const FOES_FROM = 0.46;
/** Half the ring that stands at a foe's feet, 52 across. */
const LAND_HALF = 26;
/** What stands at a foe's feet over the iron, his marks or a word of his landing's: his intent never comes under it. */
const AT_FEET = 20;
/** The least width a foe's plate keeps its health and bar on one row at on a phone (the shell's Plate wraps under it). */
const PLATE_ONE_ROW = 110;
/** What each status chip of a foe asks of its plate beside them: a tap, and the gap to the next. */
const PLATE_CHIP = PHONE.tap + PHONE.gap;
/** The least a fight's tallest figure is drawn, as a share of the box's height: past it a crowd stands closer than its rooms. */
const LEAST_TALLEST = 0.16;

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

// ---- the parts ------------------------------------------------------------------------------------------------------------

/** A hand card's size on a phone box: the desk's card's shape at a share of the box's height. */
export function phoneCard(box: DesignBox): { readonly w: number; readonly h: number } {
  const h = Math.round(clamp(box.size.h * CARD_H.share, CARD_H.least, CARD_H.most));
  return { w: Math.max(CARD_W_LEAST, Math.round((h * SLOT.w) / SLOT.h)), h };
}

/** Where her board begins under the kerb on a phone box: as high as leaves her cards their height. */
const floorOf = (box: DesignBox): number => { const k = unitOf(box); return Math.round(Math.min(LINES.floor * k, box.size.h - phoneCard(box).h - (LINES.hand + LINES.foot) * k)); };
/** The kerb's place on a phone box: over it. */
export function phoneKerb(box: DesignBox): Omit<FightLayout["kerb"], "joints"> {
  const stone = Math.round(LINES.stone * unitOf(box));
  return { y: floorOf(box) - stone - KERB.iron, iron: KERB.iron, stone };
}
/** Where the landing's strip has its top on a phone. */
export const landTop = (l: Pick<FightLayout, "bandTop" | "u">): number => Math.round(l.bandTop - LINES.land * l.u);

/** Where her line lies on a phone box: on her stone, between her health and the joint. */
function phoneLine(box: DesignBox): FightLayout["line"] {
  const k = unitOf(box), high = Math.round(LINE.high * k), x = Math.round(LINE.from * k);
  return { x, y: Math.round(floorOf(box) - LINES.hers * k) - high, w: Math.round(box.size.w * JOINT - LINE.before * k) - x, h: high, on: "stone" };
}

/**
 * How a phone's hand lies (../hand-row.ts): a card is too small for its words there, so each is told by its cost, its
 * picture, its name and its signs (../hand-slim.tsx), and one pressed or picked up is `large`, whole, over the row's foot. The others may then show a
 * fifth less than at rest, so that at rest five of them stand as wide as drawn (the owner's sheet, 2026-12-24: step 93).
 */
export const phoneRow = (card: { readonly w: number }, large: number): HandRules => ({ most: card.w, whole: Number.POSITIVE_INFINITY, sight: PHONE.tap, gap: PHONE.gap, lap: 8, grows: 1, large, gives: 0.8 });

// ---- the foes on the set ----------------------------------------------------------------------------------------------------

/** Whether a foe leads its fight from a perch: a boss (the pack's role), or a hard fight's foe (content/keys.ts `FOES`). */
function leads(enemy: string): boolean {
  const role = (game.content.enemies as Readonly<Record<string, { readonly role?: string }>>)[enemy]?.role;
  if (role === "boss") return true;
  const kind = (FOES as Readonly<Record<string, { readonly kind?: string }>>)[enemy]?.kind;
  return kind === "hard" || kind === "boss";
}

/** The stage between Scuff and the foes' part, under what hangs from the top: where nobody stands and no intent is drawn. */
export function besideHer(l: Pick<FightLayout, "hero" | "kerb">, box: DesignBox): Rect {
  const x = Math.round(l.hero.feet.x + l.hero.height * 0.55), y = TOP.foot + 2;
  return { x, y, w: foesPart(box.size.w).from - PHONE.gap - x, h: Math.max(0, l.kerb.y - y) };
}
/** The foes' part of a phone box, on the stage and on the stone: to the box's edge. */
export function foesPart(w: number): { readonly from: number; readonly to: number } {
  return { from: Math.round(w * FOES_FROM), to: w - PHONE.edge };
}

/**
 * The foe a fight stands on a perch, and which: its first that leads, on the set's first perch in the foes' part (the
 * Last Park's first perch stands before it on a phone, so its lead takes the second); null where it has none.
 */
export function perchOf(box: DesignBox, foes: readonly { readonly uid: number; readonly enemy: string }[], place: FightPlace): { readonly uid: number; readonly perch: Share } | null {
  const lead = foes.find((f) => leads(f.enemy));
  const from = foesPart(box.size.w).from;
  const perch = SET[place].perches.find((p) => p.x * box.size.w >= from);
  return lead === undefined || perch === undefined ? null : { uid: lead.uid, perch };
}

/** From so many foes on, a phone's crowd stands in even rooms, nobody on a perch, and every second one's intent a row lower. */
export const CROWDED = 7;
type Placed = { readonly uid: number; readonly x: number; readonly contact: number; readonly drawn: number };

/**
 * Where each foe stands for Scuff's drawn height `u`: the perched one on its perch, the floor's in board order side by
 * side across the foes' part beside it, each in a room as wide as its drawing and the part's spare shared between them.
 * Where they do not fit (a crowd past the least size), the floor's stand closer than their rooms, the first at the part's
 * start and the last at its end, still beside the perched one and never before it.
 */
function standAt(
  u: number,
  floor: readonly { readonly uid: number }[],
  /** `after`: how many of the floor's are before the perched one in the row; null for Velvet at the Last Park, who stands last wherever she is in it. */
  perched: { readonly uid: number; readonly x: number; readonly y: number; readonly after: number | null } | null,
  /** The two at the two ends of what they stand on, and where the second one's is: the first is at the part's start, and everyone else past them. */
  ends: { readonly uids: readonly [number, number]; readonly x: number } | null,
  part: { readonly from: number; readonly to: number },
  floorY: number,
  scale: ReadonlyMap<number, number>,
  span: ReadonlyMap<number, { readonly left: number; readonly right: number }>,
): readonly Placed[] {
  if (perched === null && floor.length >= CROWDED) {
    const each = (part.to - part.from) / floor.length;
    return floor.map((f, i) => ({ uid: f.uid, x: part.from + each * (i + 0.5), contact: floorY, drawn: u * scale.get(f.uid)! }));
  }
  const out: Placed[] = [];
  const wide = (uid: number): number => span.get(uid)!.left + span.get(uid)!.right;
  let segments = [{ lo: part.from, hi: part.to }];
  if (perched !== null) {
    const d = u * scale.get(perched.uid)!;
    const s = span.get(perched.uid)!;
    const x = clamp(perched.x, part.from + d * s.left, part.to - d * s.right);
    out.push({ uid: perched.uid, x, contact: perched.y, drawn: d });
    segments = [
      { lo: part.from, hi: x - d * s.left - PHONE.gap },
      { lo: x + d * s.right + PHONE.gap, hi: part.to },
    ].filter((g) => g.hi - g.lo > 0);
  }
  if (ends !== null) {
    const [left, right] = ends.uids, d = (uid: number): number => u * scale.get(uid)!;
    out.push({ uid: left, x: part.from + d(left) * span.get(left)!.left, contact: floorY, drawn: d(left) }, { uid: right, x: ends.x, contact: floorY, drawn: d(right) });
    segments = [{ lo: ends.x + d(right) * span.get(right)!.right + PHONE.gap, hi: part.to }];
  }
  const widths = floor.map((f) => u * scale.get(f.uid)! * wide(f.uid));
  const room = (g: { readonly lo: number; readonly hi: number }) => g.hi - g.lo + 0.5;
  // Fill the segments in board order, a room and a gap each.
  const groups: number[][] = segments.map(() => []);
  let g = 0;
  let used = 0;
  let fits = segments.length > 0 || floor.length === 0;
  // Whoever is after the perched one in the row stands past him where there is room for them: what is left of a landing runs on along the row.
  const need = (from: number, to: number): number => widths.slice(from, to).reduce((a, w) => a + w + PHONE.gap, 0);
  const lead = perched?.after ?? null, inRow = lead !== null && segments.length === 2 && need(0, lead) <= room(segments[0]!) && need(lead, floor.length) <= room(segments[1]!);
  if (inRow) floor.forEach((_, i) => groups[i < lead ? 0 : 1]!.push(i));
  for (let i = 0; i < floor.length && fits && !inRow; i++) {
    const need = widths[i]! + PHONE.gap;
    while (g < segments.length && used + need > room(segments[g]!)) {
      g++;
      used = 0;
    }
    if (g >= segments.length) fits = false;
    else {
      groups[g]!.push(i);
      used += need;
    }
  }
  if (!fits) {
    // The perched one keeps its own part of the width: each side of it takes its share of the crowd, so nobody stands
    // before it with their intent over its own (the Last Park with two debts owed, Velvet and four Bailiffs).
    const sides = segments.filter((s) => s.hi - s.lo >= PHONE.tap);
    const across = sides.length === 0 ? [{ lo: part.from, hi: part.to }] : sides;
    const all = across.reduce((a, s) => a + s.hi - s.lo, 0);
    let from = 0;
    let reached = 0;
    for (const s of across) {
      reached += s.hi - s.lo;
      const to = Math.round((floor.length * reached) / all);
      const group = floor.slice(from, to);
      const need = widths.slice(from, to);
      const over = s.hi - s.lo - need.reduce((a, b) => a + b, 0);
      const step = group.length <= 1 ? 0 : over / (group.length - 1);
      let x = s.lo + (group.length <= 1 ? over / 2 : 0);
      group.forEach((f, i) => {
        out.push({ uid: f.uid, x: x + u * scale.get(f.uid)! * span.get(f.uid)!.left, contact: floorY, drawn: u * scale.get(f.uid)! });
        x += need[i]! + step;
      });
      from = to;
    }
    return out;
  }
  groups.forEach((idx, gi) => {
    const seg = segments[gi]!;
    const sum = idx.reduce((a, i) => a + widths[i]!, 0);
    const spare = (seg.hi - seg.lo - sum) / Math.max(1, idx.length);
    let x = seg.lo + spare / 2;
    for (const i of idx) {
      const f = floor[i]!;
      out.push({ uid: f.uid, x: x + u * scale.get(f.uid)! * span.get(f.uid)!.left, contact: floorY, drawn: u * scale.get(f.uid)! });
      x += widths[i]! + spare;
    }
  });
  return out;
}

/**
 * The fight's layout on a phone box (shape.tsx `FightLayout`). Scuff's drawn height is the largest at which she keeps
 * under the line, every foe keeps its intent under the stage's top, and the foes fit the foes' part side by side; a crowd
 * past the least size stands closer than its rooms. Each foe stands at its party's scale of her (table.tsx `scaleOf`).
 */
export const phoneLayoutOf: LayoutOf = (box, foes, place = "holy-ground") => clearLaid(box, foes, place, phonePerchOf(box, foes, place));
/** The same with its lead on this perch, and nobody's intent under the signs at the page's corner. */
function clearLaid(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, perch: Perched): FightLayout {
  const { x, foot } = cornerSizes(box.size.w, true);
  return clearOfSigns(foes, (low) => laidOut(box, foes, place, perch, low), (f) => f.intent.x + OVER_HEAD.half > x && f.intent.y - intentRoom(unitOf(box), foes.length) < foot);
}
type Perched = { readonly uid: number; readonly perch: Share } | null;

/**
 * The perch a phone's layout stands its lead on: `perchOf`'s, unless it leaves Scuff under her least (the lead's intent, a
 * tap-high row, over a tall figure on a high perch: the Receiver at the Last Park drew her 21 px tall at 750 by 340), when
 * the lead stands on the floor.
 */
export function phonePerchOf(box: DesignBox, foes: readonly { readonly uid: number; readonly enemy: string }[], place: FightPlace): Perched {
  const perch = perchOf(box, foes, place);
  // Seven at the Last Park (Velvet, her two and four Bailiffs owed) with one on the perch: the others' plates and intents
  // lay over each other either side of it (2026-12-23).
  if (perch === null || foes.length >= CROWDED) return null;
  if (hasEnds(place)) return null;
  const l = clearLaid(box, foes, place, perch);
  // Whoever is before him in the row is before him on the stage. Regression (2026-12-23): two of the Pay Wagon's men stood
  // behind it, where the rule lets her land on nobody but those before it.
  const x = (uid: number): number => l.foes.find((f) => f.uid === uid)!.feet.x;
  if (foes.slice(0, foes.findIndex((f) => f.uid === perch.uid)).some((f) => x(f.uid) > x(perch.uid))) return null;
  return l.hero.height * DRAWN_SHARE >= LEAST_HERO * box.size.h ? perch : null;
}

/** Whether a set's perches are its floor's: the two ends of one thing, with a man on each (the Two Brothers' plank), and no perch to lift a lead on. */
const hasEnds = (place: FightPlace): boolean => SET[place].perches.length === 2 && SET[place].perches.every((p) => p.y >= SET[place].floor);

/** The least Scuff is drawn on a phone, as a share of the box's height: a fourteenth, beside a boss twice her height. */
export const LEAST_HERO = 1 / 14;
/** The least the tallest of a fight's foes is, up to three of them, with who stands on him. */
const LEAST_FOE = 1 / 7;
/** Whose face is the fight: as large as the page has room for up to so much of its height, and what he does beside him, so far from his middle in shares of his height. Velvet stands last, on her perch: what she does is on the side nobody stands on. */
const FACES: Readonly<Record<string, { readonly high: number; readonly side: number }>> = { town_clock: { high: 0.32, side: 0.3 }, giant: { high: 0.27, side: 0.3 }, prizefighter: { high: 0.32, side: 0.3 } };

function laidOut(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, perch: Perched, /** Whoever stands under the signs at the page's corner: his intent is under them. */ low: ReadonlySet<number>): FightLayout {
  const { w: W, h: H } = box.size;
  const set = SET[place];
  const card = phoneCard(box);
  const k = unitOf(box), bandTop = floorOf(box), room = intentRoom(k, foes.length);
  const kerb = phoneKerb(box);
  const stage: Rect = { x: 0, y: 0, w: W, h: Math.min(bandTop, Math.round((kerb.y - FLOOR_OVER) / set.floor)) };
  const at = (s: Share) => ({ x: stage.x + s.x * stage.w, y: stage.y + s.y * stage.h });
  const line = phoneLine(box);
  const hero = at(set.hero);
  const floorY = stage.y + set.floor * stage.h;
  const perchedUid = perch?.uid ?? null;
  const perched = perch === null ? null : { uid: perch.uid, ...at(perch.perch), after: place === "last-park" ? null : foes.findIndex((f) => f.uid === perch.uid) };
  // The second end is as far on as keeps what stands over his head clear of the signs at the page's corner: under them everyone is drawn at half the size.
  const ends = hasEnds(place) && foes.length >= 2 && foes.length < CROWDED ? { uids: [foes[0]!.uid, foes[1]!.uid] as const, x: cornerSizes(W, true).x - OVER_HEAD.half } : null;
  const floor = foes.filter((f) => f.uid !== perchedUid && ends?.uids.includes(f.uid) !== true);
  const scale: ReadonlyMap<number, number> = new Map(foes.map((f) => [f.uid, scaleOf(f.enemy)]));
  const span: ReadonlyMap<number, { readonly left: number; readonly right: number }> = new Map(foes.map((f) => [f.uid, roomOf(f)]));
  const crest: ReadonlyMap<number, number> = new Map(foes.map((f) => [f.uid, crestOf(f.enemy)]));
  const wide = (uid: number): number => span.get(uid)!.left + span.get(uid)!.right;
  const part = foesPart(box.size.w), over = (uid: number): number => (low.has(uid) ? underCorner(W, true) : 0) + room;
  const asking = new Set(foes.filter((f) => f.asks === true).map((f) => f.uid));
  const raises = new Set(foes.filter((f) => raisesOf(f.enemy)).map((f) => f.uid));
  const contactOf = (uid: number): number => (uid === perchedUid && perched !== null ? perched.y : floorY);

  // Scuff's drawn height: under what hangs from the top; every foe under the stage's top, its intent's room counted; the foes' rooms
  // side by side in their part, down to the least size.
  // Where that would draw her, or the tallest of them, under the least, what is over his head lies on the top of him instead.
  const under = (top: (uid: number) => number): number => foes.reduce((a, f) => Math.min(a, (contactOf(f.uid) - top(f.uid) - stage.y) / (scale.get(f.uid)! * crest.get(f.uid)!)), Math.max(1, hero.y - TOP.foot));
  let u = Math.max(
    under((uid) => over(uid) + (asking.has(uid) ? OVER_HORNS : 0)),
    Math.min(Math.max(LEAST_HERO, LEAST_FOE / Math.max(...foes.map((f) => scale.get(f.uid)! * Math.max(1, topOf(f.enemy) ?? 1))), ...foes.map((f) => (FACES[f.enemy]?.high ?? 0) / scale.get(f.uid)!)) * H + 1, under((uid) => (low.has(uid) ? underCorner(W, true) : 0))),
  );
  const rooms = foes.reduce((a, f) => a + scale.get(f.uid)! * wide(f.uid), 0);
  if (rooms > 0) {
    const least = (LEAST_TALLEST * H) / Math.max(...foes.map((f) => scale.get(f.uid)!));
    const gaps = PHONE.gap * (foes.length + (perchedUid === null ? 0 : 1));
    const holds = ends === null ? (part.to - part.from - gaps) / rooms : (([l, r]) => (ends.x - part.from - PHONE.gap) / (scale.get(l)! * wide(l) + scale.get(r)! * span.get(r)!.left))(ends.uids);
    u = Math.min(u, Math.max(least, holds));
  }
  // She stands up out of her crouch after a trick: her face stays out from under the place's sign then.
  const hers = Math.min(u, (hero.y - TOP.foot) / HER_TALLEST);
  const placed = standAt(u, floor, perched, ends, part, floorY, scale, span);
  const byUid = new Map(placed.map((p) => [p.uid, p]));

  // From a contact and a drawn height to the stage's feet and height (shape.tsx FEET_DROP, DRAWN_SHARE).
  const feetOf = (x: number, contact: number, drawn: number) => ({ x: Math.round(x), y: Math.round(contact + FEET_DROP * drawn) });
  const heightOf = (drawn: number): number => Math.round(drawn / DRAWN_SHARE);
  const stoneY = kerb.y + kerb.iron;
  // A foe's plate stands under its feet, inside its own part of the width between its neighbours' feet.
  const order = [...placed].sort((a, b) => a.x - b.x);
  const apart = foes.length > 3 ? 3 : PHONE.gap;
  // Each one's intent stands on his head, over what stands at his feet; every second one of a crowd's a row under the lower
  // of its neighbours'.
  const heads = new Map(foes.map((f) => [f.uid, f.head ?? 1]));
  const headOf = (p: (typeof placed)[number]): number => p.contact - p.drawn * crest.get(p.uid)! * heads.get(p.uid)!;
  const onHead = order.map((p) => Math.round(Math.max(stage.y + over(p.uid), Math.min(headOf(p), kerb.y - AT_FEET))));
  const intentY = new Map(order.map((p, i) => [p.uid, foes.length >= CROWDED && i % 2 === 1 ? Math.max(onHead[i]!, onHead[i - 1]!, onHead[i + 1] ?? 0) + room : onHead[i]!]));
  /** Over his head; and where that would lie on his face (the page's corner, or a boss twice her height), beside it, on whichever side nobody's stands; behind it first for one who holds something up before it. One who gets up out of a crouch has it where it is once he is up. */
  const intentAt = (p: (typeof placed)[number]): FightLayout["foes"][number]["intent"] => {
    const y = intentY.get(p.uid)!, face = FACES[foes.find((f) => f.uid === p.uid)!.enemy], off = (face?.side ?? HEAD_SIDE) * p.drawn + OVER_HEAD.half;
    const free = (x: number): boolean => x >= part.from && x + OVER_HEAD.half <= W && order.every((o) => (o.x - p.x) * (x - p.x) <= 0 || Math.abs(o.x - x) >= 2 * OVER_HEAD.half);
    // By where it would be with his head all the way up: one of the Two Brothers has it over his head on either end of his way.
    const up = p.contact - p.drawn * crest.get(p.uid)!;
    if (Math.max(y - (headOf(p) - up), stage.y + over(p.uid)) <= up + 2) return { x: Math.round(p.x), y };
    if (raises.has(p.uid) && free(p.x + off)) return { x: Math.round(p.x + off), y, starts: true };
    if (free(p.x - off)) return { x: Math.round(p.x - off), y, ends: true };
    return { x: Math.round(face !== undefined && free(p.x + off) ? p.x + off : p.x), y };
  };
  // Where a crowd's feet stand closer than their health's figures need, the plates stand apart as little as holds them.
  const joint = Math.round(W * JOINT), each = Math.min(PLATE_HOLDS * k + apart, (part.to - joint) / Math.max(1, order.length));
  const mids = spread(order.map((p) => p.x), each, part.to - each / 2, joint + each / 2);
  const bounds = new Map(order.map((p, i) => [p.uid, { lo: i === 0 ? joint : (mids[i - 1]! + mids[i]!) / 2, hi: i === order.length - 1 ? part.to : (mids[i]! + mids[i + 1]!) / 2 }]));
  // Of a crowd all are as narrow as the narrowest.
  const most = order.length >= CROWDED ? Math.min(...[...bounds.values()].map((b) => b.hi - b.lo)) : Infinity;
  const handX = Math.round(HAND.from * k), handTo = Math.round(W - HAND.off * k);
  const places = foes.map((f) => {
    const p = byUid.get(f.uid)!, { lo, hi } = bounds.get(f.uid)!;
    const w = Math.round(Math.max(PHONE.tap, Math.min(Math.max(PLATE_W * k, PLATE_ONE_ROW + PLATE_CHIP * (f.chips ?? 0)), Math.min(most, hi - lo) - apart)));
    return { x: Math.round(clamp(p.x - w / 2, Math.max(joint + apart / 2, lo + apart / 2), Math.min(part.to, hi - apart / 2) - w)), y: stoneY, w, h: kerb.stone - Math.round(LINES.stands * k) };
  });
  const row = [...places].sort((a, b) => a.x - b.x);
  return {
    u: k,
    stage,
    bandTop,
    kerb: { ...kerb, joints: row.map((c, i) => (i === 0 ? joint : (row[i - 1]!.x + row[i - 1]!.w + c.x) / 2)) },
    hero: { feet: feetOf(hero.x, hero.y, hers), height: heightOf(hers), plate: { x: 0, y: stoneY, w: line.x, h: kerb.stone } },
    foes: foes.map((f, i) => {
      const p = byUid.get(f.uid)!, plate = places[i]!;
      const landX = clamp(p.x, plate.x + LAND_HALF, plate.x + plate.w - LAND_HALF);
      return {
        uid: f.uid,
        feet: feetOf(p.x, p.contact, p.drawn),
        height: heightOf(p.drawn),
        plate,
        intent: intentAt(p),
        land: { x: Math.round(landX), y: Math.round(Math.min(p.contact, kerb.y) - LAND_HALF) },
        ...(bareHead(f.enemy) ? { holds: true as const } : {}),
      };
    }),
    line,
    hand: { x: handX, y: bandTop + Math.round(LINES.hand * k), w: handTo - handX, h: card.h },
    counters: { x: 0, y: bandTop, w: handX, h: H - bandTop },
    endColumn: { x: handTo, y: bandTop, w: W - handTo, h: H - bandTop },
  } satisfies FightLayout;
}
