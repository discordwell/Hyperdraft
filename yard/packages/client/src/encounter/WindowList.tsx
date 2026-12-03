// The window (SPEC §4.2 `window`, rule 85): always shown, front first, one row
// per card with cost, name and symbols. Under Ahead of the Story the front row
// grows a spend band (§6.3 item 4).

import type { CardUid } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { UiButton } from "../shared/ui/Button.tsx";
import type { EncounterModel } from "./model.ts";

export function WindowList(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const spendable = store.spendable();
  const rows = props.m.pv.window;
  return (
    <div data-region="window" className="col" style={{ gap: 2 }}>
      <div className="display small">WINDOW</div>
      {rows.length === 0 && <div className="small">nothing seen</div>}
      <div style={{ maxHeight: 6 * 24, overflowY: "auto" }}>
        {rows.map((uid, i) => {
          const f = props.m.faceOf(uid);
          return (
            <div key={uid} data-card-uid={uid} className="row small" style={{ gap: 4, height: 24, alignItems: "center", flexWrap: "nowrap" }}>
              <span>{f?.cost ?? "✕"}</span>
              <span style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap" }}>{f?.name}</span>
              <Symbols symbols={f?.symbols ?? []} size={14} />
              {i === 0 && spendable.has(uid) && (
                <UiButton onClick={() => store.stage(uid as CardUid)} data={{ spend: String(uid) }}>
                  SPEND
                </UiButton>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
