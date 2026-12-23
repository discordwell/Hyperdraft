// The leaf of the book a fight is painted on, under the stage's canvas: the vellum, ruled and pricked, and the miniature
// with its border, the field where a sky would be, and the ground. The figures stand in front of all of it (stage/).

import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type { StageProps, Theatre as ShellTheatre } from "../../../../packages/shell/src/game.ts";
import { Theatre } from "../stage/Theatre.tsx";
import { Border } from "./Border.tsx";
import { chips, mendGold } from "./chips.ts";
import { MANNER } from "./manner.ts";
import { GROUNDS } from "./pictures.ts";
import { BORDER } from "./sheet.ts";

/** Where the miniature stands on the leaf: from its sides, from the head, and under the figures' feet to its inner edge. */
export const LEAF = { side: 20, top: 2, under: 18 } as const;

export type Field = "gold" | "blue" | "dark";
/** What a ground stands on: the wood on gold, Hasp on deep blue, the King's house on dark. */
export const fieldOf = (ground: string | null): Field => (ground === null ? "gold" : /\bhasp-/.test(ground) ? "blue" : /\bking-/.test(ground) ? "dark" : "gold");

export function Miniature(props: { readonly ground: string | null; readonly field: Field; readonly x: number; readonly y: number; readonly w: number; readonly h: number; /** What lies on the field, behind the ground. */ readonly children?: ReactNode }) {
  const url = props.ground === null ? undefined : GROUNDS[props.ground];
  return (
    <div className="b-miniature" style={{ left: props.x, top: props.y, width: props.w, height: props.h }}>
      <div className="b-field" data-field={props.field} />
      {props.children}
      {url === undefined ? <div className="b-floor" data-field={props.field} /> : <img className="b-ground" src={url} alt="" draggable={false} />}
      <Border />
    </div>
  );
}

function Leaf(props: { readonly scene: StageProps["scene"] }) {
  const { rect, backdrop, figures } = props.scene, feet = figures.find((f) => f.id === "player")?.feet.y ?? rect.h * 0.62;
  const foot = feet + LEAF.under + BORDER, off = useSyncExternalStore(chips.subscribe, chips.now);
  useEffect(() => mendGold, []);
  return (
    <div className="b-leaf" aria-hidden="true" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}>
      <div className="b-ruled" style={{ left: 256, right: 250, top: foot + 12, bottom: 12 }} />
      <div className="b-pricks" style={{ left: 7, top: foot + 24, bottom: 12 }} />
      <div className="b-pricks" style={{ right: 7, top: foot + 24, bottom: 12 }} />
      <Miniature ground={backdrop} field={fieldOf(backdrop)} x={LEAF.side} y={LEAF.top} w={rect.w - 2 * LEAF.side} h={foot - LEAF.top}>
        {off.length > 0 && <svg className="b-chips" style={{ left: -LEAF.side, top: -LEAF.top }}>{off.map((c, i) => <path key={i} d={c.d} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`} />)}</svg>}
      </Miniature>
    </div>
  );
}

/** The stage: on the leaf, in the book; as it is, without. */
export const Stage: ShellTheatre = MANNER.book === null ? Theatre : (props) => <><Leaf scene={props.scene} /><Theatre {...props} /></>;
