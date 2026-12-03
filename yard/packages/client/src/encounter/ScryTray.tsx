// The scry tray (SPEC §6.6): it covers the left column and the hand. The
// revealed card stands at reading size; the window runs to its right with a
// gap before, between and after its cards, and a DISCARD bin at the end. Each
// gap sends scryPlace at its index.

import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function ScryTray(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice !== "scryPlace" || !props.m.live) return null;
  const left = layout.leftColumn;
  const right = layout.hand.x + layout.hand.w;
  const win = enc.window;
  const gapName = (i: number) => (i === 0 ? "First in window" : `After ${win[i - 1]?.name ?? ""}`);
  void snap;
  return (
    <div data-region="scry-tray" className="ink" style={at({ x: left.x, y: left.y, w: right - left.x, h: left.h }, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", padding: 8, display: "flex", gap: 8, overflowX: "auto" })}>
      <div className="col" style={{ flex: "none" }}>
        <CardFace face={p.card} act={props.m.act} size="hand" />
        <span className="display small">{p.remaining} MORE TO REVEAL</span>
      </div>
      <div className="row" style={{ alignItems: "center", flexWrap: "nowrap", gap: 4 }}>
        {Array.from({ length: win.length + 1 }, (_, i) => (
          <span key={i} className="row" style={{ flexWrap: "nowrap", gap: 4 }}>
            <ActionButton actionKey={keyOf(obs, "scryPlace", (a) => a.at === i)} style={{ minWidth: 44, height: 120 }}>
              <span className="sr-only">{gapName(i)}</span>▾
            </ActionButton>
            {win[i] !== undefined && <CardFace face={win[i]} act={props.m.act} size="compact" />}
          </span>
        ))}
        <ActionButton actionKey={keyOf(obs, "scryPlace", (a) => a.at === "discard")} style={{ height: 120 }}>
          DISCARD
        </ActionButton>
      </div>
    </div>
  );
}
