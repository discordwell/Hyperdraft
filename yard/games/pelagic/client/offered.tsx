// What she is offered inside a hunt stands in the water before her and in no box: it comes from where it lies, and what she
// takes and what she leaves go where they go, and are seen to (the owner, 2026-12-23: a game's screen moves where it should
// move). Here is the place, and the move from one place to another, for whatever is offered (looking.tsx, stones.tsx,
// spent.tsx). A thing offered takes a press where it will stand from the first moment, whatever still moves.

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { Rect, Settings } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Board } from "./board/board.ts";
import type { Measure } from "./board/measure.ts";
import { lifeBox } from "./board/measure.ts";
import { homes, kinSize } from "./board/stand.ts";
import { paceOf } from "./pace.ts";
import { CONTROL } from "./shape.tsx";

/** How long a thing takes to come and to go, and how long after each other several set out, in ms at Normal. */
const MS = { comes: 250, goes: 190, apart: 55 } as const;

/**
 * Where `n` things of a size stand: in the open water between the food's number and those of the strikes, or the first of the
 * kin that swim as low, on the bed, clear of the lives. Closer together where there is not the room, and narrower, to
 * `least`. What says a `least` keeps clear of their numbers too, and stands over them where not even so there is the room.
 * `past`: right of this where there is. `whole`: as wide as they are asked for, over the hunter's side too, and only the page ends them.
 */
export function offerPlaces(stage: Rect, b: Pick<Board, "kin" | "hunter">, u: Measure, size: { readonly w: number; readonly h: number; readonly least?: number; readonly whole?: boolean }, n: number, gap: number, past = 0): readonly Rect[] {
  const at = homes(b, u), numbers = size.least === undefined ? 0 : PLATE_UNDER;
  const kin = b.kin.map((x) => {
    const p = at.get(x.uid)!, s = kinSize(x);
    return { left: stage.x + (p.x - s.w / 2) * u.k, top: stage.y + (p.y - s.h / 2) * u.k, foot: stage.y + (p.y + s.h / 2 + numbers) * u.k };
  });
  const from = stage.x + u.food.x * u.k + (u.phone ? 18 : 46), near = Math.min(gap, NEAR) * (n - 1);
  /** Those that swim beside things with their foot at `foot`, where the first of them begins, and whether the narrowest have room before it. */
  const beside = (foot: number) => kin.filter((x) => x.foot > foot - size.h && x.top < foot);
  const freeAt = (foot: number): number => Math.min(stage.x + u.front * u.k - (u.phone ? 13 : 8), ...beside(foot).map((x) => x.left - 14));
  const holds = (foot: number): boolean => freeAt(foot) - from >= n * (size.least ?? 0) + near;
  const bed = stage.y + stage.h - (u.phone ? 5 : 9), over = Math.min(bed, ...beside(bed).map((x) => x.top)) - NEAR;
  const foot = size.least !== undefined && !holds(bed) && holds(over) ? over : bed, free = freeAt(foot);
  // With no room between them it stands over the kin's side, never over her own.
  const w = Math.min(size.w, Math.max(size.whole === true ? Math.floor((stage.x + stage.w - 3 - from - near) / n) : (size.least ?? (u.phone ? LEAST.phone : LEAST.desk)), Math.floor((free - from - near) / n)));
  const gaps = Math.max(near, Math.min(gap * (n - 1), free - from - n * w));
  const all = n * w + gaps;
  const x0 = Math.max(from, Math.min(free - all, Math.max(past, stage.x + stage.w * 0.55 - all / 2)));
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gaps / Math.max(1, n - 1)), y: foot - size.h, w, h: size.h }));
}
/** The narrowest a card is still read at, and the closest two things stand. */
const LEAST = { desk: 108, phone: 98 } as const, NEAR = 12;

const mid = (r: Rect): { readonly x: number; readonly y: number } => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const STEPS = 12;

/**
 * Moves `el`, which is laid at `home`, from one place to another: along a low arc, as large as each place lets it be.
 * `ease`: "out" where it comes to rest, "in" where it goes into something. `under`: it slips under what it goes to; `over`: it comes
 * out from under where it was.
 */
export function swim(el: HTMLElement, home: Rect, from: Rect, to: Rect, o: { readonly ms: number; readonly after?: number; readonly ease: "out" | "in"; readonly tilt?: number; readonly under?: boolean; readonly over?: boolean }): Animation {
  const [h, a, b] = [mid(home), mid(from), mid(to)];
  const k = (r: Rect): number => Math.min(r.w / home.w, r.h / home.h);
  const rise = Math.min(70, Math.hypot(b.x - a.x, b.y - a.y) * 0.12);
  const frames = Array.from({ length: STEPS + 1 }, (_, i): Keyframe => {
    const t = i / STEPS;
    const e = o.ease === "out" ? 1 - (1 - t) ** 2.6 : t * t * (2.2 - 1.2 * t);
    const x = a.x + (b.x - a.x) * e - h.x;
    const y = a.y + (b.y - a.y) * e - h.y - rise * Math.sin(Math.PI * e);
    const turn = (o.tilt ?? 0) * (o.ease === "out" ? 1 - e : e);
    return { transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${k(from) + (k(to) - k(from)) * e})`, opacity: o.under === true && t > 0.86 ? (1 - t) / 0.14 : o.over === true ? Math.min(1, t * 5) : 1 };
  });
  return el.animate(frames, { duration: o.ms, delay: o.after ?? 0, fill: "both" });
}

/** The words over what is offered: the room they take, with the water under them. */
const SAID = { desk: { h: 29, size: 16, gap: 12 }, phone: { h: 24, size: 14, gap: 4 } } as const;
export const saidTall = (phone: boolean): number => SAID[phone ? "phone" : "desk"].h + SAID[phone ? "phone" : "desk"].gap;

/**
 * Between what words with their top at `y` stand: past her life where they are as high, and before the first of the kin that swim as high, and its
 * numbers. Her life goes first. Regression (a stranger on a phone, 2026-12-27): "Your mana stone" lay over half of it.
 */
export function saidRoom(stage: Rect, b: Pick<Board, "kin" | "hunter">, u: Measure, y: number): { readonly from: number; readonly end: number } {
  const at = homes(b, u);
  const life = lifeBox(u, { moves: false, doubt: false, marks: 0 });
  const [top, foot] = [(y - stage.y) / u.k, (y + SAID[u.phone ? "phone" : "desk"].h - stage.y) / u.k];
  const met = b.kin.map((k) => ({ p: at.get(k.uid)!, s: kinSize(k) })).filter(({ p, s }) => p.y - s.h / 2 < foot && p.y + s.h / 2 + PLATE_UNDER > top);
  const beside = y < stage.y + u.marenBar.y * u.k + life.h / 2 + 3;
  return { from: beside ? stage.x + u.marenBar.x * u.k + life.w / 2 + 8 : 0, end: Math.min(Infinity, ...met.map(({ p, s }) => stage.x + (p.x - s.w / 2) * u.k - 14)) };
}
/** How far a kin's numbers hang under it. */
const PLATE_UNDER = 34;

/** Its words, their middle at `x`, or as far beside it as they need to stand in `room`, and their top at `y`. */
export function Said(props: { readonly x: number; readonly y: number; readonly room?: { readonly from: number; readonly end: number }; readonly phone: boolean; readonly pace: number; readonly tip?: Parameters<typeof useTip>[0]; readonly children: ReactNode }) {
  const s = SAID[props.phone ? "phone" : "desk"];
  const tip = useTip(props.tip ?? { title: "", line: "" });
  return (
    <div role="status" data-words="prompt" className="display" {...(props.tip === undefined ? {} : tip)} style={{ position: "absolute", left: props.x, top: props.y, height: s.h, transform: props.room === undefined ? "translateX(-50%)" : `translateX(max(${props.room.from - props.x}px, min(-50%, calc(${Math.min(9999, props.room.end - props.x)}px - 100%))))`, zIndex: "calc(var(--z-live) + 1)", padding: "0 14px", boxSizing: "border-box", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 99, fontSize: s.size, lineHeight: `${s.h - 3}px`, whiteSpace: "nowrap", ...(props.tip === undefined ? { pointerEvents: "none" } : {}), ...(props.pace === 0 ? {} : { animation: `pg-said ${comesMs(props.pace)}ms ease-out both` }) }}>
      <style>{"@keyframes pg-said{from{opacity:0;translate:0 8px}}"}</style>
      {props.children}
    </div>
  );
}

/** What the hand is asked (the shell's words, over it), and BACK beside it, come as those do. */
export const AskLook = (props: { readonly settings: Pick<Settings, "motion" | "speed"> }) => {
  const pace = paceOf(props.settings);
  return pace === 0 ? null : <style>{`@keyframes pg-asks{from{opacity:0;translate:0 10px}}[data-region="choice"][role="status"],[data-control="${CONTROL.spendBack}"]{animation:pg-asks ${comesMs(pace)}ms ease-out both}`}</style>;
};

/** What takes a thing in, or gives one out, gives a little. */
export function nudge(el: Element | null, ms: number): void {
  if (ms > 0) el?.animate([{ transform: "scale(1)" }, { transform: "scale(1.28)", offset: 0.3 }, { transform: "scale(1)" }], { duration: 170, easing: "ease-out" });
}

export const comesMs = (pace: number): number => MS.comes * pace;
export const goesMs = (pace: number): number => MS.goes * pace;
export const apartMs = (pace: number): number => MS.apart * pace;

/** A thing offered comes to its place (`shows`, the i-th), a drop of mana falls into the cup (`drips`, the i-th), or a thing lands where it went: heard as it touches (audio/touch.ts `LANDS`). */
export const landed = (what: "shows" | "drips" | "hand" | "draw" | "spent" | "pool", i = 0): void => sayTouch("back", { kind: "control", id: what === "shows" || what === "drips" ? `${what}:${i}` : `lands:${what}` });

// ---- on their way ------------------------------------------------------------------------------------------------------

/** The cards on their way to a pile: the pile counts each as it lands. */
let away: { readonly draw: number; readonly spent: number } = { draw: 0, spent: 0 };
const hears = new Set<() => void>();
export function setAway(draw: number, spent: number): void {
  if (away.draw === draw && away.spent === spent) return;
  away = { draw, spent };
  for (const f of hears) f();
}
const subscribe = (f: () => void): (() => void) => {
  hears.add(f);
  return () => void hears.delete(f);
};
const read = (): typeof away => away;
export const useAway = (): typeof away => useSyncExternalStore(subscribe, read, read);
