// The places on her where something can be put (asked for so, 2026-12-23): each is pressed itself, and what it gives stands there. No button does.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { her } from "../client/her-layer.tsx";
import type { Sized } from "./row.ts";

/** The way from her stern to her bow, and what lies along it: her mouth ahead of the first rib, her racks by the last ones. On the screen; null: she is not there yet. */
export function onHer(): Readonly<Record<"ribs" | "mouth" | "racks" | "side", Sized>> | null {
  const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
  if (bow == null || stern == null) return null;
  const [x, y] = [bow.x - stern.x, bow.y - stern.y], long = Math.hypot(x, y);
  const at = (along: number, up: number, w: number, h: number): Sized => ({ x: stern.x + x * along, y: stern.y + y * along - up * long, w: w * long, h: h * long });
  return { ribs: at(0.79, 0.1, 0.42, 0.27), racks: at(0.27, 0.1, 0.42, 0.27), mouth: at(1.41, 0.06, 0.34, 0.24), /* all her ribs */ side: at(0.53, 0.1, 0.9, 0.27) };
}
export const meets = (g: Sized, p: Spot): boolean => Math.abs(p.x - g.x) < g.w * 0.56 && Math.abs(p.y - g.y) < g.h * 0.72;

/** `children`: what is pressed there, `.hf-put`, as large as the place. */
export function Places<G extends string>({ all, where, box, lifted, goal, shows, none, says, children }: {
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
  return <>{all.map((g) => <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} {...(shows(g) || none?.(g) === true ? { "data-shows": "" } : {})} {...(none?.(g) === true ? { "data-none": "" } : {})} {...(lifted ? { "data-lifted": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}>{children(g)}{says[g] !== null && <b aria-hidden="true">{says[g]}</b>}</div>)}</>;
}
