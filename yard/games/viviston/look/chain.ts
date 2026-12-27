// The chain of the Capstan (asked for so, 2026-12-23): one great link for each length that is out, so that they are counted at a glance, from the hook in her back to the mouth of the
// press. The links stay where they are and the ship comes along them. Loose, the one that goes in next is lit; held, all of it is drawn straight and trembles; when the ship breaks it falls off her.
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull } from '../client/fight/hulls-types.ts';
import { clamp, hash, herBack } from './art.ts';

const STEEL = ['#130c14', '#5f565a', '#8f8482', '#b9ada6'] as const, /** Between the jaws, where no light comes. */ SHADED = ['#0a060b', '#282427', '#3c3737', '#4e4946'] as const, NEXT = '#ff9a72', /** Seconds in which one link falls, and after how many the next one does: from the ship down to her, and the hook in her last. */ FALLS = 1, NEXT_FALLS = 0.13;
type Laid = { rope: NonNullable<Hull['rope']>; mouth: Spot; /** Behind that it goes round here. */ drum: Spot; alpha: number; /** How straight it is drawn, 0 to 1. */ taut: number; /** Seconds since the ship broke; 0: it has not. */ gone: number };

export function chains(): { draw(g: CanvasRenderingContext2D, d: number, hulls: readonly Hull[], mouth: (ship: string) => readonly [Spot, Spot] | null, now: number, calm: boolean, dt: number): void; /** How far this is from a link of it that is seen; null: there is no such chain. */ off(id: string, at: Spot): number | null } {
  const all = new Map<string, Laid>(), lies = new Map<string, { readonly by: readonly Spot[]; readonly high: number }>();
  /** One link seen from the front, or the one between two of them seen from its edge, about its middle and along x. */
  const link = (g: CanvasRenderingContext2D, long: number, edge: boolean, lit: number, steel: readonly [string, string, string, string] = STEEL): void => {
    const high = edge ? 0 : 0.27 * long, thick = 0.15 * long, half = long / 2 - thick / 2, way = (): void => { g.beginPath(); if (edge) { g.moveTo(-half, 0); g.lineTo(half, 0); } else g.roundRect(-half, -high, 2 * half, 2 * high, high); };
    g.lineCap = 'round'; for (const [wide, tone, up] of [[thick * 1.42, steel[0], 0], [thick, steel[1], 0], [thick * 0.62, steel[2], -0.12 * thick], [thick * 0.2, steel[3], -0.28 * thick]] as const) { g.save(); g.translate(0, up); g.lineWidth = wide; g.strokeStyle = tone; way(); g.stroke(); g.restore(); }
    if (lit > 0.02) { g.save(); g.globalAlpha *= lit; g.lineWidth = thick * 0.5; g.strokeStyle = NEXT; way(); g.stroke(); g.restore(); }
  };
  return {
    draw(g, d, hulls, mouth, now, calm, dt) {
      const here = new Set<string>();
      for (const { id, rope, alpha } of hulls) {
        const from = rope?.one === undefined || rope.from === null ? null : mouth(rope.from); if (rope === undefined || from === null) continue; here.add(id);
        const had = all.get(id), to = rope.held === true ? 1 : 0; all.set(id, { rope, mouth: from[0], drum: from[1], alpha, taut: had === undefined || calm ? to : had.taut + (to - had.taut) * (1 - Math.exp(-dt * 7)), gone: 0 });
      }
      for (const [id, it] of all) {
        if (!here.has(id)) { it.gone += dt; if (calm || it.gone >= FALLS + (it.rope.of + 1) * NEXT_FALLS) { all.delete(id); lies.delete(id); continue; } }
        const { rope, mouth: m, taut, gone } = it, one = rope.one!, x = m.x - rope.to.x, y = m.y - rope.to.y, far = Math.hypot(x, y); if (far < 4) continue;
        const a = Math.atan2(y, x), foot = { x: rope.to.x, y: Math.max(rope.to.y, (herBack.at(rope.to.x) ?? rope.to.y) + 0.05 * one) }, sag = (1 - taut) * 0.05 * far * (calm ? 1 : 1 + 0.12 * Math.sin(now * 1.7)), shakes = calm ? 0 : taut * 1.6 * Math.sin(now * 43);
        const at = (n: number): Spot => { const u = clamp((n * one) / far); return { x: foot.x + (m.x - foot.x) * u - Math.sin(a) * (shakes * Math.sin(Math.PI * u)), y: foot.y + (m.y - foot.y) * u + sag * 4 * u * (1 - u) + Math.cos(a) * shakes * Math.sin(Math.PI * u) }; };
        if (gone === 0) lies.set(id, { by: Array.from({ length: Math.max(1, Math.round(far / one)) + 1 }, (_, n) => at(n)), high: 0.32 * one }); else lies.delete(id);
        // As many as are out; and between the jaws, in the dark, those that are in.
        const count = Math.max(1, Math.round(far / one)), { drum } = it, deep = Math.hypot(drum.x - m.x, drum.y - m.y), back = at(count), inside = Math.max(0, Math.ceil(Math.hypot(drum.x - back.x, drum.y - back.y) / one)), within = (n: number): Spot => { const u = clamp((n * one) / Math.max(1, Math.hypot(drum.x - back.x, drum.y - back.y))); return { x: back.x + (drum.x - back.x) * u, y: back.y + (drum.y - back.y) * u }; }, lit = rope.goes === true ? (calm ? 0.75 : 0.55 + 0.4 * Math.sin(now * 3.4)) : 0;
        const fell = (n: number): number => (gone === 0 ? 0 : clamp((gone - Math.max(0, count - 1 - n) * NEXT_FALLS) / FALLS)), put = (p: Spot, q: Spot, n: number, draw: () => void): void => { const r = hash(`${id}${n}`) - 0.5, gone = fell(n % 50), falls = gone * gone; g.save(); g.setTransform(d, 0, 0, d, ((p.x + q.x) / 2 + 160 * r * gone) * d, ((p.y + q.y) / 2 + 420 * falls) * d); g.rotate(Math.atan2(q.y - p.y, q.x - p.x) + 3 * r * gone); g.globalAlpha = it.alpha * (1 - falls); draw(); g.restore(); };
        g.filter = 'none';
        // Where it is in her: a wound with a rim, and a barbed plate on it.
        g.save(); g.setTransform(d, 0, 0, d, foot.x * d, foot.y * d); g.globalAlpha = it.alpha * (1 - fell(-1)); g.fillStyle = '#1d0a14'; g.strokeStyle = '#a8334f'; g.lineWidth = 0.05 * one; g.beginPath(); g.ellipse(0, 0, 0.36 * one, 0.12 * one, 0, 0, 7); g.fill(); g.stroke(); g.restore();
        if (deep > 1 && gone === 0) { for (let n = 0; n < inside; n++) put(within(n), within(n + 1), n + 100, () => link(g, 0.94 * one, false, 0, SHADED)); for (let n = 0; n < inside; n++) put(within(n - 0.24), within(n + 0.24), n + 150, () => link(g, 0.46 * one, true, 0, SHADED)); }
        for (let n = 0; n < count; n++) put(at(n), at(n + 1), n, () => link(g, 0.94 * one, false, n === rope.left - 1 ? lit : 0));
        for (let n = 0; n < count; n++) put(at(n - 0.24), at(n + 0.24), n + 50, () => link(g, 0.46 * one, true, 0));
      }
      g.globalAlpha = 1;
    },
    off(id, { x, y }) {
      const it = lies.get(id); if (it === undefined) return null;
      return Math.max(0, Math.min(...it.by.slice(1).map((b, i) => { const a = it.by[i]!, dx = b.x - a.x, dy = b.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / Math.max(1e-6, dx * dx + dy * dy)); return Math.hypot(x - a.x - u * dx, y - a.y - u * dy); })) - it.high);
    },
  };
}
