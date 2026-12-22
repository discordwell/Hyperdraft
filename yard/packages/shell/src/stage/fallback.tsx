// The stage without WebGL: the backdrop as an image (the same drawing the WebGL stage rasterizes), the figures as
// images on their shadows in their rest pose (a figure down in its defeat pose, where it has one), darker for a
// bystander or a waiting figure and rimmed past the light, the
// light under who acts, and the shade under the bottom band. It does not move. Input never waits on it.

import type { CSSProperties } from "react";
import type { ArtTable, StageFigure, StageScene, StageTable } from "../game.ts";
import { STAND_IN_BOX, svgUrl } from "./actors.ts";
import { backdropSource } from "./backdrop.ts";
import { VALUE } from "./director.ts";
import type { StageTokens } from "./effects.ts";
import { DARK_K, POOL_ALPHA, SHADOW_ALPHA } from "./effects.ts";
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
  const value = f.kind === "bystander" ? VALUE.bystander : f.kind === "waiting" ? VALUE.waiting : (f.value ?? 1);
  // Past the light: printed in the ground's dark ink, as the WebGL stage tints it.
  if (f.dark) parts.push(`brightness(${(1 - DARK_K).toFixed(2)})`);
  else if (value < 1) parts.push(`brightness(${value})`);
  if (f.dark) parts.push(outline(tokens.rim));
  else if (tokens.keyline !== null) parts.push(outline(tokens.keyline));
  return parts.length === 0 ? undefined : parts.join(" ");
}

/**
 * A figure at rest on its shadow. `inline`: a drawn stand-in is put in the page as markup, which is drawn on the first
 * frame, where an image of it waits to be decoded (the stage's drawing under its canvas, Stage.tsx).
 */
function Figure(props: { readonly f: StageFigure; readonly table: StageTable; readonly art: ArtTable; readonly tokens: StageTokens; readonly lit: boolean; readonly pool: StageTable["pool"]; readonly inline?: boolean }) {
  const { f, tokens } = props;
  const poses = props.table.poses(f.art);
  const rest = f.kind === "down" && poses.includes("defeat") ? "defeat" : (poses[0] ?? "idle");
  const picture = props.art.figure(f.art, rest);
  const drawn = picture === null ? props.art.standIn(f.art)(STAND_IN_BOX) : null;
  const src = picture ?? svgUrl(drawn!);
  const h = f.height;
  const w = picture === null ? (h * STAND_IN_BOX.w) / STAND_IN_BOX.h : undefined;
  // As the WebGL stage sizes it: 0.42 of the figure's width, a figure about 0.4 of its height wide.
  const shadow = h * 0.4 * 0.42 * (f.weight === "small" ? 1.6 : 1);
  const box: CSSProperties = { position: "absolute", left: f.feet.x, top: f.feet.y - h, height: h, transform: "translateX(-50%)", filter: figureFilter(f, tokens), ...(w === undefined ? {} : { width: w }) };
  const floor = (wide: number, style: CSSProperties) => <div style={{ position: "absolute", left: f.feet.x - wide / 2, top: f.feet.y - wide * 0.11, width: wide, height: wide * 0.22, borderRadius: "50%", ...style }} />;
  return (
    <>
      {props.pool === "glow" && f.kind === "fighter" && floor(shadow * (props.lit ? 2.25 : 1.7), { background: tokens.pool, opacity: POOL_ALPHA })}
      {props.pool === "rings" && props.lit && [0.64, 0.64 * 0.7].map((k) => <div key={k}>{floor(h * k, { border: `2px solid ${tokens.pool}`, boxSizing: "border-box" })}</div>)}
      {floor(shadow, { background: tokens.shade, opacity: SHADOW_ALPHA, height: shadow * 0.12, top: f.feet.y - shadow * 0.06, ...(props.table.shadow === "square" ? { borderRadius: 0 } : {}) })}
      {props.inline === true && drawn !== null ? (
        <div data-figure={f.id} style={{ ...box, width: w }}>
          <div style={{ width: STAND_IN_BOX.w, height: STAND_IN_BOX.h, transform: `scale(${h / STAND_IN_BOX.h})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: drawn }} />
        </div>
      ) : (
        <img data-figure={f.id} src={src} alt="" draggable={false} style={box} />
      )}
    </>
  );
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
  const src = backdropSource(props.table, props.art, s.backdrop, { w: Math.round(wide), h: Math.round(s.rect.h) });
  const fill = { position: "absolute", left: 0, top: 0, width: wide, height: s.rect.h } as const;
  return (
    <div data-stage="under" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {src.kind === "picture" ? <img src={src.url} alt="" draggable={false} decoding="sync" style={{ ...fill, objectFit: "cover", objectPosition: `center ${holdsAt(props.table, s.backdrop)}` }} /> : <div style={fill} dangerouslySetInnerHTML={{ __html: src.svg }} />}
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
  const w = Math.round(wide);
  const h = Math.round(s.rect.h);
  const src = backdropSource(props.table, props.art, s.backdrop, { w, h });
  const bg = src.kind === "picture" ? src.url : svgUrl(src.svg);
  const st = s.bandTop === null ? null : shadeStops({ bandTop: s.bandTop, unit: s.rect.h, edge: s.rect.h });
  const shade = (y: number) => (st === null ? "" : `color-mix(in srgb, ${props.tokens.shade} ${Math.round(shadeAt(y, st) * 100)}%, transparent) ${Math.round(y - st.top)}px`);
  // The figures further back first, as the WebGL stage draws them.
  const figures = [...s.figures].sort((a, b) => a.feet.y - b.feet.y);
  return (
    <div data-stage="fallback" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", background: props.tokens.shade }}>
      {/* A picture covers the stage, centred across and standing on its bottom (backdrop.ts `coverRect`); a drawing was made for its size. */}
      <img src={bg} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: wide, height: s.rect.h, objectFit: src.kind === "picture" ? "cover" : "fill", objectPosition: `center ${holdsAt(props.table, s.backdrop)}` }} />
      <div style={{ position: "absolute", left, top: 0 }}>
        {figures.map((f) => (
          <Figure key={f.id} f={f} table={props.table} art={props.art} tokens={props.tokens} lit={f.id === s.acting} pool={props.table.pool} />
        ))}
      </div>
      {st !== null && <div style={{ position: "absolute", left: 0, top: st.top, width: wide, height: s.rect.h - st.top, background: `linear-gradient(to bottom, ${[st.top, (st.top + st.full) / 2, st.full, st.edge].map(shade).join(", ")})` }} />}
    </div>
  );
}
