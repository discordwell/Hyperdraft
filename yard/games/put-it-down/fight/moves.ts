// How the landing moves: for any time in a moment of the fight, how high the ends hang, how the two bend, and where everybody is. Nothing
// here draws; board.tsx reads it frame by frame into the page's own animations. A figure is a box that stands on its feet: it is carried,
// leaned, squashed and turned round, and never bent, so any picture can stand in it. When things happen is said by times.ts.

import { type Body, ENDS, type End, type Fight, PLACES, type Shown, TOP, halfOf, inLift, kindOf, under as underOf } from "./beam.ts";
import { GO_EACH, HERS_LATER, PRESS, falls, letsGo, setsDown, when } from "./times.ts";

export const THICK = 62;
/** Its legs, wheels and all: an end at 0 stands on them. */
export const LEG = 38;
export const BODY = 118;
export const FOOT = 74;
/** How far from an end the first of them stands on the floor: past the ladder, and what he says too. */
const ASIDE = 206;

export type Two = readonly [number, number];
type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** `x`: the piano's two ends. `edge`: where the landing stops. `u`: one rung. */
export type Lay = { readonly x: Two; readonly edge: Two; readonly floor: number; readonly u: number };
export const layIn = (r: Rect): Lay => {
  const long = Math.min(r.w * 0.5, 920);
  return { x: [r.x + (r.w - long) / 2, r.x + (r.w + long) / 2], edge: [r.x - BODY, r.x + r.w + BODY], floor: r.y + r.h - FOOT, u: Math.min(52, (r.h - FOOT - LEG - THICK - BODY - 34) / TOP) };
};
/** The lift stands behind her end and to the right of it: where its cabin is, and how high, sign and roof over it. */
export const CABIN = { w: 252, h: 244, sign: 74 } as const;
export const cabinIn = (l: Lay): { readonly x: number; readonly w: number } => ((x) => ({ x, w: Math.min(CABIN.w, l.edge[1] - BODY - x) }))(l.x[1] + 142);
/** How high the ends are drawn: one that lies on the floor stands on its wheel, which is a little way in from it. */
export const lain = (f: { readonly h: Two; readonly down: End | null }): Two => (f.down === null || f.h[f.down] > 0 ? f.h : f.down === 0 ? [-WHEEL * f.h[1], f.h[1]] : [f.h[0], -WHEEL * f.h[0]]);
/** Where its outer legs are, as a share of its length (board.tsx), and what that lifts an end by for each rung of the other one. */
export const LEGS = [0.08, 0.5, 0.92] as const;
const WHEEL = LEGS[0] / LEGS[2];
/** The underside of the piano, at a height. */
export const yOf = (l: Lay, h: number): number => l.floor - LEG - h * l.u;
export type Spot = { readonly x: number; readonly y: number; readonly turn: number };
export const tilt = (l: Lay, h: Two): number => (Math.atan2(yOf(l, h[1]) - yOf(l, h[0]), l.x[1] - l.x[0]) * 180) / Math.PI;
/** Feet on the lid at a place, which may lie between two. */
export function onLid(l: Lay, h: Two, place: number): Spot {
  const t = (place + 0.5) / PLACES;
  return { x: l.x[0] + (l.x[1] - l.x[0]) * t, y: yOf(l, h[0] + (h[1] - h[0]) * t) - THICK, turn: tilt(l, h) };
}
/** Where one's feet are. */
export function spotOf(l: Lay, f: Pick<Fight, "who" | "lift"> & { readonly h: Two; readonly floor: Two }, w: Body): Spot {
  if (w.place >= 0) return onLid(l, f.h, w.place);
  const row = f.who.filter((x) => x.place < 0 && x.side === w.side);
  const i = row.findIndex((x) => x.uid === w.uid);
  if (w.side === 1 && f.lift?.here === true) {
    const c = cabinIn(l), n = Math.max(1, row.length), each = Math.min(74, (c.w - 104) / Math.max(1, n - 1));
    return { x: c.x + c.w / 2 + (Math.max(0, i) - (n - 1) / 2) * each, y: l.floor - f.floor[1] * l.u, turn: 0 };
  }
  // However many they are, the last of them still stands on the landing.
  const step = Math.min(116, (l.x[0] - ASIDE - l.edge[0] - 1.6 * BODY) / Math.max(1, row.length - 1));
  return { x: w.side === 0 ? l.x[0] - ASIDE - i * step : l.x[1] + ASIDE + i * step, y: l.floor, turn: 0 };
}

/** How a box stands: its feet, its lean in degrees, how it is squashed, how high it is over what it stands on, whether it looks the other way (1 to -1), how much of it is still there. */
export type Pose = Spot & { /** Where he would stand for what he says to be over him, when it is not where his feet are. */ readonly said?: { readonly x: number; readonly y: number }; readonly sx: number; readonly sy: number; readonly up: number; readonly face: number; readonly there: number };
export const stand = (s: Spot, more: Partial<Pose> = {}): Pose => ({ sx: 1, sy: 1, up: 0, face: 1, there: 1, ...s, ...more });
export type Moves = {
  /** How long all of it runs. */
  readonly ms: number;
  h(t: number): Two;
  floor(t: number): Two;
  /** The lift: how far it is down its shaft, 0 where it stands to 1 where it is out of sight, and how far its doors are shut. */
  cabin(t: number): { readonly down: number; readonly shut: number };
  /** How far a mover's knees give, 0 to 1, and how far he leans back from the piano, in degrees. */
  knee(e: End, t: number): number;
  back(e: End, t: number): number;
  body(w: Body, t: number): Pose;
  /** When each one's number falls. */
  readonly falls: ReadonlyMap<string, number>;
};

const part = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / Math.max(1, to - from)));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const smooth = (u: number): number => u * u * (3 - 2 * u);
const soft = (u: number): number => 1 - (1 - u) ** 2;
/** A blow that dies away: whole at `at`, then to and fro. */
const ring = (t: number, at: number, ms: number, waves = 2): number => (t < at || t >= at + ms ? 0 : ((u) => Math.cos(u * Math.PI * waves) * (1 - u) ** 2)((t - at) / ms));
/** A give and back: nothing at `at`, most soon after. */
const give = (t: number, at: number, ms: number, waves = 3): number => (t < at || t >= at + ms ? 0 : ((u) => Math.sin(u * Math.PI * waves) * (1 - u) ** 2)((t - at) / ms));
/** Up and down again. */
const arc = (u: number): number => 4 * u * (1 - u);
const squash = (n: number): Pick<Pose, "sx" | "sy"> => ({ sy: 1 - n, sx: 1 + n * 0.55 });
/** From here to there on his own feet: how far, how he bobs and how he leans. */
const steps = (u: number, px: number): { readonly up: number; readonly rock: number } => ((n) => ({ up: Math.abs(Math.sin(u * Math.PI * n)) * 11, rock: Math.sin(u * Math.PI * n) * 4 }))(Math.max(2, Math.round(px / 62)));

/** How far an end that is about to touch the floor still hangs over it, while the weight is counted. */
const LAST = 0.42;

/** How one goes home, seen from when the moment begins: he turns, comes down off the lid, and walks off the landing on the side he is nearer to. */
export function goesHome(l: Lay, was: Fight, w: Body, i: number, last: boolean): { readonly ms: number; pose(t: number): Pose } {
  const s = spotOf(l, was, w);
  const out = w.place >= 0 ? (s.x < (l.x[0] + l.x[1]) / 2 ? -1 : 1) : w.side === 0 ? -1 : 1;
  const start = i * GO_EACH, turned = start + (last ? 420 : 160), down = w.place >= 0 ? turned + 320 : turned;
  const from = { x: w.place >= 0 ? s.x + out * 80 : s.x, y: w.place >= 0 ? l.floor + 14 : s.y };
  const to = out < 0 ? l.edge[0] : l.edge[1];
  const long = Math.abs(to - from.x);
  const ms = down + (last ? 1480 - (w.place >= 0 ? 320 : 0) : Math.max(620, Math.min(1500, long / 0.62)));
  return {
    ms,
    pose(t) {
      // The last one looks at the piano a moment, shrugs, and goes.
      const shrug = last ? arc(part(t, start + 60, start + 260)) : 0;
      const face = mix(1, out < 0 ? -1 : 1, smooth(part(t, turned - 120, turned)));
      if (t < turned) return stand(s, { up: shrug * 12, face, ...squash(0.16 * part(t, turned - 80, turned) * (w.place >= 0 ? 1 : 0)) });
      if (t < down) return ((u) => stand({ x: mix(s.x, from.x, u), y: mix(s.y, from.y, u * u), turn: s.turn * (1 - u) }, { up: arc(u) * 46, face }))(part(t, turned, down));
      const u = part(t, down, ms), k = steps(u, long);
      return stand({ x: mix(from.x, to, u), y: from.y, turn: k.rock + out * 3 }, { up: k.up, face, ...squash(w.place >= 0 ? 0.3 * ring(t, down, 200) : 0), there: 1 - part(u, 0.86, 1) });
    },
  };
}

/** What a picture of somebody holds on with, from the middle of his feet: how far to the right, and how high. By a way he was painted (board.tsx `scenes`); null while he is not. */
export type Grip = (w: Body, way: "climbs" | "hangs" | "puts" | "ties", side: End) => Two | null;
/** How far in from the end one hangs: beside whoever holds it up, and before the keys. */
const IN = 76;
/** From the end to the floor it takes him so long. */
const OFF = 140;
/** She lets go of her crate so long after she has it up. */
export const LETS = 70;
/** `drawn`: how high the ends were drawn just before, which is higher or lower than `was` says where the player was trying an end. */
export function movesOf(l: Lay, was: Fight, drawn: Two, m: Shown, grip: Grip = () => null): Moves {
  const { fight: now, ev } = m;
  const w8 = when(ev);
  const { wind, at, land } = w8;
  const count = new Map<string, number>();
  const old = (uid: string): Body | undefined => was.who.find((x) => x.uid === uid);
  /** What gives under a weight that comes on: an end, when, how far. */
  const dips: { readonly e: End; readonly at: number; readonly by: number; readonly ms: number }[] = [];
  const dipAt = (place: number, when_: number, by: number, ms = 320): void => void ENDS.forEach((e) => dips.push({ e, at: when_, by: by * (e === 0 ? 1 - place / (PLACES - 1) : place / (PLACES - 1)), ms }));
  const actor = ev !== null && (ev.t === "slide" || ev.t === "act") ? ev.uid : null;
  const one = actor === null ? undefined : (now.who.find((x) => x.uid === actor) ?? old(actor));
  const before = actor === null ? undefined : old(actor);
  /** How hard it hits, 0 to 1. */
  const force = ev?.t === "slide" ? (0.25 + 0.75 * Math.min(1, ev.far / 8)) * (ev.off === undefined && Object.keys(ev.lost).length === 0 ? 0.35 : 1) : 0.5;
  /** Whoever pushed him: a slide that begins a step comes from a hand of ours. */
  const pushes: End | null = ev?.t === "slide" && (m.nth ?? 0) === 0 ? (ev.dir > 0 ? 0 : 1) : null;
  /** Whom he falls on. */
  const under = ev?.t === "slide" && ev.off !== undefined ? underOf(was, ev.off, ev.uid) : undefined;
  if (ev !== null && "lost" in ev) for (const uid of Object.keys(ev.lost)) count.set(uid, land);

  if (ev?.t === "slide" && ev.off === undefined && one !== undefined) dipAt(one.place, at, 0.22 * force);
  if (ev?.t === "act" && one !== undefined) {
    const heavy = 0.16 + 0.07 * one.weight;
    if (ev.does === "on" && one.place >= 0) dipAt(one.place, at, heavy * 1.3);
    if (ev.does === "settle") dipAt(one.place, at, heavy * 1.5, 360);
    if (ev.does === "jump") dipAt(one.place, at, 0.75, 400);
    if (ev.does === "run" || ev.does === "walk") dipAt(one.place, at, 0.1, 200);
    if (ev.does === "tug") dips.push({ e: one.side, at, by: 0.42, ms: 220 }, { e: one.side, at: at + 170, by: 0.42, ms: 240 });
    if (ev.does === "tie" && before !== undefined) dips.push({ e: before.side, at, by: 0.24, ms: 240 });
    if (ev.does === "hang") dips.push({ e: one.side, at, by: 0.5, ms: 300 });
  }
  for (const x of now.who) if (x.place >= 0 && old(x.uid) === undefined) dipAt(x.place, at, 0.34);
  const flex = ENDS.map((e) => ev?.t === "stay" && (now.hold[e] > was.hold[e] || now.arms[e] > was.arms[e] || (now.shut[e] && !was.shut[e]) || now.stay.straps > was.stay.straps));

  const pressed = (e: End): number => (ev?.t === "weigh" ? Math.min(PRESS.most, ev.short[e]) : 0);
  const weighs = (e: End, t: number): number => {
    const n = pressed(e), from = drawn[e], to = Math.max(now.h[e], now.floor[e] + (now.h[e] <= now.floor[e] ? LAST : 0));
    let h = from;
    for (let k = 0; k < n; k++) h = mix(h, mix(from, to, (k + 1) / n), soft(part(t, PRESS.first + PRESS.each * k, PRESS.first + PRESS.each * k + 80)));
    return n === 0 ? mix(from, to, part(t, 0, at)) : h - 0.12 * Array.from({ length: n }, (_, k) => give(t, PRESS.first + PRESS.each * k + 60, 260)).reduce((a, b) => a + b, 0);
  };
  const down = ev?.t === "tip" && ev.sink === true ? ENDS.filter((e) => now.h[e] <= now.floor[e]) : [];

  const lies = lain(now), sets = setsDown(ev);
  const h = (t: number): Two => {
    const each = (e: End): number => {
      const to = lies[e], from = drawn[e];
      const dip = dips.reduce((n, d) => n + (d.e === e ? d.by * give(t, d.at, d.ms) : 0), 0);
      if (ev?.t === "weigh") return weighs(e, t);
      if (sets !== null) return ((end) => mix(from, now.floor[e], falls(part(t, sets.from + 90 * e, end))) + 0.22 * give(t, end, 260, 2))(sets.to + HERS_LATER * e);
      if (down.includes(e)) return t < at ? mix(to + LAST, to, falls(part(t, wind, at))) + 0.03 * Math.sin(t / 9) * part(t, 0, wind) * (t < wind ? 1 : 0) : to + 0.2 * arc(part(t, at, at + 150)) * (t < at + 150 ? 1 : 0);
      if (ev?.t !== "tip") return mix(from, to, smooth(part(t, 0, 120))) - dip;
      if (Math.abs(to - from) < 0.05) return ev.from[e] === ev.to[e] ? to : to + 0.16 * Math.sign(ev.to[e] - ev.from[e]) * give(t, 0, w8.ms, 2);
      const up = to > from;
      const draws = (up ? -0.14 : 0.1) * arc(part(t, 0, wind * 1.6));
      return mix(from, to, up ? soft(part(t, wind, at)) : part(t, wind, at) ** 1.7) + draws + (up ? 0.16 : -0.16) * give(t, at, w8.ms - at, 2);
    };
    return [each(0), each(1)];
  };
  /** Its floor comes with it and goes with it, and jerks as it comes up a rung. */
  const floor = (t: number): Two => ENDS.map((e) => (ev?.t !== "lift" ? now.floor[e] : ev.does === "goes" ? mix(was.floor[e], now.floor[e], soft(part(t, at, at + 260))) : mix(was.floor[e], now.floor[e], smooth(part(t, ev.does === "comes" ? at - 260 : wind, at))) + (was.floor[e] === now.floor[e] ? 0 : 0.08 * give(t, at, 160)))) as unknown as Two;
  const cabin = (t: number): { readonly down: number; readonly shut: number } =>
    ev?.t === "lift" && ev.does === "goes" ? { down: falls(part(t, at, land)), shut: smooth(part(t, wind - 260, wind)) }
    : ev?.t === "lift" && ev.does === "comes" ? { down: 1 - soft(part(t, wind, at)), shut: 1 - smooth(part(t, at, land)) }
    : { down: now.lift?.here === false ? 1 : 0, shut: now.lift?.here === false ? 1 : 0 };
  const knee = (e: End, t: number): number => {
    let k = 0;
    if (ev?.t === "tip" && !down.includes(e)) k = ev.to[e] > ev.from[e] ? 0.9 * smooth(part(t, 0, wind)) * (1 - soft(part(t, wind, at))) : ev.to[e] < ev.from[e] ? 0.45 * give(t, at, w8.ms - at, 2) : 0;
    if (down.includes(e)) k = 1;
    // Nobody left who wants it put down: the two take a breath, she a little after him.
    if (sets !== null) k = 0.5 * arc(part(t, sets.to + HERS_LATER * e, sets.to + HERS_LATER * e + 420));
    if (down.length > 0 && !down.includes(e)) k = Math.max(0, 0.8 * ring(t, at, 420));
    for (let i = 0; i < pressed(e); i++) k = Math.max(k, 0.95 * (1 - 0.6 * part(t, PRESS.first + PRESS.each * i + 60, w8.ms)) * part(t, PRESS.first + PRESS.each * i - 10, PRESS.first + PRESS.each * i + 50) * (1 - part(t, w8.ms - 200, w8.ms) * (now.h[e] <= now.floor[e] ? 0 : 1)));
    for (const d of dips) if (d.e === e) k = Math.max(k, Math.min(0.8, d.by * 1.6) * Math.max(0, give(t, d.at, d.ms, 1)) * 2);
    return flex[e] === true ? Math.max(k, 0.8 * arc(part(t, 0, 260))) : k;
  };
  // Whoever let it touch the floor sits down behind it.
  const back = (e: End, t: number): number => (down.includes(e) ? 16 * soft(part(t, at, at + 180)) + 5 * ring(t, at, 300) : ev?.t === "tip" && ev.to[e] > ev.from[e] ? 7 * arc(part(t, 0, at)) : flex[e] === true ? 6 * arc(part(t, 0, 300)) : sets !== null ? 9 * arc(part(t, sets.to + HERS_LATER * e, sets.to + HERS_LATER * e + 420)) : pushes === e ? 11 * arc(part(t, 0, wind)) - 15 * arc(part(t, wind, wind + 240)) : 0);

  const slides = (b: Body, t: number, H: Two): Pose => {
    if (ev?.t !== "slide" || before === undefined) return stand(onLid(l, H, b.place));
    const { dir, far, off } = ev;
    const from = before.place, lip = dir < 0 ? -0.62 : PLACES - 0.38;
    const to = off === undefined ? b.place : lip;
    if (t < wind) return ((u) => ((s) => stand({ ...s, turn: s.turn - dir * (9 * Math.sin(u * Math.PI * 2) + 10 * u * u) }, squash(0.09 * Math.sin(u * Math.PI))))(onLid(l, H, from - dir * 0.07 * Math.sin(u * Math.PI))))(part(t, 0, wind));
    // His feet go first and the rest of him comes after.
    const lag = -dir * (10 + 14 * force);
    if (t < at) return ((u) => ((s) => stand({ ...s, turn: s.turn + mix(-dir * 10, lag, soft(Math.min(1, u * 2))) }, { sx: 1 + 0.16 * force * u, sy: 1 - 0.1 * force * u }))(onLid(l, H, mix(from, to, falls(u)))))(part(t, wind, at));
    if (off === undefined) {
      const s = onLid(l, H, to), jolt = ring(t, at, 230);
      return stand({ ...s, x: s.x - dir * 16 * force * Math.max(0, give(t, at, 230, 1)) * 2, turn: s.turn + dir * 24 * force * jolt }, { sx: 1 - 0.34 * force * jolt, sy: 1 + 0.2 * force * jolt });
    }
    const edge = onLid(l, H, lip);
    const home = now.who.some((x) => x.uid === b.uid) ? spotOf(l, { ...now, floor: floor(t) }, b) : { x: edge.x + dir * (110 + 14 * far), y: spotOf(l, { ...now, floor: floor(t) }, { ...b, side: off, place: -1 }).y, turn: 0 };
    const first = under === undefined ? null : spotOf(l, was, under);
    // On somebody's head first, and off it.
    const hits = first === null ? home : { x: first.x - dir * 10, y: first.y - BODY * 0.62, turn: 0 };
    const spins = far >= 6 ? 360 : 0;
    if (t < land) return ((u) => stand({ x: mix(edge.x, hits.x, u), y: mix(edge.y, hits.y, u * u), turn: mix(edge.turn + lag, dir * spins, u) }, { up: arc(u) * (26 + 5 * far), sx: 0.94, sy: 1.08 }))(part(t, at, land));
    const gone = now.who.some((x) => x.uid === b.uid) ? 1 : 1 - part(t, land + 130, land + 250);
    const flat = squash(0.5 * (0.55 + 0.45 * force) * ring(t, land, 260));
    if (first === null) return stand(home, { ...flat, there: gone });
    return ((u) => stand({ x: mix(hits.x, home.x, u), y: mix(hits.y, home.y, u * u), turn: 0 }, { up: arc(u) * 24, ...flat, there: gone }))(part(t, land + 40, land + 240));
  };

  /** Where his feet are while his hands are at the lid's edge: where it is too low for all of him he hangs aslant, his heels on the floor. */
  const hangsAt = (b: Body, H: Two, F: Two, swing = 0): Pose => {
    const holds = grip(b, "hangs", b.side), away = b.side === 0 ? -1 : 1;
    if (holds === null) return ((e) => stand({ x: e.x + away * 14, y: e.y + BODY * 0.92, turn: away * 21 * swing }, { sy: 1.08, sx: 0.96 }))(onLid(l, H, b.side === 0 ? -0.62 : PLACES - 0.38));
    const ground = l.floor - F[b.side] * l.u, long = holds[1];
    // Each beside the one who hung there before him.
    const nth = was.who.filter((x) => x.place < 0 && x.side === b.side && (x.hung === true || x.uid === b.uid)).findIndex((x) => x.uid === b.uid);
    const x = l.x[b.side] - away * (IN + 88 * Math.max(0, nth)), y = onLid(l, H, ((x - l.x[0]) / (l.x[1] - l.x[0])) * PLACES - 0.5).y - 3;
    const lean = Math.acos(Math.min(1, Math.max(0.4, (ground - y) / long))), turn = away * lean + (away * 9 * swing * Math.PI) / 180;
    // His hands are where they are painted, whichever way he leans.
    return stand({ x: x - holds[0] * Math.cos(turn) - long * Math.sin(turn), y: y - holds[0] * Math.sin(turn) + long * Math.cos(turn), turn: (turn * 180) / Math.PI }, { said: { x, y: y + long } });
  };

  const acts = (b: Body, t: number, H: Two): Pose => {
    const does = ev?.t === "act" ? ev.does : null, far = ev?.t === "act" ? ev.far : 0;
    const F = { ...now, h: H, floor: floor(t) };
    const s0 = before === undefined ? spotOf(l, F, b) : spotOf(l, { ...was, h: H, floor: floor(t) }, before);
    const s1 = spotOf(l, F, b);
    const lands = (n: number, ms = 240): Partial<Pose> => squash(n * ring(t, at, ms));
    const away = b.side === 0 ? -1 : 1;
    switch (does) {
      case "on": {
        if (t < wind) return stand(s0, squash(0.24 * smooth(part(t, 0, wind))));
        const holds = grip(b, "climbs", b.side);
        if (holds !== null && t < at) {
          // To the edge of the lid, where his arms are on it, and up.
          const mid = mix(wind, at, 0.42), hung = { x: s1.x - holds[0], y: Math.min(l.floor - floor(t)[b.side] * l.u, s1.y + holds[1]) };
          if (t < mid) return ((u) => stand({ x: mix(s0.x, hung.x, u), y: mix(s0.y, hung.y, u), turn: 0 }, { up: arc(u) * 22 }))(part(t, wind, mid));
          // Until one foot is on it; then he sits.
          return ((u) => stand({ x: mix(hung.x, s1.x, 0.5 * u), y: mix(hung.y, s1.y + 0.45 * holds[1], smooth(u)), turn: s1.turn * u }, { sx: 1 - 0.05 * arc(u), sy: 1 + 0.06 * arc(u) }))(part(t, mid, at));
        }
        if (t < at) return ((u) => stand({ x: mix(s0.x, s1.x, u), y: mix(s0.y, s1.y, u), turn: s1.turn * u }, { up: arc(u) * 74, sx: 0.93, sy: 1.1 }))(part(t, wind, at));
        return stand(s1, lands(0.32));
      }
      case "settle": return t < at ? stand(s1, { up: arc(part(t, 0, at)) * 16 }) : stand(s1, { ...squash(0.34 * ring(t, at, 240, 1.5) + 0.05 * (1 - part(t, at, w8.ms))) });
      case "jump":
        if (t < wind) return stand(s1, squash(0.32 * smooth(part(t, 0, wind))));
        return t < at ? ((u) => stand(s1, { up: arc(u) * 128, sx: 0.9, sy: 1.12 }))(part(t, wind, at)) : stand(s1, lands(0.44, 230));
      case "walk": case "run": {
        const dir = b.place >= (before?.place ?? b.place) ? 1 : -1;
        if (far === 0) return stand({ ...s1, x: s1.x + 7 * give(t, 0, w8.ms, 4) }, {});
        const u = part(t, wind, at), quickly = does === "run";
        const s = onLid(l, H, mix(before?.place ?? b.place, b.place, quickly ? smooth(u) : u));
        const foot = Math.sin(u * Math.PI * far * (quickly ? 1 : 2));
        return stand({ ...s, turn: s.turn + (quickly ? dir * 13 * arc(Math.min(1, u * 1.3) * 0.75) - dir * 12 * ring(t, at, 120, 1) : foot * 5) - (t < wind ? dir * 7 * arc(part(t, 0, wind)) : 0) }, { up: Math.abs(foot) * (quickly ? 17 : 9), ...squash(0.14 * ring(t, at, 120, 1)) });
      }
      case "hang": {
        const hung = hangsAt(b, H, floor(t), t < at ? 0 : give(t, at, w8.ms - at, 3));
        if (t < wind) return stand(s0, squash(0.26 * smooth(part(t, 0, wind))));
        return t < at ? ((u) => stand({ x: mix(s0.x, hung.x, u), y: mix(s0.y, hung.y, u), turn: hung.turn * u * u }, { up: arc(u) * (grip(b, "hangs", b.side) === null ? 40 : 64) }))(part(t, wind, at)) : hung;
      }
      case "tug": {
        const u = far > 0 ? smooth(part(t, 0, wind)) : 1, k = steps(u, Math.abs(s1.x - s0.x));
        const pull = arc(part(t, at - 90, at + 90)) + arc(part(t, at + 90, at + 270));
        const near = s1.x - away * 34 * part(t, wind, at - 60) * (1 - part(t, w8.ms - 120, w8.ms));
        return stand({ x: far > 0 && t < wind ? mix(s0.x, s1.x, u) : near + away * 20 * pull, y: s1.y, turn: t < wind ? k.rock - away * -9 * arc(u) : away * 21 * pull }, { up: t < wind ? k.up : 0, ...squash(0.1 * pull) });
      }
      case "tie": {
        // Up to the end with his rope, a pull to make it tight, and round to the other one.
        const u = smooth(part(t, at + 60, w8.ms)), k = steps(u, Math.abs(s1.x - s0.x)), to = before?.side === 0 ? 1 : -1;
        const near = s0.x + to * 46 * smooth(part(t, 0, wind)), pull = arc(part(t, at - 90, at + 90));
        return stand({ x: mix(near, s1.x, u), y: mix(s0.y, s1.y, u), turn: t < at + 60 ? to * (9 * part(t, 40, wind) - 24 * pull) : k.rock }, { up: k.up, ...squash(0.1 * pull) });
      }
      case "put": {
        const u = smooth(part(t, at + 40, w8.ms)), k = steps(u, Math.abs(s1.x - s0.x)), to = before?.side === 0 ? 1 : -1;
        // One who was painted at it goes up to the end with it first.
        const near = grip(b, "puts", before?.side ?? b.side) === null ? s0.x : s0.x + to * 58 * smooth(part(t, 0, wind));
        return stand({ x: mix(near, s1.x, u), y: mix(s0.y, s1.y, u), turn: grip(b, "puts", before?.side ?? b.side) !== null && t < at ? to * 5 * arc(part(t, wind, at)) : t < at ? to * (-8 * arc(part(t, 0, wind)) + 14 * arc(part(t, wind, at))) : k.rock }, { up: k.up });
      }
      default: return stand(s1);
    }
  };

  return {
    ms: w8.ms, h, floor, cabin, knee, back, falls: count,
    body(b, t) {
      const H = h(t), F = floor(t);
      const was_ = old(b.uid), is = now.who.find((x) => x.uid === b.uid);
      if (b.uid === actor) return ev?.t === "slide" ? slides(is ?? b, t, H) : acts(is ?? b, t, H);
      // Whoever goes down with the lift is seen in it until its doors are shut.
      if (is === undefined) return stand(spotOf(l, { ...was, h: H, floor: F }, b), { there: ev?.t === "lift" && t < wind ? 1 : 0 });
      const s = spotOf(l, { ...now, h: H, floor: F }, is);
      if (was_ === undefined) {
        if (ev?.t === "lift") return stand(s, { there: part(t, ev.does === "comes" ? at : wind, ev.does === "comes" ? at + 30 : at), ...(ev.does === "comes" ? {} : squash(0.12 * ring(t, at, 220))) });
        // Somebody new: thrown on by her, or put on by a hand of ours.
        if (ev?.t === "act" && one !== undefined && before !== undefined) {
          const out = spotOf(l, { ...was, h: H, floor: F }, before);
          const holds = ev.does === "put" ? grip(one, "puts", before.side) : null;
          // Off her hands, as she was painted holding it over her head.
          if (holds !== null) return ((u) => stand({ x: mix(out.x + (before.side === 0 ? 58 : -58) + holds[0], s.x, u), y: mix(out.y - holds[1], s.y, u * u), turn: s.turn * u }, { up: arc(u) * 34, there: t < wind + LETS ? 0 : 1, ...(t < at ? { sx: 0.6 + 0.4 * u, sy: 0.6 + 0.4 * u } : squash(0.3 * ring(t, at, 220))) }))(part(t, wind + LETS, at));
          if (ev.does === "put") return ((u) => stand({ x: mix(out.x, s.x, u), y: mix(out.y - 40, s.y, u), turn: s.turn * u + 180 * (1 - u) * (one.side === 0 ? 1 : -1) }, { up: arc(u) * 90, there: t < wind ? 0 : 1, ...(t < at ? {} : squash(0.3 * ring(t, at, 220))) }))(part(t, wind, at));
        }
        return s.turn === 0 && is.place < 0 ? stand(s, { there: part(t, 0, 160) }) : stand(s, { up: 170 * (1 - part(t, 0, at) ** 2), there: part(t, 0, 60), ...squash(0.32 * ring(t, at, 130)) });
      }
      if (is.hung === true) return hangsAt(is, H, F);
      if (was_.hung === true && ev?.t === "weigh") {
        // Each rung that bursts jerks him; when the last has, he drops.
        const hung = hangsAt(is, H, F, Array.from({ length: pressed(is.side) }, (_, i) => give(t, PRESS.first + PRESS.each * i, 260, 2)).reduce((n, x) => n + x, 0)), off = part(t, letsGo(ev), letsGo(ev) + OFF);
        return off === 0 ? hung : stand({ x: mix(hung.x, s.x, off), y: mix(hung.y, s.y, off * off), turn: hung.turn * (1 - off) }, { up: arc(off) * 20, ...squash(0.26 * ring(t, letsGo(ev) + OFF, 200)) });
      }
      if (is.place < 0 && was_.place < 0) {
        const s0 = spotOf(l, { ...was, h: H, floor: F }, was_);
        const u = smooth(part(t, land, land + 240)), k = steps(u, Math.abs(s.x - s0.x));
        const stood = { ...s, x: mix(s0.x, s.x, u) };
        if (ev?.t === "slide" && under?.uid === b.uid) return stand({ ...stood, turn: ev.dir * 9 * ring(t, land, 260) }, squash(0.46 * (0.5 + 0.5 * force) * ring(t, land, 280)));
        if (Math.abs(s.x - s0.x) > 6) return stand({ ...stood, turn: k.rock }, { up: k.up });
      }
      if (ev === null) return stand(s);
      if (ev.t === "slide" && ev.hit === b.uid) return stand({ ...s, x: s.x + ev.dir * 30 * force * Math.max(0, give(t, at, 230, 1)) * 2, turn: s.turn + ev.dir * 21 * force * ring(t, at, 230) }, { sx: 1 - 0.36 * force * ring(t, at, 230), sy: 1 + 0.2 * force * ring(t, at, 230) });
      if (ev.t === "tell" && ev.lost[b.uid] !== undefined) return ev.music === true ? stand({ ...s, turn: s.turn + 7 * give(t, at, 420, 4) }, { up: 30 * arc(part(t, at - 40, at + 130)) + 14 * arc(part(t, at + 130, at + 260)) }) : stand({ ...s, turn: s.turn + 11 * give(t, at, 320, 4) }, squash(0.17 * ring(t, at, 260)));
      // What stands on it is thrown up by whatever shakes it, the nearer the higher.
      if (is.place >= 0) {
        const near = (e: End): number => (e === 0 ? 1 - is.place / (PLACES - 1) : is.place / (PLACES - 1));
        const hop = (from: number, px: number, ms: number): number => px * arc(part(t, from, from + ms));
        if (down.length > 0) return ((px) => stand(s, { up: hop(at, px, 260) + hop(at + 260, px * 0.25, 150), ...squash(0.3 * ring(t, at + 260, 200)) }))(18 + 58 * Math.max(...down.map(near)));
        if (ev.t === "act" && ev.does === "jump" && one !== undefined && halfOf(is.place) === halfOf(one.place)) return stand(s, { up: hop(at, 18, 200) });
        if (ev.t === "tip") return ((n) => stand(s, { up: Math.max(0, n) * 5 * arc(part(t, at, at + 110)) }))(ev.to[0] + ev.to[1] - ev.from[0] - ev.from[1]);
        if (ev.t === "weigh") return stand(s, { up: Math.max(...ENDS.map((e) => near(e) * 13 * Math.max(0, ...Array.from({ length: pressed(e) }, (_, k) => arc(part(t, PRESS.first + PRESS.each * k, PRESS.first + PRESS.each * k + 150)))))) });
      }
      return stand(s);
    },
  };
}
