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
import { JAR, PAYS_MS, PEARL, TAKES_MS, pearlsSeen } from "./times.ts";

/** What a duration is multiplied by: 1 at normal speed, less at Fast, 0 where nothing moves. */
export function usePace(): number {
  const { settings } = useSnap().shell;
  return levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed];
}

/** What stands on the page as `data-goes`, and the part of the bar it goes to. */
type Going = { readonly what: string; readonly to: string };
/** The parts of the bar, by what is kept there. */
export const BAR = { jars: '[data-region="jars"] .m-thing[data-empty]', strip: ".m-next", deck: '[data-control="deck"]', purse: '[data-region="run-bar"] [data-value-of="gold"]', health: '[data-region="run-bar"] [data-value-of^="hp"]' } as const;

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

/** What an entry's sheet goes by (entry.tsx): a copy of it takes them along. */
const SIZES = ["--e", "--name", "--title", "--apart", "--mini"];
/** A copy of `el` on the page's top, where `el` stands; and how far from there to the middle of `to`, all in the page's own px. */
export function lift(page: HTMLElement, el: Element, to: Element): { readonly copy: HTMLElement; readonly by: readonly [x: number, y: number]; readonly small: number } {
  const p = page.getBoundingClientRect(), k = p.width / page.offsetWidth || 1, a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), copy = document.createElement("span");
  copy.className = "m-lifted";
  copy.style.cssText = `left:${(a.left - p.left) / k}px;top:${(a.top - p.top) / k}px;width:${a.width / k}px;height:${a.height / k}px`;
  const as = getComputedStyle(el);
  for (const name of SIZES) copy.style.setProperty(name, as.getPropertyValue(name));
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
    // Taken back and bought once more, it goes once more.
    if (key === "") setThere("");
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

/** What she has just paid here, `paid` pearls of it, goes from her purse to `to` and drops in there; `falls` as the first of them does. */
export function usePays(to: RefObject<HTMLElement | null>, paid: number, falls: () => void): void {
  const pace = usePace(), going = useRef(new Set<() => void>());
  // They are on their way still when the page has done with what she bought.
  useEffect(() => { const all = going.current; return () => all.forEach((stop) => stop()); }, []);
  useLayoutEffect(() => {
    const end = to.current, on = end?.closest<HTMLElement>(".m-page"), purse = on?.querySelector(BAR.purse);
    if (end === null || on == null || purse == null || paid <= 0 || pace === 0) return;
    const p = on.getBoundingClientRect(), k = p.width / on.offsetWidth || 1, a = purse.getBoundingClientRect(), b = end.getBoundingClientRect();
    const mid = (r: DOMRect): readonly [number, number] => [((r.left + r.right) / 2 - p.left) / k, ((r.top + r.bottom) / 2 - p.top) / k];
    const [x0, y0] = mid(a), [x1, y1] = mid(b);
    for (let i = 0; i < pearlsSeen(paid); i++) {
      const pearl = document.createElement("span"), wide = 0.3 * b.width / k * (((i * 5) % 7) / 3 - 1);
      pearl.className = "m-lifted m-paid-pearl";
      pearl.innerHTML = `<svg viewBox="1.5 1.5 21 21">${SIGNS["pearl"]!}</svg>`;
      pearl.style.cssText = `left:${x0 - 13}px;top:${y0 - 13}px;width:26px;height:26px`;
      on.append(pearl);
      // Thrown: up out of the purse, over, and down into it from above.
      const [x, y] = [x1 - x0 + wide, y1 - y0], over = Math.min(0, y) - 70 - 9 * (i % 3);
      const flight = pearl.animate([
        { transform: "translate(0, 0) scale(.6)", easing: "cubic-bezier(.2, .5, .5, 1)" },
        { transform: `translate(${0.56 * x}px, ${over}px) scale(1.15)`, offset: 0.55, easing: "cubic-bezier(.5, 0, .85, .5)" },
        { transform: `translate(${x}px, ${y}px) scale(.8)` },
      ], { duration: PAYS_MS * pace, delay: PEARL.apart * i * pace, fill: "both" });
      const stop = (): void => { flight.cancel(); pearl.remove(); };
      going.current.add(stop);
      flight.onfinish = () => { going.current.delete(stop); stop(); if (i === 0) falls(); };
    }
  }, [paid]);
}

/** What a jar is called, for as long as one reads it: twice one lay in there that nobody had seen come (player 10, 2026-12-24). It stands beside the jar in the line of what the fight paid; beside its place on the bar it lay over the deck (2026-12-28). */
function nameJars(on: HTMLElement, jars: readonly HTMLElement[]): HTMLElement {
  const p = on.getBoundingClientRect(), k = p.width / on.offsetWidth || 1, r = jars.at(-1)!.getBoundingClientRect(), says = document.createElement("span");
  says.className = "m-jar-name";
  says.setAttribute("aria-hidden", "true");
  says.append(...jars.map((jar) => Object.assign(document.createElement("span"), { textContent: jar.dataset["name"] ?? "" })));
  says.style.cssText = `left:${(r.right - p.left) / k + 8}px;top:${((r.top + r.bottom) / 2 - p.top) / k}px`;
  on.append(says);
  says.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], 6000).onfinish = () => says.remove();
  return says;
}

/** The jars a won fight left go from where the page names them to their places on the bar, which stand empty until then. */
export function useJars(page: RefObject<HTMLElement | null>, n: number): void {
  const pace = usePace();
  useLayoutEffect(() => {
    const on = page.current;
    if (on === null || n === 0) return;
    const named = [...on.querySelectorAll<HTMLElement>('[data-region="paid"] .m-jar')], places = [...on.querySelectorAll<HTMLElement>('[data-region="jars"] > .m-thing:not([data-empty])')].slice(-n), last = places.at(-1);
    let says: HTMLElement | undefined;
    if (pace === 0) {
      if (named.length > 0) says = nameJars(on, named);
      return () => says?.remove();
    }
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
          if (place === last) says = nameJars(on, named);
          sayTouch("back", { kind: "control", id: "jar-lands" });
        };
      }, (JAR.after + JAR.apart * i) * pace);
      return [() => { clearTimeout(rises); end(); }];
    });
    return () => { ends.forEach((end) => end()); says?.remove(); };
  }, []);
}
