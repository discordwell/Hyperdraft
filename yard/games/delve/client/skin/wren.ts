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
  gx: -6, gy: 12, gz: -1, ga: 0, haft: 0, hs: -3,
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

/** The way a thing hangs from her, in the plane of the stage: 0 straight down, -90 straight behind her. */
const fall = (angle: number): V3 => [Math.sin(-angle*rad), -Math.cos(angle*rad), 0];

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
      b(I.coat, .5,12,0, 9,7.5,6.6, "weave");
      b(I.coat, -.6,9.2,-.7, 11.2,3,8.4, "weave", 1);
      b(I.peat, 0,12,-.6, 10,1.8,7.8, "hide");
      b(I.crown, 3,12,-1.4, 3,2,1, "steel");
      for (const y of [15,18]) b(I.brass, 4,y,-1, 1,1,1, "steel");
      b(I.scarf, -1,17,-1, 12,2,9, "weave");
    }));
    if (only === undefined) {
      // The scarf flies in the plane of the stage whichever way she faces.
      const knot = at(trunk, 4,6.5,2);
      const fold = plus(knot, fall(p.s1+30), 8), tip = plus(fold, fall(p.s2), 5);
      along(m, knot, fold, [0,0,1], n => b(I.scarf, -1.5,-n-1,-1.5, 3,n+1,3, "weave"));
      along(m, fold, tip, [0,0,1], n => b(I.scarf, -1,-n,-1.5, 2,n+1,3, "weave", -1));

      // Head.
      const skull: Frame = { o: at(trunk, 0,NECK-HIP,0), axes: facing(p.look, p.lean/2+p.nod) };
      m.turn(skull, () => m.joint(-MID,0,-DEEP, () => face(m, p.shut > .5, p.lamp)));
      // Her braid hangs by its own weight: half of what throws the scarf swings it, and where she lies it lies along her.
      const lies = Math.abs(Math.sin(p.roll*rad)), swung = (rest: number, by: number) => (rest+by*.45)*(1-lies)-6*lies;
      braid(m, at(skull, NAPE[0]-MID,NAPE[1],NAPE[2]-DEEP), swung(HANGS[0], p.s1-REST.s1), swung(HANGS[1], p.s2-REST.s2), 4*Math.max(0, Math.sin(p.look*rad)));
    }

    // Arms: the tool's hand first, then the other on its haft or by itself.
    const grip: V3 = [MID-p.x-p.hx, p.y+p.hy, DEEP+p.hz];
    const arm = (side: number, hand: V3) => {
      const shoulder = at(trunk, side < 0 ? -6 : 6.4, 7.4, 0);
      const hint = plus([0,-1,0], low[2], .7);
      const { knee: elbow, end } = bend(shoulder, hand, ARM, plus(hint, trunk.axes[0], side*.6), 1.12);
      along(m, shoulder, elbow, trunk.axes[2], n => b(I.coat, -1.7,-n-1,-2.3, 3.4,n+2.4,4.6, "weave"));
      along(m, elbow, end, trunk.axes[2], n => {
        b(I.coat, -1.6,-n+2,-1.8, 3.2,n-1,3.6, "weave");
        b(I.ash, -2,-n+1.6,-2.1, 4,1,4.2, "steel");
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

/**
 * Her head, its foot at y 0: in her standing picture (cast.ts) and in every pose of hers.
 *
 * 2026-12-23, as asked. Regression (the first stranger who played, 2026-12-23): she was taken for a man. What stood under
 * her nose was wide, dark and out from her face, a moustache's shape; her chin was in her scarf; her hair was one box.
 * Her mouth lies flat on her face, low and small and of a warm red-brown, with her chin seen under it.
 */
export function face(m: Model, shut: boolean, lamp: number) {
  const b = m.add.bind(m);
  b(I.braid, -1,1,1, 11,8,7, "hide");
  b(I.skin, 0,0,-1, 9,9,3, "hide");
  // Her hair is parted over her brow and falls to her jaw at both sides.
  b(I.braid, -1,3,-1, 1,6,4, "hide");
  b(I.braid, 0,7,-2, 3,1,2, "hide");
  b(I.braid, 5,7,-2, 5,1,2, "hide");
  b(I.braid, 8,1,-2, 3,7,4, "hide");
  // Her helmet: its crown, the brim out over her brow, and the lamp on it.
  b(I.hair, -1,9,-1, 11,2,9, "hide");
  b(I.wood, -1,8,-2, 11,1,12, "grain");
  b(I.brass, 1,8,-2.4, 5,4,3.4, "steel");
  b(lamp > .75 ? I.slateDeep : lamp > .25 ? I.gold : I.lamp, 2,9,-3, 3,2,1, "glass", lamp > .25 && lamp <= .75 ? -4 : 0);
  for (const x of [0,5]) {
    if (shut) b(I.key, x,4,-1.3, 3,1,1);
    else {
      b(I.eye, x,3.4,-1.1, 3,3,1);
      b(I.key, x,3.4,-1.3, 2,3,1);
    }
  }
  b(I.lips, 3,.9,-1.1, 2,1,1);
}

/** Where her braid comes out under the helmet, told as `face` is. */
export const NAPE: V3 = [10.5,4,2.5];
/** How the two lengths of her braid hang where she stands, as `fall` tells it. */
export const HANGS = [-62, -10] as const;
/**
 * Her braid from `nape`, its two lengths hanging at `a` and `b` as the scarf's do. Each plait of it stands out on the other side
 * from the one before, and it blows clear of her shoulder: so it is a braid in black too (2026-12-23, as asked). `near`: how
 * far each length comes toward the viewer, over the pack of one who faces the foe.
 */
export function braid(m: Model, nape: V3, a: number, b: number, near = 0) {
  const on = (from: V3, angle: number, length: number): V3 => plus(plus(from, fall(angle), length), [0,0,-near]);
  const bend = on(nape, a, 6), plaits = (from: number, to: number) => {
    for (let k = from; k < to; k++) m.add(I.braid, (k%2 ? .7 : -.7)-1.8+k*.1,-3*(k-from)-3,-1.5, 3.6-k*.2,3,3, "hide", k%2 ? -2 : 2);
  };
  along(m, nape, bend, [0,0,1], () => plaits(0,2));
  along(m, bend, on(bend, b, 11.5), [0,0,1], () => {
    plaits(2,5);
    m.add(I.scarf, -1.3,-10,-1.5, 2.6,1,3, "weave");
    m.add(I.braid, -1.1,-12.5,-1.2, 2.2,2.5,2.4, "hide", -1);
  });
}
