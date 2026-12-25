// What a map answers where one points at a stop (BRIEF 5.178, the owner, 2026-12-25: "I really have to mouse over to see where I
// can reach (this is a good feature and should be in the overall harness)"): the ways there from where one stands, and all that
// can still be reached from it. How that looks is the game's: the ways there strong, those on from it lighter, the rest dim.

import type { FocusEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { MapFacts } from "../page.ts";
import { ATTR } from "../page.ts";

type Road = readonly [from: string, to: string];

/**
 * What goes by a stop: the stops `there`, on a way to it from where one stands, itself among them; those `on` from it; and
 * which of the two a road is, or null where it is neither.
 */
export type WaysBy = { readonly there: ReadonlySet<string>; readonly on: ReadonlySet<string>; readonly road: (from: string, to: string) => "there" | "on" | null };

/** Every stop one comes to from `from` along `roads`, those of `from` among them. */
function reach(from: Iterable<string>, roads: readonly Road[]): Set<string> {
  const seen = new Set(from);
  // What is put into a set while it is gone through is gone through too.
  for (const at of seen) for (const [a, b] of roads) if (a === at) seen.add(b);
  return seen;
}

/** The ways by the stop `id`, all there are for the one one stands at; null where no way leads to it from there. */
export function waysBy(map: Pick<MapFacts, "stops" | "paths" | "at" | "next" | "after" | "shut">, id: string): WaysBy | null {
  const gone = new Set(map.stops.filter((s) => s.lifted !== undefined).map((s) => s.id)), shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const said = [map.next, map.after].find((x) => x !== undefined && x.length > 0);
  const roads = map.paths.filter(([a, b]) => !gone.has(a) && !gone.has(b) && !shut.has(`${a}>${b}`) && (a !== map.at || said === undefined || said.includes(b))), open = new Set(roads.map(([a, b]) => `${a}>${b}`));
  // Before an act's first stop it may be any that no road leads to.
  const first = said ?? (map.at === null ? map.stops.filter((s) => !map.paths.some(([, b]) => b === s.id)).map((s) => s.id) : roads.filter(([a]) => a === map.at).map(([, b]) => b));
  const can = reach(first, roads);
  if (id !== map.at && !can.has(id)) return null;
  const back = reach([id], roads.map(([a, b]) => [b, a])), there = new Set([...can].filter((x) => back.has(x))), on = id === map.at ? can : reach([id], roads);
  on.delete(id);
  const road = (a: string, b: string): "there" | "on" | null =>
    !open.has(`${a}>${b}`) ? null : there.has(b) && (there.has(a) || a === map.at) ? "there" : on.has(b) && (a === id || on.has(a)) ? "on" : null;
  return { there, on, road };
}

/** How long a stop is still the one pointed at once the pointer has left it, in ms: from one to the next nothing flickers. */
const LEAVES = 140;

const stopAt = (e: { readonly target: EventTarget | null }): string | null => (e.target as Partial<Element> | null)?.closest?.(`[${ATTR.stop}]`)?.getAttribute(ATTR.stop) ?? null;

/** What the element round a map's stops takes for `usePointedStop`. */
export type PointsAtStops = {
  readonly onPointerOver: (e: PointerEvent) => void;
  readonly onPointerOut: (e: PointerEvent) => void;
  readonly onFocus: (e: FocusEvent) => void;
  readonly onBlur: () => void;
};

/**
 * The stop of a map that is pointed at, by the pointer or the keys, or null. One a finger touched stays so until the next touch
 * elsewhere: once its words are put away, which lie over a phone's map, its ways are still there to be seen.
 */
export function usePointedStop(): readonly [at: string | null, points: PointsAtStops] {
  // `by`: what points at it, for only that leaves it again: a stop a finger touched has the focus too, and loses it as its words are put away.
  const [at, setAt] = useState<string | null>(null), leaves = useRef<ReturnType<typeof setTimeout>>(undefined), by = useRef("");
  const comes = (e: { readonly target: EventTarget }, how: string): void => {
    const id = stopAt(e);
    if (id === null) return;
    clearTimeout(leaves.current);
    by.current = how;
    setAt(id);
  };
  const goes = (how: string): void => {
    if (how === "touch" || by.current !== how) return;
    clearTimeout(leaves.current);
    leaves.current = setTimeout(() => setAt(null), LEAVES);
  };
  useEffect(() => () => clearTimeout(leaves.current), []);
  useEffect(() => {
    if (at === null) return;
    const elsewhere = (e: Event): void => void ((e.target as Partial<Element> | null)?.closest?.(`[${ATTR.stop}], [role="tooltip"]`) == null && setAt(null));
    window.addEventListener("pointerdown", elsewhere, true);
    return () => window.removeEventListener("pointerdown", elsewhere, true);
  }, [at]);
  return [at, { onPointerOver: (e) => comes(e, e.pointerType), onPointerOut: (e) => goes(e.pointerType), onFocus: (e) => void (e.target.matches(":focus-visible") && comes(e, "keys")), onBlur: () => goes("keys") }];
}
