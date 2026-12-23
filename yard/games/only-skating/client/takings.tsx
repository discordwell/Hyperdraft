// What she takes goes somewhere. A card flies from where it stood to the deck, a part to its place on the bar, and the
// coin of a won fight into her purse, coin by coin; what she left lying drops off the page. A step that gives her something
// stands still for just so long (ways.ts), and a press ends it. All of it is read off the page: the thing pressed is copied
// as it is pressed, and flies over the run bar, which every page of a run has (bar.tsx, phone/bar.tsx).

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { CURVE, PACE, paceOf } from "./pace.ts";
import type { Model, SkateObs } from "./shape.tsx";
import { CONTROL, pageObs } from "./shape.tsx";
import { DEALS_MS, HOLDS } from "./turns.ts";

/** The copy of a thing, and where it stood. */
type Lifted = { readonly copy: HTMLElement; readonly at: Rect; readonly from: HTMLElement; readonly rest: readonly HTMLElement[] };

/** Marks a page reads its controls by, which a picture of one must not have. */
const MARKS = /^(id|tabindex|role|aria-.*|data-(action-key|control|zone|thing|region|tip.*|value.*|card-uid|page))$/;

function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  for (const x of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) for (const name of x.getAttributeNames()) if (MARKS.test(name)) x.removeAttribute(name);
  return copy;
}

/** The picture of what a press takes: the card or the part pressed itself, or the one a closer look shows. */
function lift(pressed: Element): Lifted | null {
  const control = pressed.closest<HTMLElement>(`[${ATTR.actionKey}]`);
  if (control === null) return null;
  const closer = control.closest('[data-region="closer"]');
  const from = closer === null ? control : (closer.querySelector<HTMLElement>('[data-region="closer-cards"] > :last-child') ?? closer.querySelector<HTMLElement>('[data-region="closer-thing"] [data-art]')?.parentElement ?? null);
  if (from === null) return null;
  const thing = from.querySelector("[data-card]") !== null ? from : (from.querySelector<HTMLElement>("[data-art]") ?? from);
  const rest = control.closest('[data-region="reward"]') === null ? [] : [...(control.parentElement?.querySelectorAll<HTMLElement>(`:scope > [${ATTR.actionKey}]`) ?? [])].filter((x) => x !== control);
  return { copy: copyOf(thing), at: designRect(thing), from: thing, rest };
}

/** Where the page a stop opens comes out of: that stop's middle in the window (turns.ts), or, off any other page, the pointer's own place. */
function ringOf(pressed: Element): void {
  const at = pressed.closest(`[data-region="map"] [${ATTR.stop}]`)?.getBoundingClientRect(), root = document.documentElement.style;
  const set = (name: string, px: number | undefined): void => (px === undefined ? void root.removeProperty(name) : root.setProperty(name, `${px}px`));
  set("--ring-x", at === undefined ? undefined : at.x + at.width / 2);
  set("--ring-y", at === undefined ? undefined : at.y + at.height / 2);
  set("--ring-r", at === undefined ? undefined : at.width / 2);
}

/** The deck, purse and parts a page last showed: what a page that comes counts on from. */
let had: { readonly deck: number; readonly gold: number } | null = null;

const knock = (el: Element | null | undefined, ms: number): void => void el?.animate([{ scale: 1 }, { scale: 1.22, offset: 0.35 }, { scale: 1 }], { duration: ms, easing: "ease-out" });

/** The room a coin takes, and how many of them fly at most. */
const COINS = { most: 8, apart: 40, way: 260, after: PACE.page } as const;

/** What flies over the bar, and the purse, whose number waits for its first coin. */
export function Takings(props: { readonly model: Model; readonly purse: (waits: boolean) => ReactNode }) {
  const m = props.model;
  const pace = paceOf(useSnap().shell.settings);
  const layer = useRef<HTMLDivElement>(null);
  const pressed = useRef<Lifted | null>(null);
  const shown = pageObs(m);
  const deck = shown?.run.deck.length ?? 0;
  const gold = m.view?.gold ?? shown?.run.gold ?? 0;
  // A fight's coin comes in one by one where the page says what it paid.
  const [paid] = useState(() => (pace > 0 && had !== null && gold > had.gold && shown?.screen.view === "reward" ? gold - had.gold : 0));
  const [waits, setWaits] = useState(paid > 0);

  useEffect(() => {
    const press = (e: MouseEvent): void => {
      if (!(e.target instanceof Element)) return;
      pressed.current = lift(e.target);
      ringOf(e.target);
    };
    addEventListener("click", press, true);
    return () => removeEventListener("click", press, true);
  }, []);

  // A step gives her a thing: while the page she pressed it on still stands, it flies.
  const gives = givesHer(m);
  useLayoutEffect(() => {
    const [thing, over] = [pressed.current, layer.current];
    if (gives === null || thing === null || over === null || pace === 0) return;
    pressed.current = null;
    const bar = over.closest('[data-region="run-bar"]') ?? over.parentElement!;
    const goal = gives === "card" ? bar.querySelector(`[data-control="${CONTROL.deck}"]`) : (bar.querySelector('[data-region="parts"]') ?? bar.querySelector(`[${ATTR.valueOf}="gold"]`));
    if (goal === null) return;
    const to = designRect(goal), at = thing.at, small = (gives === "card" ? 24 : 26) / at.w;
    const end = { x: gives === "card" ? to.x + 14 : to.x + to.w + 16, y: to.y + to.h / 2 };
    const home = designRect(over);
    Object.assign(thing.copy.style, { position: "absolute", margin: "0", left: `${at.x - home.x}px`, top: `${at.y - home.y}px`, width: `${at.w}px`, height: `${at.h}px`, transformOrigin: "50% 50%", visibility: "visible" });
    over.append(thing.copy);
    const by = { x: end.x - at.x - at.w / 2, y: end.y - at.y - at.h / 2 };
    const ms = HOLDS[gives] * pace, lifts = 60 * pace;
    const moves = [
      thing.copy.animate(
        [
          { transform: "translate(0, 0) scale(1)", easing: "ease-out" },
          { transform: "translate(0, -10px) scale(1.04)", offset: lifts / ms, easing: "cubic-bezier(.4,0,.6,1)" },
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

  // It is there: the deck knocks as it counts.
  useLayoutEffect(() => {
    if (had !== null && deck > had.deck && pace > 0) knock(layer.current?.closest('[data-region="run-bar"]')?.querySelector(`[data-control="${CONTROL.deck}"]`), PACE.letGo * pace);
    had = { deck, gold };
  }, [deck, gold]);

  useEffect(() => {
    const over = layer.current;
    const from = document.querySelector('[data-region="won"] [role="img"]');
    const purse = over?.closest('[data-region="run-bar"]')?.querySelector(`[${ATTR.valueOf}="gold"]`)?.parentElement;
    const picture = purse?.querySelector<HTMLElement | SVGElement>("svg, img");
    if (paid === 0 || over == null || from === null || purse == null || picture == null) return setWaits(false);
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
        { duration: COINS.way * pace, delay: (COINS.after - COINS.way + 120 + COINS.apart * i) * pace, easing: "ease-in", fill: "both" },
      );
      goes.onfinish = () => {
        coin.remove();
        if (i === 0) setWaits(false);
        knock(picture, PACE.knock * pace);
      };
      return { coin, goes };
    });
    return () => {
      for (const { coin, goes } of flying) goes.cancel(), coin.remove();
    };
  }, []);

  useDeal(paid > 0, pace);

  return (
    <>
      {props.purse(waits)}
      <div ref={layer} aria-hidden="true" inert data-fx="takings" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: "calc(var(--z-dialog) + 1)", pointerEvents: "none" }} />
    </>
  );
}

/** The cards a won fight offers are dealt (turns.ts `deals`); a press before all of them lie open turns them all at once and takes none. */
function useDeal(won: boolean, pace: number): void {
  useLayoutEffect(() => {
    if (!won) return;
    const root = document.documentElement;
    root.setAttribute("data-deals", "");
    let over = 0;
    const end = (): void => {
      clearTimeout(over);
      root.removeAttribute("data-deals");
      removeEventListener("click", all, true);
      removeEventListener("keydown", all, true);
    };
    const all = (e: Event): void => {
      if (e.target instanceof Element && e.target.closest('[data-region="run-bar"]') !== null) return;
      e.preventDefault();
      e.stopPropagation();
      end();
    };
    addEventListener("click", all, true);
    addEventListener("keydown", all, true);
    over = window.setTimeout(end, DEALS_MS * pace);
    return end;
  }, []);
}

/** What the step that is told now gives her for her press, or null: read from the two pages it lies between. */
function givesHer(m: Model): "card" | "part" | null {
  const was: SkateObs | null = m.shown, is: SkateObs | null = m.obs;
  if (was === null || is === null || was === is || was.screen.view === "encounter") return null;
  if (is.run.relics.length > was.run.relics.length) return "part";
  return is.run.deck.length > was.run.deck.length ? "card" : null;
}
