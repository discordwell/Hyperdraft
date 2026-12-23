// Wren in motion. Her standing picture is cast.ts's; here the same blocks hang on joints, so that she can step, turn,
// lean and swing. A pose is a row of numbers (`Body`), so any two of them have a pose between them.
//
// The numbers are read as she faces the foe: x goes toward it, y up, z away from the viewer, in her own cells (she
// stands 33 of them high). Angles are in degrees. A hand is told where to be and the arm follows; a foot is told where
// to stand and the leg follows, so neither can come off her.

import { INK as I } from "../skin.tsx";
import { held, type Item } from "./held.ts";
import type { Frame, Model, V3 } from "./voxels.ts";

export type Body = {
  /** Her hips, off their place at rest. */
  readonly x: number; readonly y: number;
  /** Where her hips face: 0 the viewer, 90 the foe, -90 home. `twist`: her chest past that. `look`: her head, on its own. */
  readonly yaw: number; readonly twist: number; readonly look: number;
  /** Her trunk's lean toward the foe, and her head's beyond half of it. `roll`: the whole of her, head over heels. */
  readonly lean: number; readonly nod: number; readonly roll: number;
  /** The front foot and the back foot: forward of its place, up, and its heel's lift (its toe's, below 0). */
  readonly fx: number; readonly fy: number; readonly ft: number;
  readonly bx: number; readonly by: number; readonly bt: number;
  /** The tool's hand from her hips' place, and the tool: 0 upright, 90 at the foe, -90 behind her. `tz`: round toward the viewer. */
  readonly hx: number; readonly hy: number; readonly hz: number; readonly ta: number; readonly tz: number;
  /** The other hand, and what it holds. `haft`: how far that hand is on the tool instead (1), `hs` cells along it. */
  readonly gx: number; readonly gy: number; readonly gz: number; readonly ga: number; readonly haft: number; readonly hs: number;
  /** The scarf's two lengths, from hanging (0) to straight behind her (-90), and the pack's bounce. */
  readonly s1: number; readonly s2: number; readonly bag: number;
  /** Her eyes shut (over a half). */
  readonly shut: number;
  /** How far the lamp on her helmet is down: low (over a quarter), or out (over three). */
  readonly lamp: number;
};
export type Channel = keyof Body;

/** Her idle, as cast.ts draws it. */
export const REST: Body = {
  x: 0, y: 0, yaw: 0, twist: 0, look: 0, lean: 0, nod: 0, roll: 0,
  fx: 0, fy: 0, ft: 0, bx: 0, by: 0, bt: 0,
  hx: 10, hy: 12.5, hz: -5.5, ta: 0, tz: 0,
  gx: -7, gy: 12, gz: -1, ga: 0, haft: 0, hs: -3,
  s1: -84, s2: -12, bag: 0, shut: 0, lamp: 0,
};
export const CHANNELS = Object.keys(REST) as readonly Channel[];

/** The pose `f` of the way from `a` to `b`. */
export function between(a: Body, b: Body, f: number): Body {
  if (f <= 0) return a;
  if (f >= 1) return b;
  return Object.fromEntries(CHANNELS.map(k => [k, a[k] + (ROUND.has(k) ? short(b[k]-a[k]) : b[k]-a[k])*f])) as Body;
}
/** What turns right round goes back by the shorter way. */
const ROUND: ReadonlySet<Channel> = new Set<Channel>(["yaw", "look", "ta", "tz", "roll"]);
const short = (d: number) => d-360*Math.round(d/360);

const rad = Math.PI/180;
/** Turned `yaw` from the viewer toward the foe, then leaned `lean` toward it. In the model the foe is at the left. */
function facing(yaw: number, lean = 0): Frame["axes"] {
  const c = Math.cos(yaw*rad), s = Math.sin(yaw*rad), p = Math.cos(lean*rad), q = Math.sin(lean*rad);
  return [[c*p, c*q, -s], [-q, p, 0], [s*p, s*q, c]];
}
/** A thing held at `angle` in the plane of the stage, swung `round` toward the viewer. */
function aimed(angle: number, round: number): Frame["axes"] {
  const c = Math.cos(round*rad), s = Math.sin(round*rad), p = Math.cos(angle*rad), q = Math.sin(angle*rad);
  return [[c*p, q, -s*p], [-c*q, p, s*q], [s, 0, c]];
}
const at = (f: Frame, x: number, y: number, z: number): V3 => [0,1,2].map(k => f.o[k]! + f.axes[0][k]!*x + f.axes[1][k]!*y + f.axes[2][k]!*z) as unknown as V3;
const plus = (a: V3, b: V3, k = 1): V3 => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const less = (a: V3, b: V3): V3 => plus(a, b, -1);
const dot = (a: V3, b: V3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a: V3, b: V3): V3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0]/n, a[1]/n, a[2]/n]; };

/** The joint between two lengths of a limb from `a` to `b`, bent toward `hint`. A limb reaches as far as `stretch` lets it. */
function bend(a: V3, b: V3, length: number, hint: V3, stretch: number): { readonly knee: V3; readonly end: V3; readonly half: number } {
  const gap = less(b, a), far = Math.hypot(...gap), way = unit(gap);
  const reach = Math.min(far, 2*length*stretch), half = Math.max(length, reach/2);
  const end = plus(a, way, reach);
  const out = unit(less(hint, plus([0,0,0], way, dot(hint, way))));
  return { knee: plus(plus(a, way, reach/2), out, Math.sqrt(Math.max(0, half*half-reach*reach/4))), end, half };
}

/** A length of a limb from `a` to `b`: its parts hang down its own y from `a`, its z as near `depth` as it can be. */
function along(m: Model, a: V3, b: V3, depth: V3, build: (length: number) => void) {
  const y = unit(less(a, b)), x = unit(cross(y, depth));
  m.turn({ o: a, axes: [x, y, unit(cross(x, y))] }, () => build(Math.hypot(...less(a, b))));
}

/** Her middle in the model: she is built facing the viewer, ten cells wide, and faces the foe at the model's left. */
const MID = 5, DEEP = 3.5, HIP = 11, NECK = 20;
const THIGH = 4.4, ARM = 6.4;

export type Hands = { readonly lead: Item | null; readonly off: Item | null };

/** Where the working end of what she holds is, in her own cells from her place: what lands on the foe. */
export function headOf(b: Body, length: number): { readonly x: number; readonly y: number } {
  return { x: b.x+b.hx+Math.sin(b.ta*rad)*Math.cos(b.tz*rad)*length, y: b.y+b.hy+Math.cos(b.ta*rad)*length };
}

/** Her blocks. `only` her arms, from the shoulder to what they hold, where the picture has no more of her in it. */
export function wren(m: Model, p: Body, hands: Hands, only?: "arms") {
  const b = m.add.bind(m);
  const whole = (build: () => void) => p.roll === 0 ? build() : m.turn({ o: [MID-p.x, HIP+4+p.y, DEEP], axes: facing(0, p.roll) }, () => m.joint(p.x-MID, -HIP-4-p.y, -DEEP, build));
  whole(() => {
    const hips: V3 = [MID-p.x, HIP+p.y, DEEP];
    const low = facing(p.yaw), trunk: Frame = { o: hips, axes: facing(p.yaw+p.twist, p.lean) };
    const front = [-low[2][0], -low[2][1], -low[2][2]] as V3;

    // Legs. A foot keeps its side of her as she turns.
    if (only === undefined) for (const side of [-1,1]) {
      const lead = side < 0;
      const out = side*4;
      const hip = at({ o: hips, axes: low }, out, 0, 0);
      const heel = lead ? p.ft : p.bt;
      const foot: V3 = [MID + out*low[0][0] - (lead ? p.fx : p.bx), (lead ? p.fy : p.by), DEEP + out*low[0][2]];
      // The boot turns with her hips, and its heel lifts about its toe.
      const c = Math.cos(heel*rad), s = Math.sin(heel*rad);
      const axes: Frame["axes"] = [low[0], [front[0]*s, c, front[2]*s], [-front[0]*c, s, -front[2]*c]];
      const toe: V3 = plus(foot, front, 4.5);
      const boot: Frame = { o: heel === 0 ? foot : toe, axes };
      const back = heel === 0 ? 0 : 4.5;
      const ankle = at(boot, 0, 3.4, back);
      const { knee, end, half } = bend(hip, ankle, THIGH, front, 1.6);
      along(m, hip, knee, low[2], n => b(I.trouser, -2,-n-.6,-2.5, 4,n+1.4,5, "weave"));
      along(m, knee, end, low[2], n => b(I.trouser, -2,-n,-2.4, 4,n+.4,4.8, "weave", half > THIGH ? 0 : -1));
      m.turn(boot, () => m.joint(0,0,back,() => {
        b(I.peat, -2,0,-4.5, 4,4,7, "hide");
        b(I.oak, -2.1,2,-4.6, 4.2,1,7.2, "grain");
        b(I.coal, -2.1,-.1,-4.6, 4.2,1.1,7.2);
      }));
    }

    // Trunk, pack and scarf.
    if (only === undefined) m.turn(trunk, () => m.joint(-MID,-HIP,-DEEP, () => {
      m.joint(0,p.bag,0, () => {
        b(I.pack, 4,11,6, 10,10,5, "hide");
        b(I.oak, 10,12,6, 4,2,6, "grain");
        b(I.ash, 6,21,6, 9,4,5, "weave");
        b(I.peat, 9,21,6, 2,4,5);
      });
      b(I.coat, 0,10,0, 10,10,7, "weave");
      b(I.peat, 0,12,-1, 10,2,9, "hide");
      b(I.crown, 3,12,-2, 3,2,1, "steel");
      for (const y of [15,18]) b(I.brass, 4,y,-1, 1,1,1, "steel");
      // The neck cloth sits below the chin (2026-12-23): two cells lower leaves a face-shaped chin in the standing raster.
      b(I.scarf, -1,16,-1, 12,3,9, "weave");
    }));
    if (only === undefined) {
      // The scarf flies in the plane of the stage whichever way she faces.
      const knot = at(trunk, 4,7,2);
      const fall = (angle: number): V3 => [Math.sin(-angle*rad), -Math.cos(angle*rad), 0];
      const fold = plus(knot, fall(p.s1), 8), tip = plus(fold, fall(p.s2), 5);
      along(m, knot, fold, [0,0,1], n => b(I.scarf, -1.5,-n-1,-1.5, 3,n+1,3, "weave"));
      along(m, fold, tip, [0,0,1], n => b(I.scarf, -1,-n,-1.5, 2,n+1,3, "weave", -1));

      // A side braid follows the scarf channels (2026-12-23): it hangs from the helmet, swings with the cloth, and stays off the face.
      const braidFall = (angle: number): V3 => [Math.sin(-angle*rad), -Math.cos(angle*rad), 0];
      const braidRoot = at(trunk, -5,10,-1);
      const braidFold = plus(plus(braidRoot, braidFall((p.s1+84)*.45), 5), [0,0,-2]);
      const braidTip = plus(plus(braidFold, braidFall((p.s2+12)*.55), 4), [0,0,-1]);
      const braidAlong = (a: V3, z: V3, seed: number) => along(m, a, z, [0,0,1], n => {
        // Three offset lengths give a braid silhouette without a separate drawing pass.
        for (let i = 0; i < 3; i++) b(I.braid, -1.25+(i === 1 ? -.3 : .2), -n*(i+1)/3, -1.35, 2.5, n/3+.45, 2.7, "hide", seed+i);
      });
      braidAlong(braidRoot, braidFold, 0);
      braidAlong(braidFold, braidTip, -1);

      // Head.
      m.turn({ o: at(trunk, 0,NECK-HIP,0), axes: facing(p.look, p.lean/2+p.nod) }, () => m.joint(-MID,0,-DEEP, () => face(m, p.shut > .5, p.lamp)));
    }

    // Arms: the tool's hand first, then the other on its haft or by itself.
    const grip: V3 = [MID-p.x-p.hx, p.y+p.hy, DEEP+p.hz];
    const arm = (side: number, hand: V3) => {
      const shoulder = at(trunk, side < 0 ? -6 : 7, 8, 0);
      const hint = plus([0,-1,0], low[2], .7);
      const { knee: elbow, end } = bend(shoulder, hand, ARM, plus(hint, trunk.axes[0], side*.6), 1.12);
      along(m, shoulder, elbow, trunk.axes[2], n => b(I.coat, -2,-n-1,-2.5, 4,n+2.4,5, "weave"));
      along(m, elbow, end, trunk.axes[2], n => {
        b(I.coat, -2,-n+2,-2, 4,n-1,4, "weave");
        b(I.ash, -2.3,-n+1.6,-2.3, 4.6,1,4.6, "steel");
      });
      return end;
    };
    const tool = aimed(p.ta, p.tz);
    const right = arm(-1, grip);
    const size = hands.lead?.size ?? 1;
    const haft = at({ o: right, axes: tool }, 0, p.hs*size, 0);
    const free: V3 = [MID-p.x-p.gx, p.y+p.gy, DEEP+p.gz];
    const left = arm(1, plus(free, less(haft, free), p.haft));
    const glove = (o: V3, axes: Frame["axes"]) => m.turn({ o, axes }, () => b(I.furDeep, -2,-2,-2, 4,4,4, "hide"));
    glove(right, tool);
    glove(left, p.haft > .5 ? tool : aimed(p.ga, 0));
    if (hands.lead) m.turn({ o: right, axes: tool }, () => held(m, hands.lead!));
    if (hands.off) m.turn({ o: left, axes: aimed(p.ga, 0) }, () => held(m, hands.off!));
  });
}

/** Her head as her standing picture has it (cast.ts `miner`), its foot at y 0. */
function face(m: Model, shut: boolean, lamp: number) {
  const b = m.add.bind(m);
  b(I.braid, -1,0,0, 11,11,8, "hide");
  b(I.skin, 0,0,-1, 8,8,2, "hide");
  b(I.braid, -1,7,-2, 5,2,2, "hide");
  b(I.braid, 6,6,-2, 3,3,2, "hide");
  b(I.braid, 8,1,-1, 2,6,3, "hide");
  b(I.wood, -1,9,-1, 11,1,11, "grain");
  b(I.brass, 1,8,-2, 5,4,3, "steel");
  b(lamp > .75 ? I.slateDeep : lamp > .25 ? I.gold : I.lamp, 2,9,-3, 3,2,1, "glass", lamp > .25 && lamp <= .75 ? -4 : 0);
  b(I.gold, 10,3,1, 1,2,2, "steel");
  for (const x of [0,5]) {
    if (shut) b(I.key, x,4,-3, 3,1,1);
    else {
      b(I.eye, x,3,-2, 3,2,1);
      b(I.key, x,3,-3, 2,2,1);
    }
  }
  b(I.mouth, 3,1,-2, 2,1,1);
}
