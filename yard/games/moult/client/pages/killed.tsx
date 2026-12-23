// What is left of whoever she has just killed, on the page she takes her prize on: down as the fight left them, their colour
// scraped off and their drawing on the leaf (stage/company.ts `liesAs`, stage/paint.ts `scraped`). It is painted once, on
// the fights' own canvas, which nobody has while a page is open.

import { useLayoutEffect, useRef, useState } from "react";
import { game } from "../../content/index.ts";
import { beastOf } from "../stage/beasts.ts";
import type { Look } from "../stage/company.ts";
import { liesAs } from "../stage/company.ts";
import { limbsOf } from "../stage/limbs.ts";
import { tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import { inSuit } from "../stage/suit.ts";
import { warm } from "../stage/warm.ts";
import { began } from "../table.tsx";
import type { Room, Stands } from "./figures.tsx";

/** Who a fight began with, by its id: each has its place on the ground it was fought on. */
export const foughtIn = (fight: string): readonly string[] => { const all = began(fight); return all.filter((x) => !inSuit(x.enemy, all)).map((x) => x.enemy); };
/** The great one among them, or nobody. */
export const greatOne = (foes: readonly string[]): string | null => foes.find((f) => game.content.enemies[f as never]?.role === "boss") ?? null;

/** As it is once its colour is off: small, its lines are as dark as the pen left them. */
const MADE = { hard: [1, 1], would: 0, drawn: 1, lag: [0, 0], cracked: false, numb: false, leaking: false, dice: 0 } as const;

/** One as it lies, and how far its ink goes from its feet, for each px of its height on the stage. */
type Body = { readonly foe: string; readonly look: Pick<Look, "pic" | "s" | "arm" | "alive">; readonly left: number; readonly right: number; readonly up: number; readonly down: number };
/** Where one lies: its feet, and how tall it would stand, px. */
type Put = { readonly x: number; readonly y: number; readonly tall: number };

/** Where the ink of a canvas is, px: left, top, right, bottom. */
function inked(c: CanvasRenderingContext2D, side: number): readonly [number, number, number, number] | null {
  const { data } = c.getImageData(0, 0, side, side);
  let [l, t, r, b] = [side, side, -1, -1];
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (data[(y * side + x) * 4 + 3]! > 24) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  return r < 0 ? null : [l, t, r, b];
}
const TRIED = 320;
/** Each that was measured, by who it is and its picture. */
const BODIES = new Map<string, Body>();

function lying(foe: string, kin: number): Body["look"] {
  const turns = limbsOf(beastOf(foe), { t: 0, seed: 0, knocks: [], blow: null, falls: Number.NEGATIVE_INFINITY });
  return { ...liesAs(foe, kin), ...(turns === undefined ? {} : { arm: { turn: 0, large: 1, turns } }) };
}

/** One alone, as large as the room holds it, on its ground at the right. */
const great = ({ w, h }: Room) => ([b]: readonly Body[]): readonly Put[] => {
  const tall = Math.min(w / (b!.left + b!.right), h / (b!.up + b!.down));
  return [{ x: w - b!.right * tall, y: h - b!.down * tall, tall }];
};
/** All of them at one measure, `most` px to her height or what the room has for them: beside one another on its ground, every second a step up, and in rows over one another where it is narrow. */
const strewn = ({ w, h }: Room, most: number) => (bodies: readonly Body[]): readonly Put[] => {
  const sized = bodies.map((b) => { const t = tallOf(b.foe); return { b, t, wide: (b.left + b.right) * t, high: (b.up + b.down) * t }; });
  let best = { one: 0, rows: [] as (typeof sized)[] };
  for (let n = sized.length; n > 0; n--) {
    const rows = Array.from({ length: Math.ceil(sized.length / n) }, (_, i) => sized.slice(i * n, (i + 1) * n));
    const one = Math.min(most, w / Math.max(...rows.map((r) => r.reduce((x, s) => x + s.wide, 0))), h / rows.reduce((y, r) => y + Math.max(...r.map((s) => s.high)), 0));
    if (one > best.one) best = { one, rows };
  }
  let y = h;
  return best.rows.flatMap((row) => {
    const { one } = best, foot = y;
    let x = (w - one * row.reduce((n, s) => n + s.wide, 0)) / 2;
    y -= one * Math.max(...row.map((s) => s.high));
    return row.map(({ b, t, wide }, i): Put => {
      const tall = one * t, put = { x: x + b.left * tall, y: foot - b.down * tall - (i % 2) * 0.05 * one, tall };
      x += wide * one;
      return put;
    });
  });
};

/** Paints them on `to`, `room` large at `per` pixels for each of its own. False where the stage has no graphics or is in use. */
async function paints(foes: readonly string[], to: HTMLCanvasElement, { w, h }: Room, per: number, small: boolean, where: (bodies: readonly Body[]) => readonly Put[]): Promise<boolean> {
  const { canvas, paint } = warm(), c = to.getContext("2d")!;
  // One that is not painted yet is a dark shape, and of that nothing is left without its colour.
  const looks = foes.map((foe, i) => ({ foe, look: lying(foe, foes.slice(0, i).filter((f) => f === foe).length) })).filter(({ look }) => !small || PICTURES[look.pic] !== undefined);
  for (const { look } of looks) paint.want(look.pic);
  await paint.ready();
  if (canvas.isConnected || looks.some(({ look }) => !paint.has(look.pic))) return false;
  const draw = (side: Room, k: number, those: readonly (Pick<Body, "look"> & Put)[]): void => {
    [to.width, to.height] = [Math.round(side.w * k), Math.round(side.h * k)];
    paint.size(side.w, side.h, k);
    paint.draw({ looks: those.map(({ look, x, y, tall }) => ({ who: "foe", ...look, x, y, tall, face: -1, flash: 0, dark: 0, smear: 0, swing: 0, shade: 0, made: { ...MADE, ...(small ? { done: 0, scraped: 0 } : { done: 1, scraped: 1 }), lag: [0, 0], hard: [1, 1] } })), shove: { x: 0, y: 0, near: 0, cx: 0, cy: 0 }, bursts: [], numbers: [], t: 0 }, { pic: "ground/none", x: 0, y: 0, w: side.w, h: side.h, top: 0, sides: [0, side.w] }, 0);
    c.drawImage(canvas, 0, 0);
  };
  const bodies = looks.flatMap(({ foe, look }): readonly Body[] => {
    // Small first, to see how much room it takes as it lies.
    const x = TRIED / 2, y = (TRIED * 2) / 3, tall = TRIED / 4, key = `${foe} ${look.pic}`;
    if (!BODIES.has(key)) {
      draw({ w: TRIED, h: TRIED }, 1, [{ look, x, y, tall }]);
      const at = inked(c, TRIED);
      if (at !== null) BODIES.set(key, { foe, look, left: (x - at[0]) / tall, right: (at[2] - x) / tall, up: (y - at[1]) / tall, down: (at[3] - y) / tall });
    }
    return BODIES.has(key) ? [BODIES.get(key)!] : [];
  });
  if (bodies.length === 0) return false;
  const puts = where(bodies);
  // From the back.
  draw({ w, h }, per, bodies.map((b, i) => ({ look: b.look, ...puts[i]! })).sort((a, b) => a.y - b.y));
  return true;
}

/** What has been killed, in the room it is given: with `most`, all of them on one ground, none larger than so many px to her height; without, the one there is, as large as it goes. */
export function Bodies(props: { readonly foes: readonly string[]; readonly room: Room; readonly most?: number }) {
  const { foes, room: { w, h }, most } = props, on = useRef<HTMLCanvasElement>(null), [there, setThere] = useState(false), key = foes.join();
  useLayoutEffect(() => {
    let here = true;
    const per = Math.min(2, on.current!.getBoundingClientRect().width / w || 1) * devicePixelRatio;
    void Promise.resolve().then(() => paints(foes, on.current!, { w, h }, per, most !== undefined, most === undefined ? great({ w, h }) : strewn({ w, h }, most))).then((ok) => here && setThere(ok), () => undefined);
    return () => void (here = false);
  }, [key, w, h, most]);
  return <canvas ref={on} data-fell="" aria-hidden="true" style={{ width: w, height: h, visibility: there ? "visible" : "hidden" }} />;
}

/** A great one behind, and she before it at the other side. */
export function Killed(props: { readonly foe: string; readonly her: Stands | undefined; readonly room: Room }) {
  const { foe, her, room: { w, h } } = props;
  return (
    <div className="m-standing m-killed" aria-hidden="true" style={{ width: w, height: h }}>
      <Bodies foes={[foe]} room={{ w: w * 0.86, h: h * 0.8 }} />
      {her !== undefined && <span className="m-figure" style={{ height: h * 0.3 }}><img src={her.url} alt="" draggable={false} /></span>}
    </div>
  );
}
