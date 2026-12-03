// The spend clip (SPEC §5.8): the staged cards as their spend bands, the BOTH
// row, the glasses, HUNCH and FLOOR, UNDO and END TURN with the line the spend
// preview gives it. END TURN sends the legal end of turn whose spend equals
// the staging; when the preview kills, it arms in two presses (§6.8).

import { useEffect, useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { SpendSummary } from "../shared/preview/preview.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function SpendClip(props: { readonly m: EncounterModel; readonly preview: SpendSummary | null }) {
  const store = useStore();
  const snap = useSnap();
  const [armed, setArmed] = useState(false);
  const { m, preview } = props;
  const { enc, pv, layout } = m;
  const pending = m.live && enc.pending !== null;
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  useEffect(() => setArmed(false), [snap.revision, snap.staging]);
  const staged = snap.staging.spend.map((uid) => ({ uid, face: m.faceOf(uid) }));
  const kinds = new Set<string>();
  for (const s of staged) for (const sym of s.face?.symbols ?? []) if (sym !== "wild") kinds.add(sym);
  for (const b of enc.bothSpends) for (const sym of b.symbols) if (sym !== "wild") kinds.add(sym);
  const key = pending ? null : store.endTurnKey();
  const drunkCap = store.game.content.economy.drunkCap;
  const line = preview === null ? "" : preview.closes ? `fills ${preview.fills} step${preview.fills === 1 ? "" : "s"}` : `fills ${preview.fills} step${preview.fills === 1 ? "" : "s"} · ${preview.hpLoss === null ? `-${enc.incoming.afterBlock} HP · SHOWN THREATS ONLY` : `-${preview.hpLoss} HP`}`;
  const kills = preview?.kills === true;
  return (
    <div data-region="clip" style={at(layout.clip, { display: "flex", flexDirection: "column", gap: 4 })}>
      <div className="display small">SPEND AT END OF TURN</div>
      <div className="row" style={{ gap: 6 }}>
        {Array.from({ length: Math.max(enc.spendLimit, staged.length) }, (_, i) => {
          const s = staged[i];
          const r = layout.clipSlots[i];
          const style = { width: r?.w ?? 100, height: r?.h ?? 56, border: "var(--stroke-hair) dashed var(--paper)" };
          if (s === undefined) return <div key={`slot${i}`} data-slot={i} style={style} />;
          return (
            <button type="button" key={s.uid} data-card-uid={s.uid} data-staged="true" onClick={() => store.unstage(s.uid)} className="paper" style={{ ...style, transform: "rotate(-4deg)", textTransform: "none" }}>
              <span className="display small">{s.face?.name}</span>
              <br />
              <Symbols symbols={s.face?.symbols ?? []} size={16} />
            </button>
          );
        })}
      </div>
      {enc.bothSpends.length > 0 && (
        <div className="small">
          BOTH{" "}
          {enc.bothSpends.map((b) => (
            <span key={b.uid}>
              {b.name} <Symbols symbols={b.symbols} size={14} />{" "}
            </span>
          ))}
        </div>
      )}
      {enc.nextPlayHasBoth && <div className="small display">NEXT CARD HAS BOTH</div>}
      <div className="small display" data-drunk={pv.drunk}>
        DRUNK{" "}
        {Array.from({ length: drunkCap }, (_, i) => (
          <span key={i}>{i < pv.drunk ? "▮" : "▯"}</span>
        ))}
      </div>
      {kinds.size >= 3 && (
        <div className="small display" data-preview={preview !== null && preview.hunchWilds > 0 ? "true" : undefined}>
          HUNCH {[...kinds].join(" ")}
          {preview !== null && preview.hunchWilds > 0 ? ` +${preview.hunchWilds} WILD` : ""}
        </div>
      )}
      {enc.floorOff && staged.length >= 2 ? (
        <div className="small display">NO FLOOR THIS TURN</div>
      ) : preview !== null && preview.floorWilds > 0 ? (
        <div className="small display" data-preview="true">
          FLOOR +{preview.floorWilds} WILD
        </div>
      ) : null}
      {preview !== null && preview.lost > 0 && (
        <div className="small display" data-preview="true">
          {preview.lost} LOST
        </div>
      )}
      {snap.status !== null && (
        <div className="small" data-region="status">
          {snap.status}
        </div>
      )}
      <div className="row" style={{ marginTop: "auto", alignItems: "flex-end", flexWrap: "nowrap" }}>
        <UiButton onClick={() => store.undo()} disabled={snap.undoDepth === 0} data={{ control: "undo" }}>
          UNDO{snap.undoDepth > 0 ? ` ${snap.undoDepth}` : ""}
        </UiButton>
        <div data-region="end-turn" className="col" style={{ flex: 1, alignItems: "stretch", gap: 2 }}>
          {kills && !armed && key !== null ? (
            <button type="button" data-control="end-turn-arm" data-danger="true" onClick={() => setArmed(true)}>
              {preview?.closes === true ? "CLOSE THE CASE" : "END TURN"}
            </button>
          ) : (
            <ActionButton actionKey={key} danger={armed} reason={pending ? "Finish the choice first." : undefined}>
              {armed ? "THIS KILLS YOU. PRESS AGAIN" : preview?.closes === true ? "CLOSE THE CASE" : "END TURN"}
            </ActionButton>
          )}
          <span className="small" data-region="end-turn-line">
            {pending ? "Finish the choice first." : line}
          </span>
        </div>
      </div>
    </div>
  );
}
