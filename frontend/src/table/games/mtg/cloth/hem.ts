/** A figure that goes on where its painting ends: there its outline is no straight cut but the edge of a wing or a torn cloak, tips with
 *  hollows between them; and where it is narrow, a head or the tip of a wing, one round. At its foot it stands in the grass and is left as it is. */
import { dice, seedOf } from './dye';

type Point = [x: number, y: number];
const NEAR = 3; // px of the painting: so close to its end an outline lies on it

/** `d`: rings of straight lines, in pixels of a painting `wide`. */
export function hemmed(name: string, d: string, wide: number): string {
  const r = dice(seedOf(name));
  return d.split('Z').filter(Boolean).map((ring) => {
    const all = ring.slice(1).split('L').map((p) => p.trim().split(/[ ,]+/).map(Number) as Point);
    const ends: ((p: Point) => boolean)[] = [([x]) => x <= NEAR, ([x]) => x >= wide - NEAR, ([, y]) => y <= NEAR];
    const at = all.findIndex((p, i) => ends.some((on) => on(p)) && !ends.some((on) => on(all.at(i - 1)!))), whole = at > 0 ? [...all.slice(at), ...all.slice(0, at)] : all; // begins where it comes to an end of the painting
    let path = '';
    const go = ([x, y]: Point, by?: Point) => { path += path ? (by ? `Q${by.map(Math.round).join(' ')} ` : 'L') : 'M'; path += `${Math.round(x)} ${Math.round(y)}`; };
    for (let i = 0; i < whole.length; i++) {
      const on = ends.findIndex((is) => is(whole[i]) && whole[i + 1] && is(whole[i + 1]));
      let last = i;
      while (on >= 0 && last + 1 < whole.length && ends[on](whole[last + 1])) last++;
      const [from, to] = [whole[i], whole[last]], long = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (long < 24) { go(whole[i]); continue; }
      const inward: Point = on === 2 ? [0, 1] : [on ? -1 : 1, 0], put = (along: number, deep: number): Point => [from[0] + (to[0] - from[0]) * along + inward[0] * deep, from[1] + (to[1] - from[1]) * along + inward[1] * deep];
      const tips = Math.round(long / 54), hollow = long / tips;
      if (long < 105) {
        const deep = long * 0.34;
        go(put(0, deep));
        go(put(0.5, 0), put(0.06, long * 0.02));
        go(put(1, deep), put(0.94, long * 0.02));
      } else {
        go(put(0, 4 + r() * 10));
        for (let n = 1; n <= tips; n++) {
          const end = n === tips ? 1 : (n + (r() - 0.5) * 0.5) / tips;
          go(put(end, 2 + r() * 16), put((n - 0.5 + (r() - 0.5) * 0.24) / tips, hollow * (0.55 + r() * 0.4)));
        }
      }
      i = last - (ends.some((is, n) => n !== on && is(to) && whole[last + 1] && is(whole[last + 1])) ? 1 : 0); // round a corner of the painting
    }
    return `${path}Z`;
  }).join('');
}
