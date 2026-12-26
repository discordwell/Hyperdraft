// Dragging a card (SPEC §6.1 item 3, §6.3): pick a card up (`data-card-uid`) and every drop target on the page
// (`data-drop`, by the game's name for it) can take it. Dropping asks the game's view what the drop means (`onDrop`),
// which sends the action whose key it reads from its model, through the one input path; a drop nothing takes springs
// the card back. A press that never moves 6 px is a click and goes to the element under it; so is a quick one on a card of
// the hand that is let go near where it went down (`CLICK`).
//
// What is held goes by its own middle and never by the spot it was taken at (the owner, 2026-12-24, brief 5.148, for every
// game in which something is carried: "Where it is put is decided by its own middle, never by the spot at which it was
// taken. It can be taken by any part of it that is drawn."). From the moment it is lifted, what is drawn and what says the
// place are one point, `DragState.x` and `y`, however large it is drawn there. A place it nearly reaches takes it too, the
// nearest first (`reachOf`). A target that has to be pointed at all the same says so (`data-drop-by="pointer"`).
//
// One line more (the owner's rule, with 602 of 2026-12-24): the open ground is everywhere else and never wins over a place.
// In this order, as the page shows it before the hand lets go and as the drop does it: the place its middle is on; with its
// middle on none, the one that takes it under the pointer itself; only then the open ground (`TABLE`, by its name in every
// game). In the shared hand (hand/plays.ts `spotUnder`) the pointer has the slip past a place's edge that the middle has, and
// with the pointer on a full place the card goes home, not to the ground beside it: the full one says why.
// Regression (2026-12-24): a card gripped near its corner was let go with the mouse on a lit carriage and its middle over the
// ground, and was played on the ground, in 5 of 14 drags.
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

import type { Point, Rect } from "../game.ts";
import { tips } from "./Tip.tsx";
import { clickFor, swallowReleaseClick } from "./click.ts";
import { TABLE } from "./hand/plays.ts";
import { cancelDrags, swallowMenu, underWay, untilTakenAway } from "./taken-away.ts";

export { cancelDrags };

/** A place a card may be dropped: its name (page.ts `data-drop`) and where it stands, in design pixels. */
export type DropTarget = { readonly name: string; readonly rect: Rect; /** It is the pointer that has to be over it, and not the middle of what is held (page.ts `data-drop-by`). */ readonly by?: "pointer" };

export type DragState = {
  readonly uid: number;
  /** The zone it was picked up from (page.ts `data-card-zone`). */
  readonly from: string;
  /**
   * The point that says which place it is over, in design pixels: its own middle, wherever on it it was taken; the arrow's
   * point of one that is aimed from where it lies; the pointer of one a click took up (`carry`), which comes to its middle.
   */
  readonly x: number;
  readonly y: number;
  /** From its upper left corner to that point: it is drawn at `x - grab.x`, `y - grab.y` (`heldAt`). */
  readonly grab: { readonly x: number; readonly y: number };
  /** Where the pointer is, in design pixels: for what is said to whoever holds it. */
  readonly at?: Point;
  /** The size of the card lifted, in design pixels: its ghost is drawn at it (a bench card two slots wide, a hand card). */
  readonly w: number;
  readonly h: number;
  /** The drop target it is over, or null. */
  readonly over: string | null;
  /** Where that target stands, so a card wider than one place can go by where it lies on it. */
  readonly on?: Rect | null;
  /** Taken up by a click, it goes with the mouse with no button held (`carry`). */
  readonly carried?: true;
  /** It stays where it was taken up, and an arrow goes from there to the pointer (AimLayer.tsx): nothing of it flies home. */
  readonly aims?: true;
};

/** How far past a target's edge a drop still lands on it, and how far a press moves before it is a drag. */
export const SLOP = 24;
/** The same for a card of the hand over a place the pointer has to be on, which only a deliberate drop lands: the line between two targets side by side is no place of its own. */
export const SEAM = 4;
const THRESHOLD = 6;
/** The least there is over what is held: room for the corner its tilt lifts. */
export const HELD_TOP = 6;

/**
 * Where what is held is drawn, at the size the state gives it: its top never goes over the page's, where its name is.
 * Regression (the Beast's phone page, 712 by 300, 2026-12-22): a small card rides over the finger, and dragged up to a
 * thing it went out of the window by its name.
 */
export const heldAt = (s: Pick<DragState, "x" | "y" | "grab" | "w" | "h">): Rect => ({ x: s.x - s.grab.x, y: Math.max(HELD_TOP, s.y - s.grab.y), w: s.w, h: s.h });
/** The middle of a box: of what is held, what says which place it is over. */
export const middleOf = (r: Rect): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
/**
 * What is held is let go where it was, over no place, as long as the pointer is no further than `near` design px from
 * where it went down: it has to be taken somewhere to be played (the owner, 2026-12-12: "I need to drag it fully to make it
 * clear that I want to play"). Something laid down whose own place says what a drop there is (`away`) is over that. A press on
 * a card of the hand shorter than `ms` that ends there is the click it was meant as. Regressions
 * (2026-12-23): a mouse still going as it clicked lifted the card and dropped it, and nothing was picked up; and a card
 * raised over its row stands over the table, where a click on its head that slipped 8 px played it. (2026-12-24): on a phone
 * the end of her line lies beside the first of them, and a press there that slipped 8 px landed it and ended the turn.
 */
export const CLICK = { ms: 200, near: 24 } as const;
/** How far over a finger that aims a card its arrow's point stands, in design px: what it is aimed at is seen, not the finger on it. */
export const FINGER_UP = 56;
/** How far inside the upper edge of the place its finger is on that point stays. */
const INSIDE = 12;

function inside(r: Rect, x: number, y: number, slop: number): boolean {
  return x >= r.x - slop && x <= r.x + r.w + slop && y >= r.y - slop && y <= r.y + r.h + slop;
}

/** Whether the pointer, in client pixels, has left the window: there is no place out there, however near one is, and what is let go goes home (2026-12-24). */
const outside = (p: Point): boolean => p.x < 0 || p.y < 0 || p.x > window.innerWidth || p.y > window.innerHeight;

/**
 * How far past its edge a place takes what is held: half of its shorter side, about as far as its own edge reaches, so that
 * a near miss counts (2026-12-24). A place the pointer has to be on keeps to its edge.
 */
export const reachOf = (held: Pick<DragState, "w" | "h">): number => Math.max(SLOP, Math.min(held.w, held.h) / 2);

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
    return r === null ? [] : [{ name: el.dataset["drop"]!, ...(el.dataset["dropBy"] === "pointer" ? { by: "pointer" as const } : {}), rect: { x: (r.left - b.left) / b.scale, y: (r.top - b.top) / b.scale, w: (r.right - r.left) / b.scale, h: (r.bottom - r.top) / b.scale } }];
  });
}

/** How large what is held was lifted, and where on it it was taken. */
export type Grip = { readonly w: number; readonly h: number; readonly taken: Point };

/**
 * A grip after the window changed size (ask T7-drag-resize, the second game's slice, 2026-12-09: at 1024 the ghost kept
 * its 1440 size, 120 px over 96 px cards; at 1920 it stood 220 px from the pointer until the mouse moved): as large as the
 * lifted card is now (`card`, its box in its place), and taken at the same share of it. Pure.
 */
export function refit(g: Grip, card: { readonly w: number; readonly h: number }): Grip {
  if (!(card.w > 0 && card.h > 0)) return g;
  return { w: card.w, h: card.h, taken: { x: g.w > 0 ? (g.taken.x / g.w) * card.w : g.taken.x, y: g.h > 0 ? (g.taken.y / g.h) * card.h : g.taken.y } };
}

/**
 * Where the pointer has to be for what it holds to lie over `to`: as far from there as it is now from what says the place. One
 * that hangs clear of a finger lies where the finger is as well, so there the finger only comes to the same height; and a
 * place that goes by the pointer takes the pointer itself.
 */
export function pointerFor(s: DragState, to: Point): Point {
  if (targetsOnPage().some((t) => t.by === "pointer" && inside(t.rect, to.x, to.y, 0))) return to;
  const at = s.at ?? s, { y, h } = heldAt(s);
  return { x: to.x + at.x - s.x, y: s.aims !== true && at.y > y + h ? to.y : to.y + at.y - s.y };
}

/** The size the page draws a held card at where it is held (DragLayer `sizeAt`); with `above`, it hangs whole that far over its own middle, and `beside` puts it so far to the right of it. */
export type HeldSize = { readonly w: number; readonly h: number; readonly above?: number; readonly beside?: number };

/** A held card as the page draws it: at the size it has there, about the middle that says what it is on, else as it was lifted. Pure. */
export function drawnAt(s: DragState, size: HeldSize | null): DragState {
  if (size === null) return s;
  const mid = middleOf(heldAt(s)), top = size.above === undefined ? mid.y - size.h / 2 : mid.y - size.above - size.h;
  return { ...s, grab: { x: s.x - mid.x - (size.beside ?? 0) + size.w / 2, y: s.y - top }, w: size.w, h: size.h };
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
    const at = heldAt(drawnAt(s, this.sizeAt?.(s) ?? null));
    return { ...at, y: at.y - this.hung };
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

/** What of a drag says where what is held is. */
type Held = Pick<DragState, "x" | "y" | "grab" | "w" | "h" | "aims"> & { readonly at: Point };
type Landed = Required<Pick<DragState, "over" | "on">>;
const NOWHERE: Landed = { over: null, on: null };

/**
 * What a card lifted from `from` is over, by where the targets were last measured: over the hand it was lifted from, nothing
 * (`home`: over the hand for any card). `inHand`: whether a point is over that hand. `low`: the height of the finger under a
 * card that hangs clear of it, whose place is there where it is on none itself. `slop`: how far past its edge a place takes it.
 */
function landing(from: string, home = false, { near, takes }: Pick<Parameters<typeof startDrag>[0], "near" | "takes"> = {}): { readonly measure: () => void; readonly inHand: (p: Point) => boolean; readonly over: (held: Held, slop: number, low?: number | null) => Landed } {
  let targets: readonly DropTarget[] = [], places: readonly DropTarget[] = [], pointed: readonly DropTarget[] = [];
  let hand: Rect | null = null;
  const inHand = (p: Point): boolean => hand !== null && inside(hand, p.x, p.y, 0);
  return {
    inHand,
    measure: () => {
      const all = targetsOnPage().filter((t) => takes === undefined || takes(t.name));
      [targets, pointed] = [all.filter((t) => t.by !== "pointer"), all.filter((t) => t.by === "pointer")];
      places = targets.filter((t) => t.name !== TABLE);
      if (from === "hand" || home) hand = designRect(document.querySelector('[data-zone="hand"]'));
    },
    over: (held, slop, low = null) => {
      const by = (p: Point, on: readonly DropTarget[], within: number): DropTarget | null => (inHand(p) ? null : targetUnder(on, p.x, p.y, within));
      const mid = { x: held.x, y: held.y }, under = low === null ? null : { x: held.x, y: low };
      const on = (which: readonly DropTarget[]): DropTarget | null => by(mid, which, 0) ?? (under === null ? null : by(under, which, 0));
      // Where a drag does not say what takes it (`takes`), the pointer may be on a place that would send it back.
      const t = by(held.at, pointed, SEAM) ?? on(places) ?? (takes === undefined || inHand(mid) ? null : by(held.at, places, 0)) ?? on(targets) ?? by(mid, targets, slop) ?? (under === null ? null : by(under, targets, slop)) ?? (inHand(mid) ? null : (near?.(targets, mid, hand) ?? null));
      return t === null ? NOWHERE : { over: t.name, on: t.rect };
    },
  };
}

/** Ends a card's going with the mouse (`carry`). `back`: it flies home from there; `refused`: a press there was on a place that did not take it. */
export type Carried = (back: boolean, refused?: boolean) => void;

/** How far the mouse goes till a card a click took up has come to it by its middle, in design px. */
const COMES = 110;
/** The mouse's other button as it goes down (`PointerEvent.button`). */
const RIGHT_DOWN = 2;

/**
 * A card taken up by a click goes with the mouse as a dragged one does, with no button held (asked for so of the Beast,
 * 2026-12-23: a card that only rose in its place was not known to be in the hand), until what this gives is called; `back`:
 * it springs back to its place. The page keeps which card is up, and its own controls take the press that plays it: the
 * card lets every press through. So here it is the pointer that says the place, and as it goes the card comes to it by its
 * own middle: what is drawn, what is lit and what a press plays are one place. `aims`, `over`: as a drag's (`startDrag`).
 * `onLost`: it was taken away, by something opened over the page (`cancelDrags`), the mouse's other button, a window that lost
 * the focus or a hidden page, as one a button holds is (taken-away.ts). Escape puts down what the page has up, and so this.
 */
export function carry(opts: { readonly uid: number; readonly from: string; readonly card: Rect; readonly at: { readonly clientX: number; readonly clientY: number }; readonly onLost: () => void } & Pick<Parameters<typeof startDrag>[0], "over" | "aims" | "store">): Carried {
  if (typeof window === "undefined") return () => undefined;
  const store = opts.store ?? drags;
  const { x, y, w, h } = opts.card;
  let client = { x: opts.at.clientX, y: opts.at.clientY };
  const start = designPoint(client.x, client.y);
  const taken = { x: start.x - x, y: start.y - y };
  let far = 0;
  const land = landing(opts.from);
  const follow = () => {
    // Another card is dragged meanwhile.
    if (store.get() !== null && store.get()!.carried !== true) return;
    const p = designPoint(client.x, client.y);
    far = Math.max(far, Math.min(1, Math.hypot(p.x - start.x, p.y - start.y) / COMES));
    const come = opts.aims === true ? 0 : far, reach = opts.from === "hand" ? SEAM : SLOP;
    const held: Held = { ...p, grab: { x: taken.x + (w / 2 - taken.x) * come, y: taken.y + (h / 2 - taken.y) * come }, w, h, at: p, ...(opts.aims === true ? { aims: true } : {}) };
    store.set({ uid: opts.uid, from: opts.from, ...held, carried: true, ...(opts.over === undefined ? land.over(held, reach) : { over: opts.over(p.x, p.y, null, reach, p), on: null }) });
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    client = { x: e.clientX, y: e.clientY };
    follow();
  };
  const resized = () => requestAnimationFrame(() => {
    if (!underWay.has(lost)) return;
    land.measure();
    follow();
  });
  const other = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== RIGHT_DOWN) return;
    // Nothing under it explains itself by that press.
    e.stopPropagation();
    swallowMenu();
    lost();
  };
  const hidden = () => {
    if (document.visibilityState === "hidden") lost();
  };
  const stop: Carried = (back, refused = false) => {
    if (!underWay.delete(lost)) return;
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerdown", other, { capture: true });
    window.removeEventListener("resize", resized);
    window.removeEventListener("blur", lost);
    document.removeEventListener("visibilitychange", hidden);
    const s = store.get();
    if (s?.carried !== true || s.uid !== opts.uid) return;
    store.set(null);
    if (back) store.springBack(s, refused);
  };
  const lost = () => {
    stop(true);
    opts.onLost();
  };
  underWay.add(lost);
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerdown", other, { capture: true });
  window.addEventListener("resize", resized);
  window.addEventListener("blur", lost);
  document.addEventListener("visibilitychange", hidden);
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
  /** Which of the page's places take it. One that does not is no place for it: what is held goes home from there, or to one near by that does. Absent: `onDrop` alone says so, and the pointer alone says no place. */
  readonly takes?: (target: string) => boolean;
  /**
   * What its middle is over, in design px, in the place of the page's `data-drop` boxes: the card's own places. `low`: the
   * height of the finger under a card that hangs clear of it, else null; one that is on none of them by its middle is on
   * the one there. `reach`: how far past its edge a place takes it (`reachOf`; an arrow's point keeps to `SEAM`). `pointer`:
   * where the mouse or the finger is, which says the place before the open ground does.
   */
  readonly over?: (x: number, y: number, low: number | null, reach: number, pointer: Point) => string | null;
  /** Over no target, with its middle at a point that is not over the hand (`hand`, where it stands): the place near enough to take the card all the same, among the page's targets, or null. */
  readonly near?: (targets: readonly DropTarget[], point: { readonly x: number; readonly y: number }, hand: Rect | null) => DropTarget | null;
  /** Where a place that `over` names stands: a finger's arrow stays on it (`aims`). */
  readonly stands?: (over: string) => Rect | null;
  /** A card that can go nowhere: where a press would have lifted it this is asked in its place, once, and nothing is lifted. */
  readonly refuse?: (at: { readonly x: number; readonly y: number }) => void;
  /** The card lifted sprang back with nothing asked of `onDrop`: Escape, or a pointer taken away. */
  readonly onLost?: () => void;
  /** The card stays where it is and is aimed from there (`DragState.aims`). */
  readonly aims?: boolean;
  /** Whether one that is aimed goes with the pointer all the same where that is now (`at`; `start`: where it came down), along the row it is laid anew in; `was`: whether it did at the last move. */
  readonly along?: (at: Point, start: Point, was: boolean) => boolean;
  /**
   * It is in the air from here on, at this move: the one by which a finger that read the hand left the row. Regression
   * (2026-12-24): it was drawn there at the finger's next move only, and one that had gone to its foe in a single move and
   * let go played nothing.
   */
  readonly now?: PointerEvent;
  readonly store?: DragStore;
}): void {
  const e = opts.event;
  const store = opts.store ?? drags;
  if (e.button !== 0 || e.isPrimary === false || opts.blocked()) return;
  const start = designPoint(e.clientX, e.clientY);
  let grip: Grip = { w: opts.card.w, h: opts.card.h, taken: { x: start.x - opts.card.x, y: start.y - opts.card.y } };
  /** It hangs clear of the finger that has it, which so hides none of it: it is in the hand for as long as the finger is. */
  const clear = opts.aims !== true && !inside(opts.card, start.x, start.y, 0);
  let dragging = false;
  /** The hand's row under a finger, where it holds more cards than it shows; and where it stood as the finger began to slide it. */
  const row = opts.from === "hand" && e.pointerType !== "mouse" ? handRow(e.target) : null;
  let slidFrom: number | null = null;
  const inRow = (ev: PointerEvent): boolean => {
    const r = row!.getBoundingClientRect();
    return ev.clientY >= r.top && ev.clientY <= r.bottom;
  };
  const { measure, inHand, over: landsOn } = landing(opts.from, opts.away, opts);
  /** Whether it is still where it was (`CLICK`). */
  const near = (p: Point): boolean => Math.hypot(p.x - start.x, p.y - start.y) < CLICK.near;
  /** Whether it is aimed with the pointer at `p`, and does not go along its row. */
  let along = false;
  const aimed = (p: Point): boolean => opts.aims === true && !(along = opts.along?.(p, start, along) ?? false);
  /** The head of the arrow a finger aims by stands over it. */
  const up = opts.aims === true && e.pointerType === "touch" ? FINGER_UP : 0;
  /** It, held with the pointer at `p`: from its lifting on by its own middle; or its arrow there. */
  const heldBy = (p: Point): Held => {
    const { w, h, taken } = grip;
    if (aimed(p)) return { x: p.x, y: p.y - up, grab: taken, w, h, aims: true, at: p };
    return { x: p.x - taken.x + w / 2, y: Math.max(HELD_TOP, p.y - taken.y) + h / 2, grab: { x: w / 2, y: h / 2 }, w, h, at: p };
  };
  const on = (held: Held): Landed => {
    const reach = held.aims === true ? (opts.from === "hand" ? SEAM : SLOP) : reachOf(held), low = clear ? held.at.y : null;
    return opts.over === undefined ? landsOn(held, reach, low) : { over: opts.over(held.x, held.y, low, reach, held.at), on: null };
  };
  /**
   * It, held with the pointer at `p`, and what it is over. What a finger that aims is on itself comes first, as it does for a
   * tap, and its arrow's point goes no higher than that place, so it is always on what takes the card; over nothing, the finger
   * may stand under what its point is on. Over the hand it is over nothing at all.
   * Regressions (a player's look by finger, 2026-12-24): the point alone was asked, so a card let go with the finger on a
   * foe's head was laid on the carriage behind it; and one brought back to the hand struck the foe whose plate is over it.
   */
  const lands = (p: Point): Held & Landed => {
    const held = heldBy(p);
    if (outside(client) || ((opts.from === "hand" || opts.away !== true) && near(p)) || ((clear || up > 0) && inHand(p))) return { ...held, ...NOWHERE };
    if (up === 0 || held.aims !== true) return { ...held, ...on(held) };
    const finger = on({ ...held, ...p });
    if (finger.over === null) return { ...held, ...on(held) };
    const place = finger.on ?? opts.stands?.(finger.over) ?? null;
    return { ...held, y: place === null ? held.y : Math.max(held.y, Math.min(p.y, place.y + INSIDE)), over: finger.over, on: place };
  };
  /** The pointer's last place on the window, which a resize leaves where it was. */
  let client = { x: e.clientX, y: e.clientY };
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    client = { x: ev.clientX, y: ev.clientY };
    const p = designPoint(ev.clientX, ev.clientY);
    if (!dragging) {
      const [dx, dy] = [p.x - start.x, p.y - start.y];
      if (slidFrom === null) {
        if (Math.hypot(dx, dy) < THRESHOLD && ev !== opts.now) return;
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
    store.set({ uid: opts.uid, from: opts.from, ...lands(p) });
  };
  // A new window size lays the page out again in the animation frame that reads it (app/viewport.ts), before this
  // one's: the box, the card in its place and the targets are read again here, and the card held follows the pointer, held at
  // the same share of its new size.
  let frame: number | null = null;
  const resized = () => {
    if (!dragging || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (!dragging || store.get() === null) return;
      const el = cardInPlace(opts.uid, opts.from);
      if (el !== null) grip = refit(grip, { w: el.offsetWidth, h: el.offsetHeight });
      measure();
      store.set({ uid: opts.uid, from: opts.from, ...lands(designPoint(client.x, client.y)) });
    });
  };
  const stop = () => {
    away();
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", release, { capture: true });
    window.removeEventListener("resize", resized);
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  const release = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    client = { x: ev.clientX, y: ev.clientY };
    // Not even what may be let go anywhere is let go out there.
    if (dragging && outside(client)) {
      swallowReleaseClick();
      return lost();
    }
    stop();
    // A press that lifted nothing leaves what goes with the mouse to its click (`carry`).
    const s = dragging ? store.get() : null;
    const point = designPoint(ev.clientX, ev.clientY);
    if (dragging) {
      measure();
      store.set(null);
    }
    // The row slid under the finger: its release picks no card up.
    if (!dragging && slidFrom !== null) swallowReleaseClick();
    // A mouse's press for another card than the one it came down on (`pressFor`): the browser would click that one, or none.
    if (!dragging && e.target === null && e.pointerType === "mouse") return clickCard(opts.uid, opts.from, null, ev);
    if (!dragging || s === null) return;
    if (opts.from === "hand" && e.timeStamp !== undefined && ev.timeStamp - e.timeStamp < CLICK.ms && near(point)) return clickCard(opts.uid, opts.from, e.target, ev);
    // A press that lifted the card is a drag, not a tap: the browser's click after a small one (a finger or a mouse let
    // go within its click slop) presses nothing, not the card it sprang back to. Regression (shell-touch verify,
    // 2026-12-19): a card lifted 7 px and let go sprang back, and its click picked it up too.
    swallowReleaseClick();
    const held: DragState = { ...s, ...lands(point) };
    if ((held.over === null && opts.away !== true) || opts.blocked() || store.drop(held, () => opts.onDrop(s.uid, held.over, held)) === "none") store.springBack(held, held.over !== null);
  };
  /** The drag is taken away: the card lifted springs back from where it is, and nothing is dropped. */
  const lost = () => {
    stop();
    if (!dragging) return;
    const s = store.get();
    store.set(null);
    if (s === null) return;
    store.springBack(s);
    opts.onLost?.();
  };
  const away = untilTakenAway({ pointerId: e.pointerId, held: () => dragging, lost });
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
  window.addEventListener("resize", resized);
  if (opts.now !== undefined) move(opts.now);
}
