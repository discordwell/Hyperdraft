// What a foe does as it falls (2026-12-22, the coordinator: "they happen as the foe falls, so the fall and the act must be
// one movement, and the player must see whose blow it was"). A Stair Watch throws his spear as he goes
// over on his back; a Hall Miner goes over backward onto the King, and slides down him. Each is at 0 as its fall begins, at 0.5 on the frame its blow lands, and at 1 gone.

import { HURLS, TOPPLES } from "../foe-looks.ts";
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
  /** Where the foe stands whom it comes down on; absent, it is Wren. */
  readonly onto?: Her & { readonly who: string };
  /** The last of the fight: he goes over to there, so far across and down the stage from where he stood, and lies there (last-fell.tsx). */
  readonly stays?: { readonly x: number; readonly y: number; /** So much of his height. */ readonly size: number };
};
/** Where Wren is now, her foot, and how tall she stands. */
export type Her = { readonly x: number; readonly y: number; readonly tall: number };
/** How it is drawn: where, in what pose, and how faint. */
export type Falling = { readonly art: string; readonly x: number; readonly y: number; readonly body: Blow; readonly alpha: number; /** With nothing in its hands. */ readonly empty: boolean; /** How tall, of its height. */ readonly size: number };

/** From its blow to its end. */
const AFTER = 640;

const out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;
const FALLS: Readonly<Record<string, Motion<Blow>>> = {
  [TOPPLES]: { keys: [[0,{...STILL,tilt:14,arm:40,stride:-10}],[.1,{spin:26,tilt:10,arm:130,stride:30,nod:-14},out],[.22,{spin:74,tilt:4,arm:160,stride:40,nod:-20}],[.4,{spin:88,arm:170,stride:-24,nod:-10}],[.5,{spin:98,tilt:-10,arm:150,stride:20,nod:22}],[.56,{spin:78,tilt:-16,arm:90,stride:46,nod:26},out],[.63,{spin:70,tilt:-8,arm:60,stride:20,nod:10}],[.72,{spin:86,up:-6,tilt:0,arm:96,stride:10},fall],[.78,{spin:80,up:-5}],[1,{spin:86,up:-7,arm:84,stride:0}]] },
  [HURLS]: { keys: [[0,{...STILL,tilt:8,reach:2,stride:-8}],[.2,{tilt:26,arm:140,wrist:-222,stride:-16,nod:8},out],[.3,{tilt:-8,arm:58,wrist:-140,stride:10,nod:0},fall],[.4,{tilt:4,spin:22,arm:36,stride:18}],[.5,{spin:62,up:-3,arm:60,nod:12,stride:12},fall],[.56,{spin:86,up:-7,arm:84}],[.62,{spin:80,up:-6,arm:70}],[.68,{spin:86,up:-7,arm:84,stride:0}],[1,{spin:86,up:-7,arm:84,stride:0}]] },
};

/** The spear is out of his hand from here. */
const THROWN = .3;

export const overAt = (l: Last): number => l.lands+AFTER;
const atOf = (l: Last, now: number): number => now < l.lands ? .5*Math.max(0, (now-l.t0)/(l.lands-l.t0)) : Math.min(1, .5+.5*(now-l.lands)/AFTER);
const part = (at: number, a: number, b: number) => Math.min(1, Math.max(0, (at-a)/(b-a)));
/** He is on his back and still, so much of it over. */
const STILL_AT = .68;
export const stillAt = (l: Pick<Last, "lands">): number => l.lands+(STILL_AT-.5)*2*AFTER;
/** The body he lies there in. */
export const lyingAs = (move: string): Blow => poseAt(FALLS[move]!, 1, 0, STILL);

export function fallingAt(l: Last, her: Her, now: number): Falling {
  const at = atOf(l, now), body = poseAt(FALLS[l.move]!, at, 0, STILL), alpha = 1-part(at, .82, 1);
  const drawn = { art: l.art, x: l.x, y: l.y, body, alpha, empty: false, size: 1 };
  switch (l.move) {
    case TOPPLES: {
      // Off his feet, over the heads of any who stand between, and against the other's breast; then down the front of him to the floor.
      const side = Math.sign(her.x-l.x || 1), goes = part(at, .08, .5), slides = part(at, .56, .72)**2, breast = her.tall*.42;
      const to = her.x-side*her.tall*.2, over = l.height*(.12+.3*Math.min(1, Math.max(0, Math.abs(to-l.x)/(l.height*.62)-.6)));
      return { ...drawn, x: l.x+(to-l.x)*goes, y: l.y+(her.y-breast-l.y)*goes**1.6-over*Math.sin(Math.PI*goes)+(l.y-her.y+breast)*slides };
    }
    default: {
      const over = part(at, .3, .56), { stays } = l;
      return { ...drawn, x: l.x+(stays?.x ?? l.height*.16)*over, y: l.y+(stays?.y ?? 0)*over**2, alpha: stays === undefined ? alpha : 1, empty: at >= THROWN, size: 1-(1-(stays?.size ?? 1))*Math.ceil(over*4)/4 };
    }
  }
}

/** What it has let go, over everything that stands there: the spear on its way. */
export function lastPieces(v: View, l: Last, her: Her) {
  const at = atOf(l, v.t);
  if (l.move === HURLS) spear(v, l, her, at);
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
