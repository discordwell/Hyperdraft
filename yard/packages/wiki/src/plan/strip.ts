// What stands at the head of the plan's page and what its script starts from: the strip, a bar for each stop of a way with
// the chance of having met the picked thing by then, and the usual way's points of everything a stop offers. The build
// writes both into the page and the script (browser.ts) writes the strip again as he presses, so this file too takes in
// nothing but types, the odds and how a chance is said.

import { onAverage, said } from "./met.ts";
import { standsAt } from "./odds.ts";
import type { Point } from "./odds.ts";
import type { Route, RunPlan, Thing } from "./plan.ts";

export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** What the page and its script know of a point: how often it was his to take by then, and how often seen. */
export type Share = Pick<Point, "free" | "seen">;

/**
 * The usual way's shares, as the page hands them to its script. The build has worked them out for the lists already, and
 * a browser took seven to eighteen seconds over them again before the page held still (measured on 2026-12-23).
 * `things`: by the first id of each group no draw tells apart; `lists`: by the id of its kind, one or more of all a list
 * shows; `sold`: the first ids of the groups that are only ever sold.
 */
export type Usual = { readonly things: Readonly<Record<string, Sent>>; readonly lists: Readonly<Record<string, Sent>>; readonly sold: readonly string[] };
/** Share by share, his to take first and then seen; the second is left out where it is the same all along. */
type Sent = readonly [free: readonly number[], seen?: readonly number[]];

/** A share in as few figures as leave what the page says of it unchanged. */
const short = (p: number): number => [6, 8, 10].map((n) => Number(p.toFixed(n))).find((n) => said(n) === said(p)) ?? p;
export function sent(points: readonly Share[]): Sent {
  const [free, seen] = [points.map((p) => short(p.free)), points.map((p) => short(p.seen))];
  return seen.every((s, i) => s === free[i]) ? [free] : [free, seen];
}
export const got = ([free, seen = free]: Sent): readonly Share[] => free.map((f, i) => ({ free: f, seen: seen[i]! }));

/** What the strip starts on: the first rare thing a stop offers, else the first of any; never one the story brings, whose name the page keeps shut. */
export function firstPick(plan: Pick<RunPlan, "things">, offered: (id: string) => boolean): Thing | undefined {
  const open = plan.things.filter((t) => t.hidden !== true && offered(t.id));
  return open.find((t) => t.rarity === "rare") ?? open[0];
}

/** A deck's name to its colon or comma, for where all of it takes too much room. */
export const shortOf = (name: string): string => name.split(/[:,]/)[0]!;

/** How much of what he picked: the chance of one thing, or how many of `n`, of whose chances `p` is the mean. */
export const much = (p: number, n: number): string => (n === 1 ? said(p) : `${onAverage(p * n)} of ${n}`);

type Chart = Pick<RunPlan, "acts" | "stops">;
/** The stops of a way, how many of each kind: "Fight 8 · Shop 3". */
export function passedSays(plan: Chart, way: Route): string {
  const kinds = way.flat().map((s) => standsAt(s).kind);
  return plan.stops.flatMap((s) => ((n) => (n === 0 ? [] : [`${s.name} ${n}`]))(kinds.filter((k) => k === s.id).length)).join(" · ");
}

/** What a bar says when it is pointed at, line by line. The first of the shares is what the run opens with; `n`: how many things they are the mean of. */
export function barSays(plan: Chart, way: Route, shares: readonly Share[], act: number, stop: number, n = 1): readonly string[] {
  const at = 1 + way.slice(0, act).reduce((n, w) => n + w.length, 0) + stop;
  const [was, now] = [shares[at - 1]!, shares[at]!];
  const { kind, who } = standsAt(way[act]![stop]!);
  const here = now.free - was.free > 0.0005 ? `, ${n === 1 ? `${said(now.free - was.free)} of it` : `${onAverage((now.free - was.free) * n)} of them`} here` : "";
  const by = n === 1 ? "" : "On average ";
  return [
    `${plan.acts[act]!.name}, stop ${stop + 1}: ${who ?? plan.stops.find((s) => s.id === kind)?.name ?? kind}`,
    `${by}${much(now.free, n)} yours to take by now${here}`,
    ...(now.seen - now.free > 0.0005 ? [`${much(now.seen, n)} seen, shops counted`] : []),
  ];
}

/** The strip along a way. `by`: which of the two an act's number is; `n`: how many things the shares are the mean of. */
export function stripHtml(plan: Chart, way: Route, shares: readonly Share[], by: "free" | "seen", n = 1): string {
  let at = 1;
  return way
    .map((w, act) => {
      const { name } = plan.acts[act]!;
      const end = shares[at + w.length - 1]!;
      const bars = w.map((s, i) => {
        const { free, seen } = shares[at + i]!;
        const { kind } = standsAt(s);
        const as = plan.stops.find((x) => x.id === kind)?.as ?? "other";
        return `<li tabindex="0" data-act="${act}" data-stop="${i}" data-as="${as}" aria-label="${esc(barSays(plan, way, shares, act, i, n).join(". "))}"><span class="pl-col"><i style="height: ${share(seen - free)}%"></i><i style="height: ${share(free)}%"></i></span><svg viewBox="0 0 16 16"><use href="#pl-m-${esc(kind)}"/></svg></li>`;
      });
      at += w.length;
      // "Act 1", then its own name where the line has room for all of it, never a part (look.ts `.pl-bar-head`). Regression
      // (2026-12-22): on a phone each act read "Act 1: T…".
      const [first, ...rest] = name.split(/(?=: )/);
      return `<div class="pl-bar-act" style="flex-grow: ${Math.max(w.length, 1)}"><p class="pl-bar-head" title="${esc(name)}"><span><i>${esc(first!)}</i><i>${esc(rest.join(""))}</i></span><b>${esc(much(end[by], n))}</b></p><ol>${bars.join("")}</ol></div>`;
    })
    .join("");
}
/** A height in a hundred, a whole pixel of the strip being two of them. */
const share = (p: number): string => String(Number((100 * p).toFixed(1)));
