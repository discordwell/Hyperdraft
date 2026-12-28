// How the cards of a hand move. A hand's page says where each card stands, and a card stood there in the next frame: a
// card played had the others jump together, a card pointed at stood large at once and was gone at once (filmed in every
// game, 2026-12-23). Here what a page lays out is moved to: the cards that stay glide to their new places, the card shown
// large grows out of its place and goes back into it, and the cards beside it make way while it is large.
//
// Nothing calls it and no hand is written for it. It reads the page's own marks before each new drawing is painted, so a
// hand of a game's own moves as the shared one does (Hand.tsx): the hand is `[data-zone="hand"]`, a card in it is marked
// `data-hand-card` or `data-card-zone="hand"`, and a card shown large over it is `data-peek` (of the card in
// `data-peek-of`, or of the one pointed at). A card that already has a move of its own is left to it, and so are the faces
// of a hand that has them go aside by itself (`data-goes-aside`: the shared one, whose places answer the pointer where they
// were).
//
// It gives time and movement, never a look, and `GameClient.handMoves` turns any of it off. None of it moves with motion
// off, at Instant, or on a page whose clock is held.

import type { Settings } from "../../game.ts";
import { ATTR } from "../../page.ts";
import { unmark } from "../../stage/fx/fx.ts";
import { levelOf } from "../../stage/level.ts";
import { speedFactor } from "../../stage/timing.ts";
import type { Strip } from "./row.ts";
import { showsAll, standAside } from "./row.ts";
import type { HandMoves, Pose, Shift } from "./way.ts";
import { HAND_MOVES, isSeen, shiftTo } from "./way.ts";

/** What the page lends the hand. */
export type HandWorld = {
  /** Of `HandMoves` at the player's speed; null while nothing moves. */
  readonly moves: () => Omit<HandMoves, "plays" | "waits" | "strikes" | "undone"> | null;
  /** The card in the air or under the pointer, which is seen there and not in its place. */
  readonly away: (uid: string) => boolean;
};

/** The hand's moves of a game (`GameClient.handMoves`) at the player's settings; null for none. */
export function movesOf(own: false | Partial<HandMoves> | undefined, settings: Pick<Settings, "motion" | "speed">): Omit<HandMoves, "plays" | "waits" | "strikes" | "undone"> | null {
  const k = speedFactor[settings.speed];
  if (own === false || k === 0 || levelOf(settings.motion) === "off") return null;
  const m = { ...HAND_MOVES, ...own };
  return { glide: m.glide * k, grows: m.grows * k, back: m.back * k, turns: m.turns * k, way: m.way };
}

const HAND = '[data-zone="hand"]';
const CARD = '[data-hand-card], [data-card-zone="hand"][data-card-uid]';
const PEEK = "[data-peek]";
/** A card's face in the hand, and what tells one that shows no words (NarrowFace.tsx). */
const FACE = '[data-card-zone="hand"][data-card-uid]', WORDLESS = "data-card-spine";
/** Quick off, soft in. */
const EASE = "cubic-bezier(.2, .7, .2, 1)";
/** How long after the last change of a hand its cards are looked at in every frame, in ms: longer than any move of it. */
const WATCH_MS = 500;
/** Styles that move a card. */
const MOVING = new Set(["left", "right", "top", "bottom", "width", "height", "transform", "translate", "scale", "rotate", "offset", "all"]);

const uidOf = (el: HTMLElement): string | undefined => el.dataset["handCard"] ?? el.dataset["cardUid"];

/** Each card's place in the hand by its uid: the outermost element that holds that card and no other. */
function placesOf(hand: HTMLElement): ReadonlyMap<string, HTMLElement> {
  const out = new Map<string, HTMLElement>();
  for (const el of hand.querySelectorAll<HTMLElement>(CARD)) {
    const uid = uidOf(el);
    if (uid === undefined || out.has(uid)) continue;
    let place = el;
    for (let up = el.parentElement; up !== null && up !== hand && [...up.querySelectorAll<HTMLElement>(CARD)].every((c) => uidOf(c) === uid); up = up.parentElement) place = up;
    out.set(uid, place);
  }
  return out;
}

/** The hand's own px: where the window's px stand in it, however it is scaled and scrolled. */
type Frame = { readonly x: number; readonly y: number; readonly px: number };
function frameOf(hand: HTMLElement): Frame {
  const r = hand.getBoundingClientRect();
  const px = hand.offsetWidth === 0 || r.width === 0 ? 1 : r.width / hand.offsetWidth;
  return { x: r.left - hand.scrollLeft * px, y: r.top - hand.scrollTop * px, px };
}

const numbers = (css: string): readonly number[] => css.split(" ").map(Number.parseFloat);

/** Where an element is seen in a frame, its own moves of now among it. */
function poseOf(el: HTMLElement, f: Frame): Pose {
  const r = el.getBoundingClientRect();
  const css = getComputedStyle(el);
  const m = css.transform === "none" ? null : new DOMMatrixReadOnly(css.transform);
  const grown = css.scale === "none" ? 1 : Math.sqrt(numbers(css.scale).slice(0, 2).reduce((a, b) => a * b, 1) * (css.scale.includes(" ") ? 1 : Number.parseFloat(css.scale)));
  const turned = css.rotate === "none" ? 0 : (Number.parseFloat(css.rotate) * Math.PI) / 180;
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  const [ox, oy] = numbers(css.transformOrigin) as [number, number];
  // Its middle from the point it turns about: through its own transform, then its own scale and turn.
  const [dx, dy] = [w / 2 - ox, h / 2 - oy];
  const [ax, ay] = m === null ? [dx, dy] : [m.a * dx + m.c * dy + m.e, m.b * dx + m.d * dy + m.f];
  const [c, s] = [Math.cos(turned) * grown, Math.sin(turned) * grown];
  return {
    x: ((r.left + r.right) / 2 - f.x) / f.px,
    y: ((r.top + r.bottom) / 2 - f.y) / f.px,
    scale: grown * (m === null ? 1 : Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))),
    turn: turned + (m === null ? 0 : Math.atan2(m.b, m.a)),
    w,
    h,
    arm: { x: c * ax - s * ay, y: s * ax + c * ay },
  };
}

/** A pose's place across the hand. */
const stripOf = (p: Pose): Strip => ({ x: p.x - (p.w * p.scale) / 2, w: p.w * p.scale });

/** How far from its place a card's face is seen in a hand that has them go aside by itself, across, and how far it is on its way to. */
function asideOf(place: HTMLElement): { readonly now: number; readonly then: number } {
  const face = place.querySelector<HTMLElement>("[data-aside]");
  const x = (css: string): number => numbers(css)[0] || 0;
  return face === null ? { now: 0, then: 0 } : { now: x(getComputedStyle(face).translate), then: x(face.style.translate) };
}

/** The moves made here, by what moves. */
const mine = new WeakMap<Element, Animation>();
const isRunning = (a: Animation | undefined): boolean => a?.playState === "running" || a?.pending === true;

/** Where a pose would be with no move of this file's on it: `el`'s, of the row. */
function atRest(el: HTMLElement, p: Pose): Pose {
  if (!isRunning(mine.get(el))) return p;
  const css = getComputedStyle(el);
  const [x = 0, y = 0] = css.translate === "none" ? [] : numbers(css.translate);
  return { ...p, x: p.x - x, y: p.y - y };
}

/** Whether an element moves by a style of its own, or is moved step by step by the page's clock, whose moves stand paused. */
const movesItself = (el: Element): boolean =>
  el.getAnimations().some((a) => a !== mine.get(el) && (isRunning(a) || a.playState === "paused") && a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some((k) => Object.keys(k).some((name) => MOVING.has(name))));

/** Moves an element, from `by` off where it stands to where it stands: from where a move of now has it, if one has. One that `comes` is seen whole a third of the way there. */
function move(el: HTMLElement, by: Shift, ms: number, comes = false): Animation {
  const css = getComputedStyle(el);
  const [x = 0, y = 0] = css.translate === "none" ? [] : numbers(css.translate);
  const grown = css.scale === "none" ? 1 : Number.parseFloat(css.scale);
  const turned = css.rotate === "none" ? 0 : Number.parseFloat(css.rotate);
  const was = mine.get(el);
  const from: Keyframe = { translate: `${x + by.x}px ${y + by.y}px` };
  // Only what changes is moved, so the browser can draw the rest of the way without the page.
  if (by.scale !== 1 || css.scale !== "none") from["scale"] = String(grown * by.scale);
  if (by.turn !== 0 || css.rotate !== "none") from["rotate"] = `${turned + (by.turn * 180) / Math.PI}deg`;
  const a = el.animate(comes ? [{ ...from, opacity: 0 }, { opacity: 1, offset: 1 / 3 }, {}] : [from, {}], { duration: ms, easing: EASE });
  was?.cancel();
  mine.set(el, a);
  return a;
}

/** What is drawn of a card's place: its parts, through those that have no box of their own. */
const partsOf = (place: Element): readonly HTMLElement[] => [...place.children].flatMap((c) => (!(c instanceof HTMLElement) ? [] : getComputedStyle(c).display === "contents" ? partsOf(c) : [c]));

/** One hand on the page as it was last seen. */
type Seen = {
  readonly hand: HTMLElement;
  readonly size: string;
  readonly cards: Map<string, Pose>;
  /** The card shown large: whose it is, where it was last seen, and where it stands once it is there. */
  peek: { readonly el: HTMLElement; readonly of: string; pose: Pose; readonly stands: Pose } | null;
};

/** Something of the page that was just taken off it, and where it was. */
type Gone = { readonly el: HTMLElement; readonly from: Node; readonly before: Node | null };

/** The card a large one shows: the one it names, else the one pointed at, gone to by the keys or picked up, else the nearest. */
function shownBy(peek: HTMLElement, places: ReadonlyMap<string, HTMLElement>, cards: ReadonlyMap<string, Pose>, at: Pose): string | null {
  const said = peek.dataset["peekOf"];
  if (said !== undefined) return places.has(said) ? said : null;
  const by = (has: (place: HTMLElement) => boolean): string | undefined => [...places].find(([, place]) => has(place))?.[0];
  const near = [...cards].sort(([, a], [, b]) => Math.abs(a.x - at.x) - Math.abs(b.x - at.x))[0];
  return by((p) => p.matches(":hover")) ?? by((p) => p.querySelector(":focus-visible") !== null) ?? by((p) => p.querySelector('[data-selected="true"]') !== null) ?? near?.[0] ?? null;
}

/** Whether something of the hand is on its way now (hooks/hooks.ts `idle`). */
export const handMoving = (): boolean => moving.size > 0;
const moving = new Set<Animation>();
function follow(a: Animation): Animation {
  moving.add(a);
  const over = (): void => void moving.delete(a);
  a.finished.then(over, over);
  return a;
}

/** Moves the hands of a page as they are drawn anew, and returns what stops it. */
export function watchHand(root: HTMLElement, world: HandWorld): () => void {
  let seen: Seen | null = null;
  let until = 0;
  let looking = 0;
  /** How far each card's parts stand aside now, or are on their way to. */
  const aside = new Map<string, number>();
  /** How wide each card stood when it was last not pointed at. */
  const usual = new Map<string, number>();

  const measure = (hand: HTMLElement, places: ReadonlyMap<string, HTMLElement>): Map<string, Pose> => {
    const f = frameOf(hand);
    return new Map(
      [...places].map(([uid, place]) => {
        const p = poseOf(place, f);
        if (!place.matches(":hover")) usual.set(uid, p.w * p.scale);
        return [uid, p] as const;
      }),
    );
  };

  /** While a hand changes or the pointer moves its cards are looked at once a frame, so each is known where it was last painted. */
  const watch = (): void => {
    until = performance.now() + WATCH_MS;
    if (looking !== 0 || seen === null) return;
    const look = (now: number): void => {
      looking = 0;
      if (seen === null || !seen.hand.isConnected) return void (seen = null);
      const cards = measure(seen.hand, placesOf(seen.hand));
      const peek = seen.peek;
      if (peek !== null && peek.el.isConnected) peek.pose = poseOf(peek.el, frameOf(seen.hand));
      seen = { ...seen, cards };
      if (now < until) looking = requestAnimationFrame(look);
    };
    looking = requestAnimationFrame(look);
  };

  /** Shows a card large out of its place, or puts what showed it back: a card laid out in another shape comes in as it grows. */
  const out = (el: HTMLElement, card: Pose, here: Pose, ms: number): Animation => {
    const alike = Math.abs((card.w * here.h) / (card.h * here.w) - 1) < 0.2;
    return follow(move(el, shiftTo(card, here), ms, !alike));
  };
  const back = (el: HTMLElement, where: Node, before: Node | null, was: Pose, card: Pose, hand: HTMLElement, ms: number): void => {
    mine.get(el)?.cancel();
    unmark(el);
    el.setAttribute(ATTR.fx, "peek");
    el.setAttribute("aria-hidden", "true");
    // Nor any part of it that took the pointer for itself.
    for (const part of [el, ...el.querySelectorAll<HTMLElement>("[style]")]) part.style.pointerEvents = "none";
    where.insertBefore(el, before);
    const here = poseOf(el, frameOf(hand));
    const [from, to] = [shiftTo(was, here), shiftTo(card, here)];
    const at = (s: Shift): Keyframe => ({ translate: `${s.x}px ${s.y}px`, scale: String(s.scale) });
    const a = follow(el.animate([at(from), at(to)], { duration: ms, easing: EASE, fill: "forwards" }));
    const gone = (): void => el.remove();
    a.finished.then(gone, gone);
  };

  /**
   * Has a card's new face come down over the old one, which stands as it was till then. It is clipped and never clear: what
   * is clear is no card to whoever reads the page. Regression (a judge's film, 2026-12-24): the words of a whole hand were
   * gone from one frame to the next.
   */
  const turn = (old: HTMLElement, face: HTMLElement, ms: number): void => {
    unmark(old);
    old.setAttribute(ATTR.fx, "face");
    old.setAttribute("aria-hidden", "true");
    Object.assign(old.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none" });
    face.before(old);
    const a = follow(face.animate([{ clipPath: "inset(-24px -24px 100% -24px)" }, { clipPath: "inset(-24px)" }], { duration: ms }));
    const over = (): void => old.remove();
    a.finished.then(over, over);
  };

  /** Has each card's parts stand aside as far as `to` says, from where they stand. */
  const stand = (places: ReadonlyMap<string, HTMLElement>, to: ReadonlyMap<string, number>, ms: number): void => {
    for (const [uid, place] of places) {
      const x = to.get(uid) ?? 0;
      const was = aside.get(uid) ?? 0;
      if (x === 0 && was === 0) continue;
      const stays = Math.abs(x - was) < 0.5;
      for (const p of partsOf(place)) {
        const now = mine.get(p);
        if (stays && now !== undefined) continue;
        // A part drawn anew in a card that stands aside stands there at once.
        const from = stays ? x : now === undefined ? 0 : numbers(getComputedStyle(p).translate)[0] || 0;
        // Beside a move of the part's own (the card under the mouse stands out of its row): the two are added.
        const a = follow(p.animate([{ translate: `${from}px 0px` }, { translate: `${x}px 0px` }], { duration: ms, easing: EASE, composite: "add", fill: x === 0 ? "none" : "forwards" }));
        now?.cancel();
        mine.set(p, a);
        const over = (): void => void (x === 0 && mine.get(p) === a && mine.delete(p));
        a.finished.then(over, over);
      }
      if (x === 0) aside.delete(uid);
      else aside.set(uid, x);
    }
    for (const uid of aside.keys()) if (!places.has(uid)) aside.delete(uid);
  };

  /** The page has drawn something of the hand: before it is painted, all of it is moved from where it was seen. */
  const drawn = (hand: HTMLElement, gone: readonly Gone[]): void => {
    const places = placesOf(hand);
    const cards = measure(hand, places);
    const stands = [...cards].map(([uid, p]) => ({ uid, pose: atRest(places.get(uid)!, p) })).sort((a, b) => a.pose.x - b.pose.x);
    const size = `${hand.offsetWidth} ${hand.offsetHeight}`;
    const moves = world.moves();
    const was = seen !== null && seen.hand === hand && seen.size === size ? seen : null;
    const f = frameOf(hand);
    const large = root.ownerDocument.querySelector<HTMLElement>(PEEK);
    const here = large === null ? null : poseOf(large, f);
    const of = large === null || here === null ? null : shownBy(large, places, cards, here);
    const stood = seen?.peek;
    seen = { hand, size, cards, peek: large === null || here === null || of === null ? null : { el: large, of, pose: here, stands: stood?.el === large && stood.of === of && isRunning(mine.get(large)) ? stood.stands : here } };
    if (moves !== null && was !== null) {
      const changed = was.cards.size !== cards.size || [...cards.keys()].some((uid) => !was.cards.has(uid));
      /** How the size of the cards that stay changed most. */
      let grew = 1;
      const shifts = [...cards].flatMap(([uid, now]) => {
        const last = was.cards.get(uid);
        if (last === undefined || world.away(uid)) return [];
        const by = shiftTo(last, now);
        if (!isSeen(by) || movesItself(places.get(uid)!)) return [];
        if (Math.abs(by.scale - 1) > Math.abs(grew - 1)) grew = by.scale;
        return [{ uid, last, by }];
      });
      // While the pointer goes along a hand that keeps its cards under it, they are moved with it, a few px at a time.
      const ms = changed ? moves.glide : hand.dataset["goesAside"] === "read" ? 0 : grew > 1 ? moves.back : moves.grows;
      if (ms > 0)
        for (const s of shifts) {
          follow(move(places.get(s.uid)!, s.by, ms));
          cards.set(s.uid, s.last);
        }
      if (moves.turns > 0)
        for (const { el, from } of gone) {
          const uid = uidOf(el), face = [...from.childNodes].find((n): n is HTMLElement => n instanceof HTMLElement && n.matches(FACE) && uidOf(n) === uid);
          if (el.matches(FACE) && face !== undefined && face.hasAttribute(WORDLESS) !== el.hasAttribute(WORDLESS) && !world.away(uid!)) turn(el, face, moves.turns);
        }
      const [now, then] = [seen.peek, was.peek];
      if (now !== null && moves.grows > 0 && (then === null || then.of !== now.of || then.el !== now.el)) {
        // The card it shows, unless that card grew by itself: then nothing large came out of it.
        const at = cards.get(now.of);
        if (at !== undefined && !movesItself(now.el)) {
          const card = { ...at, x: at.x + asideOf(places.get(now.of)!).now };
          out(now.el, card, now.pose, moves.grows);
          now.pose = card;
        }
      }
      if (then !== null && moves.back > 0)
        for (const g of gone) {
          const card = cards.get(then.of);
          if (g.el !== then.el || card === undefined || world.away(then.of)) continue;
          back(g.el, g.from, now?.el.parentNode === g.from ? now.el : g.before, then.pose, { ...card, x: card.x + asideOf(places.get(then.of)!).then }, hand, moves.back);
        }
    }
    if (hand.dataset["goesAside"] !== undefined) return watch();
    // The cards beside the large one make way: for one shown over the row, or for one that stands larger in it.
    const own = seen.peek !== null ? undefined : stands.find((s) => s.pose.scale * s.pose.w > 1.04 * (usual.get(s.uid) ?? Number.POSITIVE_INFINITY) && places.get(s.uid)!.matches(":hover"));
    const over = seen.peek !== null ? { uid: seen.peek.of, pose: seen.peek.stands } : (own ?? null);
    const to = new Map<string, number>();
    if (moves !== null && moves.way > 0 && over !== null && !world.away(over.uid)) {
      const [top, foot] = [over.pose.y - (over.pose.h * over.pose.scale) / 2, over.pose.y + (over.pose.h * over.pose.scale) / 2];
      // Only those it stands over: a phone shows it above the row.
      const row = stands.filter((s) => s.uid === over.uid || Math.min(s.pose.y + s.pose.h / 2, foot) - Math.max(s.pose.y - s.pose.h / 2, top) > s.pose.h / 4);
      const by = standAside(row.map((s) => stripOf(s.pose)), row.findIndex((s) => s.uid === over.uid), stripOf(over.pose), { left: 0, right: Math.max(hand.scrollWidth, hand.offsetWidth) });
      // Under a finger nobody is pressed together for it: where there is no room for all of them as they show themselves, they stay, and it lies over them.
      if (hand.closest('[data-form="phone"]') === null || showsAll(row.map((s) => stripOf(s.pose)), by, row.findIndex((s) => s.uid === over.uid))) row.forEach((s, n) => Math.abs(by[n]!) >= 1 && to.set(s.uid, by[n]! * moves.way));
    }
    stand(places, to, moves === null ? 0 : to.size > 0 ? moves.grows : moves.back);
    watch();
  };

  const marks = new MutationObserver((records) => {
    const hand = [...root.ownerDocument.querySelectorAll<HTMLElement>(HAND)].find((h) => h.querySelector(CARD) !== null) ?? null;
    if (hand === null) return void (seen = null);
    if (!records.some((r) => hand.contains(r.target) || r.target.contains(hand) || (r.target as Element).closest?.("[data-hand]") != null)) return;
    const gone = records.flatMap((r) => [...r.removedNodes].flatMap((n) => (n instanceof HTMLElement && n.matches(`${PEEK}, ${FACE}`) && !n.isConnected ? [{ el: n, from: r.target, before: r.nextSibling?.parentNode === r.target ? r.nextSibling : null }] : [])));
    drawn(hand, gone);
  });
  marks.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class"] });
  const quiet = { capture: true, passive: true } as const;
  for (const e of ["pointermove", "pointerdown", "scroll", "resize"]) window.addEventListener(e, watch, quiet);
  return () => {
    marks.disconnect();
    cancelAnimationFrame(looking);
    for (const e of ["pointermove", "pointerdown", "scroll", "resize"]) window.removeEventListener(e, watch, quiet);
  };
}
