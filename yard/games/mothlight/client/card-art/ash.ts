// The Ash: rose smoke, paper and embers.

import { billow, oval, type Picture, puffs, ribbon } from "./kit.ts";
import { moth, rope } from "./things.ts";

export const ash: Readonly<Record<string, Picture>> = {
  boat: (p) => {
    const { c } = p;
    // The bow at the right is burnt away: an edge of embers with the flames standing on it.
    const edge = "M46-7L41-1 45 4 37 9 41 16 34 21 37 27 34 34";
    const boat = p.fill("M-60-8L0-22L46-9L0 10Z", c.own) + p.fill("M-31 3L0-46V12Z", c.hot) + p.fill("M31 3L0-46V12Z", p.lin(0, 0, 34, 0, [0, c.haze], [1, c.glow])) +
      p.fill("M-60-8L0 10L-36 34Z", c.hot) + p.fill(`${edge}L0 10Z`, p.lin(8, 0, 44, 0, [0, c.haze], [1, c.glow])) + p.fill("M-36 34L0 10L34 34Z", c.rim) +
      p.line(edge, c.ink, 5) + p.line(edge, c.warm, 2);
    return p.sky(64, [0, c.top], [0.6, c.sky], [1, c.low]) + p.fill("M138 24C126 10 160 8 150-4H176C182 12 146 14 150 28Z", c.low, 0.55) + p.sea(64) + p.glow(136, 48, 48, c.glow, 0.95) + p.at(97, 52, boat, -5, 0.92) + p.flame(138, 50, 40) + p.flame(132, 66, 25) + p.flame(130, 76, 15) +
      p.fill("M0 80C20 76 40 82 62 79S110 82 130 78 180 82 200 78V100H0Z", c.deep) + p.line("M70 85H112M78 90H124M90 95H108", c.hot, 1.4, 0.5) + p.line("M128 84H150M134 89H146", c.glow, 1.4, 0.7);
  },
  sunrise: (p) => {
    const { c } = p;
    const bank = (d: string, x: number) => p.solid(billow(d), p.lin(0, 0, 0, 68, [0, c.top], [1, c.body]), { rim: c.glow, from: [x, 1] });
    return p.sky(70, [0, c.top], [0.5, c.own], [1, c.haze]) + p.rays(100, 72, 150, 15, 180, 360, c.hot, 0.8) + p.glow(100, 66, 96, c.glow, 1) + p.fill("M40.5 70A59.5 59.5 0 0 1 159.5 70Z", p.lin(0, 10, 0, 68, [0, c.hot], [1, c.glow])) +
      p.fill("M30 51C64 45 120 53 180 47C140 57 80 58 30 51ZM20 62C60 58 96 63 134 60C100 67 50 68 20 62Z", c.own) +
      bank("-8 76 -8 16 4 6 16 14 22 27 35 30 38 43 50 49 52 61 63 74", -2) + bank("136 70 146 60 144 48 158 42 160 28 172 20 178 4 196-4 210 10 210 70", 2) + p.sea(70, [0, c.low], [0.3, c.sea], [1, c.deep]) + p.glitter(100, 70, 100, 96, c.hot, 0.95) +
      p.fill("M96 82C104 78 112 79 118 76L144 73C141 79 135 83 126 84Z", c.ink) + p.line("M113 78L106 34M100 45L121 40M127 77L134 57L139 60", c.ink, 2) + p.line("M106 34L128 76M106 34L97 80", c.ink, 0.9) + p.fill("M108 43.500L120 40.500C119 46 120 49 117 53C115 49 112 51 109.500 54Z", c.ink) +
      p.specks([[52, 14, 1.5], [146, 10, 1.7], [76, 5, 1.2], [160, 20, 1.2], [40, 20, 1.2]], c.warm);
  },
  kindling: (p) => {
    const { c } = p;
    // Split sticks, so their ends are wedges and no two alike.
    const stick = (x: number, y: number, w: number, end: string, bark: string, shade: string) => p.at(x, y, p.fill(`M2 ${-w - 1}H-170V${w + 1}H2Z`, c.ink) + p.fill(`M2 ${-w}H-170V${w}H2Z`, shade) + p.fill(`M2 ${-w}H-170V${w * 0.1}H2Z`, bark) + p.fill(end, c.ink) + p.at(1, 0, p.fill(end, c.hot), 0, 0.82) + p.line("M-2-3L3 4", c.haze, 1.8));
    const a = "M-6-9L7-10L13 1L4 11L-7 6Z", b = "M-6-10L10-8L11 4L0 10Z", d = "M-7-6L4-11L13-2L9 9L-6 9Z";
    const cord = (x: number) => { const d = `M${x - 7}-34C${x + 5}-14 ${x + 5} 14 ${x - 4} 38`; return p.line(d, c.ink, 9) + p.line(d, c.hot, 6.6) + p.line(`M${x - 5}-23l5 3M${x - 1}-12l5 3M${x + 1}-1l5 3M${x} 10l5 3M${x - 2} 21l5 3`, c.low, 2); };
    return p.sky(100, [0, c.top], [0.6, c.own], [1, c.body]) + p.glow(140, 24, 96, c.glow, 0.85) +
      p.at(94, 54, stick(42, -22, 9.5, b, c.haze, c.low) + stick(60, 18, 10, d, c.low, c.own) + stick(44, 30, 9, a, c.haze, c.low) + stick(64, -10, 10, a, c.low, c.own) + stick(50, 5, 10.5, d, c.haze, c.low) + cord(-28) + cord(-18), -24) + p.flame(132, 32, 52) + p.flame(147, 30, 30) + p.specks([[164, 12, 1.8], [114, 8, 1.5], [172, 26, 1.3]], c.glow);
  },
  moult: (p) => {
    const { c } = p;
    // Nobody in it: the light comes through, and the back stands open.
    const skin = "M98 10C108 8 116 16 116 26C126 30 132 42 130 56C128 74 116 88 104 94C94 88 84 74 82 58C80 44 84 32 92 28C88 20 90 12 98 10Z";
    return p.sky(100, [0, c.low], [0.5, c.haze], [1, c.rim]) + p.glow(106, 48, 80, c.hot, 1) + p.fill(ribbon("150-6 9 144 24 8 146 54 10 138 80 9 142 106 11"), c.ink) + p.fill(ribbon("146 26 6 160 12 4 176 8 2"), c.ink) + p.line("M147-2C142 22 144 50 137 78", c.low, 1.4, 0.7) +
      p.line("M112 34C124 28 132 30 142 26M124 50C132 46 138 48 144 46M122 66C130 66 134 70 140 70", c.ink, 3) + p.line("M98 12C92 2 82 0 74 4M106 11C106 2 112-4 120-4", c.body, 2.4) +
      p.solid(skin, p.lin(82, 20, 132, 80, [0, c.hot], [0.5, c.glow], [1, c.warm]), { rim: c.hot, from: [2, 1.4], on: p.line("M80 50C94 58 118 56 132 46M81 62C96 70 116 68 130 58M86 74C98 81 112 80 124 70M92 84C100 89 108 88 116 82", c.warm, 2, 0.7) }) + p.fill("M96 24C104 32 110 46 108 72C102 62 92 50 92 36C92 30 94 26 96 24Z", c.top) + p.line("M96 24C104 32 110 46 108 72M96 24C92 30 91 38 94 46C98 56 104 64 108 72", c.hot, 1.8) + p.fill(oval(95, 16, 2.6) + oval(110, 17, 2.6), c.warm);
  },
  ember: (p) => {
    const { c } = p;
    // Its crust is whole on top and gives way toward the underside, where the heat is.
    const coal = "M36 56L44 36L60 29L70 14L94 16L112 8L136 17L148 31L164 39L170 58L158 74L140 86L116 91L84 88L56 85L44 73Z";
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.ink], [1, c.deep])) + p.glow(104, 74, 112, c.warm, 1) + p.solid(coal, p.lin(96, 10, 106, 92, [0, c.body], [0.45, c.ink], [0.78, c.ink], [1, c.warm]), { rim: c.rim, from: [1.6, 2.4], on: p.fill("M70 14L94 16L88 36L60 29ZM94 16L112 8L136 17L118 36L88 36Z", c.own, 0.85) + p.fill("M136 17L148 31L164 39L140 48L118 36ZM44 36L60 29L88 36L74 54L36 56Z", c.body) +
      p.fill(ribbon("70 94 16 74 80 9 66 68 7 76 56 4 72 46 1") + ribbon("112 96 18 104 80 10 114 66 8 106 54 5 114 44 3 110 38 1") + ribbon("150 84 12 140 72 8 146 60 5 160 54 2") + ribbon("104 76 7 90 70 5 82 74 3") + ribbon("114 66 6 128 62 4 138 68 4") + ribbon("66 70 5 54 68 3 46 62 1"), p.lin(0, 40, 0, 88, [0, c.warm], [0.5, c.glow], [1, c.hot])) + p.fill("M44 73L56 85L84 88L116 91L140 86L158 74L150 90L110 98H70L40 88Z", c.hot) }) +
      p.fill(ribbon("120 6 2 128-2 5 122-10 6"), c.own, 0.6) + p.specks([[176, 34, 1.8], [168, 18, 1.4], [28, 34, 1.6], [24, 60, 1.3], [184, 54, 1.3], [44, 18, 1.2]], c.glow);
  },
  driftwood: (p) => {
    const { c } = p;
    const wood = ribbon("20 78 18 56 74 17 86 62 15 108 44 11 122 24 7 140 8 2") + ribbon("84 64 13 112 60 10 136 48 8 156 26 5 164 10 1.5") + ribbon("110 60 8 134 64 7 156 56 5 178 40 1.5") + ribbon("104 50 9 100 32 6 106 16 4 100 6 1") + ribbon("60 74 12 70 54 7 60 38 4 56 30 1") + ribbon("138 46 5 146 36 3.5 144 22 1") + ribbon("26 78 13 12 66 8 4 48 2");
    return p.sky(58, [0, c.top], [0.5, c.own], [1, c.haze]) + p.glow(64, 58, 74, c.glow, 0.75) + p.fill("M0 57H200V100H0Z", p.lin(0, 57, 0, 100, [0, c.sea], [0.3, c.body], [1, c.ink])) + p.line("M0 57H200", c.haze, 1.4, 0.8) + p.fill("M14 88C50 80 130 74 176 70C170 80 110 94 40 96Z", c.ink, 0.7) +
      p.at(2, 3, p.fill(wood, c.own)) + p.fill(wood, p.lin(60, 0, 90, 96, [0, c.hot], [0.5, c.rim], [1, c.low])) + p.line("M34 76C62 72 84 60 100 44M94 64C116 60 132 50 146 34M70 68C74 60 72 52 66 46", c.own, 1.6, 0.8) + p.fill(oval(56, 73, 4, 2.6), c.body);
  },
  feed: (p) => {
    const { c } = p;
    // Flat paper with an eaten edge: round it off and it is a rolled smoke.
    const edge = "M116 14L109 22 115 29 104 35 112 43 101 49 107 57 97 62 101 70", strip = `${edge}C128 66 172 54 216 20L184-16C170 4 142 10 116 14Z`;
    return p.sky(100, [0, c.top], [1, c.deep]) + p.glow(82, 56, 92, c.glow, 0.95) + p.fill("M101 70C128 66 172 54 216 20L218 24C174 58 128 70 102 74Z", c.own) + p.inside(strip, p.fill(strip, p.lin(100, 40, 200, 0, [0, c.haze], [0.3, c.hot], [1, c.rim])) + p.line(edge, c.warm, 24, 0.35) + p.line(edge, c.body, 14)) + p.line(edge, c.warm, 5) + p.line(edge, c.hot, 1.8) +
      p.line("M74 106V92", c.ink, 7) + p.flame(78, 96, 74) + p.flame(107, 40, 30) + p.flame(110, 22, 20) + p.fill(ribbon("112 0 3 118-6 6 114-14 6"), c.low, 0.6) + p.specks([[58, 34, 1.8], [66, 16, 1.4], [48, 54, 1.4], [92, 14, 1.6]], c.glow) + p.fill("M112 86L119 84 121 90 115 92ZM132 82L137 80 138 85 133 86Z", c.ink);
  },
  sootfall: (p) => {
    const { c } = p;
    // Snow, but black.
    const flakes = ([[60, 27, 5.6], [86, 12, 4.4], [114, 24, 6.4], [138, 9, 4], [156, 30, 5.4], [92, 42, 4.8], [130, 45, 4.4], [40, 46, 4.8], [70, 52, 3.4], [22, 24, 5.4], [176, 14, 5.6], [186, 44, 4.6], [9, 48, 4], [42, 9, 4.2], [108, 56, 3.2], [152, 56, 3], [52, 62, 2.4], [170, 60, 2.6], [76, 30, 2.8], [100, 4, 3], [140, 24, 2.6], [30, 62, 2.4], [120, 5, 2.6], [168, 45, 2.4], [8, 8, 3.6], [194, 4, 4], [84, 62, 2.2], [136, 62, 2.2], [20, 40, 2.2], [66, 5, 2.8], [104, 34, 2.2], [48, 32, 2.2]] as const).map(([x, y, r], i) => oval(x, y, r * (i % 2 === 0 ? 1.12 : 0.92), r * (i % 3 === 0 ? 0.78 : 1))).join("");
    const house = (x: number, y: number, w: number, h: number) => { const m = x + w / 2; return p.fill(`M${x + 4} ${y - 2}H${x + w - 4}V104H${x + 4}Z`, c.body) + p.fill(`M${m + w * 0.16} ${y - h * 0.6}V${y - h - 4}h6v${h}Z`, c.ink) + p.fill(`M${x - 3} ${y + 2}L${m} ${y - h - 2}L${x + w + 3} ${y + 2}Z`, c.hot) + p.fill(`M${m} ${y - h - 2}L${x + w + 3} ${y + 2}H${m + w * 0.06}C${m + w * 0.12} ${y - h * 0.3} ${m - w * 0.06} ${y - h * 0.4} ${m - w * 0.02} ${y - h * 0.62}C${m} ${y - h * 0.8} ${m - w * 0.1} ${y - h * 0.8} ${m - w * 0.13} ${y - h * 0.74}Z`, c.ink) + p.fill(`M${m - 3} ${y + 6}h6v7h-6Z`, c.warm); };
    return p.sky(100, [0, c.low], [0.5, c.haze], [1, c.rim]) + p.fill("M-4 84C40 74 90 78 130 76S180 76 204 80V104H-4Z", c.own, 0.55) + house(-12, 84, 42, 19) + house(38, 81, 44, 21) + house(90, 85, 34, 16) + house(130, 80, 46, 23) + house(182, 84, 38, 17) + p.fill("M-4 98C50 94 100 100 204 96V104H-4Z", c.ink) + p.fill(flakes, c.ink);
  },
  tinder: (p) => {
    const { c } = p;
    return p.sky(100, [0, c.ink], [1, c.top]) + p.fill("M-4 78H204V104H-4Z", c.deep) + p.glow(100, 52, 96, c.glow, 0.85) +
      p.solid("M50 10L124 4L160 50L76 50Z", c.body, { rim: c.glow, from: [1.2, -2], on: p.fill("M57 14L121 9L148 46L82 47Z", p.lin(100, 50, 90, 8, [0, c.hot], [0.4, c.glow], [1, c.warm])) }) + p.fill("M44 58L76 47L160 51L128 66Z", c.ink) + p.fill("M52 58L78 50L150 53L126 63Z", p.rad(98, 56, 50, [0, c.hot], [0.5, c.glow], [1, c.warm])) +
      p.line("M66 58C58 38 66 28 76 30C84 32 80 40 75 39", c.ink, 6.5) + p.line("M64 56C57 38 65 27 75 29", c.rim, 1.6) + p.fill(billow("72 60 76 48 88 50 96 42 106 48 112 56 108 64", 0.6), c.glow) + p.fill(billow("82 60 86 53 95 49 103 55 104 62", 0.6), c.hot) + p.solid("M106 60L113 34L131 30L142 46L130 63Z", c.ink, { rim: c.rim, from: [2, 1.6], on: p.fill("M113 34L122 48L130 63L142 46L131 30Z", c.own) + p.fill("M122 48L142 46L130 63Z", c.body) }) +
      p.fill("M44 58L128 66V94L44 84ZM128 66L160 52V78L128 94Z", c.ink) + p.fill("M46 61L126 68.500V91L46 82Z", p.lin(46, 0, 126, 0, [0, c.own], [1, c.body])) + p.fill("M130 68L158 55.500V76L130 91Z", c.top) + p.line("M44 58L128 66L160 52", c.glow, 2.2) + p.specks([[92, 34, 1.8], [102, 24, 1.4], [84, 20, 1.3], [96, 14, 1.2]], c.hot);
  },
  kiln: (p) => {
    const { c } = p;
    const dome = "M46 82C44 48 66 22 90 19V11H110V19C134 22 156 48 154 82Z";
    return p.sky(68, [0, c.own], [0.6, c.low], [1, c.haze]) + p.line("M100 12V-6", c.rim, 3.4, 0.85) + p.fill("M0 67H200V100H0Z", p.lin(0, 67, 0, 100, [0, c.rim], [1, c.hot])) + p.line("M0 67H200", c.hot, 1.4) + p.fill("M-6 71L20 52L44 71ZM158 71L178 56L204 71Z", c.hot) + p.fill("M20 52L44 71H24ZM178 56L204 71H184Z", c.haze) + p.at(15, 1, p.fill("M154 80L200 88V94L150 90Z", c.low, 0.5) + p.solid(dome, p.lin(50, 0, 154, 0, [0, c.body], [1, c.ink]), { rim: c.rim, from: [2, 1.4], on: p.line("M40 70H160M42 58H158M48 46H152M56 35H144M68 26H132", c.top, 1.6, 0.9) + p.line("M58 70V82M142 70V82M52 58V70M148 58V70M66 58V70M134 58V70M60 46V58M80 46V58M120 46V58M140 46V58M70 35V46M92 35V46M110 35V46M130 35V46M82 26V35M102 26V35M120 26V35", c.top, 1.4, 0.8) }) + p.glow(100, 70, 42, c.glow, 0.95) + p.fill("M78 84V68C78 42 122 42 122 68V84Z", c.ink) + p.fill("M82 84V68C82 48 118 48 118 68V84Z", c.warm) +
      p.inside("M82 84V68C82 48 118 48 118 68V84Z", p.flame(90, 88, 34, [c.glow, c.hot, c.hot]) + p.flame(110, 88, 30, [c.glow, c.hot, c.hot]) + p.flame(100, 90, 42, [c.glow, c.hot, c.hot])) + p.fill("M80 84H120L136 98H64Z", c.glow, 0.55), 0, "0.85 0.86");
  },
  cinders: (p) => {
    const { c } = p;
    // One long stream: small far off at the right, large as it goes by.
    const odd = (i: number) => Math.abs((Math.sin(i * 12.99 + 3) * 43758.5) % 1);
    let far = "", tails = "", coals = "", hearts = "";
    const one = (t: number, off: number, r: number, i: number) => {
      const x = 204 - 196 * t, y = 66 - 46 * t + 13 * Math.sin(t * 5.6) + off, u = -196, v = -46 + 73 * Math.cos(t * 5.6), l = Math.hypot(u, v), [a, b] = [u / l, v / l], at = (m: number, n: number) => `${(x + r * (m * a - n * b)).toFixed(1)} ${(y + r * (m * b + n * a)).toFixed(1)}`;
      if (r < 2.3) { far += oval(x, y, r); return; }
      const j = 0.7 + 0.5 * odd(i + 200);
      tails += `M${at(-1, 0.6)}L${at(-4.5, 0.1)}L${at(-1, -0.7)}Z`; coals += `M${at(1.3, 0.1)}L${at(0.5, j)}L${at(-0.7, 0.9)}L${at(-1.2, -0.1)}L${at(-0.6, -j)}L${at(0.6, -0.8)}Z`; hearts += `M${at(0.8, 0.1)}L${at(0.2, j * 0.5)}L${at(-0.6, 0.3)}L${at(-0.4, -0.5)}L${at(0.4, -0.4)}Z`;
    };
    for (let i = 0; i < 21; i++) { const t = odd(i) ** 0.8; one(t, (odd(i + 60) - 0.5) * (14 + 48 * t), 1.2 + 3.4 * t * odd(i + 120), i); }
    one(0.4, 6, 6, 1); one(0.58, -9, 8.5, 2); one(0.6, 19, 6, 3); one(0.8, 9, 12, 4); one(0.28, -7, 4.4, 5); one(0.74, 30, 5, 6);
    let grass = "M204 104H-4V92";
    for (let x = -4, i = 0; x < 206; i++) { const h = 11 + 13 * odd(i + 300), w = 7 + 3 * odd(i + 330); grass += `Q${(x - 4).toFixed(1)} ${(92 - h * 0.7).toFixed(1)} ${(x - 8 - h * 0.7).toFixed(1)} ${(92 - h).toFixed(1)}Q${(x + w * 0.6).toFixed(1)} ${(92 - h * 0.8).toFixed(1)} ${(x += w).toFixed(1)} 92`; }
    return p.sky(100, [0, c.top], [0.45, c.sky], [1, c.low]) + p.fill(ribbon("206 66 6 160 62 20 112 52 34 60 32 52-6 26 74"), c.glow, 0.25) + p.fill(ribbon("206 58 2 150 50 5 104 38 8 50 16 8-6 4 7") + ribbon("206 76 2 150 76 5 104 72 8 50 56 10-6 46 9"), c.haze, 0.26) + p.fill(far, c.glow) + p.fill(tails, c.warm, 0.45) + p.line(coals, c.warm, 1.6) + p.fill(coals, c.glow) + p.fill(hearts, c.hot) + p.fill(`${grass}Z`, c.ink);
  },
  letters: (p) => {
    const { c } = p;
    // The corner that burns is the only light; where it was there is an edge of embers.
    const edge = "M22-31L26-24 34-23 35-15 43-13 46-6 54-4";
    const pile = p.fill("M-54-31L-46-39H30L22-31ZM54-4L62-12V24L54 32Z", c.low) + p.line("M-51-34H26M-49-36.500H28M56.500-4V29M59-8V27", c.body, 1.1) + p.fill(`${edge}V32H-54V-31Z`, p.lin(-54, 20, 50, -20, [0, c.rim], [0.6, c.hot], [1, c.haze])) + p.line("M-54-31L-4 6L40-22M-54 32L-16-3M54 32L10-4", c.own, 1.7, 0.75);
    const band = p.fill("M-26-31L-18-39H-12L-20-31V32H-26ZM-54 6H54L62-2V4L54 12H-54Z", c.warm) + p.solid("M-24 8L-42 24L-35 25L-35 31L-19 12ZM-23 10L-13 32L-9 27L-3 29L-17 8Z", c.warm, { rim: c.glow }) + p.fill(oval(-22.5, 9, 6), c.ink) + p.fill(oval(-23, 8.500, 4.6), c.warm);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(146, 26, 78, c.glow, 0.95) + p.fill("M-4 86C50 80 150 80 204 86V104H-4Z", c.ink) + p.at(98, 54, pile + band + p.line(edge, c.ink, 6.5) + p.line(edge, c.warm, 4) + p.line(edge, c.hot, 1.6), -7) + p.flame(140, 32, 26) + p.fill(ribbon("142 10 1 150 2 4 144-6 6"), c.low, 0.6) + p.specks([[156, 24, 1.7], [164, 34, 1.3], [160, 12, 1.3], [128, 12, 1.2]], c.glow);
  },
  ashmoths: (p) => {
    const { c } = p;
    // Burnt through: grey wings with the fire still going along their edges.
    const ash = (x: number, y: number, turn: number, size: number, eye?: string) => p.at(x, y, p.at(0, 0, moth(p, { wing: c.glow, under: c.warm, body: c.warm }), 0, 1.09) + moth(p, { wing: c.body, under: c.ink, body: c.ink, ...(eye === undefined ? {} : { vein: c.own, eye }) }), turn, size);
    return p.sky(100, [0, c.own], [0.5, c.low], [1, c.haze]) + p.fill(ribbon("120 108 50 84 80 50 122 46 46 80 16 36 110-10 30"), c.rim, 0.3) + ash(150, 46, 22, 1.3, c.glow) + ash(80, 32, -26, 0.76, c.glow) + ash(56, 76, 34, 0.5) +
      p.fill("M150 80L156 78 157 83 152 85ZM122 76L127 74 129 79 125 81ZM168 88L173 86 174 91 170 92ZM98 58L102 57 103 62 99 63ZM84 74L89 72 90 77 86 78ZM108 88L112 87 112 91 109 92ZM36 92L40 91 40 95 37 95ZM112 60L115 59 116 63 113 63ZM72 90L75 89 76 93 73 93Z", c.ink) + p.specks([[116, 70, 1.8], [104, 72, 1.4], [138, 90, 1.7], [104, 18, 1.4], [38, 52, 1.5], [44, 22, 1.3], [94, 92, 1.4]], c.warm);
  },
  boats: (p) => {
    const { c } = p;
    // The fire is the sky. A prow leans to the left and stands higher than what burns behind it.
    const wall = [[2, 92], [24, 78], [46, 104], [70, 84], [92, 112], [116, 88], [138, 106], [162, 80], [184, 98], [202, 84]] as const;
    const row = (k: number, y: number, color: string, move: number) => p.fill(wall.map(([x, h]) => { const s = (h * k) / 100, at = (a: number, b: number) => `${(x + move + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`; return `M${at(-16, 0)}C${at(-34, -29)} ${at(-13, -56)} ${at(-11, -73)}C${at(-4, -69)} ${at(3, -57)} ${at(0, -100)}C${at(21, -87)} ${at(38, -40)} ${at(16, 0)}Z`; }).join(""), color);
    const prow = "M0 0C-8-14-20-34-38-52C-34-54-30-54-27-52C-8-30 20-22 62-20H130V0Z";
    const boat = (x: number, y: number, size: number) => p.at(x, y, p.solid(prow, c.ink, { rim: c.warm, from: [-0.6, 1.8], on: p.line("M-20-36C0-16 30-12 62-11H130M-9-18C8-6 34-4 60-4H130", c.body, 1.8) }) + p.line("M10-22V-34M22-20V-30", c.ink, 3), 0, size);
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 84, [0, c.warm], [1, c.glow])) + p.fill(oval(100, 84, 130, 70), p.rad(100, 80, 120, [0, c.hot], [0.6, c.glow, 0.7], [1, c.glow, 0])) + row(1, 88, c.glow, 0) + row(0.74, 88, c.haze, 6) + row(0.5, 88, c.hot, -5) +
      p.fill("M0 82C40 78 140 78 200 82V100H0Z", c.ink) + boat(168, 86, 0.76) + boat(130, 88, 0.96) + boat(88, 90, 1.2) + p.fill("M0 91C40 88 90 94 130 91S180 90 200 92V100H0Z", c.warm) + p.line("M14 95H52M70 97H120M136 94H180M90 93H110", c.hot, 1.6, 0.9) + p.specks([[30, 10, 1.8], [84, 6, 1.5], [128, 12, 1.8], [170, 8, 1.5], [60, 18, 1.4], [186, 22, 1.4]], c.hot);
  },
  bonfire: (p) => {
    const { c } = p;
    const x0 = 78, y0 = 74, stood = [[28, 80, 1.1], [46, 88, 1.25], [84, 93, 1.4], [122, 86, 1.25], [138, 76, 1.1], [112, 69, 0.9], [44, 70, 0.9]] as const;
    const shades = stood.map(([x, y, k]) => { const dx = x - x0, dy = (y - y0) * 2.2, l = Math.hypot(dx, dy) || 1, u = (dx / l) * 34 * k, v = ((dy / l) * 34 * k) / 2.2; return `M${x - 2.4 * k} ${y}L${(x + u - 4 * k).toFixed(1)} ${(y + v).toFixed(1)}H${(x + u + 4 * k).toFixed(1)}L${x + 2.4 * k} ${y}Z`; }).join("");
    const folk = stood.map(([x, y, k]) => p.at(x, y, p.fill("M-4 0C-6-7-4-11 0-12C4-11 6-7 4 0Z" + oval(0, -13.5, 2.6), c.ink) + p.line("M-1-15L-4-19M1-15L4-19", c.ink, 1), 0, k)).join("");
    return p.sky(60, [0, c.ink], [0.7, c.top], [1, c.sky]) + p.stars(26, 48) + p.sea(58, [0, c.own], [1, c.body]) + p.fill("M0 65C60 62 140 62 200 66V100H0Z", p.lin(0, 62, 0, 100, [0, c.sea], [1, c.deep])) + p.glow(x0, 44, 92, c.glow, 0.9) + p.fill(oval(x0, 78, 84, 22), p.rad(x0, 76, 84, [0, c.hot], [0.35, c.glow], [0.8, c.warm, 0.5], [1, c.warm, 0])) + p.fill(shades, c.deep, 0.75) +
      p.fill("M50 76C54 48 66 34 70 6C80 22 84 26 88 14C96 38 104 54 108 76Z", c.warm) + p.fill("M58 76C62 54 70 44 74 22C82 36 86 40 88 34C94 50 98 62 100 76Z", c.glow) + p.fill("M66 76C70 60 76 54 79 38C85 50 90 62 92 76Z", c.hot) + p.line("M48 78L86 24M108 78L72 22M62 79L82 26M96 79L78 24M80 78L79 30", c.ink, 3.6) + p.line("M54 66L100 62", c.ink, 2.6) + folk +
      p.specks([[84, 4, 1.7], [94, 12, 1.4], [72, 2, 1.3], [104, 4, 1.5], [116, 12, 1.2], [110, 24, 1.4], [62, 14, 1.2], [124, 2, 1.1], [134, 8, 1]], c.glow);
  },
  rocksalt: (p) => {
    const { c } = p;
    // Broken lumps, no two alike: a top, a near side and a far side round one corner, and one corner struck off.
    const kinds = [[[-10, -4], [-2, -12], [9, -9], [11, -3], [8, 8], [-1, 11], [-9, 6], [1, -3]], [[-13, 1], [-8, -8], [5, -10], [12, -5], [12, 5], [2, 9], [-9, 9], [-2, 0]], [[-7, -7], [1, -14], [8, -9], [9, 1], [5, 11], [-3, 12], [-9, 4], [0, -5]]] as const;
    const lump = (x: number, y: number, s: number, turn: number, kind: number, near: string, far: string) => {
      const a = (turn * Math.PI) / 180, q = kinds[kind]!.map(([u, v]) => `${Math.round(x + (u * Math.cos(a) - v * Math.sin(a)) * s)} ${Math.round(y + (u * Math.sin(a) + v * Math.cos(a)) * s)}`), side = (...i: number[]) => `M${i.map((n) => q[n]).join("L")}Z`;
      return p.fill(side(0, 1, 2, 3, 4, 5, 6), c.hot) + p.fill(side(0, 7, 5, 6), near) + p.fill(side(7, 3, 4, 5), far);
    };
    const coals = (...at: readonly (readonly [number, number, number])[]) => at.map(([x, y, r], i) => `M${x - r} ${y + 3}l${Math.round(r * 0.3)} ${-Math.round(r * (0.5 + (i % 3) * 0.12))}l${Math.round(r * 0.8)}-${2 + (i % 4)}l${Math.round(r * 0.7)} ${3 + (i % 2) * 3}l${Math.round(r * 0.3)} ${Math.round(r * 0.6)}L${x + r - 6} ${y + r}H${x - r + 5}Z`).join("");
    const back = coals([6, 72, 20], [38, 70, 15], [170, 70, 20], [199, 74, 14], [66, 74, 15], [138, 73, 16]), front = coals([22, 89, 22], [64, 92, 18], [106, 90, 21], [148, 91, 19], [186, 90, 20]);
    return p.sky(100, [0, c.ink], [1, c.top]) + p.glow(100, 74, 108, c.warm, 1) + p.fill("M-4 68H204V104H-4Z", p.lin(0, 66, 0, 100, [0, c.warm], [0.4, c.glow], [1, c.warm])) + p.line(back, c.warm, 2.4) + p.fill(back, c.ink) +
      p.fill("M166 12L138 40L176 28ZM24 30L64 44L36 18ZM116 5L111 30L126 9ZM181 48L150 56L181 57ZM20 50L48 56L20 58Z", p.rad(100, 52, 90, [0.3, c.warm, 0], [0.8, c.glow, 0.9])) +
      lump(124, 41, 1.2, 24, 1, c.rim, c.own) + lump(73, 45, 1.1, -14, 2, c.rim, c.own) + lump(97, 34, 1.9, 6, 0, c.rim, c.own) + lump(59, 63, 1.1, 24, 1, c.haze, c.glow) + lump(141, 62, 1.2, -18, 2, c.haze, c.glow) + lump(86, 62, 1.4, -10, 1, c.haze, c.glow) + lump(114, 63, 1.3, 16, 0, c.haze, c.glow) +
      p.line("M84 51L88 58L84 64L90 73M88 58L95 55M138 48L142 57L137 64", c.warm, 2) + lump(172, 19, 0.85, 40, 1, c.rim, c.glow) + lump(28, 23, 0.7, 24, 0, c.rim, c.glow) + lump(121, 7, 0.5, -30, 2, c.rim, c.glow) + lump(182, 52, 0.45, -20, 0, c.rim, c.glow) + lump(22, 54, 0.4, 0, 1, c.rim, c.glow) +
      p.line(front, c.glow, 2.4) + p.fill(front, c.ink) + p.specks([[52, 16, 1.6], [150, 12, 1.4], [44, 48, 1.5], [160, 42, 1.4], [76, 10, 1.3]], c.hot);
  },
  elmo: (p) => {
    const { c } = p;
    // A cold brush of light on every point, all of it blown one way, and nothing under it burns.
    const brush = (list: readonly (readonly [number, number])[], wide: number) => list.map(([u, h], i) => `M-${wide} 1Q${(u * 0.1 - wide).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${u + 3} ${-h}Q${(u * 0.4 + wide + 0.5).toFixed(1)} ${(-h * (0.45 + (i % 2) * 0.1)).toFixed(1)} ${wide} 1Z`).join("");
    const long = brush([[-19, 12], [-15, 23], [-10, 28], [-3, 36], [5, 30], [12, 38], [19, 27], [25, 26], [25, 12]], 2), short = brush([[-10, 11], [-5, 20], [2, 24], [8, 21], [15, 15]], 2.4);
    const tuft = (x: number, y: number, s: number, lean: number) => p.glow(x + 2, y - 14 * s, 40 * s, c.rim, 0.62) + p.at(x, y, p.fill(long, c.rim, 0.78) + p.fill(short, c.rim), lean, s);
    // The sail is furled along the yard: it bags between its ties.
    const sail = "M64 60Q68 73 79 70Q86 77 99 66Q110 72 118 60Q130 66 136 54Q146 56 148 43Z";
    return p.sky(100, [0, c.top], [0.5, c.sky], [1, c.low]) + p.fill(billow("-10-10 88-10 92 8 82 20 86 34 74 46 56 50 40 62 18 58 -10 64") + billow("116-10 210-10 210 50 188 54 172 46 152 54 134 46 126 32 130 18 118 8"), c.deep) + p.fill(billow("-10 104 -6 82 14 74 36 84 56 78 74 92 82 104"), c.body) + p.fill(billow("130 104 140 88 160 80 178 84 194 70 212 72 212 104"), c.body) +
      p.line("M100 30L22 104M102 30L52 104M107 30L182 104M105 30L150 104M78 51L86 53M65 63L78 66M52 76L69 80M39 88L60 93M127 50L118 53M141 64L126 67M155 78L136 81M169 91L144 95", c.ink, 1.8) + p.solid("M99 26H106L119 104H87Z", c.ink, { rim: c.low, from: [2, 0] }) + p.solid(sail, c.own, { rim: c.low, from: [0, -1.8] }) + p.line("M79 58V70M99 54V66M118 50V60M136 46V54", c.ink, 2.2) + p.solid("M50 61L158 37L159 42L108 58L52 67Z", c.ink, { rim: c.rim, from: [0, 1.6] }) +
      tuft(102, 29, 0.84, 0) + tuft(53, 63, 0.84, -4) + tuft(155, 40, 0.84, 4);
  },
};
