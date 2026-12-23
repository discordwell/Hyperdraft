// Two kinds of ship drawn as the painted one. The drawing of all ships goes on keeping its books (where its bow is, what its shield feels), but does not show these; here it is painted once each time something on it changes, and only moved in between.
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull, Hulls } from '../client/fight/hulls-types.ts';
import { dots, draw, thePage } from './page.ts';
import { raider } from './raider.js';

/** Which kinds: the commonest one, that can be held, and one that strikes with a saw. */
const KINDS: ReadonlySet<string> = new Set(['picket', 'greaser']);
/** It fills its circle, bow to the left and down. Its picture: 1193 dots long, its middle, and its bow with the saw. */
const LONG = 1193, FILLS = 2.15, TURN = -0.12, MIDDLE = [600, 262] as const, BOW = [84, 376] as const;
/** Half the room its picture needs, as a share of its circle: the film stands out beyond the hull. */
const ROOM = 1.75;
const BREAKS = 1.5;
type Ship = { readonly on: CanvasRenderingContext2D; hull: Hull; key: string; spin: number; /** When it broke. */ gone: number };

export async function raidersOn(over: HTMLCanvasElement, all: Hulls): Promise<Hulls> {
  const page = await thePage(), g = over.getContext('2d')!, ships = new Map<string, Ship>(); let w = 0, h = 0, d = 1, t = 0, shown = false;
  const mine = (q: Hull): boolean => KINDS.has(q.kind) && !q.wreck && q.ghost !== true, turnOf = (q: Hull): number => TURN + q.lean;
  const bow = (q: Hull): Spot => { const k = (q.r * FILLS) / LONG, a = (BOW[0] - MIDDLE[0]) * k, b = (BOW[1] - MIDDLE[1]) * k, c = Math.cos(turnOf(q)), s = Math.sin(turnOf(q)); return { x: q.at.x + a * c - b * s, y: q.at.y + a * s + b * c }; };
  function one(id: string, s: Ship, calm: boolean): void {
    const q = s.hull, half = q.r * ROOM, k = (q.r * FILLS) / LONG, turn = turnOf(q), c = Math.cos(turn), z = Math.sin(turn), broken = s.gone < 0 ? 0 : calm ? 1 : Math.min(1, (t - s.gone) / BREAKS);
    const own = (p: Spot): readonly [number, number] => { const x = p.x - q.at.x, y = p.y - q.at.y; return [Math.round((half + x * c + y * z) / 2) * 2, Math.round((half - x * z + y * c) / 2) * 2]; }, hands = q.hands.map(own).filter(([x, y]) => x > 0 && y > 0 && x < half * 2 && y < half * 2);
    const hurt = Math.round(q.hurt * 20) / 20, key = JSON.stringify([Math.round(half), hurt, hands, Math.round(q.gripped * 8), Math.round(s.spin * 12), Math.round(broken * 40), Math.round(q.lit * 5), Math.round(q.shake * 5)]);
    if (key !== s.key) {
      s.key = key; const size = Math.ceil(half * 2), W = Math.round(size * d), C = s.on.canvas; if (C.width !== W) C.width = C.height = W; else s.on.clearRect(0, 0, W, W); const lit = 1 + 0.18 * q.lit + 0.35 * q.shake, deep = 0.5 + 0.5 * q.gripped;
      const buckles = [...(hurt > 0.12 ? [{ at: [half - 0.25 * q.r, half + 0.12 * q.r] as const, wide: 90 + 150 * hurt, by: hurt * 0.9 }] : []), ...(hurt > 0.55 ? [{ at: [half + 0.45 * q.r, half - 0.02 * q.r] as const, wide: 60 + 120 * hurt, by: hurt * 0.8 }] : []), ...(q.gripped >= 1 ? hands.map((at) => ({ at, wide: 120, by: 0.5 })) : [])];
      draw(page, s.on, size, size, d, () => { raider(page, { at: [half, half], k, spin: s.spin, hammer: 0, film: hurt > 0.8 ? 0.2 : 0, press: hands.map((at) => ({ at, wide: 42, deep: 34 * deep })), buckles, broken, seed: 1 + (id.length % 5), tint: [lit, lit, lit] }); });
    }
    g.save(); g.globalAlpha = q.alpha * (broken > 0.6 ? 1 - (broken - 0.6) / 0.4 : 1); g.translate(q.at.x, q.at.y); g.rotate(turn); g.drawImage(s.on.canvas, -half, -half, half * 2, half * 2); g.restore();
  }
  return {
    ...all,
    draw(hulls, now, calm) {
      const past = Math.min(0.1, Math.max(0, now - t)); t = now;
      for (const q of hulls) if (mine(q)) { const had = ships.get(q.id), s = had ?? { on: document.createElement('canvas').getContext('2d')!, hull: q, key: '', spin: 0, gone: -1 }; if (had !== undefined && !calm && q.aims !== null && Math.hypot(q.at.x - had.hull.at.x, q.at.y - had.hull.at.y) > 1.2) s.spin += past * 14; s.hull = q; ships.set(q.id, s); }
      for (const [id, s] of ships) if (s.gone < 0 ? !hulls.some((q) => q.id === id) : calm || t - s.gone > BREAKS) ships.delete(id);
      // What cannot be seen at all is not reckoned with there: it stays as good as gone.
      all.draw(hulls.map((q) => (mine(q) ? { ...q, alpha: 0.005 } : q)), now, calm);
      if (ships.size === 0 && !shown) return; shown = ships.size > 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.setTransform(d, 0, 0, d, 0, 0);
      for (const [id, s] of ships) one(id, s, calm);
    },
    breaks(id, wreck) { const s = ships.get(id); if (s !== undefined) s.gone = t; all.breaks(id, wreck); },
    gun(id) { const s = ships.get(id); return s === undefined ? all.gun(id) : bow(s.hull); },
    there: (kind) => KINDS.has(kind) || (all.there?.(kind) ?? true),
    size(W, H, dpr) { w = W; h = H; d = dots(dpr); over.width = Math.round(w * d); over.height = Math.round(h * d); for (const s of ships.values()) s.key = ''; all.size(W, H, dpr); },
  };
}
