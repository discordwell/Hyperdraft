// Her arms, as cranes with human hands: one painted arm drawn along a line that bends at the elbow, and a painted hand at the end of it. At rest they lie folded along her back.
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import { clamp, picture } from './art.ts';

/** The arm as it is painted, drawn out straight from her back to the wrist: its size, the middle of it, where the elbow is, half its wrist. */
const ARM = { w: 780, h: 280, mid: 152, elbow: 492, wrist: 82 };
/** The hands, their forearm coming from the left: the middle and half the width of the wrist, the middle of the palm, half the palm, and how far the finger tips are from it. */
const HANDS = { 'hand-grip': { wrist: [140, 350], half: 86, palm: [262, 318], wide: 118, far: 330 }, 'hand-open': { wrist: [78, 256], half: 54, palm: [270, 260], wide: 92, far: 330 }, 'hand-flat': { wrist: [142, 164], half: 56, palm: [240, 170], wide: 84, far: 330 } } as const;
type Hand = keyof typeof HANDS;
type Pose = { /** null: another lays its hand over the end of it. */ readonly hand: Hand | null; readonly flip: number; readonly root: Spot; readonly elbow: Spot; readonly wrist: Spot; readonly aim: number; readonly s: number; readonly arm: number; readonly long: number; readonly side: number; readonly palm: Spot; readonly lit: number; readonly pale: number };
/** How far a wrist bends, in radians. */
const BENDS = 1.1;
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  const arm = await picture('arm'), hands: Readonly<Record<Hand, HTMLImageElement>> = { 'hand-grip': await picture('hand-grip'), 'hand-open': await picture('hand-open'), 'hand-flat': await picture('hand-flat') };
  const back = behind.getContext('2d')!, fore = front.getContext('2d')!, was = new Map<string, { side: number; aim: number; t: number }>(); let w = 0, h = 0, d = 1, drawn = '', held = false;

  /** An arm whose hand is another's: from her back to that wrist, its elbow on the side from which the hand goes on as straight as it can. */
  function bare(r: Reach, way: number, now: number, calm: boolean): Pose {
    const deep = (34 / 42) * r.size * 0.6, root = { x: r.root.x - (r.out?.x ?? 0) * deep, y: r.root.y - (r.out?.y ?? -1) * deep }, wrist = r.palm, thin = r.size / 1.7 / ARM.wrist, gap = away(root, wrist), k = Math.max(thin, gap / (ARM.w * 2.2)), /* from behind her it comes up straight, over her it goes in a bow */ long = r.out === undefined ? gap * 1.004 : Math.max(ARM.w * thin * 0.5, gap * 1.24), aim = way - Math.PI / 2;
    const bent = (side: number): Spot => { const l1 = long * (ARM.elbow / ARM.w), l2 = long - l1, a = clamp((gap * gap + l1 * l1 - l2 * l2) / (2 * Math.max(1, gap)), -l1, l1), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side, ux = (wrist.x - root.x) / Math.max(1, gap), uy = (wrist.y - root.y) / Math.max(1, gap); return { x: root.x + ux * a - uy * b, y: root.y + uy * a + ux * b }; };
    const off = (side: number): number => { const e = bent(side), fore = Math.atan2(wrist.y - e.y, wrist.x - e.x); return Math.abs(Math.atan2(Math.sin(aim - fore), Math.cos(aim - fore))); }, old = was.get(r.id), want = r.out !== undefined ? (bent(1).y < bent(-1).y ? 1 : -1) : Math.abs(off(1) - off(-1)) < 0.2 && old !== undefined ? Math.sign(old.side) || 1 : off(1) < off(-1) ? 1 : -1, side = old === undefined || calm ? want : old.side + clamp(want - old.side, -(now - old.t) * 7, (now - old.t) * 7);
    was.set(r.id, { side, aim, t: now });
    return { hand: null, flip: 1, root, elbow: bent(side), wrist, aim, s: thin, arm: k, long, side, palm: wrist, lit: r.lit, pale: r.tired };
  }
  function posed(r: Reach, now: number, calm: boolean): Pose {
    if (r.wrist !== undefined) return bare(r, r.wrist, now, calm);
    const on = r.on, holds = on !== null && on.is !== 'wound', hand: Hand = holds ? 'hand-grip' : on === null && r.lit > 0.5 ? 'hand-open' : 'hand-flat', H = HANDS[hand], shy = r.tremble * (calm ? 0 : 1) * 2.2, s = (r.size * (holds ? 1.12 : 1)) / H.wide;
    const palm = { x: r.palm.x + shy * Math.sin(now * 41), y: r.palm.y + shy * Math.sin(now * 53 + 1) }, dx = palm.x - r.root.x, dy = palm.y - r.root.y, dir = dx < 0 ? -1 : 1;
    // On her back it lies along it, on a wound it lies aslant, and what it holds it takes in the middle.
    const rests = on === null && Math.abs(dy) < 1.2 * r.size, want = rests ? (dir > 0 ? 0.10 : Math.PI - 0.10) : on === null ? (dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * 0.6;
    const old = was.get(r.id), step = old === undefined || calm ? 1 : clamp((now - old.t) * 9), turn = old === undefined ? 0 : Math.atan2(Math.sin(want - old.aim), Math.cos(want - old.aim)), aim = old === undefined ? want : old.aim + turn * step;
    const flip = Math.cos(aim) < 0 ? 1 : -1, deep = (34 / 42) * r.size, root = { x: r.root.x - (r.out?.x ?? 0) * deep, y: r.root.y - (r.out?.y ?? -1) * deep }, thin = (s * H.half) / ARM.wrist;
    /** Everything between her back and the palm, for a hand that points this way. */
    const solved = (way: number, last: number): { side: number; wrist: Spot; elbow: Spot; k: number; long: number } => {
      const c = Math.cos(way), z = Math.sin(way), ax = (H.wrist[0] - H.palm[0]) * s, ay = (H.wrist[1] - H.palm[1]) * s * flip, wrist = { x: palm.x + c * ax - z * ay, y: palm.y + z * ax + c * ay }, gap = away(root, wrist), k = Math.max(thin, gap / (ARM.w * 1.5)), long = Math.max(ARM.w * thin * 0.92, gap * 1.10);
      // The elbow is up, over the line from her back to the wrist; reaching far it is nearly straight.
      const up = wrist.x >= root.x ? -1 : 1, side = old === undefined || calm ? up : last + clamp(up - last, -(now - old.t) * 7, (now - old.t) * 7), l1 = long * (ARM.elbow / ARM.w), l2 = long - l1, a = clamp((gap * gap + l1 * l1 - l2 * l2) / (2 * Math.max(1, gap)), -l1, l1), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side, ux = (wrist.x - root.x) / Math.max(1, gap), uy = (wrist.y - root.y) / Math.max(1, gap);
      return { side, wrist, elbow: { x: root.x + ux * a - uy * b, y: root.y + uy * a + ux * b }, k, long };
    };
    // A wrist bends only so far: beyond that the hand turns with its arm.
    const most = rests ? 1.3 : BENDS; let turned = aim, it = solved(aim, old?.side ?? 0); for (let n = 0; n < 4; n++) { const fore = Math.atan2(it.wrist.y - it.elbow.y, it.wrist.x - it.elbow.x), off = Math.atan2(Math.sin(turned - fore), Math.cos(turned - fore)); if (Math.abs(off) <= most) break; turned = fore + Math.sign(off) * most * 0.98; it = solved(turned, old?.side ?? 0); }
    const { side, wrist, elbow, k, long } = it;
    was.set(r.id, { side, aim, t: now });
    return { hand, flip, root, elbow, wrist, aim: turned, s, arm: k, long, side, palm, lit: r.lit, pale: r.tired };
  }

  /** The line of the arm, round at the elbow, and which dot of the painted arm lies there. */
  function line(p: Pose): { x: number; y: number; u: number }[] {
    const { root: a, elbow: e, wrist: b } = p, r = p.arm * ARM.wrist * 1.05, l1 = Math.max(1, away(a, e)), l2 = Math.max(1, away(e, b)), c1 = Math.min(r, l1 * 0.8), c2 = Math.min(r, l2 * 0.8), from = { x: e.x + ((a.x - e.x) * c1) / l1, y: e.y + ((a.y - e.y) * c1) / l1 }, to = { x: e.x + ((b.x - e.x) * c2) / l2, y: e.y + ((b.y - e.y) * c2) / l2 }, all: { x: number; y: number; u: number }[] = [];
    const u1 = ARM.elbow - 70, u2 = ARM.elbow + 70, straight = (p1: Spot, p2: Spot, ua: number, ub: number, n: number, last: boolean): void => { for (let i = 0; i < n + (last ? 1 : 0); i++) { const t = i / n; all.push({ x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t, u: ua + (ub - ua) * t }); } };
    /* close together where it grows out of her: there it goes over into her skin */ for (let i = 0; i < 40; i++) { const t = (i / 40) ** 1.3; all.push({ x: a.x + (from.x - a.x) * t, y: a.y + (from.y - a.y) * t, u: u1 * t }); } const m = 24; for (let i = 0; i < m; i++) { const t = i / m, q = 1 - t; all.push({ x: q * q * from.x + 2 * q * t * e.x + t * t * to.x, y: q * q * from.y + 2 * q * t * e.y + t * t * to.y, u: u1 + (u2 - u1) * t }); } straight(to, b, u2, ARM.w, 20, true);
    return all;
  }
  /** Where it grows out of her it goes over into her skin: this piece of it is drawn apart, and fades towards her back. */
  const foot = document.createElement('canvas'), f = foot.getContext('2d')!, FOOT = 0.20;
  function slices(g: CanvasRenderingContext2D, p: Pose, all: readonly { x: number; y: number; u: number }[], from: number, to: number, ox: number, oy: number): void {
    const way = p.side < 0 ? 1 : -1;
    for (let i = 0; i + 1 < all.length; i++) {
      const a = all[i]!, b = all[i + 1]!, t = a.u / ARM.w; if (t < from || t >= to) continue; const x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y); if (l < 0.01) continue; const c = x / l, z = y / l, o = all[Math.min(all.length - 1, i + 2)]!, bend = Math.abs(Math.atan2(c * (o.y - b.y) - z * (o.x - b.x), c * (o.x - b.x) + z * (o.y - b.y)));
      const broad = p.arm * (1 + 0.45 * Math.max(0, 1 - t / 0.18) ** 2 - 0.16 * clamp((t - 0.74) / 0.26)), more = 0.8 + bend * p.arm * ARM.wrist * 1.1;
      g.setTransform(d * c, d * z, -d * z * way, d * c * way, d * (a.x - ox), d * (a.y - oy)); g.drawImage(arm, a.u, 0, Math.max(1, b.u - a.u), ARM.h, -more / 2, -ARM.mid * broad, l + more, ARM.h * broad);
    }
  }
  function limb(g: CanvasRenderingContext2D, p: Pose): void {
    const all = line(p), end = all.find((q) => q.u >= FOOT * ARM.w) ?? all[0]!, a = all[0]!, r = Math.hypot(end.x - a.x, end.y - a.y) + ARM.h * p.arm; g.filter = p.lit > 0.02 || p.pale > 0.02 ? `brightness(${(1 + 0.12 * p.lit).toFixed(2)}) saturate(${(1 - 0.5 * p.pale).toFixed(2)})` : 'none';
    const n = Math.ceil(2 * r * d); if (foot.width < n) foot.width = foot.height = n; f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, n, n); slices(f, p, all, 0, FOOT, a.x - r, a.y - r);
    f.setTransform(d, 0, 0, d, 0, 0); f.globalCompositeOperation = 'destination-in'; const fade = f.createLinearGradient(r, r, r + (end.x - a.x) * 0.92, r + (end.y - a.y) * 0.92); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.35, 'rgba(0,0,0,.35)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); f.fillStyle = fade; f.fillRect(0, 0, 2 * r, 2 * r);
    g.globalAlpha = 1; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(foot, 0, 0, n, n, a.x - r, a.y - r, n / d, n / d); slices(g, p, all, FOOT, 2, 0, 0);
    if (p.hand === null) { g.filter = 'none'; return; }
    const c = Math.cos(p.aim) * p.s * d, z = Math.sin(p.aim) * p.s * d, H = HANDS[p.hand]; g.globalAlpha = 1; g.setTransform(c, z, -z * p.flip, c * p.flip, d * p.palm.x, d * p.palm.y); g.drawImage(hands[p.hand], -H.palm[0], -H.palm[1]); g.filter = 'none';
  }
  const clear = (g: CanvasRenderingContext2D): void => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.imageSmoothingQuality = 'high'; };
  return {
    draw(arms, now, calm) {
      if (w === 0) return; for (const id of was.keys()) if (!arms.some((r) => r.id === id)) was.delete(id);
      const all = arms.map((r) => ({ r, p: posed(r, now, calm) })), key = JSON.stringify(all.map(({ r, p }) => [p.hand, r.on?.hull, ...[p.root, p.elbow, p.wrist, p.palm].flatMap((q) => [Math.round(q.x * 2), Math.round(q.y * 2)]), Math.round(p.s * 400), Math.round(p.aim * 200), Math.round(p.lit * 20), Math.round(p.pale * 20)])); if (key === drawn) return; drawn = key;
      const under = all.filter(({ r }) => r.on?.hull === 'under'); if (held || under.length > 0) { clear(back); held = under.length > 0; for (const { p } of under) limb(back, p); }
      clear(fore); for (const { r, p } of all) if (r.on?.hull !== 'under') limb(fore, p);
    },
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was.clear(); },
  };
}
