// What the band plays (fights.md 2): the symbol that counts twice this turn, large, and the two it plays next. It hangs
// over the dance floor, clear of the widest case and of the floor judge's chip; on a phone at the left, under the case.

import type { CaseView } from "@yard/mechanics";
import type { Sym as CardSym } from "@yard/core";
import type { EncounterModel } from "./model.ts";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";

type TuneNow = { readonly tune: CardSym; readonly next: readonly CardSym[] };

export function Tune(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const l = props.m.layout;
  const now = (props.m.enc.mech?.["case"] as CaseView | undefined)?.now as Partial<TuneNow> | undefined;
  const tip = useTip({ title: "The band's tune", line: now?.tune === undefined ? "" : `A card that shows ${now.tune} shows it twice this turn. Next: ${now.next!.join(", then ")}.` }, { reduced: props.reduced });
  if (now?.tune === undefined) return null;
  const phone = l.phone === true;
  const big = (phone ? 26 : 50) * (phone ? 1 : l.u);
  return (
    <div data-region="tune" style={{ position: "absolute", left: l.backdrop.x + l.backdrop.w * (phone ? 0.2 : 0.6), transform: "translateX(-50%)", top: phone ? l.stage.y : l.runBar.y + l.runBar.h + 14 * l.u, pointerEvents: "none", zIndex: 1 }}>
      <span {...tip} key={props.m.enc.turn} role="note" className="enc-tune" style={{ pointerEvents: "auto", fontSize: big * 0.62 }} aria-label={`The band plays ${now.tune}, which counts twice this turn; next ${now.next!.join(", then ")}.`}>
        <svg width={big * 0.6} height={big * 0.6} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M8.6 3.6 L20.4 1.4 V16.6 A3.7 3 0 1 1 18 13.8 V6.8 L11 8.1 V19 A3.7 3 0 1 1 8.6 16.2 Z" />
        </svg>
        <Sym name={CARD_SYMBOL[now.tune]} size={big} />
        <b>×2</b>
        <span className="enc-tune-next">
          {now.next!.map((s, i) => (
            <span key={i} style={{ display: "contents" }}>
              <Sym name="chevron" size={big * 0.36} />
              <Sym name={CARD_SYMBOL[s]} size={big * 0.52} />
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}
