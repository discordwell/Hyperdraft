// The case band across the top (SPEC §5.7): the title block with the case name
// and the turn fuse, the step cards left to right, and the side column. The
// fuse counts boxes up to the Heat turn; from the Heat turn on it reads HEAT
// and how many Heat turns have passed (rule 51).

import type { SpendSummary } from "../shared/preview/preview.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useStore } from "../shared/app/context.tsx";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { SideColumn } from "./SideColumn.tsx";
import { StepCard } from "./StepCard.tsx";

function Fuse(props: { readonly turn: number; readonly heatTurn: number; readonly narrow: boolean }) {
  const { turn, heatTurn } = props;
  const heat = turn >= heatTurn;
  const box = props.narrow ? 18 : 22;
  return (
    <div className="enc-line" aria-label={heat ? `Heat turn ${turn - heatTurn + 1}: enemies gain Grit each turn` : `Turn ${turn}. Heat on turn ${heatTurn}`} data-turn={turn} data-heat={heat ? "true" : undefined}>
      {Array.from({ length: heatTurn }, (_, i) => {
        const n = i + 1;
        const now = n === Math.min(turn, heatTurn);
        const past = n < Math.min(turn, heatTurn);
        const isHeat = n === heatTurn;
        return (
          <span
            key={n}
            className="display"
            style={{
              width: isHeat ? box + 10 : box,
              height: box,
              lineHeight: `${box - 3}px`,
              textAlign: "center",
              fontSize: "var(--fs-sm)",
              border: "var(--stroke-hair) solid var(--paper)",
              background: now ? "var(--spot)" : past ? "var(--paper)" : "transparent",
              color: now ? "var(--on-spot)" : past ? "var(--ink)" : "var(--paper)",
              flex: "none",
            }}
          >
            {isHeat ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                <Glyph glyph={{ set: "ui", name: "heat" }} size={12} />H
              </span>
            ) : (
              n
            )}
          </span>
        );
      })}
    </div>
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
      <div data-region="case-band" style={at(layout.caseBand, { borderBottom: "var(--stroke-hair) solid var(--paper)" })} />
      <div data-region="title" style={at(layout.titleBlock, { display: "flex", flexDirection: "column", gap: 4, justifyContent: "space-between" })}>
        <h2 style={{ fontSize: narrow ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1, overflow: "hidden" }}>{enc.case.name}</h2>
        <div>
          <div className="display" style={{ fontSize: narrow ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }} data-turn-label="true">
            {heat ? (
              <span className="spot">HEAT {pv.turn - enc.heatTurn + 1}</span>
            ) : (
              <>
                TURN {pv.turn} <span className="small">· HEAT ON {enc.heatTurn}</span>
              </>
            )}
          </div>
          <Fuse turn={pv.turn} heatTurn={enc.heatTurn} narrow={narrow} />
        </div>
      </div>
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
