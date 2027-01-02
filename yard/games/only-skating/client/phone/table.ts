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

import { raisesOf } from "../people.ts";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { HandRules } from "../hand-row.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../content/keys.ts";
import { hangOver } from "../chalked.ts";
import { cornerSizes } from "../margins.ts";
import type { FightLayout, FightPlace, LaidFoe, LayoutOf, Share } from "../shape.tsx";
import { DRAWN_SHARE, FEET_DROP, SET } from "../shape.tsx";
import { unitOf } from "../unit.ts";
import { SLOT, crestOf, roomOf, scaleOf } from "../table.tsx";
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
const LINES = { stone: 58, stands: 34, hers: 19, land: 28, hand: 2, foot: 7 } as const;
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
export const OVER_HEAD = { splash: 43, deed: 28, crowd: 27, gap: 3, half: 44, /** One blow and nothing beside it, which is all that the two at the ends of one thing do. */ blow: 28 } as const;
/** How far a foe's head reaches to a side, as a share of his height: an intent beside it ends there. */
const HEAD_SIDE = 0.2;
/** How much more room there is over a daemon who asks a debt back: that stands over his splash (phone/fight.tsx `asksAt`), and not across the horns under it. */
const OVER_HORNS = 9;
/** The least of its size what stands over a head is drawn at, where his column is narrow. */
export const LEAST_OVER = 0.62;
/** Room over a foe's head for that, on a page `k` px a drawn one. */
const intentRoom = (k: number, foes: number): number => Math.ceil((foes >= CROWDED ? OVER_HEAD.crowd : OVER_HEAD.splash) * k) + OVER_HEAD.gap;
/** The same for two of them, one over the other: of four and more some have more to say than their columns are wide, and say it over their neighbours' heads. Whoever stands under the signs at the page's corner has room for one of them, or everyone would be drawn small for him. */
const signRoom = (k: number, foes: number, cornered: boolean): number => (cornered ? intentRoom(k, foes) : foes >= CROWDED ? 2 * intentRoom(k, foes) : foes > PERCHED_MOST ? Math.max(intentRoom(k, foes), 2 * (Math.ceil(OVER_HEAD.splash * LEAST_OVER * k) + OVER_HEAD.gap)) : intentRoom(k, foes));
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

/**
 * Where her board begins under the kerb on a phone box: as low as leaves her cards their height, and all over it is the stage's. Regression (a phone held upright in another
 * app's browser, 2027-01-02: 660 by 393, lying sideways): it hung on the page's width, and a fifth of the window lay empty under the cards.
 */
const floorOf = (box: DesignBox): number => Math.round(box.size.h - phoneCard(box).h - (LINES.hand + LINES.foot) * unitOf(box));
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
 * fifth less than at rest, so that at rest five of them stand as wide as drawn (the owner's sheet, 2026-12-24: step 93; ten
 * lie a little closer in the same field, and the one a finger slides onto comes up).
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

/** From so many foes on, a phone's crowd stands in even rooms, and what is over their heads is drawn small. */
export const CROWDED = 7;
/** Up to so many, one who leads them stands on a perch: of more each has a narrow column, and all of them stand on the floor. */
const PERCHED_MOST = 3;
/** One of them as he is laid: where his soles are, his height in Scuffs, the room his drawing takes to either side and the top of it in shares of his height, and how far down the stage is taken over him, without and with what he will do. */
type Standing = { readonly uid: number; readonly contact: number; readonly scale: number; readonly span: ReturnType<typeof roomOf>; readonly crest: number; readonly head: number; readonly face: { readonly high: number; readonly side: number } | undefined; readonly raises: boolean; readonly top: number; readonly over: number };

/** What one of a row has to either side of the middle of his column: the least his part of the stone asks, and his drawing. `apart`: clear ground lies before him. */
type Beside = { readonly left: number; readonly right: number; readonly apart?: true };
/** So much of it, as a share of a column. Regression (2026-12-25): at The Teeming, Grown the two ends of the beam could not be told apart on a phone, where all of them stood as far from each other. */
const CLEAR = 0.6;
/**
 * The middles of the columns of the page the foes have, left to right as the row has them: one for each, and all that is a
 * foe's stands about it, his figure, what is over his head, his health and the landing on him. `least`: how wide one is at
 * the least; `sides`: what each one's drawing takes. Between `from` and `to` on the stone, and the drawings from `free` on
 * the stage. Some have a place of their own (`pins`: on a perch). What is over is shared out between them; where the
 * drawings have no room beside each other the columns stand as near as they need to, and never nearer than `least`. Null
 * where one with a place of his own leaves the others no room.
 */
function columnsOf(sides: readonly Beside[], least: number, { from, to, free }: { readonly from: number; readonly to: number; readonly free: number }, pins: ReadonlyMap<number, number> = new Map()): { readonly xs: readonly number[]; /** Whether every drawing has its room. */ readonly roomy: boolean } | null {
  const n = sides.length, xs: number[] = [];
  // A page after the last fight may have nobody left to stand there.
  if (n === 0) return { xs, roomy: true };
  /** From the edge or the one before (`i - 1`) to the middle of the `i`th: with room for the drawings, and at the least. */
  const step = (i: number): { readonly want: number; readonly least: number } => {
    if (i === 0) return { want: Math.max(least / 2, free - from + sides[0]!.left), least: least / 2 };
    if (i === n) return { want: Math.max(least / 2, sides[n - 1]!.right), least: least / 2 };
    const own = sides[i]!.apart === true ? least * (1 + CLEAR) : least;
    return { want: Math.max(own, sides[i - 1]!.right + sides[i]!.left + PHONE.gap), least: own };
  };
  let roomy = true, at = from, first = 0;
  for (const end of [...[...pins.keys()].sort((a, b) => a - b), n]) {
    const steps = Array.from({ length: end - first + 1 }, (_, i) => step(first + i)), room = (end === n ? to : pins.get(end)!) - at;
    const want = steps.reduce((a, x) => a + x.want, 0), tight = steps.reduce((a, x) => a + x.least, 0);
    if (room < tight - 0.5) return null;
    if (room < want - 0.5) roomy = false;
    // Half a share at an edge, for the half of a column that is there; whoever has a place of his own takes none.
    const part = steps.map((_, i) => ((first + i === 0 && !pins.has(0)) || first + i === n ? 0.5 : 1)), parts = part.reduce((a, x) => a + x, 0);
    const over = (room - want) / parts, way = want - tight <= 0 ? 0 : (room - tight) / (want - tight);
    steps.forEach((x, i) => {
      at += over >= 0 ? x.want + over * part[i]! : x.least + (x.want - x.least) * Math.min(1, way);
      if (first + i < n) xs.push(at);
    });
    first = end + 1;
  }
  return { xs, roomy };
}

/**
 * The fight's layout on a phone box (shape.tsx `FightLayout`). Scuff's drawn height is the largest at which she keeps
 * under the line, every foe keeps its intent under the stage's top, and the foes fit the foes' part side by side; a crowd
 * past the least size stands closer than its rooms. Each foe stands at its party's scale of her (table.tsx `scaleOf`).
 */
export const phoneLayoutOf: LayoutOf = (box, foes, place = "holy-ground") => clearLaid(box, foes, place, phonePerchOf(box, foes, place)) ?? clearLaid(box, foes, place, null)!;
/** The same with its lead on this perch, and nobody's intent under the signs at the page's corner, nor on a number of the place's own that hangs over him. */
function clearLaid(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, perch: Perched): FightLayout | null {
  const { x, foot } = cornerSizes(box.size.w, true), hung = hangOver(place, box.size.w), tops = new Map(foes.slice(0, hung.n).map((f) => [f.uid, hung.foot]));
  for (;;) {
    const l = laidOut(box, foes, place, perch, tops), more = l?.foes.filter((f) => !tops.has(f.uid) && f.intent.x + Math.min(hasEnds(place) ? OVER_HEAD.blow : OVER_HEAD.half, f.plate.w / 2) > x && f.intent.y - signRoom(unitOf(box), foes.length, false) < foot) ?? [];
    if (more.length === 0) return l;
    for (const f of more) tops.set(f.uid, foot);
  }
}
type Perched = { readonly uid: number; readonly perch: Share } | null;

/**
 * The perch a phone's layout stands its lead on: `perchOf`'s, unless it leaves Scuff under her least (the lead's intent, a
 * tap-high row, over a tall figure on a high perch: Her Highness at the Last Park drew her 21 px tall at 750 by 340), when
 * the lead stands on the floor.
 */
function phonePerchOf(box: DesignBox, foes: readonly { readonly uid: number; readonly enemy: string }[], place: FightPlace): Perched {
  // Velvet, and who comes out of her, are as large as the page has room for, and that is over the floor.
  if (foes.length === 1 && OVER_THE_FLOOR.has(foes[0]!.enemy)) return null;
  const perch = perchOf(box, foes, place);
  if (perch === null || foes.length > PERCHED_MOST) return null;
  if (hasEnds(place)) return null;
  const l = clearLaid(box, foes, place, perch);
  return l !== null && l.hero.height * DRAWN_SHARE >= LEAST_HERO * box.size.h ? perch : null;
}

/** Whether a set's perches are its floor's: the two ends of one thing, with a man on each (the Two Brothers' plank), and no perch to lift a lead on. */
const hasEnds = (place: FightPlace): boolean => SET[place].perches.length === 2 && SET[place].perches.every((p) => p.y >= SET[place].floor);

/** The least Scuff is drawn on a phone, as a share of the box's height: a fourteenth, beside a boss twice her height. */
export const LEAST_HERO = 1 / 14;
/** The least the tallest of a fight's foes is, up to three of them, with who stands on him. */
const LEAST_FOE = 1 / 7;
/** Whose face is the fight: as large as the page has room for up to so much of its height, and what he does beside him, so far from his middle in shares of his height. */
const FACES: Readonly<Record<string, { readonly high: number; readonly side: number }>> = { town_clock: { high: 0.32, side: 0.3 }, giant: { high: 0.27, side: 0.3 }, prizefighter: { high: 0.32, side: 0.3 }, receiver: { high: 0.42, side: 0.34 }, velvet: { high: 0.36, side: 0.3 },
  butchers_bill: { high: 0.3, side: 0.34 }, old_bellyful: { high: 0.3, side: 0.34 }, too_much: { high: 0.32, side: 0.3 }, told_you_so: { high: 0.32, side: 0.3 } };
/** Who of them stands there alone; and how far over it Velvet's wheels are, a share of the stage's height (the owner, 31 December 2026: "remember that Velvet can't touch the ground!"). Her Highness is painted so. */
const OVER_THE_FLOOR: ReadonlySet<string> = new Set(["velvet", "receiver"]), VELVET_OVER = 0.06;
/** Velvet stands among daemons twice her weight: on a phone, where all of them are small, larger than the largest of them by so much; but not beside Her Highness. */
const OVER_THE_REST: Readonly<Record<string, number>> = { velvet: 1.18 };
/** Each foe's height in Scuffs on a phone. */
function scalesOf(foes: readonly LaidFoe[]): ReadonlyMap<number, number> {
  const own = foes.map((f) => scaleOf(f.enemy));
  return new Map(foes.map((f, i) => [f.uid, Math.max(own[i]!, (OVER_THE_REST[f.enemy] ?? 0) * Math.max(0, ...own.filter((_, j) => j !== i && foes[j]!.enemy !== "receiver")))]));
}

/** The fight's layout where so much of the stage's top is taken over each of them (`tops`). Null where who leads has no place on this perch: the others have no room beside it. */
function laidOut(box: DesignBox, foes: readonly LaidFoe[], place: FightPlace, perch: Perched, tops: ReadonlyMap<number, number>): FightLayout | null {
  const { w: W, h: H } = box.size, n = foes.length;
  const set = SET[place];
  const card = phoneCard(box);
  const k = unitOf(box), bandTop = floorOf(box), room = intentRoom(k, n);
  const kerb = phoneKerb(box);
  const stage: Rect = { x: 0, y: 0, w: W, h: Math.min(bandTop, Math.round((kerb.y - FLOOR_OVER) / set.floor)) };
  const at = (s: Share) => ({ x: stage.x + s.x * stage.w, y: stage.y + s.y * stage.h });
  const line = phoneLine(box);
  const hero = at(set.hero), floorY = stage.y + set.floor * stage.h;
  const scale = scalesOf(foes);
  const all = foes.map((f): Standing => {
    const contact = f.uid === perch?.uid ? at(perch.perch).y : floorY - (f.enemy === "velvet" ? Math.round(VELVET_OVER * stage.h) : 0), top = stage.y + (tops.get(f.uid) ?? 0), crest = crestOf(f.enemy);
    return { uid: f.uid, contact, scale: scale.get(f.uid)!, span: roomOf(f), crest, head: f.head ?? 1, face: n > 1 && f.enemy === "velvet" ? undefined : FACES[f.enemy], raises: raisesOf(f.enemy), top, over: top + signRoom(k, n, tops.has(f.uid)) + (f.asks === true ? OVER_HORNS : 0) };
  });
  /** Scuff's height at which he is as high as that: what is over his head under it, or his head itself. */
  const least = (of: readonly Standing[], top: (s: Standing) => number): number => of.reduce((a, s) => Math.min(a, (s.contact - top(s)) / (s.scale * s.crest)), Infinity);
  /** Whether what one of them will do may stand beside his head: never in a crowd, and not where the others leave no room for it. */
  let beside = n <= PERCHED_MOST;
  /** How high he is drawn with her drawn `u` high: whose face is the fight is as large as the page has room for. */
  const drawnAt = (s: Standing, u: number): number => Math.max(u * s.scale, s.face === undefined ? 0 : Math.min(s.face.high * H, (s.contact - (beside ? s.top : s.over)) / s.crest));
  /** What he will do stands beside his head where there is not the room over it: how far from his middle, to the right of one who holds something up before it. */
  const asideAt = (s: Standing, drawn: number, x: number | null): number => {
    if (!beside || s.contact - drawn * s.crest >= s.top + room - 2) return 0;
    const off = (s.face?.side ?? HEAD_SIDE) * drawn + OVER_HEAD.half, ways = s.raises ? [off, -off] : [-off, off];
    return x === null ? ways[0]! : (ways.find((d) => x + d - OVER_HEAD.half >= part.from && x + d + OVER_HEAD.half <= W) ?? 0);
  };
  const part = foesPart(W), joint = Math.round(W * JOINT), apart = n > PERCHED_MOST ? 3 : PHONE.gap;
  /** As far on as what stands over a head is clear of the signs at the page's corner: under them everyone is drawn at half the size. */
  // Two at the two ends of one thing (`hasEnds`) have more of it between them than a column.
  const ends = hasEnds(place) && n >= 2 && n < CROWDED, clear = Math.floor(cornerSizes(W, true).x - (ends ? OVER_HEAD.blow : OVER_HEAD.half)), groundsTo = (to: number): number => (ends || n >= CROWDED ? 0 : foes.slice(1, to).filter((f) => f.apart === true).length), grounds = groundsTo(n);
  // Before who leads, on his perch, there is less than the whole of it for the others and that ground.
  const lead = foes.findIndex((f) => f.uid === perch?.uid), upTo = groundsTo(lead + 1) === 0 ? Infinity : (at(perch!.perch).x - joint) / (lead + 0.5 + CLEAR * groundsTo(lead + 1));
  const narrowest = Math.min(upTo, PLATE_HOLDS * k + apart, (part.to - joint) / Math.max(1, n + CLEAR * (ends && n > 4 ? 1 : grounds)), ends ? (clear - joint) / 1.5 : Infinity), stone = { from: joint, to: part.to, free: part.from };
  /** Everybody's column with her drawn `u` high, and each with a place of his own at it. */
  const columnsAt = (u: number): ReturnType<typeof columnsOf> => {
    const pins = new Map<number, number>(), sides = all.map((s, i): Beside => {
      const d = drawnAt(s, u), left = d * s.span.left, right = d * s.span.right, own = s.uid === perch?.uid ? clamp(at(perch.perch).x, part.from + left, part.to - right) : null, aside = asideAt(s, d, own);
      if (own !== null) pins.set(i, own);
      return { left: Math.max(left, OVER_HEAD.half - aside), right: Math.max(right, aside === 0 ? 0 : aside + OVER_HEAD.half), ...(grounds > 0 && foes[i]!.apart === true ? { apart: true as const } : {}) };
    });
    // One alone, and the second of those two, stands no further on than that; and the first of them where their part of the stage begins.
    if (n === 1 && pins.size === 0 && (joint + part.to) / 2 > clear && clear - sides[0]!.left >= part.from) pins.set(0, clear);
    if (ends) pins.set(0, joint + Math.max(narrowest / 2, part.from - joint + sides[0]!.left)).set(1, Math.min(clear, part.to - narrowest * (n - 1.5)));
    return columnsOf(sides, narrowest, stone, pins);
  };

  // Scuff's drawn height: under what hangs from the top, and every foe with room over his head for what he will do. She is
  // never drawn under the least, nor any of up to three: what he will do stands beside his head there, or on it.
  const hang = Math.max(1, hero.y - TOP.foot), whole = Math.min(hang, least(all, (s) => s.over));
  const few = Math.max(LEAST_HERO, n > PERCHED_MOST ? 0 : LEAST_FOE / Math.max(...foes.map((f) => scale.get(f.uid)! * Math.max(1, crestOf(f.enemy))))) * H + 1;
  // And she is as large as his face asks whose face is the fight, where the others are whole beside him.
  const facing = Math.min(Math.max(0, ...all.map((s) => (s.face?.high ?? 0) / s.scale)) * H, least(all.filter((s) => s.face === undefined), (s) => s.over));
  // As large as leaves every drawing its room beside the next one's; a crowd at the least size stands closer than that.
  const fit = (most: number): { readonly u: number; readonly roomy: boolean } => {
    if (n === 0 || columnsAt(most)?.roomy === true) return { u: most, roomy: true };
    let lo = Math.min(most, (LEAST_TALLEST * H) / Math.max(...all.map((s) => s.scale))), hi = most;
    if (columnsAt(lo)?.roomy !== true) return { u: lo, roomy: false };
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (columnsAt(mid)?.roomy === true) lo = mid; else hi = mid; }
    return { u: lo, roomy: true };
  };
  let { u, roomy } = fit(Math.max(whole, Math.min(hang, Math.max(few, facing), least(all, (s) => s.top))));
  if (beside && !roomy) (beside = false), ({ u } = fit(Math.max(whole, Math.min(hang, few, least(all, (s) => s.top)))));
  const columns = columnsAt(u);
  if (columns === null && perch !== null) return null;
  // She stands up out of her crouch after a trick: her face stays out from under the place's sign then.
  const hers = Math.min(u, (hero.y - TOP.foot) / HER_TALLEST);
  const xs = (columns ?? columnsOf(all.map(() => ({ left: 0, right: 0 })), narrowest, stone)!).xs.map(Math.round);

  // From a contact and a drawn height to the stage's feet and height (shape.tsx FEET_DROP, DRAWN_SHARE).
  const feetOf = (x: number, contact: number, drawn: number) => ({ x: Math.round(x), y: Math.round(contact + FEET_DROP * drawn) });
  const heightOf = (drawn: number): number => Math.round(drawn / DRAWN_SHARE);
  const stoneY = kerb.y + kerb.iron;
  /** The top of him, a head's width and a third of him down. */
  const headAt = (s: Standing, x: number, drawn: number): Rect => ({ x: x - HEAD_SIDE * drawn, y: Math.round(s.contact - drawn * s.crest * s.head), w: 2 * HEAD_SIDE * drawn, h: drawn / 3 });
  /** What he will do: on his head, over what stands at his feet, or beside it. One who gets up out of a crouch has it where it is once he is up. */
  const intentAt = (s: Standing, x: number, drawn: number): FightLayout["foes"][number]["intent"] => {
    const y = Math.round(Math.max(s.top + room, Math.min(s.contact - drawn * s.crest * s.head, kerb.y - AT_FEET))), aside = asideAt(s, drawn, x);
    return { x: Math.round(x + aside), y, ...(aside > 0 ? { starts: true as const } : aside < 0 ? { ends: true as const } : {}) };
  };
  // His part of the stone lies about the same middle, as wide as the nearer side leaves it; of a crowd all are as narrow as the narrowest.
  const halves = xs.map((x, i) => Math.min(i === 0 ? x - joint : (x - xs[i - 1]!) / 2, i === n - 1 ? part.to - x : (xs[i + 1]! - x) / 2)), most = n >= CROWDED ? 2 * Math.min(...halves) : Infinity;
  const handX = Math.round(HAND.from * k), handTo = Math.round(W - HAND.off * k);
  const places = foes.map((f, i): Rect => {
    const w = 2 * Math.floor(Math.max(PHONE.tap, Math.min(Math.max(PLATE_W * k, PLATE_ONE_ROW + PLATE_CHIP * (f.chips ?? 0)), Math.min(most, 2 * halves[i]!) - apart)) / 2);
    return { x: xs[i]! - w / 2, y: stoneY, w, h: kerb.stone - Math.round(LINES.stands * k) };
  });
  return {
    u: k,
    stage,
    bandTop,
    kerb: { ...kerb, joints: places.map((c, i) => (i === 0 ? joint : (places[i - 1]!.x + places[i - 1]!.w + c.x) / 2)) },
    hero: { feet: feetOf(hero.x, hero.y, hers), height: heightOf(hers), plate: { x: 0, y: stoneY, w: line.x, h: kerb.stone } },
    foes: all.map((s, i) => {
      const x = xs[i]!, drawn = drawnAt(s, u);
      return { uid: s.uid, feet: feetOf(x, s.contact, drawn), height: heightOf(drawn), plate: places[i]!, head: headAt(s, x, drawn), intent: intentAt(s, x, drawn), land: { x, y: Math.round(Math.min(s.contact, kerb.y) - LAND_HALF) }, ...(bareHead(foes[i]!.enemy) ? { holds: true as const } : {}) };
    }),
    line,
    hand: { x: handX, y: bandTop + Math.round(LINES.hand * k), w: handTo - handX, h: card.h },
    counters: { x: 0, y: bandTop, w: handX, h: H - bandTop },
    endColumn: { x: handTo, y: bandTop, w: W - handTo, h: H - bandTop },
  } satisfies FightLayout;
}
