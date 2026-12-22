// The Wings: dawn air and dust.

import { oval, type Picture } from "./kit.ts";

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
};
