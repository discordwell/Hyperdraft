// The row of a dock: where everything that is offered stands, how high the hands are that hold it out, and how large its words. All of it is on the page, whoever and whatever comes together there (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { rowsOf } from '../client/fit.ts';
import type { Stand } from '../client/her-layer.tsx';
import type { At, Shape } from './dock-lay.ts';
import { clear, needOf, standing, WRIST } from './dock-lay.ts';
import type { Shot } from './people.ts';
import { shotOf } from './people.ts';
import type { Stands } from './somebody.tsx';
import { beside, broad, hangs, over, roomFor } from './somebody.tsx';

/** What of an offer its place depends on. */
export type Told = {
  readonly price: number; /** Somebody, who has a room of their own. */ readonly person?: string; /** How far what is held out goes to both sides of the wrist. */ readonly shape?: Shape;
  readonly name: string; readonly way?: string | null; /** Its words as they are measured. */ readonly says: readonly string[];
};
/** The room of one hand along the station; somebody has one of their own (`somebody.tsx`), `x` from its left edge, and what they cost stands where nothing of them has to be seen. */
export type Place = At & { readonly own: { readonly stands: Stands; readonly x: number; readonly cost: number; readonly wide: number } | null };
/** How far the hands go that hold no part, for their height, as they are drawn (`station.tsx`): the drop lay on the fingers of the hand beside it (asked for so, 2026-12-23). `plain`: a thing between the fingers of one, whose picture is not known. */
const bare = (left: number, right: number): Shape => ({ reach: (high) => ({ left: left * high, right: right * high }), outline: null });
export const BARE = { blood: bare(0.3, 0.28), surgery: bare(0.35, 0.21), home: bare(0.29, 0.13), plain: bare(0.3, 0.3) } as const;
/** The letters, and what is free between the hands. How high they stand: `dock-lay.ts`. */
export const DESK = { letters: 17.4, names: [22, 20.6, 19.4, 18.2], gap: 14, /* a hand is wider to its left than its place: the first touched the edge of the page (2026-12-23) */ side: 40 } as const, PHONE = { high: 90, hand: 64, letters: [11.5, 10.8, 10.2], room: 236, name: 13.5, gap: 10, side: 12, /* so wide is what a hand holds, and so wide its words, at the most */ most: 78, words: 236 } as const;
/** How high the line is that says a way. */
const WAY = 19;
/** What was bought keeps its room: nothing moves when it goes. */
const deep = (o: Told, w: number, size: number, name: number): number => (o.way == null ? 0 : WAY) + (rowsOf(o.name, w, name * NAMED) - 1) * name * 1.1 + o.says.reduce((n, p) => n + rowsOf(p, w - 2, size), 0) * size * 1.22;
/** How much wider the letters of a name are than those of a sentence. */
const NAMED = 1.1;
/** So wide is somebody at the most, and their words at the least; how wide what they cost is. */
const ROOM = { desk: { most: 0.27, words: 200, box: 62 }, phone: { most: 140, words: 0, box: 0 } } as const;
/** So wide a place is for its words at the least: a share of an equal one, or by its letters if those are few, and by the letters of its name. */
const TELLS = { share: 0.9, least: 126, letter: 0.8, name: 10.6 } as const;
/** Whoever comes in over a side of the page stands at that edge of it, and nobody hangs down into the second row of a phone. */
export function inOrder<O extends Told>(all: readonly O[], across: number): readonly O[] {
  const which = (is: (shot: Shot) => boolean) => (o: O): boolean => { const by = o.person === undefined ? null : shotOf(o.person); return by !== null && is(by); };
  const first = all.filter(which((s) => !broad(s) && over(s, 'left'))), last = all.filter(which((s) => !broad(s) && over(s, 'right'))), rest = all.filter((o) => !first.includes(o) && !last.includes(o)), low = rest.findIndex((o, i) => which(hangs)(o) && i + first.length >= across);
  if (low >= 0) rest.unshift(...rest.splice(low, 1));
  return [...first, ...rest.slice(0, across - first.length - last.length), ...last, ...rest.slice(across - first.length - last.length)];
}
/** The places of a row whose hands are so high. A part that is broad in its picture has a broader place, and where there is no more room it is smaller: nothing that is held out lies on what is beside it (2026-12-23). */
export function placed(row: readonly Told[], high: number, box: DesignBox, /** So much of the room that somebody may take. */ share = 1): readonly Place[] {
  const phone = box.form === 'phone', bar = phone ? 40 : 54, { w } = box.size, { gap, side } = phone ? PHONE : DESK, { most, words, box: bw } = ROOM[phone ? 'phone' : 'desk'], above = bar + (phone ? 1 : 6);
  const own = row.map((o): Place['own'] => {
    if (o.person === undefined) return null; const stands = roomFor(o.person, { high, above, bar: bar, most: phone ? most : share * most * w });
    if (phone) return { stands, x: 0, cost: 0, wide: Math.max(PHONE.hand, stands.wide) };
    const by = beside(stands, bw), wide = Math.max(words, by.wide), at = (wide - by.wide) * (stands.end === 'first' ? 0 : stands.end === 'last' ? 1 : 0.5); return { stands, x: at + by.from, cost: at + by.x, wide };
  });
  const ways = ({ shape = BARE.plain, price }: Told) => (phone ? [(less: number) => { const { left, right } = shape.reach(high); return { left: left * less, right: right * less, cost: null }; }] : (['right', 'left'] as const).map((side) => needOf(shape, high, Math.max(1, price), side)));
  // Whoever has little to say needs less room for it than an equal share.
  const equal = (w - 2 * side - gap * (row.length - 1) - own.reduce((n, o) => n + (o?.wide ?? 0), 0)) / Math.max(1, own.filter((o) => o === null).length), least = ({ says, name }: Told): number => Math.min(TELLS.share * equal, Math.max(TELLS.least + says.join('').length * TELLS.letter, name.length * TELLS.name));
  return standing(row.map((o, i) => (own[i] === null ? { ways: ways(o), words: least(o) } : { room: own[i]!.wide })), { first: own[0]?.stands.end === 'first', last: own.at(-1)?.stands.end === 'last' }, { w, gap, side, beside: phone ? PHONE : null }).map((at, i) => ({ ...at, own: own[i]! }));
}
/** On a phone the words of each stand beside its hand, and every row is as high as the longest of them: in the largest letters in which both rows have room. */
export function byHand(rows: readonly (readonly Told[])[], places: readonly (readonly Place[])[]): { readonly letters: number; readonly highs: readonly number[] } {
  const at = (letters: number): readonly number[] => rows.map((row, r) => Math.max(PHONE.high, ...row.map((o, i) => { const { wide, hand } = places[r]![i]!, w = wide - hand - 8; return PHONE.name * rowsOf(o.name, w, PHONE.name * 1.08) + (o.way == null ? 0 : 13) + 20 + o.says.reduce((n, p) => n + rowsOf(p, w, letters), 0) * letters * 1.14; })));
  const letters = PHONE.letters.find((x) => at(x).reduce((a, b) => a + b, 0) <= PHONE.room) ?? PHONE.letters.at(-1)!; return { letters, highs: at(letters) };
}
/** Whether all of a row is on the page: with a free edge at its sides, where nobody comes in over them. */
export function onPage(places: readonly Place[], w: number): boolean {
  const [first, last] = [places[0]?.own?.stands.end === 'first', places.at(-1)?.own?.stands.end === 'last'].map((is) => (is ? 0 : DESK.side)) as [number, number]; return places.reduce((n, { wide }) => n + wide, first + last + DESK.gap * (places.length - 1)) <= w + 0.5;
}
/** How high the hands of a desk are at the most, down from there in such steps; from `narrows` on whoever stands there is made smaller too, down to `share`, if all of the row is not on the page. */
const DOWN = { from: 268, to: 150, step: 6, narrows: 200, share: 0.55 } as const;
/** The places of a row on a desk, how high its hands are and how large the names: the higher they are the wider is whoever stands there, and the higher are the words of the others. With somebody broad between six others the first and the last stood over the edge of the page (2026-12-23). */
export function desk(row: readonly Told[], box: DesignBox): { readonly places: readonly Place[]; readonly high: number; readonly name: number; readonly stand: Stand } {
  for (let high: number = DOWN.from; ; high = Math.max(DOWN.to, high - DOWN.step)) {
    let places = placed(row, high, box); const { w } = box.size; if (high <= DOWN.narrows) for (let share = 0.95; !onPage(places, w) && share >= DOWN.share; share -= 0.05) places = placed(row, high, box, share);
    if (!onPage(places, w) && high > DOWN.to) continue;
    // A name is never wider than its place: all are smaller then, and one that is wider still has two lines.
    const name = DESK.names.find((x) => row.every((o, j) => rowsOf(o.name, places[j]!.wide, x * NAMED) === 1)) ?? DESK.names.at(-1)!, room = clear(box, row.map((o, j) => ({ from: places[j]!.left, to: places[j]!.left + places[j]!.wide, deep: deep(o, places[j]!.wide, DESK.letters, name) })));
    if (room.high >= high - 2 || high <= DOWN.to) return { places, high: Math.min(high, room.high), name, stand: room.stand }; if (room.high < high - DOWN.step) high = room.high + DOWN.step;
  }
}
