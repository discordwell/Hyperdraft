// The guests on their hosts' backs, as they move: each is an animal of its own that holds on to a place on another
// (saddle.ts), sways with it, lifts off one that will sink and swims on when it has. The scene knows only creatures with a
// place on the floor, so these are kept beside it, from the same clock, and drawn right over whoever carries them.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Figure } from "../../client/board/cast.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { TAU, clamp, lerp } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import type { Size } from "../../client/board/size.ts";
import { sizeOf } from "../../client/board/size.ts";
import { seatOf } from "./saddle.ts";

/** One that is to be seen aboard: on whom, which place of how many. `lifts`: its host will sink, and it comes off alive. `goes`: it will sink for its host. `pull`: a hand still has hold of it here. */
export type Seated = { readonly uid: number; readonly art: string; readonly host: FigureId; readonly i: number; readonly n: number; readonly lifts: boolean; readonly goes: boolean; readonly pull: Pt | null };

export type Rider = {
  readonly uid: number;
  readonly art: string;
  x: number; y: number; vx: number; vy: number;
  rot: number;
  /** Its size, against the size it has aboard. */
  s: number;
  fade: number;
  f: number;
  lift: number;
  pale: number;
  /** How well it has hold: it flies to its place, then keeps to it. */
  grip: number;
  /** What it does for a moment as it takes hold, as its host strikes, as it is told to: 0 to 1. */
  act: number;
  host: FigureId | null;
  mode: "sits" | "swims" | "sinks" | "back";
  /** For how long it has swum by itself with nothing playing: whose creature has not come to take its place (an UNDO) goes. */
  idle: number;
  to: Pt;
  beat: number;
  readonly seed: number;
};

/** A guest's size, against a follower's: a little more of it on a phone, where all is small. */
export const small = (m: Measure): number => (m.phone ? 0.62 : 0.57);
export const guestSize = (art: string, m: Measure): Size => {
  const { w, h } = sizeOf(art, "fish");
  return { w: w * small(m), h: h * small(m) };
};

/** A place on a back now, wherever its animal is and however it is turned. `lift`: how far off it. */
export function placeOn(a: Actor, art: string, i: number, n: number, m: Measure, lift = 0): Pt & { readonly rot: number } {
  const seat = seatOf(a.art, i, n);
  const own = guestSize(art, m);
  const ex = a.f * seat.x * a.w;
  // It sits a little into the back, and rises straight up off it.
  const ey = seat.y * a.h - own.h * 0.37 * a.s;
  const c = Math.cos(a.rot);
  const s = Math.sin(a.rot);
  return { x: a.x + ex * c - ey * s + lift * (n < 2 ? 0 : i === 0 ? 16 : -16), y: a.y + ex * s + ey * c - lift * (own.h * 0.5 + 16), rot: a.rot * (1 - 0.8 * lift) + a.f * seat.lean * (1 - lift) };
}

const ease = (x: number, to: number, w: number, dt: number): number => x + (to - x) * (1 - Math.exp(-w * dt));

export class Riders {
  readonly all = new Map<number, Rider>();
  /** Where each that swims by itself was last, so that it goes aboard, or comes off, from there. */
  private readonly seen = new Map<number, Pt>();

  clear(): void {
    this.all.clear();
    this.seen.clear();
  }
  see(uid: number, p: Pt): void {
    this.seen.set(uid, { x: p.x, y: p.y });
  }

  /** Everyone aboard this frame. `looked`: whose guests come forward, for their cards are laid out. `from`: where one that is new starts (its card, in the hand), or null for its place itself. */
  step(want: readonly Seated[], s: Scene, dt: number, from: (uid: number) => Pt | null, looked: FigureId | null, playing: boolean): void {
    const { m } = s;
    const here = new Set(want.map((q) => q.uid));
    for (const q of want) {
      const host = s.actor(q.host);
      if (host === undefined) continue;
      let r = this.all.get(q.uid);
      const at = placeOn(host, q.art, q.i, q.n, m);
      if (r === undefined) {
        const o = from(q.uid) ?? this.seen.get(q.uid) ?? null;
        const p = o ?? at;
        const seed = (q.uid * 0.618034) % 1;
        this.all.set(q.uid, (r = { uid: q.uid, art: q.art, x: p.x, y: p.y, vx: 0, vy: 0, rot: 0, s: o === null ? 1 : 1.5, fade: o === null ? 0 : 1, f: host.f, lift: 0, pale: 0, grip: o === null ? 1 : 0, act: 0, host: q.host, mode: "sits", idle: 0, to: at, beat: seed * 9, seed: seed * TAU }));
      }
      // Taken back, it is on its host again, wherever it had got to.
      if (playing && (r.mode === "swims" || r.mode === "sinks")) continue;
      if (r.mode === "back" || r.host !== q.host) r.grip = 0;
      Object.assign(r, { mode: "sits", host: q.host, idle: 0 });
      r.lift = ease(r.lift, q.lifts ? 1 : 0, 7, dt);
      r.pale = ease(r.pale, q.goes ? 1 : 0, 10, dt);
      const p = placeOn(host, q.art, q.i, q.n, m, r.lift);
      const bob = r.lift * 5 * Math.sin(s.clock * 2.6 + r.seed);
      let x = p.x;
      let y = p.y + bob;
      if (q.pull !== null) {
        const d = { x: q.pull.x - x, y: q.pull.y - y };
        const k = Math.min(0.16, 13 / Math.max(1, Math.hypot(d.x, d.y)));
        x += d.x * k;
        y += d.y * k;
      }
      const near = Math.hypot(r.x - x, r.y - y) < 10;
      if (near && r.grip < 0.5) {
        r.grip = 0.6;
        r.act = 1;
        host.swell = Math.max(host.swell, 0.1);
      }
      r.grip = near || r.grip >= 0.6 ? Math.min(1, r.grip + dt * 2.5) : r.grip;
      const w = lerp(17, 30, r.grip);
      const z = lerp(0.86, 0.5, r.grip);
      for (let left = dt; left > 1e-6; left -= 0.01) {
        const h = Math.min(left, 0.01);
        r.vx += (w * w * (x - r.x) - 2 * z * w * r.vx) * h;
        r.vy += (w * w * (y - r.y) - 2 * z * w * r.vy) * h;
        r.x += r.vx * h;
        r.y += r.vy * h;
      }
      // It holds on, however fast it is carried.
      if (r.grip >= 0.6) {
        const d = Math.hypot(r.x - x, r.y - y);
        const most = 22;
        if (d > most) Object.assign(r, { x: x + ((r.x - x) * most) / d, y: y + ((r.y - y) * most) / d });
      }
      r.rot = ease(r.rot, p.rot + 0.05 * Math.sin(s.clock * 1.9 + r.seed) + clamp((x - r.x) / 60, -0.3, 0.3) + (q.goes ? 0.5 : 0), 16, dt);
      r.s = ease(r.s, host.s * (1 + 0.1 * r.lift) * (looked === q.host ? 1.2 : 1), 13, dt);
      r.fade = ease(r.fade, 1, 12, dt);
      r.f = ease(r.f, host.f, 17, dt);
      r.act = Math.max(ease(r.act, 0, 5, dt), clamp(host.strike) * 0.9);
    }
    for (const r of this.all.values()) {
      r.beat += dt * (1 + 1.5 * r.lift);
      if (r.mode === "sits" && !here.has(r.uid)) {
        // The hand has taken it back: it goes to its card, or, with no card held, it is no longer here.
        const card = from(r.uid);
        r.mode = "back";
        r.to = card ?? { x: r.x, y: r.y };
      }
      if (r.mode === "back") {
        const card = from(r.uid);
        r.to = card ?? r.to;
        r.x = ease(r.x, r.to.x, 20, dt);
        r.y = ease(r.y, r.to.y, 20, dt);
        r.s = ease(r.s, 1.5, 12, dt);
        r.fade -= dt * 7;
        if (r.fade <= 0) this.all.delete(r.uid);
      } else if (r.mode === "swims") {
        // Off its host and on by itself, to where the others wait.
        r.lift = ease(r.lift, 0, 3, dt);
        const dx = r.to.x - r.x;
        const dy = r.to.y + 7 * Math.sin(s.clock * 2 + r.seed) - r.y;
        r.vx += (30 * dx - 9.5 * r.vx) * dt;
        r.vy += (30 * dy - 9.5 * r.vy) * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.f = ease(r.f, r.vx < -40 ? -1 : 1, 9, dt);
        r.rot = ease(r.rot, clamp(r.vy / 500, -0.4, 0.4) * r.f, 9, dt);
        r.s = ease(r.s, 1.15, 3, dt);
        r.pale = ease(r.pale, 0, 9, dt);
        r.beat += dt * Math.hypot(r.vx, r.vy) * 0.012;
        r.idle = playing ? 0 : r.idle + dt;
        if (r.idle > 0.25) r.fade -= dt * 7;
        if (r.fade <= 0) this.all.delete(r.uid);
      } else if (r.mode === "sinks") {
        r.x = ease(r.x, r.to.x, 5, dt);
        r.y = ease(r.y, r.to.y, 5, dt);
        r.rot += dt * 1.7;
        r.pale = ease(r.pale, 1, 12, dt);
        if (r.y > r.to.y - 16) r.fade -= dt * 5;
        if (r.fade <= 0) this.all.delete(r.uid);
      }
    }
  }

  private figure(r: Rider, s: Scene): Figure {
    const { h } = guestSize(r.art, s.m);
    const host = r.host === null ? undefined : s.actor(r.host);
    const t = r.beat + r.seed;
    return {
      id: `g${r.uid}`, art: r.art, x: r.x, y: r.y, h: h * r.s * (0.3 + 0.7 * clamp(r.fade)), rot: r.rot, f: r.f, sy: r.mode === "sinks" ? -1 : 1,
      motion: { t, breath: Math.sin(t * 1.9) * (1 - r.pale), strike: clamp(r.act), coil: r.mode === "sits" ? clamp((host?.coil ?? 0) * 0.8) : 0, recoil: r.mode === "sits" ? clamp(host?.hit ?? 0) : 0, sink: 0, leave: 0 },
      light: 1 - 0.16 * clamp(s.mood.dusk), pale: 0.86 * clamp(r.pale),
    };
  }
  /** Those on this one's back, to be drawn right over it: the one behind first. */
  on(host: FigureId, s: Scene): readonly Figure[] {
    return [...this.all.values()].filter((r) => r.host === host && (r.mode === "sits" || r.mode === "back")).sort((a, b) => a.x - b.x).map((r) => this.figure(r, s));
  }
  /** Those on nobody's. */
  loose(s: Scene): readonly Figure[] {
    return [...this.all.values()].filter((r) => r.mode === "swims" || r.mode === "sinks").map((r) => this.figure(r, s));
  }

  /** One that a host's strike has brought: it swims from there to where the others wait. */
  born(uid: number, art: string, from: Pt, to: Pt): void {
    this.all.set(uid, { uid, art, x: from.x, y: from.y, vx: -120, vy: 0, rot: 0, s: 0.4, fade: 1, f: 1, lift: 0, pale: 0, grip: 0, act: 0, host: null, mode: "swims", idle: 0, to, beat: 0, seed: 1 });
  }
  /** Its host has sunk: it swims on. */
  letGo(uid: number, to: Pt): void {
    const r = this.all.get(uid);
    if (r === undefined) return;
    Object.assign(r, { mode: "swims", to, host: null, vx: 60, vy: -260, act: 0.8 });
  }
  /** It sinks in its host's place. */
  fall(uid: number, to: Pt): Rider | null {
    const r = this.all.get(uid);
    if (r === undefined) return null;
    return Object.assign(r, { mode: "sinks" as const, to, host: null });
  }
  /** One that is a creature of its own again takes over where its rider was. */
  handOver(uid: number, a: Actor, m: Measure): boolean {
    const r = this.all.get(uid);
    if (r === undefined) return false;
    Object.assign(a, { x: r.x, y: r.y, rot: r.rot, v: {}, s: (guestSize(r.art, m).h * r.s) / Math.max(1, a.size.h) });
    this.all.delete(uid);
    return true;
  }
}
