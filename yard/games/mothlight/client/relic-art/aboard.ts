// What lies in Pip's boat and at the quay's end of the string of lights, drawn with the relics' pen: the purse with its
// button, the deck tied with cord, the chart, the piles of a fight, the book of rules and the burner whose wick is
// turned; and Pip's own lantern, with a flame in it for each light carried.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen, Tone } from "./kit.ts";
import { drawn, oval, slab } from "./kit.ts";

const { brass, iron, wood, rope, paper: sheet, night, sea, plum, coral, slate, shell, hole } = stuff;

const purse = (p: Pen): string => {
  const bag = "M60 82C26 106 12 136 22 162C30 183 60 187 100 187S170 183 178 162C188 136 174 106 140 82Z", neck = "M62 80C50 62 40 48 32 30C50 38 62 22 76 32C88 18 112 18 124 32C138 22 150 38 168 30C160 48 150 62 138 80Z";
  return (
    p.solid(neck, plum, { shade: 6 }) + p.line("M82 42L88 78M118 42L112 78", plum.dark, 5, 0.7) +
    p.solid(bag, plum, { lit: 4, shade: 12 }) + p.line("M70 94C56 108 48 122 46 136M130 94C142 106 150 118 152 130", plum.dark, 5, 0.5) +
    p.bar("M56 82Q100 92 144 82", rope, 11) + p.bar("M128 88C140 100 138 112 146 124", rope, 7) +
    p.solid(oval(98, 138, 30), shell, { lit: 3, shade: 7 }) + p.line(oval(98, 138, 21), shell.dark, 4, 0.6) + p.fill(oval(90, 130, 5) + oval(107, 130, 5) + oval(90, 147, 5) + oval(107, 147, 5), hole)
  );
};

/** A card seen from its face, a small night with a light in it. */
const face = (p: Pen, x: number, y: number, w: number, h: number): string =>
  p.solid(slab(x, y, w, h, 9), sheet, { lit: 3, shade: 5 }) + p.fill(slab(x + 11, y + 12, w - 22, h * 0.52, 5), night.base) + p.glow(x + w / 2, y + 12 + h * 0.28, w * 0.36, fires.warm.light, 0.9) + p.line(`M${x + 16} ${y + h * 0.76}H${x + w - 16}M${x + 24} ${y + h * 0.86}H${x + w - 24}`, sheet.dark, 5);
const back = (p: Pen, x: number, y: number, w: number, h: number, tone: Tone = night): string => p.solid(slab(x, y, w, h, 9), tone, { lit: 4, shade: 6 }) + p.line(slab(x + 11, y + 11, w - 22, h - 22, 5), brass.base, 3, 0.75);

const deck = (p: Pen): string =>
  p.at(100, 104, p.at(-100, -104, back(p, 54, 22, 104, 150)), { turn: 13 }) + p.at(100, 104, p.at(-100, -104, back(p, 50, 24, 104, 150, sea)), { turn: 5 }) +
  p.at(100, 104, p.at(-100, -104, face(p, 44, 28, 106, 154)), { turn: -5 }) +
  p.bar("M40 112Q96 126 158 100", rope, 9) + p.bar("M92 28Q102 100 104 184", rope, 9) +
  p.bar("M100 112C74 84 62 98 72 108S92 116 100 112C122 82 138 90 130 102S110 116 100 112", rope, 7);

const chart = (p: Pen): string => {
  const roll = (x: number, y: number) => p.solid(slab(x, y, 26, 128, 12), sheet, { lit: 4, shade: 9 }) + p.line(`M${x + 13} ${y + 8}V${y + 120}`, sheet.dark, 3, 0.5);
  return p.at(100, 112, p.at(-100, -112,
    p.solid("M34 58H166V166H34Z", sheet, { lit: 2, shade: 5 }) + p.fill("M34 58H52V166H34ZM148 58H166V166H148Z", sheet.dark, 0.45) +
    p.fill("M62 128C78 112 92 122 88 140S66 156 58 148ZM118 70C136 66 142 78 134 90S112 92 112 82Z", sea.base, 0.7) +
    `<g stroke-dasharray="3 12">${p.line("M64 88C84 74 98 96 106 112S124 136 138 128", coral.base, 7)}</g>` + p.line("M130 120L146 136M146 120L130 136", coral.base, 7) +
    roll(16, 48) + roll(158, 48)), { turn: -9 });
};

const draw = (p: Pen): string => {
  const flat = (y: number) => p.solid(`M100 ${y - 34}L182 ${y}L100 ${y + 34}L18 ${y}Z`, night, { lit: 4, shade: 3 }) + p.line(`M100 ${y - 22}L154 ${y}L100 ${y + 22}L46 ${y}Z`, brass.base, 4, 0.8);
  return [150, 133, 116, 99].map(flat).join("") + p.fill(oval(100, 99, 14, 7), brass.light);
};

const discard = (p: Pen): string => p.at(66, 118, p.at(-52, -70, back(p, 0, 0, 92, 130, slate)), { turn: -24 }) + p.at(134, 116, p.at(-46, -66, back(p, 0, 0, 92, 130)), { turn: 21 }) + p.at(98, 112, p.at(-48, -68, face(p, 0, 0, 94, 136)), { turn: -3 });

const burnt = (p: Pen): string => {
  const left = "M52 186V96L66 82L74 98L88 66L100 90L114 72L124 104L138 90L150 112V186Z";
  return p.glow(100, 112, 84, fires.warm.edge, 0.55) + p.solid(left, { light: "#5b5870", base: "#34324a", dark: "#191a2e" }, { lit: 3, shade: 6 }) + p.line("M52 96L66 82L74 98L88 66L100 90L114 72L124 104L138 90L150 112", fires.warm.edge, 10) + p.line("M52 96L66 82L74 98L88 66L100 90L114 72L124 104L138 90L150 112", fires.warm.heart, 4) + p.line("M70 140H130M80 158H120", stuff.oil.skin, 5, 0.6) + p.flame(118, 84, 52, "warm");
};

const book = (p: Pen): string =>
  p.at(100, 108, p.at(-100, -108,
    p.solid("M48 40H152Q160 40 160 48V176H56Q40 176 40 162V52Q40 40 48 40Z", sea, { lit: 4, shade: 12 }) + p.solid("M54 158H160V178H56Q42 178 42 168T54 158Z", sheet, { lit: 1, shade: 3 }) + p.line("M60 168H158", sheet.dark, 3, 0.7) +
    p.line("M58 42V156", sea.dark, 6, 0.8) + p.solid("M160 40V66L134 40Z", brass, { lit: 2, shade: 4 }) + p.solid("M160 158V132L134 158Z", brass, { lit: 2, shade: 4 }) +
    p.line("M88 84C88 60 128 60 126 86C124 102 107 102 107 120", brass.dark, 17) + p.line("M88 84C88 60 128 60 126 86C124 102 107 102 107 120", brass.light, 11) + p.fill(oval(107, 141, 9), brass.dark) + p.fill(oval(107, 140, 6.5), brass.light)), { turn: -7 });

/** A lamp's burner, and the milled wheel at its side that turns the wick up and down. */
const burner = (p: Pen): string =>
  p.glow(84, 62, 74, fires.warm.light, 0.75) + p.flame(84, 88, 58, "warm") +
  p.glass("M58 98C46 74 50 44 62 14H106C118 44 122 74 110 98Z", { tint: fires.warm.body, fill: 0.08, shine: "M62 34C58 56 58 72 64 88C54 74 54 50 62 34Z" }) +
  p.solid("M46 98H122L114 124H54Z", brass, { shade: 6 }) + p.line("M62 104V118M76 104V118M92 104V118M106 104V118", brass.dark, 4, 0.7) +
  p.bar("M112 112H152", iron, 9) + p.solid(oval(162, 112, 13, 27), brass, { lit: 3, shade: 5 }) + p.line("M154 96H170M152 106H172M152 118H172M154 128H170", brass.dark, 4, 0.8) +
  p.solid("M40 126H128C150 134 156 158 146 186H22C12 158 18 134 40 126Z", wood, { lit: 4, shade: 10 }) + p.solid(slab(18, 174, 132, 12, 4), brass, { lit: 2, shade: 3 });

/** The quay's fog horn, for all sound: on, it is heard; off, it is struck through. */
const horn = (on: boolean) => (p: Pen): string =>
  p.bar("M84 120V172", iron, 13) + p.solid("M50 170H122L132 186H40Z", wood, { lit: 3, shade: 6 }) +
  p.solid("M44 74C80 72 106 58 124 26V160C106 128 80 114 44 112Z", brass, { lit: 4, shade: 12 }) + p.line("M68 76V110M92 66V120", brass.dark, 5, 0.6) + p.solid(slab(24, 68, 24, 50, 7), brass, { lit: 3, shade: 6 }) +
  p.solid(oval(124, 93, 15, 70), brass, { lit: 3, shade: 5 }) + p.fill(oval(127, 93, 9, 57), hole) +
  (on
    ? p.line("M152 68C163 84 163 102 152 118", sheet.light, 10) + p.line("M172 46C194 76 194 110 172 140", sheet.light, 10, 0.8)
    : p.line("M26 24L176 172", hole, 24, 0.85) + p.line("M26 24L176 172", coral.base, 13));

export const aboard: Readonly<Record<string, (p: Pen) => string>> = { purse, deck, chart, draw, discard, burnt, book, burner, horn: horn(true), "horn-off": horn(false) };

/** Where the flames stand in Pip's lantern: x, y of the foot, and how tall. */
const FLAMES: readonly (readonly (readonly [x: number, y: number, tall: number])[])[] = [
  [],
  [[100, 156, 78]],
  [[80, 156, 62], [120, 156, 66]],
  [[74, 148, 52], [126, 148, 54], [100, 160, 64]],
  [[78, 130, 46], [122, 130, 46], [76, 162, 50], [122, 162, 52]],
  [[72, 130, 42], [100, 124, 44], [128, 130, 42], [82, 162, 48], [118, 162, 50]],
  [[72, 128, 40], [100, 122, 42], [128, 128, 40], [70, 162, 44], [100, 164, 48], [130, 162, 44]],
];
const spotsOf = (n: number): (typeof FLAMES)[number] =>
  FLAMES[n] ?? [[78, 108, 34], [122, 108, 34], [68, 134, 36], [100, 130, 38], [132, 134, 36], [70, 163, 40], [100, 165, 42], [130, 163, 40], ...(n > 8 ? [[100, 100, 34] as const] : [])].slice(0, n) as (typeof FLAMES)[number];

/** Pip's lantern on the string: a storm lantern, a flame in it for each of `n` lights, and dark for none. */
export const pipsLantern = (n: number): string => drawn((p) => {
  const pane = "M58 72H142C156 92 158 142 144 168H56C42 142 44 92 58 72Z", spots = spotsOf(Math.min(9, n));
  return (
    p.bar("M66 62C52 18 80 6 100 6S148 18 134 62", brass, 7) + p.fill(pane, hole, n === 0 ? 0.82 : 0.4) +
    (n === 0
      ? p.fill(slab(94, 146, 12, 20, 3), rope.dark) + p.line("M100 146C96 138 104 132 100 124", stuff.slate.base, 4, 0.55)
      : p.inside(pane, p.glow(100, 128, 92, fires.warm.light, Math.min(1, 0.5 + 0.1 * n)) + p.glow(100, 134, 58, fires.warm.heart, Math.min(0.95, 0.4 + 0.08 * n))) + spots.map(([x, y, tall]) => p.flame(x, y, tall, "warm")).join("")) +
    p.glass(pane, { tint: n === 0 ? stuff.glass : fires.warm.body, fill: 0.06, shine: "M62 86C54 108 54 136 62 156C48 138 48 106 62 86Z" }) +
    p.solid("M60 60C64 40 84 32 100 32S136 40 140 60L150 74H50Z", brass, { lit: 3, shade: 8 }) + p.line("M76 48H124", brass.dark, 4, 0.7) +
    p.bar("M56 74C40 100 40 142 54 166M144 74C160 100 160 142 146 166", brass, 5) +
    p.solid(slab(46, 164, 108, 14, 5) + slab(58, 176, 84, 12, 4), brass, { lit: 2, shade: 5 })
  );
});

