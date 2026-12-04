// The player plate (SPEC §4.2): Augie's HP as presented, Block, statuses,
// INCOMING with what gets past Block (rule 154), and the NEXT TURN lines. The
// HP bar marks what Incoming would take as a dotted stretch ending at a notch.

import { useSnap } from "../shared/app/context.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { NEXT_TURN_LINE } from "../shared/layout/encounter.ts";

export function HpBar(props: { readonly hp: number; readonly max: number; readonly cutTo: number | null; readonly height: number; readonly label: string }) {
  const max = Math.max(1, props.max);
  const hp = Math.max(0, Math.min(props.hp, max));
  const cut = props.cutTo === null ? hp : Math.max(0, Math.min(props.cutTo, hp));
  return (
    <span role="img" aria-label={props.label} style={{ flex: 1, height: props.height, border: "var(--stroke-hair) solid currentColor", borderRadius: "var(--radius)", background: "var(--hp-trough)", position: "relative", display: "block", minWidth: 40, overflow: "hidden" }}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * cut) / max}%`, background: "var(--hp)" }} />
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
  const next = enc.drinking.next;
  const narrow = layout.playerPlate.w < 450;
  // The plate's height follows the viewport's height and its width the width, so its two rows take the smaller size
  // on either: at 1280 by 720 the plate is 476 wide but 52 high, and 18 px rows cut "AUGIE HP 70/70" through its top.
  // Regression (2026-12-03, VERIFY-client defect 5).
  const short = layout.playerPlate.h - layout.nextTurnLines * NEXT_TURN_LINE < 60;
  const size = narrow || short ? "var(--fs-md)" : "var(--fs-lg)";
  return (
    <div data-region="player-plate" className="plate" style={at(layout.playerPlate, { padding: "4px 8px", zIndex: "var(--z-live)", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 2 })}>
      {(enc.nextTurn.length > 0 || next !== null) && (
        <div className="small" data-next-turn="true">
          <span className="display">NEXT TURN</span>
          {enc.nextTurn.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
          {/* Rule 172: the Drunk the next turn reads if you end your turn now, in the observation's words. */}
          {next !== null && <div data-next-drunk={next.drunk}>{next.text}</div>}
        </div>
      )}
      <div className="row display" style={{ alignItems: "center", flexWrap: "nowrap", gap: 8, fontSize: size }}>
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
        <span className="display" data-incoming={inc.total} style={{ fontSize: size, whiteSpace: "nowrap" }}>
          {/* A zero is not drawn (SPEC §4.2). */}
          {enc.intentsHidden ? "SHOWN THREATS ONLY · " : ""}
          {inc.total === 0 ? "NOTHING INCOMING" : inc.afterBlock === 0 ? `INCOMING ${inc.total} · ALL BLOCKED` : `INCOMING ${inc.total} · ${inc.afterBlock} PAST BLOCK`}
        </span>
        <Chips statuses={pv.statuses} />
        {/* Rule 172: the Drunk debuff, in the observation's words, while either of its chances is above 0 (the redraw draws it as a chip, core2-client-asks.md). */}
        {enc.drinking.debuff !== null && (
          <span className="enc-badge" data-drunk-debuff={enc.drunk} style={{ whiteSpace: "nowrap", background: "var(--hot)", color: "var(--on-hot)" }}>
            {enc.drinking.debuff}
          </span>
        )}
      </div>
    </div>
  );
}
