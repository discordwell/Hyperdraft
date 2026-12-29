// How the landing moves: for any time in a moment of the fight, how high the ends hang, how the two bend, and where everybody is. Nothing
// here draws; board.tsx reads it frame by frame into the page's own animations. A figure is a box that stands on its feet: it is carried,
// leaned, squashed and turned round, and never bent, so any picture can stand in it. When things happen is said by times.ts.

import { type Body, ENDS, type End, type Fight, MID, PLACES, type Shown, TOP, halfOf, holdsOn, inIt, inLift, isThing, kindOf, letGo, onFloor, other, sleeps, slope, towards, under as underOf } from "./beam.ts";
import { TRIPS } from "./foes.ts";
import { CAKE_MS, COMES, GO_EACH, HERS_LATER, JAMS, PRESS, ROLLS, ROUND_MS, STRUCK_MS, falls, isOnAt, passes, setsDown, when } from "./times.ts";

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
/** How far the cabin goes down until nothing of it is seen. */
export const deep = (l: Lay): number => CABIN.h + CABIN.sign + TOP * l.u;
/** After its last trip it hangs so far under the landing, in px, and so crooked, in degrees. */
const STUCK = { px: 92, lean: 5 } as const;
export const isStuck = (f: Pick<Fight, "lift">): boolean => f.lift !== null && !f.lift.here && f.lift.gone >= TRIPS.length;
/** The lift's cabin: how far it is down its shaft, 0 where it stands to 1 where it is out of sight, how far its doors are shut, how crooked it hangs, and how dark it is in it. */
export type Hangs = { readonly down: number; readonly shut: number; readonly lean: number; readonly dark: number };
/** Where it is while nothing moves it. */
export const cabinOf = (l: Lay, f: Pick<Fight, "lift">): Hangs => (isStuck(f) ? { down: STUCK.px / deep(l), shut: 1, lean: STUCK.lean, dark: 1 } : { down: f.lift?.here === false ? 1 : 0, shut: f.lift?.here === false ? 1 : 0, lean: 0, dark: 0 });
/** Where on it, from its left side, his sign is hung, he stands to hang it (his hand is not over the middle of him), and he stands after that. */
export const hisIn = (l: Lay): { readonly nail: number; readonly hangs: number; readonly leans: number } => ((w) => ({ nail: 0.36 * w, hangs: 0.36 * w + 19, leans: 0.82 * w }))(cabinIn(l).w);
/** How high the ends are drawn: one that lies on the floor, put down for good or for this turn, stands on its wheel, which is a little way in from it. */
export const lain = ({ h }: { readonly h: Two }): Two => (h[0] === 0 && h[1] > 0 ? [-WHEEL * h[1], h[1]] : h[1] === 0 && h[0] > 0 ? [h[0], -WHEEL * h[0]] : h);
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
/** So much of whoever sits in the piano is out of it: his legs. */
export const LEGS_UP = 82;
/** Where on the lid it is open over him: at the middle seat, and beside it where somebody has sat down there since. Several of them lie beside each other. */
export const openAt = (f: Pick<Fight, "who">, w: Pick<Body, "uid">): number => ((all, i) => (f.who.some((x) => x.place === MID) ? MID + [0.5, -0.5, 1.5, -1.5][i % 4]! : MID + (i - (all.length - 1) / 2) * 0.7))(inIt(f), Math.max(0, inIt(f).findIndex((x) => x.uid === w.uid)));
/** Where one's feet are; of whoever sits in the piano, where it is open. */
export function spotOf(l: Lay, f: Pick<Fight, "who" | "lift"> & { readonly h: Two }, w: Body): Spot {
  if (w.place >= 0) return onLid(l, f.h, w.place);
  if (w.inside !== undefined) return onLid(l, f.h, openAt(f, w));
  const row = f.who.filter((x) => onFloor(x) && x.side === w.side && x.hung !== true);
  const i = row.findIndex((x) => x.uid === w.uid);
  if (w.side === 1 && f.lift?.here === true) {
    const c = cabinIn(l), n = Math.max(1, row.length), each = Math.min(74, (c.w - 104) / Math.max(1, n - 1));
    return { x: c.x + c.w / 2 + (Math.max(0, i) - (n - 1) / 2) * each, y: l.floor, turn: 0 };
  }
  // Whoever carries stands right under the end, the next one behind him.
  if (w.helps === true) return { x: l.x[w.side] + (w.side === 0 ? 1 : -1) * (74 + i * 92), y: l.floor, turn: 0 };
  // However many they are, the last of them still stands on the landing.
  const step = Math.min(116, (l.x[0] - ASIDE - l.edge[0] - 1.6 * BODY) / Math.max(1, row.length - 1));
  return { x: w.side === 0 ? l.x[0] - ASIDE - i * step : l.x[1] + ASIDE + i * step, y: l.floor, turn: 0 };
}

/** How a box stands: its feet, its lean in degrees, how it is squashed, how high it is over what it stands on, whether it looks the other way (1 to -1), how much of it is still there. */
export type Pose = Spot & { /** Where he would stand for what he says to be over him, when it is not where his feet are. */ readonly said?: { readonly x: number; readonly y: number }; readonly sx: number; readonly sy: number; readonly up: number; readonly face: number; readonly there: number; /** What he wants is not said yet. */ readonly mute?: boolean };
export const stand = (s: Spot, more: Partial<Pose> = {}): Pose => ({ sx: 1, sy: 1, up: 0, face: 1, there: 1, ...s, ...more });
export type Moves = {
  /** How long all of it runs, what rings on after the moment too: the next moment cuts that short. */
  readonly ms: number;
  /** How far down the lid each has slipped by the end of the moment, in places, towards the lower end: he goes from there in the next one. */
  readonly slipped: ReadonlyMap<string, number>;
  h(t: number): Two;
  cabin(t: number): Hangs;
  /** How far the piano's end is from its place, his and hers, in px: as they come with it, and with the cage's last square lit, into the cage (she stops in it, and the piano goes on past her). And how far the cage's gates are shut and how dark it is. */
  rolls(t: number): { readonly by: Two; readonly shut: number; readonly dark: number };
  /** How far a mover's knees give, 0 to 1, and how far he leans back from the piano, in degrees. */
  knee(e: End, t: number): number;
  back(e: End, t: number): number;
  body(w: Body, t: number): Pose;
  /** When each one's number falls. */
  readonly falls: ReadonlyMap<string, number>;
};

/** How large a weight is that nobody holds as it strikes, and how far apart two of them do. */
export const SQUARE = 34;
const NEXT = SQUARE + 2;
/**
 * Where each of `n` weights that nobody holds strikes an end: on the piano's front, one beside the other from the end inwards. They stood on the lid, one on another, before her face
 * and before whoever sat on the last place, for up to a second (a player, 12-24). `taken`: from where to where somebody hangs before the front, or a number of his stands there.
 */
export function strikes(l: Lay, e: End, n: number, taken: readonly Two[] = []): readonly number[] {
  const s = e === 0 ? 1 : -1, half = SQUARE / 2, out: number[] = [];
  for (let x = l.x[e] + s * (24 + half); out.length < n; x += s * NEXT) {
    for (let on = taken.find(([a, b]) => x + half > a && x - half < b); on !== undefined; on = taken.find(([a, b]) => x + half > a && x - half < b)) x = s > 0 ? on[1] + half + 0.5 : on[0] - half - 0.5;
    out.push(x);
  }
  return out;
}
/** The way there from the row it stood in, `u` 0 to 1: along the floor first and then up under the piano, clear of the one who holds the end. Its middle. */
export const leaps = (from: Two, to: Two, u: number): Two => [mix(from[0], to[0], soft(Math.min(1, u / 0.55))), mix(from[1], to[1], part(1000 * u, 160, 1000) ** 1.7) - 14 * arc(Math.min(1, u / 0.4))];

const part = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / Math.max(1, to - from)));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const smooth = (u: number): number => u * u * (3 - 2 * u);
/** Softly off and softly there, and no faster between than a long way needs. */
const goes = (u: number): number => mix(u, smooth(u), 0.5);
const soft = (u: number): number => 1 - (1 - u) ** 2;
/** A blow that dies away: whole at `at`, then to and fro. */
const ring = (t: number, at: number, ms: number, waves = 2): number => (t < at || t >= at + ms ? 0 : ((u) => Math.cos(u * Math.PI * waves) * (1 - u) ** 2)((t - at) / ms));
/** A give and back: nothing at `at`, most soon after. */
const give = (t: number, at: number, ms: number, waves = 3): number => (t < at || t >= at + ms ? 0 : ((u) => Math.sin(u * Math.PI * waves) * (1 - u) ** 2)((t - at) / ms));
/** Out in an instant, and back in its own time. */
const jerk = (t: number, at: number, ms: number): number => (t < at || t >= at + ms ? 0 : t < at + 50 ? soft((t - at) / 50) : 1 - smooth((t - at - 50) / (ms - 50)));
/** Up and down again. */
const arc = (u: number): number => 4 * u * (1 - u);
const squash = (n: number): Pick<Pose, "sx" | "sy"> => ({ sy: 1 - n, sx: 1 + n * 0.55 });
/** From here to there on his own feet: how far, how he bobs and how he leans. */
const steps = (u: number, px: number): { readonly up: number; readonly rock: number } => ((n) => ({ up: Math.abs(Math.sin(u * Math.PI * n)) * 11, rock: Math.sin(u * Math.PI * n) * 4 }))(Math.max(2, Math.round(px / 62)));

/** Where somebody stands at the other end than the one he stands at now, before he gets on there. */
const roundTo = (l: Lay, x: number): number => (x < (l.x[0] + l.x[1]) / 2 ? l.x[1] + ASIDE - 60 : l.x[0] - ASIDE + 60);
/** Whoever is under an end with it on his head: no higher than the room there is, and no lower than on his knees. */
const TALLEST = 166;
export const stoops = (l: Lay, H: Two, w: Pick<Body, "side">): number => Math.max(0.62, Math.min(1, (l.floor - onLid(l, H, w.side === 0 ? 0.6 : PLACES - 1.6).y - THICK) / TALLEST));
/** So long he takes from how the last moment left him to how this one has him, and further than that he was not left by it. */
const MEETS = { ms: 130, px: 190 } as const;
/**
 * A moment is cut where the next begins, and he goes on from there: whoever was run into and went home of it was back on his place in one picture, and then walked (12-24).
 * `last`: how the moment before left him.
 */
export function meets(last: Pose | undefined, pose: (t: number) => Pose): (t: number) => Pose {
  const first = pose(0);
  if (last === undefined || last.there < 0.5 || first.there < 0.5 || Math.hypot(last.x - first.x, last.y - first.y) > MEETS.px) return pose;
  const off = { x: last.x - first.x, y: last.y - first.y, up: last.up - first.up, turn: ((last.turn - first.turn + 540) % 360) - 180, sx: last.sx - first.sx, sy: last.sy - first.sy };
  if (Object.values(off).every((n) => Math.abs(n) < 0.01)) return pose;
  return (t) => ((p, k) => (k <= 0 ? p : { ...p, x: p.x + k * off.x, y: p.y + k * off.y, up: p.up + k * off.up, turn: p.turn + k * off.turn, sx: p.sx + k * off.sx, sy: p.sy + k * off.sy }))(pose(t), 1 - smooth(part(t, 0, MEETS.ms)));
}

/** How one goes home, seen from when the moment begins: he turns, comes down off the lid, and walks off the landing on the side he is nearer to. */
export function goesHome(l: Lay, was: Fight, w: Body, i: number, last: boolean): { readonly ms: number; pose(t: number): Pose } {
  // Whoever hung from an end lets go of it, and goes from there: he stood in the row beside it in one picture.
  const s = w.hung === true ? { x: l.x[w.side] + (w.side === 0 ? IN : -IN), y: l.floor, turn: 0 } : spotOf(l, { ...was, h: lain(was) }, w), high = !onFloor(w);
  const out = high ? (s.x < (l.x[0] + l.x[1]) / 2 ? -1 : 1) : w.side === 0 ? -1 : 1;
  const start = i * GO_EACH, turned = start + (last ? 420 : 160), down = high ? turned + 320 : turned;
  const from = { x: high ? s.x + out * 80 : s.x, y: high ? l.floor + 14 : s.y };
  const to = out < 0 ? l.edge[0] : l.edge[1];
  const long = Math.abs(to - from.x);
  const ms = down + (last ? 1480 - (high ? 320 : 0) : Math.max(620, Math.min(1500, long / 0.62)));
  return {
    ms,
    pose(t) {
      // The last one looks at the piano a moment, shrugs, and goes.
      const shrug = last ? arc(part(t, start + 60, start + 260)) : 0;
      // He turns round on a small hop, from one picture to its mirror at once: narrower and narrower he was thin as paper half way (a marker, 12-24).
      const turning = part(t, turned - 130, turned), face = out < 0 && turning >= 0.5 ? -1 : 1, hop = out < 0 ? arc(turning) : 0;
      if (t < turned) return stand(s, { up: shrug * 12 + hop * 12, face, ...squash(0.16 * part(t, turned - 80, turned) * (high ? 1 : 0) - 0.07 * hop) });
      if (t < down) return ((u) => stand({ x: mix(s.x, from.x, u), y: mix(s.y, from.y, u * u), turn: s.turn * (1 - u) }, { up: arc(u) * 46, face }))(part(t, turned, down));
      const u = part(t, down, ms), k = steps(u, long);
      return stand({ x: mix(from.x, to, u), y: from.y, turn: k.rock + out * 3 }, { up: k.up, face, ...squash(high ? 0.3 * ring(t, down, 200) : 0), there: 1 - part(u, 0.86, 1) });
    },
  };
}

/** What a picture of somebody holds on with, from the middle of his feet: how far to the right, and how high. By a way he was painted (board.tsx `scenes`); null while he is not. */
export type Grip = (w: Body, way: "climbs" | "hangs" | "puts", side: End) => Two | null;
/** How far in from the end one hangs: beside whoever holds it up, and before the keys. */
const IN = 76;
/** How one hangs from the end at his side: his hands where they are painted, at the lid's edge, and where it is too low for all of him he hangs aslant, his heels on the floor. `swing`: how far he swings, -1 to 1. */
export function hangsAt(l: Lay, f: Pick<Fight, "who"> & { readonly h: Two }, b: Body, grip: Grip, swing = 0): Pose {
  const holds = grip(b, "hangs", b.side), away = b.side === 0 ? -1 : 1;
  if (holds === null) return ((e) => stand({ x: e.x + away * 14, y: e.y + BODY * 0.92, turn: away * 21 * swing }, { sy: 1.08, sx: 0.96 }))(onLid(l, f.h, b.side === 0 ? -0.62 : PLACES - 0.38));
  const long = holds[1];
  // Each beside the one who hung there before him.
  const nth = f.who.filter((x) => x.side === b.side && (x.hung === true || x.uid === b.uid)).findIndex((x) => x.uid === b.uid);
  const x = l.x[b.side] - away * (IN + 88 * Math.max(0, nth)), y = onLid(l, f.h, ((x - l.x[0]) / (l.x[1] - l.x[0])) * PLACES - 0.5).y - 3;
  const lean = Math.acos(Math.min(1, Math.max(0.4, (l.floor - y) / long))), turn = away * lean + (away * 9 * swing * Math.PI) / 180;
  // His hands are where they are painted, whichever way he leans.
  return stand({ x: x - holds[0] * Math.cos(turn) - long * Math.sin(turn), y: y - holds[0] * Math.sin(turn) + long * Math.cos(turn), turn: (turn * 180) / Math.PI }, { said: { x, y: y + long } });
}
/** The end somebody on the lid got on at. */
export const nearer = (w: Pick<Body, "place">): End => (w.place > MID ? 1 : 0);
/** Which way he turns for what he does when a turn ends, 1 to the right: on the lid to the end it is done at, from the landing to the piano. */
export const turnsTo = (b: Body): -1 | 1 => (((b.place >= 0 ? towards(b) : null) ?? other(b.side)) === 1 ? 1 : -1);
/** Whoever gets on is on his way after this much of the draw-back: he went from standing to three hundred px in a tenth of a second (12-24). */
export const GOES_UP = 0.35;
/** She lets go of her crate so long after she has it up. */
export const LETS = 70;
/** So far, in places, one is thrown in the instant in which somebody runs into him; and so fast (places in a second), and no further than that, one slips who can't hold on while others go first. */
const THROWN = 0.36, CREEPS = 0.5, SLIPS = 0.92;
/** Whether he goes on down the lid by himself, now that whoever was before him is gone: he can't hold on where it slopes so, and the next place is free. `struck`: whoever was run into lets go. */
export function slipping(f: Fight, w: Body, struck = false): boolean {
  const k = slope(f), dir = k > 0 ? -1 : 1, next = w.place + dir;
  if (k === 0 || w.place < 0 || isThing(w) || (struck ? sleeps(w) : !w.loose && (kindOf(w).way === "jump" || (!letGo(f, w) && holdsOn(f, w, Math.abs(k)))))) return false;
  return next < 0 || next >= PLACES ? !f.shut[dir < 0 ? 0 : 1] : f.who.every((x) => x.place !== next);
}
/** The crate that has just come down beside whoever this takes from (beam.ts `put`), if that is what it is. */
export function cameDown(was: Fight, m: Pick<Shown, "ev" | "nth">): Body | undefined {
  const { ev } = m;
  if (ev?.t !== "tell" || ev.music === true || (m.nth ?? 0) === 0) return undefined;
  const hurt = was.who.filter((x) => ev.lost[x.uid] !== undefined);
  return hurt.length === 0 ? undefined : was.who.find((c) => isThing(c) && c.place >= 0 && hurt.every((x) => x.place >= 0 && Math.abs(x.place - c.place) === 1));
}
/** `drawn`: how high the ends were drawn just before, which is higher or lower than `was` says where the player was trying an end. */
export function movesOf(l: Lay, was: Fight, drawn: Two, m: Shown, grip: Grip = () => null, slid: ReadonlyMap<string, number> = new Map()): Moves {
  const { fight: now, ev } = m;
  const crate = cameDown(was, m);
  // It hits as it lands, and it landed as this moment began.
  const w8 = crate === undefined ? when(ev) : { ...when(ev), wind: 0, at: 0, land: 0 };
  const { wind, at, land } = w8;
  /** What rings on after the moment. */
  const rings = ev?.t === "slide" && ev.hit !== undefined ? 200 : ev?.t === "stay" ? 130 : ev?.t === "cake" ? CAKE_MS - w8.ms : ev?.t === "arrives" ? 420 : 0;
  const count = new Map<string, number>();
  const old = (uid: string): Body | undefined => was.who.find((x) => x.uid === uid);
  /** What gives under a weight that comes on: an end, when, how far. It is still again as the moment ends: the knees of the two sprang straight in one picture (12-24). */
  const dips: { readonly e: End; readonly at: number; readonly by: number; readonly ms: number }[] = [];
  const dipAt = (place: number, when_: number, by: number, ms = 320): void => void ENDS.forEach((e) => dips.push({ e, at: when_, by: by * (e === 0 ? 1 - place / (PLACES - 1) : place / (PLACES - 1)), ms: Math.min(ms, w8.ms + (ev?.t === "arrives" ? rings : 0) - when_) }));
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
  /** Whom somebody runs into, and when: what rolls goes on through all of them, and hits each as it comes to him. */
  const struck = new Map<string, number>();
  if (ev?.t === "slide" && before !== undefined) for (const x of was.who) {
    if (x.uid === ev.hit) struck.set(x.uid, at);
    else if (isThing(before) && x.place >= 0 && ev.lost[x.uid] !== undefined) struck.set(x.uid, wind + (at - wind) * passes(Math.min(ev.far, Math.abs(x.place - before.place)), ev.far)), count.set(x.uid, struck.get(x.uid)!);
  }
  /** How far each has slipped, towards the lower end. */
  const slip = (b: Body, t: number): number => {
    const from = slid.get(b.uid) ?? 0;
    // Whoever can't hold on is slipping while another goes first, and does not stop between one and the next: nobody stands still on a steep lid and then goes (the old aunt did, a strict eye, 12-24).
    const creeps = (): number => Math.min(SLIPS, from + (CREEPS / 1000) * (from > 0 ? t : Math.max(0, t - wind) * smooth(part(t, wind, wind + 400))));
    if (ev?.t === "cake" && slipping(now, b)) return creeps();
    if (ev?.t !== "slide" || b.uid === actor || b.place < 0) return from * (1 - smooth(part(t, 0, 140)));
    const hit = struck.get(b.uid);
    if (hit !== undefined && slipping(now, b, true)) return Math.max(from, THROWN * soft(part(t, hit, hit + STRUCK_MS)));
    return slipping(now, b) ? creeps() : from;
  };
  if (ev?.t === "slide" && ev.off === undefined && one !== undefined) dipAt(one.place, at, 0.22 * force);
  if (ev?.t === "in") dipAt(MID, at, 0.5);
  if (ev?.t === "strike") dipAt(MID, at, 0.1, 200);
  if (ev?.t === "act" && one !== undefined) {
    const heavy = 0.16 + 0.07 * one.weight;
    if ((ev.does === "on" || ev.does === "out") && one.place >= 0) dipAt(one.place, at, heavy * 1.3);
    if (ev.does === "settle") dipAt(one.place, at, heavy * 1.5, 360);
    if (ev.does === "jump") dipAt(one.place, at, 0.75, 400);
    if (ev.does === "run" || ev.does === "walk") dipAt(one.place, at, 0.1, 200);
    if (ev.does === "hang") dips.push({ e: one.side, at, by: 0.5, ms: Math.min(300, w8.ms - at) });
  }
  if (ev?.t === "arrives") {
    // The two of them stop, and then have each of who gets on, at once and by what he weighs.
    dipAt((PLACES - 1) / 2, COMES.there - 90, 0.3, 300);
    ev.on.forEach((uid, i) => ((w) => w !== undefined && dipAt(w.place, isOnAt(i), 0.6 + 0.28 * w.weight, 400))(now.who.find((x) => x.uid === uid)));
  }
  for (const x of now.who) if (x.place >= 0 && old(x.uid) === undefined) dipAt(x.place, at, 0.34);
  /** He turns his back to it, and shoves. */
  const shoves = ev?.t === "stay" && now.just.back > was.just.back;
  const flex = ENDS.map((e) => ev?.t === "stay" && ((shoves && e === 0) || now.hold[e] > was.hold[e] || (now.shut[e] && !was.shut[e]) || now.stay.straps > was.stay.straps));

  const pressed = (e: End): number => (ev?.t === "weigh" ? Math.min(PRESS.most, ev.short[e]) : 0);
  /** Each takes the end down with it, the next one further, and whoever holds it gets it up again: that is what a rung costs. 0 to 1. */
  const sags = (e: End, t: number): number => Math.max(0, ...Array.from({ length: pressed(e) }, (_, k) => Math.min(1, 0.6 + 0.16 * k) * jerk(t, PRESS.first + PRESS.each * k, 440)));
  const weighs = (e: End, t: number): number => {
    const n = pressed(e), from = drawn[e], to = now.h[e];
    let h = from;
    for (let k = 0; k < n; k++) h = mix(h, mix(from, to, (k + 1) / n), soft(part(t, PRESS.first + PRESS.each * k, PRESS.first + PRESS.each * k + 80)));
    return n === 0 ? mix(from, to, part(t, 0, at)) : h - sags(e, t) * Math.min(2.1, 0.8 * to);
  };
  const down = ev?.t === "tip" && ev.sink === true ? ENDS.filter((e) => now.down === e) : [];

  const lies = lain(now), sets = setsDown(ev);
  /** They come from the left, where the stairs up to this floor are, with the weight already on its way: how far they still have to go, and each step of theirs until they stand. */
  const FAR = Math.min(380, 0.5 * (l.x[1] - l.x[0])), comes = (t: number): number => (ev?.t !== "arrives" ? 0 : -FAR * (1 - part(t, 0, COMES.there)) ** 1.5);
  const strides = (t: number, e: End): number => Math.sin(comes(t) / 17 + 2 * e) * Math.min(1, -comes(t) / 50);
  const h = (t: number): Two => {
    const each = (e: End): number => {
      const to = lies[e], from = drawn[e];
      const dip = dips.reduce((n, d) => n + (d.e === e ? d.by * give(t, d.at, d.ms) : 0), 0);
      if (ev?.t === "weigh") return weighs(e, t);
      if (sets !== null) return ((end) => mix(from, 0, falls(part(t, sets.from + 90 * e, end))) + 0.22 * give(t, end, 260, 2))(sets.to + HERS_LATER * e);
      if (down.includes(e)) return t < at ? mix(from, to, falls(part(t, wind, at))) + 0.03 * Math.sin(t / 9) * part(t, 0, wind) * (t < wind ? 1 : 0) : to + 0.2 * arc(part(t, at, at + 150)) * (t < at + 150 ? 1 : 0);
      if (ev?.t === "arrives") return to - dip + 0.09 * strides(t, e);
      if (ev?.t !== "tip") return mix(from, to, smooth(part(t, 0, 120))) - dip;
      if (Math.abs(to - from) < 0.05) return ev.from[e] === ev.to[e] ? to : to + 0.16 * Math.sign(ev.to[e] - ev.from[e]) * give(t, 0, w8.ms, 2);
      const up = to > from;
      const draws = (up ? -0.14 : 0.1) * arc(part(t, 0, wind * 1.6));
      return mix(from, to, up ? soft(part(t, wind, at)) : part(t, wind, at) ** 1.7) + draws + (up ? 0.16 : -0.16) * give(t, at, w8.ms - at, 2);
    };
    return [each(0), each(1)];
  };
  const rests = cabinOf(l, now), jams = isStuck(now);
  /** A lamp that goes out: a flicker, and it is dark. */
  const out = (t: number, from: number, to: number): number => (t < from ? 0 : t >= to ? 1 : [0.9, 0.1, 0.8, 0.25][Math.min(3, Math.floor(4 * part(t, from, to)))]!);
  const cabin = (t: number): Hangs => {
    const shut = smooth(part(t, wind - 260, wind));
    if (ev?.t === "lift" && ev.does === "goes" && jams) return {
      shut, down: t < JAMS.at ? rests.down * falls(part(t, at, JAMS.at)) : rests.down * (1 + 0.16 * give(t, JAMS.at, 320)),
      lean: rests.lean * (soft(part(t, JAMS.at, JAMS.at + 90)) + 0.7 * give(t, JAMS.at + 60, 900, 4)), dark: out(t, JAMS.at + 60, JAMS.dark),
    };
    if (ev?.t === "lift" && ev.does === "goes") return { ...rests, down: falls(part(t, at, land)), shut };
    return (ev?.t === "lift" && ev.does === "comes") || (ev?.t === "arrives" && ev.lift) ? { ...rests, down: 1 - soft(part(t, wind, at)), shut: 1 - smooth(part(t, at, land)) } : rests;
  };
  const rolls = (t: number): ReturnType<Moves["rolls"]> => {
    if (sets === null || now.cage === undefined) return { by: [comes(t), comes(t)], shut: 0, dark: 0 };
    const c = cabinIn(l), from = sets.to + ROLLS.from, to = sets.to + ROLLS.to, far = c.x + Math.min(108, 0.42 * c.w) - l.x[0];
    // Slow to start, for it is heavy, and it stops softly.
    const by = far * smooth(part(t, from, to));
    return { by: [by, Math.min(by, c.x + c.w - 92 - l.x[1])], shut: smooth(part(t, to + 40, sets.to + ROLLS.shuts)), dark: out(t, sets.to + ROLLS.shuts + 40, sets.to + ROLLS.dark) };
  };
  const knee = (e: End, t: number): number => {
    let k = 0;
    if (ev?.t === "tip" && !down.includes(e)) k = ev.to[e] > ev.from[e] ? 0.9 * smooth(part(t, 0, wind)) * (1 - soft(part(t, wind, at))) : ev.to[e] < ev.from[e] ? 0.45 * give(t, at, w8.ms - at, 2) : 0;
    if (down.includes(e)) k = smooth(part(t, 0, wind));
    // Nobody left who wants it put down: the two take a breath, she a little after him.
    if (sets !== null) k = now.cage === undefined ? 0.5 * arc(part(t, sets.to + HERS_LATER * e, sets.to + HERS_LATER * e + 420)) : 0.5 * Math.abs(Math.sin(rolls(t).by[e] / 34));
    if (down.length > 0 && !down.includes(e)) k = Math.max(0, 0.8 * ring(t, at, 420));
    for (let i = 0; i < pressed(e); i++) k = Math.max(k, 0.95 * (1 - 0.6 * part(t, PRESS.first + PRESS.each * i + 60, w8.ms)) * part(t, PRESS.first + PRESS.each * i - 10, PRESS.first + PRESS.each * i + 50) * (1 - part(t, w8.ms - 200, w8.ms)));
    if (ev?.t === "arrives") k = 0.3 * Math.abs(strides(t, e));
    for (const d of dips) if (d.e === e) k = Math.max(k, Math.min(0.8, d.by * 1.6) * Math.max(0, give(t, d.at, d.ms, 1)) * 2);
    return flex[e] === true ? Math.max(k, 0.8 * arc(part(t, 0, 260))) : k;
  };
  // Whoever let it touch the floor sits down behind it.
  const back = (e: End, t: number): number => (ev?.t === "arrives" ? (e === 0 ? -9 : 9) * Math.min(1, -comes(t) / 120) : down.includes(e) ? 16 * soft(part(t, at, at + 180)) + 5 * ring(t, at, 300) : ev?.t === "tip" && ev.to[e] > ev.from[e] ? 7 * arc(part(t, 0, at)) : ev?.t === "weigh" ? 11 * sags(e, t) : flex[e] === true ? (shoves ? -15 : 6) * arc(part(t, 0, 300)) : sets !== null ? 9 * arc(part(t, sets.to + HERS_LATER * e, sets.to + HERS_LATER * e + 420)) : pushes === e ? 11 * arc(part(t, 0, wind)) - 15 * arc(part(t, wind, wind + 240)) : 0);

  const slides = (b: Body, t: number, H: Two): Pose => {
    if (ev?.t !== "slide" || before === undefined) return stand(onLid(l, H, b.place));
    const { dir, far, off } = ev;
    const slips = pushes !== null ? THROWN * soft(part(t, 0, wind)) : Math.min(slid.get(b.uid) ?? 0, 0.8), from = before.place + dir * slips, lip = dir < 0 ? -0.62 : PLACES - 0.38;
    const to = off === undefined ? b.place : lip;
    // Shoved, thrown or slipping already, he does not draw back first.
    if (t < wind) return pushes !== null || slips > 0.05 ? stand(((s) => ({ ...s, turn: s.turn - dir * 10 }))(onLid(l, H, from))) : ((u) => ((s) => stand({ ...s, turn: s.turn - dir * (9 * Math.sin(u * Math.PI * 2) + 10 * u * u) }, squash(0.09 * Math.sin(u * Math.PI))))(onLid(l, H, from - dir * 0.07 * Math.sin(u * Math.PI))))(part(t, 0, wind));
    // His feet go first and the rest of him comes after.
    const lag = -dir * (10 + 14 * force);
    if (t < at) return ((u) => ((s) => stand({ ...s, turn: s.turn + mix(-dir * 10, lag, soft(Math.min(1, u * 2))) }, { sx: 1 + 0.16 * force * u, sy: 1 - 0.1 * force * u }))(onLid(l, H, mix(from, to, slips > 0.05 ? mix(u, falls(u), 0.7) : falls(u)))))(part(t, wind, at));
    if (off === undefined) {
      const s = onLid(l, H, to), jolt = ring(t, at, 230);
      return stand({ ...s, x: s.x - dir * 16 * force * Math.max(0, give(t, at, 230, 1)) * 2, turn: s.turn + dir * 24 * force * jolt }, { sx: 1 - 0.34 * force * jolt, sy: 1 + 0.2 * force * jolt });
    }
    const edge = onLid(l, H, lip);
    const home = now.who.some((x) => x.uid === b.uid) ? spotOf(l, now, b) : { x: edge.x + dir * (110 + 14 * far), y: l.floor, turn: 0 };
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

  /** From the floor at `s0` onto his seat at `s1`: on his way from `wind` on, and there at `at`. */
  const getsUp = (b: Body, s0: Spot, s1: Spot, t: number, wind: number, at: number, side: End, lands: Partial<Pose>): Pose => {
    const off = wind * GOES_UP, crouch = squash(0.2 * arc(part(t, 0, 2 * off)));
    if (t < off) return stand(s0, crouch);
    const holds = grip(b, "climbs", side);
    if (holds !== null && t < at) {
      // To the edge of the lid, where his arms are on it, and up.
      const mid = mix(wind, at, 0.5), hung = { x: s1.x - holds[0], y: Math.min(l.floor, s1.y + holds[1]) };
      if (t < mid) return ((u) => stand({ x: mix(s0.x, hung.x, u), y: mix(s0.y, hung.y, u), turn: 0 }, { up: arc(u) * 22, ...crouch }))(goes(part(t, off, mid)));
      // Until one foot is on it; then he sits.
      return ((u) => stand({ x: mix(hung.x, s1.x, 0.5 * u), y: mix(hung.y, s1.y + 0.45 * holds[1], smooth(u)), turn: s1.turn * u }, { sx: 1 - 0.05 * arc(u), sy: 1 + 0.06 * arc(u) }))(part(t, mid, at));
    }
    if (t < at) return ((u) => stand({ x: mix(s0.x, s1.x, u), y: mix(s0.y, s1.y, u), turn: s1.turn * u }, { up: arc(u) * 74, sx: 0.93, sy: 1.1 }))(goes(part(t, off, at)));
    return stand(s1, lands);
  };
  /** Under the end with whoever stays there and carries, and out again; and what the piano does to them as long as they are there. */
  const helps = (b: Body, t: number, H: Two): Pose => {
    const is = now.who.find((x) => x.uid === b.uid) ?? b, there = spotOf(l, { ...now, h: H }, is), beneath = (s: Spot): number => (s.x > l.x[0] && s.x < l.x[1] ? stoops(l, H, is) : 1), low = beneath(there);
    if (ev?.t === "helps") {
      const s0 = spotOf(l, { ...was, h: H }, old(b.uid) ?? is), u = smooth(part(t, wind, at)), k = steps(u, Math.abs(there.x - s0.x)), comes = is.helps === true, sy = mix(beneath(s0), low, u);
      return stand({ ...there, x: mix(s0.x, there.x, u), turn: k.rock }, { up: k.up * (comes ? 1 - u : u), sx: 1 + (1 - sy) * 0.3, sy: sy * (1 - (comes ? 0.14 * Math.max(0, ring(t, at, 420)) : 0)) });
    }
    // What nobody carries comes down on them too, and a word of thanks makes them jump.
    const hit = ev !== null && "lost" in ev && ev.lost[b.uid] !== undefined ? 11 * give(t, at, 320, 4) : 0;
    return stand({ ...there, turn: hit }, { sx: 1 + (1 - low) * 0.3, sy: low });
  };
  const acts = (b: Body, t: number, H: Two): Pose => {
    const does = ev?.t === "act" ? ev.does : null, far = ev?.t === "act" ? ev.far : 0;
    const F = { ...now, h: H };
    const s0: Spot = before === undefined ? spotOf(l, F, b) : before.hung === true ? hangsAt(l, { ...was, h: H }, before, grip) : spotOf(l, { ...was, h: H }, before);
    const s1 = spotOf(l, F, b);
    const lands = (n: number, ms = 240): Partial<Pose> => squash(n * ring(t, at, ms));
    const to = before === undefined ? 1 : turnsTo(before);
    // He walks round to the other end first, and gets on there as anybody does.
    if (does === "on" && far > 0 && t < ROUND_MS) return ((u) => ((k) => stand({ x: mix(s0.x, roundTo(l, s0.x), u), y: l.floor, turn: k.rock }, { up: k.up }))(steps(u, 5 * 62)))(goes(t / ROUND_MS));
    if (does === "on" && far > 0) return getsUp(b, { ...s0, x: roundTo(l, s0.x), y: l.floor }, s1, t - ROUND_MS, wind - ROUND_MS, at - ROUND_MS, b.side === 0 ? 1 : 0, lands(0.32));
    switch (does) {
      case "on": return getsUp(b, s0, s1, t, wind, at, b.side, lands(0.32));
      case "out": {
        // Up through the opening, head first again, over it, and onto his seat.
        if (t < wind) return stand(s0, { there: 0, sy: 0.5 });
        return t < at ? ((u) => stand({ x: mix(s0.x, s1.x, smooth(u)), y: mix(s0.y, s1.y, u), turn: s1.turn }, { up: arc(u) * 76, sy: 0.5 + 0.55 * soft(Math.min(1, 2.4 * u)), sx: 1.08 - 0.12 * Math.min(1, 2.4 * u) }))(part(t, wind, at)) : stand(s1, lands(0.36));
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
        const hung = hangsAt(l, F, b, grip, t < at ? 0 : give(t, at, w8.ms - at, 3));
        // He hangs there already, and gives it another pull.
        if (before?.hung === true) return hung;
        if (t < wind) return stand(s0, squash(0.26 * smooth(part(t, 0, wind))));
        return t < at ? ((u) => stand({ x: mix(s0.x, hung.x, u), y: mix(s0.y, hung.y, u), turn: hung.turn * u * u }, { up: arc(u) * (grip(b, "hangs", b.side) === null ? 40 : 64) }))(part(t, wind, at)) : hung;
      }
      case "put": {
        const u = smooth(part(t, at + 40, w8.ms)), k = steps(u, 58);
        // One who was painted at it goes up to the end with it first.
        const near = grip(b, "puts", to > 0 ? 0 : 1) === null ? s0.x : s0.x + to * 58 * smooth(part(t, 0, wind));
        return stand({ x: mix(near, s1.x, u), y: mix(s0.y, s1.y, u), turn: grip(b, "puts", to > 0 ? 0 : 1) !== null && t < at ? to * 5 * arc(part(t, wind, at)) : t < at ? to * (-8 * arc(part(t, 0, wind)) + 14 * arc(part(t, wind, at))) : k.rock }, { up: k.up });
      }
      default: return stand(s1);
    }
  };

  /** As they come: who is on it already comes with it; whoever gets on comes along the landing from the end he is nearer to, and is up as it stands. */
  const arrives = (on: readonly string[], b: Body, t: number, H: Two): Pose => {
    const s = spotOf(l, { ...now, h: H }, b), i = on.indexOf(b.uid), e: End = b.place >= 0 ? nearer(b) : b.side, edge = l.edge[e];
    if (inLift(now).some((x) => x.uid === b.uid)) return stand(s, { there: part(t, at, at + 30) });
    if (onFloor(b) && !isThing(b)) return ((u, k) => stand({ ...s, x: mix(edge, s.x, u), turn: k.rock }, { up: k.up, there: part(t, 0, 80), mute: u < 1 }))(...((u) => [u, steps(u, Math.abs(edge - s.x))] as const)(part(t, 180, COMES.floor)));
    const seat = { ...s, x: s.x + (b.place >= 0 || b.inside !== undefined ? comes(t) : 0) };
    if (i < 0) return stand(seat);
    const lands = isOnAt(i), goes = lands - COMES.hop, from: Spot = { x: l.x[e] + (e === 0 ? -1 : 1) * (ASIDE - 70), y: l.floor, turn: 0 }, mute = t < lands;
    if (t < goes) return ((u, k) => stand({ ...from, x: mix(edge, from.x, u), turn: k.rock }, { up: k.up, there: part(t, 0, 80), mute }))(...((u) => [u, steps(u, Math.abs(edge - from.x))] as const)(part(t, Math.max(0, goes - 460), goes)));
    // The boy comes down on it and bounces; the others sit as heavy as they are.
    const springs = kindOf(b).way === "jump", heavy = 0.2 + 0.07 * b.weight;
    return { ...getsUp(b, from, seat, t - goes, 70, COMES.hop, e, { ...squash(heavy * ring(t, lands, 300)), up: springs ? 46 * arc(part(t, lands + 50, lands + 260)) : 0 }), mute };
  };

  return {
    ms: w8.ms + rings, h, cabin, rolls, knee, back, falls: count, slipped: new Map(now.who.flatMap((x) => ((n) => (n > 0.001 ? [[x.uid, n] as const] : []))(slip(x, w8.ms)))),
    body(b, t) {
      const H = h(t);
      if (ev?.t === "arrives") return arrives(ev.on, b, t, H);
      if (now.who.some((x) => x.uid === b.uid && x.helps === true) || (ev?.t === "helps" && ev.uids.includes(b.uid))) return helps(b, t, H);
      const was_ = old(b.uid), is = now.who.find((x) => x.uid === b.uid);
      if (b.uid === actor) return ev?.t === "slide" ? slides(is ?? b, t, H) : acts(is ?? b, t, H);
      // Whoever goes down with the lift is seen in it until its doors are shut.
      if (is === undefined) return stand(spotOf(l, { ...was, h: H }, b), { there: ev?.t === "lift" && t < wind ? 1 : 0 });
      const slope_ = is.place < 0 ? 0 : slip(is, t), down_ = slope(now) > 0 ? -1 : 1;
      const s0_ = spotOf(l, { ...now, h: H }, is), s = slope_ === 0 ? s0_ : ((x) => ({ ...x, turn: x.turn - down_ * 16 * Math.min(1, slope_ / THROWN) }))(onLid(l, H, is.place + down_ * slope_));
      // It has just landed, and gives.
      if (is === crate || is.uid === crate?.uid) return stand(s, squash(0.3 * ring(t, 0, 130)));
      if (was_ === undefined) {
        if (ev?.t === "lift") return stand(s, { there: part(t, ev.does === "comes" ? at : wind, ev.does === "comes" ? at + 30 : at), ...(ev.does === "comes" ? {} : squash(0.12 * ring(t, at, 220))) });
        // Somebody new: thrown on by her, or put on by a hand of ours.
        if (ev?.t === "act" && one !== undefined && before !== undefined) {
          const out = spotOf(l, { ...was, h: H }, before);
          const holds = ev.does === "put" ? grip(one, "puts", turnsTo(before) > 0 ? 0 : 1) : null;
          // Off her hands, as she was painted holding it over her head.
          if (holds !== null) return ((u) => stand({ x: mix(out.x + 58 * turnsTo(before) + holds[0], s.x, u), y: mix(out.y - holds[1], s.y, u * u), turn: s.turn * u }, { up: arc(u) * 34, there: t < wind + LETS ? 0 : 1, ...(t < at ? { sx: 0.6 + 0.4 * u, sy: 0.6 + 0.4 * u } : squash(0.3 * ring(t, at, 220))) }))(part(t, wind + LETS, at));
          if (ev.does === "put") return ((u) => stand({ x: mix(out.x, s.x, u), y: mix(out.y - 40, s.y, u), turn: s.turn * u + 180 * (1 - u) * (one.side === 0 ? 1 : -1) }, { up: arc(u) * 90, there: t < wind ? 0 : 1, ...(t < at ? {} : squash(0.3 * ring(t, at, 220))) }))(part(t, wind, at));
        }
        return s.turn === 0 && is.place < 0 ? stand(s, { there: part(t, 0, 160) }) : stand(s, { up: 170 * (1 - part(t, 0, at) ** 2), there: part(t, 0, 60), ...squash(0.32 * ring(t, at, 130)) });
      }
      // His legs out of the opening: another who falls in beside him, or sits down over him, moves him along; and a hammer on what is behind them has them fly.
      if (is.inside !== undefined) {
        const s0 = spotOf(l, { ...was, h: H }, was_), u = smooth(part(t, 0, 220)), on = { x: mix(s0.x, s.x, u), y: mix(s0.y, s.y, u), turn: s.turn };
        if (ev?.t === "strike" && ev.uid === b.uid) return stand({ ...on, x: on.x - 13 * jerk(t, at, 280), turn: on.turn - 20 * jerk(t, at, 260) + 9 * give(t, at + 90, 380, 4) }, { up: 15 * arc(part(t, at, at + 190)) });
        return stand(on, ev?.t === "in" && ev.uid !== b.uid ? { up: 8 * arc(part(t, at, at + 160)) } : {});
      }
      // Each rung that bursts jerks whoever hangs there.
      if (is.hung === true) return hangsAt(l, { ...now, h: H }, is, grip, (count.has(b.uid) ? 1.3 * give(t, count.get(b.uid)!, 420, 4) : 0) + Array.from({ length: pressed(is.side) }, (_, i) => give(t, PRESS.first + PRESS.each * i, 260, 2)).reduce((n, x) => n + x, 0));
      if (is.place < 0 && was_.place < 0) {
        const s0 = spotOf(l, { ...was, h: H }, was_);
        // Where one gets on, the next in the row moves up behind him, and is there as the moment ends: he was cut short of it (12-24).
        const from = ev?.t === "act" ? wind : land, u = smooth(part(t, from, Math.min(from + 240, w8.ms))), k = steps(u, Math.abs(s.x - s0.x));
        const stood = { ...s, x: mix(s0.x, s.x, u) };
        if (ev?.t === "slide" && under?.uid === b.uid) return stand({ ...stood, turn: ev.dir * 9 * ring(t, land, 260) }, squash(0.46 * (0.5 + 0.5 * force) * ring(t, land, 280)));
        if (Math.abs(s.x - s0.x) > 6) return stand({ ...stood, turn: k.rock }, { up: k.up });
      }
      if (ev === null) return stand(s);
      // A key that has them all sit elsewhere (to the middle, back from an end, to the other one): each hops there. They were there in one picture (12-24).
      if (ev.t === "stay" && was_.place !== is.place) return ((s0, u) => stand({ x: mix(s0.x, s.x, u), y: mix(s0.y, s.y, u), turn: mix(s0.turn, s.turn, u) }, { up: arc(u) * (26 + 0.06 * Math.abs(s.x - s0.x)) }))(spotOf(l, { ...was, h: H }, was_), goes(part(t, 0, at)));
      // The boy: he is in the air while it tips under him.
      if (ev.t === "tip" && ev.hops?.includes(b.uid) === true) return stand(s, { up: 78 * arc(part(t, 20, at + 30)), sx: 0.95, sy: 1.06, ...(t > at + 30 ? squash(0.3 * ring(t, at + 30, 200)) : {}) });
      const hit = struck.get(b.uid);
      if (ev.t === "slide" && hit !== undefined && t >= hit) return ((f_, rung) => stand(slipping(now, is, true) ? s : { ...s, x: s.x + ev.dir * 34 * f_ * jerk(t, hit, 240), turn: s.turn + ev.dir * 24 * f_ * rung }, { sx: 1 - 0.36 * f_ * rung, sy: 1 + 0.2 * f_ * rung }))(Math.max(0.55, force), ring(t, hit, 230));
      // Whoever ran into him comes to a stand behind him as he goes.
      if (ev.t === "slide" && ev.chain > 0 && before !== undefined && was_.place >= 0 && was_.place === before.place - ev.dir) return ((rung) => stand({ ...s, turn: s.turn + ev.dir * 20 * rung }, { sx: 1 - 0.2 * rung, sy: 1 + 0.12 * rung }))(ring(t + STRUCK_MS, 0, 230));
      // A crate comes down beside him: away from it, in the instant in which it lands.
      if (crate !== undefined && ev.t === "tell" && ev.lost[b.uid] !== undefined) return ((away) => stand({ ...s, x: s.x + away * 38 * jerk(t, 0, 330), turn: s.turn + away * 22 * jerk(t, 0, 280) }, { up: 13 * arc(part(t, 0, 170)), sx: 1 - 0.12 * ring(t, 0, 260), sy: 1 + 0.08 * ring(t, 0, 260) }))(is.place > crate.place ? 1 : -1);
      if (ev.t === "tell" && ev.lost[b.uid] !== undefined) return ev.music === true ? stand({ ...s, turn: s.turn + 7 * give(t, at, 420, 4) }, { up: 30 * arc(part(t, at - 40, at + 130)) + 14 * arc(part(t, at + 130, at + 260)) }) : stand({ ...s, turn: s.turn + 11 * give(t, at, 320, 4) }, squash(0.17 * ring(t, at, 260)));
      // What stands on it is thrown up by whatever shakes it, the nearer the higher.
      if (is.place >= 0) {
        const near = (e: End): number => (e === 0 ? 1 - is.place / (PLACES - 1) : is.place / (PLACES - 1));
        const hop = (from: number, px: number, ms: number): number => px * arc(part(t, from, from + ms));
        if (down.length > 0) return ((px) => stand(s, { up: hop(at, px, 260) + hop(at + 260, px * 0.25, 150), ...squash(0.3 * ring(t, at + 260, 200)) }))(18 + 58 * Math.max(...down.map(near)));
        if ((ev.t === "strike" || ev.t === "in") && Math.abs(is.place - MID) < 3) return stand(s, { up: hop(at, (ev.t === "in" ? 26 : 9) / Math.max(1, Math.abs(is.place - MID)), 180) });
        if (ev.t === "act" && ev.does === "jump" && one !== undefined && halfOf(is.place) === halfOf(one.place)) return stand(s, { up: hop(at, 18, 200) });
        if (ev.t === "tip") return ((n) => stand(s, { up: Math.max(0, n) * 5 * arc(part(t, at, at + 110)) }))(ev.to[0] + ev.to[1] - ev.from[0] - ev.from[1]);
        if (ev.t === "weigh") return stand(s, { up: Math.max(...ENDS.map((e) => near(e) * 24 * Math.max(0, ...Array.from({ length: pressed(e) }, (_, k) => arc(part(t, PRESS.first + PRESS.each * k + 20, PRESS.first + PRESS.each * k + 210)))))) });
      }
      return stand(s);
    },
  };
}
