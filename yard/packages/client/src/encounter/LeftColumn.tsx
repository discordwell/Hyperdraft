// The left column (SPEC §5.2): the energy disc with KEEPS and the plays line,
// the window (always shown, rule 85), and the piles at the foot. A play
// preview shows the energy the card would leave as a dotted second number.

import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Piles } from "./Piles.tsx";
import type { PlayAfter } from "./targeting.ts";
import { WindowList } from "./WindowList.tsx";

export function LeftColumn(props: { readonly m: EncounterModel; readonly after: PlayAfter | null }) {
  const { enc, pv, layout } = props.m;
  const narrow = layout.leftColumn.w < 190;
  const disc = narrow ? 50 : 62;
  const next = props.after !== null && props.after.energy !== pv.energy ? props.after.energy : null;
  return (
    <div data-region="left-column" className="enc-panel" style={at(layout.leftColumn, { display: "flex", flexDirection: "column", gap: narrow ? 4 : 6 })}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "none" }}>
        <span
          data-energy={pv.energy}
          role="img"
          aria-label={`Energy ${pv.energy}${next === null ? "" : `, ${next} after this card`}`}
          className="display"
          style={{ width: disc, height: disc, borderRadius: "50%", border: "var(--stroke) solid var(--paper)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: narrow ? 32 : "var(--fs-num)", lineHeight: 1, position: "relative", flex: "none" }}
        >
          {pv.energy}
          <span style={{ position: "absolute", left: -4, top: -6 }} aria-hidden="true">
            <Glyph glyph={{ set: "ui", name: "energy" }} size={narrow ? 18 : 22} />
          </span>
        </span>
        <div className="col" style={{ gap: 2, minWidth: 0 }}>
          <span className="enc-line">ENERGY</span>
          {next !== null && (
            <span className="enc-line" data-preview="true" data-energy-after={next} style={{ outline: "none" }}>
              → {next} AFTER
            </span>
          )}
          {enc.energyCarry !== null && <span className="enc-line">KEEPS {enc.energyCarry}</span>}
        </div>
      </div>
      {enc.plays !== null && (
        <div className="small" data-plays={enc.plays.played} aria-label={`${enc.plays.played} of ${enc.plays.limit} plays this turn`} style={{ flex: "none" }}>
          {enc.plays.text}
        </div>
      )}
      <WindowList m={props.m} rows={narrow ? 4 : 5} />
      <Piles m={props.m} />
    </div>
  );
}
