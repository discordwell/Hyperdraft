// A moment of the fight, painted: the water under the animals (places, lanes, clear runs, ink), the animals in the order
// they stand over one another, and what goes over them (the defenders' arms, food, bubbles, crossed eyes). What is where
// is the scene's (scene.ts); how each thing looks, skin-paint.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import type { Motion } from "../../skin/poses.ts";
import { FIG } from "../shape.tsx";
import type { Board, Fish } from "./board.ts";
import type { Figure } from "./cast.ts";
import { drawFlat, eyeMark } from "./cast.ts";
import type { Laid } from "./end.ts";
import { SLACK, flashOf, laidAt } from "./end.ts";
import { goesFor } from "./gloves.ts";
import type { Pt, Way } from "./measure.ts";
import { LAPS, type Out } from "./limbs.ts";
import { ROOF, TAU, along, clamp, lerp, smooth, swimway, wayThrough } from "./measure.ts";
import { goneBy } from "./onward.ts";
import { IN_INK, blinded, eyeOn, eyesOf, flash, ghost, out, pooled, scald, veil } from "./skin-cloud.ts";
import type { Deed, G } from "./skin-paint.ts";
import { LOOKS, LOSS, WATER, armOf, bowWave, breath, crossed, current, dazzle, fizzing, greenButton, heapAt, inkCloud, late, loss, murk, noose, pearl, pool, ready, rim, heavy, shut, sign, stillWater, sting, stingers, strand, taken, tentacle, threads } from "./skin-paint.ts";
import type { Actor, Rope, Scene } from "./scene.ts";
import { inInk } from "./scene.ts";
import { eyeAt } from "./size.ts";
import { paintAnswers } from "./skin-answers.ts";
import { paintShields } from "./shield.ts";
import { paintBoarding, paintPale } from "./skin-pale.ts";
import { paintStalks } from "./parts.ts";
import { paintBossOver, paintBossUnder, paintBossWater, withBoss } from "./skin-boss.ts";
import { paintBottomOver, paintBottomUnder, paintBottomWater, slidesOff, thins } from "./skin-bottom.ts";
import { paintEndOver, paintEndUnder } from "./skin-end.ts";
import { paintHeld } from "./skin-holdfast.ts";
import { eightNow, offNow } from "./arms.ts";
import { isAway, outOf, sentFigure } from "./blows.ts";
import { paintBlows, soreness } from "./skin-blows.ts";
import { paintOwnOver, paintOwnUnder } from "./skin-own.ts";
import { paintSix } from "./skin-places.ts";
import { paintSparksOver, paintSparksUnder, paintSparksWater } from "./skin-sparks.ts";
import { paintWorksOver, paintWorksUnder, simmering, worksFigures } from "./skin-works.ts";
import { STANDS, heightOf, sizeOf } from "./numbers.ts";
import { buttonAt, guardSpot, homes, isUnder, postOf, roundHer, struckAt, width } from "./stand.ts";

// ---- the animals ---------------------------------------------------------------------------------------------------------

/** How far it is done for this turn: tired, and tensed for nothing. */
const limp = (a: Actor): number => clamp(a.tired) * (1 - clamp(a.tense));

/** An animal's posture now, as its rig takes it (skin/poses.ts `Motion`). */
function motionOf(a: Actor, calm: boolean, end: Laid | null): Motion {
  const t = calm ? 0 : a.beat + a.seed;
  if (end !== null) return { t, breath: calm ? 0 : Math.sin(t * 1.74) * end.beat, strike: end.strike, coil: 0, recoil: end.recoil, sink: end.sink, leave: end.leave, held: 0, ...(a.count === null ? {} : { n: a.count.n, then: a.count.then }) };
  const breath = calm ? 0 : Math.sin(t * 1.74) * (1 - clamp(a.dead));
  return { t, breath: lerp(breath, -0.5, limp(a)), strike: clamp(Math.max(a.strike, 0.72 * a.reach)), coil: clamp(Math.max(a.coil, 0.62 * a.tense)), recoil: clamp(Math.max(a.hit, a.side === "hunt" ? 0.25 * a.dead : 0)), sink: a.side === "hunt" ? SLACK * clamp(a.doze) : 0, leave: clamp(a.leave), held: 0, ...(a.count === null ? (a.far > 0.01 ? { n: clamp(a.far) } : {}) : { n: a.count.n, then: a.count.then }) };
}

export function figureOfActor(a: Actor, s: Scene): Figure {
  const clock = s.calm ? Infinity : s.clock;
  const end = a.end === null ? null : laidAt(a.end, clock);
  const k = a.s * (1 + a.swell) * Math.sqrt(clamp(a.fade));
  const limb = outOf(s, a) ?? gripOf(s, a);
  return {
    id: a.id,
    art: a.art,
    x: a.x + (a.shake > 0.02 ? Math.sin(s.clock * 60) * a.shake * 9 : 0),
    y: a.y,
    h: a.size.h * k,
    rot: a.rot,
    f: a.f,
    roll: clamp(a.roll, 0, 1.12),
    motion: { ...motionOf(a, s.calm, end), ...(isAway(s, a) ? { away: true } : {}), ...(a.id === FIG.hero ? { look: [s.gaze.x, s.gaze.y], shut: Math.max(end?.lids ?? 0, clamp(1.4 * a.dead)), eight: eightNow(s.arms), ...offNow(s.arms), inks: clamp(s.arms.ink.up) } : {}) },
    shape: a.shape,
    // Under the foot of the water it is only its shadow.
    light: (end?.light ?? 1) - (a.side === "hers" ? 0.55 * s.gloom : 0) - 0.3 * limp(a) - 0.18 * clamp(a.wan) - 0.16 * clamp(s.mood.dusk) - (a.id === s.board.hunter?.fig && isUnder(s.board.hunter) ? 0.32 * clamp(a.count?.n ?? 0) : 0) - (a.id === s.board.hunter?.fig ? 0.9 * clamp(s.sparks.glare.hides) : 0),
    // Whoever has been bitten hollow is that much paler, for as long as it lives.
    pale: Math.max(end?.pale ?? 0, a.end === null ? (a.flash > 0.04 ? 1 + 0.96 * clamp(a.flash) : 0) : 2 * flashOf(a.end, clock), 0.86 * clamp(a.dead), 0.72 * clamp(a.wan), a.side === "hers" && a.id !== FIG.hero ? 0.1 * Math.min(5, s.holes.get(a.id) ?? 0) : 0),
    ...(limb === null ? {} : { limb }),
    // On a phone there is no room for all of it, and its face alone keeps out from under the signs.
    ...(a.side === "hunt" ? { under: { x: s.m.roof.x, y: s.m.roof.y + ROOF.clear / 2, face: s.m.phone } } : {}),
    glass: clamp(a.glass),
    // Where Maren falls the light is hers alone.
    dark: clamp(Math.max(a.haunt, a.id === FIG.hero ? 0 : (a.side === "hers" ? 0.5 : 0.86) * s.down)),
    ...(s.blows.marks.has(a.id) ? { sores: s.blows.marks.get(a.id)!.map((q) => ({ on: q.on, look: q.look, alpha: soreness(q, s.clock) })) } : {}),
    // What lies on its eye goes with that, wherever its body has it: the cross of one that will die, its lids, the light that
    // blinds it. Regression (2026-12-23): Broadbill's cross stood still while his head went on, and lay on his cheek.
    ...(end === null && (a.dead > 0.03 || a.tired > 0.03 || a.doze > 0.03 || s.glows.some((q) => q.kind === "blind" && q.who === a.id)) ? { eye: true } : {}),
    ...(end === null ? {} : { eye: true, ...(end.apart > 0 ? { apart: { k: end.apart, long: a.w, up: a.end!.goes === "up", ...(a.end!.each === undefined ? {} : { flat: a.end!.each }) } } : {}) }),
  };
}

/** Who is still seen of the water she swims on from: the hunt's go by with it, hers swim home. */
function goingBy(s: Scene): readonly Figure[] {
  if (s.way === null) return [];
  const { was } = s.way, by = goneBy(s) * s.m.W;
  return order(was).filter((a) => !inInk(a) && (a.side === "hunt" || !s.actors.has(a.id))).map((a) => {
    const f = figureOfActor(a, was);
    return { ...f, id: s.actors.has(a.id) ? `was:${a.id}` : f.id, x: f.x - (a.side === "hunt" ? by : 0) };
  });
}
/** What was painted into that water goes by with it. */
const passing = (paint: (g: G, s: Scene, act: Act) => void) => (g: G, s: Scene, act: Act): void => {
  if (s.way !== null) {
    g.save();
    g.translate(-goneBy(s) * s.m.W, 0);
    paint(g, s.way.was, act);
    g.restore();
  }
  paint(g, s, act);
};

/** Everyone the cast draws now, the furthest first, with whoever sits in a boss's mouth and whom his arms are after. */
export const figuresNow = (s: Scene): readonly Figure[] => [...goingBy(s), ...withBoss(s, order(s).filter((a) => !inInk(a)).map((a) => ({ a, figure: figureOfActor(a, s) }))), ...sentFigure(s), ...worksFigures(s)];

function ghosts(g: G, s: Scene, act: Act, held: boolean): void {
  for (const a of order(s)) {
    if (!inInk(a) || held !== (s.hand !== null && a.id === FIG.follower(s.hand.id))) continue;
    const f = figureOfActor(a, s);
    ghost(g, act, { x: f.x, y: f.y, w: a.w * (1 + a.swell), h: a.h * (1 + a.swell), rot: a.rot, f: a.f }, s.clock + a.seed, clamp(a.fade) * (1 - 0.4 * limp(a)), clamp((a.s / Math.max(0.1, a.goal.s) - 0.4) / 0.5), clamp(a.dead));
  }
}

/** Every animal, the furthest first: who waits is behind her; the kin that hold are over their catch; the fish in the hand is over all. */
export function order(s: Scene): Actor[] {
  const held = s.hand === null ? null : FIG.follower(s.hand.id);
  const all = [...s.actors.values()].filter((a) => a.fade > 0.02);
  const z = (a: Actor): number => {
    // What goes by in the dark goes by behind her.
    if (a.shape > 0.3) return -1;
    if (a.id === held) return 90;
    if (a.id === FIG.hero) return 10;
    if (a.id === s.board.hunter?.fig) return 11;
    // One that joins swims home behind her, not across her face.
    if (a.away) return 5;
    if (a.side === "hers") return a.goal.z < 2 ? 0 : a.goal.z >= 6 ? 60 : 30;
    return a.reach > 0.3 ? 40 : 20;
  };
  const list = all.filter((a) => a.on === null).sort((a, b) => z(a) - z(b) || a.y - b.y);
  // Each guest right over the one that carries it, the one behind first. The lower of two is over the upper, so that what
  // rides on it is seen before the upper one's belly.
  const riders = all.filter((a) => a.on !== null).sort((a, b) => b.on!.i - a.on!.i);
  return list.flatMap((a) => [a, ...riders.filter((q) => q.on!.host === a.id)]);
}

// ---- under them ------------------------------------------------------------------------------------------------------------

const shifted = (way: Way, d: number): Way => ({ len: way.len, pts: way.pts.map((q) => ({ ...q, x: q.x - q.dy * d, y: q.y + q.dx * d })) });

/** Where the places are drawn by themselves, while they come up out of the dark. */
let sheet: G | null = null;
export const paintUnder = passing((g, s, act) => {
  paintWater(g, s, act);
  const dark = Math.max(s.gloom, s.hush);
  if (dark <= 0) return paintPlaces(g, s, act);
  if (dark > 0.98) return;
  sheet ??= document.createElement("canvas").getContext("2d");
  if (sheet === null) return;
  const { width: w, height: h } = g.canvas;
  if (sheet.canvas.width !== w || sheet.canvas.height !== h) Object.assign(sheet.canvas, { width: w, height: h });
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.clearRect(0, 0, w, h);
  sheet.setTransform(g.getTransform());
  paintPlaces(sheet, s, act);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1 - dark;
  g.drawImage(sheet.canvas, 0, 0);
  g.restore();
});

/** The water of this hunt and this moment of it. */
function paintWater(g: G, s: Scene, act: Act): void {
  const { m, mood } = s;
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
  paintBossWater(g, s, act);
  paintEndUnder(g, s);
}

/** The places in it, and what goes on in each: a lane's current is one hit wide, or a stream for each of its hits. */
function paintPlaces(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock, mood } = s;
  const lean: Pt | null = s.hand;
  // The places. At rest each is a shade in the water with the faint picture of what it is for (the owner's remark on the
  // toys, 2026-12-21: found before anything is touched).
  const zone = s.places.get("s");
  const attackers = b.fish.filter((f) => f.order.kind === "s").length;
  const feeds = b.fish.filter((f) => f.order.kind === "e").length;
  if (b.hunter !== null) threads(g, m.zone, struckAt(b, m, 190), clock, zone?.lit ?? 0);
  // Once she falls no place is left to send anyone to.
  const shows = 1 - s.down;
  for (const p of s.places.values()) {
    if (p.order === "g" || shows < 0.02 || (p.key.startsWith("s@") && p.lit < 0.02)) continue;
    pool(g, rim(p.cx, p.cy, p.rx, p.ry, p.square, clock, p.over ? null : lean, p.lit * (p.order === "e" ? 40 : 54)), { x: p.cx, y: p.cy }, Math.max(p.rx, p.ry), p.lit, p.on, b.planning ? 1 : 0.5 * shows);
  }
  // The picture of each stands out while what is held may go there, and steps back where it may not.
  const show = (key: string, rest: number): number => {
    const takes = mood.hold * clamp(1.5 * (s.places.get(key)?.lit ?? 0));
    return (b.planning ? 1 : 0.4 * shows) * lerp(rest * (1 - 0.6 * mood.hold), 1, takes);
  };
  sign(g, "attack", m.zone.l + (attackers === 0 ? (m.zone.r - m.zone.l) * 0.42 : 70), attackers === 0 ? m.zone.cy : m.zone.t + 34, attackers === 0 ? 34 : 17, show("s", attackers === 0 ? 0.72 : 0.5), clock);
  // The shut eye stands there while one is held: over those that rest there wide awake it said that they sleep.
  sign(g, "wait", m.wait.x, m.wait.y - m.wait.ry + 26, 21, show("w", 0), clock);
  sign(g, "bed", m.food.x - (feeds === 0 ? 190 : 214), m.food.y - (feeds === 0 ? 14 : 44), feeds === 0 ? 26 : 17, show("bed", 0.66), clock);

  paintSix(g, s, act);
  paintOwnUnder(g, s, act);
  paintBottomWater(g, s);
  if (b.hunter?.fate?.word === "clasp") paintHeld(g, s, act);
  paintSparksWater(g, s, act);

  // Her ink, gathered behind her before it goes out.
  if (s.pool !== null) {
    const full = smooth(0, 0.2, clock - s.pool.at) * smooth(0, 0.25, s.pool.till - clock);
    veil(g, m, 0.3 * full);
    pooled(g, m, clock, full, s.pool.cols.map((c) => IN_INK[c]));
  }

  // The hunt's strikes, each along its lane. One that never comes leaves only still water.
  const looks = smooth(0, 1, s.glance);
  if (looks > 0) for (const w of s.next.values()) {
    const prey = w.lane.bites === null ? undefined : s.actor(FIG.follower(w.lane.bites));
    const way = prey === undefined ? w.way : roundHer(w, guardSpot(w, 0, 1, s.m).s, prey, s.m);
    current(g, way, 20, way.len, w.wide * 0.5, w.wide * (prey === undefined ? 1 : 0.7), LOOKS[act][w.lane.hidden ? "dark" : "strike"], clock, { alpha: looks, yet: true });
  }
  const rows = [...s.lanes.values()].sort((a, z) => a.way.row - z.way.row);
  for (const l of rows) {
    const { way, lane, wide } = l.way;
    const L = LOOKS[act][lane.hidden ? "dark" : "strike"];
    const open = clamp(l.open) * (1 - looks);
    const stop = clamp(l.stop, 20, way.len);
    const blunt = l.guarded && stop < way.len - 12;
    // Nobody can tell what comes in the dark: no edge, no one width, only that something does (promise 24).
    if (lane.hidden) {
      if (l.done) continue;
      murk(g, way, stop, wide * 1.15, L, clock, open, l.way.row);
      // As it strikes, the blow comes out of the dark.
      if (l.surge > 40) current(g, way, Math.max(0, l.surge - 300), l.surge, wide * 0.3, wide, LOOKS[act].strike, clock, { alpha: open });
      if (blunt) bowWave(g, way, stop + 4, wide, L, clock, open);
      continue;
    }
    // The rehearsal's swells on it now (rehearse.ts).
    const swells = s.swells(lane.ref).map((u) => u * way.len);
    const spent = s.past.struck.has(lane.ref);
    stillWater(g, way, blunt ? stop + 60 : 20, way.len - 6, wide * 0.92, L, blunt ? open : clamp(1 - l.open) * (spent || goesFor(b, lane.foe)?.her === false ? 0 : 0.8));
    const quiet = lane.reaches > 0 && !blunt ? 34 : 0;
    // As it is struck, what lay there goes with the strike, and none of it is left behind that.
    const came = clamp(l.came, 0, stop);
    // One that leaves Maren alone turns off to whom it bites, and goes round her to it.
    const prey = l.prey === null || l.nip < 0.03 ? undefined : s.actor(FIG.follower(l.prey));
    if (prey !== undefined) {
      const round = roundHer(l.way, stop, prey, s.m);
      if (!l.done) current(g, round, clamp(l.came, 0, round.len), lerp(stop, round.len, clamp(l.nip)), wide * (l.came > 0 ? 0.9 : 0.5), wide * 0.7, L, clock, { alpha: open, surge: l.came > 0 ? l.came + 60 : -1, swells });
    } else if (!l.done && stop - came > 24) current(g, way, came, stop, came > 0 ? wide * 0.9 : wide * 0.5, wide, L, clock, { blunt, alpha: open, surge: came > 0 ? came + 60 : -1, swells, quiet });
    if (blunt) {
      // It has met them, and what is left of it has gone on.
      const by = l.done || l.came > stop + 30;
      if (!by) bowWave(g, way, stop + 4, wide, L, clock, open);
      // Through: what the guards do not stop runs on to her.
      const from = Math.max(by ? l.came : 0, Math.min(way.len - 40, stop + 90));
      if (l.past > 0.03 && !l.done && way.len - from > 24) current(g, way, from, way.len, width(lane.reaches, l.way.rows) * 0.6, width(lane.reaches, l.way.rows), L, clock, { alpha: open * clamp(l.past), quiet: 34, swells });
    }
  }
  paintWorksUnder(g, s, act);
  paintStalks(g, s);
  paintBossUnder(g, s, act);

  // Where a held fish would stand in each of them: a gap in the current; at rest its own small shade and picture, as every place has.
  for (const p of s.places.values()) if (p.order === "g") {
    const l = [...s.lanes.entries()].find(([ref]) => `g>${ref}` === p.key)?.[1];
    const what = l?.way.lane.flags.some((f) => f.startsWith("through")) === true ? "through" : "guard";
    if (p.lit > 0.02) {
      pool(g, rim(p.cx, p.cy, p.rx, p.ry, p.square, clock, p.over ? null : lean, p.lit * 40), { x: p.cx, y: p.cy }, p.rx, p.lit, p.on, 0, true);
      // What it is for stands on it until the fish lies there.
      sign(g, what, p.cx, p.cy, Math.min(19, p.ry * 0.62), clamp(1.5 * p.lit) * (1 - p.on), clock);
    } else if (b.planning) {
      if (l !== undefined && !l.guarded && l.live) {
        const open = clamp(l.open) * (1 - looks);
        pool(g, rim(p.cx, p.cy, p.rx * 0.74, p.ry * 0.86, p.square, clock, null, 0), { x: p.cx, y: p.cy }, p.rx, 0, 0, open);
        sign(g, what, p.cx, p.cy, Math.min(19, p.ry * 0.62), 0.9 * open, clock);
      }
    }
  }

  // Those of hers a kin stops: each breaks on the kin that holds the fish it comes from, and the water behind lies still.
  for (const x of s.stops.values()) {
    const f = b.fish.find((q) => q.id === x.fish);
    if (f === undefined || f.strike === null || x.way === null) continue;
    const w = width(f.strike.n, 1) * 0.94;
    const len = x.way.len;
    if (x.rest !== null && f.past === 0) stillWater(g, x.rest, 0, x.rest.len, w, LOOKS[act].run, 0.7 * clamp(x.open));
    current(g, x.way, 0, len * smooth(0, 0.7, x.open), w * 0.5, w, LOOKS[act].run, clock + x.fish, { blunt: true, alpha: clamp(x.open * 1.2) * (f.dies === null ? 1 : 0.82), swells: s.runSwells(x.fish).map((u) => u * len) });
    bowWave(g, x.way, len + 4, w, LOOKS[act].run, clock + x.fish * 0.3, clamp(x.open));
  }

  // Her clear runs at the hunter.
  for (const [id, r] of s.runs) {
    if (r.way === null || Math.max(r.n, r.cut ?? 0) <= 0) continue;
    const { len } = r.way;
    const { cut } = r;
    const swells = s.runSwells(id).map((u) => u * len);
    // One that is stopped, or loses some of itself on its way, sets out as broad as it is.
    if (r.stop !== null || r.steps.length > 0) {
      const wide = r.steps.length > 0 ? thins(r) : undefined;
      const all = width(cut ?? r.n, 1) * 0.94;
      const w = wide?.(r.stop ?? len) ?? all;
      current(g, r.way, r.seen, lerp(r.seen, r.stop ?? len, smooth(0, 0.8, r.open)), all * 0.6, w, LOOKS[act].run, clock + id, { alpha: clamp(r.open * 1.2), blunt: r.stop !== null, swells, ...(wide === undefined ? {} : { wide }) });
      continue;
    }
    const w = width(r.n, 1) * 0.94;
    // One that throws more than a hit may take sets out as broad as it is, and little of it gets there.
    current(g, r.way, r.seen, lerp(r.seen, len, smooth(0, 0.8, r.open)), cut === null ? w * 0.5 : width(cut, 1) * 1.1, cut === null ? w : w * 0.62, LOOKS[act].run, clock + id, { alpha: clamp(r.open * 1.2), quiet: r.free ? 40 : 0, swells });
  }

  // And those the card in the hand would have strike at once.
  for (const [i, way] of s.swiftWays().entries()) {
    const n = s.swift[i]!.n;
    if (way === null) continue;
    const w = width(Math.max(1, n), 1) * 0.94;
    current(g, way, 0, lerp(0, way.len, smooth(0, 0.8, s.mood.swift)), w * 0.5, w * 0.8, LOOKS[act].run, clock + i, { alpha: clamp(s.mood.swift * 1.2) });
  }

  paintBottomUnder(g, s, act);
  paintSparksUnder(g, s, act);

  // A kin that has gone up to defend and will still strike leaves its shape where its strike will start, and in the
  // rehearsal its echo goes back there before the strike runs: so it is seen to do both, and in which order.
  if (!b.playing) {
    const at = homes(b, m);
    for (const l of rows) {
      const c = s.actor(FIG.foe(l.way.lane.foe));
      const h = at.get(l.way.lane.foe);
      if (c === undefined || h === undefined || !l.live) continue;
      const far = smooth(70, 170, Math.hypot(c.x - h.x, c.y - h.y)) * clamp(l.open);
      if (far < 0.02) continue;
      const shape = { art: c.art, h: c.size.h, rot: 0, f: -1, roll: 0 };
      const home = s.goingHome(l.way.lane.foe);
      drawFlat(g, { ...shape, x: h.x, y: h.y }, act, 0.42 * far, C.ink);
      if (home !== null && home >= 1) drawFlat(g, { ...shape, x: h.x, y: h.y }, act, 0.8 * far);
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
      if (home !== null && home < 1) {
        const q = way(smooth(0, 1, home));
        drawFlat(g, { ...shape, x: q.x, y: q.y, h: c.size.h * 0.96 }, act, 0.72 * far * smooth(0, 0.2, home));
      }
    }
  }

  // The two green buttons of the seabed (the owner, 2026-12-21: "when you drag your fish down you see two green buttons,
  // e.g. one for eat and one for the food-creation ability"), under the fish that is held over them. The second is Act's.
  // One that may not be pressed now is dim.
  if (mood.down > 0.02 && mood.two) for (const kind of ["eat", "act"] as const) {
    const q = seabedButton(s, kind);
    const who = s.hand?.id ?? b.acting;
    const f = b.fish.find((x) => x.id === who);
    const on = kind === "act" ? s.hand?.does === "act" || s.hand === null : s.hand?.order.kind === "e" && s.hand.does === null;
    const can = kind === "act" ? f?.act?.can === true : f !== undefined && (f.order.kind === "e" || s.may(f.id, { kind: "e" }));
    greenButton(g, q.x, q.y, q.r, kind === "eat" ? "eat" : deedOf(f?.act ?? null), on && can ? 1 : 0, clock, clamp(mood.down) * (can ? 1 : 0.36));
  }

  paintAnswers(g, s);
  // Who would come with the card in the hand, and the kin still to come (skin-pale.ts).
  paintPale(g, s, act);
  paintShields(g, s);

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

  ghosts(g, s, act, false);

  // The half of each line's turn that is behind its catch.
  for (const r of s.ropes.values()) turn(g, s, r, false);
}

function turn(g: G, s: Scene, r: Rope, before: boolean): void {
  if (!r.on) return;
  const c = s.actor(FIG.follower(r.fish));
  const k = s.actor(FIG.foe(r.kin));
  if (c === undefined || k === undefined) return;
  const q = s.collar(c);
  noose(g, q.x, q.y, q.rx, q.ry * (1 + 0.55 * (1 - r.ring)), c.rot, r.w * 0.86, before, armOf(k.art), clamp(r.ring * 1.4), k.goal.dead > 0);
}

/** A kin she has Grabbed: her own arm round it. */
// ---- over them ----------------------------------------------------------------------------------------------------------------

/** Who of the kin holds its catch with an arm its own figure has (skin/reach.ts). The rest hold it by a line that is drawn. */
const holdsItself = (art: string): boolean => /pack_squid$/.test(art);
/** The line from a kin to its catch, from its mouth, and how thin that is drawn out. */
function lineOf(s: Scene, k: Actor, r: Rope): { readonly pts: Pt[]; readonly thin: number } | null {
  if (r.tip === null || r.t < 0) return null;
  const A = s.mouth(k);
  const d = Math.hypot(r.tip.x - A.x, r.tip.y - A.y);
  const held = { x: r.tip.x, y: r.tip.y + 13 * r.taut };
  return { thin: clamp(Math.sqrt(340 / Math.max(140, d)), 0.62, 1.15), pts: strand(A, held, { sag: lerp(20, clamp(d / 44, 5, 14), r.taut), wave: r.wave, phase: r.phase, loops: r.on ? 2 : 1.4, bend: r.bend, at: r.at }) };
}
/** The arm of a kin that is out to its catch. */
function gripOf(s: Scene, a: Actor): Out | null {
  if (!holdsItself(a.art)) return null;
  for (const r of s.ropes.values()) if (FIG.foe(r.kin) === a.id) {
    const line = lineOf(s, a, r);
    if (line === null) return null;
    const way = wayThrough(line.pts);
    // Its end is under the ring round the catch, and does not come out on the other side.
    return { way, tip: way.len - LAPS, sway: 0, sag: 0, wide: 24 * line.thin, clock: s.clock };
  }
  return null;
}

/** The arm a kin throws at its catch. */
function cast(g: G, s: Scene, r: Rope): void {
  const k = s.actor(FIG.foe(r.kin));
  const line = k === undefined ? null : lineOf(s, k, r);
  if (k === undefined || r.tip === null || line === null) return;
  const { thin } = line, kind = armOf(k.art);
  r.w = 8.6 * thin;
  if (!holdsItself(k.art)) tentacle(g, line.pts, 17 * thin, 7 * thin, kind, 1, r.snap, k.goal.dead > 0);
  if (!r.on) noose(g, r.tip.x, r.tip.y, 5, 12, 0.3, r.w * 0.7, true, kind);
}

/** How much Sting there is on a creature of the board, as it will next take it. */
const stungOn = (b: Board, id: FigureId): number => (b.fish.find((f) => f.fig === id) ?? b.kin.find((k) => k.fig === id) ?? (b.hunter?.fig === id ? b.hunter : undefined))?.stings?.n ?? 0;

export const paintOver = passing((g, s, act) => {
  const { m, board: b, clock, mood } = s;
  for (const l of s.lanes.values()) {
    const { way, lane } = l.way;
    if (!l.live || l.done || lane.reaches <= 0 || lane.hidden) continue;
    const e = way.pts[way.pts.length - 1]!;
    sting(g, e.x - 2, e.y, Math.PI, 15 + Math.min(16, lane.reaches) * 2.4, WATER.onHer, clock + l.way.row, clamp(l.open) * (l.guarded ? clamp(l.past) : smooth(way.len - 60, way.len - 6, l.stop)));
  }
  for (const r of s.runs.values()) if (r.end !== null && r.free && !r.lost && r.n > 0) sting(g, r.end.x + 2, r.end.y, 0, 14 + Math.min(16, r.n) * 2.4, WATER.onHunter, clock, smooth(0.7, 1, r.open));

  // The lines, the one nearest the hunter first, so one that runs on to another passes over whoever it does not hold; the
  // one on the fish in the hand last, over everything.
  const held = s.hand?.id ?? null;
  const lines = [...s.ropes.values()].filter((r) => r.tip !== null).sort((p, q) => Number(p.fish === held) - Number(q.fish === held) || q.tip!.x - p.tip!.x);
  for (const r of lines) {
    cast(g, s, r);
    turn(g, s, r, true);
  }
  paintWorksOver(g, s, act);
  paintOwnOver(g, s, act);
  paintBossOver(g, s, act);
  paintBottomOver(g, s);
  paintSparksOver(g, s);
  ghosts(g, s, act, true);
  paintBoarding(g, s, act);
  paintEndOver(g, s);
  paintBlows(g, s);

  for (const a of s.actors.values()) {
    if (a.fade < 0.1 || s.behind(a) > 0.4) continue;
    const kin = b.kin.find((k) => k.fig === a.id);
    if (a.fresh > 0.02) fizzing(g, a.x, a.y, a.w, a.h, s.calm ? 0.3 : clock, clamp(a.fresh));
    // That of a kin that strikes is over the mouth its strike leaves.
    if (a.shield > 0.02) ready(g, a.x + a.f * a.w * 0.5, a.y + (kin?.does === "strike" ? -a.h * 0.3 - 13 : a.h * 0.24), 13.5 * Math.max(1, a.s), a.side === "hunt" ? C.hunt : C.foam, s.calm ? 0.5 : clock, clamp(a.shield) * clamp(a.fade));
    // A hunter that goes takes its threads with it.
    const stings = a.on === null && a.hangs === null && !a.gone && a.end === null && !(a.id === b.hunter?.fig && s.past.dead.has(a.id)) ? stungOn(b, a.id) : 0;
    if (stings > 0) stingers(g, a.x, a.y, a.w, a.h, a.rot, stings, clock + a.seed, clamp(a.fade) * (1 - 0.5 * clamp(a.dead)));
    if (kin?.dazzled === true && !a.gone) dazzle(g, a.x + a.f * a.w * 0.2, a.y - a.h * 0.42, 34, clock, 1);
    // A doomed creature's eye is crossed out; one's that waits is shut, a tired one's half.
    const gone = clamp(a.dead * 1.15) * clamp(a.fade);
    const tired = clamp(a.tired) * (1 - gone);
    const dozes = a.side === "hunt" ? 0 : clamp(a.doze) * (1 - gone) * (1 - tired);
    if (dozes > 0.3 && !s.calm) breath(g, a.x + a.f * a.w * 0.46, a.y - a.h * 0.1, (clock * 0.24 + a.seed) % 1, dozes);
    // Maren has lids of her own (`shut`).
    const e = a.id === FIG.hero ? null : eyeAt(a.art);
    // A beaten hunter's lids come down, wherever its eye has gone to by then.
    if (a.end !== null) {
      const eye = s.marks.get(eyeMark(a.id));
      if (e !== null && eye !== undefined) shut(g, eye.x, eye.y, Math.max(e.r * a.h * 1.05, 4), a.rot, laidAt(a.end, s.calm ? Infinity : clock).lids);
      continue;
    }
    // One that has no eye in sight has the same cross in the middle of it. Regression (a stranger's play, 2026-12-23): of a
    // Herring Ball and a Basket Star that would die only the red numbers said so, and he nearly missed it.
    if (e === null && gone > 0.05 && a.id !== FIG.hero) crossed(g, a.x, a.y, clamp(Math.min(a.w, a.h) * 0.17, 9, 17), gone);
    if (e === null || (gone < 0.05 && tired < 0.05 && dozes < 0.05)) continue;
    const { x, y } = s.marks.get(eyeMark(a.id)) ?? eyeOn(a);
    // A ghost of the ink has its own (skin-cloud.ts `ghost`), and does not roll over.
    if (gone > 0.05 && inInk(a)) continue;
    if (gone > 0.05) crossed(g, x, y, Math.max(e.r * a.h * 1.12, 7.5), gone);
    else {
      // Both eyes of a ghost are seen, and it sleeps and tires with both.
      const eyes = inInk(a) ? eyesOf().map(([ex, ey, r]) => { const [c, q] = [Math.cos(a.rot), Math.sin(a.rot)]; return { x: a.x + a.f * ex * a.w * c - ey * a.h * q, y: a.y + a.f * ex * a.w * q + ey * a.h * c, r: 1.25 * r * a.h }; }) : [{ x, y, r: e.r * a.h }];
      for (const i of eyes) if (tired > dozes) heavy(g, i.x, i.y, Math.max(i.r, 4), a.rot, tired);
      else shut(g, i.x, i.y, Math.max(i.r, 4), a.rot, dozes);
    }
  }

  s.pearls.forEach((p) => (p.heat > 0.02 && !p.gone ? simmering(g, p, clamp(p.heat), s.calm ? null : clock) : pearl(g, p.x, p.y, Math.max(0.5, p.r), p.i, clamp(p.alpha))));
  for (const p of s.pearls) if (p.lit > 0.02 && !p.gone) taken(g, p, clamp(p.lit));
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
    } else if (q.kind === "mend") {
      g.globalAlpha = Math.sin(Math.PI * t);
      g.fillStyle = WATER.mend;
      g.strokeStyle = C.ink;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (0.6 + 0.4 * Math.sin(Math.PI * t)), 0, TAU);
      g.fill();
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
  shots(g, s, act);
  ink(g, s);
  losses(g, s);
});

/** What is thrown across the water by a card, an answer or a keepsake: a short current, in the colours of whose it is. */
function shots(g: G, s: Scene, act: Act): void {
  for (const q of s.shots) {
    const u = (s.clock - q.at) / q.secs;
    if (u <= 0) continue;
    const dx = q.to.x - q.from.x;
    const way = swimway(q.from, { x: q.from.x + dx * 0.4, y: q.from.y - 26 }, { x: q.to.x - dx * 0.3, y: q.to.y - 10 }, q.to);
    const head = way.len * clamp(u) ** 1.3;
    current(g, way, Math.max(0, head - 190), Math.max(4, head), q.w * 0.3, q.w, LOOKS[act][q.hers ? "run" : "strike"], s.clock, { alpha: 1 - clamp((s.clock - q.at - q.secs) / 0.14) });
  }
}

/** The ink over the board: the wave of each colour as it goes out, and what it leaves on whoever it takes hold of. */
function ink(g: G, s: Scene): void {
  const { m, clock } = s;
  for (const q of s.glows) {
    const a = s.actor(q.who);
    if (a === undefined) continue;
    const t = clock - q.at;
    const on = smooth(0, 0.1, t) * (1 - smooth(0.5, 0.9, t));
    const big = q.who === s.board.hunter?.fig;
    if (q.kind === "off") slidesOff(g, a, t / 0.76);
    else if (q.kind === "blind") blinded(g, s.marks.get(eyeMark(a.id)) ?? eyeOn(a), big ? 118 : 60, clock, on);
    else scald(g, q.on?.() ?? a, a.w * (big ? 0.6 : 0.92), a.h * (big ? 0.7 : 1), clock, on * (big ? 0.62 : 1));
  }
  for (const c of s.clouds) {
    const t = clock - c.at;
    out(g, m, t, [IN_INK[c.colour]], c.into === null ? [] : [c.into]);
    if (c.colour === "glow") flash(g, m, t - 0.12);
  }
}

/** What each blow takes, as it lands: over everything. */
function losses(g: G, s: Scene): void {
  const o = s.over();
  for (const d of s.drops) loss(g, d.x, heightOf(d, d.age, o), d.s, sizeOf(d, o.px), d.held === true ? "held" : d.good ? WATER.foeLoss : LOSS, d.age / STANDS, d.hard !== undefined);
}

/** What an Act does, for its button's picture. */
const deedOf = (act: Fish["act"]): Deed => (act?.does?.startsWith("fetch") === true ? "fetch" : act?.does?.startsWith("sink") === true ? "sink" : act?.does?.startsWith("split") === true ? "split" : "stone");

/** Where a green button of the seabed stands now: it comes up to meet the fish. */
export function seabedButton(s: Pick<Scene, "m" | "mood">, kind: "eat" | "act"): Pt & { readonly r: number } {
  const { m, mood } = s;
  const up = buttonAt(m, kind);
  return { x: lerp(m.food.x + (kind === "eat" ? -20 : 20), up.x, mood.down), y: lerp(m.food.y + 80, up.y, mood.down), r: up.r };
}
