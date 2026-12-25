// Nine of the trophies that are SCPs as the bar shows them, 24 px wide in a round (art.tsx `TROPHY_DRAWN`): the same
// things as in a locker (skin/scp-objects.ts), each by the two or three marks that tell it there. In a box of 100, whose
// corners the round cuts off. Each is drawn from the same two numbers as there: how far it is through what it does by itself,
// and through its work, 0 to 1; both 0 is how it stands.

import { inked } from "./ink.ts";
import { box, ellipse, flat, n, poly, stroke } from "./lines.ts";
import { PALETTE } from "./skin/palette.ts";

const { sin, cos, PI } = Math;
const TAU = 2 * PI, INK = PALETTE.ink;
const BRASS = "#D9A63F", GLINT = "#F7D77A", HOLE = "#2A1D0C", FUR = "#8A5A38", FURRY = "#6B432A", BILL = "#8E97A3", KHAKI = "#D6B27C", BLACK = "#15121A", RED = "#E8413C", BLOOD = "#B92A28", SNOW = "#FFFFFF", CARD = "#D9A552";
const PEACH = "#FFC699", BROWN = "#8A5636", RUST = "#E0662A", UMBER = "#7A4526", MUSTARD = "#F2C23C", MATCH = "#E6C288";

const eased = (t: number, from: number, to: number): number => { const u = Math.min(1, Math.max(0, (t - from) / (to - from))); return u * u * (3 - 2 * u); };
/** Out over the first of two spans, there between them, and back over the second. */
const out = (t: number, from: number, there: number, leaves: number, back: number): number => eased(t, from, there) - eased(t, leaves, back);
const moved = (body: string, x: number, y: number, a = 0, at: readonly [number, number] = [0, 0], size = 1): string => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)} ${at[0]} ${at[1]}) translate(${at[0]} ${at[1]}) scale(${n(size)}) translate(${-at[0]} ${-at[1]})">${body}</g>`;
const ring = (k: number, r: number, of: number, from = 0): readonly [number, number] => [50 + sin(from + (k * TAU) / of) * r, 50 - cos(from + (k * TAU) / of) * r];
/** A hand held up, its wrist at `x`, `y`, turned by `a` degrees. */
const hand = (x: number, y: number, a: number, skin: string, size = 1): string => moved(inked("M-6 14V0C-13 -3 -14 -10 -10 -11L-7 -8V-20C-7 -25 -1 -25 -1 -20C1 -26 7 -25 6 -19C10 -22 14 -18 12 -13L9 0V14Z", skin, 4), x, y, a, [0, 0], size);
const spots = (all: readonly (readonly [x: number, y: number, color: string])[], r: number): string => all.map(([x, y, c]) => flat(ellipse(x, y, r, r), c)).join("");

export const OBJECTS_DRAWN = {
  // The Architect: a dodecahedron from in front, a hole in each face and a knob on each corner. At work it turns by one.
  clown_car: (rest: number, work: number) => {
    const a = (eased(work, .1, .5) * TAU) / 5, deep = 5.4 + 2 * sin(rest * PI) - 3.6 * out(work, .25, .5, .75, 1);
    const five = (r: number, from = a) => Array.from({ length: 5 }, (_, k) => ring(k, r, 5, from));
    return (
      inked(poly(Array.from({ length: 10 }, (_, k) => ring(k, 41, 10, a))), BRASS, 4) + five(41).map(([x, y], k) => stroke(`M${five(24)[k]!.map(n).join(" ")}L${n(x)} ${n(y)}`, INK, 3)).join("") +
      inked(poly(five(24)), GLINT, 3) + flat(ellipse(50, 50, 13.6, 13.6), HOLE) + flat(ellipse(50, 50, deep, deep), BRASS) + five(31.5, a + PI / 5).map(([x, y]) => flat(ellipse(x, y, 6.4, 6.4), HOLE)).join("") +
      Array.from({ length: 10 }, (_, k) => inked(ellipse(...ring(k, 42, 10, a), 5.8, 5.8), GLINT, 2.4)).join("")
    );
  },
  // Many-Armed Coat: open on its black lining, and hands of several kinds out of it. At work they push, all together.
  spare_key: (rest: number, work: number) => {
    const push = 1 + .3 * out(work, .08, .36, .66, 1), sway = 7 * sin(rest * TAU);
    return (
      inked("M35 6L18 14L4 50L15 60L22 52L16 96H84L78 52L85 60L96 50L82 14L65 6Z", KHAKI, 4) + inked("M42 12L31 96H69L58 12Z", BLACK, 3) + inked("M35 6L43 12L40 38L24 24ZM65 6L57 12L60 38L76 24Z", "#A9834F", 3) + spots([[25, 66, UMBER], [75, 46, UMBER], [23, 84, UMBER]], 3.4) +
      hand(35, 56, -34 + sway, PEACH, 1.08 * push) + hand(66, 66, 32 - sway, "#5FAE68", 1.08 * push) + hand(45, 88, -14 - sway, "#F08C2C", 1.08 * push)
    );
  },
  // Devil's Nightlight: the red bulb on its plug with a happy face, and behind it horns, spectacles and a book. At work a page turns.
  night_light: (rest: number, work: number) => {
    const page = work <= 0 || work >= 1 ? 1 : cos(eased(work, .15, .8) * PI), burns = 4.6 + 1.6 * sin(rest * PI);
    return (
      stroke("M46 30C32 27 32 10 46 13M74 30C88 27 88 10 74 13", INK, 14) + stroke("M46 30C32 27 32 10 46 13M74 30C88 27 88 10 74 13", "#D9BC98", 8) + inked(ellipse(60, 38, 22, 21), BLOOD, 4) + inked("M40 64C48 53 80 53 92 66V94H40Z", BLOOD, 4) +
      [54, 72].map((x) => flat(ellipse(x, 37, 8, 8), PALETTE.creamLight) + stroke(ellipse(x, 37, 8, 8), GLINT, 3.6) + flat(ellipse(x, 38, 3, 3), INK)).join("") + inked("M58 66L74 70L92 64V88L74 92L58 88Z", BLACK, 3) + stroke("M74 71V91", PALETTE.cream, 2.4) +
      (work > 0 && work < 1 ? inked(`M74 70L${n(74 + 16 * page)} ${n(66 - 6 * (1 - Math.abs(page)))}V${n(87 - 6 * (1 - Math.abs(page)))}L74 91Z`, PALETTE.creamLight, 2.4) : "") +
      inked("M29 34C14 34 8 46 12 56C14 60 17 62 17 66H42C42 62 45 60 46 56C50 46 44 34 29 34Z", "#FF7A62", 4) + flat(ellipse(22, 46, burns * .9, burns * 1.5), "#FFE2D6") + inked(box(14, 66, 32, 28), RED, 4) + flat(ellipse(24, 75, 2.6, 3.6), INK) + flat(ellipse(36, 75, 2.6, 3.6), INK) + stroke("M22 82Q30 90 38 82", INK, 3.4)
    );
  },
  // The Money Cat: a white face with red ears, one paw up, the gold coin before it. At work its mouth opens on a note.
  donation_box: (rest: number, work: number) => {
    const wide = out(work, .12, .3, .46, .56), comes = eased(work, .12, .46), beckons = 10 * (1 - cos(rest * TAU * 2)) - 26 * Math.abs(sin(work * PI * 3));
    return moved(
      inked("M26 96C18 74 30 60 52 60C74 60 86 74 78 96Z", PALETTE.paper, 4) + moved(inked("M12 58C2 46 2 22 12 20C24 18 26 34 26 44L34 66Z", PALETTE.paper, 4) + stroke("M9 32h10", INK, 2.4), 0, 0, beckons, [28, 64]) + inked("M30 34L30 8L46 20ZM80 34L80 8L64 20Z", RED, 4) +
        inked(ellipse(55, 40, 29, 24), PALETTE.paper, 4) + stroke("M36 38Q42 30 48 38M62 38Q68 30 74 38", INK, 4) + flat(ellipse(55, 45, 4, 3), RED) + (wide > .02 ? inked(ellipse(55, 52, 6 + 12 * wide, 2 + 9 * wide), "#6A1322", 3) : stroke("M46 51Q51 56 55 50Q59 56 64 51", INK, 3)) +
        stroke("M33 66Q55 76 77 66", RED, 8) + inked(ellipse(55, 83, 11, 14), "#FFC13B", 3.4) + (comes > 0 && comes < 1 ? moved(inked(box(-15, -9, 30, 18), "#7CC48C", 3), 100 - 45 * comes, 26 + 26 * comes, 24, [0, 0], 1 - .5 * comes ** 4) : ""),
      0, 0, 4 * sin(rest * TAU), [52, 96],
    );
  },
  // Matchbox of Winter: the box with its crystal, matches in the tray, and one struck to ice. At work the snow goes out sideways.
  glow_stick: (rest: number, work: number) => {
    const blows = sin(PI * eased(work, .26, 1)), a = 40 * sin(PI * eased(work, .1, .4));
    return (
      inked(box(46, 46, 44, 38), "#C9BFA9", 4) + [54, 64, 74].map((y) => stroke(`M52 ${y}H78`, MATCH, 6) + flat(ellipse(80, y, 5, 4), RED)).join("") + inked(box(8, 42, 46, 46), PALETTE.paper, 4) + stroke("M31 49V81M17 57L45 73M45 57L17 73", "#3E9BDC", 6) +
      moved(stroke("M58 46L70 24", INK, 10) + stroke("M58 46L70 24", MATCH, 5) + inked("M74 6L80 13L89 12L85 20L90 28L81 28L75 35L70 27L61 25L67 18L65 9Z", "#A9E6FB", 3.4), 0, 0, a, [58, 48]) +
      [[48, 30, 0], [40, 18, .3], [54, 12, .6], [28, 30, .85]].map(([x, y, late]) => { const t = (rest + late!) % 1, falls = rest === 0 ? 0 : 1; return flat(ellipse(x! - (6 * sin(t * PI) * falls + 22 * blows), y! + falls * 12 * sin(t * PI), 4 + 2.4 * blows, 4 + 2.4 * blows), SNOW); }).join("")
    );
  },
  // Party Box: its lid up, arms out of it, spots of confetti on both. At work the lid flies up.
  mixed_bag: (rest: number, work: number) => {
    const beat = Math.max(0, sin(rest * TAU * 2)) ** 2, up = out(work, .06, .26, .74, 1), waves = (6 + 12 * up) * sin(rest * TAU * 2 + work * TAU * 2);
    return (
      moved(inked("M8 56L16 24L88 6L92 20Z", CARD, 4) + spots([[30, 34, RUST], [50, 27, UMBER], [70, 21, MUSTARD]], 5), 0, 0, -3 * beat - 16 * up, [8, 56]) + inked(box(9, 57, 82, 35), CARD, 4) +
      ([[38, -10, PEACH], [60, 6, BROWN], [80, 22, PEACH]] as const).map(([x, a, c], k) => hand(x, 52 - 2 * beat - 7 * up, a + (k === 1 ? -waves : waves), c)).join("") + inked(box(9, 62, 82, 30), CARD, 4) + spots([[20, 72, RUST], [34, 82, UMBER], [48, 71, MUSTARD], [62, 83, RUST], [76, 72, UMBER]], 5.4)
    );
  },
  // The Perfect Lock: a shop's sign, its word in red in a blue oval, hung by a chain, its plug in nothing. At work it comes on.
  padlock: (rest: number, work: number) => {
    const on = (work > .12 && work < .17) || (work > .22 && work < .26) || (work > .32 && work < .72), red = on ? "#FF7A6E" : "#C9333A", blue = on ? "#9CCBFF" : "#3B74C4";
    return moved(
      stroke("M24 34L50 6L76 34", INK, 7) + stroke("M24 34L50 6L76 34", PALETTE.steel, 3) + inked(ellipse(50, 50, 47, 27), "#20242E", 3) + stroke(ellipse(50, 50, 41, 21), blue, 5) +
        stroke(ellipse(24, 50, 6, 8.6), red, 4.6) + stroke("M38 59V41H43Q48 46 43 51H38M62 41H54V59H62M54 50H60M69 59V41L79 59V41", red, 4.6) + moved(stroke("M72 76C76 84 62 82 60 88", INK, 6) + inked(box(50, 84, 14, 12), PALETTE.steel, 3), 0, 0, 14 * sin(rest * TAU), [72, 76]),
      0, 0, 2 * sin(rest * TAU), [50, 6],
    );
  },
  // Complete Multitool: its jaws and red grips, and a hammer and a saw that would never fit. At work the hammer grows.
  toolbox: (rest: number, work: number) => {
    const grows = out(work, .1, .4, .68, .95), nips = 3 * sin(rest * PI) + 7 * sin(PI * eased(work, .66, .95));
    return (
      moved(inked("M56 58L84 34A30 30 0 0 1 90 72Z", PALETTE.steel, 4), 0, 0, -30 * grows, [56, 56]) + moved(stroke("M46 56L22 36", INK, 12) + stroke("M46 56L22 36", CARD, 7) + inked("M6 40L22 18L34 27L18 50Z", "#7F93A3", 4), 0, 0, 0, [46, 56], 1 + .28 * grows) +
      moved(inked("M48 48L40 34L45 6L49 6V30Z", PALETTE.steel, 3.6), 0, 0, -nips, [49, 48]) + moved(inked("M52 48L60 34L55 6L51 6V30Z", PALETTE.steel, 3.6), 0, 0, nips, [51, 48]) + stroke("M46 54L30 90M54 54L70 90", INK, 17) + stroke("M46 54L30 90M54 54L70 90", RED, 11) + inked(ellipse(50, 49, 8, 8), PALETTE.steel, 3.4)
    );
  },
  // Platypus Accountant: his wide bill, his small eyes, a form under one arm and his card held out. At work he ticks it, twice.
  clicker: (rest: number, work: number) => {
    const writes = out(work, .2, .34, .8, .98), looks = 4 * sin(rest * PI) - 7 * writes;
    return (
      inked("M30 94C24 70 28 52 50 52C72 52 76 70 70 94Z", FUR, 4) + flat(ellipse(50, 82, 11, 14), "#B98D60") + inked("M8 62L30 58L34 88L12 92Z", PALETTE.paper, 3.4) + stroke("M15 70L27 68M16 78L28 76", "#3E6FD0", 3.4) +
      (work > .42 && work < 1 ? stroke("M11 66L16 72L27 56", RED, 6) : "") + (work > .62 && work < 1 ? stroke("M14 82L19 88L31 73", RED, 6) : "") + moved(inked("M68 66L94 60L97 76L71 82Z", PALETTE.paper, 3.4) + flat(ellipse(77, 72, 3.4, 3.4), RED), 0, 14 * writes, 0, [70, 74], 1 - .5 * writes) +
      moved(inked(ellipse(50, 30, 25, 23), FUR, 4) + flat(ellipse(50, 14, 14, 6), FURRY) + [38, 62].map((x) => flat(ellipse(x, 25, 5.4, 6), SNOW) + flat(ellipse(x + looks * .25, 26, 3, 3.6), INK)).join("") + inked("M40 36C28 40 20 48 26 55C34 62 66 62 74 55C80 48 72 40 60 36Z", BILL, 4) + flat(ellipse(45, 43, 2, 1.6), INK) + flat(ellipse(55, 43, 2, 1.6), INK), looks, 0, looks, [50, 52])
    );
  },
} as const satisfies Readonly<Record<string, (rest: number, work: number) => string>>;
