// The Tide: moon silver and long swells.

import { type Picture } from "./kit.ts";

export const tide: Readonly<Record<string, Picture>> = {
  swell: (p) => {
    const { c } = p;
    const crest = "M-10 68C36 68 66 46 94 25C118 8 150 4 210 15";
    let lines = "";
    for (let i = 1; i < 6; i++) lines += p.at(i * 9, i * 11, p.line(crest, c.haze, 1.5, 0.7 - i * 0.09, `${34 + i * 9} ${7 + i * 3} ${5 + i * 2} ${9 + i * 2}`));
    const boat = p.fill("M-14-3H14L9 5H-9Z", c.ink) + p.line("M0-3V-19", c.ink, 1.8) + p.fill("M1.5-19L11-5H1.500Z", c.rim) + p.glow(-6, -9, 24, c.warm, 1) + p.fill("M-9-13H-3L-2-4H-10Z", c.warm);
    return p.sky(60, [0, c.top], [0.5, c.own], [1, c.haze]) + p.stars(12, 20) + p.glow(150, 14, 66, c.hot, 0.9) + p.fill("M-4 40C8 40 14 33 26 33S50 42 66 41 96 34 110 36V80H-4Z", c.low) + p.fill("M-4 56C14 56 22 45 38 45S66 54 90 50V80H-4Z", p.lin(0, 44, 0, 66, [0, c.haze], [0.5, c.own])) +
      p.inside(`${crest}V110H-10Z`, p.fill("M0 0H200V100H0Z", p.lin(70, 14, 96, 100, [0, c.low], [0.2, c.own], [0.55, c.sea], [1, c.top])) + lines + p.line(crest, c.hot, 5)) + p.at(62, 71, boat, 7) +
      p.fill("M-4 74C20 66 44 74 74 79S150 92 204 76V100H-4Z", p.lin(0, 70, 0, 100, [0, c.sea], [1, c.deep])) + p.line("M-4 74C20 66 44 74 74 79S150 92 204 76", c.haze, 1.4, 0.8) + p.line("M50 82H72M56 87H68", c.warm, 1.4, 0.8);
  },
  still: (p) => {
    const { c } = p;
    const sail = (x: number, y: number, w: number, h: number) => p.solid(`M${x - w} ${y}H${x + w}C${x + w - 3} ${y + h * 0.5} ${x + w} ${y + h * 0.7} ${x + w - 1} ${y + h}C${x + w * 0.5} ${y + h * 1.25} ${x + w * 0.4} ${y + h * 0.8} ${x} ${y + h * 0.95}C${x - w * 0.4} ${y + h * 1.2} ${x - w * 0.6} ${y + h * 0.8} ${x - w + 1} ${y + h}C${x - w} ${y + h * 0.7} ${x - w + 3} ${y + h * 0.5} ${x - w} ${y}Z`, p.lin(0, y, 0, y + h, [0, c.body], [1, c.own]), { rim: c.ink, from: [0, 1.6], on: p.line(`M${x - w * 0.5} ${y + 3}V${y + h * 0.8}M${x + w * 0.35} ${y + 3}V${y + h * 0.8}`, c.body, 1.2, 0.5) });
    const [ship, below] = p.twin(68, p.line("M74 66V-4M120 66V-10M164 48L186 36M74 0L38 52M120-6L186 36M120-6L74 30", c.ink, 1.5) + sail(74, 6, 15, 15) + sail(74, 28, 20, 18) + sail(120, 0, 17, 17) + sail(120, 24, 23, 21) +
      p.fill("M34 44L38 58C42 64 46 67 50 68H148C154 62 160 54 166 46L148 53H60L56 46Z", c.ink));
    return p.sky(68, [0, c.own], [0.4, c.low], [0.9, c.hot]) + p.glow(98, 34, 60, c.hot, 1) + p.sea(68, [0, c.hot], [0.4, c.haze], [1, c.low]) + below + p.fill("M0 68H200V100H0Z", p.lin(0, 68, 0, 100, [0, c.haze, 0.6], [1, c.low, 0.7])) + ship +
      p.glow(44, 38, 20, c.warm, 1) + p.fill("M41 40L42 33H47L48 40Z", c.warm) + p.fill("M44 52H48V57H45ZM51 52H55V57H51Z", c.warm) + p.line("M0 68H200M20 76H64M130 80H184M60 88H110", c.hot, 1, 0.8);
  },
};
