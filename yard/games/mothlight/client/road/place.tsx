// Where a road page stands: the whole window under the run bar, painted by one picture, with a layer over it that keeps
// the size it was drawn at (898 high, as wide as the window's shape asks) and scales as one.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { later } from "../../../../packages/shell/src/app/later.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { paceOf } from "../pace.ts";
import { BAR_H } from "../table.tsx";
import { useTurning } from "../turning.ts";
import type { Standing } from "./figure.ts";
import { castOver, standingIn } from "./figure.ts";
import { ROAD } from "./skin/look.ts";

export const HIGH = 898;
/** What a cove's work comes to. */
export const upgradeWord = (cards: number, verb = "upgrade"): string => `${verb} ${cards === 1 ? "a card" : `${cards} cards`}`;

/** A picture: what it is called, and what draws it. */
export type Picture = { readonly key: string; readonly svg: () => string | Promise<string> };
/** The places' drawings are fetched with the first one asked for, on the first chart: the title waits for none of them. */
const DRAWINGS = later(() => import("./skin/pictures/index.ts"));
export const pictureOf = (id: string, act: number): Picture => ({
  key: `${id}-${act}`,
  svg: async () => {
    await DRAWINGS.want();
    const { it } = DRAWINGS.now();
    if (it === null) throw new Error("the places' drawings did not come");
    return it.picture(id, act as 1 | 2 | 3);
  },
});

/** The last few pictures, each painted once into pixels: a page laid over the drawing itself would wait on its clouds and
 * its water, piece by piece, each time it is drawn. */
const painted = new Map<string, Promise<HTMLCanvasElement>>();
/** Who stands in each: they come with it (figure.ts). */
const standing = new Map<string, Promise<readonly Standing[]>>();
const KEPT = 8;
/** Paints a picture, or finds it painted; the chart asks for the next stops' before they are sailed to. */
export function paint({ key, svg }: Picture): Promise<HTMLCanvasElement> {
  const known = painted.get(key) ?? new Promise<HTMLCanvasElement>((done, failed) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(Math.min(2592, Math.max(1200, innerWidth * Math.min(2, devicePixelRatio))));
      canvas.height = Math.round((canvas.width * image.naturalHeight) / image.naturalWidth);
      // `willReadFrequently` keeps the painting off the graphics card, where Chrome lost whole layers of the larger pictures.
      canvas.getContext("2d", { willReadFrequently: true })!.drawImage(image, 0, 0, canvas.width, canvas.height);
      void standing.get(key)!.then(() => done(canvas), failed);
    };
    image.onerror = () => failed(new Error(`${key} did not draw`));
    void Promise.resolve(svg()).then(drawn => { standing.set(key, standingIn(key, drawn)); image.src = svgUrl(drawn); }, failed);
  });
  // One that did not come is asked for again by the next page that wants it.
  known.catch(() => { if (painted.get(key) === known) painted.delete(key); });
  painted.delete(key);
  painted.set(key, known);
  if (painted.size > KEPT) painted.delete(painted.keys().next().value!);
  return known;
}

export function Painted({ of }: { readonly of: Picture }) {
  const ref = useRef<HTMLDivElement>(null), still = levelOf(useStore().getSnapshot().shell.settings.motion) === "off";
  useLayoutEffect(() => {
    let gone = false;
    const asked = performance.now();
    void paint(of).then(async canvas => {
      const cast = castOver(await standing.get(of.key) ?? [], canvas, still);
      if (gone) return;
      ref.current?.replaceChildren(canvas, ...(cast === null ? [] : [cast]));
      // One that had to be painted first comes up out of the dark.
      if (performance.now() - asked > 60) for (const x of [canvas, cast]) x?.animate?.([{ opacity: 0 }, { opacity: 1 }], 350);
    }, () => {});
    return () => { gone = true; };
  }, [of.key, still]);
  return <div ref={ref} className="road-picture" aria-hidden="true" />;
}

export const wideOf = (box: DesignBox, bar = BAR_H): number => (HIGH * box.size.w) / (box.size.h - bar);

export function Place(props: { readonly box: DesignBox; readonly region: string; readonly picture?: Picture; readonly shade?: string; /** A page with no run bar over it stands in the whole window. */ readonly bare?: true; readonly children: ReactNode }) {
  const bar = props.bare === true ? 0 : BAR_H;
  const scale = (props.box.size.h - bar) / HIGH;
  const page = useTurning("covered", paceOf(useStore().getSnapshot()));
  return (
    <div ref={page} data-region={props.region} style={{ ...ROAD, position: "absolute", left: 0, right: 0, top: bar, bottom: 0, overflow: "hidden", background: "var(--chart-sea)", color: "var(--pale)", textAlign: "left", fontFamily: "var(--font-body)", fontWeight: 500 }}>
      {props.picture !== undefined && <Painted of={props.picture} />}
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
