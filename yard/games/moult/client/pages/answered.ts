// What an event's picture does: what stirs in it while she reads, and what her answer does to it. An answer is given in the
// order its event has them (content/events.ts), and is done as its price is paid (trade.ts); the picture stays as that left
// it for as long as the page is up. A limb is cut in the measure of its piece, 2000 wide; one painted anew is measured again.

import type { SoundName } from "../audio/table.ts";
import type { At } from "./acts.ts";
import type { Limb, Move } from "./lively.tsx";

type Heard = { readonly sound: SoundName; readonly after: number; readonly rate?: number; readonly gain?: number };
type Answer<L extends string> = {
  /** What each limb does; where its piece lies there more than once, `<place> <limb>` is the one at that place on the leaf. */
  readonly limbs?: Readonly<Partial<Record<L | `${number} ${L}`, Move>>>;
  /** Whole pieces, by their place on the leaf (leaves.ts `parts`): a length is in hundredths of the piece. */
  readonly pieces?: Readonly<Record<number, Move>>;
  /** It gets dark. */
  readonly dusk?: true;
  readonly heard?: readonly Heard[];
};
export type Stirs = { readonly limbs: Readonly<Record<string, Readonly<Record<string, Limb>>>>; readonly answers: readonly Answer<string>[] };
const stirs = <P extends string, L extends string>(limbs: Readonly<Record<P, Readonly<Partial<Record<L, Limb>>>>>, answers: readonly Answer<L>[]): Stirs => ({ limbs: limbs as Stirs["limbs"], answers });

/** Hangs, and goes `deg` to either side; the next beside it in another time. */
const sways = (deg: number, ms: number, after = 0): Move => ({ after: -after, ms, over: true, frames: [`rotate(${-deg}deg)`, `rotate(${deg}deg)`] });
/** Lies still for the most of `ms`, and moves at its end. */
const twitches = (ms: number, a: string, b: string): Move => ({ ms, over: true, frames: [[0, "none"], [0.72, "none"], [0.8, a], [0.88, b], [0.94, a], [1, "none"]] });
const nods = (after: number, by = 7): Move => ({ after, ms: 620, frames: [[0, "none"], [0.3, `skewX(${by}deg) scaleY(.965)`], [0.62, `skewX(${-by / 4}deg)`], [1, "none"]] });
/** Set swinging, and it comes to hang as it hung. */
const swung = (deg: number, ms = 1500, after = 0): Move => ({ after, ms, frames: [[0, "none"], [0.12, `rotate(${deg}deg)`], [0.32, `rotate(${-0.7 * deg}deg)`], [0.52, `rotate(${0.45 * deg}deg)`], [0.7, `rotate(${-0.24 * deg}deg)`], [0.86, `rotate(${0.1 * deg}deg)`], [1, "none"]] });
/** Thrown: so far along, so high and turned so often, in its own widths and heights, and it lies where it falls. */
const tossed = (after: number, x: number, high: number, turns: number, down = 0, ms = 640): Move => ({
  after, ms, ease: "linear",
  frames: Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [t, `translate(${(100 * x * t).toFixed(0)}%, ${(100 * (down * t - 4 * high * t * (1 - t))).toFixed(0)}%) rotate(${(360 * turns * t).toFixed(0)}deg)`] as const; }),
});

const FEELER: readonly At[] = [[1485, 1140], [1560, 1135], [1640, 1175], [1690, 1250], [1690, 1322], [1626, 1322], [1636, 1270], [1590, 1206], [1485, 1192]];
const DARK = "#32281f";
/** The middle pole of the three the stag hangs from, where he hid it. */
const POLE = "linear-gradient(90.8deg, transparent 57.2%, #32231b 57.25%, #32231b 57.8%, #8b7f47 57.85%, #8b7f47 60.28%, #32231b 60.33%, #32231b 60.92%, transparent 60.97%)";

export const ANSWERED: Readonly<Record<string, Stirs>> = {
  heap: stirs(
    { heap: { feeler: { cut: FEELER, pin: [1658, 1318], lives: sways(6, 700) } } },
    [
      { dusk: true, heard: [{ sound: "pismire.voice", after: 260, gain: -6 }] },
      { pieces: { 7: tossed(0, -1.6, 2.6, -1), 8: tossed(60, -2.1, 2.2, -1.25, 0.9), 10: tossed(130, -1.3, 1.7, -0.75), 11: tossed(190, -2.6, 3, -1.5, 0.3), 12: tossed(90, -0.8, 1.2, -0.5) }, heard: [{ sound: "falls.chitin", after: 20, gain: -3 }, { sound: "chips.chitin", after: 330 }, { sound: "chips.chalk", after: 560 }] },
      { pieces: { 8: { ms: 700, ease: "cubic-bezier(.5,0,.7,.4)", frames: [[0, "none"], [0.22, "translate(-10%, -40%) rotate(-14deg)"], [1, "translate(-1250%, -60%) rotate(-30deg)"]] } }, limbs: { feeler: { ms: 900, frames: [[0, "none"], [0.2, "rotate(16deg)"], [0.5, "rotate(-12deg)"], [0.75, "rotate(10deg)"], [1, "none"]] } }, heard: [{ sound: "shell.over", after: 60 }, { sound: "pismire.voice", after: 300, gain: -5 }] },
    ],
  ),
  // The plate he has on the hook swings; and what he buys goes on it.
  scales: stirs(
    {
      scales: {
        plate: { cut: [[190, 768], [292, 768], [300, 930], [340, 1090], [420, 1180], [610, 1390], [672, 1560], [560, 1670], [430, 1830], [100, 1920], [70, 1740], [0, 1590], [20, 1360], [120, 1190], [140, 1050], [200, 1050], [210, 930]], pin: [243, 770], lives: sways(1.8, 1500) },
        head: { cut: [[1070, 60], [1680, 60], [1680, 430], [1600, 560], [1592, 612], [1390, 640], [1240, 660], [1140, 640], [1070, 520]], pin: [1390, 630] },
      },
    },
    [
      { limbs: { plate: { ms: 1300, frames: [[0, "none"], [0.12, "scaleY(1.07) rotate(3deg)"], [0.28, "scaleY(.98) rotate(-8deg)"], [0.46, "scaleY(1.02) rotate(6deg)"], [0.64, "rotate(-3.5deg)"], [0.82, "rotate(1.6deg)"], [1, "none"]] }, head: nods(240, -5) }, heard: [{ sound: "falls.brass", after: 60, gain: -4 }] },
      { limbs: { head: nods(0, -6), plate: swung(6, 1500, 200) }, heard: [{ sound: "on.brass", after: 220, gain: -6 }] },
    ],
  ),
  stones: stirs(
    {
      stones: {
        hand: { cut: [[330, 1225], [420, 1215], [540, 1270], [540, 1330], [450, 1412], [430, 1500], [446, 1560], [446, 1650], [370, 1698], [270, 1690], [140, 1650], [76, 1570], [76, 1480], [130, 1396], [262, 1370], [300, 1310]], pin: [430, 1250], lives: sways(1.4, 1300) },
        head: { cut: [[540, 50], [1370, 50], [1370, 430], [1250, 520], [1240, 590], [1160, 580], [1060, 640], [960, 690], [950, 760], [760, 770], [640, 690], [540, 480]], pin: [1040, 640] },
        big: { cut: [[604, 1945], [600, 1870], [640, 1808], [720, 1770], [800, 1770], [872, 1808], [908, 1870], [893, 1940], [830, 1970], [740, 1982], [660, 1970]], pin: [750, 1970], ink: "#71967c" },
      },
    },
    [
      { limbs: { hand: { ms: 900, frames: [[0, "none"], [0.25, "scaleY(1.13) rotate(-2deg)"], [0.5, "scaleY(1.13) rotate(-2deg)"], [1, "none"]] }, head: nods(180, 4) }, heard: [{ sound: "chips.chalk", after: 230 }, { sound: "on.chalk", after: 240, gain: -8 }] },
      { limbs: { head: nods(0, 6), hand: { after: 160, ms: 700, frames: [[0, "none"], [0.4, "rotate(-9deg)"], [1, "none"]] } }, heard: [{ sound: "taster.ate", after: 260, gain: -4 }] },
      { limbs: { big: { ms: 640, ease: "cubic-bezier(.5,0,.8,.5)", frames: [[0, "none"], [0.24, "translate(0u, -190u) scale(1.12)"], [1, "translate(-3400u, -1500u) scale(.8)"]] }, head: nods(260, 5) }, heard: [{ sound: "chips.chalk", after: 40 }] },
    ],
  ),
  // What hangs on his rope sways, each arm in its own time, and he saws.
  trestle: stirs(
    {
      "trestle-rope": {
        claw: { cut: [[500, 300], [680, 300], [920, 540], [910, 700], [900, 860], [1000, 1000], [1000, 1260], [880, 1450], [760, 1450], [620, 1400], [510, 1200], [500, 950], [600, 850], [420, 660], [420, 480]], pin: [585, 300], lives: sways(3, 1500) },
        wing: { cut: [[1040, 392], [1200, 392], [1390, 560], [1420, 720], [1370, 900], [1350, 1060], [1370, 1190], [1330, 1340], [1390, 1560], [1300, 1775], [1190, 1620], [1090, 1660], [1070, 1778], [920, 1720], [920, 1640], [810, 1720], [810, 1520], [960, 1410], [1010, 1240], [1010, 900], [930, 600], [940, 460]], pin: [1115, 394], lives: sways(2.4, 1900, 700) },
        gauntlet: { cut: [[1520, 322], [1650, 322], [1780, 430], [1850, 620], [1840, 780], [1930, 880], [1890, 1280], [1900, 1500], [1880, 1690], [1780, 1778], [1590, 1778], [1590, 1600], [1530, 1720], [1440, 1620], [1450, 1460], [1580, 1330], [1650, 1240], [1640, 1040], [1520, 910], [1450, 700], [1450, 420]], pin: [1585, 324], lives: sways(2.8, 1700, 1200) },
      },
      "trestle-man": {
        saw: { cut: [[250, 890], [330, 890], [440, 1006], [560, 1060], [600, 1082], [700, 1100], [940, 1165], [1000, 1240], [990, 1356], [930, 1356], [900, 1330], [580, 1266], [520, 1262], [510, 1216], [400, 1236], [340, 1130], [130, 1040], [96, 960], [150, 890]], pin: [180, 930], ink: "linear-gradient(90deg, #c9b18b 44%, transparent 44%)", lives: { ms: 620, over: true, frames: ["translate(-30u, -10u)", "translate(22u, 7u)"] } },
        head: { cut: [[600, -10], [1000, -10], [1000, 260], [930, 470], [840, 450], [740, 470], [620, 380], [600, 250]], pin: [760, 420] },
      },
    },
    [
      { limbs: { saw: { ms: 760, ease: "linear", frames: Array.from({ length: 9 }, (_, i) => [i / 8, i % 2 === 0 ? "none" : "translate(-90u, -30u)"] as const) }, claw: swung(9, 1500, 500), wing: swung(-6, 1600, 560) }, heard: [{ sound: "snail.rasps", after: 0 }, { sound: "snail.rasps", after: 380, rate: 0.92 }, { sound: "limb.off", after: 700 }] },
      { limbs: { "0 gauntlet": { ms: 700, ease: "cubic-bezier(.5,0,.8,.5)", frames: [[0, "none"], [0.2, "translate(0u, 60u) rotate(-6deg)"], [1, "translate(-900u, 4200u) rotate(50deg)"]] }, wing: swung(-7, 1600, 120), claw: swung(5, 1500, 160), head: nods(100) }, heard: [{ sound: "strap.goes", after: 80 }, { sound: "sets.plates", after: 480 }] },
      { limbs: { claw: { ms: 900, frames: [[0, "none"], [0.2, "scaleY(1.14)"], [0.42, "scaleY(1)"], [0.6, "scaleY(1.2)"], [0.82, "scaleY(.98)"], [1, "none"]] }, head: nods(200) }, heard: [{ sound: "levers.legs", after: 60 }, { sound: "limb.on", after: 460 }] },
    ],
  ),
  crown: stirs(
    {
      crown: {
        one: { cut: [[694, 640], [740, 566], [850, 540], [960, 566], [1012, 640], [985, 748], [962, 820], [966, 890], [950, 930], [968, 990], [942, 1160], [962, 1262], [948, 1276], [736, 1278], [742, 1210], [790, 1160], [768, 990], [780, 930], [750, 890], [772, 810], [742, 745]], pin: [850, 1272], ink: DARK },
        two: { cut: [[1014, 640], [1060, 566], [1170, 540], [1274, 566], [1312, 640], [1280, 748], [1256, 820], [1274, 890], [1250, 930], [1260, 990], [1230, 1160], [1296, 1250], [1290, 1276], [1068, 1278], [1074, 1210], [1098, 1160], [1050, 990], [1066, 930], [1050, 890], [1076, 820], [1034, 745]], pin: [1180, 1272], ink: DARK },
        head: { cut: [[800, 1640], [1110, 1640], [1124, 1850], [1090, 1892], [1060, 1880], [1000, 1880], [900, 1880], [866, 1872], [860, 1890], [780, 1800]], pin: [980, 1880], ink: DARK, lives: twitches(3400, "skewX(3deg)", "skewX(-3deg)") },
      },
    },
    [
      { limbs: { head: nods(60, 8) }, heard: [{ sound: "taster.ate", after: 240, gain: -4 }] },
      { limbs: { one: { ms: 700, frames: [[0, "none"], [0.2, "translate(0u, -70u) rotate(-13deg)"], [0.4, "none"], [0.6, "translate(0u, -60u) rotate(9deg)"], [0.8, "none"], [1, "none"]] }, two: { after: 90, ms: 760, ease: "linear", frames: [[0, "none"], [0.2, "translate(0u, -60u) rotate(12deg)"], [0.4, "rotate(-6deg)"], [0.6, "rotate(30deg)"], [0.8, "translate(-30u, -20u) rotate(84deg)"], [1, "translate(-40u, 0u) rotate(82deg)"]] }, head: { after: 200, ms: 260, frames: ["none", "skewX(-9deg) scaleY(.95)"] } }, heard: [{ sound: "blow.body", after: 140 }, { sound: "blow.arm", after: 430 }, { sound: "falls.brass", after: 640 }] },
      { pieces: { 1: { ms: 620, ease: "linear", frames: [[0, "none"], [0.1, "translate(-1.4%, -.4%) rotate(-.7deg)"], [0.25, "translate(1.2%, 0%) rotate(.5deg)"], [0.45, "none"], [0.55, "translate(1.6%, -.5%) rotate(.8deg)"], [0.72, "translate(-.8%, 0%) rotate(-.3deg)"], [1, "none"]] } }, limbs: { one: { after: 40, ms: 300, frames: [[0, "none"], [0.5, "translate(0u, -50u)"], [1, "none"]] }, two: { after: 320, ms: 300, frames: [[0, "none"], [0.5, "translate(0u, -50u)"], [1, "none"]] }, head: { after: 60, ms: 260, frames: ["none", "skewX(9deg) scaleY(.94)"] } }, heard: [{ sound: "blow.body", after: 40 }, { sound: "splitter.fist", after: 320, gain: -5 }] },
    ],
  ),
  // His foot will not lie still; and the door is minded, or opened.
  foot: stirs(
    {
      foot: {
        foot: { cut: [[925, 3010], [1070, 2980], [1160, 3010], [1220, 3080], [1282, 3130], [1275, 3180], [1200, 3208], [1040, 3208], [950, 3150], [925, 3060]], pin: [1040, 3000], ink: DARK, lives: twitches(2300, "rotate(-7deg)", "rotate(4deg)") },
        door: { cut: [[606, 1546], [1408, 1540], [1408, 2982], [1150, 2982], [1080, 2966], [920, 3002], [606, 3010]], pin: [606, 2270], ink: DARK },
      },
    },
    [
      { dusk: true, limbs: { foot: { after: 200, ms: 500, frames: ["none", "translate(-20u, -40u) rotate(-10deg)"] } }, heard: [{ sound: "legs.taps", after: 420, gain: -6 }] },
      { limbs: { door: { ms: 820, frames: [[0, "none"], [0.3, "perspective(6000u) rotateY(-26deg)"], [0.6, "perspective(6000u) rotateY(-26deg)"], [1, "none"]] } }, heard: [{ sound: "door.shuts", after: 660, gain: -3 }] },
      { limbs: { door: { ms: 560, ease: "cubic-bezier(.3,.6,.3,1)", frames: [[0, "none"], [0.8, "perspective(6000u) rotateY(-70deg)"], [1, "perspective(6000u) rotateY(-64deg)"]] }, foot: { after: 260, ms: 700, frames: [[0, "none"], [0.2, "rotate(-22deg)"], [0.4, "rotate(8deg)"], [0.6, "rotate(-22deg)"], [0.8, "rotate(4deg)"], [1, "rotate(-12deg)"]] } }, heard: [{ sound: "door.falls", after: 60, gain: -4 }] },
    ],
  ),
  // A snail draws its eyes in.
  lick: stirs(
    {
      lick: {
        one: { cut: [[1190, 1258], [1190, 1100], [1200, 965], [1184, 930], [1200, 890], [1240, 882], [1282, 918], [1272, 965], [1246, 985], [1246, 1100], [1262, 1205], [1252, 1258]], pin: [1222, 1256], lives: sways(4, 1900) },
        two: { cut: [[1254, 1258], [1266, 1206], [1330, 1096], [1402, 1010], [1396, 972], [1430, 942], [1474, 962], [1474, 1002], [1440, 1026], [1390, 1086], [1346, 1180], [1340, 1250]], pin: [1298, 1254], lives: sways(3.4, 1400, 500) },
      },
    },
    [
      { limbs: { one: { ms: 1100, frames: [[0, "none"], [0.16, "scaleY(.3)"], [0.6, "scaleY(.3)"], [1, "none"]] }, two: { after: 70, ms: 1300, frames: [[0, "none"], [0.16, "scale(.6, .3)"], [0.66, "scale(.6, .3)"], [1, "none"]] } }, heard: [{ sound: "snail.draws", after: 0, gain: -2 }, { sound: "snail.rasps", after: 240 }] },
      { limbs: { one: { ms: 260, frames: ["none", "scaleY(.26)"] }, two: { after: 60, ms: 260, frames: ["none", "scale(.6, .26)"] } }, heard: [{ sound: "snail.draws", after: 0 }, { sound: "chips.chalk", after: 200 }, { sound: "sand.slips", after: 260, gain: -4 }] },
    ],
  ),
  // The two look at whom she speaks to.
  squires: stirs(
    {
      squires: {
        one: { cut: [[340, 180], [420, 122], [540, 114], [616, 190], [626, 250], [570, 290], [548, 330], [500, 350], [500, 396], [440, 392], [396, 360], [350, 270]], pin: [520, 340], lives: twitches(4100, "rotate(-3deg)", "rotate(-1deg)") },
        two: { cut: [[832, 180], [900, 84], [1000, 70], [1086, 160], [1102, 200], [1056, 262], [1032, 300], [1004, 330], [1000, 370], [950, 354], [880, 330], [842, 250]], pin: [1004, 320], lives: twitches(3300, "rotate(3deg)", "rotate(1deg)") },
        three: { cut: [[1338, 80], [1420, 14], [1524, 14], [1570, 90], [1556, 190], [1520, 240], [1510, 276], [1412, 276], [1404, 230], [1344, 160]], pin: [1462, 270] },
        letter: { cut: [[1394, 728], [1552, 692], [1568, 772], [1408, 808]], pin: [1480, 750], ink: "#5d585a" },
      },
    },
    [
      { limbs: { letter: { after: 120, ms: 560, ease: "cubic-bezier(.4,0,.8,.6)", frames: [[0, "none"], [0.3, "translate(-20u, -240u) rotate(-10deg) scale(1.3)"], [1, "translate(-4200u, -1300u) rotate(-30deg) scale(1.3)"]] }, three: nods(0, 6), one: { after: 100, ms: 260, frames: ["none", "rotate(11deg)"] }, two: { after: 180, ms: 260, frames: ["none", "rotate(9deg)"] } }, heard: [{ sound: "card.up", after: 140 }] },
      { limbs: { three: { ms: 1000, frames: [[0, "none"], [0.25, "rotate(-9deg) translate(0u, 6u)"], [0.7, "rotate(-9deg) translate(0u, 6u)"], [1, "none"]] }, one: { after: 240, ms: 260, frames: ["none", "rotate(9deg)"] }, two: { after: 160, ms: 260, frames: ["none", "rotate(11deg)"] } }, heard: [{ sound: "jar.opens", after: 60, gain: -3 }] },
    ],
  ),
  // The stag hangs by its hind legs, and swings.
  weight: stirs(
    {
      weight: {
        stag: {
          cut: [
            [930, 1100], [962, 1000], [988, 940], [994, 896], [1018, 896], [1030, 906], [1046, 910], [1060, 906], [1070, 893], [1100, 868], [1112, 890], [1084, 960], [1066, 1010], [1044, 1046], [1120, 1090], [1330, 1090], [1376, 1050], [1374, 1000], [1354, 950], [1336, 880], [1348, 868], [1378, 892],
            [1386, 902], [1400, 908], [1412, 902], [1418, 894], [1430, 894], [1441, 914], [1452, 950], [1470, 1010], [1482, 1060], [1482, 1100], [1500, 1220], [1530, 1460], [1600, 1480], [1650, 1620], [1700, 1900], [1690, 1990], [1630, 1980], [1580, 1700], [1530, 1590], [1500, 1790], [1590, 1860], [1620, 1960], [1650, 2180], [1700, 2340], [1650, 2380], [1590, 2280], [1540, 1970], [1470, 1890], [1450, 1950], [1476, 2064], [1424, 2140], [1540, 2300], [1560, 2380], [1500, 2396], [1460, 2270],
            [1500, 2480], [1470, 2690], [1350, 2900], [1240, 2946], [1210, 2920], [1290, 2850], [1330, 2700], [1320, 2600], [1390, 2520], [1300, 2470], [1330, 2400], [1300, 2350], [1240, 2370], [1200, 2360], [1130, 2346], [1084, 2400], [1130, 2480], [1030, 2480], [1020, 2520], [1080, 2600], [1000, 2610], [1060, 2690], [1000, 2690], [1060, 2790], [1090, 2850], [1040, 2870], [960, 2790], [900, 2620],
            [900, 2470], [950, 2320], [1030, 2230], [930, 2280], [890, 2400], [850, 2390], [880, 2270], [1030, 2140], [970, 2070], [990, 1950], [980, 1880], [920, 1850], [850, 1960], [820, 2160], [770, 2380], [710, 2340], [760, 2060], [820, 1870], [830, 1790], [930, 1760], [906, 1610], [830, 1560], [760, 1700], [710, 1970], [640, 1950], [680, 1740], [780, 1500], [900, 1480], [920, 1300], [880, 1190],
          ],
          pin: [1210, 1095], ink: POLE, lives: { ms: 1900, over: true, frames: ["skewX(-1.6deg)", "skewX(1.6deg)"] },
        },
        head: { cut: [[176, 2050], [330, 1960], [340, 1876], [450, 1842], [566, 1876], [610, 1990], [706, 2050], [690, 2096], [560, 2116], [545, 2200], [470, 2222], [420, 2190], [350, 2110]], pin: [450, 2200] },
        box: { cut: [[572, 2884], [640, 2826], [890, 2826], [1146, 2828], [1160, 2950], [1156, 3330], [1080, 3390], [1080, 3432], [580, 3432]], pin: [860, 3400] },
      },
    },
    [
      { limbs: { box: { after: 120, ms: 620, ease: "linear", frames: [[0, "none"], [0.14, "translate(0u, -110u) rotate(-3deg)"], [0.3, "none"], [0.45, "translate(-120u, -160u) rotate(-6deg)"], [1, "translate(-4600u, -900u) rotate(-14deg)"]] }, stag: { ms: 1500, frames: [[0, "none"], [0.14, "skewX(7deg)"], [0.34, "skewX(-5deg)"], [0.54, "skewX(3deg)"], [0.74, "skewX(-1.6deg)"], [1, "none"]] }, head: { after: 260, ms: 320, frames: ["none", "skewX(9deg) scaleY(.96)"] } }, heard: [{ sound: "blow.body", after: 30 }, { sound: "door.butts", after: 240, gain: -4 }] },
      { limbs: { stag: { after: 60, ms: 560, ease: "linear", frames: [[0, "none"], [0.12, "translate(0u, -26u)"], [0.5, "translate(0u, 480u) skewX(1deg)"], [0.64, "translate(0u, 436u) skewX(-3deg)"], [0.8, "translate(0u, 480u) skewX(-2deg)"], [1, "translate(0u, 480u) skewX(-2deg)"]] }, head: { after: 200, ms: 260, frames: ["none", "skewX(-7deg)"] } }, heard: [{ sound: "strap.goes", after: 40 }, { sound: "falls.chitin", after: 320 }] },
    ],
  ),
};

