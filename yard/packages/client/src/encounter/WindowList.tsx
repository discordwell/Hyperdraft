// The window (SPEC §4.2 `window`, rule 85): always shown, front first, one row
// per card with cost, name and symbols. The front row never scrolls out. When
// some legal end of turn spends the front card (Ahead of the Story), its row
// grows a SPEND (§6.3 item 4).

import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";

export function WindowList(props: { readonly m: EncounterModel; readonly rows: number }) {
  const store = useStore();
  const snap = useSnap();
  const spendable = store.spendable();
  const staged = new Set<number>(snap.staging.spend);
  const rows = props.m.pv.window;
  const row = (uid: number, i: number) => {
    const f = props.m.faceOf(uid);
    const canSpend = i === 0 && spendable.has(uid) && !staged.has(uid);
    return (
      <div
        key={uid}
        data-card-uid={uid}
        data-window-index={i}
        className="row"
        onContextMenu={(e) => {
          e.preventDefault();
          store.inspect({ kind: "card", uid: uid as CardUid });
        }}
        style={{ gap: 4, height: 24, alignItems: "center", flexWrap: "nowrap", borderBottom: "var(--stroke-hair) dotted var(--paper)", fontSize: "var(--fs-xs)" }}
      >
        <span className="display" style={{ width: 14, textAlign: "center", flex: "none" }}>
          {f?.cost ?? "✕"}
        </span>
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap" }}>{f?.name}</span>
        <Symbols symbols={f?.symbols ?? []} size={14} />
        {i === 0 && staged.has(uid) && <span className="display small">IN THE CLIP</span>}
        {canSpend && (
          <button type="button" data-spend={uid} aria-label={`Spend ${f?.name ?? "the front card"} from the window`} onClick={() => store.stage(uid as CardUid)} style={{ minHeight: 22, minWidth: 0, padding: "0 4px", fontSize: "var(--fs-xs)" }}>
            SPEND
          </button>
        )}
      </div>
    );
  };
  return (
    <div data-region="window" className="col" style={{ gap: 0, flex: 1, minHeight: 0 }}>
      <div className="enc-line" style={{ justifyContent: "space-between" }}>
        <span>WINDOW</span>
        {rows.length > 0 && <span className="small">FRONT FIRST</span>}
      </div>
      {rows.length === 0 && <div className="small">nothing seen</div>}
      {rows[0] !== undefined && row(rows[0], 0)}
      {rows.length > 1 && <div style={{ maxHeight: (props.rows - 1) * 24, overflowY: "auto" }}>{rows.slice(1).map((uid, i) => row(uid, i + 1))}</div>}
    </div>
  );
}
