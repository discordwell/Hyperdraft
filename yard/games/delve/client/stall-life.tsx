// What moves by itself at the stall by the road, over its painting (2026-12-23, as asked: "the place itself goes on, softly,
// and nothing pulls the eye from what one chooses"): wares hung under the cart swing a little when they are pointed at, and
// the carter's dog looks up as she comes, shifts his weight, and lays his head down again. They say nothing and take no press.

import { useEffect, useRef } from "react";
import { useLively } from "./lively.ts";
import { Cells } from "./painted.tsx";
import { turns } from "./skin/alive.ts";
import { ROWS } from "./skin/digs.ts";
import { STEP } from "./skin/lives.ts";
import type { CartAt } from "./skin/stall.ts";
import { underCart } from "./skin/stall.ts";
import { HUNG, MINDER, hangsAt, hung, mindsAt, minder } from "./skin/stall-things.ts";
import type { Raster } from "./skin/voxels.ts";
import { cached } from "./skin/voxels.ts";

const wares = cached(8, (i) => hung(Number(i))), minders = cached(1, minder);

/** A thing of which one picture of a row is seen, `w` wide, its left and its foot at (x, y) in cells from the scene's: `which`, by the step, the step it came in and the one it was last pointed at. */
function Stirs(props: { readonly of: Raster; readonly name: string; readonly w: number; readonly x: number; readonly y: number; readonly cell: number; readonly which: (step: number, came: number, pointed: number) => number }) {
  const { of, w, cell } = props, row = useRef<HTMLSpanElement>(null), pointed = useRef(-Infinity), lively = useLively();
  const which = useRef(props.which);
  which.current = props.which;
  const now = () => Math.floor(performance.now() / STEP);
  useEffect(() => {
    if (!lively) return;
    const came = now();
    return turns(row.current!, w * cell, (step) => which.current(step, came, pointed.current));
  }, [w, cell, lively]);
  return (
    <span aria-hidden="true" data-stirs={props.name} onPointerEnter={() => void (pointed.current = now())} style={{ position: "absolute", left: props.x * cell, bottom: props.y * cell, width: w * cell, height: of.h * cell, overflow: "hidden" }}>
      <span ref={row} style={{ display: "block", width: of.w * cell, willChange: lively ? "transform" : undefined }}>
        <Cells of={of} cell={cell} />
      </span>
    </span>
  );
}

/** What stirs under the cart `cart`, in a picture of the stall `h` px high. */
export function UnderCart({ cart, h }: { readonly cart: CartAt; readonly h: number }) {
  const { hooks, lies } = underCart(cart), cell = h / ROWS;
  return (
    <>
      {hooks.map((o, i) => (
        <Stirs key={o.x} name="ware" of={wares(String(i))} w={HUNG.w} x={o.x - HUNG.w / 2} y={o.y - HUNG.h} cell={cell} which={(step, _, pointed) => hangsAt(step, o.x, pointed)} />
      ))}
      {lies !== null && <Stirs name="minder" of={minders("")} w={MINDER.w} x={lies.x} y={lies.y} cell={cell} which={(step, came, pointed) => mindsAt(step - came, step - pointed)} />}
    </>
  );
}
