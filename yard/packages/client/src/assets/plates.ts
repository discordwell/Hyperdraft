// The stage plates drawn in code until the art exists (SPEC §10): one per
// district (story §3) and one per case, from its setting (settings.ts). Packet
// A's staging rule shapes every plate: the heaviest black at the edges and top,
// a lamp, and a lit back wall across the middle band where the characters
// stand, so their black shapes read. The lamp's light falls off in the skin's
// `lightFalloff` (hard bands under skin A). The plate is the stage's size,
// 1440 by 424, with the floor line at 304 and the characters' feet at 344.

import type { Inks } from "./ink.ts";
import { circle, cut, ellipse, falloff, inksFor, line, path, poly, rect, seeded, svgDoc, within } from "./ink.ts";
import type { DistrictId, Dress, Place, Setting } from "./settings.ts";
import { ACT_DISTRICT, settingOf } from "./settings.ts";

const W = 1440;
const H = 424;
const FLOOR = 304;
/** Where the characters' feet stand on a drawn plate, as a share of its height (the stage draws it so). */
export const PLATE_FEET = 344 / H;
/** How far the right edge's black may reach in: the last enemy's slot ends near x 1380 at 1440. */
const RIGHT_EDGE = 56;

type Ctx = { readonly k: Inks; readonly r: () => number; readonly lampX: number; readonly id: string };

// ---------------------------------------------------------------------------
// The light: a lit back wall and a pool on the floor, both falling off from the lamp.

function lightDefs(c: Ctx, wallTop: number): string {
  const { k, lampX } = c;
  const wall = falloff(`${c.id}-wall`, [[0.1, k.paper], [0.9, k.spot], [1, k.ink]], ` gradientUnits="userSpaceOnUse" cx="${lampX}" cy="${wallTop}" r="1200" gradientTransform="translate(${lampX} ${wallTop}) scale(1 0.45) translate(${-lampX} ${-wallTop})"`);
  const pool = falloff(`${c.id}-pool`, [[0.3, k.paper], [0.62, k.spot], [1, k.ink]], ` gradientUnits="userSpaceOnUse" cx="${lampX}" cy="${FLOOR + 50}" r="720" gradientTransform="translate(${lampX} ${FLOOR + 50}) scale(1 0.16) translate(${-lampX} ${-(FLOOR + 50)})"`);
  return `<defs>${wall}${pool}</defs>`;
}

function litWall(c: Ctx, x0: number, x1: number, top: number): string {
  return rect(x0, top, x1 - x0, FLOOR - top, `url(#${c.id}-wall)`);
}

function floorPool(c: Ctx): string {
  return rect(0, FLOOR, W, H - FLOOR, c.k.ink) + rect(0, FLOOR + 4, W, 96, `url(#${c.id}-pool)`);
}

/** A bulb on a cord from the ceiling, with its hard cone of light. */
function hangingBulb(c: Ctx, y: number): string {
  const { k, lampX: x } = c;
  return [
    line([[x, 0], [x, y - 10]], 2, k.ink),
    path(`M${x - 22} ${y} L ${x - 8} ${y - 12} L ${x + 8} ${y - 12} L ${x + 22} ${y} Z`, k.ink),
    circle([x, y + 5], 7, k.paper),
  ].join("");
}

/** A street lamp on an iron arm from the left, its head over the lamp point. */
function streetLamp(c: Ctx, postX: number, y: number): string {
  const { k, lampX: x } = c;
  return [
    rect(postX - 6, y - 14, 12, FLOOR + 30 - y, k.ink),
    path(`M${postX} ${y} C ${postX} ${y - 40} ${x - 40} ${y - 40} ${x} ${y - 18}`, "none", ` stroke="${k.ink}" stroke-width="6"`),
    path(`M${x - 26} ${y} L ${x - 10} ${y - 18} L ${x + 10} ${y - 18} L ${x + 26} ${y} Z`, k.ink),
    ellipse([x, y + 3], 16, 6, k.paper),
  ].join("");
}

/** Thin straight rain over the whole plate (outdoors only). */
function rain(c: Ctx, n: number): string {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = within(c.r, 0, W);
    const y = within(c.r, 0, H - 40);
    const len = within(c.r, 14, 30);
    out.push(`M${x.toFixed(1)} ${y.toFixed(1)} l ${(-len * 0.18).toFixed(1)} ${len.toFixed(1)}`);
  }
  return `<path d="${out.join(" ")}" stroke="${c.k.paper}" stroke-width="1.3" opacity="0.85"/>`;
}

/** Brick courses as thin ink lines on the lit wall, sparse near the lamp. */
function bricks(c: Ctx, x0: number, x1: number, top: number): string {
  const out: string[] = [];
  for (let y = top + 18, row = 0; y < FLOOR - 6; y += 18, row++) {
    if (Math.abs(y - 60) < 40 && c.r() < 0.6) continue;
    const segs = 4 + Math.floor(c.r() * 4);
    for (let s = 0; s < segs; s++) {
      const x = within(c.r, x0 + 20, x1 - 80);
      out.push(`M${x.toFixed(0)} ${y} h ${within(c.r, 30, 90).toFixed(0)}`);
      out.push(`M${(x + (row % 2 === 0 ? 18 : 40)).toFixed(0)} ${y} v 18`);
    }
  }
  return `<path d="${out.join(" ")}" stroke="${c.k.ink}" stroke-width="1.6" fill="none"/>`;
}

/** Wet cobbles: flat streaks of lamp light on the black street. */
function reflections(c: Ctx): string {
  const out: string[] = [];
  for (let i = 0; i < 26; i++) {
    const x = c.lampX + within(c.r, -620, 620);
    const y = within(c.r, FLOOR + 50, H - 8);
    const w = within(c.r, 20, 90);
    out.push(rect(x, y, w, within(c.r, 2, 4), Math.abs(x - c.lampX) < 260 ? c.k.paper : c.k.spot));
  }
  return out.join("");
}

/** Floorboards converging toward the back wall. */
function boards(c: Ctx): string {
  const out: string[] = [];
  for (let i = -8; i <= 8; i++) out.push(`M${720 + i * 90} ${FLOOR} L ${720 + i * 190} ${H}`);
  return `<path d="${out.join(" ")}" stroke="${c.k.paper}" stroke-width="1.4" opacity="0.9"/>` + line([[0, FLOOR], [W, FLOOR]], 3, c.k.ink);
}

/**
 * Side walls in perspective, from the plate's edges to the back wall. The
 * enemies stand to the right, as far as about x 1380, so the right wall is a
 * sliver and the room's dressing stands on the left, by Augie.
 */
function sideWalls(c: Ctx, inset: number, top: number): string {
  const { k } = c;
  const right = W - RIGHT_EDGE;
  return [
    poly([[0, 0], [inset, top], [inset, FLOOR], [0, H]], k.ink),
    poly([[W, 0], [right, top], [right, FLOOR], [W, H]], k.ink),
    rect(0, 0, W, top, k.ink),
    cut([[inset, top], [inset, FLOOR]], k, 2),
    cut([[right, top], [right, FLOOR]], k, 2),
  ].join("");
}

/** A tall black building at one edge, its windows and fire escape cut in paper. */
function building(c: Ctx, x0: number, x1: number, top: number): string {
  const { k } = c;
  const out = [rect(x0, top, x1 - x0, H - top, k.ink)];
  const cols = Math.max(1, Math.floor((x1 - x0 - 20) / 46));
  for (let row = 0; row < 6; row++) {
    const y = top + 24 + row * 52;
    if (y > FLOOR - 40) break;
    for (let col = 0; col < cols; col++) {
      const x = x0 + 16 + col * 46;
      const lit = c.r() < 0.18;
      out.push(rect(x, y, 22, 30, lit ? k.spot : "none", ` stroke="${k.paper}" stroke-width="1.6"`));
    }
    out.push(line([[x0, y + 40], [x1, y + 40]], 1.6, k.paper));
  }
  out.push(line([[x0 + 8, top + 60], [x1 - 8, FLOOR - 20]], 1.4, k.paper));
  return out.join("");
}

// ---------------------------------------------------------------------------
// District dressing, outdoors (story §3)

function districtDress(d: DistrictId, c: Ctx): string {
  const { k } = c;
  switch (d) {
    case "flats": {
      // The iron Kessler Viaduct overhead, a hobo jungle's fire barrel, a laundry line, the water tower.
      const deck = [rect(0, 0, W, 54, k.ink), cut([[0, 48], [W, 48]], k, 2), cut([[0, 14], [W, 14]], k, 2)];
      for (let x = 30; x < W; x += 60) deck.push(circle([x, 31], 3, k.paper), line([[x, 14], [x + 30, 48]], 1.4, k.paper), line([[x + 30, 14], [x + 60, 48]], 1.4, k.paper));
      const arch = path(`M150 ${FLOOR} L 150 120 Q 150 56 260 54 L 1280 54 Q 1384 56 1384 120 L 1384 ${FLOOR} L 1440 ${FLOOR} L 1440 0 L 100 0 L 100 ${FLOOR} Z`, k.ink);
      const rivets = [140, 180, 220, 260].map((y) => circle([124, y], 3, k.paper) + circle([1412, y], 3, k.paper)).join("");
      const tower = [rect(14, 62, 74, 70, k.ink, ` stroke="${k.paper}" stroke-width="1.6"`), line([[20, 132], [10, FLOOR]], 5, k.ink), line([[82, 132], [92, FLOOR]], 5, k.ink), cut([[14, 84], [88, 84]], k), cut([[14, 108], [88, 108]], k)].join("");
      const barrel = [rect(176, FLOOR - 36, 46, 66, k.ink), cut([[176, FLOOR - 20], [222, FLOOR - 20]], k), cut([[176, FLOOR + 10], [222, FLOOR + 10]], k), path(`M180 ${FLOOR - 36} q 6 -26 14 -8 q 6 -30 14 -4 q 8 -22 12 12 Z`, k.spot, ` stroke="${k.ink}" stroke-width="1.5"`)].join("");
      const wash = [line([[100, 74], [420, 96]], 1.4, k.ink), ...[150, 210, 290, 350].map((x, i) => poly([[x, 77 + i * 5], [x + 30, 79 + i * 5], [x + 26, 110 + i * 5], [x + 4, 108 + i * 5]], i % 2 === 0 ? k.paper : k.ink, ` stroke="${k.ink}" stroke-width="1.4"`))].join("");
      return deck.join("") + arch + rivets + tower + wash + barrel;
    }
    case "narrows": {
      // Pier Nine: a crane over the warehouses, fog lying low, pilings.
      const crane = [line([[1180, 0], [1180, 150]], 10, k.ink), line([[1180, 30], [700, 20]], 8, k.ink), line([[1180, 30], [1000, 0]], 3, k.ink), line([[760, 22], [760, 120]], 2, k.ink), rect(748, 120, 24, 14, k.ink)].join("");
      const warehouse = [rect(0, 40, 190, H, k.ink), rect(W - RIGHT_EDGE, 70, RIGHT_EDGE, H, k.ink), rect(28, 90, 130, 150, "none", ` stroke="${k.paper}" stroke-width="2"`), line([[28, 90], [158, 240]], 1.6, k.paper), line([[158, 90], [28, 240]], 1.6, k.paper)].join("");
      const fog = [path(`M0 ${FLOOR - 40} Q 240 ${FLOOR - 70} 520 ${FLOOR - 44} T 1040 ${FLOOR - 50} T 1440 ${FLOOR - 36} L 1440 ${FLOOR - 20} L 0 ${FLOOR - 18} Z`, k.paper, ` opacity="0.92"`)].join("");
      const pilings = [80, 300, 560, 860, 1140, 1380].map((x) => rect(x, H - 40, 26, 40, k.ink) + cut([[x + 6, H - 34], [x + 6, H]], k)).join("");
      return crane + warehouse + fog + pilings;
    }
    case "lantern_row": {
      // Marquees and wet neon: a marquee of bulbs and the Gilded Bell's bronze bell sign.
      const marquee = [rect(0, 0, W, 46, k.ink), ...Array.from({ length: 48 }, (_, i) => circle([15 + i * 30, 36], 4, i % 3 === 0 ? k.spot : k.paper))].join("");
      const bell = [line([[1060, 46], [1060, 70]], 3, k.ink), path(`M1030 120 Q 1030 72 1060 70 Q 1090 72 1090 120 L 1098 128 L 1022 128 Z`, k.ink, ` stroke="${k.spot}" stroke-width="3"`), circle([1060, 132], 6, k.spot)].join("");
      const sides = [building(c, 0, 170, 46), building(c, W - RIGHT_EDGE, W, 46)].join("");
      const pole = [rect(196, 140, 16, FLOOR - 140, k.paper, ` stroke="${k.ink}" stroke-width="3"`), ...[150, 186, 222, 258].map((y) => line([[196, y], [212, y - 14]], 4, k.spot))].join("");
      return marquee + sides + bell + pole;
    }
    case "cut": {
      // The open trench of the Crown Line dig: timber shoring, work lamps on a wire.
      const walls = [poly([[0, 0], [180, 0], [140, FLOOR], [0, H]], k.ink), poly([[W, 0], [1330, 0], [W - RIGHT_EDGE, FLOOR], [W, H]], k.ink)].join("");
      const shoring = [line([[40, 40], [170, 260]], 10, k.ink), cut([[40, 40], [170, 260]], k, 1.4), line([[1436, 30], [1390, 250]], 10, k.ink), line([[150, 96], [1340, 96]], 12, k.ink), cut([[150, 91], [1340, 91]], k, 1.4)].join("");
      const wire = path(`M0 30 Q 720 110 1440 30`, "none", ` stroke="${k.ink}" stroke-width="2"`);
      const lamps = [240, 480, 720, 960, 1200].map((x) => {
        const y = 30 + 80 * (1 - ((x - 720) / 720) ** 2);
        return line([[x, y], [x, y + 14]], 2, k.ink) + circle([x, y + 20], 6, k.paper);
      }).join("");
      const sheeting = Array.from({ length: 14 }, (_, i) => line([[220 + i * 80, 160], [220 + i * 80, FLOOR]], 1.6, k.ink)).join("");
      return sheeting + walls + shoring + wire + lamps;
    }
    case "crown_hill": {
      // Mansions behind iron fences, City Hall's clock tower, the last gas lamps.
      const tower = [rect(1200, 0, 120, 200, k.ink), circle([1260, 70], 34, k.paper), line([[1260, 70], [1260, 46]], 3, k.ink), line([[1260, 70], [1278, 80]], 3, k.ink), poly([[1190, 0], [1260, -60], [1330, 0]], k.ink)].join("");
      const mansion = [rect(0, 30, 200, H, k.ink), ...[50, 120].flatMap((x) => [70, 140].map((y) => rect(x, y, 34, 46, c.r() < 0.5 ? k.spot : "none", ` stroke="${k.paper}" stroke-width="1.6"`))), poly([[-10, 30], [100, -20], [210, 30]], k.ink)].join("");
      const fence = [line([[0, FLOOR - 4], [560, FLOOR - 4]], 4, k.ink), line([[0, FLOOR - 50], [560, FLOOR - 50]], 3, k.ink), ...Array.from({ length: 19 }, (_, i) => line([[i * 30, FLOOR], [i * 30, FLOOR - 66]], 3, k.ink) + poly([[i * 30 - 5, FLOOR - 64], [i * 30, FLOOR - 76], [i * 30 + 5, FLOOR - 64]], k.ink))].join("");
      return tower + mansion + fence;
    }
  }
}

// ---------------------------------------------------------------------------
// One thing that says which room it is, drawn at the right edge and mirrored
// to the left, by Augie

function dressing(d: Dress, c: Ctx): string {
  const { k } = c;
  const F = FLOOR;
  switch (d) {
    case "bed":
      return [rect(1250, F - 70, 190, 70, k.ink), line([[1250, F - 110], [1250, F + 30]], 5, k.ink), rect(1262, F - 64, 170, 16, k.paper), poly([[1300, F - 48], [1440, F - 40], [1440, F - 20], [1290, F - 24]], k.paper, ` stroke="${k.ink}" stroke-width="2"`)].join("");
    case "bench":
      return [rect(1220, 70, 220, F - 70, k.ink), rect(1220, 64, 220, 10, k.paper), cut([[1240, 110], [1440, 110]], k), cut([[1240, 200], [1440, 200]], k), rect(1240, 0, 160, 64, k.ink)].join("");
    case "bar":
      return [rect(1180, F - 96, 260, 96 + 40, k.ink), rect(1170, F - 104, 270, 10, k.paper), ...Array.from({ length: 7 }, (_, i) => rect(1220 + i * 30, 40, 14, 44, i % 3 === 1 ? k.spot : k.ink, ` stroke="${k.paper}" stroke-width="1.2"`)), line([[1200, 88], [1440, 88]], 4, k.ink)].join("");
    case "hearth":
      return [rect(1230, 110, 210, F - 110, k.ink), rect(1212, 100, 228, 14, k.paper), rect(1266, 180, 140, F - 180, k.spot), path(`M1290 ${F} q 10 -60 30 -30 q 10 -50 36 -10 q 16 -40 30 40 Z`, k.paper), cut([[1266, 180], [1406, 180]], k, 2)].join("");
    case "crates":
      return [[1250, F - 80, 110, 80], [1340, F - 150, 100, 70], [1340, F - 80, 100, 80], [1290, F - 230, 110, 80]].map(([x, y, w, h]) => rect(x!, y!, w!, h!, k.ink, ` stroke="${k.paper}" stroke-width="2"`) + line([[x!, y!], [x! + w!, y! + h!]], 1.6, k.paper)).join("");
    case "slab":
      return [rect(1220, F - 60, 220, 14, k.ink), line([[1240, F - 46], [1240, F + 30]], 6, k.ink), line([[1420, F - 46], [1420, F + 30]], 6, k.ink), path(`M1230 ${F - 60} Q 1260 ${F - 92} 1320 ${F - 80} Q 1380 ${F - 96} 1440 ${F - 66} L 1440 ${F - 60} Z`, k.paper, ` stroke="${k.ink}" stroke-width="2"`), ellipse([1430, F - 52], 10, 5, k.paper)].join("");
    case "fire":
      return [1220].map((x0) => path(`M${x0} ${F + 20} ${Array.from({ length: 6 }, (_, i) => `q ${18} ${-60 - (i % 3) * 30} ${36} 0`).join(" ")} L ${x0 + 220} ${F + 40} L ${x0} ${F + 40} Z`, k.spot, ` stroke="${k.ink}" stroke-width="2"`) + path(`M${x0 + 30} ${F + 20} q 20 -50 40 0 q 20 -70 40 0 Z`, k.paper)).join("") + path(`M200 0 Q 500 60 760 20 T 1240 0 Z`, k.ink);
    case "shelves":
      return [1250].map((x0) => rect(x0, 40, 190, F - 40, k.ink) + Array.from({ length: 5 }, (_, i) => line([[x0, 80 + i * 46], [x0 + 190, 80 + i * 46]], 2, k.paper) + Array.from({ length: 7 }, (_, j) => rect(x0 + 10 + j * 25, 64 + i * 46, 9, 14, j % 4 === 2 ? k.spot : k.paper)).join("")).join("")).join("");
    case "desk":
      return [rect(1200, F - 80, 240, 80, k.ink), rect(1190, F - 88, 250, 10, k.paper), cut([[1230, F - 60], [1300, F - 60]], k), line([[1260, F - 88], [1250, F - 150]], 3, k.ink), poly([[1230, F - 150], [1270, F - 150], [1262, F - 134], [1238, F - 134]], k.ink), ellipse([1250, F - 132], 10, 4, k.spot)].join("");
    case "racks":
      return [1250].map((x0) => rect(x0, 50, 190, F - 50 + 20, k.ink) + Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => circle([x0 + 18 + j * 30, 74 + i * 38], 9, k.ink, ` stroke="${k.paper}" stroke-width="1.6"`) + circle([x0 + 18 + j * 30, 74 + i * 38], 3.4, (i + j) % 5 === 0 ? k.spot : k.paper)).join("")).join("")).join("");
    case "school":
      return [rect(1000, 60, 190, 110, k.ink, ` stroke="${k.paper}" stroke-width="4"`), cut([[1020, 100], [1110, 96]], k), cut([[1020, 130], [1150, 126]], k), ...[1250, 1340].map((x) => rect(x, F - 30, 80, 10, k.ink) + line([[x + 8, F - 20], [x + 8, F + 24]], 4, k.ink) + line([[x + 72, F - 20], [x + 72, F + 24]], 4, k.ink))].join("");
    case "chute":
      return `<g transform="translate(${W} 0) scale(-1 1)">${[poly([[0, 40], [140, 40], [330, 250], [260, 260]], k.ink), cut([[20, 50], [280, 250]], k), path(`M0 ${F + 60} Q 90 ${F - 90} 360 ${F + 60} Z`, k.ink), ...Array.from({ length: 9 }, (_, i) => circle([40 + i * 34, F + 10 - (i % 4) * 14], 6, "none", ` stroke="${k.paper}" stroke-width="1.4"`))].join("")}</g>`;
    case "cage":
      return [rect(1220, 40, 220, F, k.ink), ...Array.from({ length: 12 }, (_, i) => line([[1230 + i * 18, 40], [1230 + i * 18, F]], 1.2, k.paper)), ...Array.from({ length: 14 }, (_, i) => line([[1220, 50 + i * 18], [1440, 50 + i * 18]], 1.2, k.paper)), rect(1300, 180, 40, 30, k.spot)].join("");
    case "vault":
      return [circle([1340, 170], 120, k.ink), circle([1340, 170], 96, "none", ` stroke="${k.paper}" stroke-width="3"`), circle([1340, 170], 18, k.paper), ...[0, 60, 120, 180, 240, 300].map((a) => line([[1340, 170], [1340 + Math.cos((a * Math.PI) / 180) * 60, 170 + Math.sin((a * Math.PI) / 180) * 60]], 6, k.paper))].join("");
    case "truck":
      return [rect(1180, 120, 260, 190, k.ink), cut([[1200, 140], [1440, 140]], k, 2), circle([1260, 312], 40, k.ink), circle([1260, 312], 16, k.paper), rect(1190, 250, 30, 18, k.spot)].join("");
    case "cart":
      return `<g transform="translate(${W} 0) scale(-1 1)">${[rect(60, F - 100, 170, 70, k.ink), line([[230, F - 90], [300, F - 50]], 6, k.ink), circle([140, F - 20], 34, k.ink), circle([140, F - 20], 30, "none", ` stroke="${k.paper}" stroke-width="2"`), ...[0, 45, 90, 135].map((a) => line([[140 - Math.cos((a * Math.PI) / 180) * 28, F - 20 - Math.sin((a * Math.PI) / 180) * 28], [140 + Math.cos((a * Math.PI) / 180) * 28, F - 20 + Math.sin((a * Math.PI) / 180) * 28]], 2, k.paper)), path(`M70 ${F - 100} q 30 -40 60 -10 q 30 -40 80 0 Z`, k.ink, ` stroke="${k.paper}" stroke-width="1.6"`)].join("")}</g>`;
    case "trolley":
      return [line([[0, 70], [W, 50]], 2, k.ink), line([[0, 84], [W, 64]], 2, k.ink), rect(1210, 90, 230, 240, k.ink), ...[1230, 1300, 1370].map((x) => rect(x, 110, 50, 60, k.spot, ` stroke="${k.paper}" stroke-width="2"`)), line([[1300, 90], [1240, 60]], 3, k.ink)].join("");
    case "wagon":
      return [rect(1170, 110, 270, 210, k.ink), ...Array.from({ length: 5 }, (_, i) => line([[1220 + i * 14, 140], [1220 + i * 14, 200]], 2.4, k.paper)), rect(1210, 136, 70, 68, "none", ` stroke="${k.paper}" stroke-width="2.4"`), circle([1250, 320], 36, k.ink), circle([1250, 320], 14, k.paper), circle([1400, 150], 9, k.spot)].join("");
    case "stand":
      return [rect(1230, 150, 210, 180, k.ink), rect(1220, 140, 230, 14, k.paper), ...Array.from({ length: 6 }, (_, i) => rect(1244 + i * 32, 190, 24, 30, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`)), rect(1300, 240, 80, 12, k.spot)].join("");
  }
}

// ---------------------------------------------------------------------------
// Places

function placeLayers(place: Exclude<Place, "district">, c: Ctx): { readonly wallTop: number; readonly back: string; readonly front: string; readonly wet: boolean } {
  const { k } = c;
  switch (place) {
    case "street":
      return { wallTop: 0, back: bricks(c, 150, 1290, 0), front: building(c, 0, 190, 0) + building(c, W - RIGHT_EDGE, W, 0) + streetLamp(c, 240, 80), wet: true };
    case "pier":
      return {
        wallTop: 0,
        back: rect(0, FLOOR - 70, W, 70, k.ink) + path(`M300 ${FLOOR - 70} L 360 ${FLOOR - 110} L 900 ${FLOOR - 110} L 960 ${FLOOR - 70} Z`, k.ink) + rect(560, FLOOR - 150, 30, 40, k.ink) + path(`M0 ${FLOOR - 100} Q 360 ${FLOOR - 140} 720 ${FLOOR - 96} T 1440 ${FLOOR - 104} L 1440 ${FLOOR - 64} L 0 ${FLOOR - 60} Z`, k.paper),
        front: [line([[1330, 0], [1330, 120]], 10, k.ink), line([[1330, 24], [620, 10]], 8, k.ink), line([[680, 12], [680, 110]], 2, k.ink), rect(668, 110, 24, 14, k.ink), ...[60, 340, 620, 900, 1180].map((x) => rect(x, H - 36, 24, 36, k.ink))].join("") + streetLamp(c, 150, 70),
        wet: true,
      };
    case "roof": {
      const moon = circle([1020, 40], 30, k.paper);
      const stacks = [rect(150, 120, 60, FLOOR - 120, k.ink), rect(140, 110, 80, 16, k.ink), rect(10, 60, 120, 110, k.ink), line([[24, 170], [14, FLOOR]], 6, k.ink), line([[116, 170], [126, FLOOR]], 6, k.ink), cut([[10, 90], [130, 90]], k), cut([[10, 130], [130, 130]], k)].join("");
      const coop = [rect(860, 26, 150, 44, k.ink), ...Array.from({ length: 7 }, (_, i) => line([[870 + i * 20, 32], [870 + i * 20, 66]], 1.2, k.paper)), poly([[850, 26], [935, 4], [1020, 26]], k.ink)].join("");
      const wash = [line([[240, 100], [1230, 80]], 1.4, k.ink), ...[320, 420, 560, 880].map((x, i) => poly([[x, 98 - i * 2], [x + 34, 97 - i * 2], [x + 30, 136 - i * 2], [x + 4, 134 - i * 2]], i % 2 === 0 ? k.paper : k.ink, ` stroke="${k.ink}" stroke-width="1.4"`))].join("");
      return { wallTop: 70, back: rect(0, 0, W, 70, k.ink) + moon + bricks(c, 0, W, 70), front: stacks + coop + wash + rect(0, FLOOR - 8, W, 12, k.ink), wet: false };
    }
    case "room":
      return { wallTop: 44, back: blinds(c) + line([[150, FLOOR - 50], [W, FLOOR - 50]], 2, k.ink) + line([[150, FLOOR - 44], [W, FLOOR - 44]], 1.2, k.ink), front: sideWalls(c, 190, 44) + hangingBulb(c, 70), wet: false };
    case "cellar": {
      const arches = [0, 480, 960].map((x) => path(`M${x} 0 L ${x + 480} 0 L ${x + 480} 140 Q ${x + 480} 40 ${x + 240} 40 Q ${x} 40 ${x} 140 Z`, k.ink) + path(`M${x + 20} 140 Q ${x + 20} 60 ${x + 240} 58 Q ${x + 460} 60 ${x + 460} 140`, "none", ` stroke="${k.paper}" stroke-width="2"`)).join("");
      const piers = [0, 480, 960, 1440].map((x) => rect(x - 22, 100, 44, FLOOR - 100, k.ink) + cut([[x - 22, 180], [x + 22, 180]], k) + cut([[x - 22, 240], [x + 22, 240]], k)).join("");
      return { wallTop: 40, back: stones(c), front: arches + piers + hangingBulb(c, 96), wet: false };
    }
    case "loft": {
      const rafters = [poly([[0, 0], [W, 0], [W, 40], [720, 6], [0, 40]], k.ink), line([[0, 40], [720, 6]], 6, k.ink), line([[W, 40], [720, 6]], 6, k.ink), ...[200, 480, 960, 1240].map((x) => line([[x, 16 + Math.abs(x - 720) * 0.048], [x, 44]], 6, k.ink))].join("");
      const lines = [line([[0, 52], [W, 56]], 1.6, k.ink), line([[0, 76], [W, 70]], 1.6, k.ink)].join("");
      const coats = Array.from({ length: 26 }, (_, i) => {
        const x = 14 + i * 56 + within(c.r, -8, 8);
        const y = i % 2 === 0 ? 54 : 74;
        const len = within(c.r, 52, 84);
        const wide = within(c.r, 16, 24);
        return path(`M${x} ${y} L ${x - wide} ${y + 10} L ${x - wide - 4} ${y + len} L ${x + wide + 4} ${y + len} L ${x + wide} ${y + 10} Z`, k.ink, i % 5 === 2 ? ` stroke="${k.paper}" stroke-width="1.4"` : "") + line([[x - wide, y + 10], [x - wide - 10, y + len * 0.7]], 6, k.ink) + line([[x + wide, y + 10], [x + wide + 10, y + len * 0.7]], 6, k.ink);
      }).join("");
      return { wallTop: 30, back: blinds(c), front: sideWalls(c, 190, 30) + rafters + lines + coats + hangingBulb(c, 120), wet: false };
    }
  }
}

/** Venetian-blind light: slanted bands of paper laid across the lit wall. */
function blinds(c: Ctx): string {
  const x = c.lampX + within(c.r, 140, 260) * (c.r() < 0.5 ? -1 : 1);
  const out: string[] = [];
  for (let i = 0; i < 6; i++) out.push(poly([[x, 90 + i * 22], [x + 200, 74 + i * 22], [x + 200, 84 + i * 22], [x, 100 + i * 22]], c.k.paper, ` opacity="0.9"`));
  return out.join("");
}

/** Rough stone courses for a cellar wall. */
function stones(c: Ctx): string {
  const out: string[] = [];
  for (let y = 60; y < FLOOR; y += 34) {
    out.push(`M0 ${y} H ${W}`);
    for (let x = within(c.r, 0, 60); x < W; x += within(c.r, 60, 120)) out.push(`M${x.toFixed(0)} ${y} v 34`);
  }
  return `<path d="${out.join(" ")}" stroke="${c.k.ink}" stroke-width="1.4" fill="none" opacity="0.9"/>`;
}

// ---------------------------------------------------------------------------

function compose(id: string, act: number, s: Setting): string {
  const k = inksFor(act);
  const r = seeded(id);
  const lampX = Math.round(within(r, 500, 700));
  const c: Ctx = { k, r, lampX, id: id.replace(/[^a-z0-9]/gi, "") };
  if (s.place === "district") {
    const wallTop = 0;
    const body = [
      rect(0, 0, W, H, k.ink),
      lightDefs(c, 60),
      litWall(c, 0, W, wallTop),
      bricks(c, 120, 1320, 60),
      floorPool(c),
      reflections(c),
      districtDress(s.district, c),
      rain(c, 70),
    ].join("");
    return svgDoc(W, H, body, ` preserveAspectRatio="xMidYMid slice"`);
  }
  const p = placeLayers(s.place, c);
  const body = [
    rect(0, 0, W, H, k.ink),
    lightDefs(c, p.wallTop + 30),
    litWall(c, 0, W, p.wallTop),
    p.back,
    floorPool(c),
    p.wet ? reflections(c) : boards(c),
    p.front,
    s.dress !== null ? `<g transform="translate(${W} 0) scale(-1 1)">${dressing(s.dress, c)}</g>` : "",
    p.wet ? rain(c, 60) : "",
  ].join("");
  return svgDoc(W, H, body, ` preserveAspectRatio="xMidYMid slice"`);
}

/** A case's plate, from its setting. */
export function casePlateSvg(caseId: string, act: number): string {
  return compose(caseId, act, settingOf(caseId, act));
}

/** A district's plate: the district outdoors at night. */
export function districtPlateSvg(district: DistrictId, act: number): string {
  return compose(district, act, { district, place: "district", dress: null, where: "" });
}

/** An act's plate: its main district (story §3). */
export function actPlateSvg(act: number): string {
  return districtPlateSvg(ACT_DISTRICT[act] ?? "flats", act);
}
