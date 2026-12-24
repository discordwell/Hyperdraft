// The Tide: moon silver and long swells.

import { billow, oval, type Picture, ribbon, spark, traced } from "./kit.ts";
import { lights } from "./skin.ts";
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
    // A long glass laid on a far light: the thing in the hand big, what it sees small and bright.
    const glass = p.solid("M-84-9H-50V9H-84Z", c.body, { rim: c.haze, from: [0, 2.2] }) + p.solid("M-54-13H4V13H-54Z", p.lin(0, -13, 0, 13, [0, c.low], [0.45, c.own], [1, c.body]), { rim: c.hot, from: [0, 2] }) + p.solid("M0-18H62V18H0Z", p.lin(0, -18, 0, 18, [0, c.haze], [0.4, c.low], [1, c.sea]), { rim: c.hot, from: [0, 2.4] }) +
      p.solid("M-88-12H-80V12H-88ZM-56-15H-49V15H-56ZM-3-21H5V21H-3ZM57-22H67V22H57Z", c.warm, { rim: c.hot, from: [0, 2.2], on: p.fill("M-90 6H70V24H-90Z", c.ink, 0.35) }) + p.fill(oval(67, 0, 5, 21), c.hot);
    return p.sky(74, [0, c.top], [0.55, c.sky], [1, c.low]) + p.stars(16, 40) + p.fill("M136 22L210-6V62Z", p.lin(136, 0, 206, 0, [0, c.hot, 0.55], [1, c.hot, 0.05])) + p.sea(74, [0, c.own], [0.4, c.sea], [1, c.deep]) + p.glow(180, 40, 34, c.warm, 1) + p.fill("M160 74C166 62 172 58 180 57S196 62 204 74Z", c.ink) + p.fill("M176 58L177.500 38H183.500L185 58Z", c.body) + p.fill("M175.500 32H185.500V39H175.500Z", c.warm) + p.fill("M174 33L180.500 26L187 33Z", c.ink) + p.glitter(180, 74, 98, 22, c.warm, 0.8) +
      p.at(80, 52, glass, -20, 1.02) + p.line("M6 88H54M70 94H118", c.haze, 1.3, 0.5);
  },
  under: (p) => {
    const { c } = p;
    // One coil over another, each narrower and deeper, down into the eye.
    const arm = (from: number, wide: number, color: string, o: number, r0 = 1) => p.fill(ribbon(traced((t) => { const r = r0 * (112 * (1 - t) ** 1.25 + 12), a = from + t * 6.6; return [118 + r * 1.12 * Math.cos(a) - 14 * (1 - t), 30 + 30 * t ** 1.1 + r * 0.4 * Math.sin(a)]; }, (t) => 2 * wide * (1 - t * 0.78) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05))), 18)), color, o);
    return p.sky(100, [0, c.low], [0.3, c.sea], [1, c.top]) + p.fill(oval(112, 48, 84, 38), p.rad(118, 58, 84, [0, c.ink], [0.4, c.top], [1, c.sea, 0])) + arm(0.4, 9, c.own, 0.9) + arm(2.5, 8, c.low, 0.95) + arm(4.6, 6.5, c.haze, 1) + arm(3.6, 3, c.hot, 1) + p.fill(oval(119, 63, 17, 7.500), c.ink) + p.line("M102 63C104 72 134 73 136 62", c.hot, 1.8, 0.9);
  },
  low: (p) => {
    const { c } = p;
    // A small boat, and how much there is under it.
    const whale = "M-58-4C-44-22-8-26 24-18C40-14 50-8 58-2C68-8 80-10 90-18C88-6 84 0 76 4C84 8 88 14 88 24C78 18 68 12 56 8C40 18 12 24-16 22C-40 20-58 10-58-4Z";
    return p.sky(20, [0, c.sky], [1, c.haze]) + p.fill("M0 20H200V104H0Z", p.lin(0, 20, 0, 100, [0, c.low], [0.25, c.sea], [0.6, c.body], [1, c.ink])) + p.rays(100, 6, 110, 7, 50, 130, c.hot, 0.4) + p.line("M-4 20C20 17 40 23 62 20S104 17 126 20S180 23 204 19", c.hot, 2) +
      p.fill("M84 13H116L110 23H90Z", c.ink) + p.line("M99 13V-1", c.ink, 2) + p.fill("M101-1L113 11H101Z", c.hot) + p.at(96, 68, p.solid(whale, p.lin(0, -22, 0, 24, [0, c.own], [0.5, c.body], [1, c.ink]), { rim: c.haze, from: [0, 2.2] }) + p.fill(oval(-40, -4, 3.4), c.warm) + p.line("M-56 6C-46 8-38 8-30 4", c.ink, 1.8) + p.solid("M-12 14C-8 26 2 34 16 36C14 26 10 20 6 14Z", c.body, { rim: c.low, from: [1.2, 0] }), 4, 1.06) + p.specks([[34, 50, 1.8], [30, 42, 1.4], [38, 36, 1.2], [168, 44, 1.4], [174, 36, 1.1]], c.haze, 0.8);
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
    // One boat, by day and by night: the same wave under it, the same place in it.
    const scene = (day: boolean, x: number) => {
      const wave = `M${x - 62} 74C${x - 44} 62 ${x - 28} 62 ${x - 12} 70S${x + 26} 78 ${x + 44} 66S${x + 62} 64 ${x + 70} 66V104H${x - 62}Z`;
      return p.fill("M-4-4H204V104H-4Z", day ? p.lin(0, 0, 0, 74, [0, c.low], [0.6, c.haze], [1, c.hot]) : p.lin(0, 0, 0, 74, [0, c.top], [0.6, c.sky], [1, c.own])) + (day ? p.glow(x - 22, 20, 40, c.warm, 1) + p.fill(oval(x - 22, 20, 10), c.warm) : p.stars(26, 50) + p.moon(x - 22, 20, 10)) +
        p.at(x + 4, 66, p.solid("M-24-4H24L15 9H-15Z", day ? c.body : c.ink, { rim: day ? c.hot : c.haze, from: [0, 1.8] }) + p.line("M0-4V-44", c.ink, 2.4) + p.solid("M3-43L25-10H3Z", day ? c.hot : c.low, { rim: day ? c.warm : c.hot, from: [1.6, 0] }) + p.solid("M-3-38V-10H-20Z", day ? c.haze : c.own, { rim: c.hot, from: [0, 1.4] }), -5) +
        p.solid(wave, day ? p.lin(0, 60, 0, 100, [0, c.own], [1, c.sea]) : p.lin(0, 60, 0, 100, [0, c.sea], [1, c.deep]), { rim: c.hot, from: [0, 2] }) + p.line(`M${x - 34} 86H${x - 6}M${x + 8} 92H${x + 40}`, day ? c.haze : c.warm, 1.4, 0.7);
    };
    return p.inside("M-4-4H107L93 104H-4Z", scene(true, 52)) + p.inside("M107-4H204V104H93Z", scene(false, 150)) + p.line("M107-4L93 104", c.hot, 2.6);
  },
  highwater: (p) => {
    const { c } = p;
    // Two suns come up side by side, each with its own road on the water.
    const sun = (x: number) => p.glow(x, 62, 46, c.warm, 1) + p.rays(x, 62, 58, 9, 190, 350, c.hot, 0.6) + p.fill(`M${x - 25} 64A25 25 0 0 1 ${x + 25} 64Z`, p.lin(0, 38, 0, 64, [0, c.hot], [1, c.warm]));
    return p.sky(64, [0, c.top], [0.45, c.sky], [0.85, c.low], [1, c.haze]) + p.stars(12, 24) + sun(64) + sun(136) + p.sea(64, [0, c.own], [0.3, c.sea], [1, c.deep]) + p.line("M0 64H200", c.hot, 1.6) + p.glitter(64, 64, 100, 46, c.warm, 1) + p.glitter(136, 64, 100, 46, c.warm, 1) + p.line("M4 74H26M176 78H198M92 88H108", c.haze, 1.3, 0.5);
  },
  current: (p) => {
    const { c } = p, blood = lights.brine.warm;
    // The flank of something large going by, and three cuts in it that have not closed.
    const flank = "M-10 40C30 16 90 8 140 18C170 24 192 34 210 48V86C180 92 130 96 80 88C40 82 10 72-10 62Z";
    const cut = (x: number, y: number, s: number) => p.at(x, y, p.fill("M12-26C16-10 8 12-10 28C-10 10-4-12 12-26Z", c.ink) + p.fill("M11-21C13-8 6 10-7 22C-7 8-2-10 11-21Z", blood) + p.fill("M10-16C11-8 6 4-2 12C-2 2 2-8 10-16Z", c.warm, 0.85), 0, s);
    const drop = (x: number, y: number, r: number) => `M${x} ${y - r * 2}C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.4} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * 0.4} ${x - r * 0.5} ${y - r} ${x} ${y - r * 2}Z`;
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.low], [0.35, c.own], [1, c.top])) + p.rays(70, -20, 130, 8, 30, 140, c.hot, 0.5) + p.solid("M52 20C58 4 74-6 96-10C90 2 92 12 100 18Z", c.body, { rim: c.haze, from: [1.6, 1.6] }) +
      p.solid(flank, p.lin(0, 14, 0, 92, [0, c.sea], [0.5, c.body], [1, c.ink]), { rim: c.hot, from: [0, 2.6], on: p.fill("M-10 70C40 78 120 82 210 66V110H-10Z", c.low, 0.35) + p.line("M168 26C160 40 160 60 170 76", c.ink, 3, 0.7) }) + p.fill(oval(186, 46, 4.2), c.ink) + p.fill(oval(187.200, 44.800, 1.4), c.hot) +
      cut(64, 46, 1.02) + cut(94, 46, 1.16) + cut(124, 48, 1.02) + p.fill(drop(56, 86, 3.4) + drop(83, 92, 4.4) + drop(112, 86, 3.2) + drop(70, 97, 2.4), blood);
  },
  sandbar: (p) => {
    const { c } = p;
    // Two rows of full sacks and one on top, and the sea on the far side of them.
    const sack = p.solid("M-27-6C-25-13-14-14 0-13S25-14 27-6C30 0 29 8 25 11C12 14-12 14-25 11C-30 8-30 0-27-6Z", p.lin(0, -14, 0, 13, [0, c.haze], [0.5, c.low], [1, c.own]), { rim: c.hot, from: [0.8, 2.4], on: p.line("M-19-9C-22-2-22 4-19 9M19-9C22-2 22 4 19 9", c.sea, 1.6, 0.8) }) + p.line("M-10 1C-4 3 4 3 10 1", c.sea, 1.4, 0.6);
    return p.sky(60, [0, c.top], [0.6, c.sky], [1, c.low]) + p.stars(12, 34) + p.fill("M-4 34C16 26 30 40 50 32S88 24 108 34S150 24 170 32S196 30 204 26V80H-4Z", p.lin(0, 28, 0, 78, [0, c.own], [1, c.deep])) + p.line("M-4 34C16 26 30 40 50 32S88 24 108 34S150 24 170 32S196 30 204 26", c.hot, 2.2, 0.9) + p.burst(46, 44, 200, 330, 8, 40, c.hot, 0.6) + p.burst(158, 42, 215, 335, 6, 30, c.haze, 0.6) +
      p.fill("M-4 86H204V104H-4Z", c.ink) + p.many(sack, [[12, 82, -3, 1], [66, 84, 2, 1], [121, 83, -2, 1], [177, 84, 3, 1], [40, 63, 3, 1], [95, 62, -3, 1], [150, 63, 2, 1], [70, 42, -4, 1], [124, 42, 4, 1]]);
  },
};
