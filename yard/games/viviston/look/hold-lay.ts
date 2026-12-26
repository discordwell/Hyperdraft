// Where everything stands that she holds after a fight in the new look, and which of her arms has it: reckoned from the page's size and the outlines of the pictures, before anything is drawn.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { CardOffer } from "../rules/types.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import type { Painted } from "../client/hold-hand.ts";
import { STEP } from "./beside.ts";
import { BACK } from "./flank.ts";
import { newBody } from "./dress.ts";
import { cutOf } from "./grips.ts";
import { HOLD } from "./holds.ts";
import { outlineOf, partIn } from "./parts.ts";
import type { InRow, Sized } from "./row.ts";
import { rowOf } from "./row.ts";
import { wideOf } from "./slim.ts";
import { standsOf } from "./stand.ts";

/** One thing in her hands: a part that can be had, or (`card` null) the wreck it is on. */
export type HandSpot = InRow & {
  readonly id: string;
  readonly wreck: number;
  readonly foe: string;
  readonly card: CardOffer | null;
  /** It waits, small, in a hand along her back. */
  readonly waits: boolean;
  /** At which end of her. */
  readonly end?: "bow" | "stern";
  /** How large a dot of the picture of its hand is, in the page's pixels, and how far that leans, 0 upright, as a clock goes. */
  readonly dot: number;
  readonly leans: number;
  /** Where its grip stands beside the wrist, from the middle of the thing: the end of it that is next to the hand, and on which side of that it is. */
  readonly grip: Spot & { readonly side: 1 | -1 };
};
type Held = { readonly foe: string; readonly parts: readonly CardOffer[] };
export type Laid = { readonly up: readonly HandSpot[]; readonly waiting: readonly HandSpot[] };

/** How wide every hand of hers is there over its knuckles, whatever it has, on a page 1440 wide: as wide as one that holds a part out to her at a dock (asked for so, 2026-12-23). On a phone all of it is larger, or nobody sees what it is. */
const PALM = /* in ink the thing is not larger than the hand, as on her arm in a fight: so the hand is larger here, or one does not see what it is */ newBody ? ({ desk: 68, phone: 62 } as const) : ({ desk: 44, phone: 54 } as const);
export const palmOf = (box: Pick<DesignBox, "size" | "form">): number => PALM[box.form === "phone" ? "phone" : "desk"] * /* the fight has a page of its own for a low window, and what is read here has not */ Math.min(box.size.w / 1440, box.size.h / 800);

/** What a hand takes up with what is in it, in pixels from the middle of that. */
type Room = { readonly left: number; readonly right: number; readonly top: number; readonly foot: number };
/** The outline of a painted hand with its part, in dots from the middle of the part, and its wrist. */
function outlined(find: string, { w, wrist, pinch, heel }: Painted): { readonly edge: readonly Spot[]; readonly wrist: Spot } {
  const beside = outlineOf(find), { ends } = cutOf({ wrist, ...(heel === undefined ? {} : { heel }) }), at = (x: number, y: number): Spot => ({ x: x - pinch.x, y: Math.min(ends, y) - pinch.y });
  const edge = beside === null ? [at(0, 0), at(w, 0), at(0, ends), at(w, ends)] : beside[0].flatMap((left, i) => { const right = beside[1][i]!, foot = wrist.y - i * STEP, top = Math.max(0, foot - STEP); return left + right === 0 || foot <= 0 ? [] : [at(wrist.x - left, foot), at(wrist.x + right, foot), at(wrist.x - left, top), at(wrist.x + right, top)]; });
  return { edge, wrist: at(wrist.x, ends) };
}
const turnedBy = ({ x, y }: Spot, a: number, s: number): Spot => ({ x: s * (x * Math.cos(a) - y * Math.sin(a)), y: s * (x * Math.sin(a) + y * Math.cos(a)) });
/** What is longer than the room under its words leans, and only what is still too long then, or too broad, has a smaller hand than the others (asked for so, 2026-12-23). `sides`: to which it may lean, the one it does rather first. */
function fitted(find: string, hand: Painted & { readonly knuckles: number }, palm: number, { high, deep, wide }: { /** down to its wrist, and down to the lowest of the thing */ readonly high: number; readonly deep: number; readonly wide: number }, sides: readonly (1 | -1)[]): { readonly dot: number; readonly leans: number; readonly room: Room; readonly grip: HandSpot["grip"] } {
  const { edge, wrist } = outlined(find, hand), most = palm / hand.knuckles, LEANS = 0.05, FAR = 24;
  const posed = (leans: number): { readonly leans: number; readonly s: number; readonly room: Room } => { const at = edge.map((p) => turnedBy(p, leans, most)), room = { left: -Math.min(...at.map((p) => p.x)), right: Math.max(...at.map((p) => p.x)), top: -Math.min(...at.map((p) => p.y)), foot: turnedBy(wrist, leans, most).y }; return { leans, room, s: Math.min(1, high / (room.top + room.foot), deep / (room.top + Math.max(...at.map((p) => p.y))), wide / (room.left + room.right)) }; };
  let best = posed(0);
  for (let i = 1; i <= FAR && best.s < 1; i++) for (const side of sides) { const next = posed(side * i * LEANS); if (next.s > best.s + 0.004) best = next; }
  const { leans, room: { left, right, top, foot }, s } = best; return { dot: most * s, leans, room: { left: left * s, right: right * s, top: top * s, foot: foot * s }, grip: gripBy(edge.map((p) => turnedBy(p, leans, most * s)), turnedBy(wrist, leans, most * s), palm) };
}

/** So high on a phone is what waits by her stern. */
const STERN = 0.585;
/** So much larger than its place a wreck is drawn. */
export const WRECK = 1.24;
/** One wreck at a time is in her upper hands, with each thing that can be had of it. The others wait in what hands are left (asked for so, 2026-12-23). */
export function layOf(box: Pick<DesignBox, "size" | "form">, wrecks: readonly Held[], shown: number, waits: readonly number[], arms: number, /** so much more height the words need */ more = 0): Laid {
  const phone = box.form === "phone", { w, h } = box.size, now = wrecks[shown];
  if (now === undefined) return { up: [], waiting: [] };
  // What waits is by her stern, where nothing is held up. Of three wrecks and more every other one is over her brow, if she has an arm to spare there (asked for so, 2026-12-23).
  const cards: readonly (CardOffer | null)[] = [...now.parts, null], palm = palmOf(box), hold = palm / wideOf(HOLD);
  const wide = phone ? 64 : 150, tall = wide * 0.56, words = phone ? 74 : 132, high = phone ? 32 : 50, bowAt = Math.min(w * 0.862, w - 8 - words - wide / 2);
  const up = rowIn(box, cards, palm, /* what waits has its room at her stern */ waits.length === 0 ? null : phone ? (waits.length > 1 && arms < cards.length + 2 ? w * 0.195 : 8) : w * 0.146 + wide / 2 + 1.3 * palm, more, /* on a phone what waits by her stern is under the first of the row, whose thing ends over it: a ship in tow hung before it (2026-12-24) */ phone && waits.length > 0 ? STERN * h - (Math.ceil(waits.length / 2) - 1) * 1.55 * palm - tall / 2 + 5 : null).map((q, i): HandSpot => ({ ...q, id: `${shown}:${cards[i]?.id ?? "wreck"}`, wreck: shown, foe: now.foe, card: cards[i] ?? null, waits: false, arm: i < arms ? i : null }));
  // Over her brow only where the last of the row leaves it room: in a narrow window it had its wreck in the hand beside it (asked for so, 2026-12-23).
  const last = up.at(-1)!.thing, both = wrecks.length > 2 && arms >= cards.length + 2 && (phone || last.x + last.w * 0.74 < bowAt - wide / 2);
  // Each has its place for as long as it waits, and none moves over to the other end when one is dealt with.
  const slot = (wreck: number): number => (wreck + wrecks.length - 1) % wrecks.length, atBow = (wreck: number): boolean => both && slot(wreck) % 2 === 1;
  const waiting = waits.map((wreck, i): HandSpot => {
    const bow = atBow(wreck), far = waits.filter((x) => atBow(x) === bow && slot(x) < slot(wreck)).length;
    const thing: Sized = { x: bow ? bowAt : phone ? w * 0.196 : w * 0.146, y: h * (phone ? (bow ? 0.575 : STERN) : 0.52) - far * Math.max(high + 4, /* clear of the hand under it, if it has one of its own */ arms - cards.length >= waits.length ? 1.55 * palm : tall * 0.62), w: wide, h: tall };
    return { id: `${wreck}:wreck`, wreck, foe: wrecks[wreck]?.foe ?? "", card: null, words: 0, /* a hand of its own as long as there are any (asked for so, 2026-12-23) */ arm: Math.min(arms - 1, cards.length + i), waits: true, thing, dot: hold, leans: 0, grip: { x: 0, y: 0, side: 1 }, /* its name and what it is good for stand beside it, out over the dark: over it lies the next one, and under it is her skin */ all: { ...thing, x: thing.x + ((bow ? 1 : -1) * words) / 2, w: wide + words, h: Math.max(44, high) }, end: bow ? "bow" : "stern" };
  });
  return { up, waiting };
}

/** So many hands wide it is dark between two things; and so much of an arm is seen under a hand at least, in hands. */
const DARK = 0.45, SEEN = { desk: 1.5, phone: 1 } as const;
/** The row of what is held up: each thing under its words, the tops of all at one height, and what is broad has a broader place. */
function rowIn(box: Pick<DesignBox, "size" | "form">, cards: readonly (CardOffer | null)[], palm: number, /** null: nothing waits there */ astern: number | null, more: number, /** nothing of the first goes further down than this */ floor: number | null): readonly Omit<HandSpot, "id" | "wreck" | "foe" | "card" | "waits" | "arm">[] {
  const phone = box.form === "phone", { w } = box.size, n = cards.length, row = rowOf(box, n, n), [first] = row, plain = first!, stand = standsOf(box), mid = (plain.all.x + row.at(-1)!.all.x) / 2, gap = phone ? 10 : 28;
  const over = plain.all.y - plain.all.h / 2, top = plain.thing.y - plain.thing.h / 2 + more, seen = SEEN[phone ? "phone" : "desk"], back = stand.y + BACK * stand.w, high = back - seen * palm - top, hold = palm / wideOf(HOLD), from0 = Math.max(phone ? 8 : 48, astern ?? 0), most = w - from0 - (phone ? 8 : 40) - gap * (n - 1), LEAST = phone ? 150 : 214;
  const looks = (wide: number) => cards.map((card, i) => {
    const own = card === null ? null : partIn(card.id); if (card !== null && own !== null) return { ...fitted(card.id, own.hand, palm, { high, /* and over the doors along her back */ deep: Math.min(high + (seen - 0.7) * palm, i === 0 && floor !== null ? Math.max(0.66 * high, floor - top) : Infinity), wide }, /* its wrist is nearer to her middle than the thing, and never over what waits */ i === 0 && astern !== null ? [-1] : i < (n - 1) / 2 ? [-1, 1] : [1, -1]), size: null };
    // The wreck, and what is not painted in a hand yet, is between the fingers of one, that comes to it from beyond (asked for so, 2026-12-23).
    const { w: full, h: tall } = plain.thing, hand = HOLD.pinch.x * hold, a = Math.min(full, (wide - hand) / (0.8 * WRECK)), b = (tall * a) / full, long = (a * WRECK) / 2; return { dot: hold, leans: 0, room: { left: long, right: Math.max(long, 0.3 * a * WRECK + hand), top: b / 2, foot: b / 2 }, grip: { x: -0.4 * palm, y: b / 2 + 0.9 * palm, side: -1 as const }, size: { w: a, h: b } };
  });
  /** So far its number stands out beside it. */
  const beyond = ({ room, grip }: ReturnType<typeof looks>[number], i: number): number => cards[i] === null ? 0 : Math.max(0, grip.x * grip.side + 0.6 * palm - (grip.side === 1 ? room.right : room.left));
  /** The columns, for things that are so broad at most and words that have so much at least. */
  const cols = (wide: number, least: number): number[] => looks(wide).map((thing, i) => Math.max(least, thing.room.left + thing.room.right + beyond(thing, i) + 2 * DARK * palm - gap)), sum = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0);
  let least = plain.all.w, broad = most; const full = (): boolean => sum(cols(broad, least)) > most; while (least > 1.16 * LEAST && full()) least -= 4; while (broad > 1.7 * LEAST && full()) broad -= 8; while (least > LEAST && full()) least -= 4; while (broad > LEAST && full()) broad -= 8;
  const wides = cols(broad, least), things = looks(broad), all = sum(wides) + gap * (n - 1), from = Math.max(from0, Math.min(w - all - (phone ? 6 : 30), mid - all / 2)), foot = Math.max(...things.map(({ room }) => top + room.top + room.foot));
  return things.map((thing, i) => {
    const { dot, leans, room, grip, size } = thing, col = wides[i]!, left = from + sum(wides.slice(0, i)) + gap * i, aside = /* its number is as clear of the next as it is */ Math.max(0, beyond(thing, i) + DARK * palm - (gap + col - room.left - room.right) / 2), x = left + col / 2 + (room.left - room.right) / 2 - grip.side * aside, y = top + room.top;
    return { dot, leans, thing: { x, y, ...(size ?? { w: room.left + room.right, h: room.top + room.foot }) }, all: { x: left + col / 2, y: (over + foot) / 2, w: col, h: foot - over }, words: plain.words + more, grip };
  });
}
/** The grip of a hand stands beside its wrist on the dark, as in a fight, clear of all it has: to the right, for from the left come the arms of what waits, and to the left where that is nearer by far. */
function gripBy(edge: readonly Spot[], { x, y }: Spot, palm: number): HandSpot["grip"] {
  const by = edge.filter((p) => Math.abs(p.y - y + 0.35 * palm) < 0.6 * palm), right = Math.max(0.75 * palm, Math.max(x, ...by.map((p) => p.x)) - x + 0.24 * palm), left = Math.max(0.75 * palm, x - Math.min(x, ...by.map((p) => p.x)) + 0.24 * palm);
  return right - left > 0.7 * palm ? { x: x - left, y: y - 0.35 * palm, side: -1 } : { x: x + right, y: y - 0.35 * palm, side: 1 };
}
