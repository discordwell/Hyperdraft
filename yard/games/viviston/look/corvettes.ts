// The corvettes of the Melk: painted from the side, bow to the left and down. The drawing of all ships goes on keeping its books (shields, wrecks), but does not show these.
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull, Hulls } from '../client/fight/hulls-types.ts';
import { picture } from './art.ts';

type Ship = { picture: string; w: number; h: number; mid: readonly [number, number]; bow: readonly [number, number]; turn: number };
const SHIPS: readonly Ship[] = [{ picture: 'corvette-1', w: 896, h: 224, mid: [400, 128], bow: [16, 188], turn: -0.10 }];
const KINDS: Readonly<Record<string, number>> = { picket: 0, greaser: 0, bailiff: 0, tagalong: 0, bumboat: 0, wrecker: 0, limpet: 0, fireship: 0, clerk: 0, ram: 0, lighter: 0, seenAndNotHeard: 0, handsToYourself: 0, usualChannels: 0 };
/** How long it is, bow to stern, for half the room it has. */
const FILLS = 2.5;

export async function corvettesOn(over: HTMLCanvasElement, all: Hulls): Promise<Hulls> {
  const art = await Promise.all(SHIPS.map((s) => picture(s.picture))), g = over.getContext('2d')!, seen = new Map<string, Hull>(); let d = 1, shown = false;
  const mine = (q: Hull): boolean => KINDS[q.kind] !== undefined && !q.wreck && q.ghost !== true, ship = (q: Hull): Ship => SHIPS[KINDS[q.kind]!]!, size = (q: Hull): number => (q.r * FILLS) / 800;
  const bow = (q: Hull): Spot => { const s = ship(q), k = size(q), a = (s.bow[0] - s.mid[0]) * k, b = (s.bow[1] - s.mid[1]) * k, t = s.turn + q.lean, c = Math.cos(t), z = Math.sin(t); return { x: q.at.x + a * c - b * z, y: q.at.y + a * z + b * c }; };
  return {
    ...all,
    draw(hulls, now, calm) {
      // What cannot be seen at all is not reckoned with there: it stays as good as gone.
      all.draw(hulls.map((q) => (mine(q) ? { ...q, alpha: 0.005 } : q)), now, calm); seen.clear(); for (const q of hulls) if (mine(q)) seen.set(q.id, q);
      if (seen.size === 0 && !shown) return; shown = seen.size > 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.imageSmoothingQuality = 'high';
      for (const q of seen.values()) { const s = ship(q), k = size(q), t = s.turn + q.lean, thin = 1 - 0.25 * Math.max(0, q.squeezed ?? 0); g.setTransform(d, 0, 0, d, q.at.x * d, q.at.y * d); g.rotate(t); g.scale(k, k * thin); g.globalAlpha = q.alpha; g.filter = q.lit > 0 || q.shake > 0 ? `brightness(${(1 + 0.18 * q.lit + 0.4 * q.shake).toFixed(2)})` : 'none'; g.drawImage(art[KINDS[q.kind]!]!, -s.mid[0], -s.mid[1], s.w, s.h); }
      g.globalAlpha = 1; g.filter = 'none';
    },
    gun(id) { const q = seen.get(id); return q === undefined ? all.gun(id) : bow(q); },
    there: (kind) => KINDS[kind] !== undefined || (all.there?.(kind) ?? true),
    size(W, H, dpr) { d = Math.min(2, Math.max(1, dpr)); over.width = Math.round(W * d); over.height = Math.round(H * d); all.size(W, H, dpr); },
  };
}
