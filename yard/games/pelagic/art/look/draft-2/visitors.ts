import * as T from "three";
import { Skin } from "./engraving.ts";
import { eye, type Knot, type Point, type Rig, surface } from "./forms.ts";
import type { Motion } from "./motion.ts";

// A common eight-gored web. It hangs below the eyes, or folds back
// over the mantle with the cirri on the outside.
export function agnes(r: Rig, m: Motion) {
  const { root } = r, hide = m.pose === "hide" || m.pose === "leave" || m.pose === "defeat";
  const head = r.pivot(root, 0, .028, 0);
  r.ball(head, [0, .42, 0], [.49, .631, .438], 103, Skin.wine, .96, .063);
  r.ball(head, [0, .096, .007], [.533, .331, .451], 94, Skin.wine, .71);
  for (const s of [-1, 1]) {
    const fin = r.pivot(head, .32 * s, .751, -.06);
    r.fin(
      fin,
      [0, 0, 0],
      [
        [0, .021, 0],
        [.108 * s, .254, -.03],
        [.344 * s, .359, -.057],
        [.413 * s, .216, -.014],
        [.314 * s, .034, 0],
        [.09 * s, -.117, .026],
      ],
      119,
      .077,
      9,
    );
    fin.rotation.z = s * (hide ? 1.03 : .12);
    r.sway(fin, .183, s * 1.83, 2.56);
    if (!hide) {
      const lens = eye(r, head, [s * .283, .193, .337], .232, "squid", m.lid, true);
      lens.rotation.z = s * .123;
      r.stroke(head, [[s * .343, -.06, .426], [s * .253, -.086, .467], [s * .089, -.036, .476]], .009, 199);
    }
  }
  const web = r.pivot(root, 0, -.137, .012);
  const point = (t: number, i: number): Point => {
    const a = (i - .29) * Math.PI / 4;
    const seam = Math.cos(i * Math.PI * 2);
    const bite = Math.max(0, 1 - Math.abs(i - 1.57) / .389);
    const tear = (Math.sqrt(bite) * .287 + .036 * Math.sin(47 * i) * Math.sqrt(bite)) * t ** 5;
    let y, radius;
    if (hide) {
      radius = .231 + .579 * Math.sin(3.048 * t) + .03 * seam - .24 * tear;
      y = -.24 + 1.685 * t + .07 * seam * t - tear;
    } else {
      radius = .37 + (.555 + .126 * m.reach) * t + .047 * seam * t - .65 * tear;
      y = .149 - t * (.965 + .143 * seam + .059 * Math.cos(a * 3)) + .024 * Math.sin(8 * t) + tear;
    }
    return [Math.sin(a) * radius, y, Math.cos(a) * radius * .82];
  };
  const geo = surface(42, 240, (u, v) => new T.Vector3(...point(u, v * 8)));
  const cloak = r.add(web, geo, hide ? 124 : 98, Skin.wine, 0);
  cloak.material.side = T.DoubleSide;
  for (let i = 0; i < 8; i++) {
    const border: Knot[] = Array.from({ length: 33 }, (_, j) => [...point(1, i + j / 32), .012]);
    r.tube(web, border, 164, Skin.wine, .55, .47);
    const ridge: Knot[] = Array.from({ length: 12 }, (_, j) => [...point(j / 11, i), .057 - .033 * j / 11]);
    const [x, y, z] = point(1, i);
    if (hide) ridge.push([x * .81, y + .06, z * .83, .014], [x * .487, y + .086, z * .79, .002]);
    else {ridge.push([x * 1.075, y - .089, z, .022], [x * 1.132, y - .092, z * .958, .013], [
        x * 1.145,
        y - .026,
        z * .894,
        .002,
      ]);}
    r.tube(web, ridge, hide ? 158 : 123, Skin.wine, .61, .86);
    if (hide) {
      for (let j = 0; j < 10; j++) {
        const t = .126 + .083 * j;
        const [a, b, c] = point(t, i), k = 1.213 + .069 * Math.cos(7 * t);
        r.tube(
          web,
          [[a, b, c, .032], [a * k, b + .027, c * k, .024], [a * (k + .076), b + .103, c * (k + .11), .002]],
          179,
          0,
          .26,
          .62,
        );
      }
    }
  }
  if (hide) {
    r.ball(web, [0, -.146, 0], [.273, .148, .196], 98, Skin.wine, .61);
    r.ball(web, [0, 1.321, 0], [.255, .139, .212], 109, Skin.wine, .72);
  }
  r.ticks.push((t) => {
    web.scale.y = 1 + .027 * Math.sin(t * 2.14);
    web.scale.x = 1 - .026 * Math.sin(t * 2.14);
  });
  r.sway(web, .062);
}

// A Great Eye. The great mantle recedes in Z, behind the single
// arm that slides back under it. The lid covers the entire lens.
export function giant(r: Rig, m: Motion) {
  const { root } = r, closed = m.lid >= .97;
  const arm = r.pivot(root, .487, -.188, .017);
  const retreat = m.pose === "leave";
  for (const s of [-1, 1]) {
    r.fin(
      root,
      [-1.82, .19, -.283],
      [[-2.845, .36, -.74], [-2.455, .31 + s * .33, -.582], [-2.062, .237 + s * .521, -.48], [
        -1.762,
        .144 + s * .404,
        -.312,
      ], [-1.846, .146 + s * .22, -.339]],
      139,
      .087,
      12,
    );
  }
  r.tube(
    root,
    [
      [-2.87, .36, -.71, .003],
      [-2.363, .32, -.559, .218],
      [-1.749, .191, -.35, .368],
      [-1.16, .112, -.162, .536],
      [-.456, .025, -.099, .679],
      [.186, -.051, 0, .638],
      [.643, -.082, 0, .573],
      [.948, -.1, .033, .274],
      [1.061, -.18, .038, .002],
    ],
    184,
    Skin.ring,
    .93,
    1.4,
  );
  r.ball(root, [.291, -.053, .418], [.994, .908, .563], 119, 0, 1);
  if (!closed) {
    const orb = r.pivot(root, .291, -.052, .712);
    orb.scale.y = 1 - m.lid;
    r.ball(orb, [0, 0, .108], [.865, .822, .521], 75, 0, .81);
    r.ball(orb, [.015, -.011, .169], [.791, .756, .505], 200, 0, .35);
    for (let i = 0; i < 118; i++) {
      const a = i * .05324, x = Math.cos(a), y = Math.sin(a);
      const inner = .434 + .054 * Math.sin(i * 33.2);
      r.stroke(
        orb,
        [[x * inner, y * inner, .604], [x * .605, y * .605, .526], [x * .719, y * .682, .339]],
        .008,
        i % 3 ? 118 : 229,
      );
    }
    r.ball(orb, [.043, -.026, .509], [.492, .482, .253], 54, Skin.flat, 0);
    r.ball(orb, [.214, .211, .731], [.112, .102, .034], 236, Skin.flat, 0);
    r.ball(orb, [.034, .324, .712], [.045, .044, .029], 214, Skin.glow, 0);
    r.stroke(orb, [[-.39, .078, .712], [-.33, -.198, .718], [-.19, -.342, .723], [.137, -.428, .711]], .018, 158);
    r.ticks.push((t) => orb.scale.y = (1 - m.lid) * (.989 + .011 * Math.cos(t * 1.8)));
  }
  for (const s of [-1, 1]) {
    const arc: Knot[] = Array.from({ length: 19 }, (_, j) => {
      const v = (j - 9) / 9, b = Math.sin(j * Math.PI / 18);
      return [
        .292 + .997 * v,
        -.081 + (closed ? -.147 * b + s * .047 * b : .883 * s * b ** .677),
        closed ? .548 + .442 * b ** .58 : .546 + .125 * b,
        .008 + .092 * b,
      ];
    });
    r.tube(root, arc, s === 1 ? 156 : 98, Skin.ring, .61, .81);
    if (closed && s === 1) r.stroke(root, arc.map(([x, y, z]) => [x, y - .053, z + .093]), .024, 59);
  }
  const l = retreat ? -.794 : .14 + m.reach;
  const knots: Knot[] = [
    [0, 0, 0, .11],
    [.421, -.047, 0, .189],
    [.871, -.347, .112, .138],
    [1.217 + l * .33, -.888, .218, .111],
    [.823 + l, -1.271, .297, .101],
    [.061 + l, -1.337, .306, .081],
    [-.801 + l, -1.123, .316, .068],
    [-1.442 + l, -1.294, .382, .054],
    [-1.931 + l, -1.716, .397, .039],
    [-2.438 + l, -1.81, .442, .026],
    [-2.695 + l, -1.687, .423, .011],
    [-2.737 + l, -1.563, .425, .001],
  ];
  r.tube(arm, knots, 156, 0, .86, 1.24);
  const path = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)), false, "catmullrom", .48);
  for (let j = 0; j < 37; j++) {
    const t = .14 + .754 * j / 37, p = path.getPoint(t), v = path.getTangent(t);
    const d = .128 * (1 - t) + .013;
    const x = p.x + v.y * d * .72, y = p.y - v.x * d * .72;
    r.ball(arm, [x, y, p.z + d * .74], [d * .351, d * .345, d * .283], 211, 0, .173);
    r.ball(arm, [x, y, p.z + d * .986], [d * .205, d * .186, d * .079], 69, Skin.flat, 0);
  }
  r.sway(arm, retreat ? -.24 : .045);
}
