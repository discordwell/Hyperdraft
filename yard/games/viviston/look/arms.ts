// Her arms, as cranes with human hands: one painted arm drawn along a line that bends at the elbow, and a painted hand at the end of it. At rest they lie folded along her back.
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import { skin } from '../painted/page.ts';
import { clamp, picture } from './art.ts';

/** The arm as it is painted, drawn out straight from her back to the wrist: its size, the middle of it, where the elbow is, half its wrist. */
const ARM = { w: 780, h: 280, mid: 152, elbow: 492, wrist: 82 };
/** The hands, their forearm coming from the left: the middle and half the width of the wrist, the middle of the palm, half the palm, and how far the finger tips are from it. */
const HANDS = { 'hand-grip': { wrist: [153, 192], half: 72, palm: [300, 230], wide: 126, far: 330 }, /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [200, 110], half: 51, palm: [351, 139], wide: 126, far: 330 }, 'hand-open': { wrist: [78, 256], half: 54, palm: [270, 260], wide: 92, far: 330 }, 'hand-flat': { wrist: [142, 164], half: 56, palm: [240, 170], wide: 84, far: 330 } } as const;
/** Where the upper edge of a thing lies in `hand-hold`. */
const WEB = [427, 236] as const;
type Hand = keyof typeof HANDS;
type Pose = { readonly hand: Hand; readonly flip: number; readonly root: Spot; readonly elbow: Spot; readonly wrist: Spot; readonly aim: number; readonly s: number; readonly arm: number; readonly thin: number; readonly long: number; readonly side: number; readonly palm: Spot; readonly lit: number; readonly pale: number };
/** How far a wrist bends, in radians: a hand that holds, and a free one. And how far behind the wrist the arm begins to turn into the line of the hand, in halves of a wrist. */
const BENDS = { holds: 0.8, free: 1.1, rests: 1.3 }, ROUND = 1.5;
/** The least way from her back to the palm of a hand that holds, in halves of a wrist. */
const LEAST = 10;
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  const arm = await picture('arm'), hands: Readonly<Record<Hand, HTMLImageElement>> = { 'hand-grip': await picture('hand-grip'), 'hand-hold': await picture('hand-hold'), 'hand-open': await picture('hand-open'), 'hand-flat': await picture('hand-flat') };
  const thumbs: { readonly [H in Hand]?: HTMLImageElement } = { 'hand-grip': await picture('thumb'), 'hand-hold': await picture('hold-thumb') }, back = behind.getContext('2d')!, fore = front.getContext('2d')!, was = new Map<string, { side: number; aim: number; t: number; slid: number }>(), webs = new Map<string, Spot & { readonly turn: number }>(); let w = 0, h = 0, d = 1, drawn = '', held = false;

  function posed(r: Reach, now: number, calm: boolean): Pose {
    const on = r.on, holds = on !== null && on.is !== 'wound', hangs = on?.hull === 'box', hand: Hand = hangs ? 'hand-hold' : holds ? 'hand-grip' : on === null && r.lit > 0.5 ? 'hand-open' : 'hand-flat', H = HANDS[hand], shy = r.tremble * (calm ? 0 : 1) * 2.2, s = (r.size * (holds ? 1.12 : 1)) / H.wide;
    const palm = { x: r.palm.x + shy * Math.sin(now * 41), y: r.palm.y + shy * Math.sin(now * 53 + 1) }, dx = palm.x - r.root.x, dy = palm.y - r.root.y, dir = dx < 0 ? -1 : 1;
    // On her back it lies along it, on a wound it lies aslant, and what it holds it takes in the middle.
    const rests = on === null && Math.abs(dy) < 1.2 * r.size, want = hangs ? (dir > 0 ? 0 : Math.PI) : rests ? (dir > 0 ? 0.10 : Math.PI - 0.10) : on === null ? (dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * 0.6;
    const old = was.get(r.id), step = old === undefined || calm ? 1 : clamp((now - old.t) * 9), turn = old === undefined ? 0 : Math.atan2(Math.sin(want - old.aim), Math.cos(want - old.aim)), aim = old === undefined ? want : old.aim + turn * step;
    const flip = (Math.cos(aim) < 0) === hangs ? -1 : 1, deep = (34 / 42) * r.size, thin = (s * H.half) / ARM.wrist, from = { x: r.root.x - (r.out?.x ?? 0) * deep, y: r.root.y - (r.out?.y ?? -1) * deep };
    // Where a ship is held close over her back there is no room for an arm: it grows out of her further along, and slides there while the hand reaches.
    const least = holds ? LEAST * H.half * s : 0, wide = from.x - palm.x, high = from.y - palm.y, off = Math.hypot(wide, high) >= least ? 0 : (wide < 0 ? -1 : 1) * Math.sqrt(least * least - high * high) - wide, slid = old === undefined || calm ? off : old.slid + clamp(off - old.slid, -(now - old.t) * 700, (now - old.t) * 700), root = { x: from.x + slid, y: from.y };
    /** Everything between her back and the palm, for a hand that points this way. */
    const solved = (way: number, last: number): { side: number; wrist: Spot; elbow: Spot; k: number; long: number } => {
      const c = Math.cos(way), z = Math.sin(way), ax = (H.wrist[0] - H.palm[0]) * s - ROUND * H.half * s, ay = (H.wrist[1] - H.palm[1]) * s * flip, wrist = { x: palm.x + c * ax - z * ay, y: palm.y + z * ax + c * ay }, gap = away(root, wrist), k = Math.max(thin, gap / (ARM.w * 1.5)), long = Math.max(ARM.w * thin * (holds ? 0.5 : 0.92), gap * (holds ? 1.045 : 1.10));
      // The elbow is up, over the line from her back to the wrist; reaching far it is nearly straight.
      const up = wrist.x >= root.x ? -1 : 1, side = old === undefined || calm ? up : last + clamp(up - last, -(now - old.t) * 7, (now - old.t) * 7), l1 = long * (ARM.elbow / ARM.w), l2 = long - l1, a = clamp((gap * gap + l1 * l1 - l2 * l2) / (2 * Math.max(1, gap)), -l1, l1), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side, ux = (wrist.x - root.x) / Math.max(1, gap), uy = (wrist.y - root.y) / Math.max(1, gap);
      return { side, wrist, elbow: { x: root.x + ux * a - uy * b, y: root.y + uy * a + ux * b }, k, long };
    };
    // A wrist bends only so far: beyond that the hand turns with its arm.
    const most = rests || hangs ? BENDS.rests : holds ? BENDS.holds : BENDS.free; let turned = aim, it = solved(aim, old?.side ?? 0); for (let n = 0; n < 24; n++) { const fore = Math.atan2(it.wrist.y - it.elbow.y, it.wrist.x - it.elbow.x), off = Math.atan2(Math.sin(turned - fore), Math.cos(turned - fore)); if (Math.abs(off) <= most) break; turned -= (off - Math.sign(off) * most * 0.96) * 0.5; it = solved(turned, old?.side ?? 0); }
    const { side, wrist, elbow, k, long } = it;
    was.set(r.id, { side, aim, t: now, slid });
    return { hand, flip, root, elbow, wrist, aim: turned, s, arm: k, thin, long, side, palm, lit: r.lit, pale: r.tired };
  }

  /** The line of the arm, round at the elbow, and which dot of the painted arm lies there. */
  function line(p: Pose): { x: number; y: number; u: number }[] {
    const { root: a, elbow: e, wrist: b } = p, r = p.arm * ARM.wrist * 1.05, l1 = Math.max(1, away(a, e)), l2 = Math.max(1, away(e, b)), c1 = Math.min(r, l1 * 0.8), c2 = Math.min(r, l2 * 0.8), from = { x: e.x + ((a.x - e.x) * c1) / l1, y: e.y + ((a.y - e.y) * c1) / l1 }, to = { x: e.x + ((b.x - e.x) * c2) / l2, y: e.y + ((b.y - e.y) * c2) / l2 }, all: { x: number; y: number; u: number }[] = [];
    const u1 = ARM.elbow - 70, u2 = ARM.elbow + 70, straight = (p1: Spot, p2: Spot, ua: number, ub: number, n: number, last: boolean): void => { for (let i = 0; i < n + (last ? 1 : 0); i++) { const t = i / n; all.push({ x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t, u: ua + (ub - ua) * t }); } };
    /* close together where it grows out of her: there it goes over into her skin */ for (let i = 0; i < 40; i++) { const t = (i / 40) ** 1.3; all.push({ x: a.x + (from.x - a.x) * t, y: a.y + (from.y - a.y) * t, u: u1 * t }); } const m = 24; for (let i = 0; i < m; i++) { const t = i / m, q = 1 - t; all.push({ x: q * q * from.x + 2 * q * t * e.x + t * t * to.x, y: q * q * from.y + 2 * q * t * e.y + t * t * to.y, u: u1 + (u2 - u1) * t }); } const h = ROUND * HANDS[p.hand].half * p.s, c3 = Math.min(h, l2 * 0.45), into = { x: b.x + ((e.x - b.x) * c3) / l2, y: b.y + ((e.y - b.y) * c3) / l2 }, last = { x: b.x + Math.cos(p.aim) * h * 1.25, y: b.y + Math.sin(p.aim) * h * 1.25 }, u3 = Math.max(u2 + 40, ARM.w - (c3 + h) / p.arm);
    straight(to, into, u2, u3, 20, false); for (let i = 0; i <= m; i++) { const t = i / m, q = 1 - t; all.push({ x: q * q * into.x + 2 * q * t * b.x + t * t * last.x, y: q * q * into.y + 2 * q * t * b.y + t * t * last.y, u: u3 + (ARM.w - u3) * t }); }
    return all;
  }
  /** Where it grows out of her it goes over into her skin: this piece of it is drawn apart, and fades towards her back. */
  const foot = document.createElement('canvas'), f = foot.getContext('2d')!, FOOT = 0.20;
  function slices(g: CanvasRenderingContext2D, p: Pose, all: readonly { x: number; y: number; u: number }[], from: number, to: number, ox: number, oy: number): void {
    const way = p.side < 0 ? 1 : -1, flat = clamp(1 - Math.abs(p.elbow.y - p.root.y) / Math.max(1, away(p.root, p.elbow)) / 0.6);
    for (let i = 0; i + 1 < all.length; i++) {
      const a = all[i]!, b = all[i + 1]!, t = a.u / ARM.w; if (t < from || t >= to) continue; const x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y); if (l < 0.01) continue; const c = x / l, z = y / l, o = all[i + 2], /* the last slice bends to nothing */ bend = o === undefined ? 0 : Math.abs(Math.atan2(c * (o.y - b.y) - z * (o.x - b.x), c * (o.x - b.x) + z * (o.y - b.y)));
      /* It is broad where it leaves her; one that leaves her flat grows out of a point under her skin. */ const near = Math.max(0, 1 - t / 0.24), /* and it is as thin as the wrist it ends in, however far it reaches */ ends = clamp((t - 0.5) / 0.42), broad = (p.arm + (p.thin - p.arm) * ends * ends * (3 - 2 * ends)) * (1 + 0.45 * (1 - flat) * Math.max(0, 1 - t / 0.18) ** 2 - 0.92 * flat * near * near - 0.16 * clamp((t - 0.74) / 0.26)), more = 0.8 + bend * p.arm * ARM.wrist * 1.1;
      g.setTransform(d * c, d * z, -d * z * way, d * c * way, d * (a.x - ox), d * (a.y - oy)); g.drawImage(arm, a.u, 0, Math.max(1, b.u - a.u), ARM.h, -more / 2, -ARM.mid * broad, l + more, ARM.h * broad);
    }
  }
  function limb(g: CanvasRenderingContext2D, p: Pose): void {
    const all = line(p), end = all.find((q) => q.u >= FOOT * ARM.w) ?? all[0]!, a = all[0]!, r = Math.hypot(end.x - a.x, end.y - a.y) + ARM.h * p.arm; g.filter = p.lit > 0.02 || p.pale > 0.02 ? `brightness(${(1 + 0.12 * p.lit).toFixed(2)}) saturate(${(1 - 0.5 * p.pale).toFixed(2)})` : 'none';
    const n = Math.ceil(2 * r * d); if (foot.width < n) foot.width = foot.height = n; f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, n, n); slices(f, p, all, 0, FOOT, a.x - r, a.y - r);
    f.setTransform(d, 0, 0, d, 0, 0);
    // It takes her colour there, outline and all.
    f.globalCompositeOperation = 'source-atop'; const [red, green, blue] = skin.at(a.x, a.y).map((v) => Math.round(v * 255)), hers = f.createLinearGradient(r, r, r + (end.x - a.x), r + (end.y - a.y)); for (const [at, al] of [[0, 1], [0.45, 0.95], [0.75, 0.45], [1, 0]] as const) hers.addColorStop(at, `rgba(${red},${green},${blue},${al})`); f.fillStyle = hers; f.fillRect(0, 0, 2 * r, 2 * r);
    f.globalCompositeOperation = 'destination-in'; const long = Math.hypot(end.x - a.x, end.y - a.y) || 1, soon = Math.min(long * 0.95, 0.55 * ARM.h * p.arm), fade = f.createLinearGradient(r, r, r + ((end.x - a.x) * soon) / long, r + ((end.y - a.y) * soon) / long); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); f.fillStyle = fade; f.fillRect(0, 0, 2 * r, 2 * r);
    g.globalAlpha = 1; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(foot, 0, 0, n, n, a.x - r, a.y - r, n / d, n / d); slices(g, p, all, FOOT, 2, 0, 0);
    lay(g, p, hands[p.hand]); g.filter = 'none';
  }
  const lay = (g: CanvasRenderingContext2D, p: Pose, what: HTMLImageElement): void => { const c = Math.cos(p.aim) * p.s * d, z = Math.sin(p.aim) * p.s * d, H = HANDS[p.hand]; g.globalAlpha = 1; g.setTransform(c, z, -z * p.flip, c * p.flip, d * p.palm.x, d * p.palm.y); g.drawImage(what, -H.palm[0], -H.palm[1]); };
  const thumb = (p: Pose): void => { const im = thumbs[p.hand]; if (im !== undefined) lay(back, p, im); };
  const clear = (g: CanvasRenderingContext2D): void => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.imageSmoothingQuality = 'high'; };
  return {
    draw(arms, now, calm) {
      if (w === 0) return; for (const id of was.keys()) if (!arms.some((r) => r.id === id)) was.delete(id);
      const all = arms.map((r) => ({ r, p: posed(r, now, calm) })), key = JSON.stringify(all.map(({ r, p }) => [p.hand, r.on === null, r.on?.hull, ...[p.root, p.elbow, p.wrist, p.palm].flatMap((q) => [Math.round(q.x * 2), Math.round(q.y * 2)]), Math.round(p.s * 400), Math.round(p.aim * 200), Math.round(p.lit * 20), Math.round(p.pale * 20)])); if (key === drawn) return; drawn = key;
      webs.clear(); for (const { r, p } of all) if (p.hand === 'hand-hold') { const c = Math.cos(p.aim) * p.s, z = Math.sin(p.aim) * p.s, H = HANDS['hand-hold'], x = WEB[0] - H.palm[0], y = (WEB[1] - H.palm[1]) * p.flip; webs.set(r.id, { x: p.palm.x + c * x - z * y, y: p.palm.y + z * x + c * y, turn: Math.abs(p.aim) > Math.PI / 2 ? p.aim - Math.sign(p.aim) * Math.PI : p.aim }); }
      /* A free hand on her back lies behind all that is held before her. */ const beneath = (r: Reach): boolean => r.on === null ? r.lit < 0.4 : r.on.hull === 'under', under = all.filter(({ r }) => beneath(r)), holds = all.filter(({ r, p }) => !beneath(r) && thumbs[p.hand] !== undefined);
      if (held || under.length + holds.length > 0) { clear(back); held = under.length + holds.length > 0; for (const { p } of under) { limb(back, p); thumb(p); } /* what is held goes between the thumb and the fingers */ for (const { p } of holds) thumb(p); }
      clear(fore); for (const { r, p } of all) if (!beneath(r)) limb(fore, p);
    },
    web: (id) => webs.get(id) ?? null,
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was.clear(); },
  };
}
