// The player plate (SPEC §4.2): Augie's HP as presented, Block, statuses,
// INCOMING with what gets past Block, and the NEXT TURN lines.

import { useSnap } from "../shared/app/context.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function PlayerPlate(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, pv, layout, obs } = props.m;
  const hp = snap.view?.hp ?? obs.run.hp;
  const max = obs.run.maxHp;
  return (
    <div data-region="player-plate" className="paper" style={at(layout.playerPlate, { padding: 6, border: "var(--stroke) solid var(--ink)", zIndex: "var(--z-live)", fontSize: "var(--fs-md)" })}>
      {enc.nextTurn.length > 0 && (
        <div className="small">
          NEXT TURN
          {enc.nextTurn.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      )}
      <div className="row display" style={{ alignItems: "center", flexWrap: "nowrap" }}>
        <span>AUGIE</span>
        <span data-hp={hp}>
          HP {hp}/{max}
        </span>
        <span style={{ flex: 1, height: 10, border: "var(--stroke-hair) solid var(--ink)", position: "relative" }}>
          <span style={{ position: "absolute", inset: 0, width: `${Math.max(0, (100 * hp) / max)}%`, background: "var(--ink)" }} />
        </span>
        {pv.block > 0 && <span data-block={pv.block}>BLOCK {pv.block}</span>}
        <Chips statuses={pv.statuses} />
      </div>
      <div className="display" data-incoming={enc.incoming.total}>
        {enc.intentsHidden ? "SHOWN THREATS ONLY · " : ""}INCOMING {enc.incoming.total} · {enc.incoming.afterBlock} PAST BLOCK
      </div>
    </div>
  );
}
