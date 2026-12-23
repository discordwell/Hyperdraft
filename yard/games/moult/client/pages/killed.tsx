// What is left of a great foe, over the page she takes her prize on: down as the fight left it, its colour scraped off and
// its drawing on the bare leaf (stage/company.ts `fall`, stage/paint.ts `scraped`), and she before it. It is painted once,
// on the fights' own canvas, which nobody has while a page is open.

import { useLayoutEffect, useRef, useState } from "react";
import { game } from "../../content/index.ts";
import { beastOf } from "../stage/beasts.ts";
import type { Look } from "../stage/company.ts";
import { limbsOf } from "../stage/limbs.ts";
import { tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import { add, shape } from "../stage/shape.ts";
import { warm } from "../stage/warm.ts";
import type { Room, Stands } from "./figures.tsx";

/** The great one among them, or nobody. */
export const greatOne = (foes: readonly string[]): string | null => foes.find((f) => game.content.enemies[f as never]?.role === "boss") ?? null;

/** It as it lies: the last moment of its fall. */
function lying(foe: string): Pick<Look, "pic" | "s" | "arm"> {
  const beast = beastOf(foe), f = beast.falls, dir = `foe/${foe.replaceAll("_", "-")}`, own = PICTURES[`${dir}/${f.pose}`] !== undefined;
  const turns = limbsOf(beast, { t: 0, seed: 0, knocks: [], blow: null, falls: Number.NEGATIVE_INFINITY });
  return { pic: own ? `${dir}/${f.pose}` : `${dir}/rest`, s: add(shape(own ? {} : f.to), f.stays === true ? {} : { sx: 0.8, sy: 0.62 }), ...(turns === undefined ? {} : { arm: { turn: 0, large: 1, turns } }) };
}
const MADE = { hard: [1, 1], would: 0, done: 1, drawn: 1, scraped: 1, lag: [0, 0], cracked: false, numb: false, leaking: false, dice: 0 } as const;

/** Where the ink of a canvas is, px: left, top, right, bottom. */
function inked(c: CanvasRenderingContext2D, side: number): readonly [number, number, number, number] | null {
  const { data } = c.getImageData(0, 0, side, side);
  let [l, t, r, b] = [side, side, -1, -1];
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (data[(y * side + x) * 4 + 3]! > 24) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  return r < 0 ? null : [l, t, r, b];
}
const TRIED = 320;

/** Paints it on `to`, `w` by `h` px at `per` pixels each: as large as they hold it, at the right, on its ground. False where the stage has no graphics or is in use. */
async function paints(foe: string, to: HTMLCanvasElement, { w, h }: Room, per: number): Promise<boolean> {
  const { canvas, paint } = warm(), look = lying(foe);
  paint.want(look.pic);
  await paint.ready();
  if (canvas.isConnected || !paint.has(look.pic)) return false;
  const draw = (side: Room, k: number, x: number, y: number, tall: number): void => {
    paint.size(side.w, side.h, k);
    paint.draw({ looks: [{ who: "foe", ...look, x, y, tall, face: -1, flash: 0, dark: 0, smear: 0, swing: 0, shade: 0, made: { ...MADE, lag: [0, 0], hard: [1, 1] } }], shove: { x: 0, y: 0, near: 0, cx: 0, cy: 0 }, bursts: [], numbers: [], t: 0 }, { pic: "ground/none", x: 0, y: 0, w: side.w, h: side.h, top: 0, sides: [0, side.w] }, 0);
  };
  const c = to.getContext("2d")!, tall = TRIED / 4;
  // Small first, to see how much room it takes as it lies.
  [to.width, to.height] = [TRIED, TRIED];
  draw({ w: TRIED, h: TRIED }, 1, TRIED / 2, (TRIED * 2) / 3, tall);
  c.drawImage(canvas, 0, 0);
  const at = inked(c, TRIED);
  if (at === null) return false;
  const [l, t, r, b] = at, k = Math.min(w / (r - l), h / (b - t));
  [to.width, to.height] = [Math.round(w * per), Math.round(h * per)];
  draw({ w, h }, per, w - (r - TRIED / 2) * k, h - (b - (TRIED * 2) / 3) * k, tall * k);
  c.drawImage(canvas, 0, 0);
  return true;
}

/** It behind, and she before it at the other side. */
export function Killed(props: { readonly foe: string; readonly her: Stands | undefined; readonly room: Room }) {
  const { foe, her, room: { w, h } } = props, on = useRef<HTMLCanvasElement>(null), [there, setThere] = useState(false);
  useLayoutEffect(() => {
    let here = true;
    const per = Math.min(2, on.current!.getBoundingClientRect().width / w || 1) * devicePixelRatio;
    void Promise.resolve().then(() => paints(foe, on.current!, { w: w * 0.86, h: h * 0.8 }, per)).then((ok) => here && setThere(ok), () => undefined);
    return () => void (here = false);
  }, [foe, w, h]);
  return (
    <div className="m-standing m-killed" aria-hidden="true" style={{ width: w, height: h }}>
      <canvas ref={on} style={{ width: w * 0.86, height: h * 0.8, visibility: there ? "visible" : "hidden" }} />
      {her !== undefined && <span className="m-figure" style={{ height: h * 0.3 }}><img src={her.url} alt="" draggable={false} /></span>}
    </div>
  );
}
