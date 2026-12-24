// The fight's layout on the phone form (T7 r5, unit phone, 2026-12-20; the contract is shape.tsx `LayoutOf`): a phone
// held on its side, its box 712 by 300 to 932 by 430 at scale 1 (packages/shell/src/layout/screens.ts `FORMS.phone`),
// so a design px is a CSS px. Every size is read from the box and the shell's PHONE (theme/css.ts), whose numbers the
// harness holds to targets.ts `screen.phone-press`, `screen.phone-text` and `screen.phone-rules`.
//
// - The stage from the top, the kerb under it (docs/yard/only-skating/frame.md, section 1), the band along the foot: the
//   piles and Energy at its left, the hand, UNDO over the kicktail at its right.
// - The stage stands every figure on its set's levels (shape.tsx `SET`), as the desk does, so the Theatre's rail, floor
//   and perches stand under the same feet: Scuff on what she rides, a boss or a hard fight's lead on the first perch,
//   the rest on the floor across the foes' part.
// - The kerb is the desk's, lower: the line runs on its iron, her health and what is hers stand on the left of its stone and
//   each foe's health on the right of it, under him. The stage is as high as brings the floor down to the iron.
// - The spot's rule hangs from the top over Scuff, so the foes have the whole height of the stage: they are what is tallest.
// - The hand is one row: side by side while the cards fit, else fanned with every spine at least a tap wide.
//
// Pure: the same box, foes and place give the same layout.

import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { HandRules } from "../hand-row.ts";
import { look } from "../art.tsx";
import { game } from "../../content/index.ts";
import { FOES } from "../../content/keys.ts";
import { STICKER_W } from "../line.tsx";
import { cornerSizes } from "../margins.ts";
import type { FightLayout, FightPlace, LaidFoe, LayoutOf, Share } from "../shape.tsx";
import { DRAWN_SHARE, FEET_DROP, SET } from "../shape.tsx";
import { SLOT, apart as spread, clearOfSigns, crestOf, roomOf, scaleOf } from "../table.tsx";

// ---- sizes, in design px (a CSS px on a phone) ----------------------------------------------------------------------------

/**
 * A hand card's height: a share of the box's height, held between the least that has its picture, its name and its signs one under another and the most.
 */
export const CARD_H = { share: 0.3, least: 102, most: 128 } as const;
/** The least a hand card is wide on a phone while the row has the room: the longest word of a name stands on one line of it. */
const CARD_W_LEAST = 106;
/** The band's room over and under the hand's cards. */
export const BAND_PAD = 6;
/** The band's left column: Energy beside the two piles stacked, each pile a tap's size and a little. */
export const WHEEL = 48;
export const PILE = 48;
export const COUNTERS_W = WHEEL + 4 + PILE;
/** The band's right column: UNDO over the kicktail sticker (line.tsx `Sticker`, STICKER_W wide and 64 high). */
export const END_W = STICKER_W;
export const STICKER_H = 64;
/** The kerb over the band: its iron, which the line runs on, and its stone, a tap high. */
export const KERB = { iron: 32, stone: PHONE.tap } as const;
/** How far over the iron the floor of a place stands: a figure's soles are drawn a little under it. */
const FLOOR_OVER = 8;
/**
 * The line's row on the iron (phone/line.tsx): one cell a thing, each a tap wide but the points', which carries
 * more; and how far along the page it reaches, what she owes and her parts coming after it.
 */
export const LINE_CELL = { points: 52, count: PHONE.tap } as const;
const LINE_TO = 0.72;
/** What hangs from the top of the stage over Scuff, the spot's rule or a choice the hand has to answer, and what is said under it. */
export const TOP = { edge: 8, foot: 48 } as const;
/**
 * A foe's part of the stone: his health and its bar in one row, the bar's place his landing's once there is one, and what
 * stands on him at his feet (sheet.ts, phone/fight.tsx `OnStone`). PLATE_W, or as wide as its chips ask, inside its own part of the width.
 */
export const PLATE_H = KERB.stone;
const PLATE_W = 170;
/** The least a foe's part is wide: three figures of health and a little of its bar. */
const PLATE_HOLDS = 62;
/**
 * An intent's chip on a phone: drawn 21 px high at the plates' unit (PHONE.u; measured in the build at 844 by 390), and
 * pressed as a tap's square centred on it (the shell pads it to PHONE.tap), so its press area stands `below` under the
 * row's foot and `above` over it.
 */
export const INTENT_CHIP = { half: 44, drawn: 21, below: Math.ceil((PHONE.tap - 21) / 2), above: 21 + Math.ceil((PHONE.tap - 21) / 2) } as const;
/** Room over a foe's head for its intent's chips, their press area's top on the page's (the row's foot on the head, `INTENT_GAP`). */
export const INTENT_ROOM = INTENT_CHIP.above;
/** How far over its figure's head a foe's intent stands on a phone: on it, the room a tap-high row of chips takes being dear. */
const INTENT_GAP = 0;
/** How far a foe's head reaches to a side, as a share of his height: an intent beside it ends there. */
const HEAD_SIDE = 0.2;
/** Beside so many heads there is the room for it. Of more, it lies on the face of whoever stands there. */
const BESIDE_MOST = 4;
/** What share of their size the fighters keep where all stand low enough for it over his head, or it is not laid there: beside it, and on a crowd's faces. */
const KEEPS = { beside: 0.9, faces: 0.75 } as const;
/** How much more room there is over a Bailiff who asks a debt back: that stands over his chips (phone/fight.tsx `asksAt`), and not across the horns under them. */
const OVER_HORNS = 9;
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

/** The kerb's place on a phone box: over the band. */
export function phoneKerb(box: DesignBox): FightLayout["kerb"] {
  return { y: box.size.h - (phoneCard(box).h + 2 * BAND_PAD) - KERB.iron - KERB.stone, ...KERB };
}

/** The line's rect on a phone box: the iron, from the page's margin. */
export function phoneLine(box: DesignBox): Rect {
  return { x: PHONE.edge, y: phoneKerb(box).y, w: Math.round(box.size.w * LINE_TO) - PHONE.edge, h: KERB.iron };
}

/**
 * How a phone's hand lies (../hand-row.ts): a card is too small for its words there, so each is told by its cost, its
 * picture, its name and its signs (../hand-slim.tsx), and one pressed or picked up is `large`, whole, over the row's foot.
 */
export const phoneRow = (card: { readonly w: number }, large: number): HandRules => ({ most: card.w, whole: Number.POSITIVE_INFINITY, sight: PHONE.tap, gap: PHONE.gap, lap: 8, grows: 1, large });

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
  return { x, y, w: foesPart(box.size.w).from - PHONE.gap - x, h: Math.max(0, l.kerb.y - LINE_PRESS - y) };
}
/** How far over the iron the line's cells are pressed (phone/line.tsx). */
export const LINE_PRESS = PHONE.tap - KERB.iron;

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
/** A row of intents drawn, and the room to the next. */
const INTENT_ROW = INTENT_CHIP.drawn + 2;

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
  perched: { readonly uid: number; readonly x: number; readonly y: number } | null,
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
  const widths = floor.map((f) => u * scale.get(f.uid)! * wide(f.uid));
  const room = (g: { readonly lo: number; readonly hi: number }) => g.hi - g.lo + 0.5;
  // Fill the segments in board order, a room and a gap each.
  const groups: number[][] = segments.map(() => []);
  let g = 0;
  let used = 0;
  let fits = segments.length > 0 || floor.length === 0;
  for (let i = 0; i < floor.length && fits; i++) {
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
export const phoneLayoutOf: LayoutOf = (box, foes, place = "holy-ground") => {
  const perch = phonePerchOf(box, foes, place), { x, foot } = cornerSizes(box.size.w, true);
  const [over, under] = [true, false].map((over) => clearOfSigns(foes, (low) => laidOut(box, foes, place, perch, { low, over }), (f) => f.intent.x + INTENT_CHIP.half > x && f.intent.y - INTENT_CHIP.drawn < foot)) as [FightLayout, FightLayout];
  return over.hero.height >= under.hero.height * KEEPS[foes.length > BESIDE_MOST ? "faces" : "beside"] ? over : under;
};

/**
 * The perch a phone's layout stands its lead on: `perchOf`'s, unless it leaves Scuff under her least (the lead's intent, a
 * tap-high row, over a tall figure on a high perch: the Receiver at the Last Park drew her 21 px tall at 750 by 340), when
 * the lead stands on the floor.
 */
export function phonePerchOf(box: DesignBox, foes: readonly { readonly uid: number; readonly enemy: string }[], place: FightPlace): { readonly uid: number; readonly perch: Share } | null {
  const perch = perchOf(box, foes, place);
  // Seven at the Last Park (Velvet, her two and four Bailiffs owed) with one on the perch: the others' plates and intents
  // lay over each other either side of it (2026-12-23).
  if (perch === null || foes.length >= CROWDED) return null;
  const l = laidOut(box, foes, place, perch);
  // Whoever is before him in the row is before him on the stage. Regression (2026-12-23): two of the Pay Wagon's men stood
  // behind it, where the rule lets her land on nobody but those before it.
  const x = (uid: number): number => l.foes.find((f) => f.uid === uid)!.feet.x;
  if (foes.slice(0, foes.findIndex((f) => f.uid === perch.uid)).some((f) => x(f.uid) > x(perch.uid))) return null;
  return l.hero.height * DRAWN_SHARE >= LEAST_HERO * box.size.h ? perch : null;
}

/** The least Scuff is drawn on a phone, as a share of the box's height: a fourteenth, beside a boss twice her height. */
export const LEAST_HERO = 1 / 14;

function laidOut(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, perch: { readonly uid: number; readonly perch: Share } | null, /** Whoever stands under the signs at the page's corner, and whether his intent has its room between them and his head (`over`), or his head is right under them. */ corner: { readonly low: ReadonlySet<number>; readonly over: boolean } = { low: new Set(), over: true }): FightLayout {
  const { w: W, h: H } = box.size;
  const set = SET[place];
  const card = phoneCard(box);
  const bandTop = H - (card.h + 2 * BAND_PAD);
  const kerb = phoneKerb(box);
  const stage: Rect = { x: 0, y: 0, w: W, h: Math.min(bandTop, Math.round((kerb.y - FLOOR_OVER) / set.floor)) };
  const at = (s: Share) => ({ x: stage.x + s.x * stage.w, y: stage.y + s.y * stage.h });
  const line = phoneLine(box);
  const hero = at(set.hero);
  const floorY = stage.y + set.floor * stage.h;
  const perchedUid = perch?.uid ?? null;
  const perched = perch === null ? null : { uid: perch.uid, ...at(perch.perch) };
  const floor = foes.filter((f) => f.uid !== perchedUid);
  const scale: ReadonlyMap<number, number> = new Map(foes.map((f) => [f.uid, scaleOf(f.enemy)]));
  const span: ReadonlyMap<number, { readonly left: number; readonly right: number }> = new Map(foes.map((f) => [f.uid, roomOf(f)]));
  const crest: ReadonlyMap<number, number> = new Map(foes.map((f) => [f.uid, crestOf(f.enemy)]));
  const wide = (uid: number): number => span.get(uid)!.left + span.get(uid)!.right;
  const part = foesPart(box.size.w), signs = cornerSizes(W, true), { foot } = signs, { low } = corner;
  const contactOf = (uid: number): number => (uid === perchedUid && perched !== null ? perched.y : floorY);

  // Scuff's drawn height: under what hangs from the top; every foe under the stage's top, its intent's room counted; the foes' rooms
  // side by side in their part, down to the least size.
  let u = Math.max(1, hero.y - TOP.foot);
  for (const f of foes) u = Math.min(u, (contactOf(f.uid) - (low.has(f.uid) ? foot + (corner.over ? INTENT_CHIP.drawn : 0) : INTENT_ROOM + (f.asks === true ? OVER_HORNS : 0)) - stage.y) / (scale.get(f.uid)! * crest.get(f.uid)!));
  const rooms = foes.reduce((a, f) => a + scale.get(f.uid)! * wide(f.uid), 0);
  if (rooms > 0) {
    const least = (LEAST_TALLEST * H) / Math.max(...foes.map((f) => scale.get(f.uid)!));
    const gaps = PHONE.gap * (foes.length + (perchedUid === null ? 0 : 1));
    u = Math.min(u, Math.max(least, (part.to - part.from - gaps) / rooms));
  }
  const placed = standAt(u, floor, perched, part, floorY, scale, span);
  const byUid = new Map(placed.map((p) => [p.uid, p]));

  /** Over his head; beside it where that is right under the corner's signs; and one that only reaches under them ends before them. */
  const intentAt = (p: (typeof placed)[number], y: number, atHead: boolean): FightLayout["foes"][number]["intent"] => {
    const ends = atHead ? p.x - HEAD_SIDE * p.drawn : y - INTENT_CHIP.drawn < foot && p.x < signs.x ? signs.x - PHONE.gap : Infinity;
    return ends < p.x + INTENT_CHIP.half ? { x: Math.round(ends - INTENT_CHIP.half), y, ends: true } : { x: Math.round(p.x), y };
  };

  // From a contact and a drawn height to the stage's feet and height (shape.tsx FEET_DROP, DRAWN_SHARE).
  const feetOf = (x: number, contact: number, drawn: number) => ({ x: Math.round(x), y: Math.round(contact + FEET_DROP * drawn) });
  const heightOf = (drawn: number): number => Math.round(drawn / DRAWN_SHARE);
  const stoneY = kerb.y + kerb.iron;
  // A foe's plate stands under its feet, inside its own part of the width between its neighbours' feet.
  const order = [...placed].sort((a, b) => a.x - b.x);
  const apart = foes.length >= CROWDED ? 3 : PHONE.gap;
  // Each one's intent stands on his head, over what stands at his feet; every second one of a crowd's a row under the lower
  // of its neighbours'.
  const heads = new Map(foes.map((f) => [f.uid, f.head]));
  const headOf = (p: (typeof placed)[number]): number => p.contact - p.drawn * crest.get(p.uid)! * (heads.get(p.uid) ?? 1);
  const onHead = order.map((p) => Math.round(Math.max(stage.y + (low.has(p.uid) ? foot + INTENT_CHIP.drawn + 1 : INTENT_ROOM), Math.min(headOf(p) - INTENT_GAP, kerb.y - AT_FEET - INTENT_CHIP.below))));
  const beside = new Set(order.filter((p) => !corner.over && foes.length <= BESIDE_MOST && low.has(p.uid) && headOf(p) < foot + INTENT_CHIP.drawn).map((p) => p.uid));
  const intentY = new Map(order.map((p, i) => [p.uid, foes.length >= CROWDED && i % 2 === 1 ? Math.max(onHead[i]!, onHead[i - 1]!, onHead[i + 1] ?? 0) + INTENT_ROW : onHead[i]!]));
  // Where a crowd's feet stand closer than their health's figures need, the plates stand apart as little as holds them.
  const each = Math.min(PLATE_HOLDS + apart, (part.to - part.from) / Math.max(1, order.length));
  const mids = spread(order.map((p) => p.x), each, part.to - each / 2, part.from + each / 2);
  const bounds = new Map(order.map((p, i) => [p.uid, { lo: i === 0 ? part.from : (mids[i - 1]! + mids[i]!) / 2, hi: i === order.length - 1 ? part.to : (mids[i]! + mids[i + 1]!) / 2 }]));
  const counters: Rect = { x: 0, y: bandTop, w: PHONE.edge + COUNTERS_W, h: H - bandTop };
  const endColumn: Rect = { x: W - PHONE.edge - END_W, y: bandTop, w: END_W, h: H - bandTop };
  const handX = counters.w + PHONE.gap;
  return {
    stage,
    bandTop,
    kerb,
    hero: { feet: feetOf(hero.x, hero.y, u), height: heightOf(u), plate: { x: 0, y: stoneY, w: part.from - PHONE.gap, h: PLATE_H } },
    foes: foes.map((f) => {
      const p = byUid.get(f.uid)!;
      const { lo, hi } = bounds.get(f.uid)!;
      const plateW = Math.round(Math.max(PHONE.tap, Math.min(Math.max(PLATE_W, PLATE_ONE_ROW + PLATE_CHIP * (f.chips ?? 0)), hi - lo - apart)));
      const plateX = Math.round(clamp(p.x - plateW / 2, Math.max(part.from - PHONE.gap, lo + apart / 2), Math.min(part.to, hi - apart / 2) - plateW));
      const landX = clamp(p.x, plateX + LAND_HALF, plateX + plateW - LAND_HALF);
      return {
        uid: f.uid,
        feet: feetOf(p.x, p.contact, p.drawn),
        height: heightOf(p.drawn),
        plate: { x: plateX, y: stoneY, w: plateW, h: PLATE_H },
        intent: intentAt(p, intentY.get(f.uid)!, beside.has(f.uid)),
        land: { x: Math.round(landX), y: Math.round(Math.min(p.contact, kerb.y) - LAND_HALF) },
      };
    }),
    line,
    hand: { x: handX, y: bandTop + BAND_PAD, w: endColumn.x - PHONE.gap - handX, h: card.h },
    counters,
    endColumn,
  } satisfies FightLayout;
}
