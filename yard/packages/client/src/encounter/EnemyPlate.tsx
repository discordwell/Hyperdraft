// An enemy's plate (SPEC §4.2 `EnemyView`): cast large with the name under it,
// HP as presented with a play preview's cut, Block, statuses. While aiming, a
// legal target's plate is a numbered button that plays the card on it (§6.2).
// `data-enemy-uid` marks the plate alone, the one element per enemy.

import type { Statuses } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { guideMarks } from "./guide.ts";
import type { EncounterModel } from "./model.ts";
import { at, atFoot } from "./place.ts";
import { HpBar } from "./PlayerPlate.tsx";
import type { Aim } from "./targeting.ts";

export function EnemyPlates(props: { readonly m: EncounterModel; readonly aim: Aim; readonly cut: ReadonlyMap<number, number>; readonly ghostChips: ReadonlyMap<number, Partial<Statuses>> }) {
  const store = useStore();
  const snap = useSnap();
  const marks = guideMarks(snap);
  const { pv, layout } = props.m;
  const aiming = snap.aiming !== null;
  return (
    <>
      {pv.enemies.map((e, i) => {
        const r = layout.enemyPlates[i];
        if (r === undefined) return null;
        const v = props.m.enc.enemies.find((x) => x.uid === e.uid);
        const max = props.m.maxHpOf(e.uid) ?? e.hp;
        const aim = props.aim.keys.get(e.uid);
        const focus = aim !== undefined && props.aim.focus === e.uid;
        const cut = props.cut.get(e.uid);
        const no = aim !== undefined ? props.aim.order.indexOf(e.uid) + 1 : null;
        const title = props.m.enemyName(e.uid);
        const known = v ?? snap.knownEnemies.get(e.uid);
        // Three rows: the name with the HP beside it, the bar, then Block and the statuses on one fitted row (Chips
        // `fit`). Regression (2026-12-03, VERIFY-client-b defect 1): name, HP and chips stood on rows 57 px tall in a
        // 48 px plate at 1024 and 1280, and the plate cut BLEEDING 2 and SHAKEN 2 in half.
        const body = (
          <span style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", textAlign: "left" }}>
            <span className="row display" style={{ gap: 4, alignItems: "baseline", flexWrap: "nowrap", lineHeight: 1, fontSize: r.w < 110 ? "var(--fs-sm)" : "var(--fs-md)" }}>
              <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {no !== null && (
                  <span className="enc-badge" data-aim-no={no} style={{ marginRight: 4, ...(focus ? { background: "var(--on-plate)", color: "var(--plate)" } : {}) }}>
                    {no}
                  </span>
                )}
                {title}
                {known?.cast != null && <span className="small" style={{ textTransform: "none", marginLeft: 4 }}>{known.name}</span>}
              </span>
              <span data-enemy-hp={e.hp} style={{ flex: "none", whiteSpace: "nowrap", fontSize: "var(--fs-sm)" }}>
                {e.hp}/{max}
                {cut !== undefined && (
                  <span data-preview="true" data-hp-cut={cut} style={{ outline: "none" }}>
                    {" "}
                    → {cut}
                  </span>
                )}
              </span>
            </span>
            <span className="row" style={{ flexWrap: "nowrap" }}>
              <HpBar hp={e.hp} max={max} cutTo={cut ?? null} height={7} label={`${title} HP ${e.hp} of ${max}${cut === undefined ? "" : `, ${cut} after this card`}`} />
            </span>
            <Chips
              statuses={e.statuses}
              ghost={props.ghostChips.get(e.uid) ?? null}
              fit
              leadKey={String(e.block)}
              lead={(spelling) =>
                e.block > 0 && (
                  <span className="enc-badge small" data-enemy-block={e.block} aria-label={`Block ${e.block}`} title={spelling === "compact" ? `BLOCK ${e.block}` : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 2, whiteSpace: "nowrap" }}>
                    <Glyph glyph={{ set: "ui", name: "block" }} size={12} />
                    {spelling === "compact" ? e.block : `BLOCK ${e.block}`}
                  </span>
                )
              }
            />
          </span>
        );
        const intent = v?.intent?.text ?? null;
        return (
          <div
            key={e.uid}
            data-enemy-uid={e.uid}
            data-aim-target={aim !== undefined ? "true" : undefined}
            data-aim-focus={focus ? "true" : undefined}
            data-guide={marks?.target === e.uid ? "target" : undefined}
            className="plate"
            // Not aiming, the plate is a stop on Tab's way (SPEC §6.12) that says who it is; Enter opens its panel.
            tabIndex={aim === undefined ? 0 : undefined}
            role={aim === undefined ? "group" : undefined}
            aria-label={aim === undefined ? `${title}, HP ${e.hp} of ${max}${intent === null ? "" : `, intends ${intent}`}` : undefined}
            onKeyDown={(ev) => {
              if (aim === undefined && ev.key === "Enter") {
                ev.stopPropagation();
                store.inspect({ kind: "enemy", uid: e.uid });
              }
            }}
            onPointerEnter={() => aiming && aim !== undefined && store.setAimAt(e.uid)}
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            // The plate stands on its foot and is at least its slot's height; content that still needs more (many
            // statuses on a narrow plate) grows it upward over the floor, never cut.
            style={{
              ...atFoot(r, layout.backdrop.h),
              maxHeight: undefined,
              minHeight: r.h,
              display: "flex",
              padding: 3,
              fontSize: "var(--fs-xs)",
              zIndex: "var(--z-live)",
              outline: aim === undefined ? undefined : focus ? "var(--stroke-heavy) solid var(--spot)" : "var(--stroke) dashed var(--spot)",
              outlineOffset: focus ? 3 : 0,
            }}
          >
            {aim !== undefined ? (
              <ActionButton actionKey={aim} onFocus={() => store.setAimAt(e.uid)} style={{ flex: 1, width: "100%", padding: 2, textTransform: "none", background: "var(--plate)", color: "var(--on-plate)", border: "none", minHeight: 0 }}>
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

/**
 * Each enemy's sprite as something to press (SPEC §6.2, §6.11): while aiming, pressing an enemy plays the card on
 * it and pointing at it moves the aim there; a right-click inspects it. The canvas stays aria-hidden; the plate is
 * the button that carries the action's key, so these areas carry none. Regression (2026-12-03, VERIFY-client
 * defect 9): a click or right-click on a sprite did nothing.
 */
export function EnemyHits(props: { readonly m: EncounterModel; readonly aim: Aim }) {
  const store = useStore();
  const { pv, layout } = props.m;
  return (
    <>
      {pv.enemies.map((e, i) => {
        const r = layout.enemySlots[i];
        if (r === undefined) return null;
        const key = props.aim.keys.get(e.uid);
        return (
          <div
            key={e.uid}
            data-enemy-hit={e.uid}
            aria-hidden="true"
            onPointerEnter={() => key !== undefined && store.setAimAt(e.uid)}
            onClick={() => key !== undefined && store.press(key)}
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            style={at(r, { zIndex: 1, cursor: key !== undefined ? "crosshair" : undefined })}
          />
        );
      })}
    </>
  );
}
