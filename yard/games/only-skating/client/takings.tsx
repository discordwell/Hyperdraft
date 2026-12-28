// What she takes goes somewhere. A card flies from where it stood to its place on her board (her-board.tsx), or to the deck
// on the bar where the page has none, a part to its place on the bar, and the
// coin of a won fight into her purse, coin by coin; what she left lying drops off the page. A step that gives her something
// stands still for just so long (ways.ts), and a press ends it. All of it is read off the page: the thing pressed is copied
// as it is pressed, and flies over the run bar, which every page of a run has (bar.tsx, phone/bar.tsx).

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { hisPress } from "../../../packages/shell/src/app/his-press.ts";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { CURVE, PACE, paceOf } from "./pace.ts";
import { RAISES, laidDown } from "./raise.tsx";
import type { Model, SkateObs } from "./shape.tsx";
import { CONTROL, pageObs } from "./shape.tsx";
import { comeOf, standing } from "./standing.ts";
import { DEALS_MS, DEALT_AFTER, HOLDS } from "./turns.ts";
import { givesHer } from "./ways.ts";

/** The copy of a thing, and where it stood; `begins`: how large it is there, of its own size. */
type Lifted = { readonly copy: HTMLElement; readonly at: Rect; readonly begins?: number; readonly from: HTMLElement; readonly rest: readonly HTMLElement[]; /** How far round a wheel stood as it was taken, in radians. */ readonly turned?: number };

/** Her deck's sign (corner.tsx): where a card she takes goes. */
const DECK = `[data-region="corner"] [${ATTR.control}="${CONTROL.deck}"]`;

/** Marks a page reads its controls by, which a picture of one must not have. */
const MARKS = /^(id|tabindex|role|aria-.*|data-(action-key|control|zone|thing|region|tip.*|value.*|card-uid|page))$/;

/** A picture of a thing on the page, which is none of its controls. */
export function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  for (const x of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) for (const name of x.getAttributeNames()) if (MARKS.test(name)) x.removeAttribute(name);
  return copy;
}

/** The picture of what a press takes: the card or the part pressed itself, or the one a closer look shows. */
function lift(pressed: Element): Lifted | null {
  const button = pressed.closest<HTMLElement>(`[${ATTR.actionKey}]`);
  if (button === null) return null;
  const key = button.getAttribute(ATTR.actionKey)!, verb = key.split(":")[0]!;
  // What the tail takes is the one chosen (raise.tsx), and flies from where that stands.
  const control = document.querySelector<HTMLElement>(`[${RAISES}="${CSS.escape(key)}"] > button`) ?? button;
  const closer = control.closest('[data-region="closer"]');
  const shown = closer === null ? control : (closer.querySelector<HTMLElement>('[data-region="closer-cards"] > :last-child') ?? closer.querySelector<HTMLElement>('[data-region="closer-thing"] [data-art]')?.parentElement ?? null);
  if (shown === null) return null;
  const thing = shown.querySelector("[data-card]") !== null ? shown : (shown.querySelector<HTMLElement>("[data-art]") ?? shown);
  // Bought out of a closer look, it is gone from the shelf it lay on.
  const from = closer === null ? control : (document.querySelector<HTMLElement>(`[${ATTR.control}="closer:${CSS.escape(key)}"]`) ?? thing);
  // Of the things one may be taken of, the others are left lying.
  const rest = closer !== null || !verb.startsWith("take") ? [] : [...document.querySelectorAll<HTMLElement>(`[${ATTR.actionKey}^="${verb}:"], [${RAISES}^="${verb}:"]`)].filter((x) => !x.contains(control));
  const wheel = thing.closest<HTMLElement>("[data-wheel-found]"), stood = wheel === null ? 0 : Number.parseFloat(getComputedStyle(wheel.firstElementChild!).rotate) || 0;
  return { copy: copyOf(thing), at: designRect(wheel ?? thing), from, rest, ...(wheel === null ? {} : { turned: (stood * Math.PI) / 180 }) };
}

/** The same of a card dragged to her board: it goes on from where it was let go, as large as it was carried there. */
function liftLaid({ key, rect }: NonNullable<typeof laidDown.at>): Lifted | null {
  const own = document.querySelector<HTMLElement>(`[${RAISES}="${CSS.escape(key)}"] > button`), thing = own === null ? null : lift(own);
  if (thing === null || rect === null) return thing;
  const { w, h } = thing.at;
  return { ...thing, at: { x: rect.x + (rect.w - w) / 2, y: rect.y + (rect.h - h) / 2, w, h }, begins: rect.w / w };
}

/** Where the page a stop opens comes out of: that stop's middle in the window (turns.ts), or, off any other page, the pointer's own place. */
function ringOf(pressed: Element): void {
  const at = pressed.closest(`[data-region="map"] [${ATTR.stop}]`)?.getBoundingClientRect(), root = document.documentElement.style;
  const set = (name: string, px: number | undefined): void => (px === undefined ? void root.removeProperty(name) : root.setProperty(name, `${px}px`));
  set("--ring-x", at === undefined ? undefined : at.x + at.width / 2);
  set("--ring-y", at === undefined ? undefined : at.y + at.height / 2);
  set("--ring-r", at === undefined ? undefined : at.width / 2);
}

/** Where she is, as far as things are offered there. */
type Place = Exclude<SkateObs["screen"]["view"], "reward"> | "cards" | "parts";
const placeOf = (o: SkateObs): Place => (o.screen.view !== "reward" ? o.screen.view : o.screen.choice.choice === "card" ? "cards" : "parts");

/** What a page last showed: what the page that comes goes on from. */
let had: { readonly deck: number; readonly parts: number; readonly place: Place | null } | null = null;


/** How large a part is as it comes to where she keeps them, in design px. */
const PART = 40;

const knock = (el: Element | null | undefined, ms: number): void => void el?.animate([{ scale: 1 }, { scale: 1.22, offset: 0.35 }, { scale: 1 }], { duration: ms, easing: "ease-out" });

/** The wheel's way: down on the kerb, `stone` under its middle, there half as large as it hung, and along it, turned as far as it rolls; then onto the axle, `by` from where it was. `from`: how far round it stood. */
function rolling(wide: number, by: Point, stone: number, small: number, from: number): Keyframe[] {
  const down = 0.55, r = wide / 2, turned = by.x / (r * ((down + small) / 2)), at = (x: number, y: number, size: number, turn: number): string => `translate(${x}px, ${y}px) scale(${size}) rotate(${from + turn}rad)`;
  return [
    { transform: at(0, 0, 1, 0), easing: "cubic-bezier(.5,0,.9,.6)" },
    { transform: at(by.x * 0.03, stone - r * down, down, turned * 0.03), offset: 0.2, easing: "ease-out" },
    { transform: at(by.x * 0.07, stone - r * down - 16, down, turned * 0.08), offset: 0.26, easing: "ease-in" },
    { transform: at(by.x * 0.11, stone - r * down, down, turned * 0.13), offset: 0.32, easing: "cubic-bezier(.35,.1,.6,1)" },
    { transform: at(by.x, stone - r * small, small, turned), offset: 0.9, easing: "ease-in" },
    { transform: at(by.x, by.y, small, turned) },
  ];
}

/** How many coins fly at most, ms between two, and each one's way; heard.ts lays a tick on each as it lands. */
const COINS = { most: 8, apart: 40, way: 220 } as const;

/** What a place paid stands in its stamp so long before it goes, ms between two, and each one's way. */
const PAYS = { read: 900, apart: 160, way: 420 } as const;

/** What flies over the bar, and the purse, whose number waits for its first coin. */
export function Takings(props: { readonly model: Model; readonly purse: (waits: boolean) => ReactNode }) {
  const m = props.model;
  // On a page she has gone back to all of it is where it goes.
  const { shell } = useSnap(), pace = shell.back === true ? 0 : paceOf(shell.settings);
  const layer = useRef<HTMLDivElement>(null);
  const pressed = useRef<Lifted | null>(null);
  const shown = pageObs(m);
  const deck = shown?.run.deck.length ?? 0, parts = shown?.run.relics.length ?? 0, place = shown === null ? null : placeOf(shown);
  const gold = m.view?.gold ?? shown?.run.gold ?? 0;
  // A fight's coin comes in one by one from where the page says what it paid, and the purse counts from the first of them.
  const [counted, setCounted] = useState(gold);
  const [first, setFirst] = useState(false);
  const paid = pace > 0 && m.won != null && gold > counted ? gold - counted : 0;

  useEffect(() => {
    const press = (e: MouseEvent): void => {
      if (!(e.target instanceof Element)) return;
      pressed.current = lift(e.target);
      laidDown.at = null;
      ringOf(e.target);
    };
    addEventListener("click", press, true);
    return () => removeEventListener("click", press, true);
  }, []);

  // A step gives her a thing: while the page she pressed it on still stands, it flies.
  // On a slow line it lies there until the next page's pictures are here, and what she pressed fills as they come.
  const stands = standing(m), gives = stands === null ? givesHer(m.shown, m.obs) : null;
  useLayoutEffect(() => {
    if (stands?.what !== "page") return;
    const press = hisPress();
    press.waits(true, () => comeOf(stands));
    return () => (press.waits(false), press.ends());
  }, [stands]);
  useLayoutEffect(() => {
    const thing = gives !== null && laidDown.at !== null ? liftLaid(laidDown.at) : pressed.current, over = layer.current;
    if (gives === null || thing === null || over === null || pace === 0) return;
    [pressed.current, laidDown.at] = [null, null];
    const bar = over.closest('[data-region="run-bar"]') ?? over.parentElement!;
    const sticks = gives === "card" ? document.querySelector("[data-next-sticker]") : null;
    const goal = sticks ?? (gives === "card" ? document.querySelector(DECK) : (bar.querySelector("[data-next-part]") ?? bar));
    if (goal === null) return;
    const to = designRect(goal), { at, begins = 1 } = thing, small = (sticks !== null ? to.w * 0.8 : gives === "card" ? 24 : PART) / at.w;
    const end = { x: sticks !== null ? to.x + to.w / 2 : to.x + (gives === "card" ? 14 : 0), y: to.y + to.h / 2 };
    const home = designRect(over);
    Object.assign(thing.copy.style, { position: "absolute", margin: "0", left: `${at.x - home.x}px`, top: `${at.y - home.y}px`, width: `${at.w}px`, height: `${at.h}px`, transformOrigin: "50% 50%", visibility: "visible" });
    over.append(thing.copy);
    const by = { x: end.x - at.x - at.w / 2, y: end.y - at.y - at.h / 2 };
    const ms = HOLDS[gives] * pace, lifts = 60 * pace;
    // No Brakes comes down off its bolt onto the kerb and rolls along it to where her parts are, a wheel all the way.
    const kerb = gives === "wheel" ? document.querySelector('[data-region="kerb"]') : null, stone = kerb === null ? null : designRect(kerb).y - (at.y + at.h / 2);
    const rolls = stone === null ? null : rolling(at.w, by, stone, small, thing.turned ?? 0);
    const moves = [
      thing.copy.animate(
        rolls ?? [
          { transform: `translate(0, 0) scale(${begins})`, easing: "ease-out" },
          { transform: `translate(0, -10px) scale(${1.04 * begins})`, offset: lifts / ms, easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: `translate(${by.x}px, ${by.y}px) scale(${small})` },
        ],
        { duration: ms, fill: "forwards" },
      ),
      thing.from.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms, fill: "forwards" }),
      ...thing.rest.map((el, i) => el.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 90px", opacity: 0 }], { duration: PACE.flip * pace, delay: i * PACE.away * pace, easing: CURVE.fall, fill: "forwards" })),
    ];
    return () => {
      for (const x of moves) x.cancel();
      thing.copy.remove();
    };
  }, [gives]);

  // The cards a won fight offers are dealt, behind the fight or behind the part it paid first.
  useLayoutEffect(() => {
    const after = had?.place === "parts" ? 0 : had?.place === "encounter" && m.won != null ? DEALT_AFTER : null;
    return place === "cards" && after !== null && pace > 0 ? deal(pace, after) : undefined;
  }, [place]);

  // What the fight's place paid and is hers already, or waits for her further on, goes where it goes: out of the stamp that
  // says who paid, once that has been read.
  useLayoutEffect(() => {
    const over = layer.current;
    if (had?.place !== "encounter" || place === "encounter" || pace === 0 || over === null) return;
    const home = designRect(over);
    const gone = [...document.querySelectorAll<HTMLElement>("[data-place-pays] [data-flies-to]")].flatMap((from, i) => {
      const goal = document.querySelector(from.getAttribute("data-flies-to")!);
      if (goal === null) return [];
      const a = designRect(from), b = designRect(goal), copy = copyOf(from);
      Object.assign(copy.style, { position: "absolute", margin: "0", left: `${a.x - home.x}px`, top: `${a.y - home.y}px`, width: `${a.w}px`, height: `${a.h}px` });
      over.append(copy);
      const by = { x: b.x + b.w / 2 - a.x - a.w / 2, y: b.y + b.h / 2 - a.y - a.h / 2 };
      const time = { duration: PAYS.way * pace, delay: (PAYS.read + PAYS.apart * i) * pace };
      const goes = copy.animate([{ transform: "translate(0, 0) scale(1)" }, { transform: `translate(${by.x * 0.4}px, ${by.y * 0.3}px) scale(1.7)`, offset: 0.4 }, { transform: `translate(${by.x}px, ${by.y}px) scale(1)` }], { ...time, easing: "ease-in", fill: "both" });
      goes.onfinish = () => {
        copy.remove();
        knock(goal, PACE.letGo * pace);
      };
      return [() => (goes.cancel(), copy.remove())];
    });
    return () => gone.forEach((end) => end());
  }, [place]);

  // It is there: the deck knocks as it counts, and a part as it is on.
  useLayoutEffect(() => {
    const bar = layer.current?.closest('[data-region="run-bar"]');
    if (had !== null && deck > had.deck && pace > 0) knock(document.querySelector(DECK), PACE.letGo * pace);
    if (had !== null && parts > had.parts && pace > 0) knock(bar?.querySelector('[data-region="parts"] > :last-child'), PACE.letGo * pace);
    if (shown !== null) had = { deck, parts, place };
  }, [deck, parts, place]);

  useLayoutEffect(() => {
    if (counted === gold) return;
    const over = layer.current;
    const from = document.querySelector('[data-region="won"] [role="img"]');
    const purse = over?.closest('[data-region="run-bar"]')?.querySelector(`[${ATTR.valueOf}="gold"]`)?.parentElement;
    const picture = purse?.querySelector<HTMLElement | SVGElement>("svg, img");
    if (paid === 0 || over == null || from === null || purse == null || picture == null) return setCounted(gold);
    const a = designRect(from), b = designRect(picture), home = designRect(over);
    const n = Math.min(COINS.most, paid);
    const flying = Array.from({ length: n }, (_, i) => {
      const coin = picture.cloneNode(true) as HTMLElement | SVGElement;
      Object.assign(coin.style, { position: "absolute", left: `${a.x - home.x}px`, top: `${a.y - home.y + a.h / 2 - b.h / 2}px`, width: `${b.w}px`, height: `${b.h}px` });
      over.append(coin);
      const [x, y] = [b.x - a.x, b.y + b.h / 2 - a.y - a.h / 2];
      const goes = coin.animate(
        [
          { transform: "translate(0, 0) scale(1.5)", opacity: 1 },
          { transform: `translate(${x * 0.45}px, ${y * 0.62 - 26}px) scale(1.35)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
        ],
        { duration: COINS.way * pace, delay: COINS.apart * i * pace, easing: "ease-in", fill: "both" },
      );
      goes.onfinish = () => {
        coin.remove();
        if (i === 0) setFirst(true);
        if (i === n - 1) setCounted(gold), setFirst(false);
        knock(picture, PACE.knock * pace);
      };
      return { coin, goes };
    });
    return () => {
      for (const { coin, goes } of flying) goes.cancel(), coin.remove();
    };
  }, [gold, counted]);

  return (
    <>
      {props.purse(paid > 0 && !first)}
      <div ref={layer} aria-hidden="true" inert data-fx="takings" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: "calc(var(--z-dialog) + 1)", pointerEvents: "none" }} />
    </>
  );
}

/** Deals the cards offered (turns.ts `deals`), the first of them `after` ms from now, and gives what ends it; a press before all of them lie open turns them all at once and takes none. */
function deal(pace: number, after: number): () => void {
  const root = document.documentElement;
  root.setAttribute("data-deals", "");
  root.style.setProperty("--deals-after", `${after * pace}ms`);
  const end = (): void => {
    clearTimeout(over);
    root.removeAttribute("data-deals");
    root.style.removeProperty("--deals-after");
    removeEventListener("click", all, true);
    removeEventListener("keydown", all, true);
  };
  const all = (e: Event): void => {
    if (e.target instanceof Element && e.target.closest('[data-region="run-bar"], [data-region="corner"]') !== null) return;
    e.preventDefault();
    e.stopPropagation();
    end();
  };
  addEventListener("click", all, true);
  addEventListener("keydown", all, true);
  const over = window.setTimeout(end, (after + DEALS_MS) * pace);
  return end;
}
