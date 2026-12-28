// Dragging a card (SPEC §6.1 item 3, §6.3): pick a card up from the hand or
// the clip and every place that takes it is marked at once (places.ts), it
// comes under the pointer with its middle, and it lies in whichever of them it
// is over. Let go there it goes through the same store calls as the buttons;
// let go anywhere else it goes home. A press that never moves 6 px is a click, and a
// click only ever lifts a card, wherever on it it lands: it never plays or
// spends it (the owner of every game, 2026-12-12). A card of the hand pressed
// by a hand still moving is lifted as by a click (`clicked`), and neither
// played, spent nor sprung back.
//
// Positions are in design pixels: the app box is scaled to the window, so a
// pointer's client position is divided back by the box's scale.
//
// By touch (DESIGN 1.1 rule 3): a card a finger presses takes no pan
// (`touch-action: none`, styles.ts `.enc-hand-card`, the clip's cards), the
// finger is captured to it, and a drag that is taken away (Escape, the mouse's
// other button, a turned phone, a hidden page, a lost pointer) springs back and
// drops nothing: the shell's one rule for its games and this one (ui/taken-away.ts).

import type { CardUid, EnemyUid } from "@yard/core";
import type { Store } from "../shared/app/store.ts";
import { sound } from "../audio/door.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";
import { CARRIED } from "./carry.ts";
import { tips } from "../shared/ui/Tip.tsx";
import { STAND_MS, STILL_PX } from "../shared/ui/aim.ts";
import { untilTakenAway } from "../../../shell/src/ui/taken-away.ts";
import { cannotPlay } from "./why.ts";
import { answerKey } from "./answer.ts";
import type { Goes, Held, Places, Refused, Zone } from "./places.ts";
import { NOWHERE, ROOM, SLOT, aimedIn, boxAt, bribeAt, manAt, nowKey, placesOf, stepAt, stopsHim } from "./places.ts";
import { paced } from "../shared/app/pace.ts";

export type Point = { readonly x: number; readonly y: number };

/** The card in the air. Its middle is under the pointer, so where he points is where it lies, whatever part of it he took. */
export type DragState = Held & {
  readonly from: "hand" | "clip";
  /** Its middle, in design pixels. */
  readonly x: number;
  readonly y: number;
  /** Where it was drawn as it was taken, and where it goes back to. */
  readonly took: Rect;
  readonly home: Rect;
  readonly zone: Zone | null;
  /** The enemy it is over that it can be played on, or whose move it would stop. */
  readonly target: number | null;
};

const THRESHOLD = 6;
/** A press that is over within so many milliseconds, no further than so many design pixels from where it began, is a click, though it moved. */
const CLICK = { ms: 200, px: 24 };
/** SPEC §6.8: END TURN ignores input for 250 ms after any drop. */
export const DROP_QUIET_MS = 250;

function inside(r: Rect, x: number, y: number, slop = 0): boolean {
  return x >= r.x - slop && x <= r.x + r.w + slop && y >= r.y - slop && y <= r.y + r.h + slop;
}

/** Whether a press that moved past the threshold was a click all the same: the hand was still going as it pressed. */
function clicked(down: PointerEvent, up: PointerEvent, from: { readonly x: number; readonly y: number }): boolean {
  const to = designPoint(up.clientX, up.clientY);
  return up.timeStamp - down.timeStamp < CLICK.ms && Math.hypot(to.x - from.x, to.y - from.y) <= CLICK.px;
}

/** The pointer's position in design pixels. */
export function designPoint(clientX: number, clientY: number): { x: number; y: number } {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-region=app]");
  if (app === null) return { x: clientX, y: clientY };
  const a = app.getBoundingClientRect();
  const scale = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  return { x: (clientX - a.left) / scale, y: (clientY - a.top) / scale };
}

/** Where something on the page is drawn, in design pixels. */
export function drawnRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  const [a, b] = [designPoint(r.left, r.top), designPoint(r.right, r.bottom)];
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}

/** How far a point lies from a box, in or on it 0. */
const beside = (r: Rect, x: number, y: number): number => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));

/** How far beside a place a card let go is still caught by it: half the card as it is carried. */
export const reachOf = (m: EncounterModel): number => (m.layout.card.w * CARRIED.away) / 2;

/** A place on the page that takes the card, and the box it is drawn in. */
type Spotted = { readonly goes: Goes; readonly r: Rect };

/**
 * Which of its places a card goes to with its middle at this point: the one it lies on, a man (his plate, his figure or
 * the stretch his chips stand in), the slots or the room; and on none of them the nearest within `reach`. Everywhere
 * else, over the hand, END TURN and whoever would refuse it, none: let go there it goes home. `page`: the boxes and
 * steps that take it. Regression (2026-12-24): a blow let go beside the only man there hit him, however far away.
 */
export function hitTest(m: EncounterModel, places: Places, x: number, y: number, reach = reachOf(m), page: readonly Spotted[] = []): Goes | typeof NOWHERE | Refused {
  const l = m.layout;
  if (inside(l.hand, x, y) || l.handCards.some((card) => inside(card, x, y + UP * l.u)) || inside(l.endTurn, x, y)) return NOWHERE;
  const men: { readonly goes: Goes | undefined; readonly middle: number; readonly far: number }[] = [];
  const man = (uid: number, middle: number, rects: readonly (Rect | undefined)[]) =>
    men.push({ goes: places.get(manAt(uid))?.goes, middle: Math.abs(x - middle), far: Math.min(...rects.flatMap((r) => (r === undefined ? [] : [beside(r, x, y)]))) });
  m.pv.enemies.forEach((e, i) => {
    const c = l.chips[i];
    man(e.uid, l.enemyFeet[i]?.x ?? 0, [l.enemyPlates[i], l.enemySlots[i], c === undefined ? undefined : { x: c.x, y: c.foot - CHIP_H * l.u, w: c.w, h: CHIP_H * l.u }]);
  });
  for (const d of m.lying) man(d.uid, d.feet.x, [d.plate, d.slot]);
  const on = men.filter((he) => he.far === 0).sort((a, b) => a.middle - b.middle);
  const his = on.find((he) => he.goes !== undefined)?.goes;
  if (his !== undefined) return his;
  const [slot, room] = [places.get(SLOT)?.goes, places.get(ROOM)?.goes];
  // Regression (somebody new by thumb, 2026-12-25): a Hangover let go on the slots flew home without a word.
  if (inside(l.clip, x, y)) return slot ?? { ...NOWHERE, no: SLOT };
  if (room !== undefined && inside(l.stage, x, y)) return room;
  // Over a man's head and above the room's frame, a card for the room goes to it as it does beside him.
  if (on.length > 0 && room === undefined) return NOWHERE;
  const near = [
    ...page.map(({ goes, r }) => ({ goes, far: beside(r, x, y), middle: 0 })),
    ...men,
    { goes: slot, far: beside(l.clip, x, y), middle: 0 },
    { goes: room, far: beside(l.stage, x, y), middle: 0 },
  ].filter((p) => p.goes !== undefined && p.far <= reach);
  return near.sort((a, b) => a.far - b.far || a.middle - b.middle)[0]?.goes ?? NOWHERE;
}

/**
 * How near a box or a step a card let go lands in it though it lies on somebody or in the room, on the glass. A blow has
 * a wider way into the box that takes it, for beside it the same card hits him. Regression (a player, 2026-12-23): a Jab meant for his boot slot hit him.
 */
const NEAR = { box: 10, blow: 26, step: 12 } as const;

/** The places on the page that take a card, each marked with whose or which it is. */
const PLACES = "[data-answer-of], [data-control=optional-first], [data-step-key]";

/**
 * What a place on the page takes of this card. One it does not fit takes nothing, and the card goes home from there: it is
 * not thrown at whoever the place stands beside, nor spent where it was not carried. Regression (a player, 2026-12-23): a
 * Jab let go on a mourner's lips slot in the Wake hit him for 6.
 */
function placeTakes(m: EncounterModel, places: Places, place: { readonly answerOf?: string | undefined; readonly answerLater?: string | undefined; readonly answerBribe?: string | undefined; readonly stepKey?: string | undefined }): Goes | typeof NOWHERE | Refused {
  if (place.answerOf !== undefined) return places.get(place.answerBribe !== undefined ? bribeAt(Number(place.answerOf)) : boxAt(Number(place.answerOf), place.answerLater !== undefined))?.goes ?? NOWHERE;
  const step = place.stepKey ?? m.enc.optional?.key;
  return step === undefined ? NOWHERE : (places.get(stepAt(step))?.goes ?? { ...NOWHERE, no: step });
}

/**
 * Which of its places the card goes to with its middle at `client` (window pixels), a box or a step first: they stand
 * before what is behind them. `near`: a card let go a little beside a place is caught by it; a raised one under the
 * mouse goes only to what it points at. Carried out of the window it goes home from there, however near a place is.
 */
export function under(m: EncounterModel, places: Places, client: Point, near = true): Goes | typeof NOWHERE | Refused {
  if (typeof window !== "undefined" && (client.x < 0 || client.y < 0 || client.x > window.innerWidth || client.y > window.innerHeight)) return NOWHERE;
  let best: { readonly takes: Goes | typeof NOWHERE | Refused; readonly far: number } | null = null;
  const page: Spotted[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(PLACES)) {
    const { answerOf, answerLater, answerBribe, stepKey } = el.dataset;
    const r = el.getBoundingClientRect();
    const takes = placeTakes(m, places, { answerOf, answerLater, answerBribe, stepKey });
    if (takes.zone !== null) page.push({ goes: takes, r: drawnRect(el) });
    const slop = !near ? 0 : stopsHim(takes.zone) && aimedIn(places) ? NEAR.blow : answerOf !== undefined ? NEAR.box : takes.zone === null ? 0 : NEAR.step;
    if (!inside({ x: r.left, y: r.top, w: r.width, h: r.height }, client.x, client.y, slop)) continue;
    // Of two side by side, the nearer.
    const far = Math.hypot(client.x - r.left - r.width / 2, client.y - r.top - r.height / 2);
    if (best === null || far < best.far) best = { takes, far };
  }
  if (best !== null) return best.takes;
  const p = designPoint(client.x, client.y);
  return hitTest(m, places, p.x, p.y, near ? reachOf(m) : 0, page);
}

/** How far a raised card stands lifted out of its place (ui-v2-additions section 1: "it lifts 14 pixels"), at u = 1. */
export const UP = 16;

/** A card dropped where nothing takes it, or that cannot go there now, flying back from where it was let go (ui-v2 D15: "a card dropped on them springs back"). */
export type DragBack = { readonly uid: CardUid; readonly from: "hand" | "clip"; readonly id: number; /** Its middle as it was let go. */ readonly x: number; readonly y: number; readonly drawn: DrawnCard | null; /** Where it was taken from. */ readonly home: Rect };

/** A carried card as it is drawn: its box unturned, how it leans, and how large it is against its own size. */
export type DrawnCard = { readonly r: Rect; readonly rot: number; readonly k: number };

/** How long a card takes to spring back. */
export const BACK_MS = 180;
/** A carried card's edge is heard through the air about so often, in design pixels. */
const SWEEP = 190;

/** The drag in progress, as a tiny store React reads. */
export class DragStore {
  private state: DragState | null = null;
  private back: DragBack | null = null;
  private backs = 0;
  /** How far the card has gone since its edge was last heard. */
  private swept = 0;
  private readonly listeners = new Set<() => void>();
  /** Where a raised card would go, pressed where the mouse points now. */
  private over: Held | null = null;
  /** The carried card as the page draws it now (DragLayer.tsx). */
  drawn: DrawnCard | null = null;
  /** The card let go over what takes it: it goes from there into his hand (fx/fx.ts `play`) and is not seen in its slot again. */
  private thrown: { readonly uid: CardUid; readonly drawn: DrawnCard } | null = null;
  /** Where each card of the clip lies there (design pixels): one taken back goes from there. */
  readonly clipped = new Map<CardUid, Rect>();
  private fell: { readonly uid: CardUid; readonly r: Rect } | null = null;
  /** The clock time of the last drop, for END TURN's quiet window. */
  lastDropAt = Number.NEGATIVE_INFINITY;
  /** A press that turned into a drag must not also click. */
  swallowClick = false;
  /** The card of the hand the pointer went down on; null where it went down on one still on its way to its place. */
  private pressed: CardUid | null | undefined;

  /** The pointer goes down on the card `uid`: until it is let go, a click is this card's or nobody's. */
  press(uid: CardUid, inPlace: boolean): void {
    this.pressed = inPlace ? uid : null;
  }

  /** It is let go, and the click that comes of it is over. */
  released(): void {
    this.pressed = undefined;
  }

  /** Whether a pointer is down on a card of the hand, or carries one: it is being lifted, sorted or taken somewhere, and nothing is shown meanwhile that is not about it. */
  busy(): boolean {
    return this.pressed !== undefined || this.state !== null;
  }

  /**
   * Whether a click on the card `uid` is meant for it. Regression (played through on a loaded machine, 2026-12-23, "Rye
   * for Low Blow"): the hand closed up between the press and the release, or a card slid in under the pointer, and the
   * card beside the one pressed was played.
   */
  meant(uid: CardUid): boolean {
    return !this.swallowClick && (this.pressed === undefined || this.pressed === uid);
  }

  /** Where and when a card was last chosen for an open choice. */
  private chose: { readonly x: number; readonly y: number; readonly at: number } | null = null;

  /**
   * Whether a click on the card `uid` chooses it for an open choice (`ON TOP`, `EXHAUST`): one meant for it, and not the
   * second of a double click, under which the hand has closed up. Regression (somebody who plays him, 2026-12-24): of
   * five cards to put on top, a card pressed twice took the one beside it too, unread.
   */
  chooses(uid: CardUid, e: { readonly clientX: number; readonly clientY: number; readonly timeStamp: number; readonly detail: number }): boolean {
    const was = this.chose;
    // A key's press has no place, and is one press.
    const again = e.detail > 0 && was !== null && e.timeStamp - was.at < STAND_MS && Math.hypot(e.clientX - was.x, e.clientY - was.y) < STILL_PX;
    if (!this.meant(uid) || again) return false;
    if (e.detail > 0) this.chose = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    return true;
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  get = (): DragState | null => this.state;

  getBack = (): DragBack | null => this.back;

  getOver = (): Held | null => this.over;

  /** A card is raised, and the mouse points at this one of its places, or at none. */
  points(o: Held | null): void {
    if (o === null ? this.over === null : this.over !== null && same(this.over, o)) return;
    if (o?.zone != null) sound("aim");
    this.over = o;
    for (const fn of this.listeners) fn();
  }

  /** Whether a card of the hand is in the air: carried, springing back, or let go and not yet gone from the hand. */
  holds(uid: CardUid): boolean {
    return this.state?.uid === uid || this.back?.uid === uid || this.thrown?.uid === uid;
  }

  throws(uid: CardUid): void {
    this.thrown = this.drawn === null ? null : { uid, drawn: this.drawn };
    this.fell = this.drawn === null ? null : { uid, r: this.drawn.r };
  }

  /** Where the card `uid` was let go just now, into the clip or out of it; null when it was pressed there. */
  letGoAt(uid: CardUid, now: number): Rect | null {
    return this.fell?.uid === uid && now - this.lastDropAt < 100 ? this.fell.r : null;
  }

  /** Where the card `uid` was let go, and the throw is over; null when it was not thrown. */
  caught(uid: CardUid | null): DrawnCard | null {
    const was = this.thrown;
    if (was === null) return null;
    this.thrown = null;
    for (const fn of this.listeners) fn();
    return was.uid === uid ? was.drawn : null;
  }

  /** The page is drawn again only as the card comes over another place; what follows the pointer reads it each frame (DragLayer.tsx). */
  set(s: DragState | null): void {
    this.heard(s);
    const was = this.state;
    this.state = s;
    if (s !== null && was !== null && same(s, was)) return;
    for (const fn of this.listeners) fn();
  }

  /** The card moving through the air, and the place it would go lighting under it. */
  private heard(s: DragState | null): void {
    const was = this.state;
    if (s === null || was === null || s.uid !== was.uid) {
      this.swept = 0;
      return;
    }
    if (s.zone !== null && !same(s, was)) sound("aim");
    this.swept += Math.hypot(s.x - was.x, s.y - was.y);
    if (this.swept < SWEEP) return;
    this.swept = 0;
    sound("carry");
  }

  /** The card let go at `s` springs back to its place, and is gone when it lands. */
  springBack(s: DragState): void {
    const ms = paced(BACK_MS);
    sound("back", { inMs: ms * 0.7 });
    const back = { uid: s.uid, from: s.from, x: s.x, y: s.y, id: ++this.backs, drawn: this.drawn, home: s.home };
    this.back = back;
    for (const fn of this.listeners) fn();
    setTimeout(() => {
      if (this.back?.id !== back.id) return;
      this.back = null;
      for (const fn of this.listeners) fn();
    }, ms + 40);
  }
}

/** Whether two things in hand would go to the same place. */
const same = (a: Held, b: Held): boolean => a.uid === b.uid && a.zone === b.zone && a.target === b.target && (a.step ?? null) === (b.step ?? null) && (a.deed ?? null) === (b.deed ?? null);

const drags = new WeakMap<Store, DragStore>();

export function dragOf(store: Store): DragStore {
  let d = drags.get(store);
  if (d === undefined) {
    d = new DragStore();
    drags.set(store, d);
  }
  return d;
}

/**
 * Carries out a drop. Returns what happened, for tests: "played", "staged",
 * "refused" with the reason shown, "returned" when a card dragged out of its
 * spend slot is in the hand again, or "none" when the card went back.
 */
export function drop(store: Store, m: EncounterModel, s: Pick<DragState, "uid" | "from" | "x" | "y" | "zone" | "target" | "step"> & { readonly no?: string }): "played" | "staged" | "refused" | "returned" | "none" {
  if (s.zone === null) {
    // The step it was let go on, or the slots, have no use for it, and shake their head (ui/No.tsx).
    if (s.no !== undefined) {
      store.refuse(null);
      return "none";
    }
    if (s.from === "clip") return takenOut(store, s.uid);
    // Carried out to be played, and it cannot be: the page says why as it goes home.
    if (m.playsOf(s.uid).length > 0 || !inside(m.layout.stage, s.x, s.y)) return "none";
    const face = m.faceOf(s.uid);
    store.refuse(cannotPlay(face !== null && "why" in face ? face : null));
    return "refused";
  }
  if (s.zone === "spend") {
    if (s.from === "clip" && s.step == null) return "none";
    store.stage(s.uid, s.step ?? null);
    return store.getSnapshot().staging.spend.includes(s.uid) ? "staged" : "refused";
  }
  const key = s.zone === "now" ? nowKey(s.uid, s.step ?? null, s.target) : stopsHim(s.zone) ? answerKey(s.target!, s.uid, s.zone === "ahead") : m.playsOf(s.uid).find((o) => o.target === s.target)?.key;
  if (key === undefined) return "none";
  if (s.from === "clip") store.unstage(s.uid);
  return store.press(key) === null ? "played" : "refused";
}

/**
 * A press in the room with the card `uid` raised: it goes where the marks say at that point, as one let go there does.
 * Regression (2026-12-24): a card that names nobody was played by a press on the man who waited for its symbol, though his
 * ring was lit as for his answer.
 */
export function pressedAt(store: Store, m: EncounterModel, uid: CardUid, client: Point): ReturnType<typeof drop> {
  return drop(store, m, { uid, from: "hand", ...designPoint(client.x, client.y), ...under(m, placesOf(store, m, uid), client, false) });
}

/** Regression (a player, 2026-12-23): a pitched card dragged out of its slot sprang back into it. */
function takenOut(store: Store, uid: CardUid): "returned" {
  store.unstage(uid);
  return "returned";
}

/** The pointer goes down on a card of the hand. One still sliding or flying to its place takes no press: false. */
export function pressCard(store: Store, uid: CardUid, card: Element, arriving: boolean): boolean {
  const slides = (card.closest(".enc-hand-card")?.getAnimations?.() ?? []).some((a) => "transitionProperty" in a && a.transitionProperty === "left");
  const drag = dragOf(store);
  drag.press(uid, !arriving && !slides);
  const over = () => {
    window.removeEventListener("pointerup", over, { capture: true });
    window.removeEventListener("pointercancel", over, { capture: true });
    // The click comes right after the release.
    setTimeout(() => drag.released(), 0);
  };
  window.addEventListener("pointerup", over, { capture: true });
  window.addEventListener("pointercancel", over, { capture: true });
  return !arriving && !slides;
}

/** Starts watching a press on a card, drawn at `took`; it becomes a drag once it moves past the threshold. `home`: where it lies when it is not raised. */
export function startPress(store: Store, model: () => EncounterModel | null, uid: CardUid, from: "hand" | "clip", e: PointerEvent, took: Rect, home: Rect = took): void {
  if (e.button !== 0 || e.isPrimary === false || store.interceptsInput()) return;
  const dragStore = dragOf(store);
  const start = designPoint(e.clientX, e.clientY);
  let dragging = false;
  /** Whether the card stood up already as it was pressed: a click puts it down again. */
  const wasUp = store.getSnapshot().selected === uid;
  /** The pointer's last place on the window, which a resize leaves where it was. */
  let client = { x: e.clientX, y: e.clientY };
  const follow = (p: { readonly x: number; readonly y: number }) => {
    const m = model();
    if (m === null) return;
    dragStore.set({ uid, from, x: p.x, y: p.y, took, home, ...under(m, placesOf(store, m, uid), client) });
  };
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    client = { x: ev.clientX, y: ev.clientY };
    const p = designPoint(ev.clientX, ev.clientY);
    if (!dragging) {
      if (Math.hypot(p.x - start.x, p.y - start.y) < THRESHOLD) return;
      dragging = true;
      // A card lifted is no press to read: a finger's hold that opened its words is over, and one still to come never
      // comes (Tip.tsx `lifted`; on a busy phone the hold's timer can run before the first move comes in).
      tips.lifted(e.pointerId);
      store.carries();
    }
    follow(p);
  };
  // A new window size lays the page out again before this frame: the card follows the pointer in the new layout. A
  // finger's card whose window turns between wide and tall is taken away, as on orientationchange, which WebKit need not
  // send with the resize (unit hermark-phone, verify r1: released under the turn ask, it played).
  let frame: number | null = null;
  const wide = typeof window === "undefined" ? true : window.innerWidth >= window.innerHeight;
  const resized = () => {
    if (e.pointerType !== "mouse" && window.innerWidth >= window.innerHeight !== wide) {
      lost();
      return;
    }
    if (!dragging || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (dragging && dragStore.get() !== null) follow(designPoint(client.x, client.y));
    });
  };
  const stop = () => {
    away();
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", up, { capture: true });
    window.removeEventListener("resize", resized);
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    stop();
    const s = dragStore.get();
    const click = dragging && from === "hand" && clicked(e, ev, start);
    if (dragging && !click) dragStore.throws(uid);
    dragStore.set(null);
    if (!dragging || s === null) return;
    // Let go over what lies open over the page (his deck or the map, come up by its key while he held the card): it goes back.
    if (store.getSnapshot().drawer !== null) return void dragStore.springBack(s);
    dragStore.swallowClick = true;
    setTimeout(() => (dragStore.swallowClick = false), 0);
    if (click) {
      if (!wasUp && !store.interceptsInput()) store.select(uid);
      return;
    }
    dragStore.lastDropAt = store.clock.now();
    const m = model();
    if (m === null || store.interceptsInput()) return void dragStore.caught(null);
    const point = designPoint(ev.clientX, ev.clientY);
    const released: DragState & { readonly no?: string } = { ...s, ...point, step: null, deed: null, ...under(m, placesOf(store, m, uid), { x: ev.clientX, y: ev.clientY }) };
    const went = drop(store, m, released);
    if (went !== "played") dragStore.caught(null);
    if (went === "none" || (went === "refused" && from === "hand")) dragStore.springBack(released);
  };
  /** The drag is taken away: the card springs back, nothing drops. */
  const lost = () => {
    stop();
    const s = dragStore.get();
    dragStore.set(null);
    if (dragging && s !== null) dragStore.springBack(s);
  };
  const away = untilTakenAway({ pointerId: e.pointerId, held: () => dragging, lost });
  // A finger's press is held to the card it pressed (a mouse's is not: its hover tooltips stay as they were).
  if (e.pointerType !== "mouse" && typeof Element !== "undefined" && e.target instanceof Element) {
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows (a script's event): its moves still come to the window.
    }
  }
  // On the window, in its capture: nothing on the page under the pointer can keep its moves and release from the drag.
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerup", up, { capture: true });
  window.addEventListener("resize", resized);
}
