// The foes of the first act, drawn.

import type { Drawing } from "./pencil.ts";
import { LIT, brass, deep, eye, eyes, gold, group, ink, ivory, limb, line, oval, pair, path, red, repeat, star, turned, weed } from "./pencil.ts";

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

const bellows: Drawing = (strike, hurt) => {
  const big = strike ? 0.86 : hurt ? 1.12 : 1;
  return path("M212 128L246 84Q236 128 246 174Z", weed, 4) + path("M110 52Q132 6 172 24Q156 44 164 62Z", weed, 4)
    + path(strike ? "M54 120L6 106V150L54 140Z" : "M58 118L14 112V146L58 142Z", brass, 4) + path(strike ? "M10 102H-2V154H10Z" : "M18 106H6V152H18Z", brass, 3)
    + (strike ? line("M-2 92Q-10 128 -2 164", "#dffcff", 0) + repeat(3, i => line(`M${2 - i} ${88 - i * 9}q10 -10 22 -4`, "#bff4ff", 4)) : "")
    + group(`translate(136 128) scale(${big}) translate(-136 -128)`, path("M46 128Q54 34 136 32Q222 36 226 128Q222 222 136 226Q54 222 46 128Z", red, 4)
      + repeat(6, i => line(`M${78 + i * 25} ${[60, 42, 36, 38, 50, 74][i]}Q${64 + i * 29} 128 ${78 + i * 25} ${[196, 214, 220, 218, 206, 182][i]}`, "#6a1734", 4)) + line("M72 78Q92 52 122 46", "#ffd0bc", 5)
      + path("M126 166Q160 150 178 178Q156 206 128 190Z", weed, 3) + star(176, 110, 18, gold))
    + eyes(94, 112, 24, strike ? 13 : 16, light, hurt, strike ? 24 : 12) + line(hurt ? "M80 150Q94 140 108 150" : "M78 148Q94 156 110 148", ink, 5);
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

export const harbour: Readonly<Record<string, Drawing>> = {
  post: bollard, clam, sprat, puff: bellows, seal, port: sidelamp(red, "#ffb09a", 1), star: sidelamp("url(#green)", "#b8ffd0", -1), snuff: snuffer,
};
