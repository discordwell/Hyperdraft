// The Rose Window, and the Pane it leaves: a wheel of coloured glass in lead and stone, with one eye at the hub. A crack
// runs down it and widens as it is hurt; at half its health it parts there, and each half gets up on what lead it has.

import type { Build, Finish, Kit, P2, Part } from "./kit.ts";
import { EYES, TAU, clamp, dice, gold, ink, ivory, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, max, PI } = Math;
/** The lamps behind the blue panes, the gold, the red, and in the break. */
const BLUE = 2, GOLD = 3, RED = 4, BREAK = 5;
const LEAD: Finish = ["#1b2340", 0.5, 0.45, 0.03], STONE: Finish = ["#cfc9bd", 0.06, 0.6, 0.08], WORN: Finish = ["#6f7690", 0.06, 0.7, 0.04];
const GLASS: readonly Finish[] = [["#2f7fe8", 0.1, 0.12, 0.62, BLUE], ["#f7bb45", 0.1, 0.12, 0.62, GOLD], ["#e0304a", 0.1, 0.12, 0.62, RED], ["#39c2e6", 0.1, 0.12, 0.6, BLUE]];

/** A wedge of a ring from `a` to `b`, measured round from the top, pointed outward when `arch`. */
function wedge(a: number, b: number, inner: number, outer: number, arch: number): P2[] {
  const at = (t: number, r: number): P2 => [sin(t) * r, cos(t) * r], n = 5;
  return [...Array.from({ length: n + 1 }, (_, i) => at(mix(b, a, i / n), inner)), ...Array.from({ length: n + 1 }, (_, i) => at(mix(a, b, i / n), outer + arch * (1 - abs((i / n) * 2 - 1))))];
}

/** Where the break runs, down from the rim: how far it strays from the middle at each height. */
const roll = dice(4), BREAKS: readonly P2[] = Array.from({ length: 13 }, (_, i) => [i === 0 || i === 12 ? 0 : (roll() - 0.5) * 7.4, 47 - i * 7.83]);

/** Half the wheel, on its own side of the break. */
function half(kit: Kit, part: Part, side: 1 | -1) {
  const turn = (a: number) => side * a, flip = (points: P2[]) => (side === 1 ? points : points.reverse());
  times(6, (i) => {
    const a = (i * PI) / 6, b = ((i + 1) * PI) / 6, gap = 0.035;
    part.slab(GLASS[(i + (side === 1 ? 0 : 1)) % 3]!, flip(wedge(turn(a + gap), turn(b - gap), 25.4, 36, 2.2)), 2, 3, 0.7);
    part.slab(GLASS[(i + 1) % 2 === 0 ? 3 : 1]!, flip(wedge(turn(a + gap * 1.6), turn(b - gap * 1.6), 16.4, 23.4, 0.6)), 2.4, 3, 0.7);
    // Lead between the panes, stone round them.
    if (i > 0) part.plume(LEAD, 0.8, [side * sin(a) * 14, cos(a) * 14, 1.6, 1.3], [side * sin(a) * 38, cos(a) * 38, 1.6, 1.5]);
  });
  const arc = (r: number, z: number, wire: number, paint: Finish, rows = 30) => part.tube(paint, rows, 8, (t) => { const a = side * (0.02 + t * (PI - 0.04)); return [sin(a) * r, cos(a) * r, z]; }, () => wire);
  arc(15, 2.4, 1.7, gold); arc(24.4, 2, 1.4, LEAD); arc(37.6, 1.4, 1.3, LEAD);
  arc(43.4, 0, 4, STONE, 44); arc(47, -1, 1.7, WORN, 44); arc(41, 3.4, 0.8, gold, 40);
  times(6, (i) => { const a = side * ((i + 0.5) * PI) / 6; part.plume(STONE, 0.8, [sin(a) * 44, cos(a) * 44, 0, 4], [sin(a) * 50, cos(a) * 50, 0, 2.4], [sin(a) * 54, cos(a) * 54, 0, 0]); });
  // Its half of the eye.
  const lens = (r: number, z: number, thick: number, paint: Finish, high = r) => part.shape(new kit.three.SphereGeometry(1, 16, 14, side === 1 ? PI / 2 : (3 * PI) / 2, PI).scale(r, high, thick).translate(0, 0, z), paint);
  lens(14, 0.4, 4, ink); lens(12.4, 1.6, 5, ["#f2f6ff", 0.05, 0.2, 0.75, EYES], 9.4); lens(7.4, 4.4, 4, ["#ffb83a", 0.1, 0.2, 1, EYES], 7.4); lens(3, 7, 2.4, ink, 5.6);
  // The bare edge of the break: bright splinters, hidden while the halves are shut on each other.
  const edge: Finish = ["#e4fbff", 0.2, 0.08, 0.9, BREAK], splinters = kit.joint(part, 0, 0, 0);
  BREAKS.slice(1).forEach(([x, y], i) => {
    const [px, py] = BREAKS[i]!, mid = (x + px) / 2;
    if (abs((y + py) / 2) > 14) {
      const tooth: P2[] = side === 1 ? [[2, py], [3, y], [mid - 3.4, (y + py) / 2]] : [[mid + 3.4, (y + py) / 2], [-3, y], [-2, py]];
      splinters.slab(edge, tooth, 1.4, 2, 0.4);
    }
  });
  return splinters;
}

/** A leg of bent lead with a brass foot. */
function leg(kit: Kit, parent: Part, x: number, y: number, side: number, reach: number, drop: number): Part {
  const part = kit.joint(parent, x, y, -1);
  part.plume(LEAD, 0.8, [0, 0, 0, 2.6], [side * reach * 0.62, 3, 2, 2.2], [side * reach, -drop * 0.4, 3, 1.8], [side * reach * 0.86, -drop, 4, 1.5]);
  part.oval(gold, side * reach * 0.62, 3, 2, 2.6);
  part.plume(gold, 1, [side * reach * 0.86, -drop + 1, 4, 1.8], [side * reach * 0.86 - 4, -drop - 1.4, 6, 0]);
  return part;
}

/** The three colours take it in turn to brighten. */
function glows(kit: Kit) {
  kit.moves(({ time, wind, strike, flares, hit, tell }) => {
    const alive = (1 - 0.85 * tell("fallen")) * (1 - 0.5 * hit);
    [BLUE, GOLD, RED].forEach((lamp, i) => { kit.lamps[lamp] = (0.72 + 0.34 * max(0, sin(time * 0.9 + (i * TAU) / 3)) + 1.3 * flares + 0.5 * wind) * alive; });
    kit.lamps[BREAK] = (0.7 + 0.3 * sin(time * 5)) * alive + flares;
  });
}

export const rose: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.rest = { health: 1, next0: 1, splits: 1 };
  const wheel = joint(body, 0, 10, 0), halves = sides.map((side) => {
    const part = joint(wheel, 0, 0, 0);
    return { part, side, splinters: half(kit, part, side) };
  });
  const legs = sides.flatMap((side) => [[33, -27, 17, 27], [21, -39, 13, 15]].map(([x, y, reach, drop], i) => ({ part: leg(kit, halves[side === 1 ? 1 : 0]!.part, side * x!, y!, side, reach!, drop!), side, i })));
  wheel.plume(gold, 0.6, [0, 47, 0, 3], [0, 55, 0, 4], [0, 63, 0, 0]);
  for (const side of sides) wheel.plume(gold, 0.6, [0, 50, 0, 2.6], [side * 6, 55, 0, 2.6], [side * 8, 52, 0, 0]);
  const crack = joint(wheel, 0, 0, 6.8);
  crack.crack(["#dffaff", 0.1, 0.1, 1.2, BREAK], 0.95, ...BREAKS.map(([x, y]) => [x, y, abs(y) < 14 ? 2.4 : -2] as const));
  glows(kit);
  kit.moves(({ time, wind, strike, hit, tell }) => {
    // Half its health is all the way open.
    const hurt = clamp((1 - tell("health")) * 2), open = ramp(hurt, 0.12, 1);
    wheel.rotation.z = 0.1 * sin(time * 0.35) + 0.12 * wind - 0.2 * strike;
    wheel.position.y = 10 + 1.6 * sin(time * 0.9);
    for (const { part, side, splinters } of halves) {
      splinters.scale.x = 0.05 + 0.95 * open;
      part.position.x = side * (4.6 * open + 1.4 * hit + 0.3 * hurt * sin(time * 23) * hurt);
      part.rotation.z = -side * (0.075 * open + 0.05 * hit);
      part.position.y = -side * 1.6 * open;
    }
    crack.visible = hurt > 0.02 && open < 0.7;
    for (const { part, side, i } of legs) part.rotation.z = side * (0.12 * sin(time * 1.2 + i * 1.6 + side) + 0.3 * strike);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.05, -0.34 + 0.2 * sin(time * 0.5) + 0.3 * wind - 0.1 * strike, 0.02 * sin(time) - 0.06 * hit);
    body.position.set(-4 * strike, 1.2 * abs(sin(time * 1.2)), 0);
    const flare = 1 + 0.07 * strike;
    body.scale.set(flare, flare, flare);
  };
};

export const pane: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 0.96;
  kit.rest = { health: 1, next0: 1 };
  const wheel = joint(body, 21, 6, 0);
  half(kit, wheel, -1);
  // It holds itself up on two bent strips, and by the splinters of its edge.
  const legs = [leg(kit, wheel, -29, -28, -1, 10, 26), leg(kit, wheel, -6, -40, 1, 10, 14)];
  times(3, (i) => wheel.slab(["#e4fbff", 0.2, 0.08, 0.8, BREAK], [[-4, 40 - i * 33], [-3, 29 - i * 33], [8 - i, 36 - i * 34]], 2, 2.4, 0.5));
  wheel.oval(ivory, -40, 24, 2, 1.4);
  glows(kit);
  kit.moves(({ time, strike }) => { legs.forEach((part, i) => { part.rotation.z = 0.24 * sin(time * 2.2 + i * PI) + 0.3 * strike * (i === 0 ? -1 : 1); }); });
  // The two of them mirror each other, broken edge to broken edge.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const way = Math.round(tell("nth")) % 2 === 0 ? 1 : -1, step = sin(time * 2.2);
    body.scale.set(way, 1, 1);
    body.rotation.set(0.05, -0.3 + 0.12 * sin(time * 0.8), way * (0.09 * step + 0.05) + 0.3 * strike - 0.2 * wind - 0.24 * hit);
    body.position.set(2 * step, 2 * abs(cos(time * 2.2)), 0);
  };
};
