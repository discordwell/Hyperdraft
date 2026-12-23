// Her, as she is painted: one picture whose openings are cut through, and behind them what she carries. She is drawn anew when something new is told, and stays; what moves her is the page, that shifts the picture.
import type { Answers, Her, Part, Told, View } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { skin } from '../painted/page.ts';
import { clamp, hash, layer, picture, herBack } from './art.ts';
import { FLANK as F, SITS } from './flank.ts';

/** Out of sight for now, or gone. */
const HIDDEN = 0.97;
type Place = { readonly x: number; readonly y: number; readonly r: number };

export async function makeHer(host: HTMLElement, { still }: { readonly still: boolean }): Promise<Her> {
  const [canvas, g] = layer(host); canvas.dataset['her'] = 'coming';
  const [whale, ...boxes] = await Promise.all([F.picture, 'box-0', 'box-1', 'box-2', 'box-3', 'box-4', 'box-5'].map(picture)) as [HTMLImageElement, ...HTMLImageElement[]], cut = await picture('wound-small');
  const [glow, r] = layer(host), lit = new Map<string, number>(); let want: Readonly<Record<string, number>> = {};
  const bright = document.createElement('canvas'); bright.width = F.w; bright.height = F.h; light(bright.getContext('2d')!, whale);
  let view: View | null = null, parts: readonly Part[] = [], racks = 16, soon: Promise<void> | null = null, dead: Told['dead'] = null, k = 0, ox = 0, oy = 0, w = 0, h = 0;
  let blow = { t: -9, harm: 0 }, died = -9; const wounds = [0, 0, 0, 0, 0], places = new Map<string, Place>();
  F.lanes.forEach(([x, y], i) => places.set(`rib:${i}`, { x, y, r: 30 }));
  const ribs = F.lanes.map(([x]) => lights(bright, x));
  // What her skin is where an arm grows out of it, as she is lit.
  const dots = bright.getContext('2d')!.getImageData(0, 0, F.w, F.h).data;
  skin.at = (x, y) => { if (k <= 0) return F.skin; const X = Math.round(clamp((x - ox) / k, 0, F.w - 1)); let Y = Math.round(clamp((y - oy) / k, 0, F.h - 1)); while (Y < F.h * 0.4 && dots[(Y * F.w + X) * 4 + 3]! < 250) Y += 2; const i = ((Y + 6) * F.w + X) * 4; return dots[i + 3]! < 250 ? F.skin : [dots[i]! / 255, dots[i + 1]! / 255, dots[i + 2]! / 255]; };

  // The arms grow out of the line of her back as it is painted.
  const line = Array.from({ length: F.w }, (_, X) => { for (let Y = 0; Y < F.h; Y++) if (dots[(Y * F.w + X) * 4 + 3]! > 128) return Y; return null; });
  herBack.at = (x) => { if (!seen()) return null; const o = shift(), X = (x - ox - o.x) / k, Y = line[Math.round(X)]; return Y == null ? null : oy + Y * k + o.y; };

  /** Rack 0 is by the stern, on the floor. */
  const berth = (rack: number): Place & { readonly l: number; readonly t: number } => { const { x, floor, up, across, w: W, h: H } = F.hold, c = Math.min(across - 1, Math.floor(rack / up)), l = x + c * W, t = floor - ((rack % up) + 1) * H; return { l, t, x: l + W / 2, y: t + H / 2, r: H * 0.6 }; };
  function lay(): void {
    for (const id of places.keys()) if (!id.startsWith('rib:')) places.delete(id);
    const box = parts.find((p) => p.id.startsWith('box:') && p.at !== undefined);
    if (box !== undefined) racks = Math.max(1, Math.round((0.66 * (Number(box.id.slice(4)) + 0.5)) / (0.83 - box.at!)));
    for (const q of parts) {
      if (q.kind === 'way') continue;
      if (q.id.startsWith('arm:')) { const [x, y] = back(0.14 + 0.72 * clamp(1 - (q.at ?? 0.5))); places.set(q.id, { x, y, r: 26 }); continue; }
      const rack = q.at === undefined ? -1 : clamp(Math.round(((0.83 - q.at) * racks) / 0.66 - 0.5), 0, racks - 1);
      if (rack >= 0) places.set(q.id, berth(Math.floor((rack * F.hold.up * F.hold.across) / Math.max(racks, F.hold.up * F.hold.across))));
      else places.set(q.id, { x: 180 + 1000 * hash(q.id), y: 330, r: 24 });
    }
  }
  /** Her back so far along her, 0 the end of her stern. */
  function back(t: number): readonly [number, number] { const x = t * F.w, l = F.back, i = Math.max(1, l.findIndex((p) => p[0] >= x)), at = x > l.at(-1)![0] ? l.length - 1 : i, [a, b] = [l[at - 1]!, l[at]!], u = clamp((x - a[0]) / (b[0] - a[0])); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
  function aim(): void {
    if (view === null) return; w = innerWidth; h = innerHeight; const long = view.is === 'whole' ? view.long : view.most * 3 * view.near; k = long / F.w;
    const p = view.is === 'close' ? places.get(view.part) : undefined; ox = view.at.x - (p?.x ?? F.w / 2) * k + (view.is === 'whole' ? SITS.x * long : 0); oy = view.at.y - (p?.y ?? F.h / 2) * k + (view.is === 'whole' ? SITS.y * long : 0);
  }
  function paint(): void {
    soon = null; if (view === null) return; aim(); lay();
    const d = Math.min(2, Math.max(1, devicePixelRatio)); if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); g.imageSmoothingQuality = 'high';
    const { x, floor, across, up, w: W, h: H } = F.hold;
    // Deep in her it is dark, and more of it stands there, dimly.
    g.save(); g.beginPath(); g.rect(x - 20, floor - up * H - 2, across * W + 40, up * H + 20); g.clip();
    g.fillStyle = '#12060f'; g.fillRect(x, floor - up * H - 14, across * W, up * H + 20);
    for (let i = 0; i < across * up; i++) { const c = i % across, r = Math.floor(i / across), off = (r % 2) * 0.5; g.drawImage(boxes[Math.floor(hash(`far${i}`) * 6)]!, x + (c + off - 0.25) * W * 0.86, floor - 6 - (r + 1) * H * 0.92, W * 0.84, H * 0.9); }
    g.fillStyle = 'rgba(14,4,14,.80)'; g.fillRect(x - 60, floor - up * H - 30, across * W + 120, up * H + 40);
    const mine = parts.filter((q) => q.kind === 'container' && (q.hurt ?? 0) < HIDDEN && q.id.startsWith('box:'));
    for (const q of mine) { const p = places.get(q.id)!, im = boxes[paintNumber(boxPaint(Number(q.id.slice(4)), racks))] ?? boxes[0]!; g.drawImage(im, p.x - W / 2 + 1, p.y - H / 2 + 1, W - 2, H - 2); if (q.lit) { g.fillStyle = `rgba(255,236,190,${0.25 * q.lit})`; g.fillRect(p.x - W / 2, p.y - H / 2, W, H); } }
    const shade = g.createLinearGradient(0, floor - up * H, 0, floor); shade.addColorStop(0, 'rgba(14,4,16,.72)'); shade.addColorStop(0.35, 'rgba(14,4,16,.12)'); shade.addColorStop(0.8, 'rgba(14,4,16,.05)'); shade.addColorStop(1, 'rgba(14,4,16,.45)'); g.fillStyle = shade; g.fillRect(x - 60, floor - up * H - 30, across * W + 120, up * H + 40);
    g.restore();
    g.drawImage(bright, 0, 0, F.w, F.h);
    wounds.forEach((o, i) => { if (o > 0.01) { /* it lies askew as it is painted, 520 dots from end to end, and gapes the more the worse it is */ const [x, y] = F.lanes[i]!, s = (76 + 96 * o) / 520; g.save(); g.translate(x, y); g.scale(s, s * (1.3 + 1.3 * o)); /* its rim is her own skin, wherever it opens: it only shades it, with a little of its own light */ for (const [how, much] of [['multiply', 1], ['source-over', 0.24]] as const) { g.globalCompositeOperation = how; g.globalAlpha = much; g.drawImage(cut, -cut.width / 2, -cut.height / 2); } g.restore(); } });
    for (const q of parts) { const s = q.lit && q.kind !== 'container' ? places.get(q.id) : undefined; if (s === undefined) continue; g.lineWidth = 3 / k; g.strokeStyle = `rgba(255,214,140,${0.9 * (q.lit ?? 0)})`; g.beginPath(); g.arc(s.x, s.y, s.r * 1.25, 0, 7); g.stroke(); }
    canvas.dataset['her'] = 'here'; shine();
  }
  /** What is lit of her: her containers behind her ribs, and the ribs. */
  function shine(): void {
    if (glow.width !== canvas.width || glow.height !== canvas.height) { glow.width = canvas.width; glow.height = canvas.height; }
    const d = canvas.width / Math.max(1, w); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, glow.width, glow.height); r.setTransform(k * d, 0, 0, k * d, ox * d, oy * d);
    const { w: W, h: H } = F.hold; let held = false;
    for (const [id, n] of lit) { const p = id.startsWith('box:') ? places.get(id) : undefined; if (p === undefined) continue; held = true; r.globalAlpha = n; r.drawImage(boxes[paintNumber(boxPaint(Number(id.slice(4)), racks))] ?? boxes[0]!, p.x - W / 2 + 1, p.y - H / 2 + 1, W - 2, H - 2); r.fillStyle = 'rgba(255,222,160,.30)'; r.fillRect(p.x - W / 2 + 1, p.y - H / 2 + 1, W - 2, H - 2); r.strokeStyle = '#ffd27a'; r.lineWidth = 4; r.strokeRect(p.x - W / 2 + 3, p.y - H / 2 + 3, W - 6, H - 6); }
    if (held) { r.globalAlpha = 1; r.globalCompositeOperation = 'destination-out'; r.drawImage(bright, 0, 0, F.w, F.h); r.globalCompositeOperation = 'source-over'; }
    for (const [id, n] of lit) { const rib = id.startsWith('rib:') ? ribs[Number(id.slice(4))] : undefined; if (rib !== undefined) { r.globalAlpha = n; r.drawImage(rib.picture, rib.left, 0); } }
  }
  /** They light up and go out within a sixth of a second. */
  function kindle(at: number): void {
    let is = false;
    for (const id of new Set([...lit.keys(), ...Object.keys(want)])) { const to = want[id] ?? 0, n = lit.get(id) ?? 0, d = to - n; if (d === 0) continue; is = true; const now = Math.abs(d) <= at ? to : n + Math.sign(d) * at; if (now > 0) lit.set(id, now); else lit.delete(id); }
    if (is && seen()) shine();
  }
  /** Told twice in one breath, she is drawn once. */
  const anew = (): Promise<void> => (soon ??= Promise.resolve().then(paint));
  /** Where the page has shifted her just now: a slow heave, and the swing of a blow. */
  const shift = (): Spot => { if (still) return { x: 0, y: 0 }; const t = performance.now() / 1000, age = t - blow.t, hit = age < 1.4 ? Math.min(26, 5 + blow.harm) * Math.exp(-age * 4) * Math.sin(age * 15 + 0.4) : 0, sunk = dead === 'goes' || dead === 'lies' ? 118 * clamp((t - died) / 1.5) ** 2 : 0; return { x: hit * 0.3, y: hit + sunk + (view?.is === 'whole' ? 2.5 * Math.sin(t * 0.7) : 0) }; };
  const seen = (): boolean => view !== null && k > 0 && canvas.dataset['her'] === 'here';
  if (!still) { let was = '', then = 0; const move = (): void => { requestAnimationFrame(move); if (host.style.visibility === 'hidden') return; const { x, y } = shift(), now = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (now !== was) canvas.style.transform = glow.style.transform = was = now; const t = performance.now(); kindle((t - then) / 160); then = t; }; move(); }
  const place: Answers['place'] = (id, level = false) => { const s = seen() ? places.get(id) : undefined; if (s === undefined) return null; const o = level ? { x: 0, y: 0 } : shift(); return { x: ox + s.x * k + o.x, y: oy + s.y * k + o.y, r: s.r * k }; };
  return {
    place, coming: () => canvas.dataset['her'] === 'coming', canvas: () => canvas,
    under(x) { if (!seen()) return null; const o = shift(), t = clamp((x - o.x - ox) / (F.w * k), 0.12, 0.80), [X, Y] = back(t); return { x: ox + X * k + o.x, y: oy + (Y + 6) * k + o.y, nx: 0, ny: -1, tone: 0 }; },
    pick(x, y) { if (!seen()) return null; let best: string | null = null, near = 1; for (const id of places.keys()) { if (id.startsWith('rib:')) continue; const c = place(id)!, far = Math.hypot(c.x - x, c.y - y) / Math.max(12, c.r * 1.1); if (far < near) { near = far; best = id; } } return best; },
    paint: (box) => (box.startsWith('box:') ? boxPaint(Number(box.slice(4)), racks) : null),
    async tell(what: Told) {
      if (what.lights !== undefined) { want = what.lights; if (still) kindle(1); if (Object.keys(what).length === 1) return; }
      if (what.view !== undefined) view = what.view;
      if (what.parts !== undefined) parts = what.parts;
      for (const [rib, open] of Object.entries(what.wounds ?? {})) wounds[Number(rib)] = open;
      if (what.dead !== undefined) { if (what.dead === 'goes' && dead !== 'goes') died = performance.now() / 1000; dead = what.dead; canvas.style.transition = 'filter 1.2s'; canvas.style.filter = dead === 'goes' ? 'brightness(.4) saturate(.6)' : dead === 'lies' ? 'brightness(.56) saturate(.8)' : ''; }
      if (what.struck !== undefined) { if (what.struck !== null) blow = { t: performance.now() / 1000, harm: what.struck.harm }; if (Object.keys(what).length === 1) return; }
      await anew();
    },
  };
}

/** One of her ribs as it lights up from its root to its foot, and warms what lies beside it: where it is, is read from the picture, whose openings it stands between (asked for so, 2026-12-23). */
function lights(her: HTMLCanvasElement, lane: number): { readonly picture: HTMLCanvasElement; readonly left: number } {
  const HALF = 110, WIDEST = 70, left = lane - HALF, dots = her.getContext('2d')!.getImageData(left, 0, 2 * HALF, F.h).data, there = (x: number, y: number): boolean => dots[(y * 2 * HALF + x) * 4 + 3]! > 128;
  const make = (): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = 2 * HALF; c.height = F.h; return [c, c.getContext('2d')!]; };
  // Each row of it that has an opening on both sides.
  const rows: (readonly [y: number, from: number, to: number])[] = [];
  for (let y = 0; y < F.h; y += 2) { let mid = HALF; for (let d = 0; d < 34 && !there(mid, y); d = d <= 0 ? 1 - d : -d) mid = HALF + d; if (!there(mid, y)) continue; let a = mid, b = mid; while (a > 0 && there(a - 1, y)) a--; while (b < 2 * HALF - 1 && there(b + 1, y)) b++; if (b - a <= WIDEST) rows.push([y, a, b]); }
  const [out, o] = make(), [rib, g] = make(), first = rows[0], last = rows.at(-1); if (first === undefined || last === undefined) return { picture: out, left };
  const path = new Path2D(); path.moveTo(first[1], first[0]); for (const [y, a] of rows) path.lineTo(a, y); for (const [y, , b] of rows.toReversed()) path.lineTo(b, y); path.closePath();
  // It runs on under her skin at both ends, the way it goes there, and is lost in it.
  const [mask, m] = make(); m.fill(path); const thins = m.createLinearGradient(0, first[0], 0, last[0]), deep = 1 / (last[0] - first[0]); for (const [at, n] of [[0, 0], [22 * deep, 1], [1 - 40 * deep, 1], [1, 0]] as const) thins.addColorStop(at, `rgba(0,0,0,${n})`);
  m.globalCompositeOperation = 'destination-in'; m.fillStyle = thins; m.fillRect(0, 0, 2 * HALF, F.h); m.globalCompositeOperation = 'source-over';
  /* only the bar itself throws its light into the openings beside it */ o.shadowColor = 'rgba(255,186,92,.9)'; for (const blur of [34, 12]) { o.shadowBlur = blur; o.drawImage(mask, 0, 0); } o.shadowBlur = 0;
  for (const [[y, a, b], [y2, a2, b2], far] of [[first, rows[5] ?? last, 40], [last, rows.at(-6) ?? first, 58]] as const) {
    m.save(); m.translate((a + b) / 2, y - Math.sign(y - y2) * 12); m.transform(1, 0, (a + b - a2 - b2) / 2 / (y - y2 || 1), 1, 0, 0); m.scale(0.5 * (b - a) + 26, far); const end = m.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [at, n] of [[0, 0.85], [0.25, 0.62], [0.5, 0.32], [0.75, 0.1], [1, 0]] as const) end.addColorStop(at, `rgba(0,0,0,${n})`); m.fillStyle = end; m.beginPath(); m.arc(0, 0, 1, 0, 7); m.fill(); m.restore();
  }
  g.drawImage(her, -left, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,214,132,.62)'; g.fillRect(0, 0, 2 * HALF, F.h); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,246,220,.9)'; g.fillRect(0, 0, 2 * HALF, F.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);
  o.globalCompositeOperation = 'destination-out'; o.fill(path); o.globalCompositeOperation = 'source-over'; o.drawImage(rib, 0, 0);
  return { picture: out, left };
}

/** The light comes from the upper left and before her: her brow and her back take it, and her belly is dark (asked for so, 2026-12-23). */
function light(g: CanvasRenderingContext2D, her: HTMLImageElement): void {
  const over = (how: GlobalCompositeOperation, fill: CanvasGradient, ...stops: readonly (readonly [number, string])[]): void => { for (const [at, css] of stops) fill.addColorStop(at, css); g.globalCompositeOperation = how; g.fillStyle = fill; g.fillRect(0, 0, F.w, F.h); };
  g.drawImage(her, 0, 0, F.w, F.h);
  over('soft-light', g.createRadialGradient(F.w * 0.36, -40, 40, F.w * 0.36, -40, F.w * 0.66), [0, 'rgba(255,226,196,.80)'], [1, 'rgba(255,226,196,0)']);
  over('multiply', g.createLinearGradient(0, F.h * 0.42, 0, F.h), [0, '#ffffff'], [0.45, '#a07f98'], [1, '#2a1230']);
  over('multiply', g.createLinearGradient(F.w * 0.70, 0, F.w, F.h * 0.4), [0, '#ffffff'], [1, '#8a6f8c']);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(her, 0, 0, F.w, F.h);
}

