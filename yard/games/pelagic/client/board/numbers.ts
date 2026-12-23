// The numbers over the water: how large each is, how it goes up, and how those there make room for one that comes, so that
// none ever lies over another, however fast blow follows on blow (client/test/numbers.test.tsx).

import { clamp, lerp } from "./measure.ts";
import type { Drop } from "./scene.ts";
import { late } from "./skin-paint.ts";

/** How long one stands, in seconds. */
export const STANDS = 1.1;
/** How much larger than any other number the one that beat the hunter is. */
const LAST = 2.8;
/** The water they stand over: the px of one that no blow took, how wide it is, and the line above which none is seen. */
export type Over = { readonly px: number; readonly wide: number; readonly top: number };

export const sizeOf = (d: Pick<Drop, "last" | "hard">, px: number): number => px * (d.last === true ? LAST : 1 + 0.7 * (d.hard ?? 0));
/** How high one stands that is `age` old: it goes up as it stands, but never higher than it can be read. */
export const heightOf = (d: Pick<Drop, "y" | "last" | "hard">, age: number, o: Over): number => Math.max(sizeOf(d, o.px) * 0.8, Math.max(o.top, d.y) - 58 * late(clamp((age / STANDS) * 1.2)));
export const wideOf = (d: Pick<Drop, "s" | "last" | "hard">, px: number): number => d.s.length * 0.6 * sizeOf(d, px);

/** Whether `a` lies clear of `b`, which came after it, now and until both are gone. */
function clear(a: Drop, b: Drop, o: Over): boolean {
  if (Math.abs(a.x - b.x) >= (wideOf(a, o.px) + wideOf(b, o.px)) / 2 + o.px * 0.4) return true;
  const high = 0.45 * (sizeOf(a, o.px) + sizeOf(b, o.px));
  const [now, then] = [heightOf(a, a.age, o), heightOf(a, STANDS, o)];
  return (now <= heightOf(b, b.age, o) - high && then <= heightOf(b, STANDS, o) - high) || then >= heightOf(b, b.age, o) + high;
}

/**
 * `now` comes up among `all`: each that lies in its way moves aside, the newest first and the least far; over the hunter
 * along its body, over one of hers up out of the way first. One that finds no room any more is over.
 */
export function makeRoom(all: readonly Drop[], now: Drop, o: Over): Drop[] {
  /** The newest first: where each will stand. */
  const stand = [now];
  const stay = [now];
  for (const d of [...all].reverse()) {
    let at: Drop | undefined = { ...d, ...d.to };
    const free = (q: Drop): boolean => stand.every((b) => clear(q, b, o));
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
