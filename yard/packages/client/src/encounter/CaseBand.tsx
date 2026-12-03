// The case band across the top (SPEC §5.7): the title block with the case name
// and the turn fuse, the step cards left to right, and the side column.

import type { SpendSummary } from "../shared/preview/preview.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { SideColumn } from "./SideColumn.tsx";
import { StepCard } from "./StepCard.tsx";

export function CaseBand(props: { readonly m: EncounterModel; readonly preview: SpendSummary | null }) {
  const { enc, pv, layout } = props.m;
  const heat = pv.turn >= enc.heatTurn;
  return (
    <>
      <div data-region="case-band" style={at(layout.caseBand, { borderBottom: "var(--stroke-hair) solid var(--paper)" })} />
      <div data-region="title" style={at(layout.titleBlock)}>
        <h2 style={{ fontSize: "var(--fs-xl)", lineHeight: 1 }}>{enc.case.name}</h2>
        <div className="display" data-turn={pv.turn}>
          {heat ? `HEAT ${pv.turn - enc.heatTurn + 1}` : `TURN ${pv.turn}`}
        </div>
        <div className="row" style={{ gap: 2 }} aria-label={`Heat on turn ${enc.heatTurn}`}>
          {Array.from({ length: enc.heatTurn }, (_, i) => (
            <span key={i} className="display small" style={{ width: 18, textAlign: "center", border: "var(--stroke-hair) solid var(--paper)", background: i + 1 === pv.turn ? "var(--spot)" : undefined, color: i + 1 === pv.turn ? "var(--on-spot)" : undefined }}>
              {i + 1 === enc.heatTurn ? "H" : i + 1}
            </span>
          ))}
        </div>
      </div>
      {enc.steps.map((s, i) => {
        const p = pv.steps.find((x) => x.key === s.key);
        const r = layout.steps[i];
        if (r === undefined) return null;
        const ghost = props.preview?.placed.get(s.key) ?? null;
        return (
          <StepCard
            key={s.key}
            step={s}
            index={i}
            placed={p?.placed ?? s.placed}
            survived={p?.survived ?? s.survived}
            filled={p?.filled ?? s.filled}
            ghostPlaced={ghost}
            ghostDone={props.preview?.filled.has(s.key) === true && !(p?.filled ?? s.filled)}
            style={at(r)}
          />
        );
      })}
      <SideColumn m={props.m} />
    </>
  );
}
