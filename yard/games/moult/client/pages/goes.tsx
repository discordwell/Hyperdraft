// What she takes is seen to go where it is kept: a card to the deck, a jar to its place, a relic to the others, pearls to the
// purse. The run has it already; the replay holds the page for TAKES_MS (beats.tsx) while a copy of the thing goes over
// the page to the bar, and as it lands the bar's number follows.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import type { Model } from "../engine.tsx";
import { SIGNS } from "../signs/signs.ts";
import { COUNTS, JAR, PEARL, TAKES_MS, pearlsSeen } from "./times.ts";

/** What a duration is multiplied by: 1 at normal speed, less at Fast, 0 where nothing moves. */
export function usePace(): number {
  const { settings } = useSnap().shell;
  return levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed];
}

/** What stands on the page as `data-goes`, and the part of the bar it goes to. */
type Going = { readonly what: string; readonly to: string };
/** The parts of the bar, by what is kept there. */
export const BAR = { jars: '[data-region="jars"] .m-thing[data-empty]', strip: ".m-strip", deck: '[data-control="deck"]', purse: '[data-region="run-bar"] [data-value-of="gold"]', health: '[data-region="run-bar"] [data-value-of^="hp"]' } as const;

/** What the run has now that the page does not show yet. */
function going(was: Observation, is: Observation): readonly Going[] {
  if (was.screen.view === "encounter") return [];
  const had = new Set(was.run.deck.map((c) => c.uid)), kept = new Set(was.run.relics.map((r) => r.relic));
  return [
    ...is.run.deck.filter((c) => !had.has(c.uid)).map((c) => ({ what: `card:${c.card}`, to: BAR.deck })),
    ...is.run.relics.filter((r) => !kept.has(r.relic)).map((r) => ({ what: `relic:${r.relic}`, to: BAR.strip })),
    ...(is.run.favors ?? []).slice((was.run.favors ?? []).length).map((j) => ({ what: `jar:${j.favor}`, to: BAR.jars })),
  ];
}

/** A copy of `el` on the page's top, where `el` stands; and how far from there to the middle of `to`, all in the page's own px. */
export function lift(page: HTMLElement, el: Element, to: Element): { readonly copy: HTMLElement; readonly by: readonly [x: number, y: number]; readonly small: number } {
  const p = page.getBoundingClientRect(), k = p.width / page.offsetWidth || 1, a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), copy = document.createElement("span");
  copy.className = "m-lifted";
  copy.style.cssText = `left:${(a.left - p.left) / k}px;top:${(a.top - p.top) / k}px;width:${a.width / k}px;height:${a.height / k}px`;
  copy.append(el.cloneNode(true));
  page.append(copy);
  return { copy, by: [((b.right + b.left) / 2 - (a.left + a.right) / 2) / k, ((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2) / k], small: Math.min(1, (30 * k) / a.height) };
}
/** It rises a little and goes there. */
export const flies = (copy: HTMLElement, [x, y]: readonly [x: number, y: number], small: number, ms: number): Animation => copy.animate(
  [{ transform: "none", easing: "ease-out" }, { transform: `translate(${x * 0.06}px, ${-0.05 * copy.offsetHeight}px) scale(1.04)`, offset: 0.3, easing: "cubic-bezier(.5, 0, .8, .6)" }, { transform: `translate(${x}px, ${y}px) scale(${small})` }],
  { duration: ms, fill: "forwards" },
);
export const lands = (to: Element, ms: number, by = 1.28): void => void to.animate([{ scale: 1 }, { scale: by }, { scale: 1 }], { duration: ms, easing: "ease-out" });

/** Sends what is new to the bar while the page is held. True once it is there, and the bar may say so. */
export function useGoes(page: RefObject<HTMLElement | null>, m: Model): boolean {
  const pace = usePace(), was = m.shown, is = m.obs, held = was !== null && is !== null && was !== is;
  const now = held ? going(was, is) : [], key = now.map((g) => g.what).join();
  const [there, setThere] = useState("");
  useLayoutEffect(() => {
    const on = page.current;
    if (on === null || key === "" || pace === 0) return;
    const undo: (() => void)[] = [];
    for (const { what, to } of now) {
      const el = on.querySelector<HTMLElement>(`[data-goes="${CSS.escape(what)}"]`), end = on.querySelector(to);
      if (el === null || end === null) continue;
      const { copy, by, small } = lift(on, el, end);
      el.style.visibility = "hidden";
      const flight = flies(copy, by, small, TAKES_MS.goes * pace);
      flight.onfinish = () => {
        copy.remove();
        lands(end, TAKES_MS.lands * pace);
        setThere(key);
      };
      undo.push(() => { flight.cancel(); copy.remove(); el.style.visibility = ""; });
    }
    return () => undo.forEach((f) => f());
  }, [key]);
  return key !== "" && there === key;
}

/** A number on its way to what it is now, from what it was, or from `first` as the page opens; it sets out after `wait` ms, and later after `then`. */
export function useCounted(n: number, first = n, wait = 0, then = 0, ms: number = PEARL.counts): number {
  const pace = usePace(), [now, setNow] = useState(pace === 0 ? n : first), shows = useRef(now), opened = useRef(false);
  useEffect(() => {
    const from = shows.current, set = (x: number): void => { shows.current = x; setNow(x); }, late = opened.current ? then : wait;
    opened.current = true;
    if (pace === 0 || from === n) return set(n);
    const t0 = performance.now() + late * pace;
    let at = requestAnimationFrame(function go(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / (ms * pace)));
      set(Math.round(from + (n - from) * k));
      if (k < 1) at = requestAnimationFrame(go);
    });
    return () => cancelAnimationFrame(at);
  }, [n, pace]);
  return now;
}

/** Once, as `on` comes true, the numbers in `row` (each a `b`) are written one after another, each counted up to; the last of them lands. A press or a key, and they all stand there; it does what else it does. */
export function useCounts(row: RefObject<HTMLElement | null>, on: boolean): void {
  const pace = usePace(), done = useRef(false);
  useLayoutEffect(() => {
    if (!on || done.current) return;
    const cells = pace === 0 ? [] : [...row.current!.querySelectorAll<HTMLElement>("b")];
    if (cells.length === 0) return void (done.current = true);
    const ends = cells.map((b) => Number(b.textContent)), wide = cells.map((b) => b.offsetWidth), t0 = performance.now() + COUNTS.after * pace, last = cells.length - 1;
    let k = -1, shows = 0, at = 0;
    const waits = (i: number, yes: boolean): void => void cells[i]!.parentElement!.toggleAttribute("data-waits", yes);
    const write = (i: number, n: number): void => { if (n !== shows) cells[i]!.textContent = String((shows = n)); };
    // What is not counted yet keeps its room, so that nothing beside it moves.
    cells.forEach((b, i) => { b.style.minWidth = `${wide[i]}px`; waits(i, true); });
    const stop = new AbortController(), end = (): void => {
      if (done.current) return;
      done.current = true;
      stop.abort();
      cancelAnimationFrame(at);
      cells.forEach((b, i) => { b.textContent = String(ends[i]); b.style.minWidth = ""; waits(i, false); });
    };
    at = requestAnimationFrame(function go(t) {
      const step = (t - t0) / (COUNTS.each * pace);
      while (k < Math.min(last, Math.floor(step))) {
        if (k >= 0) write(k, ends[k]!);
        k++;
        shows = -1;
        waits(k, false);
        sayTouch("back", { kind: "control", id: k === last ? "counts-last" : "counts" });
      }
      if (k >= 0) write(k, Math.round(ends[k]! * Math.min(1, step - k)));
      if (step < last + 1) at = requestAnimationFrame(go);
      else {
        end();
        lands(cells[last]!, COUNTS.lands * pace, 1.14);
      }
    });
    window.addEventListener("pointerdown", end, { capture: true, signal: stop.signal });
    window.addEventListener("keydown", (e) => { if (!e.repeat) end(); }, { capture: true, signal: stop.signal });
    return end;
  }, [on, pace]);
}

/** The pearls a won fight paid rise from what lies there, or where nothing does from their number, and go to the purse one by one. */
export function usePearls(page: RefObject<HTMLElement | null>, pearls: number): void {
  const pace = usePace();
  useLayoutEffect(() => {
    const on = page.current, purse = on?.querySelector(BAR.purse), pearl = on?.querySelector('[data-region="paid"] [data-glyph="gold"], [data-region="paid"] svg'), fell = on?.querySelector("[data-fell]");
    if (on == null || purse == null || pearl == null || pearls <= 0 || pace === 0) return;
    const flights = Array.from({ length: pearlsSeen(pearls) }, (_, i) => {
      const { copy, by: [x, y] } = lift(on, pearl, purse), flying = copy.querySelector("[data-sign=\"paint\"]"), a = pearl.getBoundingClientRect(), f = fell?.getBoundingClientRect(), k = on.getBoundingClientRect().width / on.offsetWidth || 1;
      // The pearl alone: its oyster stays where the number is.
      if (flying !== null) flying.innerHTML = SIGNS["pearl"]!;
      // Out of what lies there, a little apart from one another.
      const [fx, fy] = f === undefined ? [0, 0] : [(f.left + f.width * (0.42 + 0.04 * ((i * 7) % 5)) - a.left - a.width / 2) / k, (f.top + f.height * (0.72 - 0.06 * (i % 3)) - a.top - a.height / 2) / k];
      const flight = copy.animate(
        [{ transform: `translate(${fx}px, ${fy}px) scale(.8)`, opacity: 0 }, { transform: `translate(${fx}px, ${fy - 40}px) scale(1.4)`, opacity: 1, offset: 0.4, easing: "cubic-bezier(.45, 0, .8, .7)" }, { transform: `translate(${x - 16}px, ${y}px) scale(.7)`, opacity: 1 }],
        { duration: PEARL.goes * pace, delay: (PEARL.after + PEARL.apart * i) * pace, fill: "both" },
      );
      flight.onfinish = () => {
        copy.remove();
        if (i === 0) lands(purse, 160 * pace);
      };
      return () => { flight.cancel(); copy.remove(); };
    });
    return () => flights.forEach((end) => end());
  }, []);
}

/** The jars a won fight left go from where the page names them to their places on the bar, which stand empty until then. */
export function useJars(page: RefObject<HTMLElement | null>, n: number): void {
  const pace = usePace();
  useLayoutEffect(() => {
    const on = page.current;
    if (on === null || n === 0 || pace === 0) return;
    const named = [...on.querySelectorAll<HTMLElement>('[data-region="paid"] .m-jar')], places = [...on.querySelectorAll<HTMLElement>('[data-region="jars"] > .m-thing:not([data-empty])')].slice(-n);
    const ends = places.flatMap((place, i) => {
      const jar = named[i];
      if (jar === undefined) return [];
      place.toggleAttribute("data-waits", true);
      let end = (): void => void place.toggleAttribute("data-waits", false);
      // Its copy is made as it rises: by then its picture has come.
      const rises = setTimeout(() => {
        const { copy, by: [x, y], small } = lift(on, jar, place), up = `translate(0, ${-0.3 * copy.offsetHeight}px) scale(1.5)`;
        const flight = copy.animate(
          [{ transform: "none", easing: "ease-out" }, { transform: up, offset: 0.3 }, { transform: up, offset: 0.45, easing: "cubic-bezier(.5, 0, .7, .7)" }, { transform: `translate(${x}px, ${y}px) scale(${small})` }],
          { duration: JAR.goes * pace, fill: "forwards" },
        );
        const waits = end;
        end = () => { flight.cancel(); copy.remove(); waits(); };
        flight.onfinish = () => {
          end();
          lands(place, JAR.lands * pace, 1.5);
          sayTouch("back", { kind: "control", id: "jar-lands" });
        };
      }, (JAR.after + JAR.apart * i) * pace);
      return [() => { clearTimeout(rises); end(); }];
    });
    return () => ends.forEach((end) => end());
  }, []);
}
