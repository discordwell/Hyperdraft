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
    // Rust runs down a hull as it does: broad where it starts, drawn out to nothing, no two streaks alike.
    const streak = (x: number, y: number, wide: number, long: number, o: number) => p.fill(`M${x - wide} ${y}L${x - wide * 0.5} ${y + long * 0.5}L${x - wide * 0.2} ${y + long}H${x + wide * 0.3}L${x + wide * 0.6} ${y + long * 0.4}L${x + wide} ${y}Z`, p.lin(0, y, 0, y + long, [0, c.warm, o], [0.6, c.warm, o * 0.85], [1, c.warm, 0]));
    const rivets = [6, 22, 38, 54, 104, 120, 136, 152, 168, 184];
    return p.sky(100, [0, c.sky], [1, c.low]) + p.fill("M0 0H200V18H0Z", c.body) + p.line("M130 24V104", c.ink, 2.6, 0.5) + p.line("M132 24V104", c.haze, 1, 0.5) +
      streak(20, 18, 7, 52, 0.7) + streak(42, 18, 4, 34, 0.8) + streak(112, 18, 6, 66, 0.9) + streak(140, 18, 10, 74, 0.75) + streak(147, 18, 4, 88, 1) + streak(166, 18, 5, 40, 0.8) + streak(186, 18, 8, 60, 0.6) +
      streak(80, 40, 22, 96, 0.55) + streak(68, 52, 6, 70, 1) + streak(83, 56, 8, 92, 1) + streak(96, 48, 4, 54, 1) + p.line("M82 60V94M67 58V80M147 22V72M112 22V52", c.haze, 1.8, 0.85) +
      p.fill("M0 18H200V22H0Z", c.ink, 0.6) + p.line("M0 17.500H200", c.haze, 1.4, 0.8) + p.specks(rivets.map((x) => [x + 0.8, 10, 3.6] as const), c.ink, 0.6) + p.specks(rivets.map((x) => [x, 9, 2.8] as const), c.haze, 0.9) +
      p.line("M80 25a17 17 0 1 0 0.1 0", c.ink, 9.500) + p.line("M79.500 24.500a17 17 0 1 0 0.1 0", c.body, 6) + p.line("M62 42a17 17 0 0 1 12-16", c.hot, 1.8) + p.solid("M68 6H92V32H68Z", c.ink, { rim: c.haze, from: [2, 1.6] }) + p.specks([[75, 13, 2.4], [87, 13, 2.4], [81, 25, 2.4]], c.top);
  },
  buoy: (p) => {
    const { c } = p;
    const buoy = p.solid("M-23 0L-9-46H9L23 0Z", p.lin(-23, 0, 23, 0, [0, c.warm], [1, c.own]), { rim: c.hot, from: [2.2, 0], on: p.fill("M-13-5L-6-36H6L13-5Z", c.ink) }) + p.solid("M-9-11C-9-17-7-27-3-28H3C7-27 9-17 9-11L11-8H-11Z", c.haze, { rim: c.hot }) + p.fill(oval(0, -6, 3), c.haze) + p.solid("M-13-51H13V-45H-13Z", c.ink, { rim: c.haze }) + p.glow(0, -57, 24, c.hot, 0.9) + p.fill("M-5-51V-60Q0-66 5-60V-51Z", c.hot) +
      p.solid("M-38 2V16C-38 32 38 32 38 16V2Z", p.lin(-38, 0, 38, 0, [0, c.warm], [1, c.own]), { rim: c.hot, from: [2.2, 0], on: p.line("M-40 10C-30 26 30 26 40 10", c.hot, 4.500) }) + p.fill("M-38 2a38 9 0 1 0 76 0a38 9 0 1 0-76 0M-22 0H22L20-8H-20Z", c.warm) + p.line("M-38 2C-34-9 34-9 38 2", c.hot, 1.6, 0.9) + p.fill("M-23 1L-20-9H20L23 1C12 5-12 5-23 1Z", p.lin(-23, 0, 23, 0, [0, c.warm], [1, c.own]));
    return p.sky(56, [0, c.sky], [0.6, c.top], [1, c.haze]) + p.fill("M0 26C30 20 60 28 84 22C70 30 30 34 0 32ZM200 14C170 12 150 20 132 18C150 26 180 24 200 22Z", c.haze, 0.5) + p.sea(56, [0, c.own], [0.4, c.sea], [1, c.deep]) + p.line("M0 56H200", c.haze, 1.2, 0.8) + p.line("M8 62H40M160 61H194M20 68H46M166 70H200", c.glow, 1.3, 0.6) +
      p.at(110, 65, buoy, -20, 0.9) + p.fill("M-4 82C14 74 30 74 44 82C60 90 78 78 96 80C116 82 126 92 144 86C160 81 172 74 204 78V104H-4Z", p.lin(0, 74, 0, 100, [0, c.sea], [1, c.deep])) + p.line("M-4 82C14 74 30 74 44 82C60 90 78 78 96 80C116 82 126 92 144 86C160 81 172 74 204 78", c.haze, 1.8, 0.85) + p.line("M64 96C80 88 96 90 108 95M150 97C164 89 180 89 200 93", c.glow, 1.2, 0.5);
  },
  drift: (p) => {
    const { c } = p;
    // The net hangs from its line in long bights; the fish are behind it.
    const top = (x: number) => 9 + 13 * Math.sin((Math.PI * (x + 10)) / 220), at = (u: number, v: number) => { const x = -14 + u * 24; return `${(x + v * 1.5 + 3 * Math.sin(v * 0.9 + u)).toFixed(0)} ${(top(x) + v * 16 + 3 * Math.sin(u * 0.8)).toFixed(0)}`; };
    let mesh = "";
    for (let u = -5; u < 10; u++) for (const way of [1, -1]) for (let v = 0, from = way === 1 ? u : u + 5; v < 6; v++) mesh += `${v === 0 ? "M" : "L"}${at(from + way * v, v)}`;
    const fish = p.solid("M30 0C18-15-8-15-24-2L-38-11C-35-4-35 4-38 11L-24 2C-8 15 18 15 30 0Z", p.lin(0, -12, 0, 12, [0, c.glow], [1, c.hot]), { rim: c.hot, from: [0, 1.5], on: p.line("M14-12C9-4 9 4 14 12", c.own, 1.4) + p.fill("M-2-3L-14-7L-12 2Z", c.own, 0.6) }) + p.fill(oval(21, -3, 2.6), c.ink);
    return p.sky(100, [0, c.top], [0.5, c.sky], [1, c.low]) + p.fill("M60-4H96L70 104H20ZM150-4H170L160 104H130Z", c.haze, 0.13) + p.at(84, 46, fish, -9, 1.12) + p.at(132, 73, fish, -14, 0.85) +
      p.line(mesh, c.hot, 1.6, 0.85) + p.line(`M${Array.from({ length: 10 }, (_, u) => at(u, 0)).join("L")}`, c.hot, 2.4) + Array.from({ length: 6 }, (_, i) => { const x = 6 + i * 38; return p.at(x, Math.round(top(x) - 1), p.solid(oval(0, 0, 11, 7), c.warm, { rim: c.hot, from: [1.4, 1.6] }), 14 - i * 6); }).join("");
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
    const path = (t: number) => { const a = 3.9 - 4.6 * t, r = 16 + 40 * t; return [80 + r * 1.35 * Math.cos(a), 56 - r * 0.86 * Math.sin(a) - 4 * t] as const; }, trail = (k: number) => ribbon(traced(path, (t) => k * (1.2 + 18 * t), 9));
    let big = "", mid = "", small = "";
    for (let i = 0; i < 64; i++) { const t = (i / 64) ** 0.7, [x, y] = path(t), a = i * 2.4, r = (3 + 15 * t) * (((i * 29) % 17) / 17), d = oval(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), [1.9, 1, 1.4, 0.8, 1.2][i % 5]!); if (i % 5 === 0) big += d; else if (i % 2) mid += d; else small += d; }
    return p.sky(100, [0, c.low], [0.5, c.deep], [1, c.ink]) + p.glow(104, 46, 84, c.own, 0.7) + p.line("M4 14H34M8 90H40M150 94H196M170 14H196", c.own, 1.4, 0.6) + p.fill(trail(1.4), c.own, 0.55) + p.fill(trail(0.75), c.glow, 0.7) + p.fill(trail(0.25), c.hot) + p.fill(small, c.glow) + p.fill(mid, c.haze) + p.fill(big + spark(45, 40, 7) + spark(90, 14, 6) + spark(128, 32, 8) + spark(70, 66, 5), c.hot) +
      p.at(152, 57, p.solid("M-10 4L-11 32C-11 42 11 42 11 32L10 4L4-10V-100H-4V-10Z", p.lin(-10, 0, 10, 0, [0, c.own], [1, c.body]), { rim: c.hot, from: [2, 0], on: p.line("M0-4V34", c.ink, 1.8, 0.5) }), 33) + p.line("M114 80C118 96 148 100 156 86", c.hot, 2, 0.9) + p.line("M106 84C114 104 156 108 164 88", c.haze, 1.4, 0.6);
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
