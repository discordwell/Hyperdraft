// The small drawings of the trophies that are SCPs (2026-12-25), each the same thing as its 3D (skin/scp-trophies.ts) and moving by
// the same two numbers (trophy-lives.ts): in a box of 100, for a circle 24 px across in the bar, so what tells one from
// another is large, and nothing that matters is in the corners.

import { inked } from "./ink.ts";
import { box, ellipse, flat, n, stroke } from "./lines.ts";
import { ease, leap, swell, trip } from "./skin/foe-pose.ts";
import { PALETTE } from "./skin/palette.ts";

const { PI, sin, cos, abs, max } = Math;
const INK = PALETTE.ink, WHITE = "#ffffff";
/** Moved, turned about a point and stretched from it. */
const put = (body: string, { x = 0, y = 0, turn = 0, wide = 1, tall = 1, at = [50, 50] }: { x?: number; y?: number; turn?: number; wide?: number; tall?: number; at?: readonly [number, number] }): string =>
  `<g transform="translate(${n(at[0] + x)} ${n(at[1] + y)}) rotate(${n(turn)}) scale(${wide.toFixed(3)} ${tall.toFixed(3)}) translate(${-at[0]} ${-at[1]})">${body}</g>`;
type Small = (rest: number, work: number) => string;
/** An eye that looks a little aside. */
const eye = (x: number, y: number, r: number, color: string, aside = 0): string => inked(ellipse(x, y, r, r), WHITE, 3) + flat(ellipse(x + aside, y, r * 0.66, r * 0.66), color) + flat(ellipse(x + aside, y, r * 0.36, r * 0.36), INK) + flat(ellipse(x + aside - r * 0.24, y - r * 0.26, r * 0.17, r * 0.17), WHITE);

const JELLY = "#ff922b";
const tickle: Small = (rest, work) => {
  const wob = sin(rest * PI * 2 * 2.4) * sin(PI * rest) * 0.11 - 0.2 * swell(work, 0, 0.1, 0.2) - 0.16 * swell(work, 0.6, 0.68, 0.84), arms = trip(work, 0.12, 0.3, 0.6, 0.84);
  const arm = (s: number): string => put(inked(`M${50 + s * 28} 62Q${50 + s * 26} 42 ${50 + s * 36} 40Q${50 + s * 46} 42 ${50 + s * 44} 66Z`, JELLY), { at: [50 + s * 34, 66], turn: s * (14 - 14 * arms), tall: 1 + 0.55 * arms });
  return put(
    arm(-1) + arm(1) + inked("M7 78C7 42 27 24 50 24S93 42 93 78Q90 87 80 84Q72 90 62 85Q50 90 38 85Q28 90 20 84Q10 87 7 78Z", JELLY) +
      flat(ellipse(32, 60, 8.4, 8.4), "#d8203a") + flat(ellipse(66, 66, 7.4, 6.4), "#2fae5b") + flat("M57 62l-7-4v13l7-4ZM75 62l7-4v13l-7-4Z", "#2fae5b") + flat("M56 40l14 4-3 10-14-4Z", "#8a5226") + stroke("M27 44Q32 36 41 33", "#fff3da", 6),
    { at: [50, 86], y: -leap(work, 0.14, 0.62, 17), wide: 1 - wob * 0.6, tall: 1 + wob },
  );
};

const pods: Small = (rest, work) => {
  const rocks = trip(rest, 0.04, 0.22, 0.3, 0.5) - trip(rest, 0.46, 0.66, 0.74, 0.96);
  const one = (x: number, foot: number, k: number, color: string, lean: number): string => {
    const t = work === 0 ? 0 : max(0, work * 1.12 - k * 0.1), goes = -13 * ease(t, 0.04, 0.36) - 4 * swell(t, 0.3, 0.46, 0.6) + 13 * ease(t, 0.56, 0.96), tips = 13 * swell(t, 0.02, 0.14, 0.3) - 20 * swell(t, 0.3, 0.43, 0.58) - 10 * swell(t, 0.58, 0.72, 0.9);
    return put(
      inked(ellipse(x, foot - 7, 8, 8), INK) + flat(ellipse(x, foot - 7, 3, 3), PALETTE.steel) + inked(`M${x} ${foot - 78}C${x + 7} ${foot - 58} ${x + 24} ${foot - 50} ${x + 24} ${foot - 32}C${x + 24} ${foot - 18} ${x + 13} ${foot - 10} ${x} ${foot - 10}C${x - 13} ${foot - 10} ${x - 24} ${foot - 18} ${x - 24} ${foot - 32}C${x - 24} ${foot - 50} ${x - 7} ${foot - 58} ${x} ${foot - 78}Z`, color) + eye(x, foot - 34, 15.6, "#1f7fe0", -1),
      { at: [x, foot], x: goes + 3 * rocks, turn: lean - tips + 7 * rocks },
    );
  };
  return one(68, 84, 1, "#f0b92a", 9) + one(34, 92, 0, "#e0611f", 0);
};

const FUR = "#c3c7ce", DARK = "#5a5e69";
const josie: Small = (rest, work) => {
  const turns = trip(work, 0.04, 0.24, 0.72, 0.94), shut = max(trip(rest, 0, 0.34, 0.5, 1), trip(work, 0.42, 0.47, 0.5, 0.56)), dx = 9 * turns;
  const looks = (x: number): string => inked(ellipse(x + dx, 34, 6, 6.6 * (1 - shut) + 0.4), "#b5e04e", 2.4) + (shut < 0.6 ? flat(ellipse(x + dx + 2 * turns, 34, 1.9, 5.4 * (1 - shut)), INK) : "");
  return (
    inked("M24 60h13v32H24ZM42 60h13v32H42Z", FUR) + flat("M24 74h13v5H24ZM42 74h13v5H42Z", DARK) + inked("M20 88h17v7H20ZM38 88h17v7H38Z", WHITE, 2.6) +
    inked("M26 40H74V74H32Q22 70 26 40Z", FUR) + flat("M49 40h6l2 18h-6ZM61 40h6l1 18h-6Z", DARK) + inked(ellipse(75, 57, 12.4, 17.6), "#d5d8dd", 3) + flat(ellipse(75.4, 57, 9, 14), "#000000") +
    // Where the rest of her would be she looks as she works.
    put(inked("M14 26L15 5L30 14Q36 12 43 14L58 5L59 26Q62 52 36 54Q11 52 14 26Z", FUR) + flat("M32 13h3v9h-3ZM38 13h3v9h-3ZM26 15h3v7h-3Z", DARK) + looks(26) + looks(47) + flat(ellipse(36 + dx * 1.2, 45, 9, 5.6), WHITE) + flat(`M${n(32.4 + dx * 1.2)} 41h7l-3.5 4.4Z`, "#e5788a") + stroke(`M${n(16 + dx * 0.6)} 45l-11-2M${n(16 + dx * 0.6)} 49l-10 3M${n(56 + dx * 0.4)} 45l11-2M${n(56 + dx * 0.4)} 49l10 3`, WHITE, 1.7), { at: [36, 48], x: 3 * turns, turn: 7 * turns })
  );
};

const loudHawk: Small = (_, work) => {
  const gives = trip(work, 0.06, 0.24, 0.68, 0.92), ring = (k: number): string => {
    const u = (work - 0.12 - k * 0.14) / 0.46;
    return u <= 0 || u >= 1 ? "" : `<circle cx="44" cy="52" r="${n(12 + 44 * u)}" fill="none" stroke="#ffe08a" stroke-width="${n(5 * (1 - u) + 1)}"/>`;
  };
  return (
    inked(box(20, 74, 60, 22), "#3a3f4b") + inked(ellipse(50, 85, 9, 8), "#6d7583", 2.6) +
    inked("M56 34L88 80L78 84L50 70Z", "#7a4a2c") + inked("M74 70L90 90L80 91L68 76Z", "#c4602c", 2.8) +
    put(inked("M33 34Q20 54 34 74H58Q68 56 57 34Z", "#f6e9d0") + flat([[36, 46], [45, 44], [32, 55], [41, 54], [50, 53], [36, 64], [45, 64], [53, 63]].map(([x, y]) => ellipse(x!, y!, 2, 3.4)).join(""), "#4a3020"), { at: [45, 56], wide: 1 + 0.2 * gives, tall: 1 + 0.08 * gives }) +
    inked("M27 26Q28 8 45 8Q62 10 60 34Q46 42 32 36Z", "#7a4a2c") + inked(`M30 ${n(22 - 3 * gives)}Q12 ${n(20 - 5 * gives)} 11 ${n(36 - 6 * gives)}Q18 ${n(30 - 5 * gives)} 30 31Z`, "#f0b92a", 3) + (gives > 0.05 ? inked(`M30 30Q20 ${n(31 + 5 * gives)} 17 ${n(35 + 12 * gives)}Q26 ${n(38 + 6 * gives)} 33 34Z`, "#f0b92a", 2.6) : "") +
    flat(ellipse(41, 22, 5.4, 5.4), "#ffd23f") + flat(ellipse(40, 22, 3, 3), INK) + stroke("M32 15L48 18", INK, 3.4) + ring(0) + ring(1) + ring(2)
  );
};

const CARD = "#c98f56";
const pizzaBox: Small = (rest, work) => {
  const shut = max(trip(work, 0, 0.15, 0.19, 0.32), trip(work, 0.62, 0.77, 0.81, 0.97)), second = work > 0.17 && work < 0.79, tops: readonly (readonly [number, number])[] = [[34, 60], [50, 55], [66, 60], [38, 73], [64, 75], [51, 69]];
  // How high its lid stands over the back edge: from upright down over the front.
  const lid = 44 - 86 * shut, rise = (k: number): string => { const u = rest * 1.5 - k * 0.24; return u <= 0 || u >= 1 ? "" : `<path d="M${n(36 + 14 * k)} ${n(52 - 26 * u)}q-5-6 0-12t0-12" fill="none" stroke="${WHITE}" stroke-width="4" stroke-linecap="round" opacity="${n(sin(PI * u) * 0.9)}"/>`; };
  const over = inked(`M20 50L${n(14 - 4 * shut)} ${n(50 - lid)}H${n(86 + 4 * shut)}L80 50Z`, shut > 0.5 ? CARD : "#fbf4e4");
  return (
    (shut > 0.5 ? "" : over) + inked("M20 50H80L93 86H7Z", "#fbf4e4") + inked("M7 86H93V93H7Z", CARD, 3) +
    inked(ellipse(50, 67, 31, 15.6), "#d99242", 3) + flat(ellipse(50, 66.4, 26, 12), "#ffd25a") + tops.map(([x, y]) => (second ? stroke(ellipse(x, y - 1, 4.6, 2.8), "#2f8d35", 3) : flat(ellipse(x, y - 1, 5.6, 3.8), "#c22a1c"))).join("") +
    (shut > 0.5 ? over : "") + rise(0) + rise(1) + rise(2)
  );
};

const bell: Small = (rest, work) => {
  const tips = trip(work, 0.02, 0.2, 0.36, 0.56), rung = max(0, 1 - work / 0.56) * (work > 0 ? sin(work * 46) : 0), comes = trip(work, 0.42, 0.62, 0.76, 1), across = 20 + 56 * rest;
  const it =
    inked("M45 44L46 22Q41 10 50 7Q59 10 54 22L55 44Z", "#e6eef4", 3.4) + inked("M20 80Q30 70 31 56Q33 40 50 40Q67 40 69 56Q70 70 80 80Z", "#cfdbe4") + stroke("M31 62H69M26 73H74", "#7f94a6", 2.8) + stroke("M39 50Q36 60 34 68", WHITE, 5) +
    // The dark of it, with nothing in there, as it is tipped up.
    inked(ellipse(50, 80, 31, 4.6 + 9 * tips), tips > 0.1 ? "#3c4b5c" : "#aebdca", 3.4) + (rest > 0 ? stroke(`M${n(across - 7)} 74L${n(across)} 50`, WHITE, 5 * sin(PI * rest)) : "");
  return (
    inked("M8 84H92V94H8Z", WHITE, 3) + stroke("M14 89H86", "#c3ccd6", 2.4) + put(it, { at: [50, 80], x: -5 * tips, y: -8 * tips, turn: 20 * tips + 7 * rung }) +
    (comes > 0.01 ? put(inked("M46 42L66 37L74 68L54 73Z", PALETTE.pink) + flat("M57 50l6-2 3 9-6 2Z", WHITE) + inked("M66 40Q72 32 84 34H112V54H86Q74 54 66 46Z", WHITE, 3) + inked(box(98, 30, 30, 28), "#1a1d26", 3), { x: 54 * (1 - comes) }) : "")
  );
};

const blackwood: Small = (rest, work) => {
  const rears = trip(work, 0.02, 0.34, 0.66, 0.98), tells = rears * sin(work * PI * 8) * 3, sways = sin(rest * PI * 2) * 6, hx = 30 + 6 * rears, hy = 60 - 24 * rears;
  const horn = (dx: number): string => { const d = `M${n(hx + dx)} ${n(hy - 8)}L${n(hx + dx - 4 + sways + tells)} ${n(hy - 25)}`; return stroke(d, INK, 13) + stroke(d, "#ff7a1c", 8); };
  // He is large for his tank, so that he is seen in it at all.
  const back = (low: number, bend: number): string => `M88 ${n(78 - low)}Q76 ${n(58 - bend)} 56 ${n(64 - bend)}T${n(hx)} ${n(hy + 4 - low)}`;
  return (
    flat(box(6, 16, 88, 74), "#6fd3df") + flat(box(6, 16, 88, 8), "#d3f7f8") + flat(box(6, 82, 88, 8), "#cdb78f") +
    horn(-6) + horn(10) + stroke("M70 58l3-17M78 60l9-14", "#ff7a1c", 7) +
    stroke(back(0, 0), "#0b0d13", 35) + stroke(back(6, 5), "#43f070", 7) + flat(ellipse(hx - 11, hy + 6, 4.6, 6), "#ff7a1c") +
    inked("M4 12H96V20H4ZM4 88H96V96H4Z", "#e8b33f", 3) + stroke("M7 20V88M93 20V88", "#e8b33f", 5)
  );
};

const eric: Small = (rest, work) => {
  const stands = trip(work, 0.04, 0.11, 0.72, 0.96), shakes = stands * (1 - ease(work, 0.7, 0.9)), jig = shakes * 2.6 * sin(work * 90), looks = trip(rest, 0.05, 0.3, 0.66, 0.92);
  const end = (a: number, color: string): string => {
    const x = 50 + 30 * cos(a), y = 50 + 30 * sin(a), far = 49, bx = 50 + 42 * cos(a), by = 50 + 40 * sin(a) + 12 * (1 - stands), tx = 50 + far * cos(a) * (0.86 + 0.14 * stands), ty = (50 + far * sin(a)) * stands + (1 - stands) * Math.min(93, 74 + 14 * abs(cos(a) * 1.2));
    const d = `M${n(x)} ${n(y)}Q${n(bx)} ${n(by)} ${n(tx)} ${n(ty)}`;
    return stroke(d, INK, 9.4) + stroke(d, color, 5.4);
  };
  const wound = "M21 38Q50 18 79 42M18 52Q48 30 82 58M24 68Q52 44 76 72M34 22Q26 54 44 82M58 18Q44 50 62 82M74 30Q62 54 70 76";
  return (
    end(0.35, "#a8403a") + end(2.8, "#dcc7a0") + end(-0.5, "#7d5a40") + end(3.7, "#a8403a") + end(1.1, "#dcc7a0") + end(2.05, "#a8403a") +
    put(inked(ellipse(50, 50, 33, 33), "#b2443c") + stroke(wound, "#6e2422", 4) + stroke("M20 46Q50 24 81 50M30 74Q50 56 72 76M46 18Q34 50 52 83", "#e6d2ab", 3.6) + eye(37, 43, 13 + 2 * stands, "#d9a531", 5 * looks - 1.4) + eye(64, 52, 9.4 + 2 * stands, "#3f8fd0", -1), { x: jig, y: jig * 0.6, wide: 1 + 0.07 * stands, tall: 1 + 0.07 * stands })
  );
};

const bear: Small = (rest, work) => {
  const pull = max(trip(work, 0.04, 0.2, 0.24, 0.36), trip(work, 0.36, 0.54, 0.72, 0.96)), patched = trip(work, 0.5, 0.56, 0.93, 1), nods = trip(rest, 0.08, 0.4, 0.6, 0.96);
  const face =
    inked(ellipse(20, 26, 13, 13), "#c9413a") + inked(ellipse(80, 26, 13, 13), "#b98a52") + inked(ellipse(50, 50, 38, 34), "#e0c79a") +
    // One side of its face of another cloth, and its brow of a third.
    flat("M50 34H84Q88 42 88 50Q86 82 50 84Z", "#e9a9b6") + flat([[62, 44], [76, 52], [64, 72], [78, 66]].map(([x, y]) => ellipse(x!, y!, 3.4, 3.4)).join(""), "#b8405a") + flat("M16 34Q26 16 50 16T84 34Z", "#f3ead6") + flat("M24 25h7l-6 9h-7ZM38 18h8l-8 16h-8ZM54 16h8l-7 18h-8ZM69 20l7 4-5 10h-8Z", "#5a86b8") +
    stroke("M18 34H82M50 34V46", INK, 2) + stroke("M26 30v8M38 30v8M62 30v8M74 30v8M45 40h10", WHITE, 3) + inked(ellipse(50, 65, 15, 11), "#c99a60", 2.8) + flat(ellipse(50, 60, 6, 4.4), INK) + stroke("M50 64v6", INK, 2.6) + flat(ellipse(33, 49, 5.6, 5.6), INK) + flat(ellipse(31.4, 47, 1.8, 1.8), WHITE) + inked(ellipse(68, 49, 7, 7), "#2f8f8a", 2.4) + stroke("M65 46l6 6M71 46l-6 6", WHITE, 2.2) +
    (patched > 0.02 ? put(inked(box(20, 58, 19, 17), "#f2cf4e", 2.6) + stroke("M16 62h8M16 70h8M35 62h8M35 70h8", WHITE, 2.8), { at: [30, 66], turn: -10, wide: patched, tall: patched }) : "");
  const nx = 30 - 14 * pull, ny = 78 - 40 * pull, sews = work > 0.02 && work < 0.98 ? stroke(`M34 72L${n(nx - 4)} ${n(ny)}`, WHITE, 2.6) + stroke(`M${n(nx - 4)} ${n(ny)}l-12-9`, INK, 6) + stroke(`M${n(nx - 4)} ${n(ny)}l-12-9`, "#e8f0f6", 3) : "";
  return put(face, { at: [50, 84], turn: -8 + 16 * nods + 4 * pull }) + inked("M50 88L32 80V97ZM50 88L68 80V97Z", "#2f8f8a", 3) + sews;
};

/** The nine by their keys. */
export const SCP_DRAWN: Readonly<Record<string, Small>> = { biscuit: tickle, clipboard: pods, creepy_doll: josie, feedback_loop: loudHawk, snack_bag: pizzaBox, sticky_note: bell, collector_shelf: blackwood, boombox: eric, gift_bag: bear };
