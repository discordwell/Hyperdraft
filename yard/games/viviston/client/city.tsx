// Viviston, drawn at the size it is seen at, and as many of its quarters lit as are lit (asked for so, 2026-12-23). A quarter is a picture of its own over the
// dark city, so that it can come on by itself. From far off, on the chart and beyond the ship that was lost, a quarter is one
// warm light: those are the lights that are counted, and they can be.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Nearness } from "./berths.ts";
import { under } from "./her-layer.tsx";
import { opening } from "./move/pace.ts";
import { CITY, type Sheet, burning, comes, dark, has, lamp, sharper, sheetOf, unlit } from "../look/city/draw.ts";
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
export function Quarters({ s, shown = 1, near, of, drawn, quarter, style }: { readonly drawn: number; readonly s: number; readonly shown?: number; readonly near: Nearness; readonly of: number; readonly quarter: (nth: number) => Quarter; readonly style?: CSSProperties }): ReactNode {
  const host = useRef<HTMLDivElement>(null), stays = staysOf(drawn, of), /** Not here, here, and here more sharply. */ [here, setHere] = useState(() => (has(near) ? 1 : 0));
  const sheets = useMemo((): readonly Sheet[] => [{ x: 0, y: 0, w: 1000, h: 1000 * CITY }, ...Array.from({ length: of }, (_, q) => sheetOf(near, q))], [of, near]);
  useEffect(() => { let gone = false; const is = (n: number): void => { if (!gone) setHere(n); }, stands = (): void => { is(1); void sharper(near)?.then(() => is(2)); }; if (has(near)) stands(); else { is(0); void comes(near).then(stands); } return () => { gone = true; }; }, [near]);
  useLayoutEffect(() => {
    if (host.current === null || here === 0 || !has(near)) return;
    const fine = Math.min(2, devicePixelRatio) * shown * s, [base, ...quarters] = [...host.current.children] as HTMLCanvasElement[];
    const on = (el: HTMLCanvasElement, at: Sheet): CanvasRenderingContext2D => { el.width = Math.ceil(at.w * fine); el.height = Math.ceil(at.h * fine); const c = el.getContext("2d")!; c.setTransform(fine, 0, 0, fine, -at.x * fine, -at.y * fine); return c; };
    // Where a light has gone out it can still be seen that there was one.
    return inTurn([() => { const ground = on(base!, sheets[0]!); dark(ground, near); for (let q = 0; q < of; q++) unlit(ground, q, s, near); },
      ...quarters.map((el, q) => () => { const c = on(el, sheets[q + 1]!); burning(c, q, s, near); lamp(c, q, s, near); })], /* one goes back to it as it stood */ opening() === 0 ? Infinity : near === "far" ? 8 : 3);
  }, [s, shown, sheets, near, of, here]);
  return (
    <div ref={host} className="hf-city" aria-hidden="true" style={style}>
      {sheets.map((at, i) => { const { style, ...is } = i === 0 ? { "data-lit": true } as Quarter : quarter(stays[i - 1]!); return <canvas key={i} {...is} style={{ ...style, left: at.x * s, top: at.y * s, width: at.w * s, height: at.h * s }} />; })}
    </div>
  );
}
/** In the sky of a page. `x`, `y`: its upper left corner on the page, and `w` its width there. `lit`: how many of its `of` quarters are. */
export function City({ box, x, y, w, near, lit: on, of, drawn }: { readonly box: DesignBox; readonly near: Nearness; readonly x: number; readonly y: number; readonly w: number; readonly lit: number; readonly of: number; readonly drawn: number }): ReactNode {
  return createPortal(<Quarters s={(w * box.scale) / 1000} near={near} of={of} drawn={drawn} quarter={(q) => ({ "data-lit": q < on })} style={{ left: x * box.scale + box.offset.x, top: y * box.scale + box.offset.y }} />, under().water);
}
