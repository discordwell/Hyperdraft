// What the band plays (fights.md 2): the symbol that counts twice this turn, large, and the two it plays next. It hangs
// over the dance floor, clear of whatever stands over a head there; on a phone at the left, under the case.

import type { CaseView } from "@yard/mechanics";
import type { Sym as CardSym } from "@yard/core";
import type { Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";
import { chipBox } from "./LineBubble.tsx";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";

/** Half the sign's width and its height off a phone, in parts of the screen's u. */
export const TUNE_HALF = 160;
const TALL = 74;
type Where = Pick<EncounterModel["layout"], "backdrop" | "runBar" | "chips" | "u">;
const topOf = (l: Where): number => l.runBar.y + l.runBar.h + 14 * l.u;

/**
 * The middle of the sign off a phone: over the floor, or right of what a man there is about to do, by the bandstand; left
 * of it where the right is taken, by another man or by who comes in at the door (`DOOR`).
 * Regression (a player's first half hour, 2026-12-23): Major Farrell's 23 lay over the symbols the band plays next.
 */
export function tuneAt(l: Where): number {
  const half = (TUNE_HALF + 8) * l.u;
  const floor = l.backdrop.x + l.backdrop.w * 0.6;
  const moves = l.chips.map((c) => chipBox(c, l.u)).filter((c) => c.y < topOf(l) + TALL * l.u && c.y + c.h > topOf(l)).sort((a, b) => b.x - a.x);
  const clear = (x: number) => x + half <= l.backdrop.x + l.backdrop.w - DOOR * l.u && moves.every((c) => c.x >= x + half - 1 || c.x + c.w <= x - half + 1);
  return [floor, ...moves.map((c) => c.x + c.w + half).reverse(), ...moves.map((c) => c.x - half)].find(clear) ?? floor;
}
/** What the door at the right keeps for its own sign, in parts of the screen's u. */
const DOOR = 230;

/**
 * Where the sign hangs, for whatever finds a place of its own beside it (the rule's slip, Says.tsx); null where no band
 * plays, and on a phone, where there is no room for both: the slip lies over the sign's end until his first press.
 */
export function tuneBox(m: EncounterModel): Rect | null {
  const l = m.layout;
  if (l.phone === true || (m.enc.mech?.["case"] as CaseView | undefined)?.now?.["tune" as never] === undefined) return null;
  return { x: tuneAt(l) - TUNE_HALF * l.u, y: topOf(l), w: 2 * TUNE_HALF * l.u, h: TALL * l.u };
}

/** Where the sign's middle is on a phone, from the page's left edge, and half its width there. */
const PHONE = { at: 84, half: 82 } as const;

/** How far it hangs down there. */
export const TUNE_TALL = 38;

/** Where the sign ends on a phone: the rule's own sign hangs right of it. Regression (2026-12-24): it lay on what the band plays next. */
export const tuneEnd = (m: EncounterModel): number => (m.layout.phone === true && (m.enc.mech?.["case"] as CaseView | undefined)?.now?.["tune" as never] !== undefined ? m.layout.backdrop.x + PHONE.at + PHONE.half : 0);

type TuneNow = { readonly tune: CardSym; readonly next: readonly CardSym[] };

export function Tune(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const l = props.m.layout;
  const now = (props.m.enc.mech?.["case"] as CaseView | undefined)?.now as Partial<TuneNow> | undefined;
  const tip = useTip({ title: "The band's tune", line: now?.tune === undefined ? "" : `A card that shows ${now.tune} shows it twice this turn. Next: ${now.next!.join(", then ")}.` }, { reduced: props.reduced });
  if (now?.tune === undefined) return null;
  const phone = l.phone === true;
  const big = (phone ? 26 : 50) * (phone ? 1 : l.u);
  return (
    <div data-region="tune" style={{ position: "absolute", left: phone ? l.backdrop.x + PHONE.at : tuneAt(l), transform: "translateX(-50%)", top: phone ? l.stage.y : topOf(l), pointerEvents: "none", zIndex: 1 }}>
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
