import * as T from "three";
import { eye, type Knot, type Point, type Rig } from "./forms.ts";
import { Skin } from "./engraving.ts";
import type { Motion, Parts } from "./motion.ts";

type Curl = [number, number][];
const curls: Curl[] = [
  [[-.24, -.02], [-.62, -.04], [-.97, .22], [-1.02, .44], [-.92, .55], [-.82, .49], [-.85, .40]],
  [[-.16, -.12], [-.62, -.29], [-.97, -.19], [-1.10, -.34], [-1.02, -.43], [-.95, -.38]],
  [[.04, -.16], [.20, -.49], [.13, -.80], [.38, -.92], [.54, -.81], [.47, -.72], [.39, -.76]],
  [[.19, -.08], [.56, -.27], [.90, -.13], [1.04, .18], [.98, .33], [.85, .32], [.82, .22], [.89, .19]],
  [[.18, -.13], [.52, -.43], [.85, -.43], [1.03, -.58], [.95, -.72], [.84, -.67], [.88, -.61]],
  [[-.14, -.12], [-.46, -.44], [-.80, -.57], [-.76, -.84], [-.57, -.89], [-.50, -.76], [-.59, -.70], [-.64, -.75]],
  [[0, -.013], [-.15, -.51], [-.37, -.83], [-.30, -1.06], [-.08, -1.11], [.02, -.97], [-.06, -.90], [-.13, -.95]],
  [[.09, -.098], [.25, -.4], [.57, -.58], [.72, -.81], [.65, -1.02], [.51, -1.06], [.48, -.99], [.54, -.96]],
];

function arm(r: Rig, points: Point[], thick: number, tone: number, phase: number, discs: boolean, club = false) {
  const start = points[0]!, node = r.pivot(r.root, ...start);
  const knots: Knot[] = points.map(([x, y, z], i) => {
    const t = i / (points.length - 1);
    const k = club ? (i === points.length - 2 ? 1.85 : t < .65 ? .56 : 1) : Math.pow(1 - t, 1.28) + .04;
    return [x - start[0], y - start[1], z - start[2], i === 0 ? .041 : i === points.length - 1 ? .0025 : thick * k];
  });
  r.tube(node, knots, tone, 0, .74, thick > .136 ? 1.24 : 1.08, thick > .136);
  if (discs) {
    const path = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)), false, "catmullrom", .48);
    const count = r.detail ? 20 : 12;
    for (let i = 0; i < count; i++) {
      const t = .19 + .71 * i / count, p = path.getPoint(t), d = path.getTangent(t);
      const width = thick * (Math.pow(1 - t, 1.28) + .04), sign = phase === 5 ? -1 : 1;
      const radius = width * (r.detail ? .275 : .35);
      const x = p.x + d.y * width * .67 * sign, y = p.y - d.x * width * .67 * sign, z = p.z + width * .66;
      r.ball(node, [x, y, z], [radius, radius, radius * .68], 207, 0, 0);
      if (r.detail) {
        r.ball(node, [x, y, z + radius * .58], [radius * .53, radius * .53, radius * .17], 96, Skin.flat, 0);
      }
    }
  }
  r.sway(node, .043, phase);
}

export function octopus(r: Rig, m: Motion, parts: Parts) {
  const { root } = r;
  const mantle = r.ball(root, [-.21, .57, -.065], [.59, .65, .52], 162, Skin.marble, 1.15, .55);
  mantle.userData["flex"] = true;
  r.ticks.push((t) => mantle.scale.y = .65 + .018 * Math.sin(t * 1.6));
  r.ball(root, [0, .12, .04], [.481, .51, .405], 145, Skin.marble, .57);
  r.tube(
    root,
    [[-.59, -.34, 0, .004], [-.35, -.15, .02, .17, .24], [0, -.079, .02, .28, .436], [.39, -.17, .02, .168, .24], [
      .62,
      -.34,
      0,
      .004,
    ]],
    160,
    1,
    .31,
  );
  for (let j = 0; j < 8; j++) {
    let bend = curls[j]!;
    if (j === 3 && m.pose === "reach") {
      bend = [[.13, -.06], [.66, -.14], [1.1, -.32], [1.67, -.44], [1.93, -.63], [1.92, -.73], [1.85, -.71]];
    }
    if (j === 3 && m.pose === "contact") {
      bend = [[.13, -.06], [.64, -.04], [.93, .18], [1.42, .13], [1.82, .16], [1.93, .22]];
    }
    // In the late acts the front lower arm is missing past the first
    // suckers. Her two neighbours part to protect the blunt end.
    if (parts.arms === 7) {
      if (j === 2) {
        bend = [[0, -.12], [-.106, -.48], [-.21, -.79], [-.118, -1.014], [.044, -1.01], [.08, -.914], [.02, -.872]];
      }
      if (j === 4) {
        bend = [[.1, -.07], [.59, -.209], [.891, -.195], [1.098, -.35], [1.074, -.491], [.96, -.489], [.965, -.39]];
      }
      if (j === 6) {
        bend = [[-.11, -.047], [-.238, -.461], [-.486, -.83], [-.452, -1.08], [-.28, -1.16], [-.16, -1.098], [
          -.203,
          -1.019,
        ], [-.252, -1.04]];
      }
      if (j === 7) {
        const stub = r.pivot(root, .061, -.125, .302);
        r.tube(
          stub,
          [[-.082, .088, -.128, .047], [0, 0, 0, .165], [.133, -.221, .068, .132], [.245, -.381, .08, .113], [
            .25,
            -.389,
            .084,
            .086,
          ], [.267, -.414, .084, .006]],
          178,
          0,
          .87,
        );
        r.ball(stub, [.248, -.39, .08], [.121, .121, .118], 176, 0, .86);
        for (let i = 0; i < 3; i++) {
          r.ball(stub, [.043 + i * .057, -.187 - i * .079, .158], [.034, .03, .025], 217, 0, 0);
        }
        r.sway(stub, .06, .84);
        continue;
      }
    }
    const z = [-.15, -.09, -.056, -.042, .09, .21, .31, .37][j]!;
    const curve: Point[] = bend.map(([x, y], i) => {
      const t = i / (bend.length - 1), rear = x < 0;
      const dx = (rear ? -.14 : .24) * m.reach * t, dy = .33 * t * m.reach * (j % 2 === 0 ? -1 : 1);
      const drift = m.pose === "hit" ? Math.sin(2 * j) * .32 * t : m.pose === "defeat" ? .21 * t : 0;
      return [x + dx, y + dy + drift, z + .055 * Math.sin(3 * t + j) - (i === 0 && j >= 5 ? .20 : 0)];
    });
    arm(r, curve, j < 3 ? .154 : .176, j < 3 ? 112 : 163 + j % 3 * 7, j, j >= 3);
  }
  eye(r, root, [.407, .304, .02], .198, "bar", m.lid);
  const near = eye(r, root, [.018, .34, .388], .253, "bar", m.lid);
  near.rotation.z = -.22;
  // The mantle's opening and two folds behind the eye.
  r.tube(
    root,
    [[-.34, .14, .345, .003], [-.45, .11, .37, .055], [-.54, .094, .375, .061], [-.58, .08, .38, .039]],
    174,
    0,
    .25,
  );
  r.ball(root, [-.55, .093, .415], [.047, .028, .016], 67, Skin.flat, 0);
  for (let k = 0; k < 3; k++) {
    r.stroke(
      root,
      [[-.53, .41 + k * .042, .41], [-.44, .37 + k * .07, .446], [-.32, .36 + k * .084, .47]],
      .006,
      93,
    );
  }
}

export function squid(r: Rig, m: Motion, leader: boolean, cold: boolean, signal = false) {
  const { root } = r,
    B = leader ? .43 : .33,
    tone = cold ? 204 : leader ? 139 : 176,
    skin = leader ? Skin.madder : Skin.fleck;
  const tip = -1.77, H = leader ? .72 : .55;
  for (const f of [-1, 1]) {
    const wing = r.pivot(root, -1, 0, -.05);
    r.fin(
      wing,
      [.45, .02 * f, 0],
      [[-.77, 0, 0], [-.69, .19 * f, .01], [-.28, H * .79 * f, .02], [.016, H * f, .033], [.2, H * .97 * f, .02], [
        .14,
        .33 * f,
        .01,
      ], [.41, .16 * f, 0]],
      tone - 21,
      .055,
    );
    r.sway(wing, .034, f);
  }
  r.tube(
    root,
    [
      [tip, 0, 0, .002],
      [-1.43, .018, 0, .147],
      [-.94, .03, 0, B * .74],
      [-.42, .034, 0, B * .98],
      [-.046, .019, 0, B],
      [
        .08,
        -.018,
        0,
        B * .77,
      ],
      [.19, -.05, 0, .022],
    ],
    tone,
    skin,
    1,
    1.34,
  );
  r.tube(
    root,
    [[-.06, -.28, 0, .02], [.14, -.19, 0, .173], [.39, -.085, 0, B * .85], [.61, -.114, 0, B * .65], [
      .72,
      -.139,
      0,
      .043,
    ]],
    tone - 18,
    Skin.marble,
    .7,
  );
  r.tube(
    root,
    [[.37, -.27, .033, .01], [.21, -.299, .088, .085], [.07, -.351, .13, .072], [-.13, -.379, .17, .045]],
    tone + 21,
    0,
    .6,
  );
  // Flashing pale ridge and interrupted red bars on a muscular mantle.
  r.stroke(
    root,
    [[-1.68, .03, .051], [-1.13, -.022, B * .62], [-.59, -.08, B * .93], [-.15, -.137, B * .94]],
    .013,
    233,
  );
  for (let j = 0; j < (leader ? 6 : 3); j++) {
    const t = j / (leader ? 6 : 3), x = -.23 - 1.03 * t, b = B * (1 - .48 * t);
    r.tube(
      root,
      [[x, .92 * b, b * .37, .002], [x - .045, .66 * b, b * .82, .026], [x - .14, .39 * b, b * .96, .022], [
        x - .21,
        .3 * b,
        b * .91,
        .001,
      ]],
      150,
      Skin.red,
      0,
      .56,
    );
  }
  if (signal) {
    // A broadside flash still reads as the stripe at canyon distance.
    for (const x of [-.41, -.89]) {
      const b = B * (1 + x * .31);
      for (const j of [0, 1]) {
        r.tube(
          root,
          [[x - j * .146, .86 * b, b * .63, .023], [x - j * .146 - .078, .27 * b, b * 1.11, .091], [
            x - j * .146 - .136,
            -.48 * b,
            b * .92,
            .061,
          ], [x - j * .146 - .19, -.79 * b, b * .71, .018]],
          238,
          j ? Skin.ivory : Skin.signal,
          0,
          .62,
        );
      }
    }
  }
  for (let j = 0; j < 8; j++) {
    const s = j % 2 === 0 ? 1 : -1,
      k = Math.floor(j / 2),
      z = -.155 + k * .096,
      b = s * (.53 - .112 * k),
      h = m.reach * s * .22;
    arm(
      r,
      [
        [.446, -.12, z],
        [.65, -.105 + b * .29, z * .83],
        [.88, -.09 + b * .69 + h, z + .06],
        [1.09 + .046 * k, -.12 + b + h, z + .09],
        [1.21 + .048 * k, -.126 + b + h + .039 * Math.cos(j * 3), z],
        [1.34 + .044 * k, -.103 + b * .83 + h, z - .038],
      ],
      leader ? .107 : .088,
      tone + (j - 5) * 5,
      j,
      k === 3,
    );
  }
  for (const s of [-1, 1]) {
    const h = s * (.31 - .16 * m.reach);
    const end = 2.17 + .107 * s + .56 * m.reach;
    arm(
      r,
      [
        [.55, -.11, .09],
        [.85, -.17 + .08 * s, .145],
        [1.19, -.14 + h * .54, .17],
        [Math.max(1.26, end - .40), -.09 + h * 1.16, .16],
        [end - .16, -.13 + h, .14],
        [end, -.15 + .73 * h, .13],
      ],
      leader ? .062 : .049,
      tone - 8,
      3 * s,
      false,
      true,
    );
  }
  const e = eye(r, root, [.308, -.04, B * .67], leader ? .254 : .193, "squid", m.lid);
  e.rotation.z = -.28;
}
