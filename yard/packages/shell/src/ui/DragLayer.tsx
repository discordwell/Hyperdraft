// The card under the pointer while it is dragged (drag.ts), drawn over the page at the pointer at the size of the card
// it lifted, and the card that springs back when nothing took it. The game's view hands its faces in (`faceOf`), since
// only its model knows them. (The X5 check, 2026-12-08: one size for every ghost drew a bench card two slots wide at a
// hand card's size.)

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { CardFace, Point, Rect } from "../game.ts";
import { Card } from "./card/Card.tsx";
import type { DragBack, DragState, DragStore } from "./drag.ts";
import { drags, refit } from "./drag.ts";

/**
 * Where the dragged card's top stands: at the pointer as it was lifted, and never over the page's top, where its name is.
 * Regression (the Beast's phone page, 712 by 300, 2026-12-22): a small card rides over the finger, and dragged up to a
 * thing it went out of the window by its name.
 */
export const ghostTop = (s: Pick<DragState, "y" | "grab">): number => Math.max(GHOST_TOP, s.y - s.grab.y);
/** Room over the ghost for the corner its tilt lifts. */
const GHOST_TOP = 6;

/** The ghost is painted by itself: without this the whole page is painted anew at every step it goes (2026-12-23). */
const OWN_LAYER = { willChange: "transform" } as const;

/** The way home of a card nothing took, from the middle of where it was let go to the middle of its place, at its place's size (theme/css.ts `yard-home`). */
const homeward = (from: DragBack, to: Rect): CSSProperties =>
  ({ "--home-x": `${to.x + to.w / 2 - from.x - from.w / 2}px`, "--home-y": `${to.y + to.h / 2 - from.y - from.h / 2}px`, "--home-size": to.w / from.w, "--home-begins": from.begins }) as CSSProperties;

/**
 * How a held card is drawn over a place: at this size; `above` that far over the pointer; or, with `at`, standing still
 * with its top left there, `lean` degrees turned, for as long as it is held over that place.
 */
export type HeldLook = { readonly w: number; readonly h: number; readonly above?: number; readonly at?: Point; readonly lean?: number };

/** What the card in the air goes by: its box, and the place that keeps it still. */
type Stood = { readonly box: Rect; readonly at: Point | undefined };

/** The way from where it stood to where it stands, by their middles, for a card a place takes from the pointer or gives back to it. */
const glided = (from: Rect, to: Rect): Keyframe[] => [
  { translate: `${from.x + from.w / 2 - to.x - to.w / 2}px ${from.y + from.h / 2 - to.y - to.h / 2}px`, scale: from.w / to.w },
  { translate: "0 0", scale: 1 },
];

/**
 * `sizeAt`: the size a held card takes over a place that is not its own size (a board's slot smaller than a hand card),
 * so it covers no more than its place; null where it keeps the size it was lifted at; with `above`, it hangs whole that
 * far over the pointer, clear of the numbers of what it is on; with `at`, it stands there, and goes there and back to the
 * pointer in `glide` ms. `draw`: the face as it stood in its place, where that is
 * not the shell's whole card. `brief`: the card in the hand is drawn with no words (Card `brief`), where it is lifted that
 * small. `clear`: over which drops it is seen through, so it never hides what it is about to land on; a number says how
 * much of it is left (0 where the page already draws what it is about to become).
 */
export function DragLayer(props: { readonly faceOf: (uid: number) => CardFace | null; readonly sizeAt?: (held: DragState) => HeldLook | null; readonly glide?: number; readonly store?: DragStore; readonly draw?: (face: CardFace, w: number, h: number) => ReactNode; readonly brief?: boolean; readonly clear?: (over: string | null) => boolean | number }) {
  const store = props.store ?? drags;
  const draw = props.draw ?? ((face, w, h) => <Card face={face} w={w} h={h} kindWord={false} brief={props.brief} />);
  const held = useSyncExternalStore(store.subscribe, store.get, store.get);
  const size = held === null ? null : (props.sizeAt?.(held) ?? null);
  const fit = held === null || size === null ? held : refit(held, size, held);
  const s = fit === null || size?.above === undefined ? fit : { ...fit, grab: { x: size.w / 2, y: size.h + size.above } };
  const back = useSyncExternalStore(store.subscribe, store.getBack, store.getBack);
  const face = s === null ? null : props.faceOf(s.uid);
  const backFace = back === null ? null : props.faceOf(back.uid);
  const clear = s === null ? false : (props.clear?.(s.over) ?? false);
  const { glide = 0 } = props;
  const at = size?.at;
  const box: Rect | null = s === null ? null : { x: at?.x ?? s.x - s.grab.x, y: at?.y ?? ghostTop(s), w: s.w, h: s.h };
  const ghost = useRef<HTMLDivElement>(null);
  const stood = useRef<Stood | null>(null);
  useLayoutEffect(() => {
    if (box !== null) store.standsAt(at === undefined ? null : box);
    const from = stood.current;
    stood.current = box === null ? null : { box, at };
    if (from === null || box === null || (from.at?.x === at?.x && from.at?.y === at?.y) || glide === 0) return;
    ghost.current?.animate(glided(from.box, box), { duration: glide, easing: "cubic-bezier(.2, .7, .3, 1)" });
  });
  return (
    <>
      {s !== null && box !== null && face !== null && (
        <div ref={ghost} data-drag-ghost={s.uid} data-drag-over={s.over ?? undefined} aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, zIndex: "var(--z-flight)", pointerEvents: "none", transform: `rotate(${size?.lean ?? -3}deg)`, ...OWN_LAYER, animation: "yard-lifts var(--t-fast) ease-out", opacity: clear === true ? 0.45 : clear === false ? 1 : clear, transition: "opacity .12s" }}>
          {draw(face, s.w, s.h)}
        </div>
      )}
      {back !== null && back.home !== null && backFace !== null && (
        <div key={back.id} data-drag-back={back.uid} aria-hidden="true" style={{ position: "absolute", left: back.x, top: back.y, zIndex: "var(--z-flight)", pointerEvents: "none", animation: `yard-home ${back.ms}ms cubic-bezier(.3, .1, .2, 1) both`, ...homeward(back, back.home) }}>
          {draw(backFace, back.w, back.h)}
        </div>
      )}
    </>
  );
}
