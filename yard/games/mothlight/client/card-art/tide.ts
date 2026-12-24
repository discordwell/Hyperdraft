// The Tide: moon silver and long swells.

import { billow, oval, type Picture, ribbon, spark, traced } from "./kit.ts";
import { rope } from "./things.ts";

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
  dusk: (p) => {
    const { c } = p;
    const glass = "M90 20H110V30C110 34 126 34 126 42V80Q126 84 122 84H78Q74 84 74 80V42C74 34 90 34 90 30Z";
    return p.sky(82, [0, c.deep], [1, c.top]) + p.stars(12, 60) + p.line("M44-4V84M156-4V84M-4 24H204", c.ink, 6) + p.line("M41-4V84M153-4V84M-4 27.500H41M47 27.500H153M159 27.500H204", c.own, 1.2, 0.6) + p.glow(100, 66, 78, c.warm, 0.75) + p.fill("M-4 82H204V104H-4Z", p.lin(0, 82, 0, 100, [0, c.body], [1, c.ink])) + p.line("M-4 82H204", c.haze, 1.4, 0.7) + p.fill("M78 84H122L142 100H58Z", c.warm, 0.7) +
      p.fill(glass, p.lin(0, 20, 0, 84, [0, c.sea], [0.3, c.low], [0.5, c.haze], [0.72, c.warm], [1, c.warm])) + p.inside(glass, p.fill("M70 62C84 56 92 68 104 62C114 57 122 60 130 57V68C116 72 106 66 96 72C86 76 78 70 70 74Z", c.hot, 0.75) + p.fill(oval(100, 74, 7.500), c.hot) + p.fill("M118 38L124 42V80H118Z", c.sea, 0.35)) +
      p.line(glass, c.hot, 2.2, 0.95) + p.fill("M80 44H86V76H80Z", c.hot, 0.75) + p.solid("M89 8H111L109 21H91Z", c.own, { rim: c.haze, from: [2, 1] }) + p.line("M88 28H112", c.hot, 2.4);
  },
  flare: (p) => {
    const { c } = p;
    const trail = (t: number) => [10 + 124 * t + 10 * Math.sin(t * 7), 92 - 64 * t ** 1.4 + 5 * Math.sin(t * 9)] as const;
    return p.sky(80, [0, c.top], [0.6, c.sky], [1, c.low]) + p.glow(142, 34, 108, c.glow, 1) + p.fill("M-4 40C10 34 24 40 36 34C52 26 66 36 82 32C70 44 50 40 38 46C24 52 10 46-4 52ZM210 62C194 56 178 62 166 58C150 54 134 62 118 58C134 70 156 66 170 70C184 74 196 70 210 72Z", c.haze, 0.45) +
      p.fill(ribbon(traced(trail, (t) => 11 - 9 * t, 9)), c.haze, 0.75) + p.sea(80, [0, c.haze], [0.3, c.own], [1, c.top]) + p.line("M0 80H200", c.hot, 1.6) + p.glitter(142, 80, 100, 90, c.hot, 1) +
      p.rays(142, 40, 62, 11, 0, 360, c.hot, 0.8) + p.line("M124 18L141 38M142 16V38M160 18L143 38", c.ink, 1.3) + p.solid("M118 20C118 2 166 2 166 20C160 16 156 16 151 20C146 16 138 16 133 20C128 16 124 16 118 20Z", c.body, { rim: c.hot, from: [0, -2.4] }) + p.glow(142, 40, 24, c.hot, 1) + p.fill(spark(142, 40, 17) + oval(142, 40, 6.500), c.hot) + p.specks([[136, 58, 1.6], [147, 64, 1.3], [141, 70, 1.1], [133, 66, 1]], c.hot);
  },
  ripples: (p) => {
    const { c } = p;
    const rings = [[11, 3], [27, 5.5], [48, 7], [76, 9], [110, 10]] as const;
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 200, 100, [0, c.haze], [0.5, c.low], [1, c.own])) + p.fill("M-4 14C30 4 60 20 100 12S170 2 204 14V-4H-4ZM204 78C180 92 150 80 120 92S70 104 60 104H204Z", c.hot, 0.35) +
      rings.map(([r, w], i) => p.line(oval(84, 47, r * 1.22, r * 0.86), c.sea, w, 0.85 - i * 0.13) + p.line(oval(84, 47 - w * 0.55, r * 1.22 + w * 0.2, r * 0.86), c.hot, w * 0.55, 1 - i * 0.12)).join("") + p.fill(oval(84, 46, 7, 5), c.sea) + p.solid("M84 22C89 30 92 34 92 39C92 50 76 50 76 39C76 34 79 30 84 22Z", c.own, { rim: c.hot, from: [2, 1] }) + p.fill(oval(81, 40, 2), c.hot);
  },
  mooring: (p) => {
    const { c } = p;
    const line = (d: string) => rope(p, d, 11, c.haze, c.sea);
    return p.sky(58, [0, c.top], [0.6, c.sky], [1, c.low]) + p.stars(10, 40) + p.glow(196, 60, 90, c.glow, 0.7) + p.sea(58) + p.line("M0 58H200", c.haze, 1.2, 0.8) + p.line("M130 66H190M146 72H204M120 79H170", c.haze, 1.4, 0.55) + p.solid("M-4 82H128L142 104H-4Z", c.ink, { rim: c.haze, from: [0, 1.8] }) +
      p.solid("M50 84L54 40H96L100 84Z", p.lin(50, 0, 100, 0, [0, c.sea], [1, c.ink]), { rim: c.ink, from: [0, 0] }) + line("M52 74C64 82 88 82 100 74") + line("M53 62C64 70 88 70 98 62") + line("M54 50C66 60 84 60 97 50C126 36 160 20 206 -6") + p.solid("M40 32C40 18 56 13 75 13S110 18 110 32C110 40 98 43 75 43S40 40 40 32Z", c.body, { rim: c.hot, from: [1, 2.6], on: p.fill("M50 26C60 18 84 18 94 23C82 22 62 22 50 26Z", c.haze, 0.6) }) + p.solid("M44 82H106L110 92H40Z", c.body, { rim: c.haze, from: [1, 1.6] });
  },
  soundings: (p) => {
    const { c } = p;
    const lead = "M91 52C91 46 109 46 109 52L115 80C115 88 85 88 85 80Z";
    return p.sky(100, [0, c.haze], [0.18, c.low], [0.45, c.sea], [0.78, c.top], [1, c.ink]) + p.fill("M20 0H70L40 80H-10ZM116 0H150L166 80H132ZM166 0H200L230 80H190Z", p.lin(0, 0, 0, 80, [0, c.hot, 0.4], [1, c.hot, 0])) +
      p.fill("M-4-4H204V4C176 14 134 17 100 17S24 14-4 4Z", c.ink) + p.line("M-4 4C24 14 66 17 100 17S176 14 204 4", c.sea, 1.6) + p.line("M100 16C95 26 105 36 100 48", c.hot, 3.2) + [25, 36].map((y, i) => p.fill(oval([98.4, 101.4][i]!, y, 4.6, 3.2), c.hot)).join("") + p.line("M95.500 48a4.500 4.500 0 1 1 9 0", c.hot, 2.4) +
      p.glow(100, 70, 40, c.low, 0.7) + p.solid(lead, p.lin(85, 0, 115, 0, [0, c.own], [1, c.ink]), { rim: c.hot, from: [2.6, 1.4], on: p.line("M84 75C94 80 106 80 116 75", c.ink, 2.4, 0.6) }) + p.specks([[126, 58, 2.4], [130, 46, 1.6], [124, 36, 1.2], [76, 74, 1.8], [72, 64, 1.2]], c.haze, 0.7);
  },
  under: (p) => {
    const { c } = p;
    // One coil over another, each narrower and deeper, down into the eye.
    const arm = (from: number, wide: number, color: string, o: number, r0 = 1) => p.fill(ribbon(traced((t) => { const r = r0 * (112 * (1 - t) ** 1.25 + 12), a = from + t * 6.6; return [118 + r * 1.12 * Math.cos(a) - 14 * (1 - t), 30 + 30 * t ** 1.1 + r * 0.4 * Math.sin(a)]; }, (t) => 2 * wide * (1 - t * 0.78) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05))), 18)), color, o);
    return p.sky(100, [0, c.low], [0.3, c.sea], [1, c.top]) + p.fill(oval(112, 48, 84, 38), p.rad(118, 58, 84, [0, c.ink], [0.4, c.top], [1, c.sea, 0])) + arm(0.4, 9, c.own, 0.9) + arm(2.5, 8, c.low, 0.95) + arm(4.6, 6.5, c.haze, 1) + arm(3.6, 3, c.hot, 1) + p.fill(oval(119, 63, 17, 7.500), c.ink) + p.line("M102 63C104 72 134 73 136 62", c.hot, 1.8, 0.9);
  },
  low: (p) => {
    const { c } = p;
    // From under the pier: what is dark on the legs was sea.
    const leg = (x: number, w: number, foot: number, wet: number) => p.solid(`M${x - w} -4H${x + w}L${x + w * 1.12} ${foot}Q${x} ${foot + w * 0.5} ${x - w * 1.12} ${foot}Z`, p.lin(x - w, 0, x + w, 0, [0, c.own], [1, c.body]), { rim: c.hot, from: [w * 0.22, 0], on: p.fill(`M${x - w * 2} ${wet}q${w * 0.7} ${-w * 0.5} ${w * 1.3} 0t${w * 1.4} 0t${w * 1.4} 0V104H${x - w * 2}Z`, c.ink) });
    const star = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 78) * (Math.PI / 180), r = i % 2 === 0 ? 14 : 5.4; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join("L");
    return p.sky(76, [0, c.low], [0.5, c.haze], [1, c.hot]) + p.sea(76, [0, c.hot], [0.4, c.haze], [1, c.low]) + p.line("M0 76H200", c.own, 1.2, 0.7) + leg(88, 4, 79, 46) + leg(112, 4, 79, 46) + leg(60, 6.500, 82, 42) + leg(136, 11, 85, 33) + p.fill("M-4-4H204V6H-4ZM50 0H150V13H50Z", c.body) + leg(24, 13, 90, 36) + leg(186, 12, 90, 38) + p.fill("M-4-4H204V7H-4Z", c.ink) + p.line("M4 14L56-4M198 14L146-4", c.ink, 5) +
      p.fill("M56 86H66V104H54ZM127 90H146L149 104H124Z", c.own, 0.4) + p.line("M44 88H84M96 92H150M60 97H110", c.own, 1.4, 0.6) + p.at(134, 49, p.solid(`M${star}Z`, c.warm, { rim: c.hot, from: [1, 1.2] }) + p.line(`M${star}Z`, c.warm, 2.6), 8, 1.1);
  },
  sluice: (p) => {
    const { c } = p;
    const water = "M54 44H146C147 58 156 74 176 88V104H24V88C44 74 53 58 54 44Z";
    return p.sky(100, [0, c.deep], [1, c.top]) + p.fill("M54 6H146V50H54Z", c.ink) + p.solid("M52-4H148V36H52Z", p.lin(0, 0, 0, 36, [0, c.body], [1, c.own]), { rim: c.ink, from: [0, 0], on: p.line("M64-4V40M80-4V40M96-4V40M112-4V40M128-4V40", c.ink, 2, 0.8) + p.line("M52 22H148", c.ink, 7) + p.line("M52 20H148", c.low, 1.6) }) + p.line("M53 37H147", c.hot, 2.6) + p.solid("M94-4H106V26H94Z", c.ink, { rim: c.haze, from: [1.4, 0], on: p.line("M94 4H106M94 11H106M94 18H106", c.own, 2) }) +
      p.fill(water, p.lin(0, 42, 0, 92, [0, c.sea], [0.3, c.own], [0.75, c.low], [1, c.haze])) + p.line("M60 48C58 62 48 76 36 86M88 48C86 62 80 78 72 90M124 48C126 60 132 76 140 88", c.haze, 2.4, 0.8) + p.line("M74 47C72 62 64 78 54 90M108 48C108 62 110 78 112 90M137 47C139 60 148 74 160 84", c.hot, 3.4) + p.line("M66 48C64 58 58 70 50 80M98 50C97 62 94 74 90 84M130 49C132 60 138 72 146 82", c.sky, 1.8, 0.7) +
      p.solid("M20-4H54V46L49 60L16 66Z", p.lin(22, 0, 54, 0, [0, c.sea], [1, c.body]), { rim: c.haze, from: [2, 1], on: p.line("M20 14H54M20 32H54M20 49H54M38 14V32M32 32V49", c.ink, 1.8, 0.6) }) + p.solid("M180-4H146V46L151 60L184 66Z", p.lin(146, 0, 178, 0, [0, c.sea], [1, c.top]), { rim: c.haze, from: [2, 1], on: p.line("M180 14H146M180 32H146M180 49H146M162 14V32M168 32V49", c.ink, 1.8, 0.6) }) +
      p.fill(billow("-10 110 -8 88 8 80 24 80 36 86 50 82 62 88 78 84 92 90 108 85 122 90 136 83 150 87 164 80 180 80 194 84 208 90 210 110"), c.hot) + p.fill(billow("0 110 6 96 24 94 42 98 60 95 82 99 104 95 126 99 148 94 170 97 188 94 204 110"), c.low, 0.6) + p.specks([[34, 74, 1.8], [24, 70, 1.2], [170, 74, 1.8], [178, 68, 1.2], [160, 70, 1.3], [62, 76, 1.2], [132, 74, 1.4]], c.hot);
  },
  tonight: (p) => {
    const { c } = p;
    const reed = (x: number, y: number, tip: number, to: number) => p.line(`M${x} 104Q${x} ${y} ${to} ${tip}`, c.ink, 2.4) + p.at(to, tip, p.fill("M-3-9C-3-13 3-13 3-9V8C3 12-3 12-3 8Z", c.ink) + p.line("M0-12V-19", c.ink, 1.4), (to - x) * 1.1);
    return p.sky(66, [0, c.top], [0.55, c.sky], [1, c.own]) + p.stars(12, 34) + p.glow(116, 64, 112, c.warm, 0.85) + p.inside("M0 0H200V66H0Z", p.fill(oval(116, 84, 66), p.lin(0, 18, 0, 66, [0, c.hot], [0.45, c.warm], [1, c.warm])) + p.fill(oval(100, 38, 9, 6) + oval(134, 34, 6, 4) + oval(146, 52, 10, 5) + oval(116, 54, 7, 4) + oval(78, 58, 8, 4), c.low, 0.28)) + p.sea(66, [0, c.sky], [1, c.deep]) + p.line("M0 66H200", c.hot, 1.2, 0.7) + p.glitter(116, 66, 100, 86, c.warm, 1) +
      reed(24, 40, 20, 34) + reed(38, 50, 38, 50) + reed(12, 56, 40, 8) + reed(50, 70, 54, 66) + p.line("M18 104Q22 60 4 30M30 104Q32 66 56 62M44 104Q46 80 34 58M8 104Q8 80 22 66M54 104Q58 86 74 80", c.ink, 2);
  },
  comet: (p) => {
    const { c } = p;
    const at = (t: number, bend: number) => [58 + 150 * t, 54 - 62 * t ** 0.86 - bend * t * (1 - t)] as const, tail = (bend: number, wide: number, color: string, o: number) => p.fill(ribbon(traced((t) => at(t, bend), (t) => 9 + wide * t, 7)), color, o);
    const comet = tail(4, 62, p.lin(58, 0, 206, 0, [0, c.hot, 0.8], [0.5, c.low, 0.6], [1, c.own, 0.25]), 1) + tail(12, 26, p.lin(58, 0, 200, 0, [0, c.hot], [1, c.haze, 0.35]), 1) + p.line("M66 50C100 26 140 2 176-14M66 56C110 40 150 22 204 10M62 47C86 24 104 8 122-8", c.hot, 1.4, 0.55) + p.fill(oval(57, 54, 10), c.hot);
    return p.sky(74, [0, c.top], [0.6, c.sky], [1, c.own]) + p.stars(18, 66) + p.inside("M0 0H200V74H0Z", p.glow(57, 54, 52, c.glow, 1) + comet) + p.sea(74, [0, c.sky], [1, c.deep]) + p.line("M0 74H200", c.haze, 1.2, 0.8) + p.glitter(60, 75, 100, 46, c.hot, 1) + p.line("M88 80H118M100 86H146M124 92H182M96 96H128", c.haze, 1.6, 0.5) + p.fill("M-4 104V84C8 80 16 82 24 86C32 90 36 96 40 104Z", c.ink);
  },
  groundswell: (p) => {
    const { c } = p;
    // Three long backs of water, and one string of floats that goes over each and is hidden behind it.
    const near = "M-6 74C40 66 74 54 112 54S180 66 206 76", next = "M-6 42C30 38 60 46 98 40S164 28 206 34", far = "M-6 24C40 18 80 24 122 20S180 24 206 20";
    const bead = ([x, y, r]: readonly [number, number, number]) => p.fill(oval(x, y + r * 0.8, r * 1.5, r * 0.5), c.ink, 0.45) + p.solid(oval(x, y, r), c.warm, { rim: c.hot, from: [r * 0.24, r * 0.3] }), beads = (...at: readonly (readonly [number, number, number])[]) => at.map(bead).join("");
    const gleam = (x: number, y: number, w: number) => `M${x - w} ${y}Q${x} ${y - w * 0.12} ${x + w} ${y + w * 0.05}Q${x} ${y + w * 0.1} ${x - w} ${y}Z`;
    return p.sky(26, [0, c.sky], [1, c.haze]) + p.glow(60, 18, 60, c.hot, 0.9) + p.fill(`${far}V104H-6Z`, p.lin(0, 18, 0, 46, [0, c.low], [1, c.sea])) + p.line(far, c.hot, 1.4) + p.line("M156 25C153 22 152 20 153 18", c.ink, 1.2) + beads([156, 26, 2], [152, 21.500, 1.7]) +
      p.fill(`${next}V104H-6Z`, p.lin(0, 32, 0, 76, [0, c.low], [0.25, c.own], [1, c.top])) + p.line(next, c.hot, 1.8) + p.fill(gleam(40, 50, 22) + gleam(72, 47, 14) + gleam(176, 46, 18), c.haze, 0.8) + p.line("M118 58C132 54 142 44 146 31", c.ink, 1.6) + beads([133, 52, 4.2], [142, 43, 3.6], [146, 34, 3]) +
      p.fill(`${near}V104H-6Z`, p.lin(0, 54, 0, 104, [0, c.haze], [0.1, c.low], [0.36, c.sea], [1, c.deep])) + p.line(near, c.hot, 2.4) + p.fill(gleam(146, 70, 26) + gleam(170, 82, 26) + gleam(134, 86, 18) + gleam(36, 78, 14), c.haze, 0.7) + p.line("M-6 102C40 100 84 84 112 55", c.ink, 2.2) + beads([18, 98, 8.500], [46, 92, 8], [72, 82, 7.200], [94, 70, 6.200], [109, 58, 5.400]);
  },
  hush: (p) => {
    const { c } = p;
    const bell = "M87 16H113C126 17 130 28 131 40C132 52 138 58 148 63C150 67 148 70 146 71H54C52 70 50 67 52 63C62 58 68 52 69 40C70 28 74 17 87 16Z";
    return p.sky(100, [0, c.low], [0.5, c.haze], [1, c.hot]) + p.fill("M-4 40C30 30 60 44 100 36S180 30 204 40V54C170 46 140 58 100 52S30 46-4 56ZM-4 78C40 68 80 84 120 76S180 72 204 80V92C160 84 120 96 80 90S20 86-4 94Z", c.hot, 0.6) +
      p.solid("M-4-6H204V6H-4Z", c.ink, { rim: c.hot, from: [0, 0] }) + p.fill("M-4-2C20 2 30-1 44 2S70 0 84 3S120-1 136 2S170-1 204 2V-6H-4Z", c.hot) + p.line("M92 16V11C92 4 108 4 108 11V16", c.ink, 5) + p.fill(oval(100, 69, 46, 9.500), c.ink) + p.fill(oval(100, 70, 40, 7), c.deep) +
      p.solid(bell, p.lin(54, 0, 148, 0, [0, c.own], [0.4, c.body], [1, c.ink]), { rim: c.hot, from: [2.4, 1.2], on: p.line("M52 58C70 65 130 65 148 58M66 47C80 52 120 52 134 47", c.ink, 2.2, 0.6) + p.fill("M70 10H128V26C122 30 119 25 114 29C110 34 106 26 100 28C95 30 94 36 89 33C84 30 82 38 76 36L68 40Z", c.hot) }) + p.fill("M50 67C66 77 134 77 150 67C148 72 144 73 140 73C120 79 80 79 60 73C56 73 52 72 50 67Z", c.sea) +
      p.line("M100 70V78", c.ink, 5) + p.fill("M92 90L84 106H93L98 92ZM106 90L118 104L108 108L101 92Z", c.warm) + p.solid("M86 80C88 72 112 72 114 80C118 88 112 96 100 96S82 88 86 80Z", c.warm, { rim: c.hot, from: [1.6, 1.6], on: p.line("M84 82C94 88 108 86 118 80M88 92C96 90 108 92 114 88", c.sea, 1.5, 0.6) });
  },
  spring: (p) => {
    const { c } = p;
    const house = (x: number, w: number, eave: number, ridge: number, tone: string) => p.solid(`M${x} 62V${eave}L${x + w / 2} ${ridge}L${x + w} ${eave}V62Z`, p.lin(0, ridge, 0, 62, [0, c.ink], [1, tone]), { rim: c.hot, from: [-1.6, 1.8] }) + p.line(`M${x - 3} ${eave + 3}L${x + w / 2} ${ridge - 1}L${x + w + 3} ${eave + 3}`, c.ink, 3.4);
    const pane = (x: number, y: number, w: number, h: number, lit = false) => p.fill(`M${x} ${y}h${w}v${h}h${-w}Z`, lit ? c.warm : c.own) + p.line(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, c.ink, 1.2);
    const [street, below] = p.twin(62, p.fill("M58 26V10H65V20ZM150 30V14H156V34Z", c.ink) + house(110, 42, 34, 10, c.body) + house(38, 38, 38, 16, c.body) + house(74, 38, 30, 4, c.sea) + pane(48, 44, 7, 9) + pane(61, 44, 7, 9) + pane(86, 26, 14, 14, true) + pane(120, 40, 8, 10) + pane(90, 47, 5, 8) + pane(134, 40, 8, 10) + p.fill("M100 45H109V62H100Z", c.warm) + p.fill("M109 45L103 47V62H109Z", c.ink) + p.fill(oval(93, 17, 3), c.own));
    return p.sky(62, [0, c.top], [0.5, c.sky], [1, c.haze]) + p.stars(12, 34) + p.fill("M-4 62V46L10 34L24 46V62ZM166 62V42L180 28L194 42V62Z", c.own, 0.7) + p.sea(62, [0, c.hot], [0.4, c.haze], [1, c.low]) + p.inside("M0 62H200V100H0Z", below) + p.fill("M0 62H200V100H0Z", p.lin(0, 62, 0, 100, [0, c.haze, 0.35], [1, c.haze, 0.8])) + street + p.line("M0 62H200M22 70H52M66 74H124M140 69H176M46 80H78M104 82H150M80 89H112", c.hot, 1.6, 0.95) + p.line("M84 68H106M88 78H102", c.warm, 1.8);
  },
  highwater: (p) => {
    const { c } = p;
    const step = (y: number, w: number, h: number) => p.fill(`M${100 - w} ${y}H${100 + w}V${y + h}H${100 - w}Z`, c.sea) + p.line(`M${100 - w} ${y}H${100 + w}`, c.haze, 1.8);
    let courses = ""; for (let i = 0; i < 7; i++) { const y = 4 + i * 9; courses += `M-4 ${y}H204`; for (let x = (i % 2) * 14 - 6; x < 204; x += 28) courses += `M${x} ${y}v9`; }
    return p.fill("M0 0H200V66H0Z", p.lin(0, 0, 0, 66, [0, c.deep], [1, c.body])) + p.line(courses, c.ink, 1.3, 0.7) + p.glow(100, 38, 76, c.warm, 0.9) + p.solid("M75 58V32C75 8 125 8 125 32V58H117V33C117 17 83 17 83 33V58Z", c.own, { rim: c.haze, from: [1.6, 1.4], on: p.line("M74 44H84M74 32L84 34M83 16L90 22M100 10V20M117 16L110 22M126 32L116 34M126 44H116", c.ink, 1.3, 0.6) }) + p.fill("M83 52V33C83 17 117 17 117 33V52Z", p.rad(100, 40, 34, [0, c.hot], [1, c.warm])) + p.solid("M117 22V52L129 60V30Z", c.ink, { rim: c.warm, from: [1.6, 0] }) +
      step(52, 28, 6) + step(58, 38, 9) + p.sea(65, [0, c.own], [0.3, c.sky], [1, c.deep]) + p.line("M56 71H144M46 78H154M34 87H166", c.haze, 1.6, 0.35) + p.fill("M84 65H116L132 104H68Z", p.lin(0, 65, 0, 100, [0, c.warm, 0.95], [1, c.warm, 0.25])) + p.glitter(100, 65, 100, 44, c.hot, 1) + p.line("M0 65H200", c.hot, 1.8) + p.line("M10 72H44M150 74H190M20 84H52M148 90H182", c.haze, 1.4, 0.6);
  },
  current: (p) => {
    const { c } = p;
    // Whatever is rooted leans the way the cold goes, and what is loose in it is drawn out.
    const kelp = (x: number, y: number, size: number, color: string, turn: number) => p.at(x, y, p.line("M0 0C-6-26-4-48 10-62S44-78 70-68", color, 3.2) + p.line("M-4-23h0M-4-38h0M2-52h0M15-65h0M32-71h0M50-72h0", color, 6.4) + p.fill([[-3, -16, -40], [-4, -30, -30], [-1, -44, -22], [22, -68, -8], [40, -72, 4], [58, -71, 14], [70, -68, 26], [34, -70, 24]].map(([u, v, turn]) => { const a = (turn! * Math.PI) / 180, at = (l: number, w: number) => `${Math.round(u! + l * Math.cos(a) - w * Math.sin(a))} ${Math.round(v! + l * Math.sin(a) + w * Math.cos(a))}`; return `M${u} ${v}C${at(8, -7)} ${at(20, 0)} ${at(32, -3)}C${at(22, 7)} ${at(10, 4)} ${u} ${v}Z`; }).join(""), color), turn, size);
    const band = (off: number, wide: number, wave = 0) => ribbon([[-8, 40, 4], [30, 24, 7], [66, 20, 11], [98, 35, 15], [128, 53, 19], [164, 57, 25], [208, 44, 34]].map(([x, y, w], i) => `${x} ${(y! + off * w! + wave * (i % 2)).toFixed(1)} ${(w! * wide).toFixed(1)}`).join(" "));
    const drop = (x: number, y: number, r: number, turn: number) => p.at(x, y, p.fill(oval(0, 0, r * 2.2, r), c.haze, 0.3) + p.line(oval(0, 0, r * 2.2, r), c.hot, 1.2), turn);
    return p.sky(100, [0, c.own], [0.5, c.sea], [1, c.top]) + p.fill("M40-4H64L30 104H-30ZM110-4H124L118 104H84ZM160-4H190L206 104H164Z", c.haze, 0.13) + kelp(92, 104, 0.58, c.top, 0) + p.fill(band(0, 1.7), c.low, 0.45) + p.fill(band(0, 1), c.haze) + p.fill(band(-0.28, 0.16, 2) + band(0.2, 0.12, -3), c.hot) + p.fill(band(0.36, 0.14, 2) + band(-0.05, 0.08, -1), c.low) +
      kelp(20, 108, 1, c.ink, 2) + kelp(136, 106, 0.72, c.ink, 12) + p.fill("M-4 95C50 90 110 99 204 93V104H-4Z", c.ink) + drop(118, 25, 3, 34) + drop(160, 34, 3.6, -4) + drop(92, 12, 1.8, 28) + p.fill(oval(106, 14, 1.7, 1.2) + oval(132, 33, 2, 1.4) + oval(142, 27, 1.5, 1.1) + oval(178, 26, 2.2, 1.4) + oval(76, 7, 1.5, 1), c.hot);
  },
  sandbar: (p) => {
    const { c } = p;
    const bar = "M-6 57C6 48 26 45 52 44C84 42 104 38 132 39S184 42 206 40V72C186 77 168 71 146 74S108 80 84 75S38 72 20 68S-2 64-6 63Z";
    const bird = (x: number, y: number, s: number, side = 1) => p.at(x, y, p.line("M-1-7V0M2-7V0", c.ink, 1) + p.fill("M-8-8C-4-13 2-14 5-12C5-17 8-18 10-17L17-15.500L10-14.500C8-9 2-6-2-7Z", c.ink), 0, `${side * s} ${s}`);
    // Each rib is a step down: its lip in the light, its face in the shade.
    const ribs = [[34, 52, 84, 47, 178, 50, 3], [10, 59, 70, 56, 196, 58, 4.5], [44, 67, 100, 65, 206, 67, 4]] as const, rib = (off: number, k: number) => ribs.map(([a, b, d, e, f, g, w]) => ribbon(`${a} ${b + off} 0 ${d} ${e + off} ${w * k} ${(d + f) / 2} ${e + 2 + off} ${w * k} ${f} ${g + off} 0`)).join("");
    return p.sky(13, [0, c.sky], [1, c.haze]) + p.fill("M0 13H200V60H0Z", p.lin(0, 13, 0, 44, [0, c.sea], [1, c.deep])) + p.line("M10 20H60M96 18H150M168 23H196M40 26H84M116 27H128", c.own, 1.3, 0.8) + p.sea(58, [0, c.own], [0.4, c.sea], [1, c.deep]) +
      p.fill(ribbon("70 25 0 96 23 3 130 24 4 160 22 1") + ribbon("-4 31 2 20 29 4 44 31 0"), c.haze) + p.fill(billow("-6 56 2 49 12 48 26 40 36 42 47 34 66 35 74 41 86 38 95 40 112 34 120 36 133 26 152 23 168 28 176 36 190 33 206 36 206 50 180 50 150 48 120 48 90 50 60 52 30 54"), c.hot) + p.fill(billow("20 54 30 47 42 49 52 44 66 45 78 47 90 44 104 41 118 42 128 37 142 38 154 34 168 38 182 42 206 42 206 54 170 50 130 50 90 52 50 54"), c.low, 0.7) + p.specks([[60, 24, 1.8], [52, 27, 1.4], [70, 29, 1.3], [142, 15, 2], [152, 12, 1.4], [160, 18, 1.8], [132, 19, 1.4], [170, 22, 1.2]], c.hot) +
      p.fill("M-6 66C40 74 84 82 146 80S190 80 206 78V92C160 96 60 92-6 74Z", c.haze, 0.35) + p.solid(bar, p.lin(0, 40, 0, 78, [0, c.hot], [1, c.haze]), { rim: c.own, from: [0, -2] }) + p.fill(bar, c.warm, 0.4) +
      p.fill(rib(0, 1), c.own, 0.8) + p.fill(rib(-2.4, 0.5), c.hot, 0.9) + bird(116, 56, 0.9) + bird(98, 53, 0.65, -1) + p.line("M30 88H88M110 91H170M70 96H120", c.haze, 1.2, 0.5);
  },
};
