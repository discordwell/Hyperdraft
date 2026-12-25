// From one page to the next Pip stays: he goes in one flight from where he stands on the one to where he stands on the
// next, his lantern with him, while the rest changes around him, each kind of page in a way of its own (2026-12-23: all but
// one of them were the same crossfade). To the chart he climbs, and the page left sinks away under the clouds; from one act's
// chart to the next the view goes east along the coast; a trading boat's side pushes it off; a cove comes out of the mist;
// into dark water the light closes on him first; and onto the open sea, a fight's too, his light opens the page he leaves.
//
// Three things draw him: the sea (skin/theatre.tsx), a painting and the chart (road/figure.ts). turning.ts says when he
// leaves (`setsOut`); whichever draws him next asks where he comes from (`carries`, `fliesTo`).

import { play } from "./audio/hand.ts";
import { installPassageCss } from "./skin/passages.ts";

installPassageCss();

/** Where he stands, in px of the window: the middle of his feet, and how high he is from there to his feelers. */
export type Stands = { readonly x: number; readonly y: number; readonly high: number };

/** In ms at the plain speed: his flight, and each way for a page to come. */
export const PASSES = { flies: 620, climbs: 640, east: 1100, alongside: 600, mist: 640, closes: 230, opens: 620 } as const;
/** As the sea moves him (skin/theatre.tsx, `Drift`): the two are one flight. */
const FLIES = "cubic-bezier(0.3333, 0, 0.6667, 1)";

type Flight = { readonly from: Stands; to: Stands | null; starts: number; ends: number };
let flight: Flight | null = null;
/** A picture of him has taken the place of the sea's: under a page that covers it he is not there as well. */
let pictured = false;
/** Where he stands on the sea now; or where he lies there, `asleep`. */
let onSea: ((asleep: boolean) => Stands | null) | null = null;
export const seaSays = (at: ((asleep: boolean) => Stands | null) | null): void => { onSea = at; };

const PIP = '.road-figure[data-who="pip"]:not([data-when="asleep"])';
/** Where a picture of him stands: `data-feet` is his feet and his height in shares of its box (road/figure.ts). */
function standsAt(figure: HTMLElement): Stands | null {
  const said = figure.dataset["feet"]?.split(" ").map(Number), r = figure.getBoundingClientRect();
  return said === undefined || r.width === 0 ? null : { x: r.left + r.width * said[0]!, y: r.top + r.height * said[1]!, high: r.height * said[2]! };
}

/** The page `el` is left: from here he sets out, `covered` by its own picture or on the sea. */
export function setsOut(el: HTMLElement, covered: boolean, pace: number): void {
  followers = [];
  const figure = covered ? el.querySelector<HTMLElement>(PIP) : null, from = covered ? (figure === null ? null : standsAt(figure)) : onSea?.(el.dataset["slept"] !== undefined) ?? null, now = performance.now();
  flight = from === null ? null : { from, to: null, starts: now, ends: now + PASSES.flies * pace };
}

/** One page back he is simply where he was. */
export const isThere = (): void => { flight = null; };

/** Whether the sea has given him over to the page on it. */
export const givenOver = (): boolean => pictured && (flight === null || performance.now() >= flight.starts);

/** The sea has him next, at `to`: where he comes from, and how long he takes, in ms; null where he is simply there. */
export function fliesTo(to: Stands): { readonly from: Stands; readonly ms: number } | null {
  pictured = false;
  if (flight === null || performance.now() > flight.ends) return null;
  flight.to = to;
  return { from: flight.from, ms: flight.ends - flight.starts };
}

const moves = (el: Element | null | undefined): el is HTMLElement => el instanceof HTMLElement && typeof el.animate === "function";
const gone = (el: Element, with_: Animation): void => { void with_.finished.then(() => el.remove(), () => el.remove()); };
const kOf = (el: HTMLElement): number => (el.offsetWidth === 0 ? 1 : el.getBoundingClientRect().width / el.offsetWidth);

/** The page whose picture `within` is has him next: he is carried over both pages to where he stands in it. */
export function carries(within: Element): readonly Animation[] {
  const figure = within.querySelector<HTMLElement>(PIP), home = within.closest("[data-turns]")?.parentElement, now = performance.now();
  if (!moves(figure) || !moves(home) || flight === null || flight.to !== null || now > flight.ends - 200) return [];
  const to = standsAt(figure);
  if (to === null) return [];
  flight.to = to;
  // His painting may be a few frames late: he sets out then, and is there with the rest.
  const late = Math.max(0, now - flight.starts);
  for (const f of followers) f(late / (flight.ends - flight.starts));
  flight.starts += late;
  const { from } = flight, a = home.getBoundingClientRect(), r = figure.getBoundingClientRect(), k = kOf(home), [fx, fy] = figure.dataset["feet"]!.split(" ").map((n) => `${100 * Number(n)}%`);
  const it = figure.cloneNode(true) as HTMLElement, times = { duration: flight.ends - flight.starts, delay: flight.starts - now } as const;
  // What stands before him in a painting is that painting's, and so is the water that gives him back.
  for (const x of it.querySelectorAll("canvas, .fig-mirror, .fig-shade")) x.remove();
  if (figure.closest('[data-lamp="out"]') !== null) it.dataset["lamp"] = "out";
  it.setAttribute("aria-hidden", "true");
  Object.assign(it.style, { left: `${(r.left - a.left) / k}px`, top: `${(r.top - a.top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px`, zIndex: "4", pointerEvents: "none", transformOrigin: `${fx} ${fy}` });
  home.append(it);
  // The sea has him until his picture can be drawn: at the title's Continue he was gone for some frames (filmed 2026-12-23).
  const mine = flight, sheet = new Image(), seen = (): void => void requestAnimationFrame(() => { if (flight === mine) pictured = true; });
  sheet.src = /url\("(.+)"\)/.exec(it.querySelector("i")?.style.backgroundImage ?? "")?.[1] ?? "";
  void sheet.decode().then(seen, seen);
  const flies = it.animate([{ translate: `${(from.x - to.x) / k}px ${(from.y - to.y) / k}px`, scale: from.high / to.high }, { translate: "0 0", scale: 1 }], { ...times, easing: FLIES, fill: "both" });
  gone(it, flies);
  const all = [flies, figure.animate([{ opacity: 0 }, { opacity: 0 }], { duration: Math.max(1, flight.ends - now) })], after = Math.max(0, times.delay);
  if (after > 0) all.push(it.animate([{ opacity: 0 }, { opacity: 0 }], { duration: after }));
  // On the page he leaves he is not as well.
  for (const x of home.querySelectorAll<HTMLElement>("[data-leaving] .road-figure")) if (x !== it && x.matches(PIP)) x.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, delay: after, fill: "forwards" });
  return all;
}

/** His way in the px of `inside`, by the middle of him: nothing where he has none. */
function wayIn(inside: HTMLElement): { readonly from: Stands; readonly to: Stands } | null {
  if (flight === null) return null;
  const a = inside.getBoundingClientRect(), k = kOf(inside), at = (s: Stands): Stands => ({ x: (s.x - a.left) / k, y: (s.y - s.high * 0.5 - a.top) / k, high: s.high / k });
  return { from: at(flight.from), to: at(flight.to ?? flight.from) };
}
const px = (n: number): string => `${Math.round(n)}px`;
const reach = (el: HTMLElement): number => Math.hypot(el.offsetWidth, el.offsetHeight);

/** His way as what is centred on him goes it; `late`, in shares of it, that he sets out. */
function path(inside: HTMLElement, late = 0): Keyframe[] {
  const mid = { x: inside.offsetWidth / 2, y: inside.offsetHeight / 2 }, { from, to } = wayIn(inside) ?? { from: mid, to: mid };
  return [[from, 0], [from, late], [to, 1]].map(([at, offset]) => ({ "--pass-x": px((at as Stands).x), "--pass-y": px((at as Stands).y), offset: offset as number, easing: FLIES }));
}
/** What follows him now: a painting says where he goes to a little after its page has begun to come. */
let followers: ((late: number) => void)[] = [];
function follows(el: HTMLElement, inside: HTMLElement, ms: number, after = 0): Animation {
  const way = el.animate(path(inside), { duration: ms, delay: after, fill: "both" });
  if (flight?.to === null) followers.push((late) => (way.effect as KeyframeEffect).setKeyframes(path(inside, late)));
  return way;
}
const passes = (el: HTMLElement, from: number, to: number, ms: number, after: number, easing: string): Animation => el.animate([{ "--pass": px(from) }, { "--pass": px(to) }], { duration: ms, delay: after, easing, fill: "both" });

function layer(name: string, home: HTMLElement, before: Element | null = null): HTMLElement {
  const it = document.createElement("i");
  it.className = `pass ${name}`;
  it.setAttribute("aria-hidden", "true");
  it.setAttribute("data-leaving", "");
  home.insertBefore(it, before);
  return it;
}

/** Over all that lies over a page, a fight's plates and its string of lights among it: they are seen as his light gets there. */
const OVER_ALL = "var(--z-flight)";
/** The covering page `copy` is left for the open sea: his light opens it, from him out. A picture of the sea has him in it, as large as he is: that opens at once as far as his wings. */
export function opens(copy: HTMLElement, pace: number): readonly Animation[] {
  const home = copy.parentElement;
  if (home === null) return [];
  const ms = PASSES.opens * pace, near = (wayIn(copy)?.from.high ?? 40) * 1.1, far = reach(copy) * 1.36, easing = copy instanceof HTMLCanvasElement ? "linear" : "cubic-bezier(0.3333, 0, 0.6667, 0.3333)", rim = layer("pass-all pass-rim", home);
  copy.style.zIndex = rim.style.zIndex = OVER_ALL;
  copy.classList.add("pass-opens");
  // He is seen through it by now, on his way.
  if (flight !== null) for (const x of copy.querySelectorAll<HTMLElement>(PIP)) x.style.visibility = "hidden";
  const all = [follows(copy, copy, ms), passes(copy, near, far, ms, 0, easing), follows(rim, copy, ms), passes(rim, near, far, ms, 0, easing), rim.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0 }], { duration: ms, fill: "both" })];
  gone(rim, all[4]!);
  return all;
}

type Coming = { readonly el: HTMLElement; readonly home: HTMLElement; /** The page left, under it. */ readonly was: HTMLElement | null; readonly after: number; readonly pace: number };
type Way = { readonly ms: number; readonly run: (it: Coming) => readonly Animation[] };
/** `el` is seen through `mask` until the last of `all` is over. */
function masked(el: HTMLElement, mask: string, all: readonly Animation[]): readonly Animation[] {
  el.classList.add(mask);
  void Promise.allSettled(all.map((a) => a.finished)).then(() => el.classList.remove(mask));
  return all;
}

/** How each page with a picture of its own comes, by its region. */
const WAYS: Readonly<Record<string, Way>> = {
  chart: {
    ms: PASSES.climbs,
    run({ el, home, was, after, pace }) {
      const ms = PASSES.climbs * pace, times = { duration: ms, delay: after, fill: "both" } as const, at = wayIn(el)?.to ?? { x: el.offsetWidth / 2, y: el.offsetHeight / 2, high: 0 }, from = `${px(at.x)} ${px(at.y + at.high / 2)}`;
      const clouds = layer("pass-clouds", home), up = "cubic-bezier(0.12, 0.62, 0.22, 1)";
      clouds.style.zIndex = "3";
      for (const x of [el, clouds, ...(was === null ? [] : [was])]) x.style.transformOrigin = from;
      play("lift", { rate: 1 / Math.max(0.7, pace) });
      // Never so small that their own straight edge lies in the page: it did, for three frames (filmed 2026-12-24).
      const parts = clouds.animate([{ scale: 0.9, opacity: 0, easing: "linear" }, { opacity: 0.95, offset: 0.24 }, { opacity: 0.8, offset: 0.4 }, { scale: 2.7, opacity: 0 }], times);
      gone(clouds, parts);
      // The page left goes down from under him, and the sea under it grows wide.
      const sinks = was === null ? [] : [was.animate([{ scale: 1, opacity: 1, easing: "cubic-bezier(0.4, 0, 0.7, 0.4)" }, { opacity: 1, offset: 0.16 }, { scale: 0.45, opacity: 0, offset: 0.5 }, { scale: 0.45, opacity: 0 }], times)];
      return [el.animate([{ scale: 2.9, opacity: 0, easing: up }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.4 }, { scale: 1, opacity: 1 }], { ...times, fill: "backwards" }), parts, ...sinks];
    },
  },
  fence: {
    ms: PASSES.alongside,
    run({ el, was, after, pace }) {
      const ms = PASSES.alongside * pace, wide = el.offsetWidth, times = { duration: ms, delay: after, easing: ALONGSIDE, fill: "both" } as const;
      const pushed = was === null ? [] : [was.animate([{ translate: "0 0" }, { translate: "-16% 0" }], times)];
      return [...masked(el, "pass-side", [passes(el, wide + 300, 0, ms, after, ALONGSIDE)]), ...pushed];
    },
  },
  cove: {
    ms: PASSES.mist,
    run({ el, home, after, pace }) {
      const ms = PASSES.mist * pace, high = el.offsetHeight, easing = "cubic-bezier(0.35, 0.15, 0.6, 0.9)", mist = layer("pass-mist", home);
      mist.style.zIndex = "3";
      const rises = mist.animate([{ translate: "-4% 0", opacity: 1 }, { opacity: 1, offset: 0.75 }, { translate: "4% -205%", opacity: 0.4 }], { duration: ms, delay: after, easing, fill: "both" });
      gone(mist, rises);
      return [...masked(el, "pass-out-of-mist", [passes(el, 0, high + 420, ms, after, easing)]), rises];
    },
  },
  dark: {
    ms: PASSES.flies,
    run({ el, home, after, pace }) {
      const ms = PASSES.flies * pace, shuts = PASSES.closes * pace, near = Math.max(wayIn(el)?.from.high ?? 0, 60) * 1.5, far = reach(el), dark = layer("pass-all pass-dark", home, el);
      const shut = passes(dark, far * 1.2, near, shuts, after, "cubic-bezier(0.3, 0.1, 0.4, 1)"), stays = dark.animate([{}, {}], { duration: after + ms });
      gone(dark, stays);
      return [follows(dark, el, ms, after), shut, stays, ...masked(el, "pass-seen", [follows(el, el, ms, after), passes(el, 0, far * 1.7, ms - shuts, after + shuts, "cubic-bezier(0.5, 0.05, 0.8, 0.6)")])];
    },
  },
};
/** From the chart of an act that is over to the next: the beacon just lit is on the right of the one and on the left of the other. */
const EAST: Way = {
  ms: PASSES.east,
  run({ el, was, after, pace }) {
    // The two seas run into each other where they meet, and what is left of the first goes once the second is there.
    const ms = PASSES.east * pace, slides = { duration: ms * 0.8, delay: after, fill: "both", easing: "cubic-bezier(0.5, 0, 0.2, 1)" } as const, meet = px(el.offsetWidth * 0.2);
    play("lift", { rate: 0.8 / Math.max(0.7, pace) });
    const blends = el.animate([{ "--pass": meet }, { "--pass": meet, offset: 0.66, easing: "ease-in-out" }, { "--pass": "0px" }], { duration: ms, delay: after, fill: "both" });
    return [el.animate([{ translate: "80% 0" }, { translate: "0 0" }], { ...slides, fill: "backwards" }), was!.animate([{ translate: "0 0" }, { translate: "-80% 0" }], slides), ...masked(el, "pass-side", [blends])];
  },
};
/** The trading boat and what she pushes off go as one (road/trader.tsx). */
export const ALONGSIDE = "cubic-bezier(0.3, 0.5, 0.2, 1)";

/** How the page `el` comes where `was` was, `after` ms from now, and how long it takes at the plain speed; null where it has no way of its own. A trading boat that lies alongside already comes in none. */
export function wayOf(el: HTMLElement, was: HTMLElement | null): Way | null {
  const way = WAYS[el.dataset["region"] ?? ""] ?? null;
  if (way === WAYS["chart"] && was?.querySelector("[data-sailed]") != null) return EAST;
  return way === WAYS["fence"] && el.querySelector(".trader-comes")?.getAnimations().length === 0 ? null : way;
}

/** He sets out `after` ms from now, and takes as long as the page does, or longer. */
export function waitsFor(after: number, ms: number): void {
  if (flight === null) return;
  const now = performance.now(), takes = Math.max(ms, flight.ends - flight.starts);
  [flight.starts, flight.ends] = [now + after, now + after + takes];
}
