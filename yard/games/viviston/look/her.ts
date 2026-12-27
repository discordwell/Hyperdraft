// Her, as she is painted: one picture whose openings are cut through, and behind them what she carries. She is drawn anew when something new is told, and stays; what moves her is the page, that shifts the picture.
import type { Answers, Her, Part, Told, View } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { type Dent, dented as withDents } from '../client/fight/bends.ts';
import { gold } from '../client/fight/gold.ts';
import { surges } from "../client/fight/runs.ts";
import { boxPaint, paintNumber } from '../client/racks.ts';
import { shortened } from '../client/short.ts';
import { seenFor } from '../client/first/stands.ts';
import { MAYBE } from '../client/her.ts';
import { BAYS, cargoIn, cradlesOf, cubiclesOf, IN_BAY, isMachine, SEATS } from '../rules/cubicles.ts';
import { skin } from '../painted/skin.ts';
import { dims, drifts } from '../ship/dead.ts';
import { backOf, clamp, has, hash, herBack, layer, type Painting, picture, pictureFirst, url } from './art.ts';
import { painting as asThere, whenSharp } from './softly.ts';
import { type Bays, cradleAt, frontOf, type Place as Stands, postOf, type Room, seatAt, standsAt } from './bays.ts';
import { LIFTS, plateOver, shutter } from './closed.ts';
import { broken, cradle, frame, grown, type Make } from './cubicle.ts';
import { AFTER, doors, grownAt, GULPS, gulpedAt, knockedAt, knocksFor, lasts, type Now, nowAt, settles, shades } from './doors.ts';
import { dips } from './hauled.ts';
import { HER as CRANES, rests as hangs } from './cranes.ts';
import { craneOf, edgeOf, onto } from './standing.ts';
import { FEET, footAt, palmOf, restOf } from './stand.ts';
import { newBody } from './dress.ts';
import { momentAt, NAPS, pace, rolling, rolls } from './rolls.ts';
import { eyeOn } from './eye.ts';
import { eyesOn } from './eyes.ts';
import { FOOT, machineOf, machinesOn, painted, type Piece, piece, pieceOf, type Twin } from './pieces.ts';
import { crossed } from './plus.ts';
import { opening } from '../client/move/pace.ts';
import { sound } from '../client/sound/mouth.ts';
import { hideOf, stow, type Stowed } from './stow.ts';
import { BELLY, FLANK as F, lies as laid, onBox } from './flank.ts';
import { type Cargo, cargoOn } from './cargo.ts';

/** At the foot of a rib a blow ends so far over her strip, and the number of its wound stands so far below the middle of that: one under the other, clear of the pieces to both sides (asked for so, 2026-12-23). */
const ENDS = 22, BLEEDS = 10;
/** The sign of a part that was made better is so high on the page, and stands at no piece that is less high than that. */
const SIGN = 10, SIGNED = 30;
/** So far apart, in dots of her picture, two arms stand on one post. */
const SHARE = 34;
/** Beside a wall stand the posts of the cubicles: on so much of them a number may stand too. */
const RIM = 6;
/** Seconds until the picture of a part that joins her is where it stands. */
const COMES = 0.5;
/** How long a bay takes to wake as a machine, in seconds. */
const WAKES = 0.7;
/** And after that until its foot touches her strip. */
const TOUCHES = 0.16;
/** Out of sight for now, or gone. */
const HIDDEN = 0.97;
/** How far her lower jaw goes down for each dot from the corner of her mouth, when it is open. */
const GAPE = 0.17;
/** The light in a bay: how far it reaches, in dots, and its colour. */
const LAMP = { r: 125, css: '255,178,84' };
/** So long what belongs to her may keep her waiting once her body is there, in ms. */
const SOON = 120;
type Place = { readonly x: number; readonly y: number; readonly r: number; /** Of a container and of a piece on her strip: half as wide and half as high as it is. */ readonly half?: readonly [number, number] };

export async function makeHer(host: HTMLElement, { still }: { readonly still: boolean }): Promise<Her> {
  const mine = backOf(host);
  // With her hold open what is in it is on a layer of its own, and what reaches into it on the next: her walls and the rim are before both.
  const deep = F.bays === undefined ? null : layer(host);
  /** The shade and the light in her that her doors make: soft, so it is drawn small. */
  const shaded = F.doors === undefined ? null : layer(host);
  const [canvas, g] = layer(host); canvas.dataset['her'] = 'coming';
  /** The doors over her back, before her hide: while they move nothing else of her is drawn. */
  const lids = F.doors === undefined && F.moments === undefined ? null : layer(host);
  // All that she is seen by is asked for at once, and only her own body is waited for: what else belongs to her comes into her as each picture is there, and nothing of a page that she is on holds her up (asked for so, 2026-12-24: on a slow line an event stood without her for six seconds).
  const blank = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), boxes: Painting[] = Array(6).fill(blank), cuts: Painting[] = [blank, blank];
  let leaves: Painting | null = null, /** the walls of her holds */ walls: Painting | null = null, /** her roofs and doors at four moments */ moments: (Painting | null)[] = (F.moments ?? []).map(() => null), /** how much slower they go this time */ slow = 1, /** three of her arms sleep on her */ naps = false, sheet: Painting | null = null, hide: Painting | null = null, arrives = (): void => undefined;
  /** Her hide without the posts in the middle of her bays, lit like the rest. */ let postless: HTMLCanvasElement | null = null;
  type Plate = NonNullable<typeof F.closed>['all'][number]; let plates = new Map<number, Plate & { readonly cells: { readonly rim: HTMLCanvasElement; readonly plate: HTMLCanvasElement } }>();
  /** What is still on its way into her and will be seen on her, and who waits until she is whole (asked for so, 2026-12-24: on the title a still picture of her stands until then). */
  const owed = new Map<string, () => boolean>(), waits: (() => void)[] = [], whole = (): boolean => ![...owed.values()].some((seen) => seen());
  const comes = async (name: string | undefined, takes: (im: Painting) => void, /** Whether she has anything that shows it: what does not comes behind the rest. */ seen?: () => boolean): Promise<void> => { if (name === undefined) return; owed.set(name, seen ?? (() => true)); try { const im = await (seen === undefined ? pictureFirst : picture)(name); takes(im); /* what is made out of it is made anew */ whenSharp(im, () => { takes(im); arrives(); }); } catch (e) { console.warn('a picture of hers did not come', e); } owed.delete(name); arrives(); };
  const body = pictureFirst(F.picture), rest = Promise.all([
    ...boxes.map((_, i) => comes(`box-${i}`, (im) => { boxes[i] = F.bays === undefined ? im : shortened(im, F.bays.box.high / F.bays.box.wide); })),
    ...['wound-small', 'wound-large'].map((name, i) => comes(F.bays !== undefined && has(`${name}-lit`) ? /* on her dark strip they are red from within */ `${name}-lit` : name, (im) => { cuts[i] = im; }, () => [...wounds, ...yet].some((o) => o > 0.01))),
    comes(F.postless, (im) => { hide = im; postless = null; }, () => machines.size > 0), comes(F.doors?.picture, (im) => { leaves = im; }), comes(F.inside, (im) => { walls = im; }), ...(F.moments ?? []).map((name, i) => comes(name, (im) => { moments[i] = im; })), comes(F.closed?.picture, (im) => { sheet = im; plates = new Map(); }),
  ]);
  const whale = await body; /* on a quick line all of it is there at once, and nothing is seen to come in */ await Promise.race([rest, new Promise((done) => setTimeout(done, SOON))]);
  const [glow, r] = layer(host), eyes = eyesOn(host, still, F), sheets = [canvas, glow, ...(deep === null ? [] : [deep[0]]), ...(lids === null ? [] : [lids[0]]), ...(shaded === null ? [] : [shaded[0]]), ...(eyes === null ? [] : [eyes.canvas])], lit = new Map<string, number>(); let want: Readonly<Record<string, number>> = {};
  const bright = document.createElement('canvas'), onBright = bright.getContext('2d', { willReadFrequently: true })!; bright.width = F.w; bright.height = F.h; light(onBright, whale); /* its dots are read at once: out of a graphics card that takes as long as all else together (measured 2026-12-23) */
  let rims = edges(whale); const eye = await eyeOn(host, still);
  /** What closes each cubicle that is not open yet, lit like the rest of her; and those that a find has just opened, and since when their plates go. */
  const lifting = new Map<number, number>();
  /** Makes what is made out of the pictures that have come since. */
  function made(): void {
    if (postless === null && hide !== null) { postless = Object.assign(document.createElement('canvas'), { width: F.w, height: F.h }); light(postless.getContext('2d')!, hide); }
    if (plates.size === 0 && sheet !== null) { const all = sheet; plates = new Map((F.closed?.all ?? []).map((q) => { const cell = (cut: typeof q.cut): HTMLCanvasElement => { const c = document.createElement('canvas'), [, , W, H] = cut, [x, y, wide, high] = q.at, on = c.getContext('2d')!; c.width = W; c.height = H; on.setTransform(W / wide, 0, 0, H / high, (-x * W) / wide, (-y * H) / high); light(on, all, [...cut, ...q.at]); return c; }; return [q.n, { ...q, cells: { rim: cell(q.cut), plate: cell(q.plate) } }] as const; })); }
  }
  made(); arrives = () => { made(); void anew(); };
  /** Her doors stand open: in a fight they are shut, and open everywhere else (asked for so, 2026-12-23). Since when they move; and how many racks she has, where she was told. */ let open = true, wants = true, moves: number | null = null, hold: number | null = null; /** Which of her containers stand in another cubicle than their own, or in a hand. */ let elsewhere: Readonly<Record<string, number | null>> = {};
  const doorsNow = (): Now => { const t = performance.now() / 1000; return { ...nowAt(!open, moves === null ? 99 : t - moves, F.doors ?? { still: [] }), ...(knocked.length === 0 ? {} : { knocked: knocked.map((q) => (q.lead === undefined ? knockedAt(q.leaf, q.harm, t - q.t) : gulpedAt(q.leaf, t - q.t, q.lead))).reduce((a, b) => a.map((n, i) => n + b[i]!)) }) }; };
  /** The leaves that were knocked in and are not still yet. */ let knocked: readonly { readonly leaf: number; readonly harm: number; readonly t: number; /** They rise for what she swallows, and have it in so many seconds. */ readonly lead?: number }[] = [];
  let gape = 0, gapes = 0, lamps: readonly { readonly x: number; readonly on: number }[] = [], glows: { x: number; on: number }[] = [], eases = 0;
  let empties = true, view: View | null = null, onWay: Told['drawn'] = null, parts: readonly Part[] = [], racks = 16, soon: Promise<void> | null = null, dead: Told['dead'] = null, k = 0, ox = 0, oy = 0, w = 0, h = 0;
  /** The racks whose containers are in the picture of her. */ let shows: ReadonlySet<number> = new Set();
  let sinks: Readonly<Record<string, number>> = {}, golden: Readonly<Record<string, number>> = {}, dented: Readonly<Record<string, readonly Dent[]>> = {}, blow: { readonly t: number; readonly harm: number; /** A blunt one: that way it pushed her, and for so many seconds she comes back. */ readonly push?: Spot & { readonly back: number } } = { t: -9, harm: 0 }, /* since when she drifts off, and where she was seen last, and when, before the page after it: from there she goes on, slower and slower, to where she lies (asked for so, 2026-12-23) */ died = -99, left: (Spot & { readonly long: number; readonly t: number }) | null = null; const wounds = [0, 0, 0, 0, 0], /** Those a blow will open as the turn ends. */ yet: number[] = [0, 0, 0, 0, 0], places = new Map<string, Place>();
  F.wounds.forEach(({ x, y }, i) => places.set(`rib:${i}`, { x, y, r: 30 }));
  const ribs = F.wounds.map(({ x }) => (F.bays === undefined ? lights(bright, x) : { get picture() { return rims(x); }, left: x - LAMP.r }));
  // What her skin is where an arm grows out of it, as she is lit.
  const dots = onBright.getImageData(0, 0, F.w, F.h).data;
  // Her outline is that of the small copy as well: only what she is painted with is made anew.
  whenSharp(whale, () => { onBright.globalCompositeOperation = 'source-over'; onBright.clearRect(0, 0, F.w, F.h); light(onBright, whale); rims = edges(whale); dots.set(onBright.getImageData(0, 0, F.w, F.h).data); void anew(); });
  if (mine === herBack) skin.at = (x, y) => { if (k <= 0) return F.skin; const X = Math.round(clamp((x - ox) / k, 0, F.w - 1)); let Y = Math.round(clamp((y - oy) / k, 0, F.h - 1)); while (Y < F.h * 0.4 && dots[(Y * F.w + X) * 4 + 3]! < 250) Y += 2; const i = ((Y + 6) * F.w + X) * 4; return dots[i + 3]! < 250 ? F.skin : [dots[i]! / 255, dots[i + 1]! / 255, dots[i + 2]! / 255]; };

  // The arms grow out of the line of her back as it is painted.
  const bare = Array.from({ length: F.w }, (_, X) => { const over = back(X / F.w)[1]; for (let Y = 0; Y < F.h; Y++) if (dots[(Y * F.w + X) * 4 + 3]! > 128) return /* over an open bay it goes on from wall to wall */ F.bays !== undefined && X > F.back[0]![0] && X < F.back.at(-1)![0] && (Y > over + 12 || /* a radio mast is no back of hers */ (F.moments !== undefined && Y < over)) ? over : Y; return null; });
  /** Her outline from her back to her belly, her openings with it. */
  const low = bare.map((top, X) => { if (top === null) return null; /* her doors are no part of this picture, and hang down farther */ if (F.moments !== undefined) return along(BELLY, X); for (let Y = F.h - 1; Y > top; Y--) if (dots[(Y * F.w + X) * 4 + 3]! > 128) return Y; return top; }), outline = new Path2D(); { const on = bare.flatMap((top, X) => (top === null ? [] : [X])); for (const X of on) outline.lineTo(X, bare[X]! + 1); for (const X of on.reverse()) outline.lineTo(X, low[X]! - 1); outline.closePath(); }
  /** Astern of her bays: the longest stretch in each column that is no part of her, between her flukes and what they grow from. */
  const through = bare.map((top, X): readonly [number, number] | null => { const low_ = low[X]; if (top === null || low_ == null || F.bays === undefined || X >= F.back[0]![0]) return null; let best: readonly [number, number] | null = null, from = -1; for (let Y = top; Y <= low_; Y++) { const on = dots[(Y * F.w + X) * 4 + 3]! > 128; if (!on && from < 0) from = Y; if (on && from >= 0) { if (Y - from > (best === null ? 2 : best[1] - best[0])) best = [from, Y]; from = -1; } } return best; });
  /** The same with her doors as they are now: shut they stand over her hide, and arms come up from behind them. */
  const lies = F.doors?.flat.map((q) => q.at[0] + q.cut[2] / 2) ?? [], armoured = bare.map((top, X) => { const l = F.armour; if (top === null || l === undefined || X < l[0]![0] || X > l.at(-1)![0]) return top; return Math.min(top, along(l, X)); });
  const lidAt = (X: number, shut = doorsNow().shut): number => clamp(shut[lies.reduce((a, x, i) => (Math.abs(x - X) < Math.abs(lies[a]! - X) ? i : a), 0)] ?? 0);
  const line = (X: number): number | null => { const top = bare[X], over = armoured[X]; return top == null || over == null ? null : moves === null ? (open ? top : over) : top + (over - top) * lidAt(X); };
  /* the stem of her tail: over her engines there is no hide for a foot */ mine.from = () => (seen() ? ox + (F.bays === undefined ? F.back[0]![0] : FEET.back.from * F.w) * k + shift().x : -Infinity);
  mine.at = (x) => { if (!seen()) return null; const o = shift(), X = (x - ox - o.x) / k, Y = line(Math.round(X)); return Y == null ? null : oy + Y * k + o.y; };

  if (F.bays !== undefined) mine.stands = true;
  const roots = F.bays === undefined ? [] : [...F.bays.roots.above.map((q, i) => ({ ...q, id: `above:${i}`, out: { x: 0, y: -1 } })), ...F.bays.roots.below.map((q, i) => ({ ...q, id: `below:${i}`, out: { x: 0, y: 1 } }))];
  mine.post = (x) => { if (!seen() || !open) return false; const X = (x - ox - shift().x) / k; return (F.bays?.roots.above ?? []).some((q) => /* two may share one */ Math.abs(q.x - X) < SHARE / 2 + 6) || /* on its way from one to the next it is as slender: broad, it ended in a ragged edge over her doors (2026-12-24) */ (F.bays?.at ?? []).some(({ storeys: [up] }) => Math.abs(up.x - X) < up.wide / 2); };
  mine.posts = (part) => (seen() && open ? (F.bays?.roots.above ?? []).map((q) => ox + (q.x + part * SHARE) * k + shift().x) : []);
  mine.root = (x, y) => { if (!seen() || roots.length === 0) return null; const o = shift(), X = (x - ox - o.x) / k, Y = (y - oy - o.y) / k, q = roots.reduce((a, b) => (Math.hypot(b.x - X, b.y - Y) < Math.hypot(a.x - X, a.y - Y) ? b : a)); return { x: ox + q.x * k + o.x, y: oy + q.y * k + o.y, wide: q.wide * k, out: q.out, id: q.id }; };
  mine.belly = (x) => { if (!seen()) return null; const o = shift(), Y = low[Math.round((x - ox - o.x) / k)]; return Y == null ? null : oy + Y * k + o.y; };

  let stood = '', silhouette: Path2D | null = null;
  mine.outline = () => {
    if (!seen()) return null; const o = shift(), shut = moves === null ? null : doorsNow().shut, key = shut === null ? `${open}` : shut.join(); if (silhouette !== null && key === stood) return { path: silhouette, x: ox + o.x, y: oy + o.y, k };
    const path = new Path2D(), under: (readonly [number, number])[] = []; let had = 0;
    bare.forEach((top, X) => {
      const over = armoured[X], foot = low[X], last = under.at(-1); if (top === null || over == null || foot == null) return; const y = shut === null ? (open ? top : over) : top + (over - top) * lidAt(X, shut);
      if (last === undefined) path.moveTo(X, y); else { /* where a fluke ends it goes straight down */ if (Math.abs(y - had) > 8) path.lineTo(X, had); if (Math.abs(foot - last[1]) > 8) under.push([X, last[1]]); path.lineTo(X, y); } had = y; under.push([X, foot]);
    });
    for (const [X, Y] of under.reverse()) path.lineTo(X, Y); path.closePath(); through.forEach((q, X) => { if (q !== null) path.rect(X, q[0], 1, q[1] - q[0]); }); stood = key; silhouette = path; return { path, x: ox + o.x, y: oy + o.y, k };
  };

  /** Rack 0 is by the stern, on the floor. */
  const berth = (rack: number): Place => { const { x, floor, up, across, w: W, h: H } = F.hold, c = Math.min(across - 1, Math.floor(rack / up)), l = x + c * W, t = floor - ((rack % up) + 1) * H; return { x: l + W / 2, y: t + H / 2, r: H * 0.6, half: [W / 2, H / 2] }; };
  function lay(): void {
    for (const id of places.keys()) if (!id.startsWith('rib:')) places.delete(id);
    const box = parts.find((p) => p.id.startsWith('box:') && p.at !== undefined);
    if (hold !== null) racks = hold; else if (box !== undefined) racks = Math.max(1, Math.round((0.66 * (Number(box.id.slice(4)) + 0.5)) / (0.83 - box.at!)));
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
    if (F.bays !== undefined) { const all = cells(); all.forEach((c, n) => { if (c.is === 'shut' && !isMachine(all, Math.floor(n / IN_BAY), n % IN_BAY > 1)) places.set(`shut:${n}`, took(F.bays!.cubicles[n]!)); }); }
  }
  const took = (p: Room): Place => ({ x: p.x, y: p.y, r: Math.min(p.wide, p.high) * 0.6, half: [p.wide / 2, p.high / 2] });
  const away = (q: Part): boolean => (q.hurt ?? 0) >= HIDDEN;
  /** The parts that have a seat on her strip, from her tail on, without what is only thought of; and what her cubicles are with them (`rules/cubicles.ts`). */
  const seated = (): readonly Part[] => parts.filter((q) => q.seat !== undefined && q.id !== MAYBE).sort((a, b) => a.seat! - b.seat!), cells = (): ReturnType<typeof cubiclesOf> => cubiclesOf(racks, seated().length);
  /** Her containers, by their racks: all of them, or only those that are in their places now. */
  const stowed = (all = false): readonly number[] => parts.flatMap((q) => (q.kind === 'container' && q.id.startsWith('box:') && (all || (!away(q) && elsewhere[q.id] !== null)) ? [Number(q.id.slice(4))] : []));
  /** Her containers as they stand now, each in the cubicle that is its own by its number, also those that are away. */
  const standing = (bays: Bays, all = stowed(true)): ReadonlyMap<number, Stands> => { const own = cargoIn(racks, seated().length, Math.max(0, ...all.map((n) => n + 1))), out = BAYS * IN_BAY + cradlesOf(racks); return new Map(all.map((n) => [n, standsAt(bays, elsewhere[`box:${n}`] ?? own[n] ?? /* more than she has racks for */ out + Math.max(0, n - own.length))])); };
  /** The halves of her bays that have become machines, from her tail on: the parts in each, and whose make it is. */
  const halves = () => { const those = seated(); return machinesOn(racks, those.map((q) => q.what ?? '')).map((m) => ({ ...m, parts: m.parts.map((n) => those[n]!) })); };
  /** Her back so far along her, 0 the end of her stern. */
  function back(t: number, l = F.back): readonly [number, number] { const x = t * F.w; return [x, along(l, x)]; }
  function aim(): void {
    if (view === null) return; w = innerWidth; h = innerHeight; if (view.is === 'whole') { ({ x: ox, y: oy, k } = laid(view.at, view.long)); return; }
    k = (view.most * 3 * view.near) / F.w; const p = places.get(view.part); ox = view.at.x - (p?.x ?? F.w / 2) * k; oy = view.at.y - (p?.y ?? F.h / 2) * k;
  }
  /** How she lies on her sheets: where she is, or while she goes from page to page as large as she is seen just then (`client/move/travels.ts`). */
  const onSheet = (): { readonly x: number; readonly y: number; readonly k: number } => (onWay == null ? { x: ox, y: oy, k } : laid(onWay.at, onWay.long));
  function paint(): void {
    soon = null; if (view === null) return; aim(); lay(); const on = onSheet();
    const d = Math.min(2, Math.max(1, devicePixelRatio));
    for (const [c, q] of [[canvas, g] as const, ...(deep === null ? [] : [deep])]) { if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(on.k * d, 0, 0, on.k * d, on.x * d, on.y * d); q.imageSmoothingQuality = 'high'; }
    if (F.bays !== undefined && deep !== null) inside(deep[1], F.bays); else ribbed(); shows = new Set(stowed());
    head(g, bright, gape); if (F.bays !== undefined) before(g, F.bays); lidded();
    for (const l of glows) if (l.on > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = l.on; g.beginPath(); g.rect(l.x - LAMP.r, 0, LAMP.r * 2, F.h); g.clip(); g.drawImage(rims(l.x), l.x - LAMP.r, 0); g.restore(); }
    if (F.bays !== undefined) strip(F.bays);
    // A wound lies askew as it is painted, 520 dots from end to end, and gapes the more the worse it is. From about 12 on it is torn wide open, a picture of its own (asked for so, 2026-12-23).
    g.save(); g.clip(outline); /* a very large one ran past her belly (asked for so, 2026-12-23) */ [...yet.map((o, i) => ({ o: o > wounds[i]! + 0.01 ? o : 0, i, dark: true })), ...wounds.map((o, i) => ({ o, i, dark: false }))].forEach(({ o, i, dark }) => { if (o > 0.01) { const { x, y, wide: most } = (F.cuts ?? F.wounds)[i]!, /* in an open hold it runs up from below her strip to over it, and leaves the pieces beside it free (asked for so, 2026-12-23) */ up = F.bays !== undefined, wide = clamp((o - 0.9) / 0.1); cuts.map((cut, n) => (dark ? unopened(n) : cut)).forEach((cut, n) => { const seen = n === 0 ? 1 - wide : wide, gapes = up ? (n === 0 ? 0.9 + 0.7 * o : 1) : n === 0 ? 1.3 + 1.3 * o : 1.25, s = Math.min((76 + 96 * o + 34 * wide) / 520, up ? (most * /* for the moment in which it tears */ Math.max(1, o)) / (cut.height * gapes) : 1); if (seen <= 0) return; g.save(); g.translate(x, y); if (up) g.rotate(-1.36); g.scale(s, s * gapes); /* a crack like lightning with branches, never an oval with a slit in it (asked for so, 2026-12-23) */ g.globalAlpha = seen; g.drawImage(cut, -cut.width / 2, -cut.height / 2); g.restore(); }); } }); g.restore();
    for (const q of parts) { const s = q.lit && q.kind !== 'container' && /* what is only thought of has a lamp */ glows.length === 0 ? places.get(q.id) : undefined; if (s === undefined) continue; g.lineWidth = 3 / k; g.strokeStyle = `rgba(255,214,140,${0.9 * (q.lit ?? 0)})`; g.beginPath(); g.arc(s.x, s.y, s.r * 1.25, 0, 7); g.stroke(); }
    canvas.dataset['her'] = 'here'; eye?.lies(on.x, on.y, on.k); eye?.step(performance.now() / 1000); eyes?.lies(on.x, on.y, on.k, w, h); shine();
    if (whole()) for (const done of waits.splice(0)) done();
  }
  /** A wound that no blow has opened yet: the same crack, dark, with a dull edge that is seen on her strip. */
  const darks: (readonly [of: Painting, dark: HTMLCanvasElement] | undefined)[] = [];
  function unopened(n: number): Painting {
    const cut = cuts[n]!, had = darks[n]; if (had !== undefined && had[0] === cut) return had[1];
    const flat = (tone: string): HTMLCanvasElement => { const c = Object.assign(document.createElement('canvas'), { width: cut.width, height: cut.height }), q = c.getContext('2d')!; q.drawImage(cut, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = tone; q.fillRect(0, 0, c.width, c.height); return c; };
    const c = Object.assign(document.createElement('canvas'), { width: cut.width, height: cut.height }), q = c.getContext('2d')!, edge = flat('#8a2238'), deep = flat('#12020c');
    for (let k = 0; k < 8; k++) q.drawImage(edge, 5 * Math.cos((k * Math.PI) / 4), 5 * Math.sin((k * Math.PI) / 4)); q.drawImage(deep, 0, 0);
    darks[n] = [cut, c]; return c;
  }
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
  const close = (): void => { const t = performance.now() / 1000; for (const [id, at] of joined) if (t > at + COMES + 0.85) joined.delete(id); for (const [n, at] of lifting) if (t > at + LIFTS) lifting.delete(n); closes = 0; paint(); if (joined.size + lifting.size > 0 && closes === 0) closes = requestAnimationFrame(close); };
  /** A find has opened some: their plates go. More than one find opens at once is another run. */
  const opens = (was: number | null, is: number): void => { if (still || opening() === 0 || was === null || is <= was || is > was + 2 || !seen()) return; const before = cubiclesOf(was, seated().length), after = cubiclesOf(is, seated().length), t = performance.now() / 1000; for (const n of plates.keys()) if (before[n]!.is === 'shut' && after[n]!.is !== 'shut') lifting.set(n, t); if (lifting.size > 0) { sound.sits(); if (closes === 0) closes = requestAnimationFrame(close); } };
  /** Her hide where a piece goes into it. */
  const gum = hideOf(F.strip ?? F.skin), rose = hideOf(F.tones?.pale ?? F.skin);
  /** The parts that were set in just now; and the half bays that became machines by one of them, and since when: such a one wakes, warm at first, when its last piece is in (asked for so, 2026-12-23). */
  const fresh = new Set<string>(), woke = new Map<string, number>();
  /** Those of them whose foot has not touched her yet: with that each is heard, and a machine as it begins to wake (asked for so, 2026-12-23). */
  const unheard = new Set<string>(), touches = (id: string): void => { if (closed(id).in > 0 && unheard.delete(id)) { sound.sits({ after: joined.has(id) ? 1000 * TOUCHES : 0 }); /* and its machine, which waited for it */ if (closes === 0) closes = requestAnimationFrame(close); } };
  const woken = (n: string, trio: readonly Part[]): number => { const now = performance.now() / 1000; if (trio.some((q) => fresh.has(q.id))) { for (const q of trio) fresh.delete(q.id); if (!woke.has(n)) sound.bay(machineOf(trio.map((q) => q.what ?? ''))); if (!still) woke.set(n, now); } const since = woke.get(n); if (since === undefined) return 1; const how = clamp((now - since) / WAKES); if (how >= 1) woke.delete(n); else if (closes === 0) closes = requestAnimationFrame(close); return how; };
  if (!still && F.bays !== undefined) addEventListener('pointerdown', () => { if (joined.size + lifting.size > 0) { joined.clear(); lifting.clear(); void anew(); } }, { capture: true });
  /** The picture of this container as it stands there: one that held a blow is dented (asked for so, 2026-12-24). */
  const boxOf = (id: string): Painting => {
    const n = paintNumber(boxPaint(Number(id.slice(4)), racks)), im = boxes[n] ?? boxes[0]!, dents = dented[id]; if (dents === undefined || F.bays === undefined) return im;
    const { wide, high } = F.bays.box, of = `${n} ${JSON.stringify(dents)}`, had = bent.get(id); if (had?.of === of) return had.picture;
    const picture = withDents(wide, high, (g) => g.drawImage(im, -wide / 2, -high / 2, wide, high), dents); bent.set(id, { of, picture }); return picture;
  };
  const bent = new Map<string, { readonly of: string; readonly picture: HTMLCanvasElement }>();
  /** What she carries, in her open hold. */
  function inside(b: CanvasRenderingContext2D, bays: Bays): void {
    const all = standing(bays), lit = (id: string): number => parts.find((q) => q.id === id)?.lit ?? 0, those = seated();
    if (walls !== null) b.drawImage(walls, 0, 0, F.w, F.h);
    lamped(b);
    b.save(); b.clip(outline); /* in her last bay a wall ran past her belly */ const runs = new Set<string>();
    for (const { bay, low, parts: its, picture: at, mirrored } of halves()) {
      if (its.some((q) => away(q) || closed(q.id).shut < 1 || /* its picture is still on its way: the machine woke before the piece was there */ unheard.has(q.id))) continue;
      const im = drawn(url(at)); if (im === null) continue; const room = bays.at[bay]!.storeys[low ? 0 : 1], wakes = woken(`${bay} ${low}`, its); runs.add(`${bay} ${low}`);
      b.globalAlpha = wakes; painted(b, room, im, { low, mirrored }); b.globalAlpha = 1; if (wakes === 1) continue;
      // It is warm as it wakes.
      const { x, y, wide } = room, warm = b.createRadialGradient(x, y, 4, x, y, wide * 0.7); warm.addColorStop(0, `rgba(${LAMP.css},${0.7 * Math.sin(Math.PI * wakes)})`); warm.addColorStop(1, `rgba(${LAMP.css},0)`); b.globalCompositeOperation = 'lighter'; b.fillStyle = warm; b.fillRect(x - wide / 2, y - wide / 2, wide, wide); b.globalCompositeOperation = 'source-over';
    }
    machines = runs;
    cells().forEach((c, n) => {
      const low = n % IN_BAY > 1, room = bays.cubicles[n]!; if (runs.has(`${Math.floor(n / IN_BAY)} ${low}`)) return;
      if (c.is === 'part') { const q = those[c.part]; if (q !== undefined && !away(q)) /* pale above as well: in the colour of her upper half it was not seen */ grown(b, room, rose, n, clamp(closed(q.id).shut)); }
      else if (c.is === 'broken') broken(b, room, n);
    });
    b.restore();
    for (let i = 0; i < cradlesOf(racks); i++) cradle(b, cradleAt(bays, BAYS * IN_BAY + i), makeOf(i), gum);
    stow(b, stowed().map((rack): Stowed => { const id = `box:${rack}`, paint = boxPaint(rack, racks), far = golden[id]; return { at: all.get(rack)!, picture: boxOf(id), paint, lit: lit(id), ...(far === undefined ? {} : { gold: far }) }; }));
  }
  /** The halves of her bays that are drawn as machines, by their bay and whether it is the lower one. */
  let machines: ReadonlySet<string> = new Set();
  /** The first find that opens cubicles is of Melk steel, the next of Bitaxi ivory, and so on: two of each. */
  const makeOf = (nth: number): Make => (Math.floor(nth / 2) % 2 === 0 ? 'melk' : 'bitaxi');
  /** What is before her hide: no post stands before a machine, the hide over what is not open yet, and the frames of a find: it parts over the frame that stands there now. */
  function before(g: CanvasRenderingContext2D, bays: Bays): void {
    for (let bay = 0; bay < BAYS; bay++) for (const low of [false, true]) if (postless !== null && machines.has(`${bay} ${low}`)) { const q = bays.at[bay]!.storeys[low ? 0 : 1], x = q.x - q.wide / 2 - 10, y = q.y - q.high / 2 - (low ? 4 : 30), wide = q.wide + 20, high = q.high + (low ? 14 : 38); g.clearRect(x, y, wide, high); g.drawImage(postless, x, y, wide, high, x, y, wide, high); }
    const all = cells(), found = [0, 1, 2, 3].flatMap((bay) => (bay > 0 ? [bay * IN_BAY + 3] : []));
    found.forEach((n, i) => { const c = bays.cubicles[n]!; if (all[n]!.is === 'hers') frame(g, { x: c.x, y: c.y, wide: c.wide + 9, high: c.high + 9 }, makeOf(i)); });
    /* a body without a picture of them has a shutter there, drawn: bare, they were taken for free ones (2026-12-26) */ if (F.closed === undefined) all.forEach((c, n) => { if (c.is === 'shut' && !machines.has(`${Math.floor(n / IN_BAY)} ${n % IN_BAY > 1}`)) shutter(g, bays.cubicles[n]!); });
    const now = performance.now() / 1000; for (const [n, q] of plates) { const since = lifting.get(n); if (!machines.has(`${Math.floor(n / IN_BAY)} true`) && (all[n]!.is === 'shut' || since !== undefined)) plateOver(g, q.cells, q, since === undefined ? 0 : clamp((now - since) / LIFTS)); }
  }
  /** The doors over her back as they are now, and what they make of the light in her. */
  function lidded(): void {
    if (lids !== null && F.moments !== undefined && F.bays !== undefined) {
      if (moments.some((im) => im === null) || k <= 0) return; const [c, q] = lids, on = onSheet(), t = moves === null ? 99 : performance.now() / 1000 - moves, d = canvas.width / Math.max(1, w); if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(on.k * d, 0, 0, on.k * d, on.x * d, on.y * d); q.imageSmoothingQuality = 'high'; rolls(q, moments as Painting[], F.wounds, F.wounds[0]!.x - F.wounds[1]!.x, (i, low) => (naps && !low && NAPS.includes(i) ? 0 : momentAt(open, i, t, slow)), F.wounds[0]!.y, F.bays.roots.above.map((r) => r.y).toReversed(), F.w, F.h);
      if (naps) { const im = F.naps === undefined ? null : drawn(url(F.naps)); if (im !== null) q.drawImage(im, 0, 0, F.w, F.h); } return;
    }
    if (lids === null || shaded === null || deep === null || leaves === null || F.doors === undefined || F.bays === undefined || k <= 0) return; const now = doorsNow(), on = onSheet(), { width, height } = canvas;
    for (const [[c, q], fine] of [[lids, 1], [shaded, 0.5]] as const) { const W = Math.round(width * fine), H = Math.round(height * fine), d = W / Math.max(1, w); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(on.k * d, 0, 0, on.k * d, on.x * d, on.y * d); q.imageSmoothingQuality = 'high'; }
    doors(lids[1], leaves, F.doors, now, 1 / on.k); shades(shaded[1], deep[0], F.bays.at.toReversed().map(({ storeys: [low, high] }) => [high, low] as const), now);
  }
  /** Somebody who sees her sees them move, and hears it; nothing waits for them, and a page that shows no movement has them at once and hears the lock alone. Else they are as they should be. */
  function goes(to: boolean, swings: Told['swings'] = true): void {
    wants = to; if (to === open || /* dead she has nobody who opens them */ (to && dead != null)) return; open = to; moves = null; if (swings === false || lids === null || !seen() || document.hidden || host.style.visibility === 'hidden') return;
    if (still) return void (swings === true && sound.doors(!open, { all: true }));
    // Nothing of hers is carried through a door that falls.
    if (!open) void cargo?.then((it) => it.ends());
    const from = moves = performance.now() / 1000; if (F.moments !== undefined) slow = pace(); if (swings !== 'unheard') sound.doors(!open);
    const run = (): void => { if (moves !== from) return; if (performance.now() / 1000 > from + (F.moments === undefined ? lasts(!open) + AFTER : rolling(slow))) moves = null; lidded(); if (moves !== null) requestAnimationFrame(run); }; run();
  }
  /** The leaf over that place is knocked in, and springs back. */
  function knocks(at: Pick<Spot, 'x'>, harm: number, t: number, lead?: number): void {
    if (still || open || lids === null || lies.length === 0 || k <= 0) return; const X = (at.x - ox) / k, leaf = lies.reduce((a, x, i) => (Math.abs(x - X) < Math.abs(lies[a]! - X) ? i : a), 0); const runs = knocked.length > 0; knocked = [...knocked, { leaf, harm, t, ...(lead === undefined ? {} : { lead }) }]; if (runs) return;
    const run = (): void => { const now = performance.now() / 1000; knocked = knocked.filter((q) => now < q.t + (q.lead === undefined ? knocksFor(q.harm) : GULPS * q.lead)); lidded(); if (knocked.length > 0) requestAnimationFrame(run); }; run();
  }
  /** The pieces that are in the picture of her. */
  const stands = new Set<string>();
  /** Which of its kind this is: how many of them have a seat before its own. */
  const twinOf = (q: Part): Twin => ({ seat: q.seat ?? 0, nth: parts.filter((o) => o.what === q.what && o.seat !== undefined && o.seat < (q.seat ?? 0)).length });
  /** What her parts have left on her strip. What is only thought of stands there faintly. */
  function strip(bays: Bays): void {
    stands.clear(); for (const q of parts) { const im = q.seat === undefined || away(q) ? null : pieceIn(q.what ?? ''); if (im === null) continue; if (closed(q.id).in > 0) stands.add(q.id); touches(q.id); piece(g, { at: seatAt(bays, q.seat!), picture: im, hide: gum, lit: q.id === MAYBE ? 0 : q.lit ?? 0, faint: q.id === MAYBE, ...closed(q.id), twin: twinOf(q) }); }
    // One that was made better has its sign at the lower right of its piece, over the pieces beside it, and only where she is large enough that it can be read: not on a phone, and not beside a list (asked for so, 2026-12-24).
    for (const { id, seat, level = 0 } of parts) if (seat !== undefined && level > 0 && stands.has(id)) { const { x, y, wide, high } = seatAt(bays, seat); if (high * k < SIGNED) continue; g.save(); g.globalAlpha = (id === MAYBE ? 0.6 : 1) * closed(id).in; crossed(g, { x: x + wide / 2 - (4.5 * level) / k, y: y + high / 2 - 6 / k, high: SIGN / k, many: level }); g.restore(); }
  }
  /** What is drawn in her and need not be here from the first; null: its picture is on its way, and she is drawn again when it is here. */
  const come = new Map<string, Painting | null>();
  function drawn(at: string): Painting | null {
    const had = come.get(at); if (had !== undefined) return had; come.set(at, null);
    owed.set(at, () => true); asThere(at).then((im) => { come.set(at, im); whenSharp(im, () => void anew()); }, (e: unknown) => console.warn('a picture in her did not come', e)).then(() => { owed.delete(at); void anew(); }); return null;
  }
  /** The piece of a part, once it is here. */
  const pieceIn = (what: string): Painting | null => drawn(pieceOf(what));
  /** A bay is lit from within, behind her ribs, and its edge takes the light (asked for so, 2026-12-23). */
  function lamped(g: CanvasRenderingContext2D): void {
    const { floor, up, h: H } = F.hold;
    for (const l of glows) if (l.on > 0.01) { g.globalCompositeOperation = 'lighter'; const lit = g.createRadialGradient(l.x, floor - up * H * 0.45, 8, l.x, floor - up * H * 0.45, LAMP.r * 1.15); lit.addColorStop(0, `rgba(${LAMP.css},${0.62 * l.on})`); lit.addColorStop(0.5, `rgba(${LAMP.css},${0.30 * l.on})`); lit.addColorStop(1, `rgba(${LAMP.css},0)`); g.fillStyle = lit; g.fillRect(l.x - LAMP.r * 1.2, floor - up * H - 14, LAMP.r * 2.4, up * H + 20); g.globalCompositeOperation = 'source-over'; }
  }
  /** What is lit of her: her containers behind her ribs, and the ribs. */
  function shine(): void {
    if (glow.width !== canvas.width || glow.height !== canvas.height) { glow.width = canvas.width; glow.height = canvas.height; }
    const d = canvas.width / Math.max(1, w), on = onSheet(); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, glow.width, glow.height); r.setTransform(on.k * d, 0, 0, on.k * d, on.x * d, on.y * d);
    let held = false;
    for (const [id, n] of lit) { const p = id.startsWith('box:') ? places.get(id) : undefined; if (p === undefined) continue; held = true; r.globalAlpha = n; const [a, b] = p.half!; r.drawImage(boxOf(id), p.x - a + 1, p.y - b + 1, 2 * a - 2, 2 * b - 2); /* not where it is dented */ r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(255,222,160,.30)'; r.fillRect(p.x - a + 1, p.y - b + 1, 2 * a - 2, 2 * b - 2); r.globalCompositeOperation = 'source-over'; r.strokeStyle = '#ffd27a'; r.lineWidth = 4; r.strokeRect(p.x - a + 3, p.y - b + 3, 2 * a - 6, 2 * b - 6); }
    if (held) { r.globalAlpha = 1; r.globalCompositeOperation = 'destination-out'; r.drawImage(bright, 0, 0, F.w, F.h); r.globalCompositeOperation = 'source-over'; }
    for (const [id, n] of lit) { const rib = id.startsWith('rib:') ? ribs[Number(id.slice(4))] : undefined; if (rib !== undefined) { r.globalAlpha = n; r.drawImage(rib.picture, rib.left, 0); } }
  }
  /** They light up and go out within a sixth of a second. */
  function kindle(at: number): void {
    let is = false;
    for (const id of new Set([...lit.keys(), ...Object.keys(want)])) { const to = want[id] ?? 0, n = lit.get(id) ?? 0, d = to - n; if (d === 0) continue; is = true; const now = Math.abs(d) <= at ? to : n + Math.sign(d) * at; if (now > 0) lit.set(id, now); else lit.delete(id); }
    if (is && seen()) shine();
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
  /** She runs something down: when she meets it, how long she drew back before that, and how far she goes (asked for so, 2026-12-24). */
  let runs = { at: -9, lead: 1, far: 0 };
  const surge = (t: number): number => runs.far * surges(t - runs.at, runs.lead);
  /** How hard what her hands hold pulls at her. */
  let pulled = 0;
  /** What was set down on her last: when, and how far she goes down under it. */
  let load = { t: -9, deep: 0 };
  /** Where the page has shifted her just now: a slow heave, and the swing of a blow; dead, she drifts off from the eye (asked for so, 2026-12-23), smaller, and a little turned. */
  type Shift = Spot & { readonly s: number; readonly turn: number };
  const shift = (): Shift => {
    if (still) return { x: 0, y: 0, s: 1, turn: 0 };
    // Asked for some thousand times in a picture, one place of hers after the other: for two thousandths of a second it is the same, unless something happens to her.
    const t = performance.now() / 1000, by = [blow, moves, open, dead, died, left, view, load, pulled, runs, w, k]; if (shifted !== null && t >= shifted.t && t - shifted.t < 0.002 && by.every((q, i) => q === shifted!.by[i])) return shifted.is;
    const is = shiftsAt(t); shifted = { t, by, is }; return is;
  };
  let shifted: { readonly t: number; readonly by: readonly unknown[]; readonly is: Shift } | null = null;
  const shiftsAt = (t: number): Shift => { const age = t - blow.t, hit = blow.push === undefined && age < 1.4 ? Math.min(26, 5 + blow.harm) * Math.exp(-age * 4) * Math.sin(age * 15 + 0.4) : 0, falls = moves === null || open ? 0 : settles(t - moves), gone = dead === 'goes' || dead === 'lies' ? drifts(null, t - died, dead === 'lies' || left !== null ? 0 : 1, false) : null, /* as wide as it was when she was laid out: to ask the window for it lays out the page, some hundred times in a picture */ u = w / 1728, /* a blunt blow pushes all of her away from it, at once, and she comes back, the slower the heavier it was (asked for so, 2026-12-23) */ shoved = blow.push === undefined || age > 6 * blow.push.back ? 0 : u * Math.min(22, 6 + 0.8 * blow.harm) * (1 - Math.exp(-age / 0.02)) * Math.exp(-age / blow.push.back);
    if (gone !== null && (dead === 'lies' || left !== null)) { const since = left === null ? 99 : (t - left.t) / 0.8, yet = (1 + since) * Math.exp(-since), [mx, my] = middle(); return { x: (gone.aside ?? 0) * u * (1 - yet) + ((left?.x ?? mx) - mx) * yet, y: gone.down * u * (1 - yet) + ((left?.y ?? my) - my) * yet, s: 1 + ((left?.long ?? F.w * k) / (F.w * k) - 1) * yet, turn: gone.tilt }; }
    return { x: hit * 0.3 + shoved * (blow.push?.x ?? 0) + 9 * pulled * u + surge(t) + (gone?.aside ?? 0) * u, y: hit + shoved * (blow.push?.y ?? 0) + load.deep * u * dips(t - load.t) + falls - 13 * pulled * u + (gone?.down ?? 0) * u + (view?.is === 'whole' && gone === null ? 2.5 * Math.sin(/* from where her picture lay */ seenFor() * 0.7) : 0), s: 1 / (1 + (gone?.far ?? 0)), turn: gone?.tilt ?? 0.011 * pulled }; };
  /** Where a place of the window is that goes with her: she turns and shrinks about her middle. */
  const moved = (x: number, y: number, { s, turn, ...o }: ReturnType<typeof shift>): Spot => { const [mx, my] = middle(), c = s * Math.cos(turn), z = s * Math.sin(turn); return { x: mx + o.x + (x - mx) * c - (y - my) * z, y: my + o.y + (x - mx) * z + (y - my) * c }; };
  const middle = (): readonly [number, number] => [ox + (F.w / 2) * k, oy + (F.h / 2) * k];
  const seen = (): boolean => view !== null && k > 0 && canvas.dataset['her'] === 'here';
  if (!still) { let was = '', then = 0; const move = (): void => { requestAnimationFrame(move); if (host.style.visibility === 'hidden') return; const { x, y, s, turn } = shift(), now = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${s === 1 && turn === 0 ? '' : ` rotate(${turn.toFixed(4)}rad) scale(${s.toFixed(4)})`}`; if (now !== was) { if (s !== 1 || turn !== 0) for (const c of sheets) c.style.transformOrigin = middle().map((q) => `${q.toFixed(1)}px`).join(' '); for (const c of sheets) c.style.transform = now; was = now; if (eye !== null) { if (s !== 1 || turn !== 0) eye.canvas.style.transformOrigin = middle().map((q, i) => `${(q - parseFloat(i === 0 ? eye.canvas.style.left : eye.canvas.style.top)).toFixed(1)}px`).join(' '); eye.canvas.style.transform = now; } } eye?.step(performance.now() / 1000); eyes?.step(); const t = performance.now(); kindle((t - then) / 160); then = t; }; move(); }
  /** `rack:` and its number, whatever is in it: it is counted as the containers are, from the stern. */
  /** Where a blow at this rib ends that nothing stops: at the foot of the rib, over her strip. */
  const meets = (rib: number): Place | undefined => { if (F.bays === undefined) return undefined; const { x, y, high } = F.wounds[rib]!; return { x, y: y - high / 2 - ENDS, r: 30 }; };
  /** The free hide over that place: between the two bays beside it, from her strip up to the eye over it, or to her back. */
  const blows = (rib: number): Place | undefined => {
    if (F.bays === undefined) return undefined; const { x, y, high } = F.wounds[rib]!, [left, right] = postOf(F.bays, x), eyes = (F.eyes?.watch ?? []).filter((pane) => pane.some(([at]) => at > left && at < right)).flat().map(([, at]) => at).filter((at) => at < y - high / 2);
    const top = Math.max((bare[Math.round(x)] ?? 0) + 6, ...eyes.map((at) => at + 4)), foot = y - high / 2 - 3; return { x: (left + right) / 2, y: (top + foot) / 2, r: 30, half: [(right - left) / 2 + RIM, (foot - top) / 2] };
  };
  /** In an open hold the place of a rack that is empty is where a container would stand that came into it. */
  const rackOf = (id: string): Place => { const n = Math.max(0, Number(id.slice(5))); return F.bays !== undefined ? took(standing(F.bays, [...stowed(true), n]).get(n)!) : ribRack(n); };
  const ribRack = (n: number): Place => berth(Math.floor((n * F.hold.up * F.hold.across) / Math.max(racks, F.hold.up * F.hold.across)));
  /** The number of a wound stands on it, and nothing of that is wider than the foot of the rib: beside it stand pieces (asked for so, 2026-12-23). */
  const bleeds = (rib: number): Place => { const { x, y, wide, high } = (F.cuts ?? F.wounds)[rib]!; return F.bays === undefined ? { x, y, r: 30 } : { x, y: y + BLEEDS, r: 30, half: [wide / 2, high / 2] }; };
  /** What is held before this rib hangs there: before the open bay beside it. */
  /** and as wide as its bay */ const front = (rib: number): Place | undefined => { const high = F.bays?.at[rib]?.storeys[1]; return F.bays === undefined || high === undefined ? undefined : { ...frontOf(F.bays, rib), r: 30, half: [high.wide / 2, high.high / 2] }; };
  /** Her belly under this rib. */
  const belly = (rib: number): Place | undefined => { const { x } = F.wounds[rib]!, y = F.bays?.at[rib]!.belly; return y === undefined ? undefined : { x, y, r: 6 }; };
  /** `arm:2/5`: where the third of five arms leaves her over her back, and `under:2/5` where it does so under her. */
  /** Where she is open her arms stand on the posts between her bays, as cranes do, two side by side on one where there are more of them; else they are spread evenly. As her doors rise or fall each goes from the one place to the other (asked for so, 2026-12-23). */
  const posts = F.bays?.roots.above ?? [];
  const onPost = (i: number, many: number): Spot => { const on = (n: number): number => Math.min(posts.length - 1, Math.floor(((n + 0.5) * posts.length) / many)), with_ = Array.from({ length: many }, (_, n) => n).filter((n) => on(n) === on(i)), { x, y } = posts[on(i)]!; return { x: x + (Math.max(0, with_.indexOf(Math.floor(i))) - (with_.length - 1) / 2) * SHARE, y }; };
  const footOf = (i: number, many: number, low_ = false): Place => {
    const x = footAt(i, many, low_ ? 'under' : 'back') * F.w; if (low_) return { x, y: low[Math.round(x)] ?? F.h, r: 26 };
    const y = line(Math.round(x)) ?? back(x / F.w)[1], stands = posts.length === 0 ? 0 : moves === null ? Number(open) : 1 - lidAt(x); if (stands === 0) return { x, y, r: 26 };
    const on = onPost(i, many); return { x: x + (on.x - x) * stands, y: y + (on.y - y) * stands, r: 26 };
  };
  const stem = (id: string): Place => { const [what, at] = id.split(':') as [string, string], [i, many] = at.split('/').map(Number) as [number, number]; return footOf(i, many, what === 'under'); };
  /** Her great eye, where she has panes. */
  const pane = (): Place | undefined => { const all = F.eyes?.side[0]; if (all === undefined) return undefined; const xs = all.map(([x]) => x), ys = all.map(([, y]) => y), [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; return { x: (l + r) / 2, y: (t + b) / 2, r: Math.max(r - l, b - t) / 2 }; };
  const place: Answers['place'] = (id, level = false) => { const s = !seen() ? undefined : id === 'eye' ? pane() : id.startsWith('rack:') ? rackOf(id) : id.startsWith('cubicle:') ? (F.bays === undefined ? undefined : took(standsAt(F.bays, Number(id.slice(8))))) : id.startsWith('seat:') ? (F.bays === undefined ? undefined : took(seatAt(F.bays, Number(id.slice(5))))) : id.startsWith('meets:') ? meets(Number(id.slice(6))) : id.startsWith('bleeds:') ? bleeds(Number(id.slice(7))) : id.startsWith('blows:') ? blows(Number(id.slice(6))) : id.startsWith('front:') ? front(Number(id.slice(6))) : id.startsWith('belly:') ? belly(Number(id.slice(6))) : /^(arm|under):.*\//.test(id) ? stem(id) : places.get(id); if (s === undefined) return null; const at = { x: ox + s.x * k, y: oy + s.y * k }; const wide = s.half === undefined ? {} : { wide: 2 * s.half[0] * k, high: 2 * s.half[1] * k }; if (level) return { ...at, r: s.r * k, ...wide }; const o = shift(); return { ...moved(at.x, at.y, o), r: s.r * k * o.s, ...wide }; };
  /** How the painting of her cranes lies in the window, where they stand on her. */
  const painting = (): { readonly k: number; readonly x: number; readonly y: number } | null => (posts.length === 0 || !open || !seen() ? null : { k: k * CRANES.k, x: ox + CRANES.x * k, y: oy + CRANES.y * k });
  /** Her cargo on its way, on sheets of its own before her: they go with her as she heaves. */
  let cargo: Promise<Cargo> | null = null;
  const hauls = (bays: Bays): Promise<Cargo> => (cargo ??= cargoOn(host, glow, {
    has: (id) => (id.startsWith('box:') ? shows.has(Number(id.slice(4))) : id.startsWith('cubicle:') ? [...shows].some((n) => elsewhere[`box:${n}`] === Number(id.slice(8))) : stands.has(id)),
    place: (id) => {
      const q = parts.find((o) => o.id === id), p = !seen() ? undefined : id.startsWith('box:') ? standing(bays).get(Number(id.slice(4))) : id.startsWith('cubicle:') ? standsAt(bays, Number(id.slice(8))) : q?.seat === undefined ? undefined : { ...seatAt(bays, q.seat), deck: true }; if (p === undefined) return null;
      return { x: ox + p.x * k, y: oy + p.y * k, wide: p.wide * k, high: p.high * k, deck: p.deck, deep: q?.seat === undefined ? 0 : FOOT * p.high * k };
    },
    arm: ([i, among]) => { if (!seen()) return null; const p = footOf(i, among), rests = restOf('back', among), root = { x: ox + p.x * k, y: oy + p.y * k }, palm = palmOf(among) * F.w * k, lies = painting(); if (lies !== null) { const n = craneOf(i, among); return { root, rests: onto(lies, edgeOf(hangs(n))), palm, crane: { n, lies } }; } return { root, rests: { x: ox + (p.x + rests.x * F.w) * k, y: oy + (p.y + rests.y * F.w) * k }, palm, crane: null }; },
    look: (id) => { if (!id.startsWith('box:')) { const q = parts.find((o) => o.id === id); return q?.what === undefined ? null : { piece: pieceOf(q.what), twin: twinOf(q) }; } const paint = boxPaint(Number(id.slice(4)), racks); return { picture: boxes[paintNumber(paint)] ?? boxes[0]!, paint }; }, dot: () => k,
    back: (x) => oy + back((x - ox) / k / F.w)[1] * k,
    sinks: (id, how) => { const { [id]: was, ...others } = sinks; if (how === null && was === undefined) return; /* once, as it is on its way: told again with each step it woke its machine again */ if (how === 0) { fresh.add(id); unheard.add(id); } sinks = how === null ? others : { ...others, [id]: how }; void anew(); },
  }).then((it) => { sheets.push(...it.sheets); return it; }));
  return {
    cranes: painting,
    haul: async (what) => (F.bays === undefined || still ? null : (await hauls(F.bays)).haul(what)),
    whole: () => new Promise((done) => { waits.push(done); void anew(); }), place, coming: () => canvas.dataset['her'] === 'coming', canvas: () => canvas,
    under(x) { if (!seen()) return null; const o = shift(), t = clamp((x - o.x - ox) / (F.w * k), 0.12, 0.80), [X, over] = back(t), Y = line(Math.round(X)) ?? over; return { ...moved(ox + X * k, oy + (Y + 6) * k, o), nx: 0, ny: -1, tone: 0 }; },
    /* a fight begins with the doors that move: her old ones fall shut, her new ones open and stay so. Told the old way every step of a fight waited for good (2026-12-26). */
    falls: () => (open === (F.moments === undefined) ? 0 : moves === null ? Infinity : performance.now() / 1000 - moves),
    grown: (x) => (!open || moves === null || F.doors === undefined ? 1 : grownAt(performance.now() / 1000 - moves, (x - ox) / k, F.doors)),
    pick(x, y) { if (!seen()) return null; let best: string | null = null, near = 1; for (const id of places.keys()) { if (id.startsWith('rib:')) continue; const c = place(id)!, half = places.get(id)!.half, far = half !== undefined ? Math.max(Math.abs(c.x - x) / k / half[0], Math.abs(c.y - y) / k / half[1]) : Math.hypot(c.x - x, c.y - y) / Math.max(12, c.r * 1.1); if (far < near) { near = far; best = id; } } return best; },
    paint: (box) => (box.startsWith('box:') ? boxPaint(Number(box.slice(4)), racks) : null),
    async tell(what: Told) {
      if (what.lights !== undefined) { want = what.lights; if (still) kindle(1); if (Object.keys(what).length === 1) return; }
      if (what.naps !== undefined) naps = what.naps && F.naps !== undefined; if (what.stands !== undefined) elsewhere = what.stands; if (what.open === false) elsewhere = {};
      if (what.open !== undefined) goes(what.open, what.swings); if (what.hold !== undefined) { opens(hold, what.hold); hold = what.hold; }
      if (what.pulled !== undefined) { pulled = what.pulled; if (Object.keys(what).length === 1) return; }
      if (what.sees !== undefined) { eye?.sees(what.sees?.all ?? what.sees?.near ?? what.sees?.ships?.[0]?.at ?? null); eyes?.sees(what.sees); if (still) eye?.step(performance.now() / 1000); if (Object.keys(what).length === 1) return; }
      if (what.view !== undefined) { if (dead === 'goes' && view !== null) { const o = shift(), [mx, my] = middle(); left = { x: mx + o.x, y: my + o.y, long: F.w * k * o.s, t: performance.now() / 1000 }; } view = what.view; }
      if (what.drawn !== undefined) onWay = what.drawn;
      if (what.parts !== undefined) { const had = new Set(parts.map((q) => q.id)), /* one that an arm carries over is out of sight until it is set in, and has no movement of its own */ news = F.bays === undefined || had.size === 0 || !seen() ? [] : what.parts.filter((q) => q.seat !== undefined && q.id !== MAYBE && !away(q) && !had.has(q.id));
        if (/* when many have come, it is another page or another run */ news.length <= SEATS && opening() > 0) for (const { id } of news) { if (!still) joined.set(id, performance.now() / 1000); fresh.add(id); unheard.add(id); }
        parts = what.parts; if (joined.size > 0 && closes === 0) closes = requestAnimationFrame(close); } if (what.golden !== undefined) golden = what.golden; if (what.dented !== undefined) dented = what.dented; if (what.sinks !== undefined) sinks = what.sinks; if (what.racks !== undefined) empties = what.racks;
      if (what.comes !== undefined) what.comes.forEach((o, i) => { yet[i] = o; });
      for (const [rib, open] of Object.entries(what.wounds ?? {})) { wounds[Number(rib)] = open; /* it opens on the dark one, and that is gone when nothing of it looks out */ if (open >= yet[Number(rib)]! - 0.01) yet[Number(rib)] = 0; }
      if (what.gapes !== undefined || what.lamps !== undefined) { gapes = what.gapes ?? gapes; lamps = what.lamps ?? lamps; if (view !== null && eases === 0) eases = requestAnimationFrame(ease); if (Object.keys(what).every((q) => q === 'gapes' || q === 'lamps')) return; }
      if (what.dead !== undefined && what.dead !== dead) { const t = performance.now() / 1000; if (what.dead === 'goes') { died = t; left = null; } else if (dead !== 'goes') { died = -99; left = null; } dead = what.dead; for (const c of sheets) if (c !== glow) dims(c, dead, still); if (eye !== null) dims(eye.canvas, dead, still); eyes?.dead(dead ?? null); goes(wants); }
      if (what.dips !== undefined) { load = { t: performance.now() / 1000, deep: what.dips }; if (Object.keys(what).length === 1) return; }
      if (what.swallows !== undefined) knocks(what.swallows, 0, performance.now() / 1000, what.swallows.lead);
      if (what.runs !== undefined) { const { lead, far } = what.runs; runs = { at: performance.now() / 1000 + lead, lead, far }; if (Object.keys(what).length === 1) return; }
      if (what.struck !== undefined) { if (what.struck !== null) { const { at, harm, room = 9, push } = what.struck, t = performance.now() / 1000; blow = { t, harm, ...(push === undefined ? {} : { push: { ...push, back: Math.min(0.09 + 0.012 * harm, Math.max(0.05, room / 4)) } }) }; if (push !== undefined) knocks(at, harm, t); eyes?.struck(what.struck.at, what.struck.harm); } if (Object.keys(what).length === 1) return; }
      await anew();
    },
  };
}

/** How high this line is there, and beyond its ends as it goes on. */
function along(l: readonly (readonly [number, number])[], x: number): number { const i = l.findIndex((p) => p[0] >= x), at = i < 0 ? l.length - 1 : Math.max(1, i), [a, b] = [l[at - 1]!, l[at]!]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0])); }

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
function light(g: CanvasRenderingContext2D, her: Painting, /** a piece of a sheet, and where that lies on her */ piece?: readonly [number, number, number, number, number, number, number, number]): void {
  const put = (): void => (piece === undefined ? g.drawImage(her, 0, 0, F.w, F.h) : g.drawImage(her, ...piece));
  const over = (how: GlobalCompositeOperation, fill: CanvasGradient, ...stops: readonly (readonly [number, string])[]): void => { for (const [at, css] of stops) fill.addColorStop(at, css); g.globalCompositeOperation = how; g.fillStyle = fill; g.fillRect(0, 0, F.w, F.h); };
  put();
  over('soft-light', g.createRadialGradient(F.w * 0.36, -40, 40, F.w * 0.36, -40, F.w * 0.66), [0, 'rgba(255,226,196,.80)'], [1, 'rgba(255,226,196,0)']);
  // This painting has its own light, and her belly is pale.
  if (F.bays !== undefined) { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, F.w, F.h); put(); /* on her new body her shade is drawn */ if (!newBody) over('multiply', g.createLinearGradient(0, F.h * 0.4, 0, F.h), [0, '#ffffff'], [0.4, '#e4cdda'], [1, '#8a6480']); g.globalCompositeOperation = 'destination-in'; put(); return; }
  over('multiply', g.createLinearGradient(0, F.h * 0.42, 0, F.h), [0, '#ffffff'], [0.45, '#a07f98'], [1, '#2a1230']);
  over('multiply', g.createLinearGradient(F.w * 0.70, 0, F.w, F.h * 0.4), [0, '#ffffff'], [1, '#8a6f8c']);
  g.globalCompositeOperation = 'destination-in'; put();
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
function edges(her: Painting): (x: number) => HTMLCanvasElement {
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
