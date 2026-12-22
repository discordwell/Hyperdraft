// The Wall: cold green water, stone, and white where they meet.

import { billow, type Picture, splash } from "./kit.ts";

export const wall: Readonly<Record<string, Picture>> = {
  jetty: (p) => {
    const { c } = p;
    return p.sky(50) + p.sea(50) + p.fill("M0 62C20 48 46 54 58 84L58 100H0Z", c.low) + p.line("M2 70C20 56 38 62 50 88", c.haze, 1.8, 0.7) +
      p.fill(splash(78, 80, "-172 70 3.5 -150 88 4.5 -131 80 3.5 -113 98 4.5 -94 88 3.5 -76 104 5 -58 82 3.5 -42 88 4", 0.6), c.haze) +
      p.fill(splash(76, 84, "-179 42 5 -161 70 6 -142 62 5 -124 90 6.5 -104 76 5 -86 98 7 -68 72 5 -50 80 5.5 -34 60 5", 0.76), c.hot) +
      p.solid("M66 67C72 59 84 57 94 57L200 45V100H68C62 88 62 74 66 67Z", c.body, { from: [0, 6], rim: c.rim, on: p.line("M62 78L200 64M62 89L200 82M98 64V77M126 61V73M156 58V68M186 55V65M86 78V89M114 74V87M144 71V84M174 67V83", c.deep, 1.6, 0.7) }) +
      p.fill(billow("26 100 34 88 50 87 56 77 69 78 77 68 88 68 95 61 104 63 100 71 88 75 80 83 68 87 58 100"), c.hot) + p.fill(billow("38 100 44 92 56 92 62 84 72 84 80 77 78 84 68 90 58 100"), c.haze) +
      p.specks([[18, 26, 2.4], [38, 8, 1.8], [98, 3, 2], [120, 20, 2.2], [134, 38, 1.6], [10, 50, 1.6]], c.hot) +
      p.line("M150 50V27", c.ink, 2.4) + p.glow(150, 24, 24, c.warm, 0.9) + p.fill("M145.5 29V20L150 15L154.5 20V29Z", c.warm);
  },
  mirror: (p) => {
    const { c } = p;
    // A headland with an arch worn through it, and the moon rising in the arch: the still water makes both of them whole.
    const arch = "M-2 49V16C8 18 14 12 24 14C34 11 38 17 48 15C58 12 66 17 76 15C88 12 98 16 108 15C120 15 128 19 138 21C148 26 154 29 158 35C164 40 166 43 167 49H143C143 43 139 41 136 36C131 31 126 31 118 29C110 26 102 28 94 28C86 29 82 33 78 36C74 41 71 43 70 49Z";
    const pines = p.fill([[40, 15, 12], [48, 16, 15], [57, 15, 10], [122, 18, 11], [130, 20, 8]].map(([x, y, h]) => `M${x} ${y! - h!}l${h! * 0.36} ${h! * 0.55}h-${h! * 0.16}l${h! * 0.24} ${h! * 0.6}h-${h! * 0.88}l${h! * 0.24}-${h! * 0.6}h-${h! * 0.16}Z`).join(""), c.ink);
    const [cliff, below] = p.twin(48, pines + p.solid(arch, p.rad(107, 48, 100, [0.36, c.body], [0.7, c.ink]), { rim: c.glow, from: [0, -2.4], on: p.fill("M0 46H70.500V50H0ZM142.5 46H200V50H142Z", c.ink) + p.line("M22 14L28 24 20 36M50 15L46 24 56 34 52 48M88 14L84 22M120 16L116 22 120 29M148 26L145 35 152 48", c.ink, 1.8, 0.55) }));
    return p.sky(48, [0, c.sky], [0.55, c.low], [1, c.haze]) + p.sea(48, [0, c.haze], [0.35, c.low], [1, c.sea]) + p.moon(107, 48, 14) + cliff +
      p.inside("M0 48H200V100H0Z", below + p.fill("M0 48H200V100H0Z", p.lin(0, 48, 0, 100, [0, c.haze, 0.42], [1, c.low, 0.5]))) + p.line("M30 54H84M118 54H160M82 60H104M112 59H132M10 62H52M140 66H182M92 65H120M100 70H112M44 72H90M124 77H156", c.haze, 1.1, 0.7) + p.line("M0 48H200", c.rim, 1.2);
  },
};
