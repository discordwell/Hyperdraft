// The foes of the second act, drawn.

import type { Drawing } from "./pencil.ts";
import { LIT, blue, bone, brass, deep, eye, eyes, gold, group, ink, ivory, lamp, limb, line, oval, pair, path, red, repeat, star, turned, weed } from "./pencil.ts";

const light = LIT[2], pink = "#ff9a9a";

const acolyte: Drawing = (strike, hurt) =>
  path("M78 130Q60 184 44 230Q66 242 86 232Q106 246 128 234Q150 246 170 232Q190 242 212 230Q196 184 178 130Z", blue, 4) + line("M100 150Q88 190 84 226M128 150V230M156 150Q168 190 172 226", "#141d55", 4)
  + repeat(9, i => path(`M${46 + i * 19} ${226 + (i % 2) * 5}q8 -8 16 0v12q-8 10 -16 0z`, bone, 2)) + limb("M84 168Q128 188 172 168", gold, 6) + limb("M112 178L104 210M120 180L122 214", gold, 5)
  + limb(strike ? "M90 150Q54 148 22 128" : hurt ? "M92 152Q60 168 60 196" : "M92 150Q56 158 46 184", "#2b5cb4", 17) + path(strike ? "M28 118Q4 112 0 126Q2 142 26 140Z" : hurt ? "M50 192Q44 214 58 216Q72 212 70 194Z" : "M36 180Q26 202 42 206Q58 202 56 184Z", bone, 3)
  + limb("M164 150Q198 158 206 186", "#2b5cb4", 17) + path("M196 182Q190 206 206 208Q220 202 216 182Z", bone, 3)
  + path("M66 98Q64 40 128 34Q194 40 190 98Q196 118 188 136Q180 148 172 134Q168 122 162 140Q154 160 146 142Q138 128 128 146Q118 160 110 142Q102 126 94 138Q86 150 74 136Q60 118 66 98Z", bone, 4)
  + path("M84 104Q84 66 124 64Q166 66 164 104Q160 128 124 130Q88 128 84 104Z", ink, 3) + eyes(122, 100, 18, strike ? 12 : 10, light, hurt, -14) + line("M82 60Q98 44 122 44", "#fff", 4)
  + limb("M130 34Q128 18 142 10", "#3b2f3a", 5);

const leech: Drawing = (strike, hurt) =>
  path("M60 170H196L178 204H78Z", "#7d8fb4", 4) + path("M92 202H164L176 240H80Z", "#66789f", 4) + path("M66 234H190V248H66Z", "#7d8fb4", 3)
  + path(strike ? "M150 156Q206 142 196 96Q180 54 118 62Q68 72 34 92L46 130Q92 108 128 112Q138 130 88 164Z" : hurt ? "M82 160Q64 116 104 92Q132 60 176 76Q214 104 176 164Z" : "M92 166Q58 128 82 82Q96 40 142 36Q190 38 196 88Q198 132 168 166Z", blue, 4)
  + path(strike ? "M136 154Q176 146 182 112Q176 88 148 98Q140 132 100 160Z" : "M108 164Q90 132 112 108Q148 102 168 122Q176 150 156 166Z", pink, 2) + oval(strike ? 158 : 138, 142, 12, "#ffd0c8", 7)
  + line(strike ? "M118 74Q146 68 166 78" : "M98 74Q110 52 140 48", "#b7e2ff", 5)
  + (strike ? oval(38, 112, 14, brass, 25, 4) + oval(35, 112, 8, "#6a1734", 17) + repeat(4, i => path(`M28 ${100 + i * 7}l9 3l-9 3z`, "#fff", 0)) : turned(hurt ? -20 : 0, 96, 92, oval(94, 92, 25, brass, 22, 4) + oval(92, 93, 16, "#6a1734", 14, 2) + repeat(6, i => turned(i * 60, 92, 93, path("M88 81h8l-4 8z", "#fff", 0)))))
  + eye(strike ? 92 : 142, strike ? 84 : 78, 11, light, hurt, 8) + path("M42 158Q128 188 214 158L208 182Q128 208 48 182Z", "#aab8d6", 4) + line("M70 178l10 -10l8 14l14 -8M176 184l-8 -12l12 -6", "#3d4a72", 3) + repeat(3, i => oval(66 + i * 58, 172 + (i % 2) * 7, 5, "#dbe6f4", 4, 2));

const beadle: Drawing = (strike, hurt) =>
  limb("M128 176L142 204L128 236M154 176L168 204L156 236", "#d8a64e", 6) + path("M108 240L128 232L146 240M138 240L156 232L174 240", "none", 5, "#8fc0ea")
  + path("M100 100Q92 144 84 184L112 190L128 176L148 192L196 200Q180 150 168 100Z", blue, 4) + path("M160 150Q196 178 206 218Q174 206 150 178Z", blue, 4) + line("M122 108Q132 140 120 178M138 108Q142 140 146 178", gold, 4) + repeat(4, i => oval(130, 116 + i * 16, 4.5, gold, 4.5, 2))
  + pair(path("M98 102Q92 88 112 86L118 100Z", brass, 3), 133)
  + turned(strike ? -20 : hurt ? 24 : 0, 128, 96, limb("M132 96Q148 74 126 54", "#e9dcc8", 11) + path("M150 50Q142 26 112 32Q92 40 92 52L18 82Q66 82 104 72Q142 78 150 50Z", bone, 4) + (strike ? path("M94 72L30 104L104 78Z", bone, 3) : line("M28 82Q66 74 100 66", ink, 3)) + eye(114, 50, 8, light, hurt, 14)
    + path("M76 36Q88 30 98 14Q128 -4 156 14Q170 26 184 24Q174 46 146 42Q112 30 84 46Z", deep, 4) + line("M80 40Q114 24 146 36Q164 40 180 28", gold, 4) + star(128, 22, 9))
  + turned(strike ? -17 : hurt ? 14 : 0, 74, 170, limb("M66 244V34", "#7a4a34", 6) + repeat(5, i => oval(66, 74 + i * 21, 9.5, strike || i > 2 ? lamp : "#4d4128", 9, 3)) + limb("M66 34Q64 16 46 20", "#e8a24a", 4) + path("M34 40Q36 20 46 20Q56 20 58 40Z", brass, 3) + oval(46, 43, 4, light)
    + limb("M110 112Q90 146 72 146", "#2b5cb4", 14) + path("M56 134Q74 128 82 142Q82 158 62 158Z", blue, 3));

const gargoyle: Drawing = (strike, hurt) => {
  const wing = path(strike ? "M96 112Q58 40 6 28Q22 58 12 82Q36 86 34 112Q60 110 82 138Z" : hurt ? "M94 122Q52 110 30 146Q48 150 48 170Q64 162 84 168Z" : "M94 118Q60 64 18 58Q30 84 20 106Q44 108 44 134Q64 128 84 146Z", "#6f83ae", 4) + line(strike ? "M90 116Q58 66 14 34M88 122Q62 92 18 80" : hurt ? "M90 128Q60 126 36 146" : "M90 124Q62 86 26 64M88 130Q62 112 28 104", "#36456f", 4);
  return pair(wing) + path("M58 208H198L210 246H46Z", "#7d8fb4", 4) + line("M70 222H186", "#4a5a86", 4)
    + path("M74 212Q64 140 128 126Q192 140 182 212Z", "#7f94bf", 4) + pair(path("M80 210Q58 176 82 158Q104 164 104 212Z", "#93a7d0", 4) + path("M66 214l10 -12l8 12l10 -12l8 12l6 -8v12H66Z", bone, 2))
    + line("M118 150l12 14l-8 16l12 14M152 156l-6 14l10 10", gold, 5) + group(`translate(0 ${strike ? 10 : hurt ? 14 : 0})`,
      pair(path("M88 78Q70 50 80 26Q92 52 110 58Z", bone, 3) + path("M82 100Q58 92 52 74Q74 74 88 84Z", "#7f94bf", 3)) + path("M74 100Q74 56 128 52Q182 56 182 100Q180 140 128 148Q76 140 74 100Z", "#93a7d0", 4) + line("M90 78Q104 64 126 62", "#dbe6f4", 5)
      + path("M84 92L122 104L128 98L134 104L172 92L164 84L128 90L92 84Z", "#5a6c9c", 3) + eyes(128, 104, 23, 11, light, hurt, 22) + path(strike ? "M96 122Q128 114 160 122Q150 154 128 154Q106 154 96 122Z" : "M100 128Q128 118 156 128Q128 138 100 128Z", ink, 3) + pair(path("M104 126l5 14l6 -14z", "#fff", 2)))
    + repeat(3, i => oval(76 + i * 12, 190 + (i % 2) * 8, 5, "#dbe6f4", 4, 2));
};

const effigy: Drawing = (strike, hurt) =>
  path("M22 192H234L222 246H34Z", "#7d8fb4", 4) + path("M12 180H244V200H12Z", "#aab8d6", 4) + repeat(4, i => path(`M${50 + i * 42} 240V218Q${62 + i * 42} 204 ${74 + i * 42} 218V240Z`, "#44547f", 3))
  + (strike
    ? path("M96 184Q88 118 108 92H164Q186 124 180 184Z", bone, 4) + limb("M108 108Q74 108 56 86M160 108Q100 128 64 98", "#e9dcc8", 14) + turned(-38, 60, 90, path("M52 96V24L60 8L68 24V96Z", "#cfe0f6", 3) + path("M34 90H86V100H34Z", brass, 3) + oval(60, 114, 7, brass, 7, 3)) + group("translate(18 -40)", effigyHead(hurt))
    : turned(hurt ? 6 : 0, 128, 180, path("M58 182Q72 146 124 146H214Q236 162 236 184H58Z", bone, 4) + path("M116 148L222 170L214 180L112 164Z", "#cfe0f6", 3) + path("M116 138L104 172L114 176L126 142Z", brass, 3) + limb("M96 158Q112 170 134 160", "#e9dcc8", 12) + path("M150 160Q180 148 210 166L206 182H142Z", blue, 3) + star(176, 172, 9, gold) + group("translate(-44 24)", effigyHead(hurt))));
function effigyHead(hurt: boolean) {
  return path("M84 118Q76 66 116 60Q160 62 156 116Q140 132 118 132Q96 132 84 118Z", bone, 4) + path("M80 92L88 66L100 80L116 56L132 80L148 66L156 92Q118 80 80 92Z", brass, 3) + oval(116, 74, 5, light) + path("M90 98H148V110H90Z", ink, 3) + (hurt ? "" : oval(106, 104, 8, light, 3.4) + oval(134, 104, 8, light, 3.4)) + line("M118 98V128M106 122H130", "#8f86a6", 3);
}

const chorister: Drawing = (strike, hurt) =>
  repeat(5, i => path(`M${84 + i * 18} 186Q${74 + i * 22} 216 ${84 + i * 20 + (i % 2) * 12} 246Q${102 + i * 18} 220 ${104 + i * 18} 186Z`, blue, 3))
  + limb(strike ? "M88 150Q54 140 40 108" : "M88 152Q56 158 40 146", "#cfe6fa", 15) + limb(strike ? "M168 150Q202 140 216 108" : "M168 152Q200 158 216 146", "#cfe6fa", 15) + (strike ? oval(39, 102, 9, bone, 9, 3) + oval(217, 102, 9, bone, 9, 3) : oval(34, 143, 9, bone, 9, 3) + oval(222, 143, 9, bone, 9, 3))
  + path("M88 130Q62 168 56 194Q72 206 84 194Q98 210 112 196Q128 212 144 196Q158 210 172 194Q186 206 200 194Q192 166 168 130Z", "#e4f1fc", 4) + line("M58 194Q72 206 84 194Q98 210 112 196Q128 212 144 196Q158 210 172 194Q186 206 198 194", gold, 4) + line("M106 150Q96 172 92 192M128 150V198M150 150Q160 172 164 192", "#9dbfe4", 3)
  + pair(repeat(3, i => path(`M${126 - i * 16} 134q-12 8 -4 18q12 0 14 -12z`, "#fff", 2)))
  + group(`translate(0 ${hurt ? 8 : 0})`, oval(128, 84, 56, bone, 54, 4) + path("M70 74Q74 18 128 18Q184 20 186 74Q128 44 70 74Z", blue, 4) + line("M72 72Q128 42 184 72", gold, 4) + star(128, 38, 12) + eyes(128, 82, 25, 11, light, hurt, -12) + pair(oval(86, 104, 7, "#ff9a9a", 5)) + oval(128, 116, strike ? 20 : hurt ? 9 : 14, "#3a1230", strike ? 22 : hurt ? 6 : 15, 4) + oval(128, strike ? 128 : 122, strike ? 11 : 8, "#d9486a", strike ? 8 : 5))
  + path("M116 162Q118 146 128 146Q138 146 140 162Z", brass, 3) + oval(128, 165, 4, light)
  + (strike ? pair(line("M58 60Q44 76 48 96M44 50Q24 74 30 100", light, 4)) : "");

const PANES = ["#ffb547", "#3f7fe0", "#e2405a"] as const;
const rose = (from: number, to: number, hurt: boolean, strike: boolean) => {
  const at = (r: number, a: number) => `${(128 + r * Math.sin(a)).toFixed(1)} ${(118 - r * Math.cos(a)).toFixed(1)}`, pane = (r0: number, r1: number, a: number, b: number, fill: string) => path(`M${at(r0, a)}L${at(r1, a)}A${r1} ${r1} 0 0 1 ${at(r1, b)}L${at(r0, b)}A${r0} ${r0} 0 0 0 ${at(r0, a)}Z`, fill, 5), big = to - from > 4;
  return path(`M${at(98, from)}A98 98 0 0 1 ${at(98, from + (to - from) / 2)}A98 98 0 0 1 ${at(98, to - 0.001)}${big ? "" : `L${at(20, to - 0.4)}L${at(30, to - 1.2)}`}Z`, bone, 4) + repeat(big ? 12 : 6, i => pane(58, 86, from + (i * Math.PI) / 6, from + ((i + 1) * Math.PI) / 6, PANES[(i + (strike ? 1 : 0)) % 3]!)) + repeat(big ? 8 : 4, i => pane(36, 56, from + (i * Math.PI) / 4, from + ((i + 1) * Math.PI) / 4, i % 2 ? "#35b9bd" : "#ffb547"))
    + repeat(big ? 14 : 7, i => turned((from + ((i + 0.5) * Math.PI) / 7) * 57.3, 128, 118, path("M120 20L128 4L136 20Z", bone, 3))) + (hurt ? "" : "");
};
const leadLegs = pair(limb("M66 186Q36 192 30 240M88 204Q66 208 62 244", "#3a4164", 6) + oval(66, 190, 6, gold, 6, 3));
const window: Drawing = (strike, hurt) => leadLegs + rose(0, Math.PI * 2, hurt, strike) + path("M118 24L128 -4L138 24L148 12L144 34H112L108 12Z", brass, 3)
  + oval(128, 118, 35, brass, 35, 4) + oval(128, 118, 28, ink, 26) + (hurt ? line("M106 118Q128 128 150 118", ivory, 6) + line("M128 26L118 60L134 92L122 142L136 180L126 214", "#e4fbff", 5) : oval(128, 118, 25, "#fffaf0", strike ? 21 : 16) + oval(122, 118, 12, gold, strike ? 16 : 14, 2) + oval(121, 118, 4, ink, 12));
const pane: Drawing = (strike, hurt) => group("translate(50 4)", limb("M66 186Q36 192 30 240M104 206Q92 220 96 244", "#3a4164", 6) + rose(Math.PI, Math.PI * 2, hurt, strike)
  + path("M130 78A40 40 0 0 0 130 158L122 138L134 122L120 104Z", brass, 4) + path("M126 90A28 28 0 0 0 126 146L118 134L128 122L116 106Z", ink, 0) + (hurt ? line("M102 118H118", ivory, 5) : oval(112, 118, 11, "#fffaf0", 15) + oval(110, 118, 6, gold, 10))
  + path("M128 22L142 44L126 60L146 82L124 100L140 120L122 138L148 160L126 178L140 200L126 214L118 180L126 118L116 60Z", "#e4fbff", 3));

const precentor: Drawing = (strike, hurt) =>
  path("M128 124Q108 180 104 238Q160 246 222 240Q196 186 172 124Z", blue, 4) + path("M136 128Q124 184 124 240H146Q142 184 146 128Z", "#9fd4f2", 2) + line("M134 130Q122 184 121 240M147 130Q144 184 149 240", gold, 4) + repeat(4, i => star(160 + (i % 2) * 22, 176 + i * 16, 8, gold))
  + turned(strike ? -14 : hurt ? 18 : 0, 150, 116, limb("M150 118Q176 88 150 62", "#3f86d0", 12) + repeat(4, i => limb(`M158 50Q${184 + i * 4} ${22 + i * 13} ${204 + i * 5} ${26 + i * 17}`, i % 2 ? "#9fd4f2" : "#3f86d0", 5) + oval(206 + i * 5, 26 + i * 17, 5.5, i % 2 ? gold : ivory, 5.5, 2)) + path("M168 54Q164 32 136 34Q116 40 114 50L56 72Q92 74 126 68Q158 78 168 54Z", blue, 4) + path("M124 48L52 72Q92 74 126 66Z", bone, 3) + (strike ? path("M116 68L66 98L128 72Z", bone, 3) : line("M66 70L116 58", ink, 2)) + eye(136, 51, 8, light, hurt, 14))
  + path("M118 118Q150 100 186 118L190 134Q150 152 114 134Z", brass, 4) + repeat(5, i => oval(126 + i * 13, 128 + (i % 4 ? 4 : 0), 3.6, "#69dcff"))
  + (strike ? path("M132 132Q92 126 58 160L74 176Q104 160 140 156Z", blue, 4) + path("M126 140Q112 176 90 186L76 172Z", blue, 3) + oval(58, 170, 9, bone, 8, 3) + limb("M56 174L26 220", "#fff6cf", 3) + star(24, 224, 17)
    : path("M134 128Q88 126 62 92L48 104Q60 146 76 158Q82 146 92 156Q104 144 112 160Q124 146 140 156Z", blue, 4) + line("M48 104Q60 146 76 158Q82 146 92 156Q104 144 112 160Q124 146 140 156", gold, 3) + path("M46 96L64 84L70 98L54 110Z", brass, 3) + oval(48, 90, 9, bone, 8, 3) + limb(hurt ? "M44 88L20 116" : "M44 86L20 44", "#fff6cf", 3) + star(hurt ? 18 : 18, hurt ? 120 : 38, 16));

const greatBell: Drawing = (strike, hurt) => turned(strike ? 14 : hurt ? -6 : 0, 128, 30,
  limb("M112 30Q106 6 128 6Q150 6 144 30", "#e8a24a", 8) + path("M98 40Q128 14 158 40Q168 96 192 146Q202 172 224 190H32Q54 172 64 146Q88 96 98 40Z", brass, 4) + line("M94 58Q128 70 162 58M66 148Q128 170 190 148M58 162Q128 186 198 162", "#7a2f2c", 5) + line("M104 48Q94 92 78 126", ivory, 5)
  + repeat(3, i => star(104 + i * 24, 104 + (i % 2) * 5, 13, "#fff0b8")) + line("M168 176L156 158L166 140L152 122L160 98", ink, 7) + line("M168 176L156 158L166 140L152 122L160 98", hurt || strike ? "#a9f2ff" : "#4f9be0", 3)
  + path("M20 190Q128 156 236 190Q240 214 128 224Q16 214 20 190Z", brass, 4) + oval(128, 196, 92, "#0e1748", 19, 3) + eyes(128, 192, 40, strike ? 17 : 14, light, hurt, 10) + path(strike ? "M112 196Q84 226 90 248Q112 250 142 200Z" : "M112 194Q110 232 128 246Q146 232 144 194Z", red, 4) + (strike ? "" : line("M128 200V230", "#6a1734", 3)))
  + (strike || hurt ? pair(line("M20 120Q4 146 10 176M36 96Q22 112 18 126", "#a9f2ff", 4)) : "");

const organ: Drawing = (strike, hurt) => {
  const jump = (i: number) => (strike ? [14, 4, 18, 6, 15, 3, 12][i % 7]! : hurt ? [2, 0, 4, 1, 3, 0, 2][i % 7]! : 0), pipe = (x: number, top: number, wide: number, fill: string, lit: boolean, i: number) => turned(hurt ? (i % 2 ? 5 : -5) : 0, x, 130, group(`translate(0 ${-jump(i)})`, path(`M${x - wide} ${top}H${x + wide}V122L${x} 142L${x - wide} 122Z`, fill, 3) + oval(x, top, wide + 2, brass, 4, 3) + path(`M${x - wide * 0.6} 104H${x + wide * 0.6}V114H${x - wide * 0.6}Z`, lit ? lamp : ink, 2)));
  return pair(repeat(3, i => pipe(30 + i * 17, 88 - i * 18, 7, bone, false, i))) + repeat(5, i => pipe(84 + i * 22, [44, 32, 18, 32, 44][i]!, 10, brass, strike || i < 2, i + 3))
    + pair(path("M20 132H60V206H20Z", blue, 4) + star(38, 176, 10, gold) + limb("M20 170H8V160", "#a15133", 4) + path("M3 142H13V160H3Z", "#fff6cf", 2) + path("M8 124Q1 136 8 141Q15 136 8 124Z", lamp, 1) + path("M24 200Q6 214 14 240H54Q58 216 48 200Z", blue, 4) + repeat(3, i => path(`M${14 + i * 14} 232h12l-7 16z`, brass, 2)))
    + path("M46 130H210V186H46Z", blue, 4) + path("M38 124H218V136H38Z", brass, 3) + path("M60 146H196V174H60Z", ink, 0) + eyes(128, 158, 36, strike ? 20 : 17, light, hurt, 14)
    + path(`M52 184H204V${strike ? 238 : 226}H52Z`, "#3a0f2a", 3) + (strike ? oval(128, 220, 44, "#c33a5a", 10) : "") + keys(184, false) + group(`translate(0 ${strike ? 22 : hurt ? 4 : 0})`, keys(206, true) + path("M46 222H210V238H46Z", blue, 4) + line("M66 230Q96 222 128 232Q160 222 190 230", gold, 3))
    + repeat(5, i => line(`M${64 + i * 34} 136q${i % 2 ? 7 : -7} 10 0 20q${i % 2 ? -7 : 7} 9 0 ${10 + (i % 3) * 6}`, "#2f9c86", 6));
};
function keys(y: number, up: boolean) {
  return repeat(10, i => path(`M${55 + i * 14.7} ${y}h13.4v18h-13.4z`, ivory, 2)) + repeat(9, i => i % 7 === 2 || i % 7 === 6 ? "" : path(`M${65 + i * 14.7} ${up ? y : y + 8}h8v10h-8z`, ink, 0));
}

const pipeEel: Drawing = (strike, hurt) => turned(strike ? -24 : 0, 110, 110,
  path("M166 146Q214 158 212 198Q206 238 160 232Q128 226 112 238Q124 208 164 212Q184 210 180 194Q172 178 142 172Z", blue, 4) + path("M176 146Q230 150 230 200Q226 250 164 246Q190 236 206 214Q218 178 172 156Z", "#7cd4f4", 2) + path("M126 224Q104 214 92 224Q106 232 100 248Q116 248 130 234Z", "#7cd4f4", 3)
  + turned(35, 110, 100, path("M36 68H170V136H36Z", brass, 4) + line("M50 82H150", ivory, 5) + limb("M78 68V136M150 68V136", "#a15133", 4) + oval(36, 102, 14, brass, 42, 4) + oval(34, 102, 8, ink, strike ? 34 : 28) + path("M134 88L122 102L134 116Z", strike ? lamp : "#4d4128", 3) + path("M128 136Q146 166 166 160Q158 144 160 132Z", "#7cd4f4", 3))
  + eye(92, 74, 13, light, hurt, 30)) + (hurt ? "" : oval(strike ? 14 : 24, strike ? 128 : 34, 8, "#bff0ff", 8, 2) + oval(strike ? 10 : 42, strike ? 104 : 16, 5, "#bff0ff", 5, 2) + (strike ? oval(18, 152, 5, "#bff0ff", 5, 2) : ""));

const organist: Drawing = (strike, hurt) => {
  const hand = (x: number, y: number) => repeat(4, i => limb(`M${x - 8 + i * 5} ${y}q${i * 3 - 6} 6 ${i * 3 - 5} 16`, "#dbe8f4", 2.6)) + oval(x, y - 1, 10, "#dbe8f4", 6, 3);
  const arm = (d: string, x: number, y: number, far = false) => limb(d, far ? "#1c2f74" : "#2f68c0", 11) + hand(x, y);
  return repeat(5, i => path(`M${102 + i * 12} 146Q${92 + i * 16} 200 ${88 + i * 20} ${i % 2 ? 232 : 246}Q${116 + i * 14} 200 ${120 + i * 12} 146Z`, i % 2 ? "#1c2f74" : blue, 3))
    + (strike ? arm("M108 104Q60 60 34 104", 32, 116, true) + arm("M152 104Q200 60 226 104", 228, 116, true) : hurt ? arm("M108 104Q66 78 44 52", 40, 44, true) + arm("M152 104Q194 78 214 52", 218, 44, true) : arm("M108 104Q52 82 46 150", 48, 160, true) + arm("M152 104Q214 92 206 150", 206, 160, true))
    + path("M100 96Q104 86 128 84Q156 86 158 96Q154 136 142 162H116Q104 136 100 96Z", blue, 4) + path("M116 88H142L132 150Z", "#f3f7fa", 2) + line("M114 90L130 156L146 90", gold, 4) + repeat(3, i => oval(129, 108 + i * 14, 3, gold, 3)) + path("M114 88L128 95L142 88V103L128 97L114 103Z", ink, 0)
    + turned(strike ? -10 : hurt ? 16 : -5, 128, 86, limb("M129 88V70", "#dbe8f4", 8) + repeat(5, i => path(`M${108 + i * 9} 28Q${112 + i * 13} 4 ${134 + i * 14} ${4 + i * 7}Q${126 + i * 10} 18 ${120 + i * 8} 32Z`, bone, 2)) + path("M100 46Q98 18 128 16Q160 18 158 46Q154 76 128 84Q104 76 100 46Z", brass, 4) + eyes(127, 46, 13, 6.5, light, hurt, 12) + line("M112 56L110 66M144 56L146 66", "#69dcff", 3) + line(strike ? "M118 68Q128 78 138 68" : "M118 70Q128 66 138 70", ink, 3))
    + path("M26 184H230L222 204H34Z", blue, 4) + path("M28 180Q10 182 12 200Q22 206 28 196ZM228 180Q246 182 244 200Q234 206 228 196Z", brass, 3) + repeat(13, i => path(`M${32 + i * 14.8} ${174 + (i % 4 === 1 && !hurt ? 3 : 0)}h14v14h-14z`, ivory, 2)) + repeat(12, i => i % 7 === 2 || i % 7 === 6 ? "" : path(`M${42 + i * 14.8} 168h8v10h-8z`, ink, 0))
    + (strike ? arm("M112 116Q66 104 62 150", 62, 160) + arm("M150 116Q194 104 194 150", 194, 160) : hurt ? arm("M112 116Q84 140 58 128", 50, 128) + arm("M150 116Q176 140 202 128", 210, 128) : arm("M112 116Q82 120 86 152", 86, 162) + arm("M150 116Q170 124 162 152", 160, 162));
};

const verger: Drawing = (strike, hurt) => {
  const skin = "#9fdcc6", dark = "#2f8f97", arch = (w: number, top: number, spring: number) => `M${184 - w} 244V${spring}Q${184 - w} ${top + 34} 184 ${top}Q${184 + w} ${top + 34} ${184 + w} ${spring}V244Z`;
  const padlock = (y: number) => line(`M174 ${y}V${y - 10}Q184 ${y - 26} 194 ${y - 10}V${y}`, ink, 9) + line(`M174 ${y}V${y - 10}Q184 ${y - 26} 194 ${y - 10}V${y}`, "#cfe0f6", 5) + path(`M166 ${y - 2}H202V${y + 24}H166Z`, brass, 3) + oval(184, y + 8, 5, lamp, 5) + path(`M182 ${y + 9}h4l3 11h-10z`, lamp, 0);
  const candle = path("M232 116H242V140H232Z", ivory, 2) + path("M226 140H248L242 148H232Z", brass, 2) + (strike ? "" : path("M237 96Q229 109 237 115Q245 109 237 96Z", lamp, 1));
  const keys = turned(strike ? 22 : hurt ? -24 : 0, 44, 132, oval(38, 154, 22, "none", 22, 11) + `<ellipse cx="38" cy="154" rx="22" ry="22" fill="none" stroke="#ffbd60" stroke-width="6"/>` + repeat(3, i => turned((i - 1) * 22, 38, 154, limb("M38 178V212", ["#cfe0f6", gold, "#c0703f"][i]!, 4) + limb("M38 200h10M38 210h10", ["#cfe0f6", gold, "#c0703f"][i]!, 3))));
  return path(arch(52, 14, 104), "#7d8fb4", 4) + path(arch(41, 32, 108), strike ? "#c9f0ff" : "#7a4434", 4) + line(arch(46, 23, 106), gold, 3)
    + (strike ? path("M143 244V110Q146 82 160 66V244ZM225 244V110Q222 82 208 66V244Z", "#7a4434", 3) : line("M184 36V244M164 58V244M204 58V244", "#33191f", 3) + limb("M150 126H220M150 184H220", "#c0703f", 6) + padlock(136) + padlock(194)) + candle
    + path("M66 240Q36 246 26 226Q22 204 42 204Q58 208 52 222Q46 228 42 220", "none", 15) + line("M66 240Q36 246 26 226Q22 204 42 204Q58 208 52 222Q46 228 42 220", skin, 10)
    + path("M76 128Q66 190 50 242H160Q150 184 124 128Z", blue, 4) + path("M84 132Q78 190 70 242H104Q104 190 102 132Z", skin, 3) + repeat(6, i => line(`M${82 - i * 2} ${148 + i * 16}Q${92 - i} ${156 + i * 16} ${103} ${148 + i * 16}`, dark, 3))
    + limb("M118 144Q138 154 148 148", "#3b5cc0", 14) + oval(152, 147, 8, skin, 7, 3)
    + turned(strike ? 16 : hurt ? -20 : 0, 100, 128, path("M118 118Q152 84 128 46L150 58L146 74L160 84L148 94L154 110L138 112Z", "#9fd4f2", 3) + limb("M100 126Q136 92 116 58Q104 40 82 50", skin, 25) + repeat(6, i => line(["M90 116Q106 128 118 122", "M102 100Q116 112 130 104", "M106 86Q120 94 134 84", "M104 72Q116 74 130 64", "M100 60Q108 56 118 44", "M90 56Q92 44 98 38"][i]!, dark, 3))
      + turned(strike ? 32 : hurt ? -10 : 0, 80, 56, path("M94 44Q80 30 64 44Q54 56 40 88L28 110Q32 120 44 116L62 88Q84 84 96 66Z", skin, 4) + path("M22 106L48 118L44 126L18 114Z", brass, 3) + line("M46 78L58 86M38 92L52 100", gold, 4) + path("M66 36L58 14L74 24L80 4L88 22L104 12L98 36Q82 28 66 36Z", bone, 3) + oval(72, 54, 14, gold, 14, 3) + eye(71, 55, 9, light, hurt, 10) + (hurt ? "" : path("M58 52Q70 38 86 50L84 56Q72 48 60 58Z", dark, 2))))
    + path("M70 126Q98 112 132 126L126 136L116 130L108 139L98 131L88 139L80 130L72 136Z", ivory, 3) + path("M88 136L82 164H92L95 138ZM98 138L100 166H110L104 137Z", ivory, 2)
    + limb(strike ? "M82 146Q62 136 48 120" : hurt ? "M82 146Q62 142 50 124" : "M82 146Q62 146 48 136", "#3b5cc0", 15) + (strike ? group("translate(0 -18)", keys) + oval(44, 115, 9, skin, 8, 3) : keys + oval(44, 133, 9, skin, 8, 3));
};

// One bird in two dresses, a crescent at his throat or a rising sun.
const brother = (cloth: string, fold: string, metal: string, patch: string, sign: string): Drawing => (strike, hurt) => {
  const candle = turned(strike ? -10 : hurt ? 8 : 0, 214, 240, path("M200 240H230L222 232H208Z", metal, 3) + limb("M215 232V110", metal, 4) + oval(215, 196, 6, metal, 4, 2) + oval(215, 152, 6, metal, 4, 2) + path("M200 104H230L224 114H206Z", metal, 3) + path("M208 80H222V105H208Z", ivory, 3) + (hurt ? line("M215 78Q208 66 216 58Q222 50 214 42", "#8296c4", 3) : path(strike ? "M214 78Q198 66 196 40Q216 54 220 68Q220 76 214 78Z" : "M215 78Q204 66 215 44Q226 66 215 78Z", lamp, 1)));
  const head = strike
    ? path("M72 74L18 62Q20 72 66 88Z", ink, 3) + path("M70 88L30 104Q34 88 68 80Z", "#c4374f", 2) + path("M72 86L28 108Q42 114 78 98Z", patch, 3)
    : hurt ? path("M74 78L28 92Q42 100 78 94Z", ink, 3) : path("M84 62L56 16Q78 26 98 50Z", ink, 3) + path("M80 66L44 34Q50 56 74 76Z", patch, 3) + path("M82 60L62 32L76 66Z", "#c4374f", 1);
  return candle + path("M150 212L196 238L160 234Z", "#1a2348", 3) + path("M84 240L70 250H104L112 236ZM136 238L126 250H160L158 236Z", metal, 3)
    + path("M74 116Q56 196 88 240H156Q186 190 166 116Z", "#1f2c5c", 4) + path("M80 128Q62 198 92 236H132Q150 186 136 126Z", "#f2f1f4", 3)
    + limb("M160 140Q190 150 210 164", "#1f2c5c", 12) + path("M96 130L92 200H108L112 130ZM122 130L128 200H144L138 130Z", cloth, 3) + repeat(4, i => line(`M${93 + i * 4.6} 200v9M${130 + i * 4.2} 200v9`, metal, 2)) + line("M92 199H108M128 199H144", metal, 4)
    + path("M156 92Q188 70 182 118Q170 134 146 118Z", fold, 4) + line("M160 94Q180 82 178 112", metal, 4)
    + path("M88 98Q58 132 50 160Q62 172 76 162Q92 174 108 163Q126 174 142 162Q158 172 184 158Q176 124 150 98Z", cloth, 4) + line("M50 160Q62 172 76 162Q92 174 108 163Q126 174 142 162Q158 172 184 158", metal, 4) + line("M86 112L76 156M108 116V158M134 114L142 156M152 110L168 150", fold, 3) + sign
    + turned(strike ? 6 : 0, 100, 90, oval(108, 74, 34, "#1b2446", 31, 4) + path("M86 92Q110 112 136 92Q132 108 110 110Q92 108 86 92Z", patch, 2) + head + line(strike ? "M88 58Q116 40 150 54M90 50Q112 32 138 38" : "M88 52Q118 30 154 44M94 46Q116 22 144 26", patch, 5) + eye(98, 72, 11, light, hurt, strike ? 18 : -22))
    + limb("M72 138Q52 156 56 176", "#1f2c5c", 11) + (strike || hurt ? path("M40 160L74 156L80 200L46 204Z", fold, 4) + line("M46 165L69 162L74 195L51 198Z", metal, 3) + star(60, 180, 8, metal) : path("M58 172L22 158L18 196L56 212L98 200L100 162Z", fold, 4) + path("M58 170L26 157L24 190L57 204L94 193L96 160Z", ivory, 2) + line("M58 171V204M34 170L50 176M34 180L50 187M68 176L88 170M68 187L88 181", "#8a7f9c", 3))
    + (strike || hurt ? "" : line("M22 60V34L40 28V54", patch, 4) + oval(17, 61, 6, patch, 5) + oval(35, 55, 6, patch, 5));
};
const ebb = brother("#3b66c8", "#16255e", "#cfdcf4", "#e4f2ff", path("M126 122A13 13 0 1 0 128 146A10 10 0 1 1 126 122Z", "#eef6ff", 2));
const flow = brother("#a8324a", "#4a1236", "#ffbd60", "#ffe2a0", path("M108 142A13 13 0 0 1 134 142Z", gold, 2) + line("M102 146Q112 142 121 146T140 146M121 124V116M108 129L102 122M134 129L140 122", gold, 4));

/** Upright on the air, its wings straight out, singing with its head thrown back; it dives with them shut, beak first. */
const choirGull: Drawing = (strike, hurt) => {
  const down = "#fff4e2", shade = "#c4d2f4", high = "#9bbdff";
  const wing = path("M112 104Q70 88 10 92L22 104L12 112L30 120L24 134L44 134L42 150L60 144L62 162L76 150L82 168L92 152L100 166L116 146Z", blue, 4) + repeat(6, i => line(`M${30 + i * 13} ${102 + i}L${22 + i * 14} ${114 + i * 8}`, "#141d55", 2))
    + path("M112 106Q76 94 34 98L40 112L52 110L56 124L68 116L74 130L84 120L92 132L100 122L112 130Z", high, 3) + path("M114 108Q76 90 30 94Q44 106 58 104Q66 112 76 108Q84 116 94 110Q102 118 114 116Z", down, 3);
  const spread = strike ? turned(-64, 108, 110, wing) + group("translate(256 0) scale(-1 1)", turned(-64, 108, 110, wing)) : pair(hurt ? turned(-24, 108, 110, wing) : wing);
  const glory = repeat(12, i => turned(i * 30, 134, 56, path("M130 20L134 6L138 20Z", i % 2 ? gold : ivory, 1.5))) + `<circle cx="134" cy="56" r="34" fill="none" stroke="${ink}" stroke-width="8"/><circle cx="134" cy="56" r="34" fill="none" stroke="${gold}" stroke-width="4.5"/>`;
  const head = path("M4 -10L-60 -8Q-74 -4 -80 6Q-52 2 -8 6Z", brass, 3.4) + turned(strike ? -8 : hurt ? -26 : -22, -6, 6, path("M0 4L-56 8Q-30 18 0 16Z", "#a15133", 3) + path("M-4 6L-38 9Q-20 13 -4 12Z", pink, 0)) + oval(10, 0, 25, down, 22, 4) + path("M28 -10Q52 -10 62 4Q46 2 34 4Q50 10 54 24Q36 16 26 12Z", blue, 3) + eye(0, -3, 9, light, hurt, -38) + line("M-14 -14Q2 -18 22 -14", gold, 5);
  const figure = (strike ? "" : glory) + path("M106 164L98 208L112 202L116 226L128 214L140 226L144 202L158 208L150 164Z", blue, 4) + line("M116 176L114 200M128 176V212M140 176L142 200", "#141d55", 2.4) + spread
    + path("M128 84Q154 90 154 124Q154 158 140 186L128 192L116 186Q102 158 102 124Q102 90 128 84Z", down, 4) + repeat(3, i => line(`M${116 - (i === 1 ? 2 : 0)} ${118 + i * 18}q6 9 12 0q6 9 12 0`, shade, 3))
    + pair(path("M104 92L114 90Q116 128 118 172L104 172Q100 128 104 92Z", "#2a56b4", 3) + line("M105 178L107 172M111 178V172M117 178L116 172", gold, 3) + star(111, 158, 5)) + path("M106 92Q128 106 150 92L148 80H108Z", "#2a56b4", 3) + path("M121 118Q121 104 128 104Q135 104 135 118L138 122H118Z", brass, 2.6) + line("M122 190L134 206M134 190L122 206M122 206L118 212M122 206L125 213M134 206L131 213M134 206L138 212", gold, 4)
    + group(strike ? "translate(128 64) rotate(48)" : hurt ? "translate(132 62) rotate(18)" : "translate(130 62) rotate(46)", head);
  return strike ? group("translate(14 0)", turned(-72, 128, 128, figure)) : hurt ? group("translate(6 6)", figure) : figure;
};

const ABBOT = [[98, 40, 34], [128, 26, 46], [156, 14, 58], [186, 30, 44], [212, 50, 28]] as const;
const abbot: Drawing = (strike, hurt) => {
  const skin = "#7fb3a4", dark = "#2f6a68", seam = "#ffe0a0";
  const candle = ([x, y, h]: readonly [number, number, number]) => path(`M${x - 7} ${y}h14v${h}h-14z`, ivory, 3) + path(`M${x - 12} ${y + h - 5}Q${x} ${y + h - 12} ${x + 12} ${y + h - 5}L${x + 9} ${y + h + 12}L${x + 4} ${y + h + 3}L${x - 3} ${y + h + 17}L${x - 7} ${y + h + 3}Z`, ivory, 2) + (hurt ? line(`M${x} ${y - 2}q-5 -7 1 -12q5 -5 0 -10`, "#8296c4", 3) : path(`M${x} ${y}q${strike ? "-16 -9 -13 -27" : "-9 -9 0 -25"}q${strike ? "20 12 13 27" : "9 16 0 25"}z`, lamp, 1));
  const crook = group(strike ? "translate(26 6) rotate(-15 12 236)" : hurt ? "rotate(6 12 236)" : "", limb("M12 244V52", "#e2a94e", 5) + limb("M12 54Q10 28 28 27Q44 29 42 44Q39 54 30 51Q24 47 29 41", gold, 5) + oval(30, 44, 5, hurt ? "#c9b27c" : lamp, 5, 2) + repeat(3, i => oval(12, 74 + i * 50, 6, "#a15133", 5, 2)));
  const head = path("M88 112Q66 96 62 78L96 70Q108 84 118 108L122 176L84 178Z", skin, 4) + repeat(5, i => line(`M${78 + i * 3} ${104 + i * 14}Q${96 + i * 2} ${112 + i * 14} ${116 + i} ${102 + i * 14}`, dark, 3)) + oval(74, 82, 27, "#a9d2c0", 24, 4)
    + path(strike ? "M58 70Q30 70 26 96Q42 90 54 92Z" : "M58 72Q34 74 34 104Q44 96 58 96Z", "#ead8a4", 3) + (strike ? path("M54 96L36 108Q46 118 66 106Z", "#c4374f", 3) : "") + repeat(4, i => limb(`M${56 + i * 9} ${103 - i}q${i % 2 ? 5 : -6} 14 ${i % 2 ? -1 : 2} ${30 - i * 3}`, i % 2 ? weed : dark, 4))
    + path("M50 62Q44 28 62 6Q78 20 80 40Q86 22 96 14Q108 34 98 62Z", "#f2f0fb", 4) + path("M58 60Q54 28 62 10Q72 24 68 60ZM50 62L52 53H99L98 62Z", gold, 3) + oval(62, 38, 5, "#d9486a", 6, 2) + eye(66, 80, 10, light, hurt, 14);
  return crook + ABBOT.map(candle).join("") + path("M196 186Q226 196 232 238Q206 240 190 204ZM104 190Q92 214 104 246Q134 244 138 200Z", skin, 4) + repeat(3, i => line(`M${108 + i * 3} ${206 + i * 11}q10 5 20 -1M${204 + i * 4} ${204 + i * 10}q8 3 16 -3`, dark, 3))
    + path("M92 178Q88 84 164 74Q238 80 244 178Z", "#2b6192", 4) + line("M94 146Q168 134 243 146M150 76L140 140M190 78L204 140M118 142L112 178M156 138V178M196 138L200 178M226 143L230 178M110 106L140 112M204 112L230 110", seam, 5) + repeat(2, i => line(`M${156 + i * 1} ${96 + i * 9}Q${172} ${88 + i * 9} ${188 - i * 2} ${96 + i * 9}L${192 - i * 4} ${124 - i * 5}H${152 + i * 4}Z`, "#1b4470", 3)) + oval(126, 158, 7, "#c3cdd6", 6, 3) + oval(126, 157, 3, ink) + oval(214, 162, 6, "#c3cdd6", 5, 3) + oval(214, 161, 2.5, ink)
    + path("M84 176H250Q256 188 246 194Q168 206 86 194Q78 186 84 176Z", "#1b4470", 4) + line("M84 192Q92 200 102 194T122 196T142 197T162 198T182 197T202 197T222 195T246 192", seam, 4)
    + (hurt ? group("translate(26 34)", head) : strike ? group("translate(-8 4)", head) : head) + path("M80 156Q100 170 122 152L128 176Q104 194 78 180Z", "#a8324a", 4) + line("M78 180Q104 194 128 176", gold, 4)
    + repeat(8, i => oval(82 + i * 6, 188 + 14 * Math.sin((i / 7) * Math.PI), 4, i === 4 ? gold : "#eef2ff", 4, 2)) + star(105, 216, 10, gold) + limb(strike ? "M96 176Q58 180 30 160" : "M96 176Q58 182 16 158", skin, 13);
};

/** A horseshoe crab whose hat is a churchyard, his spade by him and the passing-bell on his tail; he puts his whole back into a blow. */
const sexton: Drawing = (strike, hurt) => {
  const horn = "#a9653f", rim = "#e0b27a", dark = "#4a2622", limbs = "#8a6d8f", pale = "#d9b48c", stone = "#9fa9c4", cut = "#4b5578", earth = "#6b4433";
  const grave = (x: number, y: number, wide: number, high: number, lean: number) => turned(lean, x, y, path(`M${x - wide} ${y}V${y - high + wide}Q${x - wide} ${y - high} ${x} ${y - high}Q${x + wide} ${y - high} ${x + wide} ${y - high + wide}V${y}Z`, stone, 4) + path(`M${x - wide * 0.55} ${y - high * 0.62}q${wide * 0.3} -7 ${wide * 0.55} 2q${wide * 0.25} -9 ${wide * 0.55} -2q-${wide * 0.2} 8 -${wide * 0.55} 6q-${wide * 0.35} 2 -${wide * 0.55} -6Z`, cut, 0) + line(`M${x - wide * 0.5} ${y - high * 0.36}h${wide}M${x - wide * 0.3} ${y - high * 0.22}h${wide * 0.6}`, cut, 3));
  const tail = path("M206 158Q236 150 240 112Q242 82 222 78Q206 78 206 92L212 94Q214 86 222 88Q232 92 228 114Q222 138 196 146Z", horn, 4) + turned(strike ? 30 : hurt ? -34 : 0, 209, 92, path("M196 122Q202 118 202 104Q203 95 209 95Q215 95 216 104Q216 118 222 122Z", gold, 3) + oval(209, 126, 4, brass, 4, 2) + line("M202 116H216", "#a8632f", 3));
  const legs = repeat(3, (i) => limb(hurt ? `M${150 + i * 24} 168Q${166 + i * 26} 178 ${160 + i * 30} 242` : `M${146 + i * 24} 164Q${168 + i * 26} 170 ${160 + i * 28} 240`, limbs, 11) + path(`M${152 + i * 28} 238l-8 10h18l4 -10Z`, pale, 2.5));
  const face = path("M70 156Q66 190 84 206Q108 216 128 202Q142 184 138 156Z", limbs, 4) + repeat(4, (i) => path(`M${78 + i * 14} 200q-6 14 2 24q4 -2 10 -22Z`, pale, 2.5)) + eye(88, 176, 11, light, hurt, 20) + eye(118, 178, 11, light, hurt, -14) + (hurt ? "" : path("M74 168L100 176V164H74ZM106 178L132 168V164H106Z", dark, 0));
  const hat = path("M40 154Q58 98 138 92Q214 96 232 150Q212 170 136 170Q62 172 40 154Z", horn, 4) + line("M42 155Q62 170 136 169Q210 168 231 151", rim, 5) + path("M84 122Q92 96 138 90Q186 92 198 118Q188 122 178 114Q168 124 156 116Q142 128 128 116Q112 128 104 116Q96 124 84 122Z", earth, 3)
    + grave(126, 98, 18, 52, -6) + grave(172, 102, 12, 32, 12) + repeat(5, (i) => limb(`M${[94, 104, 148, 156, 188][i]} ${[108, 102, 96, 98, 110][i]}q${i % 2 ? 4 : -4} -10 ${i % 2 ? 1 : -2} -${16 + (i % 3) * 5}`, i % 2 ? weed : "#2f7d63", 4)) + repeat(4, (i) => limb(`M${[62, 74, 186, 206][i]} ${[164, 167, 167, 163][i]}q-4 ${10 + i * 3} 1 ${16 + (i % 3) * 7}`, weed, 5)) + repeat(4, (i) => oval([70, 88, 178, 206][i]!, [144, 152, 152, 146][i]!, 4, ivory, 3, 2));
  const spade = (x: number, y: number, lean: number) => turned(lean, x, y, limb(`M${x} ${y + 62}V${y - 70}`, "#b98552", 6) + limb(`M${x - 11} ${y - 72}H${x + 11}`, "#b98552", 6) + path(`M${x - 17} ${y + 54}Q${x} ${y + 60} ${x + 17} ${y + 54}V${y + 82}Q${x + 12} ${y + 102} ${x} ${y + 106}Q${x - 12} ${y + 102} ${x - 17} ${y + 82}Z`, "#cfdcf4", 4) + path(`M${x - 13} ${y + 86}Q${x} ${y + 78} ${x + 13} ${y + 86}Q${x + 8} ${y + 98} ${x} ${y + 101}Q${x - 9} ${y + 98} ${x - 13} ${y + 86}Z`, earth, 0));
  const near = strike ? limb("M108 188Q84 196 62 176", limbs, 13) + spade(56, 172, 62) + oval(58, 174, 9, pale, 8, 3) : hurt ? limb("M112 190Q92 214 70 200", limbs, 13) + spade(66, 172, -26) + oval(66, 198, 9, pale, 8, 3) : limb("M106 190Q78 206 52 178", limbs, 13) + spade(46, 142, 0) + oval(47, 176, 9, pale, 8, 3);
  return group("translate(5 -15)", tail) + legs + face + (hurt ? group("translate(4 14) rotate(4 136 160)", hat) : strike ? group("translate(-4 -4) rotate(-6 136 160)", hat) : hat) + near;
};

/** A pillar of wax with an old man's face in it, its hours marked with pins; bowed over its flame to strike. */
const candle: Drawing = (strike, hurt) => {
  const wax = "#f0d59a", worn = "#c9a66f", low = "#8f86a6", cord = "#a8324a";
  const drop = (x: number, y: number, long: number, wide = 8) => path(`M${x - wide * 0.7} ${y}C${x - wide * 0.3} ${y + long * 0.4} ${x - wide * 0.8} ${y + long * 0.8} ${x - wide * 0.7} ${y + long}a${wide * 0.7} ${wide * 0.8} 0 0 0 ${wide * 1.4} 0C${x + wide * 0.8} ${y + long * 0.8} ${x + wide * 0.3} ${y + long * 0.4} ${x + wide * 0.7} ${y}`, wax, 2.6);
  const burning = strike ? path("M126 34Q104 34 84 20Q58 6 22 10Q46 20 58 34Q42 30 30 34Q62 58 98 52Q118 48 126 34Z", "#ff9a3c", 3) + path("M120 36Q92 38 64 24Q78 42 100 44Q114 44 120 36Z", "#fff0bd", 0)
    : hurt ? path("M130 36Q150 34 164 16Q168 34 152 44Q138 50 130 36Z", "#ff9a3c", 3) : path("M128 40Q106 32 116 12Q124 2 122 -10Q146 8 144 26Q142 38 128 40Z", "#ff9a3c", 3) + path("M128 38Q116 32 124 18Q136 24 134 34Z", "#fff0bd", 0);
  const top = path("M84 54Q86 42 128 42Q170 42 172 54L176 106Q174 128 128 130Q82 128 80 106Z", wax, 4) + oval(128, 53, 40, "#ffe9ae", 9, 3) + line("M128 52L132 40", ink, 5) + burning
    + drop(86, 58, 62, 8) + drop(95, 60, 26, 6) + drop(170, 60, 44, 8) + drop(158, 60, 74, 6) + line("M96 70Q104 62 116 70M134 70Q146 62 154 70", worn, 5)
    + eyes(122, 82, 19, 11, "#ffd98a", hurt, strike ? 24 : -10) + (strike || hurt ? "" : path("M88 76Q104 66 118 76L118 82Q104 74 88 82ZM126 76Q142 66 156 76L156 82Q142 74 126 82Z", wax, 2.4)) + path("M118 82Q114 98 112 102Q122 108 130 100Q126 94 126 82Z", worn, 2)
    + (strike ? path("M100 112Q120 102 142 112Q140 134 121 134Q104 134 100 112Z", ink, 3) + path("M106 116Q122 110 136 116Q132 130 121 130Q110 130 106 116Z", "#ff8436", 0) + line("M112 110V132M121 108V134M130 110V132", wax, 4) : hurt ? line("M106 120Q121 110 138 120", ink, 6) : line("M106 116Q121 121 138 115", ink, 5))
    + path("M121 104Q98 104 90 128Q104 118 121 114Q138 118 152 128Q146 104 121 104Z", wax, 3) + repeat(5, i => path(`M${98 + i * 10} ${124 + (i % 2) * 3}Q${102 + i * 10} ${150 + [6, 18, 26, 12, 4][i]!} ${103 + i * 10} ${152 + [6, 20, 30, 14, 4][i]!}Q${108 + i * 10} ${146 + (i % 2) * 6} ${108 + i * 10} ${126 - (i % 2) * 2}Z`, i % 2 ? worn : wax, 2.6));
  return path("M92 246Q128 254 166 246L156 234H100Z", brass, 4) + path("M88 112L90 226H168L170 112Z", low, 4) + path("M92 112L94 222H138L140 112Z", worn, 0) + repeat(4, i => line(`M90 ${148 + i * 20}Q128 ${157 + i * 20} 168 ${148 + i * 20}`, cord, 5))
    + repeat(4, i => line(`M88 ${148 + i * 20}H${i % 2 ? 72 : 64}`, gold, 4) + oval(i % 2 ? 72 : 63, 148 + i * 20, i % 2 ? 5 : 7, gold, i % 2 ? 5 : 7, 2.4)) + pair(path("M148 184q10 -14 16 -4q2 10 -14 12ZM150 194q12 0 9 9q-7 5 -11 -7Z", "#cfd8f3", 2), 148) + line("M148 182v20", ink, 3)
    + path("M52 218Q84 206 128 208Q178 206 206 218Q196 240 128 242Q62 240 52 218Z", brass, 4) + path("M66 214Q90 200 128 204Q172 200 192 214L190 228Q184 238 178 224Q164 218 158 232Q150 244 144 226Q126 218 112 230Q104 242 98 226Q84 220 80 232Q72 238 68 224Z", wax, 3)
    + turned(strike ? -16 : hurt ? 9 : 0, 128, 170, top);
};

export const choir: Readonly<Record<string, Drawing>> = {
  "2_gull": choirGull, wax: acolyte, leech, beadle, stone: gargoyle, effigy, chorister, window, pane, cantor: precentor, bell: greatBell, organ, pipe: pipeEel, organist, verger, ebb, flow, abbot, candle, sexton,
};
