// A player's first fights on this browser, in which more of a fight is said than later: what RIDE ON's number is made of (ride-sum.tsx), and the name
// under the arrow of what somebody does next turn (does.tsx).

import { useEffect, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { stateOf } from "./engine.tsx";
import type { SkateObs } from "./shape.tsx";

const KEY = "yard.only-skating.sum-seen";
/** So many are the first. */
const FIRST = 5;
let seen: readonly string[] | null = null;
function fights(): readonly string[] {
  if (seen !== null) return seen;
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return (seen = Array.isArray(x) ? x.filter((s) => typeof s === "string") : []);
  } catch {
    return [];
  }
}
/** A fight by its run and its stop. */
export const fightId = (o: SkateObs | null): string => (o === null ? "" : `${stateOf(o)?.run.seed ?? 0}:${o.run.act}:${o.run.map?.at ?? ""}`);
/** Whether fight `id` is one of a player's first, or of the lesson. */
export function useFirstFights(id: string): boolean {
  const lesson = useStore().lesson() !== null, [all] = useState(fights), first = lesson || all.includes(id) || all.length < FIRST;
  useEffect(() => {
    const now = fights();
    if (lesson || !first || now.includes(id)) return;
    seen = [...now, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(seen));
    } catch {
      // No storage: it stands there in every fight.
    }
  }, [id, lesson, first]);
  return first;
}
