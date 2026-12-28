// The trading boat on a phone (road/trader.tsx): the same painting, drawn so large that a card on her line is as large as
// one of the hand's, so the window sees a part of her at a time. A swipe goes from the line down into her hold, and along
// the line where a window is too narrow for five cards; the fire in her stern burns behind the cards one is chosen from.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { BOAT, CLOTHS, FIRE, HOLDS, PEGS } from "../road/lighter.ts";
import { Painted, pictureOf } from "../road/place.tsx";
import { ROAD, night, roadStyle } from "../road/skin/look.ts";
import type { Aboard as Hers, Goods } from "../road/trader.tsx";
import { Trader, lies } from "../road/trader.tsx";
import { berthOf } from "../berth.ts";
import { topOf } from "../table.tsx";
import { overWindow, windowIn } from "./edges.ts";
import { grows } from "../skin/grows.ts";

const { w: CLOTH, hem, card, foot } = CLOTHS.phone;
/** From the first cloth to the last, in her own px, with the lean of both. */
const ROW = { from: PEGS[0]!.x - CLOTH / 2 - 5, to: PEGS.at(-1)!.x + CLOTH / 2 + 5 };
/** A card is never drawn smaller than one of the hand's, 150 by 210. */
const LEAST = 150 / card.w, EDGE = 6;

/**
 * How large she is drawn, where her upper left corner lies, and how far she reaches, in px of the window; how far along she
 * is swiped (`along`) to have all of her hold in it; where the line is longer than the window, its first card begins clear of Pip's boat; whether the window is so `low` that the foot of a cloth is under
 * the page's buttons; and how far down she is swiped until the things in her hold stand `clear` of those buttons.
 */
export function aboard(box: DesignBox): { readonly scale: number; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly along: number; readonly low: boolean; readonly clear: number } {
  const all = windowIn(box), left = -all.x, scale = Math.min(0.8, Math.max(LEAST, (box.size.w - 2 * EDGE) / (ROW.to - ROW.from))), row = (ROW.to - ROW.from) * scale;
  const fits = row <= box.size.w + 1, from = fits ? left + (box.size.w - row) / 2 : left + berthOf(box, false).w + EDGE;
  const highest = Math.min(...PEGS.map((p) => p.y)) - 4 + hem, y = Math.min(0, -all.y + topOf(box) + Math.min(12, Math.max(4, (box.size.h - 340) / 4)) - highest * scale);
  const x = from - ROW.from * scale, lowest = y + (Math.max(...PEGS.map((p) => p.y)) - 4 + hem + card.h + foot) * scale, buttons = box.size.h - all.y - 48;
  return { scale, x, y, along: Math.max(0, x + (HOLDS.at(-1)!.x + 156) * scale - (all.w - (all.w - box.size.w - left))), low: lowest > buttons, clear: y + Math.max(...HOLDS.map((p) => p.y)) * scale - buttons, w: fits ? all.w : from + row + EDGE + (all.w - box.size.w - left), h: Math.max(all.h, BOAT.h * scale + y) };
}

/** The painting, or in its place the dark and her photograph; where the painting begins within the window, it comes up out of the dark there. */
const Sea = ({ act, scale, x, y, aboard: { covered, painted, goes } }: { readonly act: number; readonly scale: number; readonly x: number; readonly y: number; readonly aboard: Hers }) => covered && (
  <div aria-hidden="true" style={{ position: "absolute", left: x, top: y, width: BOAT.w, height: BOAT.h, transform: `scale(${scale})`, transformOrigin: "0 0", ...(x > 0 && painted ? { maskImage: `linear-gradient(90deg, transparent, #000 ${120 / scale}px)` } : {}) }}><Painted of={{ ...pictureOf("shop", act), share: 1.3 }} goes={goes} /></div>
);

/** Her line and her hold, one over the other: `seen` is told what scrolls; `past`: some of it is behind the strip, whose numbers are to be read. */
export function Aboard(props: { readonly box: DesignBox; readonly act: number; readonly stop: string; readonly aboard: Hers; readonly goods: Goods; readonly seen: (el: HTMLElement | null) => void; readonly past: boolean; readonly children: ReactNode }) {
  const at = aboard(props.box), { w, h } = windowIn(props.box), { box, aboard: { open }, seen } = props, scrolls = useRef<HTMLDivElement>(null), rolls = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { seen(scrolls.current); return () => seen(null); }, []);
  // Where she lies on the sea herself, what hangs on her stands still in what scrolls, and is moved in one drawing with her: scrolled by the browser it ran ahead of her.
  useLayoutEffect(() => {
    const el = scrolls.current, it = rolls.current;
    if (el === null || it === null) return;
    const says = (): void => {
      if (open) it.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
      lies(box, { scale: at.scale, x: at.x - el.scrollLeft, y: at.y - el.scrollTop });
      // Half behind the buttons they looked cut, and a press on the hidden half was the button's (2026-12-25).
      el.toggleAttribute("data-hold-under", el.scrollTop < at.clear);
    };
    says();
    el.addEventListener("scroll", says, { passive: true });
    return () => { el.removeEventListener("scroll", says); it.style.transform = ""; };
  }, [open, at.scale, at.x, at.y, at.clear, w, h]);
  return (
    <>
      <div ref={scrolls} className="ph-aboard" data-scrolls="" style={{ ...ROAD, ...overWindow(box) }}>
        <style>{grows(roadStyle)}</style>
        <div style={{ position: "relative", width: at.w, height: at.h }}>
          <div style={{ overflow: "hidden", ...(open ? { position: "sticky", left: 0, top: 0, width: w, height: h } : { position: "absolute", inset: 0 }) }}>
            <div ref={rolls} style={{ position: "absolute", left: 0, top: 0, width: at.w, height: at.h }}>
              <Sea act={props.act} aboard={props.aboard} {...at} />
              <Trader act={props.act} stop={props.stop} aboard={props.aboard} goods={props.goods} form="phone" {...at}>{props.children}</Trader>
            </div>
          </div>
        </div>
      </div>
      <i aria-hidden="true" className="ph-aboard-veils" data-past={props.past ? "" : undefined} />
    </>
  );
}

/** Her stern under the cards one is chosen from: the fire it is burned in, and whoever keeps her, by the page's buttons. */
export function Stern({ box, act, stop, aboard: hers, goods }: { readonly box: DesignBox; readonly act: number; readonly stop: string; readonly aboard: Hers; readonly goods: Goods }) {
  const { w, h } = windowIn(box), scale = Math.max(aboard(box).scale, (h - 8) / FIRE.y), at = { scale, x: w - BOAT.w * scale, y: h - 8 - FIRE.y * scale };
  useLayoutEffect(() => lies(box, at), [scale, w, h]);
  return (
    <div aria-hidden="true" style={{ ...ROAD, ...overWindow(box), overflow: "hidden" }}>
      <style>{grows(roadStyle)}</style>
      <Sea act={act} aboard={hers} {...at} />
      <Trader act={act} stop={stop} aboard={hers} goods={goods} form="phone" stern {...at}>{null}</Trader>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${at.x + (FIRE.x + 40) * scale}px ${h - 40}px, transparent 60px, ${night(0.72)} 210px)` }} />
    </div>
  );
}
