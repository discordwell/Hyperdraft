// What RIDE ON's number is made of beside their hits, each part where it comes from: what they close in for before the feet of the first of them,
// and what a fall costs at hers. Their hits stand over them, whatever else there is has its sign on the tail (tail.tsx `ownSign`), and her Block
// is the shield by her health: so the number can be counted together on the page. It stands there in the lesson and in a player's first fights,
// and after that while RIDE ON is pointed at or a finger rests on it.
// Regression (a stranger's first hour, 2027-01-01): "4+4 is 8, where do the other 6 come from?", asked in the lesson and answered in the second fight.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { PART_NAME, partWide } from "./cost.tsx";
import type { SeenPart } from "./costs.ts";
import { Named, useNamed } from "./named.tsx";
import { stateOf } from "./engine.tsx";
import type { FightLayout, SkateObs } from "./shape.tsx";
import type { Floor } from "./sign-told.tsx";
import { PartTold } from "./told.tsx";
import { u } from "./unit.ts";

const KEY = "yard.only-skating.sum-seen";
/** In so many fights it stands there by itself, on this browser. */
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

const SIZE = { desk: { h: 44, name: 15, off: 8 }, phone: { h: 23, name: 10, off: 3 } } as const;
type Form = keyof typeof SIZE;
/** The two of them, where the ride has them. */
const of = (tail: readonly SeenPart[], why: "closes" | "falls"): SeenPart | undefined => tail.find((p) => p.part.why === why);

/** Which of them stand on the page, where they do (`stands`). */
export type Sum = { readonly closes?: SeenPart; readonly falls?: SeenPart };
export function sumStands(tail: readonly SeenPart[], stands: boolean): Sum {
  const closes = of(tail, "closes"), falls = of(tail, "falls");
  return stands ? { ...(closes === undefined ? {} : { closes }), ...(falls === undefined ? {} : { falls }) } : {};
}

/** Where the first of them has what they close in for: its right end, before his feet. */
const before = (l: Pick<FightLayout, "foes">): number => Math.min(...l.foes.map((f) => f.feet.x - f.height * 0.2));
/** A note narrower than this is a column of single words: it waits for a fight with more room. */
const NOTE_LEAST = { desk: 230, phone: 150 } as const;
/** What of the floor beside her that leaves for a note, or null where it is too narrow for one. */
export function floorBeside(floor: Floor, sum: Sum, l: Pick<FightLayout, "foes" | "u">, form: Form): Floor | null {
  const w = sum.closes === undefined ? floor.w : Math.min(floor.w, before(l) - partWide(sum.closes, SIZE[form].h) * l.u - 2 * SIZE[form].off * l.u - floor.x);
  return w < NOTE_LEAST[form] * l.u ? null : { ...floor, w };
}

/** `lift`: how high what stands on the floor there already reaches. */
export function RideSum(props: { readonly sum: Sum; readonly l: Pick<FightLayout, "foes" | "hero" | "kerb" | "u">; readonly form: Form; readonly lift: number }) {
  const { sum: { closes, falls }, l, form } = props, z = SIZE[form], named = useNamed(), high = z.h * l.u, below = named ? (z.name + 4) * l.u : 0;
  const at = (x: number, foot: number, across: string): CSSProperties => ({ position: "absolute", left: x, top: foot - below, translate: `${across} -100%`, zIndex: "var(--z-live)", display: "inline-flex", filter: "drop-shadow(0 1px 2px var(--ink)) drop-shadow(0 0 5px var(--ink))" });
  const drawn = (p: SeenPart, star: number) => <Named name={named ? PART_NAME[p.part.why] : null} px={z.name}><PartTold part={p} h={z.h} thing={null} star={star} all={false} /></Named>;
  const floor = l.kerb.y - z.off * l.u;
  return (
    <>
      {closes !== undefined && l.foes.length > 0 && <span data-ride-closes="" style={at(before(l), floor - props.lift, "-100%")}>{drawn(closes, 4)}</span>}
      {falls !== undefined && <span data-ride-falls="" style={at(l.hero.feet.x, Math.min(floor, (l.hero.feet.y + l.kerb.y) / 2 + high / 2 + below / 2), "-50%")}>{drawn(falls, 5)}</span>}
    </>
  );
}
