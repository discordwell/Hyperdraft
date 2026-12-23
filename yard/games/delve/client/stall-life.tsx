// What moves by itself at the stall by the road, over its painting (2026-12-23, as asked: "the place itself goes on, softly,
// and nothing pulls the eye from what one chooses"): wares hung under the cart swing a little when they are pointed at, and
// the carter's dog looks up as she comes, shifts his weight, and lays his head down again. They say nothing and take no press.
// Each is heard as it stirs, as softly as what is far off (2026-12-23): the ware, the gust in the cloth over it, the
// tag at the dog's neck and his tail. As asked, "nothing that repeats so often that one hears it": see `RESTS`.

import { useEffect, useRef } from "react";
import { useLively } from "./lively.ts";
import { Cells } from "./painted.tsx";
import { goOn, turns } from "./skin/alive.ts";
import { ROWS } from "./skin/digs.ts";
import { GUST, STEP } from "./skin/lives.ts";
import { stirs } from "./skin/quiet.ts";
import type { CartAt } from "./skin/stall.ts";
import { underCart } from "./skin/stall.ts";
import { HUNG, MINDER, SWAYS, hangsAt, heardOf, hung, mindsAt, minder } from "./skin/stall-things.ts";
import type { Raster } from "./skin/voxels.ts";
import { cached } from "./skin/voxels.ts";

const wares = cached(8, (i) => hung(Number(i))), minders = cached(1, minder);

/** So long (ms) each is not heard again, however often it is seen: a gust comes by every ten seconds. */
const RESTS = { "stall.sways": 4000, "stall.cloth": 45_000, "dog.tag": 30_000, "dog.tail": 12_000 } as const;
const heardAt = new Map<string, number>();
/** `of`: which of several things of that sound. */
function heard(sound: keyof typeof RESTS, of = 0, how: { readonly rate?: number; readonly gain?: number } = {}): void {
  const at = performance.now(), key = `${sound} ${of}`;
  if (at - (heardAt.get(key) ?? -Infinity) < RESTS[sound]) return;
  heardAt.set(key, at);
  stirs({ sound, ...how });
}

/** A thing of which one picture of a row is seen, `w` wide, its left and its foot at (x, y) in cells from the scene's: `which`, by the step, the step it came in and the one it was last pointed at. */
function Stirs(props: { readonly of: Raster; readonly name: string; readonly w: number; readonly x: number; readonly y: number; readonly cell: number; readonly which: (step: number, came: number, pointed: number) => number; /** What is heard as it is pointed at, and from one picture to the next. */ readonly push?: () => void; readonly heard?: (was: number, now: number) => void }) {
  const { of, w, cell } = props, row = useRef<HTMLSpanElement>(null), pointed = useRef(-Infinity), lively = useLively();
  const latest = useRef(props);
  latest.current = props;
  const now = () => Math.floor(performance.now() / STEP);
  useEffect(() => {
    if (!lively) return;
    const came = now();
    let was: number | null = null;
    return turns(row.current!, w * cell, (step) => {
      const is = latest.current.which(step, came, pointed.current);
      if (was !== null && was !== is) latest.current.heard?.(was, is);
      return (was = is);
    });
  }, [w, cell, lively]);
  return (
    <span aria-hidden="true" data-stirs={props.name} onPointerEnter={() => { pointed.current = now(); if (lively) props.push?.(); }} style={{ position: "absolute", left: props.x * cell, bottom: props.y * cell, width: w * cell, height: of.h * cell, overflow: "hidden" }}>
      <span ref={row} style={{ display: "block", width: of.w * cell, willChange: lively ? "transform" : undefined }}>
        <Cells of={of} cell={cell} />
      </span>
    </span>
  );
}

/** What stirs under the cart `cart`, in a picture of the stall `h` px high. */
export function UnderCart({ cart, h }: { readonly cart: CartAt; readonly h: number }) {
  const { hooks, lies } = underCart(cart), cell = h / ROWS, lively = useLively();
  useEffect(() => {
    if (!lively) return;
    // The gust reaches the cloth some steps into its round (skin/lives.ts `cloth`).
    const nth = (step: number) => Math.floor((step - GUST.wide / GUST.pace) / GUST.every);
    let was = nth(Math.floor(performance.now() / STEP));
    return goOn({ step: (step) => {
      if (nth(step) !== was) heard("stall.cloth");
      was = nth(step);
    } });
  }, [lively]);
  return (
    <>
      {hooks.map((o, i) => (
        <Stirs key={o.x} name="ware" of={wares(String(i))} w={HUNG.w} x={o.x - HUNG.w / 2} y={o.y - HUNG.h} cell={cell} which={(step, _, pointed) => hangsAt(step, o.x, pointed)} push={() => heard("stall.sways", i, SWAYS[i % SWAYS.length])} />
      ))}
      {lies !== null && <Stirs name="minder" of={minders("")} w={MINDER.w} x={lies.x} y={lies.y} cell={cell} which={(step, came, pointed) => mindsAt(step - came, step - pointed)} heard={(was, is) => { const sound = heardOf(was, is); if (sound !== null) heard(sound); }} />}
    </>
  );
}
