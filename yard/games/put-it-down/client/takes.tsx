// A thing that is taken up (pages.tsx `OfferPage`): the two come by with the piano, it lands on the lid, they feel it, and they go on up. It shrank into the bar like a sign before (a look at the
// first ten minutes as film, 12-24).

import { useLayoutEffect, useRef } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ENDS, START } from "../fight/beam.ts";
import { Grand, Mover } from "../fight/board.tsx";
import { type Lay, THICK, type Two, layIn, yOf } from "../fight/moves.ts";
import { grandAt, holdAt, holdsOf } from "./moving.ts";
import { INK } from "./skin.tsx";
import { TAKEN } from "./sound.ts";

const FRAME = 1000 / 60;
const part = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / (to - from)));
/** Down under it and up again, twice, less each time. */
const gives = (t: number): number => ((u) => (u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 3) * (1 - u) ** 2))((t - TAKEN.lands) / 480);

/** `at`: the thing's own place on the page, as a selector. `floor`: how far down the page the landing is seen, `bar`: and from where. */
export function TakenUp(props: { readonly id: string; readonly at: string; readonly lid: readonly string[]; readonly size: Size; readonly bar: number; readonly floor: number; readonly pace: number }) {
  const { id, size: { w }, bar, floor, pace } = props, root = useRef<HTMLDivElement>(null);
  const k = Math.min(1, (floor - bar) / 430), wide = w / k, deep = (floor - bar) / k, large = Math.min(165, deep * 0.32);
  const l: Lay = { ...layIn({ x: 16, y: 0, w: wide - 32, h: deep + 70 }), u: 12 }, long = l.x[1] - l.x[0];
  useLayoutEffect(() => {
    const el = root.current, page = el?.parentElement, src = page?.querySelector<HTMLElement>(props.at);
    if (el == null || page == null || src == null) return;
    const on = page.getBoundingClientRect(), by = on.width / page.offsetWidth || 1, r = src.getBoundingClientRect();
    const from = { x: (r.x + r.width / 2 - on.x) / by / k, foot: ((r.bottom - on.y) / by - bar) / k, size: r.height / by / k / large };
    // Where on the lid it lands: over where it stood, as near as the lid is to it.
    const along = Math.max(0.27, Math.min(0.73, (from.x - l.x[0]) / long)), stops = from.x - l.x[0] - along * long, starts = -(l.x[1] + 70), ends = wide - l.x[0] + 130;
    const goes = (t: number): number => (t < TAKEN.goes ? stops + (starts - stops) * (1 - part(t, 0, TAKEN.comes)) ** 1.8 : stops + (ends - stops) * part(t, TAKEN.goes, TAKEN.gone) ** 1.7);
    const strides = (t: number, e: 0 | 1): number => (t > TAKEN.comes && t < TAKEN.goes ? 0 : Math.sin(goes(t) / 17 + 2 * e));
    const h = (t: number): Two => [0, 1].map((e) => START - 2.6 * (e === 0 ? 1 - along : along) * 1.4 * gives(t) + 0.35 * strides(t, e as 0 | 1)) as unknown as Two;
    const under: Animation[] = [], film = (it: Element | null, at: (t: number) => Keyframe): void => {
      if (it !== null) under.push(it.animate(Array.from({ length: Math.ceil(TAKEN.gone / FRAME) + 1 }, (_, n) => at(n * FRAME)), { duration: TAKEN.gone * pace, fill: "both" }));
    };
    film(el.querySelector("[data-goes]"), (t) => ({ transform: `translateX(${goes(t)}px)` }));
    film(el.querySelector("[data-grand]"), (t) => ({ transform: grandAt(l, h(t)) }));
    for (const e of ENDS) holdsOf(e).forEach((_, i) => film(el.querySelector(`[data-hold="${e}-${i}"]`), (t) => ((at) => ({ transform: at.box[i]!, opacity: at.way === i ? 1 : 0, easing: "step-end" }))(holdAt(l, e, h(t)[e], Math.max(0, gives(t)) + 0.3 * Math.abs(strides(t, e)), (e === 0 ? -8 : 8) * (t < TAKEN.comes || t > TAKEN.goes ? 1 : 0)))));
    film(el.querySelector("[data-taken]"), (t) => {
      // It draws itself together, goes up in one heave, and comes down with all it weighs.
      const u = part(t, TAKEN.hops, TAKEN.lands), [a, b] = h(t), top = yOf(l, a + (b - a) * along) - THICK - 2, flat = 0.1 * Math.sin(part(t, TAKEN.hops - 130, TAKEN.hops) * Math.PI) + 0.34 * Math.max(0, 1 - Math.abs(t - TAKEN.lands - 40) / 90) * (t >= TAKEN.lands ? 1 : 0);
      const x = u < 1 ? from.x : from.x + goes(t) - stops, y = u < 1 ? from.foot + (top - from.foot) * (1 - (1 - u) ** 2) - 150 * u * (1 - u) : top, s = from.size + (1 - from.size) * u;
      return { transform: `translate(${x - large / 2}px, ${y - large}px) rotate(${6 * Math.sin(u * Math.PI)}deg) scale(${s * (1 + 0.6 * flat)}, ${s * (1 - flat)})` };
    });
    // It is gone from where it stood, and with it every paper: they pass in front of what stays.
    under.push(src.animate([{ visibility: "hidden" }, { visibility: "hidden" }], { duration: TAKEN.gone * pace, fill: "both" }));
    for (const paper of [src.closest("[data-at]"), ...page.querySelectorAll("[data-paper]")]) if (paper !== null) under.push(paper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 * pace, fill: "both" }));
    return () => under.forEach((a) => a.cancel());
  }, [props.id]);
  return (
    <div ref={root} aria-hidden="true" data-taken-up={id} style={{ position: "absolute", left: 0, top: bar, width: w, height: floor - bar, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: wide, height: deep, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <div data-goes="" style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: l.x[0] - 90, top: l.floor - 14, width: long + 180, height: 22, borderRadius: "50%", background: INK.shade, opacity: 0.5, filter: "blur(5px)", mixBlendMode: "multiply" }} />
          {ENDS.map((e) => <Mover key={e} l={l} e={e} h={START} glide="0ms" />)}
          <Grand l={l} h={[START, START]} glide="0ms" lid={props.lid} />
        </div>
        <div data-taken="" style={{ position: "absolute", left: 0, top: 0, width: large, height: large, transformOrigin: "50% 100%" }}><Art artKey={`relic/${id}`} w={large} h={large} fit="contain" style={{ objectPosition: "50% 100%" }} /></div>
      </div>
    </div>
  );
}
