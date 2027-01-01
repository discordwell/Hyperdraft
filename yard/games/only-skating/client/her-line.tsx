// Her Highness's own line, which she never lands (mechanics/line/park.ts `herLine`): a small dance figure for each move on it, in
// the order she made them, where anybody else has the sign of what is stuck on him. Every second one is a leap, for so she
// dances. Flat shapes of one picture (art/painted/house.py), in the colour of what stands round them.

/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
import { HER_LINE } from "./skin/cutouts/house-cuts.ts";
import { u } from "./unit.ts";

const PICTURE: string | undefined = Object.values(import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/vigil/cutouts/her-line.webp", { query: "?url", import: "default", eager: true }))[0];
type Figure = keyof typeof HER_LINE.cuts;
/** Each move's own (content/park.ts); her leap has two, and they take turns. */
const FIGURES: Readonly<Record<string, readonly [Figure, ...Figure[]]>> = { "One Arm": ["arm"], "Grand Jeté": ["leap", "stag"], Arabesque: ["arabesque"], Pirouette: ["spin"] };
/** The most that stand there: of a longer line the last ones. */
const MOST = 9;
/** How much of its height a figure takes beside the next one. */
const NEAR = 0.05;

export const canDance = (): boolean => PICTURE !== undefined;
const figuresOf = (moves: readonly string[]): readonly Figure[] => {
  const seen = new Map<string, number>();
  return moves.map((m) => {
    const n = seen.get(m) ?? 0, own = FIGURES[m] ?? (["toe"] as const);
    seen.set(m, n + 1);
    return own[n % own.length]!;
  }).slice(-MOST);
};
/** How wide that is, for a row `h` high. */
export const danceWide = (moves: readonly string[], h: number): number => figuresOf(moves).reduce((n, f) => n + ((HER_LINE.cuts[f][2] / HER_LINE.unit) * h + NEAR * h), 0);

/** `h`: how high the tallest of them is, in px of the page as drawn. */
export function DanceRow(props: { readonly moves: readonly string[]; readonly h: number }) {
  const { h } = props, k = h / HER_LINE.unit;
  if (PICTURE === undefined) return null;
  return (
    <span data-dance={props.moves.length} aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", height: u(h) }}>
      {figuresOf(props.moves).map((f, i) => {
        const [x, y, wide, high, , foot] = HER_LINE.cuts[f], mask = `url("${PICTURE}") ${u(-x * k)} ${u(-y * k)} / ${u(HER_LINE.wide * k)} ${u(HER_LINE.high * k)} no-repeat`;
        // The newest comes in as she makes it, and stays.
        return <span key={`${i}:${f}`} style={{ flex: "none", width: u(wide * k), height: u(high * k), marginBottom: u((foot - high) * k), marginLeft: i === 0 ? 0 : u(NEAR * h), background: "currentColor", WebkitMask: mask, mask, animation: "skate-cheer 420ms ease-out" }} />;
      })}
    </span>
  );
}
