// What stands close by on the pages laid out by near.ts: the flatcar along the page's foot, the Cash Cow behind it, and
// how both come and go. The land and her own train are the stage's (scene.tsx `nearScene`).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useLayoutEffect } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PAN_X, PAN_Y } from "../../../packages/shell/src/theme/touch.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { GOES, paceOf } from "./going.ts";
import type { Model } from "./shape.tsx";
import { ART, cameBy, pageObs } from "./shape.tsx";
import { Filled } from "./staged.tsx";

/** A part of the page in its place. */
export const placed = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/** The flatcar, `r` its picture's place. */
export const NearCar = (props: { readonly r: Rect }) => (
  <span aria-hidden="true" data-near-car="" style={{ ...placed(props.r), pointerEvents: "none" }}>
    <Art artKey={`char/${ART.empty}/idle`} w={Math.round(props.r.w)} h={Math.round(props.r.h)} fit="fill" alt="" />
  </span>
);

/** The Cash Cow with her handcar, facing the goods. She breathes while the player lets things move. */
export const Trader = (props: { readonly r: Rect; readonly model: Model }) => (
  <span aria-hidden="true" data-region="shop-trader" style={{ ...placed(props.r), transform: "scaleX(-1)", pointerEvents: "none" }}>
    <span {...breathes(props.model)} style={{ position: "absolute", inset: 0 }}>
      <Filled art="trader" />
    </span>
  </span>
);

/** Whoever stands on a page breathes, his feet still, unless the player's settings keep everything still. `after`: seconds behind the others. */
export const breathes = (m: Model, after = 0): { readonly "data-breathes"?: string; readonly style?: CSSProperties } => (levelOf(m.shell.settings.motion) === "off" ? {} : { "data-breathes": String(after) });

/** A thing on the car that is taken by pressing it: nothing of the button's own is drawn. */
export const WARE: CSSProperties = { position: "absolute", display: "block", padding: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none", textAlign: "left", overflow: "visible" };

/**
 * How far an offered thing comes forward under the mouse, px. Less than half the height of a word on it, so a mouse that
 * goes to the middle of a word or a sign is still on it once it has risen, and what opens is that word's sentence.
 */
export const RISES = { desk: 6, phone: 4 } as const;

/**
 * All the room a thing on the car takes, at rest and come forward (`rises` px higher): what its tooltip stands by.
 * Regression (the look at the stops, 2026-12-23): placed by the card as it began to rise, in the shed and by the keys in
 * the shop, the tooltip lay over the card's name.
 */
export const Reach = (props: { readonly by: RefObject<HTMLSpanElement | null>; readonly h: number; readonly rises: number }) => (
  <span ref={props.by} aria-hidden="true" data-reach="" style={{ position: "absolute", left: 0, right: 0, top: -props.rises, height: props.h + props.rises, pointerEvents: "none" }} />
);

/** Whether this page was come to by a step of the run just now, and is not one drawn again or opened from the save. */
export const comeTo = (m: Model): boolean => cameBy(m) !== undefined && m.before !== pageObs(m);

const ROLLS = "cubic-bezier(.12, .8, .3, 1)";

/**
 * The page comes: what is marked `data-rolls` under `page` runs in on its rails, from the right (`left`: backs in from
 * the left), and what is marked `data-from-deck` comes down out of the deck in the bar, one close behind another. The
 * whole of it is over in `GOES.comes` ms; a thing is pressed where it stands, and only once it is there to be seen.
 * `key`: another laying out on the same page comes in as well.
 */
export function useArrives(page: RefObject<HTMLElement | null>, m: Model, key: string, came: boolean): void {
  useLayoutEffect(() => {
    const el = page.current;
    const pace = paceOf(m.shell);
    if (el === null || pace === 0 || !came) return;
    const ms = GOES.comes * pace;
    for (const x of el.querySelectorAll<HTMLElement>("[data-rolls]")) x.animate([{ translate: "104vw 0" }, { translate: "0 0" }], { duration: ms * 1.15, easing: ROLLS, fill: "backwards" });
    const cards = [...el.querySelectorAll<HTMLElement>("[data-from-deck]")];
    if (cards.length === 0) return;
    const deck = document.querySelector('[data-value-of="deck"]')?.getBoundingClientRect();
    const app = document.querySelector<HTMLElement>('[data-region="app"]');
    const k = app === null || app.offsetWidth === 0 ? 1 : app.getBoundingClientRect().width / app.offsetWidth;
    const apart = Math.min(28, 190 / cards.length) * pace;
    cards.forEach((x, i) => {
      const r = x.getBoundingClientRect();
      const [dx, dy] = deck === undefined ? [0, -r.bottom / k] : [(deck.x + deck.width / 2 - r.x - r.width / 2) / k, (deck.y + deck.height / 2 - r.y - r.height / 2) / k];
      x.animate([{ translate: `${dx}px ${dy}px`, scale: 0.12, opacity: 0 }, { opacity: 1, offset: 0.25 }, { translate: "0 0", scale: 1, opacity: 1 }], { duration: ms * 0.8, delay: ms * 0.2 + (cards.length - 1 - i) * apart, easing: ROLLS, fill: "backwards" });
    });
  }, [key]);
}

/** Cards that roll go under the head and over BACK by degrees, and not along a cut. */
const EDGES = "linear-gradient(to bottom, transparent, black 6px, black calc(100% - 12px), transparent)";

/** Rows of what is laid out that need more room than the page has: rolled by wheel, by finger, by dragging and by the keys (a control in focus is brought in sight by the browser). */
export function Rolls(props: { readonly r: Rect; readonly along: boolean; readonly length: number; readonly zone: string; readonly children: ReactNode; readonly list: RefObject<HTMLDivElement | null> }) {
  const { along } = props;
  return (
    <div ref={props.list} data-lies="" data-rolls-in={along ? "along" : "down"} style={{ ...placed(props.r), overflowX: along ? "auto" : "hidden", overflowY: along ? "hidden" : "auto", overscrollBehavior: "contain", scrollbarWidth: "none", touchAction: along ? PAN_X : PAN_Y, ...(along ? {} : { maskImage: EDGES }) }}>
      <div data-zone={props.zone} style={{ position: "relative", ...(along ? { width: props.length, height: "100%" } : { height: props.length }) }}>
        {props.children}
      </div>
    </div>
  );
}
