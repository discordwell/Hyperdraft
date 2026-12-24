// The Wings: dawn air and dust.

import { billow, oval, type Picture, puffs, ribbon, spark, traced } from "./kit.ts";
import { lantern, moth, rope } from "./things.ts";

export const wings: Readonly<Record<string, Picture>> = {
  diver: (p) => {
    const { c } = p;
    const bird = p.solid("M8-4C-4-24-14-44-50-56C-40-38-40-18-20 2Z", c.body) + p.fill("M-28-7L-70-9L-60-3L-72 2L-58 5L-64 10L-28 8Z", c.ink) +
      p.solid("M36-6C28-18 14-18 4-14C-10-11-26-8-40-2C-30 13-4 19 16 15C28 13 36 6 36-6Z", c.own, { on: p.fill("M36 0C24 6 0 0-34 4C-22 20 10 22 30 14Z", c.warm) + p.fill("M12 2C18-3 27-1 31 3L22 12C16 12 11 7 12 2Z", c.hot) + p.specks([[10, -12, 1.2], [16, -14, 1.2], [22, -14.5, 1.2], [4, -10, 1.2]], c.rim) }) +
      p.solid("M12-5C4-28-10-58-60-72C-50-52-48-22-18 5C-6 8 6 4 12-5Z", c.own, { on: p.fill("M-60-72C-50-52-48-22-18 5L-10-2C-30-20-34-46-60-72Z", c.body) + p.line("M2-2C-12-14-26-34-44-58M-6 3C-20-10-34-30-50-58", c.ink, 1.4, 0.5) }) + p.fill("M33-7L84 3L33 5Z", c.ink) + p.line("M35-6L80 2.5", c.rim, 1, 0.6) + p.fill(oval(26, -6, 3), c.ink) + p.fill(oval(27, -7, 1), c.hot);
    return p.sky(84, [0, c.top], [0.55, c.sky], [0.85, c.low], [1, c.haze]) + p.fill("M0 84H200V100H0Z", p.lin(0, 84, 0, 100, [0, c.sky], [1, c.deep])) + p.line("M60-4L44-20M22 50L4 36M96 12L76-6M44 72L22 56", c.hot, 1.4, 0.6) + p.at(84, 38, bird, 31, 1.12) +
      p.line("M136 86A26 5 0 0 0 188 86A26 5 0 0 0 136 86M148 85A14 2.6 0 0 1 176 85", c.hot, 1.6) + p.specks([[148, 76, 1.8], [174, 74, 2], [181, 65, 1.3], [140, 80, 1.3]], c.hot);
  },
  echo: (p) => {
    const { c } = p;
    // A nautilus cut open. Its wall turns outward by the same share each turn, and the light comes in by its mouth.
    const at = (t: number, k = 1): readonly [number, number] => { const r = 66 * Math.exp(-0.2 * t) * k; return [94 + r * Math.cos(0.3 - t) * 1.1, 51 + r * Math.sin(0.3 - t)]; };
    const to = (...points: readonly (readonly [number, number])[]) => points.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join(" ");
    const wall = (t: number) => { const [a, b] = [at(t), at(t + 6.2832)], [e] = [at(t + 0.5, 0.8)]; return [a, [(a[0] + b[0]) / 2 + (e[0] - a[0]) * 0.3, (a[1] + b[1]) / 2 + (e[1] - a[1]) * 0.3], b] as const; };
    const rooms = [c.hot, c.hot, c.glow, c.haze, c.haze, c.low, c.low, c.warm, c.warm, c.sky, c.sky, c.sea, c.sea, c.sea, c.top, c.top, c.top, c.top, c.top, c.top].map((color, i) => {
      const t = i * (i < 2 ? 0.55 : 0.5), step = i < 1 ? 0.55 : 0.5, [a, m, b] = wall(t), [a2, m2, b2] = wall(t + step);
      return p.fill(`M${to(a)}Q${to(at(t + step / 2, 1.03), a2)}Q${to(m2, b2)}L${to(b)}Q${to(m, a)}`, color);
    });
    const round = (k: number) => `M${to(at(0.2, k))}` + [0, 1, 2, 3, 4, 5, 6].map((i) => `Q${to(at(0.65 + i * 0.9, k * 1.11), at(1.1 + i * 0.9, k))}`).join("");
    return p.sky(76, [0, c.ink], [0.4, c.body], [0.75, c.top], [1, c.low]) + p.sea(76, [0, c.haze], [0.3, c.sky], [1, c.top]) + p.glow(168, 74, 80, c.glow, 1) + p.line(round(1), c.hot, 5.5, 0.9) + `<g stroke="${c.body}" stroke-width="2.2">${rooms.join("")}</g>` + p.line(round(0.88), c.body, 9, 0.16) + p.glow(150, 62, 44, c.hot, 0.6) + p.fill("M0 88C24 86 44 78 70 77S128 80 152 87 186 92 200 92V100H0Z", c.body) + p.line("M44 82.500C58 77 82 76 104 77S140 83 152 87", c.hot, 1.2, 0.8) +
      p.specks([[168, 58, 1.8], [178, 72, 2.4], [186, 56, 1.4], [160, 84, 1.6], [174, 42, 1.3], [190, 84, 1.8], [146, 80, 1.2]], c.hot);
  },
  openjar: (p) => {
    const { c } = p;
    // The jar lies on its side with its mouth to the open air, and they are finding it out one by one.
    const jar = "M-46-20C-46-26-42-28-36-28H16C24-28 26-20 34-19H44V19H34C26 20 24 28 16 28H-36C-42 28-46 26-46 20Z";
    const fly = (x: number, y: number, s: number, turn: number) => p.fill(oval(x, y, Math.round(11 * s)), c.glow, 0.3) + p.glow(x, y, 20 * s, c.warm, 0.8) + p.at(x, y, p.fill("M4-1C-4-6-8-14-4-19C3-17 7-9 6-1ZM6-1C6-9 12-16 18-16C19-9 14-3 7 0Z", c.hot, 0.8) + p.fill(oval(9, 1, 5, 2.800), c.ink) + p.fill(oval(-1, 1.5, 6.500, 5), c.hot), turn, s);
    return p.sky(82, [0, c.deep], [0.5, c.top], [1, c.low]) + p.glow(82, 60, 70, c.glow, 0.9) + p.fill("M-4 82C40 76 90 84 130 80S180 80 204 84V104H-4Z", c.ink) + p.line("M-4 82C40 76 90 84 130 80S180 80 204 84", c.haze, 1.4, 0.8) +
      p.at(72, 57, p.fill(jar, p.lin(-46, 0, 44, 0, [0, c.sky, 0.75], [1, c.haze, 0.45])) + p.line(jar, c.hot, 2.4) + p.fill("M-38-21H12V-15H-38Z", c.hot, 0.75) + p.line("M44-20a7 20 0 0 1 0 40a7 20 0 0 1 0-40", c.hot, 3) + p.line("M36-19V19", c.hot, 1.6, 0.7), -17, 0.92) + p.solid("M132 84a16 6 0 0 1 32 0V89a16 6 0 0 1-32 0Z", c.warm, { rim: c.hot, from: [0, 1.8] }) +
      fly(60, 61, 1.05, -14) + fly(88, 57, 0.95, -34) + fly(126, 46, 1.15, -26) + fly(140, 19, 1.2, -48) + fly(160, 56, 1, -8) + fly(174, 28, 1.15, -30) + p.specks([[108, 26, 1.6], [142, 70, 1.4], [156, 10, 1.6], [190, 48, 1.6], [186, 10, 1.4]], c.hot);
  },
  foam: (p) => {
    const { c } = p;
    // A spent wave seen from above: water, its lace, and the sand it has just let go of.
    const steps = [[21, -7], [17, -9], [25, -8], [19, -5], [23, -11], [16, -7], [24, -6], [20, -10], [22, -8], [18, -7], [24, -9]] as const;
    const edge = (x: number, y: number, deep: number) => steps.reduce((d, [u, v], i) => `${d}q${(u * 0.5 + deep * (0.7 + (i % 3) * 0.3)).toFixed(1)} ${(v * 0.5 + deep * (0.8 + (i % 2) * 0.5)).toFixed(1)} ${u} ${v}`, `M${x} ${y}`);
    const holes: [number, number, number][] = []; for (let i = 0; i < 30; i++) { const t = (i % 15) / 14, row = i < 15 ? 0 : 1; holes.push([4 + 192 * t + row * 6, 84 - 74 * t - 5 - row * 9 + ((i * 7) % 5), (row === 0 ? 4 : 2.6) * (0.7 + ((i * 5) % 4) * 0.18)]); }
    return p.fill("M0 0H200V100H0Z", p.lin(60, 30, 150, 100, [0, c.low], [1, c.haze])) + p.fill(`${edge(-8, 104, 10)}V-10H-8Z`, c.warm, 0.3) + p.fill(`${edge(-8, 94, 8)}V-10H-8Z`, p.lin(40, 0, 90, 60, [0, c.own], [0.6, c.sky], [1, c.rim])) + p.line(edge(-8, 94, 8), c.hot, 7) +
      p.line(edge(-16, 84, 6), c.hot, 4.500, 0.95) + p.line(edge(-20, 72, 5), c.hot, 2.4, 0.9) + p.line(edge(-26, 56, 5), c.hot, 1.6, 0.7) + p.line(edge(-20, 36, 6), c.hot, 1.2, 0.5) + p.line(holes.map(([x, y, r]) => oval(Math.round(x), Math.round(y), r)).join(""), c.hot, 1.6) +
      p.specks([[128, 66, 1.4], [150, 74, 1.8], [104, 88, 1.3], [176, 60, 1.2], [168, 86, 1.4]], c.warm, 0.5) + p.at(146, 80, p.solid("M0-9C8-9 13-2 12 5L0 9L-12 5C-13-2-8-9 0-9Z", c.warm, { rim: c.hot, on: p.line("M0 9L0-8M0 9L-7-6M0 9L7-6M0 9L-11 1M0 9L11 1", c.hot, 1.2, 0.8) }), 24, 0.95);
  },
  launch: (p) => {
    const { c } = p;
    // Off the post and still in the air: the boat has it now.
    const line = "M210 78C182 92 158 78 138 58C122 42 108 18 78 16C50 15 40 32 50 44C62 60 104 66 138 58";
    return p.sky(84, [0, c.sky], [0.5, c.low], [1, c.haze]) + p.glow(92, 38, 74, c.hot, 1) + p.fill("M204 10C184 6 170 16 152 14C166 22 186 20 204 22ZM-4 30C6 26 16 30 26 26C18 34 8 34-4 38Z", c.hot, 0.8) + p.sea(84, [0, c.sea], [1, c.deep]) + p.line("M0 84H200", c.hot, 1.4) + p.line("M96 91H140M160 95H196", c.hot, 1.2, 0.5) +
      p.solid("M24 104L28 78H62L66 104Z", c.ink, { rim: c.rim, from: [1.8, 0] }) + p.solid("M20 72C20 62 70 62 70 72C70 80 20 80 20 72Z", c.body, { rim: c.hot, from: [0.6, 2.2] }) + rope(p, line, 9.500, c.body, c.sea) + p.line("M132 50L128 64M137 53L133 67M142 57L138 70", c.warm, 3.4) + p.specks([[40, 54, 1.8], [30, 44, 1.4], [52, 60, 1.4], [36, 24, 1.3]], c.hot);
  },
  swoop: (p) => {
    const { c } = p;
    const bird = p.fill("M10-4C-2-16-28-24-52-14C-70-6-84 10-96 32C-72 18-48 12-26 12C-12 12 2 10 12 6Z", p.lin(-96, 0, 10, 0, [0, c.ink], [0.3, c.body], [1, c.sea])) + p.solid("M-30 8C-44 8-58 14-74 12L-58 6L-76 2C-56 2-42-2-28-4C-12-9 8-14 24-12C34-12 38-6 37-2C32 6 14 12-2 13C-14 14-24 11-30 8Z", c.hot, { rim: c.hot, on: p.fill("M-30 8C-10 12 18 8 37-3V16H-30Z", c.sky, 0.8) }) +
      p.solid("M-2-6C2-24 22-42 48-46C66-48 82-44 98-36C78-36 62-30 48-20C36-10 22-2 10 2Z", p.lin(0, 0, 98, -40, [0, c.haze], [0.55, c.sea], [1, c.ink]), { rim: c.hot, from: [0.6, 2.2] }) + p.fill("M20-12C28-14 37-10 38-4C32-6 24-6 18-7Z", c.ink) + p.fill("M36-7L58-3L36-1Z", c.warm);
    return p.sky(58, [0, c.top], [0.5, c.sky], [0.85, c.low], [1, c.haze]) + p.glow(160, 58, 70, c.hot, 0.8) + p.sea(58, [0, c.low], [0.3, c.sea], [1, c.deep]) + p.line("M0 58H200", c.hot, 1.4) + p.line("M130 66H190M150 74H200M112 84H150M70 94H120", c.hot, 1.3, 0.55) + p.line("M10 86C-2 85-8 84-14 82M11 85C40 92 100 94 210 84", c.hot, 2.4) + p.fill("M0 86C4 80 4 74 2 66C8 72 10 76 12 80C16 76 22 74 28 74C22 78 20 82 22 87Z", c.hot) + p.specks([[14, 66, 1.6], [34, 72, 1.4], [30, 66, 1]], c.hot) + p.at(102, 50, bird, 2);
  },
  nest: (p) => {
    const { c } = p;
    let twigs = ""; for (let i = 0; i < 16; i++) { const x = 80 + ((i * 37) % 86), y = 67 + (i % 5) * 6 + ((i * 3) % 4), l = 14 + ((i * 7) % 12); twigs += `M${x} ${y}q${l / 2} ${5 - (i % 4)} ${l} ${((i * 5) % 7) - 3}`; }
    const bird = p.fill("M10 4C20 8 32 6 42 12L34 14L40 20C28 20 14 18 4 12Z", c.ink) + p.solid("M-20-12C-14-24 4-26 10-14C18-8 24 0 22 8C16 22-6 24-16 12C-22 4-22-4-20-12Z", c.warm, { rim: c.hot, from: [1.6, 1.8], on: p.fill("M-24-2C-12 4-10 14-2 22H-24Z", c.hot, 0.85) }) + p.solid("M2-4C10-22 26-36 46-40C44-24 32-4 14 8C6 8 0 4 2-4Z", c.body, { rim: c.hot, from: [0, 2], on: p.line("M10 4C22-8 34-20 42-34M12 6C22 2 32-8 40-20", c.sky, 1.6, 0.8) }) + p.solid("M-6-4C-14-20-30-32-48-34C-44-20-30-2-12 6C-6 6-2 2-6-4Z", c.body, { rim: c.hot, from: [0, 2], on: p.line("M-12 2C-24-8-36-18-44-28M-12 6C-24 2-34-8-42-18", c.sky, 1.6, 0.8) }) + p.fill(oval(-8, -15, 10.500), c.warm) + p.fill(oval(-13, -16, 2.6), c.ink) + p.fill(oval(-13.800, -16.800, 0.9), c.hot) + p.fill("M-17-15L-30-10L-17-9Z", c.ink) + p.line("M-4 20L-6 27M6 20L8 27", c.ink, 2);
    return p.sky(100, [0, c.top], [0.6, c.sky], [1, c.low]) + p.fill("M-4 72C10 64 22 70 32 62C44 54 58 62 66 70C76 76 84 80 70 88H-4Z", c.hot, 0.5) + p.solid("M204 40C186 52 172 66 162 84C150 92 140 98 136 106H204Z", c.ink, { rim: c.low, from: [1.6, 1] }) + p.solid("M110 106C106 96 92 92 74 90C92 86 112 88 126 98L140 106Z", c.ink, { rim: c.low, from: [0, 1.8] }) +
      p.solid("M82 64C96 58 160 58 174 64C174 84 156 96 128 96S82 84 82 64Z", c.body, { rim: c.haze, from: [1.6, 1.4], on: p.line(twigs, c.ink, 2) + p.line(twigs, c.sea, 1, 0.8) }) + p.fill("M88 64C100 70 156 70 168 64C156 60 100 60 88 64Z", c.ink) + p.line("M76 66L94 62M164 60L184 54M170 68L186 72M80 74L70 78", c.body, 2.4) + p.fill("M134 66C134 52 142 46 148 46C156 46 162 54 162 65L156 60L151 65L146 59L140 66Z", c.hot) + p.specks([[152, 54, 1.4], [146, 52, 1]], c.sky) + p.at(100, 40, bird, -10, 0.92);
  },
  stream: (p) => {
    const { c } = p;
    // From below: each goes in the air the one before it has parted.
    const goose = p.fill("M-6-3C-14-22-32-40-58-50C-54-36-46-24-36-14C-30-6-20 2-8 4Z", c.body) + p.fill("M0 3C-6 22-18 38-40 50C-20 48 2 38 12 22C16 14 16 6 10 1Z", c.ink) + p.solid("M-38 0L-52-7L-50 7ZM-40 0C-26-8-4-9 12-5C26-3 38-7 50-8C56-9 61-6 60-3C58 0 50-1 44 0C32 4 20 8 4 8C-14 8-28 5-40 0Z", c.ink, { rim: c.hot, from: [0, 1.6] }) + p.fill("M59-6L70-3L59-1.500Z", c.warm);
    const air = (x: number, y: number, long: number, wide: number, o: number) => p.fill(ribbon(`${x} ${y} 0.4 ${x - long * 0.12} ${y + 2} ${wide} ${x - long * 0.35} ${y + 3} ${wide * 0.8} ${x - long * 0.65} ${y + 2} ${wide * 0.5} ${x - long} ${y + 7} 0.4`), c.hot, o);
    return p.sky(100, [0, c.top], [0.45, c.sky], [0.8, c.low], [1, c.haze]) + p.fill("M-4 88C20 80 40 90 64 84S120 80 140 88S180 84 204 90V104H-4Z", c.hot, 0.55) + air(120, 34, 130, 7, 0.75) + air(96, 60, 120, 6, 0.6) + air(80, 16, 100, 5, 0.6) + air(150, 78, 150, 5, 0.5) + p.at(30, 20, goose, -8, 0.3) + p.at(26, 78, goose, -8, 0.32) + p.at(60, 24, goose, -8, 0.42) + p.at(62, 71, goose, -8, 0.46) + p.at(120, 49, goose, -8, 0.9);
  },
  dance: (p) => {
    const { c } = p;
    // Each leaves its dust along the round it has flown.
    const ring = (rx: number, ry: number, to: number, w: number) => ribbon(traced((t) => { const a = to - (1 - t) * 3.9; return [100 + rx * Math.cos(a), 49 + ry * Math.sin(a)]; }, (t) => 0.3 + w * t ** 1.4, 12));
    const flyer = (x: number, y: number, turn: number, size: number, wing: string, under: string) => p.at(x, y, moth(p, { wing, under, body: c.ink, eye: c.ink }), turn, size);
    let dust = ""; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 0.5 + ((i * 13) % 10) / 14; dust += `M${(100 + 92 * r * Math.cos(a)).toFixed(0)} ${(49 + 50 * r * Math.sin(a)).toFixed(0)}h0`; }
    return p.sky(100, [0, c.deep], [1, c.body]) + p.glow(100, 49, 116, c.sky, 0.9) + p.glow(100, 49, 60, c.glow, 1) + p.fill(ring(62, 30, -2.41, 6) + ring(44, 36, -0.75, 6) + ring(54, 32, 0.62, 6), c.glow, 0.6) + p.line(dust, c.glow, 2.2, 0.9) + p.fill(spark(100, 49, 20) + oval(100, 49, 7), c.hot) +
      flyer(144, 68, -130, 0.6, c.haze, c.low) + flyer(56, 30, 62, 0.62, c.hot, c.haze) + flyer(133, 25, 131, 0.5, c.warm, c.low);
  },
  updraft: (p) => {
    const { c } = p;
    // The cloud goes up as far as you can see, and so does the moth.
    const tower = billow("64 108 58 92 70 80 66 66 80 56 78 40 92 32 94 14 112 6 124 -8 144 -10 160 -2 164 14 174 26 168 42 180 54 174 68 188 78 184 96 192 108", 0.6);
    return p.sky(100, [0, c.top], [0.7, c.sky], [1, c.low]) + p.fill(billow("-10 108 -8 88 8 82 22 86 36 92 42 108", 0.6), c.rim, 0.55) + p.solid(tower, p.lin(80, 0, 170, 20, [0, c.hot], [0.55, c.haze], [1, c.low]), { rim: c.hot, on: p.fill(billow("90 108 94 88 110 80 108 62 124 56 126 38 142 32 146 14 166 10 200 40 200 108", 0.6), p.lin(0, 10, 0, 100, [0, c.low], [1, c.warm]), 0.75) + p.fill(billow("124 108 128 92 144 86 144 70 158 64 162 46 180 44 210 70 210 108", 0.6), c.warm, 0.55) }) +
      p.fill(ribbon("30 98 0.4 40 82 4 40 64 4 52 52 0.6") + ribbon("48 100 0.4 58 84 3.500 54 68 3 60 58 0.6") + ribbon("20 78 0.4 26 62 3 24 48 2.500 32 38 0.6"), c.hot, 0.85) + p.at(56, 33, moth(p, { wing: c.ink, under: c.body, body: c.ink }), 24, 0.44);
  },
  swarm: (p) => {
    const { c } = p;
    // They go up as smoke does: a cloud of specks at the reeds, moths by the time they are over you.
    const roll = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }, course = (t: number) => [154 - 122 * t - 14 * Math.sin(t * 6), 82 - 62 * t ** 0.9] as const;
    const one = "M0-5C4-14 14-18 20-15C20-7 14-1 8 1C13 3 13 9 8 12C4 13 1 8 0 3C-1 8-4 13-8 12C-13 9-13 3-8 1C-14-1-20-7-20-15C-14-18-4-14 0-5Z";
    const dots = (n: number, off: number, from: number, to: number) => { let d = ""; for (let i = 0; i < n; i++) { const t = from + (to - from) * roll(i + off), a = roll(i + off + 300) * 6.283, r = Math.sqrt(roll(i + off + 600)) * (6 + 22 * t), [x, y] = course(t); d += `M${Math.round(x + r * 1.2 * Math.cos(a))} ${Math.round(y + r * 0.8 * Math.sin(a))}h0`; } return d; };
    const moths = [[40, 30, 0.98, -34], [76, 15, 0.62, 12], [74, 50, 0.7, -52], [103, 28, 0.5, -20], [99, 60, 0.44, 24], [108, 44, 0.4, -58], [120, 34, 0.34, 20], [122, 58, 0.34, -26], [132, 48, 0.27, 30], [18, 62, 0.46, 18], [138, 66, 0.24, -30], [56, 70, 0.34, -10]] as const;
    return p.sky(100, [0, c.sky], [0.3, c.haze], [0.75, c.glow], [1, c.low]) + p.glow(60, 78, 84, c.hot, 1) + p.fill(ribbon(traced((t) => course(t * 0.8), (t) => 16 + 18 * t, 7)), p.lin(150, 80, 84, 38, [0, c.body, 0.6], [1, c.body, 0])) + p.line(dots(70, 0, 0.05, 0.9), c.body, 1.9) + p.line(dots(70, 90, 0, 0.55), c.ink, 2.6) + moths.map(([x, y, s, turn], i) => p.at(x, y, p.fill(one, i % 3 === 2 ? c.body : c.ink), turn, s)).join("") +
      p.fill("M-4 90C40 84 100 92 204 82V104H-4Z", c.body) + p.line("M112 104C114 92 112 84 106 78M124 104C124 88 128 80 124 70M136 104C138 90 134 82 138 74M150 104C148 88 154 78 152 66M164 104C164 86 160 76 168 58M176 104C178 88 174 78 182 60M190 104C188 92 194 82 192 68", c.ink, 2.6) + p.fill("M148 70l3-15 3 14-2 5ZM166 60l5-15 1 16-4 4ZM180 62l5-14 0 15-3 3Z", c.ink);
  },
  chorus: (p) => {
    const { c } = p;
    // The sun stands just out of the picture, and every breast has it.
    const bird = (x: number, y: number, s: number, turn: number, open: number) => p.at(x, y, p.fill("M-12 6L-34 13L-31 18L-8 15Z", c.ink) + p.solid("M-19 0C-20-12-10-20 0-24C2-36 20-38 24-26C30-12 26 14 8 18C-6 21-18 14-19 0Z", c.ink, { rim: c.hot, from: [-2.6, 1.2], on: p.fill("M-12 0C-6-10 6-8 9 0C4 10-8 12-16 9Z", c.body) }) + p.fill(`M22-32L${33 - open} ${-41 - open}L25-25ZM25-26L${37 - open} ${-24 + open}L24-19Z`, c.warm) + p.fill(oval(15, -26, 2), c.hot) + p.line("M-2 18V27M7 17V27", c.ink, 2), turn, s);
    const branch = "M-4 80C30 74 60 80 96 75S160 70 204 58V66C160 78 130 80 96 83S30 82-4 90Z";
    return p.sky(100, [0, c.sky], [0.35, c.low], [0.8, c.haze], [1, c.hot]) + p.glow(204, 34, 150, c.hot, 1) + p.rays(204, 34, 230, 12, 90, 270, c.hot, 0.7) + p.solid(branch, c.ink, { rim: c.hot, from: [-0.6, 1.8] }) + p.line("M168 68C178 58 184 48 184 34M12 82C6 72 8 62 2 54", c.ink, 3.4) + p.fill("M184 36C176 32 174 24 178 16C186 22 188 30 184 36ZM182 44C188 34 198 34 204 36C200 46 190 50 182 44Z", c.body) +
      bird(33, 58, 0.76, 2, 0) + bird(74, 53, 0.98, -6, 4) + bird(113, 56, 0.72, 4, 1) + bird(148, 50, 0.9, -8, 3);
  },
  third: (p) => {
    const { c } = p;
    // One, two, and the third as high as the window, with the sun coming up behind its lip.
    const wave = "M-8 104V34C10 10 44-2 78 2C104 6 122 20 126 40C116 26 100 24 90 32C74 46 80 70 104 82C116 88 126 90 132 104Z";
    const small = (x: number, y: number, s: number) => p.at(x, y, p.fill("M-60 30C-40 8-22-12 4-14C22-14 34-4 34 8C26-2 14 0 12 10C10 20 24 28 44 30Z", p.lin(0, -14, 0, 30, [0, c.own], [1, c.deep])) + p.line("M-48 18C-34 0-18-13 4-14C22-14 34-4 34 8C26-2 14 0 12 10", c.hot, 3) + p.fill(oval(30, 6, 4) + oval(35, 12, 3) + oval(26, 0, 3), c.hot), 0, s);
    return p.sky(74, [0, c.top], [0.5, c.sky], [0.85, c.low], [1, c.haze]) + p.glow(112, 34, 96, c.hot, 1) + p.fill(oval(112, 34, 21), c.hot) + p.sea(74, [0, c.warm], [0.3, c.sea], [1, c.deep]) + p.line("M0 74H200", c.hot, 1.4) + small(184, 62, 0.42) + small(160, 72, 0.7) +
      p.inside(wave, p.fill("M-10-10H210V110H-10Z", p.rad(108, 34, 116, [0, c.hot], [0.14, c.haze], [0.3, c.warm], [0.55, c.own], [1, c.deep])) + p.line("M90 32C74 46 80 70 104 82M72 26C54 46 62 76 88 92M52 22C32 44 38 78 64 100M30 22C10 44 14 78 36 104M8 30C-6 50-6 80 8 104", c.hot, 1.8, 0.65, "34 6 18 5") + p.line("M90 32C74 46 80 70 104 82", c.deep, 6, 0.3)) +
      p.line("M-8 34C10 10 44-2 78 2C104 6 122 20 126 40", c.hot, 3.6) + p.fill(billow("76 0 96 2 112 10 124 22 132 36 134 48 128 50 122 40 116 34 108 26 98 22 90 14 80 10", 0.62), c.hot) + p.specks([[136, 56, 2.2], [126, 58, 1.6], [142, 46, 1.6], [138, 66, 1.4], [118, 46, 1.5], [146, 58, 1.2]], c.hot) + p.fill(billow("70 110 82 96 96 90 108 84 122 88 134 86 146 92 160 90 172 96 190 94 210 110", 0.6), c.hot);
  },
  sandflies: (p) => {
    const { c } = p;
    const fly = (x: number, y: number, s: number, turn: number, side = 1) => p.at(x, y, p.line("M-3 3L-10 11L-8 23M1 4L-2 14L4 25M5 3L11 11L10 22", c.ink, 1.3) + p.fill("M1-3C-10-6-24-18-22-26C-12-28 0-18 4-4ZM4-4C2-16 8-28 18-30C22-22 14-8 7-3Z", c.top, 0.6) + p.line("M1-3L-19-24M5-4L16-27", c.body, 1) + p.fill("M2-3C-4-4-18 0-23 8C-14 10-2 7 4 3Z", c.warm) + p.fill(oval(4, -1, 6, 4.600) + oval(11, 2, 3.200), c.ink) + p.line("M13 4L16 11", c.ink, 1.3), turn, `${side * s} ${s}`);
    const roll = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v) - 0.5; };
    // The cloud is one long turn after another, wider as it climbs: points far off, then specks with two wings.
    let far = "", near = "", small = "";
    for (let i = 0; i < 300; i++) { const t = (i / 300) ** 0.7, a = 2 + t * 19, r = 3 + 42 * t ** 1.5, k = 3 + 6 * t, x = Math.round(92 + 4 * t + r * Math.cos(a) + roll(i) * k), y = Math.round(84 - 74 * t + r * 0.24 * Math.sin(a) + roll(i + 400) * k); if (Math.hypot(x - 142, y - 18) < 28 || Math.hypot(x - 58, y - 21) < 20 || Math.hypot(x - 90, y - 12) < 13 || x > 113) continue; if (i % 13 === 5 && t > 0.4) small += `M${x - 3} ${y - 3}l3 3l2-4`; else if (Math.sin(a) > 0) near += `M${x} ${y}h0`; else far += `M${x} ${y}h0`; }
    // Wet weed as the sea left it: two long blades with frilled edges and a rib, one over the other.
    const blade = (from: number, to: number, y: number, tall: number) => { const n = 11, step = (to - from) / n, mid = (i: number) => y + 3.5 * Math.sin(i * 0.9 + y), half = (i: number) => tall * Math.sin((Math.PI * (i + 0.7)) / (n + 1.4)) ** 0.6; let up = "", down = ""; for (let i = 0; i < n; i++) { const x = from + step * (i + 0.5); up += `Q${x.toFixed(0)} ${(mid(i) - half(i) - 5 - (i % 3) * 2).toFixed(0)} ${(x + step / 2).toFixed(0)} ${(mid(i + 1) - half(i + 1)).toFixed(0)}`; down = `Q${x.toFixed(0)} ${(mid(i) + half(i) + 5 + (i % 2) * 3).toFixed(0)} ${(x - step / 2).toFixed(0)} ${(mid(i) + half(i)).toFixed(0)}` + down; } return `M${from} ${(mid(0) - half(0)).toFixed(0)}${up}L${to} ${(mid(n) + half(n)).toFixed(0)}${down}Z`; };
    const under = blade(206, 88, 82, 5), over = blade(-8, 128, 89, 5.5);
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.haze], [1, c.low])) + p.line("M-4 44C40 38 70 48 110 42S180 34 204 38M-4 62C30 58 60 64 90 60", c.warm, 1.4, 0.22) + p.line(far, c.body, 1.5, 0.75) + p.line(small, c.body, 1.2) +
      p.at(1, 5, p.fill(under + over, c.warm, 0.4)) + p.fill(under, c.body) + p.line("M206 84C180 79 150 86 131 83", c.own, 1.8) + p.fill(over, c.ink) + p.line("M-6 92C20 86 50 93 78 88S104 90 118 90", c.own, 1.8) + p.line(near, c.ink, 1.9) +
      fly(142, 36, 1.2, 0) + fly(56, 33, 0.8, 8, -1) + fly(90, 13, 0.42, 16);
  },
  round: (p) => {
    const { c } = p;
    // Each ring goes behind the lamp and comes round before it; where it is brightest, there the firefly is.
    const rings = [[84, 23, -16, 28, 100, 46], [64, 31, 22, 150, 98, 44], [42, 13, -30, 70, 102, 42], [74, 11, 6, 120, 97, 52], [38, 26, 62, 215, 102, 44], [54, 19, -50, 318, 98, 44], [92, 35, 9, 236, 102, 45]] as const;
    type Ring = (typeof rings)[number];
    const at = ([rx, ry, tilt, , x, y]: Ring, deg: number) => { const a = (deg * Math.PI) / 180, k = (tilt * Math.PI) / 180, u = rx * Math.cos(a), v = ry * Math.sin(a); return [Math.round((x + u * Math.cos(k) - v * Math.sin(k)) * 10) / 10, Math.round((y + u * Math.sin(k) + v * Math.cos(k)) * 10) / 10] as const; };
    const arcs = (span: (r: Ring) => readonly [from: number, to: number]) => rings.map((r) => { const [a, b] = span(r); return `M${at(r, a).join(" ")}A${r[0]} ${r[1]} ${r[2]} 0 1 ${at(r, b).join(" ")}`; }).join(""), heads = rings.map((r) => at(r, r[3]));
    return p.sky(100, [0, c.ink], [1, c.deep]) + p.glow(100, 46, 110, c.top, 0.7) + p.glow(100, 46, 54, c.warm, 0.9) + p.line(arcs(() => [180, 360]), c.low, 1.1, 0.75) + p.line("M100-4V24", c.ink, 2) + p.at(100, 45, lantern(p), 0, 0.42) + p.line(arcs(() => [0, 180]), c.glow, 1.4) +
      p.line(arcs((r) => [r[3] - 80, r[3]]), c.glow, 1.8) + p.line(arcs((r) => [r[3] - 45, r[3]]), c.hot, 2.2) + p.line(arcs((r) => [r[3] - 18, r[3]]), c.hot, 2.8) + [[7.5, 0.16], [5, 0.34], [3, 1]].map(([r, o]) => p.specks(heads.map(([x, y]) => [x, y, r!] as const), c.hot, o)).join("");
  },
};
