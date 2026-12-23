// Her, as she is painted: one picture whose openings are cut through, and behind them what she carries. She is drawn anew when something new is told, and stays; what moves her is the page, that shifts the picture.
import type { Answers, Her, Part, Told, View } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { gold } from '../client/fight/gold.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { shortened } from '../client/short.ts';
import { MAYBE } from '../client/her.ts';
import { BAYS, machinesOf, SEATS } from '../rules/reckon.ts';
import { skin } from '../painted/skin.ts';
import { dims, drifts } from '../ship/dead.ts';
import { clamp, has, hash, herBack, layer, picture, url } from './art.ts';
import { besideOf, type Bays, frontOf, postOf, type Room, seatAt, standsIn } from './bays.ts';
import { footAt, palmOf, restOf } from './stand.ts';
import { eyeOn } from './eye.ts';
import { eyesOn } from './eyes.ts';
import { type Hatch, hatchAt, hatchesOf, shut, slides, STAYS } from './hatch.ts';
import { FOOT, machineIn, machineOf, painted, type Piece, piece, pieceOf, type Twin } from './pieces.ts';
import { sound } from '../client/sound/mouth.ts';
import { begin } from './hatch.ts';
import { hideOf, stow, type Stowed } from './stow.ts';
import { FLANK as F, onBox, SITS } from './flank.ts';
import { type Cargo, cargoOn } from './cargo.ts';

/** At the foot of a rib a blow ends so far over her strip, and the number of its wound stands so far below the middle of that: one under the other, clear of the pieces to both sides (asked for so, 2026-12-23). */
const ENDS = 22, BLEEDS = 10;
/** A hatch is round at its corners and has a rim: so much of it beside a post is free too. */
const RIM = 6;
/** Seconds until the picture of a part that joins her is where it stands. */
const COMES = 0.5;
/** How long a bay takes to wake as a machine, in seconds. */
const WAKES = 0.7;
/** And after that until its foot touches her strip, and until her hide has closed round it. */
const TOUCHES = 0.16, CLOSED = 0.78;
/** A container that is lit so brightly is the one that is meant. */
const MEANT = 0.9;
/** Out of sight for now, or gone. */
const HIDDEN = 0.97;
/** How far her lower jaw goes down for each dot from the corner of her mouth, when it is open. */
const GAPE = 0.17;
/** The light in a bay: how far it reaches, in dots, and its colour. */
const LAMP = { r: 125, css: '255,178,84' };
type Place = { readonly x: number; readonly y: number; readonly r: number; /** Of a container and of a piece on her strip: half as wide and half as high as it is. */ readonly half?: readonly [number, number] };

export async function makeHer(host: HTMLElement, { still }: { readonly still: boolean }): Promise<Her> {
  // With her hold open what is in it is on a layer of its own, and what reaches into it on the next: her walls and the rim are before both.
  const deep = F.bays === undefined ? null : layer(host), /* and before that the leaves of her hatches, behind her hide */ doors = F.bays === undefined || F.shut === undefined ? null : layer(host);
  const [canvas, g] = layer(host); canvas.dataset['her'] = 'coming';
  // All that she is seen by is asked for at once.
  if (doors !== null) void picture(F.shut!); const [[whale, ...long], cuts] = await Promise.all([Promise.all([F.picture, 'box-0', 'box-1', 'box-2', 'box-3', 'box-4', 'box-5'].map(picture)) as Promise<[HTMLImageElement, ...HTMLImageElement[]]>, Promise.all(['wound-small', 'wound-large'].map((name) => picture(F.bays !== undefined && has(`${name}-lit`) ? /* on her dark strip they are red from within */ `${name}-lit` : name)))]);
  const boxes = long.map((im) => (F.bays === undefined ? im : shortened(im, F.bays.box.high / F.bays.box.wide)));
  const [glow, r] = layer(host), eyes = eyesOn(host, still, F), sheets = [canvas, glow, ...(deep === null ? [] : [deep[0]]), ...(doors === null ? [] : [doors[0]]), ...(eyes === null ? [] : [eyes.canvas])], lit = new Map<string, number>(); let want: Readonly<Record<string, number>> = {};
  const bright = document.createElement('canvas'); bright.width = F.w; bright.height = F.h; light(bright.getContext('2d', { willReadFrequently: true })!, whale); /* its dots are read at once: out of a graphics card that takes as long as all else together (measured 2026-12-23) */
  const rims = edges(whale), eye = await eyeOn(host, still);
  // Her hatches. Each stands open while she is told so, behind it is a machine, a container behind it is meant, or one has just gone in or out; else it is shut (asked for so, 2026-12-23).
  const hatches = doors === null || F.bays === undefined ? [] : hatchesOf(F.bays), closedHer = doors === null ? whale : await picture(F.shut!);
  let allOpen = false, asked: Readonly<Record<string, number>> = {}, late = -1; const busy = new Map<string, number>();
  let gape = 0, gapes = 0, lamps: readonly { readonly x: number; readonly on: number }[] = [], glows: { x: number; on: number }[] = [], eases = 0;
  let empties = true, view: View | null = null, parts: readonly Part[] = [], racks = 16, soon: Promise<void> | null = null, dead: Told['dead'] = null, k = 0, ox = 0, oy = 0, w = 0, h = 0;
  /** The racks whose containers are in the picture of her. */ let shows: ReadonlySet<number> = new Set();
  let sinks: Readonly<Record<string, number>> = {}, golden: Readonly<Record<string, number>> = {}, blow = { t: -9, harm: 0 }, /* since when she drifts off, and where she was seen last, and when, before the page after it: from there she goes on, slower and slower, to where she lies (asked for so, 2026-12-23) */ died = -99, left: (Spot & { readonly long: number; readonly t: number }) | null = null; const wounds = [0, 0, 0, 0, 0], places = new Map<string, Place>();
  F.wounds.forEach(({ x, y }, i) => places.set(`rib:${i}`, { x, y, r: 30 }));
  const ribs = F.wounds.map(({ x }) => (F.bays === undefined ? lights(bright, x) : { get picture() { return rims(x); }, left: x - LAMP.r }));
  // What her skin is where an arm grows out of it, as she is lit.
  const dots = bright.getContext('2d')!.getImageData(0, 0, F.w, F.h).data;
  skin.at = (x, y) => { if (k <= 0) return F.skin; const X = Math.round(clamp((x - ox) / k, 0, F.w - 1)); let Y = Math.round(clamp((y - oy) / k, 0, F.h - 1)); while (Y < F.h * 0.4 && dots[(Y * F.w + X) * 4 + 3]! < 250) Y += 2; const i = ((Y + 6) * F.w + X) * 4; return dots[i + 3]! < 250 ? F.skin : [dots[i]! / 255, dots[i + 1]! / 255, dots[i + 2]! / 255]; };

  // The arms grow out of the line of her back as it is painted.
  const line = Array.from({ length: F.w }, (_, X) => { const over = back(X / F.w)[1]; for (let Y = 0; Y < F.h; Y++) if (dots[(Y * F.w + X) * 4 + 3]! > 128) return /* over an open bay it goes on from wall to wall */ F.bays !== undefined && X > F.back[0]![0] && X < F.back.at(-1)![0] && Y > over + 12 ? over : Y; return null; });
  /** Her outline from her back to her belly, her openings with it. */
  const low = line.map((top, X) => { if (top === null) return null; for (let Y = F.h - 1; Y > top; Y--) if (dots[(Y * F.w + X) * 4 + 3]! > 128) return Y; return top; }), outline = new Path2D(); { const on = line.flatMap((top, X) => (top === null ? [] : [X])); for (const X of on) outline.lineTo(X, line[X]! + 1); for (const X of on.reverse()) outline.lineTo(X, low[X]! - 1); outline.closePath(); }
  herBack.from = () => (seen() ? ox + F.back[0]![0] * k + shift().x : -Infinity);
  herBack.at = (x) => { if (!seen()) return null; const o = shift(), X = (x - ox - o.x) / k, Y = line[Math.round(X)]; return Y == null ? null : oy + Y * k + o.y; };

  if (F.bays !== undefined) herBack.stands = true;
  const roots = F.bays === undefined ? [] : [...F.bays.roots.above.map((q, i) => ({ ...q, id: `above:${i}`, out: { x: 0, y: -1 } })), ...F.bays.roots.below.map((q, i) => ({ ...q, id: `below:${i}`, out: { x: 0, y: 1 } }))];
  herBack.root = (x, y) => { if (!seen() || roots.length === 0) return null; const o = shift(), X = (x - ox - o.x) / k, Y = (y - oy - o.y) / k, q = roots.reduce((a, b) => (Math.hypot(b.x - X, b.y - Y) < Math.hypot(a.x - X, a.y - Y) ? b : a)); return { x: ox + q.x * k + o.x, y: oy + q.y * k + o.y, wide: q.wide * k, out: q.out, id: q.id }; };
  herBack.belly = (x) => { if (!seen()) return null; const o = shift(), Y = low[Math.round((x - ox - o.x) / k)]; return Y == null ? null : oy + Y * k + o.y; };

  /** Rack 0 is by the stern, on the floor. */
  const berth = (rack: number): Place => { const { x, floor, up, across, w: W, h: H } = F.hold, c = Math.min(across - 1, Math.floor(rack / up)), l = x + c * W, t = floor - ((rack % up) + 1) * H; return { x: l + W / 2, y: t + H / 2, r: H * 0.6, half: [W / 2, H / 2] }; };
  function lay(): void {
    for (const id of places.keys()) if (!id.startsWith('rib:')) places.delete(id);
    const box = parts.find((p) => p.id.startsWith('box:') && p.at !== undefined);
    if (box !== undefined) racks = Math.max(1, Math.round((0.66 * (Number(box.id.slice(4)) + 0.5)) / (0.83 - box.at!)));
    for (const q of parts) {
      if (q.kind === 'way') continue;
      if (q.id.startsWith('arm:') && F.bays !== undefined) { places.set(q.id, footOf(Number(q.id.slice(4)), parts.filter((o) => o.id.startsWith('arm:')).length)); continue; }
      if (q.id.startsWith('arm:')) { const [x, y] = back(0.14 + 0.72 * clamp(1 - (q.at ?? 0.5))); places.set(q.id, { x, y, r: 26 }); continue; }
      const rack = q.at === undefined ? -1 : clamp(Math.round(((0.83 - q.at) * racks) / 0.66 - 0.5), 0, racks - 1);
      if (F.bays !== undefined) { if (q.seat !== undefined) places.set(q.id, took(seatAt(F.bays, q.seat))); }
      else if (rack >= 0) places.set(q.id, berth(Math.floor((rack * F.hold.up * F.hold.across) / Math.max(racks, F.hold.up * F.hold.across))));
      else places.set(q.id, { x: 180 + 1000 * hash(q.id), y: 330, r: 24 });
    }
    if (F.bays !== undefined) for (const [rack, p] of standing(F.bays)) places.set(`box:${rack}`, took(p));
  }
  const took = (p: Room): Place => ({ x: p.x, y: p.y, r: Math.min(p.wide, p.high) * 0.6, half: [p.wide / 2, p.high / 2] });
  const away = (q: Part): boolean => (q.hurt ?? 0) >= HIDDEN;
  /** The parts that have a seat on her strip, from her tail on, without what is only thought of; and how many of her bays hold cargo, as the rules have it: the others are machines. */
  const seated = (): readonly Part[] => parts.filter((q) => q.seat !== undefined && q.id !== MAYBE).sort((a, b) => a.seat! - b.seat!), laden = (): number => BAYS - machinesOf(seated().length, racks);
  /** Her containers, by their racks: all of them, or only those that are in their places now. */
  const stowed = (all = false): readonly number[] => parts.flatMap((q) => (q.kind === 'container' && q.id.startsWith('box:') && (all || !away(q)) ? [Number(q.id.slice(4))] : []));
  /** A container has gone in or out: its hatch stands open for a moment. When many have, it is another page or another run. */
  function stirred(before: ReadonlySet<number>): void {
    const now = new Set(stowed()), others = [...new Set([...before, ...now])].filter((r) => before.has(r) !== now.has(r)); if (F.bays === undefined || others.length > 4) return;
    const at = boxesIn(F.bays, [...new Set([...stowed(true), ...others])].sort((a, b) => a - b)); for (const r of others) { const h = hatchAt(hatches, at.get(r)!); if (h !== undefined) busy.set(h.id, performance.now() + 1000 * STAYS); }
  }
  /** Her containers as they stand now, each in its place, also those that are away. */
  const standing = (bays: Bays): ReturnType<typeof standsIn> => boxesIn(bays, stowed(true));
  const boxesIn = (bays: Bays, racks: readonly number[]): ReturnType<typeof standsIn> => standsIn(bays, racks, { open: laden() });
  /** Her back so far along her, 0 the end of her stern. */
  function back(t: number): readonly [number, number] { const x = t * F.w, l = F.back, i = Math.max(1, l.findIndex((p) => p[0] >= x)), at = x > l.at(-1)![0] ? l.length - 1 : i, [a, b] = [l[at - 1]!, l[at]!], u = clamp((x - a[0]) / (b[0] - a[0])); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
  function aim(): void {
    if (view === null) return; w = innerWidth; h = innerHeight; const long = view.is === 'whole' ? view.long : view.most * 3 * view.near; k = long / F.w;
    const p = view.is === 'close' ? places.get(view.part) : undefined; ox = view.at.x - (p?.x ?? F.w / 2) * k + (view.is === 'whole' ? SITS.x * long : 0); oy = view.at.y - (p?.y ?? F.h / 2) * k + (view.is === 'whole' ? SITS.y * long : 0);
  }
  function paint(): void {
    soon = null; if (view === null) return; aim(); lay();
    const d = Math.min(2, Math.max(1, devicePixelRatio));
    for (const [c, q] of [[canvas, g] as const, ...(deep === null ? [] : [deep]), ...(doors === null ? [] : [doors])]) { if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); q.imageSmoothingQuality = 'high'; }
    if (F.bays !== undefined && deep !== null) inside(deep[1], F.bays); else ribbed(); shows = new Set(stowed());
    if (/* as she is first seen each stands as it is to be */ late < 0 || still) { late = performance.now(); slides(hatches, goal, 9); } leaves();
    head(g, bright, gape);
    for (const l of glows) if (l.on > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = l.on; g.beginPath(); g.rect(l.x - LAMP.r, 0, LAMP.r * 2, F.h); g.clip(); g.drawImage(rims(l.x), l.x - LAMP.r, 0); g.restore(); }
    if (F.bays !== undefined) strip(F.bays);
    // A wound lies askew as it is painted, 520 dots from end to end, and gapes the more the worse it is. From about 12 on it is torn wide open, a picture of its own (asked for so, 2026-12-23).
    g.save(); g.clip(outline); /* a very large one ran past her belly (asked for so, 2026-12-23) */ wounds.forEach((o, i) => { if (o > 0.01) { const { x, y, wide: most } = F.wounds[i]!, /* at the foot of a rib it runs up along that, from below her strip to over it, and leaves the pieces beside it free (asked for so, 2026-12-23) */ up = F.bays !== undefined, wide = clamp((o - 0.9) / 0.1); cuts.forEach((cut, n) => { const seen = n === 0 ? 1 - wide : wide, gapes = up ? (n === 0 ? 0.9 + 0.7 * o : 1) : n === 0 ? 1.3 + 1.3 * o : 1.25, s = Math.min((76 + 96 * o + 34 * wide) / 520, up ? most / (cut.height * gapes) : 1); if (seen <= 0) return; g.save(); g.translate(x, y); if (up) g.rotate(-1.36); g.scale(s, s * gapes); /* a crack like lightning with branches, never an oval with a slit in it (asked for so, 2026-12-23) */ g.globalAlpha = seen; g.drawImage(cut, -cut.width / 2, -cut.height / 2); g.restore(); }); } }); g.restore();
    for (const q of parts) { const s = q.lit && q.kind !== 'container' && /* what is only thought of has a lamp */ glows.length === 0 ? places.get(q.id) : undefined; if (s === undefined) continue; g.lineWidth = 3 / k; g.strokeStyle = `rgba(255,214,140,${0.9 * (q.lit ?? 0)})`; g.beginPath(); g.arc(s.x, s.y, s.r * 1.25, 0, 7); g.stroke(); }
    canvas.dataset['her'] = 'here'; eye?.lies(ox, oy, k); eye?.step(performance.now() / 1000); eyes?.lies(ox, oy, k, w, h); shine();
  }
  /** So many of her bays run as machines, their three pieces all in their seats; and when the last of them opens, ms of the page's clock: not before her hide has closed round its third piece (asked for so, 2026-12-23). */
  let ran = 0, wakes = 0; const sat = new Map<string, number>();
  const running = (): number => { const those = seated(), most = BAYS - laden(); let n = 0; while (n < most && !those.slice(n * SEATS, (n + 1) * SEATS).some(away)) n++; return n; };
  /** What is heard of what has just joined her: its foot goes into her strip, and with the third the bay beside them opens for good. */
  function joins(before: ReadonlySet<string> | null): void {
    const first = ran, fresh = seated().filter((q) => !away(q) && before?.has(q.id) === false && /* a page may tell her of it, take it back and tell her again at once */ performance.now() - (sat.get(q.id) ?? -Infinity) > 1500); ran = running(); for (const q of fresh) sat.set(q.id, performance.now()); if (F.bays === undefined || fresh.length === 0 || fresh.length > SEATS) return;
    // One that an arm has set in stands there already.
    const comes = fresh.some((q) => joined.has(q.id)); sound.sits({ after: comes ? 1000 * (COMES + TOUCHES) : 0 }); if (ran !== first + 1) return;
    const after = 1000 * ((comes ? COMES : 0) + CLOSED); wakes = performance.now() + after; sound.bay(machineOf(seated().slice(first * SEATS, ran * SEATS).map((q) => q.what ?? '')), { after });
  }
  /** How far this hatch is to be open. */
  function goal(h: Hatch): number {
    if (allOpen || (h.rib >= laden() && (h.rib > laden() || performance.now() >= wakes)) || (busy.get(h.id) ?? 0) > performance.now()) return 1;
    let to = asked[h.id] ?? 0; for (const rack of stowed(true)) { const id = `box:${rack}`, p = places.get(id); if (p !== undefined && hatchAt([h], p) !== undefined) to = Math.max(to, asked[id] ?? 0, (want[id] ?? 0) >= MEANT || (parts.find((q) => q.id === id)?.lit ?? 0) >= MEANT ? 1 : 0); }
    return to;
  }
  /** Draws them as they stand, with a mark on them for each container behind. */
  function leaves(): void {
    if (doors === null) return; const [c, q] = doors, d = c.width / Math.max(1, w); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(k * d, 0, 0, k * d, ox * d, oy * d);
    q.save(); q.clip(outline); for (const h of hatches) shut(q, h, closedHer, stowed().flatMap((rack) => { const id = `box:${rack}`, p = places.get(id); if (p?.half === undefined || hatchAt([h], p) === undefined) return []; const far = golden[id]; return [{ room: { x: p.x, y: p.y, wide: 2 * p.half[0], high: 2 * p.half[1] }, paint: boxPaint(rack, racks), lit: Math.max(lit.get(id) ?? 0, parts.find((o) => o.id === id)?.lit ?? 0), ...(far === undefined ? {} : { gold: far }) }]; })); q.restore();
  }
  /** Each is heard as it begins to move, many at once as one; that of a machine is a part of what is heard of that (asked for so, 2026-12-23). */
  function hears(): void {
    const { opens, shuts } = begin(allOpen ? hatches : hatches.filter((h) => h.rib < laden()), goal), many = (n: number): { gain: number } => ({ gain: Math.min(5, n - 1) });
    if (opens > 0) sound.hatch(true, many(opens)); if (shuts > 0) sound.hatch(false, many(shuts));
  }
  /** They slide a little further in each picture. */
  function slide(): void { const now = performance.now(), dt = (now - late) / 1000; late = now; if (doors !== null && seen()) hears(); if (doors !== null && seen() && slides(hatches, goal, still ? 9 : Math.min(0.05, dt))) { leaves(); shine(); } }
  /** A container is seen as far as its hatch is open. */
  const bared = (p: Spot): number => hatchAt(hatches, p)?.open ?? 1;
  /** What she carries, behind her ribs. */
  function ribbed(): void {
    const { x, floor, across, up, w: W, h: H } = F.hold;
    // Deep in her it is dark. An empty rack is empty, with a hair of an edge: dim containers stood there, and were taken for hers (asked for so, 2026-12-23).
    g.save(); g.beginPath(); g.rect(x - 20, floor - up * H - 2, across * W + 40, up * H + 20); g.clip();
    g.fillStyle = '#10050d'; g.fillRect(x - 60, floor - up * H - 30, across * W + 120, up * H + 60);
    if (empties) { g.strokeStyle = 'rgba(214,160,176,.10)'; g.lineWidth = 1.2; g.beginPath(); for (let r = 0; r <= up; r++) { g.moveTo(x - 20, floor - r * H); g.lineTo(x + across * W + 20, floor - r * H); } for (let c = 0; c <= across; c++) { g.moveTo(x + c * W, floor - up * H); g.lineTo(x + c * W, floor); } g.stroke(); }
    const mine = parts.filter((q) => q.kind === 'container' && (q.hurt ?? 0) < HIDDEN && q.id.startsWith('box:'));
    for (const q of mine) { const p = places.get(q.id)!, im = boxes[paintNumber(boxPaint(Number(q.id.slice(4)), racks))] ?? boxes[0]!; g.drawImage(im, p.x - W / 2 + 1, p.y - H / 2 + 1, W - 2, H - 2); if (q.lit) { g.fillStyle = `rgba(255,236,190,${0.25 * q.lit})`; g.fillRect(p.x - W / 2, p.y - H / 2, W, H); } }
    const shade = g.createLinearGradient(0, floor - up * H, 0, floor); shade.addColorStop(0, 'rgba(14,4,16,.72)'); shade.addColorStop(0.35, 'rgba(14,4,16,.12)'); shade.addColorStop(0.8, 'rgba(14,4,16,.05)'); shade.addColorStop(1, 'rgba(14,4,16,.45)'); g.fillStyle = shade; g.fillRect(x - 60, floor - up * H - 30, across * W + 120, up * H + 40);
    for (const q of mine) { const p = places.get(q.id)!, far = golden[q.id]; if (far !== undefined) gold(g, { x: p.x, y: p.y, r: W / 2 - 1, high: H - 2 }, far, false); }
    lamped(g);
    g.restore();
  }
  /** The parts that have just joined her, and when. The picture of one is still on its way; then its piece is set on her strip and her hide closes round its foot: a second and a half in all, and a press goes past it (asked for so, 2026-12-23). */
  const joined = new Map<string, number>(); let closes = 0;
  const closed = (id: string): Pick<Piece, 'in' | 'shut'> => { const how = sinks[id]; if (how !== undefined) return { in: how > 0 ? 1 : 0, shut: how }; const t = joined.get(id); if (t === undefined) return { in: 1, shut: 1 }; const u = performance.now() / 1000 - t - COMES, back = clamp((u - 0.16) / 0.62); return { in: 1 - (1 - clamp(u / 0.2)) ** 2, shut: 1 - (1 - back) ** 3 + 0.35 * Math.sin(Math.PI * back) * back * (1 - back) * 2 }; };
  const close = (): void => { const t = performance.now() / 1000; for (const [id, at] of joined) if (t > at + COMES + 0.85) joined.delete(id); closes = 0; paint(); if (joined.size > 0 && closes === 0) closes = requestAnimationFrame(close); };
  /** Her hide where a piece goes into it. */
  const gum = hideOf(F.strip ?? F.skin);
  /** The parts that were set in just now; and the bays that became machines by one of them, and since when: such a bay wakes, warm at first, when its third piece is in (asked for so, 2026-12-23). */
  const fresh = new Set<string>(), woke = new Map<number, number>();
  const woken = (n: number, trio: readonly Part[]): number => { const now = performance.now() / 1000; if (trio.some((q) => fresh.has(q.id))) { for (const q of trio) fresh.delete(q.id); if (!still) woke.set(n, now); } const since = woke.get(n); if (since === undefined) return 1; const how = clamp((now - since) / WAKES); if (how >= 1) woke.delete(n); else if (closes === 0) closes = requestAnimationFrame(close); return how; };
  if (!still && F.bays !== undefined) addEventListener('pointerdown', () => { if (joined.size > 0) { joined.clear(); wakes = 0; void anew(); } }, { capture: true });
  /** What she carries, in her open hold. */
  function inside(b: CanvasRenderingContext2D, bays: Bays): void {
    const all = standing(bays), lit = (id: string): number => parts.find((q) => q.id === id)?.lit ?? 0, those = seated();
    lamped(b);
    b.save(); b.clip(outline); /* in her last bay a wall ran past her belly */ const theirs: string[] = []; for (let n = 0; n < BAYS - laden(); n++) {
      const trio = those.slice(n * SEATS, (n + 1) * SEATS), whose = machineOf(trio.map((q) => q.what ?? '')), { above, below, mirrored } = machineIn(whose, theirs.filter((q) => q === whose).length); theirs.push(whose);
      if (trio.some((q) => away(q) || closed(q.id).shut < 1)) continue; const wakes = woken(n, trio), x = drawn(url(above)), y = drawn(url(below)), bay = bays.at[besideOf(n * SEATS)!]!; if (x === null || y === null) continue;
      b.globalAlpha = wakes; painted(b, bay, [x, y], mirrored); b.globalAlpha = 1; if (wakes === 1) continue;
      // It is warm as it wakes.
      b.globalCompositeOperation = 'lighter'; for (const { x: mx, y: my, wide } of bay.storeys) { const warm = b.createRadialGradient(mx, my, 4, mx, my, wide * 0.7); warm.addColorStop(0, `rgba(${LAMP.css},${0.7 * Math.sin(Math.PI * wakes)})`); warm.addColorStop(1, `rgba(${LAMP.css},0)`); b.fillStyle = warm; b.fillRect(mx - wide / 2, my - wide / 2, wide, wide); } b.globalCompositeOperation = 'source-over';
    } b.restore();
    stow(b, stowed().map((rack): Stowed => { const id = `box:${rack}`, paint = boxPaint(rack, racks), far = golden[id]; return { at: all.get(rack)!, picture: boxes[paintNumber(paint)] ?? boxes[0]!, paint, lit: lit(id), ...(far === undefined ? {} : { gold: far }) }; }));
  }
  /** The pieces that are in the picture of her. */
  const stands = new Set<string>();
  /** Which of its kind this is: how many of them have a seat before its own. */
  const twinOf = (q: Part): Twin => ({ seat: q.seat ?? 0, nth: parts.filter((o) => o.what === q.what && o.seat !== undefined && o.seat < (q.seat ?? 0)).length });
  /** What her parts have left on her strip. What is only thought of stands there faintly. */
  function strip(bays: Bays): void {
    stands.clear(); for (const q of parts) { const im = q.seat === undefined || away(q) ? null : pieceIn(q.what ?? ''); if (im === null) continue; if (closed(q.id).in > 0) stands.add(q.id); piece(g, { at: seatAt(bays, q.seat!), picture: im, hide: gum, lit: q.id === MAYBE ? 0 : q.lit ?? 0, faint: q.id === MAYBE, ...closed(q.id), twin: twinOf(q) }); }
  }
  /** What is drawn in her and need not be here from the first; null: its picture is on its way, and she is drawn again when it is here. */
  const come = new Map<string, HTMLImageElement | null>();
  function drawn(at: string): HTMLImageElement | null {
    const had = come.get(at); if (had !== undefined) return had; come.set(at, null);
    const im = new Image(); im.src = at; im.decode().then(() => { come.set(at, im); void anew(); }, (e: unknown) => console.warn('a picture in her did not come', e)); return null;
  }
  /** The piece of a part, once it is here. */
  const pieceIn = (what: string): HTMLImageElement | null => drawn(pieceOf(what));
  /** A bay is lit from within, behind her ribs, and its edge takes the light (asked for so, 2026-12-23). */
  function lamped(g: CanvasRenderingContext2D): void {
    const { floor, up, h: H } = F.hold;
    for (const l of glows) if (l.on > 0.01) { g.globalCompositeOperation = 'lighter'; const lit = g.createRadialGradient(l.x, floor - up * H * 0.45, 8, l.x, floor - up * H * 0.45, LAMP.r * 1.15); lit.addColorStop(0, `rgba(${LAMP.css},${0.62 * l.on})`); lit.addColorStop(0.5, `rgba(${LAMP.css},${0.30 * l.on})`); lit.addColorStop(1, `rgba(${LAMP.css},0)`); g.fillStyle = lit; g.fillRect(l.x - LAMP.r * 1.2, floor - up * H - 14, LAMP.r * 2.4, up * H + 20); g.globalCompositeOperation = 'source-over'; }
  }
  /** What is lit of her: her containers behind her ribs, and the ribs. */
  function shine(): void {
    if (glow.width !== canvas.width || glow.height !== canvas.height) { glow.width = canvas.width; glow.height = canvas.height; }
    const d = canvas.width / Math.max(1, w); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, glow.width, glow.height); r.setTransform(k * d, 0, 0, k * d, ox * d, oy * d);
    let held = false;
    for (const [id, n] of lit) { const p = id.startsWith('box:') ? places.get(id) : undefined; if (p === undefined) continue; const bare = bared(p); if (bare <= 0) continue; held = true; r.globalAlpha = n * bare; const [a, b] = p.half!; r.drawImage(boxes[paintNumber(boxPaint(Number(id.slice(4)), racks))] ?? boxes[0]!, p.x - a + 1, p.y - b + 1, 2 * a - 2, 2 * b - 2); r.fillStyle = 'rgba(255,222,160,.30)'; r.fillRect(p.x - a + 1, p.y - b + 1, 2 * a - 2, 2 * b - 2); r.strokeStyle = '#ffd27a'; r.lineWidth = 4; r.strokeRect(p.x - a + 3, p.y - b + 3, 2 * a - 6, 2 * b - 6); }
    if (held) { r.globalAlpha = 1; r.globalCompositeOperation = 'destination-out'; r.drawImage(bright, 0, 0, F.w, F.h); r.globalCompositeOperation = 'source-over'; }
    for (const [id, n] of lit) { const rib = id.startsWith('rib:') ? ribs[Number(id.slice(4))] : undefined; if (rib !== undefined) { r.globalAlpha = n; r.drawImage(rib.picture, rib.left, 0); } }
  }
  /** They light up and go out within a sixth of a second. */
  function kindle(at: number): void {
    let is = false;
    for (const id of new Set([...lit.keys(), ...Object.keys(want)])) { const to = want[id] ?? 0, n = lit.get(id) ?? 0, d = to - n; if (d === 0) continue; is = true; const now = Math.abs(d) <= at ? to : n + Math.sign(d) * at; if (now > 0) lit.set(id, now); else lit.delete(id); }
    if (is && seen()) { shine(); leaves(); }
  }
  /** Her mouth and her lamps go to where they were told to be, a little each picture. */
  const ease = (): void => {
    const go = (from: number, to: number): number => (still || Math.abs(to - from) < 0.012 ? to : from + (to - from) * 0.2);
    gape = go(gape, gapes);
    for (const l of lamps) { const at = nearestBay((l.x - ox) / k); if (l.on > 0 && !glows.some((q) => q.x === at)) glows.push({ x: at, on: 0 }); }
    glows = glows.map((q) => ({ x: q.x, on: go(q.on, Math.max(0, ...lamps.filter((l) => nearestBay((l.x - ox) / k) === q.x).map((l) => l.on))) }));
    const goes = gape !== gapes || glows.some((q) => !lamps.some((l) => l.on === q.on && nearestBay((l.x - ox) / k) === q.x) && q.on > 0);
    glows = glows.filter((q) => q.on > 0 || lamps.some((l) => l.on > 0 && nearestBay((l.x - ox) / k) === q.x));
    paint(); eases = goes ? requestAnimationFrame(ease) : 0;
  };
  /** Told twice in one breath, she is drawn once. */
  const anew = (): Promise<void> => (soon ??= Promise.resolve().then(paint));
  /** How hard what her hands hold pulls at her. */
  let pulled = 0;
  /** Where the page has shifted her just now: a slow heave, and the swing of a blow; dead, she drifts off from the eye (asked for so, 2026-12-23), smaller, and a little turned. */
  const shift = (): Spot & { readonly s: number; readonly turn: number } => { if (still) return { x: 0, y: 0, s: 1, turn: 0 }; const t = performance.now() / 1000, age = t - blow.t, hit = age < 1.4 ? Math.min(26, 5 + blow.harm) * Math.exp(-age * 4) * Math.sin(age * 15 + 0.4) : 0, gone = dead === 'goes' || dead === 'lies' ? drifts(null, t - died, dead === 'lies' || left !== null ? 0 : 1, false) : null, u = innerWidth / 1728;
    if (gone !== null && (dead === 'lies' || left !== null)) { const since = left === null ? 99 : (t - left.t) / 0.8, yet = (1 + since) * Math.exp(-since), [mx, my] = middle(); return { x: (gone.aside ?? 0) * u * (1 - yet) + ((left?.x ?? mx) - mx) * yet, y: gone.down * u * (1 - yet) + ((left?.y ?? my) - my) * yet, s: 1 + ((left?.long ?? F.w * k) / (F.w * k) - 1) * yet, turn: gone.tilt }; }
    return { x: hit * 0.3 + 9 * pulled * u + (gone?.aside ?? 0) * u, y: hit - 13 * pulled * u + (gone?.down ?? 0) * u + (view?.is === 'whole' && gone === null ? 2.5 * Math.sin(t * 0.7) : 0), s: 1 / (1 + (gone?.far ?? 0)), turn: gone?.tilt ?? 0.011 * pulled }; };
  /** Where a place of the window is that goes with her: she turns and shrinks about her middle. */
  const moved = (x: number, y: number, { s, turn, ...o }: ReturnType<typeof shift>): Spot => { const [mx, my] = middle(), c = s * Math.cos(turn), z = s * Math.sin(turn); return { x: mx + o.x + (x - mx) * c - (y - my) * z, y: my + o.y + (x - mx) * z + (y - my) * c }; };
  const middle = (): readonly [number, number] => [ox + (F.w / 2) * k, oy + (F.h / 2) * k];
  const seen = (): boolean => view !== null && k > 0 && canvas.dataset['her'] === 'here';
  if (!still) { let was = '', then = 0; const move = (): void => { requestAnimationFrame(move); if (host.style.visibility === 'hidden') return; const { x, y, s, turn } = shift(), now = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${s === 1 && turn === 0 ? '' : ` rotate(${turn.toFixed(4)}rad) scale(${s.toFixed(4)})`}`; if (now !== was) { if (s !== 1 || turn !== 0) for (const c of sheets) c.style.transformOrigin = middle().map((q) => `${q.toFixed(1)}px`).join(' '); for (const c of sheets) c.style.transform = now; was = now; if (eye !== null) { if (s !== 1 || turn !== 0) eye.canvas.style.transformOrigin = middle().map((q, i) => `${(q - parseFloat(i === 0 ? eye.canvas.style.left : eye.canvas.style.top)).toFixed(1)}px`).join(' '); eye.canvas.style.transform = now; } } eye?.step(performance.now() / 1000); eyes?.step(); const t = performance.now(); kindle((t - then) / 160); then = t; slide(); }; move(); }
  /** `rack:` and its number, whatever is in it: it is counted as the containers are, from the stern. */
  /** Where a blow at this rib ends that nothing stops: at the foot of the rib, over her strip. */
  const meets = (rib: number): Place | undefined => { if (F.bays === undefined) return undefined; const { x, y, high } = F.wounds[rib]!; return { x, y: y - high / 2 - ENDS, r: 30 }; };
  /** The free hide over that place: between the two hatches beside it, from her strip up to the eye over it, or to her back. */
  const blows = (rib: number): Place | undefined => {
    if (F.bays === undefined) return undefined; const { x, y, high } = F.wounds[rib]!, [left, right] = postOf(F.bays, x), eyes = (F.eyes?.watch ?? []).filter((pane) => pane.some(([at]) => at > left && at < right)).flat().map(([, at]) => at).filter((at) => at < y - high / 2);
    const top = Math.max((line[Math.round(x)] ?? 0) + 6, ...eyes.map((at) => at + 4)), foot = y - high / 2 - 3; return { x: (left + right) / 2, y: (top + foot) / 2, r: 30, half: [(right - left) / 2 + RIM, (foot - top) / 2] };
  };
  /** In an open hold the place of a rack that is empty is where a container would stand that came into it. */
  const rackOf = (id: string): Place => { const n = Math.max(0, Number(id.slice(5))); return F.bays !== undefined ? took(boxesIn(F.bays, [...new Set([...stowed(true), n])].sort((a, b) => a - b)).get(n)!) : ribRack(n); };
  const ribRack = (n: number): Place => berth(Math.floor((n * F.hold.up * F.hold.across) / Math.max(racks, F.hold.up * F.hold.across)));
  /** The number of a wound stands on it, and nothing of that is wider than the foot of the rib: beside it stand pieces (asked for so, 2026-12-23). */
  const bleeds = (rib: number): Place => { const { x, y, wide, high } = F.wounds[rib]!; return F.bays === undefined ? { x, y, r: 30 } : { x, y: y + BLEEDS, r: 30, half: [wide / 2, high / 2] }; };
  /** What is held before this rib hangs there: before the open bay beside it. */
  const front = (rib: number): Place | undefined => (F.bays === undefined ? undefined : { ...frontOf(F.bays, rib), r: 30 });
  /** Her belly under this rib. */
  const belly = (rib: number): Place | undefined => { const { x } = F.wounds[rib]!, y = F.bays?.at[rib]!.belly; return y === undefined ? undefined : { x, y, r: 6 }; };
  /** `arm:2/5`: where the third of five arms leaves her over her back, and `under:2/5` where it does so under her. */
  /** Where she is open her arms stand on the posts between her bays, as cranes do; else they are spread evenly (asked for so, 2026-12-23). */
  const posts = F.bays?.roots.above ?? [];
  const footOf = (i: number, many: number, low_ = false): Place => { if (!low_ && allOpen && many <= posts.length) return { ...posts[Math.floor(((i + 0.5) * posts.length) / many)]!, r: 26 }; const x = footAt(i, many, low_ ? 'under' : 'back') * F.w; return { x, y: low_ ? (low[Math.round(x)] ?? F.h) : back(x / F.w)[1], r: 26 }; };
  const stem = (id: string): Place => { const [what, at] = id.split(':') as [string, string], [i, many] = at.split('/').map(Number) as [number, number]; return footOf(i, many, what === 'under'); };
  /** Her great eye, where she has panes. */
  const pane = (): Place | undefined => { const all = F.eyes?.side[0]; if (all === undefined) return undefined; const xs = all.map(([x]) => x), ys = all.map(([, y]) => y), [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; return { x: (l + r) / 2, y: (t + b) / 2, r: Math.max(r - l, b - t) / 2 }; };
  const place: Answers['place'] = (id, level = false) => { const s = !seen() ? undefined : id === 'eye' ? pane() : id.startsWith('rack:') ? rackOf(id) : id.startsWith('hatch:') ? (() => { const h = hatches.find((q) => q.id === id); return h === undefined ? undefined : took(h.room); })() : id.startsWith('seat:') ? (F.bays === undefined ? undefined : took(seatAt(F.bays, Number(id.slice(5))))) : id.startsWith('meets:') ? meets(Number(id.slice(6))) : id.startsWith('bleeds:') ? bleeds(Number(id.slice(7))) : id.startsWith('blows:') ? blows(Number(id.slice(6))) : id.startsWith('front:') ? front(Number(id.slice(6))) : id.startsWith('belly:') ? belly(Number(id.slice(6))) : /^(arm|under):.*\//.test(id) ? stem(id) : places.get(id); if (s === undefined) return null; const at = { x: ox + s.x * k, y: oy + s.y * k }; const wide = s.half === undefined ? {} : { wide: 2 * s.half[0] * k, high: 2 * s.half[1] * k }; if (level) return { ...at, r: s.r * k, ...wide }; const o = shift(); return { ...moved(at.x, at.y, o), r: s.r * k * o.s, ...wide }; };
  /** Her cargo on its way, on sheets of its own before her: they go with her as she heaves. */
  let cargo: Promise<Cargo> | null = null;
  const hauls = (bays: Bays): Promise<Cargo> => (cargo ??= cargoOn(host, glow, {
    has: (id) => (id.startsWith('box:') ? shows.has(Number(id.slice(4))) : stands.has(id)),
    place: (id) => {
      const q = parts.find((o) => o.id === id), p = !seen() ? undefined : id.startsWith('box:') ? standing(bays).get(Number(id.slice(4))) : q?.seat === undefined ? undefined : { ...seatAt(bays, q.seat), deck: true }; if (p === undefined) return null;
      return { x: ox + p.x * k, y: oy + p.y * k, wide: p.wide * k, high: p.high * k, deck: p.deck, deep: id.startsWith('box:') ? 0 : FOOT * p.high * k };
    },
    arm: ([i, among]) => { if (!seen()) return null; const p = footOf(i, among), rests = restOf('back', i, among, false); return { root: { x: ox + p.x * k, y: oy + p.y * k }, rests: { x: ox + (p.x + rests.x * F.w) * k, y: oy + (p.y + rests.y * F.w) * k }, palm: palmOf(among) * F.w * k }; },
    look: (id) => { if (!id.startsWith('box:')) { const q = parts.find((o) => o.id === id); return q?.what === undefined ? null : { piece: pieceOf(q.what), twin: twinOf(q) }; } const paint = boxPaint(Number(id.slice(4)), racks); return { picture: boxes[paintNumber(paint)] ?? boxes[0]!, paint }; }, dot: () => k,
    back: (x) => oy + back((x - ox) / k / F.w)[1] * k,
    sinks: (id, how) => { const { [id]: was, ...others } = sinks; if (how === null && was === undefined) return; if (how !== null) fresh.add(id); sinks = how === null ? others : { ...others, [id]: how }; void anew(); },
  }).then((it) => { sheets.push(...it.sheets); return it; }));
  return {
    haul: async (what) => (F.bays === undefined || still ? null : (await hauls(F.bays)).haul(what)),
    place, coming: () => canvas.dataset['her'] === 'coming', canvas: () => canvas,
    under(x) { if (!seen()) return null; const o = shift(), t = clamp((x - o.x - ox) / (F.w * k), 0.12, 0.80), [X, Y] = back(t); return { ...moved(ox + X * k, oy + (Y + 6) * k, o), nx: 0, ny: -1, tone: 0 }; },
    pick(x, y) { if (!seen()) return null; let best: string | null = null, near = 1; for (const id of places.keys()) { if (id.startsWith('rib:')) continue; const c = place(id)!, half = places.get(id)!.half, far = half !== undefined ? Math.max(Math.abs(c.x - x) / k / half[0], Math.abs(c.y - y) / k / half[1]) : Math.hypot(c.x - x, c.y - y) / Math.max(12, c.r * 1.1); if (far < near) { near = far; best = id; } } return best; },
    paint: (box) => (box.startsWith('box:') ? boxPaint(Number(box.slice(4)), racks) : null),
    async tell(what: Told) {
      if (what.lights !== undefined) { want = what.lights; if (still) { kindle(1); slide(); } if (Object.keys(what).length === 1) return; }
      if (what.hatches !== undefined || what.open !== undefined) { asked = what.hatches ?? asked; allOpen = what.open ?? allOpen; if (still) slide(); if (Object.keys(what).every((q) => q === 'hatches' || q === 'open')) return; }
      if (what.pulled !== undefined) { pulled = what.pulled; if (Object.keys(what).length === 1) return; }
      if (what.sees !== undefined) { eye?.sees(what.sees?.all ?? what.sees?.near ?? what.sees?.ships?.[0]?.at ?? null); eyes?.sees(what.sees); if (still) eye?.step(performance.now() / 1000); if (Object.keys(what).length === 1) return; }
      if (what.view !== undefined) { if (dead === 'goes' && view !== null) { const o = shift(), [mx, my] = middle(); left = { x: mx + o.x, y: my + o.y, long: F.w * k * o.s, t: performance.now() / 1000 }; } view = what.view; }
      if (what.parts !== undefined) { const had = new Set(parts.map((q) => q.id)), stood = seen() && parts.length > 0 ? new Set(seated().filter((q) => !away(q)).map((q) => q.id)) : null; if (!still && F.bays !== undefined && had.size > 0 && seen()) for (const q of what.parts) if (q.seat !== undefined && q.id !== MAYBE && /* one that an arm carries over is out of sight until it is set in, and has no movement of its own */ !away(q) && !had.has(q.id)) { joined.set(q.id, performance.now() / 1000); fresh.add(q.id); } const before = new Set(stowed()), known = seen(); parts = what.parts; joins(stood); if (known && !still) stirred(before); if (joined.size > 0 && closes === 0) closes = requestAnimationFrame(close); } if (what.golden !== undefined) golden = what.golden; if (what.sinks !== undefined) sinks = what.sinks; if (what.racks !== undefined) empties = what.racks;
      for (const [rib, open] of Object.entries(what.wounds ?? {})) wounds[Number(rib)] = open;
      if (what.gapes !== undefined || what.lamps !== undefined) { gapes = what.gapes ?? gapes; lamps = what.lamps ?? lamps; if (view !== null && eases === 0) eases = requestAnimationFrame(ease); if (Object.keys(what).every((q) => q === 'gapes' || q === 'lamps')) return; }
      if (what.dead !== undefined && what.dead !== dead) { const t = performance.now() / 1000; if (what.dead === 'goes') { died = t; left = null; } else if (dead !== 'goes') { died = -99; left = null; } dead = what.dead; for (const c of sheets) if (c !== glow) dims(c, dead, still); if (eye !== null) dims(eye.canvas, dead, still); eyes?.dead(dead ?? null); }
      if (what.struck !== undefined) { if (what.struck !== null) { blow = { t: performance.now() / 1000, harm: what.struck.harm }; eyes?.struck(what.struck.at, what.struck.harm); } if (Object.keys(what).length === 1) return; }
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
  // This painting has its own light, and her belly is pale.
  if (F.bays !== undefined) { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, F.w, F.h); g.drawImage(her, 0, 0, F.w, F.h); over('multiply', g.createLinearGradient(0, F.h * 0.4, 0, F.h), [0, '#ffffff'], [0.4, '#e4cdda'], [1, '#8a6480']); g.globalCompositeOperation = 'destination-in'; g.drawImage(her, 0, 0, F.w, F.h); return; }
  over('multiply', g.createLinearGradient(0, F.h * 0.42, 0, F.h), [0, '#ffffff'], [0.45, '#a07f98'], [1, '#2a1230']);
  over('multiply', g.createLinearGradient(F.w * 0.70, 0, F.w, F.h * 0.4), [0, '#ffffff'], [1, '#8a6f8c']);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(her, 0, 0, F.w, F.h);
}

/** The openings between her ribs, by their middles: the lanes and those between them. */
const nearestBay = (x: number): number => { const xs = F.wounds.map((q) => q.x), all = F.bays !== undefined ? xs : xs.flatMap((a, i) => (i + 1 < xs.length ? [a, (a + xs[i + 1]!) / 2] : [a])); return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };

/** Her head, and all of her: with her mouth open her lower jaw hangs from its corner, and it is dark in there. */
function head(g: CanvasRenderingContext2D, her: HTMLCanvasElement, open: number): void {
  const line = F.mouth; if (line === undefined || open < 0.01) { g.drawImage(her, 0, 0, F.w, F.h); return; }
  const [hx] = line[0]!, t = GAPE * open, last = line.at(-1)!;
  const jaw = (): void => { g.beginPath(); for (const [x, y] of line) g.lineTo(x, y); g.lineTo(F.w + 4, last[1]); g.lineTo(F.w + 4, F.h + 4); g.lineTo(hx, F.h + 4); g.closePath(); };
  // Within: dark, and deep in it the red of her throat.
  const deep = g.createLinearGradient(hx, 0, last[0], 0); deep.addColorStop(0, '#4a1428'); deep.addColorStop(0.45, '#2b0a1b'); deep.addColorStop(1, '#14040f');
  g.fillStyle = deep; g.beginPath(); for (const [x, y] of line) g.lineTo(x - 5, y - 3); for (const [x, y] of [...line].reverse()) g.lineTo(x - 7, y + (x - hx) * t + 4); g.closePath(); g.fill();
  g.save(); g.beginPath(); g.rect(-4, -4, F.w + 8, F.h + 8); g.moveTo(...line[0]!); for (const [x, y] of line) g.lineTo(x, y); g.lineTo(F.w + 4, last[1]); g.lineTo(F.w + 4, F.h + 4); g.lineTo(hx, F.h + 4); g.closePath(); g.clip('evenodd'); g.drawImage(her, 0, 0, F.w, F.h); g.restore();
  g.save(); g.transform(1, t, 0, 1, 0, -hx * t); jaw(); g.clip(); g.drawImage(her, 0, 0, F.w, F.h); g.restore();
}
/** The light on the edge of the opening at `x`, for her own shape: made when first asked for. */
function edges(her: HTMLImageElement): (x: number) => HTMLCanvasElement {
  const had = new Map<number, HTMLCanvasElement>(), sheet = (): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = Object.assign(document.createElement('canvas'), { width: LAMP.r * 2, height: F.h }); return [c, c.getContext('2d')!]; };
  return (x) => {
    const old = had.get(x); if (old !== undefined) return old;
    const [hole, a] = sheet(), [rim, b] = sheet(), { floor, up, h } = F.hold, top = floor - up * h, put = (g: CanvasRenderingContext2D): void => g.drawImage(her, LAMP.r - x, 0, F.w, F.h);
    // What is open round there, then its light spread over what is not.
    a.fillStyle = '#000'; a.fillRect(0, top - 6, LAMP.r * 2, floor - top + 16); a.globalCompositeOperation = 'destination-out'; put(a);
    for (const [blur, on] of [[26, 0.55], [9, 0.85]] as const) { b.shadowColor = `rgba(${LAMP.css},${on})`; b.shadowBlur = blur; b.shadowOffsetX = 2000; b.drawImage(hole, -2000, 0); }
    b.shadowColor = 'transparent'; b.globalCompositeOperation = 'destination-in'; put(b);
    const near = b.createRadialGradient(LAMP.r, (top + floor) / 2, 30, LAMP.r, (top + floor) / 2, LAMP.r); near.addColorStop(0, '#000'); near.addColorStop(0.55, 'rgba(0,0,0,.8)'); near.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = near; b.fillRect(0, 0, LAMP.r * 2, F.h);
    had.set(x, rim); return rim;
  };
}
