// The foes of the third act, drawn.

import type { Drawing } from "./pencil.ts";
import { LIT, bone, brass, dusk, eye, eyes, gold, group, ink, iron, ivory, lamp, limb, line, moonlit, oval, pair, path, repeat, silver, star, turned } from "./pencil.ts";

const pink = LIT[3], violet = "#7a49c8", pale = "#c79cf2", night = "#0b0920";

const droplet: Drawing = (strike, hurt) =>
  group(hurt ? "translate(0 60) scale(1 .74)" : strike ? "translate(-10 -6)" : "", path("M136 28Q206 112 204 164Q198 232 128 234Q56 232 52 166Q52 126 136 28Z", dusk, 4) + path("M132 48Q176 108 178 160Q174 214 122 218Q66 214 62 166Q66 124 132 48Z", silver, 0) + path("M84 116Q98 92 114 78Q110 104 92 130Z", "#fff", 0)
    + path("M136 32Q120 22 126 6Q134 22 152 18Q148 32 136 32Z", ivory, 3) + eyes(118, 152, 27, 15, moonlit, hurt, -8) + line("M78 128Q86 120 100 122M138 122Q150 120 158 128", violet, 5) + (strike || hurt ? oval(116, 192, 10, ink, hurt ? 6 : 13) + oval(116, 197, 6, pink, hurt ? 2 : 6) : line("M106 190Q116 184 126 190", ink, 5)))
  + (strike || hurt ? oval(24, 118, 10, silver, 10, 3) + oval(226, 96, 9, silver, 9, 3) + oval(222, 198, 11, silver, 11, 3) + oval(34, 208, 7, silver, 7, 3) : oval(28, 182, 9, silver, 9, 3) + oval(222, 132, 7, silver, 7, 3));

/** Hung from a horn of the moon, its arms wound into one thread; struck out, it has let go. */
const moonDrop: Drawing = (strike, hurt) => {
  const thread = strike ? "M124 190Q124 214 104 226T62 240" : hurt ? "M128 190Q142 206 126 222T134 250" : "M128 190Q134 208 128 226T122 252";
  return path("M104 6Q108 34 130 34Q152 32 154 4Q166 44 130 46Q94 44 104 6Z", ivory, 3)
    + turned(strike ? 34 : hurt ? -8 : 0, 128, 40, group(strike ? "translate(16 8) scale(.96)" : "", limb(thread, violet, 9) + `<path d="${thread}" fill="none" stroke="${pale}" stroke-width="8" stroke-dasharray="5 8"/>`
      + oval(strike ? 60 : hurt ? 134 : 122, strike ? 240 : 250, 6, pink, 7, 2)
      + path(hurt ? "M128 48C132 82 218 96 218 144C216 182 172 196 128 196C84 196 40 182 38 144C38 96 124 82 128 48Z" : "M128 46C132 78 210 92 212 142C210 182 170 198 128 198C86 198 46 182 44 142C46 92 124 78 128 46Z", dusk, 4) + line("M56 138Q60 102 104 82M200 146Q196 180 158 188", pale, 5)
      + path("M62 138Q66 112 96 96Q78 120 74 146Q64 150 62 138Z", "#fff", 0) + star(160, 92, 6) + star(178, 118, 4) + star(114, 76, 4)
      + oval(118, 140, 46, "#fff6cf", 46, 0) + oval(124, 136, 44, "#07050f", 44, 0) + oval(150, 112, 7, "#33205e", 6) + oval(100, 106, 5, "#33205e", 4) + oval(152, 160, 6, "#33205e", 5)
      + eyes(118, 138, 19, 14, pink, hurt) + line("M82 118L116 134L154 116", gold, 5)
      + limb("M54 166Q84 196 146 190", violet, 14) + limb("M206 164Q196 194 132 196", pale, 13) + limb("M92 176Q120 196 168 178", violet, 12)))
    + oval(130, strike ? 44 : 46, 8, brass, 4, 3);
};

/** On one leg in the water, shut in its wings; struck out, its neck is straight and its bill is where you are. */
const heron: Drawing = (strike, hurt) => {
  const cloak = path("M172 108Q216 142 226 226L206 206Q186 160 166 124Z", dusk, 4) + path("M176 198L214 246L188 236L166 208Z", night, 4)
    + path("M112 104Q138 76 176 104Q204 146 210 226L196 214L190 230L178 212L170 226L160 204L150 216L142 192Q118 164 112 104Z", dusk, 4) + line("M209 224L196 212L190 228L178 210L170 224L160 202L150 214L143 192", gold, 3.4)
    + path("M112 104Q138 76 176 104Q194 132 200 180L188 170L180 184L168 166L158 180L148 160L138 170Q118 146 112 104Z", violet, 3) + line("M199 178L188 168L180 182L168 164L158 178L148 158L138 168", pale, 3);
  const ruff = path("M104 100Q134 70 172 94Q186 112 184 138L172 126L164 148L152 128L142 156L132 134L120 166L114 140L102 158Q92 124 104 100Z", pale, 4) + line("M118 104Q112 124 114 138M136 98Q130 118 132 132M154 98Q154 114 152 126M168 102Q174 114 172 124", violet, 3);
  const legs = limb("M156 190L162 212L154 254", gold, 7) + limb("M134 184L104 200L124 218M124 218L108 226M124 218L114 234M124 218L126 234", gold, strike ? 5 : 6);
  const head = path("M22 -6Q52 -30 88 -26Q62 -14 36 4Z", gold, 3) + path("M20 2Q50 -14 80 -8Q56 2 30 12Z", violet, 3) + line("M24 4Q66 -4 82 52M22 8Q58 6 70 60", ink, 8) + line("M24 4Q66 -4 82 52M22 8Q58 6 70 60", ivory, 4)
    + turned(strike ? 5 : hurt ? -14 : 2, 0, 4, path("M-6 8L-86 78L10 22Z", "#b8642f", 3)) + path("M-10 -10L-96 72L8 16Z", brass, 4) + line("M-14 0L-78 58", "#ffe6a8", 3)
    + oval(8, 0, 26, night, 20, 4) + path("M-14 6Q0 22 22 14Q6 28 -10 18Z", pale, 0) + eye(-4, 0, 11, pink, hurt, 14) + line("M-24 -12L18 -10", gold, 6);
  return group(strike ? "translate(30 4)" : hurt ? "translate(8 4)" : "", legs + turned(strike ? -14 : hurt ? 5 : 0, 156, 190, cloak)
    + limb(strike ? "M136 116Q104 96 60 108" : hurt ? "M126 108Q104 88 136 80Q158 72 144 46" : "M124 108Q98 88 128 78Q154 70 138 46", "#33205e", 21) + turned(strike ? -14 : hurt ? 5 : 0, 156, 190, ruff)
    + group(strike ? "translate(50 106) rotate(-4) scale(.92)" : hurt ? "translate(134 42) rotate(16)" : "translate(124 40)", head));
};

/** Side on, its one great claw shut before its face, the pearl shining from behind it; struck out, the claw is where you are. */
const blackPearl: Drawing = (strike, hurt) => {
  const legs = (paint: string, at: number, ends: readonly (readonly [number, number, number])[]) => ends.map(([root, knee, foot]) => limb(`M${root} ${166 + at}L${knee} ${138 + at}L${foot} ${196 + at}`, paint, 8) + path(`M${foot - 5} ${188 + at}L${foot + 5} ${190 + at}L${foot + (foot > root ? 5 : -5)} ${218 + at}Z`, gold, 2.4) + oval(knee, 138 + at, 6, gold, 6, 2.4)).join("");
  const stalk = (x: number, y: number, foot: number) => limb(`M${foot} 142L${x + 3} ${y + 8}`, violet, 7) + oval(x, y, 17, night, 15, 3) + eye(x - 4, y + 1, 10, pink, hurt, 10) + line(`M${x - 20} ${y - 6}L${x + 14} ${y - 17}`, gold, 5);
  const claw = turned(hurt ? 22 : 6, 58, 128, path("M44 128Q74 124 82 88Q82 64 60 42Q62 66 52 88Q46 106 36 118Z", violet, 4) + line("M74 92Q76 72 66 56", gold, 4) + path("M53 90l-9 -1l6 -7zM58 74l-9 -1l7 -6z", ivory, 1.4))
    + path("M50 178Q18 172 10 134Q4 100 18 74Q30 50 52 40Q36 70 38 94Q42 112 58 120Q80 132 74 158Q68 178 50 178Z", dusk, 4) + path("M46 170Q24 160 18 130Q12 104 22 82Q26 112 44 126Q62 138 46 170Z", violet, 0) + line("M20 116Q16 88 34 60", gold, 4)
    + path("M38 92l10 1l-9 7zM36 76l10 1l-8 7z", ivory, 1.4) + oval(58, 128, 8, gold, 8, 3) + oval(58, 128, 3.6, pink) + path("M34 170L70 172L66 186L38 184Z", brass, 3);
  return group(hurt ? "translate(8 6)" : strike ? "translate(30 0) scale(.94)" : "", legs(dusk, -8, [[130, 118, 112], [168, 170, 176], [204, 218, 226]])
    + `<circle cx="96" cy="112" r="52" fill="${pale}" opacity=".22"/><circle cx="96" cy="112" r="42" fill="${pale}" opacity=".3"/>` + oval(96, 112, 32, "#5a259c", 32, 3) + path("M66 104Q72 82 96 82Q120 82 126 104Q122 124 96 122Q70 122 66 104Z", "#f2c4ff", 0) + oval(104, 94, 8, "#fff", 5)
    + stalk(150, hurt ? 84 : 72, 158) + stalk(112, hurt ? 80 : 66, 134)
    + path("M106 162Q112 124 166 120Q222 122 240 160Q236 184 174 188Q118 186 106 162Z", dusk, 4) + path("M112 156Q122 130 166 127Q210 128 228 152Q170 164 112 156Z", violet, 0) + line("M108 164Q170 180 238 162", gold, 5)
    + repeat(4, i => path(`M${142 + i * 20} ${125 + Math.abs(i - 1) * 2}l8 -${18 - i * 2}l7 ${19 - i}z`, i % 2 ? violet : dusk, 2.6)) + legs(violet, 4, [[122, 104, 92], [152, 146, 140], [184, 188, 190], [212, 230, 240]])
    + limb(strike ? "M150 182Q130 188 112 168" : "M122 178Q92 200 56 186", dusk, 15) + (strike ? group("translate(58 -14) rotate(-74 54 180) translate(8 27) scale(.85)", claw) : claw));
};

const angler: Drawing = (strike, hurt) => {
  const open = strike ? 30 : hurt ? 0 : 14;
  return path("M206 126L246 82Q238 128 248 176L206 144Z", dusk, 4) + line("M212 130L238 100M212 138L238 160", pale, 3) + path("M128 62Q136 30 160 34L158 52L182 48L180 70L202 74L196 96Z", dusk, 4)
    + turned(-open * 0.6, 190, 132, path("M20 158Q28 236 118 236Q196 232 214 140Q206 128 190 134Q130 176 20 158Z", dusk, 4) + path("M30 162Q130 180 194 138L188 156Q126 206 40 186Z", "#b03a6c", 0) + line("M20 158Q124 180 200 134", violet, 8))
    + turned(open * 0.35, 190, 132, path("M24 134Q34 52 130 50Q210 56 220 132Q210 146 190 138Q120 166 24 134Z", dusk, 4) + line("M48 98Q70 70 112 64", pale, 5) + line("M24 134Q120 164 198 136", violet, 8)
      + repeat(8, i => path(`M${32 + i * 18} ${140 + Math.sin((i + 1) * 0.42) * 9}l5 ${18 + (i % 3) * 7}l7 ${-17 - (i % 3) * 7}z`, silver, 2)) + eye(112, 90, 13, moonlit, hurt, 18) + line("M88 70L132 82", violet, 7)
      + repeat(3, i => oval(158 + i * 14, 88 + i * 8, 4, pink)))
    + turned(-open * 0.6, 190, 132, repeat(8, i => path(`M${26 + i * 19} ${162 + Math.sin((i + 1) * 0.42) * 7}l8 ${-24 - ((i * 2) % 3) * 9}l5 ${25 + ((i * 2) % 3) * 9}z`, silver, 2)))
    + path("M160 176Q192 168 206 196Q190 200 186 214Q170 206 152 208Z", dusk, 4) + line(strike ? "M118 54Q104 8 62 22Q42 30 38 46" : "M118 54Q98 2 56 14Q30 22 28 44", ink, 9) + line(strike ? "M118 54Q104 8 62 22Q42 30 38 46" : "M118 54Q98 2 56 14Q30 22 28 44", gold, 4)
    + group(strike ? "translate(10 2)" : "", oval(28, 60, strike ? 30 : 24, "#ffd977", undefined, 0).replace("/>", ' opacity=".35"/>') + path("M18 48L28 38L38 48Z", brass, 3) + oval(28, 61, 13, lamp, 14, 3));
};

const gloam: Drawing = (strike, hurt) =>
  path("M92 84Q58 160 44 226L62 214L72 240L90 218L104 244L122 220L138 244L152 218L170 240L182 214L206 224Q190 156 160 84Z", night, 4) + star(126, 144, 9) + star(118, 182, 13) + star(134, 208, 8) + star(130, 116, 6)
  + path(strike ? "M100 80Q66 160 60 226L74 212L88 236L104 214L120 236Q126 150 124 84Z" : "M98 80Q58 160 42 226L58 212L68 238L82 214L96 232Q108 150 122 84Z", dusk, 4) + path(strike ? "M156 80Q186 160 196 226L182 212L168 236L152 214L132 236Q128 150 130 84Z" : "M156 80Q192 160 210 226L196 212L184 238L170 214L158 232Q144 150 132 84Z", dusk, 4) + line("M88 116Q70 170 62 208M104 116Q92 170 84 206M166 116Q184 170 192 208M150 116Q164 170 170 206", pale, 3)
  + pair(limb(strike ? "M92 98Q56 110 70 150Q88 176 112 178" : hurt ? "M92 98Q42 90 36 34" : "M92 98Q36 96 30 156", "#5b34a4", 12) + repeat(4, i => limb(strike ? `M110 176q14 ${-4 + i * 6} 24 ${2 + i * 9}` : hurt ? `M${30 + i * 5} 34q${-8 + i * 5} -8 ${-6 + i * 5} -20` : `M${24 + i * 5} 156q${-8 + i * 5} 14 ${-7 + i * 5} 32`, pale, 3)))
  + path("M80 88Q70 48 120 30Q138 8 152 14Q146 26 152 40Q184 62 174 92Q128 116 80 88Z", dusk, 4) + path("M92 84Q90 52 126 48Q162 52 162 84Q128 102 92 84Z", night, 3) + eyes(126, 74, 16, strike ? 11 : 9, moonlit, hurt, strike ? 24 : -10) + line("M100 44Q112 34 128 30", pale, 4);

const urchin: Drawing = (strike, hurt) => {
  const long = strike || hurt ? 1 : 0.86;
  return repeat(36, i => { const r = (i % 2 ? 98 : 122) * long, a = i * 10; return turned(a, 128, 128, path(`M121 74L128 ${128 - r}L135 74Z`, i % 2 ? iron : dusk, 2.4) + path(`M125.6 ${128 - r * 0.76}L128 ${128 - r}L130.4 ${128 - r * 0.76}Z`, "#f0f5ff", 0)); })
    + oval(128, 128, 62, iron, 62, 4) + repeat(12, i => turned(i * 30, 128, 128, oval(128, 74, 5, pale))) + eyes(128, 112, 24, strike ? 15 : 13, pink, hurt, 24)
    + repeat(5, i => turned(i * 72, 128, 152, path(`M121 ${strike ? 146 : 150}Q128 ${strike ? 116 : 122} 135 ${strike ? 146 : 150}L128 ${strike ? 148 : 153}Z`, brass, 3))) + (strike ? oval(128, 152, 7, "#e0489a") : "") + line("M88 92Q104 74 128 70", "#a9b4e0", 4);
};

const deadweight: Drawing = (strike, hurt) =>
  group(strike ? "translate(0 8)" : "", path("M116 96H140L144 206H112Z", iron, 4) + path("M34 150Q44 228 128 234Q212 228 222 150L204 158Q190 202 128 206Q66 202 52 158Z", iron, 4) + path("M114 230L128 250L142 230Z", iron, 3)
    + pair(path("M44 116L74 160L50 166L40 178L16 152Z", iron, 4) + line("M44 124L46 164", "#9a98c8", 3) + oval(66, 104, 10, iron, 10, 4)) + path("M66 96H190V112H66Z", iron, 4) + path("M112 90H144V120H112Z", iron, 4) + line("M76 100H180", "#9a98c8", 3)
    + repeat(9, i => oval(62 + i * 16.5, 192 + Math.sin((i / 8) * 3.14) * 22, 5, silver, 4, 2)) + repeat(7, i => line(`M${78 + i * 17} 112q${i % 2 ? 9 : -9} 14 0 26q${i % 2 ? -8 : 8} 10 0 ${10 + (i % 3) * 8}`, i % 3 ? "#a457d8" : "#5b2f9e", 6)))
  + limb(hurt ? "M128 88Q140 78 150 70" : strike ? "M128 96Q122 88 118 78" : "M128 88Q116 80 112 70", "#8f8cc0", 6) + turned(hurt ? 24 : 0, 110, 42, group(hurt ? "translate(44 4)" : strike ? "translate(4 6)" : "", oval(108, 42, 37, iron, 37, 4) + oval(108, 42, 26, ink) + repeat(6, i => turned(-60 + i * 34, 108, 42, oval(108, 11, 4, silver, 4, 2))) + (hurt ? line("M88 42Q108 54 128 42", gold, 6) : oval(108, 44, 21, gold, strike ? 21 : 17) + oval(102, 44, 5, ink, strike ? 15 : 13) + oval(98, 37, 3.5, "#fff") + path("M84 34Q108 18 132 34L130 26Q108 10 86 26Z", iron, 3))));

const lamprey: Drawing = (strike, hurt) => {
  const neck = strike ? "M176 196Q216 140 170 100Q136 76 96 92" : hurt ? "M150 196Q206 172 210 120Q208 74 170 60" : "M160 196Q214 150 192 92Q170 46 124 56", gills = strike ? [[186, 176], [195, 154], [190, 130], [174, 112], [152, 100]] : hurt ? [[178, 182], [196, 162], [206, 140], [208, 116], [200, 92]] : [[184, 176], [196, 154], [199, 130], [194, 106], [180, 84]], at = strike ? [74, 100, -12] : hurt ? [146, 62, 24] : [92, 74, -14];
  return path("M36 200Q30 176 14 168Q36 160 52 184Z", dusk, 4) + path("M30 206Q34 172 128 170Q226 172 232 208Q226 244 128 246Q34 244 30 206Z", dusk, 4) + path("M66 200Q76 186 128 184Q186 186 194 202Q160 212 128 212Q86 212 66 200Z", night, 0) + line("M46 218Q84 236 150 234", pale, 4)
    + repeat(5, i => { const [x, y] = gills[i]!; return turned(i * (hurt ? -8 : -14), x!, y!, path(`M${x! + 16} ${y! - 10}q18 2 14 20h-14z`, "#b46cf0", 3)); }) + limb(neck, "#5a34a8", 40) + line(neck, violet, 16)
    + gills.map(([x, y]) => oval(x!, y!, 8, strike ? lamp : "#4d4128", 8, 0) + `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${gold}" stroke-width="3"/>`).join("")
    + turned(at[2]!, at[0]!, at[1]!, path(`M${at[0]! + 54} ${at[1]! - 26}Q${at[0]! + 20} ${at[1]! - 54} ${at[0]! - 8} ${at[1]! - 44}V${at[1]! + 44}Q${at[0]! + 30} ${at[1]! + 44} ${at[0]! + 54} ${at[1]! + 22}Z`, dusk, 4) + oval(at[0]! - 8, at[1]!, 33, "#d678b4", 46, 4) + oval(at[0]! - 10, at[1]!, 25, "#5e1840", 37, 3)
      + repeat(12, i => turned(i * 30, at[0]! - 10, at[1]!, path(`M${at[0]! - 15} ${at[1]! - 33}h10l-5 ${strike ? 19 : 15}z`, "#fff", 1.5))) + repeat(6, i => turned(i * 60 + 15, at[0]! - 10, at[1]!, path(`M${at[0]! - 13} ${at[1]! - 15}h7l-3 10z`, "#dfe7fb", 1))) + eye(at[0]! + 32, at[1]! - 26, 9, moonlit, hurt, 12));
};

const dial: Drawing = (strike, hurt) =>
  repeat(4, i => turned(i * 90 + 45, 128, 128, path("M118 42L128 18L138 42Z", brass, 3))) + repeat(4, i => turned(i * 90, 128, 128, path("M110 40L128 0L146 40Z", silver, 4) + oval(128, 28, 6, i === (strike ? 2 : 0) ? lamp : "#4d4128", 9, 3) + pair(path("M108 42Q94 40 90 22Q104 28 116 34Z", silver, 3))))
  + oval(128, 128, 92, silver, 92, 4) + oval(128, 128, 78, brass, 78, 3) + oval(128, 128, 73, "#120d2c", 73, 2) + repeat(12, i => turned(i * 30, 128, 128, line("M128 60V70", gold, 4)))
  + ([[88, 90], [104, 76], [168, 92], [176, 108], [84, 160], [98, 176], [160, 172]] as const).map(([x, y], i) => star(x, y, i % 2 ? 6 : 9)).join("") + line("M88 90L104 76M168 92L176 108M84 160L98 176", "#5d6a90", 2)
  + turned(strike ? 180 : hurt ? 40 : 0, 128, 128, path("M116 108L128 50L140 108Z", brass, 3) + path("M123 146H133L131 176H125Z", brass, 3) + path("M114 186Q128 164 142 186Q128 178 114 186Z", brass, 2))
  + oval(128, 128, 34, brass, 34, 4) + oval(128, 128, 27, ink, 27) + (hurt ? line("M106 130Q128 140 150 130", moonlit, 5) : path("M102 128Q128 100 154 128Q128 154 102 128Z", moonlit, 2) + oval(127, 128, 11, violet, 11, 2) + oval(127, 128, 6, ink) + oval(123, 124, 2.5, "#fff") + path("M100 126Q128 94 156 126Q128 108 100 126Z", dusk, 2));

const mourner: Drawing = (strike, hurt) => {
  const face = strike ? "#ffffff" : "#d5e0f8";
  return path("M170 66Q220 120 232 214Q206 206 190 178Q168 130 158 78Z", dusk, 4) + line("M180 88Q208 140 216 196M172 96Q194 144 202 188", pale, 3)
    + path("M112 128Q84 190 66 236Q90 246 112 236Q136 248 160 236Q190 248 226 238Q190 184 168 126Z", dusk, 4) + line("M92 190Q136 204 190 188M80 214Q138 228 204 212", silver, 4) + line("M116 140Q100 190 92 226M140 140V232M160 140Q174 190 188 228", night, 4)
    + turned(strike ? -8 : hurt ? 18 : 8, 140, 124, path("M96 122Q136 98 180 122L186 150Q140 172 98 148Z", dusk, 4) + path("M156 124Q92 118 82 92Q74 36 128 16Q190 12 198 66Q196 112 156 124Z", night, 4) + repeat(7, i => star(88 + i * 18, [54, 32, 18, 10, 14, 30, 58][i]!, i === 3 ? 15 : 9, i === 3 ? "#fffde7" : "#b9c8ea"))
      + path("M126 30Q184 28 184 74Q178 118 122 120Q128 112 120 108L112 104L118 100L110 95L118 90L100 80L118 66Q126 48 126 30Z", face, 4) + path("M150 38Q172 48 170 76Q166 100 146 110Q176 104 178 74Q176 46 150 38Z", "#93a5d6", 0) + (hurt ? line("M122 74L138 80L122 84", ink, 4) : strike ? oval(134, 74, 12, ink, 8) + oval(132, 74, 8, "#fff6cf", 5) + oval(129, 74, 2, ink, 5) : line("M122 76Q134 84 146 76", ink, 4) + line("M126 80l-3 7M134 82v7", ink, 2)) + line("M118 62Q132 54 148 62", ink, 3) + path("M130 90q-6 10 0 13q7 -3 0 -13z", "#8fe0ff", 1.5)
      + (strike ? line("M84 46Q104 50 126 34", silver, 5) : repeat(5, i => repeat(6, k => oval(90 + i * 11, 50 - i * 3 + k * 12, k === 5 ? 4 : 3, k === 5 ? "#dfe8fb" : k % 3 === 2 ? pale : "#2a2140", undefined, 1.5)))))
    + limb(strike ? "M128 146Q84 130 48 92" : hurt ? "M128 146Q92 150 70 122" : "M130 148Q96 176 70 158", "#5a34a8", 17) + path(strike ? "M54 84L118 134Q92 176 88 232Q66 180 42 104Z" : "M66 150L128 156Q112 200 104 240Q80 206 60 168Z", dusk, 4) + repeat(4, i => limb(strike ? `M46 ${88 + i * 4}l-16 ${-14 + i * 6}` : `M66 ${152 + i * 4}l-20 ${-8 + i * 6}`, "#dfe8fb", 3));
};

/** Its shell winds in on itself: a place on it, `a` round from its mouth, `q` from the inner edge of the tube (-1) to the outer. */
const wound = (a: number, q: number): string => { const r = 62 * Math.exp(-0.158 * a) * (1 + 0.5 * q), at = a - 1.75; return `${(164 + r * Math.cos(at)).toFixed(1)} ${(100 - r * Math.sin(at)).toFixed(1)}`; };
const winding = (from: number, to: number, q: number, n = 40) => Array.from({ length: n + 1 }, (_, i) => wound(from + ((to - from) * i) / n, q)).join("L");
const nautilus: Drawing = (strike, hurt) => {
  const room = (i: number) => 0.66 + i * 0.62, door = hurt ? -74 : strike ? 16 : 0;
  const arms = (n: number, from: number) => repeat(n, i => { const y = 150 + (i + from) * 9, far = 26 + ((i * 3) % 4) * 7; return limb(strike ? `M88 ${y}Q56 ${y - 6 + i * 3} ${far - 22} ${y - 10 + i * 6}` : `M90 ${y}Q62 ${y - 12 + i * 4} ${far + 8} ${y - 4 + i * 7}Q${far - 6} ${y + 6 + i * 8} ${far + 4} ${y + 20 + i * 7}`, i % 2 ? "#b45f9f" : "#e2a3c4", 6); });
  return group("translate(-14 14) scale(1.08)", repeat(3, i => path(`M${186 + i * 12} ${186 - i * 9}q8 18 ${i % 2 ? -4 : 4} 34q-14 -10 -14 -30z`, "url(#weed)", 2))
    + (hurt ? "" : arms(3, -1) + path("M126 124Q92 126 76 146Q70 170 90 184Q116 200 146 196Z", "#6e357c", 4) + path("M112 182L78 206L92 220L132 200Z", "#a65a9c", 3) + turned(35, 85, 213, oval(85, 213, 6, ink, 11)))
    + path(`M${winding(0, 6.5, 1)}L${wound(0, 1)}Z`, ivory, 4) + path(`M${winding(6.2, 11.5, 1)}`, "none", 3)
    + repeat(9, i => path(`M${wound(room(i) + 0.12, 0.98)}L${wound(room(i) + 0.03, 0.3)}L${wound(room(i) - 0.14, 0.98)}Z`, "#8a4bb0", 0) + line(`M${wound(room(i), 0.95)}Q${wound(room(i) + 0.12, 0)} ${wound(room(i), -0.8)}`, "#a15133", 3))
    + repeat(8, i => { const a = room(i) + 0.31, w = 0.21; return path(`M${wound(a - w, 0.5)}Q${wound(a, 0.74)} ${wound(a + w, 0.5)}L${wound(a + w * 1.1, -0.36)}Q${wound(a, -0.6)} ${wound(a - w * 0.9, -0.36)}Z`, hurt && i === 0 ? lamp : "#4d4128", 5) + path(`M${wound(a - w, 0.5)}Q${wound(a, 0.74)} ${wound(a + w, 0.5)}L${wound(a + w * 1.1, -0.36)}Q${wound(a, -0.6)} ${wound(a - w * 0.9, -0.36)}Z`, "none", 2.4, gold) + line(`M${wound(a, 0.6)}L${wound(a, -0.46)}`, gold, 2); })
    + oval(164, 100, 7, brass, 7, 3) + path(`M${wound(-0.04, 1.06)}Q134 156 ${wound(-0.02, -1.02)}`, "none", 11) + line(`M${wound(-0.04, 1.06)}Q134 156 ${wound(-0.02, -1.02)}`, gold, 6)
    + (hurt ? "" : oval(112, 158, 21, "#9d4f96", 21, 4) + oval(112, 158, 14, "#ffd07a", strike ? 14 : 12) + oval(109, 156, 5, ink, 5) + path("M106 157H112L113 169H107Z", ink, 0) + oval(105, 151, 2.6, "#fff") + path(strike ? "M90 152Q108 130 134 150Q112 142 90 152Z" : "M90 156Q108 130 134 154Q112 148 90 156Z", "#6e357c", 3) + arms(4, 0.5))
    + turned(door, 146, 128, path("M152 132Q142 104 108 108Q80 114 70 136Q110 142 152 132Z", dusk, 4) + line("M70 137Q110 143 152 133", gold, 5) + repeat(5, i => oval(86 + i * 13, 128 + (i % 4 === 0 ? 1 : 2), 2.4, gold))));
};

/** A moon lying in the sea up to its lip, a piece out of its crown, and the water climbing to it. Its eyes are two of its craters. */
const fallenMoon: Drawing = (strike, hurt) => {
  const day = "#d5e2f8", worn = "#a9b9e0", night = "#4a4f86", far = "#2c2f60", sea = "#24468c", foam = "#e6f3ff";
  const disc = "M20 206Q6 128 62 78Q92 54 124 54L142 70L164 62L186 84Q236 122 228 206Z";
  const pock = (x: number, y: number, r: number, k: number, dark: string, rim: string) => oval(x, y, r, dark, r * k) + line(`M${x - r} ${y}A${r} ${r * k} 0 0 0 ${x + r} ${y}`, rim, 3);
  const socket = (x: number, y: number, side: number) => oval(x, y, 27, side < 0 ? worn : night, 21) + oval(x, y + 2, 19, ink, 14) + (hurt ? line(`M${x - 11} ${y - 3}L${x + 9} ${y + 3}L${x - 11} ${y + 9}`, day, 4) : oval(x - 3, y + 3, 9, "#eef5ff", 10) + oval(x - 5, y + 3, 3, ink, 6) + path(strike ? `M${x - 21} ${y - 8}Q${x} ${y - 23} ${x + 21} ${y - 8}Q${x} ${y - 9} ${x - 21} ${y - 8}Z` : `M${x - 21} ${y + 1}Q${x - 17} ${y - 17} ${x} ${y - 17}Q${x + 17} ${y - 17} ${x + 21} ${y + 1}Q${x} ${y - 5} ${x - 21} ${y + 1}Z`, side < 0 ? day : worn, 3));
  const face = socket(66, 126, -1) + socket(128, 128, 1) + path("M92 104Q86 138 76 158Q84 168 102 162Q98 136 104 106Z", day, 0) + line("M88 118Q86 142 76 158Q84 167 100 161", ink, 4)
    + (strike ? path("M68 186Q88 172 116 184Q112 202 90 202Q72 200 68 186Z", ink, 3) : line(hurt ? "M70 192Q88 178 114 190" : "M64 190Q90 176 120 188", ink, 6)) + line("M58 144Q52 164 56 190", foam, 3);
  const moon = path(disc, worn, 0) + path("M20 206Q6 128 62 78Q92 54 124 54Q152 108 138 206Z", day, 0) + path("M124 54L142 70L164 62L186 84L166 100L138 92Z", "#8fa2d8", 0) + path("M166 100L186 84Q236 122 228 206H142Q174 160 166 100Z", night, 0)
    + pock(98, 78, 15, 0.62, worn, "#ffffff") + pock(36, 162, 10, 1.1, worn, "#ffffff") + pock(196, 134, 17, 1.05, far, "#7d86c4") + pock(176, 176, 11, 0.8, far, "#7d86c4") + pock(212, 176, 8, 1, far, "#7d86c4") + face + line(disc, ink, 5) + line("M142 70L138 92L150 108L144 118", ink, 3);
  const piece = turned(hurt ? 22 : strike ? -10 : 4, 158, 30, path("M124 40Q134 16 162 12Q188 16 196 36L178 46L166 40L150 50L140 42Z", day, 4) + pock(160, 26, 9, 0.6, worn, "#ffffff")) + path("M196 60l8 -4l5 7l-8 5zM118 26l7 -3l3 7l-7 3z", worn, 2.5);
  const tongues = path(`M0 246Q16 236 18 196Q26 172 30 200Q34 226 50 220Q58 214 64 ${strike ? 192 : 208}Q72 216 84 214Q112 208 132 216Q146 214 152 ${strike ? 180 : 198}Q160 216 176 212Q186 202 192 176Q200 196 206 214Q216 206 222 ${strike ? 158 : 178}Q232 214 256 246Z`, sea, 4) + line(`M10 232Q17 220 19 196Q26 174 30 200Q34 226 50 220M132 216Q146 214 152 ${strike ? 180 : 198}Q160 216 176 212Q186 202 192 176Q200 196 206 214Q216 206 222 ${strike ? 158 : 178}Q230 204 240 222`, foam, 4) + line("M64 232Q90 224 118 232M136 238Q160 230 186 236", "#5f8fd8", 3);
  const card = (x: number, y: number, lean: number) => turned(lean, x, y, path(`M${x - 9} ${y - 12}h18v24h-18Z`, ivory, 3) + path(`M${x - 6} ${y - 9}h12v13h-12Z`, "#26479c", 0) + oval(x + 1, y - 3, 3, lamp));
  return (hurt ? group("translate(5 7) rotate(5 128 206)", moon) : strike ? group("translate(-3 -8)", moon) : moon) + piece + tongues + card(24, 60, -16) + card(232, 88, 14) + path("M212 40h20q-3 9 -10 9q-7 0 -10 -9ZM218 40v-9h8v9Z", ivory, 2.5) + path("M222 14q-6 9 0 15q6 -6 0 -15Z", lamp, 2);
};

const ring: Drawing = (strike, hurt) =>
  repeat(24, i => turned(i * 15 + (strike ? 7 : 0), 128, 128, path(`M122 38L128 ${i % 3 === 0 ? (strike || hurt ? 0 : 10) : i % 3 === 1 ? 24 : 18}L134 38L128 44Z`, silver, 2)))
  + oval(128, 128, 84, "#dbe6ff", 84, 3) + oval(128, 128, 79, "#ffffff", 79, 0) + oval(128, 128, 73, "#07060f", 73, 2)
  + (hurt ? line("M84 132Q122 142 160 130", moonlit, 6) : path("M76 132Q120 110 172 130Q124 150 76 132Z", moonlit, 2) + oval(112, 131, 5, ink, strike ? 11 : 9) + line("M80 116Q122 96 172 114", "#ffffff", 5))
  + group(`translate(66 66) scale(${strike ? 1.5 : 1})`, star(0, 0, strike ? 34 : 44, "#ffffff") + path("M-18 -12L-8 -22H10L20 -12L1 20Z", "#a9c8ff", 3) + path("M-18 -12H20M-8 -22L-4 -12L1 20L8 -12L10 -22", "none", 2, "#ffffff") + path("M-8 -22H10L8 -12H-4Z", "#eaf3ff", 1.5));

const totality: Drawing = (strike, hurt) =>
  repeat(24, i => { const a = i * 15, r = [122, 102, 114, 98][i % 4]! * (hurt ? 0.94 : 1); return turned(a, 128, 128, path(`M112 58Q124 ${128 - r * 0.8} ${i % 2 ? 122 : 134} ${128 - r}Q136 ${128 - r * 0.8} 146 58Z`, dusk, 2.4)); })
  + oval(128, 128, 88, "#07060d", 88, 4) + `<circle cx="134" cy="124" r="66" fill="none" stroke="#1d1836" stroke-width="4"/><circle cx="138" cy="121" r="43" fill="none" stroke="#1d1836" stroke-width="4"/>` + line("M56 98Q74 58 116 46", "#3a2f66", 5)
  + pair(path(hurt ? "M80 116L112 124L80 120Z" : strike ? "M68 102L116 126L98 130Q78 122 68 102Z" : "M72 110L114 124L96 126Q80 122 72 110Z", "#eadcff", 0), 124);

const lastDark: Drawing = (strike, hurt) =>
  path("M128 56Q74 50 54 78L46 64L36 98L22 92L6 160L24 152L30 176L50 164L60 194L80 178L96 208L114 188L130 214L146 188L162 208L178 178L198 194L206 164L226 176L232 152L250 160L234 92L220 98L210 64L202 78Q182 50 128 56Z", "#16104a", 4) + line("M54 78L46 64L36 98L22 92L6 160M202 78L210 64L220 98L234 92L250 160", "#6f7ee0", 3)
  + ([[70, 104, 12], [92, 132, 9], [76, 150, 14], [108, 156, 8], [186, 106, 13], [164, 136, 9], [180, 154, 12], [148, 166, 10], [128, 184, 9], [52, 126, 8], [206, 134, 8], [128, 144, 13]] as const).map(([x, y, r], i) => (hurt && i % 2 ? "" : star(x, y, r, i % 3 === 0 ? "#ffdfa0" : i % 3 === 1 ? "#eef3ff" : "#c9a6ff"))).join("")
  + (hurt ? path("M104 128L118 116L132 122L148 114L152 134L164 146L148 156L142 174L126 164L108 170L108 150L96 142Z", "#fff0b0", 5, "#ff9a3c") : "")
  + `<path d="M84 62A46 46 0 0 1 116 16M140 14A46 46 0 0 1 172 48" fill="none" stroke="#b9c8ea" stroke-width="5"/>`
  + turned(strike ? -10 : 0, 128, 70, pair(path("M96 54L70 34L92 44L88 14L108 38L116 22L122 42Z", dusk, 3)) + path("M84 66Q88 32 128 32Q168 32 172 66Q164 100 128 116Q92 100 84 66Z", dusk, 4) + eyes(128, 70, 21, strike ? 15 : 13, moonlit, hurt, 16))
  + pair(limb(hurt ? "M62 104Q30 92 26 66" : strike ? "M62 104Q24 130 26 166" : "M62 104Q22 116 34 158", "#4b34b4", 17) + repeat(5, i => { const [x, y, up] = hurt ? [26, 58, -1] : strike ? [26, 176, 1] : [34, 170, 1], fx = x + (i - 2) * 9; return limb(`M${x + (i - 2) * 5} ${y}L${fx} ${y + up * 30}`, "#5d43c4", 6) + path(`M${fx - 4} ${y + up * 30}L${fx + (i - 2)} ${y + up * 54}L${fx + 4} ${y + up * 30}Z`, silver, 2); }) + oval(hurt ? 26 : strike ? 26 : 34, hurt ? 60 : strike ? 172 : 166, 17, "#4b34b4", 13, 4));

// ---- The Dead Light, in and out of its tower ----

const legs = (y: number, foot: number) => pair(repeat(3, i => limb(`M${94 - i * 6} ${y}Q${72 - i * 16} ${y - 28 + i * 4} ${56 - i * 17} ${y - 4 + i * 3}`, "#7a49c8", 8) + limb(`M${56 - i * 17} ${y - 4 + i * 3}L${62 - i * 24} ${foot - i * 5}`, "#5a34a8", 4) + oval(56 - i * 17, y - 4 + i * 3, 6, gold, 6, 3)));
const claw = (x: number, y: number, size: number, turn: number, open: number) => group(`translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  turned(-open, -8, 6, path("M4 2Q-14 22 -52 22Q-74 14 -82 0Q-60 8 -40 4Q-20 0 -4 -6Z", iron, 4) + repeat(4, i => oval(-30 - i * 9, 5 + i * 1, 4, ivory, 4.6, 2)))
  + path("M8 6Q-8 -44 -52 -34Q-82 -26 -92 6Q-70 -8 -46 -4Q-26 2 -12 12Z", iron, 4) + repeat(4, i => oval(-34 - i * 10, -5 + i * 1.6, 4, ivory, 4.6, 2)) + line("M-6 -20Q-24 -34 -48 -28", "#a5a2d6", 4) + repeat(4, i => path(`M${-10 - i * 13} ${-28 - Math.sin(i + 0.6) * 5}l-5 -11l12 6z`, iron, 2)) + oval(6, 4, 9, brass, 9, 3));
const crabFace = (y: number, hurt: boolean, size: number, fear: boolean) => path(`M66 ${y + 14}Q70 ${y - 22} 128 ${y - 24}Q186 ${y - 22} 190 ${y + 14}Q180 ${y + 48} 128 ${y + 50}Q76 ${y + 48} 66 ${y + 14}Z`, iron, 4) + line(`M66 ${y + 14}Q128 ${y + 30} 190 ${y + 14}`, ink, 4) + line(`M88 ${y - 6}Q104 ${y - 16} 126 ${y - 16}`, "#a5a2d6", 4)
  + repeat(6, i => limb(`M${108 + i * 8} ${y + 24}q${i < 3 ? -4 : 4} 12 ${i < 3 ? 1 : -1} 18`, i % 2 ? "#7a49c8" : "#9a63dc", 4))
  + [-1, 1].map(s => { const x = 128 + s * 25, top = y - 40 - (size - 14) * 1.4 + (hurt ? 14 : 0); return limb(`M${128 + s * 18} ${y - 12}L${x} ${top}`, violet, 8) + oval(x, top, size * 1.35, iron, size * 1.35, 4) + (hurt ? line(`M${x - size * 0.8} ${top - size * 0.4}L${x + size * 0.5} ${top}L${x - size * 0.8} ${top + size * 0.4}`, moonlit, 4) : oval(x - 1, top + 1, size, moonlit, size) + oval(x - (fear ? 1 : 5), top + 1, fear ? size * 0.22 : size * 0.32, ink, fear ? size * 0.32 : size * 0.64) + (fear ? "" : path(`M${x - size * 1.3} ${top - 1}A${size * 1.3} ${size * 1.3} 0 0 1 ${x + size * 1.3} ${top - 1}Q${x} ${top - size * 0.7} ${x - size * 1.3} ${top - 1}Z`, iron, 3))); }).join("")
  + line(`M116 ${y - 14}Q86 ${y - 60} 30 ${y - 34}M142 ${y - 14}Q120 ${y - 74} 62 ${y - 78}`, violet, 3);
const tower = (lit: boolean, strike: boolean) => path("M96 174L108 64H160L172 174Q134 188 96 174Z", bone, 4) + path("M103 112L107 86H161L165 112Q134 122 103 112Z", violet, 3) + path("M88 170H180L186 186H82Z", iron, 4) + path("M122 174V156Q132 142 142 156V174Z", ink, 2) + oval(122, 76, 5, ink, 7, 2) + oval(148, 130, 5, ink, 7, 2) + line("M160 68L152 86L162 102L150 118L160 140M150 118L138 126", ink, 4)
  + (lit ? path("M108 134L118 128L124 140L112 146Z", lamp, 3) + path("M140 96L152 92L154 104Z", lamp, 3) : repeat(4, i => path(`M${110 + (i % 2) * 24} ${76 + i * 22}h20v12h-20z`, bone, 3))) + path("M96 52H172V64H96Z", iron, 4) + repeat(6, i => line(`M${100 + i * 13.6} 38V54`, "#b9c8ea", 3)) + line("M96 38H172", "#b9c8ea", 4)
  + path("M112 24H156V52H112Z", lit ? lamp : "#14122a", 3) + line("M127 24V52M141 24V52", ink, 3) + (lit ? path("M104 26L112 4L122 16L134 -2L142 14L152 6L164 26Z", iron, 3) + star(134, 36, strike ? 40 : 26) : line("M116 28L124 38L118 48", "#8fa6e8", 2) + path("M102 26Q114 8 130 4H138Q154 8 166 26Z", iron, 4) + oval(134, 0, 6, brass, 6, 3));

const deadLight: Drawing = (strike, hurt) => group("translate(4 8)", legs(196, 244) + group(`translate(${hurt ? 40 : 30} 4) rotate(${strike ? 2 : hurt ? 22 : 13} 134 178) scale(.96)`, tower(false, strike)) + crabFace(196, hurt, 14, false) + claw(214, 200, 0.42, 160, 14) + claw(62, strike ? 190 : 178, 0.62, strike ? -14 : hurt ? 34 : -2, strike ? 4 : 18)
  + (hurt ? path("M196 40l16 -6l6 14l-15 7zM214 78l12 2l-2 12l-13 -3z", bone, 3) : ""));
const keeper: Drawing = (strike, hurt) => group("translate(0 4)", path("M148 190Q222 206 236 142Q240 78 188 74Q148 78 154 116Q176 104 186 122Q190 146 150 146Z", "url(#soft)", 4) + line("M164 196Q166 170 160 148M190 192Q188 160 178 146M214 176Q202 148 188 132M232 142Q210 136 188 126M226 104Q206 112 184 114M202 78Q192 96 176 106M172 80Q172 94 164 108", "#a77fce", 3) + repeat(3, i => path(`M${168 + i * 16} ${194 - i * 6}l12 22l2 -26z`, "#f0a6cc", 2))
  + legs(184, 236) + crabFace(180, hurt, 18, true) + (strike ? claw(72, 176, 0.66, -20, 2) + claw(196, 150, 0.52, 118, 14) : hurt ? claw(62, 160, 0.6, 52, 24) + claw(204, 156, 0.52, 112, 24) : claw(58, 150, 0.6, 30, 22) + claw(204, 156, 0.52, 124, 20)));
const lit: Drawing = (strike, hurt) => group("translate(0 8)", (hurt ? "" : `<path d="M126 24L6 ${strike ? 0 : 6}V${strike ? 104 : 78}L126 48Z" fill="url(#beam)" opacity="${strike ? 1 : 0.6}"/>`) + legs(188, 246) + group("translate(0 10) scale(1 .92)", tower(true, strike)) + crabFace(190, hurt, 14, false) + claw(214, 184, 0.42, 150, 14) + claw(58, strike ? 164 : 176, 0.6, strike ? 26 : 10, strike ? 24 : 16));

// ---- The Whale, from outside and from in ----

const whale: Drawing = (strike, hurt) => {
  const gape = strike ? 14 : 0, folds = [0, 1, 2, 3, 4, 5, 6, 7];
  return group(hurt ? "translate(8 4)" : "", path("M202 220Q216 166 218 116L233 114Q246 168 244 220Z", "url(#blue)", 4) + path("M226 122Q206 92 172 92Q194 118 224 130Q240 116 256 90Q236 92 226 122Z", "url(#blue)", 4)
    + (strike ? path("M20 104Q60 74 150 130L110 160L24 128Z", "#1b1030", 4) + repeat(9, i => line(`M${36 + i * 11} ${92 + (i % 2) * 3 + i * 2}l-2 ${20 + (i % 3) * 4}`, ivory, 4)) : "")
    + path("M16 104Q4 128 10 160Q20 212 66 222H220Q206 176 150 140Q88 106 16 104Z", "#c98f3c", 4) + path("M18 112Q8 134 15 162Q24 206 66 216H132Q150 180 118 146Q74 116 18 112Z", "#f7d27e", 0) + oval(44, 160, 22, lamp, 25, 3) + repeat(3, i => `<ellipse cx="44" cy="160" rx="${17 - i * 5}" ry="${20 - i * 6}" fill="none" stroke="${gold}" stroke-width="2.4"/>`)
    + turned(-14, 88, 146, path("M78 132H98V162H78Z", "#fff3c8", 2.5, gold) + star(88, 147, 7, gold)) + turned(24, 96, 194, path("M86 180H106V210H86Z", "#fff3c8", 2.5, gold) + star(96, 195, 7, gold))
    + folds.map(i => line(`M${17 - i * 0.6 + (i > 4 ? (i - 4) * 5 : 0)} ${108 + i * 14}Q${84 - i * 2} ${116 + i * 13.4} ${150 - i * 4} ${152 + i * 9}T${212 - i * 9} ${206 + i * 2}`, "#3b3157", 3.4)).join("")
    + turned(gape, 176, 150, path("M12 104Q20 84 68 68Q128 48 176 70Q226 100 232 176L236 222H214Q204 178 156 146Q92 108 12 104Z", "url(#blue)", 4) + line("M14 103Q92 106 156 145Q178 160 192 176", "#0c1433", 6) + line("M34 88Q78 66 128 64", "#a9c8ef", 4)
      + repeat(6, i => oval(50 + i * 8 + (i % 2) * 4, 80 - i * 3 + (i % 2) * 5, 4, ivory, 3.4, 2)) + repeat(5, i => oval(178 + (i % 3) * 9, 84 + i * 7, 4, ivory, 3.4, 2)) + line("M142 72Q150 88 144 104M154 74Q162 90 157 106M166 80Q173 94 169 108", "#a9c8ef", 3)
      + line("M190 78L206 36M202 46L212 32L200 30Z", "#a15133", 5) + eye(116, 106, 15, moonlit, hurt, strike ? 16 : -4) + (hurt ? "" : path(strike ? "M94 98Q116 88 140 106Q116 100 94 98Z" : "M94 100Q114 84 138 100Q116 96 94 100Z", "#22386e", 3)))
    + turned(strike ? -16 : hurt ? 14 : 0, 156, 178, path("M152 172Q176 194 216 188Q196 216 164 208Q146 196 152 172Z", "url(#blue)", 4) + repeat(4, i => oval(164 + i * 10, 184 + i * 2, 3, ivory, 2.6, 1.6))));
};

const rib: Drawing = (strike, hurt) => {
  const bent = strike ? "M158 236Q184 170 172 124Q150 62 96 74Q46 90 26 150Q52 116 92 106Q132 102 140 140Q146 190 118 236Z" : hurt ? "M164 236Q196 168 194 112Q190 32 128 18Q82 14 50 46Q88 34 122 46Q158 62 160 124Q158 184 124 236Z" : "M158 236Q182 168 176 114Q166 32 96 26Q46 30 22 84Q54 54 92 56Q136 62 144 120Q146 184 118 236Z";
  const rags = strike ? [[54, 122], [80, 110], [108, 104], [132, 118]] : hurt ? [[86, 42], [112, 46], [138, 62], [154, 88]] : [[50, 64], [76, 56], [104, 58], [128, 76]], [hx, hy] = strike ? [148, 150] : hurt ? [168, 128] : [152, 122];
  return rags.map(([x, y], i) => path(`M${x! - 8} ${y! - 4}L${x! + 12} ${y! - 2}Q${x! + 7} ${y! + 18} ${x! + (i % 2 ? 9 : 3)} ${y! + 32 + (i % 3) * 9}Q${x! - 5} ${y! + 18} ${x! - 8} ${y! - 4}Z`, "#8d4a86", 3)).join("")
    + path(bent, bone, 4) + line(strike ? "M150 226Q168 172 158 130Q142 82 98 88Q64 94 44 122" : hurt ? "M156 226Q182 168 178 116Q172 46 126 32Q96 26 70 38" : "M150 226Q168 168 162 116Q152 46 96 40Q62 42 42 64", "#8f86a6", 4) + repeat(5, i => oval(158 - (i % 2) * 9, 162 + i * 12, 4, ivory, 3.4, 2))
    + (hurt ? line("M172 94L186 104L176 114L190 124M150 172L162 180L152 192L164 200", ink, 4) : "")
    + turned(strike ? 18 : hurt ? -20 : 0, hx!, hy!, line(`M${hx} ${hy}L${hx! - 14} ${hy! + 26}M${hx} ${hy}L${hx! + 12} ${hy! + 26}M${hx} ${hy}V${hy! + 24}`, "#6a6780", 3) + oval(hx!, hy! + 38, 15, "#9fdcf5", 15, 3) + oval(hx! - 5, hy! + 33, 4, "#fff") + line(`M${hx! - 15} ${hy! + 38}Q${hx} ${hy! + 46} ${hx! + 15} ${hy! + 38}M${hx} ${hy! + 23}V${hy! + 53}M${hx} ${hy! + 53}l-5 16`, "#6a6780", 3))
    + path("M78 240Q112 230 120 206Q138 222 158 204Q168 230 206 240Q142 254 78 240Z", "#8d4a86", 4) + line("M132 222L128 238M150 220L156 238", "#c98abf", 3);
};

const heart: Drawing = (strike, hurt) => {
  const pipe = (d: string, wide: number) => limb(d, "#5d5599", wide) + line(d, "#8f88c8", wide * 0.3) + `<path d="${d}" fill="none" stroke="#3a3170" stroke-width="${wide}" stroke-dasharray="3 8"/>`;
  const hot = strike ? "#fff0b4" : gold;
  return pipe("M118 96Q96 60 98 -6", 18) + pipe("M170 90Q176 50 172 -6", 15) + group(strike ? "translate(-8 -4) scale(1.05)" : hurt ? "translate(10 14) scale(1 .92)" : "", pipe("M142 92Q132 36 168 30Q214 28 216 78Q216 100 206 124", 25)
    + path("M92 106Q104 78 142 84Q178 68 208 96Q236 134 206 184Q178 230 140 242Q106 226 88 182Q74 140 92 106Z", "#5c2f70", 4) + path("M104 112Q116 92 144 98Q132 150 146 226Q112 212 98 174Q88 138 104 112Z", "#7d4390", 0) + line("M160 84Q138 142 154 232", "#33173f", 6)
    + line("M98 132Q132 116 164 126T214 116M164 126Q178 142 200 146M96 160Q118 172 124 196T138 230M118 176Q144 176 152 198M166 128Q176 172 170 210", ink, 7) + line("M98 132Q132 116 164 126T214 116M164 126Q178 142 200 146M96 160Q118 172 124 196T138 230M118 176Q144 176 152 198M166 128Q176 172 170 210", hot, 3.4)
    + repeat(4, i => oval(196 - i * 7, 160 + i * 14, 4.4, ivory, 3.6, 2)))
    + group(strike ? "translate(-12 0) scale(1.06)" : hurt ? "translate(12 12)" : "", oval(74, 142, 46, "#33173f", 46, 4) + oval(74, 142, 38, brass, 38, 3) + (hurt ? oval(74, 142, 32, "#7d4390", 32, 3) + line("M44 146Q74 158 104 146", ink, 6) + line("M46 151Q74 163 102 151", gold, 3) : oval(74, 142, 31, lamp, 31, 3) + `<circle cx="74" cy="142" r="24" fill="none" stroke="${gold}" stroke-width="3"/><circle cx="74" cy="142" r="16" fill="none" stroke="${gold}" stroke-width="3"/>` + path(`M74 ${strike ? 114 : 122}Q87 146 74 158Q61 146 74 ${strike ? 114 : 122}Z`, "#fff", 0)
      + path(strike ? "M32 126Q74 82 116 126Q74 100 32 126Z" : "M31 134Q74 84 117 134Q74 112 31 134Z", "#7d4390", 4) + path("M34 158Q74 200 114 158Q74 178 34 158Z", "#7d4390", 4)));
};

/** The Albatross on the water, folded; struck out, it is all wings. */
const albatross: Drawing = (strike, hurt) => {
  const white = "#f6f0ff", night = "#1d1438";
  const open = (way: number) => group(way < 0 ? "translate(256 0) scale(-1 1)" : "", path("M150 116Q184 66 222 68Q256 76 286 112Q246 100 222 104Q190 122 160 146Z", white, 4) + path("M222 68Q256 76 286 112Q246 100 222 104Q232 86 222 68Z", night, 3) + line("M176 96L186 122M196 82L206 110", "#b6a6dc", 3));
  const folded = path("M126 150Q176 128 250 134Q212 152 176 172Z", night, 4) + path("M122 156Q170 142 216 158Q176 178 142 178Z", "#3d2f63", 3) + path("M104 146Q138 126 180 148Q160 178 122 178Q100 168 104 146Z", white, 4) + line("M126 150Q150 148 164 158M122 162Q144 162 154 170", "#b6a6dc", 3);
  return (strike ? open(1) + open(-1) : "") + path("M206 170L246 172L210 190Z", white, 4) + path("M58 172Q56 132 108 136Q180 138 216 176Q202 222 134 226Q64 222 58 172Z", white, 4) + path("M66 196Q130 222 206 190Q190 222 134 224Q84 222 66 196Z", "#a99cd2", 0) + (strike ? "" : hurt ? turned(-16, 116, 156, folded) : folded)
    + group(strike ? "rotate(-8 90 150) translate(-4 4)" : hurt ? "rotate(14 90 150)" : "", path("M62 168Q74 128 72 104Q70 82 78 66L110 62Q118 92 112 120Q112 144 122 158Q94 176 62 168Z", white, 0) + line("M65 150Q74 126 72 104Q70 82 78 66L110 62Q118 92 112 120Q111 130 114 140", ink, 4) + oval(94, 60, 27, white, 22, 4) + path("M72 52Q48 54 30 74Q18 88 22 106Q30 98 40 92Q58 78 78 70Z", "#f0a898", 4) + path(strike ? "M78 72Q56 84 38 110Q62 104 84 80Z" : "M78 72Q56 82 32 100Q56 100 82 80Z", "#c8705f", 3) + line("M62 58L46 66", "#8a4038", 5)
      + oval(92, 55, 12, "#3d2f63", 9, 0) + eye(90, 56, 7, LIT[3], hurt, 6) + (hurt ? "" : path("M78 54Q90 42 106 54Q92 50 78 54Z", white, 2)) + line("M64 148Q88 166 120 146", "#7a4a2c", 4) + oval(70, 170, 13, brass, 13, 4) + oval(70, 170, 8.500, white, 8.500, 0) + path("M70 162L73 170H67Z", "#e2465c", 0) + path("M70 178L73 170H67Z", night, 0)) + line("M40 224Q128 238 222 222", "#6f63a8", 4);
};

export const dark: Readonly<Record<string, Drawing>> = {
  drop: droplet, angler, gloam, urchin, weight: deadweight, lamprey, dial, mourner, nautilus, fallen: fallenMoon, ring, total: totality, last: lastDark, light: deadLight, keeper, lit,
  whale, rib, heart, "3_jelly": moonDrop, "3_gull": heron, "3_crab": blackPearl,
  albatross,
};
