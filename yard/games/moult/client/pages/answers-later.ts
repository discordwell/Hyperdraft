// What the pictures of the events of the town and of the King do (stirs.ts).

import type { At } from "./acts.ts";
import type { Move } from "./lively.tsx";
import type { Stirs } from "./stirs.ts";
import { GONE, nods, stirs, swung, sways, twitches } from "./stirs.ts";

const box = (x0: number, y0: number, x1: number, y1: number): readonly At[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Turned so far, and it stays so. */
const turns = (after: number, ms: number, deg: number, over = 1.2): Move => ({ after, ms, frames: [[0, "none"], [0.6, `rotate(${deg * over}deg)`], [1, `rotate(${deg}deg)`]] });
/** Off with it: a little up first, as it is taken, and then away over the leaf. */
const goes = (after: number, ms: number, up: string, away: string): Move => ({ after, ms, ease: "cubic-bezier(.45,0,.75,.55)", frames: [[0, "none"], [0.26, up], [0.99, away], [1, GONE]] });
/** The rail and the rung behind the bucket, in units of that picture (2000 by 3448). */
const LADDER = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 3448" preserveAspectRatio="none" stroke="#2e2219" stroke-width="11" stroke-linejoin="round"><path d="M560 1862H680V1918H560Z" fill="#cb9450"/><path d="M540 1760L614 1760L532 2110L456 2110Z" fill="#cb9450"/><path d="M580 1760L497 2110" stroke-width="4" fill="none"/></svg>')}") 0 0 / 100% 100% no-repeat`;
/** Struck so many times, `gap` ms apart. */
const shakes = (after: number, times: number, gap: number, deg: number): Move => ({
  after, ms: times * gap, ease: "linear",
  frames: [[0, "none"], ...Array.from({ length: times }, (_, i): readonly (readonly [number, string])[] => [[(i + 0.2) / times, `rotate(${deg}deg)`], [(i + 0.55) / times, `rotate(${-deg / 3}deg)`], [(i + 0.9) / times, "none"]]).flat(), [1, "none"]],
});
/** Up out of where it lies, and back into it. */
const leaps = (after: number, high: number, deg: number): Move => ({ after, ms: 620, frames: [[0, "none"], [0.42, `translate(0u, ${-high}u) rotate(${deg}deg)`], [0.86, "translate(0u, 6u)"], [1, "none"]] });

/** The roll is pulled up over the desk, and let go: its head stays where it is cut off. */
const pulled = (after: number, ms: number, to: number): Move => {
  const long = (k: number): string => `translateY(${(50 * (k - 1)).toFixed(1)}%) scaleY(${k})`;
  return { after, ms, frames: [[0, "none"], [0.4, long(to)], [0.78, long(1.05)], [1, "none"]] };
};

const LETTERS = "#2f241c", STONE = "#80736c";

export const LATER: Readonly<Record<string, Stirs>> = {
  // ---- the town ----
  yard: stirs(
    {
      yard: {
        egg: { cut: [[548, 1186], [544, 1130], [575, 1086], [610, 1076], [648, 1086], [676, 1130], [672, 1186]], pin: [610, 1186] },
        head: { cut: [[690, 560], [740, 420], [930, 370], [1100, 390], [1200, 480], [1230, 620], [1200, 730], [1100, 745], [1040, 720], [1000, 730], [940, 810], [880, 856], [800, 836], [720, 720]], pin: [960, 800], lives: twitches(3800, "skewX(2.4deg)", "skewX(-1.6deg)") },
        door: { cut: [[1368, 346], [1560, 200], [1660, 126], [1740, 84], [1820, 84], [1820, 3016], [1740, 3016], [1560, 2866], [1368, 2716]], pin: [1370, 1530] },
      },
    },
    [
      { dusk: true, limbs: { head: nods(0, -5), door: { after: 260, ms: 700, frames: [[0, "none"], [1, "perspective(5200u) rotateY(-30deg)"]] } }, heard: [{ sound: "door.shuts", after: 760, gain: -5 }] },
      { dusk: true, limbs: { door: shakes(420, 4, 300, 1), egg: leaps(440, 60, 8) }, heard: [{ sound: "watch.knocks", after: 460, gain: -3 }, { sound: "watch.knocks", after: 760, gain: -4, rate: 1.04 }, { sound: "watch.knocks", after: 1060, gain: -3, rate: 0.97 }] },
      { limbs: { egg: goes(60, 660, "translate(-30u, -170u) rotate(-14deg)", "translate(-7400u, -300u) rotate(-420deg)"), head: nods(120, -5) }, heard: [{ sound: "chips.chalk", after: 620, gain: -4 }, { sound: "taster.ate", after: 820, gain: -4 }] },
    ],
  ),
  // The rope is let down, and the bed gives under her.
  dent: stirs(
    {
      "dent-across": {
        rope: { cut: [[1424, 222], [1446, 212], [1478, 206], [1512, 280], [1546, 370], [1566, 470], [1576, 560], [1574, 660], [1562, 760], [1540, 850], [1508, 950], [1470, 1026], [1430, 1018], [1470, 930], [1500, 840], [1520, 740], [1530, 640], [1530, 560], [1518, 460], [1494, 370], [1464, 300]], pin: [1438, 1040], ink: "#e0d5c7", margin: 3, lives: { ms: 2100, over: true, frames: ["none", "skewX(1.4deg)"] } },
      },
    },
    [
      { dusk: true, limbs: { rope: turns(0, 520, 62, 1.12) }, pieces: { "dent-across": { after: 420, ms: 560, frames: [[0, "none"], [0.3, "translateY(1.4%) scale(1.006, .965)"], [0.62, "translateY(.4%) scale(1, 1.008)"], [1, "none"]] } }, heard: [{ sound: "chips.brass", after: 40 }, { sound: "falls.cloth", after: 480, gain: 2 }] },
      { limbs: { rope: { ms: 1200, frames: [[0, "none"], [0.2, "skewX(-9deg)"], [0.45, "skewX(5deg)"], [0.7, "skewX(-2.6deg)"], [1, "none"]] } }, heard: [{ sound: "claw.shut", after: 160, gain: -8 }, { sound: "claw.shut", after: 620, rate: 0.9, gain: -6 }] },
    ],
  ),
  // The waiter has the lid by its knob, over a dish with nothing on it yet.
  butter: stirs(
    {
      butter: {
        hand: { cut: [[340, 1234], [322, 1240], [294, 1228], [264, 1190], [256, 1140], [256, 1100], [310, 1030], [350, 1006], [380, 986], [440, 988], [560, 1024], [700, 1040], [790, 1042], [830, 1074], [850, 1130], [836, 1210], [780, 1212], [690, 1212], [560, 1170], [510, 1186], [474, 1204], [446, 1202], [436, 1180], [446, 1156], [466, 1136], [460, 1108], [430, 1088], [398, 1098], [384, 1120], [392, 1148], [380, 1162], [376, 1198], [350, 1212]], pin: [840, 1130], lives: sways(0.7, 1500) },
        lid: { cut: [[320, 1250], [340, 1232], [350, 1212], [376, 1198], [380, 1162], [392, 1148], [384, 1120], [398, 1098], [430, 1088], [460, 1108], [466, 1136], [446, 1156], [436, 1180], [446, 1202], [474, 1204], [492, 1212], [560, 1204], [700, 1262], [800, 1360], [880, 1440], [880, 1540], [760, 1640], [560, 1710], [330, 1740], [140, 1735], [10, 1690], [10, 1600], [40, 1470], [110, 1360], [220, 1270]], pin: [840, 1130], margin: 4, lives: sways(0.7, 1500) },
        boat: { cut: [[968, 1348], [980, 1306], [1040, 1296], [1130, 1300], [1190, 1276], [1280, 1272], [1350, 1284], [1386, 1310], [1392, 1350], [1382, 1400], [1350, 1450], [1300, 1492], [1324, 1536], [1304, 1564], [1220, 1578], [1150, 1566], [1130, 1534], [1158, 1512], [1130, 1486], [1090, 1440], [1056, 1392], [1010, 1368]], pin: [1390, 1330], ink: "linear-gradient(#56694f, #56694f) 100% 0 / 41.4% 38.7% no-repeat, linear-gradient(#ecd2b1, #ecd2b1) 100% 100% / 43.6% 61.3% no-repeat", margin: 3 },
        head: { cut: [[780, 330], [820, 210], [930, 110], [1080, 80], [1240, 110], [1340, 220], [1346, 310], [1310, 390], [1290, 470], [1240, 540], [1210, 610], [1150, 612], [1080, 664], [980, 620], [890, 570], [840, 440], [830, 330]], pin: [1230, 590], lives: twitches(4200, "skewX(1.6deg)", "skewX(-1.2deg)") },
      },
    },
    [
      { limbs: { hand: turns(0, 520, 15), lid: turns(0, 520, 15), boat: { after: 260, ms: 1200, frames: [[0, "none"], [0.3, "rotate(-22deg)"], [0.72, "rotate(-22deg)"], [1, "none"]] }, head: nods(120, 5) }, heard: [{ sound: "chips.brass", after: 0, gain: -4 }, { sound: "taster.fork", after: 420 }, { sound: "taster.ate", after: 900, gain: -2 }] },
      { limbs: { hand: { after: 40, ms: 420, frames: [[0, "none"], [0.4, "rotate(-7deg)"], [1, "rotate(4deg)"]] }, lid: { after: 40, ms: 440, ease: "cubic-bezier(.5,0,.8,.6)", frames: [[0, "none"], [0.7, "translate(234u, 339u) rotate(14deg)"], [0.86, "translate(234u, 312u) rotate(11deg)"], [1, "translate(234u, 339u) rotate(14deg)"]] }, head: nods(320, 6) }, heard: [{ sound: "falls.brass", after: 330 }] },
      { limbs: { lid: { ms: 760, ease: "linear", frames: [[0, "none"], [0.24, "translate(-300u, -420u) rotate(-30deg)"], [0.55, "translate(-2600u, -800u) rotate(-140deg)"], [0.99, "translate(-7400u, 400u) rotate(-400deg)"], [1, GONE]] }, hand: turns(0, 300, 26), boat: shakes(90, 4, 130, 9), head: { ms: 520, frames: [[0, "none"], [0.4, "rotate(14deg)"], [1, "rotate(9deg)"]] } }, heard: [{ sound: "chips.brass", after: 0 }, { sound: "falls.brass", after: 480 }] },
    ],
  ),
  // One lock, and the brother who opens it.
  locks: stirs(
    {
      "locks-smith": {
        bow: { cut: [[1190, 418], [1170, 260], [1220, 90], [1330, -10], [1500, -20], [1660, 20], [1770, 150], [1806, 296], [1790, 318], [1650, 344], [1600, 352], [1570, 260], [1530, 200], [1470, 190], [1410, 230], [1390, 300], [1394, 372], [1360, 388]], pin: [1710, 330] },
        head: { cut: [[240, 560], [340, 340], [560, 190], [780, 190], [950, 270], [1050, 430], [1140, 860], [1090, 980], [980, 1040], [820, 1014], [660, 936], [600, 900], [500, 890], [470, 960], [380, 900], [280, 830]], pin: [760, 1000], lives: twitches(4600, "skewX(-1.6deg)", "skewX(1.2deg)") },
      },
      "locks-brother": {
        hand: { cut: [[230, 640], [260, 490], [380, 480], [450, 560], [440, 640], [490, 890], [560, 930], [612, 1100], [630, 1250], [598, 1400], [566, 1700], [530, 1900], [460, 2060], [330, 2140], [190, 2080], [136, 1950], [150, 1790], [280, 1480], [160, 1250], [180, 1050], [310, 930], [420, 890], [410, 780], [330, 690]], pin: [320, 2060], ink: "linear-gradient(90deg, transparent 28.4%, #e6c69e 28.4%)", lives: twitches(2600, "rotate(1.4deg)", "rotate(-1deg)") },
      },
    },
    [
      { limbs: { bow: { ms: 760, frames: [[0, "none"], [0.24, "translate(0u, -60u) rotate(24deg)"], [0.6, "translate(0u, -60u) rotate(24deg)"], [0.74, "none"], [0.82, "translate(0u, 10u)"], [1, "none"]] }, head: nods(420, -5) }, heard: [{ sound: "snail.shuts", after: 60, gain: -6, rate: 1.3 }, { sound: "jaw.shut", after: 540, gain: -4 }] },
      { limbs: { hand: shakes(0, 5, 170, 3.4), bow: { after: 860, ms: 340, ease: "cubic-bezier(.2,.8,.4,1)", frames: [[0, "none"], [0.6, "translate(0u, -60u) rotate(30deg)"], [1, "translate(0u, -60u) rotate(24deg)"]] }, head: { after: 960, ms: 420, frames: ["none", "skewX(-6deg)"] } }, heard: [{ sound: "tick", after: 60 }, { sound: "tick", after: 390 }, { sound: "tick", after: 650 }, { sound: "jaw.cock", after: 870 }] },
    ],
  ),
  // Out of the cupboard with it, and the others hang there as they did.
  cupboard: stirs(
    {
      cupboard: {
        heavy: { cut: [[170, 1186], [206, 1140], [224, 1096], [234, 1062], [280, 1052], [340, 1064], [372, 1096], [366, 1134], [400, 1172], [422, 1210], [434, 1280], [428, 1350], [404, 1420], [388, 1500], [392, 1548], [416, 1610], [430, 1700], [436, 1800], [430, 1890], [408, 1910], [402, 2040], [396, 2100], [402, 2180], [386, 2250], [382, 2330], [366, 2420], [356, 2520], [360, 2590], [416, 2646], [410, 2664], [320, 2664], [180, 2664], [176, 2640], [196, 2600], [200, 2520], [172, 2380], [168, 2000]], pin: [300, 2660], ink: "#2b3651", margin: 2 },
        one: { cut: [[666, 1196], [700, 1150], [722, 1104], [726, 1066], [770, 1054], [830, 1064], [868, 1096], [866, 1132], [892, 1160], [914, 1200], [914, 1900], [908, 2040], [896, 2100], [898, 2180], [882, 2250], [884, 2330], [866, 2420], [858, 2520], [866, 2590], [914, 2640], [908, 2664], [830, 2664], [694, 2664], [692, 2640], [708, 2600], [714, 2500], [680, 2360], [680, 2290], [704, 2210], [700, 2100], [682, 1900], [680, 1720], [686, 1600], [712, 1540], [704, 1470], [676, 1400], [690, 1300]], pin: [800, 2660], ink: "#2b3651", margin: 2 },
        tag: { cut: [[568, 1660], [582, 1636], [606, 1650], [634, 1674], [640, 1812], [548, 1828], [536, 1690]], pin: [584, 1600], ink: "#aa9c8b", lives: sways(2.6, 1500) },
        head: { cut: [[1296, 870], [1290, 650], [1400, 560], [1540, 530], [1660, 570], [1716, 650], [1800, 670], [1820, 780], [1760, 880], [1690, 892], [1630, 880], [1590, 850], [1560, 850], [1540, 910], [1480, 960], [1420, 990], [1370, 980], [1330, 900]], pin: [1560, 900], lives: twitches(4400, "skewX(1.8deg)", "skewX(-1.2deg)") },
      },
    },
    [
      { limbs: { one: goes(0, 760, "translate(60u, -90u) rotate(-3deg)", "translate(5600u, 700u) rotate(26deg)"), head: nods(80, 6), tag: swung(7, 1500, 80) }, heard: [{ sound: "strap.goes", after: 60 }, { sound: "draws.suit", after: 700 }] },
      { limbs: { heavy: { ms: 1500, frames: [[0, "none"], [0.14, "rotate(-3deg)"], [0.28, "rotate(3deg)"], [0.42, "rotate(-3deg)"], [0.56, "translate(300u, 60u) rotate(5deg)"], [0.99, "translate(5800u, 260u) rotate(12deg)"], [1, GONE]] }, tag: swung(-9, 1500, 240), head: { after: 560, ms: 620, frames: [[0, "none"], [0.5, "skewX(-7deg)"], [1, "skewX(-4deg)"]] } }, pieces: { cupboard: { after: 60, ms: 760, ease: "linear", frames: [[0, "none"], [0.2, "rotate(-.6deg)"], [0.45, "rotate(.6deg)"], [0.7, "rotate(-.4deg)"], [1, "none"]] } }, heard: [{ sound: "cast.stands", after: 160 }, { sound: "cast.stands", after: 560, rate: 0.92 }] },
    ],
  ),
  // His board is turned round once it is sold.
  acres: stirs(
    {
      "acres-man": {
        board: { cut: [[-10, 830], [240, 822], [360, 818], [610, 806], [620, 1216], [360, 1226], [250, 1230], [-10, 1250]], pin: [300, 1024], ink: "linear-gradient(90deg, transparent 12.6%, #32231b 12.7%, #32231b 13.6%, #c88c58 13.7%, #c88c58 16.9%, #32231b 17%, #32231b 17.9%, transparent 18%)" },
        head: { cut: [[590, 430], [700, 250], [820, 210], [900, 150], [1080, 100], [1260, 160], [1400, 30], [1560, -10], [1800, 100], [1830, 440], [1600, 560], [1510, 650], [1380, 650], [1370, 770], [1250, 790], [1190, 810], [1000, 840], [860, 850], [790, 780], [740, 690], [770, 560], [600, 510]], pin: [1060, 830], lives: twitches(3600, "skewX(2deg)", "skewX(-1.4deg)") },
      },
      "acres-cow": {
        ear: { cut: [[-10, 330], [100, 270], [240, 280], [350, 320], [400, 352], [330, 420], [270, 480], [250, 545], [110, 540], [10, 430]], pin: [330, 400], lives: twitches(2500, "rotate(-16deg)", "rotate(7deg)") },
      },
    },
    [
      { pieces: { 1: { ms: 760, frames: [[0, "none"], [0.18, "rotate(-3deg)"], [0.34, "rotate(3deg)"], [0.72, "translateY(-62%) rotate(-7deg)"], [1, "translateY(-46%) rotate(-5deg)"]] } }, limbs: { head: nods(420, 5) }, heard: [{ sound: "prised", after: 120 }, { sound: "falls.big", after: 640, gain: -8 }] },
      { limbs: { board: { ms: 560, frames: [[0, "none"], [0.5, "scaleX(0)"], [0.78, "scaleX(-1.06)"], [1, "scaleX(-1)"]] }, head: nods(300, -6) }, heard: [{ sound: "turn.over", after: 60 }, { sound: "pin", after: 460 }] },
      { limbs: { head: nods(0, 8), ear: shakes(200, 3, 220, -16) }, heard: [{ sound: "taster.fork", after: 260 }, { sound: "taster.ate", after: 640, gain: -4 }] },
    ],
  ),
  // The arm he is selling has some life in it.
  left: stirs(
    {
      left: {
        claw: { cut: [[1504, 624], [1580, 560], [1610, 500], [1710, 430], [1840, 430], [1990, 560], [1990, 700], [1920, 820], [1840, 890], [1770, 800], [1700, 740], [1650, 760], [1580, 792], [1520, 740], [1496, 680]], pin: [1520, 700], lives: twitches(3000, "rotate(-5deg)", "rotate(4deg)") },
        head: { cut: [[390, 420], [420, 290], [520, 205], [640, 190], [780, 245], [870, 380], [896, 440], [870, 560], [892, 640], [850, 740], [760, 776], [640, 740], [560, 660], [480, 580], [430, 510]], pin: [640, 740], lives: twitches(4700, "skewX(-1.6deg)", "skewX(1.2deg)") },
      },
    },
    [
      { limbs: { claw: { after: 260, ms: 900, frames: [[0, "none"], [0.2, "rotate(-24deg)"], [0.4, "rotate(16deg)"], [0.6, "rotate(-20deg)"], [0.8, "rotate(12deg)"], [1, "none"]] }, head: nods(80, -4) }, pieces: { left: { ms: 520, frames: [[0, "none"], [0.5, "translate(5%, -1%) rotate(1.4deg)"], [1, "translate(2.4%, 0%)"]] } }, heard: [{ sound: "limb.on", after: 240 }, { sound: "pincers", after: 520, gain: -4 }] },
      { limbs: { claw: swung(-10, 1300, 160), head: nods(0, -7) }, heard: [{ sound: "strap.goes", after: 60 }, { sound: "limb.off", after: 220 }, { sound: "limb.off", after: 520, rate: 0.93 }] },
      { limbs: { head: { ms: 520, frames: [[0, "none"], [0.6, "rotate(9deg)"], [1, "rotate(7deg)"]] }, claw: { after: 160, ms: 520, frames: [[0, "none"], [1, "rotate(30deg)"]] } }, heard: [{ sound: "barber.sews", after: 360, gain: -4 }] },
    ],
  ),
  // Loy waves to them, and three of the crowd have their backs to her.
  steps: stirs(
    {
      steps: {
        hand: { cut: [[1504, 520], [1560, 440], [1560, 396], [1596, 370], [1604, 330], [1574, 220], [1584, 110], [1640, 10], [1730, -5], [1800, 90], [1796, 200], [1740, 330], [1756, 390], [1736, 440], [1752, 600], [1680, 616], [1580, 600], [1520, 560]], pin: [1620, 600], lives: sways(6, 560) },
        left: { cut: [[150, 1390], [190, 1300], [200, 1210], [200, 1110], [260, 1020], [330, 960], [420, 936], [520, 960], [576, 1010], [608, 1080], [600, 1190], [630, 1290], [664, 1380], [668, 1416], [720, 1450], [800, 1540], [850, 1650], [866, 1730], [836, 1800], [806, 1800], [780, 1730], [740, 1716], [760, 1840], [740, 1880], [620, 1930], [440, 1900], [300, 1790], [200, 1620], [180, 1460]], pin: [470, 1020], ink: "linear-gradient(90deg, transparent 37%, #434a77 37%)" },
        head: { cut: [[790, 330], [810, 210], [900, 125], [1000, 110], [1115, 155], [1172, 260], [1172, 360], [1150, 505], [1060, 520], [980, 490], [940, 446], [870, 480], [806, 400]], pin: [1010, 500], lives: twitches(3900, "skewX(-1.8deg)", "skewX(1.4deg)") },
        one: { cut: [[130, 3090], [130, 3010], [220, 2930], [236, 2830], [300, 2766], [390, 2756], [470, 2806], [560, 2820], [594, 2880], [530, 2936], [534, 3080], [490, 3110], [400, 3108], [330, 3112], [250, 3112]], pin: [370, 3110], ink: STONE, lives: twitches(3100, "rotate(-2.4deg)", "rotate(1.4deg)") },
        two: { cut: [[806, 2900], [850, 2810], [960, 2764], [1070, 2796], [1122, 2880], [1112, 2960], [1136, 3030], [1080, 3090], [960, 3094], [860, 3084], [804, 3020], [830, 2976]], pin: [970, 3096], ink: STONE, lives: twitches(3700, "rotate(2.4deg)", "rotate(-1.4deg)") },
        three: { cut: [[1380, 2880], [1410, 2806], [1530, 2796], [1560, 2766], [1650, 2756], [1770, 2806], [1784, 2900], [1874, 2990], [1860, 3064], [1760, 3064], [1720, 3096], [1620, 3104], [1520, 3104], [1470, 3090], [1476, 2990]], pin: [1600, 3100], ink: STONE, lives: twitches(2700, "rotate(-2deg)", "rotate(1.6deg)") },
      },
    },
    [
      { limbs: { left: { ms: 760, frames: [[0, "none"], [0.4, "rotate(64deg)"], [0.6, "rotate(50deg)"], [1, "rotate(54deg)"]] }, one: nods(300, 6), two: nods(360, 6), three: nods(420, 6) }, heard: [{ sound: "loy.arm", after: 60 }, { sound: "chips.chitin", after: 380, gain: -4 }] },
      { limbs: { three: { ms: 900, frames: [[0, "none"], [0.3, "rotate(13deg)"], [0.75, "rotate(13deg)"], [1, "none"]] }, head: nods(260, -4) }, heard: [{ sound: "pen", after: 220 }, { sound: "pen.runs", after: 420, gain: -4 }] },
      { limbs: { one: turns(60, 420, 20), two: turns(140, 420, 17), three: turns(0, 420, -19), head: { after: 240, ms: 420, frames: ["none", "skewX(6deg)"] }, left: { after: 320, ms: 420, frames: ["none", "rotate(24deg)"] } }, heard: [{ sound: "patters", after: 200 }, { sound: "patters", after: 620, rate: 0.94 }] },
    ],
  ),

  // ---- the King ----
  clerk: stirs(
    {
      clerk: { head: { cut: [[716, 440], [730, 370], [746, 250], [820, 150], [950, 106], [1090, 124], [1210, 200], [1270, 290], [1296, 370], [1250, 466], [1190, 450], [1150, 480], [1146, 560], [1090, 650], [1040, 706], [960, 724], [890, 670], [860, 560], [820, 506], [760, 500]], pin: [1050, 690], lives: { ms: 2300, over: true, frames: ["skewX(1.8deg)", [0.85, "skewX(-1.8deg)"], "skewX(-1.8deg)"] } } },
      "clerk-roll": { curl: { cut: Array.from({ length: 20 }, (_, i): At => [1440 + 182 * Math.cos((i * Math.PI) / 10), 3090 + 182 * Math.sin((i * Math.PI) / 10)]), pin: [1440, 3090], ink: "#eac8a1" } },
    },
    [
      { limbs: { head: nods(160, 6), curl: { ms: 900, frames: ["none", "rotate(-360deg)"] } }, pieces: { "clerk-roll": pulled(0, 900, 0.86) }, heard: [{ sound: "pen", after: 60 }, { sound: "taster.ate", after: 760, gain: -4 }] },
      { limbs: { head: { ms: 760, frames: [[0, "none"], [0.2, "skewX(6deg)"], [0.45, "skewX(-6deg)"], [0.7, "skewX(4deg)"], [1, "none"]] }, curl: { after: 100, ms: 700, frames: ["none", "rotate(360deg)"] } }, pieces: { "clerk-roll": pulled(60, 800, 0.8) }, heard: [{ sound: "pen.strikes", after: 200 }, { sound: "pen", after: 480 }] },
      { limbs: { head: { ms: 420, frames: [[0, "none"], [0.5, "translate(30u, -70u) rotate(13deg)"], [1, "translate(20u, -50u) rotate(10deg)"]] }, curl: { after: 80, ms: 1200, ease: "cubic-bezier(.2,.5,.3,1)", frames: ["none", "rotate(-1080deg)"] } }, pieces: { "clerk-roll": pulled(40, 900, 0.6) }, heard: [{ sound: "pen.strikes", after: 120 }, { sound: "pen.runs", after: 420 }] },
    ],
  ),
  // Her letters, a drawer to every year or two; and his armour on its stand.
  rooms: stirs(
    {
      rooms: {
        a: { cut: [[222, 2352], [226, 2300], [286, 2250], [310, 2214], [410, 2214], [520, 2240], [560, 2212], [680, 2216], [746, 2230], [742, 2290], [716, 2352]], pin: [480, 2352], ink: LETTERS },
        b: { cut: [[196, 2648], [198, 2596], [270, 2550], [300, 2512], [390, 2512], [490, 2540], [540, 2510], [640, 2500], [744, 2520], [742, 2590], [700, 2648]], pin: [460, 2648], ink: LETTERS },
        c: { cut: [[206, 2952], [210, 2896], [250, 2850], [276, 2812], [400, 2800], [500, 2810], [600, 2804], [744, 2820], [742, 2890], [694, 2952]], pin: [460, 2952], ink: LETTERS },
        d: { cut: [[1340, 2350], [1270, 2280], [1262, 2222], [1350, 2208], [1470, 2230], [1500, 2210], [1590, 2196], [1690, 2196], [1740, 2220], [1810, 2300], [1806, 2350]], pin: [1560, 2350], ink: LETTERS },
        e: { cut: [[1350, 2648], [1280, 2570], [1272, 2510], [1390, 2496], [1500, 2510], [1590, 2490], [1690, 2500], [1750, 2560], [1816, 2600], [1814, 2648]], pin: [1560, 2648], ink: LETTERS },
        f: { cut: [[1344, 2952], [1280, 2880], [1270, 2816], [1390, 2800], [1500, 2810], [1600, 2794], [1740, 2810], [1760, 2860], [1824, 2900], [1820, 2952]], pin: [1560, 2952], ink: LETTERS },
        arm: { cut: [[1400, 1080], [1412, 1046], [1500, 1016], [1560, 966], [1620, 954], [1700, 990], [1690, 1060], [1712, 1110], [1690, 1150], [1670, 1180], [1640, 1330], [1668, 1390], [1650, 1430], [1670, 1540], [1650, 1600], [1610, 1690], [1510, 1720], [1490, 1670], [1530, 1590], [1500, 1620], [1464, 1600], [1480, 1440], [1500, 1380], [1480, 1340], [1500, 1310], [1440, 1200], [1430, 1140]], pin: [1580, 980], lives: sways(0.9, 2100) },
        other: { cut: [[610, 1080], [598, 1046], [510, 1016], [450, 966], [390, 954], [308, 990], [318, 1060], [296, 1110], [318, 1150], [340, 1180], [370, 1330], [340, 1390], [360, 1430], [340, 1540], [360, 1600], [400, 1690], [500, 1720], [520, 1670], [480, 1590], [510, 1620], [546, 1600], [530, 1440], [510, 1380], [530, 1340], [510, 1310], [570, 1200], [580, 1140]], pin: [430, 980], lives: sways(0.9, 1800, 400) },
      },
    },
    [
      { limbs: { a: leaps(0, 330, -7), d: leaps(90, 330, 7), b: leaps(180, 300, 6), e: leaps(270, 300, -6), c: leaps(360, 300, -7), f: leaps(450, 300, 7) }, heard: [{ sound: "leaf.falls", after: 0 }, { sound: "turn.over", after: 240 }, { sound: "leaf.falls", after: 480, rate: 0.92 }] },
      { limbs: { arm: goes(0, 760, "translate(60u, -60u) rotate(-24deg)", "translate(-7400u, -500u) rotate(-300deg)"), other: swung(7, 1400, 60) }, heard: [{ sound: "strap.goes", after: 40 }, { sound: "limb.off", after: 160 }, { sound: "sets.plates", after: 720 }] },
      { dusk: true, limbs: { other: { after: 620, ms: 900, frames: ["none", "rotate(13deg)"] }, arm: { after: 760, ms: 900, frames: ["none", "rotate(-13deg)"] } }, heard: [{ sound: "sets.plates", after: 900, gain: -9 }] },
    ],
  ),
  // They pour it down the seam a bucket at a time.
  vinegar: stirs(
    {
      vinegar: {
        pours: { cut: [[1106, 768], [1130, 752], [1172, 810], [1202, 890], [1196, 950], [1164, 952], [1150, 890], [1124, 830]], pin: [1120, 770], ink: "#e5cfb3", lives: { ms: 260, over: true, frames: ["scaleX(.94)", "scaleX(1.12)"] } },
        head: { cut: [[796, 300], [830, 220], [950, 200], [1060, 230], [1096, 320], [1070, 384], [1010, 400], [1000, 450], [950, 470], [900, 450], [880, 400], [860, 350], [806, 346]], pin: [900, 420], lives: twitches(3300, "skewX(-2deg)", "skewX(1.4deg)") },
        bucket: { cut: [[332, 1850], [400, 1796], [500, 1786], [610, 1800], [642, 1850], [626, 1930], [613, 1982], [597, 1997], [568, 2037], [539, 2057], [539, 2025], [528, 2009], [510, 2031], [501, 2066], [501, 2098], [440, 2100], [408, 2086], [400, 2030], [394, 1996], [362, 1984], [338, 1930]], pin: [490, 1950], ink: LADDER, lives: { ms: 1700, over: true, frames: ["none", "translate(0u, -14u)"] } },
      },
    },
    [
      { limbs: { pours: { ms: 1300, frames: [[0, "none"], [0.2, "scale(2.3, 1.45)"], [0.75, "scale(2.3, 1.45)"], [1, "none"]] }, head: nods(0, -6), bucket: leaps(700, 90, 0) }, heard: [{ sound: "vinegaroon.squirts", after: 80 }, { sound: "vinegaroon.burns", after: 420, gain: -3 }] },
      { limbs: { bucket: goes(0, 700, "translate(-60u, -120u) rotate(-10deg)", "translate(-7000u, 900u) rotate(-200deg)"), head: nods(200, 5) }, heard: [{ sound: "their.wood", after: 60 }, { sound: "vinegaroon.squirts", after: 380, gain: -5 }] },
    ],
  ),
  // Pask has a chain on the King's shell to measure it.
  neck: stirs(
    {
      neck: {
        chain: { cut: [[1112, 1640], [1150, 1600], [1186, 1580], [1224, 1610], [1226, 1740], [1200, 1860], [1184, 2100], [1194, 2300], [1200, 2500], [1200, 2700], [1172, 2800], [1172, 2980], [1140, 3084], [1100, 3084], [1078, 2980], [1080, 2500], [1090, 2100], [1090, 1860]], pin: [1190, 1590], lives: sways(0.8, 1500) },
        arm: { cut: [[84, 1990], [110, 1960], [180, 1944], [250, 1950], [276, 1990], [264, 2090], [296, 2200], [334, 2290], [342, 2380], [318, 2410], [316, 2446], [260, 2446], [200, 2410], [156, 2330], [146, 2230], [96, 2100]], pin: [170, 1960], ink: "linear-gradient(90deg, transparent 7.4%, #dbbd95 7.5%)" },
        head: { cut: [[186, 1260], [196, 1110], [264, 1020], [400, 990], [520, 1010], [616, 1070], [640, 1140], [690, 1190], [666, 1280], [620, 1326], [520, 1336], [440, 1310], [370, 1350], [320, 1390], [240, 1350], [200, 1300]], pin: [420, 1330], lives: twitches(3900, "skewX(-2deg)", "skewX(1.4deg)") },
      },
    },
    [
      { limbs: { chain: { ms: 1100, frames: [[0, "none"], [0.1, "rotate(3.4deg)"], [0.24, "rotate(-3deg)"], [0.4, "rotate(2.4deg)"], [0.58, "rotate(-1.6deg)"], [0.8, "rotate(.7deg)"], [1, "none"]] }, head: { ms: 420, frames: [[0, "none"], [0.6, "rotate(-8deg)"], [1, "rotate(-6deg)"]] }, arm: { after: 200, ms: 520, frames: [[0, "none"], [0.7, "rotate(-128deg)"], [1, "rotate(-118deg)"]] } }, pieces: { neck: { after: 260, ms: 420, ease: "linear", frames: [[0, "none"], [0.2, "translate(.5%, -.2%)"], [0.45, "translate(-.4%, .1%)"], [0.7, "translate(.2%, 0%)"], [1, "none"]] } }, heard: [{ sound: "moult.seam", after: 160 }, { sound: "moult.splits", after: 300, gain: -3 }] },
      { limbs: { head: nods(0, 7), chain: swung(2.4, 1300, 120), arm: { after: 60, ms: 900, frames: [[0, "none"], [0.3, "rotate(-84deg)"], [0.66, "rotate(-84deg)"], [1, "none"]] } }, heard: [{ sound: "strap.goes", after: 60 }, { sound: "limb.off", after: 220 }, { sound: "limb.off", after: 520, rate: 0.93 }] },
    ],
  ),
  // The King's claw hangs over him, and it is not asleep.
  saw: stirs(
    {
      "saw-claw": {
        finger: { cut: [[900, 2880], [960, 2850], [1050, 2840], [1130, 2870], [1190, 2940], [1216, 3044], [1180, 3070], [1206, 3140], [1150, 3270], [1140, 3380], [1060, 3480], [980, 3600], [900, 3760], [830, 3950], [790, 4200], [770, 4400], [750, 4540], [690, 4500], [600, 4250], [556, 3900], [580, 3500], [680, 3190], [800, 2970]], pin: [1130, 2940], ink: "linear-gradient(#5b6350 63.2%, transparent 65%)", lives: { ms: 2600, over: true, frames: ["none", [0.35, "none"], "rotate(-3.6deg)"] } },
      },
      "saw-lugg": {
        saw: { cut: [[296, 1900], [360, 1850], [460, 1836], [544, 1850], [552, 1950], [556, 2100], [570, 2210], [630, 2290], [652, 2400], [650, 2424], [760, 2460], [880, 2560], [950, 2700], [966, 2830], [976, 2860], [950, 2910], [900, 2930], [846, 2912], [600, 2850], [260, 2776], [200, 2776], [168, 2720], [172, 2680], [196, 2650], [210, 2520], [260, 2420], [340, 2390], [340, 2330], [368, 2250], [320, 2080]], pin: [440, 1860], ink: "#d0aa82" },
        head: { cut: [[365, 330], [400, 160], [530, 40], [720, -10], [890, 30], [930, 100], [1080, 160], [1096, 290], [1150, 400], [1090, 500], [1010, 560], [820, 540], [720, 500], [640, 560], [560, 550], [420, 490]], pin: [760, 540], lives: twitches(4300, "skewX(-1.8deg)", "skewX(1.2deg)") },
        hand: { cut: [[1420, 1690], [1440, 1560], [1500, 1440], [1620, 1430], [1720, 1300], [1850, 1240], [2000, 1280], [2000, 1480], [1900, 1510], [1740, 1540], [1640, 1610], [1520, 1700]], pin: [1460, 1620], lives: sways(2, 1700) },
      },
    },
    [
      { limbs: { saw: { ms: 1000, frames: [[0, "none"], ...Array.from({ length: 5 }, (_, i): readonly [number, string] => [(i + 1) / 7, i % 2 === 0 ? "rotate(-9deg)" : "rotate(8deg)"]), [1, "none"]] }, finger: { after: 860, ms: 700, frames: [[0, "none"], [0.2, "rotate(-13deg)"], [0.5, "rotate(9deg)"], [1, "none"]] }, head: nods(860, -5) }, heard: [{ sound: "snail.rasps", after: 0 }, { sound: "snail.rasps", after: 360, rate: 0.92 }, { sound: "limb.off", after: 820 }] },
      { limbs: { hand: { ms: 900, frames: [[0, "none"], [0.2, "rotate(-16deg)"], [0.4, "rotate(4deg)"], [0.6, "rotate(-16deg)"], [1, "none"]] }, head: nods(120, 5) }, heard: [{ sound: "barber.sews", after: 420, gain: -4 }] },
    ],
  ),
  // Two old lords hold each other up; and there is a chair.
  notice: stirs(
    {
      "notice-lords": {
        one: { cut: [[506, 230], [560, 80], [700, -10], [880, 0], [1010, 80], [1052, 200], [1036, 330], [1000, 420], [950, 440], [900, 540], [830, 620], [760, 620], [660, 560], [620, 470], [620, 400], [560, 420], [510, 340]], pin: [740, 610], lives: twitches(4400, "skewX(-1.6deg)", "skewX(1.1deg)") },
        medal: { cut: [[676, 1200], [690, 1120], [730, 1090], [730, 1046], [770, 1046], [776, 1090], [816, 1120], [832, 1200], [810, 1270], [752, 1296], [696, 1270]], pin: [750, 1050], ink: "#8f8c70", lives: sways(3, 1500) },
        second: { cut: [[1236, 1240], [1250, 1170], [1290, 1140], [1296, 1096], [1334, 1096], [1338, 1140], [1380, 1170], [1396, 1240], [1376, 1310], [1316, 1336], [1258, 1310]], pin: [1314, 1100], ink: "#77767b", lives: sways(3, 1700, 500) },
      },
      "notice-chair": { seat: { cut: [[300, 2210], [320, 2080], [420, 1960], [620, 1860], [900, 1810], [1200, 1806], [1440, 1830], [1540, 1870], [1550, 2000], [1530, 2050], [1484, 2150], [1500, 2210]], pin: [900, 2210], ink: "linear-gradient(90deg, transparent 29.6%, #32231b 29.7%, #32231b 30.6%, #d3a254 30.7%)", margin: 2 } },
      "notice-sheet": { sheet: { cut: box(-20, 470, 2020, 4720), pin: [945, 230], lives: sways(1.1, 2100) } },
    },
    [
      { pieces: { "notice-lords": { ms: 900, frames: [[0, "none"], [0.4, "translate(4%, 0%) rotate(5.4deg)"], [0.7, "translate(3%, 0%) rotate(3.8deg)"], [1, "translate(3.2%, 0%) rotate(4.2deg)"]] } }, limbs: { medal: swung(14, 1500, 60), second: swung(12, 1500, 120), one: nods(420, 5) }, heard: [{ sound: "draws.suit", after: 100, gain: -4 }, { sound: "shell.leans", after: 360, gain: -4 }] },
      { limbs: { seat: { ms: 620, frames: [[0, "none"], [0.4, "scaleY(.66)"], [1, "scaleY(.72)"]] }, sheet: swung(9, 1700, 260), one: { after: 300, ms: 420, frames: [[0, "none"], [0.6, "rotate(-9deg)"], [1, "rotate(-6deg)"]] }, medal: swung(9, 1400, 300), second: swung(9, 1400, 340) }, pieces: { "notice-chair": { ms: 520, frames: [[0, "none"], [0.4, "translateY(1.4%) scaleY(.972)"], [1, "none"]] } }, heard: [{ sound: "their.wood", after: 80 }, { sound: "on.cloth", after: 60 }] },
    ],
  ),
  // The shell comes off its stand; the stand stays.
  four: stirs(
    {
      four: {
        shell: {
          cut: [[-10, -10], [2010, -10], [2010, 2600], [1880, 2960], [1740, 3110], [1720, 3100], [1720, 3020], [1660, 3030], [1640, 3130], [1610, 3176], [1590, 3170], [1590, 3110], [1600, 3024], [1494, 3024], [1480, 3130], [1400, 3230], [1320, 3270], [1286, 3270], [1230, 3230], [1206, 3180], [1196, 3126], [1160, 3110], [1210, 3222], [1180, 3236], [1110, 3170], [1040, 3024], [840, 3024], [740, 3170], [676, 3236], [650, 3222], [690, 3120], [642, 3130], [626, 3180], [560, 3230], [540, 3260], [500, 3272], [440, 3240], [390, 3150], [372, 3024], [300, 3024], [306, 3110], [320, 3160], [300, 3176], [270, 3110], [266, 3024], [240, 3020], [210, 3100], [180, 3100], [100, 2960], [-10, 2600]],
          pin: [1000, 3240], ink: "linear-gradient(#32231b 3.4%, #895d3e 3.6%) 41.4% 100% / 71% 12.1% no-repeat", margin: 4,
        },
      },
    },
    [
      { dusk: true, limbs: { shell: { after: 240, ms: 700, frames: [[0, "none"], [0.4, "scale(1.008, .985)"], [1, "none"]] } }, heard: [{ sound: "foot.shell", after: 260 }] },
      { limbs: { shell: { ms: 1500, frames: [[0, "none"], [0.14, "translate(0u, -60u) rotate(-2deg)"], [0.26, "none"], [0.42, "translate(0u, -130u) rotate(2.4deg)"], [0.52, "translate(20u, -120u) rotate(1.6deg)"], [0.99, "translate(5200u, -260u) rotate(9deg)"], [1, GONE]] } }, heard: [{ sound: "cast.stands", after: 330 }, { sound: "limb.off", after: 560, rate: 0.8 }, { sound: "foot.shell", after: 900 }] },
    ],
  ),
};
