// The Grey Man's field takes a card (2026-12-23, asked for so: "he lifts his hand, the card goes grey, crosses to his palm and
// is wiped out there, and the hum drops out"). The shell's own copy of a card that leaves the hand flies off at once, so
// that copy is hidden and one of ours goes on from it: grey where it lay, over to his palm, then dragged out sideways as
// his face is, till nothing of it is left. His hand is his own move (skin/room-acts.ts `palms`), the hum audio.ts's.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { GREY_MAN } from "./all-along.ts";
import { run, useMoves } from "./door.tsx";
import { type Model, ZONE, thingFigure } from "./shape.tsx";
import { ease } from "./skin/foe-pose.ts";
import { PALM } from "./skin/room-acts.ts";
import { type FightLayout, hisStep, stood } from "./table.tsx";

/** His open palm with the hand half out, from his feet, and the longer side of a card that stands on it, in his heights. */
const HELD = { across: -0.52, up: 0.645, long: 0.26 } as const;

/** Where the card is `ms` in: `goes` from the hand to his palm, `grey`, and how far it is `wiped` out, each 0 to 1. Pure. */
export const takenAt = (ms: number) => ({ grey: ease(ms, 0, PALM.grey), goes: ease(ms, PALM.grey, PALM.there), wiped: ease(ms, PALM.wipes, PALM.gone) });

/** The shell's copy of a card on its way, or null before it is there. */
const flying = (card: number): HTMLElement | null => document.querySelector<HTMLElement>(`[data-fx="card"][data-fx-uid="${card}"]`);
/** Where it is, in the page's px. */
function placeIn(its: HTMLElement, page: HTMLElement): Rect {
  const own = page.getBoundingClientRect(), r = its.getBoundingClientRect(), k = page.offsetWidth / Math.max(1, own.width);
  return { x: (r.x - own.x) * k, y: (r.y - own.y) * k, w: r.width * k, h: r.height * k };
}
/** Our own of it, in its place: null until the card's picture is in it, which the shell puts there after it has put the copy on the page. */
function takeOver(its: HTMLElement): HTMLElement | null {
  if (its.querySelector("*")?.firstElementChild == null) return null;
  const el = its.cloneNode(true) as HTMLElement;
  for (const name of ["data-fx", "data-fx-uid"]) el.removeAttribute(name);
  // Not by its visibility: the picture in it has one of its own.
  its.style.opacity = "0";
  Object.assign(el.style, { left: "0", top: "0", transformOrigin: "50% 50%" });
  return el;
}

export function Palm(props: { readonly m: Pick<Model, "obs" | "shown" | "view" | "told">; readonly l: Pick<FightLayout, "stands"> }) {
  const { m, l } = props;
  const page = useRef<HTMLDivElement>(null);
  const store = useStore(), moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const uid = stood(m, GREY_MAN);
  const his = uid === null ? undefined : l.stands.get(thingFigure(uid));
  const card = m.told?.palm ?? null;
  const at = his === undefined ? null : { x: his.feet.x + (HELD.across - hisStep(m)) * his.height, y: his.feet.y - HELD.up * his.height, long: HELD.long * his.height };
  const palm = useRef(at);
  palm.current = at;
  useLayoutEffect(() => {
    const box = page.current;
    if (card === null || box === null || !moves) return;
    let from: Rect | null = null, el: HTMLElement | null = null;
    const stop = run(store.clock, (now) => {
      const ms = now / pace, to = palm.current;
      const its = el === null ? flying(card) : null;
      if (its !== null) {
        from ??= placeIn(its, box);
        el = takeOver(its);
        if (el !== null) box.append(el);
      }
      if (el !== null && from !== null && to !== null) {
        const { grey, goes, wiped } = takenAt(ms);
        const small = to.long / Math.max(from.w, from.h), foot = from.y + from.h;
        const x = from.x + from.w / 2 + (to.x - from.x - from.w / 2) * goes, tall = from.h * (1 + (small - 1) * goes), y = foot + (to.y - foot) * goes - tall / 2;
        const size = tall / Math.max(1, el.offsetHeight);
        el.style.transform = `translate(${(x - el.offsetWidth / 2).toFixed(1)}px, ${(y - el.offsetHeight / 2).toFixed(1)}px) scale(${(size * (1 + 1.3 * wiped)).toFixed(4)}, ${(size * (1 - 0.12 * wiped)).toFixed(4)})`;
        el.style.filter = `grayscale(${grey.toFixed(3)}) contrast(${(1 - 0.3 * grey).toFixed(3)}) brightness(${(1 + 0.12 * grey).toFixed(3)}) blur(${(5 * wiped).toFixed(1)}px)`;
        // It goes from the side his thumb is on.
        const edge = -40 + 140 * wiped;
        el.style.maskImage = wiped === 0 ? "" : `linear-gradient(100deg, transparent ${edge.toFixed(1)}%, #000 ${(edge + 40).toFixed(1)}%)`;
        el.style.opacity = wiped === 1 ? "0" : "1";
      }
      return ms < PALM.gone;
    });
    return () => { stop(); box.replaceChildren(); };
  }, [store, moves, card]);
  if (at === null) return null;
  return (
    <>
      <span data-zone={ZONE.palm} aria-hidden="true" style={{ position: "absolute", left: at.x - at.long / 2, top: at.y - at.long, width: at.long, height: at.long, pointerEvents: "none" }} />
      <div ref={page} data-palm={card ?? ""} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 100, height: 1, zIndex: "calc(var(--z-live) + 3)", pointerEvents: "none" }} />
    </>
  );
}
