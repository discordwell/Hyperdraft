// A card raised at the forge between fights, seen (2026-12-23, as asked: "the ore goes from the count to the tile as pieces,
// the way it came in, the hammer falls, the tile takes its new tier at the blow, and only then the count stands at its new
// number"). The page waits for the blow, so till then its tiles, their prices and the count on the bar are what they were;
// the next press ends the wait. At a night's forge it is Wren herself who strikes (nightfall.tsx).

import { useLayoutEffect } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../packages/shell/src/game.ts";
import { COURSE } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { usePace } from "./lively.ts";
import type { DelveObs, Raised } from "./shape.tsx";
import { hammer } from "./skin/cards.ts";

/** Ms at Normal: each piece of ore leaves so much after the one before it and flies so long; the blow; and how long the tile and the hammer answer it. */
export const RAISE = { apart: 24, flies: 160, blow: 250, answers: 190 } as const;
/** The most pieces a price goes over in. */
const MOST = 4;

const raises = (o: DelveObs | null | undefined, uid: number): boolean => o?.legal.some((l) => l.key === `mech:${COURSE}:raise:${uid}`) === true;

/** The blow, and the page's wait for it where the forge on the page strikes it; a card raised any other way is heard at once. */
export function raiseBeats(e: Extract<GameEvent, { readonly e: "cardUpgraded" }>, before: DelveObs | null | undefined, level: MotionLevel): readonly Beat[] {
  const at = level !== "off" && raises(before, e.card as unknown as number) ? RAISE.blow : 0;
  return [...(at === 0 ? [] : [{ beat: "hold", ms: at, press: "ends" } as const]), { beat: "sound", sound: "forge.raise", after: at }];
}

/** The tile of the card just raised, as the page after the blow draws it: it is struck, and its new tier with it. */
export const STRUCK_CSS = `
@keyframes delve-struck { 0% { transform: translateY(4px) scale(1.05, 0.9); filter: brightness(1.7); } 45% { transform: translateY(-3px) scale(1.03); filter: none; } 100% { transform: none; } }
@keyframes delve-struck-tier { 0% { transform: scale(1.9); } 100% { transform: scale(1); } }
[data-region="forge"] [data-struck] { animation: delve-struck calc(var(--struck) * 1ms) ease-out; }
[data-region="forge"] [data-struck] [data-new-tier] { display: inline-block; animation: delve-struck-tier calc(var(--struck) * 1ms) cubic-bezier(.3, 0, .3, 1); }
`;

/** What has been seen, so that a page drawn again strikes nothing a second time. */
const struck = new WeakSet<Raised>();

type At = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The ore on its way to the tile and the hammer that falls on it, over the page. `tile`: the card's own in the forge's row. */
export function Raises(props: { readonly raised: Raised | null; readonly tile: () => Element | null | undefined }): null {
  const { raised } = props, pace = usePace();
  useLayoutEffect(() => {
    if (raised === null || pace === 0 || struck.has(raised)) return;
    struck.add(raised);
    const app = document.querySelector<HTMLElement>('[data-region="app"]'), tile = props.tile();
    if (app === null || tile == null || typeof app.animate !== "function") return;
    const b = app.getBoundingClientRect(), k = app.offsetWidth === 0 ? 1 : b.width / app.offsetWidth;
    const boxOf = (el: Element): At => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k };
    };
    const to = boxOf(tile), all: HTMLElement[] = [];
    const over = (at: At, inside: string, z: number): HTMLElement => {
      const el = document.createElement("span");
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("data-forges", "");
      Object.assign(el.style, { position: "absolute", left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px`, pointerEvents: "none", opacity: "0", zIndex: String(z) });
      el.innerHTML = inside;
      app.append(el);
      all.push(el);
      return el;
    };
    const run = (el: Element, frames: Keyframe[], delay: number, ms: number): Animation => el.animate(frames, { delay: delay * pace, duration: ms * pace, fill: "forwards" });

    const { paid } = raised, bar = paid === null ? null : (document.querySelector(`[data-ore="${paid.metal}"] [data-glyph]`) ?? document.querySelector("[data-ore-folded] [data-glyph]"));
    if (paid !== null && bar !== null) {
      const from = boxOf(bar), n = Math.min(MOST, paid.n), svg = bar.outerHTML;
      for (let i = 0; i < n; i++) {
        const el = over(from, svg, 9), out = (i - (n - 1) / 2) * 16;
        el.style.setProperty("--ore-fill", metalInk(paid.metal) ?? "");
        el.style.setProperty("--ore-vein", "var(--game-ink-paper)");
        const dx = to.x + to.w / 2 + out - from.x - from.w / 2, dy = to.y + to.h / 2 - from.y - from.h / 2;
        run(
          el,
          [
            { transform: "none", opacity: 1, easing: "cubic-bezier(.3, 0, .7, .6)" },
            { transform: `translate(${dx * 0.5 + out}px, ${dy * 0.36}px) scale(1.5)`, opacity: 1, offset: 0.5, easing: "cubic-bezier(.3, .3, .8, .7)" },
            { transform: `translate(${dx}px, ${dy}px) scale(1.15)`, opacity: 1, offset: 0.999 },
            { transform: `translate(${dx}px, ${dy}px) scale(1.15)`, opacity: 1 },
          ],
          i * RAISE.apart,
          RAISE.flies,
        );
        // It goes into the card at the blow.
        run(el, [{ transform: `translate(${dx}px, ${dy}px) scale(1.15)`, opacity: 1 }, { transform: `translate(${dx}px, ${dy + 6}px) scale(.2)`, opacity: 0 }], RAISE.blow, 60);
      }
    }
    // The hammer stands on its grip at the tile's right, its head over the card: drawn back, and down.
    const h = Math.max(44, Math.min(84, to.h * 1.15)), r = hammer(), w = (h * r.w) / r.h;
    const el = over({ x: to.x + to.w / 2 + h * 0.62, y: to.y + to.h / 2 - h * 0.86, w, h }, `<svg width="100%" height="100%" viewBox="0 0 ${r.w} ${r.h}" shape-rendering="crispEdges" style="display:block">${r.paths()}</svg>`, 10);
    el.style.transformOrigin = "60% 92%";
    run(
      el,
      [
        { transform: "rotate(0deg)", opacity: 0, easing: "ease-out" },
        { transform: "rotate(34deg)", opacity: 1, offset: 0.6, easing: "cubic-bezier(.7, 0, 1, .7)" },
        { transform: "rotate(-62deg)", opacity: 1 },
      ],
      0,
      RAISE.blow,
    );
    const last = run(el, [{ transform: "rotate(-62deg)", opacity: 1 }, { transform: "rotate(-40deg)", opacity: 1, offset: 0.5 }, { transform: "rotate(-34deg)", opacity: 0 }], RAISE.blow, RAISE.answers);
    const clear = (): void => all.forEach((x) => x.remove());
    last.onfinish = clear;
    return clear;
  }, [raised]);
  return null;
}
