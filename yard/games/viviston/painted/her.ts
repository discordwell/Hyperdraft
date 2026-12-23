// The trial body: one painted side view made round (`tool.ts`), its holds open, and in them what she carries. She is drawn once each time something new is told, and stays; what moves her is the page, that shifts the picture.
import * as THREE from 'three';
import type { Answers, Her, Part, Told, View } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { organSheet, painter } from './gouache.ts';
import { limb } from './limbs.js';
import { add } from './net.ts';
import type { V } from './net.ts';
import { art, draw, layer, skin, thePage } from './page.ts';
import { Pile } from './pile.ts';
import { TABLE } from './table.ts';
import { bent, card, hideFrom, sheet, Solid } from './tool.ts';
import type { Set1 } from './tool.ts';

const L = TABLE.long, PARTS = ['saw', 'hull', 'bridge', 'engine', 'glass', 'hammer1'] as const;
/** What came off a ship is a machine, what grew is glass. */
const MACHINES = PARTS.filter((p) => p !== 'glass');
/** From how far she is looked at: always as far, so that she looks the same large and small. */
const FAR = 60, YAW = 0.05, PITCH = 0.10;
/** Out of sight for now, or gone. */
const HIDDEN = 0.97;
const hash = (s: string): number => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Rib 0 is by the bow, and her bow is on the right. */
const ribAt = (i: number): number => TABLE.ribs.x[4 - i] ?? 0.5;
/** The place of the table where a rib is that high on her. */
const rib = (x: number, y: number): number => x + bent(TABLE.ribs.lean * L, 2 * y - 1) / L;
/** From the first hold's far edge to the last one's. */
const HOLDS = [Math.min(...TABLE.holds.map(([x, , w]) => x - w / 2)), Math.max(...TABLE.holds.map(([x, , w]) => x + w / 2))] as const, MARKS = new URLSearchParams(location.search).has('marks');
type Hold = { readonly x: number; readonly s: number; readonly w: number; readonly h: number; readonly deep: number };
type Place = { readonly p: V; /** Half as wide as it is, in her own lengths. */ readonly r: number };

export async function makeHer(host: HTMLElement, { still, quality }: { readonly still: boolean; readonly quality: 'low' | 'high' }): Promise<Her> {
  const canvas = host.appendChild(document.createElement('canvas')), [over, on] = layer(''); host.append(over);
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; canvas.dataset['her'] = 'coming';
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const [hide, cut, page] = await Promise.all([hideFrom(art('body'), L, 9), sheet(Object.fromEntries(PARTS.map((n) => [n, art(`part-${n}`)]))), thePage()]), P = painter(r, organSheet());
  P.own['hide']!.value = hide.tex; P.own['whole']!.value = hide.whole; P.own['cards']!.value = cut.cards; P.own['seams']!.value = cut.seams;
  P.own['crates']!.value = Array.from({ length: 16 }, (_, i) => boxPaint(i)).reduce<THREE.Vector3[]>((all, css) => { const c = /^#(..)(..)(..)$/.exec(css)!.slice(1).map((x) => parseInt(x, 16) / 255); all[paintNumber(css)] = new THREE.Vector3(...(c as [number, number, number])); return all; }, []);

  // Her body, once: ribs, and all her holds open.
  const bare = new Solid(hide, 0.92, []), at = (x: number, y: number): { readonly x: number; readonly s: number } => bare.at(x, y);
  const holds: Hold[] = TABLE.holds.map(([x, y, w, h]) => { const o = at(x, y), up = at(x, y + h / 2).s, low = at(x, y - h / 2).s; return { x: o.x, s: (up + low) / 2, w: w * L, h: up - low, deep: TABLE.deep * L }; });
  const sets: Set1[] = [...TABLE.ribs.x.map((x): Set1 => ({ is: 'rib', x: (x - 0.5) * L, lean: TABLE.ribs.lean * L, wide: TABLE.ribs.wide * L, high: TABLE.ribs.high * L })), ...holds.map((h): Set1 => ({ is: 'hold', ...h })), ...TABLE.ribs.x.map((x): Set1 => { const o = at(rib(x, TABLE.foot), TABLE.foot); return { is: 'swell', x: o.x, s: o.s, r: 0.034 * L, high: 0.007 * L }; })];
  const her = new Solid(hide, bare.deep, sets), flesh = new Pile(); her.put(flesh, quality === 'low' ? 420 : 720); her.fins(flesh);
  holds.forEach((h, i) => { for (const [v, f] of [[0.30, 0.12], [-0.02, 0.15], [-0.34, 0.12]] as const) { const q = (x: number, d: number): V => { const a = (h.s + (v + d) * h.h) / her.half(x); return add(her.base(x, a), her.smoothN(x, a), -h.deep * 0.72); }; flesh.bundle([q(h.x - h.w / 2 - 0.05, 0.05), q(h.x, i % 2 ? 0.09 : -0.07), q(h.x + h.w / 2 + 0.05, -0.04)], [f * h.h, f * h.h * 1.1, f * h.h], 7, 'muscle', { tone: -0.10, ao: () => 0.86 }); } });
  const first = flesh.next, scene = new THREE.Scene(), films = new THREE.Scene(), body = new THREE.Mesh(flesh.made(), P.material), load = new THREE.Mesh(new THREE.BufferGeometry(), P.material); scene.add(body, load); for (const m of [body, load]) m.frustumCulled = false;
  const ends = [hide.x0 + 4, hide.x1 - 4].map((x) => (x - (hide.x0 + hide.x1) / 2) * hide.unit) as [number, number], middle: V = [0, her.mid(0), 0], cam = new THREE.PerspectiveCamera();

  let parts: readonly Part[] = [], view: View | null = null, hang = true, w = 0, h = 0, ppu = 0, racks = 16, stale = true, soon: Promise<void> | null = null, blow = { t: -9, how: 0 };
  const wounds = [0, 0, 0, 0, 0], places = new Map<string, Place>();
  for (let i = 0; i < wounds.length; i++) { const o = at(rib(ribAt(i), TABLE.blow), TABLE.blow); places.set(`rib:${i}`, { p: her.on(o.x, o.s).p, r: 0.35 }); }

  /** Which hold a rack is in, and which place from its floor up: they fill from the stern. */
  const berth = (rack: number): { readonly x: number; readonly s: number; readonly w: number; readonly h: number; readonly hold: Hold } => { const per = Math.ceil(racks / holds.length), hold = holds[Math.min(holds.length - 1, Math.floor(rack / per))]!, high = (hold.h - 0.12) / per; return { hold, x: hold.x, s: hold.s - hold.h / 2 + 0.06 + ((rack % per) + 0.5) * high, w: hold.w - 0.14, h: high }; };
  const skinAt = (x: number, s: number, out: number): V => { const a = s / her.half(x); return add(her.base(x, a), her.smoothN(x, a), out); };
  /** All that is on her, laid down anew. */
  function lay(): void {
    for (const id of places.keys()) if (!id.startsWith('rib:')) places.delete(id);
    const box = parts.find((p) => p.id.startsWith('box:') && p.at !== undefined);
    // Which rack is which is told by where it is along her (`along` in client/racks.ts).
    if (box !== undefined) racks = Math.max(1, Math.round((0.66 * (Number(box.id.slice(4)) + 0.5)) / (0.83 - box.at!)));
    const p = new Pile(); p.next = first;
    for (const q of parts) {
      if (q.kind === 'way') continue;
      const rack = q.at === undefined ? -1 : clamp(Math.round(((0.83 - q.at) * racks) / 0.66 - 0.5), 0, racks - 1), seen = (q.hurt ?? 0) < HIDDEN;
      if (q.id.startsWith('arm:')) { const o = at(clamp(0.95 - (q.at ?? 0.5) * 0.9, 0.05, 0.93), TABLE.foot); places.set(q.id, { p: her.on(o.x, o.s).p, r: 0.35 }); continue; }
      if (q.kind === 'container' && rack >= 0) {
        const b = berth(rack), mid = skinAt(b.x, b.s, -b.hold.deep * 0.36), n = her.smoothN(b.x, b.s / her.half(b.x)), o = her.on(b.x, b.s); places.set(q.id, { p: mid, r: b.h * 0.7 });
        if (seen) p.within({ o: mid, X: o.T, Y: o.U, Z: n }, () => { p.box([0, 0, 0], [b.w, b.h * 0.86, b.hold.deep * 0.66], 'crate', { tone: paintNumber(boxPaint(Number(q.id.slice(4)), racks)) }); });
        continue;
      }
      const name = q.origin === 'taken' ? MACHINES[Math.floor(hash(q.what ?? q.id) * MACHINES.length)]! : 'glass', [cw, ch] = cut.size[name]!;
      if (rack >= 0) {
        const b = berth(rack), wide = Math.min(b.w, (b.h * 1.25 * cw) / ch) * (0.75 + 0.25 * (q.size ?? 1)), high = (wide * ch) / cw, [X, Y] = her.base(b.x, b.s / her.half(b.x)); places.set(q.id, { p: skinAt(b.x, b.s, -0.05), r: b.h * 0.7 });
        if (seen) card(p, cut, name, [0.7, 0.45, 0.45], (u, v) => { const x = X + (u - 0.5) * wide, y = Y + (0.5 - v) * high; return [x, y, her.front(x, y) - 0.04]; }, 12, 0);
        continue;
      }
      // What has no rack is not drawn on this body: it has a place on her flank, where the ring of light is when it is pointed at.
      const o = at(0.08 + 0.84 * hash(q.id), 0.86); places.set(q.id, { p: her.on(o.x, o.s).p, r: 0.21 * (q.size ?? 1) });
    }
    load.geometry.dispose(); load.geometry = p.made(); P.shadowsStale = true;
  }

  /** A wound lies along its rib. */
  const slant = (i: number): number => { const t = 2 * TABLE.blow - 1, d = 0.01, h = her.half(at(ribAt(i), TABLE.blow).x); return Math.atan((bent(TABLE.ribs.lean * L, t - d) - bent(TABLE.ribs.lean * L, t + d)) / (2 * d * h)); };
  const onPage = ([x, y, z]: V): Spot => { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * w, y: (0.5 - v.y * 0.5) * h }; };
  /** Where the page has shifted her picture just now: a slow heave, and the jolt of a blow. */
  const shift = (): Spot => { if (still) return { x: 0, y: 0 }; const t = performance.now() / 1000, age = t - blow.t, hit = age < 1 ? blow.how * 9 * Math.exp(-age * 5) * Math.cos(age * 24) : 0; return { x: hit * 0.4, y: hit + (view?.is === 'whole' ? 2.5 * Math.sin(t * 0.7) : 0) }; };
  function aim(): void {
    if (view === null) return; w = innerWidth; h = innerHeight;
    const place = view.is === 'close' ? places.get(view.part) : undefined, [x, y, z] = place?.p ?? middle; ppu = view.is === 'whole' ? view.long / L : view.most * 3 * view.near;
    cam.fov = (2 * Math.atan(h / 2 / (ppu * FAR)) * 180) / Math.PI; cam.aspect = w / h; cam.near = FAR * 0.5; cam.far = FAR * 1.6;
    cam.position.set(x + Math.sin(YAW) * Math.cos(PITCH) * FAR, y + Math.sin(PITCH) * FAR, z + Math.cos(YAW) * Math.cos(PITCH) * FAR); cam.lookAt(x, y, z);
    cam.setViewOffset(w, h, w / 2 - view.at.x, h / 2 - view.at.y, w, h); cam.updateMatrixWorld();
  }
  function paintHer(): void {
    soon = null; aim(); if (view === null) return; if (stale) { lay(); aim(); stale = false; }
    const d = quality === 'low' && w * h > 5e5 ? 1 : 2; if (canvas.width !== w * d || canvas.height !== h * d) P.size(w, h, d); /* small, her outline is as much thinner */ P.glass['dots']!.value = d * Math.min(1, ppu / 55); P.draw(scene, films, cam, new THREE.Vector3(...middle));
    const e = Math.min(2, Math.max(1, devicePixelRatio)); if (over.width !== Math.round(w * e) || over.height !== Math.round(h * e)) { over.width = Math.round(w * e); over.height = Math.round(h * e); }
    on.setTransform(1, 0, 0, 1, 0, 0); on.clearRect(0, 0, over.width, over.height);
    const arms = hang ? parts.filter((q) => q.id.startsWith('arm:') && (q.hurt ?? 0) < HIDDEN) : [], k = 0.0023 * ppu;
    if (arms.length > 0) draw(page, on, w, h, e, () => { for (const q of arms) { const o = under(onPage(places.get(q.id)!.p).x); if (o === null) continue; const side = hash(q.id) - 0.5; limb(page, { root: [o.x, o.y - k * 20], wrist: [o.x + side * k * 120, o.y + k * 330], k, foot: skin.at(o.x, o.y), bend: side > 0 ? 1 : -1, hand: 'hand-hang', aim: Math.PI / 2 + side * 0.5, light: 1, ...(q.lit ? { tint: [1.14, 1.12, 1.06] as const } : {}) }); } });
    on.setTransform(e, 0, 0, e, 0, 0); wounds.forEach((o, i) => { if (o > 0.01) gash(on, onPage(places.get(`rib:${i}`)!.p), ppu, o, i, slant(i)); });
    // What is pointed at has a ring of light round it.
    for (const q of parts) { const s = q.lit ? places.get(q.id) : undefined; if (s === undefined) continue; const c = onPage(s.p); for (const [wide, how] of [[7, 0.22], [2.5, 0.95]] as const) { on.lineWidth = wide; on.strokeStyle = `rgba(255,214,140,${how * (q.lit ?? 0)})`; on.beginPath(); on.arc(c.x, c.y, s.r * ppu * 1.25, 0, 7); on.stroke(); } }
    if (MARKS) marks();
    canvas.dataset['her'] = 'here';
  }
  /** The table drawn over her, to set its numbers by: holds, ribs with their numbers, where a blow lands (ring) and where an arm comes out (dot). */
  function marks(): void {
    const line = (css: string, all: readonly (readonly [number, number])[]): void => { on.strokeStyle = css; on.lineWidth = 2; on.beginPath(); for (const [x, y] of all) { const o = at(x, y), c = onPage(her.on(o.x, o.s).p); on.lineTo(c.x, c.y); } on.stroke(); }, spot = (x: number, y: number): Spot => { const o = at(x, y); return onPage(her.on(o.x, o.s).p); };
    for (const [x, y, wide, tall] of TABLE.holds) { const [a, b, c, d] = [x - wide / 2, x + wide / 2, y - tall / 2, y + tall / 2]; line('#4df', [[a, c], [b, c], [b, d], [a, d], [a, c]]); }
    for (let i = 0; i < 5; i++) { const x = ribAt(i), blow = spot(rib(x, TABLE.blow), TABLE.blow), foot = spot(rib(x, TABLE.foot), TABLE.foot), name = spot(rib(x, 0.97), 0.97); line('#fe4', Array.from({ length: 21 }, (_, j) => [rib(x, j / 20), j / 20] as const)); on.beginPath(); on.arc(blow.x, blow.y, 9, 0, 7); on.stroke(); on.fillStyle = '#fe4'; on.beginPath(); on.arc(foot.x, foot.y, 5, 0, 7); on.fill(); on.font = '16px sans-serif'; on.fillText(String(i), name.x - 4, name.y - 12); }
  }
  /** Told twice in one breath, she is drawn once. */
  const anew = (): Promise<void> => (soon ??= Promise.resolve().then(paintHer));

  const seen = (): boolean => view !== null && ppu > 0 && canvas.dataset['her'] === 'here';
  const under: Answers['under'] = (x) => {
    if (view === null || ppu === 0) return null; const o = shift(), a = onPage([ends[0], middle[1], 0]).x, b = onPage([ends[1], middle[1], 0]).x, t = (x - o.x - a) / (b - a); if (t < 0.01 || t > 0.99) return null;
    // Over a hold the foot of an arm would hang in the air: it goes to the nearest rib, and two at one rib stand side by side.
    const X = 0.03 + t * 0.94, near = TABLE.ribs.x.map((x) => rib(x, TABLE.foot)).reduce((p, q) => (Math.abs(q - X) < Math.abs(p - X) ? q : p)), [low, high] = HOLDS, to = X < low - 0.01 || X > high + 0.01 ? X : near + clamp((X - near) * 0.35, -0.022, 0.022);
    const q = at(to, TABLE.foot), p = her.on(q.x, q.s).p, c = onPage(p), e = onPage([p[0], p[1] - 0.2, p[2]]), l = Math.hypot(e.x - c.x, e.y - c.y) || 1; return { x: c.x + o.x, y: c.y + o.y, nx: (e.x - c.x) / l, ny: (e.y - c.y) / l, tone: 0 };
  };
  const place: Answers['place'] = (id) => { const s = seen() ? places.get(id) : undefined; if (s === undefined) return null; const c = onPage(s.p), o = shift(); return { x: c.x + o.x, y: c.y + o.y, r: s.r * ppu }; };
  skin.at = (x, y) => { const o = shift(), a = onPage([ends[0], middle[1], 0]), b = onPage([ends[1], middle[1], 0]), X = ends[0] + ((x - o.x - a.x) / (b.x - a.x || 1)) * (ends[1] - ends[0]), up = (a.y - (y - o.y)) / ppu + middle[1] - her.mid(X), half = her.half(X), [r, g, l] = her.colour(X, Math.asin(clamp(up / half, -0.94, 0.94)) * half); return [r, g, l]; };
  if (!still) { let was = ''; const move = (): void => { requestAnimationFrame(move); if (host.style.visibility === 'hidden') return; const { x, y } = shift(), now = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (now !== was) canvas.style.transform = over.style.transform = was = now; }; move(); }
  return {
    under, place, coming: () => canvas.dataset['her'] === 'coming', canvas: () => canvas,
    pick(x, y) { if (!seen()) return null; let best: string | null = null, near = 1; for (const [id, s] of places) { if (id.startsWith('rib:')) continue; const c = onPage(s.p), far = Math.hypot(c.x - x, c.y - y) / Math.max(12, s.r * ppu * 1.1); if (far < near) { near = far; best = id; } } return best; },
    paint: (box) => (box.startsWith('box:') ? boxPaint(Number(box.slice(4)), racks) : null),
    async tell(what: Told) {
      if (what.view !== undefined) view = what.view;
      if (what.parts !== undefined) { parts = what.parts; stale = true; }
      for (const [rib, open] of Object.entries(what.wounds ?? {})) wounds[Number(rib)] = open;
      if (what.hang !== undefined) hang = what.hang;
      if (what.struck !== undefined) { blow = { t: performance.now() / 1000, how: what.struck.how }; if (Object.keys(what).length === 1) return; }
      await anew();
    },
  };
}

/** An open wound, as a painter cuts it: a torn mouth along the rib, raw at its lips and dark within. */
function gash(g: CanvasRenderingContext2D, at: Spot, ppu: number, open: number, seed: number, turn: number): void {
  const high = ppu * (0.24 + 0.26 * open), wide = ppu * (0.05 + 0.13 * open), n = 11, r = (i: number): number => hash(`${seed}.${i}`) - 0.5;
  const mouth = (more: number, dx = 0, dy = 0): void => { g.beginPath(); for (const side of [1, -1]) for (let i = 0; i <= n; i++) { const t = side > 0 ? i / n : 1 - i / n, bulge = Math.sin(Math.PI * t) ** 0.7, y = (t - 0.5) * 2 * (high + more), x = side * (wide * bulge * (1 + 0.5 * r(i + (side > 0 ? 0 : 40))) + more * bulge); g.lineTo(x + dx, y + dy); } g.closePath(); };
  g.save(); g.translate(at.x, at.y); g.rotate(turn); g.lineJoin = 'round';
  for (const [more, css, dx, dy] of [[ppu * 0.055, '#7a3440', 1, 2], [ppu * 0.045, '#cf7c79', 0, 0], [ppu * 0.022, '#a8434b', 0, 0], [0, '#5a1019', 0, 0]] as const) { mouth(more, dx, dy); g.fillStyle = css; g.fill(); }
  g.save(); mouth(0); g.clip(); g.strokeStyle = '#8f2630'; g.lineWidth = Math.max(1, ppu * 0.018); for (let i = 0; i < 6; i++) { const y = (r(i + 80) * 1.7) * high; g.beginPath(); g.moveTo(-wide * 1.4, y); g.quadraticCurveTo(0, y + wide * (0.4 + r(i)), wide * 1.4, y - wide * 0.3); g.stroke(); } g.restore(); g.restore();
}
