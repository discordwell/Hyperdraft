// The stage without WebGL: the backdrop as an image (the same drawing the WebGL stage rasterizes), the figures as
// images on their shadows in their rest pose (a figure down in its defeat pose, where it has one), darker for a
// bystander or a waiting figure and rimmed past the light, the
// light under who acts, and the shade under the bottom band. It does not move. Input never waits on it.

import type { CSSProperties } from "react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { again } from "../art/again.ts";
import { hasSmall, onSmall, smallAddress, smallTurn } from "../art/small.ts";
import { useComing } from "../art/use-coming.ts";
import type { ArtTable, StageFigure, StageScene, StageTable } from "../game.ts";
import type { Measured } from "./drawing.ts";
import { STAND_IN_BOX, measure, raster, svgUrl, turnsAbout } from "./drawing.ts";
import type { StageTokens } from "./light.ts";
import { DARK_K, POOL_ALPHA, SHADOW_ALPHA, TURNED, VALUE } from "./light.ts";
import { cutOf, lyingAt } from "./lying.ts";
import { backdropSource, underBackdrop } from "./place.ts";
import { shadeAt, shadeStops } from "./shade.ts";

/** Where a cropped backdrop stands on the stage, as `object-position` says it (backdrop.ts `coverRect`): on its foot, or with the row it holds on the stage's same row. */
function holdsAt(table: Pick<StageTable, "backdrop">, key: string): string {
  const b = table.backdrop(key);
  return "holds" in b && b.holds !== undefined ? `${b.holds * 100}%` : "bottom";
}

/** A figure's outline as drop shadows: four offsets in one ink. */
const outline = (color: string): string => [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].map(([dx, dy]) => `drop-shadow(${dx}px ${dy}px 0 ${color})`).join(" ");

function figureFilter(f: StageFigure, tokens: StageTokens): string | undefined {
  const parts: string[] = [];
  const value = (f.kind === "bystander" ? VALUE.bystander : f.kind === "waiting" ? VALUE.waiting : (f.value ?? 1)) * (f.turned === true ? TURNED.light : 1);
  // Past the light: printed in the ground's dark ink, as the WebGL stage tints it.
  if (f.dark) parts.push(`brightness(${(1 - DARK_K).toFixed(2)})`);
  else if (value < 1) parts.push(`brightness(${value})`);
  if (f.dark) parts.push(outline(tokens.rim));
  else if (tokens.keyline !== null && f.bare !== true) parts.push(outline(tokens.keyline));
  return parts.length === 0 ? undefined : parts.join(" ");
}

/** A picture but for what is inside an outline of its own shares. */
const allBut = (hole: readonly (readonly [x: number, y: number])[]): string =>
  `polygon(evenodd, -50% -50%, 150% -50%, 150% 150%, -50% 150%, -50% -50%, ${[...hole, hole[0]!].map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(", ")}, -50% -50%)`;

/** Where a drawing's ink stands in its canvas, in the canvas's px (drawing.ts `measure`). */
export type Ink = Pick<Measured, "top" | "bottom" | "feetX" | "width" | "height">;

/**
 * The box a figure's canvas is drawn in, as the WebGL stage sizes it (actors.ts `scaleOf`): its idle's ink as tall as
 * the scene asks, the drawing's own feet at its feet. Until both are measured, the canvas itself is that tall.
 * Regression (2026-12-22): the canvas always was, so a body lying in a box made for one who stands was a tenth of its
 * length.
 */
export function stillBox(f: Pick<StageFigure, "feet" | "height" | "drawn">, canvas: { readonly w: number; readonly h: number } | null, idle: Ink | null, rest: Ink | null): { readonly left: number; readonly top: number; readonly height: number; readonly width?: number; readonly transform?: string } {
  const tall = f.height * (f.drawn ?? 1);
  if (idle === null || rest === null) return { left: f.feet.x, top: f.feet.y - tall, height: tall, transform: "translateX(-50%)", ...(canvas === null ? {} : { width: (tall * canvas.w) / canvas.h }) };
  const k = tall / Math.max(1, idle.bottom - idle.top);
  return { left: f.feet.x - rest.feetX * k, top: f.feet.y - rest.bottom * k, height: rest.height * k, width: rest.width * k };
}

const inks = new Map<string, Ink>();

/** A drawing's ink, measured once a source; null until it is, and where the browser will not read it. A picture that does not come is asked for again (art/again.ts). */
function useInk(src: string, mirrored = false): Ink | null {
  const [, landed] = useState(0);
  const key = mirrored ? `${src}|mirrored` : src;
  useEffect(() => {
    if (inks.has(key)) return;
    let live = true;
    let askNoMore = () => {};
    const get = (): void =>
      void raster(src, undefined, mirrored).then(
        (c) => {
          inks.set(key, measure(c));
          if (live) landed((n) => n + 1);
        },
        () => {
          if (live) askNoMore = again(src, get);
        },
      );
    get();
    return () => {
      live = false;
      askNoMore();
    };
  }, [src, mirrored, key]);
  return inks.get(key) ?? null;
}

/**
 * A figure at rest on its shadow. `inline`: a drawn stand-in is put in the page as markup, which is drawn on the first
 * frame, where an image of it waits to be decoded (the stage's drawing under its canvas, Stage.tsx).
 */
function Figure(props: { readonly f: StageFigure; readonly table: StageTable; readonly art: ArtTable; readonly tokens: StageTokens; readonly lit: boolean; readonly pool: StageTable["pool"]; readonly inline?: boolean }) {
  const { f, tokens } = props;
  const poses = props.table.poses(f.art);
  const down = f.lies !== undefined ? "hit" : f.kind === "down" ? "defeat" : null;
  const rest = down !== null && poses.includes(down) ? down : (poses[0] ?? "idle");
  const standIn = props.art.standIn(f.art)(STAND_IN_BOX);
  const own = { rest: props.art.figure(f.art, rest), idle: props.art.figure(f.art, poses[0] ?? "idle") };
  const about = (pose: string): boolean => turnsAbout(props.art, f.art, pose, f.faces);
  // One that has pictures stands in its own small copy until its picture is here (art/small.ts), and in nothing while that is on its way.
  useSyncExternalStore(onSmall, smallTurn, smallTurn);
  const small = own.idle === null ? null : smallAddress(own.idle);
  const stand = small ?? svgUrl(standIn);
  const ink = { standIn: useInk(stand, small !== null && about(poses[0] ?? "idle")), rest: useInk(own.rest ?? svgUrl(standIn), own.rest !== null && about(rest)), idle: useInk(own.idle ?? svgUrl(standIn), own.idle !== null && about(poses[0] ?? "idle")) };
  // Its stand-in stands in its place until its pictures are here and measured (markup made outside a browser never measures).
  const picture = typeof Image === "undefined" || (ink.rest !== null && ink.idle !== null) ? own.rest : null;
  const bare = picture === null && small === null && own.idle !== null && hasSmall(own.idle);
  const drawn = picture === null && small === null ? standIn : null;
  const src = picture ?? stand;
  const h = f.height;
  const stands = picture === null ? stillBox(f, small === null ? STAND_IN_BOX : null, ink.standIn, ink.standIn) : stillBox(f, null, ink.idle, ink.rest);
  const side = f.faces === "right" ? 1 : -1;
  // One that lies is its whole drawing turned about its middle.
  const at = f.lies === undefined ? stands : { ...stands, left: f.feet.x - (stands.width ?? 0) / 2, top: f.feet.y - (f.lies.foot + 0.5) * stands.height, transform: `rotate(${-side * f.lies.turn}rad)` };
  // As the WebGL stage sizes it: 0.42 of the figure's width, a figure about 0.4 of its height wide.
  const shadow = h * 0.4 * 0.42 * (f.weight === "small" ? 1.6 : 1);
  const lain = f.lies === undefined ? null : lyingAt({ ...f.lies, over: 1 }, side, { h: at.height, x: 0, y: 0 }).shadow;
  const lies = f.turned === true ? ` rotate(${side * TURNED.lean}rad)` : "";
  const box: CSSProperties = { position: "absolute", ...at, transform: `${at.transform ?? ""}${lies}${(picture === null ? small !== null && about(poses[0] ?? "idle") : about(rest)) ? " scaleX(-1)" : ""}`.trim() || undefined, filter: figureFilter(f, tokens), ...(f.lies?.cut === undefined || picture === null ? {} : { clipPath: allBut(cutOf(f.lies.cut, about(rest) === (f.faces === "left") ? 1 : -1)) }) };
  const floor = (wide: number, style: CSSProperties) => <div style={{ position: "absolute", left: f.feet.x - wide / 2, top: f.feet.y - wide * 0.11, width: wide, height: wide * 0.22, borderRadius: "50%", ...style }} />;
  return (
    <>
      {props.pool === "glow" && f.kind === "fighter" && floor(shadow * (props.lit ? 2.25 : 1.7), { background: tokens.pool, opacity: POOL_ALPHA })}
      {props.pool === "rings" && props.lit && [0.64, 0.64 * 0.7].map((k) => <div key={k}>{floor(h * k, { border: `2px solid ${tokens.pool}`, boxSizing: "border-box" })}</div>)}
      {floor(shadow, { background: tokens.shade, opacity: SHADOW_ALPHA, ...(lain === null ? { height: shadow * 0.12, top: f.feet.y - shadow * 0.06 } : { left: f.feet.x + lain.x - lain.wide, width: 2 * lain.wide, top: f.feet.y + lain.y - lain.deep, height: 2 * lain.deep }), ...(props.table.shadow === "square" ? { borderRadius: 0 } : {}) })}
      {bare ? null : props.inline === true && drawn !== null ? (
        <div data-figure={f.id} style={box}>
          <div style={{ width: STAND_IN_BOX.w, height: STAND_IN_BOX.h, transform: `scale(${at.height / STAND_IN_BOX.h})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: drawn }} />
        </div>
      ) : (
        <img data-figure={f.id} src={src} alt="" draggable={false} style={box} />
      )}
    </>
  );
}

/**
 * The backdrop's picture, covering the stage from its foot up, over the drawing that stands in for it until it is here.
 * Raised over its own place, its ground goes on under it, turned over at its foot. Regression (a game's shop, looked at
 * 2026-12-23): a flat band of the page's shade lay there.
 */
function Place(props: { readonly url: string; readonly drawing: () => string; readonly w: number; readonly h: number; readonly holds: string; readonly raised?: number | undefined }) {
  return (
    <>
      {(props.raised ?? 0) > 0 && <Picture {...props} style={{ top: props.h - props.raised!, transform: "scaleY(-1)" }} />}
      <Picture {...props} style={{ top: -(props.raised ?? 0) }} />
    </>
  );
}

function Picture(props: { readonly url: string; readonly drawing: () => string; readonly w: number; readonly h: number; readonly holds: string; readonly style: CSSProperties }) {
  const at = `center ${props.holds}`;
  const c = useComing(props.url, props.drawing, { across: props.w, fit: "cover", at });
  return <img ref={c.ref} src={c.src} alt="" draggable={false} decoding="sync" onLoad={c.onLoad} onError={c.onError} data-art-coming={c.mark} style={{ position: "absolute", left: 0, width: props.w, height: props.h, objectFit: "cover", objectPosition: at, ...props.style, ...c.style }} />;
}

/**
 * The stage drawn in the page under its canvas until the canvas draws (Stage.tsx): the backdrop from the first frame (a
 * drawing as markup, a picture as an image), and with `figures` (motion off, where nothing walks in) the figures at
 * rest in their places.
 */
export function StageUnder(props: { readonly scene: StageScene; readonly table: StageTable; readonly art: ArtTable; readonly tokens: StageTokens; readonly figures: boolean; readonly left?: number; readonly right?: number }) {
  const s = props.scene;
  // The stage as drawn, past the scene's sides (StageProps.bleed); the figures stand in the scene.
  const left = props.left ?? 0;
  const wide = left + s.rect.w + (props.right ?? 0);
  const size = { w: Math.round(wide), h: Math.round(s.rect.h) };
  const src = backdropSource(props.table, props.art, s.backdrop, size);
  const fill = { position: "absolute", left: 0, top: 0, width: wide, height: s.rect.h } as const;
  return (
    <div data-stage="under" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {src.kind === "picture" ? <Place key={src.url} url={src.url} drawing={() => underBackdrop(props.table, props.art, s.backdrop, size)} w={wide} h={s.rect.h} holds={holdsAt(props.table, s.backdrop)} raised={s.raised} /> : <div style={fill} dangerouslySetInnerHTML={{ __html: src.svg }} />}
      {props.figures && (
        <div style={{ position: "absolute", left, top: 0 }}>
          {[...s.figures].sort((a, b) => a.feet.y - b.feet.y).map((f) => (
            <Figure key={f.id} f={f} table={props.table} art={props.art} tokens={props.tokens} lit={f.id === s.acting} pool={props.table.pool} inline />
          ))}
        </div>
      )}
    </div>
  );
}

export function StageFallback(props: { readonly scene: StageScene; readonly table: StageTable; readonly art: ArtTable; readonly tokens: StageTokens; readonly left?: number; readonly right?: number }) {
  const s = props.scene;
  const left = props.left ?? 0;
  const wide = left + s.rect.w + (props.right ?? 0);
  const size = { w: Math.round(wide), h: Math.round(s.rect.h) };
  const src = backdropSource(props.table, props.art, s.backdrop, size);
  const st = s.bandTop === null ? null : shadeStops({ bandTop: s.bandTop, unit: s.rect.h, edge: s.rect.h });
  const shade = (y: number) => (st === null ? "" : `color-mix(in srgb, ${props.tokens.shade} ${Math.round(shadeAt(y, st) * 100)}%, transparent) ${Math.round(y - st.top)}px`);
  // The figures further back first, as the WebGL stage draws them.
  const figures = [...s.figures].sort((a, b) => a.feet.y - b.feet.y);
  return (
    <div data-stage="fallback" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", background: props.tokens.shade }}>
      {/* A picture covers the stage, centred across and standing on its bottom (backdrop.ts `coverRect`); a drawing was made for its size. */}
      {src.kind === "picture" ? (
        <Place key={src.url} url={src.url} drawing={() => underBackdrop(props.table, props.art, s.backdrop, size)} w={wide} h={s.rect.h} holds={holdsAt(props.table, s.backdrop)} raised={s.raised} />
      ) : (
        <img src={svgUrl(src.svg)} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: wide, height: s.rect.h, objectFit: "fill" }} />
      )}
      <div style={{ position: "absolute", left, top: 0 }}>
        {figures.map((f) => (
          <Figure key={f.id} f={f} table={props.table} art={props.art} tokens={props.tokens} lit={f.id === s.acting} pool={props.table.pool} />
        ))}
      </div>
      {st !== null && <div style={{ position: "absolute", left: 0, top: st.top, width: wide, height: s.rect.h - st.top, background: `linear-gradient(to bottom, ${[st.top, (st.top + st.full) / 2, st.full, st.edge].map(shade).join(", ")})` }} />}
    </div>
  );
}
