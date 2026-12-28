// The numbers over the water: how large each is, how it goes up, and how those there make room for one that comes, so that
// none ever lies over another, however fast blow follows on blow.

import type { Pt } from "./measure.ts";
import { clamp, lerp, letter } from "./measure.ts";
import { marksOf, tagOf, tagged } from "./pins.ts";
import type { Drop, Scene } from "./scene.ts";
import { late } from "./skin-paint.ts";
import { byHunter } from "./stand.ts";
import { markSize } from "./stings.ts";

/** How long one stands, in seconds. */
export const STANDS = 1.1;
/** How much larger than any other number the one that beat the hunter is. */
const LAST = 2.8;
/** What is written on the water there, by its middle: the number of a strike still to come. */
export type Written = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The water they stand over: the px of one that no blow took, how wide it is, the line above which none is seen, and what is written there. `roof`: past its x the run's signs lie down to its y. */
export type Over = { readonly px: number; readonly wide: number; readonly top: number; readonly roof?: Pt; readonly written?: readonly Written[] };

/** The room each strike's number that is seen now takes up on the water (water.tsx `LaneNumbers`). */
export const writtenNow = (s: Scene): readonly Written[] =>
  [...s.lanes].flatMap(([ref, l]) => {
    const { lane } = l.way;
    const at = tagOf(s.board, s.m, l.way, l);
    if (!lane.comes || at.fade === 0 || !tagged(s.board, lane)) return [];
    const size = (byHunter(ref) ? letter(s.m, 20, 13) * 1.16 : markSize(s.m)) / s.m.k;
    return [{ x: at.x, y: at.y, w: size * (0.8 + 0.6 * String(lane.amount).length + 0.95 * marksOf(lane).length), h: size * 1.42 }];
  });

export const sizeOf = (d: Pick<Drop, "last" | "hard">, px: number): number => px * (d.last === true ? LAST : 1 + 0.7 * (d.hard ?? 0));
/**
 * How high one stands that is `age` old: it goes up as it stands, but never higher than it can be read. Regression (a player on a
 * phone, 2026-12-28): the "-26" and "-17" that Hagfish lost went up behind the round buttons.
 */
export const heightOf = (d: Pick<Drop, "x" | "y" | "s" | "last" | "hard" | "held" | "under">, age: number, o: Over): number => Math.max(d.under ?? 0, sizeOf(d, o.px) * 0.8, o.roof !== undefined && d.x + wideOf(d, o.px) / 2 > o.roof.x ? o.roof.y + sizeOf(d, o.px) * 0.55 : 0, Math.max(o.top, d.y) - 58 * late(clamp((age / STANDS) * 1.2)));
export const wideOf = (d: Pick<Drop, "s" | "last" | "hard" | "held">, px: number): number => (d.held === true ? Math.max(1.5, 0.5 + d.s.length * 0.6) : d.s.length * 0.6) * sizeOf(d, px);

/** Whether it comes over `w` between now and its end. */
const meets = (d: Drop, w: Written, o: Over): boolean => {
  const high = 0.42 * sizeOf(d, o.px) + w.h / 2;
  return Math.abs(d.x - w.x) < (wideOf(d, o.px) + w.w) / 2 && heightOf(d, d.age, o) > w.y - high && heightOf(d, STANDS, o) < w.y + high;
};
/**
 * One that comes up under what is written there goes no higher than that, and one that would come up on it does so beside it.
 * The lead, 2026-12-23: what the topmost kin lost lay under the number of the hunter's own strike.
 */
function clearOf(d: Drop, o: Over): Drop {
  if (d.last === true) return d;
  let at = d;
  for (const w of o.written ?? []) {
    if (!meets(at, w, o)) continue;
    const under = w.y + w.h / 2 + 0.42 * sizeOf(d, o.px);
    const aside = (wideOf(d, o.px) + w.w) / 2 + 2;
    at = under - at.y < sizeOf(d, o.px) * 0.3 ? { ...at, under: Math.max(at.under ?? 0, under) } : { ...at, x: w.x + (at.x < w.x || w.x + aside * 2 > o.wide ? -aside : aside) };
  }
  return at;
}

/** Whether `a` lies clear of `b`, which came after it, now and until both are gone. */
function clear(a: Drop, b: Drop, o: Over): boolean {
  if (Math.abs(a.x - b.x) >= (wideOf(a, o.px) + wideOf(b, o.px)) / 2 + o.px * 0.4) return true;
  const high = 0.45 * (sizeOf(a, o.px) + sizeOf(b, o.px));
  const [now, then] = [heightOf(a, a.age, o), heightOf(a, STANDS, o)];
  return (now <= heightOf(b, b.age, o) - high && then <= heightOf(b, STANDS, o) - high) || then >= heightOf(b, b.age, o) + high;
}

/**
 * One comes up among `all`: each that lies in its way moves aside, the newest first and the least far; over the hunter
 * along its body, over one of hers up out of the way first. One that finds no room any more is over.
 */
export function makeRoom(all: readonly Drop[], comes: Drop, o: Over): Drop[] {
  const now = clearOf(comes, o);
  /** The newest first: where each will stand. */
  const stand = [now];
  const stay = [now];
  for (const d of [...all].reverse()) {
    let at: Drop | undefined = { ...d, ...d.to };
    const free = (q: Drop): boolean => stand.every((b) => clear(q, b, o)) && !(o.written ?? []).some((w) => meets(q, w, o));
    if (d.last !== true && !free(at)) {
      const was = at;
      const inside = (q: Drop): boolean => q.x > wideOf(q, o.px) / 2 && q.x < o.wide - wideOf(q, o.px) / 2;
      const near = (qs: readonly Drop[]): Drop | undefined => qs.filter((q) => inside(q) && free(q)).sort((a, b) => Math.hypot(a.x - was.x, a.y - was.y) - Math.hypot(b.x - was.x, b.y - was.y))[0];
      const beside = (side: 1 | -1): readonly Drop[] => stand.map((b) => ({ ...was, x: b.x + side * ((wideOf(was, o.px) + wideOf(b, o.px)) / 2 + o.px * 0.42) }));
      const up = stand.map((b) => ({ ...was, y: b.y - 0.46 * (sizeOf(was, o.px) + sizeOf(b, o.px)) }));
      at = d.good ? (near(beside(1)) ?? near(beside(-1)) ?? near(up)) : (near(up) ?? near([...beside(1), ...beside(-1)]));
      if (at === undefined) continue;
      d.to = { x: at.x, y: at.y };
    }
    stand.push(at);
    stay.push(d);
  }
  // They glide there. Where they would meet on the way, or the new one comes up over one, they are there at once: the blow holds the water still.
  const along = (d: Drop, u: number): Drop => (d.to === undefined ? d : { ...d, x: lerp(d.x, d.to.x, u), y: lerp(d.y, d.to.y, u) });
  const meet = [0, 0.2, 0.4, 0.6, 0.8].some((u) => stay.some((a, i) => stay.slice(0, i).some((b) => !clear(along(a, u), along(b, u), o))));
  if (meet) for (const d of stay) Object.assign(d, d.to);
  return stay.reverse();
}
