// The left column (SPEC §5.2): the energy disc, KEEPS and the plays line, the
// window, and the piles.

import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Piles } from "./Piles.tsx";
import { WindowList } from "./WindowList.tsx";

export function LeftColumn(props: { readonly m: EncounterModel }) {
  const { enc, pv, layout } = props.m;
  return (
    <div data-region="left-column" style={at(layout.leftColumn, { display: "flex", flexDirection: "column", gap: 6, overflow: "hidden" })}>
      <div className="row display" style={{ alignItems: "center" }} data-energy={pv.energy}>
        <Glyph glyph={{ set: "ui", name: "energy" }} size={24} />
        ENERGY <span style={{ fontSize: "var(--fs-num)", lineHeight: 1 }}>{pv.energy}</span>
      </div>
      {enc.energyCarry !== null && <div className="small display">KEEPS {enc.energyCarry}</div>}
      {enc.plays !== null && (
        <div className="small" aria-label={`${enc.plays.played} of ${enc.plays.limit} plays`}>
          {enc.plays.text}
        </div>
      )}
      <WindowList m={props.m} />
      <Piles m={props.m} />
    </div>
  );
}
