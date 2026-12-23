// The leaf of the book a fight is painted on, under the stage's canvas: the vellum, ruled and pricked, and the miniature
// with its border, the field where a sky would be, and the ground. The figures stand in front of all of it (stage/).

import { useEffect, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Rect, StageProps, Theatre as ShellTheatre } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { PICTURES } from "../stage/pictures.ts";
import { Theatre } from "../stage/Theatre.tsx";
import { floorOf } from "../stage/told.ts";
import { Border } from "./Border.tsx";
import { LINE } from "../hand/lay.ts";
import { INK } from "../inks.ts";
import { GROUND } from "../stage/ground.ts";
import { chips, mendGold } from "./chips.ts";
import { Field } from "./Field.tsx";
import type { FieldOf } from "./Field.tsx";
import type { Free } from "./Falls.tsx";
import { Falls } from "./Falls.tsx";
import { Painting } from "./Painting.tsx";
import { GROUNDS, ON_FOOT } from "./pictures.ts";
import { Behind } from "./places.tsx";
import { BORDER } from "./sheet.ts";
import { Wear, sparedBy } from "./Wear.tsx";

/**
 * Where the miniature stands on the leaf: from its sides, from the head, and under the figures' feet to its inner edge; how much of
 * that its painting has, and the rest is the plain ground that what is on each is written on (stage/AtFeet.tsx); and how large its border is painted.
 */
export const LEAF = { left: 20, right: 20, top: 2, under: 50, painted: 18, k: 1 } as const;
/** On a phone the captions, Shell and limbs have a column of the vellum beside it. */
const LEAF_PHONE = { left: 150, right: 8, top: 0, under: 38, painted: 2, k: 0.42 } as const;

const onLeaf = (w: number) => (w < 900 ? LEAF_PHONE : LEAF);
/** Where the miniature is painted on the stage `rect`, over figures whose feet are at `feet` in it. */
export const miniatureOn = (rect: Rect, feet: number): Rect => {
  const on = onLeaf(rect.w);
  return { x: rect.x + on.left, y: rect.y + on.top, w: rect.w - on.left - on.right, h: feet + on.under + BORDER * on.k - on.top };
};

/** How far inside a miniature's edge its picture begins, its border painted `k` as large. */
const inside = (k: number): number => (k === 1 ? BORDER - 2 : BORDER * k - 1.5);

/** What a ground stands on: the wood on gold, Hasp on deep blue, the King's house on dark. */
export const fieldOf = (ground: string | null): FieldOf => (ground === null ? "gold" : /\bhasp-/.test(ground) ? "blue" : /\bking-/.test(ground) ? "dark" : "gold");

/** The lines ruled for the words, px of the page: one every so many, and where the first of them stands under figures whose feet are at `feet`. */
export const RULED = { every: LINE, thick: 1, colour: INK.line, alpha: 0.26 } as const;
export const ruledAt = (feet: number): number => feet + LEAF.under + BORDER + 6;

export function Miniature(props: { readonly ground: string | null; readonly field: FieldOf; readonly x: number; readonly y: number; readonly w: number; readonly h: number; /** How large its border is painted. */ readonly k?: number; /** A frieze: its ground is painted small, again and again, every second time the other way round, so that it goes on where two meet. */ readonly along?: boolean; /** Where nobody stands on it: something falls there now and then. */ readonly free?: Free; /** Of a fight: how high the plain ground at its foot is, and how far down the painting goes under it. */ readonly foot?: { readonly h: number; readonly lap: number }; /** What lies on the field, behind the ground. */ readonly children?: ReactNode }) {
  const url = props.ground === null ? undefined : GROUNDS[props.ground];
  return (
    <div className="b-miniature" data-small={(props.k ?? 1) < 0.6 ? "" : undefined} style={{ left: props.x, top: props.y, width: props.w, height: props.h, ...(props.k === undefined || props.k === 1 ? {} : { "--in": `${inside(props.k).toFixed(1)}px` } as CSSProperties), ...(props.foot === undefined ? {} : { "--foot": `${props.foot.h - props.foot.lap}px` } as CSSProperties) }}>
      <Field of={props.field} />
      {props.children}
      {url === undefined ? <>{props.along !== true && <Behind field={props.field} />}<div className="b-floor" data-field={props.field} /></> : props.along === true ? <div className="b-ground b-along">{[0, 1, 2, 3].map((i) => <img key={i} src={url} alt="" draggable={false} />)}</div> : <Painting className="b-ground" url={url} lies={ON_FOOT} />}
      {props.free !== undefined && props.ground !== null && <Falls ground={props.ground} free={props.free} />}
      {props.foot !== undefined && <div className="b-feet" style={{ height: props.foot.h, background: GROUND }} />}
      <Border k={props.k ?? 1} of={props.field} />
    </div>
  );
}

/** Where in a picture `w` wide, from `left` of the stage, nobody stands. */
function freeOf(figures: StageProps["scene"]["figures"], left: number, w: number): Free {
  const free: [number, number][] = [];
  let from = 0;
  for (const [a, b] of figures.map((f): [number, number] => {
    const pic = PICTURES[f.art === "hero" ? "hero/idle" : `foe/${f.art.slice(6).replaceAll("_", "-")}/rest`], half = (f.height * (pic === undefined ? 0.8 : (pic.tall * pic.w) / pic.h)) / 2;
    return [f.feet.x - left - half, f.feet.x - left + half];
  }).sort((p, q) => p[0] - q[0])) {
    if (a > from) free.push([from, a]);
    from = Math.max(from, b);
  }
  return from < w ? [...free, [from, w]] : free;
}

function Leaf(props: StageProps) {
  const { rect, figures, backdrop, mood } = props.scene, feet = floorOf(figures) ?? rect.h * 0.62;
  const on = onLeaf(rect.w), phone = on === LEAF_PHONE, foot = feet + on.under + BORDER * on.k, off = useSyncExternalStore(chips.subscribe, chips.now);
  const field = fieldOf(backdrop), edge = inside(on.k), shown = { x: on.left + edge, y: on.top + edge, w: rect.w - on.left - on.right - 2 * edge, h: foot - (on.under - on.painted) - on.top - 2 * edge };
  useEffect(() => mendGold, []);
  return (
    <div className="b-leaf" aria-hidden="true" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}>
      {!phone && <>
        <div className="b-ruled" style={{ left: 256, right: 250, top: ruledAt(feet) - RULED.every, bottom: 12 }} />
        <div className="b-pricks" style={{ left: 7, top: foot + 24, bottom: 12 }} />
        <div className="b-pricks" style={{ right: 7, top: foot + 24, bottom: 12 }} />
      </>}
      <Miniature ground={backdrop} field={field} x={on.left} y={on.top} w={rect.w - on.left - on.right} h={foot - on.top} k={on.k} foot={{ h: on.under - 1 + BORDER * on.k - edge, lap: on.painted - 1 + BORDER * on.k - edge }} free={freeOf(figures, on.left + BORDER * on.k, rect.w - on.left - on.right - 2 * BORDER * on.k)}>
        {off.length > 0 && <svg className="b-chips" style={{ left: -on.left, top: -on.top }}>{off.map((c, i) => <path key={i} d={c.d} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`} />)}</svg>}
        <Wear of={field} health={mood?.["health"] ?? 1} w={shown.w} h={shown.h} spared={sparedBy(figures, shown, phone)} scale={props.scale} phone={phone} clock={props.clock} still={() => levelOf(props.motion()) === "off"} />
      </Miniature>
    </div>
  );
}

/** The stage, on its leaf. */
export const Stage: ShellTheatre = (props) => <><Leaf {...props} /><Theatre {...props} /></>;
