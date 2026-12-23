// The others' ships in the fight: each one picture with a shape under it, on one canvas. The page says where each is, how large, how hurt and how far on with what it does. How it hangs, struggles
// in her hands, fires and comes apart is made here (hull-light.ts draws them, shots.ts what comes out of them, shield.ts the shield of each).
import type { Spot } from "../client/fight/arms-types.ts";
import type { Hull, Hulls, Slug } from "../client/fight/hulls-types.ts";
import type { GL, Grid, Pic, Program } from "./gl.ts";
import { Pictures, Sheet, grid, pictures, program, sizeOf } from "./gl.ts";
import type { Kept } from "./ahead.ts";
import { grit } from "./grit.ts";
import type { People } from "../client/peoples.ts";
import { peopleOf as knownOf, standIn } from "../client/peoples.ts";
import { HULL_F, HULL_V } from "./hull-light.ts";
import type { Blow, Shield, Touch, Whose } from "./shield.ts";
import { fieldOfPicture, meets } from "./shield.ts";
import { FLIES, FORMS, LINE_F, LINE_V, SHOT_F, SHOT_V } from "./shots.ts";

const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const hashed = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Nobody holds a shield round these: a shutter stands in the shield of the long ship, and a line is no ship. */
const BARE: ReadonlySet<string> = new Set(["station", "stationOpen", "cable"]);
/** Its picture, or that of whoever stands for it; null for what is no ship and has none yet. */
const pictureOf = (kind: string): string | null => (pictures.includes(`foe/${kind}`) ? `foe/${kind}` : BARE.has(kind) ? null : `foe/${standIn(kind)}`);
/** Whoever is nobody's rides with the Melk: they ride with anybody. */
const peopleOf = (kind: string): People => knownOf(kind) ?? "melk";
/** The long ship is too large to drift, and its shutters are part of it. */
const FAST: ReadonlySet<string> = new Set(["everythingInItsPlace", "station"]);
/** The page draws the ship pointed at last; the long one stays behind its cells all the same. */
export const inOrder = (hulls: readonly Hull[]): readonly Hull[] => { const long = hulls.findIndex((h) => h.kind === "everythingInItsPlace" && !h.wreck); return long > 0 ? [hulls[long] as Hull, ...hulls.slice(0, long), ...hulls.slice(long + 1)] : hulls; };
/** Places on a picture, in shares of it: where a ship's line is made fast, and where the line runs into its bound length and out of it to her. */
const TIE: Readonly<Record<string, readonly [number, number]>> = { properDistance: [0.5, 0.5] }, BOUND = { on: [0.04, 0.5], off: [0.96, 0.5] } as const;

/** How a people's ships move. `strains`: how one struggles, how far and how fast. `kick`: how far what it lets go of throws it back. `cools`: how fast what broke goes dark, a second. `fire`: its light, as light, not sRGB. */
type Manner = { readonly strains: readonly [number, number]; readonly kick: number; readonly cools: number; readonly fire: readonly [number, number, number] };
const MANNER: Readonly<Record<People, Manner>> = {
  melk: { strains: [0.07, 7.3], kick: 0.16, cools: 1.1, fire: [1, 0.24, 0.035] }, bitaxi: { strains: [0.05, 11], kick: 0.08, cools: 2.2, fire: [0.16, 0.62, 0.32] }, court: { strains: [0.012, 3.1], kick: 0.02, cools: 0.8, fire: [0.80, 0.68, 0.36] },
};
/** A shutter that is open, with him behind it. */
const OPEN_ONE = "stationOpen";
/** The share of its way after which what they fired is at her shield: from there it crawls. */
const OPEN = 0.42;
/** The shield goes out first; so many seconds after it the ship comes apart at the earliest. */
const LATE = 0.13;

/** What is remembered of a ship between frames. */
type Memory = { gun: Spot; tie: Spot; ends: { on: Spot; off: Spot }; left: number; seen: number; hull: Hull; yaw: number; hot: number; hurt: number; ready: number; how: number; kick: Spot; shot: Shot | null; /** What it let go of and is not there yet. */ flying: readonly Shot[]; shield: Shield | null; pressed: number; blows: readonly Struck[]; /** When its shield goes out. */ falls: number };
/** What struck its shield, or will in a moment: `t` is when. */
type Struck = Omit<Blow, "age"> & { readonly t: number };
/** What it let go of: `skin` is where that comes to her shield, `lasts` the seconds until it is where it goes. */
type Shot = { readonly at: number; readonly from: Spot; readonly goal: Spot; readonly skin: Spot; readonly lasts: number; readonly turn: number };
/** A part of one that is gone: which side of the tear, and which part of that side. */
type Part = { readonly hull: Hull; readonly cut: string; readonly t: number; readonly side: 1 | -1; readonly rag: -1 | 1 };
const tearOf = (cut: string): readonly [number, number, number] => { const a = (hashed(`${cut}a`) - 0.5) * 1.1, h = hashed(`${cut}w`); return [Math.cos(a), Math.sin(a), (h - 0.5) * 0.22]; };
/** How fast a ship drifts and rolls is its own. */
const drift = (seed: number, now: number, calm: boolean): { x: number; y: number; roll: number; yaw: number; pitch: number } => { const c = calm ? 0 : 1, s = seed * 40; return { x: 0.022 * Math.sin(now * 0.43 + s) * c, y: (0.030 * Math.sin(now * 0.61 + s * 2) + 0.012 * Math.sin(now * 1.07 + s)) * c, roll: 0.030 * Math.sin(now * 0.31 + s * 3) * c, yaw: (0.16 * Math.sin(now * 0.29 + s) + 0.05 * Math.sin(now * 0.71 + s * 2)) * c, pitch: 0.09 * Math.sin(now * 0.23 + s * 5) * c }; };
const NOWHERE: Spot = { x: -1e4, y: 0 }, MIDDLE: readonly [number, number] = [0.5, 0.5];
/** How one drawing of a ship differs from the plain one. */
type As = { readonly cut: string; readonly side: -1 | 0 | 1; readonly rag?: -1 | 1; readonly hot: number; readonly m: Memory | null };

class Yard {
  private readonly gl: GL; private readonly pics: Pictures; private readonly hull: Program; private readonly shot: Program; private readonly line: Program; private readonly long: Grid; private readonly sheet: Grid; private readonly leaf: Grid; private readonly grit: WebGLTexture;
  private readonly had = new Map<string, Memory>(); private parts: Part[] = []; private slack: { readonly hull: Hull; readonly from: Spot; readonly ends: Memory["ends"]; readonly t: number } | null = null; private readonly from = new Map<string, Memory>(); private now = 0; w = 1; h = 1;
  constructor(gl: GL) {
    this.gl = gl; this.leaf = grid(gl, 2, 2); this.sheet = grid(gl, 22, 22); this.long = grid(gl, 40, 1); this.pics = new Pictures(gl, this.leaf, fieldOfPicture); this.grit = grit(gl);
    this.hull = this.fresh(HULL_V, HULL_F); this.shot = this.fresh(SHOT_V, SHOT_F); this.line = this.fresh(LINE_V, LINE_F);
  }
  private fresh(v: string, f: string): Program { const p = program(this.gl, v, f); this.cold.push(p); return p; }
  async ready(kind: string): Promise<void> { await Promise.all([kind, ...(kind === "station" ? [OPEN_ONE] : [])].map(pictureOf).map((name) => (name === null ? null : this.pics.get(name)))); }
  there(kind: string): boolean { const name = pictureOf(kind); return name !== null && this.pics.now(name) !== null; }
  /** The shields of the last frame, for the canvas that lies over her arms. */
  shields: readonly Shield[] = []; private gone: { readonly shield: Shield; readonly t: number }[] = [];
  /** Something comes to its shield from there in `after` seconds, or rubs along it now. */
  struck(id: string, from: Spot, what: Blow["what"], by: Whose, hard: number, after: number): boolean { const m = this.had.get(id), hit = m?.shield == null ? null : meets(m.shield, from, m.hull.at); if (m === undefined || hit === null) return false; m.blows = [...m.blows.slice(-7), { ...hit, what, by, hard, t: this.now + after }]; return true; }
  /** What is caught cannot hold its shield off any more: it lies on the hull. */
  private shieldOf(h: Hull, m: Memory, s: NonNullable<ReturnType<Yard["stance"]>>, dt: number, calm: boolean): Shield | null {
    if (h.wreck || BARE.has(h.kind) || s.pic.field === null) return null; const to = h.gripped >= 1 ? 0.8 : 0; m.pressed += (to - m.pressed) * (calm ? 1 : 1 - Math.exp(-dt * 7)); m.blows = m.blows.filter((b) => this.now - b.t < 1.2);
    return { id: h.id, whose: peopleOf(h.kind), field: s.pic.field, at: { x: s.x, y: s.y }, R: s.R, turn: -s.roll, touches: [], pressed: m.pressed, pressing: Math.max(0, to - m.pressed) / 0.8, blows: m.blows.map(({ t, ...b }) => ({ ...b, age: this.now - t })), out: this.now >= m.falls ? this.now - m.falls : null, alpha: h.alpha, seed: s.seed };
  }
  forget(): void { this.shields = []; this.gone = []; this.had.clear(); this.from.clear(); this.parts = []; this.slack = null; this.pics.trim(24); }
  /** Something of its own still goes on: a shot, a part that drifts off, a break that cools. */
  busy(now: number): boolean { return this.parts.length > 0 || this.gone.length > 0 || this.slack !== null || [...this.had.values()].some((m) => m.hot > 0.01 || m.blows.length > 0 || m.falls < Infinity || Math.abs(m.left - (m.hull.rope?.left ?? m.left)) > 0.01 || (m.shot !== null && now - m.shot.at < m.shot.lasts + 1.5)); }
  /** Where it fires from, as it was in the last frame, on the canvas; null for one that has not been drawn. */
  gun(id: string): Spot | null { return this.had.get(id)?.gun ?? null; }
  private memory(h: Hull): Memory { let m = this.had.get(h.id); if (m === undefined) { m = { gun: h.at, tie: h.at, ends: { on: h.at, off: h.at }, left: h.rope?.left ?? 0, seen: this.now, hull: h, yaw: 0, hot: 0, hurt: h.hurt, ready: 0, how: h.how ?? -1, kick: { x: 0, y: 0 }, shot: null, flying: [], shield: null, pressed: 0, blows: [], falls: Infinity }; this.had.set(h.id, m); } return m; }
  fires(id: string, at: Spot, skin: Spot | null = null, lasts = 0.34): void {
    const m = this.had.get(id); if (m === undefined) return; const from = m.gun, a = Math.atan2(at.y - m.hull.at.y, at.x - m.hull.at.x);
    m.shot = { at: this.now, from, goal: at, skin: skin ?? { x: from.x + (at.x - from.x) * OPEN, y: from.y + (at.y - from.y) * OPEN }, lasts, turn: a }; m.flying = [...m.flying, m.shot]; m.ready = 0; m.kick = { x: -Math.cos(a), y: -Math.sin(a) };
  }
  /** What is on its way: where, which way it lies, and how far her shield has let it in (less than 0: it is not there yet). */
  private under(h: Hull, { at, from, goal, skin, lasts }: Shot): (Spot & { readonly way: number; readonly size: number; readonly long: number; readonly in: number }) | null {
    const t = (this.now - at) / Math.max(0.001, lasts), [long, wide] = FORMS[peopleOf(h.kind)]; if (t < 0 || t >= 1) return null;
    const near = t < OPEN, s = near ? 1 - (1 - t / OPEN) ** 1.8 : (t - OPEN) / (1 - OPEN), a = near ? from : skin, b = near ? skin : goal, r = clamp(h.r, 60, 190);
    return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s, way: Math.atan2(goal.y - from.y, goal.x - from.x), size: wide * r, long: long * r * smooth(0, 0.16, t), in: near ? -1 : smooth(0, 0.5, s) };
  }
  /** What crawls through her shield now. */
  slugs(): readonly (Touch & { readonly by: Whose })[] { return [...this.had.values()].flatMap((m) => m.flying.flatMap((shot) => { const p = this.under(m.hull, shot); return p === null || p.in < 0 ? [] : [{ at: { x: p.x + Math.cos(p.way) * p.long * 0.8, y: p.y + Math.sin(p.way) * p.long * 0.8 }, way: p.way, size: p.size * 1.5, hand: false, in: p.in, hard: 0.6, by: peopleOf(m.hull.kind) }]; })); }
  falls(id: string, after: number): void { const m = this.had.get(id); if (m !== undefined) m.falls = Math.min(m.falls, this.now + after); }
  breaks(id: string, wreck: string | null): void {
    const m = this.had.get(id); if (m === undefined) return; const cut = wreck ?? id, out = Math.min(m.falls, this.now), t = Math.max(this.now, out + LATE);
    if (m.shield !== null) this.gone.push({ shield: { ...m.shield, touches: [], blows: [], pressing: 0 }, t: out });
    if (m.hull.rope !== undefined) this.slack = { hull: m.hull, from: this.tied(m.hull), ends: m.ends, t };
    const goes = (side: 1 | -1): void => { for (const rag of [-1, 1] as const) this.parts.push({ hull: m.hull, cut, t, side, rag }); };
    goes(-1); if (wreck === null) goes(1); else this.from.set(wreck, m); this.had.delete(id);
  }
  frame(hulls: readonly Hull[], now: number, calm: boolean, slugs: readonly Slug[] = []): void {
    const { gl } = this, dt = clamp(now - this.now, 0, 0.1); this.now = now;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    if (this.cold.length > 0) this.warm();
    this.parts = this.parts.filter((x) => now - x.t < 2.8 && now >= x.t - LATE - 0.01);
    for (const x of this.parts) this.part(x, now, calm);
    if (this.slack !== null) { const { hull: h, from, ends, t } = this.slack, age = calm ? 1 : Math.max(0, now - t) / 1.6, seen = h.alpha * (1 - smooth(0.4, 1, age)); if (age >= 1) this.slack = null; else { this.rope(from, ends.on, h, h.r * 0.16, h.r * 0.10 * age, 0, seen); this.rope(ends.off, h.rope!.to, h, h.r * 0.9 * age, h.r * 0.06 * age, 0, seen); } }
    const all = hulls.map((h) => {
      const m = this.memory(h), { cools } = MANNER[peopleOf(h.kind)], aims = h.aims !== null && !h.wreck ? 1 : 0; m.seen = now;
      if (h.hurt > m.hurt + 1e-3) m.hot = 1;
      m.hurt = h.hurt; m.hot *= Math.exp(-dt * (cools + 0.6)); m.hull = h; m.ready += (aims - m.ready) * (calm ? 1 : 1 - Math.exp(-dt * 2.2)); m.how = h.how === undefined ? -1 : m.how < 0 || calm ? h.how : m.how + (h.how - m.how) * (1 - Math.exp(-dt * 3));
      if (h.rope !== undefined) m.left += (h.rope.left - m.left) * (calm ? 1 : 1 - Math.exp(-dt * 4));
      const born = h.wreck ? this.from.get(h.id) : undefined, since = born === undefined ? 9 : now - (this.parts.find((x) => x.cut === h.id)?.t ?? now - 9);
      const as: As = { cut: h.id, side: h.wreck ? 1 : 0, hot: h.wreck ? Math.exp(-Math.max(0, since) * cools) : m.hot, m };
      return { h, m, as, stance: this.stance(h, now, calm, as) };
    });
    for (const { h, m, stance } of all) m.shield = stance === null ? null : this.shieldOf(h, m, stance, dt, calm);
    this.gone = this.gone.filter((x) => now - x.t < 0.6); this.shields = [...all.flatMap(({ m }) => m.shield ?? []), ...(calm ? [] : this.gone.map((x) => ({ ...x.shield, out: now - x.t })))];
    // The Tether lies under all of them: what it is made fast to covers its ends.
    for (const { h, m, stance } of all) if (h.rope !== undefined && !h.wreck) {
      if (stance === null) m.ends = { on: h.at, off: h.at };
      const pull = calm || h.hands.length === 0 ? 0 : 0.035 * h.r;
      this.rope(this.tied(h), m.ends.on, h, h.r * (h.hands.length > 0 ? 0.02 : 0.10), pull, m.left, h.alpha); this.rope(m.ends.off, h.rope.to, h, h.r * 0.05, pull * 0.7, 1, h.alpha);
    }
    for (const { h, m, as, stance } of all) {
      this.one(h, stance, calm, as);
      // The same shutter open, laid over the one that is shut.
      if ((h.how ?? 0) > 0 && h.kind === "station" && !h.wreck) { const warm = { ...h, alpha: h.alpha * (h.how as number) }; this.one(warm, this.stance(warm, now, calm, as, pictureOf(OPEN_ONE)), calm, as); }
      m.flying = m.flying.filter((x) => now - x.at < x.lasts + 1.2); for (const x of m.flying) this.thrown(h, x, calm);
    }
    for (const s of slugs) { const [long, wide] = FORMS[s.by]; this.fly(s.by, s.at, s.way, s.long, Math.max(3, (s.long * wide) / long), now, 0.4, s.alpha, s.by); }
    for (const [id, m] of this.had) if (now - m.seen > 3) { this.had.delete(id); this.from.delete(id); }
  }
  /** What is not kept of one that broke: it drifts apart, turns over, and is gone. */
  private part({ hull: h, cut, t, side, rag }: Part, now: number, calm: boolean): void {
    const age = calm ? 1.2 : Math.max(0, now - t), [cx, cy] = tearOf(cut), away = 0.65 * (1 - Math.exp(-age * 1.7)), go = side * away, by = rag * away * 0.7, r = h.r, kind = peopleOf(h.kind);
    const at = { x: h.at.x + (cx * go - cy * by) * r, y: h.at.y - (cy * go + cx * by) * r }, turn = kind === "court" ? 0.10 * age : 0.30 * age;
    const hull: Hull = { ...h, wreck: false, hurt: Math.max(0.55, h.hurt), hands: [], gripped: 0, aims: null, lit: 0, shake: 0, at, lean: h.lean + side * (0.08 * Math.min(1, age * 4) + turn) * rag, r: r * (1 - 0.04 * age), alpha: h.alpha * (1 - smooth(1.5, 2.7, now - t)), number: NOWHERE };
    const as: As = { cut, side, rag, hot: Math.exp(-age * MANNER[kind].cools), m: null };
    this.one(hull, this.stance(hull, now, calm, as), calm, as);
    if (side === -1 && rag !== 1 && now >= t) this.fly("dust", h.at, 0, h.r * 1.5, h.r * 1.5, age, hashed(cut), h.alpha, kind);
  }
  /** What it fired, on its way to her. */
  private thrown(h: Hull, shot: Shot, calm: boolean): void {
    const p = this.under(h, shot), kind = peopleOf(h.kind), age = this.now - shot.at, seed = hashed(`${h.id}${shot.at}`); if (calm) return;
    if (p !== null) this.fly(kind, p, p.way, p.long, p.size, age, seed, h.alpha, kind); if (age >= 0 && age < 1.2 && kind === "melk") this.fly("dust", shot.from, shot.turn, h.r * 0.7, h.r * 0.7, age, seed, h.alpha * 0.7, kind);
  }
  private fly(what: keyof typeof FLIES, p: Spot, turn: number, long: number, wide: number, age: number, seed: number, alpha: number, whose: People): void {
    const { gl, shot: s } = this; gl.useProgram(s.it); gl.uniform2f(s.at("field"), this.w, this.h); gl.uniform4f(s.at("seat"), p.x, p.y, long, wide); gl.uniform1f(s.at("turn"), turn); gl.uniform1f(s.at("age"), age); gl.uniform1f(s.at("seed"), seed); gl.uniform1f(s.at("alpha"), alpha); gl.uniform1i(s.at("what"), FLIES[what]); gl.uniform3f(s.at("fire"), ...MANNER[whose].fire);
    gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0);
  }
  /** Every program is drawn with once outside the picture as it is made: a graphics card makes one ready when it is drawn for the first time, and the first shot of a fight was held up by it (2026-12-22). */
  private readonly cold: Program[] = [];
  private warm(): void {
    const { gl } = this;
    for (const p of this.cold.splice(0)) { gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("seat"), NOWHERE.x, NOWHERE.x, 1, 1); gl.uniform4f(p.at("ends"), NOWHERE.x, NOWHERE.x, NOWHERE.x + 9, NOWHERE.x); if (p === this.line) gl.uniform4f(p.at("how"), 1, 0, 0, 0); gl.uniform1f(p.at("alpha"), 0); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
  }
  /** Where the other end of the Tether is made fast: to a ship, or off the picture. */
  private tied(h: Hull): Spot { return (h.rope?.from == null ? undefined : this.had.get(h.rope.from)?.tie) ?? { x: h.at.x - this.w * 0.6, y: h.at.y - h.r * 2 }; }
  private rope(a: Spot, b: Spot, h: Hull, hangs: number, shudder: number, left: number, alpha: number): void {
    const { gl, line: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("ends"), a.x, a.y, b.x, b.y); gl.uniform4f(p.at("how"), h.r * 0.115, hangs, shudder, this.now); gl.uniform2f(p.at("left"), left, left > 1 ? h.rope?.of ?? 0 : left); gl.uniform1f(p.at("alpha"), alpha); gl.uniform1f(p.at("seed"), hashed(h.id));
    gl.bindVertexArray(this.long.vao); gl.drawElements(gl.TRIANGLES, this.long.count, gl.UNSIGNED_INT, 0);
  }
  /** How it lies on the canvas now; null while its picture has not come. */
  private stance(h: Hull, now: number, calm: boolean, { cut, side, m }: As, name = pictureOf(h.kind)) {
    const pic = name === null ? null : this.pics.now(name); if (name === null || pic === null || h.alpha < 0.004) return null; const facts = sizeOf(name), size = h.wreck ? 1 : facts?.size ?? 1, [ax, ay] = h.wreck ? MIDDLE : facts?.hold ?? MIDDLE;
    const people = peopleOf(h.kind), manner = MANNER[people], seed = hashed(h.kind + (side === 0 ? h.id : cut)), d = drift(hashed(h.id), now, calm || FAST.has(h.kind)), big = Math.max(pic.w, pic.h), k = (h.r * 2.85 * size) / big * (h.wreck ? Math.min(1.42, 0.86 / Math.max(pic.h / big, (0.62 * pic.w) / big)) : 1), hw = (pic.w * k) / 2, hh = (pic.h * k) / 2, R = Math.max(hw, hh), tear = tearOf(cut), still = calm ? 0 : 1;
    // Aiming, it turns its side to where it will fire; held, it strains against the hands, and once it is caught it lies over and only shivers.
    const aim = h.aims === null ? null : Math.atan2(h.aims.y - h.at.y, h.aims.x - h.at.x), strain = h.gripped * (1 - h.gripped * 0.7) * still, caught = smooth(0.85, 1, h.gripped), [far, fast] = manner.strains;
    const to = aim === null ? 0 : Math.cos(aim) * 0.30; if (m !== null) m.yaw += (to - m.yaw) * (calm ? 1 : 0.06);
    const shot = m?.shot ?? null, age = shot === null ? 99 : now - shot.at, kick = Math.exp(-age * 6) * h.r * manner.kick, list = FAST.has(h.kind) && !h.wreck ? 0 : caught * (hashed(`${h.id}l`) > 0.5 ? 1 : -1) * 0.20 + h.hurt * (seed - 0.5) * 0.24;
    const roll = -(h.lean + d.roll + list + strain * far * (Math.sin(now * fast + seed * 9) + 0.55 * Math.sin(now * fast * 1.63)) + (h.wreck ? 0.35 * Math.sin(now * 0.21 + seed * 20) * still : 0)), yaw = d.yaw * (1 - caught * 0.6) + (m?.yaw ?? 0), pitch = d.pitch - caught * 0.12;
    const cr = Math.cos(-roll), sr = Math.sin(-roll), ox = (1 - ax * 2) * hw, oy = (1 - ay * 2) * hh, x = h.at.x + cr * ox - sr * oy + d.x * h.r * (1 - h.gripped) + (m?.kick.x ?? 0) * kick, y = h.at.y + sr * ox + cr * oy + d.y * h.r * (1 - h.gripped) + (m?.kick.y ?? 0) * kick;
    /** A place on the canvas as a place on it, in shares of its larger half; and a place of its picture so. */
    const on = (p: Spot): readonly [number, number] => { const a = (p.x - x) / R, b = -(p.y - y) / R; return [cr * a - sr * b, sr * a + cr * b]; }, share = ([a = 0.5, b = 0.5]: readonly number[]): readonly [number, number] => [((a * 2 - 1) * hw) / R, ((1 - b * 2) * hh) / R];
    // A wreck is one half: its own middle comes to the place it was given.
    const joined = h.wreck ? this.parts.find((q) => q.cut === h.id) : undefined, whole = joined === undefined || calm ? 1 : smooth(0, 0.9, now - joined.t), heart: readonly [number, number] = h.wreck ? [tear[0] * 0.40 * whole * (hw / R), tear[1] * 0.40 * whole * (hh / R)] : [0, 0];
    const there = (place: readonly number[]): Spot => { const [a, b] = share(place), u = a * R, v = b * R; return { x: x + cr * u + sr * v, y: y + sr * u - cr * v }; }, way = aim ?? Math.PI / 2, gun = facts?.gun ?? [0.5 + 0.36 * Math.cos(way + roll), 0.5 + 0.36 * Math.sin(way + roll)];
    if (m !== null) { m.gun = there(gun); m.tie = there(TIE[h.kind] ?? [0.5, 0.5]); if (h.rope !== undefined) m.ends = { on: there(BOUND.on), off: there(BOUND.off) }; }
    return { pic, people, manner, seed, hw, hh, R, tear, still, aim, caught, shot, age, roll, yaw, pitch, x, y, on, share, heart, gun: share(gun), marks: facts?.marks ?? [], glows: Number(facts?.glows === true) };
  }
  private one(h: Hull, s: ReturnType<Yard["stance"]>, calm: boolean, as: As): void {
    if (s === null) return; const { gl, now } = this, { m } = as, p = this.hull, { R } = s, palms = new Float32Array(16), [gx, gy] = s.gun;
    h.hands.slice(0, 4).forEach((q, i) => { const [a, b] = s.on(q), l = Math.max(1, Math.hypot(a, b)); palms.set([(a / l) * 0.85, (b / l) * 0.85, 0.35 * h.gripped + 0.65 * s.caught, 0], i * 4); });
    const num = s.on(h.number), quiet = Math.abs(num[0]) > 3 ? 0 : (0.42 * Math.min(h.r, 130)) / R, f = (name: string, v: number): void => gl.uniform1f(p.at(name), v), v4 = (name: string, a: number, b: number, c: number, d: number): void => gl.uniform4f(p.at(name), a, b, c, d);
    gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); v4("seat", s.x, s.y, s.hw, s.hh); v4("pose", s.roll, s.yaw, s.pitch, h.r * 0.30); gl.uniform2f(p.at("heart"), ...s.heart); gl.uniform2f(p.at("span"), (0.5 * R) / s.hw, (0.5 * R) / s.hh);
    gl.uniform4fv(p.at("palm[0]"), palms); f("soft", s.people === "court" ? 0.15 : 0.7); f("hurt", h.wreck ? Math.max(0.55, h.hurt * 0.8) : h.hurt); f("seed", s.seed); f("shake", h.shake * s.still); f("now", calm ? 3 : now); v4("tear", s.tear[0], s.tear[1], s.tear[2], as.side); f("rag", as.rag ?? 0);
    f("glows", s.glows); f("lit1", h.lit); f("alpha", h.alpha); f("hot", as.hot); f("caught", s.caught); gl.uniform3f(p.at("calmAt"), num[0], num[1], quiet); gl.uniform3f(p.at("fire"), ...s.manner.fire);
    v4("gun", gx, gy, h.wreck ? 0 : m?.ready ?? 0, s.shot === null ? -1 : s.age); f("how", m?.how ?? h.how ?? -1);
    s.marks.forEach((q, i) => { const [a, b] = s.share(q); v4(`mark[${i}]`, a, b, ((q[2] ?? 0) * 2 * s.hw) / R, h.marks?.[i] ?? 0); }); gl.uniform1i(p.at("marks"), s.marks.length);
    this.bind(p, "skin", 0, s.pic.skin); this.bind(p, "relief", 1, s.pic.relief); this.bind(p, "grit", 2, this.grit);
    gl.bindVertexArray(this.sheet.vao); gl.drawElements(gl.TRIANGLES, this.sheet.count, gl.UNSIGNED_INT, 0);
  }
  private bind(p: Program, name: string, unit: number, t: Pic["skin"]): void { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); }
}
const open = (canvas: HTMLCanvasElement, keep: boolean): GL => { const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: keep, powerPreference: "high-performance" }); if (gl === null) throw new Error("no WebGL 2 here"); return gl; };
const wipe = (gl: GL, canvas: HTMLCanvasElement): void => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };

export const createHulls = (canvas: HTMLCanvasElement): Hulls & Kept => {
  const gl = open(canvas, false), yard = new Yard(gl), sheet = new Sheet(canvas);
  return {
    draw(hulls, now, calm, slugs = []) { if (!sheet.turn([...hulls, ...slugs], yard.busy(now), calm)) return; wipe(gl, canvas); yard.frame(inOrder(hulls), now, calm, slugs); },
    fires(id, at, _n, skin, lasts) { yard.fires(id, at, skin, lasts); },
    falls(id, after) { yard.falls(id, after); },
    breaks(id, wreck) { yard.breaks(id, wreck); },
    gun(id) { return yard.gun(id); },
    struck(id, from, what, by, hard, after) { return yard.struck(id, from, what, by, hard, after); },
    slugs() { return yard.slugs(); },
    shields() { return yard.shields; },
    there(kind) { return yard.there(kind); },
    size(w, h, dpr) { sheet.size(w, h, dpr); yard.w = sheet.w; yard.h = sheet.h; },
    async ready(kinds) { await Promise.all(kinds.map((k) => yard.ready(k))); },
    rest() { yard.forget(); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};

let studio: { readonly canvas: HTMLCanvasElement; readonly gl: GL; readonly yard: Yard } | null = null;
/** One of them alone, standing still, as a picture (a data URL): the same wreck for the same `id` as in the fight. For the wrecks page and wherever one is only shown. */
export async function hullPicture(what: { readonly kind: string; readonly id: string; readonly wreck?: boolean; readonly hurt?: number }, w: number, h: number): Promise<string> {
  if (studio === null) { const canvas = document.createElement("canvas"), gl = open(canvas, true); studio = { canvas, gl, yard: new Yard(gl) }; }
  const { canvas, gl, yard } = studio; await yard.ready(what.kind); canvas.width = w; canvas.height = h; yard.w = w; yard.h = h; wipe(gl, canvas);
  yard.frame([{ id: what.id, kind: what.kind, wreck: what.wreck ?? false, at: { x: w / 2, y: h / 2 }, r: Math.min(w, h) * (what.wreck ? 0.37 : 0.335), lean: 0, number: NOWHERE, hurt: what.hurt ?? 0, gripped: 0, hands: [], aims: null, shake: 0, lit: 0, alpha: 1 }], 3, true);
  return canvas.toDataURL("image/webp", 0.92);
}
