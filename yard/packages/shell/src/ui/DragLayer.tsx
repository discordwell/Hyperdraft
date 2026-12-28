// The card that is held while it is dragged (drag.ts `heldAt`), drawn over the page at the size of the card it lifted, and
// the card that springs back when nothing took it. The game's view hands its faces in (`faceOf`), since
// only its model knows them. (The X5 check, 2026-12-08: one size for every ghost drew a bench card two slots wide at a
// hand card's size.)

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useStore } from "../app/context.tsx";
import type { CardFace, Rect } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { Card } from "./card/Card.tsx";
import { TURNED } from "./card/flat.ts";
import type { DragBack, DragState, DragStore, HeldSize } from "./drag.ts";
import { HELD_TOP, drags, drawnAt } from "./drag.ts";

/**
 * Where the dragged card's top stands: at the pointer as it was lifted, and never over the page's top, where its name is.
 * Regression (the Beast's phone page, 712 by 300, 2026-12-22): a small card rides over the finger, and dragged up to a
 * thing it went out of the window by its name.
 *
 * `foot`: what no corner of it comes down to, wherever the pointer is (as asked, 2026-12-23: a card held over the lower half
 * of a thing lay on the numbers it was about to change).
 */
export const ghostTop = (s: Pick<DragState, "y" | "grab" | "w" | "h">, foot: number | null = null): number => Math.max(HELD_TOP, Math.min(s.y - s.grab.y, foot === null ? Infinity : foot - s.h - (s.w / 2) * Math.sin((TILT * Math.PI) / 180) - CLEAR));
/** How it hangs, in degrees, and how far its lowest corner stands off a foot. */
const TILT = 3, CLEAR = 4;
/** How much higher that lifts one of its corners, in its own widths. */
const RISES = Math.sin((TILT * Math.PI) / 180) / 2;
/** The spring from where it hung to where it hangs once what it keeps clear of is another. */
const SPRING = { duration: 160, easing: "cubic-bezier(.2, .9, .3, 1.15)" } as const;

/** The ghost is painted by itself: without this the whole page is painted anew at every step it goes (2026-12-23). */
const OWN_LAYER = { willChange: "transform" } as const;

/** The way home of a card nothing took, from the middle of where it was let go to the middle of its place, at its place's size (theme/css.ts `yard-home`). */
export const homeward = (from: Omit<DragBack, "id">, to: Rect): CSSProperties =>
  ({ animation: `yard-home ${from.ms}ms cubic-bezier(.3, .1, .2, 1) both`, "--home-x": `${to.x + to.w / 2 - from.x - from.w / 2}px`, "--home-y": `${to.y + to.h / 2 - from.y - from.h / 2}px`, "--home-size": to.w / from.w, "--home-begins": from.begins }) as CSSProperties;

/**
 * `sizeAt`: the size a held card takes over a place that is not its own size (a board's slot smaller than a hand card),
 * so it covers no more than its place, about its middle, which says what it is on; null where it keeps the size it was
 * lifted at; with `above`, it hangs whole that far over its middle, clear of the numbers of what it is on. `draw`: the face as it stood in its place, where that is
 * not the shell's whole card. `brief`: the card in the hand is drawn with no words (Card `brief`), where it is lifted that
 * small. `clear`: over which drops it is seen through, so it never hides what it is about to land on; a number says how
 * much of it is left (0 where the page already draws what it is about to become). `foot`: how low its foot may come where
 * it is held (`ghostTop`), over the plate of what it is aimed at; null where it is aimed at nothing. `over`: what goes with the
 * held card and stands over it, by where that hangs, its raised corner in it.
 */
export function DragLayer(props: { readonly faceOf: (uid: number) => CardFace | null; readonly sizeAt?: (held: DragState) => HeldSize | null; readonly store?: DragStore; readonly draw?: (face: CardFace, w: number, h: number) => ReactNode; readonly brief?: boolean; readonly clear?: (over: string | null) => boolean | number; readonly foot?: (held: DragState) => number | null; readonly over?: ((card: Rect) => ReactNode) | undefined }) {
  const store = props.store ?? drags;
  const draw = props.draw ?? ((face, w, h) => <Card face={face} w={w} h={h} kindWord={false} brief={props.brief} />);
  const held = useSyncExternalStore(store.subscribe, store.get, store.get);
  const { sizeAt } = props;
  useLayoutEffect(() => {
    store.sizeAt = sizeAt ?? null;
    return () => void (store.sizeAt = null);
  }, [store, sizeAt]);
  const s = held === null ? null : drawnAt(held, sizeAt?.(held) ?? null);
  const back = useSyncExternalStore(store.subscribe, store.getBack, store.getBack);
  const face = s === null ? null : props.faceOf(s.uid);
  const backFace = back === null ? null : props.faceOf(back.uid);
  const clear = s === null ? false : (props.clear?.(s.over) ?? false);
  const page = useStore();
  const foot = held === null ? null : (props.foot?.(held) ?? null), top = s === null ? 0 : ghostTop(s, foot);
  const ghost = useRef<HTMLDivElement>(null), hung = useRef<{ readonly uid: number; readonly foot: number | null }>(null);
  useLayoutEffect(() => {
    const was = hung.current;
    hung.current = s === null ? null : { uid: s.uid, foot };
    if (s === null) return;
    store.hangs(ghostTop(s) - top);
    if (was === null || was.uid !== s.uid || was.foot === foot || levelOf(page.getSnapshot().shell.settings.motion) === "off") return;
    // It goes with the pointer all the while: only what is left of the way from where it hung is a move.
    ghost.current?.animate([{ translate: `0 ${ghostTop(s, was.foot) - top}px` }, { translate: "0 0" }], { ...SPRING, composite: "add" });
  }, [store, s, foot, top]);
  return (
    <>
      {s !== null && face !== null && (
        <div ref={ghost} {...TURNED} data-drag-ghost={s.uid} data-drag-over={s.over ?? undefined} aria-hidden="true" style={{ position: "absolute", left: s.x - s.grab.x, top, zIndex: "var(--z-flight)", pointerEvents: "none", transform: `rotate(${-TILT}deg)`, ...OWN_LAYER, animation: "yard-lifts var(--t-fast) ease-out", opacity: clear === true ? 0.45 : clear === false ? 1 : clear, transition: "opacity .12s" }}>
          {draw(face, s.w, s.h)}
        </div>
      )}
      {s !== null && face !== null && props.over?.({ x: s.x - s.grab.x, y: top - RISES * s.w, w: s.w, h: s.h })}
      {back !== null && back.home !== null && backFace !== null && (
        <div key={back.id} data-drag-back={back.uid} aria-hidden="true" style={{ position: "absolute", left: back.x, top: back.y, zIndex: "var(--z-flight)", pointerEvents: "none", ...homeward(back, back.home) }}>
          {draw(backFace, back.w, back.h)}
        </div>
      )}
    </>
  );
}
