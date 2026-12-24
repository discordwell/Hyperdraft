// The trading boat on a phone (road/trader.tsx): the same painting, drawn so large that a card on her line is as large as
// one of the hand's, so the window sees a part of her at a time. A swipe goes from the line down into her hold, and along
// the line where a window is too narrow for five cards; the fire in her stern burns behind the cards one is chosen from.

import type { ReactNode } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { BOAT, CLOTHS, FIRE, HOLDS, PEGS } from "../road/lighter.ts";
import { Painted, pictureOf } from "../road/place.tsx";
import { ROAD, night, roadStyle } from "../road/skin/look.ts";
import { Trader } from "../road/trader.tsx";
import { berthOf } from "../berth.ts";
import { topOf } from "../table.tsx";
import { overWindow, windowIn } from "./edges.ts";

const { w: CLOTH, hem, card, foot } = CLOTHS.phone;
/** From the first cloth to the last, in her own px, with the lean of both. */
const ROW = { from: PEGS[0]!.x - CLOTH / 2 - 5, to: PEGS.at(-1)!.x + CLOTH / 2 + 5 };
/** A card is never drawn smaller than one of the hand's, 150 by 210. */
const LEAST = 150 / card.w, EDGE = 6;

/**
 * How large she is drawn, where her upper left corner lies, and how far she reaches, in px of the window; how far along she
 * is swiped (`along`) to have all of her hold in it; where the line is longer than the window, its first card begins clear of Pip's boat; and whether the window is so `low` that the foot of a cloth is under
 * the page's buttons.
 */
export function aboard(box: DesignBox): { readonly scale: number; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly along: number; readonly low: boolean } {
  const all = windowIn(box), left = -all.x, scale = Math.min(0.8, Math.max(LEAST, (box.size.w - 2 * EDGE) / (ROW.to - ROW.from))), row = (ROW.to - ROW.from) * scale;
  const fits = row <= box.size.w + 1, from = fits ? left + (box.size.w - row) / 2 : left + berthOf(box, false).w + EDGE;
  const highest = Math.min(...PEGS.map((p) => p.y)) - 4 + hem, y = Math.min(0, -all.y + topOf(box) + Math.min(12, Math.max(4, (box.size.h - 340) / 4)) - highest * scale);
  const x = from - ROW.from * scale, lowest = y + (Math.max(...PEGS.map((p) => p.y)) - 4 + hem + card.h + foot) * scale;
  return { scale, x, y, along: Math.max(0, x + (HOLDS.at(-1)!.x + 156) * scale - (all.w - (all.w - box.size.w - left))), low: lowest > box.size.h - all.y - 48, w: fits ? all.w : from + row + EDGE + (all.w - box.size.w - left), h: Math.max(all.h, BOAT.h * scale + y) };
}

/** The painting; where it begins within the window, it comes up out of the dark there. */
const Sea = ({ act, scale, x, y }: { readonly act: number; readonly scale: number; readonly x: number; readonly y: number }) => (
  <div aria-hidden="true" style={{ position: "absolute", left: x, top: y, width: BOAT.w, height: BOAT.h, transform: `scale(${scale})`, transformOrigin: "0 0", ...(x > 0 ? { maskImage: `linear-gradient(90deg, transparent, #000 ${120 / scale}px)` } : {}) }}><Painted of={{ ...pictureOf("shop", act), share: 1.3 }} /></div>
);

/** Her line and her hold, one over the other: `seen` is told what scrolls; `past`: some of it is behind the strip, whose numbers are to be read. */
export function Aboard(props: { readonly box: DesignBox; readonly act: number; readonly stop: string; readonly lit: number; readonly seen: (el: HTMLElement | null) => void; readonly past: boolean; readonly children: ReactNode }) {
  const at = aboard(props.box);
  return (
    <>
      <div ref={props.seen} className="ph-aboard" data-scrolls="" style={{ ...ROAD, ...overWindow(props.box) }}>
        <style>{roadStyle}</style>
        <div style={{ position: "relative", overflow: "hidden", width: at.w, height: at.h }}>
          <Sea act={props.act} {...at} />
          <Trader act={props.act} stop={props.stop} lit={props.lit} {...at}>{props.children}</Trader>
        </div>
      </div>
      <i aria-hidden="true" className="ph-aboard-veils" data-past={props.past ? "" : undefined} />
    </>
  );
}

/** Her stern under the cards one is chosen from: the fire it is burned in, and whoever keeps her, by the page's buttons. */
export function Stern({ box, act, stop }: { readonly box: DesignBox; readonly act: number; readonly stop: string }) {
  const { w, h } = windowIn(box), scale = Math.max(aboard(box).scale, (h - 8) / FIRE.y), at = { scale, x: w - BOAT.w * scale, y: h - 8 - FIRE.y * scale };
  return (
    <div aria-hidden="true" style={{ ...ROAD, ...overWindow(box), overflow: "hidden" }}>
      <style>{roadStyle}</style>
      <Sea act={act} {...at} />
      <Trader act={act} stop={stop} lit={1} {...at}>{null}</Trader>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${at.x + (FIRE.x + 40) * scale}px ${h - 40}px, transparent 60px, ${night(0.72)} 210px)` }} />
    </div>
  );
}
