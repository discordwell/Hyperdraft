// What a miniature is painted on: burnished gold, or a diapered blue, or dark. The gold was laid in sheets, is worn to its
// red ground at an edge or two, and takes the light where the pointer is or a blow has landed: one patch of its tooling
// lit, moved by the compositor alone. It rests while something is being read. And light goes over it by itself (light.ts).

import { useEffect, useRef } from "react";
import { chips } from "./chips.ts";
import { READ, useLight } from "./light.ts";

export type FieldOf = "gold" | "blue" | "dark";

/** The lit patch, px, and how often it is sent somewhere new, ms: it takes its time to get there (sheet.ts). */
const PATCH = { w: 760, h: 620 } as const, EVERY_MS = 140, BLOW_MS = 900;

function useGleam(on: boolean) {
  const field = useRef<HTMLDivElement>(null), patch = useRef<HTMLDivElement>(null), tooled = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = field.current, p = patch.current, t = tooled.current;
    if (!on || el === null || p === null || t === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0, blow = 0;
    const send = (x: number, y: number): void => {
      p.style.transform = `translate(${(x - PATCH.w / 2).toFixed(0)}px, ${(y - PATCH.h / 2).toFixed(0)}px)`;
      t.style.transform = `translate(${(PATCH.w / 2 - x).toFixed(0)}px, ${(PATCH.h / 2 - y).toFixed(0)}px)`;
    };
    const move = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse" || e.timeStamp - last < EVERY_MS) return;
      last = e.timeStamp;
      if (performance.now() < blow) return;
      const r = el.getBoundingClientRect(), k = el.offsetWidth === 0 ? 1 : r.width / el.offsetWidth, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
      const read = x < 0 || y < 0 || x > el.offsetWidth || y > el.offsetHeight || (e.target as Element).closest?.(READ) != null;
      p.dataset["lit"] = read ? "" : "pointer";
      if (!read) send(x, y);
    };
    const unsubscribe = chips.subscribe(() => {
      const c = chips.now().at(-1);
      if (c === undefined) return;
      blow = performance.now() + BLOW_MS;
      p.dataset["lit"] = "blow";
      send(c.x, c.y);
      setTimeout(() => { if (performance.now() >= blow) p.dataset["lit"] = ""; }, BLOW_MS);
    });
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); unsubscribe(); };
  }, [on]);
  return { field, patch, tooled };
}

/** `quiet`: one that words stand on, where the pointer has no light. `small`: one too small to be worn. */
export function Field(props: { readonly of: FieldOf; readonly quiet?: boolean; readonly small?: boolean }) {
  const lively = props.of === "gold" && props.quiet !== true, { field, patch, tooled } = useGleam(lively), light = useLight(true);
  return (
    <div ref={field} className="b-field" data-field={props.of}>
      {lively && <>{props.small !== true && <><i data-worn="joins" /><i data-worn="corner" /></>}<div ref={patch} className="b-gleam"><div ref={tooled} /></div></>}
      <div ref={light.window} className="b-light"><div ref={light.lit} /></div>
    </div>
  );
}
