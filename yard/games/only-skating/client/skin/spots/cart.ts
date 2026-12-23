// The Play: players who cannot be walked out on have wheeled their cart down into a swimming pool with no water in it, and let
// its side down for a stage. At the back of that stage stands their sea: three sawn rows of it in slots, worked by a crank.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, Made, Move, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

const disc = (parent: Group, dye: number, x: number, y: number, z: number, radius: number, thickness = 3, segments = 20): ReturnType<typeof plate> => {
  const points: [number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const a = i * Math.PI * 2 / segments;
    points.push([x + Math.cos(a) * radius, y + Math.sin(a) * radius]);
  }
  return plate(parent, dye, points, z, thickness, 0);
};

const BREAKER = [[0, .1], [.2, .22], [.38, .48], [.5, .78], [.62, .95], [.78, 1], [.93, .9], [.99, .7], [.95, .55], [.9, .66], [.8, .7], [.72, .6], [.7, .42], [.78, .22], [1, .1]] as const;
/** A thing cut out of board so thin that nobody sees its edge: a painted line, a face, a coat in the dark. */
const sheet = (parent: Group, dye: number, points: readonly XY[], z: number) => mesh(parent, dye, new T.ShapeGeometry(new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)))), 0, 0, z);

/** One row of the sea: `n` breakers side by side, sawn out in one piece, and behind them the same cut a hand higher, left pale: its crest. */
function waveRow(parent: Group, dye: number, n: number, wide: number, low: number, belly?: number): void {
  const row = (dx: number, dy: number): XY[] => [
    ...Array.from({ length: n }, (_, i) => BREAKER.map(([px, py]): XY => [(i - n / 2 + px) * wide + dx, low + py * wide * .68 + dy])).flat(),
    [n / 2 * wide + dx, low - 80], [-n / 2 * wide + dx, low - 80],
  ];
  sheet(parent, P.linen, row(-3, 6), -4);
  plate(parent, dye, row(0, 0), 0, 8, 0);
  if (belly !== undefined) for (let i = 0; i < n; i++) {
    const at = (i - n / 2) * wide;
    sheet(parent, belly, [[at + wide * .16, low - 4], [at + wide * .5, low + wide * .26], [at + wide * .6, low + wide * .25], [at + wide * .5, low - 2]], 10);
  }
}

function hoop(parent: Group, dye: number, x: number, y: number, z: number, outer: number, inner: number, thickness: number): void {
  const shape = new T.Shape();
  for (let i = 0; i <= 24; i++) {
    const a = i * Math.PI * 2 / 24, px = Math.cos(a) * outer, py = Math.sin(a) * outer;
    if (i === 0) shape.moveTo(px, py); else shape.lineTo(px, py);
  }
  const hole = new T.Path();
  for (let i = 24; i >= 0; i--) {
    const a = i * Math.PI * 2 / 24, px = Math.cos(a) * inner, py = Math.sin(a) * inner;
    if (i === 24) hole.moveTo(px, py); else hole.lineTo(px, py);
  }
  shape.holes.push(hole);
  mesh(parent, dye, new T.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }), x, y, z);
}

function cartWheel(parent: Group): void {
  disc(parent, P.shadow, 0, 0, -8, 69, 6);
  hoop(parent, P.rubbed, 0, 0, 9, 62, 48, 8);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 2 / 10;
    rod(parent, P.bark, [0, 0, 14], [Math.cos(a) * 53, Math.sin(a) * 53, 14], 3, 3, 7);
  }
  disc(parent, P.iron, 0, 0, 20, 14, 7);
}

function tileDigit(parent: Group, n: '3' | '5', x: number, y: number): void {
  const c = P.steps, w = 34, h = 10;
  if (n === '3') {
    box(parent, c, x + 17, y + 30, 8, w, h, 6);
    box(parent, c, x + 17, y - 30, 8, w, h, 6);
    box(parent, c, x + 17, y, 8, w, h, 6);
    box(parent, c, x + 39, y + 15, 8, h, 50, 6);
    box(parent, c, x - 5, y - 15, 8, h, 50, 6);
  } else {
    box(parent, c, x + 17, y + 30, 8, w, h, 6);
    box(parent, c, x - 5, y, 8, h, 50, 6);
    box(parent, c, x + 17, y, 8, w, h, 6);
    box(parent, c, x + 39, y - 30, 8, h, 50, 6);
    box(parent, c, x + 17, y - 30, 8, w, h, 6);
  }
}

/** Somebody watching, from the front, cut off at the lap: `by` is what sort of hat, `mask` a pale half face with two holes. */
function watcher(parent: Group, x: number, head: number, coat: number, by: number, mask: number | null, lean = 0): void {
  const at = (points: readonly (readonly [number, number])[]): XY[] => points.map(([a, b]) => [x + a + lean * (b + 90) / 90, head + b]);
  sheet(parent, coat, at([[-46, -100], [-50, -66], [-42, -36], [-24, -24], [-10, -18], [10, -18], [24, -24], [42, -36], [50, -66], [46, -100]]), 0);
  sheet(parent, P.linen, at([[-13, -30], [0, -40], [13, -30], [11, -17], [-11, -17]]), 3);
  sheet(parent, P.hide, at([[-11, -20], [-19, -6], [-18, 10], [-9, 20], [9, 20], [18, 10], [19, -6], [11, -20]]), 6);
  if (mask !== null) {
    sheet(parent, mask, at([[-19, 9], [19, 9], [17, -5], [6, -8], [0, -3], [-6, -8], [-17, -5]]), 9);
    for (const e of [-8, 8]) sheet(parent, P.shadow, at([[e - 4, 0], [e, 4], [e + 4, 0], [e, -3]]), 11);
  }
  const hats: readonly (readonly (readonly [number, number])[])[] = [
    [[-30, 14], [30, 14], [30, 19], [18, 20], [21, 58], [-15, 62], [-18, 20], [-30, 19]],
    [[-42, 20], [-10, 13], [10, 13], [42, 20], [16, 34], [3, 44], [-14, 33]],
    [[-25, 6], [-24, 26], [-8, 38], [10, 38], [25, 26], [25, 6], [17, 14], [-17, 14]],
    [[-18, 14], [18, 14], [22, 36], [10, 24], [0, 40], [-10, 24], [-22, 36]],
  ];
  const hat = hats[by];
  if (hat !== undefined) sheet(parent, by === 3 ? P.ochre : P.tomb, at(hat), 12);
}

/** Those who came to see it, on benches on the pool's floor: in the gaps between the players, not in rows. One has gone to sleep on the next. One left his coat. */
function audienceRow(parent: Group): void {
  const coats = [P.horn, P.purple, P.clay, P.dusk];
  ([[-505, -56, 1, P.aged], [-425, -44, 0, null], [-142, -62, 2, null], [-72, -46, 0, P.aged], [0, -58, 1, P.ash], [78, -50, 4, null], [150, -60, 3, P.aged], [236, -72, 2, null, 24], [292, -48, 0, P.ash], [545, -54, 1, P.aged]] as const)
    .forEach(([x, head, by, mask, lean], i) => watcher(parent, x, head, coats[i % 4]!, by, mask, lean));
  sheet(parent, P.scrap, [[-390, -70], [-340, -66], [-330, -100], [-338, -150], [-392, -150]], 4);
  for (const [a, b] of [[-560, -330], [-190, 330], [490, 600]] as const) {
    box(parent, P.bark, (a + b) / 2, -146, 16, b - a, 18, 8);
    box(parent, P.shadow, (a + b) / 2, -178, 14, b - a, 30, 6);
  }
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 40] },
  build(k: Kit) {
    const { deck, x, y, hero, floor, r } = k;
    const top = y(hero.y), walk = y(floor), again = k.id === 'cart-again';

    k.ground(-.08, 1.06, floor, P.tile, P.rubbed);
    for (let row = 0; row < 2; row++) {
      for (let i = 0, u = .445; u < 1; i++, u += .017) {
        if (i % 13 === 5) continue;
        box(deck, [P.steps, P.slate, P.dome][(i + row) % 3]!, x(u), walk - 18 - row * 34, 5, 30, 30, 12, 1, row ? .008 : -.008);
      }
    }
    for (let u = -.03, i = 0; u < 1.03; u += .073, i++) {
      if (i % 5 === 2) continue;
      box(deck, P.shadow, x(u), walk - 23, -2, 6, 6, 8);
    }
    for (const u of [.47, .63, .81, .96]) {
      box(deck, P.shadow, x(u), walk - 112, -4, 9, 224, 8);
    }
    for (const [u, v, tilt] of [[.58, .704, -.22], [.61, .695, .16], [.65, .711, -.08]] as const) {
      plate(deck, P.bark, [[x(u) - 9, y(v)], [x(u) + 8, y(v) + 4], [x(u) + 3, y(v) + 15], [x(u) - 12, y(v) + 9]], 12, 2, .5).rotation.z = tilt;
    }
    const drainX = x(.77), drainY = walk - 18;
    box(deck, P.shadow, drainX, drainY, 14, 70, 25, 5, 3);
    for (let i = -2; i <= 2; i++) box(deck, P.iron, drainX + i * 11, drainY, 20, 4, 22, 5);

    const boardA = x(-.05), boardB = x(.30), boardMid = (boardA + boardB) / 2;
    box(deck, P.bark, boardMid, top - 23, 10, boardB - boardA, 46, 52, 3, -.018);
    box(deck, P.scrap, boardMid, top - 5, 30, boardB - boardA + 8, 8, 19, 2, -.018);
    box(deck, P.rubbed, boardMid, top - 1, 37, boardB - boardA - 15, 3, 9);
    box(deck, P.deep, boardMid, top - 86, -3, boardB - boardA, 126, 20);
    plate(deck, P.scrap, [[x(-.04), top - 43], [x(.08), top - 57], [x(.19), top - 49], [x(.30), top - 66], [x(.30), top - 108], [x(.19), top - 96], [x(.08), top - 111], [x(-.04), top - 98]], -1, 3, 0);
    rod(deck, P.iron, [x(-.07), top - 70, 22], [x(.02), top - 105, 22], 5);
    if (again) {
      box(deck, P.scrap, x(.18), top - 12, 42, 58, 18, 28, 3, -.22);
      box(deck, P.hide, x(.34), walk - 31, 18, 48, 54, 23, 3, .18);
      rod(deck, P.iron, [x(.28), walk - 7, 24], [x(.37), walk + 34, 24], 4);
    }
    for (const u of [.03, .085, .235, .285]) {
      disc(deck, P.rubbed, x(u), top - 19, 42, 15, 4, 10);
      disc(deck, P.wick, x(u), top - 19, 50, 5, 2, 10);
    }

    const rampEnd = .432, rampPoints: Pt[] = [];
    const rampY = (u: number) => walk + (top - walk) * Math.pow(1 - Math.max(0, (u - .30) / (rampEnd - .30)), 1.7);
    for (let i = 0; i <= 8; i++) {
      const u = .30 + (rampEnd - .30) * i / 8;
      rampPoints.push([x(u), rampY(u), 8]);
      if (i === 8) break;
      const v = .30 + (rampEnd - .30) * (i + 1) / 8;
      const a = rampY(u), b = rampY(v), w = Math.hypot(x(v) - x(u), b - a);
      box(deck, P.bark, (x(u) + x(v)) / 2, (a + b) / 2 - 12, 1, w + 8, 24, 42, 2, Math.atan2(b - a, x(v) - x(u)));
      box(deck, P.shadow, (x(u) + x(v)) / 2, (a + b) / 2 - 47, -3, w + 8, 42, 45, 1, Math.atan2(b - a, x(v) - x(u)));
    }
    cord(deck, P.iron, rampPoints, 5, false);
    cord(deck, P.rubbed, rampPoints.map(([a, b, c]) => [a, b + 6, c + 8]), 2, false);

    const wheel = k.pin(.275, .672, 3.24);
    cartWheel(wheel);
    const spare = k.pin(.045, .672, 3.24);
    cartWheel(spare);

    const wall = k.back(2.35);
    box(wall, P.shadow, 0, -132, -50, 2400, 264, 80);
    box(wall, P.steps, 0, -2, 0, 2410, 20, 60);
    // Two courses of the lord's own blue tiles under the coping, one in nine gone.
    for (const [row, gone] of [[0, 4], [1, 1]] as const) for (let i = 0, a = -1060; a < 1060; i++, a += 42) if (i % 9 !== gone) box(wall, [P.tile, P.slate, P.dome][(i + row) % 3]!, a, -32 - row * 40, -4, 36, 34, 12);
    for (const a of [-475, -208, 65, 300, 560]) box(wall, P.deep, a, -190, -6, 22, 150, 6);
    tileDigit(wall, '3', 178, -128);
    box(wall, P.steps, 234, -160, 2, 10, 10, 6);
    tileDigit(wall, '5', 258, -128);
    // The ladder down, for when there was water: its last rung is a man's height too high.
    for (const a of [330, 386]) cord(wall, P.steel, [[a, -4, -20], [a, 46, 4], [a, 52, 26], [a, 30, 40], [a, -138, 40]], 5, false);
    for (const h of [-30, -78, -126]) rod(wall, P.steel, [330, h, 40], [386, h, 40], 5);

    for (const perch of k.perches) {
      const py = y(perch.y);
      box(deck, P.hide, x(perch.x), py - 43, 4, 420, 86, 70, 4);
      box(deck, P.rubbed, x(perch.x), py - 5, 38, 432, 10, 74, 3);
      for (const dx of [-105, 105]) {
        box(deck, P.iron, x(perch.x) + dx, py - 8, 46, 12, 17, 79, 2);
        box(deck, P.rubbed, x(perch.x) + dx, py - 31, 49, 7, 38, 9, 1);
      }
      box(deck, P.scrap, x(perch.x) - 104, py + 8, 49, 9, 62, 9, 1, -.05);
      plate(deck, P.hide, [[x(perch.x) - 31, py + 7], [x(perch.x) + 17, py + 7], [x(perch.x) + 28, py - 30], [x(perch.x) + 9, py - 45], [x(perch.x) - 12, py - 33]], 52, 3, 0);
    }

    const sea = k.pin(.375, .045, 2.66);
    plate(sea, P.slate, [[-225, -2], [225, -2], [225, -560], [-225, -560]], -18, 7, 0);
    plate(sea, P.dome, [[-220, -330], [220, -330], [220, -438], [-220, -438]], -5, 3, 0);
    plate(sea, P.tile, [[-220, -440], [220, -440], [220, -558], [-220, -558]], -4, 3, 0);
    box(sea, P.shadow, 0, -330, -1, 440, 4, 8);
    box(sea, P.shadow, 0, -440, -1, 440, 4, 8);
    plate(sea, P.scrap, [[102, -205], [151, -196], [144, -160], [110, -170]], -5, 2, .5);
    box(sea, P.hide, -250, -280, 0, 30, 560, 34, 2, -.025);
    box(sea, P.hide, 250, -280, 0, 30, 560, 34, 2, .025);
    box(sea, P.scrap, 0, -7, 2, 510, 30, 42, 3, -.02);
    box(sea, P.rubbed, 0, -560, 2, 500, 20, 46, 2, -.015);
    const pelmet: [number, number][] = [[-270, 18], [270, 18], [270, -22]];
    for (let i = 6; i >= 0; i--) {
      const cx = -222 + i * 74;
      for (let j = 0; j <= 6; j++) {
        const a = Math.PI * j / 6;
        pelmet.push([cx + 37 * Math.cos(a), -22 - 18 * Math.sin(a)]);
      }
    }
    pelmet.push([-270, -22]);
    plate(sea, P.scar, pelmet, 18, 6, 0);
    const lipPelmet = pelmet.map(([px, py]) => [px, py - 10] as [number, number]);
    sheet(sea, P.lip, lipPelmet, 14);
    cord(sea, P.ochre, Array.from({ length: 8 }, (_, i): Pt => [-259 + i * 74, -40, 26]), 3, false);
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const cx = sx * (231 + i * 15), dye = i % 2 ? P.lip : P.scar;
        plate(sea, dye, [[cx - sx * 10, -28], [cx + sx * 10, -28], [cx + sx * 8, -250], [cx + sx * 14, -330], [cx - sx * 14, -330], [cx - sx * 8, -250]], 20 + i * 2, 3, 0);
      }
      cord(sea, P.hide, [[sx * 216, -248, 30], [sx * 256, -248, 30]], 3, false);
    }
    plate(sea, P.bark, [[-112, 18], [0, 44], [122, 18], [93, -2], [-91, -2]], 22, 5, 0);
    disc(sea, P.aged, 0, 10, 28, 20, 3);
    box(sea, P.shadow, -8, 14, 32, 4, 4, 4);
    box(sea, P.shadow, 9, 7, 32, 4, 4, 4, 0, -.25);
    cord(sea, P.hide, [[205, -160, 4], [225, -190, 4], [210, -226, 4]], 3, false);
    const moon = disc(sea, P.aged, -154, -92, -5, 34, 4);
    rod(sea, P.hide, [-154, 0, -2], [-154, -58, -2], 2);
    box(sea, P.tomb, -168, -103, 2, 8, 6, 5, 1, -.2);
    box(sea, P.tomb, -140, -77, 2, 8, 6, 5, 1, .2);
    for (const [sx, sy] of [[-115, -176], [0, -194], [115, -211]] as const) {
      rod(sea, P.hide, [sx, 0, -4], [sx, sy + 34, -4], 2);
      disc(sea, P.deep, sx, sy, 0, 31, 4, 16);
      hoop(sea, P.rubbed, sx, sy, 7, 31, 24, 3);
    }
    const crank = k.part(sea, 220, -300, 0);
    rod(crank, P.iron, [0, 0, 25], [0, 65, 25], 5);
    ring(crank, P.iron, 0, 0, 26, 25, 4);
    rod(crank, P.bark, [0, 0, 30], [35, -25, 30], 8);
    egg(crank, P.hide, 40, -28, 30, 12, 12, 9);

    const waves = [
      k.part(sea), k.part(sea), k.part(sea),
    ];
    waveRow(waves[0]!, P.moss, 4, 124, -392);
    waveRow(waves[1]!, P.teal, 5, 117, -458);
    waveRow(waves[2]!, P.tile, 4, 136, -532, P.stitch);
    waves[0]!.position.z = 10;
    waves[1]!.position.z = 40;
    waves[2]!.position.z = 70;
    if (again) waves.forEach((g, i) => { g.scale.y = -1; g.position.y = -540 + i * 12; });

    // The ship on its stick, between the second row and the third.
    const ship = k.part(sea, -58, -404, 56), shipAt = -404;
    plate(ship, P.bark, [[-46, 8], [-40, -26], [30, -28], [52, 2], [30, -6], [-24, -6], [-28, 22], [-44, 24]], 0, 6, 0);
    rod(ship, P.hide, [0, -10, 3], [0, 78, 3], 2.6);
    sheet(ship, P.vellum, [[-30, 62], [28, 66], [36, 40], [30, 12], [-27, 10], [-21, 36]], 8);
    sheet(ship, P.scrap, [[4, 44], [22, 46], [20, 26], [6, 26]], 10);
    sheet(ship, P.scar, [[0, 78], [30, 72], [0, 66]], 6);
    rod(ship, P.bark, [0, -26, 2], [0, -150, 2], 3);

    // What comes up when somebody goes over the side: a splash, sawn out and painted, with his tray on it and his wig.
    const splash = k.part(sea, 74, -560, 52);
    sheet(splash, P.linen, [[-84, -70], [-88, 12], [-62, -14], [-52, 52], [-28, 8], [-4, 82], [18, 10], [46, 56], [56, -12], [86, 16], [78, -70]], 0);
    plate(splash, P.stitch, [[-70, -70], [-72, -10], [-56, -26], [-46, 26], [-26, -10], [-4, 54], [16, -8], [40, 30], [50, -26], [72, -8], [66, -70]], 3, 5, 0);
    box(splash, P.nickel, 0, 88, 10, 104, 7, 26, 0, .14);
    loft(splash, P.fleece, [[92, 20, 14], [104, 30, 18], [122, 26, 16], [136, 10, 8]], 1, .1, 0, 8);
    splash.visible = false;

    const audience = k.pin(.70, .50, 2.75);
    box(audience, P.bark, 15, -145, -8, 1100, 32, 18, 2);
    audienceRow(audience);

    const tower = k.pin(.985, .50, 2.45);
    box(tower, P.deep, 40, 260, 0, 86, 760, 76, 4, -.01);
    box(tower, P.deep, 9, -94, 5, 108, 170, 88, 3, .02);
    box(tower, P.iron, -14, 620, 14, 20, 120, 24, 2);
    rod(tower, P.iron, [-14, -160, 43], [-14, 590, 43], 5);
    rod(tower, P.iron, [41, -160, 43], [41, 590, 43], 5);
    for (let yy = -160; yy < 590; yy += 55) box(tower, P.iron, 8, yy, 43, 10, 34, 20, 2);
    box(tower, P.bark, -300, 310, 22, 700, 20, 40, 3, -.018);
    box(tower, P.iron, -650, 348, 29, 24, 9, 45, 2, -.12);
    const highLegs: ReturnType<typeof rod>[] = [];
    for (const [px, mask] of [[-390, true], [-300, false], [-80, true]] as const) {
      highLegs.push(rod(tower, P.boot, [px - 14, 300, 37], [px - 14, 240, 39], 9));
      highLegs.push(rod(tower, P.boot, [px + 14, 300, 37], [px + 14, 240, 39], 9));
      plate(tower, P.dusk, [[px - 28, 320], [px - 39, 345], [px - 34, 382], [px - 20, 395], [px + 20, 395], [px + 34, 382], [px + 39, 345], [px + 28, 320]], 0, 4, 0);
      plate(tower, P.tomb, [[px - 19, 388], [px - 14, 383], [px, 381], [px + 14, 383], [px + 19, 388], [px + 16, 410], [px + 9, 418], [px - 9, 418], [px - 16, 410]], 6, 4, 0);
      if (mask) {
        disc(tower, P.aged, px - 7, 400, 15, 13, 2, 10);
        box(tower, P.shadow, px - 10, 404, 18, 3, 3, 2);
        box(tower, P.shadow, px - 3, 404, 18, 3, 3, 2);
      }
      plate(tower, P.velvet, [[px - 25, 417], [px + 25, 417], [px + 11, 445], [px - 5, 437]], 11, 3, 0);
      box(tower, P.rubbed, px, 324, 8, 45, 7, 30, 2, (r() - .5) * .08);
      if (px === -300) box(tower, P.scrap, px + 15, 380, 12, 28, 35, 22, 2, .15);
    }

    let curtain: Group | undefined;
    if (again) {
      rod(sea, P.iron, [-215, 54, 72], [218, 37, 72], 7);
      curtain = k.part(sea);
for (let i = 0; i < 9; i++) {
        const a = -234 + i * 52, foot = -528 - (i * 37) % 23;
        sheet(curtain, i % 2 ? P.lip : P.scar, [[a, 32], [a + 58, 32], [a + 62, foot + 8], [a + 34, foot - 8], [a - 4, foot]], 68 + i % 2 * 5);
      }
      box(curtain, P.scrap, -105, -234, 79, 52, 88, 12, 2, -.18);
      box(curtain, P.scrap, 86, -398, 80, 43, 70, 12, 2, .12);
      box(curtain, P.hide, -22, -514, 82, 12, 30, 12, 1, -.1);
      box(curtain, P.boot, 128, -541, 84, 46, 17, 27, 3, -.14);
      curtain.visible = false;
    }

    let waveSlides = [0, 0, 0], crankTurn = 0;
    const seaMove: Move = (t) => {
      const q = Math.max(0, Math.min(1, t));
      const phase = Math.min(1, q / .6);
      const after = Math.max(0, q - .6) / .4, lift = (peak: number, settled: number) => q < .6 ? Math.sin(phase * Math.PI / 2) * peak : settled + (peak - settled) * Math.cos(after * 4.7) * (1 - after);
      const lifts = [lift(65, 20), lift(91, 28), lift(48, 15)];
      const slides = [lift(18, 7), lift(-25, -9), lift(31, 12)];
      waveSlides = slides;
      waves.forEach((g, i) => {
        g.position.y = (again ? -540 + i * 12 : 0) + lifts[i]!;
        g.position.x = slides[i]!;
        g.rotation.z = (i === 1 ? -.02 : .015) * phase * (i % 2 ? -1 : 1);
      });
      // Up the second row, on its end at the top of it, over, and gone.
      const up = Math.min(1, q / .5), over = Math.min(1, Math.max(0, q - .5) / .22);
      ship.visible = !again && q < .72;
      ship.position.set(-58 - 34 * up + 40 * over, shipAt + 96 * up - 250 * over, 56);
      ship.rotation.z = 1.05 * up * up + .5 * over;
      crankTurn = q * 5.2;
      crank.rotation.z = crankTurn;
      const out = Math.min(1, Math.max(0, q - .36) / .14);
      splash.visible = q > .36;
      splash.position.y = -560 + 190 * out - 62 * Math.min(1, Math.max(0, q - .6) / .3);
      splash.rotation.z = q < 1 ? .1 * Math.sin(q * 17) * out : .04;
    };
    const curtainMove: Move = (t) => {
      if (curtain === undefined) return;
      seaMove(0);
      const q = Math.max(0, Math.min(1, t));
      const down = q < .5 ? q / .5 : 1;
      const bounce = q < .5 ? 0 : Math.sin((q - .5) * 12) * 18 * (1 - q);
      curtain.visible = q > 0;
      curtain.position.y = (1 - down) * 520 + bounce;
    };

    const play: Readonly<Record<string, Move>> = again ? { curtain: curtainMove } : { sea: seaMove };
    const made: Made = {
      play,
      idle(time: number) {
        const wobble = time === 0 ? 0 : .012 * Math.sin(time * 1.8);
        waves.forEach((g, i) => { g.position.x = waveSlides[i]! + (i - 1) * wobble * 100; });
        moon.rotation.z = time === 0 ? 0 : .03 * Math.sin(time * .7);
        crank.rotation.z = crankTurn + (time === 0 ? 0 : .04 * Math.sin(time * 1.1));
        highLegs.forEach((leg, i) => { leg.rotation.z = time === 0 ? 0 : .12 * Math.sin(time * 1.4 + i * 1.8); });
      },
    };
    return made;
  },
};

export default set;
