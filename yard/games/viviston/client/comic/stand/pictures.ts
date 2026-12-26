// The stand-ins of the intro's pictures (story/comic/pages/), each as large as its panel, drawn by the sentences of the
// script. A picture that has a painting is not drawn here any more.

import { INK, shaken } from "../draw.ts";
import type { Point } from "../page.ts";
import * as long from "./long.ts";
import { ARRIVING } from "./arrival.ts";
import { LASTS } from "./last.ts";
import { PIECES } from "./pieces.ts";
import * as quay from "./quay.ts";
import { CARGO, CHYSS, CREW, DHAN, HUE, type Melk, TALOK, VOKH, bands, box, crane, crates, birdship, her, herEye, herHand, herSeam, humanBust, humanFront, humanSide, humanSits, line, melkArm, melkBust, melkHead, melkStands, oval, path, poly, put, soft, star, uniform, wash } from "./kit.ts";

type Stand = { readonly w: number; readonly h: number; readonly svg: () => string };
const over = <T,>(all: readonly T[], one: (x: T, i: number) => string): string => all.map(one).join("");
const times = (many: number, one: (i: number) => string): string => Array.from({ length: many }, (_, i) => one(i)).join("");

/** The station: a stem with long spars, ships along them as birds, a wood in the crook. */
function station(): string {
  const r = shaken("station");
  const spar = (x: number, y: number, long: number, rise: number, thick: number, ships: number): string => {
    const end: Point = [x + long, y - rise], at = (k: number): Point => [x + long * k, y - rise * k - Math.sin(k * Math.PI) * 14];
    return `${soft([[x, y - thick], at(0.5), [end[0], end[1] - 3], [end[0], end[1] + 3], [at(0.5)[0], at(0.5)[1] + thick * 0.9], [x, y + thick]], HUE.ivory)}${times(ships, (i) => { const k = 0.14 + (0.82 * (i + 0.5)) / ships, [px, py] = at(k), s = 0.62 + 0.24 * r(); return put(px, py - 16 * s - thick * (1 - k), s, () => birdship(r() > 0.2 ? HUE.ivory : HUE.coral), { flip: long < 0, turn: -6 * r() }); })}${times(Math.round(ships * 0.7), (i) => { const k = 0.2 + (0.76 * (i + 0.5)) / (ships * 0.7), [px, py] = at(k); return put(px, py + 18 + thick * (1 - k), 0.5, () => birdship(HUE.coral), { flip: long < 0, up: -1 }); })}`;
  };
  return [
    bands(1200, 1600, ["#f6ecb2", "#f1ecb8", "#e6eabd", "#d9e8c2", "#cde6c9", "#c2e3ce"]), oval(196, 1010, 66, 66, "#fdf6d2", 0),
    soft([[-40, 1430], [260, 1390], [640, 1440], [1240, 1380], [1240, 1640], [-40, 1640]], "#d4e4c4", 0), soft([[-40, 1510], [420, 1480], [900, 1530], [1240, 1490], [1240, 1640], [-40, 1640]], "#c6dcc0", 0),
    spar(540, 330, 430, 120, 12, 8), spar(520, 410, -420, 90, 12, 8), spar(560, 520, 520, 60, 15, 10), spar(520, 640, -470, 40, 16, 9),
    // The stem.
    soft([[452, 1620], [486, 1200], [500, 800], [506, 480], [520, 200], [534, 120], [548, 200], [566, 480], [586, 800], [620, 1200], [676, 1620]], HUE.ivory), soft([[566, 480], [586, 800], [620, 1200], [676, 1620], [600, 1620], [572, 1200], [556, 800], [552, 480]], HUE.coral, 0),
    // The wood behind glass.
    soft([[400, 760], [390, 640], [452, 560], [542, 536], [634, 560], [696, 640], [684, 760], [610, 816], [470, 816]], "#cfe6d6"), over([[446, 706, 44], [508, 668, 54], [584, 662, 56], [642, 702, 42], [480, 746, 40], [560, 736, 48], [620, 752, 32]] as const, ([x, y, s]) => soft(Array.from({ length: 9 }, (_, i): Point => [x + Math.cos((i / 9) * 6.28) * s * (0.9 + 0.12 * r()), y + Math.sin((i / 9) * 6.28) * s * 0.8]), "#4f7f5c")), line([[470, 806], [440, 620]], 0.7), line([[542, 816], [542, 540]], 0.7), line([[612, 806], [646, 620]], 0.7),
    soft([[380, 772], [540, 800], [704, 772], [690, 822], [540, 848], [394, 822]], HUE.ivory),
    spar(500, 960, -480, 10, 20, 7),
    // The lowest and longest, which bends under her.
    soft([[590, 1112], [760, 1112], [960, 1130], [1180, 1172], [1180, 1184], [960, 1160], [760, 1150], [590, 1160]], HUE.ivory), put(1090, 1130, 0.7, () => birdship()), put(1150, 1146, 0.62, () => birdship(HUE.coral)),
    put(842, 1058, 0.98, () => her({ arms: "hands", cargo: [CARGO[0], CARGO[2], null, CARGO[1], CARGO[3], CARGO[4], CARGO[5]] })), put(800, 1004, 1, () => `${crane([-18, -120], [52, -138], 15)}${put(52, -138, 0.44, () => herHand(CARGO[0]))}`), over([[700, 1108], [780, 1112], [860, 1122], [930, 1130]] as const, ([x, y]) => line([[x, y], [x + 4, y - 14]], 1)),
    times(46, (i) => { const x = 60 + (r() + 1) * 540, y = 140 + (r() + 1) * 560, s = 4 + 2 * r(); return i % 9 === 9 ? "" : path(`M${x - s * 1.6} ${y - s}Q${x - s * 0.5} ${y - s * 0.6} ${x} ${y}Q${x + s * 0.5} ${y - s * 0.8} ${x + s * 1.6} ${y - s * 0.9}`, "none", 0.7); }),
  ].join("");
}

/** The dock from the height of a crane: she fills the middle, the quay runs away along her. */
function dock(): string {
  const r = shaken("dock");
  return [
    bands(1200, 900, ["#8fd0cb", "#9bd6cb", "#abdcca", "#bfe3cb"]), wash(0, 860, 1200, 740, "#cfe5c8"),
    over([[120, 760, 1.5], [70, 600, 1.2], [250, 690, 1.1], [1090, 520, 1.3], [1140, 640, 1]] as const, ([x, y, s]) => put(x, y, s * 1.5, () => birdship(), { turn: -72 })), soft([[-20, 870], [300, 806], [300, 836], [-20, 912]], HUE.ivory),
    // Her flank goes back to the right, the head stands in front.
    soft([[560, 190], [760, 170], [960, 300], [1120, 440], [1230, 520], [1230, 830], [1080, 850], [860, 960], [620, 1010]], HUE.herDark), times(5, (i) => { const x = 850 + i * 74, y = 460 + i * 42, k = 1 - i * 0.13; return `${soft([[x, y + 250 * k], [x, y + 40 * k], [x + 26 * k, y], [x + 52 * k, y + 44 * k], [x + 52 * k, y + 226 * k], [x + 26 * k, y + 262 * k]], HUE.bay)}${i === 2 ? "" : box(x + 6 * k, y + 104 * k, 40 * k, 92 * k, CARGO[(i + 1) % 7]!)}`; }),
    put(1010, 350, 1, () => `${crane([-30, -170], [70, -150], 26, HUE.herDark)}${put(70, -150, 0.72, () => herHand(null, HUE.herDark))}`), put(1130, 450, 1, () => `${crane([-24, -150], [50, -136], 20, HUE.herDark)}${put(50, -136, 0.56, () => herHand(null, HUE.herDark))}`),
    // The crane that works, on her back, seen from behind: the box, and not what holds it.
    path("M836 330L850 44L896 44L914 330Z", HUE.her), path("M880 34L196 92L196 122L884 84Z", HUE.her), path("M206 116h22v420h-22Z", HUE.her), path("M178 532h78v26h-78Z", "#4a3540"), box(132, 556, 170, 98, CARGO[0]), [174, 216, 258].map((x) => line([[x, 560], [x, 650]], 0.8)).join(""),
    soft([[318, 560], [330, 330], [410, 190], [560, 140], [710, 170], [800, 300], [830, 540], [816, 800], [752, 950], [600, 1016], [450, 990], [350, 880], [316, 730]], HUE.her), soft([[318, 700], [420, 830], [600, 868], [760, 820], [824, 700], [816, 800], [752, 950], [600, 1016], [450, 990], [350, 880]], HUE.herDark, 0), soft([[336, 760], [470, 846], [620, 866], [770, 800]], "none", 1.4, true), over([[420, 250, 470, 640], [560, 180, 560, 700], [700, 230, 664, 640]] as const, ([a, b, c, d]) => line([[a, b], [c, d]], 0.8)), over([[372, 420], [500, 330], [640, 320], [760, 440], [520, 520], [640, 560]] as const, ([x, y]) => `${box(x, y, 26, 18, HUE.herLight, 0.7)}${line([[x + 5, y + 9], [x + 21, y + 9]], 0.6)}`), put(416, 700, 0.8, () => herSeam(), { turn: -8 }),
    // The quay: very long, very empty.
    poly([[-20, 1080], [300, 960], [820, 1010], [1230, 836], [1230, 1010], [1000, 1620], [-20, 1620]], HUE.sand), poly([[300, 960], [820, 1010], [1230, 836], [1230, 872], [830, 1076], [290, 1010]], HUE.violet, 0), poly([[-20, 1080], [300, 960], [300, 984], [-20, 1108]], HUE.sandDark), over([[120, 1120, 700, 1620], [500, 1040, 1010, 1320], [820, 1060, 1230, 1000]] as const, ([a, b, c, d]) => line([[a, b], [c, d]], 0.6, "#b79e70")), poly([[1130, 872], [1200, 846], [1200, 880], [1150, 900]], HUE.herLight),
    soft([[120, 1150], [240, 1134], [350, 1152], [240, 1172]], HUE.violet, 0),
    put(30, 1530, 1.24, () => crates("quay", 4, 5)), times(34, () => { const x = 330 + (r() + 1) * 330, y = 1080 + (r() + 1) * 90 + (x > 700 ? -30 : 20); return `${line([[x, y], [x, y - 8]], 1.5)}${line([[x, y], [x - 9, y + 3]], 0.7, HUE.violet)}`; }),
  ].join("");
}

const face = (m: Melk, w: number, h: number, back: string, mood: Parameters<typeof melkBust>[1], arms: Parameters<typeof melkBust>[2] = "shut", s = 1, x = w / 2, y = h * 0.62, flip = false): string => `${back}${put(x, y, s, () => melkBust(m, mood, arms), { flip })}`;

/** The window at the end of the hall, and she in it. */
const window_ = (x: number, y: number, w: number, h: number, eye: Point | null = [0, 0], sky: string = HUE.turquoise, shut = false): string => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${wash(0, 0, w, h, sky)}${soft([[w * 0.1, -20], [w * 0.16, h * 0.5], [w * 0.3, h * 0.86], [w * 0.8, h * 0.96], [w * 1.2, h * 0.9], [w * 1.2, -20]], HUE.her)}${soft([[w * 0.2, h * 0.66], [w * 0.5, h * 0.78], [w * 1.1, h * 0.74], [w * 1.2, h * 0.9], [w * 0.8, h * 0.96], [w * 0.3, h * 0.86]], HUE.herDark, 0)}${line([[w * 0.7, 0], [w * 0.74, h * 0.6]], 0.7)}${eye === null ? (shut ? put(w * 0.56, h * 0.46, (w / 200) * 0.7, () => herSeam()) : "") : put(w * 0.5, h * 0.46, (w / 200) * 0.62, () => herEye(eye))}${wash(0, h * 0.965, w, h * 0.04, HUE.sand)}</svg>${path(`M${x} ${y}h${w}v${h}h${-w}Z`, "none", 1.4)}`;

/** The hall from the side. `shot`: the same in two colours. */
function hall(shot = false): string {
  const wall = shot ? "#e8c84e" : HUE.lilac, far = shot ? "#e0bd42" : HUE.lilacDark, floor = shot ? HUE.dark : HUE.slate;
  return [
    wash(-200, -400, 1504, 960, wall), times(9, (i) => (i === 4 ? "" : soft([[-60 + i * 142, 330], [-60 + i * 142, shot ? -20 : 40], [0 + i * 142, shot ? -140 : -60], [60 + i * 142, shot ? -20 : 40], [60 + i * 142, 330]], far, 0.8))), wash(-200, 330, 1504, 400, floor), line([[-200, 330], [1304, 330]]), times(9, (i) => line([[-300 + i * 200, 560], [100 + i * 110, 330]], 0.5, shot ? "#4f1519" : HUE.slateDark)),
    shot ? path("M466 -300h172v620h-172Z", "#f6e27c") : window_(466, -40, 172, 360, null, HUE.turquoise, true),
    shot ? "" : `${put(0, 0, 1, () => poly([[-200, 392], [760, 392], [800, 420], [-200, 420]], "#d8cfc6"))}`,
  ].join("");
}
const seats: readonly number[] = [120, 226, 332, 438];
function meeting(): string {
  return [
    hall(), over([...CREW].reverse(), (h, i) => put(seats[i]!, 380, 0.92, () => humanSits(h))), put(930, 456, 1.06, () => melkStands(VOKH), { flip: true }), put(1034, 454, 0.94, () => melkStands(CHYSS), { flip: true }),
    // Talok in a chair too small for him.
    path("M808 392L868 392L868 300L876 300L880 470L870 470L866 404L820 404L814 470L806 470Z", "#8c7a92"), put(838, 392, 0.86, () => talokSits(), { flip: true }),
    poly([[-40, 372], [760, 372], [796, 402], [-40, 402]], "#e2d8cc"), poly([[-40, 402], [796, 402], [796, 414], [-40, 414]], "#b9a9a4"), path("M700 414L716 500L728 500L720 414Z", "#b9a9a4"), over(CREW, (_, i) => put(seats[i]! + 66, 374, 0.8, () => `${path("M-5 0L-7 -20L7 -20L5 0Z", "#dff0ea", 0.8)}`)), poly([[700, 366], [742, 366], [746, 376], [696, 376]], "#6b5560"),
  ].join("");
}
/** Talok on a chair, looking right, one leg over the other; the seat at 0, 0. */
const talokSits = (gun = false): string => [
  path("M-30 -6L40 -14L70 0L74 70L98 78L58 78L50 20L-20 26Z", "#5a4750"), path("M-6 0L62 -18L112 22L104 34L58 10L0 26Z", "#6b5560"), soft([[-44, 60], [-52, -40], [-38, -112], [0, -130], [34, -100], [30, -20], [10, 20], [-20, 66]], TALOK.coat), soft([[-50, -70], [-42, -116], [-6, -140], [14, -124], [-14, -98], [-34, -72]], TALOK.pelt), soft([[0, -124], [14, -150], [34, -144], [32, -116], [16, -106]], TALOK.hide), put(28, -152, 0.68, () => melkHead(TALOK, gun ? "shut" : "bored")),
  gun ? put(14, -80, 0.86, () => melkArm(TALOK, "gun"), { turn: 70 }) : `${put(28, -34, 0.76, () => melkArm(TALOK), { turn: -4 })}${put(42, -32, 0.76, () => melkArm(TALOK), { turn: 6 })}`,
].join("");

function shot(): string {
  const r = shaken("shot");
  const recolour = (svg: string): string => svg.replace(/fill="#[0-9a-f]{6}"/g, (f) => { const v = f.slice(7, 13), l = parseInt(v.slice(0, 2), 16) * 0.3 + parseInt(v.slice(2, 4), 16) * 0.59 + parseInt(v.slice(4), 16) * 0.11; return `fill="${l > 178 ? "#f3dc78" : l > 96 ? "#d9a93c" : l > 60 ? HUE.dark : INK}"`; });
  return `<g transform="rotate(-6 552 425) translate(0 262) scale(1.12) translate(-58 -20)">${hall(true)}${recolour([
    over([...CREW].reverse(), (h, i) => put(seats[i]! - 16, 392, 1.16, () => humanSits(h), { turn: -52 })),
    put(880, 470, 1.36, () => melkStands(VOKH, "gun"), { flip: true }), put(1040, 474, 1.24, () => melkStands(CHYSS, "gun"), { flip: true }), path("M808 412L868 412L868 320L876 320L880 490L870 490L866 424L820 424L814 490L806 490Z", "#8c7a92"), put(838, 412, 1.02, () => talokSits(true), { flip: true }),
    poly([[-140, 372], [760, 372], [796, 402], [-140, 402]], "#e2d8cc"), poly([[-140, 402], [796, 402], [796, 414], [-140, 414]], "#b9a9a4"), path("M700 414L716 520L728 520L720 414Z", "#b9a9a4"),
    times(11, () => { const x = 640 + 110 * r(), y = 270 + 90 * r(); return put(x, y, 1, () => box(-17, -5, 34, 10, "#e6e2d2"), { turn: 90 * r() }); }), oval(622, 200, 10, 9, "#fff6d8"),
  ].join(""))}${star(724, 336, 34, "#fffdf6")}${star(690, 214, 44, "#fffdf6")}${star(842, 226, 40, "#fffdf6")}${star(214, 236, 30, "#fffdf6")}${star(318, 270, 24, "#fffdf6")}${star(424, 250, 28, "#fffdf6")}${line([[668, 218], [246, 236]], 1.2)}${line([[700, 340], [448, 262]], 1.2)}${line([[814, 228], [340, 272]], 1.2)}</g>`;
}

/** The grown city, lit, with forty mirrors over it. */
function city(): string {
  const r = shaken("city");
  const tower = (x: number, y: number, w: number, h: number, fill: string): string => `${soft([[x - w / 2, y], [x - w * 0.42, y - h * 0.5], [x - w * 0.5, y - h * 0.82], [x, y - h], [x + w * 0.5, y - h * 0.82], [x + w * 0.42, y - h * 0.5], [x + w / 2, y]], fill)}${times(Math.floor(h / 26), (i) => line([[x - w * 0.3, y - 14 - i * 26], [x + w * 0.3, y - 14 - i * 26]], 0.5, "#c9b18f"))}`;
  return [
    bands(786, 330, ["#f8d2ae", "#f9dab8", "#fae3c6", "#fbebd3"]), times(40, (i) => { const k = i / 39, x = 20 + k * 746, y = 92 - Math.sin(k * Math.PI) * 66 + (i % 2) * 15; return oval(x, y, 6.5, 5, "#fffbe6", 0.7); }),
    times(20, (i) => tower(10 + i * 41, 250 + 6 * r(), 38, 84 + 60 * Math.sin((i / 19) * Math.PI) + 26 * r(), [HUE.city, "#f6e3cf", HUE.rose, HUE.city][i % 4]!)), times(15, (i) => tower(20 + i * 54, 284, 46, 52 + 30 * Math.sin((i / 14) * Math.PI) + 14 * r(), [HUE.leaf, HUE.city, "#f3cfc2"][i % 3]!)), soft([[-20, 268], [200, 250], [420, 262], [640, 248], [810, 262], [810, 340], [-20, 340]], "#f4e4c9"),
    // A doctor with very long fingers and somebody who chats.
    put(108, 318, 0.62, () => `${soft([[-60, 20], [-54, -80], [-20, -112], [20, -100], [40, -40], [30, 20]], "#6fa39a")}${put(6, -146, 0.8, () => humanSide({ ...CREW[2]!, cut: "bald" }))}${times(4, (i) => line([[26, -76 + i * 6], [74, -92 + i * 12], [116, -74 + i * 8]], 1.7, "#e6bf97"))}`), put(214, 330, 0.6, () => `${soft([[-40, 0], [-30, -70], [0, -90], [40, -76], [52, 0]], "#c96f5b")}${put(4, -122, 0.8, () => humanSide({ ...CREW[0]!, cape: undefined as never }, true), { flip: true })}`),
    // The baths.
    oval(400, 306, 108, 26, "#8fcfd0"), oval(400, 300, 92, 18, "#b9e4e0", 0.6), over([[352, 296, 0], [404, 288, 1], [452, 298, 3]] as const, ([x, y, i]) => put(x, y, 0.36, () => `${soft([[-44, 34], [-30, 4], [30, 4], [44, 34]], CREW[i]!.skin)}${put(0, -44, 1, () => humanFront({ ...CREW[i]!, beard: undefined as never, cape: undefined as never }))}`)),
    // A child, and the toy that chases it.
    put(596, 326, 0.42, () => `${path("M-12 -60L-40 -10L-60 2M4 -60L30 -20L20 4", "none", 3, "#3b4a6b")}${soft([[-28, -50], [-24, -110], [14, -116], [26, -54]], "#e0a23e")}${line([[10, -100], [52, -124]], 3, "#8a5a40")}${put(6, -152, 0.8, () => humanSide({ ...CREW[1]!, beard: undefined as never, hair: "#2b2528" }, true))}`), put(690, 322, 0.5, () => `${soft([[-50, -10], [-40, -48], [0, -58], [40, -46], [66, -60], [58, -24], [40, -8]], "#7fb0c9")}${over([-34, -12, 14, 36], (x) => line([[x, -10], [x - 6, 6]], 2))}${oval(-30, -36, 8, 8, "#fffbe6")}${oval(-32, -36, 3, 4, INK, 0)}`),
  ].join("");
}

function headOpened(): string {
  return [
    wash(0, 0, 640, 578, "#8d8aa0"), poly([[0, 330], [640, 290], [640, 578], [0, 578]], HUE.slate), line([[0, 330], [640, 290]]),
    // The lid beside it.
    soft([[470, 470], [500, 440], [570, 436], [612, 462], [600, 500], [540, 520], [484, 504]], CREW[0]!.skin), oval(542, 454, 66, 20, "#efc9b4"), oval(542, 454, 50, 13, "#f3e2cd", 0.7),
    // The head from behind and above, hollow.
    soft([[150, 520], [168, 420], [142, 330], [160, 250], [410, 250], [430, 330], [404, 420], [420, 520], [286, 566]], CREW[0]!.skin), soft([[180, 452], [286, 474], [392, 452]], "none", 0.8, true), soft([[204, 486], [286, 502], [368, 486]], "none", 0.8, true), soft([[412, 330], [440, 322], [446, 368], [420, 390]], CREW[0]!.skin),
    oval(286, 256, 140, 66, "#e79f8c"), oval(286, 258, 122, 54, "#f3e2cd"), `<ellipse cx="286" cy="280" rx="104" ry="34" fill="#c9ab98"/>`,
    line([[250, 268], [200, 236]], 2, "#b23a3a"), line([[318, 266], [372, 236]], 2, "#3f6fa0"), soft([[286, 282], [290, 300], [276, 312]], "none", 3, true, "#3b3d48"), poly([[246, 262], [300, 250], [328, 268], [272, 284]], "#34363f"), poly([[246, 262], [272, 284], [272, 292], [246, 270]], "#22232a"), poly([[272, 284], [328, 268], [328, 276], [272, 292]], "#22232a"), poly([[264, 264], [298, 257], [312, 267], [276, 276]], "#e8e2cf", 0.7), soft([[302, 254], [310, 190], [336, 150], [330, 128]], "none", 1.4, true), oval(330, 124, 5, 5, "#e0b13e"),
    // The two hands that hold it.
    put(112, 470, 1.5, () => melkArm(CHYSS), { turn: 34 }), put(470, 540, 1.36, () => melkArm(CHYSS), { turn: -42, flip: true }),
  ].join("");
}
function chip(): string {
  return [
    wash(0, 0, 446, 578, "#efd9c4"), soft([[-20, 60], [120, 30], [330, 40], [470, 90], [470, 600], [-20, 600]], "#e6c3ae"), soft([[40, 90], [200, 60], [420, 110], [430, 470], [220, 530], [30, 480]], "#f6ead8"),
    line([[90, 120], [30, -10]], 5, "#b23a3a"), line([[360, 130], [420, -10]], 5, "#3f6fa0"), line([[220, 500], [214, 600]], 8, "#3b3d48"), poly([[56, 130], [394, 112], [408, 470], [64, 492]], "#34363f"), times(9, (i) => `${box(40, 160 + i * 35, 18, 14, "#cfc9b4", 0.7)}${box(400, 150 + i * 35, 18, 14, "#cfc9b4", 0.7)}`), poly([[88, 196], [370, 180], [380, 420], [94, 438]], "#efe9d6"),
    // Two more lines, and a thumb has gone through them.
    over([332, 372] as const, (y) => times(13, (i) => line([[116 + i * 18, y - i], [128 + i * 18, y - 2 - i]], 1.6, "#6a6670"))), soft([[84, 330], [130, 304], [260, 312], [392, 290], [420, 340], [372, 372], [350, 420], [250, 404], [150, 430], [90, 400]], "#8e1f26", 0), soft([[150, 330], [250, 336], [360, 318]], "none", 1.2, true, "#6e1219"), soft([[140, 372], [240, 374], [340, 356]], "none", 1.2, true, "#6e1219"),
  ].join("");
}

function hall7(): string {
  return [
    wash(0, 0, 1104, 470, "#aaa5b4"), times(7, (i) => (i === 3 ? "" : soft([[-20 + i * 172, 250], [-20 + i * 172, 20], [50 + i * 172, -80], [120 + i * 172, 20], [120 + i * 172, 250]], "#918da0", 0.8))), window_(480, -30, 150, 286, null, "#cfe4dc"), wash(0, 250, 1104, 230, "#7c8290"), line([[0, 250], [1104, 250]]),
    poly([[150, 300], [980, 286], [1060, 330], [110, 348]], "#cfc5c0"), poly([[110, 348], [1060, 330], [1060, 346], [110, 366]], "#a59aa0"),
    // Chairs on their backs, soles, a cuff.
    over([190, 320, 450] as const, (x, i) => `${put(x, 440 - i * 6, 0.9, () => `${path("M-40 0L30 0L30 -8L-32 -8L-60 -70L-68 -66Z", "#8c7a92")}${path("M20 -8L46 -60L52 -58L32 -4Z", "#8c7a92")}`)}${put(x + 62, 420 - i * 6, 0.9, () => `${soft([[-8, 0], [-12, -30], [0, -44], [12, -32], [10, 0]], "#38323e")}${soft([[14, 2], [12, -28], [24, -42], [36, -30], [34, 2]], "#38323e")}`)}`), put(612, 420, 1, () => `${soft([[-50, 10], [-20, -8], [20, -4], [22, 12]], HUE.white)}${poly([[16, -6], [28, -6], [30, 12], [16, 12]], HUE.ochre)}${soft([[28, -4], [44, -8], [52, 2], [44, 12], [30, 12]], HUE.white)}`),
    put(770, 420, 1.24, () => melkStands(VOKH), { flip: true }), put(650, 304, 1, () => `${box(-34, -30, 68, 32, "#6b5560")}${times(4, (i) => box(-26 + i * 14, -38, 11, 14, "#e6e2d2", 0.7))}`), soft([[640, 180], [660, 230], [662, 262]], "none", 9, true, "#9c7f63"),
    // Talok from behind, near.
    put(990, 470, 1, () => `${soft([[-150, 30], [-158, -120], [-120, -214], [-40, -252], [40, -250], [110, -210], [140, -110], [140, 30]], TALOK.coat)}${soft([[-154, -120], [-124, -226], [-50, -268], [40, -264], [110, -222], [130, -150], [60, -180], [-30, -190], [-100, -160]], TALOK.pelt)}${soft([[-74, -270], [-96, -330], [-70, -384], [-20, -402], [24, -384], [40, -330], [20, -268], [-26, -240]], TALOK.pelt)}${soft([[-90, -318], [-118, -322], [-112, -290], [-88, -284]], TALOK.hide)}`),
  ].join("");
}
const kneels = (): string => [wash(0, 0, 460, 420, "#a9a4b3"), times(3, (i) => soft([[-10 + i * 170, 420], [-10 + i * 170, 60], [60 + i * 170, -40], [130 + i * 170, 60], [130 + i * 170, 420]], "#928ea1", 0.7)), put(326, 262, 1.02, () => melkBust(CHYSS, "talk", "shut"), { flip: true, turn: 6 }), put(214, 300, 1.2, () => `${melkArm(CHYSS)}${poly([[4, -92], [60, -112], [66, -104], [12, -82]], "#cfd6dc")}`, { turn: 24 }), poly([[-10, 322], [470, 306], [470, 430], [-10, 430]], "#cfc5c0"), line([[-10, 344], [470, 328]], 0.7), put(70, 330, 0.8, () => `${soft([[-24, 4], [-20, -20], [6, -30], [30, -18], [32, 4]], "#efe9dc")}`)].join("");
const bendOver = (): string => [wash(0, 0, 626, 420, "#8f8a9c"), times(9, (i) => line([[313, 190], [313 + Math.cos(i * 0.7) * 520, 190 + Math.sin(i * 0.7) * 420]], 0.8, "#6f6a80")), oval(313, 190, 96, 58, "#a9a4b3"), oval(313, 190, 60, 34, "#cfe4dc", 0.8), put(168, 262, 1.44, () => `${soft([[-190, 190], [-150, 20], [-60, -20], [40, 40], [60, 190]], TALOK.coat)}${soft([[-160, 60], [-130, -30], [-60, -56], [-10, 0], [-70, 40]], TALOK.pelt)}${melkHead(TALOK, "up")}`, { turn: 20 }), put(476, 250, 1.36, () => `${soft([[-170, 190], [-140, 30], [-60, -14], [40, 50], [60, 190]], CHYSS.coat)}${soft([[-150, 60], [-120, -20], [-56, -50], [-8, 4], [-66, 44]], CHYSS.pelt)}${melkHead(CHYSS, "shut")}`, { flip: true, turn: -20 })].join("");

function palm(): string {
  const r = shaken("palm");
  return [
    bands(1104, 420, ["#9fd6ca", "#b4dfca", "#cbe7c6"]), soft([[-20, 200], [300, 120], [700, 100], [1130, 160], [1130, 430], [-20, 430]], HUE.herDark), wash(0, 400, 1104, 240, HUE.sand), times(7, (i) => line([[552 + (i - 3) * 120, 400], [552 + (i - 3) * 330, 640]], 0.6, "#cdb586")),
    // The wrist comes down out of the sky, the hand lies flat.
    soft([[420, -40], [390, 120], [330, 220], [820, 220], [740, 110], [716, -40]], HUE.her), soft([[90, 420], [110, 330], [210, 246], [380, 196], [600, 184], [800, 210], [950, 270], [1020, 360], [1030, 440], [940, 476], [560, 494], [180, 480]], HUE.her), soft([[90, 420], [180, 480], [560, 494], [940, 476], [1030, 440], [1020, 400], [900, 430], [560, 446], [200, 432], [100, 396]], HUE.herDark, 0),
    over([[200, 470, 84], [352, 496, 92], [520, 508, 96], [688, 502, 92], [850, 480, 84]] as const, ([x, y, s]) => `${soft([[x - s * 0.8, y - 90], [x - s * 0.9, y - 10], [x - s * 0.5, y + 40], [x + s * 0.5, y + 40], [x + s * 0.9, y - 10], [x + s * 0.8, y - 90]], HUE.her)}${soft([[x - s * 0.44, y + 14], [x - s * 0.3, y + 36], [x + s * 0.3, y + 36], [x + s * 0.44, y + 14], [x, y + 4]], HUE.herLight)}`), over([[280, 300, 330, 420], [460, 270, 480, 430], [650, 270, 640, 430], [820, 300, 780, 420]] as const, ([a, b, c, d]) => line([[a, b], [c, d]], 0.8)),
    // Heels at its rim, plates that jump, one thrown clear.
    over([[284, 540], [604, 556], [776, 540]] as const, ([x, y]) => put(x, y, 0.8, () => `${soft([[-22, -10], [-24, 24], [-10, 34], [0, 22], [-2, -10]], "#6c7783")}${soft([[8, -10], [8, 26], [20, 36], [32, 24], [30, -10]], "#6c7783")}`)), over([[60, 520, -24], [120, 580, -14], [1000, 540, 22], [430, 584, 6], [930, 600, 15]] as const, ([x, y, t]) => put(x, y, 1, () => poly([[-46, 0], [40, -12], [50, 6], [-36, 20]], HUE.sandDark), { turn: t })), times(22, () => { const x = 552 + 540 * r(), y = 530 + 70 * r(); return line([[x, y], [x + 14 * r(), y - 16]], 0.8); }),
    put(70, 396, 1, () => `${box(-56, -80, 112, 74, CARGO[1])}${[-30, 0, 30].map((x) => line([[x, -76], [x, -10]], 0.7)).join("")}`, { turn: -13 }), put(968, 590, 1.05, () => `${soft([[-60, 14], [-40, -16], [10, -26], [44, -14], [50, 14], [0, 24]], "#6c7783")}${path("M44 -14L80 -22L88 0L50 10Z", "#9aa3ad")}${oval(70, -8, 4, 4, INK, 0)}${line([[-50, 4], [-92, -34], [-108, -30]], 6, "#6c7783")}${line([[-40, 14], [-90, 14], [-104, -6]], 6, "#6c7783")}${line([[10, -20], [0, -64], [18, -80]], 6, "#8a6f5a")}`, { turn: 8 }),
  ].join("");
}
function leaves(): string {
  return [
    wash(0, 0, 1104, 846, "#3d5f6d"), poly([[0, 700], [1104, 700], [1104, 846], [0, 846]], "#2c4652"), poly([[330, 700], [900, 700], [1060, 846], [240, 846]], "#7fa89d", 0),
    `<svg x="330" y="30" width="570" height="664" viewBox="0 0 570 664">${bands(570, 664, ["#f3ecb0", "#e2eab8", "#cbe6c4", "#b7e0cb", "#a6dacb"])}${soft([[-20, 560], [150, 520], [330, 556], [600, 500], [600, 520], [330, 580], [150, 546], [-20, 584]], HUE.ivory)}${soft([[-10, 430], [120, 410], [240, 446], [238, 456], [120, 428], [-10, 450]], HUE.ivory)}${over([[60, 398, -8], [150, 412, 14], [470, 500, -16], [90, 512, 9]] as const, ([x, y, t]) => put(x, y, 0.8, () => birdship(), { turn: t }))}${put(330, 260, 1, () => `${crane([96, 60], [126, 158], 28)}${put(126, 158, 0.8, () => herHand(CARGO[1]), { turn: -8 })}`)}${put(296, 250, 1.36, () => her({ arms: "hands", awake: true, cargo: [CARGO[2], null, CARGO[3], CARGO[4], CARGO[0], CARGO[5], CARGO[6]] }), { turn: -24 })}${put(150, 480, 1, () => poly([[-60, -12], [50, -26], [60, -6], [-50, 14]], "#c9a79a"), { turn: 34 })}${over([[230, 330, 180, 460, 210, 540], [300, 380, 330, 470, 290, 540], [370, 400, 420, 480, 400, 560]] as const, ([a, b, c, d, e, f]) => soft([[a, b], [c, d], [e, f]], "none", 1.2, true))}</svg>`,
    path("M330 30h570v664h-570Z", "none", 2.4), line([[520, 30], [520, 694]], 2), line([[710, 30], [710, 694]], 2),
    // Talok from behind, a third of the window high.
    put(646, 758, 1.5, () => `${path("M-34 0L-30 -50L-4 -52L-6 0L-20 6Z", "#2b2530")}${path("M34 0L30 -50L4 -52L8 0L22 6Z", "#2b2530")}${soft([[-46, -36], [-54, -110], [-40, -156], [0, -170], [40, -156], [54, -110], [46, -36], [0, -28]], "#5c2630")}${soft([[-52, -118], [-44, -160], [0, -182], [44, -160], [52, -118], [20, -132], [-20, -132]], "#3d3a48")}${soft([[-22, -176], [-28, -206], [-10, -230], [16, -228], [28, -204], [20, -176], [0, -166]], "#3d3a48")}${soft([[26, -206], [40, -208], [36, -190], [26, -188]], "#76805f")}${soft([[-52, -130], [-64, -86], [-58, -46], [-46, -48], [-46, -90]], "#5c2630")}${soft([[52, -130], [64, -86], [58, -46], [46, -48], [46, -90]], "#5c2630")}${oval(-52, -40, 8, 11, "#76805f")}${oval(52, -40, 8, 11, "#76805f")}`),
    times(5, (i) => line([[60 + i * 50, 0], [60 + i * 50, 700]], 0.6, "#2c4652")), times(4, (i) => line([[940 + i * 50, 0], [940 + i * 50, 700]], 0.6, "#2c4652")),
  ].join("");
}

const wallOf = (w: number, h: number, dark = false): string => `${wash(0, 0, w, h, dark ? "#6f6488" : HUE.lilac)}${times(Math.ceil(w / 170) + 1, (i) => soft([[-30 + i * 170, h], [-30 + i * 170, h * 0.24], [44 + i * 170, -30], [118 + i * 170, h * 0.24], [118 + i * 170, h]], dark ? "#5b5174" : HUE.lilacDark, 0.7))}`;
const alley = (w: number, h: number): string => `${wash(0, 0, w, h, "#4a4a66")}${poly([[0, 0], [w * 0.34, h * 0.2], [w * 0.34, h], [0, h]], "#3a3a54")}${times(5, (i) => line([[w * 0.42 + i * 40, 0], [w * 0.42 + i * 40, h]], 0.6, "#5e5e80"))}`;
const inSun = (w: number, h: number): string => `${bands(w, h * 0.8, ["#8fd0cb", "#b2dfcb"])}${put(w * 0.36, h * 0.44, w / 430, () => her({ arms: "hands" }), {})}${wash(0, h * 0.66, w, h * 0.4, HUE.sand)}${line([[0, h * 0.66], [w, h * 0.66]])}`;

/** By name, as the pages ask for them (`Picture.of`). */
export const STANDS: Readonly<Record<string, Stand>> = {
  "1.1": { w: 1200, h: 1600, svg: station },
  "2.1": { w: 1200, h: 1600, svg: dock },
  "2a": { w: 380, h: 330, svg: () => face(TALOK, 380, 330, alley(380, 330), "shut", "radio", 1.02, 160, 268) },
  "2b": { w: 380, h: 330, svg: () => `${inSun(380, 330)}${put(270, 292, 0.92, () => melkBust(DHAN, "talk", "shut"), { flip: true })}${put(-14, 344, 1.2, () => crates("near", 2, 1))}` },
  "3.1": { w: 1104, h: 500, svg: meeting },
  "3.2": { w: 543, h: 400, svg: () => face(TALOK, 543, 400, wallOf(543, 400), "bored", "shut", 1.02, 430, 300, true) },
  "3.3": { w: 543, h: 400, svg: () => `${wallOf(543, 400)}${put(40, 312, 1.3, () => uniform(CREW[1]!))}${put(600, 304, 1.3, () => uniform(CREW[2]!))}${put(330, 296, 1.28, () => humanBust(CREW[0]!))}` },
  "3.4": { w: 400, h: 568, svg: () => `${wallOf(400, 568)}${put(280, 390, 0.94, () => melkBust(TALOK, "talk", "open"), { flip: true })}${poly([[-10, 480], [410, 470], [410, 580], [-10, 580]], "#e2d8cc")}${put(84, 520, 1, () => `${box(-62, -30, 116, 40, "#6b5560")}${times(6, (i) => box(-54 + i * 17, -42, 14, 26, "#e6e2d2", 0.8))}${oval(-6, -48, 11, 8, HUE.ochre)}`)}` },
  "3.5": { w: 686, h: 568, svg: () => `${wallOf(686, 568)}${over(CREW, (h, i) => put(96 + i * 166, 392 + i * 14, 0.76, () => humanBust(h)))}${poly([[-10, 520], [700, 520], [700, 580], [-10, 580]], "#e2d8cc")}${line([[-10, 536], [700, 536]], 0.7)}${over(CREW, (_, i) => put(150 + i * 166, 528, 1.1, () => path("M-7 6L-10 -26L10 -26L7 6Z", "#dff0ea", 0.8)))}` },
  "4.1": { w: 360, h: 330, svg: () => face(TALOK, 360, 330, wallOf(360, 330), "grin", "shut", 1.16, 266, 310, true) },
  "4.2": { w: 726, h: 330, svg: () => `${wallOf(726, 330)}${put(520, 312, 1.24, () => `${uniform(CREW[1]!)}${put(8, -82, 1.16, () => humanSide(CREW[1]!))}`)}${put(230, 326, 1.3, () => `${uniform(CREW[0]!)}${put(8, -84, 1.16, () => humanSide(CREW[0]!))}`)}` },
  "4.3": { w: 300, h: 330, svg: () => `${wallOf(300, 330)}${put(204, 304, 1, () => melkBust(TALOK, "shut"), { flip: true })}${put(66, 326, 1.3, () => `${melkArm(TALOK)}${soft([[12, -92], [12, -132], [20, -138], [26, -130], [24, -90]], TALOK.hide)}`, { flip: true })}` },
  "4.4": { w: 786, h: 330, svg: city },
  "4.5": { w: 543, h: 300, svg: () => `${wash(0, 0, 543, 300, "#e2d8cc")}${times(4, (i) => soft([[-10, 40 + i * 76], [200, 30 + i * 80], [560, 46 + i * 74]], "none", 0.5, true, "#c7b9ae"))}${oval(238, 176, 30, 28, HUE.violet, 0)}${oval(232, 170, 30, 28, HUE.ochre)}${oval(232, 170, 20, 18, "none", 0.8)}${over([[128, 162, 84], [232, 72, 4], [246, 266, 172]] as const, ([x, y, t]) => put(x, y, 1, () => `${poly([[-46, -10], [54, -10], [54, 22], [-46, 22]], HUE.violet, 0)}${box(-52, -16, 104, 30, "#cfcbbd")}${line([[-46, -8], [46, -8]], 0.7)}`, { turn: t }))}${put(470, 226, 2.1, () => melkArm(TALOK), { turn: -76 })}${soft([[430, 330], [470, 200], [560, 180], [560, 330]], TALOK.coat)}` },
  "4.6": { w: 543, h: 300, svg: () => `${wash(0, 0, 543, 300, "#75698e")}${over([CHYSS, VOKH, TALOK] as const, (m, i) => put(420 - i * 120, 330 - i * 4, 1.9 + i * 0.28, () => `${soft([[-46, 40], [-58, -40], [-30, -96], [34, -100], [60, -30], [50, 40]], m.coat)}${i === 2 ? poly([[-16, -22], [2, -92], [16, -90], [2, -18]], HUE.metal) : ""}${melkArm(m)}${put(20, 6, 1, () => melkArm(m), { turn: 10 })}`, { flip: true }))}` },
  "4.7": { w: 1104, h: 490, svg: () => `${wash(0, 0, 1104, 490, "#f4e59a")}${over(CREW, (h, i) => put(150 + i * 268, 372, 1.04, () => humanBust(h, true)))}` },
  "5.1": { w: 1104, h: 850, svg: () => `${wash(0, 0, 1104, 850, "#e8c84e")}${shot()}` },
  "5.2": { w: 543, h: 636, svg: () => `${wash(0, 0, 543, 636, "#8d86a6")}${window_(40, -20, 400, 610, [0.6, 0.7], "#a5cfd0")}${put(330, 470, 1.36, () => melkBust(TALOK, "talk", "gun"))}` },
  "5.3": { w: 543, h: 636, svg: () => { const r = shaken("eleven"); return `${bands(543, 420, ["#8cc6c9", "#a7d3cb"])}${put(170, 250, 1.1, () => her({ arms: "hands" }))}${wash(0, 330, 543, 310, HUE.sand)}${times(11, (i) => put(70 + (i % 6) * 84 + (i > 5 ? 40 : 0), (i > 5 ? 508 : 430) + 8 * r(), 0.62, () => `${melkBust({ hide: "#7d7a66", pelt: "#5b6472", coat: ["#6c7783", "#8a6f5a", "#5f7a6e", "#7d6a86"][i % 4]! }, "shut")}${soft([[-90, 40], [-60, -10], [-10, -8], [-20, 40]], "#b5402f", 0.8)}`, { flip: i % 3 !== 0 }))}${put(380, 520, 1.12, () => melkBust(DHAN, "talk", "radio"), { flip: true })}${put(-10, 650, 1.3, () => crates("near2", 7, 1.4))}`; } },
  "6a-plate": { w: quay.W, h: quay.H, svg: quay.plate },
  "6a-crates": { w: quay.W, h: quay.H, svg: quay.before },
  ...Object.fromEntries(Array.from({ length: 8 }, (_, k) => [[`6a-crane-${k + 1}`, { w: quay.W, h: quay.H, svg: () => quay.crane(k) }], [`6a-party-${k + 1}`, { w: quay.W, h: quay.H, svg: () => quay.party(k) }]] as const).flat()),
  "6a-down": { w: quay.W, h: quay.H, svg: quay.down },
  "6.1": { w: 1104, h: 980, svg: long.wide },
  "6-sun": { ...long.STRIP, svg: long.inTheSun }, "6-nowhere": { ...long.STRIP, svg: long.nowhere }, "6-stops": { ...long.STRIP, svg: long.stops }, "6-opens": { ...long.STRIP, svg: long.opens }, "6-dark": { ...long.STRIP, svg: long.dark },
  "7.1": { w: 1104, h: 470, svg: hall7 },
  "7.2": { w: 460, h: 420, svg: kneels },
  "7.3": { w: 626, h: 420, svg: bendOver },
  "7.4": { w: 640, h: 578, svg: headOpened },
  "7.5": { w: 446, h: 578, svg: chip },
  "8.1": { w: 1104, h: 640, svg: palm },
  "8.2": { w: 330, h: 300, svg: () => face(TALOK, 330, 300, alley(330, 300), "shut", "shut", 1.04, 134, 262) },
  "8.3": { w: 1104, h: 846, svg: leaves },
  ...PIECES,
  ...ARRIVING,
  ...LASTS,
};
const made = new Map<string, { readonly w: number; readonly h: number; readonly svg: string }>();
/** The stand-in of a picture, or null where there is none. */
export function stand(name: string): { readonly w: number; readonly h: number; readonly svg: string } | null {
  const it = STANDS[name];
  if (it === undefined) return null;
  const has = made.get(name) ?? { w: it.w, h: it.h, svg: it.svg() };
  made.set(name, has);
  return has;
}
