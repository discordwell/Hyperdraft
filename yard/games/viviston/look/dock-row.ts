// The row of a dock: where everything that is offered stands, how high the hands are that hold it out, and how large its words. All of it is on the page, whoever and whatever comes together there (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { rowsOf } from '../client/fit.ts';
import type { Stand } from '../client/her-layer.tsx';
import type { At, Shape } from './dock-lay.ts';
import { clear, needOf, OVER_HER, standing, UNDER_HER, WRIST } from './dock-lay.ts';
import type { Shot } from './people.ts';
import { shotOf } from './people.ts';
import type { Stands } from './somebody.tsx';
import { newBody } from './dress.ts';
import { beside, broad, hangs, over, roomFor } from './somebody.tsx';

/** What of an offer its place depends on. */
export type Told = {
  readonly price: number; /** Somebody, who has a room of their own. */ readonly person?: string; /** How far what is held out goes to both sides of the wrist. */ readonly shape?: Shape;
  readonly name: string; readonly way?: string | null; /** Its words as they are measured. */ readonly says: readonly string[];
};
/** The room of one hand along the station; somebody has one of their own (`somebody.tsx`), `x` from its left edge, and what they cost stands where nothing of them has to be seen. */
export type Place = At & { readonly own: { readonly stands: Stands; readonly x: number; readonly cost: number; readonly wide: number } | null; /** On a phone what it costs stands behind the way it has grown, on one line. */ readonly lined?: boolean };
/** How far the hands go that hold no part, for their height, as they are drawn (`station.tsx`): the drop lay on the fingers of the hand beside it (asked for so, 2026-12-23). `plain`: a thing between the fingers of one, whose picture is not known. */
const bare = (left: number, right: number): Shape => { const reach = (high: number) => ({ left: left * high, right: right * high }); return { reach, all: reach, outline: null }; };
export const BARE = newBody ? /* the nurse, the fitter, and whichever of the two is broader (`TRADES` in station.tsx) */ ({ blood: bare(0.1, 0.23), surgery: bare(0.13, 0.16), home: bare(0.17, 0.24), plain: bare(0.3, 0.3) } as const) : ({ blood: bare(0.3, 0.28), surgery: bare(0.35, 0.21), home: bare(0.29, 0.13), plain: bare(0.3, 0.3) } as const);
/** The letters, and what is free between the hands. How high they stand: `dock-lay.ts`. */
export const DESK = { letters: 17.4, names: [22, 20.6, 19.4, 18.2], gap: 14, /* a hand is wider to its left than its place: the first touched the edge of the page (2026-12-23) */ side: 40 } as const, PHONE = { /* the hands of a phone, and she for the width of the page: the largest for which the words have room */ sizes: [[90, 0.4], [90, 0.36], [80, 0.36], [80, 0.32], [70, 0.32], [70, 0.28]], hand: 64, /* and with the largest letters only the first of those sizes */ letters: [[14, 3], [13, 3], [12.2, 6], [11.5, 6], [10.8, 6], [10.2, 6]], gap: 10, side: 12, /* so wide is what a hand holds, and so wide its words, at the most and at the least */ most: 78, words: 236, least: 60 } as const;
/** How high the line is that says a way. */
const WAY = 19;
/** What was bought keeps its room: nothing moves when it goes. */
const deep = (o: Told, w: number, size: number, name: number): number => (o.way == null ? 0 : WAY) + (rowsOf(o.name, w, name * NAMED) - 1) * name * 1.1 + o.says.reduce((n, p) => n + rowsOf(p, w - 2, size), 0) * size * 1.22;
/** How much wider the letters of a name are than those of a sentence. */
const NAMED = 1.1;
/** So wide is somebody at the most, on a desk for the room of a hand there (one and a half columns, asked for so, 2026-12-24: Sunny's neon had two and pressed all the hands together), and their words at the least; how wide what they cost is. */
const ROOM = { desk: { most: 1.5, words: 200, box: 62 }, phone: { most: 140, words: 0, box: 0 } } as const;
/** So wide a place is for its words at the least: a share of an equal one, or by its letters if those are few, and by the letters of its name. */
const TELLS = { share: 0.9, least: 126, letter: 0.8, name: 10.6 } as const;
/** Whoever comes in over a side of the page stands at that edge of it, and nobody hangs down into the second row of a phone. */
export function inOrder<O extends Told>(all: readonly O[], across: number): readonly O[] {
  const which = (is: (shot: Shot) => boolean) => (o: O): boolean => { const by = o.person === undefined ? null : shotOf(o.person); return by !== null && is(by); };
  const first = all.filter(which((s) => !broad(s) && over(s, 'left'))), last = all.filter(which((s) => !broad(s) && over(s, 'right'))), rest = all.filter((o) => !first.includes(o) && !last.includes(o)), low = rest.findIndex((o, i) => which(hangs)(o) && i + first.length >= across);
  if (low >= 0) rest.unshift(...rest.splice(low, 1));
  return [...first, ...rest.slice(0, across - first.length - last.length), ...last, ...rest.slice(across - first.length - last.length)];
}
/** The places of a row whose hands are so high. No hand and no price lies on what is beside it (2026-12-23), and a thing that has no room ends there (asked for so, 2026-12-24). */
export function placed(row: readonly Told[], high: number, box: DesignBox, /** So much of the room that somebody may take. */ share = 1, /** How wide the words of each are on a phone, where they stand beside the hands, who have so much room together. */ words: (room: number) => readonly number[] = (room) => row.map(() => Math.min(PHONE.words, room / row.length))): readonly Place[] {
  const phone = box.form === 'phone', bar = phone ? 40 : 54, { w } = box.size, { gap, side } = phone ? PHONE : DESK, { most, words: tells, box: bw } = ROOM[phone ? 'phone' : 'desk'], above = bar + (phone ? 1 : 6), people = row.filter((o) => o.person !== undefined).length, column = (w - 2 * side - gap * (row.length - 1) - people * (6 + bw)) / (row.length - people + ROOM.desk.most * people);
  const own = row.map((o): Place['own'] => {
    if (o.person === undefined) return null; const stands = roomFor(o.person, { high, above, bar, most: phone ? most : share * most * column, whole: !phone });
    if (phone) return { stands, x: 0, cost: 0, wide: Math.max((PHONE.hand * high) / PHONE.sizes[0][0], stands.wide) };
    const by = beside(stands, bw), wide = Math.max(tells, by.wide), at = (wide - by.wide) * (stands.end === 'first' ? 0 : stands.end === 'last' ? 1 : 0.5); return { stands, x: at + by.from, cost: at + by.x, wide };
  });
  const ways = ({ shape = BARE.plain, price }: Told) => (phone ? [(less: number) => { const { left, right } = shape.reach(high); return { left: left * less, right: right * less, cost: null }; }] : (['right', 'left'] as const).map((side) => needOf(shape, high, Math.max(1, price), side)));
  // Whoever has little to say needs less room for it than an equal share.
  const equal = (w - 2 * side - gap * (row.length - 1) - own.reduce((n, o) => n + (o?.wide ?? 0), 0)) / Math.max(1, own.filter((o) => o === null).length), least = ({ says, name }: Told): number => Math.min(TELLS.share * equal, Math.max(TELLS.least + says.join('').length * TELLS.letter, name.length * TELLS.name));
  return standing(row.map((o, i) => (own[i] === null ? { ways: ways(o), all: (o.shape ?? BARE.plain).all(high), words: least(o) } : { room: own[i]!.wide })), { first: own[0]?.stands.end === 'first', last: own.at(-1)?.stands.end === 'last' }, { w, high, gap, side, beside: phone ? { hand: (PHONE.hand * high) / PHONE.sizes[0][0], most: (PHONE.most * high) / PHONE.sizes[0][0], words } : null }).map((at, i) => ({ ...at, own: own[i]! }));
}
/** How much larger a name is there than the words, and how high the line of a way and that of a price are. */
const LINES = { name: 2, way: 13, price: 17, over: 5 } as const;
/** So wide a price is on a phone. */
const priced = (price: number): number => (price === 0 ? 26 : 29 * price);
const lined = ({ way, price }: Told, w: number): boolean => way != null && w - priced(price) - 8 > 0 && rowsOf(way, w - priced(price) - 8, 11.5) === 1;
/** How high the words of an offer are beside its hand, `w` wide: its name, its way, what it costs, what it does. */
const tall = (o: Told, w: number, letters: number): number => { const name = letters + LINES.name; return name * rowsOf(o.name, w, name * 1.08) + (o.way == null ? 0 : LINES.way) + (lined(o, w) ? 0 : LINES.price) + LINES.over + o.says.reduce((n, p) => n + rowsOf(p, w, letters), 0) * letters * 1.14; };
/** How wide the words can be, of which 8 are the gap to the hand. */
const WIDTHS = Array.from({ length: (PHONE.words - PHONE.least) / 4 + 1 }, (_, i) => PHONE.least + 4 * i);
/** Beside the hands of a phone whoever has much to say has the wider words: as wide each that the highest of them, `talls` for each of the widths, are as low as can be. In equal shares they went down over her at 712x325 (asked for so, 2026-12-24). */
function shared(talls: readonly (readonly number[])[], room: number): readonly number[] {
  const need = (high: number): readonly number[] => talls.map((of) => WIDTHS[of.findIndex((x) => x <= high)] ?? Infinity), sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0);
  const high = [...new Set(talls.flat())].filter(Number.isFinite).sort((a, b) => a - b).find((x) => sum(need(x)) <= room); if (high === undefined) return talls.map(() => room / talls.length);
  // What is left they share.
  const each = need(high), more = (room - sum(each)) / talls.length; return each.map((x) => Math.min(PHONE.words, x + more));
}
/** The station of a phone: in two rows where more than four hands stand at it, every row as high as the longest words beside its hands, and she under both of them. The letters are the largest in which all of that is on the page; "Undock" lay over the last hand at 712x325 and the second row over her (asked for so, 2026-12-24). */
export function phone<O extends Told>(some: readonly O[], box: DesignBox): { readonly rows: readonly (readonly O[])[]; readonly places: readonly (readonly Place[])[]; readonly high: number; readonly highs: readonly number[]; readonly letters: number; readonly name: number; readonly stand: Stand } {
  const { w, h } = box.size, half = some.length / 2, ways = (some.length > 4 ? [...new Set([Math.ceil(half), Math.floor(half)])] : [some.length]).map((across) => { const all = inOrder(some, across); return [all.slice(0, across), all.slice(across)].filter((row) => row.length > 0); });
  let last: ReturnType<typeof laid> | undefined;
  const laid = (letters: number, talls: ReadonlyMap<Told, readonly number[]>, high: number, long: number) => ways.map((rows) => {
    const places = rows.map((row) => placed(row, high, box, 1, (room) => shared(row.map((o) => talls.get(o)!), room)).map((at, i) => ({ ...at, lined: lined(row[i]!, at.wide - at.hand - 8) }))), highs = rows.map((row, r) => Math.max(high, ...row.map((o, i) => { const { wide, hand } = places[r]![i]!; return tall(o, wide - hand - 8, letters); })));
    // The bar; every row with the room over and under it, but under the last only the station.
    return { rows, places, high, highs, letters, name: letters + LINES.name, stand: { x: w * 0.5, y: h - 2 - UNDER_HER * long, w: long }, over: h - 5 - (OVER_HER + UNDER_HER) * long - 40 - highs.reduce((n, x) => n + 1 + x + 10, -4) };
  }).reduce((a, b) => (b.over > a.over ? b : a));
  for (const [letters, sizes] of PHONE.letters) { const talls = new Map(some.map((o) => [o as Told, WIDTHS.map((x) => tall(o, x - 8, letters))])); for (const [high, long] of PHONE.sizes.slice(0, sizes)) { last = laid(letters, talls, high, long * w); if (last.over >= 0) return last; } }
  return last!;
}
/** Whether all of a row is on the page: with a free edge at its sides, where nobody comes in over them. */
export function onPage(places: readonly Place[], w: number): boolean {
  const [first, last] = [places[0]?.own?.stands.end === 'first', places.at(-1)?.own?.stands.end === 'last'].map((is) => (is ? 0 : DESK.side)) as [number, number]; return places.reduce((n, { wide }) => n + wide, first + last + DESK.gap * (places.length - 1)) <= w + 0.5;
}
/** How high the hands of a desk are at the most, down from there in such steps, and how small whoever stands there may be for that, for the most they may have; `least`: where the row is as low as it can be. */
const DOWN = { from: 268, to: 150, step: 6, share: 0.75, least: 0.5, /* as long as they are higher than this, for the width of the page, they are lower where a thing is not seen to such a part */ things: 0.14, seen: 0.8 } as const;
/** The places of a row on a desk, how high its hands are and how large the names: the higher they are the wider is whoever stands there, and the higher are the words of the others. With somebody broad between six others the first and the last stood over the edge of the page (2026-12-23). No hand is smaller than the others: where there is no room for one, all of them are lower, and each still fills its row (asked for so, 2026-12-24). */
export function desk(row: readonly Told[], box: DesignBox): { readonly places: readonly Place[]; readonly high: number; readonly name: number; readonly stand: Stand } {
  const { w } = box.size, has = (places: readonly Place[]): boolean => onPage(places, w) && places.every(({ less }) => less === 1);
  /** What is seen of the thing of which the least is seen. */
  const seen = (places: readonly Place[], high: number): number => Math.min(1, ...row.flatMap(({ person, shape = BARE.plain }, i) => { const { left, right } = shape.all(high), { ends } = places[i]!; return person === undefined ? [ends.left / left, ends.right / right] : []; }));
  for (let high: number = DOWN.from; ; high = Math.max(DOWN.to, high - DOWN.step)) {
    let places = placed(row, high, box); for (let share = 0.95; !has(places) && share >= (high > DOWN.to ? DOWN.share : DOWN.least) - 0.001; share -= 0.05) places = placed(row, high, box, share);
    if ((!has(places) && high > DOWN.to) || (high > DOWN.things * w && seen(places, high) < DOWN.seen)) continue;
    // A name is never wider than its place: all are smaller then, and one that is wider still has two lines.
    const name = DESK.names.find((x) => row.every((o, j) => rowsOf(o.name, places[j]!.wide, x * NAMED) === 1)) ?? DESK.names.at(-1)!, room = clear(box, row.map((o, j) => ({ from: places[j]!.left, to: places[j]!.left + places[j]!.wide, deep: deep(o, places[j]!.wide, DESK.letters, name) })));
    if (room.high >= high - 2 || high <= DOWN.to) return { places, high: Math.min(high, room.high), name, stand: room.stand }; if (room.high < high - DOWN.step) high = room.high + DOWN.step;
  }
}
