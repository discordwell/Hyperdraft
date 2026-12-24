// The places on her where something can be put (asked for so, 2026-12-23): each is pressed itself, and what it gives stands there. No button does.

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { her } from "../client/her-layer.tsx";
import type { Room } from "./bays.ts";
import { FLANK } from "./flank.ts";
import type { Sized } from "./row.ts";

type On = Readonly<Record<"ribs" | "mouth" | "racks" | "side" | "berth", Sized>>;
/** What lies on her, on the screen: where a part goes, where a wreck goes in, where a container goes, all of her that takes somebody, and where they are then. Null: she is not there yet. */
export function onHer(): On | null {
  const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
  if (bow == null || stern == null) return null;
  const [x, y] = [bow.x - stern.x, bow.y - stern.y], long = Math.hypot(x, y), { bays, wounds, hatch } = FLANK;
  if (bays !== undefined) {
    // By the table of her body: her bays, wherever her picture has them (asked for so, 2026-12-23).
    const [a, b] = [wounds[4]!, wounds[0]!], k = long / Math.hypot(b.x - a.x, b.y - a.y), all = (rooms: readonly Room[]): Sized => {
      const [l, r, t, f] = [Math.min(...rooms.map((q) => q.x - q.wide / 2)), Math.max(...rooms.map((q) => q.x + q.wide / 2)), Math.min(...rooms.map((q) => q.y - q.high / 2)), Math.max(...rooms.map((q) => q.y + q.high / 2))];
      return { x: stern.x + ((l + r) / 2 - a.x) * k, y: stern.y + ((t + f) / 2 - a.y) * k, w: (r - l) * k, h: (f - t) * k };
    }, at = (from: number, to: number): Sized => all(bays.at.slice(from, to).flatMap((q) => q.storeys));
    return { ribs: at(0, 5), racks: at(1, 5), /* a body without a hatch takes it in at her lower foremost bay */ mouth: all([hatch ?? bays.at[0]!.storeys[0]]), side: at(0, 5), berth: all([bays.at[2]!.storeys[0]]) };
  }
  const at = (along: number, up: number, w: number, h: number): Sized => ({ x: stern.x + x * along, y: stern.y + y * along - up * long, w: w * long, h: h * long }), side = at(0.53, 0.1, 0.9, 0.27);
  return { ribs: at(0.79, 0.1, 0.42, 0.27), racks: at(0.27, 0.1, 0.42, 0.27), mouth: at(1.41, 0.06, 0.34, 0.24), side, berth: side };
}
/** Whether what is pulled to `p` is over it. A small one, as her hatch is, takes it from a little further off (asked for so, 2026-12-23). */
export const meets = (g: Sized, p: Spot): boolean => { const least = innerHeight * 0.1; return Math.abs(p.x - g.x) < Math.max(least, g.w * 0.56) && Math.abs(p.y - g.y) < Math.max(least, g.h * 0.72); };

/** `children`: what is pressed there, `.hf-put`, as large as the place. */
export function Places<G extends string>({ all, where, box, lifted, goal, shows, none, says, presses, children }: {
  readonly all: readonly G[];
  /** Where they are now, on the screen. */
  readonly where: () => Readonly<Record<G, Sized>> | null;
  readonly box: Pick<DesignBox, "scale" | "offset">;
  /** Something is up; `goal`: and is over this one. */
  readonly lifted: boolean;
  readonly goal: G | null;
  readonly shows: (g: G) => boolean;
  /** It takes nothing, and says why. */
  readonly none?: (g: G) => boolean;
  readonly says: Readonly<Record<G, ReactNode>>;
  /** What stands there looks like something to press, and a press on it does what it says (reported 2026-12-24: "4 → 5" only closed the choice). Left out: nothing stands there. */
  readonly presses?: (g: G) => void;
  readonly children: (g: G) => ReactNode;
}): ReactNode {
  const els = useRef<Partial<Record<G, HTMLElement | null>>>({}), now = useRef(where);
  now.current = where;
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const goals = now.current(), k = box.scale;
      if (goals === null) return;
      for (const g of all) {
        const { x, y, w, h } = goals[g], style = els.current[g]?.style;
        style?.setProperty("transform", `translate(${((x - box.offset.x) / k).toFixed(1)}px, ${((y - box.offset.y) / k).toFixed(1)}px)`);
        style?.setProperty("--w", `${((w * 1.12) / k).toFixed(0)}px`);
        style?.setProperty("--h", `${((h * 1.44) / k).toFixed(0)}px`);
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <>{all.map((g) => <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} {...(shows(g) || none?.(g) === true ? { "data-shows": "" } : {})} {...(none?.(g) === true ? { "data-none": "" } : {})} {...(lifted ? { "data-lifted": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}>{children(g)}{says[g] !== null && <b aria-hidden="true" {...(presses === undefined || none?.(g) === true ? {} : { "data-press": "", onClick: (e: MouseEvent) => { e.stopPropagation(); presses(g); } })}>{says[g]}</b>}</div>)}</>;
}
