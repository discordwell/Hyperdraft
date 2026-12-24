// The relics that burn, or that a keeper of lamps has about the house.

import { lights } from "../card-art/skin.ts";
import { fires, stuff } from "../skin-sprites.ts";
import type { Pen } from "./kit.ts";
import { oval, slab } from "./kit.ts";

const { brass, iron, wood, rope, paper, coral, pearl, slate, sea, night, wax, plum, leaf, hole, rim } = stuff;

const fee = (p: Pen): string => {
  const purse = "M66 82C38 104 22 132 28 158C34 182 62 187 92 187S150 182 156 158C162 132 146 104 118 82Z", coin = (x: number, y: number, r: number) => p.solid(oval(x, y, r), brass, { lit: 3, shade: 6 }) + p.line(oval(x, y, r * 0.72), brass.dark, 3, 0.6) + p.at(x + 1, y + r * 0.5, p.fill("M0 0C-27-2-32-29-19-47C-13-56-10-62-11-73C-4-69 1-64 3-57C8-66 8-83 0-100C21-87 34-61 30-36C28-13 17 0 0 0Z", brass.dark, 0.8), { size: r * 0.0108 });
  return p.solid("M66 84L42 42L68 54L80 32L94 50L110 32L120 54L146 44L118 84Z", plum, { lit: 4 }) + p.solid(purse, plum, { lit: 4, shade: 16 }) + p.line("M74 96C66 116 62 128 62 144M92 98V136M110 96C118 112 124 126 124 140", plum.dark, 5, 0.6) +
    p.bar("M62 84Q92 96 122 84", rope, 9) + p.bar("M120 86C140 88 142 104 134 114", rope, 6) + p.solid(oval(134, 118, 6), rope, { lit: 1.5, shade: 3 }) + coin(172, 170, 16) + coin(144, 154, 32);
};

const owl = (p: Pen): string => {
  const vane = "M4-98C34-84 46-42 38 6C34 38 20 58 4 70C-12 62-32 40-36 6C-40-38-26-84 4-98Z";
  return p.at(96, 98, p.bar("M2 40C2 70 0 84-6 98", paper, 7) + p.solid(vane, rope, { lit: 4, shade: 10 }) +
    p.inside(vane, [-72, -46, -20, 6, 32].map((y) => p.line(`M-44 ${y - 2}Q-20 ${y + 6} 3 ${y + 16}Q26 ${y + 4} 50 ${y - 6}`, wood.base, 10, 0.95)).join("") + p.fill("M-50-20C-26-8-20 30-16 80H-60Z", rim, 0.28)) + p.line("M4-90C6-40 4 20 2 74", paper.light, 5), { turn: 32 });
};

const stone = (p: Pen): string => {
  const pebble = "M20 134C16 98 56 72 102 72C150 72 184 98 182 136C180 170 142 187 98 187C52 187 24 168 20 134Z", vein = "M104 134C104 124 92 122 88 132C82 148 104 158 120 148C140 136 130 106 102 104C70 102 52 126 58 150";
  return p.glow(100, 116, 84, fires.coal.light, 0.7) + p.solid(pebble, slate, { lit: 4, shade: 18 }) + p.inside(pebble, p.glow(100, 132, 62, fires.coal.body, 0.6) + p.line(vein, fires.coal.edge, 15) + p.line(vein, fires.coal.body, 9.500) + p.line(vein, fires.coal.heart, 4)) + p.line("M72 58C62 46 82 38 72 24M104 54C92 40 116 32 104 16M136 58C126 46 146 38 136 24", fires.warm.light, 6, 0.55);
};

const ashpan = (p: Pen): string => {
  const heap = "M30 126C34 108 50 110 58 92C68 72 84 74 92 84C102 70 122 80 126 98C140 98 150 112 152 126Z", at = (x: number, y: number) => p.fill(oval(x, y, 5.500), fires.coal.edge) + p.fill(oval(x, y, 3), fires.coal.heart);
  return p.bar("M150 138C176 132 160 92 186 70", iron, 13) + p.bar("M174 92C175 84 179 77 186 70", wood, 17) + p.solid(heap, pearl, { lit: 3, shade: 14 }) + p.inside(heap, p.line("M44 118C58 108 62 114 74 102M92 108C102 96 110 104 122 94", pearl.dark, 5, 0.6) + at(76, 112) + at(116, 112) + at(94, 94)) +
    p.line("M78 60C70 48 88 42 80 28M106 60C98 50 114 42 108 32", rim, 5, 0.35) + p.solid("M14 122H168L150 172Q146 184 132 184H50Q36 184 32 172Z", iron, { shade: 14 }) + p.solid(slab(8, 116, 166, 14, 6), iron) + p.fill(oval(56, 154, 5) + oval(91, 158, 5) + oval(126, 154, 5), hole);
};

/** A peg on the washing line, and the one card it keeps. */
const peg = (p: Pen): string => {
  const leg = (side: 1 | -1) => p.solid(side === 1 ? "M64 10Q62 4 68 3L82 1Q87 1 88 5L107 66L106 122Q106 128 100 128H92Q86 128 85 122L83 76Z" : "M136 10Q138 4 132 3L118 1Q113 1 112 5L93 66L94 122Q94 128 100 128H108Q114 128 115 122L117 76Z", side === 1 ? { light: rope.light, base: rope.base, dark: wood.base } : { light: rope.base, base: wood.light, dark: wood.dark }, { lit: 3, shade: 6 });
  return (
    p.bar("M2 84Q100 112 198 80", rope, 9) + p.at(100, 146, p.solid(slab(-64, -44, 128, 88, 9), paper, { lit: 4, shade: 8 }) + p.fill(slab(-52, -30, 104, 44, 5), night.base) + p.glow(28, -12, 26, fires.warm.light, 1) + p.fill(oval(28, -12, 9), fires.warm.heart) + p.line("M-42 28H42", paper.dark, 7), { turn: -5 }) +
    leg(-1) + leg(1) + p.line(oval(100, 66, 12), iron.dark, 9) + p.line(oval(99, 65, 12), iron.base, 6) + p.line("M91 58A12 12 0 0 1 102 54", rim, 3)
  );
};

/** The lamp over a front door: a tin shade on its bent arm. */
const porch = (p: Pen): string =>
  p.glow(118, 130, 72, fires.warm.light, 0.85) + p.solid(slab(10, 34, 34, 104, 6), wood, { shade: 9 }) + p.solid(slab(38, 58, 16, 56, 6), iron) + p.bar("M50 86C66 86 64 22 92 16C112 12 118 24 118 44", iron, 11) +
  p.fill("M84 104H152C152 148 138 166 118 166S84 148 84 104Z", fires.warm.body, 0.9) + p.inside("M84 104H152C152 148 138 166 118 166S84 148 84 104Z", p.glow(118, 118, 42, fires.warm.heart, 1)) + p.glass("M84 104H152C152 148 138 166 118 166S84 148 84 104Z", { tint: fires.warm.heart, fill: 0.1 }) + p.line("M103 108C103 140 108 156 118 166C128 156 133 140 133 108M86 128H150", iron.dark, 4.500, 0.8) +
  p.solid(slab(102, 40, 32, 18, 6), iron) + p.solid("M104 54H132C138 76 160 90 188 98Q192 110 180 110H56Q44 110 48 98C76 90 98 76 104 54Z", sea, { lit: 4, shade: 12 }) + p.line("M54 104H182", sea.dark, 4, 0.8);

const honey = (p: Pen): string => {
  const pot = "M46 74C22 100 22 150 52 176Q60 186 74 186H126Q140 186 148 176C178 150 178 100 154 74Z", gold = { light: fires.warm.body, base: stuff.oil.lit, dark: brass.dark };
  return p.at(134, 60, p.bar("M0 6V-62", wood, 10) + p.solid(oval(0, -62, 9), wood, { lit: 2, shade: 4 }), { turn: 28 }) + p.solid(pot, wood, { shade: 18 }) + p.inside(pot, p.fill("M10 116H190V130H10Z", paper.base, 0.9) + p.line("M10 123l12-5l12 5l12-5l12 5l12-5l12 5l12-5l12 5l12-5l12 5l12-5l12 5l12-5l12 5l12-5", coral.base, 3.500)) + p.solid(slab(34, 58, 132, 22, 9), wood) +
    p.solid("M42 58C44 44 72 48 100 46S156 44 158 58C160 70 154 74 150 86C148 96 138 96 137 86C136 78 128 76 122 80C116 86 120 108 114 120C110 130 98 128 97 116C96 104 98 86 90 80C84 76 76 80 75 90C74 104 62 104 61 92C60 80 40 74 42 58Z", gold, { lit: 4, shade: 7 }) + p.line("M58 58C74 54 100 56 120 54", rim, 5, 0.65);
};

/** Scissors with a box on the blade, to catch what they cut. */
const trimmer = (p: Pen): string => {
  const half = (side: 1 | -1) => p.at(100, 104, p.solid("M-9 4C-10-30-6-64 2-98C10-66 12-30 10 4Z", iron, { lit: 3, shade: 6 }) + p.bar("M0 0C2 22 4 30 6 40", brass, 12) + p.bar(oval(10, 62, 20, 24), brass, 10) + (side === 1 ? p.solid(slab(-7, -72, 36, 46, 5), brass) + p.line("M-1-60H23M-1-47H23", brass.dark, 3) : ""), { turn: 24 * side });
  return p.at(4, 0, half(-1) + half(1) + p.solid(oval(100, 104, 11), brass, { lit: 2, shade: 4 }) + p.fill(oval(100, 104, 4), brass.dark), { turn: 0 });
};

/** Glass ground in rings, as a lighthouse has it. */
const lens = (p: Pen): string => {
  const ring = (r: number) => oval(100, 84, r), tint = fires.cold;
  return p.glow(100, 84, 98, tint.light, 0.5) + p.bar("M40 128C52 150 72 160 100 160S148 150 160 128", brass, 10) + p.solid("M90 156H110V172H90Z", brass) + p.solid(slab(54, 170, 92, 16, 6), brass) +
    p.solid(ring(78), brass, { lit: 4, shade: 10 }) + p.fill(ring(66), hole) + [[66, 0.35], [52, 0.35], [38, 0.45], [24, 0.6]].map(([r, o]) => p.fill(ring(r!), tint.edge, o!) + p.line(ring(r! - 2), tint.body, 4, 0.9)).join("") + p.glow(100, 84, 40, tint.heart, 1) + p.fill("M44 66Q52 40 78 28L86 40Q64 50 57 74ZM126 128Q144 118 152 98L161 102Q152 126 132 138Z", rim, 0.55) + p.fill("M100 46L106 77L138 84L106 91L100 122L94 91L62 84L94 77Z", tint.heart) + p.solid(oval(22, 84, 8), brass, { lit: 2, shade: 3 }) + p.solid(oval(178, 84, 8), brass, { lit: 2, shade: 3 });
};

const warmnest = (p: Pen): string => {
  const bowl = "M12 116C40 134 160 134 188 116C188 156 150 186 100 186S12 156 12 116Z", cocoon = "M100 26C122 30 132 60 130 92C128 118 114 134 100 134S72 118 70 92C68 60 78 30 100 26Z";
  const twigs = Array.from({ length: 13 }, (_, i) => { const x = 14 + ((i * 53) % 130), y = 136 + (i % 4) * 13; return `M${x} ${y}q20 ${6 + (i % 3) * 3} 44 ${((i * 7) % 11) - 5}`; }).join("");
  return p.glow(100, 84, 84, fires.warm.light, 0.9) + p.solid("M16 114C40 96 160 96 184 114C176 130 24 130 16 114Z", { light: wood.dark, base: wood.dark, dark: hole }, { lit: 0 }) + p.solid(cocoon, { light: fires.warm.heart, base: fires.warm.body, dark: brass.base }, { lit: 4, shade: 9 }) +
    p.inside(cocoon, p.line("M64 60C84 74 112 70 136 50M62 84C84 98 114 94 138 74M66 108C86 122 116 118 138 98M76 42C92 52 112 48 126 34", wax.light, 6) + p.line("M64 65C84 79 112 75 136 55M62 89C84 103 114 99 138 79M66 113C86 127 116 123 138 103", brass.base, 3, 0.7)) +
    p.solid(bowl, wood, { shade: 14 }) + p.inside(bowl, p.line(twigs, wood.dark, 7) + p.line(twigs, wood.light, 3.200)) + p.bar("M20 122L2 106M176 124L198 108M40 128L24 142", wood, 6);
};

/** A lump of salt with a light in it. */
const lamp = (p: Pen): string => {
  const rock = "M58 160L34 118L48 74L78 30L112 14L140 48L166 92L160 134L140 160Z", glowing = { light: fires.warm.heart, base: coral.light, dark: coral.base };
  return p.glow(100, 96, 98, fires.coal.light, 0.85) + p.solid(rock, glowing, { lit: 4, shade: 14 }) + p.inside(rock, p.glow(98, 122, 66, fires.warm.heart, 1) + p.fill("M78 30L92 74L48 74Z", rim, 0.35) + p.fill("M112 14L140 48L92 74L78 30Z", coral.light, 0.5) + p.fill("M140 48L166 92L128 104L92 74Z", coral.base, 0.55) + p.fill("M166 92L160 134L140 160L128 104Z", coral.dark, 0.5) + p.fill("M34 118L48 74L92 74L74 122Z", coral.light, 0.45) + p.line("M92 74L128 104L74 122ZM128 104L112 160M74 122L70 160M78 30L92 74L140 48", rim, 3, 0.55)) + p.solid("M36 156H164L172 176Q172 186 160 186H40Q28 186 28 176Z", wood);
};

const doublewick = (p: Pen): string =>
  p.glow(100, 64, 92, fires.warm.light, 0.75) + p.solid("M40 98Q42 84 56 88Q68 94 80 88Q100 80 120 88Q132 94 146 88Q160 84 160 98V168H40Z", wax, { lit: 4, shade: 16 }) + p.solid("M118 88Q132 94 146 88Q160 84 160 98Q162 134 150 134Q142 134 143 118Q142 106 132 106Q122 106 118 88Z", wax, { lit: 2, shade: 3 }) + p.solid("M42 98Q42 88 56 89Q66 94 66 108Q66 122 58 122Q50 122 50 110Z", wax, { lit: 2, shade: 3 }) +
  p.line("M74 92C74 84 70 82 72 76M128 92C128 84 132 82 130 76", hole, 6) + p.flame(72, 84, 70, "warm") + p.flame(130, 84, 58, "warm") + p.solid("M18 158Q100 180 182 158Q180 186 142 187H58Q20 186 18 158Z", brass) + p.bar("M178 162C200 156 198 184 170 180", brass, 7);

/** A student's lamp, its green shade, and the book under it. */
const reading = (p: Pen): string =>
  p.glow(100, 116, 86, fires.warm.light, 0.85) + p.fill("M56 88H144L170 160H30Z", fires.warm.body, 0.28) + p.solid(slab(92, 80, 16, 76, 4), brass) + p.solid(oval(100, 122, 13), brass, { lit: 2, shade: 5 }) + p.fill("M84 84H116V94Q100 112 84 94Z", fires.warm.heart) +
  p.solid("M76 28H124C132 48 158 58 172 84Q174 94 164 94H36Q26 94 28 84C42 58 68 48 76 28Z", leaf, { lit: 4, shade: 14 }) + p.line("M34 88H166", leaf.dark, 5, 0.8) + p.line("M66 54Q52 64 46 76", rim, 6, 0.55) + p.solid(slab(84, 16, 32, 14, 5), brass) +
  p.solid("M70 154H130L138 166H62Z", brass) + p.solid(slab(18, 164, 150, 22, 5), coral, { shade: 8 }) + p.fill(slab(52, 169, 122, 12, 2), paper.base) + p.line("M58 175H172", paper.dark, 2.500);

/** The jar the fireflies were caught in, with holes in its lid. */
const fireflyjar = (p: Pen): string => {
  const lime = lights.start.own, jar = "M62 48H138V60C158 68 164 80 164 98V166Q164 186 144 186H56Q36 186 36 166V98C36 80 42 68 62 60Z";
  const fly = (x: number, y: number, s: number, turn: number) => p.glow(x, y, 34 * s, lime, 1) + p.at(x, y, p.fill("M2-4C-4-16 2-26 10-26C16-16 12-8 6-3ZM6-3C8-16 18-22 26-18C26-8 16-2 8 0Z", rim, 0.8) + p.fill(oval(-6, 2, 13, 9), lime) + p.fill(oval(-7, 0, 7, 4.500), fires.warm.heart) + p.fill(oval(9, 1, 8, 6.500), hole), { turn, size: s });
  return p.glow(100, 122, 98, lime, 0.4) + p.fill(jar, hole, 0.6) + p.inside(jar, p.glow(100, 128, 76, lime, 0.4) + fly(74, 98, 0.95, -20) + fly(130, 116, 1.05, 200) + fly(82, 152, 1.1, 14)) + p.glass(jar, { tint: lime, fill: 0.05, shine: "M50 100Q50 82 64 76Q58 96 58 118V160H50Z" }) +
    p.solid(slab(54, 22, 92, 30, 7), brass) + p.line("M60 42H140", brass.dark, 4, 0.8) + p.fill(oval(80, 31, 3.500) + oval(100, 31, 3.500) + oval(120, 31, 3.500), hole);
};

const candle = (p: Pen): string => {
  const black = { light: plum.base, base: plum.dark, dark: hole };
  return p.glow(100, 52, 80, fires.coal.light, 0.8) + p.solid("M74 94Q76 82 86 86Q98 92 108 84Q124 80 126 94V166H74Z", black, { lit: 4, shade: 12 }) + p.solid("M104 86Q124 80 126 94Q128 138 118 138Q109 138 111 118Q110 104 104 86Z", black, { lit: 2.500, shade: 4 }) + p.solid("M74 96Q76 84 86 87Q92 96 90 108Q88 118 82 116Q76 112 74 96Z", black, { lit: 2.500, shade: 3 }) +
    p.line("M100 88C100 80 97 78 99 70", iron.light, 6) + p.flame(99, 80, 76, "coal") + p.solid("M28 156Q100 176 172 156Q170 186 134 187H66Q30 186 28 156Z", iron) + p.bar("M168 160C194 154 192 184 162 178", iron, 7) + p.line("M44 172Q100 184 150 174", iron.dark, 4, 0.7);
};

export const lamps: Readonly<Record<string, (p: Pen) => string>> = { fee, owl, stone, ashpan, hook: peg, porch, honey, trimmer, lens, warmnest, lamp, doublewick, reading, fireflyjar, candle };
