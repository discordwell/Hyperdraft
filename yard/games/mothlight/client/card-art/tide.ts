// The Tide: moon silver and long swells.

import { oval, type Picture } from "./kit.ts";

export const tide: Readonly<Record<string, Picture>> = {
  swell: (p) => {
    const { c } = p;
    // The lines run up the hollow face into the lip: that, and the light through the lip, make it water and not a hill.
    const wave = "M210 40C184 20 156 8 128 8C104 8 84 18 72 38C84 29 98 31 105 42C111 56 102 69 82 78C58 88 22 90-10 88V110H210Z";
    const boat = p.fill("M-15-3H15L9 6H-9Z", c.ink) + p.line("M1-3V-22", c.ink, 1.8) + p.fill("M2.500-22L13-6H2.500Z", c.rim) + p.glow(-6, -9, 26, c.warm, 1) + p.fill("M-10-13H-3L-2-4H-11Z", c.warm);
    return p.sky(72, [0, c.top], [0.5, c.sky], [1, c.low]) + p.stars(14, 40) + p.moon(54, 23, 11) + p.fill("M-4 74C14 62 30 60 48 66S86 74 110 66V92H-4Z", c.own) + p.line("M-4 74C14 62 30 60 48 66S80 73 96 70", c.haze, 1.3, 0.7) +
      p.inside(wave, p.fill("M-10 0H210V110H-10Z", p.lin(112, 8, 132, 100, [0, c.haze], [0.16, c.low], [0.42, c.sea], [1, c.deep])) +
        p.line("M58 88C104 84 124 62 119 42C116 32 108 25 98 24M84 94C128 86 143 60 135 38C131 28 122 20 112 18M116 98C152 86 164 58 153 36C148 27 140 20 130 16M152 100C178 86 184 58 172 38C168 32 162 26 156 23M190 96C202 82 206 66 200 48", c.haze, 1.7, 0.6, "40 5 22 7 9 5") + p.line("M72 38C84 29 98 31 105 42C111 56 102 69 82 78", c.deep, 7, 0.4)) +
      p.line("M176 17C160 10 144 7.500 128 8C104 8 84 18 72 38", c.hot, 3.4) + p.fill("M112 7C92 10 78 20 70 40C67 42 65 47 68 49C71 48 71 44 74 43C75 45 78 45 79 41C82 40 84 41 86 37C90 37 92 35 93 31C97 31 99 28 101 25C105 24 108 20 112 16C118 14 120 10 112 7Z", c.hot) + p.specks([[64, 36, 1.7], [59, 44, 1.3], [67, 55, 1.8], [75, 51, 1.3], [61, 53, 1], [82, 47, 1.2]], c.hot) +
      p.fill("M-10 84C20 78 40 88 70 85S140 96 210 86V110H-10Z", p.lin(0, 80, 0, 100, [0, c.sea], [1, c.deep])) + p.at(58, 82, boat, 9, 0.95) + p.line("M42 92H74M50 96H68", c.warm, 1.4, 0.8) + p.line("M80 90H112M130 95H170M4 94H22", c.haze, 1.1, 0.5);
  },
  still: (p) => {
    const { c } = p;
    const sail = (x: number, y: number, w: number, h: number) => p.solid(`M${x - w} ${y}H${x + w}C${x + w - 3} ${y + h * 0.5} ${x + w} ${y + h * 0.7} ${x + w - 1} ${y + h}C${x + w * 0.5} ${y + h * 1.25} ${x + w * 0.4} ${y + h * 0.8} ${x} ${y + h * 0.95}C${x - w * 0.4} ${y + h * 1.2} ${x - w * 0.6} ${y + h * 0.8} ${x - w + 1} ${y + h}C${x - w} ${y + h * 0.7} ${x - w + 3} ${y + h * 0.5} ${x - w} ${y}Z`, p.lin(0, y, 0, y + h, [0, c.body], [1, c.sea]), { rim: c.ink, from: [0, 1.6], on: p.line(`M${x - w * 0.5} ${y + 3}V${y + h * 0.8}M${x + w * 0.35} ${y + 3}V${y + h * 0.8}`, c.ink, 1.2, 0.4) });
    const ship = p.line("M74 66V-4M120 66V-10M164 48L186 36M74 0L38 52M120-6L186 36M120-6L74 30", c.ink, 1.6) + sail(74, 6, 15, 15) + sail(74, 28, 20, 18) + sail(120, 0, 17, 17) + sail(120, 24, 23, 21) + p.fill("M34 44L38 58C42 64 46 67 50 68H148C154 62 160 54 166 46L148 53H60L56 46Z", c.ink) + p.glow(44, 38, 20, c.warm, 1) + p.fill("M41 40L42 33H47L48 40ZM44 52H48V57H45ZM51 52H55V57H51Z", c.warm);
    // The moon stands behind the whole ship, and the water gives both back.
    const [bay, below] = p.twin(68, p.inside("M0 0H200V68H0Z", p.fill(oval(100, 42, 44), c.hot) + p.fill(oval(134, 34, 5) + oval(66, 50, 7) + oval(98, 6, 4) + oval(72, 20, 5) + oval(126, 12, 3), c.haze, 0.8)) + p.at(100, 68, `<g transform="translate(-104 -68)">${ship}</g>`, 0, 0.76));
    return p.sky(68, [0, c.top], [0.6, c.sky], [1, c.low]) + p.stars(14, 50) + p.glow(98, 40, 96, c.glow, 0.75) + p.sea(68, [0, c.low], [0.5, c.sky], [1, c.top]) + p.glow(98, 96, 76, c.glow, 0.6) + p.inside("M0 68H200V100H0Z", below) + p.fill("M0 68H200V100H0Z", p.lin(0, 68, 0, 100, [0, c.own, 0.3], [1, c.sky, 0.6])) + bay +
      p.line("M0 68H200M20 76H64M130 80H184M60 88H110", c.hot, 1, 0.8);
  },
};
