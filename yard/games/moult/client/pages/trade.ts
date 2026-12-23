// An answer at an event is seen being paid before its leaf turns: what it takes leaves the bar for the plate she pressed, or
// falls; then what it gives goes from the plate to where it is kept. The run has it all already; the replay holds the page
// for `tradeMs` (beats.tsx), and the bar's numbers follow.

import type { RefObject } from "react";
import { useLayoutEffect, useState } from "react";
import type { CameAt, Told } from "../../mechanics/road.ts";
import type { Model, Tried } from "../engine.tsx";
import { cutsOut } from "./cut.ts";
import { BAR, lands, lift, usePace } from "./goes.tsx";
import { isCut, sideMs } from "./more.ts";
import { TRADES } from "./times.ts";

/** What her answer did, while the page she gave it on is still held. */
export const tradeOf = (m: Pick<Model, "obs" | "shown">): CameAt | null => (m.shown === null || m.shown === m.obs ? null : ((m.obs as Tried | null)?.came ?? null));

/** When what it gives sets out, and for how long the page is held. */
const given = (t: Pick<CameAt, "pays">): number => sideMs(t, "pays");
export const tradeMs = (t: Pick<CameAt, "pays" | "gets">): number => given(t) + sideMs(t, "gets") + TRADES.lands;
/** How long after her press the bar's number of this begins to move. */
export const tradedAt = (t: CameAt | null, glyph: "gold" | "health"): number => (t !== null && t.gets.some((x) => x.glyph === glyph) ? given(t) + TRADES.gets : 0);

/** The part of the bar a thing is kept in: hers, a card, a thing, or what waits for the fights ahead. */
const KEPT: Readonly<Partial<Record<Told["glyph"], string>>> = { gold: BAR.purse, health: BAR.health, most: BAR.health, card: BAR.deck, upgrade: BAR.deck, remove: BAR.deck, jar: BAR.jars };
type Way = "in" | "out" | "falls";
function wayOf(x: Told, paid: boolean): Way {
  if (x.glyph === "remove") return "falls";
  return paid && (x.glyph === "gold" || x.glyph === "health" || x.glyph === "most") ? "out" : "in";
}

const FLIES = "cubic-bezier(.45, 0, .7, .75)";
/** Plays it on the plate she pressed. True once all of it is where it goes. */
export function useTrade(page: RefObject<HTMLElement | null>, m: Model): boolean {
  const pace = usePace(), trade = tradeOf(m), key = trade === null ? "" : `${trade.id} ${trade.label}`, [there, setThere] = useState("");
  useLayoutEffect(() => {
    const on = page.current;
    if (on === null || trade === null || pace === 0) return;
    const undo: (() => void)[] = [];
    const goes = (side: "pays" | "gets"): void => trade[side].forEach((x, i) => {
      const term = on.querySelectorAll(`[data-picked] [data-side="${side}"] > .m-term`)[i], end = on.querySelector(KEPT[x.glyph] ?? BAR.strip), way = wayOf(x, side === "pays");
      const time = { duration: (side === "pays" ? TRADES.pays : TRADES.gets) * pace, delay: (side === "pays" ? 0 : given(trade)) * pace, fill: "both" } as const;
      if (term?.firstElementChild == null || end === null) return;
      const card = isCut(x, side === "pays") ? term.querySelector<HTMLElement>(".m-face") : null;
      if (card !== null) {
        const cuts = setTimeout(() => undo.push(cutsOut(on, card, pace, "nothing")), time.delay), landed = setTimeout(() => lands(end, TRADES.lands * pace), time.delay + sideMs(trade, side) * pace);
        undo.push(() => { clearTimeout(cuts); clearTimeout(landed); });
        return;
      }
      for (const pic of x.cards !== undefined && term.getAttribute("data-of") === "cards" ? term.firstElementChild.children : [term.firstElementChild]) {
        const { copy, by: [bx, by], small } = lift(on, pic, end), far = `translate(${bx}px, ${by}px) scale(${small})`;
        const moves = way === "falls" ? copy.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(46px) rotate(7deg)", opacity: 0 }], { ...time, easing: "cubic-bezier(.5, 0, .9, .6)" })
          : way === "out" ? copy.animate([{ transform: far, easing: FLIES }, { transform: "none" }], time)
          : copy.animate([{ transform: "none", easing: "ease-out" }, { transform: "translateY(-8px) scale(1.08)", offset: 0.25, easing: FLIES }, { transform: far }], time);
        (pic as HTMLElement).style.visibility = "hidden";
        moves.onfinish = () => {
          copy.remove();
          if (way === "out") (pic as HTMLElement).style.visibility = "";
          lands(way === "out" ? pic : end, TRADES.lands * pace);
        };
        undo.push(() => { moves.cancel(); copy.remove(); (pic as HTMLElement).style.visibility = ""; });
      }
    });
    goes("pays");
    goes("gets");
    const all = setTimeout(() => setThere(key), (tradeMs(trade) - TRADES.lands) * pace);
    return () => { clearTimeout(all); undo.forEach((f) => f()); };
  }, [key]);
  return key !== "" && there === key;
}
