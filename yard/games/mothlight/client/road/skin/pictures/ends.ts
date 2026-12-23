// The last page's two pictures: the same water and the same three beacons, all answered, or only those the run lit.

import { enemies } from "../../../../content/foes.ts";
import { overPip, wholeOf } from "./cast.ts";
import { FLAME, H, Paint, W, nights } from "./kit.ts";
import { FERRY, HERS, HER_LAMP, SEA, TOWERS, lampOf } from "../../home.ts";
import { beam, shore, tower } from "./places.ts";

/** Far enough over that the moon's dark side is off it: a full moon stands over the end of a crossing. */
const FULL = 2.4;
/** How high a foe stands over the rock Pip lies on. */
const TALL = { boss: 300, elite: 262, regular: 220 } as const;
/** Everyone who can put the light out, as they stand over it. */
export const beaters = (): readonly string[] => [...new Set(enemies.map(({ id }) => wholeOf(id)))];

export function won(): string {
  const p = new Paint(nights[1], SEA, 21);
  p.sky({ x: 640, y: 92, r: 40, dark: FULL }, 0.6);
  const lamps = TOWERS.map(([x, y, h]) => [x, lampOf(y, h)] as const);
  p.add(beam(p, ...lamps[0]!, 4, 1300, 4.5, 0.85), beam(p, ...lamps[1]!, 185, 900, 5, 0.75), beam(p, ...lamps[1]!, 3, 700, 4, 0.5), beam(p, ...lamps[2]!, 188, 1000, 5, 0.65));
  const far = shore(p, 2) + TOWERS.map(([x, y, h, rock]) => tower(p, x, y, h, true, { rock })).join("");
  p.add(far);
  p.haze(0.45);
  p.water(far);
  p.add(...lamps.map(([lx, ly], i) => p.glow(lx, ly, [210, 120, 80][i]!, 0.95)));
  TOWERS.forEach(([lx, ly, h], i) => p.glitter(lx, [260, 170, 120][i]!, h * 0.22, FLAME.glow, 0.6, ly + 14));
  // Pip on the near rock, his light up to hers.
  const hot = { x: 1420, y: 352, r: 260 };
  p.add(p.rock(1180, 540, 560, 138, { hot }), p.pip(1420, 414, 150, { flip: true, stance: "lifts", look: [44, 8], as: "won" }), p.sparks(1390, 330, 200, 220, 36, FLAME.glow));
  p.add(`<rect y="600" width="${W}" height="${H - 600}" fill="${p.lin([[0, p.night.deep, 0], [1, p.night.deep, 0.85]])}"/>`);
  return p.svg();
}

/** The ferry on her water, her row of windows, and someone at her rail with a lamp that is not lit yet. */
export function ferry(): string {
  const p = new Paint(nights[1], SEA, 22), { x, y } = FERRY;
  const hull = `M${x - 176} ${y - 40}L${x + 150} ${y - 34}Q${x + 172} ${y - 34} ${x + 186} ${y - 56}Q${x + 172} ${y - 6} ${x + 140} ${y + 8}H${x - 150}Q${x - 176} ${y - 8} ${x - 176} ${y - 40}Z`;
  const smoke = [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x - 60 - i * 46}" cy="${y - 150 - i * 15}" rx="${24 + i * 14}" ry="${11 + i * 5}" opacity="${0.32 - i * 0.055}"/>`).join("");
  const ship = `<g fill="${p.night.haze}" filter="${p.soft(7)}">${smoke}</g>` +
    p.solid(`M${x - 40} ${y - 88}L${x - 36} ${y - 142}H${x - 8}L${x - 4} ${y - 88}Z`, ["#6b3b46", "#2c1c30"], { cool: [3, 0], more: `<rect x="${x - 44}" y="${y - 130}" width="44" height="10" fill="${FLAME.glow}" opacity=".5"/>` }) +
    p.solid(`M${x - 128} ${y - 40}V${y - 74}H${x + 82}L${x + 94} ${y - 40}Z`, [p.night.far, p.night.mid], { cool: [2, 3] }) + p.solid(`M${x - 76} ${y - 72}V${y - 98}H${x + 44}L${x + 52} ${y - 72}Z`, [p.night.far, p.night.mid], { cool: [2, 3] }) +
    p.solid(hull, [p.night.mid, p.night.deep], { cool: [1, 4], hot: { x: x + 140, y: y - 60, r: 150 }, edge: [0, 4] }) +
    `<g fill="${FLAME.glow}">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${x - 116 + i * 25}" y="${y - 64}" width="13" height="13" rx="2"/>`).join("")}${[0, 1, 2, 3].map(i => `<rect x="${x - 62 + i * 27}" y="${y - 91}" width="14" height="11" rx="2"/>`).join("")}</g>` +
    `<path d="M${x + 118} ${y - 36}v-46M${x - 176} ${y - 52}H${x - 126}M${x + 92} ${y - 50}H${x + 172}M${x + 60} ${y - 98}V${y - 168}M${x + 60} ${y - 160}L${x + 180} ${y - 52}" stroke="${p.night.near}" stroke-width="3"/>` +
    // Her, at the rail, with her light up.
    `<path d="M${x + 140} ${y - 38}q-9 -14 -4 -30q-11 -8 -20 -2q6 8 18 12M${x + 140} ${y - 38}q10 -14 5 -30q9 -7 16 -2q-4 9 -14 12" fill="${p.night.near}"/><circle cx="${x + 140}" cy="${y - 72}" r="7" fill="${p.night.near}"/><path d="M${x + 142} ${y - 62}L${x + 156} ${y - 92}" stroke="${p.night.near}" stroke-width="4"/>` + p.lantern(HER_LAMP.x, HER_LAMP.y + 10, 22, false);
  p.add(p.mirror(ship, y + 8), ship);
  p.glitter(x - 20, 80, 220, FLAME.glow, 0.42, y + 12);
  p.add(p.foam(x - 190, x + 180, y + 9, 0.6));
  return p.svg(HERS);
}

/** That lamp lit, and its road on the water. */
export function ferryLamp(): string {
  const p = new Paint(nights[1], SEA, 23), { x, y } = HER_LAMP;
  p.add(p.glow(x, y, 130, 0.95), p.lantern(x, y + 10, 22));
  p.glitter(x - 8, 260, 60, FLAME.glow, 0.8, FERRY.y + 12);
  return p.svg(HERS);
}

/** The beacons of the acts before this one still burn: they are what the run leaves. `by`: the foe that put the light out stands behind the rock. */
export function lost(act: number, by?: string): string {
  const p = new Paint(nights[1], SEA, 21);
  p.sky({ x: 640, y: 130, r: 56, dark: FULL }, 0.5);
  const lamps = TOWERS.slice(0, act - 1).map(([x, y, h]) => [x, lampOf(y, h)] as const);
  lamps.forEach(([x, y], i) => p.add(beam(p, x, y, [4, 185][i]!, [1300, 900][i]!, 4.5, 0.6)));
  const far = shore(p, 2) + TOWERS.map(([x, y, h, rock], i) => tower(p, x, y, h, i < lamps.length, { rock })).join("");
  p.add(far);
  p.haze(0.3);
  p.water(far);
  p.glitter(640, 330, 74, p.night.moon, 0.62);
  lamps.forEach(([x, y], i) => { p.add(p.glow(x, y, [210, 120][i]!, 0.9)); p.glitter(x, [260, 170][i]!, TOWERS[i]![2] * 0.22, FLAME.glow, 0.5, TOWERS[i]![1] + 14); });
  const beater = by === undefined ? undefined : enemies.find(({ id }) => id === wholeOf(by));
  if (beater !== undefined) p.add(p.figure({ who: beater.id, stance: "stands", look: [0, 0], x: 1558, y: 454, h: TALL[beater.role as keyof typeof TALL] ?? TALL.regular, as: overPip(beater.id) }));
  p.add(p.rock(1120, 545, 620, 150, {}));
  // One thread of smoke off the lantern.
  p.add(`<path d="M1432 412q-26 -34 -4 -70t2 -70q-18 -34 6 -70" stroke="${p.night.haze}" stroke-width="7" stroke-opacity=".4" fill="none" stroke-linecap="round" filter="${p.soft(4)}"/><path d="M1432 412q-26 -34 -4 -70t2 -70" stroke="${p.night.rim}" stroke-width="2.500" stroke-opacity=".6" fill="none"/>`);
  p.add(p.pip(1318, 438, 140, { stance: "fallen", look: [10, 0], as: "lost" }));
  p.add(`<rect y="580" width="${W}" height="${H - 580}" fill="${p.lin([[0, p.night.deep, 0], [1, p.night.deep, 0.85]])}"/>`);
  return p.svg();
}
