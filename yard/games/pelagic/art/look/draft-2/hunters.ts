import type { Motion } from "./motion.ts";
import { eye, type Knot, type Point, type Rig } from "./forms.ts";
import { Skin } from "./engraving.ts";

// A pelican eel. The mouth is two long spars and a distensible pouch.
// Keep the caudal light behind the animal even during the wind-up.
function gulper(r: Rig, m: Motion) {
  const { root } = r, gape = m.gape;
  const tail = r.pivot(root, -.105, .12, 0);
  r.tube(
    tail,
    [[.27, 0, 0, .075], [.04, -.01, 0, .154], [-.27, -.08, 0, .126], [-.64, -.145, 0, .068], [-1.12, -.143, 0, .036], [
      -1.68,
      -.22,
      0,
      .021,
    ], [-2.14, -.18, 0, .013]],
    115,
    Skin.back,
    .77,
  );
  r.sway(tail, .053, 1.24);
  if (m.lamp) r.light(tail, [-2.14, -.18, 0], .061, 1.35 * m.lamp);
  const y = (t: number) => .134 + .38 * gape * t + .07 * Math.sin(Math.PI * t);
  const lip = (t: number) => .066 - gape * (.61 * t + .23 * Math.sin(t * Math.PI));
  function bag(t: number) {
    return (.118 + .59 * Math.sqrt(gape)) * Math.pow(Math.max(0, Math.sin(Math.PI * t)), .64) * (1.23 - .34 * t);
  }
  const mesh = (fn: (t: number) => Knot) => Array.from({ length: 21 }, (_, j) => fn(j / 20));
  // A dark interior, open to the water between the tips.
  r.tube(
    root,
    mesh((t) => {
      const v = t * .78, s = Math.sqrt(1 - t ** 4);
      return [v * 1.73, (y(v) + lip(v)) * .5, -.055, ((y(v) - lip(v)) * .535 + .014) * s, .161 * s];
    }),
    71,
    Skin.shadow,
    0,
  );
  r.tube(
    root,
    mesh((
      t,
    ) => [
      1.77 * t,
      lip(t) - bag(t) * .5 - .022,
      0,
      .047 * (1 - t ** 24) + bag(t) * .51,
      .044 * (1 - t ** 24) + bag(t) * .37,
    ]),
    141,
    Skin.plain,
    .93,
    1.38,
  );
  for (let k = 1; k < 9; k++) {
    const t = k * .1;
    const pts: Point[] = [];
    for (let j = 0; j <= 8; j++) {
      const a = .37 + j * .286, q = t + .112 * Math.sin(Math.PI * j / 8) * (1 - t);
      const d = bag(q) * .5;
      pts.push([q * 1.77, lip(q) - d - .022 + (d + .047) * Math.cos(a), (.064 + d * .78) * Math.sin(a)]);
    }
    r.stroke(root, pts, .009, k % 3 === 0 ? 196 : 92);
  }
  r.tube(
    root,
    mesh((t) => [1.77 * t, lip(t), .11, .024 * (1 - t ** 24) + .025 * (1 - t), (.115 - .066 * t) * (1 - t ** 24)]),
    191,
    0,
    .72,
  );
  r.tube(
    root,
    mesh((
      t,
    ) => [
      1.82 * t,
      y(t),
      .05,
      .014 * (1 - t ** 24) + .087 * (1 - t) ** 3 + .018 * Math.sin(t * Math.PI),
      (.083 - .047 * t) * (1 - t ** 24),
    ]),
    153,
    0,
    .72,
  );
  r.ball(root, [.055, .152, .055], [.217, .166, .144], 128, 1, .6, -.05);
  eye(r, root, [.184, .206, .153], .052, "round", m.lid);
  r.fin(
    root,
    [-.17, .103, .137],
    [[-.262, .107, .142], [-.455, -.077, .181], [-.342, -.088, .181], [-.178, .018, .14]],
    115,
    .022,
    7,
  );
}

export function maw(r: Rig, id: "glim" | "gulper" | "lamp", m: Motion) {
  if (id === "gulper") return gulper(r, m);
  const { root } = r, a = id === "glim", l = id === "lamp";
  const gape = (a ? .94 : .42) * m.gape;
  const lip = a ? .107 : .051, hinge = a ? .02 : .43, length = a ? 1.13 : .59;
  const jaw = r.pivot(root, hinge, a ? -.08 : -.026, a ? .56 : .088);
  r.fin(
    root,
    [-.64, .003, 0],
    [[-.968, .11, 0], [-1.451, .41, 0], [-1.36, .03, 0], [-1.51, -.347, 0], [-.881, -.09, 0]],
    124,
  );
  if (a) {
    r.ball(root, [-.218, .063, 0], [.923, .936, .688], 131, 2, .97);
    r.fin(root, [-.221, .607, -.088], [
      [-.99, .39, 0],
      [-.88, .873, 0],
      [-.701, .805, 0],
      [-.476, 1.073, 0],
      [-.313, .868, 0],
      [.007, 1.176, 0],
      [.213, .806, 0],
    ], 152);
    r.fin(root, [-.176, -.14, .641], [
      [-.41, -.15, .674],
      [-.884, -.341, .725],
      [-.699, -.421, .69],
      [-.742, -.693, .61],
      [-.35, -.622, .62],
    ], 137);
  } else {
    r.tube(
      root,
      [[-1.086, 0, 0, .01], [-.998, 0, 0, .072], [-.407, .041, 0, .138], [.22, .067, 0, .201], [.532, .091, 0, .208], [
        .746,
        .162,
        0,
        .071,
      ]],
      109,
      1,
      .9,
    );
    for (let k = 0; k < 9; k++) r.light(root, [-.824 + k * .128, -.037, .079 + k * .013], .017, .54);
  }
  // Stretch the throat between the hinges.
  const top = (t: number) => gape * (t * .61 + .078 * Math.sin(t * Math.PI));
  const bottom = (t: number) => -gape * (t * .58 + .292 * Math.sin(t * Math.PI));
  const outer = .78;
  r.tube(
    jaw,
    Array.from({ length: 12 }, (_, j) => {
      const t = j / 11;
      return [
        t * length * outer,
        (top(t) + bottom(t)) * .5,
        0,
        (top(t) - bottom(t)) * .54 * (1 - .92 * t ** 9) + .006,
        .042 + gape * .14 * Math.sin(Math.PI * t),
      ];
    }),
    a ? 49 : 68,
    Skin.shadow,
    .5,
  );
  for (const s of [-1, 1]) {
    const edge = s > 0 ? top : bottom;
    const pt = (t: number, z: number): Point => [t * length, edge(t), z + .148 * Math.sin(t * Math.PI)];
    r.tube(
      jaw,
      Array.from({ length: 12 }, (_, j) => {
        const t = j / 11;
        return [...pt(t, .021), lip * (.81 + .61 * Math.sin(t * Math.PI)) * (j === 11 ? .27 : 1), lip * 1.56];
      }),
      s === 1 ? 132 : 159,
      1,
      .74,
    );
    r.stroke(jaw, [pt(0, .112), pt(.33, .142), pt(.67, .142), pt(1, .109)], .012, 219);
    const count = a ? 23 : 8;
    for (let k = 0; k < count; k++) {
      const t = .18 + .824 * (k + .32 * (s + 1)) / count;
      const [x, y, z] = pt(t, lip * .77);
      const d = (a ? .50 : .277) * (.64 + .34 * Math.sin(k * 27) ** 2) * Math.min(.99, t * 1.94) *
        Math.min(m.gape, 1);
      r.tube(
        jaw,
        [
          [x, y, z, .002],
          [x - .014, y - s * lip * .76, z + .038, .018],
          [x - .029, y - s * (d * .55), z + .054, .011],
          [
            x - .08,
            y - s * d,
            z + .048,
            .0003,
          ],
        ],
        231,
        0,
        .16,
        .4,
      );
    }
  }
  if (a) {
    eye(r, root, [.306, .596, .504], .107, "round", m.lid);
    r.tube(
      root,
      [[-.144, .75, 0, .101], [.054, 1.31, 0, .058], [.626, 1.532, .06, .031], [1.098, 1.272, .141, .024], [
        1.203,
        .966,
        .169,
        .029,
      ]],
      163,
      0,
      .64,
    );
    if (m.lamp) r.light(root, [1.21, .946, .17], .154, 1.42);
    else r.ball(root, [1.21, .946, .17], [.127, .134, .127], 94);
  } else {
    eye(r, root, [hinge + length * .417, .058 + top(.42), .286], .098, "round", m.lid);
    if (l) {
      const cord = r.pivot(jaw, length * .93, bottom(.93), 0);
      r.tube(cord, [[0, 0, 0, .032], [.112, -.153, 0, .02], [.361, -.129, 0, .015], [.431, .072, 0, .012]], 172, 0, .4);
      if (m.lamp) r.light(cord, [.431, .072, 0], .061, 1.68);
      r.sway(cord, .136);
    }
  }
}
