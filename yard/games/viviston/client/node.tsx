// The stops as plain round nodes on the vessels, and their signs on them: flat planes with sure edges.

import type { CSSProperties, ReactNode } from "react";
import { url } from "../look/art.ts";
import { useSoftly } from "../look/softly-page.ts";
import type { People } from "../content/whose.ts";
import type { StopKind } from "../rules/types.ts";
import { FLEET, PAINTED } from "./berths.ts";

const [A, B] = ["var(--sign)", "var(--signShade)"];
/** The sign's colours on paper; a ground on which it needs others sets them. */
const DISC = "var(--disc, var(--game-chalk))", RIM = "var(--rim, #84557c)";
const FOUGHT_IN = { "--sign": "var(--red, var(--game-hurt))", "--signShade": "var(--redShade, #7d1f2b)" } as CSSProperties;
const ELSE_IN = { "--sign": "var(--slate, #525f7d)", "--signShade": "var(--slateShade, #38415a)" } as CSSProperties;
/** Those with no painting, as text, for the lines of the way back too (`way.ts`), which take no element: in a square of 48. */
export const SIGN_PATHS: Partial<Readonly<Record<StopKind, string>>> = {
  gate: '<path d="M8 5H14V43H8ZM34 5H40V43H34Z" fill="var(--sign)" /><path d="M12 5H14V43H12ZM38 5H40V43H38Z" fill="var(--signShade)" />',
  boss: '<path d="M3 3H8.5V45H3ZM39.5 3H45V45H39.5Z" fill="var(--sign)" /><path d="M24 6L20.6 19L11 33L19.4 31L21 38L24 34.6Z" fill="var(--sign)" /><path d="M24 6L27.4 19L37 33L28.6 31L27 38L24 34.6Z" fill="var(--signShade)" />',
};
const Drawn = ({ of }: { readonly of: StopKind }) => <g dangerouslySetInnerHTML={{ __html: SIGN_PATHS[of] ?? "" }} />;
/** In a square of 48. The light comes from the left: what is turned from it is the darker plane. */
const SIGNS: Readonly<Record<StopKind, ReactNode>> = {
  gate: <Drawn of="gate" />,
  fight: null,
  hard: <><path d="M17 41V33L20 29H28L31 33V41ZM20 17L24 14L28 17V23L24 26L20 23Z" fill={B} /><path d="M5 5H43V43H5ZM10 10V38H38V10Z" fill={A} fillRule="evenodd" /><path d="M14 8H17V40H14ZM22.5 8H25.5V40H22.5ZM31 8H34V40H31Z" fill={A} /></>,
  boss: <Drawn of="boss" />,
  port: <><path d="M22.2 1H25.8V9H40V20H36.4V12.6H11.6V20H8V9H22.2Z" fill={B} /><path d="M2 20H46V44H2Z" fill={A} /><path d="M7 24H8.8V40H7ZM13.4 24H15.2V40H13.4ZM19.8 24H21.6V40H19.8ZM26.2 24H28V40H26.2ZM32.6 24H34.4V40H32.6ZM39 24H40.8V40H39Z" fill={DISC} /></>,
  quiet: <><path d="M28 5A19 19 0 1 0 43 31A16 16 0 0 1 28 5Z" fill={A} /><path d="M43 31A19 19 0 0 1 12 38.4A21 21 0 0 0 43 31Z" fill={B} /><path d="M37 7L39.2 11.8L44 14L39.2 16.2L37 21L34.8 16.2L30 14L34.8 11.8Z" fill={A} /></>,
  lifeboat: <>{[2, 17.5, 33].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 11Q0 4 6.5 4T13 11V37Q13 44 6.5 44T0 37Z" fill={A} /><path d="M6.5 4Q13 4 13 11V37Q13 44 6.5 44Z" fill={B} /><path d="M6.5 11A3.6 3.6 0 1 0 6.5 18.2A3.6 3.6 0 1 0 6.5 11Z" fill={DISC} /></g>)}</>,
  graveyard: <><path d="M31 2L34 16L28 21L25 15L21 20Z" fill={A} /><path d="M31 2L34 16L28 21L27 14Z" fill={B} /><path d="M14 25L19 21L23 28L22 40L16 45L14 36L2 38Z" fill={A} /><path d="M23 28L27 23L31 27L44 43L29 37L26 46L22 40Z" fill={B} /></>,
  signal: <><path d="M24 17.5A6.5 6.5 0 1 0 24 30.5A6.5 6.5 0 1 0 24 17.5Z" fill={A} /><path d="M15.5 12.4L12.6 9.6A20 20 0 0 0 12.6 38.4L15.5 35.6A16 16 0 0 1 15.5 12.4ZM8.6 5.6L5.8 2.8A29 29 0 0 0 5.8 45.2L8.6 42.4A25 25 0 0 1 8.6 5.6Z" fill={A} /><path d="M32.5 12.4L35.4 9.6A20 20 0 0 1 35.4 38.4L32.5 35.6A16 16 0 0 0 32.5 12.4ZM39.4 5.6L42.2 2.8A29 29 0 0 1 42.2 45.2L39.4 42.4A25 25 0 0 0 39.4 5.6Z" fill={B} /></>,
};
export const isStop = (kind: string): kind is StopKind => Object.hasOwn(SIGNS, kind);
const FOUGHT: ReadonlySet<StopKind> = new Set(["fight", "hard", "boss"]);

/** A ship from too far off to say which it is, but not whose: iron with teeth and patches is Melk, smooth and swept back is Bitaxi, a clean block that stands upright is the Court's (WORLD.md, "The ships"). All grey, and alike within a people, bow to the left, in 54 by 30 about its middle. */
const [STEEL, DARK, PALE] = ["#96909d", "#736d7d", "#bbb5c0"], LINE = 'stroke="#1d1722" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"';
const FROM_AFAR: Readonly<Record<People, readonly (readonly [d: string, fill: string])[]>> = {
  melk: [["M14-11L26-13.5V-1.5L14-3ZM14 3L26 1.5V13.5L14 11Z", PALE], ["M-27-7L-8-11.5H4V-2H-5L-9-5L-13-2L-17-5.5L-21-3Z", STEEL], ["M-27 7L-21 3L-17 5.5L-13 2L-9 5L-5 2H4V11.5H-8Z", DARK], ["M2-12.5H15V12.5H2Z", STEEL], ["M4-9.5H10V-4H4ZM7.5 1.5H13V8H7.5Z", PALE]],
  bitaxi: [["M1-3.5C7-11 16-14.5 27-14C19-9.5 13-6 9-2.5ZM1 4.5C7 12 16 15 27 14.5C19 10 13 7 9 3.5Z", DARK], ["M4-3C12-8.5 20-9 28-7.5C20-4.5 14-2 10-.5ZM4 4C12 9 20 9.5 28 8.5C20 5.5 14 3 10 1.5Z", STEEL], ["M-28 1C-14-2.5-6-5.5 2-5C9-4.5 13-2 15 .5C13 3 9 5.5 2 6C-6 6-14 4-28 1Z", PALE]],
  court: [["M-10-13L-4-17.5H13L7-13Z", PALE], ["M7-13L13-17.5V12L7 17Z", DARK], ["M-10-13H7V17H-10Z", STEEL], ["M-6-8H3V1H-6Z", "#2f2b38"], ["M-10 10.5H7", "none"]],
};
const isPeople = (who: string | null): who is People => who !== null && Object.hasOwn(FROM_AFAR, who);
/** With the paper round it, clear of what lies under it. */
const shipFromAfar = (who: string | null): string => { const all = FROM_AFAR[isPeople(who) ? who : "melk"], d = all.map(([x]) => x).join(""); return `<path d="${d}" fill="#fbf0dc" stroke="#fbf0dc" stroke-width="6" stroke-linejoin="round"/>${all.map(([x, fill]) => `<path d="${x}" fill="${fill}" ${LINE}/>`).join("")}`; };
/** Where so many of them lie, each to be counted. */
const LIE: readonly (readonly (readonly [x: number, y: number])[])[] = [[], [[0, 0]], [[-19, -12], [19, 12]], [[-29, 0], [21, -17], [25, 17]], [[-32, -16], [24, -19], [-25, 17], [31, 14]]];
const MELK: readonly People[] = ["melk", "melk", "melk"];
/** The ships at a fight, for the chart tells how many wait there and whose, and not which (the owner, 2026-12-28). In a box of `FLEET` about its middle, as text, for the lines of the way back too (`way.ts`). */
/** On the map the ways end at a dot between them. */ const DOT = '<circle r="6.5" fill="#fbf0dc" stroke="#1d1722" stroke-width="3"/>';
export const fleet = (whose: readonly (string | null)[] = MELK, dot = false): string => (dot && whose.length > 1 ? DOT : "") + whose.slice(0, LIE.length - 1).map((who, i) => { const [x, y] = LIE[Math.min(whose.length, LIE.length - 1)]![i]!; return `<g transform="translate(${x} ${y}) scale(${whose.length > 2 ? 0.92 : 1})">${shipFromAfar(who)}</g>`; }).join("");
/** What the chart fetches before it is seen. */
export const STOP_PICTURES: readonly string[] = Object.keys(PAINTED).map((kind) => `stop-${kind}`);
/** A stop, `size` across, on the chart and wherever the wiki shows one. `whose`: its rim has the colour of a people; `ships`: whose each of those is that wait there. A painted one goes out over both sides by `--over`. */
export function Node({ kind, size, whose, ships, ends, className }: { readonly kind: StopKind; readonly size: number; readonly whose?: string | undefined; readonly ships?: readonly (string | null)[] | undefined; /** Ways end at it. */ readonly ends?: true; readonly className?: string | undefined }) {
  const paint = PAINTED[kind], [src] = useSoftly(paint === undefined ? [] : [url(`stop-${kind}`)]);
  if (kind === "fight") return <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ flex: "none", overflow: "visible", "--over": `${(((FLEET[0] - 64) * size) / 128).toFixed(1)}px` } as CSSProperties}><g transform="translate(32 32)" dangerouslySetInnerHTML={{ __html: fleet(ships, ends) }} /></svg>;
  if (paint !== undefined) return <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ flex: "none", "--over": `${Math.max(0, ((paint[0] - 64) * size) / 128).toFixed(1)}px` } as CSSProperties}><image href={src} x={32 - paint[0] / 2} y={32 - paint[1] / 2} width={paint[0]} height={paint[1]} /></svg>;
  return (
    <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ flex: "none", ...(FOUGHT.has(kind) ? FOUGHT_IN : ELSE_IN) }}>
      <circle cx={32} cy={32} r={whose === undefined ? 30 : 28.6} fill={DISC} stroke={whose === undefined ? RIM : `var(--${whose})`} strokeWidth={whose === undefined ? 2.4 : 5.4} />
      <g transform="translate(14 14) scale(.75)">{SIGNS[kind]}</g>
    </svg>
  );
}
/** Where she has been: a node with nothing on it; where she lies, a red one. */
export const Bare = ({ size, here }: { readonly size: number; readonly here: boolean }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true"><circle cx={32} cy={32} r={27} fill={here ? "var(--hers)" : "var(--passed)"} stroke={here ? "var(--passed)" : "var(--passedRim)"} strokeWidth={here ? 9 : 7} /></svg>
);
/** Where the ships of a fight lie, they are its sign: the stop itself is only a light. */
export const Light = ({ size, className }: { readonly size: number; readonly className?: string }) => <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true"><circle cx={32} cy={32} r={26} fill={DISC} stroke="var(--space)" strokeWidth={8} /></svg>;
