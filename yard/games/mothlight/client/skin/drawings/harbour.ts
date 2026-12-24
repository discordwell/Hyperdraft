// The foes of the first act, drawn.

import type { Drawing } from "./pencil.ts";
import { LIT, brass, deep, eye, eyes, gold, group, ink, ivory, lamp, limb, line, oval, pair, path, red, repeat, star, turned, weed } from "./pencil.ts";

const light = LIT[1];

const bollard: Drawing = (strike, hurt) =>
  pair(limb(strike ? "M76 142C40 150 26 122 34 92" : hurt ? "M76 142C52 160 50 188 62 204" : "M76 142C36 134 26 168 40 196", "#d9b98a", 13) + line(strike ? "M34 96l8 8M36 110l9 5M44 124l8 2" : "M32 160l12 2M34 176l12 -2M38 190l11 -5", "#8b6545", 2.5))
  + path("M66 232L74 96H182L190 232Q128 250 66 232Z", red, 4)
  + path("M50 74Q46 40 128 32Q210 40 206 74Q204 98 128 102Q52 98 50 74Z", red, 4) + path("M56 86Q128 110 200 86L196 98Q128 116 60 98Z", brass) + line("M66 60Q92 42 122 42", ivory, 4)
  + path("M58 222Q128 246 198 222L204 238Q128 254 52 238Z", brass)
  + repeat(3, i => limb(`M70 ${176 + i * 14}Q128 ${196 + i * 14} 186 ${176 + i * 14}`, i % 2 ? "#3fae9c" : "#74d8c4", 9)) + repeat(9, i => line(`M${78 + i * 12} ${182 + 10 * Math.sin((i / 8) * 3.1)}l6 34`, "#14605f", 2))
  + eyes(128, 134, 26, strike ? 17 : 14, light, hurt, strike ? 26 : 16) + star(128, 68, 17, gold)
  + line(hurt ? "M108 164Q128 152 148 164" : strike ? "M104 158L118 166L128 158L138 166L152 158" : "M108 160Q128 168 148 160", ink, 5);

const clam: Drawing = (strike, hurt) => {
  const gape = strike ? 6 : hurt ? 22 : 40;
  return turned(0, 128, 150, path(`M20 156Q128 ${132 - gape} 236 156L220 190H36Z`, "#6e1a30", 3) + path(`M34 164Q128 ${140 - gape * 0.6} 222 164Q128 214 34 164`, "#ff6f5e", 2))
    + (gape > 20 ? eye(120, 150 - gape * 0.12, hurt ? 15 : 19, light, hurt, 0) : "")
    + path("M20 158Q14 214 74 226Q128 238 182 226Q242 214 236 158Q222 178 204 168Q188 188 166 176Q148 194 128 180Q108 194 90 176Q68 188 52 168Q34 178 20 158Z", brass, 4)
    + repeat(7, i => line(`M${128 + (i - 3) * 17} 226Q${128 + (i - 3) * 27} 206 ${128 + (i - 3) * 30} 184`, "#7a2f2c", 3))
    + turned(strike ? 0 : hurt ? 7 : 17, 232, 156, group(`translate(0 ${strike ? 6 : 0})`, path("M20 152Q14 50 128 40Q242 50 236 152Q222 134 204 146Q188 128 166 142Q148 124 128 140Q108 124 90 142Q68 128 52 146Q34 134 20 152Z", brass, 4)
      + repeat(7, i => line(`M${128 + (i - 3) * 10} 62Q${128 + (i - 3) * 26} 92 ${128 + (i - 3) * 31} 128`, "#7a2f2c", 3)) + line("M44 98Q66 62 108 54", ivory, 4)
      + oval(128, 82, 27, brass, 22, 3) + oval(128, 82, 20, "#c96f35", 16, 2) + star(128, 82, 15)));
};

const sprat: Drawing = (strike, hurt) =>
  path("M178 128L238 82Q222 128 238 178Z", red, 4) + line("M194 128L226 104M194 132L226 156", "#6a1734", 3)
  + path("M112 84Q142 34 182 60Q164 78 170 100Z", red, 4) + path("M126 170Q136 210 166 206Q158 186 166 160Z", red, 4)
  + path("M14 132Q40 68 118 72Q178 78 196 128Q178 182 118 188Q40 190 14 132Z", weed, 4)
  + path("M22 144Q62 186 120 182Q172 176 190 134Q120 158 22 144Z", "#f3fbff", 0) + repeat(4, i => line(`M${118 + i * 17} ${94 + i * 4}q12 16 0 34`, "#1b7f8c", 3))
  + path("M122 134Q152 128 158 154Q138 164 122 148Z", red, 3) + eye(70, 116, strike ? 25 : 28, light, hurt, 0)
  + line(strike ? "M16 140L42 134M16 140L40 152" : hurt ? "M20 146Q30 138 40 146" : "M18 142Q30 150 44 146", ink, 5) + star(132, 98, 13);

/** Two boards hinged at the nozzle, the leather in pleats between them, its face on it: full, or pressed flat as it blows. */
const bellows: Drawing = (strike, hurt) => {
  const open = strike ? 26 : hurt ? 78 : 60, top = 132 - open, low = 132 + open;
  const pleat = (k: number) => `L${204 - (k % 2) * 9} ${low - ((low - top) * k) / 8}`;
  const board = (s: number) => path(`M62 ${132 + s * 16}L198 ${132 + s * open}Q212 ${132 + s * (open + 4)} 226 ${132 + s * (open + 6)}`, "none", 17) + line(`M62 ${132 + s * 16}L198 ${132 + s * open}Q212 ${132 + s * (open + 4)} 226 ${132 + s * (open + 6)}`, gold, 9)
    + path(`M214 ${132 + s * (open + 8)}l22 ${s * 26}l4 ${s * -16}l10 ${s * -4}l-14 ${s * -12}z`, weed, 3) + oval(228, 132 + s * (open + 5), 7, brass, 7, 3);
  return group(`rotate(${hurt ? 9 : strike ? -4 : 0} 128 132)`, repeat(4, (i) => path(`M${104 + i * 24} ${120 - open * (0.42 + i * 0.16)}q4 -26 24 -30q-2 18 0 24z`, i % 2 ? brass : weed, 3))
    + path(`M62 118L200 ${top}${repeat(7, (i) => pleat(7 - i))}L200 ${low}L62 146Z`, red, 4)
    + repeat(3, (i) => line(`M${74} ${126 + i * 6}L196 ${top + ((low - top) * (i + 1)) / 4}`, "#5d1310", 3))
    + (strike ? "" : repeat(6, (i) => path(`M${150 + (i % 2) * 28} ${132 + (Math.floor(i / 2) - 1) * open * 0.62 - 4}l15 -1l-14 7z`, ivory, 2)))
    + board(-1) + board(1)
    + path("M66 112L44 118L30 116L28 148L44 146L66 152Z", brass, 4) + oval(29, 132, 6, ink, 13) + (strike ? line("M18 122Q8 126 2 120M18 132H0M18 142Q8 138 2 144", "#dff6ff", 4) : "")
    + oval(106, 132, 38, ink, 19) + eyes(105, 131, 16, 12, LIT[1], hurt, 16));
};
const seal: Drawing = (strike, hurt) =>
  path("M150 190Q212 178 236 210Q246 236 218 228Q226 244 200 238Q160 236 140 218Z", deep, 4)
  + path(hurt ? "M58 214Q44 128 98 102Q160 82 196 140Q220 190 196 226Q120 244 58 214Z" : "M74 224Q58 160 76 112Q96 66 132 74Q186 96 204 166Q212 214 190 230Q120 244 74 224Z", deep, 4)
  + path(hurt ? "M70 206Q66 150 96 128Q124 160 112 224Z" : "M84 220Q74 160 90 126Q124 150 118 228Z", "#9cc3cc", 0)
  + turned(strike ? -24 : hurt ? 22 : 0, 104, 100, path("M52 88Q46 34 104 30Q162 34 158 92Q148 122 104 124Q58 120 52 88Z", deep, 4) + line("M76 50Q92 38 112 40", "#8fb6cc", 5)
    + eyes(98, 74, 25, 13, light, hurt, strike ? 26 : -8) + path("M66 100Q72 86 98 88Q124 86 130 100Q124 118 98 116Q72 118 66 100Z", "#bcd6da", 3) + oval(97, 92, 9, ink, 6) + line("M98 98v8", ink, 4)
    + (strike ? path("M84 106Q98 134 112 106Z", "#d9483f", 3) : "") + pair(line("M76 102L44 96M76 107L44 110M78 111L48 122", ivory, 2), 98))
  + (hurt ? "" : limb("M78 128Q118 148 160 118", "#d9483f", 13) + path("M96 138L112 136L116 160L104 170L92 160Z", brass, 3) + star(104, 152, 8))
  + turned(strike ? -30 : hurt ? 46 : 0, 96, 176, path("M104 168Q58 184 34 232Q74 236 122 206Z", deep, 4) + line("M50 226L64 208M66 226L78 208", "#8fb6cc", 3)) + path("M160 186Q196 200 212 236Q170 238 144 214Z", deep, 4);

const sidelamp = (glass: string, glow: string, way: number): Drawing => (strike, hurt) => group(way < 0 ? "translate(256 0) scale(-1 1)" : "",
  path("M168 122L226 88Q214 128 226 172Z", glass, 4) + path("M106 204L128 250L150 204Z", glass, 4)
  + path("M64 74H192V196H64Z", deep, 4) + path("M74 80H182V190H74Z", glass, 0) + (strike ? oval(128, 134, 60, glow, 56) : ""))
  + (way > 0 ? eye(118, 134, strike ? 33 : 29, glow, hurt, 8) : eye(136, 134, strike ? 33 : 29, glow, hurt, 0))
  + repeat(4, i => limb(`M${70 + i * 38.6} 78V194`, i % 3 ? "#e8a24a" : "#c67c38", 4)) + limb("M66 106H190M66 164H190", "#e8a24a", 4)
  + path("M54 190H202L190 214H66Z", brass, 4) + path("M56 78L82 46H174L200 78Z", brass, 4) + path("M98 48L110 28H146L158 48Z", brass, 3) + limb("M114 26Q112 6 128 6Q144 6 142 26", "#e8a24a", 5)
  + star(128, 64, 11) + limb(way > 0 ? "M200 62q10 -8 18 0q8 8 18 0" : "M56 62q-10 -8 -18 0q-8 8 -18 0", "#9fb0d4", 6);

const snuffer: Drawing = (strike, hurt) =>
  path("M96 118Q70 170 58 232Q82 222 96 236Q112 222 130 238Q148 224 166 236Q178 224 206 230Q196 166 162 112Z", red, 4) + line("M110 140Q98 184 96 226M138 138Q142 184 148 226M160 140Q172 184 178 222", "#6a1734", 4)
  + repeat(4, i => oval(122 + i * 2, 146 + i * 20, 4.5, gold, 4.5, 2)) + path("M92 122Q128 146 170 116L176 134Q130 162 88 140Z", weed, 3)
  + limb(strike ? "M148 138Q104 140 58 114" : hurt ? "M158 142Q196 150 206 118" : "M150 142Q116 176 82 168", "#4fbfb0", 9)
  + limb(strike ? "M88 126L20 98" : hurt ? "M196 142L216 92" : "M96 172L36 160", "#e8a24a", 6) + path(strike ? "M30 80L8 124L-2 84Z" : hurt ? "M204 92L234 98L226 66Z" : "M44 142L22 182L14 142Z", brass, 3)
  + turned(strike ? -16 : hurt ? 14 : -4, 120, 110, path("M44 116Q58 60 116 36Q124 18 150 24Q170 36 154 54Q182 84 186 118Q116 150 44 116Z", brass, 4) + path("M54 114Q116 92 176 116Q116 138 54 114Z", ink, 2) + eyes(112, 116, 22, strike ? 13 : 11, light, hurt, 16)
    + line("M66 96Q80 66 112 50", ivory, 4) + limb("M150 26q18 -14 22 6q-2 14 -16 12", "#c98a44", 5) + repeat(5, i => oval(70 + i * 24, 102 - (i % 2 ? 8 : i === 2 ? 12 : 3), 3, "#7a2f2c")));

/** An old octopus in a cap too small for it, a lamp in each of the eight arms it holds up out of the water. */
const master: Drawing = (strike, hurt) => {
  const held = [[14, 158], [34, 104], [58, 58], [92, 24]] as const, down = hurt ? 26 : 0;
  const arm = (x: number, y: number, side: number, i: number) => {
    const at = (q: number) => 128 + side * (128 - q), lash = strike && side > 0 && i === 1, tx = lash ? 8 : at(x), ty = lash ? 84 : y + down;
    return limb(`M${at(104 - i * 3)} 226Q${at(x - 8)} ${220 - i * 14} ${lash ? 34 : at(x - 6)} ${ty + 6}Q${lash ? 26 : at(x)} ${ty - 14} ${tx + (lash ? 0 : side * 12)} ${ty - 2}`, i % 2 ? "#3fae9c" : "#2c8a86", 11 - i)
      + path(`M${tx + (lash ? -8 : side * 12 - 8)} ${ty + 2}h16l2 17q-10 7 -20 0Z`, lamp, 3) + line(`M${tx + (lash ? -9 : side * 12 - 9)} ${ty + 1}h18`, gold, 5);
  };
  return repeat(4, i => arm(held[3 - i]![0], held[3 - i]![1], 1, 3 - i) + arm(held[3 - i]![0], held[3 - i]![1], -1, 3 - i))
    + turned(hurt ? 8 : strike ? -7 : 0, 128, 200, path("M78 236Q96 196 88 168Q62 128 78 92Q100 56 140 62Q184 70 184 118Q182 146 168 168Q162 198 182 236Q128 248 78 236Z", deep, 4) + path("M80 236Q98 204 94 178Q128 196 164 176Q162 204 180 236Q128 246 80 236Z", weed, 0)
      + eye(106, 158, strike ? 17 : 14, light, hurt, 6) + eye(150, 158, strike ? 17 : 14, light, hurt, -6) + pair(path("M128 186Q112 176 100 186Q88 194 84 180Q82 204 104 202Q120 200 128 190Z", ivory, 3))
      + turned(9, 140, 58, path("M114 66L112 50Q140 42 168 50L166 66Z", "#1d3557", 3) + path("M106 50Q104 30 140 28Q176 30 174 50Q140 42 106 50Z", ivory, 3) + path("M104 68Q116 60 146 66Q138 80 104 68Z", ink, 2) + line("M114 63Q140 56 166 63", gold, 4) + star(138, 50, 9, gold)));
};

/** A hammerhead stood on its tail, boarded up in front: its mallet up, swung, or knocked aside. */
const shipwright: Drawing = (strike, hurt) => {
  const board = (x: number, y: number, long: number, tilt: number, paint: string) => turned(tilt, x, y, path(`M${x - long / 2} ${y - 9}L${x + long / 2 + 3} ${y - 9}L${x + long / 2} ${y + 9}L${x - long / 2 - 3} ${y + 9}Z`, paint, 3) + line(`M${x - long * 0.3} ${y - 2}H${x + long * 0.22}`, "#6b3c1c", 2) + pair(oval(x - long / 2 + 7, y, 2.6, "#dfe8f4"), x));
  const mallet = group("", limb("M0 58V-12", "#a86c38", 6) + path("M-34 -34Q0 -40 34 -34V-6Q0 0 -34 -6Z", "#c9843f", 4) + limb("M-22 -35V-5M22 -35V-5", "#e8a24a", 5));
  return path("M150 214Q196 226 206 176Q204 146 226 126Q230 160 218 178Q234 184 244 204Q220 208 212 194Q204 238 150 238Z", deep, 4) + path("M172 128Q206 106 214 74Q220 122 188 162Z", deep, 4)
    + path("M84 96Q56 150 68 208Q74 236 122 236Q172 236 178 208Q188 146 160 96Z", deep, 4) + path("M88 98Q66 150 76 210Q84 232 116 232Q150 230 156 208Q166 146 150 98Z", "#d6dfd2", 0)
    + path("M70 204H178L176 220H72Z", "#7a3a22", 3) + path("M104 202h20v20h-20Z", gold, 3) + (hurt ? "" : board(118, 144, 92, 5, "#dc9850")) + board(116, 168, 104, hurt ? 24 : -5, "#c9843f") + board(118, 190, 100, 3, "#5fb9ae")
    + path(hurt ? "M160 122Q192 128 206 104Q196 154 166 148Z" : "M162 118Q190 134 190 176Q168 164 158 144Z", deep, 4)
    + turned(strike ? -9 : hurt ? 10 : 0, 118, 90, path("M84 78H156L152 104Q120 118 88 104Z", "#d6dfd2", 3) + path("M92 88Q120 80 146 88Q142 104 120 104Q98 104 92 88Z", ink, 2) + repeat(5, i => path(`M${97 + i * 9.4} ${87 - (i % 4 ? 2 : 0)}l4 8l4 -8Z`, ivory, 0)) + (strike ? "" : line("M94 98L72 104M94 95L68 95M95 92L72 86", "#dfe8f4", 3))
      + path("M34 38Q118 54 204 38Q212 60 204 80Q118 90 34 80Q26 60 34 38Z", deep, 4) + limb("M48 40V80M190 40V80", "#e8a24a", 7) + line("M66 48Q118 56 170 48", "#7ea6cc", 4) + eyes(118, 64, 46, strike ? 15 : 13, light, hurt, strike ? 24 : 16) + line("M184 34L196 8", "#d9483f", 7))
    + limb(strike ? "M78 122Q58 118 46 128" : hurt ? "M78 122Q56 140 44 164" : "M78 122Q52 142 32 132", "#24507a", 10) + group(strike ? "translate(44 128) rotate(-88)" : hurt ? "translate(40 170) rotate(-150)" : "translate(28 128) rotate(-16)", mallet);
};

/** An old catfish with a rod broken off in its back and the bell still on it, and its fog along the water. */
const catfish: Drawing = (strike, hurt) => {
  const whisk = (d: string) => limb(d, "#dcebf2", 8) + line(d, "#ffffff", 3), puff = (y: number, n: number, paint: string, r: number) => repeat(n, i => oval(14 + (i * 232) / (n - 1), y + (i % 2 ? -7 : 5), r + (i % 3) * 5, paint, r * 0.72 + (i % 2) * 5, 0));
  const down = hurt ? 12 : 0, bell = strike ? [58, 62, 24] as const : hurt ? [92, 40, -26] as const : [66, 38, 0] as const;
  return path("M204 196Q202 150 222 118Q230 132 250 128Q238 156 240 200Z", weed, 4) + line("M214 188L224 134M224 188L240 140", "#14605f", 3)
    + path(`M118 ${94 + down}Q132 ${46 + down} ${hurt ? 126 : 146} ${22 + down}Q160 ${52 + down} 178 ${64 + down}Q190 ${84 + down} 202 ${100 + down}Z`, weed, 4) + limb(`M124 ${100 + down}Q132 ${58 + down} ${hurt ? 126 : 146} ${24 + down}`, ivory, 5)
    + path(`M92 ${132 + down}Q126 ${78 + down} 176 ${94 + down}Q222 ${116 + down} 224 214H96Z`, deep, 4) + repeat(6, i => oval(166 + i * 9, 132 + down + i * 11, 3, "#8fb6cc", 2.4))
    + limb(`M118 ${104 + down}L${bell[0] + 38} ${bell[1] + 8}Q${bell[0] + 20} ${bell[1] - 18} ${bell[0]} ${bell[1] - 6}`, "#8a5a34", 5) + turned(bell[2], bell[0], bell[1], path(`M${bell[0] - 17} ${bell[1] + 26}Q${bell[0] - 12} ${bell[1] + 20} ${bell[0] - 10} ${bell[1] + 8}Q${bell[0] - 8} ${bell[1] - 4} ${bell[0]} ${bell[1] - 4}Q${bell[0] + 8} ${bell[1] - 4} ${bell[0] + 10} ${bell[1] + 8}Q${bell[0] + 12} ${bell[1] + 20} ${bell[0] + 17} ${bell[1] + 26}Z`, brass, 3) + oval(bell[0], bell[1] + 30, 4.5, lamp))
    + turned(strike ? -5 : hurt ? 7 : 0, 110, 190, path("M22 190Q24 142 66 122Q112 102 156 122Q186 140 186 196Q186 222 104 224Q24 222 22 190Z", deep, 4)
      + path("M26 192Q100 208 184 190Q184 220 104 222Q28 220 26 192Z", "#8fb8c2", 0) + line("M150 134Q170 152 168 182M162 134Q180 154 178 180", "#0d2740", 3) + line("M94 116L98 132L106 140M110 112L112 126", "#9cc3cc", 3)
      + (strike || hurt ? path("M28 188Q104 172 182 186Q170 214 104 214Q40 214 28 188Z", "#3a1a2c", 3) + repeat(9, i => path(`M${44 + i * 15} ${183 - (i % 8 ? 2 : 0)}l4 8l4 -8Z`, ivory, 0)) : "") + line(strike || hurt ? "M24 188Q104 170 186 186" : "M24 196Q50 182 104 184Q160 184 186 194", "#9cc3cc", 8)
      + eyes(94, 150, 42, strike ? 17 : 15, light, hurt, strike ? 26 : 14) + limb("M80 172Q70 178 70 192M108 172Q118 178 118 192", "#dcebf2", 4))
    + whisk(strike ? "M34 192Q8 178 -18 150" : hurt ? "M34 200Q8 204 10 236" : "M34 194Q4 190 6 140Q10 104 34 106Q42 110 40 120") + whisk(hurt ? "M176 200Q210 208 212 240" : "M176 196Q214 198 216 146Q212 108 190 108Q180 112 184 124")
    + puff(228, 10, "#4f7894", 17) + puff(240, 9, "#83aac4", 15);
};

/** Dark sea water on four hooves, foam for a mane, in a red halter it broke away in. */
const horse: Drawing = (strike, hurt) => {
  const foam = "#f4ffff", mist = "#a9dbe4", sea = "url(#deep)", lit = "#2f97a4";
  const leg = (x: number, y: number, knee: readonly [number, number], hoof: readonly [number, number]) => limb(`M${x} ${y}L${knee[0]} ${knee[1]}L${hoof[0]} ${hoof[1] - 14}`, "#1d6474", 15) + path(`M${hoof[0] - 7} ${hoof[1] - 24}Q${hoof[0] - 9} ${hoof[1] - 10} ${hoof[0] - 16} ${hoof[1] - 3}L${hoof[0] - 7} ${hoof[1] - 7}L${hoof[0]} ${hoof[1] - 2}L${hoof[0] + 7} ${hoof[1] - 7}L${hoof[0] + 15} ${hoof[1] - 3}Q${hoof[0] + 8} ${hoof[1] - 12} ${hoof[0] + 7} ${hoof[1] - 24}Z`, foam, 3) + path(`M${hoof[0] - 9} ${hoof[1] - 5}L${hoof[0] - 12} ${hoof[1] + 5}H${hoof[0] + 11}L${hoof[0] + 8} ${hoof[1] - 5}L${hoof[0]} ${hoof[1] - 1}Z`, brass, 3);
  const lock = (x: number, y: number, r: number, turn: number) => turned(turn, x, y, path(`M${x} ${y - r * 0.4}Q${x + r * 0.9} ${y - r * 0.9} ${x + r * 1.7} ${y + r * 0.1}Q${x + r * 2} ${y + r * 0.7} ${x + r * 1.6} ${y + r}Q${x + r * 1.5} ${y + r * 0.4} ${x + r} ${y + r * 0.3}Q${x + r * 0.4} ${y + r * 0.3} ${x} ${y + r * 0.5}Z`, foam, 3) + oval(x + r * 1.75, y + r * 1.25, r * 0.13, foam, undefined, 2));
  const up = strike ? -17 : hurt ? 5 : 0;
  return turned(up, 196, 214, leg(94, 150, strike ? [62, 158] : [92, 190], strike ? [74, 200] : [90, 236]) + leg(178, 150, [184, 190], [178, 236])
    + lock(206, 116, 24, 8) + lock(208, 128, 26, 42) + path("M82 138Q80 104 116 104Q160 116 196 104Q224 106 222 138Q222 166 196 168Q150 182 104 172Q84 164 82 138Z", sea, 4) + line("M112 142Q146 160 190 140M122 158Q150 170 182 158", mist, 4)
    + leg(112, 152, strike ? [74, 176] : [112, 194], strike ? [92, 218] : [112, 240]) + leg(202, 148, [212, 192], [206, 240])
    + group(strike ? "rotate(-10 104 120)" : hurt ? "rotate(12 104 120)" : "", path("M88 140Q92 92 78 62L108 42Q140 76 146 116L142 136Z", "#24405f", 0) + line("M88 126Q90 90 78 62L108 42Q140 76 146 116", ink, 4) + lock(98, 38, 22, -30) + lock(108, 54, 25, -8) + lock(118, 74, 25, 8) + lock(126, 96, 23, 22)
      + turned(-4, 80, 60, path("M100 36Q84 28 70 40L34 84Q26 98 38 104Q50 108 60 98Q78 96 92 86Q112 66 100 36Z", lit, 4) + path("M90 36L96 12L106 38Z", sea, 3) + path("M84 38Q66 44 36 90L42 92Q66 62 92 44Z", foam, 0)
        + (strike || hurt ? path("M44 104Q60 112 78 92L62 98Z", ink, 2) + repeat(4, i => path(`M${50 + i * 6} ${101 - i * 3}l3 6l3 -8Z`, ivory, 0)) : "") + oval(38, 94, 3, ink) + eye(78, 58, 9, light, hurt, 34) + limb("M48 76Q58 86 62 98", "#de5441", 4) + limb("M60 86Q82 82 96 60", "#de5441", 4) + `<circle cx="61" cy="88" r="5" fill="none" stroke="${gold}" stroke-width="3.500"/>` + line(strike ? "M61 94Q80 108 74 126" : "M61 94Q66 108 60 122", "#d9b173", 4))));
};

/** What both the gull and her eggs are set on: a nest of weed on a mooring post. */
const roost = (y: number, half: number) => path(`M${128 - half * 0.52} ${y + 8}L${128 - half * 0.56} 246H${128 + half * 0.56}L${128 + half * 0.52} ${y + 8}Z`, "#4a3222", 4) + repeat(3, i => limb(`M${128 - half * 0.58} ${y + 30 + i * 7}Q128 ${y + 36 + i * 7} ${128 + half * 0.58} ${y + 30 + i * 7}`, "#c9a166", 4))
  + repeat(9, i => { const x = 128 + (i - 4) * half * 0.23; return path(`M${x - 7} ${y}Q${x - 5} ${y + 20} ${x + (i % 2 ? 6 : -6)} ${y + 28 + (i * 7) % 12}Q${x + 10} ${y + 14} ${x + 7} ${y}Z`, i % 2 ? weed : "#74742f", 3); }) + limb(`M${128 - half} ${y - 3}Q128 ${y + 14} ${128 + half} ${y - 3}`, "#5a6a2c", 11) + limb(`M${128 - half * 0.9} ${y - 10}Q128 ${y + 4} ${128 + half * 0.94} ${y - 9}`, "#2c5a45", 8);
/** The great black-backed gull, broad on her nest. */
const blackback: Drawing = (strike, hurt) => {
  const black = "#191b30", raised = strike ? -52 : hurt ? -20 : 0;
  const feather = (i: number) => path(`M150 120Q${206 + i * 3} ${108 + i * 12} ${246 - i * 12} ${116 + i * 15}Q${204 - i * 4} ${134 + i * 10} 150 ${138 + i * 3}Z`, black, 3) + path(`M${246 - i * 12} ${116 + i * 15}l-20 -2l2 9z`, ivory, 2);
  return roost(192, 70) + group(strike ? "translate(-10 -8)" : hurt ? "translate(8 6)" : "", path("M208 160L250 172L212 184Z", ivory, 4) + path("M62 150Q60 104 104 102Q170 100 214 150Q218 190 142 194Q66 194 62 150Z", ivory, 4) + path("M112 110Q176 96 220 156Q178 160 138 142Z", black, 3)
    + turned(raised, 146, 124, repeat(4, i => feather(3 - i)) + oval(150, 124, 26, black, 19, 4))
    + group(strike ? "rotate(-12 96 112)" : hurt ? "rotate(14 96 112)" : "", path("M65 134Q70 84 72 66L112 60Q130 92 127 132Q96 146 65 134Z", ivory, 0) + line("M64 128Q70 84 72 66L112 60Q126 82 127 106", ink, 4) + oval(96, 56, 31, ivory, 25, 4)
      + path("M72 48Q40 42 18 54Q8 60 10 78Q20 70 30 68Q54 66 74 62Z", "#ffc02e", 4) + path(strike ? "M74 64Q48 74 28 92Q52 92 78 76Z" : "M74 64Q50 70 24 70Q48 82 76 74Z", "#e39a1c", 4) + oval(strike ? 42 : 38, strike ? 84 : 74, 5.5, "#e2231a", 4.5, 2) + line("M50 56L62 55", ink, 4)
      + oval(92, 48, 11, "#e2231a", 11, 3) + (hurt ? line("M84 42L98 48L84 54", ink, 4) : oval(92, 48, 8, "#ffd21f", 8, 0) + oval(90, 48, 3, ink)) + line("M76 36L108 42", ink, 7)));
};
/** One of the two, and somebody in it. */
const egg: Drawing = (strike, hurt) => {
  const shell = "#e6d8ac", spots = ([[104, 98, 9, 6], [150, 122, 10, 13], [126, 76, 6, 8], [112, 150, 8, 10], [146, 168, 7, 5], [134, 104, 5, 4]] as const).map(([x, y, w, h]) => oval(x, y, w, "#5a3a26", h)).join("");
  return roost(196, 58) + turned(strike ? -10 : hurt ? 12 : 0, 128, 190, path("M128 44Q176 60 178 132Q176 194 128 196Q80 194 78 132Q80 60 128 44Z", shell, 4) + spots
    + (hurt ? line("M80 124L98 112L110 128L126 110L142 128L158 112L176 124", ink, 5) : strike ? path("M80 128L98 112L110 130L126 112L142 130L158 112L176 128L160 138L142 144L126 136L108 146L94 136Z", ink, 3) + oval(116, 128, 6, light, 6) + oval(138, 128, 6, light, 6) : ""));
};

export const harbour: Readonly<Record<string, Drawing>> = {
  post: bollard, clam, sprat, puff: bellows, seal, port: sidelamp(red, "#ffb09a", 1), star: sidelamp("url(#green)", "#b8ffd0", -1), snuff: snuffer, master, wright: shipwright, catfish,
  horse, nest: blackback, egg,
};
