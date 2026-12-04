// The left column (SPEC §5.2): the energy disc with KEEPS and the plays line,
// the window (always shown, rule 85), and the piles at the foot. A play
// preview shows the energy the card would leave as a dotted second number.

import { skin } from "../shared/theme/skin.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { EnergyBurst, energyFigures } from "./pulp.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Piles } from "./Piles.tsx";
import type { PlayAfter } from "./targeting.ts";
import { WindowList } from "./WindowList.tsx";

export function LeftColumn(props: { readonly m: EncounterModel; readonly after: PlayAfter | null }) {
  const { enc, pv, layout } = props.m;
  // Compact where the column is narrow (1024) or short (1280 by 720's 194 px, as tall as 1024's).
  const narrow = layout.leftColumn.w < 190 || layout.leftColumn.h < 210;
  const disc = narrow ? 50 : 62;
  // The starburst's points reach past the disc's square, into the column's padding. B's mock draws it about 112 px
  // across at 1440; the column holds the window and three piles under it, which leaves room for 92 there and 66 at
  // 1024 and 1280 (VERIFY-client-b: 82 read small beside B's).
  const burst = layout.leftColumn.w < 190 ? 66 : narrow ? 74 : 92;
  const next = props.after !== null && props.after.energy !== pv.energy ? props.after.energy : null;
  // Rule 13's energy per turn, from the observation: "3/3" is the energy over it.
  const per = enc.energyPerTurn;
  const label = `Energy ${pv.energy} of ${per}${next === null ? "" : `, ${next} after this card`}`;
  // owner 2026-12-03: "I like the more stylised End Turn banner and 3/3": the energy large, "/3" small at its foot, in
  // B's starburst (encounter/pulp.tsx) and in A's ringed disc.
  const f = energyFigures(pv.energy, per);
  return (
    <div data-region="left-column" className="enc-panel" style={at(layout.leftColumn, { display: "flex", flexDirection: "column", gap: narrow ? 4 : 6 })}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "none" }}>
        {skin.parts.energy === "burst" ? (
          <span data-energy={pv.energy} data-energy-per={per} data-energy-burst="true" role="img" aria-label={label} style={{ position: "relative", flex: "none", width: burst + 6, height: burst + 6, margin: narrow ? "-6px 0 -6px -6px" : "-8px 0 -8px -8px" }}>
            <EnergyBurst size={burst} value={pv.energy} per={per} />
          </span>
        ) : (
          <span data-energy={pv.energy} data-energy-per={per} role="img" aria-label={label} className="display" style={{ width: disc, height: disc, borderRadius: "50%", border: "var(--stroke) solid var(--paper)", lineHeight: 1, position: "relative", flex: "none" }}>
            {[f.now, f.per].map((p, i) => (
              <span key={i} data-burst-part={i === 0 ? "now" : "per"} style={{ position: "absolute", left: `${50 + p.dx * 100}%`, top: `${50 + p.dy * 100}%`, transform: "translate(-50%, -50%)", fontSize: p.fs * disc * 1.05, whiteSpace: "nowrap" }}>
                {p.text}
              </span>
            ))}
            <span style={{ position: "absolute", left: -4, top: -6 }} aria-hidden="true">
              <Glyph glyph={{ set: "ui", name: "energy" }} size={narrow ? 18 : 22} />
            </span>
          </span>
        )}
        <div className="col" style={{ gap: 2, minWidth: 0 }}>
          <span className="enc-line">ENERGY</span>
          {next !== null && (
            <span className="enc-line" data-preview="true" data-energy-after={next} style={{ outline: "none" }}>
              → {next} AFTER
            </span>
          )}
          {enc.energyCarry !== null && <span className="enc-line">KEEPS {enc.energyCarry}</span>}
          {/* The plays line stands beside the energy, in the burst's height, so the window and the piles keep theirs. */}
          {enc.plays !== null && (
            <span className="small" data-plays={enc.plays.played} aria-label={`${enc.plays.played} of ${enc.plays.limit} plays this turn`} style={{ lineHeight: 1.15 }}>
              {enc.plays.text}
            </span>
          )}
        </div>
      </div>
      <WindowList m={props.m} rows={narrow ? 4 : 5} />
      <Piles m={props.m} narrow={narrow} />
    </div>
  );
}
