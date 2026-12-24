// Dragging a card (SPEC §6.1 item 3, §6.3): pick a card up (`data-card-uid`) and every drop target on the page
// (`data-drop`, by the game's name for it) can take it. Dropping asks the game's view what the drop means (`onDrop`),
// which sends the action whose key it reads from its model, through the one input path; a drop nothing takes springs
// the card back. A press that never moves 6 px is a click and goes to the element under it; so is a quick one on a card of
// the hand that is let go near where it went down (`CLICK`).
//
// Positions are in design pixels: the design box is scaled to the window, so a pointer's client position is divided
// back by the box's scale.
//
// By touch (the YARD kit's touch rules, DESIGN 1.1 rule 5): a card that starts a drag takes no pan or zoom of the page
// (`touch-action: none`, Card.tsx), the finger is captured to it, and a drag the browser or the page takes away (a
// cancelled pointer, the window losing focus, the page hidden, the phone turned, a press of another pointer after a
// release that never came) springs the card back, so no drag is left stuck under no finger.
//
// A hand wider than its row slides under the finger here, never by the browser's pan (`handRow`, `slides`): the browser
// decides in the first pixels whether a touch is its scroll, and then the drag is gone. A finger that starts along the
// row slides it; once the finger leaves the row, or the row has no more to show that way, the card is lifted.

import type { Rect } from "../game.ts";
import { tips } from "./Tip.tsx";
import { clickFor, swallowReleaseClick } from "./click.ts";

/** A place a card may be dropped: its name (page.ts `data-drop`) and where it stands, in design pixels. */
export type DropTarget = { readonly name: string; readonly rect: Rect };

export type DragState = {
  readonly uid: number;
  /** The zone it was picked up from (page.ts `data-card-zone`). */
  readonly from: string;
  /** The pointer, in design pixels; the point of the arrow, where a finger aims (`FINGER_UP`). */
  readonly x: number;
  readonly y: number;
  /** Where on the card it was grabbed, so the card does not jump to the pointer. */
  readonly grab: { readonly x: number; readonly y: number };
  /** The size of the card lifted, in design pixels: its ghost is drawn at it (a bench card two slots wide, a hand card). */
  readonly w: number;
  readonly h: number;
  /** The drop target under the pointer, or null. */
  readonly over: string | null;
  /** Where that target stands, so a card wider than one place can go by where it lies on it, not by the pointer alone. */
  readonly on?: Rect | null;
  /** Of a card whose own middle decides its place (`startDrag` `middle`): where that is (`middleOf`), which `over` was asked at. */
  readonly mid?: { readonly x: number; readonly y: number };
  /** Taken up by a click, it goes with the mouse with no button held (`carry`). */
  readonly carried?: true;
  /** It stays where it was taken up, and an arrow goes from there to the pointer (AimLayer.tsx): nothing of it flies home. */
  readonly aims?: true;
};

/** How far past a target's edge a drop still lands on it, and how far a press moves before it is a drag. */
export const SLOP = 24;
/** The same for a card from the hand, which only a deliberate drop lands: the line between two targets side by side is no place of its own. */
export const SEAM = 4;
const THRESHOLD = 6;
/**
 * A card of the hand is let go where it was, over no place, as long as the pointer is no further than `near` design px from
 * where it went down: it has to be taken somewhere to be played (the owner, 2026-12-12: "I need to drag it fully to make it
 * clear that I want to play"). A press shorter than `ms` that ends there is the click it was meant as. Regressions
 * (2026-12-23): a mouse still going as it clicked lifted the card and dropped it, and nothing was picked up; and a card
 * raised over its row stands over the table, where a click on its head that slipped 8 px played it.
 */
export const CLICK = { ms: 200, near: 24 } as const;
/** How far over a finger that aims a card its arrow's point stands, in design px: what it is aimed at is seen, not the finger on it. */
export const FINGER_UP = 56;
/** How far inside the upper edge of the place its finger is on that point stays. */
const INSIDE = 12;
/** The mouse's other button, among `buttons`. */
const RIGHT = 2;

/** Swallows the menu the button now down asks for, on its press or on its release: nothing on the page opens by it. */
function swallowMenu(): void {
  const menu = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
  };
  const done = () => {
    window.removeEventListener("contextmenu", menu, { capture: true });
    window.removeEventListener("pointerdown", done, { capture: true });
  };
  window.addEventListener("contextmenu", menu, { capture: true });
  window.addEventListener("pointerdown", done, { capture: true });
}

function inside(r: Rect, x: number, y: number, slop: number): boolean {
  return x >= r.x - slop && x <= r.x + r.w + slop && y >= r.y - slop && y <= r.y + r.h + slop;
}

/**
 * The target a point drops on: one it is inside first (the last drawn wins, as it is on top), else the nearest whose
 * edge it is within `slop` of. Pure.
 */
export function targetUnder(targets: readonly DropTarget[], x: number, y: number, slop = SLOP): DropTarget | null {
  for (let i = targets.length - 1; i >= 0; i--) if (inside(targets[i]!.rect, x, y, 0)) return targets[i]!;
  let best: { readonly t: DropTarget; readonly d: number } | null = null;
  for (const t of targets) {
    if (!inside(t.rect, x, y, slop)) continue;
    const dx = Math.max(t.rect.x - x, 0, x - (t.rect.x + t.rect.w));
    const dy = Math.max(t.rect.y - y, 0, y - (t.rect.y + t.rect.h));
    const d = Math.hypot(dx, dy);
    if (best === null || d < best.d) best = { t, d };
  }
  return best?.t ?? null;
}

/** The name of the target a point drops on (`targetUnder`). */
export const dropUnder = (targets: readonly DropTarget[], x: number, y: number, slop = SLOP): string | null => targetUnder(targets, x, y, slop)?.name ?? null;

/** The design box element and its scale on the window. */
function appBox(): { readonly left: number; readonly top: number; readonly scale: number } | null {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-region=app]");
  if (app === null) return null;
  const a = app.getBoundingClientRect();
  return { left: a.left, top: a.top, scale: app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth };
}

/** The pointer's position in design pixels. */
export function designPoint(clientX: number, clientY: number): { readonly x: number; readonly y: number } {
  const b = appBox();
  return b === null ? { x: clientX, y: clientY } : { x: (clientX - b.left) / b.scale, y: (clientY - b.top) / b.scale };
}

/** An element's box in design pixels (none without a page or element). */
export function designRect(el: EventTarget | null): Rect {
  if (!(typeof Element !== "undefined" && el instanceof Element)) return { x: 0, y: 0, w: 0, h: 0 };
  const r = el.getBoundingClientRect();
  const a = designPoint(r.left, r.top);
  const b = designPoint(r.right, r.bottom);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}

/** The part of `el` that the boxes it scrolls in leave in sight, in client pixels, or null where they leave none. */
function inSight(el: HTMLElement): { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number } | null {
  let { left, top, right, bottom } = el.getBoundingClientRect();
  for (let up = el.parentElement; up !== null; up = up.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(up);
    if (overflowX === "visible" && overflowY === "visible") continue;
    const r = up.getBoundingClientRect();
    left = Math.max(left, r.left);
    top = Math.max(top, r.top);
    right = Math.min(right, r.right);
    bottom = Math.min(bottom, r.bottom);
  }
  return right > left && bottom > top ? { left, top, right, bottom } : null;
}

/**
 * Every `data-drop` element on the page, where it stands in design pixels: the part of it in sight, so a card let go
 * beside a shelf that scrolls never lands on a target the shelf hides there (Delve's trader on a phone, 2026-12-22).
 */
export function targetsOnPage(): DropTarget[] {
  if (typeof document === "undefined") return [];
  const b = appBox() ?? { left: 0, top: 0, scale: 1 };
  return [...document.querySelectorAll<HTMLElement>("[data-drop]")].flatMap((el) => {
    const r = inSight(el);
    return r === null ? [] : [{ name: el.dataset["drop"]!, rect: { x: (r.left - b.left) / b.scale, y: (r.top - b.top) / b.scale, w: (r.right - r.left) / b.scale, h: (r.bottom - r.top) / b.scale } }];
  });
}

/**
 * A drag after the window changed size (ask T7-drag-resize, the second game's slice, 2026-12-09: at 1024 the ghost kept
 * its 1440 size, 120 px over 96 px cards; at 1920 it stood 220 px from the pointer until the mouse moved): drawn at the
 * size the lifted card has now (`card`, its box in its place), held at the same share of it as it was grabbed, under
 * the pointer's design point now (`p`). Pure.
 */
export function refit(s: DragState, card: { readonly w: number; readonly h: number }, p: { readonly x: number; readonly y: number }): DragState {
  const w = card.w > 0 ? card.w : s.w;
  const h = card.h > 0 ? card.h : s.h;
  const grab = { x: s.w > 0 ? (s.grab.x / s.w) * w : s.grab.x, y: s.h > 0 ? (s.grab.y / s.h) * h : s.grab.y };
  return { ...s, x: p.x, y: p.y, grab, w, h };
}

/** The size the page draws a held card at where it is held (DragLayer `sizeAt`); with `above`, it hangs whole that far over the pointer. */
export type HeldSize = { readonly w: number; readonly h: number; readonly above?: number };

/** A held card as the page draws it: at the size it has there, held at the same share of it, or about its own middle where that decides its place (`DragState.mid`), else as it was lifted. Pure. */
export function drawnAt(s: DragState, size: HeldSize | null): DragState {
  if (size === null) return s;
  const fit = refit(s, size, s);
  if (size.above !== undefined) return { ...fit, grab: { x: size.w / 2, y: size.h + size.above } };
  return s.mid !== undefined ? { ...fit, grab: { x: s.grab.x + (fit.w - s.w) / 2, y: s.grab.y + (fit.h - s.h) / 2 } } : fit;
}

/**
 * Where the middle of a held card is, as it is drawn (`drawnAt`): what decides its place, never the spot it was taken at
 * (asked for so of every game, 2026-12-24). One that hangs over a finger is across the page where it is drawn, and as high
 * as the finger. Pure.
 */
export function middleOf(s: DragState, size: HeldSize | null): { readonly x: number; readonly y: number } {
  const d = drawnAt(s, size);
  return { x: d.x - d.grab.x + d.w / 2, y: size?.above === undefined ? d.y - d.grab.y + d.h / 2 : d.y };
}

/** A card in the air, which lies in no place. */
const IN_AIR = "[data-drag-ghost], [data-drag-back], [data-fx]";

/** The lifted card in its place, by its uid and zone (page.ts `data-card-uid`, `data-card-zone`), never its ghost. */
function cardInPlace(uid: number, from: string): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return [...document.querySelectorAll<HTMLElement>(`[data-card-uid="${uid}"]`)].find((el) => el.getAttribute("data-card-zone") === from && el.closest(IN_AIR) === null) ?? null;
}

/** Where the lifted card's place stands, at the card's own size however the hand turns it; null where the page has it no more. */
function placeOf(s: Pick<DragState, "uid" | "from">): Rect | null {
  const el = cardInPlace(s.uid, s.from);
  if (el === null) return null;
  const r = designRect(el);
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
}

/** A card dropped where nothing takes it, flying back from where it was let go. `refused`: it was let go on a place, which did not take it. */
export type DragBack = { readonly uid: number; readonly from: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly id: number; readonly refused: boolean; /** How long it takes, and how large it begins, of `w` by `h`. */ readonly ms: number; readonly begins: number; /** Its place, where it lands: a game shows the card there again once `getBack` holds it no more. */ readonly home: Rect | null };

/** How long a card takes to spring back. */
export const BACK_MS = 180;

/** Where the cards lie that are not in the hand, by uid: each where it is drawn on the page itself. */
export function cardsOut(): ReadonlyMap<number, Rect> {
  const lying = [...document.querySelectorAll<HTMLElement>('[data-card-uid][data-card-zone]:not([data-card-zone="hand"])')].filter((el) => el.closest(IN_AIR) === null);
  return new Map(lying.map((el) => [Number(el.dataset["cardUid"]), designRect(el)]));
}

/** The parts of a press that is for another card than the one it came down on, for `startDrag`: a click it was meant as goes to that card where it lies. */
export const pressFor = ({ button, isPrimary, pointerId, pointerType, clientX, clientY, timeStamp }: PointerEvent): Parameters<typeof startDrag>[0]["event"] => ({ button, isPrimary, pointerId, pointerType, clientX, clientY, timeStamp, target: null });

/** The click a press on a card was meant as, on what it went down on, or on the card in its place where that has left the page meanwhile; the browser's own, wherever it lands, is swallowed. */
function clickCard(uid: number, from: string, pressed: EventTarget | null, at: Pick<PointerEvent, "clientX" | "clientY">): void {
  // Once the page has the card back in its place.
  queueMicrotask(() => {
    const on = (pressed as Partial<Element> | null)?.isConnected === true ? pressed : cardInPlace(uid, from);
    if (on !== null) clickFor(on, at);
    swallowReleaseClick();
  });
}

/** The drag in progress, as a tiny store React reads (DragLayer.tsx draws it). */
export class DragStore {
  private state: DragState | null = null;
  private back: DragBack | null = null;
  private backs = 0;
  private laid: DragState | null = null;
  /** How far over where the pointer holds it the card is drawn (DragLayer.tsx `foot`). */
  private hung = 0;
  private stands: Rect | null = null;
  private readonly listeners = new Set<() => void>();
  /** How large the page draws the held card where it is held, handed in by the layer that draws it (DragLayer): a card that leaves from there leaves at that size. */
  sizeAt: ((held: DragState) => HeldSize | null) | null = null;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  get = (): DragState | null => this.state;

  /** Where a held card is drawn. */
  private drawn(s: DragState): Rect {
    const d = drawnAt(s, this.sizeAt?.(s) ?? null);
    return { x: d.x - d.grab.x, y: d.y - d.grab.y - this.hung, w: d.w, h: d.h };
  }

  getBack = (): DragBack | null => this.back;

  /** Where the held card is seen while it is aimed from its place (AimLayer.tsx), and is let go from; null while it goes with the pointer. */
  standsAt = (at: Rect | null): void => void (this.stands = at);

  /**
   * Where the pointer let this card go, as large as it was drawn there, in the drop that is being answered, or has it now
   * where a press plays it (`carry`); one that was aimed, from where it stands; null for any other card and at any other
   * time. Regression (a game's builder, 2026-12-24): a card drawn small over the board sprang up to a hand card's size as
   * it was let go, before it went off.
   */
  letGo = (uid: number): Rect | null => {
    const s = this.laid ?? (this.state?.carried === true ? this.state : null);
    return s?.uid === uid ? (this.stands ?? this.drawn(s)) : null;
  };

  /** Told by what draws it. */
  hangs(over: number): void {
    this.hung = over;
  }

  /** Asks what a drop does, with where it was known to what it sets off (`letGo`). */
  drop(held: DragState, ask: () => DropResult): DropResult {
    this.laid = held;
    try {
      return ask();
    } finally {
      this.laid = null;
    }
  }

  set(s: DragState | null): void {
    if (this.state === null) this.stands = null;
    this.state = s;
    for (const fn of [...this.listeners]) fn();
  }

  /** The card let go at `s` springs back to its place, from the size it was drawn at there, and is gone when it lands. One that was aimed never left it. */
  springBack(s: DragState, refused = false): void {
    if (s.aims === true) return;
    const at = this.drawn(s);
    this.fly({ uid: s.uid, from: s.from, x: at.x + (at.w - s.w) / 2, y: at.y + (at.h - s.h) / 2, w: s.w, h: s.h, refused, ms: BACK_MS, begins: at.w / s.w, home: placeOf(s) });
  }

  /** A card that lay at `lay` and is in the hand now goes home from there, as large as it lay. False where the hand has it not. */
  comesHome(uid: number, lay: Rect, ms: number): boolean {
    const home = placeOf({ uid, from: "hand" });
    if (home === null) return false;
    const { w, h } = home;
    this.fly({ uid, from: "hand", x: lay.x + (lay.w - w) / 2, y: lay.y + (lay.h - h) / 2, w, h, refused: false, ms, begins: Math.min(1, lay.w / w), home });
    return true;
  }

  private fly(way: Omit<DragBack, "id">): void {
    const back = { ...way, id: ++this.backs };
    this.back = back;
    for (const fn of [...this.listeners]) fn();
    setTimeout(() => {
      if (this.back?.id !== back.id) return;
      this.back = null;
      for (const fn of [...this.listeners]) fn();
    }, back.ms);
  }
}

/** The page's one drag. */
export const drags = new DragStore();

/** The drags under way, each its own way to be taken away (`cancelDrags`). */
const live = new Set<() => void>();

/**
 * Takes every drag under way away, as a lost pointer does: a card lifted springs back and nothing is dropped. A layer
 * opened over the page mid-drag calls it (the in-game wiki, wiki/Layer.tsx), so no drop lands on the page under it.
 */
export function cancelDrags(): void {
  for (const c of [...live]) c();
}

/**
 * The page a press was held on has gone, or something lies over it now: a card in the air is put down, and the release still
 * to come presses nothing on the page that came. Regression (a player, 2026-12-23): a card dragged as the last foe fell was
 * still in the air over the reward, and could be dropped there.
 */
export function putDown(): void {
  if (drags.get() !== null) swallowReleaseClick();
  cancelDrags();
}

/** The part of an element that scrolls along which the hand's slide reads and writes. */
export type Row = Pick<HTMLElement, "scrollLeft" | "scrollWidth" | "clientWidth">;

/**
 * The hand's row a finger's press may slide: the nearest box round the pressed card, inside the hand's zone, that scrolls
 * along and holds more than it shows. Null for a hand that fits, and for a press that is no card of the hand's.
 *
 * Regression (a hand of ten on a phone, 2026-12-23): a finger's press lands on whatever a card is drawn with, an SVG as
 * often as not, and that is no `HTMLElement`: the row was not found, and could not be slid at all.
 */
export function handRow(target: EventTarget | null): HTMLElement | null {
  if (typeof Element === "undefined" || !(target instanceof Element)) return null;
  const zone = target.closest<HTMLElement>('[data-zone="hand"]');
  for (let el: Element | null = target; zone !== null && el !== null && zone.contains(el); el = el.parentElement)
    if (el.scrollWidth - el.clientWidth > 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return el as HTMLElement;
  return null;
}

/** Whether a finger moved by `dx`, `dy` slides the row: it goes along rather than up or down, and the row has more to show that way. Pure. */
export function slides(row: Row, dx: number, dy: number): boolean {
  if (Math.abs(dx) <= Math.abs(dy)) return false;
  return dx > 0 ? row.scrollLeft > 0.5 : row.scrollLeft < row.scrollWidth - row.clientWidth - 0.5;
}

/** What a point of the page is on: the place, and where that stands. */
type Lands = Required<Pick<DragState, "over" | "on">>;
const NOWHERE: Lands = { over: null, on: null };

/** What stands under a point for a card lifted from `from`, by where the targets were last measured: over the hand it was lifted from, nothing (`home`: over the hand for any card). */
function landing(from: string, home = false, near?: Parameters<typeof startDrag>[0]["near"]): { readonly measure: () => void; readonly inHand: (p: { readonly x: number; readonly y: number }) => boolean; readonly over: (p: { readonly x: number; readonly y: number }) => Lands } {
  let targets: DropTarget[] = [];
  let hand: Rect | null = null;
  const inHand = (p: { readonly x: number; readonly y: number }): boolean => hand !== null && inside(hand, p.x, p.y, 0);
  return {
    inHand,
    measure: () => {
      targets = targetsOnPage();
      if (from === "hand" || home) hand = designRect(document.querySelector('[data-zone="hand"]'));
    },
    over: (p) => {
      const t = inHand(p) ? null : (targetUnder(targets, p.x, p.y, from === "hand" ? SEAM : SLOP) ?? near?.(targets, p, hand) ?? null);
      return { over: t?.name ?? null, on: t?.rect ?? null };
    },
  };
}

/**
 * A card taken up by a click goes with the mouse as a dragged one does, with no button held (asked for so of the Beast,
 * 2026-12-23: a card that only rose in its place was not known to be in the hand), until what this gives is called; `back`:
 * it springs back to its place. The page keeps which card is up, and its own controls take the press that plays it: the
 * card lets every press through. `onLost`: something opened over the page took it away (`cancelDrags`).
 */
export function carry(opts: { readonly uid: number; readonly from: string; readonly card: Rect; readonly at: { readonly clientX: number; readonly clientY: number }; readonly onLost: () => void; /** As a drag's (`startDrag`). */ readonly over?: (x: number, y: number) => string | null; readonly aims?: boolean; readonly store?: DragStore }): (back: boolean) => void {
  if (typeof window === "undefined") return () => undefined;
  const store = opts.store ?? drags;
  const { x, y, w, h } = opts.card;
  let client = { x: opts.at.clientX, y: opts.at.clientY };
  const start = designPoint(client.x, client.y);
  const grab = { x: start.x - x, y: start.y - y };
  const land = landing(opts.from);
  const follow = () => {
    // Another card is dragged meanwhile.
    if (store.get() !== null && store.get()!.carried !== true) return;
    const p = designPoint(client.x, client.y);
    store.set({ uid: opts.uid, from: opts.from, x: p.x, y: p.y, grab, w, h, carried: true, ...(opts.aims === true ? { aims: true } : {}), ...(opts.over === undefined ? land.over(p) : { over: opts.over(p.x, p.y), on: null }) });
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    client = { x: e.clientX, y: e.clientY };
    follow();
  };
  const resized = () => requestAnimationFrame(() => {
    if (!live.has(lost)) return;
    land.measure();
    follow();
  });
  const stop = (back: boolean) => {
    if (!live.delete(lost)) return;
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("resize", resized);
    const s = store.get();
    if (s?.carried !== true || s.uid !== opts.uid) return;
    store.set(null);
    if (back) store.springBack(s);
  };
  const lost = () => {
    stop(true);
    opts.onLost();
  };
  live.add(lost);
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("resize", resized);
  land.measure();
  follow();
  return stop;
}

/** What a drop did: the view took it (it sent an action or changed its local state), or nothing took it. */
export type DropResult = "taken" | "none";

/**
 * Starts watching a press on a card; it becomes a drag once it moves past the threshold. `blocked` says whether the
 * press is a skip now (a replay the player did not start), when nothing is picked up.
 */
export function startDrag(opts: {
  readonly uid: number;
  readonly from: string;
  /** The press; a drag begun some other way than by a press on the card (a finger that read it, ui/hand/finger.ts) gives its parts. */
  readonly event: Pick<PointerEvent, "button" | "isPrimary" | "pointerId" | "pointerType" | "clientX" | "clientY" | "target"> & Partial<Pick<PointerEvent, "timeStamp">>;
  /** The card's box in design pixels (`designRect` of the pressed card): its ghost is drawn at its size. */
  readonly card: Rect;
  readonly blocked: () => boolean;
  /** What the drop means: the view sends the action whose key its model holds for this card on this target. `held` is the drag as it was let go. */
  readonly onDrop: (uid: number, target: string | null, held: DragState) => DropResult;
  /** A drop on no target asks `onDrop` too, with null: a card lifted off a board goes back to the hand. */
  readonly away?: boolean;
  /** What is under a point of the page, in design px, in the place of the page's `data-drop` boxes: the card's own places. */
  readonly over?: (x: number, y: number) => string | null;
  /** A point on no target and not over the hand (`hand`, where it stands): the place near enough to take the card all the same, among the page's targets, or null. */
  readonly near?: (targets: readonly DropTarget[], point: { readonly x: number; readonly y: number }, hand: Rect | null) => DropTarget | null;
  /** Where a place that `over` names stands: a finger's arrow stays on it (`aims`). */
  readonly stands?: (over: string) => Rect | null;
  /** A card that can go nowhere: where a press would have lifted it this is asked in its place, once, and nothing is lifted. */
  readonly refuse?: (at: { readonly x: number; readonly y: number }) => void;
  /** The card lifted sprang back with nothing asked of `onDrop`: Escape, or a pointer taken away. */
  readonly onLost?: () => void;
  /** The card stays where it is and is aimed from there (`DragState.aims`). */
  readonly aims?: boolean;
  /**
   * The place is told by the card's own middle as the page draws it (`middleOf`), never by the spot it was taken at (the owner,
   * 2026-12-24, brief 5.148): held by its foot, a card lay over the table and was let go over nothing.
   */
  readonly middle?: boolean;
  readonly store?: DragStore;
}): void {
  const e = opts.event;
  const store = opts.store ?? drags;
  if (e.button !== 0 || e.isPrimary === false || opts.blocked()) return;
  const start = designPoint(e.clientX, e.clientY);
  const card = opts.card;
  const grab = { x: start.x - card.x, y: start.y - card.y };
  let dragging = false;
  /** The hand's row under a finger, where it holds more cards than it shows; and where it stood as the finger began to slide it. */
  const row = opts.from === "hand" && e.pointerType !== "mouse" ? handRow(e.target) : null;
  let slidFrom: number | null = null;
  const inRow = (ev: PointerEvent): boolean => {
    const r = row!.getBoundingClientRect();
    return ev.clientY >= r.top && ev.clientY <= r.bottom;
  };
  const { measure, inHand, over: landsOn } = landing(opts.from, opts.away, opts.near);
  /** Whether a card of the hand is still where it was (`CLICK`). */
  const near = (p: { x: number; y: number }): boolean => opts.from === "hand" && Math.hypot(p.x - start.x, p.y - start.y) < CLICK.near;
  const at = (p: { x: number; y: number }): ReturnType<typeof landsOn> => (opts.over === undefined ? landsOn(p) : { over: opts.over(p.x, p.y), on: null });
  /** The head of the arrow a finger aims by stands over it. */
  const up = opts.aims === true && e.pointerType === "touch" ? FINGER_UP : 0;
  /**
   * Where the pointer stands, and on what. Of a card that goes by its middle, what that is on. What a finger that aims is on itself comes first, as it does for a tap, and its
   * arrow's point goes no higher than that place, so it is always on what takes the card; over nothing, the finger may stand
   * under what its point is on. Over the hand it is over nothing at all.
   * Regressions (a player's look by finger, 2026-12-24): the point alone was asked, so a card let go with the finger on a
   * foe's head was laid on the carriage behind it; and one brought back to the hand struck the foe whose plate is over it.
   */
  const lands = (p: { x: number; y: number }, held: Pick<DragState, "grab" | "w" | "h"> = { grab, w: card.w, h: card.h }): { readonly x: number; readonly y: number } & Lands & Pick<DragState, "mid"> => {
    if (opts.middle === true) {
      const s: DragState = { uid: opts.uid, from: opts.from, ...p, grab: held.grab, w: held.w, h: held.h, over: null, mid: p }, mid = middleOf(s, store.sizeAt?.(s) ?? null);
      return { ...p, ...(near(p) ? NOWHERE : at(mid)), mid };
    }
    if (up === 0) return { ...p, ...(near(p) ? NOWHERE : at(p)) };
    const head = { x: p.x, y: p.y - up };
    if (near(p) || inHand(p)) return { ...head, ...NOWHERE };
    const { over, on } = at(p);
    if (over === null) return { ...head, ...at(head) };
    const place = on ?? opts.stands?.(over) ?? null;
    return { x: p.x, y: place === null ? head.y : Math.max(head.y, Math.min(p.y, place.y + INSIDE)), over, on: place };
  };
  /** The pointer's last place on the window, which a resize leaves where it was. */
  let client = { x: e.clientX, y: e.clientY };
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    // The other button pressed while a mouse holds a card puts it back, as Escape does. Regression (a player's look,
    // 2026-12-22): it opened the words of what lay under the card, and the release played it there.
    if (dragging && ev.pointerType === "mouse" && (ev.buttons & RIGHT) !== 0) {
      swallowMenu();
      swallowReleaseClick();
      return cancel(new Event("lost"));
    }
    // The button came up outside the window, where no release reached the page: the card is not held any more.
    if (ev.pointerType === "mouse" && ev.buttons === 0) return cancel(new Event("lost"));
    client = { x: ev.clientX, y: ev.clientY };
    const p = designPoint(ev.clientX, ev.clientY);
    if (!dragging) {
      const [dx, dy] = [p.x - start.x, p.y - start.y];
      if (slidFrom === null) {
        if (Math.hypot(dx, dy) < THRESHOLD) return;
        // A card lifted, or a row slid, is no press to read: a finger's hold that opened its words is over, and one still
        // to come never comes (Tip.tsx `lifted`).
        tips.lifted(e.pointerId);
      }
      if (row !== null && inRow(ev) && (slidFrom !== null || slides(row, dx, dy))) {
        slidFrom ??= row.scrollLeft;
        row.scrollLeft = slidFrom - dx;
        return;
      }
      if (opts.refuse !== undefined) {
        stop();
        swallowReleaseClick();
        opts.refuse(p);
        return;
      }
      dragging = true;
      measure();
    }
    store.set({ uid: opts.uid, from: opts.from, grab, w: card.w, h: card.h, ...(opts.aims === true ? { aims: true } : {}), ...lands(p) });
  };
  // A new window size lays the page out again in the animation frame that reads it (app/viewport.ts), before this
  // one's: the box, the card in its place and the targets are read again here, and the ghost follows the pointer.
  let frame: number | null = null;
  const resized = () => {
    if (!dragging || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const s = store.get();
      if (!dragging || s === null) return;
      const el = cardInPlace(opts.uid, opts.from);
      measure();
      const p = designPoint(client.x, client.y);
      const next = refit(s, el === null ? s : { w: el.offsetWidth, h: el.offsetHeight }, p);
      store.set({ ...next, ...lands(p, next) });
    });
  };
  const stop = () => {
    live.delete(lost);
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", release, { capture: true });
    window.removeEventListener("pointercancel", cancel, { capture: true });
    window.removeEventListener("pointerdown", other, { capture: true });
    window.removeEventListener("keydown", escape, { capture: true });
    window.removeEventListener("blur", cancel);
    window.removeEventListener("orientationchange", cancel);
    window.removeEventListener("resize", resized);
    document.removeEventListener("visibilitychange", hidden);
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  const release = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    stop();
    const s = store.get();
    const point = designPoint(ev.clientX, ev.clientY);
    if (dragging) measure();
    store.set(null);
    // The row slid under the finger: its release picks no card up.
    if (!dragging && slidFrom !== null) swallowReleaseClick();
    // A mouse's press for another card than the one it came down on (`pressFor`): the browser would click that one, or none.
    if (!dragging && e.target === null && e.pointerType === "mouse") return clickCard(opts.uid, opts.from, null, ev);
    if (!dragging || s === null) return;
    if (e.timeStamp !== undefined && ev.timeStamp - e.timeStamp < CLICK.ms && near(point)) return clickCard(opts.uid, opts.from, e.target, ev);
    // A press that lifted the card is a drag, not a tap: the browser's click after a small one (a finger or a mouse let
    // go within its click slop) presses nothing, not the card it sprang back to. Regression (shell-touch verify,
    // 2026-12-19): a card lifted 7 px and let go sprang back, and its click picked it up too.
    swallowReleaseClick();
    const held: DragState = { ...s, ...lands(point, s) };
    if ((held.over === null && opts.away !== true) || opts.blocked() || store.drop(held, () => opts.onDrop(s.uid, held.over, held)) === "none") store.springBack(held, held.over !== null);
  };
  /** The drag is taken away: the card lifted springs back from where it is, and nothing is dropped. */
  const cancel = (event: Event) => {
    if ("pointerId" in event && event.pointerId !== e.pointerId) return;
    stop();
    const s = store.get();
    store.set(null);
    if (!dragging || s === null) return;
    store.springBack(s);
    opts.onLost?.();
  };
  const hidden = (event: Event) => {
    if (document.visibilityState === "hidden") cancel(event);
  };
  // A press of another pointer, while this one's release never came (a finger lifted off the glass's edge, a pointer
  // the browser lost): this drag is over.
  const other = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId && ev.isPrimary) cancel(new Event("lost"));
  };
  const lost = () => cancel(new Event("lost"));
  // Escape lets go of the card held, and of nothing else the page would close by it.
  const escape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !dragging) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    swallowReleaseClick();
    cancel(event);
  };
  live.add(lost);
  // A finger's press is held to the card it pressed (a mouse's is not: its hover tooltips over the page stay as they were).
  if (e.pointerType !== "mouse" && typeof Element !== "undefined" && e.target instanceof Element) {
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows (a script's event): its moves still come to the window.
    }
  }
  // On the window, in its capture: nothing on the page under the pointer can keep its moves and release from the drag.
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerup", release, { capture: true });
  window.addEventListener("pointercancel", cancel, { capture: true });
  window.addEventListener("pointerdown", other, { capture: true });
  window.addEventListener("keydown", escape, { capture: true });
  window.addEventListener("blur", cancel);
  window.addEventListener("orientationchange", cancel);
  window.addEventListener("resize", resized);
  document.addEventListener("visibilitychange", hidden);
}
