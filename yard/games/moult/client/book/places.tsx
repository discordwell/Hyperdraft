// What each act is on its leaf before its grounds are painted, and under them after: what they stand on, and what stands
// behind them. The wood has its green, Hasp its flagstones and its doors, and the King himself is the ground of the last.

import { INK } from "../inks.ts";
import type { FieldOf } from "./Field.tsx";
import { MANNER } from "./manner.ts";

const svg = (w: number, h: number, body: string): string => `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/"/g, "'").replace(/[%#<>{}]/g, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)}")`;

const { initial, fillet } = MANNER.book, STONE = "#b3a88b", JOINT = "#6d5e45", WOOD = "#7f8347", SPRIG = "#4f5a2a", PLATE = ["#a89e86", "#b5ab92", "#c1b8a0"] as const;

/** Tufts on a green. */
const green = svg(92, 56, `<rect width="92" height="56" fill="${WOOD}"/><g fill="none" stroke="${SPRIG}" stroke-width="2.6" stroke-linecap="round"><path d="M23 24V8M23 24C21 18 17 15 13 15M23 24C25 18 29 15 33 15M19 25h8"/><path d="M69 52V36M69 52C67 46 63 43 59 43M69 52C71 46 75 43 79 43M65 53h8"/></g>`);

/** Flagstones, each course a little deeper than the one behind it. */
const COURSES = [{ y: 0, h: 20, joints: [38, 121, 214, 297, 388] }, { y: 20, h: 25, joints: [76, 182, 263, 352, 421] }, { y: 45, h: 33, joints: [22, 134, 241, 322, 440] }] as const;
const flags = svg(460, 78, `<rect width="460" height="78" fill="${STONE}"/>${COURSES.flatMap((c, i) => c.joints.map((x, j) => ((i * 2 + j) % 4 === 1 ? `<rect x="${x}" y="${c.y}" width="${(c.joints[j + 1] ?? 460) - x}" height="${c.h}" fill="#a99e81"/>` : ""))).join("")}<g fill="none" stroke="${JOINT}" stroke-width="1.4" stroke-linecap="round">${COURSES.map((c, i) => `${i === 0 ? "" : `<path d="M0 ${c.y}Q115 ${c.y - 1.2} 230 ${c.y + 0.5}T460 ${c.y}"/>`}<path d="${c.joints.map((x, j) => `M${x} ${c.y}L${x + ((j % 3) - 1) * 1.4} ${c.y + c.h}`).join("")}"/>`).join("")}<path d="M150 58l9 5 4 7M300 28l7 4M64 8l-6 5" stroke-width="1"/></g>`);

/** The King's own back: long plates one over the other, their edges ochre. */
const edge = (y: number, from: number): string => `M${from - 640} ${y}${"q160 25 320 0".repeat(4)}`;
const lame = (y: number, from: number, fill: string): string => `<path d="${edge(y, from)}V-10H${from - 640}Z" fill="${fill}"/><path d="${edge(y - 9, from)}" fill="none" stroke="${JOINT}" stroke-width="1" opacity=".55"/><g fill="none"><path d="${edge(y, from)}" stroke="${INK.iron}" stroke-width="7"/><path d="${edge(y, from)}" stroke="${fillet.low}" stroke-width="4.2"/></g>`;
const back = svg(640, 104, `<rect width="640" height="104" fill="${PLATE[2]}"/>${lame(66, 160, PLATE[1])}${lame(28, 0, PLATE[0])}`);

const FLOORS: Readonly<Record<FieldOf, readonly [laid: string, w: number, h: number]>> = { gold: [green, 92, 56], blue: [flags, 460, 78], dark: [back, 640, 104] };
export const FLOOR_CSS = `
.b-floor { top: auto !important; height: 74px; border-top: 2px solid ${INK.iron}; }
.b-floor[data-field="dark"] { height: 100px; border-radius: 50% 50% 0 0 / 30px 30px 0 0; }
${(Object.keys(FLOORS) as FieldOf[]).map((f) => { const [laid, w, h] = FLOORS[f]; return `.b-floor[data-field="${f}"] { background: ${laid} 50% 0 / ${w}px ${h}px; } .b-miniature[data-small] > .b-floor[data-field="${f}"] { background-size: ${w * 0.5}px ${h * 0.5}px; height: ${f === "dark" ? 52 : 40}px; }`; }).join("\n")}
.b-doors { inset: var(--in) var(--in) calc(var(--in) + 74px + var(--foot, 0px)) !important; }
.b-miniature[data-small] > .b-doors { bottom: calc(var(--in) + 40px + var(--foot, 0px)) !important; }
.b-doors > svg { position: absolute; bottom: 0; height: 80%; translate: -50% 0; }
`;

const OUTER = [[14, 142], [14, 84], [50, 34], [100, 8]] as const, INNER = [[42, 142], [42, 100], [64, 64], [100, 42]] as const;
type Curve = typeof OUTER | typeof INNER;
const on = (c: Curve, t: number, flip: boolean): string => {
  const at = (i: 0 | 1): number => (1 - t) ** 3 * c[0][i] + 3 * (1 - t) ** 2 * t * c[1][i] + 3 * (1 - t) * t * t * c[2][i] + t ** 3 * c[3][i];
  return `${(flip ? 200 - at(0) : at(0)).toFixed(1)} ${at(1).toFixed(1)}`;
};
const half = (c: Curve, flip: boolean): string => { const p = (i: 0 | 1 | 2 | 3): string => `${flip ? 200 - c[i][0] : c[i][0]} ${c[i][1]}`; return flip ? `C${p(2)} ${p(1)} ${p(0)}` : `M${p(0)}C${p(1)} ${p(2)} ${p(3)}`; };
const INSIDE = `${half(INNER, false)}${half(INNER, true)}V330H42Z`;
const JOINTS = [false, true].flatMap((flip) => [0.2, 0.4, 0.6, 0.8].map((t) => `M${on(INNER, t, flip)}L${on(OUTER, t, flip)}`)).join("");
const HINGE = "M158 0H78C68 0 62 -7 54 -4C60 -1 60 5 54 8C62 11 68 6 78 6H158Z";

/** A door of the town in its stone arch, shut, as they all are. */
const Door = ({ at }: { readonly at: number }) => (
  <svg viewBox="0 0 200 330" strokeLinejoin="round" style={{ left: `${at}%` }}>
    <path d={INSIDE} fill={initial.junk} />
    <path d="M66 330V68M89 330V52M112 330V54M135 330V70" fill="none" stroke={INK.iron} strokeWidth={1.6} />
    {[178, 268].map((y) => <path key={y} d={HINGE} transform={`translate(0 ${y})`} fill="#8d8672" stroke={INK.iron} strokeWidth={1.6} />)}
    <circle cx={60} cy={228} r={8} fill="none" stroke={INK.iron} strokeWidth={6} /><circle cx={60} cy={228} r={8} fill="none" stroke="#8d8672" strokeWidth={3} />
    <g fill={STONE} stroke={INK.iron} strokeWidth={2.4}>
      <path fillRule="evenodd" d={`${half(OUTER, false)}${half(OUTER, true)}V330H14Z${INSIDE}`} />
      <path d={JOINTS} fill="none" strokeWidth={1.5} />
      <path d="M14 200H42M14 262H42M158 186H186M158 250H186" fill="none" strokeWidth={1.5} />
      <path d="M8 142H48V152H8ZM152 142H192V152H152ZM8 314H48V330H8ZM152 314H192V330H152Z" />
    </g>
  </svg>
);

/** What stands behind them where no ground is painted: the doors of Hasp, far apart. */
export const Behind = (props: { readonly field: FieldOf }) => props.field !== "blue" ? null : <div className="b-doors">{[7, 41, 93.5].map((x) => <Door key={x} at={x} />)}</div>;
