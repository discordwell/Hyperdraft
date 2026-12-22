// The Wall: cold green water, stone, and white where they meet.

import { billow, oval, type Picture, splash } from "./kit.ts";

export const wall: Readonly<Record<string, Picture>> = {
  jetty: (p) => {
    const { c } = p;
    return p.sky(50) + p.sea(50) + p.fill("M0 62C20 48 46 54 58 84L58 100H0Z", c.low) + p.line("M2 70C20 56 38 62 50 88", c.haze, 1.8, 0.7) +
      p.fill(splash(78, 80, "-170 66 2.5 -158 84 3.5 -145 68 2.5 -131 98 3.5 -117 76 2.5 -103 92 3 -88 106 4 -74 78 2.5 -58 100 3.5 -44 70 2.5 -33 88 3", 0.62), c.haze) +
      p.fill(splash(76, 84, "-178 40 4 -164 68 4 -151 54 3 -138 88 5 -123 66 3.5 -109 98 5 -95 72 3.5 -80 92 4.5 -66 64 3 -51 84 4 -37 64 3.5", 0.76), c.hot) +
      p.solid("M66 67C72 59 84 57 94 57L200 45V100H68C62 88 62 74 66 67Z", c.body, { from: [0, 6], rim: c.rim, on: p.line("M62 78L200 64M62 89L200 82M98 64V77M126 61V73M156 58V68M186 55V65M86 78V89M114 74V87M144 71V84M174 67V83", c.deep, 1.6, 0.7) }) +
      p.fill(billow("26 100 34 88 50 87 56 77 69 78 77 68 88 68 95 61 104 63 100 71 88 75 80 83 68 87 58 100"), c.hot) + p.fill(billow("38 100 44 92 56 92 62 84 72 84 80 77 78 84 68 90 58 100"), c.haze) +
      p.specks([[18, 26, 2.4], [38, 8, 1.8], [98, 3, 2], [120, 20, 2.2], [134, 38, 1.6], [10, 50, 1.6]], c.hot) +
      p.line("M168 48V26", c.ink, 2.4) + p.glow(168, 24, 22, c.warm, 0.9) + p.fill("M164 28V20L168 16L172 20V28Z", c.warm);
  },
  mirror: (p) => {
    const { c } = p;
    // A stone arch and a stack beside it: the still water makes a ring of the one, and of the rising moon a whole moon.
    const arch = "M24 48C24 42 30 40 32 34C33 27 38 26 42 20C50 15 56 15 64 9C74 9 80 4 92 5C104 3 114 8 126 8C136 11 146 11 152 18C160 22 160 30 166 34C170 40 175 42 176 48H143C143 41 139 40 137 35C130 32 128 26 118 26C110 22 104 24 96 23C86 23 80 27 74 29C68 33 63 35 61 41L58 48ZM179 48L182 38 185 34 188 27 192 31 194 39 199 48Z";
    const rock = (color: string) => p.solid(arch, p.rad(100, 48, 84, [0.4, color], [0.75, c.ink]), { rim: c.glow, from: [0, -2.2], on: p.fill("M0 45.500H59V48H0ZM142 45.500H200V48H142Z", c.ink) + p.line("M46 20L52 30 47 48M78 8L82 18M112 8L108 18 114 26M150 18L146 28 152 48M34 32L40 40", c.ink, 1.6, 0.6) });
    return p.sky(48, [0, c.sky], [0.55, c.low], [1, c.haze]) + p.sea(48, [0, c.haze], [0.35, c.low], [1, c.sea]) + p.glow(100, 48, 56, c.glow, 1) + p.fill(oval(100, 48, 16), c.hot) + rock(c.body) +
      p.at(0, 96, rock(c.sea), 0, "1 -1") + p.line("M40 53H86M112 56H150M74 61H92M106 60H124M28 60H56M136 65H166M84 66H112M92 71H106M60 74H96", c.haze, 1.1, 0.7) + p.line("M0 48H200", c.rim, 1.2);
  },
};
