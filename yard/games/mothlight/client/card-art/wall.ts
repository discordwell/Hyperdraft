// The Wall: cold green water, stone, and white where they meet.

import { billow, oval, type Picture } from "./kit.ts";
import { pines, rope } from "./things.ts";

export const wall: Readonly<Record<string, Picture>> = {
  jetty: (p) => {
    const { c } = p;
    return p.sky(50) + p.sea(50) + p.fill("M0 62C20 48 46 54 58 84L58 100H0Z", c.low) + p.line("M2 70C20 56 38 62 50 88", c.haze, 1.8, 0.7) +
      p.burst(82, 86, -172, -30, 11, 92, c.own, 0.66) + p.burst(77, 90, -176, -34, 12, 82, c.hot, 0.72) +
      p.solid("M66 67C72 59 84 57 94 57L200 45V100H68C62 88 62 74 66 67Z", c.body, { from: [0, 6], rim: c.rim, on: p.line("M62 78L200 64M62 89L200 82M98 64V77M126 61V73M156 58V68M186 55V65M86 78V89M114 74V87M144 71V84M174 67V83", c.deep, 1.6, 0.7) }) +
      p.fill(billow("20 100 28 88 42 87 50 77 64 78 72 68 84 68 92 61 101 63 97 71 86 75 78 83 66 87 56 100"), c.hot) + p.fill(billow("34 100 40 92 54 92 60 84 70 84 78 77 76 84 66 90 56 100"), c.haze) +
      p.line("M150 50V27", c.ink, 2.4) + p.glow(150, 24, 24, c.warm, 0.9) + p.fill("M145.5 29V20L150 15L154.5 20V29Z", c.warm);
  },
  mirror: (p) => {
    const { c } = p;
    // Everything stands in the bay twice. The two moons say so first.
    const land = "M-4 49V17C8 11 18 16 28 13C40 10 46 17 56 20C66 22 70 30 80 33C90 36 94 44 108 49Z";
    const [bay, below] = p.twin(49, p.fill("M140 50C152 40 164 42 176 35C186 31 194 33 204 30V50Z", c.low) + p.fill(oval(125, 25, 15), c.hot) + p.fill(oval(131, 20, 3.4) + oval(121, 18, 2) + oval(119, 29, 4.2), c.haze, 0.55) +
      p.fill(pines([38, 15, 14], [47, 18, 11], [55, 21, 13], [22, 16, 12], [66, 26, 8]), c.ink) + p.solid(land, p.lin(60, 10, 50, 49, [0, c.body], [0.8, c.ink]), { from: [-1.2, 2], rim: c.rim }) + p.fill("M79 33V28L83 25L87 28V38Z", c.ink) + p.fill("M81.5 29.500H84.500V33H81.500Z", c.warm));
    return p.sky(49, [0, c.top], [0.55, c.sky], [1, c.low]) + p.stars(10, 24) + p.glow(125, 25, 70, c.glow, 0.7) + p.sea(49, [0, c.low], [0.45, c.sky], [1, c.top]) + p.glow(125, 73, 60, c.glow, 0.4) + bay +
      p.inside("M0 49H200V100H0Z", below + p.fill("M0 49H200V100H0Z", c.sky, 0.24) + p.line("M100 64H132M116 71.500H150M96 79H128M120 85.500H142", c.sky, 1.5, 0.85) + p.line("M84 58H118M134 60H168M20 72H70M150 76H188M58 88H98", c.rim, 1, 0.45)) + p.line("M0 49H200", c.rim, 1.3, 0.8);
  },
  reef: (p) => {
    const { c } = p;
    // Each rope goes over and under the other by turns, so the second is drawn on the first and the first again where it is on top.
    const left = rope(p, "M-8 40C24 44 48 42 68 41C90 40 104 28 128 27C146 27 152 38 152 50S146 73 128 73C104 72 90 60 68 59C48 58 24 56-8 60", 12, c.rim, c.own), right = rope(p, "M208 40C176 44 152 42 132 41C110 40 96 28 72 27C54 27 48 38 48 50S54 73 72 73C96 72 110 60 132 59C152 58 176 56 208 60", 12, c.own, c.sea);
    return p.sky(100, [0, c.low], [0.5, c.sky], [1, c.top]) + p.glow(100, 30, 110, c.haze, 0.55) + p.fill("M-4 96C40 88 80 98 120 92S180 90 204 94V104H-4Z", c.deep, 0.6) + p.at(4, 5, p.line("M-8 40C24 44 48 42 68 41C90 40 104 28 128 27C146 27 152 38 152 50S146 73 128 73C104 72 90 60 68 59C48 58 24 56-8 60M208 40C176 44 152 42 132 41C110 40 96 28 72 27C54 27 48 38 48 50S54 73 72 73C96 72 110 60 132 59C152 58 176 56 208 60", c.deep, 13, 0.45)) +
      right + left + p.inside("M70 16H130V51H70ZM136 51H172V70H136ZM30 50H66V78H30Z", right);
  },
};
