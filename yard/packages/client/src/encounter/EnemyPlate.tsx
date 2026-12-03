// An enemy's plate (SPEC §4.2 `EnemyView`): cast large with the name under it,
// HP as presented with a play preview's cut, Block, statuses. While aiming, a
// legal target's plate is a numbered button that plays the card on it (§6.2).
// `data-enemy-uid` marks the plate alone, the one element per enemy.

import { useSnap, useStore } from "../shared/app/context.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { guideMarks } from "./guide.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { HpBar } from "./PlayerPlate.tsx";

export function EnemyPlates(props: { readonly m: EncounterModel; readonly aimKeys: ReadonlyMap<number, string>; readonly cut: ReadonlyMap<number, number> }) {
  const store = useStore();
  const marks = guideMarks(useSnap());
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
        const no = aim !== undefined ? ++n : null;
        const title = v?.cast ?? v?.name ?? "?";
        const body = (
          <span style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", textAlign: "left" }}>
            <span className="display" style={{ lineHeight: 1, fontSize: r.w < 110 ? "var(--fs-sm)" : "var(--fs-md)", whiteSpace: "nowrap", overflow: "hidden" }}>
              {no !== null && <span className="enc-badge" style={{ marginRight: 4 }}>{no}</span>}
              {title}
            </span>
            {v?.cast != null && <span className="small" style={{ lineHeight: 1 }}>{v.name}</span>}
            <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
              <span className="display" data-enemy-hp={e.hp} style={{ whiteSpace: "nowrap", fontSize: "var(--fs-sm)" }}>
                {e.hp}/{max}
                {cut !== undefined && (
                  <span data-preview="true" data-hp-cut={cut} style={{ outline: "none" }}>
                    {" "}
                    → {cut}
                  </span>
                )}
              </span>
              <HpBar hp={e.hp} max={max} cutTo={cut ?? null} height={8} label={`${title} HP ${e.hp} of ${max}${cut === undefined ? "" : `, ${cut} after this card`}`} />
            </span>
            <span className="row" style={{ gap: 3, alignItems: "center" }}>
              {e.block > 0 && (
                <span className="enc-badge small" data-enemy-block={e.block} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  <Glyph glyph={{ set: "ui", name: "block" }} size={12} />
                  {e.block}
                </span>
              )}
              <Chips statuses={e.statuses} />
            </span>
          </span>
        );
        return (
          <div
            key={e.uid}
            data-enemy-uid={e.uid}
            data-aim-target={aim !== undefined ? "true" : undefined}
            data-guide={marks?.target === e.uid ? "target" : undefined}
            className="paper"
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            style={at(r, { padding: 3, border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-xs)", zIndex: "var(--z-live)", overflow: "hidden", outline: aim !== undefined ? "var(--stroke-heavy) solid var(--spot)" : undefined })}
          >
            {aim !== undefined ? (
              <ActionButton actionKey={aim} style={{ width: "100%", height: "100%", padding: 2, textTransform: "none", background: "var(--paper)", color: "var(--ink)", border: "none", minHeight: 0 }}>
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
