// Left of the hand: the energy burst alone ("3/3", no word: owner 2026-12-03, "I like the more stylised End Turn banner and
// 3/3") over the block of cards he draws from (Piles.tsx), and beside it the window's eye and its cards when it holds any. A
// play preview shows the energy the card would leave as a dashed "→ n" beside the burst; what energy rule 17 keeps (V34e)
// and the plays limit (rule 160) are a glyph and numbers. Every word each part used to print is its tooltip.

import type { CaseView } from "@yard/mechanics";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import type { ReactNode } from "react";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { airOf } from "../stage/scene.ts";
import { EnergyBurst } from "./pulp.tsx";
import type { EncounterModel } from "./model.ts";
import { bottom, right } from "../shared/layout/screens.ts";
import { at } from "./place.ts";
import { Piles, pilePlaces, useRises } from "./Piles.tsx";
import type { PlayAfter } from "./targeting.ts";
import { WindowList } from "./WindowList.tsx";

/**
 * A small number beside the burst, with its words in a tooltip. The column lets a press through between its things, so each
 * thing in it takes the pointer for itself, or its words are never read (a reader of every sign, 2026-12-24: the energy that
 * carries over, and the draw pile).
 */
function Aside(props: { readonly tip: TipWords; readonly u: number; readonly reduced: boolean; readonly dashed?: boolean; readonly attrs: Readonly<Record<`data-${string}`, string | number>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip, { reduced: props.reduced });
  const pad = useTapPad(true);
  const u = props.u;
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={{ pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 3 * u, padding: `${2 * u}px ${5 * u}px`, border: `1.5px ${props.dashed === true ? "dashed" : "solid"} var(--paper)`, borderRadius: 4, fontFamily: "var(--font-display)", fontSize: Math.max(12, 20 * u), lineHeight: 1, ...({ "--cut": "var(--panel)" } as object), ...pad.style }}>
      {props.children}
      {pad.node}
    </span>
  );
}

/** What one of those takes of a phone's column, with the gap over it. */
const ASIDE_PHONE = 24;

export function LeftColumn(props: { readonly m: EncounterModel; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const { enc, pv, layout } = props.m;
  const u = layout.u;
  const fills = useRises(pv.energy);
  const next = props.after !== null && props.after.energy !== pv.energy ? props.after.energy : null;
  // Rule 13's energy per turn, from the observation: "3/3" is the energy over it.
  const takes = airOf(enc).air?.takes ?? 0;
  const per = enc.energyPerTurn - takes;
  const store = enc.oneStore === true;
  const gold = enc.paysGold === true;
  const have = gold ? `$${pv.energy}` : store ? `Energy ${pv.energy}` : `Energy ${pv.energy} of ${per}`;
  const after = (n: number): string => (gold ? `$${n} after this card` : `Energy ${n} after this card`);
  // Where no card costs any (Fingers Farrow) the energy is drawn only in a room where it buys symbols.
  const starless = enc.playsFree === true && (enc.mech?.["case"] as CaseView | undefined)?.sale?.pays !== "energy";
  const label = `${have}${next === null ? "" : `, ${next} after this card`}`;
  // Screen look 2, defect 11 (2026-12-04): the burst had no tooltip by hover, focus or long-press.
  const burstTip = useTip({ page: "t:energy", title: have, line: enc.playsFree === true ? "No card costs any. What you have is for the case." : gold ? "A card costs the money on its corner. There is no energy, and what you have left is yours." : `A card costs the energy on its corner. ${store ? `This is all there is for the whole case${enc.energyPerTurn === 0 ? "" : `, and ${enc.energyPerTurn} more each turn`}.${takes === 0 ? "" : ` The next turn takes ${takes}.`}` : `Each turn starts with ${per}.`}` }, { reduced: props.reduced });
  const beside = (
    <>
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
    </>
  );
  if (layout.phone === true) {
    // The phone's column (encounter-phone.ts), under the left thumb: from its foot up the block, the energy, the cards done
    // with, then what stands beside the energy on the desk (the energy after this card, what carries, the plays) and the window,
    // which has what is left under the slip with his health, or under the cards in play where those stand in the column too.
    // Regression (2026-12-28, a new player): their count lay over the first card of the window.
    const piles = pv.exhausted.length > 0 ? 200 : pv.discard.length > 0 ? 152 : 104;
    const asides = [next !== null, enc.energyCarry !== null && !store, enc.plays !== null].filter(Boolean).length;
    const over = pv.habits.length > 0 && layout.inPlay.x < right(layout.leftColumn) ? layout.inPlay : layout.health;
    const room = bottom(layout.leftColumn) - piles - asides * ASIDE_PHONE - (over === undefined ? 0 : bottom(over)) - 8;
    return (
      <div data-region="left-column" style={at(layout.leftColumn, { zIndex: 2, pointerEvents: "none" })}>
        <Piles m={props.m} reduced={props.reduced} />
        {!starless && (
          <span {...burstTip} data-energy={pv.energy} data-energy-per={per} data-energy-burst="true" data-ticks={fills} role="img" aria-label={label} style={{ position: "absolute", left: 0, bottom: 45, width: 56, height: 56, pointerEvents: "auto" }}>
            <EnergyBurst size={58} value={pv.energy} per={per} store={store} money={gold} />
          </span>
        )}
        <div className="enc-beside" style={{ position: "absolute", left: 0, right: 0, bottom: piles, display: "flex", flexDirection: "column-reverse", alignItems: "stretch", gap: 4 }}>
          {beside}
          <WindowList m={props.m} reduced={props.reduced} room={room} />
        </div>
      </div>
    );
  }
  // The energy lies over the block; what stands beside it on the desk, the window's cards under that, right of it.
  const { draw: block, exhausted } = pilePlaces(layout.leftColumn.w, false);
  const room = layout.leftColumn.h - block.bottom - block.h;
  const size = Math.min(100, 0.5 * layout.leftColumn.w, room - 4);
  const top = Math.max(0, room - size - 14 * u);
  return (
    <div data-region="left-column" style={at(layout.leftColumn, { pointerEvents: "none" })}>
      {starless ? null : (
        <span {...burstTip} data-energy={pv.energy} data-energy-per={per} data-energy-burst="true" data-ticks={fills} role="img" aria-label={label} style={{ position: "absolute", left: 6 * u, top, width: size, height: size, pointerEvents: "auto" }}>
          <EnergyBurst size={size} value={pv.energy} per={per} store={store} money={gold} />
        </span>
      )}
      <Piles m={props.m} reduced={props.reduced} />
      {/* Regression (a newcomer, 2026-12-28): a card put on top of the pile lay over the exhausted ones. */}
      <div className="enc-beside" style={{ position: "absolute", left: starless ? 6 * u : size + 12 * u, right: pv.exhausted.length > 0 ? exhausted.w + 6 : 0, top, height: Math.max(0, room - top - 6), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 * u }}>
        {beside}
        <WindowList m={props.m} reduced={props.reduced} />
      </div>
    </div>
  );
}
