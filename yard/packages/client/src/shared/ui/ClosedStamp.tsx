// CASE CLOSED, stamped across the file (layout/closed.ts): the fight brings it down, and the reward begins with it lying
// there. It draws the stamp alone; who shows it says how far it has fallen (`scale`, from 1.8 to 1).

import type { Closed } from "../layout/closed.ts";

export function ClosedStamp(props: { readonly at: Closed["stamp"]; readonly text: string; readonly scale?: number }) {
  const { x, y, letters, turn } = props.at;
  return (
    <div data-region="closed-stamp" className="display" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${turn}deg) scale(${props.scale ?? 1})`, fontSize: letters, lineHeight: 1, padding: "0.08em 0.3em", whiteSpace: "nowrap", pointerEvents: "none", background: "var(--hot)", color: "var(--on-hot)", border: "0.05em solid var(--hot)", outline: "0.035em solid var(--on-hot)", outlineOffset: "-0.085em", boxShadow: "var(--shadow-hard)" }}>
      {props.text}
    </div>
  );
}
