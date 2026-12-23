// The left column (SPEC §5.2; ui-v2 D19): the energy burst alone ("3/3", no
// word: owner 2026-12-03, "I like the more stylised End Turn banner and 3/3"),
// the window's eye and its cards when it holds any, and the piles as a glyph
// and a count at the foot. A play preview shows the energy the card would
// leave as a dashed "→ n" beside the burst; what energy rule 17 keeps (V34e)
// and the plays limit (rule 160) are a glyph and numbers. Every word each part
// used to print is its tooltip.

import type { CaseView } from "@yard/mechanics";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import type { ReactNode } from "react";
import { skin } from "../shared/theme/skin.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { EnergyBurst, energyFigures } from "./pulp.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Piles } from "./Piles.tsx";
import type { PlayAfter } from "./targeting.ts";
import { WindowList } from "./WindowList.tsx";

/** A small number beside the burst, with its words in a tooltip. */
function Aside(props: { readonly tip: TipWords; readonly u: number; readonly reduced: boolean; readonly dashed?: boolean; readonly attrs: Readonly<Record<`data-${string}`, string | number>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip, { reduced: props.reduced });
  const pad = useTapPad(true);
  const u = props.u;
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={{ display: "inline-flex", alignItems: "center", gap: 3 * u, padding: `${2 * u}px ${5 * u}px`, border: `1.5px ${props.dashed === true ? "dashed" : "solid"} var(--paper)`, borderRadius: 4, fontFamily: "var(--font-display)", fontSize: Math.max(12, 20 * u), lineHeight: 1, ...({ "--cut": "var(--panel)" } as object), ...pad.style }}>
      {props.children}
      {pad.node}
    </span>
  );
}

export function LeftColumn(props: { readonly m: EncounterModel; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const { enc, pv, layout } = props.m;
  const u = layout.u;
  // Compact where the column is narrow (1024) or short (1280 by 720's 194 px, as tall as 1024's).
  const narrow = layout.leftColumn.w < 130 || layout.leftColumn.h < 210;
  const disc = narrow ? 50 : 62;
  // The starburst's points reach past the disc's square, into the column's padding. It takes two thirds of the column;
  // what stands beside it (the energy a card would leave) has the rest.
  const burst = Math.round(layout.leftColumn.w * 0.66);
  const next = props.after !== null && props.after.energy !== pv.energy ? props.after.energy : null;
  // Rule 13's energy per turn, from the observation: "3/3" is the energy over it.
  const per = enc.energyPerTurn;
  const store = enc.oneStore === true;
  const gold = enc.paysGold === true;
  const have = gold ? `${pv.energy} gold` : store ? `Energy ${pv.energy}` : `Energy ${pv.energy} of ${per}`;
  const after = (n: number): string => (gold ? `${n} gold after this card` : `Energy ${n} after this card`);
  // Where no card costs any (Fingers Farrow) the energy is drawn only in a room where it buys symbols.
  const starless = enc.playsFree === true && (enc.mech?.["case"] as CaseView | undefined)?.sale?.pays !== "energy";
  const label = `${have}${next === null ? "" : `, ${next} after this card`}`;
  // Screen look 2, defect 11 (2026-12-04): the burst had no tooltip by hover, focus or long-press.
  const burstTip = useTip({ page: "t:energy", title: have, line: enc.playsFree === true ? "No card costs any. What you have is for the case." : gold ? "A card costs the gold on its corner. There is no energy, and what you don't spend is yours." : `A card costs the energy on its corner. ${store ? `This is all there is for the whole case${per === 0 ? "" : `, and ${per} more each turn`}.` : `Each turn starts with ${per}.`}` }, { reduced: props.reduced });
  const f = energyFigures(pv.energy, per, store);
  if (layout.phone === true)
    // The phone's column (encounter-phone.ts), under the left thumb: from its foot up, the energy, the piles, then what
    // stands beside the energy on the desk (the energy after this card, what carries, the plays) and the window.
    return (
      <div data-region="left-column" style={at(layout.leftColumn, { display: "flex", flexDirection: "column-reverse", alignItems: "stretch", gap: 4, zIndex: 2 })}>
        {!starless && (
          <span {...burstTip} data-energy={pv.energy} data-energy-per={per} data-energy-burst="true" role="img" aria-label={label} style={{ position: "relative", flex: "none", width: 56, height: 56, margin: "-4px 0 -4px -2px" }}>
            <EnergyBurst size={60} value={pv.energy} per={per} store={store} />
          </span>
        )}
        <Piles m={props.m} reduced={props.reduced} />
        {next !== null && (
          <Aside tip={{ page: "t:energy", title: after(next), line: "" }} u={u} reduced={props.reduced} dashed attrs={{ "data-preview": "true", "data-energy-after": next }}>
            → {next}
          </Aside>
        )}
        {enc.energyCarry !== null && !store && (
          <Aside tip={{ page: "t:energy", title: `Keeps ${enc.energyCarry}`, line: `End your turn now and ${enc.energyCarry} energy carries into the next one.` }} u={u} reduced={props.reduced} attrs={{ "data-energy-keeps": enc.energyCarry }}>
            <Sym name="next" size={14} />
            {enc.energyCarry}
          </Aside>
        )}
        {enc.plays !== null && (
          <Aside tip={{ page: "t:turn", title: `${enc.plays.played} of ${enc.plays.limit} plays`, line: enc.plays.text }} u={u} reduced={props.reduced} attrs={{ "data-plays": enc.plays.played }}>
            {enc.plays.played}/{enc.plays.limit}
          </Aside>
        )}
        <WindowList m={props.m} reduced={props.reduced} />
      </div>
    );
  return (
    <div data-region="left-column" className="enc-panel" style={at(layout.leftColumn, { display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 6 * u })}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 * u, flex: "none" }}>
        {starless ? null : skin.parts.energy === "burst" ? (
          <span {...burstTip} data-energy={pv.energy} data-energy-per={per} data-energy-burst="true" role="img" aria-label={label} style={{ position: "relative", flex: "none", width: burst + 6, height: burst + 6, margin: "-8px 0 -8px -8px" }}>
            <EnergyBurst size={burst} value={pv.energy} per={per} store={store} />
          </span>
        ) : (
          <span {...burstTip} data-energy={pv.energy} data-energy-per={per} role="img" aria-label={label} className="display" style={{ width: disc, height: disc, borderRadius: "50%", border: "var(--stroke) solid var(--paper)", lineHeight: 1, position: "relative", flex: "none" }}>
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
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 * u, minWidth: 0 }}>
          {next !== null && (
            <Aside tip={{ page: "t:energy", title: after(next), line: "" }} u={u} reduced={props.reduced} dashed attrs={{ "data-preview": "true", "data-energy-after": next }}>
              → {next}
            </Aside>
          )}
          {enc.energyCarry !== null && !store && (
            <Aside tip={{ page: "t:energy", title: `Keeps ${enc.energyCarry}`, line: `End your turn now and ${enc.energyCarry} energy carries into the next one.` }} u={u} reduced={props.reduced} attrs={{ "data-energy-keeps": enc.energyCarry }}>
              <Sym name="next" size={Math.max(12, 16 * u)} />
              {enc.energyCarry}
            </Aside>
          )}
          {enc.plays !== null && (
            <Aside tip={{ page: "t:turn", title: `${enc.plays.played} of ${enc.plays.limit} plays`, line: enc.plays.text }} u={u} reduced={props.reduced} attrs={{ "data-plays": enc.plays.played }}>
              {enc.plays.played}/{enc.plays.limit}
            </Aside>
          )}
        </div>
      </div>
      <WindowList m={props.m} reduced={props.reduced} />
      <Piles m={props.m} reduced={props.reduced} />
    </div>
  );
}
