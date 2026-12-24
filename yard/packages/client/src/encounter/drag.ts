// Dragging a card (SPEC §6.1 item 3, §6.3): pick a card up from the hand or
// the clip and two destinations light at once, the stage labelled PLAY and
// the clip with the case band labelled SPEND. Dropping decides through the
// same store calls as the buttons: a play presses the one legal key it names,
// a spend stages the card. A press that never moves 6 px is a click, and a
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
// finger is captured to it, and a drag the browser or the page takes away (a
// turned phone, a hidden page, a lost pointer) springs back and drops nothing.
// The shell's ui/drag.ts does the same for its games.

import type { CardUid, EnemyUid, StepKey } from "@yard/core";
import type { Store } from "../shared/app/store.ts";
import { sound } from "../audio/door.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import type { EncounterModel, PlayOption } from "./model.ts";
import { tips } from "../shared/ui/Tip.tsx";
import { cannotPlay } from "./why.ts";
import { aimed, answerKey, answerTakes, answersHim } from "./answer.ts";
import { openSteps } from "./beats.ts";
import { optionalTakes, stepTakes } from "./optional.ts";
import { paced } from "../shared/app/pace.ts";

/** Where a dragged card would go: played, into the pitch tray, there with the optional step first (CaseBand.tsx), or to the enemy whose move it answers, on his slot (AnswerSlot.tsx) or on him: the move of this turn, or (`ahead`) the one he shows for the next. */
export type Zone = "play" | "spend" | "optional" | "answer" | "ahead";

/** Whether a card let go there stops somebody. */
export const stopsHim = (zone: Zone | null | undefined): zone is "answer" | "ahead" => zone === "answer" || zone === "ahead";

export type DragState = {
  readonly uid: CardUid;
  readonly from: "hand" | "clip";
  /** The pointer, in design pixels. */
  readonly x: number;
  readonly y: number;
  /** Where on the card, at its own size, it was grabbed, so the card does not jump to the pointer. */
  readonly grab: { readonly x: number; readonly y: number };
  /** How large it was drawn as it was taken. */
  readonly k: number;
  readonly zone: Zone | null;
  /** The enemy under the pointer that the card can be played on, or whose answer slot it is over. */
  readonly target: number | null;
  /** The open step under the pointer that takes the card: let go there, it goes to that one of two. */
  readonly step?: StepKey | null;
};

export const SLOP = 24;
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

/**
 * What lies under a point while dragging: a target enemy (its plate, sprite slot or the stretch its chips stand in, with
 * slop), someone in the picture who is not in the fight, the stage, or the case. An aimed card dropped on a bystander
 * or a waiting figure goes back to where it came from (ui-v2 D15: "a card dropped on them springs back"), even when it
 * has one target it would otherwise play on. A card with no target plays wherever it is dropped on the stage, whoever
 * stands under the pointer (screen look 1, defect 5: Case File dropped over waiting Big Sal sprang back), but on a man
 * who waits for its symbol: there it is his answer. Regression (a player, 2026-12-23): it was played as Block.
 */
export function hitTest(m: EncounterModel, options: readonly PlayOption[], x: number, y: number, card: CardUid | null = null): { readonly zone: Zone | null; readonly target: number | null } {
  const l = m.layout;
  if (inside(l.hand, x, y) || l.handCards.some((card) => inside(card, x, y + AIM_LIFT))) return { zone: null, target: null };
  const targets = new Set(options.flatMap((o) => (o.target === null ? [] : [o.target])));
  for (let i = 0; i < m.pv.enemies.length; i++) {
    const uid = m.pv.enemies[i]!.uid;
    // This turn's move before the next one's, where it would stop either.
    const answers: Zone | null = card === null ? null : answersHim(m, uid, card) ? "answer" : answersHim(m, uid, card, true) ? "ahead" : null;
    if (!targets.has(uid) && answers === null) continue;
    const c = l.chips[i];
    const chips = c === undefined ? undefined : { x: c.x, y: c.foot - CHIP_H * l.u, w: c.w, h: CHIP_H * l.u };
    for (const r of [l.enemyPlates[i], l.enemySlots[i], chips]) if (r !== undefined && inside(r, x, y, SLOP)) return { zone: answers ?? "play", target: uid };
  }
  for (const d of m.lying) if (targets.has(d.uid as EnemyUid) && (inside(d.plate, x, y, SLOP) || inside(d.slot, x, y, SLOP))) return { zone: "play", target: d.uid };
  if (inside(l.endTurn, x, y)) return { zone: null, target: null };
  if (inside(l.clip, x, y) || inside(l.caseBand, x, y)) return { zone: "spend", target: null };
  if (targets.size > 0 && m.extras.some((e) => inside(e.box, x, y))) return { zone: null, target: null };
  if (inside(l.stage, x, y)) return { zone: "play", target: null };
  return { zone: null, target: null };
}

/**
 * How near an answer slot or the optional step a card let go still lands in it, on the glass. A card that is aimed has a
 * wider way in where the slot takes it, for beside it the same card is a blow. Regression (a player, 2026-12-23): a Jab
 * meant for his boot slot hit him.
 */
const ANSWER_SLOP = 10;
const AIMED_SLOP = 26;

/** The places on the page that take a card, each marked with whose or which it is. */
const PLACES = "[data-answer-of], [data-control=optional-first], [data-step-key]";

/**
 * What a place takes of this card. One it does not fit takes nothing, and the card goes home from there: it is not thrown
 * at whoever the place stands beside, nor spent where it was not carried. Regression (a player, 2026-12-23): a Jab let go
 * on a mourner's lips slot in the Wake hit him for 6.
 */
export function placeTakes(m: EncounterModel, uid: CardUid, place: { readonly answerOf?: string | undefined; readonly answerLater?: string | undefined; readonly stepKey?: string | undefined }): { readonly zone: Zone | null; readonly target: number | null; readonly step?: StepKey } {
  const none = { zone: null, target: null };
  if (place.answerOf !== undefined) {
    const [target, ahead] = [Number(place.answerOf), place.answerLater !== undefined];
    return answerTakes(m, target, uid, ahead) ? { zone: ahead ? "ahead" : "answer", target } : none;
  }
  if (place.stepKey !== undefined) {
    const step = openSteps(m.enc.beats).find((s) => s.key === place.stepKey)?.key;
    return stepTakes(m, place.stepKey, uid) ? { zone: "spend", target: null, ...(step === undefined ? {} : { step }) } : none;
  }
  return optionalTakes(m, uid) ? { zone: "optional", target: null } : none;
}

/** What lies under a pointer at `client`, a place first: an answer slot stands in an enemy's row, inside the stretch that plays on him, and a step in the band, which stages. */
function under(m: EncounterModel, uid: CardUid, client: { readonly x: number; readonly y: number }): ReturnType<typeof placeTakes> {
  let best: { readonly takes: ReturnType<typeof placeTakes>; readonly far: number } | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(PLACES)) {
    const { answerOf, answerLater, stepKey } = el.dataset;
    const r = el.getBoundingClientRect();
    const box = { x: r.left, y: r.top, w: r.width, h: r.height };
    if (!inside(box, client.x, client.y, stepKey === undefined ? AIMED_SLOP : 0)) continue;
    const takes = placeTakes(m, uid, { answerOf, answerLater, stepKey });
    if (stepKey === undefined && !(stopsHim(takes.zone) && aimed(m, uid)) && !inside(box, client.x, client.y, ANSWER_SLOP)) continue;
    // Of two slots side by side, the nearer.
    const far = Math.hypot(client.x - r.left - r.width / 2, client.y - r.top - r.height / 2);
    if (best === null || far < best.far) best = { takes, far };
  }
  if (best !== null) return best.takes;
  const p = designPoint(client.x, client.y);
  return hitTest(m, m.playsOf(uid), p.x, p.y, uid);
}

/** How far an aimed card stands lifted out of its place (ui-v2-additions section 1: "it lifts 14 pixels"), at u = 1. */
export const AIM_LIFT = 16;

/**
 * Where a dragged card stands while it is aimed over the stage (ui-v2-additions section 1; screen look 1, defect 6):
 * lifted out of its own place, the aim line running from it to the pointer or the target, so the card never stands
 * over the target's plate, bar or chips. Null while it follows the pointer: a card with no target, or one carried to
 * the case or the clip. `home` is the card's place in the hand, or its spend slot.
 */
export function parkedAt(m: EncounterModel, s: DragState, options: readonly PlayOption[], spend: readonly CardUid[], hand: ReadonlyMap<CardUid, Rect>): Rect | null {
  if (s.zone === "spend" || s.zone === "optional" || !options.some((o) => o.target !== null) || !inside(m.layout.stage, s.x, s.y)) return null;
  const home = s.from === "hand" ? hand.get(s.uid) : m.layout.clipSlots[spend.indexOf(s.uid)];
  return home === undefined ? null : { ...home, y: home.y - AIM_LIFT * m.layout.u };
}

/** A card dropped where nothing takes it, or that cannot go there now, flying back from where it was let go (ui-v2 D15: "a card dropped on them springs back"). */
export type DragBack = { readonly uid: CardUid; readonly from: "hand" | "clip"; readonly x: number; readonly y: number; readonly id: number; /** As it was let go. */ readonly drawn: DrawnCard | null };

/** A carried card as it is drawn: its box unturned, how it leans, and the spot it is held by. */
export type DrawnCard = { readonly r: Rect; readonly rot: number; readonly k: number; readonly grab: { readonly x: number; readonly y: number } };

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

  /** The card the last press on the hand met on its symbols: lifted by them, it lights the slot they would go into (SpendClip.tsx). */
  bySymbols: CardUid | null = null;

  /** The pointer goes down on the card `uid`: until it is let go, a click is this card's or nobody's. */
  press(uid: CardUid, inPlace: boolean, onSymbols = false): void {
    this.pressed = inPlace ? uid : null;
    this.bySymbols = onSymbols ? uid : null;
  }

  /** Another card is lifted, or none: only the one pressed on its symbols lights a slot, and only until it lies down. */
  lifted(uid: number | null): void {
    if (this.bySymbols !== uid) this.bySymbols = null;
  }

  /** It is let go, and the click that comes of it is over. */
  released(): void {
    this.pressed = undefined;
  }

  /**
   * Whether a click on the card `uid` is meant for it. Regression (played through on a loaded machine, 2026-12-23, "Rye
   * for Low Blow"): the hand closed up between the press and the release, or a card slid in under the pointer, and the
   * card beside the one pressed was played.
   */
  meant(uid: CardUid): boolean {
    return !this.swallowClick && (this.pressed === undefined || this.pressed === uid);
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  get = (): DragState | null => this.state;

  getBack = (): DragBack | null => this.back;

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

  set(s: DragState | null): void {
    this.heard(s);
    this.state = s;
    for (const fn of this.listeners) fn();
  }

  /** The card moving through the air, and the place it would go lighting under it. */
  private heard(s: DragState | null): void {
    const was = this.state;
    if (s === null || was === null || s.uid !== was.uid) {
      this.swept = 0;
      return;
    }
    if (s.zone !== null && (s.zone !== was.zone || s.target !== was.target || s.step !== was.step)) sound("aim");
    this.swept += Math.hypot(s.x - was.x, s.y - was.y);
    if (this.swept < SWEEP) return;
    this.swept = 0;
    sound("carry");
  }

  /** The card let go at `s` springs back to its place, and is gone when it lands. */
  springBack(s: DragState): void {
    const ms = paced(BACK_MS);
    sound("back", { inMs: ms * 0.7 });
    const back = { uid: s.uid, from: s.from, x: s.x - s.grab.x, y: s.y - s.grab.y, id: ++this.backs, drawn: this.drawn };
    this.back = back;
    for (const fn of this.listeners) fn();
    setTimeout(() => {
      if (this.back?.id !== back.id) return;
      this.back = null;
      for (const fn of this.listeners) fn();
    }, ms + 40);
  }
}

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
 * "aim" (two or more targets and none under the card), "refused" with the
 * reason shown, "returned" when a card dragged out of its spend slot is in the
 * hand again, or "none" when the card went back.
 */
export function drop(store: Store, m: EncounterModel, s: DragState): "played" | "staged" | "aim" | "refused" | "returned" | "none" {
  if (s.zone === null) return s.from === "clip" ? takenOut(store, s.uid) : "none";
  if (s.zone === "spend" || s.zone === "optional") {
    if (s.zone === "optional") store.stageOptional(s.uid);
    else if (s.from === "clip" && s.step == null) return "none";
    else store.stage(s.uid, s.step ?? null);
    return store.getSnapshot().staging.spend.includes(s.uid) ? "staged" : "refused";
  }
  if (stopsHim(s.zone)) {
    if (s.from === "clip") store.unstage(s.uid);
    return store.press(answerKey(s.target!, s.uid, s.zone === "ahead")) === null ? "played" : "refused";
  }
  const options = m.playsOf(s.uid);
  const face = m.faceOf(s.uid);
  if (options.length === 0) {
    if (s.from === "clip") return takenOut(store, s.uid);
    store.refuse(cannotPlay(face !== null && "why" in face ? face : null));
    return "refused";
  }
  let key: string | null = null;
  if (s.target !== null) key = options.find((o) => o.target === s.target)?.key ?? null;
  else if (options.length === 1) key = options[0]!.key;
  if (key === null) {
    if (s.from === "clip") store.unstage(s.uid);
    store.aim(s.uid);
    store.setStatus("Pick a target.");
    return "aim";
  }
  if (s.from === "clip") store.unstage(s.uid);
  return store.press(key) === null ? "played" : "refused";
}

/** Regression (a player, 2026-12-23): a pitched card dragged out of its slot sprang back into it. */
function takenOut(store: Store, uid: CardUid): "returned" {
  store.unstage(uid);
  return "returned";
}

/** Lifts a card to be spent, or lays it down again: a press on the slot that lights spends it. */
export function liftToSpend(store: Store, uid: CardUid): void {
  dragOf(store).bySymbols = uid;
  store.select(uid);
}

/** The pointer goes down on a card of the hand, on the part `on` of it. One still sliding or flying to its place takes no press: false. */
export function pressCard(store: Store, uid: CardUid, card: Element, arriving: boolean, on: EventTarget | null = null): boolean {
  const slides = (card.closest(".enc-hand-card")?.getAnimations?.() ?? []).some((a) => "transitionProperty" in a && a.transitionProperty === "left");
  const drag = dragOf(store);
  drag.press(uid, !arriving && !slides, typeof Element !== "undefined" && on instanceof Element && on.closest(".enc-band") !== null);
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

/** Starts watching a press on a card; it becomes a drag once it moves past the threshold. `cardRect`: as large as it is carried; `shown`: as it is drawn, up in its place or narrower in a full hand. */
export function startPress(store: Store, model: () => EncounterModel | null, uid: CardUid, from: "hand" | "clip", e: PointerEvent, cardRect: Rect, shown: Rect = cardRect): void {
  if (e.button !== 0 || e.isPrimary === false || store.interceptsInput()) return;
  const dragStore = dragOf(store);
  const start = designPoint(e.clientX, e.clientY);
  const k = shown.h / cardRect.h;
  const grab = { x: ((start.x - shown.x) * cardRect.w) / shown.w, y: (start.y - shown.y) / k };
  let dragging = false;
  /** Whether the card stood up already as it was pressed: a click puts it down again. */
  const wasUp = store.getSnapshot().selected === uid;
  /** The pointer's last place on the window, which a resize leaves where it was. */
  let client = { x: e.clientX, y: e.clientY };
  const follow = (p: { readonly x: number; readonly y: number }) => {
    const m = model();
    if (m === null) return;
    const hit = under(m, uid, client);
    dragStore.set({ uid, from, x: p.x, y: p.y, grab, k, zone: hit.zone, target: hit.target, step: hit.step ?? null });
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
      cancel(new Event("turned"));
      return;
    }
    if (!dragging || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (dragging && dragStore.get() !== null) follow(designPoint(client.x, client.y));
    });
  };
  const stop = () => {
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", up, { capture: true });
    window.removeEventListener("pointercancel", cancel, { capture: true });
    window.removeEventListener("pointerdown", other, { capture: true });
    window.removeEventListener("blur", cancel);
    window.removeEventListener("orientationchange", cancel);
    window.removeEventListener("resize", resized);
    document.removeEventListener("visibilitychange", hidden);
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
    const released: DragState = { ...s, ...point, step: null, ...under(m, uid, { x: ev.clientX, y: ev.clientY }) };
    const went = drop(store, m, released);
    if (went !== "played") dragStore.caught(null);
    if (went === "none" || (went === "refused" && from === "hand")) dragStore.springBack(released);
  };
  /** The drag is taken away (a turned phone, a hidden page, a lost pointer): the card springs back, nothing drops. */
  const cancel = (event: Event) => {
    if ("pointerId" in event && event.pointerId !== e.pointerId) return;
    stop();
    const s = dragStore.get();
    dragStore.set(null);
    if (dragging && s !== null) dragStore.springBack(s);
  };
  const hidden = (event: Event) => {
    if (document.visibilityState === "hidden") cancel(event);
  };
  // A press of another pointer, while this one's release never came (a finger lifted off the glass's edge): over.
  const other = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId && ev.isPrimary) cancel(new Event("lost"));
  };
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
  window.addEventListener("pointercancel", cancel, { capture: true });
  window.addEventListener("pointerdown", other, { capture: true });
  window.addEventListener("blur", cancel);
  window.addEventListener("orientationchange", cancel);
  window.addEventListener("resize", resized);
  document.addEventListener("visibilitychange", hidden);
}
