// The Beach Fire (Act 1), from the sand right in front of it: a few red coals fill the front, and over them are Pip's face and both
// his hands, lit from below. What is behind him is too far off to be sharp.

import { coal } from "./coals.ts";
import { FLAME, H, Paint, W, f, nights } from "./kit.ts";

const N = nights[0];
const FIRE = { x: 500, y: 850 } as const;

export function fire(): string {
  const p = new Paint(N, 566, 13);
  behind(p);
  p.add(p.glow(FIRE.x, FIRE.y + 110, 900, 1));
  p.add(p.pip(498, 930, 740, { stance: "warms", look: [6, 12], eye: { near: 1.3, at: 0.6, down: -2 }, shines: 170 }));
  p.add(bed(p));
  p.add(p.sparks(FIRE.x, 760, 560, 700, 60, FLAME.edge), p.sparks(FIRE.x, 720, 420, 420, 26, FLAME.glow));
  p.add(`<rect x="640" width="${W - 640}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.34, N.deep, 0.74], [1, N.deep, 0.95]], [1, 0])}"/>`);
  return p.svg();
}

/** The beach and the harbour over the water, no more than soft rounds of light. */
function behind(p: Paint): void {
  p.add(`<rect width="${W}" height="${H}" fill="${p.lin([[0, "#071026"], [0.3, "#0d2140"], [0.56, "#1f4a62"], [0.625, "#4d8088"], [0.64, "#12304a"], [0.72, "#0c1d34"], [0.8, "#1a1820"], [1, "#120c14"]])}"/>`);
  const round = (x: number, y: number, r: number, color: string, a: number) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${p.rad([[0, color, a], [0.66, color, a * 0.8], [1, color, 0]])}"/>`;
  let far = "";
  for (let i = 0; i < 40; i++) { const x = p.between(0, 1000), y = p.between(0, 470), r = p.between(3, 8); far += round(x, y, r, "#d5ecf4", Math.round(p.between(1, 4)) / 12); if (i % 3 === 0) p.lives.stars.push({ x, y, r: 2.2 }); }
  p.add(far, `<path d="M-60 572V520Q60 470 150 500T330 522Q420 540 520 552L900 548Q960 520 1060 530V572Z" fill="#123047" opacity=".85" filter="${p.soft(9)}"/>`);
  let lights = "";
  for (let i = 0; i < 17; i++) lights += round(p.between(10, 330), p.between(512, 560), p.between(9, 22), i % 4 === 0 ? "#bfe3e6" : FLAME.glow, Math.round(p.between(2, 5)) / 10);
  for (let i = 0; i < 9; i++) lights += round(p.between(690, 980), p.between(530, 562), p.between(7, 14), FLAME.glow, 0.3);
  for (let i = 0; i < 26; i++) lights += round(p.between(0, 900), p.between(578, 640), p.between(6, 16), "#9fd0d6", Math.round(p.between(1, 3)) / 14);
  p.add(lights);
}

/** The coals: a row still whole behind, and the near ones, larger than his hands. */
function bed(p: Paint): string {
  const lumps: readonly (readonly [number, number, number, number])[] = [
    [262, 742, 56, 0.5], [380, 730, 59, 0.9], [496, 728, 59, 1], [614, 732, 59, 0.86], [728, 746, 58, 0.45], [800, 786, 52, 0.3],
    [212, 822, 92, 0.35], [366, 818, 98, 0.8], [532, 812, 102, 1], [700, 820, 98, 0.75], [838, 856, 78, 0.3],
    [110, 906, 112, 0.2], [280, 912, 122, 0.6], [458, 914, 126, 0.95], [640, 912, 124, 0.85], [816, 916, 118, 0.35],
  ];
  const [back, near] = [lumps.slice(0, 5), lumps.slice(5)], all = (some: typeof lumps) => some.map(([x, y, r, heat]) => coal(p, x + p.between(-10, 10), y + p.between(-6, 6), r, heat)).join("");
  const pile = `M60 ${H}Q140 760 330 706T660 706Q800 740 900 ${H}Z`, red = (k: number) => `<path d="${pile}" fill="${p.about([[0, "#ff5a1e", 0.32 * k], [0.6, "#e0401c", 0.18 * k], [1, "#8a1f1c", 0]], FIRE.x, 830, 420)}"/>`;
  return `<path d="${pile}" fill="${p.about([[0, "#ffb04a"], [0.3, "#e8622c"], [0.62, "#8a2320"], [0.85, "#2a1018"], [1, "#1a0c14", 0]], FIRE.x, 800, 470)}"/>${all(back)}${red(1)}${p.flame(560, 768, 80)}${p.flame(596, 774, 50)}${all(near)}${red(0.6)}`;
}
