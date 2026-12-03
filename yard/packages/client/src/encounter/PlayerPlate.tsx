// The player plate (SPEC §4.2): Augie's HP as presented, Block, statuses,
// INCOMING with what gets past Block (rule 154), and the NEXT TURN lines. The
// HP bar marks what Incoming would take as a dotted stretch ending at a notch.

import { useSnap } from "../shared/app/context.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function HpBar(props: { readonly hp: number; readonly max: number; readonly cutTo: number | null; readonly height: number; readonly label: string }) {
  const max = Math.max(1, props.max);
  const hp = Math.max(0, Math.min(props.hp, max));
  const cut = props.cutTo === null ? hp : Math.max(0, Math.min(props.cutTo, hp));
  return (
    <span role="img" aria-label={props.label} style={{ flex: 1, height: props.height, border: "var(--stroke-hair) solid currentColor", position: "relative", display: "block", minWidth: 40 }}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * cut) / max}%`, background: "currentColor" }} />
      {cut < hp && <span data-preview="true" style={{ position: "absolute", top: 1, bottom: 1, left: `${(100 * cut) / max}%`, width: `${(100 * (hp - cut)) / max}%`, outline: "none", border: "var(--stroke-hair) dashed currentColor" }} />}
    </span>
  );
}

export function PlayerPlate(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, pv, layout, obs } = props.m;
  const hp = snap.view?.hp ?? obs.run.hp;
  const max = obs.run.maxHp;
  const inc = enc.incoming;
  const narrow = layout.playerPlate.w < 450;
  return (
    <div data-region="player-plate" className="paper" style={at(layout.playerPlate, { padding: "4px 8px", border: "var(--stroke) solid var(--ink)", zIndex: "var(--z-live)", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 2 })}>
      {enc.nextTurn.length > 0 && (
        <div className="small" data-next-turn="true">
          <span className="display">NEXT TURN</span>
          {enc.nextTurn.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      )}
      <div className="row display" style={{ alignItems: "center", flexWrap: "nowrap", gap: 8, fontSize: narrow ? "var(--fs-md)" : "var(--fs-lg)" }}>
        {!narrow && <span>AUGIE</span>}
        <span data-hp={hp} style={{ whiteSpace: "nowrap" }}>
          HP {hp}/{max}
        </span>
        <HpBar hp={hp} max={max} cutTo={hp - inc.afterBlock} height={12} label={`HP ${hp} of ${max}; Incoming would leave ${Math.max(0, hp - inc.afterBlock)}`} />
        {pv.block > 0 && (
          <span data-block={pv.block} className="enc-badge" style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}>
            <Glyph glyph={{ set: "ui", name: "block" }} size={16} />
            BLOCK {pv.block}
          </span>
        )}
      </div>
      <div className="row" style={{ alignItems: "center", flexWrap: "nowrap", gap: 8 }}>
        <span className="display" data-incoming={inc.total} style={{ fontSize: narrow ? "var(--fs-md)" : "var(--fs-lg)", whiteSpace: "nowrap" }}>
          {enc.intentsHidden ? "SHOWN THREATS ONLY · " : ""}INCOMING {inc.total} · {inc.afterBlock} PAST BLOCK
        </span>
        <Chips statuses={pv.statuses} />
      </div>
    </div>
  );
}
