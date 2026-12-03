// The case band's side column (SPEC §5.7, §6.7): the optional card with its
// reward and the TAKE SYMBOLS FIRST toggle, and the rival strip.

import { useSnap, useStore } from "../shared/app/context.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Rings, SymbolText } from "./StepCard.tsx";

export function SideColumn(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const { enc, layout } = props.m;
  if (layout.side === null) return null;
  const opt = enc.optional;
  const meter = enc.meter;
  const offered = store.optionalFirstOffered();
  return (
    <div data-region="side" style={at(layout.side, { display: "flex", flexDirection: "column", gap: 4 })}>
      {opt !== null && (
        <div data-step-key={opt.key} data-optional="true" className="ink" style={{ flex: 1, border: "var(--stroke-hair) dashed var(--paper)", padding: 4, overflow: "hidden", fontSize: "var(--fs-xs)" }}>
          <div className="display">{opt.name}</div>
          <SymbolText text={opt.text} /> <Rings size={opt.size} placed={opt.placed} ghost={0} />
          <div>IF FILLED: {opt.reward}</div>
          {(offered || snap.staging.optionalFirst) && (
            <button type="button" data-control="optional-first" data-selected={snap.staging.optionalFirst ? "true" : undefined} onClick={() => store.toggleOptionalFirst()} style={{ fontSize: "var(--fs-xs)", minHeight: 24 }}>
              TAKE SYMBOLS FIRST
            </button>
          )}
        </div>
      )}
      {meter !== null && (
        <div data-region="rival" className="ink" style={{ flex: 1, border: "var(--stroke-hair) solid var(--paper)", padding: 4, overflow: "hidden", fontSize: "var(--fs-xs)" }}>
          <div className="display">{meter.name}</div>
          <span style={{ display: "inline-flex", gap: 2 }}>
            {Array.from({ length: meter.size }, (_, i) => (
              <span key={i} style={{ width: 10, height: 10, border: "var(--stroke-hair) solid var(--paper)", background: i < (props.m.pv.meter ?? meter.filled) ? "var(--paper)" : "transparent" }} />
            ))}
          </span>
          <div>WHEN FULL: {meter.result}</div>
        </div>
      )}
    </div>
  );
}
