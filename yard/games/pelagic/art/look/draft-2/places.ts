import { remains } from "./remains.ts";
import { chart } from "./chart.ts";
import * as T from "three";
import { type Brush, type Place, theme } from "./water.ts";
import { forms, random, type Rig } from "./forms.ts";
import { geology } from "./rock.ts";
import type { Optics } from "./engraving.ts";

function fan(r: Rig, x: number, y: number, z: number, length: number, seed: number) {
  const rand = random(seed);
  function branch(a: number, b: number, angle: number, len: number, level: number) {
    const u = a + Math.sin(angle) * len, v = b + Math.cos(angle) * len;
    r.tube(
      r.root,
      [[a, b, z, len * .062], [(a + u) * .5 + .094 * len, (b + v) * .5, z + len * .066, len * .057], [
        u,
        v,
        z,
        len * .021,
      ]],
      119,
      0,
      .17,
      .38,
    );
    if (level) {
      branch(u, v, angle + .43 + rand() * .27, len * (.57 + rand() * .24), level - 1);
      branch(u, v, angle - .37 - rand() * .31, len * (.63 + rand() * .17), level - 1);
      if (rand() < .37) branch(u, v, angle - .12, len * .76, level - 1);
    } else if (rand() < .17) r.light(r.root, [u, v, z], length * .029, .72);
  }
  for (let k = -1; k < 2; k++) branch(x, y, k * .63 + .08, length * (1 + rand() * .27), 4);
}

// Distant animals use low-poly linked silhouettes. Each school draws in two instanced calls.
function school(r: Rig, x: number, y: number, w: number, count: number) {
  const rand = random(441);
  const shape = new T.SphereGeometry(1, 9, 6), fin = new T.ConeGeometry(1, 2, 5);
  const wash = new T.MeshBasicMaterial({ color: 0x3b4144, transparent: true, opacity: .32, depthWrite: false });
  const bodies = new T.InstancedMesh(shape, wash, count), tails = new T.InstancedMesh(fin, wash, count);
  const obj = new T.Object3D();
  for (let j = 0; j < count; j++) {
    const t = rand(), f = (.24 + rand() * .77) * w * .019;
    const u = x + t * w, v = y + Math.sin(t * 6) * w * .047 + (rand() - .5) * w * .19 * Math.sin(t * 3.14159);
    const a = .26 * Math.cos(t * 6) + .11 * rand();
    obj.position.set(u, v, -1340 - 71 * rand());
    obj.scale.set(f, f * .26, f * .17);
    obj.rotation.z = a;
    obj.updateMatrix();
    bodies.setMatrixAt(j, obj.matrix);
    obj.position.x -= f * 1.11;
    obj.position.y -= f * 1.11 * a;
    obj.scale.set(f * .38, f * .42, f * .092);
    obj.rotation.z = a - 1.57;
    obj.updateMatrix();
    tails.setMatrixAt(j, obj.matrix);
  }
  r.root.add(bodies, tails);
}

export function jelly(r: Rig, x: number, y: number, z: number, s: number) {
  const g = r.pivot(r.root, x, y, z);
  g.scale.setScalar(s);
  g.rotation.z = .34;
  r.tube(
    g,
    [[0, -.03, 0, .009], [0, .033, 0, .46], [0, .26, 0, .389], [0, .413, 0, .21], [0, .45, 0, .003]],
    132,
    1,
    .44,
  );
  for (let j = 0; j <= 12; j++) {
    const a = (j - 6) * .069;
    const thread = r.tube(
      g,
      Array.from(
        { length: 11 },
        (
          _,
          i,
        ) => [
          a + .062 * Math.sin(i + j * 3) - i * i * .001,
          -i * (.09 + .063 * Math.sin(j) ** 2),
          .23 * Math.cos(j),
          .011 - .00084 * i,
        ],
      ),
      174,
      0,
      0,
      .41,
    );
    r.sway(thread, .058, j * .13);
    r.light(g, [a, 0, .43 * Math.sqrt(1 - (a / .448) ** 2)], .027, .94);
  }
}

export function placeForms(place: Place, o: Optics, c: Brush, card = false, sand = false) {
  const sx = o.w / 1920, sy = o.h / 1080, rand = random(799), { white } = theme(place);
  const { rock, mesh } = geology(o, place === "route"),
    set = forms({ ...o, thickness: Math.max(.46, sy), rim: .15 }, false);
  const stone = (x: number, y: number, z: number, w: number, h: number, tone: number, fog: number, vent = false) =>
    rock(x * sx, y * sy, z, w * sx, h * sy, w * sy * .47, tone, fog, vent);
  const plain = place === "bottom" || place === "boss", shelf = place === "shelf", canyon = place === "canyon";
  if (!plain && !white) {
    school(set, 520 * sx, 813 * sy, 647 * sx, 68);
    school(set, 1410 * sx, 929 * sy, 563 * sx, 52);
    if (shelf) school(set, 1142 * sx, 339 * sy, 403 * sx, 29);
  }
  if (place === "route") {
    // A cutaway of the continental slope, with a lip for each den.
    for (let j = 0; j < 13; j++) {
      const y = j * 83, edge = 864 + .469 * y - 171 * Math.exp(-((y - 440) ** 2) / 17800);
      for (let tier = 0; tier < 4; tier++) {
        for (let x = edge - tier * 55; x >= -260; x -= 269 + rand() * 111) {
          const w = 135 + rand() * 158;
          stone(
            x - w,
            y + 127 + rand() * 82,
            -1060 + tier * 128,
            w,
            174 + rand() * 179,
            90 + tier * 10 + rand() * 29,
            .74 - tier * .18,
          );
        }
      }
    }
    for (const site of chart.flat()) {
      const { x, y, kind, shut } = site;
      if (kind === "Unknown" || kind === "Boss") continue;
      stone(x - 16, y + 51, -181, 102 + rand() * 53, 39, shut ? 117 : 156, .14);
      stone(x - 73, y + 32, -207, 49 + rand() * 52, 81, 104, .26);
      stone(x + 43, y + 42, -211, 71, 75, 124, .31);
      stone(x - 42, y - 11, -198, 88, 26, 116, .24);
    }
    for (let j = 0; j < 7; j++) {
      const y = 1080 - j * 126;
      fan(set, (85 + rand() * 115) * sx, (1080 - y) * sy, -40, sy * (45 + rand() * 30), 399 + j);
    }
  }
  if (plain) {
    remains(set, 316 * sx, 684 * sy, .91 * sx, sy);
    remains(set, 1662 * sx, 682 * sy, -.846 * sx, .95 * sy);
    for (let i = 0; i < 46; i++) {
      const x = rand() * 1940, y = 385 + rand() * 73;
      stone(x, y, -1250, 39 + rand() * 98, 35 + rand() * 108, 109, .84);
    }
    c.save();
    c.scale(sx, sy);
    for (
      const [x, y, h, b] of [[169, 496, 322, 1], [447, 406, 115, .47], [1820, 431, 226, .79], [
        1534,
        431,
        109,
        .43,
      ]] as const
    ) {
      for (let j = 0; j < 7; j++) {
        const a = x + (rand() - .5) * 215 * b, d = h * (j === 0 ? 1 : rand() * .75 + .17);
        const fog = j === 0 ? .13 : .36;
        stone(a, y, -900 - j * 12, (27 + rand() * 24) * b, d, 83, fog, true);
        stone(a, y + 12, -864 + j * 7, 33 + rand() * 48, 17 + rand() * 58, 127, .25);
        c.beginPath();
        c.ellipse(a, y, 86 * b, 7 * b, -.007, 0, 6.284);
        c.fillStyle = "#45405216";
        c.fill();
        for (let i = 0; i < 8; i++) {
          const k = a + rand() * 41 * b - 21 * b;
          c.beginPath();
          c.strokeStyle = i % 2 ? "#e7e4ca96" : "#aba99094";
          c.lineWidth = .86 + rand() * 1.9;
          for (let m = 0; m < 115; m += 3) {
            c.lineTo(k + Math.sin(m * .09 + i * .38) * m * .084, y - d + 7 - m * 1.62);
          }
          c.stroke();
        }
      }
    }
    c.restore();
    for (let j = 0; j < 38; j++) {
      const x = rand() * 1950;
      stone(x, 1080 + rand() * 32, -210 + rand() * 154, 23 + rand() * 133, 31 + rand() * 118, 139, .17);
    }
  } else if (place !== "route") {
    // Recession of the continental slope, the last ledge and the two walls of the canyon.
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 13; k++) {
        const y = k * 101;
        const boundary = sand ? -292 : shelf ? 160 + y * .31 : canyon ? 285 + y * .62 : 253 - y * .102;
        const a = boundary - 143 * j + rand() * 103;
        const fog = .79 - .24 * j;
        stone(a - 267, y + 128, -1260 + 245 * j, 255 + rand() * 60, 274 + rand() * 342, white ? 79 : 94, fog);
        if (white) {
          stone(
            1980 - (canyon ? .51 : .1) * y + 229 + j * 104,
            y + 152,
            -1110 + 205 * j,
            362,
            364 + rand() * 271,
            82,
            fog,
          );
        }
      }
    }
    if (white && !canyon && !card) {
      // Siphonophore, a travelling chain of bells and fine fishing threads.
      const colony = set.pivot(set.root, 0, 0, -502);
      for (let j = 0; j < 37; j++) {
        const u = j / 36, x = (813 + 479 * u) * sx, y = (1075 - 154 * Math.sin(u * 2.9) - u * 128) * sy;
        const size = (6 + 10 * Math.sin(3.14 * u)) * sy;
        set.ball(colony, [x, y, 0], [size * .79, size, size * .5], 108, 1, .33, -.32);
        set.light(colony, [x, y - size * .39, size * .49], size * .217, .8);
        if (j % 2 === 0) {
          set.stroke(
            colony,
            [[x, y, 0], [x - size, y - 29 * sy, 0], [x - 9 * sy, y - 75 * sy, 0], [
              x + 13 * sy,
              y - (83 + rand() * 64) * sy,
              0,
            ]],
            .64 * sy,
            153,
          );
        }
      }
      jelly(set, 1664 * sx, 910 * sy, -341, 187 * sy);
      jelly(set, 1413 * sx, 914 * sy, -401, 86 * sy);
      jelly(set, 558 * sx, 816 * sy, -331, 107 * sy);
    }
    if (sand) {
      for (let i = 0; i < 24; i++) {
        stone(rand() * 779, 1500, -428, 218, 571 + rand() * 69, 109 + rand() * 36, .03);
      }
      for (let i = 0; i < 8; i++) stone(rand() * 376, 835, -629, 474 + rand() * 32, 399, 94, .17);
      sandShelf(set, sx, sy);
    } else if (shelf || canyon) {
      const y = canyon ? 425 : 850;
      for (let i = 0; i < 16; i++) {
        const x = rand() * 592;
        stone(x, y + 776, -337, 196 + rand() * 240, 732 + rand() * 88, 106, .06);
      }
      stone(188, y + 154, -224, 525, 202, shelf ? 211 : 97, 0);
      stone(395, y + 156, -192, 346, 178, shelf ? 216 : 116, .04);
      if (shelf) {
        stone(72, y - 46, -166, 199, 362, 126, .15);
        stone(68, y - 324, -161, 382, 132, 108, .04);
        stone(84, y - 366, -123, 406, 119, 175, .067);
        stone(238, y + 66, -23, 531, 105, 222, .02);
        stone(84, y + 94, -17, 361, 97, 213, .02);
      }
      fan(set, 99 * sx, (1103 - y) * sy, -20, 83 * sy, 42);
      fan(set, 579 * sx, (1051 - y) * sy, -107, 56 * sy, 68);
    }
    if (!shelf && !canyon) {
      for (const f of [-1, 1]) {
        const x = f < 0 ? 0 : 1920;
        for (let i = 0; i < 13; i++) {
          stone(x - f * rand() * 316, 1213, -312 + i * 15, 95 + rand() * 163, 183 + rand() * 166, 89, .07);
        }
        fan(set, (x - f * 83) * sx, 67 * sy, -7, (f < 0 ? 66 : 70) * sy, 211 + f);
        fan(set, (x - f * 253) * sx, 50 * sy, -9, 48 * sy, 137 + f);
      }
    }
  }
  set.root.add(mesh());
  return set;
}

// Foreshortened sandbeds break at the lip. The middle stratum has
// weathered out, leaving the gang a long recess under the sand.
function sandShelf(r: Rig, sx: number, sy: number) {
  const g = r.pivot(r.root, 0, 0, -319);
  g.scale.set(sx, sy, sx);
  const rand = random(443);
  function bed(y: number, length: number, thick: number, tone: number, top = false) {
    const strata = new T.Shape();
    strata.moveTo(-20, y);
    for (let j = 0; j <= 80; j++) {
      const t = j / 80;
      strata.lineTo(length * t, y + 4 * Math.sin(t * 17) + rand() * (top ? 3 : 8) - 16 * t ** 7);
    }
    strata.lineTo(length + 9, y - thick * .66);
    for (let j = 60; j >= 0; j--) {
      const t = j / 60;
      strata.lineTo(length * t, y - thick + Math.sin(t * 28) * 5 - rand() * 8);
    }
    strata.lineTo(-20, y - thick);
    const stone = new T.ExtrudeGeometry(strata, { depth: 53, bevelSegments: 3, bevelSize: 6, bevelThickness: 4 });
    const uv = stone.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / length, uv.getY(i) / 140);
    const block = r.add(g, stone, tone, 0, .61);
    block.position.z = rand() * 10;
    return block;
  }
  bed(518, 905, 42, 95);
  bed(552, 952, 48, 131);
  bed(601, 929, 56, 158);
  bed(666, 999, 73, 187);
  bed(730, 992, 88, 213, true);
  bed(162, 1005, 67, 127);
  bed(209, 1039, 55, 175);
  bed(257, 1062, 66, 213, true);
  // Beds are cut by short, broken furrows that thicken below the lip.
  for (const [base, length, tone] of [[572, 882, 104], [611, 963, 152], [668, 915, 191], [137, 978, 91]] as const) {
    for (let j = 0; j < 84; j++) {
      const x = rand() * length, y = base + rand() * 30 + Math.sin(x * .02) * 2;
      const d = (length + 47 - x) * (.08 + .23 * rand());
      r.stroke(
        g,
        [[x, y, 87], [x + .33 * d, y + rand() * 5, 87], [x + .72 * d, y - 1 - rand() * 3, 87], [x + d, y, 87]],
        .38 + .78 * rand(),
        j % 4 ? tone : tone + 52,
      );
    }
  }
  for (let i = 0; i < 878; i++) {
    const x = rand() * 955, y = rand() * 54 + (i % 3 ? 664 : 199), k = rand() * 3.2 + .73;
    r.ball(g, [x, y, 88], [k * 2.92, k * .39, .7], i % 3 ? 191 : 233, 9, 0);
  }
  fan(r, 164 * sx, 249 * sy, -76, 76 * sy, 435);
  fan(r, 922 * sx, 232 * sy, -77, 38 * sy, 728);
}
