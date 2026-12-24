// The later gifts of a beacon: each takes something as it gives.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen } from "./kit.ts";
import { oval, slab } from "./kit.ts";

const { iron, wood, rope, paper, coral, shell, slate, leaf, hole, rim } = stuff;

/** A squared block of ship's ballast, roped to be lowered, with a ring let into it. */
const ballast = (p: Pen): string => {
  const block = "M22 104L52 72H156L182 102L176 176Q174 186 164 186H36Q26 186 25 176Z";
  return (
    p.line("M100 74V22", rope.dark, 15) + p.bar("M100 64V6", rope, 13) + p.line("M95 14l10 7M95 28l10 7M95 42l10 7", rope.dark, 3, 0.8) +
    p.solid(block, slate, { lit: 5, shade: 18 }) + p.inside(block, p.fill("M22 104L52 72H156L182 102L170 110H34Z", rim, 0.32) + p.line("M44 134L62 142L58 160M150 124L138 138L148 152M92 172L106 164L120 172", slate.dark, 5, 0.6)) +
    p.bar("M24 128Q100 150 180 126", rope, 13) + p.bar("M76 74Q66 130 74 184M126 74Q138 130 130 184", rope, 12) +
    p.bar("M100 50C78 50 70 66 78 80C86 92 114 92 122 80C130 66 122 50 100 50Z", iron, 10) + p.solid(oval(100, 141, 12), rope, { lit: 2, shade: 5 })
  );
};

/** A fire basket off a quay, with the corners of cards among its coals. */
const grate = (p: Pen): string => {
  const basket = "M30 92H170L150 160Q147 168 138 168H62Q53 168 50 160Z", card = (x: number, y: number, turn: number) => p.at(x, y, p.solid(slab(-17, -46, 34, 56, 4), paper, { lit: 2, shade: 5 }) + p.fill("M-17-46H17V-34L8-40L1-31L-7-39L-17-30Z", hole, 0.9) + p.line("M-16-32L-7-41L1-33L8-42L16-36", fires.coal.body, 3.500), { turn });
  return (
    p.glow(100, 84, 98, fires.coal.light, 0.85) + p.flame(100, 98, 90, "coal") + card(56, 92, -26) + card(146, 92, 24) + p.flame(76, 100, 52, "warm") + p.flame(126, 100, 60, "warm") +
    p.fill(basket, hole) + p.inside(basket, p.glow(100, 124, 74, fires.coal.body, 1) + [[52, 112, 17], [84, 108, 20], [118, 110, 18], [148, 114, 16], [68, 138, 18], [102, 138, 19], [134, 140, 17], [86, 160, 15], [118, 160, 15]].map(([x, y, r]) => p.solid(oval(x!, y!, r!, r! * 0.8), { light: fires.coal.heart, base: fires.coal.body, dark: fires.coal.edge }, { lit: 2, shade: 7 })).join("")) +
    p.bar("M58 98L68 164M86 98L90 164M114 98L110 164M142 98L132 164", iron, 9) + p.solid(slab(20, 84, 160, 16, 7), iron) + p.solid(slab(44, 158, 112, 13, 6), iron) + p.bar("M66 170L52 186M134 170L148 186M100 170V186", iron, 11)
  );
};

/** A small ship's anchor with the chain still through its ring, long enough down there for shells to like it. */
const chain = (p: Pen): string => {
  const link = (x: number, y: number, turn: number) => p.at(x, y, p.line(oval(0, 0, 14, 9), iron.dark, 9) + p.line(oval(-1, -1, 14, 9), iron.base, 6) + p.line(oval(-1.5, -2, 14, 9), iron.light, 2), { turn });
  const barnacle = (x: number, y: number, r: number) => p.solid(oval(x, y, r, r * 0.86), shell, { lit: 2, shade: 4 }) + p.fill(oval(x, y, r * 0.4, r * 0.34), hole, 0.8);
  return (
    p.line(oval(84, 32, 17), iron.dark, 12) + p.line(oval(83, 31, 17), iron.base, 8) + p.solid(slab(75, 46, 18, 122, 5), iron, { lit: 3, shade: 6 }) + p.solid(slab(38, 66, 92, 16, 7), wood, { lit: 3, shade: 6 }) +
    p.solid("M84 188C44 186 18 158 16 122L4 128L18 96L42 118L31 120C36 146 58 164 84 166C110 164 132 146 137 120L126 118L150 96L164 128L152 122C150 158 124 186 84 188Z", iron, { lit: 4, shade: 9 }) +
    link(104, 26, 6) + link(126, 34, 32) + link(145, 51, 52) + link(158, 73, 66) + link(168, 96, 72) + link(174, 120, 82) + link(174, 145, 98) + link(168, 169, 112) +
    barnacle(98, 176, 9) + barnacle(112, 169, 6) + barnacle(82, 132, 7) + p.solid("M50 78C44 92 52 100 46 112C58 108 64 94 60 80Z", leaf, { lit: 1.500, shade: 3 }) + p.solid(oval(122, 74, 6), coral, { lit: 1.500, shade: 2 })
  );
};

export const beacon: Readonly<Record<string, (p: Pen) => string>> = { ballast, grate, chain };
