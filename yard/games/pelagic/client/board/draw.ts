// A moment of the fight, painted: the water under the animals (places, lanes, clear runs, ink), the animals in the order
// they stand over one another, and what goes over them (the defenders' arms, food, bubbles, crossed eyes). What is where
// is the scene's (scene.ts); how each thing looks, skin-paint.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import type { Motion } from "../../skin/poses.ts";
import { FIG } from "../shape.tsx";
import type { Figure } from "./cast.ts";
import { drawFlat } from "./cast.ts";
import type { Pt, Way } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { G } from "./skin-paint.ts";
import { LOOKS, WATER, armOf, bowWave, bubble, crossed, current, dazzle, greenButton, heapAt, inkCloud, late, noose, pearl, pool, rim, shut, sign, stillWater, sting, strand, tentacle, threads } from "./skin-paint.ts";
import type { Actor, Rope, Scene } from "./scene.ts";
import { eyeAt } from "./size.ts";
import { homes, postOf, width } from "./stand.ts";

// ---- the animals ---------------------------------------------------------------------------------------------------------

/** An animal's posture now, as its rig takes it (skin/poses.ts `Motion`). */
function motionOf(a: Actor, calm: boolean): Motion {
  const t = calm ? 0 : a.beat + a.seed;
  const breath = calm ? 0 : Math.sin(t * 1.74) * (1 - clamp(a.dead));
  return { t, breath: lerp(breath, -0.5, clamp(a.sleep)), strike: clamp(Math.max(a.strike, 0.72 * a.reach)), coil: clamp(Math.max(a.coil, 0.62 * a.tense)), recoil: clamp(Math.max(a.hit, a.side === "hunt" ? 0.25 * a.dead : 0)), sink: 0, leave: clamp(a.leave) };
}

export function figureOfActor(a: Actor, s: Scene): Figure {
  const k = a.s * (1 + a.swell) * Math.sqrt(clamp(a.fade));
  return {
    id: a.id,
    art: a.art,
    x: a.x + (a.shake > 0.02 ? Math.sin(s.clock * 60) * a.shake * 9 : 0),
    y: a.y,
    h: a.size.h * k,
    rot: a.rot,
    f: a.f,
    sy: Math.cos(Math.PI * clamp(a.roll, 0, 1.12)),
    motion: motionOf(a, s.calm),
    light: 1 - 0.42 * clamp(a.sleep) - 0.16 * clamp(s.mood.dusk),
    pale: 0.86 * clamp(a.dead),
  };
}

/** Every animal, the furthest first: who waits is behind her; the kin that hold are over their catch; the fish in the hand is over all. */
export function order(s: Scene): Actor[] {
  const held = s.hand === null ? null : FIG.follower(s.hand.id);
  const all = [...s.actors.values()].filter((a) => a.fade > 0.02);
  const z = (a: Actor): number => {
    if (a.id === held) return 90;
    if (a.id === FIG.hero) return 10;
    if (a.id === s.board.hunter?.fig) return 11;
    if (a.side === "hers") return a.goal.z < 2 ? 0 : a.goal.z >= 6 ? 60 : 30;
    return a.reach > 0.3 ? 40 : 20;
  };
  return all.sort((a, b) => z(a) - z(b) || (a.side === "hers" && z(a) === 30 ? b.x - a.x : a.y - b.y));
}

// ---- under them ------------------------------------------------------------------------------------------------------------

const shifted = (way: Way, d: number): Way => ({ len: way.len, pts: way.pts.map((q) => ({ ...q, x: q.x - q.dy * d, y: q.y + q.dx * d })) });

/** A lane's current, one hit wide or a stream for each of its hits. */
function stream(g: G, s: Scene, way: Way, hits: number, w: number, act: Act, kind: "strike" | "dark", s0: number, s1: number, o: Parameters<typeof current>[8]): void {
  const n = Math.min(3, Math.max(1, hits));
  for (let i = 0; i < n; i++) {
    const off = n === 1 ? 0 : (i - (n - 1) / 2) * w * 0.62;
    const wide = n === 1 ? w : w * 0.56;
    current(g, n === 1 ? way : shifted(way, off), s0, s1, wide * 0.5, wide, LOOKS[act][kind], s.clock + i * 0.21, o);
  }
}

export function paintUnder(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock, mood } = s;
  const lean: Pt | null = s.hand;
  // The water darkens while a fish is held, but for the places it may go; and plum where this turn would kill her.
  const dark = 0.31 * mood.hold + 0.4 * mood.dusk;
  if (dark > 0.01) {
    g.fillStyle = mood.dusk > 0.3 ? WATER.dusk(dark) : WATER.dim(dark);
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
    g.save();
    g.globalCompositeOperation = "destination-out";
    if (s.hand !== null) for (const p of s.places.values()) if (p.lit > 0.02) {
      g.save();
      g.translate(p.cx, p.cy);
      g.scale(p.rx * 1.22, p.ry * 1.35);
      const f = g.createRadialGradient(0, 0, 0.55, 0, 0, 1.12);
      f.addColorStop(0, WATER.hole(p.lit));
      f.addColorStop(1, WATER.hole(0));
      g.fillStyle = f;
      g.fillRect(-1.3, -1.3, 2.6, 2.6);
      g.restore();
    }
    g.restore();
  }

  // The places. At rest each is a shade in the water with the faint picture of what it is for (the owner's remark on the
  // toys, 2026-12-21: found before anything is touched).
  const zone = s.places.get("s");
  const attackers = b.fish.filter((f) => f.order.kind === "s").length;
  const feeds = b.fish.filter((f) => f.order.kind === "e" || f.order.kind === "t").length;
  if (b.hunter !== null) threads(g, m.zone, { x: m.hunter.x - 190, y: m.hunter.y + 14 }, clock, zone?.lit ?? 0);
  for (const p of s.places.values()) {
    if (p.order === "g") continue;
    pool(g, rim(p.cx, p.cy, p.rx, p.ry, p.square, clock, p.over ? null : lean, p.lit * (p.order === "e" ? 40 : 54)), { x: p.cx, y: p.cy }, Math.max(p.rx, p.ry), p.lit, p.on, b.planning ? 1 : 0.5);
  }
  const show = b.planning ? 1 : 0.4;
  sign(g, "attack", m.zone.l + (attackers === 0 ? (m.zone.r - m.zone.l) * 0.42 : 70), attackers === 0 ? m.zone.cy : m.zone.t + 34, attackers === 0 ? 34 : 17, show * (attackers === 0 ? 0.72 : 0.5) * (1 - 0.6 * mood.hold), clock);
  sign(g, "wait", m.wait.x, m.wait.y - m.wait.ry + 26, 21, show * 0.62, clock);
  sign(g, "bed", m.food.x - (feeds === 0 ? 190 : 214), m.food.y - (feeds === 0 ? 14 : 44), feeds === 0 ? 26 : 17, show * 0.66, clock);

  // The hunt's strikes, each along its lane. One that never comes leaves only still water.
  const rows = [...s.lanes.values()].sort((a, z) => a.way.row - z.way.row);
  for (const l of rows) {
    const { way, lane, wide } = l.way;
    const L = LOOKS[act][lane.hidden ? "dark" : "strike"];
    const kind = lane.hidden ? "dark" : "strike";
    const open = clamp(l.open);
    const stop = clamp(l.stop, 20, way.len);
    const blunt = l.guarded && stop < way.len - 12;
    const spent = s.past.struck.has(lane.foe);
    const before = lane.hidden ? wide : width(lane.amount * lane.times, l.way.rows);
    if (b.ink === "stops") {
      // Her ink fills the water before her: every strike goes into it and does not come out.
      stillWater(g, way, stop + 60, way.len - 6, wide * 0.92, L, open);
      stream(g, s, way, lane.times, before, act, kind, 0, stop, { blunt: true, alpha: open, surge: l.surge });
      inkCloud(g, along(way, stop).x, along(way, stop).y, 54 + before * 0.5, clock, clamp(l.ink) * open, l.way.row);
      continue;
    }
    stillWater(g, way, blunt ? stop + 60 : 20, way.len - 6, wide * 0.92, L, blunt ? open : clamp(1 - l.open) * (spent ? 0 : 0.8));
    const quiet = lane.reaches > 0 && !blunt ? 34 : 0;
    const thin = way.len * 0.46;
    if (b.ink === "halves" && !lane.hidden && clamp(l.ink) > 0.03) {
      const at = Math.min(thin, stop);
      stream(g, s, way, lane.times, before, act, kind, 0, at, { blunt: true, alpha: open, surge: l.surge >= 0 && l.surge < at ? l.surge : -1 });
      if (stop > at + 20) stream(g, s, way, lane.times, lane.lands > 0 ? width(lane.lands, l.way.rows) : 0, act, kind, at, stop, { blunt, alpha: lane.lands > 0 ? open : 0, surge: l.surge > at ? l.surge : -1, quiet });
      inkCloud(g, along(way, at).x, along(way, at).y, 34 + before * 0.4, clock, clamp(l.ink) * open * 0.9, l.way.row);
    } else stream(g, s, way, lane.times, wide, act, kind, 0, stop, { blunt, alpha: open * (lane.hidden ? 0.9 : 1), surge: l.surge, quiet });
    if (blunt) {
      bowWave(g, way, stop + 4, wide, L, clock, open);
      // Through: what the guards do not stop runs on to her.
      if (l.past > 0.03) current(g, way, Math.min(way.len - 40, stop + 90), way.len, width(lane.reaches, l.way.rows) * 0.6, width(lane.reaches, l.way.rows), L, clock, { alpha: open * clamp(l.past), quiet: 34 });
    }
  }
  // Where a held fish would stand in each of them: a gap in the current; at rest its own small shade and picture, as every place has.
  for (const p of s.places.values()) if (p.order === "g") {
    if (p.lit > 0.02) pool(g, rim(p.cx, p.cy, p.rx, p.ry, p.square, clock, p.over ? null : lean, p.lit * 40), { x: p.cx, y: p.cy }, p.rx, p.lit, p.on, 0, true);
    else if (b.planning && b.ink !== "stops") {
      const l = [...s.lanes.entries()].find(([ref]) => `g>${ref}` === p.key)?.[1];
      if (l !== undefined && !l.guarded && l.live) {
        const open = clamp(l.open);
        pool(g, rim(p.cx, p.cy, p.rx * 0.74, p.ry * 0.86, p.square, clock, null, 0), { x: p.cx, y: p.cy }, p.rx, 0, 0, open);
        sign(g, "guard", p.cx, p.cy, Math.min(19, p.ry * 0.62), 0.9 * open, clock);
      }
    }
  }

  // Her clear runs at the hunter.
  for (const [id, r] of s.runs) {
    if (r.way === null || r.n <= 0) continue;
    const w = width(r.n, 1) * 0.94;
    current(g, r.way, 0, r.way.len * smooth(0, 0.8, r.open), w * 0.5, w, LOOKS[act].run, clock + id, { alpha: clamp(r.open * 1.2), quiet: r.free ? 40 : 0 });
  }

  // A kin that has gone up to defend and will still strike leaves its shape where its strike will start, and its echo keeps
  // going back there: so it is seen to do both.
  if (!b.playing) {
    const at = homes(b.kin, m);
    for (const l of rows) {
      const c = s.actor(FIG.foe(l.way.lane.foe));
      const h = at.get(l.way.lane.foe);
      if (c === undefined || h === undefined || !l.live) continue;
      const far = smooth(70, 170, Math.hypot(c.x - h.x, c.y - h.y)) * clamp(l.open);
      if (far < 0.02) continue;
      const shape = { art: c.art, h: c.size.h, rot: 0, f: -1, sy: 1 };
      drawFlat(g, { ...shape, x: h.x, y: h.y }, act, 0.42 * far, C.ink);
      const way = (t: number): Pt => {
        const u = 1 - t;
        const q = { x: lerp(c.x, h.x, 0.5) + 90, y: lerp(c.y, h.y, 0.5) };
        return { x: u * u * c.x + 2 * u * t * q.x + t * t * h.x, y: u * u * c.y + 2 * u * t * q.y + t * t * h.y };
      };
      g.save();
      g.globalAlpha = 0.75 * far;
      g.strokeStyle = C.foam;
      g.lineWidth = 3.4;
      g.lineCap = "round";
      g.setLineDash([0.5, 13]);
      g.lineDashOffset = -clock * 26;
      g.beginPath();
      for (let i = 2; i <= 18; i++) {
        const q = way(i / 20);
        if (i === 2) g.moveTo(q.x, q.y);
        else g.lineTo(q.x, q.y);
      }
      g.stroke();
      g.restore();
      if (!s.calm) {
        const t = (clock * 0.42 + l.way.row * 0.3) % 1;
        const q = way(smooth(0.1, 0.8, t));
        drawFlat(g, { ...shape, x: q.x, y: q.y, h: c.size.h * 0.92 }, act, 0.5 * far * Math.sin(Math.PI * t), C.opal);
      }
    }
  }

  // The two green buttons of the seabed (the owner, 2026-12-21: "when you drag your fish down you see two green buttons,
  // e.g. one for eat and one for the food-creation ability"), under the fish that is held over them.
  if (mood.down > 0.02 && mood.two && s.hand !== null) for (const kind of ["eat", "tend"] as const) {
    const q = seabedButton(s, kind);
    greenButton(g, q.x, q.y, q.r, kind, s.hand.order.kind === (kind === "eat" ? "e" : "t") ? 1 : 0, clock, clamp(mood.down));
  }

  // The shade under the heap, and under the fish in the hand.
  g.save();
  g.fillStyle = C.ink;
  g.globalAlpha = 0.28;
  g.beginPath();
  g.ellipse(m.food.x, m.food.y + 9, 34 + Math.min(14, mood.heap) * 5, 10, 0, 0, TAU);
  g.fill();
  const hand = s.hand === null ? undefined : s.actor(FIG.follower(s.hand.id));
  if (hand !== undefined) {
    g.globalAlpha = 0.24 * clamp(hand.up);
    g.beginPath();
    g.ellipse(hand.x - 6, hand.y + hand.h * 0.5 + 30, hand.w * 0.42, 9, 0, 0, TAU);
    g.fill();
  }
  g.restore();

  // The half of each line's turn that is behind its catch.
  for (const r of s.ropes.values()) turn(g, s, r, false);
  for (const k of b.kin) if (k.grabbed) grab(g, s, k.fig, false);
}

function turn(g: G, s: Scene, r: Rope, before: boolean): void {
  if (!r.on) return;
  const c = s.actor(FIG.follower(r.fish));
  const k = s.actor(FIG.foe(r.kin));
  if (c === undefined || k === undefined) return;
  const q = s.collar(c);
  noose(g, q.x, q.y, q.rx, q.ry * (1 + 0.55 * (1 - r.ring)), c.rot, r.w * 0.86, before, armOf(k.art), clamp(r.ring * 1.4));
}

/** A kin she has Grabbed: her own arm round it. */
function grab(g: G, s: Scene, id: FigureId, before: boolean): void {
  const c = s.actor(id);
  if (c === undefined || c.gone) return;
  const q = s.collar(c);
  noose(g, q.x, q.y, q.rx * 1.3, q.ry * 1.05, c.rot, 10, before, "arm", 1, true);
}

// ---- over them ----------------------------------------------------------------------------------------------------------------

/** The arm a kin throws at its catch. */
function cast(g: G, s: Scene, r: Rope): void {
  const k = s.actor(FIG.foe(r.kin));
  if (k === undefined || r.tip === null || r.t < 0) return;
  const A = s.mouth(k);
  const d = Math.hypot(r.tip.x - A.x, r.tip.y - A.y);
  const thin = clamp(Math.sqrt(340 / Math.max(140, d)), 0.62, 1.15);
  const kind = armOf(k.art);
  r.w = 8.6 * thin;
  tentacle(g, strand(A, r.tip, { sag: lerp(20, clamp(d / 60, 3, 9), r.taut), wave: r.wave, phase: r.phase, loops: r.on ? 2 : 1.4, bend: r.bend, at: r.at }), 14 * thin, 7.4 * thin, kind, 1, r.snap);
  if (!r.on) noose(g, r.tip.x, r.tip.y, 5, 12, 0.3, r.w * 0.7, true, kind);
}

export function paintOver(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock, mood } = s;
  for (const l of s.lanes.values()) {
    const { way, lane } = l.way;
    if (!l.live || lane.reaches <= 0 || lane.hidden || b.ink === "stops") continue;
    const e = way.pts[way.pts.length - 1]!;
    sting(g, e.x - 2, e.y, Math.PI, 15 + Math.min(16, lane.reaches) * 2.4, WATER.onHer, clock + l.way.row, clamp(l.open) * (l.guarded ? clamp(l.past) : smooth(way.len - 60, way.len - 6, l.stop)));
  }
  for (const r of s.runs.values()) if (r.end !== null && r.free && r.n > 0) sting(g, r.end.x + 2, r.end.y, 0, 14 + Math.min(16, r.n) * 2.4, WATER.onHunter, clock, smooth(0.7, 1, r.open));

  // The lines, the one nearest the hunter first, so one that runs on to another passes over whoever it does not hold; the
  // one on the fish in the hand last, over everything.
  const held = s.hand?.id ?? null;
  const lines = [...s.ropes.values()].filter((r) => r.tip !== null).sort((p, q) => Number(p.fish === held) - Number(q.fish === held) || q.tip!.x - p.tip!.x);
  for (const r of lines) {
    cast(g, s, r);
    turn(g, s, r, true);
  }
  for (const k of b.kin) if (k.grabbed) grab(g, s, k.fig, true);

  for (const a of s.actors.values()) {
    if (a.fade < 0.1) continue;
    const kin = b.kin.find((k) => k.fig === a.id);
    if (a.fresh > 0.02) bubble(g, a.x, a.y, Math.max(a.w, a.h) * 0.56 * (0.9 + 0.1 * a.fresh), clock, clamp(a.fresh));
    if (kin?.dazzled === true && !a.gone) dazzle(g, a.x + a.f * a.w * 0.2, a.y - a.h * 0.42, 34, clock, 1);
    // A doomed creature's eye is crossed out; a tapped one's is shut.
    const gone = clamp(a.dead * 1.15) * clamp(a.fade);
    const slept = clamp(a.sleep) * (1 - gone);
    if (gone < 0.05 && slept < 0.05) continue;
    const e = eyeAt(a.art);
    if (e === null) continue;
    const ex = a.f * e.x * a.w;
    const ey = e.y * a.h * Math.cos(Math.PI * clamp(a.roll, 0, 1.12));
    const x = a.x + ex * Math.cos(a.rot) - ey * Math.sin(a.rot);
    const y = a.y + ex * Math.sin(a.rot) + ey * Math.cos(a.rot);
    if (gone > 0.05) crossed(g, x, y, Math.max(e.r * a.h * 1.12, 7.5), gone);
    else shut(g, x, y, Math.max(e.r * a.h, 4), a.rot, slept);
  }

  s.pearls.forEach((p) => pearl(g, p.x, p.y, Math.max(0.5, p.r), p.i, clamp(p.alpha)));
  // What a tender will put down falls and falls.
  for (const f of b.fish) if (f.order.kind === "t" && !s.past.tended.has(f.id)) {
    const c = s.actor(f.fig);
    if (c === undefined) continue;
    for (let i = 0; i < 2; i++) {
      const t = s.calm ? 0.5 : (clock * 0.42 + i * 0.5) % 1;
      const q = heapAt(i, 2, 11);
      pearl(g, lerp(c.x + (i === 1 ? 10 : -10), m.food.x + q.x * 1.4, t), lerp(c.y + c.h * 0.1, m.food.y - 40, t ** 1.5) - 16 * Math.sin(Math.PI * t), 10.5, i, Math.sin(Math.PI * t), true);
    }
  }
  // A Beckon: the lane's own pull, round the fish it drags in front of her.
  for (const f of b.fish) if (f.pulled !== null && !s.calm) {
    const c = s.actor(f.fig);
    if (c === undefined || postOf(b, f) === null) continue;
    g.save();
    g.strokeStyle = LOOKS[act].strike.edge;
    g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const t = (clock * 0.7 + i / 3) % 1;
      g.globalAlpha = 0.8 * Math.sin(Math.PI * t);
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(c.x, c.y, lerp(c.w * 0.75, c.w * 0.4, t), lerp(c.h * 0.95, c.h * 0.5, t), 0, clock * 2 + i, clock * 2 + i + 2.2);
      g.stroke();
    }
    g.restore();
  }

  for (const q of s.bits) {
    const t = q.age / q.life;
    g.save();
    g.globalAlpha = 1 - t;
    if (q.kind === "bubble") {
      g.strokeStyle = C.foam;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (1 + t * 0.6), 0, TAU);
      g.stroke();
    } else if (q.kind === "ring") {
      g.strokeStyle = C.foam;
      g.lineWidth = 3.4 * (1 - t);
      g.beginPath();
      g.ellipse(q.x, q.y, q.r * (0.8 + 0.75 * late(t)), q.r * (0.5 + 0.5 * late(t)), 0, 0, TAU);
      g.stroke();
    } else {
      g.strokeStyle = q.col ?? C.foam;
      g.lineWidth = q.r * (1 - t);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05);
      g.stroke();
    }
    g.restore();
  }
}

/** Where a green button of the seabed stands now: it comes up to meet the fish. */
export function seabedButton(s: Pick<Scene, "m" | "mood">, kind: "eat" | "tend"): Pt & { readonly r: number } {
  const { m, mood } = s;
  const r = Math.max(50, 30 / m.k);
  return { x: m.food.x + (kind === "eat" ? -1 : 1) * lerp(20, r + 66, mood.down), y: lerp(m.food.y + 80, Math.min(m.food.y - 28, m.H - r - 14), mood.down), r };
}
