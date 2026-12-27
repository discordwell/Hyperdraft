// The people aboard, and the arms that are not like the others. Nobody is seen growing out of her: a person has a place on her, for a hand that holds
// them or for what they do, and some have left one small sign there of what they do for her (asked for by the lead, 2026-12-23).
// Places read as [f, n, s]: towards the bow, out of her, down her side (on her back: towards the eye).
import { LAYER } from './field.ts';
import { FORE, PITCH, WOUNDS } from './body.ts';
import type { V3 } from './sculpt.ts';
import { add, cross, dot, len, mul, sub, unit } from './sculpt.ts';
import type { Grow } from './kinds.ts';
import type { Thing } from './things.ts';
import type { Tools } from './tools.ts';
import { BRASS, MOSS, STEEL } from './tools.ts';

/** 0..1 along her for a place in the world */
const along = (x: number) => (8.3 - x) / 16.4;
/** somebody who has left no sign: a place at x, and how far round */
const quiet = (x: number, around: number): Thing => ({ at: [along(x), around] });

/** how high her skin truly stands over somebody's place, in the place's own unit: a sign laid lower than that is lost in her folds */
const height = (g: Grow): number => dot(sub(g.skin(0, g.phi), g.F.o), g.F.n) / g.z;

/** What Lucian Abbey paints on her bow: he puts back all three O's. Her name, settled 2026-12-22. Late, when the bone lies bare over her brow, it stands smaller, under the bone and over the row of openings. */
const HER_NAME = 'GOOD HOPE';

export const FOLK: Readonly<Record<string, Thing>> = {
  // her name on the bow in fresh white
  lucian: { look: (g) => ({ c: g.on(0, 0.98), r: 1.5, cut: true }), at: [along(7.2), 0.95], draw: (t, g) => { if (g.skull) t.paint(HER_NAME, (u, v) => g.on(u * 0.31 - 0.7, 1.34 - v * 0.24, 1.03), 0.025); else t.paint(HER_NAME, (u, v) => g.on(u * 0.37, 0.98 - v * 0.29, 1.022 + Math.max(0, -u) * 0.022), 0.028); } },
  // the round window of the bar, lit
  fatoumata: { look: { r: 0.7, cut: true }, at: [along(-7.5), 0.86], draw: (t, g) => {
    const h = height(g); t.sac([0, h + 0.02, 0], 0.36, 0.09, 0.34, { k: 0.12 }); t.ring([0, h + 0.11, 0], [0, 1, 0], 0.235, 0.036, STEEL); t.bolts([0, h + 0.145, 0], [0, 1, 0], 0.235, 8, 0.017);
    t.sac([0, h + 0.09, 0], 0.22, 0.045, 0.22, { is: 'wet', glow: 1, layer: LAYER.INNER, k: 0.004 });
  } },
  // leaf-green skin where the sun falls on her back
  colin: { look: { r: 1.4, cut: true }, at: [along(-2.2), 0.2], draw: (t, g) => { for (let i = 0; i < 26; i++) { const q = Math.sqrt((i + 0.5) / 26), a = i * 2.4, x = 1.35 * q * Math.cos(a), ph = 0.34 + 0.30 * q * Math.sin(a), w = 0.42 - 0.24 * q + 0.08 * t.r(); g.S.sac(g.on(x, ph, 0.985), [1, 0, 0], unit(cross([1, 0, 0], [0, Math.cos(ph), Math.sin(ph)])), w * 1.25, w * 0.8, 0.055, { ...MOSS, k: 0.03, own: 0.9 }); } } },
  // the middle rib, closed over with smooth pale skin
  warden: { look: { r: 1.0, cut: true }, at: [along(WOUNDS[2]! + 0.1), 1.12], draw: (t) => { t.sac([0, 0.02, 0], 0.46, 0.15, 0.72, { is: 'horn', k: 0.05 }); t.ring([0, 0.0, 0], [0, 1, 0], 0.50, 0.06, { stretch: 1, squash: 1.55, k: 0.10 }); } },
  // a seam down her spine, fine and straight and healed a long time
  obuya: { look: (g) => ({ c: g.on(0.4 - g.F.o[0], 0.40), r: 0.9, d: [0.1, 0.85, 0.6], cut: true }), at: [along(0.4), 0.25], draw: (_t, g) => {
    const P = (x: number, ph: number, out: number) => g.skin(x - g.F.o[0], ph, out), Q: V3[] = []; for (let x = 4.4; x > -4.45; x -= 0.24) Q.push(P(x, 0.42, 0.012));
    g.S.thread(Q, Q.map((_, i) => (i === 0 || i === Q.length - 1 ? 0.006 : 0.036)), { is: 'bone', sides: 6, fine: 2, u0: 0, u1: 0 });
    for (let x = 4.2; x > -4.3; x -= 0.24) g.S.thread([P(x, 0.355, -0.004), P(x, 0.42, 0.04), P(x, 0.485, -0.004)], [0.010, 0.020, 0.010], { is: 'bone', sides: 5, fine: 1, u0: 0, u1: 0 });
  } },
  // grey plates in a row over her shoulder, one behind the other like the cells of a battery
  tam: { look: { r: 1.2, cut: true }, at: [along(4.6), 0.2], draw: (t) => { t.base(1.0, 0.12, 0.4, 0); for (let i = 0; i < 10; i++) { const f = 0.95 - 0.21 * i, h = 0.33 + 0.09 * Math.sin((i + 0.5) * 0.314); t.slab([f, h * 0.62, 0.02], h, 0.028, 0.40, { is: 'tendon', ink: 0.52, round: 0.02, layer: LAYER.METAL, k: 0.02 }, [-0.55, 1, 0], [1, 0.55, 0]); } } },
  // a pale polished patch where he pushes
  norm: { look: { r: 0.9, cut: true }, at: [along(-6.15), 0.42], draw: (t, g) => { const h = height(g); t.sac([0, h - 0.02, 0], 0.62, 0.10, 0.34, { is: 'horn', k: 0.05 }); t.ring([0, h - 0.03, 0], [0, 1, 0], 0.5, 0.05, { stretch: 1.25, k: 0.12 }); } },

  pim: quiet(FORE - PITCH * 2.35, 1.72), ulla: quiet(6.5, 1.62), keepDry: quiet(0.1, 1.66), sixtieth: quiet(5.75, 1.15), lunt: quiet(6.1, 0.42), bashir: quiet(8.75, 0.3), esperanza: quiet(1.7, 0.4), bernadette: quiet(0.6, 0.2),
  usher: quiet(5.95, 1.0), wilf: quiet(-0.7, 0.3), maud: quiet(-5.35, 1.0), doreen: quiet(0, 0.6), szabo: quiet(1.7, 1.86), petty: quiet(0, 1.75), luis: quiet(0.5, 1.9), agnieszka: quiet(4.3, 1.5), abernathys: quiet(-0.4, 0.3), nasrin: quiet(-4.9, 0.95),
  ngaire: quiet(-1.6, 0.55), junho: quiet(2.9, 1.62), wiebke: quiet(6.4, 1.45), ifeoma: quiet(6.55, 0.8), sunny: quiet(6.9, 0.62), claire: quiet(3.4, 1.0),

  // ---- arms that are more than arms: a hand sits in each
  davit: { draw: (t) => { t.base(0.4, 0.24, 0.36, 5); t.limb([[0, 0, 0], [0.1, 0.55, 0.5], [0.05, 0.7, 1.3]], 0.13, { taper: 0.9, u1: 0.3 }); for (const k of [0.45, 0.78]) t.cuff(k); t.tube([[0.05, 0.7, 1.2], [0.05, 0.75, 1.75], [0.35, 0.78, 2.1], [0.72, 0.78, 1.85], [0.66, 0.78, 1.5]], [0.075, 0.085, 0.09, 0.07, 0.025], { ...STEEL, k: 0.015, u0: 0.3 }); t.hand([0.02, 0.8, 1.35], [0.2, 0.2, 1], [-0.7, 0.6, 0], 0.6, 'grip', { u: 0.3 }); } },
  shyOne: { draw: (t) => { t.base(0.38, 0.22, 0.34, 5); t.limb([[0, 0, 0], [-0.25, 0.6, 0.55], [-0.2, 0.75, 1.35]], 0.12, { taper: 0.85, pose: 'cup', size: 0.8, dir: [0.35, 0.25, 0.9], back: [-0.7, -0.5, 0.3], hand: { broad: 1.2 } }); t.sac([0.05, 0.95, 1.72], 0.2, 0.17, 0.2, { is: 'wet', ink: 1, k: 0.015, layer: LAYER.INNER, u0: 0.6 }); t.tube([[-0.05, 1.1, 1.66], [0.05, 1.13, 1.72], [0.15, 1.1, 1.78]], [0.01, 0.028, 0.01], { is: 'wet', glow: 0.8, ink: 0.4, layer: LAYER.INNER, k: 0.006, u0: 0.6 }); } },
  nightWatch: { draw: (t) => { t.base(0.38, 0.22, 0.34, 5); t.limb([[0, 0, 0], [0.2, 0.6, 0.5], [0.35, 0.75, 1.2]], 0.12, { taper: 0.85, pose: 'grip', size: 0.72, dir: [0.1, 0.15, 1], back: [-0.5, 0.8, 0] }); glim(t, [0.42, 0.72, 2.0], 0.24, 0.9, [0, 0, -1], 0.6); } },
  backDoor: { draw: (t) => { t.base(0.6, 0.24, 0.52, 6); t.ring([0, 0.26, 0.1], [0, 1, 0.2], 0.36, 0.12, { is: 'raw', fold: 0.03, folds: 11 }); t.sac([0, 0.3, 0.1], 0.32, 0.42, 0.32, { is: 'wet', layer: LAYER.CUT, k: 0.06 }); t.limb([[0.05, 0.05, 0.1], [0.05, 0.65, 0.35], [-0.1, 0.85, 1.05], [0.05, 0.8, 1.6]], 0.11, { taper: 0.85, pose: 'slack', size: 0.75, layer: LAYER.INNER, k: 0.05 }); } },
  redArm: { draw: (t) => { t.base(0.46, 0.26, 0.4, 5, { is: 'raw' }); const P: V3[] = [[0, 0, 0], [-0.25, 0.65, 0.5], [-0.3, 0.8, 1.3], [0.05, 0.7, 1.9]]; t.limb(P, 0.17, { is: 'raw', pose: 'slack', size: 0.85, hand: { broad: 1.15 } }); for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a) * 0.14, s = Math.sin(a) * 0.12; t.tube(P.map((q, j): V3 => [q[0] + c * (j === 0 ? 1.7 : 1), q[1] + s, q[2] + c * 0.25]), [0.045, 0.06, 0.05, 0.02], { is: i % 3 === 0 ? 'tendon' : 'wet', glow: i % 3 === 1 ? 0.35 : 0, k: 0.02, u1: 0.6, fine: 5 }); } } },
  crane: { draw: (t, g) => { t.base(0.62, 0.32, 0.52, 7); t.limb([[0, 0, 0], [-0.55, 0.85, 0.55], [-0.45, 1.05, 1.5], [0.25, 0.95, 2.2]], 0.25, { taper: 0.7, pose: 'grip', size: 1.15, hand: { broad: 1.25 } }); const rod = (a: V3, b: V3, w: number) => { const d = sub(b, a), L = len(d), r = w * g.z; g.S.turn(a, d, [[0, 0.001], [0, r], [L * 0.56, r], [L * 0.58, r * 0.6], [L, r * 0.6], [L, 0.001]], { ...STEEL, u0: 0.2 }, 14); for (const c of [a, b]) g.S.ball(c, g.F.n, d, r * 1.5, r * 1.5, r * 1.5, { ...BRASS, u0: 0.2 }); }; const [a, b, c] = [t.cuff(0.17, 0.07), t.cuff(0.46, 0.06), t.cuff(0.78, 0.06)], off = (m: { p: V3; r: number }, e: number): V3 => add(m.p, add(mul(g.F.n, m.r * 0.95), mul(g.F.f, e * m.r))); for (const e of [0.7, -0.7]) { rod(off(a, e), off(b, e), 0.05); rod(off(b, e), off(c, e), 0.04); } } },
};

/** A light of her own: a thin bag of skin with warm blood in it, hung from a stalk. */
function glim(t: Tools, at: V3, w: number, glow: number, top: V3 = [0, 1, 0], u = 0.15): void {
  const p = (d: number): V3 => [at[0] + top[0] * d, at[1] + top[1] * d, at[2] + top[2] * d];
  t.sac(p(0), w * 0.62, w * 0.95, w * 0.62, { is: 'wet', glow: glow * 0.75, k: 0.03, u0: u, layer: LAYER.INNER }, [1, 0, 0], top);
  t.thread([p(w * 1.35), p(w * 1.0), p(w * 0.6)], [0.03, 0.05, 0.10], { is: 'skin', sides: 8, fine: 2, u0: u, u1: u });
  for (let i = 0; i < 4; i++) { const c = Math.cos(i * 1.571 + 0.5) * w * 0.6, s = Math.sin(i * 1.571 + 0.5) * w * 0.6, side = Math.abs(top[1]) > 0.8, q = (k: number, d: number): V3 => { const m = p(d); return side ? [m[0] + c * k, m[1], m[2] + s * k] : [m[0] + c * k, m[1] + s * k, m[2]]; }; t.thread([q(0.2, w), q(0.92, w * 0.45), q(1.02, 0), q(0.5, -w * 0.85)], [0.02, 0.018, 0.014, 0.004], { is: 'tendon', sides: 5, fine: 3, u0: u, u1: u }); }
}
