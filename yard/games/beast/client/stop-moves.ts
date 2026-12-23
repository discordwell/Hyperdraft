// Moves the things of a page as something is done at a stop (stops.ts): the page's own things, by the clock of the replay
// that tells it, from where they stand. The page after draws them anew, so each is put back as it stood.

import type { RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { run, useMoves } from "./door.tsx";
import type { Model } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import type { Stop } from "./stops.ts";
import { STOPS, stopOf } from "./stops.ts";
import { pageObs } from "./table.tsx";

/** A thing on the page by its middle and its size, in the page's own px from a corner. */
export type Spot = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** What moves on a page: where a thing stands on it, and a thing taken in hand, which is put back once all is done. */
export type Hands = {
  /** The middle of `el`, or of a place on the glass, and its size, from the host's corner. */
  readonly at: (el: Element | DOMRect) => Spot;
  readonly takes: <E extends HTMLElement | SVGElement>(el: E) => E;
};

/** Where the bar keeps what is got: his deck, his trophies' next place, his prize money. Null with none on the page. */
export function kept(hands: Hands, what: "deck" | "trophies"): Spot | null {
  const bar = document.querySelector('[data-region="run-bar"]');
  const deck = bar?.querySelector(`[data-value-of="${VALUE.deck}"]`)?.parentElement ?? null;
  if (bar == null || deck === null) return null;
  const at = hands.at(deck);
  if (what === "deck") return at;
  // The next trophy stands after those he has (a phone's chip holds them all); the first of them, before the deck.
  const row = bar.querySelector('[data-region="relics"]');
  if (row === null) return { ...at, x: at.x - at.w / 2 - 20 };
  const has = hands.at(row);
  return row.hasAttribute("data-held-more") ? has : { ...has, x: has.x + has.w / 2 + 10 };
}

/** What a hand on a thing changes of it, and gives back. */
const TAKEN = ["transform", "transform-origin", "clip-path", "opacity", "visibility", "z-index", "position"] as const;

/** What is at a place in the bar gets something: it jumps, `u` from 0 to 1. */
export const jumps = (u: number): string => (u <= 0 || u >= 1 ? "" : `scale(${1 + 0.32 * Math.sin(Math.PI * u) * (1 - 0.4 * u)})`);

/** What the step now told does at a stop, as the page that told it still stands; null at rest. */
export const stopNow = (m: Pick<Model, "obs" | "shown">): Stop | null => stopOf(m.shown, m.obs);

/** The room of the plan he is on his way to, as the page that told it still stands; null at rest. */
export const walksTo = (m: Pick<Model, "obs" | "shown">): string | null => ((stop) => (stop?.on === "walks" ? stop.to : null))(stopNow(m));

/** Calls `draw` on every frame of the replay with how far it is, in ms at Normal, until what it gives back is called. */
function told({ clock, replayer }: ReturnType<typeof useStore>, draw: (t: number) => void): () => void {
  let on = true;
  const frame = (): boolean => {
    const p = replayer.progress();
    if (on && p !== null) draw(p.t / Math.max(p.factor, 0.01));
    return on;
  };
  frame();
  clock.loop(frame);
  return () => void (on = false);
}

/** His prize money as the page says it: less by the price once his coin is in the slot. The shell counts it down (its ui/numbers.ts). Null off a run. */
export function useMoney(m: Pick<Model, "obs" | "shown">): number | null {
  const store = useStore();
  const stop = stopNow(m), was = pageObs(m)?.run.gold ?? null;
  const pays = stop?.on === "buys" || stop?.on === "takesOut";
  const [isIn, set] = useState(false);
  useLayoutEffect(() => {
    if (!pays) return;
    const ends = told(store, (t) => set(t >= STOPS.pays.coin));
    return () => (ends(), set(false));
  }, [store, pays]);
  return pays && isIn ? (m.obs?.run.gold ?? was) : was;
}

/**
 * While `of` names something being done, draws it on every frame of its replay with how far that is, in ms at Normal.
 * `begin` measures the page once, as it stood, and gives what draws.
 */
export function useStop(host: RefObject<HTMLElement | null>, of: string | null, begin: (host: HTMLElement, hands: Hands) => (t: number) => void): void {
  const store = useStore();
  const latest = useRef(begin);
  latest.current = begin;
  useLayoutEffect(() => {
    const el = host.current;
    if (of === null || el === null) return;
    const was = new Map<HTMLElement | SVGElement, readonly string[]>();
    const r = el.getBoundingClientRect(), k = r.width / el.offsetWidth || 1;
    const draw = latest.current(el, {
      at: (x) => {
        const b = x instanceof Element ? x.getBoundingClientRect() : x;
        return { x: (b.left + b.width / 2 - r.left) / k, y: (b.top + b.height / 2 - r.top) / k, w: b.width / k, h: b.height / k };
      },
      takes: (x) => {
        if (!was.has(x)) was.set(x, TAKEN.map((name) => x.style.getPropertyValue(name)));
        return x;
      },
    });
    const ends = told(store, draw);
    return () => {
      ends();
      for (const [x, stood] of was) TAKEN.forEach((name, i) => x.style.setProperty(name, stood[i]!));
    };
  }, [store, host, of]);
}

/** How long a head is shaken, in ms, and how far. */
const NO = { ms: 300, far: 10 } as const;

/** What takes no press now, `is` true, shakes its head under one. A control that is off makes no click, so the press is read where it lands. */
export function useShakesHead(at: RefObject<HTMLElement | null>, is: boolean): void {
  const { clock } = useStore();
  const moves = useMoves();
  useLayoutEffect(() => {
    if (!is || !moves) return;
    let stop = (): void => {};
    const pressed = (e: PointerEvent): void => {
      const el = at.current;
      if (el === null || e.button !== 0 || !el.contains(document.elementFromPoint(e.clientX, e.clientY))) return;
      stop();
      stop = run(clock, (ms) => {
        const u = Math.min(1, ms / NO.ms);
        el.style.translate = u < 1 ? `${NO.far * Math.sin(u * 5 * Math.PI) * (1 - u)}px 0` : "";
        return u < 1;
      });
    };
    addEventListener("pointerdown", pressed, { capture: true, passive: true });
    return () => {
      removeEventListener("pointerdown", pressed, { capture: true });
      stop();
      if (at.current !== null) at.current.style.translate = "";
    };
  }, [clock, moves, at, is]);
}
