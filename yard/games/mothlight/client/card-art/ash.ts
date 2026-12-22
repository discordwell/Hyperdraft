// The Ash: rose smoke, paper and embers.

import { billow, type Picture } from "./kit.ts";

export const ash: Readonly<Record<string, Picture>> = {
  boat: (p) => {
    const { c } = p;
    const boat = p.fill("M-60-8L0-22L52-8L0 10Z", c.own) + p.fill("M-31 3L0-46V12Z", c.hot) + p.fill("M31 3L0-46V12Z", p.lin(0, 0, 34, 0, [0, c.haze], [1, c.glow])) +
      p.fill("M-60-8L0 10L-36 34Z", c.hot) + p.fill("M54-7L0 10L36 34Z", p.lin(8, 0, 50, 0, [0, c.haze], [1, c.glow])) + p.fill("M-36 34L0 10L36 34Z", c.rim) +
      p.fill("M55-9L42-2 47 4 40 8 44 14 38 18 41 26 58-6Z", c.ink) + p.line("M42-2L47 4 40 8 44 14 38 18", c.warm, 2);
    return p.sky(64, [0, c.top], [0.6, c.sky], [1, c.low]) + p.fill("M146 44C132 26 168 22 154-2H182C190 24 152 26 158 46Z", c.low, 0.55) + p.sea(64) + p.glow(148, 40, 40, c.glow, 0.9) + p.at(97, 52, boat, -5, 0.88) + p.flame(147, 47, 34, [c.warm, c.glow, c.hot]) +
      p.fill("M0 80C20 76 40 82 62 79S110 82 130 78 180 82 200 78V100H0Z", c.deep) + p.line("M70 85H112M78 90H124M90 95H108", c.hot, 1.4, 0.5) + p.line("M128 84H150M134 89H146", c.glow, 1.4, 0.7);
  },
  sunrise: (p) => {
    const { c } = p;
    const bank = (d: string, x: number) => p.solid(billow(d), p.lin(0, 0, 0, 68, [0, c.top], [1, c.body]), { rim: c.glow, from: [x, 1] });
    return p.sky(70, [0, c.top], [0.5, c.own], [1, c.haze]) + p.rays(100, 72, 150, 15, 180, 360, c.hot, 0.8) + p.glow(100, 66, 96, c.glow, 1) + p.fill("M40.5 70A59.5 59.5 0 0 1 159.5 70Z", p.lin(0, 10, 0, 68, [0, c.hot], [1, c.glow])) +
      p.fill("M30 51C64 45 120 53 180 47C140 57 80 58 30 51ZM20 62C60 58 96 63 134 60C100 67 50 68 20 62Z", c.own) +
      bank("-8 76 -8 16 4 6 16 14 22 27 35 30 38 43 50 49 52 61 63 74", -2) + bank("136 70 146 60 144 48 158 42 160 28 172 20 178 4 196-4 210 10 210 70", 2) + p.sea(70, [0, c.low], [0.3, c.sea], [1, c.deep]) + p.glitter(100, 70, 100, 96, c.hot, 0.95) +
      p.specks([[52, 14, 1.5], [146, 10, 1.7], [76, 5, 1.2], [160, 20, 1.2], [40, 20, 1.2]], c.warm);
  },
};
