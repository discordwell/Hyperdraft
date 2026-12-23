// The starting cards, the Firefly, and the two cards nobody wants.

import { billow, oval, type Picture, spark } from "./kit.ts";
import { lantern, moth } from "./things.ts";

export const start: Readonly<Record<string, Picture>> = {
  beam: (p) => {
    const { c } = p;
    // The one light in the whole night, just lit.
    const ray = (d: string, o: number) => p.fill(d, p.lin(128, 0, -10, 0, [0, c.hot, o], [0.5, c.glow, o * 0.75], [1, c.glow, o * 0.35]));
    return p.sky(80, [0, c.top], [0.7, c.sky], [1, c.low]) + p.stars(16, 60) + ray("M128 31L-12-14V76Z", 0.55) + ray("M128 31L-12 6V56Z", 0.8) + p.fill("M134 31L204 16V46Z", c.glow, 0.35) +
      p.sea(80) + p.line("M-4 84H82M-4 89H70M38 94H88", c.glow, 1.6, 0.6) + p.solid("M74 104L84 90L96 86L104 76L116 77L134 72L144 78L158 76L168 86L186 88L204 104Z", c.ink, { rim: c.low, from: [1.5, 2] }) +
      p.solid("M145 80L140 42H120L115 80Z", p.lin(145, 0, 115, 0, [0, c.sky], [1, c.haze]), { rim: c.hot, from: [2, 0], on: p.fill("M110 51H150V61H110ZM110 71H150V84H110Z", c.body, 0.85) }) + p.glow(130, 31, 44, c.glow, 1) + p.fill("M122 24H138V39H122Z", c.hot) + p.line("M122 24V39M138 24V39", c.ink, 1.8) + p.solid("M144 26C139 23 133 18 130 10C127 18 121 23 116 26ZM115 38H145V43.500H115Z", c.ink, { rim: c.haze, from: [0, 1] });
  },
  wake: (p) => {
    const { c } = p;
    // The sun has gone; what the boat leaves behind it still holds the light.
    const trail = "M137 45C120 47 100 49 96 56C92 64 130 66 120 78C112 88 56 92 20 104H150C176 92 170 74 148 66C134 60 128 54 143 46Z";
    let glints = "", bright = "";
    for (let i = 0; i < 17; i++) {
      const y = 48.5 + i * (2.4 + i * 0.05), t = i / 16, x = 138 + 24 * Math.sin(-0.4 - t * 6) * (0.6 + t * 0.5) - 34 * t ** 3 - 10, w = 4 + 26 * t, k = [0.9, 0.5, 1.1, 0.7][i % 4]!, o = [0, 6, -5, 3][i % 4]! * t;
      glints += `M${(x - w * k + o).toFixed(1)} ${y.toFixed(1)}h${(2 * w * k).toFixed(1)}`; if (i % 2 === 0) bright += `M${(x - w * 0.3 - o).toFixed(1)} ${y.toFixed(1)}h${(w * k * 0.8).toFixed(1)}`;
    }
    return p.sky(38, [0, c.top], [0.45, c.body], [0.8, c.warm], [1, c.glow]) + p.glow(126, 38, 54, c.glow, 0.95) + p.sea(38, [0, c.low], [0.16, c.sea], [1, c.deep]) + p.line("M0 38H200", c.glow, 1, 0.8) + p.line("M4 46H60M20 54H70M150 52H196M0 66H48M160 64H200M10 78H40", c.low, 1.2, 0.5) +
      p.at(-14, 0, p.fill(trail, p.lin(0, 44, 0, 100, [0, c.glow, 0.8], [1, c.warm, 0.3])) + p.line(glints, p.lin(0, 46, 0, 100, [0, c.glow], [1, c.warm]), 1.7) + p.line(bright, c.hot, 1.7) +
      p.fill("M124 40H160L152 48H131Z", c.ink) + p.line("M142 40V12", c.ink, 1.8) + p.fill("M144 13C154 20 158 29 158 36H144ZM140 17V36H128C130 28 134 22 140 17Z", c.ink));
  },
  fold: (p) => {
    const { c } = p;
    const silk = "M100 17C114 20 124 34 124 52C124 72 112 90 100 96C88 90 76 72 76 52C76 34 86 20 100 17Z";
    return p.sky(100, [0, c.top], [0.6, c.sky], [1, c.low]) + p.stars(12, 90) + p.glow(100, 54, 74, c.glow, 0.85) + p.solid("M-4 8C40 2 70 12 100 9S160 2 204 14V21C160 10 130 15 100 16S40 10-4 17Z", c.ink, { rim: c.low, from: [0, -1.4] }) + p.fill("M154 8C162-4 176-4 184 2C178 10 164 14 154 8ZM40 12C32 22 20 24 12 20C18 12 30 8 40 12Z", c.ink) +
      p.solid(silk, p.rad(100, 58, 44, [0, c.hot], [0.42, c.glow], [1, c.haze]), { rim: c.hot, from: [2.2, 1], on: p.fill("M100 40C108 46 112 56 110 68C108 78 104 84 100 88C96 84 92 78 90 68C88 56 92 46 100 40Z", c.warm, 0.5) + p.line("M74 40C90 50 112 46 128 32M72 56C90 68 114 62 130 46M74 74C92 82 114 78 128 62M82 88C96 92 112 88 122 78M84 28C96 34 110 30 118 22", c.hot, 2.4, 0.85) + p.line("M74 43C90 53 112 49 128 35M72 59C90 71 114 65 130 49M74 77C92 85 114 81 128 65", c.low, 1, 0.55) }) +
      p.line("M92 15C96 20 104 20 109 14M95 11L100 19L106 11", c.hot, 1.8);
  },
  dust: (p) => {
    const { c } = p;
    const wing = "M14 104C18 70 40 30 82 10C112-2 142 0 156 10C158 30 146 52 122 64C136 70 140 82 134 94C124 104 100 106 80 104Z";
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(138, 66, 74, c.glow, 0.5) + p.at(-14, 0, p.solid(wing, p.lin(40, 90, 150, 10, [0, c.low], [0.5, c.haze], [1, c.hot]), { rim: c.hot, from: [1, 2], on: p.line("M20 104C50 70 90 34 154 12M22 104C60 76 96 58 124 62M24 104C66 90 100 86 136 90M46 62C60 50 74 28 86 8", c.low, 1.8, 0.75) + p.line("M156 10C158 30 146 52 122 64C136 70 140 82 134 94", c.body, 9, 0.85) }) +
      p.fill(oval(108, 36, 14, 13), c.body) + p.fill(oval(108, 36, 10, 9.500), c.warm) + p.fill(spark(108, 36, 8), c.hot) + p.fill(oval(104, 82, 7), c.body) + p.fill(oval(104, 82, 4.500), c.warm) +
      p.specks([[166, 24, 2.2], [160, 40, 1.6], [172, 46, 2.6], [150, 56, 1.8], [158, 66, 2.8], [174, 66, 1.5], [146, 74, 1.5], [152, 84, 2.2], [166, 82, 1.8], [178, 88, 2.3], [144, 95, 1.6], [184, 34, 1.3], [188, 58, 1.6], [160, 94, 1.3]], c.glow) + p.fill(spark(166, 56, 7) + spark(150, 44, 4.500), c.hot));
  },
  firefly: (p) => {
    const { c } = p;
    const fly = p.fill("M-6-6C-22-34-46-42-58-36C-54-20-34-6-8 0Z", c.haze, 0.75) + p.fill("M2-7C-2-36 10-52 24-54C32-38 24-18 8-4Z", c.rim, 0.85) + p.line("M-10-5L-46-31M-9-2L-34-16M5-9L20-44", c.low, 1, 0.8) +
      p.solid("M10-6C-4-10-28-2-42 14C-46 22-38 28-28 26C-10 24 8 14 14 4Z", p.lin(8, 0, -40, 20, [0, c.ink], [0.36, c.ink], [0.4, c.own], [0.7, c.hot], [1, c.own]), { rim: c.own, from: [0, -1.4], on: p.line("M-16-3L-6 20M-26 2L-17 25", c.ink, 1.4, 0.4) }) + p.fill(oval(17, -3, 9, 8), c.ink) + p.line("M22-9C28-18 36-20 42-16M24-4C32-10 40-8 44-4M4 10L10 20M-2 14L0 24M12 6L20 14", c.ink, 1.8);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.stars(10, 40) + p.glow(80, 62, 88, c.own, 1) + p.at(104, 48, fly, -8, 1.05) + p.fill("M8 104C10 84 6 66-2 52C12 62 20 82 18 104ZM30 104C30 90 36 78 48 68C42 80 40 92 40 104ZM150 104C152 88 162 72 178 64C168 78 162 92 162 104ZM178 104C176 84 184 60 200 46V104Z", c.ink) + p.specks([[150, 20, 1.6], [164, 38, 1.2], [34, 26, 1.4]], c.own);
  },
};

/** What foes put in a deck: grey, with no light in it, so a hand shows at once which card is dead. */
export const junk: Readonly<Record<string, Picture>> = {
  soot: (p) => {
    const { c } = p;
    // A lamp that smokes: its glass is black.
    const smut = p.inside("M-22-28H22L27 32H-27Z", p.fill(billow("-34-34 34-34 34 14 22 20 14 8 6 14-2 2-10 8-18-4-34 4", 0.6), c.ink, 0.92));
    return p.sky(100, [0, c.sky], [1, c.haze]) + p.fill(billow("88 20 76 16 74 6 80-8 212-8 210 40 196 46 184 40 170 44 158 34 144 36 134 26 120 28 108 18 100 24", 0.6), c.body) + p.fill(billow("92 18 84 12 86-8 210-8 208 24 194 28 182 20 168 24 154 14 140 18 128 10 112 14 104 20", 0.6), c.ink) +
      p.at(88, 64, lantern(p, false) + smut, -7, 0.9) +
      p.fill("M36 40l4-2 2 4-4 2ZM140 50l5 1-2 5-4-2ZM134 70l4-3 3 5-5 2ZM46 66l4-1 0 5-4 0ZM160 62l5 0-1 4-5 0ZM26 72l5-2 1 5-5 1ZM52 24l3 0 0 4-4-1ZM172 56l4-1 1 4-5 0ZM20 30l4-1 0 4-4 0ZM150 80l3-1 1 3-4 1ZM40 86l3-1 1 3-4 1ZM176 78l4-2 2 4-4 2Z", c.ink);
  },
  shadow: (p) => {
    const { c } = p;
    // Moonlight on a floor, and the shadow of wings that nothing casts.
    const boards = (o: number) => p.line("M20 104L74-4M66 104L92-4M112 104L110-4M158 104L128-4M180 82L146-4", c.low, 1.6, o);
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.deep], [1, c.own])) + p.inside("M52-4H150L190 104H12Z", p.fill("M0 0H200V100H0Z", p.lin(0, 0, 0, 100, [0, c.haze], [1, c.hot])) + boards(1)) +
      p.at(101, 58, moth(p, { wing: c.ink, under: c.ink, body: c.ink }), 0, "1.42 1.18") + boards(0.3);
  },
};
