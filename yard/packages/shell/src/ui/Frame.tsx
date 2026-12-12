// The frame (game.ts `Frame`; ask T6-video-bar, the third game's player window): the page round the window, under
// everything a game's page draws; the window's line over the stage; and a scene drawn in the window, its picture over
// its lines, which the run's introduction uses and a game's own panel (an act's close) may. The inks are the skin's
// (`ShellTokens.frame`); where and how round the window is, the game's. A game with no frame draws none of these.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { MotionLevel } from "../game.ts";
import type { Rect } from "../page.ts";
import { ATTR } from "../page.ts";
import { Art } from "./Art.tsx";
import { TipButton } from "./Button.tsx";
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

/** One picture of a scene the run plays (page.ts `SCENE_OVER`): its art key (null: none) and the lines said over it. */
export type ScenePicture = { readonly picture: string | null; readonly lines: readonly Said[] };

/** How long a picture of a scene takes to come in, by motion level; none at off (the intro's). */
const SCENE_IN_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 220, lively: 380 };
const SCENE_KEYFRAMES = "@keyframes yard-scene-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }";

/**
 * A scene the run plays as it comes to a row of its map (core content `MapRules.scenes`), drawn over the page in the
 * window one picture at a time (page.ts `SCENE_OVER`), as the run's introduction is: the picture over its lines, then
 * CONTINUE. A press anywhere goes on, and CONTINUE takes the focus as each picture is drawn, so Enter and Space go on
 * too. A game draws it from `Views.over` while the observation holds a scene, and goes on to the page under it after the
 * last picture; `screen.scene-shown` holds that a scene the state plays is drawn.
 */
export function ScenePanel(props: { readonly at: WindowAt; readonly picture: ScenePicture; readonly n: number; readonly of: number; readonly level: MotionLevel; readonly onGo: () => void }) {
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [props.n]);
  const ms = SCENE_IN_MS[props.level];
  return (
    <div data-region="scene-over" onClick={props.onGo} style={{ position: "absolute", inset: 0 }}>
      {ms > 0 && <style>{SCENE_KEYFRAMES}</style>}
      <SceneWindow key={props.n} at={props.at} picture={props.picture.picture} lines={props.picture.lines} words="story" by={{ words: "screen" }} style={ms > 0 ? { animation: `yard-scene-in ${ms}ms ease-out both` } : undefined}>
        <div className="row" style={{ alignSelf: "stretch", justifyContent: props.of > 1 ? "space-between" : "flex-end", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
          {props.of > 1 && (
            <div aria-hidden="true" className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              {Array.from({ length: props.of }, (_, i) => (
                <span key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i === props.n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
              ))}
            </div>
          )}
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: props.n < props.of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), props.onGo())}>
            CONTINUE
          </TipButton>
        </div>
      </SceneWindow>
    </div>
  );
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
