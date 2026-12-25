// A press spends only what he saw under it (the owner's rule: a click or a tap never spends anything by accident). Pages
// here follow one another under one hand: the pictures between the acts, a fight's rewards, the office with somebody in
// it, the run's end. So what has just come into a page takes no press for a moment, and what has come up right where he
// last pressed waits until his hand has moved, or has rested long enough to have seen it. The clock of it is the shell's
// (shell/src/ui/settle.ts `Settling`). In a fight it is only the controls that move the game on: a card is played, and
// the man it goes to picked, as fast as he can. What waits is dim till it takes a press, and what stands lit takes the
// next one that begins on it, however many went before.
//
// Regression (a player of the whole run, 2026-12-22): the pictures between the acts went on by themselves, the office
// came up with its middle answer where he was clicking them on, and the click took it: a morning's one choice, unread.
//
// And what cannot be taken back takes no press until it stands where it is drawn, wherever his hand comes from, nor the
// click of a press made on something else. Regression (a player, 2026-12-23): he went for one answer of a morning while
// the page was still moving, and the one that slid under his hand was taken: 6 of his health for good.
//
// A hand that clicks on in one place is still going through the pages before: each of its presses begins the wait of what
// has come up there again, and puts out its light. And END TURN, come up under a mouse that has not moved since, waits
// for the mouse to go away and come to it, however long that is, and for the hand to be dealt. Regression (a player's
// first half hour, 2026-12-23): the mark that turns the opening's pictures lay where END TURN stands. Clicking them on
// at about one a second, his first turn on Hard was over before he had seen the room.
//
// A thing offered that is turned over before him is the one press that is kept: where his hand has gone to it since the
// page came, and it lay there, he meant it, and it is taken as soon as its face is up and it stands. Regression (a run on
// film, 2026-12-24): a card of the folder pressed in its first half second did nothing and said nothing, face down or
// just turned.
//
// And a press belongs to the page it began on: one made twice in one place, or once more because a slow page had not
// answered yet, is no press on what the first one brought there or laid bare, be it a button that only picks a thing up.
// Regression (a day off on a phone, 2026-12-25): the second of two taps on the lamp picked up the card that lay under it
// on the page the first had opened, and of two on PUT IT BACK the card that lay under that.

import { Settling } from "../../../../shell/src/ui/settle.ts";
import { paced, pageHeld } from "../app/pace.ts";

/** How long what has just come stands before it takes a press, in ms. */
export const SETTLE_MS = 500;
/** How long what came up under a hand that has not moved stands before that hand presses it: a click to go on, sent twice 1.4 seconds apart, sold a letter unread. */
export const STILL_MS = 2000;
/** How far the hand goes, in window px, before it has moved. */
export const STILL_PX = 40;
/** How long a choice has stood in one place before it takes a press, in ms: sooner, he pressed what he had seen there before. */
export const STAND_MS = 250;
/** How long a thing that is turned over before him has lain in one place before a press on it is meant for it, in ms. */
export const LIES_MS = 100;
/** How far a choice slides, in window px, and is still where he saw it: a card that lifts under the pointer. */
const SLIDE_PX = 12;
/** How long the choices are watched after something that can move them, and after one has moved. */
const WATCH_MS = 1000;

export type Point = { readonly x: number; readonly y: number };
type Hand = Point & { readonly finger: boolean };

const CONTROLS = "[data-action-key], [data-look-key], [data-move-on], [data-ask-off], [data-beside]";
/** The controls that cannot be taken back: an action, or another run begun. */
const SPENDS = '[data-action-key], [data-look-key], [data-control="again"], [data-control="witness"]';
/** The pictures: each is a page, and a press anywhere on it goes on. */
const PICTURES = "[data-region=prologue], [data-region=cutscene]";
/** UNDO: at one place on every page. */
const UNDO = '[data-control="undo"]';
/** Anything to press, be it no control of these. */
const BUTTON = "button";
/** What names the page an element shows: another value, another page. */
const NAMES = ["data-action-key", "data-look-key", "data-panel", "data-phase"];

const FIGHT = "[data-region=encounter]";
/** What ends his turn, and the question it asks first. */
const ENDS_TURN = '[data-move-on="end-turn"]';
/** Round END TURN while the first hand of a fight is dealt. */
const DEALING = "[data-dealing]";
/** How much of its light a control has while it takes no press yet, and how it comes to the rest: late, so that what looks lit is. */
const DIM = 0.55;
const LIGHTS = "cubic-bezier(0.8, 0, 0.9, 0.5)";
/** The face of a thing offered face down, and the movement that shows it (run/TurnUp.tsx, run/style.ts). */
const TURNS = ".turn-face";
const TURNS_UP = "turns-up";
const MOVERS = ["load", "animationstart", "transitionrun", "scroll", "pointerdown"] as const;

/** The control or picture a press on `target` goes to, if the rule is for it. */
function pressedOf(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(`${CONTROLS}, ${PICTURES}`);
  return el === null || (el.closest(FIGHT) !== null && !el.hasAttribute("data-move-on")) ? null : el;
}

/** The button outside a fight that a press on `target` goes to, whether the rule is for it or not. */
function buttonOf(target: EventTarget | null): Element | null {
  const el = target instanceof Element ? target.closest(BUTTON) : null;
  return el === null || el.closest(FIGHT) !== null ? null : el;
}

/** Whether a press on `el` cannot be taken back, outside a fight. */
const forGood = (el: Element): boolean => el.matches(SPENDS) && el.closest(FIGHT) === null;
/** The page `el` shows: a button drawn again for another answer is another button. */
const shows = (el: Element | null): string => (el === null ? "" : NAMES.map((n) => el.getAttribute(n) ?? "").join("|"));

/** Whether its face is still to come. */
const faceDown = (el: Element): boolean => (el.querySelector(TURNS)?.getAnimations() ?? []).some((a) => (a as CSSAnimation).animationName === TURNS_UP && a.playState !== "finished");

const endsTurn = (el: Element): boolean => el.matches(ENDS_TURN);

const holds = (r: DOMRect, p: Point): boolean => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
const near = (a: Point, b: Point): boolean => Math.hypot(a.x - b.x, a.y - b.y) < STILL_PX;
/** Whether some point of `r` is near `p`: a press that has not moved could be on it. */
const nearBox = (r: DOMRect, p: Point): boolean => near(p, { x: Math.max(r.left, Math.min(r.right, p.x)), y: Math.max(r.top, Math.min(r.bottom, p.y)) });

export class Aim {
  private readonly quick = new Settling(SETTLE_MS);
  private readonly slow = new Settling(STILL_MS);
  /** Where his last press was, and whether the pointer has left there since. */
  private last: Point | null = null;
  private left = false;
  /** Whether that press was on UNDO: the next one there is meant, though each brings another page under it. */
  private undoes = false;
  /** Where his hand is, and whose: a finger is nowhere between two touches. */
  private here: Hand | null = null;
  /** Where it was as this page came, until it has moved from there. */
  private rests: Hand | null = null;
  /** When he last pressed where nothing took it yet. */
  private vain = -Infinity;
  /** All of the page, as it last came. */
  private page: Element | null = null;
  /** What took the last press: its click goes there and nowhere else. */
  private taken: Element | null = null;
  /** The button the last press came down on. */
  private down: Element | null = null;
  /** What the last press that went somewhere was on, and when that went from the page and laid bare what is under it. */
  private on: Node | null = null;
  private bared = -Infinity;
  private showed = "";
  /** Where each choice stands, and since when. */
  private readonly place = new WeakMap<Element, { readonly at: number; readonly x: number; readonly y: number }>();

  /** What an element showed came at `at`, put there at `by`: itself, or another page in its place. */
  came(el: object, at: number, by = at): void {
    this.quick.came(el, at, by);
    this.slow.came(el, at, by);
  }

  /** A page has come in place of another: `root`, all of it. */
  turned(root: Element): void {
    this.rests = this.here;
    this.page = root;
    this.arrives(root);
  }

  moved(p: Point, finger = false): void {
    this.here = { ...p, finger };
    const off = this.rests !== null && !near(this.rests, p);
    const left = this.last !== null && !this.left && !near(this.last, p);
    if (off) this.rests = null;
    if (left) this.left = true;
    if (off || left) this.keepLights(performance.now());
  }

  /** Notes where a choice is drawn at `at`; `scrolled`: his own hand moved the page. Whether it has moved. */
  drawn(el: Element, at: number, scrolled = false): boolean {
    const { left: x, top: y } = el.getBoundingClientRect();
    const was = this.place.get(el);
    if (was !== undefined && Math.hypot(was.x - x, was.y - y) <= SLIDE_PX) return false;
    this.place.set(el, { x, y, at: scrolled && was !== undefined ? was.at : at });
    return true;
  }

  /** Whether a choice stands where it has stood long enough to be seen there, or for `ms`. */
  private stands(el: Element, at: number, ms = STAND_MS): boolean {
    const was = this.place.get(el);
    if (was === undefined) return true;
    const r = el.getBoundingClientRect();
    return at - was.at >= ms && Math.hypot(was.x - r.left, was.y - r.top) <= SLIDE_PX;
  }

  /** Whether `el` takes a press at `at`, made at `p` (absent: anywhere on it). */
  private ready(el: Element, at: number, p: Point | null): boolean {
    const box = el.getBoundingClientRect();
    if (!this.quick.settled(el, at, this.last === null || holds(box, this.last))) return false;
    if (endsTurn(el)) return el.closest(DEALING) === null && (!this.under(box, p) || (this.rests!.finger && this.rested(el, at)));
    if (!forGood(el)) return true;
    const still = this.last !== null && !this.left && (p === null ? nearBox(box, this.last) : near(this.last, p));
    return this.stands(el, at) && (!still || this.rested(el, at));
  }

  /** Whether a press at `p` on `el` is the second of a double click, the first of which has just brought this page, or the button that lies there now, or laid it bare. */
  private again(el: Element | null, at: number, p: Point): boolean {
    if (this.last === null || this.left || !near(this.last, p)) return false;
    if (this.down !== null && at - this.bared < SETTLE_MS) return true;
    const come = this.down ?? this.page;
    return el === null && come !== null && !this.quick.settled(come, at);
  }

  /** Whether what stands at `box` came up under his hand, which has not moved since (`p`: where he presses it). */
  private under(box: DOMRect, p: Point | null): boolean {
    return this.rests !== null && (p === null ? holds(box, this.rests) : near(this.rests, p));
  }

  /** Whether his hand has rested over `el` long enough to have seen it: no press of it since. */
  private rested(el: Element, at: number): boolean {
    return at - this.vain >= STILL_MS && this.slow.settled(el, at);
  }

  /** Whether `el` waits for his hand to go and come to it, however long that is. */
  private waitsForHand(el: Element): boolean {
    return endsTurn(el) && this.under(el.getBoundingClientRect(), null) && !this.rests!.finger;
  }

  /** How long from `at` until `el` takes a press wherever it is made on it, with nothing moving till then. */
  private wait(el: Element, at: number): number {
    let ms = 0;
    while (ms < STILL_MS && !this.ready(el, at + ms, null)) ms += 50;
    return ms;
  }

  /** Whether a press at `p`, too early for it, on a thing that is turned over before him is meant for it: it lies there, and his hand has gone to it since the page came. */
  private meant(el: Element, at: number, p: Point): boolean {
    return el.querySelector(TURNS) !== null && forGood(el) && (faceDown(el) || !this.ready(el, at, p)) && this.place.has(el) && this.stands(el, at, LIES_MS) && !this.under(el.getBoundingClientRect(), p) && (this.last === null || this.left || !near(this.last, p));
  }

  /** The thing offered that took a press too early for it, until it is taken or he presses another. */
  private kept: Element | null = null;

  /** Takes what is kept as soon as it has turned over and stands; what has gone from the page by then, or shows another thing, is not taken. */
  private takesKept(el: Element, shown: string): void {
    const look = (at: number): void => {
      if (this.kept !== el) return;
      const there = el.isConnected && el.closest("[inert]") === null && shows(el) === shown;
      if (there && (faceDown(el) || !this.stands(el, at))) return void requestAnimationFrame(look);
      this.kept = null;
      if (there) (el as HTMLElement).click();
    };
    requestAnimationFrame(look);
  }

  /** A press at `at` on `target`: whether it goes there. */
  press(target: EventTarget | null, at: number, p: Point, finger = false): boolean {
    const el = pressedOf(target);
    const undo = target instanceof Element && target.closest(UNDO) !== null;
    this.down = buttonOf(target);
    this.kept = el !== null && this.meant(el, at, p) ? el : null;
    // Regression (somebody who tried to break UNDO, 2026-12-24): of six quick clicks on it one took a step back, the rest went for doubled.
    if (!(undo && this.undoes) && this.again(el, at, p)) return false;
    const goes = el === null || this.kept !== null || this.ready(el, at, p);
    this.taken = goes ? el : null;
    this.showed = shows(this.taken);
    if (goes) {
      this.quick.pressed(at, false);
      if (el !== null) this.rests = null;
      this.went(p, finger);
      this.on = target instanceof Element ? target : null;
      this.undoes = undo;
      this.keepLights(at);
      if (this.kept !== null) this.lit.get(this.kept)?.finish();
    } else {
      this.vain = at;
      this.lights(el, at, true);
    }
    return goes;
  }

  /** A press made at `p` that went somewhere: a replay's skip too. */
  went(p: Point, finger = false): void {
    this.here = { ...p, finger };
    if (this.rests !== null && !near(this.rests, p)) this.rests = null;
    this.last = p;
    this.left = false;
    this.undoes = false;
    this.on = null;
    this.bared = -Infinity;
  }

  /** A click at `at` on `target`, its press asked before: whether it goes there, or a page came up between the two. A choice takes only a press that came down on it. */
  click(target: EventTarget | null, at: number): boolean {
    const el = pressedOf(target);
    if (el === null) {
      const button = buttonOf(target);
      // A finger beside a button presses it all the same: its press came down on none.
      return button === null || button === this.down || (this.down === null && this.quick.settled(button, at));
    }
    if (el === this.kept) {
      this.takesKept(el, this.showed);
      return false;
    }
    if (forGood(el)) return el === this.taken && shows(el) === this.showed;
    return el === this.taken || this.quick.settled(el, at);
  }

  /** Whether everything on the page takes a press now, of a hand that comes to it: what a press made by a test waits for. */
  settled(root: ParentNode, at: number): boolean {
    return [...root.querySelectorAll(`${CONTROLS}, ${PICTURES}`)].every((el) => pressedOf(el) === null || this.waitsForHand(el) || this.ready(el, at, null));
  }

  /** The controls still coming to their light. */
  private readonly lit = new Map<Element, Animation>();

  /**
   * What takes no press yet looks so: it comes to its full light as it begins to; where nothing moves, at once. A thing
   * offered that is turned over before him looks so only once it was pressed too early (`pressed`). Regression (a stranger
   * on a phone, 2026-12-24): the card that came up where his thumb had been stood dark for two seconds, "not for you".
   */
  private lights(root: Element, by: number, pressed = false): void {
    if (pageHeld()) return;
    for (const el of [root, ...root.querySelectorAll(CONTROLS)]) {
      if (!el.matches(`button:enabled:is(${CONTROLS})`) || (el.closest(FIGHT) !== null && !(endsTurn(el) && this.under(el.getBoundingClientRect(), null))) || (!pressed && el.querySelector(TURNS) !== null)) continue;
      const ms = Math.max(this.wait(el, by), forGood(el) ? STAND_MS : 0);
      const was = this.lit.get(el);
      if (was !== undefined) was.currentTime = 0;
      if (was !== undefined || ms === 0) continue;
      const light = el.animate([{ filter: `brightness(${DIM})`, composite: "add", offset: 0, easing: paced(1) === 0 ? "step-end" : LIGHTS }], { duration: ms, id: "settles" });
      this.lit.set(el, light);
      light.onfinish = light.oncancel = () => this.lit.delete(el);
      if (this.waitsForHand(el)) light.pause();
    }
  }

  /** Holds each light to the rule: what moved, or came up under a hand that rests there, comes to its full light later. */
  private keepLights(at: number): void {
    for (const [el, light] of this.lit) {
      if (this.waitsForHand(el)) continue;
      const ms = this.wait(el, at);
      if (light.playState === "paused") light.play();
      if (ms === 0) light.finish();
      else light.updatePlaybackRate(this.toGo(light) / ms);
    }
  }

  /** How much of a light is still to come, in its own ms. One at its end begins again: it has longer to wait than it thought. */
  private toGo(light: Animation): number {
    const whole = Number(light.effect!.getTiming().duration);
    if (Number(light.currentTime ?? 0) >= whole) light.currentTime = 0;
    return whole - Number(light.currentTime ?? 0);
  }

  /** `el` comes into the page now, or out from under what covered it: at no time yet, and then at the time it is drawn. */
  arrives(el: Node): void {
    // The next frame draws it; the one after that begins once it stands on the glass.
    if (this.coming.length === 0) requestAnimationFrame(() => requestAnimationFrame(() => {
      const at = performance.now();
      for (const c of this.coming.splice(0)) this.came(c.el, at, c.by);
      this.keepLights(at);
    }));
    const by = performance.now();
    this.coming.push({ el, by });
    this.came(el, by);
    if (el instanceof Element) this.lights(el, by);
    this.came(el, Infinity, by);
  }
  private readonly coming: { readonly el: Node; readonly by: number }[] = [];

  /** `el` goes from the page at `at`. */
  goes(el: Node, at: number): void {
    if (this.on !== null && el.contains(this.on)) this.bared = at;
  }

  /** Notes what comes into `root` until the returned stop is called. */
  watch(root: Element): () => void {
    let until = 0;
    let scrolled = false;
    let frame = 0;
    const look = (at: number) => {
      let slid = false;
      for (const el of root.querySelectorAll(SPENDS)) if (forGood(el) && this.drawn(el, at, scrolled)) slid = true;
      if (slid) {
        until = Math.max(until, at + WATCH_MS);
        this.keepLights(at);
      }
      scrolled = false;
      frame = at < until ? requestAnimationFrame(look) : 0;
    };
    const moves = (e?: Event) => {
      scrolled ||= e?.type === "scroll";
      until = performance.now() + WATCH_MS;
      if (frame === 0) frame = requestAnimationFrame(look);
    };
    // What can move a choice with nothing coming into the page: a picture or the letters come late, a movement, his own hand.
    for (const what of MOVERS) root.addEventListener(what, moves, true);
    document.fonts.addEventListener("loadingdone", moves);
    window.addEventListener("resize", moves);
    moves();
    const seen = new MutationObserver((all) => {
      moves();
      for (const m of all) {
        const el = m.target as Element;
        if (m.type === "childList") {
          m.addedNodes.forEach((n) => this.arrives(n));
          m.removedNodes.forEach((n) => this.goes(n, performance.now()));
        }
        // END TURN names what is staged for it, a card at a time: the same button still.
        else if (m.attributeName === "inert" ? !el.hasAttribute("inert") : el.closest(FIGHT) === null && m.oldValue !== null && el.getAttribute(m.attributeName!) !== null && el.getAttribute(m.attributeName!) !== m.oldValue) this.arrives(el);
      }
    });
    seen.observe(root, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["inert", ...NAMES] });
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      for (const what of MOVERS) root.removeEventListener(what, moves, true);
      document.fonts.removeEventListener("loadingdone", moves);
      window.removeEventListener("resize", moves);
    };
  }
}

/** The page's own: App.tsx asks it of every press, and the page's hooks wait for it. */
export const aim = new Aim();
