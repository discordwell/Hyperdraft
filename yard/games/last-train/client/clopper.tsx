// The card her money is on, as she rides with it: the whole card, its balance on it where one is given (the shop's car,
// the station's reader, any board that takes it), and the same card small, as the sign before her money in every bar. The
// same small card is the sign of money everywhere else (glyphs.tsx `gold`).

import type { CSSProperties } from "react";
import { useId, useMemo } from "react";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { VALUE } from "./shape.tsx";
import type { Cut } from "./station-cuts.ts";
import { CLOPPER, CLOPPER_SIGN } from "./station-cuts.ts";
import { byHand } from "./by-hand.ts";

/** What each drawing is once its lines are bent: worked out the first time it is asked for. */
const BENT = new Map<Cut, string>();
function drawn(cut: Cut): string {
  if (cut.hand === undefined) return cut.of;
  const had = BENT.get(cut) ?? byHand(cut.of, cut.hand);
  BENT.set(cut, had);
  return had;
}

/** A drawing (station-cuts.ts) filling its box. */
export function Drawn(props: { readonly cut: Cut; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> }) {
  // What a drawing refers to by name (its light, the frame it is cut by) is its own: it may stand on a page twice.
  const id = useId().replace(/[^\w-]/g, "");
  const html = useMemo(() => ({ __html: drawn(props.cut).replace(/\bcut-(?=[a-z]+["')])/g, `cut${id}-`) }), [props.cut, id]);
  return <svg viewBox={props.cut.box} aria-hidden="true" {...props.attrs} strokeLinejoin="round" strokeLinecap="round" style={{ display: "block", width: "100%", height: "100%", overflow: "visible", ...props.style }} dangerouslySetInnerHTML={html} />;
}

/** Her card's width over its height. */
export const CARD_ASPECT = 428 / 270;

/** The whole card, `w` px wide, `balance` on it. */
export function Clopper(props: { readonly w: number; readonly balance?: number; readonly style?: CSSProperties }) {
  const { w, balance } = props;
  return (
    <span data-clopper="" style={{ position: "relative", display: "block", width: w, height: w / CARD_ASPECT, ...props.style }}>
      <Drawn cut={CLOPPER} />
      {balance !== undefined && (
        <span className="display" style={{ position: "absolute", right: "6.5%", top: "24%", lineHeight: 1, fontSize: w * (balance > 999 ? 0.2 : 0.25), color: "var(--game-ink-white)", WebkitTextStroke: `${w * 0.03}px var(--game-ink-plum-deep)`, paintOrder: "stroke fill" }}>
          {balance}
        </span>
      )}
    </span>
  );
}

/** The small card before her money in a bar: how wide it is, for a phone's bar reckons its room by it (phone/fight.tsx). */
export const PURSE_SIGN = { w: 32, h: 20 } as const;

/** What her money is for, on a page between fights. */
export const SPENT_LINE = "Spent at the shop.";

/** Her money in a bar, on a page between fights and in a fight: the number the engine's (`money`), or what of it is shown so far (`shows`). `over`: in a bar that stands over the page's own, which is the one read. */
export function Purse(props: { readonly money: number; readonly shows?: number; readonly line: string; readonly over?: boolean }) {
  const { money } = props;
  return (
    <BarItem
      glyph="gold"
      sign={
        <span style={{ position: "relative", display: "block", flex: "none", width: PURSE_SIGN.w, height: PURSE_SIGN.h }}>
          <Drawn cut={CLOPPER_SIGN} />
          {/* What goes to it and from it is money and no sign, a banknote (going.ts `token`). */}
          <span data-token="" style={{ position: "absolute", inset: 0, visibility: "hidden" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
              <path d="M3 7h18v10H3zM7 7v10" />
              <circle cx="14.5" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </span>
        </span>
      }
      n={props.shows ?? money}
      valueOf={props.over === true ? undefined : VALUE.gold}
      label={`Money ${money}`}
      tip={{ title: `Money: ${money}`, line: props.line }}
    />
  );
}
