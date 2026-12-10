// The frame (game.ts `Frame`; ask T6-video-bar, the third game's player window): the page round the window, under
// everything a game's page draws; the window's line over the stage; and a scene drawn in the window, its picture over
// its lines, which the run's introduction uses and a game's own panel (an act's close) may. The inks are the skin's
// (`ShellTokens.frame`); where and how round the window is, the game's. A game with no frame draws none of these.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../page.ts";
import { ATTR } from "../page.ts";
import { Art } from "./Art.tsx";
import type { Said } from "./Caption.tsx";
import { Captions } from "./Caption.tsx";

/** The window as the shell draws it: its rect in the design box and its corners' radius. */
export type WindowAt = { readonly rect: Rect; readonly radius: number };

const place = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/** The page round the window, and the window's own ground, under the stage and the page. */
export function FramePage(props: { readonly at: WindowAt }) {
  return (
    <div aria-hidden="true" data-region="frame" style={{ position: "absolute", inset: 0, background: "var(--frame-page, var(--ground))" }}>
      <div style={{ ...place(props.at.rect), borderRadius: props.at.radius, background: "var(--ground)" }} />
    </div>
  );
}

/** The window's line, over the stage and under the page's own parts. */
export function FrameLine(props: { readonly at: WindowAt }) {
  return <div aria-hidden="true" {...{ [ATTR.frameWindow]: "" }} style={{ ...place(props.at.rect), borderRadius: props.at.radius, border: "var(--stroke-hair) solid var(--frame-line, var(--line))", pointerEvents: "none" }} />;
}

/** The CSS that clips what stands in the design box (the stage) to the window, its corners rounded. */
export function windowClip(at: WindowAt, box: { readonly w: number; readonly h: number }): string {
  const r = at.rect;
  return `inset(${r.y}px ${box.w - r.x - r.w}px ${box.h - r.y - r.h}px ${r.x}px round ${at.radius}px)`;
}

/**
 * A scene in the window: its picture filling the window above its lines, drawn as captions, and what goes on from it
 * (`children`) under them. `words`: a fight's lines are `line`, a scene's story words `story` (the intro's, which the
 * intro checks read). The picture's region is named for the checks that read it (`intro-picture` for the intro).
 */
export function SceneWindow(props: { readonly at: WindowAt; readonly picture: string | null; readonly lines: readonly Said[]; readonly words: "line" | "story"; readonly by?: Parameters<typeof Captions>[0]["by"]; readonly pictureRegion?: string; readonly children?: ReactNode; readonly style?: CSSProperties | undefined }) {
  const r = props.at.rect;
  return (
    <div
      data-region="scene"
      style={{ ...place(r), borderRadius: props.at.radius, overflow: "hidden", display: "flex", flexDirection: "column", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", ...props.style }}
    >
      <div data-region={props.pictureRegion ?? "scene-picture"} style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {props.picture !== null && <Art artKey={props.picture} w={Math.round(r.w)} h={Math.round(r.h * 0.75)} fit="cover" />}
      </div>
      <div className="col" style={{ flex: "none", alignItems: "center", gap: 10, padding: "12px 16px 14px" }}>
        <Captions lines={props.lines} words={props.words} {...(props.by === undefined ? {} : { by: props.by })} />
        {props.children}
      </div>
    </div>
  );
}
