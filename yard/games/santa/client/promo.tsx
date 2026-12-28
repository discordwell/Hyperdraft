// The offer (content/after.ts), wherever a page between the fights has it: on the board he wears on the title, on a paper strip in the run's bar and
// over the first page. The time that is left is the real one, to 3 January, 4 pm in California. In a fight there is none: nothing there runs by the clock on the wall.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { ENDS, NO_OFFER, PROMOTION, RAN_OUT, leftOf } from "../content/after.ts";

/** How long the offer still runs, in ms, and 0 once it is over. Null as the page is made: a page that the build has drawn knows no time. */
export function useOffer(): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const look = (): void => setLeft(Math.max(0, ENDS - Date.now()));
    look();
    const t = setInterval(look, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

/** Torn at its ends. The words stand in one line, in two where the bar has less room, and where it has none for them the time alone, which says them when it is pointed at. */
const CSS = `
.promo { display: inline-flex; align-items: center; gap: 12px; padding: 2px 20px 3px; background: var(--paper); color: var(--ink); font-family: var(--font-body); font-size: 15px; line-height: 1.1; letter-spacing: 0; text-transform: none; text-align: left; white-space: nowrap;
  clip-path: polygon(0 0, 100% 0, calc(100% - 7px) 18%, 100% 36%, calc(100% - 6px) 55%, 100% 74%, calc(100% - 7px) 100%, 0 100%, 7px 82%, 0 64%, 6px 45%, 0 26%); }
.promo-left { color: var(--game-red); font-variant-numeric: tabular-nums; }
.promo-room { flex: 1000 1 0; min-width: 0; display: flex; justify-content: center; container-type: inline-size; }
/* Each as wide as it is at the most, and a little: one line 580 px, two lines 320, the time alone 112. Regression (a player, 2026-12-27): one line stood in 480, on his health and on the cookies. */
@container (max-width: 604px) { .promo-room .promo { gap: 9px; padding: 3px 14px 4px; font-size: 12.5px; } .promo-room .promo-words > * { display: block; } }
@container (max-width: 344px) { .promo-room .promo-words { display: none; } }
@container (max-width: 124px) { .promo-room .promo { display: none; } }
`;

/** The strip: paper, his words and the time that is left. */
export function Strip(props: { readonly style?: CSSProperties }) {
  const left = useOffer(), over = left === 0, says = over ? RAN_OUT : left === null ? "" : `${leftOf(left, false)} left`;
  const tip = useTip({ title: PROMOTION.join(" "), line: over ? RAN_OUT : "Santa Claude works until then. Your run goes on after it." });
  return (
    <span {...tip} className="promo" data-region="promotion" role="img" aria-label={`${PROMOTION.join(" ")}. ${says}`} style={props.style}>
      <style>{CSS}</style>
      <span className="promo-words"><b>{PROMOTION[0]}</b> <span>{PROMOTION[1]}</span></span>
      <b className="promo-left">{over ? "over" : says}</b>
    </span>
  );
}
/** The strip in the run's bar, as wide as what stands there leaves it. */
export const BarStrip = () => <span className="promo-room"><Strip /></span>;

/** The board he wears on the title's picture (painted `cover`, 1586 by 992), in its pixels: what is free of it under the straps and his beard. */
export const BOARD = { x: 966, y: 424, w: 304, h: 370 } as const;
const px = (n: number): string => `calc(var(--k) * ${n.toFixed(1)})`;

/** What stands on that board. `--k` is as large as one of the picture's pixels is on the page; `h`: as much of the board as the page shows, in them. */
export function Board({ x = BOARD.x, y = BOARD.y, h = BOARD.h }: { readonly x?: number; readonly y?: number; readonly h?: number }) {
  const left = useOffer(), over = left === 0, high = Math.min(h, BOARD.h), f = Math.min(1.16, high / 286);
  return (
    <div data-region="promotion" style={{ position: "absolute", left: px(x), top: px(y), width: px(BOARD.w), height: px(high), boxSizing: "border-box", padding: `0 ${px(8)}`, background: "#fffefe", display: "flex", flexDirection: "column", justifyContent: "space-evenly", color: "var(--ink)", textAlign: "center", fontFamily: "var(--font-body)", lineHeight: 1.12 }}>
      <p style={{ margin: 0, textWrap: "balance" }}>
        <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: px(52 * f), lineHeight: 0.92 }}>{PROMOTION[0]}</span>{" "}
        <span style={{ display: "block", fontSize: px(27 * f), fontWeight: 700, marginTop: px(7 * f), textWrap: "balance" }}>{PROMOTION[1]}</span>
      </p>
      <p style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 800, fontSize: px((over ? 27 : 44) * f), lineHeight: 1, color: "var(--game-red)", fontVariantNumeric: "tabular-nums", whiteSpace: over ? "normal" : "nowrap", minHeight: "1em" }}>{over ? RAN_OUT : left === null ? "" : leftOf(left, true)}</p>
      <p style={{ margin: 0, fontSize: px(21 * f), textWrap: "balance" }}>{NO_OFFER}</p>
    </div>
  );
}
