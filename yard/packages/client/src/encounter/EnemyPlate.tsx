// An enemy's plate (SPEC §4.2 `EnemyView`): cast large with the name under it,
// HP as presented, Block, statuses. While aiming, a legal target's plate is a
// numbered button that plays the card on it (SPEC §6.2).

import { useStore } from "../shared/app/context.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function EnemyPlates(props: { readonly m: EncounterModel; readonly aimKeys: ReadonlyMap<number, string>; readonly cut: ReadonlyMap<number, number> }) {
  const store = useStore();
  const { enc, pv, layout } = props.m;
  let n = 0;
  return (
    <>
      {pv.enemies.map((e, i) => {
        const r = layout.enemyPlates[i];
        if (r === undefined) return null;
        const v = enc.enemies.find((x) => x.uid === e.uid);
        const max = v?.maxHp ?? e.hp;
        const aim = props.aimKeys.get(e.uid);
        const cut = props.cut.get(e.uid);
        const body = (
          <>
            <div className="display" style={{ lineHeight: 1 }}>
              {aim !== undefined ? `${++n} ` : ""}
              {v?.cast ?? v?.name ?? "?"}
            </div>
            {v?.cast != null && <div className="small">{v.name}</div>}
            <div className="small" data-enemy-hp={e.hp}>
              {e.hp}/{max}
              {cut !== undefined && (
                <span data-preview="true">
                  {" "}
                  → {cut}
                </span>
              )}
            </div>
            <div style={{ height: 6, border: "var(--stroke-hair) solid currentColor", position: "relative" }}>
              <span style={{ position: "absolute", inset: 0, width: `${(100 * e.hp) / Math.max(1, max)}%`, background: "currentColor" }} />
            </div>
            {e.block > 0 && <span className="small">BLOCK {e.block}</span>}
            <Chips statuses={e.statuses} />
          </>
        );
        return (
          <div
            key={e.uid}
            data-enemy-uid={e.uid}
            className="paper"
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            style={at(r, { padding: 2, border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-xs)", zIndex: "var(--z-live)", overflow: "hidden" })}
          >
            {aim !== undefined ? (
              <ActionButton actionKey={aim} style={{ width: "100%", height: "100%", padding: 2, textTransform: "none", background: "var(--spot)", color: "var(--on-spot)" }}>
                {body}
              </ActionButton>
            ) : (
              body
            )}
          </div>
        );
      })}
    </>
  );
}
