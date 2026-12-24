// The player's own hand on the page, for the sound of it (game.ts `GameAudio.touch`; asked by a game's lead, 2026-12-23):
// a thing the pointer comes to, a control pressed, a card picked up, put back or refused. It is read off the page's own
// marks (page.ts `data-action-key`, `data-control`, `data-card-uid`, `data-selected`) and the drag (ui/drag.ts), so a
// game's own hand is heard as the shared one is, and nothing on a page calls it.

import type { Touch, Touched } from "../game.ts";
import { inputKind } from "../app/input.ts";
import { ATTR } from "../page.ts";
import type { DragBack, DragState } from "../ui/drag.ts";
import type { Refusal } from "../ui/refused.ts";
import { REFUSES, SHUT as REFUSED_BY } from "../ui/refused.ts";

/** What of the drag is heard (ui/drag.ts `drags`). */
export type Drags = {
  subscribe(fn: () => void): () => void;
  get(): Pick<DragState, "uid" | "from" | "aims"> | null;
  getBack(): Pick<DragBack, "uid" | "from" | "id" | "refused"> | null;
};

const CONTROL = `button, a[href], [role=button], [role=radio], [role=tab], [role=switch], input, [data-action-key], [data-control], [${ATTR.whyNot}]`;
const CARD = "[data-card-uid]";
/** What stands on a page, takes no press and answers the pointer all the same, by its name: a foe on a stage (asked by a game's lead, 2026-12-23). */
const THING = "[data-touched]";
/** What takes no press now. */
const SHUT = `:disabled, [aria-disabled=true], [data-cant], [${ATTR.whyNot}]`;
/** A card of the hand raised over its row (ui/hand/Hand.tsx): it is that card still, wherever on it the pointer is. */
const RAISED = "[data-raised]";
/** What stands on the page and is not of it: a card in the air, its way back, a cut card's copy. */
const NOT_THERE = "[data-drag-ghost], [data-drag-back], [data-fx]";

/** The thing at an element, and whether it takes a press now; null where nothing there does. */
export type Thing = { readonly on: Touched; readonly live: boolean };

/** Reads what stands at `el`: a card that can be pressed before the control that holds it, else the control. */
export function thingAt(el: Element | null): Thing | null {
  if (el === null || el.closest(NOT_THERE) !== null) return null;
  const raised = el.closest(RAISED);
  if (raised !== null) return { on: { kind: "card", id: raised.getAttribute("data-raised")!, zone: "hand" }, live: raised.closest(SHUT) === null };
  const control = el.closest(CONTROL);
  const card = el.closest(CARD);
  const zone = card?.getAttribute("data-card-zone") ?? undefined;
  const live = control?.closest(SHUT) == null && card?.closest(SHUT) == null;
  if (card !== null && (control !== null || zone === "hand")) return { on: { kind: "card", id: card.getAttribute("data-card-uid")!, ...(zone === undefined ? {} : { zone }) }, live };
  if (control === null) {
    const name = el.closest(THING)?.getAttribute("data-touched");
    return name == null ? null : { on: { kind: "thing", id: name }, live: true };
  }
  const id = control.getAttribute("data-action-key") ?? control.getAttribute("data-control") ?? control.getAttribute("data-setting") ?? "";
  return { on: { kind: "control", id }, live };
}

/** Who hears what a game says of its own hand (`sayTouch`). */
const hears = new Set<(what: Touch, on: Touched) => void>();
/**
 * What a game's own drag does to its thing: `lift` as it leaves its place, then `back` or `refused` where nothing took it
 * (asked by a game's lead, 2026-12-23: its fish and guests are dragged by its own hand, and only cards by ui/drag.ts).
 */
export const sayTouch = (what: Extract<Touch, "lift" | "back" | "refused">, on: Touched): void => hears.forEach((hear) => hear(what, on));

/** Who hears that a volume was set in the settings and let go (ui/settings.ts). */
const tries = new Set<() => void>();
export const sayTried = (): void => tries.forEach((hear) => hear());
export const onTried = (hear: () => void): void => void tries.add(hear);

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
  /** What is up is aimed from its place (ui/AimLayer.tsx): let go of, it is not put back there, and nothing says so. */
  let aims = false;
  /** The mouse's button took a control down with it, and its click is not over. */
  let sunk = false;
  /** A thing of the game's own is in its hand (`sayTouch`), until the press that holds it ends. */
  let own = false;

  const come = (el: Element | null, moved: boolean): void => {
    const thing = thingAt(el);
    // A thing that takes no press answers a pointer all the same where the page says so (page.ts `ATTR.points`).
    const points = thing === null ? (el?.closest(`[${ATTR.points}]`)?.getAttribute(ATTR.points) ?? null) : null;
    const on: Touched | null = thing?.live === true ? thing.on : points === null ? null : { kind: "control", id: points };
    if (same(on, over)) return;
    over = on;
    if (on !== null && moved && !busy() && drags.get() === null && !own) say("over", on);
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
    const [was, aimed] = [up, aims];
    up = held;
    aims = d?.aims === true;
    if (held !== null) return say("lift", held);
    if (sprang === null && !aimed && was !== null && !busy() && inHand(page, was)) say("back", was);
  };
  let due = false;
  const holdSoon = (): void => {
    if (due) return;
    due = true;
    win.setTimeout(() => ((due = false), hold()), 0);
  };

  const onClick = (e: MouseEvent): void => {
    const thing = thingAt(e.target as Element);
    if (thing === null || thing.on.kind === "thing" || busy()) return;
    const [was, step] = [up, now()];
    const presses = thing.on.kind === "control" || thing.on.zone !== "hand";
    // What takes no press has refused it already.
    if (presses && !thing.live) return;
    // Heard before the page draws what the press does: a heavy page took a fifth of a second, and the sound came after it
    // (asked by a game's lead, 2026-12-23). What lets a press go by (app/App.tsx, ui/click.ts) has said so by the time the
    // click is at the page's root, after the page's own listener there.
    const root = page.getElementById("root") ?? page.body;
    // Under a mouse it went down with the mouse's button.
    const down = thing.on.kind === "control" && !sunk;
    sunk = false;
    let asked = false;
    const press = (): void => {
      asked = true;
      if (e.defaultPrevented || e.cancelBubble) return;
      if (down) say("down", thing.on);
      say("press", thing.on);
    };
    if (presses) root.addEventListener("click", press, { capture: true, once: true });
    // Once the page has taken the press or let it go by.
    win.setTimeout(() => {
      root.removeEventListener("click", press, { capture: true });
      if (e.defaultPrevented) return;
      hold();
      // One that stands outside the root, as a window of the game's own may, is heard now.
      if (presses) return asked ? undefined : press();
      // A finger's tap on a card that can go nowhere reads it. One whose control is shut has said so as it was pressed.
      if (same(was, up) && step === now() && !thing.live && inputKind() !== "touch" && (e.target as Element).closest(REFUSED_BY) === null) say("refused", thing.on);
    }, 0);
  };
  // What takes no press says so by itself, whether or not the press makes a click (ui/refused.ts).
  const onRefuses = (e: Event): void => {
    // What was pressed, which the thing that refuses may hold: a card in its button.
    const at = (e as CustomEvent<Refusal>).detail;
    const thing = busy() ? null : thingAt(page.elementFromPoint(at.x, at.y));
    if (thing !== null) say("refused", thing.on);
  };
  const onDown = (e: PointerEvent): void => {
    if (e.button !== 0 || busy()) return;
    const thing = thingAt(page.elementFromPoint(e.clientX, e.clientY));
    // A finger's may be the start of a scroll: its press is said once it is one.
    sunk = e.pointerType === "mouse" && thing?.live === true && thing.on.kind === "control";
    if (sunk) say("down", thing!.on);
  };

  const hear = (what: Touch, on: Touched): void => {
    own = what === "lift";
    say(what, on);
  };
  const letGo = (): void => void (own = false);
  hears.add(hear);

  const marks = new win.MutationObserver(holdSoon);
  marks.observe(page.body, { subtree: true, attributes: true, attributeFilter: ["data-selected"] });
  const off = drags.subscribe(holdSoon);
  const quiet = { capture: true, passive: true } as const;
  win.addEventListener("pointerover", onOver, quiet);
  win.addEventListener("pointermove", onMove, quiet);
  win.addEventListener("pointerdown", onDown, quiet);
  win.addEventListener(REFUSES, onRefuses, quiet);
  win.addEventListener("focusin", onFocus, quiet);
  win.addEventListener("click", onClick, quiet);
  win.addEventListener("pointerup", letGo, quiet);
  win.addEventListener("pointercancel", letGo, quiet);
  return () => {
    marks.disconnect();
    off();
    hears.delete(hear);
    win.removeEventListener("pointerover", onOver, quiet);
    win.removeEventListener("pointermove", onMove, quiet);
    win.removeEventListener("pointerdown", onDown, quiet);
    win.removeEventListener(REFUSES, onRefuses, quiet);
    win.removeEventListener("focusin", onFocus, quiet);
    win.removeEventListener("click", onClick, quiet);
    win.removeEventListener("pointerup", letGo, quiet);
    win.removeEventListener("pointercancel", letGo, quiet);
  };
}
