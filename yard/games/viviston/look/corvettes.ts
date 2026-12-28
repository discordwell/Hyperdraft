// The ships of the Melk, painted from the side, bow to the left and down: which is which is in ships.ts. The drawing of all ships goes on keeping its books (shields, shots), but does not show these.
import { type Painting, whenSharp } from './softly.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import type { Hull, Hulls } from '../client/fight/hulls-types.ts';
import type { Doing, Landing } from '../client/fight/strikes.ts';
import { reaches } from '../client/fight/quill.ts';
import { clamp, hash, herBack, picture, url } from './art.ts';
import { chains } from './chain.ts';
import { drinks, rubs } from './feeds.ts';
import { lights } from './light.ts';
import { inked } from './dress.ts';
import { chips, trails } from './ink-marks.ts';
import { deepOf, fitsIn, leftOf, paintBelow, paintFront, paintSawn, paintShip, paintWreck, QUIET, sagAt, slidOver, standing, type Stands, turnedBy } from './hull.ts';
import { paintMassed } from './massed.ts';
import { HAULED, hauledTo, HAULS, STANDS, TEARS } from './hauled.ts';
import { sealed, up } from './moves.ts';
import { AT_ONCE, bends, bentTo, BREAKS, BURSTS, COUGHS, CRACKS, DRIFTS, leaks, type Parting, parts, shovedAt, SINKS } from './parting.ts';
import { brokenOf, forPage, isBeaten, isPainted, type P, type Ship, shipOf, wholeOf } from './ships.ts';
import { lands, lasts, onWay, placeOf, slides, type Stone, type Trip } from './stone.ts';

/** How the bow hangs by itself. How large what is left of a ship is, against the ship: all of it crushed, or its bow alone. */
const TURN = -0.24, /** So it stands in her once it is down: its bow first. */ DOWN = -STANDS, CRUSHED = 0.64, BOW = 0.86, /** Seconds in which a ship comes out of another one. */ OUT = 0.6, /** How far round the root of its tine that lies under the plates of the bow. */ UNDER = 130;
const soft = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

/** `first`: the kinds that are there as the fight begins. */
export async function corvettesOn(over: HTMLCanvasElement, all: Hulls, first: readonly string[] = []): Promise<Hulls> {
  const had = new Map<string, Painting>(), /* what is left of a ship comes behind all that are whole: a shot is never so quick, but where the line is that slow it bursts without it */ blank = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }) as unknown as Painting, art = (name: string): Painting => had.get(name) ?? blank, g = over.getContext('2d')!, ready = new Set<string>(), asked = new Set<string>();
  /** One that only waits in the dark is painted once, and again when it is seen larger or smaller by a twentieth or its edge is another: there can be eight of them for a whole fight (asked for so, 2026-12-24). `EDGE`: room round its picture, in its own points. */
  /** One of Appeal's, white as his stone, painted once as it stands and again only when it stands otherwise: grey, contrast, brightness and four lines round it, anew for every picture and each over the whole page, left three pictures a second without a graphics card (four readers, 2026-12-27). */
  const whites = new Map<string, { readonly key: string; readonly dots: number; readonly im: HTMLCanvasElement }>();
  const waits = new Map<string, { readonly k: number; readonly edge: string; readonly dots: number; readonly im: HTMLCanvasElement }>(), EDGE = 70;
  // A ship waits for its own pictures and for nobody else's.
  const brings = async (kind: string): Promise<void> => {
    if (asked.has(kind)) return; asked.add(kind);
    const gets = (names: readonly string[]): Promise<unknown> => Promise.all(names.map(async (n) => { const im = await picture(n); had.set(n, im); whenSharp(im, () => { waits.clear(); whites.clear(); }); })); try { await gets(wholeOf(kind)); ready.add(kind); await gets(brokenOf(kind)); } catch (e) { console.warn(`no picture of ${kind}`, e); setTimeout(() => asked.delete(kind), 3000); }
  };
  const painted = first.filter(isPainted); for (const kind of painted) void brings(kind); await Promise.all(painted.flatMap(wholeOf).map((n) => picture(n).catch(() => undefined)));
  const room = new Map<string, number>(), born = new Map<string, Parting>(), seen = new Map<string, Hull>(), which = new Map<string, number>(), near = new Map<string, number>(), jaws = new Map<string, number>(), stowed = new Map<string, number>(), since = new Map<string, { readonly t: number; readonly from: Spot | null }>(); /** The perches under a ship: who sits there, who has flown, one after the other from the bow, and where each of them is. */ const roosts = new Map<string, { readonly lets: string; readonly flown: string[]; at: readonly Spot[] }>(); /** How far one has come to lie level that blocks for her, 0 to 1: a great one across all of her, any other small in its row; and how large each is by now. */ const sizes = new Map<string, number>(), level = new Map<string, number>(), wide = new Map<string, number>(); /** Whether one that can lose half of itself has. */ const halved = new Map<string, boolean>(); let parting: Parting[] = [], d = 1, shown = false, last = 0, clock = 0;
  const links = chains(), glow = lights(), mine = (q: Hull): boolean => isPainted(q.kind) && q.ghost !== true;
  // No two beside one another are the same.
  const ship = (q: Hull): Ship => { let n = which.get(q.id); /* as it comes it is still the one its outline was */ if (n === undefined) which.set(q.id, (n = (q.late === undefined ? /* half of one is painted as that was */ which.get(q.sawn?.off ?? '') : which.get(q.late.as)) ?? which.size)); const s = shipOf(q.kind, n)!; return s.half !== undefined && (q.wreck || q.hurt >= 0.5) ? s.half : s; };
  /** How large a flame is behind its engine, for how high the engine is. A ship is a little smaller where the next one stands close: its fires end before the numbers of that one (asked for so, 2026-12-23). */
  const FLAME = 0.8, wanted = (q: Hull): number => { const { w, long } = ship(q); return (q.r * (long.far + (long.held - long.far) * (near.get(q.id) ?? 0))) / w; }, stern = (q: Hull): number => { const s = ship(q); return Math.max(s.w - s.mid[0], ...s.fires.map(([x, , high]) => x - s.mid[0] + FLAME * high)); };
  const hangs = (q: Hull): number => { const { great, turn, level: flat } = ship(q); return flat === true ? 0 : great === undefined ? (turn ?? TURN) * (1 - 0.8 * (level.get(q.id) ?? 0)) : great.turn * (1 - 0.72 * (level.get(q.id) ?? 0)); };
  const size = (q: Hull): number => wanted(q) * (room.get(q.id) ?? 1), turned = (q: Hull): number => ship(q).level === true ? 0 : hangs(q) - 0.06 * (near.get(q.id) ?? 0) + /* so much weight tips slowly */ (ship(q).great === undefined ? 1 : 0.5) * q.lean;
  const put = (q: Hull, [x, y]: readonly [number, number]): Spot => { const s = ship(q), k = size(q), a = (x - s.mid[0]) * k, b = (y - s.mid[1]) * k, c = Math.cos(turned(q)), z = Math.sin(turned(q)); return { x: q.at.x + a * c - b * z, y: q.at.y + a * z + b * c }; };
  /** A place of the page in the dots of its picture. */
  const own = (q: Hull, p: Spot): P => { const s = ship(q), k = size(q), x = p.x - q.at.x, y = p.y - q.at.y, c = Math.cos(turned(q)), z = Math.sin(turned(q)); return [s.mid[0] + (x * c + y * z) / k, s.mid[1] + (y * c - x * z) / k]; };
  /** Where a ship is, in its own picture, one dot for `ROUGH` of its, with `ROUND` dots of room about it, as it stands in this way. What it has hung out before its bow is the ship as well. */
  const ROUGH = 4, ROUND = 60, laid = (s: Ship, how: Stands): { readonly xs: readonly number[]; readonly ys: readonly number[]; readonly there: (x: number, y: number) => boolean } => {
    const left = Math.min(0, s.bow[0]) - ROUND, wide = Math.ceil((s.w + ROUND - left) / ROUGH), high = Math.ceil(((s.high ?? 2 * s.mid[1]) + 100 + ROUND) / ROUGH), c = Object.assign(document.createElement('canvas'), { width: wide, height: high }), k = c.getContext('2d', { willReadFrequently: true })!; k.scale(1 / ROUGH, 1 / ROUGH); k.translate(-left, ROUND); paintShip(k, art, s, how);
    const { data } = k.getImageData(0, 0, wide, high), line = (n: number, from: number): number[] => Array.from({ length: n }, (_, i) => from + i * ROUGH); return { xs: line(wide, left), ys: line(high, -ROUND), there: (x, y) => { const i = Math.round((x - left) / ROUGH), j = Math.round((y + ROUND) / ROUGH); return i >= 0 && j >= 0 && i < wide && j < high && data[(j * wide + i) * 4 + 3]! > 110; } };
  };
  /** At rest. */
  const cut = new Map<Ship, ReturnType<typeof laid>>(), outlined = (s: Ship): ReturnType<typeof laid> => { const old = cut.get(s); if (old !== undefined) return old; const it = laid(s, QUIET); cut.set(s, it); return it; };
  /** From where to where it is painted, up and down, in each column of that, with its bow so far open: what lies between its spars is the ship as well, and so is the fire behind its engines. */
  const rims = new Map<Ship, Map<number, readonly (readonly [x: number, top: number, foot: number])[]>>(), rimOf = (s: Ship, open: number): readonly (readonly [x: number, top: number, foot: number])[] => {
    const its = rims.get(s) ?? new Map<number, ReturnType<typeof rimOf>>(), step = Math.round(clamp(open) * 4) / 4, old = its.get(step); if (old !== undefined) return old; const { xs, ys, there } = laid(s, { ...QUIET, open: step });
    const all = [...xs.flatMap((x) => { const on = ys.filter((y) => there(x, y)); return on.length === 0 ? [] : [[x, on[0]!, on.at(-1)!] as const]; }), ...s.fires.flatMap(([x, y, far]) => [0, 0.5, 1].map((u) => [x + u * far, y - 0.2 * far, y + 0.2 * far] as const))]; its.set(step, all); rims.set(s, its); return all;
  };
  /** How long a missile is, in dots of its picture. */
  const FLIES = 1006;
  /** Its blade opens until it points at the rib, and reaches it: the way there is a little longer or shorter than it is. */
  function unfolds(q: Hull, { hinge: [x, y], tip: [a, b] }: Extract<Ship['made'], { t: 'knife' }>, { p, to }: Doing): { readonly spins: number; readonly longer: number } {
    const [u, v] = own(q, to), rest = Math.atan2(b - y, a - x), turn = Math.atan2(v - y, u - x) - rest, way = ((turn % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), open = p.open ?? 0; return { spins: way * open, longer: 1 + (clamp(Math.hypot(u - x, v - y) / Math.hypot(a - x, b - y), 0.7, 1.5) - 1) * clamp(2 * open - 1) };
  }
  /** What it sends out, on its way to her or home. */
  function out(q: Hull): NonNullable<Stands['out']> | null {
    const { made, bow } = ship(q); if (made.t !== 'tool') return null; const { blow } = q;
    const how = blow != null && (blow.p.out ?? 0) > 0 ? { p: blow.p, to: blow.to } : blow == null && q.takes != null && made.grows !== true ? { p: q.takes.p, to: q.takes.at } : null, turn = how?.p.turn ?? 0;
    // The next one comes up from behind.
    if (how === null) { const late = blow?.p.late ?? 0; return late < 0.01 ? null : { at: [bow[0] + 330 * late, bow[1] + 46 * late], turn: 0, swings: 0, seen: 1 - late }; }
    const far = how.p.out ?? 0, to = own(q, how.to), x = to[0] - bow[0], y = to[1] - bow[1], arc = made.grows === true && blow != null && blow.t < 0 ? 0.32 * Math.sin(Math.PI * far) : 0, at: P = blow == null ? to : [bow[0] + x * far + y * arc, bow[1] + y * far - x * arc];
    // What hangs on no line flies: its middle goes the way, and it swings round that until its nose points at the rib.
    if (made.line === null) { const l = (made.flies ?? FLIES) / 2, a = Math.atan2(y, x) - Math.PI, whole = Math.atan2(Math.sin(a), Math.cos(a)) * 0.8, now = whole * clamp(far * 1.5) + turn, mx = l + (x + l * Math.cos(whole) - l) * far, my = (y + l * Math.sin(whole)) * far; return { at: far < 1 ? [bow[0] + mx - l * Math.cos(now), bow[1] + my - l * Math.sin(now)] : to, turn: now, swings: 0, seen: 1 - (blow?.p.gone ?? 0) }; }
    const [fx, fy] = made.strands[Math.floor(made.strands.length / 2)]?.[0] ?? at, a = Math.atan2(at[1] - fy, at[0] - fx) - Math.PI;
    return { at, turn: Math.atan2(Math.sin(a), Math.cos(a)) * clamp(far * 3) + turn, swings: 90 * turn, seen: 1 - (blow?.p.gone ?? 0) };
  }
  /** Of one blow on many bays: how far what strikes this one is on its way there, `sets` seconds before it lands. */
  const reached = ({ t }: Landing, sets: number, weight = 1.7): number => (t >= 0 ? 1 : clamp((t + sets) / sets) ** weight);
  const slid = (q: Hull): number => { const { made } = ship(q), rows = q.blow?.rows ?? []; return made.t !== 'fan' || rows.length < 2 ? 1 : slidOver(made, (rows[0]!.to.x - rows.at(-1)!.to.x) / size(q)); };
  /** The spars it shoots at her, one for each bay, and none across another. */
  const spears = (q: Hull): NonNullable<Stands['spears']> | null => {
    const { made } = ship(q); if (made.t !== 'spears' || q.blow == null || (q.blow.p.open ?? 0) < 0.01) return null; const { rows, p } = q.blow, [first, low, mid] = made.roots;
    if (made.neck !== undefined) {
      // One neck: it is at the first bay, draws back a little, and is at the next.
      const at = Math.max(0, rows.findIndex(({ t }) => t < 0.05)), n = rows.every(({ t }) => t >= 0.05) ? rows.length - 1 : at, next = rows[n], was = rows[n - 1]; if (next === undefined) return null; const goes = was === undefined ? 1 : soft(0.05, Math.max(0.09, was.t - next.t), was.t), a = own(q, (was ?? next).to), b = own(q, next.to);
      return [{ to: [a[0] + (b[0] - a[0]) * goes, a[1] + (b[1] - a[1]) * goes], out: (was === undefined ? (next.t < 0 ? reached(next, 0.2) : 1) : 1 - 0.3 * Math.sin(Math.PI * goes)) * (p.out ?? 1), aims: p.late ?? 0, root: first, thick: 1 + 0.25 * (q.how ?? 0) }];
    }
    return rows.map((it, i) => ({ to: own(q, it.to), out: (it.t < 0 ? reached(it, 0.2) : 1 + 0.008 * Math.sin(it.t * 60) * Math.exp(-it.t * 9)) * (p.out ?? 1), aims: p.late ?? 0, root: i === 0 ? first : i === rows.length - 1 ? low : mid, thick: 1 + 0.45 * (q.how ?? 0) }));
  };
  /** Its knives, one for each bay and none across another: through slots side by side, those that are nearest to the bays. Each draws back a little before it goes. */
  const knives = (q: Hull): NonNullable<Stands['knives']> | null => {
    const { made } = ship(q); if (made.t !== 'panes' || made.knife === undefined || q.blow == null || (q.blow.p.open ?? 0) < 0.01) return null; const { p } = q.blow, { slots } = made.knife, all = q.blow.rows.map((it) => ({ it, to: own(q, it.to) })).toSorted((a, b) => b.to[0] - a.to[0]);
    const slot = (from: number, i: number): P => slots[Math.min(from + i, slots.length - 1)]!, away = (from: number): number => all.reduce((sum, { to }, i) => sum + Math.abs(slot(from, i)[0] - to[0]), 0), first = slots.map((_, i) => i).slice(0, Math.max(1, slots.length - all.length + 1)).toSorted((a, b) => away(a) - away(b))[0]!;
    return all.map(({ it, to }, i) => { const on = reached(it, 0.15); return { to, slot: slot(first, i), swings: p.late ?? 0, out: (it.t < 0 ? on - 0.16 * soft(-0.4, -0.18, it.t) * (1 - on) : 1 + 0.008 * Math.sin(it.t * 60) * Math.exp(-it.t * 9)) * (p.out ?? 1) }; });
  };
  /** How whole each pane of a ship is by now: it cracks at once, and is whole again in the time in which that is heard (`pane.heals`, client/sound/glasshouse.ts). `gleamed`: when it was. */
  const HEALS = 0.42, GLEAMS = 0.45, gleamed = new Map<string, readonly number[]>();
  const glazed = new Map<string, readonly number[]>();
  function panes(q: Hull, now: number, dt: number, calm: boolean): void {
    const s = ship(q); if (s.made.t !== 'panes') return; const had = glazed.get(q.id);
    glazed.set(q.id, s.made.at.map((pane, i) => {
      const to = clamp(q.marks?.[i] ?? 1), was = had?.[i] ?? to, v = calm || to <= was ? to : Math.min(to, was + (0.5 * dt) / HEALS);
      if (was < 1 && v === 1 && !calm) { const all = [...(gleamed.get(q.id) ?? had?.map(() => -9) ?? [])]; all[i] = now; gleamed.set(q.id, all); } if (was >= 0.25 && v < 0.25 && !calm) parting.push({ ...AT_ONCE, s, hot: false, pane, at: q.at, turn: turned(q), k: size(q), t: now, lasts: BURSTS, seed: hash(`${q.id} ${i}`) }); return v;
    }));
  }
  const gleams = (q: Hull, now: number): readonly number[] | null => { const all = gleamed.get(q.id)?.map((t) => clamp(1 - (now - t) / GLEAMS) ** 2) ?? []; return all.some((v) => v > 0) ? all : null; };
  /** It comes in as a bare frame. When it is as good as there its panes go home, three and three and three, and there is a wood behind each: at the moments at which they are heard (SETS in client/sound/glasshouse.ts), the first one so long after it was that near (asked for so, 2026-12-24). A press that cuts its coming short sets all of them at once. */
  const SETS = [0, 0.13, 0.25, 0.62, 0.74, 0.88, 1.26, 1.4, 1.56], NEAR = 0.2, FIRST = 0.14, homes = new Map<string, { readonly far: number; readonly from: number | null }>();
  function home(q: Hull, now: number, calm: boolean): readonly number[] | null {
    const had = homes.get(q.id) ?? { far: 0, from: calm || q.far === undefined ? -Infinity : null }, from = calm ? -Infinity : had.from ?? (q.far === undefined && had.far > 0.03 ? -Infinity : (q.far ?? 0) < NEAR ? now + FIRST : null); homes.set(q.id, { far: q.far ?? 0, from });
    return from !== null && now - from > SETS.at(-1)! ? null : SETS.map((at) => (from === null ? 0 : soft(at - FIRST, at, now - from)));
  }
  /** What a ship has on her as long as it is there (feeds.ts): how far that is out, and how plainly it is still seen once the ship is gone. */
  const fed = new Map<string, { q: Hull; /** Where it hangs when it does not strike. */ at: Spot; out: number; seen: number }>(), /** How much is in its tanks by now. */ drunk = new Map<string, number>();
  /** The tether from the ship that has it to where her hands haul, and on to where it is made fast in her: four strands and a clamp for every length, and the clamps go by as it is hauled in. Once it gives, both ends fly back to where they are fast (asked for so, 2026-12-23). */
  const ropes = new Map<string, { q: Hull; ends: readonly [Spot, Spot]; left: number; gives: number }>(), held = (q: Hull): boolean => q.rope?.from != null && !q.wreck && seen.get(q.rope.from) !== undefined && ship(seen.get(q.rope.from)!).tied !== undefined;
  function tethers(hulls: readonly Hull[], now: number, calm: boolean, dt: number): void {
    for (const q of hulls) if (held(q)) { const by = seen.get(q.rope!.from!)!, had = ropes.get(q.id), left = had === undefined || calm ? q.rope!.left : had.left + (q.rope!.left - had.left) * (1 - Math.exp(-dt * 4)); ropes.set(q.id, { q, ends: [put(by, ship(by).tied!), q.rope!.to], left, gives: 0 }); }
    for (const [id, it] of ropes) {
      if (!hulls.some((q) => q.id === id && held(q))) { it.gives += dt / 0.55; if (calm || it.gives >= 1) { ropes.delete(id); continue; } }
      // One bow from the ship by way of her hands into her back.
      const im = art('tether'), high = 0.15 * it.q.r, one = (im.width * high) / im.height, STEP = one / 3, [a, foot] = it.ends, mid = it.q.at, b = { x: foot.x, y: Math.max(foot.y, (herBack.at(foot.x) ?? foot.y) + 0.3 * high) }, c = { x: 2 * mid.x - (a.x + b.x) / 2, y: 2 * mid.y - (a.y + b.y) / 2 }, N = 40;
      const row = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, v = 1 - u; return { x: v * v * a.x + 2 * u * v * c.x + u * u * b.x, y: v * v * a.y + 2 * u * v * c.y + u * u * b.y, far: 0 }; }); row.forEach((p, i) => { if (i > 0) p.far = row[i - 1]!.far + Math.hypot(p.x - row[i - 1]!.x, p.y - row[i - 1]!.y); });
      const all = row[N]!.far, at = (far: number): Spot => { const i = Math.max(1, row.findIndex((p) => p.far >= far)), p = row[i - 1]!, n = row[i]!, u = clamp((far - p.far) / Math.max(1e-6, n.far - p.far)); return { x: p.x + (n.x - p.x) * u, y: p.y + (n.y - p.y) * u }; }, gone = it.gives ** 2, half = 0.5 * all * (1 - gone), went = (((-it.left * one) % one) + one) % one;
      g.filter = 'none'; g.globalAlpha = it.q.alpha * (1 - gone); g.setTransform(d, 0, 0, d, b.x * d, b.y * d); g.fillStyle = '#1d141c'; g.beginPath(); g.ellipse(0, 0, 0.8 * high, 0.34 * high, 0, 0, 7); g.fill(); g.strokeStyle = '#8b868d'; g.lineWidth = 0.16 * high; g.stroke();
      for (let n = -3; n * STEP + went < all; n++) {
        const from = Math.max(0, n * STEP + went), to = Math.min(all, (n + 1) * STEP + went); if (to <= from || (from > half && to < all - half)) continue; const p = at(from), e = at(to), k = im.width / one, x = ((((n % 3) + 3) % 3) * STEP + from - n * STEP - went) * k;
        g.setTransform(d, 0, 0, d, p.x * d, p.y * d); g.rotate(Math.atan2(e.y - p.y, e.x - p.x)); g.drawImage(im, x, 0, Math.min(im.width - x, (to - from) * k), im.height, 0, -high / 2, to - from + 0.7, high);
      }
    }
    g.globalAlpha = 1;
  }
  function feeds(now: number, calm: boolean, dt: number): void {
    for (const q of seen.values()) { const s = ship(q); if (q.wreck || q.late !== undefined || s.feeds === undefined) continue; const f = fed.get(q.id) ?? { q, at: q.at, out: 0, seen: 1 }, to = /* one that is still outside has nothing to drink */ q.at.y < 0 ? 0 : s.feeds === 'drinks' ? 1 - clamp((q.blow?.p.near ?? 0) * 4) : 1; fed.set(q.id, { q, at: q.blow == null ? q.at : f.at, out: calm ? to : f.out + (to - f.out) * (1 - Math.exp(-dt * (to > f.out ? 3.2 : 14))), seen: 1 }); }
    for (const [id, f] of fed) {
      if (f.q !== seen.get(id)) { f.seen -= dt * 2.4; f.out *= 1 - dt * 1.5; if (f.seen <= 0 || calm) { fed.delete(id); continue; } }
      const s = ship(f.q), z = Math.min(1.3, f.q.r / 90 / 0.9); g.setTransform(d, 0, 0, d, 0, 0); g.filter = 'none'; g.globalAlpha = f.q.alpha * f.seen; if (s.feeds === 'drinks') drinks(g, put(f.q, s.bow), turned(f.q) + Math.PI, f.out, z, now, calm); else rubs(g, art('eider-blade'), f.at, f.out, z, now, calm);
    }
    g.globalAlpha = 1;
  }
  /** The Peregrine goes into her through her back: how much of it is below that line, in dots from its bow, its longer steel with it. */
  function into(q: Hull): number | null {
    const { made } = ship(q); if (made.t !== 'lance' || (q.blow?.p.near ?? 0) < 0.4) return null;
    for (let x = made.before + 2 * made.point; x > -made.before; x -= 4) { const p = put(q, [x, ship(q).bow[1]]), back = herBack.at(p.x); if (back !== null && p.y > back) return x; }
    return null;
  }
  /** Since when a loop has a hand of hers in it. */
  const took = new Map<string, number>(), hasHand = (q: Hull): boolean => (q.how ?? 0) > 0.5 || (took.get(q.id) ?? -9) > clock - 4;
  /** Its loop goes to what it takes, on its cable, and home with that in it. A hand of hers is seen in it as soon as its arm is gone. */
  /** One of the Court that reaches far out before the place where it is held, a lance or a rail, is so much smaller that it ends before the ship in front of it. */
  const ahead = (q: Hull, hulls: readonly Hull[]): number => {
    const s = ship(q); if (s.made.t !== 'stone' || s.mid[0] < 0.6 * s.w) return 1; const before = hulls.filter((o) => o.id !== q.id && !o.wreck && o.late === undefined && o.at.x < q.at.x).toSorted((a, b) => b.at.x - a.at.x)[0]; if (before === undefined) return 1;
    const o = ship(before), room = q.at.x - before.at.x - (o.w - o.mid[0]) * wanted(before) - 0.1 * q.r; return clamp(room / (s.mid[0] * wanted(q)), 0.5, 1);
  };
  const takesHands = ({ made }: Ship): boolean => made.t === 'noose' || made.t === 'grab';
  function noosed(q: Hull): NonNullable<Stands['noose']> | null {
    if (!takesHands(ship(q))) return null; const { takes } = q; if (takes != null && takes.t >= 0.3) took.set(q.id, clock);
    return { at: takes != null && takes.p.out > 0.02 ? own(q, takes.at) : null, hand: takes == null && hasHand(q) ? 1 : 0, size: (0.62 * q.r) / 390 / size(q), turn: 0.72 - turned(q) };
  }
  /** What it has of ours: as large as in her hands at first, and smaller as it comes to hang where it is kept. */
  /** The middle of a wreck in its hollow, in dots of the ship: it stands there on its foot, `large` as it is by now. */
  const inHollow = (q: Hull, [x, y]: P, wreck: string | null, large: number): P => [x, y - (wreck !== null && ready.has(wreck) ? deepOf(art, shipOf(wreck, 0)!) : 0.4) * 1.7 * q.r * large / size(q)];
  function load(q: Hull): NonNullable<Stands['load']> | null {
    const { hangs } = ship(q), had = q.load, takes = q.takes != null && q.takes.t >= 0 ? q.takes : null; if (had == null || (hangs === undefined && takes === null)) return null;
    const k = size(q), in_ = stowed.get(q.id) ?? 1, of = had.wreck === null ? null : shipOf(had.wreck, 0); if (had.wreck !== null) void brings(had.wreck);
    const large = 1 - (1 - (hangs?.size ?? 0.35)) * in_, long = 1.7 * q.r, stands = hangs?.stands === true ? inHollow(q, hangs.at, had.wreck, large) : null;
    return { at: hangs === undefined && takes !== null ? own(q, takes.at) : stands, turn: -turned(q) * (1 - (hangs?.along ?? 0) * in_), size: large / k, draw: (c) => { if (of === null) had.draw(c); else if (ready.has(had.wreck!)) paintWreck(c, art, of, long); } };
  }
  /** What flies off where steel works in her. */
  function flecks(at: Spot, how: number, way: number, now: number, z: number): void {
    const n = Math.floor(now * 30), rnd = (i: number): number => { const v = Math.sin((n * 7 + i) * 12.9898) * 43758.5453; return v - Math.floor(v); }; g.setTransform(d, 0, 0, d, at.x * d, at.y * d); g.lineCap = 'round'; if (inked) return chips(g, rnd, how, way, z);
    for (let i = 0; i < 14; i++) { const a = way + (rnd(i) - 0.5) * 1.3, far = (10 + 60 * rnd(i + 40) ** 2) * how * z, was = far * (0.35 + 0.4 * rnd(i + 80)); g.strokeStyle = i % 3 === 0 ? '#fff0d8' : i % 3 === 1 ? '#ffab6b' : '#e8c3b8'; g.lineWidth = how * z * (0.8 + 1.5 * rnd(i + 160)); g.beginPath(); g.moveTo(Math.cos(a) * was, Math.sin(a) * was); g.lineTo(Math.cos(a) * far, Math.sin(a) * far); g.stroke(); }
  }
  /** What hangs on a wheel is drawn back a little, comes round with the blow, and goes home slowly. */
  const swung = (t: number): number => (t < 0 ? -0.22 * up(-0.7, -0.34, t) + 1.22 * clamp((t + 0.3) / 0.3) ** 2.2 : 1 - up(0.6, 1.15, t));
  /** Pointed at and hit it is brighter, and the light behind its glass is stronger as it comes down. */
  const bright = (q: Hull): string => { const glows = ship(q).glass === undefined ? 0 : clamp(q.blow?.p.near ?? 0); const light = 1 + (inked ? /* paper is white already: more than that only washes the lines out */ 0.07 * q.lit + 0.22 * q.shake : 0.18 * q.lit + 0.45 * q.shake + 0.12 * glows); return q.white === true ? (inked ? /* white stone, but still drawn, and with a firmer line round it than the house has */ `grayscale(1) contrast(.8) brightness(${(1.32 * light).toFixed(2)}) ${[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${(1.1 * d * x!).toFixed(1)}px ${(1.1 * d * y!).toFixed(1)}px 0 #26212c)`).join(' ')}` : `grayscale(1) contrast(.72) brightness(${(1.75 * light).toFixed(2)})`) : q.lit > 0.02 || q.shake > 0.02 || glows > 0.02 ? `brightness(${light.toFixed(2)})` : 'none'; };
  function waiting(q: Hull, s: Ship, k: number, how: Stands, edge: string): { readonly im: HTMLCanvasElement; readonly dots: number } {
    const had = waits.get(q.id); if (had !== undefined && had.edge === edge && Math.abs(k / had.k - 1) < 0.05) return had;
    const im = document.createElement('canvas'), dots = k * d, c = im.getContext('2d')!; im.width = Math.ceil((s.w + 2 * EDGE) * dots); im.height = Math.ceil((Math.max(2 * s.mid[1], s.high ?? 0) + 2 * EDGE) * dots); c.imageSmoothingQuality = 'high'; c.scale(dots, dots); c.translate(EDGE, EDGE); c.filter = edge; paintShip(c, art, s, how);
    const it = { k, edge, dots, im }; waits.set(q.id, it); return it;
  }
  /** So many dots of a picture kept for a ship there are to one on the page: twice as many, and it is as sharp as painted there. */
  const FINE = 2;
  /** The same light, for a sheet that has so many dots for one of the page. */
  const lined = (q: Hull, fine: number): string => bright(q).replace(/(-?[\d.]+)px/g, (_, n: string) => `${(Number(n) * fine).toFixed(2)}px`);
  /** How it stands, in words, or null while something of it is on its way: then it is painted as it goes. */
  const settled = (q: Hull, how: Stands, k: number, edge: string): string | null => (q.blow != null || q.takes != null || q.load != null || q.knocks != null || how.out != null || how.pieces != null || how.noose?.at != null || how.load != null || how.spears != null || how.knives != null ? null : `${edge} ${k.toFixed(4)} ${JSON.stringify(how, (name, v: unknown) => name === 'teeth' ? 0 : (typeof v === 'number' ? Math.round(v * 200) / 200 : v))}`);
  function whitened(q: Hull, s: Ship, k: number, how: Stands, edge: string, key: string): { readonly im: HTMLCanvasElement; readonly dots: number } {
    const had = whites.get(q.id), dots = Math.min(1, FINE * k * d); if (had?.key === key) return had;
    const im = had?.im ?? document.createElement('canvas'), c = im.getContext('2d')!, fine = dots / (k * d); im.width = Math.ceil((s.w + 2 * EDGE) * dots); im.height = Math.ceil((Math.max(2 * s.mid[1], s.high ?? 0) + 2 * EDGE) * dots); c.imageSmoothingQuality = 'high'; c.scale(dots, dots); c.translate(EDGE, EDGE);
    c.filter = lined(q, fine); paintShip(c, art, s, how); const it = { key, dots, im }; whites.set(q.id, it); return it;
  }
  /** Where a white one is as it goes, with all that it sends out: a filter costs as much as the place it may draw on. */
  function within(q: Hull, s: Ship): void {
    const far = Math.max(2 * s.mid[1], s.high ?? 0), all: Spot[] = [[-EDGE, -EDGE], [s.w + EDGE, -EDGE], [-EDGE, far + EDGE], [s.w + EDGE, far + EDGE]].map((p) => put(q, p as unknown as P)); for (const { to } of q.blow?.rows ?? []) all.push(to); if (q.blow != null) all.push(q.blow.to); if (q.takes != null) all.push(q.takes.at); if (q.knocks != null) all.push(q.knocks.to);
    const xs = all.map((p) => p.x), ys = all.map((p) => p.y), room = 0.9 * q.r, x = Math.floor((Math.min(...xs) - room) * d), y = Math.floor((Math.min(...ys) - room) * d); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, Math.ceil((Math.max(...xs) + room) * d) - x, Math.ceil((Math.max(...ys) + room) * d) - y); g.restore(); g.clip();
  }
  /** What lies over what: -1 behind all others, 1 over them. */
  const rank = (q: Hull): number => (/* an outline: whoever sets out from among them passes before them */ q.late?.dark === 1 ? -1 : /* what her hand has is before the ship beside it: a ball of scrap lay over a wreck before her bay (2026-12-26) */ q.wreck && (q.gripped ?? 0) > 0 ? 0.5 : ship(q).great === undefined || q.wreck ? 0 : (q.blow?.p.large ?? 1) > 1.02 ? 1 : -1);
  /** How far its bow and its stern hang down over her hand, in radians; and its bough, 0 to 1, which is straight as it strikes. */
  const buckles = (q: Hull, s: Ship): number => (s.stiff === true || /* a wall of shields gives plate by plate, and never bends */ (s.made.t === 'panes' && s.made.plates !== undefined) ? 0 : (s.made.t === 'panes' ? /* which pane is whole is seen in her hand too */ 0.25 : s.sags !== undefined ? /* it bends where it is thin */ 0.25 : 1) * (0.09 * (near.get(q.id) ?? 0) + 0.10 * clamp(q.squeezed ?? 0))), sags = (q: Hull, s: Ship): number => (s.sags === undefined ? 0 : (near.get(q.id) ?? 0) * (1 - clamp(jaws.get(q.id) ?? 0)));
  /** So many times as large it is about its bow, as it strikes, rears or gapes. */
  const swells = (q: Hull, s: Ship): number => q.blow?.p.large ?? 1 + 0.34 * (q.rears?.near ?? 0) + (s.great === undefined ? 0 : 0.10 * soft(0.3, 0.8, jaws.get(q.id) ?? 0) * (q.gapes ?? 0));
  /** Of one of the Court (stone.ts): the way each of its pieces is on where they stand as the board says, by ship; and how much of its light is on: caught there is none, and it comes back slowly. */
  const trips = new Map<string, readonly Trip[]>(), kindled = new Map<string, number>(); /** Those that came down since the board last asked. */ let landed: { readonly id: string; readonly piece: number; readonly in?: number }[] = [];
  /** Seconds since the last moment at which its `i`th piece came down, or was to; less than 0 until the next; null: there is none. */
  const told = (q: Hull, i: number): { readonly was: number | null; readonly next: number | null } => { const all = (q.orders ?? []).filter((o) => (o.piece ?? i) === i).map((o) => o.t), past = all.filter((t) => t >= 0), next = all.filter((t) => t < 0); return { was: past.length === 0 ? null : Math.min(...past), next: next.length === 0 ? null : Math.max(...next) }; };
  /** Seconds for which a piece stays where a moment of the play took it, and those between two that go at once. */
  const STANDS = 1.6, EACH = 0.07;
  function sends(q: Hull, made: Stone, before: number, now: number, calm: boolean): void {
    if (made.by !== 'state') return; const had = trips.get(q.id), stands = q.gripped >= 1 && made.always !== true; let late = 0;
    trips.set(q.id, made.pieces.map((it, i): Trip => {
      const old = had?.[i], here = old === undefined ? null : onWay(old, now), { was, next } = told(q, i), end = it.goes[0]!, on = here !== null && ((was !== null && was < STANDS) || (next !== null && -next <= lasts({ from: here, to: end, t: 0 }))), to = on ? end : placeOf(it, q.down?.[i] ?? 0);
      if (old === undefined || here === null || calm) return { from: to, to, t: -9 }; const there = old.t + lasts(old); if (/* a moment of the play is told by whoever plays it */ was === null && lands(old) && before < there && now >= there) landed.push({ id: q.id, piece: i }); if (stands || (old.to[0] === to[0] && old.to[1] === to[1])) return old; const goes: Trip = { from: here, to, t: now + (on ? 0 : EACH * late++) }; if (!on && slides(it) !== undefined && it.goes.some(([x, y]) => x === to[0] && y === to[1])) landed.push({ id: q.id, piece: i, in: goes.t - now + lasts(goes) }); return goes;
    }));
  }
  /** So far each of its pieces is from where it hangs. */
  function pieces(q: Hull, now: number): readonly P[] | null {
    const { made } = ship(q); if (made.t !== 'stone' || made.pieces.length === 0) return null; const pressed = /* its own blow is not what they are for */ made.by === 'order' ? undefined : q.blow?.p.open;
    if (made.by === 'state') { const lifts = pressed === undefined ? 0 : Math.max(0, -pressed); return (trips.get(q.id) ?? []).map((it): P => { const [x, y] = onWay(it, now); return /* those that are down are lifted, and come down again with its blow */ [x, y * (1 - lifts)]; }); }
    const n = Math.round((q.how ?? 1) * made.pieces.length), all = made.pieces.map((it, i): P => {
      if (i >= n) return [0, 0]; const { was, next } = told(q, i), down = was === null ? 0 : sealed(was), falls = next === null ? 0 : sealed(next), far = pressed ?? /* one that is not up again yet is not lifted anew */ down + (1 - down) * falls; return placeOf(it, 1).map((v) => v * far) as unknown as P;
    }); return all.every(([x, y]) => Math.abs(x) + Math.abs(y) < 0.01) ? null : all;
  }
  /** So far, in points, its body gives under what has just landed on it: at once, and then slowly back. */
  const sinksIn = (q: Hull): number => {
    const { made, way, w } = ship(q); if (made.t !== 'stone') return 0; const gives = (t: number): number => (t < 0 ? 0 : 0.07 * q.r * soft(0, 0.03, t) * (1 - soft(0.1, 0.9, t)));
    if (made.by === 'state') return Math.min(0.07 * q.r, (trips.get(q.id) ?? []).reduce((sum, it, i) => sum + (lands(it) ? Math.min(1, (2.4 * made.pieces[i]!.cut[2]) / w) * gives(clock - it.t - lasts(it)) : 0), 0)); return Math.max(way.heavy === true && q.blow != null ? gives(q.blow.t) : 0, ...(q.orders ?? []).map((o) => gives(o.t)));
  };
  /** How much of its chain is out, in dots of its picture: as that comes in its drum goes round. */
  const drums = new Map<string, number>();
  function draw(q: Hull, now: number, calm: boolean): void {
    const s = ship(q), comes = calm ? 1 : clamp((now - (since.get(q.id)?.t ?? -9)) / OUT), large = swells(q, s) * (0.3 + 0.7 * soft(0, 1, comes)), /* a great one hangs half in the dark, and comes out of it as it comes in or strikes */ dark = /* in ink nothing comes out of the dark */ inked ? 0 : s.great === undefined ? (q.blow?.p.dark ?? 0) : s.great.dark + (0.97 - s.great.dark) * soft(0, 0.42, q.far ?? 0) - 0.42 * soft(1, 1.14, large) + 0.5 * (q.blow?.p.dark ?? 0), /* far off it has no light */ far = q.late?.dark ?? 0, k = size(q) * large, tip = put(q, s.bow), hold = near.get(q.id) ?? 0, open = jaws.get(q.id) ?? 0, shy = calm ? 0 : hold * (s.pulls === true ? /* it draws itself together and hauls */ 2.4 + 3 * soft(0.2, 1, Math.sin(now * 2.6)) : 1.6) * Math.sin(now * 31 + q.r), glassy = s.made.t === 'panes', buckled = buckles(q, s), thin = 1 - 0.22 * clamp(q.squeezed ?? 0);
    g.setTransform(d, 0, 0, d, (tip.x + (s.level === true ? 0 : shy)) * d, (tip.y + (calm ? 0 : sinksIn(q))) * d); g.rotate(turned(q)); g.scale(k, k * (s.level === true ? 1 : thin)); g.translate(-s.bow[0], -s.bow[1]); g.globalAlpha = q.alpha;
    // One that comes down from over her is seen from below at first; it is nearer then, its stern hangs, and it levels out as it comes to its place.
    const low = s.below === undefined || calm ? 0 : soft(0.05, 0.4, q.far ?? 0); if (low > 0) { const [x, y] = s.mid; g.translate(x, y); g.rotate(0.3 * low); g.scale(1 + 0.3 * low, 1 + 0.3 * low); g.translate(-x, -y); }
    // Its way is seen behind it: thin violet, and a small hard fire.
    const clear = q.free === undefined ? Infinity : (q.free - 6) / k / Math.cos(turned(q)) + s.mid[0], fire = art(s.flame ?? 'fire');
    // In the dark there is no fire: it only falls.
    if (inked) { if (far < 0.98 && hold < 0.9 && !calm) trails(g, s, clear, (1 - hold) * (1 - far), now); } else if (far < 0.98 && hold < 0.9 && (dark < 0.02 || s.great !== undefined)) for (const [x, y, high] of s.fires) { const long = Math.min((620 * s.w) / 1185, clear - x - high); if (long < high) continue; const way = g.createLinearGradient(x + high, 0, x + high + long, 0), half = high / 9; way.addColorStop(0, `rgba(150,96,160,${0.55 * (1 - hold) * (1 - far)})`); way.addColorStop(1, 'rgba(110,60,130,0)'); g.fillStyle = way; g.beginPath(); g.moveTo(x + 0.7 * high, y - half); g.lineTo(x + high + long, y - 1); g.lineTo(x + high + long, y + 1); g.lineTo(x + 0.7 * high, y + half); g.fill(); }
    if (far < 0.98 && (dark < 0.02 || s.great !== undefined)) s.fires.forEach(([x, y, high], i) => { const f = (1 - far) * (calm ? 1 : 0.9 + 0.16 * Math.sin(now * 23 + i * 2 + s.w) + 0.10 * Math.sin(now * 41 + i)) * (hold < 0.5 || s.pulls === true ? 1 + (s.pulls === true ? 0.35 * hold : 0) : /* in her hand it only coughs now and then */ calm ? 0 : clamp(Math.sin(now * 3.1 + i * 2.3) * Math.sin(now * 17 + i) * 2 - 0.9) * 0.6); if (f > 0.03) g.drawImage(fire, x - high / 6, y - high / 2, 1.837 * f * high, high); });
    g.filter = far > 0.02 && !inked ? `drop-shadow(0 0 ${(1.5 * d).toFixed(1)}px rgba(216,182,232,${(0.95 * far * (1 - 0.8 * (q.late?.plate ?? 0))).toFixed(1)}))` : bright(q);
    if (s.great !== undefined && q.knocks != null) tine(g, s.great, own(q, q.knocks.to), q.knocks.t);
    if (s.glass !== undefined && !inked) { const how = Math.max(q.blow?.p.near ?? 0, hold); if (how > 0.05) glow.shine(q.id, put(q, s.glass), 0.42 * k * s.w, q.alpha * clamp(how * 1.4) * (s.feeds === 'rubs' ? /* what shines there is only between its blades */ 0.4 : s.made.t === 'panes' ? /* a pane that is gone is lighter than one that is not */ 0.3 : 1)); }
    const bite = q.blow?.p.bite ?? 0, stands: Stands = { open, ...(s.made.t === 'whole' && s.made.flickers === true && q.blow != null && !calm ? { spins: q.blow.t * 24 + 99 } : s.made.t === 'wheel' && s.made.swings !== undefined ? (q.blow != null && !calm ? { spins: s.made.swings * swung(q.blow.t) } : {}) : s.made.t === 'wheel' && q.blow != null && !calm ? { spins: -6 * Math.PI * up(-0.7, 1.15, q.blow.t) } : s.made.t === 'knife' && q.blow != null ? unfolds(q, s.made, q.blow) : {}), pieces: calm && s.made.t === 'stone' && s.made.by !== 'state' ? null : pieces(q, now), lit: kindled.get(q.id) ?? 1, sags: sags(q, s), late: q.blow?.p.late ?? 0, buckled, panes: glassy && (glazed.get(q.id) ?? []).some((v) => v < 0.99) ? glazed.get(q.id)! : null, sets: glassy ? home(q, now, calm) : null, burst: hold > 0.05 && !glassy ? clamp(s.great === undefined ? hold * 1.6 : 0.8 * (hold - 0.4) / 0.3) : 0, runs: { teeth: calm ? 0 : -now * 26, fast: q.blow == null ? 0 : clamp((q.blow.t + 0.6) / 0.3) * clamp((0.9 - q.blow.t) / 0.3) }, wound: calm ? 0 : (drums.get(q.id) ?? 0), out: out(q), load: load(q), bends: s.made.t === 'fan' && q.blow != null ? { by: 300 * (q.blow.p.late ?? 0), flat: (q.blow.p.late ?? 0) < 0 ? 0 : (q.blow.p.out ?? 0), long: 1 + (slid(q) - 1) * soft(-0.34, -0.12, q.blow.t) * (1 - soft(0.16, 0.42, q.blow.t)) } : null, noose: noosed(q), spears: spears(q), knives: knives(q), gleams: glassy ? gleams(q, now) : null, rubs: s.made.t === 'rasp' && q.blow != null ? q.blow.rows.map((it) => ({ x: own(q, it.to)[0], on: reached(it, 0.12, 1) })) : null, into: into(q), gone: roosts.get(q.id)?.flown.length ?? 0, grown: s.made.t === 'drinks' || s.swells !== undefined ? (drunk.get(q.id) ?? 0) : (q.how ?? 0), dark: s.great === undefined && far > 0.02 ? Math.max(inked ? far : 0.03, dark) : dark, dusk: s.great === undefined ? 0.8 * far : 0.30 * (1 - soft(1, 1.14, large)), white: s.tanks === undefined || q.blow == null ? 0 : clamp((q.blow.t + 0.3) / 0.3) ** 2 };
    if (q.white === true && inked && low === 0) {
      const edge = bright(q), key = settled(q, stands, k, edge);
      if (key === null) { g.save(); within(q, s); paintShip(g, art, s, stands); g.restore(); } else { const { im, dots } = whitened(q, s, k, stands, edge, key); g.filter = 'none'; g.drawImage(im, -EDGE, -EDGE, im.width / dots, im.height / dots); }
    } else if (far === 1 && q.blow == null && hold < 0.01 && s.great === undefined && !glassy) { const { im, dots } = waiting(q, s, k, stands, g.filter); g.filter = 'none'; g.drawImage(im, -EDGE, -EDGE, im.width / dots, im.height / dots); } else if (low < 1) { g.globalAlpha = q.alpha * (1 - soft(0.3, 0.55, low)); paintShip(g, art, s, stands); g.globalAlpha = q.alpha; }
    if (low > 0) { g.globalAlpha = q.alpha * soft(0.15, 0.35, low); paintBelow(g, art, s, soft(0.2, 1, low)); g.globalAlpha = q.alpha; }
    if (s.leaks === true && hold < 0.9) leaks(g, art, calm ? 2 : now);
    if (s.great !== undefined && !calm) for (const { t, from } of since.values()) if (from !== null) gate(s.great.gate, (now - t) / OUT);
    g.filter = 'none';
    // Far off its engine is a point of light, and no more (asked for so, 2026-12-23).
    if (far > 0.02 && !inked && s.fires.length > 0) { const n = s.fires.length, at: P = [Math.max(...s.fires.map(([x]) => x)), s.fires.reduce((a, [, y]) => a + y, 0) / n], r = ((calm ? 15 : 14.4 + 1.6 * Math.sin(now * 5 + s.w)) * (0.6 + q.r / 100)) / k, c = g.createRadialGradient(at[0], at[1], 0, at[0], at[1], r); c.addColorStop(0, `rgba(255,250,240,${far})`); c.addColorStop(0.14, `rgba(255,232,200,${far})`); c.addColorStop(0.3, `rgba(255,160,110,${0.45 * far})`); c.addColorStop(1, 'rgba(210,90,120,0)'); g.fillStyle = c; g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.fill(); }
    if (q.blow != null && !calm) for (const { to, t } of q.blow.rows.length > 1 && q.blow.p.bite !== undefined ? q.blow.rows : [{ to: q.blow.to, t: null }]) { const works = t === null || q.blow.t > 0 ? bite : clamp((t + 0.02) / 0.04); if (works > 0.02) flecks(to, works, s.made.t === 'row' ? 0.25 : -Math.PI / 2, now, q.r / 80); }
  }
  /** One toothed line from the drum of the one to that of the other, drawn tight; whoever is alone lets its end hang. As one of them strikes it is drawn down over one bay after the other until it lies along all that it cuts, and runs; what the other one strikes pulls at the same line (asked for so, 2026-12-23). */
  function lines(now: number, calm: boolean, heat: number): void {
    const on = [...seen.values()].filter((q) => !q.wreck && q.late === undefined && ship(q).line !== undefined).toSorted((a, b) => a.at.x - b.at.x), first = on[0]; if (first === undefined) return;
    const z = first.r / 80, ends = on.map((q) => put(q, ship(q).line!)), a = ends[0]!, b = ends[1] ?? null, sways = calm ? 0 : 5 * Math.sin(now * 1.1), STEP = 9 * z, from = (x: number): Spot => { if (b === null) return { x: a.x + sways * z, y: a.y + 92 * z }; const u = clamp((x - a.x) / (b.x - a.x)); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; };
    const pins = on.flatMap(({ blow }) => (blow == null ? [] : blow.rows.map((it) => { const o = from(it.to.x), out = reached(it, 0.34) * (blow.t < 0 ? 1 : (blow.p.out ?? 0)); return { x: o.x + (it.to.x - o.x) * out, y: o.y + (it.to.y - o.y) * out, out }; }))).filter((q) => q.out > 0).toSorted((p, q) => p.x - q.x), way: Spot[] = [a, ...pins, ...(b !== null ? [b] : pins.length === 0 ? [from(0)] : [])];
    // It is tight: where it is held down less than beside that, it does not touch what holds it.
    for (let i = 1; i < way.length - 1;) { const [p, q, r] = [way[i - 1]!, way[i]!, way[i + 1]!]; if (b !== null && (r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x) < 0) { way.splice(i, 1); i = Math.max(1, i - 1); } else i++; }
    let along = calm || pins.length === 0 ? 0 : now * 520 * z; g.globalAlpha = first.alpha;
    for (const [i, q] of way.slice(1).entries()) { const p = way[i]!;
      const long = Math.hypot(q.x - p.x, q.y - p.y); if (long < 1) continue; g.setTransform(d, 0, 0, d, p.x * d, p.y * d); g.rotate(Math.atan2(q.y - p.y, q.x - p.x)); g.lineCap = 'round'; g.strokeStyle = inked ? '#26212c' : '#3d3a42'; g.lineWidth = (inked ? 5.2 : 3.4) * z; g.beginPath(); g.moveTo(0, 0); g.lineTo(long, 0); g.stroke(); g.strokeStyle = inked ? '#a9a29b' : '#8d8a90'; g.lineWidth = (inked ? 2.8 : 1.5) * z; g.stroke();
      // As it runs it gets hot, and shines a little.
      if (heat > 0.02 && !inked) for (const [wide, tone] of [[9, 'rgba(255,96,48,.22)'], [3.2, '#f0703c'], [1.3, '#ffd9ac']] as const) { g.globalAlpha = first.alpha * heat; g.lineWidth = wide * z; g.strokeStyle = tone; g.stroke(); } g.globalAlpha = first.alpha;
      g.fillStyle = '#c9c4c4'; g.beginPath(); for (let x = ((along % STEP) + STEP) % STEP; x < long - 4 * z; x += STEP) { g.moveTo(x, 0.8 * z); g.lineTo(x + 1.6 * z, (inked ? 8.6 : 6.4) * z); g.lineTo(x + (inked ? 6 : 4.6) * z, 0.8 * z); } if (inked) { g.strokeStyle = '#26212c'; g.lineWidth = 1.7 * z; g.stroke(); } g.fill(); along -= long;
    }
    g.globalAlpha = 1;
  }
  /** How far that place is from the way between two others. */
  const off = ([x, y]: P, [a, b]: P, [c, e]: P): number => { const u = clamp(((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2 || 1)); return Math.hypot(x - a - u * (c - a), y - b - u * (e - b)); };
  /** Whether a ship that strikes lies there, with all that it has sent out; the Ambush is everywhere. */
  function lies(q: Hull, at: Spot): boolean {
    const s = ship(q), { blow } = q; if (blow == null) return false; if (s.way.longer !== undefined) return (blow.p.large ?? 1) > 1.02;
    const near = own(q, at), large = blow.p.large ?? 1, /* it is larger about its bow */ p: P = [s.bow[0] + (near[0] - s.bow[0]) / large, s.bow[1] + (near[1] - s.bow[1]) / large], m = 14 / size(q), sent = out(q); if (s.great !== undefined) return p[0] > -m && p[0] < s.w && p[1] < s.mid[1] + 0.55 * s.thick + m && p[1] > (p[0] < 380 ? 100 : 0); if (p[0] > (s.made.t === 'panes' ? 0 : s.bow[0]) - m && p[0] < s.w && Math.abs(p[1] - s.mid[1]) < s.thick / 2 + m) return true; if (sent === null || s.made.t !== 'tool') return false;
    const [far, r]: readonly [P, number] = s.made.line === null ? [[sent.at[0] + (s.made.flies ?? FLIES) * Math.cos(sent.turn), sent.at[1] + (s.made.flies ?? FLIES) * Math.sin(sent.turn)], 50] : [s.made.strands[0]?.[0] ?? s.bow, 26]; return off(p, sent.at, far) < r + m || (s.made.line !== null && Math.hypot(p[0] - sent.at[0], p[1] - sent.at[1]) < (s.made.grows === true ? 200 : 100) + m);
  }
  /** One tine shoots out from under its bow on a bar of plain steel, in from the side. */
  function tine(c: CanvasRenderingContext2D, { tine: name, root: [x, y] }: NonNullable<Ship['great']>, [tx, ty]: P, t: number): void {
    const im = art(name), k = 1.6, at = reaches({ x, y }, { x: tx, y: ty }, t), long = Math.hypot(at.x - x, at.y - y); if (long < 20) return; c.save(); c.translate(at.x, at.y); c.rotate(Math.atan2(y - at.y, x - at.x)); c.scale(k, k);
    if (inked) { c.fillStyle = '#26212c'; c.fillRect(150, -1.6, Math.max(0, long / k - 150), 28.2); } for (const [from, high, colour] of [[0, 9, '#b3a59f'], [9, 9, '#8a8080'], [18, 7, '#3f3b42']] as const) { c.fillStyle = colour; c.fillRect(150, from, Math.max(0, long / k - 150), high); } c.drawImage(im, -3, -9, 198, (198 * im.height) / im.width); c.restore();
  }
  /** Between two of its plates it stands open for a moment, where another one comes out. */
  function gate([x, y]: P, t: number): void {
    const wide = soft(0, 0.12, t) * (1 - soft(0.4, 0.8, t)); if (t < 0 || wide < 0.02) return; g.save(); g.translate(x, y); g.beginPath(); for (const [a, b] of [[-92, 34], [-58, 34 - 74 * wide], [96, 34 - 74 * wide], [66, 34]] as const) g.lineTo(a, b); g.closePath(); g.fillStyle = inked ? '#26212c' : '#07020a'; g.fill(); g.fillStyle = inked ? '#a1846c' : '#6d676c'; g.fillRect(-58, 27 - 74 * wide, 154, 8); g.restore();
  }
  /** Where one that is new comes out of: the next perch of the ship that lets it go, even as that breaks, or the gate of a great one. Null: from nowhere, it is there. */
  function outOf(q: Hull, hulls: readonly Hull[], moves: boolean): Spot | null {
    const roost = q.wreck ? undefined : [...roosts.values()].find((r) => r.lets === q.kind); if (roost !== undefined) { roost.flown.push(q.id); return moves ? (roost.at[roost.flown.length - 1] ?? null) : null; }
    const by = !moves || q.wreck || ship(q).great !== undefined ? undefined : hulls.find((p) => mine(p) && !p.wreck && p.far === undefined && ship(p).great !== undefined); return by === undefined ? null : put(by, ship(by).great!.gate);
  }
  /** What goes down into her is seen above her back, and below it only through the cubicle it goes into. */
  function opening({ at, wide, high }: NonNullable<Hull['into']>): void {
    const all = innerWidth, STEP = 16; g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.moveTo(-all, -all); for (let x = -STEP; x <= all + STEP; x += STEP) { const y = herBack.at(x); g.lineTo(x, y ?? 4 * all); } g.lineTo(2 * all, -all); g.closePath(); /* turning as the other does: where they lie on each other nothing is cut out */ g.rect(at.x + wide / 2, -all, -wide, at.y + high / 2 + all); g.clip();
  }
  /** It comes apart, from where it is in the last picture. */
  function leaves(id: string, hot: boolean, kept = false): Parting | null {
    const q = seen.get(id); if (q === undefined || q.wreck || (hot && ship(q).tanks === undefined)) return null; const { left } = ship(q), { made } = ship(q), goes = isBeaten(left) ? left : null, large = q.blow?.p.large ?? 1, held = (q.hands?.length ?? 0) > 0, /* its empty frame still stands before that gives too; any other hull of plates or spars hangs there bent */ holds = hot ? 0 : made.t === 'panes' ? 0.5 : made.t === 'stone' && made.holds !== undefined && held ? /* they haul it off, all of it */ HAULED : typeof left === 'string' || isBeaten(left) || left.painted !== undefined || ship(q).stiff === true ? 0 : held ? TEARS.held : TEARS.loose, alone = ![...seen.values()].some((o) => o.id !== id && !o.wreck), /* the last of the twelve */ coughs = q.kind === 'muster' && alone, p: Parting = { s: ship(q), hot, at: q.at, turn: turned(q), k: size(q) * large, t: clock, holds, held, bent: holds === 0 ? 0 : buckles(q, ship(q)), open: jaws.get(id) ?? 0, pieces: pieces(q, clock), ...(coughs ? { coughs } : {}), lasts: hot ? 2.2 : coughs ? COUGHS : goes !== null ? (goes.drifts === true ? DRIFTS : SINKS) : (ship(q).glass !== undefined ? BREAKS : made.t === 'stone' ? /* the others go on in its place, and it is not to lie over them */ (holds > 0 ? 0.4 : alone ? 1 : 0.5) * CRACKS : 1.9) + holds, seed: hash(id), kept, flown: roosts.get(id)?.flown ?? [] }; parting.push(p);
    // What is still in its frames goes first.
    if (made.t === 'panes') for (const [i, pane] of made.at.entries()) if ((glazed.get(id)?.[i] ?? 1) >= 0.25) parting.push({ ...p, pane, lasts: BURSTS, seed: hash(`${id} ${i}`) }); return p;
  }
  return {
    ...all,
    draw(hulls, now, calm) {
      clock = now;
      // What cannot be seen at all is not reckoned with there: it stays as good as gone.
      all.draw(hulls.flatMap((q) => (mine(q) ? (q.late?.dark === 1 ? [] : [{ ...q, alpha: 0.005 }]) : held(q) || q.rope?.one !== undefined ? [{ ...q, alpha: 0.005 }] : /* nor is it said beforehand where one of these will stand */ isPainted(q.kind) ? [] : [q])), now, calm); const already = seen.size > 0; seen.clear(); const dt = clamp(now - last, 0, 0.1), before = last; last = now;
      for (const q of hulls) if (mine(q) && !q.wreck) { const { made } = ship(q); if (made.t === 'perches') { const at = made.at.slice(1).map((x, i) => put(q, [(x + made.at[i]!) / 2, made.sits])), had = roosts.get(q.id); if (had === undefined) roosts.set(q.id, { lets: made.lets, flown: [], at }); else had.at = at; } }
      const heat = Math.max(0, ...hulls.flatMap((q) => (mine(q) && !q.wreck && ship(q).made.t === 'reel' ? [q.blow?.p.open ?? 0] : [])));
      for (const q of hulls) if (mine(q)) {
        if (!ready.has(q.kind)) { void brings(q.kind); continue; }
        // Half of its hull is gone, and with that its bow: that drifts off, and what is left of the ship backs away (asked for so, 2026-12-23).
        const full = shipOf(q.kind, 0); if (full?.half !== undefined && !q.wreck) { const gone = q.hurt >= 0.5, was = { ...q, hurt: 0 }; if (gone && halved.get(q.id) === false && !calm) parting.push({ ...AT_ONCE, s: full, hot: false, sheds: true, at: q.at, turn: turned(was), k: size(was), t: now, lasts: BREAKS, seed: hash(q.id) }); halved.set(q.id, gone); }
        // Whoever is there when nobody was before came with the fight; the others come out of the great one.
        if (!since.has(q.id)) { const from = q.late === undefined ? outOf(q, hulls, already && !calm) : null; since.set(q.id, { t: from === null ? -9 : now, from }); }
        const { t, from } = since.get(q.id)!, on = from === null ? 1 : soft(0, OUT, now - t);
        seen.set(q.id, from === null || on >= 1 ? q : { ...q, at: { x: from.x + (q.at.x - from.x) * on, y: from.y + (q.at.y - from.y) * on + /* off its perch it drops first */ (ship(q).glass === undefined ? 0 : 0.7 * q.r * Math.sin(Math.PI * on) * (1 - on)) } }); if (q.wreck) continue; const ease = calm ? 1 : 1 - Math.exp(-dt * 6), was = near.get(q.id); near.set(q.id, was === undefined ? q.gripped : was + (clamp(q.gripped) - was) * ease);
        const fits = ship(q).great !== undefined || (q.late?.plate ?? 0) > 0 ? 1 : Math.min(ahead(q, hulls), fitsIn(q.free ?? Infinity, stern(q) * wanted(q), turned(q))), had = room.get(q.id); room.set(q.id, had === undefined ? fits : /* nobody shrinks because somebody flies past, and least of all who strikes: its point ended a hand's breadth beside the wound (2026-12-24) */ hulls.some((o) => o.blow != null) ? had : had + (fits - had) * ease);
        // One that blocks grows small on its way into the row, and does not jump.
        if (ship(q).great === undefined) { const to = q.rowed === true ? 1 : 0, had = level.get(q.id) ?? to, r = sizes.get(q.id) ?? q.r; level.set(q.id, had + (to - had) * ease); sizes.set(q.id, q.late !== undefined ? q.r : r + (q.r - r) * ease); seen.set(q.id, { ...seen.get(q.id)!, r: sizes.get(q.id)! }); }
        // Held before a rib it lies across all of her.
        if (ship(q).great !== undefined) { const to = q.spans === undefined ? 0 : 1, had = level.get(q.id) ?? to, l = calm ? to : had + (to - had) * (1 - Math.exp(-dt * 4)), at = q.spans ?? wide.get(q.id) ?? q.at.x; level.set(q.id, l); wide.set(q.id, at); const p = seen.get(q.id)!; if (l > 0.002) seen.set(q.id, { ...p, at: { x: p.at.x + (at - p.at.x) * l, y: p.at.y } }); }
        // Whoever strikes this turn has its bow a little open. What it does as it strikes is said to the moment; what it has it has shut on.
        const s = ship(q), opens = s.made.t === 'reel' ? heat : (q.blow?.p.open ?? q.rears?.open), want = s.tanks !== undefined ? /* nearer by the turn, and it is seen to breathe */ 0.75 * (q.how ?? 0) * (calm ? 1 : 0.86 + 0.14 * Math.sin(now * (3 + 6 * (q.how ?? 0)))) : s.hauls !== undefined ? 0.35 + 0.95 * (q.how ?? 0) : takesHands(s) ? (q.takes != null ? 1 - q.takes.p.open : hasHand(q) ? 1 : 0) : s.hangs !== undefined ? /* it shuts on what it takes, and is pushed open again by that */ (q.load != null && (stowed.get(q.id) ?? 1) < 0.8 ? 1 : 0) : s.great !== undefined && (q.gapes ?? 0) > 0 ? /* it stands open along its whole length, and breathes */ 0.8 + (calm ? 0 : 0.07 * Math.sin(now * 2.1)) : q.has === true ? 1 : s.made.t !== 'jaws' || s.way.blunt === true || q.aims === null ? 0 : 0.35, jaw = jaws.get(q.id) ?? want;
        panes(q, now, dt, calm);
        if (s.made.t === 'stone') { sends(q, s.made, before, now, calm); const to = (q.gripped >= 1 && s.made.always !== true) || /* what it has lies on its light, or it has work without that */ (s.hangs !== undefined && (q.load != null || (q.how ?? 0) > 0)) ? 0 : 1, had = kindled.get(q.id); kindled.set(q.id, had === undefined || calm ? to : had + (to - had) * (1 - Math.exp(-dt * (to === 0 ? 7 : 1.8)))); }
        if (q.load == null) stowed.set(q.id, 0); else { const to = q.takes != null && q.takes.t >= 0 && s.made.t === 'tool' ? 1 - q.takes.p.out : 1, had = stowed.get(q.id); stowed.set(q.id, had === undefined || calm || q.load.lies ? to : had + (to - had) * (1 - Math.exp(-dt * 9))); }
        if (s.made.t === 'drinks' || s.swells !== undefined) { const to = clamp((q.how ?? 0) + (q.blow != null && q.blow.t > 0 ? 0.06 * soft(0, 0.5, q.blow.t) : 0)), had = drunk.get(q.id) ?? to; drunk.set(q.id, calm ? to : had + (to - had) * (1 - Math.exp(-dt * 2.6))); }
        jaws.set(q.id, opens !== undefined ? (s.tanks !== undefined ? Math.max(opens, jaw) : takesHands(s) && hasHand(q) ? 1 : opens) : (calm ? want : jaw + (want - jaw) * (1 - Math.exp(-dt * 12))));
      }
      for (const id of waits.keys()) if (!seen.has(id)) waits.delete(id);
      for (const id of whites.keys()) if (!seen.has(id)) whites.delete(id);
      glow.sweeps(); parting = parting.filter((p) => now - p.t < p.lasts); if (seen.size === 0 && parting.length === 0 && !shown) return; shown = seen.size > 0 || parting.length > 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height); g.imageSmoothingQuality = 'high';
      for (const { rope } of hulls) { const by = rope == null || rope.from === null ? undefined : seen.get(rope.from), at = by === undefined ? undefined : ship(by).hauls; if (by === undefined || at === undefined) continue; const from = put(by, at[0]); drums.set(by.id, Math.hypot(from.x - rope!.to.x, from.y - rope!.to.y) / size(by)); }
      tethers(hulls, now, calm, dt); links.draw(g, d, hulls, (id) => { const by = seen.get(id), at = by === undefined || by.wreck ? undefined : ship(by).hauls; return by === undefined || at === undefined ? null : [put(by, at[0]), put(by, at[1])]; }, now, calm, dt); lines(now, calm, heat); feeds(now, calm, dt);
      // The great one is behind all others, but when it comes down over her.
      for (const q of [...seen.values()].toSorted((a, b) => rank(a) - rank(b))) {
        if (!q.wreck) { if (q.late?.plate !== 1) draw(q, now, calm); continue; }
        // Its empty frame still stands.
        const broke = born.get(q.id); if (broke !== undefined && !calm && now - broke.t < broke.holds) continue;
        // What is left of it lies at first where it lay in the ship, and comes away from the rest.
        const s = ship(q), p = born.get(q.id), on = p === undefined || calm ? 1 : isBeaten(s.left) ? soft(0.1, 1.2, now - p.t) : soft(0, 0.55, now - p.t - p.holds), { w } = leftOf(s), hangs = TURN + q.lean + 0.5 * (hash(q.id) - 0.5) + /* a slab lies on its long side, as every other piece does: upright, it was hidden under the hand that has it (asked for so, 2026-12-24) */ (standing(s) ? Math.PI / 2 : 0), lies = hangs + (/* a block of stone has no bow, and stands there level (asked for so, 2026-12-24) */ (s.level === true ? 0 : DOWN) - hangs) * soft(0.1, 0.9, q.into?.way ?? 0), nests = soft(0, 1, q.nests?.way ?? 0), k = ((q.r * s.long.far) / s.w) * (typeof s.left === 'string' ? CRUSHED : s.left.kept ?? BOW);
        // As it tore its bow hung down; where that was `breaks` has said.
        const was = p === undefined ? { turn: lies, k } : { turn: p.turn - bends(p), k: p.k };
        g.save(); if (q.into !== undefined) opening(q.into); g.setTransform(d, 0, 0, d, q.at.x * d, q.at.y * d); g.rotate((was.turn + (lies - was.turn) * on) * (1 - nests)); g.globalAlpha = q.alpha + (1 - q.alpha) * nests; const long = w * (was.k + (k - was.k) * on); { const all = long + ((q.nests?.long ?? long) - long) * nests; if (q.sawn === undefined) paintWreck(g, art, s, all); else paintSawn(g, art, s, all, q.sawn.side); } g.restore();
      }
      const hanging = [...seen.values()].filter((q) => !q.wreck && (q.late?.plate ?? 0) > 0), one = hanging[0], gang = one === undefined ? undefined : ship(one).gang;
      if (one !== undefined && gang !== undefined) paintMassed(g, art, d, gang, { at: { x: hanging.reduce((n, q) => n + q.at.x, 0) / hanging.length, y: hanging.reduce((n, q) => n + q.at.y, 0) / hanging.length }, r: one.r, turn: TURN, plate: one.late!.plate! }, now, calm);
      for (const p of parting) parts(g, art, p, now - p.t, d);
      g.globalAlpha = 1; g.filter = 'none';
    },
    dispose() { glow.dark(); all.dispose(); },
    breaks(id, wreck) { const p = leaves(id, false, wreck !== null); if (p !== null && wreck !== null) { born.set(wreck, p); which.set(wreck, which.get(id) ?? 0); } all.breaks(id, wreck); if (p === null) return undefined; const { mid } = leftOf(p.s), [x, y] = turnedBy(bentTo(p, mid, -1).map((c, i) => (c - p.s.mid[i]!) * p.k) as unknown as P, p.turn); return { tears: p.holds, hauls: isBeaten(p.s.left) ? 1.7 * HAULS : HAULS, off: { x, y }, ...(p.s.made.t === 'stone' && p.holds > 0 ? { comes: (since: number) => hauledTo(since) * p.k * p.s.w } : {}) }; },
    goesOff: (id) => leaves(id, true) !== null || (all.goesOff?.(id) ?? false),
    block(id) {
      const q = seen.get(id), s = q === undefined || q.wreck ? undefined : ship(q); if (q === undefined || s?.made.t !== 'stone') return null; const [x, y, w, h] = s.made.body, k = size(q), from = ([a, b]: P): Spot => ({ x: (a - s.mid[0]) * k, y: (b - s.mid[1]) * k }), mid = from([x, y + h / 2]);
      return { left: mid.x, right: mid.x + w * k, y: mid.y, thick: (h / 2) * k, hollows: (s.made.holds ?? []).map(from) };
    },
    portrait(id) {
      const q = seen.get(id); if (q === undefined || q.wreck || !mine(q) || !ready.has(q.kind)) return null; const s = ship(q), k = size(q) * swells(q, s), dots = Math.min(1, FINE * k * d), im = document.createElement('canvas'), c = im.getContext('2d')!; im.width = Math.ceil((s.w + 2 * EDGE) * dots); im.height = Math.ceil((Math.max(2 * s.mid[1], s.high ?? 0) + 2 * EDGE) * dots);
      c.imageSmoothingQuality = 'high'; c.scale(dots, dots); c.translate(EDGE, EDGE); if (q.white === true) c.filter = lined({ ...q, lit: 0, shake: 0 }, dots / (k * d)); paintShip(c, art, s, { ...QUIET, open: jaws.get(id) ?? 0, dark: 0 });
      return { im, mid: [(s.mid[0] + EDGE) * dots, (s.mid[1] + EDGE) * dots], at: q.at, turn: turned(q), k: k / dots, fires: s.fires.map(([x, y, high]) => [(x + EDGE) * dots, (y + EDGE) * dots, high * dots] as const) };
    },
    landed: () => { const all = landed; landed = []; return all; },
    gun(id) { const q = seen.get(id); return q === undefined || q.wreck ? all.gun(id) : put(q, ship(q).bow); },
    hollow(id, wreck) { const q = seen.get(id), hangs = q === undefined || q.wreck ? undefined : ship(q).hangs; return q === undefined || hangs === undefined ? null : { ...put(q, hangs.stands === true ? inHollow(q, hangs.at, wreck, hangs.size) : hangs.at), long: 1.7 * q.r * hangs.size }; },
    bears(id) { const q = seen.get(id); if (q === undefined || q.wreck) return []; const s = ship(q), down = sags(q, s), back = buckles(q, s); return (s.bears ?? []).map(([x, y]) => put(q, [x, y + down * sagAt(s, x) + back * (s.mid[0] - x)])); },
    plates(id, from, way) {
      const q = seen.get(id); if (q === undefined || q.wreck || !mine(q)) return null; const s = ship(q), k = size(q), it = outlined(s), a = way - turned({ ...q, lean: 0 }), [x, y] = own({ ...q, lean: 0 }, { x: q.at.x + from.x, y: q.at.y + from.y }), c = Math.cos(a), z = Math.sin(a);
      let far = 0; for (let n = 0; n <= 0.75 * s.thick; n += ROUGH) if (it.there(x + n * c, y + n * z)) far = n; /* caught, its bow and its stern hang down */ return (far + 0.09 * (near.get(id) ?? 0) * Math.abs(x - s.mid[0]) * z) * k;
    },
    off(id, at) {
      const link = links.off(id, at); if (link !== null) return link;
      const q = seen.get(id); if (q === undefined) return all.off?.(id, at) ?? null; if (q.wreck) return null;
      const s = ship(q), large = swells(q, s), near = own(q, at), x = s.bow[0] + (near[0] - s.bow[0]) / large, /* held, its bow and its stern hang down */ y = s.bow[1] + (near[1] - s.bow[1]) / large - sags(q, s) * sagAt(s, x) - buckles(q, s) * Math.abs(x - s.mid[0]);
      // The nearest of its columns, with no list made for each question: while something is carried this is asked some hundred thousand times, and the page stood still for fourteen seconds (reported 2026-12-27).
      const rim = rimOf(s, jaws.get(id) ?? 0), half = ROUGH / 2; let least = Infinity;
      for (const c of rim) {
        const wide = Math.max(0, Math.abs(x - c[0]) - half); if (wide * wide >= least) continue;
        const high = Math.max(c[1] - y - half, 0, y - c[2] - half), far = wide * wide + high * high; if (far < least) { least = far; if (far === 0) break; }
      }
      return Math.sqrt(least) * size(q) * large;
    },
    panes(id) { const q = seen.get(id), made = q === undefined || q.wreck ? null : ship(q).made; return q === undefined || made?.t !== 'panes' ? [] : made.at.map(([x, y, w, h]) => ({ ...put(q, [x + w / 2, y + h / 2]), r: (h / 2) * size(q), wide: (w / 2) * size(q) })); },
    along(id) { const q = seen.get(id), s = q === undefined || q.wreck ? undefined : ship(q); if (q !== undefined && s?.made.t === 'panes') return /* no sign lies on a pane */ s.made.at.flatMap(([x, y, w, h]) => [0.25, 0.75].map((u) => put(q, [x + u * w, y + h / 2]))); if (q !== undefined && s?.made.t === 'stone') { const where = pieces(q, clock); return s.made.pieces.map(({ cut: [x, y, w, h] }, i) => put(q, [x + w / 2 + (where?.[i]?.[0] ?? 0), y + h / 2 + (where?.[i]?.[1] ?? 0)])); } return q === undefined || s?.glass === undefined ? [] : [0.05, 0.25, 0.45, 0.65, 0.8, 0.95].map((u) => put(q, [u * s.w, s.mid[1]])); },
    slim(kind, along) { const s = shipOf(kind, 0); if (s?.spar === undefined) return false; const x = s.mid[0] - (along * s.w) / s.long.held; return x > s.spar[0] && x < s.spar[1]; },
    tall: (kind) => { const made = shipOf(kind, 0)?.made; return made?.t === 'panes' || (made?.t === 'stone' && made.holds !== undefined); },
    outline: (kind) => { const s = shipOf(kind, 0), name = s === null ? undefined : forPage(s)[0]; return name === undefined ? (all.outline?.(kind) ?? null) : (had.get(name) ?? null); },
    pushed(id) {
      const q = seen.get(id), s = q === undefined || q.wreck ? undefined : ship(q); if (q?.blow == null || s?.great === undefined || q.blow.t < -0.03 || q.blow.t > s.way.stays) return [];
      const tip = put(q, s.bow), k = size(q) * (q.blow.p.large ?? 1), c = Math.cos(turned(q)) * k, z = Math.sin(turned(q)) * k; return s.great.plates.map(([x, y]) => ({ x: tip.x + (x - s.bow[0]) * c - (y - s.bow[1]) * z, y: tip.y + (x - s.bow[0]) * z + (y - s.bow[1]) * c }));
    },
    before(id, c) {
      const q = seen.get(id); if (q?.blow == null || q.wreck) return; const s = ship(q); if (s.made.t !== 'shears' || q.blow.p.late !== undefined || q.blow.p.near < 0.5) return; const tip = put(q, s.bow), k = size(q);
      c.save(); c.translate(tip.x, tip.y); c.rotate(turned(q)); c.scale(k, k); c.translate(-s.bow[0], -s.bow[1]); c.globalAlpha = q.alpha * soft(0.5, 0.7, q.blow.p.near); c.filter = bright(q); paintFront(c, art, s.made, jaws.get(id) ?? 0); c.restore();
    },
    shoves: () => parting.flatMap((p) => shovedAt(p, clock - p.t)),
    // Over the hand it strikes; what is still under its bow stays there.
    shoots(id, c) {
      const q = seen.get(id), great = q === undefined || q.wreck ? undefined : ship(q).great; if (q === undefined || great === undefined || q.knocks == null) return false; const [x, y] = great.root, tip = put(q, ship(q).bow), k = size(q);
      c.save(); c.translate(tip.x, tip.y); c.rotate(turned(q)); c.scale(k, k); c.translate(-ship(q).bow[0], -ship(q).bow[1]); c.beginPath(); c.rect(-4000, -4000, 8000, 8000); c.arc(x, y, UNDER, 0, 7); c.clip('evenodd'); tine(c, great, own(q, q.knocks.to), q.knocks.t); c.restore(); return true;
    },
    covers(c) { const how = Math.max(0, ...[...seen.values()].map((q) => (rank(q) > 0 ? soft(1.02, 1.12, q.blow?.p.large ?? 1) : 0))); if (how === 0) return 0; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = how; c.drawImage(over, 0, 0, c.canvas.width, c.canvas.height); c.restore(); return how; },
    hides: (at, but) => [...seen.values()].some((q) => q.id !== but && !q.wreck && lies(q, at)) || (all.hides?.(at, but) ?? false),
    there: (kind) => isPainted(kind) || (all.there?.(kind) ?? true),
    ...(all.long === undefined ? {} : { long: (kind: string) => shipOf(kind, 0)?.long.far ?? (all.long as (kind: string) => number)(kind) }),
    size(W, H, dpr) { d = Math.min(2, Math.max(1, dpr)); over.width = Math.round(W * d); over.height = Math.round(H * d); all.size(W, H, dpr); },
  };
}
