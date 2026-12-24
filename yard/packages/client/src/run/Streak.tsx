// Wins in a row as Harrow keeps them (shared/session/past.ts): a tally, four strokes and one across, and the line that
// says it. On the title the tally alone, beside REGULAR and HARD, its line under the pointer; on a phone held upright one
// for each difficulty that has something to say; and on the page a run ends on what the run did to it: a win's new stroke
// in the act's colour, a loss's row crossed out in red pencil. Nothing shows in a browser that never won a run. The
// title's first script draws them before the game has come (Door.tsx), so nothing of the game is imported here.

import type { Past, RunEnd } from "../shared/session/past.ts";
import { DIFFICULTIES, endWords, streakWords } from "../shared/session/past.ts";

/** The strokes drawn at most; a longer row is told by its number. */
const MOST = 20;
/** A gate of five: its strokes' feet and heads in a 34 by 24 box, a hand's four uprights and the one across. */
const GATE = ["M4 21 L5.5 3", "M11 22 L11.5 2.5", "M18 21 L19 3.5", "M25 22 L25 2.5", "M0.5 17.5 L30 6"] as const;
const GATE_W = 34;

/** `n` wins in a row as a tally. `fresh`: the last stroke is new; `ended`: the row is over. */
export function Tally(props: { readonly n: number; readonly size?: number; readonly fresh?: boolean; readonly ended?: boolean }) {
  const { n, size = 24 } = props;
  if (n < 1 || n > MOST) return null;
  const last = (n - 1) % 5;
  const w = Math.floor((n - 1) / 5) * GATE_W + (last === 4 ? 31 : 7 * last + 7);
  return (
    <svg data-tally={n} data-ended={props.ended === true ? "true" : undefined} aria-hidden="true" width={(w * size) / 24} height={size} viewBox={`0 0 ${w} 24`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" style={{ flex: "none", overflow: "visible" }}>
      <g opacity={props.ended === true ? 0.6 : 1}>
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={GATE[i % 5]} transform={`translate(${Math.floor(i / 5) * GATE_W} 0)`} stroke={props.fresh === true && i === n - 1 ? "var(--spot)" : undefined} />
        ))}
      </g>
      {props.ended === true && <path d={`M-4 15 Q${w / 2} 7 ${w + 5} 12`} stroke="var(--mark)" strokeWidth={3.4} />}
    </svg>
  );
}

/** `n` wins in a row beside what they were won on: the tally, and the number alone past what a tally can say at a glance. */
export const InARow = (props: { readonly n: number }) => (props.n > MOST ? <span className="num">{props.n}</span> : <Tally n={props.n} />);

/** Each difficulty's wins in a row, or its best. */
export function Streaks(props: { readonly past: Past }) {
  const { past } = props;
  if (DIFFICULTIES.every((d) => streakWords(past.streaks[d], d) === null)) return null;
  return (
    <div data-region="streaks" style={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 14, rowGap: 8, alignItems: "center", paddingBottom: 6 }}>
      {DIFFICULTIES.map((d) => {
        const words = streakWords(past.streaks[d], d);
        return words === null ? null : (
          <div key={d} data-streak={d} style={{ display: "contents" }}>
            <span style={{ display: "flex" }}>
              <Tally n={past.streaks[d].now} size={24} />
            </span>
            <span className="serif" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.2 }}>
              {words}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** The end page's: what the run did to its count. */
export function EndCount(props: { readonly end: RunEnd | null }) {
  const { end } = props;
  const words = end === null ? null : endWords(end);
  if (end === null || words === null) return null;
  return (
    <div className="row" data-region="run-count" style={{ gap: 14, alignItems: "center", flexWrap: "nowrap" }}>
      <Tally n={end.row} size={32} fresh={end.won} ended={!end.won} />
      <span className="serif" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.3 }}>
        {words}
      </span>
    </div>
  );
}
