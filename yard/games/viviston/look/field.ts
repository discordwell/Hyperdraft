// A wreck field in the new look: what drifts there, large in the dark over her, and her hands, of which each thing takes so many. Pointed at, exactly these rise and reach for it; taken, they have hold of it and stay with it, and what the hands left are too few for sinks back into the dark (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { her, under } from '../client/her-layer.tsx';
import { opening } from '../client/move/pace.ts';
import { clamp, hash, herBack, picture, url } from './art.ts';
import { inked } from './dress.ts';
import { fetched } from './fetched.ts';
import { bowed } from './calls/call.ts';
import { onPage, type Pose } from '../client/hold-hand.ts';
import { elbowOf, growsAt, risen, sideOf } from './crane.ts';
import { STRIP, wristIn } from './cuff.ts';
import { HOLD } from './holds.ts';
import { atRest, PALM, restsAt, ROOTED, type Row } from './rests.ts';

/** One picture of a thing: where it comes from, how much of it from the top is drawn, and where in the thing it lies: its middle, how wide, how it is turned; all in widths of the thing. */
export type Piece = { readonly src: string; readonly upper?: number; readonly at?: readonly [x: number, y: number]; readonly wide?: number; readonly turn?: number };
export type Lying = {
  readonly id: string; readonly pieces: readonly Piece[]; readonly hands: number; readonly lifted: boolean;
  /** She has the hands for it, and may. */ readonly open: boolean; /** It is hers now, and is seen in her. */ readonly gone?: boolean;
  /** Its middle, and the room it has: in the pixels of the page the field is laid for. */ readonly at: Spot; readonly wide: number; readonly high: number;
};
/** `across`, `down`: how much of it is there of its room. */
type Lit = { readonly light: HTMLCanvasElement; readonly dark: HTMLCanvasElement; readonly w: number; readonly h: number; readonly across: number; readonly down: number; /** Whether there is something of it, in halves of it from its middle. */ readonly there: (x: number, y: number) => boolean };
/** What an arm has to do: with which thing, and which of the hands on it. */
type Work = { readonly id: string; readonly slot: number; readonly holds: boolean };

/** How long a hand takes there and back, how long a thing takes to come down with it, or to sink back, ms. */
const MS = { reaches: 260, comes: 340, light: 190 } as const;
/** How much nearer to her a thing hangs that she has, and how much smaller one is that has sunk back; in heights of its room. */
const HAUL = 0.22, FAR = 0.84;
/** How large a hand is that is at work, and how far a hand gets that has not enough others with it. */
const LARGE = 1.3, SHORT = 0.4;
/** From the middle of an open palm to its fingertips, in halves of a palm. */
const TIPS = 3.1;
/** Where each hand has a thing that takes so many of them, the leftmost arm first: how far from its middle, in halves of what is seen of it, how the hand leans, as a clock turns, and whether its thumb is on its left. At the lower corners from both sides, a third from below; of four, two have it by its sides and two from below; so the thing lies before the palms, and nothing of it is hidden but where a thumb is (asked for so, 2026-12-23). */
type Grip = { readonly x: number; readonly y: number; readonly leans: number; readonly other: boolean };
const LOW: readonly [Grip, Grip] = [{ x: -0.74, y: 0.66, leans: 0.5, other: false }, { x: 0.74, y: 0.66, leans: -0.5, other: true }], MID: Grip = { x: 0.06, y: 0.7, leans: 0, other: false };
const GRIPS: Readonly<Record<number, readonly Grip[]>> = { 1: [MID], 2: LOW, 3: [LOW[0], MID, LOW[1]], 4: [{ x: -0.8, y: -0.1, leans: 0.75, other: false }, { x: -0.4, y: 0.7, leans: 0.2, other: false }, { x: 0.4, y: 0.7, leans: -0.2, other: true }, { x: 0.8, y: -0.1, leans: -0.75, other: true }] };
/** How far from one another the arms on one thing come out of her, and the last place by her brow where one does, from her middle; in lengths of hers. */
const SPREAD = 0.078, BROW = 0.31;
/** So far in from its edge a hand has it, in halves of what is seen of it; and into how many squares it is cut to find that edge. */
const IN = { side: 0.2, foot: 0.26 } as const, EYE = 48;
/** How large the picture of a holding hand is, in lengths of hers to one of its dots; and how long a hand takes to close, ms. */
const HELD = 0.000262, CLOSES = 130;
/** How much of their height her arms at rest have room for under what hangs there. */
const ROOM = 0.55;
const DARK = '13,3,16';
const TAU = Math.PI * 2, ease = (q: number): number => { const t = clamp(q); return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };
const sheet = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }), g = c.getContext('2d') as CanvasRenderingContext2D; g.imageSmoothingQuality = 'high'; return [c, g]; };

/** What drifts far behind in ink: which half of whom, where it lies in its picture, and where on the page, how long and how it is turned (`fleet/cut_act1.py`). */
const TORN: readonly (readonly [name: string, box: readonly [number, number, number, number], at: readonly [number, number], long: number, turn: number])[] = [
  ['grinder-ink-bow', [0, 0, 659, 630], [110, 590], 250, -0.5], ['raider-ink-stern', [0, 0, 581, 455], [1404, 505], 190, 0.5], ['raider-ink-bow', [0, 0, 660, 325], [1010, 520], 200, 0.35], ['catcher-ink-stern', [0, 0, 567, 236], [545, 470], 190, -0.3],
];
const PLATES = { wide: 532, boxes: [[9, 41, 134, 78], [269, 30, 125, 94], [399, 39, 123, 82], [381, 154, 140, 87], [140, 28, 116, 95]] as readonly (readonly [number, number, number, number])[], lie: [[0, 1330, 505, 90, 0.6], [1, 60, 330, 62, 1.9], [2, 1085, 440, 50, 2.6], [3, 292, 470, 56, 0.2], [4, 1452, 330, 64, 1.1], [1, 226, 640, 70, 2.2], [0, 700, 470, 46, 0.4]] as const } as const;

/** A thing as it hangs there: its pictures put together, lit from the upper left, its other side in the dark; and the same sunk back into it. `w`, `h`: its room, in dots. */
async function lit(pieces: readonly Piece[], w: number, h: number): Promise<Lit> {
  const got = await Promise.all(pieces.map(async (p) => [p, await fetched(p.src)] as const)), [raw, r] = sheet(w * 1.3, h * 1.3); r.translate(raw.width / 2, raw.height / 2); let across = 0.9 * w, down = 0.9 * h;
  for (const [{ upper = 1, at = [0, 0], wide = 1, turn = 0 }, im] of got) {
    const high = im.height * upper, k = got.length === 1 ? Math.min(w / im.width, h / high) : (w * wide) / im.width; r.save(); r.translate(at[0] * w, at[1] * w); r.rotate(turn);
    const [one, o] = sheet(im.width * k, high * k); o.drawImage(im, 0, 0, im.width, high, 0, 0, one.width, one.height); if (got.length === 1) [across, down] = [one.width, one.height];
    // An arm that is painted with it goes out in the dark.
    if (upper < 1) { o.globalCompositeOperation = 'destination-out'; const ends = o.createLinearGradient(0, one.height * 0.72, 0, one.height); ends.addColorStop(0, 'rgba(0,0,0,0)'); ends.addColorStop(1, '#000'); o.fillStyle = ends; o.fillRect(0, 0, one.width, one.height); }
    r.drawImage(one, -one.width / 2, -one.height / 2); r.restore();
  }
  const over = (paint: (g: CanvasRenderingContext2D, c: HTMLCanvasElement) => void): HTMLCanvasElement => { const [c, g] = sheet(raw.width, raw.height); g.drawImage(raw, 0, 0); g.globalCompositeOperation = 'source-atop'; paint(g, c); return c; };
  const shade = (g: CanvasRenderingContext2D, c: HTMLCanvasElement): void => {
    if (inked) return; // a drawing has its light in it
    // One warm light for all that lies there, whatever it was painted in.
    g.fillStyle = 'rgba(196,142,120,.2)'; g.fillRect(0, 0, c.width, c.height);
    const falls = g.createLinearGradient(c.width * 0.24, c.height * 0.12, c.width * 0.72, c.height * 0.94); falls.addColorStop(0, 'rgba(255,228,204,.2)'); falls.addColorStop(0.32, `rgba(${DARK},0)`); falls.addColorStop(0.7, `rgba(${DARK},.4)`); falls.addColorStop(1, `rgba(${DARK},.76)`); g.fillStyle = falls; g.fillRect(0, 0, c.width, c.height);
  };
  const [eye, e] = sheet(EYE, EYE); e.drawImage(raw, (raw.width - across) / 2, (raw.height - down) / 2, across, down, 0, 0, EYE, EYE); const dots = e.getImageData(0, 0, EYE, EYE).data, cell = (v: number): number => Math.min(EYE - 1, Math.max(0, Math.round(((v + 1) / 2) * EYE - 0.5))); void eye;
  return { there: (x, y) => dots[(cell(y) * EYE + cell(x)) * 4 + 3]! > 120, light: over(shade), dark: over((g, c) => { shade(g, c); if (inked) g.globalCompositeOperation = 'destination-in'; g.fillStyle = inked ? 'rgba(0,0,0,.4)' : `rgba(${DARK},.66)`; g.fillRect(0, 0, c.width, c.height); }), w: raw.width, h: raw.height, across, down };
}

/** Where on it a hand has it: in from the edge that is there, seen from the side or from below. */
function taken({ x, y }: Grip, { there }: Lit): Spot {
  const step = 2 / EYE; if (Math.abs(x) > 0.5) { const out = Math.sign(x); for (let row = y; row > -0.4; row -= step) for (let at = 1; at > 0.1; at -= step) if (there(out * at, row)) return { x: out * Math.max(0.12, at - IN.side), y: row }; return { x, y }; }
  for (let at = 1; at > -0.4; at -= step) if (there(x, at)) return { x, y: at - IN.foot }; return { x, y };
}

export type Told = { readonly things: readonly Lying[]; readonly hands: number; readonly box: DesignBox; readonly stand: Stand };
export class Field {
  private readonly canvas = Object.assign(document.createElement('canvas'), { className: 'lk-call-seen' });
  private readonly g = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  /** What lies far behind, behind her too. */ private readonly back = Object.assign(document.createElement('canvas'), { className: 'lk-call-seen' });
  private readonly arms: Arms; private readonly how: { readonly calm: boolean; readonly pace: () => number };
  private told: Told | null = null; private pointed: string | null = null; private frame = 0; private last = 0; private dots = 1; private from = -1;
  private readonly seen = new Map<string, Lit>(); private asked = '';
  /** How far each thing has come to her, 0 to 1, how far it has sunk back, and how plainly it is pointed at. */ private readonly is = new Map<string, { has: number; sunk: number; near: number; gone: number }>();
  /** What each arm does or did last, and how far it is there. */ private readonly works = new Map<number, { work: Work; far: number; on: boolean; short: boolean; /** How far it has closed. */ shut: number }>();
  /** The arms of the hands that have something: they come up from behind her. */ private readonly rear = Object.assign(document.createElement('div'), { className: 'lk-call-seen' }); private readonly holds: Arms; private hand: readonly [HTMLImageElement, HTMLImageElement] | null = null;
  constructor(host: HTMLElement, make: (host: HTMLElement) => Arms, how: { readonly calm: boolean; readonly pace: () => number }) {
    this.how = how; host.append(this.canvas); under().hold.append(this.back, this.rear); this.arms = make(host); this.holds = make(this.rear); void Promise.all([fetched(url('hold-up')), fetched(url('hold-up-front'))]).then((both) => { this.hand = both; }); this.draw = this.draw.bind(this); this.frame = requestAnimationFrame(this.draw);
  }
  tells(told: Told): void {
    this.told = told; const { box } = told, dots = (this.dots = Math.min(2, devicePixelRatio)), size = `${innerWidth} ${innerHeight} ${dots} ${box.scale}`;
    if (this.asked !== size) { this.asked = size; for (const c of [this.canvas, this.back]) { c.width = Math.round(innerWidth * dots); c.height = Math.round(innerHeight * dots); } for (const a of [this.arms, this.holds]) a.size(innerWidth, innerHeight, devicePixelRatio); this.seen.clear(); void this.wrecks(); for (const t of told.things) void lit(t.pieces, t.wide * box.scale * dots, t.high * box.scale * dots).then((l) => { if (this.asked === size) this.seen.set(t.id, l); }); }
    this.gives();
  }
  points(id: string | null): void { this.pointed = id; this.gives(); }
  dispose(): void { cancelAnimationFrame(this.frame); this.arms.dispose(); this.holds.dispose(); for (const x of [this.canvas, this.back, this.rear]) x.remove(); }

  /** Which hands go where: those that have a thing keep it; to the one pointed at go as many as it takes, or what is left. */
  private gives(): void {
    const { told } = this; if (told === null) return; const byId = new Map(told.things.map((t) => [t.id, t])), wants = told.things.filter((t) => t.lifted || t.id === this.pointed);
    for (const w of this.works.values()) { const t = byId.get(w.work.id); w.on = t !== undefined && wants.includes(t); }
    for (const t of wants.toSorted((a, b) => Number(b.lifted) - Number(a.lifted))) {
      const mine = [...this.works].filter(([, w]) => w.on && w.work.id === t.id), taken = new Set(mine.map(([, w]) => w.work.slot)), slots = Array.from({ length: t.hands }, (_, i) => i).filter((i) => !taken.has(i));
      const free = Array.from({ length: told.hands }, (_, i) => i).filter((i) => this.works.get(i)?.on !== true), at = this.at(t);
      const bad = (i: number): number => { const rest = this.rest(i), root = rest?.root.x ?? 0; return Math.abs(root - at.x) + 2.4 * Math.max(0, 0.12 * this.long() - Math.abs(root - at.x)); };
      const there = t.lifted && opening() === 0 ? 1 : 0, go = free.toSorted((a, b) => bad(a) - bad(b)).slice(0, slots.length).toSorted((a, b) => a - b); go.forEach((arm, n) => this.works.set(arm, { work: { id: t.id, slot: slots[n]!, holds: t.lifted }, far: this.works.get(arm)?.far ?? there, on: true, short: false, shut: there }));
      const few = !t.lifted && mine.length + go.length < t.hands; for (const w of this.works.values()) if (w.on && w.work.id === t.id) { w.work = { ...w.work, holds: t.lifted }; w.short = few; }
    }
  }
  private long(): number { const t = this.told; return t === null ? 0 : t.stand.w * t.box.scale; }
  private mid(): number { const t = this.told!; return t.stand.x * t.box.scale + t.box.offset.x; }
  private rest(i: number) { return restsAt(i, this.row()); }
  private row(): Row { return { many: this.told!.hands, mid: this.mid(), long: this.long(), high: ROOM }; }
  /** Where each hand on a thing has it, and where along her its arm grows: at its own place or as near to the hand as it has to, over her back and not out of her engines or her brow, and beside the others. */
  private hold(x: Lying, now: number): readonly { readonly on: Spot; grows: number; readonly grip: Grip }[] {
    const h = this.hangs(x, now), l = this.seen.get(x.id), page = this.told!.box.scale, long = this.long(), [c, z] = [Math.cos(h.turn), Math.sin(h.turn)], from = herBack.from(), to = this.mid() + BROW * long, own = new Map([...this.works].filter(([, w]) => w.work.id === x.id).map(([i, w]) => [w.work.slot, this.rest(i)?.root.x]));
    const all = GRIPS[Math.min(4, x.hands)]!.map((grip, slot) => { const at = l === undefined ? grip : taken(grip, l), [gx, gy] = [(at.x * (l?.across ?? 0) * h.size) / this.dots / 2, (at.y * (l?.down ?? 0) * h.size) / this.dots / 2], on = { x: h.x + gx * c - gy * z, y: h.y + gx * z + gy * c }, mine = own.get(slot) ?? on.x; return { on, grip, grows: ROOTED ? mine : clamp(growsAt(mine, on.x, sideOf(on.x, mine, undefined, page), 0, page), from, to) }; }); if (ROOTED) return all;
    for (let i = all.length - 2; i >= 0; i--) all[i]!.grows = Math.min(all[i]!.grows, all[i + 1]!.grows - SPREAD * long);
    for (let i = 0; i < all.length; i++) all[i]!.grows = Math.max(all[i]!.grows, i === 0 ? from : all[i - 1]!.grows + SPREAD * long);
    return all;
  }
  /** The middle of its room, in the window. */
  private at({ at: { x, y } }: Lying): Spot { const { scale: k, offset } = this.told!.box; return { x: x * k + offset.x, y: y * k + offset.y }; }
  /** How a thing hangs now: its middle, how it is turned, how large it is, and the lower edge of what is seen of it. */
  private hangs(t: Lying, now: number): { readonly x: number; readonly y: number; readonly turn: number; readonly size: number; readonly foot: number } {
    const { x, y } = this.at(t), k = this.told!.box.scale, { has, sunk } = this.is.get(t.id) ?? { has: 0, sunk: 0 }, seed = hash(t.id), free = 1 - 0.8 * ease(has), sways = this.how.calm ? 0 : Math.sin(now * (0.42 + 0.2 * seed) + seed * TAU), size = (1 - (1 - FAR) * ease(sunk)) * (1 - 0.06 * ease(has));
    const low = y + (HAUL * t.high * ease(has) + free * (5 * sways + 9 * (seed - 0.5))) * k; return { x: x + free * 3 * k * Math.cos(now * 0.31 + seed * 9), y: low, turn: free * (0.05 * (seed - 0.5) + 0.022 * sways), size, foot: low + 0.5 * (this.seen.get(t.id)?.down ?? 0) * (size / this.dots) };
  }

  private draw(t: number): void {
    this.frame = requestAnimationFrame(this.draw); const { told, g, dots, how } = this; if (told === null || her()?.coming() !== false) return; if (this.from < 0) { if (this.hand === null || told.things.some((x) => !this.seen.has(x.id))) return; this.from = opening() === 0 ? 0 : t; this.gives(); }
    const k = Math.max(0.01, how.pace()), dt = Math.min(100, t - this.last), now = how.calm ? 0 : t / 1000, come = how.calm ? 1 : clamp((t - this.from) / (420 * k)), long = this.long(), size = PALM * long * LARGE, to = (was: number, end: number, ms: number): number => (how.calm ? end : was + Math.sign(end - was) * Math.min(Math.abs(end - was), dt / (ms * k))); this.last = t;
    for (const x of told.things) { const was = this.is.get(x.id) ?? { has: x.lifted ? 1 : 0, sunk: x.lifted || x.open || opening() > 0 ? 0 : 1, near: 0, gone: 0 }; this.is.set(x.id, { gone: to(was.gone, x.gone === true ? 1 : 0, MS.reaches), has: to(was.has, x.lifted ? 1 : 0, MS.comes), sunk: to(was.sunk, x.lifted || x.open ? 0 : 1, MS.comes), near: to(was.near, this.pointed === x.id ? 1 : 0, MS.light) }); }
    g.setTransform(dots, 0, 0, dots, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.imageSmoothingQuality = 'high';
    const byId = new Map(told.things.map((x) => [x.id, x])), reaches: Reach[] = [], held: Reach[] = [], poses = new Map<string, { readonly pose: Pose; readonly seen: number }[]>(), all = new Map<string, ReturnType<Field['hold']>>();
    for (let i = 0; i < told.hands; i++) {
      const it = atRest(`field${i}`, i, this.row(), how.calm ? null : t); if (it === null) continue; const { rest, lies } = it;
      const w = this.works.get(i), x = w === undefined ? undefined : byId.get(w.work.id); if (w === undefined || x === undefined) { reaches.push(lies); continue; }
      const holds = w.work.holds && w.on; w.shut = to(w.shut, holds && w.far >= 1 ? 1 : 0, CLOSES); if (w.shut === 0 || w.on) w.far = to(w.far, w.on ? 1 : 0, MS.reaches); if (w.far === 0) { if (!w.on) this.works.delete(i); reaches.push(lies); continue; }
      const { on, grip, grows } = (all.get(x.id) ?? all.set(x.id, this.hold(x, now)).get(x.id)!)[w.work.slot]!, root = ROOTED ? rest.root : { x: grows, y: her()?.under(grows)?.y ?? rest.root.y };
      if (w.shut > 0) {
        const pose = this.pose(on, root, grip, w.shut), arm = this.arm(i, pose, root); if (arm !== null) held.push(arm); poses.set(x.id, [...(poses.get(x.id) ?? []), { pose, seen: ease(w.shut) }]);
        if (w.shut >= 1) continue;
      }
      // An open hand stops short of it, on the way there from its arm: with its fingertips at the edge, or among those that are too few, far off.
      const far = Math.max(1, Math.hypot(on.x - root.x, on.y - root.y)), off = (holds ? 1.6 : TIPS) * size, there = { x: on.x - ((on.x - root.x) / far) * off, y: on.y - ((on.y - root.y) / far) * off + 0.5 * size }, reach = w.short ? SHORT : 1, end = { x: lies.palm.x + (there.x - lies.palm.x) * reach, y: lies.palm.y + (there.y - lies.palm.y) * reach }, q = ease(w.far), slid = ROOTED ? null : her()?.under(rest.root.x + (grows - rest.root.x) * q * reach);
      if (w.shut < 0.5) reaches.push({ ...lies, ...(slid == null ? {} : { root: { x: slid.x, y: slid.y }, out: { x: slid.nx, y: slid.ny } }), size: lies.size * (1 + (LARGE - 1) * q), palm: bowed(lies.palm, end, q, 0.03 * long), lit: 1 });
    }
    for (const x of told.things.toSorted((a, b) => Number(a.lifted) - Number(b.lifted))) {
      const l = this.seen.get(x.id), s = this.is.get(x.id)!; if (l === undefined) continue; const h = this.hangs(x, now), dark = ease(s.sunk), put = (c: HTMLCanvasElement, much: number): void => { if (much <= 0.004) return; g.globalAlpha = much * come * (1 - ease(s.gone)); g.drawImage(c, -l.w / dots / 2, -l.h / dots / 2, l.w / dots, l.h / dots); }, hands = poses.get(x.id) ?? [];
      // All of a hand behind it, and its thumb before it.
      for (const p of hands) this.lays(p, false);
      g.save(); g.translate(h.x, h.y); g.rotate(h.turn); g.scale(h.size, h.size); if (dark > 0) put(l.dark, 1); put(l.light, 1 - dark); if (!inked && s.near + s.has > 0) { g.globalCompositeOperation = 'lighter'; put(dark > 0.5 ? l.dark : l.light, 0.16 * s.near + 0.12 * ease(s.has)); } g.restore();
      for (const p of hands) this.lays(p, true);
    }
    this.holds.draw(held, t / 1000, how.calm);
    this.arms.draw(reaches, t / 1000, how.calm);
    this.back.style.transform = how.calm ? '' : `translate(${(7 * Math.sin(now * 0.07)).toFixed(2)}px, ${(4 * Math.sin(now * 0.11)).toFixed(2)}px) scale(1.012)`;
  }
  private lays({ pose: { hand: { pinch }, at, turn, size, other }, seen }: { readonly pose: Pose; readonly seen: number }, front: boolean): void {
    const { g } = this, im = this.hand![front ? 1 : 0]; g.save(); g.globalAlpha = seen; g.translate(at.x, at.y); g.rotate(turn); g.scale(other ? -size : size, size); g.drawImage(im, -pinch.x, -pinch.y); g.restore();
  }
  /** How a hand of hers has it: it leans the way its arm comes, and more so where the thing hangs beyond her stern or her brow. These two, `pose` and `arm`, are all that says how an arm of hers looks that holds something here. */
  private pose(on: Spot, root: Spot, grip: Grip, shut: number): Pose {
    const long = this.long(), comes = clamp(Math.atan2(on.x - root.x, 1.5 * Math.max(1, root.y - on.y)), -1.2, 1.2), beyond = grip.leans !== 0 ? 0 : clamp(Math.max(herBack.from() - on.x, on.x - this.mid() - BROW * long) / (0.1 * long));
    return { hand: HOLD, at: on, turn: grip.leans * (0.72 - 0.3 * Math.abs(comes)) + (0.62 + 0.5 * beyond) * comes, size: HELD * long * (0.94 + 0.06 * ease(shut)), other: grip.other };
  }
  /** The arm that goes over into the painted wrist of such a hand. */
  private arm(i: number, pose: Pose, root: Spot): Reach | null {
    const cuff = wristIn(this.hand![0], pose.hand); if (cuff === null) return null; const k = this.told!.box.scale, begins = onPage(pose, cuff.begins), whole = onPage(pose, cuff.whole), half = [cuff.begins.half * pose.size, cuff.whole.half * pose.size] as const, far = Math.max(1, Math.hypot(whole.x - begins.x, whole.y - begins.y)), [x, y] = [(whole.x - begins.x) / far, (whole.y - begins.y) / far];
    const base = ROOTED ? root : { x: root.x, y: root.y + 60 * k }, wrist = { x: begins.x - x * 1.8 * half[0], y: begins.y - y * 1.8 * half[0] }, elbow = ROOTED ? risen({ root, wrist, size: half[0] * 1.7 }) : elbowOf({ root: base, wrist, x, y, back: her()?.under(wrist.x)?.y ?? root.y, over: 0, rise: 125 * k });
    return { id: `held${i}`, looks: 'plain', metal: false, root: base, palm: begins, on: null, size: half[0] * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, cuff: { begins, whole, half, elbow, shade: { of: cuff.strip, x: STRIP / 2, mid: cuff.whole.x, half: cuff.whole.half * (pose.other ? -1 : 1) }, past: false, dim: 0 } };
  }
  /** The same in ink: ships torn in two and their painted plates, pale with the distance. */
  private async drifts(): Promise<void> {
    const size = this.asked, halves = await Promise.all(TORN.map(([name]) => picture(name))), plates = await picture('splinters'); if (this.asked !== size || this.told === null) return;
    const c = this.back.getContext('2d') as CanvasRenderingContext2D, { scale, offset, size: page } = this.told.box, [across, down] = [page.w / 1500, page.h / 811], k = scale * this.dots * across, f = plates.width / PLATES.wide; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.back.width, this.back.height); c.imageSmoothingQuality = 'high';
    const cut = (im: Painting, [x, y, w, h]: readonly [number, number, number, number], at: readonly [number, number], long: number, turn: number, seen: number): void => { const s = (long * k) / w; c.save(); c.globalAlpha = seen; c.translate((at[0] * across * scale + offset.x) * this.dots, (at[1] * down * scale + offset.y) * this.dots); c.rotate(turn); c.drawImage(im, x, y, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s); c.restore(); };
    TORN.forEach(([, box, at, long, turn], i) => cut(halves[i]!, box, at, long, turn, 0.42)); PLATES.lie.forEach(([n, x, y, long, turn]) => { const [a, b, w, h] = PLATES.boxes[n]!; cut(plates, [a * f, b * f, w * f, h * f], [x, y], long, turn, 0.6); });
  }
  /** Plates and pieces of whoever fought here, far behind and dim. */
  private async wrecks(): Promise<void> {
    if (inked) return this.drifts();
    const size = this.asked, [torn, plates, bow] = await Promise.all([picture('torn'), picture('harrow-plates'), picture('harrow-bow')]); if (this.asked !== size || this.told === null) return;
    const c = this.back.getContext('2d') as CanvasRenderingContext2D, { scale, offset } = this.told.box, k = scale * this.dots; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.back.width, this.back.height);
    const cut = (im: Painting, [x, y, w, h]: readonly [number, number, number, number], at: readonly [number, number], long: number, turn: number, seen: number): void => {
      const s = (long * k) / w, [one, o] = sheet(w * s, h * s); o.drawImage(im, x, y, w, h, 0, 0, one.width, one.height); o.globalCompositeOperation = 'source-atop'; o.fillStyle = `rgba(${DARK},${1 - seen})`; o.fillRect(0, 0, one.width, one.height);
      const falls = o.createLinearGradient(0, 0, one.width * 0.5, one.height); falls.addColorStop(0.2, `rgba(${DARK},0)`); falls.addColorStop(1, `rgba(${DARK},.8)`); o.fillStyle = falls; o.fillRect(0, 0, one.width, one.height);
      c.save(); c.translate((at[0] * scale + offset.x) * this.dots, (at[1] * scale + offset.y) * this.dots); c.rotate(turn); c.drawImage(one, -one.width / 2, -one.height / 2); c.restore();
    };
    const [p, q] = [plates.width / 7, plates.height / 2];
    cut(bow, [0, 0, bow.width, bow.height], [1560, 670], 380, 2.2, 0.17); cut(torn, [0, 0, torn.width * 0.5, torn.height * 0.36], [150, 560], 340, -0.5, 0.2); cut(torn, [0, torn.height * 0.4, torn.width * 0.5, torn.height * 0.28], [820, 470], 300, 0.3, 0.17); cut(torn, [torn.width * 0.5, torn.height * 0.4, torn.width * 0.5, torn.height * 0.28], [330, 800], 420, -0.15, 0.2);
    ([[2, 0, 1330, 500, 90, 0.6], [4, 1, 560, 480, 70, 1.9], [0, 0, 1085, 420, 54, 2.6], [5, 0, 300, 420, 50, 0.2], [1, 1, 1600, 480, 74, 1.1], [3, 1, 40, 420, 70, 2.2], [6, 0, 900, 850, 90, 0.4]] as const).forEach(([a, b, x, y, long, turn]) => cut(plates, [a * p, b * q, p, q], [x, y], long, turn, 0.24));
  }
}
