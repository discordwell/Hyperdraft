// What is left of whoever she has just killed, on the page she takes her prize on: down as the fight left them, their colour
// scraped off and their drawing on the leaf (stage/company.ts `liesAs`, stage/paint.ts `scraped`). What his own prize is made
// of keeps its colour on a great one, until she has it. It is painted once, on the fights' own canvas, which nobody has
// while a page is open.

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

/** What a great one's own prize is made of, as he lies: round its edge, px of his picture. Who is not here is not dead, and has all his colour. */
const HIS: Readonly<Record<string, readonly (readonly (readonly [x: number, y: number])[])[]>> = {
  // Both horns, and as much of his feeler as lies on the lower one.
  "foe/stag/dead": [[[0, 0], [400, 0], [426, 94], [420, 104], [398, 114], [386, 130], [384, 150], [392, 166], [410, 182], [400, 190], [375, 188], [349, 192], [340, 215], [345, 283], [352, 281], [372, 262], [412, 233], [420, 246], [430, 262], [424, 285], [415, 303], [400, 325], [372, 352], [362, 362], [340, 376], [300, 395], [200, 445], [0, 460]]],
  // Its rough skin, out to the feelers.
  "foe/wallfish/dead": [[[0, 400], [700, 430], [900, 450], [1000, 430], [1018, 417], [1050, 396], [1100, 362], [1160, 347], [1218, 362], [1200, 395], [1150, 478], [1104, 550], [1080, 590], [1070, 612], [1078, 630], [1060, 655], [0, 655]]],
  "foe/hornet/dead": [[[160, 575], [190, 558], [203, 553], [222, 549], [236, 553], [248, 556], [258, 574], [270, 590], [280, 597], [300, 597], [316, 604], [330, 618], [340, 640], [346, 652], [350, 662], [330, 690], [240, 760], [160, 760]]],
  // The door with its number, and the hinge it hung on; and what shows of it between the legs.
  "foe/number-nine/dead": [
    [[160, 200], [190, 175], [330, 90], [385, 95], [430, 170], [440, 222], [552, 540], [566, 590], [576, 590], [576, 574], [590, 568], [602, 576], [602, 676], [590, 684], [583, 676], [600, 716], [575, 716], [549, 693], [505, 694], [455, 669], [417, 648], [392, 641], [349, 643], [330, 662], [322, 664], [165, 215]],
    [[327, 664], [333, 676], [355, 671], [386, 685], [402, 707], [374, 722], [345, 724]],
  ],
  "foe/robber/dead": [[[0, 500], [380, 500], [420, 570], [455, 606], [478, 630], [492, 640], [503, 660], [508, 690], [506, 715], [498, 738], [480, 757], [470, 768], [440, 790], [400, 807], [300, 813], [200, 832], [0, 832]]],
};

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

/** One alone, as large as the room holds it, on its ground in the middle. */
const great = ({ w, h }: Room) => ([b]: readonly Body[]): readonly Put[] => {
  const tall = Math.min(w / (b!.left + b!.right), h / (b!.up + b!.down));
  return [{ x: (w + (b!.left - b!.right) * tall) / 2, y: h - b!.down * tall, tall }];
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

/** Paints them on `to`, `room` large at `per` pixels for each of its own, and on `his`, over it, what keeps its colour of a great one. False where the stage has no graphics or is in use. */
async function paints(foes: readonly string[], to: HTMLCanvasElement, { w, h }: Room, per: number, small: boolean, where: (bodies: readonly Body[]) => readonly Put[], his: HTMLCanvasElement | null): Promise<boolean> {
  const { canvas, paint } = warm(), c = to.getContext("2d")!;
  // One that is not painted yet is a dark shape, and of that nothing is left without its colour.
  const looks = foes.map((foe, i) => ({ foe, look: lying(foe, foes.slice(0, i).filter((f) => f === foe).length) })).filter(({ look }) => !small || PICTURES[look.pic] !== undefined);
  for (const { look } of looks) paint.want(look.pic);
  await paint.ready();
  if (canvas.isConnected || looks.some(({ look }) => !paint.has(look.pic))) return false;
  const draw = (side: Room, k: number, those: readonly (Pick<Body, "look"> & Put)[], on = to, bare = !small): void => {
    [on.width, on.height] = [Math.round(side.w * k), Math.round(side.h * k)];
    paint.size(side.w, side.h, k);
    paint.draw({ looks: those.map(({ look, x, y, tall }) => ({ who: "foe", ...look, x, y, tall, face: -1, flash: 0, dark: 0, swing: 0, made: { ...MADE, done: small ? 0 : 1, scraped: bare ? 1 : 0, lag: [0, 0], hard: [1, 1] } })), shove: { x: 0, y: 0, near: 0, cx: 0, cy: 0 }, bursts: [], numbers: [], t: 0 }, { pic: "ground/none", x: 0, y: 0, w: side.w, h: side.h, top: 0, sides: [0, side.w] }, 0);
    if (on === to) c.drawImage(canvas, 0, 0);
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
  const { look } = bodies[0]!, edges = HIS[look.pic], at = puts[0]!;
  if (his !== null && edges !== undefined) {
    const { w: wide, h: high, foot, tall } = PICTURES[look.pic]!, px = (tall * at.tall * per) / high, on = his.getContext("2d")!;
    draw({ w, h }, per, [{ look, ...at }], his, false);
    on.beginPath();
    for (const edge of edges) edge.forEach(([x, y], i) => on[i === 0 ? "moveTo" : "lineTo"](at.x * per + (x - foot[0] * wide) * px, at.y * per + (y - foot[1] * high) * px));
    on.clip();
    on.drawImage(canvas, 0, 0);
  }
  return true;
}

/** What has been killed, in the room it is given: with `most`, all of them on one ground, none larger than so many px to her height; without, the one there is, as large as it goes, and `his` while what his prize is made of is on him still. `small`: as a strip has them. */
export function Bodies(props: { readonly foes: readonly string[]; readonly room: Room; readonly most?: number; readonly small?: boolean; readonly his?: boolean }) {
  const { foes, room: { w, h }, most, small = false } = props, on = useRef<HTMLCanvasElement>(null), his = useRef<HTMLCanvasElement>(null), [there, setThere] = useState(false), key = foes.join();
  useLayoutEffect(() => {
    let here = true;
    const per = Math.min(2, on.current!.getBoundingClientRect().width / w || 1) * devicePixelRatio;
    void Promise.resolve().then(() => paints(foes, on.current!, { w, h }, per, small, most === undefined ? great({ w, h }) : strewn({ w, h }, most), his.current)).then((ok) => here && setThere(ok), () => undefined);
    return () => void (here = false);
  }, [key, w, h, most]);
  const style = { width: w, height: h, visibility: there ? "visible" : "hidden" } as const;
  return (
    <>
      <canvas ref={on} data-fell="" aria-hidden="true" style={style} />
      {most === undefined && <canvas ref={his} data-his={props.his === true ? "on" : "off"} aria-hidden="true" style={style} />}
    </>
  );
}

/** Whoever fell, and she before them: a great one as large as there is room, the others as large as they were to her. */
export function Killed(props: { readonly foes: readonly string[]; readonly her: Stands | undefined; readonly room: Room; readonly his: boolean }) {
  const { foes, her, his, room: { w, h } } = props, one = greatOne(foes), tall = HER * h, from = her === undefined ? 0 : tall * her.wide + 0.02 * w;
  return (
    <div className="m-standing m-killed" aria-hidden="true" style={{ width: w, height: h }}>
      <Bodies foes={one === null ? foes : [one]} room={{ w: w - from, h: h * (one === null ? 0.86 : 0.94) }} {...(one === null ? { most: tall } : { his })} />
      {her !== undefined && <span className="m-figure" data-of="her" style={{ height: tall }}><img src={her.url} alt="" draggable={false} /></span>}
    </div>
  );
}
/** How tall she stands there, for the height of the picture. */
const HER = 0.62;
