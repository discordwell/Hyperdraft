// The Wick: warm lantern light in a navy night.

import { oval, type Picture, spark } from "./kit.ts";

export const wick: Readonly<Record<string, Picture>> = {
  pilot: (p) => {
    const { c } = p;
    const lantern = p.line("M-19-34C-24-70 24-70 19-34", c.body, 5) + p.line("M-20.500-35C-25-71 22-71 18-36", c.rim, 1.2, 0.8) +
      p.fill("M-22-28H22L27 32H-27Z", p.rad(0, 12, 46, [0, c.hot], [0.4, c.glow], [1, c.warm])) + p.flame(0, 32, 50) +
      p.line("M-23-27L-28 32M23-27L28 32", c.ink, 5) + p.line("M-25.500-26L-30.500 32", c.rim, 1.2, 0.9) +
      p.solid("M-34-24C-26-28-18-36-13-43H13C18-36 26-28 34-24Z", c.body, { on: p.fill("M-34-24L34-24 13-43C14-34 0-28-34-24Z", c.ink, 0.45) }) + p.solid("M-34 31H34L39 46H-39Z", c.body, { on: p.fill("M-20 31H20L10 36H-10Z", c.warm, 0.8) });
    return p.sky(100, [0, c.top], [0.7, c.sky], [1, c.low]) + p.stars(16, 60) + p.glow(76, 58, 74, c.warm, 0.75) + p.at(74, 54, lantern, -13) +
      p.glow(148, 34, 44, c.glow, 0.75) + p.fill("M86 58C102 68 132 62 146 38C136 72 106 80 86 62Z", c.hot) + p.fill(spark(148, 33, 25), c.hot) +
      p.specks([[128, 74, 2.2], [140, 66, 1.5], [116, 82, 1.6], [162, 56, 1.8], [168, 64, 1.1]], c.glow);
  },
  furnace: (p) => {
    const { c } = p;
    const fire = "M0 0C-36 0-50-24-40-46C-35-56-27-62-27-76C-17-70-12-62-13-52C-3-62 3-78-4-102C18-88 28-70 24-52C30-56 33-62 32-70C47-54 51-34 41-18C33-5 18 0 0 0Z";
    const dead = (x: number, k: number, lit: number) => p.at(x, 91, p.fill("M-7-20H7L8-3H-8Z", c.sky) + p.line("M-7-20L-8-3M7-20L8-3M0-20V-3", c.ink, 2) + p.solid("M-11-19C-7-21-5-24-4-28H4C5-24 7-21 11-19ZM-10-4H10V1H-10Z", c.ink, { rim: c.rim, from: [lit, 1.2] }) + p.line("M-4-28C-7-37 7-37 4-28", c.ink, 1.8) + p.line("M0-40C-6-46 5-50 0-57S4-66 1-70", c.rim, 1.6, 0.6), 0, k);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.fill(oval(100, 58, 120), p.rad(100, 58, 120, [0, c.hot], [0.38, c.rim, 0.75], [0.6, c.haze, 0.32], [1, c.haze, 0])) +
      p.at(100, 94, p.fill(fire, c.haze), 0, "1.02 1.12") + p.at(101, 94, p.fill(fire, c.hot), 0, ".8 .9") + p.at(100, 93, p.fill(fire, "#fff"), 0, "-.46 .54") +
      p.fill("M0 91H200V100H0Z", c.ink) + p.fill("M46 91.500Q100 86 154 91.500Q100 96 46 91.500Z", c.hot, 0.9) + dead(24, 1, 1.5) + dead(49, 1.25, 1.5) + dead(152, 1.3, -1.5) + dead(178, 0.95, -1.5) +
      p.specks([[66, 18, 1.6], [138, 12, 1.8], [58, 40, 1.2], [146, 34, 1.2], [80, 6, 1.2]], c.hot);
  },
};
