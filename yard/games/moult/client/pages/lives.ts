// What stirs in a picture of the story once it has done what it does (acts.ts), for as long as it is looked at: she draws
// breath, he taps his foot, the King's feelers go. In the measure of the picture, 2000 wide.

import type { Limbs, Move, Moves } from "./lively.tsx";
import type { At } from "./acts.ts";

type Stirs = { readonly limbs: Limbs; /** All of it breathes, from its foot up. */ readonly whole?: Move };
/** There and back, each at its own pace; `late`: so far into it as the picture comes to rest. */
const goes = (ms: number, from: string, to: string, late = 0): Move => ({ after: -late, ms, over: true, frames: [from, to] });
/** Still for a while, then so, and again. */
const now = (ms: number, ...how: readonly string[]): Move => ({ ms, over: true, frames: [[0, "none"], [0.62, "none"], ...how.map((h, i): readonly [number, string] => [0.62 + (0.38 * (i + 1)) / (how.length + 1), h]), [1, "none"]] });
const box = (x0: number, y0: number, x1: number, y1: number): readonly At[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** What Pask does as her pearls drop into what hangs on his balance: it goes down and swings, he has the weight of it in his arms, and he nods. */
export const PAID: { readonly does: Moves; readonly whole: Move } = {
  does: {
    cuirass: { ms: 1500, ease: "linear", frames: ["none", [0.06, "translateY(9u) rotate(3.5deg)"], [0.2, "translateY(-3u) rotate(-4deg)"], [0.38, "rotate(3deg)"], [0.58, "rotate(-1.8deg)"], [0.8, "rotate(.8deg)"], "none"] },
    weight: { after: 40, ms: 1100, frames: ["none", [0.12, "rotate(-14deg)"], [0.34, "rotate(10deg)"], [0.58, "rotate(-6deg)"], [0.8, "rotate(2deg)"], "none"] },
    head: { after: 420, ms: 620, frames: ["none", [0.35, "translateY(8u) rotate(-7deg)"], [0.6, "translateY(8u) rotate(-6deg)"], "none"] },
  },
  whole: { ms: 460, ease: "ease-out", frames: ["none", [0.2, "translateY(16u)"], [0.55, "translateY(-3u)"], "none"] },
};

export const LIVES: Readonly<Record<string, Stirs>> = {
  // The dealer: a cuirass hangs on his balance, and he looks down at what lies on the board and up again.
  "stall/pask": { limbs: {
    cuirass: { cut: [[252, 556], [360, 556], [372, 740], [470, 770], [560, 800], [625, 900], [625, 1500], [0, 1500], [0, 860], [70, 800], [190, 770], [205, 700]], pin: [304, 540], lives: goes(1900, "rotate(-1.3deg)", "rotate(1.3deg)") },
    weight: { cut: [[1484, 446], [1520, 420], [1572, 420], [1612, 446], [1612, 586], [1484, 586]], pin: [1545, 400], ink: "#6b4d35", lives: goes(1300, "rotate(-2.5deg)", "rotate(2.5deg)", 300) },
    head: { cut: [[842, 376], [842, -10], [1310, -10], [1310, 296], [1240, 318], [1214, 362], [1130, 396], [1000, 408], [900, 388]], pin: [1110, 392], ink: "#4a3a2c", lives: { ms: 5200, over: true, frames: ["none", [0.42, "none"], [0.5, "rotate(-4deg)"], [0.92, "rotate(-4deg)"], "none"] } },
  } },

  // She breathes; he plays with the key, and taps his foot.
  "scene/open-1": { limbs: {
    her: { cut: [[560, 130], [740, 130], [740, 300], [790, 400], [850, 520], [922, 520], [922, 620], [352, 620], [352, 540], [436, 520], [436, 470], [450, 330], [500, 236], [560, 232]], pin: [640, 620], lives: goes(1700, "none", "scaleY(1.02)") },
    key: { cut: [[1412, 398], [1426, 374], [1486, 374], [1486, 490], [1418, 490], [1420, 440], [1412, 432]], pin: [1404, 418], lives: goes(820, "rotate(-5deg)", "rotate(6deg)", 400) },
    foot: { cut: [[1344, 574], [1398, 570], [1404, 588], [1437, 610], [1438, 633], [1342, 633]], pin: [1350, 629], lives: now(1500, "rotate(-8deg)", "none", "rotate(-8deg)") },
  } },
  // Her hand still goes after him; the door creaks; he looks about him.
  "scene/open-2": { limbs: {
    arm: { cut: box(745, 200, 903, 370), pin: [745, 300], lives: goes(1100, "none", "skewY(-6deg) scaleX(1.03)") },
    door: { cut: [[931, 101], [1112, 58], [1133, 62], [1133, 330], [1160, 328], [1166, 306], [1200, 304], [1222, 330], [1222, 352], [1200, 376], [1166, 374], [1160, 354], [1133, 354], [1133, 643], [1108, 643], [931, 620]], pin: [932, 340], lives: goes(1900, "none", "perspective(1500u) rotateY(-17deg)") },
    head: { cut: [[1598, 78], [1704, 78], [1722, 150], [1712, 192], [1668, 188], [1664, 202], [1628, 206], [1628, 182], [1602, 150]], pin: [1648, 200], lives: now(2100, "skewX(5deg)", "skewX(-4deg)") },
  } },
  // They bow again, each when he thinks of it, and he nods to them; and she looks on.
  "scene/open-3": { limbs: {
    her: { cut: [[126, 78], [264, 78], [274, 140], [264, 160], [264, 182], [250, 202], [225, 206], [190, 196], [172, 182], [150, 182], [132, 160]], pin: [215, 202], lives: now(2400, "skewX(-4deg)", "skewX(4deg)", "skewX(-4deg)") },
    him: { cut: [[772, 88], [872, 88], [894, 160], [884, 194], [862, 192], [850, 206], [812, 200], [812, 188], [778, 170]], pin: [838, 202], lives: now(1700, "skewX(7deg) scaleY(.97)", "none", "skewX(7deg) scaleY(.97)") },
    one: { cut: [[1130, 160], [1380, 160], [1400, 240], [1431, 330], [1431, 441], [1130, 441]], pin: [1300, 440], lives: now(1500, "skewX(5deg)") },
    two: { cut: [[1433, 160], [1689, 160], [1735, 300], [1735, 431], [1446, 431], [1433, 330]], pin: [1600, 430], lives: now(1900, "skewX(5deg)") },
    three: { cut: [[1691, 155], [1804, 155], [1804, 296], [1784, 304], [1737, 302]], pin: [1803, 250], lives: now(1700, "skewY(-7deg)") },
  } },
  // The whole of him breathes, with a town on his back.
  "scene/open-4": { whole: goes(2100, "none", "scaleY(1.018)"), limbs: {
    stone: { cut: [[917, 316], [951, 316], [953, 402], [914, 402]], pin: [933, 316], ink: [{ from: [33, 0] }], lives: goes(1050, "rotate(-6deg)", "rotate(6deg)") },
    feelers: { cut: [[1612, 406], [1700, 416], [1800, 440], [1900, 450], [1998, 520], [1998, 612], [1946, 640], [1928, 634], [1880, 590], [1830, 552], [1740, 512], [1680, 500], [1612, 474]], pin: [1613, 440], lives: goes(1300, "skewY(-2.4deg)", "skewY(2.6deg)", 650) },
    sheet: { cut: [[1130, 250], [1164, 256], [1164, 292], [1130, 290]], pin: [1147, 253], ink: "#5a5e81", lives: goes(520, "skewX(-9deg)", "skewX(10deg)") },
    shirt: { cut: [[1168, 256], [1201, 246], [1204, 280], [1168, 290]], pin: [1185, 252], ink: "#5a5e81", lives: goes(610, "skewX(-8deg)", "skewX(11deg)", 300) },
  } },
};
