// Where a road page stands: the whole window under the run bar, painted by one picture, with a layer over it that keeps
// the size it was drawn at (898 high, as wide as the window's shape asks) and scales as one.

import type { CSSProperties, ReactNode } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { BAR_H } from "../table.tsx";
import { picture } from "./skin/pictures/index.ts";
import { ROAD } from "./skin/look.ts";

export const HIGH = 898;
const urls = new Map<string, string>();
const urlOf = (id: string, act: number): string => { const key = `${id}-${act}`, known = urls.get(key) ?? svgUrl(picture(id, act as 1 | 2 | 3)); urls.set(key, known); return known; };

export const wideOf = (box: DesignBox, bar = BAR_H): number => (HIGH * box.size.w) / (box.size.h - bar);

export function Place(props: { readonly box: DesignBox; readonly region: string; /** What is painted there, and the act whose night it is. */ readonly picture?: readonly [string, number]; readonly shade?: string; /** A page with no run bar over it stands in the whole window. */ readonly bare?: true; readonly children: ReactNode }) {
  const bar = props.bare === true ? 0 : BAR_H;
  const scale = (props.box.size.h - bar) / HIGH;
  return (
    <div data-region={props.region} style={{ ...ROAD, position: "absolute", left: 0, right: 0, top: bar, bottom: 0, overflow: "hidden", background: "var(--chart-sea)", color: "var(--pale)", textAlign: "left" }}>
      {props.picture !== undefined && <img src={urlOf(...props.picture)} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "0 50%" }} />}
      {props.shade !== undefined && <div style={{ position: "absolute", inset: 0, background: props.shade, pointerEvents: "none" }} />}
      <div style={{ position: "absolute", left: 0, top: 0, width: wideOf(props.box, bar), height: HIGH, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{props.children}</div>
    </div>
  );
}

/** A relic's picture, in a square of its own size. */
export function RelicPicture(props: { readonly relic: string; readonly size: number }) {
  return <span style={{ display: "block", width: props.size, height: props.size }}><Art artKey={`relic/${props.relic}`} w={props.size} h={props.size} fit="contain" /></span>;
}

/** A mark or a line of a page set down without its ground, in the ink around it. */
export function Mark(props: { readonly svg: string; readonly size: number; readonly style?: CSSProperties }) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" width={props.size} height={props.size} style={{ display: "block", overflow: "visible", ...props.style }} dangerouslySetInnerHTML={{ __html: props.svg }} />;
}

/** A quiet control of a road page: back, close, on. */
export function Quiet(props: { readonly name: string; readonly control: string; readonly onClick: () => void; readonly moveOn?: string; readonly style?: CSSProperties }) {
  return <button type="button" className="road-quiet" data-control={props.control} data-move-on={props.moveOn} onClick={props.onClick} style={props.style}>{props.name}</button>;
}
