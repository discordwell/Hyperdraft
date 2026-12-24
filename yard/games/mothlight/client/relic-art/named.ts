// The relics that bear their name for what they do. They were a gaff, a sounding line, a Plimsoll line and the like, which only a
// sailor knows (2026-12-24): each is now a thing out of any house, and its picture points at the rule.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen, Tone } from "./kit.ts";
import { oval, slab } from "./kit.ts";

const { brass, iron, wood, rope, paper, coral, ruby, pearl, slate, sea, night, wax, plum, leaf, hole, rim } = stuff;

const glowing = (fire: keyof typeof fires): Tone => ({ light: fires[fire].heart, base: fires[fire].body, dark: fires[fire].edge });
const star = (x: number, y: number, r: number, points = 5, inner = 0.46): string =>
  `M${Array.from({ length: points * 2 }, (_, i) => { const a = (i * Math.PI) / points - Math.PI / 2, k = i % 2 ? r * inner : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join("L")}Z`;

/** Fat and pleased, with a mouth that is all teeth. */
const leech = (p: Pen): string => {
  const body = "M22 82C22 36 50 12 86 12C124 12 148 40 146 80C145 98 138 108 142 122C146 136 160 136 168 124C176 112 194 116 193 136C191 170 156 187 112 187H64C32 187 16 170 22 144C27 122 22 106 22 82Z", mouth = oval(84, 98, 42, 32);
  const teeth = Array.from({ length: 12 }, (_, i) => { const at = (deg: number, k: number) => `${(84 + 44 * k * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(98 + 34 * k * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`, a = i * 30; return `M${at(a - 12, 1.04)}L${at(a, 0.6)}L${at(a + 12, 1.04)}Z`; }).join("");
  const eye = (x: number) => p.solid(oval(x, 44, 15, 17), pearl, { lit: 2, shade: 4 }) + p.fill(oval(x + 2, 48, 7, 8), hole) + p.fill(oval(x, 45, 2.6), rim);
  return (
    p.solid(body, plum, { lit: 4, shade: 18 }) + p.inside(body, p.line("M14 150Q60 172 118 156T196 140M24 176Q70 190 130 176", plum.dark, 6, 0.55)) +
    p.fill(oval(84, 98, 48, 38), plum.dark) + p.fill(mouth, ruby.dark) + p.inside(mouth, p.fill(oval(84, 116, 26, 18), ruby.base) + p.fill(teeth, paper.light)) + eye(62) + eye(108) +
    p.solid("M84 134C96 150 102 158 102 168A18 18 0 0 1 66 168C66 158 72 150 84 134Z", ruby, { lit: 3, shade: 6 })
  );
};

/** A peg on the washing line, and the one card it keeps. */
const peg = (p: Pen): string => {
  const leg = (side: 1 | -1) => p.solid(side === 1 ? "M64 10Q62 4 68 3L82 1Q87 1 88 5L107 66L106 122Q106 128 100 128H92Q86 128 85 122L83 76Z" : "M136 10Q138 4 132 3L118 1Q113 1 112 5L93 66L94 122Q94 128 100 128H108Q114 128 115 122L117 76Z", side === 1 ? { light: rope.light, base: rope.base, dark: wood.base } : { light: rope.base, base: wood.light, dark: wood.dark }, { lit: 3, shade: 6 });
  return (
    p.bar("M2 84Q100 112 198 80", rope, 9) + p.at(100, 146, p.solid(slab(-64, -44, 128, 88, 9), paper, { lit: 4, shade: 8 }) + p.fill(slab(-52, -30, 104, 44, 5), night.base) + p.glow(28, -12, 26, fires.warm.light, 1) + p.fill(oval(28, -12, 9), fires.warm.heart) + p.line("M-42 28H42", paper.dark, 7), { turn: -5 }) +
    leg(-1) + leg(1) + p.line(oval(100, 66, 12), iron.dark, 9) + p.line(oval(99, 65, 12), iron.base, 6) + p.line("M91 58A12 12 0 0 1 102 54", rim, 3)
  );
};

/** A whistle, and a firefly coming to it. */
const whistle = (p: Pen): string => {
  const body = "M66 84H184Q194 84 194 94V112Q194 120 184 120H124C126 160 102 187 66 187A52 52 0 0 1 66 84Z";
  return (
    p.solid(body, sea, { lit: 4, shade: 14 }) + p.fill("M96 84H128L118 104H98Z", hole, 0.92) + p.solid(oval(66, 136, 27), { light: sea.base, base: sea.dark, dark: hole }, { lit: 0, shade: 6 }) + p.solid(oval(72, 144, 13), rope, { lit: 2, shade: 4 }) + p.line("M152 94H182", rim, 4, 0.5) +
    p.line(oval(15, 118, 9, 13), brass.dark, 8) + p.line(oval(14, 117, 9, 13), brass.base, 5) +
    p.glow(112, 44, 44, fires.warm.light, 1) + p.at(122, 38, p.solid("M-4-6C6-34 36-40 48-28C46-10 20-2-4-2Z", pearl, { lit: 2, shade: 5 }) + p.solid("M-6-6C-16-32-4-46 10-42C18-28 10-12-2-4Z", pearl, { lit: 2, shade: 5 }) + p.solid("M-34 8C-32-8-14-14 4-10L12 8C2 20-26 24-34 8Z", glowing("warm"), { lit: 2, shade: 4 }) + p.solid("M2-11C16-14 30-4 30 6C28 14 14 16 6 14C10 6 8-4 2-11Z", night, { lit: 2, shade: 4 }) + p.line("M26 0Q36-6 40 2M28 8Q38 8 40 14", night.light, 4), { turn: 146 }) +
    p.line("M150 66L162 56M176 74L192 68", rim, 6, 0.6)
  );
};

const anvil = (p: Pen): string => {
  const body = "M4 80H192V108C160 108 142 116 140 130C139 146 152 152 170 156V187H34V156C56 152 68 146 66 130C62 110 24 112 4 80Z";
  return (
    p.glow(116, 68, 68, fires.warm.light, 0.95) + p.line("M116 66L74 34M116 62L104 12M118 62L148 20M122 66L178 44", fires.warm.edge, 9) + p.line("M112 63L78 37M115 58L106 18M120 58L146 24M126 65L172 47", fires.warm.heart, 4) + p.fill(star(56, 24, 11, 4, 0.3) + star(128, 6, 8, 4, 0.3) + star(174, 20, 11, 4, 0.3), fires.warm.body) +
    p.solid(body, slate, { lit: 5, shade: 16 }) + p.line("M44 94H184", slate.dark, 5, 0.55) + p.fill(slab(158, 80, 14, 9, 1), hole, 0.8) + p.fill("M84 80C90 66 142 66 150 80Z", fires.warm.body) + p.fill("M98 80C104 71 130 71 136 80Z", fires.warm.heart)
  );
};

/** Up on one side a candle, down on the other a shield. */
const seesaw = (p: Pen): string => {
  const shield = "M0-62C14-52 26-50 34-51C36-22 26-6 0 6C-26-6-36-22-34-51C-26-50-14-52 0-62Z";
  return (
    p.solid("M56 187C56 146 76 118 100 118S144 146 144 187Z", coral, { lit: 4, shade: 11 }) + p.at(100, 110, p.solid(slab(-100, -9, 200, 18, 6), wood, { lit: 3, shade: 6 }) + p.line("M-78 0H-20M20 0H78", wood.dark, 3, 0.7), { turn: -20 }) +
    p.at(54, 121, p.solid(shield, sea, { lit: 4, shade: 9 }) + p.line("M0-50V-6M-23-32H23", rim, 6, 0.75), { turn: -9, size: 1.1 }) +
    p.glow(162, 38, 38, fires.warm.light, 0.9) + p.solid("M147 48Q162 42 177 48V76L147 87Z", wax, { lit: 3, shade: 6 }) + p.line("M162 48V40", hole, 4) + p.flame(162, 45, 44, "warm")
  );
};

const list = (p: Pen): string =>
  p.at(100, 106, p.solid("M-68-82H68V60L44 82H-68Z", paper, { lit: 4, shade: 8 }) + p.solid("M68 60H44V82Z", { light: paper.dark, base: paper.dark, dark: paper.dark }, { lit: 2, shade: 0 }) +
    [-42, -4].map((y) => p.line(`M-4 ${y}H46`, paper.dark, 10) + p.line(`M-52 ${y - 2}L-40 ${y + 11}L-18 ${y - 18}`, sea.dark, 13) + p.line(`M-53 ${y - 4}L-41 ${y + 9}L-19 ${y - 20}`, sea.base, 9)).join("") + p.line("M-4 38H34", night.base, 10) + p.line(slab(-50, 25, 27, 27, 4), night.base, 7), { turn: -5 }) +
  p.line("M96 34L92 50", iron.dark, 6) + p.solid(oval(98, 22, 19), coral, { lit: 3, shade: 6 }) + p.fill(oval(91, 15, 5), rim, 0.8);

/** Still glowing over the board that has its mark for good. */
const brandingIron = (p: Pen): string => {
  const board = slab(6, 126, 188, 60, 5);
  return (
    p.solid(board, wood, { lit: 4, shade: 9 }) + p.inside(board, p.line("M0 142H60M110 140H200M0 172H40M96 174H200", wood.dark, 4, 0.6) + p.at(142, 157, p.fill(star(0, 0, 27), hole, 0.9) + p.line(star(0, 0, 25), fires.coal.edge, 4), { turn: 8 })) +
    p.bar("M80 74L140 34", iron, 18) + p.bar("M140 34L180 10", wood, 27) + p.bar("M130 28L142 47", brass, 10) +
    p.glow(68, 80, 68, fires.coal.light, 1) + p.at(68, 80, p.solid(star(5, 6, 60), iron, { lit: 0, shade: 5 }) + p.solid(star(0, 0, 60), glowing("coal"), { lit: 2, shade: 8 }) + p.fill(star(0, 1, 30), fires.coal.heart, 0.9), { turn: -8 }) + p.line("M130 116C120 104 140 98 130 84M156 116C146 104 166 98 156 84", rim, 6, 0.4)
  );
};

/** Leaning into it, its hand gone round ahead of the hour. */
const fastClock = (p: Pen): string => {
  const cup = (side: 1 | -1) => p.at(100 + side * 42, 42, p.solid("M-30 8A30 30 0 0 1 30 8Z", brass, { lit: 3, shade: 6 }) + p.solid(oval(0, -24, 6), brass, { lit: 2, shade: 2 }), { turn: side * 32 });
  return (
    p.line("M4 84H34M0 114H24M8 144H36", rim, 8, 0.6) +
    p.at(112, 104, p.at(-100, -104, p.bar("M64 158L50 184M136 158L150 184", iron, 13) + p.line("M100 46V22", iron.base, 7) + p.solid(slab(86, 12, 28, 13, 6), iron, { lit: 2, shade: 3 }) + cup(-1) + cup(1) +
      p.solid(oval(100, 110, 69), coral, { lit: 4, shade: 11 }) + p.solid(oval(100, 110, 53), paper, { lit: 0, shade: 4 }) + p.inside(oval(100, 110, 49), p.fill("M100 110V40A70 70 0 0 1 162 142Z", fires.warm.body, 0.85)) + p.line("M100 64v8M100 148v8M54 110h8M138 110h8", wood.dark, 6) +
      p.line("M100 110V72", night.light, 7, 0.55) + p.line("M100 110L133 128", night.dark, 9) + p.line("M100 110L82 88", night.dark, 9) + p.solid(oval(100, 110, 8), coral, { lit: 1.5, shade: 2 })), { turn: 9 })
  );
};

/** A spring scale and what hangs from it. */
const luggage = (p: Pen): string =>
  p.line(oval(100, 13, 9), iron.dark, 8) + p.line(oval(99, 12, 9), iron.base, 5) + p.solid(oval(100, 62, 43), brass, { lit: 4, shade: 8 }) + p.solid(oval(100, 62, 32), paper, { lit: 0, shade: 3 }) + p.line("M76 62h6M118 62h6M83 45l4 4M117 45l-4 4M100 38v6", wood.dark, 5) + p.line("M100 64L120 74", coral.base, 8) + p.fill(oval(100, 64, 7), coral.dark) +
  p.bar("M100 104V116C112 116 112 130 100 130", iron, 7) + p.line("M74 134V126Q74 118 82 118H118Q126 118 126 126V134", wood.dark, 10) + p.line("M73 133V125Q73 117 81 117H117Q125 117 125 125V133", wood.light, 5) +
  p.solid(slab(16, 130, 168, 58, 9), sea, { lit: 4, shade: 10 }) + p.solid(slab(44, 130, 17, 58, 2), wood, { lit: 2, shade: 4 }) + p.solid(slab(139, 130, 17, 58, 2), wood, { lit: 2, shade: 4 }) + p.fill(slab(47, 152, 11, 13, 2) + slab(142, 152, 11, 13, 2), brass.light) + p.solid(slab(88, 128, 24, 13, 3), brass, { lit: 2, shade: 3 });

const candlestick = (p: Pen): string => {
  const candle = (x: number) => p.glow(x, 34, 34, fires.warm.light, 0.9) + p.solid(slab(x - 15, 44, 30, 48, 5), wax, { lit: 3, shade: 7 }) + p.line(`M${x} 46V38`, hole, 4) + p.flame(x, 43, 42, "warm") + p.solid(`M${x - 30} 84H${x + 30}Q${x + 26} 108 ${x} 110Q${x - 26} 108 ${x - 30} 84Z`, brass, { lit: 3, shade: 6 });
  return (
    p.bar("M42 104C42 140 70 142 100 134M158 104C158 140 130 142 100 134", brass, 20) + candle(42) + candle(158) +
    p.solid(oval(100, 92, 15), brass, { lit: 3, shade: 6 }) + p.solid("M84 104H116L112 128Q124 134 116 146L126 170H74L84 146Q76 134 88 128Z", brass, { lit: 4, shade: 8 }) + p.solid("M66 158H134L150 176H50Z", brass, { lit: 3, shade: 6 }) + p.solid(slab(32, 170, 136, 18, 7), brass, { lit: 3, shade: 6 })
  );
};

/** One torch, and two that were lit at it. */
const torch = (p: Pen): string =>
  p.glow(100, 78, 78, fires.warm.light, 0.85) + [-1, 1].map((side) => p.glow(100 + side * 72, 88, 27, fires.warm.light, 0.9) + p.at(100 + side * 82, 94, p.flame(0, 0, 60, "warm"), { turn: side * -52 }) + p.fill(oval(100 + side * 56, 38, 5) + oval(100 + side * 70, 26, 3.5), fires.warm.body)).join("") +
  p.solid("M84 112H116L108 184Q100 190 92 184Z", wood, { lit: 3, shade: 7 }) + p.flame(100, 112, 108, "warm") +
  p.solid("M68 92Q100 106 132 92L122 128H78Z", iron, { lit: 4, shade: 8 }) + p.line("M75 108Q100 118 125 108", iron.dark, 4, 0.8) + p.solid(slab(82, 124, 36, 11, 4), brass, { lit: 2, shade: 4 });

/** Red ink, and the stain of it that nobody will get out. */
const ink = (p: Pen): string => {
  const bottle = "M74 58H126V72C146 78 158 90 158 108V156Q158 168 146 168H54Q42 168 42 156V108C42 90 54 78 74 72Z";
  return (
    p.solid("M10 164C14 150 34 154 46 150H150C166 146 180 154 190 164C200 176 186 184 172 180C162 178 160 188 148 188C136 188 136 182 124 184C108 188 96 184 84 184C72 184 66 190 54 187C42 184 40 180 28 182C14 184 6 176 10 164Z", ruby, { lit: 3, shade: 5 }) +
    p.fill(bottle, hole, 0.55) + p.inside(bottle, p.solid("M30 96Q64 86 100 96T170 94V180H30Z", ruby, { lit: 4, shade: 12 })) + p.glass(bottle, { fill: 0.06, shine: "M54 104Q56 92 68 88V148H54Z" }) + p.solid(slab(66, 46, 68, 16, 5), slate, { lit: 3, shade: 5 }) + p.solid("M78 14H122L118 48H82Z", rope, { lit: 3, shade: 7 }) +
    p.solid(slab(78, 106, 60, 44, 4), paper, { lit: 2, shade: 5 }) + p.solid("M108 112C118 124 121 129 121 135A13 11 0 0 1 95 135C95 129 98 124 108 112Z", ruby, { lit: 1.5, shade: 3 })
  );
};

/** All of it pocket, and one so full that the cards look out. */
const coat = (p: Pen): string => {
  const body = "M70 18L100 30L130 18L164 34L198 104L168 116L156 88L166 180Q100 192 34 180L44 88L32 116L2 104L36 34Z";
  const card = (x: number, y: number, turn: number, tone: Tone) => p.at(x, y, p.solid(slab(-15, -44, 30, 56, 4), tone, { lit: 2, shade: 4 }) + p.line(slab(-9, -38, 18, 24, 2), tone === paper ? night.base : brass.base, 3), { turn });
  const pocket = (x: number) => p.solid(`M${x - 34} 122Q${x} 112 ${x + 34} 122C${x + 40} 146 ${x + 38} 170 ${x + 26} 179Q${x} 187 ${x - 26} 179C${x - 38} 170 ${x - 40} 146 ${x - 34} 122Z`, plum, { lit: 4, shade: 9 });
  return (
    p.solid(body, plum, { lit: 4, shade: 12 }) + p.fill("M80 22L100 74L120 22L100 30Z", paper.base) + p.solid("M70 18L100 74L72 66L56 24Z", { light: plum.base, base: plum.dark, dark: plum.dark }, { lit: 3, shade: 4 }) + p.solid("M130 18L100 74L128 66L144 24Z", { light: plum.base, base: plum.dark, dark: plum.dark }, { lit: 3, shade: 4 }) + p.line("M100 76V184", plum.dark, 5) +
    card(126, 126, -18, sea) + card(160, 130, 22, paper) + card(143, 120, 2, paper) + pocket(58) + pocket(143) + p.solid("M22 116Q58 104 94 116L90 138Q58 130 26 138Z", plum, { lit: 3, shade: 5 }) + p.solid(oval(58, 130, 7), brass, { lit: 2, shade: 3 }) + p.line("M112 130Q143 122 174 130", plum.dark, 5) + p.solid(oval(100, 92, 7), brass, { lit: 2, shade: 3 })
  );
};

const burningShield = (p: Pen): string => {
  const tongues = [-122, -90, -58, -28, 0, 28, 58, 90, 122].map((deg, i) => { const a = (deg * Math.PI) / 180; return p.at(100 + Math.sin(a) * 56, 116 - Math.cos(a) * 56, p.flame(0, 8, i % 2 ? 50 : 64, "warm"), { turn: deg * 0.72 }); }).join("");
  const face = oval(100, 116, 54);
  return (
    p.glow(100, 102, 98, fires.warm.light, 0.7) + p.at(12, 22, tongues + p.solid(oval(100, 116, 68), slate, { lit: 5, shade: 9 }) + p.solid(face, sea, { lit: 0, shade: 9 }) + p.inside(face, p.fill("M100 116V50H170V116ZM100 116V182H30V116Z", night.base)) + p.line("M100 64V168M48 116H152", pearl.base, 8) + p.solid(oval(100, 116, 21), pearl, { lit: 3, shade: 7 }) +
    p.fill([45, 135, 225, 315].map((deg) => oval(100 + Math.cos((deg * Math.PI) / 180) * 61, 116 + Math.sin((deg * Math.PI) / 180) * 61, 4)).join(""), rim), { size: 0.88 })
  );
};

/** A worm on a hook that has been out too long: whoever bites is sorry. */
const bait = (p: Pen): string => {
  const worm = "M70 60C104 58 98 92 124 92C154 92 162 116 144 126C126 136 126 156 146 162";
  return (
    p.line(worm, leaf.dark, 36) + `<g transform="translate(-2 -2)">${p.line(worm, leaf.base, 29)}</g><g transform="translate(-5 -7)">${p.line(worm, leaf.light, 8, 0.75)}</g>` + p.line("M146 80L136 106M168 112L146 106M122 124L140 138M122 158L138 146", leaf.dark, 4.500, 0.7) +
    p.line("M112 2V20", rope.light, 5) + p.line(oval(112, 27, 10), iron.dark, 9) + p.line(oval(111, 26, 10), iron.base, 6) + p.bar("M112 38V132C112 200 30 200 30 142V128", iron, 15) + p.solid("M30 92L50 142L30 132L12 144Z", iron, { lit: 3, shade: 4 }) +
    p.solid(oval(56, 58, 36, 32), leaf, { lit: 4, shade: 9 }) + p.line("M34 44L48 58M48 44L34 58M64 42L78 56M78 42L64 56", hole, 6) + p.line("M42 76Q55 64 70 74", hole, 6) +
    p.line("M150 62C138 46 162 38 150 20M180 70C168 54 192 46 180 28", leaf.light, 8, 0.8)
  );
};

/** Work gloves that have been in the soot up to the knuckles. */
const gloves = (p: Pen): string => {
  const hand = "M-34 70V22C-42 10-58-2-62-20C-64-34-46-38-38-24L-28-8L-32-62C-32-78-12-78-10-62L-8-76C-6-92 14-90 14-74L15-62C20-76 38-72 37-56L36-40C42-50 56-46 55-32C54 2 48 20 38 34V70Z", soot = { light: slate.dark, base: iron.dark, dark: hole };
  const glove = p.solid(hand, rope, { lit: 4, shade: 9 }) + p.inside(hand, p.inside("M-80-110H80V-18L62-10L52-22L42-6L28-16L18 0L6-14L-6-2L-16-14L-28 0L-38-12L-52 2L-80-10Z", p.solid(hand, soot, { lit: 4, shade: 7 }))) + p.line("M-9-58V-24M15-58V-24M36-40V-20", hole, 4, 0.7) + p.solid(slab(-42, 52, 88, 32, 7), coral, { lit: 3, shade: 6 }) + p.line("M-32 68H36", coral.dark, 4, 0.7);
  return p.at(136, 100, `<g transform="scale(-1 1)">${glove}</g>`, { turn: 15, size: 0.9 }) + p.at(68, 105, glove, { turn: -9, size: 0.96 }) + p.fill(oval(116, 20, 6) + oval(128, 8, 4) + oval(16, 34, 5) + oval(188, 28, 5), slate.dark);
};

/** By the relic's own key: the ids are older than the names. */
export const named: Readonly<Record<string, (p: Pen) => string>> = { gaff: leech, hook: peg, vane: whistle, whale: anvil, float: seesaw, table: list, line: brandingIron, dial: fastClock, plimsoll: luggage, clock: candlestick, crown: torch, bell: ink, coat, glass: burningShield, wreck: bait, chart: gloves };
