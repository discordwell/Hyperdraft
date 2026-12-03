// The case band across the top (SPEC §5.7): the title block with the case name
// and the turn fuse, the step cards left to right, and the side column. The
// fuse counts boxes up to the Heat turn; from the Heat turn on it reads HEAT
// and how many Heat turns have passed (rule 51).

import type { SpendSummary } from "../shared/preview/preview.ts";
import { skin } from "../shared/theme/skin.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useStore } from "../shared/app/context.tsx";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { SideColumn } from "./SideColumn.tsx";
import { StepCard } from "./StepCard.tsx";

/**
 * The box size and gap that fit `n` boxes, the H box 10 px wider, in `width`. Regression (2026-12-03, VERIFY-client
 * defect 7): a boss's fuse to Heat on 10 was 284 px in a 216 px title block, and boxes 9 and H sat under step 1.
 */
export function fuseFit(n: number, width: number, narrow: boolean): { readonly box: number; readonly gap: number } {
  const full = narrow ? 18 : 22;
  for (const gap of [6, 4, 3, 2, 1]) {
    const box = Math.floor((width - 10 - (n - 1) * gap) / n);
    if (box >= Math.min(full, 15) || gap === 1) return { box: Math.max(6, Math.min(full, box)), gap };
  }
  return { box: full, gap: 6 };
}

function Fuse(props: { readonly turn: number; readonly heatTurn: number; readonly narrow: boolean; readonly width: number }) {
  const { turn, heatTurn } = props;
  const heat = turn >= heatTurn;
  const { box, gap } = fuseFit(heatTurn, props.width, props.narrow);
  // Under 15 px a number no longer fits its box: the boxes stay, and the TURN line above says the number.
  const numbers = box >= 15;
  return (
    <div className="enc-line" aria-label={heat ? `Heat turn ${turn - heatTurn + 1}: enemies gain Grit each turn` : `Turn ${turn}. Heat on turn ${heatTurn}`} data-turn={turn} data-heat={heat ? "true" : undefined} style={{ gap }}>
      {Array.from({ length: heatTurn }, (_, i) => {
        const n = i + 1;
        const now = n === Math.min(turn, heatTurn);
        const past = n < Math.min(turn, heatTurn);
        const isHeat = n === heatTurn;
        return (
          <span
            key={n}
            className="display"
            data-fuse-box={isHeat ? "H" : n}
            style={{
              width: isHeat ? box + 10 : box,
              height: box,
              lineHeight: `${box - 3}px`,
              textAlign: "center",
              fontSize: box >= 20 ? "var(--fs-sm)" : "var(--fs-2xs)",
              border: "var(--stroke-hair) solid var(--paper)",
              background: now ? "var(--spot)" : past ? "var(--paper)" : "transparent",
              color: now ? "var(--on-spot)" : past ? "var(--ink)" : "var(--paper)",
              flex: "none",
              overflow: "hidden",
            }}
          >
            {isHeat ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                {box >= 15 && <Glyph glyph={{ set: "ui", name: "heat" }} size={Math.min(12, box - 6)} />}H
              </span>
            ) : numbers ? (
              n
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Skin B's row (B3's case track): one slate band behind the steps, and a line through the gaps between them, yellow
 * into a step that is done or current and slate into one still waiting. The band carries no title words: the row of
 * steps stands alone (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital letters").
 */
function StepRow(props: { readonly m: EncounterModel }) {
  const { enc, pv, layout } = props.m;
  const rects = layout.steps.slice(0, enc.steps.length);
  if (rects.length === 0) return null;
  const pad = 8;
  const x0 = Math.min(...rects.map((r) => r.x)) - pad;
  const y0 = Math.min(...rects.map((r) => r.y)) - pad;
  const x1 = Math.max(...rects.map((r) => r.x + r.w)) + pad;
  const y1 = Math.max(...rects.map((r) => r.y + r.h)) + pad;
  const reached = (i: number): boolean => {
    const s = enc.steps[i]!;
    const p = pv.steps.find((x) => x.key === s.key);
    const lit = pv.steps.length > 0 ? pv.steps.find((x) => !x.filled)?.key === s.key : s.current;
    return (p?.filled ?? s.filled) || lit;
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
  const heat = pv.turn >= enc.heatTurn;
  const narrow = layout.titleBlock.w < 180;
  return (
    <>
      {/* The band stands on the picture (the maintainer's ruling, 2026-12-03): no rule under it; the title has a panel. */}
      <div data-region="case-band" style={at(layout.caseBand, { pointerEvents: "none" })} />
      <div data-region="title" className="enc-panel" style={at(layout.titleBlock, { display: "flex", flexDirection: "column", gap: 4, justifyContent: "space-between" })}>
        <h2 style={{ fontSize: narrow ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1, overflow: "hidden" }}>{enc.case.name}</h2>
        <div>
          <div className="display" style={{ fontSize: narrow ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }} data-turn-label="true">
            {heat ? (
              <span className="spot">HEAT {pv.turn - enc.heatTurn + 1}</span>
            ) : (
              <>
                {/* Before the first turn starts the turn is 0, and a zero is not drawn (SPEC §4.2). */}
                {pv.turn > 0 ? `TURN ${pv.turn} ` : ""}
                <span className="small">{pv.turn > 0 ? "· " : ""}HEAT ON {enc.heatTurn}</span>
              </>
            )}
          </div>
          <Fuse turn={pv.turn} heatTurn={enc.heatTurn} narrow={narrow} width={layout.titleBlock.w} />
        </div>
      </div>
      {skin.parts.steps === "row" && <StepRow m={props.m} />}
      {enc.steps.map((s, i) => {
        const p = pv.steps.find((x) => x.key === s.key);
        // Lit from the presented View, so during a spend the lamp moves as each step is stamped, not ahead of it.
        const lit = pv.steps.length > 0 ? pv.steps.find((x) => !x.filled)?.key === s.key : s.current;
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
            survived={p?.survived ?? s.survived}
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
