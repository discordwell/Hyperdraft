// What a stop of the map tells when it is pointed at: the ways that lead there from where one stands, and all that can still
// be reached from it. The shared map (RunMap.tsx) draws it so, and a map a game draws itself asks the same two here:
// `usePointed` for the stop pointed at, `mapReach` for what lies on some way through it.
//
// The owner, 2026-12-25 (BRIEF 5.178): "I really have to mouse over to see where I can reach (this is a good feature and
// should be in the overall harness which I think it is)". Until then one game had it.

import type { DOMAttributes, FocusEvent, PointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MapFacts } from "../page.ts";
import { ATTR } from "../page.ts";
import { TIP_PRESS_MS, TIP_SLOP, holdPress } from "./hold.ts";
import { EXPLANATION } from "./explain.ts";
import { actsOf, tips } from "./Tip.tsx";

/** Where a stop or a way lies for the stop pointed at: on a way that leads there, the stop itself among them, or on one that goes on from it. */
export type Lies = "to" | "from";

/** What lies on some way from where one stands through a stop; null for what does not. */
export type MapReach = { readonly at: string; readonly stop: (id: string) => Lies | null; readonly way: (from: string, to: string) => Lies | null };

type Path = readonly [string, string];
/** The stops come to from `from` along `paths`, those among them. */
function along(from: readonly string[], paths: readonly Path[]): ReadonlySet<string> {
  const seen = new Set(from);
  for (const id of seen) for (const [a, b] of paths) if (a === id) seen.add(b);
  return seen;
}

/**
 * What lies on some way from where one stands through the stop `at`; null where no way leads there any more, for the stop
 * one stands on, and for none. `open`: the stops one may go to next, where the map does not say (`MapFacts.next`). Pure.
 */
export function mapReach(map: Pick<MapFacts, "stops" | "paths" | "at" | "next" | "shut">, at: string | null, open: readonly string[] = []): MapReach | null {
  if (at === null) return null;
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`)), gone = new Set(map.stops.filter((s) => s.been !== undefined || s.lifted !== undefined).map((s) => s.id));
  const live = map.paths.filter(([a, b]) => !shut.has(`${a}>${b}`) && !gone.has(b));
  const said = map.next !== undefined && map.next.length > 0 ? map.next : open;
  // Where nothing says what is open, for a choice here comes first or the map is only looked at, it is what the ways say.
  const first = said.length > 0 ? said : map.at === null ? map.stops.filter((s) => !map.paths.some(([, b]) => b === s.id)).map((s) => s.id) : live.flatMap(([a, b]) => (a === map.at ? [b] : []));
  const can = along(first.filter((id) => !gone.has(id)), live);
  if (!can.has(at)) return null;
  const to = along([at], live.flatMap(([a, b]): readonly Path[] => (can.has(a) && can.has(b) ? [[b, a]] : []))), from = along([at], live), ways = new Set(live.map(([a, b]) => `${a}>${b}`));
  return {
    at,
    stop: (id) => (to.has(id) || id === map.at ? "to" : from.has(id) ? "from" : null),
    way: (a, b) => (!ways.has(`${a}>${b}`) ? null : to.has(b) && (to.has(a) || (a === map.at && first.includes(b))) ? "to" : from.has(a) && from.has(b) ? "from" : null),
  };
}

/** How long a stop is still pointed at after the pointer has left it, in ms: between two stops lies open land, and the map would flicker. */
const LEFT_MS = 140;

/** What tells a map which of its stops is pointed at: the handlers of whatever holds all of it. */
export type Points = Pick<DOMAttributes<HTMLElement>, "onPointerMove" | "onPointerLeave" | "onPointerOver" | "onFocus" | "onBlur">;

/**
 * The stop of a map that is pointed at, by the mouse, by the keys that stand on it or by a finger that holds it, and the
 * handlers that say so. A finger's stays as long as the words it opened there, else until the next touch. A mouse that lies still where a page
 * comes up under it points at nothing yet. `also`: attributes that name a stop on what hangs beside one (its pay, a mark).
 */
export function usePointed(also: readonly string[] = []): readonly [string | null, Points] {
  const [at, set] = useState<string | null>(null);
  const leaves = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), hold = useRef<() => void>(() => {});
  const names = [ATTR.stop, ATTR.markOf, ...also].join(" ");
  const go = useCallback((id: string | null): void => {
    if (id === null) return void (leaves.current ??= setTimeout(() => ((leaves.current = undefined), set(null)), LEFT_MS));
    clearTimeout(leaves.current);
    leaves.current = undefined;
    set(id);
  }, []);
  useEffect(() => () => (clearTimeout(leaves.current), hold.current()), []);
  const points = useMemo((): Points => {
    const all = names.split(" "), stopOf = (e: { readonly target: EventTarget }): Element | null => (e.target as Element).closest?.(all.map((n) => `[${n}]`).join(", ")) ?? null;
    const idOf = (on: Element | null): string | null => (on === null ? null : (all.map((n) => on.getAttribute(n)).find((id) => id !== null) ?? null)), stopAt = (e: { readonly target: EventTarget }): string | null => idOf(stopOf(e));
    const mouse = (then: (e: PointerEvent) => void) => (e: PointerEvent): void => void (e.pointerType === "mouse" && then(e));
    return {
      onPointerMove: mouse((e) => void ((e.movementX !== 0 || e.movementY !== 0) && go(stopAt(e)))),
      onPointerLeave: mouse(() => go(null)),
      // A finger's comes over a stop before it presses it, and is heard here though the press is taken: with one stop's words
      // open, the press on the next one is the words' (Tip.tsx `tapWhilePinned`), and held it reads that one all the same.
      onPointerOver: (e) => {
        const on = stopOf(e), id = idOf(on);
        if (e.pointerType === "mouse" || on === null || id === null) return;
        hold.current();
        // One that no press does anything on says its words at a tap.
        hold.current = holdPress(window, e, TIP_SLOP, actsOf(on) ? TIP_PRESS_MS : 0, () => {
          go(id);
          const end = (): void => (window.removeEventListener("pointerdown", next, { capture: true }), words(), set(null));
          const next = (e: Event): void => void ((e.target as Element).closest?.(EXPLANATION) == null && end());
          const words = tips.subscribe(() => void (tips.get() === null && end()));
          window.addEventListener("pointerdown", next, { capture: true });
          hold.current = end;
        });
      },
      onFocus: (e: FocusEvent) => void (e.target.matches(":focus-visible") && go(stopAt(e))),
      onBlur: () => go(null),
    };
  }, [names, go]);
  return [at, points];
}
