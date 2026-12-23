// The ships of the Melk, painted from the side, bow to the left and down: which is which is in ships.ts. The drawing of all ships goes on keeping its books (shields, shots), but does not show these.
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull, Hulls } from '../client/fight/hulls-types.ts';
import { clamp, hash, picture, url } from './art.ts';
import { paintShip, paintWreck, type Stands } from './hull.ts';
import { forPage, isPainted, type P, PICTURES, type Ship, shipOf } from './ships.ts';

/** The pictures of the ship that will be met as the `n`th of its fight, one over the other, for where it is shown small; null for one that is not painted in this look. */
export const smallShip = (kind: string, n: number): readonly string[] | null => { const s = shipOf(kind, n); return s === null ? null : forPage(s).toReversed().map(url); };
/** How the bow hangs by itself. How long a corvette's wreck is, for half the room it has, and the corvette itself. */
const TURN = -0.24, LEFT = 3.0, WHOLE = 4.7;

export async function corvettesOn(over: HTMLCanvasElement, all: Hulls): Promise<Hulls> {
  const names = ['fire', ...PICTURES], got = await Promise.all(names.map(picture)), had = new Map(names.map((n, i) => [n, got[i]!])), art = (name: string): HTMLImageElement => had.get(name)!, g = over.getContext('2d')!;
  const seen = new Map<string, Hull>(), which = new Map<string, number>(), near = new Map<string, number>(), jaws = new Map<string, number>(); let d = 1, shown = false, last = 0;
  const mine = (q: Hull): boolean => isPainted(q.kind) && q.ghost !== true;
  // No two beside one another are the same.
  const ship = (q: Hull): Ship => { let n = which.get(q.id); if (n === undefined) which.set(q.id, (n = which.size)); return shipOf(q.kind, n)!; };
  const size = (q: Hull): number => { const { w, long } = ship(q); return (q.r * (long.far + (long.held - long.far) * (near.get(q.id) ?? 0))) / w; }, turned = (q: Hull): number => TURN - 0.06 * (near.get(q.id) ?? 0) + q.lean;
  const put = (q: Hull, [x, y]: readonly [number, number]): Spot => { const s = ship(q), k = size(q), a = (x - s.mid[0]) * k, b = (y - s.mid[1]) * k, c = Math.cos(turned(q)), z = Math.sin(turned(q)); return { x: q.at.x + a * c - b * z, y: q.at.y + a * z + b * c }; };
  /** A place of the page in the dots of its picture. */
  const own = (q: Hull, p: Spot): P => { const s = ship(q), k = size(q), x = p.x - q.at.x, y = p.y - q.at.y, c = Math.cos(turned(q)), z = Math.sin(turned(q)); return [s.mid[0] + (x * c + y * z) / k, s.mid[1] + (y * c - x * z) / k]; };
  /** What it sends out, on its way to her or home. */
  function out(q: Hull): NonNullable<Stands['out']> | null {
    const { made, bow } = ship(q), how = q.blow != null && (q.blow.p.out ?? 0) > 0 ? { p: q.blow.p, to: q.blow.to } : q.takes != null ? { p: q.takes.p, to: q.takes.at } : null; if (made.t !== 'tool' || how === null) return null;
    const far = how.p.out ?? 0, to = own(q, how.to), at: P = q.takes != null && q.blow == null ? to : [bow[0] + (to[0] - bow[0]) * far, bow[1] + (to[1] - bow[1]) * far], a = Math.atan2(at[1] - made.foot[1], at[0] - made.foot[0]) - Math.PI;
    return { at, turn: Math.atan2(Math.sin(a), Math.cos(a)) * clamp(far * 3) + (how.p.turn ?? 0), swings: 90 * (how.p.turn ?? 0) };
  }
  /** What flies off where steel works in her. */
  function flecks(at: Spot, how: number, way: number, now: number, z: number): void {
    const n = Math.floor(now * 30), rnd = (i: number): number => { const v = Math.sin((n * 7 + i) * 12.9898) * 43758.5453; return v - Math.floor(v); }; g.setTransform(d, 0, 0, d, at.x * d, at.y * d); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const a = way + (rnd(i) - 0.5) * 1.3, far = (10 + 60 * rnd(i + 40) ** 2) * how * z, was = far * (0.35 + 0.4 * rnd(i + 80)); g.strokeStyle = i % 3 === 0 ? '#fff0d8' : i % 3 === 1 ? '#ffab6b' : '#e8c3b8'; g.lineWidth = how * z * (0.8 + 1.5 * rnd(i + 160)); g.beginPath(); g.moveTo(Math.cos(a) * was, Math.sin(a) * was); g.lineTo(Math.cos(a) * far, Math.sin(a) * far); g.stroke(); }
  }
  function draw(q: Hull, now: number, calm: boolean): void {
    const s = ship(q), k = size(q), hold = near.get(q.id) ?? 0, open = jaws.get(q.id) ?? 0, shy = calm ? 0 : hold * 1.6 * Math.sin(now * 31 + q.r), buckled = 0.09 * hold + 0.10 * clamp(q.squeezed ?? 0), thin = 1 - 0.22 * clamp(q.squeezed ?? 0);
    g.setTransform(d, 0, 0, d, (q.at.x + shy) * d, q.at.y * d); g.rotate(turned(q)); g.scale(k, k * thin); g.translate(-s.mid[0], -s.mid[1]); g.globalAlpha = q.alpha;
    // Its way is seen behind it: thin violet, and a small hard fire.
    const long = (620 * s.w) / 1185, fire = art('fire');
    if (hold < 0.9) for (const [x, y, high] of s.fires) { const way = g.createLinearGradient(x + high, 0, x + high + long, 0), half = high / 9; way.addColorStop(0, `rgba(150,96,160,${0.55 * (1 - hold)})`); way.addColorStop(1, 'rgba(110,60,130,0)'); g.fillStyle = way; g.beginPath(); g.moveTo(x + 0.7 * high, y - half); g.lineTo(x + high + long, y - 1); g.lineTo(x + high + long, y + 1); g.lineTo(x + 0.7 * high, y + half); g.fill(); }
    s.fires.forEach(([x, y, high], i) => { const f = (calm ? 1 : 0.9 + 0.16 * Math.sin(now * 23 + i * 2 + s.w) + 0.10 * Math.sin(now * 41 + i)) * (hold < 0.5 ? 1 : /* in her hand it only coughs now and then */ calm ? 0 : clamp(Math.sin(now * 3.1 + i * 2.3) * Math.sin(now * 17 + i) * 2 - 0.9) * 0.6); if (f > 0.03) g.drawImage(fire, x - high / 6, y - high / 2, (fire.width * 0.95 * f * high) / 60, high); });
    g.filter = q.lit > 0.02 || q.shake > 0.02 ? `brightness(${(1 + 0.18 * q.lit + 0.45 * q.shake).toFixed(2)})` : 'none';
    const bite = q.blow?.p.bite ?? 0; paintShip(g, art, s, { open, buckled, burst: hold > 0.05 ? clamp(hold * 1.6) : 0, runs: { teeth: calm ? 0 : -now * 26, fast: q.blow == null ? 0 : clamp((q.blow.t + 0.6) / 0.3) * clamp((0.9 - q.blow.t) / 0.3) }, out: out(q) });
    g.filter = 'none'; if (bite > 0.02 && q.blow != null && !calm) flecks(q.blow.to, bite, s.made.t === 'row' ? 0.25 : -Math.PI / 2, now, q.r / 80);
  }
  return {
    ...all,
    draw(hulls, now, calm) {
      // What cannot be seen at all is not reckoned with there: it stays as good as gone.
      all.draw(hulls.flatMap((q) => (mine(q) ? [{ ...q, alpha: 0.005 }] : /* nor is it said beforehand where one of these will stand */ isPainted(q.kind) ? [] : [q])), now, calm); seen.clear(); const dt = clamp(now - last, 0, 0.1); last = now;
      for (const q of hulls) if (mine(q)) {
        seen.set(q.id, q); if (q.wreck) continue; const ease = calm ? 1 : 1 - Math.exp(-dt * 6), was = near.get(q.id); near.set(q.id, was === undefined ? q.gripped : was + (clamp(q.gripped) - was) * ease);
        // Whoever strikes this turn has its bow a little open. What it does as it strikes is said to the moment; what it has it has shut on.
        const opens = q.blow?.p.open, want = q.has === true || (q.takes != null && q.takes.t > -0.04) ? 1 : ship(q).made.t !== 'jaws' || q.aims === null ? 0 : 0.35, jaw = jaws.get(q.id) ?? want;
        jaws.set(q.id, opens ?? (calm ? want : jaw + (want - jaw) * (1 - Math.exp(-dt * 12))));
      }
      if (seen.size === 0 && !shown) return; shown = seen.size > 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.imageSmoothingQuality = 'high';
      for (const q of seen.values()) {
        if (!q.wreck) { draw(q, now, calm); continue; }
        const s = ship(q); g.setTransform(d, 0, 0, d, q.at.x * d, q.at.y * d); g.rotate(TURN + q.lean + 0.5 * (hash(q.id) - 0.5)); g.globalAlpha = q.alpha; paintWreck(g, art, s, (q.r * LEFT * s.long.far) / WHOLE);
      }
      g.globalAlpha = 1; g.filter = 'none';
    },
    gun(id) { const q = seen.get(id); return q === undefined || q.wreck ? all.gun(id) : put(q, ship(q).bow); },
    there: (kind) => isPainted(kind) || (all.there?.(kind) ?? true),
    size(W, H, dpr) { d = Math.min(2, Math.max(1, dpr)); over.width = Math.round(W * d); over.height = Math.round(H * d); all.size(W, H, dpr); },
  };
}
