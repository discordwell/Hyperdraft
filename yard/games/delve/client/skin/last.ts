// What a foe does as it falls (2026-12-22, the coordinator: "they happen as the foe falls, so the fall and the act must be
// one movement, and the player must see whose blow it was"). A Crawler struck from under it jerks up its thread, lets go
// and comes down on Wren; a Lake Eel goes down head first and runs back along the blocks to her; a Stair Watch throws his
// spear as he goes over on his back; a Hall Miner goes over backward onto the King, and slides down him. Each is at 0 as its fall begins, at 0.5 on the frame its blow lands, and at 1 gone.

import { HURLS, LETS_GO, RUNS_BACK, TOPPLES } from "../foe-looks.ts";
import { INK as I } from "../skin.tsx";
import { STILL, type Blow } from "./foes.ts";
import { poseAt, type Motion } from "./motions.ts";
import { chance, chip, put, thing, type View } from "./pieces.ts";

export type Last = {
  readonly move: string;
  readonly art: string;
  readonly height: number;
  /** Where it stood as it was felled: across the stage, and its foot down it. */
  readonly x: number;
  readonly y: number;
  readonly t0: number;
  readonly lands: number;
  /** The blocks it runs over, across the stage: from the card that felled it to the last before Wren. */
  readonly run: readonly number[];
  /** Where the foe stands whom it comes down on; absent, it is Wren. */
  readonly onto?: Her & { readonly who: string };
};
/** Where Wren is now, her foot, and how tall she stands. */
export type Her = { readonly x: number; readonly y: number; readonly tall: number };
/** How it is drawn: where, in what pose, how much of it is in the ground, and how faint. */
export type Falling = { readonly art: string; readonly x: number; readonly y: number; readonly body: Blow; readonly under: number; readonly alpha: number; /** With nothing in its hands. */ readonly empty: boolean };

/** From its blow to its end. */
const AFTER = 640;

const out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;
const FALLS: Readonly<Record<string, Motion<Blow>>> = {
  [LETS_GO]: { keys: [[0,{...STILL,tilt:8,reach:2,stride:12}],[.1,{tilt:28,stride:-28},out],[.2,{tilt:-16,stride:30}],[.3,{tilt:10,stride:-30}],[.38,{tilt:-10,stride:30}],[.5,{tilt:-20,stride:38,nod:-20,low:2},fall],[.6,{spin:-40,tilt:-6,stride:20}],[.72,{spin:-172,tilt:0,stride:-24,nod:10},fall],[.8,{spin:-184,stride:20}],[.88,{spin:-180,stride:-8}],[1,{spin:-180,stride:0}]] },
  [RUNS_BACK]: { keys: [[0,{...STILL,bend:14,nod:-8,jaw:3}],[.12,{bend:54,nod:-30,jaw:6},out],[.22,{bend:-70,nod:34,jaw:4},fall],[.32,{bend:-104,nod:56,jaw:2}],[1,{bend:-104}]] },
  [TOPPLES]: { keys: [[0,{...STILL,tilt:14,arm:40,stride:-10}],[.1,{spin:26,tilt:10,arm:130,stride:30,nod:-14},out],[.22,{spin:74,tilt:4,arm:160,stride:40,nod:-20}],[.4,{spin:88,arm:170,stride:-24,nod:-10}],[.5,{spin:98,tilt:-10,arm:150,stride:20,nod:22}],[.56,{spin:78,tilt:-16,arm:90,stride:46,nod:26},out],[.63,{spin:70,tilt:-8,arm:60,stride:20,nod:10}],[.72,{spin:86,up:-6,tilt:0,arm:96,stride:10},fall],[.78,{spin:80,up:-5}],[1,{spin:86,up:-7,arm:84,stride:0}]] },
  [HURLS]: { keys: [[0,{...STILL,tilt:8,reach:2,stride:-8}],[.2,{tilt:26,arm:140,wrist:-222,stride:-16,nod:8},out],[.3,{tilt:-8,arm:58,wrist:-140,stride:10,nod:0},fall],[.4,{tilt:4,spin:22,arm:36,stride:18}],[.5,{spin:62,up:-3,arm:60,nod:12,stride:12},fall],[.56,{spin:86,up:-7,arm:84}],[.62,{spin:80,up:-6,arm:70}],[.68,{spin:86,up:-7,arm:84,stride:0}],[1,{spin:86,up:-7,arm:84,stride:0}]] },
};

/** The spear is out of his hand from here. */
const THROWN = .3;
/** The Eel is all in the water by here, and comes up running from where it went down. */
const DIVES = [.15,.32] as const, RUNS = .23;

export const overAt = (l: Last): number => l.lands+AFTER;
const atOf = (l: Last, now: number): number => now < l.lands ? .5*Math.max(0, (now-l.t0)/(l.lands-l.t0)) : Math.min(1, .5+.5*(now-l.lands)/AFTER);
const part = (at: number, a: number, b: number) => Math.min(1, Math.max(0, (at-a)/(b-a)));

export function fallingAt(l: Last, her: Her, now: number): Falling {
  const at = atOf(l, now), body = poseAt(FALLS[l.move]!, at, 0, STILL), alpha = 1-part(at, .82, 1);
  const drawn = { art: l.art, x: l.x, y: l.y, body, under: 0, alpha, empty: false };
  switch (l.move) {
    case LETS_GO: {
      // Up its thread and over her, then the thread is left behind; off her back it rolls to the side it came from.
      const over = part(at, .02, .36), down = part(at, .36, .5)**2, off = part(at, .5, .74);
      const on = her.x-Math.sign(l.x-her.x || 1)*l.height*.22, x = at < .5 ? l.x+(on-l.x)*(over*over*(3-2*over)*.8+.2*down) : on+Math.sign(l.x-her.x || 1)*her.tall*.62*out(off);
      const up = at < .5 ? .98*out(part(at, 0, .3))*(1-down)+.6*down : .6*(1-off**2)+.12*Math.sin(Math.PI*part(at, .74, .86));
      return { ...drawn, art: at < .36 ? l.art : l.art.split("+")[0]!, x, y: her.y-her.tall*up+(l.y-her.y)*part(at, .5, .74) };
    }
    case TOPPLES: {
      // Off his feet, over the heads of any who stand between, and against the other's breast; then down the front of him to the floor.
      const side = Math.sign(her.x-l.x || 1), goes = part(at, .08, .5), slides = part(at, .56, .72)**2, breast = her.tall*.42;
      const to = her.x-side*her.tall*.2, over = l.height*(.12+.3*Math.min(1, Math.max(0, Math.abs(to-l.x)/(l.height*.62)-.6)));
      return { ...drawn, x: l.x+(to-l.x)*goes, y: l.y+(her.y-breast-l.y)*goes**1.6-over*Math.sin(Math.PI*goes)+(l.y-her.y+breast)*slides };
    }
    case RUNS_BACK: return { ...drawn, y: l.y, under: part(at, ...DIVES)**1.3 };
    default: return { ...drawn, x: l.x+l.height*.16*part(at, .3, .56), empty: at >= THROWN };
  }
}

/** What it has let go, over everything that stands there: the spear on its way, the Eel in the water with its shock round it. */
export function lastPieces(v: View, l: Last, her: Her) {
  const at = atOf(l, v.t);
  if (l.move === HURLS) spear(v, l, her, at);
  if (l.move === RUNS_BACK) running(v, l, her, at);
  if (l.move === TOPPLES && at > .5 && at < .82) {
    // What flies off the two of them as they meet.
    const u = part(at, .5, .82), side = Math.sign(her.x-l.x || 1);
    for (let i = 0; i < 26; i++) chip(v, [I.crown, I.cloud, I.stone][i%3]!, [her.x-side*her.tall*.14+(chance(i, 1)-.5)*her.tall*1.3*out(u), her.y-her.tall*(.5+.5*chance(i, 2)*4*u*(1-u)-.5*u*u)], 1+Math.round(chance(i, 3)*2), 1-part(u, .7, 1));
  }
}

function spear(v: View, l: Last, her: Her, at: number) {
  if (at < THROWN || at > .8) return;
  const u = part(at, THROWN, .5), side = Math.sign(l.x-her.x || 1), from = [l.x-side*l.height*.2, l.y-l.height*.74] as const, cell = v.k*v.unit, to = [her.x+side*25*cell, her.y-her.tall*.52] as const;
  const item = { kind: "spear", size: 1.3 } as const, stuck = part(at, .5, .56), drops = part(at, .56, .72);
  const x = from[0]+(to[0]-from[0])*u+side*her.tall*.12*drops, y = from[1]+(to[1]-from[1])*u-her.tall*.3*u*(1-u)+her.tall*.5*drops**2;
  for (let i = 1; at < .5 && i < 7; i++) chip(v, i < 3 ? I.rime : I.cloud, [x+side*(16*cell+i*3*cell), y-v.unit], 2, .6-i*.08);
  put(v, thing(item, -side*(90+(stuck > 0 ? 12*Math.sin(stuck*9)*(1-stuck) : 0)+drops*55), v.k), [x, y], 1-part(at, .7, .8));
}

/**
 * Its run in stretches: from where it went down to the block of the card that felled it, along the blocks, and up at Wren.
 * Where she still stands beside it (2026-12-23: from a fight's last blow she stays until no number hangs), it turns under
 * the first of the blocks and comes up at her, and its shock alone runs on over the others.
 */
function wayOf(v: Pick<View, "k" | "unit" | "floor">, l: Last, her: Her) {
  const cell = v.k*v.unit, foot = v.floor+3*cell, end = l.run.at(-1), beside = end !== undefined && Math.abs(her.x-l.x) < Math.abs(her.x-end);
  const points: readonly (readonly [number, number])[] = [[l.x, foot], ...(beside ? [[l.run[0]!, foot], [her.x, foot]] as const : l.run.map((x) => [x, foot] as const)), [her.x, her.y-her.tall*.36]];
  const far: number[] = [0];
  for (let i = 1; i < points.length; i++) far.push(far[i-1]!+Math.max(1, Math.hypot(points[i]![0]-points[i-1]![0], points[i]![1]-points[i-1]![1])));
  const all = far.at(-1)!;
  // How far along it is as each block is struck.
  return { cell, foot, points, far, all, beside, met: l.run.map((_, i) => beside ? all*(i+1)/(l.run.length+1) : far[i+1]!) };
}

/** The Eel in the water, its head at (x, y): where, in what pose and how deep; null while it is not. */
export function swimmingAt(v: Pick<View, "k" | "unit" | "floor">, l: Last, her: Her, now: number): Omit<Falling, "alpha" | "empty"> | null {
  const at = atOf(l, now);
  if (l.move !== RUNS_BACK || at < RUNS || at >= .5) return null;
  const { cell, points, far, all } = wayOf(v, l, her), gone = all*part(at, RUNS, .5), i = Math.max(1, far.findIndex((f) => f >= Math.min(gone, all)));
  const a = points[i-1]!, b = points[i]!, u = part(gone, far[i-1]!, far[i]!), leaps = i === points.length-1 ? u : 0;
  return {
    art: `${l.art.split("+")[0]!}+swims`,
    x: a[0]+(b[0]-a[0])*u+7*cell, y: a[1]+(b[1]-a[1])*leaps-Math.sin(Math.PI*leaps)*6*cell,
    body: { ...STILL, stride: -gone/cell*11, jaw: 2+3*leaps, nod: 6+10*leaps, spin: 30*Math.sin(Math.PI*Math.min(1, leaps*1.2)) },
    // It rises out of the water where it went down, and leaves it for good as it leaps.
    under: Math.max(.16, 1-part(at, RUNS, RUNS+.04))*(1-leaps),
  };
}

function running(v: View, l: Last, her: Her, at: number) {
  const { cell, foot, all, beside, met } = wayOf(v, l, her), gone = all*part(at, RUNS, .5), rest = part(at, .5, 1), eel = swimmingAt(v, l, her, v.t);
  if (eel !== null) {
    const x = eel.x-7*cell, y = eel.y-6*cell, beat = Math.floor(v.t/34);
    // The water it throws up, at its head and along its back.
    for (let j = 0; j < 26 && eel.under > 0; j++) {
      const a = chance(beat, j), b = chance(beat, j+40), back = j < 9 ? -3-a*5 : a*42;
      chip(v, j%3 ? I.rime : I.ice, [x+back*cell, foot-b*(j < 9 ? 7 : 2.4)*cell], j%4 ? 2 : 3, .9);
    }
    // Its shock goes before it and stands over it, never twice in one place.
    for (let j = 0; j < 4; j++) bolt(v, [x+(j%2 ? -2 : 12)*cell, y], [x+(chance(beat, j)-.6)*46*cell, y-(6+chance(beat, j+9)*20)*cell], beat*7+j, 1);
  }
  // Its shock on the blocks without it.
  const on = beside ? met.findLastIndex((m) => gone >= m) : -1;
  if (on >= 0 && at < .5) {
    const from = l.run[on]!, to = l.run[on+1] ?? from, x = from+(to-from)*Math.min(1, (gone-met[on]!)/(all/(l.run.length+1))), beat = Math.floor(v.t/34);
    for (let j = 0; j < 3; j++) bolt(v, [x, foot], [x+(chance(beat, j)-.5)*40*cell, foot-(6+chance(beat, j+9)*16)*cell], beat*7+j, 1);
  }
  // Each block it has run over spits for a moment.
  l.run.forEach((x, i) => {
    const since = part(at, RUNS+(.5-RUNS)*met[i]!/all, .5)*2*(l.lands-l.t0)+rest*AFTER;
    if (gone < met[i]! || since > 260) return;
    for (let j = 0; j < 12; j++) {
      const a = chance(i, j)-.5, b = chance(i, j+20), s = since/260;
      chip(v, j%3 ? I.ice : I.lamp, [x+a*(10+34*s)*cell, foot-(4+b*26)*s*(1.5-s)*cell], 1+Math.round(b*2), 1-s);
    }
  });
  // It breaks on her: bolts over her, and it falls as water.
  if (at >= .5 && rest < .75) {
    const beat = Math.floor(v.t/40), top = her.y-her.tall*.5;
    if (rest < .4) for (let j = 0; j < 5; j++) bolt(v, [her.x+(chance(beat, j)-.5)*18*cell, her.y-chance(beat, j+5)*her.tall], [her.x+(chance(beat, j+10)-.5)*34*cell, her.y-chance(beat, j+15)*her.tall*1.1], beat*5+j, 1-rest*2);
    for (let j = 0; j < 34; j++) {
      const a = chance(3, j)-.5, b = chance(4, j), s = rest/.75, y = top-(10+b*22)*s*(1-s*1.5)*cell+her.tall*.5*s*s;
      if (y < her.y+2*cell) chip(v, j%3 === 0 ? I.rime : j%3 === 1 ? I.ice : I.water, [her.x+a*(8+58*s)*cell, y], 2+Math.round(b*2), 1-s**2);
    }
  }
}

/** Lightning from one place to another, a cell thick, with a bend at every step. */
function bolt(v: View, a: readonly [number, number], b: readonly [number, number], seed: number, alpha: number) {
  const n = Math.max(3, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/(v.unit*2)));
  for (let i = 0; i <= n; i++) {
    const u = i/n, bend = (chance(seed, Math.floor(i/3))-.5)*7*v.unit*Math.sin(Math.PI*u);
    chip(v, i%4 === 0 ? I.ice : I.rime, [a[0]+(b[0]-a[0])*u+bend, a[1]+(b[1]-a[1])*u-bend], 2, alpha);
  }
}
