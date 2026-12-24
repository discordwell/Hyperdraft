// Viviston, drawn at the size it is seen at, and as many of its quarters lit as are lit (asked for so, 2026-12-23). A quarter is a picture of its own over the
// dark city, so that it can come on by itself. From far off, on the chart and beyond the ship that was lost, a quarter is one
// warm light: those are the lights that are counted, and they can be.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { under } from "./her-layer.tsx";
import { CITY, GLOWS, type Light, type Sheet, beyond, dark, lamp, lamps, lights, lit, quarterOf, round, shone, unlit } from "../look/city/draw.ts";
import { staysOf } from "../look/city/order.ts";

/** A few drawings a frame: none is long, and all are done in a third of a second. */
function inTurn(jobs: (() => void)[], each: number): () => void {
  let frame = 0;
  const go = (): void => { for (const job of jobs.splice(0, each)) job(); if (jobs.length > 0) frame = requestAnimationFrame(go); };
  go();
  return () => cancelAnimationFrame(frame);
}

type Quarter = { readonly "data-lit": boolean; readonly "data-goes"?: boolean; readonly "data-comes"?: boolean; readonly "data-out"?: boolean; readonly style?: CSSProperties | undefined };
/** The city, `s` pixels for each unit of it on a page that is shown `shown` times as large, and what each of its `of` quarters does: `quarter` is asked with how many burn longer than it in this run (`drawn`), so of n lights those below n are lit. */
export function Quarters({ s, shown = 1, far, of, drawn, quarter, style, runs }: { readonly drawn: number; readonly s: number; readonly shown?: number; readonly far: boolean; readonly of: number; readonly quarter: (nth: number) => Quarter; readonly style?: CSSProperties; /** Near by: so many are lit, and their light runs out past them. */ readonly runs?: number }): ReactNode {
  const host = useRef<HTMLDivElement>(null), near = !far, stays = staysOf(drawn, of);
  const sheets = useMemo(() => [round(lights(), near ? GLOWS : 60), ...Array.from({ length: of }, (_, q) => (near ? round(quarterOf(q), GLOWS) : round([...quarterOf(q), lamps(of)[q]!], 76)))], [of, near]);
  const out = useMemo(() => (runs === undefined ? null : beyond((q) => stays[q]! < runs)), [runs, stays]), edge = out === null || out.size === 0 ? null : round([...out.keys()], GLOWS);
  useLayoutEffect(() => {
    if (host.current === null) return;
    const fine = Math.min(2, devicePixelRatio) * shown * s, [base, ...rest] = [...host.current.children] as HTMLCanvasElement[], quarters = rest.slice(0, of), last = rest[of];
    const on = (el: HTMLCanvasElement, at: Sheet): CanvasRenderingContext2D => { el.width = Math.ceil(at.w * fine); el.height = Math.ceil(at.h * fine); const c = el.getContext("2d")!; c.setTransform(fine, 0, 0, fine, -at.x * fine, -at.y * fine); return c; };
    const ground = on(base!, sheets[0]!);
    // Where a light has gone out it can still be seen that there was one.
    return inTurn([() => { dark(ground, lights(), s, near); if (!near) for (const at of lamps(of)) unlit(ground, at, s); },
      /* where the light runs out comes before the quarters it runs out of: on a slow machine they ended in a straight line for seconds */ ...(last === undefined || edge === null ? [] : [() => lit(on(last, edge), [...out!.keys()], s, (one) => out!.get(one)!)]),
      ...quarters.map((el, q) => () => { const at = sheets[q + 1]!, c = on(el, at); if (near) lit(c, quarterOf(q), s); else { shone(c, quarterOf(q)); lamp(c, q, lamps(of)[q]!, s); } })], near ? 3 : 8);
  }, [s, shown, sheets, near, of, out]);
  return (
    <div ref={host} className="hf-city" aria-hidden="true" style={style}>
      {sheets.map((at, i) => { const { style, ...is } = i === 0 ? { "data-lit": true } as Quarter : quarter(stays[i - 1]!); return <canvas key={i} {...is} style={{ ...style, left: at.x * s, top: at.y * s, width: at.w * s, height: at.h * s }} />; })}
      {edge !== null && <canvas data-lit style={{ '--nth': runs, left: edge.x * s, top: edge.y * s, width: edge.w * s, height: edge.h * s } as CSSProperties} />}
    </div>
  );
}
/** In the sky of a page. `x`, `y`: its upper left corner on the page, and `w` its width there. `lit`: how many of its `of` quarters are. */
export function City({ box, x, y, w, far, lit: on, of, drawn }: { readonly box: DesignBox; readonly far: boolean; readonly x: number; readonly y: number; readonly w: number; readonly lit: number; readonly of: number; readonly drawn: number }): ReactNode {
  return createPortal(<Quarters s={(w * box.scale) / 1000} far={far} of={of} drawn={drawn} quarter={(q) => ({ "data-lit": q < on })} style={{ left: x * box.scale + box.offset.x, top: y * box.scale + box.offset.y }} />, under().water);
}
