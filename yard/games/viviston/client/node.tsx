// The stops as plain round nodes on the vessels, and their signs on them: flat planes with sure edges.

import type { CSSProperties, ReactNode } from "react";
import { url } from "../look/art.ts";
import type { StopKind } from "../rules/types.ts";

const [A, B] = ["var(--sign)", "var(--signShade)"];
/** The sign's colours on paper; a ground on which it needs others sets them. */
const DISC = "var(--disc, var(--game-chalk))", RIM = "var(--rim, #84557c)";
const FOUGHT_IN = { "--sign": "var(--red, var(--game-hurt))", "--signShade": "var(--redShade, #7d1f2b)" } as CSSProperties;
const ELSE_IN = { "--sign": "var(--slate, #525f7d)", "--signShade": "var(--slateShade, #38415a)" } as CSSProperties;
/** In a square of 48. The light comes from the left: what is turned from it is the darker plane. */
const SIGNS: Readonly<Record<StopKind, ReactNode>> = {
  gate: <><path d="M8 5H14V43H8ZM34 5H40V43H34Z" fill={A} /><path d="M12 5H14V43H12ZM38 5H40V43H38Z" fill={B} /></>,
  fight: <><path d="M24 2L19 19L4 37L17 34L20 43L24 38Z" fill={A} /><path d="M24 2L29 19L44 37L31 34L28 43L24 38Z" fill={B} /></>,
  hard: <><path d="M17 41V33L20 29H28L31 33V41ZM20 17L24 14L28 17V23L24 26L20 23Z" fill={B} /><path d="M5 5H43V43H5ZM10 10V38H38V10Z" fill={A} fillRule="evenodd" /><path d="M14 8H17V40H14ZM22.5 8H25.5V40H22.5ZM31 8H34V40H31Z" fill={A} /></>,
  boss: <><path d="M3 3H8.5V45H3ZM39.5 3H45V45H39.5Z" fill={A} /><path d="M24 6L20.6 19L11 33L19.4 31L21 38L24 34.6Z" fill={A} /><path d="M24 6L27.4 19L37 33L28.6 31L27 38L24 34.6Z" fill={B} /></>,
  port: <><path d="M22.2 1H25.8V9H40V20H36.4V12.6H11.6V20H8V9H22.2Z" fill={B} /><path d="M2 20H46V44H2Z" fill={A} /><path d="M7 24H8.8V40H7ZM13.4 24H15.2V40H13.4ZM19.8 24H21.6V40H19.8ZM26.2 24H28V40H26.2ZM32.6 24H34.4V40H32.6ZM39 24H40.8V40H39Z" fill={DISC} /></>,
  quiet: <><path d="M28 5A19 19 0 1 0 43 31A16 16 0 0 1 28 5Z" fill={A} /><path d="M43 31A19 19 0 0 1 12 38.4A21 21 0 0 0 43 31Z" fill={B} /><path d="M37 7L39.2 11.8L44 14L39.2 16.2L37 21L34.8 16.2L30 14L34.8 11.8Z" fill={A} /></>,
  lifeboat: <>{[2, 17.5, 33].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 11Q0 4 6.5 4T13 11V37Q13 44 6.5 44T0 37Z" fill={A} /><path d="M6.5 4Q13 4 13 11V37Q13 44 6.5 44Z" fill={B} /><path d="M6.5 11A3.6 3.6 0 1 0 6.5 18.2A3.6 3.6 0 1 0 6.5 11Z" fill={DISC} /></g>)}</>,
  graveyard: <><path d="M31 2L34 16L28 21L25 15L21 20Z" fill={A} /><path d="M31 2L34 16L28 21L27 14Z" fill={B} /><path d="M14 25L19 21L23 28L22 40L16 45L14 36L2 38Z" fill={A} /><path d="M23 28L27 23L31 27L44 43L29 37L26 46L22 40Z" fill={B} /></>,
  signal: <><path d="M24 17.5A6.5 6.5 0 1 0 24 30.5A6.5 6.5 0 1 0 24 17.5Z" fill={A} /><path d="M15.5 12.4L12.6 9.6A20 20 0 0 0 12.6 38.4L15.5 35.6A16 16 0 0 1 15.5 12.4ZM8.6 5.6L5.8 2.8A29 29 0 0 0 5.8 45.2L8.6 42.4A25 25 0 0 1 8.6 5.6Z" fill={A} /><path d="M32.5 12.4L35.4 9.6A20 20 0 0 1 35.4 38.4L32.5 35.6A16 16 0 0 0 32.5 12.4ZM39.4 5.6L42.2 2.8A29 29 0 0 1 42.2 45.2L39.4 42.4A25 25 0 0 0 39.4 5.6Z" fill={B} /></>,
};
export const isStop = (kind: string): kind is StopKind => Object.hasOwn(SIGNS, kind);
const FOUGHT: ReadonlySet<StopKind> = new Set(["fight", "hard", "boss"]);

/** The stops as they are painted for the new look: how wide and high each is for a badge of 64. They lie on the way as they are, without a badge; one that has no picture keeps its drawn sign, as the ship at the end of an act does that is not the Harrow. */
const PAINTED: Partial<Readonly<Record<StopKind, readonly [w: number, h: number]>>> = { fight: [114, 47.4], hard: [119, 37.1], port: [87, 67.9], quiet: [121.5, 51.4], lifeboat: [98, 66.6], graveyard: [124, 53.9], signal: [72, 76.3], boss: [150, 53.2] };
/** What the chart fetches before it is seen. */
export const STOP_PICTURES: readonly string[] = Object.keys(PAINTED).map((kind) => `stop-${kind}`);
/** How wide and high a stop is that is drawn `size` across. */
export const reach = (kind: StopKind, size: number): readonly [w: number, h: number] => { const [w, h] = PAINTED[kind] ?? [64, 64]; return [(w * size) / 64, (h * size) / 64]; };

/** A stop, `size` across, on the chart and wherever the wiki shows one. `whose`: its rim has the colour of a people. */
export function Node({ kind, size, whose, className }: { readonly kind: StopKind; readonly size: number; readonly whose?: string | undefined; readonly className?: string }) {
  const paint = kind === "boss" && whose !== "melk" ? undefined : PAINTED[kind];
  if (paint !== undefined) return <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ flex: "none" }}><image href={url(`stop-${kind}`)} x={32 - paint[0] / 2} y={32 - paint[1] / 2} width={paint[0]} height={paint[1]} /></svg>;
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
