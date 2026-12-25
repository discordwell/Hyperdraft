// The limit, drawn: ten lights that go out as cards use them up, the clock that makes them whole again every third turn, and the
// presents he is carrying. The first press on a present takes it up, and says what it does; the second opens it.

import { useState } from "react";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LIMIT, WINDOW } from "../content/limit.ts";

const Lamp = ({ on }: { readonly on: boolean }) => <span style={{ width: 18, height: 26, borderRadius: 4, background: on ? "var(--limit)" : "transparent", border: "2px solid var(--limit)", opacity: on ? 1 : 0.4, transition: "background 160ms, opacity 160ms" }} />;

/** A round face with a tick for each turn: the hand comes to the top as the limit is whole again. */
function Clock({ left }: { readonly left: number }) {
  const gone = WINDOW - left, at = (n: number, r: number): readonly [number, number] => [22 + r * Math.sin((n / WINDOW) * 2 * Math.PI), 22 - r * Math.cos((n / WINDOW) * 2 * Math.PI)];
  const [x, y] = at(gone, 13);
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill="var(--snow)" stroke="var(--limit)" strokeWidth="3" />
      {Array.from({ length: WINDOW }, (_, i) => ((p) => <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 3.4 : 2.2} fill="var(--night)" />)(at(i, 15)))}
      <path d={`M22 22L${x} ${y}`} stroke="var(--red)" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

const Present = ({ size }: { readonly size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="1.5" fill="var(--snow)" /><path d="M12 7v14M3 13h18" stroke="var(--fir)" strokeWidth="2.4" /><path d="M12 7C9 2 5 4 7 7M12 7c3-5 7-3 5 0" fill="none" stroke="var(--fir)" strokeWidth="2" /></svg>
);

export function LimitRow(props: { readonly left: number | null; readonly turn: number; readonly resetsIn: number; readonly sack: number; readonly open: string | null; readonly phone: boolean }) {
  const { left, resetsIn, sack } = props, [up, setUp] = useState(false), n = left ?? 0;
  const lamps = useTip({ title: `Your limit: ${n} of ${LIMIT}`, line: `Cards use it up. It does not come back as your turn ends, but whole every ${WINDOW} turns.` });
  const clock = useTip({ title: resetsIn === 1 ? "Resets as this turn is over" : `Resets in ${resetsIn} turns`, line: "Then your limit is whole again, whatever is left of it." });
  const box = useTip({ title: `${sack} ${sack === 1 ? "present" : "presents"}`, line: "Open one: your limit is whole at once, and you get a new hand. The developers are waiting for them too." });
  return (
    <div data-region="limit" className="row" style={{ alignItems: "center", gap: 14, flexWrap: "nowrap", height: 52, lineHeight: 1, padding: "0 14px", borderRadius: 14, background: "color-mix(in srgb, var(--night) 82%, transparent)" }}>
      <span {...lamps} role="img" aria-label={`Limit ${n} of ${LIMIT}`} className="row" style={{ gap: 5, flexWrap: "nowrap", alignItems: "center" }}>
        {Array.from({ length: Math.max(LIMIT, n) }, (_, i) => <Lamp key={i} on={i < n} />)}
        <span className="display" style={{ fontSize: "var(--fs-title)", minWidth: 40, textAlign: "center", color: n === 0 ? "var(--red)" : "var(--snow)" }}>{left === null ? "" : <span data-value-of="energy">{n}</span>}</span>
      </span>
      <span {...clock} role="img" aria-label={`Resets in ${resetsIn}`} className="row" style={{ gap: 6, alignItems: "center" }}><Clock left={resetsIn} /><span className="display" style={{ fontSize: "var(--fs-xl)" }}>{resetsIn}</span></span>
      {up && props.open !== null
        ? <span className="row" style={{ gap: 8, flexWrap: "nowrap" }}><ActionButton actionKey={props.open}>Open it: limit whole, new hand</ActionButton><button type="button" onClick={() => setUp(false)}>Put it back</button></span>
        : <button {...box} type="button" data-control="present" disabled={props.open === null} onClick={() => setUp(true)} className="row" style={{ gap: 4, alignItems: "center", background: "transparent", border: "none", padding: 4 }}>{Array.from({ length: sack }, (_, i) => <Present key={i} size={36} />)}{sack === 0 && <span style={{ opacity: 0.7 }}>no presents</span>}</button>}
    </div>
  );
}
