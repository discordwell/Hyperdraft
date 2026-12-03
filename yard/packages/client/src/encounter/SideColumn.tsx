// The case band's side column (SPEC §5.7, §6.7): the optional step with its
// reward and the TAKE SYMBOLS FIRST toggle, and the rival strip. The optional
// step is dashed, never lit like a main step: it never has to be filled.

import type { SpendSummary } from "../shared/preview/preview.ts";
import { useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Emphasis } from "./emphasis.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Rings, SymbolText } from "./StepCard.tsx";

export function SideColumn(props: { readonly m: EncounterModel; readonly preview: SpendSummary | null }) {
  const store = useStore();
  const snap = useSnap();
  const { enc, layout } = props.m;
  if (layout.side === null) return null;
  const opt = enc.optional;
  const meter = enc.meter;
  const offered = store.optionalFirstOffered();
  const filledBoxes = props.m.pv.meter ?? meter?.filled ?? 0;
  // The column is small at 1024: pointing at it, or focusing it, opens the whole of both texts under it.
  const [open, setOpen] = useState(false);
  const full = (
    <>
      {opt !== null && (
        <div>
          <b className="display">OPTIONAL · {opt.name}</b> <SymbolText text={opt.text} size={13} />. IF FILLED: <Emphasis text={opt.reward} />
        </div>
      )}
      {meter !== null && (
        <div>
          <b className="display">RIVAL · {meter.name}</b> {filledBoxes} of {meter.size}. WHEN FULL: <Emphasis text={meter.result} />
        </div>
      )}
    </>
  );
  return (
    <div data-region="side" tabIndex={0} aria-label="The optional step and the rival" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} style={at(layout.side, { display: "flex", flexDirection: "column", gap: 4 })}>
      {opt !== null && (
        <div data-step-key={opt.key} data-optional="true" className="ink" role="group" aria-label={`Optional step ${opt.name}: ${opt.text}. If filled: ${opt.reward}`} style={{ flex: offered || snap.staging.optionalFirst ? "1.5 1 0" : "1 1 0", minHeight: 0, border: "var(--stroke-hair) dashed var(--paper)", padding: 4, overflow: "hidden", fontSize: "var(--fs-2xs)", lineHeight: 1.15, display: "flex", flexDirection: "column", gap: 1 }}>
          <div className="display" style={{ fontSize: "var(--fs-sm)" }}>
            OPTIONAL · {opt.name}
          </div>
          <div>
            <SymbolText text={opt.text} size={13} /> <Rings size={opt.size} placed={opt.placed} ghost={props.preview?.placed.get(opt.key) ?? 0} px={11} />
          </div>
          <div>
            IF FILLED: <Emphasis text={opt.reward} />
          </div>
          {(offered || snap.staging.optionalFirst) && (
            <button type="button" data-control="optional-first" data-selected={snap.staging.optionalFirst ? "true" : undefined} aria-pressed={snap.staging.optionalFirst} onClick={() => store.toggleOptionalFirst()} style={{ fontSize: "var(--fs-xs)", minHeight: 22, height: 22, padding: "0 6px", alignSelf: "flex-start", flex: "none" }}>
              {snap.staging.optionalFirst ? "✓ " : ""}TAKE SYMBOLS FIRST (O)
            </button>
          )}
        </div>
      )}
      {meter !== null && (
        <div data-region="rival" className="ink" role="group" aria-label={`${meter.name}: ${filledBoxes} of ${meter.size}. When full: ${meter.result}`} style={{ flex: "1 1 0", minHeight: 0, border: "var(--stroke-hair) solid var(--paper)", padding: 4, overflow: "hidden", fontSize: "var(--fs-2xs)", lineHeight: 1.15 }}>
          <div className="display" style={{ fontSize: "var(--fs-sm)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            RIVAL · {meter.name}
          <span style={{ display: "inline-flex", gap: 2 }}>
            {Array.from({ length: meter.size }, (_, i) => (
              <span key={i} data-box={i < filledBoxes ? "filled" : "empty"} style={{ width: 11, height: 11, border: "var(--stroke-hair) solid var(--paper)", background: i < filledBoxes ? "var(--paper)" : "transparent" }} />
            ))}
          </span>
          </div>
          <div>
            WHEN FULL: <Emphasis text={meter.result} />
          </div>
        </div>
      )}
      {open && (
        <div data-side-full="true" className="paper enc-receipt" style={{ position: "absolute", right: 0, top: "100%", marginTop: 6, width: 320, padding: "6px 8px", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", zIndex: "var(--z-inspect)", display: "flex", flexDirection: "column", gap: 4 }}>
          {full}
        </div>
      )}
    </div>
  );
}
