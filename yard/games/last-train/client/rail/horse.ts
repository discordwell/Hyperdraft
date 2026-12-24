// A horse at the gallop: its own painted drawing, cut into a body and four legs (art/horses.py), each bent at its joints
// as one sheet of paint, so no joint shows. At the start of a bound it lies in the painting's own pixels. The pale rim
// goes under all of it, piece by piece, where the shell would draw it round the drawing (actors.ts `keyline`).

import { Container, Mesh, MeshGeometry, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { HORSES } from "./horse-cuts.ts";

const DEG = Math.PI / 180;
const TURN = Math.PI * 2;

/** A joint: where it is, which way the limb goes on from it, and how far to each side of it the paint bends. */
type Joint = readonly [x: number, y: number, dx: number, dy: number, reach: number];
/** Each joint's turn, from the body down, in radians. */
type Bend = readonly [number, number, number];
/** A leg: its joints (hip, knee or hock, fetlock), its swing (the hip's degrees from its drawing, back and forward), its fold. */
type Leg = { readonly joints: readonly [Joint, Joint, Joint]; readonly hind: boolean; readonly back: number; readonly fore: number; readonly late: number; readonly fold: number };
type Horse = {
  readonly order: readonly string[];
  readonly legs: Readonly<Record<string, Leg>>;
  /** What streams from it: past `x` the paint waves by `size`; and where its neck nods from. */
  readonly tail: { readonly x: number; readonly size: number };
  readonly scarf?: { readonly x: number; readonly top: number; readonly foot: number; readonly size: number };
  readonly neck: { readonly x: number; readonly y: number; readonly reach: number };
  /** His rider's neck: his head, his hat and the hand at it turn about it as he tips it. */
  readonly hat?: { readonly x: number; readonly y: number };
  /** A fire at each hoof: the piece it is cut as, the leg it goes with, and the heel it burns at (`cut` where it is painted). */
  readonly fires?: Readonly<Record<string, { readonly piece: string; readonly leg: string; readonly cut: readonly [number, number]; readonly heel: readonly [number, number] }>>;
};

const RIDERS: Readonly<Record<string, Horse>> = {
  devil: {
    order: ["farHindFire", "farHind", "farForeFire", "farFore", "body", "nearHindFire", "nearHind", "nearForeFire", "nearFore"],
    fires: {
      nearHindFire: { piece: "hindFire", leg: "nearHind", cut: [1431, 743], heel: [1431, 743] },
      farHindFire: { piece: "hindFire", leg: "farHind", cut: [1431, 743], heel: [1353, 819] },
      nearForeFire: { piece: "foreFire", leg: "nearFore", cut: [323, 835], heel: [323, 835] },
      farForeFire: { piece: "foreFire", leg: "farFore", cut: [323, 835], heel: [286, 767] },
    },
    legs: {
      nearFore: { hind: false, back: -52, fore: 0, late: 0, fold: 78, joints: [[618, 612, -0.8, 0.6, 26], [428, 700, -0.8, 0.6, 26], [322, 800, -0.7, 0.7, 16]] },
      farFore: { hind: false, back: -52, fore: 0, late: 0.09, fold: 78, joints: [[575, 605, -0.95, 0.3, 40], [400, 625, -0.75, 0.66, 26], [300, 730, -0.7, 0.7, 16]] },
      nearHind: { hind: true, back: 0, fore: 50, late: 0.04, fold: 44, joints: [[1048, 540, 0.62, 0.78, 85], [1225, 640, 0.8, 0.6, 26], [1385, 740, 0.8, 0.6, 16]] },
      farHind: { hind: true, back: 0, fore: 50, late: 0.13, fold: 44, joints: [[1015, 610, 0.62, 0.78, 50], [1190, 710, 0.8, 0.6, 26], [1305, 810, 0.8, 0.6, 16]] },
    },
    tail: { x: 1110, size: 0.34 },
    neck: { x: 640, y: 500, reach: 260 },
    hat: { x: 880, y: 175 },
  },
  outrider: {
    order: ["farHind", "farFore", "body", "nearHind", "nearFore", "front"],
    legs: {
      nearFore: { hind: false, back: -6, fore: 62, late: 0, fold: 66, joints: [[588, 606, 0.55, 0.83, 16], [634, 664, 0.4, 0.9, 16], [646, 706, 0.3, 0.95, 10]] },
      farFore: { hind: false, back: -44, fore: 20, late: 0.09, fold: 66, joints: [[498, 622, 0, 1, 16], [492, 692, -0.4, 0.9, 16], [456, 734, -0.7, 0.7, 10]] },
      nearHind: { hind: true, back: 4, fore: 78, late: 0.04, fold: 40, joints: [[806, 592, 0.88, 0.47, 14], [902, 642, 0.7, 0.7, 16], [922, 682, 0.5, 0.86, 10]] },
      farHind: { hind: true, back: -46, fore: 34, late: 0.13, fold: 40, joints: [[744, 632, 0, 1, 14], [760, 690, 0, 1, 14], [738, 730, -0.2, 0.98, 10]] },
    },
    tail: { x: 838, size: 0.42 },
    scarf: { x: 676, top: 244, foot: 380, size: 0.36 },
    neck: { x: 560, y: 560, reach: 200 },
  },
};

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** How a leg stands at `u` of a bound (0 stretched out in the air), its reach `long` times the cruise's. */
function bend(leg: Leg, u: number, long: number): Bend {
  const v = u - leg.late;
  const swung = (1 - Math.cos(v * TURN)) / 2;
  // The fore legs strike out ahead and are swept back; the hind legs have pushed off behind and are gathered under.
  const at = leg.hind ? leg.back + (leg.fore - leg.back) * swung : leg.fore + (leg.back - leg.fore) * swung;
  // The knee folds as the leg comes forward again.
  const folded = Math.max(0, Math.sin((leg.hind ? v : v - 0.5) * TURN)) * leg.fold;
  return leg.hind
    ? [at * long * DEG, (-folded + 8 * swung) * DEG, folded * 0.9 * DEG]
    : [at * long * DEG, -folded * DEG, (14 * swung - folded * 0.5) * DEG];
}

/** A grid laid over a piece, its points moved each frame. */
export class Sheet {
  readonly mesh: Mesh<MeshGeometry>;
  private readonly rest: Float32Array;
  private readonly now: Float32Array;

  constructor(texture: Texture, cut: readonly number[], cols: number, rows: number) {
    const [sx, sy, sw, sh, x, y, k] = cut as readonly [number, number, number, number, number, number, number];
    const n = (cols + 1) * (rows + 1);
    this.rest = new Float32Array(n * 2);
    this.now = new Float32Array(n * 2);
    const uvs = new Float32Array(n * 2);
    const indices = new Uint32Array(cols * rows * 6);
    for (let r = 0, i = 0, j = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++, i += 2) {
        this.rest[i] = x + (sw * k * c) / cols;
        this.rest[i + 1] = y + (sh * k * r) / rows;
        uvs[i] = (sx + (sw * c) / cols) / texture.width;
        uvs[i + 1] = (sy + (sh * r) / rows) / texture.height;
        if (c === cols || r === rows) continue;
        const a = i / 2;
        indices.set([a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1], j);
        j += 6;
      }
    }
    this.mesh = new Mesh({ geometry: new MeshGeometry({ positions: this.now, uvs, indices }), texture });
  }

  /** Each point moved by `move`, which writes where a point of the drawing goes into `to`. */
  lay(move: (x: number, y: number, to: { x: number; y: number }) => void): void {
    const { rest, now } = this;
    for (let i = 0; i < rest.length; i += 2) {
      POINT.x = rest[i]!;
      POINT.y = rest[i + 1]!;
      move(POINT.x, POINT.y, POINT);
      now[i] = POINT.x;
      now[i + 1] = POINT.y;
    }
    this.mesh.geometry.getBuffer("aPosition").update();
  }
}
const POINT = { x: 0, y: 0 };
const HEEL = { x: 0, y: 0 };

function spin(p: { x: number; y: number }, x: number, y: number, a: number): void {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = p.x - x;
  const dy = p.y - y;
  p.x = x + dx * c - dy * s;
  p.y = y + dx * s + dy * c;
}

/** A leg's paint: each joint turns what lies past it, a little of what lies about it, from the hoof up. */
function swing(leg: Leg, by: Bend): (x: number, y: number, to: { x: number; y: number }) => void {
  return (x, y, to) => {
    for (let j = 2; j >= 0; j--) {
      const [cx, cy, dx, dy, reach] = leg.joints[j]!;
      const w = smooth((((x - cx) * dx + (y - cy) * dy) / reach + 1) / 2);
      if (w > 0) spin(to, cx, cy, by[j]! * w);
    }
  };
}

/**
 * The horse `id` on `group`, in the px of its drawing: a function that stands it at `u` of its bound, its rider's hat
 * tipped by `tip` (0 to 1). `fires`, `rim`: without what burns at its hooves, without its pale rim, for a shadow of it.
 */
export function horse(id: string, sheet: Texture, group: Container, has: { readonly fires: boolean; readonly rim: boolean } = { fires: true, rim: true }): (u: number, rush: number, tip?: number) => void {
  const it = RIDERS[id]!;
  const cuts = HORSES[id]!;
  const laid = (["rim", "paint"] as const).filter((kind) => kind === "paint" || has.rim).flatMap((kind) =>
    it.order.filter((name) => has.fires || it.fires?.[name] === undefined).map((name) => {
      const whole = name === "body";
      const s = new Sheet(sheet, cuts[it.fires?.[name]?.piece ?? name]![kind], whole ? 30 : 12, whole ? 18 : 9);
      if (kind === "rim") s.mesh.tint = INK.steel;
      else s.mesh.tint = DRAW.white;
      group.addChild(s.mesh);
      return { name, s };
    }),
  );
  // What is only cut to lie over a leg (a boot, a saddlecloth) stays where it is painted.
  for (const { name, s } of laid) s.lay(() => {});
  const { tail, scarf, neck, hat } = it;
  return (u, rush, tip = 0) => {
    const stream = 1 + 0.5 * rush;
    const long = 1 + 0.12 * rush;
    for (const { name, s } of laid) {
      const leg = it.legs[name];
      const fire = it.fires?.[name];
      if (leg !== undefined) s.lay(swing(leg, bend(leg, u, long)));
      else if (fire !== undefined) {
        // It burns at the hoof wherever that goes, and streams back from it, licking twice a bound.
        const leg = it.legs[fire.leg]!;
        const [hx, hy] = fire.heel;
        HEEL.x = hx;
        HEEL.y = hy;
        swing(leg, bend(leg, u, long))(hx, hy, HEEL);
        const lick = Math.sin(TURN * (2 * u + leg.late * 7));
        const sx = stream * (0.98 + 0.13 * lick);
        const sy = 0.94 - 0.12 * lick;
        const [cx, cy] = fire.cut;
        s.lay((x, y, to) => {
          const back = x - cx;
          to.x = HEEL.x + back * sx;
          to.y = HEEL.y + (y - cy) * sy + 0.07 * back * Math.sin(TURN * (3 * u - back / 210 + leg.late * 5));
        });
      } else if (name === "body") {
        s.lay((x, y, to) => {
          const t = x - tail.x;
          if (t > 0) to.y += ((t * t) / 380) * tail.size * stream * Math.sin(TURN * (u - t / 900));
          if (scarf !== undefined && x > scarf.x && x < 840) to.y += (((x - scarf.x) ** 2) / 190) * scarf.size * stream * smooth((y - scarf.top) / 40) * smooth((scarf.foot - y) / 40) * Math.sin(TURN * (u * 2 - x / 330));
          const w = smooth((neck.x - x) / neck.reach) * smooth((neck.y + 60 - y) / 200);
          if (w > 0) spin(to, neck.x, neck.y, 3.4 * DEG * w * Math.sin(TURN * (u + 0.12)));
          const h = tip === 0 || hat === undefined ? 0 : tip * smooth((hat.y - y) / 90) * smooth((x - 680) / 60);
          if (h > 0) spin(to, hat!.x, hat!.y, -9 * DEG * h);
        });
      }
    }
  };
}
