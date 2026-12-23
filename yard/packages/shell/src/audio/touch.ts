// The player's own hand on the page, for the sound of it (game.ts `GameAudio.touch`; asked by a game's lead, 2026-12-23):
// a thing the pointer comes to, a control pressed, a card picked up, put back or refused. It is read off the page's own
// marks (page.ts `data-action-key`, `data-control`, `data-card-uid`, `data-selected`) and the drag (ui/drag.ts), so a
// game's own hand is heard as the shared one is, and nothing on a page calls it.

import type { Touch, Touched } from "../game.ts";
import { inputKind } from "../app/input.ts";
import type { DragBack, DragState } from "../ui/drag.ts";

/** What of the drag is heard (ui/drag.ts `drags`). */
export type Drags = {
  subscribe(fn: () => void): () => void;
  get(): Pick<DragState, "uid" | "from"> | null;
  getBack(): Pick<DragBack, "uid" | "from" | "id" | "refused"> | null;
};

const CONTROL = "button, a[href], [role=button], [role=radio], [role=tab], [role=switch], input, [data-action-key], [data-control]";
const CARD = "[data-card-uid]";
/** What takes no press now. */
const SHUT = ":disabled, [aria-disabled=true], [data-cant]";
/** What stands on the page and is not of it: a card in the air, its way back, a cut card's copy. */
const NOT_THERE = "[data-drag-ghost], [data-drag-back], [data-fx]";

/** The thing at an element, and whether it takes a press now; null where nothing there does. */
export type Thing = { readonly on: Touched; readonly live: boolean };

/** Reads what stands at `el`: a card that can be pressed before the control that holds it, else the control. */
export function thingAt(el: Element | null): Thing | null {
  if (el === null || el.closest(NOT_THERE) !== null) return null;
  const control = el.closest(CONTROL);
  const card = el.closest(CARD);
  const zone = card?.getAttribute("data-card-zone") ?? undefined;
  const live = control?.closest(SHUT) == null && card?.closest(SHUT) == null;
  if (card !== null && (control !== null || zone === "hand")) return { on: { kind: "card", id: card.getAttribute("data-card-uid")!, ...(zone === undefined ? {} : { zone }) }, live };
  if (control === null) return null;
  const id = control.getAttribute("data-action-key") ?? control.getAttribute("data-control") ?? control.getAttribute("data-setting") ?? "";
  return { on: { kind: "control", id }, live };
}

const same = (a: Touched | null, b: Touched | null): boolean => a?.kind === b?.kind && a?.id === b?.id && a?.zone === b?.zone;

/** The card of the hand the page shows picked up, or null. */
function cardUp(root: ParentNode): Touched | null {
  for (const el of root.querySelectorAll('[data-selected="true"]')) {
    if (el.closest(NOT_THERE) !== null) continue;
    const card = el.closest(`${CARD}[data-card-zone="hand"]`) ?? el.querySelector(`${CARD}[data-card-zone="hand"]`);
    // One of several chosen for a question is picked, not picked up.
    if (card !== null && el.closest("[aria-pressed]") === null) return { kind: "card", id: card.getAttribute("data-card-uid")!, zone: "hand" };
  }
  return null;
}

const inHand = (root: ParentNode, on: Touched): boolean => root.querySelector(`${CARD}[data-card-uid="${on.id}"][data-card-zone="${on.zone ?? "hand"}"]`) !== null;

/**
 * Says each touch as it is made, and returns what stops it. `busy`: a replay plays, and what moves is not the player's
 * hand. `now`: how far the run has come, so a press that took a step is told from one that did nothing.
 */
export function watchTouch(page: Document, drags: Drags, busy: () => boolean, now: () => number, say: (what: Touch, on: Touched) => void): () => void {
  const win = page.defaultView!;
  let over: Touched | null = null;
  let mouse = { x: Number.NaN, y: Number.NaN };
  let up: Touched | null = null;
  let back = drags.getBack()?.id ?? 0;

  const come = (el: Element | null, moved: boolean): void => {
    const thing = thingAt(el);
    const on = thing?.live === true ? thing.on : null;
    if (same(on, over)) return;
    over = on;
    if (on !== null && moved && !busy() && drags.get() === null) say("over", on);
  };
  const onOver = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    // The page moved under a mouse at rest: the mouse came to nothing.
    const moved = e.clientX !== mouse.x || e.clientY !== mouse.y;
    mouse = { x: e.clientX, y: e.clientY };
    come(e.target as Element, moved);
  };
  const onMove = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY };
  };
  const onFocus = (e: FocusEvent): void => {
    if (inputKind() === "keys") come(e.target as Element, true);
  };

  /** What is picked up now against what was: once the press or the drag under way has done all it does. */
  const hold = (): void => {
    const d = drags.get();
    const held: Touched | null = d !== null ? { kind: "card", id: String(d.uid), zone: d.from } : cardUp(page);
    const came = drags.getBack();
    const sprang = came !== null && came.id !== back ? came : null;
    if (came !== null) back = came.id;
    if (sprang !== null) say(sprang.refused ? "refused" : "back", { kind: "card", id: String(sprang.uid), zone: sprang.from });
    if (same(held, up)) return;
    const was = up;
    up = held;
    if (held !== null) return say("lift", held);
    if (sprang === null && was !== null && !busy() && inHand(page, was)) say("back", was);
  };
  let due = false;
  const holdSoon = (): void => {
    if (due) return;
    due = true;
    win.setTimeout(() => ((due = false), hold()), 0);
  };

  const onClick = (e: MouseEvent): void => {
    const thing = thingAt(e.target as Element);
    if (thing === null || busy()) return;
    const [was, step] = [up, now()];
    // Once the page has taken the press or let it go by.
    win.setTimeout(() => {
      if (e.defaultPrevented) return;
      hold();
      if (thing.on.kind === "control" || thing.on.zone !== "hand") return say("press", thing.on);
      // A finger's tap on a card that can go nowhere reads it.
      if (same(was, up) && step === now() && !thing.live && inputKind() !== "touch") say("refused", thing.on);
    }, 0);
  };
  // A control that takes no press makes no click.
  const onDown = (e: PointerEvent): void => {
    if (e.button !== 0 || busy()) return;
    const at = page.elementFromPoint(e.clientX, e.clientY);
    const thing = thingAt(at);
    if (thing !== null && !thing.live && at?.closest(":disabled") !== null) say("refused", thing.on);
  };

  const marks = new win.MutationObserver(holdSoon);
  marks.observe(page.body, { subtree: true, attributes: true, attributeFilter: ["data-selected"] });
  const off = drags.subscribe(holdSoon);
  const quiet = { capture: true, passive: true } as const;
  win.addEventListener("pointerover", onOver, quiet);
  win.addEventListener("pointermove", onMove, quiet);
  win.addEventListener("pointerdown", onDown, quiet);
  win.addEventListener("focusin", onFocus, quiet);
  win.addEventListener("click", onClick, quiet);
  return () => {
    marks.disconnect();
    off();
    win.removeEventListener("pointerover", onOver, quiet);
    win.removeEventListener("pointermove", onMove, quiet);
    win.removeEventListener("pointerdown", onDown, quiet);
    win.removeEventListener("focusin", onFocus, quiet);
    win.removeEventListener("click", onClick, quiet);
  };
}
