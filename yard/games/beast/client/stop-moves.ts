// Moves the things of a page as something is done at a stop (stops.ts): the page's own things, by the clock of the replay
// that tells it, from where they stand. The page after draws them anew, so each is put back as it stood.

import type { RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { run, useMoves } from "./door.tsx";
import type { BeastObs, Model } from "./shape.tsx";
import { HERO, VALUE } from "./shape.tsx";
import type { Stop } from "./stops.ts";
import { STOPS, stopOf } from "./stops.ts";
import { ease, leap } from "./skin/foe-pose.ts";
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

/** His health where the bar says it; null with no bar on the page. */
export const healthIn = (): HTMLElement | null => document.querySelector<HTMLElement>(`[data-region="run-bar"] [data-value-of="${valueField.hp(HERO)}"]`)?.parentElement ?? null;

/** What a hand on a thing changes of it, and gives back. */
const TAKEN = ["transform", "transform-origin", "clip-path", "opacity", "visibility", "z-index", "position"] as const;

/** What is at a place in the bar gets something: it jumps, `u` from 0 to 1. */
export const jumps = (u: number): string => (u <= 0 || u >= 1 ? "" : `scale(${1 + 0.32 * Math.sin(Math.PI * u) * (1 - 0.4 * u)})`);

/** What the step now told does at a stop, as the page that told it still stands; null at rest. */
export const stopNow = (m: Pick<Model, "obs" | "shown">): Stop | null => stopOf(m.shown, m.obs);

/** What the sleep now told heals him, as the Rest room still stands; null off one. */
export const sleepsNow = (m: Pick<Model, "obs" | "shown">): number | null => ((stop) => (stop?.on === "sleeps" ? stop.heals : null))(stopNow(m));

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

/** Whether the replay is past `at`, in ms at Normal; false with nothing to wait for (null). */
function usePast(at: number | null): boolean {
  const store = useStore();
  const [past, set] = useState(false);
  useLayoutEffect(() => {
    if (at === null) return;
    const ends = told(store, (t) => set(t >= at));
    return () => (ends(), set(false));
  }, [store, at]);
  return at !== null && past;
}

/** His prize money as the page says it: less by the price once his coin is in the slot. The shell counts it down (its ui/numbers.ts). Null off a run. */
export function useMoney(m: Pick<Model, "obs" | "shown">): number | null {
  const stop = stopNow(m), was = pageObs(m)?.run.gold ?? null;
  return usePast(stop?.on === "buys" || stop?.on === "takesOut" ? STOPS.pays.coin : null) ? (m.obs?.run.gold ?? was) : was;
}

/** The run as the bar's deck counts it, `o` off a stop: a card he takes or buys is in it as it lands there, before the page goes. */
export function useDeckNow(m: Pick<Model, "obs" | "shown">, o: BeastObs): BeastObs {
  const stop = stopNow(m);
  const isIn = usePast(stop?.on === "keeps" ? STOPS.keeps.lands : stop?.on === "buys" ? STOPS.buys.lands : null);
  return isIn && m.obs !== null ? { ...o, run: { ...o.run, deck: m.obs.run.deck } } : o;
}

/**
 * The card he takes of those a fight gave comes up out of its row and flies to his deck in the bar, which jumps as it
 * lands; the others sink back. `host` holds the row (`data-zone`), or is it. Regression (filmed for the coordinator,
 * 2026-12-23): it went grey with the others, and all of them swung away with the page.
 */
export function useCardComes(host: RefObject<HTMLElement | null>, stop: Stop | null): void {
  useStop(host, stop?.on === "keeps" ? `keeps ${stop.nth}` : null, (el, hands) => {
    const { out, lands } = STOPS.keeps;
    const row = el.matches("[data-zone]") ? el : el.querySelector<HTMLElement>("[data-zone]"), nth = stop?.on === "keeps" ? stop.nth : -1;
    const cards = ([...(row?.children ?? [])] as HTMLElement[]).map(hands.takes), card = cards[nth];
    const deck = document.querySelector<HTMLElement>(`[data-region="run-bar"] [data-value-of="${VALUE.deck}"]`)?.parentElement ?? null;
    if (card === undefined) return () => undefined;
    const from = hands.at(card), to = kept(hands, "deck");
    card.style.position = "relative";
    for (const x of [card, hands.takes(el), row === null || row === el ? null : hands.takes(row)]) if (x !== null) x.style.zIndex = "5";
    if (deck !== null) hands.takes(deck);
    return (t) => {
      const sinks = ease(t, 0, 200), up = ease(t, 0, out), u = ease(t, out, lands);
      for (const x of cards) if (x !== card) { x.style.opacity = String(1 - 0.7 * sinks); x.style.transform = `translateY(${10 * sinks}px) scale(${1 - 0.04 * sinks})`; }
      const far = to === null ? { x: 0, y: -from.y - from.h } : { x: to.x - from.x, y: to.y - from.y };
      card.style.visibility = t < lands ? "visible" : "hidden";
      card.style.transform = `translate(${far.x * u}px, ${far.y * u - 14 * up * (1 - u) - leap(t, out, lands, 46)}px) scale(${(1 + 0.05 * up) * (1 - u) + (26 / from.h) * u}) rotate(${8 * Math.sin(Math.PI * u)}deg)`;
      if (deck !== null) deck.style.transform = jumps((t - lands) / 110);
    };
  });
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
