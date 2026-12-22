// The Brine: red violet, under the water.

import { billow, oval, type Picture } from "./kit.ts";

export const brine: Readonly<Record<string, Picture>> = {
  squid: (p) => {
    const { c } = p;
    const squid = p.fill("M-22-9C-40-22-52-4-74-18C-58 2-40-8-22-1ZM-24-3C-42-4-56 10-78 4C-58 18-40 6-24 5ZM-22 3C-36 8-46 24-68 24C-46 32-32 16-20 11Z", c.glow) +
      p.solid("M58 0C48-6 38-30 18-28C24-16 22-8 20 0C22 8 24 16 18 28C38 30 48 6 58 0Z", c.glow) + p.solid("M60 0C42-14 14-21-10-15C-14-6-14 6-10 15C14 21 42 14 60 0Z", c.haze, { on: p.fill("M60 0C30 8 10 8-12 4V16C14 22 42 14 60 0Z", c.glow, 0.6) + p.specks([[24, -7, 2], [14, -3, 1.6], [34, -3, 1.4], [6, -9, 1.6]], c.own, 0.7) }) +
      p.solid("M-4-13C-16-18-30-12-32 0C-30 12-16 18-4 13Z", c.haze) + p.fill(oval(-17, 0, 8), c.hot) + p.fill(oval(-16, 0, 4.6), c.ink) + p.fill(oval(-14.5, -2, 1.4), c.hot);
    return p.sky(100, [0, c.top], [0.5, c.sky], [1, c.low]) + p.fill("M150 0H186L120 100H60ZM116 0H132L58 100H34Z", c.haze, 0.14) +
      p.fill(billow("-6 104 -10 60 2 40 20 34 34 40 48 34 62 44 64 56 80 58 90 70 86 84 98 92 96 104"), c.ink) + p.fill(billow("4 70 10 54 26 50 34 58 28 68 14 74", 0.6) + billow("44 84 48 70 62 68 68 78 60 88", 0.6), c.low, 0.7) +
      p.at(109, 44, squid, -24) + p.specks([[96, 20, 2.4], [88, 12, 1.5], [104, 10, 1.2], [170, 60, 1.8], [164, 70, 1.2]], c.rim, 0.8);
  },
  spines: (p) => {
    const { c } = p;
    // Long needles black against the light behind, and a few pale ones that point at you.
    const row = (n: number, from: number, long: number, wide: number, turn: number, color: string, tip: string) => {
      let d = "";
      for (let i = 0; i < n; i++) {
        const a = ((i + turn + ((i * 7) % 5) * 0.12) / n) * 2 * Math.PI, l = long * (0.74 + ((i * 5) % 7) * 0.05), u = Math.cos(a), v = Math.sin(a), at = (r: number, s: number) => `${(100 + u * r - v * s).toFixed(1)} ${(52 + v * r + u * s).toFixed(1)}`;
        d += `M${at(from, wide)}L${at(l, 0)}L${at(from, -wide)}Z`;
      }
      return p.fill(d, p.rad(100, 52, long * 0.95, [0, color], [0.66, color], [0.67, tip]));
    };
    return p.sky(100, [0, c.sky], [1, c.low]) + p.glow(100, 52, 118, c.haze, 1) + p.glow(100, 52, 66, c.hot, 0.8) + row(21, 14, 98, 3.4, 0.2, c.ink, c.warm) +
      p.solid(oval(100, 52, 25), p.rad(92, 43, 36, [0, c.own], [0.45, c.body], [1, c.ink]), { from: [1.6, 1.6] }) + row(11, 17, 37, 1.7, 0.4, c.haze, c.hot) + row(5, 7, 19, 1.5, 0.3, c.haze, c.hot) + p.specks([[99, 51, 1.7], [109, 44, 1.2], [90, 60, 1.2], [111, 58, 1.2], [92, 42, 1.4]], c.haze);
  },
};
