/** Where a card held up over the board may stand so that what it is aimed at is still seen. */
export interface Box { left: number; top: number; width: number; height: number }

const GAP = 12;
const HIDES = 4;

/** How much of `others` a box lies over, in square px. */
export const covered = (box: Box, others: readonly Box[]): number => others.reduce((sum, o) => (
  sum + Math.max(0, Math.min(box.left + box.width, o.left + o.width) - Math.max(box.left, o.left))
    * Math.max(0, Math.min(box.top + box.height, o.top + o.height) - Math.max(box.top, o.top))), 0);

/** The nearest place to `home` inside `room` where the box lies over the least of `about`: `home` itself, if it is clear. Of several it takes
 * the one that also hides least of the `rest` of the table: moved off one at their back it does not come to lie over the two who fight. */
export function clearOf(home: Box, about: readonly Box[], room: Box, rest: readonly Box[] = []): Box {
  if (!covered(home, about)) return home;
  const inside = (at: number, from: number, size: number, own: number) => Math.max(from, Math.min(from + size - own, at));
  const lefts = [home.left, ...about.flatMap((a) => [a.left - GAP - home.width, a.left + a.width + GAP]), room.left, room.left + room.width].map((x) => inside(x, room.left, room.width, home.width));
  const tops = [home.top, ...about.flatMap((a) => [a.top - GAP - home.height, a.top + a.height + GAP]), room.top, room.top + room.height].map((y) => inside(y, room.top, room.height, home.height));
  // Lying over a thing as wide as itself weighs as much as going four times as far as that is high.
  const costs = (b: Box) => Math.hypot(b.left - home.left, b.top - home.top) + (HIDES * covered(b, rest)) / home.width;
  return tops.flatMap((top) => lefts.map((left): Box => ({ ...home, left, top })))
    .map((box) => ({ box, over: covered(box, about), costs: costs(box) }))
    .reduce((best, one) => (one.over < best.over || (one.over === best.over && one.costs < best.costs) ? one : best)).box;
}

const ASIDE = [0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4, 0.55, -0.55]; // of its own width
const SHRINKS = 6; // px at a time

/** How a card of the hand stands that is taken up: as the board's style has it (`home`), or, where that lies over something its move needs
 * (`about`), as large and as near to that as lies over none of it: it rises less, or stands aside. `slot`: where it lies in the hand.
 * `far`: how many of its widths it may go aside, where a game has free ground beside its hand (`--t-aside`). */
export function upFrom(home: Box, slot: Box, about: readonly Box[], room: Box, far = 0): Box {
  if (!covered(home, about)) return home;
  const high = home.height / home.width, at = home.left + home.width / 2, foot = home.top + home.height, low = Math.max(foot, slot.top + slot.height);
  const ways = [...ASIDE, ...Array.from({ length: Math.max(0, Math.ceil((far - 0.55) / 0.1)) }, (_, i) => 0.65 + i * 0.1).flatMap((by) => [by, -by])], strays = far > 0.55 ? 0.35 : 0.7;
  let best = home, least = Infinity;
  for (let wide = home.width; ; wide = Math.max(slot.width, wide - SHRINKS)) {
    for (const bottom of new Set([foot, (foot + low) / 2, low])) for (const aside of ways) {
      const left = Math.max(room.left, Math.min(room.left + room.width - wide, at + aside * slot.width - wide / 2)), box = { left, top: bottom - wide * high, width: wide, height: wide * high };
      const costs = covered(box, about) * 10 + (home.width - wide) + strays * Math.abs(left + wide / 2 - at) + 0.3 * (bottom - foot);
      if (costs < least) [best, least] = [box, costs];
    }
    if (wide <= slot.width) return best;
  }
}

const middle = (b: Box) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
const CORNER = 0.12; // of its width a line keeps from the corner of what it comes out of

/** Where a line toward `to` comes out of what is held up, a card and its words: at the foot for all that lies lower, at the head for what lies
 * higher, else at the side that faces it. It comes out of the part that is nearest, so that no word is crossed while it is read. */
export function leavesAt(parts: readonly Box[], to: { x: number; y: number }): { x: number; y: number } {
  const off = (b: Box) => Math.hypot(Math.max(b.left - to.x, 0, to.x - b.left - b.width), Math.max(b.top - to.y, 0, to.y - b.top - b.height));
  const b = parts.reduce((near, one) => (off(one) < off(near) ? one : near)), at = middle(b), foot = b.top + b.height;
  if (!off(b)) return at;
  if (to.y >= b.top && to.y <= foot) {
    const x = to.x < at.x ? b.left : b.left + b.width;
    return { x, y: at.y + ((to.y - at.y) * (x - at.x)) / (to.x - at.x) };
  }
  const y = to.y > foot ? foot : b.top, x = at.x + ((to.x - at.x) * (y - at.y)) / (to.y - at.y), most = b.width * (0.5 - CORNER);
  return { x: Math.max(at.x - most, Math.min(at.x + most, x)), y };
}
