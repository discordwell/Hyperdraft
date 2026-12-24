// A card laid this turn, moved by hand: dragged off its carriage onto a free one it is laid there, and let go anywhere
// else off the carriages it goes back to the hand. A press on it takes it back too (fight.tsx `MarkedChip`). The turn the
// page shows is the one a release would leave (ahead.tsx `Held`).
//
// A coupled carriage goes the same way, by its small card or by itself, to each place the legal acts name for it (shape.tsx
// `moveOf`): let go anywhere else it is where it was, and a press on it does nothing, so nothing is spent by one.
//
// The owner, 2026-12-22, of a card laid on a game's board: it is moved by hand, and held off the board it goes back to the
// hand. Regression (a player's look, 2026-12-22): a laid card dragged to another carriage did nothing and said nothing.

import type { ReactNode, PointerEvent } from "react";
import { useSyncExternalStore } from "react";
import type { ActionKey, Point, Rect } from "../../../packages/shell/src/game.ts";
import { HELD_TOP, drags, heldAt, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import type { Held } from "./ahead.tsx";
import { ZONE, layKey, liftKey } from "./shape.tsx";

/** Where a laid card let go would go: another carriage, the hand, or back where it was. */
export type LaidTo = { readonly to: "carriage"; readonly flatcar: number } | { readonly to: "hand" } | { readonly to: "back" };

/** A carriage's place on the page, and whether it is free to take a card. */
export type LaidPlace = { readonly flatcar: number; readonly rect: Rect; readonly free: boolean };

/** A place a coupled carriage can be moved to, and the act that moves it there. */
export type MovePlace = { readonly flatcar: number; readonly rect: Rect; readonly key: ActionKey };

/** What every laid card's zone begins with, whatever carriage it is on, and every coupled one's. */
const LAID = ZONE.lay(0).slice(0, -1);
const COUPLED = ZONE.car(0).slice(0, -1);

const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** Where it goes from a point of the page: a full carriage and its own send it back. Pure. */
export function laidTo(places: readonly LaidPlace[], x: number, y: number): LaidTo {
  const on = places.find((p) => holds(p.rect, x, y));
  return on === undefined ? { to: "hand" } : on.free ? { to: "carriage", flatcar: on.flatcar } : { to: "back" };
}

/** Where a coupled carriage goes from a point of the page: back, but over a place that takes it. Pure. */
export function movedTo(places: readonly MovePlace[], x: number, y: number): LaidTo {
  const on = places.find((p) => holds(p.rect, x, y));
  return on === undefined ? { to: "back" } : { to: "carriage", flatcar: on.flatcar };
}

/** The act a release there makes, one press of UNDO each, or null. Pure. */
export const laidAct = (card: number, to: LaidTo): ActionKey | null => (to.to === "back" ? null : to.to === "hand" ? liftKey(card) : layKey({ card, flatcar: to.flatcar }));

/** What the turn is read with while it is held there (ahead.tsx `shownAhead`); null where a release changes nothing. Pure. */
export const laidHeld = (card: number, to: LaidTo): Held | null => (to.to === "back" ? null : to.to === "hand" ? { lift: card } : { lay: { card, flatcar: to.flatcar } });

/** What a drop is called while a laid card is over it, in the shell's drag. */
const NAMES = { carriage: "carriage:", hand: "hand", back: "back" } as const;
const nameOf = (to: LaidTo): string => (to.to === "carriage" ? `${NAMES.carriage}${to.flatcar}` : NAMES[to.to]);
const readName = (name: string | null): LaidTo => (name?.startsWith(NAMES.carriage) === true ? { to: "carriage", flatcar: Number(name.slice(NAMES.carriage.length)) } : name === NAMES.hand ? { to: "hand" } : { to: "back" });

/** The card of the train in the air and where it would go, as one string, so the page draws again only when that changes. */
const heldNow = (): string | null => {
  const d = drags.get();
  const coupled = d?.from.startsWith(COUPLED) === true;
  return d === null || !(coupled || d.from.startsWith(LAID)) ? null : `${d.uid}|${d.over ?? NAMES.back}|${coupled ? COUPLED : LAID}`;
};

/**
 * How far the middle of the hand's card lies from the pointer that drags it, as one string: the same all through a drag, but
 * where the page's top holds it down. None of one that hangs clear of a finger: the shell reads there what the finger is on.
 */
let hung: string | null = null;
const hangsNow = (): string | null => {
  const d = drags.get();
  if (d === null || d.from !== ZONE.hand || d.carried === true || d.at === undefined) return (hung = null);
  const [x, y] = [Math.round(d.x - d.at.x), Math.round(d.y - d.at.y)];
  if (d.y - d.grab.y <= HELD_TOP) return hung;
  return (hung = Math.abs(y) > d.h / 2 + 1 ? null : `${x}|${y}`);
};

/** How far the middle of a card dragged out of the hand lies from the pointer that has it on the card; null while none is. */
export function useHangs(): Point | null {
  const now = useSyncExternalStore(drags.subscribe, hangsNow, hangsNow);
  if (now === null) return null;
  const [x, y] = now.split("|").map(Number) as [number, number];
  return { x, y };
}

/** The laid card or the coupled one in the air, and where it would go; null for none. */
export function useLaidHeld(): { readonly card: number; readonly to: LaidTo; readonly coupled: boolean } | null {
  const now = useSyncExternalStore(drags.subscribe, heldNow, heldNow);
  if (now === null) return null;
  const [card, over, of] = now.split("|") as [string, string, string];
  return { card: Number(card), to: readName(over), coupled: of === COUPLED };
}

/** Watches a press on a laid card for a drag; one that never moves is a press, which takes the card back. */
export function liftLaid(e: PointerEvent, o: { readonly card: number; readonly flatcar: number; readonly rect: Rect; readonly places: readonly LaidPlace[]; readonly blocked: () => boolean; readonly act: (key: ActionKey) => void }): void {
  startDrag({
    uid: o.card,
    from: ZONE.lay(o.flatcar),
    event: e.nativeEvent,
    card: o.rect,
    away: true,
    blocked: o.blocked,
    // By its own middle, wherever it was taken hold of, and on the carriage that is on alone: let go beside one it goes back
    // to the hand (the owner, 2026-12-24: "let go anywhere else, it goes home").
    over: (x, y) => nameOf(laidTo(o.places, x, y)),
    onDrop: (_, over) => {
      const act = laidAct(o.card, readName(over));
      if (act === null) return "none";
      o.act(act);
      return "taken";
    },
  });
}

/** Watches a press on a coupled carriage for a drag; one that never moves does nothing. */
export function liftCoupled(e: PointerEvent, o: { readonly card: number; readonly flatcar: number; readonly rect: Rect; readonly places: readonly MovePlace[]; readonly blocked: () => boolean; readonly act: (key: ActionKey) => void }): void {
  startDrag({
    uid: o.card,
    from: ZONE.car(o.flatcar),
    event: e.nativeEvent,
    card: o.rect,
    away: true,
    blocked: o.blocked,
    over: (x, y) => nameOf(movedTo(o.places, x, y)),
    onDrop: (_, over) => {
      const to = readName(over);
      const place = to.to === "carriage" ? o.places.find((p) => p.flatcar === to.flatcar) : undefined;
      if (place === undefined) return "none";
      o.act(place.key);
      return "taken";
    },
  });
}

/**
 * The laid card, or the coupled one, under the pointer, at the size it has on its carriage: `face` is what is drawn there, with the number of
 * the carriage it is over. Over one that takes it, it lies on it already (`on`, the place of a carriage's small card; the owner, 2026-12-24).
 */
export function LaidGhost(props: { readonly face: (card: number, over: number | null) => ReactNode; readonly on: (flatcar: number) => Rect }) {
  const d = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  if (d === null || !(d.from.startsWith(LAID) || d.from.startsWith(COUPLED))) return null;
  const to = readName(d.over);
  const lies = to.to === "carriage" ? props.on(to.flatcar) : null, at = lies ?? heldAt(d);
  return (
    <div data-drag-ghost={d.uid} data-lies={lies === null ? undefined : ""} aria-hidden="true" style={{ position: "absolute", left: at.x, top: at.y, width: d.w, height: d.h, zIndex: "var(--z-flight)", pointerEvents: "none", transform: lies === null ? "rotate(-3deg)" : undefined }}>
      {props.face(d.uid, to.to === "carriage" ? to.flatcar : null)}
    </div>
  );
}
