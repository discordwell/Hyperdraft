import * as T from "three";
import { Skin } from "./engraving.ts";
import { type Knot, type Point, random, type Rig } from "./forms.ts";

// A rolled carcass. The exposed throat and the sagging rostrum have separate
// profiles. Nothing on the whale is attached to an animation clock.
export function whale(r: Rig, settled: boolean) {
  const { root } = r;
  const back: Knot[] = [
    [-2.29, -.16, 0, .025],
    [-2.06, -.117, 0, .15],
    [-1.51, -.017, 0, .196],
    [-1.08, .036, 0, .26, .265],
    [-.55, .014, 0, .405, .376],
    [.03, -.065, 0, .529, .46],
    [.55, -.063, 0, .56, .491],
    [1, -.116, 0, .478, .409],
    [1.31, -.183, 0, .338, .315],
    [1.65, -.283, 0, .213, .266],
    [2.14, -.417, 0, .144, .214],
    [2.38, -.494, 0, .113, .138],
    [2.49, -.51, 0, .005],
  ];
  // Both ends sag. The narrow peduncle folds under its own weight in free fall.
  const drop = (x: number) => settled ? 0 : Math.max(0, -x - 1.14) ** 1.53 * .53;
  for (const p of back) p[1] -= drop(p[0]);
  r.tube(root, back, 93, Skin.back, 1, 1.58);
  r.fin(
    root,
    [-.95, -.1, 0],
    [
      [-.51, -.28, 0],
      [-.81, -.36, 0],
      [-1.04, -.55, 0],
      [-1.24, -.68, 0],
      [-1.184, -.475, 0],
      [-1.236, -.277, 0],
      [-1.44, -.194, 0],
    ],
    83,
    .052,
    7,
  );

  // The two flukes share a notch but fold into different planes.
  const stock = r.pivot(root, -2.03, -.131 - drop(-2.03), 0);
  stock.rotation.z = settled ? -.21 : .77;
  for (const s of [-1, 1]) {
    const spread = s > 0 ? 1 : settled ? .336 : .79;
    const edge: Point[] = [
      [.14, .079, 0],
      [-.09, .259, .095],
      [-.297, .647, .374],
      [-.598, .94, .56],
      [-.849, 1.03, .614],
      [-.713, .813, .549],
      [-.685, .547, .392],
      [-.55, .226, .235],
      [-.437, .059, .05],
      [-.516, -.012, 0],
    ];
    r.fin(stock, [.114, 0, 0], edge.map(([x, y, z]) => [x, y * spread * s, z * s]), s > 0 ? 109 : 89, .061, 11);
  }
  // A folded throat, bright where it has rolled into the surface light.
  const throat: Knot[] = [
    [-1.32, .154, 0, .01],
    [-.79, .20, .024, .168, .28],
    [-.18, .183, .04, .346, .455],
    [.466, .167, .044, .483, .516],
    [1.07, .217, .032, .433, .465],
    [1.66, .268, .02, .34, .413],
    [2.078, .24, 0, .243, .301],
    [2.316, .156, .018, .159, .18],
    [2.415, .107, 0, .005],
  ];
  r.tube(root, throat, 195, Skin.plain, .79, 1.76);
  const axis = new T.CatmullRomCurve3(throat.map(([x, y, z]) => new T.Vector3(x, y, z)), false, "catmullrom", .48);
  const section = new T.CatmullRomCurve3(
    throat.map((p) => new T.Vector3(p[3], p[4] ?? p[3], 0)),
    false,
    "catmullrom",
    .45,
  );
  function surface(u: number, angle: number, lift: number): Point {
    const a = axis.getTangent(u), b = axis.getPoint(u), s = section.getPoint(u);
    return [
      b.x - a.y * Math.cos(angle) * s.x,
      b.y + a.x * Math.cos(angle) * (s.x + lift),
      b.z + Math.sin(angle) * (s.y + lift),
    ];
  }
  for (let j = 0; j < 17; j++) {
    const groove: Point[] = [];
    for (let k = 0; k <= 22; k++) {
      const t = k / 22, u = .151 + .809 * t + .012 * j * (1 - t);
      groove.push(surface(u, .346 + .115 * j + .119 * Math.sin(Math.PI * t), .006));
    }
    r.stroke(root, groove, j % 2 ? .0045 : .009, j % 2 ? 226 : settled ? 118 : 87);
  }
  // Curved lower lip above a dark wedge of open water and a hanging comb.
  r.tube(
    root,
    [[.98, -.121, .372, .028], [1.46, -.087, .306, .063], [1.94, -.028, .233, .06], [2.31, .03, .158, .041], [
      2.4,
      .076,
      .06,
      .011,
    ]],
    157,
    0,
    .54,
  );
  r.tube(
    root,
    [[1.097, -.104, .02, .18], [1.389, -.113, .02, .158], [1.61, -.147, 0, .116], [1.726, -.175, 0, .006]],
    71,
    Skin.shadow,
    0,
  );
  for (let j = 0; j < 36; j++) {
    const t = j / 35, x = 1.49 + .89 * t, y = -.078 - .302 * t;
    r.tube(
      root,
      [[x, y - .053, .167, .017], [x + .017, y + .008, .17, .011], [
        x + .036,
        y + .056 + .039 * t + .011 * Math.cos(j * 4),
        .17,
        .002,
      ]],
      j % 2 ? 85 : 124,
      Skin.flat,
      0,
      .31,
    );
  }
  r.stroke(root, [[.846, -.198, .45], [.92, -.246, .439], [1.036, -.238, .418], [1.101, -.204, .399]], .028, 56);
  // Long, paddle-shaped pectorals with loose tips. The dorsal is the only
  // triangular projection. One paddle is stranded upright on the plain.
  const far = r.pivot(root, .488, -.084, -.28);
  far.rotation.z = settled ? 2.81 : .39;
  const near = r.pivot(root, .469, -.071, .49);
  near.rotation.z = settled ? -1.112 : -.223;
  for (const g of [near, far]) {
    const k = g === near ? 1 : -1;
    r.tube(
      g,
      [
        [.03, .093, 0, .043],
        [0, -.118, .037 * k, .142, .067],
        [-.21, -.504, .18 * k, .193, .058],
        [-.344, -.946, .276 * k, .156, .046],
        [-.371, -1.25, .346 * k, .093, .042],
        [-.457, -1.516, .412 * k, .058, .028],
        [-.505, -1.585, .44 * k, .003],
      ],
      k > 0 ? 134 : 102,
      Skin.back,
      .85,
      1.23,
    );
    if (k > 0) {
      for (let i = 0; i < 5; i++) {
        const u = (i - 2) * .046;
        r.stroke(
          g,
          [[u, -.16, .121], [u - .215, -.51, .237], [u - .348, -.96, .329], [-.37 + u * .6, -1.24, .389], [
            -.46 + u * .16,
            -1.516,
            .435,
          ]],
          .005,
          i % 2 ? 92 : 179,
        );
      }
    }
  }
  if (settled) {
    const rand = random(691);
    for (let j = 0; j < 32; j++) {
      const u = .117 + .485 * rand(), angle = .068 + 1.24 * rand() ** 2;
      for (let k = 0; k < 6; k++) {
        const p = surface(u + (rand() - .5) * .04, angle + .24 * rand(), .014);
        r.light(root, p, .014 + .029 * rand(), .71);
      }
    }
  }
}
