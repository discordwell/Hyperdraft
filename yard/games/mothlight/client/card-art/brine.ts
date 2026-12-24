// The Brine: red violet, under the water.

import { billow, oval, type Picture, ribbon, spark, traced } from "./kit.ts";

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
  salt: (p) => {
    const { c } = p;
    // Each cube is turned its own way and shows three sides: the top white to the light, then pink, then violet.
    const cube = (x: number, y: number, s: number, yaw: number, roll: number) => {
      const [a, b, g] = [yaw, -34, roll].map((d) => (d * Math.PI) / 180) as [number, number, number];
      const turn = (u: number, v: number, w: number) => { const u1 = u * Math.cos(a) + w * Math.sin(a), w1 = w * Math.cos(a) - u * Math.sin(a), v2 = v * Math.cos(b) - w1 * Math.sin(b); return [u1 * Math.cos(g) - v2 * Math.sin(g), u1 * Math.sin(g) + v2 * Math.cos(g)] as const; };
      const face = (k: number, at: (q: number, r: number) => readonly [number, number, number]) => `M${[[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([q, r]) => { const v = turn(...at(q! * k, r! * k)); return `${(x + v[0] * s).toFixed(1)} ${(y + v[1] * s).toFixed(1)}`; }).join("L")}Z`;
      const sides = [(q: number, r: number) => [q, -1, r] as const, (q: number, r: number) => [-1, q, r] as const, (q: number, r: number) => [q, r, 1] as const];
      return sides.map((at, i) => p.fill(face(1, at), [c.hot, c.glow, c.own][i]!) + (s < 11 ? "" : p.line(face(0.6, at), [c.haze, c.haze, c.top][i]!, 1.4, 0.8))).join("");
    };
    return p.sky(100, [0, c.body], [1, c.deep]) + p.glow(96, 40, 92, c.top, 0.8) + p.solid("M66 104L72 58C84 50 122 50 134 58L140 104Z", c.ink, { rim: c.own, from: [2.4, 0], on: p.line("M86 104L88 58M104 104V60M122 104L120 58", c.body, 2.4) }) +
      cube(66, 56, 9, 50, -14) + cube(136, 30, 11, 32, 16) + cube(72, 30, 12, 60, -10) + cube(104, 38, 22, 42, 5) + cube(142, 57, 12, 55, -8) + cube(82, 67, 12, 34, 12) + cube(114, 72, 9, 48, -6) + p.specks([[44, 38, 1.8], [164, 26, 1.8], [40, 74, 1.4], [168, 74, 1.4], [54, 16, 1.4]], c.haze, 0.8);
  },
  barb: (p) => {
    const { c } = p;
    const hook = "M79 18V52C79 88 141 90 144 48L147 18C139 26 131 36 126 49C130 47 133 46 136 46C132 72 90 72 90 50V18Z";
    return p.sky(100, [0, c.haze], [0.3, c.top], [0.7, c.sky], [1, c.low]) + p.fill("M20 0H52L8 100H-30ZM150 0H164L128 100H104ZM176 0H200L166 100H134Z", c.haze, 0.2) + p.line("M85 12C83 4 88 0 92-10", c.ink, 2) +
      p.fill("M146 22C154 30 150 38 158 44C166 50 164 60 176 62C168 68 156 60 154 50C152 42 144 36 146 22Z", c.warm, 0.75) + p.line("M78 14a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0", c.ink, 4.500) + p.line("M78 13C78 8 81 6 85 6", c.hot, 1.4) +
      p.solid(hook, p.lin(78, 0, 150, 0, [0, c.body], [1, c.ink]), { rim: c.hot, from: [2.6, 0.6] }) + p.fill("M147 11C152 17 154 21 153 25C152 31 143 31 141.500 26C141 21 144 16 147 11Z", c.warm) + p.fill(oval(145, 24, 1.5), c.hot) + p.specks([[40, 60, 2.2], [46, 48, 1.4], [38, 40, 1], [168, 80, 1.6]], c.hot, 0.6);
  },
  rust: (p) => {
    const { c } = p;
    // From above. There is more of it under the water than over it.
    const body = "M78 0C62-12 36-17 10-14C-18-12-40-6-58-2C-68-8-80-18-90-20C-86-8-84-2-84 2C-86 8-88 16-88 24C-78 18-68 8-58 5C-38 9-16 12 10 12C38 13 62 10 78 0ZM18-12C10-24-2-36-16-40C-12-30-10-20-8-11ZM18 10C12 20 0 30-12 34C-8 26-6 18-6 10Z";
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.sky], [1, c.deep])) + p.fill(billow("-10 74 -10 40 12 26 38 24 60 10 92 14 122 4 152 14 176 12 196 26 212 30 212 66 190 78 162 80 136 92 104 88 74 96 44 86 18 88", 0.54), c.own) + p.fill(billow("6 66 10 44 34 36 60 24 92 24 122 16 150 24 174 28 192 42 184 62 158 68 132 80 102 78 72 84 42 76", 0.54), c.warm) + p.fill(billow("30 60 40 46 70 38 104 34 140 32 166 44 156 58 126 64 96 70 62 70", 0.54), c.glow, 0.35) +
      p.at(104, 58, p.fill(body, c.deep, 0.72), -9, 1.02) + p.solid("M132 60C122 52 112 34 104 8C90 20 82 42 80 64C96 68 116 66 132 60Z", c.ink, { rim: c.hot, from: [-3, 0.8] }) +
      p.line("M142 58C134 66 104 74 78 68C60 66 40 72 22 82M84 62C64 58 42 58 18 64", c.hot, 3) + p.line("M140 68C120 78 96 80 76 77C62 78 50 82 40 88", c.haze, 2, 0.8);
  },
  buoy: (p) => {
    const { c } = p;
    // Round, slow and pleased with itself, and somebody has been at it with a brush.
    const fish = p.solid("M-42 2C-54-10-66-24-78-28C-72-12-72 14-78 32C-66 28-54 14-42 2Z", c.own, { rim: c.haze, from: [1.6, 1.8], on: p.line("M-50 0L-72-16M-50 4L-72 18M-50 2H-72", c.sky, 2.2) }) + p.solid("M-24-28C-14-46 10-50 26-44C22-38 22-34 24-28Z", c.own, { rim: c.haze, from: [1.6, 1.8] }) + p.solid("M-10 32C-14 40-10 46 0 48C8 44 12 38 14 30Z", c.own) +
      p.solid("M-52 2C-46-26-18-38 12-37C42-36 60-18 62-2C62 6 58 8 58 12C52 28 34 38 8 38C-18 38-44 28-52 2Z", p.lin(0, -36, 0, 38, [0, c.haze], [0.6, c.glow], [1, c.top]), { rim: c.hot, from: [0, 2.6] }) + p.fill(oval(-7, 1, 28), c.hot) + p.fill(oval(-7, 1, 22.5), c.warm) + p.fill(oval(-7, 1, 16.5), c.hot) + p.fill(oval(-7, 1, 10.5), c.warm) + p.fill(oval(-7, 1, 4.5), c.hot) +
      p.fill(oval(41, -13, 9.5), c.hot) + p.fill(oval(44, -12, 5.2), c.ink) + p.fill(oval(45.5, -14, 1.7), c.hot) + p.line("M60 10C54 14 48 14 43 10", c.sky, 2.8);
    return p.sky(100, [0, c.top], [0.5, c.sky], [1, c.low]) + p.fill("M52-4H92L64 104H8ZM140-4H164L150 104H118Z", c.haze, 0.16) + p.glow(106, 48, 84, c.haze, 0.6) + p.at(104, 49, fish, -4, 1.04) + p.specks([[182, 42, 3.4], [188, 30, 2.4], [180, 20, 1.8], [24, 78, 1.8], [18, 18, 1.6]], c.hot, 0.8);
  },
  drift: (p) => {
    const { c } = p;
    // It came in and it goes out again: the net gives, and throws.
    const spikes = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 2 * Math.PI + (i % 3) * 0.1, l = 25 + ((i * 5) % 4) * 3, at = (r: number, off: number) => `${(r * Math.cos(a + off)).toFixed(1)} ${(r * Math.sin(a + off)).toFixed(1)}`; return `M${at(13, 0.26)}L${at(l, 0)}L${at(13, -0.26)}Z`; }).join("");
    let mesh = ""; for (let i = -3; i <= 3; i++) mesh += `M${i * 11}-46Q${i * 9 + 6} 0 ${i * 11} 46M-40 ${i * 12}Q0 ${i * 10} 40 ${i * 12}`;
    const hoop = oval(0, 0, 25, 38);
    return p.sky(70, [0, c.sky], [0.6, c.top], [1, c.haze]) + p.glow(142, 36, 70, c.hot, 0.9) + p.sea(74, [0, c.own], [0.4, c.sea], [1, c.deep]) + p.line("M0 74H200", c.haze, 1.4, 0.8) + p.line("M120 82H160M150 90H192M96 94H130", c.glow, 1.8, 0.6) +
      p.fill(ribbon("60 56 36 84 46 26 110 38 13 134 36 4"), c.hot, 0.75) + p.at(58, 50, p.line("M-6 38L-22 82", c.ink, 9) + p.line("M-7 38L-23 82", c.own, 4.5) + p.inside(hoop, p.line(mesh, c.hot, 2.2)) + p.line(hoop, c.ink, 8) + p.line(hoop, c.warm, 4.6), 14) +
      p.at(142, 35, p.fill(spikes, c.ink) + p.solid(oval(0, 0, 16), c.warm, { rim: c.hot, from: [1.6, 2.2] }) + p.fill(oval(5, -3, 3.6) + oval(-6, -3, 3.6), c.hot) + p.fill(oval(6, -2.5, 1.9) + oval(-5, -2.5, 1.9), c.ink) + p.line("M-4 8Q0 4 5 8", c.ink, 2.2), 12, 0.98);
  },
  prism: (p) => {
    const { c } = p;
    const band = (i: number, color: string) => p.fill(`M112 ${46 + i * 2.6}L206 ${24 + i * 15}V${39.500 + i * 15}L112 ${49 + i * 2.6}Z`, color);
    return p.sky(100, [0, c.deep], [1, c.low]) + p.glow(104, 52, 80, c.own, 0.8) + p.fill("M-4 57L82 48V52L-4 67Z", c.hot) + band(0, c.hot) + band(1, c.haze) + band(2, c.top) + band(3, c.warm) +
      p.fill("M-4 84C20 74 44 80 64 76L152 78C172 76 188 84 204 82V104H-4Z", c.ink) + p.line("M-4 84C20 74 44 80 64 76L152 78C172 76 188 84 204 82", c.glow, 1.4, 0.7) +
      p.fill("M100 14L116 8L156 72L144 79Z", p.lin(100, 10, 150, 80, [0, c.haze, 0.9], [1, c.own, 0.9])) + p.fill("M100 14L144 79H56Z", p.lin(70, 80, 116, 20, [0, c.own, 0.92], [0.5, c.sky, 0.85], [1, c.haze, 0.95])) + p.fill("M77 48L122 46L128 55L74.500 52.500Z", c.hot, 0.75) + p.line("M100 14L144 79H56ZM100 14L116 8L156 72L144 79", c.hot, 2) + p.fill("M96 27L70 70H77L99 34Z", c.hot, 0.4) + p.line("M60 88H140M80 93H112", c.glow, 1.5, 0.5);
  },
  shells: (p) => {
    const { c } = p;
    // Two halves on one hinge, long and flat, broken off slantwise: razors and not fingers.
    const shell = (x: number, y: number, h: number, w: number, turn: number, body: string) => {
      const half = (k: number) => `M${-w} 4Q${-w - 5 * k} ${-h * 0.5} ${-w + 1} ${-h}L${w} ${-h + w * 2.6}Q${w - 4 * k} ${-h * 0.5} ${w} 4Z`;
      let rings = ""; for (let r = 12; r < h - 14; r += 11) rings += `M${-w + 3} ${-r - 8}Q0 ${-r - 7} ${w} ${-r}`;
      return p.at(x, y, p.at(w * 0.9, 2, p.fill(half(0.4), c.body) + p.line(`M${-w + 1} ${-h}L${w} ${-h + w * 2.6}V0`, c.haze, 1.2, 0.8), 7) + p.solid(half(1), p.lin(-w, 0, w, 0, [0, c.hot], [0.4, body], [1, c.own]), { rim: c.hot, from: [2.6, 0], on: p.line(rings, c.sky, 1.2, 0.7) }) + p.line(`M${-w + 1} ${-h}L${w} ${-h + w * 2.6}`, c.hot, 1.8), turn);
    };
    return p.sky(100, [0, c.ink], [0.7, c.body], [1, c.sky]) + p.glow(104, 84, 96, c.own, 0.8) + shell(151, 88, 50, 6.500, 25, c.top) + shell(52, 88, 42, 6, -24, c.top) + shell(98, 90, 50, 7, -1, c.glow) + shell(74, 90, 80, 8, -7, c.glow) + shell(123, 92, 90, 8.500, 9, c.glow) +
      p.fill("M-4 84C16 76 40 84 62 80C84 76 104 86 128 81C152 76 176 86 204 80V104H-4Z", c.deep) + p.line("M-4 84C16 76 40 84 62 80C84 76 104 86 128 81C152 76 176 86 204 80", c.glow, 1.6, 0.8) + p.line("M20 93H70M96 91H150M168 95H190", c.own, 1.6, 0.8);
  },
  shoal: (p) => {
    const { c } = p;
    // From below: the surface is the light, and the ring turns about it.
    let near = "", far = "";
    for (let i = 0; i < 44; i++) {
      const lane = i % 3, a = (i / 44) * 2 * Math.PI + lane * 0.05, rx = [50, 66, 86][lane]!, ry = [27, 38, 51][lane]!, x = 100 + rx * Math.cos(a) + ((i * 7) % 5) - 2, y = 45 + ry * Math.sin(a) + ((i * 5) % 7) - 3, s = [0.62, 0.85, 1.15][lane]!, t = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)), q = (u: number, v: number) => `${(x + s * (u * Math.cos(t) - v * Math.sin(t))).toFixed(0)} ${(y + s * (u * Math.sin(t) + v * Math.cos(t))).toFixed(0)}`;
      const d = `M${q(9, 0)}Q${q(1, -5)} ${q(-6, 0)}L${q(-11, -4)}L${q(-11, 4)}L${q(-6, 0)}Q${q(1, 5)} ${q(9, 0)}Z`; if (lane === 0) far += d; else near += d;
    }
    const hunter = "M64 0C50-9 26-13 4-10L-6-24C-8-16-12-12-18-9C-32-6-44-3-52-1L-70-14C-66-4-66 2-72 12L-52 4C-36 8-20 10-6 9L-14 22C-4 18 4 14 10 8C32 9 52 7 64 0Z";
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(100, 44, 104, c.haze, 1) + p.glow(100, 44, 58, c.hot, 1) + p.fill(oval(100, 44, 30, 16), c.hot) + p.rays(100, 44, 116, 13, 0, 360, c.hot, 0.35) + p.fill(far, c.sky) + p.at(98, 47, p.fill(hunter, c.ink), -16, 0.86) + p.fill(near, c.ink);
  },
  sting: (p) => {
    const { c } = p;
    let fine = "", thick = "";
    for (let i = 0; i < 9; i++) { const y = -26 + i * 6.5, bend = 10 * Math.sin(i * 1.7), far = 104 + ((i * 37) % 40); (fine += `M12 ${y}C40 ${(y - bend).toFixed(1)} 62 ${(y * 1.3 + bend * 1.6).toFixed(1)} ${far} ${(y * 1.8 + bend * 0.8).toFixed(1)}`); }
    for (const [y, b, l] of [[-10, 9, 58], [-2, -8, 74], [6, 8, 66], [12, -7, 52]] as const) thick += `M10 ${y - 3}C24 ${y - b} 36 ${y + b} ${l} ${y * 1.6}C38 ${y + b + 7} 26 ${y - b + 7} 10 ${y + 4}Z`;
    const jelly = p.line(fine, c.glow, 1.7, 0.85) + p.fill(thick, c.haze, 0.75) + p.solid("M12-30C-14-38-40-22-40 0C-40 22-14 38 12 30C18 26 12 22 16 17C20 12 13 8 17 2C20-4 13-8 16-14C18-20 10-24 12-30Z", p.rad(6, 0, 46, [0, c.hot], [0.35, c.glow], [0.8, c.warm], [1, c.own]), { rim: c.hot, from: [2, 1.5], on: p.line("M12-20C-8-24-26-14-34-6M12 20C-8 24-26 14-34 6M14 0H-36", c.warm, 3.4, 0.6) });
    return p.sky(100, [0, c.low], [0.5, c.deep], [1, c.ink]) + p.glow(80, 34, 84, c.own, 1) + p.at(76, 36, jelly, 26, 0.92) + p.specks([[30, 74, 1.8], [38, 84, 1.2], [150, 20, 1.6], [164, 30, 1.1], [120, 14, 1.2]], c.haze, 0.7);
  },
  sparkle: (p) => {
    const { c } = p;
    // The blade is still going; the light is only where it has been, curling after it.
    const path = (t: number) => { const a = 3.9 - 4.6 * t, r = 16 + 40 * t; return [72 + r * 1.35 * Math.cos(a), 56 - r * 0.86 * Math.sin(a) - 4 * t] as const; }, trail = (k: number) => ribbon(traced(path, (t) => k * (1.2 + 18 * t), 9));
    let big = "", mid = "", small = "";
    for (let i = 0; i < 64; i++) { const t = (i / 64) ** 0.7, [x, y] = path(t), a = i * 2.4, r = (3 + 15 * t) * (((i * 29) % 17) / 17), d = oval(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), [1.9, 1, 1.4, 0.8, 1.2][i % 5]!); if (i % 5 === 0) big += d; else if (i % 2) mid += d; else small += d; }
    return p.sky(100, [0, c.low], [0.5, c.deep], [1, c.ink]) + p.glow(88, 46, 84, c.own, 0.7) + p.line("M4 14H34M8 90H40M150 94H196M170 14H196", c.own, 1.4, 0.6) + p.fill(trail(1.4), c.own, 0.55) + p.fill(trail(0.75), c.glow, 0.7) + p.fill(trail(0.25), c.hot) + p.fill(small, c.glow) + p.fill(mid, c.haze) + p.fill(big + spark(38, 40, 7) + spark(82, 14, 6) + spark(120, 32, 8) + spark(62, 66, 5), c.hot) +
      p.at(144, 57, p.solid("M-10 4L-11 32C-11 42 11 42 11 32L10 4L4-10V-100H-4V-10Z", p.lin(-10, 0, 10, 0, [0, c.own], [1, c.body]), { rim: c.hot, from: [2, 0], on: p.line("M0-4V34", c.ink, 1.8, 0.5) }), 33) + p.line("M106 80C110 96 140 100 148 86", c.hot, 2, 0.9) + p.line("M98 84C106 104 148 108 156 88", c.haze, 1.4, 0.6);
  },
  red: (p) => {
    const { c } = p;
    // The colour does it: a whole sea of it, and one boat with nobody in it.
    const bands = [[26, 0.1], [33, 0.22], [41, 0.06], [50, 0.26], [61, 0.1], [73, 0.3], [87, 0.16]] as const;
    return p.sky(26, [0, c.deep], [1, c.top]) + p.sea(26, [0, c.warm], [1, c.warm]) + bands.map(([y, o], i) => p.fill(`M0 ${y}C50 ${y - 1.5} 90 ${y + 2} 200 ${y}V${y + 6 + i}C140 ${y + 4 + i} 60 ${y + 8 + i} 0 ${y + 5 + i}Z`, c.deep, o)).join("") + p.line("M0 26H200", c.haze, 1.6) + p.line("M56 31H104M116 37H146M46 74H76M126 72H160M84 84H140M52 93H84", c.haze, 1.4, 0.6) +
      p.solid("M-4 104V-4H42C40 6 46 12 42 22C48 30 44 40 38 50C42 60 30 70 26 82C20 92 14 98 12 104Z", c.ink, { rim: c.warm, from: [-2.4, 0] }) + p.solid("M204 104V-4H160C162 6 154 12 158 24C152 34 160 44 164 54C162 64 174 72 178 82C184 92 186 98 188 104Z", c.ink, { rim: c.glow, from: [2.4, 0] }) +
      p.at(102, 57, p.fill("M-28 7C-18 16 18 16 28 6C28 15 20 20 8 20H-14C-22 18-28 14-28 7Z", c.deep, 0.45) + p.fill("M-34-6C-18-13 14-14 40-12C30-5 10-2-10-2C-22-2-30-3-34-6Z", c.own) + p.line("M-14-10L-12-2M8-12.500L11-2.500", c.ink, 3.4) + p.solid("M-34-6C-18-1 14-2 40-12C36 0 28 8 16 10H-18C-28 8-33 1-34-6Z", c.ink, { rim: c.hot, from: [0, 1.7] }) + p.line("M-34-6C-18-13 14-14 40-12", c.ink, 1.8) + p.line("M-24-8L-48 3L-56 5", c.ink, 2.2), 2, 1.05);
  },
  shark: (p) => {
    const { c } = p;
    const fin = "M46 71C62 62 72 44 76 20C92 26 104 44 106 58C107 64 110 68 114 71Z";
    return p.sky(70, [0, c.deep], [0.6, c.low], [1, c.sky]) + p.stars(12, 40) + p.glow(116, 66, 108, c.top, 0.8) + p.inside("M0 0H200V70H0Z", p.fill(oval(116, 62, 53), c.warm) + p.fill(oval(136, 34, 8) + oval(150, 52, 5) + oval(114, 26, 5) + oval(128, 52, 10) + oval(94, 24, 3.4), c.own, 0.5)) +
      p.sea(70, [0, c.sea], [1, c.deep]) + p.glitter(116, 71, 100, 92, c.warm, 1) + p.solid(fin, c.ink, { rim: c.haze, from: [-2, 1] }) + p.line("M4 78C24 72 50 71 76 71.500S108 70 124 73C140 76 150 74 158 72", c.hot, 2.2) + p.line("M22 86C40 78 62 77 80 77.500", c.haze, 1.4, 0.7);
  },
};
