// A number of the fight's page while a card is under the pointer: what it would be with that card played stands in its
// place, in the page's own light, and what it is steps aside, small, before a small arrow or over the new one, so that
// both are read at once and which way it goes with them. What was there stands aside from the first frame and only the
// new number comes in, so no two ever cross. Nothing else on the page moves for it. What the numbers are is would.ts's.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { tooSlowFor } from "../../../packages/shell/src/stage/clock.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { comesDown, pageRate } from "./pace.ts";
import { SIGN_RED } from "./skin/palette.ts";

/** What hangs on a card nobody has seen: no number, but the sign that a hidden move has. */
export const UNSURE = "unsure";
/** A number after the card, where it can be known. */
export type N = number | typeof UNSURE;

/** The room of the arrow after a number that steps to the left, in its own em. */
export const ARROW = 0.55;

/** How long a new number takes to come in, in ms: none with motion off. The fight's page sets it once (`wouldPace`). */
const PACE = "var(--would-ms, 0ms)";
export const wouldPace = (still: boolean): CSSProperties => ({ ["--would-ms" as string]: still ? "0ms" : "90ms" });
/** When whoever a landing goes over as `nth` is reached, on his bar (land.tsx) and in the number on him (sum.tsx `WillHit`): one after another, all of three men within the glance that finds the first. */
export const reachedAt = (nth: number): CSSProperties => (nth <= 0 ? {} : { animation: `skate-reached calc(${PACE} * 2) ease-out calc(${PACE} * ${2 * nth}) backwards` });
export const WOULD_FRAMES = `@keyframes skate-would { from { opacity: 0; transform: translateY(0.18em) } }
@keyframes skate-reached { from { opacity: 0 } }
[data-was="left"]::after { content: "\\203A"; position: absolute; left: 100%; width: ${ARROW}em; text-align: center; }`;

/** What a card would change, on the page's iron, and on a landing's paper. */
export const WOULD_INK = "var(--hot)";
export const WOULD_ON_PAPER = "color-mix(in srgb, var(--hot) 46%, #000)";
/** A number the card makes worse for her. */
export const WORSE_INK = SIGN_RED;
export const WORSE_ON_PAPER = `color-mix(in srgb, ${SIGN_RED} 70%, #000)`;
/** Which way a number is the worse for her: Block, Grip and the line as they go down, a hit, a hit held and the sand as they go up. */
export type Worse = "less" | "more";
/** The colour a number comes in with the card: one for whatever gets worse, wherever on the page it stands. */
export function wayInk(now: number, then: N | undefined, worse: Worse = "less", on: { readonly would: string; readonly worse: string } = ON_IRON): string {
  return typeof then === "number" && (worse === "less" ? then < now : then > now) ? on.worse : on.would;
}
const ON_IRON = { would: WOULD_INK, worse: WORSE_INK } as const;
export const ON_PAPER = { would: WOULD_ON_PAPER, worse: WORSE_ON_PAPER } as const;
/** A sign that comes with the card. */
export const wouldCome = (ink: string = WOULD_INK): CSSProperties => ({ color: ink, animation: `skate-would ${PACE} ease-out` });
/** What the card would take away: struck out where it stands. */
export const WOULD_GO: CSSProperties = { opacity: 0.45, textDecoration: "line-through" };

/** Where a number steps aside to: left of its place, or over it. `gap`: how far past its own edge. `ink`: its colour there, where it leaves its own ground. */
export type Aside = { readonly to: "left" | "over"; readonly size: number; readonly gap?: number; readonly ink?: string };
const aside = ({ to, size, gap = 0, ink }: Aside): CSSProperties => ({
  ...(to === "left" ? { transform: `translateX(calc(-100% - ${gap}px)) scale(${size}) translateX(-${ARROW}em)`, transformOrigin: "100% 60%" } : { transform: `translateY(calc(-74% - ${gap}px)) scale(${size})`, transformOrigin: "50% 60%" }),
  ...(ink === undefined ? {} : { color: ink }),
});

/** Whether what comes to stand on the page now is what it said of the card before (would.ts `useWould`): a number then is there at once and only comes down onto its place. */
export const Foretold = createContext(false);
/**
 * On a number that was foretold, and on one that counts here (`takes`): the shell doesn't count up to it as well
 * (packages/shell/src/ui/numbers.ts). Regressions (2026-12-23, traced): with a line lying, the 23 a card promised at every
 * foe's feet went back to 20 as it lay down and ran up to 23; and on a slow page each number of a count was counted up to.
 */
const useSaid = (takes?: Takes): Readonly<Record<string, string | undefined>> => ({ [ATTR.valueSaid]: useContext(Foretold) || takes?.roll !== undefined || takes?.clicks !== undefined ? "" : undefined });
/** Whether nobody would see a number on its way for so long: it stands where it goes at once. */
const unseenFor = (ms: number): boolean => document.visibilityState === "hidden" || tooSlowFor(ms);

/**
 * How a number takes its new value, in ms at Normal: `after` a wait, running up to it for `roll`, or coming down onto its
 * place from `slam` times its size. `fresh`: it comes down from so many times its size where there was none before.
 * `clicks`: it goes up one at a time, each so long after the one before.
 */
export type Takes = { readonly after?: number; readonly roll?: number; readonly slam?: number; readonly fresh?: number; readonly clicks?: number };

/** What is written while a number is on its way to `now`. */
function useTaken(now: string, takes: Takes | undefined, box: RefObject<HTMLElement | null>): string {
  const was = useRef(now);
  const said = useContext(Foretold);
  const [on, setOn] = useState<string | null>(null);
  useLayoutEffect(() => {
    if (takes?.fresh !== undefined) comesDown(box.current, takes.fresh, said ? 0 : takes.after);
  }, []);
  useLayoutEffect(() => {
    const from = was.current;
    was.current = now;
    const k = takes === undefined || from === now ? 0 : pageRate();
    if (takes === undefined || k === 0) return;
    if (said) return takes.slam === undefined ? undefined : comesDown(box.current, takes.slam);
    const { after = 0, slam, clicks } = takes;
    const [a, b] = [wholeIn(from), wholeIn(now)];
    const ups = clicks !== undefined && a !== null && b !== null && b > a ? b - a : 0;
    const roll = ups > 0 ? clicks! * (ups - 1) : (takes.roll ?? 0);
    if (unseenFor((after + roll) * k)) return slam === undefined ? undefined : comesDown(box.current, slam);
    const t0 = performance.now();
    let raf = 0;
    /** What a frame asks for is drawn in that frame: left to React it came with the next, and on a slow page the old number stood for one more. */
    let draws: (on: string | null) => void = setOn;
    const step = (): void => {
      const t = (performance.now() - t0) / k - after;
      if (t >= 0 && (t >= roll || a === null || b === null)) {
        draws(null);
        if (slam !== undefined) comesDown(box.current, slam);
        return;
      }
      draws(t < 0 || a === null || b === null ? from : now.replace(/[\d,]+/, (ups > 0 ? a + Math.floor(t / clicks!) + 1 : Math.round(a + ((b - a) * t) / roll)).toLocaleString("en-US")));
      raf = requestAnimationFrame(step);
    };
    step();
    draws = (x) => flushSync(() => setOn(x));
    return () => {
      cancelAnimationFrame(raf);
      setOn(null);
    };
  }, [now]);
  return on ?? now;
}
/** A number by itself that comes to its new value so. */
export function Taking(props: { readonly now: string; readonly unseen?: boolean; readonly takes: Takes; readonly attrs?: Readonly<Record<string, string | undefined>>; readonly style?: CSSProperties }) {
  const box = useRef<HTMLSpanElement>(null);
  return (
    <span ref={box} {...props.attrs} {...useSaid(props.takes)} style={{ display: "inline-block", ...props.style, ...(props.unseen === true ? UNSEEN : {}) }}>
      {useTaken(props.now, props.takes, box)}
    </span>
  );
}
const UNSEEN: CSSProperties = { visibility: "hidden" };
/** A whole number as the page writes it, its sign aside; null for one written shorter. */
const wholeIn = (text: string): number | null => (/^[+×−]?[\d,]+$/.test(text) ? Number(text.replace(/[^\d]/g, "")) : null);

/** What was there `ms` at Normal ago: a thing drawn late takes all it says with it. `key` says whether it changed. What was said before is there at once. */
export function useLater<T>(value: T, key: string, ms: number): T {
  const said = useContext(Foretold);
  const [seen, setSeen] = useState({ key, value });
  useLayoutEffect(() => {
    const wait = said || unseenFor(ms * pageRate()) ? 0 : ms * pageRate();
    if (wait === 0) return setSeen({ key, value });
    const timer = setTimeout(() => setSeen({ key, value }), wait);
    return () => clearTimeout(timer);
  }, [key]);
  return said || seen.key === key ? value : seen.value;
}

/**
 * A number, `now` as the page writes it. `would`: what it would be, as the page would write it; the same or none changes
 * nothing. `anew`: what stands before it changes, so it is told again though it reads the same. `size`: the px it is
 * written at with the card, where it is not the size it has. `holds`: another number stands right after it, so it takes
 * the room of the longer of the two. `unseen`: there is nothing it is the number of now, so nothing stands there, whatever
 * it is on its way to; what a card looked at would make it still does.
 */
export function Num(props: { readonly now: string; readonly would?: string | undefined; readonly by: Aside; readonly anew?: boolean; /** How it comes to a new `now`; absent, it is there at once. */ readonly takes?: Takes | undefined; /** The sign that goes aside with it, where it changes too. */ readonly sign?: ReactNode; readonly ink?: string; readonly size?: number; readonly holds?: boolean; readonly unseen?: boolean; readonly attrs?: Readonly<Record<string, string | undefined>>; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const { would, by, ink = WOULD_INK } = props;
  const box = useRef<HTMLSpanElement>(null);
  const now = useTaken(props.now, props.takes, box);
  const stands = useSaid(props.takes);
  const changes = would !== undefined && (would !== now || props.anew === true);
  // It grows to the right where the old one goes left or another stands after it, else both ways.
  const from = props.holds === true || by.to === "left" ? ({ left: 0, justifyContent: "flex-start" } as const) : ({ left: "50%", justifyContent: "center" } as const);
  return (
    <span ref={box} style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", ...(props.holds === true && changes && would !== UNSURE ? { minWidth: `${Math.max(now.length, would.length)}ch` } : {}), ...props.style }}>
      <span {...props.attrs} {...stands} {...(changes ? { "data-was": by.to } : {})} style={{ position: "relative", display: "inline-block", ...(changes ? { ...aside(by), opacity: 0.8 } : {}), ...(props.unseen === true ? UNSEEN : {}) }}>
        {changes && props.sign}
        {now}
      </span>
      {changes && (
        <span aria-hidden="true" data-would={would} style={{ position: "absolute", top: 0, bottom: 0, width: 0, display: "flex", alignItems: "center", ...from, ...(props.size === undefined ? {} : { fontSize: props.size }) }}>
          <span style={{ flex: "none", ...wouldCome(ink) }}>{would === UNSURE ? <Glyph name="unknown" size={18} style={{ width: "0.9em", height: "0.9em" }} /> : would}</span>
        </span>
      )}
      {props.children}
    </span>
  );
}
