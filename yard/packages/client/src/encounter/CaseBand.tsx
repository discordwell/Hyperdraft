// The case band across the top (SPEC §5.7): the title block with the case
// name, the step cards left to right, and the side column.

import type { SpendSummary } from "../shared/preview/preview.ts";
import { skin } from "../shared/theme/skin.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useStore } from "../shared/app/context.tsx";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { SideColumn } from "./SideColumn.tsx";
import { StepCard } from "./StepCard.tsx";
import { openKeys, stepsOf } from "./beats.ts";

/**
 * Skin B's row (B3's case track): one slate band behind the steps, and a line through the gaps between them, yellow
 * into a step that is done or current and slate into one still waiting. The band carries no title words: the row of
 * steps stands alone (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital letters").
 */
function StepRow(props: { readonly m: EncounterModel }) {
  const { enc, pv, layout } = props.m;
  const steps = stepsOf(enc.beats);
  const shown = stepsOf(pv.beats);
  const open = shown.length > 0 ? openKeys(pv.beats) : openKeys(enc.beats);
  const rects = layout.steps.slice(0, steps.length);
  if (rects.length === 0) return null;
  const pad = 8;
  const x0 = Math.min(...rects.map((r) => r.x)) - pad;
  const y0 = Math.min(...rects.map((r) => r.y)) - pad;
  const x1 = Math.max(...rects.map((r) => r.x + r.w)) + pad;
  const y1 = Math.max(...rects.map((r) => r.y + r.h)) + pad;
  const reached = (i: number): boolean => {
    const s = steps[i]!;
    const p = shown.find((x) => x.key === s.key);
    return (p?.filled ?? s.filled) || open.has(s.key);
  };
  return (
    <>
      <div className="enc-step-band" data-step-band="true" style={{ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }} />
      {rects.slice(1).map((r, i) => {
        const prev = rects[i]!;
        return <div key={i} className="enc-step-link" data-done={reached(i + 1) ? "true" : undefined} style={{ left: prev.x + prev.w - 2, width: r.x - prev.x - prev.w + 4, top: prev.y + prev.h / 2 - 2.5 }} />;
      })}
    </>
  );
}

export function CaseBand(props: { readonly m: EncounterModel; readonly preview: SpendSummary | null }) {
  const store = useStore();
  const fx = fxOf(store);
  const { enc, pv, layout } = props.m;
  const narrow = layout.titleBlock.w < 180;
  const shown = stepsOf(pv.beats);
  // Lit from the presented View, so during a spend the lamps move as each step is stamped, not ahead of it: every step the open beat still needs (rule 183).
  const open = shown.length > 0 ? openKeys(pv.beats) : openKeys(enc.beats);
  return (
    <>
      {/* The band stands on the picture (the maintainer's ruling, 2026-12-03): no rule under it; the title has a panel. */}
      <div data-region="case-band" style={at(layout.caseBand, { pointerEvents: "none" })} />
      <div data-region="title" className="enc-panel" style={at(layout.titleBlock, { display: "flex", flexDirection: "column", gap: 4, justifyContent: "space-between" })}>
        <h2 style={{ fontSize: narrow ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1, overflow: "hidden" }}>{enc.case.name}</h2>
        {/* The turn track, "HEAT ON n" and its fuse went with Heat (encounter v2, 2026-12-04; the owner: "I don't want a timer."). */}
      </div>
      {skin.parts.steps === "row" && <StepRow m={props.m} />}
      {stepsOf(enc.beats).map((s, i) => {
        const p = shown.find((x) => x.key === s.key);
        const lit = open.has(s.key);
        const r = layout.steps[i];
        if (r === undefined) return null;
        const ghost = props.preview?.placed.get(s.key) ?? null;
        return (
          <StepCard
            key={s.key}
            step={s}
            lit={lit}
            index={i}
            placed={p?.placed ?? s.placed}
            filled={p?.filled ?? s.filled}
            ghostPlaced={ghost}
            ghostDone={props.preview?.filled.has(s.key) === true && !(p?.filled ?? s.filled)}
            rewritten={fx.seen.rewritten.has(s.key)}
            narrow={narrow}
            style={at(r)}
          />
        );
      })}
      <SideColumn m={props.m} preview={props.preview} />
    </>
  );
}
